// Va en herramientas.js, que se baja después de abrir la app (ver
// entradas-herramientas.js, con lo que se llama desde afuera).

let _repintarSettings=null;
// ¿Hay algo en Ajustes que se perdería al cerrar? Solo lo que va con «Guardar»
// (nombre, universidad, carrera, semestre); lo demás se guarda al tocarlo.
let _cambiosAjustes=null;
function ajustesSinGuardar(){
  const modal=document.getElementById('modal');
  return !!(_cambiosAjustes&&modal&&modal.classList.contains('open')&&document.querySelector('.settings-shell')&&_cambiosAjustes());
}
// Repinta Ajustes solo si está abierto de verdad. Sin la guarda, llamarla con el
// modal cerrado le escribiría encima a la siguiente ventana que se abra.
function renderSettingsSiAbierto(){
  const modal=document.getElementById('modal');
  if(!_repintarSettings||!modal||!modal.classList.contains('open'))return;
  if(!document.querySelector('.settings-shell'))return;
  _repintarSettings();
}
function openSettings(){
  const initialSection=arguments[0];
  // Quien abre una sección directo (la pestaña Perfil) puede pedir que la flecha
  // vuelva a su pantalla en vez de al índice de Ajustes: openSettings('calendario',{volverA:'Perfil'}).
  const volverA=arguments[1]&&typeof arguments[1].volverA==='string'?arguments[1].volverA:'';
  let accionCanvas=arguments[1]?.accionCanvas;
  const soloProfesor=esCuentaProfesor();
  const seccionesProfesor=['clave','perfil','apariencia','datos','sugerencias'];
  let settingsSem=S.careerSemestre;
  // TAV o verano: aparte del número, que no cambia en enero (Lucas, 2026-12-13).
  let settingsVerano=enVerano();
  let settingsCarrera=S.carrera,settingsCarreraNombre=S.carreraNombre||null,settingsCarreraFiltro='';
  let settingsName=S.userName;
  let settingsNameError='';
  // Apellido (2026-11-18): se corrige acá. Quien ya lo tiene no lo puede dejar
  // vacío; una cuenta antigua puede agregarlo o seguir sin él.
  let settingsApellido=S.userApellido||'',settingsApellidoError='';
  let settingsSearch='';
  // Se declara acá arriba: los render*Grid() se llaman antes de las definiciones
  // de función y con `let` más abajo caería en la zona muerta temporal (TDZ).
  let settingsTenant=S.tenant||'fen',settingsTenantFiltro='',settingsPais=paisDeTenant(settingsTenant),settingsAprueba=S.notaAprueba??null;
  const directSection=['perfil','profesor','academico','calendario','canvas','webcursos','avisos','apariencia','agentes','sugerencias','datos'].includes(initialSection)
    &&(!soloProfesor||seccionesProfesor.includes(initialSection))?initialSection:'';
  let activeSection=directSection||(window.matchMedia('(min-width:768px)').matches?'perfil':'');
  const icons={
    clave:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    username:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>',
    perfil:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.8-3.4 3.5-5.3 7.5-5.3s6.7 1.9 7.5 5.3"/></svg>',
    profesor:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h7"/></svg>',
    academico:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    calendario:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+PERFIL_ICONOS.calendario+'</svg>',
    canvas:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+ICONO_CANVAS+'</svg>',
    webcursos:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+PERFIL_ICONOS.ficha+'</svg>',
    apariencia:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    // El logo de Claude también en la web (Lucas, 2026-12-15): antes solo en la app.
    agentes:MARCAS_AGENTES.claude,
    sugerencias:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    avisos:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    datos:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7"/></svg>',
    arrow:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>'
  };
  // Las cuentas de Google no tienen contraseña: ni la prometen ni la encuentran al buscar.
  const conClave=typeof cuentaConClave==='function'&&cuentaConClave(currentUser);
  // El username existe solo donde existe Amigos (la app) y una vez elegido. Se
  // cambia en la misma hoja que abre Perfil, con el plazo dicho antes de escribir.
  const miUsername=typeof amigosVisible==='function'&&amigosVisible()&&amigosEstadoCache&&amigosEstadoCache.username||'';
  const sections=[
    ['Tu cuenta','perfil','Nombre y correo','Cómo te llamas y con qué correo entras','perfil cambiar nombre apellido correo email'],
    ...(miUsername?[['Tu cuenta','username','Username','@'+esc(miUsername),'nombre de usuario arroba amigos cambiar']]:[]),
    ...(conClave?[['Tu cuenta','clave','Cambiar contraseña','Verifica tu contraseña actual','clave password seguridad']]:[]),
    ['Tu cuenta','agentes','Agentes conectados','Conectar o desconectar un agente','chatgpt claude gemini inteligencia artificial url revocar permisos'],
    ['Tu cuenta','datos','Datos y cuenta','Respaldos, reinicio y eliminación','cerrar sesion otros dispositivos sesiones exportar importar copia respaldo borrar eliminar cuenta reiniciar dispositivo privacidad terminos profesor compartir notas dejar de compartir pauta ponderaciones programa anonimo consenso bloquear bloqueados desbloquear denunciar'],
    ['Tu cuenta','profesor','Ofrecer clases o material','Publica en Apoyo: clases, material o tu app','profesor particular clases particulares apoyo material app plataforma ofrecer anuncio tutor postular enseñar dar clases hacer clases'],
    ['Tu semestre','academico','Información académica','Universidad, carrera y semestre','cambiar carrera universidad agregar semestre anterior historial ramos malla cursos obligatorios'],
    ['Tu semestre','calendario','Calendario','Importar fechas o suscribirte','apple google outlook importar archivo ics fechas copiar url suscripcion'],
    ...(canvasSeccionDisponible()?[['Tu semestre','canvas','Canvas',canvasDisponible()?'Ramos, fechas y notas de Canvas UC':'Fechas de '+canvasIcsTenant().nombre,'canvas uc fen token ramos tareas fechas notas programa pesos calendario']]:[]),
    ...(typeof moodleNotasDisponible==='function'&&moodleNotasDisponible()?[['Tu semestre','webcursos',portalNotasTenant().nombre,'Trae tus notas publicadas','webcursos moodle uai notas calificaciones importar']]:[]),
    ['La app','apariencia','Apariencia','Modo, acento y fondo','tema claro oscuro sistema color cambiar fondo'],
    // Lucas, 2026-11-22: los avisos de Amigos salen de su Privacidad y se juntan
    // acá con los de evaluaciones. En la web dice que llegan en la app.
    ...(avisosSeccionVisible()?[['La app','avisos','Avisos','Amigos, grupos y evaluaciones','notificaciones avisos push alertas amigos grupos salas solicitudes invitaciones evaluaciones pruebas recordatorio semana domingo']]:[]),
    ['La app','sugerencias','Sugerencias y comentarios','Cuéntanos qué mejorar','ayuda problema reportar falla comentario enviar contactar soporte denunciar abuso']
  ].filter(([,id])=>!soloProfesor||seccionesProfesor.includes(id));

  function guardarBtn(){return '<button class="btn-primary settings-save" id="s-save-btn" data-accion="saveSettings">Guardar</button>';}
  // "Soy profesor particular" es una POSTULACIÓN, no un interruptor: apretarlo
  // no enciende nada hasta que alguien del equipo la revise. Por eso el panel
  // muestra siempre en qué va, y no deja a nadie esperando sin saber.
  function panelProfesor(){
    if(typeof perfilProfesorConocido!=='function')
      return '<p class="settings-help settings-help-top">Las clases particulares todavía no están disponibles.</p>';
    if(!currentUser)
      return '<p class="settings-help settings-help-top">Inicia sesión para ofrecer clases.</p>';
    const perfil=perfilProfesorConocido();
    if(perfil===undefined)
      return '<p class="settings-help settings-help-top">Revisando tu acceso…</p>';
    // null es "no se pudo preguntar", no "no tiene ficha": pasa mientras el SQL
    // del marketplace no esté aplicado. Decir "postula" ahí sería ofrecer un
    // botón que no puede funcionar.
    if(perfil===null)
      return '<p class="settings-help settings-help-top">Las clases particulares todavía no están disponibles. Vuelve a mirar más adelante.</p>';
    if(!perfil)return `
      <p class="settings-help settings-help-top">Si haces clases particulares, publica tus avisos acá. Tus notas no se muestran ni se usan en tu anuncio.</p>
      <div class="settings-data-actions" style="margin-bottom:0;">
        <button type="button" class="btn-primary" data-accion="postularComoProfesor">Soy profesor particular</button>
      </div>
      <p class="settings-help">Revisamos cada postulación antes de que puedas publicar.</p>`;
    const estados={
      pendiente:['Tu postulación está en revisión.','Te avisamos cuando la revisemos.'],
      aprobado:['Estás aprobado como profesor particular.','Prepara tus anuncios en la pestaña <b>Clases</b>.'],
      rechazado:['Tu postulación no fue aprobada.','Puedes escribirnos desde Sugerencias y comentarios para revisar el motivo.'],
      suspendido:['Tu acceso de profesor está suspendido.','Tus notas y tu semestre siguen igual. Escríbenos si crees que es un error.'],
    };
    const [titulo,detalle]=estados[perfil.estado]||['Tu perfil necesita revisión.',''];
    return `
      <p class="settings-help settings-help-top"><b>${esc(perfil.nombre_publico||'')}</b></p>
      <p class="settings-help" style="margin-top:0;"><b>${titulo}</b><br>${detalle}</p>`;
  }
  function panel(section){
    if(section==='profesor')return panelProfesor();
    if(section==='perfil')return `
      <label class="modal-label" for="s-name">Nombre para mostrar</label>
      <div class="settings-name-field">
        <div class="modal-input"><input type="text" id="s-name" value="${esc(settingsName)}" maxlength="30" autocomplete="off" aria-describedby="s-name-hint s-name-error"/></div>
        <p id="s-name-error" role="alert" ${settingsNameError?'':'hidden'} style="margin:7px 0 0;font-size:0.75rem;line-height:1.4;color:var(--red);">${esc(settingsNameError)}</p>
        <p class="settings-name-hint" id="s-name-hint">${soloProfesor?'Es el nombre que ves en tu cuenta.':miUsername?'Aparece en tu Inicio y en Amigos.':'Aparece en el saludo de inicio.'}</p>
      </div>
      <label class="modal-label" for="s-apellido">Apellido</label>
      <div class="settings-name-field">
        <div class="modal-input"><input type="text" id="s-apellido" value="${esc(settingsApellido)}" maxlength="60" autocomplete="family-name" autocapitalize="words" aria-describedby="s-apellido-hint s-apellido-error"/></div>
        <p id="s-apellido-error" role="alert" ${settingsApellidoError?'':'hidden'} style="margin:7px 0 0;font-size:0.75rem;line-height:1.4;color:var(--red);">${esc(settingsApellidoError)}</p>
        <p class="settings-name-hint" id="s-apellido-hint">${soloProfesor?'No se muestra a los estudiantes.':miUsername?(amigosEstadoCache.muestra_apellido===false?'En Amigos lo ven solo tus amigos. Lo cambias en Perfil › Privacidad.':'En Amigos lo ven, junto a tu nombre, las personas de tu universidad.'):'Solo se ve si usas Amigos, y solo en tu universidad.'}</p>
      </div>
      ${guardarBtn()}
      ${currentUser?`<div class="settings-account-access">
        <label class="modal-label" for="s-account-email">Correo de acceso</label>
        <div class="modal-input"><input type="email" id="s-account-email" value="${esc(currentUser.email||'')}" maxlength="254" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" aria-describedby="s-account-email-help s-account-email-status"/></div>
        <p class="settings-help" id="s-account-email-help" style="margin:7px 0 10px;">${esc(ayudaCorreoCuenta(currentUser))}</p>
        <p id="s-account-email-status" role="alert" aria-live="polite"${textoCorreoPendiente(currentUser)?'':' hidden'} style="margin:0 0 10px;font-size:0.75rem;line-height:1.4;color:var(--fg2);">${esc(textoCorreoPendiente(currentUser))}</p>
        <button type="button" class="settings-reset-btn" id="s-account-email-save" data-accion="cambiarCorreoCuenta">Cambiar correo</button>
      </div>`:''}`;
    if(section==='academico')return `
      <div class="opciones-caja" id="s-pais" hidden></div>
      <label class="modal-label" for="s-tenant-buscar">Universidad</label>
      <div class="universidad-busqueda">
        <input type="search" class="universidad-buscar" id="s-tenant-buscar" aria-label="Buscar universidad" aria-controls="s-tenant-grid" placeholder="Nombre o sigla de tu universidad" value="${esc(settingsTenantFiltro)}" maxlength="100" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"/>
        <p class="universidad-busqueda-estado" id="s-tenant-estado" role="status"></p>
      </div>
      <div id="s-tenant-grid" class="s-tenant-grid"></div>
      <div class="opciones-caja" id="s-aprueba" hidden></div>
      <p class="settings-help">Cambia tu catálogo disponible. Tus ramos y notas no se tocan.</p>
      <label class="modal-label" for="s-carrera-buscar">Carrera</label>
      <div class="modal-input" style="margin-bottom:10px;"><input type="text" id="s-carrera-buscar" placeholder="Busca tu carrera" autocomplete="off" spellcheck="false" data-al-escribir="filtrarCarrerasAjustes" data-args="[&quot;$valor&quot;]"/></div>
      <div id="s-carrera-grid" class="settings-carrera-grid"></div>
      <label class="modal-label">Semestre de carrera</label>
      <div class="sem-grid" id="s-sem-grid"></div>
      ${!soloProfesor&&(settingsVerano||temporadaVerano())?`<label class="sp-semestre ajustes-verano"><input type="checkbox" id="s-verano"${settingsVerano?' checked':''} data-al-cambiar="marcarVeranoAjustes" data-args="[&quot;$marcado&quot;]"><span>Estoy ${esc(enPeriodoVerano(nombreVerano(settingsTenant)))}<small>${esc(textoVeranoAjustes(nombreVerano(settingsTenant)+' '+(anioVeranoActual()||finDeVerano().slice(0,4))))} El 1 de marzo vuelves solo al semestre.</small></span></label>`:''}
      ${guardarBtn()}
      <!-- Aparte y al final: no se guarda con el botón de arriba, abre otra hoja.
           Entre Carrera y Semestre partía en dos lo que ese botón guarda, y el
           botón quedaba pegado al título siguiente (iPhone, 2026-10-06). -->
      <div style="height:1px;background:var(--border);margin:22px 0 16px;"></div>
      <div class="settings-data-actions">
        <button type="button" id="s-malla">Ramos de mi malla</button>
      </div>
      <label class="modal-label">Semestres que ya cursaste</label>
      <p class="settings-help" style="margin-top:0;">Agrega los que cursaste antes de usar GradeHub, con la nota final de cada ramo.</p>
      <div class="settings-data-actions" style="margin-bottom:0;">
        <button type="button" data-accion="abrirSemestreAnteriorDesdeAjustes">Agregar un semestre anterior</button>
      </div>`;
    // Canvas en su propia sección, con su ícono (Lucas, 2026-11-17): antes
    // estaba dentro de Calendario, pero trae ramos, fechas, notas y programa.
    if(section==='canvas')return canvasDisponible()?`
      <p class="settings-help settings-help-top">Nada se agrega sin que lo revises antes.</p>
      <div id="s-canvas"><p class="settings-help">Revisando…</p></div>`
      :canvasIcsDisponible()?'<div id="s-canvas-ics"></div>':'<p class="settings-help settings-help-top">Canvas está disponible para '+new Intl.ListFormat('es',{type:'conjunction'}).format(Object.values(CANVAS_ICS_POR_TENANT).map(c=>c.universidad))+'.</p>';
    if(section==='webcursos')return '<div id="s-moodle"><p class="settings-help">Revisando…</p></div>';
    if(section==='calendario')return `
      <p class="settings-help settings-help-top">Tus evaluaciones y tomas de ramos en Google, Apple u Outlook. Se agrega una vez y se actualiza solo cada pocas horas, también el próximo semestre.</p>
      ${currentUser?`
      <label class="modal-label">Tu URL de suscripción</label>
      <div class="modal-input"><input type="text" id="s-cal-url" readonly value="Generando…" data-accion="seleccionarTexto" data-args="[&quot;$this&quot;]"/></div>
      <div class="settings-data-actions"><button type="button" id="s-cal-ver" aria-controls="s-cal-url" data-accion="alternarFeedVisible" disabled>Mostrar URL</button></div>
      <div class="settings-data-actions">
        <button type="button" data-accion="abrirFeedEnGoogle">Agregar a Google Calendar</button>
        ${feedAppleDisponible()?'<button type="button" data-accion="abrirFeedEnApple">Agregar a Calendario de Apple</button>':''}
        <button type="button" data-accion="copiarFeedCalendario">Copiar URL</button>
        <button type="button" data-accion="revocarFeedCalendario">Generar una nueva</button>
      </div>
      <p class="settings-help">Para Outlook u otro calendario, copia la URL y agrégala como calendario <b>desde URL</b> (en Google, desde el computador: <b>Otros calendarios · + · Desde URL</b>).</p>
      <p class="settings-help">Quien tenga esta URL ve tus evaluaciones y fechas. <b>Tus notas no salen nunca.</b> Si se filtra, genera una nueva.</p>`
      :`<p class="settings-help">Inicia sesión para suscribirte.</p>`}
      <div style="height:1px;background:var(--border);margin:22px 0 16px;"></div>
      <label class="modal-label">Traer fechas desde un calendario</label>
      <p class="settings-help" style="margin-top:0;">Sube un archivo <b>.ics</b> de tu calendario. Revisas cada fecha antes de agregarla.</p>
      <div class="settings-data-actions" style="margin-bottom:0;">
        <button type="button" data-accion="abrirImportarCalendario">Importar archivo .ics</button>
        ${fechasUCDisponible()?'<button type="button" data-accion="traerFechasDeLaUC">Buscar mis fechas en la UC</button>':''}
      </div>`;
    if(section==='avisos'&&!avisosSeccionDisponible())return avisosEnLaWebHTML();
    if(section==='avisos')return `
      ${avisosAmigosEnAjustes()?`<label class="amigos-ajuste" for="amigos-avisos"><span><b>Amigos y grupos</b><small>Solicitudes, invitaciones a grupos y salas nuevas. Nunca tus notas.</small></span>
        <input id="amigos-avisos" type="checkbox" role="switch"${avisosAmigosActivos()?' checked':''}></label>`:''}
      ${avisosPruebasDisponibles()?`${avisosAmigosEnAjustes()?'<div style="height:1px;background:var(--border);margin:22px 0 16px;"></div>':''}
      <label class="amigos-ajuste" for="s-avisos-pruebas"><span><b>Avisos antes de tus evaluaciones</b><small id="s-avisos-detalle">${enAppIOS()?'La noche anterior y, si anotaste la hora, 15 minutos antes, para caminar a la sala, con una cuenta regresiva en la pantalla de bloqueo. Al terminar, te preguntamos cómo te fue. Las tareas y entregas, la noche anterior y 3 horas antes. Solo en este iPhone.'
        :'La noche anterior y, si anotaste la hora, 15 minutos antes, para caminar a la sala. Al terminar, te preguntamos cómo te fue. Las tareas y entregas, la noche anterior y 3 horas antes. Solo en este teléfono.'}</small></span>
        <input id="s-avisos-pruebas" type="checkbox" role="switch"${avisosPruebasActivos()?' checked':''} data-al-cambiar="alternarAvisosPruebas"></label>
      <p class="settings-help" id="s-avisos-estado" role="status" aria-live="polite"></p>
      <div style="height:1px;background:var(--border);margin:22px 0 16px;"></div>
      <label class="amigos-ajuste" for="s-aviso-semana"><span><b>Tu semana, los domingos</b><small>A las 19:00, las evaluaciones que vienen de lunes a domingo. Si no tienes, no llega nada. Solo en este ${enAppIOS()?'iPhone':'teléfono'}.</small></span>
        <input id="s-aviso-semana" type="checkbox" role="switch"${avisoSemanaActivo()?' checked':''} data-al-cambiar="alternarAvisoSemana"></label>
      <p class="settings-help" id="s-semana-estado" role="status" aria-live="polite"></p>`:''}`;
    if(section==='apariencia')return `
      <p class="settings-help settings-help-top">Se guarda al elegir.</p>
      <div class="modo-grid" id="s-modo-grid" role="radiogroup" aria-label="Claro u oscuro"></div>
      <label class="modal-label accent-picker-label">Color de acento</label>
      <div class="accent-grid" id="s-acento-grid" role="radiogroup" aria-label="Color de acento"></div>
      <label class="modal-label accent-picker-label">Fondo</label>
      <div class="fondo-grid" id="s-fondo-grid" role="radiogroup" aria-label="Fondo de la app"></div>`;
    // Elegir el agente, crear el enlace y pegarlo: agentes-conexion.js.
    if(section==='agentes')return htmlSeccionAgentes();
    if(section==='sugerencias'){
      const contacto=`<p class="feedback-contact">¿Prefieres escribirnos por correo? <a id="feedback-contact" href="${esc(correoSugerenciaHref())}" data-accion="actualizarCorreoSugerencia">gradehub.app@gmail.com</a></p>`;
      return currentUser?`
      <p class="settings-help settings-help-top">¿Algo no se entiende, está fallando o podría ser mejor? Lo leemos nosotros.</p>
      ${typeof entradaEncuestaHTML==='function'?entradaEncuestaHTML():''}
      <label class="modal-label" for="s-feedback-type">Tipo de comentario</label>
      <select class="feedback-select" id="s-feedback-type" data-al-cambiar="actualizarCorreoSugerencia">
        <option value="sugerencia">Tengo una sugerencia</option>
        <option value="problema">Encontré un problema</option>
        <option value="otro">Otro comentario</option>
      </select>
      <label class="modal-label" for="s-feedback-message">Cuéntanos</label>
      <textarea class="feedback-message" id="s-feedback-message" maxlength="2000" rows="7" placeholder="Escribe acá lo que te gustaría cambiar…" aria-describedby="s-feedback-help s-feedback-count" data-al-escribir="alEscribirSugerencia"></textarea>
      <div class="feedback-meta"><span class="feedback-help pending" id="s-feedback-help" aria-live="polite">Mínimo 3 caracteres · queda asociado a tu cuenta.</span><span id="s-feedback-count">0 / 2000</span></div>
      <button class="btn-primary feedback-send" id="s-feedback-send" type="button" data-accion="enviarSugerencia">Enviar comentario</button>
      ${contacto}`
      :`<div class="feedback-empty"><b>Necesitas iniciar sesión</b><p>Así evitamos spam y podemos entender a qué cuenta corresponde el comentario.</p></div>${contacto}`;
    }
    return `
      <p class="settings-help settings-help-top">${currentUser?`${soloProfesor?'Tus datos':'Tus ramos y notas'} ya se guardan en tu cuenta. Exporta una copia si la quieres aparte.`:'Guarda una copia antes de cambiar de dispositivo.'}</p>
      <div class="settings-data-actions">
        <button type="button" data-accion="exportarDatos">Exportar mis datos</button>
        <button type="button" data-accion="abrirImportar">Importar datos</button>
      </div>
      ${!soloProfesor?`<div class="settings-pautas">
        <label class="toggle-row" for="s-compartir-pautas">
          <span class="toggle-label">Compartir mis ponderaciones en forma anónima</span>
          <span class="toggle"><input id="s-compartir-pautas" type="checkbox" role="switch" ${S.aportarPautasAutomaticamente===false?'':'checked'} data-al-cambiar="cambiarCompartirPautas" data-args="[&quot;$marcado&quot;]" aria-describedby="s-pautas-ayuda"/><span class="toggle-slider"></span></span>
        </label>
        <p class="settings-help" id="s-pautas-ayuda">Se comparten los nombres y porcentajes de las evaluaciones, nunca tus notas. Si lo apagas, lo que ya aportaste sigue en el consenso anónimo.</p>
      </div>`:''}
      ${!soloProfesor&&typeof cambiarAnunciosConNotas==='function'&&(typeof recomendacionesEnInicio!=='function'||recomendacionesEnInicio())?`<div class="settings-pautas">
        <label class="toggle-row" for="s-anuncios-notas">
          <span class="toggle-label">Usar mis notas para elegir anuncios</span>
          <span class="toggle"><input id="s-anuncios-notas" type="checkbox" role="switch" ${S.anunciosConNotas===false?'':'checked'} data-al-cambiar="cambiarAnunciosConNotas" data-args="[&quot;$marcado&quot;]" aria-describedby="s-anuncios-notas-ayuda"/><span class="toggle-slider"></span></span>
        </label>
        <p class="settings-help" id="s-anuncios-notas-ayuda">Las clases particulares recomendadas en Inicio se eligen en este dispositivo según tus ramos y notas; tus notas no se envían para eso. Si lo apagas, no salen en Inicio y puedes seguir buscando en Apoyo.</p>
      </div>`:''}
      ${typeof enAppNativa==='function'&&enAppNativa()&&typeof cambiarAnaliticaApp==='function'?`<div class="settings-pautas">
        <label class="toggle-row" for="s-analitica">
          <span class="toggle-label">Estadísticas de uso</span>
          <span class="toggle"><input id="s-analitica" type="checkbox" role="switch" ${analiticaApagadaEnEsteTelefono()?'':'checked'} data-al-cambiar="cambiarAnaliticaApp" data-args="[&quot;$marcado&quot;]" aria-describedby="s-analitica-ayuda"/><span class="toggle-slider"></span></span>
        </label>
        <p class="settings-help" id="s-analitica-ayuda">Nos dicen qué partes de la app se usan, nunca tus notas, ramos ni tu nombre. Si las apagas, este dispositivo deja de enviarlas.</p>
      </div>`:''}
      ${currentUser&&!soloProfesor?`<div class="settings-compartidos">
        <label class="modal-label">Compartido con profesores</label>
        <p class="settings-help" style="margin-top:0;">Los profesores a los que les aceptaste el link ven tus notas de los ramos que elegiste.</p>
        <div id="s-compartidos" aria-live="polite">${typeof esqueletoHTML==='function'?esqueletoHTML('Cargando con quién compartes','<span class="esq esq-barra corta"></span>','settings-esqueleto'):'<p class="settings-help">Cargando…</p>'}</div>
      </div>
      <div class="settings-compartidos settings-bloqueos">
        <div class="modal-label" role="heading" aria-level="3">Profesores bloqueados</div>
        <p class="settings-help" style="margin-top:0;">No ves sus clases, perfiles ni anuncios. Para denunciar algo, toca «Denunciar o bloquear» en el anuncio o el perfil, o escríbenos a gradehub.app@gmail.com.</p>
        <div id="s-bloqueos" aria-live="polite">${typeof esqueletoHTML==='function'?esqueletoHTML('Cargando profesores bloqueados','<span class="esq esq-barra corta"></span>','settings-esqueleto'):'<p class="settings-help">Cargando…</p>'}</div>
      </div>`:''}
      ${currentUser?`<div class="settings-pautas" style="margin-bottom:22px;">
        <div class="modal-label" role="heading" aria-level="3">Tus sesiones</div>
        <p class="settings-help" style="margin-top:0;">«Cerrar sesión» te saca solo de este dispositivo. Si dejaste tu cuenta abierta en otro, ciérrala desde acá.</p>
        <div class="settings-data-actions" style="margin-bottom:0;"><button type="button" data-accion="confirmarCerrarOtrasSesiones">Cerrar sesión en otros dispositivos</button></div>
      </div>`:''}
      ${currentUser?`<div class="settings-danger-zone">
        <div class="settings-danger-label">Zona sensible</div>
        <button type="button" class="settings-danger-btn" data-accion="confirmarEliminarCuenta">Eliminar mi cuenta</button>
        <p>${soloProfesor?'Borra tu cuenta y sus datos, en este dispositivo y en la nube.':'Borra tu cuenta y todas tus notas, en este dispositivo y en la nube.'} No se puede deshacer.</p>
      </div>`:''}
      ${currentUser?`<div class="settings-reset-zone"><button type="button" class="settings-reset-btn" data-accion="confirmResetApp">Borrar datos de este dispositivo</button><p>Borra los datos de este dispositivo y cierra sesión. ${soloProfesor?'Tus datos':'Tus notas'} en la nube se conservan.</p></div>`:`<div class="settings-danger-zone settings-reset-danger-zone"><div class="settings-danger-label">Zona sensible</div><button type="button" class="settings-danger-btn" data-accion="confirmResetApp">Borrar datos de este dispositivo</button><p>Borra todos tus datos de este dispositivo. No se puede deshacer.</p></div>`}
      <p class="settings-privacy"><a href="/terminos.html" target="_blank" rel="noopener">Términos de uso</a> · <a href="/privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></p>`;
  }
  function renderSettingsNav(){
    // Buscar no vuelve a pintar el panel: hacerlo borraría un correo o comentario
    // que el estudiante esté escribiendo. El índice incluye las opciones internas.
    const tokens=normName(settingsSearch).split(/\s+/).filter(t=>t&&!['mi','mis','el','la','los','las','de','del','un','una','y','en'].includes(t));
    const results=sections.filter(section=>tokens.every(t=>normName(section.join(' ')).includes(t)));
    const nav=document.getElementById('settings-nav-list');
    // Cada grupo va en su propia caja: en la app es la tarjeta agrupada de iOS;
    // en la web la caja no se ve (display:contents).
    const grupos=[];results.forEach(x=>{const g=grupos[grupos.length-1];if(g&&g[0]===x[0])g[1].push(x);else grupos.push([x[0],[x]]);});
    nav.innerHTML=grupos.map(([group,filas])=>`<div class="settings-nav-group">${group}</div><div class="settings-nav-card">${filas.map(([,id,title,detail])=>`<button type="button" class="settings-nav-item${id===activeSection?' active':''}" data-settings-section="${id}"${id===activeSection?' aria-current="page"':''}><span class="settings-nav-icon" aria-hidden="true">${icons[id]}</span><span><b>${title}</b><small>${detail}</small></span>${id==='agentes'?`<span class="agent-brand-peek" aria-hidden="true">${MARCAS_AGENTES.chatgpt}</span>`:''}<span class="settings-nav-chevron" aria-hidden="true">›</span></button>`).join('')}</div>`).join('')||`<p class="settings-search-empty">No encontramos esa opción. Prueba con ${soloProfesor?'«correo», «fondo» o «cuenta»':'«carrera», «correo» o «fondo»'}.</p>`;
    document.getElementById('settings-search-status').textContent=settingsSearch.trim()?`${results.length} ${results.length===1?'sección encontrada':'secciones encontradas'}`:'';
    document.querySelectorAll('[data-settings-section]').forEach(b=>b.onclick=()=>{
      if(b.dataset.settingsSection==='clave'){abrirCambioClaveCuenta();return;}
      if(b.dataset.settingsSection==='username'){abrirCambiarUsername();return;}
      activeSection=b.dataset.settingsSection;renderSettings();
      entrarDesde(document.querySelector('.settings-shell'),'push');
      if(activeSection!=='perfil')document.getElementById('settings-detail-title').focus();
    });
  }
  function renderSettings(){
    const current=sections.find(x=>x[1]===activeSection);
    // Entrando desde Perfil (o Inicio) a una sola sección, en computador se ve
    // como una página entera de esa pestaña: sin el índice de Ajustes al lado y
    // con «‹ Perfil» a la vista. Antes abría una ventana angosta con todo
    // Ajustes adentro y, al moverse por el índice, volver dejaba a la persona
    // dentro de Ajustes en vez de en Perfil (Lucas, 2026-12-16).
    const directo=!!(volverA&&activeSection&&activeSection===directSection);
    document.getElementById('modal-content').innerHTML=`
      <div class="settings-modal-head${activeSection?' settings-mobile-hidden':''}${directo?' settings-directo':''}">
        <div id="modal-titulo" class="modal-title settings-modal-title">Ajustes</div>
        <button type="button" class="settings-cerrar" data-accion="pedirCerrarModal">Cerrar</button>
      </div>
      <div class="settings-shell${activeSection?' settings-detail-open':''}${directo?' settings-directo':''}">
        <nav class="settings-nav" aria-label="Secciones de Ajustes">
          <label class="settings-search-label" for="settings-search">Buscar en Ajustes</label>
          <input type="search" class="settings-search" id="settings-search" value="${esc(settingsSearch)}" placeholder="Buscar en Ajustes" autocomplete="off" aria-controls="settings-nav-list"/>
          <span class="settings-search-status" id="settings-search-status" role="status"></span>
          <div id="settings-nav-list"></div>
        </nav>
        <section class="settings-detail" ${activeSection?'':'aria-hidden="true"'}>
          ${activeSection?`<div class="settings-detail-heading"><button type="button" class="settings-back" aria-label="Volver a ${volverA&&activeSection===directSection?esc(volverA):'Ajustes'}">${icons.arrow}<span>${volverA&&activeSection===directSection?esc(volverA):'Ajustes'}</span></button><div><h2 id="settings-detail-title" tabindex="-1">${current[2]}</h2><p>${current[3]}</p></div></div><div class="settings-detail-body">${panel(activeSection)}</div>`:''}
        </section>
      </div>`;
    renderSettingsNav();
    const search=document.getElementById('settings-search');
    search.oninput=()=>{settingsSearch=search.value;renderSettingsNav();};
    const back=document.querySelector('.settings-back');if(back)back.onclick=()=>{
      if(activeSection==='canvas'&&volverEnCanvas())return;
      // Si se entró desde afuera a esta misma sección, volver es cerrar.
      if(volverA&&activeSection===directSection){pedirCerrarModal();return;}
      const previous=activeSection;activeSection='';renderSettings();
      entrarDesde(document.querySelector('.settings-shell'),'pop');
      const option=document.querySelector(`[data-settings-section="${previous}"]`);
      (option||document.getElementById('settings-search')).focus();
    };
    etiquetarCamposDelModal(document.getElementById('modal-content'));
    if(activeSection==='academico'){
      renderSettingsSemGrid();renderSettingsTenantGrid();renderSettingsCarreraGrid();
      const buscar=document.getElementById('s-tenant-buscar');
      buscar.oninput=()=>{
        settingsTenantFiltro=buscar.value;
        renderSettingsTenantGrid();
        document.getElementById('s-tenant-grid').scrollTop=0;
      };
      const malla=document.getElementById('s-malla');
      if(malla)malla.onclick=()=>{
        if(hayCambios()){
          showToast('Guarda tus cambios en Ajustes antes de ver tu malla.');return;
        }
        openMallaModal();
      };
    }
    if(activeSection==='apariencia'){renderModoGrid();renderAcentoGrid();renderFondoGrid();}
    if(activeSection==='calendario'&&currentUser)pintarFeedCalendario();
    if(activeSection==='canvas'&&canvasDisponible()){
      pintarCanvasAjustes({accion:accionCanvas});
      accionCanvas=null;
    }
    if(activeSection==='canvas'&&canvasIcsDisponible())pintarCanvasIcsAjustes();
    if(activeSection==='webcursos')pintarMoodleAjustes();
    if(activeSection==='datos'&&currentUser&&typeof pintarCompartidosProfesor==='function')pintarCompartidosProfesor();
    if(activeSection==='datos'&&currentUser&&typeof pintarBloqueosAjustes==='function')pintarBloqueosAjustes();
    // Al SALIR de la pantalla la URL se olvida: es una llave y no tiene por qué
    // seguir viva en memoria mientras alguien anda en Apariencia.
    if(activeSection!=='agentes')olvidarUrlAgente();
    if(activeSection==='agentes'&&currentUser)abrirSeccionAgentes();
    if(activeSection==='perfil'){
      const inp=document.getElementById('s-name');
      if(inp){
        inp.addEventListener('input',()=>{settingsName=inp.value;if(settingsNameError){settingsNameError='';limpiarErrorCampo('s-name','s-name-error');}checkSave();});
        inp.addEventListener('keydown',e=>{if(e.key==='Enter')window.saveSettings();});
        // En el teléfono abría el teclado con el nombre seleccionado: una letra
        // lo borraba, y muchas veces se entra solo a mirar el correo.
        if(punteroDeMouse())enfocarEnHoja(inp,()=>inp.select());
      }
      const ape=document.getElementById('s-apellido');
      if(ape){
        ape.addEventListener('input',()=>{settingsApellido=ape.value;if(settingsApellidoError){settingsApellidoError='';limpiarErrorCampo('s-apellido','s-apellido-error');}checkSave();});
        ape.addEventListener('keydown',e=>{if(e.key==='Enter')window.saveSettings();});
      }
    }
  }
  renderSettings();
  // Ajustes se dibuja dentro de un cierre, así que desde fuera no hay cómo
  // repintarlo. Esta referencia es la puerta: la usa la postulación de profesor
  // para que al volver del modal la sección muestre "en revisión" y no siga
  // ofreciendo postular.
  _repintarSettings=renderSettings;
  _cambiosAjustes=hayCambios;
  openModal();

  function hayCambios(){
    return settingsTenant!==S.tenant||(settingsAprueba??apruebaDePartida(settingsTenant))!==(S.notaAprueba??apruebaDePartida(S.tenant))||settingsCarrera!==S.carrera||settingsSem!==S.careerSemestre||settingsVerano!==enVerano()
      ||settingsCarreraNombre!==(S.carreraNombre||null)||settingsName!==S.userName||settingsApellido!==(S.userApellido||'');
  }
  function checkSave(){
    const btn=document.getElementById('s-save-btn');
    // El nombre se valida al guardar para poder explicar qué falta. Dejar el
    // botón apagado convertía Enter y el toque en una acción que no respondía.
    if(btn){btn.disabled=false;btn.removeAttribute('aria-disabled');}
  }
  function renderModoGrid(){
    const g=document.getElementById('s-modo-grid');if(!g)return;g.innerHTML='';
    // 'sistema' primero: es el default y lo que la mayoría quiere.
    [['sistema','Sistema','Como tu dispositivo'],['claro','Claro',''],['oscuro','Oscuro','']]
      .forEach(([val,nom,sub])=>{
        const b=document.createElement('button');
        b.type='button';
        b.className='modo-opt'+(modoColor()===val?' sel':'');
        b.setAttribute('role','radio');b.setAttribute('aria-checked',modoColor()===val?'true':'false');
        b.innerHTML=`<span class="modo-opt-name">${esc(nom)}</span>${sub?`<span class="modo-opt-sub">${esc(sub)}</span>`:''}`;
        b.onclick=()=>cambiarModoConBarrido(val,b);
        g.appendChild(b);
      });
  }
  window.renderModoGrid=renderModoGrid;
  function renderAcentoGrid(){
    const g=document.getElementById('s-acento-grid');if(!g)return;g.innerHTML='';
    Object.entries(ACENTOS).forEach(([key,cfg])=>{
      const b=document.createElement('button');
      b.type='button';b.className='accent-opt'+(S.acento===key?' sel':'');
      b.setAttribute('role','radio');b.setAttribute('aria-checked',S.acento===key?'true':'false');
      b.setAttribute('aria-label',cfg.nombre);
      b.innerHTML=`<span class="accent-swatch" style="--swatch-light:${esc(cfg.primary)};--swatch-dark:${esc(cfg.darkPrimary)}"></span><span>${esc(cfg.nombre)}</span>`;
      b.onclick=()=>setAcento(key);g.appendChild(b);
    });
  }
  window.renderAcentoGrid=renderAcentoGrid;
  function renderFondoGrid(){
    const g=document.getElementById('s-fondo-grid');if(!g)return;g.innerHTML='';
    Object.entries(FONDOS).forEach(([key,cfg])=>{
      const b=document.createElement('button');
      b.type='button';b.className='fondo-opt'+(S.fondo===key?' sel':'');
      b.setAttribute('role','radio');b.setAttribute('aria-checked',S.fondo===key?'true':'false');
      b.setAttribute('aria-label',cfg.nombre);
      b.innerHTML=`<span class="fondo-swatch" style="--swatch-light:${esc(cfg.claro.bg)};--swatch-dark:${esc(cfg.oscuro.bg)}"></span><span>${esc(cfg.nombre)}</span>`;
      b.onclick=()=>setFondo(key);g.appendChild(b);
    });
  }
  window.renderFondoGrid=renderFondoGrid;
  window.marcarVeranoAjustes=v=>{settingsVerano=!!v;};
  function renderSettingsSemGrid(){
    const g=document.getElementById('s-sem-grid');if(!g)return;g.innerHTML='';
    const total=semestresDeCarrera(settingsTenant,settingsCarrera);
    if(settingsSem>total)settingsSem=total;
    repintarAlCargarMallas(settingsTenant,renderSettingsSemGrid,settingsCarrera);
    for(let i=1;i<=total;i++){
      const b=document.createElement('button');b.className='sem-btn'+(i===settingsSem?' sel':'');
      b.textContent=i+'°';b.onclick=()=>{settingsSem=i;renderSettingsSemGrid();};g.appendChild(b);
    }
  }
  // Elegir universidad recarga las carreras y se persiste al tocar Guardar.
  function renderSettingsTenantGrid(enfocar=null){
    const g=document.getElementById('s-tenant-grid');if(!g)return;
    const scroll=g.scrollTop;
    g.innerHTML='';
    pintarPaises(document.getElementById('s-pais'),S.tenant,settingsPais,p=>{settingsPais=p;renderSettingsTenantGrid();});
    pintarAprueba(document.getElementById('s-aprueba'),settingsTenant,settingsAprueba,n=>{settingsAprueba=n;renderSettingsTenantGrid();});
    const opciones=tenantsVisibles(settingsTenant,settingsTenantFiltro,settingsPais);
    anunciarResultadosUniversidad(document.getElementById('s-tenant-estado'),settingsTenantFiltro,opciones.filter(([,cfg])=>!cfg.alFinal).length);
    const buscando=!!settingsTenantFiltro.trim();
    let botonEnfocado=null;
    opciones.forEach(([code,cfg])=>{
      const b=document.createElement('button');
      b.type='button';
      b.className='s-tenant-btn'+(code===settingsTenant?' sel':'');
      const nombre=cfg.nombreCompleto||cfg.label||cfg.name;
      b.textContent=buscando?`${cfg.short} · ${nombre}`:cfg.short;
      b.title=nombre;
      b.setAttribute('aria-label',`${cfg.short} · ${nombre}`);
      b.setAttribute('aria-pressed',String(code===settingsTenant));
      b.onclick=()=>{
        if(code!==settingsTenant)settingsAprueba=null;
        settingsTenant=code;
        // La carrera elegida puede no existir en la universidad nueva
        if(!carrerasFor(code)[settingsCarrera]){settingsCarrera=null;settingsCarreraNombre=null;}
        settingsCarreraFiltro='';
        renderSettingsTenantGrid(document.activeElement===b?code:null);
        renderSettingsCarreraGrid();
      };
      g.appendChild(b);
      if(code===enfocar)botonEnfocado=b;
    });
    g.scrollTop=scroll;
    botonEnfocado?.focus({preventScroll:true});
  }
  // Ajustes mostraba `carrerasFor()`, que en la UC son TRES opciones: plan común,
  // Comercial y "Otra". El onboarding, en cambio, ofrece las 71 declarables. Así
  // que quien entraba por el onboarding declarando Odontología y después abría
  // Ajustes no encontraba su carrera por ninguna parte.
  //
  // Con 71 opciones la lista no se recorre con el dedo, así que va con buscador,
  // el mismo que ya existe en el paso 3. Y como muchas no tienen malla, se guarda
  // también el NOMBRE: el código es lo que carga los ramos, el nombre es lo único
  // que hay cuando no tenemos su malla.
  window._sFiltro=v=>{settingsCarreraFiltro=v;renderSettingsCarreraGrid();};
  function renderSettingsCarreraGrid(){
    // La carrera decide cuántos semestres se ofrecen (12 en Medicina).
    renderSettingsSemGrid();
    const g=document.getElementById('s-carrera-grid');if(!g)return;g.innerHTML='';
    const q=normName(settingsCarreraFiltro||'');
    const todas=carrerasDeclarables(settingsTenant,S.generacion);
    // En Perú la lista de carreras llega con la malla (carrerasDeUniversidad).
    if(!todas.length&&ARCHIVO_MALLAS[settingsTenant]&&!mallasExtraDe(settingsTenant)){
      const t=settingsTenant;
      cargarMallasUC(t).then(ok=>{if(ok&&settingsTenant===t&&mallasExtraDe(t))renderSettingsCarreraGrid();});
    }
    // Sin búsqueda se muestra SOLO la carrera elegida. Setenta y un botones
    // empujaban el resto de Ajustes fuera de la pantalla para cambiar un dato que
    // casi nadie toca dos veces. La lista completa aparece al escribir, igual que
    // el buscador de ramos, y el campo de arriba dice qué hacer para verla.
    const elegidaDe=c=>(!!c.malla&&c.malla===settingsCarrera)||(!settingsCarrera&&c.n===settingsCarreraNombre);
    const vistas=q?ordenarBusquedaCarreras(todas.filter(c=>coincideBusquedaCarrera(c,q)),q):todas.filter(elegidaDe);
    if(!q&&!vistas.length&&settingsCarreraNombre){
      // Declaró algo que no está en la lista oficial: igual tiene que verlo.
      const b=document.createElement('button');
      b.className='carrera-opt sel';b.textContent=settingsCarreraNombre;
      b.onclick=()=>{const i=document.getElementById('s-carrera-buscar');if(i)i.focus();};
      g.appendChild(b);
    }
    // Al cambiar de universidad se suelta la carrera anterior: que se note.
    if(!q&&!vistas.length&&!settingsCarreraNombre)
      g.innerHTML=`<p class="settings-help" style="margin-top:0;">Todavía no eliges tu carrera en ${esc(TENANTS[settingsTenant].short)}. Escribe su nombre arriba.</p>`;
    vistas.forEach(c=>{
      const elegida=(!!c.malla&&c.malla===settingsCarrera)||(!settingsCarrera&&c.n===settingsCarreraNombre);
      const b=document.createElement('button');
      b.className='carrera-opt'+(elegida?' sel':'');
      b.textContent=c.n;
      b.onclick=()=>{settingsCarrera=c.malla||null;settingsCarreraNombre=c.n;renderSettingsCarreraGrid();};
      g.appendChild(b);
    });
    // Misma salida que en el onboarding: la lista oficial envejece y nadie puede
    // quedarse sin poder declarar lo que estudia. Salvo que el texto sea el
    // nombre exacto de una de la lista: sería la misma, pero sin su malla.
    if(q&&!vistas.some(c=>normName(c.n)===q)){
      const b=document.createElement('button');
      b.className='carrera-opt'+(!settingsCarrera&&settingsCarreraFiltro.trim()===settingsCarreraNombre?' sel':'');
      b.innerHTML='Usar «'+esc(settingsCarreraFiltro.trim())+'»';
      b.onclick=()=>{settingsCarrera=null;settingsCarreraNombre=settingsCarreraFiltro.trim();renderSettingsCarreraGrid();};
      g.appendChild(b);
    }
  }
  window.saveSettings=function(escalaConfirmada){
    escalaConfirmada=escalaConfirmada===true;
    const name=settingsName.trim();
    if(!name){
      settingsNameError='Escribe tu nombre para guardar los cambios.';
      mostrarErrorCampo('s-name','s-name-error',settingsNameError);
      return false;
    }
    const apellido=apellidoLimpio(settingsApellido);
    if(!apellido&&S.userApellido){
      settingsApellidoError='Escribe tu apellido para guardar los cambios.';
      mostrarErrorCampo('s-apellido','s-apellido-error',settingsApellidoError);
      return false;
    }
    const cambioUni=settingsTenant!==S.tenant;
    // Las notas no se convierten: un 5,5 leído en una escala de 0 a 100 se ve
    // reprobado. Se avisa antes, porque «tus notas no se tocan» sonaba a que
    // todo seguía igual.
    if(cambioUni&&!escalaConfirmada&&contarNotas(S.ramos)&&!gh_mismaEscalaNotas(settingsTenant,S.tenant)){
      const e=gh_reglasNota(settingsTenant).grade_scale;
      showConfirm('Cambia la escala de notas',
        `En ${TENANTS[settingsTenant].short} las notas van de ${e.min} a ${e.max}. Las que ya anotaste no se convierten: van a leerse en esa escala. Si son de tu universidad anterior, archiva ese semestre antes de cambiarte.`,
        ()=>window.saveSettings(true),{label:'Cambiar igual',focusCancel:true});
      return false;
    }
    S.userName=name;S.userApellido=apellido;S.careerSemestre=settingsSem;S.carrera=settingsCarrera;S.carreraNombre=settingsCarreraNombre;S.tenant=settingsTenant;
    if(apruebaDePartida(S.tenant)!==null)S.notaAprueba=settingsAprueba??apruebaDePartida(S.tenant);else delete S.notaAprueba;
    // Solo cambia si se tocó: así no se alarga ni se acorta un verano vigente.
    if(!soloProfesor&&settingsVerano!==enVerano())cambiarVerano(settingsVerano);
    selectedTenant=settingsTenant;
    applyTheme();
    save();syncProfile();
    if(typeof registrarCuentaAnalitica==='function')registrarCuentaAnalitica();
    track('settings_saved',{cambio_universidad:cambioUni});
    closeModal();renderHome();renderStats();renderAgenda();
    showToast('Cambios guardados');
  };
}

// El correo es una alternativa al formulario, no una segunda cuenta opaca: el
// borrador lleva contexto que la persona reconoce y que nos ayuda a ubicarla.
// No van correo, UID, ramos ni notas: el remitente ya llega en el mail y los
// otros datos serían innecesarios o incómodos si la persona lo reenvía.

function abrirCambioClaveCuenta(){
  const usuario=currentUser,visita=_visitaSesion;
  if(!cuentaConClave(usuario))return;
  const campo=(id,etiqueta,autocomplete,ayuda='')=>`
    <div class="clave-campo">
      <label for="${id}">${etiqueta}</label>
      <input id="${id}" name="${id}" type="password" maxlength="72" autocomplete="${autocomplete}" autocorrect="off"
        autocapitalize="none" spellcheck="false" required aria-describedby="${id}-error${ayuda?' '+id+'-ayuda':''}">
      ${ayuda?`<small id="${id}-ayuda">${ayuda}</small>`:''}
      <span id="${id}-error" aria-live="polite"></span>
    </div>`;
  document.getElementById('modal-content').innerHTML=`
    <div class="settings-modal-head"><h2 class="modal-title" id="modal-titulo" tabindex="-1">Cambiar contraseña</h2>
      <button type="button" class="settings-cerrar clave-cerrar" data-accion="closeModal">Cerrar</button></div>
    <form id="cuenta-clave" novalidate>
      <input type="text" name="username" autocomplete="username" value="${esc(currentUser.email)}" hidden>
      ${campo('clave-actual','Contraseña actual','current-password')}
      ${campo('clave-nueva','Contraseña nueva','new-password','Al menos '+PASS_MIN+' caracteres, con letras y números.')}
      ${campo('clave-repetida','Repite la contraseña nueva','new-password')}
      <div class="clave-campo" id="clave-verificacion" hidden>
        <label for="clave-codigo">Código de verificación</label>
        <input id="clave-codigo" type="text" inputmode="numeric" autocomplete="one-time-code" aria-describedby="clave-codigo-error">
        <span id="clave-codigo-error" aria-live="polite"></span>
      </div>
      <p id="clave-estado" role="status" aria-live="polite"></p>
      <button id="clave-guardar" type="submit" class="btn-primary">Cambiar contraseña</button>
    </form>`;
  const form=document.getElementById('cuenta-clave');
  form.onsubmit=event=>{
    event.preventDefault();
    if(usuario===currentUser&&visita===_visitaSesion)cambiarClaveCuenta(form);
  };
  openModal();
  document.getElementById('modal-titulo').focus();
}

// Antes vivían como dos llamadas dentro de un onclick/oninput.
// La web no puede avisar: lo que hace la app, y el calendario para quien no la
// quiere instalar. Los badges son los oficiales de cada tienda.
function avisosEnLaWebHTML(){
  const plataforma=plataformaTiendaWrapped();
  const tiendas=[['ios',WRAPPED_TIENDA_IOS,'marcas/app-store-es.svg','Descargar en el App Store',144],
    ['android',WRAPPED_TIENDA_ANDROID,'marcas/google-play-es.png','Disponible en Google Play',161]].filter(t=>!plataforma||t[0]===plataforma);
  return `<p class="settings-help settings-help-top">Los avisos llegan en la app de GradeHub: la noche antes de cada evaluación, y cuando te invitan a un grupo. Entras con esta misma cuenta.</p>
    <div class="invitacion-tiendas">${tiendas.map(([id,url,img,alt,ancho])=>`<a class="inv-app-badge" data-tienda="${id}" href="${esc(url)}" target="_blank" rel="noopener"><img src="${img}" alt="${esc(alt)}" width="${ancho}" height="48"></a>`).join('')}</div>
    <div style="height:1px;background:var(--border);margin:22px 0 16px;"></div>
    <p class="settings-help" style="margin-top:0;">También puedes ver tus evaluaciones en el calendario de tu teléfono o computador, con sus propios avisos.</p>
    <div class="settings-data-actions"><button type="button" data-accion="openSettings" data-args="${argsAccion('calendario',{volverA:'Perfil'})}">Llevarlas a mi calendario</button></div>`;
}
function abrirSemestreAnteriorDesdeAjustes(){closeModal();openSemestreAnteriorModal();}
function alEscribirSugerencia(){actualizarSugerencia();actualizarCorreoSugerencia();}
// El aviso de los domingos (ios-avisos-pruebas.js): se prende y se apaga solo acá.
async function alternarAvisoSemana(){
  const ln=pluginNotificaciones(),estado=document.getElementById('s-semana-estado'),caja=document.getElementById('s-aviso-semana');
  if(!ln)return false;
  const prender=!avisoSemanaActivo();
  let permiso=null;
  if(prender)try{permiso=await ln.requestPermissions();}catch(e){}
  const listo=prender&&!!permiso&&permiso.display==='granted';
  try{if(listo)localStorage.setItem(CLAVE_AVISO_SEMANA,'1');else localStorage.removeItem(CLAVE_AVISO_SEMANA);}catch(e){}
  await programarAvisosPruebas();
  if(caja)caja.checked=avisoSemanaActivo();
  if(estado)estado.textContent=listo?'Listo. Llega el domingo antes de cada semana con evaluaciones.'
    :!prender?'Aviso de los domingos desactivado.'
    :`Para recibirlo, permite las notificaciones de GradeHub en ${enAppIOS()?'la app Ajustes del iPhone':'los ajustes del teléfono'}.`;
  if(listo||!prender)track(listo?'aviso_semana_activado':'aviso_semana_desactivado');
  return listo;
}

// Pasar de claro a oscuro cambiaba toda la pantalla de un golpe. El color nuevo
// crece desde el botón que se tocó, así se ve qué lo causó (HIG Motion). Si la
// pantalla ya tiene ese color («Sistema» de noche → «Oscuro»), no se mueve nada.
function cambiarModoConBarrido(modo,boton){
  const cambio=()=>setModo(modo);
  const quedaOscuro=modo==='oscuro'||modo!=='claro'&&matchMedia('(prefers-color-scheme: dark)').matches;
  if(quedaOscuro===prefersDark()){cambio();return;}
  const c=boton.getBoundingClientRect(),x=c.left+c.width/2,y=c.top+c.height/2,r=document.documentElement.style;
  r.setProperty('--barrido-x',x+'px');
  r.setProperty('--barrido-y',y+'px');
  // Hasta la esquina más lejana: el círculo termina justo cuando tapa todo.
  r.setProperty('--barrido-radio',Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+'px');
  transicionNativa('tema',cambio);
}
