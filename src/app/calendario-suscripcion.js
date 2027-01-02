
// ─── FEED SUSCRIBIBLE ────────────────────────────────────────────────────────
// El .ics de arriba es una foto: si después cambias una fecha, el archivo ya
// bajado no se entera. El feed es una URL que el calendario consulta solo, así
// que la suscripción se hace una vez y queda.
//
// El .ics lo arma una Cloudflare Pages Function (functions/cal/[token].js), no
// el navegador: Google lo pide desde sus servidores, sin sesión. El token sale
// de una RPC `security definer` y va en la ruta, que es el único lugar donde
// Google puede llevar un secreto.
let _feedUrl=null;
let _feedUsuario=null,_feedVersion=0;
// El token de la URL es la llave del feed: el campo lo muestra tapado y solo se
// destapa con «Mostrar URL». Copiar y los «Agregar a…» usan siempre _feedUrl
// completa, nunca lo que diga el campo. _feedEnCampo es el campo que ya recibió
// la URL; mientras dice «Generando…» o «No disponible por ahora» es null.
let _feedVisible=false,_feedEnCampo=null;
function feedTapado(url){return String(url).replace(/^https?:\/\//i,'').replace(/\/cal\/.*$/,'/cal/')+'••••••••';}
function feedEnCampoListo(inp){return !!inp&&_feedEnCampo===inp&&!!_feedUrl&&_feedUsuario===currentUser;}
function pintarCampoFeed(inp){
  const listo=feedEnCampoListo(inp);
  if(listo)inp.value=_feedVisible?_feedUrl:feedTapado(_feedUrl);
  const ver=document.getElementById('s-cal-ver');
  if(ver){ver.disabled=!listo;ver.textContent=listo&&_feedVisible?'Ocultar URL':'Mostrar URL';}
}
function alternarFeedVisible(){
  const inp=document.getElementById('s-cal-url');
  if(!feedEnCampoListo(inp)){avisoFeedSinUrl();return;}
  _feedVisible=!_feedVisible;pintarCampoFeed(inp);
}

async function pedirFeedCalendario(regenerar){
  if(!supabaseClient||!currentUser)return null;
  const usuario=currentUser,version=++_feedVersion;
  const {data,error}=await supabaseClient.rpc(regenerar?'calendar_feed_revoke':'calendar_feed_token');
  if(currentUser!==usuario||version!==_feedVersion)return null;
  if(error)throw error;
  // Google lee las horas en la zona que declara el calendario (functions/cal).
  _feedUrl=paginaPublica('/cal/'+data)+(globalThis.GH_HORA_PAIS?'?pais=pe':'');
  _feedUsuario=usuario;
  return _feedUrl;
}

async function pintarFeedCalendario(regenerar){
  const inp=document.getElementById('s-cal-url');if(!inp)return;
  document.getElementById('s-cal-fallo')?.remove();
  // Cada vez que se pinta la sección (al entrar o al generar una nueva) parte tapada.
  _feedVisible=false;_feedEnCampo=null;pintarCampoFeed(inp);
  inp.value=regenerar?'Generando una nueva…':'Generando…';
  const usuario=currentUser,pendiente=pedirFeedCalendario(regenerar),version=_feedVersion;
  const vigente=()=>currentUser===usuario&&version===_feedVersion&&document.getElementById('s-cal-url')===inp;
  try{
    const url=await pendiente;
    if(vigente()&&url){_feedEnCampo=inp;pintarCampoFeed(inp);}
  }catch(e){
    if(!vigente())return;
    inp.value='No disponible por ahora';
    const caja=document.createElement('div');caja.id='s-cal-fallo';
    inp.parentElement?.insertAdjacentElement('afterend',caja);
    pintarFalloCarga(caja,'tu URL',()=>pintarFeedCalendario(regenerar));
  }
}

// Si la URL no llegó, el camino es el botón «Reintentar» que está a la vista.
function avisoFeedSinUrl(){showToast(document.getElementById('s-cal-fallo')?'Falta tu URL: toca Reintentar':'Todavía se está generando',true);}
function copiarFeedCalendario(){
  const inp=document.getElementById('s-cal-url');
  if(!inp||!inp.value||!_feedUrl||_feedUsuario!==currentUser){avisoFeedSinUrl();return;}
  navigator.clipboard.writeText(_feedUrl)
    .then(()=>{track('calendar_feed_copiado');showToast('URL copiada. Pégala en tu calendario');})
    .catch(()=>{
      // Sin portapapeles se copia a mano: primero se destapa, para que lo
      // seleccionado sea la URL real y no la máscara.
      _feedVisible=true;_feedEnCampo=inp;pintarCampoFeed(inp);inp.value=_feedUrl;inp.select();showToast('Cópiala a mano: quedó seleccionada',true);});
}

// Suscribirse de un toque (2026-12-21). Copiar y pegar la URL solo funcionaba
// en Google Calendar desde un computador: la app de Google en el celular no
// agrega calendarios por URL, y en el iPhone había que ir a Ajustes › Calendario
// › Cuentas. Google abre «¿Agregar este calendario?» con `cid`; Apple, con el
// esquema webcal://, que es la misma URL. La URL no cambia: el token es el mismo.
function feedListoParaAbrir(){
  if(!_feedUrl||_feedUsuario!==currentUser){avisoFeedSinUrl();return null;}
  return _feedUrl;
}
function feedWebcal(url){return String(url).replace(/^https?:\/\//i,'webcal://');}
function urlFeedGoogle(url){return 'https://calendar.google.com/calendar/render?cid='+encodeURIComponent(feedWebcal(url));}
// webcal:// lo abre Calendario en iPhone, iPad y Mac. En Android no hay quién lo
// abra y el toque no haría nada, así que ahí no se ofrece.
function feedAppleDisponible(){
  try{
    const ua=String(navigator.userAgent||''),plataforma=String(navigator.platform||'');
    if(/Android/i.test(ua))return false;
    return /iPhone|iPad|iPod|Macintosh/i.test(ua)||/^(iPhone|iPad|iPod|Mac)/i.test(plataforma);
  }catch(e){return false;}
}
function abrirFeedEnGoogle(){
  const url=feedListoParaAbrir();if(!url)return;
  track('calendar_feed_google');
  const destino=urlFeedGoogle(url);
  if(typeof abrirFuera==='function'&&abrirFuera(destino))return;
  window.open(destino,'_blank','noopener');
}
function abrirFeedEnApple(){
  const url=feedListoParaAbrir();if(!url)return;
  track('calendar_feed_apple');
  location.href=feedWebcal(url);
}

// Regenerar rompe la suscripción que ya esté puesta en el calendario, así que se
// confirma: el estudiante tiene que volver a agregarla en Google.
function revocarFeedCalendario(){
  showConfirm('Generar una URL nueva',
    'La URL actual deja de funcionar al instante. Si ya la agregaste a tu calendario, vas a tener que volver a suscribirte con la nueva.',
    ()=>{track('calendar_feed_revocado');pintarFeedCalendario(true);},
    {label:'Generar nueva'});
}

// Importar un archivo .ics y suscribirse a una URL se parecen desde afuera,
// pero se comportan distinto. En especial, iOS mezcla una importación con un
// calendario existente aunque el archivo declare su propio nombre. La Agenda
// muestra esta elección antes de descargar para que esa diferencia sea visible.
function openAgendaCalendarOptions(){
  const tieneEventos=agendaEvents().length>0;
  const opcionesSalida=tieneEventos?`
    <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0 0 14px;">
      Recomendado: <b>se actualiza sola</b> cuando cambias una fecha y queda como un calendario aparte.
    </p>
    <button class="btn-primary" type="button" data-accion="openCalendarSubscriptionFromAgenda">Suscribirme al calendario</button>
    <div style="height:1px;background:var(--border);margin:20px 0 16px;"></div>
    <label class="modal-label">Exportar archivo .ics</label>
    <p class="settings-help" style="margin-top:0;">Una copia del momento: no se actualiza si cambias una fecha.</p>
    <p class="settings-help"><b>En iPhone</b> se suman a un calendario que ya existe.</p>
    <div class="settings-data-actions" style="margin-bottom:0;">
      <button type="button" data-accion="exportCalendarSnapshotFromAgenda">Exportar copia</button>
    </div>
    <div style="height:1px;background:var(--border);margin:20px 0 16px;"></div>`:
    `<p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0 0 14px;">
      Todavía no tienes fechas. Tráelas desde tu calendario.
    </p>`;
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Conecta GradeHub y tu calendario</div>
    ${opcionesSalida}
    <label class="modal-label">Importar archivo .ics</label>
    <p class="settings-help" style="margin-top:0;">Desde Apple, Google u Outlook. Revisas cada fecha antes de agregarla.</p>
    <div class="settings-data-actions" style="margin-bottom:0;">
      <button${tieneEventos?'':' class="btn-primary"'} type="button" data-accion="abrirImportarCalendario">Importar fechas</button>
    </div>
    ${fechasUCDisponible()?`<div style="height:1px;background:var(--border);margin:20px 0 16px;"></div>
    <label class="modal-label">Fechas de la UC</label>
    <p class="settings-help" style="margin-top:0;">Interrogaciones y exámenes que la UC publica para tu sección. Los revisas antes de agregarlos.</p>
    <div class="settings-data-actions" style="margin-bottom:0;">
      <button type="button" data-accion="traerFechasDeLaUC">Buscar mis fechas</button>
    </div>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button></div>`;
  openModal();
  track('calendar_options_opened');
}

function openCalendarSubscriptionFromAgenda(){
  track('calendar_subscription_from_agenda');
  closeModal();
  setTimeout(()=>openSettings('calendario'),220);
}

function exportCalendarSnapshotFromAgenda(){
  closeModal();
  exportarCalendario();
}

// Una evaluación suelta a Google Calendar, con un toque desde el teléfono.
//
// El .ics de acá arriba sirve para todos los calendarios, pero para meterlo a
// Google hay que entrar a calendar.google.com desde un computador e importar el
// archivo a mano — en el celular, que es donde está casi todo el mundo, la
// descarga no lleva a ninguna parte.
//
// Esto es la URL de plantilla de Google: abre el evento prellenado y el
// estudiante solo aprieta Guardar. Sin API, sin OAuth, sin backend y sin
// permisos nuevos: es un link. No sincroniza — si después cambias la fecha en
// GradeHub, el evento en Google se queda con la vieja.
function googleCalUrl(ramo,cat,nota=null){
  // Un control con fecha propia ("Control 3" dentro de "Controles") es su propio
  // evento, con su nombre y su fecha. Antes el botón solo existía para la fecha
  // del grupo: cada control había que pasarlo a mano (comentario de una
  // estudiante, 2026-11-17).
  const fecha=nota?nota.fecha:cat&&cat.fecha;
  if(!cat||!fecha)return '';
  const peso=nota?pesoEventoAgenda({ramo,cat,nota,fecha}):Number(cat.peso)||0;
  // Con hora, el evento va a esa hora y no de día completo, igual que en el
  // .ics (buildICS): hora local flotante, sin Z —Google la toma en la zona del
  // calendario de la persona—, una hora de duración por convención y cruce de
  // día si parte a las 23:xx. La hora es la del mismo evento: de la nota si la
  // fecha es de la nota, del grupo si es del grupo. Una hora que no sea HH:MM
  // cae al día completo, nunca a una URL rota.
  const hora=nota?nota.hora:cat.hora;
  const conHora=typeof hora==='string'&&HORA_RE.test(hora);
  const dates=conHora
    ?`${icsDateTime(fecha,hora)}/${icsDateTime(hora.startsWith('23')?icsDatePlus1(fecha):fecha,sumaUnaHora(hora))}`
    :`${icsDate(fecha)}/${icsDatePlus1(fecha)}`;
  const p=new URLSearchParams({
    action:'TEMPLATE',
    text:`${nota?nombreNotaCasilla(ramo,cat,nota):cat.nombre} — ${ramo.nombre}`,
    dates,
    // Mismo criterio que el .ics: si el peso de un control no se puede saber,
    // no se le pone el del grupo entero.
    details:(peso==null?`Parte de «${cat.nombre}», que vale ${pesoTexto(cat.peso||0)}% de ${ramo.nombre}.`:`Vale ${pesoTexto(peso)}% de ${ramo.nombre}.`)+' Agendado desde GradeHub.',
  });
  return 'https://calendar.google.com/calendar/render?'+p.toString();
}

function exportarCalendario(){
  const evs=agendaEvents();
  if(evs.length===0){showToast('Primero agrega fechas a tus evaluaciones',true);return;}
  try{
    const blob=new Blob([buildICS()],{type:'text/calendar;charset=utf-8'});
    if(!guardarArchivo(blob,'gradehub-evaluaciones.ics'))return;
    showToast(`${evs.length} ${evs.length===1?'evaluación exportada':'evaluaciones exportadas'}`);
    track('export_ics',{eventos:evs.length});
  }catch(err){
    showToast('No se pudo exportar el calendario',true);
  }
}
