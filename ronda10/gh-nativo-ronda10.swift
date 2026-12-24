 func abreHoja(_ n:String){
  app.terminate();app.launchArguments=["-qaHoja="+n];app.launch();_=app.buttons["Inicio"].waitForExistence(timeout:15);Thread.sleep(forTimeInterval:5.5);for _ in 0..<10 {if campoQA("QA primero") != nil {break};Thread.sleep(forTimeInterval:1)};sinIntro()
 }
 func tocarTitulo(){let q=app.descendants(matching:.any).matching(NSPredicate(format:"label == %@","QA titulo")).firstMatch;if q.exists {q.tap()} else {punto(app.frame.width/2,130).tap()};Thread.sleep(forTimeInterval:1)}
 func testDiezPauta(){
  continueAfterFailure=true;abreHoja("pauta");foto("p0-abierta");aLaVistaQA("QA primero");guard let e=campoQA("QA primero") else {XCTFail("sin campo");return}
  marca("p toca nombre \(e.frame)");e.tap();Thread.sleep(forTimeInterval:1.8);sinIntro();estado("p con nombre");foto("p1-nombre");volcar("p1-arbol")
  marca("p toca fuera");tocarTitulo();estado("p tras un toque afuera");foto("p2-un-toque-afuera");XCTAssertFalse(sigueTeclado(),"el primer toque afuera cierra el teclado")
  if sigueTeclado() {tocarTitulo()}
  campoQA("QA primero")?.tap();Thread.sleep(forTimeInterval:1.2);marca("p Enter");app.typeText("\n");Thread.sleep(forTimeInterval:1.5);estado("p en porcentaje");foto("p3-porcentaje")
 }
 func testDiezRamo(){
  continueAfterFailure=true
  for v in 1...3 {
   abreHoja("ramo");tocarTitulo();aLaVistaQA("QA ultimo");guard let e=campoQA("QA ultimo") else {XCTFail("sin campo");return}
   marca("r\(v) toca Otra \(e.frame)");e.tap();Thread.sleep(forTimeInterval:1.8);estado("r\(v) con Otra \(campoQA("QA ultimo")?.frame ?? .zero)");foto("r\(v)-otra");cerrarTeclado("r\(v)")
  }
 }
 func testDiezOficial(){
  continueAfterFailure=true;abreHoja("ramo");tocarTitulo()
  aLaVistaQA("Nota final oficial");guard let o=campoQA("Nota final oficial") else {XCTFail("sin nota oficial");volcar("arbol-oficial");return}
  marca("o toca oficial \(o.frame)");o.tap();Thread.sleep(forTimeInterval:1.8);sinIntro();estado("o con oficial \(o.frame)");foto("o1-oficial");o.typeText("A");Thread.sleep(forTimeInterval:0.6);marca("o valor «\(o.value ?? "")»");foto("o2-con-letra")
 }
 func testDiezSuger(){
  continueAfterFailure=true
  for v in 1...3 {
   abreHoja("suger");guard let e=campoQA("QA primero") else {XCTFail("sin campo");return}
   marca("s\(v) toca texto \(e.frame)");e.tap();Thread.sleep(forTimeInterval:1.8);sinIntro();estado("s\(v) con texto \(campoQA("QA primero")?.frame ?? .zero)");foto("s\(v)-1-texto")
   if v==1 {for l in 1...8 {app.typeText("Linea de prueba \(l)\(l<8 ? "\n":"")")};Thread.sleep(forTimeInterval:1);estado("s1 ocho lineas");foto("s1-2-ocho-lineas")}
   XCTAssertTrue(app.toolbars.firstMatch.exists,"hay barra");cerrarTeclado("s\(v)");XCTAssertFalse(sigueTeclado(),"listo cierra el teclado")
   let b=app.buttons["Enviar comentario"];marca("s\(v) enviar \(b.frame) se toca \(b.isHittable)");foto("s\(v)-3-cerrado")
  }
 }
