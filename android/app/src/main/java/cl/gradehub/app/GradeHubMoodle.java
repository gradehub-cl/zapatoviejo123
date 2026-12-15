package cl.gradehub.app;

import android.app.Dialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

// Notas desde el Moodle de la U (Webcursos UAI), 2026-12-15. Lo mismo que
// MoodlePlugin.swift en iOS: la persona entra en la página de la U dentro de
// la app (la clave la escribe solo en Microsoft y la app no la lee) y, con la
// sesión abierta, `LECTOR` lee la lista de cursos en curso y la tabla de su
// informe de calificaciones. Solo lectura; nada pasa por nuestros servidores.
// Nunca se imita a la app oficial de Moodle ni se usa login/token.php.
//
// En Android las cookies de las vistas web son de toda la app: «Cerrar sesión
// de Webcursos» y salir de GradeHub borran las del sitio.
@CapacitorPlugin(name = "GradeHubMoodle")
public final class GradeHubMoodle extends Plugin {
    // Lista cerrada: los `host` de NOTAS_PORTAL_POR_TENANT (src/data/carreras.js).
    static final Set<String> SITIOS = Set.of("webc.uai.cl");
    static final int CURSOS_MAX = 30;
    static final int TABLA_MAX = 300_000;
    static final int RESPUESTA_MAX = 2_500_000;
    static final long ESPERA_MAX_MS = 90_000;

    // El mismo texto en MoodlePlugin.swift (tests/moodle-notas.test.js lo
    // compara). Devuelve '' si aún no hay sesión, o la lista de cursos en JSON.
    static final String LECTOR = """
const enlace = document.querySelector('a[href*="/login/logout.php?sesskey="]');
const campo = document.querySelector('input[name="sesskey"]');
const sesskey = enlace ? new URL(enlace.href).searchParams.get('sesskey') : (campo ? campo.value : '');
if (!sesskey) return '';
const pedido = [{index: 0, methodname: 'core_course_get_enrolled_courses_by_timeline_classification', args: {offset: 0, limit: 0, classification: 'inprogress', sort: 'fullname'}}];
const r = await fetch('/lib/ajax/service.php?sesskey=' + encodeURIComponent(sesskey) + '&info=core_course_get_enrolled_courses_by_timeline_classification', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(pedido)});
const j = await r.json();
if (!Array.isArray(j) || !j[0] || j[0].error || !j[0].data) throw new Error('cursos');
const cursos = [];
let total = 0;
for (const c of (j[0].data.courses || []).slice(0, 30)) {
  const p = await fetch('/grade/report/user/index.php?id=' + encodeURIComponent(c.id), {credentials: 'same-origin'});
  const t = p.ok ? await p.text() : '';
  const i = t.search(/<table[^>]*user-grade/);
  const f = i < 0 ? -1 : t.indexOf('</table>', i);
  let tabla = f < 0 ? '' : t.slice(i, f + 8).slice(0, 300000);
  if (total + tabla.length > 2000000) tabla = '';
  total += tabla.length;
  cursos.push({id: Number(c.id), nombre: String(c.fullname || '').slice(0, 300), corto: String(c.shortname || '').slice(0, 120), tabla: tabla});
}
return JSON.stringify(cursos);
""";
    // Android no espera promesas en evaluateJavascript: el resultado queda en
    // una variable de la página y se consulta cada 300 ms.
    private static final String ARRANQUE = "(function(){window.__ghLectorMoodle=null;(async function(){\n";
    private static final String CIERRE = "\n})().then(function(v){window.__ghLectorMoodle={ok:v};},function(e){window.__ghLectorMoodle={error:true};});})();";
    private static final String CONSULTA = "window.__ghLectorMoodle";
    private static final String CON_SESION = "!!document.querySelector('a[href*=\"/login/logout.php?sesskey=\"]')";

    private Dialog dialogo;

    @PluginMethod
    public void leerNotas(PluginCall call) {
        String sitio = call.getString("sitio", "").toLowerCase(Locale.ROOT);
        if (!SITIOS.contains(sitio)) { call.reject("Ese sitio no está permitido."); return; }
        getActivity().runOnUiThread(() -> {
            if (dialogo != null) { call.reject("Ya hay una lectura abierta."); return; }
            abrir(call, sitio);
        });
    }

    @PluginMethod
    public void olvidar(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            CookieManager cookies = CookieManager.getInstance();
            for (String sitio : SITIOS) {
                String url = "https://" + sitio;
                String todas = cookies.getCookie(url);
                if (todas == null) continue;
                for (String par : todas.split(";")) {
                    String nombre = par.split("=", 2)[0].trim();
                    if (!nombre.isEmpty()) cookies.setCookie(url, nombre + "=; Max-Age=0; Path=/");
                }
            }
            cookies.flush();
            call.resolve();
        });
    }

    static JSArray proyectar(JSONArray cursos) {
        JSArray out = new JSArray();
        for (int i = 0; i < cursos.length() && out.length() < CURSOS_MAX; i++) {
            JSONObject c = cursos.optJSONObject(i);
            if (c == null || c.optLong("id", 0) <= 0) continue;
            JSObject p = new JSObject();
            p.put("id", c.optLong("id"));
            p.put("nombre", recortar(c.optString("nombre", ""), 300));
            p.put("corto", recortar(c.optString("corto", ""), 120));
            p.put("tabla", recortar(c.optString("tabla", ""), TABLA_MAX));
            out.put(p);
        }
        return out;
    }

    private static String recortar(String s, int max) { return s.length() > max ? s.substring(0, max) : s; }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getContext().getResources().getDisplayMetrics()));
    }

    private void abrir(PluginCall call, String sitio) {
        final boolean[] terminado = {false};
        final boolean[] leyendo = {false};
        final Handler reloj = new Handler(Looper.getMainLooper());

        Dialog d = new Dialog(getActivity(), android.R.style.Theme_DeviceDefault_DayNight_NoActionBar);
        dialogo = d;

        LinearLayout raiz = new LinearLayout(getContext());
        raiz.setOrientation(LinearLayout.VERTICAL);
        raiz.setFitsSystemWindows(true);

        LinearLayout barra = new LinearLayout(getContext());
        barra.setOrientation(LinearLayout.HORIZONTAL);
        barra.setGravity(Gravity.CENTER_VERTICAL);
        barra.setPadding(dp(4), 0, dp(16), 0);
        barra.setMinimumHeight(dp(56));
        Button cancelar = new Button(getContext(), null, android.R.attr.borderlessButtonStyle);
        cancelar.setText("Cancelar");
        cancelar.setMinHeight(dp(48));
        cancelar.setMinWidth(dp(48));
        TextView titulo = new TextView(getContext());
        titulo.setText("Webcursos");
        titulo.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        titulo.setPadding(dp(8), 0, 0, 0);
        barra.addView(cancelar);
        barra.addView(titulo);

        FrameLayout cuerpo = new FrameLayout(getContext());
        WebView web = new WebView(getContext());
        WebSettings ajustes = web.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setAllowFileAccess(false);
        ajustes.setAllowContentAccess(false);
        CookieManager.getInstance().setAcceptCookie(true);
        cuerpo.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout velo = new LinearLayout(getContext());
        velo.setOrientation(LinearLayout.VERTICAL);
        velo.setGravity(Gravity.CENTER);
        TypedValue fondo = new TypedValue();
        if (getContext().getTheme().resolveAttribute(android.R.attr.colorBackground, fondo, true)) velo.setBackgroundColor(fondo.data);
        else velo.setBackgroundColor(Color.WHITE);
        velo.addView(new ProgressBar(getContext()));
        TextView leyendoTexto = new TextView(getContext());
        leyendoTexto.setText("Leyendo tus notas…");
        leyendoTexto.setPadding(0, dp(12), 0, 0);
        velo.addView(leyendoTexto);
        velo.setVisibility(View.GONE);
        velo.setClickable(true);
        cuerpo.addView(velo, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        raiz.addView(barra, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        raiz.addView(cuerpo, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        d.setContentView(raiz);

        java.util.function.BiConsumer<JSArray, String> terminar = (cursos, error) -> {
            if (terminado[0]) return;
            terminado[0] = true;
            reloj.removeCallbacksAndMessages(null);
            web.stopLoading();
            dialogo = null;
            if (d.isShowing()) d.dismiss();
            web.destroy();
            if (cursos != null) call.resolve(new JSObject().put("cursos", cursos));
            else if ("CANCELADO".equals(error)) call.reject("Cancelado.", "CANCELADO");
            else call.reject("No pudimos leer tus notas.", "LECTURA");
        };
        cancelar.setOnClickListener(v -> terminar.accept(null, "CANCELADO"));
        d.setOnCancelListener(x -> terminar.accept(null, "CANCELADO"));

        final long[] inicio = {0};
        Runnable consultar = new Runnable() {
            @Override public void run() {
                if (terminado[0]) return;
                web.evaluateJavascript(CONSULTA, valor -> {
                    if (terminado[0]) return;
                    try {
                        if (valor == null || "null".equals(valor)) {
                            if (System.currentTimeMillis() - inicio[0] > ESPERA_MAX_MS) terminar.accept(null, "LECTURA");
                            else reloj.postDelayed(this, 300);
                            return;
                        }
                        if (valor.length() > RESPUESTA_MAX * 2) { terminar.accept(null, "LECTURA"); return; }
                        JSONObject r = new JSONObject(valor);
                        if (!r.has("ok")) { terminar.accept(null, "LECTURA"); return; }
                        String texto = r.optString("ok", "");
                        if (texto.isEmpty()) { leyendo[0] = false; velo.setVisibility(View.GONE); return; }
                        if (texto.length() > RESPUESTA_MAX) { terminar.accept(null, "LECTURA"); return; }
                        terminar.accept(proyectar(new JSONArray(texto)), null);
                    } catch (Exception e) {
                        terminar.accept(null, "LECTURA");
                    }
                });
            }
        };

        web.setWebViewClient(new WebViewClient() {
            // Solo https: el inicio de sesión de Microsoft y la página de la U.
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest pedido) {
                return !"https".equalsIgnoreCase(pedido.getUrl().getScheme());
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (terminado[0] || leyendo[0]) return;
                Uri u = Uri.parse(url);
                if (u.getHost() == null || !sitio.equals(u.getHost().toLowerCase(Locale.ROOT))) return;
                view.evaluateJavascript(CON_SESION, conSesion -> {
                    if (terminado[0] || leyendo[0] || !"true".equals(conSesion)) return;
                    leyendo[0] = true;
                    velo.setVisibility(View.VISIBLE);
                    velo.announceForAccessibility("Leyendo tus notas");
                    inicio[0] = System.currentTimeMillis();
                    view.evaluateJavascript(ARRANQUE + LECTOR + CIERRE, null);
                    reloj.postDelayed(consultar, 300);
                });
            }
        });

        d.show();
        web.loadUrl("https://" + sitio + "/my/");
    }
}
