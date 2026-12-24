// supabase-js no lanza los errores: los devuelve. Sacar a alguien, salir del
// centro o retirar algo los ignoraba, y la pantalla seguía como si hubiera
// funcionado: «Salir» te sacaba de la cuenta aunque siguieras adentro.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../src/marketplace/centros.js','utf8');
const a=src.indexOf('const _accionesCentro'),b=src.indexOf('function abrirTraspasoCentro');
assert(a>0&&b>a);
const hechos=[],avisos=[];let confirmar=null,respuesta=async()=>({error:null});
const ctx={navigator:{onLine:true},JSON,Set,currentUser:{id:'yo'},centroDirectiva:{c1:[]},
  centroActivo:()=>({id:'c1',nombre:'CEE'}),showConfirm:(t,d,f)=>{confirmar=f;},showToast:m=>avisos.push(m),
  supabaseClient:{rpc:n=>{hechos.push(n);return respuesta();}},
  cargarCentros:async()=>hechos.push('recargar'),volverACuentaPropia:()=>hechos.push('volver'),renderCentro:()=>hechos.push('pintar')};
vm.createContext(ctx);vm.runInContext(src.slice(a,b),ctx);
(async()=>{
  respuesta=async()=>({error:{message:'x'}});
  ctx.salirDeCentro();await confirmar();
  assert.deepEqual(hechos,['centro_quitar_miembro'],'si falla no sale de la cuenta');
  assert.deepEqual(avisos,['No pudimos sacarte de CEE. Intenta de nuevo.']);
  ctx.navigator.onLine=false;respuesta=async()=>{throw new Error('red');};
  ctx.quitarMiembroCentro('otra');await confirmar();
  assert.equal(avisos[1],'No pudimos sacar a esta persona. Estás sin conexión.');
  hechos.length=0;respuesta=async()=>({error:null});
  ctx.salirDeCentro();await confirmar();
  assert.deepEqual(hechos,['centro_quitar_miembro','recargar','volver']);assert.equal(avisos.length,2);
  respuesta=async()=>({error:{code:'P0001',message:'traspasa el mando antes de salir'}});
  ctx.salirDeCentro();await confirmar();assert.equal(avisos[2],'No pudimos sacarte de CEE. Traspasa el mando antes de salir.');
  hechos.length=0;let soltar;respuesta=()=>new Promise(r=>soltar=r);
  const uno=vm.runInContext("accionCentro('centro_retirar_aviso',{p_aviso:1},'No.')",ctx);
  assert.equal(await vm.runInContext("accionCentro('centro_retirar_aviso',{p_aviso:1},'No.')",ctx),false);
  soltar({error:null});assert.equal(await uno,true);assert.equal(hechos.length,1,'dos toques, una sola llamada');
  // Invitar: la hoja se abre al tocar (sin segundo toque que cree otro link),
  // el fallo trae «Reintentar» y una hoja ya cerrada no se vuelve a abrir.
  const c=src.indexOf('async function invitarACentro'),d=src.indexOf('async function compartirLinkCentro');
  const espera={isConnected:true},hoja={innerHTML:'',querySelector:()=>espera};let abierta=false,aperturas=0;
  Object.assign(ctx,{esc:String,centroInvitacion:'',openModal:()=>{abierta=true;aperturas++;},
    document:{getElementById:id=>id==='modal'?{classList:{contains:()=>abierta}}:hoja}});
  vm.runInContext(src.slice(c,d),ctx);
  let llega;respuesta=()=>new Promise(r=>llega=r);
  let fin=ctx.invitarACentro();assert(abierta);assert.match(hoja.innerHTML,/Creando el link/);
  llega({data:null,error:{message:'x'}});await fin;assert.match(hoja.innerHTML,/data-accion="invitarACentro">Reintentar/);
  fin=ctx.invitarACentro();llega({data:'ABC',error:null});await fin;assert.match(hoja.innerHTML,/\?centro=ABC/);
  fin=ctx.invitarACentro();abierta=false;const antes=aperturas;llega({data:'DEF',error:null});await fin;
  assert.equal(aperturas,antes);assert.doesNotMatch(hoja.innerHTML,/DEF/);
  console.log('PASS centro-accion-fallida');
})().catch(e=>{console.error(e);process.exit(1);});
