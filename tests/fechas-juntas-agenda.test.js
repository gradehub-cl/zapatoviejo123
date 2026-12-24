// «Poner fechas» junta en una hoja todo lo que falta, casilla por casilla, y al
// guardar solo toca las que se llenaron: ni notas, ni pesos, ni nombres.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const raiz=path.join(__dirname,'..'),campos={},oyentes={};
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return null},dataset:{}};
const caja={...stub,querySelector:q=>({addEventListener:(t,f)=>{oyentes[q+t]=f;}})};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>id==='modal-content'?caja:/^fp-/.test(id)?(campos[id]||=({value:'',dataset:{},addEventListener(t,f){this[t]=f;}})):stub,createElement:()=>stub,addEventListener(){},documentElement:stub,querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},requestAnimationFrame:f=>f(),setTimeout,clearTimeout,console,getComputedStyle:()=>({getPropertyValue:()=>'0ms'})};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx);
run(`var hechos=[];openModal=()=>hechos.push('abre');closeModal=()=>hechos.push('cierra');save=()=>hechos.push('save');track=()=>{};renderAgenda=()=>{};renderHome=()=>{};showToast=t=>hechos.push(t);
S={tenant:'uc',ramos:[{id:'r1',nombre:'Ramo <uno>',gates:[],categorias:[
  {id:'c',nombre:'Controles',peso:60,slots:3,notas:[{id:'n0',nombre:'Control 1',peso:1,slot:0,valor:5.5}]},
  {id:'e',nombre:'Examen',peso:40,directNota:true,notas:[]}]},
 {id:'r2',nombre:'Ramo dos',gates:[],categorias:[{id:'p',nombre:'Prueba',peso:50,notas:[]},{id:'f',nombre:'Con fecha',peso:50,fecha:'2026-12-01',notas:[]}]}]}`);
assert.deepEqual(JSON.parse(run('JSON.stringify(filasSinFechaAgenda().map(f=>[f.ramo.id,f.cat.id,f.slot]))')),
  [['r1','c',1],['r1','c',2],['r1','e',null],['r2','p',null]],'ni la rendida ni la que ya tiene fecha');
const abrir=()=>{for(const k in campos)delete campos[k];run('hechos=[];abrirFechasPendientes()');},enviar=()=>oyentes['formsubmit']({preventDefault(){}});
abrir();
assert.equal((caja.innerHTML.match(/type="date"/g)||[]).length,4);
assert(caja.innerHTML.includes('Ramo &lt;uno>')||caja.innerHTML.includes('Ramo &lt;uno&gt;'),'escapa el nombre');
let antes=run('JSON.stringify(S)');enviar();
assert.equal(run('JSON.stringify(S)'),antes,'sin llenar nada no cambia nada');assert.deepEqual([...run('hechos')],['abre','cierra']);
abrir();campos['fp-1-fecha'].value='2026-11-20';campos['fp-3-fecha'].value='2026-11-22';enviar();
const [r1,r2]=JSON.parse(run('JSON.stringify(S.ramos)')),c=r1.categorias[0];
assert.deepEqual(c.notas.map(n=>[n.slot,n.valor??null,n.fecha||null]),[[0,5.5,null],[2,null,'2026-11-20']],'crea solo la casilla que se fechó');
assert.deepEqual([c.nombre,c.peso,c.slots,r1.categorias[1].fecha||null,r2.categorias[0].fecha],['Controles',60,3,null,'2026-11-22']);
assert.deepEqual([...run('hechos')],['abre','cierra','save','2 fechas guardadas']);
assert.equal(run('filasSinFechaAgenda().length'),2);
// La hora que vino de compañeros no se queda pegada a otro día.
abrir();const f=campos['fp-0-fecha'];f.dataset.compartida='2026-11-25';ctx.document.getElementById('fp-0-hora').value='18:30';f.value='2026-11-26';f.input({target:f});
assert.equal(campos['fp-0-hora'].value,'');
// Si al sincronizar el ramo ya no está, no rompe ni guarda.
run('S.ramos=[]');run('hechos=[]');enviar();assert.deepEqual([...run('hechos')],['cierra']);
console.log('OK: poner todas las fechas que faltan de una vez');
