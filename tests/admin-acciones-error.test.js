// Las acciones del admin no muestran el error crudo de Supabase o del navegador:
// pasa solo el aviso propio en español (P0001) y lo demás cae al respaldo.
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
vm.runInContext(['marketplace.js','profesor.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n'),ctx);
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
  // Cada acción: sin red y sin permiso, el respaldo; con P0001, el aviso de la RPC.
  const probar=async(nombre,rpc,accion,respaldo)=>{
    for(const malo of [sinRed,sinPermiso]){
      respuestas={[rpc]:malo};assert.equal(await accion(),respaldo,nombre+': respaldo en español');
    }
    respuestas={[rpc]:aviso('Ya hay una encuesta para ese público')};
    assert.equal(await accion(),'Ya hay una encuesta para ese público',nombre+': el aviso propio se muestra');
  };
  const toast=async f=>{toasts.length=0;await f();assert.equal(toasts.length,1);assert.equal(toasts[0].error,true);return toasts[0].texto;};

  // Panel: llamar (pausar), terminar campaña, nota y cobro.
  const pausar=new N({adminPausar:'a1'}),terminar=new N({adminTerminarActivo:'a1',publicadoAt:publicado}),nota=new N({adminNota:'p1'});
  const fila=new N({adminCobro:'a1',publicadoAt:publicado});
  fila.querySelector('[data-cobro-estado]').value='pendiente';
  const guardar=fila.querySelector('[data-cobro-guardar]');
  ctx.__raiz=new N({},{'[data-admin-pausar]':[pausar],'[data-admin-terminar-activo]':[terminar],'[data-admin-nota]':[nota],'[data-admin-cobro]':[fila]});
  await run('pintarPanelAdmin(__raiz)');
  const conConfirmar=b=>()=>toast(async()=>{b.listeners.click();await confirmacion;});
  await probar('llamar','admin_pausar_anuncio',conConfirmar(pausar),'No se aplicó el cambio. Actualiza el panel e intenta de nuevo.');
  await probar('terminar','admin_pausar_anuncio',conConfirmar(terminar),'No se pudo terminar. Actualiza el panel e intenta de nuevo.');
  await probar('nota','admin_nota_profesor',()=>toast(()=>nota.listeners.click()),'No se guardó la nota. Actualiza el panel e intenta de nuevo.');
  const cobrar=()=>toast(()=>guardar.listeners.click());
  await probar('cobro','admin_marcar_cobro_publicacion',cobrar,'No se pudo guardar el cobro.');

  // Deshacer un pago en «Por cobrar».
  const deshacer=new N({pcDeshacer:'a1'}),porCobrar=new N();
  porCobrar.uno['[data-admin-por-cobrar]']=new N({},{'[data-pc-deshacer]':[deshacer]});
  ctx.__pc=porCobrar;
  ctx.__profes=[{user_id:'p1',nombre:'Profe Uno',estado:'aprobado',anuncios:[{id:'a1',titulo:'Clase',estado:'publicado',precio_clp:10000,
    publicado_at:publicado,vence_at:'2026-09-10T00:00:00Z',campana:{dias:14,tope_clp:10000,dias_cobrados:8,vistas:20,aperturas:0,contactos:1},
    cobros:[{publicado_at:publicado,estado:'cobrado',monto_clp:2000,actualizado_at:publicado}]}]}];
  run("enlazarPorCobrarAdmin(__pc,__profes,Date.parse('2026-09-12T00:00:00Z'),null,async()=>{})");
  await probar('deshacer pago','admin_marcar_cobro_publicacion',conConfirmar(deshacer),'No se pudo deshacer.');

  // Sin el SQL de cobros y con la publicación cambiada, el aviso de marcarCobroAdmin se sigue viendo.
  respuestas={admin_marcar_cobro_publicacion:{error:{code:'PGRST202',message:'function missing'}},admin_panel_clases:{data:[]}};
  const cambio='La publicación cambió o es histórica. Actualiza el panel y aplica el SQL antes de editar ese cobro.';
  assert.equal(await cobrar(),cambio);
  assert.equal(await conConfirmar(deshacer)(),cambio);

  // Encuestas: crear y cambiar de estado.
  respuestas={admin_encuestas:{data:[{id:'e1',pregunta:'Encuesta sintética',publico:'uc',inicio:'2026-01-01',termino:'2099-01-01',estado:'activa'}]}};
  const cambiar=new N({encuestaCambiar:'pausada'}),caja=new N({encuestaAdmin:'e1'},{'[data-encuesta-cambiar]':[cambiar]});
  const raiz=ctx.__enc=new N({},{'[data-encuesta-admin]':[caja]}),form=raiz.querySelector('.encuesta-crear form');
  form.elements=Object.fromEntries(['pregunta','tipo','opciones','publico','inicio','termino'].map(k=>[k,new N()]));
  Object.entries({tipo:'texto',pregunta:'Encuesta sintética',inicio:'2026-01-01',termino:'2099-01-01'}).forEach(([k,v])=>{form.elements[k].value=v;});
  await run('renderAdminEncuestas(__enc)');
  await probar('crear encuesta','admin_crear_encuesta',async()=>{
    await form.listeners.submit({preventDefault(){}});return raiz.querySelector('[data-crear-estado]').textContent;
  },'No se creó la encuesta. Intenta de nuevo.');
  await probar('cambiar encuesta','admin_estado_encuesta',async()=>{
    cambiar.listeners.click();await new Promise(setImmediate);return caja.querySelector('[data-encuesta-totales]').textContent;
  },'No se aplicó el cambio.');
  console.log('PASS admin: las acciones muestran avisos en español, nunca el error crudo');
})().catch(e=>{console.error(e);process.exit(1);});
