import Capacitor

// El controlador de Capacitor con los plugins propios de GradeHub registrados.
class MainViewController: CAPBridgeViewController {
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
        bridge?.registerPluginInstance(GradeHubResenaPlugin())
    }
}
