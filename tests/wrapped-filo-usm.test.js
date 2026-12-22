// «Al filo, pero adentro» en la USM (0 a 100, aprueba 55) hablaba de «décimas»
// aunque ahí la diferencia son puntos enteros. Datos inventados.
const fs=require('fs'),vm=require('vm');
process.env.TZ='America/Santiago';
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','wrapped.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
function el(){let html='';const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;}},children:[],dataset:{},
  addEventListener(){},appendChild(h){return h;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return el();},querySelectorAll(){return [];},focus(){},remove(){}};
  Object.defineProperty(n,'innerHTML',{get(){return html;},set(v){html=String(v);}});return n;}
const ids={};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),querySelector(){return el();},querySelectorAll(){return [];},body:el()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const run=c=>vm.runInContext(c,ctx);
const filo={id:'filo',nombre:'Al filo, pero adentro',frase:'Hubo un ramo que cerraste por unas décimas.'};
ctx.__f=filo;
run("S.tenant='usm'");
let t=run('textoPersonalidadWrapped(__f)');
chk('USM: «por unos puntos»',t.frase==='Hubo un ramo que cerraste por unos puntos.');
chk('USM: el nombre no cambia',t.nombre==='Al filo, pero adentro');
chk('USM: siete sigue «Cien sin miedo»',run("textoPersonalidadWrapped({id:'siete',nombre:'Siete sin miedo',frase:'x'})").nombre==='Cien sin miedo');
run("S.tenant='uc'");
t=run('textoPersonalidadWrapped(__f)');
chk('UC: sigue «por unas décimas»',t.frase==='Hubo un ramo que cerraste por unas décimas.');
console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
