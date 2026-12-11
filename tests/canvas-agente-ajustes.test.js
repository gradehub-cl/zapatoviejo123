// Ajustes > Agentes: conectar Canvas para el agente (#1063, 2026-12-10).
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
  for(const prep of ["enAppNativa=()=>false","enAppNativa=()=>true;S.tenant='uai'","S.tenant='uc';S.tipoCuenta='profesor'"]){
    run(prep);pedidos.length=0;await run('cargarCanvasAgente()');assert.ok(caja.hidden,prep);assert.equal(pedidos.length,0);
  }
  console.log('PASS Canvas para el agente en Ajustes: oculto sin servidor, token sin guardar en la app, U de la lista, rechazo y quitar');
})().catch(e=>{console.error(e);process.exitCode=1;});
