// Lee lo que entrega el plugin de Webcursos (ver src/app/moodle-notas.js): la
// tabla de notas, los ramos, las fechas y los programas. No guarda nada.
// Va en moodle.js, que se baja al tocar «Traer notas, fechas y programas».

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
    const pdf=(c.programas||[]).find(p=>p&&p.pdf&&Number(p.id)>0);
    if(!ramo||!pdf||vistos.has(ramo.id))continue;
    if(typeof ramoTieneProgramaCargado==='function'&&ramoTieneProgramaCargado(ramo))continue;
    vistos.add(ramo.id);
    out.push({ramoId:ramo.id,nombre:ramo.nombre,recurso:Number(pdf.id),titulo:nombreProgramaMoodle(pdf.nombre)});
  }
  return out;
}
