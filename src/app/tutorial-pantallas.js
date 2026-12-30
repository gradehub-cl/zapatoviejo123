// ─── TUTORIAL POR PANTALLA (Lucas, 2026-12-13) ──────────────────────────────
// La primera vez que alguien entra a Inicio, a la ficha de un ramo, a la Agenda
// o a Estadísticas, un foco encierra una herramienta y una burbuja dice para
// qué sirve. Pantalla por pantalla y no todo de una: se aprende lo que se tiene
// delante. Pocos pasos, «Saltar» siempre a mano y tocar fuera avanza.
//
// Solo en la app (regla de AGENTS.md hasta el lanzamiento en tiendas). Lo ve
// también quien ya tenía cuenta: lo que Lucas quiere que se sepa (conectar un
// agente, ordenar y esconder Estadísticas) no lo conoce casi nadie.
//
// Lo visto se guarda en su propia clave de este dispositivo, nunca en
// gradehub_v1: no es un dato académico y no tiene por qué viajar con el sync.
//
// No pisa nada: no parte mientras haya una hoja, una confirmación, el Wrapped
// o la pantalla de carga encima, ni mientras el onboarding siga abierto. Si
// algo tapa el primer paso, espera y vuelve a intentar mientras se siga en la
// misma pantalla.
// Tampoco explica una pantalla vacía: ahí la propia pantalla ya dice qué hacer.
// Inicio espera el primer ramo, la ficha sus evaluaciones y Estadísticas la
// primera nota; recién entonces se da por visto (2026-12-22).
// Desde 2026-12-16: «Saltar» lo apaga entero, una pantalla por apertura y solo
// con la persona quieta.
const TUTORIAL_KEY='gradehub_tutorial_visto';
const TUTORIAL_PASOS={
  home:[
    {el:'.gpa-card',titulo:'Tu promedio del semestre',texto:'Se calcula solo con tus notas y las reglas de tu universidad. Tócalo para ver el exacto.',si:()=>tutorialConNotas()},
    {el:'.gpa-card',titulo:'Tu promedio del semestre',texto:'Aparece acá con tu primera nota y se calcula solo, con las reglas de tu universidad.',si:()=>tutorialConRamos()&&!tutorialConNotas()},
    {el:'#home-ramos .ramo-row',titulo:'Tus ramos',texto:'Toca uno para poner notas y ver cuánto te falta. Mantenlo apretado para cambiarlo de lugar.'},
    {el:'#herramientas-boton',titulo:'Herramientas',texto:'Calculadora de nota, foto del horario y más, siempre a mano.'},
    {el:'#nav-perfil',titulo:'Conecta tu agente de IA',texto:'ChatGPT, Claude o Gemini pueden leer tus notas y proponerte fechas y notas. Tú apruebas cada cambio. Está en Perfil › Agentes conectados.',
      accion:{texto:'Conectar ahora',fn:()=>openSettings('agentes',{volverA:'Inicio'})}},
  ],
  ramo:[
    {el:'.ramo-hero-num-row',titulo:'Cómo vas en el ramo',texto:'Tu promedio con las ponderaciones del ramo. El color dice si vas aprobando, al borde o reprobando.'},
    {el:'#cat-list .nota-sombra',titulo:'Pon tus notas acá',texto:'Toca la casilla y escribe tu nota. El número punteado es lo que necesitas sacar.'},
    {el:'#cat-list .nota-en-fila:not(.nota-sombra)',titulo:'Pon tus notas acá',texto:'Toca el + de una evaluación y escribe tu nota.',si:()=>!document.querySelector('#cat-list .nota-sombra')},
    {el:'#sim-btn',titulo:'Simula',texto:'Prueba notas que todavía no tienes y mira cuánto necesitas para aprobar.'},
    {el:'#ramo-mas',titulo:'Más del ramo',texto:'Cambia profe, créditos o color, ajusta las evaluaciones y sus ponderaciones, o reporta si el programa no calza con tu curso.'},
  ],
  agenda:[
    {el:'#agenda-vista .agenda-vista',titulo:'Evaluaciones u horario',texto:'Mira lo que se viene o tu semana de clases.'},
    {el:'.ag-order-options',titulo:'Qué estudiar primero',texto:'Ordena por fecha, por lo que más pesa o como te recomendamos.'},
    {el:'#agenda-export-btn',titulo:'A tu calendario',texto:'Suma tus evaluaciones al calendario de tu teléfono.'},
  ],
  // La tercera pestaña son dos: con ramos es Estadísticas y entre semestres,
  // Ramos y profes. Cada una con su tutorial; `stats` conserva la clave con que
  // ya quedó visto el de Ramos y profes.
  estadisticas:[
    {el:'#stats-body .stats-prioridades',titulo:'Lo que necesitas',texto:'La nota que te falta en cada ramo. Primero, los que más exigen.'},
    {el:'#stats-editar',titulo:'A tu gusto',texto:'Ordena las secciones y esconde las que no uses.'},
  ],
  stats:[
    {el:'#rp-buscar',titulo:'Ramos y profes',texto:'Busca un ramo o un profe y mira cómo les fue a quienes lo tomaron.'},
    {el:'#stats-body .rp-tarjeta .rp-score',titulo:'GradeHub Score',texto:'Una nota de 1 a 10 con la facilidad, cuántos lo recomiendan, cuántos aprueban y cuánto sacan.'},
  ],
};
let _tutorial=null,_tutorialEspera=null,_tutorialSesion=false,_tutorialUltimoToque=0;
const TUTORIAL_QUIETO_MS=2500;
try{['pointerdown','scroll','keydown'].forEach(t=>document.addEventListener(t,()=>{_tutorialUltimoToque=Date.now();},{capture:true,passive:true}));}catch(e){}

function tutorialVistos(){
  try{const v=JSON.parse(localStorage.getItem(TUTORIAL_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}
}
function marcarTutorialVisto(pantalla){
  const v=tutorialVistos();v[pantalla]=Date.now();
  try{localStorage.setItem(TUTORIAL_KEY,JSON.stringify(v));}catch(e){}
}
// «Ver el tutorial de nuevo» en Perfil: borra lo visto y lo muestra en Inicio.
function repetirTutorial(){
  try{localStorage.removeItem(TUTORIAL_KEY);}catch(e){}
  _tutorialSesion=false;_tutorialRepetido=true;
  showTab('home');
}
// «Ver el tutorial de nuevo» muestra cada pantalla al entrar, sin esperar otra
// apertura de la app ni que la persona se quede quieta.
let _tutorialRepetido=false;
function tutorialConRamos(){return !!(S&&Array.isArray(S.ramos)&&S.ramos.length);}
function tutorialConNotas(){
  return tutorialConRamos()&&S.ramos.some(r=>(r.categorias||[]).some(c=>(c.notas||[]).some(n=>n&&n.valor!=null)));
}
// Qué tutorial le toca a la pestaña: la tercera cambia según haya ramos.
function tutorialClave(pantalla){
  return pantalla==='stats'&&!(typeof ramosProfesActivo==='function'&&ramosProfesActivo())?'estadisticas':pantalla;
}
// ¿Hay algo que explicar? Con la pantalla vacía se espera, salvo que lo pida.
function tutorialConContenido(clave){
  if(clave==='home')return _tutorialRepetido||tutorialConRamos();
  if(clave==='estadisticas')return tutorialConNotas();
  if(clave==='ramo'){
    const r=typeof currentRamoId==='undefined'?null:(S.ramos||[]).find(x=>x.id===currentRamoId);
    return !!(r&&(r.categorias||[]).length);
  }
  return true;
}
// «Saltar» deja vistas todas las pantallas en el mismo instante. Quien lo
// tocó antes de que Estadísticas tuviera clave propia no la ve aparecer ahora.
function tutorialSaltado(v=tutorialVistos()){
  if(v.saltado)return true;
  const t=['home','ramo','agenda','stats'].map(k=>Number(v[k]));
  return t.every(x=>x>0)&&Math.max(...t)-Math.min(...t)<1000;
}
function tutorialDisponible(){
  return typeof enAppNativa==='function'&&enAppNativa()&&!!(S&&S.onboardingDone)
    &&!(typeof esCuentaProfesor==='function'&&esCuentaProfesor())
    &&!(typeof modoCentro==='function'&&modoCentro());
}
// Lo que se ve en pantalla y no está tapado. Un paso cuyo blanco no existe
// (sin ramos, sin evaluaciones con fecha) se salta solo.
function tutorialBlanco(sel){
  const el=document.querySelector(sel);
  if(!el||el.hidden||el.closest('[hidden]'))return null;
  const r=el.getBoundingClientRect();
  // Algo más alto que media pantalla no se puede encerrar y explicar a la vez.
  return r.width>0&&r.height>0&&r.height<innerHeight*.55?el:null;
}
// En el stand de la feria manda el número de la boleta: el tutorial espera.
// Algo encima: una hoja, una confirmación, el login, el Wrapped, la pantalla de carga.
function tutorialTapado(){
  if(document.querySelector('#modal.open,#confirm-overlay.open,.tuto,#screen-auth.active,.boleta-stand:not([hidden])'))return true;
  if(document.documentElement.classList.contains('wrapped-encima'))return true;
  const arranque=document.getElementById('arranque');
  if(arranque&&arranque.isConnected&&getComputedStyle(arranque).display!=='none'&&getComputedStyle(arranque).visibility!=='hidden')return true;
  const onb=document.getElementById('screen-onboard');
  return !!(onb&&onb.classList.contains('active'));
}
function pantallaVisible(pantalla){
  if(pantalla==='ramo'){const r=document.getElementById('screen-ramo');return !!(r&&r.classList.contains('active'));}
  const r=document.getElementById('screen-ramo');
  return currentTab===pantalla&&!(r&&r.classList.contains('active'));
}
// La llaman showTab y openRamo. Espera a que la pantalla termine de llegar.
function tutorialPantalla(pantalla){
  clearTimeout(_tutorialEspera);
  const clave=tutorialClave(pantalla);
  if((_tutorialSesion&&!_tutorialRepetido)||!TUTORIAL_PASOS[clave]||!tutorialDisponible())return;
  const vistos=tutorialVistos();
  if(vistos[clave]||tutorialSaltado(vistos)||!tutorialConContenido(clave))return;
  let intentos=0;
  const probar=()=>{
    if(!pantallaVisible(pantalla))return;
    if(tutorialTapado()||(!_tutorialRepetido&&Date.now()-_tutorialUltimoToque<TUTORIAL_QUIETO_MS)){if(++intentos<40)_tutorialEspera=setTimeout(probar,1500);return;}
    const pasos=TUTORIAL_PASOS[clave].filter(p=>(!p.si||p.si())&&tutorialBlanco(p.el));
    if(!pasos.length)return;
    // Lo primero que se encierra tiene que estar a la vista y sin nada encima.
    const primero=tutorialBlanco(pasos[0].el);
    primero.scrollIntoView({block:'center',behavior:'instant'});
    const r=primero.getBoundingClientRect();
    const arriba=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(r.height/2,20));
    if(arriba&&!primero.contains(arriba)&&!arriba.contains(primero)){if(++intentos<40)_tutorialEspera=setTimeout(probar,1500);return;}
    abrirTutorial(clave,pasos);
  };
  _tutorialEspera=setTimeout(probar,_tutorialRepetido?600:1500);
}

function abrirTutorial(pantalla,pasos){
  marcarTutorialVisto(pantalla);
  _tutorialSesion=true;
  const capa=document.createElement('div');
  capa.className='tuto';
  capa.innerHTML=`<div class="tuto-foco" aria-hidden="true"></div>
    <div class="tuto-burbuja" role="dialog" aria-modal="true" aria-labelledby="tuto-titulo" aria-describedby="tuto-texto">
      <span class="tuto-flecha" aria-hidden="true"></span>
      <div class="tuto-cuenta" id="tuto-cuenta"></div>
      <h2 class="tuto-titulo" id="tuto-titulo" tabindex="-1"></h2>
      <p class="tuto-texto" id="tuto-texto"></p>
      <div class="tuto-botones">
        <button type="button" class="tuto-saltar" data-tuto="saltar">Saltar</button>
        <button type="button" class="tuto-extra" data-tuto="extra" hidden></button>
        <button type="button" class="tuto-siguiente" data-tuto="siguiente"></button>
      </div>
    </div>`;
  document.body.appendChild(capa);
  const anterior=document.activeElement;
  _tutorial={pantalla,pasos,i:0,capa,anterior};
  // La capa entera ataja los toques: ni el carrusel de pestañas ni el scroll
  // se mueven debajo. Tocar fuera de la burbuja es «Siguiente».
  const atajar=e=>e.stopPropagation();
  ['touchstart','touchmove','pointerdown','wheel'].forEach(t=>capa.addEventListener(t,atajar,{passive:true}));
  capa.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  capa.addEventListener('click',e=>{
    const b=e.target.closest('[data-tuto]');
    if(!b){if(!e.target.closest('.tuto-burbuja'))pasoTutorial(1);return;}
    if(b.dataset.tuto==='saltar')saltarTutorial();
    else if(b.dataset.tuto==='siguiente')pasoTutorial(1);
    else if(b.dataset.tuto==='extra'){const p=_tutorial.pasos[_tutorial.i];cerrarTutorial();if(p.accion)p.accion.fn();}
  });
  document.addEventListener('keydown',teclaTutorial,true);
  window.addEventListener('resize',ubicarTutorial);
  if(typeof track==='function')track('tutorial_inicio',{pantalla});
  mostrarPasoTutorial();
}
function teclaTutorial(e){
  if(!_tutorial)return;
  if(e.key==='Escape'){e.preventDefault();saltarTutorial();}
  else if(e.key==='Tab'){
    // El foco no sale de la burbuja (es un diálogo modal).
    const bs=[..._tutorial.capa.querySelectorAll('button:not([hidden])')];
    const i=bs.indexOf(document.activeElement);
    // Desde el título (i=-1), Mayús+Tab va al último botón.
    e.preventDefault();bs[(Math.max(i,e.shiftKey?0:-1)+(e.shiftKey?-1:1)+bs.length)%bs.length].focus();
  }
}
function pasoTutorial(delta){
  if(!_tutorial)return;
  const sig=_tutorial.i+delta;
  if(sig>=_tutorial.pasos.length){
    if(typeof track==='function')track('tutorial_fin',{pantalla:_tutorial.pantalla});
    cerrarTutorial(true);return;
  }
  _tutorial.i=sig;mostrarPasoTutorial();
}
function mostrarPasoTutorial(){
  const t=_tutorial;if(!t)return;
  const p=t.pasos[t.i],ultimo=t.i===t.pasos.length-1;
  const el=tutorialBlanco(p.el);
  if(!el){t.pasos.splice(t.i,1);if(t.i>=t.pasos.length)cerrarTutorial(true);else mostrarPasoTutorial();return;}
  const c=t.capa;
  c.querySelector('#tuto-cuenta').textContent=t.pasos.length>1?`${t.i+1} de ${t.pasos.length}`:'';
  c.querySelector('#tuto-titulo').textContent=p.titulo;
  c.querySelector('#tuto-texto').textContent=p.texto;
  c.querySelector('[data-tuto="saltar"]').hidden=ultimo;
  const extra=c.querySelector('[data-tuto="extra"]');
  extra.hidden=!p.accion;extra.textContent=p.accion?p.accion.texto:'';
  c.querySelector('[data-tuto="siguiente"]').textContent=ultimo?'Listo':'Siguiente';
  // Lo que está fuera de pantalla se trae al centro antes de encerrarlo.
  const r=el.getBoundingClientRect();
  if(r.top<70||r.bottom>innerHeight-110)el.scrollIntoView({block:'center',behavior:'instant'});
  ubicarTutorial();
  // Cada paso entra con un fundido corto (sin movimiento con Reducir movimiento).
  c.querySelectorAll('.tuto-foco,.tuto-burbuja').forEach(x=>{x.style.animation='none';void x.offsetWidth;x.style.animation='';});
  // El foco va al título, como en la bienvenida: así VoiceOver lee el paso y
  // el botón no aparece con un anillo que nadie pidió.
  c.querySelector('#tuto-titulo').focus({preventScroll:true});
}
function ubicarTutorial(){
  const t=_tutorial;if(!t)return;
  const el=tutorialBlanco(t.pasos[t.i].el);if(!el)return;
  const c=t.capa,foco=c.querySelector('.tuto-foco'),burbuja=c.querySelector('.tuto-burbuja'),flecha=c.querySelector('.tuto-flecha');
  const r=el.getBoundingClientRect(),aire=6,vw=innerWidth,vh=innerHeight;
  const x=Math.max(4,r.left-aire),y=Math.max(4,r.top-aire);
  const w=Math.min(vw-4,r.right+aire)-x,h=Math.min(vh-4,r.bottom+aire)-y;
  const radio=Math.min(22,parseFloat(getComputedStyle(el).borderTopLeftRadius)+aire||14,h/2);
  Object.assign(foco.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',borderRadius:radio+'px'});
  // La burbuja va del lado con más espacio; la flecha apunta al centro del foco.
  const ancho=Math.min(340,vw-32);
  burbuja.style.width=ancho+'px';
  const bh=burbuja.offsetHeight;
  const abajo=(vh-(y+h))>=(y)&&(vh-(y+h))>bh+24||y<bh+24;
  const izq=Math.min(Math.max(16,x+w/2-ancho/2),vw-16-ancho);
  burbuja.style.left=izq+'px';
  burbuja.style.top=(abajo?y+h+14:Math.max(12,y-14-bh))+'px';
  burbuja.dataset.lado=abajo?'abajo':'arriba';
  flecha.style.left=Math.min(Math.max(18,x+w/2-izq),ancho-18)+'px';
}
// Saltar = todas vistas; se repite desde Perfil.
function saltarTutorial(){
  if(!_tutorial)return;
  if(typeof track==='function')track('tutorial_saltar',{pantalla:_tutorial.pantalla,paso:_tutorial.i+1});
  Object.keys(TUTORIAL_PASOS).forEach(marcarTutorialVisto);
  marcarTutorialVisto('saltado');
  cerrarTutorial();
}
function cerrarTutorial(){
  const t=_tutorial;if(!t)return;
  _tutorial=null;
  document.removeEventListener('keydown',teclaTutorial,true);
  window.removeEventListener('resize',ubicarTutorial);
  t.capa.remove();
  if(t.anterior&&typeof t.anterior.focus==='function'&&t.anterior.isConnected)t.anterior.focus({preventScroll:true});
}
