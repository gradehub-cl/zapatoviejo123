async function signInWithProvider(provider){
  if(!supabaseClient){authError('Falta configurar Supabase.');return;}
  if(provider==='apple'&&intentoAppleEnCurso)return;
  authError('');
  const btn=document.getElementById('btn-'+provider);
  if(provider==='apple'&&btn?.disabled)return;
  const orig=btn?btn.innerHTML:'';
  if(btn){btn.disabled=true;btn.style.opacity='.6';}
  try{
    if(provider==='apple'){
      const anterior=currentUser,cliente=supabaseClient;await confirmarAppleDisponible();
      if(currentUser!==anterior||supabaseClient!==cliente){reactivarBotonesOAuth();return;}
    }
    if(provider==='apple'&&APP_IOS){await entrarConAppleNativo();return;}
    if(provider==='apple')guardarEntradaApple(contextoEntradaApple());
    if(APP_NATIVA){
      const {data,error}=await supabaseClient.auth.signInWithOAuth({
        provider,
        options:{redirectTo:VUELTA_NATIVA,skipBrowserRedirect:true}
      });
      if(error)throw error;
      recordarMetodoLogin(provider);
      // El botón vuelve con la sesión (appUrlOpen) o al cerrar la hoja.
      await window.Capacitor.Plugins.Browser.open({url:data.url,presentationStyle:'popover'});
      return;
    }
    const {error}=await supabaseClient.auth.signInWithOAuth({
      provider,
      options:{redirectTo:location.origin+location.pathname}
    });
    if(error)throw error;
    // Se anota ANTES de irse a Google: desde acá la pagina se descarga y no hay
    // vuelta a este codigo si el login sale bien.
    recordarMetodoLogin(provider);
  }catch(e){
    if(provider==='apple')consumirEntradaApple();
    authError(traduceAuthError(e));
    if(btn){btn.disabled=false;btn.style.opacity='';btn.innerHTML=orig;}
  }
}

// Volver con «Atrás» desde Google restaura la página tal como quedó, con el
// botón apagado: había que recargar para intentarlo de nuevo.
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('pageshow',e=>{
  if(e.persisted&&!currentUser)reactivarBotonesOAuth();
});
// Qué decir cuando Supabase devuelve a la persona con un error en la dirección.
// Antes no se decía nada: el enlace vencido del correo abría el login pelado.
function mensajeVueltaAuth({error,codigo,detalle}){
  if(!error&&!codigo)return '';
  if(codigo==='otp_expired')return 'Ese enlace venció o ya se usó. Para cambiar tu contraseña, escribe tu correo y toca «¿Olvidaste tu contraseña?».';
  if(/correo_bloqueado|database error saving new user/i.test(detalle))return traduceAuthError({message:detalle});
  if(error==='access_denied')return 'No terminaste de entrar. Intenta de nuevo o usa tu correo.';
  return 'No pudimos completar la entrada. Intenta de nuevo.';
}
// Se llama una vez al arrancar, con la sesión ya resuelta. Con sesión va como
// aviso breve; sin sesión, en el formulario, que es donde se puede seguir.
function avisoVueltaAuth(conSesion){
  const v=VUELTA_AUTH;
  limpiarVueltaAuth();
  if(conSesion){
    if(v.codigo==='otp_expired')showToast('Ese enlace venció o ya se usó. Pide uno nuevo.',true);
    else if(v.tipo==='email_change')showToast('Correo actualizado. Desde ahora entra con esa dirección.');
    else if(/other email/i.test(v.mensaje))showToast('Falta un paso: abre también el enlace que mandamos a tu otro correo.');
    return;
  }
  const error=mensajeVueltaAuth(v);
  if(error){ponerModoAuth('login');authError(error);return;}
  if(/other email/i.test(v.mensaje)){
    ponerModoAuth('login');authError('Falta un paso: abre también el enlace que mandamos a tu otro correo.','info');return;
  }
  // Los correos pedidos desde la app traen un código que solo sirve en la app.
  // Las versiones instaladas de antes siguen mandando así el de la contraseña.
  if(v.code){
    ponerModoAuth('login');
    authError('Si querías cambiar tu contraseña, escribe tu correo y toca «¿Olvidaste tu contraseña?» acá mismo. Si estabas confirmando un correo nuevo, vuelve a la app.','info');return;
  }
  // Hay una copia con dueño y ninguna sesión: no salió, se le cerró sola.
  // «Cerrar sesión» borra las dos cosas.
  if(getCacheOwner()&&S.onboardingDone){
    ponerModoAuth('login');
    authError('Tu sesión se cerró. Vuelve a entrar: lo que anotaste sigue en este dispositivo.','info');
  }
}
function limpiarVueltaAuth(){
  try{
    const url=new URL(location.href);
    if(/(?:^|[&#])(error|error_code|message)=/.test(url.hash))url.hash='';
    ['error','error_code','error_description','code'].forEach(k=>url.searchParams.delete(k));
    if(url.href!==location.href)history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  }catch(e){}
}

function reactivarBotonesOAuth(){
  ['google','apple'].forEach(p=>{const b=document.getElementById('btn-'+p);if(b){b.disabled=false;b.style.opacity='';}});
}
// La vuelta de Google en la app nativa. Cerrar la hoja sin terminar no es un
// error: solo reactiva el botón.
async function volverDeOAuthNativo(url){
  if(typeof url!=='string'||!url.startsWith(VUELTA_NATIVA))return false;
  try{await window.Capacitor.Plugins.Browser.close();}catch(e){}
  let code=null,vuelta=null;
  try{
    const p=new URL(url).searchParams;code=p.get('code');
    vuelta={error:p.get('error')||'',codigo:p.get('error_code')||'',detalle:p.get('error_description')||''};
  }catch(e){}
  if(!code){
    authError(vuelta&&mensajeVueltaAuth(vuelta)||'No pudimos iniciar sesión. Intenta de nuevo.');
    reactivarBotonesOAuth();
    return false;
  }
  try{
    const {data,error}=await supabaseClient.auth.exchangeCodeForSession(code);
    if(error)throw error;
    currentUser=data.user;
    reactivarBotonesOAuth();
    await afterLogin();
    return true;
  }catch(e){
    authError(traduceAuthError(e));
    reactivarBotonesOAuth();
    return false;
  }
}
// El typeof es porque hay tests que cargan solo este tramo del archivo.
if(typeof APP_NATIVA!=='undefined'&&APP_NATIVA&&window.Capacitor.Plugins){
  const {App,Browser}=window.Capacitor.Plugins;
  // La vuelta del login con Google y los enlaces de los widgets llegan por el
  // mismo esquema propio; cada uno reconoce solo lo suyo.
  // Tocar un aviso de evaluación abre el ramo o su simulador; el de una toma
  // de ramos, «Arma tu horario» (tomas-ramos.js).
  const notificaciones=window.Capacitor.Plugins.LocalNotifications;
  if(notificaciones&&typeof notificaciones.addListener==='function')notificaciones.addListener('localNotificationActionPerformed',ev=>{
    const extra=ev&&ev.notification&&ev.notification.extra;
    if(extra&&(extra.gradehub==='prueba'||extra.gradehub==='toma')){
      // La toma abre el plan aunque haya ramos sin archivar (ahí la pestaña es la Agenda).
      if(extra.gradehub==='toma'&&typeof abrirPlanDeToma==='function'){abrirPlanDeToma();return;}
      if(typeof abrirEnlaceWidget==='function')abrirEnlaceWidget(extra.url);
    }
  });
  // Android tiene botón atrás; el iPhone, el gesto desde el borde.
  if(App&&!APP_IOS&&typeof atrasAndroid==='function')App.addListener('backButton',ev=>atrasAndroid(!!(ev&&ev.canGoBack)));
  const abrirEnlaceNativo=ev=>{
    const url=ev&&ev.url;
    if(typeof url==='string'&&url.startsWith(VUELTA_NATIVA))volverDeOAuthNativo(url);
    else if(typeof recibirLinkAmigo==='function'&&recibirLinkAmigo(url))return;
    else if(typeof recibirLinkCurso==='function'&&recibirLinkCurso(url))return;
    else if(typeof recibirHorarioCompartido==='function'&&recibirHorarioCompartido(url))return;
    else if(typeof abrirEnlaceWidget==='function')abrirEnlaceWidget(url);
  };
  if(App){
    if(typeof registrarEnlacesUniversales==='function')registrarEnlacesUniversales(App,abrirEnlaceNativo);
    else App.addListener('appUrlOpen',abrirEnlaceNativo);
  }
  // Lo que se respondió en la Actividad en Vivo con la app cerrada.
  if(typeof recogerSensaciones==='function'){
    setTimeout(recogerSensaciones,0);
    if(App)App.addListener('resume',()=>recogerSensaciones());
  }
  // Volver a la app trae solicitudes e invitaciones nuevas de Amigos.
  if(App&&typeof revisarAmigos==='function')App.addListener('resume',()=>{if(Date.now()-_amigosRevisadoAt>5e3)revisarAmigos();});
  if(Browser)Browser.addListener('browserFinished',()=>{if(!currentUser)reactivarBotonesOAuth();});
}

// Recuperar contraseña
// El cliente de la app usa PKCE: el enlace del correo volvería a gradehub.cl con
// un código que solo sirve en el teléfono que lo pidió, y la web mostraba el
// login sin más: desde la app no se podía recuperar la clave. Este pedido va con
// el flujo de la web, que es donde se abre el enlace, y no guarda nada.
function clienteRecuperacion(){
  if(!APP_NATIVA)return supabaseClient;
  return window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{global:{fetch:fetchConPlazo},auth:{
    flowType:'implicit',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'gradehub-recuperar'
  }});
}
async function forgotPassword(){
  const email=(document.getElementById('auth-user').value||'').trim().toLowerCase();
  const emailRe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!emailRe.test(email)){
    authError('Escribe tu correo arriba y vuelve a tocar «¿Olvidaste tu contraseña?».');
    document.getElementById('auth-user').focus();
    return;
  }
  if(!supabaseClient){authError('Falta configurar Supabase.');return;}
  // Un segundo toque mientras va el primero gastaba el límite de correos.
  const boton=document.getElementById('auth-fp');
  if(boton&&boton.disabled)return;
  if(boton)boton.disabled=true;
  try{
    const {error}=await clienteRecuperacion().auth.resetPasswordForEmail(email,typeof captchaActivo==='function'&&captchaActivo()?await opcionesConCaptcha({redirectTo:paginaPublica()}):{redirectTo:paginaPublica()});
    if(error)throw error;
    // Queda escrito: un aviso que se va en segundos dejaba a la persona sin saber
    // qué esperar. No dice si el correo tiene cuenta (ver MSG_VERIFICA).
    authError('Si ese correo tiene cuenta, te llegará un enlace en unos minutos. Revisa también el spam. Si entras con Google o Apple, usa ese botón: no necesitas contraseña.'
      +(APP_NATIVA?' El enlace se abre en el navegador; cuando guardes la contraseña nueva, vuelve a la app y entra con ella.':''),'info');
  }catch(e){authError(traduceAuthError(e));}
  finally{if(boton)boton.disabled=false;}
}

// Al volver del correo, Supabase dispara PASSWORD_RECOVERY (ver boot()).
// Esta función recibe la nueva contraseña y la guarda.
async function submitNewPassword(){
  const btn=document.getElementById('reset-btn');
  if(btn.disabled)return;
  const p1=document.getElementById('reset-pass').value;
  const p2=document.getElementById('reset-pass2').value;
  const err=document.getElementById('reset-error');
  err.style.display='none';
  const policyError=passwordPolicyError(p1);
  if(policyError){err.textContent=policyError;err.style.display='block';return;}
  if(p1!==p2){err.textContent='Las contraseñas no coinciden.';err.style.display='block';return;}
  if(!supabaseClient){err.textContent='Supabase no está configurado.';err.style.display='block';return;}
  const orig=btn.textContent;
  const usuario=currentUser;
  btn.disabled=true;btn.textContent='Guardando...';
  try{
    const {data,error}=await supabaseClient.auth.updateUser({password:p1});
    if(currentUser!==usuario)return;
    if(error)throw error;
    currentUser=data.user;
    enRecuperacion=false;
    showToast('Contraseña actualizada');
    document.getElementById('screen-reset').classList.remove('active');
    await afterLogin();
  }catch(e){
    if(currentUser!==usuario)return;
    // El mensaje de Supabase viene en inglés ("New password should be different…").
    err.textContent=traduceAuthError(e);err.style.display='block';
  }finally{
    btn.disabled=false;btn.textContent=orig;
  }
}

function showResetScreen(){
  ocultarCargaInicial();
  ['home','stats','agenda','ramo','onboard','auth'].forEach(s=>{const el=document.getElementById('screen-'+s);if(el)el.classList.remove('active');});
  document.getElementById('bottom-nav').style.display='none';
  document.getElementById('screen-reset').classList.add('active');
  setTimeout(()=>{const i=document.getElementById('reset-pass');if(i)i.focus();},100);
}

// Supabase procesa el fragmento antes de que boot() reciba la sesión. Recién
// después se puede borrar: hacerlo antes rompería OAuth y recovery. Una vez
// procesado, dejar access_token/refresh_token en la barra o el historial solo
// aumenta la superficie frente a extensiones, capturas y una futura XSS.
function limpiarFragmentoAuth(){
  const h=location.hash||'';
  if(!/(?:^|[&#])(access_token|refresh_token|type|expires_in|expires_at|token_type)=/.test(h))return;
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
}

// El registro crea un UID nuevo. La caché que ya estaba en este navegador no
// pasa a ser suya por eso: podría pertenecer a otra cuenta o no tener dueño.
