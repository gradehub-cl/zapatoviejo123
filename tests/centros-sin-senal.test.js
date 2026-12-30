// La cuenta de un centro cuando el servidor no contesta: abrir la app sin
// internet no puede sacarte del centro ni repetir el aviso de aprobación.
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),store=new Map(),ids={};
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},focus(){}};}
const ctx={console,URL,URLSearchParams,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return null;},querySelectorAll(){return [];},documentElement:el(),body:el()},
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  navigator:{},location:{href:'https://gradehub.cl/',origin:'https://gradehub.cl',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout(){return 1;},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx);
let avisos=0;ctx.contar=()=>avisos++;
run('avisarAprobacionCentro=()=>contar();currentUser={id:"u1"};');
const centro={id:'c1',nombre:'Centro sintético',estado:'aprobado',rol:'presidencia',miembros:1};
let respuesta;ctx.cliente={rpc:async()=>respuesta()};run('supabaseClient=cliente');
const caida=()=>({data:null,error:{message:'Failed to fetch'}});
(async()=>{
  respuesta=()=>({data:[centro],error:null});await run('cargarCentros()');
  assert.equal(avisos,1,'la aprobación se avisa una vez');
  store.set('gradehub_centro_activo','c1');assert.equal(run('modoCentro()'),true);

  // Se cierra y se vuelve a abrir sin señal.
  run('centrosCache=null');respuesta=caida;await run('cargarCentros()');
  assert.equal(store.get('gradehub_centro_activo'),'c1','sin señal no se olvida en qué centro estaba');
  assert.equal(run('modoCentro()'),false,'sin la lista del servidor no se muestra el centro');
  respuesta=()=>{throw new Error('red');};await run('cargarCentros()');
  assert.equal(store.get('gradehub_centro_activo'),'c1');
  respuesta=()=>({data:[centro],error:null});await run('cargarCentros()');
  assert.equal(run('modoCentro()'),true,'al volver la señal sigue en su centro');
  assert.equal(avisos,1,'y no se repite «Aprobamos tu centro»');
  respuesta=caida;await run('cargarCentros()');assert.equal(run('modoCentro()'),true,'una falla después no borra lo ya cargado');

  // El servidor sí contesta que ya no es miembro.
  respuesta=()=>({data:[],error:null});await run('cargarCentros()');
  assert.equal(store.has('gradehub_centro_activo'),false,'si ya no es miembro, vuelve a su cuenta');

  // Una respuesta que llega cuando ya entró otra cuenta se descarta.
  let soltar;respuesta=()=>new Promise(r=>{soltar=()=>r({data:[centro],error:null});});
  const vieja=run('cargarCentros()');await new Promise(setImmediate);
  run('olvidarCentros();currentUser={id:"u2"}');respuesta=()=>({data:[],error:null});await run('cargarCentros()');
  soltar();await vieja;
  assert.equal(run('centrosCache.length'),0,'los centros de la cuenta que salió no aparecen en la siguiente');

  // El QR de bienvenida sobrevive a una apertura sin señal.
  store.set('gradehub_bienvenida_centro','ABCD2345');respuesta=caida;await run('aplicarBienvenidaCentro()');
  assert.equal(store.get('gradehub_bienvenida_centro'),'ABCD2345');
  respuesta=()=>({data:[],error:null});await run('aplicarBienvenidaCentro()');
  assert.equal(store.has('gradehub_bienvenida_centro'),false,'un código que no existe sí se olvida');
  console.log('OK centros sin señal');
})().catch(e=>{console.error(e);process.exit(1);});
