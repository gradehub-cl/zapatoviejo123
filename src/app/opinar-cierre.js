// ─── OPINAR DE LOS RAMOS YA ARCHIVADOS ──────────────────────────────────────
// A quién se le ofrece, la sección que falta y la lista de ramos por opinar.
// El formulario es el de siempre (src/render-main/ramo-calificar.js). Se ofrece
// al archivar, en el paso 1 de Inicio entre semestres, en Ramos y profes y en
// «Tus semestres».
// Se puede opinar de un ramo archivado aunque le falte la sección (se pide al
// tocarlo) o la nota final, si ya se había evaluado al menos la mitad.
function sePuedeOpinarDe(r,periodo){
 const c=contextoCalificarRamo(r,periodo,Number.isInteger(r?.seccion)?r.seccion:1);
 if(!c||(!Number.isInteger(r.seccion)&&c.tenant==='otra'))return false;
 return !r.cierreIncompleto||calificacionAbiertaRamo(r);
}
// El mismo ramo en el estado de ahora: respaldar puede traer cambios de otro
// dispositivo y reemplazar S.
function ramoArchivadoVigente(r,periodo){
 const h=(S.historial||[]).find(h=>h&&h.label===periodo&&(h.ramos||[]).some(x=>x&&x.id===r.id));
 return h?h.ramos.find(x=>x&&x.id===r.id):r;
}
// De esos ramos, los que se pueden calificar y todavía no tienen tu opinión.
// El servidor busca el ramo en lo respaldado: recién archivado hay que esperar
// a que suba, o respondía que no existe y no se ofrecía ninguno. Sin conexión
// falla, para que nadie lo tome por «no queda ninguno».
async function ramosPorOpinar(ramos,periodo){
 if(typeof currentUser==='undefined'||!currentUser||esCuentaProfesor()||typeof supabaseClient==='undefined'||!supabaseClient)return [];
 if(!ramos.some(r=>sePuedeOpinarDe(r,periodo)))return [];
 const cuenta=currentUser.id,cliente=supabaseClient,vigente=()=>currentUser?.id===cuenta&&supabaseClient===cliente;
 if(typeof respaldoAlDia==='function'&&!(await respaldoAlDia()))throw Error('sin respaldar');
 if(!vigente())return [];
 const elegibles=ramos.map(r=>ramoArchivadoVigente(r,periodo)).filter(r=>sePuedeOpinarDe(r,periodo));
 // Sin sección no hay cómo haber opinado: no se consulta.
 const estados=await Promise.all(elegibles.map(r=>{const c=contextoCalificarRamo(r,periodo);
  return c?cliente.rpc('ramo_calificacion_estado',argumentosCalificarRamo(c)):{data:{puede_calificar:true}};}));
 if(!vigente())return [];
 if(estados.length&&estados.every(e=>e.error))throw estados[0].error;
 return elegibles.filter((r,i)=>!estados[i].error&&estados[i].data?.puede_calificar&&!estados[i].data.mia);
}
// «Ahora no», o ya no queda ninguno: Inicio no lo vuelve a pedir por ese
// semestre en este dispositivo. Sigue en Ramos y profes y en Tus semestres.
const opinarCierreCallado=new Set();
function claveOpinarCierre(periodo){return `gh_opinar_cierre_v1:${currentUser?.id}:${periodo}`;}
function callarOpinarCierre(periodo){
 const k=claveOpinarCierre(periodo);opinarCierreCallado.add(k);try{localStorage.setItem(k,'1');}catch(e){}
 if(typeof pintarEntreSemestres==='function')pintarEntreSemestres();
}
function opinarCierrePendiente(periodo){
 const k=claveOpinarCierre(periodo);try{return !opinarCierreCallado.has(k)&&localStorage.getItem(k)!=='1';}catch(e){return !opinarCierreCallado.has(k);}
}
// El profe de un ramo recién archivado, si todavía se puede calificar y no lo
// has hecho. Necesita supabase/opiniones_profe_archivado.sql: sin él el servidor
// responde «no sincronizados» y no se ofrece nada.
async function profePorCalificar(r,periodo){
 if(periodo!==semester()||!Number.isInteger(r?.seccion))return null;
 const contexto={p_ramo_id:r.id,p_seccion:r.seccion,p_periodo:periodo};
 try{
  const [docente,calificacion]=await Promise.all(['profesor_docente_estado','profesor_calificacion_estado'].map(f=>supabaseClient.rpc(f,contexto)));
  if(docente.error||calificacion.error)return null;
  const fila=x=>(Array.isArray(x.data)?x.data[0]:x.data)||{},d=fila(docente),calif=fila(calificacion);
  if(calif.puede_calificar!==true||calif.mi_estrellas)return null;
  return {ramo:r,contexto,datos:{nombre:limpiarTextoProfesor(d.nombre_publico,100),mio:limpiarTextoProfesor(d.mi_nombre,100),calif}};
 }catch(e){return null;}
}
// La sección de un ramo ya archivado, solo para opinar de él. Queda guardada
// en el ramo y se respalda antes de seguir: el servidor la valida ahí.
function pedirSeccionArchivado(r,periodo,{alVolver,seguir}){
 const caja=document.getElementById('modal-content'),cuenta=currentUser?.id;
 caja.innerHTML=`<div class="modal-title">Calificar ramo</div><p class="rc-nombre">${esc(r.nombre)} <small>${esc(periodo)}</small></p>
  <form class="calif-nombre" novalidate><label class="modal-label" for="rc-seccion">¿En qué sección estabas?</label>
  <div class="modal-input"><input type="text" inputmode="numeric" id="rc-seccion" maxlength="3" autocomplete="off" enterkeyhint="go" placeholder="Ej.: 3" aria-describedby="rc-seccion-ayuda rc-seccion-error"></div>
  <p id="rc-seccion-ayuda" class="calif-opcional">Sale en tu horario o en tu portal. Así tu opinión queda con el profesor que tuviste.</p>
  <p id="rc-seccion-error" class="calif-error" role="alert" hidden></p>
  <div class="modal-btns"><button type="button" class="btn-cancel" data-rc-cancelar>Volver</button><button type="submit" class="btn-confirm">Continuar</button></div></form>`;
 const form=caja.querySelector('form'),input=form.querySelector('input'),mensaje=form.querySelector('[role=alert]'),boton=form.querySelector('[type=submit]');
 form.querySelector('[data-rc-cancelar]').onclick=()=>alVolver();
 input.addEventListener('input',()=>limpiarErrorCampo('rc-seccion','rc-seccion-error'));
 form.onsubmit=async e=>{
  e.preventDefault();if(boton.disabled||currentUser?.id!==cuenta)return;
  const seccion=parseSeccion(input.value);
  if(seccion==null){mostrarErrorCampo('rc-seccion','rc-seccion-error','Escribe tu sección como un número entre 1 y 999.');input.focus();return;}
  boton.disabled=true;mensaje.textContent='';mensaje.hidden=true;
  const actual=ramoArchivadoVigente(r,periodo);actual.seccion=seccion;save();
  let guardada=false;try{guardada=await respaldoAlDia();}catch(e){}
  if(currentUser?.id!==cuenta||!form.isConnected||!document.getElementById('modal').classList.contains('open'))return;
  boton.disabled=false;
  if(!guardada){mensaje.textContent='No pudimos guardar tu sección. Revisa tu conexión e intenta de nuevo.';mensaje.hidden=false;return;}
  seguir(ramoArchivadoVigente(r,periodo));
 };
 openModal();enfocarEnHoja(input);
}
// `avisar`: la persona tocó para opinar, así que siempre pasa algo; al archivar
// se ofrece solo si hay de qué.
async function ofrecerCalificarRamosCerrados(ramos,periodo,{desde='cierre',avisar=false}={}){
 const abierta=()=>document.getElementById('modal').classList.contains('open'),antes=abierta();
 let pendientes,profes=[],cartas=[];const cuenta=currentUser?.id;
 try{pendientes=await ramosPorOpinar(ramos,periodo);}catch(e){if(avisar)showToast('No pudimos cargar tus ramos. Revisa tu conexión e intenta de nuevo.');return;}
 if(!pendientes.length){if(avisar){showToast('Ya opinaste de todos tus ramos de ese semestre');callarOpinarCierre(periodo);}return;}
 if(abierta()&&!(avisar&&antes))return;
 const caja=document.getElementById('modal-content');if(!caja)return;
 if(typeof track==='function')track('opinar_ofrecido',{desde,ramos:pendientes.length,sin_seccion:pendientes.filter(r=>!Number.isInteger(r.seccion)).length});
 // Al volver del formulario la hoja sigue abierta: se pinta de nuevo la lista,
 // sin el ramo recién opinado. Antes se consultaba todo otra vez y, como la
 // hoja estaba abierta, no pasaba nada: «Cancelar» y «Guardar» quedaban pegados.
 const pintar=(otro=false)=>{
  if(!pendientes.length&&!profes.length&&!cartas.length){callarOpinarCierre(periodo);closeModal();return;}
  caja.innerHTML=`<div class="modal-title">${!pendientes.length?(profes.length?'¿Y tu profe?':'¿Le escribes al que viene?'):otro?'¿Y los otros?':'¿Cómo fueron tus ramos?'}</div><p>${otro==='carta'?'Recibimos tu carta. La revisamos antes de entregarla.':otro?'Tu opinión ya está guardada.':'Son pocas preguntas por ramo. Tu nombre no aparece.'}</p><div class="rc-cerrados">${profes.map((p,i)=>`<button type="button" data-rc-profe="${i}">Tu profe de ${esc(p.ramo.nombre)}<span aria-hidden="true">›</span></button>`).join('')}${cartas.map((x,i)=>`<button type="button" data-rc-carta="${i}">Carta para quien tome ${esc(x.nombre)}<span aria-hidden="true">›</span></button>`).join('')}${pendientes.map((r,i)=>`<button type="button" data-rc-ramo="${i}">${esc(r.nombre)}<span aria-hidden="true">›</span></button>`).join('')}</div><div class="modal-btns"><button type="button" class="btn-cancel" data-rc-no>${otro?'Listo':'Ahora no'}</button></div>`;
  caja.querySelector('[data-rc-no]').onclick=()=>{callarOpinarCierre(periodo);closeModal();};
  caja.querySelectorAll('[data-rc-profe]').forEach(b=>b.onclick=()=>{const p=profes[Number(b.dataset.rcProfe)];
   abrirCalificarProfesor(p.ramo,p.contexto,p.datos,{vigente:()=>currentUser?.id===cuenta,volver:guardado=>{if(guardado)profes=profes.filter(x=>x!==p);return pintar(guardado);}});});
  caja.querySelectorAll('[data-rc-carta]').forEach(b=>b.onclick=()=>{const x=cartas[Number(b.dataset.rcCarta)];
   abrirCartaRamo(ramoArchivadoVigente(x,periodo),{periodo,desde,alVolver:guardado=>{if(guardado)cartas=cartas.filter(y=>y!==x);return pintar(guardado&&'carta');}});});
  caja.querySelectorAll('[data-rc-ramo]').forEach(b=>b.onclick=()=>{const este=pendientes[Number(b.dataset.rcRamo)],r=ramoArchivadoVigente(este,periodo);
   // El profe se consulta mientras responde: al guardar ya se sabe si ofrecerlo.
   const abrir=x=>{let profe=null,carta=false;profePorCalificar(x,periodo).then(p=>{profe=p;});
    if(typeof cartaPorEscribir==='function')cartaPorEscribir(x,periodo).then(si=>{carta=si;});
    return abrirCalificarRamo(x,{periodo,desde,alVolver:guardado=>{if(guardado){pendientes=pendientes.filter(y=>y!==este);if(profe)profes.push(profe);if(carta)cartas.push(x);}return pintar(!!guardado);}});};
   if(sePuedeOpinarDe(r,periodo)&&!Number.isInteger(r.seccion))pedirSeccionArchivado(r,periodo,{alVolver:()=>pintar(),seguir:abrir});else abrir(r);});
  openModal();return !!otro; // true: la hoja ya dice que se guardó y el aviso taparía la lista
 };
 pintar();
}
// Desde «Tus semestres»: también los de semestres más antiguos.
function semestreOpinable(h){return !!h&&(h.ramos||[]).some(r=>r&&sePuedeOpinarDe(r,h.label));}
function opinarSemestreArchivado(histId){
 const h=(S.historial||[]).find(h=>h&&h.id===histId);
 if(h)return ofrecerCalificarRamosCerrados(h.ramos||[],h.label,{desde:'historial',avisar:true});
}
