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
        "miuc": "https://mi.uc.cl/",
        "avance": "https://seguimientocurricular.uc.cl/",
    ]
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

    // Un marco interno (una tarjeta de Mi UC) puede cargar about:blank o
    // about:srcdoc; cualquier otra cosa sigue la regla del marco principal.
    static func subMarcoPermitido(_ url: URL?) -> Bool {
        if let url = url, url.scheme?.lowercased() == "about" { return true }
        return navegacionPermitida(url)
    }

    static func lecturaPermitida(_ url: URL?) -> Bool {
        guard navegacionPermitida(url), let host = url?.host?.lowercased() else { return false }
        return !hostsSinLectura.contains(host)
    }

    // A la web va el host y la ruta, sin consulta ni fragmento: ahí pueden
    // viajar tickets de sesión.
    static func rutaVisible(_ url: URL?) -> String {
        guard let url = url, let host = url.host?.lowercased() else { return "" }
        return host + (url.path.isEmpty ? "/" : url.path)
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
