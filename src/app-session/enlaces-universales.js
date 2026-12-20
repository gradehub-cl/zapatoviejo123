// Solo navega. Un link no inicia sesión, cambia una cuenta ni comparte notas.
const PARAMETROS_AUTH_ENLACE=['code','token','token_hash','access_token','refresh_token','type','state','error','error_code','error_description'];
let _enlaceUniversalPendiente=null,_ultimoEnlaceUniversal=null,_sesionEnlacesUniversales=null;
function destinoEnlaceUniversal(valor){
  if(typeof valor!=='string'||valor.length>2048)return null;
  let u;try{u=new URL(valor);}catch(e){return null;}
  if(u.origin!=='https://gradehub.cl'||u.username||u.password)return null;
  // OAuth y recuperación siguen en el navegador, incluso cuando vuelven a /.
  if(u.hash||PARAMETROS_AUTH_ENLACE.some(k=>u.searchParams.has(k))||
    /^\/(?:auth(?:\/|$)|login-callback(?:\/|$)|privacidad(?:\.html)?\/?$|terminos(?:\.html)?\/?$|preguntas(?:\.html)?\/?$|calculadora(?:\.html)?\/?$|cal\/|mcp\/)/.test(u.pathname))return null;
  // /unirse?amigo= (Android) también es de recibirLinkAmigo.
  if(u.pathname==='/unirse'&&u.searchParams.has('amigo'))return null;
  // ?curso= (un ramo compartido) es de recibirLinkCurso (ramo-compartir.js).
  if((u.pathname==='/'||u.pathname==='/unirse')&&u.searchParams.has('curso'))return null;
  if(u.pathname==='/'){
    const p=u.searchParams,profe=p.get('profe');
    // ?amigo= lo atiende recibirLinkAmigo (amigos-pantalla.js), que ya espera
    // a la cuenta: este router no lo convierte en Inicio.
    if(p.has('amigo'))return null;
    // ?stand=<feria> (QR del pendón): abre Inicio, donde sale el número de la boleta.
    if(p.getAll('stand').length===1&&typeof feriaStandValida==='function'&&feriaStandValida(p.get('stand')))return {tipo:'stand',feria:feriaStandValida(p.get('stand'))};
    if(p.getAll('profe').length===1&&!p.has('dar-clases')&&/^[A-HJ-NP-Z2-9]{8}$/i.test(profe||'')){
      // El ramo que pidió el profesor viaja aparte y solo ordena la hoja.
      const ramo=p.getAll('ramo').length===1&&/^[A-Z0-9]{2,12}$/i.test(p.get('ramo'))?p.get('ramo').toUpperCase():null;
      return ramo?{tipo:'profe',codigo:profe.toUpperCase(),ramo}:{tipo:'profe',codigo:profe.toUpperCase()};
    }
    // Invitación a la directiva, postulación o QR de bienvenida de un centro.
    if((p.has('centro')||p.has('bienvenida'))&&!p.has('profe'))return {tipo:'centro',query:u.search};
    if(p.has('dar-clases')&&!p.has('profe')&&p.getAll('dar-clases').length===1)return {tipo:'dar-clases'};
    if(p.get('desde')==='calculadora')return {tipo:'calculadora'};
  }
  return {tipo:'inicio'};
}
function sesionListaParaEnlaceUniversal(){
  return !!(enAppNativa()&&currentUser&&S.onboardingDone&&!enRecuperacion&&
    _sesionEnlacesUniversales?.uid===currentUser.id&&_sesionEnlacesUniversales.visita===_visitaSesion&&
    getCacheOwner()===currentUser.id&&!['auth','onboard','reset','app-error'].some(p=>document.getElementById('screen-'+p)?.classList.contains('active')));
}
function contextoEnlaceUniversal(destino){
  if(destino.tipo==='centro'&&typeof guardarEntradaCentro==='function'){
    guardarEntradaCentro(new URLSearchParams(destino.query));
    if(!currentUser)pintarSubtituloAuth();
  }
  if(destino.tipo==='stand'&&typeof guardarFeriaStand==='function')guardarFeriaStand(destino.feria);
  if(destino.tipo==='profe'&&typeof guardarProfePendiente==='function'){
    guardarProfePendiente(destino.codigo);
    if(typeof guardarRamoProfePendiente==='function')guardarRamoProfePendiente(destino.ramo||null);
    mostrarContextoInvitacionProfesor();
  }
  if(destino.tipo==='dar-clases'&&!currentUser&&typeof guardarEntradaProfesor==='function'){
    guardarEntradaProfesor(true);pintarSubtituloAuth();
  }
}
function recibirEnlaceUniversal(url){
  if(!enAppNativa())return false;
  const destino=enAppIOS()&&url==='cl.gradehub.app://calculadora'
    ?{tipo:'control-calculadora'}:destinoEnlaceUniversal(url);
  if(!destino)return false;
  _ultimoEnlaceUniversal=_enlaceUniversalPendiente={destino,uid:currentUser?.id||null};
  contextoEnlaceUniversal(destino);
  if(destino.tipo==='profe'){
    // La misma etapa de la invitación web; nunca el código ni la URL.
    track('panel_alumnos_link_abierto');
    try{sessionStorage.setItem(ORIGEN_ENTRADA_KEY,'profesor');}catch(e){}
  }else if(destino.tipo==='calculadora'&&!currentUser){
    try{sessionStorage.setItem(ORIGEN_ENTRADA_KEY,'calculadora');}catch(e){}
  }
  resolverEnlaceUniversalPendiente();
  return true;
}
function resolverEnlaceUniversalPendiente(){
  if(!_enlaceUniversalPendiente||!sesionListaParaEnlaceUniversal())return null;
  const pedido=_enlaceUniversalPendiente,{destino,uid}=pedido;
  _enlaceUniversalPendiente=null;
  if(uid&&uid!==currentUser.id){
    if(destino.tipo==='profe'&&profePendiente()===destino.codigo)olvidarProfePendiente();
    return null;
  }
  // Si ya está visible, un segundo toque no borra los puntajes escritos.
  if(destino.tipo==='control-calculadora'&&document.querySelector('#modal.open #calc-app-puntaje'))return destino.tipo;
  const cuenta=currentUser.id,visita=_visitaSesion;
  const abrir=()=>{
    // Una confirmación de salida puede quedar abierta mientras cambia la cuenta
    // o llega otro link. Nunca se retoma el destino de esa visita anterior.
    if(!sesionListaParaEnlaceUniversal()||cuenta!==currentUser.id||visita!==_visitaSesion||pedido!==_ultimoEnlaceUniversal)return;
    try{
      if(destino.tipo==='nativo'){
        closeModal();destino.abrir(destino.evento);
      }else if(destino.tipo==='profe'){
        contextoEnlaceUniversal(destino);
        revisarInvitacionProfesor().catch(()=>{});
      }else if(destino.tipo==='centro'){
        closeModal();
        // El QR es para quien crea su cuenta: con cuenta, abre la app y ya.
        // La entrada ya se guardó al llegar el link; volver a guardarla usaría
        // dos veces la misma invitación.
        ponerClaveLocal(CLAVE_BIENVENIDA_CENTRO,'');
        alEntrarCentros().catch(()=>{});
      }else{
        closeModal();
        if(destino.tipo==='control-calculadora')openCalculadoraApp();
        else showTab(destino.tipo==='dar-clases'?'profesor':pestanaInicial()); // Conserva los permisos de esta cuenta.
      }
    }catch(e){showTab(pestanaInicial());}
  };
  if(typeof cambiosSinGuardarNav==='function'&&cambiosSinGuardarNav()){
    showConfirm('¿Salir sin guardar?','Tienes cambios sin guardar. Puedes quedarte para terminarlos o salir para abrir el enlace.',abrir,{label:'Salir',focusCancel:true});
  }else abrir();
  return destino.tipo;
}
// Se llama al pintar la app, DESPUÉS del login/aislamiento de caché y onboarding.
function activarEnlacesUniversales(){
  if(!enAppNativa()||!currentUser||getCacheOwner()!==currentUser.id)return null;
  _sesionEnlacesUniversales={uid:currentUser.id,visita:_visitaSesion};
  return resolverEnlaceUniversalPendiente();
}
// Un solo oyente para HTTPS, OAuth y widgets. Capacitor entrega un evento
// retenido al PRIMER oyente: dos registros podían consumir la vuelta del login.
function registrarEnlacesUniversales(appEnlaces,otrosEnlaces){
  let recibioEvento=false,desdeLanzamiento=null;
  const recibir=ev=>{
    recibioEvento=true;
    const duplicado=desdeLanzamiento&&ev?.url===desdeLanzamiento;
    desdeLanzamiento=null;
    if(duplicado||recibirEnlaceUniversal(ev?.url))return;
    const url=ev?.url;
    if(typeof url==='string'&&url.length<=2048&&url.startsWith('cl.gradehub.app://')&&!url.startsWith(VUELTA_NATIVA)){
      // Las fichas privadas de widgets tampoco pueden abrir la caché anterior
      // antes del login. Se conserva su manejador y se difiere solo la entrada.
      _ultimoEnlaceUniversal=_enlaceUniversalPendiente={destino:{tipo:'nativo',evento:ev,abrir:otrosEnlaces},uid:currentUser?.id||null};
      resolverEnlaceUniversalPendiente();
    }else otrosEnlaces(ev);
  };
  try{Promise.resolve(appEnlaces.addListener('appUrlOpen',recibir)).catch(()=>{});}catch(e){}
  if(typeof appEnlaces.getLaunchUrl==='function'){
    try{Promise.resolve(appEnlaces.getLaunchUrl()).then(ev=>{
      if(recibioEvento)return;
      // Solo deduplicar si este router consumió el enlace. Un callback OAuth
      // o widget debe seguir llegando al manejador original por el evento.
      if(recibirEnlaceUniversal(ev?.url))desdeLanzamiento=ev.url;
    }).catch(()=>{});}catch(e){}
  }
}
if(typeof APP_NATIVA!=='undefined'&&APP_NATIVA){
  // Un evento puede llegar antes de marketplace.js, donde vive la invitación.
  document.addEventListener('DOMContentLoaded',()=>{if(_enlaceUniversalPendiente)contextoEnlaceUniversal(_enlaceUniversalPendiente.destino);},{once:true});
}
