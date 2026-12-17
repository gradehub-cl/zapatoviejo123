// «Agregar a Google Calendar»: el peso en la descripción del evento va con
// coma decimal, como en el resto de la app («Vale 6,67% de …», no «6.67%»).
// Solo datos sintéticos.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},URLSearchParams,URL,setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
const RAMOS=[{id:'r1',nombre:'Cálculo Sintético',categorias:[
  {id:'c1',nombre:'Quiz',peso:6.667,directNota:true,fecha:'2026-12-20',notas:[]},
  // Lista abierta (sin cantidad): el peso de una tarea no se puede saber.
  {id:'c2',nombre:'Tareas',peso:12.5,directNota:false,notas:[
    {id:'t1',nombre:'Tarea 1',valor:null,peso:1,fecha:'2026-12-22'}]}],gates:[]}];
run('S=S||{};S.ramos='+JSON.stringify(RAMOS));
const details=c=>new URL(run(c)).searchParams.get('details');

const d1=details("googleCalUrl(S.ramos[0],S.ramos[0].categorias[0])");
assert.match(d1,/Vale 6,67% de Cálculo Sintético\./,d1);
assert(!d1.includes('6.67'),'sin punto decimal: '+d1);

const d2=details("googleCalUrl(S.ramos[0],S.ramos[0].categorias[1],S.ramos[0].categorias[1].notas[0])");
assert.match(d2,/Parte de «Tareas», que vale 12,5% de Cálculo Sintético\./,d2);
assert(!d2.includes('12.5'),'sin punto decimal: '+d2);
console.log('OK Google Calendar: peso con coma decimal en la descripción');
