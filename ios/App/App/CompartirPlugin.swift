import Capacitor
import Photos
import UIKit

// Compartir y guardar la imagen del Wrapped desde la app (14-12-2026).
// Dentro de la app (WKWebView) `navigator.share` con archivos no abre la hoja
// de compartir y un enlace `download` no hace nada: no hay a dónde descargar.
// La web entrega el PNG ya dibujado (base64) y acá se usa la hoja de iOS o se
// guarda directo en Fotos. Solo añadir a Fotos: nunca se lee la fototeca.
@objc(GradeHubCompartirPlugin)
public class GradeHubCompartirPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GradeHubCompartirPlugin"
    public let jsName = "GradeHubCompartir"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "compartirImagen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "guardarImagen", returnType: CAPPluginReturnPromise),
    ]

    // Una historia de 1080×1920 en PNG pesa menos de 2 MB; más es un error.
    static let maximoBytes = 12_000_000

    private func imagen(_ call: CAPPluginCall) -> (Data, UIImage)? {
        guard var base64 = call.getString("base64") else { return nil }
        if let coma = base64.firstIndex(of: ","), base64.hasPrefix("data:") {
            base64 = String(base64[base64.index(after: coma)...])
        }
        guard base64.utf8.count <= Self.maximoBytes,
              let datos = Data(base64Encoded: base64),
              let img = UIImage(data: datos) else { return nil }
        return (datos, img)
    }

    @objc func compartirImagen(_ call: CAPPluginCall) {
        guard let (datos, _) = imagen(call) else { call.reject("Imagen inválida"); return }
        // Como archivo con nombre: así Instagram, WhatsApp y «Guardar imagen»
        // la reciben como PNG y no como texto.
        let nombre = (call.getString("nombre") ?? "mi-semestre-gradehub.png")
            .replacingOccurrences(of: "/", with: "-")
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(nombre)
        do { try datos.write(to: url, options: .atomic) } catch { call.reject("No se pudo preparar la imagen"); return }
        DispatchQueue.main.async { [weak self] in
            guard let vc = self?.bridge?.viewController else { call.reject("Sin pantalla"); return }
            let hoja = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            // En iPad la hoja es un globo: necesita de dónde salir.
            if let pop = hoja.popoverPresentationController {
                pop.sourceView = vc.view
                pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.maxY - 80, width: 1, height: 1)
                pop.permittedArrowDirections = .down
            }
            hoja.completionWithItemsHandler = { tipo, completado, _, error in
                try? FileManager.default.removeItem(at: url)
                if let error = error { call.reject(error.localizedDescription); return }
                call.resolve(["completado": completado, "destino": tipo?.rawValue ?? ""])
            }
            vc.present(hoja, animated: true)
        }
    }

    @objc func guardarImagen(_ call: CAPPluginCall) {
        guard let (datos, _) = imagen(call) else { call.reject("Imagen inválida"); return }
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { estado in
            guard estado == .authorized || estado == .limited else {
                call.resolve(["guardada": false, "permiso": false])
                return
            }
            PHPhotoLibrary.shared().performChanges({
                PHAssetCreationRequest.forAsset().addResource(with: .photo, data: datos, options: nil)
            }) { ok, _ in
                call.resolve(["guardada": ok, "permiso": true])
            }
        }
    }
}
