// Las acciones del admin no muestran el error crudo de Supabase o del navegador:
// pasa solo el aviso propio en español (P0001) y lo demás cae al respaldo.
// En ios el panel vive en src/marketplace/ (bundle marketplace.js); «Terminar»
// con pausa previa, «Por cobrar» y Encuestas no están en este panel.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
// DOM mínimo: cada selector da siempre el mismo nodo; las listas se declaran en `listas`.
class N{
  constructor(dataset={},listas={}){this.dataset=dataset;this.listas=listas;this.uno={};this.listeners={};this.value='';this.isConnected=true;this.textContent='';}
  querySelector(s){return this.uno[s]||(this.uno[s]=new N());}
  querySelectorAll(s){return this.listas[s]||[];}
  addEventListener(k,f){this.listeners[k]=f;}
  setAttribute(){}removeAttribute(){}focus(){}
}
const toasts=[];let respuestas={},confirmacion;
const ctx={console,Intl,setTimeout,currentUser:{id:'admin-sintetico'},TENANTS:{uc:{label:'UC'}},
  esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),
  document:{addEventListener(){},getElementById(){return null;}},
  supabaseClient:{rpc:async n=>n in respuestas?respuestas[n]:{data:[],error:null}}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','marketplace.js'),'utf8'),ctx);
const run=c=>vm.runInContext(c,ctx);
ctx.showToast=(texto,error)=>toasts.push({texto,error});
ctx.showConfirm=(_t,_d,fn)=>{confirmacion=fn();};
ctx.campoPesos=()=>{};
ctx.botonEnvioDe=f=>f.querySelector('[type=submit]');

const sinRed={error:{message:'TypeError: Load failed',details:'',hint:'',code:''}};
const sinPermiso={error:{message:'permission denied for function x',code:'42501'}};
const aviso=message=>({error:{code:'P0001',message}});
const publicado='2026-09-01T00:00:00Z';

(async()=>{
  // mensajeErrorAdmin: solo pasa un P0001 corto o un Error propio.
  const msj=(e)=>{ctx.__e=e;return run("mensajeErrorAdmin(__e,'Respaldo.')");};
  assert.equal(msj({message:'TypeError: Failed to fetch',code:''}),'Respaldo.');
  assert.equal(msj({message:'permission denied for function admin_pausar_anuncio',code:'42501'}),'Respaldo.');
  assert.equal(msj({message:'column "x" does not exist',code:'P0001'}),'Respaldo.','P0001 con texto de Postgres tampoco');
  assert.equal(msj({message:'el anuncio ya fue pausado',code:'P0001'}),'El anuncio ya fue pausado');
  assert.equal(msj(run("new TypeError('Load failed')")),'Respaldo.');
  assert.equal(msj(run("new TypeError('Cannot read properties of null')")),'Respaldo.','un TypeError de código no se muestra');
  assert.equal(msj(run("Error('Elige un PDF de hasta 10 MB.')")),'Elige un PDF de hasta 10 MB.');
  assert.equal(msj(null),'Respaldo.');assert.equal(msj(undefined),'Respaldo.');

  // Cada acción: sin red y sin permiso, el respaldo; con P0001, el aviso de la RPC.
  const probar=async(nombre,rpc,accion,respaldo)=>{
    for(const malo of [sinRed,sinPermiso]){
      respuestas={[rpc]:malo};assert.equal(await accion(),respaldo,nombre+': respaldo en español');
    }
    respuestas={[rpc]:aviso('Ese anuncio ya cambió de estado')};
    assert.equal(await accion(),'Ese anuncio ya cambió de estado',nombre+': el aviso propio se muestra');
  };
  const toast=async f=>{toasts.length=0;await f();assert.equal(toasts.length,1);assert.equal(toasts[0].error,true);return toasts[0].texto;};

  // Panel: llamar (pausar), nota y cobro.
  const pausar=new N({adminPausar:'a1'}),nota=new N({adminNota:'p1'});
  const fila=new N({adminCobro:'a1',publicadoAt:publicado});
  fila.querySelector('[data-cobro-estado]').value='pendiente';
  const guardar=fila.querySelector('[data-cobro-guardar]');
  ctx.__raiz=new N({},{'[data-admin-pausar]':[pausar],'[data-admin-nota]':[nota],'[data-admin-cobro]':[fila]});
  await run('pintarPanelAdmin(__raiz)');
  const conConfirmar=b=>()=>toast(async()=>{b.listeners.click();await confirmacion;});
  await probar('llamar','admin_pausar_anuncio',conConfirmar(pausar),'No se aplicó el cambio. Actualiza el panel e intenta de nuevo.');
  await probar('nota','admin_nota_profesor',()=>toast(()=>nota.listeners.click()),'No se guardó la nota. Actualiza el panel e intenta de nuevo.');
  const cobrar=()=>toast(()=>guardar.listeners.click());
  await probar('cobro','admin_marcar_cobro_publicacion',cobrar,'No se pudo guardar el cobro.');

  // Sin el SQL de cobros y con la publicación cambiada, el aviso de marcarCobroAdmin se sigue viendo.
  respuestas={admin_marcar_cobro_publicacion:{error:{code:'PGRST202',message:'function missing'}},admin_panel_clases:{data:[]}};
  assert.equal(await cobrar(),'La publicación cambió o es histórica. Actualiza el panel y aplica el SQL antes de editar ese cobro.');
  console.log('PASS admin: las acciones muestran avisos en español, nunca el error crudo');
})().catch(e=>{console.error(e);process.exit(1);});
