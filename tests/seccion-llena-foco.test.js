require('./fijar-fecha')('2026-12-23');
// «Marcar llena», deshacer, «Ver más opciones» y «Quitar marcas» repintan los
// horarios: el foco no puede caer a <body>. Siglas y secciones INVENTADAS; los
// toques pasan por el escucha real de la app.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const oyentes={},ids={},guardado=new Map();
let foco=null,opciones=null;
const body={};
const desescapar=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
function elemento(extra){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
  addEventListener(){},appendChild(){},focus(o){foco=this;opciones=o;},setAttribute(){},removeAttribute(){},getAttribute(){return null},contains(){return false},closest(){return null},querySelector(){return null},querySelectorAll(){return []},...extra};}
// Una caja que, como el navegador, al repintarse bota sus botones y con ellos el foco.
function caja(id){
  let html='';
  const c=elemento({hijos:[],contains:e=>c.hijos.includes(e),querySelectorAll:()=>c.hijos});
  Object.defineProperty(c,'innerHTML',{get:()=>html,set(v){
    html=String(v);
    if(c.hijos.includes(foco))foco=body;
    c.hijos=[...html.matchAll(/<(?:button|div)[^>]*(?:data-pb=|id="pb-rearme")[^>]*>/g)].map(m=>{
      const a=Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],desescapar(x[2])]));
      const e=elemento({caja:id,id:a.id,closest:s=>s==='[data-pb]'&&a['data-pb']?e:null});
      for(const k in a)if(k.startsWith('data-'))e.dataset[k.slice(5)]=a[k];
      return e;
    });
  }});
  return ids[id]=c;
}
// En el documento la pestaña va antes que la ventana del armador.
// En computador «Marcar llena» va dentro de la tarjeta del ramo, en #px-ramos.
const cajas=['arma-horario','px-horarios','px-ramos'].map(caja);
const hijos=()=>cajas.flatMap(c=>c.hijos);
ids['screen-agenda']=elemento({classList:{add(){},remove(){},toggle(){},contains:c=>c==='arma-horario'}});
const ctx={console,window:{addEventListener(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{getElementById:id=>id==='pb-rearme'?hijos().find(e=>e.id===id)||null:ids[id]||(ids[id]=elemento()),querySelector:()=>null,
    querySelectorAll:s=>s==='[data-pb="llena"]'?hijos().filter(e=>e.dataset.pb==='llena'):[],
    createElement:()=>elemento(),addEventListener(t,f){(oyentes[t]||(oyentes[t]=[])).push(f);},get activeElement(){return foco;},
    documentElement:elemento(),body,head:{appendChild(){}}},
  localStorage:{getItem:k=>guardado.has(k)?guardado.get(k):null,setItem:(k,v)=>guardado.set(k,String(v)),removeItem:k=>guardado.delete(k)},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','hojas.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx);
let avisos=[];
Object.assign(ctx,{closeModal(){},openModal(){},save(){},track(){},showToast:t=>avisos.push(t)});
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const sec=(sigla,nrc,seccion,dia,modulo)=>({sigla,nrc,seccion,horario:[{dias:[dia],modulo,tipo:'CLAS'}],vacantes_disponibles:5,profesores:[],vista_por_ultima_vez:'2026-12-23T12:00:00Z'});
// TST5001: la 1 y la 2 tienen el mismo horario; la 3 otro. QQQ5002 tiene dos.
const OFERTA={TST5001:[sec('TST5001',1001,1,'L',1),sec('TST5001',1002,2,'L',1),sec('TST5001',1003,3,'J',1)],QQQ5002:[sec('QQQ5002',2001,1,'L',2),sec('QQQ5002',2002,2,'V',2)]};
// `paso`: 'horarios' es la ventana del teléfono; 'todo', el armador de computador
// (ventana o incrustado en la pestaña), con las secciones en su propia columna.
function armar(paso='horarios'){
  ctx.__oferta=OFERTA;ctx.__paso=paso;avisos=[];cajas.forEach(c=>{c.innerHTML='';});
  run(`proximoLocalOlvidar();S={...S,tenant:'uc',ramos:[],historial:[],horariosGuardados:[]};_proximo=proximoEstadoInicial(proximoDueno());
    armaHorarioActivo=()=>true;proximoEsAncho=()=>false;armaHorarioTraerCupos=()=>{};armaHorarioSel=null;
    _proximo.ramos=[{sigla:'QQQ5002',nombre:''},{sigla:'TST5001',nombre:''}];_proximo.paso=__paso;_proximo.estadoHorarios='listo';
    for(const s in __oferta){_proximo.secciones.set(proximoPeriodo()+'|'+s,__oferta[s]);_proximo.pegadas.set(proximoPeriodo()+'|'+s,__oferta[s]);}
    _proximo.opcion=proximoResultadoActual().resultado.combinaciones.findIndex(c=>[1001,2001].every(n=>c.ramos.some(r=>r.secciones[0].nrc===n)));
    proximoRepintarPlanes()`);
}
const espera=()=>new Promise(r=>setTimeout(r,5));
async function tocar(que,{sigla,plan,nrc}={}){
  const b=hijos().find(e=>e.dataset.pb===que&&(!sigla||e.dataset.sigla===sigla)&&(!nrc||e.dataset.nrc===nrc)&&e.dataset.plan===plan);
  if(!b)throw Error('no está el botón '+que+' '+(sigla||''));
  foco=b;opciones=null;
  oyentes.click.forEach(f=>f({type:'click',target:b,preventDefault(){},stopPropagation(){}}));
  await espera();
}
const enLlena=(sigla,plan)=>hijos().includes(foco)&&foco.dataset.pb==='llena'&&foco.dataset.sigla===sigla&&foco.dataset.plan===plan&&opciones?.preventScroll===true;
const enRearme=()=>hijos().includes(foco)&&foco.id==='pb-rearme';
const guardarPlan=()=>{run('proximoGuardarHorario(_proximo.opcion);_proximo.guardado=S.horariosGuardados[0].id;proximoRepintarPlanes()');return run('S.horariosGuardados[0].id');};

(async()=>{
  for(const [paso,nombre] of [['horarios','ventana en el teléfono'],['todo','armador de computador, también dentro de «Arma tu horario»']]){
    console.log('\n'+nombre);
    armar(paso);if(paso==='todo'){run("_proximo.activo='TST5001'");run('proximoRepintarPlanes()');}
    await tocar('llena',{sigla:'TST5001'});
    chk('otra sección con el mismo horario: sigue en «Marcar llena» del ramo, con el NRC nuevo',/Usa la sección 2/.test(avisos[0])&&enLlena('TST5001')&&foco.dataset.nrc==='1002');
    await tocar('llena',{sigla:'TST5001'});
    chk('rearmar sigue enfocando el aviso',enRearme());
    await tocar('mover');
    chk('«Ver más opciones» deja el foco en el aviso, sin mover la página',enRearme()&&opciones?.preventScroll===true);
    const todas=hijos().find(e=>e.dataset.pb==='deshacer'&&e.dataset.nrc.includes(','));
    await tocar('deshacer',{nrc:todas.dataset.nrc});
    chk('«Deshacer todas» lo deja en «Marcar llena» del ramo que vuelve',run('_proximo.llenas.size')===0&&enLlena('TST5001'));

    armar(paso);if(paso==='todo')run("_proximo.activo='TST5001'");guardarPlan();
    run("_proximo.llenas.set(1001,{sigla:'TST5001',seccion:1});proximoRepintarPlanes()");
    await tocar('llena',{sigla:'TST5001'});
    chk('deshacer la marca: sigue en el mismo botón',run('_proximo.llenas.size')===0&&enLlena('TST5001'));

    armar(paso);if(paso==='todo')run("_proximo.activo='TST5001'");guardarPlan();
    // Sin la oferta a mano y sin conexión.
    run('proximoCargarSecciones=async()=>false;_proximo.secciones.clear();_proximo.pegadas.clear();S.horariosGuardados[0].ramos.forEach(r=>{r.otras=[];r.planB=[{seccion:3,nrc:1003}];});proximoRepintarPlanes()');
    await tocar('llena',{sigla:'TST5001'});
    chk('plan guardado sin oferta: sigue en el mismo botón',/^Marcada llena/.test(avisos.at(-1))&&enLlena('TST5001'));
  }

  console.log('\nTarjeta del plan en la pestaña, con el armador también pintado');
  armar();let id=guardarPlan();
  await tocar('llena',{sigla:'TST5001',plan:id});
  chk('otra sección: el foco queda en la pestaña, no en el armador',/ahora usa la sección 2/.test(avisos.at(-1))&&enLlena('TST5001',id)&&foco.dataset.nrc==='1002');
  run("_proximo.llenas.set(1002,{sigla:'TST5001',seccion:2});proximoRepintarPlanes()");
  await tocar('llena',{sigla:'TST5001',plan:id});
  chk('deshacer: queda en la pestaña',enLlena('TST5001',id));
  armar();id=guardarPlan();
  run('_proximo.secciones.clear();_proximo.pegadas.clear();S.horariosGuardados[0].ramos.forEach(r=>{r.otras=[];r.planB=[{seccion:3,nrc:1003}];});proximoRepintarPlanes()');
  await tocar('llena',{sigla:'TST5001',plan:id});
  chk('sin oferta: queda en la pestaña',/^Marcada llena/.test(avisos.at(-1))&&enLlena('TST5001',id));

  console.log('\nBordes');
  const otro=elemento();
  await tocar('llena',{sigla:'TST5001',plan:id});
  run('proximoCargarSecciones=()=>new Promise(r=>{__soltar=()=>r(false);})');
  await tocar('llena',{sigla:'TST5001',plan:id});
  foco=otro;run('__soltar()');await espera();
  chk('si mientras cargaba pasó a otro control, no se lo quita',foco===otro);
  armar();
  let error=null;
  try{run("_proximo.ramos=[];_proximo.llenas.set(1001,{sigla:'TST5001',seccion:1});S.horariosGuardados=[];proximoLlenaDeshacer([1001]);proximoSeLleno('TST5001',1001)");}catch(e){error=e;}
  chk('sin ningún botón a la vista no falla',!error&&!hijos().some(e=>e.dataset.pb==='llena'));
  console.log(`\n${ok} OK, ${fail} FAIL`);
  if(fail)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
