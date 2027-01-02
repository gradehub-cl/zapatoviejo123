import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

// Widgets de GradeHub (#634–#638, #641). Solo muestran el resumen que calculó
// la app con el motor de siempre: acá no se calcula ninguna nota. Lo único que
// depende de la hora ("hoy", "en 3 días") se resuelve en el widget.

// `Resumen`, `Almacen`, `Fechas`, `enlaceRamo`, `Nota` y `Clases` viven en
// Shared/Resumen.swift: los comparten la app (Siri y Atajos) y esta extensión.

// MARK: - Línea de tiempo

struct Entrada: TimelineEntry {
    let date: Date
    let resumen: Resumen?
    // Solo la usa Próxima clase: cuánto le importa esta entrada a la Smart Stack.
    var relevance: TimelineEntryRelevance? = nil
}

struct Proveedor: TimelineProvider {
    func placeholder(in context: Context) -> Entrada { Entrada(date: .now, resumen: nil) }
    func getSnapshot(in context: Context, completion: @escaping (Entrada) -> Void) {
        completion(Entrada(date: .now, resumen: Muestra.resumen(context)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entrada>) -> Void) {
        let resumen = Almacen.leer()
        let cal = Calendar.current
        let ahora = Date()
        // Una entrada más a medianoche: "mañana" pasa a "hoy" sin abrir la app.
        let manana = cal.startOfDay(for: cal.date(byAdding: .day, value: 1, to: ahora) ?? ahora)
        // Y una cuando empieza cada evaluación de hoy: deja de ser la próxima.
        let inicios = (resumen?.agenda ?? []).compactMap(Fechas.inicio).filter { $0 > ahora && $0 < manana }
        completion(Timeline(entries: ([ahora] + Set(inicios).sorted() + [manana]).map { Entrada(date: $0, resumen: resumen) },
                            policy: .after(manana)))
    }
}

// Solo para la galería de widgets: un semestre inventado para quien todavía no
// tiene ramos. En la pantalla de inicio siempre va lo de la persona.
enum Muestra {
    static func resumen(_ context: TimelineProviderContext) -> Resumen? {
        let real = Almacen.leer()
        return context.isPreview && (real?.ramos ?? []).isEmpty ? ejemplo : real
    }
    static let ejemplo: Resumen? = {
        let ahora = Date()
        let dia = { (n: Int) in Clases.dia.string(from: Clases.cal.date(byAdding: .day, value: n, to: ahora) ?? ahora) }
        let clase = { (id: String, ramo: String, sala: String, n: Int, h: Int) -> String in
            let base = Clases.cal.date(byAdding: .day, value: n, to: ahora) ?? ahora
            let i = Clases.cal.date(bySettingHour: h, minute: 0, second: 0, of: base) ?? base
            return """
            {"id":"\(id)\(n)","ramoId":"\(id)","ramo":"\(ramo)","fecha":"\(dia(n))","inicio":"\(h):00","fin":"\(h + 1):10",\
            "inicioAt":"\(Clases.instante.string(from: i))","finAt":"\(Clases.instante.string(from: i.addingTimeInterval(4200)))","sala":"\(sala)"}
            """
        }
        let clases = [clase("a", "Cálculo II", "K201", 1, 10), clase("b", "Física", "B12", 1, 14),
                      clase("c", "Programación", "A3", 2, 10), clase("a", "Cálculo II", "K201", 3, 10)].joined(separator: ",")
        let enDosDias = Clases.nombres[Clases.cal.component(.weekday, from: Clases.cal.date(byAdding: .day, value: 2, to: ahora) ?? ahora) - 1].lowercased()
        let json = """
        {"version":1,"actualizado":"","promedio":{"oficial":5.3,"nivel":"good"},"fechaHoy":"\(dia(0))","conHorario":true,"clasesProximas":[\(clases)],
        "hoy":{"hasta":"\(Clases.instante.string(from: ahora.addingTimeInterval(86400)))","frases":[{"desde":"\(Clases.instante.string(from: ahora.addingTimeInterval(-60)))",\
        "tipo":"evaluacion","titulo":"Prueba 2 de Cálculo II","detalle":"El \(enDosDias). Con un 3,7 quedas aprobando el ramo.","enlace":"cl.gradehub.app://ramo/a"}]},
        "ramos":[{"id":"a","nombre":"Cálculo II","color":"#7F77DD","promedio":4.6,"nivel":"good"},{"id":"b","nombre":"Física","color":"#1D9E75","promedio":4.2,"nivel":"warn"},
        {"id":"c","nombre":"Programación","color":"#D85A30","promedio":5.9,"nivel":"good"},{"id":"d","nombre":"Economía","color":"#378ADD","promedio":5.4,"nivel":"good"},
        {"id":"e","nombre":"Química","color":"#BA7517","promedio":6.1,"nivel":"good"}],
        "agenda":[{"ramoId":"a","ramo":"Cálculo II","color":"#7F77DD","evaluacion":"Prueba 2","fecha":"\(dia(2))","necesitas":"3.7","parte":30},
        {"ramoId":"b","ramo":"Física","color":"#1D9E75","evaluacion":"Control 4","fecha":"\(dia(3))","necesitas":"4.4","parte":10},
        {"ramoId":"c","ramo":"Programación","color":"#D85A30","evaluacion":"Tarea 3","fecha":"\(dia(6))","necesitas":"2.1","parte":15}],
        "pendientes":[{"tipo":"sin-nota","ramoId":"e","ramo":"Química","color":"#BA7517","evaluacion":"Laboratorio 5"},
        {"tipo":"sin-fecha","ramoId":"d","ramo":"Economía","color":"#378ADD","evaluacion":"Ensayo final"}],
        "estadisticas":{"avance":62,"rango":{"piso":"4.1","techo":"6.2","nivelPiso":"warn","nivelTecho":"good"},
        "exigente":{"ramoId":"b","ramo":"Física","color":"#1D9E75","necesitas":"4.4"}}}
        """
        return json.data(using: .utf8).flatMap { try? JSONDecoder().decode(Resumen.self, from: $0) }
    }()
}

// MARK: - Colores

extension Color {
    // "#RRGGBB" del ramo. Sin color válido, gris.
    init(hexRamo: String?) {
        let limpio = (hexRamo ?? "").trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        guard limpio.count == 6, let v = UInt64(limpio, radix: 16) else { self = .gray; return }
        self = Color(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
    }
}

// El semáforo es semántico y no se tiñe por tema (AGENTS.md): los mismos tonos
// de SEMAFORO en data.js, claro y oscuro.
struct Semaforo {
    static func color(_ nivel: String?, _ esquema: ColorScheme) -> Color {
        let oscuro = esquema == .dark
        switch nivel {
        case "good": return Color(hexRamo: oscuro ? "#2ecc40" : "#177a2b")
        case "warn": return Color(hexRamo: oscuro ? "#ffc94d" : "#96590a")
        case "bad": return Color(hexRamo: oscuro ? "#ff5f7a" : "#c02b3f")
        default: return .secondary
        }
    }
}

// Una fila con la línea lateral del ramo, como en Inicio. Abre su ramo.
struct Fila<Valor: View>: View {
    let ramoId: String
    let color: String?
    let titulo: String
    let detalle: String?
    // En el mediano, tres filas y su título solo caben un paso más chicas.
    var compacta = false
    @ViewBuilder var valor: Valor
    var body: some View {
        Link(destination: enlaceRamo(ramoId)) {
            HStack(spacing: 8) {
                RoundedRectangle(cornerRadius: 1.5).fill(Color(hexRamo: color)).frame(width: 3)
                VStack(alignment: .leading, spacing: 0) {
                    Text(titulo).font((compacta ? Font.footnote : .subheadline).weight(.semibold)).lineLimit(1).minimumScaleFactor(0.85)
                    if let detalle {
                        Text(detalle).font(compacta ? .caption2 : .caption).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
                    }
                }
                Spacer(minLength: 4)
                valor
            }
            .fixedSize(horizontal: false, vertical: true)
        }
    }
}

extension Fila where Valor == EmptyView {
    init(ramoId: String, color: String?, titulo: String, detalle: String?) {
        self.init(ramoId: ramoId, color: color, titulo: titulo, detalle: detalle) { EmptyView() }
    }
}

// Tantas filas como quepan enteras: con letra más grande, un iPhone chico o
// nombres largos, se muestra una menos en vez de cortar la primera y la última.
struct LasQueQuepan<Contenido: View>: View {
    let maximo: Int
    @ViewBuilder let contenido: (Int) -> Contenido
    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array(stride(from: max(maximo, 1), through: 1, by: -1)), id: \.self) { contenido($0) }
        }
    }
}

// Con la letra del iPhone más grande, el chico y el mediano no crecen: antes que
// cortar la nota o la fecha, la letra sube un paso y, si no cabe, queda normal.
// En el grande no hay tope: ahí se muestran menos filas (LasQueQuepan).
extension View {
    @ViewBuilder
    func letraQueQuepa(_ familia: WidgetFamily) -> some View {
        switch familia {
        case .systemSmall, .systemMedium, .accessoryRectangular:
            ViewThatFits(in: .vertical) {
                dynamicTypeSize(...DynamicTypeSize.xLarge)
                dynamicTypeSize(...DynamicTypeSize.large)
            }
        default: self
        }
    }
}

// El nombre de una evaluación en una tarjeta: «Interrogación 2» se achica antes
// que dejar el «2» solo abajo; un nombre largo de verdad usa dos líneas.
struct TituloEvaluacion: View {
    let texto: String
    var body: some View {
        ViewThatFits(in: .horizontal) {
            Text(texto).font(.headline).lineLimit(1)
            Text(texto).font(.subheadline.weight(.semibold)).lineLimit(1)
            Text(texto).font(.footnote.weight(.semibold)).lineLimit(2).fixedSize(horizontal: false, vertical: true)
        }
    }
}

// Sin nada que mostrar: igual en todos los widgets y tamaños. Qué es, qué pasa
// y, si sirve, qué lo cambia.
struct VacioVista: View {
    let etiqueta: String
    let titulo: String
    let detalle: String?
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(etiqueta).font(.caption2.weight(.semibold)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 0)
            Text(titulo).font(.subheadline.weight(.semibold))
            if let detalle { Text(detalle).font(.caption).foregroundStyle(.secondary) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Próxima evaluación

// Cuánto del ramo define la evaluación, como un anillo que se llena: se lee de
// un vistazo y no compite con el texto. Neutro: no es el color del ramo ni el
// semáforo, que hablan de otra cosa.
struct ParteDelRamo: View {
    let porcentaje: Double
    var body: some View {
        ZStack {
            Circle().stroke(.quaternary, lineWidth: 3.5).padding(1.75)
            Circle().trim(from: 0, to: min(max(porcentaje, 0), 100) / 100)
                .stroke(.primary, style: StrokeStyle(lineWidth: 3.5, lineCap: .round))
                .rotationEffect(.degrees(-90)).padding(1.75)
            Text("\(Int(porcentaje.rounded()))%")
                .font(.system(size: 11, weight: .bold, design: .rounded)).monospacedDigit()
                .minimumScaleFactor(0.7).lineLimit(1).padding(.horizontal, 4)
        }
        .frame(width: 36, height: 36)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Pais.texto("Vale el \(Int(porcentaje.rounded())) por ciento del ramo"))
    }
}

struct ProximaVista: View {
    @Environment(\.widgetFamily) var familia
    let entrada: Entrada

    var body: some View {
        let e = Fechas.proxima(entrada.resumen, desde: entrada.date)
        Group {
            switch familia {
            case .accessoryInline:
                if let e { Text("\(e.sigla ?? e.ramo) · \(Fechas.cuando(e, desde: entrada.date))") } else { Text("Sin evaluaciones próximas") }
            case .accessoryRectangular:
                if let e {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(Fechas.cuando(e, desde: entrada.date)).font(.headline).widgetAccentable()
                        Text(e.evaluacion).font(.subheadline).lineLimit(1)
                        Text(e.ramo).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    Text(entrada.resumen == nil ? "Abre GradeHub" : "Sin evaluaciones próximas").font(.subheadline)
                }
            case .accessoryCircular:
                circular(e)
            case .systemMedium:
                if let e { mediano(e) } else { vacio }
            case .systemLarge, .systemExtraLarge:
                if let e { grande(e) } else { vacio }
            default:
                if let e { tarjeta(e) } else { vacio }
            }
        }
        .letraQueQuepa(familia)
        .widgetURL(e.map { enlaceRamo($0.ramoId) } ?? URL(string: "cl.gradehub.app://agenda"))
    }

    // Bloqueo, circular: cuántos días faltan y de qué ramo. Sin nota: la nota
    // necesaria no cabe con sentido en 50 pt y queda a la vista con el bloqueo.
    func circular(_ e: Resumen.Evaluacion?) -> some View {
        let dias = e.flatMap { Fechas.diasHasta($0.fecha, desde: entrada.date) }
        return ZStack {
            AccessoryWidgetBackground()
            if let e, let dias {
                VStack(spacing: -1) {
                    Text(dias == 0 ? "Hoy" : "\(dias)")
                        .font(.system(dias == 0 ? .title3 : .title2, design: .rounded).weight(.semibold)).monospacedDigit()
                        .minimumScaleFactor(0.6).lineLimit(1)
                    Text(dias == 0 ? (e.sigla ?? e.hora ?? "prueba") : (dias == 1 ? "día" : "días"))
                        .font(.system(size: 11, weight: .medium)).lineLimit(1).minimumScaleFactor(0.6)
                }
                .padding(5)
                .widgetAccentable()
            } else {
                Image(systemName: "calendar").font(.title3)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(e.map { "\($0.evaluacion) de \($0.ramo), \(Fechas.cuando($0, desde: entrada.date))" } ?? "Sin evaluaciones próximas")
    }

    // Las que vienen después de la próxima, en orden.
    func despues(_ cuantas: Int) -> [Resumen.Evaluacion] {
        Array(Fechas.porVenir(entrada.resumen, desde: entrada.date).dropFirst().prefix(cuantas))
    }

    // Cada una con lo que necesitas en ella, chico a la derecha: la misma cifra
    // que calcula la app (redondeada hacia arriba), nunca una propia.
    func filaDespues(_ d: Resumen.Evaluacion, compacta: Bool = false) -> some View {
        Fila(ramoId: d.ramoId, color: d.color, titulo: d.evaluacion, detalle: "\(Fechas.cuando(d, desde: entrada.date)) · \(d.sigla ?? d.ramo)", compacta: compacta) {
            if let n = necesitas(d) {
                Text(Nota.coma(n)).font((compacta ? Font.footnote : .subheadline).weight(.semibold)).monospacedDigit().privacySensitive()
                    .accessibilityLabel("Necesitas \(Nota.coma(n))")
            } else if d.inalcanzable == true {
                Text("No alcanza").font(.caption2.weight(.semibold)).foregroundStyle(.secondary).lineLimit(1).fixedSize()
            }
        }
    }

    func necesitas(_ e: Resumen.Evaluacion) -> String? {
        let minima = entrada.resumen?.escalaNotas.min ?? 1
        return e.necesitas ?? (e.margen == true ? String(format: "%.\(entrada.resumen?.escalaNotas.decimales ?? 1)f", minima) : nil)
    }

    // Grande (iPhone y iPad): la próxima arriba, ancha, con la nota que
    // necesitas a la derecha; abajo, las cinco que siguen con la suya.
    func grande(_ e: Resumen.Evaluacion) -> some View {
        let despues = despues(5)
        return VStack(alignment: .leading, spacing: 0) {
            LasQueQuepan(maximo: despues.count) { n in grande(e, Array(despues.prefix(n))) }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    func grande(_ e: Resumen.Evaluacion, _ despues: [Resumen.Evaluacion]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("PRÓXIMA EVALUACIÓN").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
            HStack(alignment: .top, spacing: 10) {
                Rectangle().fill(Color(hexRamo: e.color)).frame(width: 3)
                VStack(alignment: .leading, spacing: 2) {
                    Text(e.evaluacion).font(.title3.weight(.semibold)).lineLimit(2).minimumScaleFactor(0.8)
                    Text(e.ramo).font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
                    HStack(spacing: 8) {
                        if let p = e.parte { ParteDelRamo(porcentaje: p) }
                        VStack(alignment: .leading, spacing: 0) {
                            Text(Fechas.cuando(e, desde: entrada.date)).font(.subheadline.weight(.semibold)).lineLimit(1)
                            Text([Fechas.corta(e.fecha), e.sala].compactMap { $0 }.joined(separator: " · ")).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                        }
                    }
                    .padding(.top, 6)
                }
                Spacer(minLength: 8)
                metaGrande(e).privacySensitive()
            }
            .fixedSize(horizontal: false, vertical: true)
            Divider()
            HStack {
                Text("Después").font(.caption).foregroundStyle(.secondary)
                Spacer()
                if despues.contains(where: { necesitas($0) != nil }) {
                    Text("Necesitas").font(.caption).foregroundStyle(.secondary)
                }
            }
            if despues.isEmpty {
                Text("Nada más por ahora").font(.subheadline).foregroundStyle(.secondary)
            }
            ForEach(Array(despues.enumerated()), id: \.offset) { _, d in filaDespues(d) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    @ViewBuilder
    func metaGrande(_ e: Resumen.Evaluacion) -> some View {
        if let n = necesitas(e) {
            VStack(alignment: .trailing, spacing: 0) {
                Text("Necesitas").font(.caption).foregroundStyle(.secondary)
                Text(Nota.coma(n)).font(.system(size: 40, weight: .semibold, design: .rounded)).monospacedDigit()
                    .lineLimit(1).minimumScaleFactor(0.7)
            }
            .accessibilityElement(children: .combine)
        } else if e.inalcanzable == true {
            Text("Sola no alcanza").font(.subheadline.weight(.semibold)).multilineTextAlignment(.trailing)
        }
    }

    // Chico (Lucas, 16-11): qué es y de qué ramo; al medio, el anillo de cuánto
    // pesa junto a cuándo es; abajo, la nota que necesitas, grande.
    func tarjeta(_ e: Resumen.Evaluacion) -> some View {
        HStack(alignment: .top, spacing: 8) {
            // El color del ramo vive en su línea lateral, como en Inicio.
            Rectangle().fill(Color(hexRamo: e.color)).frame(width: 3)
            VStack(alignment: .leading, spacing: 2) {
                TituloEvaluacion(texto: e.evaluacion)
                Text(e.sigla ?? e.ramo).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                Spacer(minLength: 4)
                HStack(spacing: 8) {
                    if let p = e.parte { ParteDelRamo(porcentaje: p) }
                    VStack(alignment: .leading, spacing: 0) {
                        // Hoy y mañana la hora va abajo, en vez de la fecha: al lado se
                        // cortaba («Mañana…») y era justo lo que había que saber.
                        let pronto = (Fechas.diasHasta(e.fecha, desde: entrada.date) ?? 9) <= 1
                        Text(Fechas.cuando(fecha: e.fecha, hora: nil, desde: entrada.date)).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.8)
                        Text(pronto ? e.hora.map { "a las \($0)" } ?? Fechas.corta(e.fecha) : Fechas.corta(e.fecha)).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                    }
                }
                Spacer(minLength: 4)
                meta(e).privacySensitive()
            }
            Spacer(minLength: 0)
        }
    }

    // Lo que necesitas en ESTA evaluación para ir con 4 después de rendirla
    // (lo calcula la app; ver notaParaIrConCuatro). Si ya vas con 4 aunque
    // saques la mínima, necesitas un 1,0: se dice igual, con la nota.
    @ViewBuilder
    func meta(_ e: Resumen.Evaluacion) -> some View {
        if let n = necesitas(e) {
            HStack(alignment: .firstTextBaseline, spacing: 5) {
                Text("Necesitas").font(.caption).foregroundStyle(.secondary)
                Text(Nota.coma(n)).font(.title3.weight(.bold)).monospacedDigit()
            }
            .lineLimit(1)
        } else if e.inalcanzable == true {
            Text("Sola no alcanza").font(.caption.weight(.semibold)).lineLimit(1)
        }
    }

    // 0.5 s: la próxima a la izquierda, igual que el chico; a la derecha, en
    // fila, lo que viene después. Cada fila abre su ramo.
    func mediano(_ e: Resumen.Evaluacion) -> some View {
        // `proxima` es la primera que no ha pasado; después vienen las siguientes.
        let despues = despues(3)
        return HStack(alignment: .top, spacing: 16) {
            tarjeta(e).frame(maxWidth: .infinity, alignment: .leading)
            VStack(alignment: .leading, spacing: 0) {
                LasQueQuepan(maximo: despues.count) { n in
                    VStack(alignment: .leading, spacing: 5) {
                        Text("Después").font(.caption).foregroundStyle(.secondary)
                        if despues.isEmpty {
                            Text("Nada más por ahora").font(.subheadline).foregroundStyle(.secondary)
                        }
                        ForEach(Array(despues.prefix(n).enumerated()), id: \.offset) { _, d in filaDespues(d, compacta: true) }
                    }
                }
                Spacer(minLength: 0)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    var vacio: some View {
        let detalle = entrada.resumen.map { $0.ramos.isEmpty ? Pais.texto("Vuelven cuando agregues tus ramos.") : "Sin evaluaciones con fecha." }
        return VacioVista(etiqueta: "PRÓXIMA EVALUACIÓN", titulo: entrada.resumen == nil ? "Abre GradeHub" : "Nada por venir",
                          detalle: detalle ?? "Acá verás qué viene y qué nota necesitas.")
    }
}

struct ProximaEvaluacionWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "proxima-evaluacion", provider: Proveedor()) { entrada in
            ProximaVista(entrada: entrada).containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Próxima evaluación")
        .description("Lo que viene y qué nota necesitas.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: - Promedio general

// También trae lo que era el widget «Estadísticas» (rango y lo que más te
// exige): en el grande, junto al promedio, que es donde se lee con sentido.
struct PromedioVista: View {
    @Environment(\.colorScheme) var esquema
    @Environment(\.widgetFamily) var familia
    let entrada: Entrada

    var escala: Resumen.Escala { entrada.resumen?.escalaNotas ?? .comun }
    func nota(_ v: Double) -> String { Nota.texto(v, escala) }

    var body: some View {
        Group {
            switch familia {
            case .accessoryInline:
                if let p = entrada.resumen?.promedio { Text("Promedio \(nota(p.oficial))").privacySensitive() }
                else { Text(sinPromedio) }
            case .accessoryCircular:
                circular
            case .accessoryRectangular:
                rectangular
            // Mediano (Lucas, 16-11): el promedio arriba a la izquierda y seis
            // ramos, que es lo que tiene casi todo el mundo: dos bajo el promedio
            // y cuatro a la derecha, cada uno con su barra y la marca del 4.
            case .systemSmall where sinNada, .systemMedium where sinNada, .systemLarge where sinNada, .systemExtraLarge where sinNada:
                VacioVista(etiqueta: "PROMEDIO", titulo: sinPromedio, detalle: detalleSinPromedio)
            case .systemMedium:
                let ramos = ramosConNota
                HStack(alignment: .top, spacing: 16) {
                    VStack(alignment: .leading, spacing: 7) {
                        cabecera
                        Spacer(minLength: 0)
                        lista(Array(ramos.prefix(2)))
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    // Repartidas en todo el alto: la primera arriba con el
                    // título y la última abajo, alineada con la de la izquierda.
                    // Con uno o dos ramos (TAV, verano), ahí va entre qué notas puede quedar.
                    Group {
                        if ramos.count <= 2, let r = rango { rangoVista(r, .leading) }
                        else { lista(Array(ramos.dropFirst(2).prefix(4)), repartir: true) }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                }
            case .systemLarge, .systemExtraLarge:
                grande
            default:
                general
            }
        }
        .letraQueQuepa(familia)
        .widgetURL(URL(string: "cl.gradehub.app://inicio"))
    }

    // Por qué no hay promedio: entre semestres no hay ramos, y no es que falten notas.
    var sinPromedio: String {
        guard let r = entrada.resumen else { return "Abre GradeHub" }
        return r.ramos.isEmpty ? Pais.texto("Sin ramos por ahora") : "Sin notas todavía"
    }
    var detalleSinPromedio: String {
        guard let r = entrada.resumen else { return Pais.texto("Acá verás cómo vas en cada ramo.") }
        return r.ramos.isEmpty ? Pais.texto("Vuelve cuando agregues tus ramos.") : "Aparece con tu primera nota."
    }
    var sinNada: Bool { entrada.resumen?.promedio == nil && ramosConNota.isEmpty }
    // Con todo rendido el piso y el techo son la misma nota: no hay rango que decir.
    var rango: Resumen.Estadisticas.Rango? {
        entrada.resumen?.estadisticas?.rango.flatMap { $0.piso == $0.techo ? nil : $0 }
    }
    func rangoVista(_ r: Resumen.Estadisticas.Rango, _ lado: HorizontalAlignment) -> some View {
        VStack(alignment: lado, spacing: 1) {
            Text("PUEDE QUEDAR ENTRE").font(.caption2.weight(.semibold)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text(Nota.coma(r.piso)).foregroundStyle(Semaforo.color(r.nivelPiso, esquema))
                Text("y").font(.subheadline).foregroundStyle(.secondary)
                Text(Nota.coma(r.techo)).foregroundStyle(Semaforo.color(r.nivelTecho, esquema))
            }
            .font(.title3.weight(.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
            .privacySensitive()
        }
        .accessibilityElement(children: .combine)
    }
    var ramosConNota: [Resumen.Ramo] { (entrada.resumen?.ramos ?? []).filter { $0.promedio != nil } }

    // Promedio del mediano: etiqueta y número, sin los puntos del chico (los
    // ramos ya están al lado con su barra).
    @ViewBuilder
    var cabecera: some View {
        Text("PROMEDIO").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
        if let p = entrada.resumen?.promedio {
            Text(nota(p.oficial))
                .font(.system(size: 40, weight: .semibold, design: .rounded)).monospacedDigit()
                .foregroundStyle(Semaforo.color(p.nivel, esquema))
                .minimumScaleFactor(0.7).lineLimit(1)
                .padding(.top, -6)
                .privacySensitive()
        } else {
            Text(sinPromedio).font(.subheadline)
        }
    }

    func lista(_ ramos: [Resumen.Ramo], repartir: Bool = false, fuente: Font = .caption) -> some View {
        // Al repartir, el aire lo pone solo el Spacer: sumarle el del VStack
        // cortaba el widget grande arriba y abajo con seis ramos.
        VStack(alignment: .leading, spacing: repartir ? 0 : 7) {
            ForEach(Array(ramos.enumerated()), id: \.offset) { i, r in
                if repartir && i > 0 { Spacer(minLength: 5) }
                Link(destination: enlaceRamo(r.id)) {
                    VStack(alignment: .leading, spacing: 3) {
                        HStack(alignment: .firstTextBaseline) {
                            Text(r.nombre).font(fuente).lineLimit(1)
                            Spacer(minLength: 4)
                            Text(r.promedio.map(nota) ?? "—").font(fuente.weight(.semibold)).monospacedDigit()
                                .foregroundStyle(Semaforo.color(r.nivel, esquema))
                        }
                        BarraNota(valor: r.promedio ?? escala.min, escala: escala, color: Semaforo.color(r.nivel, esquema))
                    }
                }
                .privacySensitive()
            }
        }
    }

    // Chico: el número grande y, debajo, un punto por ramo en su color de
    // semáforo. Se lee de un vistazo cuántos van bien y cuántos no.
    var general: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("PROMEDIO").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
            Spacer(minLength: 0)
            if let p = entrada.resumen?.promedio {
                Text(nota(p.oficial))
                    .font(.system(size: 52, weight: .semibold, design: .rounded)).monospacedDigit()
                    .foregroundStyle(Semaforo.color(p.nivel, esquema))
                    .minimumScaleFactor(0.7).lineLimit(1)
                    .privacySensitive()
                HStack(spacing: 4) {
                    ForEach(Array(ramosConNota.prefix(8).enumerated()), id: \.offset) { _, r in
                        Capsule().fill(Semaforo.color(r.nivel, esquema)).frame(maxWidth: 14).frame(height: 6)
                    }
                }
                .accessibilityHidden(true)
                Text(conteo).font(.caption).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
                    .padding(.top, 2)
            } else {
                Text(sinPromedio).font(.subheadline)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    // Grande (iPhone y iPad): arriba el promedio y entre qué notas puede
    // terminar; al medio todos los ramos con su barra; abajo, el ramo que más
    // te pide. Una sola cifra grande: el resto acompaña.
    var grande: some View {
        let ramos = ramosConNota
        return LasQueQuepan(maximo: min(ramos.count, familia == .systemExtraLarge ? 10 : 7)) { n in grande(Array(ramos.prefix(n))) }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }

    func grande(_ ramos: [Resumen.Ramo]) -> some View {
        // Con pocos ramos el aire queda al final, no entre medio.
        let pocos = ramos.count <= 3
        return VStack(alignment: .leading, spacing: 9) {
            HStack(alignment: .bottom, spacing: 12) {
                VStack(alignment: .leading, spacing: 0) {
                    cabecera
                }
                Spacer(minLength: 8)
                if let r = rango { rangoVista(r, .trailing).padding(.bottom, 4) }
            }
            Divider()
            if pocos {
                VStack(alignment: .leading, spacing: 12) { lista(ramos, fuente: .subheadline) }
            } else {
                lista(ramos, repartir: true, fuente: .subheadline).frame(maxHeight: .infinity, alignment: .top)
            }
            if let x = entrada.resumen?.estadisticas?.exigente {
                Divider()
                exigente(x)
            } else {
                Text(conteo).font(.caption).foregroundStyle(.secondary).lineLimit(1)
            }
            if pocos { Spacer(minLength: 0) }
        }
    }

    // «Lo que más te exige»: el ramo que pide más en lo que le queda.
    func exigente(_ x: Resumen.Estadisticas.Exigente) -> some View {
        Link(destination: enlaceRamo(x.ramoId)) {
            HStack(spacing: 8) {
                RoundedRectangle(cornerRadius: 1.5).fill(Color(hexRamo: x.color)).frame(width: 3)
                VStack(alignment: .leading, spacing: 0) {
                    Text("Lo que más te exige").font(.caption).foregroundStyle(.secondary)
                    Text(x.ramo).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.8)
                }
                Spacer(minLength: 6)
                if let n = x.necesitas {
                    VStack(alignment: .trailing, spacing: 0) {
                        Text(Nota.coma(n)).font(.title3.weight(.bold)).monospacedDigit()
                        Text("en lo que queda").font(.caption2).foregroundStyle(.secondary)
                    }
                } else {
                    Text("Ya no alcanza").font(.caption.weight(.semibold)).foregroundStyle(Semaforo.color("bad", esquema))
                }
            }
            .fixedSize(horizontal: false, vertical: true)
            .privacySensitive()
        }
    }

    // Bloqueo: un medidor de la escala con el promedio al centro. El sistema
    // lo tiñe solo; el número es privado con el iPhone bloqueado.
    @ViewBuilder
    var circular: some View {
        if let p = entrada.resumen?.promedio {
            Gauge(value: escala.fraccion(p.oficial)) {
                Text("Prom.")
            } currentValueLabel: {
                Text(nota(p.oficial)).monospacedDigit().privacySensitive()
            }
            .gaugeStyle(.accessoryCircularCapacity)
            .widgetAccentable()
            .accessibilityLabel("Promedio \(nota(p.oficial))")
        } else {
            ZStack {
                AccessoryWidgetBackground()
                Image(systemName: "graduationcap").font(.title3)
            }
            .accessibilityLabel(sinPromedio)
        }
    }

    @ViewBuilder
    var rectangular: some View {
        if let p = entrada.resumen?.promedio {
            VStack(alignment: .leading, spacing: 1) {
                Text("Promedio").font(.caption).foregroundStyle(.secondary)
                Text(nota(p.oficial)).font(.system(.title2, design: .rounded).weight(.semibold)).monospacedDigit()
                    .widgetAccentable().privacySensitive()
                Text(conteo).font(.caption).lineLimit(1).minimumScaleFactor(0.8).privacySensitive()
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else {
            Text(sinPromedio).font(.subheadline)
        }
    }

    var conteo: String {
        let ramos = ramosConNota
        // Con todo rendido ya no hay nada en riesgo (el avance viene redondeado:
        // sin rango es que de verdad no queda nada).
        if entrada.resumen?.estadisticas?.avance == 100, rango == nil { return ramos.count == 1 ? Pais.texto("1 ramo con todo rendido") : Pais.texto("\(ramos.count) ramos con todo rendido") }
        // Como en Inicio: verde va aprobando; ámbar y rojo, en riesgo.
        let aprobados = ramos.filter { $0.nivel == "good" }.count
        let riesgo = ramos.filter { $0.nivel == "warn" || $0.nivel == "bad" }.count
        if riesgo == 0 { return aprobados == 1 ? Pais.texto("1 ramo aprobando") : Pais.texto("\(aprobados) ramos aprobando") }
        return "\(aprobados) aprobando · \(riesgo) en riesgo"
    }
}

// Barra de una nota en la escala de la cuenta, con una marca fina en la de aprobar.
struct BarraNota: View {
    let valor: Double
    var escala: Resumen.Escala = .comun
    let color: Color
    var body: some View {
        GeometryReader { g in
            let w = g.size.width, f = { (v: Double) in CGFloat(escala.fraccion(v)) * w }
            ZStack(alignment: .leading) {
                Capsule().fill(.quaternary)
                Capsule().fill(color).frame(width: max(4, f(valor)))
                Rectangle().fill(.secondary).frame(width: 1, height: 8).offset(x: f(escala.aprueba))
            }
        }
        .frame(height: 5)
        .accessibilityHidden(true)
    }
}

struct PromedioGeneralWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "promedio-general", provider: Proveedor()) { entrada in
            PromedioVista(entrada: entrada).containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Promedio general")
        .description("Tu promedio, cómo va cada ramo, entre qué notas puedes terminar y qué ramo te exige más.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: - Pendientes (#636)

enum Tareas {
    // Hoy y mañana salen de la agenda, mirada con la fecha de la entrada; el
    // resto (recorregir, sin nota, sin fecha) ya viene ordenado desde la app.
    // Lo que ya empezó pasa a «Falta la nota» sin abrir la app.
    static func lista(_ r: Resumen?, desde ahora: Date) -> [Resumen.Pendiente] {
        guard let r else { return [] }
        let item = { (tipo: String, e: Resumen.Evaluacion) in
            Resumen.Pendiente(tipo: tipo, ramoId: e.ramoId, ramo: e.ramo, sigla: e.sigla, color: e.color,
                              evaluacion: e.evaluacion, fecha: e.fecha, hora: e.hora)
        }
        let pronto = Fechas.porVenir(r, desde: ahora).filter { (Fechas.diasHasta($0.fecha, desde: ahora) ?? 9) <= 1 }.map { item("hoy", $0) }
        let pasadas = r.agenda.filter { Fechas.paso($0, ahora) }.map { item("sin-nota", $0) }
        let resto = r.pendientes ?? []
        return pronto + resto.filter { $0.tipo == "recorregir" } + pasadas + resto.filter { $0.tipo != "recorregir" }
    }
    // En el bloqueo «Recorregir hasta el vie 13 nov» perdía justo la fecha.
    static func corto(_ p: Resumen.Pendiente, desde ahora: Date) -> String {
        guard p.tipo == "recorregir", let f = p.fecha, (Fechas.diasHasta(f, desde: ahora) ?? -1) >= 0 else { return texto(p, desde: ahora) }
        return "Recorregir · \(Fechas.corta(f))"
    }
    static func texto(_ p: Resumen.Pendiente, desde ahora: Date) -> String {
        switch p.tipo {
        case "hoy": return Fechas.cuando(fecha: p.fecha ?? "", hora: p.hora, desde: ahora)
        case "recorregir":
            guard let f = p.fecha else { return "Mandar a recorregir" }
            return (Fechas.diasHasta(f, desde: ahora) ?? 0) < 0 ? "El plazo venció el \(Fechas.corta(f))" : "Recorregir hasta el \(Fechas.corta(f))"
        case "sin-nota": return "Falta la nota"
        default: return "Falta la fecha"
        }
    }
}

struct PendientesVista: View {
    @Environment(\.widgetFamily) var familia
    let entrada: Entrada

    var body: some View {
        let lista = Tareas.lista(entrada.resumen, desde: entrada.date)
        let vacio = entrada.resumen == nil ? "Abre GradeHub" : "Nada pendiente"
        Group {
            switch familia {
            case .accessoryInline:
                if let p = lista.first { Text("\(p.sigla ?? p.ramo) · \(Tareas.corto(p, desde: entrada.date))") } else { Text(vacio) }
            case .accessoryRectangular:
                if let p = lista.first {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(Tareas.corto(p, desde: entrada.date)).font(.headline).widgetAccentable().lineLimit(1).minimumScaleFactor(0.75)
                        Text(p.evaluacion).font(.subheadline).lineLimit(1)
                        Text(lista.count > 1 ? "\(p.sigla ?? p.ramo) · y \(lista.count - 1) más" : p.sigla ?? p.ramo)
                            .font(.caption).foregroundStyle(.secondary).lineLimit(1)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    Text(vacio).font(.subheadline)
                }
            case _ where lista.isEmpty:
                VacioVista(etiqueta: "PENDIENTES", titulo: vacio, detalle: entrada.resumen == nil ? "Acá verás lo que tienes que hacer." : nil)
            case .systemSmall:
                VStack(alignment: .leading, spacing: 2) {
                    Text("PENDIENTES").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
                    Spacer(minLength: 0)
                    if let p = lista.first {
                        HStack(alignment: .top, spacing: 8) {
                            Rectangle().fill(Color(hexRamo: p.color)).frame(width: 3)
                            VStack(alignment: .leading, spacing: 2) {
                                TituloEvaluacion(texto: p.evaluacion)
                                Text(p.sigla ?? p.ramo).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                                Text(Tareas.texto(p, desde: entrada.date)).font(.subheadline.weight(.semibold)).lineLimit(2)
                                    .minimumScaleFactor(0.8).padding(.top, 4)
                            }
                        }
                        .fixedSize(horizontal: false, vertical: true)
                        if lista.count > 1 { Text("y \(lista.count - 1) más").font(.caption).foregroundStyle(.secondary).padding(.top, 4) }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            default:
                // En el mediano caben tres filas y nada más, sin rótulo: cada
                // fila ya dice qué hay que hacer.
                let mediano = familia == .systemMedium
                let cuantos = mediano ? 3 : 6
                VStack(alignment: .leading, spacing: mediano ? 8 : 10) {
                    if !mediano {
                        Text("PENDIENTES").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
                    }
                    ForEach(Array(lista.prefix(cuantos).enumerated()), id: \.offset) { _, p in
                        Fila(ramoId: p.ramoId, color: p.color, titulo: p.evaluacion,
                             // Primero qué hacer: un ramo de nombre largo no lo tapa.
                             detalle: "\(Tareas.texto(p, desde: entrada.date)) · \(p.sigla ?? p.ramo)")
                    }
                    if !mediano && lista.count > cuantos {
                        Text("y \(lista.count - cuantos) más").font(.caption).foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .letraQueQuepa(familia)
        .widgetURL(lista.first.map { enlaceRamo($0.ramoId) } ?? URL(string: "cl.gradehub.app://agenda"))
    }
}

struct PendientesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pendientes", provider: Proveedor()) { entrada in
            PendientesVista(entrada: entrada).containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Pendientes")
        .description("Lo que tienes que hacer, lo más urgente primero.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: - Próxima clase (#641)

// La Smart Stack es cosa del widget (WidgetKit): va acá y no en Shared/Resumen.swift.
extension Clases {
    // Desde 15 minutos antes y hasta que termina, la clase es lo más útil de la
    // pantalla: la Smart Stack sube el widget sola. El resto del tiempo, nada.
    static let aviso: TimeInterval = 15 * 60
    static func relevancia(_ r: Resumen?, _ ahora: Date) -> TimelineEntryRelevance {
        guard !vencido(r, ahora), let o = vigentes(r, desde: ahora).first,
              o.inicio.timeIntervalSince(ahora) <= aviso else { return TimelineEntryRelevance(score: 0) }
        return TimelineEntryRelevance(score: 100, duration: o.fin.timeIntervalSince(ahora))
    }
}

// Una entrada en cada inicio, cada fin y cada medianoche de Chile: "Mañana" pasa
// a "Hoy" y "Hoy" a "Ahora" sin abrir la app. La última es el fin del horizonte.
struct ProveedorClases: TimelineProvider {
    func placeholder(in context: Context) -> Entrada { Entrada(date: .now, resumen: nil) }
    func getSnapshot(in context: Context, completion: @escaping (Entrada) -> Void) {
        completion(Entrada(date: .now, resumen: Muestra.resumen(context)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entrada>) -> Void) {
        let resumen = Almacen.leer(), ahora = Date()
        guard let fin = Clases.horizonte(resumen), fin > ahora else {
            // Sin horario o ya vencido: nada cambia hasta que la app guarde otro resumen.
            completion(Timeline(entries: [Entrada(date: ahora, resumen: resumen)], policy: .never))
            return
        }
        // También 15 minutos antes de cada una: ahí sube en la Smart Stack.
        var cambios = Clases.todas(resumen).flatMap { [$0.inicio.addingTimeInterval(-Clases.aviso), $0.inicio, $0.fin] }
        var noche = Clases.cal.startOfDay(for: ahora)
        while let sigue = Clases.cal.date(byAdding: .day, value: 1, to: noche), sigue <= fin {
            cambios.append(sigue)
            noche = sigue
        }
        let fechas = Array(Set(cambios.filter { $0 > ahora && $0 <= fin } + [fin])).sorted()
        completion(Timeline(entries: ([ahora] + fechas).map { Entrada(date: $0, resumen: resumen, relevance: Clases.relevancia(resumen, $0)) },
                            policy: .after(fin)))
    }
}

// 0.5 s: qué clase, a qué hora y en qué sala. Sin notas ni semáforo: no hay
// nada que aprobar acá. El color del ramo va en su línea lateral, como en Inicio.
struct ProximaClaseVista: View {
    @Environment(\.widgetFamily) var familia
    let entrada: Entrada

    var body: some View {
        let ahora = entrada.date
        let vigentes = Clases.vencido(entrada.resumen, ahora) ? [] : Clases.vigentes(entrada.resumen, desde: ahora)
        Group {
            switch familia {
            case .accessoryInline:
                if let o = vigentes.first {
                    Text([o.clase.sigla ?? o.clase.ramo, Clases.hora(o, ahora), o.clase.sala].compactMap { $0 }.joined(separator: " · "))
                        .privacySensitive()
                } else { Text(corto) }
            case .accessoryCircular:
                circular(vigentes.first)
            case .accessoryRectangular:
                if let o = vigentes.first {
                    VStack(alignment: .leading, spacing: 1) {
                        Text("\(Clases.cuando(o, ahora)) · \(Clases.hora(o, ahora))")
                            .font(.headline).monospacedDigit().widgetAccentable().lineLimit(1).minimumScaleFactor(0.8)
                        Text(o.clase.ramo).font(.subheadline).lineLimit(1).privacySensitive()
                        if let lugar = Clases.lugar(o.clase) {
                            Text(lugar).font(.caption).foregroundStyle(.secondary).lineLimit(1).privacySensitive()
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    Text(corto).font(.subheadline)
                }
            case .systemMedium:
                if let o = vigentes.first {
                    HStack(alignment: .top, spacing: 16) {
                        tarjeta(o).frame(maxWidth: .infinity, alignment: .leading)
                        despues(Array(vigentes.dropFirst().prefix(3)), compacta: true).frame(maxWidth: .infinity, alignment: .leading)
                    }
                } else { vacio }
            // Grande (iPhone y iPad): la que toca y, abajo, las que siguen.
            case .systemLarge, .systemExtraLarge:
                if let o = vigentes.first {
                    VStack(alignment: .leading, spacing: 12) {
                        tarjeta(o).fixedSize(horizontal: false, vertical: true)
                        Divider()
                        despues(Array(vigentes.dropFirst().prefix(5)))
                    }
                } else { vacio }
            default:
                if let o = vigentes.first { tarjeta(o) } else { vacio }
            }
        }
        .letraQueQuepa(familia)
        .widgetURL(vigentes.first.map { Clases.enlace($0.clase) } ?? URL(string: "cl.gradehub.app://inicio"))
    }

    // Por qué no hay clase que mostrar. Sin resumen, sin horario o sin datos recientes.
    // Que falten datos de esta semana va al final: con el semestre cerrado, sin
    // ramos o sin horario, abrir la app no cambia nada y pedirlo cansa.
    var motivo: (titulo: String, detalle: String?) {
        guard let r = entrada.resumen else { return ("Abre GradeHub", "Acá verás tus clases.") }
        if r.clasesTerminadas == true { return ("Se terminaron las clases", "Tu horario vuelve con el próximo semestre.") }
        if r.ramos.isEmpty { return ("Sin clases por ahora", Pais.texto("Vuelven cuando agregues tus ramos.")) }
        if r.conHorario == false { return ("Sin horario todavía", Pais.texto("Agrégalo en la ficha de cada ramo.")) }
        if Clases.vencido(r, entrada.date) { return ("Abre GradeHub", "Tu horario lleva más de una semana sin actualizarse.") }
        if r.sinHorario { return ("Sin horario todavía", Pais.texto("Agrégalo en la ficha de cada ramo.")) }
        return ("Sin clases por venir", nil)
    }
    var corto: String { motivo.titulo }

    func tarjeta(_ o: Clases.Ocurrencia) -> some View {
        let ahora = entrada.date, c = o.clase
        return VStack(alignment: .leading, spacing: 2) {
            Text(Clases.cuando(o, ahora).uppercased()).font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
            Spacer(minLength: 0)
            HStack(alignment: .top, spacing: 8) {
                Rectangle().fill(Color(hexRamo: Clases.color(c, entrada.resumen))).frame(width: 3)
                VStack(alignment: .leading, spacing: 2) {
                    // Primero qué clase; después la hora, que es lo que se viene a mirar.
                    Text(c.ramo).font(.headline).lineLimit(2).minimumScaleFactor(0.7).privacySensitive()
                    Text("\(c.inicio)–\(c.fin)").font(.headline).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
                        .padding(.top, 4)
                    if let lugar = Clases.lugar(c) {
                        Text(lugar).font(.caption).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
                            .privacySensitive()
                    }
                }
            }
            .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    // Las que siguen. Cada fila abre su ramo.
    func despues(_ lista: [Clases.Ocurrencia], compacta: Bool = false) -> some View {
        let ahora = entrada.date
        return VStack(alignment: .leading, spacing: 0) {
            LasQueQuepan(maximo: lista.count) { n in
                VStack(alignment: .leading, spacing: compacta ? 5 : 10) {
                    Text("DESPUÉS").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
                    if lista.isEmpty {
                        Text("Nada más por ahora").font(.subheadline).foregroundStyle(.secondary)
                    }
                    ForEach(Array(lista.prefix(n).enumerated()), id: \.offset) { _, o in
                        Link(destination: Clases.enlace(o.clase)) {
                            HStack(spacing: 8) {
                                RoundedRectangle(cornerRadius: 1.5).fill(Color(hexRamo: Clases.color(o.clase, entrada.resumen))).frame(width: 3)
                                VStack(alignment: .leading, spacing: 0) {
                                    Text(o.clase.ramo).font((compacta ? Font.footnote : .subheadline).weight(.semibold)).lineLimit(1).minimumScaleFactor(0.85)
                                        .privacySensitive()
                                    Text("\(Clases.cuando(o, ahora)) · \(o.clase.inicio)\(o.clase.sala.flatMap { $0.isEmpty ? nil : " · \($0)" } ?? "")")
                                        .font(compacta ? .caption2 : .caption).monospacedDigit().foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
                                        .privacySensitive()
                                }
                                Spacer(minLength: 0)
                            }
                            .fixedSize(horizontal: false, vertical: true)
                        }
                    }
                }
            }
            Spacer(minLength: 0)
        }
    }

    // Bloqueo, circular: la hora de inicio y la sigla. En clase, un anillo que el
    // sistema llena solo hasta el fin (no gasta recargas) y la hora de término.
    func circular(_ o: Clases.Ocurrencia?) -> some View {
        let ahora = entrada.date
        return ZStack {
            AccessoryWidgetBackground()
            if let o {
                if Clases.enCurso(o, ahora) {
                    ProgressView(timerInterval: o.inicio...o.fin, countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }
                        .progressViewStyle(.circular).widgetAccentable()
                }
                VStack(spacing: 0) {
                    Text(Clases.enCurso(o, ahora) ? o.clase.fin : o.clase.inicio)
                        .font(.system(.headline, design: .rounded)).monospacedDigit().minimumScaleFactor(0.6)
                    Text(o.clase.sigla ?? "clase").font(.system(size: 11, weight: .medium))
                        .lineLimit(1).minimumScaleFactor(0.6).privacySensitive()
                }
                .padding(6)
            } else {
                Image(systemName: "calendar").font(.title3)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(o.map { Clases.enCurso($0, ahora) ? "En clase de \($0.clase.ramo) hasta las \($0.clase.fin)" : "\($0.clase.ramo) a las \($0.clase.inicio)" } ?? corto)
    }

    var vacio: some View { VacioVista(etiqueta: "PRÓXIMA CLASE", titulo: motivo.titulo, detalle: motivo.detalle) }
}

struct ProximaClaseWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "proxima-clase", provider: ProveedorClases()) { entrada in
            ProximaClaseVista(entrada: entrada).containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Próxima clase")
        .description("Qué clase te toca, a qué hora y en qué sala.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: - Hoy (la frase de Inicio)

// Una entrada por cada frase que mandó la app y una al vencer: cambia de día, o
// al terminar una clase, sin abrir nada.
struct ProveedorHoy: TimelineProvider {
    func placeholder(in context: Context) -> Entrada { Entrada(date: .now, resumen: nil) }
    func getSnapshot(in context: Context, completion: @escaping (Entrada) -> Void) {
        completion(Entrada(date: .now, resumen: Muestra.resumen(context)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entrada>) -> Void) {
        let resumen = Almacen.leer(), ahora = Date()
        // Después de la última no cambia nada hasta que la app guarde otro resumen.
        completion(Timeline(entries: ([ahora] + FraseHoy.cambios(resumen, desde: ahora)).map { Entrada(date: $0, resumen: resumen) },
                            policy: .never))
    }
}

// 0.5 s: una frase, la misma que saluda en Inicio. Sin íconos, colores ni
// semáforo: lo que importa hoy ya viene dicho en palabras.
struct HoyVista: View {
    @Environment(\.widgetFamily) var familia
    let entrada: Entrada

    var body: some View {
        let frase = FraseHoy.actual(entrada.resumen, entrada.date)
        Group {
            switch familia {
            case .accessoryRectangular:
                if let f = frase, let titulo = f.titulo {
                    // El detalle entero si cabe; si no, su primera parte: cortado con
                    // puntos perdía justo la nota.
                    let corto = f.detalle.map(FraseHoy.primeraParte)
                    ViewThatFits(in: .vertical) {
                        bloqueo(titulo, f.detalle).fixedSize(horizontal: false, vertical: true)
                        bloqueo(titulo, corto).fixedSize(horizontal: false, vertical: true)
                        bloqueo(titulo, corto, lineas: 2)
                    }
                    .privacySensitive(personal(f))
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    Text(motivo.titulo).font(.subheadline)
                }
            default:
                if let f = frase, let titulo = f.titulo { tarjeta(titulo, f) }
                else { VacioVista(etiqueta: "HOY", titulo: motivo.titulo, detalle: motivo.detalle) }
            }
        }
        .letraQueQuepa(familia)
        .widgetURL(URL(string: frase?.enlace ?? "cl.gradehub.app://inicio"))
    }

    // Un feriado o cuánto queda de vacaciones no es de nadie; el resto habla de
    // sus ramos y sus notas, y se oculta con el iPhone bloqueado.
    func personal(_ f: Resumen.Hoy.Frase) -> Bool { f.tipo != "feriado" && f.tipo != "vuelta" }

    // La frase abajo, como el resto de los widgets. Si no cabe entera, primero
    // baja la letra y después se va el detalle.
    func tarjeta(_ titulo: String, _ f: Resumen.Hoy.Frase) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("HOY").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
            Spacer(minLength: 0)
            ViewThatFits(in: .vertical) {
                if familia != .systemSmall { texto(titulo, f.detalle, .title3) }
                texto(titulo, f.detalle, .headline)
                texto(titulo, f.detalle, .subheadline)
                texto(titulo, f.detalle, .footnote)
                texto(titulo, nil, .headline)
                texto(titulo, nil, .footnote)
                // Un ramo de nombre larguísimo: se corta el nombre, no los márgenes.
                Text(FraseHoy.sinCortes(titulo)).font(.footnote.weight(.semibold)).lineLimit(5)
            }
            .privacySensitive(personal(f))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    func bloqueo(_ titulo: String, _ detalle: String?, lineas: Int? = nil) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(FraseHoy.sinCortes(titulo)).font(.headline).widgetAccentable().lineLimit(lineas).minimumScaleFactor(0.8)
            if let detalle {
                Text(FraseHoy.sinCortes(detalle)).font(.caption).foregroundStyle(.secondary).lineLimit(lineas == nil ? nil : 1)
            }
        }
        .monospacedDigit()
    }

    func texto(_ titulo: String, _ detalle: String?, _ fuente: Font) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(FraseHoy.sinCortes(titulo)).font(fuente.weight(.semibold)).fixedSize(horizontal: false, vertical: true)
            if let detalle {
                Text(FraseHoy.sinCortes(detalle)).font(familia == .systemSmall ? .caption : .subheadline).foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .monospacedDigit()
    }

    var motivo: (titulo: String, detalle: String?) {
        guard let r = entrada.resumen else { return ("Abre GradeHub", "Acá verás lo que importa cada día.") }
        if FraseHoy.vencido(r, entrada.date) { return ("Abre GradeHub", "Para ver qué hay de nuevo.") }
        if r.ramos.isEmpty { return (Pais.texto("Sin ramos por ahora"), "Vuelve cuando agregues los tuyos.") }
        return ("Nada para hoy", "Con fechas y notas, acá verás qué viene.")
    }
}

struct HoyWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "hoy", provider: ProveedorHoy()) { entrada in
            HoyVista(entrada: entrada).containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Hoy")
        .description("Lo que importa hoy: una prueba, tu próxima clase o cómo vas.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

// MARK: - Actividad en Vivo de una evaluación (#645)

// Te acompaña las 6 horas previas y las 2 de la prueba. Nada de esto necesita
// que la app esté abierta ni un servidor: la cuenta regresiva y el riel de fases
// los anima el sistema solo (cada tramo es un ProgressView con su intervalo), y
// a la hora de inicio el sistema la marca "stale" y se dibuja "Suerte" con los
// botones de "¿cómo te fue?". Los botones no se exigen: la Actividad muestra,
// no pide. Sin notas: solo qué evaluación es, dónde, cuándo y la sensación.

enum Hora {
    // 24 horas siempre, como se usa en Chile, aunque el iPhone esté en 12 horas.
    static let formato: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "H:mm"
        return f
    }()
    static func de(_ d: Date) -> String { formato.string(from: d) }
}

func lugarYHora(_ a: ActividadPruebaAtributos, _ e: ActividadPruebaAtributos.ContentState) -> String {
    let horas = "\(Hora.de(e.inicio))–\(Hora.de(e.fin))"
    return Clases.textoSala(a.sala).map { "\($0) · \(horas)" } ?? horas
}

struct CuentaRegresiva: View {
    let hasta: Date
    var body: some View {
        Text(timerInterval: Date.now...max(hasta, Date.now), countsDown: true, showsHours: true)
            .monospacedDigit()
            .multilineTextAlignment(.trailing)
    }
}

// Las fases que acompañan la cuenta regresiva, iguales a los avisos de la app.
struct Fase: Identifiable {
    let id: String, icono: String, desde: Date, hasta: Date
    static let horasAntes: Double = 6
    static func de(_ e: ActividadPruebaAtributos.ContentState) -> [Fase] {
        let m = { (min: Double) in e.inicio.addingTimeInterval(-min * 60) }
        return [
            // Igual que los avisos (Lucas, 15-11): sin «repaso» ni «agua».
            Fase(id: "Estudia", icono: "book", desde: m(horasAntes * 60), hasta: m(15)),
            Fase(id: "Sala", icono: "figure.walk", desde: m(15), hasta: e.inicio),
            Fase(id: "Prueba", icono: "pencil", desde: e.inicio, hasta: e.fin),
        ]
    }
}

// Un tramo por fase, de igual ancho: cada uno se llena solo durante su tiempo.
// Neutro, como el riel de avance de Inicio: el color del ramo vive en su línea.
struct RielFases: View {
    let estado: ActividadPruebaAtributos.ContentState
    var conEtiquetas = true
    var body: some View {
        HStack(alignment: .top, spacing: 4) {
            ForEach(Fase.de(estado)) { f in
                VStack(alignment: .leading, spacing: 4) {
                    ProgressView(timerInterval: f.desde...f.hasta, countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }
                        .progressViewStyle(.linear).tint(.primary)
                    if conEtiquetas {
                        Label(f.id, systemImage: f.icono).labelStyle(.titleAndIcon)
                            .font(.caption2.weight(.medium)).foregroundStyle(.secondary)
                            .lineLimit(1).minimumScaleFactor(0.8)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Estudia, camina a la sala a las \(Hora.de(Fase.de(estado)[1].desde)) y prueba a las \(Hora.de(estado.inicio))")
    }
}

// "¿Cómo te fue?": cinco botones que se pueden tocar sin abrir la app. No se exigen.
struct BotonesSensacion: View {
    let clave: String
    var body: some View {
        HStack(spacing: 6) {
            ForEach(1...5, id: \.self) { v in
                Button(intent: ResponderSensacion(clave: clave, valor: v)) {
                    Text(Sensacion.texto(v)).font(.caption.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.75)
                        .frame(maxWidth: .infinity, minHeight: 36)
                        .background(.primary.opacity(0.12), in: Capsule())
                }
                .buttonStyle(.plain)
            }
        }
    }
}

// 0.5 s: una cuenta regresiva grande sobre un riel que se llena.
// Quién: alguien camino a la sala, nervioso, que mira el bloqueo un segundo.
// Qué debe sentir: calma y foco. Una sola cosa grande; el resto susurra.
struct PruebaBloqueoVista: View {
    let contexto: ActivityViewContext<ActividadPruebaAtributos>

    var body: some View {
        let a = contexto.attributes, e = contexto.state
        let enCurso = contexto.isStale || Date() >= e.inicio
        let lugar = [a.ramo, Clases.textoSala(a.sala)].compactMap { $0 }.joined(separator: " · ")
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 10) {
                // El color del ramo vive en su línea lateral, como en la app.
                RoundedRectangle(cornerRadius: 1.5).fill(Color(hexRamo: a.color)).frame(width: 3)
                VStack(alignment: .leading, spacing: 1) {
                    Text(a.evaluacion).font(.headline).lineLimit(1)
                    Text(lugar)
                        .font(.subheadline).monospacedDigit().foregroundStyle(.secondary).lineLimit(1)
                }
                Spacer(minLength: 8)
                if let s = e.sensacion {
                    Text(Sensacion.texto(s)).font(.title2.weight(.bold)).lineLimit(1).minimumScaleFactor(0.7)
                } else if enCurso {
                    VStack(alignment: .trailing, spacing: 0) {
                        Text("Suerte").font(.title2.weight(.bold))
                        Text("Termina \(Hora.de(e.fin))").font(.caption).monospacedDigit().foregroundStyle(.secondary)
                    }
                } else {
                    Text(Hora.de(e.inicio)).font(.title3.weight(.semibold)).monospacedDigit().foregroundStyle(.secondary)
                }
            }
            .fixedSize(horizontal: false, vertical: true)
            if e.sensacion != nil {
                Text("Toca para ver cuánto necesitas en lo que queda.").font(.footnote).foregroundStyle(.secondary)
            } else if enCurso {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Al salir, ¿cómo te fue?").font(.footnote).foregroundStyle(.secondary)
                    BotonesSensacion(clave: a.clave)
                }
            } else {
                // En el bloqueo iOS lo escribe en palabras ("3 horas y 19 minutos",
                // "24 minutos") y lo actualiza solo; un reloj con segundos sale "24:--".
                Text(e.inicio, style: .timer)
                    .font(.system(.title, weight: .bold)).monospacedDigit()
                    .lineLimit(1).minimumScaleFactor(0.6)
                RielFases(estado: e)
            }
        }
        .padding(.horizontal, 16).padding(.vertical, 14)
    }
}

struct ActividadPruebaWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: ActividadPruebaAtributos.self) { contexto in
            PruebaBloqueoVista(contexto: contexto)
                .widgetURL(URL(string: "cl.gradehub.app://\(contexto.state.sensacion != nil ? "simular" : "ramo")/\(contexto.attributes.ramoId)"))
        } dynamicIsland: { contexto in
            let a = contexto.attributes, e = contexto.state
            let color = Color(hexRamo: a.color)
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(a.evaluacion).font(.headline).lineLimit(1)
                        Text(a.ramo).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                    }
                    .padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    if let s = e.sensacion { Text(Sensacion.texto(s)).font(.headline) }
                    else if contexto.isStale { Text("Suerte").font(.headline) }
                    else { CuentaRegresiva(hasta: e.inicio).font(.title3.weight(.semibold)).frame(maxWidth: 90, alignment: .trailing) }
                }
                DynamicIslandExpandedRegion(.bottom) {
                    if e.sensacion != nil {
                        EmptyView()
                    } else if contexto.isStale {
                        BotonesSensacion(clave: a.clave)
                    } else {
                        RielFases(estado: e, conEtiquetas: false)
                    }
                }
            } compactLeading: {
                Circle().fill(color).frame(width: 10, height: 10).padding(.leading, 2)
            } compactTrailing: {
                if contexto.isStale { Text("Suerte").font(.caption2.weight(.semibold)) }
                // Con horas el reloj es "3:19:58": 46 pt lo cortaba en "03:1…".
                else { CuentaRegresiva(hasta: e.inicio).font(.caption2.weight(.semibold)).minimumScaleFactor(0.7).frame(width: 60) }
            } minimal: {
                Circle().fill(color).frame(width: 10, height: 10)
            }
            .keylineTint(color)
            .widgetURL(URL(string: "cl.gradehub.app://ramo/\(a.ramoId)"))
        }
    }
}

// MARK: - Hoy en la u (Amigos)

// Quién de tus amigos está hoy en la u: libres ahora (anillo del color de la
// app), en clases (anillo gris) y los que llegan más tarde (sin anillo). Es el
// mismo código de la pestaña Amigos. Solo horas: nunca notas ni ramos.
struct EntradaAmigos: TimelineEntry {
    let date: Date
    let datos: AmigosHoy?
    var relevance: TimelineEntryRelevance? = nil
}

struct ProveedorAmigos: TimelineProvider {
    func placeholder(in context: Context) -> EntradaAmigos { EntradaAmigos(date: .now, datos: nil) }
    func getSnapshot(in context: Context, completion: @escaping (EntradaAmigos) -> Void) {
        completion(EntradaAmigos(date: .now, datos: AlmacenAmigos.leer() ?? (context.isPreview ? Self.muestra : nil)))
    }
    // Una entrada en cada inicio y fin de clase de las próximas 24 horas: así
    // «libre» pasa a «en clases» sin abrir la app. Sube en la Smart Stack
    // cuando hay amigos libres.
    func getTimeline(in context: Context, completion: @escaping (Timeline<EntradaAmigos>) -> Void) {
        let datos = AlmacenAmigos.leer(), ahora = Date()
        let fechas = [ahora] + EnLaU.cambios(datos, desde: ahora)
        let entradas = fechas.map { d -> EntradaAmigos in
            let libres = EnLaU.hoy(datos, d).filter { if case .libre = $0.estado { return true }; return false }.count
            return EntradaAmigos(date: d, datos: datos, relevance: TimelineEntryRelevance(score: Float(min(libres, 5))))
        }
        completion(Timeline(entries: entradas, policy: fechas.count > 1 ? .after(fechas.last!) : .never))
    }
    // Solo para la galería de widgets: amigos de ejemplo, nunca reales.
    static let muestra: AmigosHoy? = {
        let f = Clases.dia.string(from: .now)
        func b(_ h1: Int, _ h2: Int) -> AmigosHoy.Bloque {
            let i = Clases.cal.date(bySettingHour: h1, minute: 0, second: 0, of: .now) ?? .now
            let fin = Clases.cal.date(bySettingHour: h2, minute: 10, second: 0, of: .now) ?? .now
            return AmigosHoy.Bloque(fecha: f, inicioAt: Clases.instante.string(from: i), finAt: Clases.instante.string(from: fin), sala: "B12")
        }
        let h = Clases.cal.component(.hour, from: .now)
        return AmigosHoy(version: 1, actualizado: "", fechaHoy: f, total: 4, amigos: [
            AmigosHoy.Amigo(id: "m1", nombre: "Sofía", inicial: "S", bloques: [b(h - 2, h - 1), b(h + 1, h + 2)]),
            AmigosHoy.Amigo(id: "m2", nombre: "Tomás", inicial: "T", bloques: [b(h - 1, h + 1)]),
            AmigosHoy.Amigo(id: "m3", nombre: "Isi", inicial: "I", bloques: [b(h - 3, h - 2), b(h + 2, h + 3)]),
            AmigosHoy.Amigo(id: "m4", nombre: "Matías", inicial: "M", bloques: [b(h + 2, h + 4)]),
        ])
    }()
}

// El acento de GradeHub (--primary), en claro y oscuro.
struct AcentoApp {
    static func color(_ esquema: ColorScheme) -> Color { Color(hexRamo: esquema == .dark ? "#2dd4bf" : "#0d7a6b") }
}

// Inicial en un círculo, con el anillo que dice qué hace. El anillo se dibuja
// con aire (como las historias de Instagram) para que no se pegue a la letra.
struct AvatarAmigo: View {
    @Environment(\.colorScheme) var esquema
    @Environment(\.widgetRenderingMode) var modo
    let persona: EnLaU.Persona
    var tamano: CGFloat = 34

    var body: some View {
        let anillo: Color? = {
            switch persona.estado {
            case .libre: return AcentoApp.color(esquema)
            case .enClase: return .secondary.opacity(0.55)
            case .llega: return nil
            }
        }()
        ZStack {
            Circle().fill(Color.primary.opacity(modo == .fullColor ? 0.07 : 0.15))
            Text(persona.inicial)
                .font(.system(size: tamano * 0.5, weight: .semibold, design: .rounded))
                .foregroundStyle(persona.orden == 2 ? .secondary : .primary)
        }
        .frame(width: tamano, height: tamano)
        .padding(3)
        .overlay {
            if let anillo {
                Circle().strokeBorder(anillo, lineWidth: 2).widgetAccentable(persona.orden == 0)
            }
        }
        .privacySensitive()
    }
}

// Avatares superpuestos, como «y 3 más» en Instagram. Cada uno con su borde
// del fondo para que se separen.
struct PilaAvatares: View {
    let personas: [EnLaU.Persona]
    var tamano: CGFloat = 30
    var body: some View {
        HStack(spacing: -tamano * 0.32) {
            ForEach(personas.prefix(4)) { p in
                AvatarAmigo(persona: p, tamano: tamano)
                    .background(Circle().fill(.background))
            }
        }
    }
}

struct HoyEnLaUVista: View {
    @Environment(\.widgetFamily) var familia
    @Environment(\.colorScheme) var esquema
    let entrada: EntradaAmigos

    var personas: [EnLaU.Persona] { EnLaU.vencido(entrada.datos, entrada.date) ? [] : EnLaU.hoy(entrada.datos, entrada.date) }
    var libres: [EnLaU.Persona] { personas.filter { $0.orden == 0 } }
    var enClases: [EnLaU.Persona] { personas.filter { $0.orden == 1 } }

    // El titular dice lo más útil primero: cuántos están libres para juntarse.
    var titular: String {
        if !libres.isEmpty { return libres.count == 1 ? "1 libre ahora" : "\(libres.count) libres ahora" }
        if !enClases.isEmpty { return enClases.count == 1 ? "1 en clases" : "\(enClases.count) en clases" }
        if let p = personas.first, case .llega(let d) = p.estado { return "Llegan desde las \(EnLaU.hora.string(from: d))" }
        return vacio.titulo
    }
    // Sin nadie que mostrar: no se afirma «Nadie en la u» si no hay datos de hoy.
    var vacio: (titulo: String, detalle: String) {
        guard let d = entrada.datos else { return ("Abre GradeHub", "Entra a Amigos para verlos acá.") }
        if d.clasesTerminadas == true { return ("Se terminaron las clases", "Vuelve con el próximo semestre.") }
        if d.total == 0 { return ("Agrega amigos", "Acá verás quién está en la u.") }
        if EnLaU.vencido(d, entrada.date) { return ("Abre GradeHub", "Para ver quién está hoy en la u.") }
        return ("Nadie en la u", "Ninguno tiene más clases hoy.")
    }
    var bajada: String {
        if !libres.isEmpty { return EnLaU.nombres(libres) }
        if !enClases.isEmpty { return EnLaU.nombres(enClases) }
        if !personas.isEmpty { return EnLaU.nombres(personas) }
        return vacio.detalle
    }

    var body: some View {
        Group {
            switch familia {
            case .accessoryInline:
                Label(libres.isEmpty ? titular : "\(titular) en la u", systemImage: "person.2.fill")
            case .accessoryCircular:
                ZStack {
                    AccessoryWidgetBackground()
                    if personas.isEmpty {
                        Image(systemName: "person.2.fill").font(.title3)
                    } else {
                        VStack(spacing: 0) {
                            Text("\(libres.count)").font(.system(.title2, design: .rounded).weight(.semibold)).monospacedDigit()
                            Text(libres.count == 1 ? "libre" : "libres").font(.system(size: 10, weight: .medium))
                        }
                    }
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(titular). \(bajada)")
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Text(titular).font(.headline).widgetAccentable().lineLimit(1).minimumScaleFactor(0.75)
                    Text(bajada).font(.subheadline).lineLimit(2).privacySensitive()
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            // Sin nadie que listar, el mensaje ocupa todo el widget: la lista repetía lo mismo.
            case .systemMedium where !personas.isEmpty:
                HStack(alignment: .top, spacing: 14) {
                    resumen.frame(width: 118, alignment: .leading)
                    lista(Array(personas.prefix(3)))
                }
            case .systemLarge where !personas.isEmpty:
                // El resumen a su alto justo y la lista justo debajo: con pocos
                // amigos el aire queda al final, no entre el titular y la lista.
                VStack(alignment: .leading, spacing: 12) {
                    resumen.fixedSize(horizontal: false, vertical: true)
                    Divider()
                    LasQueQuepan(maximo: min(personas.count, 6)) { n in lista(Array(personas.prefix(n))) }
                }
            default:
                if personas.isEmpty { VacioVista(etiqueta: "HOY EN LA U", titulo: titular, detalle: bajada) } else { resumen }
            }
        }
        .letraQueQuepa(familia)
        .widgetURL(URL(string: "cl.gradehub.app://amigos"))
    }

    // Arriba a la izquierda, como los demás widgets: la etiqueta, el titular
    // grande y quiénes. Los avatares van entre medio, que es lo que se reconoce.
    var resumen: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("HOY EN LA U").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
            Spacer(minLength: 0)
            if !personas.isEmpty { PilaAvatares(personas: libres.isEmpty ? personas : libres) }
            Text(titular)
                // En el mediano la columna es angosta: un paso menos para que no parta en tres líneas.
                .font(familia == .systemMedium ? .headline : .title3.weight(.semibold)).monospacedDigit()
                .foregroundStyle(libres.isEmpty ? Color.primary : AcentoApp.color(esquema))
                .lineLimit(2).minimumScaleFactor(0.75)
            Text(bajada).font(.caption).foregroundStyle(.secondary).lineLimit(2).privacySensitive()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    // Cada fila abre la ficha de ese amigo.
    func lista(_ lista: [EnLaU.Persona]) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            ForEach(lista) { p in
                Link(destination: EnLaU.enlace(p)) {
                    // Filas de 32 pt: nombre y una sola línea de estado, como una lista de iOS compacta.
                    HStack(spacing: 9) {
                        AvatarAmigo(persona: p, tamano: 24)
                        VStack(alignment: .leading, spacing: 0) {
                            Text(p.nombre).font(.footnote.weight(.semibold)).lineLimit(1)
                            Text(EnLaU.linea(p)).font(.caption2).monospacedDigit().foregroundStyle(.secondary)
                                .lineLimit(1).minimumScaleFactor(0.85)
                        }
                        Spacer(minLength: 0)
                    }
                    .privacySensitive()
                }
                .accessibilityLabel("\(p.nombre): \(EnLaU.linea(p))")
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct HoyEnLaUWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "hoy-en-la-u", provider: ProveedorAmigos()) { entrada in
            HoyEnLaUVista(entrada: entrada).containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Hoy en la u")
        .description("Cuáles de tus amigos están libres en la u ahora y quién está en clases.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

@available(iOS 18.0, *)
struct CalculadoraNotasControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "cl.gradehub.app.control.calculadora") {
            ControlWidgetButton(action: AbrirCalculadoraNotasIntent(target: .calculadora)) {
                Label("Calculadora de notas", systemImage: "graduationcap.fill")
            }
        }
        .displayName("Calculadora de notas")
        .description("Abre la calculadora de notas de GradeHub.")
    }
}

@main
struct GradeHubWidgets: WidgetBundle {
    var body: some Widget {
        HoyWidget()
        ProximaEvaluacionWidget()
        PromedioGeneralWidget()
        PendientesWidget()
        ProximaClaseWidget()
        ActividadPruebaWidget()
        HoyEnLaUWidget()
        if #available(iOS 18.0, *) {
            CalculadoraNotasControl()
        }
    }
}
