 func campoQA(_ n:String)->XCUIElement? {
  let p=NSPredicate(format:"label CONTAINS %@",n)
  for q in [app.textFields,app.textViews,app.searchFields] {let e=q.matching(p).firstMatch;if e.exists {return e}};return nil
 }
 func aLaVistaQA(_ n:String){
  let alto=app.frame.height,ancho=app.frame.width
  for _ in 0..<12 {guard let e=campoQA(n) else {return};let f=e.frame
   if f.minY>alto*0.16&&f.maxY<alto-70&&e.isHittable {return}
   if f.minY<=alto*0.16 {deslizar(16,alto*0.45,16,alto*0.72,.slow,0.2)} else {deslizar(16,alto*0.72,16,alto*0.45,.slow,0.2)}
   Thread.sleep(forTimeInterval:0.4)}
 }
 func estado(_ t:String){
  let k=app.keyboards.firstMatch,b=app.toolbars.firstMatch
  let tecla=k.exists ? (app.keys["1"].exists && !app.keys["q"].exists && !app.keys["Q"].exists ? "numérico" : "texto") : "sin teclado"
  marca("\(t) \(tecla) teclado \(k.exists ? "\(Int(k.frame.minY))" : "-") barra \(b.exists ? "\(Int(b.frame.minY))" : "-") hoja \(app.otherElements["QA hoja"].exists)")
 }
 func cerrarTeclado(_ t:String){
  guard app.keyboards.firstMatch.exists else {return}
  let listo=app.toolbars.descendants(matching:.any).matching(NSPredicate(format:"label IN %@",["Done","Listo","OK","selected","Aceptar"])).firstMatch
  if listo.exists {marca("\(t) cierra con barra");listo.tap()} else {let q=app.descendants(matching:.any).matching(NSPredicate(format:"label == %@","QA titulo")).firstMatch;marca("\(t) cierra tocando el título \(q.exists)");if q.exists {q.tap()} else {punto(app.frame.width/2,130).tap()}}
  Thread.sleep(forTimeInterval:1)
 }
 func sinIntro(){if app.buttons["Continue"].exists {app.buttons["Continue"].tap();Thread.sleep(forTimeInterval:0.8)}}
 func hoja(_ n:String,_ p:String=""){
  let t=p+n;app.terminate();app.launchArguments=["-qaHoja="+n];app.launch();_=app.buttons["Inicio"].waitForExistence(timeout:15);Thread.sleep(forTimeInterval:5.5)
  sinIntro();estado("\(t) 0abierta");foto(t+"-0-abierta");cerrarTeclado(t)
  guard campoQA("QA primero") != nil else {marca("\(t) SIN CAMPO");volcar(t+"-arbol");return}
  for (i,c) in ["QA primero","QA ultimo"].enumerated() {
   guard campoQA(c) != nil else {marca("\(t) un solo campo");continue}
   aLaVistaQA(c);guard let e=campoQA(c) else {continue};marca("\(t) toca \(c) \(e.frame)");e.tap();Thread.sleep(forTimeInterval:1.5);sinIntro()
   estado("\(t) \(i+1)a con \(c) \(campoQA(c)?.frame ?? .zero)");foto("\(t)-\(i+1)a-\(i==0 ? "primero":"ultimo")")
   if n=="suger" {for l in 1...8 {app.typeText("Linea de prueba \(l)\(l<8 ? "\n":"")")};Thread.sleep(forTimeInterval:1);estado("\(t) 8 lineas \(campoQA(c)?.frame ?? .zero)");foto(t+"-1c-ocho-lineas")}
   cerrarTeclado(t);estado("\(t) \(i+1)b cerrado");foto("\(t)-\(i+1)b-cerrado")
  }
  if n != "suger" {aLaVistaQA("QA primero");if let e=campoQA("QA primero"){e.tap();Thread.sleep(forTimeInterval:1.2);if app.keyboards.buttons.count>0||app.keys["q"].exists||app.keys["Q"].exists {marca("\(t) Enter");app.typeText("\n");Thread.sleep(forTimeInterval:1.5);estado("\(t) 3 tras Enter");foto(t+"-3-enter")} else {marca("\(t) sin tecla Enter")}}}
 }
 func testHojasA(){continueAfterFailure=true;for n in ["agregar","mano","ramo","pauta"] {hoja(n)}}
 func testHojasB(){continueAfterFailure=true;for n in ["fecha","calc","suger","nombre"] {hoja(n)}}
 func testHojasC(){continueAfterFailure=true;for n in ["mano","fecha"] {hoja(n)}}
 func testVacio(){let c=abrirBuscador([]);marca("vacio \(c.frame)");foto("claro-0-vacio")}
 func testHojasSE(){continueAfterFailure=true;for n in ["simular","pauta","suger"] {hoja(n,"se-")}}
 func testBorrarClaro(){borrar("-qaNada","claro-")}
 func testBorrarOscuro(){borrar("-qaNada","oscuro-")}
