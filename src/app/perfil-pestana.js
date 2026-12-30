
// ─── PESTAÑA PERFIL ──────────────────────────────────────────────────────────
// La cuenta, el semestre y las herramientas viven en la última pestaña de la
// barra, donde se buscan en cualquier app (HIG: Tab bars; Lists and tables).
// Antes estaban tras el avatar de la esquina, en un menú. Cada fila abre lo
// mismo que abría ese menú o la sección de Ajustes que corresponde: acá no se
// guarda ni se calcula nada nuevo.
// Símbolo de Canvas LMS y rojo de su kit de marca (instructure.com/about/brand-guide/partner-brand-kit).
const ICONO_CANVAS='<path fill="#E72429" stroke="none" transform="translate(2 2) scale(.1)" d="M29.2 100c0-14.9-11.2-26.9-25.5-28.4C1.5 80.6 0 89.6 0 100s1.5 19.4 3.7 28.4C18 126.9 29.2 114.2 29.2 100L29.2 100zM46.4 90.3c5 0 9 4 9 9s-4 9-9 9 -9-4-9-9S41.5 90.3 46.4 90.3zM170.8 100c0 14.9 11.2 26.9 25.5 28.4 2.2-9 3.7-18.7 3.7-28.4s-1.5-19.4-3.7-28.4C182 73.1 170.8 85.1 170.8 100L170.8 100zM151.3 90.3c5 0 9 4 9 9s-4 9-9 9c-5 0-9-4-9-9S146.3 90.3 151.3 90.3zM99.6 170.9c-15 0-27 11.2-28.5 25.4 9 2.2 18.7 3.7 28.5 3.7s19.5-1.5 28.5-3.7C126.6 182.1 114.6 170.9 99.6 170.9L99.6 170.9zM98.9 142.5c5 0 9 4 9 9 0 4.9-4 9-9 9 -5 0-9-4-9-9C89.9 146.5 93.9 142.5 98.9 142.5zM99.6 29.1c15 0 27-11.2 28.5-25.4 -9-2.2-18.7-3.7-28.5-3.7S80.1 1.5 71.2 3.7C72.7 17.9 84.6 29.1 99.6 29.1L99.6 29.1zM98.9 38.1c5 0 9 4 9 9s-4 9-9 9c-5 0-9-4-9-9S93.9 38.1 98.9 38.1zM149.8 150c-10.5 10.4-11.2 26.9-2.2 38.1 16.5-9.7 30.7-23.9 40.4-40.3C176.8 138.8 160.3 139.6 149.8 150L149.8 150zM136.3 127.6c5 0 9 4 9 9 0 4.9-4 9-9 9 -5 0-9-4-9-9C127.3 131.6 131.4 127.6 136.3 127.6zM49.4 50c10.5-10.4 11.2-26.9 2.2-38.1C35.2 21.6 21 35.8 11.2 52.2 22.5 61.2 39 60.4 49.4 50L49.4 50zM61.4 53c5 0 9 4 9 9s-4 9-9 9 -9-4-9-9S56.5 53 61.4 53zM149.8 50c10.5 10.4 27 11.2 38.2 2.2 -9.7-16.4-24-30.6-40.4-40.3C138.6 23.1 139.3 39.6 149.8 50L149.8 50zM136.3 53c5 0 9 4 9 9s-4 9-9 9c-5 0-9-4-9-9S131.4 53 136.3 53zM49.4 150c-10.5-10.4-27-11.2-38.2-2.2 9.7 16.4 24 30.6 40.4 40.3C60.7 176.1 59.9 160.4 49.4 150L49.4 150zM61.4 127.6c5 0 9 4 9 9 0 4.9-4 9-9 9s-9-4-9-9C52.4 131.6 56.5 127.6 61.4 127.6z"/>';
function iconoGoogleCalendar(){
  return '<img class="ic" src="marcas/google-calendar.svg" alt="" width="24" height="24"/>';
}
// La estrella oficial de Claude y el Blossom oficial de OpenAI identifican los conectores.
// Fuentes: platform.claude.com/docs/en/manage-claude/oauth-apps/linked-billing/link-button y openai.com/brand/.
const MARCAS_AGENTES={
  claude:`<svg class="agent-brand-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="#D97757" d="M11.376 24L10.776 23.544L10.44 22.8L10.776 21.312L11.16 19.392L11.472 17.856L11.76 15.96           L11.928 15.336L11.904 15.288L11.784 15.312L10.344 17.28L8.16 20.232L6.432 22.056           L6.024 22.224L5.304 21.864L5.376 21.192L5.784 20.616L8.16 17.568L9.6 15.672L10.536 14.592           L10.512 14.448H10.464L4.128 18.576L3 18.72L2.496 18.264L2.568 17.52L2.808 17.28L4.704 15.96           L9.432 13.32L9.504 13.08L9.432 12.96H9.192L8.4 12.912L5.712 12.84L3.384 12.744L1.104 12.624           L0.528 12.504L0 11.784L0.048 11.424L0.528 11.112L1.224 11.16L2.736 11.28L5.016 11.424           L6.672 11.52L9.12 11.784H9.504L9.552 11.616L9.432 11.52L9.336 11.424L6.96 9.84L4.416 8.16           L3.072 7.176L2.352 6.672L1.992 6.216L1.848 5.208L2.496 4.488L3.384 4.56L3.6 4.608           L4.488 5.304L6.384 6.768L8.88 8.616L9.24 8.904L9.408 8.808V8.736L9.24 8.472L7.896 6.024           L6.456 3.528L5.808 2.496L5.64 1.872C5.576 1.656 5.544 1.416 5.544 1.152L6.288 0.144001           L6.696 0L7.704 0.144001L8.112 0.504001L8.736 1.92L9.72 4.152L11.28 7.176L11.736 8.088           L11.976 8.904L12.072 9.168H12.24V9.024L12.36 7.296L12.6 5.208L12.84 2.52L12.912 1.752           L13.296 0.840001L14.04 0.360001L14.616 0.624001L15.096 1.32L15.024 1.752L14.76 3.6           L14.184 6.504L13.824 8.472H14.04L14.28 8.208L15.264 6.912L16.92 4.848L17.64 4.032           L18.504 3.12L19.056 2.688H20.088L20.832 3.816L20.496 4.992L19.44 6.336L18.552 7.464           L17.28 9.168L16.512 10.536L16.584 10.632H16.752L19.608 10.008L21.168 9.744L22.992 9.432           L23.832 9.816L23.928 10.2L23.592 11.016L21.624 11.496L19.32 11.952L15.888 12.768           L15.84 12.792L15.888 12.864L17.424 13.008L18.096 13.056H19.728L22.752 13.272L23.544 13.8           L24 14.424L23.928 14.928L22.704 15.528L21.072 15.144L17.232 14.232L15.936 13.92H15.744           V14.016L16.848 15.096L18.84 16.896L21.36 19.224L21.48 19.8L21.168 20.28L20.832 20.232           L18.624 18.552L17.76 17.808L15.84 16.2H15.72V16.368L16.152 17.016L18.504 20.544           L18.624 21.624L18.456 21.96L17.832 22.176L17.184 22.056L15.792 20.136L14.376 17.952           L13.224 16.008L13.104 16.104L12.408 23.352L12.096 23.712L11.376 24Z"/>
  </svg>`,
  chatgpt:`<svg class="agent-brand-icon agent-brand-chatgpt" viewBox="0 0 716 716" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M508.749 317.399C516.777 287.314 508.991 253.884 485.389 230.282C461.788 206.681 428.36 198.895 398.273 206.923C376.231 184.928 343.39 174.956 311.148 183.596C278.906 192.234 255.45 217.292 247.36 247.361C217.291 255.451 192.233 278.91 183.595 311.149C174.957 343.391 184.927 376.232 206.924 398.274C198.896 428.359 206.683 461.789 230.284 485.391C253.885 508.992 287.313 516.779 317.401 508.75C339.442 530.745 372.286 540.717 404.525 532.079C436.767 523.441 460.223 498.384 468.313 468.315C498.383 460.224 523.44 436.766 532.078 404.526C540.716 372.285 530.747 339.443 508.749 317.402V317.399ZM470.899 244.776C486.892 260.77 493.488 282.601 490.687 303.412L415.577 260.046C412.411 258.218 408.509 258.218 405.345 260.046L317.401 310.82V277.526C317.401 275.191 318.652 273.005 320.676 271.837L387.644 233.174C414.178 218.353 448.346 222.223 470.901 244.776H470.899ZM357.837 311.144L398.275 334.491V381.185L357.837 404.532L317.398 381.185V334.491L357.837 311.144ZM264.776 269.693C265.207 239.305 285.644 211.649 316.453 203.393C338.3 197.54 360.505 202.744 377.127 215.573L302.014 258.937C298.848 260.764 296.898 264.144 296.898 267.798V369.346L268.065 352.699C266.043 351.531 264.776 349.353 264.776 347.017V269.691V269.693ZM203.391 316.454C209.244 294.608 224.854 277.978 244.276 269.999V356.73C244.276 360.384 246.226 363.763 249.392 365.591L337.337 416.365L308.503 433.013C306.481 434.181 303.961 434.188 301.939 433.02L234.971 394.357C208.868 378.789 195.138 347.261 203.391 316.454ZM244.775 470.9C228.781 454.906 222.186 433.075 224.986 412.264L300.096 455.63C303.263 457.457 307.164 457.457 310.328 455.63L398.273 404.856V438.149C398.273 440.485 397.022 442.671 394.997 443.839L328.029 482.502C301.495 497.322 267.327 493.452 244.772 470.9H244.775ZM450.897 445.982C450.466 476.371 430.029 504.027 399.22 512.283C377.373 518.136 355.168 512.932 338.547 500.102L413.659 456.738C416.826 454.911 418.775 451.532 418.775 447.877V346.329L447.609 362.977C449.631 364.145 450.897 366.323 450.897 368.659V445.985V445.982ZM512.282 399.221C506.429 421.068 490.819 437.697 471.397 445.676V358.946C471.397 355.292 469.448 351.912 466.281 350.085L378.336 299.311L407.17 282.663C409.192 281.495 411.712 281.487 413.734 282.655L480.702 321.318C506.805 336.887 520.536 368.415 512.282 399.221Z"/>
  </svg>`,
};
const PERFIL_ICONOS={
  cuenta:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.8-3.4 3.5-5.3 7.5-5.3s6.7 1.9 7.5 5.3"/>',
  academico:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17A2.5 2.5 0 0 1 6.5 2z"/>',
  // Un foco: el círculo del tutorial que encierra cada herramienta.
  tutorial:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/>',
  calendario:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  // Canvas (Lucas, 2026-11-17): un anillo de puntos, como su marca, en el trazo
  // monocromo de los demás íconos. No es el logo a color.
  canvas:ICONO_CANVAS,
  archivar:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/>',
  calculadora:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 8h10M8 13h2m4 0h2m-8 4h2m4 0h2"/>',
  miuc:'<path d="M12 3v12m-4-4 4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  ficha:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 18v-6m-3 3 3 3 3-3"/>',
  webcursos:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 18v-6m-3 3 3 3 3-3"/>',
  horario:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="4"/>',
  apariencia:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  widgets:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/>',
  avisos:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  // Un brillo: lo que la gente reconoce como «IA», sin la marca de nadie.
  conectarAgente:'<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 15.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5z"/>',
  agentes:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h.01M8 13h.01M11 9h5M11 13h5M8 17h8"/>',
  sugerencias:'<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/>',
  clave:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  datos:'<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7"/>',
  profesor:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h7"/>',
  username:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  // Un ojo: qué ven los demás.
  privacidad:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  compartir:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'
};
// Lo que hace cada fila. Se busca por clave al tocar, no se escribe en el HTML.
const PERFIL_ACCIONES={
  cuenta:()=>openSettings('perfil',{volverA:'Perfil'}),
  academico:()=>openSettings('academico',{volverA:'Perfil'}),
  calendario:()=>openSettings('calendario',{volverA:'Perfil'}),
  canvas:()=>openSettings('canvas',{volverA:'Perfil'}),
  webcursos:()=>openSettings('webcursos',{volverA:'Perfil'}),
  // Visto el Wrapped, se vuelve a ver desde acá (Lucas, 2026-12-15).
  wrapped:()=>{if(typeof abrirWrapped==='function')abrirWrapped();},
  'wrapped-hoja':()=>{if(typeof abrirWrapped==='function')abrirWrapped(true);},
  apariencia:()=>openSettings('apariencia',{volverA:'Perfil'}),
  widgets:()=>abrirWidgets(),
  avisos:()=>openSettings('avisos',{volverA:'Perfil'}),
  agentes:()=>openSettings('agentes',{volverA:'Perfil'}),
  sugerencias:()=>openSettings('sugerencias',{volverA:'Perfil'}),
  tutorial:()=>repetirTutorial(),
  datos:()=>openSettings('datos',{volverA:'Perfil'}),
  // Las cuentas con correo y contraseña la cambian acá: Ajustes la tenía y la
  // pestaña la había dejado fuera. Las de Google o Apple no tienen contraseña.
  clave:()=>abrirCambioClaveCuenta(),
  profesor:()=>openSettings('profesor',{volverA:'Perfil'}),
  // Como «Nombre de usuario» en Editar perfil de Instagram. Sin username todavía,
  // se elige en Amigos, que explica para qué sirve.
  username:()=>{if(amigosEstadoCache&&amigosEstadoCache.username)abrirCambiarUsername();else showTab('amigos');},
  compartir:()=>invitarAmigos(),
  privacidad:()=>abrirPrivacidadAmigos(),
  archivar:()=>confirmArchiveSemester(),
  calculadora:()=>openCalculadoraApp(),
  ficha:()=>openAvanceCurricular(),
  miuc:()=>traerTodoDePortalUC(),
  fen:()=>traerTodoDeFEN(),
  uai:()=>traerTodoDeUAI(),
  horario:()=>abrirImportarHorarioBuscacursos(),
  // Como en Ajustes de iOS: cerrar sesión se confirma, porque un toque por
  // error te saca de la app. Las notas quedan en la cuenta.
  salir:()=>showConfirm('¿Cerrar sesión?','Tus notas quedan guardadas en tu cuenta. Para volver a verlas, entra de nuevo con la misma cuenta.',
    ()=>signOut(),{label:'Cerrar sesión',focusCancel:true})
};
// Buscador (Lucas, 2026-11-22; solo en la app): cada fila se encuentra por su
// título y por lo que hay adentro, con las mismas palabras que Ajustes.
const PERFIL_PALABRAS={
  cuenta:'nombre apellido correo email mail cambiar perfil',
  academico:'universidad carrera semestre malla cambiar historial cursos anterior verano tav',
  calendario:'apple google outlook importar archivo ics fechas suscripcion url',
  canvas:'canvas uc token ramos tareas fechas notas programa',
  webcursos:'webcursos moodle uai notas calificaciones importar',
  archivar:'cerrar terminar semestre nuevo archivar',
  calculadora:'calculadora nota puntaje escala exigencia',
  ficha:'avance curricular semestres pasados anteriores historial ramos aprobados ppa',
  proximo:'armar horario proximo semestre toma inscripcion ramos',
  plan:'malla carrera cuanto me queda terminar egresar titulacion semestres',
  opiniones:'opiniones profesores calificacion dificultad recomendacion toma',
  fechasUC:'fechas pruebas interrogaciones examenes uc buscar',
  pasados:'historial ramos aprobados anteriores ppa promedio acumulado notas finales',
  uai:'mi uai intranet webcursos importar traer todo ramos horario semestres pasados notas programas',
  miuc:'mi uc portal uc importar traer todo ramos horario semestres pasados notas ficha carga academica',
  horario:'foto horario buscacursos clases salas',
  apariencia:'tema claro oscuro modo color acento fondo',
  widgets:'widget pantalla de inicio bloqueo iphone promedio proxima clase evaluacion pendientes',
  avisos:'notificaciones avisos push alertas amigos grupos salas evaluaciones pruebas recordatorio',
  agentes:'chatgpt claude gemini inteligencia artificial tu ia agente conectar url',
  clave:'contraseña clave password seguridad',
  sugerencias:'ayuda problema error reportar falla comentario contacto contactar soporte denunciar',
  tutorial:'tutorial ayuda como funciona guia recorrido aprender empezar',
  datos:'exportar importar respaldo copia borrar eliminar cuenta reiniciar privacidad terminos cerrar sesion sesiones otros dispositivos dejar de compartir notas con profesores bloquear bloqueados ponderaciones anonimo anuncios estadisticas de uso',
  profesor:'profesor particular clases material apoyo anuncio tutor',
  username:'username usuario arroba amigos nombre',
  compartir:'compartir perfil link enlace invitar amigos',
  privacidad:'privacidad quien ve mi horario notas fechas apellido busquedas aparecer esconder ocultar dejar de compartir amigos grupos bloquear bloqueados'
};
function normPerfil(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
// Pura: qué claves calzan con la búsqueda. Todas las palabras tienen que estar.
function filasBuscadasPerfil(grupos,q){
  const tokens=normPerfil(q).split(/\s+/).filter(t=>t&&!['mi','mis','el','la','los','las','de','del','un','una','y','en'].includes(t));
  return grupos.flatMap(([,filas])=>filas).filter(([clave,titulo])=>{
    const texto=normPerfil(titulo+' '+(PERFIL_PALABRAS[clave]||''));
    return tokens.every(t=>texto.includes(t));
  }).map(([clave])=>clave);
}
let perfilBusqueda='';
function filtrarPerfil(){
  const caja=document.getElementById('perfil-body');
  if(!caja||!caja.querySelector)return;
  const q=perfilBusqueda.trim();
  let visibles=0;
  caja.querySelectorAll('.perfil-grupo').forEach(sec=>{
    let enGrupo=0;
    sec.querySelectorAll('li[data-buscar]').forEach(li=>{
      const ok=!q?!li.dataset.soloBusqueda:filasBuscadasPerfil([['',[[li.dataset.clave,li.dataset.titulo]]]],q).length>0;
      li.hidden=!ok;if(ok)enGrupo++;
    });
    sec.hidden=enGrupo===0;visibles+=enGrupo;
  });
  // Buscando, solo quedan los resultados: «Cerrar sesión» no es uno de ellos.
  caja.querySelectorAll('.perfil-salir,.perfil-pie').forEach(el=>{el.hidden=!!q;});
  const vacio=caja.querySelector('.perfil-buscar-vacio');if(vacio)vacio.hidden=!q||visibles>0;
  const estado=caja.querySelector('#perfil-buscar-estado');
  if(estado)estado.textContent=q?`${visibles} ${visibles===1?'opción':'opciones'}`:'';
}
// Qué filas ve esta cuenta. Función pura: recibe lo que necesita y no toca el DOM.
function gruposPerfil({soloProfesor,hayRamos,conFicha,conMiUC=false,conFEN=false,conUAI=false,conHorario=false,conSesion,conClave=false,conCanvas=false,conPortalNotas='',conAmigos=false,conUsername=false,conAvisos=false,conTutorial=false,conWidgets=false,mas=[]}){
  if(soloProfesor)return [
    ['La app',[['apariencia','Apariencia'],['sugerencias','Sugerencias y comentarios']]],
    ['Tu cuenta',[...(conClave?[['clave','Cambiar contraseña']]:[]),['datos','Datos y cuenta']]]
  ];
  const semestre=[['academico','Universidad y carrera'],['calendario','Calendario']];
  // Mi UC primero: con un login trae el semestre y los semestres pasados (portal-uc.js).
  if(conMiUC)semestre.unshift(['miuc','Traer todo desde Mi UC']);
  // Lo mismo en la FEN, desde Docencia Web (fen-docencia.js).
  if(conFEN)semestre.unshift(['fen','Traer todo desde la FEN']);
  // Y en la UAI, desde la intranet y Webcursos (uai-intranet.js).
  if(conUAI)semestre.unshift(['uai','Traer todo desde Mi UAI']);
  if(conCanvas)semestre.push(['canvas','Canvas']);
  if(conPortalNotas)semestre.push(['webcursos',conPortalNotas]);
  if(hayRamos)semestre.push(['archivar','Archivar semestre']);
  const herramientas=[['calculadora','Calculadora de nota'],...mas];
  if(conFicha)herramientas.push(['ficha','Cargar semestres pasados']);
  if(conHorario)herramientas.push(['horario','Subir foto de tu horario']);
  // Con username, compartir el perfil va al lado, como en Instagram.
  const cuenta=conAmigos?[['username','Username'],...(conUsername?[['compartir','Compartir perfil'],['privacidad','Privacidad']]:[]),['datos','Datos y cuenta']]:[['datos','Datos y cuenta']];
  if(conClave)cuenta.splice(cuenta.length-1,0,['clave','Cambiar contraseña']);
  if(conSesion)cuenta.push(['profesor','Ofrecer clases o material']);
  return [
    ['Tu semestre',semestre],
    ['Herramientas',herramientas],
    ['La app',[['apariencia','Apariencia'],...(conAvisos?[['avisos','Avisos']]:[]),...(conWidgets?[['widgets','Widgets']]:[]),['agentes','Agentes conectados'],['sugerencias','Sugerencias y comentarios'],...(conTutorial?[['tutorial','Ver el tutorial de nuevo']]:[])]],
    ['Tu cuenta',cuenta]
  ];
}
// Bajo el nombre: la carrera, y aparte universidad y semestre. Solo lo que se sabe.
function lineasPerfil(){
  if(esCuentaProfesor())return ['Cuenta de profesor'];
  const t=typeof TENANTS!=='undefined'&&TENANTS[S.tenant];
  const dos=[t?(t.short||t.mono||''):''];
  if(Number.isFinite(S.careerSemestre))dos.push(`${S.careerSemestre}° semestre`);
  return [S.carreraNombre||'',dos.filter(Boolean).join(' · ')].filter(Boolean);
}
function renderPerfil(){
  const caja=document.getElementById('perfil-body');
  if(!caja)return;
  // Como el centro de alumnos, Perfil es el del centro y cómo volver (centros.js).
  if(typeof modoCentro==='function'&&modoCentro()){caja.innerHTML=htmlPerfilCentro()+'<button type="button" class="perfil-salir" data-perfil="salir">Cerrar sesión</button>';return;}
  const conSesion=typeof currentUser!=='undefined'&&!!currentUser;
  const grupos=gruposPerfil({
    soloProfesor:esCuentaProfesor(),hayRamos:S.ramos.length>0,
    conClave:conSesion&&typeof cuentaConClave==='function'&&cuentaConClave(currentUser),
    // Donde sabemos leer la foto (UC y FEN), igual que Agregar ramo y el menú.
    conHorario:typeof fuenteHorarioFoto==='function'&&!!fuenteHorarioFoto(),
    mas:typeof filasHerramientasPerfil==='function'?filasHerramientasPerfil():[],
    conFicha:typeof avanceCurricularDisponible==='function'&&avanceCurricularDisponible(),conSesion,
    conMiUC:typeof portalUCDisponible==='function'&&portalUCDisponible(),
    conFEN:typeof fenDocenciaDisponible==='function'&&fenDocenciaDisponible(),
    conUAI:typeof uaiDisponible==='function'&&uaiDisponible(),
    conCanvas:typeof canvasSeccionDisponible==='function'&&canvasSeccionDisponible(),
    conPortalNotas:typeof moodleNotasDisponible==='function'&&moodleNotasDisponible()?portalNotasTenant().nombre:'',
    conAmigos:typeof amigosVisible==='function'&&amigosVisible(),
    conUsername:!!(typeof amigosEstadoCache!=='undefined'&&amigosEstadoCache&&amigosEstadoCache.username),
    conAvisos:typeof avisosSeccionDisponible==='function'&&avisosSeccionDisponible(),
    conWidgets:typeof pluginWidgets==='function'&&!!pluginWidgets(),
    conTutorial:typeof tutorialDisponible==='function'&&tutorialDisponible()
  });
  const username=typeof amigosEstadoCache!=='undefined'&&amigosEstadoCache&&amigosEstadoCache.username;
  // Bajo el @: cuántos amigos y grupos, si la lista ya llegó (nunca un «0» inventado).
  const c=username&&typeof cifrasAmigos==='function'?cifrasAmigos():null;
  const cifras=c?[`${c.amigos} ${c.amigos===1?'amigo':'amigos'}`,c.grupos?`${c.grupos} ${c.grupos===1?'grupo':'grupos'}`:''].filter(Boolean).join(' · '):'';
  const valores={username:username?'@'+username:'Elegir'};
  const flecha='<svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const conBuscador=typeof enAppNativa==='function'&&enAppNativa();
  const fila=([clave,titulo,soloBusqueda])=>{
    // El logo de Claude en la app y en la web (Lucas, 2026-12-15).
    const conMarcas=clave==='agentes';
    const icono=`<svg class="ic" viewBox="0 0 24 24">${PERFIL_ICONOS[clave]||iconoHerramienta(clave)}</svg>`;
    return `<li data-buscar data-clave="${esc(clave)}" data-titulo="${esc(titulo)}"${soloBusqueda?' data-solo-busqueda="1" hidden':''}><button type="button" class="perfil-fila" data-perfil="${clave}">
      <span class="perfil-icono" aria-hidden="true">${conMarcas?MARCAS_AGENTES.claude:icono}</span>
      <span class="perfil-fila-titulo">${esc(titulo)}</span>${valores[clave]?`<span class="perfil-fila-valor">${esc(valores[clave])}</span>`:''}
      ${conMarcas?`<span class="agent-brand-peek" aria-hidden="true">${MARCAS_AGENTES.chatgpt}</span>`:''}${flecha}</button></li>`;
  };
  // Nombre y correo se editan en la cabecera, que no es una fila: buscarlos
  // decía «No encontramos esa opción». Esta fila sale solo al buscar.
  grupos[grupos.length-1][1].unshift(['cuenta','Nombre y correo',true]);
  const lineas=lineasPerfil();
  const buscando=conBuscador&&document.activeElement&&document.activeElement.id==='perfil-buscar';
  const correo=conSesion&&currentUser.email?currentUser.email:'';
  // El nombre accesible es el texto que se ve (nombre, @usuario, correo): un
  // aria-label lo tapaba y Control por voz no lo encontraba diciendo el nombre
  // (WCAG 2.5.3). Qué hace el botón va como descripción.
  caja.innerHTML=`
    <button type="button" class="perfil-cabecera" data-perfil="cuenta" aria-describedby="perfil-cabecera-ayuda">
      <span class="perfil-avatar" aria-hidden="true">${esc(userInitial())}</span>
      <span class="perfil-quien">
        <b class="perfil-nombre">${esc(S.userName||'Tu cuenta')}</b>
        ${username?`<span class="perfil-linea perfil-username">@${esc(username)}${cifras?` · <span class="perfil-cifras">${esc(cifras)}</span>`:''}</span>`:''}
        ${lineas.map(l=>`<span class="perfil-linea">${esc(l)}</span>`).join('')}
        ${correo?`<span class="perfil-correo">${esc(correo)}</span>`:''}
      </span>${flecha}
    </button>
    <span id="perfil-cabecera-ayuda" hidden>Editar tu nombre y tu cuenta</span>
    ${conBuscador?`<label class="settings-search-label" for="perfil-buscar">Buscar en Perfil y Ajustes</label>
    <input type="search" class="settings-search perfil-buscar" id="perfil-buscar" value="${esc(perfilBusqueda)}" placeholder="Buscar" autocomplete="off" enterkeyhint="search">
    <span class="settings-search-status" id="perfil-buscar-estado" role="status"></span>
    <p class="perfil-buscar-vacio settings-search-empty" hidden>No encontramos esa opción. Prueba con «carrera», «correo» o «fondo».</p>`:''}
    ${typeof htmlCentrosEnPerfil==='function'?htmlCentrosEnPerfil():''}
    ${typeof htmlWrappedPerfil==='function'?htmlWrappedPerfil():''}
    <div class="perfil-grupos">
      ${grupos.map(([nombre,filas])=>`<section class="perfil-grupo"><h2>${esc(nombre)}</h2><ul>${filas.map(fila).join('')}</ul></section>`).join('')}
    </div>
    ${conSesion?'<button type="button" class="perfil-salir" data-perfil="salir">Cerrar sesión</button>':''}
    <p class="perfil-pie">Por estudiantes, para estudiantes.</p>`;
  if(!conBuscador){perfilBusqueda='';return;}
  filtrarPerfil();
  // Si se repinta mientras escribe (llegó la lista de amigos), no pierde el foco.
  if(buscando){const i=document.getElementById('perfil-buscar');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length);}}
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('input',e=>{
  if(!e.target||e.target.id!=='perfil-buscar')return;
  perfilBusqueda=e.target.value;filtrarPerfil();
});
// Un solo oyente para toda la pantalla: las filas se repintan y no hay que volver a engancharlas.
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest&&e.target.closest('#perfil-body [data-perfil]');
  if(!b)return;
  const clave=b.dataset.perfil,accion=PERFIL_ACCIONES[clave];
  if(ACCIONES_HERRAMIENTAS[clave])track('herramienta_abierta',{herramienta:clave,desde:'perfil'});
  if(typeof accion==='function')accion();else if(ACCIONES_HERRAMIENTAS[clave])ACCIONES_HERRAMIENTAS[clave]();
});
