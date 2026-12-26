// Una lista abierta puede tener evaluaciones pendientes con nombre y fecha
// («I3», 29 dic). Simular su nota la ocupa: antes se guardaba una «Simulada 4»
// aparte, la pendiente seguía ahí y la meta la contaba dos veces.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const elementos=new Map();
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},dataset:{},
  value:'',innerHTML:'',textContent:'',hidden:false,disabled:false,focus(){},select(){},
  setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},querySelector(){return null},querySelectorAll(){return[]}});
const get=id=>{if(!elementos.has(id))elementos.set(id,nodo());return elementos.get(id)};
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:get,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector(){return null},querySelectorAll(){return[]}},
  localStorage:{setItem(){},getItem(){return null},removeItem(){}},navigator:{},
  location:{origin:'',pathname:'/',hash:''},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){return 1}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','herramientas.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const partir=()=>run(`S={tenant:'uc',userName:'',historial:[],ramos:[{id:'r',nombre:'Ramo ficticio',color:'#345678',gates:[],categorias:[
  {id:'i',nombre:'Interrogaciones',peso:60,directNota:false,notas:[
    {id:'i1',nombre:'I1',valor:5,peso:1},{id:'i2',nombre:'I2',valor:3,peso:1},
    {id:'i3',nombre:'I3',valor:null,peso:2,fecha:'2026-12-29'},{id:'i4',nombre:'I4',valor:null,peso:1}]},
  {id:'ex',nombre:'Examen',peso:40,directNota:true,notas:[]}]}]};currentRamoId='r';simState={};simAusencias={};
  save=()=>{};showConfirm=(t,d,aceptar)=>aceptar();closeModal=()=>{};renderRamo=()=>{};track=()=>{};showToast=()=>{};`);
const campos=()=>{run('renderSimulador()');
  return [...get('sim-cats').innerHTML.matchAll(/<label for="sim-in-i(?:-\d+)?">([^<]*)<\/label>/g)].map(m=>m[1]);};
const escribir=(pendiente,texto,simId='')=>{const input={value:texto,dataset:{simId,simPendiente:pendiente},closest(){return null}};run('simNotaAlEscribir')('i',null,input);return input;};
const notas=()=>JSON.parse(run('JSON.stringify(S.ramos[0].categorias[0].notas)'));

partir();
assert.deepEqual(campos(),['I3'],'pide la pendiente por su nombre, no «Nota 3»');
assert.match(get('sim-cats').innerHTML,/aria-label="Nota hipotética de Interrogaciones, I3"/);
const i3=escribir('i3','60');
assert.equal(run('simState.i[0].pendienteId'),'i3');
assert.deepEqual(campos(),['I3','I4'],'después ofrece la siguiente');
// (5 + 3 + 6×2) / 4: con el peso de I3 y sin contarla además como pendiente.
assert.equal(run('simCatAvg(S.ramos[0].categorias[0])'),5);
assert.equal(run("simProjectedRamo(S.ramos[0]).categorias[0].notas.filter(n=>n.valor==null).length"),1,'solo queda I4');

run('simCommit()');
let n=notas();
assert.equal(n.length,4,'no se crea una nota aparte');
assert.deepEqual([n[2].id,n[2].nombre,n[2].valor,n[2].peso,n[2].fecha],['i3','I3',6,2,'2026-12-29'],'I3 recibe la nota y conserva lo suyo');
assert.equal(n[3].valor,null);

// Escribir y borrar no gasta la pendiente.
partir();const campo=escribir('i3','55');campo.value='';run('simNotaAlEscribir')('i',null,campo);
assert.deepEqual(campos(),['I3']);

// Más notas que pendientes: la siguiente es nueva, como siempre.
partir();escribir('i3','50');escribir('i4','50');
assert.deepEqual(campos(),['I3','I4','Nota 5']);
escribir('','40');run('simCommit()');n=notas();
assert.equal(n.length,5);assert.deepEqual(n.slice(2).map(x=>x.valor),[5,5,4]);

// Si I3 recibió su nota real mientras se confirmaba, no se pisa.
partir();escribir('i3','70');run('S.ramos[0].categorias[0].notas[2].valor=2;simCommit()');
assert.deepEqual(notas().map(x=>x.valor),[5,3,2,null]);

// Sin pendientes, la lista abierta sigue igual.
partir();run('S.ramos[0].categorias[0].notas.length=2');
assert.deepEqual(campos(),['Nota 3']);escribir('','60');run('simCommit()');
assert.deepEqual(notas().map(x=>x.valor),[5,3,6]);
console.log('PASS simulador: una nota simulada ocupa la evaluación pendiente, sin duplicarla.');
