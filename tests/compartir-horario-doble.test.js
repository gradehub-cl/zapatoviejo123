// La hoja «Comparte tu horario» con toques repetidos: mientras una acción corre,
// otro toque no la repite, y la imagen avisa que se está armando.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(leer).join('\n');
let ok=0,mal=0;const chk=(n,c)=>{if(c)ok++;else{mal++;process.exitCode=1;}console.log((c?'  OK   ':'  FAIL ')+n);};
const pausa=async()=>{for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));};

// El mismo armado de tests/compartir-horario.test.js.
function app({guardado={}}={}){
  const ids={},timers=[],eventos=[],creados=[];
  const nuevo=tag=>{const cl=new Set(),o={tag,style:{setProperty(){},removeProperty(){}},hidden:false,dataset:{},value:'',innerHTML:'',textContent:'',className:'',_o:{},
    addEventListener(n,f){this._o[n]=f;},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},focus(){},remove(){this.fuera=true;},close(){},showModal(){this.open=true;},click(){},
    classList:{add:(...a)=>a.forEach(x=>cl.add(x)),remove:(...a)=>a.forEach(x=>cl.delete(x)),toggle(){},contains:x=>cl.has(x)},querySelector(){return null;},querySelectorAll(){return [];},insertAdjacentHTML(){}};
    if(tag==='dialog'){o.estado={textContent:''};o.querySelector=q=>q==='.ch-estado'?o.estado:null;creados.push(o);}return o;};
  const window={Capacitor:{isNativePlatform:()=>true},addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  const almacen={getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}};
  const ctx={window,document:{getElementById:id=>ids[id]=ids[id]||nuevo(),createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
    localStorage:almacen,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{userAgent:''},URL,URLSearchParams,
    location:{origin:'https://gradehub.cl',hostname:'localhost',pathname:'/',search:'',hash:'',href:'https://gradehub.cl/'},history:{state:null,replaceState(){}},
    setTimeout:f=>{timers.push(f);return timers.length;},clearTimeout(){},console,gtag:(t,n,d)=>eventos.push([n,d]),requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:window.matchMedia};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx);
  run(`renderHome=()=>{};renderStats=()=>{};renderAgenda=()=>{};renderPerfil=()=>{};globalThis.__toasts=[];showToast=t=>__toasts.push(t);openModal=()=>{};closeModal=()=>{};showTab=()=>{};globalThis.__abierto=0;abrirProximoSemestre=()=>{__abierto++;};`);
  ids['horario-recibido']={};
  const entrar=tenant=>run(`S=normalize(Object.assign(freshState(),{tenant:'${tenant}',onboardingDone:true}));`);
  return {ctx,run,ids,guardado,eventos,timers,creados,entrar,json:c=>JSON.parse(run(`JSON.stringify(${c})`))};
}
const PLAN=`{tenant:'uc',periodo:'2027-1',ramos:[{sigla:'TST1001',nombre:'Cálculo_de.prueba ~ (I)',seccion:3,nrc:14502,profesores:['Persona Sintética'],otras:[{seccion:4,nrc:1}],planB:[]},{sigla:'TST2002',nombre:'',seccion:1,nrc:20001}],
  bloques:[{sigla:'TST1001',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST1001',dia:'W',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST1001',dia:'V',modulo:4,tipo:'AYU',fijo:false},{sigla:'TST2002',dia:'M',modulo:3,tipo:'CLAS',fijo:true}]}`;

const error=name=>Object.assign(new Error(name),{name});
// Hoja abierta con promesas que se resuelven a mano. Como el navegador real,
// `share` rechaza con InvalidStateError si ya hay uno en curso.
function abrir({conHoja=true}={}){
  const a=app();a.entrar('uc');
  const r={a,shares:[],copias:[],imagenes:[]};
  const pendiente=lista=>new Promise((si,no)=>lista.push({si,no}));
  let compartiendo=false;
  if(conHoja){
    a.ctx.navigator.share=()=>{
      if(compartiendo){r.repetidos=(r.repetidos||0)+1;return Promise.reject(error('InvalidStateError'));}
      compartiendo=true;return pendiente(r.shares).finally(()=>{compartiendo=false;});
    };
    a.ctx.navigator.canShare=()=>true;
  }
  a.ctx.navigator.clipboard={writeText:()=>pendiente(r.copias)};
  a.ctx.__imagen=()=>pendiente(r.imagenes);
  a.run(`abrirCompartirHorario(${PLAN},{imagen:__imagen})`);
  r.d=a.creados.at(-1);
  r.clic=x=>r.d._o.click({target:{closest:()=>({dataset:{ch:x}})}});
  r.tocar=async x=>{r.clic(x);await pausa();};
  r.estado=()=>r.d.estado.textContent;
  return r;
}
const ARCHIVO={name:'horario.png'};

(async()=>{
  console.log('\n=== Mandar el link ===');
  let h=abrir();
  h.clic('link');
  chk('share se llama en el mismo toque, sin esperas antes',h.shares.length===1);
  await h.tocar('link');
  chk('dos toques: un solo share y ninguna copia',h.shares.length===1&&!h.repetidos&&h.copias.length===0);
  await h.tocar('copiar');await h.tocar('imagen');
  chk('tampoco parten las otras acciones',h.copias.length===0&&h.imagenes.length===0);
  h.shares[0].no(error('AbortError'));await pausa();
  chk('cancelar no copia nada',h.copias.length===0&&h.estado()==='');
  await h.tocar('link');
  chk('después de cancelar se puede tocar de nuevo',h.shares.length===2);

  console.log('\n=== Copiar el link ===');
  h=abrir({conHoja:false});
  await h.tocar('copiar');await h.tocar('copiar');
  chk('dos toques: una sola copia',h.copias.length===1);
  h.copias[0].no(error('NotAllowedError'));await pausa();
  chk('si falla lo dice',h.estado()==='No se pudo copiar el link');
  await h.tocar('copiar');
  chk('y se puede tocar de nuevo',h.copias.length===2);

  console.log('\n=== La imagen ===');
  h=abrir();
  await h.tocar('imagen');
  chk('avisa mientras la arma',h.estado()==='Preparando la imagen…');
  await h.tocar('imagen');
  chk('dos toques la arman una vez',h.imagenes.length===1);
  h.imagenes[0].si(ARCHIVO);await pausa();await h.tocar('imagen');
  chk('con la hoja del sistema abierta tampoco se repite',h.imagenes.length===1&&h.shares.length===1);
  h.shares[0].si();await pausa();
  chk('al terminar bien el estado queda limpio',h.estado()==='');
  await h.tocar('imagen');h.imagenes[1]?.si(ARCHIVO);await pausa();h.shares[1]?.no(error('AbortError'));await pausa();
  chk('al cancelar la hoja también',h.imagenes.length===2&&h.shares.length===2&&h.estado()==='');
  await h.tocar('imagen');h.imagenes[2]?.si(ARCHIVO);await pausa();h.shares[2]?.no(error('NotAllowedError'));await pausa();
  chk('si falla compartir queda el error',h.estado()==='No se pudo compartir la imagen');
  await h.tocar('imagen');h.imagenes[3]?.no(error('Error'));await pausa();
  chk('si falla armarla queda el error',h.imagenes.length===4&&h.estado()==='No pudimos crear la imagen');
  await h.tocar('link');
  chk('y se puede tocar de nuevo',h.shares.length===4);

  console.log('\n=== Cerrar siempre funciona ===');
  h=abrir();await h.tocar('imagen');await h.tocar('cerrar');
  chk('«Cerrar» con una acción en curso',h.d.fuera===true);
  h=abrir();await h.tocar('link');h.d._o.click({target:h.d});
  chk('tocar fuera con una acción en curso',h.d.fuera===true);
  console.log(`\nPASS: ${ok}   FAIL: ${mal}`);
})().catch(e=>{console.error(e);console.log(`\nPASS: ${ok}   FAIL: ${mal+1}`);process.exit(1);});
