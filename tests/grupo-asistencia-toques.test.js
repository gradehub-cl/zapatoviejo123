// «Voy» / «No puedo» en la sala del grupo: el foco queda en el botón tocado y
// dos toques seguidos no se cruzan. Personas y salas sintéticas; funciones
// reales de los bundles con un rpcAmigos que se resuelve a mano.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const nuevo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];},focus(){},dataset:{}});

// Caja mínima: al cambiar su HTML nacen botones nuevos, como en el navegador.
let botones=[];
const titulo={...nuevo(),focus(){ctx.document.activeElement=titulo;}};
const caja={...nuevo(),
  set innerHTML(html){
    botones=[...html.matchAll(/<button\b[^>]*>/g)].map(([tag])=>{
      const dataset=Object.fromEntries([...tag.matchAll(/data-([a-z]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
      const b={dataset,presionado:/aria-pressed="true"/.test(tag),focus(){ctx.document.activeElement=b;}};
      return b;
    });
  },
  contains:e=>botones.includes(e),
  querySelector:s=>s==='h1'?titulo:s==='.grupo-actividad'&&botones.length?{}:null,
  querySelectorAll:s=>s==='[data-amigos]'?botones.filter(b=>b.dataset.amigos):[]};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{activeElement:null,getElementById:id=>id==='amigos-body'?caja:nuevo(),createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},
  history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},requestAnimationFrame(){return 0;},cancelAnimationFrame(){},URL,
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=codigo=>vm.runInContext(codigo,ctx);

let llamadas=[],avisos=[];
ctx.__rpc=(nombre,args)=>new Promise((resolver,rechazar)=>llamadas.push({nombre,sala:args.p_reserva,va:args.p_va,resolver,rechazar}));
ctx.__aviso=(texto,error)=>avisos.push({texto,error});
run('rpcAmigos=__rpc;showToast=__aviso;');
const abrir=()=>{
  llamadas=[];avisos=[];
  ctx.__cal=['r1','r2'].map((id,i)=>({tipo:'reserva',id,username:'beto',nombre:'Beto',yo:false,fecha:'2099-02-09',inicio:`1${i}:00`,fin:`1${i+1}:00`,titulo:'Sala '+id}));
  run(`S.ramos=[];currentUser={id:'u'};amigosCalendarioDisponible=true;
    amigosGrupoDetalle={id:'g1',filas:[{username:'ana',nombre:'Ana',estado:'miembro',yo:true},{username:'beto',nombre:'Beto',estado:'miembro',ramos:null}],cal:__cal,nov:[],asist:[]};
    pintarActividadGrupo(amigosGrupoDetalle);`);
};
const tocar=(sala,va)=>run(`marcarVoy(amigosGrupoDetalle,'${sala}',${va})`);
const mia=sala=>run(`(amigosGrupoDetalle.asist.find(a=>a.reserva==='${sala}'&&a.yo)||{va:null}).va`);
const boton=va=>botones.find(b=>b.dataset.amigos==='reserva-voy'&&b.dataset.va===String(va));

let ok=0;const chk=async(n,f)=>{abrir();await f();ok++;console.log('  OK   '+n);};
(async()=>{
  await chk('dos toques en la misma sala mandan una sola respuesta, y se ve al instante',async()=>{
    const p=tocar('r1',true);
    assert.equal(mia('r1'),true);assert.equal(boton(true).presionado,true,'se marca sin esperar');
    const q=tocar('r1',false);
    assert.equal(llamadas.length,1);assert.equal(mia('r1'),true,'el segundo toque no cambia lo que se ve');
    llamadas[0].resolver();await Promise.all([p,q]);
    const r=tocar('r1',false);
    assert.equal(llamadas.length,2,'al terminar, se puede volver a tocar');assert.equal(llamadas[1].va,false);
    llamadas[1].resolver();await r;
    assert.equal(mia('r1'),false);
  });
  await chk('otra sala responde igual, y si una falla no borra la respuesta de la otra',async()=>{
    const p=tocar('r1',true),q=tocar('r2',false);
    assert.deepEqual(llamadas.map(l=>l.sala),['r1','r2']);
    llamadas[1].resolver();await q;
    llamadas[0].rechazar(new Error('sin red'));await p;
    assert.equal(mia('r1'),null);assert.equal(mia('r2'),false);
  });
  await chk('si falla, vuelve lo que había, avisa y se puede reintentar',async()=>{
    const a=tocar('r1',true);llamadas[0].resolver();await a;
    const p=tocar('r1',false);llamadas[1].rechazar(new Error('sin red'));await p;
    assert.equal(mia('r1'),true);assert.equal(boton(true).presionado,true);
    assert.equal(avisos.length,1);assert.equal(avisos[0].error,true);
    const q=tocar('r1',false);assert.equal(llamadas.length,3);
    llamadas[2].resolver();await q;assert.equal(mia('r1'),false);
  });
  await chk('si falla con otro grupo abierto, no toca ese grupo ni avisa',async()=>{
    const p=tocar('r1',true);
    run(`amigosGrupoDetalle={...amigosGrupoDetalle,id:'g2',asist:[]}`);
    llamadas[0].rechazar(new Error('sin red'));await p;
    assert.equal(run('amigosGrupoDetalle.asist.length'),0);assert.equal(avisos.length,0);
  });
  for(const va of [false,true])await chk(`el foco se queda en «${va?'Voy':'No puedo'}»`,async()=>{
    const antes=boton(va);antes.focus();
    const p=tocar('r1',va);
    assert.notEqual(ctx.document.activeElement,antes,'se repintó');
    assert.equal(ctx.document.activeElement.dataset.va,String(va));
    llamadas[0].resolver();await p;
  });
  await chk('un botón sin data-va recupera el foco como siempre',async()=>{
    botones.find(b=>b.dataset.amigos==='reserva-nueva').focus();
    const p=tocar('r1',true);
    assert.equal(ctx.document.activeElement.dataset.amigos,'reserva-nueva');assert.ok(botones.includes(ctx.document.activeElement));
    llamadas[0].resolver();await p;
  });
  console.log(`\nPASS: ${ok}`);
})().catch(e=>{console.error(e);process.exit(1);});
