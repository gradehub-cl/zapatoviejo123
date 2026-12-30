// Panel de profes: «hoy» es el día de Chile, no el del computador. Con el reloj
// en 2026-12-23T01:30Z son las 22:30 del 22-12 en Chile. Datos sintéticos.
const fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function contexto(){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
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
  vm.runInContext(leer('render-main.js'),ctx);
  // Reloj fijo: 22:30 en Chile del 22-12-2026.
  vm.runInContext(`globalThis.Date=class extends Date{constructor(...a){a.length?super(...a):super('2026-12-23T01:30:00Z')}static now(){return new Date('2026-12-23T01:30:00Z').getTime()}};`,ctx);
  return {run:c=>vm.runInContext(c,ctx)};
}

(async()=>{
  console.log('=== «¿Cuándo empezó…?» usa el día de Chile ===');
  const c=contexto();
  c.run(`globalThis.__caja={innerHTML:'',querySelector(s){return s==='#inicio-fecha'?globalThis.__fecha:s==='#inicio-error'?globalThis.__err:s==='#inicio-guardar'?globalThis.__btn:s==='#inicio-cancelar'?{addEventListener(){}}:null}};
    globalThis.__fecha={value:''};globalThis.__err={textContent:'',hidden:true};globalThis.__btn={disabled:false,addEventListener(e,f){globalThis.__guardar=f}};
    globalThis.__llamadas=0;
    document.getElementById=id=>id==='modal-content'?__caja:null;openModal=()=>{};closeModal=()=>{};showToast=()=>{};
    abrirInicioRamo({id:'a',nombre_visible:'Persona sintética',tenant:'uc',desde:'2026-09-01'},{id:'r',nombre:'Ramo sintético'},()=>{},()=>{__llamadas++;return Promise.resolve({data:true,error:null})});`);
  chk('el máximo del selector es el 22-12',/max="2026-12-22"/.test(c.run('__caja.innerHTML')));
  c.run(`__fecha.value='2026-12-23';__guardar()`);
  chk('elegir el 23 avisa que ya debe haber pasado',c.run('__err.textContent')==='Elige una fecha que ya pasó.');
  chk('y no llama al rpc',c.run('__llamadas')===0);
  c.run(`__fecha.value='2026-12-22';__guardar()`);
  chk('el 22 sí se guarda',c.run('__llamadas')===1);

  console.log('\n=== El nombre del CSV usa el día de Chile ===');
  const s=contexto();
  s.run(`globalThis.Blob=class{constructor(p,o){this.type=o.type}};
    globalThis.URL={createObjectURL:()=>'/a',revokeObjectURL(){}};
    document.createElement=()=>({click(){globalThis.__nombre=this.download},remove(){}});
    document.body.appendChild=()=>{};track=()=>{};showToast=()=>{};`);
  for(const f of ['detalle','resumen']){
    await s.run(`exportarAlumnosPanel([],()=>null,null,'${f}')`);
    chk('CSV '+f+' termina en -2026-12-22.csv',/-2026-12-22\.csv$/.test(s.run('__nombre')));
  }
  console.log(`\n${ok} OK, ${fail} fallan`);
  process.exit(fail?1:0);
})();
