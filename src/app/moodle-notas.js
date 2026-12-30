// ─── NOTAS DESDE EL MOODLE DE LA U (WEBCURSOS UAI) ─────────────────────────
// Lucas, 2026-12-15: «que la app se llene sola en cada U». En la UAI las notas
// viven en Webcursos (Moodle 4.5) y se entra con Microsoft, así que no hay
// token que pegar: con SSO, login/token.php no sirve y el token de la app
// oficial de Moodle no se imita. Nunca se pide la clave.
//
// Cómo funciona: el plugin nativo GradeHubMoodle abre la página de Webcursos
// dentro de la app. La persona entra ahí con su cuenta (la clave la escribe
// solo en la página de Microsoft). Con la sesión abierta, el teléfono lee la
// lista de cursos en curso y la tabla del informe de calificaciones de cada
// uno, y se las pasa a esta parte. Nada pasa por nuestros servidores.
// En ios los botones van con onclick, como canvas-notas.js de esta rama
// (acciones.js con data-accion solo existe en main).
//
// Acá se leen las tablas, se buscan los ramos y la revisión es la de Canvas
// (canvas-notas.js): de a una, con «Omitir», sin pisar una casilla con nota.
//
// Lo que manda el plugin: {cursos:[{id, nombre, corto, tabla, programas}],
// eventos, avisos}, con `tabla` el HTML de <table class="user-grade">…</table>
// que arma grade/report/user de Moodle, `programas` los recursos «Programa del
// curso»/«Syllabus» de cada curso, `eventos` el calendario (entregas) y
// `avisos` el foro de avisos de cada curso (ahí el profe pone las fechas de
// pruebas y controles; revisado con una cuenta UAI real el 2026-12-16).
//
// Lucas, 2026-12-16: traer todo de una vez. Orden: notas → fechas (entregas
// del calendario y fechas de los avisos) → programas en PDF para ramos que
// aún no lo tienen, que se bajan solo si la persona toca «Leer» y van al
// lector de programas de siempre (programas-pdf.js).

function portalNotasTenant(){return (typeof NOTAS_PORTAL_POR_TENANT!=='undefined'&&NOTAS_PORTAL_POR_TENANT[S.tenant])||null;}
// La respuesta se descarta si cambió la cuenta mientras la persona estaba en
// Webcursos. Que cambie `S` no basta: entrar con Microsoft suele mandarte a
// otra app por el código y, al volver, el sync puede haber reemplazado `S` con
// los datos de la misma cuenta. Lo leído se empareja recién con los de ahora.
function pluginMoodle(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  const nativo=enAppNativa()&&cap?.Plugins?.GradeHubMoodle;
  const cuenta=typeof currentUser!=='undefined'&&currentUser?.id,tenant=S.tenant;
  if(!nativo||!cuenta)return null;
  const invocar=async(metodo,args={})=>{
    const respuesta=await nativo[metodo](args);
    if(currentUser?.id!==cuenta||S.tenant!==tenant)throw new Error('Cambió la cuenta de GradeHub.');
    return respuesta;
  };
  return {leerNotas:args=>invocar('leerNotas',args),olvidar:args=>invocar('olvidar',args),
    descargarPrograma:args=>invocar('descargarPrograma',args)};
}
// Un build sin el plugin (los de antes de esto) no muestra nada.
function moodleNotasDisponible(){
  return typeof esCuentaProfesor==='function'&&!esCuentaProfesor()&&!!portalNotasTenant()&&!!pluginMoodle();
}

// ─── Leer la tabla de Moodle ─────────────────────────────────────────────────
const ENTIDADES_MOODLE={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—'};
function textoHtmlMoodle(html){
  return String(html||'')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi,' ')
    .replace(/<[^>]*>/g,' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(m,e)=>{
      if(e[0]==='#'){const n=e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):parseInt(e.slice(1),10);return Number.isFinite(n)&&n>0&&n<0x110000?String.fromCodePoint(n):' ';}
      return Object.hasOwn(ENTIDADES_MOODLE,e.toLowerCase())?ENTIDADES_MOODLE[e.toLowerCase()]:m;
    })
    .replace(/\s+/g,' ').trim();
}
// «5,50», «5.5», «85,00 %». Moodle en español usa coma decimal.
function numeroMoodle(t){
  const m=/^-?\d{1,4}(?:[.,]\d{1,5})?/.exec(String(t||'').trim());
  return m?Number(m[0].replace(',','.')):null;
}
function atributoMoodle(attrs,nombre){
  const m=new RegExp('\\b'+nombre+'\\s*=\\s*"([^"]*)"','i').exec(attrs||'');
  return m?m[1]:'';
}
// Las filas de la tabla: cada actividad con su categoría, nota, rango y
// porcentaje. Los totales de categoría y del curso (baggt/baggb) no son
// evaluaciones y quedan fuera; las categorías solo dan su nombre.
function filasInformeMoodle(tabla){
  const html=String(tabla||'');
  const categorias=new Map(),filas=[];
  for(const tr of html.split(/<tr\b/i).slice(1)){
    const th=/<th\b([^>]*)>([\s\S]*?)<\/th>/i.exec(tr);
    if(!th)continue;
    const attrs=th[1],clase=atributoMoodle(attrs,'class'),id=atributoMoodle(attrs,'id');
    const cat=/^cat_(\d+)_/.exec(id);
    if(cat&&/\bcategory\b/.test(clase)){categorias.set(cat[1],textoHtmlMoodle(th[2]));continue;}
    if(!/\bcolumn-itemname\b/.test(clase)||/\bbagg[tb]\b/.test(clase))continue;
    // Moodle 4.5 de la UAI escribe row_<id>_<usuario>; otras versiones, row_ig<id>_.
    const item=/^row_(?:ig)?(\d+)_/.exec(id);
    if(!item)continue;
    const titulo=/<div\b[^>]*class="[^"]*\browtitle\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(th[2]);
    const nombre=textoHtmlMoodle(titulo?titulo[1]:th[2]).slice(0,200);
    const celdas={};let catId='';
    for(const td of tr.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)){
      const col=/\bcolumn-(grade|range|percentage|weight)\b/.exec(atributoMoodle(td[1],'class'));
      if(!col)continue;
      // En la nota, el menú de acciones (si Moodle lo pone) no es parte del valor.
      celdas[col[1]]=textoHtmlMoodle(col[1]==='grade'?td[2].replace(/<(a|button)\b[\s\S]*?<\/\1>/gi,' '):td[2]);
      if(col[1]==='grade'){const h=/\bcat_(\d+)_/.exec(atributoMoodle(td[1],'headers'));if(h)catId=h[1];}
    }
    if(!nombre||!('grade' in celdas))continue;
    filas.push({id:item[1],nombre,catId,nota:celdas.grade,rango:celdas.range||'',porcentaje:celdas.percentage||''});
  }
  return filas.map(f=>({...f,categoria:categorias.get(f.catId)||''}));
}
// «1,00–7,00» → {min:1,max:7}.
function rangoMoodle(t){
  const m=/(-?\d{1,4}(?:[.,]\d{1,5})?)\s*[–—-]\s*(-?\d{1,4}(?:[.,]\d{1,5})?)/.exec(String(t||''));
  if(!m)return null;
  const min=Number(m[1].replace(',','.')),max=Number(m[2].replace(',','.'));
  return Number.isFinite(min)&&Number.isFinite(max)&&max>min?{min,max}:null;
}
// Máximos que Moodle pone solo cuando el profe no define la escala.
const MAXIMOS_POR_DEFECTO_MOODLE=new Set([100,150]);
// Una fila de Moodle con la forma de una tarea de Canvas, para usar la misma
// lectura (notaDesdeCanvas), las partes y la revisión. Sin nota publicada
// («-»), o una nota en palabras («Aprobado»), no propone nada.
function tareaDesdeFilaMoodle(f,cursoNombre){
  // La categoría raíz se llama como el curso (a veces con otro espaciado): no es un grupo.
  const grupo={name:f.categoria&&palabrasMoodle(f.categoria)!==palabrasMoodle(cursoNombre)?f.categoria:''};
  const base={id:'w'+f.id,name:f.nombre,assignment_group:grupo};
  const nota=String(f.nota||'').trim();
  const valor=/^-?\d/.test(nota)?numeroMoodle(nota):null;
  if(valor===null)return {...base,grading_type:/^[-–—]?$/.test(nota)?'points':'pass_fail',submission:{}};
  if(/%\s*$/.test(nota))return {...base,grading_type:'percent',submission:{grade:String(valor).replace('.',',')+'%',score:null}};
  const r=rangoMoodle(f.rango);
  // Revisado con una cuenta UAI real (2026-12-16): casi todo se califica de 1
  // a 7, pero muchas actividades quedan con el rango por defecto (0–150) y
  // el profe igual escribe la nota 1–7 ahí. Con cualquier otro máximo es
  // puntaje: 6 de 10 en un cuestionario no es un 6,0.
  const escalaDeNota=r&&(r.max===7||MAXIMOS_POR_DEFECTO_MOODLE.has(r.max));
  if(!r||escalaDeNota&&valor>=1&&valor<=7)return {...base,grading_type:'letter_grade',submission:{grade:String(valor).replace('.',',')}};
  // Lo demás: puntaje sobre el máximo, que la revisión pasa a nota con la
  // exigencia del ramo (y la persona la ve y la corrige antes de guardar).
  return {...base,grading_type:'points',points_possible:r.max,submission:{score:valor}};
}
function tareasCursoMoodle(curso){
  return filasInformeMoodle(curso&&curso.tabla).map(f=>tareaDesdeFilaMoodle(f,curso.nombre));
}

// ─── Curso de Moodle → ramo de GradeHub ──────────────────────────────────────
// La UAI no tiene siglas: se compara por nombre. «Microeconomía - Sección 2
// (2026-2)» calza con el ramo «Microeconomía». Si dos ramos calzan igual de
// bien, no se adivina: la persona elige.
function palabrasMoodle(t){return normName(String(t||'')).replace(/[^a-z0-9ñ]+/g,' ').trim();}
// Un nombre de ramo muy corto («AE») calzaría dentro de cualquier curso.
const NOMBRE_RAMO_MOODLE_MIN=3;
function ramoDeCursoMoodle(curso,ramos){
  const textos=[curso&&curso.nombre,curso&&curso.corto].map(palabrasMoodle).filter(Boolean).map(t=>' '+t+' ');
  let mejor=null,largo=0,empate=false;
  for(const r of ramos||[]){
    const n=palabrasMoodle(r&&r.nombre);
    if(n.length<NOMBRE_RAMO_MOODLE_MIN||!textos.some(t=>t.includes(' '+n+' ')))continue;
    if(n.length>largo){mejor=r;largo=n.length;empate=false;}
    else if(n.length===largo)empate=true;
  }
  return empate?null:mejor;
}

// ─── Fechas y programas ──────────────────────────────────────────────────────
// En el calendario de Moodle solo vienen las entregas («Vencimiento de
// Control 1»); las pruebas las anuncia el profe en el foro de avisos.
const MODULOS_ENTREGA_MOODLE=new Set(['assign','quiz','turnitintooltwo','workshop','lesson','emarking']);
function nombreEventoMoodle(n){
  return textoHtmlMoodle(n).replace(/^(vencimiento|cierre|fecha l[ií]mite)(\s+de(l|\s+la)?)?\s+/i,'')
    .replace(/\s+(cierra|se cierra|vence|está en fecha de entrega|debe entregarse)$/i,'').trim();
}
function fechasCursoMoodle(eventos,cursoId){
  const tareas=[],eventosCurso=[];
  for(const e of Array.isArray(eventos)?eventos:[]){
    if(!e||Number(e.curso)!==Number(cursoId)||!(Number(e.inicio)>0))continue;
    const iso=new Date(Number(e.inicio)*1000).toISOString(),nombre=nombreEventoMoodle(e.nombre);
    if(!nombre)continue;
    if(MODULOS_ENTREGA_MOODLE.has(e.modulo)){if(/^(due|close)$/.test(e.tipo))tareas.push({name:nombre,due_at:iso});}
    else if(!e.modulo&&e.tipo==='course')eventosCurso.push({title:nombre,start_at:iso,all_day:false});
  }
  return {tareas,eventos:eventosCurso};
}
// Los avisos con la forma de un anuncio de Canvas (canvas-anuncios.js lee ahí
// «la prueba 2 será el viernes 11 a las 10:00»).
function anunciosCursoMoodle(avisos,cursoId){
  return (Array.isArray(avisos)?avisos:[]).filter(a=>a&&Number(a.curso)===Number(cursoId)&&Number(a.publicado)>0)
    .map(a=>({title:String(a.titulo||'').replace(/\s+/g,' ').trim(),texto:String(a.texto||'').replace(/[ \t]+/g,' ').trim(),
      posted_at:new Date(Number(a.publicado)*1000).toISOString()}));
}
function propuestasFechasMoodle(cursos,eventos,avisos,ahora=new Date()){
  const out=[],usados=new Set();
  for(const c of cursos||[]){
    const ramo=(S.ramos||[]).find(r=>r.id===c.ramoId);if(!ramo)continue;
    const f=fechasCursoMoodle(eventos,c.id);
    const desdeAnuncios=typeof propuestasAnunciosCanvas==='function'?propuestasAnunciosCanvas(anunciosCursoMoodle(avisos,c.id),ramo,ahora):[];
    const delCalendario=resumenFechasCanvas(f.tareas,ramo,ahora,[],f.eventos).propuestas
      .filter(p=>!desdeAnuncios.some(a=>a.target===p.target)).map(p=>({...p,origen:'webcursos'}));
    // Cátedra y ayudantía en el mismo ramo: una sola fecha por evaluación.
    for(const p of delCalendario.concat(desdeAnuncios)){
      if(p.target&&usados.has(p.target))continue;
      if(p.target)usados.add(p.target);
      out.push(p);
    }
  }
  return out.sort((a,b)=>(a.fecha+(a.hora||'')).localeCompare(b.fecha+(b.hora||''))).slice(0,ICS_IMPORT_MAX_EVENTS);
}
// «Programa del curso   Archivo» → «Programa del curso».
function nombreProgramaMoodle(n){return String(n||'').replace(/\s+/g,' ').replace(/\s*Archivo$/i,'').trim();}
function programasPendientesMoodle(cursos){
  const vistos=new Set(),out=[];
  for(const c of cursos||[]){
    const ramo=(S.ramos||[]).find(r=>r.id===c.ramoId);
    const pdf=c.base64?{id:0,nombre:'Programa oficial'}:(c.programas||[]).find(p=>p&&p.pdf&&Number(p.id)>0);
    if(!ramo||!pdf||vistos.has(ramo.id))continue;
    // Con ponderaciones ya puestas, el PDF de la intranet no se ofrece.
    if(c.base64&&(ramo.categorias||[]).length)continue;
    if(typeof ramoTieneProgramaCargado==='function'&&ramoTieneProgramaCargado(ramo))continue;
    vistos.add(ramo.id);
    out.push({ramoId:ramo.id,nombre:ramo.nombre,recurso:Number(pdf.id),titulo:nombreProgramaMoodle(pdf.nombre),...(c.base64?{base64:c.base64}:{})});
  }
  return out;
}

// ─── Flujo ───────────────────────────────────────────────────────────────────
let moodleCursosDraft=[],_moodleTodo=null;
function avisoMoodle(texto,error){
  const el=document.querySelector('#modal.open #s-moodle-estado');
  if(el){el.textContent=texto;el.classList.toggle('es-error',!!error);}
  else if(texto)showToast(texto,!!error);
}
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
      +'<div class="canvas-nota-campos"><div><label for="wm-ramo-'+i+'">Ramo</label><select class="feedback-select" id="wm-ramo-'+i+'" aria-describedby="wm-curso-'+i+'" onchange="elegirRamoMoodle('+i+',this.value)">'+opcionesRamoMoodle(c.ramoId)+'</select></div></div></section>').join('')+'</div>',
    '<div class="modal-btns"><button class="btn-cancel" type="button" onclick="closeModal()">Cancelar</button><button class="btn-confirm" type="button" onclick="revisarNotasMoodle()">Seguir</button></div>'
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
  const t=_moodleTodo,portal=t.uai?{nombre:'Mi UAI'}:portalNotasTenant()||{nombre:'Webcursos'};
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
  abrirRevisionNotasCanvas(propuestas,yaTienes,'',portal.nombre);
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
  const t=_moodleTodo,portal=t.uai?{nombre:'Mi UAI'}:portalNotasTenant()||{nombre:'Webcursos'};
  const lista=programasPendientesMoodle(t.cursos);
  if(!lista.length||typeof abrirProgramaPdf!=='function')return false;
  t.programasListos=lista;
  document.getElementById('modal-content').innerHTML=`<h2 class="modal-title" id="modal-titulo">Programas de tus ramos</h2>
    <p class="modal-desc">${t.uai?'Encontramos el programa de '+(lista.length===1?'este ramo':'estos ramos'):'Tu profe subió el programa de '+(lista.length===1?'este ramo':'estos ramos')+' a '+esc(portal.nombre)}. Si lo lees, te proponemos las ponderaciones y las revisas antes de guardar.</p>
    <div class="agent-ramo-list">${lista.map((p,i)=>`<div class="agent-ramo-row"><span><b>${esc(p.nombre)}</b><small>${esc(p.titulo)}</small></span>
      <button type="button" class="horario-accion" onclick="leerProgramaMoodle(${i})" aria-label="Leer el programa de ${esc(p.nombre)}">Leer</button></div>`).join('')}</div>
    <p class="canvas-aviso" id="s-moodle-programa" role="status" aria-atomic="true"></p>
    <div class="modal-btns"><button type="button" class="btn-confirm" onclick="closeModal()">Listo</button></div>`;
  openModal();
  return true;
}
let _moodleBajando=false;
async function leerProgramaMoodle(i){
  const p=(_moodleTodo?.programasListos||[])[i],portal=portalNotasTenant(),plugin=pluginMoodle();
  if(!p||!portal||_moodleBajando||!p.base64&&!plugin)return;
  const estado=document.getElementById('s-moodle-programa');
  const decir=(texto,error)=>{if(estado&&estado.isConnected){estado.textContent=texto;estado.classList.toggle('es-error',!!error);}else if(error)showToast(texto,true);};
  _moodleBajando=true;decir('Bajando el programa de '+p.nombre+'…');
  let archivo=null;
  try{
    const r=p.base64?{base64:p.base64}:await plugin.descargarPrograma({sitio:portal.host,recurso:p.recurso});
    archivo=new File([blobDeBase64Pdf(r&&r.base64)],'programa-'+normName(p.nombre).replace(/[^a-z0-9]+/g,'-').slice(0,40)+'.pdf',{type:'application/pdf'});
  }catch(e){
    decir((e&&e.code)==='NO_PDF'?'Ese programa no está en PDF. Bájalo desde '+portal.nombre+' y súbelo como foto.':'No pudimos bajar el programa. Revisa la conexión e inténtalo de nuevo.',true);
    track('portal_programa_error',{portal:portal.nombre,motivo:(e&&e.code)||'otro'});
    return;
  }finally{_moodleBajando=false;}
  track('portal_programa_abierto',{portal:portal.nombre});
  abrirProgramaPdf(p.ramoId,{archivo,origen:'webcursos'});
}
// Cierra la sesión de Webcursos guardada en este teléfono. También al salir
// de GradeHub (salida-cuenta.js): la siguiente persona no entra con la tuya.
async function olvidarSesionMoodle(avisar){
  const portal=portalNotasTenant(),plugin=pluginMoodle();
  try{if(plugin)await plugin.olvidar({sitio:portal?portal.host:''});}catch(e){}
  if(avisar)avisoMoodle('Cerraste la sesión de '+(portal?portal.nombre:'Webcursos')+' en este teléfono.');
}
async function olvidarMoodleCuenta(){
  // Sin cuenta ya no hay plugin (pluginMoodle la pide): se llama directo.
  try{
    const nativo=enAppNativa()&&window.Capacitor?.Plugins?.GradeHubMoodle;
    if(nativo)await nativo.olvidar({});
  }catch(e){}
  moodleCursosDraft=[];_moodleTodo=null;
}
// La sección de Ajustes: una acción principal (traer notas) y cerrar sesión.
function pintarMoodleAjustes(){
  const caja=document.getElementById('s-moodle');
  const portal=portalNotasTenant();
  if(!caja||!portal||!moodleNotasDisponible())return;
  caja.innerHTML=`<div class="canvas-cabecera">
      <span class="canvas-marca">${iconoAjustesCanvas(PERFIL_ICONOS.ficha||'')}</span>
      <div><h3 id="s-moodle-titulo" tabindex="-1">${esc(portal.nombre)}</h3>
        <p>Entra con ${esc(portal.cuenta)} en la página de ${esc(portal.nombre)}, dentro de la app.</p></div>
    </div>
    <section class="canvas-importar" aria-labelledby="s-moodle-importar">
      <h4 id="s-moodle-importar">Importar a GradeHub</h4>
      <p>Revisas cada nota y cada fecha antes de guardarla.</p>
      <div class="canvas-filas">
        <button type="button" class="canvas-fila" onclick="traerNotasMoodle()">
          ${iconoAjustesCanvas(PERFIL_ICONOS.ficha||'','canvas-fila-icono')}
          <span><strong>Traer notas, fechas y programas</strong><small>Lo que tus profes publicaron este semestre</small></span>
          ${iconoAjustesCanvas('<path d="m9 6 6 6-6 6"/>','canvas-fila-flecha')}
        </button>
      </div>
    </section>
    <p class="canvas-aviso" id="s-moodle-estado" role="status" aria-atomic="true"></p>
    <p class="settings-help">Tu clave la escribes solo en la página de Microsoft: GradeHub no la ve ni la guarda. Tus notas, avisos y programas se leen en este teléfono y solo se guarda lo que apruebes.</p>
    <button type="button" class="canvas-desconectar" onclick="olvidarSesionMoodle(true)">Cerrar sesión de ${esc(portal.nombre)}</button>`;
}
