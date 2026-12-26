// Recordatorios locales, sin notas ni nombres guardados y fuera de gradehub_v1.
const RECORDATORIOS_NOTAS_CLAVE='gradehub_recordatorios_notas_descartados_v1';
const recordatoriosNotasSesion=new Set();
function ambitoRecordatoriosNotas(){return typeof currentUser!=='undefined'&&currentUser?.id?'cuenta:'+currentUser.id:'local';}
function descartesRecordatoriosNotas(){
  try{const datos=JSON.parse(localStorage.getItem(RECORDATORIOS_NOTAS_CLAVE)||'[]');
    return new Set([...recordatoriosNotasSesion,...(Array.isArray(datos)?datos.filter(x=>typeof x==='string'):[])]);
  }catch(e){return new Set(recordatoriosNotasSesion);}
}
function claveRecordatorioNota(e){
  return JSON.stringify([ambitoRecordatoriosNotas(),S.tenant,e.ramo.id,e.cat.id,e.nota?'nota:'+e.nota.id:'categoria']);
}
function recordatoriosNotasFaltantes(ahora=new Date()){
  if(esCuentaProfesor())return [];
  const descartadas=descartesRecordatoriosNotas(),porRamo=new Map(),silenciadasProfesor=typeof descartesRecordatorioProfesor==='function'?descartesRecordatorioProfesor():new Set();
  // Días de calendario de Chile, como e.fecha: ni la zona del teléfono ni un cambio de hora convierten siete días en ocho.
  const hoy=Date.parse(fechaHorarioChile(ahora)+'T00:00:00Z');
  for(const e of agendaEvents()){
    if(!e.pending||!/^\d{4}-\d{2}-\d{2}$/.test(e.fecha||''))continue;
    const [a,m,d]=e.fecha.split('-').map(Number),fecha=new Date(Date.UTC(a,m-1,d));
    if(fecha.getUTCFullYear()!==a||fecha.getUTCMonth()!==m-1||fecha.getUTCDate()!==d||(hoy-fecha.getTime())/86400000<=7)continue;
    if(typeof clavesRecordatorioProfesor==='function'&&clavesRecordatorioProfesor(e).some(k=>silenciadasProfesor.has(k)))continue;
    const r=e.ramo;
    if(typeof ramosRecordatorioProfesor==='function'&&ramosRecordatorioProfesor().has(r.id))continue;
    if(r.cierre||notaPortalValida(r.notaOficial)||Number.isFinite(r.avgOverride)||ramoCompletamenteEvaluado(r,calculoRamoConCompuertas(r)))continue;
    const clave=claveRecordatorioNota(e);
    if(descartadas.has(clave)||porRamo.has(r.id))continue;
    porRamo.set(r.id,{...e,clave,ambito:ambitoRecordatoriosNotas()});
  }
  // agendaEvents viene ordenada por fecha: una por ramo y las tres más antiguas.
  return [...porRamo.values()].slice(0,3);
}
function recordatorioNotaHTML(e){
  if(!e)return '';
  const nombre=nombreEventoAgenda(e),contexto=nombre+' en '+e.ramo.nombre;
  return `<div class="home-nota-faltante" data-recordatorio-nota="${esc(e.clave)}">
    <span>${e.profesor?'¿Ya tienes la nota de '+esc(nombre)+'? Tu profe la usa para ver cómo vas':esc(nombre)+' · sin nota aún'}</span>
    <button type="button" data-recordatorio-anotar aria-label="Anotar nota de ${esc(contexto)}">Anotar</button>
    <button type="button" data-recordatorio-descartar aria-label="Descartar recordatorio de ${esc(contexto)} en este dispositivo"><span aria-hidden="true">×</span></button>
  </div>`;
}
function montarRecordatoriosNotasHome(caja,items){
  caja.querySelectorAll('[data-recordatorio-nota]').forEach(fila=>{
    const item=items.find(e=>e.clave===fila.dataset.recordatorioNota);if(!item)return;
    fila.onclick=e=>e.stopPropagation();
    fila.querySelector('[data-recordatorio-anotar]').onclick=e=>{e.stopPropagation();abrirRecordatorioNota(item);};
    fila.querySelector('[data-recordatorio-descartar]').onclick=e=>{
      e.stopPropagation();
      if(item.ambito!==ambitoRecordatoriosNotas())return;
      if(item.profesor)descartarRecordatorioProfesor(item);
      else{recordatoriosNotasSesion.add(item.clave);
      try{localStorage.setItem(RECORDATORIOS_NOTAS_CLAVE,JSON.stringify([...descartesRecordatoriosNotas()]));}catch(error){}}
      // No encadenar otro aviso inmediatamente después de descartarlo.
      const foco=fila.closest('.ramo-row')?.querySelector('.ramo-name');deslizarCambio(fila,()=>fila.remove());foco?.focus({preventScroll:true});
    };
  });
}
function abrirRecordatorioNota(item){
  if(item.ambito!==ambitoRecordatoriosNotas()||esCuentaProfesor())return;
  const r=S.ramos.find(r=>r.id===item.ramo.id),c=r?.categorias.find(c=>c.id===item.cat.id);
  if(!r||!c)return;
  // Validar de nuevo: una nota puede haber llegado por sincronización.
  const vigente=(item.profesor?recordatoriosNotasProfesor():recordatoriosNotasFaltantes()).find(e=>e.clave===item.clave);if(!vigente)return;
  openCats[c.id]=true;openRamo(r.id);
  let intentos=0;
  const enfocar=()=>{
    if(currentRamoId!==r.id||ambitoRecordatoriosNotas()!==item.ambito)return;
    const nodo=[...document.querySelectorAll('#cat-list [data-ficha-categoria]')].find(n=>n.dataset.fichaCategoria===c.id&&n.dataset.fichaRamo===r.id);
    if(!nodo){if(++intentos<30)requestAnimationFrame(enfocar);return;}
    let slot=vigente.nota?.slot;
    if(!vigente.nota&&c.directNota&&c.slots>1)slot=Array.from({length:c.slots},(_,i)=>i).find(i=>!(c.notas||[]).some(n=>n.slot===i&&(n.fecha||n.valor!=null)));
    const boton=[...nodo.querySelectorAll('button.nota-en-fila')].find(b=>Number.isInteger(slot)?b.dataset.slot===String(slot):b.dataset.slot===undefined);
    nodo.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    if(boton){abrirNotaEnFila(boton);return;}
    if(vigente.nota){openEditNotaModal(c.id,vigente.nota.id);document.getElementById('m-nota-val')?.focus({preventScroll:true});}
    else if(!c.directNota&&!seVeComoNotaSola(r,c)){openAddNotaModal(c.id);document.getElementById('m-nota-val')?.focus({preventScroll:true});}
  };
  enfocar();
}

// Recordatorio reciente, en la web y en la app: fecha pasada no significa nota
// publicada. Usa los eventos de Agenda y el ingreso existente. Nada nuevo entra a S.
// Canvas (solo app, canvasDisponible), vibrar y momentoResena no hacen nada en la web.
let entradaNotaInicio=null,lecturaCanvasInicio=null;
function claveNotaInicio(e){
  return JSON.stringify([ambitoRecordatoriosNotas(),S.tenant,semester(),e.ramo.id,e.cat.id,
    Number.isInteger(e.slot)?'casilla:'+e.slot:e.nota?'nota:'+e.nota.id:'categoria']);
}
function notasRecientesInicio(ahora=new Date()){
  if(esCuentaProfesor())return [];
  const hoy=fechaChileCanvas(ahora),ventana=RECORDATORIO_NOTAS_POR_TENANT[S.tenant]||RECORDATORIO_NOTAS_POR_TENANT.defecto;
  const descartes=descartesRecordatoriosNotas(),salida=[];
  for(const e of agendaEvents()){
    if(!e.pending||!fechaLocalDesdeISO(e.fecha)||e.fecha>=hoy)continue;
    const dias=(Date.parse(hoy+'T12:00:00Z')-Date.parse(e.fecha+'T12:00:00Z'))/864e5;
    if(dias<ventana.desde||ventana.hasta!==null&&dias>ventana.hasta)continue;
    const r=e.ramo,c=e.cat;
    if(r.cierre||notaPortalValida(r.notaOficial)||Number.isFinite(r.avgOverride)||ramoCompletamenteEvaluado(r,calculoRamoConCompuertas(r)))continue;
    // Conserva los descartes anteriores del recordatorio por ramo.
    if(descartes.has(claveRecordatorioNota(e)))continue;
    const fijas=Number.isInteger(c.slots)&&c.slots>1;
    const slots=e.nota?[fijas?e.nota.slot:null]:fijas?Array.from({length:c.slots},(_,i)=>i).filter(i=>!(c.notas||[]).some(n=>n.slot===i&&(n.fecha||n.valor!=null))):[null];
    for(const slot of slots){
      const n=e.nota||(fijas?(c.notas||[]).find(n=>n.slot===slot):null);
      const item={...e,nota:n,slot,inicio:true,ambito:ambitoRecordatoriosNotas(),estado:S};
      item.clave=claveNotaInicio(item);
      if(!descartes.has(item.clave))salida.push(item);
    }
  }
  return salida.sort((a,b)=>b.fecha.localeCompare(a.fecha)||(b.hora||'').localeCompare(a.hora||'')||a.clave.localeCompare(b.clave));
}
function nombreNotaInicio(e){return Number.isInteger(e.slot)?etiquetaCasilla(e.ramo,e.cat,e.slot):nombreEventoAgenda(e);}
function notaInicioYaGuardada(e){
  if(!e||e.estado!==S||e.ambito!==ambitoRecordatoriosNotas()||e.clave!==claveNotaInicio(e)||!S.ramos.includes(e.ramo)||!e.ramo.categorias.includes(e.cat))return false;
  const n=Number.isInteger(e.slot)?(e.cat.notas||[]).find(n=>n.slot===e.slot):e.nota?(e.cat.notas||[]).find(n=>n.id===e.nota.id):(e.cat.notas||[]).find(n=>typeof n.valor==='number');
  return !!n&&Number.isFinite(n.valor);
}
function consumirEntradaNotaInicio(ramo){
  if(entradaNotaInicio?.ramo!==ramo||!notaInicioYaGuardada(entradaNotaInicio))return false;
  entradaNotaInicio=null;return true;
}
function lecturaCanvasGuardadaInicio(){
  return notaInicioYaGuardada(entradaNotaInicio)?lecturaDespuesDeNota(entradaNotaInicio.ramo):null;
}
// Lucas, 2026-12-08: al cerrar la tarjeta aparecía al tiro la siguiente casilla
// pendiente y parecía que la X no respondía. Cerrar la deja fuera hasta mañana.
const NOTA_INICIO_PAUSA_CLAVE='gradehub_nota_inicio_pausa_v1';
let notaInicioPausadaHoy=null;
function notaInicioPausada(ahora=new Date()){
  const hoy=fechaChileCanvas(ahora);
  if(notaInicioPausadaHoy===hoy)return true;
  try{return localStorage.getItem(NOTA_INICIO_PAUSA_CLAVE)===ambitoRecordatoriosNotas()+'|'+hoy;}catch(e){return false;}
}
function descartarNotaInicio(item){
  if(item.ambito!==ambitoRecordatoriosNotas())return;
  // Se busca por clave en el estado actual: una sincronización puede haber
  // reemplazado S desde que se pintó la tarjeta.
  const vigente=notasRecientesInicio().find(e=>e.clave===item.clave);
  if(vigente){
    recordatoriosNotasSesion.add(vigente.clave);
    try{localStorage.setItem(RECORDATORIOS_NOTAS_CLAVE,JSON.stringify([...descartesRecordatoriosNotas()]));}catch(e){}
  }
  pausarNotaInicio();
  renderNotaPendienteInicio();
}
// Al cerrar la tarjeta, su X desaparece con el foco adentro: sigue en el primer
// ramo, como el otro recordatorio. Si quedó otra tarjeta en su lugar, va ahí.
// Con un toque (detail>0) no se dibuja el anillo; con teclado sí.
function enfocarTrasNotaInicio(caja,e){
  const destino=caja.hidden?document.querySelector('#home-ramos .ramo-name'):caja.querySelector('[data-nota-inicio-canvas]');
  destino?.focus?.({preventScroll:true,...(e?.detail?{focusVisible:false}:{})});
}
function pausarNotaInicio(){
  const hoy=fechaChileCanvas(new Date());notaInicioPausadaHoy=hoy;
  try{localStorage.setItem(NOTA_INICIO_PAUSA_CLAVE,ambitoRecordatoriosNotas()+'|'+hoy);}catch(e){}
}
function contextoCanvasInicioVigente(d){return !!d&&lecturaCanvasInicio===d&&d.estado===S&&d.cuenta===currentUser?.id&&d.tenant===S.tenant&&d.periodo===semester()&&canvasDisponible();}
function propuestaCanvasNotaInicio(item){
  const d=lecturaCanvasInicio;if(!contextoCanvasInicioVigente(d))return null;
  // Canvas no identifica las notas de una lista abierta; no se adivina cuál es.
  if(item.cat.directNota===false&&!Number.isInteger(item.slot))return null;
  const target=claveNotaCanvas({ramo:item.ramo,cat:item.cat,casilla:Number.isInteger(item.slot)?item.slot+1:null});
  return (d.propuestas||[]).find(p=>p.target===target&&p.seccionInicio===(item.ramo.seccion??null))||null;
}
// ─── Notas publicadas en Canvas que faltan en GradeHub ──────────────────────
// Con Canvas conectado, Inicio lee solo las notas de los ramos abiertos y junta
// lo que falta anotar en UNA tarjeta, sin mostrar las notas: «Revisar» abre la
// revisión de siempre, de a una y con «Omitir». Nada se escribe solo. Las tareas
// quedan en memoria; lo omitido se recuerda en este teléfono por el id de su
// tarea, sin nota ni nombre. «Traer notas» en Ajustes las sigue mostrando todas.
const claveNotasVistasCanvas=uid=>'gradehub_canvas_notas_vistas_'+uid;
const NOTAS_VISTAS_CANVAS_MAX=500;
function notasVistasCanvas(){
  try{const ids=JSON.parse(localStorage.getItem(claveNotasVistasCanvas(currentUser?.id))||'[]');return new Set(Array.isArray(ids)?ids:[]);}catch(e){return new Set();}
}
function marcarNotasVistasCanvas(ids){
  if(!currentUser?.id||!ids.length)return;
  const vistas=[...new Set([...notasVistasCanvas(),...ids])].slice(-NOTAS_VISTAS_CANVAS_MAX);
  try{localStorage.setItem(claveNotasVistasCanvas(currentUser.id),JSON.stringify(vistas));}catch(e){}
}
function olvidarNotasVistasCanvas(){
  if(currentUser?.id)try{localStorage.removeItem(claveNotasVistasCanvas(currentUser.id));}catch(e){}
}
function ramoAbiertoCanvas(r){return !r.cierre&&!notaPortalValida(r.notaOficial)&&!Number.isFinite(r.avgOverride);}
// Lo que se puede ofrecer sin que la persona lo haya pedido: una nota completa
// y con alguna casilla vacía donde ir. Una sola parte publicada («I1 - Parte 1»)
// no se sabe si es la evaluación entera, así que espera a las demás.
function notaCanvasOfrecible(p){return !!p.canvasId&&p.valor!=null&&!p.incompleta&&p.partes!==1&&!!(p.target||p.elegir);}
function novedadesCanvasInicio(){
  const d=lecturaCanvasInicio;if(!contextoCanvasInicioVigente(d))return [];
  const vistas=notasVistasCanvas();
  return (d.cursos||[]).filter(c=>S.ramos.includes(c.ramo)&&(c.ramo.seccion??null)===c.seccion&&ramoAbiertoCanvas(c.ramo))
    .flatMap(c=>resumenNotasCanvas(c.tareas,c.ramo).propuestas.filter(p=>notaCanvasOfrecible(p)&&!vistas.has(p.canvasId)));
}
async function consultarCanvasNotasInicio(){
  if(!canvasDisponible())return;
  const ramos=S.ramos.filter(r=>siglaRamoCanvas(r)&&ramoAbiertoCanvas(r));if(!ramos.length)return;
  const firma=JSON.stringify(ramos.map(r=>JSON.stringify([r.id,r.seccion??null])).sort());
  if(contextoCanvasInicioVigente(lecturaCanvasInicio)&&lecturaCanvasInicio.firma===firma&&Date.now()-lecturaCanvasInicio.cuando<300000)return;
  const d={firma,cuando:Date.now(),estado:S,cuenta:currentUser.id,tenant:S.tenant,periodo:semester(),propuestas:[],cursos:[]};lecturaCanvasInicio=d;
  try{
    if(!(await pluginCanvas().estado())?.conectado||!contextoCanvasInicioVigente(d))return;
    const cursos=await cursosCanvas();
    if(!contextoCanvasInicioVigente(d))return;
    for(const r of ramos){
      const candidatos=cursos.filter(c=>c.sigla===siglaRamoCanvas(r)&&(!r.seccion||c.seccion===Number(r.seccion)));
      if(candidatos.length!==1)continue;
      const curso=candidatos[0],seccionInicio=r.seccion??null;
      // No atribuye notas de otro período al semestre activo.
      const [anio,parte]=d.periodo.split('-');if(!curso.periodo.includes(anio)||!curso.periodo.includes(parte==='1'?'primer':'segundo'))continue;
      let respuesta;
      try{respuesta=await pluginCanvas().get({path:`courses/${curso.id}/assignments`,params:{'include[]':['submission'],order_by:'due_at',per_page:100}});}
      catch(e){
        // Un curso puede esconder sus tareas: los demás se leen igual.
        if(contextoCanvasInicioVigente(d)&&[401,403,404].includes(Number(e?.code)))continue;
        throw e;
      }
      if(!contextoCanvasInicioVigente(d)||!S.ramos.includes(r)||(r.seccion??null)!==seccionInicio)return;
      d.cursos.push({ramo:r,seccion:seccionInicio,tareas:respuesta?.data});
      const destinos=destinosNotaCanvas(r);
      // La tarjeta afirma que es ESTA nota: un parecido solo por tipo no basta.
      d.propuestas.push(...resumenNotasCanvas(respuesta?.data,r).propuestas.filter(p=>{
        const destino=destinos.find(d=>claveNotaCanvas(d)===p.target);
        return destino&&p.partes!==1&&puntajeCanvas(destino.nombres,p.titulo,'')===3;
      }).map(p=>({...p,seccionInicio})));
    }
  }catch(e){
    // Sin conexión o puente antiguo: sigue disponible el ingreso manual.
  }
  if(!contextoCanvasInicioVigente(d))return;
  const caja=document.getElementById('home-nota-pendiente'),oculta=caja?.hidden;
  renderNotaPendienteInicio(new Date(),false);
  // Una pregunta a la vez: si apareció esta tarjeta, el programa espera.
  if(oculta&&!caja.hidden){
    track('canvas_notas_inicio',{notas:novedadesCanvasInicio().length});
    void renderProgramaInicio();
  }
}
// Volver a la app después del aviso de Canvas: se mira de nuevo, sin esperar
// los cinco minutos, si la última lectura tiene más de uno.
function revisarNotasCanvasAlVolver(){
  if(document.visibilityState!=='visible'||!lecturaCanvasInicio||Date.now()-lecturaCanvasInicio.cuando<60000)return;
  lecturaCanvasInicio.cuando=0;
  if(document.getElementById('screen-home')?.classList.contains('active'))void consultarCanvasNotasInicio();
}
if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',revisarNotasCanvasAlVolver);
function textoNovedadesCanvas(notas){
  const nombreRamo=id=>S.ramos.find(r=>r.id===id)?.nombre||'';
  if(notas.length===1)return {titulo:'Tienes una nota en Canvas sin anotar',detalle:notas[0].titulo+' · '+nombreRamo(notas[0].ramoId)};
  const ramos=[...new Set(notas.map(p=>nombreRamo(p.ramoId)))];
  return {titulo:'Tienes '+notas.length+' notas en Canvas sin anotar',
    detalle:ramos.length>2?ramos[0]+' y '+(ramos.length-1)+' ramos más':ramos.join(' y ')};
}
function pintarNovedadesCanvas(caja,notas,items){
  const {titulo,detalle}=textoNovedadesCanvas(notas);
  caja.hidden=false;caja.dataset.clave='canvas';
  caja.innerHTML=`<div class="nota-inicio-fila"><div class="nota-inicio-texto"><h2 id="nota-inicio-titulo">${esc(titulo)}</h2><p class="nota-inicio-ramo">${esc(detalle)}</p></div>
    <div class="nota-inicio-acciones"><button type="button" data-nota-inicio-canvas>Revisar</button></div></div><button type="button" class="nota-inicio-cerrar" data-nota-inicio-ahora aria-label="Ahora no: notas de Canvas"></button>`;
  caja.querySelector('[data-nota-inicio-canvas]').onclick=()=>{
    const vigentes=novedadesCanvasInicio();if(!vigentes.length)return renderNotaPendienteInicio();
    // Con una sola, si es la que Inicio preguntaba, al guardar se dice cuánto necesita ahora.
    entradaNotaInicio=vigentes.length===1&&items.find(e=>claveNotaCanvas({ramo:e.ramo,cat:e.cat,casilla:Number.isInteger(e.slot)?e.slot+1:null})===vigentes[0].target)||null;
    abrirRevisionNotasCanvas(vigentes,0);openModal();
  };
  caja.querySelector('[data-nota-inicio-ahora]').onclick=e=>{
    marcarNotasVistasCanvas(novedadesCanvasInicio().map(p=>p.canvasId));
    pausarNotaInicio();renderNotaPendienteInicio(new Date(),false);enfocarTrasNotaInicio(caja,e);
    showToast('Quedan en Ajustes › Canvas, en «Traer notas»');
  };
}
function guardarNotaInicio(item,raw){
  if(item.estado!==S||item.clave!==claveNotaInicio(item))return false;
  const vigente=notasRecientesInicio().find(e=>e.clave===item.clave);
  if(!vigente){renderNotaPendienteInicio();return false;}
  const valor=parseNota(raw),error=document.getElementById('nota-inicio-error'),campo=document.getElementById('nota-inicio-valor');
  if(!Number.isFinite(valor)){
    error.hidden=false;error.textContent='Escribe una nota válida '+rangoNotasTexto()+'.';
    campo.setAttribute('aria-invalid','true');campo.focus();return false;
  }
  const c=vigente.cat,r=vigente.ramo;
  let n=vigente.nota||(Number.isInteger(vigente.slot)?(c.notas||[]).find(n=>n.slot===vigente.slot):null);
  if(!n){
    if(!escribirNotaPropuesta(c,{valor,casilla:Number.isInteger(vigente.slot)?vigente.slot+1:null},r))return false;
    n=Number.isInteger(vigente.slot)?c.notas.find(n=>n.slot===vigente.slot):c.notas.find(n=>n.valor===valor);
  }
  asignarCalificacionNota(n,raw,valor);
  entradaNotaInicio=vigente;
  save();track(Number.isInteger(vigente.slot)||c.directNota===false?'set_nota_slot':'set_nota_directa');
  const lectura=lecturaDespuesDeNota(r);
  renderHome();
  if(typeof renderAgenda==='function')renderAgenda();
  vibrar('nota');momentoResena('nota');showToast(lectura);
  return true;
}
function renderNotaPendienteInicio(ahora=new Date(),consultar=true){
  const caja=document.getElementById('home-nota-pendiente');if(!caja)return;
  const items=notaInicioPausada(ahora)?[]:notasRecientesInicio(ahora),item=items[0],campo=caja.querySelector('#nota-inicio-valor');
  // Una lectura de Canvas no borra lo que la persona ya empezó a escribir.
  if(item&&caja.dataset.clave===item.clave&&(campo?.value||campo&&document.activeElement===campo))return;
  if(consultar)void consultarCanvasNotasInicio();
  const novedades=novedadesCanvasInicio();
  if(novedades.length){pintarNovedadesCanvas(caja,novedades,items);return;}
  caja.hidden=!item;caja.innerHTML='';if(!item)return;
  caja.dataset.clave=item.clave;
  const propuesta=propuestaCanvasNotaInicio(item),nombre=nombreNotaInicio(item);
  caja.innerHTML=`<div class="nota-inicio-fila"><div class="nota-inicio-texto"><h2 id="nota-inicio-titulo">¿Cómo te fue en ${esc(nombre)}?</h2><p class="nota-inicio-ramo">${esc(item.ramo.nombre)}</p></div>
    <form class="nota-inicio-acciones" novalidate>
      ${propuesta?'<button type="button" data-nota-inicio-canvas>Traer de Canvas</button>':`<button type="button" class="nota-en-fila" data-nota-inicio-poner aria-label="Anotar nota de ${esc(nombre)} en ${esc(item.ramo.nombre)}">+ Nota</button>`}
    </form></div><button type="button" class="nota-inicio-cerrar" data-nota-inicio-ahora aria-label="Cerrar pregunta de ${esc(nombre)}"></button><p id="nota-inicio-error" role="alert" hidden></p>`;
  let cancelada=false;
  const ahoraNo=caja.querySelector('[data-nota-inicio-ahora]');
  // El toque en la X no debe guardar por blur lo que se estaba escribiendo.
  ahoraNo.onpointerdown=e=>e.preventDefault();
  ahoraNo.onclick=e=>{cancelada=true;deslizarCambio(caja,()=>descartarNotaInicio(item));enfocarTrasNotaInicio(caja,e);};
  if(propuesta)caja.querySelector('[data-nota-inicio-canvas]').onclick=()=>{
    const vigente=notasRecientesInicio().find(e=>e.clave===item.clave),p=vigente&&propuestaCanvasNotaInicio(vigente);
    if(!p)return renderNotaPendienteInicio();
    entradaNotaInicio=vigente;abrirRevisionNotasCanvas([{...p}],0);openModal();
  };
  else caja.querySelector('[data-nota-inicio-poner]').onclick=e=>{
    abrirNotaEnFila(e.currentTarget,{idCampo:'nota-inicio-valor',alGuardar:raw=>cancelada?false:guardarNotaInicio(item,raw)});
  };
  caja.querySelector('form').onsubmit=e=>{e.preventDefault();document.getElementById('nota-inicio-valor')?.blur();};
}
