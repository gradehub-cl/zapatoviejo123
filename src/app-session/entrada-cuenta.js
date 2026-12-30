
async function afterSignup(){
  let origen=typeof consumirOrigenEntrada==='function'?consumirOrigenEntrada():undefined;
  if(typeof conCanalEntrada==='function')origen=conCanalEntrada(origen);
  const uid=currentUser?.id;
  if(typeof marcarPrimeraSesionEncuesta==='function')marcarPrimeraSesionEncuesta(uid);
  const aislamiento=uid&&aislarCacheEnRegistro(uid);
  if(!aislamiento){
    // La cuenta se creó, pero se cierra al tiro: el registro cuenta, sin identificar.
    if(typeof marcarSignupContado==='function')marcarSignupContado(uid);
    track('signup',origen);
    try{await supabaseClient.auth.signOut();}catch(e){}
    currentUser=null;
    const error=new Error('No pudimos proteger los ramos guardados en este dispositivo.');
    error.code='CACHE_LOCAL_NO_AISLADA';
    throw error;
  }
  // Une lo anónimo de antes de registrarse con la cuenta nueva (embudo de
  // registro) y recién ahí manda signup, con la caché ya aislada.
  if(typeof marcarSignupContado==='function')marcarSignupContado(uid);
  if(typeof registrarEntradaAnalitica==='function')registrarEntradaAnalitica('signup',origen);
  else track('signup',origen);
  if(aislamiento.propia&&S.onboardingDone&&S.ramos.length){
    const respaldado=await syncNow();await syncProfile();
    showToast(respaldado
      ? 'Cuenta creada. Tus datos quedan guardados'
      : 'Tu cuenta se creó y tus notas siguen en este dispositivo, pero no pudimos respaldarlas. No cierres sesión.',!respaldado);
    enterApp();
    if(typeof cargasDeCuenta==='function')cargasDeCuenta();
    return;
  }
  enterOnboarding();
  // Una cuenta recién creada con correo no pasa por afterLogin(): sin esto, en
  // su primera sesión nadie preguntaba por su ficha de profesor y Ajustes ›
  // Apoyo quedaba en «Revisando tu acceso…» hasta recargar (#1376); tampoco
  // aparecían Amigos ni los avisos. El typeof es por los tests que cargan solo
  // este bloque.
  if(typeof cargasDeCuenta==='function')cargasDeCuenta();
  if(aislamiento.importable)ofrecerTraerCacheSinDueno(uid);
}
async function afterLogin(){
  if(typeof olvidarAvisosFeedback==='function')olvidarAvisosFeedback();
  // login sale en cargasAlEntrar(), después de identificar y con S ya de esta cuenta.
  let origen=typeof consumirOrigenEntrada==='function'?consumirOrigenEntrada():undefined;
  if(typeof conCanalEntrada==='function')origen=conCanalEntrada(origen);
  registrarVisitaDiaria();
  const uid=currentUser?currentUser.id:null;
  const visita=++_visitaSesion;
  const vigente=()=>visita===_visitaSesion&&!!currentUser&&currentUser.id===uid;
  // Una sesión anterior pudo terminar por vencimiento, sin pasar por signOut.
  // Ninguna de sus propuestas debe asomarse en Inicio de la cuenta nueva.
  if(typeof propuestasPautaAgente!=='undefined')propuestasPautaAgente=[];
  if(typeof propuestasNotasAgente!=='undefined')propuestasNotasAgente=[];
  if(typeof propuestasFechasAgente!=='undefined')propuestasFechasAgente=[];
  if(typeof propuestasRamosAgente!=='undefined')propuestasRamosAgente=[];
  if(typeof propuestasAjustesAgente!=='undefined')propuestasAjustesAgente=[];
  if(typeof renderPropuestasPautaHome==='function')renderPropuestasPautaHome();
  if(uid)restaurarCacheApartada(uid);
  // La caché de OTRA cuenta (una sesión que venció sin cerrarse, o alguien que
  // entra con otra cuenta en este navegador) puede tener notas anotadas sin
  // red que nunca subieron. Más abajo la nube de esta cuenta pisa el disco: sin
  // apartarla se perdían para siempre. Se aparta como al registrarse o entrar
  // con Apple, y vuelve cuando esa cuenta entre de nuevo (restaurarCacheApartada).
  const ownerPrevio=getCacheOwner();
  if(uid&&ownerPrevio&&ownerPrevio!==uid&&(S.ramos?.length||S.historial?.length||S.onboardingDone||S.userName)){
    try{apartarCacheLocal(ownerPrevio);}catch(e){console.warn('apartarCacheLocal:',e);}
  }
  // Caché sin dueño (se usó la app sin cuenta en este navegador) y primera
  // entrada con Google o correo a una cuenta que ya existe: más abajo la nube
  // pisaba el disco y esos ramos se perdían sin preguntar. Se apartan como al
  // registrarse y, ya adentro, se ofrece «Traer datos» (importarCacheSinDueno).
  let ofrecerSinDueno=false;
  if(uid&&!ownerPrevio&&(S.ramos?.length||S.historial?.length)){
    try{apartarCacheLocal(null);ofrecerSinDueno=true;}catch(e){console.warn('apartarCacheLocal:',e);}
  }
  // El aviso de Inicio se pide ya, con la universidad de la copia local, para
  // que llegue junto con las notas. Si la nube trae otra, Inicio lo vuelve a pedir.
  if(uid&&getCacheOwner()===uid&&S&&S.tenant&&typeof cargarAnunciosRecomendacion==='function')
    cargarAnunciosRecomendacion(S.tenant,()=>{});
  // Inicio con la copia local. Si la caché es de esta cuenta y este dispositivo
  // ya se sincronizó con «Sincronización sin pérdidas» (hay base), se entra con
  // lo que hay en el dispositivo y la nube se reconcilia después, sin dejar a la
  // persona esperando un viaje a Supabase detrás de la pantalla de carga. Lo
  // que anote mientras tanto es un cambio local frente a la base y la fusión lo
  // conserva. Sin base no: con una copia antigua sin ids reconciliarAlEntrar
  // manda la nube e ignoraría lo anotado en esa ventana.
  if(uid&&getCacheOwner()===uid&&leerBaseSync(uid)&&S.onboardingDone){
    enterApp();
    cargasAlEntrar(origen);
    reconciliarEnSegundoPlano(uid,vigente)
      .then(()=>{if(vigente())tareasConEstadoAlEntrar();})
      .catch(e=>registrarErrorArranque(e,'reconciliar'));
    return;
  }
  // Hasta saber de quién es la copia que queda en S, no se sube nada.
  if(getCacheOwner()!==uid)_entrandoSinCopia=uid;
  let cloud,ok=true,errorNube=null;
  // Solo la lectura remota es recuperable: si falla, la copia local ya fue
  // normalizada al cargar y además está protegida por el dueño de la caché.
  // normalize() y enterApp() quedan fuera a propósito. Si una de ellas falla,
  // continuar con estado o DOM a medias sería peor que detenerse con un aviso.
  try{cloud=await loadFromCloud();}catch(e){ok=false;errorNube=e;}
  if(!vigente())return;
  const mismaCache=getCacheOwner()===uid;
  // La copia previa a importar es de quien importó. Si la caché es de otra
  // cuenta (navegador compartido, o una sesión que venció sin cerrarse), se va:
  // con "Deshacer importación" la siguiente persona recibía el nombre y las
  // notas de la otra, y se subían a su cuenta. El typeof es porque la clave vive
  // en app.js y hay tests que cargan solo este bloque.
  if(!mismaCache&&typeof PRE_IMPORT_KEY!=='undefined'){try{localStorage.removeItem(PRE_IMPORT_KEY);}catch(e){}}
  if(ok)_entrandoSinCopia=null;
  if(ok&&cloud!==null){
    subirTrasEntrar(aplicarNubeAlEntrar(uid,cloud,mismaCache));
  }else if(ok&&mismaCache){
    await respaldarCopiaSinFila();
  }else if(ok){
    // Cuenta realmente nueva, o caché de otra persona en un navegador
    // compartido. Nunca se reutilizan datos cuyo dueño no coincide.
    S=freshState();
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(S));}catch(e){}
    setCacheOwner(uid);
  }else if(mismaCache&&S.onboardingDone){
    // Sin red con una copia armada de esta misma cuenta: se entra con ella y
    // la nube se reconcilia después (Sincronización sin pérdidas).
    showToast(motivoSinNube(errorNube)+' · usando tu copia local');
  }else{
    // Sin red y sin una copia propia con qué entrar: caché de otra cuenta o
    // sin dueño (dispositivo nuevo, después de entrar con Google o correo), o
    // la caché vacía que deja el aislamiento de Apple. No se sabe si esta
    // cuenta ya tiene ramos en la nube. Hasta el 2026-11-26 se la mandaba al
    // onboarding como si fuera nueva: lo armado ahí chocaba después con la
    // nube (ramos duplicados) o se perdía al reabrir con red (la nube, o un
    // estado vacío, lo pisaba). Ahora se detiene con «Sin conexión» y
    // «Reintentar». S queda vacía en memoria para no mostrar ni subir datos de
    // otra persona, y el disco no se toca: se resuelve al entrar con red.
    S=freshState();
    if(typeof registrarErrorArranque==='function')registrarErrorArranque(errorNube,'leer_nube');
    if(typeof showAppErrorScreen==='function')showAppErrorScreen('leer_nube',errorNube);
    return;
  }
  if(!vigente())return;
  if(S.onboardingDone)enterApp();else enterOnboarding();
  tareasConEstadoAlEntrar();
  cargasAlEntrar(origen);
  if(ofrecerSinDueno&&getCacheOwner()===uid)ofrecerTraerCacheSinDueno(uid);
}
// Con internet y el servidor caído, «Sin conexión» mandaba a revisar el wifi.
function motivoSinNube(e){return falloDeRed(e)?'Sin conexión':'GradeHub no responde';}
// Aplica la fila de la nube al entrar. Devuelve qué falta subir: 'local' si
// este dispositivo tenía algo que la nube no, 'corregida' si normalize()
// arregló la estructura de la nube, null si no hay nada.
function aplicarNubeAlEntrar(uid,cloud,mismaCache){
  // La nube puede contener ramos creados con versiones anteriores. Pásalos
  // siempre por normalize(): un ramo sin preset necesita categorias:[] para
  // que el editor de pauta pueda abrirse igual que uno con pauta oficial.
  //
  // La nube YA NO pisa la copia local a ciegas: si este dispositivo tiene
  // algo que no alcanzó a subir (una nota anotada sin conexión), se conserva
  // y se sube. Ver «Sincronización sin pérdidas», más abajo.
  if(mismaCache){cloud=pestanasAntesDeNube(uid,cloud);reconocerEnvioPropio(uid,cloud);}
  const nube=normalize({...freshState(),...clonarSync(cloud)});
  const {estado,subir,sigue}=mismaCache?reconciliarAlEntrar(uid,S,nube,cloud):{estado:nube,subir:false};
  const anterior=S;
  if(mismaCache)seguirRamoAbiertoSync(emparejarNuevosSync(leerBaseSync(uid),S,nube).ids);
  S=estado;
  // Una fusión con lo local sale del S anterior (pestanas.js), y una nube igual
  // a lo local también: sin decirlo, abrir una segunda pestaña cortaba la cadena
  // y la primera pisaba después lo que se anotara en ella. Cuando manda la nube
  // tal cual, no: otra pestaña lo leería como borrados.
  if((estado!==nube||sigue)&&typeof continuarPestana==='function')continuarPestana(anterior);
  try{if(typeof escribirEstadoEnDisco==='function')escribirEstadoEnDisco();else localStorage.setItem(STORAGE_KEY,JSON.stringify(S));}catch(e){}
  // Si normalize() corrigió la estructura de un ramo de la nube (una pauta
  // nuestra mal publicada, evaluaciones repetidas), esa corrección también
  // se sube. Antes solo quedaba en el dispositivo: la nube —que es lo que
  // leen los agentes conectados— seguía con el error hasta la próxima nota.
  // La base queda en la copia tal como estaba, así la subida sale como un
  // cambio de este dispositivo y no como un choque.
  const corregida=firmaEstructuraSync(nube)!==firmaEstructuraSync(cloud);
  guardarBaseSync(uid,corregida?cloud:nube);
  setCacheOwner(uid);
  return subir?'local':corregida?'corregida':null;
}
function subirTrasEntrar(motivo){
  if(motivo==='local'){
    syncNow().then(respaldado=>{
      if(respaldado)showToast('✓ Guardamos en la nube lo que anotaste en este dispositivo');
    }).catch(()=>{});
  }else if(motivo){
    syncNow().catch(()=>{});
  }
}
// `null` significa que la consulta no encontró una fila; NO demuestra que
// esta persona no tenga datos. Si la caché ya tiene el mismo dueño, es la
// única copia conocida: se conserva y se intenta crear el respaldo.
//
// Excepción: una cuenta nueva no tiene fila hasta terminar el onboarding. Si
// cerró la app a mitad de camino y vuelve, su copia local es un onboarding sin
// terminar, sin ramos ni historial: no hay nada que recuperar. No se sube
// (sería una fila vacía con onboardingDone:false) ni se avisa nada; la persona
// sigue en el onboarding y la fila nace al terminarlo, como siempre.
function onboardingSinDatos(estado){
  return !!estado&&!estado.onboardingDone
    &&!(Array.isArray(estado.ramos)&&estado.ramos.length)
    &&!(Array.isArray(estado.historial)&&estado.historial.length);
}
async function respaldarCopiaSinFila(){
  if(onboardingSinDatos(S))return;
  const respaldado=await syncNow();
  showToast(respaldado
    ? 'Recuperamos tu copia local y la respaldamos en la nube'
    : 'Tus notas siguen en este dispositivo, pero no pudimos respaldarlas. No cierres sesión e intenta de nuevo con internet.',!respaldado);
}
// La lectura de la nube cuando Inicio ya está en pantalla con la copia local.
// Toma el candado de las subidas (_subida) mientras lee y reconcilia: una
// subida que corriera entremedio movería la base, la lectura llegaría vieja y
// la fusión tomaría por borrada la nota recién subida. Lo que se pide subir en
// ese rato (save, pagehide, online) espera y sale al terminar, con la S ya
// reconciliada.
async function reconciliarEnSegundoPlano(uid,vigente,{alVolver=false}={}){
  while(_subida){try{await _subida;}catch(e){}}
  if(!vigente())return;
  let resultado=null,pedida=false;
  // Sin señal, la lectura puede tardar medio minuto en darse por vencida. El
  // aviso sale antes, una sola vez, y dice «lenta» mientras no se sepa más.
  let avisado=alVolver;
  const avisar=texto=>{if(avisado||!vigente())return;avisado=true;showToast(texto+' · usando tu copia local');};
  if(navigator.onLine===false)avisar('Sin conexión');
  const reloj=setTimeout(()=>avisar(navigator.onLine===false?'Sin conexión':'Conexión lenta'),6000);
  _subida=(async()=>{
    // Si la nube sigue en la versión de la base, no se baja entera
    // (nubeSinCambios): se reconcilia contra la base, que es la misma fila.
    const base=leerBaseSync(uid);
    let cloud=await nubeSinCambios(uid,base);
    if(!vigente())return false;
    if(!cloud)try{cloud=await loadFromCloud();}
    catch(e){avisar(motivoSinNube(e));return false;}
    if(!vigente())return false;
    cloud=nubeNoAtrasada(uid,base,cloud);
    // Con un modal abierto no se reemplaza S (ver fusionarConNube).
    if(modalAbiertoSync()||cloud&&cambiaRamoEnUsoSync(leerBaseSync(uid),cloud)){resultado='modal';return false;}
    if(cloud===null){resultado='sinFila';return false;}
    const antes=clonarSync(S);
    resultado=aplicarNubeAlEntrar(uid,cloud,true);
    if(!igualSync(sinRevSync(antes),sinRevSync(S))){
      repintarTrasFusion();
      // Al volver a la app, que se note por qué cambió lo que estaba en pantalla.
      if(alVolver)showToast('Actualizamos con lo que anotaste en otro dispositivo');
      // El servidor pudo convertir la cuenta en profesor (ver fusionarSync).
      if(typeof recalcularNavTabs==='function')recalcularNavTabs();
    }
    return true;
  })();
  try{await _subida;}
  finally{clearTimeout(reloj);_subida=null;if(_otraSubida){_otraSubida=false;pedida=true;}}
  if(resultado==='modal'){
    if(pedida)syncToCloud();
    // Al volver a la app no se insiste: se trae en la próxima vuelta.
    if(alVolver){if(typeof _ultimaLecturaNube!=='undefined')_ultimaLecturaNube=0;return;}
    await new Promise(r=>setTimeout(r,1500));
    return reconciliarEnSegundoPlano(uid,vigente,{alVolver});
  }
  if(resultado==='sinFila')await respaldarCopiaSinFila();
  else subirTrasEntrar(resultado||(pedida?'pedida':null));
}
// Lo que trabaja sobre S: va con el estado ya reconciliado con la nube.
function tareasConEstadoAlEntrar(){
  // Con la nube ya conciliada: si esta cuenta vio la invitación a la app en
  // otro dispositivo hace menos de un mes, o ya usa la app, no sale. En la app
  // nativa se anota que esta cuenta la usa.
  if(typeof marcarAppNativaUsada==='function')marcarAppNativaUsada();
  if(typeof mostrarInvitacionAppWeb==='function')mostrarInvitacionAppWeb();
  // Con el enlace de un ramo esperando, la invitación de arriba no sale (cursoPendiente).
  if(typeof abrirCursoPendiente==='function')abrirCursoPendiente();
  // No bloquea la entrada: es una lectura de red y la app ya está en pantalla.
  // Si llega con algo, repinta y lo dice — una pauta no aparece en silencio.
  aplicarConsensoAuto().then(n=>{
    if(!n)return;
    renderHome();
    showToast(n===1?'Agregamos ponderaciones reportadas por otros estudiantes en 1 ramo':`Agregamos ponderaciones reportadas por otros estudiantes en ${n} ramos`);
  }).catch(()=>{});
  // La otra dirección: las pautas que esta persona armó para ramos que el
  // catálogo trae vacíos. No avisa ni pregunta —viaja la pauta, nunca las
  // notas— y no bloquea nada. Va después del consenso a propósito: si una pauta
  // acaba de llegar de otros, no tiene sentido devolvérsela.
  if(typeof aportarPautasAlCatalogo==='function')aportarPautasAlCatalogo().catch(()=>{});
  // Cuentas por correo que ya tienen nombre y apellido pero entraron antes de
  // esto: llegan a Auth en su próxima entrada, con el estado de esta cuenta.
  // El perfil (profiles) que no alcanzó a llegar al terminar el onboarding o
  // al guardar Ajustes se reintenta acá. syncProfile() ya incluye
  // copiarNombreAAuth(); sin perfil pendiente, solo va lo del nombre.
  const perfilReintentado=S.onboardingDone&&typeof reintentarPerfilPendiente==='function'&&reintentarPerfilPendiente();
  if(S.onboardingDone&&!perfilReintentado&&typeof copiarNombreAAuth==='function')copiarNombreAAuth();
  // Los promedios de la comparación con el curso se renuevan al entrar, no solo
  // al abrir Estadísticas: curso_posicion y universidad_posicion ignoran filas
  // sin actualizar en 30 días (para que no cuenten los ramos borrados o
  // archivados antes del arreglo), y quien usa la app sin abrir Estadísticas
  // quedaba fuera aunque su promedio fuera real. Una vez por visita: la firma
  // de subirNotasCurso evita repetir si nada cambió. Va con el estado ya
  // reconciliado con la nube.
  if(S.onboardingDone&&typeof subirNotasCurso==='function')subirNotasCurso().catch(()=>{});
}
// Lo que se lee de la red al entrar y no depende de S. No bloquea nada.
function cargasAlEntrar(origen){
  // Una cuenta recién creada con Google o Apple entra por acá: es su signup.
  const evento=typeof eventoEntradaAnalitica==='function'?eventoEntradaAnalitica(currentUser):'login';
  if(typeof registrarEntradaAnalitica==='function')registrarEntradaAnalitica(evento,origen);
  else if(typeof track==='function')track(evento,origen);
  cargasDeCuenta();
}
// Lo mismo, sin contar un inicio de sesión: también lo usa afterSignup().
function cargasDeCuenta(){
  if(typeof cargarAvisosFeedback==='function')cargarAvisosFeedback().catch(()=>{});
  // Si esta persona está aprobada como profesor particular, le aparece una
  // cuarta pestaña. Se pregunta una vez al entrar y no bloquea nada: si el SQL
  // del marketplace todavía no está aplicado, la consulta falla en silencio y
  // la app queda exactamente como antes, con sus tres pestañas.
  if(typeof cargarPerfilProfesor==='function'){
    cargarPerfilProfesor()
      .then(()=>{if(typeof recalcularNavTabs==='function')recalcularNavTabs();})
      .catch(()=>{});
  }
  // Amigos: aparece solo si su SQL ya está aplicado. Una pregunta, sin bloquear.
  if(typeof cargarAmigos==='function'){
    cargarAmigos()
      .then(()=>{if(typeof recalcularNavTabs==='function')recalcularNavTabs();if(typeof pintarInsigniaAmigos==='function')pintarInsigniaAmigos();})
      .catch(()=>{});
  }
  // Igual para la pestaña de administración: una pregunta, sin bloquear nada.
  if(typeof cargarSoyAdministrador==='function'){
    cargarSoyAdministrador()
      .then(()=>{if(typeof recalcularNavTabs==='function')recalcularNavTabs();})
      .catch(()=>{});
  }
  // Es una bandeja de revisión, no una sincronización del semestre: se lee
  // aparte y nunca bloquea entrar. Si llega una propuesta, Inicio la recuerda
  // para que la persona la aplique o descarte cuando quiera.
  // La bandeja de propuestas es opcional y vive en app.js. El guardia no es
  // ceremonia: un ReferenceError acá revienta afterLogin() entero —o sea el
  // login y la sincronización— por una pantalla accesoria. El .catch cubre la
  // promesa rechazada, no la función que no existe.
  if(S.onboardingDone&&typeof cargarPropuestasPautaAgente==='function'){
    cargarPropuestasPautaAgente().catch(()=>{});
  }
}

// Cada entrada y cada salida abren una visita nueva. Una lectura de la nube que
// vuelve después de cambiar de cuenta, o de salir y volver a entrar, es de la
// visita anterior: aplicarla mostraba los datos de A en la sesión de B y los
// dejaba en su caché (issue #579, punto 2).
