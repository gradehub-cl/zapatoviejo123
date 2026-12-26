
// ─── PANEL DE ALUMNOS (decisión de Lucas, 2026-10-08) ───────────────────────
// Un profesor ve las notas de un alumno solo si ese alumno se las comparte, ramo
// por ramo, desde el link del profesor; y deja de verlas cuando el alumno lo
// decide. El SQL (supabase/profesor_alumnos.sql) entrega los ramos tal como el
// alumno los guardó: el promedio lo calcula este navegador con ramoAvg, el mismo
// motor de la app, para que el profesor vea exactamente lo que ve el alumno.
const CLAVE_PROFE_PENDIENTE='gradehub_profe_pendiente';
// El ramo que pidió el profesor (Lucas, 2026-12-13: «dale con todo» al plan de
// Alumnos). Solo la sigla, aparte del código: sirve para ordenar la hoja, nunca
// para marcar un ramo sin que el alumno lo elija.
const CLAVE_PROFE_RAMO='gradehub_profe_ramo';
const URL_PANEL_ALUMNOS='https://gradehub.cl/';

// Misma regla que clave_evaluacion() en SQL: así cada nota encuentra su promedio.
function claveEvaluacionPanel(nombre){
  const s=String(nombre||'').toLowerCase()
    .replace(/[áàäâ]/g,'a').replace(/[éèëê]/g,'e').replace(/[íìïî]/g,'i')
    .replace(/[óòöô]/g,'o').replace(/[úùüû]/g,'u').replace(/ñ/g,'n')
    .replace(/\s+/g,' ').trim();
  return s||null;
}
function codigoProfeValido(codigo){
  const c=String(codigo||'').trim().toUpperCase();
  return /^[A-HJ-NP-Z2-9]{8}$/.test(c)?c:null;
}
function siglaInvitacionValida(sigla){
  const s=String(sigla||'').trim().toUpperCase();
  return /^[A-Z0-9]{2,12}$/.test(s)?s:null;
}
function linkAlumnosProfesor(codigo,sigla=null){
  const s=siglaInvitacionValida(sigla);
  return `${URL_PANEL_ALUMNOS}?profe=${encodeURIComponent(codigo)}${s?'&ramo='+s:''}`;
}
// El mensaje dice qué gana el alumno (Plan Alumnos, 2026-12-13): quién escribe,
// para qué ramo y para qué sirve compartir. El consentimiento va siempre al final.
function mensajeInvitacionAlumnos({nombre='',ramo=''}={}){
  const n=String(nombre||'').trim(),r=String(ramo||'').trim();
  return `Hola${n?', soy '+n:''}. Si me compartes tu avance${r?' de '+r:''} en GradeHub, preparo nuestras clases con tus notas y vemos juntos qué te falta para aprobar. Tú eliges los ramos y puedes dejar de compartir cuando quieras.`;
}
async function compartirInvitacionAlumnos(link,texto=mensajeInvitacionAlumnos()){
  try{
    if(typeof navigator.share==='function'){
      await navigator.share({text:texto,url:link});
      return 'compartido';
    }
  }catch(e){if(e&&e.name==='AbortError')return 'cancelado';}
  try{
    await navigator.clipboard.writeText(`${texto}\n${link}`);
    return 'copiado';
  }catch(e){return 'fallo';}
}
// Invitar (Salva Ramos, 2026-11-03: «invitar cuesta»). El mensaje se ve tal como
// le llega al alumno, se manda en un toque y al lado se ve si está funcionando.
// Sin cuenta no se puede compartir notas: Lucas ya lo descartó.
function whatsappInvitacionAlumnos(link,texto=mensajeInvitacionAlumnos()){return `https://wa.me/?text=${encodeURIComponent(`${texto}\n${link}`)}`;}
function progresoInvitacionPanel(alumnos,ahora=Date.now()){
  const lista=alumnos||[],desde=ahora-7*864e5;
  return {total:lista.length,semana:lista.filter(al=>Date.parse(al.desde)>=desde).length,ramos:lista.reduce((n,al)=>n+(al.ramos||[]).length,0)};
}
// Los ramos de sus anuncios, para elegir a cuál apunta el link. Sin repetir y
// con el nombre que GradeHub conoce para esa sigla; si no lo conoce, la sigla.
function ramosInvitacionDeAnuncios(anuncios){
  const vistos=new Map();
  (Array.isArray(anuncios)?anuncios:[]).forEach(a=>{
    if(!a||['borrador','eliminado'].includes(a.estado))return;
    const nombres=typeof nombresRamosParaClases==='function'?nombresRamosParaClases(a.tenant||'uc'):{};
    (Array.isArray(a.ramos_siglas)?a.ramos_siglas:[]).forEach(x=>{
      const sigla=siglaInvitacionValida(x);
      if(sigla&&!vistos.has(sigla))vistos.set(sigla,{sigla,nombre:nombres[sigla]||sigla});
    });
  });
  return [...vistos.values()].slice(0,8);
}
function textoInvitacionAlumnos({nombre='',ramos=[],sigla=null}={}){
  const r=(ramos||[]).find(x=>x.sigla===sigla);
  return mensajeInvitacionAlumnos({nombre,ramo:r?r.nombre:''});
}
function invitacionAlumnosHTML({link,codigo,alumnos,ahora=Date.now(),nombre='',ramos=[],sigla=null}){
  const p=progresoInvitacionPanel(alumnos,ahora),nativo=typeof navigator!=='undefined'&&typeof navigator.share==='function';
  const pasos=['Abre tu link','Elige qué ramos compartir','Ves sus notas en Alumnos'];
  const texto=textoInvitacionAlumnos({nombre,ramos,sigla});
  const selector=(ramos||[]).length?`<div class="inv-ramos" role="group" aria-label="Para qué ramo es el link">
          <span>Para</span>
          <button type="button" data-inv-ramo="" aria-pressed="${sigla?'false':'true'}">Cualquier ramo</button>
          ${ramos.map(r=>`<button type="button" data-inv-ramo="${esc(r.sigla)}" aria-pressed="${r.sigla===sigla?'true':'false'}" title="${esc(r.sigla)}">${esc(r.nombre)}</button>`).join('')}
        </div>`:'';
  return `<div class="est inv">
    <div class="inv-grilla">
      <section class="est-tarjeta-grande inv-enviar">
        <h2>${p.total?'Invita a más alumnos':'Invita a tu primer alumno'}</h2>
        ${selector}
        <div class="inv-mensaje"><p id="alumnos-mensaje">${esc(texto)}</p><code id="alumnos-link">${esc(link)}</code></div>
        <div class="inv-acciones">
          <a class="inv-principal" id="alumnos-whatsapp" href="${esc(whatsappInvitacionAlumnos(link,texto))}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
          <button type="button" class="est-control" id="alumnos-compartir">${nativo?'Compartir invitación':'Copiar invitación'}</button>
          <button type="button" class="est-control" id="alumnos-copiar">Copiar link</button>
          <button type="button" class="est-control" id="alumnos-qr">Mostrar QR</button>
        </div>
      </section>
      <aside class="est-tarjeta-grande inv-progreso" aria-label="Alumnos conectados">
        <span>Conectados</span><strong>${milesViz(p.total)}</strong>
        <small>${p.total?`<b class="${p.semana?'est-sube':'est-gris'}">${p.semana?'+'+milesViz(p.semana):'Ninguno'}</b> esta semana · ${milesViz(p.ramos)} ${p.ramos===1?'ramo':'ramos'}`:'Aparecen acá cuando aceptan'}</small>
        <h3>Qué hace tu alumno</h3>
        <ol>${pasos.map(t=>`<li>${t}</li>`).join('')}</ol>
        <p>Tu alumno elige qué compartir y puede dejar de hacerlo cuando quiera.</p>
      </aside>
    </div>
    <div class="inv-pie">
      <span>Tu código <strong>${esc(codigo)}</strong></span>
      <button type="button" id="alumnos-renovar" title="El link actual deja de funcionar. Tus alumnos actuales siguen conectados.">Cambiar link</button>
      <label class="inv-resumen" id="alumnos-resumen-caja" hidden><input type="checkbox" role="switch" id="alumnos-resumen"> Resumen semanal por correo</label>
      <span class="inv-pie-fin">Piloto gratis: por ahora no se cobra.</span>
    </div>
  </div>`;
}
// QR para la clase grupal: el profe lo muestra en su pantalla y cada alumno lo
// escanea. Se dibuja en este navegador con qrcode-generator (MIT, en /qr/), que
// se baja solo al pedirlo. El link no sale a ningún servicio de terceros.
const QR_SCRIPT='/qr/qrcode.js';
let _qrCargando=null;
function cargarGeneradorQR(){
  if(typeof window!=='undefined'&&typeof window.qrcode==='function')return Promise.resolve(true);
  if(_qrCargando)return _qrCargando;
  _qrCargando=new Promise(resolve=>{
    const s=document.createElement('script');
    s.src=QR_SCRIPT;
    s.onload=()=>resolve(typeof window.qrcode==='function');
    s.onerror=()=>{_qrCargando=null;resolve(false);};
    document.head.appendChild(s);
  });
  return _qrCargando;
}
// Un trazo por módulo oscuro, con margen de 4 módulos (lo que pide la norma).
function svgQR(texto,generador=typeof window!=='undefined'?window.qrcode:null){
  const q=generador(0,'M');q.addData(texto);q.make();
  const n=q.getModuleCount(),m=4,t=n+m*2;let d='';
  for(let f=0;f<n;f++)for(let c=0;c<n;c++)if(q.isDark(f,c))d+=`M${c+m} ${f+m}h1v1h-1z`;
  return `<svg class="inv-qr-img" viewBox="0 0 ${t} ${t}" role="img" aria-label="Código QR de tu link" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
async function mostrarQRInvitacion({link,ramo=''}){
  if(!await cargarGeneradorQR()){showToast('No pudimos crear el QR. Revisa tu conexión e intenta de nuevo.',true);return false;}
  // Dos toques mientras baja el generador esperan la misma promesa: uno solo abre.
  if(document.querySelector('.inv-qr-dialogo[open]'))return true;
  const dialogo=document.createElement('dialog');
  dialogo.className='inv-qr-dialogo';
  dialogo.setAttribute('aria-labelledby','inv-qr-titulo');
  dialogo.innerHTML=`<div class="inv-qr">
    <h2 id="inv-qr-titulo">Escanea para compartir tu avance${ramo?` de ${esc(ramo)}`:''}</h2>
    ${svgQR(link)}
    <p>Tú eliges los ramos y puedes dejar de compartir cuando quieras.</p>
    <code>${esc(link.replace(/^https:\/\//,''))}</code>
    <button type="button" class="inv-principal" data-inv-qr-cerrar>Listo</button>
  </div>`;
  document.body.appendChild(dialogo);
  const cerrar=()=>{try{dialogo.close();}catch(e){}dialogo.remove();};
  dialogo.querySelector('[data-inv-qr-cerrar]').addEventListener('click',cerrar);
  dialogo.addEventListener('close',()=>dialogo.remove());
  dialogo.addEventListener('click',e=>{if(e.target===dialogo)cerrar();});
  if(typeof dialogo.showModal==='function')dialogo.showModal();else dialogo.setAttribute('open','');
  track('panel_alumnos_qr_mostrado');
  return true;
}
function medirInvitacionCompartida(resultado){
  if(resultado==='compartido')track('panel_alumnos_link_compartido');
  if(resultado==='copiado')track('panel_alumnos_link_copiado');
}

// El link se abre antes de iniciar sesión: el código espera acá hasta que haya
// una cuenta con su semestre listo. Solo el código, nunca datos del profesor.
function guardarProfePendiente(codigo){
  const c=codigoProfeValido(codigo);if(!c)return false;
  try{localStorage.setItem(CLAVE_PROFE_PENDIENTE,c);}catch(e){}
  return true;
}
function profePendiente(){try{return codigoProfeValido(localStorage.getItem(CLAVE_PROFE_PENDIENTE));}catch(e){return null;}}
function guardarRamoProfePendiente(sigla){
  const s=siglaInvitacionValida(sigla);
  try{if(s)localStorage.setItem(CLAVE_PROFE_RAMO,s);else localStorage.removeItem(CLAVE_PROFE_RAMO);}catch(e){}
  return s;
}
function ramoProfePendiente(){try{return siglaInvitacionValida(localStorage.getItem(CLAVE_PROFE_RAMO));}catch(e){return null;}}
function mostrarContextoInvitacionProfesor(){
  if(typeof document==='undefined')return;
  const visible=!!profePendiente();
  ['auth-invitacion-profesor','ob-invitacion-profesor'].forEach(id=>{
    const el=document.getElementById(id);if(el)el.hidden=!visible;
  });
}
function olvidarProfePendiente(){try{localStorage.removeItem(CLAVE_PROFE_PENDIENTE);localStorage.removeItem(CLAVE_PROFE_RAMO);}catch(e){}mostrarContextoInvitacionProfesor();}
function capturarProfeDeUrl(){
  if(typeof location==='undefined'||typeof URLSearchParams==='undefined')return null;
  const params=new URLSearchParams(location.search||'');
  if(!params.has('profe'))return null;
  const c=guardarProfePendiente(params.get('profe'))?profePendiente():null;
  if(c)guardarRamoProfePendiente(params.get('ramo'));
  if(c){
    track('panel_alumnos_link_abierto');
    try{if(typeof ORIGEN_ENTRADA_KEY==='string')sessionStorage.setItem(ORIGEN_ENTRADA_KEY,'profesor');}catch(e){}
  }
  // Fuera de la barra de direcciones: si la persona comparte la página, no
  // reparte el link de su profesor.
  params.delete('profe');params.delete('ramo');
  try{history.replaceState(null,'',location.pathname+(params.toString()?'?'+params:'')+location.hash);}catch(e){}
  return c;
}

// El link sigue guardado: se reintenta acá mismo, sin recargar GradeHub.
function falloInvitacionProfesor(){
  const modal=document.getElementById('modal-content');
  modal.innerHTML='<div class="modal-title">Invitación de tu profesor</div><div data-fallo-invitacion></div><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Ahora no</button></div>';
  pintarFalloCarga(modal.querySelector('[data-fallo-invitacion]'),'la invitación',()=>{closeModal();revisarInvitacionProfesor();});
  openModal();
}
let invitacionProfeAbierta=false;
async function revisarInvitacionProfesor(){
  const codigo=profePendiente();
  if(!codigo||invitacionProfeAbierta||!supabaseClient||!currentUser||!S.onboardingDone)return false;
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor()){
    olvidarProfePendiente();
    showToast('Este link es para alumnos. Ábrelo con una cuenta de estudiante.',true);
    return false;
  }
  const uid=currentUser.id;
  invitacionProfeAbierta=true;
  try{
    const {data,error}=await supabaseClient.rpc('profesor_por_codigo',{p_codigo:codigo});
    if(currentUser?.id!==uid)return false;
    if(error){falloInvitacionProfesor();return false;}
    const profe=Array.isArray(data)?data[0]:null;
    if(!profe){
      olvidarProfePendiente();
      showToast('Ese link de profesor ya no funciona. Pídele uno nuevo.',true);
      return false;
    }
    // El RPC nuevo solo lee la selección de esta misma persona. Hasta que Lucas
    // aplique el SQL, un servidor anterior sigue usando la hoja de siempre.
    let compartido=null;
    const previo=await supabaseClient.rpc('mi_compartido_profesor',{p_codigo:codigo});
    if(currentUser?.id!==uid)return false;
    if(previo.error){
      if(!['PGRST202','42883'].includes(previo.error.code)){
        falloInvitacionProfesor();
        return false;
      }
    }else if(previo.data&&Array.isArray(previo.data.ramos))compartido=previo.data;
    abrirHojaInvitacionProfesor(codigo,profe,compartido);
    return true;
  }catch(e){falloInvitacionProfesor();return false;}
  finally{invitacionProfeAbierta=false;}
}

// Después de escribirle a un profesor desde su anuncio, la app ofrece una vez
// la misma hoja de compartir (Plan Alumnos, 2026-12-13). El servidor solo da el
// código si esta cuenta registró el contacto (profesor_alumnos_desde_anuncio.sql).
// Una vez por anuncio, nunca a quien ya comparte con ese profesor, y nada
// queda marcado: el ramo del anuncio solo va primero.
const CLAVE_OFRECIDO_CONTACTO='gradehub_compartir_ofrecido';
async function ofrecerCompartirTrasContacto(anuncioId,sigla){
  if(!anuncioId||!supabaseClient||!currentUser||!S.onboardingDone)return false;
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return false;
  if(profePendiente())return false;
  let vistos=[];
  try{vistos=JSON.parse(localStorage.getItem(CLAVE_OFRECIDO_CONTACTO)||'[]');}catch(e){}
  if(!Array.isArray(vistos))vistos=[];
  if(vistos.includes(anuncioId))return false;
  const uid=currentUser.id;
  try{
    const {data,error}=await supabaseClient.rpc('codigo_profesor_de_anuncio',{p_anuncio_id:anuncioId});
    if(error||currentUser?.id!==uid)return false;
    const codigo=codigoProfeValido(data);if(!codigo)return false;
    const previo=await supabaseClient.rpc('mi_compartido_profesor',{p_codigo:codigo});
    if(currentUser?.id!==uid)return false;
    if(!previo.error&&Array.isArray(previo.data?.ramos)&&previo.data.ramos.length)return false;
    try{localStorage.setItem(CLAVE_OFRECIDO_CONTACTO,JSON.stringify([...vistos,anuncioId].slice(-50)));}catch(e){}
    guardarProfePendiente(codigo);guardarRamoProfePendiente(sigla);
    track('panel_alumnos_oferta_contacto');
    return await revisarInvitacionProfesor();
  }catch(e){return false;}
}

function hojaInvitacionProfesorHTML(profe,ramos,nombre,compartido=null,pedido=null){
  const marcados=new Set(compartido?.ramos||[]);
  const siglaDe=r=>typeof siglaDeRamo==='function'?siglaDeRamo(r):r.sigla;
  // El ramo que pidió el profesor va primero y se nombra, pero no se marca:
  // compartir sigue siendo algo que el alumno elige casilla por casilla.
  const pide=siglaInvitacionValida(pedido);
  const esPedido=r=>!!pide&&siglaInvitacionValida(siglaDe(r))===pide;
  const orden=pide?[...ramos.filter(esPedido),...ramos.filter(r=>!esPedido(r))]:ramos;
  const filas=orden.map(r=>{
    const sigla=siglaDe(r);
    return `<label class="compartir-ramo"><input type="checkbox" value="${esc(r.id)}" data-compartir-ramo${marcados.has(r.id)?' checked':''}>
      <span><b>${esc(r.nombre)}</b>${sigla?`<small>${esc(sigla)}${esPedido(r)?' · <em class="compartir-pedido">Te lo pidió</em>':''}</small>`:''}</span></label>`;
  }).join('');
  return `<div class="compartir-profe">
    <div class="modal-title" id="modal-titulo">${compartido?'Edita lo que compartes con '+esc(profe.nombre_publico):'Comparte tu avance con '+esc(profe.nombre_publico)}</div>
    <p class="compartir-explica">Elige los ramos en que tomas clases con ${esc(profe.nombre_publico)}. Va a ver cada nota de esos ramos y cómo vas comparado con el resto de GradeHub, y puede descargarlas para hacerte seguimiento. Nada más: ni tus otros ramos ni tu correo.</p>
    ${ramos.length?`<div class="compartir-ramos" role="group" aria-label="Ramos que compartes">${filas}</div>`:'<p class="compartir-explica">Primero agrega un ramo para elegir qué compartir.</p>'}
    ${ramos.length?`
    <label class="modal-label" for="compartir-nombre">Cómo quieres aparecer</label>
    <div class="modal-input"><input type="text" id="compartir-nombre" maxlength="60" autocomplete="off" value="${esc(nombre)}"></div>
    <p class="compartir-explica">Puedes dejar de compartir cuando quieras en Ajustes → Datos y cuenta.</p>
    <p class="compartir-error" id="compartir-error" role="alert" hidden></p>`:''}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" id="compartir-no">${compartido?'Cancelar':'Ahora no'}</button>
      ${ramos.length?`<button type="button" class="btn-confirm" id="compartir-si" disabled>${compartido?'Guardar cambios':'Compartir'}</button>`:'<button type="button" class="btn-confirm" id="compartir-agregar">Agregar ramo</button>'}
    </div>
  </div>`;
}

function abrirHojaInvitacionProfesor(codigo,profe,compartido=null){
  const caja=document.getElementById('modal-content');if(!caja)return;
  caja.innerHTML=hojaInvitacionProfesorHTML(profe,S.ramos||[],compartido?.nombre_visible||S.userName||'',compartido,ramoProfePendiente());
  openModal();
  track('panel_alumnos_invitacion_mostrada');
  try{if(typeof ORIGEN_ENTRADA_KEY==='string'&&sessionStorage.getItem(ORIGEN_ENTRADA_KEY)==='profesor')sessionStorage.removeItem(ORIGEN_ENTRADA_KEY);}catch(e){}
  const cancelar=caja.querySelector('#compartir-no');
  cancelar.addEventListener('click',()=>{olvidarProfePendiente();closeModal();});
  const agregar=caja.querySelector('#compartir-agregar');
  if(agregar){
    agregar.addEventListener('click',()=>{
      const usuario=currentUser?.id;
      const retomar=()=>{
        if(currentUser?.id===usuario&&profePendiente()===codigo)revisarInvitacionProfesor();
      };
      openAddRamoModal(retomar,retomar);
    });
    return;
  }
  const si=caja.querySelector('#compartir-si'),nombre=caja.querySelector('#compartir-nombre'),aviso=caja.querySelector('#compartir-error');
  const casillas=[...caja.querySelectorAll('[data-compartir-ramo]')];
  const elegidos=()=>casillas.filter(c=>c.checked).map(c=>c.value);
  const actualizar=()=>{si.disabled=!elegidos().length||!nombre.value.trim();};
  casillas.forEach(c=>c.addEventListener('change',actualizar));
  nombre.addEventListener('input',actualizar);
  actualizar();
  si.addEventListener('click',async()=>{
    if(si.disabled)return;
    const ramos=elegidos(),nombreVisible=nombre.value.trim(),uid=currentUser?.id;
    const textoBoton=si.textContent;
    si.disabled=true;nombre.disabled=true;cancelar.disabled=true;
    casillas.forEach(c=>{c.disabled=true;});
    si.textContent=compartido?'Guardando…':'Compartiendo…';
    aviso.hidden=true;
    const r=await compartirConProfesor(codigo,nombreVisible,ramos);
    // La hoja pudo ser reemplazada o la sesión pudo cambiar mientras esperaba.
    if(caja.querySelector('#compartir-si')!==si||currentUser?.id!==uid)return;
    if(r.ok){
      olvidarProfePendiente();closeModal();
      const n=ramos.length;
      showToast(`Listo: ${profe.nombre_publico} ya ve tus notas de ${n} ${n===1?'ramo':'ramos'}.`);
      track('compartir_con_profesor',{ramos:n});
    }else{
      nombre.disabled=false;cancelar.disabled=false;
      casillas.forEach(c=>{c.disabled=false;});
      si.textContent=textoBoton;
      aviso.textContent=r.error;aviso.hidden=false;actualizar();
    }
  });
}

async function compartirConProfesor(codigo,nombre,ramos){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())
    return {ok:false,error:'Este link es para alumnos. Ábrelo con una cuenta de estudiante.'};
  const pedir=()=>supabaseClient.rpc('compartir_con_profesor',{p_codigo:codigo,p_nombre:String(nombre||'').trim(),p_ramos:ramos});
  try{
    let {error}=await pedir();
    // Un ramo recién agregado puede no haber subido todavía a la nube, que es
    // donde se revisa que sea tuyo: se sube y se intenta una vez más.
    if(error&&/al menos un ramo/.test(error.message||'')&&typeof syncNow==='function'){
      await syncNow();({error}=await pedir());
    }
    if(!error)return {ok:true};
    const m=error.message||'';
    return {ok:false,error:/nombre/.test(m)?'Escribe con qué nombre quieres aparecer.'
      :/al menos un ramo/.test(m)?'No pudimos guardar tus ramos en la nube. Revisa tu conexión e intenta de nuevo.'
      :/ningún profesor/.test(m)?'Ese link ya no funciona. Pídele uno nuevo a tu profesor.'
      :'No pudimos compartir. Intenta de nuevo.'};
  }catch(e){return {ok:false,error:'No pudimos compartir. Revisa tu conexión e intenta de nuevo.'};}
}

// Ajustes → Datos y cuenta: con quién comparte el alumno, y cómo dejar de hacerlo.
async function pintarCompartidosProfesor(){
  const caja=document.getElementById('s-compartidos');
  if(!caja||!supabaseClient||!currentUser)return;
  let lista;
  try{
    const {data,error}=await supabaseClient.rpc('mis_profesores');
    if(error)throw error;
    lista=Array.isArray(data)?data:[];
  }catch(e){pintarFalloCarga(caja,'con quién compartes',pintarCompartidosProfesor);return;}
  if(!caja.isConnected)return;
  if(!lista.length){caja.innerHTML='<p class="settings-help">No compartes tus notas con ningún profesor.</p>';return;}
  const nombreRamo=id=>{const r=(S.ramos||[]).find(x=>x.id===id);return r?r.nombre:null;};
  caja.innerHTML=lista.map(p=>{
    const ramos=(p.ramos||[]).map(nombreRamo).filter(Boolean);
    return `<div class="compartido-fila" data-compartido="${esc(p.id)}">
      <div><b>${esc(p.nombre_publico)}</b><small>${ramos.length?esc(ramos.join(' · ')):'Ramos que ya no tienes'} · como «${esc(p.nombre_visible)}»</small></div>
      <button type="button" class="agent-refresh" data-ver-preparacion="${esc(p.id)}">Ver evaluaciones preparadas</button>
      <button type="button" class="settings-danger-btn" data-dejar="${esc(p.id)}" data-nombre="${esc(p.nombre_publico)}">Dejar de compartir</button>
    </div>`;
  }).join('');
  caja.querySelectorAll('[data-ver-preparacion]').forEach(b=>b.addEventListener('click',()=>conPanelProfesor(()=>verPreparacionCompartida(b.dataset.verPreparacion))));
  // Destructivo: se confirma en el diálogo de la app (HIG), con Cancelar a mano.
  caja.querySelectorAll('[data-dejar]').forEach(b=>b.addEventListener('click',()=>{
    showConfirm(`Dejar de compartir con ${b.dataset.nombre}`,
      'Deja de ver tus notas en este momento. Si quieres volver a compartir, abre su link otra vez.',async()=>{
      b.disabled=true;
      try{
        const {error}=await supabaseClient.rpc('dejar_de_compartir',{p_id:b.dataset.dejar});
        if(error)throw error;
        showToast('Dejaste de compartir tus notas.');
        track('dejar_de_compartir_profesor');
        pintarCompartidosProfesor();
      }catch(e){b.disabled=false;showToast('No pudimos dejar de compartir. Intenta de nuevo.',true);}
    },{label:'Dejar de compartir',focusCancel:true});
  }));
}

// ─── NOTAS PRIVADAS DEL PROFESOR (Plan Alumnos fase 2, 2026-12-13) ──────────
// Un texto por alumno que solo ve el profesor (profesor_notas_privadas.sql). Se
// guarda solo, unos segundos después de dejar de escribir, y al salir del campo.
function notaPrivadaAlumnoHTML(al,nota){
  const nombre=esc(al?.nombre_visible||'tu alumno');
  return `<section class="pe-nota-privada" aria-labelledby="pe-nota-titulo">
    <h3 id="pe-nota-titulo">Tus notas sobre ${nombre}</h3>
    <textarea id="pe-nota-texto" maxlength="2000" rows="4" placeholder="Qué vieron en la última clase, qué reforzar, qué traer la próxima vez." aria-describedby="pe-nota-ayuda">${esc(nota?.texto||'')}</textarea>
    <p id="pe-nota-ayuda" class="pe-nota-ayuda"><span>Solo tú las ves. Se borran si deja de compartir contigo.</span> <span class="pe-nota-estado" data-nota-estado aria-live="polite">${nota?.updated_at?'Guardado':''}</span></p>
  </section>`;
}
function enlazarNotaPrivadaAlumno(caja,al,notas,rpc,vigente){
  const campo=caja?.querySelector?.('#pe-nota-texto'),estado=caja?.querySelector?.('[data-nota-estado]');
  if(!campo||!al)return;
  let espera=null,guardado=(notas.get(al.id)?.texto)||'',enCurso=null;
  const guardar=async()=>{
    clearTimeout(espera);espera=null;
    const texto=campo.value.trim();
    if(texto===guardado)return;
    if(enCurso)await enCurso;
    // Se guarda aunque ya se vea otro alumno: lo escrito no se pierde por navegar.
    if(vigente()&&estado)estado.textContent='Guardando…';
    enCurso=(async()=>{
      try{
        const {data,error}=await rpc('guardar_nota_alumno',{p_id:al.id,p_texto:texto});
        if(error)throw error;
        guardado=texto;
        if(texto)notas.set(al.id,{texto,updated_at:data});else notas.delete(al.id);
        if(vigente()&&estado)estado.textContent=texto?'Guardado':'Nota borrada';
      }catch(e){if(vigente()&&estado)estado.textContent='No pudimos guardar. Revisa tu conexión.';}
    })();
    await enCurso;enCurso=null;
  };
  campo.addEventListener('input',()=>{if(estado)estado.textContent='';clearTimeout(espera);espera=setTimeout(guardar,1500);});
  campo.addEventListener('blur',guardar);
}

// Interruptor del correo semanal (profesor_resumen_semanal.sql). Sin el SQL
// aplicado la consulta falla y el interruptor queda escondido.
async function enlazarResumenSemanalProfesor(raiz,vigente){
  const caja=raiz?.querySelector?.('#alumnos-resumen-caja'),casilla=raiz?.querySelector?.('#alumnos-resumen');
  if(!caja||!casilla||!supabaseClient)return false;
  try{
    const {data,error}=await supabaseClient.rpc('mi_resumen_semanal_profesor');
    if(error||typeof data!=='boolean'||!vigente())return false;
    casilla.checked=data;caja.hidden=false;
  }catch(e){return false;}
  casilla.addEventListener('change',async()=>{
    const quiere=casilla.checked;casilla.disabled=true;
    try{
      const {error}=await supabaseClient.rpc('fijar_resumen_semanal_profesor',{p_activo:quiere});
      if(error)throw error;
      showToast(quiere?'Te llegará un resumen cada domingo.':'Ya no te llegará el resumen semanal.');
    }catch(e){casilla.checked=!quiere;showToast('No pudimos cambiarlo. Intenta de nuevo.',true);}
    finally{casilla.disabled=false;}
  });
  return true;
}
