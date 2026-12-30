// ─── INVITACIÓN A LA APP DESDE LA WEB (Lucas, 9-dic-2026) ────────────────────
// Desde el lanzamiento de la app, Amigos, el Wrapped y lo nuevo están solo en
// la app. Cuando una cuenta abre gradehub.cl en un teléfono o una tablet,
// aparece la pestaña Amigos con una invitación a bajar la app y el enlace
// directo a su tienda (App Store en iPhone y iPad, Google Play en Android). Al
// salir de esa pestaña desaparece.
//
// Se recuerda por cuenta en S.invitacionAppWeb (la fecha en que se vio), que
// viaja con la sincronización: no vuelve a salir en otro navegador. Vuelve a
// salir al mes si la cuenta sigue sin usar la app (Lucas, 15-dic-2026). Para
// saberlo, la app nativa anota en S.appNativaUsada la fecha en que se abrió
// (también viaja con la sync). Son campos nuevos; no cambian ninguno de los que
// ya existen.
// En computador no sale (ahí no se puede bajar) ni se marca como vista, para
// que la vea cuando entre desde el teléfono. Dentro de la app nativa, nunca:
// la app de Android carga gradehub.cl.
const INVITACION_APP_CADA_DIAS=30;   // se repite al mes de la última vez
const APP_NATIVA_RECIENTE_DIAS=30;   // usó la app en el último mes: ya la tiene
const APP_NATIVA_REFRESCO_DIAS=7;    // la app reanota la fecha a lo más una vez por semana
// «Hoy» es el día de Chile (AAAA-MM-DD), no el de UTC: de noche en Chile UTC ya es mañana.
function fechaHoyInvitacion(){return fechaHorarioChile(new Date());}
function diasDesdeInvitacion(fecha){
  const t=Date.parse(String(fecha||'').slice(0,10)+'T00:00:00Z');
  return Number.isFinite(t)?(Date.parse(fechaHoyInvitacion()+'T00:00:00Z')-t)/86400000:Infinity;
}
// En la app nativa: deja anotado que esta cuenta usa la app. Se llama al entrar,
// con la nube ya conciliada. No guarda todos los días para no subir por nada.
function marcarAppNativaUsada(){
  if(typeof enAppNativa!=='function'||!enAppNativa())return false;
  if(typeof currentUser==='undefined'||!currentUser||!S||!S.onboardingDone)return false;
  if(diasDesdeInvitacion(S.appNativaUsada)<APP_NATIVA_REFRESCO_DIAS)return false;
  S.appNativaUsada=fechaHoyInvitacion();
  save();
  return true;
}
let invitacionAppWebActiva=false;
let varianteInvitacionApp='control';
function invitacionAppWebVisible(){return invitacionAppWebActiva;}
function invitacionAppWebCorresponde(){
  if(typeof enAppNativa==='function'&&enAppNativa())return false;
  if(typeof currentUser==='undefined'||!currentUser||!S||!S.onboardingDone)return false;
  if(diasDesdeInvitacion(S.invitacionAppWeb)<INVITACION_APP_CADA_DIAS)return false;
  if(diasDesdeInvitacion(S.appNativaUsada)<APP_NATIVA_RECIENTE_DIAS)return false;
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return false;
  return typeof plataformaTiendaWrapped==='function'&&!!plataformaTiendaWrapped();
}
// Se llama cuando la nube ya se concilió al entrar, así una cuenta que la vio
// en otro dispositivo no la vuelve a ver. No interrumpe: con un ramo, el
// acceso o un modal abiertos, o fuera de Inicio, espera a la próxima visita.
function mostrarInvitacionAppWeb(){
  if(invitacionAppWebActiva||!invitacionAppWebCorresponde())return false;
  // Quien llegó por el link de un amigo o grupo ve primero esa hoja, que ya ofrece la app.
  if(typeof hayLinkAmigoPendiente==='function'&&hayLinkAmigoPendiente())return false;
  if(typeof cursoPendiente==='function'&&cursoPendiente())return false;
  if(typeof currentTab==='undefined'||currentTab!=='home'||typeof document==='undefined')return false;
  if(['ramo','auth','onboard','reset'].some(p=>document.getElementById('screen-'+p)?.classList.contains('active')))return false;
  if(document.querySelector('.modal-overlay.open,.confirm-overlay.open,#menu-flotante'))return false;
  S.invitacionAppWeb=fechaHoyInvitacion();
  save();
  // Prueba A/B «invitacion-app-avisos» (Lucas, 19-12-2026). Sin esperar: los
  // flags se pidieron al entrar; si no llegaron, va la de siempre y no cuenta.
  varianteInvitacionApp=typeof varianteExperimento==='function'?varianteExperimento('invitacion-app-avisos'):'control';
  invitacionAppWebActiva=true;
  recalcularNavTabs();
  showTab('amigos');
  track('invitacion_app_web',{accion:'vista',tienda:plataformaTiendaWrapped()});
  return true;
}
// La pestaña se va al cambiar a otra (showTab) o con «Seguir en la web».
function cerrarInvitacionAppWeb(){
  if(!invitacionAppWebActiva)return;
  invitacionAppWebActiva=false;
  recalcularNavTabs();
}
function seguirEnWebInvitacion(){
  track('invitacion_app_web',{accion:'seguir_web'});
  showTab('home');
}

const ICONOS_INVITACION_APP={
  vivo:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  grupos:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.7-3.4 3.2-5.4 6.5-5.4s5.8 2 6.5 5.4"/><path d="M15.5 4.8a3.5 3.5 0 0 1 0 6.4"/><path d="M18 14.9c2 .8 3.2 2.5 3.6 5.1"/></svg>',
  aviso:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
  wrapped:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 6.5h2M13 6.5h2"/><path d="M9 15l2-3 2 2 2-3"/></svg>',
};
function pintarInvitacionAppWeb(caja){
  const plataforma=typeof plataformaTiendaWrapped==='function'?plataformaTiendaWrapped():'';
  const tienda=plataforma==='android'
    ?{id:'android',url:WRAPPED_TIENDA_ANDROID,img:'marcas/google-play-es.png',alt:'Disponible en Google Play',ancho:161}
    :{id:'ios',url:WRAPPED_TIENDA_IOS,img:'marcas/app-store-es.svg',alt:'Descargar en el App Store',ancho:144};
  // Variante «avisos»: misma pantalla y mismo badge; cambia la promesa
  // principal (los avisos de pruebas, que la app tiene en iPhone y Android).
  const avisos=varianteInvitacionApp==='avisos';
  const funciones=[
    ...(avisos?[['aviso','Avisos de tus pruebas','La noche antes, con la hora y la sala, y 15 minutos antes.']]:[]),
    ['vivo','Tus amigos, en vivo','Ve quién está en clase y quién está libre ahora.'],
    ['grupos','Grupos de estudio','Comparten horario y las fechas de lo que viene.'],
    ...(typeof wrappedDisponible==='function'&&wrappedDisponible()?[['wrapped','Tu Wrapped del semestre','Tu semestre en historias, para compartir.']]:[]),
  ];
  // El badge va antes de la lista para que se vea sin desplazar en un iPhone.
  // Amigos de muestra para la vista previa: nombres inventados, nunca de la cuenta.
  const muestra=[['C','Cata','Libre','libre'],['T','Tomás','Hasta 11:20','en-clase'],['F','Fran','Libre','libre'],['M','Mati','Hasta 13:00','en-clase']];
  // Aviso de muestra: ramo y sala inventados, nunca de la cuenta.
  const vista=avisos
    ?`<div class="inv-app-vista inv-app-vista-aviso" aria-hidden="true">
      <span class="inv-app-vista-k">Mañana</span>
      <div class="inv-app-noti"><span class="inv-app-noti-ic">${ICONOS_INVITACION_APP.aviso}</span><span><strong>Control 2 · 10:00</strong><small>Sala B12. Lleva calculadora.</small></span></div>
    </div>`
    :`<div class="inv-app-vista" aria-hidden="true">
      <span class="inv-app-vista-k">Hoy en la u</span>
      <ul>${muestra.map(([l,n,s,e])=>`<li><span class="historia-anillo ${e}"><span class="amigo-avatar">${l}</span></span><span class="historia-nombre">${n}</span><small>${s}</small></li>`).join('')}</ul>
    </div>`;
  const textos=avisos
    ?{k:'En la app',t:'Te avisamos antes de cada prueba',p:'Descarga la app y entra con tu misma cuenta: tus ramos, notas y fechas ya están ahí.'}
    :{k:'Nuevo en GradeHub',t:'Amigos llegó a la app',p:'Lo nuevo de GradeHub está en la app. Descárgala y entra con tu misma cuenta: tus ramos y notas ya están ahí.'};
  caja.innerHTML=`<section class="inv-app" aria-labelledby="inv-app-titulo">
    ${vista}
    <span class="inv-app-k">${textos.k}</span>
    <h2 id="inv-app-titulo">${textos.t}</h2>
    <p class="inv-app-texto">${textos.p}</p>
    <a class="inv-app-badge" data-tienda="${tienda.id}" href="${esc(tienda.url)}" target="_blank" rel="noopener"><img src="${tienda.img}" alt="${esc(tienda.alt)}" width="${tienda.ancho}" height="48"></a>
    <ul class="inv-app-lista">${funciones.map(([ic,t,d])=>`<li><span class="inv-app-ic">${ICONOS_INVITACION_APP[ic]}</span><span><strong>${t}</strong><small>${d}</small></span></li>`).join('')}</ul>
    <button type="button" class="inv-app-seguir" onclick="seguirEnWebInvitacion()">Seguir en la web</button>
  </section>`;
  const a=caja.querySelector('.inv-app-badge');
  if(a)a.addEventListener('click',()=>track('invitacion_app_web',{accion:'tienda',tienda:a.dataset.tienda}));
}
