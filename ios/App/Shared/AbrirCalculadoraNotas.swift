import AppIntents
import Foundation
#if GRADEHUB_APP
import Capacitor
import UIKit
#endif

@available(iOS 18.0, *)
enum DestinoCalculadoraNotas: String, AppEnum {
    case calculadora

    static let typeDisplayRepresentation = TypeDisplayRepresentation(name: "Calculadora de notas")
    static let caseDisplayRepresentations: [Self: DisplayRepresentation] = [
        .calculadora: "Calculadora de notas"
    ]
}

@available(iOS 18.0, *)
struct AbrirCalculadoraNotasIntent: OpenIntent {
    static let title: LocalizedStringResource = "Abrir calculadora de notas"
    static let authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Destino")
    var target: DestinoCalculadoraNotas

    init() {}
    init(target: DestinoCalculadoraNotas) { self.target = target }

    @MainActor
    func perform() async throws -> some IntentResult {
        // OpenIntent ejecuta la acción en la app. El proxy de Capacitor permite
        // recoger este destino incluso si el WebView aún no escucha eventos.
        #if GRADEHUB_APP
        let url = URL(string: "cl.gradehub.app://calculadora")!
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url)
        #endif
        return .result()
    }
}
