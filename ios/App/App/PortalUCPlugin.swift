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
            // Con `cuenta`, la sesión de Canvas queda en memoria para esa cuenta de GradeHub.
            let cuenta = call.getString("cuenta").flatMap { CanvasPolitica.cuentaValida($0) ? $0 : nil }
            if clave == "canvas" && cuenta == nil { call.reject("Inicia sesión en GradeHub."); return }
            let portal = PortalUCViewController(destino: destino, todo: clave == "todo", soloTomas: clave == "tomas", soloCanvas: clave == "canvas", cuentaCanvas: cuenta) { resultado in
                call.resolve(resultado)
            }
            portal.usar(acento: PortalUCViewController.color(call.getString("color")), sobre: PortalUCViewController.color(call.getString("colorTexto")))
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
    // Conectar Canvas sin token: sola, o al final de «Traer todo».
    private let soloCanvas: Bool
    private let cuentaCanvas: String?
    private var resultadoTodo: [String: Any]?
    private var probandoCanvas = false
    private var pruebasCanvas = 0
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
    // Cuántas veces se envió la clave escrita. No vuelve a cero con cada página:
    // si la UC rechaza la clave pasando por otra dirección, no se insiste.
    private var enviosClave = 0
    private var esperaLogin = 0
    private let formulario = UIScrollView()
    private let campoUsuario = UITextField()
    private let campoClave = UITextField()
    private let errorLogin = UILabel()
    private let cajaError = UIStackView()
    // Cada vez que se toca el botón es un intento aparte, que parte de cero.
    private var intento = 0
    private var pasoActual = 0
    private let verClave = UIButton(type: .system)
    private let velo = UIView()
    private let veloTexto = UILabel()
    private var vigia = 0
    // Los tres pasos a la vista mientras la app trabaja sola (Lucas, 19-12-2026:
    // «siguió pensando sin avisarme qué estaba pasando»).
    private static let nombresPasos = ["Entrar a la UC", "Tus ramos de este semestre", "Tus semestres pasados"]
    private static let nombresPasosCanvas = ["Entrar a la UC", "Conectar tu Canvas"]
    private var nombresPasos: [String] {
        if soloCanvas { return Self.nombresPasosCanvas }
        return Self.nombresPasos + (cuentaCanvas == nil ? [] : ["Conectar tu Canvas"])
    }
    private var filasPasos: [(UIImageView, UIActivityIndicatorView, UILabel)] = []
    // Por dónde pasó, sin datos de la persona: nombres de estado y rutas de la
    // UC. Vuelve con el resultado para poder decir qué paso falló.
    private var pasos: [String] = []
    private func anotar(_ paso: String) { if pasos.count < 40 { pasos.append(paso) } }
    private func pintarPasos(_ actual: Int) {
        pasoActual = actual
        for (i, fila) in filasPasos.enumerated() {
            let (icono, rueda, nombre) = fila
            let hecho = i < actual, ahora = i == actual
            icono.image = UIImage(systemName: hecho ? "checkmark.circle.fill" : "circle")
            icono.isHidden = ahora
            icono.tintColor = hecho ? acento : .tertiaryLabel
            if ahora { rueda.startAnimating() } else { rueda.stopAnimating() }
            nombre.textColor = hecho || ahora ? .label : .secondaryLabel
            nombre.accessibilityValue = hecho ? "listo" : (ahora ? "en curso" : "pendiente")
        }
    }

    init(destino: URL, todo: Bool = false, soloTomas: Bool = false, soloCanvas: Bool = false, cuentaCanvas: String? = nil, alTerminar: @escaping ([String: Any]) -> Void) {
        self.destino = destino
        self.todo = todo
        self.soloTomas = soloTomas
        self.soloCanvas = soloCanvas
        self.cuentaCanvas = cuentaCanvas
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
        aviso.text = todo || soloCanvas ? "Tu clave va de tu teléfono a la UC. GradeHub no la guarda."
                          : "Tu clave la recibe la UC. GradeHub no lee la página de inicio de sesión."

        var estilo = UIButton.Configuration.filled()
        estilo.title = todo ? "Traer lo que encontramos" : (soloTomas ? "Traer mis tomas" : (soloCanvas ? "Conectar Canvas" : "Traer esta página a GradeHub"))
        estilo.cornerStyle = .large
        estilo.buttonSize = .large
        estilo.baseBackgroundColor = acento
        estilo.baseForegroundColor = sobreAcento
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
        if todo || soloCanvas { armarFormulario() } else { webView.load(URLRequest(url: destino)) }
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
    // Color del botón principal: el mismo que la persona ve en la app (su tema),
    // que llega desde la web como «rgb(r, g, b)». Sin eso, el verde de GradeHub
    // (--primary: claro #0d7a6b, oscuro #2dd4bf).
    private var acento = UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0x2d / 255, green: 0xd4 / 255, blue: 0xbf / 255, alpha: 1)
        : UIColor(red: 0x0d / 255, green: 0x7a / 255, blue: 0x6b / 255, alpha: 1) }
    private var sobreAcento = UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0x04 / 255, green: 0x23 / 255, blue: 0x1e / 255, alpha: 1) : .white }
    static func color(_ css: String?) -> UIColor? {
        guard let css = css, css.count < 40, css.hasPrefix("rgb") else { return nil }
        let n = css.split(whereSeparator: { !"0123456789.".contains($0) }).compactMap { Double($0) }
        guard n.count >= 3, n[0] <= 255, n[1] <= 255, n[2] <= 255, n.count == 3 || n[3] == 1 else { return nil }
        return UIColor(red: n[0] / 255, green: n[1] / 255, blue: n[2] / 255, alpha: 1)
    }
    func usar(acento a: UIColor?, sobre b: UIColor?) {
        guard let a = a, let b = b else { return }
        acento = a
        sobreAcento = b
    }
    private func simbolo(_ nombre: String, _ estilo: UIFont.TextStyle, color: UIColor) -> UIImageView {
        let v = UIImageView(image: UIImage(systemName: nombre, withConfiguration: UIImage.SymbolConfiguration(textStyle: estilo)))
        v.tintColor = color
        v.contentMode = .scaleAspectFit
        v.isAccessibilityElement = false
        v.setContentHuggingPriority(.required, for: .horizontal)
        v.setContentCompressionResistancePriority(.required, for: .horizontal)
        v.widthAnchor.constraint(equalToConstant: 28).isActive = true
        return v
    }
    // Una fila de la tarjeta: símbolo, campo sin borde y, si se pide, un botón.
    private func filaCampo(_ c: UITextField, _ nombre: String, icono: String, extra: UIView? = nil) -> UIStackView {
        c.placeholder = nombre
        c.accessibilityLabel = nombre
        c.borderStyle = .none
        c.font = UIFont.preferredFont(forTextStyle: .body)
        c.adjustsFontForContentSizeCategory = true
        c.autocapitalizationType = .none
        c.autocorrectionType = .no
        c.spellCheckingType = .no
        c.delegate = self
        var partes: [UIView] = [simbolo(icono, .body, color: .secondaryLabel), c]
        if let extra = extra { partes.append(extra) }
        let fila = UIStackView(arrangedSubviews: partes)
        fila.spacing = 10
        fila.alignment = .center
        fila.isLayoutMarginsRelativeArrangement = true
        fila.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 0, leading: 14, bottom: 0, trailing: extra == nil ? 14 : 4)
        fila.heightAnchor.constraint(greaterThanOrEqualToConstant: 52).isActive = true
        return fila
    }
    private func filaTrae(_ t: String, icono: String) -> UIStackView {
        let partes: [UIView] = [simbolo(icono, .subheadline, color: acento), texto(t, .subheadline)]
        let fila = UIStackView(arrangedSubviews: partes)
        fila.spacing = 10
        fila.alignment = .center
        fila.isAccessibilityElement = true
        fila.accessibilityLabel = t
        return fila
    }
    private func tarjeta(_ contenido: UIView) -> UIView {
        let caja = UIView()
        caja.backgroundColor = .secondarySystemGroupedBackground
        caja.layer.cornerRadius = 14
        caja.layer.cornerCurve = .continuous
        caja.clipsToBounds = true
        contenido.translatesAutoresizingMaskIntoConstraints = false
        caja.addSubview(contenido)
        NSLayoutConstraint.activate([
            contenido.topAnchor.constraint(equalTo: caja.topAnchor), contenido.bottomAnchor.constraint(equalTo: caja.bottomAnchor),
            contenido.leadingAnchor.constraint(equalTo: caja.leadingAnchor), contenido.trailingAnchor.constraint(equalTo: caja.trailingAnchor),
        ])
        return caja
    }
    @objc private func alternarClave() {
        campoClave.isSecureTextEntry.toggle()
        let visible = !campoClave.isSecureTextEntry
        verClave.setImage(UIImage(systemName: visible ? "eye.slash" : "eye"), for: .normal)
        verClave.accessibilityLabel = visible ? "Ocultar la clave" : "Mostrar la clave"
    }
    // Pantalla propia para entrar con la cuenta UC (Lucas, 23-12-2026: «dejemos
    // solo formulario y mejórale el diseño»). HIG: una acción principal, campos
    // agrupados en una tarjeta, 44 pt en todo lo que se toca, texto dinámico.
    private func armarFormulario() {
        formulario.backgroundColor = .systemGroupedBackground
        formulario.keyboardDismissMode = .interactive
        formulario.alwaysBounceVertical = true
        formulario.translatesAutoresizingMaskIntoConstraints = false

        let sello = UIView()
        sello.backgroundColor = acento.withAlphaComponent(0.14)
        sello.layer.cornerRadius = 16
        sello.layer.cornerCurve = .continuous
        let edificio = UIImageView(image: UIImage(systemName: "building.columns.fill", withConfiguration: UIImage.SymbolConfiguration(pointSize: 28, weight: .semibold)))
        edificio.tintColor = acento
        edificio.isAccessibilityElement = false
        edificio.translatesAutoresizingMaskIntoConstraints = false
        sello.addSubview(edificio)
        NSLayoutConstraint.activate([
            sello.widthAnchor.constraint(equalToConstant: 64), sello.heightAnchor.constraint(equalToConstant: 64),
            edificio.centerXAnchor.constraint(equalTo: sello.centerXAnchor), edificio.centerYAnchor.constraint(equalTo: sello.centerYAnchor),
        ])
        let titulo = texto(soloCanvas ? "Conecta Canvas con tu cuenta UC" : "Conecta tu cuenta UC", .title2, negrita: true)
        titulo.accessibilityTraits = .header
        titulo.textAlignment = .center
        let explica = texto(soloCanvas ? "Sin tokens: entras como siempre y GradeHub lee tus notas y fechas." : "Entra una vez y GradeHub arma tu semestre solo.", .body)
        explica.textColor = .secondaryLabel
        explica.textAlignment = .center
        let partesCabeza: [UIView] = [sello, titulo, explica]
        let cabeza = UIStackView(arrangedSubviews: partesCabeza)
        cabeza.axis = .vertical
        cabeza.alignment = .center
        cabeza.spacing = 8
        cabeza.setCustomSpacing(14, after: sello)

        campoUsuario.textContentType = .username
        campoUsuario.keyboardType = .emailAddress
        campoUsuario.returnKeyType = .next
        campoUsuario.clearButtonMode = .whileEditing
        campoClave.textContentType = .password
        campoClave.isSecureTextEntry = true
        campoClave.returnKeyType = .go
        verClave.setPreferredSymbolConfiguration(UIImage.SymbolConfiguration(textStyle: .body, scale: .small), forImageIn: .normal)
        verClave.setImage(UIImage(systemName: "eye"), for: .normal)
        verClave.tintColor = .secondaryLabel
        verClave.accessibilityLabel = "Mostrar la clave"
        verClave.addTarget(self, action: #selector(alternarClave), for: .touchUpInside)
        NSLayoutConstraint.activate([verClave.widthAnchor.constraint(equalToConstant: 44), verClave.heightAnchor.constraint(equalToConstant: 44)])
        let raya = UIView()
        raya.backgroundColor = .separator
        raya.heightAnchor.constraint(equalToConstant: 1 / UIScreen.main.scale).isActive = true
        let filasCampos: [UIView] = [
            filaCampo(campoUsuario, "Usuario o correo UC", icono: "person"), raya,
            filaCampo(campoClave, "Clave UC", icono: "lock", extra: verClave),
        ]
        let campos = UIStackView(arrangedSubviews: filasCampos)
        campos.axis = .vertical

        // El error va en una caja roja sobre los campos: en letra chica bajo
        // ellos no se veía (Lucas, 26-12-2026: «me mandó de nuevo a poner la
        // clave, pero no me dijo que había tenido mal la clave»).
        errorLogin.font = UIFont.preferredFont(forTextStyle: .subheadline)
        errorLogin.adjustsFontForContentSizeCategory = true
        errorLogin.numberOfLines = 0
        errorLogin.textColor = .label
        cajaError.addArrangedSubview(simbolo("exclamationmark.circle.fill", .body, color: .systemRed))
        cajaError.addArrangedSubview(errorLogin)
        cajaError.spacing = 8
        cajaError.alignment = .center
        cajaError.isLayoutMarginsRelativeArrangement = true
        cajaError.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 12, leading: 14, bottom: 12, trailing: 14)
        cajaError.backgroundColor = UIColor.systemRed.withAlphaComponent(0.12)
        cajaError.layer.cornerRadius = 14
        cajaError.layer.cornerCurve = .continuous
        cajaError.isHidden = true

        var principal = UIButton.Configuration.filled()
        principal.title = soloCanvas ? "Conectar Canvas" : "Traer todo"
        principal.cornerStyle = .large
        principal.buttonSize = .large
        principal.baseBackgroundColor = acento
        principal.baseForegroundColor = sobreAcento
        principal.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { entrada in
            var salida = entrada
            salida.font = UIFontMetrics(forTextStyle: .headline).scaledFont(for: .systemFont(ofSize: 17, weight: .semibold))
            return salida
        }
        let entrar = UIButton(configuration: principal)
        entrar.addTarget(self, action: #selector(entrarConClave), for: .touchUpInside)
        entrar.heightAnchor.constraint(greaterThanOrEqualToConstant: 50).isActive = true

        let traeTitulo = texto(soloCanvas ? "Qué hace GradeHub" : "Lo que traemos", .footnote)
        traeTitulo.textColor = .secondaryLabel
        traeTitulo.accessibilityTraits = .header
        let filasTrae: [UIView] = soloCanvas ? [
            filaTrae("Lee tus cursos, notas, tareas y fechas", icono: "calendar"),
            filaTrae("Solo lee: no entrega ni cambia nada en Canvas", icono: "eye"),
            filaTrae("La conexión se borra al cerrar la app", icono: "clock.arrow.circlepath"),
        ] : [
            filaTrae("Tus ramos, secciones y horario", icono: "calendar"),
            filaTrae("Tus semestres pasados con sus notas", icono: "clock.arrow.circlepath"),
            cuentaCanvas == nil ? filaTrae("El enlace de cada ramo a Canvas", icono: "link")
                                : filaTrae("Canvas conectado, para leer notas y fechas hasta que cierres la app", icono: "link"),
        ]
        let trae = UIStackView(arrangedSubviews: filasTrae)
        trae.axis = .vertical
        trae.spacing = 12
        trae.isLayoutMarginsRelativeArrangement = true
        trae.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 14, leading: 14, bottom: 14, trailing: 14)

        let promesa = texto("Tu clave va directo de tu teléfono a la UC (sso.uc.cl). No pasa por GradeHub y no se guarda: se borra al terminar.", .footnote)
        promesa.textColor = .secondaryLabel
        let candado = simbolo("lock.shield", .footnote, color: .secondaryLabel)
        let partesNota: [UIView] = [candado, promesa]
        let nota = UIStackView(arrangedSubviews: partesNota)
        nota.spacing = 8
        nota.alignment = .top
        let ajena = texto("Es una función de GradeHub, no de la UC.", .footnote)
        ajena.textColor = .secondaryLabel
        ajena.textAlignment = .center

        let bloques: [UIView] = [cabeza, cajaError, tarjeta(campos), entrar, nota, traeTitulo, tarjeta(trae), ajena]
        let pila = UIStackView(arrangedSubviews: bloques)
        pila.axis = .vertical
        pila.spacing = 12
        pila.setCustomSpacing(24, after: cabeza)
        pila.setCustomSpacing(16, after: pila.arrangedSubviews[2])
        pila.setCustomSpacing(28, after: nota)
        pila.setCustomSpacing(6, after: traeTitulo)
        pila.setCustomSpacing(20, after: pila.arrangedSubviews[6])
        pila.isLayoutMarginsRelativeArrangement = true
        pila.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 28, leading: 20, bottom: 28, trailing: 20)
        pila.translatesAutoresizingMaskIntoConstraints = false
        formulario.addSubview(pila)

        // Mientras la app recorre las páginas sola, la página queda tapada.
        velo.backgroundColor = .systemBackground
        velo.isHidden = true
        velo.translatesAutoresizingMaskIntoConstraints = false
        let encabezado = texto(soloCanvas ? "Conectando tu Canvas" : "Trayendo tus datos desde la UC", .title3, negrita: true)
        encabezado.accessibilityTraits = .header
        let centro = UIStackView(arrangedSubviews: [encabezado])
        centro.axis = .vertical
        centro.spacing = 14
        centro.setCustomSpacing(20, after: encabezado)
        for nombre in nombresPasos {
            let icono = UIImageView()
            icono.tintColor = acento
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
        tituloPropio()
    }
    private func tituloPropio() {
        lugar.text = "Mi UC"
        lugar.accessibilityLabel = nil
        lugar.sizeToFit()
        navigationController?.navigationBar.setNeedsLayout()
    }
    func textFieldShouldReturn(_ textField: UITextField) -> Bool {
        if textField === campoUsuario { campoClave.becomeFirstResponder() } else { entrarConClave() }
        return true
    }
    private func errorEnFormulario(_ t: String) {
        // Lo traído ya está listo: que Canvas falle no lo retiene.
        if resultadoTodo != nil { entregarTodo(canvas: false); return }
        errorLogin.text = t
        cajaError.isHidden = false
        formulario.isHidden = false
        velo.isHidden = true
        // El formulario es de GradeHub: la dirección de la UC no va encima.
        tituloPropio()
        // A la vista aunque el formulario haya quedado desplazado.
        view.layoutIfNeeded()
        formulario.scrollRectToVisible(cajaError.convert(cajaError.bounds, to: formulario).insetBy(dx: 0, dy: -12), animated: false)
        UINotificationFeedbackGenerator().notificationOccurred(.error)
        UIAccessibility.post(notification: .announcement, argument: t)
    }
    @objc private func entrarConClave() {
        let u = PortalUCPolitica.usuarioUC(campoUsuario.text ?? "")
        let c = campoClave.text ?? ""
        guard !u.isEmpty, !c.isEmpty else { errorEnFormulario("Escribe tu usuario UC y tu clave."); return }
        let repite = intento > 0
        intento += 1
        let este = intento
        reiniciarLectura()
        // La clave no queda escrita en la pantalla.
        campoClave.text = nil
        cajaError.isHidden = true
        view.endEditing(true)
        formulario.isHidden = true
        velo.isHidden = false
        if repite { anotar("reintento") }
        progreso("Entrando a la UC…", paso: 0)
        vigilarEntrada(este)
        let partir = { [weak self] in
            guard let self = self, self.alTerminar != nil, este == self.intento else { return }
            self.usuario = u
            self.clave = c
            self.webView.load(URLRequest(url: self.destino))
        }
        // Después de un rechazo la UC deja su sesión a medias: el intento nuevo
        // parte limpio, igual que si se cerrara y abriera la ventana.
        guard repite else { partir(); return }
        webView.stopLoading()
        almacen.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast, completionHandler: partir)
    }
    // Los topes y lo leído son de un solo intento. Al volver a probar en la
    // misma ventana seguían gastados, y con la clave buena la app se quedaba en
    // el inicio del portal sin seguir (Lucas, 26-12-2026).
    private func reiniciarLectura() {
        intentosLogin = 0
        enviosClave = 0
        intentosCarga = 0
        vueltasCarga = 0
        vueltasAvance = 0
        reiniciosAvance = 0
        consultas = 0
        pruebasCanvas = 0
        cargaLista = false
        leyendoTomas = false
        cargaTodo = nil
        canvasTodo = nil
        tomasTodo = nil
    }
    // «Entrar a la UC» no puede quedar pensando: a los segundos se cuenta que
    // va lenta y, si no entra, se vuelve al formulario con el motivo.
    private func vigilarEntrada(_ este: Int) {
        let sigue: () -> Bool = { [weak self] in
            guard let self = self else { return false }
            return self.alTerminar != nil && este == self.intento && self.pasoActual == 0 && !self.velo.isHidden
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + PortalUCPolitica.esperaEntradaAviso) { [weak self] in
            if sigue() { self?.veloTexto.text = "La UC está respondiendo lento. Seguimos intentando…" }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + PortalUCPolitica.esperaEntradaMax) { [weak self] in
            guard let self = self, sigue() else { return }
            self.anotar("entrada:sin-respuesta " + PortalUCPolitica.rutaVisible(self.webView.url))
            self.claveRechazada("La UC no terminó de abrir tu cuenta. Inténtalo de nuevo en un momento.")
        }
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
        if resultadoTodo != nil { entregarTodo(canvas: false); return }
        aviso.text = t
        velo.isHidden = true
        if usuario != nil { UIAccessibility.post(notification: .announcement, argument: t) }
    }
    // Solo en https://sso.uc.cl. La primera vez escribe usuario y clave en el
    // formulario de la UC y lo envía; si el formulario vuelve a aparecer, la UC
    // los rechazó: no se reintenta (varios intentos fallidos bloquean la cuenta).
    private func entrarEnElLogin() {
        guard PortalUCPolitica.esLoginUC(webView.url), let u = usuario, let c = clave else { return }
        let enviar = intentosLogin == 0 && enviosClave < PortalUCPolitica.enviosClaveMax(yaEntro: cargaLista || resultadoTodo != nil)
        intentosLogin += 1
        webView.callAsyncJavaScript(PortalUCPolitica.scriptLogin, arguments: ["usuario": u, "clave": c, "enviar": enviar],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, self.usuario != nil else { return }
            var estado = ""
            if case .success(let valor) = resultado, let e = valor as? String { estado = e }
            self.anotar("login:" + (estado.isEmpty ? "error" : estado))
            switch estado {
            case "enviado":
                self.enviosClave += 1
                self.vigilarLogin()
            case "otro-sitio":
                // La página del login todavía no carga: no se escribió nada y
                // no cuenta como intento. Se entra cuando termine de cargar.
                self.intentosLogin = max(0, self.intentosLogin - 1)
            case "form" where !enviar:
                self.claveRechazada()
            default:
                // Otro paso de la UC (un código, un aviso): lo hace la persona.
                self.revelar("La UC te pide un paso más. Complétalo acá y seguimos solos.")
            }
        }
    }

    private func claveRechazada(_ t: String = "Usuario o clave incorrectos. La UC no los aceptó: revísalos e inténtalo de nuevo.") {
        esperaLogin += 1
        webView.stopLoading()
        borrarCredenciales()
        errorEnFormulario(t)
    }
    // Con la clave mala, la UC puede avisar en la misma página, sin cargar otra:
    // nadie se enteraba y «Entrando a la UC…» quedaba dando vueltas (Lucas,
    // 25-12-2026). Mientras siga en el login se mira una vez por segundo.
    private func vigilarLogin(segundo: Int = 1, turno: Int? = nil) {
        if turno == nil { esperaLogin += 1 }
        let esta = turno ?? esperaLogin
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in
            guard let self = self, self.alTerminar != nil, esta == self.esperaLogin, self.usuario != nil, !self.velo.isHidden,
                  PortalUCPolitica.esLoginUC(self.webView.url) else { return }
            if segundo >= PortalUCPolitica.esperaLoginMax {
                self.anotar("login:sin-respuesta")
                self.claveRechazada("La UC no respondió. Revisa tu conexión, tu usuario y tu clave, e inténtalo de nuevo.")
                return
            }
            // Cargando: la respuesta viene en camino y la lee entrarEnElLogin.
            if self.webView.isLoading { self.vigilarLogin(segundo: segundo + 1, turno: esta); return }
            self.webView.callAsyncJavaScript(PortalUCPolitica.scriptLoginRechazado, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
                guard let self = self, self.alTerminar != nil, esta == self.esperaLogin, self.usuario != nil, !self.velo.isHidden,
                      PortalUCPolitica.esLoginUC(self.webView.url) else { return }
                if case .success(let valor) = resultado, valor as? Bool == true {
                    self.anotar("login:rechazado")
                    self.claveRechazada()
                    return
                }
                self.vigilarLogin(segundo: segundo + 1, turno: esta)
            }
        }
    }

    private func actualizarLugar() {
        // Con el formulario de GradeHub a la vista el título es «Mi UC», no la
        // dirección de la página que quedó atrás.
        if formulario.superview == nil || formulario.isHidden {
            let host = webView?.url?.host ?? destino.host ?? ""
            lugar.text = "🔒 " + host
            // La barra no vuelve a medir el título sola: sin esto, al pasar de
            // mi.uc.cl a sso.uc.cl la dirección queda cortada («sso.u…»).
            lugar.sizeToFit()
            navigationController?.navigationBar.setNeedsLayout()
            lugar.accessibilityLabel = "Página de la UC: " + host
        }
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
        if soloCanvas || resultadoTodo != nil {
            if PortalUCPolitica.esCanvas(webView.url) { conectarCanvas() }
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
    // ─── Canvas sin token ───────────────────────────────────────────────────
    // La página de Canvas ya abrió con la cuenta UC: su sesión pasa, en
    // memoria, al plugin de Canvas, que la prueba antes de quedársela.
    private func conectarCanvas() {
        guard let cuenta = cuentaCanvas, !probandoCanvas, alTerminar != nil else { return }
        probandoCanvas = true
        progreso("Conectando tu Canvas…", paso: nombresPasos.count - 1)
        almacen.httpCookieStore.getAllCookies { [weak self] cookies in
            let sesion = CanvasPolitica.cookiesDeSesion(cookies)
            Task { @MainActor [weak self] in
                var conectado = false
                if let s = sesion, self?.alTerminar != nil { conectado = await GradeHubCanvasPlugin.conectarSesion(s, cuenta: cuenta) }
                guard let self = self, self.alTerminar != nil else {
                    // Se cerró la hoja mientras Canvas respondía: no queda nada.
                    if conectado { GradeHubCanvasPlugin.olvidarSesion(cuenta) }
                    return
                }
                self.probandoCanvas = false
                self.pruebasCanvas += 1
                self.anotar("canvas-sesion:" + (conectado ? "si" : "no"))
                if self.resultadoTodo != nil {
                    // Si Canvas todavía no termina de entrar, la página siguiente
                    // vuelve a probar; el plazo de irACanvas cierra igual.
                    if conectado || self.pruebasCanvas >= 3 { self.entregarTodo(canvas: conectado) }
                } else if conectado {
                    self.terminar(["tipo": "canvas", "conectado": true])
                } else if self.pruebasCanvas >= 2 {
                    self.revelar("Canvas todavía no abre tu cuenta. Entra acá y toca «Conectar Canvas».")
                }
            }
        }
    }
    private func irACanvas(_ resultado: [String: Any]) {
        resultadoTodo = resultado
        progreso("Conectando tu Canvas…", paso: nombresPasos.count - 1)
        webView.load(URLRequest(url: PortalUCPolitica.canvasURL))
        DispatchQueue.main.asyncAfter(deadline: .now() + PortalUCPolitica.esperaCanvas) { [weak self] in self?.entregarTodo(canvas: false) }
    }
    private func entregarTodo(canvas: Bool) {
        guard var r = resultadoTodo else { return }
        resultadoTodo = nil
        r["canvasSesion"] = canvas
        r["pasos"] = pasos.joined(separator: " > ")
        terminar(r)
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
            if self.cuentaCanvas != nil { self.irACanvas(r) } else { self.terminar(r) }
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
        if resultadoTodo != nil { entregarTodo(canvas: false); return }
        if soloCanvas {
            if PortalUCPolitica.esCanvas(webView.url) { conectarCanvas() } else { webView.load(URLRequest(url: destino)) }
            return
        }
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

    @objc private func cerrar() { terminar(["cancelado": true, "pasos": pasos.joined(separator: " > ")]) }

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
