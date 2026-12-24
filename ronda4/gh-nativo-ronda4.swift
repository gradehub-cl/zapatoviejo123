 func marca(_ t:String){print("QA RONDA3 \(String(format:"%.2f",Date().timeIntervalSince1970)) \(t)")}
 func simular(_ n:Int,_ p:String){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:3)
  let alto=app.frame.height,ancho=app.frame.width,teclado=app.keyboards.firstMatch
  abrirRamo();boton("Simular").tap();Thread.sleep(forTimeInterval:1.2);foto(p+"1-hoja")
  let campo=app.textFields["Nota hipotética de Control \(n)"].firstMatch;XCTAssertTrue(campo.waitForExistence(timeout:5),"está la nota")
  // La nota queda en la mitad de abajo: el teclado la taparía si nada se moviera.
  for _ in 0..<10 {if campo.isHittable&&campo.frame.maxY<alto-30 {break};deslizar(ancho*0.3,alto*0.8,ancho*0.3,alto*0.65,.slow,0.2)}
  Thread.sleep(forTimeInterval:0.8);foto(p+"2-antes");marca("\(p) antes \(campo.frame)");campo.tap();marca("\(p) tocado")
  XCTAssertTrue(teclado.waitForExistence(timeout:5),"sale el teclado");Thread.sleep(forTimeInterval:2.5)
  let barra=app.toolbars.firstMatch,techo=barra.exists ? min(barra.frame.minY,teclado.frame.minY) : teclado.frame.minY
  func promedio()->XCUIElement? {app.staticTexts.matching(NSPredicate(format:"label MATCHES %@","[1-7],[0-9]")).allElementsBoundByIndex.first{$0.frame.minY>=62&&$0.frame.maxY<=campo.frame.minY&&$0.frame.height>25}}
  marca("\(p) asentado \(campo.frame) techo \(techo) promedio \(promedio().map{"\($0.label) \($0.frame)"} ?? "no visible")")
  XCTAssertLessThanOrEqual(campo.frame.maxY,techo,"el campo se ve sobre el teclado sin escribir");XCTAssertNotNil(promedio(),"el promedio se ve a la vez");foto(p+"3-asentado")
  app.typeText("65");Thread.sleep(forTimeInterval:0.8);marca("\(p) escrito «\(campo.value ?? "")» \(campo.frame) promedio \(promedio()?.label ?? "no")");foto(p+"4-escrito")
  let listo=app.toolbars.buttons["Done"].firstMatch;XCTAssertTrue(listo.exists,"hay ✓");if listo.exists {listo.tap()};Thread.sleep(forTimeInterval:1.4)
  XCTAssertFalse(teclado.exists,"✓ cierra el teclado");foto(p+"5-cerrado")
 }
 func testUltima(){simular(10,"u")}
 func testMedio(){simular(5,"m")}
 func testFila(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:4)
  let ancho=app.frame.width,alto=app.frame.height
  // La frase bajo el saludo también nombra el ramo: la fila es la otra.
  let fila=app.buttons.matching(NSPredicate(format:"label CONTAINS %@ AND NOT label CONTAINS %@","Curso sintético","en lo que queda")).firstMatch
  marca("fila «\(fila.label)» \(fila.frame)")
  func aLaVista(){punto(70,24).tap();Thread.sleep(forTimeInterval:1.2);for _ in 0..<12 {if fila.frame.maxY<alto*0.72 {return};deslizar(ancho*0.5,alto*0.7,ancho*0.5,alto*0.55,.slow,0.3)}}
  for (n,v,q) in [("lento",XCUIGestureVelocity.slow,0.02),("normal",.default,0.02),("rápido",.fast,0.02),("dedo apoyado 60 ms",.default,0.06)] {
   aLaVista();let y=fila.frame.midY;marca("arrastre \(n) y=\(y)")
   punto(ancho*0.4,y).press(forDuration:q,thenDragTo:punto(ancho*0.4,y-150),withVelocity:v,thenHoldForDuration:0.1);Thread.sleep(forTimeInterval:1)
   marca("fin arrastre \(n) y=\(fila.frame.midY)");XCTAssertFalse(enFicha(),"arrastrar no abre la ficha")}
  for (n,d) in [("toque corto",0.0),("toque sostenido 0,3 s",0.3)] {
   aLaVista();let p=punto(ancho*0.4,fila.frame.midY);marca(n);if d==0 {p.tap()} else {p.press(forDuration:d)}
   XCTAssertTrue(app.buttons["Volver"].waitForExistence(timeout:5),"\(n) abre el ramo");Thread.sleep(forTimeInterval:0.8);marca("fin \(n) ficha \(enFicha())")
   if enFicha() {app.buttons["Volver"].tap();Thread.sleep(forTimeInterval:1.2)}}
 }
 func testCorta(){
  continueAfterFailure=true;app.launchArguments=["-qaVacio"];app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:4)
  let ancho=app.frame.width,alto=app.frame.height;foto("b1-inicio-vacio");marca("tirón")
  punto(ancho*0.93,alto*0.3).press(forDuration:0.02,thenDragTo:punto(ancho*0.93,alto*0.65),withVelocity:.slow,thenHoldForDuration:0.6);Thread.sleep(forTimeInterval:1.5);marca("fin tirón");foto("b2-despues")
 }
 func testVistas(){
  continueAfterFailure=true;app.launchArguments=["-qaUno"];app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:5)
  for t in ["Agenda","Amigos"] {let b=app.buttons[t].firstMatch;if b.waitForExistence(timeout:3)&&b.isHittable {b.tap();Thread.sleep(forTimeInterval:1.8);foto("v-"+t)} else {marca("sin pestaña \(t)")}}
 }
