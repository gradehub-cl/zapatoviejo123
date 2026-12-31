
// ─── PESTAÑA AMIGOS (Lucas, 2026-11-19) ─────────────────────────────────────
// Agregarse por username, ver qué hacen ahora, ramos en común, ventanas libres
// a la vez, hacer turno, grupos y (si ambos quieren) promedios de los ramos en
// común. Todo pasa por supabase/amigos.sql, amigos_grupos.sql y amigos_notas.sql:
// el servidor nunca entrega ids de cuenta, y acá no se guarda nada en S ni en
// gradehub_v1. La pestaña aparece solo en la app nativa (lo nuevo va solo a la
// app hasta el lanzamiento), con sesión, en cuentas de estudiante y cuando el
// SQL ya está aplicado: si amigos_estado() falla, la app queda como estaba.
// Grupos y notas se sondean aparte: cada SQL se puede aplicar por su cuenta.
const CLAVE_AMIGO_PENDIENTE='gradehub_amigo_pendiente';
const URL_AMIGOS='https://gradehub.cl/';
let amigosDisponibleCache=false,amigosEstadoCache=null,amigosListaCache=null,amigosHorariosCache=new Map(),amigosVersion=0,amigosCargando=false;
let amigosGruposDisponible=false,amigosGruposCache=null,amigosNotasDisponible=false,amigosNotasComparte=false,amigosNotasCache=new Map();
let _notasPublicadas=null,_notasTimer=null;
let amigosCalendarioDisponible=false,amigosPruebasComparte=false,_pruebasPublicadas=null;
let amigosAvisosDisponible=false;
// Maqueta #1428: Grupos y Tus amigos en pestañas; Solicitudes, a pantalla completa.
// null: todavía no elige. Sin ningún grupo parte en «Tus amigos», que es lo
// primero que hace falta: antes una cuenta nueva caía en «Crea tu primer grupo»
// sin tener a quién invitar.
let amigosPestana=null,amigosVistaSolicitudes=false;
function pestanaAmigosActual(){
  if(!amigosGruposDisponible)return 'amigos';
  return amigosPestana||((amigosGruposCache||[]).some(g=>g.estado==='miembro')?'grupos':'amigos');
}

// Un link gradehub.cl/?amigo=usuario deja el username guardado hasta que la
// persona tenga sesión y Amigos esté listo; entonces se abre «Agregar» (en la
// web, la hoja de amigos-invitacion.js). Va en localStorage y dura una semana:
// en sessionStorage se perdía si el teléfono cerraba la app o la pestaña a
// media creación de la cuenta (ir a Google, buscar un correo).
const CLAVE_GRUPO_PENDIENTE='gradehub_enlace_grupo',CLAVE_INVITACION_FECHA='gradehub_invitacion_fecha',INVITACION_DIAS=7;
function guardarInvitacionPendiente(clave,valor){
  try{
    const nueva=leerInvitacionPendiente(clave)!==valor;
    localStorage.setItem(CLAVE_INVITACION_FECHA,String(Date.now()));
    localStorage.setItem(clave,valor);
    // Un link nuevo se cuenta una vez, no en cada recarga. Nunca de quién es.
    if(nueva)track('invitacion_amigos',{accion:'abierta',tipo:clave===CLAVE_GRUPO_PENDIENTE?'grupo':'amigo'});
  }catch(e){}
}
function leerInvitacionPendiente(clave){
  try{
    const valor=localStorage.getItem(clave);if(!valor)return null;
    const fecha=Number(localStorage.getItem(CLAVE_INVITACION_FECHA));
    if(fecha&&Date.now()-fecha>INVITACION_DIAS*864e5){olvidarInvitacionPendiente(clave);return null;}
    return valor;
  }catch(e){return null;}
}
function olvidarInvitacionPendiente(clave){try{localStorage.removeItem(clave);}catch(e){}}
(function capturarAmigoDelLink(){
  try{
    if(typeof location==='undefined'||!location.search)return;
    const u=new URLSearchParams(location.search).get('amigo');
    if(u&&/^@?[A-Za-z0-9._]{3,20}$/.test(u))guardarInvitacionPendiente(CLAVE_AMIGO_PENDIENTE,u.replace(/^@/,'').toLowerCase());
  }catch(e){}
})();

function amigosVisible(){
  return amigosDisponibleCache&&typeof enAppNativa==='function'&&enAppNativa()&&!(typeof esCuentaProfesor==='function'&&esCuentaProfesor());
}
function linkAmigo(username){return `${URL_AMIGOS}?amigo=${encodeURIComponent(username)}`;}
// Los mensajes del SQL ya están escritos para la persona; solo se les pone mayúscula.
// Solo se muestra tal cual lo que el SQL escribe para la persona: un `raise
// exception` (código P0001). Los demás errores de Postgres o PostgREST (llave
// foránea, duplicado, JWT) son técnicos: antes salían crudos, p. ej. «insert
// or update on table "usernames" violates foreign key constraint» al elegir
// username con una sesión de una cuenta que ya no existe.
const TEXTO_SESION_AMIGOS='Tu sesión ya no es válida. Vuelve a entrar para seguir.';
function sesionAmigosInvalida(error){
  if(!error)return false;
  const code=String(error.code||''),m=String(error.message||'');
  return /^PGRST30[0-3]$/.test(code)||error.status===401||/jwt|iniciado sesi[oó]n/i.test(m);
}
function mensajeErrorAmigos(error){
  if(sesionAmigosInvalida(error))return TEXTO_SESION_AMIGOS;
  const code=String(error&&error.code||'');
  if(code&&code!=='P0001')return 'No se pudo completar. Intenta de nuevo.';
  const m=String(error&&error.message||'').replace(/^.*?exception:\s*/i,'').trim();
  return m&&m.length<=139&&!/function|relation|permission|column|syntax|constraint|violates|fetch|network|load failed/i.test(m)?m.charAt(0).toUpperCase()+m.slice(1):'No se pudo conectar. Intenta de nuevo.';
}
async function rpcAmigos(nombre,args){
  if(!supabaseClient||!currentUser)throw new Error('hay que haber iniciado sesión');
  const usuario=currentUser;
  let {data,error}=await supabaseClient.rpc(nombre,args||{});
  // Un JWT vencido (la app quedó días abierta) se arregla solo: se refresca
  // una vez y se reintenta, como rpcAgente.
  if(error&&sesionAmigosInvalida(error)&&currentUser===usuario){
    try{await supabaseClient.auth.refreshSession();}catch(e){}
    if(currentUser===usuario)({data,error}=await supabaseClient.rpc(nombre,args||{}));
  }
  if(error)throw error;
  return data;
}
// ─── Sin conexión al entrar ───
// Si la app se abría en el metro o con mala señal, la única pregunta fallaba y
// Amigos desaparecía hasta cerrar y abrir. Ahora se vuelve a preguntar al
// recuperar la señal, al volver a la app o tras un rato. Si el servidor dice
// que la función no existe, o la sesión ya no sirve, no hay nada que reintentar.
const AMIGOS_REINTENTOS_MS=[5e3,3e4,12e4];
let _amigosPorReintentar=false,_amigosReintentos=0,_amigosReintentoTimer=null,amigosExtrasPendientes=false,amigosErrorCarga=false;
const faltaFuncionAmigos=e=>/PGRST202|could not find the function/i.test(`${e&&e.code} ${e&&e.message}`);
function dejarDeReintentarAmigos(){_amigosPorReintentar=false;_amigosReintentos=0;clearTimeout(_amigosReintentoTimer);}
async function reintentarCargaAmigos(){
  if(!_amigosPorReintentar||!currentUser)return;
  _amigosPorReintentar=false;clearTimeout(_amigosReintentoTimer);
  if(await cargarAmigos()){
    if(typeof recalcularNavTabs==='function')recalcularNavTabs();
    pintarInsigniaAmigos();
  }
}
function programarReintentoAmigos(){
  _amigosPorReintentar=true;clearTimeout(_amigosReintentoTimer);
  const espera=AMIGOS_REINTENTOS_MS[_amigosReintentos++];
  if(!espera)return;
  _amigosReintentoTimer=setTimeout(reintentarCargaAmigos,espera);
  if(_amigosReintentoTimer&&typeof _amigosReintentoTimer.unref==='function')_amigosReintentoTimer.unref();
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('online',()=>{reintentarCargaAmigos();});
// Una pregunta al entrar, sin bloquear nada (igual que profesor y admin).
async function cargarAmigos(){
  const v=amigosVersion;
  if(!supabaseClient||!currentUser){amigosDisponibleCache=false;return false;}
  try{
    const estado=await rpcAmigos('amigos_estado');
    if(v!==amigosVersion)return false;
    dejarDeReintentarAmigos();
    amigosDisponibleCache=true;amigosEstadoCache=estado||{};
    await sondearExtrasAmigos(v);
    abrirAmigoPendiente();
    // En la app, la lista se trae al entrar para que el widget no espere a que
    // abras la pestaña.
    if(typeof pluginWidgets==='function'&&pluginWidgets())refrescarAmigos();
    programarRevisionAmigos();
  }catch(e){
    if(v===amigosVersion){
      amigosDisponibleCache=false;
      if(!faltaFuncionAmigos(e)&&!sesionAmigosInvalida(e))programarReintentoAmigos();
    }
  }
  return amigosDisponibleCache;
}
// Grupos y notas: si su SQL no está aplicado, esa parte simplemente no aparece.
async function sondearExtrasAmigos(v){
  const [g,n,c]=await Promise.allSettled([rpcAmigos('mis_grupos'),rpcAmigos('amigos_notas_estado'),rpcAmigos('amigos_pruebas_estado')]);
  if(v!==amigosVersion)return;
  // Un corte de señal no es «no está aplicado»: se vuelve a preguntar al refrescar.
  amigosExtrasPendientes=[g,n,c].some(x=>x.status==='rejected'&&!faltaFuncionAmigos(x.reason));
  amigosCalendarioDisponible=c.status==='fulfilled';amigosPruebasComparte=amigosCalendarioDisponible&&c.value===true;
  // Avisos: solo en la app y con amigos_avisos.sql. Olvidar un token que no
  // existe no hace nada y dice si la función está.
  if(pluginAvisosAmigos()){
    try{await rpcAmigos('olvidar_dispositivo',{p_token:'0'});if(v===amigosVersion)amigosAvisosDisponible=true;}catch(e){amigosAvisosDisponible=false;}
    if(amigosAvisosDisponible)renovarAvisosAmigos();
  }
  amigosGruposDisponible=g.status==='fulfilled';amigosGruposCache=amigosGruposDisponible&&Array.isArray(g.value)?g.value:(amigosGruposDisponible?[]:null);
  amigosNotasDisponible=n.status==='fulfilled';amigosNotasComparte=!!(amigosNotasDisponible&&n.value&&n.value.comparte);
}
function olvidarAmigos(){
  if(typeof document!=='undefined')document.querySelector?.('#amigos-body .grupo-actividad')?.remove();
  borrarAmigosWidget();
  amigosVersion++;amigosDisponibleCache=false;amigosEstadoCache=null;amigosListaCache=null;amigosHorariosCache=new Map();
  amigosGruposDisponible=false;amigosGruposCache=null;amigosNotasDisponible=false;amigosNotasComparte=false;amigosNotasCache=new Map();
  amigosGrupoDetalle=null;amigosGrupoProximo=new Map();amigosGrupoNuevas=new Map();
  amigosPestana=null;amigosVistaSolicitudes=false;
  dejarDeReintentarAmigos();amigosExtrasPendientes=false;amigosErrorCarga=false;
  _notasPublicadas=null;clearTimeout(_notasTimer);
  amigosCalendarioDisponible=false;amigosPruebasComparte=false;_pruebasPublicadas=null;amigosAvisosDisponible=false;
  _amigosFirma=null;if(_amigosTimer)clearInterval(_amigosTimer);_amigosTimer=null;
}
// silencioso: la revisión automática no muestra errores ni repinta si nada
// cambió o si la persona está escribiendo en la pestaña.
// Si ya hay una consulta en camino, lo que se acaba de hacer (aceptar, salir de
// un grupo) no viene en ella: se pide otra al terminar. Antes se saltaba, y la
// solicitud recién aceptada seguía ahí hasta la revisión siguiente.
let _amigosEnCurso=null,_amigosEnEspera=null;
function refrescarAmigos(opc={}){
  if(!amigosVisible())return Promise.resolve();
  if(_amigosEnCurso){
    if(opc.silencioso||opc.reusar)return _amigosEnCurso;
    return _amigosEnEspera||(_amigosEnEspera=_amigosEnCurso.then(()=>{_amigosEnEspera=null;return refrescarAmigos(opc);}));
  }
  return _amigosEnCurso=traerAmigos(opc,()=>{_amigosEnCurso=null;});
}
async function traerAmigos(opc,terminar){
  amigosCargando=true;const v=amigosVersion;let cambio=true;
  try{
    if(amigosExtrasPendientes)await sondearExtrasAmigos(v);
    const [estado,lista,horarios,grupos,notas]=await Promise.all([rpcAmigos('amigos_estado'),rpcAmigos('mis_amistades'),rpcAmigos('amigos_horarios'),
      amigosGruposDisponible?rpcAmigos('mis_grupos'):null,amigosNotasDisponible&&amigosNotasComparte?rpcAmigos('amigos_notas'):null]);
    if(v!==amigosVersion)return;
    const firma=JSON.stringify([estado,lista,horarios,grupos,notas]);
    cambio=firma!==_amigosFirma;_amigosFirma=firma;
    if(amigosErrorCarga)cambio=true;
    amigosErrorCarga=false;
    amigosEstadoCache=estado||{};amigosListaCache=lista||[];
    amigosHorariosCache=new Map((horarios||[]).map(h=>[h.id,normalizarRamosAmigo(h.ramos)]));
    if(amigosGruposDisponible)amigosGruposCache=Array.isArray(grupos)?grupos:[];
    amigosNotasCache=new Map((Array.isArray(notas)?notas:[]).map(n=>[n.id,Array.isArray(n.ramos)?n.ramos:[]]));
  }catch(e){
    // Sin lista todavía, la pantalla lo dice y ofrece reintentar. Antes quedaba
    // «Agrega a tu primer amigo», como si no tuvieras a nadie.
    if(v===amigosVersion){
      if(!amigosListaCache)amigosErrorCarga=mensajeErrorAmigos(e);
      // Sin conexión ya lo dice el aviso de arriba y la lista guardada sigue ahí.
      else if(!opc.silencioso&&!(typeof navigator!=='undefined'&&navigator.onLine===false))showToast(mensajeErrorAmigos(e),true);
    }
  }finally{amigosCargando=false;terminar();}
  if(v!==amigosVersion)return;
  if(amigosGrupoDetalle&&currentTab==='amigos'){
    if(!amigosGruposCache?.some(g=>g.id===amigosGrupoDetalle.id&&g.estado==='miembro')){
      volverDeGrupo();
    }else await cargarActividadGrupo(amigosGrupoDetalle);
  }
  _amigosRefrescadoAt=Date.now();
  if(typeof currentTab!=='undefined'&&currentTab==='amigos'&&(opc.silencioso?cambio&&!escribiendoEnAmigos():true))pintarAmigos();
  pintarInsigniaAmigos();
  publicarNotasAmigos();publicarPruebasAmigos();publicarAmigosWidget();
  if(!opc.silencioso)cargarProximosGrupos();
}
function renderAmigos(){
  pintarAmigos();
  refrescarAmigos({reusar:true});
}
// Solicitudes de amistad e invitaciones a grupos: las dos esperan una respuesta.
function pendientesAmigos(){
  return (Number(amigosEstadoCache&&amigosEstadoCache.recibidas)||0)+(amigosGruposCache||[]).filter(g=>g.estado==='invitado').length;
}
// El número de solicitudes, sobre el ícono de la pestaña (HIG: Tab bars, badges).
function pintarInsigniaAmigos(){
  const btn=typeof document!=='undefined'&&document.getElementById('nav-amigos');if(!btn)return;
  const n=pendientesAmigos()+totalNuevasGrupos();
  let marca=btn.querySelector('.nav-insignia');
  if(!n){if(marca)marca.remove();btn.setAttribute('aria-label','Amigos');return;}
  if(!marca){marca=document.createElement('span');marca.className='nav-insignia';marca.setAttribute('aria-hidden','true');btn.querySelector('.nav-icon').appendChild(marca);}
  marca.textContent=n>9?'9+':String(n);
  btn.setAttribute('aria-label',`Amigos, ${n} ${n===1?'pendiente':'pendientes'}`);
}

// ─── Widget «Hoy en la u» (app iOS) ───
// Los bloques de clases de los amigos para hoy y los siete días siguientes,
// sacados de lo mismo que muestra la pestaña (resumenHorarioClases, que ya deja
// fuera las clases «no voy»). El widget decide con la hora quién está libre;
// acá no viaja ninguna nota, ramo ni sigla: solo nombre de pila, inicial y horas.
function resumenAmigosParaWidget(ahora=new Date()){
  const amigos=(amigosListaCache||[]).filter(a=>a.estado==='amigos');
  // El horario de un amigo no dice de qué semestre es. Si ya cerraste el tuyo,
  // no se muestra quién está en clases (como en los grupos); si no, vale hasta
  // que termina ese semestre. Sin esto salían «en clases» en pleno enero.
  const terminadas=sinClasesAmigos(ahora),periodo=enVerano(ahora)?null:periodoDeRamosActuales(S,ahora);
  const conClases=terminadas?[]:amigos.map(a=>{
    const ramos=amigosHorariosCache.get(a.id);if(!ramos)return null;
    const bloques=resumenHorarioClases(ramos,ahora,periodo).clasesProximas.slice(0,40).map(c=>({fecha:c.fecha,inicioAt:c.inicioAt,finAt:c.finAt,sala:c.sala||null}));
    if(!bloques.length)return null;
    const nombre=String(a.nombre||a.username).trim().split(/\s+/)[0].slice(0,20);
    return {id:a.id,nombre,inicial:(nombre[0]||'?').toUpperCase(),bloques};
  }).filter(Boolean).slice(0,12);
  return {version:1,actualizado:new Date(ahora).toISOString(),fechaHoy:fechaHorarioChile(new Date(ahora).getTime()),total:amigos.length,...(terminadas?{clasesTerminadas:true}:{}),amigos:conClases};
}
function publicarAmigosWidget(){
  const p=typeof pluginWidgets==='function'&&pluginWidgets();
  if(!p||typeof p.guardarAmigos!=='function'||!amigosVisible()||!amigosListaCache)return;
  try{const r=p.guardarAmigos({json:JSON.stringify(resumenAmigosParaWidget())});if(r&&typeof r.catch==='function')r.catch(()=>{});}catch(e){}
}
function borrarAmigosWidget(){
  const p=typeof pluginWidgets==='function'&&pluginWidgets();
  if(!p||typeof p.borrarAmigos!=='function')return;
  try{const r=p.borrarAmigos();if(r&&typeof r.catch==='function')r.catch(()=>{});}catch(e){}
}
// ─── Al día sin cerrar la app (Lucas, 2026-11-21) ───
// Antes la lista se pedía solo al entrar: si alguien te agregaba, no lo veías
// hasta cerrar y abrir. Ahora, con la app a la vista, se revisa cada 45 s y al
// volver a ella. En la pestaña Amigos se trae todo; en otra, solo el estado y
// los grupos (dos preguntas) para el número sobre el ícono, y si llegó algo
// nuevo se trae la lista para que al abrir ya esté. Cada 15 minutos se trae
// todo igual, para el widget. Con la app en segundo plano no corre nada.
// Cada consulta deja una línea en los logs de Supabase (plan gratis, 1 GB): 3 min basta.
const AMIGOS_REVISION_MS=180e3;
let _amigosRefrescadoAt=0,_amigosRevisadoAt=0,_amigosRevisando=false,_amigosTimer=null,_amigosFirma=null;
function appALaVista(){return typeof document==='undefined'||document.visibilityState!=='hidden';}
function escribiendoEnAmigos(){
  const a=typeof document!=='undefined'&&document.activeElement;
  return !!(a&&typeof a.closest==='function'&&a.closest('#amigos-body')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox');
}
async function revisarAmigos(){
  if(_amigosPorReintentar&&appALaVista())return reintentarCargaAmigos();
  if(!amigosVisible()||amigosCargando||_amigosRevisando||!appALaVista())return;
  _amigosRevisadoAt=Date.now();
  if((typeof currentTab!=='undefined'&&currentTab==='amigos')||Date.now()-_amigosRefrescadoAt>15*6e4)return refrescarAmigos({silencioso:true});
  _amigosRevisando=true;const v=amigosVersion;let nuevo=false;
  try{
    const [estado,grupos]=await Promise.all([rpcAmigos('amigos_estado'),amigosGruposDisponible?rpcAmigos('mis_grupos'):null]);
    if(v!==amigosVersion)return;
    const antes=pendientesAmigos();
    amigosEstadoCache=estado||{};
    if(amigosGruposDisponible&&Array.isArray(grupos))amigosGruposCache=grupos;
    nuevo=pendientesAmigos()!==antes;
    pintarInsigniaAmigos();
  }catch(e){}finally{_amigosRevisando=false;}
  if(nuevo&&v===amigosVersion)return refrescarAmigos({silencioso:true});
}
function programarRevisionAmigos(){
  if(_amigosTimer)clearInterval(_amigosTimer);_amigosTimer=null;
  if(typeof setInterval!=='function'||!amigosVisible()||!appALaVista())return;
  _amigosTimer=setInterval(revisarAmigos,AMIGOS_REVISION_MS);
  if(_amigosTimer&&typeof _amigosTimer.unref==='function')_amigosTimer.unref();
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&Date.now()-_amigosRevisadoAt>5e3)revisarAmigos();
  programarRevisionAmigos();
});

// ─── Pintar ───
const inicialAmigo=a=>esc(((a.nombre||a.username||'?').trim()[0]||'?').toUpperCase());
// Sin nombre, el título ya es su @usuario: la línea de abajo no lo repite.
const arrobaAmigo=a=>a.nombre?'@'+a.username:'';
const nombreAmigo=a=>a.nombre?`${a.nombre}${a.apellido?' '+a.apellido:''}`:'@'+a.username;
// Amigos es dentro de la misma U (el servidor ya no entrega a nadie de otra).
// Este cruce queda por si alguien cambia de U con la lista ya cargada: la misma
// sigla puede ser otro ramo en otra universidad.
function mismaUAmigo(a){return !!(a&&a.universidad&&S.tenant&&a.universidad===S.tenant);}
// Con el semestre recién archivado se cruzan los ramos archivados (ramosParaCompartir).
function ramosEnComunAmigo(a,ramos){return mismaUAmigo(a)?ramosEnComun(ramosParaCompartir(),ramos):[];}
// El mismo código en toda la pestaña (historias, lista, ficha y grupo):
// anillo de color = libre ahora en la u; anillo gris = en clases.
function anilloAmigo(e){return e&&e.estado==='libre'?' libre':e&&e.estado==='clase'?' en-clase':'';}
const ORDEN_ESTADO_AMIGO={clase:0,libre:1,termino:2,sinclases:3,sinhorario:4};
// Turno contigo solo si los dos tienen horario: sin datos no se dice «no
// coinciden» (la fila ya dice «Sin horario cargado»).
function turnoConmigo(ramos){
  const con=l=>(l||[]).some(r=>copiarHorario(r.horario).length);
  return con(S.ramos)&&con(ramos)?matchTurno(S.ramos,ramos):null;
}
// «lun y mié»: los días cortos, para que quepa en una fila de 390 px.
const diasCortosTurno=m=>listaNombres(m.dias.map(d=>d.nombre.slice(0,3).toLowerCase()));
// En las listas (Tus amigos y los integrantes de un grupo): «Turno perfecto»
// como etiqueta y los días si coinciden solo algunos.
function turnoFilaHTML(m){
  if(!m||m.tipo==='ninguno')return {linea:'',chip:''};
  return m.tipo==='perfecto'?{linea:'',chip:'<span class="amigo-chip perfecto">Turno perfecto</span>'}
    :{linea:`<small class="amigo-turno-linea">Turno ${esc(diasCortosTurno(m))}</small>`,chip:''};
}
function filaAmigoHTML(a,ahora){
  const ramos=amigosHorariosCache.get(a.id);
  const vacaciones=sinClasesAmigos(ahora),est=ramos&&!vacaciones?estadoAhoraAmigo(ramos,ahora):null;
  const comun=ramos?ramosEnComunAmigo(a,ramos).length:0;
  const linea=vacaciones?arrobaAmigo(a):est?textoEstadoAmigo(est):'No comparte su horario';
  const t=turnoFilaHTML(vacaciones?null:turnoConmigo(ramos));
  return `<li data-buscar="${buscableAmigo(a)}"><button type="button" class="amigo-fila" data-amigos="ver" data-id="${esc(a.id)}">
    <span class="amigo-avatar${est?anilloAmigo(est):''}" aria-hidden="true">${inicialAmigo(a)}</span>
    <span class="amigo-texto"><b>${esc(nombreAmigo(a))}</b>${linea?`<small>${esc(linea)}</small>`:''}${t.linea}</span>
    ${t.chip||(comun?`<span class="amigo-comun">${comun}<span class="sr-only"> ${comun===1?'ramo':'ramos'}</span> en común</span>`:'')}
    <svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
  </button></li>`;
}
// El match de turno en la ficha: destacado si es perfecto, días si es parcial.
function turnoFichaHTML(m){
  if(m.tipo==='ninguno')return '<p class="amigos-vacio-texto">Esta semana ningún día llegan y se van a la misma hora.</p>';
  return `<div class="amigo-turno${m.tipo==='perfecto'?' perfecto':''}"><b>${esc(m.tipo==='perfecto'?'Turno perfecto':`Turno el ${listaDiasTurno(m.dias)}`)}</b>
    ${m.tipo==='perfecto'?'<small>Llegan y se van a la misma hora todos los días que van.</small>':''}</div>
    <ul class="amigo-lista">${m.dias.map(d=>`<li><span>${esc(d.nombre)}</span><span class="amigo-horas">${esc(textoTurno(d))}</span></li>`).join('')}</ul>`;
}
// Lo tuyo (username, cuántos amigos y grupos, compartir perfil) vive en la
// pestaña Perfil (Lucas, 2026-11-21): acá queda solo lo de los amigos.
function cifrasAmigos(){
  if(!amigosListaCache)return null;
  return {amigos:amigosListaCache.filter(a=>a.estado==='amigos').length,grupos:amigosGruposDisponible?(amigosGruposCache||[]).filter(g=>g.estado==='miembro').length:null};
}
// Como las historias de Instagram, pero con lo útil: quién está hoy en la u.
// Anillo de color = libre ahora (para juntarse); gris = en clases.
function historiasAmigosHTML(amigos,ahora){
  if(sinClasesAmigos(ahora))return '';
  const hoy=amigos.map(a=>{const r=amigosHorariosCache.get(a.id);return {a,e:r?estadoAhoraAmigo(r,ahora):null};})
    .filter(x=>x.e&&(x.e.estado==='libre'||x.e.estado==='clase'))
    .sort((x,y)=>(x.e.estado==='libre'?0:1)-(y.e.estado==='libre'?0:1));
  if(!hoy.length)return '';
  return `<section class="amigos-historias" aria-label="Hoy en la u"><ul>${hoy.map(({a,e})=>{
    const pila=(a.nombre||a.username).split(' ')[0],sub=e.estado==='libre'?'Libre':`Hasta ${e.hasta}`;
    return `<li><button type="button" class="amigos-historia" data-amigos="ver" data-id="${esc(a.id)}" aria-label="${esc(nombreAmigo(a))}: ${esc(textoEstadoAmigo(e))}">
      <span class="historia-anillo ${e.estado==='libre'?'libre':'en-clase'}"><span class="amigo-avatar" aria-hidden="true">${inicialAmigo(a)}</span></span>
      <span class="historia-nombre">${esc(pila)}</span><small>${esc(sub)}</small></button></li>`;
  }).join('')}</ul></section>`;
}
function pintarAmigos(){
  const caja=typeof document!=='undefined'&&document.getElementById('amigos-body');if(!caja)return;
  if(typeof invitacionAppWebVisible==='function'&&invitacionAppWebVisible()){pintarInvitacionAppWeb(caja);return;}
  if(!amigosVisible()){caja.innerHTML='<p class="amigos-vacio-texto">Inicia sesión para agregar amigos.</p>';return;}
  const e=amigosEstadoCache||{};
  if(!e.username){pintarElegirUsername(caja);return;}
  if(amigosGrupoDetalle){pintarActividadGrupo(amigosGrupoDetalle);return;}
  if(amigosVistaSolicitudes&&amigosListaCache){pintarSolicitudes(caja);return;}
  if(!amigosListaCache&&amigosErrorCarga&&!amigosCargando){caja.innerHTML=`<section class="amigos-vacio" role="status"><h2>No pudimos cargar a tus amigos</h2><p>${esc(amigosErrorCarga)}</p>
    <button type="button" class="btn-primary" data-amigos="reintentar">Reintentar</button></section>`;return;}
  // Mientras llega la lista, su forma (como Instagram), no un «Cargando…».
  if(!amigosListaCache){caja.innerHTML=esqueletoHTML('Cargando amigos',
    '<div class="amigos-perfil-fila"><span class="esq esq-avatar"></span><span class="esq esq-linea"></span></div>'+
    [1,2,3].map(()=>'<div class="esq-fila"><span class="esq esq-circulo"></span><span class="esq esq-texto"></span></div>').join(''),'amigos-esqueleto');return;}
  const ahora=new Date(),lista=amigosListaCache,vacaciones=sinClasesAmigos(ahora);
  const amigos=lista.filter(a=>a.estado==='amigos').map(a=>({a,e:!vacaciones&&amigosHorariosCache.get(a.id)?estadoAhoraAmigo(amigosHorariosCache.get(a.id),ahora):null}))
    .sort((x,y)=>(ORDEN_ESTADO_AMIGO[x.e?.estado]??5)-(ORDEN_ESTADO_AMIGO[y.e?.estado]??5)||nombreAmigo(x.a).localeCompare(nombreAmigo(y.a),'es')).map(x=>x.a);
  const pestana=pestanaAmigosActual();
  const pend=pendientesDeLista().total;
  const tab=(clave,texto)=>`<button type="button" role="tab" id="amigos-tab-${clave}" class="amigos-pestana" data-amigos="pestana" data-pestana="${clave}" aria-selected="${pestana===clave}" aria-controls="amigos-panel"${pestana===clave?'':' tabindex="-1"'}>${texto}</button>`;
  // La revisión automática repinta: lo que estabas buscando se mantiene.
  const filtro=caja.querySelector?.('[data-filtro-amigos]'),buscado=filtro&&filtro.value?{id:filtro.id,valor:filtro.value}:null;
  caja.innerHTML=`
    ${preguntarAvisosHTML(amigos.length+pend>0)}
    <div class="amigos-barra">
      ${amigosGruposDisponible?`<div class="amigos-pestanas" role="tablist" aria-label="Amigos">${tab('grupos','Grupos')}${tab('amigos','Tus amigos')}</div>`:'<h2 class="amigos-barra-titulo">Tus amigos</h2>'}
      <button type="button" class="amigos-solicitudes-boton" data-amigos="solicitudes" aria-label="${pend?`Solicitudes, ${pend} ${pend===1?'pendiente':'pendientes'}`:'Solicitudes'}">${ICONO_BANDEJA}<span>Solicitudes</span>${pend?`<span class="amigos-cuenta" aria-hidden="true">${pend>99?'99+':pend}</span>`:''}</button>
    </div>
    <div id="amigos-panel" class="amigos-panel"${amigosGruposDisponible?` role="tabpanel" aria-labelledby="amigos-tab-${pestana}"`:''}>
      ${pestana==='grupos'?panelGruposHTML():panelAmigosHTML(amigos,ahora,e)}
    </div>`;
  const campo=buscado&&document.getElementById(buscado.id);
  if(campo&&campo.isConnected){campo.value=buscado.valor;filtrarListaAmigos(campo);}
}
// Solicitudes de amistad e invitaciones a grupos, con lo que ya enviaste.
function pendientesDeLista(){
  const lista=amigosListaCache||[];
  const recibidas=lista.filter(a=>a.estado==='recibida'),enviadas=lista.filter(a=>a.estado==='enviada');
  const invitaciones=amigosGruposDisponible?(amigosGruposCache||[]).filter(g=>g.estado==='invitado'):[];
  return {recibidas,enviadas,invitaciones,total:recibidas.length+invitaciones.length};
}
const ICONO_BANDEJA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5z"/></svg>';
const ICONO_LUPA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>';
// Para buscar sin tildes ni mayúsculas: «jose» encuentra a José.
const textoBuscableAmigos=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const buscableAmigo=a=>esc(textoBuscableAmigos([nombreAmigo(a),a.username].join(' ')));
// El buscador filtra lo que ya está en pantalla: no consulta la red.
function buscadorAmigosHTML(id,texto){
  return `<label class="amigos-campo amigos-filtro" for="${id}">${ICONO_LUPA}<span class="sr-only">${texto}</span>
    <input id="${id}" type="search" placeholder="${texto}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" data-filtro-amigos></label>`;
}
function filtrarListaAmigos(input){
  const raiz=input.closest('.amigos-panel,.amigos-solicitudes');if(!raiz)return;
  const q=textoBuscableAmigos(input.value.trim());let visibles=0;
  for(const li of raiz.querySelectorAll('[data-buscar]')){const ok=!q||li.dataset.buscar.includes(q);li.hidden=!ok;if(ok)visibles++;}
  for(const sec of raiz.querySelectorAll('[data-filtrable]'))sec.hidden=!!q&&!sec.querySelector('[data-buscar]:not([hidden])');
  for(const ul of raiz.querySelectorAll('.amigos-lista-amigos,.amigos-grupos'))ul.hidden=!!q&&!visibles;
  const nada=raiz.querySelector('.amigos-sin-resultados');if(nada)nada.hidden=!q||visibles>0;
}
function panelGruposHTML(){
  const mios=(amigosGruposCache||[]).filter(g=>g.estado==='miembro');
  if(!mios.length)return `<section class="amigos-vacio"><h2>Crea tu primer grupo</h2><p>Comparte pruebas, salas y horarios con tus amigos.</p>
    <button type="button" class="btn-primary" data-amigos="grupo-nuevo">Crear grupo</button></section>`;
  return `<div class="amigos-herramientas">${buscadorAmigosHTML('amigos-buscar-grupos','Buscar grupos')}
      <button type="button" class="amigos-crear" data-amigos="grupo-nuevo" aria-label="Crear grupo">${ICONO_MAS}<span>Grupo</span></button></div>
    ${seccionGruposHTML()}
    <p class="amigos-vacio-texto amigos-sin-resultados" role="status" hidden>No tienes grupos con ese nombre.</p>`;
}
function panelAmigosHTML(amigos,ahora,e){
  const mioConHorario=S.ramos.some(r=>copiarHorario(r.horario).length);
  if(!amigos.length)return `<section class="amigos-vacio"><h2>Agrega a tu primer amigo</h2><p>Mándales tu link o búscalos por su nombre o username.</p>
      <button type="button" class="btn-primary" data-amigos="invitar">Invitar amigos</button>
      <button type="button" class="amigos-link" data-amigos="agregar">Buscar amigos</button></section>
    ${privacidadAmigosHTML(e)}`;
  return `${historiasAmigosHTML(amigos,ahora)}
    <div class="amigos-herramientas">${buscadorAmigosHTML('amigos-buscar-amigos','Buscar amigos')}
      <button type="button" class="amigos-crear" data-amigos="agregar" aria-label="Agregar amigo">${ICONO_MAS}<span>Amigo</span></button></div>
    ${mioConHorario||sinClasesAmigos(ahora)?'':'<p class="amigos-aviso">Agrega el horario de tus ramos para ver cuándo coinciden y con quién puedes hacer turno.</p>'}
    <ul class="grupo-celdas amigos-lista-amigos" id="amigos-seccion-amigos" role="list" aria-label="Tus amigos">${amigos.map(a=>filaAmigoHTML(a,ahora)).join('')}</ul>
    <p class="amigos-vacio-texto amigos-sin-resultados" role="status" hidden>Ningún amigo coincide con tu búsqueda.</p>
    ${privacidadAmigosHTML(e)}`;
}
// Los mismos interruptores en la pestaña y en la hoja de Perfil › Privacidad.
// Pueden estar las dos copias en la página: la de la hoja lleva otros ids.
// Aparecer en búsquedas y mostrar el apellido: sin amigos_visibilidad.sql el
// estado no trae las claves y los interruptores no existen.
const conVisibilidadAmigos=e=>typeof e.aparece_busqueda==='boolean';
function visibilidadAmigosHTML(e){
  if(!conVisibilidadAmigos(e))return '';
  const fila=(clave,titulo,detalle,si)=>`<li><label class="amigos-ajuste" for="amigos-${clave}"><span><b>${titulo}</b><small>${detalle}</small></span>
          <input id="amigos-${clave}" type="checkbox" role="switch" data-compartir="${clave}"${si?' checked':''}></label></li>`;
  return fila('busqueda','Aparecer en búsquedas','Si lo apagas, solo te encuentran con tu link o tu username exacto.',e.aparece_busqueda)
    +fila('apellido','Mostrar mi apellido','En búsquedas, solicitudes y grupos. Tus amigos siempre lo ven.',e.muestra_apellido);
}
function privacidadAmigosHTML(e,enHoja){
  const html=`<section class="perfil-grupo amigos-grupo">
      ${enHoja?'':'<h2>Privacidad</h2>'}
      <ul>
        <li><label class="amigos-ajuste" for="amigos-compartir"><span><b>Compartir mi horario</b><small>${amigosGruposDisponible?'Tus amigos y tus grupos':'Tus amigos'} ven tus ramos y tus clases.${amigosNotasDisponible?'':' Nunca tus notas.'}</small></span>
          <input id="amigos-compartir" type="checkbox" role="switch" data-compartir="horario"${e.comparte_horario!==false?' checked':''}></label></li>
        ${amigosNotasDisponible?`<li><label class="amigos-ajuste" for="amigos-notas"><span><b>Compartir notas</b><small>Solo en ramos que toman juntos y con amigos que también comparten.${amigosGruposDisponible?' Tus grupos ven solo cifras de todos.':''}</small></span>
          <input id="amigos-notas" type="checkbox" role="switch"${amigosNotasComparte?' checked':''} data-compartir="notas"></label></li>`:''}
        ${amigosCalendarioDisponible&&amigosGruposDisponible?`<li><label class="amigos-ajuste" for="amigos-pruebas"><span><b>Compartir fechas</b><small>Con tus grupos: ramo, evaluación y fecha de lo que viene. Nunca la nota ni la ponderación.</small></span>
          <input id="amigos-pruebas" type="checkbox" role="switch" data-compartir="pruebas"${amigosPruebasComparte?' checked':''}></label></li>`:''}
        ${visibilidadAmigosHTML(e)}
        <li><button type="button" class="perfil-fila" data-amigos="bloqueados"><span class="perfil-fila-titulo">Bloqueados</span><svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></li>
      </ul>
    </section>`;
  return enHoja?html.replace(/(for|id)="amigos-/g,'$1="hoja-amigos-'):html;
}
// Qué ven los demás, desde Perfil. Antes solo estaba al final de «Tus amigos»:
// quien buscaba cómo dejar de compartir su horario no lo encontraba en Perfil.
function abrirPrivacidadAmigos(){
  const e=amigosEstadoCache||{};if(!e.username)return;
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title" id="modal-titulo">Privacidad</h2>
    <p class="amigos-vacio-texto">${conVisibilidadAmigos(e)?'Tú decides qué ven los demás en tu universidad.':`Quien te busca en tu universidad ve tu nombre, tu apellido y @${esc(e.username)}. Lo demás lo decides tú.`}</p>
    ${privacidadAmigosHTML(e,true)}
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button></div>`;
  openModal();
}
const interruptoresAmigos=clave=>[...document.querySelectorAll(`[data-compartir="${clave}"]`)];
// Solicitudes a pantalla completa (maqueta #1428): invitaciones a grupos
// primero, después amistades, y lo que enviaste al final. Con más de cinco
// pendientes aparece un buscador.
function pintarSolicitudes(caja){
  const {recibidas,enviadas,invitaciones,total}=pendientesDeLista();
  const sub=a=>esc([arrobaAmigo(a),a.universidad&&TENANTS[a.universidad]?TENANTS[a.universidad].short:''].filter(Boolean).join(' · '));
  const persona=(a,botones)=>`<li class="amigo-solicitud amigos-solicitud-fila" data-buscar="${buscableAmigo(a)}">
      <span class="amigo-avatar" aria-hidden="true">${inicialAmigo(a)}</span>
      <span class="amigo-texto"><b>${esc(nombreAmigo(a))}</b><small>${sub(a)}</small></span>
      <span class="amigo-acciones">${botones}</span></li>`;
  const seccion=(titulo,n,lista)=>`<section class="amigos-solicitudes-seccion" data-filtrable><h2><span>${titulo}</span>${n?`<span class="amigos-cuenta" aria-label="${n} ${n===1?'pendiente':'pendientes'}">${n}</span>`:''}</h2><ul class="grupo-celdas" role="list">${lista}</ul></section>`;
  caja.innerHTML=`<section class="amigos-solicitudes" aria-labelledby="amigos-solicitudes-titulo">
    <div class="amigos-vista-barra"><button type="button" class="amigos-volver" data-amigos="solicitudes-volver"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg>Amigos</button></div>
    <h1 id="amigos-solicitudes-titulo" class="amigos-vista-titulo" tabindex="-1">Solicitudes</h1>
    ${total>5?`<div class="amigos-herramientas">${buscadorAmigosHTML('amigos-buscar-solicitudes','Buscar por grupo o persona')}</div>`:''}
    ${invitaciones.length?seccion('Grupos',invitaciones.length,invitaciones.map(g=>`<li class="amigo-solicitud amigos-solicitud-fila" data-buscar="${esc(textoBuscableAmigos([g.nombre,g.invitado_por].join(' ')))}">
      ${avatarGrupoHTML(g.nombres)}
      <span class="amigo-texto"><b>${esc(g.nombre)}</b><small>${esc(g.invitado_por?`@${g.invitado_por} te invitó`:'Te invitaron')}</small>${g.nombres?.length?`<small>${esc(lineaGrupo(g))}</small>`:''}</span>
      <span class="amigo-acciones"><button type="button" class="amigo-boton amigo-rechazar" data-amigos="grupo-rechazar" data-id="${esc(g.id)}" aria-label="Rechazar la invitación a ${esc(g.nombre)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <button type="button" class="amigo-boton principal" data-amigos="grupo-aceptar" data-id="${esc(g.id)}" aria-label="Unirme a ${esc(g.nombre)}">Unirme</button></span></li>`).join('')):''}
    ${recibidas.length?seccion('Amigos',recibidas.length,recibidas.map(a=>persona(a,`<button type="button" class="amigo-boton amigo-rechazar" data-amigos="rechazar" data-id="${esc(a.id)}" aria-label="Rechazar a ${esc(nombreAmigo(a))}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <button type="button" class="amigo-boton principal" data-amigos="aceptar" data-id="${esc(a.id)}" aria-label="Aceptar a ${esc(nombreAmigo(a))}">Aceptar</button>`)).join('')):''}
    ${enviadas.length?seccion('Enviadas',0,enviadas.map(a=>persona(a,`<button type="button" class="amigo-boton" data-amigos="cancelar" data-id="${esc(a.id)}" aria-label="Cancelar la solicitud a ${esc(nombreAmigo(a))}">Cancelar</button>`)).join('')):''}
    ${total||enviadas.length?'<p class="amigos-vacio-texto amigos-sin-resultados" role="status" hidden>Nada coincide con tu búsqueda.</p>'
      :'<section class="amigos-vacio"><h2>Sin solicitudes</h2><p>Cuando alguien te agregue o te invite a un grupo, aparecerá aquí.</p><button type="button" class="amigos-link" data-amigos="agregar">Agregar amigo</button></section>'}
  </section>`;
}
function abrirSolicitudes(){
  amigosVistaSolicitudes=true;
  const scroll=document.querySelector('#screen-amigos .scroll');if(scroll)scroll.scrollTop=0;
  pintarAmigos();
  document.getElementById('amigos-solicitudes-titulo')?.focus?.({preventScroll:true});
}
function volverDeSolicitudes(){
  amigosVistaSolicitudes=false;pintarAmigos();
  document.querySelector('#amigos-body [data-amigos="solicitudes"]')?.focus?.({preventScroll:true});
}
function cambiarPestanaAmigos(clave){
  if(clave!=='grupos'&&clave!=='amigos'||clave===pestanaAmigosActual())return;
  amigosPestana=clave;pintarAmigos();
  document.getElementById('amigos-tab-'+clave)?.focus?.({preventScroll:true});
}

// ─── Elegir username ───
let _usernameTimer=null;
const TEXTO_USERNAME={invalido:'De 3 a 20: letras, números, punto o guion bajo.',reservado:'Ese username está reservado.',no_permitido:'Ese username no está permitido.',ocupado:'Ya está ocupado.',disponible:'Disponible.'};
// Variantes del nombre, de la más natural a la menos: nombre.apellido, solo
// el nombre y luego con dos cifras. Se sugiere la primera que el servidor da
// por libre; nunca una que al tiro diga «ocupado» o «reservado».
function sugerenciasUsername(){
  const limpio=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
  const nombre=limpio(S.userName),ap=limpio(S.userApellido);
  const corto=x=>x.slice(0,20).replace(/\.$/,'');
  const cifras=String(10+Math.floor(Math.random()*90));
  const base=[ap?nombre+'.'+ap:'',nombre];
  const todas=[...base,...base.map(b=>b&&corto(b.slice(0,18))+cifras)].map(corto);
  return [...new Set(todas)].filter(n=>/^[a-z0-9][a-z0-9._]{1,18}[a-z0-9]$/.test(n)&&!/[._]{2}/.test(n));
}
async function sugerirUsernameLibre(input){
  for(const n of sugerenciasUsername()){
    let r;try{r=await rpcAmigos('amigos_username_disponible',{p_username:n});}catch(e){return;}
    if(!input.isConnected||input.value)return; // ya escribió algo: no se lo pisamos
    if(r==='disponible'){input.value=n;revisarUsername(n);return;}
  }
}
function pintarElegirUsername(caja){
  // La primera vez: qué se gana, en tres líneas, y recién ahí el username
  // (como al empezar en Instagram o BeReal). Solo lo que esta cuenta tendrá.
  const beneficios=[
    ['Quién está en la U','Y quién está libre ahora para juntarse.'],
    ['Libres a la vez y turno','Cuándo coinciden y con quién llegas y te vas.'],
    ...(amigosGruposDisponible?[['Grupos de estudio',amigosCalendarioDisponible?'Salas reservadas y pruebas de todos en un calendario.':'Cuándo están todos libres.']]:[])
  ];
  caja.innerHTML=`<form class="amigos-username" id="amigos-username-form" novalidate>
    <div class="amigos-bienvenida">
      <span class="amigo-avatar perfil-grande" aria-hidden="true">${esc(userInitial())}</span>
      <h2>Tus amigos de la U</h2>
      <ul class="amigos-beneficios">${beneficios.map(([t,d])=>`<li><b>${esc(t)}</b><small>${esc(d)}</small></li>`).join('')}</ul>
    </div>
    <label class="modal-label" for="amigos-username">Elige tu username</label>
    <label class="amigos-campo" for="amigos-username"><span aria-hidden="true">@</span>
      <input id="amigos-username" type="text" inputmode="text" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="21" value="" aria-describedby="amigos-username-estado"></label>
    <p class="amigos-username-estado" id="amigos-username-estado" role="status" aria-live="polite"></p>
    <button type="submit" class="btn-primary" id="amigos-username-ok" disabled>Continuar</button>
    <p class="amigos-vacio-texto amigos-letra-chica">Te encuentran por tu nombre o username solo personas de tu universidad. Tu horario lo ven tus amigos y tus grupos. Tus notas no se comparten, salvo que lo actives.</p>
  </form>`;
  const input=caja.querySelector('#amigos-username');
  input.addEventListener('input',()=>revisarUsername(input.value));
  caja.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();guardarUsername(input.value);});
  sugerirUsernameLibre(input);
}
function revisarUsername(valor){
  clearTimeout(_usernameTimer);
  const est=document.getElementById('amigos-username-estado'),ok=document.getElementById('amigos-username-ok');
  if(ok.dataset.reentrar)return;
  const n=String(valor||'').trim().replace(/^@+/,'').toLowerCase();
  ok.disabled=true;est.className='amigos-username-estado';
  if(!n){est.textContent='';return;}
  if(!/^[a-z0-9][a-z0-9._]{1,18}[a-z0-9]$/.test(n)||/[._]{2}/.test(n)){est.textContent=TEXTO_USERNAME.invalido;return;}
  est.textContent='Revisando…';
  const cambio=()=>document.getElementById('amigos-username')?.value.trim().replace(/^@+/,'').toLowerCase()!==n;
  _usernameTimer=setTimeout(async()=>{
    try{
      const r=await rpcAmigos('amigos_username_disponible',{p_username:n});
      if(cambio())return;
      est.textContent=TEXTO_USERNAME[r]||'';est.classList.toggle('libre',r==='disponible');ok.disabled=r!=='disponible';
    }catch(e){
      if(cambio())return;
      // Sin respuesta no se sabe si está libre: el botón sirve de reintento,
      // porque fijar_username lo valida otra vez en el servidor.
      ok.disabled=false;
      mostrarErrorUsername(e);
    }
  },350);
}
// El error va en rojo (nunca con el verde de «Disponible»). Si la sesión ya no
// sirve, el botón principal pasa a «Volver a entrar»: una sola acción, la que
// arregla el problema. La llave foránea de usernames apunta a auth.users, así
// que un 23503 al fijarlo es una cuenta que ya no existe: también es sesión.
function sesionUsernameInvalida(e){return sesionAmigosInvalida(e)||String(e&&e.code||'')==='23503';}
function mostrarErrorUsername(e){
  const est=document.getElementById('amigos-username-estado'),ok=document.getElementById('amigos-username-ok');
  const sesion=sesionUsernameInvalida(e);
  if(est){est.textContent=sesion?TEXTO_SESION_AMIGOS:mensajeErrorAmigos(e);est.className='amigos-username-estado error';}
  if(!ok)return;
  if(sesion){ok.textContent='Volver a entrar';ok.dataset.reentrar='1';ok.disabled=false;}
}
function volverAEntrarDesdeUsername(){
  if(typeof closeModal==='function')closeModal();
  if(typeof signOut==='function')signOut();
}
async function guardarUsername(valor){
  const ok=document.getElementById('amigos-username-ok');
  if(ok&&ok.dataset.reentrar){volverAEntrarDesdeUsername();return;}
  if(ok)ok.disabled=true;
  try{
    const u=await rpcAmigos('fijar_username',{p_username:valor});
    amigosEstadoCache={...(amigosEstadoCache||{}),username:u};
    if(typeof vibrar==='function')vibrar('exito');
    renderAmigos();
    abrirAmigoPendiente();
  }catch(e){
    if(ok)ok.disabled=false;
    mostrarErrorUsername(e);
  }
}

// Cambiar el username desde Perfil, como «Nombre de usuario» en Editar perfil
// de Instagram: el campo con el actual, aviso de disponible y el límite de 14
// días dicho antes de escribir, no después de fallar. El plazo lo hace cumplir
// fijar_username (supabase/amigos.sql): si cambia uno, cambia el otro. También
// se abre desde Ajustes → Tu cuenta.
const DIAS_CAMBIO_USERNAME=14;
function proximoCambioUsername(cambiadoAt,ahora=new Date()){
  const t=Date.parse(cambiadoAt);if(!Number.isFinite(t))return null;
  const prox=new Date(t+DIAS_CAMBIO_USERNAME*864e5);
  return prox>ahora?prox:null;
}
function abrirCambiarUsername(){
  const e=amigosEstadoCache||{};if(!e.username)return;
  const prox=proximoCambioUsername(e.cambiado_at);
  const fecha=prox&&prox.toLocaleDateString('es-CL',{day:'numeric',month:'long'});
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Username</div>
    <form class="amigos-username amigos-username-hoja" id="amigos-username-cambiar" novalidate>
      <label class="amigos-campo" for="amigos-username"><span aria-hidden="true">@</span>
        <input id="amigos-username" type="text" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="21" value="${esc(e.username)}" aria-describedby="amigos-username-estado"${prox?' disabled':''}></label>
      <p class="amigos-username-estado" id="amigos-username-estado" role="status" aria-live="polite"></p>
      <p class="amigos-vacio-texto">${prox?`Lo cambiaste hace poco. Podrás volver a cambiarlo el ${esc(fecha)}.`
        :`Tus amigos te seguirán viendo; tu link anterior deja de funcionar. Después podrás cambiarlo de nuevo en ${DIAS_CAMBIO_USERNAME} días.`}</p>
    </form>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button type="submit" form="amigos-username-cambiar" class="btn-confirm" id="amigos-username-ok" disabled>Guardar</button></div>`;
  openModal();
  if(prox)return;
  const input=document.getElementById('amigos-username');
  input.addEventListener('input',()=>{if(input.value.trim().replace(/^@+/,'').toLowerCase()===e.username){clearTimeout(_usernameTimer);document.getElementById('amigos-username-estado').textContent='';document.getElementById('amigos-username-ok').disabled=true;}else revisarUsername(input.value);});
  document.getElementById('amigos-username-cambiar').addEventListener('submit',async ev=>{
    ev.preventDefault();
    const ok=document.getElementById('amigos-username-ok');
    if(ok.dataset.reentrar){volverAEntrarDesdeUsername();return;}
    ok.disabled=true;
    try{
      const u=await rpcAmigos('fijar_username',{p_username:input.value});
      amigosEstadoCache={...(amigosEstadoCache||{}),username:u,cambiado_at:new Date().toISOString()};
      if(typeof vibrar==='function')vibrar('exito');
      closeModal();showToast(`Ahora eres @${u}`);
      if(typeof renderPerfil==='function')renderPerfil();
      pintarAmigos();
    }catch(err){ok.disabled=false;mostrarErrorUsername(err);}
  });
  setTimeout(()=>{input.focus();input.select();},60);
}

// ─── Invitar ───
async function invitarAmigos(){
  const u=amigosEstadoCache&&amigosEstadoCache.username;if(!u)return;
  const link=linkAmigo(u),texto='Agrégame en GradeHub y vemos cuándo tenemos ventanas libres:';
  const contar=via=>track('invitacion_amigos',{accion:'compartida',tipo:'amigo',via});
  try{if(typeof navigator.share==='function'){await navigator.share({text:texto,url:link});contar('hoja');return;}}
  catch(e){if(e&&e.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(`${texto} ${link}`);contar('copiar');showToast('Link copiado');}
  catch(e){showToast(link);}
}

// ─── Agregar ───
// Como en Instagram (Lucas, 2026-12-10): los resultados salen mientras
// escribes, por nombre o username, desde la segunda letra. buscar_amigos
// (supabase/amigos_buscar.sql) da hasta 8, de tu misma U y sin bloqueos; si ese
// SQL no está, se vuelve a buscar_usuario, que solo encuentra el exacto.
const AMIGOS_BUSCAR_ESPERA=220,AMIGOS_BUSCAR_MINIMO=2;
const TEXTO_AYUDA_BUSCAR='Solo aparece gente de tu universidad que usa Amigos.';
let amigosBusquedaActual=0,_amigosBuscarTimer=null,amigosBuscarCache=new Map(),amigosBuscarParcial=true;
function abrirAgregarAmigo(prefill){
  clearTimeout(_amigosBuscarTimer);amigosBuscarCache=new Map();amigosBusquedaActual++;
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Agregar amigo</div>
    <form class="amigos-buscar" id="amigos-buscar-form" role="search" novalidate>
      <label class="amigos-campo amigos-filtro amigos-buscar-campo" for="amigos-buscar">${ICONO_LUPA}<span class="sr-only">Nombre o username</span>
        <input id="amigos-buscar" type="search" enterkeyhint="search" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="${NOMBRE_MAX}" placeholder="Nombre o username" value="${esc(prefill||'')}" aria-controls="amigos-resultado"></label>
    </form>
    <p class="sr-only amigos-buscar-estado" id="amigos-buscar-estado" role="status"></p>
    <div id="amigos-resultado" class="amigos-resultados"><p class="amigos-vacio-texto">${TEXTO_AYUDA_BUSCAR}</p></div>
    <button type="button" class="amigos-link amigos-link-centro" data-amigos="invitar">O mándales tu link</button>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button></div>`;
  openModal();
  const input=document.getElementById('amigos-buscar');
  input.addEventListener('input',()=>{
    clearTimeout(_amigosBuscarTimer);
    const n=normalizarBusquedaAmigos(input.value);
    // Borrar o una sola letra responde al tiro, sin esperar ni consultar.
    if(n.length<AMIGOS_BUSCAR_MINIMO||amigosBuscarCache.has(n)){buscarAmigo(input.value);return;}
    _amigosBuscarTimer=setTimeout(()=>buscarAmigo(input.value),AMIGOS_BUSCAR_ESPERA);
  });
  document.getElementById('amigos-buscar-form').addEventListener('submit',ev=>{ev.preventDefault();clearTimeout(_amigosBuscarTimer);buscarAmigo(input.value);input.blur();});
  if(prefill)buscarAmigo(prefill);else setTimeout(()=>document.getElementById('amigos-buscar')?.focus(),60);
}
const normalizarBusquedaAmigos=v=>String(v||'').trim().replace(/^@+/,'').replace(/\s+/g,' ').slice(0,40);
const claveBusquedaAmigos=v=>textoBuscableAmigos(normalizarBusquedaAmigos(v));
function accionBusquedaAmigo(p){
  const u=esc(p.username);
  return {yo:'<span class="amigo-estado">Tú</span>',amigos:'<span class="amigo-estado">Amigos</span>',
    enviada:'<span class="amigo-estado">Enviada</span>',
    recibida:`<button type="button" class="amigo-boton principal" data-amigos="buscar-pedir" data-user="${u}" aria-label="Aceptar a @${u}">Aceptar</button>`,
    ninguna:`<button type="button" class="amigo-boton principal" data-amigos="buscar-pedir" data-user="${u}" aria-label="Agregar a @${u}">Agregar</button>`}[p.relacion]||'';
}
function filaBusquedaAmigoHTML(p){
  const comun=Number(p.en_comun)||0;
  const sub=[arrobaAmigo(p),comun?`${comun} ${comun===1?'amigo':'amigos'} en común`:''].filter(Boolean).join(' · ');
  return `<li class="amigo-solicitud amigos-resultado-fila" data-user="${esc(p.username)}"><span class="amigo-avatar" aria-hidden="true">${inicialAmigo(p)}</span>
    <span class="amigo-texto"><b>${esc(nombreAmigo(p))}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>
    <span class="amigo-acciones">${accionBusquedaAmigo(p)}</span></li>`;
}
function pintarBusquedaAmigos(caja,lista,n){
  const estado=document.getElementById('amigos-buscar-estado');
  caja.removeAttribute('aria-busy');
  if(!lista.length){
    caja.innerHTML=`<p class="amigos-vacio-texto">${amigosBuscarParcial?`Nadie de tu universidad calza con «${esc(n)}».`:'No encontramos a nadie de tu universidad con ese username.'}</p>`;
    if(estado)estado.textContent='Sin resultados';return;
  }
  caja.innerHTML=`<ul class="amigos-resultados-lista" aria-label="Resultados">${lista.map(filaBusquedaAmigoHTML).join('')}</ul>`;
  if(estado)estado.textContent=lista.length===1?'1 resultado':`${lista.length} resultados`;
}
async function buscarAmigo(valor){
  const caja=document.getElementById('amigos-resultado');if(!caja)return;
  const busqueda=++amigosBusquedaActual,v=amigosVersion,cuenta=currentUser?.id;
  const vigente=()=>busqueda===amigosBusquedaActual&&v===amigosVersion&&currentUser?.id===cuenta
    &&document.getElementById('amigos-resultado')===caja;
  const n=normalizarBusquedaAmigos(valor),clave=claveBusquedaAmigos(valor);
  const estado=document.getElementById('amigos-buscar-estado');
  if(n.length<(amigosBuscarParcial?AMIGOS_BUSCAR_MINIMO:3)){
    caja.removeAttribute('aria-busy');
    caja.innerHTML=`<p class="amigos-vacio-texto">${amigosBuscarParcial?TEXTO_AYUDA_BUSCAR:'Escribe su username completo.'}</p>`;
    if(estado)estado.textContent='';return;
  }
  if(amigosBuscarCache.has(clave)){pintarBusquedaAmigos(caja,amigosBuscarCache.get(clave),n);return;}
  // Mientras llega la respuesta queda lo anterior, atenuado: sin parpadeo.
  if(caja.querySelector('.amigos-resultados-lista'))caja.setAttribute('aria-busy','true');
  else caja.innerHTML='<p class="amigos-vacio-texto">Buscando…</p>';
  try{
    let r;
    if(amigosBuscarParcial){
      try{r=await rpcAmigos('buscar_amigos',{p_texto:n});}
      catch(e){
        if(!/PGRST202|could not find the function/i.test(`${e&&e.code} ${e&&e.message}`))throw e;
        amigosBuscarParcial=false;if(vigente())buscarAmigo(valor);return;
      }
    }else r=await rpcAmigos('buscar_usuario',{p_username:n});
    if(!vigente())return;
    r=Array.isArray(r)?r:[];
    amigosBuscarCache.set(clave,r);
    pintarBusquedaAmigos(caja,r,n);
  }catch(e){if(vigente()){caja.removeAttribute('aria-busy');caja.innerHTML=`<p class="amigos-vacio-texto">${esc(mensajeErrorAmigos(e))}</p>`;}}
}
// Agregar desde los resultados no cierra la hoja: se puede seguir buscando al
// resto del curso. La fila cambia a «Enviada» (o «Amigos» si ya te había pedido).
async function pedirDesdeBusqueda(boton,user){
  if(!user||boton.disabled)return;
  boton.disabled=true;
  try{
    const r=await rpcAmigos('solicitar_amistad',{p_username:user});
    const relacion=r==='amigos'?'amigos':'enviada';
    for(const lista of amigosBuscarCache.values())for(const p of lista)if(p.username===user)p.relacion=relacion;
    const acciones=boton.closest('.amigo-acciones');
    if(acciones)acciones.innerHTML=accionBusquedaAmigo({username:user,relacion});
    if(typeof vibrar==='function')vibrar('exito');
    showToast(relacion==='amigos'?`Ahora son amigos con @${user}`:'Solicitud enviada');
    refrescarAmigos();
  }catch(e){boton.disabled=false;showToast(mensajeErrorAmigos(e),true);}
}
// El link gradehub.cl/?amigo=usuario abre la app si está instalada (Universal
// Link, ver .well-known/apple-app-site-association en main). Se guarda igual
// que al entrar por la web y «Agregar» se abre apenas haya sesión y username:
// al tiro si ya los hay, o cuando cargarAmigos termine después del login.
function recibirLinkAmigo(url){
  let u;try{u=new URL(String(url||''));}catch(e){return false;}
  // /unirse?amigo= es el mismo link de amigo por la única ruta que Android le
  // entrega a la app (ver linkAbrirAppAndroid en amigos-invitacion.js).
  const porUnirse=u.origin==='https://gradehub.cl'&&u.pathname==='/unirse'&&u.searchParams.has('amigo');
  if((u.origin==='https://gradehub.cl'&&u.pathname==='/unirse'&&!porUnirse)||(u.protocol==='cl.gradehub.app:'&&u.host==='grupo')){
    const token=u.hash.slice(1);
    if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token))return false;
    enlaceGrupoPendiente=token;
    guardarInvitacionPendiente(CLAVE_GRUPO_PENDIENTE,token);
    abrirAmigoPendiente();return true;
  }
  if(!porUnirse&&(u.origin!=='https://gradehub.cl'||u.pathname!=='/'))return false;
  const n=u.searchParams.get('amigo');
  if(!n||!/^@?[A-Za-z0-9._]{3,20}$/.test(n))return false;
  guardarInvitacionPendiente(CLAVE_AMIGO_PENDIENTE,n.replace(/^@/,'').toLowerCase());
  abrirAmigoPendiente();
  return true;
}
let enlaceGrupoPendiente=null, visitaEnlaceGrupo=0;
// Una cuenta recién creada desde un link todavía está en el onboarding cuando
// cargarAmigos termina: showTab('amigos') la sacaba de ahí a media pregunta,
// con S.onboardingDone=false. El link espera y se abre al cerrar la hoja con
// que termina el onboarding (mostrarRamosCargados).
function enOnboardingAmigos(){
  if(typeof S!=='undefined'&&S&&!S.onboardingDone)return true;
  const ob=typeof document!=='undefined'&&document.getElementById?.('screen-onboard');
  return !!(ob&&ob.classList&&ob.classList.contains('active'));
}
function hayLinkAmigoPendiente(){
  return !!(enlaceGrupoPendiente||leerInvitacionPendiente(CLAVE_GRUPO_PENDIENTE)||leerInvitacionPendiente(CLAVE_AMIGO_PENDIENTE));
}
function abrirAmigoPendiente(){
  if(!enlaceGrupoPendiente)enlaceGrupoPendiente=leerInvitacionPendiente(CLAVE_GRUPO_PENDIENTE);
  if(enOnboardingAmigos())return;
  // En la web no hay pestaña Amigos: antes el link terminaba en nada.
  if(!enAppNativa()){abrirInvitacionWeb();return;}
  if(enlaceGrupoPendiente&&amigosVisible()&&currentUser){
    if(!amigosEstadoCache?.username){showTab('amigos');return;}
    const token=enlaceGrupoPendiente;enlaceGrupoPendiente=null;
    olvidarInvitacionPendiente(CLAVE_GRUPO_PENDIENTE);
    verInvitacionPorEnlace(token);return;
  }
  const u=leerInvitacionPendiente(CLAVE_AMIGO_PENDIENTE);
  if(!u||!amigosVisible()||!currentUser)return;
  // Sin username, igual que el link de un grupo: a Amigos a elegirlo, y al
  // guardarlo (guardarUsername) se abre «Agregar» con su nombre. Antes el link
  // quedaba esperando sin que nada lo dijera.
  if(!(amigosEstadoCache&&amigosEstadoCache.username)){showTab('amigos');return;}
  olvidarInvitacionPendiente(CLAVE_AMIGO_PENDIENTE);
  if(u===amigosEstadoCache.username)return;
  showTab('amigos');abrirAgregarAmigo(u);
}

async function verInvitacionPorEnlace(token){
  const visita=++visitaEnlaceGrupo,version=amigosVersion,uid=currentUser.id;
  const vigente=()=>visita===visitaEnlaceGrupo&&version===amigosVersion&&currentUser?.id===uid;
  const abrir=async id=>{showTab('amigos');await refrescarAmigos();if(vigente()&&currentTab==='amigos')abrirGrupo(id);};
  try{
    const info=await rpcAmigos('abrir_enlace_grupo',{p_enlace:token,p_unirse:false});
    if(!vigente())return;
    if(info.id){await abrir(info.id);return;}
    showConfirm(`¿Unirte a ${info.nombre}?`,amigosEstadoCache.comparte_horario===false?'Tu horario está oculto. Puedes cambiarlo en Perfil › Privacidad.':'Quienes estén en el grupo podrán ver tu horario. Puedes ocultarlo en Perfil › Privacidad.',async()=>{
      if(!vigente())return;
      try{
        const grupo=await rpcAmigos('abrir_enlace_grupo',{p_enlace:token,p_unirse:true});
        if(vigente()){track('invitacion_amigos',{accion:'conectada',tipo:'grupo'});await abrir(grupo.id);}
      }catch(e){if(vigente())showToast(mensajeErrorAmigos(e),true);}
    },{label:'Unirme',danger:false});
  }catch(e){if(vigente())showToast(mensajeErrorAmigos(e),true);}
}

async function prepararEnlaceGrupo(id,boton){
  if(boton.disabled)return;
  const visita=amigosGrupoDetalle,version=amigosVersion,desdeFicha=!!boton.closest('#modal-content');
  boton.disabled=true;
  try{
    const token=await rpcAmigos('crear_enlace_grupo',{p_grupo:id});
    if(visita!==amigosGrupoDetalle||version!==amigosVersion||!boton.isConnected||currentTab!=='amigos'||desdeFicha!==document.getElementById('modal').classList.contains('open'))return;
    const url=URL_AMIGOS+'unirse#'+token;
    const caja=document.getElementById('modal-content');
    caja.innerHTML=`<h2 class="modal-title">Invitar con enlace</h2><p>Comparte este enlace con tus compañeros de universidad. Pueden unirse mientras haya cupos, durante siete días desde que se creó.</p><label class="modal-label" for="enlace-grupo">Enlace de invitación</label><input id="enlace-grupo" type="text" readonly value="${esc(url)}"><div class="modal-btns"><button class="btn-cancel" ${desdeFicha?'data-amigos="grupo-info"':'onclick="closeModal()"'} data-id="${esc(id)}">Volver</button><button class="btn-confirm" data-compartir-grupo>${navigator.share?'Compartir enlace':'Copiar enlace'}</button></div>`;
    openModal();
    caja.querySelector('[data-compartir-grupo]').onclick=async()=>{
      try{
        const via=navigator.share?'hoja':'copiar';
        if(navigator.share)await navigator.share({title:'Invitación a un grupo de GradeHub',url});
        else{await navigator.clipboard.writeText(url);showToast('Enlace copiado');}
        track('invitacion_amigos',{accion:'compartida',tipo:'grupo',via});
      }catch(e){if(e.name!=='AbortError'){caja.querySelector('#enlace-grupo')?.select();showToast('Selecciona y copia el enlace.');}}
    };
  }catch(e){if(version===amigosVersion&&boton.isConnected)showToast(mensajeErrorAmigos(e),true);}
  finally{boton.disabled=false;}
}

// ─── Ficha de un amigo ───
// `grupo`: se abrió desde un grupo. Entonces, si soy admin, «Sacar del grupo»
// va al final, y cerrar vuelve al grupo (no a su información).
function abrirAmigo(id,{grupo=null,ramosGrupo=null}={}){
  const a=(amigosListaCache||[]).find(x=>x.id===id);if(!a)return;
  pintarFichaPersona(a,amigosHorariosCache.get(id)||ramosGrupo,{amigo:true,grupo});
}
// Esa persona en el grupo que está abierto; null si se abrió desde otra parte.
function filaEnGrupoAbierto(a,grupo){
  const d=grupo&&amigosGrupoDetalle?.id===grupo?amigosGrupoDetalle:null;
  return d&&(d.filas||[]).find(f=>f.username===a.username&&f.estado==='miembro')||null;
}
// «Volver» desde el menú o la semana: a la ficha tal como estaba, con el grupo
// si venía de uno (ahí van sus ramos del grupo y «Sacar del grupo»).
function volverAFichaAmigo(id,grupo){
  const a=(amigosListaCache||[]).find(x=>x.id===id);if(!a)return;
  if(filaEnGrupoAbierto(a,grupo))abrirMiembroGrupo(grupo,a.username);else abrirAmigo(id);
}
// La misma ficha para un amigo y para alguien del grupo que todavía no lo es:
// cambian solo los botones de arriba (Amigos ▾ o Agregar) y las notas.
function pintarFichaPersona(a,ramos,{amigo,grupo=null,amistad=null}){
  const id=a.id,uni=a.universidad&&TENANTS[a.universidad]?TENANTS[a.universidad].short:'';
  const mioConHorario=S.ramos.some(r=>copiarHorario(r.horario).length);
  const vacaciones=sinClasesAmigos();
  let cuerpo,turnoBloque='',cifras={comun:'–',libres:'–',turno:'–'},estado=null;
  if(!ramos)cuerpo='<p class="amigos-vacio-texto">No comparte su horario.</p>';
  else{
    const est=vacaciones?null:estadoAhoraAmigo(ramos),comun=ramosEnComunAmigo(a,ramos),semana=semanaLibresEnComun(S.ramos,ramos),turno=matchTurno(S.ramos,ramos);
    estado=est;
    const minutos=semana.reduce((t,d)=>t+d.ventanas.reduce((x,v)=>x+v.minutos,0),0);
    cifras={comun:String(comun.length),libres:!mioConHorario?'–':minutos>=60?`${Math.round(minutos/60)} h`:`${minutos} min`,turno:!mioConHorario?'–':turno.tipo==='perfecto'?'Todos':String(turno.dias.length)};
    const suyoConHorario=ramos.some(r=>copiarHorario(r.horario).length);
    const sinCruce=!mioConHorario?'<p class="amigos-vacio-texto">Agrega tu horario para ver cuándo coinciden.</p>'
      :!suyoConHorario?'<p class="amigos-vacio-texto">Todavía no carga su horario.</p>':'';
    const notas=amigo?amigosNotasCache.get(id)||[]:[];
    cuerpo=`<h3 class="modal-label amigo-lista-cabeza"><span>Ramos en común</span>${comun.some(r=>notas.some(x=>x.sigla===r.sigla))?`<span>Promedio de ${esc(a.nombre||'@'+a.username)}</span>`:''}</h3>
      ${comun.length?`<ul class="amigo-lista">${comun.map(r=>{
          const n=notas.find(x=>x.sigla===r.sigla);
          return `<li><span>${esc(r.nombre)}</span><span class="amigo-lista-der">${r.mismaSeccion?'<span class="amigo-chip">Misma sección</span>':''}${n?notaAmigoHTML(n,a):''}</span></li>`;
        }).join('')}</ul>${amigo&&amigosNotasDisponible&&!amigosNotasComparte?'<button type="button" class="amigos-link amigos-link-privacidad" data-amigos="privacidad">Comparar notas en estos ramos</button>':''}`
        :`<p class="amigos-vacio-texto">${vacaciones&&!ramos.length?'No tiene ramos cargados por ahora.':'No toman ramos juntos este semestre.'}</p>`}
      ${vacaciones?'<p class="amigos-vacio-texto">Cuando vuelvan las clases verás aquí cuándo están libres a la vez y qué días pueden hacer turno.</p>':`<h3 class="modal-label">Libres a la vez</h3>
      ${sinCruce||(semana.length?`<ul class="amigo-lista">${semana.map(d=>`<li><span>${esc(d.nombre)}</span><span class="amigo-horas">${d.ventanas.map(v=>`${esc(v.inicio)}–${esc(v.fin)}`).join(' · ')}</span></li>`).join('')}</ul>`
        :'<p class="amigos-vacio-texto">Esta semana no tienen ventanas libres en común.</p>')}`}`;
    // Maqueta #1428: lo primero que se lee es si pueden hacer turno y qué días.
    if(!vacaciones)turnoBloque=`<section class="amigo-turno-bloque" aria-labelledby="amigo-turno-titulo"><h3 class="modal-label" id="amigo-turno-titulo">Hacer turno</h3>${sinCruce||turnoFichaHTML(turno)}</section>`;
  }
  // El perfil de Instagram: avatar con anillo si está libre, tres cifras de lo
  // que comparten, nombre, «Amigos ▾» (sus opciones) y una acción al lado.
  const anillo=estado&&estado.estado==='libre'?'libre':estado&&estado.estado==='clase'?'en-clase':'';
  const deGrupo=grupo?` data-grupo="${esc(grupo)}"`:'';
  document.getElementById('modal-content').innerHTML=`
    <div class="amigos-perfil amigos-perfil-ficha">
      <h2 class="modal-title amigos-ficha-nombre" id="amigos-ficha-nombre">${esc(nombreAmigo(a))}</h2>
      <div class="amigos-perfil-fila">
        <span class="historia-anillo grande ${anillo}"><span class="amigo-avatar perfil-grande" aria-hidden="true">${inicialAmigo(a)}</span></span>
        ${ramos?`<div class="amigos-cifras">
          <div class="amigos-cifra"><b>${esc(cifras.comun)}</b><small>${vacaciones?(cifras.comun==='1'?'ramo en común':'ramos en común'):'en común'}</small></div>
          ${vacaciones?'':`<div class="amigos-cifra"><b>${esc(cifras.libres)}</b><small>libres juntos</small></div>
          <div class="amigos-cifra"><b>${esc(cifras.turno)}</b><small>${cifras.turno==='1'?'día':'días'} de turno</small></div>`}
        </div>`:''}
      </div>
      <span class="amigos-perfil-user">${esc(['@'+a.username,uni,a.carrera].filter(Boolean).join(' · '))}</span>
      ${estado?`<span class="amigo-ahora${estado.estado==='clase'?' en-clase':''}">${esc(textoEstadoAmigo(estado))}</span>`:''}
      <div class="amigos-perfil-botones">
        ${amigo?`<button type="button" class="amigo-boton" data-amigos="menu-amigo" data-id="${esc(a.id)}"${deGrupo} aria-haspopup="true">Amigos <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        ${amigosGruposDisponible&&!grupo?`<button type="button" class="amigo-boton" data-amigos="grupo-con" data-user="${esc(a.username)}">Armar grupo</button>`:''}`
        :amistad?.estado==='enviada'?'<button type="button" class="amigo-boton" disabled>Solicitud enviada</button>'
        :amistad?.estado==='recibida'?`<button type="button" class="amigo-boton principal" data-amigos="grupo-aceptar-amistad" data-id="${esc(amistad.id)}" data-user="${esc(a.username)}">Aceptar solicitud</button>`
        :`<button type="button" class="amigo-boton principal" data-amigos="grupo-agregar-amigo" data-user="${esc(a.username)}">Agregar a amigos</button>`}
      </div>
    </div>
    ${turnoBloque}
    ${amigo&&!vacaciones&&ramos&&ramos.some(r=>copiarHorario(r.horario).length)?`<button type="button" class="perfil-fila amigo-ver-semana" data-amigos="semana" data-id="${esc(a.id)}"${deGrupo}><span class="perfil-fila-titulo">Ver su semana</span><svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`:''}
    ${cuerpo}
    ${grupo&&amigosGrupoDetalle?.id===grupo&&amigosGrupoDetalle.filas.find(f=>f.yo)?.creador?`<button type="button" class="grupo-salir" data-amigos="grupo-quitar" data-id="${esc(grupo)}" data-user="${esc(a.username)}">Sacar del grupo</button>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button></div>`;
  openModal();
}
// Su semana en la grilla de la Agenda (como la cuadrícula de un perfil de
// Instagram): sus clases en gris y en el acento las que toman juntos. Solo se
// mira: las clases no se abren ni se editan, así que no son botones.
function semanaAmigoHTML(a,ramos){
  if(typeof horarioSemanaHTML!=='function')return '';
  const comun=new Set(ramosEnComunAmigo(a,ramos).map(r=>r.suya));
  const conColor=ramos.map(r=>({...r,color:comun.has(String(r.sigla||r.nombre||'').trim().toUpperCase())?'var(--primary)':'var(--fg3)'}));
  return horarioSemanaHTML(conColor,new Date()).replace(/<button type="button"/g,'<div role="img"').replace(/<\/button>/g,'</div>');
}
function abrirSemanaAmigo(id,grupo){
  const a=(amigosListaCache||[]).find(x=>x.id===id);if(!a)return;
  // Su horario puede llegar solo por el grupo: es el mismo que muestra la ficha.
  const delGrupo=filaEnGrupoAbierto(a,grupo)?.ramos;
  const ramos=amigosHorariosCache.get(id)||(delGrupo?normalizarRamosAmigo(delGrupo):null);if(!ramos)return;
  const grilla=semanaAmigoHTML(a,ramos);
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Semana de ${esc(a.nombre||'@'+a.username)}</div>
    ${grilla?`<p class="amigos-vacio-texto amigo-semana-leyenda"><span class="amigo-semana-punto comun" aria-hidden="true"></span>En común contigo <span class="amigo-semana-punto" aria-hidden="true"></span>Solo suyas</p>
      <div class="amigo-semana">${grilla}</div>`:'<p class="amigos-vacio-texto">Todavía no carga su horario.</p>'}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-amigos="ver" data-id="${esc(id)}"${grupo?` data-grupo="${esc(grupo)}"`:''}>Volver</button></div>`;
  openModal(); // sube al inicio, le da su nombre a la hoja y mueve el foco
}
// «Siguiendo ▾» de Instagram: lo que se hace con esta amistad, en un menú.
function abrirMenuAmigo(id,grupo){
  const a=(amigosListaCache||[]).find(x=>x.id===id);if(!a)return;
  document.getElementById('modal-content').innerHTML=`
    <div class="amigo-cabecera"><span class="amigo-avatar grande" aria-hidden="true">${inicialAmigo(a)}</span>
      <div><div class="modal-title">${esc(nombreAmigo(a))}</div><p class="amigo-sub">@${esc(a.username)}</p></div></div>
    <div class="grupo-opciones">
      <button type="button" class="grupo-opcion" data-amigos="eliminar" data-id="${esc(a.id)}">Eliminar de amigos</button>
      <button type="button" class="grupo-opcion peligro" data-amigos="bloquear" data-user="${esc(a.username)}">Bloquear</button>
      <button type="button" class="grupo-opcion peligro" data-amigos="denunciar" data-user="${esc(a.username)}">Denunciar</button>
    </div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-amigos="ver" data-id="${esc(a.id)}"${grupo?` data-grupo="${esc(grupo)}"`:''}>Volver</button></div>`;
  openModal();
}
const MOTIVOS_DENUNCIA_AMIGO=[['username_ofensivo','Username ofensivo'],['acoso','Acoso o mensajes que incomodan'],['suplantacion','Se hace pasar por otra persona'],['spam','Spam'],['otro','Otro']];
function abrirDenunciarAmigo(username){
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Denunciar a @${esc(username)}</div>
    <form id="amigos-denuncia" class="amigos-denuncia">
      <fieldset><legend class="modal-label">Qué pasa</legend>
      ${MOTIVOS_DENUNCIA_AMIGO.map(([v,t],i)=>`<label class="amigos-motivo"><input type="radio" name="motivo" value="${v}"${i?'':' checked'}><span>${esc(t)}</span></label>`).join('')}</fieldset>
      <label class="modal-label" for="amigos-denuncia-detalle">Detalle (opcional)</label>
      <textarea id="amigos-denuncia-detalle" maxlength="500" rows="3"></textarea>
      <p class="amigos-vacio-texto">El equipo lo revisa. @${esc(username)} no sabrá quién lo denunció.</p>
    </form>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button type="submit" form="amigos-denuncia" class="btn-confirm">Enviar denuncia</button></div>`;
  openModal();
  document.getElementById('amigos-denuncia').addEventListener('submit',async ev=>{
    ev.preventDefault();const f=ev.target;
    const boton=document.querySelector('[form="amigos-denuncia"]'); // vive en .modal-btns, fuera del <form>
    if(boton&&boton.disabled)return;
    if(boton){boton.disabled=true;boton.textContent='Enviando…';}
    f.setAttribute('aria-busy','true');
    try{
      await rpcAmigos('denunciar_usuario',{p_username:username,p_motivo:f.motivo.value,p_detalle:f.querySelector('textarea').value});
      closeModal();
      showConfirm('Denuncia enviada',`¿Quieres bloquear también a @${username}? Dejarán de verse.`,()=>accionAmigos('bloquear',{user:username,confirmado:true}),{label:'Bloquear',danger:true});
    }catch(e){
      f.removeAttribute('aria-busy');
      if(boton){boton.disabled=false;boton.textContent='Enviar denuncia';}
      showToast(mensajeErrorAmigos(e),true);
    }
  });
}
async function abrirBloqueados(){
  // En la app, mientras llega la lista se ve su forma: dos filas de @usuario + «Desbloquear».
  const espera=typeof enAppNativa==='function'&&enAppNativa()
    ?esqueletoHTML('Cargando bloqueados',[1,2].map(()=>'<div class="esq-fila"><span class="esq esq-barra"></span><span class="esq esq-boton"></span></div>').join(''),'bloqueados-esqueleto')
    :'<p class="amigos-vacio-texto">Cargando…</p>';
  document.getElementById('modal-content').innerHTML=`<div class="modal-title">Bloqueados</div><div id="amigos-bloqueados">${espera}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button></div>`;
  openModal();
  try{
    const l=(await rpcAmigos('mis_bloqueados'))||[],caja=document.getElementById('amigos-bloqueados');if(!caja)return;
    caja.innerHTML=l.length?`<ul class="amigo-lista">${l.map(b=>`<li><span>@${esc(b.username)}</span><button type="button" class="amigo-boton" data-amigos="desbloquear" data-user="${esc(b.username)}">Desbloquear</button></li>`).join('')}</ul>`
      :'<p class="amigos-vacio-texto">No has bloqueado a nadie.</p>';
  }catch(e){pintarFalloCarga(document.getElementById('amigos-bloqueados'),'tus bloqueados',abrirBloqueados);}
}

// ─── Notas compartidas ───
// Lo que se publica sale del motor de siempre (ramoAvg → notaFinalOficial) y
// del semáforo del ramo: el servidor nunca calcula ni ve notas sueltas.
// `notas` es solo cuántas lleva anotadas: el grupo lo suma al cierre.
function notasAnotadasRamo(r){return (r&&r.categorias||[]).reduce((n,c)=>n+(c&&c.notas||[]).filter(x=>x&&notaPortalValida(x.valor)).length,0);}
function resumenNotasAmigos(ramos){
  return (ramos||[]).map(r=>{
    const sigla=String((typeof siglaDeRamo==='function'?siglaDeRamo(r):r&&r.sigla)||'').trim();
    if(!/^[A-Za-z0-9 _.-]{2,20}$/.test(sigla))return null;
    const avg=ramoAvg(r),prom=calculoRamo.notaFinalOficial(avg,r);
    return {sigla:sigla.toUpperCase(),nombre:String(r.nombre||'').slice(0,80),promedio:prom,avance:ramoProgress(r).pct,nivel:prom===null?'neutral':nivelRamo(r,avg),notas:notasAnotadasRamo(r)};
  }).filter(Boolean).slice(0,30);
}
// Lo que se comparte: los ramos de ahora. Recién archivado el semestre (hasta
// que empiece el siguiente), los archivados: antes se publicaba una lista
// vacía al archivar y los amigos dejaban de ver lo que ya veían el día antes.
function ramosParaCompartir(){
  if((S.ramos||[]).length)return S.ramos;
  const h=(S.historial||[]).find(h=>h&&h.label===semester());
  return h&&archivoDeCierre(h,semester())?h.ramos||[]:[];
}
// Solo si cambió algo desde la última vez: la sincronización llama seguido.
async function publicarNotasAmigos(){
  if(!amigosVisible()||!amigosNotasDisponible||!amigosNotasComparte)return;
  const datos=resumenNotasAmigos(ramosParaCompartir()),firma=JSON.stringify(datos),v=amigosVersion;
  if(firma===_notasPublicadas)return;
  try{await rpcAmigos('publicar_mis_notas',{p_ramos:datos,p_activar:false});if(v===amigosVersion)_notasPublicadas=firma;}catch(e){}
}
// Cada subida a la nube actualiza lo que se comparte (promedios y pruebas).
function programarPublicarNotasAmigos(){clearTimeout(_notasTimer);_notasTimer=setTimeout(()=>{publicarNotasAmigos();publicarPruebasAmigos();},1500);}

// ─── Pruebas compartidas con los grupos ───
// Las evaluaciones por venir de la Agenda, de acá a 60 días: ramo, sigla,
// nombre, fecha y hora. Nunca la nota ni el peso.
function resumenPruebasAmigos(ramos){
  return agendaEvents(ramos).filter(e=>estadoEventoAgenda(e)==='por_venir'&&diasHasta(e.fecha)<=60).slice(0,60).map(e=>({
    ramo:String(e.ramo.nombre||'').slice(0,80),
    sigla:(typeof siglaDeRamo==='function'&&siglaDeRamo(e.ramo))||null,
    nombre:String(nombreEventoAgenda(e)||'').slice(0,80),fecha:e.fecha,hora:e.hora||null
  }));
}
async function publicarPruebasAmigos(){
  if(!amigosVisible()||!amigosCalendarioDisponible||!amigosPruebasComparte)return;
  const datos=resumenPruebasAmigos(S.ramos),firma=JSON.stringify(datos),v=amigosVersion;
  if(firma===_pruebasPublicadas)return;
  try{await rpcAmigos('publicar_mis_pruebas',{p_pruebas:datos,p_activar:false});if(v===amigosVersion)_pruebasPublicadas=firma;}catch(e){}
}
async function cambiarCompartirPruebas(valor){
  const sw=interruptoresAmigos('pruebas'),v=amigosVersion;
  sw.forEach(x=>{x.disabled=true;x.checked=!!valor;});
  try{
    if(valor){
      const datos=resumenPruebasAmigos(S.ramos);
      await rpcAmigos('publicar_mis_pruebas',{p_pruebas:datos,p_activar:true});
      if(v!==amigosVersion)return;
      _pruebasPublicadas=JSON.stringify(datos);amigosPruebasComparte=true;
    }else{
      await rpcAmigos('dejar_de_compartir_pruebas');
      if(v!==amigosVersion)return;
      amigosPruebasComparte=false;_pruebasPublicadas=null;
    }
  }catch(e){if(v===amigosVersion){showToast(mensajeErrorAmigos(e),true);sw.forEach(x=>{x.checked=!valor;});}}
  finally{sw.forEach(x=>{x.disabled=false;});}
}

// ─── Avisos push (app iOS) ───
// Opcionales y por iPhone: el token vive en este teléfono (localStorage) y en
// push_dispositivos. Se pregunta con una tarjeta propia antes que el diálogo
// de iOS, que aparece una sola vez en la vida de la app (HIG: Notifications).
const CLAVE_AVISOS_AMIGOS='gradehub_avisos_amigos',CLAVE_AVISOS_PREGUNTA='gradehub_avisos_amigos_pregunta';
function pluginAvisosAmigos(){
  if(typeof pluginWidgets!=='function'||!pluginWidgets())return null;
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return cap&&cap.Plugins&&cap.Plugins.GradeHubAvisos||null;
}
const tokenAvisosAmigos=()=>{try{return localStorage.getItem(CLAVE_AVISOS_AMIGOS)||'';}catch(e){return '';}};
function avisosAmigosActivos(){return !!tokenAvisosAmigos();}
// Sin señal, iOS no responde si pudo registrar el teléfono: ni token ni error, y
// el interruptor quedaba prendido sin avisos. Se deja de esperar cuando el
// permiso lleva 20 s respondido; el diálogo de iOS no corre contra el reloj.
const ESPERA_AVISOS_MS=10000;
async function pedirTokenAvisos(p){
  const limite=async()=>{
    for(let respondido=0;respondido<2;){
      await new Promise(r=>setTimeout(r,ESPERA_AVISOS_MS));
      const e=await p.estado();
      respondido=e&&e.permiso!=='sin-preguntar'?respondido+1:0;
    }
    throw new Error('Apple no respondió. Revisa tu conexión e intenta de nuevo.');
  };
  return Promise.race([p.activar(),limite()]);
}
// true: listos. null: no dio el permiso. false: falló y se puede reintentar.
async function activarAvisosAmigos(){
  const p=pluginAvisosAmigos();if(!p)return false;
  try{
    const r=await pedirTokenAvisos(p);
    if(!r||r.permiso!=='concedido'){showToast('Actívalos en Ajustes del iPhone → GradeHub → Notificaciones.',true);return null;}
    if(!r.token)throw new Error('Apple no respondió. Intenta de nuevo.');
    await rpcAmigos('registrar_dispositivo',{p_token:r.token});
    try{localStorage.setItem(CLAVE_AVISOS_AMIGOS,r.token);}catch(e){}
    if(typeof vibrar==='function')vibrar('exito');
    return true;
  }catch(e){showToast(mensajeErrorAmigos(e),true);return false;}
}
async function desactivarAvisosAmigos(){
  const t=tokenAvisosAmigos();
  try{localStorage.removeItem(CLAVE_AVISOS_AMIGOS);}catch(e){}
  if(t)try{await rpcAmigos('olvidar_dispositivo',{p_token:t});}catch(e){}
}
// Al apagarlos a mano, primero el servidor: si no se entera, los avisos siguen
// llegando aunque el interruptor diga que no.
async function apagarAvisosAmigos(){
  const t=tokenAvisosAmigos();
  try{if(t)await rpcAmigos('olvidar_dispositivo',{p_token:t});}
  catch(e){showToast('No pudimos apagar los avisos. Revisa tu conexión e intenta de nuevo.',true);return false;}
  try{localStorage.removeItem(CLAVE_AVISOS_AMIGOS);}catch(e){}
  return true;
}
// Al entrar: iOS puede cambiar el token, o en este iPhone entró otra cuenta.
// Solo si ya estaban activos y el permiso sigue: sin diálogos nuevos.
async function renovarAvisosAmigos(){
  const p=pluginAvisosAmigos();if(!p||!avisosAmigosActivos())return;
  try{
    const e=await p.estado();
    if(!e||e.permiso!=='concedido'){await desactivarAvisosAmigos();return;}
    const r=await p.activar();
    if(r&&r.token){await rpcAmigos('registrar_dispositivo',{p_token:r.token});try{localStorage.setItem(CLAVE_AVISOS_AMIGOS,r.token);}catch(x){}}
  }catch(e){}
}
// Antes de cerrar sesión (con la sesión todavía viva): este iPhone deja de
// recibir avisos de esa cuenta.
async function olvidarAvisosAmigos(){if(avisosAmigosActivos())await desactivarAvisosAmigos();}
function preguntarAvisosHTML(hayAlgo){
  let respondida=false;try{respondida=!!localStorage.getItem(CLAVE_AVISOS_PREGUNTA);}catch(e){}
  if(!amigosAvisosDisponible||avisosAmigosActivos()||respondida||!hayAlgo)return '';
  return `<section class="amigos-aviso-push" aria-label="Avisos">
    <span class="cal-icono sala" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span>
    <div class="amigo-texto"><b>¿Te avisamos?</b><small>Cuando alguien te agregue, te invite a un grupo o anote una sala.</small></div>
    <span class="amigo-acciones"><button type="button" class="amigo-boton" data-amigos="avisos-no">Ahora no</button><button type="button" class="amigo-boton principal" data-amigos="avisos-si">Activar</button></span>
  </section>`;
}

// ─── Calendario del grupo: salas reservadas y pruebas ───
const ICONO_SALA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const ICONO_PRUEBA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
const DIAS_CALENDARIO_GRUPO=60;
function etiquetaDiaCalendario(fecha){
  const hoy=fechaHorarioChile(Date.now());
  if(fecha===hoy)return 'Hoy';if(fecha===sumarDiasAgenda(hoy,1))return 'Mañana';
  const t=new Date(fecha+'T12:00:00').toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'short'});
  return t.charAt(0).toUpperCase()+t.slice(1);
}
// Agrupado por día, como la Agenda. `items` viene de grupo_calendario.
function eventosGrupo(items){
  const eventos=new Map();
  const normalizar=t=>String(t||'').normalize('NFC').trim().toLocaleLowerCase('es').replace(/\s+/g,' ');
  for(const it of items||[]){
    if(it.tipo==='reserva'){eventos.set(it.id,it);continue;}
    if(it.tipo!=='prueba')continue;
    const clave=JSON.stringify([it.fecha,it.inicio||'',normalizar(it.detalle),normalizar(it.titulo)]);
    if(!eventos.has(clave))eventos.set(clave,{...it,clave,personas:[]});
    const personas=eventos.get(clave).personas;
    if(!personas.some(p=>p.username===it.username))personas.push({username:it.username,nombre:it.nombre,yo:it.yo});
  }
  return [...eventos.values()].sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.inicio||'24').localeCompare(b.inicio||'24')||a.titulo.localeCompare(b.titulo,'es'));
}
function quienGrupo(p){return p.yo?'Tú':p.nombre?.trim().split(/\s+/)[0]||'@'+p.username;}
function participantesGrupo(personas){
  const nombres=[...personas].sort((a,b)=>Number(!!b.yo)-Number(!!a.yo)||quienGrupo(a).localeCompare(quienGrupo(b),'es')).map(quienGrupo);
  return listaNombres(nombres.length>3?[...nombres.slice(0,3),`${nombres.length-3} más`]:nombres);
}
function personasGrupo(d){
  return (d?.filas||[]).filter(f=>f.estado==='miembro').map(f=>({clave:f.username,yo:!!f.yo,nombre:f.nombre,username:f.username,
    ramos:f.yo?S.ramos:(f.ramos?normalizarRamosAmigo(f.ramos):null)}));
}
// «Hoy», «Mañana» o «Lunes 24»: corto, para leer de un vistazo.
function diaCortoGrupo(fecha){
  const e=etiquetaDiaCalendario(fecha);
  return e==='Hoy'||e==='Mañana'?e:e.replace(/,.*$/,'')+' '+Number(fecha.slice(8,10));
}
// ─── Lo de ahora en el grupo (rediseño 2026-11-30, propuesta A + franja) ───
// Al entrar se responde una sola pregunta, en una frase: «¿con quién me junto
// y hasta cuándo?». Debajo, cómo está cada uno (toca para ver su ficha) y la
// franja del día con lo libre en común pintado. Solo horarios, nunca ubicación.
const conHorarioGrupo=p=>!!(p&&(p.ramos||[]).some(r=>copiarHorario(r.horario).length));
const minutoChile=ms=>{const p=partesHorarioChile(ms);return +p.hour*60+ +p.minute;};
// La ventana libre que contiene este minuto, con quienes están en ella, y
// hasta cuándo siguen juntos esos mismos (aunque después se sume alguien).
function libresJuntosAhora(personas,ahora=new Date()){
  const ms=new Date(ahora).getTime(),min=minutoChile(ms);
  if(feriadoHorario(fechaHorarioChile(ms)))return null;
  const v=libresJuntosDia(personas,diaAmigoChile(ms),{minimo:0,desde:min});
  if(!v.length||minutosAmigo(v[0].inicio)!==min)return null;
  const claves=v[0].claves;let fin=v[0].fin;
  for(const w of v.slice(1)){if(w.inicio!==fin||!claves.every(c=>w.claves.includes(c)))break;fin=w.fin;}
  return minutosAmigo(fin)-min>=15?{inicio:v[0].inicio,fin,claves}:null;
}
// «Hoy 11:00–12:20», «Mañana 09:40–10:50», «Jueves 3 13:30–14:20».
const cuandoVentanaGrupo=v=>`${diaCortoGrupo(v.fecha)} ${v.inicio}–${v.fin}`;
// Cómo está cada uno ahora, en una ficha corta. Libre primero.
const ORDEN_CHIP_GRUPO={libre:0,clase:1,termino:2,sinclases:3,sinhorario:4};
function chipPersonaGrupo(d,p,ahora){
  const e=p.ramos?estadoAhoraAmigo(p.ramos,ahora):{estado:'sinhorario'};
  const texto=e.estado==='libre'?'libre':e.estado==='clase'?`sale ${e.hasta}`:e.estado==='termino'?'ya se fue':e.estado==='sinclases'?'no viene hoy':'sin horario';
  const largo=e.estado==='libre'?'libre ahora':e.estado==='clase'?`en clases hasta las ${e.hasta}`:e.estado==='termino'?'terminó sus clases de hoy':e.estado==='sinclases'?'no tiene clases hoy':'no comparte horario';
  return {e,html:`<li><button type="button" class="grupo-chip${e.estado==='libre'?' libre':''}" data-amigos="grupo-miembro" data-id="${esc(d.id)}" data-user="${esc(p.username)}" aria-label="${esc(nombreAmigo(p))}, ${esc(largo)}">
    <span class="amigo-avatar" aria-hidden="true">${inicialAmigo(p)}</span><span><b>${esc(quienGrupo(p))}</b> ${esc(texto)}</span></button></li>`};
}
function ahoraGrupoHTML(d,ahora=new Date()){
  const personas=personasGrupo(d);
  // Si nadie más comparte horario, no hay nada que responder todavía.
  if(!personas.some(p=>!p.yo&&conHorarioGrupo(p)))return '';
  const yo=personas.find(p=>p.yo),conmigo=conHorarioGrupo(yo);
  const nombres=claves=>listaNombres(personas.filter(p=>claves.includes(p.clave)&&!p.yo).map(quienGrupo));
  const juntos=libresJuntosAhora(personas,ahora);
  const proximas=proximasLibresJuntos(personas,ahora,{cuantas:3});
  const despues=proximas.find(v=>!juntos||v.fecha!==fechaHorarioChile(new Date(ahora).getTime())||minutosAmigo(v.inicio)>=minutosAmigo(juntos.fin));
  let etiqueta='Ahora',frase,detalle='';
  if(juntos){
    const otros=juntos.claves.filter(c=>c!==yo?.clave);
    frase=juntos.claves.includes(yo?.clave)
      ?`${listaNombres([...personas.filter(p=>otros.includes(p.clave)).map(quienGrupo),'tú'])} están libres hasta las ${juntos.fin}`
      :`${nombres(juntos.claves)} están libres juntos hasta las ${juntos.fin}`;
  }else{
    const libres=libresAhoraYProximo(personas,ahora,null).ahora.filter(c=>c!==yo?.clave);
    const mio=conmigo?estadoAhoraAmigo(yo.ramos,ahora):null;
    if(libres.length){
      frase=`${nombres(libres)} ${libres.length===1?'está libre':'están libres'} ahora`;
      if(mio?.estado==='clase')detalle=`Tú sales de clases a las ${mio.hasta}`;
    }else if(despues){
      etiqueta='Próximo libre juntos';
      frase=`${cuandoVentanaGrupo(despues)} con ${nombres(despues.claves)}`;
    }else{
      etiqueta='Esta semana';
      frase='No coinciden libres en la u';
      if(!conmigo)detalle='Agrega tu horario para ver cuándo coincides con ellos.';
    }
  }
  const sigue=juntos||etiqueta==='Ahora'?despues:proximas.find(v=>v!==despues);
  const chips=personas.filter(p=>!p.yo).map(p=>({p,...chipPersonaGrupo(d,p,ahora)}))
    .sort((x,y)=>(ORDEN_CHIP_GRUPO[x.e.estado]??9)-(ORDEN_CHIP_GRUPO[y.e.estado]??9)||quienGrupo(x.p).localeCompare(quienGrupo(y.p),'es'));
  return `<section class="grupo-ahora" aria-labelledby="grupo-ahora-titulo">
    <div class="grupo-ahora-tarjeta${juntos?' juntos':''}">
      <p class="grupo-ahora-etiqueta">${esc(etiqueta)}</p>
      <h2 id="grupo-ahora-titulo" class="grupo-ahora-frase">${esc(frase)}</h2>
      ${detalle?`<p class="grupo-ahora-detalle">${esc(detalle)}</p>`:''}
      <ul class="grupo-chips" aria-label="Cómo está cada uno">${chips.slice(0,8).map(x=>x.html).join('')}</ul>
      ${sigue?`<p class="grupo-ahora-despues">${ICONO_RELOJ}<span>Después: <b>${esc(cuandoVentanaGrupo(sigue))}</b> con ${esc(nombres(sigue.claves)||'el grupo')}</span></p>`:''}
    </div>
  </section>`;
}
// ─── Fin de clases (Lucas, 2026-12-13) ───
// Quien ya vio su Wrapped o archivó el semestre terminó las clases: el grupo
// deja de responder quién está libre y muestra cómo le fue al grupo. Vuelve
// solo en verano con ramos con horario, o cuando empieza el semestre siguiente.
// Un archivo de cierre es de fin de semestre (nov–feb para el 2°, jun–jul para
// el 1°): archivar por error a mitad de semestre no apaga los libres.
function archivoDeCierre(h,periodo){
  const t=Number(h&&h.archivedAt);if(!Number.isFinite(t)||!/^\d{4}-[12]$/.test(periodo||''))return false;
  const m=new Date(t).getMonth();
  return periodo.endsWith('-2')?(m>=10||m<=1):(m===5||m===6);
}
// Qué Wrapped se vio en este teléfono, por cuenta: «<cuenta>|2026-2».
const CLAVE_CIERRE_VISTO='gradehub_cierre_visto';
function cuentaCierreVisto(){return (typeof currentUser!=='undefined'&&currentUser&&currentUser.id)||'local';}
function marcarCierreVisto(periodo){
  try{const v=cuentaCierreVisto()+'|'+periodo;if(localStorage.getItem(CLAVE_CIERRE_VISTO)!==v)localStorage.setItem(CLAVE_CIERRE_VISTO,v);}catch(e){}
}
function cierreVisto(periodo){
  try{return localStorage.getItem(CLAVE_CIERRE_VISTO)===cuentaCierreVisto()+'|'+periodo;}catch(e){return false;}
}
// Lo que se dice de los demás (libre, en clases, turno). El horario de un amigo
// no trae su semestre, así que además del cierre propio manda el calendario:
// del 20 de diciembre al 21 de febrero no hay clases de semestre en ninguna U
// (UC, UAndes y UDD terminan 2027 el 15-dic o antes: CALENDARIOS_ACADEMICOS).
// Antes salían «En clases hasta las 12:20» en Navidad y todo enero. Quien marcó
// que está en TAV o verano sigue viendo a los demás.
function sinClasesAmigos(fecha=new Date()){
  if(clasesTerminadas(fecha))return true;
  if(enVerano(fecha))return false;
  const dia=fechaHorarioChile(new Date(fecha).getTime()).slice(5);
  return dia>='12-20'||dia<'02-22';
}
function clasesTerminadas(fecha=new Date()){
  if(enVerano(fecha)&&(S.ramos||[]).some(r=>copiarHorario(r.horario).length))return false;
  const periodo=semester();
  if(cierreVisto(periodo))return true;
  return (S.historial||[]).some(h=>h&&h.label===periodo&&archivoDeCierre(h,periodo));
}
const cifraGrupo=(valor,etiqueta,detalle='')=>`<div class="grupo-cifra"><dt>${esc(etiqueta)}</dt><dd>${esc(valor)}${detalle?`<small>${esc(detalle)}</small>`:''}</dd></div>`;
const numeroGrupo=n=>Number(n).toLocaleString('es-CL');
// Cifras de todos y nunca de menos de tres (amigos_grupo_notas.sql). Un
// promedio del grupo no es una nota necesaria: aquí no hay ninguna.
function cierreGrupoHTML(d){
  const n=d.notas,quienes=personasGrupo(d).length;
  let frase,detalle='',cuerpo='';
  if(!amigosNotasDisponible||!n){
    frase='Se terminaron las clases';
    detalle=quienes>1?'Ya no mostramos quién está libre. Nos vemos el próximo semestre.':'Ya no mostramos quién está libre.';
  }else if(!n.comparto){
    frase='¿Cómo le fue al grupo?';
    detalle=`Comparte tus notas para ver el promedio del grupo. Se ven solo cifras de todos, desde ${n.minimo||3} personas.`;
    cuerpo=`<button type="button" class="grupo-cierre-accion" data-amigos="grupo-compartir-notas" data-id="${esc(d.id)}">Compartir mis notas</button>`;
  }else if(!(n.comparten>=(n.minimo||3))){
    const faltan=Math.max(1,(n.minimo||3)-(n.comparten||0));
    frase=`${faltan===1?'Falta 1 persona':`Faltan ${faltan} personas`} para el resumen`;
    detalle=`${n.comparten===1?'Solo tú compartes tus notas':`${n.comparten||0} de ${n.miembros||quienes} comparten sus notas`}. Con menos de ${n.minimo||3} se podría deducir la nota de alguien.`;
  }else{
    frase='Así les fue este semestre';
    const cifras=[];
    if(Number.isFinite(n.notas)&&n.notas>0)cifras.push(cifraGrupo(numeroGrupo(n.notas),n.notas===1?'Nota anotada':'Notas anotadas',n.notas_personas<n.comparten?`entre ${n.notas_personas} ${n.notas_personas===1?'persona':'personas'}`:'entre todos'));
    if(Number.isFinite(n.promedio))cifras.push(cifraGrupo(notaConComa(Number(n.promedio).toFixed(1)),'Promedio del grupo','promediando a cada uno'));
    if(Number.isFinite(n.ramos)&&n.ramos>0)cifras.push(cifraGrupo(numeroGrupo(n.ramos),n.ramos===1?'Ramo con nota':'Ramos con nota'));
    cifras.push(cifraGrupo(`${n.comparten} de ${n.miembros||quienes}`,'Comparten notas'));
    const comun=Array.isArray(n.en_comun)?n.en_comun.filter(r=>r&&Number.isFinite(r.promedio)):[];
    cuerpo=`<dl class="grupo-cifras">${cifras.join('')}</dl>
      ${comun.length?`<h3 class="grupo-cierre-sub">Los ramos que más comparten</h3><ul class="grupo-cierre-ramos" role="list">${comun.map(r=>`<li><span><b>${esc(r.nombre||r.sigla)}</b><small>${esc(r.sigla)} · ${esc(String(r.personas))} personas</small></span><span class="grupo-cierre-nota" aria-label="Promedio ${esc(notaConComa(Number(r.promedio).toFixed(1)))}">${esc(notaConComa(Number(r.promedio).toFixed(1)))}</span></li>`).join('')}</ul>`:''}`;
    detalle='';
  }
  return `<section class="grupo-ahora grupo-cierre" aria-labelledby="grupo-ahora-titulo">
    <div class="grupo-ahora-tarjeta">
      <p class="grupo-ahora-etiqueta">Cierre del semestre</p>
      <h2 id="grupo-ahora-titulo" class="grupo-ahora-frase">${esc(frase)}</h2>
      ${detalle?`<p class="grupo-ahora-detalle">${esc(detalle)}</p>`:''}
      ${cuerpo}
    </div>
  </section>`;
}
async function compartirNotasDesdeGrupo(boton){
  if(boton)boton.disabled=true;
  await cambiarCompartirNotas(true);
  const d=amigosGrupoDetalle;
  if(d&&amigosNotasComparte){d.notas=null;await cargarActividadGrupo(d);}
  else if(boton)boton.disabled=false;
}
const ICONO_RELOJ='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
// ─── La franja del día (propuesta C, 2026-11-30) ───
// Una fila por persona con sus clases; lo libre en común, pintado de arriba
// abajo. Se lee, no se toca (Lucas, 2026-11-22: «Libres juntos se lee»).
// Días: los próximos con clases de alguien, para cambiar con un toque.
function diasFranjaGrupo(personas,ahora=new Date(),cuantos=5){
  const hoy=fechaHorarioChile(new Date(ahora).getTime()),out=[];
  for(let i=0;i<14&&out.length<cuantos;i++){
    const f=sumarDiasAgenda(hoy,i),dia=diaDeFechaAmigo(f);
    if(feriadoHorario(f))continue;
    if(personas.some(p=>tramosOcupados(p.ramos,dia).length))out.push(f);
  }
  return out;
}
function franjaGrupoHTML(d,ahora=new Date()){
  const personas=personasGrupo(d).filter(conHorarioGrupo).sort((x,y)=>Number(y.yo)-Number(x.yo)||quienGrupo(x).localeCompare(quienGrupo(y),'es'));
  if(!(personas.length>=2))return '';
  const dias=diasFranjaGrupo(personas,ahora);
  if(!dias.length)return '';
  const fecha=dias.includes(d.franjaFecha)?d.franjaFecha:dias[0],dia=diaDeFechaAmigo(fecha);
  const filas=personas.map(p=>({p,t:tramosOcupados(p.ramos,dia)}));
  const todos=filas.flatMap(f=>f.t);
  const a=Math.min(8*60,...todos.map(t=>Math.floor(t[0]/60)*60)),b=Math.max(18*60,...todos.map(t=>Math.ceil(t[1]/60)*60));
  const pos=m=>((Math.min(Math.max(m,a),b)-a)/(b-a)*100).toFixed(2)+'%',ancho=(i,f)=>((Math.min(f,b)-Math.max(i,a))/(b-a)*100).toFixed(2)+'%';
  const juntos=libresJuntosDia(personas,dia,{minimo:30});
  const ms=new Date(ahora).getTime(),esHoy=fecha===fechaHorarioChile(ms),min=minutoChile(ms);
  const quienes=v=>participantesGrupo(personas.filter(p=>v.claves.includes(p.clave)));
  const resumen=juntos.length?juntos.map(v=>`${v.inicio} a ${v.fin}, ${quienes(v)}`).join('; '):'sin libres en común';
  const horas=[];for(let h=a;h<=b;h+=120)horas.push(h);
  const etiqueta=f=>{const e=diaCortoGrupo(f);return e==='Hoy'||e==='Mañana'?e:e.replace(/^(\S{3})\S*/,'$1');};
  return `<section class="grupo-franja-seccion" aria-labelledby="grupo-franja-titulo">
    <div class="grupo-seccion-titulo"><h2 id="grupo-franja-titulo">Cuándo coinciden</h2></div>
    <div class="grupo-franja">
    <div class="grupo-franja-dias" role="group" aria-label="Elegir día">${dias.map(f=>`<button type="button" class="grupo-franja-dia" data-amigos="grupo-dia" data-id="${esc(d.id)}" data-fecha="${esc(f)}" aria-pressed="${f===fecha}">${esc(etiqueta(f))}</button>`).join('')}</div>
    <div class="grupo-franja-tabla" role="img" aria-label="${esc(`${diaCortoGrupo(fecha)}: libres juntos ${resumen}`)}">
      <div class="grupo-franja-capa" aria-hidden="true">${juntos.map(v=>`<span class="grupo-franja-juntos" style="left:${pos(minutosAmigo(v.inicio))};width:${ancho(minutosAmigo(v.inicio),minutosAmigo(v.fin))}"></span>`).join('')}
        ${esHoy&&min>a&&min<b?`<span class="grupo-franja-ahora" style="left:${pos(min)}"></span>`:''}</div>
      ${filas.map(({p,t})=>`<div class="grupo-franja-fila" aria-hidden="true"><b>${esc(quienGrupo(p))}</b><span class="grupo-franja-barra">${t.length?t.map(([i,f])=>`<span class="grupo-franja-clase" style="left:${pos(i)};width:${ancho(i,f)}"></span>`).join(''):'<small>No viene</small>'}</span></div>`).join('')}
      <div class="grupo-franja-horas" aria-hidden="true">${horas.map(h=>`<span style="left:${pos(h)}">${h/60}</span>`).join('')}</div>
    </div>
    <p class="grupo-franja-leyenda"><span class="grupo-franja-muestra clase"></span>Clases<span class="grupo-franja-muestra juntos"></span>Libres juntos</p>
  </div></section>`;
}
// ─── Lo próximo (2026-11-27) ───
// Lo primero al entrar: el plan concreto del grupo y cuánto falta. Una sala
// anotada, o una prueba que tienes con alguien más. Lo que ya terminó, no.
function cuantoFaltaGrupo(fecha,ahora=Date.now()){
  const n=Math.round((Date.parse(fecha+'T12:00:00Z')-Date.parse(fechaHorarioChile(ahora)+'T12:00:00Z'))/864e5);
  return n<=0?'Hoy':n===1?'Mañana':`En ${n} días`;
}
function proximosDelGrupo(cal,ahora=Date.now()){
  const hoy=fechaHorarioChile(ahora),p=partesHorarioChile(ahora),hora=`${p.hour}:${p.minute}`;
  return eventosGrupo(cal||[]).filter(e=>(e.tipo==='reserva'||e.personas.length>=2&&e.personas.some(x=>x.yo))
    &&(e.fecha>hoy||e.fecha===hoy&&!((e.fin||e.inicio)&&(e.fin||e.inicio)<=hora)));
}
function proximoDestacadoHTML(d,ahora=Date.now()){
  const [ev,despues]=proximosDelGrupo(d.cal,ahora);
  if(!ev)return '';
  const id=esc(d.id),falta=cuantoFaltaGrupo(ev.fecha,ahora),dia=diaCortoGrupo(ev.fecha);
  const sala=ev.tipo==='reserva';
  const hora=sala?`${ev.inicio}–${ev.fin}`:ev.inicio||'';
  const cuando=[falta==='Hoy'||falta==='Mañana'?'':dia,hora].filter(Boolean).join(' · ');
  const datos=sala?`data-amigos="grupo-reserva" data-id="${id}" data-reserva="${esc(ev.id)}"`:`data-amigos="grupo-prueba" data-id="${id}" data-prueba="${esc(ev.clave)}"`;
  const titulo=ev.titulo;
  const extra=sala
    ?`${ev.detalle?`<span class="grupo-destacado-codigo">Código <b>${esc(ev.detalle)}</b></span>`:''}<span class="grupo-destacado-quien">Sala anotada por ${esc(ev.yo?'ti':quienGrupo(ev))}</span>`
    :`<span class="grupo-destacado-quien">${esc([ev.detalle,participantesGrupo(ev.personas)+' la tienen'].filter(Boolean).join(' · '))}</span>`;
  return `<section class="grupo-destacado-seccion" aria-labelledby="grupo-destacado-titulo">
    <div class="grupo-seccion-titulo"><h2 id="grupo-destacado-titulo">Lo próximo</h2></div>
    <div class="grupo-destacado">
      <button type="button" class="grupo-destacado-boton" ${datos}>
        <span class="grupo-destacado-cuando"><b>${esc(falta)}</b>${cuando?` · ${esc(cuando)}`:''}</span>
        <span class="grupo-destacado-titulo">${sala?ICONO_SALA:ICONO_PRUEBA}<span>${esc(titulo)}</span></span>
        ${extra}${FLECHA_GRUPO}</button>
      ${!sala?`<button type="button" class="btn-primary grupo-destacado-accion" data-amigos="grupo-estudiar" data-id="${id}" data-prueba="${esc(ev.clave)}">Estudiar juntos</button>`:asistenciaSalaHTML(d,ev)}
      ${despues?`<p class="grupo-destacado-despues">Después: ${esc(despues.titulo)} · ${esc(diaCortoGrupo(despues.fecha).toLowerCase())}</p>`:''}
    </div></section>`;
}
// ─── «Voy» en la sala (Lucas, 2026-11-30) ───
// Cada uno dice si va; todos ven quiénes. Tocar otra vez lo mismo lo quita.
// Quien anotó la sala cuenta como que va, salvo que diga lo contrario.
function asistenciaSalaHTML(d,ev){
  if(!Array.isArray(d.asist))return '';
  const resp=d.asist.filter(a=>a.reserva===ev.id);
  const mia=resp.find(a=>a.yo),yo=mia?mia.va:(ev.yo?true:null);
  const van=[...(ev.yo||resp.some(a=>a.username===ev.username)?[]:[{username:ev.username,nombre:ev.nombre,yo:false}]),...resp.filter(a=>a.va&&!a.yo)];
  if(yo)van.unshift({yo:true});
  const no=resp.filter(a=>a.va===false&&!a.yo).length;
  const boton=(va,texto)=>`<button type="button" class="grupo-voy${va?' si':''}" data-amigos="reserva-voy" data-id="${esc(d.id)}" data-reserva="${esc(ev.id)}" data-va="${va}" aria-pressed="${yo===va}">${texto}</button>`;
  const linea=[van.length?`${van.length===1&&van[0].yo?'Vas tú':(van.length===1?'Va ':'Van ')+participantesGrupo(van).replace(/^Tú(?=[ ,])/,'tú')}`:'Nadie ha dicho que va',no?(no===1?'1 no puede':no+' no pueden'):''].filter(Boolean).join(' · ');
  return `<div class="grupo-voy-fila" role="group" aria-label="¿Vas a la sala?">${boton(true,'Voy')}${boton(false,'No puedo')}</div>
    <p class="grupo-voy-quienes" aria-live="polite">${esc(linea)}</p>`;
}
// Una respuesta a la vez por sala: si se cruzan dos, puede quedar la vieja.
const salasRespondiendo=new Set();
async function marcarVoy(d,reserva,va){
  if(salasRespondiendo.has(reserva))return;
  const mia=(d.asist||[]).find(a=>a.reserva===reserva&&a.yo);
  const ev=eventosGrupo(d.cal).find(e=>e.id===reserva);
  const actual=mia?mia.va:(ev?.yo?true:null),nuevo=actual===va?null:va;
  const poner=mio=>{d.asist=[...(d.asist||[]).filter(a=>!(a.reserva===reserva&&a.yo)),...(mio?[mio]:[])];};
  poner(nuevo===null?null:{reserva,yo:true,va:nuevo});
  pintarActividadGrupo(d);
  if(typeof vibrar==='function')vibrar('seleccion');
  salasRespondiendo.add(reserva);
  try{await rpcAmigos('marcar_asistencia_reserva',{p_reserva:reserva,p_va:nuevo});}
  catch(e){if(d===amigosGrupoDetalle){poner(mia);pintarActividadGrupo(d);showToast(mensajeErrorAmigos(e),true);}}
  finally{salasRespondiendo.delete(reserva);}
}
// Lo que llegó desde tu última visita a este grupo. Solo en este teléfono: es
// una comodidad, no un dato tuyo (no va en gradehub_v1 ni en la nube).
const CLAVE_GRUPO_VISTO='gradehub_grupo_visto_';
function recordarVisitaGrupo(d){
  if('vistoAntes' in d)return;
  let antes=null;
  try{antes=localStorage.getItem(CLAVE_GRUPO_VISTO+d.id);localStorage.setItem(CLAVE_GRUPO_VISTO+d.id,new Date().toISOString());}catch(e){}
  d.vistoAntes=antes;
}
const esNovedadNueva=(d,e)=>!e.yo&&!!d.vistoAntes&&new Date(e.creado).getTime()>Date.parse(d.vistoAntes);
// ─── Novedades del grupo (Lucas, 2026-11-22) ───
// El grupo cuenta lo que pasó, en orden: sala anotada, fecha puesta, quién
// entró. Lo tuyo ya está en tu Agenda; acá no se repite.
// Tu evaluación que corresponde a una fecha del grupo: mismo ramo (por sigla, o
// nombre si no hay) y mismo nombre de evaluación, comparados como el consenso.
function evaluacionParaFecha(ev){
  const huella=t=>typeof nombreHuella==='function'?nombreHuella(t):normName(t);
  const objetivo=huella(ev.nombre);
  for(const r of S.ramos||[]){
    const sigla=typeof siglaDeRamo==='function'?siglaDeRamo(r):r.sigla;
    if(!(ev.sigla?sigla&&String(sigla).toUpperCase()===String(ev.sigla).toUpperCase():normName(r.nombre)===normName(ev.ramo)))continue;
    for(const c of r.categorias||[]){
      if(huella(c.nombre)===objetivo)return {r,item:c};
      for(const n of c.notas||[])if(huella(nombreNotaCasilla(r,c,n))===objetivo)return {r,item:n};
    }
  }
  return null;
}
// «para mañana a las 18:30» / «para el miércoles 25».
function paraCuandoGrupo(fecha,hora){
  const dia=diaCortoGrupo(fecha);
  return (dia==='Hoy'||dia==='Mañana'?dia.toLowerCase():'el '+dia.toLowerCase())+(hora?' a las '+hora:'');
}
function fechaCortaGrupo(fecha,hora){return [diaCortoGrupo(fecha),hora].filter(Boolean).join(' · ');}
// Lo que ya pasó sale del hilo: una sala o una fecha que ya fue, o alguien que
// entró hace más de una semana (Lucas, 2026-11-30). Lo que sigue sirviendo se
// queda, aunque ya lo hayas visto: la sala de mañana con su código, por ejemplo.
function novedadVigente(e,ahora=Date.now()){
  const x=e.datos||{},hoy=fechaHorarioChile(ahora),p=partesHorarioChile(ahora),hora=`${p.hour}:${p.minute}`;
  if(e.tipo==='sala')return !!x.fecha&&(x.fecha>hoy||x.fecha===hoy&&!(x.fin&&x.fin<=hora));
  if(e.tipo==='fecha')return !!x.fecha&&x.fecha>=hoy;
  return ahora-new Date(e.creado).getTime()<7*864e5;
}
// Arriba, lo nuevo desde tu última visita, con la raya «Nuevo». Lo ya visto y
// vigente queda detrás de «Ver anteriores» (un toque). Sin nada nuevo, se ven
// las últimas tres y el resto detrás del mismo botón.
const NOVEDADES_A_LA_VISTA=3;
function novedadesGrupoHTML(d,ahora=Date.now()){
  const vigentes=(d.nov||[]).filter(e=>novedadVigente(e,ahora));
  if(!vigentes.length)return '<p class="grupo-nota">Todavía no hay novedades. Cuando alguien anote una sala o ponga una fecha, aparece acá.</p>';
  const nuevas=vigentes.filter(e=>esNovedadNueva(d,e));
  const visibles=d.verAnteriores?vigentes:nuevas.length?nuevas:vigentes.slice(0,NOVEDADES_A_LA_VISTA),ocultas=vigentes.length-visibles.length;
  const porDia=new Map();
  for(const e of visibles){const k=fechaHorarioChile(new Date(e.creado).getTime());if(!porDia.has(k))porDia.set(k,[]);porDia.get(k).push(e);}
  const quien=e=>e.yo?'Tú':(e.nombre||'@'+e.username).split(' ')[0];
  const fila=e=>{
    const x=e.datos||{};
    const mio=e.yo?' grupo-mensaje-mio':'';
    if(e.tipo==='sala')return `<li><button type="button" class="grupo-mensaje grupo-reserva${mio}" data-amigos="grupo-reserva" data-id="${esc(d.id)}" data-reserva="${esc(x.reserva)}">
      <span class="cal-icono sala">${ICONO_SALA}</span><span><small>Sala reservada · ${esc(quien(e))}</small><b>${esc(x.lugar)}</b>
      <span>${esc(fechaCortaGrupo(x.fecha,`${x.inicio}–${x.fin}`))}</span>${x.codigo?`<span class="cal-codigo">Código <b>${esc(x.codigo)}</b></span>`:''}</span>${FLECHA_GRUPO}</button></li>`;
    if(e.tipo==='fecha'){
      const mia=e.yo?null:evaluacionParaFecha(x);
      const igual=mia&&mia.item.fecha===x.fecha&&(!x.hora||mia.item.hora===x.hora);
      const accion=!mia?'':igual?'<span class="grupo-ya">Ya está en tu Agenda</span>'
        :`<button type="button" class="grupo-estudiar" data-amigos="grupo-ponerla" data-id="${esc(d.id)}" data-evento="${esc(e.id)}">${mia.item.fecha?'Cambiar la mía':'Ponerla en mi Agenda'}</button>`;
      return `<li><div class="grupo-mensaje${mio}"><span class="cal-icono prueba">${ICONO_PRUEBA}</span><span><small>Fecha nueva · ${esc(quien(e))}</small>
        <b>${esc(x.nombre)}${x.sigla?` · ${esc(x.sigla)}`:''}</b><span>${esc(fechaCortaGrupo(x.fecha,x.hora))}</span></span></div>${accion}</li>`;
    }
    return `<li><div class="grupo-mensaje${mio}"><span class="cal-icono">${ICONO_GRUPO}</span><span><small>Nuevo en el grupo</small><b>${esc(quien(e))}</b></span></div></li>`;
  };
  const ayer=sumarDiasAgenda(fechaHorarioChile(Date.now()),-1);
  // Una raya «Nuevo» antes de lo primero que no habías visto, como en Mensajes.
  let raya=false;
  const conRaya=e=>{if(raya||!esNovedadNueva(d,e))return fila(e);raya=true;return `<li class="grupo-nuevo-raya"><span>Nuevo</span></li>${fila(e)}`;};
  return `<ol class="grupo-hilo">${[...porDia].map(([k,l])=>`<li><h3>${esc(k===ayer?'Ayer':diaCortoGrupo(k))}</h3><ul>${l.map(conRaya).join('')}</ul></li>`).join('')}</ol>
    ${ocultas?`<button type="button" class="grupo-anteriores" data-amigos="grupo-anteriores" data-id="${esc(d.id)}">Ver ${ocultas===1?'1 anterior':ocultas+' anteriores'}</button>`:''}`;
}
// «Ponerla»: la fecha de otro, sugerida, con la hora fácil. Si no trae hora, se
// propone la de tu clase de ese ramo ese día. Guardar es tu decisión (origen usuario).
function abrirPonerFecha(id,eventoId){
  const d=amigosGrupoDetalle,e=d?.id===id&&(d.nov||[]).find(x=>x.id===eventoId);
  if(!e)return;
  const x=e.datos||{},mia=evaluacionParaFecha(x);
  if(!mia){showToast('No encontramos esa evaluación en tus ramos',true);return;}
  const dia=diaDeFechaAmigo(x.fecha);
  const clase=copiarHorario(mia.r.horario).filter(b=>b.dias.includes(dia)).sort((a,b)=>a.inicio.localeCompare(b.inicio))[0];
  const hora=x.hora||clase?.inicio||'';
  const quien=(e.nombre||'@'+e.username).split(' ')[0];
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title">Poner fecha</h2>
    <p class="grupo-para">${esc(x.nombre)} · ${esc(mia.r.nombre)}. ${esc(quien)} la puso para ${esc(paraCuandoGrupo(x.fecha,x.hora))}.${!x.hora&&clase?' Te sugerimos la hora de tu clase.':''}</p>
    <form id="grupo-fecha-form" class="amigos-grupo-form" novalidate>
      <label class="modal-label" for="grupo-fecha-dia">Día</label>
      <input id="grupo-fecha-dia" class="amigos-grupo-nombre" type="date" required value="${esc(x.fecha)}">
      <label class="modal-label" for="grupo-fecha-hora">Hora <small>(opcional)</small></label>
      <input id="grupo-fecha-hora" class="amigos-grupo-nombre" type="time" value="${esc(hora)}">
    </form>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button type="submit" form="grupo-fecha-form" class="btn-confirm">Guardar</button></div>`;
  openModal();
  document.getElementById('grupo-fecha-form').addEventListener('submit',ev=>{
    ev.preventDefault();
    const f=document.getElementById('grupo-fecha-dia').value,h=document.getElementById('grupo-fecha-hora').value;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(f)){showToast('Elige un día',true);return;}
    // Se busca de nuevo: pudo cambiar mientras la hoja estaba abierta.
    const actual=evaluacionParaFecha(x);if(!actual){closeModal();return;}
    marcarFechaUsuario(actual.item,f,h);
    save();track('grupo_fecha_puesta');
    if(typeof vibrar==='function')vibrar('exito');
    closeModal();showToast('Quedó en tu Agenda');
    if(amigosGrupoDetalle===d)pintarActividadGrupo(d);
  });
}
function calendarioGrupoHTML(id,items){
  const porDia=new Map();
  for(const it of eventosGrupo(items)){
    if(!porDia.has(it.fecha))porDia.set(it.fecha,[]);
    porDia.get(it.fecha).push(it);
  }
  const fila=it=>it.tipo==='reserva'
    ?`<li><button type="button" class="grupo-mensaje grupo-reserva" data-amigos="grupo-reserva" data-id="${esc(id)}" data-reserva="${esc(it.id)}">
      <span class="cal-icono sala">${ICONO_SALA}</span><span><small>Sala reservada · ${esc(quienGrupo(it))}</small><b>${esc(it.titulo)}</b>
      <span>${esc(it.inicio)}–${esc(it.fin)}</span>${it.detalle?`<span class="cal-codigo">Código <b>${esc(it.detalle)}</b></span>`:''}</span>${FLECHA_GRUPO}</button></li>`
    :`<li><button class="grupo-mensaje grupo-prueba" type="button" data-amigos="grupo-prueba" data-id="${esc(id)}" data-prueba="${esc(it.clave)}">
      <span class="cal-icono prueba">${ICONO_PRUEBA}</span><span><small>${esc([it.detalle,it.inicio].filter(Boolean).join(' · '))}</small><b>${esc(it.titulo)}</b>
      <span>${esc(participantesGrupo(it.personas))}</span></span>${FLECHA_GRUPO}</button>
      ${it.personas.length>=2&&it.personas.some(p=>p.yo)?`<button type="button" class="grupo-estudiar" data-amigos="grupo-estudiar" data-id="${esc(id)}" data-prueba="${esc(it.clave)}" aria-label="Estudiar juntos para ${esc(it.titulo)}">Estudiar juntos</button>`:''}</li>`;
  return `<ol class="grupo-hilo">${[...porDia].map(([fecha,lista])=>`<li><h3>${esc(etiquetaDiaCalendario(fecha))}</h3><ul>${lista.map(fila).join('')}</ul></li>`).join('')}</ol>`;
}
function abrirPruebaGrupo(id,clave){
  const d=amigosGrupoDetalle;
  const prueba=d?.id===id&&eventosGrupo(d.cal).find(it=>it.clave===clave);
  if(!prueba)return;
  document.getElementById('modal-content').innerHTML=`<section data-detalle-prueba="${esc(clave)}" data-personas="${esc(JSON.stringify(prueba.personas))}"><p class="modal-label">${esc(prueba.detalle||'Prueba')}</p>
    <h2 class="modal-title">${esc(prueba.titulo)}</h2><p class="grupo-cuando">${esc([etiquetaDiaCalendario(prueba.fecha),prueba.inicio||'Sin hora indicada'].join(' · '))}</p>
    ${prueba.personas.length>=2&&prueba.personas.some(p=>p.yo)?`<button type="button" class="btn-primary grupo-estudiar-principal" data-amigos="grupo-estudiar" data-id="${esc(id)}" data-prueba="${esc(clave)}">Estudiar juntos</button>`:''}
    <h3 class="grupo-etiqueta">La tienen en su calendario</h3><ul class="grupo-celdas">${prueba.personas.map(p=>`<li class="amigo-fila"><span class="amigo-avatar" aria-hidden="true">${inicialAmigo(p)}</span><span>${esc(p.yo?'Tú':nombreAmigo(p))}</span></li>`).join('')}</ul>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Volver al grupo</button></div></section>`;
  openModal();
}
// Una prueba que tienen varios del grupo: anotar sala en la mejor ventana libre
// antes de la prueba, entre quienes la tienen. Sin ventana, el día anterior.
function estudiarJuntos(id,clave){
  const d=amigosGrupoDetalle;
  const prueba=d?.id===id&&eventosGrupo(d.cal).find(it=>it.clave===clave);
  if(!prueba)return;
  const enLaPrueba=new Set(prueba.personas.map(p=>p.username));
  const personas=personasGrupo(d).filter(p=>p.yo||enLaPrueba.has(p.username));
  const v=mejorLibreAntesDe(personas,prueba);
  const para=`Para estudiar ${prueba.titulo}${prueba.detalle?' ('+prueba.detalle+')':''}`;
  if(document.getElementById('modal').classList.contains('open'))closeModal();
  if(v)abrirReservaNueva(id,{fecha:v.fecha,inicio:v.inicio,fin:v.fin,para:`${para}. Coinciden libres ${participantesGrupo(personas.filter(p=>v.claves.includes(p.clave))).replace(/^Tú(?=\s|$)/,'tú')}.`});
  else{
    const hoy=fechaHorarioChile(Date.now()),antes=sumarDiasAgenda(prueba.fecha,-1);
    abrirReservaNueva(id,{fecha:antes>=hoy?antes:hoy,para:`${para}. No encontramos un horario libre en común antes de la prueba: elige uno.`});
  }
}
function abrirReservaGrupo(id,reserva){
  const d=amigosGrupoDetalle;
  const it=d?.id===id&&d.cal?.find(e=>e.tipo==='reserva'&&e.id===reserva);
  if(!it)return;
  document.getElementById('modal-content').innerHTML=`<section data-detalle-reserva="${esc(it.id)}"><p class="modal-label">Sala reservada</p>
    <h2 class="modal-title">${esc(it.titulo)}</h2><p>${esc(etiquetaDiaCalendario(it.fecha))} · ${esc(it.inicio)}–${esc(it.fin)}</p>
    ${it.detalle?`<p class="cal-codigo grupo-codigo">Código de la sala <b>${esc(it.detalle)}</b></p>`:''}
    <p>Anotada por ${esc(it.yo?'ti':nombreAmigo(it))}.</p>
    ${it.yo?`<button type="button" class="grupo-salir" data-amigos="reserva-borrar" data-id="${esc(it.id)}" data-grupo="${esc(id)}">Borrar reserva</button>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Volver al grupo</button></div></section>`;
  openModal();
}
// `pre`: {fecha,inicio,fin,para} desde «Libres juntos» o «Estudiar juntos».
function abrirReservaNueva(id,pre={}){
  const visita=amigosGrupoDetalle;
  const hoy=fechaHorarioChile(Date.now()),max=sumarDiasAgenda(hoy,DIAS_CALENDARIO_GRUPO);
  const hora=h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h||'')?h:null;
  const fecha=/^\d{4}-\d{2}-\d{2}$/.test(pre.fecha||'')&&pre.fecha>=hoy&&pre.fecha<=max?pre.fecha:hoy;
  const inicio=hora(pre.inicio)||'14:00',fin=hora(pre.fin)&&hora(pre.fin)>inicio?pre.fin:(inicio<'22:00'?horaAmigo(minutosAmigo(inicio)+120):'23:59');
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title">Anotar sala</h2>
    ${pre.para?`<p class="grupo-para">${esc(pre.para)}</p>`:''}
    <form id="amigos-reserva-form" class="amigos-grupo-form" novalidate>
      <label class="modal-label" for="amigos-reserva-lugar">Dónde</label>
      <input id="amigos-reserva-lugar" class="amigos-grupo-nombre" type="text" maxlength="60" required autocomplete="off" placeholder="Sala B-12, Biblioteca San Joaquín">
      <label class="modal-label" for="amigos-reserva-fecha">Día</label>
      <input id="amigos-reserva-fecha" class="amigos-grupo-nombre" type="date" required min="${hoy}" max="${max}" value="${fecha}">
      <div class="cal-horas">
        <label><span class="modal-label">Desde</span><input id="amigos-reserva-inicio" class="amigos-grupo-nombre" type="time" required value="${inicio}"></label>
        <label><span class="modal-label">Hasta</span><input id="amigos-reserva-fin" class="amigos-grupo-nombre" type="time" required value="${fin}"></label>
      </div>
      <label class="modal-label" for="amigos-reserva-codigo">Código de la sala (opcional)</label>
      <input id="amigos-reserva-codigo" class="amigos-grupo-nombre" type="text" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="El que te llegó por mail">
      <p class="amigos-vacio-texto">La ve solo este grupo, con el código si lo anotas: así entra cualquiera aunque tú no llegues. La reserva en sí la haces en el sistema de tu universidad.</p>
    </form>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button type="submit" form="amigos-reserva-form" class="btn-confirm">Anotar sala</button></div>`;
  openModal();
  document.getElementById('amigos-reserva-form').addEventListener('submit',async ev=>{
    ev.preventDefault();
    const form=ev.currentTarget;
    if(form.hasAttribute('aria-busy'))return;
    const v=k=>document.getElementById('amigos-reserva-'+k).value;
    // novalidate: los avisos son nuestros, en español, y no la burbuja del navegador.
    const falta=(k,m)=>{document.getElementById('amigos-reserva-'+k).focus();showToast(m,true);};
    if(!v('lugar').trim()){falta('lugar','Escribe dónde');return;}
    const dia=v('fecha');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(dia)){falta('fecha','Elige un día');return;}
    if(dia<hoy||dia>max){falta('fecha',`Elige un día entre hoy y el ${fechaCorta(max)}`);return;}
    if(!v('inicio')||!v('fin')){falta(v('inicio')?'fin':'inicio','Elige la hora de inicio y de término');return;}
    if(v('fin')<=v('inicio')){document.getElementById('amigos-reserva-fin').focus();showToast('La hora de término debe ser posterior a la de inicio.',true);return;}
    // Sin código no se manda p_codigo: la llamada queda igual que antes.
    const codigo=v('codigo').trim().replace(/\s+/g,' ');
    if(codigo&&!/^[A-Za-z0-9][A-Za-z0-9 -]{0,23}$/.test(codigo)){document.getElementById('amigos-reserva-codigo').focus();showToast('El código va con letras y números',true);return;}
    const enviar=document.querySelector('[form="amigos-reserva-form"]');
    form.setAttribute('aria-busy','true');enviar.disabled=true;
    const vigente=()=>visita===amigosGrupoDetalle&&form.isConnected&&document.getElementById('modal').classList.contains('open');
    try{
      await rpcAmigos('agregar_reserva_grupo',{p_grupo:id,p_lugar:v('lugar'),p_fecha:v('fecha'),p_inicio:v('inicio'),p_fin:v('fin'),...(codigo?{p_codigo:codigo}:{})});
      if(!vigente())return;
      if(typeof vibrar==='function')vibrar('exito');
      showToast('Sala anotada');
      abrirGrupo(id);
    }catch(e){if(vigente())showToast(mensajeErrorAmigos(e),true);}
    finally{form.removeAttribute('aria-busy');enviar.disabled=false;}
  });
}
// El promedio del amigo con el semáforo de siempre; sin notas, en gris.
function notaAmigoHTML(n,a){
  const quien=a&&a.nombre?a.nombre:'Tu amigo';
  if(n.promedio==null)return `<span class="amigo-nota neutral">Sin notas</span>`;
  const txt=notaConComa(Number(n.promedio).toFixed(1));
  return `<span class="amigo-nota ${esc(['good','warn','bad'].includes(n.nivel)?n.nivel:'neutral')}" aria-label="${esc(quien)} lleva ${esc(txt)}">${esc(txt)}</span>`;
}
async function cambiarCompartirNotas(valor){
  const sw=interruptoresAmigos('notas'),v=amigosVersion;
  sw.forEach(x=>{x.disabled=true;x.checked=!!valor;});
  try{
    if(valor){
      const datos=resumenNotasAmigos(ramosParaCompartir());
      await rpcAmigos('publicar_mis_notas',{p_ramos:datos,p_activar:true});
      if(v!==amigosVersion)return;
      _notasPublicadas=JSON.stringify(datos);amigosNotasComparte=true;
    }else{
      await rpcAmigos('dejar_de_compartir_notas');
      if(v!==amigosVersion)return;
      amigosNotasComparte=false;_notasPublicadas=null;amigosNotasCache=new Map();
    }
  }catch(e){if(v===amigosVersion){showToast(mensajeErrorAmigos(e),true);sw.forEach(x=>{x.checked=!valor;});}return;}
  finally{sw.forEach(x=>{x.disabled=false;});}
  refrescarAmigos();
}

// ─── Grupos ───
const ICONO_GRUPO='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9" r="2.6"/><path d="M15.6 14.2c2.4-.3 4.4 1.2 4.9 4.3"/></svg>';
const ICONO_ENLACE='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>';
const ICONO_MAS='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const FLECHA_GRUPO='<svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const personasTxt=n=>`${n} ${n===1?'persona':'personas'}`;
// El mismo tope que amigos_grupos.sql: no es un nombre académico (NOMBRE_MAX).
const GRUPO_NOMBRE_MAX=40;
let amigosGrupoDetalle=null;
// Lo próximo de cada grupo, para la lista («Interrogación 2 · martes 24»). Se
// llena al abrir un grupo y al cargar la lista; nunca inventa si no hay dato.
let amigosGrupoProximo=new Map();
function proximoGrupoTexto(cal,ahora=Date.now()){
  // Lo de hoy que ya terminó no es «lo próximo».
  const hoy=fechaHorarioChile(ahora),p=partesHorarioChile(ahora),hora=`${p.hour}:${p.minute}`;
  const vienen=eventosGrupo(cal||[]).filter(e=>e.fecha>hoy||e.fecha===hoy&&!((e.fin||e.inicio)&&(e.fin||e.inicio)<=hora));
  const ev=vienen.find(e=>e.tipo==='reserva'||(e.personas||[]).length>=2)||vienen[0];
  if(!ev)return '';
  const cuando=diaCortoGrupo(ev.fecha);
  return ev.tipo==='reserva'?`Sala ${cuando.toLowerCase()}${ev.inicio?' a las '+ev.inicio:''}`:`${ev.titulo} · ${cuando.toLowerCase()}`;
}
// Lo nuevo de cada grupo desde tu última visita (en este teléfono), para la
// fila y la pestaña: «traer el dato al botón», como el contador de Mensajes.
// Sin visita guardada, cuenta lo de otros de los últimos tres días.
let amigosGrupoNuevas=new Map();
function nuevasDeGrupo(id,nov,ahora=Date.now()){
  let visto=null;try{visto=localStorage.getItem(CLAVE_GRUPO_VISTO+id);}catch(e){}
  const desde=visto?Date.parse(visto):ahora-3*864e5;
  const nuevas=(nov||[]).filter(e=>!e.yo&&new Date(e.creado).getTime()>desde&&novedadVigente(e,ahora));
  return {n:nuevas.length,ultima:nuevas[0]||null};
}
function textoNovedadCorta(e){
  const x=e.datos||{},quien=(e.nombre||'@'+e.username).split(' ')[0];
  if(e.tipo==='sala')return `${quien} anotó ${x.lugar||'una sala'} para ${paraCuandoGrupo(x.fecha,x.inicio)}`;
  if(e.tipo==='fecha')return `${quien} puso fecha a ${x.nombre||'una evaluación'}${x.sigla?' de '+x.sigla:''}`;
  return `${quien} se unió al grupo`;
}
function totalNuevasGrupos(){let n=0;for(const x of amigosGrupoNuevas.values())n+=x.n;return n;}
async function cargarProximosGrupos(){
  if(!amigosCalendarioDisponible||!amigosGruposCache)return;
  const v=amigosVersion,mios=amigosGruposCache.filter(g=>g.estado==='miembro').slice(0,10); // el tope de grupos por persona
  const [res,nov]=await Promise.all([Promise.allSettled(mios.map(g=>rpcAmigos('grupo_calendario',{p_grupo:g.id,p_dias:14}))),
    Promise.allSettled(mios.map(g=>rpcAmigos('grupo_novedades',{p_grupo:g.id,p_limite:10})))]);
  if(v!==amigosVersion)return;
  let cambio=false;
  res.forEach((r,i)=>{if(r.status!=='fulfilled')return;const t=proximoGrupoTexto(r.value);if(amigosGrupoProximo.get(mios[i].id)!==t){amigosGrupoProximo.set(mios[i].id,t);cambio=true;}});
  nov.forEach((r,i)=>{
    if(r.status!=='fulfilled'||!Array.isArray(r.value))return;
    const id=mios[i].id,x=amigosGrupoDetalle?.id===id?{n:0,ultima:null}:nuevasDeGrupo(id,r.value),antes=amigosGrupoNuevas.get(id);
    if(!antes||antes.n!==x.n||antes.ultima?.id!==x.ultima?.id){amigosGrupoNuevas.set(id,x);cambio=true;}
  });
  pintarInsigniaAmigos();
  if(cambio&&typeof currentTab!=='undefined'&&currentTab==='amigos'&&!amigosGrupoDetalle&&!escribiendoEnAmigos())pintarAmigos();
}
// «Beto, Dani y Flor»: la lista que muestran WhatsApp e Instagram bajo un grupo.
function listaNombres(nombres){
  const n=(nombres||[]).filter(Boolean);
  return n.length<=1?(n[0]||''):n.slice(0,-1).join(', ')+' y '+n[n.length-1];
}
// Dos iniciales superpuestas, como el avatar de un grupo en Instagram o iMessage.
// Sin nadie más todavía, el ícono de personas.
function avatarGrupoHTML(nombres,grande){
  const n=(nombres||[]).filter(Boolean).slice(0,2),ini=t=>esc((String(t).trim()[0]||'?').toUpperCase());
  const clase=`amigo-avatar grupo${grande?' grande':''}`;
  if(!(n.length>=2))return `<span class="${clase}" aria-hidden="true">${n.length?ini(n[0]):ICONO_GRUPO}</span>`;
  return `<span class="${clase} pila" aria-hidden="true"><span>${ini(n[0])}</span><span>${ini(n[1])}</span></span>`;
}
// Bajo el nombre: quiénes están. Si son más de los que llegan, «y 2 más».
function lineaGrupo(g){
  const otros=(g.nombres||[]).filter(Boolean).slice(0,2),resto=Math.max(0,(g.miembros||0)-(g.estado==='miembro'?1:0)-otros.length);
  const quienes=g.estado==='miembro'?['Tú',...otros]:otros.slice();
  if(resto)quienes.push(`${resto} más`);
  return listaNombres(quienes)||personasTxt(g.miembros||0);
}
// Tus grupos, en la pestaña Grupos. Las invitaciones viven en Solicitudes.
function seccionGruposHTML(){
  if(!amigosGruposDisponible)return '';
  const mios=(amigosGruposCache||[]).filter(g=>g.estado==='miembro');
  return `<ul id="amigos-seccion-grupos" class="grupo-celdas amigos-grupos" role="list" aria-label="Tus grupos">
    ${mios.map(g=>{const nv=amigosGrupoNuevas.get(g.id),n=nv?.n||0,prox=amigosGrupoProximo.get(g.id);
      return `<li data-buscar="${esc(textoBuscableAmigos([g.nombre,...(g.nombres||[])].join(' ')))}"><button type="button" class="amigo-fila grupo-fila${n?' con-nuevas':''}" data-amigos="grupo" data-id="${esc(g.id)}" aria-label="${esc([g.nombre,lineaGrupo(g),n?(n===1?'1 novedad':n+' novedades'):'',prox].filter(Boolean).join(', '))}">
      ${avatarGrupoHTML(g.nombres)}
      <span class="amigo-texto"><b>${esc(g.nombre)}</b><small>${esc(lineaGrupo(g))}</small>${n&&nv.ultima?`<small class="grupo-novedad">${esc(textoNovedadCorta(nv.ultima))}</small>`
        :prox?`<small class="grupo-proximo">${esc(prox)}</small>`:''}</span>
      ${n?`<span class="grupo-insignia" aria-hidden="true">${n>9?'9+':n}</span>`:''}${FLECHA_GRUPO}</button></li>`;}).join('')}
  </ul>`;
}
// Elegir amigos, como al crear un grupo en WhatsApp: los marcados aparecen
// arriba como fichas que se pueden quitar. `fuera`: usernames que ya están.
function elegirAmigosHTML(fuera){
  const lista=(amigosListaCache||[]).filter(a=>a.estado==='amigos'&&!(fuera||[]).includes(a.username));
  if(!lista.length)return '<p class="amigos-vacio-texto">No te quedan amigos por invitar.</p>';
  return `<p class="grupo-seleccion-estado" role="status">Elige a quién invitar</p>
    <div class="amigos-elegidos"></div>
    <ul class="amigos-elegir-lista grupo-celdas" role="list">${lista.map(a=>`<li><label class="amigos-elegir">
    <span class="amigo-avatar" aria-hidden="true">${inicialAmigo(a)}</span><span class="amigo-texto"><b>${esc(nombreAmigo(a))}</b>${a.nombre?`<small>@${esc(a.username)}</small>`:''}</span>
    <input type="checkbox" name="u" value="${esc(a.username)}" data-nombre="${esc(a.nombre||'@'+a.username)}"></label></li>`).join('')}</ul>`;
}
// Repinta las fichas de arriba y avisa cuántos van marcados.
function enlazarElegirAmigos(form,alCambiar){
  const pintar=()=>{
    const marcados=[...form.querySelectorAll('input[name=u]:checked')];
    const caja=form.querySelector('.amigos-elegidos');
    const estado=form.querySelector('.grupo-seleccion-estado');
    if(estado)estado.textContent=marcados.length?`${personasTxt(marcados.length)} ${marcados.length===1?'seleccionada':'seleccionadas'}`:'Elige a quién invitar';
    if(caja)caja.innerHTML=marcados.map(i=>`<button type="button" class="amigos-elegido" data-quitar="${esc(i.value)}" aria-label="Quitar a ${esc(i.dataset.nombre)}"><span>${esc(i.dataset.nombre)}</span><span aria-hidden="true">×</span></button>`).join('');
    alCambiar(marcados);
  };
  form.addEventListener('change',pintar);
  form.addEventListener('click',ev=>{
    const b=ev.target.closest&&ev.target.closest('[data-quitar]');if(!b)return;
    const i=[...form.querySelectorAll('input[name=u]')].find(x=>x.value===b.dataset.quitar);
    if(i){i.checked=false;pintar();i.focus();}
  });
  pintar();
}
// Se puede crear primero e invitar desde el grupo.
function abrirGrupoNuevo(preUser){
  const hayAmigos=(amigosListaCache||[]).some(a=>a.estado==='amigos');
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title grupo-titulo">Crear grupo</h2>
    <form id="amigos-grupo-form" class="amigos-grupo-form" novalidate>
      <label class="grupo-etiqueta" for="amigos-grupo-nombre">Nombre <small>(opcional)</small></label>
      <input id="amigos-grupo-nombre" class="amigos-grupo-nombre" type="text" maxlength="${GRUPO_NOMBRE_MAX}" autocomplete="off" placeholder="Ej. Grupo de estudio">
      <fieldset><legend class="grupo-etiqueta">Amigos</legend>${hayAmigos?elegirAmigosHTML([]):'<p class="amigos-vacio-texto">Después de crear el grupo puedes invitar con un enlace.</p>'}</fieldset>
      <p class="grupo-privacidad">Al entrar al grupo, cada persona comparte su horario si lo tiene activado en Privacidad. Las notas quedan privadas.</p>
    </form>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button type="submit" form="amigos-grupo-form" class="btn-confirm" id="amigos-grupo-crear" disabled>Crear</button></div>`;
  openModal();
  const form=document.getElementById('amigos-grupo-form'),nombre=document.getElementById('amigos-grupo-nombre'),crear=document.getElementById('amigos-grupo-crear');
  if(preUser){const i=[...form.querySelectorAll('input[name=u]')].find(x=>x.value===preUser);if(i)i.checked=true;}
  enlazarElegirAmigos(form,()=>{crear.disabled=form.hasAttribute('aria-busy');});
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    const marcados=[...form.querySelectorAll('input[name=u]:checked')];
    if(crear.disabled)return;
    crear.disabled=true;crear.textContent='Creando…';form.setAttribute('aria-busy','true');
    const v=amigosVersion;
    try{
      const id=await rpcAmigos('crear_grupo',{p_nombre:nombre.value.trim()||'Grupo de estudio',p_usernames:marcados.map(i=>i.value)});
      if(v!==amigosVersion)return;
      if(typeof vibrar==='function')vibrar('exito');
      showToast('Grupo creado');
      await refrescarAmigos();
      if(v===amigosVersion&&form.isConnected&&document.getElementById('modal').classList.contains('open'))abrirGrupo(id);
    }catch(e){if(v===amigosVersion)showToast(mensajeErrorAmigos(e),true);}
    finally{form.removeAttribute('aria-busy');crear.textContent='Crear';crear.disabled=false;}
  });
}
function volverDeGrupo(){
  const id=amigosGrupoDetalle?.id,arriba=amigosGrupoDetalle?.origenScroll||0;
  amigosGrupoDetalle=null;
  if(document.getElementById('modal')?.classList.contains('open'))closeModal();
  pintarAmigos();
  const scroll=document.querySelector('#screen-amigos .scroll');
  if(scroll)scroll.scrollTop=arriba;
  const fila=[...document.querySelectorAll('#amigos-body [data-amigos="grupo"]')].find(b=>b.dataset.id===id);
  fila?.focus({preventScroll:true});
}
async function abrirGrupo(id){
  if(!amigosVisible()||!id)return;
  if(document.getElementById('modal').classList.contains('open'))closeModal();
  const scroll=document.querySelector('#screen-amigos .scroll');
  amigosVistaSolicitudes=false;amigosPestana='grupos';
  const d={id,filas:[],cal:null,cargando:true,origenScroll:amigosGrupoDetalle?.origenScroll??scroll?.scrollTop??0};
  if(scroll)scroll.scrollTop=0;
  amigosGrupoDetalle=d;
  pintarActividadGrupo(d);
  document.getElementById('grupo-actividad-titulo')?.focus?.({preventScroll:true});
  await cargarActividadGrupo(d);
}
async function cargarActividadGrupo(d){
  if(d.consultando)return;
  d.consultando=true;
  const v=amigosVersion,cuenta=currentUser?.id;
  const vigente=()=>amigosGrupoDetalle===d&&v===amigosVersion&&currentUser?.id===cuenta;
  try{
    // Novedades: si su SQL no está aplicado, vuelve null y se muestra la agenda de antes.
    // «Voy»: si amigos_grupo_asistencia.sql no está aplicado, vuelve null y no hay botones.
    // Al cierre, cómo le fue al grupo. Sin amigos_grupo_notas.sql vuelve null.
    const terminadas=sinClasesAmigos();
    const [filas,cal,nov,asist,notas]=await Promise.all([rpcAmigos('grupo_detalle',{p_grupo:d.id}),
      amigosCalendarioDisponible?rpcAmigos('grupo_calendario',{p_grupo:d.id,p_dias:DIAS_CALENDARIO_GRUPO}).catch(()=>null):null,
      rpcAmigos('grupo_novedades',{p_grupo:d.id}).catch(()=>null),
      amigosCalendarioDisponible?rpcAmigos('grupo_asistencia',{p_grupo:d.id}).catch(()=>null):null,
      terminadas&&amigosNotasDisponible?rpcAmigos('grupo_resumen_notas',{p_grupo:d.id}).catch(()=>null):null]);
    if(!vigente())return;
    // Si una parte no llegó esta vez, se queda la anterior: no se vacía lo que ya se veía.
    d.filas=filas||[];d.cal=cal||d.cal;d.nov=Array.isArray(nov)?nov:d.nov?.length?d.nov:null;d.asist=Array.isArray(asist)?asist:d.asist?.length?d.asist:null;d.error=false;
    d.notas=notas&&typeof notas==='object'&&!Array.isArray(notas)?notas:null;
    recordarVisitaGrupo(d);
    if(amigosGrupoNuevas.get(d.id)?.n){amigosGrupoNuevas.set(d.id,{n:0,ultima:null});pintarInsigniaAmigos();}
    if(Array.isArray(cal))amigosGrupoProximo.set(d.id,proximoGrupoTexto(cal));
    const g=amigosGruposCache?.find(g=>g.id===d.id),miembros=d.filas.filter(f=>f.estado==='miembro');
    d.resumen={estado:'miembro',miembros:miembros.length,nombres:miembros.filter(f=>!f.yo).map(quienGrupo)};
    if(g)Object.assign(g,d.resumen);
  }catch(e){
    // Un corte de señal en la revisión automática no borra el grupo de la
    // pantalla. Lo que dice el servidor (ya no estás en el grupo) sí se muestra.
    if(!vigente()||d.filas.length&&String(e&&e.code||'')!=='P0001')return;
    d.filas=[];d.cal=null;d.error=true;
  }finally{d.consultando=false;}
  if(!vigente())return;
  d.cargando=false;
  pintarActividadGrupo(d);
  const reserva=document.querySelector('#modal.open [data-detalle-reserva]');
  if(reserva&&!d.cal?.some(it=>it.tipo==='reserva'&&it.id===reserva.dataset.detalleReserva))closeModal();
  const prueba=document.querySelector('#modal.open [data-detalle-prueba]');
  if(prueba){
    const evento=eventosGrupo(d.cal).find(e=>e.clave===prueba.dataset.detallePrueba);
    if(!evento)closeModal();
    else if(prueba.dataset.personas!==JSON.stringify(evento.personas))abrirPruebaGrupo(d.id,evento.clave);
  }
  if(document.querySelector('#modal.open .grupo-ficha')&&d.firmaInfo!==JSON.stringify(d.filas)){
    if(d.error)closeModal();else pintarGrupo(d.id,d.filas);
  }
}
function pintarActividadGrupo(d){
  const caja=document.getElementById('amigos-body');if(!caja)return;
  const g=amigosGruposCache?.find(x=>x.id===d.id);
  const cabecera=d.resumen||g;
  const pendientes=d.filas.filter(f=>f.estado==='invitado').length;
  const id=esc(d.id);
  const acceso=(accion,texto)=>`<button type="button" class="amigos-link" data-amigos="${accion}" data-id="${id}">${texto}</button>`;
  const nombre=esc(g?.nombre||'Grupo');
  const solo=cabecera?.miembros===1;
  const nuevas=(d.nov||[]).filter(e=>esNovedadNueva(d,e)&&novedadVigente(e)).length;
  let actividad;
  if(!amigosCalendarioDisponible)actividad='<p>El calendario del grupo aún no está disponible.</p>';
  else if(d.cal===null)actividad=`<p>No se pudo actualizar el calendario.</p>${acceso('grupo','Reintentar')}`;
  else if(d.cal?.length)actividad=calendarioGrupoHTML(d.id,d.cal);
  else if(pendientes&&solo)actividad='<p>Por ahora solo estás tú. Cuando tus amigos se unan, verán aquí las salas y las pruebas que compartan.</p>';
  else actividad=`<p>Aún no hay pruebas compartidas ni salas anotadas para los próximos ${DIAS_CALENDARIO_GRUPO} días.</p>`;
  // Maqueta #1428: título grande y, a la derecha, un botón que dice «Ajustes»
  // (con las caras del grupo) para que se entienda que ahí están los
  // integrantes y las invitaciones. HIG: Navigation bars, botón con texto.
  // En la app, mientras llega el grupo se ve su forma: la tarjeta de ahora (o
  // del cierre), el destacado y tres filas de actividad. HIG: Loading.
  const espera=!d.cargando?'':typeof enAppNativa==='function'&&enAppNativa()
    ?esqueletoHTML('Cargando grupo','<span class="esq esq-bloque grupo-esq-ahora"></span><span class="esq esq-bloque grupo-esq-destacado"></span>'+
      [1,2,3].map(()=>'<div class="esq-fila"><span class="esq esq-circulo"></span><span class="esq esq-barra"></span></div>').join(''),'grupo-esqueleto')
    :'<p role="status">Cargando grupo…</p>';
  const contenido=`<section class="grupo-actividad"><header class="grupo-barra">
    <button type="button" class="amigos-volver grupo-atras" data-amigos="grupo-volver" aria-label="Volver a Amigos"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg>Amigos</button></header>
    <div class="grupo-encabezado">
      <div class="grupo-rotulo"><h1 id="grupo-actividad-titulo" tabindex="-1">${nombre}</h1>
      ${cabecera&&!d.error?`<p id="grupo-participantes">${esc(lineaGrupo(cabecera))}${pendientes&&!d.cargando?` · ${pendientes===1?'1 invitación':pendientes+' invitaciones'}`:''}</p>`:''}</div>
      <button type="button" class="grupo-ajustes" data-amigos="grupo-info" data-id="${id}" ${d.cargando||d.error?'disabled':''} aria-label="Ajustes de ${nombre}: integrantes e invitaciones">
        ${avatarGrupoHTML(cabecera?.nombres)}<span>Ajustes</span></button>
    </div>
    ${d.cargando?espera:d.error?`<p role="status">No se pudo cargar el grupo.</p>${acceso('grupo','Reintentar')}`:`
    ${solo?`<section class="amigos-vacio grupo-solo"><h2>${pendientes?'Falta que se unan':'Invita a tu grupo'}</h2><p>${pendientes?(pendientes===1?'Tu invitación sigue pendiente.':'Tus invitaciones siguen pendientes.')+' También puedes mandar un enlace.':'Manda el enlace y se unen con un toque.'}</p>
      <button type="button" class="btn-primary" data-amigos="grupo-enlace" data-id="${id}">Invitar con enlace</button></section>`:sinClasesAmigos()?cierreGrupoHTML(d):ahoraGrupoHTML(d)}
    ${proximoDestacadoHTML(d)}
    ${sinClasesAmigos()?'':franjaGrupoHTML(d)}
    <div class="grupo-actividad-titulo grupo-seccion-titulo"><h2>${d.nov?'Novedades':'Lo que viene'}${d.nov&&nuevas?` <span class="grupo-nuevas">${nuevas===1?'1 nueva':nuevas+' nuevas'}</span>`:''}</h2>${amigosCalendarioDisponible?acceso('reserva-nueva','Anotar sala'):''}</div>
    ${d.nov?novedadesGrupoHTML(d):actividad}`}</section>`;
  if(d.html!==contenido||!caja.querySelector('.grupo-actividad')){
    const activo=document.activeElement;
    const previo=activo&&caja.contains?.(activo)?activo:null;
    d.html=contenido;caja.innerHTML=contenido;
    if(previo){
      const target=previo.dataset;
      const equivalente=[...caja.querySelectorAll('[data-amigos]')].find(b=>target.amigos&&b.dataset.amigos===target.amigos&&b.dataset.prueba===target.prueba&&b.dataset.reserva===target.reserva&&b.dataset.va===target.va);
      (equivalente||caja.querySelector('h1'))?.focus({preventScroll:true});
    }
  }
}
function pintarGrupo(id,filas,seccion){
  const g=(amigosGruposCache||[]).find(x=>x.id===id)||{nombre:'Grupo'};
  if(amigosGrupoDetalle?.id===id)amigosGrupoDetalle.firmaInfo=JSON.stringify(filas);
  const ahora=new Date();
  const miembros=filas.filter(f=>f.estado==='miembro');
  const pendientes=filas.filter(f=>f.estado==='invitado');
  const horarios=miembros.filter(f=>!f.yo&&f.ramos).map(f=>({f,ramos:normalizarRamosAmigo(f.ramos)}));
  const mioConHorario=S.ramos.some(r=>copiarHorario(r.horario).length);
  const agendas=[...(mioConHorario?[S.ramos]:[]),...horarios.map(h=>h.ramos)].filter(ramos=>ramos.some(r=>copiarHorario(r.horario).length));
  const terminadas=sinClasesAmigos();
  const horariosSuficientes=agendas.length>=2;
  const semana=horariosSuficientes?semanaLibresGrupo(agendas):[];
  const nombres=miembros.filter(f=>!f.yo).map(f=>(f.nombre||f.username).split(' ')[0]);
  const hayInvitables=(amigosListaCache||[]).some(a=>a.estado==='amigos'&&!filas.some(f=>f.username===a.username));
  const filaHTML=f=>{
    const ramos=f.ramos?normalizarRamosAmigo(f.ramos):null,est=ramos&&!terminadas?estadoAhoraAmigo(ramos,ahora):null;
    const linea=f.yo?'@'+f.username:f.estado==='invitado'||terminadas?arrobaAmigo(f):est?textoEstadoAmigo(est):'Horario no disponible';
    const t=turnoFilaHTML(f.yo||f.estado!=='miembro'||terminadas?null:turnoConmigo(ramos));
    const contenido=`<span class="amigo-avatar${est?anilloAmigo(est):''}" aria-hidden="true">${inicialAmigo(f)}</span>
      <span class="amigo-texto"><b>${f.yo?'Tú':esc(nombreAmigo(f))}</b>${linea?`<small>${esc(linea)}</small>`:''}${t.linea}</span>
      ${t.chip}${f.creador?'<span class="amigo-chip">Admin</span>':''}`;
    return f.yo?`<li class="amigo-solicitud">${contenido}</li>`
      :`<li><button type="button" class="amigo-fila" data-amigos="grupo-miembro" data-id="${esc(id)}" data-user="${esc(f.username)}">${contenido}${FLECHA_GRUPO}</button></li>`;
  };
  document.getElementById('modal-content').innerHTML=`
    <div class="grupo-ficha">
    <div class="grupo-cabecera">
      <p class="grupo-ajustes-rotulo">Ajustes del grupo</p>
      ${avatarGrupoHTML(nombres,true)}
      <h2 class="modal-title grupo-titulo">${esc(g.nombre)}</h2>
      <p class="amigo-sub">${esc(personasTxt(miembros.length))}</p>
      <button type="button" class="grupo-nombre" data-amigos="grupo-renombrar" data-id="${esc(id)}">
        Cambiar nombre
        <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg></button>
    </div>
    <section class="grupo-seccion">
    <h3 class="grupo-etiqueta">Integrantes</h3>
    <ul class="amigo-lista amigo-lista-personas grupo-celdas" role="list">
      <li><button type="button" class="amigo-fila amigos-fila-mas" data-amigos="grupo-enlace" data-id="${esc(id)}"><span class="amigo-avatar" aria-hidden="true">${ICONO_ENLACE}</span><span class="amigo-texto"><b>Invitar con enlace</b></span>${FLECHA_GRUPO}</button></li>
      ${hayInvitables?`<li><button type="button" class="amigo-fila amigos-fila-mas" data-amigos="grupo-invitar" data-id="${esc(id)}">
        <span class="amigo-avatar" aria-hidden="true">${ICONO_MAS}</span><span class="amigo-texto"><b>Invitar amigos</b></span>${FLECHA_GRUPO}</button></li>`:''}
      ${miembros.map(filaHTML).join('')}
    </ul>
    </section>
    ${pendientes.length?`<section class="grupo-seccion"><h3 class="grupo-etiqueta" id="grupo-invitaciones" tabindex="-1">Invitaciones pendientes</h3>
      <ul class="amigo-lista amigo-lista-personas grupo-celdas" role="list">${pendientes.map(filaHTML).join('')}</ul></section>`:''}
    ${terminadas?'':`<section class="grupo-seccion">
      <h3 class="grupo-etiqueta">Horarios libres en común</h3>
      ${!horariosSuficientes?'<p class="amigos-vacio-texto">Se necesitan al menos dos horarios para calcular las coincidencias.</p>'
        :semana.length?`<ul class="amigo-lista grupo-celdas grupo-horarios" role="list">${semana.map(d=>`<li>
          <span><b>${esc(d.nombre)}</b><small>Libres juntos los ${esc(String(d.personas))} que van ese día</small></span>
          <span class="amigo-horas">${d.ventanas.map(v=>`<span>${esc(v.inicio)}–${esc(v.fin)}</span>`).join('')}</span></li>`).join('')}</ul>`
        :'<p class="amigos-vacio-texto">Esta semana no hay ventanas libres en común.</p>'}
    </section>`}
    <button type="button" class="grupo-salir" data-amigos="grupo-salir" data-id="${esc(id)}">
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/></svg>Salir del grupo</button>
    </div>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button></div>`;
  openModal();
  if(seccion==='pendientes')document.getElementById('grupo-invitaciones')?.focus();
}
// Tocar a alguien del grupo: como en WhatsApp, un menú corto. Su ficha si es
// tu amigo; sacarlo si eres admin.
// Tocar a alguien del grupo abre su ficha de una (Lucas, 2026-11-22). Solo una
// invitación pendiente muestra el menú corto, para retirarla.
function abrirMiembroGrupo(id,username){
  const f=amigosGrupoDetalle&&amigosGrupoDetalle.id===id&&amigosGrupoDetalle.filas.find(x=>x.username===username);if(!f)return;
  const yo=amigosGrupoDetalle.filas.find(x=>x.yo),amistad=(amigosListaCache||[]).find(a=>a.username===username);
  if(f.estado==='miembro'){
    const ramosGrupo=f.ramos?normalizarRamosAmigo(f.ramos):null;
    if(amistad?.estado==='amigos')return abrirAmigo(amistad.id,{grupo:id,ramosGrupo});
    return pintarFichaPersona({id:null,username:f.username,nombre:f.nombre,apellido:f.apellido,universidad:S.tenant},ramosGrupo,{amigo:false,grupo:id,amistad});
  }
  const opciones=[
    amistad?.estado==='amigos'?`<button type="button" class="grupo-opcion" data-amigos="ver" data-id="${esc(amistad.id)}">Ver ficha de ${esc(f.nombre||'@'+f.username)}</button>`:'',
    amistad?.estado==='enviada'?'<p class="amigo-sub">Solicitud de amistad enviada</p>':'',
    amistad?.estado==='recibida'?`<button type="button" class="grupo-opcion" data-amigos="grupo-aceptar-amistad" data-id="${esc(amistad.id)}" data-user="${esc(username)}">Aceptar solicitud de amistad</button>`:'',
    !amistad?`<button type="button" class="grupo-opcion" data-amigos="grupo-agregar-amigo" data-user="${esc(username)}">Agregar a amigos</button>`:'',
    yo&&yo.creador?`<button type="button" class="grupo-opcion peligro" data-amigos="grupo-quitar" data-id="${esc(id)}" data-user="${esc(username)}">${f.estado==='invitado'?'Retirar invitación':'Sacar del grupo'}</button>`:''
  ].filter(Boolean);
  document.getElementById('modal-content').innerHTML=`
    <div class="amigo-cabecera"><span class="amigo-avatar grande" aria-hidden="true">${inicialAmigo(f)}</span>
      <div><h2 class="modal-title grupo-titulo">${esc(nombreAmigo(f))}</h2>${f.nombre?`<p class="amigo-sub">@${esc(f.username)}</p>`:''}</div></div>
    <div class="grupo-opciones">${opciones.join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Volver</button></div>`;
  openModal();
}
async function volverAInfoTrasEdicion(id,form){
  const visita=amigosGrupoDetalle;
  if(visita?.id!==id)return;
  await refrescarAmigos();
  if(amigosGrupoDetalle!==visita||!form.isConnected||!document.getElementById('modal').classList.contains('open'))return;
  if(visita.error)closeModal();else pintarGrupo(id,visita.filas);
}
function abrirInvitarGrupo(id){
  const fuera=amigosGrupoDetalle&&amigosGrupoDetalle.id===id?amigosGrupoDetalle.filas.map(f=>f.username):[];
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title grupo-titulo">Invitar amigos</h2>
    <form id="amigos-invitar-form" class="amigos-grupo-form" novalidate>${elegirAmigosHTML(fuera)}</form>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-amigos="grupo-info" data-id="${esc(id)}">Volver</button>
      <button type="submit" form="amigos-invitar-form" class="btn-confirm" id="amigos-invitar-ok" disabled>Enviar</button></div>`;
  openModal();
  const ok=document.getElementById('amigos-invitar-ok'),form=document.getElementById('amigos-invitar-form');
  enlazarElegirAmigos(form,m=>{ok.disabled=!m.length||form.hasAttribute('aria-busy');});
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    const usernames=[...form.querySelectorAll('input[name=u]:checked')].map(i=>i.value);
    if(ok.disabled||!usernames.length)return;
    ok.disabled=true;ok.textContent='Enviando…';form.setAttribute('aria-busy','true');
    const v=amigosVersion;
    let enviadas=0;
    try{
      for(const u of usernames){
        if(v!==amigosVersion)return;
        await rpcAmigos('invitar_a_grupo',{p_grupo:id,p_username:u});
        enviadas++;
      }
      if(v===amigosVersion)showToast(enviadas===1?'Invitación enviada':'Invitaciones enviadas');
    }catch(e){
      if(v===amigosVersion)showToast(enviadas?`Se enviaron ${enviadas} de ${usernames.length} invitaciones. Puedes volver a invitar a quienes faltan.`:mensajeErrorAmigos(e),true);
    }finally{
      if(enviadas&&v===amigosVersion)await volverAInfoTrasEdicion(id,form);
      form.removeAttribute('aria-busy');ok.textContent='Enviar';ok.disabled=!form.querySelector('input[name=u]:checked');
    }
  });
}
function abrirRenombrarGrupo(id){
  const g=(amigosGruposCache||[]).find(x=>x.id===id)||{nombre:''};
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title grupo-titulo">Cambiar nombre</h2>
    <form id="amigos-renombrar-form" novalidate><label class="grupo-etiqueta" for="amigos-renombrar">Nombre del grupo</label>
    <input id="amigos-renombrar" class="amigos-grupo-nombre" type="text" maxlength="${GRUPO_NOMBRE_MAX}" autocomplete="off" value="${esc(g.nombre)}" required></form>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-amigos="grupo-info" data-id="${esc(id)}">Volver</button>
      <button type="submit" form="amigos-renombrar-form" class="btn-confirm" id="amigos-renombrar-ok">Guardar</button></div>`;
  openModal();
  const form=document.getElementById('amigos-renombrar-form'),nombre=document.getElementById('amigos-renombrar'),ok=document.getElementById('amigos-renombrar-ok');
  const actualizar=()=>{ok.disabled=!nombre.value.trim()||nombre.value.trim()===g.nombre||form.hasAttribute('aria-busy');};
  nombre.addEventListener('input',actualizar);
  actualizar();
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    if(ok.disabled)return;
    ok.disabled=true;ok.textContent='Guardando…';form.setAttribute('aria-busy','true');
    const v=amigosVersion;
    try{
      const nuevoNombre=await rpcAmigos('renombrar_grupo',{p_grupo:id,p_nombre:nombre.value.trim()});
      if(v!==amigosVersion)return;
      if(typeof nuevoNombre==='string')g.nombre=nuevoNombre;
      showToast('Nombre actualizado');
      await volverAInfoTrasEdicion(id,form);
    }catch(e){if(v===amigosVersion)showToast(mensajeErrorAmigos(e),true);}
    finally{form.removeAttribute('aria-busy');ok.textContent='Guardar';actualizar();}
  });
}
async function accionGrupo(accion,{id,user,confirmado}={}){
  const g=(amigosGruposCache||[]).find(x=>x.id===id),nombre=g?g.nombre:'el grupo';
  try{
    if(accion==='grupo-aceptar'){
      if(!confirmado)return showConfirm(`¿Unirte a ${nombre}?`,amigosEstadoCache?.comparte_horario===false
        ?'Tu horario está oculto. Si activas «Compartir mi horario» en Perfil › Privacidad, quienes estén en el grupo podrán verlo. Tus notas quedan privadas.'
        :'Las personas del grupo podrán ver tu horario, incluso si aún no son tus amigos. Tus notas quedan privadas.',()=>accionGrupo(accion,{id,confirmado:true}),{label:'Unirme',danger:false});
      await rpcAmigos('responder_grupo',{p_grupo:id,p_aceptar:true});
      if(typeof vibrar==='function')vibrar('exito');
      await refrescarAmigos();abrirGrupo(id);return;
    }
    if(accion==='grupo-rechazar')await rpcAmigos('responder_grupo',{p_grupo:id,p_aceptar:false});
    else if(accion==='grupo-salir'){
      if(!confirmado)return showConfirm(`¿Salir de ${nombre}?`,'Perderás acceso al grupo y a los horarios compartidos allí. No le avisaremos a nadie.',()=>accionGrupo(accion,{id,confirmado:true}),{label:'Salir',danger:true,focusCancel:true});
      await rpcAmigos('salir_de_grupo',{p_grupo:id});volverDeGrupo();
    }else if(accion==='grupo-quitar'){
      if(!confirmado){
        const invitado=amigosGrupoDetalle?.filas.find(f=>f.username===user)?.estado==='invitado';
        return showConfirm(invitado?`¿Retirar la invitación de @${user}?`:`¿Sacar a @${user}?`,
          (invitado?'Si ya aceptó la invitación, también saldrá del grupo.':'Perderá acceso al grupo y a los horarios compartidos allí.')+' Los enlaces de invitación actuales vencerán.',
          ()=>accionGrupo(accion,{id,user,confirmado:true}),{label:invitado?'Retirar':'Sacar',danger:true,focusCancel:true});
      }
      await rpcAmigos('quitar_de_grupo',{p_grupo:id,p_username:user});
      await refrescarAmigos();abrirGrupo(id);return;
    }
  }catch(e){showToast(mensajeErrorAmigos(e),true);return;}
  await refrescarAmigos();
}

// ─── Acciones ───
async function accionAmigos(accion,{id,user,confirmado}={}){
  const a=id&&(amigosListaCache||[]).find(x=>x.id===id),nombre=a?nombreAmigo(a):'@'+user;
  try{
    if(accion==='aceptar'){await rpcAmigos('responder_amistad',{p_id:id,p_aceptar:true});if(typeof vibrar==='function')vibrar('exito');if(window.amistadNueva)return amistadNueva(id,nombre);showToast('Ahora son amigos');}
    else if(accion==='rechazar')await rpcAmigos('responder_amistad',{p_id:id,p_aceptar:false});
    else if(accion==='cancelar')await rpcAmigos('eliminar_amistad',{p_id:id});
    else if(accion==='pedir'){
      const r=await rpcAmigos('solicitar_amistad',{p_username:user});
      showToast(r==='amigos'?`Ahora son amigos con @${user}`:'Solicitud enviada');closeModal();
    }else if(accion==='eliminar'){
      if(!confirmado)return showConfirm(`¿Eliminar a ${nombre}?`,'Dejarán de ver sus horarios, salvo en los grupos que tengan en común. No le avisaremos.',()=>accionAmigos('eliminar',{id,confirmado:true}),{label:'Eliminar'});
      await rpcAmigos('eliminar_amistad',{p_id:id});closeModal();
    }else if(accion==='bloquear'){
      if(!confirmado)return showConfirm(`¿Bloquear a @${user}?`,'Dejarán de ser amigos y no podrán encontrarse ni volver a agregarse. No le avisaremos.',()=>accionAmigos('bloquear',{user,confirmado:true}),{label:'Bloquear'});
      await rpcAmigos('bloquear_usuario',{p_username:user});closeModal();showToast(`Bloqueaste a @${user}`);
    }else if(accion==='desbloquear'){await rpcAmigos('desbloquear_usuario',{p_username:user});abrirBloqueados();return;}
  }catch(e){showToast(mensajeErrorAmigos(e),true);return;}
  await refrescarAmigos();
}
async function cambiarCompartirHorario(valor){
  // Bloqueados mientras responde: dos toques seguidos podían llegar cruzados y
  // dejar el horario visible con el interruptor apagado.
  const sw=interruptoresAmigos('horario');
  sw.forEach(x=>{x.disabled=true;x.checked=!!valor;});
  try{
    await rpcAmigos('amigos_compartir_horario',{p_comparte:!!valor});
    amigosEstadoCache={...(amigosEstadoCache||{}),comparte_horario:!!valor};
  }catch(e){
    showToast(mensajeErrorAmigos(e),true);
    sw.forEach(x=>{x.checked=!valor;});
  }finally{sw.forEach(x=>{x.disabled=false;});}
}
async function cambiarVisibilidadAmigos(clave,valor){
  const sw=interruptoresAmigos(clave),v=amigosVersion;
  sw.forEach(x=>{x.disabled=true;x.checked=!!valor;});
  try{
    const r=await rpcAmigos('amigos_visibilidad',{['p_'+clave]:!!valor});
    if(v===amigosVersion)amigosEstadoCache={...(amigosEstadoCache||{}),...r};
  }catch(e){
    if(v===amigosVersion){showToast(mensajeErrorAmigos(e),true);sw.forEach(x=>{x.checked=!valor;});}
  }finally{sw.forEach(x=>{x.disabled=false;});}
}
// Un solo oyente para la pestaña y sus hojas: se repintan sin re-enganchar.
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('click',ev=>{
    const b=ev.target&&ev.target.closest&&ev.target.closest('[data-amigos]');
    if(!b||!(b.closest('#amigos-body')||b.closest('#modal-content')||b.closest('#screen-amigos')))return;
    const acc=b.dataset.amigos,id=b.dataset.id,user=b.dataset.user;
    if(acc==='ver')volverAFichaAmigo(id,b.dataset.grupo);
    else if(acc==='reintentar'){amigosErrorCarga=false;refrescarAmigos();pintarAmigos();}
    else if(acc==='pestana')cambiarPestanaAmigos(b.dataset.pestana);
    else if(acc==='solicitudes')abrirSolicitudes();
    else if(acc==='solicitudes-volver')volverDeSolicitudes();
    else if(acc==='agregar')abrirAgregarAmigo();
    else if(acc==='buscar-pedir')pedirDesdeBusqueda(b,user);
    else if(acc==='invitar')invitarAmigos();
    else if(acc==='privacidad')abrirPrivacidadAmigos();
    else if(acc==='bloqueados')abrirBloqueados();
    else if(acc==='denunciar')abrirDenunciarAmigo(user);
    else if(acc==='grupo')abrirGrupo(id);
    else if(acc==='grupo-volver')volverDeGrupo();
    else if(acc==='grupo-compartir-notas')compartirNotasDesdeGrupo(b);
    else if(acc==='grupo-info'||acc==='grupo-pendientes'){
      const d=amigosGrupoDetalle;
      if(d?.id!==id||d.cargando)return;
      if(d.error)closeModal();else pintarGrupo(id,d.filas,acc==='grupo-pendientes'?'pendientes':null);
    }
    else if(acc==='grupo-dia'||acc==='grupo-anteriores'){
      const d=amigosGrupoDetalle;
      if(d?.id!==id)return;
      if(acc==='grupo-dia')d.franjaFecha=b.dataset.fecha;else d.verAnteriores=true;
      pintarActividadGrupo(d);
      if(acc==='grupo-dia')document.querySelector(`#amigos-body [data-amigos="grupo-dia"][data-fecha="${CSS.escape(b.dataset.fecha)}"]`)?.focus?.({preventScroll:true});
    }
    else if(acc==='reserva-voy'){
      const d=amigosGrupoDetalle;
      if(d?.id!==id)return;
      marcarVoy(d,b.dataset.reserva,b.dataset.va==='true');
    }
    else if(acc==='grupo-reserva')abrirReservaGrupo(id,b.dataset.reserva);
    else if(acc==='grupo-prueba')abrirPruebaGrupo(id,b.dataset.prueba);
    else if(acc==='grupo-nuevo')abrirGrupoNuevo();
    else if(acc==='grupo-con')abrirGrupoNuevo(user);
    else if(acc==='reserva-nueva')abrirReservaNueva(id,{fecha:b.dataset.fecha,inicio:b.dataset.inicio,fin:b.dataset.fin});
    else if(acc==='grupo-estudiar')estudiarJuntos(id,b.dataset.prueba);
    else if(acc==='grupo-ponerla')abrirPonerFecha(id,b.dataset.evento);
    else if(acc==='avisos-si'||acc==='avisos-no'){
      try{localStorage.setItem(CLAVE_AVISOS_PREGUNTA,acc==='avisos-si'?'si':'no');}catch(e){}
      (acc==='avisos-si'?activarAvisosAmigos():Promise.resolve()).then(listo=>{
        // Si falló la conexión, la tarjeta se queda para volver a intentarlo.
        if(listo===false)try{localStorage.removeItem(CLAVE_AVISOS_PREGUNTA);}catch(e){}
        pintarAmigos();
      });
    }
    else if(acc==='reserva-borrar'){
      const d=amigosGrupoDetalle;
      if(!d||d.id!==b.dataset.grupo)return;
      showConfirm('¿Borrar esta reserva del calendario?','Solo la quita del grupo. Si reservaste en tu universidad, cancélala allá.',async()=>{
        if(d!==amigosGrupoDetalle)return;
        try{await rpcAmigos('borrar_reserva_grupo',{p_id:id});if(d===amigosGrupoDetalle)abrirGrupo(d.id);}
        catch(e){if(d===amigosGrupoDetalle)showToast(mensajeErrorAmigos(e),true);}
      },{label:'Borrar',focusCancel:true});
    }
    else if(acc==='menu-amigo')abrirMenuAmigo(id,b.dataset.grupo);
    else if(acc==='semana')abrirSemanaAmigo(id,b.dataset.grupo);
    else if(acc==='grupo-enlace')prepararEnlaceGrupo(id,b);
    else if(acc==='grupo-invitar')abrirInvitarGrupo(id);
    else if(acc==='grupo-renombrar')abrirRenombrarGrupo(id);
    else if(acc==='grupo-miembro')abrirMiembroGrupo(id,user);
    else if(acc==='grupo-aceptar-amistad'){
      const d=amigosGrupoDetalle;
      if(!d||b.disabled)return;
      b.disabled=true;
      accionAmigos('aceptar',{id}).then(()=>{
        if(d===amigosGrupoDetalle&&b.isConnected&&document.getElementById('modal').classList.contains('open'))abrirMiembroGrupo(d.id,user);
      });
    }
    else if(acc==='grupo-agregar-amigo')accionAmigos('pedir',{user});
    else if(!b.disabled){
      // Un segundo toque mientras responde el servidor mostraba un error.
      b.disabled=true;
      (acc.startsWith('grupo-')?accionGrupo:accionAmigos)(acc,{id,user}).finally(()=>{b.disabled=false;});
    }
  });
  document.addEventListener('input',ev=>{
    if(ev.target&&ev.target.matches?.('#amigos-body [data-filtro-amigos]'))filtrarListaAmigos(ev.target);
  });
  // Pestañas con flechas, como un control segmentado (WAI-ARIA Tabs).
  document.addEventListener('keydown',ev=>{
    const t=ev.target;if(!t||!t.matches?.('#amigos-body .amigos-pestana')||!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;
    ev.preventDefault();cambiarPestanaAmigos(t.dataset.pestana==='grupos'?'amigos':'grupos');
  });
  document.addEventListener('change',ev=>{
    if(ev.target?.dataset?.compartir==='horario')cambiarCompartirHorario(ev.target.checked);
    else if(ev.target?.dataset?.compartir==='notas')cambiarCompartirNotas(ev.target.checked);
    else if(ev.target?.dataset?.compartir==='pruebas')cambiarCompartirPruebas(ev.target.checked);
    else if(['busqueda','apellido'].includes(ev.target?.dataset?.compartir))cambiarVisibilidadAmigos(ev.target.dataset.compartir,ev.target.checked);
    else if(ev.target&&ev.target.id==='amigos-avisos'){
      const sw=ev.target;
      if(sw.checked)activarAvisosAmigos().then(ok=>{if(!ok)sw.checked=false;});else apagarAvisosAmigos().then(ok=>{if(!ok)sw.checked=true;});
    }
  });
}
