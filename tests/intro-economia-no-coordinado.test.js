// ICS1513 dejó de ser coordinado (2026-12-26). El programa que recibían todos
// era de la sección 4 de 2025-1. Notas sintéticas.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/..',els=new Map(),store=new Map();
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],appendChild(){},remove(){},addEventListener(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},select(){},closest(){return null},value:'',innerHTML:'',textContent:'',dataset:{},clientWidth:375});
const get=id=>{if(!els.has(id))els.set(id,el());return els.get(id)};
const ctx={console,setTimeout(){},clearTimeout(){},requestAnimationFrame(){},window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:get,createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector(){return null},querySelectorAll(){return []}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),plain=x=>JSON.parse(JSON.stringify(x));
const NOMBRE='Introducción a la Economía';
const cat=(id,nombre,peso,valores,extra={})=>({id,nombre,peso,directNota:valores.length===1,notas:valores.map((valor,i)=>({id:id+i,nombre:nombre+' '+(i+1),valor,peso:1})),...extra});
// Tal como quedó guardado en quienes recibieron el programa de 2025-1.
const cargado=(seccion,extra={})=>({id:'eco',nombre:NOMBRE,sigla:'ICS1513',periodo:'2026-2',creditos:10,color:'#888888',origen:{tenant:'uc',carrera:'ING-PC',ramoKey:'ICS1513'},...(seccion?{seccion}:{}),gates:[],categorias:[
  cat('i1','Interrogación 1',20,[4.5]),cat('i2','Interrogación 2',20,[5]),cat('ex','Examen',30,[]),
  cat('co','Controles',15,[2,3,4,6,7],{directNota:false,dropLowest:{count:3}}),cat('pr','Proyecto escrito',15,[6]),
],...extra});
const abrir=r=>{ctx.estado={...run('freshState()'),tenant:'uc',carrera:'ING-PC',onboardingDone:true,ramos:[r]};run('S=normalize(estado);currentRamoId=S.ramos[0].id');return run('S.ramos[0]');};
const firma=r=>plain(r.categorias.map(c=>({id:c.id,nombre:c.nombre,peso:c.peso,fecha:c.fecha||null,drop:c.dropLowest||null,notas:c.notas.map(n=>[n.id,n.valor,n.fecha||null])})));

assert.equal(ctx.coordinacionRamo(cargado()).coordinado,false);
for(const seccion of [null,1,2,4]){
  const r=abrir(cargado(seccion)),cual='sección '+(seccion||'sin decir');
  const notas=r.categorias.map(c=>[c.peso,c.notas.map(n=>n.valor).filter(v=>v!==null)]);
  assert.deepEqual(plain(notas),[[20,[4.5]],[20,[5]],[30,[]],[15,[2,3,4,6,7]],[15,[6]]],cual+': mismos pesos y notas');
  assert.equal(r.categorias[3].dropLowest.count,3,cual+': los descartes guardados siguen');
  const esperado=(4.5*20+5*20+6.5*15+6*15)/70;
  assert.ok(Math.abs(ctx.ramoAvg(r)-esperado)<1e-9,cual+': mismo promedio');
  assert.equal(r.gates.length,0,cual+': nadie hereda el tope del examen de la sección 2');
  assert.equal(ctx.cambioDePauta(r),null,cual+': sin aviso de programa nuevo');
  run('save()');const antes=firma(r),otra=abrir(JSON.parse(store.get('gradehub_v1')).ramos[0]);
  assert.deepEqual(firma(otra),antes,cual+': guardar y volver a abrir no cambia nada');
}
// Los dos programas pesan igual: sin sección, o con otra, no se deduce cuál es.
for(const seccion of [null,1,4]){
  const r=abrir(cargado(seccion));
  assert.equal(ctx.definicionPresetDelRamo(r),null);
  assert.ok(r.categorias.every(c=>!c.fecha&&c.notas.every(n=>!n.fecha)),'sin fechas de otra sección');
}
// Un ramo nuevo no trae ponderaciones: se ofrecen, diciendo de dónde salen.
assert.equal(ctx.presetRamo(NOMBRE,'uc','ING-PC')?.categorias?.length||0,0);
const vacio=abrir({...cargado(),categorias:[]});
assert.equal(vacio.categorias.length,0);
const opciones=plain(ctx.opcionesReferencia(vacio)).map(o=>[o.fuente,o.secciones]);
assert.deepEqual(opciones,[['programa',[2]],['catalogo',[]]]);
// Aceptar el de la sección 2 trae su tope: con el examen bajo 3,0, a lo más 3,9.
vm.runInContext("currentUser={id:'sintetica'};supabaseClient={};",ctx);
const oferta=ctx.opcionesReferencia(vacio)[0];
assert.equal(ctx.aceptarPautaSugeridaEnRamo(vacio,oferta,ctx.contextoPautaSugerida(vacio)),true);
const examen=vacio.categorias.find(c=>c.nombre==='Examen');
assert.deepEqual(plain(vacio.gates.map(g=>[g.catId,g.min,g.cap])),[[examen.id,3,3.9]]);
const dos=ctx.presetRamo(NOMBRE,'uc','ING-PC',new Date('2026-11-10T12:00:00Z'),'ICS1513',2);
assert.deepEqual(plain(dos.categorias.map(c=>c.peso)),[20,20,30,15,15],'la sección 2 sí tiene programa');
assert.equal(dos.categorias[3].dropLowest.count,1);

// Las décimas que la persona aplicó por su cuenta no se borran al guardar.
const conDecimas=abrir(cargado(null,{bonusPropio:[{id:'participacion',pregunta:'Participación',ayuda:'',entrada:'decimas',destino:'final',max:5}],bonusIngresado:{participacion:3}}));
const promedio=ctx.ramoAvg(conDecimas);
run('save()');
assert.equal(conDecimas.bonus?.length,1);
assert.equal(ctx.ramoAvg(conDecimas),promedio,'guardar no baja el promedio');
console.log('OK ICS1513 no coordinado: cuentas existentes intactas, nada heredado de otra sección, y las nuevas eligen');
