// ─── LLEGAR POR UNA INVITACIÓN (link de amigo o de grupo) ───────────────────
// Quien toca gradehub.cl/?amigo=usuario o gradehub.cl/unirse#token sin la app
// caía en un acceso que no nombraba la invitación y, ya con cuenta, no pasaba
// nada: Amigos vivía solo en la app. Medido el 22-12-2026: de las 111 amistades,
// solo 2 se pidieron el primer día de una cuenta. Acá la invitación se ve en el
// acceso y se responde en la web con las mismas funciones del servidor que usa
// la app, y al terminar se abre Amigos o el grupo ahí mismo.
// HIG: Onboarding (llegar rápido a lo que la persona vino a hacer) y Sheets.

const TITULO_ACCESO='Tu semestre, <span class="ob-title-accent">más claro.</span>';
// La invitación que espera: el grupo primero, igual que abrirAmigoPendiente.
function invitacionPendiente(){
  const grupo=leerInvitacionPendiente(CLAVE_GRUPO_PENDIENTE);
  if(grupo)return {tipo:'grupo',valor:grupo};
  const amigo=leerInvitacionPendiente(CLAVE_AMIGO_PENDIENTE);
  return amigo?{tipo:'amigo',valor:amigo}:null;
}
// Android solo le entrega a la app gradehub.cl/unirse (la raíz recibe la vuelta
// del login). Este link la abre si está instalada y, si no, va a Google Play.
function linkAbrirAppAndroid(valor,parametro='amigo'){
  return `intent://gradehub.cl/unirse?${parametro}=${encodeURIComponent(valor)}#Intent;scheme=https;package=cl.gradehub.app;S.browser_fallback_url=${encodeURIComponent(WRAPPED_TIENDA_ANDROID)};end`;
}
// En el acceso: quién invita, qué pasa al crear la cuenta y, en el teléfono, el
// camino a la app. `visible` es false en la entrada de profesor o de centro.
function pintarInvitacionAcceso(visible){
  const titulo=document.getElementById('auth-titulo'),sub=document.getElementById('auth-sub'),app=document.getElementById('auth-invitacion-app');
  if(!titulo||!app)return;
  const curso=visible&&!invitacionPendiente()?cursoPendiente():null;
  const inv=curso?{tipo:'ramo',valor:curso.codigo}:visible?invitacionPendiente():null;
  titulo.innerHTML=!inv?TITULO_ACCESO:inv.tipo==='grupo'?'Te invitaron a un grupo':curso?`Te compartieron <span class="invitacion-amigo-quien">${esc(curso.curso.nombre)}</span>`:`<span class="invitacion-amigo-quien">@${esc(inv.valor)}</span> te invitó a GradeHub`;
  app.hidden=true;app.textContent='';
  if(!inv)return;
  if(sub)sub.textContent=(authMode==='login'?'Inicia sesión':'Crea tu cuenta gratis')+(inv.tipo==='grupo'
    ?' para unirte. Van a ver cuándo están todos libres.'
    :curso?' y agrégalo a tus ramos.'
    :' y agréguense. Van a ver cuándo tienen ventanas libres a la vez.');
  const plataforma=enAppNativa()?'':plataformaTiendaWrapped();
  // En el iPhone el enlace de un ramo todavía abre en Safari
  // (.well-known/apple-app-site-association): bajar la app no lo llevaría ahí.
  if(!plataforma||(curso&&plataforma!=='android'))return;
  const directo=plataforma==='android'&&inv.tipo!=='grupo';
  const url=directo?linkAbrirAppAndroid(inv.valor,curso?'curso':'amigo'):plataforma==='android'?WRAPPED_TIENDA_ANDROID:WRAPPED_TIENDA_IOS;
  app.innerHTML=`<a href="${esc(url)}">${directo?'Abrir en la app':'Bajar la app'}</a><span>Si recién la bajas, vuelve a tocar el link que te mandaron.</span>`;
  app.querySelector?.('a')?.addEventListener('click',()=>track(curso?'ramo_compartido':'invitacion_amigos',{accion:'tienda',tipo:inv.tipo,donde:'acceso',tienda:plataforma}));
  app.hidden=false;
}

// ─── Con sesión, en la web ───
let _invitacionWeb=null;
function abrirInvitacionWeb(){
  const inv=invitacionPendiente();
  if(!inv||!currentUser||!amigosDisponibleCache)return;
  const olvidar=()=>{
    enlaceGrupoPendiente=null;olvidarInvitacionPendiente(CLAVE_GRUPO_PENDIENTE);olvidarInvitacionPendiente(CLAVE_AMIGO_PENDIENTE);
    // Fuera de la barra: una recarga no vuelve a preguntar lo ya respondido.
    try{
      const url=new URL(location.href);
      if(url.searchParams.has('amigo')||url.searchParams.has('grupo')){
        url.searchParams.delete('amigo');url.searchParams.delete('grupo');
        history.replaceState(history.state,'',url.pathname+url.search+url.hash);
      }
    }catch(e){}
  };
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor()){olvidar();return;}
  if(inv.tipo==='amigo'&&inv.valor===amigosEstadoCache?.username){olvidar();return;}
  // Con otra hoja abierta se espera a que la cierre: no se la reemplaza.
  if(document.getElementById('modal')?.classList.contains('open')){
    const uid=currentUser.id;
    clearTimeout(_invitacionWeb?.espera);
    _invitacionWeb={espera:setTimeout(()=>{if(currentUser?.id===uid)abrirInvitacionWeb();},1200)};
    return;
  }
  olvidar();
  _invitacionWeb={...inv,uid:currentUser.id,version:amigosVersion};
  pintarInvitacionWeb();
  track('invitacion_amigos',{accion:'hoja',tipo:inv.tipo,con_username:!!amigosEstadoCache?.username});
}
const invitacionWebVigente=inv=>inv===_invitacionWeb&&inv.version===amigosVersion&&currentUser?.id===inv.uid
  &&!!document.getElementById('invitacion-web')&&document.getElementById('modal').classList.contains('open');
function pintarInvitacionWeb(){
  const inv=_invitacionWeb,grupo=inv.tipo==='grupo',sinUsername=!amigosEstadoCache?.username;
  document.getElementById('modal-content').innerHTML=`<form id="invitacion-web" class="amigos-username amigos-username-hoja" novalidate>
    <h2 class="modal-title">${grupo?'Te invitaron a un grupo':`Agrega a @${esc(inv.valor)}`}</h2>
    <p>${grupo?'Quienes estén en el grupo podrán ver tu horario, nunca tus notas. Lo puedes ocultar en Perfil › Privacidad.'
      :'Cuando acepte, verán el horario del otro y sus ventanas libres a la vez. Nunca tus notas.'}</p>
    ${sinUsername?`<label class="modal-label" for="amigos-username">Elige tu username</label>
    <label class="amigos-campo" for="amigos-username"><span aria-hidden="true">@</span>
      <input id="amigos-username" type="text" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="21" value="" aria-describedby="amigos-username-estado"></label>`:''}
    <p class="amigos-username-estado" id="amigos-username-estado" role="status" aria-live="polite"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Ahora no</button>
      <button type="submit" class="btn-confirm" id="amigos-username-ok"${sinUsername?' disabled':''}>${grupo?(sinUsername?'Continuar':'Ver el grupo'):'Enviar solicitud'}</button></div></form>`;
  openModal();
  const input=document.getElementById('amigos-username');
  if(sinUsername&&input){input.addEventListener('input',()=>revisarUsername(input.value));sugerirUsernameLibre(input);}
  document.getElementById('invitacion-web').addEventListener('submit',ev=>{ev.preventDefault();responderInvitacionWeb(inv,input?input.value:null);});
}
async function responderInvitacionWeb(inv,username){
  const ok=document.getElementById('amigos-username-ok');
  if(ok.dataset.reentrar){
    guardarInvitacionPendiente(inv.tipo==='grupo'?CLAVE_GRUPO_PENDIENTE:CLAVE_AMIGO_PENDIENTE,inv.valor);
    volverAEntrarDesdeUsername();return;
  }
  if(ok.disabled)return;
  ok.disabled=true;
  try{
    // Recién creada, la cuenta puede no tener aún su universidad en el
    // servidor, y sin ella nadie es «de la misma U».
    if(typeof perfilPendiente==='function'&&perfilPendiente(inv.uid))await syncProfile();
    if(!amigosEstadoCache?.username){
      const u=await rpcAmigos('fijar_username',{p_username:username});
      if(!invitacionWebVigente(inv))return;
      amigosEstadoCache={...(amigosEstadoCache||{}),username:u};
    }
    if(inv.tipo==='amigo'){
      const r=await rpcAmigos('solicitar_amistad',{p_username:inv.valor});
      track('invitacion_amigos',{accion:'conectada',tipo:'amigo'});
      if(invitacionWebVigente(inv))pintarInvitacionLista(inv,r==='amigos'?`Tú y @${inv.valor} ya son amigos`:'Solicitud enviada',
        r==='amigos'?'Ya puedes ver su horario y cuándo coinciden.':`Cuando @${inv.valor} acepte, verás su horario y cuándo coinciden.`);
      return;
    }
    const unirse=!!inv.nombre;
    const info=await rpcAmigos('abrir_enlace_grupo',{p_enlace:inv.valor,p_unirse:unirse});
    if(unirse)track('invitacion_amigos',{accion:'conectada',tipo:'grupo'});
    if(!invitacionWebVigente(inv))return;
    if(unirse||info.id){inv.grupo=info.id;pintarInvitacionLista(inv,`Ya estás en ${info.nombre}`,'Mira cuándo están todos libres y anoten salas para estudiar.');return;}
    // Antes de entrar, el nombre del grupo: un segundo toque confirma.
    inv.nombre=String(info.nombre||'el grupo');
    pintarInvitacionWeb();
    const titulo=document.querySelector('#invitacion-web .modal-title');
    titulo.textContent=`¿Unirte a ${inv.nombre}?`;
    document.getElementById('amigos-username-ok').textContent='Unirme';
    // Al repintar, el botón que tenía el foco ya no existe. El foco va con el
    // texto ya puesto: si no, VoiceOver anuncia el título anterior.
    titulo.tabIndex=-1;titulo.focus({preventScroll:true});
  }catch(e){
    if(!invitacionWebVigente(inv))return;
    ok.disabled=false;
    mostrarErrorUsername(e);
    // El servidor no dice si es de otra U o si hay un bloqueo; acá tampoco.
    if(/no encontramos a esa persona/i.test(String(e&&e.message))){
      document.getElementById('amigos-username-estado').textContent=`No encontramos a @${inv.valor} en tu universidad. Por ahora solo puedes agregar a gente de tu misma U.`;
      track('invitacion_amigos',{accion:'no_encontrada',tipo:'amigo'});
    }
  }
}
// Amigos o el grupo recién abierto, con la lista al día.
async function irAmigosDesdeInvitacion(inv){
  closeModal();
  if(typeof recalcularNavTabs==='function')recalcularNavTabs();
  showTab('amigos');
  if(!inv.grupo){cambiarPestanaAmigos('amigos');return;}
  await refrescarAmigos();
  if(inv.version===amigosVersion&&currentUser?.id===inv.uid&&currentTab==='amigos')abrirGrupo(inv.grupo);
}
function pintarInvitacionLista(inv,titulo,detalle){
  const plataforma=plataformaTiendaWrapped();
  const tiendas=[['ios',WRAPPED_TIENDA_IOS,'marcas/app-store-es.svg','Descargar en el App Store',144],
    ['android',WRAPPED_TIENDA_ANDROID,'marcas/google-play-es.png','Disponible en Google Play',161]].filter(t=>t[0]===plataforma);
  const caja=document.getElementById('modal-content');
  caja.innerHTML=`<div id="invitacion-web" class="invitacion-lista">
    <h2 class="modal-title" tabindex="-1">${esc(titulo)}</h2>
    <p role="status">${esc(detalle)}</p>
    ${tiendas.length?`<p class="invitacion-app-texto">También lo tienes en la app, con esta misma cuenta.</p><div class="invitacion-tiendas">${tiendas.map(([id,url,img,alt,ancho])=>`<a class="inv-app-badge" data-tienda="${id}" href="${esc(url)}" target="_blank" rel="noopener"><img src="${img}" alt="${esc(alt)}" width="${ancho}" height="48"></a>`).join('')}</div>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>
      <button type="button" class="btn-confirm" id="invitacion-ir">${inv.tipo==='grupo'?'Ver el grupo':'Ir a Amigos'}</button></div></div>`;
  document.getElementById('invitacion-ir')?.addEventListener('click',()=>irAmigosDesdeInvitacion(inv));
  caja.querySelectorAll('[data-tienda]').forEach(a=>a.addEventListener('click',()=>track('invitacion_amigos',{accion:'tienda',tipo:inv.tipo,donde:'lista',tienda:a.dataset.tienda})));
  caja.querySelector('.modal-title')?.focus?.({preventScroll:true});
}
