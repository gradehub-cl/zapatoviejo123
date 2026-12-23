 func testSimulador(){
  continueAfterFailure=true;app.launch();XCTAssertTrue(app.buttons["Inicio"].waitForExistence(timeout:15));Thread.sleep(forTimeInterval:3)
  let alto=app.frame.height,ancho=app.frame.width,teclado=app.keyboards.firstMatch
  abrirRamo();boton("Simular").tap();Thread.sleep(forTimeInterval:1.2);foto("s1-hoja")
  let campos=app.textFields.matching(NSPredicate(format:"label BEGINSWITH %@","Nota hipotética de"))
  XCTAssertTrue(campos.firstMatch.waitForExistence(timeout:5),"hay campos")
  let ultimo=app.textFields["Nota hipotética de Control 10"].firstMatch;XCTAssertTrue(ultimo.exists,"está la última nota")
  for _ in 0..<8 {if ultimo.isHittable&&ultimo.frame.maxY<alto-30 {break};deslizar(ancho*0.3,alto*0.8,ancho*0.3,alto*0.6,.slow,0.2)}
  foto("s2-ultima-antes");print("QA RONDA3 0 antes \(ultimo.frame)");ultimo.tap()
  XCTAssertTrue(teclado.waitForExistence(timeout:5),"sale el teclado");Thread.sleep(forTimeInterval:1.4)
  let barra=app.toolbars.firstMatch,techo=barra.exists ? min(barra.frame.minY,teclado.frame.minY) : teclado.frame.minY
  func promedio()->XCUIElement? {app.staticTexts.matching(NSPredicate(format:"label MATCHES %@","[1-7],[0-9]")).allElementsBoundByIndex.first{$0.frame.minY>=62&&$0.frame.maxY<=ultimo.frame.minY&&$0.frame.height>25}}
  print("QA RONDA3 0 campo \(ultimo.frame) techo \(techo) promedio \(promedio().map{"\($0.label) \($0.frame)"} ?? "no visible")")
  XCTAssertLessThanOrEqual(ultimo.frame.maxY,techo,"el último campo se ve sobre el teclado");XCTAssertNotNil(promedio(),"el promedio se ve a la vez");foto("s3-ultima-teclado")
  app.typeText("65");Thread.sleep(forTimeInterval:0.6);print("QA RONDA3 0 escrito «\(ultimo.value ?? "")» promedio \(promedio()?.label ?? "no")");foto("s4-escrito")
  let listo=app.toolbars.buttons["Done"].firstMatch;XCTAssertTrue(listo.exists,"hay ✓");if listo.exists {listo.tap()};Thread.sleep(forTimeInterval:1.4)
  XCTAssertFalse(teclado.exists,"✓ cierra el teclado");foto("s5-teclado-cerrado")
 }
