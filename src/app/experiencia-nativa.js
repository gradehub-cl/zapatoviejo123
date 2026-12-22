// Ajustes de interacción de WKWebView. La web no instala listeners ni plugins.
let _aparienciaNativa=null,_errorHapticoHasta=0;
function sincronizarAparienciaNativa(){
  if(!enAppNativa())return;
  const oscuro=prefersDark(),estilo=oscuro?'DARK':'LIGHT';
  if(_aparienciaNativa===estilo)return;_aparienciaNativa=estilo;
  const p=window.Capacitor.Plugins||{};
  // Ambos estilos nombran el fondo: DARK usa texto claro en la barra.
  try{p.StatusBar?.setStyle({style:estilo}).catch(()=>{});}catch(e){}
  try{p.Keyboard?.setStyle({style:estilo}).catch(()=>{});}catch(e){}
}
function avisoErrorNativo(){
  if(!enAppNativa()||Date.now()<_errorHapticoHasta)return;
  _errorHapticoHasta=Date.now()+500;vibrar('error');
}
function ajustarCampoNativo(el){
  // Un binario anterior conserva la compensación web hasta reinstalar.
  if(!enAppNativa()||!window.Capacitor.Plugins?.Keyboard)return false;
  const vp=window.visualViewport;
  const abajo=Math.min(window.innerHeight,(vp?.offsetTop||0)+(vp?.height||window.innerHeight))-16;
  // Solo el contenedor de contenido: scrollIntoView también movía la página.
  let cont=el.parentElement;
  while(cont&&cont!==document.body){
    const css=getComputedStyle(cont);
    if(/auto|scroll/.test(css.overflowY)&&cont.scrollHeight>cont.clientHeight)break;
    cont=cont.parentElement;
  }
  if(!cont||cont===document.body)return true;
  const barra=cont.querySelector('.hoja-barra'),r=el.getBoundingClientRect();
  const arriba=Math.max(cont.getBoundingClientRect().top,barra?.getBoundingClientRect().bottom||0)+16;
  if(r.bottom>abajo)cont.scrollTop+=r.bottom-abajo;
  else if(r.top<arriba)cont.scrollTop+=r.top-arriba;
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
(function prepararInteraccionNativa(){
  if(!enAppNativa()||typeof MutationObserver==='undefined'||typeof requestAnimationFrame!=='function')return;
  const alFoco=()=>{const el=document.activeElement;if(el?.matches('input,textarea,select,[contenteditable=true]'))ajustarCampoNativo(el);};
  const alTeclado=(visible)=>{document.documentElement.classList.toggle('nativa-teclado',visible);requestAnimationFrame(alFoco);};
  const k=window.Capacitor.Plugins?.Keyboard;
  try{
    k?.addListener('keyboardWillShow',()=>alTeclado(true))?.catch(()=>{});
    k?.addListener('keyboardDidShow',alFoco)?.catch(()=>{});
    k?.addListener('keyboardWillHide',()=>alTeclado(false))?.catch(()=>{});
    k?.addListener('keyboardDidHide',()=>alTeclado(false))?.catch(()=>{});
  }catch(e){}
  window.addEventListener('keyboardWillHide',()=>alTeclado(false));
  window.addEventListener('keyboardDidHide',()=>alTeclado(false));
  window.visualViewport?.addEventListener('resize',alFoco);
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
  const app=document.querySelector('.app');if(app)obs.observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('online',programar);window.addEventListener('offline',programar);
  document.addEventListener('focusin',e=>{
    if(!e.target.matches?.('input,textarea,select'))return;
    if(parseFloat(getComputedStyle(e.target).fontSize)<16)e.target.style.fontSize='16px';
  });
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
async function compartirAndroid({title,text,url,files}={}){
  const datos={titulo:title||'',texto:[text,url].filter(Boolean).join(' ')};
  const archivo=files&&files[0];
  if(archivo){
    datos.nombre=archivo.name;datos.tipo=(archivo.type||'application/octet-stream').split(';')[0];
    datos.base64=await new Promise((ok,mal)=>{
      const r=new FileReader();
      r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>mal(r.error);
      r.readAsDataURL(archivo);
    });
  }
  await pluginCompartir().compartir(datos);
}
if(typeof navigator!=='undefined'&&pluginCompartir()&&typeof navigator.share!=='function'){
  navigator.canShare=d=>!d?.files||d.files.length===1;
  navigator.share=compartirAndroid;
}
// Guarda un archivo armado en el teléfono. Devuelve false si no se pudo: las
// versiones de Android sin el plugin no tienen cómo, y se dice.
function guardarArchivo(blob,nombre){
  if(enAppNativa()&&!enAppIOS()){
    if(!pluginCompartir()){showToast('Tu versión de la app no puede guardar archivos. Se arregla con la próxima actualización de Google Play.',true);return false;}
    compartirAndroid({files:[new File([blob],nombre,{type:blob.type})]}).catch(()=>showToast('No pudimos preparar el archivo',true));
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
    ||!!document.querySelector('#menu-flotante,#user-menu.open,.confirm-overlay.open,#modal.open');
}
function atrasAndroid(puedeVolver){
  if(capaAbiertaNativa()){
    (document.activeElement||document).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    return 'capa';
  }
  if(document.getElementById('screen-ramo')?.classList.contains('active')){
    showTab(NAV_TABS.includes(currentTab)?currentTab:'home');
    return 'ramo';
  }
  if(puedeVolver){history.back();return 'historial';}
  const app=window.Capacitor?.Plugins?.App;
  if(app&&typeof app.minimizeApp==='function')app.minimizeApp();
  return 'fondo';
}
