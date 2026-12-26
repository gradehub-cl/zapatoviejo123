
// ─── ENCUESTAS DEL EQUIPO ──────────────────────────────────────────────────
// Datos independientes del semestre. Solo RPC de encuestas: nunca notas/ramos.
let encuestaCuenta=null,encuestaVisita=null,encuestaIntentada=false,encuestaActiva=null,encuestaVersion=0,encuestaCuentaNueva=null;
function olvidarEncuestas(){
  encuestaVersion++;encuestaCuenta=null;encuestaVisita=null;encuestaIntentada=false;encuestaActiva=null;encuestaCuentaNueva=null;
  cerrarHojaEncuesta(false);
  if(typeof document!=='undefined'){
    document.removeEventListener?.('visibilitychange',comunicadoAlVolver);
    document.getElementById('inicio-comunicado')?.remove?.();
  }
  if(typeof document!=='undefined')document.querySelector?.('.encuestas-admin')?.remove?.();
}
function marcarPrimeraSesionEncuesta(uid){
  olvidarEncuestas();encuestaCuenta=uid;encuestaCuentaNueva=uid;
  if(!uid||!globalThis.crypto?.randomUUID)return;
  encuestaVisita=visitaEncuesta(uid);
  try{sessionStorage.setItem('gradehub_encuesta_primera_'+uid,encuestaVisita);}catch(e){}
}
function primeraVisitaEncuesta(uid){
  if(encuestaCuentaNueva===uid)return true;
  try{return sessionStorage.getItem('gradehub_encuesta_primera_'+uid)===encuestaVisita;}catch(e){return false;}
}
function sesionEncuestasCambio(event,uid){
  if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&encuestaCuenta&&encuestaCuenta!==uid))olvidarEncuestas();
}
function visitaEncuesta(uid){
  if(encuestaVisita)return encuestaVisita;
  const clave='gradehub_encuesta_visita_'+uid;
  try{const guardada=sessionStorage.getItem(clave);if(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(guardada||''))return guardada;}catch(e){}
  const visita=crypto.randomUUID();
  try{sessionStorage.setItem(clave,visita);}catch(e){}
  return visita;
}
function encuestaConexion(){return typeof navigator==='undefined'||navigator.onLine!==false;}
function encuestaSigue(uid,version){return currentUser?.id===uid&&encuestaVersion===version;}
function sqlEncuestasAusente(error){return ['PGRST202','42883','42P01'].includes(error?.code);}
async function consultarEncuestaAlEntrar(){
  const uid=currentUser?.id;
  if(!uid||!S.onboardingDone||!supabaseClient||!encuestaConexion()||document.visibilityState==='hidden')return;
  if(encuestaCuenta!==uid){olvidarEncuestas();encuestaCuenta=uid;}
  // Misma referencia de función: el navegador no la registra dos veces.
  document.addEventListener('visibilitychange',comunicadoAlVolver);
  consultarComunicadoInicio();
  if(encuestaIntentada)return;
  if(document.getElementById('modal')?.classList.contains('open'))return;
  encuestaIntentada=true;
  if(!globalThis.crypto?.randomUUID)return;
  encuestaVisita=visitaEncuesta(uid);
  const version=encuestaVersion;
  try{
    const {data,error}=await supabaseClient.rpc('encuesta_al_entrar',{p_visita:encuestaVisita});
    if(!encuestaSigue(uid,version)||!encuestaConexion())return;
    if(error||!data?.encuesta)return; // SQL opcional: nada de esto bloquea entrar.
    if(primeraVisitaEncuesta(uid))return;
    encuestaActiva=data.encuesta;
    if(typeof renderSettingsSiAbierto==='function')renderSettingsSiAbierto();
    if(data.mostrar&&document.visibilityState!=='hidden'&&!document.getElementById('modal')?.classList.contains('open'))abrirHojaEncuesta(encuestaActiva);
  }catch(e){} // Sin red o SQL ausente: sin encuesta y sin aviso.
}
function entradaEncuestaHTML(){
  return currentUser?.id===encuestaCuenta&&encuestaActiva
    ?`<div class="agent-proposal-entry"><div><b>Encuesta del equipo</b><span>${encuestaActiva.respuesta?'Puedes editar tu respuesta mientras siga activa.':'Puedes responder cuando quieras.'}</span></div><button type="button" class="agent-refresh" data-accion="abrirMiEncuesta">${encuestaActiva.respuesta?'Editar respuesta':'Responder'}</button></div>`:'';
}
async function abrirMiEncuesta(){
  const uid=currentUser?.id,version=encuestaVersion;
  if(!uid)return;
  if(!encuestaConexion()){showToast('No pudimos abrir la encuesta. Revisa tu conexión e intenta de nuevo.',true);return;}
  try{
    const {data,error}=await supabaseClient.rpc('mi_encuesta_activa');
    if(!encuestaSigue(uid,version))return;
    if(error&&!sqlEncuestasAusente(error))throw error;
    if(!data){encuestaActiva=null;if(!error)showToast('La encuesta ya no está disponible.');return;}
    encuestaActiva=data;closeModal();abrirHojaEncuesta(data);
  }catch(e){if(encuestaSigue(uid,version))showToast('No pudimos abrir la encuesta. Revisa tu conexión e intenta de nuevo.',true);}
}
let encuestaCerrarTecla=null,encuestaFocoAnterior=null;
function cerrarHojaEncuesta(volverFoco=true){
  if(typeof document==='undefined')return;
  const hoja=document.getElementById('encuesta-hoja');
  const focoDentro=hoja?.contains?.(document.activeElement);
  hoja?.remove?.();
  if(encuestaCerrarTecla)document.removeEventListener('keydown',encuestaCerrarTecla,true);
  encuestaCerrarTecla=null;
  if(volverFoco&&focoDentro&&encuestaFocoAnterior?.isConnected)encuestaFocoAnterior.focus();
  encuestaFocoAnterior=null;
}
function abrirHojaEncuesta(e,{vistaPrevia=false}={}){
  cerrarHojaEncuesta(false);
  const uid=currentUser?.id,version=encuestaVersion;
  if(!vistaPrevia&&(!uid||!encuestaConexion()))return;
  encuestaFocoAnterior=document.activeElement;
  const hoja=document.createElement('aside');hoja.id='encuesta-hoja';hoja.className='encuesta-hoja';
  hoja.setAttribute('role','dialog');hoja.setAttribute('aria-modal','false');hoja.setAttribute('aria-labelledby','encuesta-pregunta');
  const seleccion=new Set(e.respuesta?.opciones||[]);
  hoja.innerHTML=`<div class="encuesta-agarre" aria-hidden="true"><span></span></div>
    ${vistaPrevia?'<p class="encuesta-nota">Vista previa · Puedes probarla. No se guardan respuestas.</p>':''}
    <header><p>ENCUESTA DEL EQUIPO</p><button type="button" class="encuesta-secundario" data-encuesta-cerrar>Ahora no</button></header>
    <h2 id="encuesta-pregunta" tabindex="-1">${esc(e.pregunta)}</h2>
    <form class="encuesta-form"><p>${e.tipo==='una'?'Elige una opción.':e.tipo==='varias'?'Puedes elegir varias opciones.':'Hasta 280 caracteres. No incluyas datos personales.'}</p>
      ${e.tipo==='texto'?`<label class="encuesta-texto">Tu respuesta<textarea maxlength="560" rows="3" name="texto">${esc(e.respuesta?.texto||'')}</textarea></label><p data-encuesta-cuenta aria-live="polite"></p>`:
        `<fieldset><legend class="sr-only">${esc(e.pregunta)}</legend>${(e.opciones||[]).map((o,i)=>`<label class="encuesta-opcion"><input type="${e.tipo==='una'?'radio':'checkbox'}" name="opcion" value="${i+1}" ${seleccion.has(i+1)?'checked':''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`}
      <p class="encuesta-nota">Es opcional. El equipo ve resultados y textos sin identidad; no se cruzan con tus notas.</p>
      <p data-encuesta-estado role="status" aria-live="polite"></p><button type="submit" class="encuesta-enviar">Enviar</button>
    </form><div class="encuesta-confirmar" hidden><p>¿Cerrar sin enviar tu respuesta?</p><button type="button" data-encuesta-seguir>Seguir respondiendo</button><button type="button" data-encuesta-descartar>Cerrar sin enviar</button></div>`;
  document.body.appendChild(hoja);
  const form=hoja.querySelector('form'),estado=hoja.querySelector('[data-encuesta-estado]'),enviar=botonEnvioDe(form);
  const respuesta=()=>({p_encuesta:e.id,p_opciones:[...form.querySelectorAll('[name=opcion]:checked')].map(n=>Number(n.value)),p_texto:form.elements.texto?.value.trim()||null});
  const inicial=JSON.stringify(respuesta());let enviando=false;
  const actualizar=()=>{
    const r=respuesta(),largo=Array.from(form.elements.texto?.value||'').length;
    enviar.disabled=enviando||(e.tipo==='texto'?!r.p_texto||largo>280:!r.p_opciones.length);
    const cuenta=hoja.querySelector('[data-encuesta-cuenta]');if(cuenta)cuenta.textContent=`${largo} / 280`;
  };
  const pedirCierre=()=>{
    if(JSON.stringify(respuesta())===inicial){cerrarHojaEncuesta();return;}
    form.hidden=true;hoja.querySelector('.encuesta-confirmar').hidden=false;hoja.querySelector('[data-encuesta-seguir]').focus();
  };
  hoja.querySelector('[data-encuesta-cerrar]').addEventListener('click',pedirCierre);
  hoja.querySelector('[data-encuesta-descartar]').addEventListener('click',()=>cerrarHojaEncuesta());
  hoja.querySelector('[data-encuesta-seguir]').addEventListener('click',()=>{form.hidden=false;hoja.querySelector('.encuesta-confirmar').hidden=true;enviar.focus();});
  encuestaCerrarTecla=event=>{
    if(event.key!=='Escape'||['modal','confirm-overlay','user-menu'].some(id=>document.getElementById(id)?.classList.contains('open')))return;
    event.preventDefault();pedirCierre();
  };
  document.addEventListener('keydown',encuestaCerrarTecla,true);
  let comienzo=null;const agarre=hoja.querySelector('.encuesta-agarre');
  agarre.addEventListener('pointerdown',event=>{comienzo=event.clientY;agarre.setPointerCapture?.(event.pointerId);});
  agarre.addEventListener('pointerup',event=>{if(comienzo!==null&&event.clientY-comienzo>60)pedirCierre();comienzo=null;});
  agarre.addEventListener('pointercancel',()=>{comienzo=null;});
  form.addEventListener('input',actualizar);form.addEventListener('change',actualizar);actualizar();
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(enviando||enviar.disabled)return;
    if(vistaPrevia){estado.textContent='Vista previa: tu respuesta no se envió.';return;}
    enviando=true;actualizar();estado.textContent='Enviando…';
    try{
      const r=respuesta();
      const {data,error}=await supabaseClient.rpc('responder_encuesta',r);
      if(!encuestaSigue(uid,version)||!hoja.isConnected)return;
      if(error||data!==true){estado.textContent=error?.code==='42501'?'La encuesta ya no está disponible.':'No se envió tu respuesta. Intenta de nuevo.';return;}
      encuestaActiva={...e,respuesta:{opciones:r.p_opciones,texto:r.p_texto}};
      cerrarHojaEncuesta();showToast('Respuesta guardada. Puedes editarla en Ajustes · Sugerencias.');
    }catch(error){if(hoja.isConnected)estado.textContent='No se envió tu respuesta. Intenta con conexión.';}
    finally{enviando=false;if(hoja.isConnected)actualizar();}
  });
  hoja.querySelector('h2').focus({preventScroll:true});
}

function diaChileEncuesta(){
  const partes=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const p=tipo=>partes.find(x=>x.type===tipo).value;return `${p('year')}-${p('month')}-${p('day')}`;
}
function csvResultadosEncuesta(e,r){
  // Evita interpretar textos libres como fórmulas en Excel/Numbers.
  const celda=v=>'"'+protegerTextoCsv(String(v??'')).replace(/"/g,'""')+'"';
  const filas=[['Pregunta','Público','Tipo','Resultado','Cantidad'],[e.pregunta,e.publico,'total','Respuestas',r.total],
    ...(r.opciones||[]).map(x=>[e.pregunta,e.publico,'opcion',x.opcion,x.total]),
    ...(r.textos||[]).map(x=>[e.pregunta,e.publico,'texto',x.texto,x.total])];
  return '\ufeff'+filas.map(f=>f.map(celda).join(',')).join('\r\n')+'\r\n';
}
// El comunicado se lee en Inicio. El panel y la vista previa comparten la misma tarjeta.
function contenidoComunicadoHTML(c){
  const imagen=c.imagen?`<div class="profesor-flyer-preview"><img alt="" src="data:image/jpeg;base64,${esc(c.imagen)}"></div>`:'';
  return `<p class="modal-label">Anuncio del equipo</p><h3 style="overflow-wrap:anywhere">${esc(c.titulo)}</h3>
    <p class="admin-revision-descripcion">${esc(c.mensaje)}</p>${imagen}`;
}
let consultaComunicado=0;
async function consultarComunicadoInicio(){
  const uid=currentUser?.id,version=encuestaVersion,consulta=++consultaComunicado;
  if(!uid||!S.onboardingDone||!encuestaConexion())return;
  const clave='gradehub_comunicado_cerrado_'+uid;
  const cerrado=()=>{try{return localStorage.getItem(clave);}catch(e){return null;}};
  try{
    const {data,error}=await supabaseClient.rpc('comunicado_equipo_actual',{p_omitido:cerrado()});
    if(error||!encuestaSigue(uid,version)||consulta!==consultaComunicado)return;
    const anterior=document.getElementById('inicio-comunicado');
    if(!data||cerrado()===data.id){anterior?.remove();return;}
    if(anterior?.dataset.id===data.id){
      if(!data.imagen)anterior.querySelector('.profesor-flyer-preview')?.remove();
      return;
    }
    const saludo=document.querySelector('#screen-home .greet-hero');if(!saludo)return;
    const tarjeta=document.createElement('section');tarjeta.id='inicio-comunicado';tarjeta.className='adm-tarjeta';
    tarjeta.dataset.id=data.id;tarjeta.setAttribute('aria-label','Anuncio del equipo');
    tarjeta.innerHTML=contenidoComunicadoHTML(data)+'<button type="button" class="clase-accion" aria-label="Cerrar anuncio">Cerrar</button>';
    tarjeta.querySelector('button').addEventListener('click',()=>{
      if(!encuestaSigue(uid,version))return;
      try{localStorage.setItem(clave,data.id);}catch(e){}
      tarjeta.remove();
    });
    anterior?.remove();saludo.after(tarjeta);
  }catch(e){} // Un comunicado opcional nunca bloquea Inicio.
}
function comunicadoAlVolver(){
  if(document.visibilityState==='visible'&&encuestaCuenta===currentUser?.id)consultarComunicadoInicio();
}

async function imagenComunicado(archivo){
  if(!archivo)return null;
  const validacion=validarFlyerClase(archivo);
  if(!validacion.ok)throw new Error(validacion.error);
  const img=new Image();
  img.src=await new Promise((resolve,reject)=>{
    const lector=new FileReader();
    lector.onload=()=>resolve(lector.result);
    lector.onerror=()=>reject(new Error('No pudimos leer el archivo.'));
    lector.readAsDataURL(archivo);
  });
  try{await img.decode();}catch(e){throw new Error('No pudimos leer la imagen. Prueba con otro archivo.');}
  const escala=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*escala));canvas.height=Math.max(1,Math.round(img.naturalHeight*escala));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  for(const calidad of [.82,.65,.45]){
    const jpeg=canvas.toDataURL('image/jpeg',calidad).split(',')[1];
    if(jpeg&&jpeg.length<=349524)return jpeg;
  }
  throw new Error('Elige una imagen más pequeña para este anuncio.');
}
