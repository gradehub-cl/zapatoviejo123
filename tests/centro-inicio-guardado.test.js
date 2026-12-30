// Los avisos del centro van sobre «Mis ramos»: llegando de la red empujaban los
// ramos segundo y medio después de abrir. Se pinta lo último guardado al tiro.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../src/marketplace/centros.js','utf8');
const a=src.indexOf('let ayudantiasCentroInicio=[];'),b=src.indexOf('// Encuestas en Inicio: una a la vez',a);
assert(a>0&&b>a);
const caja={};let red=async()=>({data:[],error:null}),pintadas=0;
const ctx={JSON,Date,Promise,Array,S:{tenant:'uc'},currentUser:{id:'u1'},sesionCentro:()=>true,
  avisosCentroInicio:null,avisosCentroPedidos:false,avisosCentroAt:0,encuestasCentroInicio:[],verificacionesCentroInicio:[],
  leerClaveLocal:k=>caja[k]||null,ponerClaveLocal:(k,v)=>{if(v)caja[k]=v;else delete caja[k];},
  supabaseClient:{rpc:n=>red(n)},renderAvisosCentroInicio:()=>pintadas++,pintarAyudantiasRamo(){},document:{getElementById:()=>null},llegarSinSalto:(el,cambio)=>cambio()};
vm.createContext(ctx);vm.runInContext(src.slice(a,b),ctx);
const pedir=()=>{ctx.avisosCentroPedidos=false;return vm.runInContext('pedirAvisosCentroInicio()',ctx);};
const guardado=()=>JSON.parse(JSON.stringify(vm.runInContext('centroInicioGuardado()',ctx)));
const viejo={id:'v',hasta:'2020-01-01T00:00:00Z'},vigente={id:'a',hasta:'2099-01-01T00:00:00Z'};
(async()=>{
  assert.equal(guardado(),null);
  red=async n=>({data:n==='avisos_centros'?[vigente,viejo]:[],error:null});
  await pedir();
  assert.deepEqual(guardado(),[[vigente],[],[]],'lo vencido no se vuelve a mostrar');
  red=async()=>({data:null,error:{message:'x'}});await pedir();
  assert.equal(ctx.avisosCentroInicio.length,2,'si la red falla se queda lo que ya se veía');
  ctx.currentUser={id:'u2'};assert.equal(guardado(),null,'otra cuenta no lo hereda');ctx.currentUser={id:'u1'};
  ctx.S.tenant='uandes';assert.equal(guardado(),null,'otra universidad tampoco');ctx.S.tenant='uc';
  const g=JSON.parse(caja.gradehub_centro_inicio);g.at-=2*86400000;caja.gradehub_centro_inicio=JSON.stringify(g);
  assert.equal(guardado(),null,'pasado un día no se usa');
  red=async()=>({data:[],error:null});await pedir();assert.deepEqual(caja,{},'sin avisos no queda nada guardado');
  console.log('PASS centro-inicio-guardado');
})().catch(e=>{console.error(e);process.exit(1);});
