import SwiftUI
import WidgetKit

// Reemplazos SOLO para capturar fuera de WidgetKit. Al vivir en el mismo módulo
// tapan a los de SwiftUI/WidgetKit sin tocar el código de los widgets.
// La hora está fija para que dos capturas (antes/después) se puedan comparar.
let ahoraFija = ISO8601DateFormatter().date(from: "2026-11-11T10:30:00-03:00")!   // miércoles

struct Link<C: View>: View {
    let c: C
    init(destination: URL, @ViewBuilder content: () -> C) { c = content() }
    var body: some View { c }
}

struct AccessoryWidgetBackground: View {
    var body: some View { Circle().fill(.white.opacity(0.16)) }
}

// Aproximación: anillo de la pantalla de bloqueo, o barra si el alto es bajo.
struct ProgressView<L: View, V: View>: View {
    let f: Double
    init(timerInterval r: ClosedRange<Date>, countsDown: Bool, @ViewBuilder label: () -> L, @ViewBuilder currentValueLabel: () -> V) {
        f = min(max(ahoraFija.timeIntervalSince(r.lowerBound) / r.upperBound.timeIntervalSince(r.lowerBound), 0), 1)
    }
    var body: some View {
        ZStack {
            Circle().stroke(.white.opacity(0.25), lineWidth: 5)
            Circle().trim(from: 0, to: f).stroke(.white, style: StrokeStyle(lineWidth: 5, lineCap: .round)).rotationEffect(.degrees(-90))
        }.padding(2.5)
    }
}
