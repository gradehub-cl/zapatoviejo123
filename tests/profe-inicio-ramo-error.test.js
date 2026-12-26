// «¿Cuándo empezó…?»: el error de la fecha marca el campo y los dos botones que
// guardan se apagan juntos. Reloj fijo en el 22-12-2026 de Chile. Datos sintéticos.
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
  vm.runInContext(leer('marketplace.js'),ctx);
  vm.runInContext(leer('render-main.js'),ctx);
  // Reloj fijo: 22:30 en Chile del 22-12-2026.
  vm.runInContext(`globalThis.Date=class extends Date{constructor(...a){a.length?super(...a):super('2026-12-23T01:30:00Z')}static now(){return new Date('2026-12-23T01:30:00Z').getTime()}};`,ctx);
  return {run:c=>vm.runInContext(c,ctx)};
}


// Abre la hoja con un rpc que queda esperando hasta llamar __responder/__fallar.
function abrir(){
  const c=contexto();
  c.run(`globalThis.__foco=null;
    const nodo=id=>({id,value:'',textContent:'',hidden:id==='inicio-error',disabled:false,atr:{},oye:{},
      setAttribute(k,v){this.atr[k]=v},removeAttribute(k){delete this.atr[k]},focus(){__foco=id},
      addEventListener(e,f){this.oye[e]=f},click(){if(!this.disabled)this.oye.click()}});
    globalThis.__n={};for(const id of ['inicio-fecha','inicio-error','inicio-guardar','inicio-reset','inicio-cancelar'])__n[id]=nodo(id);
    globalThis.__caja={innerHTML:'',querySelector:s=>__n[s.slice(1)]||null};
    document.getElementById=id=>id==='modal-content'?__caja:__n[id]||null;
    globalThis.__cierres=0;globalThis.__guardados=0;globalThis.__llamadas=[];
    openModal=()=>{};closeModal=()=>{__cierres++};showToast=()=>{};
    abrirInicioRamo({id:'a',nombre_visible:'Persona sintética',tenant:'uc',desde:'2026-09-01'},{id:'r',nombre:'Ramo sintético',inicio:'2026-10-01'},()=>{__guardados++},
      (_,args)=>{__llamadas.push(args);return new Promise((si,no)=>{globalThis.__responder=si;globalThis.__fallar=no})});`);
  return c;
}
const espera=()=>new Promise(r=>setImmediate(r));
const marcado=c=>c.run(`__n['inicio-fecha'].atr['aria-invalid']==='true'`);
const texto=c=>c.run(`__n['inicio-error'].hidden?'':__n['inicio-error'].textContent`);
const apagados=c=>c.run(`[__n['inicio-guardar'].disabled,__n['inicio-reset'].disabled].join()`);
const guardar=(c,v)=>c.run(`__foco=null;__n['inicio-fecha'].value='${v}';__n['inicio-guardar'].click()`);
// En ios no hay delegación data-al-escribir: la hoja escucha input y change en el campo.
const escribir=(c,v,ev='input')=>c.run(`__n['inicio-fecha'].value='${v}';__n['inicio-fecha'].oye['${ev}']()`);

(async()=>{
  console.log('=== El error de la fecha marca el campo ===');
  let c=abrir();
  chk('el campo apunta al mensaje',/id="inicio-fecha"[^>]*aria-describedby="inicio-error"/.test(c.run('__caja.innerHTML')));
  for(const [caso,v,t] of [['vacía','','Elige una fecha.'],['futura','2026-12-23','Elige una fecha que ya pasó.']]){
    guardar(c,v);
    chk(caso+': campo marcado, con foco y mensaje',marcado(c)&&c.run('__foco')==='inicio-fecha'&&texto(c)===t);
    escribir(c,'2026-12-22');
    chk(caso+': al escribir otra fecha se limpia',!marcado(c)&&texto(c)==='');
    guardar(c,v);escribir(c,'2026-12-22','change');
    chk(caso+': al elegirla en el selector (change) también',!marcado(c)&&texto(c)==='');
  }
  chk('ninguna llegó al servidor',c.run('__llamadas.length')===0);

  console.log('\n=== Respuestas del servidor ===');
  guardar(c,'2026-12-22');
  chk('mientras guarda, los dos botones apagados',apagados(c)==='true,true');
  c.run(`__fallar({message:'La fecha no puede ser futura'})`);await espera();
  chk('«futura» marca el campo y reactiva los dos',marcado(c)&&c.run('__foco')==='inicio-fecha'&&apagados(c)==='false,false');
  guardar(c,'2026-12-22');
  chk('al reintentar se quita la marca',!marcado(c)&&texto(c)==='');
  c.run(`__fallar({message:'sin red'})`);await espera();
  chk('sin red: avisa sin marcar el campo',!marcado(c)&&c.run('__foco')===null&&texto(c)==='No pudimos guardarla. Intenta de nuevo.'&&apagados(c)==='false,false');
  guardar(c,'2026-12-22');c.run('__responder({data:false,error:null})');await espera();
  chk('ya no comparte: avisa sin marcar el campo',!marcado(c)&&c.run('__foco')===null&&texto(c)==='Ya no te comparte este ramo.'&&apagados(c)==='false,false');

  console.log('\n=== Volver a la fecha original se manda una vez ===');
  c=abrir();
  c.run(`__n['inicio-reset'].click();__n['inicio-reset'].click();__n['inicio-guardar'].click()`);
  chk('dos toques, una llamada con p_inicio null',c.run('__llamadas.length')===1&&c.run('__llamadas[0].p_inicio')===null);
  c.run('__responder({data:true,error:null})');await espera();
  chk('cierra y actualiza una vez',c.run('__cierres')===1&&c.run('__guardados')===1);

  console.log(`\n${ok} OK, ${fail} fallan`);
  process.exit(fail?1:0);
})();
