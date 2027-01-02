import AppIntents
import Foundation

// Siri, Atajos y Spotlight. Responden sin abrir la app leyendo el mismo
// resumen que los widgets (Shared/Resumen.swift). Acá no se calcula ninguna
// nota: "necesitas" ya viene escrito por la app (notaParaIrConCuatro).
// Dicen nombres de ramos, salas y notas en voz alta: con el iPhone bloqueado,
// Siri pide desbloquear antes de responder, como los widgets ocultan lo mismo.

enum Atajos {
    // La misma clase que muestra el widget «Próxima clase»: `Clases.vigentes`
    // (la en curso primero) y, pasada una semana sin abrir la app, nada.
    static func clase(_ r: Resumen?, ahora: Date) -> String {
        guard let r else { return "Abre la app para ver tus clases." }
        // Lo que no depende de tener datos de esta semana va primero.
        if r.clasesTerminadas == true { return "Se terminaron las clases del semestre." }
        if r.ramos.isEmpty { return Pais.texto("No tienes ramos por ahora.") }
        if r.sinHorario, !Clases.vencido(r, ahora) || r.conHorario == false { return Pais.texto("Todavía no tienes horario. Agrégalo en la ficha de cada ramo.") }
        if Clases.vencido(r, ahora) { return "Tu horario lleva más de una semana sin actualizarse. Abre la app." }
        guard let o = Clases.vigentes(r, desde: ahora).first else { return "No tienes clases por venir." }
        let c = o.clase
        let sala = Clases.textoSala(c.sala).map { ", \($0)" } ?? ""
        if Clases.enCurso(o, ahora) { return "Estás en \(c.ramo) hasta las \(c.fin)\(sala)." }
        return "\(Clases.cuando(o, ahora)) a las \(c.inicio): \(c.ramo)\(sala)."
    }

    // La meta viene del resumen. Versiones anteriores solo indicaban
    // si bastaba la nota mínima.
    static func nota(_ r: Resumen?, ahora: Date) -> String {
        guard let r else { return "Abre la app para ver tus evaluaciones." }
        guard let e = Fechas.proxima(r, desde: ahora) else { return "No tienes evaluaciones por venir." }
        let n = Fechas.diasHasta(e.fecha, desde: ahora) ?? 0
        let dia = n == 0 ? "hoy" : n == 1 ? "mañana" : "en \(n) días"
        let que = "\(e.evaluacion) de \(e.ramo), \(e.hora.map { "\(dia) a las \($0)" } ?? dia)"
        if let necesitas = e.necesitas {
            return "\(que): necesitas un \(Nota.coma(necesitas)) para ir aprobando el \(Pais.texto("ramo"))."
        }
        if e.margen == true { return "\(que): te basta la nota mínima para seguir aprobando." }
        if e.inalcanzable == true { return "\(que): con esta evaluación sola no alcanza para ir aprobando." }
        return "Tu próxima evaluación es \(que)."
    }
}

@available(iOS 17.0, *)
struct ProximaClaseIntent: AppIntent {
    static var title: LocalizedStringResource = "Próxima clase"
    static var description = IntentDescription("Qué clase tienes ahora o la siguiente, a qué hora y en qué sala.")
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog {
        let texto = Atajos.clase(Almacen.leer(), ahora: .now)
        return .result(value: texto, dialog: "\(texto)")
    }
}

@available(iOS 17.0, *)
struct NotaNecesariaIntent: AppIntent {
    static var title: LocalizedStringResource = "Nota que necesito"
    static var description = IntentDescription("Tu próxima evaluación y la nota que necesitas para ir aprobando el ramo.")
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog {
        let texto = Atajos.nota(Almacen.leer(), ahora: .now)
        return .result(value: texto, dialog: "\(texto)")
    }
}

// Las frases van también en es.lproj/AppShortcuts.strings: el proyecto es "en"
// y sin esa traducción Siri en español no las reconoce.
@available(iOS 17.0, *)
struct GradeHubAtajos: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: ProximaClaseIntent(), phrases: [
            "¿Qué clase tengo ahora en \(.applicationName)?",
            "¿Qué clase tengo en \(.applicationName)?",
            "Mi próxima clase en \(.applicationName)",
            "¿Dónde es mi clase en \(.applicationName)?"
        ], shortTitle: "Próxima clase", systemImageName: "clock")
        AppShortcut(intent: NotaNecesariaIntent(), phrases: [
            "¿Qué nota necesito en \(.applicationName)?",
            "¿Cuánto necesito en \(.applicationName)?",
            "Mi próxima evaluación en \(.applicationName)"
        ], shortTitle: "Nota que necesito", systemImageName: "graduationcap")
    }
}
