// ─── RAMOS EN ESPERA: AVISO CUANDO SE LIBERA UN CUPO (Lucas, 2026-12-30) ────
// La persona sigue una sección UC que quería y estaba sin cupos («Avísame si se
// libera», o sola al marcar «Se llenó»). Inicio le dice si una lectura de
// BuscaCursos POSTERIOR la muestra con cupos libres. Las lecturas llegan cuando
// alguien carga la oferta o la persona pega resultados, no en vivo: siempre se
// dice de cuándo es el dato y que lo confirme.
// Dato: campo nuevo y opcional S.ramosEspera=[{id,periodo,sigla,nombre,seccion,
// nrc,desde}] (copiarRamosEspera). `desde`: hasta cuándo sabemos que estaba
// llena. El id sale del período y el NRC, así dos dispositivos no la repiten.
// En la web va en hojas.js; acá todo viene en la app.
const ESPERA_MAX=10;
let _esperaIntento=0;
const _esperaAvisadas=new Set();
function esperaDisponible(){return !esCuentaProfesor()&&PROXIMO_UNIVERSIDADES.has(S.tenant);}
function esperaTodas(){return Array.isArray(S.ramosEspera)?S.ramosEspera:[];}
// Las del semestre que se arma. Una ya inscrita no se espera más.
function esperaLista(){
  if(!esperaDisponible()||!esperaTodas().length)return [];
  const periodo=proximoPeriodo(),mias=new Set(proximoGuardados().filter(g=>g.periodo===periodo)
    .flatMap(g=>g.ramos.filter(r=>(g.inscritos||[]).includes(r.sigla)).map(r=>Number(r.nrc))));
  return esperaTodas().filter(x=>x.periodo===periodo&&!mias.has(x.nrc));
}
function esperaSigue(nrc){return esperaLista().some(x=>x.nrc===Number(nrc));}
function esperaFila(x){return (_proximo.secciones.get(x.periodo+'|'+x.sigla)||[]).find(f=>Number(f.nrc)===x.nrc)||null;}
// Qué se sabe hoy: {libre,libres,hora,noEsta}. `libre` solo con una lectura más
// nueva que la que la mostró llena.
function esperaEstado(x){
  const f=esperaFila(x),filas=_proximo.secciones.get(x.periodo+'|'+x.sigla)||[],hora=Date.parse(f&&f.vista_por_ultima_vez)||0,libres=f?armadorCupos(f).libres:null;
  return {libre:libres>0&&hora>Date.parse(x.desde),libres,hora,noEsta:!f&&filas.length>0};
}
// `ahora`: la persona vio recién que está llena. Si no, manda la lectura.
function esperaPoner(sigla,nrc,seccion,ahora=false){
  const n=Number(nrc),periodo=proximoPeriodo();
  if(!esperaDisponible()||!n||!periodo||esperaTodas().some(x=>x.periodo===periodo&&x.nrc===n))return false;
  // Las de semestres pasados ya no sirven.
  const quedan=esperaTodas().filter(x=>x.periodo===periodo);
  if(quedan.length>=ESPERA_MAX){if(!ahora)showToast(`Puedes seguir hasta ${ESPERA_MAX} secciones. Deja de seguir una para agregar otra.`);return false;}
  const filas=_proximo.secciones.get(periodo+'|'+sigla)||[],fila=filas.find(f=>Number(f.nrc)===n);
  if(!ahora&&!fila)return false;
  const t=ahora?Date.now():Date.parse(fila.vista_por_ultima_vez)||Date.now();
  const nombre=_proximo.ramos.find(r=>r.sigla===sigla)?.nombre||fila?.nombre||'';
  S.ramosEspera=copiarRamosEspera([...quedan,{id:`${periodo}-${n}`,periodo,sigla,nombre,seccion:Number(seccion),nrc:n,desde:new Date(t).toISOString()}]);
  _esperaAvisadas.delete(n);
  save();
  if(typeof track==='function')track('espera_seguir',{total:S.ramosEspera.length,llena:ahora});
  return true;
}
function esperaQuitar(nrcs){
  const fuera=new Set([].concat(nrcs).map(Number)),periodo=proximoPeriodo(),quedan=esperaTodas().filter(x=>x.periodo!==periodo||!fuera.has(x.nrc));
  if(quedan.length===esperaTodas().length)return;
  S.ramosEspera=quedan;
  save();
}
// Junto a «Se llenó», en una sección sin cupos o que ya se sigue.
function esperaBotonHTML(sigla,s){
  if(!esperaDisponible()||!s.nrc||s.noEsta)return '';
  const si=esperaSigue(s.nrc);
  if(!si&&s.cupos!==0)return '';
  return `<button type="button" class="px-enlace px-fijar" data-esp="${Number(s.nrc)}" data-sigla="${esc(sigla)}" data-seccion="${esc(s.seccion)}" aria-pressed="${si}" aria-label="${esc(`${si?'Dejar de seguir':'Avísame si se libera'} la sección ${s.seccion} de ${sigla}`)}">${si?'En espera · dejar de seguir':'Avísame si se libera'}</button>`;
}
function esperaItemHTML(x){
  const e=esperaEstado(x),bc=proximoBuscaCursosURL(x.sigla,x.periodo);
  const cuando=e.hora?proximoCuando(e.hora):'';
  const texto=e.libre?`${e.libres===1?'1 cupo libre':e.libres+' cupos libres'} ${cuando}, según BuscaCursos. Confírmalo antes de inscribir.`
    :e.noEsta?'Ya no está en BuscaCursos.'
    :e.libres>0||!e.hora?`Llena ${proximoCuando(Date.parse(x.desde))}. Todavía no tenemos una lectura más nueva.`
    :`Sin cupos ${cuando}.`;
  return `<li class="tomas-item espera-item${e.libre?' espera-libre':''}"><p class="espera-nombre">${e.libre?'Se liberó ':''}${esc(x.nombre||x.sigla)}</p>
    <p class="espera-texto px-num">${x.nombre?esc(x.sigla)+' · ':''}Secc. ${esc(x.seccion)}. ${esc(texto)}</p>
    <div class="espera-acciones">${e.libre?proximoNrcBoton(x.nrc,x.sigla,x.seccion):''}${bc&&!e.noEsta?`<a class="px-enlace" href="${esc(bc)}" target="_blank" rel="noopener" aria-label="Ver ${esc(x.sigla)} en BuscaCursos">Ver en BuscaCursos</a>`:''}<button type="button" class="px-enlace" data-esp="${x.nrc}" data-sigla="${esc(x.sigla)}" aria-label="Dejar de seguir ${esc(x.sigla)}, sección ${esc(x.seccion)}">Dejar de seguir</button></div></li>`;
}
// Repinta sin perder el control enfocado, si después sigue existiendo.
function esperaPintarCaja(caja,html){
  const a=document.activeElement,clave=a&&a!==caja&&caja.contains?.(a)?a.dataset?.esp:null;
  caja.innerHTML=html;
  if(clave)caja.querySelector(`[data-esp="${clave}"]`)?.focus({preventScroll:true});
}
function pintarEsperaInicio(){
  let caja=document.getElementById('home-espera');
  const lista=esperaLista();
  if(!lista.length){if(caja){caja.hidden=true;caja.innerHTML='';}return false;}
  if(!caja){
    const ancla=document.getElementById('home-tomas')||document.getElementById('home-insights');
    if(!ancla||typeof ancla.insertAdjacentHTML!=='function')return false;
    ancla.insertAdjacentHTML(ancla.id==='home-tomas'?'beforebegin':'afterend','<section id="home-espera" class="home-tomas home-espera" aria-labelledby="espera-titulo" hidden></section>');
    caja=document.getElementById('home-espera');
    if(!caja)return false;
  }
  const orden=lista.map(x=>[x,esperaEstado(x).libre]).sort((a,b)=>b[1]-a[1]).map(([x])=>x);
  esperaPintarCaja(caja,`<h2 class="tomas-titulo" id="espera-titulo">Ramos en espera</h2>
    <div class="tomas-tarjeta"><ul class="espera-lista">${orden.map(esperaItemHTML).join('')}</ul>
    <p class="tomas-nota">Revisamos los cupos cuando nos llega una lectura de BuscaCursos. No es en vivo.</p></div>`);
  caja.hidden=false;
  esperaRevisar();
  return true;
}
// Pide las secciones de lo que se espera, con las mismas reglas del armador:
// nada que se trajo hace menos de cinco minutos y un intento por minuto.
function esperaRevisar(){
  const lista=esperaLista();
  if(!lista.length)return;
  const dueno=proximoDueno();
  if(_proximo.dueno!==dueno)_proximo=proximoEstadoInicial(dueno);
  const plan=_proximo,periodo=proximoPeriodo(),siglas=[...new Set(lista.map(x=>x.sigla))].filter(s=>!proximoSeccionesFrescas(plan,periodo,s));
  if(!siglas.length){esperaAvisar();return;}
  if(!proximoCliente()||Date.now()-_esperaIntento<60e3)return;
  _esperaIntento=Date.now();
  proximoCargarSecciones(plan,periodo,siglas).then(()=>{
    if(plan!==_proximo||plan.dueno!==proximoDueno())return;
    esperaAvisar();
    pintarEsperaInicio();
  });
}
// Una vez por sección y lectura, en la pantalla en que esté. Una marca de «Se
// llenó» más vieja que la lectura deja de valer, como al pegar los cupos.
function esperaAvisar(){
  const libres=esperaLista().filter(x=>esperaEstado(x).libre),nuevas=libres.filter(x=>!_esperaAvisadas.has(x.nrc));
  if(!nuevas.length)return;
  let marcas=false;
  for(const x of nuevas){_esperaAvisadas.add(x.nrc);marcas=_proximo.llenas.delete(x.nrc)||marcas;}
  if(marcas)proximoLocalGuardar(_proximo);
  if(typeof track==='function')track('espera_liberada',{total:nuevas.length});
  showToast(`${nuevas.length>1?'Se liberaron cupos en':'Se liberó un cupo en'} ${proximoLista(new Set(nuevas.map(x=>x.sigla)))}. Míralo en Inicio`);
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest?e.target.closest('[data-esp]'):null;
    if(!b)return;
    const nrc=Number(b.dataset.esp),enInicio=!!b.closest('#home-espera');
    if(esperaSigue(nrc)){esperaQuitar(nrc);showToast(`Dejaste de seguir ${b.dataset.sigla}`);}
    else if(esperaPoner(b.dataset.sigla,nrc,b.dataset.seccion))showToast('Si se libera, te avisamos en Inicio al abrir GradeHub');
    pintarEsperaInicio();
    if(!enInicio){proximoRepintarPlanes();document.querySelector(`[data-esp="${nrc}"]:not(#home-espera *)`)?.focus({preventScroll:true});return;}
    // La fila se fue: el foco sigue en la siguiente o, sin ninguna, en el título de Inicio.
    const otra=document.querySelector('#home-espera [data-esp]')||document.getElementById('home-greeting');
    if(otra){if(otra.id==='home-greeting')otra.tabIndex=-1;otra.focus({preventScroll:true});}
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&typeof S!=='undefined'&&S)esperaRevisar();});
}
