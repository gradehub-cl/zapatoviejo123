import Foundation
import Compression

// Lista cerrada compartida por solicitudes iniciales y páginas siguientes.
// Cada ruta tiene también sus parámetros permitidos, con valores acotados, y
// cada respuesta se recorta a los campos que la app usa.
enum CanvasPolitica {
    static let host = "cursos.canvas.uc.cl"
    static let api = "https://cursos.canvas.uc.cl/api/v1/"
    static let paginasMax = 10
    // A dónde puede ir el token cuando la persona deja que su agente lea Canvas.
    static let servidorAgente = "https://gradehub.cl/canvas-conexion"
    // La sesión de GradeHub (JWT de Supabase) y el vencimiento ISO del pedido.
    static func sesionValida(_ jwt: String) -> Bool {
        jwt.count <= 4096 && calza(jwt, "^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$")
    }
    static func venceValido(_ vence: String) -> Bool {
        vence.count <= 40 && calza(vence, "^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]{5,15}(Z|[+-][0-9]{2}:[0-9]{2})$")
    }
    static let bytesMax = 2 * 1024 * 1024
    static let contextosMax = 10
    // El programa llega como texto plano y con tope: nunca HTML a la web.
    static let programaMax = 60_000
    static let docentesPaginasMax = 3
    static let anuncioMax = 8_000
    static let anunciosPaginasMax = 3
    static func limitePaginas(_ ruta: String) -> Int {
        switch tipo(ruta) {
        case .docentes: return docentesPaginasMax
        case .anuncios: return anunciosPaginasMax
        default: return paginasMax
        }
    }

    private static func calza(_ texto: String, _ patron: String) -> Bool {
        let match = texto.range(of: patron, options: .regularExpression)
        return match?.lowerBound == texto.startIndex && match?.upperBound == texto.endIndex
    }

    static func rutaValida(_ ruta: String) -> Bool {
        calza(ruta, "^(users/self|courses|calendar_events|courses/[0-9]{1,12}|courses/[0-9]{1,12}/(assignments|assignment_groups|users|discussion_topics))$")
    }

    enum Tipo { case yo, cursos, tareas, grupos, eventos, programa, docentes, anuncios }
    static func tipo(_ ruta: String) -> Tipo? {
        guard rutaValida(ruta) else { return nil }
        if ruta == "users/self" { return .yo }
        if ruta == "courses" { return .cursos }
        if ruta == "calendar_events" { return .eventos }
        if calza(ruta, "^courses/[0-9]{1,12}$") { return .programa }
        if ruta.hasSuffix("/users") { return .docentes }
        if ruta.hasSuffix("/discussion_topics") { return .anuncios }
        return ruta.hasSuffix("/assignments") ? .tareas : .grupos
    }

    // Qué puede pedir la web en cada ruta. `context_codes[]` solo acepta
    // cursos: nunca el calendario personal ni el de un grupo o de otra persona.
    static func parametrosValidos(_ ruta: String, _ items: [URLQueryItem]) -> Bool {
        guard let tipo = tipo(ruta) else { return false }
        var contextos = 0
        var roles: [String] = []
        var matriculas = 0
        var soloAnuncios = 0
        for item in items {
            let v = item.value ?? ""
            let ok: Bool
            switch (tipo, item.name) {
            case (_, "per_page"): ok = calza(v, "^[0-9]{1,3}$") && (1...100).contains(Int(v) ?? 0)
            case (.cursos, "enrollment_state"): ok = v == "active"
            case (.cursos, "include[]"): ok = v == "term"
            case (.docentes, "enrollment_type[]"): roles.append(v); ok = ["teacher", "ta"].contains(v)
            case (.docentes, "include[]"): matriculas += 1; ok = v == "enrollments"
            case (.anuncios, "only_announcements"): soloAnuncios += 1; ok = v == "true"
            case (.tareas, "include[]"): ok = v == "submission"
            case (.tareas, "bucket"): ok = ["future", "past", "upcoming", "undated"].contains(v)
            case (.tareas, "order_by"): ok = ["due_at", "position", "name"].contains(v)
            case (.eventos, "context_codes[]"): contextos += 1; ok = calza(v, "^course_[0-9]{1,12}$")
            case (.eventos, "type"): ok = v == "event"
            case (.programa, "include[]"): ok = v == "syllabus_body"
            case (.eventos, "start_date"), (.eventos, "end_date"): ok = calza(v, "^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
            default: ok = false
            }
            if !ok { return false }
        }
        // Sin contexto, Canvas devolvería el calendario personal de la cuenta.
        if tipo == .eventos && (contextos == 0 || contextos > contextosMax) { return false }
        if tipo == .docentes && (roles.sorted() != ["ta", "teacher"] || matriculas != 1) { return false }
        if tipo == .anuncios && soloAnuncios != 1 { return false }
        return true
    }

    // Cada página conserva filtros cerrados: no se puede abrir una lista de alumnos.
    static func paginaDocentesValida(_ url: URL, ruta: String) -> Bool {
        guard tipo(ruta) == .docentes else { return true }
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        let paginas = items.filter { $0.name == "page" }
        guard paginas.count <= 1, paginas.allSatisfy({ Int($0.value ?? "").map { (1...docentesPaginasMax).contains($0) } ?? false }) else { return false }
        return parametrosValidos(ruta, items.filter { $0.name != "page" })
    }

    // Las páginas siguientes conservan el filtro obligatorio: nunca leen foros.
    static func paginaAnunciosValida(_ url: URL, ruta: String) -> Bool {
        guard tipo(ruta) == .anuncios else { return true }
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        let paginas = items.filter { $0.name == "page" }
        guard paginas.count <= 1, paginas.allSatisfy({ Int($0.value ?? "").map { (1...anunciosPaginasMax).contains($0) } ?? false }) else { return false }
        return parametrosValidos(ruta, items.filter { $0.name != "page" })
    }

    static func urlValida(_ url: URL, ruta: String, permitida: (String) -> Bool = rutaValida) -> Bool {
        url.scheme == "https" && url.host == host && url.port == nil && url.user == nil && url.password == nil && url.fragment == nil && url.path == "/api/v1/" + ruta && permitida(ruta)
    }
    static func cuentaValida(_ cuenta: String) -> Bool { UUID(uuidString: cuenta) != nil }
    static func tokenValido(_ token: String) -> Bool { calza(token, "^[0-9]{1,8}~[A-Za-z0-9]{20,100}$") }

    // ─── Entrar con la cuenta UC, sin token (23-12-2026) ────────────────────
    // La sesión que Canvas abre en la hoja de la UC: las mismas cookies que el
    // navegador le mandaría a ese host, y a ningún otro.
    static func cookiesDeSesion(_ cookies: [HTTPCookie]) -> String? {
        let propias = cookies.filter { c in
            let d = String(c.domain.lowercased().drop(while: { $0 == "." }))
            return (host == d || host.hasSuffix("." + d)) && "/api/v1/".hasPrefix(c.path)
        }
        let linea = HTTPCookie.requestHeaderFields(with: propias)["Cookie"] ?? ""
        return sesionCanvasValida(linea) ? linea : nil
    }
    static func sesionCanvasValida(_ linea: String) -> Bool {
        linea.utf8.count <= 16_384 && calza(linea, "^[\\x21-\\x7e]+=[\\x20-\\x7e]*$")
    }
    // La credencial es un token o una sesión; ningún token calza con cookies.
    static func encabezado(_ credencial: String) -> (nombre: String, valor: String) {
        tokenValido(credencial) ? ("Authorization", "Bearer \(credencial)") : ("Cookie", credencial)
    }
    // Con sesión, Canvas puede anteponer «while(1);» al JSON.
    static func sinPrefijo(_ datos: Data) -> Data {
        let prefijo = Data("while(1);".utf8)
        return datos.starts(with: prefijo) ? Data(datos.dropFirst(prefijo.count)) : datos
    }

    private static func solo(_ fila: [String: Any], _ campos: [String]) -> [String: Any] {
        fila.filter { campos.contains($0.key) && !($0.value is NSNull) }
    }

    static func proyectarCursos(_ cursos: [[String: Any]]) -> [[String: Any]] {
        cursos.map { curso in
            var fila = solo(curso, ["id", "name", "course_code", "apply_assignment_group_weights"])
            if let term = curso["term"] as? [String: Any], let nombre = term["name"] as? String { fila["term"] = ["name": nombre] }
            return fila
        }
    }

    static func proyectarGrupos(_ grupos: [[String: Any]]) -> [[String: Any]] {
        grupos.map { solo($0, ["id", "name", "group_weight"]) }
    }

    // Solo eventos de cursos (las tareas llegan por su ruta) y sin
    // descripción, lugar ni enlaces: título, inicio, fin y si dura el día.
    static func proyectarEventos(_ eventos: [[String: Any]]) -> [[String: Any]] {
        eventos.filter { ($0["type"] as? String ?? "event") == "event" && (($0["context_code"] as? String)?.hasPrefix("course_") ?? false) }
            .map { solo($0, ["id", "title", "start_at", "end_at", "all_day", "context_code"]) }
    }

    // Las matrículas se usan solo para saber el rol en ESTE curso. A JS nunca
    // pasan IDs, correo, avatar, biografía ni los propios objetos Enrollment.
    static func proyectarDocentes(_ usuarios: [[String: Any]], curso: Int) -> [[String: String]] {
        var salida: [[String: String]] = []
        var vistos: Set<String> = []
        for u in usuarios {
            guard let raw = u["name"] as? String else { continue }
            let limpio = textoPrograma(raw).replacingOccurrences(of: "[\\p{Cc}\\p{Cf}]", with: " ", options: .regularExpression)
            let nombre = String(limpio.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ").prefix(100))
            guard nombre.count >= 3, !nombre.contains("@"), !nombre.contains("://") else { continue }
            for e in u["enrollments"] as? [[String: Any]] ?? [] {
                guard e["course_id"] as? Int == curso, e["enrollment_state"] as? String == "active" else { continue }
                let rol: String
                switch e["type"] as? String { case "TeacherEnrollment": rol = "profesor"; case "TaEnrollment": rol = "ayudante"; default: continue }
                let clave = rol + "|" + nombre.lowercased()
                if vistos.insert(clave).inserted { salida.append(["nombre": nombre, "rol": rol]) }
            }
        }
        return salida
    }

    // Solo anuncios publicados: título, publicación y texto plano. No pasan IDs,
    // autor, enlaces estructurados, adjuntos, participantes ni respuestas.
    static func proyectarAnuncios(_ anuncios: [[String: Any]]) -> [[String: Any]] {
        anuncios.compactMap { a in
            guard a["published"] as? Bool != false, a["is_announcement"] as? Bool != false,
                  let publicado = a["posted_at"] as? String, !publicado.isEmpty else { return nil }
            let completo = textoPrograma(a["message"] as? String ?? "")
            return ["title": String(textoPrograma(a["title"] as? String ?? "").prefix(180)), "posted_at": String(publicado.prefix(40)),
                    "texto": String(completo.prefix(anuncioMax)), "recortado": completo.count > anuncioMax]
        }
    }

    // La nota propia que Canvas ya publicó, cuando la web la pide. Sin
    // comentarios, archivos, rúbricas ni intentos: solo puntaje y calificación.
    static func proyectarEntrega(_ entrega: [String: Any]) -> [String: Any] {
        solo(entrega, ["score", "grade", "excused", "workflow_state"])
    }

    // El programa del curso (syllabus_body) pasa a texto plano acá: la web no
    // recibe etiquetas, enlaces, imágenes ni scripts, solo líneas de texto. Las
    // celdas de una tabla quedan separadas por tabulación y los títulos con
    // «# » al inicio, para encontrar la sección de evaluación. `archivo` dice
    // si el programa enlaza un archivo de Canvas, que la app no lee.
    static func proyectarPrograma(_ curso: [String: Any]) -> [String: Any] {
        let html = curso["syllabus_body"] as? String ?? ""
        let archivo = html.range(of: "/files/[0-9]+|instructure_file_link", options: [.regularExpression, .caseInsensitive]) != nil
        let completo = textoPrograma(html)
        return ["texto": String(completo.prefix(programaMax)), "archivo": archivo, "recortado": completo.count > programaMax]
    }

    static func textoPrograma(_ html: String) -> String {
        var s = html
        func cambiar(_ patron: String, _ por: String) {
            s = s.replacingOccurrences(of: patron, with: por, options: [.regularExpression, .caseInsensitive])
        }
        cambiar("(?s)<!--.*?-->", " ")
        cambiar("(?s)<(script|style|noscript|iframe|svg)\\b.*?</\\1\\s*>", " ")
        cambiar("<h[1-6]\\b[^>]*>", "\n# ")
        cambiar("</h[1-6]\\s*>", "\n")
        cambiar("</t[dh]\\s*>", "\t")
        cambiar("<br\\s*/?>", "\n")
        cambiar("<li\\b[^>]*>", "\n")
        cambiar("</(p|div|li|tr|ul|ol|table|blockquote|pre|section)\\s*>", "\n")
        cambiar("<[^>]*>", " ")
        s = decodificarEntidades(s)
        cambiar("\r", "")
        cambiar("[ \u{00A0}\u{200B}]+", " ")
        cambiar(" *\t *", "\t")
        cambiar("\t{2,}", "\t")
        cambiar("[ \t]+\n", "\n")
        cambiar("\n[ \t]+", "\n")
        cambiar("\n{3,}", "\n\n")
        return s.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private static func decodificarEntidades(_ texto: String) -> String {
        let nombres = ["nbsp": " ", "amp": "&", "quot": "\"", "apos": "'", "lt": "<", "gt": ">", "ndash": "–", "mdash": "—",
                       "aacute": "á", "eacute": "é", "iacute": "í", "oacute": "ó", "uacute": "ú", "ntilde": "ñ", "uuml": "ü",
                       "Aacute": "Á", "Eacute": "É", "Iacute": "Í", "Oacute": "Ó", "Uacute": "Ú", "Ntilde": "Ñ", "ordm": "º", "ordf": "ª"]
        guard let re = try? NSRegularExpression(pattern: "&(#[xX][0-9a-fA-F]{1,6}|#[0-9]{1,7}|[A-Za-z]{2,8});") else { return texto }
        var salida = texto
        for m in re.matches(in: texto, range: NSRange(texto.startIndex..., in: texto)).reversed() {
            guard let todo = Range(m.range, in: salida), let r = Range(m.range(at: 1), in: salida) else { continue }
            let e = String(salida[r])
            var valor: String?
            if e.hasPrefix("#x") || e.hasPrefix("#X") { valor = UInt32(e.dropFirst(2), radix: 16).flatMap(Unicode.Scalar.init).map { String(Character($0)) } }
            else if e.hasPrefix("#") { valor = UInt32(e.dropFirst()).flatMap(Unicode.Scalar.init).map { String(Character($0)) } }
            else { valor = nombres[e] }
            // Una entidad que vuelva a formar una etiqueta queda como texto: la
            // web lo escapa igual, pero acá ya no hay HTML que interpretar.
            if let valor { salida.replaceSubrange(todo, with: valor) }
        }
        return salida
    }

    // ─── Programa desde los archivos del curso (Lucas, 2026-11-17) ──────────
    // En la UC el programa casi nunca está en `syllabus_body`: es un PDF o un
    // Word entre los archivos o en un módulo «Programa». La web NO puede pedir
    // estas rutas con `get` (siguen fuera de `rutaValida`): solo los dos
    // métodos del plugin, que devuelven nombres, texto o el PDF acotado.
    static let archivoBytesMax = 15 * 1024 * 1024
    static let pdfOriginalBytesMax = 10 * 1024 * 1024
    static func pdfOriginalValido(_ datos: Data) -> Bool {
        datos.count <= pdfOriginalBytesMax && datos.starts(with: Data("%PDF-".utf8))
    }
    static let archivosMax = 300
    static func cursoValido(_ id: Int) -> Bool { (1...999_999_999_999).contains(id) }
    static func rutaArchivos(_ ruta: String) -> Bool {
        calza(ruta, "^courses/[0-9]{1,12}/(files|modules|files/[0-9]{1,12})$")
    }
    static func parametrosArchivos(_ ruta: String, _ items: [URLQueryItem]) -> Bool {
        items.allSatisfy { item in
            let v = item.value ?? ""
            switch item.name {
            case "per_page": return calza(v, "^[0-9]{1,3}$") && (1...100).contains(Int(v) ?? 0)
            case "include[]": return ruta.hasSuffix("/modules") && v == "items"
            default: return false
            }
        }
    }
    // Solo lo que se puede leer como texto. El tipo sale del content-type o,
    // en un ítem de módulo, de la extensión del nombre.
    static func tipoArchivo(nombre: String, contentType: String?) -> String? {
        let ct = (contentType ?? "").lowercased(), n = nombre.lowercased()
        if ct == "application/pdf" || n.hasSuffix(".pdf") { return "pdf" }
        if ct == "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || n.hasSuffix(".docx") { return "docx" }
        if ct == "text/plain" || n.hasSuffix(".txt") { return "txt" }
        return nil
    }
    // Nombres y tipos de los archivos del curso, sin enlaces ni rutas. Los de
    // un módulo dicen en qué módulo están: «Programa» pesa al elegir.
    static func proyectarArchivos(archivos: [[String: Any]], modulos: [[String: Any]]) -> [[String: Any]] {
        var porID: [Int: [String: Any]] = [:]
        var orden: [Int] = []
        func sumar(_ id: Int, _ nombre: String, _ tipo: String, _ tamano: Int?, _ modulo: String?) {
            guard cursoValido(id), porID.count < archivosMax else { return }
            var fila = porID[id] ?? ["id": id, "nombre": String(nombre.prefix(200)), "tipo": tipo]
            if let tamano { fila["tamano"] = tamano }
            if let modulo, fila["modulo"] == nil { fila["modulo"] = String(modulo.prefix(120)) }
            if porID[id] == nil { orden.append(id) }
            porID[id] = fila
        }
        for a in archivos {
            guard let id = a["id"] as? Int, let nombre = a["display_name"] as? String,
                  let tipo = tipoArchivo(nombre: nombre, contentType: a["content-type"] as? String) else { continue }
            sumar(id, nombre, tipo, a["size"] as? Int, nil)
        }
        for m in modulos {
            let modulo = m["name"] as? String
            // El título de un ítem de módulo muchas veces no lleva extensión
            // («Programa del curso»): entra como «archivo» y su tipo real lo
            // confirma `leerArchivo` con el content-type de Canvas.
            for item in m["items"] as? [[String: Any]] ?? [] where (item["type"] as? String) == "File" {
                guard let id = item["content_id"] as? Int, let titulo = item["title"] as? String else { continue }
                sumar(id, titulo, tipoArchivo(nombre: titulo, contentType: nil) ?? "archivo", nil, modulo)
            }
        }
        return orden.compactMap { porID[$0] }
    }
    // El enlace de descarga que da Canvas: el mismo host y /files/N/download.
    static func descargaValida(_ url: URL) -> Bool {
        url.scheme == "https" && url.host == host && url.port == nil && url.user == nil && url.password == nil
            && calza(url.path, "^(/courses/[0-9]{1,12})?/files/[0-9]{1,12}/download$")
    }
    // Canvas redirige el archivo a su almacenamiento. Se sigue solo a HTTPS de
    // esos dominios y sin el token (lo quita el delegado de la descarga).
    static func redireccionValida(_ url: URL) -> Bool {
        guard url.scheme == "https", url.user == nil, url.password == nil, let h = url.host?.lowercased() else { return false }
        return h == host || ["inscloudgate.net", "instructure.com", "amazonaws.com"].contains { h == $0 || h.hasSuffix("." + $0) }
    }
    static func recortarTexto(_ texto: String) -> [String: Any] {
        ["texto": String(texto.prefix(programaMax)), "recortado": texto.count > programaMax]
    }

    // Texto de un .docx: un ZIP con word/document.xml. Se lee el directorio
    // central, se descomprime solo ese archivo y sus párrafos y celdas pasan
    // por el mismo limpiador que el programa en HTML.
    static func textoDocx(_ datos: Data) -> String? {
        guard let xml = archivoZip(datos, nombre: "word/document.xml"), let crudo = String(data: xml, encoding: .utf8) else { return nil }
        var s = crudo
        func cambiar(_ patron: String, _ por: String) { s = s.replacingOccurrences(of: patron, with: por, options: .regularExpression) }
        cambiar("<w:tab\\s*/>", "\t")
        cambiar("<w:br\\s*/>", "<br>")
        // El último párrafo de una celda no corta la fila: «Control 1⇥20 %».
        cambiar("</w:p>(\\s*</w:tc>)", "$1")
        cambiar("</w:p>", "</p>")
        cambiar("</w:tc>", "</td>")
        cambiar("</w:tr>", "</tr>")
        return textoPrograma(s)
    }
    static func archivoZip(_ datos: Data, nombre: String) -> Data? {
        let b = [UInt8](datos)
        func u16(_ i: Int) -> Int { i + 1 < b.count ? Int(b[i]) | Int(b[i + 1]) << 8 : -1 }
        func u32(_ i: Int) -> Int { i + 3 < b.count ? Int(b[i]) | Int(b[i + 1]) << 8 | Int(b[i + 2]) << 16 | Int(b[i + 3]) << 24 : -1 }
        guard b.count >= 22 else { return nil }
        var fin = -1
        var i = b.count - 22
        while i >= max(0, b.count - 65_557) { if u32(i) == 0x06054b50 { fin = i; break }; i -= 1 }
        guard fin >= 0 else { return nil }
        let entradas = u16(fin + 10), inicio = u32(fin + 16)
        guard entradas > 0, entradas < 10_000, inicio >= 0, inicio < b.count else { return nil }
        var p = inicio
        for _ in 0..<entradas {
            guard u32(p) == 0x02014b50 else { return nil }
            let metodo = u16(p + 10), comprimido = u32(p + 20), real = u32(p + 24)
            let largo = u16(p + 28), extra = u16(p + 30), comentario = u16(p + 32), local = u32(p + 42)
            guard largo >= 0, p + 46 + largo <= b.count else { return nil }
            let n = String(decoding: b[(p + 46)..<(p + 46 + largo)], as: UTF8.self)
            if n == nombre {
                guard local >= 0, u32(local) == 0x04034b50 else { return nil }
                let desde = local + 30 + u16(local + 26) + u16(local + 28)
                guard comprimido >= 0, real > 0, real <= 20 * 1024 * 1024, desde + comprimido <= b.count else { return nil }
                let fuente = Array(b[desde..<(desde + comprimido)])
                if metodo == 0 { return Data(fuente) }
                guard metodo == 8 else { return nil }
                var destino = [UInt8](repeating: 0, count: real)
                let escritos = compression_decode_buffer(&destino, real, fuente, fuente.count, nil, COMPRESSION_ZLIB)
                return escritos > 0 ? Data(destino.prefix(escritos)) : nil
            }
            p += 46 + largo + extra + comentario
        }
        return nil
    }

    static func agregarGrupos(_ tareas: [[String: Any]], grupos: [[String: Any]]) -> [[String: Any]] {
        var porID: [String: String] = [:]
        for grupo in grupos {
            if let id = grupo["id"], let nombre = grupo["name"] as? String { porID[String(describing: id)] = nombre }
        }
        return tareas.map { tarea in
            var fila = solo(tarea, ["id", "name", "due_at", "assignment_group_id", "points_possible", "grading_type"])
            if let id = tarea["assignment_group_id"], let nombre = porID[String(describing: id)] { fila["assignment_group"] = ["name": nombre] }
            if let entrega = tarea["submission"] as? [String: Any] { fila["submission"] = proyectarEntrega(entrega) }
            return fila
        }
    }
}

// La validación usa red fuera de la cola. Solo el intento más reciente puede
// escribir; desconectar invalida cualquier respuesta en vuelo de esa cuenta.
// Las sesiones de Canvas abiertas con la cuenta UC: solo en memoria. Al cerrar
// la app desaparecen; nunca van al llavero ni a la web.
final class SesionesCanvas {
    private let cerrojo = NSLock()
    private var abiertas: [String: String] = [:]
    func leer(_ cuenta: String) -> String? { cerrojo.lock(); defer { cerrojo.unlock() }; return abiertas[cuenta] }
    func guardar(_ sesion: String, cuenta: String) { cerrojo.lock(); abiertas[cuenta] = sesion; cerrojo.unlock() }
    func borrar(_ cuenta: String) { cerrojo.lock(); abiertas[cuenta] = nil; cerrojo.unlock() }
}

final class ConexionesCanvas {
    private let cola = DispatchQueue(label: "cl.gradehub.canvas.llavero")
    private var pendientes: [String: UUID] = [:]

    func iniciar(_ cuenta: String) -> UUID {
        let intento = UUID()
        cola.sync { pendientes[cuenta] = intento }
        return intento
    }

    func terminar(_ intento: UUID, cuenta: String, completar: () -> Void) -> Bool {
        cola.sync {
            guard pendientes[cuenta] == intento else { return false }
            pendientes.removeValue(forKey: cuenta)
            completar()
            return true
        }
    }

    func desconectar(_ cuenta: String, borrar: () -> Bool) -> Bool {
        cola.sync {
            pendientes.removeValue(forKey: cuenta)
            return borrar()
        }
    }

    func revisarRevocacion(_ revisar: () -> Void) {
        cola.sync(execute: revisar)
    }
}
