// ─── COMPARTIR UN RAMO CON UN ENLACE (2026-12-23) ───────────────────────────
// gradehub.cl/?curso=… va al WhatsApp del ramo: quien lo abre lo agrega con su
// programa o sus ponderaciones. Todo viaja en el enlace: no hay tabla ni RPC.
//
// Qué lleva: universidad, nombre, sigla, semestre, la sección (solo si el ramo
// no es coordinado) y las ponderaciones. Nunca notas, fechas, horario, colores
// ni quién lo manda.
//
// El programa oficial NO viaja: si lo hay, el enlace solo nombra el ramo y cada
// app lo carga por su camino de siempre, con los topes que lo protegen. Tampoco
// viajan ponderaciones con reglas que el enlace no sabe llevar (grupos con
// mínimo, descartes, décimas): sin la regla, la nota necesaria saldría más baja
// que la real. Ahí se comparte el ramo solo, y se dice.
//
// Lo recibido entra como una sugerencia aceptada (pauta-sugerida.js): la ficha
// dice de dónde salió, no cuenta como voto propio en el consenso y, si aparece
// el programa, se ofrece. Nunca pisa un ramo que ya tiene evaluaciones.
const CLAVE_RAMO_COMPARTIDO='gradehub_ramo_compartido',CURSO_MAX=6000;
const textoABase64Url=s=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const base64UrlATexto=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));

// ─── Mandar ───
// {est} con las ponderaciones que viajan, o {motivo} de por qué no viajan.
function ponderacionesParaCompartir(r){
  const cats=catsDePauta(r?.categorias);
  const programa=r&&programaDelRamo(r);
  if(programa&&!esProgramaDeOtroPeriodo(programa,periodoReporte(r)))
    return {motivo:'programa',editado:cats.length>0&&pautaEditada(r)};
  if(!cats.length)return {motivo:'vacio'};
  const vivas=cats.filter(c=>Number(c.peso)>0),ids=new Set(vivas.map(c=>c.id));
  // Una compuerta que no toca ninguna evaluación viva no cambia la nota.
  const gates=(r.gates||[]).filter(g=>!(g.catId||Array.isArray(g.catIds))||[g.catId,...(g.catIds||[])].some(id=>ids.has(id)));
  const minimos=gates.map(g=>g.catId);
  const reglas=gates.some(g=>g.type!=='min_grade_required'||g.exacto||Number.isInteger(g.decimales))||new Set(minimos).size!==minimos.length||
    cats.some(c=>c.dropLowest||c.puntosCasilla||c.pesosCasillas||c.optativa)||
    !!(r.aporta||r.promedioParcial||r.recuperativo||r.reemplazosOptativos?.length||r.reemplazoPropio||r.bonus?.length||r.bonusPropio?.length||
      r.eximicion||r.eximicionPropia||r.reglasAusenciaJustificada||r.reglasPropiasTexto?.length);
  if(reglas)return {motivo:'reglas'};
  const est=estructuraParaConsenso(estructuraDe({categorias:vivas,gates}));
  if(!estadoReporte(est).lista)return {motivo:'incompletas'};
  return opcionPautaSugerida({huella:huellaEstructura(est),respaldos:1,estructura:est},r)?{est}:{motivo:'reglas'};
}
function codigoCurso(r,est){
  const periodo=periodoReporte(r);
  return textoABase64Url(JSON.stringify([1,r.origen?.tenant||S.tenant,siglaReporteUC(r)||(typeof r.sigla==='string'?r.sigla.trim():''),r.nombre,periodo||'',
    ramoNoCoordinado(r)&&seccionReporte(r)||0,
    est?est.map(e=>[e.nombre,e.peso,e.slots||0,e.min||0,e.cap||0]):0]));
}
function linkCurso(r,est){return `${URL_AMIGOS}?curso=${codigoCurso(r,est)}`;}
function filasCompartidasHTML(est){
  return `<ul class="ramo-compartido-filas">${est.map(e=>`<li><span>${esc(e.nombre)}${e.slots>1?`<small>${e.slots} notas</small>`:''}${e.min?`<small>Mínimo ${esc(String(e.min).replace('.',','))}</small>`:''}</span><strong>${pesoTexto(e.peso)}%</strong></li>`).join('')}</ul>`;
}
function abrirCompartirRamo(){
  const r=(S.ramos||[]).find(x=>x.id===currentRamoId);if(!r)return;
  const {est,motivo,editado}=ponderacionesParaCompartir(r),seccion=ramoNoCoordinado(r)&&seccionReporte(r);
  const lleva=est?`Quien lo abra lo agrega a sus ramos con estas ponderaciones${seccion?`, de la sección ${seccion}`:''}:`
    :motivo==='programa'?`Quien lo abra lo agrega a sus ramos con el programa oficial${editado?'. Los cambios que le hiciste no viajan':''}.`
    :motivo==='reglas'?'Quien lo abra lo agrega a sus ramos, sin ponderaciones: las tuyas tienen reglas que el enlace todavía no puede llevar.'
    :`Quien lo abra lo agrega a sus ramos, sin ponderaciones: ${motivo==='vacio'?'este ramo no tiene evaluaciones.':'las tuyas todavía no suman 100%.'}`;
  document.getElementById('modal-content').innerHTML=`<div class="ramo-compartido">
    <h2 class="modal-title">Compartir ${esc(r.nombre)}</h2>
    <p>${lleva}</p>${est?filasCompartidasHTML(est):''}
    <p class="ramo-compartido-nota">No lleva tus notas, tu nombre ni tu horario.</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button type="button" class="btn-confirm" data-ramo="${esc(String(r.id))}" onclick="mandarRamoCompartido(this.dataset.ramo)">Compartir enlace</button></div></div>`;
  openModal();
}
// Un segundo toque con la hoja abierta hace fallar share y terminaba copiando.
let compartiendoRamo=false;
async function mandarRamoCompartido(ramoId){
  if(compartiendoRamo)return;
  const r=(S.ramos||[]).find(x=>x.id===ramoId);if(!r)return;
  const {est,motivo}=ponderacionesParaCompartir(r),link=linkCurso(r,est);
  const texto=`Agrega ${r.nombre} a GradeHub${est||motivo==='programa'?' con sus ponderaciones':''}:`;
  const contar=via=>track('ramo_compartido',{accion:'enviado',via,lleva:est?'ponderaciones':motivo});
  compartiendoRamo=true;
  try{
    try{if(typeof navigator.share==='function'){await navigator.share({text:texto,url:link});contar('hoja');closeModal();return;}}
    catch(e){if(e&&e.name==='AbortError')return;}
    try{await navigator.clipboard.writeText(`${texto} ${link}`);contar('copiar');closeModal();showToast('Enlace copiado. Pégalo en el grupo del ramo');}
    catch(e){showToast('No pudimos copiar el enlace. Intenta de nuevo.',true);}
  }finally{compartiendoRamo=false;}
}

// ─── Recibir ───
// Lo escribió otra persona y cualquiera puede armar un enlace: se valida campo
// por campo, igual que un reporte del consenso. null = no es un enlace nuestro.
function leerCurso(codigo){
  try{
    if(typeof codigo!=='string'||!codigo||codigo.length>CURSO_MAX||!/^[\w-]+$/.test(codigo))return null;
    const d=JSON.parse(base64UrlATexto(codigo));
    if(!Array.isArray(d)||d[0]!==1)return null;
    const [,tenant,siglaCruda,nombreCrudo,periodo,seccion,filas]=d;
    const nombre=typeof nombreCrudo==='string'?limpiarNombreAjeno(nombreCrudo):'';
    if(typeof tenant!=='string'||!Object.prototype.hasOwnProperty.call(TENANTS,tenant)||!nombre)return null;
    const sigla=typeof siglaCruda==='string'&&/^[A-Z0-9-]{2,16}$/i.test(siglaCruda)?siglaCruda.toUpperCase():null;
    let est=null;
    if(Array.isArray(filas)){
      if(filas.length>30||!filas.every(Array.isArray))return null;
      const estructura=filas.map(([n,peso,slots,min,cap])=>({nombre:n,peso,...(slots?{slots}:{}),...(min?{min}:{}),...(cap?{cap}:{})}));
      // Ponderaciones que no cuadran: se ofrece el ramo solo, nunca a medias.
      est=opcionPautaSugerida({huella:'enlace',respaldos:1,estructura},{origen:{tenant}})?.estructura||null;
    }
    return {tenant,sigla,nombre,periodo:/^\d{4}-[12v]$/.test(periodo||'')?periodo:null,seccion:seccionValida(seccion),est};
  }catch(e){return null;}
}
function guardarCursoPendiente(codigo){
  const d=leerCurso(codigo);if(!d)return false;
  try{
    const nuevo=cursoPendiente()?.codigo!==codigo;
    localStorage.setItem(CLAVE_RAMO_COMPARTIDO,JSON.stringify({codigo,fecha:Date.now()}));
    // Un enlace se cuenta una vez, no en cada recarga. Nunca qué ramo es.
    if(nuevo)track('ramo_compartido',{accion:'abierto',lleva:d.est?'ponderaciones':'solo'});
  }catch(e){}
  return true;
}
function cursoPendiente(){
  try{
    const p=JSON.parse(localStorage.getItem(CLAVE_RAMO_COMPARTIDO)||'null');if(!p)return null;
    const curso=Date.now()-p.fecha<=INVITACION_DIAS*864e5?leerCurso(p.codigo):null;
    if(!curso){localStorage.removeItem(CLAVE_RAMO_COMPARTIDO);return null;}
    return {codigo:p.codigo,nueva:p.nueva===true,curso};
  }catch(e){return null;}
}
// La cuenta se creó con el enlace esperando: al terminar el onboarding se anota
// con cuántos ramos parte, y después con cuántos queda.
function marcarCuentaNuevaCurso(ramos){
  const p=cursoPendiente();if(!p)return;
  try{localStorage.setItem(CLAVE_RAMO_COMPARTIDO,JSON.stringify({codigo:p.codigo,fecha:Date.now(),nueva:true}));}catch(e){}
  track('ramo_compartido',{accion:'cuenta_nueva',ramos,tres_o_mas:ramos>=3});
}
function olvidarCursoPendiente(){
  try{localStorage.removeItem(CLAVE_RAMO_COMPARTIDO);}catch(e){}
  try{
    const url=new URL(location.href);
    if(url.searchParams.has('curso')){url.searchParams.delete('curso');history.replaceState(history.state,'',url.pathname+url.search+url.hash);}
  }catch(e){}
}
(function capturarCursoDelLink(){
  try{
    if(typeof location==='undefined'||!location.search)return;
    const codigo=new URLSearchParams(location.search).get('curso');
    // Al tiro y no después: el acceso, que se pinta enseguida, nombra el ramo.
    if(codigo&&!guardarCursoPendiente(codigo))setTimeout(()=>showToast('El enlace del ramo está incompleto. Pide que te lo manden de nuevo.',true),600);
  }catch(e){}
})();
// En la app: /?curso= en el iPhone y /unirse?curso= en Android, que solo recibe
// esa ruta (linkAbrirAppAndroid, amigos-invitacion.js).
function recibirLinkCurso(url){
  let u;try{u=new URL(String(url||''));}catch(e){return false;}
  if(u.origin!=='https://gradehub.cl'||(u.pathname!=='/'&&u.pathname!=='/unirse')||!u.searchParams.has('curso'))return false;
  if(guardarCursoPendiente(u.searchParams.get('curso')))abrirCursoPendiente();
  else showToast('El enlace del ramo está incompleto. Pide que te lo manden de nuevo.',true);
  return true;
}
let _esperaCurso=null;
// Se llama al entrar y al terminar el onboarding. Espera a que no haya otra
// hoja abierta ni una pantalla de acceso: nunca interrumpe.
function abrirCursoPendiente(){
  clearTimeout(_esperaCurso);
  const p=cursoPendiente();
  if(!p||!currentUser)return;
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor()){olvidarCursoPendiente();return;}
  if(!S.onboardingDone||['auth','onboard','reset','app-error'].some(x=>document.getElementById('screen-'+x)?.classList.contains('active'))||
    document.getElementById('modal')?.classList.contains('open')||document.querySelector('.confirm-overlay.open')){
    const uid=currentUser.id;
    _esperaCurso=setTimeout(()=>{if(currentUser?.id===uid)abrirCursoPendiente();},1200);
    return;
  }
  olvidarCursoPendiente();
  pintarCursoRecibido(p);
}
// Lo que pasaría al agregarlo, con las mismas funciones que lo agregan.
// {caso:'otra-u'|'ya'|'antes'|'poner'|'agregar', ramo, usaEst}
function planCurso(curso){
  if(curso.tenant!==S.tenant)return {caso:'otra-u'};
  const mio=(S.ramos||[]).find(r=>normName(r.nombre)===normName(curso.nombre)||curso.sigla&&normName(r.sigla||'')===normName(curso.sigla));
  if(mio&&ramoDeOtroPeriodo(mio))return {caso:'antes',ramo:mio};
  const reales=S.ramos;
  // Sobre una copia: el ramo de prueba nunca llega a guardarse.
  S.ramos=reales.map(r=>r===mio?JSON.parse(JSON.stringify(r)):r);
  try{
    const r=mio?S.ramos[reales.indexOf(mio)]:crearRamoDesdeCatalogo(curso.nombre,curso.sigla);
    const usaEst=ponerCursoEnRamo(r,curso);
    return {caso:!mio?'agregar':usaEst?'poner':'ya',ramo:mio||r,usaEst,semestre:usaEst&&r.pautaSugerida.aceptada.periodoReportado||null};
  }finally{S.ramos=reales;}
}
function ponerCursoEnRamo(r,curso){
  if(!curso.est||(r.categorias||[]).length)return false;
  const ctx=contextoPautaSugerida(r),otro=curso.periodo&&curso.periodo!==ctx.periodo?curso.periodo:null;
  // Lo del TAV no dice nada del semestre (periodosAnterioresSugerencia).
  if(otro&&esVeranoSugerencia(otro)&&!esVeranoSugerencia(ctx.periodo))return false;
  // `tuya`: la persona lo eligió ahora, aunque antes dijera «Ahora no» a otras.
  return aceptarPautaSugeridaEnRamo(r,{huella:huellaEstructura(curso.est),respaldos:1,estructura:curso.est,tuya:'enlace',
    fuente:'compartida',...(otro?{periodoReportado:otro}:{})},ctx);
}
function pintarCursoRecibido(p){
  const {curso}=p,plan=planCurso(curso),nombre=esc(plan.ramo?.nombre||curso.nombre),u=t=>esc(TENANTS[t]?.conArticulo||'otra universidad');
  const cuenta=p.nueva===true,puede=plan.caso==='agregar'||plan.caso==='poner';
  const otroPeriodo=plan.semestre?` Son de ${esc(etiquetaDeCodigo(plan.semestre,S.tenant))}.`:'';
  const conPrograma=!plan.usaEst&&plan.ramo?.categorias?.length>0;
  const [titulo,detalle]=plan.caso==='otra-u'?[`${nombre} es de ${u(curso.tenant)}`,`Tu cuenta está en ${u(S.tenant)}, así que no lo agregamos a tus ramos.`]
    :plan.caso==='antes'?[`Ya tienes ${nombre}`,`Es de ${esc(etiquetaDeCodigo(periodoDeRamo(plan.ramo),S.tenant))}. Para tomarlo de nuevo, primero archiva ese semestre.`]
    :plan.caso==='ya'?[`Ya tienes ${nombre}`,plan.ramo.categorias?.length?'Tiene sus evaluaciones cargadas, así que no cambiamos nada.':'El enlace no trae ponderaciones que podamos agregar.']
    :[plan.caso==='poner'?`Ponderaciones para ${nombre}`:`Te compartieron ${nombre}`,
      plan.usaEst?`Estas ponderaciones vienen de quien te mandó el enlace${curso.seccion?` (sección ${curso.seccion})`:''}, no del programa oficial.${otroPeriodo} Compáralas con el programa de tu curso.`
      :conPrograma?(plan.ramo.consensoRespaldos?`Se agrega con las ponderaciones que reportaron ${Number(plan.ramo.consensoRespaldos)} estudiantes.`:'Se agrega con las ponderaciones del programa oficial.')
      :'Se agrega sin ponderaciones: las puedes poner después.'];
  document.getElementById('modal-content').innerHTML=`<div class="ramo-compartido" id="curso-recibido">
    <h2 class="modal-title" tabindex="-1">${titulo}</h2>
    <p>${detalle}</p>${plan.usaEst?filasCompartidasHTML(curso.est)+(examenQueFalta(curso.est,S.tenant)?`<p class="ramo-compartido-nota"><b>No trae el examen.</b> Si tu ramo tiene uno, lo agregas después en la ficha.</p>`:''):''}
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">${puede?'Ahora no':'Cerrar'}</button>
      ${puede?`<button type="button" class="btn-confirm" id="curso-ok">${plan.caso==='poner'?'Usar estas':'Agregar ramo'}</button>`
      :plan.ramo?'<button type="button" class="btn-confirm" id="curso-ver">Ver el ramo</button>':''}</div></div>`;
  openModal();
  track('ramo_compartido',{accion:'hoja',caso:plan.caso,cuenta_nueva:cuenta});
  document.getElementById('curso-ver')?.addEventListener('click',()=>{closeModal();openRamo(plan.ramo.id);});
  document.getElementById('curso-ok')?.addEventListener('click',()=>agregarCursoRecibido(curso,cuenta));
}
function agregarCursoRecibido(curso,cuentaNueva){
  // El estado pudo cambiar con la hoja abierta (llegó algo de otro dispositivo).
  const plan=planCurso(curso);
  if(plan.caso!=='agregar'&&plan.caso!=='poner'){closeModal();showToast('Tus ramos cambiaron. Abre el enlace de nuevo.',true);return;}
  const r=plan.caso==='poner'?plan.ramo:crearRamoDesdeCatalogo(curso.nombre,curso.sigla);
  const propias=ponerCursoEnRamo(r,curso),conPauta=(r.categorias||[]).length>0;
  save();
  track('ramo_compartido',{accion:'agregado',lleva:propias?'ponderaciones':conPauta?'catalogo':'solo',cuenta_nueva:cuentaNueva,ramos:S.ramos.length,tres_o_mas:S.ramos.length>=3});
  closeModal();renderHome();openRamo(r.id);
  showToast(plan.caso==='poner'?'Ponderaciones agregadas':conPauta?'Agregado con sus ponderaciones':'Ramo agregado');
}
