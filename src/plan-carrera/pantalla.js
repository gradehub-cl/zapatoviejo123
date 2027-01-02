// ─── PLAN DE LA CARRERA: PANTALLA ────────────────────────────────────────────
// «Planifica tu carrera», a pantalla completa: cuándo terminaría, la carrera en
// columnas (tablero.js), qué pasa si reprueba cada ramo y su ruta crítica. En
// computador el detalle va al lado; en el teléfono reemplaza la vista. El plan no se
// guarda: se arma cada vez con la malla, el historial y los ajustes, así que
// al archivar un semestre con un ramo reprobado ya sale rehecho.
//
// Los botones se conectan acá con un solo oyente sobre la hoja (data-pc), sin
// acciones globales: sirve igual en main y en ios.
//
// HIG: Sheets, Lists and tables, Steppers, Segmented controls, Disclosure.

// Mallas que juntan ramos de varias menciones: nadie los toma todos.
const PLAN_MALLAS_JUNTAS={fen:['IC']};
const ICONO_PC_MAS='<path d="M12 5v14M5 12h14"/>',ICONO_PC_MENOS='<path d="M5 12h14"/>',ICONO_PC_VER='<path d="m9 6 6 6-6 6"/>';
let _planCarrera=null;

function planCarreraInicial(){
  return {dueno:proximoDueno(),tenant:S.tenant,carrera:S.carrera,requisitos:new Map(),vistos:null,estado:'cargando',suponer:new Set(),ramo:null,si:null,buscar:null,pegar:null,ademas:new Set(),prueba:null,tableroX:null,ancho:false,abiertos:new Set(),plan:null,impacto:null,completa:null,ruta:null};
}
function planCarreraVigente(p){
  return p===_planCarrera&&p.dueno===proximoDueno()&&p.tenant===S.tenant&&p.carrera===S.carrera&&!!document.getElementById('pc-raiz');
}
function planFuentes(p){
  return {requisitos:p.requisitos,vistos:p.vistos,dificultad:r=>dificultadBreveDe(p.tenant,claveCalificarRamo(r))};
}

// ramo: la clave de uno de este semestre, para abrir directo en «si lo repruebas».
async function abrirPlanCarrera(ramo){
  if(esCuentaProfesor())return;
  const p=_planCarrera=planCarreraInicial();
  document.getElementById('modal-content').innerHTML='<div class="plc" id="pc-raiz"></div>';
  planPintar();openModal();
  if(document.documentElement.classList.contains('app-nativa')){armarBarraDeHoja(document.getElementById('modal-content'));planBarraApp(p);}
  const raiz=document.getElementById('pc-raiz'),hoja=raiz.closest('.modal-sheet');
  const alBajar=()=>{if(raiz.isConnected)planVerCabezas();else hoja.removeEventListener('scroll',alBajar);};
  hoja?.addEventListener('scroll',alBajar,{passive:true});
  raiz.addEventListener('click',planAlTocar);
  raiz.addEventListener('change',planAlCambiar);
  raiz.addEventListener('input',planAlEscribir);
  planConectarTablero(raiz);
  if(!S.carrera&&!planMallaPropia(S)){p.estado='sin-malla';planPintar();return;}
  await Promise.all([mallaDeCarrera(S.tenant,S.carrera)?true:cargarMallasUC(S.tenant),S.tenant==='uc'?cargarCursosUC():true]); // Ninguna rechaza: si fallan dan false.
  if(!planCarreraVigente(p))return;
  if(!planRamosDeMalla(S).length){p.estado='sin-malla';planPintar();return;}
  await planTraerRequisitos(p);
  if(!planCarreraVigente(p))return;
  if(typeof track==='function')track('plan_carrera_abierto',{semestres:p.plan&&p.plan.semestres,ramos:p.plan?p.plan.tareas.length:0});
  if(typeof ramo==='string'&&p.impacto&&p.impacto.some(x=>x.clave===ramo))PLAN_ACCIONES.si(ramo);
  else if(typeof ramo==='string'&&p.plan&&p.plan.pos&&p.plan.tareas.some(x=>x.clave===ramo))planMostrar(ramo);
  planTraerDificultad(p);
}
async function planTraerRequisitos(p){
  p.estado='cargando';planPintar();
  if(p.tenant==='uc'){
    const ok=await planLeerSiglas(p,planSiglasDelPlan(planE()));
    if(!planCarreraVigente(p))return;
    p.sinRequisitos=!ok;
  }
  p.estado='listo';planRehacer();
}
const planLeerSiglas=(p,siglas)=>Promise.all([proximoCargarRequisitos(p,siglas),planTraerVistos(p,siglas)]).then(([ok])=>ok);
// En qué semestres apareció cada ramo en BuscaCursos (supabase/ramos_uc_periodos.sql).
// Sin la función o sin red, no se dice nada: se supone que se dicta siempre.
async function planTraerVistos(p,siglas){
  const cliente=proximoCliente();if(!cliente||!siglas.length)return;
  try{
    const {data,error}=await proximoConEspera(cliente.rpc('ramos_uc_periodos',{p_siglas:siglas.slice(0,200)}));
    if(!error&&data&&typeof data==='object'&&data.leidos&&data.siglas)p.vistos=data;
  }catch(e){}
}
async function planTraerDificultad(p){
  if(!opinionesRamosDisponibles()||!p.plan)return;
  const claves=p.plan.tareas.filter(t=>!t.electivo).map(claveCalificarRamo);
  let llego=false;
  for(let i=0;i<claves.length;i+=30)await asegurarDificultadBreve(p.tenant,claves.slice(i,i+30),()=>{llego=true;});
  if(llego&&planCarreraVigente(p))planRehacer();
}

function planRehacer(){
  const p=_planCarrera,f=planFuentes(p);
  const e=planE();
  p.completa=planEntradaCompleta(e,f);
  p.plan=planArmar(e,f,p.suponer,true,p.completa);
  p.impacto=planSiRepruebas(e,f,p.completa);
  p.ruta=planCriticos(p.plan);
  if(!p.pegar)planPintar(); // Pegando su malla, no se le mueve el texto.
}

// ── Textos ──────────────────────────────────────────────────────────────────
function planCuantos(n,uno,muchos){return `${n} ${n===1?uno:muchos}`;}
const planSemestres=n=>planCuantos(n,'semestre','semestres');
// El atraso en corto. Si no lo sabemos todo, los dos extremos: nunca solo el mejor.
// «Sin atraso» a secas es una promesa: solo cuando consta (x.seguro).
function planAtrasoCorto(x){return x.max===0?(x.seguro?'Sin atraso':'Sin atraso a la vista'):x.atraso===x.max?`+${planSemestres(x.max)}`:x.atraso===0?`Hasta +${planSemestres(x.max)}`:`+${x.atraso} a +${planSemestres(x.max)}`;}
function planNombres(p,claves){return proximoLista([...claves].map(c=>p.completa.tareas.find(t=>t.clave===c)?.nombre||'ese ramo'));}
function planAvisosDatos(p){
  if(planUsaMallaPropia())return [];
  const plan=p.plan,out=[],ultimo=Math.max(...plan.todos.map(r=>r.semestre)),carrera=planE().carrera,declarada=duracionDeclaradaCarrera(p.tenant,carrera);
  const nombre=(CARRERAS_DECLARABLES[p.tenant]||[]).find(c=>c.malla===carrera)?.n||carrerasFor(p.tenant)[carrera]||'';
  if(nombre&&(CARRERAS_DECLARABLES[p.tenant]||[]).some(c=>c.soloAjustes&&c.n.startsWith(nombre+' · ')))
    {if(plan.tareas.length)out.push(`Tu malla llega solo hasta el plan común. Elige tu ${planEleccion()}, o prueba ${planEleccionEl('varios','más de una')}, para ver ${planEleccionEl('la carrera completa','lo que sigue')}.`);}
  else if(ultimo<(declarada||8))out.push(`Tu malla solo nombra ramos hasta el ${ultimo}.° semestre: lo que viene después no está en este plan.`);
  if((PLAN_MALLAS_JUNTAS[p.tenant]||[]).includes(carrera))out.push('Desde el 5.° semestre tu malla junta las dos menciones. Toca los ramos de la otra y marca «No lo voy a tomar».');
  return out;
}

// ── Pintar ──────────────────────────────────────────────────────────────────
function planPintar(){
  const caja=document.getElementById('pc-raiz'),p=_planCarrera;
  if(!caja||!p)return;
  const activo=document.activeElement,adentro=!!activo&&caja.contains(activo),foco=adentro?activo.dataset.pcId:null;
  const hoja=caja.closest('.modal-sheet'),antes=hoja?hoja.scrollTop:0,tablero=caja.querySelector('.plc-tablero'),lado=caja.querySelector('.plc-lado'),ladoY=lado?lado.scrollTop:0;
  if(tablero&&p.tableroX!==null){p.tableroX=tablero.scrollLeft;p.tableroY=tablero.scrollTop;}
  const estaban=planLugares(tablero),foto=planFoto(p,caja);
  p.ancho=planAncho();caja.dataset.vista=p.estado==='sin-malla'||p.pegar?'mensaje':'plan';
  caja.innerHTML=p.pegar?planPegarHTML(p):p.estado==='sin-malla'?planSinMallaHTML():p.estado==='cargando'||!p.plan?planCargandoHTML(p):p.ancho?planComputadorHTML(p):planDetalleHTML(p)||planPrincipalHTML(p);
  if(hoja)hoja.scrollTop=antes;
  if(caja.querySelector('.plc-tablero')){
    planUbicarTablero(p);p.tableroX=caja.querySelector('.plc-tablero').scrollLeft;planUnirElegido();
    const nuevo=caja.querySelector('.plc-lado');if(nuevo)nuevo.scrollTop=ladoY;
    planDeslizar(estaban);planCabezas();
  }
  planBarraApp(p);planAnimarCambio(p,caja,foto);
  // openModal() nombra la hoja una sola vez, con el título de carga: el nuevo hereda el id.
  const titulo=caja.querySelector('.modal-title');
  if(titulo)titulo.id='modal-titulo';
  if(!adentro)return;
  // Si el botón ya no está o quedó deshabilitado, el foco va al título y no a <body>.
  const boton=foco?[...caja.querySelectorAll('[data-pc-id]')].find(x=>x.dataset.pcId===foco&&!x.disabled):null;
  if(!boton&&titulo)titulo.tabIndex=-1;
  (boton||titulo)?.focus({preventScroll:true});
  if(boton&&boton.type==='search')boton.setSelectionRange(boton.value.length,boton.value.length);
}
function planPieHTML(boton=''){
  return `<div class="modal-btns"><button type="button" class="btn-cancel" data-pc="cerrar">Cerrar</button>${boton}</div>`;
}
function planSinMallaHTML(){
  // Una malla que existe y no bajó se reintenta; una que no tenemos, no.
  const fallo=S.carrera&&S.carrera!=='OTRA'&&ARCHIVO_MALLAS[S.tenant]&&!mallasExtraDe(S.tenant);
  if(!fallo&&planCarreraClave(S))return `<div class="modal-title">Planifica tu carrera</div>
    <p class="modal-desc">Todavía no tenemos la malla de tu carrera. Pégala y armamos tu plan con ella: cuánto te queda y qué ramos tomar cada semestre.</p>
    <button type="button" class="plc-enlace" data-pc="pedir" data-pc-id="pedir">Prefiero pedirla a GradeHub</button>
    ${planPieHTML('<button type="button" class="btn-confirm" data-pc="pegar" data-pc-id="pegar">Pegar mi malla</button>')}`;
  return `<div class="modal-title">Planifica tu carrera</div>
    <p class="modal-desc">${fallo?'No pudimos bajar la malla de tu carrera.':'Elige tu carrera para armar tu plan.'}</p>
    ${planPieHTML(`<button type="button" class="btn-confirm" data-pc="${fallo?'reabrir">Reintentar':'ajustes">Elegir carrera'}</button>`)}`;
}
// La forma del tablero mientras llega: al estar listo nada cambia de lugar.
function planCargandoHTML(p){
  const barra=w=>`<span class="esq esq-barra" style="width:${w}%"></span>`;
  const final=`<div class="plc-esq-final">${barra(58)}${barra(42)}${barra(74)}</div>`;
  const tablero=`<div class="plc-esq-cols">${[4,5,5,4,3,2,1].map(n=>`<div class="plc-col"><div class="plc-esq-cab">${barra(46)}${barra(70)}</div>${'<span class="esq plc-esq-carta"></span>'.repeat(n)}</div>`).join('')}</div>`;
  const formas=esqueletoHTML('Armando tu plan',final+tablero,'plc-esqueleto');
  return p.ancho?planCabHTML(p)+formas:`<div class="modal-title">Planifica tu carrera</div>${planMajorHTML(p)}${formas}${planPieHTML()}`;
}
// Lo que GradeHub sabe de su malla. También explica las marcas de las cartas.
function planAvanceHTML(p){
  const va=p.plan.todos.filter(r=>r.estado!=='no'&&!r.agregado),cerro=r=>r.estado==='cursando'&&planComoVa(planRamoEnCurso(S,r))?.aprobado;
  const si=va.filter(r=>r.estado==='aprobado'&&!r.supuesto||cerro(r)).length,no=va.filter(r=>r.reprobado).length;
  if(!si&&!no)return '';
  return `<p class="plc-avance"><span>${planMarcaHTML('aprobado')}${si} de ${planCuantos(va.length,'ramo aprobado','ramos aprobados')}</span>${no?`<span>${planMarcaHTML('reprobado')}${planCuantos(no,'reprobado','reprobados')} por repetir</span>`:''}</p>`;
}
function planFinalHTML(p){
  const plan=p.plan,ramos=plan.tareas.filter(t=>!t.electivo).length,electivos=plan.tareas.length-ramos;
  if(!plan.tareas.length&&planFaltaMajor())return `<section class="plc-final plc-final-major"><p class="plc-final-rotulo">Elige tu ${planEleccion()} para ver ${planEleccionEl('tu carrera completa','lo que sigue')}</p><p class="plc-final-detalle">Hasta ahora solo tenemos tu plan común. Puedes probar ${planEleccionEl('varios','más de una')} y comparar en qué semestre terminas: nada cambia en tu cuenta hasta que digas cuál es ${planEleccionEl('el tuyo','la tuya')}.</p>`+planAvanceHTML(p)+'</section>';
  if(!plan.tareas.length)return `<section class="plc-final"><p class="plc-final-rotulo">No te quedan ramos por tomar en esta malla</p>${planAvanceHTML(p)}</section>`;
  if(!plan.pos)return '<section class="plc-final"><p class="plc-final-rotulo">Con estos ajustes no alcanzan los semestres. Sube la carga o quita una pausa.</p></section>';
  const extra=plan.semestres-plan.finMalla;
  const compara=!plan.finMalla?'':extra>0?`${planCuantos(extra,'semestre','semestres')} después de lo que marca la malla.`:extra<0?`${planCuantos(-extra,'semestre','semestres')} antes de lo que marca la malla.`:'Justo cuando lo marca la malla.';
  const sinContar=Number.isInteger(planGuardado(planE()).electivos)?'':'<button type="button" class="plc-enlace" data-pc="electivos" data-pc-id="sumar-electivos">Falta sumar tus electivos</button>';
  return `<section class="plc-final" aria-live="polite">
    <p class="plc-final-rotulo">${p.suponer.size?`Si repruebas ${esc(planNombres(p,p.suponer))}, terminas tu malla en`:'Terminas los ramos de tu malla en'}</p>
    <p class="plc-final-fecha">${esc(plan.periodos[plan.semestres-1])}</p>
    <p class="plc-final-detalle">Te ${plan.semestres===1?'queda':'quedan'} ${planCuantos(plan.semestres,'semestre','semestres')}, ${planCuantos(ramos,'ramo','ramos')}${electivos?` y ${planCuantos(electivos,'electivo','electivos')}`:''}. ${compara}</p>${planAvanceHTML(p)}
    ${p.suponer.size?`<button type="button" class="plc-enlace" data-pc="normal" data-pc-id="volver">Volver al plan normal</button>`:sinContar}</section>`;
}
// Dos ramos en problemas y tiempo para uno: cuál mueve más el final. Solo con
// notas que ya lo dicen y si la diferencia es segura.
function planConsejo(p){
  const x=p.impacto.map(i=>({...i,nombre:planNombreEnCurso(i),va:planComoVa(planRamoEnCurso(S,i))})).filter(i=>i.va&&i.va.nivel!=='bien');
  const cuida=x.filter(i=>i.atraso>0),otros=x.filter(i=>i.max===0&&i.seguro);
  if(!cuida.length)return x.length&&otros.length===x.length?`Aunque ${x.length===1?`${x[0].nombre} no resulte`:'los que vas más justo no resulten'}, por prerrequisitos no se atrasa tu carrera.`:'';
  return `Cuida primero ${cuida[0].nombre}: es de los que mueven tu final.${otros.length?` ${otros[0].nombre} no lo mueve.`:''}`;
}
// En curso manda el nombre que ella le puso: el mismo que sale en su columna.
const planNombreEnCurso=x=>planRamoEnCurso(S,x)?.nombre||x.nombre;
function planImpactoHTML(p){
  // Con solo el plan común no hay final que mover.
  if(p.plan&&!p.plan.tareas.length&&planFaltaMajor())return '';
  // Un ramo que ya cerró aprobado no se puede reprobar ni botar.
  const lista=(p.impacto||[]).map(x=>({...x,va:planComoVa(planRamoEnCurso(S,x))})).filter(x=>!(x.va&&x.va.aprobado));
  if(!lista.length)return '';
  const consejo=planConsejo(p),sinElectivos=!Number.isInteger(planGuardado(planE()).electivos)&&lista.some(x=>x.atraso===0);
  return `<section class="plc-bloque"><h3 class="plc-titulo">Si repruebas o botas un ramo</h3>${consejo?`<p class="plc-consejo">${esc(consejo)}</p>`:''}
    <ul class="plc-lista">${lista.map(x=>{
      const va=x.va,detalle=[va?va.texto:'',x.esperan?planCuantos(x.esperan,'ramo lo espera','ramos lo esperan'):''].filter(Boolean).join(' · ');
      return `<li><button type="button" class="plc-fila" data-pc="si" data-pc-arg="${esc(x.clave)}" data-pc-id="si-${esc(x.clave)}">
      <span class="plc-fila-texto"><span class="plc-nombre">${esc(planNombreEnCurso(x))}</span>${detalle?`<span class="plc-detalle">${esc(detalle)}</span>`:''}</span>
      <span class="plc-atraso${x.atraso>0?' plc-atraso-si':''}">${planAtrasoCorto(x)}</span><svg class="ic plc-ver" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_VER}</svg></button></li>`;}).join('')}</ul>
    ${sinElectivos?'<p class="plc-nota">Todavía no cuenta tus electivos, que también ocupan espacio: con ellos podría no caber todo a tiempo.</p>':''}</section>`;
}
// La cadena más larga de ramos sin holgura, de arriba abajo.
function planRutaHTML(p){
  const plan=p.plan,r=p.ruta;
  if(!plan.pos||!r||!r.claves.size)return '';
  const otros=[...r.claves].filter(i=>!r.cadena.includes(i)).length;
  if(!r.cadena.length)return `<section class="plc-bloque"><h3 class="plc-titulo">Tu ruta crítica</h3><p class="plc-nota">${otros===1?'1 ramo no tiene':`${otros} ramos no tienen`} holgura: si lo${otros===1?'':'s'} repruebas, terminas después. En el tablero ${otros===1?'dice':'dicen'} «Clave».</p></section>`;
  return `<section class="plc-bloque"><h3 class="plc-titulo">Tu ruta crítica</h3><p class="plc-nota">Cada uno pide el anterior. Si uno se atrasa, terminas después.</p>
    <ol class="plc-ruta">${r.cadena.map(i=>{const t=plan.tareas[i];return `<li><button type="button" class="plc-fila" data-pc="ramo" data-pc-arg="${esc(t.clave)}" data-pc-id="c-${esc(t.clave)}"><span class="plc-fila-texto"><span class="plc-detalle">${esc(plan.periodos[plan.pos[i]])}</span><span class="plc-nombre">${esc(t.nombre)}</span></span><svg class="ic plc-ver" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_VER}</svg></button></li>`;}).join('')}</ol>
    ${otros?`<p class="plc-nota">${otros===1?'Otro ramo tampoco tiene holgura: en el tablero dice':`Otros ${otros} ramos tampoco tienen holgura: en el tablero dicen`} «Clave».</p>`:''}</section>`;
}
function planPasoHTML(clave,titulo,ayuda,texto,menos,mas){
  return `<div class="plc-paso"><div class="plc-paso-texto" id="pc-paso-${clave}"><span>${titulo}</span><small>${ayuda}</small></div>
    <div class="plc-paso-botones" role="group" aria-labelledby="pc-paso-${clave}">
    <button type="button" data-pc="${clave}" data-pc-arg="-1" data-pc-id="${clave}-menos" aria-label="Menos" ${menos?'':'disabled'}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_MENOS}</svg></button>
    <output>${texto}</output>
    <button type="button" data-pc="${clave}" data-pc-arg="1" data-pc-id="${clave}-mas" aria-label="Más" ${mas?'':'disabled'}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_MAS}</svg></button></div></div>`;
}
function planAjustesHTML(p){
  return `<details class="plc-plegable" data-pc-plegable="ajustes" ${p.abiertos.has('ajustes')?'open':''}><summary data-pc-id="ajustes">Ajustar el plan</summary>${planControlesHTML(p)}</details>`;
}
function planControlesHTML(p){
  const g=planGuardado(planE()),plan=p.plan,tope=plan.opciones.tope,n=g.electivos||0,[min,max]=planLimitesCarga(plan);
  const modo=(clave,texto)=>`<button type="button" data-pc="modo" data-pc-arg="${clave}" data-pc-id="modo-${clave}" aria-pressed="${(g.modo==='rapido'?'rapido':'malla')===clave}">${texto}</button>`;
  return `${planConRequisitos(p)?`<div class="plc-modos" role="group" aria-label="Ritmo">${modo('malla','Al ritmo de la malla')}${modo('rapido','Lo antes posible')}</div>`:''}
    ${planPasoHTML('carga','Máximo por semestre',plan.conCreditos?'En créditos':'En cantidad de ramos',tope,tope>min,tope<max)}
    ${planPasoHTML('electivo','Electivos que te faltan','La malla no los nombra',n,n>0,n<40)}`;
}
function planOtrosHTML(p){
  const plan=p.plan,supuestos=plan.todos.filter(r=>r.supuesto),marcados=plan.todos.filter(r=>r.marca);
  const fila=(r,texto,arg)=>`<li class="plc-fila"><span class="plc-fila-texto"><span class="plc-nombre">${esc(r.nombre)}</span></span><button type="button" class="plc-enlace" data-pc="${arg}" data-pc-arg="${esc(r.clave)}" data-pc-id="o-${esc(r.clave)}" aria-label="${esc(r.nombre)}: ${texto}">${texto}</button></li>`;
  return (supuestos.length?`<details class="plc-plegable" data-pc-plegable="supuestos" ${p.abiertos.has('supuestos')?'open':''}><summary data-pc-id="supuestos">Dimos por ${supuestos.length===1?'aprobado 1 ramo':`aprobados ${supuestos.length} ramos`} de antes</summary>
      <p class="plc-nota">Son de semestres que ya pasaste y no están en tu historial. Marca los que te faltan.</p><button type="button" class="plc-enlace" data-pc="todos" data-pc-id="todos">${supuestos.length===1?'Sí, lo aprobé':'Sí, los aprobé todos'}</button><ul class="plc-lista">${supuestos.map(r=>fila(r,'Me falta','falta')).join('')}</ul></details>`:'')
    +(marcados.length?`<details class="plc-plegable" data-pc-plegable="marcados" ${p.abiertos.has('marcados')?'open':''}><summary data-pc-id="marcados">${planCuantos(marcados.length,'ramo que cambiaste','ramos que cambiaste')}</summary>
      <ul class="plc-lista">${marcados.map(r=>fila({...r,nombre:`${r.nombre}: ${r.marca==='no'?'no lo vas a tomar':r.marca==='aprobado'?'aprobado':'te falta'}`},'Deshacer','deshacer')).join('')}</ul></details>`:'');
}
// Cuántos de los ramos que faltan traen prerrequisito oficial.
function planConRequisitos(p){return p.plan.tareas.filter(t=>t.conRequisitos).length;}
function planFuenteHTML(p){
  if(!p.plan.tareas.some(t=>!t.electivo))return '';
  if(p.sinRequisitos)return '<p class="plc-nota">No pudimos leer los prerrequisitos, así que por ahora el plan sigue el orden de la malla. <button type="button" class="plc-enlace" data-pc="requisitos" data-pc-id="requisitos">Reintentar</button></p>';
  const con=planConRequisitos(p),ramos=p.plan.tareas.filter(t=>!t.electivo).length;
  const cuales=ramos===1?'del único ramo que te falta':con<ramos?`de ${con} de los ${ramos} ramos por tomar; el resto sigue el orden de tu malla`:`de los ${ramos} ramos por tomar`;
  const siempre='Suponemos que todos los ramos se dictan cada semestre: si uno no, tócalo y márcalo.';
  // En la UC también faltan: el catálogo se leyó con los ramos que se dictan en 2027-1.
  if(p.tenant==='uc'&&con)return `<p class="plc-nota">Del catálogo UC tenemos los prerrequisitos ${cuales}. Es una guía: la UC decide al inscribir y puede haber convalidaciones o exigencias que no vemos. ${siempre}</p>`;
  return `<p class="plc-nota">${con?`Tu universidad publica los prerrequisitos ${cuales}. Es una guía: tu escuela decide al inscribir.`:'Todavía no tenemos los prerrequisitos de tu universidad. Seguimos el orden de tu malla.'} ${siempre}</p>`;
}
function planArmarBoton(p){
  const plan=p.plan,hay=plan.pos&&plan.tareas.some((t,i)=>plan.pos[i]===0&&!t.electivo)&&!p.suponer.size&&!p.prueba&&proximoSemestreDisponible();
  return hay?`<button type="button" class="btn-confirm" data-pc="armar" data-pc-id="armar">Armar horario ${esc(plan.primero)}</button>`:'';
}
const planAvisosHTML=p=>planAvisosDatos(p).map(a=>`<p class="plc-nota">${esc(a)}</p>`).join('');
function planPrincipalHTML(p){
  return `<div class="modal-title">Planifica tu carrera</div>
    ${planMajorHTML(p)}${planFinalHTML(p)}${planMallaPropiaHTML()}${planAvisosHTML(p)}
    ${p.plan.tareas.length?`<p class="plc-nota plc-pista">Toca un ramo para ver qué necesita${p.suponer.size?'':' o mantenlo apretado para moverlo'}.${p.ruta&&p.ruta.claves.size?' «Clave»: si se atrasa, terminas después.':''} Mismo color, misma área.</p>`:''}${planTableroHTML(p)}
    ${planAjustesHTML(p)}${planImpactoHTML(p)}${planRutaHTML(p)}${planOtrosHTML(p)}${planFuenteHTML(p)}
    ${planPieHTML(planArmarBoton(p))}`;
}
const planDetalleHTML=p=>p.buscar?planBuscarHTML(p):p.si!==null?planSiHTML(p):p.ramo!==null?planRamoHTML(p):'';
const planCabHTML=(p,boton='')=>`<header class="plc-cab"><div class="modal-title">Planifica tu carrera</div>${planMajorHTML(p)}<span class="plc-aire"></span>${boton}
      <button type="button" class="px-cerrar" data-pc="cerrar" data-pc-id="cerrar" aria-label="Cerrar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></header>`;
// Computador: arriba el final y los ajustes, al centro la carrera y al lado el
// ramo elegido o, sin ninguno, lo que mueve el final.
function planComputadorHTML(p){
  const detalle=planDetalleHTML(p);
  return `${planCabHTML(p,planArmarBoton(p))}
    <div class="plc-cuerpo"><main class="plc-centro"><div class="plc-resumen">${planFinalHTML(p)}<div class="plc-controles" role="group" aria-label="Ajustar el plan">${planControlesHTML(p)}</div></div>${planTableroHTML(p)}</main>
    <aside class="plc-lado" aria-label="${p.buscar?'Agregar un ramo':detalle?'Detalle del ramo':'Lo que mueve tu final'}">${detalle||`${planMallaPropiaHTML()}${planAvisosHTML(p)}${p.plan.tareas.length?'<p class="plc-nota plc-pista">Toca un ramo para ver qué necesita y qué abre, o arrástralo a otro semestre. Los del mismo color son de la misma área.</p>':''}${planImpactoHTML(p)}${planRutaHTML(p)}${planOtrosHTML(p)}${planFuenteHTML(p)}`}</aside></div>`;
}
// El detalle de un ramo es la hoja entera en el teléfono y un panel en computador.
const planTituloHTML=(p,texto)=>p.ancho?`<h3 class="plc-lado-titulo" tabindex="-1">${esc(texto)}</h3>`:`<div class="modal-title">${esc(texto)}</div>`;

// ── Si reprueba un ramo de este semestre ────────────────────────────────────
// Lo que no sabemos del atraso, en palabras. x = {atraso,min,max,unaVez,seguro,exacto}.
function planDudas(x,exime=[]){
  const out=[];
  if(x.max>x.atraso)out.push(`No tenemos todos los prerrequisitos de los ramos que vienen: ${x.seguro?'podrías atrasarte hasta':'en el peor caso que encontramos te atrasas'} ${planSemestres(x.max)}.`);
  else if(!x.seguro)out.push('No tenemos todos los prerrequisitos de los ramos que vienen. No encontramos un caso peor, pero no es seguro.');
  if(x.min<x.atraso)out.push(`El catálogo no se lo exige a algunos programas${exime.length&&exime.length<4?` (${exime.join(', ')})`:''}. Si el tuyo es uno, ${x.min?`serían ${planSemestres(x.min)}`:'no te atrasas'}.`);
  if(x.unaVez>x.atraso)out.push(`Suponemos que se dicta todos los semestres. Si es una vez al año, el atraso sería de ${planSemestres(x.unaVez)}.`);
  if(!x.exacto)out.push('Es el mejor orden que encontramos: puede haber uno más corto.');
  return out;
}
// «¿Quién lo pide?»: lo que la universidad no publica y la persona sí sabe.
function planQuienPideHTML(p,clave,nombre){
  const lista=planPodrianPedir(p.completa,clave);
  if(!lista.length)return '';
  const texto=(planGuardado(planE()).piden||{})[clave],pide=new Set((texto||'').split(';')),semestres=[...new Set(lista.map(t=>t.semestre))];
  const fila=t=>`<li><label class="plc-fila"><span class="plc-fila-texto"><span class="plc-nombre">${esc(t.nombre)}</span><span class="plc-detalle">${t.semestre}.° semestre</span></span><input type="checkbox" data-pc="pide" data-pc-arg="${esc(t.clave)}" data-pc-id="q-${esc(t.clave)}" ${pide.has(t.clave)?'checked':''}></label></li>`;
  const cerca=lista.filter(t=>t.semestre<=semestres[1]||semestres.length===1),lejos=lista.filter(t=>!cerca.includes(t));
  return `<section class="plc-bloque"><h3 class="plc-titulo">¿Qué ramos piden ${esc(nombre)}?</h3><p class="plc-nota">De estos no tenemos el prerrequisito. Marca los que lo piden y el cálculo deja de suponer.</p>
    <ul class="plc-lista">${cerca.map(fila).join('')}</ul>
    ${lejos.length?`<details class="plc-plegable" data-pc-plegable="lejos" ${p.abiertos.has('lejos')?'open':''}><summary data-pc-id="lejos">Semestres siguientes</summary><ul class="plc-lista">${lejos.map(fila).join('')}</ul></details>`:''}
    ${texto===undefined?'<button type="button" class="plc-enlace" data-pc="nadie" data-pc-id="nadie">Ninguno lo pide</button>':texto===''?'<p class="plc-nota">Marcaste que ninguno lo pide. <button type="button" class="plc-enlace" data-pc="nose" data-pc-id="nose">Deshacer</button></p>':'<button type="button" class="plc-enlace" data-pc="nose" data-pc-id="nose">Borrar lo que marqué</button>'}</section>`;
}
function planSiHTML(p){
  const x=p.impacto.find(i=>i.clave===p.si);
  if(!x){p.si=null;return p.ancho?'':planPrincipalHTML(p);}
  const claves=new Set([p.si,...p.ademas]),f=planFuentes(p),hoy=planArmar(planE(),f,new Set(),true,p.completa),con=planArmar(planE(),f,claves,true,p.completa),a=p.ademas.size?planAtraso(p.completa,claves):x;
  if(!con.pos||!hoy.pos){p.si=null;return p.ancho?'':planPrincipalHTML(p);}
  const mueve=con.tareas.map((t,i)=>({t,i,antes:con.antes[i]})).filter(({i,antes})=>antes===null||antes!==con.pos[i]).sort((m,n)=>(n.antes===null)-(m.antes===null)||con.pos[m.i]-con.pos[n.i]);
  const detalle=a.atraso?`${planSemestres(a.atraso)} después que en tu plan de hoy.`:a.max||!a.seguro?'Con lo que sabemos, igual que en tu plan de hoy.':'Igual que en tu plan de hoy: no te atrasa.';
  const otros=p.impacto.filter(i=>i.clave!==p.si);
  return `${planTituloHTML(p,planNombreEnCurso(x))}
    <section class="plc-final" aria-live="polite"><p class="plc-final-rotulo">Si lo repruebas o lo botas${p.ademas.size?`, y también ${esc(planNombres(p,p.ademas))}`:''}, terminas en</p>
    <p class="plc-final-fecha">${esc(con.periodos[con.semestres-1])}</p><p class="plc-final-detalle">${detalle}</p></section>
    ${planDudas(a,planEximidos(p.completa,p.si)).map(d=>`<p class="plc-nota">${esc(d)}</p>`).join('')}
    <section class="plc-bloque"><h3 class="plc-titulo">Qué se mueve</h3><ul class="plc-lista">${mueve.map(({t,i,antes})=>`<li class="plc-fila"><span class="plc-fila-texto"><span class="plc-nombre">${esc(t.nombre)}</span><span class="plc-detalle">${antes===null||claves.has(t.clave)?`Lo repites en ${esc(con.periodos[con.pos[i]])}`:`De ${esc(con.periodos[antes])} a ${esc(con.periodos[con.pos[i]])}`}</span></span></li>`).join('')}</ul>
    ${mueve.some(m=>!claves.has(m.t.clave))?'':'<p class="plc-nota">Ningún otro ramo cambia de semestre.</p>'}</section>
    ${otros.length?`<section class="plc-bloque"><h3 class="plc-titulo">¿Y si además repruebas otro?</h3><ul class="plc-lista">${otros.map(o=>`<li><label class="plc-fila"><span class="plc-fila-texto"><span class="plc-nombre">${esc(o.nombre)}</span></span><input type="checkbox" data-pc="ademas" data-pc-arg="${esc(o.clave)}" data-pc-id="a-${esc(o.clave)}" ${p.ademas.has(o.clave)?'checked':''}></label></li>`).join('')}</ul></section>`:''}
    ${planQuienPideHTML(p,p.si,x.nombre)}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pc="volver">Volver</button><button type="button" class="btn-confirm" data-pc="suponer">Ver ese plan</button></div>`;
}

// ── Requisitos de un ramo, como lista que se puede recorrer ─────────────────
// Lo que ya aprobó de lo que pide el catálogo o la malla.
function planYaCumplidos(p,t,supuestos=false){
  const fila=t.sigla&&p.requisitos.get(t.sigla),propio=planRequisitosMalla(planE()).get(t.clave);
  const pide=fila?requisitosSiglasDe(fila.prerrequisitos):propio?propio.pide.map(planClave):[];
  return p.plan.todos.filter(r=>r.estado==='aprobado'&&(supuestos||!r.supuesto)&&(pide.includes(r.sigla)||pide.includes(r.clave)));
}
function planVinculosHTML(p,titulo,claves,ya=[]){
  const plan=p.plan,cerrados=[],filas=claves.map(c=>{
    const j=plan.tareas.findIndex(x=>x.clave===c),en=(p.impacto||[]).find(x=>x.clave===c);
    if(en&&planComoVa(planRamoEnCurso(S,en))?.aprobado){cerrados.push({nombre:planNombreEnCurso(en)});return null;}
    if(en&&(j<0||!p.suponer.has(c)))return {nombre:planNombreEnCurso(en),detalle:planRamoEnCurso(S,en)?'Cursando ahora':'Sin nota final',orden:-1,accion:'si',c};
    return j<0?null:{nombre:plan.tareas[j].nombre,detalle:plan.periodos[plan.pos[j]],orden:plan.pos[j],accion:'ramo',c};
  }).filter(Boolean).sort((a,b)=>a.orden-b.orden);
  ya=[...ya,...cerrados];
  if(!filas.length&&!ya.length)return '';
  return `<section class="plc-bloque"><h3 class="plc-titulo">${titulo}</h3><ul class="plc-lista">${ya.map(r=>`<li class="plc-fila"><span class="plc-fila-texto"><span class="plc-nombre">${esc(r.nombre)}</span></span>${planMarcaHTML('aprobado',true)}</li>`).join('')}${filas.map(f=>
    `<li><button type="button" class="plc-fila" data-pc="${f.accion}" data-pc-arg="${esc(f.c)}" data-pc-id="v-${esc(f.c)}"><span class="plc-fila-texto"><span class="plc-nombre">${esc(f.nombre)}</span></span><span class="plc-atraso">${esc(f.detalle)}</span><svg class="ic plc-ver" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_VER}</svg></button></li>`).join('')}</ul></section>`;
}

// ── Un ramo ─────────────────────────────────────────────────────────────────
function planRamoHTML(p){
  const plan=p.plan,i=plan.tareas.findIndex(t=>t.clave===p.ramo),t=plan.tareas[i];
  if(!t){const r=plan.todos.find(x=>x.clave===p.ramo&&(x.estado==='aprobado'||x.estado==='cursando'));if(r)return planPasadoHTML(p,r);}
  if(!t||!plan.pos){p.ramo=null;return '';}
  const m=planMotivo(plan,i),s=plan.pos[i],g=planGuardado(planE()),cuando=plan.periodos[s];
  const lugar=[],riesgo=[],ojo=[];
  if(t.agregado)lugar.push('Lo agregaste tú: no es de tu malla.');
  if(t.quiere===s)lugar.push('Lo pusiste tú en este semestre. El resto del plan se acomoda alrededor.');
  else if(t.quiere!==undefined)lugar.push(`Lo pusiste en ${planPeriodos(plan.primero,t.quiere+1)[t.quiere]}, pero ya no alcanza: es lo más cerca que cabe.`);
  else if(t.pospuesto&&t.pospuesto===s)lugar.push('Lo pusiste tú en este semestre o después.');
  else if(m.frenan.length)lugar.push('Es lo antes que se puede, por lo que necesita.');
  else if(s===0)lugar.push('Ya lo puedes tomar.');
  else if(s===t.ideal&&!t.agregado)lugar.push('Es el semestre en que lo pone tu malla.');
  else lugar.push('Quedó acá para repartir la carga sin alargar la carrera.');
  if(t.reprobado)lugar.push('Lo reprobaste: el plan ya cuenta con que lo repites.');
  else if(t.atrasado)lugar.push('Tu malla lo pone en un semestre que ya pasaste.');
  if(t.dura>1)lugar.push(t.sigue?`Ya lo empezaste: te quedan ${t.dura} semestres.`:`Ocupa ${t.dura} semestres seguidos.`);
  if(t.porSerie)ojo.push('El orden sale de la malla: no tenemos su prerrequisito oficial.');
  if(t.sinSeccion)ojo.push(`En BuscaCursos no aparece en ${plan.primero} con la sigla ${t.sigla}: puede haber cambiado de sigla.`);
  if(t.vistoSolo)ojo.push(`En BuscaCursos aparece solo en ${t.vistoSolo===1?'primeros':'segundos'} semestres. Confirma que se dicte en ${cuando}.`);
  // Un requisito que la persona sacó del plan sí está en su malla: se dice por su nombre.
  const sacados=plan.todos.filter(r=>r.estado==='no'&&t.externos.some(x=>x===r.sigla||planClave(x)===r.clave)),fuera=t.externos.filter(x=>!sacados.some(r=>x===r.sigla||planClave(x)===r.clave));
  if(sacados.length)ojo.push(`Pide ${proximoLista(sacados.map(r=>r.nombre))}, que marcaste que no vas a tomar. Confírmalo con tu escuela.`);
  if(fuera.length)ojo.push(`También pide ${proximoLista(fuera)}, que no aparece en tu malla ni en tu historial. Confírmalo con tu escuela.`);
  if(t.pideCreditos)ojo.push(`Pide ${t.pideCreditos} créditos aprobados. Los contamos suponiendo que llevas tus electivos al día.`);
  if(t.exige.length)ojo.push(`También exige: ${proximoLista(t.exige)}. Confírmalo con tu escuela.`);
  if(t.circular)ojo.push('El catálogo se contradice en sus requisitos. Confírmalo con tu escuela.');
  if(t.restriccion&&!t.pideCreditos&&!t.condicional)ojo.push(`El catálogo agrega: ${t.restriccion}.`);
  const dictaPor=t.dictaPor==='uc'?'La UC anunció que se dicta un solo semestre.':t.dictaPor==='buscacursos'?'En BuscaCursos aparece en un solo semestre del año.'
    :t.dictaPor==='oferta'?`En BuscaCursos no aparece en ${plan.primero}, y tu malla lo pone en el otro semestre del año. Si se dicta siempre, cámbialo acá.`:'';
  const periodos=planPeriodos(plan.primero,Math.max(plan.semestres,t.pospuesto+1,(t.quiere||0)+1)+4),dicta=t.dicta===1||t.dicta===2?String(t.dicta):'ambos';
  if(!p.suponer.size){
    const x=rutaSiFallaEn(plan.tareas,plan.opciones,plan,i),hasta=rutaPuedeEsperar(plan.tareas,plan.opciones,plan,i);
    if(x.atraso!==null)riesgo.push(x.atraso?`Terminas ${planSemestres(x.atraso)} después.`:x.max||!x.seguro?'Con lo que sabemos, no te atrasa.':'No te atrasa.',...planDudas(x,planEximidos(p.completa,t.clave)));
    if(hasta>s)riesgo.push(`Puedes dejarlo hasta ${plan.periodos[hasta]} sin terminar después.`);
    else if(x.atraso)riesgo.push('No tiene holgura: dejarlo para después también te atrasa.');
  }
  if(t.aprueban!==null)riesgo.push(`Aprueba el ${t.aprueban}% de quienes lo cerraron en GradeHub.`);
  const {antes,despues}=planVecinos(p,t.clave),ya=planYaCumplidos(p,t);
  const textos=(l,clase='plc-motivos')=>l.length?`<ul class="${clase}">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const op=(v,texto,sel)=>`<option value="${esc(v)}" ${sel?'selected':''}>${esc(texto)}</option>`;
  return `${planTituloHTML(p,t.nombre)}
    <p class="plc-ramo-cuando"><span class="plc-periodo">${esc(cuando)}</span>${t.sigla?` · ${esc(t.sigla)}`:''}${typeof t.creditosReales==='number'?` · ${planCuantos(t.creditosReales,'crédito','créditos')}`:''}</p>
    <label class="plc-campo"><span>Cuándo</span><select data-pc="en" data-pc-id="en">${op('',t.quiere===undefined&&!t.pospuesto?`Automático: ${cuando}`:'Automático',t.quiere===undefined&&!t.pospuesto)}${t.quiere===undefined&&t.pospuesto?op('desde',`Desde ${(g.desde||{})[t.clave]}`,true):''}${periodos.map(x=>op(x,x,(g.en||{})[t.clave]===x)).join('')}</select></label>
    ${textos(lugar,'plc-porque')}
    ${planVinculosHTML(p,'Necesita',antes,ya)}${planVinculosHTML(p,'Abre',despues)}
    ${riesgo.length?`<section class="plc-bloque"><h3 class="plc-titulo">${p.suponer.size?'Cómo les va':'Si lo repruebas o lo botas'}</h3>${textos(riesgo)}</section>`:''}
    ${ojo.length?`<section class="plc-bloque"><h3 class="plc-titulo">Ten en cuenta</h3>${textos(ojo)}</section>`:''}
    <label class="plc-campo"><span>Se dicta</span><select data-pc="dicta" data-pc-id="dicta">${op('ambos','Cada semestre',dicta==='ambos')}${op('1','Solo el primero',dicta==='1')}${op('2','Solo el segundo',dicta==='2')}</select></label>
    ${dictaPor?`<p class="plc-nota">${dictaPor}</p>`:''}
    ${t.sigue||t.dura>2||(t.dura===2&&!(g.dura||{})[t.clave])?'':`<label class="plc-campo"><span>Dura</span><select data-pc="dura" data-pc-id="dura">${op('1','Un semestre',t.dura===1)}${op('2','Todo el año',t.dura===2)}</select></label>`}
    ${t.agregado?'':planQuienPideHTML(p,t.clave,t.nombre)}
    ${t.estado==='cursando'||t.enCurso?'':planMarcasHTML(t.clave,['aprobado',t.agregado?'quitar':'no'])}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pc="volver">Volver</button></div>`;
}
function planMarcasHTML(clave,cuales){
  const texto={aprobado:'Ya lo aprobé',falta:'Todavía me falta',no:'No lo voy a tomar',quitar:'Quitar del plan',semestres:'Ver tus semestres'};
  return `<div class="plc-marcas">${cuales.map(c=>`<button type="button" class="plc-enlace" data-pc="${c}" data-pc-arg="${esc(clave)}" data-pc-id="m-${c}">${texto[c]}</button>`).join('')}</div>`;
}
// Un ramo que no está por tomar: de dónde sale lo que decimos y cómo cambiarlo
// (Lucas, 2026-12-31: «marqué un ramo como aprobado y ya no lo puedo sacar»).
function planPasadoHTML(p,r){
  const o=planOrigen(planE(),r,planEquivalencias(p)),abre=p.plan.tareas.filter(t=>!t.electivo&&planYaCumplidos(p,t,true).includes(r)).map(t=>t.clave);
  const donde=o.h?` en ${codigoPeriodo(o.h.label)||o.h.label}`:'',va=o.tipo==='cerro'?planComoVa(planRamoEnCurso(S,r)):null;
  const [texto,cuales]={
    supuesto:['Tu malla lo pone en un semestre que ya pasaste y no está en tu historial, así que lo dimos por aprobado.',['aprobado','falta','no']],
    tu:['Lo marcaste tú como aprobado.',['falta','no']],
    historial:[`Lo aprobaste${donde} con ${o.nota}. Sale de tus semestres: si la nota está mal, corrígela ahí.`,['semestres']],
    uc:['La UC lo da por aprobado en la ficha que trajiste.',[]],
    equivale:[`Lo contamos como aprobado porque ${o.sigla?`aprobaste ${o.sigla}, que vale lo mismo`:'aprobaste uno que vale lo mismo'} según el catálogo.`,['falta']],
    cerro:[`${va?va.texto:'Lo cursas ahora'}. Lo contamos como aprobado.`,[]],
    'sin-nota':[`Lo archivaste${donde} sin nota final. Mientras no la sepamos, el plan supone que lo apruebas.`,['aprobado','falta','semestres']],
  }[o.tipo];
  return `${planTituloHTML(p,r.nombre)}
    <p class="plc-ramo-cuando">${[r.sigla?esc(r.sigla):'',typeof r.creditos==='number'?planCuantos(r.creditos,'crédito','créditos'):'',r.agregado?'Lo agregaste tú':`${r.semestre}.° semestre de tu malla`].filter(Boolean).join(' · ')}</p>
    <ul class="plc-motivos"><li>${esc(texto)}</li></ul>
    ${cuales.length?planMarcasHTML(r.clave,cuales):''}
    ${planVinculosHTML(p,'Abre',abre)}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pc="volver">Volver</button></div>`;
}
const planEquivalencias=p=>requisitosEquivalencias([...p.requisitos.values()].filter(Boolean));

// ── Cambios ─────────────────────────────────────────────────────────────────
// sinNota: {SIGLA:fecha|null}, lo que cambia en S.aprobadosSinNota.
function planGuardar(cambiar,sinNota={}){
  const actual=JSON.parse(JSON.stringify(planGuardado(planE()))),prueba=_planCarrera.prueba;
  cambiar(actual);
  if(Object.keys(sinNota).length){
    const siglas={...(planE().aprobadosSinNota||{}),...sinNota};
    Object.keys(siglas).forEach(s=>{if(!siglas[s])delete siglas[s];});
    (prueba||S).aprobadosSinNota=copiarAprobadosSinNota(siglas);
  }
  if(prueba){prueba.plan=copiarPlanCarrera(actual);planRehacer();return;}
  S.planCarrera=copiarPlanCarrera(actual);
  save();planRehacer();
  // La ficha que quedó abajo puede tener el aviso con lo que se acaba de cambiar.
  const r=S.ramos.find(x=>x.id===currentRamoId);if(r)pintarRutaRamo(r);
}
// Pone o quita (valor null) una clave de uno de los mapas del plan.
function planPoner(mapa,clave,valor){
  planGuardar(g=>{
    g[mapa]={...(g[mapa]||{})};
    if(valor===null)delete g[mapa][clave];else g[mapa][clave]=valor;
  });
}
// Un aviso con «Deshacer» que solo actúa sobre el mismo plan en que se hizo.
function planAvisar(texto,deshacer){
  const p=_planCarrera,{dueno,tenant,carrera,prueba}=p;
  showToast(texto,false,{etiqueta:'Deshacer',alTocar:()=>{
    const q=_planCarrera;
    if(q.dueno!==dueno||proximoDueno()!==dueno||S.tenant!==tenant||S.carrera!==carrera||q.prueba!==prueba)return;
    deshacer();
  }});
}
function planAnotar({estados,sinNota}){
  planGuardar(g=>{
    g.estados={...(g.estados||{})};
    Object.entries(estados).forEach(([c,v])=>{if(v)g.estados[c]=v;else delete g.estados[c];});
  },sinNota);
}
// valor: 'aprobado' | 'falta' | 'no' | null (como si nunca lo hubiera marcado).
function planMarcar(claves,valor,aviso){
  const p=_planCarrera,e=planE(),eq=planEquivalencias(p),ramos=p.plan.todos.filter(r=>claves.includes(r.clave));
  if(!ramos.length)return;
  let nota=planAnotacion(e,ramos,valor,eq);
  if(valor==='falta'){
    // Si al sacar la marca ya queda por tomar, no hace falta otra.
    const limpia=planAnotacion(e,ramos,null,eq),queda=planEstados(planConAnotacion(e,limpia),eq);
    if(ramos.every(r=>queda.find(x=>x.clave===r.clave).estado==='falta'))nota=limpia;
  }
  const marcas=planGuardado(e).estados||{},siglas=e.aprobadosSinNota||{},antes=(cambios,de)=>Object.fromEntries(Object.keys(cambios).map(k=>[k,de[k]||null]));
  const previo={estados:antes(nota.estados,marcas),sinNota:antes(nota.sinNota,siglas)};
  const desdeDetalle=p.ramo!==null;
  p.ramo=null;planAnotar(nota);
  // En el teléfono el detalle era la hoja entera: se vuelve a la altura en que estaba.
  if(desdeDetalle&&!p.ancho){const hoja=document.querySelector('.modal-sheet');if(hoja)hoja.scrollTop=p.hojaY||0;}
  planAvisar(aviso(ramos),()=>planAnotar(previo));
}
function planLimitesCarga(plan){
  const paso=plan.conCreditos?(PLAN_CARGA_PASO[S.tenant]||3):1;
  return [plan.conCreditos?paso*4:1,Math.max(plan.topeNormal+paso*4,plan.opciones.tope),paso];
}
function planMostrar(clave,donde='ramo'){
  const p=_planCarrera;
  if(p.si===null&&p.ramo===null&&!p.buscar)p.hojaY=document.querySelector('.modal-sheet')?.scrollTop||0;
  p.si=p.ramo=p.buscar=null;p[donde]=clave;planPintar();if(p.ancho)planAsomar();
  if(clave===null)return;
  const caja=document.querySelector(p.ancho?'#pc-raiz .plc-lado':'.modal-sheet');if(caja)caja.scrollTop=0;
  const t=document.querySelector(p.ancho?'#pc-raiz .plc-lado-titulo':'#pc-raiz .modal-title');if(t){t.tabIndex=-1;t.focus({preventScroll:true});}
}
function planVolver(){
  const p=_planCarrera,clave=p.ramo,id=p.buscar?'mas-'+p.buscar.periodo:p.si!==null?'si-'+p.si:'r-'+clave;p.ramo=p.si=p.buscar=null;p.ademas.clear();planPintar();
  // Uno ya cursado tiene su carta en otra columna.
  const botones=[...document.querySelectorAll('#pc-raiz [data-pc-id]')],boton=botones.find(x=>x.dataset.pcId===id)||botones.find(x=>clave!==null&&x.dataset.pc==='ramo'&&x.dataset.pcArg===clave);
  boton?.focus({preventScroll:true});
  // En el teléfono se vuelve al mismo punto del tablero, no a uno parecido.
  const hoja=!p.ancho&&document.querySelector('.modal-sheet');
  if(hoja){hoja.scrollTop=p.hojaY||0;boton?.scrollIntoView?.({block:'nearest',inline:'nearest'});}
}
const planEnVista=()=>_planCarrera.si??_planCarrera.ramo;
function planSuponer(claves){
  const p=_planCarrera;p.suponer=claves;p.si=p.ramo=p.buscar=null;p.ademas.clear();planRehacer();
  const hoja=document.querySelector('.modal-sheet');if(hoja)hoja.scrollTop=0;
}
const PLAN_ACCIONES={
  cerrar:()=>closeModal(),
  reabrir:()=>abrirPlanCarrera(),
  ajustes:()=>openSettings('academico',{volverA:'Inicio'}),
  pedir:()=>openSettings('sugerencias',{volverA:'Inicio'}),
  pegar:()=>planAbrirPegar(),
  revisarMalla:()=>planRevisarMalla(),
  corregir:()=>{const x=_planCarrera.pegar;x.malla=null;planPintar();planArribaDeTodo();document.getElementById('pc-malla')?.focus({preventScroll:true});},
  guardarMalla:()=>planGuardarMalla(),
  borrarMalla:()=>planBorrarMalla(),
  dejarMalla:()=>{_planCarrera.pegar=null;planPintar();planArribaDeTodo();},
  requisitos:()=>planTraerRequisitos(_planCarrera),
  volver:()=>planVolver(),
  // Tocar el ramo abierto lo cierra: en computador la carta sigue a la vista.
  ramo:clave=>_planCarrera.ramo===clave?planVolver():planMostrar(clave),
  usar:()=>planUsarMajor(),
  dejar:()=>planProbarMajor(S.carrera),
  semestres:()=>abrirHistorialHoja(),
  si:clave=>{
    const p=_planCarrera;if(p.si===clave){planVolver();return;}
    p.ademas.clear();planMostrar(clave,'si');
    const x=p.impacto.find(i=>i.clave===clave);
    if(x&&typeof track==='function')track('plan_carrera_si_repruebo',{atraso:x.atraso,min:x.min,max:x.max});
  },
  suponer:()=>{const p=_planCarrera;planSuponer(new Set([p.si,...p.ademas]));},
  normal:()=>planSuponer(new Set()),
  nadie:()=>planPoner('piden',planEnVista(),''),
  nose:()=>planPoner('piden',planEnVista(),null),
  modo:clave=>planGuardar(g=>{g.modo=clave;}),
  carga:signo=>{
    const plan=_planCarrera.plan,[min,max,paso]=planLimitesCarga(plan);
    planGuardar(g=>{
      g.carga=Math.min(max,Math.max(min,plan.opciones.tope+Number(signo)*paso));g.porCreditos=plan.conCreditos;
      if(g.carga===plan.topeNormal){delete g.carga;delete g.porCreditos;} // La normal no se fija: sigue a la malla.
    });
  },
  electivo:signo=>planGuardar(g=>{g.electivos=Math.max(0,Math.min(40,(g.electivos||0)+Number(signo)));}),
  electivos:()=>{
    _planCarrera.abiertos.add('ajustes');planPintar();
    const b=document.querySelector('#pc-raiz [data-pc-id="electivo-mas"]');b?.focus({preventScroll:true});b?.scrollIntoView?.({block:'center'});
  },
  pausa:periodo=>planPoner('pausas',periodo,(planGuardado(planE()).pausas||{})[periodo]?null:true),
  todos:()=>planMarcar(_planCarrera.plan.todos.filter(r=>r.supuesto).map(r=>r.clave),'aprobado',l=>l.length===1?`${l[0].nombre} quedó como aprobado`:`${l.length} ramos quedaron como aprobados`),
  falta:clave=>planMarcar([clave],'falta',([r])=>`${r.nombre} vuelve a tu plan`),
  aprobado:clave=>planMarcar([clave],'aprobado',([r])=>`${r.nombre} quedó como aprobado`),
  agregar:periodo=>_planCarrera.buscar?.periodo===periodo?planVolver():planBuscarRamo(periodo),
  poner:k=>planAgregar(Number(k)),
  quitar:clave=>planQuitar(clave),
  no:clave=>planMarcar([clave],'no',([r])=>`Sacaste ${r.nombre} de tu plan`),
  deshacer:clave=>planMarcar([clave],null,([r])=>`Quitaste lo que marcaste en ${r.nombre}`),
  armar:()=>planArmarHorario(),
};
function planAlTocar(e){
  const b=e.target.closest?.('[data-pc]');
  if(!b){
    const s=e.target.closest?.('summary'),d=s&&s.parentElement,clave=d&&d.dataset.pcPlegable;
    if(clave)_planCarrera.abiertos[d.open?'delete':'add'](clave);
    return;
  }
  if(b.disabled||/^(SELECT|INPUT|TEXTAREA)$/.test(b.tagName))return;
  PLAN_ACCIONES[b.dataset.pc]?.(b.dataset.pcArg);
}
function planAlCambiar(e){
  const c=e.target,p=_planCarrera,clave=planEnVista(),arg=c.dataset.pcArg;
  if(c.dataset.pc==='major'){planProbarMajor(c.value);return;}
  if(clave===null)return;
  if(c.dataset.pc==='ademas'){p.ademas[c.checked?'add':'delete'](arg);planPintar();}
  if(c.dataset.pc==='pide'){
    const pide=new Set(((planGuardado(planE()).piden||{})[clave]||'').split(';').filter(Boolean));
    pide[c.checked?'add':'delete'](arg);planPoner('piden',clave,pide.size?[...pide].join(';'):null);
  }
  if(c.dataset.pc==='dura')planPoner('dura',clave,c.value==='2'?2:null);
  if(c.dataset.pc==='en'&&c.value!=='desde')planMover(clave,c.value||null);
  if(c.dataset.pc==='dicta')planPoner('dicta',clave,c.value==='ambos'?'ambos':Number(c.value));
}
// Lleva los ramos del próximo semestre al armador de siempre.
function planArmarHorario(){
  const plan=_planCarrera.plan,van=plan.tareas.filter((t,i)=>plan.pos[i]===0&&!t.electivo).slice(0,PROXIMO_MAX_RAMOS);
  if(typeof track==='function')track('plan_carrera_armar',{ramos:van.length});
  closeModal();abrirProximoSemestre();
  const oferta=proximoOferta(),dueno=proximoDueno();
  const agregar=()=>{
    const lista=oferta?(oferta.datos()?ofertaSeccionesDeMalla(oferta.datos(),oferta,van.map(t=>t.nombre),[]):[])
      :van.map(t=>({sigla:t.sigla||(proximoEsManual()?t.nombre:null),nombre:t.nombre}));
    const estan=new Set(proximoEsManual()?[]:_proximo.ramos.map(r=>r.sigla));
    lista.filter(r=>r.sigla&&!estan.has(r.sigla)).forEach(r=>proximoAgregar(r.sigla,r.nombre));
    // Lo que la facultad no dicta, o publica con otro nombre, no se pierde callado.
    const sin=oferta&&oferta.datos()?van.length-lista.length:0;
    if(sin>0)showToast(sin===1?'1 ramo de tu plan no aparece en la programación con ese nombre. Búscalo acá.':`${sin} ramos de tu plan no aparecen en la programación con ese nombre. Búscalos acá.`);
  };
  // La programación de una facultad se baja recién al abrir el armador: sin
  // esperarla, los ramos del plan no llegaban la primera vez.
  if(oferta&&!oferta.datos())ofertaSeccionesCargar(oferta).then(d=>{if(d&&proximoDueno()===dueno&&proximoOferta()?.tenant===oferta.tenant)agregar();});
  else agregar();
}
