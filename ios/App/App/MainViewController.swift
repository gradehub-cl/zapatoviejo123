import Capacitor

// El controlador de Capacitor con los plugins propios de GradeHub registrados.
class MainViewController: CAPBridgeViewController {
    // Con el teclado arriba la vista web se achica y detrás queda la ventana, que
    // es negra: el teclado de iOS 26 es translúcido y se ennegrecía de golpe al
    // terminar de subir. La ventana toma el fondo de la página, claro u oscuro.
    override open func viewDidLoad() {
        super.viewDidLoad()
        NotificationCenter.default.addObserver(self, selector: #selector(igualarFondo), name: UIResponder.keyboardWillShowNotification, object: nil)
    }

    @objc private func igualarFondo() {
        view.window?.backgroundColor = webView?.underPageBackgroundColor
    }

    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GradeHubWidgetsPlugin())
        // La raíz nunca rebota: los contenedores HTML conservan su scroll.
        webView?.scrollView.bounces = false
        bridge?.registerPluginInstance(AppleSignInPlugin())
        bridge?.registerPluginInstance(GradeHubCanvasPlugin())
        bridge?.registerPluginInstance(GradeHubMoodlePlugin())
        bridge?.registerPluginInstance(GradeHubAvisosPlugin())
        bridge?.registerPluginInstance(GradeHubCompartirPlugin())
        bridge?.registerPluginInstance(GradeHubPortalUCPlugin())
        bridge?.registerPluginInstance(GradeHubFENPlugin())
        bridge?.registerPluginInstance(GradeHubUAIPlugin())
        bridge?.registerPluginInstance(GradeHubResenaPlugin())
    }
}
