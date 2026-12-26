// Al quitar una evaluación en «Reportar ponderaciones» la hoja se rehace y el
// botón tocado desaparece: el foco tiene que pasar a la fila que ocupa su lugar.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
let enfocado=null;
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return null;},querySelectorAll(){return [];}};
const conFoco=nombre=>({...stub,focus(){enfocado=nombre;}});
const agregar='[data-accion="agregarReporteFila"]';
const caja={...stub,querySelector:s=>s===agregar?conFoco('agregar'):null};
const porId=id=>id==='modal-content'?caja:/^m-rep-nombre-/.test(id)?conFoco(id):stub;
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
run('openReportModal=()=>{}');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const quitar=async(filas,i)=>{
  enfocado=null;
  run(`reporteDraft=Array.from({length:${filas}},(_,i)=>({nombre:'Prueba sintética '+i,peso:10}))`);
  run(`quitarReporteFila(${JSON.stringify(i)})`);
  await new Promise(r=>setTimeout(r,5));
  return enfocado;
};

(async()=>{
  chk('quitar la primera enfoca la que ocupa su lugar',await quitar(3,0)==='m-rep-nombre-0');
  chk('quitar la del medio, con índice como texto',await quitar(3,'1')==='m-rep-nombre-1');
  chk('quitar la última enfoca la nueva última',await quitar(3,2)==='m-rep-nombre-1');
  chk('quitar la única enfoca «Agregar evaluación»',await quitar(1,0)==='agregar');
  console.log('\nPASS: '+ok+'   FAIL: '+fail);
  process.exit(fail?1:0);
})();
