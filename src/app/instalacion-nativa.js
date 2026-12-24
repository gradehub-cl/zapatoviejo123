// ─── INSTALAR COMO APP ───────────────────────────────────────────────────────
//
// Instalada, GradeHub abre en pantalla completa y con su ícono: se siente una
// app y no una pestaña. El manifest está desde el principio, pero nadie se
// entera de que se puede.
//
// El aviso vive AL PIE de Inicio, no flotando: aparece cuando alguien llega
// hasta abajo, se va con el scroll y nunca tapa un botón ni interrumpe lo que
// estaba haciendo. Y no en la primera visita —a quien recién llega no se le
// pide instalar nada—, sino al volver otro día y con notas guardadas.
//
// Dos caminos porque los navegadores son dos mundos:
//   Android/Chrome dispara `beforeinstallprompt`; se guarda y el botón lo abre.
//   iOS/Safari no tiene API: solo queda decir dónde está el menú Compartir.
const INSTALAR_NO_KEY='gradehub_instalar_no';
const VISITAS_KEY='gradehub_visitas';
const INSTALAR_DIA_KEY='gradehub_instalar_primer_dia';
const _visitasInstalar=new Map();
let _promptInstalar=null;

function lsLeer(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsEscribir(k,v){try{localStorage.setItem(k,v);}catch(e){}}

// La app de Capacitor, en iPhone o Android. app-session.js tiene su propia
// constante; esta es función porque app.js carga antes y no puede declarar el
// mismo nombre.
function enAppNativa(){
  try{return !!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform());}
  catch(e){return false;}
}
// Lo que existe solo en el iPhone: widgets, Actividad en Vivo, Apple nativo y
// el gesto de volver desde el borde (en Android ese borde es del sistema).
// Android es la excepción, así que sin getPlatform cuenta como iPhone.
function enAppIOS(){
  try{return enAppNativa()&&!(typeof window.Capacitor.getPlatform==='function'&&window.Capacitor.getPlatform()==='android');}
  catch(e){return false;}
}
// En iPhone la lista de un `datalist` se abre encima de las filas de abajo y el
// primer toque afuera solo la cierra. Ahí el campo queda con su ejemplo escrito.
function listaSugerencias(id){return enAppIOS()?'':` list="${id}"`;}
// Dentro de la app la página vive en capacitor://localhost. Una dirección que
// sale de la app —el enlace de un correo, la URL que se pega en un calendario—
// tiene que ser la de la web: con la de la app, Google Calendar no tiene qué
// consultar y Supabase no reconoce el destino del correo.
// ponytail: el correo vuelve a la web, no a la app; para que abra la app hacen
// falta Universal Links (#663).
function paginaPublica(ruta){
  return enAppNativa()?'https://gradehub.cl'+(ruta||'/'):location.origin+(ruta||location.pathname);
}
// La clase html.app-nativa la pone index.html antes de pintar.
// Vibración, solo en la app (HIG Playing haptics): un toque suave al agregar
// una nota y la advertencia al borrar (pedido de Martín). Además, lo que en iOS
// ya vibra solo: el tic de selección de la ruleta y de los interruptores, y el
// golpe al levantar un ramo para reordenarlo. Nada más: una vibración que se
// repite en todo deja de decir algo.
let _hapticaSeleccion=null;
function vibrar(tipo){
  try{
    const H=enAppNativa()&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
    if(!H)return;
    // «exito»: algo salió bien que no es una nota (aceptar un amigo, elegir username).
    if(tipo==='nota'||tipo==='exito')H.notification({type:'SUCCESS'}).catch(()=>{});
    else if(tipo==='borrar'||tipo==='error')H.notification({type:'WARNING'}).catch(()=>{});
    else if(tipo==='levantar')H.impact({style:'MEDIUM'}).catch(()=>{});
    // El generador de selección se prepara una vez y queda listo para cada tic.
    else if(tipo==='seleccion'){
      _hapticaSeleccion=_hapticaSeleccion||Promise.resolve(H.selectionStart());
      _hapticaSeleccion.then(()=>H.selectionChanged()).catch(()=>{});
    }
    else H.impact({style:'LIGHT'}).catch(()=>{});
  }catch(e){}
}
// Un interruptor de iOS hace tic al cambiar; todos los de la app también.
document.addEventListener('change',e=>{
  const t=e.target;
  if(t&&t.matches&&t.matches('.toggle input[type=checkbox],input[type=checkbox][role=switch]'))vibrar('seleccion');
});
// Dentro de la app no hay "otra pestaña": un enlace con target=_blank no abría
// nada (Términos, Privacidad, Preguntas, Google Calendar) y navegar la vista web
// a otro sitio la dejaba congelada, como pasaba con Google. Ahí se abre en la
// hoja de Safari; las páginas propias, desde gradehub.cl. Devuelve false si no
// lo manejó (la web, o un mailto: que abre iOS).
const CON_APP_ANDROID=/(^|\.)(wa\.me|whatsapp\.com|instagram\.com|play\.google\.com)$/;
function abrirFuera(url){
  if(!enAppNativa())return false;
  let abs;
  try{abs=new URL(url,'https://gradehub.cl/').href;}catch(e){return false;}
  const Browser=window.Capacitor.Plugins&&window.Capacitor.Plugins.Browser;
  if(!/^https?:/.test(abs)||!Browser)return false;
  // En Android, la pestaña de Chrome no salta a la app instalada: WhatsApp
  // quedaba en una página con otro botón. Navegar sí: Capacitor no carga el
  // sitio, se lo entrega al sistema, que abre la app o el navegador.
  if(!enAppIOS()&&CON_APP_ANDROID.test(new URL(abs).hostname)){location.assign(abs);return true;}
  Browser.open({url:abs,presentationStyle:'popover'}).catch(()=>{});
  return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
  const a=e.target&&e.target.closest&&e.target.closest('a[target="_blank"]');
  // El contacto de una clase tiene su propio manejo (mide antes de abrir).
  if(!a||a.hasAttribute('data-contactar'))return;
  if(abrirFuera(a.getAttribute('href')))e.preventDefault();
},true);

function appYaInstalada(){
  try{
    // La app iOS (Capacitor) ya es la app instalada: ofrecer "Agregar a
    // pantalla de inicio" ahí no tiene sentido. El aviso queda solo para la web.
    if(enAppNativa())return true;
    return !!(navigator.standalone||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches));
  }catch(e){return false;}
}
// Safari en iPhone/iPad. El iPad moderno se declara Macintosh, y por eso se
// mira también si la pantalla es táctil. Chrome y Firefox en iOS usan el mismo
// WebKit pero NO ofrecen "Agregar a pantalla de inicio": ahí el aviso mentiría.
function esSafariDeIOS(){
  const ua=navigator.userAgent||'';
  const iOS=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&(navigator.maxTouchPoints||0)>1);
  return iOS&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}
function claveVisitaInstalar(){
  const owner=typeof currentUser!=='undefined'&&currentUser&&currentUser.id||lsLeer('gradehub_cache_owner')||'local';
  return INSTALAR_DIA_KEY+':'+owner;
}
function contarVisita(ahora=new Date()){
  const n=Number(lsLeer(VISITAS_KEY)||0)+1;
  lsEscribir(VISITAS_KEY,String(Math.min(n,99)));
  const clave=claveVisitaInstalar();
  // Una recarga el mismo día no cuenta como haber vuelto otro día. Tampoco
  // basta con dejar la primera sesión abierta hasta pasada medianoche.
  if(!_visitasInstalar.has(clave)){
    const hoy=isoFechaLocal(ahora),primera=lsLeer(clave);
    const valida=!!fechaLocalDesdeISO(primera)&&primera<=hoy;
    _visitasInstalar.set(clave,valida&&primera<hoy);
    if(!valida)lsEscribir(clave,hoy);
  }
  return n;
}
function tieneNotasParaInstalar(){
  const ramos=[...(S.ramos||[]),...(S.historial||[]).flatMap(h=>h.ramos||[])];
  return ramos.some(r=>(r.categorias||[]).some(c=>(c.notas||[]).some(n=>Number.isFinite(n.valor))));
}
function descartarAvisoInstalar(){
  lsEscribir(INSTALAR_NO_KEY,'1');
  const el=document.getElementById('instalar-aviso');
  if(el){el.hidden=true;el.innerHTML='';}
  track('instalar_descartado');
}
async function instalarApp(){
  if(!_promptInstalar)return;
  const p=_promptInstalar;_promptInstalar=null;
  try{
    p.prompt();
    const r=await p.userChoice;
    track('instalar_respuesta',{resultado:r&&r.outcome==='accepted'?'acepto':'rechazo'});
    if(r&&r.outcome==='accepted')descartarAvisoInstalar();
  }catch(e){}
}
function pintarAvisoInstalar(){
  const el=document.getElementById('instalar-aviso');
  if(!el)return;
  if(appYaInstalada()||lsLeer(INSTALAR_NO_KEY)==='1'||_visitasInstalar.get(claveVisitaInstalar())!==true||!tieneNotasParaInstalar()){el.hidden=true;el.innerHTML='';return;}
  const puede=!!_promptInstalar, iOS=esSafariDeIOS();
  if(!puede&&!iOS){el.hidden=true;el.innerHTML='';return;}
  const icono='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
  const cuerpo=puede
    ? `<div class="instalar-texto">Ábrela desde tu pantalla de inicio, a pantalla completa y sin la barra del navegador.</div>
       <div class="instalar-acciones"><button type="button" class="instalar-si" data-accion="instalarApp">Instalar</button><button type="button" data-accion="descartarAvisoInstalar">Ahora no</button></div>`
    : `<div class="instalar-texto">Toca <b>Compartir</b> abajo y elige <b>Agregar a pantalla de inicio</b>. Se abre a pantalla completa, sin la barra de Safari.</div>
       <div class="instalar-acciones"><button type="button" data-accion="descartarAvisoInstalar">Entendido</button></div>`;
  el.innerHTML=`${icono}<div class="instalar-cuerpo"><div class="instalar-titulo">Ten GradeHub como app</div>${cuerpo}</div>
    <button type="button" class="instalar-cerrar" data-accion="descartarAvisoInstalar" aria-label="No mostrar este aviso">×</button>`;
  el.hidden=false;
  track('instalar_ofrecido',{via:puede?'prompt':'ios'});
}
// El navegador avisa cuando la app cumple los requisitos para instalarse. Se
// guarda el evento (sin `preventDefault` no se puede usar después) y se repinta
// por si el aviso ya estaba en pantalla esperándolo.
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  _promptInstalar=e;
  pintarAvisoInstalar();
});
window.addEventListener('appinstalled',()=>{_promptInstalar=null;descartarAvisoInstalar();track('instalar_completado');});

// Que el navegador no borre las notas guardadas en este dispositivo para hacer
// espacio (mejora del informe web). Safari borra lo de un sitio que no se abre
// en 7 días si no está instalado; Chrome, cuando falta disco. Con persist() lo
// deja de considerar «sobrante». Chrome y Safari deciden solos, sin preguntar;
// Firefox sí muestra un permiso, y un permiso al abrir la app no se pide: ahí
// no se llama. Una vez por dispositivo: si ya está concedido, no hace nada.
function pedirAlmacenamientoPersistente(){
  try{
    const st=typeof navigator!=='undefined'&&navigator.storage;
    if(!st||typeof st.persist!=='function'||typeof st.persisted!=='function')return Promise.resolve(false);
    if(/Firefox\//.test(navigator.userAgent||''))return Promise.resolve(false);
    return st.persisted().then(ya=>ya||st.persist()).then(Boolean,()=>false);
  }catch(e){return Promise.resolve(false);}
}
// Estadísticas y Agenda siempre están montadas, pero al abrir nadie las ve:
// armarlas antes de Inicio atrasaba lo primero que se mira. Se pintan apenas
// Inicio ya está en pantalla, una por vez para no frenar un toque, o al tiro si
// la persona llega antes (showTab, o deslizando).
const _pestanasSinPintar=new Set();
function pintarPestanaPendiente(tab){
  if(!_pestanasSinPintar.delete(tab))return;
  if(tab==='home')renderHome();else if(tab==='stats')renderStats();else if(tab==='agenda')renderAgenda();
}
function pintarPestanasPendientes(){[..._pestanasSinPintar].forEach(pintarPestanaPendiente);}
function pintarDespuesDeInicio(tabs){
  tabs.forEach(t=>_pestanasSinPintar.add(t));
  if(typeof requestAnimationFrame!=='function'){pintarPestanasPendientes();return;}
  let partio=false;
  const seguir=()=>{
    const t=[..._pestanasSinPintar][0];
    if(!t)return;
    try{pintarPestanaPendiente(t);}finally{if(_pestanasSinPintar.size)setTimeout(seguir,60);}
  };
  const partir=()=>{if(partio)return;partio=true;seguir();};
  // Dos cuadros: el primero es el que pinta Inicio. Con la app en segundo plano
  // no hay cuadros, y parte igual al segundo.
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(partir,60)));
  setTimeout(partir,1000);
}
function showMainApp(){
  applyTheme();
  publicarResumenWidgets();
  document.getElementById('screen-onboard').classList.remove('active');
  document.getElementById('bottom-nav').style.display='flex';
  document.querySelector('.app').classList.add('tab-mode');
  pintarBarraSistema();
  // Al abrir, iOS tarda en dar el alto final y el rol de admin llega después.
  [800,2500,6000].forEach(ms=>setTimeout(compensarAltoPwa,ms));
  // Ya con Inicio en pantalla: así lo de hojas.js y herramientas.js abre sin espera.
  if(!esCuentaProfesor())setTimeout(()=>{void cargarBundleDiferido('hojas.js');},4000);
  setTimeout(()=>{void cargarBundleDiferido('herramientas.js');},4000);
  // Una cuenta de profesor abre en Clases (#697): sus pestañas se arman antes.
  recalcularNavTabs();
  const inicial=pestanaInicial();
  // Inicio, Estadísticas y Agenda siempre montadas. La pestaña con que se abre
  // la pinta showTab: pintarla también acá hacía Inicio dos veces al abrir, y
  // era lo más lento del arranque.
  const laPintaShowTab=t=>t===inicial&&NAV_TABS.includes(t);
  showTab(inicial);
  pintarDespuesDeInicio(['home','stats','agenda'].filter(t=>!laPintaShowTab(t)));
  contarVisita();
  pintarAvisoInstalar();
  pedirAlmacenamientoPersistente();
  // Si llegó con el link de un profesor, ahora que hay sesión se le ofrece compartir.
  // Venía del horario que le compartió alguien (compartir-horario.js).
  if(typeof abrirHorarioPendiente==='function')setTimeout(abrirHorarioPendiente,900);
  const enlaceUniversal=typeof activarEnlacesUniversales==='function'&&activarEnlacesUniversales();
  if(enlaceUniversal!=='profe'&&typeof revisarInvitacionProfesor==='function')setTimeout(revisarInvitacionProfesor,600);
  // En una cuenta existente el catálogo puede no haberse pedido nunca: si un
  // ramo UC quedó sin SCT, hay que traerlo incluso sin abrir el buscador. Si ya
  // se cargó durante onboarding, completa de inmediato.
  //
  // Incluye los ramos sin procedencia, y ahí está el caso reportado: durante el
  // onboarding el catálogo todavía no bajó, así que buscar un electivo no
  // encuentra nada y la persona lo escribe a mano. Ese ramo nace sin origen, y
  // mientras esta condición lo excluía no se pedía el archivo, no se completaba
  // nada, y la cuenta entera se quedaba en promedio simple para siempre.
  //
  // Primero se consultan solo las siglas y nombres exactos que faltan en
  // catalogo_uc. El archivo completo queda como respaldo cuando Supabase no
  // está disponible o no puede responder.
  if(S.tenant==='uc'&&(S.ramos||[]).some(r=>(!r.origen||r.origen.tenant==='uc')&&(r.creditos===null||r.creditos===undefined))){
    if(cursosUcExtra())completarCreditosUCTrasCarga();
    else completarCreditosUCPendientes();
  }
}
// Orden izq→der para el deslizar. Es una lista VIVA: la pestaña de profesor solo
// existe para quien está aprobado, así que el carrusel tiene que poder crecer y
// encogerse sin dejar a nadie parado en una pestaña que ya no está.
// En la app, la barra de pestañas se puede recorrer con el dedo, como en iOS:
// se aprieta, se desliza y la pestaña bajo el dedo queda marcada; al soltar se
// abre esa. Un toque normal sigue siendo un clic. Si el dedo sale de la barra
// hacia arriba, no se abre nada.
(function(){
  const nav=document.getElementById('bottom-nav');
  const raiz=document.documentElement;
  if(!nav||typeof nav.addEventListener!=='function'||!raiz||!raiz.classList||!raiz.classList.contains('app-nativa'))return;
  let inicio=null,arrastrando=false,bajo=null,anularClic=false;
  // En iPad acostado la barra es lateral (styles.css, «iPad en la app»): ahí
  // se recorre de arriba abajo y se sale de ella hacia la derecha.
  const vertical=()=>{const r=nav.getBoundingClientRect();return r.height>r.width;};
  const itemEn=(x,y)=>{
    const r=nav.getBoundingClientRect(),v=r.height>r.width;
    if(v?x>r.right+40:y<r.top-40)return null;
    // Por posición, no con elementFromPoint: así no importa qué esté encima.
    const visibles=[...nav.querySelectorAll('.nav-item')].filter(i=>i.offsetParent!==null);
    if(!visibles.length)return null;
    const p=v?Math.min(Math.max(y,r.top+1),r.bottom-1):Math.min(Math.max(x,r.left+1),r.right-1);
    const centro=i=>{const b=i.getBoundingClientRect();return v?(b.top+b.bottom)/2:(b.left+b.right)/2;};
    return visibles.reduce((a,i)=>Math.abs(p-centro(i))<Math.abs(p-centro(a))?i:a);
  };
  const marcar=it=>{
    if(it===bajo)return;
    if(bajo)bajo.classList.remove('nav-bajo-dedo');
    bajo=it;
    if(bajo){bajo.classList.add('nav-bajo-dedo');vibrar('seleccion');}
  };
  const terminar=()=>{
    if(bajo)bajo.classList.remove('nav-bajo-dedo');
    nav.classList.remove('nav-arrastrando');
    inicio=null;arrastrando=false;bajo=null;
  };
  nav.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    inicio={x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  nav.addEventListener('pointermove',e=>{
    if(!inicio||e.pointerId!==inicio.id)return;
    if(!arrastrando){
      if(Math.abs(vertical()?e.clientY-inicio.y:e.clientX-inicio.x)<10)return;
      arrastrando=true;
      try{nav.setPointerCapture(e.pointerId);}catch(_){}
      nav.classList.add('nav-arrastrando');
      bajo=null;
    }
    marcar(itemEn(e.clientX,e.clientY));
  });
  nav.addEventListener('pointerup',e=>{
    if(!inicio||e.pointerId!==inicio.id)return;
    if(arrastrando){
      const it=itemEn(e.clientX,e.clientY);
      anularClic=true;setTimeout(()=>{anularClic=false;},400);
      terminar();
      if(it&&!it.classList.contains('active'))it.click();
      return;
    }
    inicio=null;
  });
  nav.addEventListener('pointercancel',terminar);
  // El clic que el navegador dispara al soltar tras arrastrar no debe abrir otra pestaña.
  nav.addEventListener('click',e=>{
    if(anularClic&&e.isTrusted){e.stopPropagation();e.preventDefault();anularClic=false;}
  },true);
})();
