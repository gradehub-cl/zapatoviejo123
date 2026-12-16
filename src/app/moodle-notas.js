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
// Acá se leen las tablas, se buscan los ramos y la revisión es la de Canvas
// (canvas-notas.js): de a una, con «Omitir», sin pisar una casilla con nota.
//
// En ios los botones van con onclick, como canvas-notas.js de esta rama
// (acciones.js con data-accion solo existe en main).
//
// Lo que manda el plugin: [{id, nombre, corto, tabla}], con `tabla` el HTML de
// <table class="user-grade">…</table> que arma grade/report/user de Moodle.

function portalNotasTenant(){return (typeof NOTAS_PORTAL_POR_TENANT!=='undefined'&&NOTAS_PORTAL_POR_TENANT[S.tenant])||null;}
// Igual que pluginCanvas: la respuesta se descarta si cambió la cuenta o el
// estado mientras la persona estaba en Webcursos.
function pluginMoodle(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  const nativo=enAppNativa()&&cap?.Plugins?.GradeHubMoodle;
  const cuenta=typeof currentUser!=='undefined'&&currentUser?.id,estado=S;
  if(!nativo||!cuenta)return null;
  const invocar=async(metodo,args={})=>{
    const respuesta=await nativo[metodo](args);
    if(currentUser?.id!==cuenta||S!==estado)throw new Error('Cambió la cuenta de GradeHub.');
    return respuesta;
  };
  return {leerNotas:args=>invocar('leerNotas',args),olvidar:args=>invocar('olvidar',args)};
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
  // el profe igual escribe la nota 1–7 ahí. Un valor entre 1 y 7 es la nota.
  if(!r||valor>=1&&valor<=7)return {...base,grading_type:'letter_grade',submission:{grade:String(valor).replace('.',',')}};
  // Fuera de 1–7: puntaje sobre el máximo, que la revisión pasa a nota con la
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

// ─── Flujo ───────────────────────────────────────────────────────────────────
let moodleCursosDraft=[];
function avisoMoodle(texto,error){
  const el=document.querySelector('#modal.open #s-moodle-estado');
  if(el){el.textContent=texto;el.classList.toggle('es-error',!!error);}
  else if(texto)showToast(texto,!!error);
}
async function traerNotasMoodle(){
  const portal=portalNotasTenant(),plugin=moodleNotasDisponible()&&pluginMoodle();
  if(!portal||!plugin)return;
  avisoMoodle('');
  let cursos;
  try{
    const r=await plugin.leerNotas({sitio:portal.host});
    cursos=Array.isArray(r&&r.cursos)?r.cursos:[];
  }catch(e){
    const msg=String(e&&e.message||'');
    if((e&&e.code)==='CANCELADO'||/cancel/i.test(msg))return;
    avisoMoodle(/cuenta de GradeHub/.test(msg)?msg:'No pudimos leer tus notas de '+portal.nombre+'. Revisa la conexión e inténtalo de nuevo.',true);
    track('portal_notas_error',{portal:portal.nombre});
    return;
  }
  const ramos=S.ramos||[];
  moodleCursosDraft=cursos.map(c=>{
    const tareas=tareasCursoMoodle(c);
    const conNota=tareas.filter(t=>notaDesdeCanvas(t)).length;
    const ramo=ramoDeCursoMoodle(c,ramos);
    return {nombre:String(c&&c.nombre||'Curso').slice(0,200),tareas,conNota,ramoId:ramo?ramo.id:''};
  }).filter(c=>c.conNota>0);
  track('portal_notas',{portal:portal.nombre,cursos:cursos.length,con_notas:moodleCursosDraft.length,sin_ramo:moodleCursosDraft.filter(c=>!c.ramoId).length});
  if(!moodleCursosDraft.length){
    avisoMoodle(cursos.length?portal.nombre+' no tiene notas publicadas para tus cursos de este semestre.':'No encontramos cursos de este semestre en '+portal.nombre+'.');
    return;
  }
  // Solo si algún curso con notas no calza con un ramo se pregunta dónde va.
  if(moodleCursosDraft.some(c=>!c.ramoId)){renderEmparejarMoodle();openModal();return;}
  revisarNotasMoodle();
}
function opcionesRamoMoodle(elegido){
  return '<option value="">No es ninguno de mis ramos</option>'+(S.ramos||[]).map(r=>
    '<option value="'+esc(r.id)+'"'+(r.id===elegido?' selected':'')+'>'+esc(r.nombre)+'</option>').join('');
}
function renderEmparejarMoodle(){
  const portal=portalNotasTenant()||{nombre:'Webcursos'};
  document.getElementById('modal-content').innerHTML=[
    '<h2 class="modal-title" id="modal-titulo">Tus cursos de '+esc(portal.nombre)+'</h2>',
    '<p class="canvas-nota-intro">Estos cursos tienen notas. Elige a qué ramo corresponde cada uno.</p>',
    '<div class="canvas-nota-lista">'+moodleCursosDraft.map((c,i)=>
      '<section class="canvas-nota"><header class="canvas-nota-contexto"><h4 id="wm-curso-'+i+'">'+esc(c.nombre)+'</h4>'
      +'<p class="canvas-nota-origen">'+c.conNota+(c.conNota===1?' nota publicada':' notas publicadas')+'</p></header>'
      +'<div class="canvas-nota-campos"><div><label for="wm-ramo-'+i+'">Ramo</label><select class="feedback-select" id="wm-ramo-'+i+'" aria-describedby="wm-curso-'+i+'" onchange="elegirRamoMoodle('+i+',this.value)">'+opcionesRamoMoodle(c.ramoId)+'</select></div></div></section>').join('')+'</div>',
    '<div class="modal-btns"><button class="btn-cancel" type="button" onclick="closeModal()">Cancelar</button><button class="btn-confirm" type="button" onclick="revisarNotasMoodle()">Seguir</button></div>'
  ].join('');
}
function elegirRamoMoodle(i,ramoId){
  const c=moodleCursosDraft[i];if(!c)return;
  c.ramoId=(S.ramos||[]).some(r=>r.id===ramoId)?ramoId:'';
}
function revisarNotasMoodle(){
  const portal=portalNotasTenant()||{nombre:'Webcursos'};
  fuenteNotasRevision=portal.nombre;
  let propuestas=[],yaTienes=0;const usados=new Set();
  for(const c of moodleCursosDraft){
    const ramo=(S.ramos||[]).find(r=>r.id===c.ramoId);
    // Dos cursos al mismo ramo (cátedra y ayudantía): se leen los dos, pero
    // cada casilla recibe una sola nota.
    if(!ramo)continue;
    const res=resumenNotasCanvas(c.tareas,ramo);
    for(const p of res.propuestas){
      if(p.target&&usados.has(p.target)){p.target=null;p.elegir=true;}
      if(p.target)usados.add(p.target);
      propuestas.push(p);
    }
    yaTienes+=res.conteos.yaTienes||0;
  }
  moodleCursosDraft=[];
  const anteriores=canvasNotasDraft;canvasNotasDraft=propuestas;
  const hay=colaNotasCanvas().length>0;canvasNotasDraft=anteriores;
  if(!hay){
    closeModal();fuenteNotasRevision='Canvas';
    showToast(yaTienes?'Ya tienes todas las notas que '+portal.nombre+' publicó.':'No hay notas de '+portal.nombre+' para tus ramos.');
    return;
  }
  abrirRevisionNotasCanvas(propuestas,yaTienes,portal.nombre);
  openModal();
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
  moodleCursosDraft=[];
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
      <p>Revisas cada nota antes de guardarla.</p>
      <div class="canvas-filas">
        <button type="button" class="canvas-fila" onclick="traerNotasMoodle()">
          ${iconoAjustesCanvas(PERFIL_ICONOS.ficha||'','canvas-fila-icono')}
          <span><strong>Traer notas</strong><small>Calificaciones publicadas</small></span>
          ${iconoAjustesCanvas('<path d="m9 6 6 6-6 6"/>','canvas-fila-flecha')}
        </button>
      </div>
    </section>
    <p class="canvas-aviso" id="s-moodle-estado" role="status" aria-atomic="true"></p>
    <p class="settings-help">Tu clave la escribes solo en la página de Microsoft: GradeHub no la ve ni la guarda. Tus notas se leen en este teléfono y solo se guardan las que apruebes.</p>
    <button type="button" class="canvas-desconectar" onclick="olvidarSesionMoodle(true)">Cerrar sesión de ${esc(portal.nombre)}</button>`;
}
