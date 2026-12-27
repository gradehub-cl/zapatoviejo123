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

import androidx.webkit.Profile;
import androidx.webkit.ProfileStore;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.security.SecureRandom;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONTokener;

// Docencia Web de la FEN dentro de la app, en Android (16-12-2026). Lo mismo
// que FENPlugin.swift: la persona entra en la página de la FEN (la app no lee
// la de inicio de sesión) y, con esa sesión, la app lee sus cursos, solemnes,
// programas y las notas de Registro Curricular. Perfil de WebView propio que
// se borra al cerrar, como GradeHubPortalUC.
@CapacitorPlugin(name = "GradeHubFEN")
public final class GradeHubFEN extends Plugin {
    static final String PERFIL = "gradehub-fen";
    static final String INICIO = "https://docenciaweb.fen.uchile.cl/";
    static final String NOTAS = "https://registrocurricular.fen.uchile.cl/SecretariaEstudios/MisNotas";
    static final String HOST_DOCENCIA = "docenciaweb.fen.uchile.cl";
    static final String REGISTRO = "https://registrocurricular.fen.uchile.cl/";
    static final String HOST_REGISTRO = "registrocurricular.fen.uchile.cl";
    static final long ESPERA_MAX_MS = 60_000;
    static final Set<String> RUTAS_SIN_LECTURA = new HashSet<>(Arrays.asList(
        "", "/", "/home/index", "/home/validaacceso", "/home/cierresesion", "/home/login", "/account/login"));

    private Dialog dialogo;
    private final SecureRandom azar = new SecureRandom();

    static boolean navegacionPermitida(String url) {
        if (url == null) return false;
        Uri u = Uri.parse(url);
        String host = u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
        return "https".equalsIgnoreCase(u.getScheme()) && (host.equals("fen.uchile.cl") || host.endsWith(".fen.uchile.cl"));
    }
    static boolean subMarcoPermitido(String url) {
        return "about:blank".equals(url) || navegacionPermitida(url);
    }
    static boolean lecturaPermitida(String url) {
        if (!navegacionPermitida(url)) return false;
        Uri u = Uri.parse(url);
        String host = u.getHost().toLowerCase(Locale.ROOT);
        if (!host.equals(HOST_DOCENCIA) && !host.equals(HOST_REGISTRO)) return false;
        String ruta = u.getPath() == null ? "" : u.getPath().toLowerCase(Locale.ROOT);
        return !RUTAS_SIN_LECTURA.contains(ruta);
    }
    // Docencia Web en cualquiera de sus páginas: la lectura pide sola Mis Cursos
    // y solo ahí se sabe si hay sesión. Después de entrar, la FEN puede dejar a
    // la persona en la misma dirección del inicio de sesión.
    static boolean enDocencia(String url) { return navegacionPermitida(url) && HOST_DOCENCIA.equalsIgnoreCase(Uri.parse(url).getHost()); }
    static boolean enRegistro(String url) { return navegacionPermitida(url) && HOST_REGISTRO.equalsIgnoreCase(Uri.parse(url).getHost()); }
    static String host(String url) {
        String h = url == null ? null : Uri.parse(url).getHost();
        return h == null ? HOST_DOCENCIA : h;
    }

    static String envolver(String variable, String cuerpo) {
        return "(function(){window." + variable + "=null;(async function(){\n"
            + cuerpo
            + "\n})().then(function(v){window." + variable + "={ok:v};},function(e){window." + variable + "={error:true};});})();";
    }

    // Mismo texto que FENPlugin.swift (lo comprueba tests/fen-docencia.test.js).
    static final String SCRIPT_DOCENCIA = """
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const leer=async u=>{try{const r=await fetch(u,{credentials:'same-origin'});if(!r.ok)return null;return new DOMParser().parseFromString(await r.text(),'text/html');}catch(e){return null;}};
const filas=t=>[...t.querySelectorAll('tr')].slice(0,300).map(f=>[...f.children].slice(0,12).map(c=>X(c).slice(0,200)));
const mis=await leer('/Home/MisCursos');
if(!mis)return {estado:'error'};
if(mis.querySelector('form[action*="ValidaAcceso"]'))return {estado:'login'};
const zona=mis.querySelector('#misClases');
const caja=zona&&zona.querySelector('a[href*="DetalleCurso"]')?zona:mis.body;
const vistos={},cursos=[];
for(const a of caja.querySelectorAll('a[href*="DetalleCurso"]')){
  const u=new URL(a.getAttribute('href'),location.origin);
  const catedra=T(u.searchParams.get('Catedra')),seccion=T(u.searchParams.get('Seccion')),periodo=T(u.searchParams.get('Periodo'));
  const k=catedra+'/'+seccion+'/'+periodo;
  if(!catedra||vistos[k])continue;
  vistos[k]=1;
  const fila=a.closest('tr')||a.parentElement;
  cursos.push({catedra:catedra.slice(0,20),seccion:seccion.slice(0,5),periodo:periodo.slice(0,8),texto:fila?X(fila):X(a).slice(0,600)});
  if(cursos.length>=12)break;
}
const sol=await leer('/Home/SolemnesExamenes');
const solemnes=sol?[...sol.querySelectorAll('table')].slice(0,4).map(filas):[];
const programas=[];
let total=0;
for(const c of cursos){
  const p=await leer('/Curso/Programas?cod_catedra='+encodeURIComponent(c.catedra)+'&cod_seccion='+encodeURIComponent(c.seccion)+'&periodo='+encodeURIComponent(c.periodo));
  if(!p)continue;
  const a=[...p.querySelectorAll('a[href*="DescargaArchivos"]')].find(x=>/[.]pdf$/i.test(X(x)));
  if(!a)continue;
  const u=new URL(a.getAttribute('href'),location.origin);
  if(u.origin!==location.origin)continue;
  let r=null;
  try{r=await fetch(u.href,{credentials:'same-origin'});}catch(e){}
  if(!r||!r.ok)continue;
  const b=await r.blob();
  if(b.size>4194304||total+b.size>10485760)continue;
  const ini=new Uint8Array(await b.slice(0,4).arrayBuffer());
  if(String.fromCharCode(ini[0],ini[1],ini[2],ini[3])!=='%PDF')continue;
  const base64=await new Promise((ok,mal)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=mal;f.readAsDataURL(b);});
  total+=b.size;
  programas.push({catedra:c.catedra,seccion:c.seccion,periodo:c.periodo,base64});
}
return {estado:'ok',cursos,solemnes,programas,forma:'clases:'+(zona?1:0)+' enlaces:'+mis.querySelectorAll('a[href*="DetalleCurso"]').length+' cursos:'+cursos.length+' tablas:'+solemnes.length+' programas:'+programas.length};
""";

    static final String SCRIPT_REGISTRO = """
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const NOTAS='/SecretariaEstudios/MisNotas',vio=[];
let login=false,abrio=false;
const pedir=async u=>{
  try{
    const r=await fetch(u,{credentials:'same-origin'});
    vio.push(r.status);
    if(!r.ok)return null;
    const d=new DOMParser().parseFromString(await r.text(),'text/html');
    login=!!d.querySelector('form[action*="ValidaAcceso"]');
    return d;
  }catch(e){vio.push('red');return null;}
};
const tabla=d=>d&&d.querySelector('#tHistorialAlumno');
const notas=async u=>{const d=await pedir(u);if(d&&!login)abrio=true;return tabla(d);};
let t=tabla(document);
if(t)vio.push('abierta');
if(!t)t=await notas(NOTAS);
if(!t){
  const inicio=await pedir('/');
  const a=inicio&&[...inicio.querySelectorAll('a[href*="MisNotas"]')][0];
  const u=a?new URL(a.getAttribute('href'),location.origin):null;
  t=await notas(u&&u.origin===location.origin?u.href:NOTAS);
}
const forma='notas:'+vio.join(',');
if(!t)return {estado:login?'login':abrio?'vacio':'error',forma};
return {estado:'ok',forma,notas:[...t.querySelectorAll('tr')].slice(0,600).map(f=>[...f.children].slice(0,12).map(c=>X(c).slice(0,200)))};
""";

    @PluginMethod
    public void abrir(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (dialogo != null) { call.reject("Ya hay una ventana abierta."); return; }
            if (!WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) {
                call.reject("Actualiza Android System WebView para traer tus datos de la FEN.", "NO_DISPONIBLE");
                return;
            }
            mostrar(call);
        });
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getContext().getResources().getDisplayMetrics()));
    }

    private static void limpiar(Profile perfil) {
        CookieManager cookies = perfil.getCookieManager();
        cookies.removeAllCookies(null);
        cookies.flush();
        perfil.getWebStorage().deleteAllData();
    }

    private String variable() {
        byte[] b = new byte[8];
        azar.nextBytes(b);
        StringBuilder s = new StringBuilder("__gh");
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    private static JSONArray lista(JSONObject o, String clave) {
        JSONArray a = o == null ? null : o.optJSONArray(clave);
        return a == null ? new JSONArray() : a;
    }

    private void mostrar(PluginCall call) {
        final boolean[] terminado = {false};
        final boolean[] leyendo = {false};
        final boolean[] irAlRegistro = {false};
        final boolean[] porElInicio = {false};
        final StringBuilder registro = new StringBuilder();
        final JSONObject[] docencia = {null};
        final int[] generacion = {0};
        final Handler reloj = new Handler(Looper.getMainLooper());
        final Profile perfil = ProfileStore.getInstance().getOrCreateProfile(PERFIL);
        limpiar(perfil);

        int tema = android.os.Build.VERSION.SDK_INT >= 29
            ? android.R.style.Theme_DeviceDefault_DayNight
            : android.R.style.Theme_DeviceDefault_Light_NoActionBar;
        Dialog d = new Dialog(getActivity(), tema);
        d.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        dialogo = d;

        LinearLayout raiz = new LinearLayout(getContext());
        raiz.setOrientation(LinearLayout.VERTICAL);
        raiz.setFitsSystemWindows(true);

        LinearLayout barra = new LinearLayout(getContext());
        barra.setOrientation(LinearLayout.HORIZONTAL);
        barra.setGravity(Gravity.CENTER_VERTICAL);
        barra.setPadding(dp(4), 0, dp(16), 0);
        barra.setMinimumHeight(dp(56));
        Button cerrar = new Button(getContext(), null, android.R.attr.borderlessButtonStyle);
        cerrar.setText("Cerrar");
        cerrar.setMinHeight(dp(48));
        cerrar.setMinWidth(dp(48));
        TextView direccion = new TextView(getContext());
        direccion.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
        direccion.setSingleLine(true);
        direccion.setPadding(dp(8), 0, 0, 0);
        barra.addView(cerrar);
        barra.addView(direccion, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        FrameLayout cuerpo = new FrameLayout(getContext());
        WebView web = new WebView(getContext());
        WebViewCompat.setProfile(web, PERFIL);
        WebSettings ajustes = web.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setAllowFileAccess(false);
        ajustes.setAllowContentAccess(false);
        ajustes.setSupportMultipleWindows(false);
        cuerpo.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        ProgressBar cargando = new ProgressBar(getContext());
        cuerpo.addView(cargando, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER));

        LinearLayout pie = new LinearLayout(getContext());
        pie.setOrientation(LinearLayout.VERTICAL);
        pie.setPadding(dp(16), dp(8), dp(16), dp(12));
        TypedValue fondo = new TypedValue();
        if (getContext().getTheme().resolveAttribute(android.R.attr.colorBackground, fondo, true)) pie.setBackgroundColor(fondo.data);
        else pie.setBackgroundColor(Color.WHITE);
        TextView aviso = new TextView(getContext());
        aviso.setText("Tu clave la recibe la FEN. GradeHub no la ve ni la guarda.");
        aviso.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        Button traer = new Button(getContext());
        traer.setText("Traer lo que encontramos");
        traer.setMinHeight(dp(48));
        traer.setEnabled(false);
        pie.addView(aviso);
        pie.addView(traer, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        raiz.addView(barra, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        raiz.addView(cuerpo, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        raiz.addView(pie, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        d.setContentView(raiz);

        java.util.function.Consumer<JSObject> terminar = resultado -> {
            if (terminado[0]) return;
            terminado[0] = true;
            reloj.removeCallbacksAndMessages(null);
            web.stopLoading();
            dialogo = null;
            if (d.isShowing()) d.dismiss();
            web.destroy();
            limpiar(perfil);
            call.resolve(resultado);
        };
        cerrar.setOnClickListener(v -> terminar.accept(new JSObject().put("cancelado", true)));
        d.setOnCancelListener(x -> terminar.accept(new JSObject().put("cancelado", true)));

        java.util.function.Consumer<JSONArray> terminarCon = notas -> {
            JSONObject doc = docencia[0];
            if (doc == null) return;
            JSObject r = new JSObject();
            r.put("tipo", "fen");
            r.put("cursos", lista(doc, "cursos"));
            r.put("solemnes", lista(doc, "solemnes"));
            r.put("programas", lista(doc, "programas"));
            if (notas != null) r.put("notas", notas);
            r.put("pasos", "android > docencia:ok > " + doc.optString("forma", "") + (registro.length() == 0 ? " > registro:sin-leer" : registro.toString()));
            terminar.accept(r);
        };

        // Corre un cuerpo async en la página y entrega su resultado (o null).
        java.util.function.BiConsumer<String, java.util.function.Consumer<JSONObject>> correr = (script, alTerminar) -> {
            String var = variable();
            final int gen = generacion[0];
            long inicio = System.currentTimeMillis();
            web.evaluateJavascript(envolver(var, script), null);
            Runnable consultar = new Runnable() {
                @Override public void run() {
                    if (terminado[0] || gen != generacion[0]) return;
                    web.evaluateJavascript("(function(){var v=window." + var + ";if(v!==null&&v!==undefined)delete window." + var + ";return v===undefined?null:v;})()", valor -> {
                        if (terminado[0] || gen != generacion[0]) return;
                        if (valor == null || "null".equals(valor)) {
                            if (System.currentTimeMillis() - inicio > ESPERA_MAX_MS) alTerminar.accept(null);
                            else reloj.postDelayed(this, 400);
                            return;
                        }
                        try {
                            Object o = new JSONTokener(valor).nextValue();
                            JSONObject r = o instanceof JSONObject ? (JSONObject) o : null;
                            alTerminar.accept(r == null ? null : r.optJSONObject("ok"));
                        } catch (Exception e) { alTerminar.accept(null); }
                    });
                }
            };
            reloj.postDelayed(consultar, 400);
        };

        java.util.function.Consumer<Boolean> leerDocencia = automatico -> {
            if (leyendo[0] || docencia[0] != null || !enDocencia(web.getUrl())) return;
            leyendo[0] = true;
            traer.setEnabled(false);
            if (!automatico) aviso.setText("Buscando tus cursos…");
            correr.accept(SCRIPT_DOCENCIA, r -> {
                leyendo[0] = false;
                if (r == null || !"ok".equals(r.optString("estado", ""))) {
                    if (!automatico) aviso.setText("Todavía no encontramos tus cursos. Entra con tu cuenta FEN y espera un momento.");
                    traer.setEnabled(enDocencia(web.getUrl()));
                    return;
                }
                docencia[0] = r;
                irAlRegistro[0] = true;
                traer.setEnabled(true);
                aviso.setText("Ahora tus notas de semestres pasados…");
                web.loadUrl(NOTAS);
            });
        };
        Runnable leerRegistro = () -> {
            if (leyendo[0]) return;
            leyendo[0] = true;
            correr.accept(SCRIPT_REGISTRO, r -> {
                leyendo[0] = false;
                String estado = r == null ? "excepcion" : r.optString("estado", "");
                boolean ok = "ok".equals(estado);
                boolean otraVuelta = !ok && !porElInicio[0];
                registro.append(" > ").append(r == null ? "" : r.optString("forma", "")).append(" > registro:").append(estado).append(otraVuelta ? "-inicio" : "");
                if (otraVuelta) {
                    // Segunda y última vuelta, igual que en iPhone.
                    porElInicio[0] = true;
                    web.loadUrl(REGISTRO);
                    return;
                }
                terminarCon.accept(ok ? lista(r, "notas") : null);
            });
        };

        traer.setOnClickListener(v -> {
            if (docencia[0] != null) terminarCon.accept(null);
            else leerDocencia.accept(false);
        });

        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest pedido) {
                String destino = pedido.getUrl().toString();
                boolean ok = pedido.isForMainFrame() ? navegacionPermitida(destino) : subMarcoPermitido(destino);
                if (!ok && pedido.isForMainFrame()) aviso.setText("Esa página está fuera de la FEN: no la abrimos acá.");
                return !ok;
            }
            @Override public void onPageStarted(WebView view, String actual, android.graphics.Bitmap icono) {
                generacion[0]++;
                leyendo[0] = false;
                cargando.setVisibility(View.VISIBLE);
                traer.setEnabled(docencia[0] != null);
                direccion.setText("🔒 " + host(actual));
            }
            @Override public void onPageFinished(WebView view, String actual) {
                if (terminado[0]) return;
                cargando.setVisibility(View.GONE);
                direccion.setText("🔒 " + host(actual));
                traer.setEnabled(docencia[0] != null || enDocencia(actual));
                if (docencia[0] == null && enDocencia(actual)) leerDocencia.accept(true);
                else if (irAlRegistro[0] && enRegistro(actual)) leerRegistro.run();
                else if (irAlRegistro[0]) terminarCon.accept(null);
            }
        });
        // Los archivos no se descargan acá.
        web.setDownloadListener((u, agente, disposicion, tipo, largo) -> aviso.setText("Los archivos se traen solos al terminar."));

        d.show();
        web.loadUrl(INICIO);
    }
}
