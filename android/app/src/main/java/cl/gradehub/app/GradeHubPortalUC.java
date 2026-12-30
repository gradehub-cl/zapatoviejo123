package cl.gradehub.app;

import android.app.Dialog;
import android.graphics.Color;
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
import org.json.JSONObject;
import org.json.JSONTokener;

// Mi UC dentro de la app, en Android (15-12-2026). Lo mismo que
// PortalUCPlugin.swift: la persona entra en la página de la UC (la clave la
// escribe en sso.uc.cl y la app no la lee) y la app trae el texto de la
// Carga Académica o de la Ficha Académica para revisarlo antes de guardar.
//
// La vista web usa un perfil propio (androidx.webkit Profile): sus cookies y
// su almacenamiento no se mezclan con los de GradeHub y se borran al cerrar.
// Si el WebView del teléfono no trae perfiles, el plugin no abre y la app
// ofrece el PDF o la foto como siempre.
@CapacitorPlugin(name = "GradeHubPortalUC")
public final class GradeHubPortalUC extends Plugin {
    static final String PERFIL = "gradehub-portal-uc";
    static final long ESPERA_MAX_MS = 20_000;

    private Dialog dialogo;
    private final SecureRandom azar = new SecureRandom();

    @PluginMethod
    public void abrir(PluginCall call) {
        String clave = call.getString("destino", "");
        String url = PortalUCPolitica.destino(clave);
        if (url == null) { call.reject("Ese destino no está permitido."); return; }
        // Con `cuenta`, la sesión de Canvas queda en memoria para esa cuenta de GradeHub.
        String enviada = call.getString("cuenta");
        String cuenta = CanvasPolitica.cuentaValida(enviada) ? enviada : null;
        if ("canvas".equals(clave) && cuenta == null) { call.reject("Inicia sesión en GradeHub."); return; }
        getActivity().runOnUiThread(() -> {
            if (dialogo != null) { call.reject("Ya hay una ventana abierta."); return; }
            if (!WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) {
                call.reject("Actualiza Android System WebView para usar Mi UC.", "NO_DISPONIBLE");
                return;
            }
            mostrar(call, url, "todo".equals(clave), "tomas".equals(clave), "canvas".equals(clave), cuenta);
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

    private void mostrar(PluginCall call, String url, boolean todo, boolean soloTomas, boolean soloCanvas, String cuentaCanvas) {
        final boolean[] terminado = {false};
        final boolean[] leyendo = {false};
        final int[] consultas = {0};
        // Sube con cada página nueva: una lectura de la página anterior se descarta
        // (como lecturaFicha en iOS). «Consultar» puede recargar la página entera.
        final int[] generacion = {0};
        final int[] vueltasAvance = {0};
        final int[] reiniciosAvance = {0};
        // «Traer todo»: la carga leída (o null) y si ya se pasó al Avance.
        final String[] cargaTodo = {null};
        final String[] canvasTodo = {null};
        final String[] tomasTodo = {null};
        final boolean[] cargaLista = {false};
        final int[] intentosCarga = {0};
        final int[] vueltasCarga = {0};
        // Conectar Canvas sin token: sola, o al final de «Traer todo».
        final JSObject[] resultadoTodo = {null};
        final boolean[] probandoCanvas = {false};
        final int[] pruebasCanvas = {0};
        final Handler reloj = new Handler(Looper.getMainLooper());
        final Profile perfil = ProfileStore.getInstance().getOrCreateProfile(PERFIL);
        limpiar(perfil);

        // Claro u oscuro según el teléfono (API 29+), a pantalla completa y sin barra de título.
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
        // Antes de cualquier otro uso de la vista: si no, queda en el perfil de GradeHub.
        WebViewCompat.setProfile(web, PERFIL);
        WebSettings ajustes = web.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setAllowFileAccess(false);
        ajustes.setAllowContentAccess(false);
        ajustes.setSupportMultipleWindows(false);
        cuerpo.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        ProgressBar cargando = new ProgressBar(getContext());
        FrameLayout.LayoutParams centro = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        cuerpo.addView(cargando, centro);

        LinearLayout pie = new LinearLayout(getContext());
        pie.setOrientation(LinearLayout.VERTICAL);
        pie.setPadding(dp(16), dp(8), dp(16), dp(12));
        TypedValue fondo = new TypedValue();
        if (getContext().getTheme().resolveAttribute(android.R.attr.colorBackground, fondo, true)) pie.setBackgroundColor(fondo.data);
        else pie.setBackgroundColor(Color.WHITE);
        TextView aviso = new TextView(getContext());
        aviso.setText("Tu clave la recibe la UC. GradeHub no lee la página de inicio de sesión.");
        aviso.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        Button traer = new Button(getContext());
        traer.setText(todo ? "Traer lo que encontramos" : soloTomas ? "Traer mis tomas" : soloCanvas ? "Conectar Canvas" : "Traer esta página a GradeHub");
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

        java.util.function.Consumer<Boolean> entregarTodo = conectado -> {
            JSObject r = resultadoTodo[0];
            if (r == null) return;
            resultadoTodo[0] = null;
            terminar.accept(r.put("canvasSesion", conectado.booleanValue()));
        };
        // La página de Canvas ya abrió con la cuenta UC: su sesión pasa, en
        // memoria, a GradeHubCanvas, que la prueba antes de quedársela.
        Runnable conectarCanvas = () -> {
            if (cuentaCanvas == null || probandoCanvas[0] || terminado[0]) return;
            probandoCanvas[0] = true;
            aviso.setText("Conectando tu Canvas…");
            String sesion = perfil.getCookieManager().getCookie(CanvasPolitica.API);
            GradeHubCanvas.conectarSesion(getContext(), cuentaCanvas, sesion, conectado -> reloj.post(() -> {
                if (terminado[0]) {
                    // Se cerró la ventana mientras Canvas respondía: no queda nada.
                    if (conectado) GradeHubCanvas.olvidarSesion(getContext(), cuentaCanvas);
                    return;
                }
                probandoCanvas[0] = false;
                pruebasCanvas[0]++;
                if (resultadoTodo[0] != null) {
                    if (conectado || pruebasCanvas[0] >= 3) entregarTodo.accept(conectado);
                } else if (conectado) {
                    terminar.accept(new JSObject().put("tipo", "canvas").put("conectado", true));
                } else {
                    aviso.setText("Canvas todavía no abre tu cuenta. Entra acá y toca «Conectar Canvas».");
                }
            }));
        };

        // Corre un cuerpo async en la página y entrega su resultado (o null).
        java.util.function.BiConsumer<String, java.util.function.Consumer<JSONObject>> correr = (script, alTerminar) -> {
            String var = variable();
            final int gen = generacion[0];
            long inicio = System.currentTimeMillis();
            web.evaluateJavascript(script.replace("__VAR__", var), null);
            Runnable consultar = new Runnable() {
                @Override public void run() {
                    if (terminado[0] || gen != generacion[0]) return;
                    web.evaluateJavascript("(function(){var v=window." + var + ";if(v!==null&&v!==undefined)delete window." + var + ";return v===undefined?null:v;})()", valor -> {
                        if (terminado[0] || gen != generacion[0]) return;
                        if (valor == null || "null".equals(valor)) {
                            if (System.currentTimeMillis() - inicio > ESPERA_MAX_MS) alTerminar.accept(null);
                            else reloj.postDelayed(this, 300);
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
            reloj.postDelayed(consultar, 300);
        };

        // Lee la página abierta. Con `soloCarga`, solo termina si trae siglas con sección.
        java.util.function.Consumer<Boolean> traerPagina = soloCarga -> {
            String actual = web.getUrl();
            if (leyendo[0] || !PortalUCPolitica.lecturaPermitida(actual)) return;
            leyendo[0] = true;
            correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_LECTURA, false), r -> {
                leyendo[0] = false;
                if (r == null || !PortalUCPolitica.lecturaPermitida(web.getUrl())) {
                    if (!soloCarga) aviso.setText("No pudimos leer esta página. Abre la que quieres traer y vuelve a tocar el botón.");
                    return;
                }
                String texto = r.optString("texto", "");
                if (soloCarga && !PortalUCPolitica.pareceCargaAcademica(texto)) return;
                if (texto.trim().isEmpty()) { aviso.setText("Esta página está vacía. Abre la que quieres traer."); return; }
                boolean recortado = texto.length() > PortalUCPolitica.TEXTO_MAX;
                terminar.accept(new JSObject()
                    .put("tipo", "texto")
                    .put("texto", PortalUCPolitica.recortar(texto))
                    .put("recortado", recortado)
                    .put("titulo", r.optString("titulo", "").replace('\n', ' '))
                    .put("lugar", PortalUCPolitica.rutaVisible(actual)));
            });
        };

        // Junta lo traído (carga, ficha y seguimiento) y termina.
        java.util.function.Consumer<String> terminarTodo = ficha -> {
            java.util.function.Consumer<String> fin = seguimiento -> {
                if (cargaTodo[0] == null && ficha == null && seguimiento == null) {
                    aviso.setText("Todavía no encontramos tus ramos. Entra con tu cuenta UC y espera un momento.");
                    return;
                }
                JSObject r = new JSObject().put("tipo", "todo").put("lugar", PortalUCPolitica.rutaVisible(web.getUrl()));
                if (cargaTodo[0] != null) r.put("carga", cargaTodo[0]);
                if (canvasTodo[0] != null) r.put("canvas", canvasTodo[0]);
                if (tomasTodo[0] != null) r.put("tomas", tomasTodo[0]);
                if (ficha != null) r.put("ficha", PortalUCPolitica.recortar(ficha));
                if (seguimiento != null) r.put("seguimiento", PortalUCPolitica.recortar(seguimiento));
                if (cuentaCanvas == null) { terminar.accept(r); return; }
                resultadoTodo[0] = r;
                aviso.setText("Conectando tu Canvas…");
                web.loadUrl(PortalUCPolitica.DESTINOS.get("canvas"));
                // Que Canvas falle no retiene lo que ya se trajo.
                reloj.postDelayed(() -> entregarTodo.accept(false), PortalUCPolitica.ESPERA_CANVAS_MS);
            };
            if (ficha == null || !PortalUCPolitica.esAvance(web.getUrl())) { fin.accept(null); return; }
            aviso.setText("Leyendo tu avance curricular…");
            correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_SEGUIMIENTO, false), r -> {
                String t = r == null ? "" : r.optString("texto", "");
                fin.accept(t.isEmpty() ? null : t);
            });
        };
        Runnable irAlAvance = () -> {
            cargaLista[0] = true;
            aviso.setText("Ahora tus semestres pasados…");
            web.loadUrl(PortalUCPolitica.DESTINOS.get("avance"));
        };
        // Las fechas de toma, desde el mismo portal. Si no salen, se sigue igual.
        java.util.function.Consumer<Runnable> leerTomas = despues -> {
            if (leyendo[0]) return;
            leyendo[0] = true;
            correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_TOMAS, false), r -> {
                leyendo[0] = false;
                String filas = r == null ? "" : r.optString("texto", "");
                if (!filas.isEmpty()) tomasTodo[0] = filas.length() > 2000 ? filas.substring(0, 2000) : filas;
                despues.run();
            });
        };
        Runnable traerSoloTomas = () -> {
            String actual = web.getUrl();
            if (!PortalUCPolitica.esPortal(actual)) return;
            aviso.setText("Buscando tus horarios de toma…");
            leerTomas.accept(() -> {
                if (tomasTodo[0] == null) { aviso.setText("La UC no muestra horarios de toma para ti todavía. Puedes cerrar e intentarlo más adelante."); return; }
                terminar.accept(new JSObject().put("tipo", "texto").put("texto", tomasTodo[0]).put("lugar", PortalUCPolitica.rutaVisible(actual)));
            });
        };
        Runnable[] leerCargaTodo = new Runnable[1];
        leerCargaTodo[0] = () -> {
            String actual = web.getUrl();
            if (cargaLista[0] || leyendo[0] || !PortalUCPolitica.esCargaAcademica(actual)) return;
            leyendo[0] = true;
            aviso.setText("Leyendo tus ramos de este semestre…");
            correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_LECTURA, false), r -> {
                leyendo[0] = false;
                if (cargaLista[0]) return;
                String texto = r == null ? "" : r.optString("texto", "");
                if (PortalUCPolitica.pareceCargaAcademica(texto)) {
                    cargaTodo[0] = PortalUCPolitica.recortar(texto);
                    // Los enlaces a Canvas de esa misma tabla; si no salen, se sigue igual.
                    leyendo[0] = true;
                    correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_CANVAS_CARGA, false), c -> {
                        leyendo[0] = false;
                        if (cargaLista[0]) return;
                        String enlaces = c == null ? "" : c.optString("texto", "");
                        if (!enlaces.isEmpty()) canvasTodo[0] = enlaces.length() > 4000 ? enlaces.substring(0, 4000) : enlaces;
                        leerTomas.accept(irAlAvance);
                    });
                }
                else if (intentosCarga[0] < PortalUCPolitica.INTENTOS_CARGA) { intentosCarga[0]++; reloj.postDelayed(leerCargaTodo[0], 1500); }
                else leerTomas.accept(irAlAvance);
            });
        };

        Runnable traerFicha = () -> {
            String actual = web.getUrl();
            if (leyendo[0] || !PortalUCPolitica.esAvance(actual)) return;
            boolean consultar = consultas[0] < PortalUCPolitica.CONSULTAS_MAX;
            if (consultar) consultas[0]++;
            leyendo[0] = true;
            correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_AVANCE, consultar), r -> {
                leyendo[0] = false;
                String estado = r == null ? "" : r.optString("estado", "");
                if ("ficha".equals(estado) && PortalUCPolitica.esAvance(web.getUrl())) {
                    String texto = r.optString("texto", "");
                    if (todo) { terminarTodo.accept(texto); return; }
                    terminar.accept(new JSObject()
                        .put("tipo", "texto")
                        .put("texto", PortalUCPolitica.recortar(texto))
                        .put("recortado", texto.length() > PortalUCPolitica.TEXTO_MAX)
                        .put("titulo", "Ficha Académica Acumulada")
                        .put("lugar", PortalUCPolitica.rutaVisible(actual)));
                } else if ("sin-programas".equals(estado)) {
                    // La UC abrió el Avance sin tus programas (o con su error
                    // NullPointerException): se parte de nuevo desde el inicio.
                    if (reiniciosAvance[0] < PortalUCPolitica.REINICIOS_AVANCE) {
                        reiniciosAvance[0]++;
                        consultas[0] = 0;
                        web.loadUrl(PortalUCPolitica.DESTINOS.get("avance"));
                    } else if (todo && cargaLista[0]) {
                        terminarTodo.accept(null);
                    } else {
                        aviso.setText("La página de la UC no cargó tus programas. Inténtalo de nuevo en un rato.");
                    }
                } else if ("elegir-programa".equals(estado)) {
                    aviso.setText("Elige tu programa, toca «Consultar» y abre «Ficha Académica Acumulada». La traemos sola.");
                } else if (!"consultando".equals(estado) && !"login".equals(estado)) {
                    aviso.setText("Abre «Ficha Académica Acumulada» y toca «Traer esta página a GradeHub».");
                }
            });
        };
        traer.setOnClickListener(v -> {
            if (soloTomas) { traerSoloTomas.run(); return; }
            if (resultadoTodo[0] != null) { entregarTodo.accept(false); return; }
            if (soloCanvas) {
                if (PortalUCPolitica.esCanvas(web.getUrl())) conectarCanvas.run(); else web.loadUrl(url);
                return;
            }
            if (todo && !PortalUCPolitica.esAvance(web.getUrl())) {
                if (PortalUCPolitica.esCargaAcademica(web.getUrl()) && !cargaLista[0]) { intentosCarga[0] = PortalUCPolitica.INTENTOS_CARGA; leerCargaTodo[0].run(); }
                else terminarTodo.accept(null);
                return;
            }
            if (todo && leyendo[0]) return;
            if (todo) {
                // En el Avance: la ficha si se puede; si no, lo que ya hay.
                leyendo[0] = true;
                correr.accept(PortalUCPolitica.envolver("__VAR__", PortalUCPolitica.SCRIPT_AVANCE, false), r -> {
                    leyendo[0] = false;
                    boolean ficha = r != null && "ficha".equals(r.optString("estado", ""));
                    terminarTodo.accept(ficha ? r.optString("texto", "") : null);
                });
                return;
            }
            if (PortalUCPolitica.esAvance(web.getUrl())) traerFicha.run();
            else traerPagina.accept(false);
        });

        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest pedido) {
                String destino = pedido.getUrl().toString();
                boolean ok = pedido.isForMainFrame() ? PortalUCPolitica.navegacionPermitida(destino) : PortalUCPolitica.subMarcoPermitido(destino);
                if (!ok && pedido.isForMainFrame()) aviso.setText("Esa página está fuera de la UC: no la abrimos acá.");
                return !ok;
            }
            @Override public void onPageStarted(WebView view, String actual, android.graphics.Bitmap icono) {
                generacion[0]++;
                leyendo[0] = false;
                cargando.setVisibility(View.VISIBLE);
                traer.setEnabled(false);
                direccion.setText("🔒 " + PortalUCPolitica.rutaVisible(actual).split("/", 2)[0]);
            }
            @Override public void onPageFinished(WebView view, String actual) {
                if (terminado[0]) return;
                cargando.setVisibility(View.GONE);
                direccion.setText("🔒 " + PortalUCPolitica.rutaVisible(actual).split("/", 2)[0]);
                traer.setEnabled(PortalUCPolitica.lecturaPermitida(actual));
                // Seguimiento Curricular abre en su inicio, que arma la sesión:
                // desde ahí se sigue el enlace al Avance (o se va a la página).
                if ("seguimientocurricular.uc.cl".equals(PortalUCPolitica.rutaVisible(actual).split("/", 2)[0])
                        && !PortalUCPolitica.esAvance(actual)) {
                    if (vueltasAvance[0] >= 2) {
                        if (todo && cargaLista[0]) terminarTodo.accept(null);
                        else aviso.setText("Abre «Avance Curricular» y después «Ficha Académica Acumulada».");
                        return;
                    }
                    vueltasAvance[0]++;
                    final int esta = generacion[0];
                    view.evaluateJavascript(PortalUCPolitica.SCRIPT_IR_AL_AVANCE, valor -> {
                        if (terminado[0] || esta != generacion[0] || "true".equals(valor)) return;
                        view.loadUrl(PortalUCPolitica.AVANCE_PAGINA);
                    });
                    return;
                }
                if (soloCanvas || resultadoTodo[0] != null) {
                    if (PortalUCPolitica.esCanvas(actual)) conectarCanvas.run();
                    return;
                }
                if (todo) {
                    if (PortalUCPolitica.esCargaAcademica(actual) && !cargaLista[0]) leerCargaTodo[0].run();
                    else if (!cargaLista[0] && "portal.uc.cl".equals(PortalUCPolitica.rutaVisible(actual).split("/", 2)[0]) && vueltasCarga[0] < 2) {
                        vueltasCarga[0]++;
                        view.loadUrl(url);
                    } else if (PortalUCPolitica.esAvance(actual)) traerFicha.run();
                    return;
                }
                if (soloTomas) { traerSoloTomas.run(); return; }
                if (PortalUCPolitica.esCargaAcademica(actual)) traerPagina.accept(true);
                else if (PortalUCPolitica.esAvance(actual)) traerFicha.run();
            }
        });
        // Las descargas (PDF de la ficha) no se abren acá: el texto de la ficha basta.
        web.setDownloadListener((u, agente, disposicion, tipo, largo) ->
            aviso.setText("En Android traemos la ficha desde la página: abre «Ficha Académica Acumulada»."));

        d.show();
        web.loadUrl(url);
    }
}
