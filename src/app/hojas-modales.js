function etiquetarCamposDelModal(raiz){
  if(!raiz||typeof raiz.querySelectorAll!=='function')return;
  raiz.querySelectorAll('label.modal-label:not([for])').forEach(lab=>{
    // Una etiqueta que ya envuelve su campo está asociada por anidamiento. Sin
    // esta guarda, la del checkbox "Son varias notas" se llevaba un `for` al
    // campo de FECHA que venía después: peor que no etiquetar, porque el lector
    // anuncia el campo equivocado con toda seguridad.
    if(lab.querySelector('input,select,textarea'))return;
    let el=lab.nextElementSibling,campo=null;
    while(el&&!campo){campo=el.matches&&el.matches('input,select,textarea')?el:el.querySelector&&el.querySelector('input,select,textarea');el=el.nextElementSibling;}
    if(!campo)return;
    if(!campo.id)campo.id='campo-'+Math.random().toString(36).slice(2,9);
    lab.setAttribute('for',campo.id);
  });
}
// ─── Hojas como en iOS (solo en la app) ─────────────────────────────────────
// En la app, cada hoja lleva arriba la barra de iOS: cerrar (X) o volver (‹) a
// la izquierda y la acción principal a la derecha, a la vista aunque la hoja
// sea larga (HIG, Sheets: Cancel al inicio de la barra, Done al final). No se
// reescribe ninguna hoja: se mueven a la barra los botones que ya traen, con su
// onclick y su id. Lo que no es cerrar, volver o confirmar (elegir entre dos,
// borrar, copiar) se queda abajo, igual que en la web.
const HOJA_CERRAR=/^(cancelar|cerrar)$/i,HOJA_VOLVER=/^(atrás|volver)$/i;
const HOJA_CONFIRMAR=/^(guardar|agregar|enviar|marcar|importar|continuar|listo|crear|aplicar|actualizar)\b/i;
function armarBarraDeHoja(c){
  if(!c||typeof c.querySelector!=='function'||c.querySelector(':scope > .hoja-barra'))return;
  const txt=b=>(b.textContent||'').trim();
  const filas=[...c.querySelectorAll('.modal-btns:not(.agent-proposal-actions)')];
  const fila=filas[filas.length-1];
  const enFila=fila?[...fila.querySelectorAll('button')]:[];
  const cancelar=b=>b.classList.contains('btn-cancel');
  // En iPad Ajustes abre con índice y detalle lado a lado y el Volver de la
  // web está oculto: ahí la barra lleva Cerrar, no un Volver que no lleva a nada.
  const atras=c.querySelector('.settings-back');
  const atrasOculto=atras&&typeof getComputedStyle==='function'&&getComputedStyle(atras).display==='none';
  // El armador a mano trae su propia X: en la barra queda a la vista al bajar.
  const izq=(atrasOculto?null:atras)||c.querySelector('.settings-cerrar,.am-cab .px-cerrar')
    ||enFila.find(b=>cancelar(b)&&HOJA_CERRAR.test(txt(b)))||enFila.find(b=>cancelar(b)&&HOJA_VOLVER.test(txt(b)));
  const confirmables=enFila.filter(b=>b!==izq&&b.classList.contains('btn-confirm')&&HOJA_CONFIRMAR.test(txt(b)));
  const der=c.querySelector('.settings-save')||(confirmables.length===1?confirmables[0]:null);
  if(!izq&&!der)return;
  const barra=document.createElement('div');barra.className='hoja-barra';
  [izq,der].forEach((b,i)=>{
    const lado=document.createElement('div');lado.className=i?'hoja-barra-der':'hoja-barra-izq';
    if(b){
      // Un botón de envío fuera de su <form> deja de enviarlo: se le dice cuál es.
      const form=b.form;
      if(form&&b.type==='submit'){if(!form.id)form.id='hoja-form';b.setAttribute('form',form.id);}
      if(i)b.classList.add('hoja-confirmar');
      else{
        b.classList.add(b.classList.contains('settings-back')||HOJA_VOLVER.test(txt(b))?'hoja-volver':'hoja-cerrar');
        if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',txt(b));
      }
      lado.appendChild(b);
    }
    barra.appendChild(lado);
  });
  c.prepend(barra);
  if(fila&&!fila.querySelector('button'))fila.remove();
}
// En la app, armarBarraDeHoja() saca el botón de envío de su <form> y lo deja
// unido con el atributo `form`: form.querySelector ya no lo encuentra. Cada
// formulario de hoja busca su botón con esto (errores_app, dic-2026: postular
// como profesor fallaba en la app con «null is not an object (boton.disabled)»).
function botonEnvioDe(form){
  if(!form||typeof form.querySelector!=='function')return null;
  const dentro=form.querySelector('[type=submit]');
  if(dentro)return dentro;
  if(!form.id||typeof document==='undefined')return null;
  return [...document.querySelectorAll('button[form],input[form]')].find(b=>b.getAttribute('form')===form.id&&b.type==='submit')||null;
}
try{
  const contenido=document.getElementById('modal-content');
  if(contenido&&typeof MutationObserver==='function'&&document.documentElement.classList.contains('app-nativa'))
    new MutationObserver(()=>armarBarraDeHoja(contenido)).observe(contenido,{childList:true});
}catch(e){}
// Qué hay encima de la app, como clase de <body>, para que la página de atrás no
// se desplace ni se vea bajo la calculadora. Antes el CSS lo preguntaba con
// `body:has(#modal.open)`, y eso obligaba al navegador a recalcular los estilos
// de toda la página en cada cambio de pestaña: en un Android modesto, unos
// 50 ms por toque. Se mira la clase y no cada apertura porque hay hojas que se
// abren sin pasar por openModal().
function reflejarCapas(){
  const abierta=id=>!!document.getElementById(id)?.classList.contains('open');
  const hoja=abierta('modal'),c=document.body.classList;
  c.toggle('con-hoja',hoja);
  c.toggle('con-confirmacion',abierta('confirm-overlay'));
  c.toggle('con-calculadora',hoja&&!!document.querySelector('#modal .calc-pantalla'));
}
try{
  if(typeof MutationObserver==='function'&&document.documentElement.classList.contains('app-nativa')){
    const obs=new MutationObserver(reflejarCapas);
    ['modal','confirm-overlay'].forEach(id=>obs.observe(document.getElementById(id),{attributes:true,attributeFilter:['class']}));
    obs.observe(document.getElementById('modal-content'),{childList:true});
  }
}catch(e){}
let _quienAbrioModal=null;
// Con la hoja abierta, el resto de la página queda `inert`: VoiceOver y
// TalkBack no pueden salirse de la hoja con gestos ni el Tab llegar atrás.
// #modal vive dentro de `.app`, así que no se puede dejar inerte `.app`
// entera: se recorre el camino de #modal hasta <body> y se marcan los
// hermanos de cada nivel. Quedan fuera el aviso (#toast, que se tiene que
// poder leer) y la confirmación, que se abre ENCIMA de la hoja. Se anota lo
// que se marcó para devolver cada elemento a como estaba (el Wrapped también
// usa inert y no se le pisa su estado).
let _fondoInerteModal=null;
function fondoInerteModal(activar){
  if(typeof document==='undefined')return;
  if(!activar){
    if(_fondoInerteModal)_fondoInerteModal.forEach(el=>{el.inert=false;});
    _fondoInerteModal=null;
    // La pestaña de atrás puede haber cambiado con la hoja abierta.
    if(typeof pantallasFueraInertes==='function')pantallasFueraInertes();
    return;
  }
  if(_fondoInerteModal)return;
  const modal=document.getElementById('modal');
  if(!modal||!modal.parentElement||!('inert' in modal))return;
  const libres=new Set([document.getElementById('toast'),document.getElementById('confirm-overlay')]);
  const marcados=[];
  for(let nodo=modal;nodo&&nodo.parentElement&&nodo!==document.body;nodo=nodo.parentElement){
    for(const h of nodo.parentElement.children){
      if(h===nodo||libres.has(h)||h.inert||/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(h.tagName))continue;
      if([...libres].some(l=>l&&h.contains(l)))continue;
      h.inert=true;marcados.push(h);
    }
  }
  _fondoInerteModal=marcados;
}

// El nombre de la hoja para VoiceOver: su título. Devuelve el texto.
function nombrarHoja(sheet){
  const contenido=document.getElementById('modal-content');
  let titulo=contenido&&typeof contenido.querySelector==='function'?contenido.querySelector('.modal-title,#modal-titulo'):null;
  // El título puede ser un encabezado propio con id «modal-titulo» y sin la
  // clase («Encuentra tu apoyo»): sin mirarlo, el diálogo se llamaba «Ventana».
  // Si no hay ninguno de los dos, vale el primer encabezado a la vista: varias
  // hojas traen su `h2` o `h3` sin la clase y VoiceOver las anunciaba como
  // «Ventana» (#1376). Uno con `hidden`, o dentro de un `[hidden]`, no cuenta.
  if(!titulo&&contenido&&typeof contenido.querySelectorAll==='function'){
    titulo=[...contenido.querySelectorAll('h1,h2,h3,[role=heading]')]
      .find(h=>!(typeof h.closest==='function'&&h.closest('[hidden]')))||null;
  }
  if(sheet&&typeof sheet.setAttribute==='function'){
    if(titulo){
      if(!titulo.id)titulo.id='modal-titulo';
      sheet.setAttribute('aria-labelledby',titulo.id);
      sheet.removeAttribute('aria-label');
    }else{
      sheet.removeAttribute('aria-labelledby');
      sheet.setAttribute('aria-label','Ventana');
    }
  }
  return titulo?String(titulo.textContent||'').trim():'';
}
let _nombreHoja='';
// En iOS, enfocar un <select> por código abre su menú. Al repintar un selector
// recién usado se le devolvía el foco, y el menú que la persona acababa de
// cerrar volvía a aparecer encima. En pantallas táctiles el foco va a lo que lo
// rodea: VoiceOver no pierde el lugar y el menú solo se abre al tocarlo.
function enfocarSelectorSinAbrir(opciones){
  const cerca=this.closest('label')||this.parentElement;
  if(!cerca)return;
  if(!cerca.hasAttribute('tabindex')){cerca.tabIndex=-1;cerca.style.outline='none';}
  cerca.focus(opciones);
}
if(typeof HTMLSelectElement==='function'&&typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)HTMLSelectElement.prototype.focus=enfocarSelectorSinAbrir;
// El foco entra a la hoja al abrirla (WAI-ARIA, Dialog): el botón que la abrió
// queda inerte atrás y el foco se perdía en el <body>, así que VoiceOver no
// decía que se había abierto nada. Va a la hoja misma y no a un campo, para no
// levantar el teclado; si la hoja ya enfocó algo suyo, no se le quita.
function enfocarHoja(sheet){
  if(!sheet||typeof sheet.focus!=='function'||typeof sheet.contains!=='function'||sheet.contains(document.activeElement))return;
  sheet.tabIndex=-1;
  sheet.focus({preventScroll:true});
}
// Algunas hojas cambian de paso reescribiendo su contenido sin openModal() (la
// semana de un amigo, la revisión de un horario): el nombre apuntaba a un
// título que ya no existe. Solo si el título cambió se vuelve a enfocar: un
// repintado del mismo paso no manda a VoiceOver al principio.
function revisarNombreHoja(){
  if(!document.getElementById('modal')?.classList.contains('open'))return;
  const sheet=document.querySelector('.modal-sheet'),nombre=nombrarHoja(sheet);
  if(nombre===_nombreHoja)return;
  _nombreHoja=nombre;
  if(!document.activeElement||document.activeElement===document.body)enfocarHoja(sheet);
}
try{
  const contenido=document.getElementById('modal-content');
  if(contenido&&typeof MutationObserver==='function')new MutationObserver(revisarNombreHoja).observe(contenido,{childList:true});
}catch(e){}
function openModal(){
  const ov=document.getElementById('modal');
  // Cambiar una hoja ya abierta conserva el punto de regreso original.
  if(!ov.classList.contains('open'))_quienAbrioModal=document.activeElement;
  ov.classList.add('open');
  fondoInerteModal(true);
  const sheet=document.querySelector('.modal-sheet');
  const contenido=document.getElementById('modal-content');
  _nombreHoja=nombrarHoja(sheet);
  etiquetarCamposDelModal(contenido);
  sheet.scrollTop=0;
  enfocarHoja(sheet);
}
// El cierre no necesita JavaScript: `transition-behavior:allow-discrete` en el
// overlay hace que `display:none` se aplique AL FINAL de la transición, así que
// quitar `.open` basta para que el sheet baje y recién ahí desaparezca.
// La versión anterior de este arreglo llevaba una clase `.cerrando` y un
// `transitionend`; sobraba entera.
// El campo que una hoja enfoca al abrirse. En la app espera a que la hoja
// termine de subir y no desplaza la página: si el foco llegaba antes, WebKit
// corría todo hacia arriba para mostrar un campo que todavía venía subiendo, y
// la hoja quedaba bajo la barra de estado, con el botón de cerrar fuera de la
// vista. En la web sigue como siempre.
function enfocarEnHoja(el,despues){
  if(!el)return;
  const ir=()=>{
    if(!el.isConnected)return;
    if(enAppNativa()){try{el.focus({preventScroll:true});}catch(e){el.focus();}}
    else el.focus();
    if(despues)despues();
  };
  // Solo se espera si la hoja está subiendo (recién abierta); dentro de una
  // hoja ya abierta, como Ajustes, el foco llega como antes.
  const hoja=enAppNativa()&&document.querySelector('#modal.open .modal-sheet');
  const dura=hoja?parseFloat(getComputedStyle(hoja).transitionDuration)*1000||0:0;
  const subiendo=!!(hoja&&hoja.getAnimations&&hoja.getAnimations().length);
  setTimeout(ir,subiendo?Math.max(100,dura):100);
}
function closeModal(){
  const clave=document.getElementById('cuenta-clave');
  if(clave&&typeof clave.reset==='function')clave.reset();
  // El modal conserva su HTML al cerrarse. Descarta la credencial pegada.
  const tokenCanvas=document.getElementById('s-canvas-token');
  if(tokenCanvas)tokenCanvas.value='';
  const despuesDeCancelar=alCancelarAgregarRamo;
  alAgregarRamo=null;
  alCancelarAgregarRamo=null;
  document.getElementById('modal').classList.remove('open');
  fondoInerteModal(false);
  // Si la hoja queda cerrada, los pasos de «Traer todo desde Mi UC» terminan
  // ahí (portal-uc.js): el horario o los semestres vuelven a su forma normal.
  if(typeof soltarPasosMiUC==='function')setTimeout(soltarPasosMiUC,0);
  // En el carrusel de pestañas el documento nunca se desplaza: cada pantalla
  // tiene su propio `.scroll`. Si el teclado de iPhone dejó la página corrida
  // al escribir en el modal, se devuelve a su lugar para que el dedo vuelva a
  // mover la lista y no ese desplazamiento fantasma.
  try{
    const app=document.querySelector('.app');
    const se=document.scrollingElement;
    if(app&&app.classList&&app.classList.contains('tab-mode')&&se&&se.scrollTop)se.scrollTop=0;
  }catch(e){}
  // El foco vuelve a quien abrió, salvo que ese elemento ya no exista (un
  // botón de una lista que se volvió a dibujar). Ahí se deja como está: mandarlo
  // al body a la fuerza es peor que dejarlo quieto.
  const volver=_quienAbrioModal;_quienAbrioModal=null;
  if(volver&&volver.isConnected&&typeof volver.focus==='function'&&volver!==document.body){
    try{volver.focus({preventScroll:true});}catch(e){volver.focus();}
  }
  if(despuesDeCancelar)despuesDeCancelar();
}
// En computador, hacer clic en el fondo cierra la ventana. Con mouse es el
// gesto que todo el mundo espera —la confirmación ya lo hacía— y no compite
// con nada: un clic es deliberado y no se puede disparar sin querer mientras
// alguien recorre una lista.
//
// En táctil NO, y no es un olvido. Ahí ese mismo toque es parte del gesto de
// desplazar, y cerrar al tocar fuera fue justo lo que hacía desaparecer el
// simulador a media edición (#422, #424). Un modal que se cierra solo mientras
// alguien escribe notas le borra el trabajo.
//
// Se piden las DOS mitades del clic sobre el fondo. Si alguien empieza a
// seleccionar texto dentro de la hoja y suelta el botón afuera, el navegador
// dispara igual un `click` cuyo target es el overlay: sin esta guarda,
// arrastrar para seleccionar una nota cerraría la ventana.
function punteroDeMouse(){
  try{
    return !!(typeof window!=='undefined'&&window.matchMedia&&
      window.matchMedia('(hover:hover) and (pointer:fine)').matches);
  }catch(e){return false;}
}
let _clicEmpezoEnElFondo=false;
function esElFondoDelModal(el){return !!(el&&el.id==='modal');}
function clicEnElFondo(e){
  const empezoAfuera=_clicEmpezoEnElFondo;
  _clicEmpezoEnElFondo=false;
  if(!empezoAfuera||!esElFondoDelModal(e&&e.target))return false;
  if(!punteroDeMouse())return false;
  // La confirmación se dibuja encima del modal: si está abierta, el clic es suyo.
  const conf=document.getElementById('confirm-overlay');
  if(conf&&conf.classList&&conf.classList.contains('open'))return false;
  const ov=document.getElementById('modal');
  return !!(ov&&ov.classList&&ov.classList.contains('open'));
}
document.addEventListener('mousedown',e=>{_clicEmpezoEnElFondo=esElFondoDelModal(e&&e.target);});
// Escape, el atrás de la app (que manda un Escape) y el clic con mouse en el
// fondo piden cerrar por acá. Los editores que pueden tener cambios sin guardar
// (ponderaciones, horario, reporte) preguntan antes de descartarlos (#1376); el resto
// cierra directo, como siempre.
// `pautaDraftInicial` solo existe desde que se abrió un editor de ponderaciones:
// sin él no hay borrador contra el cual comparar, así que no se pregunta.
function pedirCerrarModal(){
  if(typeof pautaManualAbierta==='function'&&pautaDraftInicial&&pautaManualAbierta())cancelarPautaManual();
  else if(typeof editorHorarioAbierto==='function'&&editorHorarioAbierto())cancelarEditorHorario();
  else if(typeof reporteAbierto==='function'&&reporteAbierto())cancelarReporte();
  else if(typeof ajustesSinGuardar==='function'&&ajustesSinGuardar())
    showConfirm('¿Salir sin guardar?','Cambiaste datos en Ajustes y todavía no los guardas.',closeModal,{label:'Salir sin guardar',focusCancel:true});
  else closeModal();
}
document.addEventListener('click',e=>{if(clicEnElFondo(e))pedirCerrarModal();});

// En iPhone, la hoja también se cierra bajándola con el dedo desde la barra de
// arriba (HIG, Sheets; decisión de Lucas, 2026-12-24). El gesto anterior nacía
// en cualquier parte, competía con recorrer la lista y cerraba a media edición;
// este nace solo en la barra y, si ya se escribió o eligió algo, la hoja cede un
// poco y vuelve. Cierra con la misma X, así que pregunta lo mismo que ella.
function prepararArrastreDeHoja(){
  if(typeof enAppIOS!=='function'||!enAppIOS())return;
  const ov=document.getElementById('modal'),hoja=ov&&ov.querySelector('.modal-sheet');
  if(!hoja)return;
  let tocada=false,g=null,velo=null,claro=0,bajando=false,abierta=ov.classList.contains('open');
  const quieto=()=>window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const confirma=()=>!!hoja.querySelector('.hoja-confirmar');
  const anotar=e=>{if(e.target.type!=='search')tocada=true;};
  hoja.addEventListener('input',anotar);hoja.addEventListener('change',anotar);
  // Un «+» o una opción que es botón también arma algo que se guarda después.
  hoja.addEventListener('click',e=>{if(e.target.closest('button,[role=button]')&&!e.target.closest('.hoja-barra')&&confirma())tocada=true;});
  new MutationObserver(()=>{
    const antes=abierta;abierta=ov.classList.contains('open');
    if(!abierta){
      tocada=false;if(g)soltar(false);
      // Cerrada con la X mientras el fondo todavía se oscurecía: se aclara desde ahí.
      if(velo&&!claro){claro=1-getComputedStyle(ov,'::before').opacity;llevarVelo(1,quieto()?0:220,'cubic-bezier(.32,.72,0,1)');}
    }
    // Tras un cierre con el gesto el fondo sigue transparente: se oscurece desde ahí.
    else if(!antes){oscurecer();ov.style.pointerEvents='';}
  }).observe(ov,{attributes:true,attributeFilter:['class']});
  // El fondo oscuro se aclara junto con la hoja. Va como animación del ::before y
  // no como variable CSS: una variable repintaría la hoja entera en cada paso.
  function animarVelo(hasta,ms,easing='linear'){
    const previo=velo;
    try{velo=ov.animate({opacity:[1-claro,1-hasta]},{duration:ms,easing,fill:'both',pseudoElement:'::before'});}catch(e){velo=null;}
    if(previo)previo.cancel();
    claro=hasta;return velo;
  }
  function quitarVelo(){if(velo)velo.cancel();velo=null;claro=0;}
  // De vuelta, con el tiempo y la curva con que la hoja sube.
  const oscurecer=()=>llevarVelo(0,quieto()?0:480,'cubic-bezier(.32,.72,0,1)');
  // Al soltar parte una animación nueva desde donde quedó: reanudar la pausada con
  // otra velocidad hacía que Safari la adelantara de golpe.
  function llevarVelo(hasta,ms,easing){
    if(!velo)return;
    if(!hasta&&(!ms||!claro)){quitarVelo();return;}
    const v=animarVelo(hasta,ms,easing);
    if(v&&!hasta)v.onfinish=()=>{if(velo===v)quitarVelo();};
  }
  const mover=e=>{
    const t=e.touches[0];
    if(!g||e.touches.length>1){soltar(false);return;}
    const dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(!g.activo){
      if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
      if(dy<=Math.abs(dx)){soltar(false);return;}
      g.activo=true;g.y=t.clientY;g.alto=hoja.offsetHeight;hoja.style.transition='none';
      quitarVelo();
      if(!tocada&&animarVelo(1,1000)){velo.pause();claro=0;}
    }
    if(e.cancelable)e.preventDefault();
    const baja=Math.max(0,t.clientY-g.y),ms=Math.max(1,e.timeStamp-g.t);
    g.v=(t.clientY-g.ultimo)/ms;g.ultimo=t.clientY;g.t=e.timeStamp;
    g.baja=tocada?Math.min(28,baja*.15):baja;
    hoja.style.transform='translateY('+g.baja+'px)';
    if(velo){claro=Math.min(1,g.baja/g.alto);velo.currentTime=1000*claro;}
  };
  const fin=e=>{
    if(!g)return;
    // Un dedo que se detuvo antes de soltar ya no lleva velocidad.
    const v=e.timeStamp-g.t>80?0:g.v;
    soltar(e.type==='touchend'&&g.activo&&!tocada&&(g.baja>g.alto*.3||(v>.5&&g.baja>40)),v);
  };
  function soltar(cerrar,v){
    const previo=g;g=null;
    document.removeEventListener('touchmove',mover,{passive:false});
    document.removeEventListener('touchend',fin);document.removeEventListener('touchcancel',fin);
    if(!previo||!previo.activo)return;
    // Sin estilos propios, la transición de siempre la devuelve desde donde quedó.
    if(!cerrar){hoja.style.transition='';hoja.style.transform='';oscurecer();return;}
    // Primero termina de bajar, al ritmo del dedo, y recién ahí se cierra. Cerrar
    // ocupa al teléfono hasta una décima de segundo: hecho al soltar, la hoja se
    // quedaba pegada y reaparecía más abajo.
    const barra=hoja.querySelector('.hoja-barra'),falta=Math.max(0,previo.alto-previo.baja);
    const ms=quieto()?0:Math.round(Math.min(300,Math.max(180,v>0?2*falta/v:300)));
    const cerrarla=()=>{
      bajando=false;
      if(ov.classList.contains('open')&&barra&&barra.isConnected){
        const x=barra.querySelector('.hoja-cerrar');if(x)x.click();else pedirCerrarModal();
      }
      hoja.style.transition='';hoja.style.transform='';
      // Si en vez de cerrarse preguntó algo, la hoja vuelve a subir.
      if(ov.classList.contains('open'))oscurecer();
      // Ya no se ve nada, pero la capa tarda en irse y se comía el toque siguiente.
      else ov.style.pointerEvents='none';
    };
    if(!ms){cerrarla();return;}
    bajando=true;
    hoja.style.transition='transform '+ms+'ms cubic-bezier(.25,.5,.5,1)';hoja.style.transform='translateY(100%)';
    llevarVelo(1,ms);
    setTimeout(cerrarla,ms+20);
  }
  hoja.addEventListener('touchstart',e=>{
    if(g||bajando||e.touches.length>1||!e.target.closest('.hoja-barra')||!window.matchMedia('(max-width:767px)').matches)return;
    if(document.getElementById('confirm-overlay')?.classList.contains('open'))return;
    const t=e.touches[0];g={x:t.clientX,y:t.clientY,ultimo:t.clientY,t:e.timeStamp,v:0,baja:0,activo:false};
    document.addEventListener('touchmove',mover,{passive:false});
    document.addEventListener('touchend',fin);document.addEventListener('touchcancel',fin);
  },{passive:true});
}
try{prepararArrastreDeHoja();}catch(e){}

// Cerrar con tecla Escape (confirmación tiene prioridad sobre el modal)
// Un <div role="button"> no responde al teclado por su cuenta: el navegador solo
// le da comportamiento de botón a <button>. Sin esto, el elemento se enfoca con
// Tab, se ve enfocado, y apretar Enter no hace nada — peor que no poder llegar,
// porque promete una interacción que no ocurre.
//
// Va delegado y no atributo por atributo: en este archivo el patrón estaba
// escrito de tres formas distintas —con onkeydown, sin él, y sin tabindex— y
// cada elemento nuevo repetía el olvido. Espacio además de Enter, porque un
// botón de verdad responde a los dos.
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  const el=e.target&&e.target.closest&&e.target.closest('[role="button"]');
  if(!el||el.tagName==='BUTTON'||el.tagName==='A'||el.disabled)return;
  // Un campo dentro de la tarjeta se queda con su tecla: Enter en un input es
  // enviar, no activar el contenedor.
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  e.preventDefault();
  el.click();
});

// Una hoja abierta conserva el recorrido del teclado dentro de sus controles.
// La confirmación de encima tiene su propio recorrido y toma la prioridad.
document.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const modal=document.getElementById('modal');
  const confirmacion=document.getElementById('confirm-overlay');
  if(!modal.classList.contains('open')||confirmacion.classList.contains('open'))return;
  const controles=[...modal.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')]
    .filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
  const i=controles.indexOf(document.activeElement);
  if(controles.length&&(i<0||(e.shiftKey?i===0:i===controles.length-1))){
    e.preventDefault();
    controles[e.shiftKey?controles.length-1:0].focus({preventScroll:true});
  }
});

// Enter o Tab en una casilla de nota guarda y salta a la siguiente (Shift+Tab,
// a la anterior). Guardar repinta la ficha entera (renderRamo) y el foco caía
// al body: quien llenaba varias notas seguidas tenía que volver a tocar cada
// casilla. Tab solo se intercepta si la nota cambió; si no, no hay repintado y
// el orden nativo sirve.
const CAMPO_NOTA_FICHA='#screen-ramo input.eval-row-input';
function casillasFicha(){return [...document.querySelectorAll('#screen-ramo .eval-row-input,#screen-ramo .nota-en-fila')];}
function irACasilla(sig){
  if(!sig)return;
  // Una evaluación pendiente es un botón. Con el foco ahí, la nota siguiente se
  // tecleaba sin campo que la recibiera y se perdía sin aviso; el Enter solo
  // abría la casilla vacía (#1376). Se abre su campo, igual que al tocarla.
  if(sig.matches('button.nota-en-fila'))sig.click();
  else{sig.focus();if(sig.select)sig.select();}
}
document.addEventListener('keydown',e=>{
  const el=e.target;
  if(!el.matches||!el.matches(CAMPO_NOTA_FICHA))return;
  if(e.key!=='Enter'&&!(e.key==='Tab'&&el.value!==el.defaultValue))return;
  e.preventDefault();
  const i=casillasFicha().indexOf(el);
  el.blur(); // dispara onchange → setSlotNota/setDirectNota → renderRamo
  irACasilla(casillasFicha()[i+(e.shiftKey?-1:1)]);
});
// Tocar otra casilla con una nota recién escrita: soltar el campo la guardaba y
// repintaba la ficha ANTES del clic, así que el botón tocado ya no existía y
// había que tocar dos veces por cada nota. Ahora el toque no suelta el campo
// (mousedown); en el clic se guarda y se sigue en la casilla nueva. Va en el
// clic, y no después, porque el iPhone solo abre el teclado dentro del toque.
function notaFichaSinGuardar(){
  const a=document.activeElement;
  return a&&a.matches&&a.matches(CAMPO_NOTA_FICHA)&&a.value!==a.defaultValue?a:null;
}
function controlDeFicha(t){return t&&t.closest?t.closest('#screen-ramo button,#screen-ramo input,#screen-ramo [role="button"]'):null;}
const firmaControl=el=>['data-accion','data-args','onclick'].map(a=>el.getAttribute(a)||'').join('|');
document.addEventListener('mousedown',e=>{
  const campo=notaFichaSinGuardar(),destino=campo&&controlDeFicha(e.target);
  if(destino&&destino!==campo)e.preventDefault();
});
document.addEventListener('click',e=>{
  const campo=notaFichaSinGuardar(),destino=campo&&controlDeFicha(e.target);
  if(!destino||destino===campo)return;
  e.preventDefault();e.stopImmediatePropagation();
  const i=casillasFicha().indexOf(destino),firma=firmaControl(destino);
  campo.blur();
  // Una nota que no se pudo leer sigue en su campo, con el aviso a la vista.
  if(campo.isConnected){campo.focus({preventScroll:true});return;}
  if(i>=0)irACasilla(casillasFicha()[i]);
  else if(destino.isConnected)destino.click();
  else if(firma!=='||')[...document.querySelectorAll('#screen-ramo button,#screen-ramo input,#screen-ramo [role="button"]')].find(x=>firmaControl(x)===firma)?.click();
},true);
// Al entrar a una nota ya puesta queda seleccionada: lo que se escribe la
// reemplaza. Antes el cursor caía en medio del número y un 6 sobre un 4,2 se
// guardaba como 4,62 sin aviso. El segundo toque pone el cursor, como siempre.
let _notaRecienEnfocada=null;
function seleccionarNota(el){try{el.setSelectionRange(0,el.value.length);}catch(e){}}
document.addEventListener('focusin',e=>{
  const el=e.target;_notaRecienEnfocada=null;
  // Lo mismo en las hojas: un 25 sobre un 20 % quedaba en 2025 y se leía 100 %.
  const cifraDeHoja=el.matches?.('#modal input:is([inputmode="decimal"],[inputmode="numeric"])');
  if(!cifraDeHoja&&!el.matches?.(CAMPO_NOTA_FICHA))return;
  _notaRecienEnfocada=el;seleccionarNota(el);
  if(cifraDeHoja)return;
  // En Android la tecla «siguiente» sin esto se salta las evaluaciones
  // pendientes, que son botones; con esto llega como Enter.
  el.enterKeyHint=casillasFicha().at(-1)===el?'done':'next';
});
document.addEventListener('click',e=>{
  if(!_notaRecienEnfocada||e.target!==_notaRecienEnfocada)return;
  _notaRecienEnfocada=null;
  if(e.target.selectionStart===e.target.selectionEnd)seleccionarNota(e.target);
},true);
// «55» se lee como 5,5 (parseNota): se muestra así mientras se escribe, para que
// lo que se ve sea lo que se guarda. Así también se llega a 5,14 sin la coma.
document.addEventListener('input',e=>{
  const el=e.target;
  if(!el.matches||!el.matches('.eval-row-input,[data-sim-id],#m-nota-val')||el.closest('.eval-puntos')||el.dataset.puntos)return;
  if(!/^insert/.test(e.inputType||'')||!/^\d\d$/.test(el.value)||el.selectionStart!==2||escalaNotas().max>=10||isNaN(parseNota(el.value)))return;
  el.value=el.value[0]+','+el.value[1];el._comaPuesta=true;
});
// Cambiar el valor desde el código puede dejar sin avisar el `change` que guarda.
document.addEventListener('change',e=>{if(e.target)e.target._comaPuesta=false;},true);
document.addEventListener('focusout',e=>{
  const el=e.target;
  if(el&&el._comaPuesta&&el.isConnected&&el.hasAttribute('data-al-cambiar')&&el.value!==el.defaultValue)el.dispatchEvent(new Event('change',{bubbles:true}));
});
document.addEventListener('keydown',e=>{
  const conf=document.getElementById('confirm-overlay');
  if(e.key==='Tab'&&conf.classList.contains('open')){
    const botones=[...conf.querySelectorAll('button:not(:disabled)')];
    const i=botones.indexOf(document.activeElement);
    if(botones.length&&(i<0||(e.shiftKey?i===0:i===botones.length-1))){
      e.preventDefault();
      botones[e.shiftKey?botones.length-1:0].focus({preventScroll:true});
    }
    return;
  }
  if(e.key!=='Escape')return;
  if(conf.classList.contains('open'))closeConfirm();
  else if(document.getElementById('modal').classList.contains('open')){
    // En los editores de ponderaciones y de horario Escape es Cancelar:
    // pregunta si hay cambios.
    pedirCerrarModal();
  }
});

// Con qué se está usando la app: data-entrada="toque" en <html> desde que se
// toca (dedo o mouse) hasta que se navega con el teclado. styles.css lo usa para
// no pintar el anillo de foco cuando es la app, y no la persona, quien mueve el
// foco. Escribir en un campo no cuenta como navegar: el teclado del teléfono
// también manda keydown.
function seguirEntrada(){
  const raiz=document.documentElement;
  if(!raiz||!raiz.dataset)return;
  const toque=()=>{if(raiz.dataset.entrada!=='toque')raiz.dataset.entrada='toque';};
  document.addEventListener('pointerdown',toque,{capture:true,passive:true});
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||/^(Shift|Control|Alt|Meta|CapsLock|Unidentified)$/.test(e.key))return;
    const el=e.target,escribe=!!(el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))&&!/^(checkbox|radio|range|file|button|submit)$/.test(el.type));
    if(e.key==='Tab'||!escribe)delete raiz.dataset.entrada;
  },true);
  // Un teléfono parte en «toque»: ahí la app enfoca títulos antes del primer toque.
  if(typeof matchMedia==='function'&&matchMedia('(hover:none) and (pointer:coarse)').matches)toque();
}

if(typeof document!=='undefined'&&typeof document.addEventListener==='function')seguirEntrada();
