 func abrirBuscador(_ args:[String]=[])->XCUIElement {
  continueAfterFailure=true;app.launchArguments=args;app.launch();XCTAssertTrue(app.buttons["Perfil"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:3)
  app.buttons["Perfil"].tap();Thread.sleep(forTimeInterval:1.2)
  let campo=app.searchFields.firstMatch;XCTAssertTrue(campo.waitForExistence(timeout:5),"hay buscador");return campo
 }
 func sigueTeclado()->Bool {app.keyboards.firstMatch.exists}
 func testBuscador(){
  let campo=abrirBuscador(),ancho=app.frame.width,salir=app.buttons["Cerrar sesión"]
  XCTAssertTrue(salir.exists,"sin texto existe Cerrar sesión");campo.tap();marca("b tocado");Thread.sleep(forTimeInterval:3)
  if app.buttons["Continue"].exists {app.buttons["Continue"].tap();Thread.sleep(forTimeInterval:0.8)}
  XCTAssertTrue(sigueTeclado(),"tocar el campo no cierra el teclado");foto("b1-tocado")
  campo.typeText("a");Thread.sleep(forTimeInterval:2);XCTAssertTrue(sigueTeclado(),"escribir no cierra el teclado");XCTAssertFalse(salir.exists,"con texto no hay Cerrar sesión");foto("b2-letra")
  marca("b campo \(campo.frame)")
  let y=campo.frame.maxY+170;marca("b arrastre");punto(ancho*0.45,y).press(forDuration:0.02,thenDragTo:punto(ancho*0.45,y-170),withVelocity:.slow,thenHoldForDuration:0.4);Thread.sleep(forTimeInterval:1.4);marca("b fin arrastre")
  XCTAssertFalse(sigueTeclado(),"arrastrar guarda el teclado");XCTAssertEqual(campo.value as? String,"a","la búsqueda sigue escrita");XCTAssertFalse(app.buttons["Volver"].exists&&app.buttons["Volver"].isHittable);foto("b3-arrastrado")
  punto(70,24).tap();Thread.sleep(forTimeInterval:1.2);campo.tap();Thread.sleep(forTimeInterval:1.5);XCTAssertTrue(sigueTeclado(),"se puede volver a escribir")
  if app.buttons["Continue"].exists {app.buttons["Continue"].tap();Thread.sleep(forTimeInterval:0.8)}
  marca("b antes de borrar");foto("b3b-de-nuevo")
  punto(campo.frame.maxX-30,campo.frame.midY).tap();Thread.sleep(forTimeInterval:1)
  app.keys["delete"].firstMatch.tap();Thread.sleep(forTimeInterval:1);marca("b borrado «\(campo.value ?? "")»");XCTAssertTrue(salir.exists,"al borrar vuelve Cerrar sesión");XCTAssertTrue(sigueTeclado(),"borrar no cierra el teclado");foto("b4-borrado")
 }
 func testArrastreSimular(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:3)
  let alto=app.frame.height,ancho=app.frame.width
  abrirRamo();boton("Simular").tap();Thread.sleep(forTimeInterval:1.2)
  let campo=app.textFields["Nota hipotética de Control 1"].firstMatch;XCTAssertTrue(campo.waitForExistence(timeout:5))
  for _ in 0..<10 {if campo.isHittable&&campo.frame.maxY<alto-30 {break};deslizar(ancho*0.3,alto*0.8,ancho*0.3,alto*0.65,.slow,0.2)}
  campo.tap();XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout:5));Thread.sleep(forTimeInterval:2);let antes=campo.frame;foto("a1-antes")
  marca("a arrastre campo \(antes)");punto(ancho*0.3,440).press(forDuration:0.02,thenDragTo:punto(ancho*0.3,290),withVelocity:.slow,thenHoldForDuration:0.4);Thread.sleep(forTimeInterval:1.4)
  marca("a fin arrastre campo \(campo.frame) teclado \(sigueTeclado())");XCTAssertTrue(sigueTeclado(),"arrastrar en Simular no cierra el teclado");foto("a2-despues")
 }
 func borrar(_ arg:String,_ p:String){
  let campo=abrirBuscador([arg]);campo.tap();Thread.sleep(forTimeInterval:1.5);if app.buttons["Continue"].exists {app.buttons["Continue"].tap();Thread.sleep(forTimeInterval:0.8)}
  campo.typeText("apa");Thread.sleep(forTimeInterval:1);foto(p+"1-con-texto");let f=campo.frame
  marca("\(p) campo \(f) hijos \(campo.descendants(matching:.any).allElementsBoundByIndex.map{"\($0.elementType.rawValue) «\($0.label)» \($0.frame)"})")
  let x=campo.descendants(matching:.button).firstMatch
  if x.exists {marca("\(p) botón \(x.frame)");punto(x.frame.midX,x.frame.midY).tap()} else {marca("\(p) sin botón");punto(f.maxX-20,f.midY).tap()}
  Thread.sleep(forTimeInterval:1);marca("\(p) tras tocar «\(campo.value ?? "")» teclado \(sigueTeclado())");foto(p+"2-tras-tocar")
 }
 func testBorrar1(){borrar("-qaBorrar1","c")}
 func testBorrar2(){borrar("-qaBorrar2","d")}
 func testBorrar3(){borrar("-qaBorrar3","e")}
