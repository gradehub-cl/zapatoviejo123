import Capacitor
import UIKit
import WebKit

// Notas desde el Moodle de la U (Webcursos UAI), 2026-12-15.
//
// Webcursos entra con Microsoft, así que no hay token que pedir: con SSO,
// login/token.php no sirve, y el token de la app oficial de Moodle no se imita
// (ni su esquema moodlemobile:// ni su user agent). Nunca se pide la clave.
//
// Qué hace: abre la página de la U en una vista web propia, separada de la de
// GradeHub. La persona entra ahí como en Safari; la clave la escribe solo en
// la página de Microsoft y esta app no la lee. Cuando la página ya muestra la
// sesión abierta, corre `lector` (un texto fijo, el mismo en Android) que pide
// a la misma página, con la sesión de la persona, la lista de cursos en curso
// y la tabla de su informe de calificaciones. Solo lectura: una llamada AJAX
// de lista de cursos y un GET por curso. El resultado va a la parte web y no
// pasa por nuestros servidores.
//
// La sesión queda guardada en un almacén propio (iOS 17+) para que la próxima
// vez sea un toque; «Cerrar sesión de Webcursos» y salir de GradeHub la borran.
// En iOS 15 y 16 el almacén es temporal: se vuelve a entrar cada vez.
@objc(GradeHubMoodlePlugin)
public class GradeHubMoodlePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GradeHubMoodlePlugin"
    public let jsName = "GradeHubMoodle"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "leerNotas", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "olvidar", returnType: CAPPluginReturnPromise),
    ]

    // Lista cerrada: los `host` de NOTAS_PORTAL_POR_TENANT (src/data/carreras.js).
    static let sitios: Set<String> = ["webc.uai.cl"]
    static let cursosMax = 30
    static let tablaMax = 300_000
    static let respuestaMax = 2_500_000

    // Fijo para que la sesión sobreviva entre aperturas de la app.
    static let almacenId = UUID(uuidString: "5B0C6E2A-7D3F-4E1B-9C8A-2F6D1E4A9B70")!
    static let temporal = WKWebsiteDataStore.nonPersistent()
    static func almacen() -> WKWebsiteDataStore {
        if #available(iOS 17.0, *) { return WKWebsiteDataStore(forIdentifier: almacenId) }
        return temporal
    }

    // El mismo texto en GradeHubMoodle.java (tests/moodle-notas.test.js lo
    // compara). Sin barras invertidas, para que sea idéntico en los dos.
    // Devuelve '' si aún no hay sesión, o la lista de cursos en JSON.
    static let lector = #"""
const enlace = document.querySelector('a[href*="/login/logout.php?sesskey="]');
const campo = document.querySelector('input[name="sesskey"]');
const sesskey = enlace ? new URL(enlace.href).searchParams.get('sesskey') : (campo ? campo.value : '');
if (!sesskey) return '';
const pedido = [{index: 0, methodname: 'core_course_get_enrolled_courses_by_timeline_classification', args: {offset: 0, limit: 0, classification: 'inprogress', sort: 'fullname'}}];
const r = await fetch('/lib/ajax/service.php?sesskey=' + encodeURIComponent(sesskey) + '&info=core_course_get_enrolled_courses_by_timeline_classification', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(pedido)});
const j = await r.json();
if (!Array.isArray(j) || !j[0] || j[0].error || !j[0].data) throw new Error('cursos');
const cursos = [];
let total = 0;
for (const c of (j[0].data.courses || []).slice(0, 30)) {
  const p = await fetch('/grade/report/user/index.php?id=' + encodeURIComponent(c.id), {credentials: 'same-origin'});
  const t = p.ok ? await p.text() : '';
  const i = t.search(/<table[^>]*user-grade/);
  const f = i < 0 ? -1 : t.indexOf('</table>', i);
  let tabla = f < 0 ? '' : t.slice(i, f + 8).slice(0, 300000);
  if (total + tabla.length > 2000000) tabla = '';
  total += tabla.length;
  cursos.push({id: Number(c.id), nombre: String(c.fullname || '').slice(0, 300), corto: String(c.shortname || '').slice(0, 120), tabla: tabla});
}
return JSON.stringify(cursos);
"""#

    // Solo lo que la parte web usa, recortado.
    static func proyectar(_ cursos: [[String: Any]]) -> [[String: Any]] {
        cursos.prefix(cursosMax).compactMap { c in
            guard let id = (c["id"] as? NSNumber)?.intValue, id > 0 else { return nil }
            return ["id": id,
                    "nombre": String((c["nombre"] as? String ?? "").prefix(300)),
                    "corto": String((c["corto"] as? String ?? "").prefix(120)),
                    "tabla": String((c["tabla"] as? String ?? "").prefix(tablaMax))]
        }
    }

    private var lectorAbierto: LectorMoodleController?

    @objc func leerNotas(_ call: CAPPluginCall) {
        let sitio = (call.getString("sitio") ?? "").lowercased()
        guard Self.sitios.contains(sitio) else { call.reject("Ese sitio no está permitido."); return }
        DispatchQueue.main.async {
            guard self.lectorAbierto == nil, let base = self.bridge?.viewController else {
                call.reject("Ya hay una lectura abierta."); return
            }
            let lector = LectorMoodleController(sitio: sitio, almacen: Self.almacen()) { [weak self] resultado in
                self?.lectorAbierto = nil
                switch resultado {
                case .success(let cursos): call.resolve(["cursos": cursos])
                case .failure(let fallo): call.reject(fallo.mensaje, fallo.codigo)
                }
            }
            self.lectorAbierto = lector
            let nav = UINavigationController(rootViewController: lector)
            nav.presentationController?.delegate = lector
            base.present(nav, animated: true)
        }
    }

    @objc func olvidar(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            Self.almacen().removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) {
                call.resolve()
            }
        }
    }
}

enum FalloMoodle: Error {
    case cancelado, lectura
    var codigo: String { self == .cancelado ? "CANCELADO" : "LECTURA" }
    var mensaje: String { self == .cancelado ? "Cancelado." : "No pudimos leer tus notas." }
}

final class LectorMoodleController: UIViewController, WKNavigationDelegate, UIAdaptivePresentationControllerDelegate {
    private let sitio: String
    private let almacen: WKWebsiteDataStore
    private let termino: (Result<[[String: Any]], FalloMoodle>) -> Void
    private var web: WKWebView!
    private let velo = UIView()
    private var leyendo = false
    private var terminado = false

    init(sitio: String, almacen: WKWebsiteDataStore, termino: @escaping (Result<[[String: Any]], FalloMoodle>) -> Void) {
        self.sitio = sitio
        self.almacen = almacen
        self.termino = termino
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) no se usa") }

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "Webcursos"
        view.backgroundColor = .systemBackground
        navigationItem.leftBarButtonItem = UIBarButtonItem(barButtonSystemItem: .cancel, target: self, action: #selector(cancelar))

        let conf = WKWebViewConfiguration()
        conf.websiteDataStore = almacen
        web = WKWebView(frame: view.bounds, configuration: conf)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        view.addSubview(web)

        // «Leyendo tus notas…» encima de la página mientras se lee.
        velo.frame = view.bounds
        velo.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        velo.backgroundColor = .systemBackground
        velo.isHidden = true
        let rueda = UIActivityIndicatorView(style: .large)
        rueda.startAnimating()
        let texto = UILabel()
        texto.text = "Leyendo tus notas…"
        texto.font = .preferredFont(forTextStyle: .body)
        texto.adjustsFontForContentSizeCategory = true
        texto.textColor = .secondaryLabel
        let pila = UIStackView(arrangedSubviews: [rueda, texto])
        pila.axis = .vertical
        pila.spacing = 12
        pila.alignment = .center
        pila.translatesAutoresizingMaskIntoConstraints = false
        velo.addSubview(pila)
        NSLayoutConstraint.activate([pila.centerXAnchor.constraint(equalTo: velo.centerXAnchor),
                                     pila.centerYAnchor.constraint(equalTo: velo.centerYAnchor)])
        view.addSubview(velo)

        web.load(URLRequest(url: URL(string: "https://\(sitio)/my/")!))
    }

    // Solo https: el inicio de sesión de Microsoft y la página de la U.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let esquema = navigationAction.request.url?.scheme?.lowercased()
        decisionHandler(esquema == "https" || esquema == "about" ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard !leyendo, !terminado, webView.url?.host?.lowercased() == sitio else { return }
        // Primero, sin mostrar nada, si la página ya tiene la sesión abierta.
        webView.evaluateJavaScript("!!document.querySelector('a[href*=\"/login/logout.php?sesskey=\"]')", in: nil, in: .defaultClient) { [weak self] r in
            guard let self, case .success(let v) = r, (v as? Bool) == true, !self.leyendo, !self.terminado else { return }
            self.leer(webView)
        }
    }

    private func leer(_ webView: WKWebView) {
        leyendo = true
        velo.isHidden = false
        UIAccessibility.post(notification: .announcement, argument: "Leyendo tus notas")
        webView.callAsyncJavaScript(GradeHubMoodlePlugin.lector, arguments: [:], in: nil, in: .defaultClient) { [weak self] r in
            guard let self, !self.terminado else { return }
            switch r {
            case .success(let v):
                guard let texto = v as? String, !texto.isEmpty else {
                    self.leyendo = false; self.velo.isHidden = true; return
                }
                guard texto.utf8.count <= GradeHubMoodlePlugin.respuestaMax,
                      let datos = texto.data(using: .utf8),
                      let cursos = (try? JSONSerialization.jsonObject(with: datos)) as? [[String: Any]] else {
                    self.fin(.failure(.lectura)); return
                }
                self.fin(.success(GradeHubMoodlePlugin.proyectar(cursos)))
            case .failure:
                self.fin(.failure(.lectura))
            }
        }
    }

    @objc private func cancelar() { fin(.failure(.cancelado)) }

    // Deslizar la hoja hacia abajo es cancelar.
    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        guard !terminado else { return }
        terminado = true
        termino(.failure(.cancelado))
    }

    private func fin(_ resultado: Result<[[String: Any]], FalloMoodle>) {
        guard !terminado else { return }
        terminado = true
        web.stopLoading()
        web.navigationDelegate = nil
        dismiss(animated: true) { self.termino(resultado) }
    }
}
