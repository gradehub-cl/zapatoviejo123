
// ─── RECOMENDACIÓN EN INICIO ────────────────────────────────────────────────
//
// La segunda puerta de docs/marketplace-clases.md. Una clase cuyo público
// calza con uno de tus ramos aparece junto a ese ramo en Inicio, con su
// etiqueta de publicidad. Reglas que no se negocian:
//
// - Se decide en el navegador con `seleccionarClaseApoyo`: se descargan los
//   anuncios públicos de tu universidad y se comparan acá con tus ramos y notas.
//   Nada de eso viaja para elegir.
// - Solo en Inicio, nunca en la ficha del ramo, la Agenda ni el ingreso de notas.
// - Se muestra mientras siga calzando, hasta cerrarla con la X. Cerrar oculta
//   solo ese anuncio hasta la medianoche de Chile en todos los dispositivos
//   de la cuenta (Lucas, 2026-10-31). Hasta dos ramos rotan por separado;
//   al día siguiente pueden aparecer otra vez. El catálogo sigue disponible.
// - No dice "reprobando" ni diagnostica: ofrece apoyo para el ramo.
// - El cierre y el día viven en `gradehub_marketplace_v1`, aparte de
//   gradehub_v1: apagar esto no toca el estado académico.
//
// RECOMENDACIONES_CLASES_ACTIVAS es el interruptor. Apagarlo esconde el banner
// sin tocar el catálogo, que es la puerta abierta a todos.
const RECOMENDACIONES_CLASES_ACTIVAS=true;
// «Usar mis notas para elegir anuncios» (Ajustes, Lucas 2026-11-17): prendido
// salvo que la persona lo apague. Apagado no hay recomendación en Inicio, que
// es lo único que compara notas y avance; Apoyo y el catálogo siguen abiertos.
// Campo opcional de la cuenta: sin él (cuentas existentes) cuenta como prendido.
function anunciosConNotasActivos(){return !(S&&S.anunciosConNotas===false);}
// VERSIÓN B, solo si Apple rechaza por la guía 2.5.18 (datos escolares para
// elegir anuncios): en la app de iPhone Inicio no recomienda clases. Apoyo y
// el catálogo, que la persona abre y busca, siguen iguales; la web no cambia.
// No se recomienda «solo por ramo»: cada campaña declara su público por
// promedio y avance, y mostrarla a todo el ramo la cobraría por vistas que el
// profesor no eligió. Va en una versión nueva de la app, nunca por interruptor.
// Android salió con la misma versión B, pero esa regla es de Apple. APAGADO
// hasta que Martín confirme en Play Console «contiene anuncios» y la seguridad
// de los datos. La app de Android carga gradehub.cl: ponerlo en true la prende
// al publicar, sin versión nueva. Ahí hay que cambiar también «¿Dónde aparece
// mi anuncio?» en profes.html (un test lo exige).
const RECOMENDACIONES_INICIO_ANDROID=false;
function recomendacionesEnInicio(android=RECOMENDACIONES_INICIO_ANDROID){
  if(!(typeof enAppNativa==='function'&&enAppNativa()))return true;
  return android===true&&typeof enAppIOS==='function'&&!enAppIOS();
}
function cambiarAnunciosConNotas(activo){
  S.anunciosConNotas=activo===true;
  save();
  track(activo?'anuncios_con_notas_prendido':'anuncios_con_notas_apagado');
}
const CLAVE_MARKETPLACE='gradehub_marketplace_v1';
let estadoMarketplaceMemoria={},marketplaceSoloMemoria=false;

function leerEstadoMarketplace(){
  if(marketplaceSoloMemoria)return estadoMarketplaceMemoria;
  let texto;
  try{texto=localStorage.getItem(CLAVE_MARKETPLACE)||'{}';}catch(e){return estadoMarketplaceMemoria;}
  try{
    const v=JSON.parse(texto);
    return v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  }catch(e){return {};}
}
function guardarEstadoMarketplace(estado){
  estadoMarketplaceMemoria=estado;
  try{localStorage.setItem(CLAVE_MARKETPLACE,JSON.stringify(estado));marketplaceSoloMemoria=false;}
  catch(e){marketplaceSoloMemoria=true;}
}
// Preferencia separada de las notas. Se consulta antes de mostrar publicidad
// y al volver a la app; cada cuenta tiene su propia petición y copia en memoria.
const cierresAnunciosCuenta=new Map();
function cierreAnunciosCuenta(uid=currentUser&&currentUser.id){
  if(!cierresAnunciosCuenta.has(uid))cierresAnunciosCuenta.set(uid,{leido:false,hasta:0,pendiente:0,pedido:null,porAnuncio:{},localPorAnuncio:{},pendientesPorAnuncio:{}});
  return cierresAnunciosCuenta.get(uid);
}
async function sincronizarCierreAnuncios(){
  if(!currentUser||!supabaseClient)return false;
  const uid=currentUser.id,cliente=supabaseClient,c=cierreAnunciosCuenta(uid);
  if(c.pedido)return c.pedido;
  const pendiente=leerEstadoMarketplace().cierrePendiente;
  const hasta=Math.max(c.pendiente,pendiente&&pendiente.uid===uid?pendiente.hasta||0:0);
  c.pedido=Promise.resolve().then(async()=>{
    try{
      if(currentUser?.id!==uid)return false;
      const {data,error}=await cliente.rpc('mi_cierre_anuncios',hasta>Date.now()?{p_hasta:new Date(hasta).toISOString()}:{});
      if(error)throw error;
      const remoto=Date.parse(data);
      if(Number.isFinite(remoto))c.hasta=Math.max(c.hasta,remoto);
      if(c.pendiente===hasta)c.pendiente=0;
      const estado=leerEstadoMarketplace();
      if(hasta&&estado.cierrePendiente?.uid===uid&&estado.cierrePendiente.hasta===hasta){
        delete estado.cierrePendiente;guardarEstadoMarketplace(estado);
      }
      // Los cierres nuevos envían solo el id; la cuenta y el vencimiento los fija SQL.
      const hoy=diaLocalClases();
      if(currentUser?.id!==uid)return false;
      const cola={...(leerEstadoMarketplace().cierresPendientesPorCuenta?.[uid]||{}),...c.pendientesPorAnuncio};
      for(const [id,dia] of Object.entries(cola)){
        if(dia!==hoy)continue;
        if(currentUser?.id!==uid)return false;
        const r=await cliente.rpc('cerrar_anuncio_hoy',{p_anuncio_id:id});if(r.error)throw r.error;
        const vence=Date.parse(r.data);if(Number.isFinite(vence))c.porAnuncio[id]=vence;
        if(c.pendientesPorAnuncio[id]===dia)delete c.pendientesPorAnuncio[id];
        const e=leerEstadoMarketplace();
        if(e.cierresPendientesPorCuenta?.[uid]?.[id]===dia){delete e.cierresPendientesPorCuenta[uid][id];guardarEstadoMarketplace(e);}
      }
      const r=await cliente.rpc('mis_cierres_anuncios');if(r.error)throw r.error;
      for(const fila of Array.isArray(r.data)?r.data:[]){const vence=Date.parse(fila.oculta_hasta);if(Number.isFinite(vence))c.porAnuncio[fila.anuncio_id]=vence;}
      const e=depurarCierresAnuncios( leerEstadoMarketplace());guardarEstadoMarketplace(e);
      return true;
    }catch(e){return false;}
    finally{c.leido=true;c.pedido=null;}
  });
  return c.pedido;
}
function refrescarCierreAnuncios(){
  if(!currentUser||!supabaseClient||(typeof esCuentaProfesor==='function'&&esCuentaProfesor()))return;
  const uid=currentUser.id,c=cierreAnunciosCuenta(uid);
  c.leido=false;
  const contenedor=document.getElementById('home-ramos');
  if(contenedor)pintarRecomendacionClase(contenedor);
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('focus',refrescarCierreAnuncios);
  window.addEventListener('pageshow',e=>{if(e.persisted)renovarAperturaClases();refrescarCierreAnuncios();});
  window.addEventListener('online',refrescarCierreAnuncios);
  window.addEventListener('storage',e=>{
    if(e.key!==CLAVE_MARKETPLACE)return;
    try{
      const antes=JSON.parse(e.oldValue||'{}'),despues=JSON.parse(e.newValue||'{}');
      // La rotación también escribe esta clave: no repintar por ella o dos
      // pestañas abiertas se pasarían el anuncio de vuelta indefinidamente.
      if(antes?.ocultaHasta!==despues?.ocultaHasta||antes?.cerrada!==despues?.cerrada||JSON.stringify(antes?.cierresPorCuenta)!==JSON.stringify(despues?.cierresPorCuenta))refrescarCierreAnuncios();
    }catch(e){}
  });
  if(typeof document!=='undefined'&&document.addEventListener)
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='hidden')aplicacionClasesOculta=true;
      if(document.visibilityState==='visible'){
        if(aplicacionClasesOculta)renovarAperturaClases();
        refrescarCierreAnuncios();
      }
    });
}
function diaLocalClases(ahora=Date.now()){return hoyChileClase(ahora);}
function depurarCierresAnuncios(estado,ahora=Date.now()){
  const dia=diaLocalClases(ahora),e={...estado};
  for(const clave of ['cierresPorCuenta','cierresPendientesPorCuenta']){
    e[clave]=Object.fromEntries(Object.entries(e[clave]||{}).map(([uid,filas])=>[uid,Object.fromEntries(Object.entries(filas||{}).filter(([,d])=>d===dia))]).filter(([,filas])=>Object.keys(filas).length));
  }
  return e;
}
function anunciosCerradosHoy(estado,ahora=Date.now(),uid=currentUser&&currentUser.id){
  const dia=diaLocalClases(ahora),cerrados=new Set(Object.entries(estado?.cierresPorCuenta?.[uid||'sin-cuenta']||{}).filter(([,d])=>d===dia).map(([id])=>id));
  if(uid)Object.entries(cierreAnunciosCuenta(uid).porAnuncio).forEach(([id,hasta])=>{if(ahora<hasta)cerrados.add(id);});
  if(uid)Object.entries(cierreAnunciosCuenta(uid).localPorAnuncio).forEach(([id,d])=>{if(d===dia)cerrados.add(id);});
  return [...cerrados];
}
// Identificador heredado que se conserva en el estado. El cierre ya no vence
// a las 14:00: tanto mañana como tarde quedan ocultas hasta el día siguiente.
const HORA_TARDE_CLASES=14;
function franjaClases(ahora=Date.now()){
  return diaLocalClases(ahora)+(Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Santiago',hour:'2-digit',hourCycle:'h23'}).format(new Date(ahora)))<HORA_TARDE_CLASES?'-manana':'-tarde');
}
// Recibe anuncios, ramos y el estado guardado, consulta los cierres propios
// en memoria y devuelve la
// recomendación de esta apertura (o null) junto con el estado que hay que guardar.
// Una carga de página o regresar desde segundo plano cuenta como apertura.
// Navegar dentro de la app o dar foco a la ventana conserva la misma vuelta.
let VISITA_CLASES=Date.now().toString(36)+Math.random().toString(36).slice(2);
let aplicacionClasesOculta=false,ultimaReaperturaClases=-Infinity;
function renovarAperturaClases(){
  aplicacionClasesOculta=false;
  // pageshow y visibilitychange pueden describir el mismo regreso.
  if(Date.now()-ultimaReaperturaClases<500)return;
  ultimaReaperturaClases=Date.now();
  VISITA_CLASES=Date.now().toString(36)+Math.random().toString(36).slice(2);
}
function recomendacionDelDia(anuncios,ramos,tenant,estado,ahora=Date.now(),visita=VISITA_CLASES){
  const franja=franjaClases(ahora),e=estado||{};
  // Cerrada con la X: escondida hasta `ocultaHasta` (ver descartarRecomendacionClase).
  if(Number.isFinite(e.ocultaHasta)&&ahora<e.ocultaHasta)return {sel:null,estado:e};
  // Los cierres anteriores guardaban una franja (y podían vencer a las 14:00).
  // Se respeta el cierre por todo ese día, también con la versión nueva.
  if(e.cerrada&&typeof e.franja==='string'&&e.franja.slice(0,10)===diaLocalClases(ahora))return {sel:null,estado:e};
  const descartados=anunciosCerradosHoy(e,ahora);
  // Misma apertura: la misma clase, si sigue calzando. Si subiste una nota y
  // dejó de calzar, desaparece en vez de quedarse pegada.
  if(e.visita===visita&&e.anuncioId&&!descartados.includes(e.anuncioId)){
    const sel=seleccionarClaseApoyo((anuncios||[]).filter(a=>a&&a.id===e.anuncioId),ramos,tenant,{ahora,descartados});
    if(sel)return {sel,estado:e};
    // Si expiró, lo pausaron o dejó de calzar, busca otra clase. Mantener
    // el id inválido dejaba Inicio vacío durante el resto de la visita.
  }
  // Apertura nueva: la siguiente en la rotación. `aperturas` cuenta las que ya
  // mostraron algo, así que la primera vez sale la primera.
  const aperturas=Number.isSafeInteger(e.aperturas)&&e.aperturas>=0?e.aperturas:0;
  const sel=seleccionarClaseApoyo(anuncios,ramos,tenant,{ahora,turno:aperturas,descartados});
  // Si no calza ninguna, no se anota nada: una clase publicada más tarde tiene
  // que poder aparecer.
  if(!sel)return {sel:null,estado:e};
  return {sel,estado:{...e,franja,visita,anuncioId:sel.anuncio.id,cerrada:false,aperturas:aperturas+1}};
}

const MAX_RAMOS_RECOMENDADOS=2,PAUSA_RECOMENDACION_MS=30000;
function recomendacionesPorRamo(anuncios,ramos,tenant,estado,ahora=Date.now(),visita=VISITA_CLASES,uid=currentUser&&currentUser.id||'sin-cuenta'){
  const e=estado||{},selecciones=[];
  if(Number.isFinite(e.ocultaHasta)&&ahora<e.ocultaHasta||
    e.cerrada&&typeof e.franja==='string'&&e.franja.slice(0,10)===diaLocalClases(ahora))return {selecciones,estado:e,esperaHasta:null};
  const cerrados=new Set(anunciosCerradosHoy(e,ahora,uid));
  const grupos=gruposClasesApoyo(anuncios,ramos,tenant,{ahora,descartados:[...cerrados]});
  const dia=diaLocalClases(ahora),guardado=e.rotacionPorCuenta?.[uid];
  const pausas=guardado?.tenant===tenant?Object.fromEntries(Object.entries(guardado.porRamo||{})
    .filter(([,r])=>Number.isFinite(r.esperaHasta)&&r.esperaHasta>ahora).map(([k,r])=>[k,{indice:0,esperaHasta:r.esperaHasta}])):{};
  const previo=guardado?.tenant===tenant&&guardado.dia===dia?guardado:{tenant,dia,turnoRamos:0,claves:[],porRamo:pausas};
  const rotacion={...previo,claves:[...(previo.claves||[])],porRamo:{...(previo.porRamo||{})}};
  if(!grupos.length)return {selecciones,estado:e,esperaHasta:null};
  const nueva=rotacion.visita!==visita;
  const turno=Number.isSafeInteger(rotacion.turnoRamos)&&rotacion.turnoRamos>=0?rotacion.turnoRamos:0;
  const orden=grupos.slice(turno%grupos.length).concat(grupos.slice(0,turno%grupos.length));
  rotacion.claves=(nueva?orden.map(g=>g.clave):rotacion.claves.filter(k=>grupos.some(g=>g.clave===k)))
    .slice(0,MAX_RAMOS_RECOMENDADOS);
  for(const g of orden)if(rotacion.claves.length<MAX_RAMOS_RECOMENDADOS&&!rotacion.claves.includes(g.clave))rotacion.claves.push(g.clave);
  if(nueva){rotacion.visita=visita;rotacion.turnoRamos=turno+MAX_RAMOS_RECOMENDADOS;}
  let esperaHasta=null;const usados=new Set();
  for(const clave of rotacion.claves){
    const g=grupos.find(x=>x.clave===clave),anterior=rotacion.porRamo[clave]||{};
    // Un aviso con dos siglas equivalentes no se duplica en pantalla.
    const candidatos=g.anuncios.filter(a=>!usados.has(a.id));
    if(!candidatos.length)continue;
    if(ahora<anterior.esperaHasta){esperaHasta=Math.min(esperaHasta??Infinity,anterior.esperaHasta);continue;}
    const indice=candidatos.findIndex(a=>a.id===anterior.anuncioId);
    // Un cierre llegado de otro dispositivo también deja respirar al ramo.
    if(anterior.anuncioId&&indice<0&&cerrados.has(anterior.anuncioId)){
      rotacion.porRamo[clave]={...anterior,anuncioId:null,esperaHasta:ahora+PAUSA_RECOMENDACION_MS};
      esperaHasta=Math.min(esperaHasta??Infinity,ahora+PAUSA_RECOMENDACION_MS);continue;
    }
    const base=Number.isSafeInteger(anterior.indice)&&anterior.indice>=0?anterior.indice:0;
    const elegido=indice>=0?(nueva?(indice+1)%candidatos.length:indice):base%candidatos.length;
    rotacion.porRamo[clave]={anuncioId:candidatos[elegido].id,indice:elegido,esperaHasta:0};
    usados.add(candidatos[elegido].id);selecciones.push({anuncio:candidatos[elegido],ramo:g.ramo});
  }
  return {selecciones,esperaHasta,estado:{...e,rotacionPorCuenta:{...(e.rotacionPorCuenta||{}),[uid]:rotacion}}};
}

// La X guarda solo ese id y el día chileno, por cuenta, fuera del estado académico.
function descartarRecomendacionClase(anuncioId,ahora=Date.now(),ramo=null){
  if(!anuncioId)return {vuelveEnLaTarde:false};
  const estado=depurarCierresAnuncios(leerEstadoMarketplace(),ahora),dia=diaLocalClases(ahora),uid=currentUser&&currentUser.id||'sin-cuenta';
  const cierres={...(estado.cierresPorCuenta||{})};cierres[uid]={...(cierres[uid]||{}),[anuncioId]:dia};
  const pendientes={...(estado.cierresPendientesPorCuenta||{})};
  if(uid!=='sin-cuenta'){pendientes[uid]={...(pendientes[uid]||{}),[anuncioId]:dia};const c=cierreAnunciosCuenta(uid);c.localPorAnuncio[anuncioId]=dia;c.pendientesPorAnuncio[anuncioId]=dia;}
  const rotacion=estado.rotacionPorCuenta?.[uid],clave=ramo&&ramo.origen?.tenant+':'+siglaRamoParaClases(ramo);
  if(rotacion&&clave){
    rotacion.porRamo={...rotacion.porRamo,[clave]:{...rotacion.porRamo?.[clave],anuncioId:null,esperaHasta:ahora+PAUSA_RECOMENDACION_MS}};
  }
  guardarEstadoMarketplace({...estado,cierresPorCuenta:cierres,cierresPendientesPorCuenta:pendientes,anuncioId:null});
  return {vuelveEnLaTarde:false};
}
function textoCierreClase(){return 'Listo, no te mostramos este anuncio por hoy';}

let anunciosRecomendacion={tenant:null,lista:null,pidiendo:false};
const VIGENCIA_CATALOGO_RECOMENDACION=5*60*1000;
function catalogoRecomendacionVencido(tenant,ahora=Date.now()){
  return anunciosRecomendacion.tenant!==tenant||anunciosRecomendacion.lista===null||
    !Number.isFinite(anunciosRecomendacion.cargadoAt)||ahora-anunciosRecomendacion.cargadoAt>=VIGENCIA_CATALOGO_RECOMENDACION;
}
// afterLogin la llama antes de que Inicio exista, en paralelo con la lectura de
// las notas: así el aviso suele estar listo en el primer pintado y no aparece
// después empujando los ramos de abajo (eso es lo que mide el CLS). Quien la
// llama mientras el pedido sigue en vuelo queda esperando el mismo resultado.
function cargarAnunciosRecomendacion(tenant,alTerminar){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return;
  if(anunciosRecomendacion.pidiendo&&anunciosRecomendacion.tenant===tenant){
    anunciosRecomendacion.esperan.push(alTerminar);return;
  }
  const pedido={tenant,lista:null,pidiendo:true,esperan:[alTerminar]};
  anunciosRecomendacion=pedido;
  cargarAnunciosClases(tenant,{propagarError:true}).then(lista=>{
    if(anunciosRecomendacion!==pedido)return;
    anunciosRecomendacion={tenant,lista:Array.isArray(lista)?lista:[],pidiendo:false,cargadoAt:Date.now()};
    pedido.esperan.forEach(fn=>fn());
  }).catch(()=>{
    if(anunciosRecomendacion===pedido)anunciosRecomendacion={tenant,lista:null,pidiendo:false};
    // Sin resultado confirmado no se cachea una lista vacía. La siguiente
    // entrada a Inicio vuelve a pedir anuncios sin consumir la recomendación.
  });
}

const RECOMENDACIONES_VISTAS=new Set();
const EVENTOS_RECOMENDACION=new Map();
const RECOMENDACIONES_MIDIENDO=new Set();
let visitaInicioAnuncios=0,pantallaAnunciosActual='home';
function cambiarPantallaMedicionAnuncios(pantalla){
  if(pantalla!==pantallaAnunciosActual){
    visitaInicioAnuncios++;
    pantallaAnunciosActual=pantalla;
  }
}
function observarRecomendacionClase(banner,anuncio,sigla){
  const clave=claveMedicionClase(anuncio.id)+':'+VISITA_CLASES+':'+visitaInicioAnuncios,doc=typeof document==='undefined'?null:document;
  if(typeof IntersectionObserver!=='function'||RECOMENDACIONES_VISTAS.has(clave))return;
  if(!EVENTOS_RECOMENDACION.has(clave))EVENTOS_RECOMENDACION.set(clave,nuevoEventoMetricaClase());
  let timer=null,visible=false,registrando=false;
  const registrar=async()=>{
    timer=null;
    // Un observador viejo no pertenece al regreso ni a otra cuenta.
    if(clave!==claveMedicionClase(anuncio.id)+':'+VISITA_CLASES+':'+visitaInicioAnuncios)return;
    if(doc&&doc.visibilityState==='hidden'||!banner.isConnected||!visible||registrando||RECOMENDACIONES_VISTAS.has(clave)||RECOMENDACIONES_MIDIENDO.has(clave))return;
    registrando=true;RECOMENDACIONES_MIDIENDO.add(clave);
    const usuario=currentUser&&currentUser.id;
    const alcance=await registrarAlcanceAnuncio(anuncio.id,'recomendacion');
    if(!currentUser||currentUser.id!==usuario){registrando=false;RECOMENDACIONES_MIDIENDO.delete(clave);return;}
    const metrica=await registrarMetricaAnuncio(anuncio.id,'impresion',sigla,
      {eventoId:EVENTOS_RECOMENDACION.get(clave),publicacion:anuncio.publicado_at,cobroConfirmado:alcance!==null});
    registrando=false;RECOMENDACIONES_MIDIENDO.delete(clave);
    if(alcance===null||metrica===null){
      if(banner.isConnected&&visible)timer=setTimeout(registrar,5000);
    }else{RECOMENDACIONES_VISTAS.add(clave);obs.disconnect();if(doc&&doc.removeEventListener)doc.removeEventListener('visibilitychange',alCambiarVisibilidad);}
  };
  const obs=new IntersectionObserver(entradas=>{
    const e=entradas[entradas.length-1];
    if(e.isIntersecting&&e.intersectionRatio>=IMPRESION_VISIBLE){
      visible=true;
      if((!doc||doc.visibilityState!=='hidden')&&!timer&&!registrando)timer=setTimeout(registrar,IMPRESION_MS);
    }else{visible=false;if(timer){clearTimeout(timer);timer=null;}}
  },{threshold:[IMPRESION_VISIBLE]});
  const alCambiarVisibilidad=()=>{
    if(timer){clearTimeout(timer);timer=null;}
    if(!banner.isConnected){obs.disconnect();if(doc&&doc.removeEventListener)doc.removeEventListener('visibilitychange',alCambiarVisibilidad);return;}
    if((!doc||doc.visibilityState!=='hidden')&&visible&&!registrando&&!RECOMENDACIONES_VISTAS.has(clave))timer=setTimeout(registrar,IMPRESION_MS);
  };
  if(doc&&doc.addEventListener)doc.addEventListener('visibilitychange',alCambiarVisibilidad);
  obs.observe(banner);
}

// La llama renderHome después de pintar los ramos. Si los anuncios todavía no
// llegan, los pide y vuelve a pintar solo el banner cuando llegan.
// La línea bajo el título: formato, lugar y precio, lo que el profesor llenó.
// Los datos que pueden ir bajo el título, en el orden en que se muestran.
function opcionesLineaClase(anuncio){
  const a=anuncio||{},out=[];
  const mod=textoOpcionClase(MODALIDADES_CLASE,a.modalidad,a.modalidad_otra);
  if(mod)out.push({clave:'modalidad',nombre:'Formato',texto:mod});
  const ubi=textoOpcionClase(UBICACIONES_CLASE,a.ubicacion,a.ubicacion_otra);
  if(ubi)out.push({clave:'ubicacion',nombre:'Dónde',texto:ubi});
  detallesClase(a).forEach(d=>out.push({clave:'detalle:'+d.etiqueta.trim(),nombre:d.etiqueta.trim(),texto:d.valor.trim()}));
  return out;
}
function lineaDatosClase(a){
  const elegidas=Array.isArray(a&&a.linea_datos)?a.linea_datos:LINEA_CLASE_POR_OMISION;
  return opcionesLineaClase(a).filter(o=>elegidas.includes(o.clave)).slice(0,MAX_LINEA_CLASE).map(o=>o.texto).join(' · ');
}
// El mismo contenido para el banner de Inicio y para la vista previa que ve el
// profesor al armar su clase: lo que ve uno es exactamente lo que verá el otro.
function contenidoRecomendacionClase(anuncio,{logoUrl='',vistaPrevia=false,enPanelProfesor=false}={}){
  const a=anuncio||{},linea=lineaDatosClase(a);
  return `<button type="button" class="clase-apoyo-abrir"${vistaPrevia&&!enPanelProfesor?' tabindex="-1" aria-hidden="true"':''}>
      <span class="clase-apoyo-texto">
        <span class="ca-cabeza"><small>Publicidad · ${etiquetaTipoClase(a)}</small><strong>${esc(a.titulo||(esMaterialClase(a)?'Tu material':'Tu clase'))}</strong></span>
        <span class="ca-pie">${linea||(vistaPrevia&&!enPanelProfesor&&!esMaterialClase(a))?`<span class="clase-apoyo-datos">${esc(linea||'Formato · Lugar')}</span>`:''}<span class="clase-apoyo-ver">${esMaterialClase(a)?'Ver material':'Ver clase'} ›</span></span>
      </span>
    </button>
    <span class="clase-apoyo-logo" aria-hidden="true"${logoUrl?'':' hidden'}>${logoUrl?imgLogoClase(logoUrl):''}</span>
    ${enPanelProfesor?'':`<button type="button" class="clase-apoyo-cerrar" aria-label="Ocultar este anuncio por hoy"${vistaPrevia?' tabindex="-1"':''}>
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>`}`;
}

let timerRecomendacionClase=null;
function programarRecomendacionClase(contenedor,hasta,uid){
  if(timerRecomendacionClase!==null){clearTimeout(timerRecomendacionClase);timerRecomendacionClase=null;}
  if(!Number.isFinite(hasta))return;
  timerRecomendacionClase=setTimeout(()=>{
    timerRecomendacionClase=null;
    if(currentUser?.id===uid&&contenedor.isConnected&&document.visibilityState!=='hidden'&&
      (typeof currentTab==='undefined'||currentTab==='home')&&
      !document.getElementById('screen-ramo')?.classList.contains('active'))pintarRecomendacionClase(contenedor);
  },Math.max(0,hasta-Date.now()));
}
function pintarRecomendacionClase(contenedor){
  const activo=typeof document!=='undefined'&&document.activeElement;
  const conFoco=activo&&activo.closest?.('.clase-apoyo');
  const foco=conFoco&&conFoco.parentElement===contenedor?{id:conFoco.dataset.anuncioId,
    control:activo.classList.contains('clase-apoyo-cerrar')?'.clase-apoyo-cerrar':'.clase-apoyo-abrir'}:null;
  programarRecomendacionClase(contenedor,null,currentUser?.id);
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor()){
    if(contenedor)contenedor.querySelectorAll('.clase-apoyo').forEach(b=>b.remove());
    if(contenedor)contenedor.querySelectorAll('.tiene-clase-apoyo').forEach(f=>{f.classList.remove('tiene-clase-apoyo','junto-der','junto-izq');f.style.removeProperty('--info-mitad');});
    limpiarPosicionesRecomendaciones(contenedor);
    return;
  }
  if(!RECOMENDACIONES_CLASES_ACTIVAS||!contenedor||!currentUser||!supabaseClient||!S||!S.tenant)return;
  contenedor.querySelectorAll('.clase-apoyo').forEach(b=>b.remove());
  contenedor.querySelectorAll('.tiene-clase-apoyo').forEach(f=>{f.classList.remove('tiene-clase-apoyo','junto-der','junto-izq');f.style.removeProperty('--info-mitad');});
  limpiarPosicionesRecomendaciones(contenedor);
  if(!recomendacionesEnInicio()||!anunciosConNotasActivos())return;
  const uid=currentUser.id,cierre=cierreAnunciosCuenta(uid);
  if(!cierre.leido){
    sincronizarCierreAnuncios().then(()=>{if(currentUser?.id===uid&&contenedor.isConnected)pintarRecomendacionClase(contenedor);});
    return;
  }
  if(Date.now()<cierre.hasta)return;
  // También al regresar a la app (focus/visibilitychange): no conservar
  // indefinidamente un catálogo vacío de antes de publicar la campaña.
  if(catalogoRecomendacionVencido(S.tenant)){
    cargarAnunciosRecomendacion(S.tenant,()=>{if(contenedor.isConnected)llegarSinSalto(contenedor,()=>pintarRecomendacionClase(contenedor));});
    return;
  }
  const {selecciones,estado,esperaHasta}=recomendacionesPorRamo(anunciosRecomendacion.lista,S.ramos,S.tenant,leerEstadoMarketplace());
  guardarEstadoMarketplace(estado);
  programarRecomendacionClase(contenedor,esperaHasta,uid);
  for(const sel of selecciones){
    const fila=[...contenedor.querySelectorAll('.ramo-row')].find(f=>f.dataset.ramoId===String(sel.ramo.id));
    if(!fila)continue;
    const {anuncio,ramo}=sel,sigla=siglaRamoParaClases(ramo);
    const banner=document.createElement('aside');
    banner.className='clase-apoyo';
    banner.dataset.ramoId=String(ramo.id);
    banner.dataset.anuncioId=anuncio.id;
    banner.setAttribute('aria-label',`Publicidad: ${ramo.nombre}`);
    banner.innerHTML=contenidoRecomendacionClase(anuncio);
    banner.querySelector('.clase-apoyo-cerrar').setAttribute('aria-label',`Ocultar ${anuncio.titulo||'este anuncio'} por hoy`);
    banner.querySelector('.clase-apoyo-abrir').addEventListener('click',()=>{
      registrarInteraccionMedida(anuncio.id,'apertura',sigla);
      abrirClaseRecomendada(anuncio,ramo,sigla);
    });
    banner.querySelector('.clase-apoyo-cerrar').addEventListener('click',async e=>{
      const cierre=descartarRecomendacionClase(anuncio.id,Date.now(),ramo);
      fila.classList.remove('tiene-clase-apoyo','junto-der','junto-izq');
      fila.style.removeProperty('--info-mitad');
      banner.remove();
      if(e.detail===0)fila.querySelector('.ramo-name')?.focus({preventScroll:true});
      pintarRecomendacionClase(contenedor);
      // Si había una lectura en vuelo, la escritura del cierre va después.
      const pendiente=cierreAnunciosCuenta(uid).pedido;
      if(pendiente)await pendiente;
      if(currentUser?.id!==uid)return;
      const guardado=await sincronizarCierreAnuncios();
      if(currentUser?.id===uid&&typeof showToast==='function')showToast(guardado?textoCierreClase(cierre):'Este anuncio quedó oculto aquí por hoy. No pudimos guardarlo en tus otros dispositivos.',!guardado);
      if(currentUser?.id===uid&&contenedor.isConnected)pintarRecomendacionClase(contenedor);
    });
    // El logo del profesor, si tiene uno aprobado. Llega después: el banner no
    // espera a Storage para aparecer, y sin logo simplemente no se muestra.
    logosDeAnuncios([anuncio.id]).then(async logos=>{
      const ruta=logos.get(anuncio.id),caja=banner.querySelector('.clase-apoyo-logo');
      if(!ruta||!caja)return;
      const url=await urlFlyerClase(ruta);
      if(!url||!banner.isConnected)return;
      caja.innerHTML=imgLogoClase(url);caja.hidden=false;
    }).catch(()=>{});
    fila.classList.add('tiene-clase-apoyo');
    // En el DOM el banner va siempre justo después de su ramo: así se lee en
    // orden y en celular (una columna) queda pegado debajo. En la grilla se
    // ubica aparte, en colocarRecomendacionEnGrilla.
    fila.after(banner);
    alinearRecomendacionConRamo(contenedor,fila,banner,{colocar:true});
    observarRecomendacionClase(banner,anuncio,sigla);
  }
  if(foco&&document.activeElement===document.body){
    const banner=[...contenedor.querySelectorAll('.clase-apoyo')].find(b=>b.dataset.anuncioId===foco.id);
    banner?.querySelector(foco.control)?.focus({preventScroll:true});
  }
}

// En la grilla el ramo y su clase se estiran al alto de la fila. El texto de
// los dos queda centrado, y el título de la clase se alinea con el nombre del
// ramo y sus datos con la sigla. Se mide en pantalla porque un nombre de ramo
// puede ocupar una o dos líneas; se vuelve a medir si cambia el tamaño.
// En la grilla de escritorio la clase ocupa UNA casilla junto a su ramo: la
// de la derecha, o la de la izquierda si el ramo está en la última columna.
// Ramo y clase se fijan en su fila y columna, y el resto de los ramos fluye
// alrededor; el ramo queda exactamente donde estaba sin la clase.
//
// Antes se metía el banner antes o después del ramo en el DOM, con las
// columnas contadas una sola vez. Con el ramo en la última columna, meterlo
// antes empujaba al ramo a la fila siguiente, y la clase quedaba lejos de su
// ramo, con el texto encima de otro (pasó el 2026-09-26 con Dinámica en la
// tercera columna). Ahora se recalcula si cambia el ancho.
function columnasGrillaRamos(contenedor){
  try{
    const cs=getComputedStyle(contenedor);
    if(cs.display!=='grid')return 1;
    // Con la grilla dibujada el valor viene en píxeles, una por columna. Sin
    // dibujar (pantalla oculta) viene como la regla escrita: no se adivina.
    const t=String(cs.gridTemplateColumns||'').trim();
    return /^[\d.]+px( [\d.]+px)*$/.test(t)?t.split(' ').length:0;
  }catch(e){return 1;}
}
function limpiarPosicionesRecomendaciones(contenedor){
  if(!contenedor)return;
  contenedor.querySelectorAll('[data-ca-posicion]').forEach(el=>{
    el.style.removeProperty('grid-row');el.style.removeProperty('grid-column');el.removeAttribute('data-ca-posicion');
  });
}
function colocarDosRecomendacionesEnGrilla(contenedor,columnas){
  limpiarPosicionesRecomendaciones(contenedor);
  const anuncios=[...contenedor.querySelectorAll('.clase-apoyo')];
  const filas=[...contenedor.children].filter(el=>!el.classList.contains('clase-apoyo'));
  if(columnas<2||contenedor.classList.contains('ramo-reordering'))return;
  let casilla=0;
  const colocar=(el,fila,col)=>{
    el.style.setProperty('grid-row',String(fila));el.style.setProperty('grid-column',String(col));el.setAttribute('data-ca-posicion','');
  };
  for(const fila of filas){
    const banner=anuncios.find(b=>b.dataset.ramoId===fila.dataset.ramoId);
    if(banner&&casilla%columnas===columnas-1)casilla++;
    const renglon=Math.floor(casilla/columnas)+1,col=casilla%columnas+1;
    colocar(fila,renglon,col);casilla++;
    if(!banner)continue;
    colocar(banner,renglon,col+1);casilla++;
    banner.classList.add('en-casilla','a-la-derecha');banner.classList.remove('a-la-izquierda');
    fila.classList.add('junto-der');fila.classList.remove('junto-izq');
  }
}
function colocarRecomendacionEnGrilla(contenedor,fila,banner){
  const columnas=columnasGrillaRamos(contenedor);
  if(!columnas)return;
  if(contenedor.querySelectorAll&&contenedor.querySelectorAll('.clase-apoyo').length>1){
    colocarDosRecomendacionesEnGrilla(contenedor,columnas);
    if(columnas>1)return;
  }
  const casillas=[...contenedor.children].filter(el=>el!==banner);
  const i=casillas.indexOf(fila);
  const derecha=columnas>1&&i>=0&&i%columnas<columnas-1;
  const enGrilla=columnas>1&&i>=0;
  banner.classList.toggle('en-casilla',enGrilla);
  banner.classList.toggle('a-la-derecha',enGrilla&&derecha);
  banner.classList.toggle('a-la-izquierda',enGrilla&&!derecha);
  fila.classList.toggle('junto-der',enGrilla&&derecha);
  fila.classList.toggle('junto-izq',enGrilla&&!derecha);
  if(!enGrilla){['--ca-fila','--ca-col-ramo','--ca-col-clase'].forEach(v=>{fila.style.removeProperty(v);banner.style.removeProperty(v);});return;}
  const filaGrilla=Math.floor(i/columnas)+1,col=i%columnas+1;
  [fila,banner].forEach(el=>el.style.setProperty('--ca-fila',String(filaGrilla)));
  fila.style.setProperty('--ca-col-ramo',String(col));
  banner.style.setProperty('--ca-col-clase',String(derecha?col+1:col-1));
}

function alinearRecomendacionConRamo(contenedor,fila,banner,{colocar=false}={}){
  let obs=null,reorden=null;
  const medir=()=>{
    if(!banner.isConnected||!fila.isConnected){if(obs)obs.disconnect();if(reorden)reorden.disconnect();return;}
    if(colocar)colocarRecomendacionEnGrilla(contenedor,fila,banner);
    const info=fila.querySelector('.ramo-info');
    if(info)fila.style.setProperty('--info-mitad',(info.offsetHeight/2)+'px');
    const nombre=fila.querySelector('.ramo-name'),meta=fila.querySelector('.ramo-meta');
    const cabeza=banner.querySelector('.ca-cabeza strong'),pie=banner.querySelector('.clase-apoyo-datos');
    banner.style.setProperty('--ajuste-titulo','0px');banner.style.setProperty('--ajuste-datos','0px');
    // En la vista previa del profesor la grilla va achicada: las distancias en
    // pantalla se pasan a las de la tarjeta sin achicar.
    const escala=(fila.offsetWidth&&fila.getBoundingClientRect().width/fila.offsetWidth)||1;
    if(nombre&&cabeza)banner.style.setProperty('--ajuste-titulo',Math.round((nombre.getBoundingClientRect().top-cabeza.getBoundingClientRect().top)/escala)+'px');
    if(meta&&pie)banner.style.setProperty('--ajuste-datos',Math.round((meta.getBoundingClientRect().top-pie.getBoundingClientRect().top)/escala)+'px');
  };
  if(typeof ResizeObserver==='function'){obs=new ResizeObserver(medir);obs.observe(contenedor);}
  if(colocar&&typeof MutationObserver==='function'){
    reorden=new MutationObserver(medir);reorden.observe(contenedor,{attributes:true,attributeFilter:['class']});
  }
  requestAnimationFrame(medir);
}

async function abrirClaseRecomendada(anuncio,ramo,sigla){
  const raiz=document.getElementById('modal-content');
  if(!raiz)return;
  logosCatalogoClases=await logosDeAnuncios([anuncio.id]);
  raiz.innerHTML=`<div class="catalogo-clases">
      <div class="catalogo-clases-head"><div><div class="modal-title" id="modal-titulo">${esc(etiquetaTipoClase(anuncio))}</div></div><button type="button" class="settings-cerrar" data-accion="closeModal">Cerrar</button></div>
      <div class="catalogo-clases-resultados">${tarjetaCatalogoClase(anuncio,{sigla,abierta:true})}</div>
      <button type="button" class="btn-cancel clase-apoyo-mas" data-accion="openCatalogoClases">Ver todas las clases</button>
    </div>`;
  activarTarjetasClases(raiz);
  openModal();
}

if(typeof document!=='undefined'){
  const entradaProfesor=document.getElementById('um-profesor');
  if(entradaProfesor)entradaProfesor.addEventListener('click',()=>umGo(openEspacioProfesor));
}
