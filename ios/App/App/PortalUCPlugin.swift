import Capacitor
import UIKit
import WebKit

// Mi UC dentro de la app (15-12-2026). Ver PortalUCPolitica.swift.
//
// Abre la página oficial de la UC en un navegador aparte, con datos que no se
// guardan en disco: al cerrar, la sesión UC desaparece. No hay canal de la
// página hacia la app (ningún message handler): la app solo lee cuando la
// persona toca «Traer a GradeHub», o recibe el PDF que ella misma descarga.
@objc(GradeHubPortalUCPlugin)
public class GradeHubPortalUCPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GradeHubPortalUCPlugin"
    public let jsName = "GradeHubPortalUC"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "abrir", returnType: CAPPluginReturnPromise),
    ]

    private weak var abierto: PortalUCViewController?

    @objc func abrir(_ call: CAPPluginCall) {
        let clave = call.getString("destino") ?? ""
        guard let destino = PortalUCPolitica.destino(clave) else {
            call.reject("Destino inválido"); return
        }
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let vc = self.bridge?.viewController else { call.reject("Sin pantalla"); return }
            if self.abierto != nil { call.reject("Ya está abierto"); return }
            let portal = PortalUCViewController(destino: destino, todo: clave == "todo") { resultado in
                call.resolve(resultado)
            }
            self.abierto = portal
            let nav = UINavigationController(rootViewController: portal)
            nav.modalPresentationStyle = .pageSheet
            // Solo se cierra con «Cerrar» o al traer algo: así la promesa
            // siempre termina.
            nav.isModalInPresentation = true
            vc.present(nav, animated: true)
        }
    }
}

final class PortalUCViewController: UIViewController, WKNavigationDelegate, WKDownloadDelegate {
    private let destino: URL
    private var alTerminar: (([String: Any]) -> Void)?
    private let almacen = WKWebsiteDataStore.nonPersistent()
    private var webView: WKWebView!
    private let traer = UIButton(type: .system)
    private let aviso = UILabel()
    private let lugar = UILabel()
    private let cargando = UIActivityIndicatorView(style: .large)
    private var archivoDescarga: URL?
    // «Traer todo»: Carga Académica y después Avance Curricular, con un login.
    private let todo: Bool
    private var cargaTodo: String?
    private var cargaLista = false
    private var intentosCarga = 0
    private var vueltasCarga = 0
    private var vueltasAvance = 0

    init(destino: URL, todo: Bool = false, alTerminar: @escaping ([String: Any]) -> Void) {
        self.destino = destino
        self.todo = todo
        self.alTerminar = alTerminar
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("no se usa") }

    override func viewDidLoad() {
        super.viewDidLoad()
        // Bajo el pie (área segura inferior) se ve el mismo fondo del pie.
        view.backgroundColor = .secondarySystemBackground
        let config = WKWebViewConfiguration()
        config.websiteDataStore = almacen
        config.allowsInlineMediaPlayback = false
        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.allowsLinkPreview = false
        webView.translatesAutoresizingMaskIntoConstraints = false

        navigationItem.leftBarButtonItem = UIBarButtonItem(title: "Cerrar", style: .plain, target: self, action: #selector(cerrar))
        // La dirección siempre a la vista: la persona ve que está en la UC.
        lugar.font = UIFont.preferredFont(forTextStyle: .subheadline)
        lugar.adjustsFontForContentSizeCategory = true
        lugar.textAlignment = .center
        lugar.accessibilityTraits = .header
        navigationItem.titleView = lugar

        aviso.font = UIFont.preferredFont(forTextStyle: .footnote)
        aviso.adjustsFontForContentSizeCategory = true
        aviso.textColor = .secondaryLabel
        aviso.numberOfLines = 0
        aviso.textAlignment = .center
        aviso.text = "Tu clave la recibe la UC. GradeHub no lee la página de inicio de sesión."

        var estilo = UIButton.Configuration.filled()
        estilo.title = todo ? "Traer lo que encontramos" : "Traer esta página a GradeHub"
        estilo.cornerStyle = .large
        estilo.buttonSize = .large
        traer.configuration = estilo
        traer.isEnabled = false
        traer.addTarget(self, action: #selector(tocarTraer), for: .touchUpInside)

        let pie = UIStackView(arrangedSubviews: [aviso, traer])
        pie.axis = .vertical
        pie.spacing = 8
        pie.isLayoutMarginsRelativeArrangement = true
        pie.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 10, leading: 16, bottom: 10, trailing: 16)
        pie.translatesAutoresizingMaskIntoConstraints = false
        pie.backgroundColor = .secondarySystemBackground

        // La UC puede tardar unos segundos: sin esto la hoja se ve en blanco.
        cargando.hidesWhenStopped = true
        cargando.accessibilityLabel = "Cargando la página de la UC"
        cargando.translatesAutoresizingMaskIntoConstraints = false

        view.addSubview(webView)
        view.addSubview(pie)
        view.addSubview(cargando)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: pie.topAnchor),
            pie.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            pie.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            pie.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            traer.heightAnchor.constraint(greaterThanOrEqualToConstant: 44),
            cargando.centerXAnchor.constraint(equalTo: webView.centerXAnchor),
            cargando.centerYAnchor.constraint(equalTo: webView.centerYAnchor),
        ])
        actualizarLugar()
        webView.load(URLRequest(url: destino))
    }

    private func actualizarLugar() {
        let host = webView?.url?.host ?? destino.host ?? ""
        lugar.text = "🔒 " + host
        // La barra no vuelve a medir el título sola: sin esto, al pasar de
        // mi.uc.cl a sso.uc.cl la dirección queda cortada («sso.u…»).
        lugar.sizeToFit()
        navigationController?.navigationBar.setNeedsLayout()
        lugar.accessibilityLabel = "Página de la UC: " + host
        if webView?.isLoading == true { cargando.startAnimating() } else { cargando.stopAnimating() }
        traer.isEnabled = !webView.isLoading && PortalUCPolitica.lecturaPermitida(webView.url)
    }

    // ─── Navegación: solo páginas de la UC ──────────────────────────────────
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let principal = action.targetFrame?.isMainFrame ?? true
        let ok = principal ? PortalUCPolitica.navegacionPermitida(action.request.url)
                           : PortalUCPolitica.subMarcoPermitido(action.request.url)
        if !ok {
            if principal { aviso.text = "Esa página no es de la UC, así que no se abre acá." }
            decisionHandler(.cancel); return
        }
        // Un enlace que abriría otra ventana se abre en esta misma.
        if action.targetFrame == nil { webView.load(action.request); decisionHandler(.cancel); return }
        decisionHandler(action.shouldPerformDownload ? .download : .allow)
    }

    func webView(_ webView: WKWebView, decidePolicyFor respuesta: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        // El PDF de la ficha se descarga y vuelve a la app, si viene de la UC.
        let pdf = respuesta.response.mimeType?.lowercased() == "application/pdf"
        if pdf && respuesta.isForMainFrame && PortalUCPolitica.lecturaPermitida(respuesta.response.url) {
            decisionHandler(.download); return
        }
        decisionHandler(respuesta.canShowMIMEType ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) { actualizarLugar() }
    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) { actualizarLugar() }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        actualizarLugar()
        // Seguimiento Curricular puede abrir en otra página (su inicio): se va
        // directo al Avance, donde está la ficha (a lo más dos veces).
        if webView.url?.host?.lowercased() == "seguimientocurricular.uc.cl", !PortalUCPolitica.esAvance(webView.url), vueltasAvance < 2 {
            vueltasAvance += 1
            webView.load(URLRequest(url: PortalUCPolitica.avanceURL))
            return
        }
        if todo {
            if PortalUCPolitica.esCargaAcademica(webView.url) && !cargaLista { leerCargaTodo() }
            // Después del login el portal puede dejarte en su inicio: se vuelve
            // a la Carga Académica (a lo más dos veces).
            else if !cargaLista, webView.url?.host?.lowercased() == "portal.uc.cl", vueltasCarga < 2 {
                vueltasCarga += 1
                webView.load(URLRequest(url: destino))
            }
            if PortalUCPolitica.esAvance(webView.url) { traerFicha() }
            return
        }
        if PortalUCPolitica.esCargaAcademica(webView.url) { traerPagina(automatico: true) }
        if PortalUCPolitica.esAvance(webView.url) { traerFicha() }
    }

    // ─── Traer todo ─────────────────────────────────────────────────────────
    // Lee la Carga Académica (si trae ramos) y sigue sola al Avance Curricular.
    private func leerCargaTodo() {
        let url = webView.url
        guard PortalUCPolitica.esCargaAcademica(url), !cargaLista else { return }
        aviso.text = "Leyendo tus ramos de este semestre…"
        webView.evaluateJavaScript(PortalUCPolitica.scriptLectura, in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, !self.cargaLista, self.webView.url == url else { return }
            var texto: String?
            if case .success(let valor) = resultado, let dic = valor as? [String: Any] { texto = dic["texto"] as? String }
            if let t = texto, PortalUCPolitica.pareceCargaAcademica(t) {
                self.cargaTodo = PortalUCPolitica.recortarTexto(t).0
                self.irAlAvance()
            } else if self.intentosCarga < PortalUCPolitica.intentosCarga {
                // Liferay puede pintar la tabla un poco después.
                self.intentosCarga += 1
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in self?.leerCargaTodo() }
            } else {
                self.irAlAvance()
            }
        }
    }
    private func irAlAvance() {
        cargaLista = true
        aviso.text = "Ahora tus semestres pasados…"
        webView.load(URLRequest(url: PortalUCPolitica.avanceURL))
    }
    // Junta lo traído: la ficha (y el seguimiento, si está) más la carga.
    private func terminarTodo(ficha: String?, url: URL?) {
        let fin: (String?) -> Void = { [weak self] seguimiento in
            guard let self = self else { return }
            var r: [String: Any] = ["tipo": "todo", "lugar": PortalUCPolitica.rutaVisible(url)]
            if let c = self.cargaTodo { r["carga"] = c }
            if let f = ficha { r["ficha"] = PortalUCPolitica.recortarTexto(f).0 }
            if let s = seguimiento { r["seguimiento"] = PortalUCPolitica.recortarTexto(s).0 }
            if r["carga"] == nil && r["ficha"] == nil && r["seguimiento"] == nil {
                self.aviso.text = "Todavía no encontramos tus ramos. Entra con tu cuenta UC y espera un momento."
                self.traer.isEnabled = PortalUCPolitica.lecturaPermitida(self.webView.url)
                return
            }
            self.terminar(r)
        }
        guard ficha != nil, PortalUCPolitica.esAvance(webView.url) else { fin(nil); return }
        aviso.text = "Leyendo tu avance curricular…"
        webView.callAsyncJavaScript(PortalUCPolitica.scriptSeguimiento, arguments: [:], in: nil, in: .defaultClient) { resultado in
            if case .success(let valor) = resultado, let t = valor as? String { fin(t) } else { fin(nil) }
        }
    }

    // Avance Curricular: «Consultar» y la pestaña de la ficha, solos.
    private var consultas = 0
    // Si «Consultar» recarga la página, la lectura anterior termina con error
    // después de que empezó la nueva: solo cuenta la última.
    private var lecturaFicha = 0
    private func traerFicha() {
        let url = webView.url
        guard PortalUCPolitica.lecturaPermitida(url) else { return }
        lecturaFicha += 1
        let esta = lecturaFicha
        let consultar = consultas < PortalUCPolitica.consultasMax
        if consultar { consultas += 1 }
        aviso.text = "Buscando tu Ficha Académica…"
        webView.callAsyncJavaScript(PortalUCPolitica.scriptAvance, arguments: ["consultar": consultar],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, esta == self.lecturaFicha, self.alTerminar != nil else { return }
            guard case .success(let valor) = resultado, let dic = valor as? [String: Any] else {
                self.actualizarLugar(); return
            }
            switch dic["estado"] as? String {
            case "ficha":
                guard self.webView.url == url, let texto = dic["texto"] as? String else { return }
                if self.todo { self.terminarTodo(ficha: texto, url: url); return }
                let (recortado, cortado) = PortalUCPolitica.recortarTexto(texto)
                self.terminar(["tipo": "texto", "texto": recortado, "recortado": cortado,
                               "titulo": "Ficha Académica Acumulada", "lugar": PortalUCPolitica.rutaVisible(url)])
            case "elegir-programa":
                self.aviso.text = "Elige tu programa, toca «Consultar» y abre «Ficha Académica Acumulada»."
            case "consultando":
                // «Consultar» recargó la página: didFinish vuelve a llamar.
                break
            default:
                self.aviso.text = "Abre «Ficha Académica Acumulada» y toca «Traer esta página», o descarga el PDF."
            }
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { actualizarLugar() }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        actualizarLugar()
        if (error as NSError).code != NSURLErrorCancelled { aviso.text = "No pudimos abrir la página de la UC. Revisa tu conexión." }
    }

    // ─── PDF descargado ─────────────────────────────────────────────────────
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let esperado = response.expectedContentLength
        guard PortalUCPolitica.lecturaPermitida(response.url),
              esperado <= Int64(PortalUCPolitica.pdfBytesMax) else {
            aviso.text = "Ese archivo no se puede traer."; completionHandler(nil); return
        }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".pdf")
        archivoDescarga = url
        completionHandler(url)
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let url = archivoDescarga else { return }
        defer { try? FileManager.default.removeItem(at: url); archivoDescarga = nil }
        guard let datos = try? Data(contentsOf: url), PortalUCPolitica.esPdf(datos) else {
            aviso.text = "Eso no era un PDF que podamos leer."; return
        }
        terminar(["tipo": "pdf", "base64": datos.base64EncodedString(), "lugar": PortalUCPolitica.rutaVisible(webView.url)])
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        if let url = archivoDescarga { try? FileManager.default.removeItem(at: url) }
        archivoDescarga = nil
        aviso.text = "No pudimos descargar ese archivo."
    }

    // ─── Leer la página que la persona tiene abierta ────────────────────────
    @objc private func tocarTraer() {
        guard todo else { traerPagina(automatico: false); return }
        // Traer todo: en el Avance se intenta la ficha; si no sale, se trae lo
        // que ya se leyó (la carga), o la página abierta como ficha pegada.
        if PortalUCPolitica.esAvance(webView.url) {
            traerFichaOTerminar()
        } else if PortalUCPolitica.esCargaAcademica(webView.url) && !cargaLista {
            intentosCarga = PortalUCPolitica.intentosCarga
            leerCargaTodo()
        } else {
            terminarTodo(ficha: nil, url: webView.url)
        }
    }
    private func traerFichaOTerminar() {
        let url = webView.url
        traer.isEnabled = false
        webView.callAsyncJavaScript(PortalUCPolitica.scriptAvance, arguments: ["consultar": false],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil else { return }
            if case .success(let valor) = resultado, let dic = valor as? [String: Any],
               dic["estado"] as? String == "ficha", let texto = dic["texto"] as? String, self.webView.url == url {
                self.terminarTodo(ficha: texto, url: url)
            } else {
                self.terminarTodo(ficha: nil, url: url)
            }
        }
    }

    private func traerPagina(automatico: Bool) {
        let url = webView.url
        guard PortalUCPolitica.lecturaPermitida(url) else { actualizarLugar(); return }
        traer.isEnabled = false
        webView.evaluateJavaScript(PortalUCPolitica.scriptLectura, in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self else { return }
            // Si la página cambió mientras se leía, no se usa.
            guard self.webView.url == url, case .success(let valor) = resultado,
                  let dic = valor as? [String: Any], let texto = dic["texto"] as? String,
                  !texto.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
                  !automatico || PortalUCPolitica.pareceCargaAcademica(texto) else {
                // Sola, sin siglas (otro semestre vacío, página a medio cargar):
                // no se dice nada y la persona puede elegir.
                if automatico { self.actualizarLugar(); return }
                self.aviso.text = "No encontramos texto en esta página. Abre la sección con tus ramos e inténtalo de nuevo."
                self.actualizarLugar(); return
            }
            let (recortado, cortado) = PortalUCPolitica.recortarTexto(texto)
            self.terminar(["tipo": "texto", "texto": recortado, "recortado": cortado,
                           "titulo": PortalUCPolitica.tituloValido(dic["titulo"] as? String ?? ""),
                           "lugar": PortalUCPolitica.rutaVisible(url)])
        }
    }

    @objc private func cerrar() { terminar(["cancelado": true]) }

    private func terminar(_ resultado: [String: Any]) {
        guard let fin = alTerminar else { return }
        alTerminar = nil
        webView.stopLoading()
        webView.navigationDelegate = nil
        // La sesión UC no sobrevive: se borra todo lo que guardó la página.
        almacen.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) {}
        dismiss(animated: true) { fin(resultado) }
    }
}
