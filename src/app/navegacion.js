// Inicio va primero, a la izquierda, donde lo deja cualquier app (HIG: Tab bars).
const NAV_TABS_BASE=['home','agenda','stats'];
let NAV_TABS=[...NAV_TABS_BASE,'perfil'];
// Todas las pestañas que pueden existir. Pedir una que esta cuenta no tiene
// (un widget, un enlace) lleva a su pestaña de entrada en vez de a una pantalla vacía.
const PESTANAS=['stats','home','agenda','amigos','profesor','alumnos','admin','centro','perfil'];
// Dónde abre la app y a dónde se vuelve: Clases para una cuenta de profesor,
// Inicio para todas las demás, incluidas las de estudiante que además dan clases.
// Como el centro de alumnos (centros.js), la app abre en Centro.
function pestanaInicial(){if(typeof modoCentro==='function'&&modoCentro())return 'centro';return esCuentaProfesor()?'profesor':'home';}
function recalcularNavTabs(){
  // Una cuenta de profesor (#697) no tiene Inicio, Estadísticas ni Agenda: no
  // estudia acá. Clases y Alumnos las tiene siempre, aprobada o no; mientras
  // no lo esté, cada una explica en qué va. Las cuentas de estudiante que
  // además son profesores aprobados siguen con sus cinco pestañas.
  const soloProfesor=esCuentaProfesor();
  const conProfesor=soloProfesor||(typeof esProfesorAprobado==='function'&&esProfesorAprobado());
  // La de administración, solo para cuentas administradoras. Que aparezca no da
  // acceso a nada: el servidor exige además el segundo factor.
  const conAdmin=typeof esAdministrador==='function'&&esAdministrador();
  // Un profesor aprobado tiene Clases (sus anuncios) y Alumnos (el panel), en
  // pestañas separadas (#697).
  // Un admin puede ocultarle Alumnos a un profesor (2026-10-23).
  const conAlumnos=conProfesor&&!(typeof panelAlumnosOculto==='function'&&panelAlumnosOculto());
  // Amigos (2026-11-19): solo estudiantes con sesión y con el SQL aplicado. Va
  // al medio, entre Agenda y Estadísticas: Inicio · Agenda · Amigos · Estadísticas · Perfil.
  const conAmigos=!soloProfesor&&typeof amigosVisible==='function'&&amigosVisible();
  const base=conAmigos?['home','agenda','amigos','stats']:NAV_TABS_BASE;
  // Cambiado a la cuenta de un centro de alumnos (centros.js), como cambiar de
  // cuenta en Instagram: solo las pestañas del centro. Nada de la cuenta propia.
  const enCentro=typeof modoCentro==='function'&&modoCentro();
  const nuevas=enCentro?['centro','perfil']:[...(soloProfesor?[]:base),...(conProfesor?['profesor']:[]),...(conAlumnos?['alumnos']:[]),...(conAdmin?['admin']:[]),'perfil'];
  // Perfil la tiene toda cuenta y va siempre al final (HIG: Tab bars).
  [...NAV_TABS_BASE.map(t=>[t,!soloProfesor&&!enCentro]),['profesor',conProfesor&&!enCentro],['alumnos',conAlumnos&&!enCentro],['admin',conAdmin&&!enCentro],['amigos',conAmigos&&!enCentro],['centro',enCentro],['perfil',true]].forEach(([t,ver])=>{
    const btn=document.getElementById('nav-'+t);if(btn)btn.hidden=!ver;
    const pantalla=document.getElementById('screen-'+t);if(pantalla)pantalla.hidden=!ver;
  });
  if(nuevas.join()===NAV_TABS.join())return false;
  NAV_TABS=nuevas;
  rotularAtajosNav();
  // Si a alguien le quitan el acceso estando en su pestaña, no se le deja la
  // pantalla en blanco: vuelve a su pestaña de entrada.
  if(!NAV_TABS.includes(currentTab))showTab(pestanaInicial());
  else setTabTransforms(Math.max(0,NAV_TABS.indexOf(currentTab)),0);
  return true;
}
let currentTab='home';
let currentTabIdx=0;

// ─── VISTAS DE CLASES Y ALUMNOS EN LA BARRA (Lucas, 2026-10-22) ──────────────
// En pantalla ancha, Clases y Alumnos son grupos de la barra lateral, como en
// Supabase: tocar el grupo abre su Resumen y despliega sus secciones; tocar una
// sección abre esa vista. En el celular la barra de abajo no se despliega
// (HIG: Tab bars) y las mismas vistas están en el control de cada pantalla.
// Cada panel, al pintarse, deja acá cómo cambiar de vista sin recargar.
const vistasPanelNav={};
const vistaPendienteNav={};
// La vista que pidió la barra, una sola vez: el panel la toma al pintarse.
function tomarVistaNav(tab){const v=vistaPendienteNav[tab];delete vistaPendienteNav[tab];return v||null;}
// `historia` es lo que guarda Atrás cuando la vista lleva más que su nombre
// (la ficha de un alumno). Por defecto, la misma vista.
function marcarVistaNav(tab,vista,historia=vista){
  recordarVistaNav(tab,historia);
  if(typeof document==='undefined'||typeof document.querySelectorAll!=='function')return;
  document.querySelectorAll(`[data-nav-vista^="${tab}:"]`).forEach(b=>{
    if(b.dataset.navVista===`${tab}:${vista}`)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
}
function irAVistaNav(tab,vista='resumen'){
  if(currentTab===tab&&typeof vistasPanelNav[tab]==='function'){vistasPanelNav[tab](vista);return;}
  vistaPendienteNav[tab]=vista;
  showTab(tab);
}
// Atrás del navegador recorre las vistas de Clases, Alumnos y Administración
// en vez de salir de GradeHub: todo vive en una misma URL (Salva Ramos,
// 2026-11-07). Cada vista nueva deja una entrada; la primera reemplaza la de
// la página, así que Atrás desde la primera vista sale como siempre.
function recordarVistaNav(tab,vista){
  if(typeof history==='undefined'||typeof history.pushState!=='function')return;
  const actual=history.state;
  if(actual&&actual.nav===tab&&actual.vista===vista)return;
  try{history[actual&&actual.nav?'pushState':'replaceState']({nav:tab,vista},'');}catch(e){}
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('popstate',e=>{
  const s=e.state;
  if(!s||!PESTANAS.includes(s.nav)||typeof currentUser==='undefined'||!currentUser)return;
  // Con el acceso o el onboarding encima, Atrás no los saca de en medio.
  if(['auth','onboard','reset'].some(p=>document.getElementById('screen-'+p)?.classList.contains('active')))return;
  irAVistaNav(s.nav,s.vista);
});
// Un formulario a medias avisa antes de cerrar o recargar la página. Lo deja
// quien lo abre: devuelve true mientras haya algo que se perdería.
let cambiosSinGuardarNav=null;
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('beforeunload',e=>{
  if(typeof cambiosSinGuardarNav==='function'&&cambiosSinGuardarNav()){e.preventDefault();e.returnValue='';}
});

function setTabTransforms(idx, dragPx){
  const drag=dragPx||0;
  NAV_TABS.forEach((tab,i)=>{
    const el=document.getElementById('screen-'+tab);
    if(!el)return;
    el.style.transform=`translate3d(calc(${(i-idx)*100}% + ${drag}px), 0, 0)`;
  });
  if(!drag)pantallasFueraInertes();
}
// De Inicio a Perfil pasaban de largo, a toda velocidad, las pestañas del medio.
// Solo se mueven la que sale y la que entra, un ancho de pantalla; el resto
// salta a su lugar sin que se vea. Entre vecinas ya era así.
function saltarPestanas(de,a){
  const lado=a>de?100:-100,w=window.innerWidth,quietas=[];
  NAV_TABS.forEach((t,i)=>{
    const el=document.getElementById('screen-'+t);
    if(!el||i===de||typeof el.getBoundingClientRect!=='function')return;
    // Si la que entra todavía va saliendo, vuelve desde donde está.
    if(i===a&&Math.abs(el.getBoundingClientRect().left)<w)return;
    quietas.push(el);el.style.transition='none';
    el.style.transform=`translate3d(${i===a?lado:(i-a)*100}%, 0, 0)`;
  });
  if(quietas[0])quietas[0].getBoundingClientRect();
  quietas.forEach(el=>{el.style.transition='';});
  const sale=document.getElementById('screen-'+NAV_TABS[de]),entra=document.getElementById('screen-'+NAV_TABS[a]);
  if(sale)sale.style.transform=`translate3d(${-lado}%, 0, 0)`;
  if(entra)entra.style.transform='translate3d(0%, 0, 0)';
  pantallasFueraInertes();
}
// En el carrusel las pestañas vecinas siguen dibujadas, solo corridas fuera de
// la pantalla. Sin `inert`, VoiceOver y TalkBack pasaban de Inicio a
// Estadísticas deslizando el dedo, y el Tab del teclado se perdía en botones
// que no se ven (WCAG 2.4.3 y 1.3.2). Lo mismo con la ficha, el acceso o el
// onboarding encima: la pestaña de abajo queda tapada y también inerte. Con una
// hoja abierta manda fondoInerteModal(), que al cerrarse vuelve a llamar acá.
// Las mismas que showTab() apaga al volver a una pestaña.
const PANTALLAS_ENCIMA=['ramo','auth','onboard','reset'];
function pantallasFueraInertes(){
  if(typeof document==='undefined'||typeof document.querySelector!=='function')return;
  if(typeof _fondoInerteModal!=='undefined'&&_fondoInerteModal)return;
  if(typeof _inerteTrasElCuadro!=='undefined'&&_inerteTrasElCuadro)return;
  const app=document.querySelector('.app');
  const carrusel=!!app?.classList?.contains?.('tab-mode');
  const tapada=PANTALLAS_ENCIMA.some(p=>document.getElementById('screen-'+p)?.classList?.contains?.('active'));
  PESTANAS.forEach(tab=>{
    const el=document.getElementById('screen-'+tab);
    if(!el||typeof el!=='object'||!('inert' in el))return;
    const inerte=carrusel&&(tapada||tab!==currentTab);
    if(el.inert!==inerte)el.inert=inerte;
  });
}
// Las pantallas de encima se abren desde muchos lados (openRamo, el acceso, el
// onboarding, recuperar clave): se escucha su clase en vez de tocar cada uno.
if(typeof MutationObserver==='function'&&typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('DOMContentLoaded',()=>{
    const obs=new MutationObserver(()=>pantallasFueraInertes());
    PANTALLAS_ENCIMA.forEach(p=>{const el=document.getElementById('screen-'+p);if(el)obs.observe(el,{attributes:true,attributeFilter:['class']});});
    const app=document.querySelector('.app');if(app)obs.observe(app,{attributes:true,attributeFilter:['class']});
  });
}

// Cuenta las veces que se cambia de pestaña: con ella una animación de entrada
// sabe si la persona recién llegó o si solo se repintó la pantalla.
let _visitaPestana=0;
function showTab(tab,alTocar){
  if(PESTANAS.includes(tab)&&!NAV_TABS.includes(tab)){
    // La lista puede venir atrasada (recién terminó el onboarding de profesor).
    recalcularNavTabs();
    if(!NAV_TABS.includes(tab))tab=pestanaInicial();
  }
  if(typeof cambiarPantallaMedicionAnuncios==='function')cambiarPantallaMedicionAnuncios(tab);
  if(NAV_TABS.includes(tab)){
    // Modo tab: snap del carrusel
    ['ramo','auth','onboard','reset'].forEach(s=>{const el=document.getElementById('screen-'+s);if(el)el.classList.remove('active');});
    NAV_TABS.forEach(t=>{const el=document.getElementById('nav-'+t);if(el){el.classList.remove('active');el.removeAttribute('aria-current');}});
    const armada=alTocar===true&&PESTANAS_YA_ARMADAS.includes(tab)&&typeof requestAnimationFrame==='function'
      &&!(typeof _pestanasSinPintar!=='undefined'&&_pestanasSinPintar.has(tab));
    if(armada)_inerteTrasElCuadro=true;
    const de=currentTabIdx;
    currentTab=tab;currentTabIdx=NAV_TABS.indexOf(tab);
    if(currentTabIdx!==de)_visitaPestana++;
    if(Math.abs(currentTabIdx-de)>1&&NAV_TABS[de])saltarPestanas(de,currentTabIdx);
    else setTabTransforms(currentTabIdx,0);
    const nb=document.getElementById('nav-'+tab);if(nb){nb.classList.add('active');nb.setAttribute('aria-current','page');}
    if(typeof reflejarArmador==='function')reflejarArmador(tab);
    // aria-expanded solo con barra lateral: abajo no hay nada que desplegar.
    const conRiel=typeof matchMedia==='function'&&matchMedia('(min-width:1024px)').matches;
    if(typeof document.querySelectorAll==='function')document.querySelectorAll('[data-nav-grupo]').forEach(g=>{
      const abierto=g.dataset.navGrupo===tab;g.hidden=!abierto;
      const dueño=document.getElementById('nav-'+g.dataset.navGrupo);
      if(dueño){if(conRiel)dueño.setAttribute('aria-expanded',String(abierto));else dueño.removeAttribute('aria-expanded');}
    });
    // Refresca la tab visible (por si cambiaron datos)
    if(armada){
      const visita=_visitaPestana;
      trasElCuadro(()=>{
        _inerteTrasElCuadro=false;pantallasFueraInertes();
        if(currentTab===tab&&_visitaPestana===visita)refrescarPestana(tab);
      });
    }
    else refrescarPestana(tab);
  } else {
    // Modo overlay (ramo, auth, etc.)
    ['ramo','auth','onboard','reset'].forEach(s=>{const el=document.getElementById('screen-'+s);if(el)el.classList.remove('active');});
    const el=document.getElementById('screen-'+tab);
    if(el)el.classList.add('active');
  }
}
// `alTocar`: la persona tocó la barra o deslizó. Si la pestaña ya estaba armada,
// primero se mueve y recién en el cuadro siguiente se pone al día: en un Android
// modesto rehacerla tomaba un cuarto de segundo y la barra no respondía hasta
// el final. Quien llama desde el código la sigue recibiendo ya repintada.
// Cambiar `inert` rehace los estilos de las dos pantallas: también espera.
let _inerteTrasElCuadro=false;
const PESTANAS_YA_ARMADAS=['home','stats','agenda'];
function trasElCuadro(pintar){
  let listo=false;const una=()=>{if(!listo){listo=true;pintar();}};
  requestAnimationFrame(()=>setTimeout(una,0));
  setTimeout(una,250); // Con la app en segundo plano no hay cuadros.
}
function refrescarPestana(tab){
  if(typeof _pestanasSinPintar!=='undefined')_pestanasSinPintar.delete(tab);
  if(tab==='home')renderHome();
  else if(tab==='stats')renderStats();
  else if(tab==='agenda')renderAgenda();
  else if(tab==='profesor'&&typeof renderProfesor==='function')renderProfesor();
  else if(tab==='alumnos'&&typeof cargarPanelProfesor==='function')cargarPanelProfesor().then(ok=>ok?renderAlumnosTab():pintarPanelProfesorFallido(document.getElementById('alumnos-body'),'alumnos'));
  else if(tab==='alumnos'&&typeof renderAlumnosTab==='function')renderAlumnosTab();
  else if(tab==='admin'&&typeof renderAdmin==='function')renderAdmin();
  else if(tab==='perfil'&&typeof renderPerfil==='function')renderPerfil();
  else if(tab==='amigos'&&typeof renderAmigos==='function')renderAmigos();
  else if(tab==='centro'&&typeof renderCentro==='function')renderCentro();
  track('screen_view',{screen_name:tab});
  if(typeof tutorialPantalla==='function')tutorialPantalla(tab);
}
// Salir de un ramo vuelve a la pestaña desde donde se abrió: abierto desde
// Agenda o Estadísticas, Volver llevaba siempre a Inicio. Todos los que llaman
// a goHome() están saliendo de la ficha (Volver, borrar el ramo, un ramo que ya
// no existe).
function goHome(){
  const ramo=document.getElementById('screen-ramo');
  const destino=NAV_TABS.includes(currentTab)?currentTab:'home';
  if(ramo&&ramo.classList.contains('active')){transicionNativa('pop',()=>showTab(destino));devolverFocoAlRamo(destino);}
  else showTab(pestanaInicial());
}

// ─── TECLADO Y MOUSE EN COMPUTADOR (2026-12-22) ──────────────────────────────
// La app se desplaza en el `.scroll` de cada pantalla, no en la página. Sin
// haber hecho clic adentro, el navegador no sabe cuál es: Av Pág, Espacio y las
// flechas no hacían nada al entrar, ni la rueda sobre los márgenes.
function enComputadorWeb(){
  return typeof document!=='undefined'&&typeof matchMedia==='function'&&!enAppNativa()&&matchMedia('(hover:hover) and (pointer:fine)').matches;
}
// Dentro de la app: ni landing, ni acceso, ni onboarding.
function appAbiertaEnPantalla(){
  const app=document.querySelector('.app');
  if(!app||document.documentElement.classList.contains('landing'))return false;
  if(['auth','onboard','reset','loading','app-error'].some(p=>document.getElementById('screen-'+p)?.classList.contains('active')))return false;
  return app.classList.contains('tab-mode')||!!document.getElementById('screen-ramo')?.classList.contains('active');
}
// Lo que va encima de la pantalla y se queda con sus propias teclas.
function capaEncima(){
  if(['modal','confirm-overlay','user-menu'].some(id=>document.getElementById(id)?.classList.contains('open')))return true;
  if(document.getElementById('menu-flotante'))return true;
  const herr=document.getElementById('herramientas-menu');if(herr&&!herr.hidden)return true;
  return [...document.querySelectorAll('[aria-modal="true"],.tutorial-capa')].some(n=>!n.closest('#modal,#confirm-overlay')&&n.getClientRects().length>0);
}
function zonaConScroll(){
  if(document.getElementById('confirm-overlay')?.classList.contains('open'))return null;
  if(document.getElementById('modal')?.classList.contains('open'))return document.querySelector('#modal .modal-sheet');
  if(capaEncima()||!appAbiertaEnPantalla())return null;
  const ramo=document.getElementById('screen-ramo');
  const pantalla=ramo?.classList.contains('active')?ramo:document.getElementById('screen-'+currentTab);
  return pantalla?.querySelector(':scope > .scroll')||null;
}
const esCampoDeTexto=el=>!!(el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)));
function desplazarConTeclado(e){
  const el=document.activeElement,suelto=!el||el===document.body||el===document.documentElement;
  // Con el foco en un control de la pantalla, el navegador ya sabe qué mover.
  if(!suelto&&!(el.closest('#bottom-nav')&&e.key!==' '))return false;
  const zona=zonaConScroll();if(!zona)return false;
  const pagina=zona.clientHeight*.88;
  const salto={ArrowDown:56,ArrowUp:-56,PageDown:pagina,PageUp:-pagina,' ':e.shiftKey?-pagina:pagina,Home:-zona.scrollHeight,End:zona.scrollHeight}[e.key];
  if(!salto)return false;
  const quieto=e.repeat||e.key.startsWith('Arrow')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  zona.scrollBy({top:salto,behavior:quieto?'auto':'smooth'});
  return true;
}
// Alt (Opción en Mac) y un número abre esa pestaña. Con una tecla modificadora a
// propósito: WCAG 2.1.4 pide no usar letras sueltas, que chocan con quien dicta.
function rotularAtajosNav(){
  if(typeof document==='undefined'||typeof matchMedia!=='function'||!enComputadorWeb())return;
  const mac=/Mac/.test(navigator.platform||'');
  NAV_TABS.forEach((t,i)=>{
    const b=document.getElementById('nav-'+t);if(!b||typeof b.setAttribute!=='function')return;
    b.setAttribute('aria-keyshortcuts','Alt+'+(i+1));
    b.title=`${b.getAttribute('aria-label')} (${mac?'⌥':'Alt + '}${i+1})`;
  });
}
// Volver con el teclado deja el foco en el ramo que se abrió, no al principio.
let _ramoAbiertoConTeclado=null;
function recordarFocoDelRamo(id){
  let teclado=false;
  try{teclado=!!document.activeElement?.closest?.('.screen')&&document.activeElement.matches(':focus-visible');}catch(e){}
  _ramoAbiertoConTeclado=teclado?String(id):null;
}
function devolverFocoAlRamo(tab){
  const id=_ramoAbiertoConTeclado;_ramoAbiertoConTeclado=null;
  if(!id||typeof document.querySelectorAll!=='function')return;
  const pantalla=document.getElementById('screen-'+tab);if(!pantalla)return;
  const fila=[...pantalla.querySelectorAll('.ramo-row[data-ramo-id]')].find(f=>f.dataset.ramoId===id);
  const boton=fila?.querySelector('.ramo-name')||[...pantalla.querySelectorAll('[data-accion="openRamo"]')].find(b=>{
    try{return b.tabIndex>=0&&String(JSON.parse(b.dataset.args||'[]')[0])===id;}catch(e){return false;}
  });
  if(boton)boton.focus();
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function'&&typeof document!=='undefined'){
  // Se anota ANTES de que otro oyente cierre su capa: el Escape que cierra una
  // hoja no puede, además, sacar de la ficha.
  let habiaCapa=false;
  window.addEventListener('keydown',()=>{habiaCapa=enComputadorWeb()&&capaEncima();},true);
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||!enComputadorWeb()||esCampoDeTexto(e.target))return;
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&/^Digit[1-9]$/.test(e.code||'')){
      const tab=NAV_TABS[Number(e.code.slice(5))-1];
      if(!tab||habiaCapa||!appAbiertaEnPantalla())return;
      e.preventDefault();showTab(tab);document.getElementById('nav-'+tab)?.focus({preventScroll:true});return;
    }
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){
      if(habiaCapa||!appAbiertaEnPantalla()||!document.getElementById('screen-ramo')?.classList.contains('active'))return;
      e.preventDefault();goHome();return;
    }
    if(desplazarConTeclado(e))e.preventDefault();
  });
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||(e.target!==document.body&&e.target!==document.documentElement)||!enComputadorWeb())return;
    const zona=zonaConScroll();if(zona)zona.scrollTop+=e.deltaY*(e.deltaMode===1?16:1);
  },{passive:true});
  document.addEventListener?.('DOMContentLoaded',rotularAtajosNav);
}

// Drag continuo entre tabs — tipo historia de Instagram.
// El track sigue el dedo durante touchmove, snappea a next/prev/actual en touchend.
(function initSwipeNav(){
  let sx=0,sy=0,st=0,tracking=false,decided=false,horizontal=false,dragging=false;
  const HORIZ_LOCK=8;      // px para decidir dirección
  const SNAP_RATIO=0.22;   // 22% del viewport para snap a next/prev
  const SNAP_VELOCITY=0.5; // px/ms → velocity flick para snap con menos distancia
  function viewportW(){return document.querySelector('.app').clientWidth||window.innerWidth;}
  function onStart(e){
    if(!NAV_TABS.includes(currentTab))return;
    // Ignorar en overlays activos
    const overlays=['screen-ramo','screen-auth','screen-onboard','screen-reset'];
    for(const id of overlays){const o=document.getElementById(id);if(o&&o.classList.contains('active'))return;}
    const t=(e.touches&&e.touches[0])||e;
    const el=e.target;
    if(el.closest && el.closest('input,textarea,button,select,.modal-sheet,[role="slider"],input[type=range],.sim-cats,.hist-body'))return;
    // Dentro de un grupo, deslizar es volver a Amigos, no cambiar de pestaña.
    if(typeof pasoAtrasDeslizable==='function'&&enAppIOS()&&pasoAtrasDeslizable())return;
    sx=t.clientX;sy=t.clientY;st=Date.now();
    tracking=true;decided=false;horizontal=false;dragging=false;
    escucharMovimiento(true);
  }
  // El `touchmove` que puede frenar el scroll (no pasivo, para el
  // preventDefault del arrastre horizontal) solo existe mientras se está
  // decidiendo o arrastrando. Antes vivía siempre en `document`: cada scroll
  // de la app, también el que parte sobre un botón o dentro de una hoja,
  // esperaba al JS antes de moverse. Ahora, apenas el gesto resulta vertical,
  // se quita y el navegador desplaza sin esperar.
  let escuchando=false;
  function escucharMovimiento(si){
    if(si===escuchando)return;
    escuchando=si;
    if(si)document.addEventListener('touchmove',onMove,{passive:false});
    else document.removeEventListener('touchmove',onMove,{passive:false});
  }
  function onMove(e){
    if(!tracking)return;
    const t=(e.touches&&e.touches[0])||e;
    const dx=t.clientX-sx,dy=t.clientY-sy;
    if(!decided){
      if(Math.abs(dx)<HORIZ_LOCK && Math.abs(dy)<HORIZ_LOCK)return;
      decided=true;
      horizontal=Math.abs(dx)>Math.abs(dy);
      if(horizontal){
        dragging=true;
        // La pestaña del lado se asoma con el dedo: tiene que estar armada.
        if(typeof pintarPestanasPendientes==='function')pintarPestanasPendientes();
        document.querySelector('.app').classList.add('dragging');
      } else {
        tracking=false;
        escucharMovimiento(false);
        return;
      }
    }
    if(!dragging)return;
    // Prevenir scroll vertical mientras arrastramos horizontal
    if(e.cancelable)e.preventDefault();
    // Aplicar drag con resistencia en los bordes
    let effective=dx;
    if((currentTabIdx===0 && dx>0) || (currentTabIdx===NAV_TABS.length-1 && dx<0)){
      effective=dx*0.35; // rubber-band
    }
    setTabTransforms(currentTabIdx,effective);
  }
  function onEnd(e){
    escucharMovimiento(false);
    if(!tracking){document.querySelector('.app').classList.remove('dragging');return;}
    tracking=false;
    if(!dragging){document.querySelector('.app').classList.remove('dragging');return;}
    dragging=false;
    document.querySelector('.app').classList.remove('dragging');
    const t=(e.changedTouches&&e.changedTouches[0])||e;
    const dx=t.clientX-sx,dt=Date.now()-st;
    const vw=viewportW(),velocity=Math.abs(dx)/Math.max(dt,1);
    const shouldSnap=Math.abs(dx)>vw*SNAP_RATIO || velocity>SNAP_VELOCITY;
    let next=currentTabIdx;
    if(shouldSnap){
      if(dx<0 && currentTabIdx<NAV_TABS.length-1)next=currentTabIdx+1;
      else if(dx>0 && currentTabIdx>0)next=currentTabIdx-1;
    }
    showTab(NAV_TABS[next],true);
  }
  // El sistema se quedó con el gesto: en Android, volver deslizando desde
  // cualquier borde. Antes contaba como soltar y también cambiaba de pestaña.
  function onCancel(){
    escucharMovimiento(false);
    tracking=false;
    document.querySelector('.app').classList.remove('dragging');
    if(!dragging)return;
    dragging=false;
    setTabTransforms(currentTabIdx,0);
  }
  document.addEventListener('touchstart',onStart,{passive:true});
  document.addEventListener('touchend',onEnd,{passive:true});
  document.addEventListener('touchcancel',onCancel,{passive:true});
})();

// Volver deslizando (solo en el iPhone; en Android ese gesto es del sistema),
// como en cualquier app de iOS. Sirve donde hay un paso atrás: la ficha de un
// ramo, un grupo o las solicitudes de Amigos, y una hoja con «Volver» (una
// sección de Ajustes). La ficha sigue al dedo 1:1 y la pestaña de atrás asoma
// desde un tercio, oscurecida: el mismo dibujo que el pop animado. En los demás
// se corre el contenido y al soltar se aprieta su propio botón Volver, con sus
// avisos de cambios sin guardar.
// Al soltar decide por la velocidad y por cuánto se corrió; si sale, termina el
// recorrido desde donde quedó el dedo y recién ahí cambia de pantalla (sin la
// transición, que ya se vio); si no, vuelve a su lugar.
function pasoAtrasDeslizable(){
  if(document.documentElement.dataset.nav||document.querySelector('.confirm-overlay.open,#menu-flotante,.tuto,.wrapped,dialog[open]'))return null;
  if(document.querySelector('.modal-overlay.open')){
    const boton=document.querySelector('#modal.open #modal-content .hoja-volver');
    return boton?{frente:document.getElementById('modal-content'),caja:document.querySelector('#modal .modal-sheet'),boton}:null;
  }
  if(document.getElementById('screen-ramo')?.classList.contains('active')){
    const destino=NAV_TABS.includes(currentTab)?currentTab:'home',atras=document.getElementById('screen-'+destino);
    return atras?{frente:document.getElementById('screen-ramo'),atras,destino}:null;
  }
  const boton=currentTab==='amigos'&&!PANTALLAS_ENCIMA.some(p=>document.getElementById('screen-'+p)?.classList.contains('active'))&&document.querySelector('#screen-amigos .amigos-volver');
  return boton?{frente:document.getElementById('amigos-body'),caja:document.querySelector('#screen-amigos .scroll'),boton}:null;
}
// Desde iOS 26 se vuelve deslizando desde cualquier parte del contenido, no solo
// desde el borde. Cede ante lo que ya usa ese gesto: un campo, un control
// deslizante, un gráfico que se recorre o una fila que se desplaza de lado.
function usaGestoHorizontal(el){
  if(el?.closest?.('input,textarea,select,[role=slider],[contenteditable],.evolucion-trazado,.pe-plot,.ramo-drag-handle,canvas'))return true;
  for(let n=el;n&&n!==document.body;n=n.parentElement){
    if(n.scrollWidth>n.clientWidth+1&&/auto|scroll/.test(getComputedStyle(n).overflowX))return true;
  }
  return false;
}
(function initVolverDeslizando(){
  if(typeof document==='undefined'||typeof document.addEventListener!=='function')return;
  const BORDE=24;      // px desde el borde donde el gesto manda sobre el contenido
  const BLOQUEO=10;    // px para decidir si es horizontal o un scroll
  let g=null,animando=false;
  const ancho=()=>window.innerWidth||document.documentElement.clientWidth||390;
  function pintar(dx){
    const w=ancho(),p=Math.min(Math.max(dx/w,0),1);
    g.frente.style.transform=`translate3d(${dx}px,0,0)`;
    if(!g.atras)return;
    g.atras.style.transform=`translate3d(${-0.3*w*(1-p)}px,0,0)`;
    g.atras.style.filter=`brightness(${0.9+0.1*p})`;
  }
  function limpiar({frente,atras,caja}){
    [['transform',frente],['transition',frente],['boxShadow',frente],['transition',atras],['filter',atras],['overflowX',caja]].forEach(([k,el])=>{if(el)el.style[k]='';});
  }
  // El touchmove que puede frenar el scroll vive solo mientras dura el gesto,
  // igual que en el deslizar entre pestañas: puesto siempre en `document`, cada
  // scroll de la app esperaba al JS.
  const escuchar=si=>document[si?'addEventListener':'removeEventListener']('touchmove',mover,{passive:false});
  function soltarGesto(){g=null;escuchar(false);}
  document.addEventListener('touchstart',e=>{
    if(g&&!g.decidido)soltarGesto();
    if(animando||g||!enAppIOS()||!e.touches||e.touches.length!==1)return;
    const paso=pasoAtrasDeslizable();if(!paso)return;
    // Con la barra lateral del iPad el borde de donde se vuelve es el del
    // contenido, no el de la pantalla (ahí está la barra). En una hoja, el suyo.
    const nav=document.getElementById('bottom-nav'),rn=nav&&nav.getBoundingClientRect();
    const hoja=paso.caja?.closest('#modal');
    const desde=hoja?paso.caja.getBoundingClientRect().left:rn&&rn.height>rn.width&&rn.left<BORDE?rn.right:0;
    const t=e.touches[0];if(t.clientX<desde)return;
    const alBorde=t.clientX<=desde+BORDE;
    // Una hoja está llena de campos: ahí, solo desde el borde.
    if(!alBorde&&(hoja||usaGestoHorizontal(e.target)))return;
    g={...paso,alBorde,x0:t.clientX,y0:t.clientY,dx:0,decidido:false,hist:[[t.clientX,Date.now()]]};
    escuchar(true);
  },{passive:true});
  function mover(e){
    if(!g)return;
    const t=e.touches[0],dx=t.clientX-g.x0,dy=t.clientY-g.y0;
    if(!g.decidido){
      if(Math.abs(dx)<BLOQUEO&&Math.abs(dy)<BLOQUEO)return;
      // Lejos del borde, un scroll un poco chueco no puede sacar de la pantalla.
      if(dx<=0||Math.abs(dy)>=Math.abs(dx)*(g.alBorde?1:0.6)){soltarGesto();return;}
      g.decidido=true;g.x0=t.clientX;g.hist=[];
      document.querySelector('.app').classList.add('dragging');
      g.frente.style.transition='none';if(g.atras)g.atras.style.transition='none';
      if(g.atras)g.frente.style.boxShadow='-12px 0 32px rgba(0,0,0,.18)';
      if(g.caja)g.caja.style.overflowX='hidden';
    }
    if(e.cancelable)e.preventDefault();
    g.dx=Math.max(0,t.clientX-g.x0);pintar(g.dx);
    g.hist.push([t.clientX,Date.now()]);if(g.hist.length>12)g.hist.shift();
  }
  function soltar(e){
    if(!g)return;
    const s=g;soltarGesto();
    if(!s.decidido)return;
    // Solo cuentan los últimos 120 ms: un tirón se nota al final, y con el dedo
    // quieto antes de soltar no hay tirón.
    const ahora=Date.now(),x2=s.hist[s.hist.length-1][0];
    const [x1,t1]=s.hist.find(h=>ahora-h[1]<=120)||[x2,ahora-1];
    const v=(x2-x1)/Math.max(ahora-t1,1); // px/ms; positivo = hacia la derecha
    const w=ancho();
    // Un tirón hacia la derecha sale aunque haya corrido poco; uno de vuelta se
    // queda aunque haya corrido mucho. Si no hubo tirón, manda la mitad. Si el
    // sistema se quedó con el gesto (una llamada), no se sale.
    const sale=e?.type!=='touchcancel'&&(v>0.35||(v>-0.2&&s.dx>w/2));
    const fin=sale?w+60:0,falta=Math.abs(fin-s.dx);
    // Termina a la velocidad del dedo: más rápido si venía rápido.
    const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ms=quieto?0:Math.round(Math.min(380,Math.max(160,falta/Math.max(Math.abs(v),0.9))));
    animando=true;
    const curva=`transform ${ms}ms cubic-bezier(.2,.8,.2,1)`;
    s.frente.style.transition=curva;
    if(s.atras)s.atras.style.transition=`${curva},filter ${ms}ms linear`;
    requestAnimationFrame(()=>{
      s.frente.style.transform=`translate3d(${fin}px,0,0)`;
      if(!s.atras)return;
      s.atras.style.transform=`translate3d(${sale?0:-0.3*w}px,0,0)`;
      s.atras.style.filter=`brightness(${sale?1:0.9})`;
    });
    setTimeout(()=>{
      try{if(sale){if(s.atras)showTab(s.destino);else if(s.boton.isConnected)s.boton.click();}}
      finally{
        limpiar(s);
        if(sale&&s.atras)setTabTransforms(currentTabIdx,0);
        // Lo de antes entra desde la izquierda. Ajustes ya trae su animación.
        else if(sale&&!quieto&&!s.frente.querySelector('.nav-pop'))s.frente.animate?.([{transform:'translateX(-30%)',opacity:0},{}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
        requestAnimationFrame(()=>{document.querySelector('.app').classList.remove('dragging');animando=false;});
      }
    },ms+30);
  }
  document.addEventListener('touchend',soltar,{passive:true});
  document.addEventListener('touchcancel',soltar,{passive:true});
})();

