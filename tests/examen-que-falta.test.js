// UDD: el reglamento exige una evaluación final en cada ramo, normalmente entre
// 30% y 50%. Una pauta que suma 100% sin examen no se carga sola, la sugerencia
// dice lo que falta y la ficha ofrece agregarlo. Ramos y pautas sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const store=new Map(),avisos=[],eventos=[];
const nodo=()=>{const hijos={};return {style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true;},toggle(){}},dataset:{},innerHTML:'',
  appendChild(){},setAttribute(){},removeAttribute(){},listeners:{},addEventListener(k,f){this.listeners[k]=f;},
  querySelector(s){return hijos[s]||(hijos[s]=nodo());},
  querySelectorAll(s){return s==='[data-examen-peso]'?[...this.innerHTML.matchAll(/data-examen-peso="(\d+)"/g)].map(m=>hijos[m[1]]||(hijos[m[1]]=Object.assign(nodo(),{dataset:{examenPeso:m[1]}}))):[];}};};
const ctx=vm.createContext({console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},
  document:{createElement:nodo,querySelector(){return null;},querySelectorAll:()=>[],addEventListener(){},getElementById:nodo,documentElement:nodo(),body:nodo()},
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout(){},clearTimeout(){},requestAnimationFrame(){}});
for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),plano=x=>JSON.parse(JSON.stringify(x));
ctx.__aviso=(t,e,a)=>avisos.push({t,e,a});ctx.__evento=(n,p)=>eventos.push([n,p]);
run("S.tenant='udd';S.onboardingDone=true;currentUser={id:'sintetica'};currentRamoId='r';save=()=>{globalThis.__guardados=(globalThis.__guardados||0)+1;};renderRamo=()=>{};showToast=__aviso;track=__evento;coordinacionRamo=()=>({coordinado:true,fuente:'malla'})");
const S=run('S'),falta=(est,t='udd')=>plano(run('examenQueFalta')(est,t)),huella=run('huellaEstructura');
const sin=[{nombre:'Certamen 1',peso:30},{nombre:'Certamen 2',peso:30},{nombre:'Controles',peso:40}];
const con=[{nombre:'Certamen 1',peso:35},{nombre:'Certamen 2',peso:35},{nombre:'Examen',peso:30}];

// Cuándo falta.
assert.deepEqual(falta(sin),[30,50]);
assert.equal(falta(con),null);
for(const nombre of ['Exámen','EXAMEN FINAL','Evaluación final','Prueba final','Exam'])
  assert.equal(falta([{nombre:'Certamen',peso:60},{nombre,peso:40}]),null,nombre+' cuenta como examen');
for(const t of ['uc','fen','uai','uandes'])assert.equal(falta(sin,t),null,'sin regla en '+t);

// No entra sola: ni por distribución ni por consenso exacto. Con examen, sí.
const vacio=()=>({id:'r',nombre:'Ramo sintético',periodo:'2026-2',categorias:[],gates:[]});
const filas=est=>[{estructura:est,huella:huella(est),respaldos:3,seccion:null,profe:null,profesor:null,mio:false}];
const auto=est=>run('distribucionAutomatica')(run('agruparDistribuciones')(filas(est),null),3,vacio());
assert.equal(auto(sin),null);assert.ok(auto(con));
run('consensoVigenteParaRamo=()=>true');
for(const [est,entra] of [[sin,false],[con,true]]){
  const r=vacio();S.ramos=[r];
  assert.equal(run('ponerConsensoEnRamo')(r,[{ramo_key:run('claveReporte')(r),estructura:est,respaldos:3}]),entra);
  assert.equal(r.categorias.length,entra?3:0);
}
// La sugerencia lo dice.
const html=est=>run('htmlPautaSugerida')([{estructura:est,huella:'h',respaldos:3}],{});
assert.match(html(sin),/No trae el examen/);assert.match(html(sin),/En la UDD casi siempre hay uno, entre 30% y 50%/);
assert.doesNotMatch(html(con),/No trae el examen/);

// La ficha pregunta y reparte sin tocar notas, ids ni fechas.
const cat=(id,nombre,peso,extra={})=>({id,nombre,peso,ponderaNotas:false,directNota:true,notas:[],...extra});
const ramo=()=>({id:'r',nombre:'Ramo sintético',periodo:'2026-2',gates:[],categorias:[
  cat('a','Certamen 1',35,{notas:[{id:'n',valor:5.2}],fecha:'2026-10-01'}),cat('b','Certamen 2',35),cat('c','Controles',30,{slots:5,directNota:false})]});
const caja=nodo();let r=ramo();S.ramos=[r];
const original=plano(r);
assert.equal(run('pintarExamenQueFalta')(r,caja),true);
assert.deepEqual([...caja.innerHTML.matchAll(/data-examen-peso="(\d+)"/g)].map(m=>m[1]),['30','40','50']);
assert.deepEqual(plano(r),original,'mostrar la pregunta no cambia el ramo');
caja.querySelectorAll('[data-examen-peso]')[0].listeners.click();
assert.deepEqual(plano(r.categorias.map(c=>[c.nombre,c.peso])),[['Certamen 1',24.5],['Certamen 2',24.5],['Controles',21],['Examen',30]]);
assert.deepEqual(plano(r.categorias[0].notas),original.categorias[0].notas);assert.equal(r.categorias[0].fecha,'2026-10-01');assert.equal(r.categorias[2].slots,5);
assert.equal(run('pintarExamenQueFalta')(r,caja),false,'con examen ya no pregunta');
// Queda la regla del reglamento: bajo 3,0 en el examen, la final es esa nota.
r.categorias[1].notas=[{id:'n2',valor:6}];r.categorias[2].notas=[1,2,3,4,5].map(i=>({id:'k'+i,valor:6,slot:i-1}));r.categorias[3].notas=[{id:'n3',valor:2.8}];
assert.equal(Math.round(run('ramoAvg')(r)*10)/10,2.8);
// Con una nota en el examen no se deshace; sin tocar nada, vuelve idéntico.
avisos.at(-1).a.alTocar();assert.equal(r.categorias.length,4);assert.match(avisos.at(-1).t,/ya cambió/);
r=ramo();S.ramos=[r];run('agregarExamenQueFalta')('r',50);avisos.at(-1).a.alTocar();assert.deepEqual(plano(r),original,'deshacer deja el ramo igual');
// Pesos que no dividen justo suman 100 con el examen.
for(const [pesos,ex] of [[[33.33,33.33,33.34],30],[[14,15,18,22,5,14,12],40],[[20,20,20,20,17.5,2.5],50]]){
  const n=run('pesosConExamen')(pesos,ex);assert(Math.abs(n.reduce((s,p)=>s+p,0)+ex-100)<1e-9,pesos.join());
}
// Dónde no pregunta.
for(const [caso,cambio] of [['cerrado',x=>{x.cierre={};}],['nota final registrada',x=>{x.avgOverride=5;}],['requisitos propios',x=>{x.gates=[{type:'group_min',catIds:['a'],min:4}];}],
  ['no suma 100',x=>{x.categorias[0].peso=20;}],['sin evaluaciones',x=>{x.categorias=[];}],['de otra universidad',x=>{x.origen={tenant:'uc',ramoKey:'x'};}]]){
  const x=ramo();cambio(x);assert.equal(run('examenQueFaltaEnRamo')(x),null,caso);
}
// «No tiene examen» se recuerda fuera de gradehub_v1, por cuenta y ramo.
r=ramo();S.ramos=[r];run('pintarExamenQueFalta')(r,caja);caja.querySelector('[data-examen-no]').listeners.click();
assert.deepEqual([...store.keys()].filter(k=>k!=='gradehub_v1'),['gh_ramo_sin_examen']);
assert.equal(run('examenQueFaltaEnRamo')(r),null);
run("currentUser={id:'otra'}");assert.ok(run('examenQueFaltaEnRamo')(r));
console.log('PASS Examen que falta: no entra solo, la sugerencia lo dice, la ficha lo agrega y se deshace');
