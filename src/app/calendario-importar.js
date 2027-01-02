

// ─── IMPORTAR FECHAS DESDE .ICS ─────────────────────────────────────────────
// Un .ics viene de fuera de GradeHub: se parsea como texto acotado, se propone
// y recién se aplica después de que la persona revise cada fila. Nunca toca
// pesos, notas ni una fecha existente.
const ICS_IMPORT_MAX_BYTES=512*1024;
const ICS_IMPORT_MAX_EVENTS=250;
const ICS_IMPORT_TITLE_MAX=180;
let icsImportDraft=[];

function bytesIcs(text){
  const value=String(text||'');
  return typeof TextEncoder==='function' ? new TextEncoder().encode(value).length : value.length;
}
function fechaDesdeIcs(value){
  const m=String(value||'').match(/^(\d{4})(\d{2})(\d{2})(?:T\d{4}(?:\d{2})?Z?)?$/);
  if(!m)return null;
  const y=Number(m[1]),mes=Number(m[2]),dia=Number(m[3]);
  const d=new Date(Date.UTC(y,mes-1,dia));
  if(d.getUTCFullYear()!==y||d.getUTCMonth()!==mes-1||d.getUTCDate()!==dia)return null;
  return m[1]+'-'+m[2]+'-'+m[3];
}
// La hora de Chile de un DTSTART, o null si es de día completo o no se sabe de
// qué huso es. Sin huso o con el de Santiago vale la escrita; en UTC se
// convierte. Las 00:00 son como varios portales escriben «todo el día».
function horaDesdeIcs(value,parametros=''){
  const m=String(value||'').match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);
  if(!m)return null;
  let hora=m[4]+':'+m[5];
  if(m[7])hora=horaChileCanvas(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]||'00'}Z`);
  else{
    const huso=(/(?:^|;)TZID="?([^";]+)/i.exec(parametros)||[])[1];
    if(huso&&!/Santiago|Pacific SA/i.test(huso))return null;
  }
  return hora&&HORA_RE.test(hora)&&hora!=='00:00'?hora:null;
}
// De una pasada: «\\n» es una barra y una n, no un salto de línea.
function desescaparIcs(value){
  return String(value||'').replace(/\\([\\;,nN])/g,(_,c)=>c==='n'||c==='N'?' ':c);
}
// tolerante: solo para el feed de Canvas, que trae todos los cursos y lo ya
// pasado. Un evento malo se salta en vez de botar el archivo, y el tope de
// eventos lo aplica propuestasCanvasIcs después de quitar lo pasado. Un .ics
// subido a mano sigue estricto.
function parseIcsCalendario(text,{inicioCrudo=false,tolerante=false}={}){
  if(typeof text!=='string'||!text.trim())throw new Error('El archivo está vacío');
  if(bytesIcs(text)>ICS_IMPORT_MAX_BYTES)throw new Error('El archivo supera el límite de 500 KB');
  // Outlook y algunos portales guardan el archivo con BOM al inicio.
  text=text.replace(/^\uFEFF/,'');
  if(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text))throw new Error('El archivo contiene caracteres no válidos');

  const raw=text.replace(/\r\n?/g,'\n').split('\n');
  const lines=[];
  raw.forEach(line=>{
    if(line.length>2000)throw new Error('El archivo tiene una línea demasiado larga');
    if(/^[ \t]/.test(line)&&lines.length)lines[lines.length-1]+=line.slice(1);
    else lines.push(line);
  });
  if(!lines.some(l=>l.trim().toUpperCase()==='BEGIN:VCALENDAR')||!lines.some(l=>l.trim().toUpperCase()==='END:VCALENDAR'))throw new Error('No parece ser un calendario .ics');

  // Las marcas BEGIN/END no distinguen mayúsculas y pueden traer espacios al
  // final. Lo que va dentro de un evento (una alarma VALARM) no es del evento:
  // su SUMMARY no puede tapar el título.
  const marca=line=>line.trim().toUpperCase();
  const blocks=[];let event=null,dentro=0;
  lines.forEach(line=>{
    const m=marca(line);
    if(m==='BEGIN:VEVENT'){
      if(event)throw new Error('El archivo tiene eventos mal cerrados');
      event=[];dentro=0;return;
    }
    if(m==='END:VEVENT'){
      if(!event)throw new Error('El archivo tiene eventos mal cerrados');
      blocks.push(event);event=null;return;
    }
    if(!event)return;
    if(m.startsWith('BEGIN:')){dentro++;return;}
    if(m.startsWith('END:')){dentro=Math.max(0,dentro-1);return;}
    if(!dentro)event.push(line);
  });
  if(event)throw new Error('El archivo tiene eventos sin cerrar');
  if(!blocks.length)throw new Error('No encontramos eventos en este calendario');
  if(!tolerante&&blocks.length>ICS_IMPORT_MAX_EVENTS)throw new Error('El archivo trae más de 250 eventos');

  // Moodle (Webcursos UAI, Aula USM) pone el curso en CATEGORIES y no en el título. En otros
  // calendarios esa línea es una etiqueta personal y no dice de qué ramo es.
  const esMoodle=lines.some(line=>/^PRODID:.*Moodle/i.test(line));
  const eventos=blocks.map((block,index)=>{
    let summary='',start='',husoInicio='',curso='',cancelado=false;
    block.forEach(line=>{
      const cut=line.indexOf(':');if(cut<1)return;
      const key=line.slice(0,cut).split(';')[0].toUpperCase();
      const value=line.slice(cut+1);
      if(key==='SUMMARY'&&!summary)summary=desescaparIcs(value);
      if(key==='DTSTART'&&!start){start=value;husoInicio=line.slice(0,cut);}
      if(key==='STATUS'&&/^CANCELLED$/i.test(value.trim()))cancelado=true;
      if(esMoodle&&key==='CATEGORIES'&&!curso)curso=desescaparIcs(value).trim().replace(/\s+/g,' ').slice(0,ICS_IMPORT_TITLE_MAX);
    });
    // Una clase o prueba cancelada (Google la exporta así) no es una fecha.
    if(cancelado)return null;
    summary=summary.trim().replace(/\s+/g,' ');
    // Una hora en UTC es de otro día cerca de la medianoche: las 23:59 de Chile
    // llegan como las 02:59Z del día siguiente.
    const escrita=fechaDesdeIcs(start),fecha=escrita&&(fechaChileIcs(start)||escrita);
    const falta=!summary||summary.length>ICS_IMPORT_TITLE_MAX||/[\u0000-\u001F\u007F]/.test(summary)?'un título válido':!fecha?'una fecha válida':'';
    if(falta){if(tolerante)return null;throw new Error('El evento '+(index+1)+' no trae '+falta);}
    const hora=horaDesdeIcs(start.trim(),husoInicio);
    return {titulo:summary,fecha,...(hora?{hora}:{}),...(curso?{curso}:{}),...(inicioCrudo?{inicio:start}:{})};
  }).filter(Boolean);
  if(!eventos.length&&!tolerante)throw new Error('No encontramos eventos en este calendario');
  return eventos;
}

function claveDestinoIcs(target){
  return target.ramo.id+'|'+target.cat.id+'|'+(target.nota?target.nota.id:'');
}
function fechaDisponibleIcs(item){return !item.fecha&&!item.fechaQuitada;}
function destinosIcs({incluirOcupados=false}={}){
  const out=[];
  (S.ramos||[]).forEach(r=>(r.categorias||[]).forEach(cat=>{
    if(incluirOcupados||fechaDisponibleIcs(cat))out.push({ramo:r,cat,nota:null});
    (cat.notas||[]).forEach(nota=>{
      if(incluirOcupados||fechaDisponibleIcs(nota))out.push({ramo:r,cat,nota});
    });
    // «Controles» con 3 casillas y ninguna escrita: cada una puede recibir su
    // fecha. Sin esto, «Control 2» caía en el Control 1 o en todo el grupo. La
    // casilla se crea recién al confirmar, sin nota (como abrirCasilla).
    out.push(...casillasVaciasIcs(r,cat));
  }));
  return out;
}
function etiquetaDestinoIcs(target){
  return target.ramo.nombre+' · '+(target.nota?nombreNotaCasilla(target.ramo,target.cat,target.nota):target.cat.nombre);
}
// El mismo id que usan los anuncios de Canvas (canvas-anuncios.js): para la
// revisión son el mismo destino.
function casillasVaciasIcs(ramo,cat){
  if(!Number.isInteger(cat.slots)||cat.slots<2||cat.fechaQuitada)return [];
  const out=[];
  for(let slot=0;slot<cat.slots;slot++)if(!(cat.notas||[]).some(n=>n.slot===slot)){
    out.push({ramo,cat,virtual:true,nota:{id:'@canvas-slot-'+slot,nombre:etiquetaCasilla(ramo,cat,slot),slot,valor:null,peso:1}});
  }
  return out;
}
// «Control 3» no es el Control 1 aunque los dos sean controles.
function numeroDistintoIcs(nombres,nombre){
  const numero=t=>(/(\d+)\s*$/.exec(String(t||'').trim())||[])[1];
  const n=numero(nombre),otros=nombres.map(numero).filter(Boolean);
  return !!n&&otros.length>0&&!otros.some(o=>Number(o)===Number(n));
}
function prefijosEvaluacionIcs(nombre){
  const normal=normName(nombre).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  if(!normal)return [];
  const compact=normal.replace(/\s/g,'');
  const first=(normal.match(/^([a-z]+)\s*(\d+)?/)||[]);
  const word=first[1]||'',number=first[2]||'';
  const short=word.startsWith('interrogacion')?'i'
    :word.startsWith('solemne')?'s'
    :word.startsWith('examen')?'ex'
    :word.startsWith('prueba')?'p'
    :word.startsWith('control')?'c'
    :word.startsWith('laboratorio')?'l'
    :word.startsWith('tarea')?'t'
    :word.startsWith('quiz')?'q'
    :word.startsWith('evaluacion')?'ev'
    :word.slice(0,Math.min(3,word.length));
  return [...new Set([normal,compact,word+(number||''),short+(number||'')].filter(Boolean))];
}
function coincidenciaIcs(evento,targets){
  const title=normName(evento.titulo).replace(/[—–-]/g,' ').replace(/\s+/g,' ').trim();
  const matches=targets.filter(target=>{
    const ramo=normName(target.ramo.nombre);
    if(!ramo||!title.endsWith(ramo))return false;
    const prefijo=title.slice(0,title.length-ramo.length).trim();
    const nombres=target.nota?[target.nota.nombre,nombreNotaCasilla(target.ramo,target.cat,target.nota)]:[target.cat.nombre];
    return nombres.some(nombre=>prefijosEvaluacionIcs(nombre).includes(prefijo));
  });
  return matches.length===1?claveDestinoIcs(matches[0]):null;
}
// Lógica compartida por el calendario web y el conector iOS de Canvas UC.
// Recibe respuestas sintéticas o del GET de Canvas; no toca el token, notas,
// ponderaciones ni fechas guardadas. Todo resultado pasa por renderRevisionIcs.
function siglaRamoCanvas(r){
  return String((typeof siglaDeRamo==='function'?siglaDeRamo(r,S.tenant):null)||r.sigla||'').toUpperCase();
}
function fechaChileCanvas(dueAt){
  const d=new Date(dueAt);if(Number.isNaN(d.getTime()))return null;
  const piezas=new Intl.DateTimeFormat('en-US',{timeZone:globalThis.GH_HORA_PAIS?.zona||'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
  const v=Object.fromEntries(piezas.map(p=>[p.type,p.value]));
  return v.year+'-'+v.month+'-'+v.day;
}
function tipoEvaluacionCanvas(nombre){
  const n=normName(nombre).replace(/[^a-z0-9 ]/g,' ').trim();
  const m=/^(interrogacion|solemne|prueba|control|tarea|quiz|laboratorio|examen|evaluacion|i\s*\d|s\s*\d|p\s*\d|c\s*\d|t\s*\d|q\s*\d|ex\s*\d)/.exec(n);
  if(!m)return null;
  const v=m[1];
  return /^i\s*\d/.test(v)?'interrogacion':/^s\s*\d/.test(v)?'solemne':/^p\s*\d/.test(v)?'prueba':/^c\s*\d/.test(v)?'control':/^t\s*\d/.test(v)?'tarea':/^q\s*\d/.test(v)?'quiz':/^ex\s*\d/.test(v)?'examen':v;
}
// La hora de Chile ("HH:MM") de una fecha ISO de Canvas.
function horaChileCanvas(iso){
  const d=new Date(iso);if(Number.isNaN(d.getTime()))return null;
  const v=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:globalThis.GH_HORA_PAIS?.zona||'America/Santiago',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(p=>[p.type,p.value]));
  const h=(v.hour==='24'?'00':v.hour)+':'+v.minute;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(h)?h:null;
}
// Cuánto se parece una tarea o evento de Canvas a una evaluación del ramo:
// 3 nombre exacto ("I2" ↔ "Interrogación 2"), 2 por el grupo de Canvas, 1 solo
// por el tipo ("Control" ↔ "Controles"), 0 nada. Lo comparten fechas y notas.
function puntajeCanvas(nombres,nombre,grupo){
  const prefijos=nombres.flatMap(prefijosEvaluacionIcs);
  const exacta=(pista)=>prefijosEvaluacionIcs(pista).some(p=>p.length>=2&&prefijos.includes(p));
  if(exacta(nombre))return 3;
  if(grupo&&exacta(grupo))return 2;
  const tipos=nombres.map(tipoEvaluacionCanvas);
  return tipos.includes(tipoEvaluacionCanvas(nombre))&&tipoEvaluacionCanvas(nombre)?1
    :grupo&&tipos.includes(tipoEvaluacionCanvas(grupo))&&tipoEvaluacionCanvas(grupo)?1:0;
}
// Sin el curso entre corchetes ni el sufijo de pregunta. {0,} en vez de un
// asterisco al final: seguido de la barra parece el cierre de un comentario
// para los tests que leen el bundle sin comentarios.
function nombreLimpioCanvas(texto){
  const titulo=String(texto||'').replace(/\s*\[[^\]]*\]\s{0,}/g,' ').trim();
  return /^P\s*\d+$/i.test(titulo)?titulo:titulo.replace(/[\s_-]*P(regunta)?\s*\d+$/i,'').trim();
}
// Tareas (con su fecha de entrega) y eventos del calendario del curso (con la
// hora de inicio: así publican muchos profes UC las interrogaciones). Un
// evento que no parece evaluación ("Clase suspendida") no se propone.
function resumenFechasCanvas(tareas,ramo,ahora,grupos=[],eventos=[]){
  const hoy=fechaChileCanvas(ahora||new Date());
  const porGrupo=new Map((grupos||[]).map(g=>[String(g.id),String(g.name||'')]));
  const listaTareas=Array.isArray(tareas)&&tareas.length?tareas:(grupos||[]).flatMap(g=>(g.assignments||[]).map(t=>({...t,assignment_group_id:g.id})));
  // Primero los eventos: traen la hora real de la prueba.
  const listaEventos=(Array.isArray(eventos)?eventos:[]).filter(Boolean).map(e=>({name:e.title,due_at:e.start_at,
    hora:e.all_day?null:horaChileCanvas(e.start_at),evento:true}));
  const entrada=listaEventos.concat(listaTareas);
  // Con las ocupadas: una coincidencia exacta que ya tiene fecha no cede su
  // propuesta a otra evaluación del mismo tipo (#1213).
  const destinos=destinosIcs({incluirOcupados:true}).filter(t=>t.ramo.id===ramo.id&&(t.nota||!(t.cat.notas||[]).length));
  const usados=new Set(),vistas=new Set(),propuestas=[];
  const conteos={total:entrada.length,tareas:listaTareas.length,eventos:listaEventos.length,
    sinFecha:0,pasadas:0,duplicadas:0,sinDestino:0,noEvaluacion:0};
  for(const tarea of entrada){
    if(!tarea||!tarea.due_at){conteos.sinFecha++;continue;}
    const fecha=fechaChileCanvas(tarea.due_at);
    if(!fecha){conteos.sinFecha++;continue;}
    if(fecha<hoy){conteos.pasadas++;continue;}
    // «P1» o «P2» es el nombre de la evaluación, no el sufijo de pregunta (#1213).
    const titulo=String(tarea.name||'').replace(/\s*\[[^\]]*\]\s{0,}/g,' ').trim();
    const nombre=/^P\s*\d+$/i.test(titulo)?titulo:nombreLimpioCanvas(tarea.name);
    if(!nombre){conteos.sinDestino++;continue;}
    const grupo=String(tarea.assignment_group?.name||porGrupo.get(String(tarea.assignment_group_id))||'').trim();
    const clave=normName(nombre)+'|'+fecha+'|'+normName(grupo);
    if(vistas.has(clave)){conteos.duplicadas++;continue;}
    vistas.add(clave);
    const nombresDe=t=>t.nota?[t.nota.nombre,nombreNotaCasilla(t.ramo,t.cat,t.nota)]:[t.cat.nombre];
    const candidatos=destinos.map(t=>({t,p:puntajeCanvas(nombresDe(t),nombre,grupo)}))
      .filter(x=>x.p>0&&!(x.p===1&&numeroDistintoIcs(nombresDe(x.t),nombre)))
      .sort((a,b)=>b.p-a.p);
    if(tarea.evento&&!candidatos.length&&!tipoEvaluacionCanvas(nombre)){conteos.noEvaluacion++;continue;}
    // Una coincidencia por nombre o grupo sigue siendo la mejor aunque esa
    // evaluación ya tenga fecha. No pasar a otra solo porque sea del mismo tipo.
    const mejor=candidatos[0]?.p;
    const libre=candidatos.find(({t,p})=>p===mejor&&fechaDisponibleIcs(t.nota||t.cat)&&!usados.has(claveDestinoIcs(t)));
    const target=libre?claveDestinoIcs(libre.t):null;
    if(target)usados.add(target);else conteos.sinDestino++;
    propuestas.push({titulo:nombre+' · '+ramo.nombre,fecha,...(tarea.hora?{hora:tarea.hora}:{}),ramoId:ramo.id,target,origen:'canvas'});
  }
  return {propuestas,conteos};
}
function fechasCanvas(tareas,ramo,ahora,grupos){return resumenFechasCanvas(tareas,ramo,ahora,grupos).propuestas;}
function prepararImportacionIcs(text){
  const targets=destinosIcs(),usados=new Set();
  return parseIcsCalendario(text).map(evento=>{
    // Dos eventos para la misma evaluación: el primero queda elegido. Antes
    // iban los dos y aplicar rechazaba todo, también las fechas buenas.
    let target=coincidenciaIcs(evento,targets);
    if(usados.has(target))target=null;else if(target)usados.add(target);
    return {...evento,target,ramoId:target?targets.find(t=>claveDestinoIcs(t)===target).ramo.id:null};
  });
}
function aplicarPropuestasIcs(propuestas){
  const targets=new Map(destinosIcs().map(target=>[claveDestinoIcs(target),target]));
  if(enAppNativa())validarContextoFechasCanvas();
  const elegidas=(propuestas||[]).filter(p=>p&&p.target);
  if(!elegidas.length)return 0;
  const seen=new Set();
  elegidas.forEach(p=>{
    if(seen.has(p.target))throw new Error('Una evaluación no puede recibir dos fechas');
    seen.add(p.target);
    if(p.origen==='canvas-anuncio')targets.set(p.target,validarPropuestaAnuncioCanvas(p));
    if(!targets.has(p.target))throw new Error('Una de las fechas ya no está disponible');
    if(!fechaDesdeIcs(String(p.fecha||'').replace(/-/g,'')))throw new Error('Una fecha propuesta no es válida');
  });
  elegidas.forEach(p=>{
    const target=targets.get(p.target);
    if(target.virtual){
      target.nota=asignarCalificacionNota({id:uid(),nombre:target.nota.nombre,peso:1,slot:target.nota.slot},'',null);
      target.cat.notas=Array.isArray(target.cat.notas)?target.cat.notas:[];
      target.cat.notas.push(target.nota);
    }
    const item=target.nota||target.cat;
    item.fecha=p.fecha;item.fechaOrigen='calendario';item.fechaQuitada=false;
    // Un cambio revisado de anuncio puede corregir la hora. Los calendarios
    // y eventos conservan su comportamiento anterior: solo rellenan una vacía.
    if(p.hora&&HORA_RE.test(p.hora)&&(!item.hora||p.origen==='canvas-anuncio')){item.hora=p.hora;item.horaOrigen='calendario';item.horaQuitada=false;}
  });
  return elegidas.length;
}


function abrirImportarCalendario(){
  icsImportDraft=[];contextoFechasCanvas=null;avisoAnunciosCanvas='';
  const portal=CALENDARIO_PORTAL_POR_TENANT[S.tenant];
  document.getElementById('modal-content').innerHTML=[
    '<div class="modal-title">Importar fechas desde un calendario</div>',
    '<p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0 0 14px;">Elige un archivo <b>.ics</b> exportado desde Apple, Google'+(portal?', Outlook o '+esc(portal.donde):' u Outlook')+'. Revisas dónde va cada fecha antes de guardar.</p>',
    portal?'<div class="modal-label">Desde '+esc(portal.donde)+'</div><ol class="avance-pasos">'
      +'<li>Abre <a href="'+esc(portal.url)+'" target="_blank" rel="noopener">Exportar calendario en '+esc(portal.donde)+'</a> con tu cuenta '+esc(TENANTS[S.tenant].short)+'.</li>'
      +'<li>Elige todos los eventos y los próximos 60 días, y toca «Exportar».</li>'
      +'<li>Vuelve y elige acá el archivo descargado.</li></ol>':'',
    // Botón propio y no el del navegador, que se pinta a 36 px y en su idioma
    // («No file chosen»). El estado dice qué archivo se eligió o qué falló (#1376).
    '<label class="btn-confirm horario-foto-btn" for="ics-file">Elegir archivo .ics</label>',
    '<input type="file" id="ics-file" class="horario-foto-input" accept="'+aceptaIcs('.ics,text/calendar')+'" aria-describedby="ics-file-help"/>',
    '<p id="ics-file-estado" class="horario-importar-estado" role="status" aria-live="polite"></p>',
    '<p id="ics-file-help" class="settings-help">Máximo 500 KB y 250 eventos. Solo leemos títulos'+(portal?', cursos':'')+', fechas y horas; tus notas no se tocan.</p>',
    '<div class="modal-btns" style="margin-top:14px;"><button class="btn-cancel" type="button" onclick="closeModal()">Cancelar</button></div>'
  ].join('');
  openModal();
  document.getElementById('ics-file').addEventListener('change',leerArchivoIcs);
}
function leerArchivoIcs(event){
  const input=event&&event.target;
  const file=input&&input.files&&input.files[0];
  if(!file)return;
  const estado=document.getElementById('ics-file-estado');
  const avisar=texto=>{if(estado)estado.textContent=texto;};
  // Limpia el campo para que elegir otra vez el mismo archivo vuelva a leerlo.
  const limpiar=()=>{try{input.value='';}catch(e){}};
  if(file.size>ICS_IMPORT_MAX_BYTES){avisar(file.name+': supera el límite de 500 KB.');limpiar();return;}
  avisar('Leyendo '+file.name+'…');
  return file.text().then(text=>{
    icsImportDraft=prepararImportacionIcs(text);
    avisar(file.name);
    renderRevisionIcs();
  }).catch(e=>avisar(file.name+': '+((e&&e.message)||'no pudimos leer ese archivo')+'.')).finally(limpiar);
}
function opcionesRamoIcs(selected){
  return '<option value="">Elegir ramo</option>'+(S.ramos||[]).map(r=>
    '<option value="'+esc(r.id)+'"'+(r.id===selected?' selected':'')+'>'+esc(r.nombre)+'</option>').join('');
}
function opcionesDestinoIcs(selected,used,ramoId){
  return ['<option value="">No importar</option>'].concat(destinosIcs().filter(t=>t.ramo.id===ramoId).map(target=>{
    const key=claveDestinoIcs(target);
    const disabled=used.has(key)&&key!==selected?' disabled':'';
    return '<option value="'+esc(key)+'"'+(key===selected?' selected':'')+disabled+'>'+esc(target.nota?nombreNotaCasilla(target.ramo,target.cat,target.nota):target.cat.nombre)+'</option>';
  })).join('');
}
function renderRevisionIcs(){
  const canvasNativo=enAppNativa()&&!!contextoFechasCanvas;
  const used=new Set(icsImportDraft.map(item=>item.target).filter(Boolean));
  const rows=icsImportDraft.map((item,index)=>{
    if(enAppNativa()&&item.origen==='canvas-anuncio')return filaAnuncioRevisionCanvas(item,index);
    const ramoId=item.ramoId||((destinosIcs().find(t=>claveDestinoIcs(t)===item.target)||{}).ramo||{}).id||null;
    const estado=item.target?(item.origen==='canvas'?'Sugerencia de Canvas':item.origen==='webcursos'?'Sugerencia de '+((typeof portalNotasTenant==='function'&&portalNotasTenant())||{nombre:'Webcursos'}).nombre:item.origen==='uc'?'Publicada por la UC':'Coincidencia propuesta'):'Sin asignar';
    return '<div style="padding:12px 0;border-bottom:1px solid var(--border);">'
      +'<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;'+(canvasNativo?'flex-wrap:wrap;column-gap:12px;row-gap:4px;':'')+'"><b style="font-size:0.875rem;">'+esc(item.titulo)+'</b><span style="font-size:0.75rem;color:var(--fg3);white-space:nowrap;">'+esc(item.hora?fechaHoraCorta(item.fecha,item.hora):fechaCorta(item.fecha))+'</span></div>'
      +'<div style="font-size:0.75rem;color:var(--fg3);margin:4px 0 8px;">'+(item.curso?esc(item.curso)+' · ':'')+estado+'</div>'
      +'<div class="modal-input"><label class="modal-label" for="ics-ramo-'+index+'">Ramo</label><select class="feedback-select" style="min-height:44px;margin-bottom:0;" id="ics-ramo-'+index+'" data-ics-ramo aria-label="Ramo de '+esc(item.titulo)+'" onchange="asignarRamoIcs('+index+',this.value)">'+opcionesRamoIcs(ramoId)+'</select></div>'
      +'<div class="modal-input"><label class="modal-label" for="ics-evaluacion-'+index+'">Evaluación</label><select class="feedback-select" style="min-height:44px;margin-bottom:0;" id="ics-evaluacion-'+index+'" data-ics-evaluacion aria-label="Evaluación de '+esc(item.titulo)+'" onchange="asignarDestinoIcs('+index+',this.value)"'+(ramoId?'':' disabled')+'>'+opcionesDestinoIcs(item.target,used,ramoId)+'</select></div>'
      +'</div>';
  }).join('');
  document.getElementById('modal-content').innerHTML=[
    '<div class="modal-title">Revisa las fechas</div>',
    '<p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0 0 8px;">'+(canvasNativo?'Confirma a qué evaluación corresponde cada fecha. Elige «No importar» para descartarla.':icsImportDraft.some(p=>p.origen==='uc')?'La UC las publica por sección y puede faltar alguna o cambiar: confírmalas con tu profe. Elige «No importar» para descartar una.':'Las coincidencias son propuestas. Puedes cambiarlas, dejar una sin importar o asignar manualmente las que no calzaron.')+'</p>',
    (canvasNativo&&contextoFechasCanvas.avisos?'<p class="settings-help" role="status">'+esc(contextoFechasCanvas.avisos)+'</p>':''),
    '<div id="ics-revision-lista" style="'+(canvasNativo?'':'max-height:48vh;overflow:auto;')+'border-top:1px solid var(--border);">'+rows+'</div>',
    '<div class="modal-btns" style="margin-top:14px;"><button class="btn-cancel" type="button" onclick="closeModal()">Cancelar</button><button class="btn-confirm" type="button" onclick="confirmarImportarCalendario()">'+(canvasNativo?'Guardar fechas':'Agregar fechas elegidas')+'</button></div>'
  ].join('');
}
function redibujarRevisionIcs(index){
  const lista=document.getElementById('ics-revision-lista');
  const hoja=enAppNativa()&&contextoFechasCanvas&&lista?.closest?.('.modal-sheet');
  const arriba=(hoja||lista)?.scrollTop||0;
  renderRevisionIcs();
  const nueva=document.getElementById('ics-revision-lista');
  const scroll=hoja||nueva;
  if(scroll)scroll.scrollTop=arriba;
  nueva?.querySelectorAll('[data-ics-evaluacion]')[index]?.focus({preventScroll:true});
}
// Moodle titula las entregas «Vencimiento de Control 1» o «Control 1 cierra».
// Lo que abre no es una fecha de entrega.
function nombreEntregaIcs(titulo){
  const t=String(titulo||'').trim();
  if(/\s(abre|se abre|se habilita)$/i.test(t))return '';
  return t.replace(/^(vencimiento|cierre|fecha l[ií]mite)(\s+de(l|\s+la)?)?\s+/i,'').replace(/\s+(cierra|se cierra|vence)$/i,'').trim();
}
// Solo el mismo nombre, si es uno solo y nadie más lo tomó. Lo demás se elige a mano.
function destinoPorNombreIcs(p){
  const nombre=nombreEntregaIcs(p.titulo);
  if(!p.ramoId||!nombre)return null;
  const usados=new Set(icsImportDraft.filter(x=>x!==p).map(x=>x.target).filter(Boolean));
  const iguales=destinosIcs().filter(t=>t.ramo.id===p.ramoId&&puntajeCanvas(t.nota?[t.nota.nombre,nombreNotaCasilla(t.ramo,t.cat,t.nota)]:[t.cat.nombre],nombre,'')===3);
  const clave=iguales.length===1?claveDestinoIcs(iguales[0]):null;
  return clave&&!usados.has(clave)?clave:null;
}
function asignarRamoIcs(index,ramoId){
  if(!Number.isInteger(index)||!icsImportDraft[index])return;
  icsImportDraft[index].ramoId=(S.ramos||[]).some(r=>r.id===ramoId)?ramoId:null;
  icsImportDraft[index].target=null;
  // Elegir el ramo de un curso de Webcursos vale para sus eventos que no tienen.
  const {curso,ramoId:elegido}=icsImportDraft[index],nuevas=[icsImportDraft[index]];
  if(curso&&elegido)icsImportDraft.forEach(p=>{if(p.curso===curso&&!p.ramoId){p.ramoId=elegido;nuevas.push(p);}});
  // Con el ramo ya se sabe a qué evaluación va «Vencimiento de Control 1».
  if(curso)nuevas.forEach(p=>{p.target=destinoPorNombreIcs(p);});
  redibujarRevisionIcs(index);
}
function asignarDestinoIcs(index,target){
  if(!Number.isInteger(index)||!icsImportDraft[index])return;
  const propuesta=icsImportDraft[index];
  if(enAppNativa()&&propuesta.origen==='canvas-anuncio'){
    propuesta.target=target===propuesta.targetAnuncio?target:null;
    redibujarRevisionIcs(index);return;
  }
  const encontrado=destinosIcs().find(t=>claveDestinoIcs(t)===target);
  const ramoId=icsImportDraft[index].ramoId;
  const valido=encontrado&&(!ramoId||encontrado.ramo.id===ramoId);
  icsImportDraft[index].target=valido?target:null;
  if(valido)icsImportDraft[index].ramoId=encontrado.ramo.id;
  // Se redibuja para deshabilitar el destino recién tomado en las demás filas;
  // sin esto la lista volvía arriba y el foco se perdía en cada elección.
  redibujarRevisionIcs(index);
}
function confirmarImportarCalendario(){
  let aplicadas=0;
  try{aplicadas=aplicarPropuestasIcs(icsImportDraft);}
  catch(error){showToast(error.message||'No pudimos aplicar esas fechas',true);return;}
  if(!aplicadas){showToast('Elige al menos una evaluación para importar',true);return;}
  save();
  if(typeof renderAgenda==='function')renderAgenda();
  const revisadas=icsImportDraft.length,revision=contextoFechasCanvas;
  icsImportDraft=[];contextoFechasCanvas=null;avisoAnunciosCanvas='';
  closeModal();
  track('import_ics',{eventos:aplicadas,revisados:revisadas});
  showToast(aplicadas+' fecha'+(aplicadas===1?' agregada':'s agregadas')+' a tu Agenda');
  if(typeof seguirImportacionFen==='function')seguirImportacionFen();
  if(typeof seguirFechasMoodle==='function')seguirFechasMoodle(revision);
}

// Canvas UC en iOS (#648): el token cruza el puente nativo una vez y queda en
// el llavero. Esta capa solo recibe datos por GET y reutiliza las revisiones
// existentes; no guarda token, notas, ponderaciones ni fechas sin confirmar.
