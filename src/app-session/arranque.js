const VIAJE_ARRANQUE_MS=500,VIAJE_ARRANQUE_CURVA='cubic-bezier(.45,0,.15,1)';
const RESPIRO_MS=1600; // una respiración: el 1.6s de .arr-arriba en styles.css
function quitarArranque(){
  const a=typeof document!=='undefined'&&document.getElementById&&document.getElementById('arranque');
  if(!a||!a.classList||typeof a.classList.add!=='function')return; // los tests usan elementos de mentira
  // Cuando la app carga rápido, el splash nativo todavía tapa la vista web, que
  // recién se está dibujando: sacarlo de una dejaba un cuadro en blanco, y con
  // su desvanecido quedaba un segundo logo quieto al centro. Se espera a que la
  // web esté en pantalla, se saca el splash (soltarSplash, en index.html) y
  // después se sigue.
  const despues=f=>typeof requestAnimationFrame==='function'?requestAnimationFrame(()=>requestAnimationFrame(f)):f();
  if(typeof enAppNativa==='function'&&enAppNativa()){
    despues(()=>{a.remove();if(typeof soltarSplash==='function')soltarSplash();});return;
  }
  despues(()=>{
    if(typeof soltarSplash==='function')soltarSplash();
    despues(()=>{
      // Cualquier falla del viaje termina en desvanecer: la pantalla se va igual.
      try{if(volarAlLogin(a))return;}catch(e){}
      desvanecer(a);
    });
  });
}
function desvanecer(a){a.classList.add('listo');setTimeout(()=>a.remove(),400);}
function volarAlLogin(a){
  const svg=a.querySelector('svg'),destino=document.querySelector('#screen-auth.active .ob-icon img');
  if(!svg||!destino||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  // Sin sesión la app carga tan rápido que el logo subía apenas aparecía
  // (Martín, en su iPhone): se deja terminar la primera respiración, que acaba
  // con las capas juntas. Con sesión ya respiró mientras bajaban los datos.
  const desde=Number(a.dataset&&a.dataset.desde)||0;
  const falta=RESPIRO_MS-(performance.now()-desde);
  setTimeout(()=>{try{if(despegar(a,svg,destino))return;}catch(e){}desvanecer(a);},Math.max(0,falta));
  return true;
}
function despegar(a,svg,destino){
  const r=destino.getBoundingClientRect(),o=svg.getBoundingClientRect();
  if(!r.width||!o.width)return false;
  // El logo del login va dentro del padding del <img>: el destino es esa caja.
  const pad=parseFloat(getComputedStyle(destino).paddingLeft)||0;
  const dx=r.left+r.width/2-(o.left+o.width/2),dy=r.top+r.height/2-(o.top+o.height/2);
  // Las capas vuelven a juntarse desde donde iban, no de golpe.
  a.querySelectorAll('.arr-capa').forEach(c=>{
    const t=getComputedStyle(c).transform;c.style.animation='none';
    if(t&&t!=='none'&&c.animate)c.animate([{transform:t},{transform:'none'}],{duration:VIAJE_ARRANQUE_MS,easing:VIAJE_ARRANQUE_CURVA});
  });
  destino.style.opacity='0';
  a.classList.add('viaje');
  svg.style.transform=`translate(${dx}px,${dy}px) scale(${((r.width-2*pad)/o.width).toFixed(4)})`;
  setTimeout(()=>{destino.style.opacity='';a.remove();},VIAJE_ARRANQUE_MS+20);
  return true;
}
// app.js pesa ~600 KB y es lo que más se corta con una conexión mala: "app.js no
// cargó" llegó 13 veces en una semana, de 11 cuentas, casi todas una sola vez y
// que al día siguiente entraron bien (errores_app, 2026-10-26). Antes de mostrar
// el aviso se pide de nuevo; si llega entero, se recarga la página, que con el
// archivo ya en caché arranca desde cero y no a medias (los scripts que corrieron
// sin app.js quedaron incompletos). Hasta dos veces por pestaña y versión: si
// vuelve a fallar, sale el aviso de recargar en vez de una recarga sin fin.
// Con una sola vez, el aviso salía y la persona recargaba a mano unos segundos
// después y entraba bien (errores_app, 10-12-2026); la segunda vez además
// vacía la caché del service worker, por si guardó una copia mala.
const REINTENTO_APP_JS='gradehub_reintento_app_js';
const MAX_REINTENTOS_APP_JS=2;
function reintentosAppJs(version){
  // «abc1234» (formato anterior) es un intento; «abc1234|2», dos.
  const marca=String(sessionStorage.getItem(REINTENTO_APP_JS)||'');
  const [v,n]=marca.split('|');
  return v===version?(Number(n)||1):0;
}
async function reintentarAppJs(){
  const version=versionDeLaApp();
  let intentos;
  try{intentos=reintentosAppJs(version);}catch(e){return false;}
  if(intentos>=MAX_REINTENTOS_APP_JS)return false;
  const script=document.querySelector('script[src*="app.js?v="]');
  if(!script||!script.src||typeof fetch!=='function')return false;
  const control=typeof AbortController==='function'?new AbortController():null;
  const plazo=setTimeout(()=>{if(control)control.abort();},15000);
  try{
    const r=await fetch(script.src,control?{cache:'reload',signal:control.signal}:{cache:'reload'});
    if(!r||!r.ok)return false;
    await r.text();
  }catch(e){return false;}
  finally{clearTimeout(plazo);}
  try{sessionStorage.setItem(REINTENTO_APP_JS,intentos?version+'|'+(intentos+1):version);}catch(e){return false;}
  if(intentos){try{if(typeof caches!=='undefined')for(const k of await caches.keys())await caches.delete(k);}catch(e){}}
  location.reload();
  return true;
}
// Cada script de la app termina marcando que llegó entero (fin-de-archivo.js).
// Si uno no llegó, lo que vive ahí falla adentro con un nombre que no dice la
// causa (errores_app, 2026-12: "Can't find variable: renderHome").
const BUNDLES_GH=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'];
function bundlesMalos(){
  try{
    const cargados=globalThis.GH_CARGADO||{};
    const esperados=[...document.querySelectorAll('script[src]')]
      .map(s=>String(s.getAttribute('src')||'').split('?')[0].replace(/^\//,''))
      .filter(n=>BUNDLES_GH.includes(n));
    return esperados.filter(n=>!cargados[n]);
  }catch(e){return [];}
}
// Recargar sin vaciar la caché del service worker devuelve la misma copia
// mezclada o cortada: se borra antes. Una vez por pestaña y versión.
// Solo un nombre que falta delata un script de otro deploy. Un error de red
// también es TypeError («Failed to fetch», «Load failed»): vaciar la caché sin
// conexión dejaría la app sin abrir hasta volver a tener red.
function pareceVersionMezclada(e){
  try{if(typeof navigator!=='undefined'&&navigator.onLine===false)return false;}catch(_){}
  if(!e)return false;
  if(e.name==='ReferenceError')return true;
  return e.name==='TypeError'&&/is not a function|is not a constructor/.test(String(e.message||''));
}
// Candado propio: el de app.js se suelta apenas app.js llega, antes de
// afterLogin, y un error que se repite tras recargar volvería a recargar en bucle.
const REINTENTO_CACHE='gradehub_reintento_cache';
async function limpiarCacheYRecargar(){
  const version=versionDeLaApp();
  try{if(sessionStorage.getItem(REINTENTO_CACHE)===version)return false;
      sessionStorage.setItem(REINTENTO_CACHE,version);}catch(e){return false;}
  try{if(typeof caches!=='undefined')for(const k of await caches.keys())await caches.delete(k);}catch(e){}
  location.reload();
  return true;
}
// La landing (index.html) tapa el login para quien llega por primera vez. Con
// sesión o al recuperar la clave manda la app; en un entorno sin documento real
// (tests) no hay nada que quitar.
function quitarLanding(){try{document.documentElement.classList.remove('landing');}catch(e){}
  // La barra del navegador seguía con el color fijo de la landing: se repinta con el tema.
  try{if(typeof applyTheme==='function')applyTheme();}catch(e){}}
// El token dura una hora: quien abre la app al día siguiente siempre llega con
// uno vencido. Sin señal, supabase-js insiste ~25 s en renovarlo y después dice
// «sin sesión», igual que si la hubieras cerrado: en el metro o en una sala sin
// señal se veía la carga medio minuto y luego el login, con las notas ahí mismo.
// Si este dispositivo tiene la sesión guardada y la copia de esa misma cuenta,
// se entra con ellas y la renovación sigue por detrás. Si el servidor la
// rechaza de verdad, llega SIGNED_OUT y se vuelve al login como siempre.
const ESPERA_RENOVAR_MS=1500;
function sesionConCopiaLocal(){
  try{
    if(enRecuperacion||VUELTA_AUTH.code||typeof S==='undefined'||!S.onboardingDone)return null;
    const s=JSON.parse(localStorage.getItem(supabaseClient.auth.storageKey)||'null');
    const uid=s&&s.refresh_token&&s.user&&s.user.id;
    return uid&&getCacheOwner()===uid&&leerBaseSync(uid)?s:null;
  }catch(e){return null;}
}
async function sesionAlAbrir(){
  const pedida=supabaseClient.auth.getSession(),local=sesionConCopiaLocal();
  let r;
  if(local){
    pedida.catch(()=>{});
    const espera=navigator.onLine===false?0:ESPERA_RENOVAR_MS;
    r=await Promise.race([pedida.catch(()=>null),new Promise(f=>setTimeout(()=>f(null),espera))]);
    if(!r)return local;
  }else r=await pedida;
  const session=r&&r.data?r.data.session:null;
  // Sin red no se sabe si la sesión sirve: no es lo mismo que no tenerla.
  if(!session&&r&&r.error&&r.error.name==='AuthRetryableFetchError'){if(local)return local;throw r.error;}
  return session;
}
async function boot(){
  let recargando=false;
  try{
    if(!supabaseClient){
      // Sin configurar Supabase → funciona en modo local (fallback)
      ocultarCargaInicial();
      document.getElementById('screen-auth').classList.remove('active');
      if(S.onboardingDone)showMainApp();
      else {document.getElementById('screen-onboard').classList.add('active');obIniciar();}
      return;
    }
    prepararCargaInicial();
    // Suscribirse a cambios de auth: el evento PASSWORD_RECOVERY viene cuando
    // el usuario abre el link del correo de "olvidé mi contraseña".
    supabaseClient.auth.onAuthStateChange((event, session)=>{
      if(typeof sesionEncuestasCambio==='function')sesionEncuestasCambio(event,session?.user?.id);
      // Otra pestaña puede salir o cambiar de cuenta, y una sesión puede vencer.
      // Se reinicia la visita para cancelar también las lecturas de la cuenta
      // anterior. La copia local se conserva; no se borra una edición sin subir.
      if(!_cerrandoSesion&&currentUser&&(event==='SIGNED_OUT'||
        (event==='SIGNED_IN'&&session&&session.user.id!==currentUser.id))){
        if(typeof limpiarAvisosCanvas==='function')limpiarAvisosCanvas(true);
        currentUser=null;closeModal();showAuthScreen();location.reload();return;
      }
      if(event==='PASSWORD_RECOVERY'){
        quitarLanding();
        enRecuperacion=true;
        if(session)currentUser=session.user;
        limpiarFragmentoAuth();
        showResetScreen();
      }
    });
    let session=null;
    try{
      session=await sesionAlAbrir();
    }catch(e){
      registrarErrorArranque(e,'obtener_sesion');
      showAppErrorScreen('obtener_sesion');
      return;
    }
    if(!session){showAuthScreen();avisoVueltaAuth(false);return;}

    const entradaApple=consumirEntradaApple();
    if(esEntradaApple(session.user,entradaApple)){
      try{prepararCacheApple(session.user);}catch(e){
        try{await supabaseClient.auth.signOut({scope:'local'});}catch(_){}
        showAuthScreen();authError(traduceAuthError({code:'APPLE_CACHE_NO_AISLADA'}));return;
      }
      if(entradaApple)recordarMetodoLogin('apple');
    }
    currentUser=session.user;
    // Con sesión no hay landing (index.html la decide antes de pintar con lo
    // que hay en localStorage; si una sesión aparece igual, manda la sesión).
    quitarLanding();
    // Si venimos de un correo de recuperación, se muestra la pantalla de nueva
    // contraseña en vez de entrar directo a la app (ver LLEGA_DE_RECUPERACION).
    limpiarFragmentoAuth();
    if(enRecuperacion){showResetScreen();return;}
    // app.js trae el estado y las pantallas. Si su descarga se cortó (pesa
    // ~600 KB), no hay app que abrir: se pide recargar y se reporta con nombre,
    // en vez de fallar adentro de afterLogin con un error que no dice qué pasó.
    // `track` es una declaración de función de app.js: existe apenas el archivo
    // se leyó, aunque algo falle más abajo.
    if(typeof track!=='function'){
      const aviso=document.getElementById('carga-inicial-detalle');
      if(aviso)aviso.textContent='Terminando de descargar GradeHub…';
      if(await reintentarAppJs()){recargando=true;return;}
      registrarErrorArranque(new Error('app.js no cargó'),'cargar_app');
      showAppErrorScreen('abrir_app');
      return;
    }
    const malos=bundlesMalos();
    if(malos.length){
      const aviso=document.getElementById('carga-inicial-detalle');
      if(aviso)aviso.textContent='Terminando de descargar GradeHub…';
      if(await limpiarCacheYRecargar()){recargando=true;return;}
      registrarErrorArranque(new Error('bundles incompletos: '+malos.join(',')),'cargar_app');
      showAppErrorScreen('abrir_app');
      return;
    }
    // Llegó tras un reintento: se anota para saber cuántas veces el reintento
    // evitó el aviso, y la pestaña queda libre para reintentar otra vez.
    try{
      if(sessionStorage.getItem(REINTENTO_APP_JS)){
        sessionStorage.removeItem(REINTENTO_APP_JS);
        reportarError(new Error('app.js cargó al reintentar'),'arranque:reintento');
      }
    }catch(e){}
    const detalle=document.getElementById('carga-inicial-detalle');
    if(detalle)detalle.textContent='Preparando tu semestre…';
    try{
      await afterLogin();
      avisoVueltaAuth(true);
      if(esEntradaApple(session.user,entradaApple))mostrarAvisoCuentaApple(session.user,entradaApple);
    }catch(e){
      // Un nombre que falta al abrir suele ser un script de otro deploy
      // guardado en la caché (errores_app, 2026-12: notaRegistradaRamo,
      // PRESETS_UC_POR_CARRERA). Se vacía la caché y se recarga una vez.
      registrarErrorArranque(e,'abrir_app');
      if(pareceVersionMezclada(e)&&await limpiarCacheYRecargar()){recargando=true;return;}
      showAppErrorScreen('abrir_app');
    }
  }finally{
    // Mientras recarga tras el reintento, la pantalla de carga se queda: sacarla
    // mostraba un instante el login. Si la recarga no llega, se va igual.
    if(recargando)setTimeout(quitarArranque,8000);else quitarArranque();
  }
}
