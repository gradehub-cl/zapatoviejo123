// Ajustes de interacción de WKWebView. La web no instala listeners ni plugins.
let _aparienciaNativa=null,_errorHapticoHasta=0;
function sincronizarAparienciaNativa(){
  if(!enAppNativa())return;
  const oscuro=prefersDark(),estilo=oscuro?'DARK':'LIGHT';
  if(_aparienciaNativa===estilo)return;_aparienciaNativa=estilo;
  const p=window.Capacitor.Plugins||{};
  // Ambos estilos nombran el fondo: DARK usa texto claro en la barra.
  // En Android StatusBar cambia solo la barra de arriba: con GradeHub en oscuro
  // y el teléfono en claro, los botones de abajo quedaban oscuros sobre oscuro,
  // y al girar el teléfono SystemBars reponía también la de arriba.
  try{(!enAppIOS()&&p.SystemBars||p.StatusBar)?.setStyle({style:estilo}).catch(()=>{});}catch(e){}
  try{p.Keyboard?.setStyle({style:estilo}).catch(()=>{});}catch(e){}
}
function avisoErrorNativo(){
  if(!enAppNativa()||Date.now()<_errorHapticoHasta)return;
  _errorHapticoHasta=Date.now()+500;vibrar('error');
}
// Alto del teclado que viene subiendo. iOS avisa al partir la animación, pero
// la página recién se achica ~0,2 s después de que termina: el campo quedaba
// tapado y saltaba al final. Con el alto anotado, sube junto con el teclado.
let _tecladoSubiendo=0,_prestadoAlTeclado=null,_alCambiarAlto=null,_altoConPrestado=0;
function prestarAltoAlTeclado(cont,alto){
  if(cont&&cont===_prestadoAlTeclado)return;
  if(_prestadoAlTeclado){_alCambiarAlto?.unobserve(_prestadoAlTeclado);_prestadoAlTeclado.style.paddingBottom='';_prestadoAlTeclado=null;}
  if(!cont||!alto)return;
  // Al final del contenido no hay contra qué empujar: se le presta el alto que
  // el teclado va a tapar, y se devuelve cuando la página ya se achicó.
  cont.style.paddingBottom=(parseFloat(getComputedStyle(cont).paddingBottom)||0)+alto+'px';
  _prestadoAlTeclado=cont;_altoConPrestado=cont.getBoundingClientRect().height;_alCambiarAlto?.observe(cont);
}
function ajustarCampoNativo(el){
  // Un binario anterior conserva la compensación web hasta reinstalar.
  if(!enAppNativa()||!window.Capacitor.Plugins?.Keyboard)return false;
  const vp=window.visualViewport;
  const fondo=Math.min(window.innerHeight,(vp?.offsetTop||0)+(vp?.height||window.innerHeight));
  // Solo el contenedor de contenido: scrollIntoView también movía la página.
  let cont=el.parentElement;
  while(cont&&cont!==document.body){
    const css=getComputedStyle(cont);
    if(/auto|scroll/.test(css.overflowY)&&(_tecladoSubiendo||cont.scrollHeight>cont.clientHeight))break;
    cont=cont.parentElement;
  }
  if(!cont||cont===document.body)return true;
  const caja=cont.getBoundingClientRect(),barra=cont.querySelector('.hoja-barra'),r=el.getBoundingClientRect();
  // La lista puede terminar antes que la pantalla y cortar el campo. Mientras el
  // teclado sube, ese margen se conserva solo si la lista llega casi hasta abajo,
  // y sin la zona del indicador de inicio, que con teclado desaparece.
  let margen=Math.max(0,fondo-caja.bottom);
  if(_tecladoSubiendo)margen=margen>100?0:Math.max(0,margen-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue?.('--nativa-abajo'))||0));
  const abajo=fondo-margen-_tecladoSubiendo-16;
  const arriba=Math.max(caja.top,barra?.getBoundingClientRect().bottom||0)+16;
  const mover=r.bottom>abajo?r.bottom-abajo:r.top<arriba?r.top-arriba:0;
  if(!mover)return true;
  if(!_tecladoSubiendo){cont.scrollTop+=mover;return true;}
  prestarAltoAlTeclado(cont,_tecladoSubiendo);
  // Destino fijo: esto corre más de una vez mientras sube, y sumar se pasaba.
  cont.scrollTo({top:cont.scrollTop+mover,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  return true;
}
function actualizarConexionNativa(){
  if(!enAppNativa())return;
  let aviso=document.getElementById('nativa-sin-red');
  const propia=typeof currentUser!=='undefined'&&currentUser&&getCacheOwner()===currentUser.id;
  const sinRed=navigator.onLine===false&&propia&&S.onboardingDone;
  if(!aviso&&!sinRed)return;
  if(!aviso){aviso=document.createElement('p');aviso.id='nativa-sin-red';aviso.className='nativa-conexion';aviso.setAttribute('role','status');aviso.textContent='Sin conexión · tus cambios quedan en este '+(enAppIOS()?'iPhone':'teléfono')+'.';}
  const pantalla=document.querySelector('#screen-ramo.active')||document.getElementById('screen-'+currentTab);
  const contenido=pantalla?.querySelector('.scroll');
  if(contenido&&aviso.parentElement!==contenido)contenido.prepend(aviso);
  aviso.hidden=!sinRed;
}
// Volver arriba, como en cualquier app de iOS: tocando la hora (la barra de
// estado) o la pestaña en la que ya se está. Cada pantalla se desplaza en su
// propio contenedor, y el gesto del sistema solo conoce el de la página.
function subirAlInicio(){
  if(document.querySelector('.confirm-overlay.open,.wrapped'))return false;
  const hoja=document.querySelector('#modal.open .modal-sheet');
  const pantalla=document.querySelector('#screen-ramo.active')||document.getElementById('screen-'+currentTab);
  // Una hoja puede llevar su propia lista (el simulador, el buscador de ramos).
  const zona=hoja?[hoja,...hoja.querySelectorAll('.sim-cats,.cat-results,.px-col')].find(z=>z.scrollTop>0):pantalla?.querySelector('.scroll');
  if(!zona||zona.scrollTop<=0)return false;
  zona.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  return true;
}
// Tocar la pestaña activa deshace un paso a la vez: sale del ramo, sale del
// grupo de Amigos, sube al inicio. Antes la repintaba y no pasaba nada.
function repetirPestana(){
  if(document.getElementById('screen-ramo')?.classList.contains('active')){goHome();return true;}
  const volver=currentTab==='amigos'&&document.querySelector('#screen-amigos .amigos-volver');
  if(volver){volver.click();return true;}
  return ['home','agenda','amigos','stats','perfil'].includes(currentTab)&&subirAlInicio();
}
if(typeof document!=='undefined'&&typeof document.getElementById==='function'){
  const barra=document.getElementById('bottom-nav');
  if(barra&&typeof barra.addEventListener==='function')barra.addEventListener('click',e=>{
    if(!e.defaultPrevented&&e.target.closest?.('.nav-item.active')&&repetirPestana()){e.stopPropagation();e.preventDefault();}
  },true);
}
(function prepararInteraccionNativa(){
  if(!enAppNativa()||typeof MutationObserver==='undefined'||typeof requestAnimationFrame!=='function')return;
  const alFoco=()=>{const el=document.activeElement;if(el?.matches('input,textarea,select,[contenteditable=true]'))ajustarCampoNativo(el);};
  const llego=()=>{_tecladoSubiendo=0;prestarAltoAlTeclado(null);};
  const alTeclado=(visible)=>{document.documentElement.classList.toggle('nativa-teclado',visible);if(!visible)llego();requestAnimationFrame(alFoco);};
  const k=window.Capacitor.Plugins?.Keyboard;
  try{
    k?.addListener('keyboardWillShow',info=>{
      // Solo si la página todavía no se achicó (cambiar de un teclado a otro).
      if(enAppIOS()&&!document.documentElement.classList.contains('nativa-teclado'))_tecladoSubiendo=Math.max(0,Math.round(info?.keyboardHeight||0));
      alTeclado(true);
    })?.catch(()=>{});
    k?.addListener('keyboardDidShow',alFoco)?.catch(()=>{});
    k?.addListener('keyboardWillHide',()=>alTeclado(false))?.catch(()=>{});
    k?.addListener('keyboardDidHide',()=>alTeclado(false))?.catch(()=>{});
  }catch(e){}
  window.addEventListener('keyboardWillHide',()=>alTeclado(false));
  window.addEventListener('keyboardDidHide',()=>alTeclado(false));
  // La página se entera del teclado en dos tiempos: primero lo visible y, unos
  // 70 ms después, el alto de las hojas (100dvh). El espacio prestado se devuelve
  // recién ahí: antes, la última nota de una lista larga caía detrás del teclado.
  const achicada=()=>{llego();alFoco();};
  // Una hoja se achica un cuadro o dos después que `.app`. Devolverlo antes le
  // quita el piso al campo, que baja y vuelve a subir. Y observar una hoja avisa
  // una vez de inmediato, con el teclado recién partiendo: ahí tampoco.
  const alCambiarAlto=()=>{
    // Basta que haya empezado a achicarse: lo prestado puede ser más alto que lo
    // que le queda, y entonces nunca terminaría de caber.
    const vp=window.visualViewport,caja=_prestadoAlTeclado?.getBoundingClientRect();
    if(caja&&vp&&(_tecladoSubiendo||(caja.height>=_altoConPrestado-1&&caja.bottom>vp.offsetTop+vp.height+1)))return;
    achicada();
  };
  window.visualViewport?.addEventListener('resize',()=>{_tecladoSubiendo=0;alFoco();if(_prestadoAlTeclado)setTimeout(achicada,400);});
  window.addEventListener('statusTap',subirAlInicio);
  document.addEventListener('invalid',avisoErrorNativo,true);
  // Solo un cambio de selección; pulsar un botón cualquiera no hace nada.
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[role=tab],button[aria-pressed]');
    if(!b||b.disabled||b.classList.contains('password-toggle'))return;
    const antes=b.getAttribute('aria-selected')||b.getAttribute('aria-pressed');
    requestAnimationFrame(()=>{if(b.isConnected&&antes!==(b.getAttribute('aria-selected')||b.getAttribute('aria-pressed')))vibrar('seleccion');});
  },true);
  let pendiente=false;
  const repasar=()=>{
    pendiente=false;sincronizarAparienciaNativa();actualizarConexionNativa();
    // Al volver o cerrar una hoja, WebKit puede conservar el campo oculto
    // como first responder. Se cierra el teclado, sin mover la nueva pantalla.
    const foco=document.activeElement;
    if(document.documentElement.classList.contains('nativa-teclado')&&
      (!foco?.matches('input,textarea,select,[contenteditable=true]')||!foco.getClientRects().length)){
      alTeclado(false);foco?.blur();try{k?.hide()?.catch(()=>{});}catch(e){}
    }
    // Una URL/correo escrito se copia; un botón «Abrir» no se vuelve seleccionable.
    document.querySelectorAll('a[href]').forEach(a=>{
      const copiable=/^(https?:\/\/|[^\s@]+@[^\s@]+\.[^\s@]+$)/i.test(a.textContent.trim());
      if(a.classList.contains('nativa-copiable')!==copiable)a.classList.toggle('nativa-copiable',copiable);
    });
  };
  const programar=()=>{if(!pendiente){pendiente=true;requestAnimationFrame(repasar);}};
  const obs=new MutationObserver(programar);
  obs.observe(document.documentElement,{attributes:true,attributeFilter:['data-modo','style']});
  const app=document.querySelector('.app');
  if(app&&typeof ResizeObserver!=='undefined'){_alCambiarAlto=new ResizeObserver(alCambiarAlto);_alCambiarAlto.observe(app);}
  if(app)obs.observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('online',programar);window.addEventListener('offline',programar);
  document.addEventListener('focusin',e=>{
    if(!e.target.matches?.('input,textarea,select'))return;
    if(parseFloat(getComputedStyle(e.target).fontSize)<16)e.target.style.fontSize='16px';
    barraNumerica(e.target);teclaDeCierre(e.target);
  });
  // El teclado numérico no trae ninguna tecla para cerrarlo, y en un texto largo
  // esa tecla baja de línea y el botón de enviar queda tapado. Con esos campos se
  // muestra la barra de iOS (anterior, siguiente y listo); con los demás basta la
  // tecla de abajo a la derecha. Se pide al tocar, antes de que llegue el foco.
  const barraNumerica=el=>{
    if(!enAppIOS()||!el?.matches?.('input,textarea'))return;
    const si=el.tagName==='TEXTAREA'||/^(numeric|decimal|tel)$/.test(el.inputMode)||/^(number|tel)$/.test(el.type);
    if(si!==_barraNumerica){_barraNumerica=si;try{k?.setAccessoryBarVisible({isVisible:si})?.catch(()=>{});}catch(e){}}
  };
  let _barraNumerica=false;
  document.addEventListener('touchstart',e=>barraNumerica(e.target.closest?.('label')?.control||e.target),{passive:true,capture:true});
  // Buscar u OK cierra el teclado, salvo que el campo ya haga algo con Enter.
  const conEnterPropio=el=>!!(el.form||el.onkeydown||el.onkeyup||el.onkeypress);
  function teclaDeCierre(el){
    if(el.tagName==='INPUT'&&!el.enterKeyHint&&!conEnterPropio(el))el.enterKeyHint=el.type==='search'?'search':'done';
  }
  document.addEventListener('keydown',e=>{
    const el=e.target;
    if(e.key!=='Enter'||e.isComposing||el.tagName!=='INPUT'||conEnterPropio(el))return;
    setTimeout(()=>{if(!e.defaultPrevented&&document.activeElement===el)el.blur();},0);
  });
  // Un dedo que desplaza no está eligiendo la fila que tocó: pierde el realce
  // apenas se mueve la lista. El próximo toque parte de cero.
  const desplaza=v=>{const c=document.documentElement.classList;if(c.contains('nativa-desplazando')!==v)c.toggle('nativa-desplazando',v);};
  // Y si venía de buscar, quiere ver los resultados: el teclado se guarda, como en
  // Ajustes o Contactos. Solo con el dedo en la pantalla, no cuando el campo se acomoda.
  let dedo=false;
  const soltar=e=>{dedo=e.touches.length>0;};
  document.addEventListener('touchstart',()=>{dedo=true;desplaza(false);},{capture:true,passive:true});
  document.addEventListener('touchend',soltar,{capture:true,passive:true});
  document.addEventListener('touchcancel',soltar,{capture:true,passive:true});
  document.addEventListener('scroll',e=>{
    desplaza(true);
    const campo=document.activeElement;
    if(dedo&&campo?.type==='search'&&e.target!==campo)campo.blur();
  },{capture:true,passive:true});
  document.addEventListener('pointercancel',()=>desplaza(true),true);
  programar();
})();

// Android: su WebView no trae navigator.share ni guarda descargas, así que
// «Compartir» del Wrapped y exportar el calendario no hacían nada, y los links
// solo se copiaban. El plugin abre la hoja de compartir del sistema; con
// navigator.share definido acá, cada pantalla lo usa como en el iPhone.
// El iPhone tiene uno del mismo nombre con otros métodos (wrapped-compartir.js).
function pluginCompartir(){
  return enAppNativa()&&!enAppIOS()&&window.Capacitor.Plugins?.GradeHubCompartir||null;
}
async function datosArchivoAndroid(archivo,nombre=archivo.name){
  const base64=await new Promise((ok,mal)=>{
    const r=new FileReader();
    r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>mal(r.error);
    r.readAsDataURL(archivo);
  });
  return {nombre,tipo:(archivo.type||'application/octet-stream').split(';')[0],base64};
}
async function compartirAndroid({title,text,url,files}={}){
  const datos={titulo:title||'',texto:[text,url].filter(Boolean).join(' ')};
  if(files&&files[0])Object.assign(datos,await datosArchivoAndroid(files[0]));
  await pluginCompartir().compartir(datos);
}
// Una imagen queda en la galería (desde el versionCode 4 y Android 10). Si no
// se puede, se abre la hoja de compartir, como con cualquier otro archivo.
async function guardarEnAndroid(blob,nombre){
  const plugin=pluginCompartir();
  if(/^image\//.test(blob.type)&&typeof plugin.guardarImagen==='function'){
    try{await plugin.guardarImagen(await datosArchivoAndroid(blob,nombre));showToast('Imagen guardada en tu galería');return;}catch(e){}
  }
  await compartirAndroid({files:[new File([blob],nombre,{type:blob.type})]});
}
if(typeof navigator!=='undefined'&&pluginCompartir()&&typeof navigator.share!=='function'){
  navigator.canShare=d=>!d?.files||d.files.length===1;
  navigator.share=compartirAndroid;
}
// Guarda un archivo armado en el teléfono. Devuelve false si no se pudo: las
// versiones de Android sin el plugin no tienen cómo, y se dice.
function guardarArchivo(blob,nombre){
  if(enAppNativa()&&!enAppIOS()){
    if(!pluginCompartir()){
      showToast('Para compartir o guardar esto, actualiza GradeHub.',true,{etiqueta:'Actualizar',alTocar:()=>abrirFuera(WRAPPED_TIENDA_ANDROID)});
      return false;
    }
    guardarEnAndroid(blob,nombre).catch(()=>showToast('No pudimos preparar el archivo',true));
    return true;
  }
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=nombre;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  return true;
}

// Android: el botón o gesto «atrás» del sistema. Sin escucharlo, Capacitor
// cierra la app aunque haya una hoja abierta. Lo que está encima se cierra
// igual que con Escape (cada capa ya sabe hacerlo, con su aviso de cambios sin
// guardar); después se sale del ramo como con el gesto del iPhone, se recorre
// el historial de vistas y, al final, la app se va al fondo sin cerrarse.
function capaAbiertaNativa(){
  if(typeof _wrapped!=='undefined'&&_wrapped)return true;
  const herramientas=document.getElementById('herramientas-menu');
  return !!(herramientas&&!herramientas.hidden)
    ||!!document.querySelector('#menu-flotante,#user-menu.open,.confirm-overlay.open,.tuto,#encuesta-hoja,.cc:not([hidden]),#modal.open');
}
// Una hoja con pasos (una sección de Ajustes, la ficha de un profe) ya trae su
// botón para volver al anterior: Atrás hace lo mismo en vez de cerrarla entera.
function botonVolverHoja(){
  if(document.querySelector('#menu-flotante,#user-menu.open,.confirm-overlay.open,.tuto'))return null;
  return [...document.querySelectorAll('#modal.open #modal-content button')].find(b=>!b.disabled&&b.getClientRects().length
    &&(b.matches('.settings-back,[data-rc-cancelar]')||/^(←\s*)?(Volver|Atrás)$/.test(b.textContent.trim())))||null;
}
function atrasAndroid(puedeVolver){
  const activa=id=>!!document.getElementById(id)?.classList.contains('active');
  // Un <dialog> (el QR para compartir) está sobre todo lo demás y no escucha
  // la tecla Escape simulada.
  const dialogo=[...document.querySelectorAll('dialog[open]')].pop();
  if(dialogo){dialogo.close();return 'dialogo';}
  const paso=botonVolverHoja();
  if(paso){paso.click();return 'paso';}
  if(capaAbiertaNativa()){
    // Desde la capa cuando el foco no está en ella: su oyente es local.
    const capa=document.querySelector('.cc:not([hidden])'),foco=document.activeElement;
    (capa&&!capa.contains(foco)?capa:foco||document).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    return 'capa';
  }
  // El paseo inicial y el onboarding vuelven un paso. En el primero, «Atrás»
  // del onboarding cierra sesión: el botón del sistema no llega a eso.
  const paseo=document.getElementById('bienvenida');
  if(paseo){
    if(Number(paseo.dataset.paso)>0){paseo.querySelector('[data-bv=atras]').click();return 'paso';}
  }else if(activa('screen-onboard')){
    if(obPasos().indexOf(obStep)>0){obBack();return 'paso';}
  }else if(!activa('screen-auth')&&!activa('screen-reset')){
    if(activa('screen-ramo')){
      showTab(NAV_TABS.includes(currentTab)?currentTab:'home');
      return 'ramo';
    }
    // Un grupo o las solicitudes, dentro de Amigos.
    const volver=currentTab==='amigos'&&document.querySelector('#screen-amigos .amigos-volver');
    if(volver){volver.click();return 'paso';}
    // Las vistas de los paneles de profesor y admin dejan historial; las
    // pestañas no. Desde otra pestaña se vuelve a la primera, como en
    // cualquier app de Android, y recién desde ahí se sale.
    if(puedeVolver&&history.state?.nav===currentTab){history.back();return 'historial';}
    const inicio=pestanaInicial();
    if(currentTab!==inicio&&NAV_TABS.includes(inicio)){showTab(inicio);return 'inicio';}
  }
  const app=window.Capacitor?.Plugins?.App;
  if(app&&typeof app.minimizeApp==='function')app.minimizeApp();
  return 'fondo';
}

// Android: `capture` en un campo de archivo abre la cámara solo si el manifiesto
// la declara en <queries>, desde el versionCode 3. En los anteriores abriría la
// galería, así que el botón «Sacar foto» no se ofrece.
let _compilacionAndroid=0;
if(typeof window!=='undefined'&&enAppNativa()&&!enAppIOS()){
  try{window.Capacitor.Plugins.App.getInfo().then(i=>{_compilacionAndroid=Number(i&&i.build)||0;}).catch(()=>{});}catch(e){}
}
function camaraAndroid(){return _compilacionAndroid>=3;}
// Android filtra por el tipo que declara cada app, no por la extensión: un .ics
// bajado de Drive, WhatsApp o Mi UC suele venir como binario genérico y salía
// en gris, imposible de elegir. El archivo se revisa igual al leerlo.
function aceptaIcs(accept){
  return /Android/i.test(typeof navigator!=='undefined'&&navigator.userAgent||'')?accept+',application/octet-stream':accept;
}
