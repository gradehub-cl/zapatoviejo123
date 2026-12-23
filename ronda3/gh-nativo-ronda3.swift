 func marca(_ t:String){print("QA RONDA3 \(String(format:"%.2f",Date().timeIntervalSince1970)) \(t)")}
 func testRonda3(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:4)
  let ancho=app.frame.width,alto=app.frame.height,teclado=app.keyboards.firstMatch
  // (5) arrastrar desde una fila (con y sin apoyar el dedo antes) y después tocarla
  let fila=boton("Curso sintético")
  func aLaVista(){punto(70,24).tap();Thread.sleep(forTimeInterval:1.2);for _ in 0..<5 {if fila.frame.maxY<alto*0.72&&fila.frame.minY>alto*0.35 {return};deslizar(ancho*0.5,alto*0.7,ancho*0.5,alto*0.55,.slow,0.3)}}
  for (n,v,q) in [("lento",XCUIGestureVelocity.slow,0.02),("normal",.default,0.02),("rápido",.fast,0.02),("dedo apoyado 60 ms",.default,0.06)] {
   aLaVista();let y=fila.frame.midY;marca("arrastre \(n) y=\(y)")
   punto(ancho*0.4,y).press(forDuration:q,thenDragTo:punto(ancho*0.4,y-150),withVelocity:v,thenHoldForDuration:0.1);Thread.sleep(forTimeInterval:1)
   marca("fin arrastre \(n) y=\(fila.frame.midY)");XCTAssertFalse(enFicha(),"arrastrar no abre la ficha")}
  aLaVista();marca("control: toque sostenido");punto(ancho*0.4,fila.frame.midY).press(forDuration:0.3);Thread.sleep(forTimeInterval:1);marca("fin control, ficha \(enFicha())")
  if enFicha() {app.buttons["Volver"].tap();Thread.sleep(forTimeInterval:1)}
  aLaVista();marca("toque en fila");punto(ancho*0.4,fila.frame.midY).tap();XCTAssertTrue(app.buttons["Volver"].waitForExistence(timeout:5),"un toque abre la ficha");Thread.sleep(forTimeInterval:0.8);marca("fin toque")
  // (3) ficha de pie y acostada
  foto("f1-ficha");XCUIDevice.shared.orientation = .landscapeLeft;Thread.sleep(forTimeInterval:1.5);foto("f2-ficha-acostada");XCUIDevice.shared.orientation = .portrait;Thread.sleep(forTimeInterval:1.5)
  // (2) simulador
  let simular=boton("Simular");XCTAssertTrue(simular.exists);simular.tap();Thread.sleep(forTimeInterval:1.2);foto("s1-simulador")
  let campos=app.textFields.matching(NSPredicate(format:"placeholderValue BEGINSWITH %@","1,0"))
  XCTAssertTrue(campos.firstMatch.waitForExistence(timeout:5),"hay campos en el simulador")
  campos.firstMatch.tap();XCTAssertTrue(teclado.waitForExistence(timeout:5));Thread.sleep(forTimeInterval:1.2)
  func techo()->CGFloat {let b=app.toolbars.firstMatch;return b.exists ? min(b.frame.minY,teclado.frame.minY) : teclado.frame.minY}
  let c=campos.firstMatch.frame;marca("simulador campo \(c) techo \(techo())");foto("s2-simulador-teclado")
  XCTAssertLessThanOrEqual(c.maxY,techo(),"el campo del simulador se ve");XCTAssertGreaterThan(c.minY,62,"y no quedó arriba de la hora")
  app.typeText("6");Thread.sleep(forTimeInterval:0.6);foto("s3-simulador-escrito")
  let cerrar=app.buttons["Cerrar"].firstMatch;if cerrar.exists&&cerrar.isHittable {cerrar.tap()} else {marca("Cerrar no está a la vista con el teclado")}
  Thread.sleep(forTimeInterval:1.2);foto("s4-despues-de-cerrar")
 }
 func tirones(_ arg:String){
  continueAfterFailure=true;app.launchArguments=[arg];app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:4)
  let ancho=app.frame.width,alto=app.frame.height
  let tabs=app.buttons.allElementsBoundByIndex.filter{$0.frame.midY>alto-100&&$0.frame.width>50&&$0.frame.minX<ancho}.map{$0.label}
  marca("\(arg) pestañas \(tabs)")
  for t in tabs {app.buttons[t].firstMatch.tap();Thread.sleep(forTimeInterval:1.2);foto("b\(arg)-"+t);marca("tirón \(t)")
   punto(ancho*0.93,alto*0.3).press(forDuration:0.02,thenDragTo:punto(ancho*0.93,alto*0.65),withVelocity:.slow,thenHoldForDuration:0.6);Thread.sleep(forTimeInterval:1.5);marca("fin tirón \(t)")}
 }
 func testCorta(){tirones("-qaVacio");tirones("-qaUno")}
