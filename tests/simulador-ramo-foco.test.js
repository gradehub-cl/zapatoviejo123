// El simulador rehace su lista al faltar o cambiar la regla, y apaga «−» o «+»
// en el límite: el foco no se pierde en ninguno de esos casos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=path.join(__dirname,'..');
const base=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},
  appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},
  innerHTML:'',textContent:'',value:'',hidden:false,dataset:{}});
const body=base(),fijos=new Map();let lista=new Map();
// Como en el navegador: lo apagado u oculto no recibe foco y, si lo tenía, lo pierde.
const el=(id='',extra={})=>{let apagado=false;const e={...base(),id,...extra,focus(){if(!apagado&&!e.hidden)doc.activeElement=e;}};
  Object.defineProperty(e,'disabled',{get:()=>apagado,set(v){apagado=v;if(v&&doc.activeElement===e)doc.activeElement=body;}});return e;};
const doc={activeElement:body,body,documentElement:base(),createElement:()=>el(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],
  getElementById(id){if(lista.has(id))return lista.get(id);if(/^sim-(falta|in|cat-avg|fields)-/.test(id))return null;
    if(!fijos.has(id))fijos.set(id,el(id));return fijos.get(id);}};
const cats=el('sim-cats');fijos.set('sim-cats',cats);
Object.defineProperty(cats,'innerHTML',{set(html){
  if([...lista.values()].includes(doc.activeElement))doc.activeElement=body;
  lista=new Map();
  for(const [tag,id] of html.matchAll(/<\w+[^>]*\sid="([^"]+)"[^>]*>/g)){
    const nombre=el('nombre de '+id),padre={querySelector:s=>s==='.sim-cat-name'?nombre:null};
    lista.set(id,el(id,{hidden:/\shidden[\s>]/.test(tag),parentElement:padre}));
  }
}});
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:doc,
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:'',search:''},
  setTimeout,clearTimeout,console,requestAnimationFrame:()=>0,performance:{now:()=>0}};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','herramientas.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx),foco=()=>doc.activeElement.id||'(perdido)';
const tocar=(id,accion)=>{const e=doc.getElementById(id);assert(e,'existe '+id);e.focus();assert.equal(foco(),id);run(accion);};
run(`S.ramos=[{id:'r',nombre:'Ramo sintético',gates:[],categorias:[
  {id:'a',nombre:'Prueba 1',peso:30,directNota:true,notas:[{id:'n',nombre:'Prueba 1',valor:5,peso:1}]},
  {id:'b',nombre:'Prueba 2',peso:30,directNota:true,notas:[]},
  {id:'c',nombre:'Examen',peso:40,directNota:true,notas:[]}]}];
  currentRamoId='r';openModal=()=>{};showToast=()=>{globalThis.avisos=(globalThis.avisos||0)+1};openSimuladorModal()`);

tocar('sim-falta-btn-b',"simToggleFalta('b')");
assert.equal(foco(),'sim-falta-b','«Falté» lleva al select de esa evaluación');
run("simSetFalta('b','reemplazo|a')");
assert.equal(foco(),'sim-falta-b','cambiar el select deja el foco en el mismo');
run("simSetFalta('b','promedio')");
assert.equal(foco(),'sim-falta-b-fuente-0','el promedio sigue pasando a su primera evaluación');
run("simToggleFalta('b')");
assert.equal(foco(),'sim-falta-btn-b','la ✕ vuelve a «Falté» de la misma evaluación');

// Con una nota escrita «Falté» está oculto: el foco va al nombre, no a un campo.
run("simToggleFalta('b');simState.b=[{id:'h',valor:4}];simToggleFalta('b')");
assert.equal(doc.getElementById('sim-falta-btn-b'),null,'con nota no se ofrece «Falté»');
assert.equal(foco(),'nombre de sim-cat-avg-b');
run('simState={};renderSimulador()');

for(const [tocado,otro,paso,casi] of [['mas','menos',0.1,6.9],['menos','mas',-0.1,1.1]]){
  run(`simMeta=4;renderSimulador()`);
  tocar('sim-meta-'+tocado,`simCambiarMeta(${paso})`);
  assert.equal(foco(),'sim-meta-'+tocado,'lejos del límite el foco no se mueve');
  run(`simMeta=${casi};renderSimulador()`);
  tocar('sim-meta-'+tocado,`simCambiarMeta(${paso})`);
  assert.equal(doc.getElementById('sim-meta-'+tocado).disabled,true);
  assert.equal(foco(),'sim-meta-'+otro,'en el límite pasa al botón contrario');
}

// Sin otra evaluación solo se avisa: el foco sigue en «Falté».
run('S.ramos[0].categorias=[S.ramos[0].categorias[1]];renderSimulador()');
tocar('sim-falta-btn-b',"simToggleFalta('b')");
assert.equal(run('avisos'),1);assert.equal(foco(),'sim-falta-btn-b');
console.log('PASS');
