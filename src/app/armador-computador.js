// ─── EL ARMADOR EN COMPUTADOR: LO QUE COMPARTEN SUS DOS FORMAS ──────────────
// Con las secciones publicadas (proximo-semestre.js) o a mano (armador-manual.js),
// desde 1200 px la pantalla es una sola (Lucas, 2026-12-28: «desordenado… no dejes
// ningún botón al azar»). Cada zona responde una pregunta y cada botón tiene un
// lugar fijo:
//   barra      qué plan estoy viendo y qué hago con él (guardar, compartir, «···»)
//   izquierda  qué ramos agrego y cómo quiero el horario
//   centro     cómo queda la semana
//   derecha    los ramos elegidos o, con el plan guardado, su inscripción
// El teléfono no pasa por acá. HIG: Toolbars, Segmented controls, Menus.

// ── Barra ───────────────────────────────────────────────────────────────────
// `ventana`: con ramos en curso el armador se abre encima y lleva su X.
function armadorBarraHTML(ventana=false){
  return `<header class="px-cab"><h2 class="modal-title">Arma tu horario <span class="am-periodo px-num">${esc(proximoPeriodo())}</span></h2>
    <div id="px-planes"></div><div id="px-acciones"></div>
    ${ventana?'<button type="button" class="px-cerrar" aria-label="Cerrar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>':''}</header>`;
}
function armadorPestanaHTML(x,activa,cambia=false){
  return `<button type="button" class="ah-plan" data-bar="plan" data-id="${esc(x.id)}" aria-pressed="${activa}">${esc(x.nombre)}${cambia?' <span class="ah-borrador">sin guardar</span>':''}</button>`;
}
// Los planes, con el que se está armando aunque todavía no se guarde.
// `rearma`: el que se está rehaciendo tras llenarse una sección; sigue siendo ese plan.
function armadorPlanesHTML(g,rearma=null){
  const lista=proximoGuardados(),cabe=lista.length<PROXIMO_MAX_GUARDADOS;
  return `<div class="ah-planes" role="group" aria-label="Planes">${lista.map(x=>armadorPestanaHTML(x,x===g||x===rearma,x===rearma)).join('')}
    ${!g&&!rearma?`<button type="button" class="ah-plan" aria-pressed="true">${cabe?esc(proximoNombreLibre()):'Borrador'} <span class="ah-borrador">sin guardar</span></button>`:cabe?'<button type="button" class="ah-plan ah-nuevo" data-bar="nuevo" aria-pressed="false">+ Nuevo</button>':''}</div>`;
}
// Repinta una caja sin perder el control enfocado, si después sigue existiendo.
function armadorPintarCaja(caja,html){
  if(!caja)return;
  const a=document.activeElement,clave=a&&a!==caja&&caja.contains?.(a)?armaHorarioClaveFoco(a):null;
  caja.innerHTML=html;
  if(clave)[...caja.querySelectorAll('button,input,select,a,summary')].find(x=>armaHorarioClaveFoco(x)===clave)?.focus({preventScroll:true});
}
// Lo que hay a la vista: `plan` guardado (o null), si tiene `cambios` sin guardar,
// si `hay` horario, el plan que `rearma` tras llenarse una sección y sus `nrc`.
let _armadorBarra={};
function armadorPintarBarra(b){
  _armadorBarra=b;
  const planes=document.getElementById('px-planes'),caja=document.getElementById('px-acciones');
  if(!planes||!caja)return;
  // Mientras se cambia el nombre no se le quita el campo.
  if(!planes.querySelector?.('input'))armadorPintarCaja(planes,armadorPlanesHTML(b.plan,b.rearma));
  const listo=!!b.plan&&!b.cambios,no=b.hay?'':' aria-disabled="true"';
  armadorPintarCaja(caja,`${b.plan||(b.nrc?.length&&!ofertaSinNrc())?'<button type="button" class="ar-mas" data-bar="mas" aria-haspopup="menu" aria-expanded="false" aria-label="Más acciones del plan"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>':''}
    <button type="button" class="btn-cancel" data-bar="compartir"${no}>Compartir</button>
    <button type="button" class="ah-principal${listo?' ar-listo':''}" data-bar="guardar"${listo?' aria-disabled="true"':no}>${listo?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Guardado':b.rearma?`Actualizar ${esc(b.rearma.nombre)}`:b.plan?'Guardar cambios':'Guardar'}</button>`);
}
function armadorBarraMenu(boton){
  const b=_armadorBarra,manual=proximoEsManual(),n=ofertaSinNrc()?0:b.nrc?.length;
  abrirMenu(boton,[
    ...(b.plan?[{texto:'Renombrar plan',accion:()=>armadorRenombrar(b.plan.id)}]:[]),
    ...(b.rearma?[{texto:'Guardar como otro plan',accion:()=>proximoGuardarHorario(_proximoMira.i)}]:[]),
    ...(n?[{texto:n>1?'Copiar todos los NRC':'Copiar el NRC',accion:()=>armaHorarioCopiarTodos({ramos:b.nrc})}]:[]),
    ...(b.plan?['sep',{texto:'Borrar plan',peligro:true,accion:()=>manual?armadorManualBorrar(b.plan.id):proximoBorrarGuardado(b.plan.id)}]:[]),
  ]);
}
// El nombre se cambia donde se lee: en su pestaña.
function armadorRenombrar(id){
  const g=proximoGuardados().find(x=>x.id===id),planes=document.getElementById('px-planes'),pestana=planes?.querySelector('[aria-pressed="true"]');
  if(!g||!pestana)return;
  pestana.outerHTML=`<input type="text" class="ar-nombre" aria-label="Nombre del plan" maxlength="60" value="${esc(g.nombre)}" autocomplete="off"/>`;
  const campo=planes.querySelector('.ar-nombre');
  let terminado=false;
  const terminar=(guardar,volver)=>{
    if(terminado)return;
    terminado=true;
    const nombre=String(campo.value||'').replace(/\s+/g,' ').trim().slice(0,60);
    if(guardar&&nombre&&nombre!==g.nombre){S.horariosGuardados=proximoGuardados().map(x=>x.id===id?{...x,nombre}:x);save();}
    // Solo cambia su pestaña: si salió del campo tocando otro botón, repintarlo
    // todo se comería ese toque.
    campo.outerHTML=armadorPestanaHTML(proximoGuardados().find(x=>x.id===id)||g,true);
    if(volver)document.querySelector('#px-acciones [data-bar="mas"]')?.focus();
  };
  campo.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();terminar(true,true);}
    // Cancela solo el nombre: sin frenarlo, el Escape global cierra la ventana.
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();terminar(false,true);}
  });
  campo.addEventListener('blur',()=>terminar(true,false));
  campo.focus();campo.select();
}
function armadorBarraTocar(b){
  const {bar,id}=b.dataset,manual=proximoEsManual(),e=_armadorBarra;
  if(bar==='plan')manual?armadorManualAbrirGuardado(id):proximoAbrirGuardado(id);
  else if(bar==='nuevo')manual?armadorManualNuevo():proximoPlanNuevo();
  else if(bar==='mas')armadorBarraMenu(b);
  else if(bar==='lado')armadorPintarLado(e.plan&&!e.cambios?e.plan:null,b.dataset.lado);
  // Sin horario, el botón dice qué falta en vez de quedarse mudo.
  else if(!e.hay)showToast(manual?'Ubica al menos un ramo en la grilla':'Primero agrega ramos para tener un horario');
  else if(bar==='compartir')manual?armadorManualCompartir():proximoCompartirHorario(_proximoMira.i);
  else if(bar==='guardar'&&!(e.plan&&!e.cambios))manual?armadorManualGuardar():proximoGuardarHorario(_proximoMira.i,e.rearma?.id||null);
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-bar]'):null;
  if(b)armadorBarraTocar(b);
});

// ── Columnas ────────────────────────────────────────────────────────────────
// Buscar ramos o configurar el horario, con las dos siempre a un toque (Lucas, 2026-12-26).
function armadorIzquierdaHTML(buscador){
  return `<section class="px-col px-col-buscar" data-vista="${_proximo.vista}" aria-label="Ramos y configuración">
          <div class="px-seg" role="group" aria-label="Qué ver en esta columna"><button type="button" data-seg="ramos">Buscar ramos</button><button type="button" data-seg="ajustes">Configurar</button></div>
          <div class="px-v-ramos">${buscador}</div>
          <div class="px-v-ajustes" id="px-ajustes"></div>
        </section>`;
}
function armadorDerechaHTML(lista){
  return `<section class="px-col px-col-ramos" aria-labelledby="px-ramos-titulo">
          <h3 class="px-col-titulo" id="px-ramos-titulo">Tus ramos</h3>
          <div id="px-lado"></div>
          <div class="ar-v-ramos"><div id="px-cuantos"></div>${lista}</div>
          <div class="ar-v-inscripcion am-inscripcion"></div>
        </section>`;
}
// Con el plan guardado, la derecha alterna entre los ramos y su inscripción. El
// día de la toma, o si ya marcó alguno, parte por la inscripción.
let _armadorLado={plan:null,ver:null};
function armadorPintarLado(g,ver=null){
  const col=document.querySelector('.px-col-ramos'),seg=document.getElementById('px-lado');
  if(!col||!seg)return;
  if(ver&&g)_armadorLado={plan:g.id,ver};
  const n=g?g.ramos.filter(r=>(g.inscritos||[]).includes(r.sigla)).length:0;
  const lado=!g?'ramos':_armadorLado.plan===g.id?_armadorLado.ver:n||tomaEsHoy()?'inscripcion':'ramos';
  // Una vez abierto, marcar el primer inscrito no le cambia la columna.
  if(g)_armadorLado={plan:g.id,ver:lado};
  col.dataset.lado=lado;col.dataset.plan=g?'si':'';
  const op=(k,t,x)=>`<button type="button" data-bar="lado" data-lado="${k}" aria-pressed="${lado===k}">${t} <span class="px-num ar-n">${x}</span></button>`;
  armadorPintarCaja(seg,g?`<div class="px-seg" role="group" aria-label="Qué ver de este plan">${op('ramos','Ramos',g.ramos.length)}${op('inscripcion','Inscripción',`${n} de ${g.ramos.length}`)}</div>`:'');
  const zona=col.querySelector('.ar-v-inscripcion');
  if(!zona)return;
  if(!g||lado!=='inscripcion'){zona.innerHTML='';return;}
  armadorPintarCaja(zona,(proximoOptimiza()?optOrdenGuardadoHTML(g):'')+armaHorarioInscripcionHTML(g));
  armaHorarioConectarInscripcion(zona,g,()=>armadorPintarLado(proximoGuardados().find(x=>x.id===g.id)||null));
}

// ── Un ramo elegido ─────────────────────────────────────────────────────────
// Cerrada dice lo que se necesita para decidir; abierta, lo demás. Notas y
// opiniones y el NRC quedan a un toque en todas (Lucas 19-12 y 20-12).
// `elegir` y `quitar`: los atributos con que escucha cada armador.
function armadorTarjetaHTML({r,color,meta,abierta,elegir,quitar,opiniones='',nrc='',extra='',cuerpo=''}){
  const nombre=r.nombre||r.sigla;
  const linea=[opiniones?`<button type="button" class="px-enlace" ${opiniones}>Notas y opiniones<span class="px-oculto"> de ${esc(nombre)}</span></button>`:'',nrc,extra].filter(Boolean).join('');
  return `<li class="am-ramo${abierta?' am-activo':''}">
      <button type="button" class="am-ramo-elegir" ${elegir} aria-expanded="${abierta}">
        <span class="px-color ${color}" aria-hidden="true"></span>
        <span class="am-ramo-texto"><span class="am-ramo-nombre">${esc(nombre)}</span>${meta.filter(Boolean).map(x=>`<span class="am-ramo-meta px-num">${esc(x)}</span>`).join('')}</span>
      </button>
      <button type="button" class="px-quitar" ${quitar} aria-label="Quitar ${esc(nombre)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      ${abierta?'':armadorAlertaHTML(r)}${linea?`<div class="ar-linea">${linea}</div>`:''}${abierta&&cuerpo?`<div class="am-ramo-datos">${cuerpo}</div>`:''}</li>`;
}
// Con la tarjeta cerrada solo se avisa lo que puede impedir tomarlo.
function armadorAlertaHTML(r){
  if(proximoOferta()||!_proximo.requisitos.has(r.sigla))return '';
  const ev=proximoEvaluar(r.sigla),a=proximoAvisoRequisito(ev),no=proximoTieneSecciones(_proximo,proximoPeriodo(),r.sigla)?'':avisoDictacionUC(r.sigla,proximoPeriodo());
  const t=no||(['borde','falta'].includes(a.tono)?a.titulo:'');
  return t?`<p class="px-req px-${no?'borde':a.tono}"><span class="px-punto" aria-hidden="true"></span>${esc(t)}</p>${no?'':proximoYaAprobadoHTML(r.sigla,ev)}`:'';
}
function armadorHayOpiniones(){return typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles();}
// Los ramos del armador con secciones, con la que lleva cada uno en lo que se mira.
function armadorTarjetasHTML(){
  const {c,g,i,planB={}}=_proximoMira,orden=g?g.ramos.map(r=>r.sigla):proximoUnidades();
  return proximoListaHTML(r=>{
    const x=c?.ramos.find(y=>y.sigla===r.sigla),s=x?.secciones[0],abierta=_proximo.activo===r.sigla,args=argsAccion(String(r.sigla));
    const que=!s?(c?proximoTieneSecciones(_proximo,proximoPeriodo(),r.sigla)?'Fuera de este horario':'Sin secciones':''):proximoEstaLlena(s.nrc)||s.noEsta?proximoSeccionTexto(s,r.sigla):`Secc.\u00a0${s.seccion}${proximoCuposTexto(s.cupos,r.sigla,s.nrc).replace(/(\S) (?=\d|cupo|libre|reserv)/g,'$1\u00a0')}`;
    const meta=[[r.nombre?r.sigla:'',que].filter(Boolean).join(' · '),(s?.profesores||[]).filter(p=>p&&!/^sin informar$/i.test(p)).join(', ')];
    return armadorTarjetaHTML({r,color:proximoClaseColor(r.sigla,orden),meta,abierta,elegir:`data-accion="proximoElegirRamo" data-args="${args}"`,quitar:`data-accion="proximoQuitar" data-args="${args}"`,
      opiniones:armadorHayOpiniones()?`data-accion="proximoVerOpiniones" data-args="${args}"`:'',
      nrc:s?proximoNrcBoton(s.nrc,r.sigla,s.seccion):'',extra:!g&&proximoOptimiza()?optSeguroHTML(r.sigla):'',
      cuerpo:abierta?proximoRamoDatosHTML(r)+(x?proximoSeccionDatosHTML(c,x,g,(g?x.planB:planB[r.sigla])||[]):''):''});
  });
}
function proximoElegirRamo(sigla){
  _proximo.activo=_proximo.activo===sigla?null:sigla;
  proximoPintarRamos();
}
