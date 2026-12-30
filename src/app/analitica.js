// Object.hasOwn llegó en Safari 15.4 / Chrome 93. Un WebView más viejo lanza
// «Object.hasOwn is not a function» (errores_app, 22-12-2026). Va al inicio de
// app.js porque todo lo que la usa corre después.
if(typeof Object.hasOwn!=='function'){
  Object.defineProperty(Object,'hasOwn',{value:(o,k)=>Object.prototype.hasOwnProperty.call(Object(o),k),configurable:true,writable:true});
}
// ─── ANALYTICS ───────────────────────────────────────────────────────────────
// Google Analytics 4 (el script va en index.html) y PostHog (nube de la Unión
// Europea, servido desde /ds por functions/ds). Si alguno no cargó, esto no
// hace nada.
//
// REGLA: acá NUNCA van datos del usuario. Ni notas, ni nombres de ramos o
// evaluaciones, ni nada que escriba él. Solo conteos, banderas y el tenant.
// Queremos saber si la app se usa, no qué le fue mal a quién.
// tests/analitica.test.js falla si alguien manda una clave prohibida.
//
// En la app (App Review 5.1.1, Lucas 2026-11-23) nada sale antes de entrar:
// quien inicia sesión ya aceptó términos y privacidad en el acceso, y en
// Ajustes → Estadísticas de uso puede apagarlo en ese teléfono. La web no cambia.
const CLAVE_SIN_ANALITICA='gradehub_sin_analitica';
function analiticaApagadaEnEsteTelefono(){
  try{return localStorage.getItem(CLAVE_SIN_ANALITICA)==='1';}catch(e){return false;}
}
function analiticaPermitida(){
  if(typeof enAppNativa!=='function'||!enAppNativa())return true;
  return !!(typeof currentUser!=='undefined'&&currentUser&&currentUser.id)&&!analiticaApagadaEnEsteTelefono();
}
// Se llama al entrar con cuenta: en la app recién ahí cargan GA y PostHog.
function activarAnaliticaApp(){
  if(!analiticaPermitida())return;
  try{window['ga-disable-G-TS791S6PDM']=false;}catch(e){}
  try{if(typeof cargarGoogleAnalytics==='function')cargarGoogleAnalytics();}catch(e){}
  // Como al abrir: PostHog carga después, sin competir con la entrada.
  if(_analiticaPropiaEstado==='sin-iniciar')setTimeout(iniciarAnaliticaPropia,1500);
  if(_analiticaPropia&&typeof _analiticaPropia.opt_in_capturing==='function'){try{_analiticaPropia.opt_in_capturing();}catch(e){}}
}
function cambiarAnaliticaApp(activo){
  try{if(activo)localStorage.removeItem(CLAVE_SIN_ANALITICA);else localStorage.setItem(CLAVE_SIN_ANALITICA,'1');}catch(e){}
  if(activo){activarAnaliticaApp();return;}
  // Apagar corta en el acto: GA con su interruptor oficial y PostHog sin cola.
  try{window['ga-disable-G-TS791S6PDM']=true;}catch(e){}
  _analiticaPropiaCola=[];
  if(_analiticaPropia){
    try{if(typeof _analiticaPropia.opt_out_capturing==='function')_analiticaPropia.opt_out_capturing();}catch(e){}
    try{_analiticaPropia.reset();}catch(e){}
  }
}
function track(event, params){
  if(!analiticaPermitida())return;
  try{ if(typeof gtag==='function') gtag('event', event, params||{}); }catch(e){}
  conAnaliticaPropia(ph=>ph.capture(event, params||{}));
}

// PostHog (Lucas, 2026-11-20): GA4 sin cookies no reconoce a la misma persona
// de un día a otro, así que no mide retención ni embudos. PostHog sí, con el
// id de la cuenta como única identidad: nunca correo, nombre ni notas.
//
// La clave phc_ es pública por diseño (va en el navegador, como la
// sb_publishable_). Vacía = PostHog apagado y la app queda igual que antes.
const POSTHOG_KEY='phc_ra6Ep8uC7H76FrnScWUnuj3jiJYThtW3sZKuLDoqbZpF';
const POSTHOG_LIB='/ds/lib-1.446.0.js';
// SHA-384 de dist/array.no-external.js en el paquete oficial de esta versión.
const POSTHOG_INTEGRIDAD='sha384-xZvHFOegBc4yiMdiwRQThwrbgs24/on0IZMVE16Xuna+WaXTLmXrxep979fA9yqg';
// Solo producción y la app: localhost y las vistas previas no ensucian los datos.
function analiticaPropiaActiva(){
  if(!POSTHOG_KEY)return false;
  try{return location.hostname==='gradehub.cl'||(typeof enAppNativa==='function'&&enAppNativa());}
  catch(e){return false;}
}
// En la app con la web adentro el origen es capacitor://; ahí se va a gradehub.cl.
function baseAnaliticaPropia(){
  try{return /^https?:$/.test(location.protocol)?'':'https://gradehub.cl';}catch(e){return 'https://gradehub.cl';}
}
// La URL sale sin query ni hash: ?amigo=usuario, tokens de recuperación de
// clave o de OAuth no tienen nada que hacer en la analítica.
const CLAVES_URL_ANALITICA=['$current_url','$referrer','$initial_referrer','$initial_current_url','$pathname'];
function limpiarEventoAnalitica(ev){
  if(!ev||typeof ev!=='object')return ev;
  const limpiar=o=>{
    if(!o||typeof o!=='object')return;
    CLAVES_URL_ANALITICA.forEach(k=>{if(typeof o[k]==='string')o[k]=o[k].split(/[?#]/)[0];});
    delete o.$ip;
  };
  limpiar(ev.properties);
  if(ev.properties){limpiar(ev.properties.$set);limpiar(ev.properties.$set_once);}
  limpiar(ev.$set);limpiar(ev.$set_once);
  return ev;
}
function configAnaliticaPropia(){
  return {
    api_host:baseAnaliticaPropia()+'/ds',
    ui_host:'https://eu.posthog.com',
    // Nada automático: solo los eventos de track(), que pasan por el test.
    // La captura automática guarda el texto de los botones, y ahí puede haber
    // una nota o el nombre de un ramo.
    autocapture:false,capture_pageview:false,capture_pageleave:false,
    capture_dead_clicks:false,capture_heatmaps:false,rageclick:false,
    capture_exceptions:false,
    // La grabación de sesiones graba la pantalla, o sea las notas: apagada.
    disable_session_recording:true,disable_surveys:true,
    // Rendimiento web (URLs incluidas) tampoco: el proyecto lo tiene prendido
    // y ahora la configuración remota llega (la piden los flags).
    capture_performance:false,
    // Flags solo para las pruebas A/B (EXPERIMENTOS, más abajo): no se piden
    // al abrir sino cuando una pantalla con prueba pregunta, nunca se refrescan
    // solos y solo se evalúan nuestras claves.
    advanced_disable_feature_flags_on_first_load:true,
    remote_config_refresh_interval_ms:0,
    flag_keys:Object.keys(EXPERIMENTOS),
    disable_external_dependency_loading:true,
    mask_all_text:true,mask_all_element_attributes:true,
    // Perfil solo para cuentas: quien usa la app sin cuenta queda anónimo.
    person_profiles:'identified_only',
    persistence:'localStorage',
    before_send:limpiarEventoAnalitica,
  };
}
const MAX_COLA_ANALITICA=200;
let _analiticaPropia=null,_analiticaPropiaEstado='sin-iniciar',_analiticaPropiaCola=[];
function conAnaliticaPropia(f){
  if(!analiticaPermitida())return;
  if(_analiticaPropiaEstado==='lista'){try{f(_analiticaPropia);}catch(e){}return;}
  if(_analiticaPropiaEstado==='falló'||!analiticaPropiaActiva())return;
  if(_analiticaPropiaCola.length<MAX_COLA_ANALITICA)_analiticaPropiaCola.push(f);
}
function iniciarAnaliticaPropia(){
  if(_analiticaPropiaEstado!=='sin-iniciar')return;
  if(!analiticaPropiaActiva()){_analiticaPropiaCola=[];return;}
  // En la app espera a activarAnaliticaApp(), sin marcarse como iniciada.
  if(!analiticaPermitida())return;
  _analiticaPropiaEstado='cargando';
  const fallar=()=>{_analiticaPropiaEstado='falló';_analiticaPropiaCola=[];};
  try{
    const s=document.createElement('script');
    s.integrity=POSTHOG_INTEGRIDAD;s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';
    s.src=baseAnaliticaPropia()+POSTHOG_LIB;s.async=true;
    s.onerror=fallar;
    s.onload=()=>{
      const ph=window.posthog;
      if(!ph||typeof ph.init!=='function')return fallar();
      try{ph.init(POSTHOG_KEY,configAnaliticaPropia());}catch(e){return fallar();}
      _analiticaPropia=ph;_analiticaPropiaEstado='lista';
      _analiticaPropiaCola.splice(0).forEach(f=>{try{f(ph);}catch(e){}});
    };
    document.head.appendChild(s);
  }catch(e){fallar();}
}
// Después de pintar: la analítica nunca compite con abrir la app.
try{
  if(typeof window!=='undefined'&&typeof document!=='undefined'){
    const programar=()=>setTimeout(iniciarAnaliticaPropia,1500);
    if(document.readyState==='complete')programar();
    else window.addEventListener('load',programar,{once:true});
  }
}catch(e){}

// Al entrar con cuenta: el id de Supabase y datos agregados (universidad,
// tipo de cuenta, web o app). Nada que identifique a la persona fuera de acá.
// S.tenant nace en 'fen' solo para pintar la app: hasta terminar el onboarding
// nadie ha elegido, y a un profesor nunca se le pregunta. Mandar ese valor
// contaba como FEN a toda cuenta nueva (dic-2026: 947 de 947 onboardings).
// null = todavía no se sabe.
function tenantAnalitica(profesor){
  if(profesor||typeof S==='undefined'||!S||!S.onboardingDone)return null;
  return S.tenant||null;
}
function propsAnaliticaCuenta(){
  const profesor=typeof esCuentaProfesor==='function'&&esCuentaProfesor();
  return {
    tenant:tenantAnalitica(profesor),
    tipo_cuenta:profesor?'profesor':'estudiante',
    plataforma:(typeof enAppNativa==='function'&&enAppNativa())?((typeof enAppIOS!=='function'||enAppIOS())?'ios':'android'):'web',
  };
}
// La universidad va además en el perfil de PostHog: el signup ocurre antes de
// elegirla, y así igual se puede separar por universidad.
function registrarCuentaAnalitica(){
  if(typeof currentUser==='undefined'||!currentUser||!currentUser.id)return;
  const uid=currentUser.id,props=propsAnaliticaCuenta();
  conAnaliticaPropia(ph=>{
    if(props.tenant)ph.identify(uid,{tenant:props.tenant});else ph.identify(uid);
    ph.register(props);
  });
}
function identificarAnalitica(){
  if(!currentUser||!currentUser.id)return;
  activarAnaliticaApp();
  registrarCuentaAnalitica();
  // Las pruebas A/B se piden ya con la cuenta: al llegar al onboarding están.
  pedirFlagsExperimentos();
}
// login y signup salen después de identificar y con los mismos datos
// agregados, ya con el estado de la cuenta que entra (no el de la anterior).
// Si PostHog no ha cargado, la cola guarda identify y el evento en ese orden.
// Registros con Google o Apple no pasan por afterSignup(): llegan por
// afterLogin() como cualquier entrada y se contaban como login (dic-2026:
// PostHog vio 42 signup de 220 cuentas nuevas, justo las de correo). Una
// cuenta es nueva si su primer acceso coincide con su creación (Supabase no
// entrega is_new_user acá; mismo criterio que apple-acceso.js). Se cuenta una
// vez por cuenta y dispositivo: al recargar, last_sign_in_at no cambia.
const CLAVE_SIGNUP_CONTADO='gradehub_signup_contado';
const SIGNUP_VENTANA_MS=24*60*60*1000;
function marcarSignupContado(uid){
  if(!uid)return;
  try{localStorage.setItem(CLAVE_SIGNUP_CONTADO,uid);}catch(e){}
}
function esRegistroNuevo(user,ahora){
  if(!user||!user.id)return false;
  const creada=Date.parse(user.created_at),entrada=Date.parse(user.last_sign_in_at);
  if(!Number.isFinite(creada)||!Number.isFinite(entrada))return false;
  const t=Number.isFinite(ahora)?ahora:Date.now();
  if(entrada<creada||entrada-creada>10000||t-creada>SIGNUP_VENTANA_MS)return false;
  try{if(localStorage.getItem(CLAVE_SIGNUP_CONTADO)===user.id)return false;}catch(e){return false;}
  return true;
}
function eventoEntradaAnalitica(user){
  if(!esRegistroNuevo(user))return 'login';
  marcarSignupContado(user.id);
  return 'signup';
}
function registrarEntradaAnalitica(evento,origen){
  identificarAnalitica();
  track(evento,{...(origen||{}),...propsAnaliticaCuenta()});
}
// Al cerrar sesión: la siguiente persona en este navegador parte de cero.
function olvidarAnalitica(){
  // Las variantes de las pruebas A/B eran de esa cuenta: la siguiente las pide de nuevo.
  _flagsEstado='sin-pedir';
  // En la app currentUser puede ya no estar: el reset no depende del permiso.
  if(_analiticaPropiaEstado==='lista'&&_analiticaPropia){try{_analiticaPropia.reset();}catch(e){}return;}
  conAnaliticaPropia(ph=>ph.reset());
}

// ─── PRUEBAS A/B (Lucas, 19-12-2026) ─────────────────────────────────────────
// Cada prueba es un experimento de PostHog con un flag de varias variantes.
// Mientras el experimento no esté lanzado en PostHog, el flag no devuelve
// variante y TODOS ven 'control', sin registrar nada: se arma acá y se prende
// allá. Una prueba nueva se agrega a esta lista con sus variantes; 'control' es
// siempre lo que había. tests/experimentos.test.js revisa la lista.
//
// Quien no alcanza a recibir su variante a tiempo ve 'control' y NO cuenta en
// el experimento (no se registra exposición): así una conexión lenta no se
// cuela como si hubiera visto la otra versión.
const EXPERIMENTOS={
  // Onboarding: universidad y carrera antes que nombre y año de ingreso.
  'onboarding-universidad-primero':['control','universidad-primero'],
  // Invitación a bajar la app (web en el teléfono): avisos de pruebas.
  'invitacion-app-avisos':['control','avisos'],
  // Título de la portada de gradehub.cl.
  'landing-titulo':['control','decima'],
  // El horario como paso siguiente al cargar los ramos. Acá 'control' es lo que
  // ven todos (con el paso) y la otra variante lo esconde: mide si sirve.
  'horario-primer-dia':['control','sin-paso'],
  // Herramientas a la vista en Inicio o solo en la llave (accesos-inicio.js).
  'inicio-accesos':['control','accesos'],
};
let _flagsEstado='sin-pedir';
const _esperandoFlags=[];
function _flagsListos(){
  _flagsEstado='listos';
  _esperandoFlags.splice(0).forEach(f=>{try{f();}catch(e){}});
}
// Pide los flags una vez por carga (después de identificar si hay cuenta: la
// cola respeta el orden). Con `urgente` (una pantalla está esperando), si
// PostHog aún no carga lo carga ya; si no, espera su turno de siempre.
function pedirFlagsExperimentos(urgente){
  if(!analiticaPermitida()||!analiticaPropiaActiva())return;
  if(urgente&&_analiticaPropiaEstado==='sin-iniciar')setTimeout(iniciarAnaliticaPropia,0);
  if(_flagsEstado!=='sin-pedir')return;
  _flagsEstado='pidiendo';
  conAnaliticaPropia(ph=>{
    try{
      if(typeof ph.onFeatureFlags!=='function'||typeof ph.reloadFeatureFlags!=='function'){_flagsListos();return;}
      // Si ya había flags guardados de otra visita, onFeatureFlags avisa en el
      // acto, al registrarse: ese aviso no cuenta. Vale el que trae la
      // respuesta de esta carga (o su error, para no dejar a nadie esperando).
      let registrando=true,recibido=false;
      ph.onFeatureFlags(()=>{if(registrando||recibido)return;recibido=true;_flagsListos();});
      registrando=false;
      ph.reloadFeatureFlags();
    }catch(e){_flagsListos();}
  });
}
function _alTenerFlags(f){if(_flagsEstado==='listos')f();else{_esperandoFlags.push(f);pedirFlagsExperimentos();}}
// Variante de esta persona, ya decidida. Registra la exposición solo si el
// experimento está corriendo y la variante es una de las conocidas.
function varianteExperimento(clave){
  const variantes=EXPERIMENTOS[clave];
  if(!variantes||_flagsEstado!=='listos'||!_analiticaPropia||_analiticaPropiaEstado!=='lista')return 'control';
  try{
    const v=_analiticaPropia.getFeatureFlag(clave,{send_event:false});
    if(typeof v!=='string'||!variantes.includes(v))return 'control';
    _analiticaPropia.getFeatureFlag(clave);
    return v;
  }catch(e){return 'control';}
}
// Igual, pero espera hasta msMax a que lleguen los flags. Nunca falla: sin
// analítica, sin experimento o tarde, responde 'control'.
function esperarVarianteExperimento(clave,msMax){
  return new Promise(resolver=>{
    if(!EXPERIMENTOS[clave]||!analiticaPermitida()||!analiticaPropiaActiva())return resolver('control');
    let hecho=false;
    const t=setTimeout(()=>{if(!hecho){hecho=true;resolver('control');}},Math.max(0,msMax||0));
    const listo=()=>{if(hecho)return;hecho=true;clearTimeout(t);resolver(varianteExperimento(clave));};
    if(_flagsEstado==='listos')return listo();
    _esperandoFlags.push(listo);
    pedirFlagsExperimentos(true);
  });
}
