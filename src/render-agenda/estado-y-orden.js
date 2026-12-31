// Evaluaciones todavía pendientes que no aparecen en la línea de tiempo porque
// les falta fecha. Se ofrecen como acción, no como un dato perdido.
function agendaSinFecha(){
  const out=[];
  S.ramos.forEach(r=>{
    const calculo=calculoRamoConCompuertas(r);
    const pendientes=new Set(calculo.res.emptyLeaves.map(n=>n.id));
    (r.categorias||[]).forEach(c=>{
      if(c.fecha)return;
      const grupo=calculo.estructura.children.find(g=>g.id===c.id);
      // La estructura resuelve ausencias justificadas y saca a los eximidos,
      // salvo el examen que el programa reemplaza por otra nota: ese conserva
      // su peso, pero tampoco se rinde ni necesita fecha.
      if(!grupo||!(grupo.weight>0)||categoriaEximida(r,c))return;
      const fechadas=new Set((c.notas||[]).filter(n=>n.fecha).map(n=>n.id));
      // Una primera nota no cierra las demás casillas. Tampoco se pide fecha
      // para las pendientes que ya aparecen con fecha propia en la Agenda.
      if(!grupo.children.length||grupo.children.some(n=>pendientes.has(n.id)&&!fechadas.has(n.id)))out.push({ramo:r,cat:c});
    });
  });
  return out;
}

// Una hoja solo para la fecha, sobre la Agenda. Antes llevaba a la ficha y abría
// «Editar evaluación» con el nombre seleccionado: poner 10 fechas eran 10 idas
// y vueltas (HIG Sheets: una tarea corta, y al terminar sigues donde estabas).
function abrirFechaAgenda(item,casilla=0){
  if(!item)return;
  const {ramo:r,cat}=item,caja=document.getElementById('modal-content');
  // Un grupo entero con una sola fecha se cambia como una sola.
  const casillas=cat.slots>1&&!cat.fecha;
  caja.innerHTML=`<form class="fecha-agenda" data-ramo-id="${esc(r.id)}" novalidate><h2 class="modal-title" id="modal-titulo">${esc(cat.nombre)}</h2>
    <p class="modal-desc">${esc(r.nombre)}</p>
    ${casillas?fechasCasillasHTML(r,cat,cat.slots):campoFechaHoraHTML('m-cat',cat.fecha,cat.hora,true,cat.sala||'')+sugerenciaFechaHTML('m-cat',fechaCompartida(r,cat,null,cat))}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-fecha-cancelar>Cancelar</button><button type="submit" class="btn-confirm">Guardar</button></div></form>`;
  caja.querySelector('[data-fecha-cancelar]').addEventListener('click',()=>closeModal());
  caja.querySelector('form').addEventListener('submit',e=>{e.preventDefault();guardarFechaAgenda(r.id,cat.id);});
  openModal();
  // En un grupo largo, la que se tocó queda a la vista.
  if(casilla>1)document.getElementById(`m-casilla-${casilla}-fecha`)?.scrollIntoView({block:'center'});
}
function guardarFechaAgenda(ramoId,catId){
  // Se busca de nuevo: al sincronizar, el ramo puede haber cambiado de objeto.
  const r=(S.ramos||[]).find(x=>x.id===ramoId),cat=r&&(r.categorias||[]).find(c=>c.id===catId);
  if(!cat){closeModal();return;}
  const antes=JSON.stringify(cat),llegar=window.fechaASuLugar&&fechaASuLugar();
  if(cat.slots>1&&!cat.fecha)guardarFechasCasillas(r,cat);
  else{
    marcarFechaUsuarioSiCambio(cat,document.getElementById('m-cat-fecha').value||null,leerHora('m-cat'));
    marcarOrigenCompartido(cat,'m-cat');asignarSalaEvaluacion(cat,leerSala('m-cat'));
  }
  closeModal();
  if(JSON.stringify(cat)===antes)return;
  save();track('edit_categoria',{tiene_fecha:true,desde:'agenda'});
  repintarAgenda();if(typeof renderHome==='function')renderHome();
  showToast(llegar&&llegar()||'Fecha guardada');
}

// Todas las que faltan en una sola hoja: al partir el semestre son 15 o 20, y de
// a una eran 15 hojas (HIG Entering data). Las que no se sepan quedan vacías.
function filasSinFechaAgenda(){
  return agendaSinFecha().flatMap(({ramo:r,cat})=>{
    if(!(cat.slots>1))return [{ramo:r,cat,slot:null,nombre:cat.nombre,compartida:fechaCompartida(r,cat,null,cat)}];
    const vacias=new Set(calculoRamoConCompuertas(r).res.emptyLeaves.map(n=>n.id));
    return notasPorFilaCasillas(cat,cat.slots).flatMap((n,i)=>{
      if(n&&(n.fecha||!vacias.has(n.id)))return [];
      const nombre=n?nombreNotaCasilla(r,cat,n):etiquetaCasilla(r,cat,i);
      return [{ramo:r,cat,slot:i,nombre,compartida:fechaCompartida(r,cat,n?n.nombre:nombre,n)}];
    });
  });
}
function abrirFechasPendientes(){
  const filas=filasSinFechaAgenda().map(({ramo,cat,...f},i)=>({...f,ramoId:ramo.id,catId:cat.id,ramo,id:'fp-'+i}));
  if(!filas.length)return;
  const deCurso=filas.filter(f=>f.compartida);
  const ramos=[...new Set(filas.map(f=>f.ramo))],caja=document.getElementById('modal-content');
  caja.innerHTML=`<form class="fecha-agenda fechas-agenda" novalidate><h2 class="modal-title" id="modal-titulo">Poner fechas</h2>
    <p class="modal-desc">Llena las que sepas. Las demás quedan en Pendientes.</p>
    <div class="fechas-atajos">${deCurso.length>1?`<button type="button" class="btn-cancel" data-fechas-curso>Usar las ${deCurso.length} que ya tienen tus compañeros</button>`:''}<button type="button" class="btn-cancel" data-fechas-pegar>Pegar un mensaje con las fechas</button></div>
    ${ramos.map(r=>`<fieldset><legend><span class="ag-ramo-dot" style="background:${esc(r.color||'var(--primary)')}" aria-hidden="true"></span>${esc(r.nombre)}</legend>${filas.filter(f=>f.ramo===r).map(f=>`<div class="fechas-fila"><label for="${f.id}-fecha">${esc(f.nombre)}</label><input type="date" id="${f.id}-fecha" autocomplete="off"/><input type="time" id="${f.id}-hora" hidden disabled/></div>${sugerenciaFechaHTML(f.id,f.compartida)}`).join('')}</fieldset>`).join('')}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-fecha-cancelar>Cancelar</button><button type="submit" class="btn-confirm">Guardar</button></div></form>`;
  // Llena los campos, no guarda. Las que respaldan una o dos personas dejan a la
  // vista cuántas son; lo que ya se escribió no se toca.
  caja.querySelector('[data-fechas-curso]')?.addEventListener('click',e=>{
    e.currentTarget.remove();
    deCurso.forEach(({id,compartida:c})=>{
      if(document.getElementById(id+'-fecha').value)return;
      usarFechaCompartida(id,c.fecha,c.hora||'');
      if(c.respaldos<3){const l=document.getElementById(id+'-compartida');l.hidden=false;l.style.cssText+=';display:block;margin-top:4px';l.querySelector('button').remove();}
    });
    caja.querySelector('[type=submit]').focus({preventScroll:true});
  });
  caja.querySelector('[data-fechas-pegar]').addEventListener('click',()=>abrirAnotarEscribiendo({desde:'agenda'}));
  // La hora solo llega con «Usar»: si después se cambia el día, ya no corresponde.
  filas.forEach(f=>document.getElementById(f.id+'-fecha').addEventListener('input',e=>{
    if(e.target.value!==e.target.dataset.compartida)document.getElementById(f.id+'-hora').value='';
  }));
  caja.querySelector('[data-fecha-cancelar]').addEventListener('click',()=>closeModal());
  caja.querySelector('form').addEventListener('submit',e=>{e.preventDefault();guardarFechasPendientes(filas);});
  openModal();
}
function guardarFechasPendientes(filas){
  let puestas=0;const llegar=window.fechaASuLugar&&fechaASuLugar();
  filas.forEach(f=>{
    const fecha=document.getElementById(f.id+'-fecha')?.value;if(!fecha)return;
    const r=(S.ramos||[]).find(x=>x.id===f.ramoId),cat=r&&(r.categorias||[]).find(c=>c.id===f.catId);if(!cat)return;
    if(f.slot!==null&&!Array.isArray(cat.notas))cat.notas=[];
    const item=f.slot===null?cat:notaDeCasilla(r,cat,f.slot);
    if(!marcarFechaUsuarioSiCambio(item,fecha,leerHora(f.id)))return;
    marcarOrigenCompartido(item,f.id);puestas++;
  });
  closeModal();
  if(!puestas)return;
  save();track('edit_categoria',{tiene_fecha:true,desde:'agenda_varias'});
  repintarAgenda();if(typeof renderHome==='function')renderHome();
  showToast(llegar&&llegar()||(puestas===1?'Fecha guardada':`${puestas} fechas guardadas`));
}

function resolverRecorreccionAgenda(ramoId,catId,notaId){
  const ramo=S.ramos.find(r=>r.id===ramoId);
  const cat=ramo&&(ramo.categorias||[]).find(c=>c.id===catId);
  const nota=cat&&(cat.notas||[]).find(n=>n.id===notaId);
  if(!nota||nota.recorreccionPendiente!==true)return;
  delete nota.recorreccionPendiente;
  delete nota.recorreccionHasta;
  save();renderAgenda();showToast('Listo, ya no te recordaremos mandarla');
}

function agendaRecorreccionesHTML(items){
  if(!items.length)return '';
  return `<section class="ag-recorrecciones">
    <div class="ag-list-hd"><span class="section-hd-title">Por mandar a recorregir</span><span class="ag-count">${items.length}</span></div>
    <div class="ag-recorreccion-list">${items.map(e=>`<article class="ag-recorreccion-row">
      <span class="ag-recorreccion-mark" aria-hidden="true"></span>
      <div><strong>${esc(nombreNotaCasilla(e.ramo,e.cat,e.nota))}</strong><span>${esc(e.ramo.nombre)} · aún no la mandas · ${esc(textoPlazoRecorreccion(e.plazo))}</span></div>
      <button type="button" data-agenda-action="resolver-recorreccion" data-ramo-id="${esc(e.ramo.id)}" data-cat-id="${esc(e.cat.id)}" data-nota-id="${esc(e.nota.id)}">Ya la mandé</button>
    </article>`).join('')}</div>
  </section>`;
}

// El orden es una preferencia de lectura de esta sesión, no un dato académico.
// No entra a S ni a gradehub_v1: cambiar cómo se mira la Agenda no justifica
// una migración del estado que ya tienen los estudiantes en producción.
const AGENDA_ORDENES=['recomendado','fecha','peso'];
let agendaOrdenActual='fecha';
let agendaDetalleAbierto=null;
let agendaRendidasAbiertas=false;
// "Después" muestra tres y deja la siguiente asomada detrás.
//
// Antes caía la lista entera de una. Con un semestre cargado eso son quince o
// veinte evaluaciones seguidas, y una lista así deja de ser una agenda: el
// estudiante tiene que recorrerla para saber qué viene, que es justo lo que la
// pantalla venía a resolver. Las dos prioridades no se tocan.
let agendaRestantesAbiertas=false;
const AGENDA_RESTANTES_VISIBLES=3;
// Pendientes se pliega igual que "Después": va debajo de las prioridades, así
// que no puede empujarlas fuera de la pantalla con una lista larga.
let agendaPendientesAbiertas=false;

// La línea de tiempo exige fecha; el historial de notas no. Se arma aparte para
// que una evaluación rendida nunca desaparezca de la Agenda por no tenerla.
function agendaRendidas(){
  const out=[];
  let orden=0;
  S.ramos.forEach(r=>(r.categorias||[]).forEach(c=>(c.notas||[]).forEach(n=>{
    if(!Number.isFinite(n.valor))return;
    out.push({
      fecha:n.fecha||c.fecha||null,
      hora:(n.fecha?n.hora:c.hora)||null,
      ramo:r,cat:c,nota:n,notas:[n],pending:false,targetCount:1,
      estadoAgenda:'con_nota',historialRendida:true,ordenPauta:orden++,
    });
  })));
  return out.sort((a,b)=>{
    if(a.fecha&&b.fecha)return b.fecha.localeCompare(a.fecha)||(b.hora||'').localeCompare(a.hora||'')||b.ordenPauta-a.ordenPauta;
    if(a.fecha)return -1;
    if(b.fecha)return 1;
    // Sin una fecha no se inventa cronología: la última fila de la pauta es la
    // referencia cerrada y el resto queda disponible al desplegar.
    return b.ordenPauta-a.ordenPauta;
  });
}

// El botón tocado desaparece al pintar: el foco pasa al nuevo sin desplazar la vista.
// Y cada evaluación se desliza a su puesto nuevo en vez de saltar.
function repintarAgenda(valor,atributo='action'){
  const cuerpo=document.getElementById('agenda-body');
  if(window.deslizarCambio)deslizarCambio(cuerpo,()=>renderAgenda());else renderAgenda();
  document.querySelector(`[data-agenda-${atributo}="${valor}"]`)?.focus({preventScroll:true});
}
function toggleRendidasAgenda(){
  agendaRendidasAbiertas=!agendaRendidasAbiertas;
  repintarAgenda('toggle-rendidas');
}

function toggleRestantesAgenda(){
  agendaRestantesAbiertas=!agendaRestantesAbiertas;
  repintarAgenda('toggle-restantes');
}
function togglePendientesAgenda(){
  agendaPendientesAbiertas=!agendaPendientesAbiertas;
  repintarAgenda('toggle-pendientes');
}

function ordenarAgenda(pendientes,orden='recomendado'){
  const criterio=AGENDA_ORDENES.includes(orden)?orden:'recomendado';
  // La hora también es cronología: dos pruebas el mismo día salían por puntaje
  // y "Después" podía apuntar a la de la tarde estando la de la mañana.
  return [...pendientes].sort((a,b)=>{
    if(criterio==='fecha'){
      const porFecha=compararFechaAgenda(a,b);
      return porFecha||b.score-a.score;
    }
    if(criterio==='peso'){
      const porPeso=(pesoEventoAgenda(b)??-1)-(pesoEventoAgenda(a)??-1);
      return porPeso||compararFechaAgenda(a,b)||b.score-a.score;
    }
    // Hoy y mañana van primero, en orden de hora (Lucas, 2026-10-22): mañana
    // se rinde igual aunque en el ramo tengas un 7, y el puntaje la dejaba bajo
    // una de un ramo en riesgo que es en cinco días. Salvo un ramo que ya no
    // se puede aprobar: ese no compite por el foco (Lucas, 2026-10-20). Desde
    // pasado mañana manda el puntaje de siempre: cercanía × peso × riesgo.
    const inmediata=e=>e.dias>=0&&e.dias<=1&&!(e.necesita!=null&&e.necesita>escalaNotas().max);
    if(inmediata(a)!==inmediata(b))return inmediata(a)?-1:1;
    if(inmediata(a))return compararFechaAgenda(a,b)||b.score-a.score;
    return b.score-a.score;
  });
}

function destacadasAgenda(pendientes,orden='recomendado'){
  return ordenarAgenda(pendientes,orden).slice(0,2);
}

function cambiarOrdenAgenda(orden){
  if(!AGENDA_ORDENES.includes(orden)||orden===agendaOrdenActual)return;
  agendaOrdenActual=orden;
  repintarAgenda(orden,'orden');
}

// El control de orden permanece visible siempre que haya evaluaciones por venir,
// aunque ninguna caiga esta semana. Solo cambia la lectura de esta sesión.
