// Varias pestañas (informe web, mejora 18). Dos pestañas comparten
// localStorage; cada una tiene su S. Antes, la que tenía S viejo lo escribía
// entero al guardar y borraba lo que la otra acababa de anotar (sin sesión, se
// perdía para siempre). Cada "pestaña" de este test carga la app completa y
// comparten el mismo almacén; el evento `storage` se dispara a mano, como hace
// el navegador: solo en las otras pestañas y con el valor anterior.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const fuente=['data.js','engine.js','app.js','app-session.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
function el(){let html='';const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},children:[],dataset:{},value:'',
  addEventListener(){},removeEventListener(){},appendChild(h){return h;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return el();},querySelectorAll(){return [];},focus(){},remove(){},closest(){return null;},src:''};
  Object.defineProperty(n,'innerHTML',{get(){return html;},set(v){html=String(v);}});return n;}

function navegador(){
  const almacen=new Map(),pestanas=[],escrituras={n:0};
  function pestana(){
    const ids={},oyentes={};let modalAbierto=false;
    const modal=el();modal.classList.contains=c=>c==='open'&&modalAbierto;ids.modal=modal;
    const doc={getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),querySelector(){return null;},querySelectorAll(){return [];},body:el(),head:{appendChild(){}},visibilityState:'visible',activeElement:null};
    const yo={};
    const ls={getItem:k=>almacen.has(k)?almacen.get(k):null,
      setItem:(k,v)=>{if(k==='gradehub_v1')escrituras.n++;const viejo=almacen.has(k)?almacen.get(k):null;almacen.set(k,String(v));
        // Como el navegador: sin evento si el valor no cambió.
        if(viejo===String(v))return;
        for(const p of pestanas)if(p!==yo)(p.oyentes.storage||[]).forEach(f=>f({key:k,oldValue:viejo,newValue:String(v),storageArea:p.ctx.localStorage}));},
      removeItem:k=>almacen.delete(k)};
    const ctx={window:{addEventListener(t,f){(oyentes[t]=oyentes[t]||[]).push(f);},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
      document:doc,localStorage:ls,navigator:{},location:{origin:'',pathname:'/',hash:'',reload(){}},history:{replaceState(){}},
      setTimeout,clearTimeout,console:{...console,warn(){}},getComputedStyle:()=>({getPropertyValue:()=>''})};
    vm.createContext(ctx);vm.runInContext(fuente,ctx);
    const run=c=>vm.runInContext(c,ctx);
    run(`showToast=()=>{};renderHome=()=>{};syncToCloud=()=>{};publicarResumenWidgets=()=>{};`);
    Object.assign(yo,{ctx,run,oyentes,doc,setModal:v=>{modalAbierto=v;},
      nombres:()=>run('S.ramos.map(r=>r.nombre).sort().join(",")'),
      agregar:(id,nombre)=>run(`S.ramos.push({id:${JSON.stringify(id)},nombre:${JSON.stringify(nombre)},categorias:[]});save();`)});
    pestanas.push(yo);
    // La primera pestaña arma el estado; las demás lo cargan del disco al
    // arrancar, como la app (loadData).
    if(!almacen.has('gradehub_v1'))run('S=normalize('+JSON.stringify(estado())+');save();');
    return yo;
  }
  return {almacen,pestana,escriturasDe:()=>escrituras.n,
    // Una pestaña con el código anterior: escribe S entero, sin firma.
    viejo:(estadoTexto)=>{const viejo=almacen.get('gradehub_v1');almacen.set('gradehub_v1',estadoTexto);for(const p of pestanas)(p.oyentes.storage||[]).forEach(f=>f({key:'gradehub_v1',oldValue:viejo,newValue:estadoTexto,storageArea:p.ctx.localStorage}));},disco:()=>JSON.parse(almacen.get('gradehub_v1')).ramos.map(r=>r.nombre).sort().join(',')};
}
const estado=()=>({onboardingDone:true,tenant:'fen',userName:'Estudiante',careerSemestre:1,historial:[],sortMode:'manual',
  ramos:[{id:'r1',nombre:'Micro',color:'#2563eb',categorias:[],gates:[]}]});
const esperar=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
  console.log('=== Lo que anota una pestaña aparece en la otra ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    b.agregar('r2','Macro');await esperar(10);
    chk('la otra pestaña lo ve sin recargar',a.nombres()==='Macro,Micro');
    a.agregar('r3','Conta');
    chk('y al guardar no lo borra del disco',n.disco()==='Conta,Macro,Micro');
    await esperar(10);
    chk('la primera también recibe lo de la segunda',b.nombres()==='Conta,Macro,Micro');
  }
  console.log('=== Con un formulario abierto, guardar no pisa lo ajeno ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    a.setModal(true);
    b.agregar('r2','Macro');await esperar(10);
    chk('con el modal abierto no cambia S debajo del formulario',a.nombres()==='Micro');
    a.agregar('r3','Conta');
    chk('pero lo que escribe trae lo de la otra pestaña',n.disco()==='Conta,Macro,Micro');
    a.run(`S.ramos=S.ramos.filter(r=>r.id!=='r1');save();`);
    chk('y un borrado propio se respeta en la fusión',n.disco()==='Conta,Macro');
    a.setModal(false);await esperar(1700);
    chk('al cerrar el modal se pone al día',a.nombres()==='Conta,Macro');
    chk('la otra pestaña también',b.nombres()==='Conta,Macro');
  }
  console.log('=== Varias escrituras seguidas de la otra pestaña ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    a.setModal(true);
    b.agregar('r2','Macro');b.agregar('r4','Mate');await esperar(10);
    a.agregar('r3','Conta');
    chk('se suma todo lo de la otra, no solo lo último',n.disco()==='Conta,Macro,Mate,Micro');
    a.setModal(false);await esperar(1700);
    chk('y queda en S',a.nombres()==='Conta,Macro,Mate,Micro');
  }
  console.log('=== Otra cuenta en la otra pestaña ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    b.run(`localStorage.setItem('gradehub_cache_owner','otra');`);
    b.agregar('r9','De otra cuenta');await esperar(10);
    chk('no se mezcla en esta pestaña',a.nombres()==='Micro');
  }
  console.log('=== Subir a la nube con algo ajeno pendiente no lo borra ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    a.setModal(true);
    b.agregar('r2','Macro');await esperar(10);
    a.agregar('r3','Conta');
    // Lo que hace subirConVersion al lograr la subida: guarda la base y S.
    a.run(`guardarBaseSync('u1',JSON.parse(JSON.stringify(S)))`);await esperar(10);
    chk('el disco conserva lo de la otra pestaña',n.disco()==='Conta,Macro,Micro');
    chk('y la otra pestaña no lo pierde',b.nombres().includes('Macro'));
    a.setModal(false);await esperar(1700);
    chk('al cerrar el modal la primera lo tiene',a.nombres()==='Conta,Macro,Micro');
  }
  console.log('=== Una pestaña con el código anterior no le borra nada a esta ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    b.agregar('r2','Macro');await esperar(10);
    // Escribe su S viejo entero (sin Macro) y sin firma.
    n.viejo(JSON.stringify({...estado()}));await esperar(400);
    chk('la pestaña nueva conserva Macro en memoria',b.nombres()==='Macro,Micro'&&a.nombres()==='Macro,Micro');
    b.agregar('r3','Conta');
    chk('y al guardar lo vuelve a escribir, como antes',n.disco()==='Conta,Macro,Micro');
  }
  console.log('=== Otra cuenta deja el disco vacío ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    b.run(`localStorage.setItem('gradehub_v1',JSON.stringify(freshState()));localStorage.setItem('gradehub_cache_owner','otra');`);await esperar(400);
    chk('esta pestaña no queda vacía',a.nombres()==='Micro'&&a.run('S.onboardingDone')===true);
  }
  console.log('=== Sin rebotes ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();await esperar(10);
    const antes=n.escriturasDe();
    b.agregar('r2','Macro');await esperar(50);
    chk('una edición es una sola escritura, sin eco de la otra pestaña',n.escriturasDe()-antes===1);
  }
  console.log('=== Una pestaña que reemplazó S entero no firma ni adopta ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    b.agregar('r2','Macro');await esperar(10);
    b.setModal(true);
    a.run(`S=freshState();save();`);await esperar(10);
    b.agregar('r3','Conta');
    chk('lo que escribe la otra no se vuelve «borrar todo»',n.disco()==='Conta,Macro,Micro');
    chk('ni deja el disco en el onboarding',JSON.parse(n.almacen.get('gradehub_v1')).onboardingDone===true);
  }
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    b.agregar('r2','Macro');await esperar(10);
    // Cerrar sesión: borra el disco y deja S vacío en memoria.
    a.run(`localStorage.removeItem('gradehub_v1');S=freshState();`);
    b.run('save();');b.agregar('r3','Conta');await esperar(400);
    chk('una pestaña que cerró sesión no adopta datos de la cuenta',a.nombres()==='');
    chk('ni vuelve a escribir un estado recortado',n.disco()==='Conta,Macro,Micro');
  }
  console.log('=== Copia antigua sin ids ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    const crudo=JSON.stringify({onboardingDone:true,tenant:'fen',userName:'E',historial:[],ramos:[{nombre:'Micro',categorias:[]},{nombre:'Macro',categorias:[]}]});
    n.almacen.set('gradehub_v1',crudo);
    for(const t of [a,b])t.run(`S=normalize(JSON.parse(${JSON.stringify(crudo)}));notarDiscoPestana(${JSON.stringify(crudo)});`);
    a.run(`S.userName='Otro';save();`);await esperar(400);
    chk('no se duplican ramos al fusionar',b.nombres()==='Macro,Micro'&&n.disco()==='Macro,Micro');
  }
  console.log('=== Al entrar con sesión, las pestañas siguen al día ===');
  {
    const n=navegador();n.almacen.set('gradehub_cache_owner','u1');const a=n.pestana(),b=n.pestana();
    a.run(`currentUser={id:'u1'}`);b.run(`currentUser={id:'u1'}`);
    // La nube trae un ramo de otro dispositivo; B lo fusiona al entrar.
    b.run(`aplicarNubeAlEntrar('u1',{...JSON.parse(localStorage.getItem('gradehub_v1')),ramos:[...S.ramos,{id:'rn',nombre:'Del celular',categorias:[]}]},true)`);await esperar(10);
    chk('la otra pestaña recibe lo que vino de la nube',a.nombres()==='Del celular,Micro');
    b.agregar('r2','Macro');await esperar(10);
    chk('y lo siguiente también',a.nombres()==='Del celular,Macro,Micro');
  }
  console.log('=== Una escritura ajena mientras la pestaña todavía carga ===');
  {
    const n=navegador();const a=n.pestana(),b=n.pestana();
    a.run('var __f=fusionarSync;fusionarSync=undefined;');
    b.agregar('r2','Macro');await esperar(50);
    a.run('fusionarSync=__f;');
    a.agregar('r3','Conta');await esperar(400);
    chk('no se pierde lo de la otra pestaña',n.disco().includes('Macro')||b.nombres().includes('Macro'));
    b.agregar('r4','Algebra');await esperar(400);
    chk('y vuelve al disco',n.disco().includes('Macro')&&n.disco().includes('Conta'));
  }
  console.log(`\n${ok} OK · ${fail} FAIL`);
  if(fail)process.exit(1);
})();
