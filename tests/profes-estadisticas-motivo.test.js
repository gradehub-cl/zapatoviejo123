// Panel de profes › Estadísticas: el motivo por el que una fila no tiene cambio
// concuerda en número y nombra lo que falta («Faltan 2 evaluaciones con clases»).
const fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){}});
const almacen=new Map();
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>el(),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
  navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',hash:'',search:''},
  history:{replaceState(){}},URLSearchParams,setTimeout:f=>{f();return 1;},clearTimeout(){},console,URL};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js'].map(leer).join('\n'),ctx);
vm.runInContext('var supabaseClient=null;var currentUser=null;',ctx);
vm.runInContext(leer('marketplace.js')+'\n'+leer('profesor.js'),ctx);
const run=c=>vm.runInContext(c,ctx);

const par=(antes,ahora,extra='')=>`{m:{metodo:'MET',sinSeccion:false,antes:{nComparadas:${antes}},ahora:{nComparadas:${ahora}}${extra}}}`;
const motivo=(metodo,antes,ahora,unidad='puntos',extra='')=>run(`motivoEstPanel(${par(antes,ahora,extra).replace('MET',metodo)},'${metodo}','${unidad}')`);

console.log('=== Estadísticas: motivo sin cambio ===');
chk('ninguna comparada ahora: «Faltan 2 evaluaciones ahora»',motivo('fecha',2,0)==='Faltan 2 evaluaciones ahora');
chk('una comparada ahora: «Falta 1 evaluación ahora»',motivo('fecha',2,1)==='Falta 1 evaluación ahora');
chk('ninguna comparada antes: «Faltan 2 evaluaciones antes»',motivo('fecha',0,2)==='Faltan 2 evaluaciones antes');
chk('una comparada antes: «Falta 1 evaluación antes»',motivo('fecha',1,2)==='Falta 1 evaluación antes');
chk('con marcas: «Faltan 2 evaluaciones con clases»',motivo('manual',2,0)==='Faltan 2 evaluaciones con clases');
chk('con marcas: «Falta 1 evaluación sin clases»',motivo('manual',1,2)==='Falta 1 evaluación sin clases');
chk('lo de «con» va primero cuando faltan ambos lados',motivo('manual',0,0)==='Faltan 2 evaluaciones con clases');
chk('sin faltantes sigue «Faltan datos»',motivo('fecha',2,2)==='Faltan datos');
chk('«Sin sección» no cambia',run(`motivoEstPanel({m:{sinSeccion:true}},'fecha','puntos')`)==='Sin sección');
chk('«Sin marcar» no cambia',run(`motivoEstPanel({m:{metodo:'fecha',sinSeccion:false}},'manual','puntos')`)==='Sin marcar');
chk('«Sin percentil» no cambia',motivo('fecha',0,0,'percentil')==='Sin percentil');

console.log(`\n${ok} OK, ${fail} fallos`);
process.exit(fail?1:0);
