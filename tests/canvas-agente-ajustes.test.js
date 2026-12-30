// Ajustes > Agentes: conectar Canvas para el agente (#1063, 2026-12-10; web desde 13-12).
// Servidor simulado; token sintético. El token nunca queda en S ni localStorage.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const nodos=new Map();
const nodo=id=>{if(!nodos.has(id))nodos.set(id,{id,hidden:true,innerHTML:'',value:'',focus(){},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelectorAll(){return []},dataset:{}});return nodos.get(id);};
const store=new Map(),pedidos=[];let respuesta;
const ctx={console,Intl,URL,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),Capacitor:{isNativePlatform:()=>true}},
  document:{getElementById:nodo,createElement:()=>nodo('x'+Math.random()),addEventListener(){},documentElement:nodo('html'),body:nodo('body'),querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'capacitor://localhost',protocol:'capacitor:',pathname:'/',hash:'',search:''},setTimeout(){},clearTimeout(){},
  fetch:async(url,op)=>{pedidos.push({url,op});const [status,cuerpo]=respuesta(op);return {ok:status>=200&&status<300,status,json:async()=>cuerpo};}};
ctx.fetchConPlazo=(...a)=>ctx.fetch(...a);
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run(`enAppNativa=()=>true;currentUser={id:'cuenta-sintetica'};S.tenant='uandes';S.tipoCuenta='estudiante';
  supabaseClient={auth:{getSession:async()=>({data:{session:{access_token:'jwt-sintetico'}}})}};
  globalThis.__toasts=[];showToast=t=>__toasts.push(t);track=()=>{};showConfirm=(t,d,fn)=>{globalThis.__confirmado=t;fn();};`);
const caja=nodo('s-agent-canvas');
const TOKEN='4321~'+'Q'.repeat(24);
(async()=>{
  // Sin la llave del servidor (503) no se ofrece.
  respuesta=()=>[503,{error:'La conexión con Canvas todavía no está disponible.'}];
  await run('cargarCanvasAgente()');assert.ok(caja.hidden,'servidor sin Canvas activo: no aparece');
  assert.equal(pedidos[0].url,'https://gradehub.cl/canvas-conexion','la app llama a gradehub.cl');
  assert.equal(pedidos[0].op.headers.Authorization,'Bearer jwt-sintetico');
  // Desconectado: pide el token, con el nombre de su U.
  respuesta=()=>[200,{conectado:false,vence:null}];
  await run('cargarCanvasAgente()');assert.ok(!caja.hidden);
  assert.match(caja.innerHTML,/Canvas de la UAndes/);assert.match(caja.innerHTML,/type="password"/);assert.match(caja.innerHTML,/Solo lee/);
  // Token mal pegado: no llama al servidor.
  pedidos.length=0;nodo('s-agent-canvas-token').value='no es token';await run('conectarCanvasAgente()');
  assert.equal(pedidos.length,0);assert.match(caja.innerHTML,/no parece un token/);
  // Conecta: manda universidad y token, y no lo guarda en la app.
  respuesta=op=>{const c=JSON.parse(op.body);assert.equal(c.universidad,'uandes');assert.equal(c.token,TOKEN);
    assert.ok(Date.parse(c.vence)>Date.now()+88*86400000&&Date.parse(c.vence)<Date.now()+90*86400000,'vence antes de 90 días');
    return [200,{conectado:true,vence:'2027-03-09T00:00:00.000Z'}];};
  nodo('s-agent-canvas-token').value='  '+TOKEN+' ';await run('conectarCanvasAgente()');
  assert.equal(pedidos.at(-1).op.method,'POST');assert.match(caja.innerHTML,/Conectado hasta el/);assert.match(caja.innerHTML,/Quitar acceso/);
  assert.ok(!run('JSON.stringify(S)').includes(TOKEN)&&![...store.values()].some(v=>v.includes(TOKEN)),'el token no queda en la app');
  // Canvas lo rechaza: el mensaje del servidor se muestra.
  run("canvasAgente={estado:'desconectado'};pintarCanvasAgente()");
  respuesta=()=>[401,{error:'Canvas rechazó ese token. Genera uno nuevo para conectar.'}];
  nodo('s-agent-canvas-token').value=TOKEN;await run('conectarCanvasAgente()');assert.match(caja.innerHTML,/rechazó ese token/);
  // Quitar: confirma y borra.
  run("canvasAgente={estado:'conectado',vence:'2027-03-09T00:00:00.000Z'};pintarCanvasAgente()");
  respuesta=()=>[200,{conectado:false,vence:null}];await run('quitarCanvasAgente()');await new Promise(setImmediate);
  assert.match(run('__confirmado'),/Quitarle a tu agente/);assert.equal(pedidos.at(-1).op.method,'DELETE');assert.match(caja.innerHTML,/Token de acceso/);
  // Fuera de la app, profesores o U sin Canvas: no aparece.
  // En la web también aparece (pegando el token), desde el 13-12.
  run("enAppNativa=()=>false");respuesta=()=>[200,{conectado:false,vence:null}];await run('cargarCanvasAgente()');
  assert.ok(!caja.hidden);assert.match(caja.innerHTML,/type="password"/);
  for(const prep of ["S.tenant='uai'","S.tenant='uc';S.tipoCuenta='profesor'","S.tipoCuenta='estudiante';currentUser=null"]){
    run(prep);pedidos.length=0;await run('cargarCanvasAgente()');assert.ok(caja.hidden,prep);assert.equal(pedidos.length,0);
  }
  // UC con Canvas ya conectado en la app y build nuevo: un toque, sin pegar.
  const enviados=[];
  run("S.tipoCuenta='estudiante';enAppNativa=()=>true;S.tenant='uc';currentUser={id:'cuenta-sintetica'}");
  ctx.window.Capacitor.PluginHeaders=[{name:'GradeHubCanvas',methods:[{name:'estado'},{name:'enviarAlAgente'}]}];
  ctx.window.Capacitor.Plugins={GradeHubCanvas:{estado:async()=>({conectado:true}),
    enviarAlAgente:async a=>{enviados.push(a);if(a.falla)throw Object.assign(new Error(a.falla),{code:'401'});return {conectado:true,vence:'2027-03-09T00:00:00.000Z'};}}};
  respuesta=()=>[200,{conectado:false,vence:null}];
  await run('cargarCanvasAgente()');
  assert.match(caja.innerHTML,/Dejar que mi agente lea Canvas/);assert.doesNotMatch(caja.innerHTML,/type="password"/,'no pide pegar');
  pedidos.length=0;await run('conectarCanvasAgenteDesdeApp()');
  assert.equal(enviados.length,1);assert.equal(enviados[0].jwt,'jwt-sintetico');assert.equal(enviados[0].cuenta,'cuenta-sintetica');
  assert.ok(!('token' in enviados[0])&&!('url' in enviados[0]),'la web no elige token ni destino');
  assert.equal(pedidos.length,0,'el token sale del teléfono, no de la web');assert.match(caja.innerHTML,/Conectado hasta el/);
  // Build viejo sin el método: vuelve a pedir pegarlo.
  ctx.window.Capacitor.PluginHeaders=[{name:'GradeHubCanvas',methods:[{name:'estado'}]}];
  await run('cargarCanvasAgente()');assert.match(caja.innerHTML,/type="password"/);
  // Sin token en el teléfono: también se pega.
  ctx.window.Capacitor.PluginHeaders=[{name:'GradeHubCanvas',methods:[{name:'enviarAlAgente'}]}];
  ctx.window.Capacitor.Plugins.GradeHubCanvas.estado=async()=>({conectado:false});
  await run('cargarCanvasAgente()');assert.match(caja.innerHTML,/type="password"/);
  console.log('PASS Canvas para el agente en Ajustes: oculto sin servidor, token sin guardar en la app, U de la lista, rechazo, quitar y envío desde la app');
})().catch(e=>{console.error(e);process.exitCode=1;});
// Lo nativo: el destino del token está fijo en el teléfono, nunca lo elige la web.
{
  const swift=leer('ios/App/App/CanvasPlugin.swift'),pol=leer('ios/App/App/CanvasPolitica.swift');
  const java=leer('android/app/src/main/java/cl/gradehub/app/GradeHubCanvas.java'),http=leer('android/app/src/main/java/cl/gradehub/app/CanvasHttp.java'),polJ=leer('android/app/src/main/java/cl/gradehub/app/CanvasPolitica.java');
  assert.match(swift,/CAPPluginMethod\(name: "enviarAlAgente"/);assert.match(pol,/servidorAgente = "https:\/\/gradehub\.cl\/canvas-conexion"/);
  assert.match(swift,/URL\(string: CanvasPolitica\.servidorAgente\)/);assert.doesNotMatch(swift,/getString\("url"\)/);
  assert.match(swift,/CanvasSinRedirecciones\(\), delegateQueue: nil\)\n\s+defer \{ session\.invalidateAndCancel\(\) \}\n\s+var pedido = URLRequest\(url: url/);
  assert.match(java,/public void enviarAlAgente\(PluginCall call\)/);assert.match(polJ,/SERVIDOR_AGENTE = "https:\/\/gradehub\.cl\/canvas-conexion"/);
  assert.match(http,/\.url\(CanvasPolitica\.SERVIDOR_AGENTE\)/);assert.doesNotMatch(java,/getString\("url"/);
  console.log('PASS el token de la app solo puede ir a gradehub.cl/canvas-conexion, sin redirecciones');
}
