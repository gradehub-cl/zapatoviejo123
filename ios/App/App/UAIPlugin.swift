import Capacitor
import UIKit
import WebKit

// «Traer todo desde Mi UAI» (30-12-2026). La persona entra con su cuenta UAI en
// una vista web aparte de la de GradeHub; la clave, la passkey o el código de
// la app de autenticación van solo a Microsoft y esta app no lee esas páginas.
// Con la sesión abierta, `lector` (un texto fijo) pide a la misma intranet los
// ramos, sus notas y programas, el horario y la Situación Académica. Después,
// si se puede, Webcursos aporta fechas y avisos con el lector de MoodlePlugin.
//
// Solo lectura: GET de páginas, y los mismos pedidos que hace la intranet al
// tocar la lupa de un ramo o su programa. No se devuelve el nombre ni el RUT.
// La sesión usa el almacén de Webcursos: es la misma cuenta Microsoft, y se
// borra igual («Cerrar sesión de Webcursos» o salir de GradeHub).
@objc(GradeHubUAIPlugin)
public class GradeHubUAIPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GradeHubUAIPlugin"
    public let jsName = "GradeHubUAI"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "abrir", returnType: CAPPluginReturnPromise),
    ]

    private weak var abierto: UAIViewController?

    @objc func abrir(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let vc = self.bridge?.viewController else { call.reject("Sin pantalla"); return }
            if self.abierto != nil { call.reject("Ya está abierto"); return }
            let uai = UAIViewController { resultado in call.resolve(resultado) }
            self.abierto = uai
            let nav = UINavigationController(rootViewController: uai)
            nav.modalPresentationStyle = .pageSheet
            // Al ir a la app de autenticación y volver, un roce no debe cerrarla.
            nav.isModalInPresentation = true
            vc.present(nav, animated: true)
        }
    }
}

enum UAIPolitica {
    static let inicio = URL(string: "https://intranet.uai.cl/Account/SignIn")!
    static let webcursos = URL(string: "https://webc.uai.cl/my/")!
    static let hostIntranet = "intranet.uai.cl"
    static let hostWebcursos = "webc.uai.cl"

    // El inicio de sesión pasa por varios sitios de Microsoft, así que se
    // permite navegar por https; leer, solo en los dos sitios de la UAI.
    static func navegacionPermitida(_ url: URL?) -> Bool {
        let esquema = url?.scheme?.lowercased()
        return esquema == "https" || url?.absoluteString == "about:blank"
    }
    static func esIntranet(_ url: URL?) -> Bool {
        guard let url = url, url.scheme?.lowercased() == "https", url.host?.lowercased() == hostIntranet else { return false }
        return !url.path.lowercased().hasPrefix("/account")
    }
    static func esWebcursos(_ url: URL?) -> Bool {
        url?.scheme?.lowercased() == "https" && url?.host?.lowercased() == hostWebcursos
    }

    // Moodle marca con `notloggedin` toda página sin sesión.
    static let haySesionWebcursos = "!!document.body && document.body.id.indexOf('page-') === 0 && !document.body.classList.contains('notloggedin') && !document.querySelector('input[type=password]')"

    static func lista(_ v: Any?) -> [Any] { (v as? [Any]) ?? [] }

    // Cuerpo async que corre en la intranet. Sin barras invertidas, para que
    // se copie igual en Java (lo revisa tests/uai-intranet.test.js).
    static let lector = #"""
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{if(!n)return '';const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const dom=h=>new DOMParser().parseFromString(h,'text/html');
const dentro=u=>{const x=new URL(u,location.href);return x.origin===location.origin&&x.pathname.toLowerCase().indexOf('/webpages/')===0;};
const leer=async u=>{const r=await fetch(u,{credentials:'same-origin'});return r.ok&&dentro(r.url)?dom(await r.text()):null;};
const RUTA='/WebPages/MisRamos/';
const mis=await leer(RUTA+'MisRamos.aspx');
if(!mis)return {estado:'login'};
const campos=d=>{
  const b=new URLSearchParams();
  for(const e of d.querySelectorAll('form input,form select,form textarea')){
    const t=(e.type||'').toLowerCase();
    if(!e.name||['image','submit','button','file','reset'].includes(t))continue;
    if((t==='checkbox'||t==='radio')&&!e.checked)continue;
    b.append(e.name,e.value);
  }
  return b;
};
const enviar=(ruta,b,ajax)=>fetch(ruta,{method:'POST',credentials:'same-origin',headers:Object.assign({'Content-Type':'application/x-www-form-urlencoded; charset=utf-8'},ajax?{'X-MicrosoftAjax':'Delta=true'}:{}),body:b.toString()});
const detalle=async (pag,gestor,id,valor)=>{
  const b=campos(pag.d),panel=gestor+'RTMPanel';
  b.set('ctl00$ToolkitScriptManager1',panel+'|'+panel);
  b.set(gestor.split('$').join('_')+'_ClientState',JSON.stringify({AjaxTargetControl:id,Value:valor}));
  b.set('__EVENTTARGET',panel);b.set('__EVENTARGUMENT','');b.set('__ASYNCPOST','true');
  try{
    const r=await enviar(pag.ruta,b,true);
    return r.ok&&dentro(r.url)?dom((await r.text()).split('|hiddenField|')[0]):null;
  }catch(e){return null;}
};
const codigo=d=>[...d.querySelectorAll('script:not([src])')].map(s=>s.textContent).join(' ');
const valorDe=(js,id)=>{const i=js.indexOf("['"+id+"','");if(i<0)return '';return js.slice(i,js.indexOf(']',i)).split("'")[5]||'';};
const ramosDe=(d,ruta,control)=>{
  const t=d&&d.querySelector('table[id$="'+control+'_RadGrid1_ctl00"]');
  if(!t)return [];
  const js=codigo(d),pag={d,ruta};
  return [...t.rows].slice(0,150).filter(f=>f.cells.length>=8&&f.querySelector('a[id$="_targetControl"]')).map(f=>{
    const c=[...f.cells].map(x=>X(x).slice(0,200)),a=f.querySelector('a[id$="_targetControl"]'),p=f.querySelector('input[name$="imgPdfSylabous"]');
    return {sigla:c[1],seccion:c[2],nombre:c[3],periodo:c[4],resultado:c[5],pag,control,ancla:a.id,valor:valorDe(js,a.id),boton:p?p.name:''};
  });
};
const actuales=ramosDe(mis,RUTA+'MisRamos.aspx','wucMisRamos1');
const hist=ramosDe(await leer(RUTA+'MisRamosHistorico.aspx'),RUTA+'MisRamosHistorico.aspx','wucMisRamosHistorico1');
const ultimos=hist.filter(r=>r.periodo===hist[0].periodo);
const lista=actuales.concat(ultimos).slice(0,24);
const clases=[];
const jsMis=codigo(mis);
for(const td of [...mis.querySelectorAll('td[id^="ctl00_wucHorario1_"]')].slice(0,120)){
  const p=td.id.split('_');
  if(p.length!==5||!X(td)||clases.length>=48)continue;
  const d=await detalle({d:mis,ruta:RUTA+'MisRamos.aspx'},'ctl00$wucHorario1$RadToolTipManager1',td.id,valorDe(jsMis,td.id)||p[2]);
  const t=d&&d.querySelector('table.tblTTHorarioSeccion'),o={};
  if(t)for(const f of t.rows)if(f.cells.length>1)o[X(f.cells[0]).toLowerCase()]=X(f.cells[1]).slice(0,120);
  clases.push({sigla:X(td).slice(0,20),dia:Number(p[3]),modulo:Number(p[4]),tipo:o.tipo||'',seccion:o['sección']||'',profesor:o.instructor||'',horario:o.horario||'',sala:o.sala||''});
}
const ramos=[];
let total=0;
for(const r of lista){
  const o={sigla:r.sigla,seccion:r.seccion,nombre:r.nombre,periodo:r.periodo,resultado:r.resultado,actual:actuales.includes(r),notas:[],base64:''};
  if(r.valor){
    const d=await detalle(r.pag,'ctl00$ContentPlaceHolder1$'+r.control+'$RadToolTipManager1',r.ancla,r.valor);
    const t=d&&[...d.querySelectorAll('table.rgMasterTable')].find(x=>x.rows.length&&X(x.rows[0]).toLowerCase().indexOf('descripci')>=0);
    if(t)o.notas=[...t.rows].slice(1,81).filter(f=>f.cells.length===4).map(f=>[...f.cells].map(c=>X(c).slice(0,160)));
  }
  if(r.boton){
    try{
      const b=campos(r.pag.d);
      b.set('__EVENTTARGET',r.boton);b.set('__EVENTARGUMENT','');
      const p=await enviar(r.pag.ruta,b,false),x=p.ok&&dentro(p.url)&&(p.headers.get('content-type')||'').toLowerCase().indexOf('pdf')>=0?await p.blob():null;
      if(x&&x.size<=4194304&&total+x.size<=12582912){
        const n=new Uint8Array(await x.slice(0,4).arrayBuffer());
        if(String.fromCharCode(n[0],n[1],n[2],n[3])==='%PDF'){
          o.base64=await new Promise((ok,mal)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=mal;f.readAsDataURL(x);});
          total+=x.size;
        }
      }
    }catch(e){o.base64='';}
  }
  ramos.push(o);
}
const semestres=[];
const sit=await leer('/WebPages/SituacionAcademica/SituacionAcademica.aspx');
if(sit){
  let titulo='';
  for(const n of sit.querySelectorAll('h2.heading-section-ms,table.tbl-inscripciones')){
    if(n.tagName==='H2'){titulo=X(n).slice(0,80);continue;}
    if(semestres.length<40)semestres.push({titulo,filas:[...n.rows].slice(1,60).map(f=>[...f.cells].slice(0,9).map(c=>X(c).slice(0,200)))});
  }
}
return {estado:'ok',ramos,clases,semestres};
"""#
}

final class UAIViewController: UIViewController, WKNavigationDelegate {
    private var alTerminar: (([String: Any]) -> Void)?
    private var webView: WKWebView!
    private let lugar = UILabel()
    private let aviso = UILabel()
    private let boton = UIButton(type: .system)
    private let velo = UIView()
    private let veloTexto = UILabel()
    private let cargando = UIActivityIndicatorView(style: .medium)
    private var intranet: [String: Any]?
    private var leyendo = false
    // Cada lectura tiene su número: una respuesta o un plazo viejo no cuenta.
    private var turno = 0
    private var fallosWebcursos = 0

    init(alTerminar: @escaping ([String: Any]) -> Void) {
        self.alTerminar = alTerminar
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("no se usa") }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .secondarySystemBackground
        let config = WKWebViewConfiguration()
        config.websiteDataStore = GradeHubMoodlePlugin.almacen()
        config.allowsInlineMediaPlayback = false
        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = true
        webView.translatesAutoresizingMaskIntoConstraints = false

        navigationItem.leftBarButtonItem = UIBarButtonItem(title: "Cerrar", style: .plain, target: self, action: #selector(cerrar))
        navigationItem.rightBarButtonItem = UIBarButtonItem(customView: cargando)
        cargando.hidesWhenStopped = true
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
        aviso.text = "Tu clave la recibe Microsoft, no GradeHub. Si la passkey no funciona acá, elige otra forma de iniciar sesión, como la app de autenticación."

        var estilo = UIButton.Configuration.filled()
        estilo.title = "Seguir sin Webcursos"
        estilo.cornerStyle = .large
        estilo.buttonSize = .large
        boton.configuration = estilo
        boton.isHidden = true
        boton.addTarget(self, action: #selector(seguirSinWebcursos), for: .touchUpInside)

        let pie = UIStackView(arrangedSubviews: [aviso, boton])
        pie.axis = .vertical
        pie.spacing = 8
        pie.isLayoutMarginsRelativeArrangement = true
        pie.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 10, leading: 16, bottom: 10, trailing: 16)
        pie.translatesAutoresizingMaskIntoConstraints = false

        velo.backgroundColor = .systemBackground
        velo.isHidden = true
        velo.translatesAutoresizingMaskIntoConstraints = false
        let rueda = UIActivityIndicatorView(style: .large)
        rueda.startAnimating()
        veloTexto.font = UIFont.preferredFont(forTextStyle: .body)
        veloTexto.adjustsFontForContentSizeCategory = true
        veloTexto.textColor = .secondaryLabel
        veloTexto.numberOfLines = 0
        veloTexto.textAlignment = .center
        let pila = UIStackView(arrangedSubviews: [rueda, veloTexto])
        pila.axis = .vertical
        pila.spacing = 12
        pila.alignment = .center
        pila.translatesAutoresizingMaskIntoConstraints = false
        velo.addSubview(pila)

        view.addSubview(webView)
        view.addSubview(pie)
        view.addSubview(velo)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: pie.topAnchor),
            pie.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            pie.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            // Con el teclado abierto, el pie queda encima y no tapa el campo.
            pie.bottomAnchor.constraint(equalTo: view.keyboardLayoutGuide.topAnchor),
            boton.heightAnchor.constraint(greaterThanOrEqualToConstant: 44),
            velo.topAnchor.constraint(equalTo: webView.topAnchor),
            velo.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            velo.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            velo.bottomAnchor.constraint(equalTo: webView.bottomAnchor),
            pila.centerYAnchor.constraint(equalTo: velo.centerYAnchor),
            pila.leadingAnchor.constraint(equalTo: velo.leadingAnchor, constant: 24),
            pila.trailingAnchor.constraint(equalTo: velo.trailingAnchor, constant: -24),
        ])
        actualizarLugar()
        webView.load(URLRequest(url: UAIPolitica.inicio))
    }

    private func actualizarLugar() {
        let host = webView?.url?.host ?? UAIPolitica.hostIntranet
        lugar.text = "🔒 " + host
        lugar.sizeToFit()
        navigationController?.navigationBar.setNeedsLayout()
        lugar.accessibilityLabel = "Página abierta: " + host
        if webView?.isLoading == true { cargando.startAnimating() } else { cargando.stopAnimating() }
    }

    private func mostrarVelo(_ texto: String) {
        veloTexto.text = texto
        velo.isHidden = false
        // La página de abajo no se toca ni se lee con VoiceOver mientras tanto.
        webView.accessibilityElementsHidden = true
        UIAccessibility.post(notification: .announcement, argument: texto)
    }
    private func quitarVelo() {
        velo.isHidden = true
        webView.accessibilityElementsHidden = false
    }
    private func plazo(_ segundos: TimeInterval, _ accion: @escaping () -> Void) {
        let mio = turno
        DispatchQueue.main.asyncAfter(deadline: .now() + segundos) { [weak self] in
            guard let self = self, self.alTerminar != nil, self.turno == mio else { return }
            accion()
        }
    }

    // ─── Navegación ─────────────────────────────────────────────────────────
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard UAIPolitica.navegacionPermitida(action.request.url) else {
            if action.targetFrame?.isMainFrame ?? true {
                aviso.text = "Esa opción abre otra app y acá no funciona. Elige otra forma de iniciar sesión, como el código de la app de autenticación."
            }
            decisionHandler(.cancel); return
        }
        if action.targetFrame == nil { webView.load(action.request); decisionHandler(.cancel); return }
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
        if intranet == nil {
            if UAIPolitica.esIntranet(webView.url) { leerIntranet() }
        } else { revisarWebcursos() }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { fallo(error) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { fallo(error) }
    private func fallo(_ error: Error) {
        actualizarLugar()
        let e = error as NSError
        // 102: una navegación que cancelamos arriba. No es una falla de la página.
        guard e.code != NSURLErrorCancelled, !(e.domain == "WebKitErrorDomain" && e.code == 102) else { return }
        if intranet != nil { terminarCon(webcursos: nil); return }
        aviso.text = "No pudimos abrir la página de la UAI. Revisa tu conexión, cierra y vuelve a intentarlo."
    }
    // iOS puede botar la página mientras la persona está en la app de
    // autenticación: sin esto quedaba en blanco.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        turno += 1
        leyendo = false
        if intranet != nil { terminarCon(webcursos: nil); return }
        quitarVelo()
        webView.load(URLRequest(url: UAIPolitica.inicio))
    }

    // ─── Leer ───────────────────────────────────────────────────────────────
    private func leerIntranet() {
        guard !leyendo, intranet == nil else { return }
        leyendo = true
        turno += 1
        let mio = turno
        mostrarVelo("Leyendo tus ramos, notas y programas. Puede tardar medio minuto.")
        // Una intranet que no responde no deja a nadie esperando sin salida.
        plazo(150) { [weak self] in self?.lecturaFallida() }
        webView.callAsyncJavaScript(UAIPolitica.lector, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, self.turno == mio else { return }
            guard case .success(let valor) = resultado, let dic = valor as? [String: Any] else { self.lecturaFallida(); return }
            guard dic["estado"] as? String == "ok" else {
                // Todavía no hay sesión: la persona sigue en la página.
                self.turno += 1
                self.leyendo = false
                self.quitarVelo(); return
            }
            self.intranet = dic
            self.leyendo = false
            self.pedirWebcursos()
        }
    }

    private func lecturaFallida() {
        turno += 1
        leyendo = false
        quitarVelo()
        aviso.text = "No pudimos leer la intranet. Cierra y vuelve a intentarlo en un rato."
        UIAccessibility.post(notification: .announcement, argument: aviso.text)
    }

    // Webcursos es un complemento: si falla o la persona lo salta, lo de la
    // intranet llega igual.
    private func pedirWebcursos() {
        turno += 1
        aviso.text = "Lo de la intranet ya está. Webcursos suma fechas y avisos."
        boton.isHidden = false
        mostrarVelo("Ahora las fechas y avisos de Webcursos…")
        webView.load(URLRequest(url: UAIPolitica.webcursos))
        // Si Microsoft vuelve a preguntar algo, hay que ver la página.
        vigilarWebcursos()
        plazo(12) { [weak self] in
            guard let self = self, !self.leyendo else { return }
            self.quitarVelo()
            self.aviso.text = "Si Webcursos pide entrar, usa la misma cuenta. También puedes seguir sin Webcursos."
        }
    }

    // Tras entrar, Webcursos puede quedar en una página que nunca avisa que
    // terminó de cargar: se mira cada dos segundos si ya hay sesión.
    private func vigilarWebcursos() {
        plazo(2) { [weak self] in
            guard let self = self, !self.leyendo else { return }
            self.revisarWebcursos()
            self.vigilarWebcursos()
        }
    }
    private func revisarWebcursos() {
        guard !leyendo, UAIPolitica.esWebcursos(webView.url) else { return }
        webView.evaluateJavaScript(UAIPolitica.haySesionWebcursos, in: nil, in: .defaultClient) { [weak self] r in
            guard let self = self, self.alTerminar != nil, case .success(let v) = r, (v as? Bool) == true else { return }
            self.leerWebcursos()
        }
    }

    private func leerWebcursos() {
        guard !leyendo else { return }
        leyendo = true
        turno += 1
        let mio = turno
        // Sin el velo parecía que no pasaba nada (prueba de Lucas, 1-1-2027).
        mostrarVelo("Leyendo las fechas y avisos de Webcursos. Puede tardar medio minuto.")
        aviso.text = "Lo de la intranet ya está. Puedes seguir sin esperar a Webcursos."
        plazo(120) { [weak self] in self?.terminarCon(webcursos: nil) }
        webView.callAsyncJavaScript(GradeHubMoodlePlugin.lector, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, self.turno == mio else { return }
            guard case .success(let valor) = resultado, let texto = valor as? String, !texto.isEmpty else {
                // La página cambió a medio leer o todavía no hay sesión: se
                // intenta de nuevo, pero nunca sin fin.
                self.fallosWebcursos += 1
                guard self.fallosWebcursos < 4 else { self.terminarCon(webcursos: nil); return }
                self.turno += 1
                self.leyendo = false
                self.vigilarWebcursos()
                self.plazo(8) { [weak self] in self?.quitarVelo() }
                return
            }
            guard texto.utf8.count <= GradeHubMoodlePlugin.respuestaMax, let datos = texto.data(using: .utf8),
                  let leido = (try? JSONSerialization.jsonObject(with: datos)) as? [String: Any] else {
                self.terminarCon(webcursos: nil); return
            }
            self.terminarCon(webcursos: GradeHubMoodlePlugin.proyectar(leido))
        }
    }

    // ─── Cerrar ─────────────────────────────────────────────────────────────
    private func terminarCon(webcursos: [String: Any]?) {
        guard let d = intranet else { return }
        var r: [String: Any] = [
            "tipo": "uai",
            "ramos": UAIPolitica.lista(d["ramos"]),
            "clases": UAIPolitica.lista(d["clases"]),
            "semestres": UAIPolitica.lista(d["semestres"]),
        ]
        if let w = webcursos { r["webcursos"] = w }
        terminar(r)
    }
    @objc private func seguirSinWebcursos() { terminarCon(webcursos: nil) }
    @objc private func cerrar() { terminar(["cancelado": true]) }

    private func terminar(_ resultado: [String: Any]) {
        guard let fin = alTerminar else { return }
        alTerminar = nil
        webView.stopLoading()
        webView.navigationDelegate = nil
        dismiss(animated: true) { fin(resultado) }
    }
}
