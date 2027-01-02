// ─── ARMA TU HORARIO EN LA PESTAÑA AGENDA (solo app; Lucas, 2026-12-15) ─────
// Entre semestres la Agenda no tiene nada que mostrar: no hay evaluaciones ni
// clases. Mientras no haya ramos cargados, en la app esa pestaña se llama
// «Arma tu horario» y muestra los planes guardados del armador (Plan A a D),
// la grilla del plan elegido, sus NRC y las casillas de inscrito. Para cambiar
// ramos o secciones se abre el armador de siempre (proximo-semestre.js). Al
// cargar los ramos, la pestaña vuelve a ser la Agenda.
// UC con BuscaCursos y, desde el 2026-12-16, las demás U con el armador a
// mano (armador-manual.js): sus planes no tienen sección ni NRC. Nada se guarda nuevo: lee y marca
// `horariosGuardados` con las mismas funciones del armador.
// Sin listeners en el HTML (data-accion en main, onclick en ios): todo se
// conecta acá, igual en las dos ramas.
let armaHorarioSel=null;
// Una grilla de horario: columnas de días bajo una fila de cabecera.
const ICONO_ARMA_HORARIO=`<span class="nav-icon"><svg class="ic ic-line" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9 9.5V20M15 9.5V20"/></svg><svg class="ic ic-fill" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9 9.5V20M15 9.5V20"/></svg></span>Arma tu horario`;
function armaHorarioActivo(estado=S){
  return !esCuentaProfesor()&&!(typeof modoCentro==='function'&&modoCentro())
    &&!(estado.ramos||[]).length&&typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible();
}
// El plan que se muestra: el elegido, o el último guardado.
function armaHorarioPlan(estado=S){
  const lista=estado===S&&typeof proximoGuardados==='function'?proximoGuardados():Array.isArray(estado.horariosGuardados)?estado.horariosGuardados:[];
  return lista.find(g=>g.id===armaHorarioSel)||lista[lista.length-1]||null;
}
function ajustarPestanaArmaHorario(activo=armaHorarioActivo()){
  const nav=document.getElementById('nav-agenda');
  // Nombre e ícono propios mientras la pestaña es el armador (Lucas 16-12).
  if(nav&&typeof nav.setAttribute==='function'){
    nav.setAttribute('aria-label',activo?'Arma tu horario':'Agenda');
    if(nav.dataset){
      if(activo&&nav.dataset.armaHorario!=='1'){nav.dataset.iconoAgenda=nav.innerHTML;nav.innerHTML=ICONO_ARMA_HORARIO;nav.dataset.armaHorario='1';}
      else if(!activo&&nav.dataset.armaHorario==='1'){nav.innerHTML=nav.dataset.iconoAgenda||nav.innerHTML;nav.dataset.armaHorario='';}
    }
  }
  const pantalla=document.getElementById('screen-agenda');
  if(typeof pantalla?.classList?.toggle==='function')pantalla.classList.toggle('arma-horario',activo);
  const titulo=typeof document.querySelector==='function'?document.querySelector('#screen-agenda .topbar .brand-word'):null;
  if(titulo)titulo.textContent=activo?'Arma tu horario':'Agenda';
  const exportar=document.getElementById('agenda-export-btn');
  if(activo&&exportar&&exportar.style)exportar.style.display='none';
}
function armaHorarioCaja(){
  let caja=document.getElementById('arma-horario');
  const scroll=typeof document.querySelector==='function'?document.querySelector('#screen-agenda .scroll'):null;
  if(!caja&&scroll&&typeof scroll.insertAdjacentHTML==='function'){
    scroll.insertAdjacentHTML('afterbegin','<section id="arma-horario" class="arma-horario-cuerpo" aria-label="Arma tu horario"></section>');
    caja=document.getElementById('arma-horario');
  }
  return caja;
}
function armaHorarioNuevo(){
  if(typeof track==='function')track('arma_horario_nuevo',{});
  proximoGuardarPendiente();armadorManualGuardarPendiente();
  const volver=proximoVueltaBorrador();
  _proximo=proximoEstadoInicial(proximoDueno(),true);
  if(typeof armadorManualDisponible==='function'&&armadorManualDisponible())_manual=armadorManualEstado(proximoDueno());
  abrirProximoSemestre();
  volver?.();
}
function armaHorarioCambiar(id){
  abrirProximoSemestre();
  if(id&&typeof proximoAbrirGuardado==='function')proximoAbrirGuardado(id);
}
async function armaHorarioCopiarTodos(g){
  const texto=g.ramos.filter(r=>r.nrc).map(r=>`${r.sigla} NRC ${r.nrc}`).join('\n');
  try{await navigator.clipboard.writeText(texto);showToast('NRC copiados');}catch(e){showToast('No se pudo copiar');}
}
function tomaEsHoy(){
  const prox=typeof proximaToma==='function'?proximaToma():null;
  return !!prox&&prox.fecha===fechaHorarioChile(new Date());
}
// Copiar los NRC y marcar lo inscrito: en la pestaña del teléfono y en el
// armador a mano, que en computador no tenía dónde marcarlo.
function armaHorarioInscripcionHTML(g,c=proximoComboDeGuardado(g)){
  const orden=g.ramos.map(r=>r.sigla),inscritos=new Set(Array.isArray(g.inscritos)?g.inscritos:[]),hayNrc=!ofertaSinNrc()&&g.ramos.some(r=>r.nrc);
  const listos=g.ramos.filter(r=>inscritos.has(r.sigla)).length;
  return `<h3 class="ah-sub">Inscripción</h3>
      <p class="ah-progreso px-num" role="status">${listos?(listos===g.ramos.length?`Listo: ${listos} de ${g.ramos.length} inscritos`:`${listos} de ${g.ramos.length} inscritos`):(!hayNrc?'Marca cada ramo cuando quede inscrito.':'Copia cada NRC y marca el ramo cuando quede inscrito.')}</p>
      ${g.manual?'':proximoCuposHTML(proximoFilasDeGuardado(g))}
      <ul class="ah-ramos">${g.ramos.map((r,i)=>`<li class="ah-ramo${inscritos.has(r.sigla)?' hecho':''}">
        <input type="checkbox" class="px-inscrito" id="ah-ins-${i}" data-ah-ins="${esc(r.sigla)}" data-ah-i="${i}" ${inscritos.has(r.sigla)?'checked':''}/>
        <label for="ah-ins-${i}"><span class="px-color ${proximoClaseColor(r.sigla,orden)}" aria-hidden="true"></span><span class="ah-ramo-nombre">${esc(r.nombre||r.sigla)}</span>${g.manual?(r.sigla!==armadorManualClave('',r.nombre)?`<span class="ah-ramo-meta px-num">${esc(r.sigla)}${Number.isInteger(r.seccion)?` · Secc. ${r.seccion}`:''}</span>`:''):`<span class="ah-ramo-meta px-num">${esc(r.sigla)} · Secc. ${esc(r.seccion)}</span><span class="ah-ramo-meta px-num">${esc(armaHorarioCuposTexto(c.ramos[i]).slice(3))}</span>`}</label>
        ${!hayNrc||!r.nrc?'':`<button type="button" class="px-nrc-btn px-num" data-ah-nrc="${esc(r.nrc)}" data-ah-sigla="${esc(r.sigla)}" aria-label="Copiar NRC ${esc(r.nrc)} de ${esc(r.sigla)}"><span class="px-nrc-texto">NRC ${esc(r.nrc)}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button>`}${g.manual||inscritos.has(r.sigla)?'':armaHorarioRespaldoHTML(g,c.ramos[i])}</li>`).join('')}</ul>
      ${c.avisos.length?`<ul class="px-avisos">${c.avisos.map(a=>`<li>${esc(proximoAvisoHorario(a))}</li>`).join('')}</ul>`:''}
      ${!hayNrc?'':'<button type="button" class="btn-cancel ah-copiar" data-ah-copiar>Copiar todos los NRC</button>'}`;
}
function armaHorarioConectarInscripcion(caja,g,repintar){
  caja.querySelector('[data-ah-copiar]')?.addEventListener('click',()=>armaHorarioCopiarTodos(g));
  caja.querySelectorAll('[data-ah-nrc]').forEach(b=>b.addEventListener('click',()=>proximoCopiarUno(b.dataset.ahNrc,b.dataset.ahSigla,b)));
  caja.querySelectorAll('[data-ah-ins]').forEach(x=>x.addEventListener('change',()=>{proximoMarcarInscrito(g.id,x.dataset.ahIns,x.checked);repintar();
    document.getElementById('ah-ins-'+x.dataset.ahI)?.focus();}));
}
// Lo que identifica a un control de la caja antes y después de repintarla.
function armaHorarioClaveFoco(x){return JSON.stringify([x.tagName,x.id,x.getAttribute('href'),{...x.dataset}]);}
// Repinta una caja sin perder el control enfocado, si después sigue existiendo.
function armadorPintarCaja(caja,html){
  if(!caja)return;
  const a=document.activeElement,clave=a&&a!==caja&&caja.contains?.(a)?armaHorarioClaveFoco(a):null;
  caja.innerHTML=html;
  if(clave)[...caja.querySelectorAll('button,input,select,a,summary')].find(x=>armaHorarioClaveFoco(x)===clave)?.focus({preventScroll:true});
}
// La barra de la app se pliega a íconos y la pantalla usa todo el ancho mientras
// se arma el horario en computador. Va como clase de <body>, no con :has(), que
// obliga a revisar los estilos de toda la página en cada cambio.
function reflejarArmador(tab=currentTab){
  if(typeof document.body?.classList?.toggle==='function')document.body.classList.toggle('con-armador',tab==='agenda'&&armaHorarioActivo()&&typeof proximoEsAncho==='function'&&proximoEsAncho());
}
function pintarArmaHorario(){
  const activo=armaHorarioActivo();
  reflejarArmador();
  ajustarPestanaArmaHorario(activo);
  if(!activo){
    // Sin esto, el armador incrustado dejaría sus ids repetidos al abrirlo como ventana.
    const vieja=document.getElementById('arma-horario');if(vieja&&vieja.innerHTML)vieja.innerHTML='';
    return false;
  }
  const caja=armaHorarioCaja();if(!caja||typeof caja.querySelectorAll!=='function')return true;
  // En computador la pestaña ES el armador de tres columnas, no un resumen
  // que abre una ventana que solo se cierra con la X (Lucas 16-12).
  const ancho=typeof proximoEsAncho==='function'&&proximoEsAncho()&&typeof proximoIncrustar==='function';
  if(typeof caja.classList?.toggle==='function')caja.classList.toggle('ah-ancho',ancho);
  if(ancho){proximoIncrustar(caja);return true;}
  const lista=proximoGuardados(),g=armaHorarioPlan();
  const periodo=g?.periodo||proximoPeriodo();
  const segmentos=lista.length?`<div class="ah-planes" role="group" aria-label="Planes guardados">${lista.map(x=>`<button type="button" class="ah-plan" data-ah-plan="${esc(x.id)}" aria-pressed="${x===g}">${esc(x.nombre)}</button>`).join('')}
    ${lista.length<PROXIMO_MAX_GUARDADOS?'<button type="button" class="ah-plan ah-nuevo" data-ah-nuevo>+ Nuevo</button>':''}</div>`:'';
  let cuerpo;
  const manual=typeof armadorManualDisponible==='function'&&armadorManualDisponible();
  if(!g){
    // Empezado el semestre, lo que se arma ya no es «el próximo».
    const titulo=periodo===periodoActual()?`Arma tu horario de ${esc(periodo)}`:'Arma tu próximo semestre';
    cuerpo=`<div class="ah-vacio"><h2>${titulo}</h2><p>${manual?`Elige tus ramos de ${esc(periodo)} del catálogo y ubícalos en ${armadorManualGrillaTexto()}.`:`Elige tus ramos de ${esc(periodo)}: te decimos si cumples los requisitos y armamos horarios sin topes.`} Guarda hasta cuatro planes, del A al D.</p>
      <button type="button" class="ah-principal" data-ah-nuevo>Elegir mis ramos</button></div>`;
  }else{
    const c=proximoComboDeGuardado(g),orden=g.ramos.map(r=>r.sigla);
    const horario=`<div class="ah-grilla">${proximoGrillaHTML(c,{grande:true,orden,etiqueta:g.manual?armadorManualEtiquetas(g):null})}</div>
      <button type="button" class="ah-principal" data-ah-cambiar>${g.manual?'Cambiar ramos u horario':'Cambiar ramos o secciones'}</button>
      <button type="button" class="btn-cancel ah-compartir" data-ah-compartir>Compartir con mi grupo</button>`;
    const inscripcion=armaHorarioInscripcionHTML(g,c);
    // El día de la toma lo primero son los NRC y las casillas; la grilla, debajo.
    cuerpo=`<button type="button" class="ar-mas ah-mas" data-ah-mas aria-haspopup="menu" aria-expanded="false" aria-label="Más acciones de ${esc(g.nombre)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button><h2 class="ah-titulo">${esc(g.nombre)}<span class="px-resumen px-num">${esc(g.periodo)} · ${proximoResumen(c)}</span></h2>
      ${tomaEsHoy()?inscripcion+horario:horario+inscripcion}`;
  }
  // Repintar (al elegir un plan o cuando llegan los cupos) borra el control
  // enfocado: si sigue existiendo, el foco vuelve a él; si estaba fuera, no se toca.
  const enfocado=document.activeElement,claveFoco=enfocado&&enfocado!==caja&&caja.contains(enfocado)?armaHorarioClaveFoco(enfocado):null;
  caja.innerHTML=`${segmentos}${cuerpo}${typeof enAppNativa==='function'&&enAppNativa()?'<p class="ah-nota">El armador es más cómodo en un computador: entra a gradehub.cl con tu cuenta.</p>':''}`;
  caja.querySelectorAll('[data-ah-plan]').forEach(b=>b.addEventListener('click',()=>{armaHorarioSel=b.dataset.ahPlan;pintarArmaHorario();}));
  caja.querySelectorAll('[data-ah-nuevo]').forEach(b=>b.addEventListener('click',armaHorarioNuevo));
  caja.querySelector('[data-ah-mas]')?.addEventListener('click',e=>abrirMenuPlan(e.currentTarget,g));
  caja.querySelector('[data-ah-cambiar]')?.addEventListener('click',()=>armaHorarioCambiar(g?.id));
  caja.querySelector('[data-ah-compartir]')?.addEventListener('click',()=>compartirPlanGuardado(g,'pestana'));
  if(g)armaHorarioConectarInscripcion(caja,g,pintarArmaHorario);
  if(claveFoco)[...caja.querySelectorAll('button,input,a')].find(x=>armaHorarioClaveFoco(x)===claveFoco)?.focus({preventScroll:true});
  if(g&&!g.manual)armaHorarioTraerCupos(g);
  return true;
}
// Lo que hace falta en plena toma si la sección ya no tiene cupo, sin salir de
// la pestaña: las del mismo horario, el plan B y «Se llenó».
function armaHorarioRespaldoHTML(g,r){
  if(!r)return '';
  const boton=(nrc,sigla,seccion)=>ofertaSinNrc()?'':`<button type="button" class="px-nrc-btn px-num" data-ah-nrc="${esc(nrc)}" data-ah-sigla="${esc(sigla)}" aria-label="Copiar NRC ${esc(nrc)} de ${esc(sigla)}, sección ${esc(seccion)}"><span class="px-nrc-texto">NRC ${esc(nrc)}</span></button>`;
  return `<div class="ah-respaldo">${proximoReservasHTML(r.sigla,r.secciones[0].nrc)}${proximoRespaldoHTML(r.sigla,r.secciones.slice(1),r.planB||[],boton)}${proximoLlenaBotonHTML(r.sigla,r.secciones[0],g.id)}</div>`;
}
// Cupos de ahora de la sección del plan (revisión de la toma 2027-1, 21-12):
// el día de la toma el plan guardado decía «Secc. 1» aunque ya no tuviera cupos.
function armaHorarioCuposTexto(r){
  const s=r&&r.secciones&&r.secciones[0];
  if(!s)return '';
  if(proximoEstaLlena(s.nrc))return ' · llena';
  if(s.noEsta)return ' · ya no está';
  return proximoCuposTexto(s.cupos,r.sigla,s.nrc);
}
// Trae la oferta de las siglas del plan si es del período que se arma y está
// vieja; al llegar, repinta. Un intento por minuto como máximo, para que un
// error de red no quede pidiendo en cada repintado.
let _ahCuposIntento=0;
function armaHorarioTraerCupos(g){
  if(typeof proximoCargarSecciones!=='function'||g.periodo!==proximoPeriodo())return;
  const dueno=proximoDueno();
  if(_proximo.dueno!==dueno)_proximo=proximoEstadoInicial(dueno);
  const plan=_proximo,siglas=g.ramos.map(r=>r.sigla).filter(s=>!proximoSeccionesFrescas(plan,g.periodo,s));
  // Sin cliente todavía (la app recién abre) no cuenta como intento.
  if(!siglas.length||Date.now()-_ahCuposIntento<60e3||(!proximoOferta()&&!proximoCliente()))return;
  _ahCuposIntento=Date.now();
  proximoCargarSecciones(plan,g.periodo,siglas).then(()=>{
    if(plan!==_proximo||!armaHorarioActivo()||armaHorarioPlan()?.id!==g.id)return;
    if(siglas.some(s=>proximoTieneSecciones(plan,g.periodo,s)))pintarArmaHorario();
  });
}
