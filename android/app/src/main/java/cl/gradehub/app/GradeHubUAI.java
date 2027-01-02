package cl.gradehub.app;

import android.app.Dialog;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.security.SecureRandom;
import java.util.Locale;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONTokener;

// «Traer todo desde Mi UAI» en Android (2-1-2027). Lo mismo que UAIPlugin.swift:
// la persona entra con su cuenta UAI en una vista aparte (la clave o el código
// van solo a Microsoft y la app no lee esas páginas) y, con la sesión abierta,
// `LECTOR` pide a la misma intranet los ramos, notas, programas, horario y
// Situación Académica. Después, si se puede, Webcursos aporta fechas y avisos
// con el lector de GradeHubMoodle. Solo lectura; no se devuelve nombre ni RUT.
//
// Las cookies son las de la app, como en GradeHubMoodle: es la misma cuenta
// Microsoft y se borra igual (GradeHubMoodle.olvidar).
@CapacitorPlugin(name = "GradeHubUAI")
public final class GradeHubUAI extends Plugin {
    static final String INICIO = "https://intranet.uai.cl/Account/SignIn";
    static final String WEBCURSOS = "https://webc.uai.cl/my/";
    static final String HOST_INTRANET = "intranet.uai.cl";
    static final String HOST_WEBCURSOS = "webc.uai.cl";
    static final int FALLOS_MAX = 4;

    // Moodle marca con `notloggedin` toda página sin sesión.
    static final String HAY_SESION_WEBCURSOS = "!!document.body && document.body.id.indexOf('page-') === 0 && !document.body.classList.contains('notloggedin') && !document.querySelector('input[type=password]')";

    // Mismo texto que UAIPlugin.swift (lo comprueba tests/uai-intranet.test.js).
    static final String LECTOR = """
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{if(!n)return '';const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const dom=h=>new DOMParser().parseFromString(h,'text/html');
const dentro=u=>{const x=new URL(u,location.href);return x.origin===location.origin&&x.pathname.toLowerCase().indexOf('/webpages/')===0;};
const leer=async u=>{const r=await fetch(u,{credentials:'same-origin'});return r.ok&&dentro(r.url)?dom(await r.text()):null;};
const RUTA='/WebPages/MisRamos/';
const mis=await leer(RUTA+'MisRamos.aspx');
if(!mis)return {estado:'login'};
const campos=d=>{
  const b=new URLSearchParams();
  for(const e of d.querySelectorAll('form input,form select,form textarea')){
    const t=(e.type||'').toLowerCase();
    if(!e.name||['image','submit','button','file','reset'].includes(t))continue;
    if((t==='checkbox'||t==='radio')&&!e.checked)continue;
    b.append(e.name,e.value);
  }
  return b;
};
const enviar=(ruta,b,ajax)=>fetch(ruta,{method:'POST',credentials:'same-origin',headers:Object.assign({'Content-Type':'application/x-www-form-urlencoded; charset=utf-8'},ajax?{'X-MicrosoftAjax':'Delta=true'}:{}),body:b.toString()});
const detalle=async (pag,gestor,id,valor)=>{
  const b=campos(pag.d),panel=gestor+'RTMPanel';
  b.set('ctl00$ToolkitScriptManager1',panel+'|'+panel);
  b.set(gestor.split('$').join('_')+'_ClientState',JSON.stringify({AjaxTargetControl:id,Value:valor}));
  b.set('__EVENTTARGET',panel);b.set('__EVENTARGUMENT','');b.set('__ASYNCPOST','true');
  try{
    const r=await enviar(pag.ruta,b,true);
    return r.ok&&dentro(r.url)?dom((await r.text()).split('|hiddenField|')[0]):null;
  }catch(e){return null;}
};
const codigo=d=>[...d.querySelectorAll('script:not([src])')].map(s=>s.textContent).join(' ');
const valorDe=(js,id)=>{const i=js.indexOf("['"+id+"','");if(i<0)return '';return js.slice(i,js.indexOf(']',i)).split("'")[5]||'';};
const ramosDe=(d,ruta,control)=>{
  const t=d&&d.querySelector('table[id$="'+control+'_RadGrid1_ctl00"]');
  if(!t)return [];
  const js=codigo(d),pag={d,ruta};
  return [...t.rows].slice(0,150).filter(f=>f.cells.length>=8&&f.querySelector('a[id$="_targetControl"]')).map(f=>{
    const c=[...f.cells].map(x=>X(x).slice(0,200)),a=f.querySelector('a[id$="_targetControl"]'),p=f.querySelector('input[name$="imgPdfSylabous"]');
    return {sigla:c[1],seccion:c[2],nombre:c[3],periodo:c[4],resultado:c[5],pag,control,ancla:a.id,valor:valorDe(js,a.id),boton:p?p.name:''};
  });
};
const actuales=ramosDe(mis,RUTA+'MisRamos.aspx','wucMisRamos1');
const hist=ramosDe(await leer(RUTA+'MisRamosHistorico.aspx'),RUTA+'MisRamosHistorico.aspx','wucMisRamosHistorico1');
const ultimos=hist.filter(r=>r.periodo===hist[0].periodo);
const lista=actuales.concat(ultimos).slice(0,24);
const clases=[];
const jsMis=codigo(mis);
for(const td of [...mis.querySelectorAll('td[id^="ctl00_wucHorario1_"]')].slice(0,120)){
  const p=td.id.split('_');
  if(p.length!==5||!X(td)||clases.length>=48)continue;
  const d=await detalle({d:mis,ruta:RUTA+'MisRamos.aspx'},'ctl00$wucHorario1$RadToolTipManager1',td.id,valorDe(jsMis,td.id)||p[2]);
  const t=d&&d.querySelector('table.tblTTHorarioSeccion'),o={};
  if(t)for(const f of t.rows)if(f.cells.length>1)o[X(f.cells[0]).toLowerCase()]=X(f.cells[1]).slice(0,120);
  clases.push({sigla:X(td).slice(0,20),dia:Number(p[3]),modulo:Number(p[4]),tipo:o.tipo||'',seccion:o['sección']||'',profesor:o.instructor||'',horario:o.horario||'',sala:o.sala||''});
}
const ramos=[];
let total=0;
for(const r of lista){
  const o={sigla:r.sigla,seccion:r.seccion,nombre:r.nombre,periodo:r.periodo,resultado:r.resultado,actual:actuales.includes(r),notas:[],base64:''};
  if(r.valor){
    const d=await detalle(r.pag,'ctl00$ContentPlaceHolder1$'+r.control+'$RadToolTipManager1',r.ancla,r.valor);
    const t=d&&[...d.querySelectorAll('table.rgMasterTable')].find(x=>x.rows.length&&X(x.rows[0]).toLowerCase().indexOf('descripci')>=0);
    if(t)o.notas=[...t.rows].slice(1,81).filter(f=>f.cells.length===4).map(f=>[...f.cells].map(c=>X(c).slice(0,160)));
  }
  if(r.boton){
    try{
      const b=campos(r.pag.d);
      b.set('__EVENTTARGET',r.boton);b.set('__EVENTARGUMENT','');
      const p=await enviar(r.pag.ruta,b,false),x=p.ok&&dentro(p.url)&&(p.headers.get('content-type')||'').toLowerCase().indexOf('pdf')>=0?await p.blob():null;
      if(x&&x.size<=4194304&&total+x.size<=12582912){
        const n=new Uint8Array(await x.slice(0,4).arrayBuffer());
        if(String.fromCharCode(n[0],n[1],n[2],n[3])==='%PDF'){
          o.base64=await new Promise((ok,mal)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=mal;f.readAsDataURL(x);});
          total+=x.size;
        }
      }
    }catch(e){o.base64='';}
  }
  ramos.push(o);
}
const semestres=[];
const sit=await leer('/WebPages/SituacionAcademica/SituacionAcademica.aspx');
if(sit){
  let titulo='';
  for(const n of sit.querySelectorAll('h2.heading-section-ms,table.tbl-inscripciones')){
    if(n.tagName==='H2'){titulo=X(n).slice(0,80);continue;}
    if(semestres.length<40)semestres.push({titulo,filas:[...n.rows].slice(1,60).map(f=>[...f.cells].slice(0,9).map(c=>X(c).slice(0,200)))});
  }
}
return {estado:'ok',ramos,clases,semestres};
""";

    // El inicio de sesión pasa por varios sitios de Microsoft, así que se
    // permite navegar por https; leer, solo en los dos sitios de la UAI.
    static boolean navegacionPermitida(String url) {
        return url != null && ("about:blank".equals(url) || "https".equalsIgnoreCase(Uri.parse(url).getScheme()));
    }
    private static boolean enSitio(String url, String host) {
        if (url == null) return false;
        Uri u = Uri.parse(url);
        return "https".equalsIgnoreCase(u.getScheme()) && host.equalsIgnoreCase(u.getHost());
    }
    static boolean esIntranet(String url) {
        if (!enSitio(url, HOST_INTRANET)) return false;
        String ruta = Uri.parse(url).getPath();
        return ruta == null || !ruta.toLowerCase(Locale.ROOT).startsWith("/account");
    }
    static boolean esWebcursos(String url) { return enSitio(url, HOST_WEBCURSOS); }

    private Lectura abierta;

    @PluginMethod
    public void abrir(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (abierta != null) { call.reject("Ya está abierto"); return; }
            abierta = new Lectura(call);
            abierta.mostrar();
        });
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getContext().getResources().getDisplayMetrics()));
    }
    private static JSONArray lista(JSONObject o, String clave) {
        JSONArray a = o.optJSONArray(clave);
        return a == null ? new JSONArray() : a;
    }

    // Una ventana, de principio a fin. Todo corre en el hilo de la pantalla.
    private final class Lectura {
        private final PluginCall call;
        private final Handler reloj = new Handler(Looper.getMainLooper());
        private final SecureRandom azar = new SecureRandom();
        private Dialog dialogo;
        private WebView web;
        private TextView direccion, aviso, veloTexto;
        private Button seguir;
        private LinearLayout velo;
        private ProgressBar cargando;
        private JSONObject intranet;
        private boolean terminado, leyendo;
        // Cada lectura tiene su número: una respuesta o un plazo viejo no cuenta.
        private int turno, fallos;

        Lectura(PluginCall call) { this.call = call; }

        void mostrar() {
            int tema = android.os.Build.VERSION.SDK_INT >= 29
                ? android.R.style.Theme_DeviceDefault_DayNight
                : android.R.style.Theme_DeviceDefault_Light_NoActionBar;
            dialogo = new Dialog(getActivity(), tema);
            dialogo.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
            TypedValue fondo = new TypedValue();
            int colorFondo = dialogo.getContext().getTheme().resolveAttribute(android.R.attr.colorBackground, fondo, true) ? fondo.data : Color.WHITE;

            LinearLayout raiz = new LinearLayout(dialogo.getContext());
            raiz.setOrientation(LinearLayout.VERTICAL);
            raiz.setFitsSystemWindows(true);
            raiz.setBackgroundColor(colorFondo);

            LinearLayout barra = new LinearLayout(dialogo.getContext());
            barra.setGravity(Gravity.CENTER_VERTICAL);
            barra.setPadding(dp(4), 0, dp(16), 0);
            barra.setMinimumHeight(dp(56));
            Button cerrar = new Button(dialogo.getContext(), null, android.R.attr.borderlessButtonStyle);
            cerrar.setText("Cerrar");
            cerrar.setMinHeight(dp(48));
            cerrar.setMinWidth(dp(48));
            direccion = new TextView(dialogo.getContext());
            direccion.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
            direccion.setSingleLine(true);
            direccion.setPadding(dp(8), 0, 0, 0);
            cargando = new ProgressBar(dialogo.getContext(), null, android.R.attr.progressBarStyleSmall);
            barra.addView(cerrar);
            barra.addView(direccion, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            barra.addView(cargando);

            FrameLayout cuerpo = new FrameLayout(dialogo.getContext());
            web = new WebView(getContext());
            WebSettings ajustes = web.getSettings();
            ajustes.setJavaScriptEnabled(true);
            ajustes.setDomStorageEnabled(true);
            ajustes.setAllowFileAccess(false);
            ajustes.setAllowContentAccess(false);
            ajustes.setSupportMultipleWindows(false);
            CookieManager.getInstance().setAcceptCookie(true);
            cuerpo.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

            velo = new LinearLayout(dialogo.getContext());
            velo.setOrientation(LinearLayout.VERTICAL);
            velo.setGravity(Gravity.CENTER);
            velo.setPadding(dp(24), 0, dp(24), 0);
            velo.setBackgroundColor(colorFondo);
            velo.addView(new ProgressBar(dialogo.getContext()));
            veloTexto = new TextView(dialogo.getContext());
            veloTexto.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
            veloTexto.setGravity(Gravity.CENTER);
            veloTexto.setPadding(0, dp(12), 0, 0);
            velo.addView(veloTexto);
            velo.setVisibility(View.GONE);
            velo.setClickable(true);
            cuerpo.addView(velo, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

            LinearLayout pie = new LinearLayout(dialogo.getContext());
            pie.setOrientation(LinearLayout.VERTICAL);
            pie.setPadding(dp(16), dp(8), dp(16), dp(12));
            aviso = new TextView(dialogo.getContext());
            aviso.setText("Tu clave la recibe Microsoft, no GradeHub. Si la passkey no funciona acá, elige otra forma de iniciar sesión, como la app de autenticación.");
            aviso.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
            aviso.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
            seguir = new Button(dialogo.getContext());
            seguir.setText("Seguir sin Webcursos");
            seguir.setMinHeight(dp(48));
            seguir.setVisibility(View.GONE);
            pie.addView(aviso);
            pie.addView(seguir, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

            raiz.addView(barra, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            raiz.addView(cuerpo, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
            raiz.addView(pie, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            dialogo.setContentView(raiz);

            cerrar.setOnClickListener(v -> terminar(new JSObject().put("cancelado", true)));
            seguir.setOnClickListener(v -> terminarCon(null));
            // Atrás vuelve una página del inicio de sesión; en la primera, cierra.
            dialogo.setOnKeyListener((x, tecla, evento) -> {
                if (tecla != android.view.KeyEvent.KEYCODE_BACK || evento.getAction() != android.view.KeyEvent.ACTION_UP) return false;
                if (!leyendo && intranet == null && web.canGoBack()) { web.goBack(); return true; }
                return false;
            });
            // Al ir a la app de autenticación y volver, un roce no debe cerrarla.
            dialogo.setCanceledOnTouchOutside(false);
            dialogo.setOnCancelListener(x -> terminar(new JSObject().put("cancelado", true)));
            web.setWebViewClient(new Cliente());
            web.setDownloadListener((u, agente, disposicion, tipo, largo) -> aviso.setText("Los archivos se traen solos al terminar."));

            ponerDireccion(INICIO);
            dialogo.show();
            web.loadUrl(INICIO);
        }

        private final class Cliente extends WebViewClient {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
                boolean ok = navegacionPermitida(pedido.getUrl().toString());
                if (!ok && pedido.isForMainFrame()) aviso.setText("Esa opción abre otra app y acá no funciona. Elige otra forma de iniciar sesión, como el código de la app de autenticación.");
                return !ok;
            }
            @Override public void onPageStarted(WebView v, String url, Bitmap icono) {
                if (terminado) return;
                cargando.setVisibility(View.VISIBLE);
                ponerDireccion(url);
                // La página cambió a medio leer: esa lectura ya no va a responder.
                if (leyendo) lecturaCortada();
            }
            @Override public void onPageFinished(WebView v, String url) {
                if (terminado) return;
                cargando.setVisibility(View.GONE);
                ponerDireccion(url);
                if (intranet != null) revisarWebcursos();
                else if (esIntranet(url)) leerIntranet();
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest pedido, WebResourceError error) {
                if (terminado || !pedido.isForMainFrame()) return;
                if (intranet != null) { terminarCon(null); return; }
                aviso.setText("No pudimos abrir la página de la UAI. Revisa tu conexión, cierra y vuelve a intentarlo.");
            }
            // Android puede botar la página mientras la persona está en la app de
            // autenticación. Sin esto se cerraría GradeHub entera.
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detalle) {
                if (intranet != null) terminarCon(null);
                else terminar(new JSObject().put("cancelado", true));
                return true;
            }
        }

        private void ponerDireccion(String url) {
            String host = url == null ? null : Uri.parse(url).getHost();
            if (host == null) host = HOST_INTRANET;
            direccion.setText("🔒 " + host);
            direccion.setContentDescription("Página abierta: " + host);
        }
        private void mostrarVelo(String texto) {
            veloTexto.setText(texto);
            velo.setVisibility(View.VISIBLE);
            // La página de abajo no se lee con TalkBack mientras tanto.
            web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
            velo.announceForAccessibility(texto);
        }
        private void quitarVelo() {
            velo.setVisibility(View.GONE);
            web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
        }
        private void plazo(long ms, Runnable accion) {
            final int mio = turno;
            reloj.postDelayed(() -> { if (!terminado && turno == mio) accion.run(); }, ms);
        }

        // ─── Leer ───────────────────────────────────────────────────────────
        // Android no espera promesas: el resultado queda en una variable de la
        // página, con nombre al azar, y se consulta cada 400 ms. Entrega {ok} o null.
        private void correr(String script, Consumer<JSONObject> alTerminar) {
            byte[] b = new byte[8];
            azar.nextBytes(b);
            StringBuilder s = new StringBuilder("__gh");
            for (byte x : b) s.append(String.format(Locale.ROOT, "%02x", x));
            final String var = s.toString();
            web.evaluateJavascript(GradeHubFEN.envolver(var, script), null);
            consultar("(function(){var v=window." + var + ";if(v!==null&&v!==undefined)delete window." + var + ";return v===undefined?null:v;})()", alTerminar);
        }
        private void consultar(String consulta, Consumer<JSONObject> alTerminar) {
            final int mio = turno;
            plazo(400, () -> web.evaluateJavascript(consulta, valor -> {
                if (terminado || turno != mio) return;
                if (valor == null || "null".equals(valor)) { consultar(consulta, alTerminar); return; }
                JSONObject r = null;
                try {
                    Object o = new JSONTokener(valor).nextValue();
                    if (o instanceof JSONObject && ((JSONObject) o).has("ok")) r = (JSONObject) o;
                } catch (Exception e) { r = null; }
                alTerminar.accept(r);
            }));
        }

        private void leerIntranet() {
            if (leyendo || intranet != null) return;
            leyendo = true;
            turno++;
            mostrarVelo("Leyendo tus ramos, notas y programas. Puede tardar medio minuto.");
            // Una intranet que no responde no deja a nadie esperando sin salida.
            plazo(150_000, this::lecturaFallida);
            correr(LECTOR, r -> {
                JSONObject dic = r == null ? null : r.optJSONObject("ok");
                if (dic == null) { lecturaFallida(); return; }
                leyendo = false;
                if (!"ok".equals(dic.optString("estado", ""))) {
                    // Todavía no hay sesión: la persona sigue en la página.
                    turno++;
                    quitarVelo();
                    return;
                }
                intranet = dic;
                fallos = 0;
                pedirWebcursos();
            });
        }
        private void lecturaFallida() {
            turno++;
            leyendo = false;
            quitarVelo();
            aviso.setText("No pudimos leer la intranet. Cierra y vuelve a intentarlo en un rato.");
        }
        private void lecturaCortada() {
            fallos++;
            if (fallos >= FALLOS_MAX) {
                if (intranet != null) terminarCon(null); else lecturaFallida();
                return;
            }
            turno++;
            leyendo = false;
            if (intranet != null) vigilarWebcursos();
            plazo(8_000, this::quitarVelo);
        }

        // Webcursos es un complemento: si falla o la persona lo salta, lo de la
        // intranet llega igual.
        private void pedirWebcursos() {
            turno++;
            aviso.setText("Lo de la intranet ya está. Webcursos suma fechas y avisos.");
            seguir.setVisibility(View.VISIBLE);
            mostrarVelo("Ahora las fechas y avisos de Webcursos…");
            web.loadUrl(WEBCURSOS);
            vigilarWebcursos();
            // Si Microsoft vuelve a preguntar algo, hay que ver la página.
            plazo(12_000, () -> {
                if (leyendo) return;
                quitarVelo();
                aviso.setText("Si Webcursos pide entrar, usa la misma cuenta. También puedes seguir sin Webcursos.");
            });
        }
        // Tras entrar, Webcursos puede quedar en una página que nunca avisa que
        // terminó de cargar: se mira cada dos segundos si ya hay sesión.
        private void vigilarWebcursos() {
            plazo(2_000, () -> {
                if (leyendo) return;
                revisarWebcursos();
                vigilarWebcursos();
            });
        }
        private void revisarWebcursos() {
            if (leyendo || !esWebcursos(web.getUrl())) return;
            web.evaluateJavascript(HAY_SESION_WEBCURSOS, v -> {
                if (!terminado && !leyendo && "true".equals(v)) leerWebcursos();
            });
        }
        private void leerWebcursos() {
            leyendo = true;
            turno++;
            mostrarVelo("Leyendo las fechas y avisos de Webcursos. Puede tardar medio minuto.");
            aviso.setText("Lo de la intranet ya está. Puedes seguir sin esperar a Webcursos.");
            plazo(120_000, () -> terminarCon(null));
            correr(GradeHubMoodle.LECTOR, r -> {
                String texto = r == null ? "" : r.optString("ok", "");
                // Todavía no hay sesión o falló un pedido: se intenta de nuevo,
                // pero nunca sin fin.
                if (texto.isEmpty()) { lecturaCortada(); return; }
                JSObject leido = null;
                try {
                    if (texto.length() <= GradeHubMoodle.RESPUESTA_MAX) leido = GradeHubMoodle.proyectar(new JSONObject(texto));
                } catch (Exception e) { leido = null; }
                terminarCon(leido);
            });
        }

        // ─── Cerrar ─────────────────────────────────────────────────────────
        private void terminarCon(JSObject webcursos) {
            if (intranet == null) return;
            JSObject r = new JSObject();
            r.put("tipo", "uai");
            r.put("ramos", lista(intranet, "ramos"));
            r.put("clases", lista(intranet, "clases"));
            r.put("semestres", lista(intranet, "semestres"));
            if (webcursos != null) r.put("webcursos", webcursos);
            terminar(r);
        }
        private void terminar(JSObject resultado) {
            if (terminado) return;
            terminado = true;
            reloj.removeCallbacksAndMessages(null);
            abierta = null;
            if (dialogo.isShowing()) dialogo.dismiss();
            web.stopLoading();
            web.destroy();
            call.resolve(resultado);
        }
    }
}
