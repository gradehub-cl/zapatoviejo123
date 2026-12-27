import Foundation

// Mi UC dentro de la app (15-12-2026). La persona inicia sesión en la página
// oficial de la UC (sso.uc.cl) en un navegador aparte y la app lee, en el
// teléfono, el texto de la página que ella eligió o el PDF que descargó. La
// clave la recibe solo la UC: GradeHub no lee la página de login, no guarda
// cookies y no manda nada a un servidor.
//
// Todo lo que decide qué se abre y qué se lee vive acá, sin UIKit, para poder
// probarlo con swiftc en el Mac (tests/portal-uc-nativo.test.js).
enum PortalUCPolitica {
    // La web solo elige un destino de esta lista; nunca manda una URL.
    static let destinos: [String: String] = [
        // Mi UC (Ellucian) solo tiene tarjetas con enlaces; la Carga Académica
        // real está en el portal (visto con sesión real, 15-12-2026).
        "miuc": "https://portal.uc.cl/web/comunidad-uc/carga-academica",
        // La raíz, no la página del Avance: entrar directo al .xhtml deja la
        // sesión sin programas y la UC responde NullPointerException (iPhone de
        // Lucas, 16-12-2026). La raíz arma la sesión y lleva al Avance.
        "avance": "https://seguimientocurricular.uc.cl/",
        // Solo las fechas de toma de ramos.
        "tomas": "https://portal.uc.cl/web/comunidad-uc/inscripcion-de-cursos",
        "canvas": "https://cursos.canvas.uc.cl/",
        // «Traer todo»: parte en la Carga Académica y sigue sola al Avance
        // Curricular con la misma sesión (un solo inicio de sesión).
        "todo": "https://portal.uc.cl/web/comunidad-uc/carga-academica",
    ]
    // Canvas, con la misma cuenta UC (23-12-2026): no se lee la página, solo se
    // conserva en memoria la sesión que Canvas abre ahí (CanvasPlugin).
    static let canvasURL = URL(string: "https://cursos.canvas.uc.cl/")!
    static let esperaCanvas: TimeInterval = 20
    static func esCanvas(_ url: URL?) -> Bool {
        url?.scheme?.lowercased() == "https" && url?.host?.lowercased() == "cursos.canvas.uc.cl"
            && !rutaLimpia(url).lowercased().hasPrefix("/login")
    }
    static let avanceURL = URL(string: "https://seguimientocurricular.uc.cl/")!
    // Solo si la raíz no lleva sola al Avance ni tiene un enlace a él.
    static let avancePagina = URL(string: "https://seguimientocurricular.uc.cl/avance/avancecurricular.xhtml")!
    static let reiniciosAvance = 2
    // Cuántas veces se relee la Carga Académica (cada 1,5 s) antes de seguir
    // sin ella: fuera de semestre puede venir sin ramos.
    static let intentosCarga = 4
    static func destino(_ clave: String) -> URL? {
        destinos[clave].flatMap { URL(string: $0) }
    }

    // Dónde puede navegar el marco principal. Mi UC es Ellucian Experience:
    // después del login la UC devuelve a su nube (elluciancloud.com).
    static let dominiosNavegacion = ["uc.cl", "elluciancloud.com"]
    // Páginas que nunca se leen: el login y las de clave o cuenta.
    static let hostsSinLectura: Set<String> = ["sso.uc.cl", "cambiaclave.uc.cl", "micuenta.uc.cl"]

    static let textoMax = 200_000
    static let tituloMax = 200
    static let pdfBytesMax = 5 * 1024 * 1024

    private static func enDominio(_ host: String, _ dominio: String) -> Bool {
        host == dominio || host.hasSuffix("." + dominio)
    }

    static func navegacionPermitida(_ url: URL?) -> Bool {
        guard let url = url, url.scheme?.lowercased() == "https",
              url.user == nil, url.password == nil,
              let host = url.host?.lowercased(), !host.isEmpty else { return false }
        return dominiosNavegacion.contains { enDominio(host, $0) }
    }

    // Los marcos internos (las tarjetas de Mi UC vienen de S3 de Ellucian)
    // se dejan cargar por https: nunca se leen ni pueden mover la página
    // principal fuera de la UC, que sigue la regla de arriba.
    static func subMarcoPermitido(_ url: URL?) -> Bool {
        guard let url = url, let esquema = url.scheme?.lowercased() else { return false }
        return esquema == "about" || (esquema == "https" && url.user == nil && url.password == nil)
    }

    // La Carga Académica se trae sola apenas carga, si trae siglas con
    // sección (MAT1620-2): la persona ya pidió traerla al tocar el botón.
    static func esCargaAcademica(_ url: URL?) -> Bool {
        url?.host?.lowercased() == "portal.uc.cl" && rutaLimpia(url).lowercased() == "/web/comunidad-uc/carga-academica"
    }
    // Ya con sesión: cualquier página del portal sirve para leer las tomas.
    static func esPortal(_ url: URL?) -> Bool {
        url?.scheme?.lowercased() == "https" && url?.host?.lowercased() == "portal.uc.cl"
    }
    // Avance Curricular llega vacío: hay que tocar «Consultar» y abrir la
    // pestaña «Ficha Académica Acumulada» (visto con sesión real, 15-12-2026).
    // Con un solo programa, la app da esos dos pasos y lee la ficha; con varios
    // programas espera a que la persona elija.
    static func esAvance(_ url: URL?) -> Bool {
        url?.host?.lowercased() == "seguimientocurricular.uc.cl" && rutaLimpia(url).lowercased() == "/avance/avancecurricular.xhtml"
    }
    static let consultasMax = 2
    // Cuerpo para callAsyncJavaScript: puede usar await. Devuelve
    // {estado:'ficha', texto} cuando la ficha está a la vista, o un estado.
    static let scriptAvance = """
    if (document.querySelector('input[type=password]')) return {estado: 'login'};
    const dormir = ms => new Promise(r => setTimeout(r, ms));
    const encabezado = /sigla\\s+secci[oó]n\\s+cr\\.\\s+nombre\\s+curso\\s+calif/i;
    // Las pestañas existen ocultas antes de «Consultar»: solo cuentan las visibles.
    const pestanas = () => [...document.querySelectorAll('[role=tab] a, .ui-tabs-nav a, [role=tab]')].filter(a => a.offsetParent !== null);
    if (!pestanas().some(a => /Ficha Acad/i.test(a.innerText))) {
      const sel = document.querySelector('select');
      if (/NullPointerException/.test(document.body.innerText) || (sel && ![...sel.options].some(o => o.value))) return {estado: 'sin-programas'};
      if (!consultar) return {estado: 'sin-pestanas'};
      const opciones = sel ? [...sel.options].filter(o => o.value) : [];
      if (opciones.length !== 1) return {estado: 'elegir-programa'};
      const boton = [...document.querySelectorAll('button, input[type=submit], a')].find(b => /^\\s*Consultar\\s*$/i.test(b.innerText || b.value || ''));
      if (!boton) return {estado: 'sin-consultar'};
      boton.click();
      for (let i = 0; i < 40 && !pestanas().some(a => /Ficha Acad/i.test(a.innerText)); i++) await dormir(250);
    }
    const ficha = pestanas().find(a => /Ficha Acad/i.test(a.innerText));
    if (!ficha) return {estado: 'consultando'};
    ficha.click();
    for (let i = 0; i < 20 && !encabezado.test(document.body.innerText.replace(/[ \\t]+/g, ' ')); i++) await dormir(250);
    const texto = String(document.body.innerText || '');
    if (!encabezado.test(texto.replace(/[ \\t]+/g, ' '))) return {estado: 'sin-ficha'};
    // La tabla, celda por celda: en el teléfono la página puede acomodarla de
    // otra forma y el texto visible pierde las columnas (iPhone de Lucas, 19-12-2026).
    const celda = c => { const k = c.cloneNode(true); k.querySelectorAll('.ui-column-title').forEach(x => x.remove()); return k.textContent.replace(/\\s+/g, ' ').trim(); };
    const tabla = [...document.querySelectorAll('table')].filter(t => t.offsetParent !== null && !t.querySelector('table')).map(t => [...t.rows].map(r => [...r.cells].map(celda).join('\\t')).join('\\n')).filter(x => /^[A-Z]{2,5}\\d{2,4}[A-Z]{0,2}\\t/m.test(x) || /\\bPPA\\b/.test(x)).join('\\n');
    const todo = (tabla ? 'Sigla Sección Cr. Nombre Curso Calif Sem. Año\\n' + tabla + '\\n\\n' : '') + texto;
    return {estado: 'ficha', texto: todo.slice(0, \(textoMax))};
    """

    // Después de la ficha, la pestaña «Seguimiento Curricular» (avance por la
    // malla). Opcional: si no aparece, se sigue sin ella.
    static let scriptSeguimiento = """
    const dormir = ms => new Promise(r => setTimeout(r, ms));
    const encabezado = /sigla\\s+curso\\s+realizado/i;
    const pestana = [...document.querySelectorAll('[role=tab] a, .ui-tabs-nav a, [role=tab]')].filter(a => a.offsetParent !== null).find(a => /Seguimiento Curricular/i.test(a.innerText));
    if (!pestana) return null;
    pestana.click();
    for (let i = 0; i < 20 && !encabezado.test(document.body.innerText.replace(/[ \\t]+/g, ' ')); i++) await dormir(250);
    const texto = String(document.body.innerText || '');
    return encabezado.test(texto.replace(/[ \\t]+/g, ' ')) ? texto.slice(0, \(textoMax)) : null;
    """

    // En la Carga Académica: el enlace a Canvas de cada curso, junto a su sigla
    // (Lucas, 21-12-2026). Solo enlaces a cursos de cursos.canvas.uc.cl.
    static let scriptCanvasCarga = """
    const filas = [];
    for (const a of document.querySelectorAll('a[href]')) {
      const m = /^https:\\/\\/cursos\\.canvas\\.uc\\.cl\\/courses\\/((?:sis_course_id:)?[\\w.~%-]{1,80})/.exec(a.href || '');
      if (!m) continue;
      const fila = a.closest('tr') || a.parentElement;
      const sigla = fila && /\\b[A-Z]{3,4}\\d{3,4}[A-Z]?\\b/.exec(fila.textContent || '');
      if (sigla) filas.push(sigla[0] + ' ' + m[1]);
    }
    return {texto: [...new Set(filas)].slice(0, 40).join('\\n')};
    """

    // Las ventanas de inscripción de la persona (Lucas, 23-12-2026): la tabla
    // «Se debe inscribir durante las siguientes horas». La página las pinta
    // después de cargar, así que se abre en un marco oculto del mismo portal.
    // Solo salen filas de fechas y horas: la página también trae nombre y RUT.
    static let scriptTomas = """
    const dormir = ms => new Promise(r => setTimeout(r, ms));
    if (location.hostname !== 'portal.uc.cl' || document.querySelector('input[type=password]')) return {texto: ''};
    const fila = /^\\d{1,2}-[A-Z]{3}-\\d{4}\\t\\d{1,2}-[A-Z]{3}-\\d{4}\\t\\d{1,2}:\\d{2}\\t\\d{1,2}:\\d{2}$/;
    const leer = d => [...d.querySelectorAll('tr')].filter(t => !t.querySelector('table')).map(t => [...t.cells].slice(0, 4).map(c => c.textContent.replace(/\\s+/g, ' ').trim()).join('\\t')).filter(l => fila.test(l)).slice(0, 20).join('\\n');
    const aca = leer(document);
    if (aca) return {texto: aca};
    const marco = document.createElement('iframe');
    marco.setAttribute('aria-hidden', 'true');
    marco.style.cssText = 'position:fixed;left:-3000px;top:0;width:1000px;height:800px;border:0';
    marco.src = '/web/comunidad-uc/inscripcion-de-cursos';
    document.body.appendChild(marco);
    let texto = '';
    for (let i = 0; i < 32 && !texto; i++) {
      await dormir(250);
      let d = null;
      try { d = marco.contentDocument; } catch (e) { break; }
      if (!d || !d.body) continue;
      texto = leer(d);
      if (!texto && [...d.querySelectorAll('legend')].some(l => /Status de Inscripci/.test(l.textContent))) break;
    }
    marco.remove();
    return {texto};
    """

    // En el inicio de Seguimiento Curricular: el enlace al Avance, si está.
    static let scriptIrAlAvance = """
    (function(){
      const a = [...document.querySelectorAll('a[href]')].find(a => /avancecurricular/i.test(a.getAttribute('href') || '') || /Avance Curricular/i.test(a.innerText || ''));
      if (!a) return false;
      a.click();
      return true;
    })()
    """

    // Con usuario y clave (Lucas, 16-12-2026: «como UnIA»). Solo corre en
    // sso.uc.cl y recibe la clave como argumento (nunca pegada en el código).
    // Con `enviar` falso solo dice si el formulario sigue ahí (clave rechazada).
    static func esLoginUC(_ url: URL?) -> Bool {
        url?.scheme?.lowercased() == "https" && url?.host?.lowercased() == "sso.uc.cl"
    }
    // La UC pide el usuario sin el dominio: si escriben el correo, se le quita.
    static func usuarioUC(_ escrito: String) -> String {
        let u = escrito.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let arroba = u.firstIndex(of: "@") else { return u }
        let dominio = u[u.index(after: arroba)...].lowercased()
        return dominio == "uc.cl" || dominio.hasSuffix(".uc.cl") ? String(u[..<arroba]) : u
    }
    // La clave se envía una vez; una segunda solo por si la UC pide entrar de
    // nuevo antes de mostrar algo. Más intentos podrían bloquear la cuenta.
    static func enviosClaveMax(yaEntro: Bool) -> Int { yaEntro ? 4 : 2 }
    static let esperaLoginMax = 25
    // Del botón a la primera página con la cuenta abierta, en segundos.
    static let esperaEntradaAviso = 10.0
    static let esperaEntradaMax = 45.0
    // Las palabras con que un login dice que no.
    private static let avisoLogin = """
    const AVISO = /incorrect|inv[aá]lid|no (?:es |son )?v[aá]lid|no coincid|no reconoc|fallid|bloquead|not recognized|denied|locked/i;

    """
    // ¿El login dice que no, sin haber cambiado de página? Solo sí o no: el
    // texto no sale de ahí. Un aviso que ya estaba antes de enviar no cuenta.
    static let scriptLoginRechazado = avisoLogin + """
    if (location.protocol !== 'https:' || location.host !== 'sso.uc.cl') return false;
    if (!document.querySelector('input[type=password]')) return false;
    return !globalThis.__ghAvisoAntes && AVISO.test(document.body.innerText || '');
    """
    // Comprueba por sí mismo dónde corre y a dónde manda el formulario: la
    // dirección que ve la app puede ser la de una carga que recién empieza.
    static let scriptLogin = avisoLogin + """
    const esLaUC = d => { try { const u = new URL(d, location.href); return u.protocol === 'https:' && u.host === 'sso.uc.cl'; } catch (e) { return false; } };
    if (!esLaUC(location.href)) return 'otro-sitio';
    const pw = document.querySelector('input[type=password]');
    if (!pw || !pw.form) return 'sin-form';
    if (!enviar) return 'form';
    const form = pw.form;
    const user = form.querySelector('input[name=username]') || form.querySelector('input[type=email]') || form.querySelector('input[type=text]');
    if (!user) return 'sin-usuario';
    const boton = form.querySelector('button[type=submit], input[type=submit], button[name=submit]');
    const destino = (boton && boton.getAttribute('formaction')) || form.getAttribute('action') || location.href;
    if (!esLaUC(destino)) return 'otro-destino';
    const poner = (el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', {bubbles: true}));
      el.dispatchEvent(new Event('change', {bubbles: true}));
    };
    globalThis.__ghAvisoAntes = AVISO.test(document.body.innerText || '');
    poner(user, usuario);
    poner(pw, clave);
    if (boton) boton.click(); else if (form.requestSubmit) form.requestSubmit(); else form.submit();
    return 'enviado';
    """

    static func pareceCargaAcademica(_ texto: String) -> Bool {
        texto.range(of: "\\b[A-Z]{3}[0-9]{4}[A-Z]?-[0-9]{1,2}\\b", options: .regularExpression) != nil
    }

    static func lecturaPermitida(_ url: URL?) -> Bool {
        guard navegacionPermitida(url), let host = url?.host?.lowercased() else { return false }
        return !hostsSinLectura.contains(host)
    }

    // A la web va el host y la ruta, sin consulta ni fragmento: ahí pueden
    // viajar tickets de sesión.
    // Sin lo que va después de «;»: la UC puede poner ahí el identificador de la
    // sesión («;jsessionid=…»), y esta ruta se muestra y sale en `pasos`.
    static func rutaLimpia(_ url: URL?) -> String {
        guard let ruta = url?.path else { return "" }
        return ruta.split(separator: "/", omittingEmptySubsequences: false)
            .map { String($0.prefix(while: { $0 != ";" })) }.joined(separator: "/")
    }
    static func rutaVisible(_ url: URL?) -> String {
        guard let url = url, let host = url.host?.lowercased() else { return "" }
        let ruta = rutaLimpia(url)
        return host + (ruta.isEmpty ? "/" : ruta)
    }

    static func recortarTexto(_ texto: String) -> (String, Bool) {
        texto.count > textoMax ? (String(texto.prefix(textoMax)), true) : (texto, false)
    }

    static func tituloValido(_ titulo: String) -> String {
        String(titulo.replacingOccurrences(of: "\n", with: " ").prefix(tituloMax))
    }

    static func esPdf(_ datos: Data) -> Bool {
        datos.count > 5 && datos.count <= pdfBytesMax && datos.prefix(5) == Data("%PDF-".utf8)
    }

    // El script que corre en la página, en un mundo de JavaScript aparte
    // (WKContentWorld.defaultClient): la página no lo ve ni lo puede cambiar.
    // Si la página tiene un campo de clave, no devuelve nada.
    static let scriptLectura = """
    (function(){
      if (document.querySelector('input[type=password]')) return null;
      var b = document.body;
      return {texto: b ? String(b.innerText || '').slice(0, \(textoMax)) : '', titulo: String(document.title || '')};
    })()
    """
}
