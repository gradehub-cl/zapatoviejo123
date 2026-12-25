import Capacitor
import StoreKit
import UIKit

// La tarjeta de reseña del sistema (HIG Ratings and reviews). El momento y el
// tope propio los decide src/app/resena-tienda.js. iOS muestra la tarjeta a lo
// más 3 veces en 365 días, puede no mostrarla y nunca dice qué pasó: por eso la
// respuesta no promete nada. En TestFlight no sale; en Xcode sale siempre.
@objc(GradeHubResenaPlugin)
public class GradeHubResenaPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GradeHubResenaPlugin"
    public let jsName = "GradeHubResena"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "pedir", returnType: CAPPluginReturnPromise),
    ]

    @objc func pedir(_ call: CAPPluginCall) {
        Task { @MainActor [weak self] in
            guard let escena = self?.bridge?.viewController?.view.window?.windowScene,
                  escena.activationState == .foregroundActive else {
                call.reject("Sin pantalla")
                return
            }
            if #available(iOS 16.0, *) {
                AppStore.requestReview(in: escena)
            } else {
                SKStoreReviewController.requestReview(in: escena)
            }
            call.resolve()
        }
    }
}
