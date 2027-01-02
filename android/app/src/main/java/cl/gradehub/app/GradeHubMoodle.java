package cl.gradehub.app;

import android.app.Dialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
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

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

// Notas desde el Moodle de la U (Webcursos UAI), 2026-12-15. Lo mismo que
// MoodlePlugin.swift en iOS: la persona entra en la página de la U dentro de
// la app (la clave la escribe solo en Microsoft y la app no la lee) y, con la
// sesión abierta, `LECTOR` lee los cursos en curso (tabla de calificaciones y
// enlace al programa), sus avisos y el calendario. Solo lectura; nada pasa
// por nuestros servidores.
// Nunca se imita a la app oficial de Moodle ni se usa login/token.php.
//
// En Android las cookies de las vistas web son de toda la app: «Cerrar sesión
// de Webcursos» y salir de GradeHub borran las del sitio y las del inicio de
// sesión de Microsoft: si quedaran, la siguiente persona entraría a Webcursos
// con la cuenta anterior sin escribir nada.
@CapacitorPlugin(name = "GradeHubMoodle")
public final class GradeHubMoodle extends Plugin {
    // Lista cerrada: los `host` de NOTAS_PORTAL_POR_TENANT (src/data/carreras.js).
    static final Set<String> SITIOS = Set.of("webc.uai.cl");
    // Otras sesiones que se borran al salir: la intranet (GradeHubUAI usa las mismas
    // cookies) y donde Microsoft guarda la cuenta de la U.
    static final Set<String> SITIOS_LOGIN = Set.of("intranet.uai.cl", "login.microsoftonline.com", "login.microsoft.com", "login.live.com");
    static final int CURSOS_MAX = 30;
    static final int TABLA_MAX = 300_000;
    static final int RESPUESTA_MAX = 2_500_000;
    static final long ESPERA_MAX_MS = 150_000;
    static final int PROGRAMA_MAX = 8 * 1024 * 1024;

    // El mismo texto en MoodlePlugin.swift (tests/moodle-notas.test.js lo
    // compara). Devuelve '' si aún no hay sesión, o en JSON {cursos, eventos,
    // avisos}: ver el comentario de MoodlePlugin.swift.
    static final String LECTOR = """
const enlace = document.querySelector('a[href*="/login/logout.php?sesskey="]');
const campo = document.querySelector('input[name="sesskey"]');
const sinSesion = !document.body || document.body.classList.contains('notloggedin');
const config = sinSesion ? null : [...document.scripts].map(function (s) { return /"sesskey":"([A-Za-z0-9]+)"/.exec(s.textContent); }).find(Boolean);
const sesskey = enlace ? new URL(enlace.href).searchParams.get('sesskey') : (campo ? campo.value : (config ? config[1] : ''));
if (!sesskey) return '';
const ajax = async function (metodo, args) {
  const r = await fetch('/lib/ajax/service.php?sesskey=' + encodeURIComponent(sesskey) + '&info=' + metodo, {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify([{index: 0, methodname: metodo, args: args}])});
  const j = await r.json();
  if (!Array.isArray(j) || !j[0] || j[0].error || !j[0].data) throw new Error(metodo);
  return j[0].data;
};
const pagina = async function (ruta) {
  const u = new URL(ruta, location.href);
  if (u.origin !== location.origin) return '';
  const p = await fetch(u.href, {credentials: 'same-origin'});
  return p.ok ? await p.text() : '';
};
const dom = function (html) { return new DOMParser().parseFromString(html, 'text/html'); };
const texto = function (el, max) {
  if (!el) return '';
  const w = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const partes = [];
  while (w.nextNode()) partes.push(w.currentNode.nodeValue);
  return partes.join(' ').slice(0, max);
};
const datos = await ajax('core_course_get_enrolled_courses_by_timeline_classification', {offset: 0, limit: 0, classification: 'inprogress', sort: 'fullname'});
const cursos = [];
const avisos = [];
const desde = Date.now() / 1000 - 120 * 86400;
let total = 0;
let totalAvisos = 0;
const leerCurso = async function (c) {
  const t = await pagina('/grade/report/user/index.php?id=' + encodeURIComponent(c.id));
  const i = t.search(/<table[^>]*user-grade/);
  const f = i < 0 ? -1 : t.indexOf('</table>', i);
  let tabla = f < 0 ? '' : t.slice(i, f + 8).slice(0, 300000);
  if (total + tabla.length > 1500000) tabla = '';
  total += tabla.length;
  const programas = [];
  let foro = '';
  try {
    const vista = dom(await pagina('/course/view.php?id=' + encodeURIComponent(c.id)));
    for (const li of vista.querySelectorAll('li.activity')) {
      const a = li.querySelector('a[href*="/mod/"]');
      if (!a) continue;
      const url = new URL(a.getAttribute('href'), location.href);
      const nombre = texto(li.querySelector('.instancename') || a, 200);
      if (!foro && li.classList.contains('modtype_forum')) foro = url.searchParams.get('id') || '';
      if (li.classList.contains('modtype_resource') && programas.length < 3 && /programa|syllabus/i.test(nombre) && !/pauta|r[uú]brica|protocolo/i.test(nombre)) {
        const icono = li.querySelector('img');
        programas.push({id: Number(url.searchParams.get('id')), nombre: nombre, pdf: String(icono ? icono.getAttribute('src') : '').indexOf('/f/pdf') >= 0});
      }
    }
    if (foro) {
      const lista = dom(await pagina('/mod/forum/view.php?id=' + encodeURIComponent(foro)));
      let leidos = 0;
      for (const item of lista.querySelectorAll('[data-region="discussion-list-item"]')) {
        const a = item.querySelector('a[href*="discuss.php?d="]');
        const hora = item.querySelector('time[data-timestamp]');
        const cuando = hora ? Number(hora.getAttribute('data-timestamp')) : 0;
        if (!a || cuando < desde || leidos >= 8 || totalAvisos > 600000) continue;
        leidos++;
        const hilo = dom(await pagina(a.getAttribute('href')));
        const cuerpo = texto(hilo.querySelector('article .post-content-container'), 4000);
        totalAvisos += cuerpo.length;
        avisos.push({curso: Number(c.id), titulo: texto(a, 200), texto: cuerpo, publicado: cuando});
      }
    }
  } catch (e) {
    foro = '';
  }
  return {id: Number(c.id), nombre: String(c.fullname || '').slice(0, 300), corto: String(c.shortname || '').slice(0, 120), tabla: tabla, programas: programas};
};
const inscritos = (datos.courses || []).slice(0, 30);
for (let n = 0; n < inscritos.length; n += 4) {
  cursos.push(...await Promise.all(inscritos.slice(n, n + 4).map(leerCurso)));
}
const eventos = [];
const vistos = {};
const hoy = new Date();
for (let k = 0; k < 5; k++) {
  const m = new Date(hoy.getFullYear(), hoy.getMonth() + k, 1);
  let mes = null;
  try {
    mes = await ajax('core_calendar_get_calendar_monthly_view', {year: m.getFullYear(), month: m.getMonth() + 1, courseid: 1, categoryid: 0, includenavigation: false, mini: true, day: 1});
  } catch (e) {
    mes = null;
  }
  for (const w of (mes && mes.weeks) || []) {
    for (const d of w.days || []) {
      for (const e of d.events || []) {
        if (vistos[e.id] || eventos.length >= 300) continue;
        vistos[e.id] = 1;
        eventos.push({id: Number(e.id), curso: Number((e.course && e.course.id) || e.courseid || 0), nombre: String(e.name || '').slice(0, 200), modulo: String(e.modulename || '').slice(0, 40), tipo: String(e.eventtype || '').slice(0, 40), inicio: Number(e.timestart || 0), duracion: Number(e.timeduration || 0)});
      }
    }
  }
}
return JSON.stringify({cursos: cursos, eventos: eventos, avisos: avisos});
""";
    // Android no espera promesas en evaluateJavascript: el resultado queda en
    // una variable de la página y se consulta cada 300 ms.
    private static final String ARRANQUE = "(function(){window.__ghLectorMoodle=null;(async function(){\n";
    private static final String CIERRE = "\n})().then(function(v){window.__ghLectorMoodle={ok:v};},function(e){window.__ghLectorMoodle={error:true};});})();";
    private static final String CONSULTA = "window.__ghLectorMoodle";
    // El enlace de salir no está en todas las páginas: se mira lo mismo que en
    // GradeHubUAI (prueba de Lucas, 1-1-2027).
    private static final String CON_SESION = GradeHubUAI.HAY_SESION_WEBCURSOS;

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

    // El programa del curso en PDF, con las cookies del sitio (las de la vista
    // web, que en Android son de toda la app). Lo mismo que en iOS: solo
    // mod/resource/view.php con id numérico, redirecciones dentro del sitio,
    // tope PROGRAMA_MAX y solo PDF.
    @PluginMethod
    public void descargarPrograma(PluginCall call) {
        String sitio = call.getString("sitio", "").toLowerCase(Locale.ROOT);
        if (!SITIOS.contains(sitio)) { call.reject("Ese sitio no está permitido."); return; }
        Integer recurso = call.getInt("recurso");
        if (recurso == null || recurso <= 0) { call.reject("Ese programa no existe."); return; }
        getActivity().runOnUiThread(() -> {
            String cookie = CookieManager.getInstance().getCookie("https://" + sitio + "/");
            new Thread(() -> bajarPrograma(call, sitio, recurso, cookie)).start();
        });
    }

    private static void bajarPrograma(PluginCall call, String sitio, int recurso, String cookie) {
        try {
            URL url = new URL("https://" + sitio + "/mod/resource/view.php?id=" + recurso + "&redirect=1");
            for (int saltos = 0; saltos < 5; saltos++) {
                HttpURLConnection con = (HttpURLConnection) url.openConnection();
                con.setInstanceFollowRedirects(false);
                con.setConnectTimeout(15_000);
                con.setReadTimeout(30_000);
                con.setUseCaches(false);
                if (cookie != null) con.setRequestProperty("Cookie", cookie);
                int estado = con.getResponseCode();
                if (estado >= 300 && estado < 400) {
                    String destino = con.getHeaderField("Location");
                    con.disconnect();
                    if (destino == null) break;
                    URL siguiente = new URL(url, destino);
                    if (!"https".equals(siguiente.getProtocol()) || !sitio.equalsIgnoreCase(siguiente.getHost())) break;
                    url = siguiente;
                    continue;
                }
                if (estado != 200) { con.disconnect(); break; }
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                try (InputStream entrada = con.getInputStream()) {
                    byte[] trozo = new byte[16384];
                    int n;
                    while ((n = entrada.read(trozo)) > 0) {
                        bytes.write(trozo, 0, n);
                        if (bytes.size() > PROGRAMA_MAX) { call.reject("No pudimos bajar el programa.", "DESCARGA"); return; }
                    }
                } finally {
                    con.disconnect();
                }
                byte[] pdf = bytes.toByteArray();
                if (pdf.length < 5 || pdf[0] != '%' || pdf[1] != 'P' || pdf[2] != 'D' || pdf[3] != 'F' || pdf[4] != '-') {
                    call.reject("El programa no está en PDF.", "NO_PDF");
                    return;
                }
                call.resolve(new JSObject().put("base64", Base64.encodeToString(pdf, Base64.NO_WRAP)));
                return;
            }
            call.reject("No pudimos bajar el programa.", "DESCARGA");
        } catch (Exception e) {
            call.reject("No pudimos bajar el programa.", "DESCARGA");
        }
    }

    @PluginMethod
    public void olvidar(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            CookieManager cookies = CookieManager.getInstance();
            for (String sitio : SITIOS) borrarCookies(cookies, sitio);
            for (String sitio : SITIOS_LOGIN) borrarCookies(cookies, sitio);
            cookies.flush();
            call.resolve();
        });
    }

    // getCookie no dice de qué dominio es cada una: se vence la del sitio y la
    // compartida con sus dominios de arriba. Sin Secure, Chromium no deja tocar
    // las «__Host-» ni las «__Secure-».
    private static void borrarCookies(CookieManager cookies, String sitio) {
        String url = "https://" + sitio;
        String todas = cookies.getCookie(url);
        if (todas == null) return;
        for (String par : todas.split(";")) {
            String nombre = par.split("=", 2)[0].trim();
            if (nombre.isEmpty()) continue;
            String vencida = nombre + "=; Max-Age=0; Path=/; Secure";
            cookies.setCookie(url, vencida);
            for (String dominio = sitio; dominio.indexOf('.') > 0; dominio = dominio.substring(dominio.indexOf('.') + 1)) {
                cookies.setCookie(url, vencida + "; Domain=" + dominio);
            }
        }
    }

    static JSObject proyectar(JSONObject datos) {
        JSArray cursos = new JSArray();
        JSONArray lc = datos.optJSONArray("cursos");
        for (int i = 0; lc != null && i < lc.length() && cursos.length() < CURSOS_MAX; i++) {
            JSONObject c = lc.optJSONObject(i);
            if (c == null || c.optLong("id", 0) <= 0) continue;
            JSArray programas = new JSArray();
            JSONArray lp = c.optJSONArray("programas");
            for (int k = 0; lp != null && k < lp.length() && programas.length() < 3; k++) {
                JSONObject p = lp.optJSONObject(k);
                if (p == null || p.optLong("id", 0) <= 0) continue;
                JSObject q = new JSObject();
                q.put("id", p.optLong("id"));
                q.put("nombre", recortar(p.optString("nombre", ""), 200));
                q.put("pdf", p.optBoolean("pdf", false));
                programas.put(q);
            }
            JSObject p = new JSObject();
            p.put("id", c.optLong("id"));
            p.put("nombre", recortar(c.optString("nombre", ""), 300));
            p.put("corto", recortar(c.optString("corto", ""), 120));
            p.put("tabla", recortar(c.optString("tabla", ""), TABLA_MAX));
            p.put("programas", programas);
            cursos.put(p);
        }
        JSArray eventos = new JSArray();
        JSONArray le = datos.optJSONArray("eventos");
        for (int i = 0; le != null && i < le.length() && eventos.length() < 300; i++) {
            JSONObject e = le.optJSONObject(i);
            if (e == null) continue;
            JSObject q = new JSObject();
            q.put("id", e.optLong("id"));
            q.put("curso", e.optLong("curso"));
            q.put("nombre", recortar(e.optString("nombre", ""), 200));
            q.put("modulo", recortar(e.optString("modulo", ""), 40));
            q.put("tipo", recortar(e.optString("tipo", ""), 40));
            q.put("inicio", e.optLong("inicio"));
            q.put("duracion", e.optLong("duracion"));
            eventos.put(q);
        }
        JSArray avisos = new JSArray();
        JSONArray la = datos.optJSONArray("avisos");
        for (int i = 0; la != null && i < la.length() && avisos.length() < 240; i++) {
            JSONObject a = la.optJSONObject(i);
            if (a == null) continue;
            JSObject q = new JSObject();
            q.put("curso", a.optLong("curso"));
            q.put("titulo", recortar(a.optString("titulo", ""), 200));
            q.put("texto", recortar(a.optString("texto", ""), 4000));
            q.put("publicado", a.optLong("publicado"));
            avisos.put(q);
        }
        JSObject out = new JSObject();
        out.put("cursos", cursos);
        out.put("eventos", eventos);
        out.put("avisos", avisos);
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

        // El tema que sigue al modo oscuro existe desde Android 10; la app parte en el 7.
        Dialog d = new Dialog(getActivity(), Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
            ? android.R.style.Theme_DeviceDefault_DayNight : android.R.style.Theme_DeviceDefault_Light_NoActionBar);
        d.requestWindowFeature(Window.FEATURE_NO_TITLE);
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
        leyendoTexto.setText("Leyendo tus cursos…");
        leyendoTexto.setPadding(0, dp(12), 0, 0);
        velo.addView(leyendoTexto);
        velo.setVisibility(View.GONE);
        velo.setClickable(true);
        cuerpo.addView(velo, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        raiz.addView(barra, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        raiz.addView(cuerpo, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        d.setContentView(raiz);

        java.util.function.BiConsumer<JSObject, String> terminar = (datos, error) -> {
            if (terminado[0]) return;
            terminado[0] = true;
            reloj.removeCallbacksAndMessages(null);
            web.stopLoading();
            dialogo = null;
            if (d.isShowing()) d.dismiss();
            web.destroy();
            if (datos != null) call.resolve(datos);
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
                        terminar.accept(proyectar(new JSONObject(texto)), null);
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
                    velo.announceForAccessibility("Leyendo tus cursos");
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
