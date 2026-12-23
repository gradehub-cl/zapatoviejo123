import Capacitor
import UIKit
import WebKit

// Mi UC dentro de la app (15-12-2026). Ver PortalUCPolitica.swift.
//
// Abre la página oficial de la UC en un navegador aparte, con datos que no se
// guardan en disco: al cerrar, la sesión UC desaparece. No hay canal de la
// página hacia la app (ningún message handler): la app solo lee cuando la
// persona toca «Traer a GradeHub», o recibe el PDF que ella misma descarga.
//
// «Traer todo» (16-12-2026, decisión de Lucas): la persona puede escribir su
// usuario y clave UC en la app. La clave vive solo en memoria mientras dura
// la hoja, se escribe únicamente en el formulario de https://sso.uc.cl y se
// borra al cerrar. Nunca sale del teléfono hacia GradeHub ni queda guardada.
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
            let portal = PortalUCViewController(destino: destino, todo: clave == "todo", soloTomas: clave == "tomas") { resultado in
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

final class PortalUCViewController: UIViewController, WKNavigationDelegate, WKDownloadDelegate, UITextFieldDelegate {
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
    // Solo las fechas de toma: se leen apenas se entra al portal.
    private let soloTomas: Bool
    private var tomasTodo: String?
    private var cargaTodo: String?
    private var canvasTodo: String?
    private var cargaLista = false
    private var intentosCarga = 0
    private var vueltasCarga = 0
    private var vueltasAvance = 0
    private var reiniciosAvance = 0
    // Con usuario y clave: solo en memoria, y se borran en `terminar`.
    private var usuario: String?
    private var clave: String?
    private var intentosLogin = 0
    private let formulario = UIScrollView()
    private let campoUsuario = UITextField()
    private let campoClave = UITextField()
    private let errorLogin = UILabel()
    private let velo = UIView()
    private let veloTexto = UILabel()
    private var vigia = 0
    // Los tres pasos a la vista mientras la app trabaja sola (Lucas, 19-12-2026:
    // «siguió pensando sin avisarme qué estaba pasando»).
    private static let nombresPasos = ["Entrar a la UC", "Tus ramos de este semestre", "Tus semestres pasados"]
    private var filasPasos: [(UIImageView, UIActivityIndicatorView, UILabel)] = []
    // Por dónde pasó, sin datos de la persona: nombres de estado y rutas de la
    // UC. Vuelve con el resultado para poder decir qué paso falló.
    private var pasos: [String] = []
    private func anotar(_ paso: String) { if pasos.count < 40 { pasos.append(paso) } }
    private func pintarPasos(_ actual: Int) {
        for (i, fila) in filasPasos.enumerated() {
            let (icono, rueda, nombre) = fila
            let hecho = i < actual, ahora = i == actual
            icono.image = UIImage(systemName: hecho ? "checkmark.circle.fill" : "circle")
            icono.isHidden = ahora
            if ahora { rueda.startAnimating() } else { rueda.stopAnimating() }
            nombre.textColor = hecho || ahora ? .label : .secondaryLabel
            nombre.accessibilityValue = hecho ? "listo" : (ahora ? "en curso" : "pendiente")
        }
    }

    init(destino: URL, todo: Bool = false, soloTomas: Bool = false, alTerminar: @escaping ([String: Any]) -> Void) {
        self.destino = destino
        self.todo = todo
        self.soloTomas = soloTomas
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
        aviso.text = todo ? "Tu clave va de tu teléfono a la UC. GradeHub no la guarda."
                          : "Tu clave la recibe la UC. GradeHub no lee la página de inicio de sesión."

        var estilo = UIButton.Configuration.filled()
        estilo.title = todo ? "Traer lo que encontramos" : (soloTomas ? "Traer mis tomas" : "Traer esta página a GradeHub")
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
        if todo { armarFormulario() } else { webView.load(URLRequest(url: destino)) }
    }

    // ─── Con usuario y clave UC ─────────────────────────────────────────────
    private func texto(_ t: String, _ estilo: UIFont.TextStyle, negrita: Bool = false) -> UILabel {
        let l = UILabel()
        l.text = t
        let base = UIFont.preferredFont(forTextStyle: estilo)
        l.font = negrita ? UIFontMetrics(forTextStyle: estilo).scaledFont(for: .systemFont(ofSize: base.pointSize, weight: .bold)) : base
        l.adjustsFontForContentSizeCategory = true
        l.numberOfLines = 0
        return l
    }
    private func campo(_ c: UITextField, _ nombre: String) {
        c.placeholder = nombre
        c.accessibilityLabel = nombre
        c.borderStyle = .roundedRect
        c.font = UIFont.preferredFont(forTextStyle: .body)
        c.adjustsFontForContentSizeCategory = true
        c.autocapitalizationType = .none
        c.autocorrectionType = .no
        c.spellCheckingType = .no
        c.delegate = self
        c.heightAnchor.constraint(greaterThanOrEqualToConstant: 44).isActive = true
    }
    private func armarFormulario() {
        formulario.backgroundColor = .systemBackground
        formulario.keyboardDismissMode = .interactive
        formulario.translatesAutoresizingMaskIntoConstraints = false

        let titulo = texto("Entra con tu cuenta UC", .title2, negrita: true)
        titulo.accessibilityTraits = .header
        let explica = texto("Traemos tus ramos, tu horario y tus semestres pasados, sin que hagas nada más.", .body)
        let promesa = texto("Tu clave va directo de tu teléfono a la UC (sso.uc.cl). No pasa por GradeHub y no se guarda: se borra al terminar.", .footnote)
        promesa.textColor = .secondaryLabel
        campo(campoUsuario, "Usuario UC (sin @uc.cl)")
        campoUsuario.textContentType = .username
        campoUsuario.keyboardType = .emailAddress
        campoUsuario.returnKeyType = .next
        campo(campoClave, "Clave UC")
        campoClave.textContentType = .password
        campoClave.isSecureTextEntry = true
        campoClave.returnKeyType = .go
        errorLogin.font = UIFont.preferredFont(forTextStyle: .footnote)
        errorLogin.adjustsFontForContentSizeCategory = true
        errorLogin.numberOfLines = 0
        errorLogin.isHidden = true

        var principal = UIButton.Configuration.filled()
        principal.title = "Traer todo"
        principal.cornerStyle = .large
        principal.buttonSize = .large
        let entrar = UIButton(configuration: principal)
        entrar.addTarget(self, action: #selector(entrarConClave), for: .touchUpInside)
        var secundario = UIButton.Configuration.plain()
        secundario.title = "Prefiero entrar en la página de la UC"
        let otra = UIButton(configuration: secundario)
        otra.addTarget(self, action: #selector(entrarEnLaPagina), for: .touchUpInside)
        entrar.heightAnchor.constraint(greaterThanOrEqualToConstant: 44).isActive = true
        otra.heightAnchor.constraint(greaterThanOrEqualToConstant: 44).isActive = true

        let pila = UIStackView(arrangedSubviews: [titulo, explica, campoUsuario, campoClave, errorLogin, entrar, otra, promesa])
        pila.axis = .vertical
        pila.spacing = 12
        pila.setCustomSpacing(20, after: explica)
        pila.isLayoutMarginsRelativeArrangement = true
        pila.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 24, leading: 20, bottom: 24, trailing: 20)
        pila.translatesAutoresizingMaskIntoConstraints = false
        formulario.addSubview(pila)

        // Mientras la app recorre las páginas sola, la página queda tapada.
        velo.backgroundColor = .systemBackground
        velo.isHidden = true
        velo.translatesAutoresizingMaskIntoConstraints = false
        let encabezado = texto("Trayendo tus datos desde la UC", .title3, negrita: true)
        encabezado.accessibilityTraits = .header
        let centro = UIStackView(arrangedSubviews: [encabezado])
        centro.axis = .vertical
        centro.spacing = 14
        centro.setCustomSpacing(20, after: encabezado)
        for nombre in PortalUCViewController.nombresPasos {
            let icono = UIImageView()
            icono.tintColor = .label
            icono.contentMode = .scaleAspectFit
            let rueda = UIActivityIndicatorView(style: .medium)
            rueda.hidesWhenStopped = true
            let marca = UIView()
            marca.translatesAutoresizingMaskIntoConstraints = false
            for v in [icono, rueda] as [UIView] {
                v.translatesAutoresizingMaskIntoConstraints = false
                marca.addSubview(v)
                v.centerXAnchor.constraint(equalTo: marca.centerXAnchor).isActive = true
                v.centerYAnchor.constraint(equalTo: marca.centerYAnchor).isActive = true
            }
            NSLayoutConstraint.activate([
                marca.widthAnchor.constraint(equalToConstant: 28), marca.heightAnchor.constraint(greaterThanOrEqualToConstant: 28),
                icono.widthAnchor.constraint(equalToConstant: 24), icono.heightAnchor.constraint(equalToConstant: 24),
            ])
            let etiqueta = texto(nombre, .body)
            let fila = UIStackView(arrangedSubviews: [marca, etiqueta])
            fila.spacing = 12
            fila.alignment = .center
            fila.isAccessibilityElement = true
            fila.accessibilityLabel = nombre
            centro.addArrangedSubview(fila)
            filasPasos.append((icono, rueda, etiqueta))
        }
        veloTexto.font = UIFont.preferredFont(forTextStyle: .footnote)
        veloTexto.adjustsFontForContentSizeCategory = true
        veloTexto.textColor = .secondaryLabel
        veloTexto.numberOfLines = 0
        let calma = texto("Puede tardar cerca de un minuto. No cierres esta ventana: al terminar te mostramos lo que encontramos.", .footnote)
        calma.textColor = .secondaryLabel
        centro.setCustomSpacing(20, after: centro.arrangedSubviews.last!)
        centro.addArrangedSubview(veloTexto)
        centro.addArrangedSubview(calma)
        pintarPasos(0)
        centro.translatesAutoresizingMaskIntoConstraints = false
        velo.addSubview(centro)

        view.addSubview(velo)
        view.addSubview(formulario)
        NSLayoutConstraint.activate([
            velo.topAnchor.constraint(equalTo: webView.topAnchor),
            // Tapa también el pie: «Traer lo que encontramos» no se ofrece
            // mientras la app sigue trabajando sola.
            velo.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            velo.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            velo.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            centro.centerYAnchor.constraint(equalTo: velo.centerYAnchor),
            centro.leadingAnchor.constraint(equalTo: velo.leadingAnchor, constant: 32),
            centro.trailingAnchor.constraint(equalTo: velo.trailingAnchor, constant: -32),
            formulario.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            formulario.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            formulario.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            formulario.bottomAnchor.constraint(equalTo: view.keyboardLayoutGuide.topAnchor),
            pila.topAnchor.constraint(equalTo: formulario.contentLayoutGuide.topAnchor),
            pila.bottomAnchor.constraint(equalTo: formulario.contentLayoutGuide.bottomAnchor),
            pila.leadingAnchor.constraint(equalTo: formulario.contentLayoutGuide.leadingAnchor),
            pila.trailingAnchor.constraint(equalTo: formulario.contentLayoutGuide.trailingAnchor),
            pila.widthAnchor.constraint(equalTo: formulario.frameLayoutGuide.widthAnchor),
        ])
        lugar.text = "Mi UC"
        lugar.sizeToFit()
    }
    func textFieldShouldReturn(_ textField: UITextField) -> Bool {
        if textField === campoUsuario { campoClave.becomeFirstResponder() } else { entrarConClave() }
        return true
    }
    private func errorEnFormulario(_ t: String) {
        errorLogin.text = "⚠︎ " + t
        errorLogin.isHidden = false
        formulario.isHidden = false
        velo.isHidden = true
        UIAccessibility.post(notification: .announcement, argument: t)
    }
    @objc private func entrarConClave() {
        let u = PortalUCPolitica.usuarioUC(campoUsuario.text ?? "")
        let c = campoClave.text ?? ""
        guard !u.isEmpty, !c.isEmpty else { errorEnFormulario("Escribe tu usuario UC y tu clave."); return }
        usuario = u
        clave = c
        intentosLogin = 0
        // La clave no queda escrita en la pantalla.
        campoClave.text = nil
        errorLogin.isHidden = true
        view.endEditing(true)
        formulario.isHidden = true
        velo.isHidden = false
        pasos = []
        progreso("Entrando a la UC…", paso: 0)
        webView.load(URLRequest(url: destino))
    }
    @objc private func entrarEnLaPagina() {
        borrarCredenciales()
        view.endEditing(true)
        formulario.isHidden = true
        velo.isHidden = true
        actualizarLugar()
        webView.load(URLRequest(url: destino))
    }
    private func borrarCredenciales() {
        usuario = nil
        clave = nil
        campoClave.text = nil
    }
    // Lo que la app va haciendo sola. Si pasa un minuto sin avanzar, se
    // muestra la página para que la persona siga a mano.
    private func progreso(_ t: String, paso: Int? = nil) {
        if let p = paso { pintarPasos(p) }
        aviso.text = t
        veloTexto.text = t
        vigia += 1
        let esta = vigia
        guard !velo.isHidden else { return }
        UIAccessibility.post(notification: .announcement, argument: t)
        DispatchQueue.main.asyncAfter(deadline: .now() + 60) { [weak self] in
            guard let self = self, self.alTerminar != nil, esta == self.vigia, !self.velo.isHidden else { return }
            self.anotar("vigia")
            self.revelar("Está tardando más de lo normal. Puedes seguir acá, en la página de la UC, o tocar «Traer lo que encontramos».")
        }
    }
    // Hace falta la persona: se destapa la página de la UC.
    private func revelar(_ t: String) {
        aviso.text = t
        velo.isHidden = true
        if usuario != nil { UIAccessibility.post(notification: .announcement, argument: t) }
    }
    // Solo en https://sso.uc.cl. La primera vez escribe usuario y clave en el
    // formulario de la UC y lo envía; si el formulario vuelve a aparecer, la UC
    // los rechazó: no se reintenta (varios intentos fallidos bloquean la cuenta).
    private func entrarEnElLogin() {
        guard PortalUCPolitica.esLoginUC(webView.url), let u = usuario, let c = clave else { return }
        let enviar = intentosLogin == 0
        intentosLogin += 1
        webView.callAsyncJavaScript(PortalUCPolitica.scriptLogin, arguments: ["usuario": u, "clave": c, "enviar": enviar],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, self.usuario != nil else { return }
            var estado = ""
            if case .success(let valor) = resultado, let e = valor as? String { estado = e }
            self.anotar("login:" + (estado.isEmpty ? "error" : estado))
            switch estado {
            case "enviado":
                break
            case "form" where !enviar:
                self.borrarCredenciales()
                self.errorEnFormulario("La UC no aceptó ese usuario o clave. Revísalos e inténtalo de nuevo.")
            default:
                // Otro paso de la UC (un código, un aviso): lo hace la persona.
                self.revelar("La UC te pide un paso más. Complétalo acá y seguimos solos.")
            }
        }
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
        if PortalUCPolitica.esLoginUC(webView.url) {
            if usuario != nil { entrarEnElLogin() }
            return
        }
        // Ya pasó el login: si la UC lo vuelve a pedir más adelante, se repite.
        intentosLogin = 0
        // Seguimiento Curricular abre en su inicio, que arma la sesión: desde
        // ahí se sigue el enlace al Avance (o, si no hay, se va a la página).
        if webView.url?.host?.lowercased() == "seguimientocurricular.uc.cl", !PortalUCPolitica.esAvance(webView.url) {
            anotar("seg:" + PortalUCPolitica.rutaVisible(webView.url))
            guard vueltasAvance < 2 else {
                anotar("seg:agotado")
                if todo && cargaLista { terminarTodo(ficha: nil, url: webView.url) }
                else { revelar("Abre «Avance Curricular» y después «Ficha Académica Acumulada».") }
                return
            }
            vueltasAvance += 1
            let url = webView.url
            webView.evaluateJavaScript(PortalUCPolitica.scriptIrAlAvance, in: nil, in: .defaultClient) { [weak self] resultado in
                guard let self = self, self.alTerminar != nil, self.webView.url == url else { return }
                if case .success(let valor) = resultado, valor as? Bool == true { self.anotar("enlace:si"); return }
                self.anotar("enlace:no")
                self.webView.load(URLRequest(url: PortalUCPolitica.avancePagina))
            }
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
        if soloTomas { traerSoloTomas(); return }
        if PortalUCPolitica.esCargaAcademica(webView.url) { traerPagina(automatico: true) }
        if PortalUCPolitica.esAvance(webView.url) { traerFicha() }
    }

    // ─── Traer todo ─────────────────────────────────────────────────────────
    // Lee la Carga Académica (si trae ramos) y sigue sola al Avance Curricular.
    private func leerCargaTodo() {
        let url = webView.url
        guard PortalUCPolitica.esCargaAcademica(url), !cargaLista else { return }
        progreso("Leyendo tus ramos de este semestre…", paso: 1)
        webView.evaluateJavaScript(PortalUCPolitica.scriptLectura, in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, !self.cargaLista, self.webView.url == url else { return }
            var texto: String?
            if case .success(let valor) = resultado, let dic = valor as? [String: Any] { texto = dic["texto"] as? String }
            if let t = texto, PortalUCPolitica.pareceCargaAcademica(t) {
                self.cargaTodo = PortalUCPolitica.recortarTexto(t).0
                self.anotar("carga:ok")
                // Los enlaces a Canvas de esa misma tabla; si no salen, se sigue igual.
                self.webView.callAsyncJavaScript(PortalUCPolitica.scriptCanvasCarga, arguments: [:], in: nil, in: .defaultClient) { [weak self] enlaces in
                    guard let self = self, self.alTerminar != nil, !self.cargaLista else { return }
                    if case .success(let valor) = enlaces, let dic = valor as? [String: Any], let lista = dic["texto"] as? String, !lista.isEmpty {
                        self.canvasTodo = String(lista.prefix(4000))
                        let cuantos = lista.split(separator: "\n").count
                        self.anotar("canvas:" + String(cuantos))
                    } else {
                        self.anotar("canvas:0")
                    }
                    self.leerTomas { [weak self] in self?.irAlAvance() }
                }
            } else if self.intentosCarga < PortalUCPolitica.intentosCarga {
                // Liferay puede pintar la tabla un poco después.
                self.intentosCarga += 1
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in self?.leerCargaTodo() }
            } else {
                self.anotar("carga:vacia")
                self.leerTomas { [weak self] in self?.irAlAvance() }
            }
        }
    }
    // Las fechas de toma, desde el mismo portal. Si no salen, se sigue igual.
    private var leyendoTomas = false
    private func leerTomas(_ despues: @escaping () -> Void) {
        guard !leyendoTomas else { return }
        leyendoTomas = true
        webView.callAsyncJavaScript(PortalUCPolitica.scriptTomas, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil else { return }
            self.leyendoTomas = false
            if case .success(let valor) = resultado, let dic = valor as? [String: Any], let filas = dic["texto"] as? String, !filas.isEmpty {
                self.tomasTodo = String(filas.prefix(2000))
                let cuantas = filas.split(separator: "\n").count
                self.anotar("tomas:" + String(cuantas))
            } else {
                self.anotar("tomas:0")
            }
            despues()
        }
    }
    private func traerSoloTomas() {
        let url = webView.url
        guard PortalUCPolitica.esPortal(url) else { return }
        aviso.text = "Buscando tus horarios de toma…"
        leerTomas { [weak self] in
            guard let self = self else { return }
            guard let filas = self.tomasTodo else {
                self.aviso.text = "La UC no muestra horarios de toma para ti todavía. Puedes cerrar e intentarlo más adelante."
                return
            }
            self.terminar(["tipo": "texto", "texto": filas, "lugar": PortalUCPolitica.rutaVisible(url)])
        }
    }
    private func irAlAvance() {
        cargaLista = true
        progreso("Ahora tus semestres pasados…", paso: 2)
        webView.load(URLRequest(url: PortalUCPolitica.avanceURL))
    }
    // Junta lo traído: la ficha (y el seguimiento, si está) más la carga.
    private func terminarTodo(ficha: String?, url: URL?) {
        let fin: (String?) -> Void = { [weak self] seguimiento in
            guard let self = self else { return }
            self.anotar(ficha == nil ? "ficha:no" : "ficha:si")
            self.anotar(seguimiento == nil ? "seguimiento:no" : "seguimiento:si")
            var r: [String: Any] = ["tipo": "todo", "lugar": PortalUCPolitica.rutaVisible(url), "pasos": self.pasos.joined(separator: " > ")]
            if let c = self.cargaTodo { r["carga"] = c }
            if let c = self.canvasTodo { r["canvas"] = c }
            if let t = self.tomasTodo { r["tomas"] = t }
            if let f = ficha { r["ficha"] = PortalUCPolitica.recortarTexto(f).0 }
            if let s = seguimiento { r["seguimiento"] = PortalUCPolitica.recortarTexto(s).0 }
            if r["carga"] == nil && r["ficha"] == nil && r["seguimiento"] == nil {
                self.revelar("Todavía no encontramos tus ramos. Entra con tu cuenta UC y espera un momento.")
                self.traer.isEnabled = PortalUCPolitica.lecturaPermitida(self.webView.url)
                return
            }
            self.terminar(r)
        }
        guard ficha != nil, PortalUCPolitica.esAvance(webView.url) else { fin(nil); return }
        progreso("Leyendo tu avance curricular…")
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
        progreso("Buscando tu Ficha Académica…")
        webView.callAsyncJavaScript(PortalUCPolitica.scriptAvance, arguments: ["consultar": consultar],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, esta == self.lecturaFicha, self.alTerminar != nil else { return }
            guard case .success(let valor) = resultado, let dic = valor as? [String: Any] else {
                self.anotar("avance:error")
                self.actualizarLugar(); return
            }
            self.anotar("avance:" + (dic["estado"] as? String ?? "?"))
            switch dic["estado"] as? String {
            case "ficha":
                guard self.webView.url == url, let texto = dic["texto"] as? String else { return }
                if self.todo { self.terminarTodo(ficha: texto, url: url); return }
                let (recortado, cortado) = PortalUCPolitica.recortarTexto(texto)
                self.terminar(["tipo": "texto", "texto": recortado, "recortado": cortado,
                               "titulo": "Ficha Académica Acumulada", "lugar": PortalUCPolitica.rutaVisible(url)])
            case "sin-programas":
                // La UC abrió el Avance sin tus programas (o con su error
                // NullPointerException): se parte de nuevo desde el inicio.
                if self.reiniciosAvance < PortalUCPolitica.reiniciosAvance {
                    self.reiniciosAvance += 1
                    self.consultas = 0
                    self.webView.load(URLRequest(url: PortalUCPolitica.avanceURL))
                } else if self.todo && self.cargaLista {
                    self.terminarTodo(ficha: nil, url: url)
                } else {
                    self.revelar("La página de la UC no cargó tus programas. Inténtalo de nuevo en un rato.")
                }
            case "elegir-programa":
                self.revelar("Elige tu programa, toca «Consultar» y abre «Ficha Académica Acumulada».")
            case "consultando":
                // «Consultar» recargó la página: didFinish vuelve a llamar.
                break
            default:
                self.revelar("Abre «Ficha Académica Acumulada» y toca «Traer esta página», o descarga el PDF.")
            }
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { actualizarLugar() }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        actualizarLugar()
        if (error as NSError).code != NSURLErrorCancelled { revelar("No pudimos abrir la página de la UC. Revisa tu conexión.") }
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
        if soloTomas { traerSoloTomas(); return }
        guard todo else { traerPagina(automatico: false); return }
        anotar("manual")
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
        borrarCredenciales()
        campoUsuario.text = nil
        webView.stopLoading()
        webView.navigationDelegate = nil
        // La sesión UC no sobrevive: se borra todo lo que guardó la página.
        almacen.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) {}
        dismiss(animated: true) { fin(resultado) }
    }
}
