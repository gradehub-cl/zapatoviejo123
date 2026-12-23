// El recorrido de Webcursos: emparejar cursos, revisar notas, fechas y programas.
// El estado (_moodleTodo, moodleCursosDraft) y avisoMoodle viven en
// src/app/moodle-notas.js, porque salir de la cuenta los limpia sin este bundle.

async function traerNotasMoodle(){
  const portal=portalNotasTenant(),plugin=moodleNotasDisponible()&&pluginMoodle();
  if(!portal||!plugin)return;
  avisoMoodle('');
  _moodleTodo=null;
  let r;
  try{r=await plugin.leerNotas({sitio:portal.host})||{};}
  catch(e){
    const msg=String(e&&e.message||'');
    if((e&&e.code)==='CANCELADO'||/cancel/i.test(msg))return;
    avisoMoodle(/cuenta de GradeHub/.test(msg)?msg:'No pudimos leer '+portal.nombre+'. Revisa la conexión e inténtalo de nuevo.',true);
    track('portal_notas_error',{portal:portal.nombre});
    return;
  }
  const cursos=Array.isArray(r.cursos)?r.cursos:[];
  const eventos=Array.isArray(r.eventos)?r.eventos:[],avisos=Array.isArray(r.avisos)?r.avisos:[];
  const ramos=S.ramos||[];
  const todos=cursos.map(c=>{
    const tareas=tareasCursoMoodle(c);
    const ramo=ramoDeCursoMoodle(c,ramos);
    return {id:Number(c&&c.id)||0,nombre:String(c&&c.nombre||'Curso').slice(0,200),tareas,
      conNota:tareas.filter(t=>notaDesdeCanvas(t)).length,programas:Array.isArray(c&&c.programas)?c.programas:[],
      conFechas:fechasCursoMoodle(eventos,c&&c.id).tareas.length,ramoId:ramo?ramo.id:''};
  });
  // Solo se pregunta por cursos que traen algo: notas, entregas o programa.
  moodleCursosDraft=todos.filter(c=>c.conNota>0||c.conFechas>0||c.programas.some(p=>p.pdf));
  _moodleTodo={cursos:todos,eventos,avisos,pasos:[]};
  track('portal_notas',{portal:portal.nombre,cursos:cursos.length,con_notas:todos.filter(c=>c.conNota).length,
    sin_ramo:moodleCursosDraft.filter(c=>!c.ramoId).length,eventos:eventos.length,avisos:avisos.length,
    programas:todos.filter(c=>c.programas.some(p=>p.pdf)).length});
  if(!cursos.length){_moodleTodo=null;avisoMoodle('No encontramos cursos de este semestre en '+portal.nombre+'.');return;}
  if(moodleCursosDraft.some(c=>!c.ramoId)){renderEmparejarMoodle();openModal();return;}
  revisarNotasMoodle();
}
function opcionesRamoMoodle(elegido){
  return '<option value="">No es ninguno de mis ramos</option>'+(S.ramos||[]).map(r=>
    '<option value="'+esc(r.id)+'"'+(r.id===elegido?' selected':'')+'>'+esc(r.nombre)+'</option>').join('');
}
function detalleCursoMoodle(c){
  const partes=[];
  if(c.conNota)partes.push(c.conNota+(c.conNota===1?' nota publicada':' notas publicadas'));
  if(c.conFechas)partes.push(c.conFechas+(c.conFechas===1?' entrega':' entregas'));
  if(c.programas.some(p=>p.pdf))partes.push('programa');
  return partes.join(' · ');
}
function renderEmparejarMoodle(){
  const portal=portalNotasTenant()||{nombre:'Webcursos'};
  document.getElementById('modal-content').innerHTML=[
    '<h2 class="modal-title" id="modal-titulo">Tus cursos de '+esc(portal.nombre)+'</h2>',
    '<p class="canvas-nota-intro">Estos cursos traen notas, fechas o programa. Elige a qué ramo corresponde cada uno.</p>',
    '<div class="canvas-nota-lista">'+moodleCursosDraft.map((c,i)=>
      '<section class="canvas-nota"><header class="canvas-nota-contexto"><h4 id="wm-curso-'+i+'">'+esc(c.nombre)+'</h4>'
      +'<p class="canvas-nota-origen">'+esc(detalleCursoMoodle(c))+'</p></header>'
      +'<div class="canvas-nota-campos"><div><label for="wm-ramo-'+i+'">Ramo</label><select class="feedback-select" id="wm-ramo-'+i+'" aria-describedby="wm-curso-'+i+'" data-al-cambiar="elegirRamoMoodle" data-args="'+argsAccion(i,'$valor')+'">'+opcionesRamoMoodle(c.ramoId)+'</select></div></div></section>').join('')+'</div>',
    '<div class="modal-btns"><button class="btn-cancel" type="button" data-accion="closeModal">Cancelar</button><button class="btn-confirm" type="button" data-accion="revisarNotasMoodle">Seguir</button></div>'
  ].join('');
}
function elegirRamoMoodle(i,ramoId){
  const c=moodleCursosDraft[i];if(!c)return;
  c.ramoId=(S.ramos||[]).some(r=>r.id===ramoId)?ramoId:'';
}
// «Seguir» del emparejamiento: lo elegido vale para notas, fechas y programas.
function revisarNotasMoodle(){
  const t=_moodleTodo;if(!t)return;
  for(const c of moodleCursosDraft){const x=t.cursos.find(y=>y.id===c.id);if(x)x.ramoId=c.ramoId;}
  moodleCursosDraft=[];
  t.pasos=[pasoNotasMoodle,pasoFechasMoodle,pasoProgramasMoodle];t.hechos=0;
  if(!seguirTodoMoodle()){
    closeModal();
    showToast('No hay nada nuevo de '+(portalNotasTenant()||{nombre:'Webcursos'}).nombre+' para tus ramos.');
  }
}
// Lo llaman la revisión de notas y la de fechas (seguirFechasMoodle) al terminar. Sin lectura de
// Webcursos en curso no hace nada.
function seguirTodoMoodle(){
  const t=_moodleTodo;
  if(!t||!t.pasos||!t.pasos.length){_moodleTodo=null;return false;}
  const paso=t.pasos.shift();
  if(paso()===false)return seguirTodoMoodle();
  t.hechos=(t.hechos||0)+1;
  return true;
}
// Al guardar fechas. Solo sigue si eran las de Webcursos: quien cerró la hoja a
// medias y más tarde importa un .ics no debe caer en los programas.
function seguirFechasMoodle(revision){
  if(revision&&_moodleTodo?.revisionFechas===revision)seguirTodoMoodle();
}
function botonSaltarMoodle(){
  const fila=document.querySelector('#modal-content .modal-btns');
  if(!fila||fila.querySelector('[data-moodle-saltar]')||!_moodleTodo||!_moodleTodo.pasos.length)return;
  const b=document.createElement('button');
  b.type='button';b.className='btn-cancel';b.textContent='Saltar este paso';b.dataset.moodleSaltar='1';
  b.addEventListener('click',()=>{if(!seguirTodoMoodle())closeModal();});
  fila.insertBefore(b,fila.lastElementChild);
}
function pasoNotasMoodle(){
  const t=_moodleTodo,portal=portalNotasTenant()||{nombre:'Webcursos'};
  // Antes de armar las propuestas: el texto de las partes incompletas lo nombra.
  fuenteNotasRevision=portal.nombre;
  let propuestas=[],yaTienes=0;const usados=new Set();
  for(const c of t.cursos){
    const ramo=(S.ramos||[]).find(r=>r.id===c.ramoId);
    // Dos cursos al mismo ramo (cátedra y ayudantía): se leen los dos, pero
    // cada casilla recibe una sola nota.
    if(!ramo||!c.conNota)continue;
    const res=resumenNotasCanvas(c.tareas,ramo);
    for(const p of res.propuestas){
      if(p.target&&usados.has(p.target)){p.target=null;p.elegir=true;}
      if(p.target)usados.add(p.target);
      propuestas.push(p);
    }
    yaTienes+=res.conteos.yaTienes||0;
  }
  const anteriores=canvasNotasDraft;canvasNotasDraft=propuestas;
  const hay=colaNotasCanvas().length>0;canvasNotasDraft=anteriores;
  if(!hay){fuenteNotasRevision='Canvas';return false;}
  abrirRevisionNotasCanvas(propuestas,yaTienes,portal.nombre);
  openModal();
  return true;
}
function pasoFechasMoodle(){
  const t=_moodleTodo;
  const propuestas=propuestasFechasMoodle(t.cursos,t.eventos,t.avisos);
  if(!propuestas.length)return false;
  icsImportDraft=propuestas;avisoAnunciosCanvas='';
  contextoFechasCanvas=t.revisionFechas={estado:S,cuenta:currentUser?.id||null,avisos:''};
  openModal();
  renderRevisionIcs();
  botonSaltarMoodle();
  return true;
}
function pasoProgramasMoodle(){
  const t=_moodleTodo,portal=portalNotasTenant()||{nombre:'Webcursos'};
  const lista=programasPendientesMoodle(t.cursos);
  if(!lista.length||typeof abrirProgramaPdf!=='function')return false;
  t.programasListos=lista;
  document.getElementById('modal-content').innerHTML=`<h2 class="modal-title" id="modal-titulo">Programas de tus ramos</h2>
    <p class="modal-desc">Tu profe subió el programa de ${lista.length===1?'este ramo':'estos ramos'} a ${esc(portal.nombre)}. Si lo lees, te proponemos las ponderaciones y las revisas antes de guardar.</p>
    <div class="agent-ramo-list">${lista.map((p,i)=>`<div class="agent-ramo-row"><span><b>${esc(p.nombre)}</b><small>${esc(p.titulo)}</small></span>
      <button type="button" class="horario-accion" data-accion="leerProgramaMoodle" data-args="${argsAccion(i)}" aria-label="Leer el programa de ${esc(p.nombre)}">Leer</button></div>`).join('')}</div>
    <p class="canvas-aviso" id="s-moodle-programa" role="status" aria-atomic="true"></p>
    <div class="modal-btns"><button type="button" class="btn-confirm" data-accion="closeModal">Listo</button></div>`;
  openModal();
  return true;
}
let _moodleBajando=false;
async function leerProgramaMoodle(i){
  const p=(_moodleTodo?.programasListos||[])[i],portal=portalNotasTenant(),plugin=pluginMoodle();
  if(!p||!portal||!plugin||_moodleBajando)return;
  const estado=document.getElementById('s-moodle-programa');
  const decir=(texto,error)=>{if(estado&&estado.isConnected){estado.textContent=texto;estado.classList.toggle('es-error',!!error);}else if(error)showToast(texto,true);};
  _moodleBajando=true;decir('Bajando el programa de '+p.nombre+'…');
  let archivo=null;
  try{
    const r=await plugin.descargarPrograma({sitio:portal.host,recurso:p.recurso});
    archivo=new File([blobDeBase64Pdf(r&&r.base64)],'programa-'+normName(p.nombre).replace(/[^a-z0-9]+/g,'-').slice(0,40)+'.pdf',{type:'application/pdf'});
  }catch(e){
    decir((e&&e.code)==='NO_PDF'?'Ese programa no está en PDF. Bájalo desde '+portal.nombre+' y súbelo como foto.':'No pudimos bajar el programa. Revisa la conexión e inténtalo de nuevo.',true);
    track('portal_programa_error',{portal:portal.nombre,motivo:(e&&e.code)||'otro'});
    return;
  }finally{_moodleBajando=false;}
  track('portal_programa_abierto',{portal:portal.nombre});
  abrirProgramaPdf(p.ramoId,{archivo,origen:'webcursos'});
}
