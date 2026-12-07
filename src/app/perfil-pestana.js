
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
const PERFIL_ICONOS={
  academico:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17A2.5 2.5 0 0 1 6.5 2z"/>',
  calendario:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  // Canvas (Lucas, 2026-11-17): un anillo de puntos, como su marca, en el trazo
  // monocromo de los demás íconos. No es el logo a color.
  canvas:ICONO_CANVAS,
  archivar:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/>',
  calculadora:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 8h10M8 13h2m4 0h2m-8 4h2m4 0h2"/>',
  ficha:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 18v-6m-3 3 3 3 3-3"/>',
  horario:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="4"/>',
  apariencia:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  avisos:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  agentes:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h.01M8 13h.01M11 9h5M11 13h5M8 17h8"/>',
  sugerencias:'<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/>',
  clave:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  datos:'<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7"/>',
  profesor:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h7"/>',
  username:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  compartir:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'
};
// Lo que hace cada fila. Se busca por clave al tocar, no se escribe en el HTML.
const PERFIL_ACCIONES={
  cuenta:()=>openSettings('perfil',{volverA:'Perfil'}),
  academico:()=>openSettings('academico',{volverA:'Perfil'}),
  calendario:()=>openSettings('calendario',{volverA:'Perfil'}),
  canvas:()=>openSettings('canvas',{volverA:'Perfil'}),
  apariencia:()=>openSettings('apariencia',{volverA:'Perfil'}),
  avisos:()=>openSettings('avisos',{volverA:'Perfil'}),
  agentes:()=>openSettings('agentes',{volverA:'Perfil'}),
  sugerencias:()=>openSettings('sugerencias',{volverA:'Perfil'}),
  datos:()=>openSettings('datos',{volverA:'Perfil'}),
  // Las cuentas con correo y contraseña la cambian acá: Ajustes la tenía y la
  // pestaña la había dejado fuera. Las de Google o Apple no tienen contraseña.
  clave:()=>abrirCambioClaveCuenta(),
  profesor:()=>openSettings('profesor',{volverA:'Perfil'}),
  // Como «Nombre de usuario» en Editar perfil de Instagram. Sin username todavía,
  // se elige en Amigos, que explica para qué sirve.
  username:()=>{if(amigosEstadoCache&&amigosEstadoCache.username)abrirCambiarUsername();else showTab('amigos');},
  compartir:()=>invitarAmigos(),
  archivar:()=>confirmArchiveSemester(),
  calculadora:()=>openCalculadoraApp(),
  ficha:()=>openAvanceCurricular(),
  horario:()=>abrirImportarHorarioBuscacursos(),
  // Como en Ajustes de iOS: cerrar sesión se confirma, porque un toque por
  // error te saca de la app. Las notas quedan en la cuenta.
  salir:()=>showConfirm('¿Cerrar sesión?','Tus notas quedan guardadas en tu cuenta. Para volver a verlas, entra de nuevo con la misma cuenta.',
    ()=>signOut(),{label:'Cerrar sesión',focusCancel:true})
};
// Buscador (Lucas, 2026-11-22; solo en la app): cada fila se encuentra por su
// título y por lo que hay adentro, con las mismas palabras que Ajustes.
const PERFIL_PALABRAS={
  academico:'universidad carrera semestre malla cambiar historial cursos',
  calendario:'apple google outlook importar archivo ics fechas suscripcion url',
  canvas:'canvas uc token ramos tareas fechas notas programa',
  archivar:'cerrar terminar semestre nuevo archivar',
  calculadora:'calculadora nota puntaje escala exigencia',
  ficha:'avance curricular semestres pasados historial ramos aprobados',
  horario:'foto horario buscacursos clases salas',
  apariencia:'tema claro oscuro modo color acento fondo',
  avisos:'notificaciones avisos push alertas amigos grupos salas evaluaciones pruebas recordatorio',
  agentes:'chatgpt claude gemini inteligencia artificial agente conectar url',
  clave:'contraseña clave password seguridad',
  sugerencias:'ayuda problema reportar falla comentario contactar soporte',
  datos:'exportar importar respaldo copia borrar eliminar cuenta reiniciar privacidad terminos bloqueados',
  profesor:'profesor particular clases material apoyo anuncio tutor',
  username:'username usuario arroba amigos nombre',
  compartir:'compartir perfil link invitar amigos'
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
      const ok=!q||filasBuscadasPerfil([['',[[li.dataset.clave,li.dataset.titulo]]]],q).length>0;
      li.hidden=!ok;if(ok)enGrupo++;
    });
    sec.hidden=enGrupo===0;visibles+=enGrupo;
  });
  const vacio=caja.querySelector('.perfil-buscar-vacio');if(vacio)vacio.hidden=!q||visibles>0;
  const estado=caja.querySelector('#perfil-buscar-estado');
  if(estado)estado.textContent=q?`${visibles} ${visibles===1?'opción':'opciones'}`:'';
}
// Qué filas ve esta cuenta. Función pura: recibe lo que necesita y no toca el DOM.
function gruposPerfil({soloProfesor,hayRamos,conFicha,conHorario=false,conSesion,conClave=false,conCanvas=false,conAmigos=false,conUsername=false,conAvisos=false}){
  if(soloProfesor)return [
    ['La app',[['apariencia','Apariencia'],['sugerencias','Sugerencias y comentarios']]],
    ['Tu cuenta',[...(conClave?[['clave','Cambiar contraseña']]:[]),['datos','Datos y cuenta']]]
  ];
  const semestre=[['academico','Universidad y carrera'],['calendario','Calendario']];
  if(conCanvas)semestre.push(['canvas','Canvas']);
  if(hayRamos)semestre.push(['archivar','Archivar semestre']);
  const herramientas=[['calculadora','Calculadora de nota']];
  if(conFicha)herramientas.push(['ficha','Cargar semestres pasados']);
  if(conHorario)herramientas.push(['horario','Subir foto de tu horario']);
  // Con username, compartir el perfil va al lado, como en Instagram.
  const cuenta=conAmigos?[['username','Username'],...(conUsername?[['compartir','Compartir perfil']]:[]),['datos','Datos y cuenta']]:[['datos','Datos y cuenta']];
  if(conClave)cuenta.splice(cuenta.length-1,0,['clave','Cambiar contraseña']);
  if(conSesion)cuenta.push(['profesor','Ofrecer clases o material']);
  return [
    ['Tu semestre',semestre],
    ['Herramientas',herramientas],
    ['La app',[['apariencia','Apariencia'],...(conAvisos?[['avisos','Avisos']]:[]),['agentes','Agentes conectados'],['sugerencias','Sugerencias y comentarios']]],
    ['Tu cuenta',cuenta]
  ];
}
// Bajo el nombre: la carrera, y aparte universidad y semestre. Solo lo que se sabe.
function lineasPerfil(){
  if(esCuentaProfesor())return ['Cuenta de profesor'];
  const t=typeof TENANTS!=='undefined'&&TENANTS[S.tenant];
  const dos=[t?(t.short||t.mono||''):''];
  if(Number.isFinite(S.careerSemestre))dos.push(`${S.careerSemestre}.º semestre`);
  return [S.carreraNombre||'',dos.filter(Boolean).join(' · ')].filter(Boolean);
}
function renderPerfil(){
  const caja=document.getElementById('perfil-body');
  if(!caja)return;
  const conSesion=typeof currentUser!=='undefined'&&!!currentUser;
  const grupos=gruposPerfil({
    soloProfesor:esCuentaProfesor(),hayRamos:S.ramos.length>0,
    conClave:conSesion&&typeof cuentaConClave==='function'&&cuentaConClave(currentUser),
    // Donde sabemos leer la foto (UC y FEN), igual que Agregar ramo y el menú.
    conHorario:typeof HORARIO_FOTO_POR_TENANT!=='undefined'&&!!HORARIO_FOTO_POR_TENANT[S.tenant],
    conFicha:typeof avanceCurricularDisponible==='function'&&avanceCurricularDisponible(),conSesion,
    conCanvas:typeof canvasSeccionDisponible==='function'&&canvasSeccionDisponible(),
    conAmigos:typeof amigosVisible==='function'&&amigosVisible(),
    conUsername:!!(typeof amigosEstadoCache!=='undefined'&&amigosEstadoCache&&amigosEstadoCache.username),
    conAvisos:typeof avisosSeccionDisponible==='function'&&avisosSeccionDisponible()
  });
  const username=typeof amigosEstadoCache!=='undefined'&&amigosEstadoCache&&amigosEstadoCache.username;
  // Bajo el @: cuántos amigos y grupos, si la lista ya llegó (nunca un «0» inventado).
  const c=username&&typeof cifrasAmigos==='function'?cifrasAmigos():null;
  const cifras=c?[`${c.amigos} ${c.amigos===1?'amigo':'amigos'}`,c.grupos?`${c.grupos} ${c.grupos===1?'grupo':'grupos'}`:''].filter(Boolean).join(' · '):'';
  const valores={username:username?'@'+username:'Elegir'};
  const flecha='<svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const fila=([clave,titulo])=>`<li data-buscar data-clave="${esc(clave)}" data-titulo="${esc(titulo)}"><button type="button" class="perfil-fila" data-perfil="${clave}">
      <span class="perfil-icono" aria-hidden="true">${clave==='calendario'?iconoGoogleCalendar():`<svg class="ic" viewBox="0 0 24 24">${PERFIL_ICONOS[clave]||''}</svg>`}</span>
      <span class="perfil-fila-titulo">${esc(titulo)}</span>${valores[clave]?`<span class="perfil-fila-valor">${esc(valores[clave])}</span>`:''}${flecha}</button></li>`;
  const lineas=lineasPerfil();
  const conBuscador=typeof enAppNativa==='function'&&enAppNativa();
  const buscando=conBuscador&&document.activeElement&&document.activeElement.id==='perfil-buscar';
  const correo=conSesion&&currentUser.email?currentUser.email:'';
  caja.innerHTML=`
    <button type="button" class="perfil-cabecera" data-perfil="cuenta" aria-label="Editar tu nombre y tu cuenta">
      <span class="perfil-avatar" aria-hidden="true">${esc(userInitial())}</span>
      <span class="perfil-quien">
        <b class="perfil-nombre">${esc(S.userName||'Tu cuenta')}</b>
        ${username?`<span class="perfil-linea perfil-username">@${esc(username)}${cifras?` · <span class="perfil-cifras">${esc(cifras)}</span>`:''}</span>`:''}
        ${lineas.map(l=>`<span class="perfil-linea">${esc(l)}</span>`).join('')}
        ${correo?`<span class="perfil-correo">${esc(correo)}</span>`:''}
      </span>${flecha}
    </button>
    ${conBuscador?`<label class="settings-search-label" for="perfil-buscar">Buscar en Perfil y Ajustes</label>
    <input type="search" class="settings-search perfil-buscar" id="perfil-buscar" value="${esc(perfilBusqueda)}" placeholder="Buscar" autocomplete="off" enterkeyhint="search">
    <span class="settings-search-status" id="perfil-buscar-estado" role="status"></span>
    <p class="perfil-buscar-vacio settings-search-empty" hidden>No encontramos esa opción. Prueba con «carrera», «avisos» o «fondo».</p>`:''}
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
  const accion=PERFIL_ACCIONES[b.dataset.perfil];
  if(typeof accion==='function')accion();
});
