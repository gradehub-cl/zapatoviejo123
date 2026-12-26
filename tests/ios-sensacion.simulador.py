from pathlib import Path
import shutil,re,json,tempfile,argparse
parser=argparse.ArgumentParser(description='Prepara XCTest aislado, con datos sintéticos y red bloqueada. Ejecuta ios:preparar antes.');parser.add_argument('--raiz',type=Path,default=Path(__file__).resolve().parents[1]);args=parser.parse_args();root=args.raiz.resolve();qa=Path(tempfile.mkdtemp(prefix='gh-nativa-ui-'))
app=qa/'App'
shutil.copytree(root/'ios/App',app,ignore=shutil.ignore_patterns('build','xcuserdata','Firma.local.xcconfig'))
shutil.copy2(root/'ios/debug.xcconfig',qa/'debug.xcconfig')
public=app/'App/public'
pack=app/'CapApp-SPM/Package.swift';s=pack.read_text();s=re.sub(r'path: "[^"]*/node_modules/', 'path: "'+str((root/'node_modules').resolve())+'/',s);pack.write_text(s)
state={'ramos':[{'id':'qa-ramo','nombre':'Curso sintético','sigla':'SYN101','creditos':10,'color':'#0d7a6b','categorias':[{'id':'qa-prueba','nombre':'Prueba','peso':50,'notas':[{'id':'qa-nota','nombre':'Prueba','peso':1,'valor':5.2}]},{'id':'qa-controles','nombre':'Controles','peso':50,'slots':10,'notas':[]}]}],'historial':[],'userName':'Estudiante sintético','careerSemestre':1,'carrera':'ING-PC','tenant':'uc','onboardingDone':True,'modo':'sistema','sortMode':'manual'}
# Suficientes ramos para que Inicio se desplace: sin eso no se puede probar el scroll.
state['ramos']+=[{'id':f'qa-extra-{i}','nombre':f'Ramo extra {i}','sigla':f'SYN20{i}','creditos':10,'color':'#2F45C4','categorias':[{'id':f'qa-e{i}','nombre':'Prueba','peso':60,'notas':[{'id':f'qa-en{i}','nombre':'Prueba','peso':1,'valor':4.5}]},{'id':f'qa-x{i}','nombre':'Examen','peso':40,'notas':[]}]} for i in range(1,9)]
fixture='''<script>
// El recorrido de bienvenida tapa Inicio en una instalación limpia y esconde el resto a XCUITest.
localStorage.setItem('gradehub_tutorial_visto','{"saltado":1}');localStorage.setItem('gradehub_sombras','0');localStorage.setItem('gradehub_v1',JSON.stringify(ESTADO));localStorage.setItem('gradehub_cache_owner','11111111-2222-4333-8444-555555555555');
if(window.__QA_OFFLINE)Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});
const qaUsuario={id:'11111111-2222-4333-8444-555555555555',user_metadata:{full_name:'Estudiante sintético'}};
const qaFallo={data:null,error:{message:'Sin red sintética',code:'PGRST202'}};
function qaCadena(){return new Proxy({}, {get:(t,k)=>k==='then'?(a,b)=>Promise.resolve(qaFallo).then(a,b):()=>qaCadena()})}
window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:window.__QA_SIN_SESION?null:{user:qaUsuario}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),mfa:{getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:'aal1'}})}},rpc:async()=>qaFallo,from:()=>qaCadena()})};
window.__qaIniciado=performance.now();
async function qaEstado(){if(typeof prefersDark!=='function')return;const barra=await Capacitor.Plugins.StatusBar.getInfo();document.title='QA modo '+(prefersDark()?'oscuro':'claro')+' barra '+barra.style+' movimiento '+(matchMedia('(prefers-reduced-motion:reduce)').matches?'reducido':'completo');window.webkit?.messageHandlers?.qa?.postMessage({evento:'estado',titulo:document.title,barra})}setInterval(()=>qaEstado().catch(()=>{}),1000);
const qaM=matchMedia('(prefers-reduced-motion:reduce)');function qaMovimiento(){window.webkit?.messageHandlers?.qa?.postMessage({evento:'movimiento',reducido:qaM.matches,animacion:getComputedStyle(document.querySelector('.scroll')).animationName,transicion:getComputedStyle(document.querySelector('.scroll')).transitionDuration})}qaM.addEventListener('change',qaMovimiento);
const qaArranque=new MutationObserver(()=>{if(!document.getElementById('arranque')){qaArranque.disconnect();requestAnimationFrame(()=>requestAnimationFrame(()=>window.webkit?.messageHandlers?.qa?.postMessage({evento:'lista',ms:performance.now(),sinSesion:!!window.__QA_SIN_SESION})))}});qaArranque.observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',()=>{
 window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>setTimeout(async()=>window.webkit?.messageHandlers?.qa?.postMessage({evento:'apariencia',oscuro:prefersDark(),barra:await Capacitor.Plugins.StatusBar?.getInfo()}),400));
 document.addEventListener('click',()=>setTimeout(()=>window.webkit?.messageHandlers?.qa?.postMessage({evento:'clic',foco:document.activeElement?.tagName,ramo:document.getElementById('screen-ramo').className,clases:document.documentElement.className,alto:innerHeight}),100));
 const real=soltarSplash;soltarSplash=()=>{window.webkit?.messageHandlers?.qa?.postMessage({evento:'splash',ms:performance.now(),lista:!!document.querySelector('#screen-home.active,#screen-auth.active,#screen-loading.active')});return real()};
 setTimeout(qaMovimiento,700);
 setTimeout(()=>window.webkit?.messageHandlers?.qa?.postMessage({evento:'vista',ms:performance.now(),modo:getComputedStyle(document.documentElement).getPropertyValue('--bg'),seleccionSigla:getComputedStyle(document.getElementById('ramo-subtitulo')).webkitUserSelect,alto:innerHeight}),1000);
});
document.addEventListener('DOMContentLoaded',()=>{
 // Traza de cada desplazamiento: qué zona se movió, hasta dónde llegó y si la página se corrió con ella.
 const nombre=e=>e===document||e===document.documentElement?'PAGINA':e.id?'#'+e.id:'.'+[...e.classList].join('.')+'<'+(e.closest('.screen')?.id||e.parentElement?.id||'');
 const zonas=new Map();let fin=0;
 const cerrar=()=>{for(const [e,z] of zonas){const n=e===document?document.documentElement:e;window.webkit?.messageHandlers?.qa?.postMessage({evento:'scroll',zona:nombre(e),ini:z.p[0]?.[1],tope:Math.round(n.scrollTop),max:n.scrollHeight-n.clientHeight,altos:[...z.altos],puntos:z.p,pagina:[scrollX,scrollY,document.body.scrollTop,Math.round(document.querySelector('.app').getBoundingClientRect().top)],alto:innerHeight,visual:Math.round(visualViewport.height)});}zonas.clear();};
 document.addEventListener('scroll',ev=>{const e=ev.target,n=e===document?document.documentElement:e;if(!zonas.has(e))zonas.set(e,{p:[],altos:new Set()});const z=zonas.get(e);z.altos.add(n.scrollHeight);z.p.push([Math.round(performance.now()),Math.round(n.scrollTop)]);clearTimeout(fin);fin=setTimeout(cerrar,350);},{capture:true,passive:true});
});
</script>'''.replace('ESTADO',json.dumps(state,ensure_ascii=False))
p=public/'index.html';s=p.read_text();s=re.sub(r'<script async src="https://www.googletagmanager.com/[^>]+></script>','',s);s=re.sub(r'<script src="(?:supabase.js|https://cdn.jsdelivr.net/npm/@supabase/supabase-js[^\"]*)"[^>]*>\s*</script>',fixture,s);assert 'qaCadena' in s;s=s.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="connect-src \'none\';">');p.write_text(s)
p=app/'App/MainViewController.swift';s=p.read_text().replace('import Capacitor','import Capacitor\nimport WebKit');s=s.replace('class MainViewController: CAPBridgeViewController {','class MainViewController: CAPBridgeViewController {\n    private let recorder = QARecorder()')
s=s.replace('        bridge?.registerPluginInstance(GradeHubWidgetsPlugin())','''        bridge?.registerPluginInstance(GradeHubWidgetsPlugin())
        let offline = ProcessInfo.processInfo.arguments.contains("-qaOffline")
        let sinSesion = ProcessInfo.processInfo.arguments.contains("-qaSinSesion")
        webView?.configuration.userContentController.addUserScript(WKUserScript(source: "window.__QA_OFFLINE=\\(offline);window.__QA_SIN_SESION=\\(sinSesion);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView?.configuration.userContentController.add(recorder, name: "qa")''')
s+='''
class QARecorder: NSObject, WKScriptMessageHandler {
 func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
  guard var payload=message.body as? [String:Any] else {return};payload["movimientoNativo"]=UIAccessibility.isReduceMotionEnabled;guard let data=try? JSONSerialization.data(withJSONObject:payload) else {return}
  let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("qa.jsonl")
  if !FileManager.default.fileExists(atPath: url.path) { FileManager.default.createFile(atPath: url.path, contents: nil) }
  if let handle = try? FileHandle(forWritingTo: url) { handle.seekToEndOfFile(); handle.write(data); handle.write(Data([10]));try? handle.close() }
 }
}
''';p.write_text(s)
ui=app/'UITests';ui.mkdir();(ui/'NativeUI.swift').write_text('''import XCTest
final class NativeUI: XCTestCase {
 let app = XCUIApplication(bundleIdentifier: "cl.gradehub.nativeqa")
 func foto(_ nombre:String){let a=XCTAttachment(screenshot:XCUIScreen.main.screenshot());a.name=nombre;a.lifetime = .keepAlways;add(a)}
 func testPantallas() throws {
  continueAfterFailure=false;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));foto("inicio")
  app.buttons["Inicio"].press(forDuration:1.2);XCTAssertFalse(app.menuItems["Copiar"].exists);XCTAssertFalse(app.buttons["Copiar"].exists);XCTAssertFalse(app.menuItems["Copy"].exists)
  let curso=app.buttons.matching(NSPredicate(format:"label CONTAINS %@", "Curso sintético")).firstMatch
  XCTAssertTrue(curso.waitForExistence(timeout:5));curso.tap();foto("ficha")

  let grupo=app.buttons.matching(NSPredicate(format:"label CONTAINS %@", "Controles")).firstMatch
  let cabecera=app.buttons["Volver"].frame
  XCTAssertTrue(grupo.exists);grupo.tap()
  XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de")).firstMatch.waitForExistence(timeout:5))
  var ultimo=app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de")).allElementsBoundByIndex.last!
  for _ in 0..<8 {if ultimo.isHittable {break};app.swipeUp();ultimo=app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de")).allElementsBoundByIndex.last!}
  XCTAssertEqual(app.buttons["Volver"].frame.minY,cabecera.minY,accuracy:1)
  XCTAssertTrue(ultimo.isHittable);ultimo.tap();XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout:5));foto("editor-teclado")

  let campo=app.textFields.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de")).firstMatch
  XCTAssertTrue(campo.exists);XCTAssertLessThanOrEqual(campo.frame.maxY,app.keyboards.firstMatch.frame.minY-4)
  campo.typeText("5,7")
  app.buttons["Volver"].tap();foto("tras-volver");XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:5))
  // Ajustes ya no está tras el avatar: es la pestaña Perfil, con su buscador.
  app.buttons["Perfil"].tap();Thread.sleep(forTimeInterval:1);foto("hoja")
  let buscar=app.searchFields.firstMatch
  XCTAssertTrue(buscar.waitForExistence(timeout:5));buscar.tap();XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout:5));XCTAssertLessThanOrEqual(buscar.frame.maxY,app.keyboards.firstMatch.frame.minY-4);if app.buttons["Continue"].exists {app.buttons["Continue"].tap()};foto("hoja-teclado")

 }
 func punto(_ x:CGFloat,_ y:CGFloat)->XCUICoordinate {app.coordinate(withNormalizedOffset:.zero).withOffset(CGVector(dx:x,dy:y))}
 func deslizar(_ x0:CGFloat,_ y0:CGFloat,_ x1:CGFloat,_ y1:CGFloat,_ v:XCUIGestureVelocity = .fast,_ quieto:TimeInterval=0){
  punto(x0,y0).press(forDuration:0.02,thenDragTo:punto(x1,y1),withVelocity:v,thenHoldForDuration:quieto);Thread.sleep(forTimeInterval:0.9)
 }
 func boton(_ texto:String)->XCUIElement {app.buttons.matching(NSPredicate(format:"label CONTAINS %@",texto)).firstMatch}
 // Exacto: la frase bajo el saludo también puede nombrar el ramo.
 var fila:XCUIElement {app.buttons.matching(NSPredicate(format:"label == %@","Curso sintético")).firstMatch}
 func abrirRamo(){fila.tap();XCTAssertTrue(app.buttons["Volver"].waitForExistence(timeout:5));Thread.sleep(forTimeInterval:0.7)}
 func enFicha()->Bool {app.buttons["Volver"].exists&&app.buttons["Volver"].isHittable}
 // Los gestos que cualquier app de iPhone tiene: volver deslizando, subir
 // tocando la hora y deshacer un paso con la pestaña activa.
 func testGestos(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:2)
  let ancho=app.frame.width,alto=app.frame.height,curso=fila,arriba=curso.frame.minY
  app.swipeUp();Thread.sleep(forTimeInterval:1);XCTAssertLessThan(curso.frame.minY,arriba-40,"Inicio se desplaza");foto("g1-inicio-abajo")
  punto(70,24).tap();Thread.sleep(forTimeInterval:1.2);XCTAssertEqual(curso.frame.minY,arriba,accuracy:2,"tocar la hora sube");foto("g2-hora")
  app.swipeUp();Thread.sleep(forTimeInterval:1);app.buttons["Inicio"].tap();Thread.sleep(forTimeInterval:1.2);XCTAssertEqual(curso.frame.minY,arriba,accuracy:2,"la pestaña activa sube")
  abrirRamo();deslizar(3,alto*0.5,ancho*0.8,alto*0.5);XCTAssertFalse(enFicha(),"vuelve desde el borde");foto("g3-borde")
  abrirRamo();deslizar(ancho*0.45,alto*0.55,ancho*0.95,alto*0.55);XCTAssertFalse(enFicha(),"vuelve desde el medio")
  abrirRamo();deslizar(3,alto*0.5,ancho*0.35,alto*0.5,.slow,0.4);XCTAssertTrue(enFicha(),"a medio camino y quieto, se queda");foto("g4-se-queda")
  app.swipeUp();XCTAssertTrue(enFicha(),"un scroll no saca de la ficha")
  app.buttons["Inicio"].tap();Thread.sleep(forTimeInterval:1);XCTAssertFalse(enFicha(),"la pestaña activa sale del ramo")
  app.buttons["Perfil"].tap();Thread.sleep(forTimeInterval:1)
  let opcion=boton("Apariencia");for _ in 0..<3 {if opcion.isHittable {break};app.swipeUp()};opcion.tap();Thread.sleep(forTimeInterval:0.8);foto("g5-apariencia")
  XCTAssertTrue(app.buttons["Oscuro"].exists);deslizar(3,alto*0.6,ancho*0.8,alto*0.6);XCTAssertFalse(app.buttons["Oscuro"].exists,"la sección de Ajustes vuelve a Perfil");XCTAssertTrue(boton("Apariencia").isHittable,"y Perfil queda a la vista");foto("g6-ajustes")
 }
 // No comprueba: deja fotos de cada pantalla y hoja, con y sin teclado, para mirarlas.
 func testRecorrido(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:2)
  let ancho=app.frame.width,alto=app.frame.height
  punto(ancho*0.5,alto*0.4).press(forDuration:0.02,thenDragTo:punto(ancho*0.5,alto*0.75),withVelocity:.slow,thenHoldForDuration:0.1);foto("r1-tiron-inicio")
  for t in ["Agenda","Estadísticas","Perfil"] {if app.buttons[t].exists {app.buttons[t].tap();Thread.sleep(forTimeInterval:1);foto("r2-"+t);app.swipeUp();Thread.sleep(forTimeInterval:0.8);foto("r2-"+t+"-abajo")}}
  app.buttons["Inicio"].tap();abrirRamo();foto("r3-ficha")
  for b in ["Simular","Opciones del ramo"] {let x=b=="Simular" ? boton(b) : app.descendants(matching:.any).matching(NSPredicate(format:"label == %@",b)).firstMatch;if x.exists {if !x.isHittable {app.swipeDown()};x.tap();Thread.sleep(forTimeInterval:1);foto("r4-"+b);let campo=app.textFields.firstMatch;if campo.exists&&campo.isHittable {campo.tap();Thread.sleep(forTimeInterval:1.2);foto("r4-"+b+"-teclado")};for c in ["Cancelar","Cerrar"] {let k=app.buttons[c].firstMatch;if k.exists&&k.isHittable {k.tap();break}};Thread.sleep(forTimeInterval:0.8)}}
  XCUIDevice.shared.orientation = .landscapeLeft;Thread.sleep(forTimeInterval:1.5);foto("r5-ficha-acostado");XCUIDevice.shared.orientation = .portrait;Thread.sleep(forTimeInterval:1.5);foto("r6-ficha-de-vuelta")
 }
 // Lanza la lista fuerte, como el pulgar apurado, en cada pestaña, la ficha y las hojas.
 // La traza queda en qa.jsonl (evento «scroll»); mira además un video: el corte de un
 // cuadro no sale en los números.
 func lanzar(_ veces:Int,_ abajo:Bool=true){
  let w=app.frame.width,h=app.frame.height
  for _ in 0..<veces {punto(w*0.5,abajo ? h*0.78 : h*0.3).press(forDuration:0,thenDragTo:punto(w*0.5,abajo ? h*0.28 : h*0.8),withVelocity:XCUIGestureVelocity(4200),thenHoldForDuration:0)}
  Thread.sleep(forTimeInterval:1.6)
 }
 func testScroll(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:2)
  for t in ["Inicio","Agenda","Estadísticas","Amigos","Perfil"] {
   guard app.buttons[t].exists else {continue}
   if t != "Inicio" {app.buttons[t].tap();Thread.sleep(forTimeInterval:1.2)}
   foto("s-"+t+"-1");lanzar(1);foto("s-"+t+"-2");lanzar(4);foto("s-"+t+"-3-fin");lanzar(1);foto("s-"+t+"-4-tope");lanzar(5,false);foto("s-"+t+"-5-arriba")
  }
  for op in ["Académico","Apariencia","Datos"] {
   app.buttons["Perfil"].tap();Thread.sleep(forTimeInterval:0.8)
   let x=boton(op);for _ in 0..<5 {if x.isHittable {break};app.swipeUp()}
   guard x.exists,x.isHittable else {print("QA SCROLL sin \\(op)");continue}
   x.tap();Thread.sleep(forTimeInterval:1);lanzar(1);foto("s-aj-"+op+"-1");lanzar(3);foto("s-aj-"+op+"-fin");lanzar(4,false);foto("s-aj-"+op+"-arriba")
   deslizar(3,app.frame.height*0.6,app.frame.width*0.8,app.frame.height*0.6)
  }
  app.buttons["Inicio"].tap();Thread.sleep(forTimeInterval:0.8);lanzar(3,false);abrirRamo()
  foto("s-ficha-1");lanzar(1);foto("s-ficha-2");lanzar(3);foto("s-ficha-fin");lanzar(4,false);foto("s-ficha-arriba")
  let simular=boton("Simular");if simular.exists&&simular.isHittable {simular.tap();Thread.sleep(forTimeInterval:1);lanzar(3);foto("s-simular-fin")}
 }
 // El campo sube junto con el teclado; la barra «listo» sale solo con el numérico.
 func volcar(_ nombre:String){let a=XCTAttachment(string:app.debugDescription);a.name=nombre;a.lifetime = .keepAlways;add(a)}
 func testTeclado(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:2)
  let alto=app.frame.height,teclado=app.keyboards.firstMatch
  abrirRamo();boton("Controles").tap();Thread.sleep(forTimeInterval:1)
  let notas=app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de"))
  XCTAssertTrue(notas.firstMatch.waitForExistence(timeout:5))
  let tope=app.buttons["Inicio"].frame.minY
  let bajas=notas.allElementsBoundByIndex.filter{$0.frame.midY>alto/2&&$0.frame.maxY<tope}
  XCTAssertFalse(bajas.isEmpty,"hay una nota en la mitad de abajo");guard let nota=bajas.last else {return}
  let etiqueta=nota.label,antes=nota.frame;print("QA TECLADO nota \\(etiqueta) \\(antes)");foto("t1-antes")
  Thread.sleep(forTimeInterval:1);nota.tap()
  XCTAssertTrue(teclado.waitForExistence(timeout:5),"sale el teclado");Thread.sleep(forTimeInterval:1.2)
  let campo=app.textFields.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de")).firstMatch
  XCTAssertTrue(campo.exists,"hay campo")
  let listo=app.descendants(matching:.any).matching(NSPredicate(format:"label IN %@",["Done","Listo","OK","selected","Aceptar"])).firstMatch
  let barra=app.toolbars.firstMatch,techo=barra.exists ? min(barra.frame.minY,teclado.frame.minY) : teclado.frame.minY
  print("QA TECLADO campo \\(campo.exists ? campo.frame : .zero) teclado \\(teclado.frame) barra \\(barra.exists ? barra.frame : .zero)")
  if campo.exists {XCTAssertLessThanOrEqual(campo.frame.maxY,techo,"el campo queda sobre el teclado y su barra")}
  foto("t2-numerico");volcar("arbol-numerico")
  XCTAssertTrue(barra.exists,"hay barra sobre el teclado numérico")
  XCTAssertTrue(listo.exists,"hay botón listo")
  if listo.exists {print("QA TECLADO listo «\\(listo.label)» \\(listo.frame)");listo.tap()}
  Thread.sleep(forTimeInterval:1.2);XCTAssertFalse(teclado.exists,"listo cierra el teclado");foto("t3-cerrado")
  if teclado.exists {app.buttons["Volver"].tap();Thread.sleep(forTimeInterval:1)}
  // «Menú de usuario» ya no existe: el buscador de Ajustes está en Perfil.
  app.buttons["Perfil"].tap();Thread.sleep(forTimeInterval:1)
  let buscar=app.searchFields.firstMatch;XCTAssertTrue(buscar.waitForExistence(timeout:5),"hay buscador");buscar.tap()
  XCTAssertTrue(teclado.waitForExistence(timeout:5),"sale el teclado del buscador");Thread.sleep(forTimeInterval:1.2)
  if app.buttons["Continue"].exists {app.buttons["Continue"].tap();Thread.sleep(forTimeInterval:0.8)}
  XCTAssertFalse(app.toolbars.firstMatch.exists,"sin barra en el buscador");foto("t4-buscador");volcar("arbol-buscador")
  buscar.typeText("apa");Thread.sleep(forTimeInterval:0.8);foto("t5-apa")
  let azul=teclado.buttons.matching(NSPredicate(format:"label IN[c] %@ OR identifier IN %@",["Search","Buscar","Done","OK","Return","Intro"],["Search","Done","Return"])).firstMatch
  XCTAssertTrue(azul.exists,"hay tecla de cierre");if azul.exists {print("QA TECLADO tecla «\\(azul.label)» \\(azul.frame)");azul.tap()}
  Thread.sleep(forTimeInterval:1.2);XCTAssertFalse(teclado.exists,"la tecla azul cierra el teclado");foto("t6-buscador-cerrado")
 }
 func testAparienciaAbierta(){
  continueAfterFailure=false;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15))
  app.buttons["Perfil"].tap()
  let opcion=app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Apariencia")).firstMatch
  for _ in 0..<3 {if opcion.isHittable {break};app.swipeUp()};XCTAssertTrue(opcion.exists);opcion.tap()
  app.buttons["Claro"].tap();XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS %@","QA modo claro barra LIGHT")).firstMatch.waitForExistence(timeout:5));foto("cambio-abierta-claro")
  app.buttons["Oscuro"].tap();XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS %@","QA modo oscuro barra DARK")).firstMatch.waitForExistence(timeout:5));foto("cambio-abierta-oscuro")
 }
 func testCopiarSigla(){
  continueAfterFailure=false;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15))
  app.buttons.matching(NSPredicate(format:"label CONTAINS %@","Curso sintético")).firstMatch.tap()
  let sigla=app.staticTexts.matching(NSPredicate(format:"label == %@","SYN101 · 10 créditos")).allElementsBoundByIndex.first
  XCTAssertNotNil(sigla);sigla!.press(forDuration:1.2)
  let copiar=app.menuItems.matching(NSPredicate(format:"label == 'Copy' OR label == 'Copiar'")).firstMatch
  XCTAssertTrue(copiar.waitForExistence(timeout:3));foto("sigla-copiable")
 }
 func testArranque(){
  for _ in 0..<3 {app.launchArguments=[];app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));app.terminate()}
  for _ in 0..<3 {app.launchArguments=["-qaSinSesion"];app.launch();XCTAssertTrue(app.buttons["Continuar con Google"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:2.5);app.terminate()}
 }
 func ajustarMovimiento(_ control:XCUIElement,_ valor:String){
  for _ in 0..<3 {if control.value as? String == valor {return};control.coordinate(withNormalizedOffset:CGVector(dx:0.92,dy:0.5)).tap();let esperado=XCTNSPredicateExpectation(predicate:NSPredicate(format:"value == %@",valor),object:control);if XCTWaiter.wait(for:[esperado],timeout:1) == .completed {return}}
  XCTAssertEqual(control.value as? String,valor)
 }
 func testMovimientoSistema(){
  continueAfterFailure=false
  let ajustes=XCUIApplication(bundleIdentifier:"com.apple.Preferences");ajustes.launch()
  for _ in 0..<4 {if ajustes.navigationBars["Settings"].exists {break};let volver=ajustes.navigationBars.buttons.firstMatch;if !volver.exists {break};volver.tap()}
  let acceso=ajustes.descendants(matching:.any).matching(NSPredicate(format:"label == %@","Accessibility")).firstMatch
  for _ in 0..<8 {if acceso.isHittable {break};ajustes.swipeUp()}
  XCTAssertTrue(acceso.exists);acceso.tap()
  let movimiento=ajustes.descendants(matching:.any).matching(NSPredicate(format:"label == %@","Motion")).firstMatch
  XCTAssertTrue(movimiento.waitForExistence(timeout:5));movimiento.tap()
  let control=ajustes.switches["Reduce Motion"];XCTAssertTrue(control.waitForExistence(timeout:5))
  let anterior=control.value as? String
  print("QA MOTION anterior: \(String(describing:anterior))")
  if anterior == "0" {ajustarMovimiento(control,"1")};print("QA MOTION después: \(String(describing:control.value))");XCTAssertEqual(control.value as? String,"1")
  defer {if anterior == "0" {ajustes.activate();XCTAssertTrue(control.waitForExistence(timeout:5));ajustarMovimiento(control,"0")};app.activate()}
  app.launchArguments=[];app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15))
  XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS %@","movimiento reducido")).firstMatch.waitForExistence(timeout:5))
  app.buttons.matching(NSPredicate(format:"label CONTAINS %@","Curso sintético")).firstMatch.tap();foto("movimiento-reducido")
 }
 func testSinRed(){
  app.launchArguments=["-qaOffline"];app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));
  XCTAssertTrue(app.staticTexts["Sin conexión · tus cambios quedan en este iPhone."].waitForExistence(timeout:5));foto("modo-avion")
 }
}
''')
# Un target de UI solo en la copia temporal. No se modifica el proyecto del repo.
pbx=app/'App.xcodeproj/project.pbxproj';s=pbx.read_text();ids={k:'F7C1000000000000000000'+f'{i:02X}' for i,k in enumerate(['file','build','product','group','sources','frameworks','resources','target','debug','release','config'],1)}
def insertar(sec,txt):
 global s
 s=s.replace('/* End '+sec+' section */',txt+'\n/* End '+sec+' section */')
insertar('PBXFileReference',f'{ids["file"]} = {{isa=PBXFileReference;lastKnownFileType=sourcecode.swift;path=NativeUI.swift;sourceTree="<group>";}};\n{ids["product"]} = {{isa=PBXFileReference;explicitFileType=wrapper.cfbundle;path=NativeUI.xctest;sourceTree=BUILT_PRODUCTS_DIR;}};')
insertar('PBXBuildFile',f'{ids["build"]} = {{isa=PBXBuildFile;fileRef={ids["file"]};}};')
insertar('PBXGroup',f'{ids["group"]} = {{isa=PBXGroup;children=({ids["file"]},);path=UITests;sourceTree="<group>";}};')
s=s.replace('504EC2FB1FED79650016851F = {\n\t\t\tisa = PBXGroup;\n\t\t\tchildren = (','504EC2FB1FED79650016851F = {\n\t\t\tisa = PBXGroup;\n\t\t\tchildren = (\n'+ids['group']+',')
for sec,key in [('PBXSourcesBuildPhase','sources'),('PBXFrameworksBuildPhase','frameworks'),('PBXResourcesBuildPhase','resources')]:insertar(sec,f'{ids[key]} = {{isa={sec};buildActionMask=2147483647;files=({ids["build"]+"," if key=="sources" else ""});runOnlyForDeploymentPostprocessing=0;}};')
insertar('PBXNativeTarget',f'{ids["target"]} = {{isa=PBXNativeTarget;buildConfigurationList={ids["config"]};buildPhases=({ids["sources"]},{ids["frameworks"]},{ids["resources"]},);dependencies=();name=NativeUI;productName=NativeUI;productReference={ids["product"]};productType="com.apple.product-type.bundle.ui-testing";}};')
s=s.replace('targets = (','targets = (\n'+ids['target']+',',1)
for k in ['debug','release']:insertar('XCBuildConfiguration',f'{ids[k]} = {{isa=XCBuildConfiguration;buildSettings={{GENERATE_INFOPLIST_FILE=YES;PRODUCT_NAME="$(TARGET_NAME)";PRODUCT_BUNDLE_IDENTIFIER="$(GRADEHUB_BUNDLE_ID).uitests";IPHONEOS_DEPLOYMENT_TARGET=17.0;SWIFT_VERSION=5.0;TARGETED_DEVICE_FAMILY=1;TEST_TARGET_NAME=App;TEST_TARGET_BUNDLE_IDENTIFIER="$(GRADEHUB_BUNDLE_ID)";SDKROOT=iphoneos;}};name={k.title()};}};')
insertar('XCConfigurationList',f'{ids["config"]} = {{isa=XCConfigurationList;buildConfigurations=({ids["debug"]},{ids["release"]},);defaultConfigurationIsVisible=0;defaultConfigurationName=Release;}};');pbx.write_text(s)
def ref(i,name,product):return f'<BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{i}" BuildableName="{product}" BlueprintName="{name}" ReferencedContainer="container:App.xcodeproj"/>'
rapp=ref('504EC3031FED79650016851F','App','App.app');rui=ref(ids['target'],'NativeUI','NativeUI.xctest');schemes=app/'App.xcodeproj/xcshareddata/xcschemes';schemes.mkdir(parents=True,exist_ok=True)
(schemes/'QA.xcscheme').write_text(f'''<?xml version="1.0" encoding="UTF-8"?><Scheme LastUpgradeVersion="2700" version="1.3"><BuildAction parallelizeBuildables="NO" buildImplicitDependencies="YES"><BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="NO" buildForArchiving="NO" buildForAnalyzing="NO">{rapp}</BuildActionEntry><BuildActionEntry buildForTesting="YES" buildForRunning="NO" buildForProfiling="NO" buildForArchiving="NO" buildForAnalyzing="NO">{rui}</BuildActionEntry></BuildActionEntries></BuildAction><TestAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.IDEFoundation.Launcher.LLDB" shouldUseLaunchSchemeArgsEnv="YES"><Testables><TestableReference skipped="NO">{rui}</TestableReference></Testables><MacroExpansion>{rapp}</MacroExpansion></TestAction><LaunchAction buildConfiguration="Debug"><BuildableProductRunnable runnableDebuggingMode="0">{rapp}</BuildableProductRunnable></LaunchAction></Scheme>''')
print('QA temporal:',qa);print('Proyecto:',app/'App.xcodeproj');print('Solo cl.gradehub.nativeqa, sin cuenta ni red reales. No modifica ios/App del repositorio.')
