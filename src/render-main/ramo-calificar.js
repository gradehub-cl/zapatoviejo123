// Opiniones cerradas de ramos. Estado efímero y aviso local separado de gradehub_v1.
const RAMO_CARGAS=['Menos de 3','3 a 6','6 a 10','Más de 10'];
const avisosRamoVistos=new Set();
function claveCalificarRamo(r){return nombreProfesorNormal(r?.sigla||r?.origen?.ramoKey||r?.nombre||'');}
function periodoOpinionDe(r){return (typeof periodoOpinion==='function'&&periodoOpinion(r))||semester();}
function contextoCalificarRamo(r,periodo=periodoOpinionDe(r),seccion=r?.seccion){
 if(typeof currentUser==='undefined'||!currentUser||esCuentaProfesor()||!r||!Number.isInteger(seccion)||seccion<1||seccion>999)return null;
 let tenant;
 // Un ramo de 2027-1 cargado en febrero, o uno de 2026-2 sin archivar en marzo,
 // no se califica como si fuera del semestre de hoy.
 if(S.ramos.includes(r)&&ramoEsDeEsteSemestre(r)&&periodo===periodoOpinionDe(r))tenant=S.tenant;
 else{
  const h=(S.historial||[]).find(h=>h.label===periodo&&(h.ramos||[]).includes(r));
  // Un semestre archivado llega con su etiqueta («TAV 2027»), no con el código.
  periodo=/^20\d{2}-[12]$/.test(periodo)?periodo:typeof codigoPeriodo==='function'?codigoPeriodo(periodo):null;
  if(!h||!periodo||(/-v$/.test(periodo)?!veranoEmpezado(periodo):periodo>semester()))return null;
  tenant=r.origen?.tenant||r.cierre?.tenant;
  if(r.origen?.tenant&&r.cierre?.tenant&&r.origen.tenant!==r.cierre.tenant)return null;
 }
 if(!TENANTS[tenant]||(r.origen?.tenant&&r.origen.tenant!==tenant))return null;
 return {p_ramo_id:r.id,p_seccion:seccion,p_periodo:periodo,tenant,clave:claveCalificarRamo(r)};
}
// El verano de un año ya pasó o es el que se está cursando (diciembre a febrero),
// igual que opiniones_verano_actual() en SQL, que cuenta el mes en hora de Chile.
function veranoEmpezado(codigo){
 const [anio,mes]=fechaHorarioChile(new Date()).split('-').map(Number);return Number(codigo.slice(0,4))<=anio+(mes===12?1:0);
}
function argumentosCalificarRamo(c){return {p_ramo_id:c.p_ramo_id,p_seccion:c.p_seccion,p_periodo:c.p_periodo};}
// Una promesa por dibujo de ficha, compartida por el botón y su resumen. La
// respuesta propia vive solo en memoria; no se marca como calificado en S.
async function consultarCalificacionRamoFicha(r){
 const c=contextoCalificarRamo(r),cliente=typeof supabaseClient==='undefined'?null:supabaseClient,cuenta=typeof currentUser==='undefined'?null:currentUser?.id;
 if(!c||!cliente)return null;
 try{
  const {data,error}=await cliente.rpc('ramo_calificacion_estado',argumentosCalificarRamo(c));
  if(error||currentUser?.id!==cuenta||supabaseClient!==cliente||JSON.stringify(contextoCalificarRamo(r))!==JSON.stringify(c))return null;
  const estado=Array.isArray(data)?data[0]:data;
  return typeof estado?.puede_calificar==='boolean'?estado:null;
 }catch(e){return null;} // Sin SQL/red: el botón conserva el flujo del profesor.
}
function claveAvisoCalificarRamo(c){return `gh_ramo_calificar_v1:${currentUser.id}:${c.tenant}:${c.clave}:${c.p_periodo}${c.cierre?':cierre':''}`;}
// La invitación de la ficha sale una vez al pasar la mitad del ramo y una más
// cuando ya está la última nota: ahí recién se sabe cómo fue. Antes se gastaba
// a mitad de semestre y al cerrar no volvía a salir (23-12-2026).
function avisoSegunAvanceRamo(r,c){
 try{return c&&ramoCompletamenteEvaluado(r)?{...c,cierre:true}:c;}catch(e){return c;}
}
function avisoCalificarRamoVisto(c){
 const k=claveAvisoCalificarRamo(c);try{return avisosRamoVistos.has(k)||localStorage.getItem(k)==='1';}catch(e){return avisosRamoVistos.has(k);}
}
function marcarAvisoCalificarRamo(c){const k=claveAvisoCalificarRamo(c);avisosRamoVistos.add(k);try{localStorage.setItem(k,'1');}catch(e){}}
// Calificar (ramo o profe) se abre con la mitad del ramo evaluada, por peso.
// Antes no hay base para opinar (Lucas, 2026-11-18). Editar lo ya guardado
// sigue disponible siempre.
function calificacionAbiertaRamo(r){
 try{
  if(ramoCompletamenteEvaluado(r))return true;
  const progreso=ramoProgress(r);
  return progreso.total>0&&progreso.total-progreso.pending>=progreso.total/2;
 }catch(e){return false;}
}
function elegibleAvisoCalificarRamo(r,c,estado){
 return !!(c&&estado?.puede_calificar&&!estado.mia&&!avisoCalificarRamoVisto(avisoSegunAvanceRamo(r,c))&&calificacionAbiertaRamo(r));
}
// El formulario vive en hojas.js (src/hojas/calificar-ramo.js) y se baja al abrirlo.
function abrirCalificarRamo(...a){return llamarDiferido('hojas.js',abrirCalificarRamo,a);}
