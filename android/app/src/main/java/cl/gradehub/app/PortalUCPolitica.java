package cl.gradehub.app;

import java.net.URI;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

// Mi UC dentro de la app, en Android (15-12-2026). La misma regla que
// ios/App/App/PortalUCPolitica.swift: la persona inicia sesión en la página
// oficial de la UC (sso.uc.cl) en una vista web aparte y la app lee, en el
// teléfono, el texto de la Carga Académica o de la Ficha Académica. La clave
// la recibe solo la UC: GradeHub no lee la página de login y no manda nada a
// un servidor. Sin clases de Android para probarla con JUnit
// (PortalUCPoliticaTest) y compararla con la de iOS (tests/portal-uc-nativo.test.js).
final class PortalUCPolitica {
    private PortalUCPolitica() {}

    // La web solo elige un destino de esta lista; nunca manda una URL.
    static final Map<String, String> DESTINOS = Map.of(
        "miuc", "https://portal.uc.cl/web/comunidad-uc/carga-academica",
        "avance", "https://seguimientocurricular.uc.cl/",
        // Solo las fechas de toma de ramos.
        "tomas", "https://portal.uc.cl/web/comunidad-uc/inscripcion-de-cursos",
        "canvas", "https://cursos.canvas.uc.cl/",
        // «Traer todo»: Carga Académica y después Avance, con un solo login.
        "todo", "https://portal.uc.cl/web/comunidad-uc/carga-academica"
    );
    static final int INTENTOS_CARGA = 4;
    static final long ESPERA_CANVAS_MS = 20_000;
    static final String[] DOMINIOS_NAVEGACION = {"uc.cl", "elluciancloud.com"};
    // Páginas que nunca se leen: el login y las de clave o cuenta.
    static final Set<String> HOSTS_SIN_LECTURA = Set.of("sso.uc.cl", "cambiaclave.uc.cl", "micuenta.uc.cl");
    static final int TEXTO_MAX = 200_000;
    static final int CONSULTAS_MAX = 2;
    // Solo si el inicio no lleva solo al Avance ni tiene un enlace a él.
    static final String AVANCE_PAGINA = "https://seguimientocurricular.uc.cl/avance/avancecurricular.xhtml";
    static final int REINICIOS_AVANCE = 2;
    static final String SCRIPT_IR_AL_AVANCE = "(function(){"
        + "var a=Array.prototype.slice.call(document.querySelectorAll('a[href]')).filter(function(a){"
        + "return /avancecurricular/i.test(a.getAttribute('href')||'')||/Avance Curricular/i.test(a.innerText||'');})[0];"
        + "if(!a)return false;a.click();return true;})()";
    private static final Pattern CARGA = Pattern.compile("\\b[A-Z]{3}[0-9]{4}[A-Z]?-[0-9]{1,2}\\b");

    static String destino(String clave) { return clave == null ? null : DESTINOS.get(clave); }

    private static URI uri(String url) {
        if (url == null) return null;
        try { return new URI(url); } catch (Exception e) { return null; }
    }
    private static String host(URI u) {
        return u == null || u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
    }
    private static boolean enDominio(String host, String dominio) {
        return host.equals(dominio) || host.endsWith("." + dominio);
    }

    static boolean navegacionPermitida(String url) {
        URI u = uri(url);
        if (u == null || !"https".equalsIgnoreCase(u.getScheme()) || u.getRawUserInfo() != null) return false;
        String h = host(u);
        if (h.isEmpty()) return false;
        for (String d : DOMINIOS_NAVEGACION) if (enDominio(h, d)) return true;
        return false;
    }

    // Los marcos internos (tarjetas de Mi UC en S3 de Ellucian) cargan por
    // https: nunca se leen ni mueven la página principal fuera de la UC.
    static boolean subMarcoPermitido(String url) {
        URI u = uri(url);
        if (u == null || u.getScheme() == null) return false;
        String esquema = u.getScheme().toLowerCase(Locale.ROOT);
        return esquema.equals("about") || (esquema.equals("https") && u.getRawUserInfo() == null);
    }

    static boolean lecturaPermitida(String url) {
        return navegacionPermitida(url) && !HOSTS_SIN_LECTURA.contains(host(uri(url)));
    }

    static boolean esCargaAcademica(String url) {
        URI u = uri(url);
        return "portal.uc.cl".equals(host(u))
            && rutaLimpia(u).toLowerCase(Locale.ROOT).equals("/web/comunidad-uc/carga-academica");
    }

    static boolean esPortal(String url) {
        URI u = uri(url);
        return u != null && "https".equalsIgnoreCase(u.getScheme()) && "portal.uc.cl".equals(host(u));
    }

    // Canvas ya abierto con la cuenta UC: no se lee la página, solo se conserva
    // en memoria la sesión que Canvas abre ahí (GradeHubCanvas).
    static boolean esCanvas(String url) {
        URI u = uri(url);
        return u != null && "https".equalsIgnoreCase(u.getScheme()) && "cursos.canvas.uc.cl".equals(host(u))
            && !rutaLimpia(u).toLowerCase(Locale.ROOT).startsWith("/login");
    }

    static boolean esAvance(String url) {
        URI u = uri(url);
        return "seguimientocurricular.uc.cl".equals(host(u))
            && rutaLimpia(u).toLowerCase(Locale.ROOT).equals("/avance/avancecurricular.xhtml");
    }

    static boolean pareceCargaAcademica(String texto) {
        return texto != null && CARGA.matcher(texto).find();
    }

    // A la web va el host y la ruta, sin consulta: ahí puede viajar el ticket CAS.
    // Sin lo que va después de «;»: la UC puede poner ahí el identificador de la
    // sesión («;jsessionid=…»), y esta ruta se muestra en pantalla.
    private static String rutaLimpia(URI u) {
        return u == null || u.getPath() == null ? "" : u.getPath().replaceAll(";[^/]*", "");
    }
    static String rutaVisible(String url) {
        URI u = uri(url);
        String h = host(u);
        if (h.isEmpty()) return "";
        String p = rutaLimpia(u);
        return h + (p.isEmpty() ? "/" : p);
    }

    static String recortar(String texto) {
        if (texto == null) return "";
        return texto.length() > TEXTO_MAX ? texto.substring(0, TEXTO_MAX) : texto;
    }

    // Cuerpo async. Android no espera promesas en evaluateJavascript: el
    // plugin lo envuelve y consulta el resultado. Mismo texto que en iOS.
    static final String SCRIPT_LECTURA = ""
        + "if (document.querySelector('input[type=password]')) return null;\n"
        + "const b = document.body;\n"
        + "return {texto: b ? String(b.innerText || '').slice(0, " + TEXTO_MAX + ") : '', titulo: String(document.title || '')};\n";

    static final String SCRIPT_AVANCE = ""
        + "if (document.querySelector('input[type=password]')) return {estado: 'login'};\n"
        + "const dormir = ms => new Promise(r => setTimeout(r, ms));\n"
        + "const encabezado = /sigla\\s+secci[oó]n\\s+cr\\.\\s+nombre\\s+curso\\s+calif/i;\n"
        + "const pestanas = () => [...document.querySelectorAll('[role=tab] a, .ui-tabs-nav a, [role=tab]')].filter(a => a.offsetParent !== null);\n"
        + "if (!pestanas().some(a => /Ficha Acad/i.test(a.innerText))) {\n"
        + "  const sel = document.querySelector('select');\n"
        + "  if (/NullPointerException/.test(document.body.innerText) || (sel && ![...sel.options].some(o => o.value))) return {estado: 'sin-programas'};\n"
        + "  if (!consultar) return {estado: 'sin-pestanas'};\n"
        + "  const opciones = sel ? [...sel.options].filter(o => o.value) : [];\n"
        + "  if (opciones.length !== 1) return {estado: 'elegir-programa'};\n"
        + "  const boton = [...document.querySelectorAll('button, input[type=submit], a')].find(b => /^\\s*Consultar\\s*$/i.test(b.innerText || b.value || ''));\n"
        + "  if (!boton) return {estado: 'sin-consultar'};\n"
        + "  boton.click();\n"
        + "  for (let i = 0; i < 40 && !pestanas().some(a => /Ficha Acad/i.test(a.innerText)); i++) await dormir(250);\n"
        + "}\n"
        + "const ficha = pestanas().find(a => /Ficha Acad/i.test(a.innerText));\n"
        + "if (!ficha) return {estado: 'consultando'};\n"
        + "ficha.click();\n"
        + "for (let i = 0; i < 20 && !encabezado.test(document.body.innerText.replace(/[ \\t]+/g, ' ')); i++) await dormir(250);\n"
        + "const texto = String(document.body.innerText || '');\n"
        + "if (!encabezado.test(texto.replace(/[ \\t]+/g, ' '))) return {estado: 'sin-ficha'};\n"
        + "const celda = c => { const k = c.cloneNode(true); k.querySelectorAll('.ui-column-title').forEach(x => x.remove()); return k.textContent.replace(/\\s+/g, ' ').trim(); };\n"
        + "const tabla = [...document.querySelectorAll('table')].filter(t => t.offsetParent !== null && !t.querySelector('table')).map(t => [...t.rows].map(r => [...r.cells].map(celda).join('\\t')).join('\\n')).filter(x => /^[A-Z]{2,5}\\d{2,4}[A-Z]{0,2}\\t/m.test(x) || /\\bPPA\\b/.test(x)).join('\\n');\n"
        + "const todo = (tabla ? 'Sigla Sección Cr. Nombre Curso Calif Sem. Año\\n' + tabla + '\\n\\n' : '') + texto;\n"
        + "return {estado: 'ficha', texto: todo.slice(0, " + TEXTO_MAX + ")};\n";

    // Mismo texto que scriptSeguimiento en iOS: la pestaña del avance por malla.
    static final String SCRIPT_CANVAS_CARGA = ""
        + "const filas = [];\n"
        + "for (const a of document.querySelectorAll('a[href]')) {\n"
        + "  const m = /^https:\\/\\/cursos\\.canvas\\.uc\\.cl\\/courses\\/((?:sis_course_id:)?[\\w.~%-]{1,80})/.exec(a.href || '');\n"
        + "  if (!m) continue;\n"
        + "  const fila = a.closest('tr') || a.parentElement;\n"
        + "  const sigla = fila && /\\b[A-Z]{3,4}\\d{3,4}[A-Z]?\\b/.exec(fila.textContent || '');\n"
        + "  if (sigla) filas.push(sigla[0] + ' ' + m[1]);\n"
        + "}\n"
        + "return {texto: [...new Set(filas)].slice(0, 40).join('\\n')};\n";
    // Mismo texto que scriptTomas en iOS: las ventanas de inscripción.
    static final String SCRIPT_TOMAS = ""
        + "const dormir = ms => new Promise(r => setTimeout(r, ms));\n"
        + "if (location.hostname !== 'portal.uc.cl' || document.querySelector('input[type=password]')) return {texto: ''};\n"
        + "const fila = /^\\d{1,2}-[A-Z]{3}-\\d{4}\\t\\d{1,2}-[A-Z]{3}-\\d{4}\\t\\d{1,2}:\\d{2}\\t\\d{1,2}:\\d{2}$/;\n"
        + "const leer = d => [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].slice(0, 4).map(c => c.textContent.replace(/\\s+/g, ' ').trim()).join('\\t')).filter(l => fila.test(l)).slice(0, 20).join('\\n');\n"
        + "const aca = leer(document);\n"
        + "if (aca) return {texto: aca};\n"
        + "const marco = document.createElement('iframe');\n"
        + "marco.setAttribute('aria-hidden', 'true');\n"
        + "marco.style.cssText = 'position:fixed;left:-3000px;top:0;width:1000px;height:800px;border:0';\n"
        + "marco.src = '/web/comunidad-uc/inscripcion-de-cursos';\n"
        + "document.body.appendChild(marco);\n"
        + "let texto = '';\n"
        + "for (let i = 0; i < 32 && !texto; i++) {\n"
        + "  await dormir(250);\n"
        + "  let d = null;\n"
        + "  try { d = marco.contentDocument; } catch (e) { break; }\n"
        + "  if (!d || !d.body) continue;\n"
        + "  texto = leer(d);\n"
        + "  if (!texto && [...d.querySelectorAll('legend')].some(l => /Status de Inscripci/.test(l.textContent))) break;\n"
        + "}\n"
        + "marco.remove();\n"
        + "return {texto};\n";
    static final String SCRIPT_SEGUIMIENTO = ""
        + "const dormir = ms => new Promise(r => setTimeout(r, ms));\n"
        + "const encabezado = /sigla\\s+curso\\s+realizado/i;\n"
        + "const pestana = [...document.querySelectorAll('[role=tab] a, .ui-tabs-nav a, [role=tab]')].filter(a => a.offsetParent !== null).find(a => /Seguimiento Curricular/i.test(a.innerText));\n"
        + "if (!pestana) return null;\n"
        + "pestana.click();\n"
        + "for (let i = 0; i < 20 && !encabezado.test(document.body.innerText.replace(/[ \\t]+/g, ' ')); i++) await dormir(250);\n"
        + "const texto = String(document.body.innerText || '');\n"
        + "return encabezado.test(texto.replace(/[ \\t]+/g, ' ')) ? {texto: texto.slice(0, " + TEXTO_MAX + ")} : null;\n";

    // Envuelve un cuerpo async: el resultado queda en una variable con nombre
    // al azar por apertura, y el plugin la lee cada 300 ms y la borra.
    static String envolver(String variable, String cuerpo, boolean consultar) {
        return "(function(){window." + variable + "=null;const consultar=" + consultar + ";(async function(){\n"
            + cuerpo
            + "\n})().then(function(v){window." + variable + "={ok:v};},function(e){window." + variable + "={error:true};});})();";
    }
}
