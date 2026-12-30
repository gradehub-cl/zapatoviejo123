// El simulador muestra los pesos con coma decimal («33,33% del ramo»), igual
// que el resto de la app. Ramo ficticio con pauta propia de 33,33/33,33/33,34.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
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
for(const f of ['data.js','engine.js','app.js','herramientas.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),chk=(nombre,ok)=>{if(!ok)throw Error(nombre);console.log('OK '+nombre)};

run(`S={tenant:'uc',userName:'',historial:[],ramos:[{id:'r',nombre:'Ramo ficticio',color:'#345678',gates:[],categorias:[
  {id:'i1',nombre:'Interrogación 1',peso:33.33,directNota:true,notas:[]},
  {id:'i2',nombre:'Interrogación 2',peso:33.33,directNota:true,notas:[]},
  {id:'ex',nombre:'Examen',peso:33.34,directNota:true,notas:[]}
]}]};currentRamoId='r';simState={};simAusencias={};
  save=()=>{};renderRamo=()=>{};track=()=>{};showToast=()=>{};`);
const idDe=nombre=>run(`S.ramos[0].categorias.find(c=>c.nombre===${JSON.stringify(nombre)}).id`);

run('renderSimulador()');
let html=get('sim-cats').innerHTML;
chk('cada evaluación dice su peso con coma',html.includes('33,33% del ramo')&&html.includes('33,34% del ramo'));
chk('no queda ningún peso con punto',!/33\.3[34]%/.test(html));

const i1=idDe('Interrogación 1'),ex=idDe('Examen');
run(`simToggleFalta(${JSON.stringify(i1)})`);
html=get('sim-cats').innerHTML;
chk('la ausencia simulada pregunta por su 33,33%',html.includes('¿Qué pasa con su 33,33%?'));
chk('la opción de traspaso dice «El 33,33% se suma a»',html.includes('El 33,33% se suma a Examen'));
chk('el value de las opciones no cambia',html.includes(`value="traspaso|${ex}"`)&&html.includes(`value="reemplazo|${ex}"`));
chk('tampoco con la ausencia queda un peso con punto',!/33\.3[34]%/.test(html));
