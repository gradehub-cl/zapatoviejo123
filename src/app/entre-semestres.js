// ─── ENTRE SEMESTRES EN INICIO (solo app; Lucas, 2026-12-15) ────────────────
// Recién archivado el semestre, Inicio decía «Agrega tu primer ramo» como a
// alguien nuevo. Ahora muestra los pasos hasta el semestre siguiente: semestre
// archivado, armar el horario, inscribir y cargar los ramos. Cada paso se
// marca con lo que ya hay guardado (horarios del armador, casillas de
// inscritos) o falta (notas finales); nada se guarda nuevo. Abajo de Inicio, siempre, el gráfico de
// promedio por semestre que antes vivía en Estadísticas.
// Sin listeners en el HTML (data-accion en main, onclick en ios): los botones
// se conectan acá, igual en las dos ramas.

const ENTRE_SEMESTRES_DIAS=150;
function entreSemestresDisponible(estado=S,ahora=Date.now()){
  // App y web (Lucas 16-12: «prende todo»).
  if(esCuentaProfesor())return false;
  if((estado.ramos||[]).length||(typeof enVerano==='function'&&enVerano()))return false;
  const h=(estado.historial||[])[0],t=Number(h&&h.archivedAt);
  return !!(h&&Array.isArray(h.ramos)&&Number.isFinite(t)&&ahora-t<=ENTRE_SEMESTRES_DIAS*864e5);
}
// Ramos del semestre recién archivado que quedaron sin nota final. Archivar
// dice «Cuando la tengas, agrégala», pero después Inicio no lo recordaba.
function ramosSinFinalEntreSemestres(estado=S){
  const h=(estado.historial||[])[0];
  return h&&Array.isArray(h.ramos)?h.ramos.filter(r=>cierreRamoIncompleto(r,h.ramos)):[];
}
// Con un plan guardado y nada marcado como inscrito, lo que toca es la toma:
// cargar los ramos antes saca de «Entre semestres» y esconde «Arma tu horario»
// justo cuando se necesita. Pasadas las tomas anotadas, o empezado el semestre,
// vuelve a tocar cargar. Devuelve el plan, o null.
function planPorInscribir(estado=S,ahora=Date.now()){
  const plan=typeof planParaTomas==='function'?planParaTomas(estado):null;
  if(!plan||!(plan.ramos||[]).length||plan.periodo===semester())return null;
  // Con parte inscrita se sigue mientras quede otra toma (o la temporada, si no
  // anotó ninguna): «Cargar» trae solo lo marcado y saca de la toma a la mitad.
  const listos=(plan.inscritos||[]).length;
  if(listos>=plan.ramos.length)return null;
  if(tomasOrdenadas(estado,ahora).length)return proximaToma(estado,ahora)?plan:null;
  return listos&&!tomasTemporada(new Date(ahora))?null:plan;
}
// Los cuatro pasos, como datos: la pantalla solo los dibuja. Función pura.
function pasosEntreSemestres(estado=S,empezado=semestreEmpezadoSinRamos(estado)?periodoActual():null){
  // Solo los planes del semestre que viene: los del anterior siguen guardados y
  // marcaban «Arma tu horario» e «Inscribe tus ramos» como hechos.
  const h=(estado.historial||[])[0]||{},guardados=typeof planesProximoSemestre==='function'?planesProximoSemestre(estado):[];
  const armado=guardados.length>0,porInscribir=planPorInscribir(estado),parte=porInscribir?(porInscribir.inscritos||[]).length:0;
  const inscrito=!porInscribir&&guardados.some(g=>Array.isArray(g.inscritos)&&g.inscritos.length);
  const prom=typeof gpaHistorial==='function'?gpaHistorial(h):null,n=(h.ramos||[]).length,faltan=ramosSinFinalEntreSemestres(estado).length;
  // Solo la UC trae requisitos y secciones; en las otras se arma a mano. El NRC
  // se nombra si algún plan lo trae.
  const manual=typeof armadorManualDisponible==='function'&&armadorManualDisponible(estado);
  const conNrc=!OFERTAS_SECCIONES[estado.tenant]?.sinNrc&&(guardados.length?guardados.some(g=>g&&(g.ramos||[]).some(r=>r&&r.nrc)):!manual);
  const cargar=typeof horarioGuardadoParaCargar==='function'&&estado===S?horarioGuardadoParaCargar():null;
  const pasos=[
    {clave:'archivado',hecho:true,titulo:/^\d{4}-[12]$/.test(h.label||'')||!h.label?`Semestre ${h.label||'anterior'} archivado`:`${h.label} archivado`,
      detalle:[prom!==null&&prom!==undefined?`Promedio ${fmtPromedioGeneral(prom)}`:'',faltan&&faltan<n?`con ${n-faltan} de ${n} ramos`:`${n} ramo${n===1?'':'s'}`].filter(Boolean).join(faltan&&faltan<n?' ':' · ')},
    {clave:'armar',hecho:armado,titulo:'Arma tu horario',detalle:armado?`${guardados.length===1?'1 plan guardado':guardados.length+' planes guardados'}`:manual?`Elige tus ramos y ubícalos en ${armadorManualGrillaTexto(estado)}.`:'Ramos de tu malla, requisitos y secciones sin topes.'},
    {clave:'inscribir',hecho:inscrito,titulo:'Inscribe tus ramos',detalle:parte?`${parte} de ${porInscribir.ramos.length} inscritos. Sigue con los que faltan.`:conNrc?'Copia los NRC y marca los que quedaron inscritos.':'Marca en tu plan los que quedaron inscritos.'},
    {clave:'cargar',hecho:false,titulo:'Carga tus ramos',detalle:'Con un toque, desde tu horario guardado.'},
  ];
  // Empezadas las clases, armar e inscribir ya pasaron: queda cargar los ramos.
  return empezado?[pasos[0],{clave:'cargar',hecho:false,titulo:`Carga tus ramos de ${empezado}`,
    detalle:cargar?`${cargar.ramos.length===1?'1 ramo':cargar.ramos.length+' ramos'} de tu ${cargar.nombre}, con sus clases.`
      :armado?'Marca en tu plan los que quedaron inscritos y cárgalos con sus clases.'
      :typeof fuenteHorarioFoto==='function'&&fuenteHorarioFoto()?'Sube tu horario y quedan con sus clases, o elígelos de la lista.':'Elígelos de la lista de tu universidad.'}]:pasos;
}
// La acción principal del paso que toca. Una sola por pantalla (HIG).
function accionEntreSemestres(estado=S){
  const plan=typeof horarioGuardadoParaCargar==='function'?horarioGuardadoParaCargar():null;
  const porInscribir=planPorInscribir(estado);
  if(porInscribir)return {paso:'inscribir',texto:`Ver mi ${porInscribir.nombre}`,cargar:plan?((porInscribir.inscritos||[]).length?`Cargar solo ${plan.ramos.length===1?'el inscrito':'los '+plan.ramos.length+' inscritos'}`:`Cargar mis ramos de ${plan.periodo}`):'',hacer:()=>abrirPlanDeToma()};
  if(plan)return {paso:'cargar',texto:`Cargar mis ramos de ${plan.periodo}`,hacer:()=>cargarHorarioGuardado()};
  // Con el semestre ya empezado: sus planes, si guardó varios y no marcó
  // ninguno; si no, el horario del portal o la lista de ramos.
  if(semestreEmpezadoSinRamos(estado)){
    const actual=periodoActual();
    if((estado.horariosGuardados||[]).some(g=>g&&g.periodo===actual&&(g.ramos||[]).length)&&typeof armaHorarioActivo==='function'&&armaHorarioActivo(estado))
      return {paso:'cargar',texto:'Ver mis planes',hacer:()=>showTab('agenda')};
    if(typeof fuenteHorarioFoto==='function'&&fuenteHorarioFoto())return {paso:'cargar',texto:'Subir mi horario',hacer:()=>abrirImportarHorarioBuscacursos()};
    return {paso:'cargar',texto:'Agregar mis ramos',hacer:()=>openAddRamoModal()};
  }
  if(typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible())return {paso:'armar',texto:'Arma tu próximo semestre',hacer:()=>abrirProximoSemestre()};
  if(typeof fuenteHorarioFoto==='function'&&fuenteHorarioFoto())return {paso:'armar',texto:'Subir mi horario',hacer:()=>abrirImportarHorarioBuscacursos()};
  return {paso:'armar',texto:'Agregar mis ramos',hacer:()=>openAddRamoModal()};
}
// Con un ramo sin nota final se abre su nota; con varios, se elige cuál.
// Al guardar una se vuelve a la lista: con cinco pendientes había que volver a
// Inicio y abrirla cinco veces.
function abrirFinalesPendientes(){
  const seguir=()=>{if(!ramosSinFinalEntreSemestres().length)return false;abrirFinalesPendientes();return true;};
  const h=(S.historial||[])[0],faltan=ramosSinFinalEntreSemestres();
  if(!faltan.length){renderHome();return;}
  if(faltan.length===1){abrirNotaOficialHistorial(h.id,faltan[0].id,seguir);return;}
  const caja=document.getElementById('modal-content');if(!caja)return;
  caja.innerHTML=`<div class="modal-title">Notas finales de ${esc(h.label)}</div><p>Elige el ramo y pon la nota final que sale en tu portal.</p>
    <div class="rc-cerrados">${faltan.map((r,i)=>`<button type="button" data-final-ramo="${i}">${esc(r.nombre)}<span aria-hidden="true">›</span></button>`).join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-final-no>Ahora no</button></div>`;
  caja.querySelector('[data-final-no]').addEventListener('click',closeModal);
  caja.querySelectorAll('[data-final-ramo]').forEach(b=>b.addEventListener('click',()=>abrirNotaOficialHistorial(h.id,faltan[Number(b.dataset.finalRamo)].id,seguir)));
  openModal();
}
// Los ramos recién archivados que todavía no opina, para pedirlo en el paso 1.
// Un pedido a la vez: primero las notas finales que faltan. «Ahora no» lo
// saca de Inicio.
function opinarEntreSemestres(estado=S){
  const h=(estado.historial||[])[0];
  if(!h||ramosSinFinalEntreSemestres(estado).length||typeof opinionesPendientesCierre!=='function'||typeof currentUser==='undefined'||!currentUser||!opinarCierrePendiente(h.label))return null;
  const p=opinionesPendientesCierre();
  return p&&p.periodo===h.label&&p.ramos.length?p:null;
}
function pintarEntreSemestres(){
  const caja=document.getElementById('home-pasos'),hint=document.getElementById('gpa-empty-hint');
  if(!caja)return false;
  const ver=entreSemestresDisponible();
  const marcar=n=>{if(n&&n.classList&&typeof n.classList.toggle==='function')n.classList.toggle('entre-semestres',ver);};
  marcar(hint);marcar(typeof hint?.closest==='function'?hint.closest('.gpa-card'):null);marcar(document.getElementById('screen-home'));
  // La próxima toma y el Plan A, a la derecha en computador (tomas-ramos.js).
  // También con ramos en curso o en TAV durante la toma: tomasDisponible decide.
  if(typeof pintarTomasInicio==='function')pintarTomasInicio();
  if(typeof pintarEsperaInicio==='function')pintarEsperaInicio();
  if(!ver){const a=typeof hint?.querySelector==='function'?hint.querySelector('.gpa-start-fila>.gpa-start-btn:first-child'):null;if(a&&a.style)a.style.display='';caja.hidden=true;caja.innerHTML='';return false;}
  // «Agregar ramo», subir foto y cargar plan los reemplaza la acción del paso.
  // Llevan display en línea (los pinta inicio.js): se esconden igual acá.
  hint?.querySelectorAll?.('.gpa-start-fila>.gpa-start-btn:first-child,#gpa-plan-btn,#gpa-foto-btn')?.forEach(b=>{b.style.display='none';});
  // Empezado el semestre, «Agregar ramo» vuelve junto a la malla: no todos
  // tienen el horario a mano. Si la acción ya es agregar, no se repite.
  const empezado=semestreEmpezadoSinRamos(),accion=accionEntreSemestres();
  const agregar=empezado&&accion.texto!=='Agregar mis ramos'&&typeof hint?.querySelector==='function'?hint.querySelector('.gpa-start-fila>.gpa-start-btn:first-child'):null;
  if(agregar&&agregar.style)agregar.style.display='';
  // Con el semestre ya archivado, la tarjeta «Cierre del semestre» repite lo
  // que dice el paso 1: se esconde y el Wrapped (si falta verlo) queda como
  // enlace en ese paso. «¿Buscas apoyo?» se esconde por CSS (sin ramos en curso).
  const wrapped=document.getElementById('home-wrapped');
  const conWrapped=!!(wrapped&&wrapped.style&&wrapped.style.display!=='none'&&wrapped.innerHTML&&typeof abrirWrapped==='function'&&wrappedEnEsteDispositivo());
  if(wrapped&&wrapped.style)wrapped.style.display='none';
  // El saludo «Así va tu semestre» no calza con el semestre cerrado.
  const saludo=document.getElementById('home-greeting'),nombre=(S.userName||'').split(' ')[0]||'';
  if(saludo&&!empezado)saludo.innerHTML=`Entre semestres${nombre?', <span class="greet-name">'+esc(nombre)+'</span>':''}`;
  const h=S.historial[0],pasos=pasosEntreSemestres(),faltan=ramosSinFinalEntreSemestres();
  const textoFaltan=faltan.length===1?`Falta la nota final de ${esc(faltan[0].nombre)}`:`Faltan ${faltan.length} notas finales`;
  const opinar=opinarEntreSemestres(),textoOpinar=!opinar?'':opinar.ramos.length===1?`Cuenta cómo fue ${esc(opinar.ramos[0].nombre)}`:`Cuenta cómo fueron tus ${opinar.ramos.length} ramos`;
  const hacia=typeof periodoParaRamosNuevos==='function'?periodoParaRamosNuevos(S):'';
  caja.innerHTML=`<h2 class="pasos-titulo">${empezado?`Empezó ${esc(hacia)}`:`Cerraste ${esc(h.label||'tu semestre')}`}</h2>
    <div class="pasos-tarjeta">${hacia&&!empezado?`<p class="pasos-eyebrow">Hacia ${esc(hacia)}</p>`:''}
    <ol class="pasos-lista">${pasos.map((p,i)=>`<li class="pasos-item${p.hecho?' hecho':''}${p.clave===accion.paso?' actual':''}">
      <span class="pasos-punto" aria-hidden="true">${p.hecho?'✓':i+1}</span>
      <div><strong>${esc(p.titulo)}</strong><span class="pasos-detalle">${esc(p.detalle)}</span>${p.hecho?'<span class="pasos-sr">Hecho.</span>':''}${p.clave==='archivado'&&faltan.length?`<button type="button" class="pasos-wrapped pasos-finales">${textoFaltan} <span aria-hidden="true">›</span></button>`:''}${p.clave==='archivado'&&opinar?`<button type="button" class="pasos-wrapped pasos-opinar">${textoOpinar} <span aria-hidden="true">›</span></button>`:''}${p.clave==='archivado'&&conWrapped?'<button type="button" class="pasos-wrapped pasos-ver-wrapped">Ver tu Wrapped <span aria-hidden="true">›</span></button>':''}
      ${p.clave===accion.paso?`<button type="button" class="pasos-accion">${esc(accion.texto)}</button>`:''}${p.clave==='cargar'&&accion.cargar?`<button type="button" class="pasos-wrapped pasos-cargar">${esc(accion.cargar)} <span aria-hidden="true">›</span></button>`:''}</div></li>`).join('')}</ol></div>`;
  const alTocar=(sel,paso,hacer)=>caja.querySelector(sel)?.addEventListener('click',()=>{if(typeof track==='function')track('entre_semestres_accion',{paso});hacer();});
  caja.querySelector('.pasos-ver-wrapped')?.addEventListener('click',()=>abrirWrapped());
  alTocar('.pasos-finales','finales',abrirFinalesPendientes);
  alTocar('.pasos-opinar','opinar',()=>ofrecerCalificarRamosCerrados(opinar.ramos,opinar.periodo,{desde:'inicio',avisar:true}));
  alTocar('.pasos-cargar','cargar',()=>cargarHorarioGuardado());
  alTocar('.pasos-accion',accion.paso,accion.hacer);
  caja.hidden=false;
  return true;
}

// ─── Promedio por semestre al final de Inicio (solo app) ───
// El gráfico de Estadísticas, más bajo: la escala se ajusta al rango de los
// promedios (sin aire bajo la curva), cada semestre lleva su punto y su
// etiqueta abajo. La media punteada y el 4,0 siguen como en Estadísticas.
function escalaSemestresInicio(valores,e=escalaNotas()){
  const paso=unidadEscala(e)/2,min=Math.min(...valores),max=Math.max(...valores);
  let piso=Math.max(e.min,Math.floor(min/paso)*paso-paso),techo=Math.min(e.max,Math.ceil(max/paso)*paso+paso);
  if(techo-piso<paso*4){const falta=(paso*4-(techo-piso))/2;piso=Math.max(e.min,piso-falta);techo=Math.min(e.max,techo+falta);}
  return {piso,techo,marcas:marcasGraficoNotas(piso,techo,e)};
}
function pintarSemestresInicio(){
  const caja=document.getElementById('home-semestres');if(!caja)return;
  // Solo entre semestres, sin ramos en curso (Lucas, 2026-12-17).
  const app=!esCuentaProfesor()&&!(S.ramos||[]).length;
  const validos=(S.historial||[]).filter(h=>h&&Array.isArray(h.ramos));
  const serie=app&&typeof serieEvolucionSemestres==='function'?serieEvolucionSemestres(validos,gpa(S.ramos),'5'):[];
  const ver='<button type="button" class="semestres-inicio-ver">Ver y editar tus semestres <span aria-hidden="true">›</span></button>';
  const pintar=html=>{
    caja.innerHTML=html;caja.hidden=!html;
    caja.querySelector('.semestres-inicio-ver')?.addEventListener('click',()=>abrirSemestresInicio());
  };
  // Con un solo semestre no hay gráfico, pero sí la entrada: sin ramos en curso
  // Estadísticas pasa a ser «Ramos y profes», y sin este botón no se podía ver
  // ni corregir lo recién archivado (22-12-2026).
  if(serie.length<=1){pintar(app&&validos.length?ver:'');return;}
  const ultimo=serie[serie.length-1],e=escalaNotas(),media=mediaSerieGrafico(serie.map(x=>x.v));
  const {piso,techo,marcas}=escalaSemestresInicio(serie.map(x=>x.v),e);
  const grafico=htmlGraficoEvolucion(serie.map(x=>({etiqueta:etiquetaSemestreGrafico(x),valor:x.v,actual:x.actual,valorTexto:fmtPromedioSemestreGrafico(x.v),lectura:`${etiquetaSemestreGrafico(x)}, promedio ${fmtPromedioSemestreGrafico(x.v)}`})),'inicio','Promedio por semestre',{
    piso,techo,marcas,referencia:media??e.aprueba,destacada:e.aprueba,rotulo:n=>notaDeEscala(n),
    resumen:`Gráfico de línea, escala de ${notaDeEscala(piso)} a ${notaDeEscala(techo)}. Línea punteada: tu media de estos semestres, ${fmtPromedioSemestreGrafico(media)}.`});
  pintar(`<figure class="stats-hist-comparacion semestres-inicio">
    <figcaption class="stats-hist-titular"><div><span>Promedio por semestre</span><strong>${fmtPromedioSemestreGrafico(ultimo.v)}</strong></div><span class="stats-hist-periodo-actual">${esc(etiquetaSemestreGrafico(ultimo))}</span></figcaption>
    ${grafico}${ejeSemestresHTML(serie)}
    <div class="stats-evolucion-clave stats-hist-media">${claveMediaHistorialHTML(serie)}</div>
  </figure>
  ${ver}`);
  if(typeof enlazarGraficosEvolucion==='function')enlazarGraficosEvolucion(caja);
}
// La hoja «Tus semestres» (ramos-profes.js); en la web, Estadísticas.
function abrirSemestresInicio(){
  if(typeof abrirHistorialHoja==='function')return abrirHistorialHoja();
  showTab('stats');
}
