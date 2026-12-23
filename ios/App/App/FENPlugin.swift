import Capacitor
import UIKit
import WebKit

// Docencia Web de la FEN dentro de la app (16-12-2026). Como Mi UC
// (PortalUCPlugin.swift): la persona entra en la página oficial de la FEN en
// un navegador aparte, con datos que no se guardan en disco. La app no lee la
// página de inicio de sesión: recién en Mis Cursos lee, con esa sesión, sus
// cursos, solemnes y programas, y después las notas de Registro Curricular.
// Al cerrar, la sesión FEN desaparece. No hay canal de la página hacia la app.
@objc(GradeHubFENPlugin)
public class GradeHubFENPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GradeHubFENPlugin"
    public let jsName = "GradeHubFEN"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "abrir", returnType: CAPPluginReturnPromise),
    ]

    private weak var abierto: FENViewController?

    @objc func abrir(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let vc = self.bridge?.viewController else { call.reject("Sin pantalla"); return }
            if self.abierto != nil { call.reject("Ya está abierto"); return }
            let fen = FENViewController { resultado in call.resolve(resultado) }
            self.abierto = fen
            let nav = UINavigationController(rootViewController: fen)
            nav.modalPresentationStyle = .pageSheet
            nav.isModalInPresentation = true
            vc.present(nav, animated: true)
        }
    }
}

enum FENPolitica {
    static let inicio = URL(string: "https://docenciaweb.fen.uchile.cl/")!
    static let notasURL = URL(string: "https://registrocurricular.fen.uchile.cl/SecretariaEstudios/MisNotas")!
    static let hostDocencia = "docenciaweb.fen.uchile.cl"
    static let hostRegistro = "registrocurricular.fen.uchile.cl"
    // Páginas de inicio o cierre de sesión: nunca se leen.
    static let rutasSinLectura: Set<String> = ["", "/", "/home/index", "/home/validaacceso", "/home/cierresesion", "/home/login", "/account/login"]

    static func navegacionPermitida(_ url: URL?) -> Bool {
        guard let url = url, url.scheme?.lowercased() == "https", let host = url.host?.lowercased() else { return false }
        return host == "fen.uchile.cl" || host.hasSuffix(".fen.uchile.cl")
    }
    static func subMarcoPermitido(_ url: URL?) -> Bool {
        if url?.absoluteString == "about:blank" { return true }
        return navegacionPermitida(url)
    }
    static func lecturaPermitida(_ url: URL?) -> Bool {
        guard navegacionPermitida(url), let url = url, let host = url.host?.lowercased(),
              host == hostDocencia || host == hostRegistro else { return false }
        return !rutasSinLectura.contains(url.path.lowercased())
    }
    static func esDocencia(_ url: URL?) -> Bool { lecturaPermitida(url) && url?.host?.lowercased() == hostDocencia }
    static func esRegistro(_ url: URL?) -> Bool { lecturaPermitida(url) && url?.host?.lowercased() == hostRegistro }

    // Lo que vuelve a la app: solo listas (celdas de tablas, cursos, PDFs).
    static func lista(_ v: Any?) -> [Any] { (v as? [Any]) ?? [] }

    // Cuerpo async que corre en la página de Docencia Web. Mismo texto que
    // GradeHubFEN.java (lo comprueba tests/fen-docencia.test.js) y sin barras
    // invertidas, para que se copie igual en Swift y Java.
    static let scriptDocencia = #"""
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const leer=async u=>{const r=await fetch(u,{credentials:'same-origin'});if(!r.ok)return null;return new DOMParser().parseFromString(await r.text(),'text/html');};
const filas=t=>[...t.querySelectorAll('tr')].slice(0,300).map(f=>[...f.children].slice(0,12).map(c=>X(c).slice(0,200)));
const mis=await leer('/Home/MisCursos');
if(!mis||mis.querySelector('form[action*="ValidaAcceso"]')||mis.querySelector('input[type="password"]'))return {estado:'login'};
const caja=mis.querySelector('#misClases')||mis.body;
const vistos={},cursos=[];
for(const a of caja.querySelectorAll('a[href*="DetalleCurso"]')){
  const u=new URL(a.getAttribute('href'),location.origin);
  const catedra=T(u.searchParams.get('Catedra')),seccion=T(u.searchParams.get('Seccion')),periodo=T(u.searchParams.get('Periodo'));
  const k=catedra+'/'+seccion+'/'+periodo;
  if(!catedra||vistos[k])continue;
  vistos[k]=1;
  const fila=a.closest('tr')||a.parentElement;
  cursos.push({catedra:catedra.slice(0,20),seccion:seccion.slice(0,5),periodo:periodo.slice(0,8),texto:fila?X(fila):X(a).slice(0,600)});
  if(cursos.length>=12)break;
}
const sol=await leer('/Home/SolemnesExamenes');
const solemnes=sol?[...sol.querySelectorAll('table')].slice(0,4).map(filas):[];
const programas=[];
let total=0;
for(const c of cursos){
  const p=await leer('/Curso/Programas?cod_catedra='+encodeURIComponent(c.catedra)+'&cod_seccion='+encodeURIComponent(c.seccion)+'&periodo='+encodeURIComponent(c.periodo));
  if(!p)continue;
  const a=[...p.querySelectorAll('a[href*="DescargaArchivos"]')].find(x=>/[.]pdf$/i.test(X(x)));
  if(!a)continue;
  const u=new URL(a.getAttribute('href'),location.origin);
  if(u.origin!==location.origin)continue;
  const r=await fetch(u.href,{credentials:'same-origin'});
  if(!r.ok)continue;
  const b=await r.blob();
  if(b.size>4194304||total+b.size>10485760)continue;
  const ini=new Uint8Array(await b.slice(0,4).arrayBuffer());
  if(String.fromCharCode(ini[0],ini[1],ini[2],ini[3])!=='%PDF')continue;
  const base64=await new Promise((ok,mal)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=mal;f.readAsDataURL(b);});
  total+=b.size;
  programas.push({catedra:c.catedra,seccion:c.seccion,periodo:c.periodo,base64});
}
return {estado:'ok',cursos,solemnes,programas};
"""#

    static let scriptRegistro = #"""
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const r=await fetch('/SecretariaEstudios/MisNotas',{credentials:'same-origin'});
if(!r.ok)return {estado:'error'};
const d=new DOMParser().parseFromString(await r.text(),'text/html');
const t=d.querySelector('#tHistorialAlumno');
if(!t)return {estado:d.querySelector('input[type="password"]')?'login':'vacio'};
return {estado:'ok',notas:[...t.querySelectorAll('tr')].slice(0,600).map(f=>[...f.children].slice(0,12).map(c=>X(c).slice(0,200)))};
"""#
}

final class FENViewController: UIViewController, WKNavigationDelegate {
    private var alTerminar: (([String: Any]) -> Void)?
    private let almacen = WKWebsiteDataStore.nonPersistent()
    private var webView: WKWebView!
    private let traer = UIButton(type: .system)
    private let aviso = UILabel()
    private let lugar = UILabel()
    private let cargando = UIActivityIndicatorView(style: .large)
    private var docencia: [String: Any]?
    private var leyendo = false
    private var irAlRegistro = false

    init(alTerminar: @escaping ([String: Any]) -> Void) {
        self.alTerminar = alTerminar
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("no se usa") }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .secondarySystemBackground
        let config = WKWebViewConfiguration()
        config.websiteDataStore = almacen
        config.allowsInlineMediaPlayback = false
        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.allowsLinkPreview = false
        webView.translatesAutoresizingMaskIntoConstraints = false

        navigationItem.leftBarButtonItem = UIBarButtonItem(title: "Cerrar", style: .plain, target: self, action: #selector(cerrar))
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
        aviso.text = "Tu clave la recibe la FEN. GradeHub no lee la página de inicio de sesión."

        var estilo = UIButton.Configuration.filled()
        estilo.title = "Traer lo que encontramos"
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

        cargando.hidesWhenStopped = true
        cargando.accessibilityLabel = "Cargando la página de la FEN"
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
        webView.load(URLRequest(url: FENPolitica.inicio))
    }

    private func actualizarLugar() {
        let host = webView?.url?.host ?? FENPolitica.inicio.host ?? ""
        lugar.text = "🔒 " + host
        lugar.sizeToFit()
        navigationController?.navigationBar.setNeedsLayout()
        lugar.accessibilityLabel = "Página de la FEN: " + host
        if webView?.isLoading == true { cargando.startAnimating() } else { cargando.stopAnimating() }
        traer.isEnabled = !leyendo && (docencia != nil || (!webView.isLoading && FENPolitica.esDocencia(webView.url)))
    }

    // ─── Navegación: solo páginas de la FEN ─────────────────────────────────
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let principal = action.targetFrame?.isMainFrame ?? true
        let ok = principal ? FENPolitica.navegacionPermitida(action.request.url)
                           : FENPolitica.subMarcoPermitido(action.request.url)
        if !ok {
            if principal { aviso.text = "Esa página no es de la FEN, así que no se abre acá." }
            decisionHandler(.cancel); return
        }
        if action.targetFrame == nil { webView.load(action.request); decisionHandler(.cancel); return }
        // Archivos (programas, certificados): no se descargan acá.
        decisionHandler(action.shouldPerformDownload ? .cancel : .allow)
    }

    func webView(_ webView: WKWebView, decidePolicyFor respuesta: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        decisionHandler(respuesta.canShowMIMEType ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) { actualizarLugar() }
    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) { actualizarLugar() }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        actualizarLugar()
        if docencia == nil && FENPolitica.esDocencia(webView.url) { leerDocencia(automatico: true) }
        else if irAlRegistro && FENPolitica.esRegistro(webView.url) { leerRegistro() }
        else if irAlRegistro && !FENPolitica.lecturaPermitida(webView.url) {
            // Registro Curricular pidió entrar de nuevo: se trae lo de Docencia Web.
            terminarCon(notas: nil)
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { actualizarLugar() }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        actualizarLugar()
        guard (error as NSError).code != NSURLErrorCancelled else { return }
        if irAlRegistro { terminarCon(notas: nil); return }
        aviso.text = "No pudimos abrir la página de la FEN. Revisa tu conexión."
    }

    // ─── Leer ───────────────────────────────────────────────────────────────
    private func leerDocencia(automatico: Bool) {
        let url = webView.url
        guard !leyendo, docencia == nil, FENPolitica.esDocencia(url) else { return }
        leyendo = true
        if !automatico { aviso.text = "Buscando tus cursos…" }
        actualizarLugar()
        webView.callAsyncJavaScript(FENPolitica.scriptDocencia, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil else { return }
            self.leyendo = false
            guard case .success(let valor) = resultado, let dic = valor as? [String: Any],
                  dic["estado"] as? String == "ok" else {
                if !automatico { self.aviso.text = "Todavía no encontramos tus cursos. Entra con tu cuenta FEN y espera un momento." }
                self.actualizarLugar(); return
            }
            self.docencia = dic
            self.irAlRegistro = true
            self.aviso.text = "Ahora tus notas de semestres pasados…"
            self.actualizarLugar()
            self.webView.load(URLRequest(url: FENPolitica.notasURL))
        }
    }

    private func leerRegistro() {
        guard !leyendo else { return }
        leyendo = true
        webView.callAsyncJavaScript(FENPolitica.scriptRegistro, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil else { return }
            self.leyendo = false
            if case .success(let valor) = resultado, let dic = valor as? [String: Any], dic["estado"] as? String == "ok" {
                self.terminarCon(notas: FENPolitica.lista(dic["notas"]))
            } else {
                self.terminarCon(notas: nil)
            }
        }
    }

    private func terminarCon(notas: [Any]?) {
        guard let d = docencia else { return }
        var r: [String: Any] = [
            "tipo": "fen",
            "cursos": FENPolitica.lista(d["cursos"]),
            "solemnes": FENPolitica.lista(d["solemnes"]),
            "programas": FENPolitica.lista(d["programas"]),
        ]
        if let n = notas { r["notas"] = n }
        terminar(r)
    }

    @objc private func tocarTraer() {
        if docencia != nil { terminarCon(notas: nil) } else { leerDocencia(automatico: false) }
    }

    @objc private func cerrar() { terminar(["cancelado": true]) }

    private func terminar(_ resultado: [String: Any]) {
        guard let fin = alTerminar else { return }
        alTerminar = nil
        webView.stopLoading()
        webView.navigationDelegate = nil
        // La sesión FEN no sobrevive: se borra todo lo que guardó la página.
        almacen.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) {}
        dismiss(animated: true) { fin(resultado) }
    }
}
