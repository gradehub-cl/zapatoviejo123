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
// y la tabla de su informe de calificaciones, el enlace al programa, los
// avisos del curso y el calendario. Solo lectura: llamadas AJAX de lista de
// cursos y calendario, y GET de páginas de cada curso. El resultado va a la parte web y no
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
        CAPPluginMethod(name: "descargarPrograma", returnType: CAPPluginReturnPromise),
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
    // Devuelve '' si aún no hay sesión, o en JSON: los cursos en curso (tabla
    // de calificaciones y enlaces al programa), los avisos del foro de cada
    // curso de los últimos 120 días y el calendario de este mes y los 4 que
    // siguen. Solo lectura, en la misma página y con la sesión de la persona.
    static let lector = #"""
const enlace = document.querySelector('a[href*="/login/logout.php?sesskey="]');
const campo = document.querySelector('input[name="sesskey"]');
const sinSesion = !document.body || document.body.classList.contains('notloggedin');
const config = sinSesion ? null : [...document.scripts].map(function (s) { return /"sesskey":"([A-Za-z0-9]+)"/.exec(s.textContent); }).find(Boolean);
const sesskey = enlace ? new URL(enlace.href).searchParams.get('sesskey') : (campo ? campo.value : (config ? config[1] : ''));
if (!sesskey) return '';
const ajax = async function (metodo, args) {
  const r = await fetch('/lib/ajax/service.php?sesskey=' + encodeURIComponent(sesskey) + '&info=' + metodo, {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify([{index: 0, methodname: metodo, args: args}])});
  const j = await r.json();
  if (!Array.isArray(j) || !j[0] || j[0].error || !j[0].data) throw new Error(metodo);
  return j[0].data;
};
const pagina = async function (ruta) {
  const u = new URL(ruta, location.href);
  if (u.origin !== location.origin) return '';
  const p = await fetch(u.href, {credentials: 'same-origin'});
  return p.ok ? await p.text() : '';
};
const dom = function (html) { return new DOMParser().parseFromString(html, 'text/html'); };
const texto = function (el, max) {
  if (!el) return '';
  const w = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const partes = [];
  while (w.nextNode()) partes.push(w.currentNode.nodeValue);
  return partes.join(' ').slice(0, max);
};
const datos = await ajax('core_course_get_enrolled_courses_by_timeline_classification', {offset: 0, limit: 0, classification: 'inprogress', sort: 'fullname'});
const cursos = [];
const avisos = [];
const desde = Date.now() / 1000 - 120 * 86400;
let total = 0;
let totalAvisos = 0;
const leerCurso = async function (c) {
  const t = await pagina('/grade/report/user/index.php?id=' + encodeURIComponent(c.id));
  const i = t.search(/<table[^>]*user-grade/);
  const f = i < 0 ? -1 : t.indexOf('</table>', i);
  let tabla = f < 0 ? '' : t.slice(i, f + 8).slice(0, 300000);
  if (total + tabla.length > 1500000) tabla = '';
  total += tabla.length;
  const programas = [];
  let foro = '';
  try {
    const vista = dom(await pagina('/course/view.php?id=' + encodeURIComponent(c.id)));
    for (const li of vista.querySelectorAll('li.activity')) {
      const a = li.querySelector('a[href*="/mod/"]');
      if (!a) continue;
      const url = new URL(a.getAttribute('href'), location.href);
      const nombre = texto(li.querySelector('.instancename') || a, 200);
      if (!foro && li.classList.contains('modtype_forum')) foro = url.searchParams.get('id') || '';
      if (li.classList.contains('modtype_resource') && programas.length < 3 && /programa|syllabus/i.test(nombre) && !/pauta|r[uú]brica|protocolo/i.test(nombre)) {
        const icono = li.querySelector('img');
        programas.push({id: Number(url.searchParams.get('id')), nombre: nombre, pdf: String(icono ? icono.getAttribute('src') : '').indexOf('/f/pdf') >= 0});
      }
    }
    if (foro) {
      const lista = dom(await pagina('/mod/forum/view.php?id=' + encodeURIComponent(foro)));
      let leidos = 0;
      for (const item of lista.querySelectorAll('[data-region="discussion-list-item"]')) {
        const a = item.querySelector('a[href*="discuss.php?d="]');
        const hora = item.querySelector('time[data-timestamp]');
        const cuando = hora ? Number(hora.getAttribute('data-timestamp')) : 0;
        if (!a || cuando < desde || leidos >= 8 || totalAvisos > 600000) continue;
        leidos++;
        const hilo = dom(await pagina(a.getAttribute('href')));
        const cuerpo = texto(hilo.querySelector('article .post-content-container'), 4000);
        totalAvisos += cuerpo.length;
        avisos.push({curso: Number(c.id), titulo: texto(a, 200), texto: cuerpo, publicado: cuando});
      }
    }
  } catch (e) {
    foro = '';
  }
  return {id: Number(c.id), nombre: String(c.fullname || '').slice(0, 300), corto: String(c.shortname || '').slice(0, 120), tabla: tabla, programas: programas};
};
const inscritos = (datos.courses || []).slice(0, 30);
for (let n = 0; n < inscritos.length; n += 4) {
  cursos.push(...await Promise.all(inscritos.slice(n, n + 4).map(leerCurso)));
}
const eventos = [];
const vistos = {};
const hoy = new Date();
for (let k = 0; k < 5; k++) {
  const m = new Date(hoy.getFullYear(), hoy.getMonth() + k, 1);
  let mes = null;
  try {
    mes = await ajax('core_calendar_get_calendar_monthly_view', {year: m.getFullYear(), month: m.getMonth() + 1, courseid: 1, categoryid: 0, includenavigation: false, mini: true, day: 1});
  } catch (e) {
    mes = null;
  }
  for (const w of (mes && mes.weeks) || []) {
    for (const d of w.days || []) {
      for (const e of d.events || []) {
        if (vistos[e.id] || eventos.length >= 300) continue;
        vistos[e.id] = 1;
        eventos.push({id: Number(e.id), curso: Number((e.course && e.course.id) || e.courseid || 0), nombre: String(e.name || '').slice(0, 200), modulo: String(e.modulename || '').slice(0, 40), tipo: String(e.eventtype || '').slice(0, 40), inicio: Number(e.timestart || 0), duracion: Number(e.timeduration || 0)});
      }
    }
  }
}
return JSON.stringify({cursos: cursos, eventos: eventos, avisos: avisos});
"""#

    // Solo lo que la parte web usa, recortado.
    static func texto(_ v: Any?, _ max: Int) -> String { String((v as? String ?? "").prefix(max)) }
    static func numero(_ v: Any?) -> Int { (v as? NSNumber)?.intValue ?? 0 }
    static func proyectar(_ datos: [String: Any]) -> [String: Any] {
        let cursos: [[String: Any]] = (datos["cursos"] as? [[String: Any]] ?? []).prefix(cursosMax).compactMap { c in
            let id = numero(c["id"])
            guard id > 0 else { return nil }
            let programas: [[String: Any]] = (c["programas"] as? [[String: Any]] ?? []).prefix(3).compactMap { p in
                let rid = numero(p["id"])
                guard rid > 0 else { return nil }
                return ["id": rid, "nombre": texto(p["nombre"], 200), "pdf": (p["pdf"] as? Bool) == true]
            }
            return ["id": id, "nombre": texto(c["nombre"], 300), "corto": texto(c["corto"], 120),
                    "tabla": texto(c["tabla"], tablaMax), "programas": programas]
        }
        let eventos: [[String: Any]] = (datos["eventos"] as? [[String: Any]] ?? []).prefix(300).map { e in
            ["id": numero(e["id"]), "curso": numero(e["curso"]), "nombre": texto(e["nombre"], 200),
             "modulo": texto(e["modulo"], 40), "tipo": texto(e["tipo"], 40),
             "inicio": numero(e["inicio"]), "duracion": numero(e["duracion"])]
        }
        let avisos: [[String: Any]] = (datos["avisos"] as? [[String: Any]] ?? []).prefix(240).map { a in
            ["curso": numero(a["curso"]), "titulo": texto(a["titulo"], 200), "texto": texto(a["texto"], 4000),
             "publicado": numero(a["publicado"])]
        }
        return ["cursos": cursos, "eventos": eventos, "avisos": avisos]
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
                case .success(let datos): call.resolve(datos)
                case .failure(let fallo): call.reject(fallo.mensaje, fallo.codigo)
                }
            }
            self.lectorAbierto = lector
            let nav = UINavigationController(rootViewController: lector)
            nav.presentationController?.delegate = lector
            base.present(nav, animated: true)
        }
    }

    // El programa del curso (un recurso de Moodle) en PDF, con la sesión que
    // quedó guardada al traer las notas. Solo el sitio de la lista, solo
    // mod/resource/view.php con un id numérico, redirecciones dentro del mismo
    // sitio y nada más grande que programaMax. Si no es PDF no se devuelve
    // (el lector de programas lee solo PDF).
    static let programaMax = 8 * 1024 * 1024
    @objc func descargarPrograma(_ call: CAPPluginCall) {
        let sitio = (call.getString("sitio") ?? "").lowercased()
        guard Self.sitios.contains(sitio) else { call.reject("Ese sitio no está permitido."); return }
        guard let recurso = call.getInt("recurso"), recurso > 0,
              let url = URL(string: "https://\(sitio)/mod/resource/view.php?id=\(recurso)&redirect=1") else {
            call.reject("Ese programa no existe."); return
        }
        DispatchQueue.main.async {
            Self.almacen().httpCookieStore.getAllCookies { todas in
                let propias = todas.filter { c in
                    let d = c.domain.hasPrefix(".") ? String(c.domain.dropFirst()) : c.domain
                    return sitio == d.lowercased() || sitio.hasSuffix("." + d.lowercased())
                }
                let guardia = GuardiaSitioMoodle(sitio: sitio, cookies: propias)
                let sesion = URLSession(configuration: .ephemeral, delegate: guardia, delegateQueue: nil)
                sesion.dataTask(with: guardia.pedido(url)) { datos, respuesta, _ in
                    sesion.finishTasksAndInvalidate()
                    let estado = (respuesta as? HTTPURLResponse)?.statusCode ?? 0
                    guard estado == 200, let datos, datos.count <= Self.programaMax,
                          respuesta?.url?.host?.lowercased() == sitio else {
                        call.reject("No pudimos bajar el programa.", "DESCARGA"); return
                    }
                    guard datos.starts(with: Array("%PDF-".utf8)) else {
                        call.reject("El programa no está en PDF.", "NO_PDF"); return
                    }
                    call.resolve(["base64": datos.base64EncodedString()])
                }.resume()
            }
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

// Las cookies de la sesión van solo al sitio, también tras una redirección; a
// otro sitio no se sigue.
final class GuardiaSitioMoodle: NSObject, URLSessionTaskDelegate {
    let sitio: String
    let cookies: [HTTPCookie]
    init(sitio: String, cookies: [HTTPCookie]) { self.sitio = sitio; self.cookies = cookies }
    func pedido(_ url: URL) -> URLRequest {
        var p = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30)
        p.httpShouldHandleCookies = false
        for (k, v) in HTTPCookie.requestHeaderFields(with: cookies) { p.setValue(v, forHTTPHeaderField: k) }
        return p
    }
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        guard let url = request.url, url.scheme == "https", url.host?.lowercased() == sitio else { completionHandler(nil); return }
        completionHandler(pedido(url))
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
    private let termino: (Result<[String: Any], FalloMoodle>) -> Void
    private var web: WKWebView!
    private let velo = UIView()
    private var leyendo = false
    private var terminado = false

    init(sitio: String, almacen: WKWebsiteDataStore, termino: @escaping (Result<[String: Any], FalloMoodle>) -> Void) {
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

        // «Leyendo tus cursos…» encima de la página mientras se lee.
        velo.frame = view.bounds
        velo.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        velo.backgroundColor = .systemBackground
        velo.isHidden = true
        let rueda = UIActivityIndicatorView(style: .large)
        rueda.startAnimating()
        let texto = UILabel()
        texto.text = "Leyendo tus cursos…"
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
        UIAccessibility.post(notification: .announcement, argument: "Leyendo tus cursos")
        webView.callAsyncJavaScript(GradeHubMoodlePlugin.lector, arguments: [:], in: nil, in: .defaultClient) { [weak self] r in
            guard let self, !self.terminado else { return }
            switch r {
            case .success(let v):
                guard let texto = v as? String, !texto.isEmpty else {
                    self.leyendo = false; self.velo.isHidden = true; return
                }
                guard texto.utf8.count <= GradeHubMoodlePlugin.respuestaMax,
                      let datos = texto.data(using: .utf8),
                      let leido = (try? JSONSerialization.jsonObject(with: datos)) as? [String: Any] else {
                    self.fin(.failure(.lectura)); return
                }
                self.fin(.success(GradeHubMoodlePlugin.proyectar(leido)))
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

    private func fin(_ resultado: Result<[String: Any], FalloMoodle>) {
        guard !terminado else { return }
        terminado = true
        web.stopLoading()
        web.navigationDelegate = nil
        dismiss(animated: true) { self.termino(resultado) }
    }
}
