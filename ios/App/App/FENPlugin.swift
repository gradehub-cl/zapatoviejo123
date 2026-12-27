import Capacitor
import UIKit
import WebKit

// Docencia Web de la FEN dentro de la app (16-12-2026), igual que Mi UC
// (PortalUCPlugin.swift; Lucas, 26-12-2026: «mismo estilo, diseño,
// animaciones»). La persona escribe su usuario y clave FEN en un formulario
// propio. La clave vive solo en memoria mientras dura la hoja, se escribe
// únicamente en el formulario de entrada de https://docenciaweb.fen.uchile.cl y,
// si lo pide, en el de https://registrocurricular.fen.uchile.cl, y se borra al
// cerrar: nunca llega a GradeHub ni queda guardada. Con esa sesión, en un
// navegador aparte que no guarda nada en disco, la app lee sus cursos,
// solemnes y programas, y después las notas de Registro Curricular. No hay
// canal de la página hacia la app.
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
            fen.usar(acento: PortalUCViewController.color(call.getString("color")), sobre: PortalUCViewController.color(call.getString("colorTexto")))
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
    static let registroInicio = URL(string: "https://registrocurricular.fen.uchile.cl/")!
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
    static func enRegistro(_ url: URL?) -> Bool { navegacionPermitida(url) && url?.host?.lowercased() == hostRegistro }

    // Cualquier página de Docencia Web ya cargada: el script pregunta por Mis
    // Cursos y solo ahí se sabe si hay sesión. Después de entrar, la FEN puede
    // dejar a la persona en la misma dirección del inicio de sesión.
    static func enDocencia(_ url: URL?) -> Bool { navegacionPermitida(url) && url?.host?.lowercased() == hostDocencia }

    // El usuario va sin dominio: si escriben el correo, se le quita.
    static func usuarioFEN(_ escrito: String) -> String {
        let u = escrito.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let arroba = u.firstIndex(of: "@") else { return u }
        let dominio = u[u.index(after: arroba)...].lowercased()
        return dominio == "uchile.cl" || dominio.hasSuffix(".uchile.cl") ? String(u[..<arroba]) : u
    }
    // Recibe la clave como argumento (nunca pegada en el código) y comprueba
    // por sí mismo dónde corre y a dónde manda el formulario. Con `enviar`
    // falso solo dice si el formulario sigue ahí. Se busca el formulario por su
    // destino y no por el campo de clave: todas las páginas de Docencia Web
    // traen otro, oculto, para firmar el Código de Ética (visto 26-12-2026).
    static let scriptLogin = #"""
const esLaFEN=d=>{try{const u=new URL(d,location.href);return u.protocol==='https:'&&u.host===location.host&&['docenciaweb.fen.uchile.cl','registrocurricular.fen.uchile.cl'].includes(u.host);}catch(e){return false;}};
if(!esLaFEN(location.href))return 'otro-sitio';
const form=document.querySelector('form[action*="ValidaAcceso"]');
if(!form)return 'sin-form';
if(!enviar)return 'form';
if(!esLaFEN(form.getAttribute('action')))return 'otro-destino';
const user=form.querySelector('input[name="username"]'),pw=form.querySelector('input[name="password"]');
if(!user||!pw)return 'sin-usuario';
const poner=(el,v)=>{
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,v);
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
};
poner(user,usuario);
poner(pw,clave);
const boton=form.querySelector('button[type="submit"], input[type="submit"]');
if(boton)boton.click();else form.requestSubmit();
return 'enviado';
"""#

    // Lo que vuelve a la app: solo listas (celdas de tablas, cursos, PDFs).
    static func lista(_ v: Any?) -> [Any] { (v as? [Any]) ?? [] }

    // Cuerpo async que corre en la página de Docencia Web. Mismo texto que
    // GradeHubFEN.java (lo comprueba tests/fen-docencia.test.js) y sin barras
    // invertidas, para que se copie igual en Swift y Java.
    static let scriptDocencia = #"""
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const leer=async u=>{try{const r=await fetch(u,{credentials:'same-origin'});if(!r.ok)return null;return new DOMParser().parseFromString(await r.text(),'text/html');}catch(e){return null;}};
const filas=t=>[...t.querySelectorAll('tr')].slice(0,300).map(f=>[...f.children].slice(0,12).map(c=>X(c).slice(0,200)));
const mis=await leer('/Home/MisCursos');
if(!mis)return {estado:'error'};
if(mis.querySelector('form[action*="ValidaAcceso"]'))return {estado:'login'};
const zona=mis.querySelector('#misClases');
const caja=zona&&zona.querySelector('a[href*="DetalleCurso"]')?zona:mis.body;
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
  let r=null;
  try{r=await fetch(u.href,{credentials:'same-origin'});}catch(e){}
  if(!r||!r.ok)continue;
  const b=await r.blob();
  if(b.size>4194304||total+b.size>10485760)continue;
  const ini=new Uint8Array(await b.slice(0,4).arrayBuffer());
  if(String.fromCharCode(ini[0],ini[1],ini[2],ini[3])!=='%PDF')continue;
  const base64=await new Promise((ok,mal)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=mal;f.readAsDataURL(b);});
  total+=b.size;
  programas.push({catedra:c.catedra,seccion:c.seccion,periodo:c.periodo,base64});
}
return {estado:'ok',cursos,solemnes,programas,forma:'clases:'+(zona?1:0)+' enlaces:'+mis.querySelectorAll('a[href*="DetalleCurso"]').length+' cursos:'+cursos.length+' tablas:'+solemnes.length+' programas:'+programas.length};
"""#

    // Registro Curricular contestó con error al pedir las notas de entrada (cuenta
    // real, 26-12-2026). Se usa la tabla de la página ya abierta y, si no está,
    // se pasa por el inicio y se pide de nuevo. Devuelve los códigos que vio.
    static let scriptRegistro = #"""
const ESP=new RegExp('['+String.fromCharCode(32,9,10,13,160)+']+','g');
const T=s=>String(s==null?'':s).replace(ESP,' ').trim();
const X=n=>{const w=n.ownerDocument.createTreeWalker(n,4),p=[];while(w.nextNode())p.push(w.currentNode.nodeValue);return T(p.join(' '));};
const NOTAS='/SecretariaEstudios/MisNotas',vio=[];
let login=false,abrio=false;
const pedir=async u=>{
  try{
    const r=await fetch(u,{credentials:'same-origin'});
    vio.push(r.status);
    if(!r.ok)return null;
    const d=new DOMParser().parseFromString(await r.text(),'text/html');
    login=!!d.querySelector('form[action*="ValidaAcceso"]');
    return d;
  }catch(e){vio.push('red');return null;}
};
const tabla=d=>d&&d.querySelector('#tHistorialAlumno');
const notas=async u=>{const d=await pedir(u);if(d&&!login)abrio=true;return tabla(d);};
let t=tabla(document);
if(t)vio.push('abierta');
if(!t)t=await notas(NOTAS);
if(!t){
  const inicio=await pedir('/');
  const a=inicio&&[...inicio.querySelectorAll('a[href*="MisNotas"]')][0];
  const u=a?new URL(a.getAttribute('href'),location.origin):null;
  t=await notas(u&&u.origin===location.origin?u.href:NOTAS);
}
const forma='notas:'+vio.join(',');
if(!t)return {estado:login?'login':abrio?'vacio':'error',forma};
return {estado:'ok',forma,notas:[...t.querySelectorAll('tr')].slice(0,600).map(f=>[...f.children].slice(0,12).map(c=>X(c).slice(0,200)))};
"""#
}

final class FENViewController: UIViewController, WKNavigationDelegate, UITextFieldDelegate {
    private var alTerminar: (([String: Any]) -> Void)?
    private let almacen = WKWebsiteDataStore.nonPersistent()
    private var webView: WKWebView!
    private let traer = UIButton(type: .system)
    private let aviso = UILabel()
    private let lugar = UILabel()
    private let cargando = UIActivityIndicatorView(style: .large)
    private var docencia: [String: Any]?
    // Cada página que empieza a cargar anula la lectura de la anterior.
    private var generacion = 0
    private var leyendo = false
    private var lecturasFallidas = 0
    private var irAlRegistro = false
    private var porElInicio = false
    private var enviadoAlRegistro = false
    // Con usuario y clave: solo en memoria, y se borran en `terminar`.
    private var usuario: String?
    private var clave: String?
    private var enviado = false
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
    private static let nombresPasos = ["Entrar a la FEN", "Tus ramos, fechas y programas", "Tus semestres pasados"]
    private var filasPasos: [(UIImageView, UIActivityIndicatorView, UILabel)] = []
    // Por dónde pasó, sin datos de la persona: nombres de estado y cantidades.
    private var pasos: [String] = []
    private func anotar(_ paso: String) { if pasos.count < 40 { pasos.append(paso) } }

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
        aviso.text = "Tu clave va de tu teléfono a la FEN. GradeHub no la guarda."

        var estilo = UIButton.Configuration.filled()
        estilo.title = "Traer lo que encontramos"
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
        armarFormulario()
    }

    // ─── Formulario y pasos: los mismos de Mi UC (PortalUCPlugin.swift) ─────
    private var acento = UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0x2d / 255, green: 0xd4 / 255, blue: 0xbf / 255, alpha: 1)
        : UIColor(red: 0x0d / 255, green: 0x7a / 255, blue: 0x6b / 255, alpha: 1) }
    private var sobreAcento = UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0x04 / 255, green: 0x23 / 255, blue: 0x1e / 255, alpha: 1) : .white }
    func usar(acento a: UIColor?, sobre b: UIColor?) {
        guard let a = a, let b = b else { return }
        acento = a
        sobreAcento = b
    }
    private func texto(_ t: String, _ estilo: UIFont.TextStyle, negrita: Bool = false) -> UILabel {
        let l = UILabel()
        l.text = t
        let base = UIFont.preferredFont(forTextStyle: estilo)
        l.font = negrita ? UIFontMetrics(forTextStyle: estilo).scaledFont(for: .systemFont(ofSize: base.pointSize, weight: .bold)) : base
        l.adjustsFontForContentSizeCategory = true
        l.numberOfLines = 0
        return l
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
        let titulo = texto("Conecta tu cuenta FEN", .title2, negrita: true)
        titulo.accessibilityTraits = .header
        titulo.textAlignment = .center
        let explica = texto("Entra una vez y GradeHub arma tu semestre solo.", .body)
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
            filaCampo(campoUsuario, "Usuario de Docencia Web", icono: "person"), raya,
            filaCampo(campoClave, "Clave FEN", icono: "lock", extra: verClave),
        ]
        let campos = UIStackView(arrangedSubviews: filasCampos)
        campos.axis = .vertical

        // El error va en una caja roja sobre los campos, igual que en Mi UC: en
        // letra chica bajo ellos no se veía (Lucas, 26-12-2026).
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
        principal.title = "Traer todo"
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

        let traeTitulo = texto("Lo que traemos", .footnote)
        traeTitulo.textColor = .secondaryLabel
        traeTitulo.accessibilityTraits = .header
        let filasTrae: [UIView] = [
            filaTrae("Tus ramos, secciones y horario", icono: "calendar"),
            filaTrae("Las fechas de tus solemnes y exámenes", icono: "bell"),
            filaTrae("Tus semestres pasados con sus notas", icono: "clock.arrow.circlepath"),
            filaTrae("Los programas que subió tu profe", icono: "doc.text"),
        ]
        let trae = UIStackView(arrangedSubviews: filasTrae)
        trae.axis = .vertical
        trae.spacing = 12
        trae.isLayoutMarginsRelativeArrangement = true
        trae.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 14, leading: 14, bottom: 14, trailing: 14)

        let promesa = texto("Tu clave va directo de tu teléfono a los sitios de la FEN (Docencia Web y Registro Curricular). No pasa por GradeHub y no se guarda: se borra al terminar.", .footnote)
        promesa.textColor = .secondaryLabel
        let candado = simbolo("lock.shield", .footnote, color: .secondaryLabel)
        let partesNota: [UIView] = [candado, promesa]
        let nota = UIStackView(arrangedSubviews: partesNota)
        nota.spacing = 8
        nota.alignment = .top
        let ajena = texto("Es una función de GradeHub, no de la FEN.", .footnote)
        ajena.textColor = .secondaryLabel
        ajena.textAlignment = .center

        let tarjetaCampos = tarjeta(campos), tarjetaTrae = tarjeta(trae)
        let bloques: [UIView] = [cabeza, cajaError, tarjetaCampos, entrar, nota, traeTitulo, tarjetaTrae, ajena]
        let pila = UIStackView(arrangedSubviews: bloques)
        pila.axis = .vertical
        pila.spacing = 12
        pila.setCustomSpacing(24, after: cabeza)
        pila.setCustomSpacing(16, after: tarjetaCampos)
        pila.setCustomSpacing(28, after: nota)
        pila.setCustomSpacing(6, after: traeTitulo)
        pila.setCustomSpacing(20, after: tarjetaTrae)
        pila.isLayoutMarginsRelativeArrangement = true
        pila.directionalLayoutMargins = NSDirectionalEdgeInsets(top: 28, leading: 20, bottom: 28, trailing: 20)
        pila.translatesAutoresizingMaskIntoConstraints = false
        formulario.addSubview(pila)

        // Mientras la app recorre las páginas sola, la página queda tapada.
        velo.backgroundColor = .systemBackground
        velo.isHidden = true
        velo.translatesAutoresizingMaskIntoConstraints = false
        let encabezado = texto("Trayendo tus datos desde la FEN", .title3, negrita: true)
        encabezado.accessibilityTraits = .header
        let centro = UIStackView(arrangedSubviews: [encabezado])
        centro.axis = .vertical
        centro.spacing = 14
        centro.setCustomSpacing(20, after: encabezado)
        for nombre in Self.nombresPasos {
            let icono = UIImageView()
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
        if let ultima = centro.arrangedSubviews.last { centro.setCustomSpacing(20, after: ultima) }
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
        lugar.text = "Docencia Web FEN"
        lugar.sizeToFit()
    }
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
            nombre.superview?.accessibilityValue = hecho ? "listo" : (ahora ? "en curso" : "pendiente")
        }
    }
    func textFieldShouldReturn(_ textField: UITextField) -> Bool {
        if textField === campoUsuario { campoClave.becomeFirstResponder() } else { entrarConClave() }
        return true
    }
    private func errorEnFormulario(_ t: String) {
        borrarCredenciales()
        vigia += 1
        webView.stopLoading()
        formulario.isHidden = false
        velo.isHidden = true
        lugar.text = "Docencia Web FEN"
        lugar.sizeToFit()
        mostrarError(t)
    }
    private func mostrarError(_ t: String) {
        errorLogin.text = t
        cajaError.isHidden = false
        // A la vista aunque el formulario haya quedado desplazado.
        view.layoutIfNeeded()
        formulario.scrollRectToVisible(cajaError.convert(cajaError.bounds, to: formulario).insetBy(dx: 0, dy: -12), animated: false)
        UINotificationFeedbackGenerator().notificationOccurred(.error)
        UIAccessibility.post(notification: .announcement, argument: t)
    }
    @objc private func entrarConClave() {
        let u = FENPolitica.usuarioFEN(campoUsuario.text ?? "")
        let c = campoClave.text ?? ""
        guard !u.isEmpty, !c.isEmpty else {
            mostrarError("Escribe tu usuario y tu clave de Docencia Web.")
            return
        }
        let repite = intento > 0
        intento += 1
        let este = intento
        enviado = false
        lecturasFallidas = 0
        docencia = nil
        irAlRegistro = false
        porElInicio = false
        enviadoAlRegistro = false
        // La clave no queda escrita en la pantalla.
        campoClave.text = nil
        cajaError.isHidden = true
        view.endEditing(true)
        formulario.isHidden = true
        velo.isHidden = false
        if repite { anotar("reintento") }
        progreso("Entrando a la FEN…", paso: 0)
        vigilarEntrada(este)
        let partir = { [weak self] in
            guard let self = self, self.alTerminar != nil, este == self.intento else { return }
            self.usuario = u
            self.clave = c
            self.webView.load(URLRequest(url: FENPolitica.inicio))
        }
        // Tras un rechazo, el intento nuevo parte sin la sesión anterior, igual
        // que si se cerrara y abriera la ventana.
        guard repite else { partir(); return }
        webView.stopLoading()
        almacen.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast, completionHandler: partir)
    }
    // «Entrar a la FEN» no puede quedar pensando: a los segundos se cuenta que
    // va lenta y, si no entra, se vuelve al formulario con el motivo.
    private func vigilarEntrada(_ este: Int) {
        let sigue: () -> Bool = { [weak self] in
            guard let self = self else { return false }
            return self.alTerminar != nil && este == self.intento && self.pasoActual == 0 && !self.velo.isHidden
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + PortalUCPolitica.esperaEntradaAviso) { [weak self] in
            if sigue() { self?.veloTexto.text = "La FEN está respondiendo lento. Seguimos intentando…" }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + PortalUCPolitica.esperaEntradaMax) { [weak self] in
            guard let self = self, sigue() else { return }
            self.anotar("entrada:sin-respuesta")
            self.errorEnFormulario("La FEN no terminó de abrir tu cuenta. Inténtalo de nuevo en un momento.")
        }
    }
    private func borrarCredenciales() {
        usuario = nil
        clave = nil
        campoClave.text = nil
    }
    // Lo que la app va haciendo sola. Si pasa un minuto sin avanzar, se
    // muestra la página para que la persona siga a mano.
    private func progreso(_ t: String, paso: Int) {
        pintarPasos(paso)
        aviso.text = t
        veloTexto.text = t
        vigia += 1
        let esta = vigia
        guard !velo.isHidden else { return }
        UIAccessibility.post(notification: .announcement, argument: t)
        DispatchQueue.main.asyncAfter(deadline: .now() + 60) { [weak self] in
            guard let self = self, self.alTerminar != nil, esta == self.vigia, !self.velo.isHidden else { return }
            self.anotar("vigia")
            // Con los ramos ya leídos no se pierde nada: se entregan.
            if self.docencia != nil { self.terminarCon(notas: nil); return }
            self.revelar("Está tardando más de lo normal. Puedes seguir acá, en la página de la FEN, o tocar «Traer lo que encontramos».")
        }
    }
    private func revelar(_ t: String) {
        aviso.text = t
        velo.isHidden = true
        actualizarLugar()
        UIAccessibility.post(notification: .announcement, argument: t)
    }

    private func actualizarLugar() {
        guard formulario.isHidden else { return }
        let host = webView?.url?.host ?? FENPolitica.inicio.host ?? ""
        lugar.text = "🔒 " + host
        lugar.sizeToFit()
        navigationController?.navigationBar.setNeedsLayout()
        lugar.accessibilityLabel = "Página de la FEN: " + host
        // Bajo el velo ya hay una rueda por paso.
        if webView?.isLoading == true && velo.isHidden { cargando.startAnimating() } else { cargando.stopAnimating() }
        traer.isEnabled = !leyendo && (docencia != nil || (!webView.isLoading && FENPolitica.enDocencia(webView.url)))
    }

    // ─── Entrar ─────────────────────────────────────────────────────────────
    // La primera vez escribe usuario y clave en el formulario de la FEN y lo
    // envía. Si el formulario vuelve a aparecer, la FEN los rechazó: no se
    // reintenta (varios intentos fallidos podrían bloquear la cuenta).
    private func entrarEnElLogin() {
        guard FENPolitica.enDocencia(webView.url), let u = usuario, let c = clave else { return }
        let enviar = !enviado
        // Se marca antes de correr: el envío cambia de página y su respuesta
        // puede llegar después de que cargue la siguiente.
        enviado = true
        let esta = generacion
        webView.callAsyncJavaScript(FENPolitica.scriptLogin, arguments: ["usuario": u, "clave": c, "enviar": enviar],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, self.usuario != nil else { return }
            var estado = ""
            if case .success(let valor) = resultado, let e = valor as? String { estado = e }
            self.anotar("login:" + (estado.isEmpty ? "error" : estado))
            // Sin respuesta al enviar: la página cambió antes de contestar.
            if estado == "enviado" || (enviar && estado.isEmpty) { return }
            // La página ya cambió: decide la siguiente.
            guard esta == self.generacion else { return }
            switch estado {
            case "sin-form":
                self.leerDocencia(automatico: true)
            case "form":
                self.errorEnFormulario("Usuario o clave incorrectos. La FEN no los aceptó: revísalos e inténtalo de nuevo.")
            default:
                self.revelar("La FEN te pide entrar en su página. Hazlo acá y seguimos solos.")
            }
        }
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

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        generacion += 1
        leyendo = false
        actualizarLugar()
    }
    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) { actualizarLugar() }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        actualizarLugar()
        if irAlRegistro {
            if FENPolitica.enRegistro(webView.url) { leerRegistro() }
            // Registro Curricular pidió entrar de nuevo: se trae lo que hay.
            else { anotar("registro:afuera"); terminarCon(notas: nil) }
            return
        }
        guard docencia == nil, FENPolitica.enDocencia(webView.url) else { return }
        if usuario != nil { entrarEnElLogin() } else if formulario.isHidden { leerDocencia(automatico: true) }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { falloDeCarga(error) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { falloDeCarga(error) }
    private func falloDeCarga(_ error: Error) {
        actualizarLugar()
        // Un archivo cancelado (102) o una página que reemplaza a otra no son fallas.
        let e = error as NSError
        guard e.code != NSURLErrorCancelled, e.code != 102, alTerminar != nil else { return }
        anotar("red")
        if irAlRegistro { terminarCon(notas: nil); return }
        if velo.isHidden { aviso.text = "No pudimos abrir la página de la FEN. Revisa tu conexión." }
        else { errorEnFormulario("No pudimos abrir la página de la FEN. Revisa tu conexión e inténtalo de nuevo.") }
    }

    // ─── Leer ───────────────────────────────────────────────────────────────
    private func leerDocencia(automatico: Bool) {
        guard !leyendo, docencia == nil, FENPolitica.enDocencia(webView.url) else { return }
        leyendo = true
        progreso("Leyendo tus ramos, fechas y programas…", paso: 1)
        actualizarLugar()
        let esta = generacion
        webView.callAsyncJavaScript(FENPolitica.scriptDocencia, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            // Si la página cambió, lee la siguiente.
            guard let self = self, self.alTerminar != nil, esta == self.generacion else { return }
            self.leyendo = false
            var dic: [String: Any] = [:]
            if case .success(let valor) = resultado, let d = valor as? [String: Any] { dic = d }
            let estado = dic["estado"] as? String ?? "excepcion"
            self.anotar("docencia:" + estado)
            guard estado == "ok" else {
                self.sinDocencia(estado, automatico: automatico)
                return
            }
            if let forma = dic["forma"] as? String { self.anotar(String(forma.prefix(120))) }
            self.docencia = dic
            self.seguirAlRegistro()
        }
    }
    private func sinDocencia(_ estado: String, automatico: Bool) {
        actualizarLugar()
        if velo.isHidden {
            // La persona está en la página: entrando, o tocó «Traer».
            aviso.text = automatico ? "Entra con tu cuenta FEN y seguimos solos."
                : estado == "login" ? "Todavía no entras a Docencia Web. Entra con tu cuenta FEN y espera un momento."
                : "No pudimos leer tus cursos. Espera un momento e inténtalo de nuevo."
            return
        }
        if estado == "login" {
            errorEnFormulario("La FEN no abrió tu sesión. Revisa tu usuario y clave e inténtalo de nuevo.")
        } else if lecturasFallidas < 1 {
            lecturasFallidas += 1
            let esta = generacion
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in
                guard let self = self, self.alTerminar != nil, esta == self.generacion else { return }
                self.leerDocencia(automatico: true)
            }
        } else {
            // Entró, pero Mis Cursos no responde: las notas pueden salir igual.
            docencia = [:]
            seguirAlRegistro()
        }
    }
    private func seguirAlRegistro() {
        irAlRegistro = true
        progreso("Ahora tus semestres pasados…", paso: 2)
        actualizarLugar()
        webView.load(URLRequest(url: FENPolitica.notasURL))
    }

    private func leerRegistro() {
        guard !leyendo else { return }
        leyendo = true
        let esta = generacion
        webView.callAsyncJavaScript(FENPolitica.scriptRegistro, arguments: [:], in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil, esta == self.generacion else { return }
            self.leyendo = false
            var dic: [String: Any] = [:]
            if case .success(let valor) = resultado, let d = valor as? [String: Any] { dic = d }
            let estado = dic["estado"] as? String ?? "excepcion"
            if let forma = dic["forma"] as? String { self.anotar(String(forma.prefix(60))) }
            if estado != "ok" && !self.porElInicio {
                // Segunda y última vuelta: abrir el inicio de verdad, que puede
                // preparar la sesión con sus propias redirecciones.
                self.porElInicio = true
                self.anotar("registro:" + estado + "-inicio")
                self.webView.load(URLRequest(url: FENPolitica.registroInicio))
                return
            }
            if estado == "login" && !self.enviadoAlRegistro && self.usuario != nil {
                self.anotar("registro:login-entrar")
                self.entrarAlRegistro()
                return
            }
            self.anotar("registro:" + estado)
            self.terminarCon(notas: estado == "ok" ? FENPolitica.lista(dic["notas"]) : nil)
        }
    }

    // Registro Curricular tiene su propia entrada, con el mismo formulario y la
    // misma cuenta que Docencia Web (visto 26-12-2026). Si no reconoce la sesión
    // se entra ahí una sola vez, con lo que la persona ya escribió.
    private func entrarAlRegistro() {
        guard FENPolitica.enRegistro(webView.url), let u = usuario, let c = clave else { terminarCon(notas: nil); return }
        enviadoAlRegistro = true
        progreso("Entrando a tus notas…", paso: 2)
        let esta = generacion
        webView.callAsyncJavaScript(FENPolitica.scriptLogin, arguments: ["usuario": u, "clave": c, "enviar": true],
                                    in: nil, in: .defaultClient) { [weak self] resultado in
            guard let self = self, self.alTerminar != nil else { return }
            var estado = ""
            if case .success(let valor) = resultado, let e = valor as? String { estado = e }
            // Enviado, o la página cambió antes de contestar: sigue la próxima.
            if estado == "enviado" || estado.isEmpty || esta != self.generacion { return }
            self.anotar("registro-login:" + estado)
            self.terminarCon(notas: nil)
        }
    }

    private func terminarCon(notas: [Any]?) {
        guard let d = docencia else { return }
        var r: [String: Any] = [
            "tipo": "fen",
            "cursos": FENPolitica.lista(d["cursos"]),
            "solemnes": FENPolitica.lista(d["solemnes"]),
            "programas": FENPolitica.lista(d["programas"]),
            "pasos": pasos.joined(separator: " > "),
        ]
        if let n = notas { r["notas"] = n }
        terminar(r)
    }

    @objc private func tocarTraer() {
        anotar("manual")
        if docencia != nil { terminarCon(notas: nil) } else { leerDocencia(automatico: false) }
    }

    @objc private func cerrar() { terminar(["cancelado": true]) }

    private func terminar(_ resultado: [String: Any]) {
        guard let fin = alTerminar else { return }
        alTerminar = nil
        borrarCredenciales()
        campoUsuario.text = nil
        webView.stopLoading()
        webView.navigationDelegate = nil
        // La sesión FEN no sobrevive: se borra todo lo que guardó la página.
        almacen.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) {}
        dismiss(animated: true) { fin(resultado) }
    }
}
