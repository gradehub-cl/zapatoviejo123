import Foundation

// El resumen que la app (con el motor de siempre, en JS) guarda en el App Group,
// y cómo se lee. Lo compilan la app (atajos de Siri, Atajos.swift) y la
// extensión de widgets, para que los dos digan siempre lo mismo. Acá no se
// calcula ninguna nota. Cambiar el JSON es cambiar src/app/ios-widgets.js.

// MARK: - Datos

struct Resumen: Decodable {
    struct Promedio: Decodable { let oficial: Double; let nivel: String }
    struct Ramo: Decodable { let id: String; let nombre: String; let color: String?; let promedio: Double?; let nivel: String? }
    struct Evaluacion: Decodable {
        let ramoId: String
        let ramo: String
        let sigla: String?
        let color: String?
        let evaluacion: String
        let fecha: String
        let hora: String?
        // La sala de la prueba ya dicha («Sala B12», «Aula Magna»); nil si no se anotó.
        let sala: String?
        let necesitas: String?
        let margen: Bool?
        let inalcanzable: Bool?
        // Porcentaje del ramo que define (0–100); nil si no es fijo.
        let parte: Double?
    }
    // La escala de la cuenta (1 a 7 casi siempre, 0 a 100 en la USM). Un resumen
    // de una versión anterior de la app no la trae: ahí es la de 1 a 7.
    struct Escala: Decodable {
        let min: Double
        let max: Double
        let aprueba: Double
        let paso: Double
        static let comun = Escala(min: 1, max: 7, aprueba: 4, paso: 0.1)
        var decimales: Int { paso < 1 ? 1 : 0 }
        // Dónde cae una nota entre la mínima y la máxima, de 0 a 1 (para barras).
        func fraccion(_ v: Double) -> Double { max > min ? (Swift.min(Swift.max(v, min), max) - min) / (max - min) : 0 }
    }
    let version: Int
    let actualizado: String
    let promedio: Promedio?
    let escala: Escala?
    var escalaNotas: Escala { escala ?? .comun }
    // Lo que hay que hacer (#639): recorregir, sin nota o sin fecha. Lo de hoy
    // o mañana no viene: sale de `agenda`, que el widget mira con la hora real.
    struct Pendiente: Decodable {
        let tipo: String
        let ramoId: String
        let ramo: String
        let sigla: String?
        let color: String?
        let evaluacion: String
        let fecha: String?
        var hora: String? = nil
    }
    // Las cifras de Estadísticas, ya escritas como en la app.
    struct Estadisticas: Decodable {
        struct Rango: Decodable { let piso: String; let techo: String; let nivelPiso: String; let nivelTecho: String }
        struct Exigente: Decodable { let ramoId: String; let ramo: String; let color: String?; let necesitas: String? }
        let avance: Int
        let rango: Rango?
        let exigente: Exigente?
    }
    let ramos: [Ramo]
    let agenda: [Evaluacion]
    // Opcionales: un resumen guardado por una versión anterior de la app no los trae.
    let pendientes: [Pendiente]?
    let estadisticas: Estadisticas?
    // Una clase con su fecha: contrato «Próxima clase» de docs/guia/ios.md. Las
    // horas `inicio`/`fin` son de Chile y se muestran tal cual; `inicioAt` y
    // `finAt` son los instantes reales, y con ellos se arma la línea de tiempo.
    struct Clase: Decodable {
        let id: String
        let ramoId: String
        let ramo: String
        let sigla: String?
        let fecha: String
        let inicio: String
        let fin: String
        let inicioAt: String
        let finAt: String
        let sala: String?
        let tipo: String?
        let enlace: String?
    }
    // Nunca falla: una clase mal escrita se salta y no bota el resumen entero,
    // que es el mismo que leen los otros cuatro widgets.
    struct ListaClases: Decodable {
        private struct Suelta: Decodable {
            let clase: Clase?
            init(from decoder: Decoder) throws { clase = try? Clase(from: decoder) }
        }
        let lista: [Clase]
        init(from decoder: Decoder) throws {
            lista = ((try? decoder.singleValueContainer().decode([Suelta].self)) ?? []).compactMap(\.clase)
        }
    }
    let fechaHoy: String?
    let clasesProximas: ListaClases?
    // true cuando la persona ya cerró el semestre (vio su Wrapped o archivó al
    // cierre): la lista viene vacía a propósito. Opcional: un resumen de antes no lo trae.
    let clasesTerminadas: Bool?
    // Si algún ramo tiene horario: `clasesProximas` trae solo ocho días y en un
    // receso viene vacía. Opcional: un resumen de antes no lo trae.
    let conHorario: Bool?
    // La frase de «Hoy» de Inicio, ya escrita por la app para los días que vienen:
    // cada una vale desde su instante hasta la siguiente. Sin `titulo`, en ese
    // rato no hay nada cierto que decir. Opcional: un resumen de antes no lo trae.
    struct Hoy: Decodable {
        struct Frase: Decodable {
            let desde: String
            let tipo: String?
            let titulo: String?
            let detalle: String?
            let enlace: String?
        }
        let hasta: String
        let frases: [Frase]
    }
    let hoy: Hoy?
    var sinHorario: Bool { !(conHorario ?? !(clasesProximas?.lista ?? []).isEmpty) }
}

enum Almacen {
    // Sale de Firma.xcconfig (vía Info.plist): con otra cuenta de Apple el grupo cambia.
    static let grupo = Bundle.main.object(forInfoDictionaryKey: "GradeHubAppGroup") as? String ?? "group.cl.gradehub.app.shared"
    static let clave = "resumen.v1"
    static func leer() -> Resumen? {
        guard let texto = UserDefaults(suiteName: grupo)?.string(forKey: clave),
              let datos = texto.data(using: .utf8),
              let resumen = try? JSONDecoder().decode(Resumen.self, from: datos),
              resumen.version == 1 else { return nil }
        return resumen
    }
}

// MARK: - Fechas

enum Fechas {
    static let iso: DateFormatter = {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = .current
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()
    static func dia(_ texto: String) -> Date? { iso.date(from: texto) }
    static func diasHasta(_ texto: String, desde ahora: Date) -> Int? {
        guard let d = dia(texto) else { return nil }
        let cal = Calendar.current
        return cal.dateComponents([.day], from: cal.startOfDay(for: ahora), to: cal.startOfDay(for: d)).day
    }
    static func cuando(_ e: Resumen.Evaluacion, desde ahora: Date) -> String {
        cuando(fecha: e.fecha, hora: e.hora, desde: ahora)
    }
    static func cuando(fecha: String, hora h: String?, desde ahora: Date) -> String {
        guard let n = diasHasta(fecha, desde: ahora) else { return fecha }
        let hora = h.map { " · \($0)" } ?? ""
        switch n {
        case 0: return "Hoy" + hora
        case 1: return "Mañana" + hora
        default: return "En \(n) días"
        }
    }
    // "jue 8 oct", en español, sin depender del idioma del iPhone.
    static func corta(_ texto: String) -> String {
        guard let d = dia(texto) else { return texto }
        let c = Calendar(identifier: .gregorian).dateComponents([.weekday, .day, .month], from: d)
        let dias = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]
        let meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"]
        return "\(dias[(c.weekday ?? 1) - 1]) \(c.day ?? 0) \(meses[(c.month ?? 1) - 1])"
    }
    // Cuándo empieza, si se sabe la hora (de Chile, como en la app).
    static func inicio(_ e: Resumen.Evaluacion) -> Date? {
        guard let partes = e.hora?.split(separator: ":").compactMap({ Int($0) }), partes.count == 2,
              let d = Clases.dia.date(from: e.fecha) else { return nil }
        return Clases.cal.date(bySettingHour: partes[0], minute: partes[1], second: 0, of: d)
    }
    // Ya empezó, o es de un día anterior. La misma regla de la Agenda
    // (estadoEventoAgenda): sin hora, vale todo el día.
    static func paso(_ e: Resumen.Evaluacion, _ ahora: Date) -> Bool {
        if let i = inicio(e) { return i <= ahora }
        return (diasHasta(e.fecha, desde: ahora) ?? -1) < 0
    }
    // Las que todavía no pasan, en orden, vistas desde la fecha de la entrada.
    static func porVenir(_ r: Resumen?, desde ahora: Date) -> [Resumen.Evaluacion] {
        (r?.agenda ?? []).filter { !paso($0, ahora) }
    }
    static func proxima(_ r: Resumen?, desde ahora: Date) -> Resumen.Evaluacion? { porVenir(r, desde: ahora).first }
}

func enlaceRamo(_ id: String) -> URL {
    URL(string: "cl.gradehub.app://ramo/\(id)") ?? URL(string: "cl.gradehub.app://inicio")!
}

// Las frases fijas del widget, con la palabra de cada país: «curso» en Perú.
enum Pais {
    private struct Guardado: Decodable { let zonaHoraria: String? }
    static let zona: String = {
        guard let datos = UserDefaults(suiteName: Almacen.grupo)?.string(forKey: Almacen.clave)?.data(using: .utf8),
              let zona = (try? JSONDecoder().decode(Guardado.self, from: datos))?.zonaHoraria,
              zona == "America/Lima" else { return "America/Santiago" }
        return zona
    }()
    static let peru = zona == "America/Lima"
    static func texto(_ s: String) -> String { peru ? s.replacingOccurrences(of: "ramo", with: "curso") : s }
}

// Las notas llegan de la app como dato («3.7»); en pantalla van con coma, menos en Perú.
enum Nota {
    static func coma(_ s: String) -> String { Pais.peru ? s : s.replacingOccurrences(of: ".", with: ",") }
    // Un promedio ya oficial, como en la app: «5,3» en 1 a 7, «65» en la USM.
    static func texto(_ v: Double, _ e: Resumen.Escala) -> String {
        coma(String(format: "%.\(e.decimales)f", v))
    }
}

// MARK: - Próxima clase (#641)

// Qué clase toca según la hora: es lo único que decide el widget. Las clases ya
// vienen con su fecha y sus instantes desde la app (`clasesProximas`), así que
// acá no se interpreta ninguna hora con la zona del teléfono.
enum Clases {
    // La que manda la app: Lima con una universidad peruana. Se lee al partir.
    static let zona = TimeZone(identifier: Pais.zona) ?? .current
    static let cal: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = zona
        return c
    }()
    static let instante: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()
    static let dia: DateFormatter = {
        let f = DateFormatter()
        f.calendar = cal
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = zona
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()
    static let nombres = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]

    struct Ocurrencia {
        let clase: Resumen.Clase
        let inicio: Date
        let fin: Date
    }

    static func todas(_ r: Resumen?) -> [Ocurrencia] {
        (r?.clasesProximas?.lista ?? []).compactMap { c in
            guard let i = instante.date(from: c.inicioAt), let f = instante.date(from: c.finAt), f > i else { return nil }
            return Ocurrencia(clase: c, inicio: i, fin: f)
        }
    }
    // Las que no han terminado, en el orden de la app: la que está en curso va primero.
    static func vigentes(_ r: Resumen?, desde ahora: Date) -> [Ocurrencia] { todas(r).filter { $0.fin > ahora } }
    static func enCurso(_ o: Ocurrencia, _ ahora: Date) -> Bool { o.inicio <= ahora }

    // La app manda las clases de hoy y los siete días siguientes. Pasado eso el
    // widget no sabe qué viene: lo dice y pide abrir la app, en vez de repetir
    // la misma semana para siempre.
    static func horizonte(_ r: Resumen?) -> Date? {
        guard let hoy = r?.fechaHoy.flatMap({ dia.date(from: $0) }) else { return nil }
        return cal.date(byAdding: .day, value: 8, to: hoy)
    }
    static func vencido(_ r: Resumen?, _ ahora: Date) -> Bool { horizonte(r).map { ahora >= $0 } ?? false }

    // "Ahora", "Hoy", "Mañana" o el día de la semana, con el calendario de Chile.
    static func cuando(_ o: Ocurrencia, _ ahora: Date) -> String {
        if enCurso(o, ahora) { return "Ahora" }
        guard let d = dia.date(from: o.clase.fecha),
              let n = cal.dateComponents([.day], from: cal.startOfDay(for: ahora), to: d).day else { return o.clase.fecha }
        switch n {
        case 0: return "Hoy"
        case 1: return "Mañana"
        default: return nombres[cal.component(.weekday, from: d) - 1]
        }
    }
    static func hora(_ o: Ocurrencia, _ ahora: Date) -> String {
        enCurso(o, ahora) ? "hasta las \(o.clase.fin)" : o.clase.inicio
    }
    // «Sala K201», pero «Auditorio 2» o «Lab 3» tal cual (textoSalaEvaluacion en la app).
    static func textoSala(_ sala: String?) -> String? {
        guard let s = sala?.trimmingCharacters(in: .whitespaces), !s.isEmpty else { return nil }
        let propia = s.range(of: "^(sala|aula|auditorio|aud\\.|lab|laboratorio|edificio|edif\\.|pabell[oó]n|gimnasio|online|en l[ií]nea|zoom)(?![a-záéíóúñ])",
                             options: [.regularExpression, .caseInsensitive]) != nil
        return propia ? s : "Sala \(s)"
    }
    // "Sala K201 · CLAS". El tipo es texto libre de cada universidad: va tal cual.
    static func lugar(_ c: Resumen.Clase) -> String? {
        let partes = [textoSala(c.sala), c.tipo].compactMap { $0 }.filter { !$0.isEmpty }
        return partes.isEmpty ? nil : partes.joined(separator: " · ")
    }
    static func enlace(_ c: Resumen.Clase) -> URL { c.enlace.flatMap { URL(string: $0) } ?? enlaceRamo(c.ramoId) }
    // El color no viaja con la clase: es el de su ramo.
    static func color(_ c: Resumen.Clase, _ r: Resumen?) -> String? { r?.ramos.first { $0.id == c.ramoId }?.color }
}

// MARK: - Hoy (la frase de Inicio)

// Qué frase toca según la hora: es lo único que decide el widget.
enum FraseHoy {
    static func vencido(_ r: Resumen?, _ ahora: Date) -> Bool {
        guard let h = r?.hoy, let fin = Clases.instante.date(from: h.hasta) else { return true }
        return ahora >= fin
    }
    static func actual(_ r: Resumen?, _ ahora: Date) -> Resumen.Hoy.Frase? {
        guard !vencido(r, ahora) else { return nil }
        let f = r?.hoy?.frases.last { (Clases.instante.date(from: $0.desde) ?? .distantFuture) <= ahora }
        return f?.titulo == nil ? nil : f
    }
    // «con un 5,2», «a las 14:00» y «3 de marzo» no se parten en dos líneas.
    static func sinCortes(_ s: String) -> String {
        var t = s
        for (busca, pone) in [("(con) (un) (?=\\d)", "$1\u{00A0}$2\u{00A0}"), ("(a) (las) (?=\\d)", "$1\u{00A0}$2\u{00A0}"),
                              ("(\\d) de (?=[a-z])", "$1\u{00A0}de\u{00A0}")] {
            t = t.replacingOccurrences(of: busca, with: pone, options: [.regularExpression, .caseInsensitive])
        }
        return t
    }
    // «Mañana a las 08:20.»: lo primero del detalle, para donde no cabe entero.
    static func primeraParte(_ s: String) -> String {
        s.range(of: ". ").map { String(s[..<$0.lowerBound]) + "." } ?? s
    }
    static func cambios(_ r: Resumen?, desde ahora: Date) -> [Date] {
        guard let h = r?.hoy else { return [] }
        return (h.frases.map(\.desde) + [h.hasta]).compactMap { Clases.instante.date(from: $0) }.filter { $0 > ahora }.sorted()
    }
}

// MARK: - Hoy en la u (Amigos)

// Los bloques de clases de tus amigos de hoy y los siete días siguientes, tal
// como los ves en la pestaña Amigos (la app los entrega en `amigos.v1`; las
// clases «no voy» ya vienen fuera). Acá solo se decide, con la hora, quién está
// libre en la u, quién en clases y quién llega más tarde. Nunca notas.
struct AmigosHoy: Decodable {
    struct Bloque: Decodable { let fecha: String; let inicioAt: String; let finAt: String; let sala: String? }
    struct Amigo: Decodable { let id: String; let nombre: String; let inicial: String; let bloques: [Bloque] }
    let version: Int
    let actualizado: String
    let fechaHoy: String
    let total: Int
    let amigos: [Amigo]
    // true cuando la persona ya cerró el semestre: la lista viene vacía a propósito.
    var clasesTerminadas: Bool? = nil
}

enum AlmacenAmigos {
    static let clave = "amigos.v1"
    static func leer() -> AmigosHoy? {
        guard let texto = UserDefaults(suiteName: Almacen.grupo)?.string(forKey: clave),
              let datos = texto.data(using: .utf8),
              let a = try? JSONDecoder().decode(AmigosHoy.self, from: datos),
              a.version == 1 else { return nil }
        return a
    }
}

enum EnLaU {
    enum Estado {
        case libre(proxima: Date)          // entre clases: para juntarse
        case enClase(hasta: Date, sala: String?)
        case llega(Date)                   // todavía no llega hoy
    }
    struct Persona: Identifiable {
        let id: String
        let nombre: String
        let inicial: String
        let estado: Estado
        var orden: Int {
            switch estado { case .libre: return 0; case .enClase: return 1; case .llega: return 2 }
        }
        // Dentro de cada grupo, por la hora que importa: el libre que entra antes
        // a clases, el que sale antes de clases, el que llega antes.
        var hora: Date {
            switch estado { case .libre(let d): return d; case .enClase(let d, _): return d; case .llega(let d): return d }
        }
    }

    // Igual que la app: clases seguidas (a 10 minutos o menos) cuentan como una.
    static func tramos(_ a: AmigosHoy.Amigo, dia: String) -> [(inicio: Date, fin: Date, sala: String?)] {
        let lista = a.bloques.filter { $0.fecha == dia }.compactMap { b -> (Date, Date, String?)? in
            guard let i = Clases.instante.date(from: b.inicioAt), let f = Clases.instante.date(from: b.finAt), f > i else { return nil }
            return (i, f, b.sala)
        }.sorted { $0.0 < $1.0 }
        var unidos: [(inicio: Date, fin: Date, sala: String?)] = []
        for (i, f, s) in lista {
            if let u = unidos.last, i.timeIntervalSince(u.fin) <= 600 {
                unidos[unidos.count - 1].fin = max(u.fin, f)
            } else { unidos.append((i, f, s)) }
        }
        return unidos
    }

    // Quién está hoy, ordenado: libres, en clases y los que llegan más tarde.
    // El que ya se fue o no tiene clases hoy no aparece.
    static func hoy(_ datos: AmigosHoy?, _ ahora: Date) -> [Persona] {
        guard let datos else { return [] }
        let dia = Clases.dia.string(from: ahora)
        return datos.amigos.compactMap { a -> Persona? in
            let t = tramos(a, dia: dia)
            guard let primero = t.first, let ultimo = t.last, ahora < ultimo.fin else { return nil }
            let estado: Estado
            if let ahoraMismo = t.first(where: { $0.inicio <= ahora && ahora < $0.fin }) {
                estado = .enClase(hasta: ahoraMismo.fin, sala: ahoraMismo.sala)
            } else if ahora < primero.inicio {
                estado = .llega(primero.inicio)
            } else if let sigue = t.first(where: { $0.inicio > ahora }) {
                estado = .libre(proxima: sigue.inicio)
            } else { return nil }
            return Persona(id: a.id, nombre: a.nombre, inicial: a.inicial, estado: estado)
        }.sorted { ($0.orden, $0.hora, $0.nombre) < ($1.orden, $1.hora, $1.nombre) }
    }

    // La app manda hoy y los siete días siguientes; pasado eso, pide abrirla.
    static func vencido(_ datos: AmigosHoy?, _ ahora: Date) -> Bool {
        guard let hoy = datos.flatMap({ Clases.dia.date(from: $0.fechaHoy) }),
              let fin = Clases.cal.date(byAdding: .day, value: 8, to: hoy) else { return true }
        return ahora >= fin
    }
    // Cada inicio y fin de clase de las próximas 24 horas, y la medianoche.
    static func cambios(_ datos: AmigosHoy?, desde ahora: Date) -> [Date] {
        guard let datos else { return [] }
        let limite = ahora.addingTimeInterval(24 * 3600)
        var fechas = datos.amigos.flatMap { $0.bloques }.flatMap { b -> [Date] in
            [Clases.instante.date(from: b.inicioAt), Clases.instante.date(from: b.finAt)].compactMap { $0 }
        }
        if let noche = Clases.cal.date(byAdding: .day, value: 1, to: Clases.cal.startOfDay(for: ahora)) { fechas.append(noche) }
        return Array(Set(fechas.filter { $0 > ahora && $0 <= limite })).sorted()
    }

    static let hora: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = Clases.zona
        f.dateFormat = "HH:mm"
        return f
    }()
    // «Libre · clase 14:00», «En clases hasta 12:10», «Llega 15:30».
    static func linea(_ p: Persona) -> String {
        switch p.estado {
        case .libre(let proxima): return "Libre · clase \(hora.string(from: proxima))"
        case .enClase(let hasta, let sala): return "En clases hasta \(hora.string(from: hasta))\(sala.map { " · \($0)" } ?? "")"
        case .llega(let d): return "Llega \(hora.string(from: d))"
        }
    }
    // «Sofía e Isi», pero «Sofía y Hiela».
    static func suenaI(_ s: String) -> Bool {
        s.range(of: "^h?[ií](?!e)", options: [.regularExpression, .caseInsensitive]) != nil
    }
    // «Beto», «Beto y Dani», «Beto, Dani y 2 más».
    static func nombres(_ lista: [Persona], maximo: Int = 2) -> String {
        let n = lista.map(\.nombre)
        if n.count <= 1 { return n.first ?? "" }
        if n.count <= maximo + 1 { return n.dropLast().joined(separator: ", ") + (suenaI(n.last!) ? " e " : " y ") + n.last! }
        return n.prefix(maximo).joined(separator: ", ") + " y \(n.count - maximo) más"
    }
    static func enlace(_ p: Persona) -> URL { URL(string: "cl.gradehub.app://amigo/\(p.id)") ?? URL(string: "cl.gradehub.app://amigos")! }
}
