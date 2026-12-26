// Canvas con la cuenta UC, sin token (23-12-2026): contrato de la web y del
// código nativo. Todo sintético, sin red.
require('./fijar-fecha')('2026-12-22');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0;const check=async(n,fn)=>{await fn();ok++;console.log('  OK   '+n);};
const CUENTA='00000000-0000-0000-0000-000000000001';
function contexto({estado,abrir}){
  const nodos=new Map();
  const nodo=id=>{if(nodos.has(id))return nodos.get(id);const n={innerHTML:'',textContent:'',value:'',disabled:false,style:{setProperty(){},removeProperty(){}},
    classList:{add(){},remove(){},contains(){return true},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},focus(){},remove(){},
    closest:sel=>nodo(sel),querySelector:sel=>nodo(sel.replace(/^#/,'')),querySelectorAll:()=>[],dataset:{}};nodos.set(id,n);return n;};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
    Capacitor:{isNativePlatform:()=>true,getPlatform:()=>'ios',registerPlugin:()=>({}),Plugins:{GradeHubCanvas:{estado},GradeHubPortalUC:{abrir}}}};
  const ctx={window,console,URL,Intl,document:{getElementById:nodo,createElement:()=>nodo('nuevo'),addEventListener(){},documentElement:nodo('html'),body:nodo('body'),querySelector:sel=>nodo(sel.split('#').pop()),querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout,currentUser:{id:CUENTA}};
  vm.createContext(ctx);vm.runInContext(['data.js','engine.js','app.js'].map(leer).join('\n'),ctx);
  vm.runInContext("S.tenant='uc';S.tipoCuenta='estudiante';track=()=>{};openModal=()=>{};closeModal=()=>{};",ctx);
  return {ctx,nodo,run:c=>vm.runInContext(c,ctx)};
}
(async()=>{
await check('con un build nuevo se entra con la cuenta UC; el token queda como alternativa',async()=>{
  const e={conectado:false,cuentaUC:true},pedidos=[];
  const {ctx,nodo,run}=contexto({estado:async()=>({...e}),abrir:async a=>{pedidos.push(a);Object.assign(e,{conectado:true,sesion:true});return {tipo:'canvas',conectado:true};}});
  await run('pintarCanvasAjustes()');
  const caja=nodo('s-canvas');
  assert.match(caja.innerHTML,/sin token/);
  nodo('s-canvas-solo-conectar').onclick();
  assert.match(caja.innerHTML,/Entrar con mi cuenta UC/);assert.doesNotMatch(caja.innerHTML,/type="password"/);
  assert.equal((caja.innerHTML.match(/btn-confirm/g)||[]).length,1,'una sola acción principal');
  nodo('s-canvas-con-token').onclick();
  assert.match(caja.innerHTML,/type="password"/);
  run("formularioConexionCanvas(document.getElementById('s-canvas'),'')");
  const boton=nodo('s-canvas-uc');boton.closest=sel=>nodo(sel);
  await boton.onclick();
  assert.equal(pedidos.length,1);assert.equal(pedidos[0].destino,'canvas');assert.equal(pedidos[0].cuenta,CUENTA);
  assert.match(caja.innerHTML,/Canvas conectado/);assert.match(caja.innerHTML,/hasta que cierres la app/);
  assert.equal(await run('canvasAgenteDesdeApp()'),false,'la sesión no se ofrece al agente: necesita un token');
});
await check('un solo «volver»: la flecha retrocede un paso o, desde Herramientas, sale',async()=>{
  const {ctx,nodo,run}=contexto({estado:async()=>({conectado:false,cuentaUC:true}),abrir:async()=>null});
  const caja=nodo('s-canvas'),sinBoton=()=>assert.doesNotMatch(caja.innerHTML,/>Volver</);
  ctx.getComputedStyle=()=>({display:'inline-flex'});
  await run("pintarCanvasAjustes({accion:'notas'})");
  assert.match(caja.innerHTML,/Entrar con mi cuenta UC/);sinBoton();
  assert.equal(run('volverEnCanvas()'),false,'entrando directo, la flecha cierra');
  nodo('s-canvas-con-token').onclick();
  assert.match(caja.innerHTML,/type="password"/);sinBoton();
  assert.equal(run('volverEnCanvas()'),true);assert.match(caja.innerHTML,/Entrar con mi cuenta UC/);
  assert.equal(run('volverEnCanvas()'),false);
  await run('pintarCanvasAjustes()');nodo('s-canvas-solo-conectar').onclick();
  assert.equal(run('volverEnCanvas()'),true);await new Promise(r=>setTimeout(r));
  assert.match(caja.innerHTML,/Importar a GradeHub/);assert.equal(run('volverEnCanvas()'),false);
  // En pantallas anchas Ajustes esconde la flecha: ahí sí va el botón.
  ctx.getComputedStyle=()=>({display:'none'});
  nodo('s-canvas-solo-conectar').onclick();assert.match(caja.innerHTML,/>Volver</);
});
await check('un build anterior sigue pidiendo el token',async()=>{
  const {nodo,run}=contexto({estado:async()=>({conectado:false}),abrir:async()=>null});
  await run('pintarCanvasAjustes()');
  nodo('s-canvas-solo-conectar').onclick();
  assert.match(nodo('s-canvas').innerHTML,/type="password"/);assert.doesNotMatch(nodo('s-canvas').innerHTML,/cuenta UC/);
});
await check('«Traer todo» suma Canvas solo si el teléfono puede y no está conectado',async()=>{
  for(const [estado,va] of [[{conectado:false,cuentaUC:true},true],[{conectado:true,cuentaUC:true},false],[{conectado:false},false]]){
    const pedidos=[];const {run}=contexto({estado:async()=>estado,abrir:async a=>{pedidos.push(a);return {tipo:'todo',carga:'MAT1620-3 Cálculo II',canvasSesion:va};}});
    const r=await run("traerDePortalUC('todo')");
    assert.equal(pedidos[0].cuenta,va?CUENTA:undefined,JSON.stringify(estado));
    assert.equal(r.canvasSesion,va);assert.equal(r.carga,'MAT1620-3 Cálculo II','lo demás llega igual');
  }
});
await check('al final de los pasos ofrece las notas de Canvas si quedó conectado',()=>{
  for(const si of [true,false]){
    const {nodo,run}=contexto({estado:async()=>({}),abrir:async()=>null});
    // Con el semestre cerrado Inicio queda sin ramos: no hay dónde poner esas notas.
    run(`S.ramos=[{id:'r1',nombre:'Ramo sintético',categorias:[]}];_miucTodo={canvasSesion:${si}};_miucFlujo={pasos:['semestre'],i:1,hecho:{}};pintarFinMiUC()`);
    assert.equal(/Traer mis notas de Canvas/.test(nodo('modal-content').innerHTML),si);
  }
});
if(fs.existsSync(path.join(raiz,'ios/App/App/PortalUCPlugin.swift'))&&/conectarSesion/.test(leer('ios/App/App/CanvasPlugin.swift')))await check('nativo: la sesión vive en memoria, solo va a Canvas y nunca vuelve a la web',()=>{
  const canvas=leer('ios/App/App/CanvasPlugin.swift'),portal=leer('ios/App/App/PortalUCPlugin.swift'),pol=leer('ios/App/App/CanvasPolitica.swift');
  const j='android/app/src/main/java/cl/gradehub/app/',tokens=leer(j+'CanvasTokens.java'),gh=leer(j+'GradeHubCanvas.java'),pj=leer(j+'GradeHubPortalUC.java');
  const sesiones=pol.slice(pol.indexOf('final class SesionesCanvas'),pol.indexOf('final class ConexionesCanvas'));
  assert(sesiones.length>100&&!/SecItem|UserDefaults|FileManager/.test(sesiones));
  assert(!/putString\([^)]*sesion/.test(tokens),'Android tampoco la escribe en disco');
  assert(canvas.includes('siguiente.setValue(nil, forHTTPHeaderField: "Cookie")'),'el almacenamiento de archivos no la recibe');
  assert(!/(resolve|put)\([^\n]*(cookie|Cookie)/.test(canvas+gh)&&!/"(sesion|cookies?)":\s*s\b/.test(portal),'la web solo sabe que quedó conectada');
  const agente=canvas.slice(canvas.indexOf('@objc func enviarAlAgente('),canvas.indexOf('static func pedir('));
  assert(agente.includes('Self.leerToken(cuenta)')&&!agente.includes('leerCredencial'),'el servidor nunca recibe la sesión');
  assert(gh.includes('if (lectura == null || lectura.cifrado == null)'),'Android: el agente tampoco');
  assert(canvas.includes('Self.sesiones.borrar(cuenta); return Self.borrarToken(cuenta)')&&/boolean borrar\(String cuenta\)[^}]*sesiones\.remove\(cuenta\)/.test(tokens),'desconectar o cerrar sesión la borra');
  assert(portal.includes('esperaCanvas')&&pj.includes('ESPERA_CANVAS_MS'),'si Canvas no responde, lo traído se entrega igual');
});
console.log(`PASS Canvas con la cuenta UC: ${ok} casos`);
})().catch(e=>{console.error(e);process.exitCode=1});
