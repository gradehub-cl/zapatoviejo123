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
  let etiqueta=nota.label,antes=nota.frame;print("QA TECLADO nota \(etiqueta) \(antes)");foto("t1-antes")
  Thread.sleep(forTimeInterval:1);nota.tap()
  XCTAssertTrue(teclado.waitForExistence(timeout:5),"sale el teclado");Thread.sleep(forTimeInterval:1.2)
  let campo=app.textFields.matching(NSPredicate(format:"label BEGINSWITH %@","Anotar nota de")).firstMatch
  XCTAssertTrue(campo.exists,"hay campo")
  let listo=app.descendants(matching:.any).matching(NSPredicate(format:"label IN %@",["Done","Listo","OK","selected","Aceptar"])).firstMatch
  let barra=app.toolbars.firstMatch,techo=barra.exists ? min(barra.frame.minY,teclado.frame.minY) : teclado.frame.minY
  print("QA TECLADO campo \(campo.exists ? campo.frame : .zero) teclado \(teclado.frame) barra \(barra.exists ? barra.frame : .zero)")
  if campo.exists {XCTAssertLessThanOrEqual(campo.frame.maxY,techo,"el campo queda sobre el teclado y su barra")}
  foto("t2-numerico");volcar("arbol-numerico")
  XCTAssertTrue(barra.exists,"hay barra sobre el teclado numérico")
  XCTAssertTrue(listo.exists,"hay botón listo")
  if listo.exists {print("QA TECLADO listo «\(listo.label)» \(listo.frame)");listo.tap()}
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
  XCTAssertTrue(azul.exists,"hay tecla de cierre");if azul.exists {print("QA TECLADO tecla «\(azul.label)» \(azul.frame)");azul.tap()}
  Thread.sleep(forTimeInterval:1.2);XCTAssertFalse(teclado.exists,"la tecla azul cierra el teclado");foto("t6-buscador-cerrado")
 }
