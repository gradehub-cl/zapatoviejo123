// ─── CANVAS UC: NOTAS PUBLICADAS Y PESOS DE REFERENCIA ─────────────────────
// La nota que Canvas ya publicó para ti se PROPONE: nada se escribe hasta que
// apruebas cada fila, nunca va a una casilla que ya tiene nota y no sale del
// iPhone salvo cuando la guardas como nota propia (el sync de siempre).
// Una nota de la escala 1 a 7 se acepta tal cual. Un puntaje o un porcentaje
// se pasa a nota con la exigencia del ramo (Editar ramo; 50 % si no la dice) y
// en la revisión se cambia por fila: 50 %, 60 % u otra (Lucas, 2026-11-17).
// La nota calculada se ve y se puede corregir antes de guardarla.
let canvasNotasDraft=[];

function numeroCanvas(v){return Number.isFinite(v)?String(Math.round(v*100)/100).replace('.',','):'';}
const EXIGENCIA_DEFECTO=50;
// Exigencia en %, entre 1 y 99. Sin dato válido, la de siempre: 50 %.
function exigenciaValida(v){const e=Number(typeof v==='string'?v.replace('%','').replace(',','.').trim():v);return Number.isFinite(e)&&e>=1&&e<=99?Math.round(e*10)/10:null;}
function exigenciaRamo(r){return exigenciaValida(r&&r.exigencia)??EXIGENCIA_DEFECTO;}
// La fórmula de la calculadora de gradehub.cl (gh_notaDesdePuntaje) con la
// escala de la cuenta: bajo la exigencia va de la mínima a la de aprobación y
// desde ahí hasta la máxima. En la escala común, de 1,0 a 4,0 y de 4,0 a 7,0;
// en la USM, de 0 a 55 y de 55 a 100. Antes estaba escrita para 1 a 7 y un
// 100 de 100 en la USM se guardaba como 7. Se aproxima a la décima (3,95 es 4,0).
function notaDesdePuntaje(obtenido,total,exigencia){
  const e=exigenciaValida(exigencia);
  if(e===null||!(total>0)||!Number.isFinite(obtenido)||obtenido<0)return null;
  const s=escalaNotas();
  const r=gh_notaDesdePuntaje(Math.min(obtenido,total),total,{exigencia:e/100,nmin:s.min,naprob:s.aprueba,nmax:s.max});
  return r?Math.min(s.max,Math.max(s.min,r.nota)):null;
}
// {valor, crudo} o null si no hay nada que proponer (sin publicar, eximida,
// aprobado/reprobado o sin nota).
function notaDesdeCanvas(tarea){
  const s=tarea&&tarea.submission;
  if(!s||s.excused===true)return null;
  const tipo=String(tarea.grading_type||'points');
  if(tipo==='pass_fail'||tipo==='not_graded')return null;
  const score=typeof s.score==='number'&&Number.isFinite(s.score)?s.score:null;
  const grade=String(s.grade==null?'':s.grade).trim();
  if(score===null&&!grade)return null;
  const max=Number(tarea.points_possible);
  const enEscala=v=>Number.isFinite(v)&&v>=1&&v<=7;
  // Esquema de notas de Canvas con nombres numéricos ("5,5"): es la nota.
  if(tipo!=='points'&&tipo!=='percent'&&/^\d(?:[.,]\d{1,2})?$/.test(grade)){
    const v=Number(grade.replace(',','.'));
    if(enEscala(v))return {valor:Math.round(v*100)/100,crudo:grade.replace('.',',')};
  }
  // Puntaje sobre 7: la nota escrita como puntos.
  if(tipo==='points'&&max===7&&score!==null&&enEscala(score))
    return {valor:Math.round(score*100)/100,crudo:numeroCanvas(score)+' de 7'};
  const crudo=tipo==='percent'?(grade||numeroCanvas(score)+'%')
    :tipo==='points'&&score!==null?numeroCanvas(score)+(max>0?' de '+numeroCanvas(max):'')+' pts'
    :grade;
  // Puntaje sobre el total, o porcentaje: se pasa a nota con la exigencia.
  const pct=tipo==='percent'&&/^\d{1,3}(?:[.,]\d+)?\s*%$/.test(grade)?Number(grade.replace('%','').replace(',','.')):null;
  const puntos=score!==null&&max>0&&(tipo==='points'||tipo==='percent')?{obtenido:score,total:max}
    :pct!==null?{obtenido:pct,total:100}:null;
  return crudo?{valor:null,crudo,...(puntos?{puntos}:{})}:null;
}
// Las casillas del ramo, llenas y vacías. Solo las vacías reciben notas; las
// llenas sirven para reconocer que esa nota ya la tienes y no repetirla.
function destinosNotaCanvas(ramo){
  const out=[];
  (ramo.categorias||[]).forEach(cat=>{
    const notas=Array.isArray(cat.notas)?cat.notas:[];
    const slots=Number.isInteger(cat.slots)&&cat.slots>1?cat.slots:1;
    const vacia=n=>!n||n.valor===null||n.valor===undefined;
    if(slots===1){
      // Una lista sin cantidad («Tareas» con Tarea 1 = 5, Tarea 2 y 3 vacías)
      // tiene un solo lugar libre, pero cada nota ya escrita se reconoce por su
      // nombre. Antes solo se miraba la primera vacía: «Tarea 1» de Canvas, que
      // ya estaba escrita, se proponía otra vez en la casilla de la Tarea 2.
      const libre=notas.find(vacia);
      // Sin lugar libre, la evaluación entera está escrita (como antes).
      const nota=libre||notas[0]||null;
      out.push({ramo,cat,casilla:null,lleno:!libre&&notas.length>0,nombres:[cat.nombre,nota&&nota.nombre].filter(Boolean),etiqueta:cat.nombre});
      // Solo con su nombre propio: con el de la lista, cualquier tarea del grupo
      // «Tareas» calzaba con cualquier nota escrita y se escondía como «ya la
      // tienes». Una nota que se llama igual que la lista no dice cuál es.
      notas.filter(n=>!vacia(n)&&n.nombre&&normName(n.nombre)!==normName(cat.nombre))
        .forEach(n=>out.push({ramo,cat,casilla:null,lleno:true,notaId:n.id,nombres:[n.nombre],etiqueta:cat.nombre}));
      return;
    }
    for(let i=0;i<slots;i++){
      const n=notas.find(x=>x.slot===i);
      const etiqueta=etiquetaCasilla(ramo,cat,i);
      out.push({ramo,cat,casilla:i+1,lleno:!vacia(n),nombres:[etiqueta,n&&n.nombre].filter(Boolean),etiqueta});
    }
  });
  return out;
}
// Las notas ya escritas de una lista llevan su id: así cada una se reconoce
// una vez y no tapan el lugar libre de la misma lista. Nunca son destino.
function claveNotaCanvas(d){return d.ramo.id+'|'+d.cat.id+'|'+(d.casilla||'')+(d.notaId?'|'+d.notaId:'');}
// «Interrogación 1 - Parte 2», «I1 P3», «Control 2 (pregunta 1)»: Canvas
// califica algunas evaluaciones por partes. Sin juntarlas, cada parte se
// proponía como si fuera la Interrogación 1 entera (Lucas, 2026-12-10).
const PARTE_CANVAS_RE=/^(.*?\S)[\s_\-–—:,.(]+(?:parte|part|pregunta|preg|problema|prob|[íi]tem|p)\s*\.?\s*(\d{1,2}|[ivx]{1,4})\s*\)?\s*$/i;
// «Parte 2» a secas dentro del grupo «Interrogación 1» de Canvas: el grupo es la evaluación.
const SOLO_PARTE_CANVAS_RE=/^(parte|part|pregunta|preg|problema|prob|[íi]tem|p)\s*\.?\s*(\d{1,2}|[ivx]{1,4})$/i;
function parteCanvas(nombre,grupo){
  const limpio=String(nombre||'').replace(/\s*\[[^\]]*\]\s{0,}/g,' ').trim();
  const sola=SOLO_PARTE_CANVAS_RE.exec(limpio);
  if(sola){
    const g=String(grupo||'').trim();
    // «P1» y «P2» sueltos en el grupo «Pruebas» son Prueba 1 y Prueba 2, no
    // partes de una evaluación: se sumaban en una sola nota (54 + 18 de 120 →
    // 4,6 en vez de 6,4 y 2,5). En cualquier otro grupo («Examen»,
    // «Interrogación 1 (30%)») la «P» sola sigue siendo una parte.
    if(!g||(/^p$/i.test(sola[1])&&/^pruebas?\b/.test(normName(g))))return null;
    return {base:g,parte:sola[2].toUpperCase()};
  }
  const m=PARTE_CANVAS_RE.exec(limpio);
  if(!m)return null;
  const base=m[1].replace(/[\s_\-–—:,.(]+$/,'').trim();
  return base?{base,parte:m[2].toUpperCase()}:null;
}
// Lo que Canvas publicó, con las partes de una misma evaluación juntas.
// Partes en puntos: se suman (12 + 9 de 30 pts) y se pasa a nota con la
// exigencia. Partes en nota: promedio simple, avisado como supuesto. Si falta
// la nota de alguna parte, no se propone casilla: un puntaje a medias daría
// una nota menor que la real.
// El id de la tarea en Canvas, para reconocer la nota aunque después se haya
// guardado o renombrado con otro nombre. Una evaluación por partes usa el de
// su primera parte.
function idTareaCanvas(tarea){
  const id=tarea&&tarea.id;
  return (typeof id==='number'&&Number.isFinite(id))||(typeof id==='string'&&/^\w{1,40}$/.test(id))?String(id):null;
}
function notasCanvasPorEvaluacion(tareas){
  const items=[],porBase=new Map();let sinNota=0;
  for(const tarea of Array.isArray(tareas)?tareas:[]){
    if(!tarea)continue;
    const grupo=String(tarea.assignment_group&&tarea.assignment_group.name||'').trim();
    const parte=parteCanvas(tarea.name,grupo);
    if(parte){
      const clave=normName(parte.base)+'|'+normName(grupo);
      let item=porBase.get(clave);
      if(!item){item={nombre:parte.base,grupo,partes:[]};porBase.set(clave,item);items.push(item);}
      item.partes.push({parte:parte.parte,leida:notaDesdeCanvas(tarea),id:idTareaCanvas(tarea)});
      continue;
    }
    const leida=notaDesdeCanvas(tarea);
    if(!leida){sinNota++;continue;}
    const canvasId=idTareaCanvas(tarea);
    items.push({nombre:nombreLimpioCanvas(tarea.name)||String(tarea.name||'').trim(),grupo,leida,...(canvasId?{canvasId}:{})});
  }
  const out=[];
  for(const item of items){
    if(!item.partes){out.push(item);continue;}
    const partes=item.partes,leidas=partes.map(x=>x.leida).filter(Boolean);
    if(!leidas.length){sinNota+=partes.length;continue;}
    const n=partes.length,ids=partes.map(x=>x.id).filter(Boolean);
    const base={nombre:item.nombre,grupo:item.grupo,partes:n,...(ids.length?{canvasId:'p'+ids[0]}:{})};
    if(leidas.length<n){
      out.push({...base,incompleta:true,leida:{valor:null,crudo:leidas.length+' de '+n+' partes con nota en Canvas'}});
      continue;
    }
    if(leidas.every(l=>l.puntos)){
      const obtenido=leidas.reduce((s,l)=>s+l.puntos.obtenido,0),total=leidas.reduce((s,l)=>s+l.puntos.total,0);
      out.push({...base,leida:{valor:null,crudo:leidas.map(l=>numeroCanvas(l.puntos.obtenido)).join(' + ')+' de '+numeroCanvas(total)+' pts',puntos:{obtenido,total}}});
    }else if(leidas.every(l=>l.valor!=null&&!l.puntos)){
      const prom=Math.round(leidas.reduce((s,l)=>s+l.valor,0)/n*100)/100;
      out.push({...base,promedioPartes:true,leida:{valor:prom,crudo:leidas.map(l=>numeroCanvas(l.valor)).join(' · ')}});
    }else{
      out.push({...base,leida:{valor:null,crudo:leidas.map(l=>l.crudo).join(' · ')}});
    }
  }
  return {items:out,sinNota};
}
function resumenNotasCanvas(tareas,ramo){
  const destinos=destinosNotaCanvas(ramo),usados=new Set(),propuestas=[];
  const {items,sinNota}=notasCanvasPorEvaluacion(tareas);
  const conteos={total:Array.isArray(tareas)?tareas.length:0,sinNota,yaTienes:0,sinDestino:0};
  const exigencia=exigenciaRamo(ramo);
  // Las notas que ya se trajeron de Canvas, por el id de su tarea: una nota
  // guardada en «Quizzes» o renombrada después ya no calza por nombre, y al
  // reimportar se volvía a proponer.
  const traidas=new Set();
  (ramo.categorias||[]).forEach(c=>(c.notas||[]).forEach(n=>{if(n&&typeof n.canvasId==='string'&&n.valor!==null&&n.valor!==undefined)traidas.add(n.canvasId);}));
  for(const item of items){
    const leida=item.leida;
    if(item.canvasId&&traidas.has(item.canvasId)){conteos.yaTienes++;continue;}
    // Puntos o %: la nota calculada con la exigencia del ramo.
    const calculada=leida.puntos?notaDesdePuntaje(leida.puntos.obtenido,leida.puntos.total,exigencia):null;
    const nota=calculada!==null?{...leida,valor:calculada}:leida;
    const {nombre,grupo}=item;
    const candidatos=destinos.filter(d=>!usados.has(claveNotaCanvas(d))).map(d=>({d,p:puntajeCanvas(d.nombres,nombre,grupo)}))
      .filter(x=>x.p>0).sort((a,b)=>b.p-a.p||(a.d.lleno-b.d.lleno));
    const mejor=candidatos[0];
    // Calza por nombre con una casilla que ya tiene nota: ya la escribiste.
    // Una nota escrita de una lista solo se reconoce con el mismo nombre: «Quiz
    // semana 1» y «Quiz semana 2» calzan por prefijo y no son la misma.
    const exacta=d=>!d.notaId||normName(d.nombres[0])===normName(nombre);
    if(mejor&&mejor.d.lleno&&mejor.p>=2&&exacta(mejor.d)){usados.add(claveNotaCanvas(mejor.d));conteos.yaTienes++;continue;}
    const libres=candidatos.filter(x=>!x.d.lleno);
    // Por nombre o grupo calza con una sola casilla; solo por el tipo
    // («Control» ↔ «Controles») y con varias libres, se pregunta.
    const libre=libres[0]&&(libres[0].p>=2||libres.length===1)?libres[0]:null;
    const target=libre&&!item.incompleta?claveNotaCanvas(libre.d):null;
    if(target)usados.add(target);
    else if(!libres.length){conteos.sinDestino++;if(nota.valor===null&&!item.partes)continue;}
    propuestas.push({titulo:nombre||'Sin nombre',ramoId:ramo.id,target,valor:nota.valor,crudo:nota.crudo,...(item.canvasId?{canvasId:item.canvasId}:{}),
      ...(libres.length&&!target&&!item.incompleta?{elegir:true}:{}),
      ...(item.partes?{partes:item.partes}:{}),...(item.incompleta?{incompleta:true}:{}),...(item.promedioPartes?{promedioPartes:true}:{}),
      ...(calculada!==null?{puntos:leida.puntos,exigencia}:{})});
  }
  return {propuestas,conteos};
}
function opcionesNotaCanvas(ramoId,selected,used){
  const ramo=(S.ramos||[]).find(r=>r.id===ramoId);
  return ['<option value="">'+(selected?'No guardar':'Elige dónde va')+'</option>'].concat(ramo?destinosNotaCanvas(ramo).filter(d=>!d.lleno).map(d=>{
    const k=claveNotaCanvas(d);
    return '<option value="'+esc(k)+'"'+(k===selected?' selected':'')+(used.has(k)&&k!==selected?' disabled':'')+'>'+esc(d.etiqueta)+'</option>';
  }):[]).join('');
}
function textoOrigenNotaCanvas(p){
  return (p.partes?p.partes+' partes · ':'')+p.crudo+(p.incompleta?'':' en Canvas');
}
function filaNotaCanvas(p,i,used){
  const valor=p.editado!=null?p.editado:p.valor!=null?(Number.isInteger(p.valor)?p.valor.toFixed(1):String(p.valor)).replace('.',','):'';
  const pista=p.incompleta?'Canvas aún no publica todas las partes. Guárdala cuando estén, o escríbela si ya la sabes.'
    :p.promedioPartes?'Promedio simple de las partes. Si tu programa las pondera distinto, corrígela.'
    :p.elegir?'¿En qué casilla va? Hay más de una libre que podría ser.'
    :!p.target?'No calza con ninguna evaluación vacía. Si sabes dónde va, elígela; si no, omítela.'
    :p.valor===null&&p.target?'Escribe una nota entre 1,0 y 7,0 para guardarla.':'';
  return '<section class="canvas-nota'+(p.target?'':' sin-destino')+'" aria-labelledby="cn-titulo-'+i+'">'
    +'<header class="canvas-nota-contexto"><h4 id="cn-titulo-'+i+'">'+esc(p.titulo)+'</h4><p class="canvas-nota-origen">'+esc(textoOrigenNotaCanvas(p))+'</p></header>'
    +(pista?'<p class="canvas-nota-hint">'+esc(pista)+'</p>':'')
    +(p.puntos&&p.target?exigenciaOpcionesHTML(p.exigencia,{id:'cn-exig-'+i,elegir:'exigenciaNotaCanvas('+i+',',etiqueta:'Exigencia de «'+p.titulo+'»'}):'')
    +'<div class="canvas-nota-campos"><div><label for="cn-eval-'+i+'">Va en</label><select class="feedback-select" id="cn-eval-'+i+'" data-cn-eval onchange="asignarNotaCanvas('+i+',this.value)">'+opcionesNotaCanvas(p.ramoId,p.target,used)+'</select></div>'
    +'<div><label for="cn-nota-'+i+'">Nota</label><input type="text" id="cn-nota-'+i+'" inputmode="decimal" maxlength="4" autocomplete="off" value="'+esc(p.target?valor:'')+'" placeholder="'+(p.target?'5,5':'—')+'" oninput="canvasNotasDraft['+i+'].editado=this.value"'+(p.target?'':' disabled')+'/></div></div>'
    +'</section>';
}
// De a una (Lucas, 2026-12-10): cada nota en su pantalla, con «Omitir»
// siempre a mano. Primero lo que calza con una casilla o pide elegir; al final,
// lo que no calza, solo si su ramo tiene alguna casilla vacía donde ponerlo.
// Lo que ya tienes no aparece. «Guardar» escribe esa nota al tiro.
let canvasNotasYaTienes=0,canvasNotasCola=[],canvasNotasPos=0,canvasNotasGuardadas=0;
function colaNotasCanvas(){
  const activa=p=>p.target||p.elegir||p.incompleta;
  const conVacia=id=>{const r=(S.ramos||[]).find(x=>x.id===id);return !!r&&destinosNotaCanvas(r).some(d=>!d.lleno);};
  const orden=id=>{const i=(S.ramos||[]).findIndex(x=>x.id===id);return i<0?1e9:i;};
  const idx=canvasNotasDraft.map((p,i)=>i);
  const pesoDe=i=>{const p=canvasNotasDraft[i];return activa(p)?0:1;};
  return idx.filter(i=>activa(canvasNotasDraft[i])||conVacia(canvasNotasDraft[i].ramoId))
    .sort((x,y)=>pesoDe(x)-pesoDe(y)||orden(canvasNotasDraft[x].ramoId)-orden(canvasNotasDraft[y].ramoId)||x-y);
}
function abrirRevisionNotasCanvas(propuestas,yaTienes){
  canvasNotasDraft=propuestas;canvasNotasYaTienes=yaTienes||0;
  canvasNotasCola=colaNotasCanvas();canvasNotasPos=0;canvasNotasGuardadas=0;
  renderRevisionNotasCanvas();
}
function renderRevisionNotasCanvas(){
  const cont=document.getElementById('modal-content');
  const total=canvasNotasCola.length;
  if(canvasNotasPos>=total){
    const g=canvasNotasGuardadas;
    cont.innerHTML='<h2 class="modal-title" id="modal-titulo">Notas de Canvas</h2>'
      +'<p class="canvas-nota-intro" role="status">'+(g===1?'Guardaste 1 nota.':g?'Guardaste '+g+' notas.':'No guardaste ninguna nota.')
      +(canvasNotasYaTienes?' '+(canvasNotasYaTienes===1?'Otra ya la tenías.':'Otras '+canvasNotasYaTienes+' ya las tenías.'):'')+'</p>'
      +'<div class="modal-btns"><button class="btn-confirm" type="button" onclick="terminarNotasCanvas()">Listo</button></div>';
    return;
  }
  const i=canvasNotasCola[canvasNotasPos],p=canvasNotasDraft[i];
  const ramo=(S.ramos||[]).find(r=>r.id===p.ramoId);
  const pendientes=new Set(canvasNotasCola.slice(canvasNotasPos+1).map(j=>canvasNotasDraft[j].target).filter(Boolean));
  cont.innerHTML=[
    '<p class="canvas-nota-paso"><span>'+esc(ramo?ramo.nombre:'Ramo')+'</span><span>'+(canvasNotasPos+1)+' de '+total+'</span></p>',
    '<h2 class="sr-solo" id="modal-titulo">Notas de Canvas</h2>',
    '<p id="cn-error" role="alert" hidden class="canvas-aviso es-error"></p>',
    '<div class="canvas-nota-lista">'+filaNotaCanvas(p,i,pendientes)+'</div>',
    '<div class="modal-btns"><button class="btn-cancel" type="button" onclick="omitirNotaCanvas()">Omitir</button><button class="btn-confirm" type="button" onclick="guardarNotaCanvas()"'+(p.target?'':' disabled')+'>Guardar</button></div>'
  ].join('');
}
// 50 % y 60 % a un toque y otra escrita. La usan la revisión de Canvas (por
// fila) y Editar ramo (la del ramo). `elegir` es el comienzo de la llamada que
// recibe la exigencia: «exigenciaNotaCanvas(3,».
function exigenciaOpcionesHTML(actual,{id,elegir,etiqueta='Exigencia',titulo=true}){
  const e=exigenciaValida(actual)??EXIGENCIA_DEFECTO,otra=e!==50&&e!==60;
  const boton=v=>'<button type="button" aria-pressed="'+(e===v)+'" onclick="'+elegir+v+')">'+v+' %</button>';
  return '<div class="exigencia-opciones" role="group" aria-label="'+esc(etiqueta)+'">'+(titulo?'<span class="exigencia-titulo" aria-hidden="true">Exigencia</span>':'')+boton(50)+boton(60)
    +'<label class="exigencia-otra'+(otra?' elegida':'')+'"><span class="sr-solo">Otra exigencia, en porcentaje</span><input type="text" class="exigencia-campo" id="'+esc(id)+'" inputmode="decimal" maxlength="4" autocomplete="off" placeholder="Otra" value="'+(otra?String(e).replace('.',','):'')+'" onchange="'+elegir+'this.value)"></label></div>';
}
// Cambia la exigencia de una fila y vuelve a calcular su nota. Si la persona
// ya había escrito otra nota a mano, la reemplaza: eligió una exigencia nueva.
function exigenciaNotaCanvas(index,valor){
  const p=canvasNotasDraft[index];if(!p||!p.puntos)return;
  const e=exigenciaValida(valor);
  const error=document.getElementById('cn-error');
  if(e===null){if(error){error.textContent='La exigencia es un porcentaje entre 1 y 99, como 55.';error.hidden=false;}return;}
  if(error)error.hidden=true;
  p.exigencia=e;p.valor=notaDesdePuntaje(p.puntos.obtenido,p.puntos.total,e);p.editado=null;
  const hoja=document.querySelector('.modal-sheet');const arriba=hoja?.scrollTop||0;
  renderRevisionNotasCanvas();
  if(hoja)hoja.scrollTop=arriba;
  const campo=document.getElementById('cn-nota-'+index);if(campo&&!campo.disabled)campo.focus({preventScroll:true});
}
function asignarNotaCanvas(index,target){
  const p=canvasNotasDraft[index];if(!p)return;
  const ramo=(S.ramos||[]).find(r=>r.id===p.ramoId);
  const valido=ramo&&destinosNotaCanvas(ramo).some(d=>!d.lleno&&claveNotaCanvas(d)===target);
  p.target=valido?target:null;
  const hoja=document.querySelector('.modal-sheet');const arriba=hoja?.scrollTop||0;
  renderRevisionNotasCanvas();
  if(hoja)hoja.scrollTop=arriba;
  const campo=document.getElementById(p.target?'cn-nota-'+index:'cn-eval-'+index);
  if(campo)campo.focus({preventScroll:true});
}
function siguienteNotaCanvas(){
  canvasNotasPos++;
  // Con una sola nota (la tarjeta de Inicio) no hace falta el resumen.
  if(canvasNotasPos>=canvasNotasCola.length&&canvasNotasCola.length===1){terminarNotasCanvas();return;}
  renderRevisionNotasCanvas();
  const hoja=document.querySelector('.modal-sheet');if(hoja)hoja.scrollTop=0;
}
function omitirNotaCanvas(){siguienteNotaCanvas();}
// Guarda la nota en pantalla. Se vuelve a mirar justo antes de escribir: si la
// casilla ya tiene nota, no se pisa.
function guardarNotaCanvas(){
  const i=canvasNotasCola[canvasNotasPos],p=canvasNotasDraft[i],error=document.getElementById('cn-error');
  if(!p||!p.target)return;
  const campo=document.getElementById('cn-nota-'+i);
  const v=parseNota(campo?campo.value:'',S.tenant);
  if(!notaPortalValida(v)){
    if(error){error.textContent='Escribe la nota '+rangoNotasTexto()+', o toca «Omitir».';error.hidden=false;}
    if(campo)campo.focus();
    return;
  }
  const ramo=(S.ramos||[]).find(x=>x.id===p.ramoId);
  const d=ramo&&destinosNotaCanvas(ramo).find(x=>!x.lleno&&claveNotaCanvas(x)===p.target);
  if(!(d&&escribirNotaPropuesta(d.cat,{valor:Math.round(v*100)/100,casilla:d.casilla,canvasId:p.canvasId},ramo))){
    if(error){error.textContent='Esa evaluación ya tiene nota. Elige otra o toca «Omitir».';error.hidden=false;}
    return;
  }
  save();
  canvasNotasGuardadas++;
  // Detrás de la hoja ya se ve la nota, por si la cierran antes de terminar.
  if(typeof currentRamoId!=='undefined'&&currentRamoId&&typeof renderRamo==='function')renderRamo();
  else if(typeof renderHome==='function')renderHome();
  track('canvas_nota_guardada',{partes:p.partes||0});
  siguienteNotaCanvas();
}
function terminarNotasCanvas(){
  const g=canvasNotasGuardadas;
  canvasNotasDraft=[];canvasNotasCola=[];canvasNotasPos=0;canvasNotasGuardadas=0;
  closeModal();
  if(typeof currentRamoId!=='undefined'&&currentRamoId&&typeof renderRamo==='function')renderRamo();
  else if(typeof renderHome==='function')renderHome();
  if(g){
    track('canvas_notas_guardadas',{notas:g});
    const lecturaInicio=typeof lecturaCanvasGuardadaInicio==='function'?lecturaCanvasGuardadaInicio():null;
    showToast(lecturaInicio||g+' nota'+(g===1?' guardada':'s guardadas'));
  }
}
async function traerNotasCanvas(vistaVigente=()=>true){
  if(!canvasDisponible())return;
  avisoCanvas('Buscando tus notas en Canvas…');
  let propuestas=[],ramos=0;const conteos={total:0,sinNota:0,yaTienes:0,sinDestino:0};
  try{
    const cursos=await cursosCanvas();
    for(const c of cursos){
      if(!vistaVigente())return;
      const ramo=(S.ramos||[]).find(r=>siglaRamoCanvas(r)===c.sigla);
      if(!ramo)continue;
      ramos++;
      const r=await pluginCanvas().get({path:`courses/${c.id}/assignments`,params:{'include[]':['submission'],order_by:'due_at',per_page:100}});
      if(!vistaVigente())return;
      if(c.usaPesos)canvasPesosRamo.set(ramo.id,{grupos:r&&r.grupos||[],usaPesos:true});
      const res=resumenNotasCanvas(r&&r.data,ramo);
      propuestas=propuestas.concat(res.propuestas);
      for(const k of Object.keys(conteos))conteos[k]+=res.conteos[k]||0;
    }
  }catch(e){if(vistaVigente())await avisarErrorLecturaCanvas(e,'No pudimos leer tus notas. Revisa la conexión e inténtalo de nuevo.');return;}
  if(!vistaVigente())return;
  track('canvas_notas',{propuestas:propuestas.length,ya_tienes:conteos.yaTienes,sin_destino:conteos.sinDestino});
  const anteriores=canvasNotasDraft;canvasNotasDraft=propuestas;
  const hayQueRevisar=colaNotasCanvas().length>0;canvasNotasDraft=anteriores;
  if(!hayQueRevisar){
    avisoCanvas(!ramos?'Ninguno de tus ramos de Canvas está en GradeHub. Agrégalos con «Traer mis ramos».'
      :conteos.yaTienes?'Ya tienes todas las notas que Canvas publicó.':'Canvas no tiene notas publicadas para tus ramos.');
    return;
  }
  avisoCanvas('');
  abrirRevisionNotasCanvas(propuestas,conteos.yaTienes);
  openModal();
}

// Pesos de los grupos de Canvas: solo referencia al armar la pauta. La pauta
// sale del programa oficial; esto no la cambia ni se guarda.
const canvasPesosRamo=new Map();
function textoPesoCanvas(v){return Number.isFinite(Number(v))?String(Math.round(Number(v)*100)/100).replace('.',',')+' %':'—';}
function canvasPesosEditorHTML(){
  if(typeof canvasDisponible!=='function'||!canvasDisponible())return '';
  const r=(S.ramos||[]).find(x=>x.id===currentRamoId);
  if(!r||!siglaRamoCanvas(r))return '';
  const d=canvasPesosRamo.get(r.id);
  let cuerpo;
  if(!d)cuerpo='<div class="pauta-plantillas-opciones"><button type="button" style="min-height:44px;" onclick="verPesosCanvas()">Ver pesos en Canvas</button></div>';
  else if(d.cargando)cuerpo='<div class="pauta-plantillas-nota" role="status">Buscando en Canvas…</div>';
  else if(d.error)cuerpo='<div class="pauta-plantillas-nota" role="status">'+esc(d.error)+'</div>';
  else if(!d.usaPesos||!d.grupos.some(g=>Number(g.group_weight)>0))cuerpo='<div class="pauta-plantillas-nota" role="status">Este curso no usa pesos por grupo en Canvas.</div>';
  else cuerpo='<ul style="list-style:none;margin:0 0 6px;padding:0;font-size:0.8125rem;line-height:1.6;">'
    +d.grupos.filter(g=>Number(g.group_weight)>0).map(g=>'<li style="display:flex;justify-content:space-between;gap:12px;"><span>'+esc(g.name||'Sin nombre')+'</span><span style="font-variant-numeric:tabular-nums;">'+textoPesoCanvas(g.group_weight)+'</span></li>').join('')
    +'</ul><div class="pauta-plantillas-nota">Referencia. Manda el programa del curso: tus ponderaciones no cambian.</div>';
  return '<div class="pauta-plantillas" id="m-pauta-canvas"><div class="pauta-plantillas-titulo">Pesos según Canvas</div>'+cuerpo+'</div>';
}
function repintarPesosCanvas(){
  const el=document.getElementById('m-pauta-canvas');
  if(el)el.outerHTML=canvasPesosEditorHTML();
}
async function verPesosCanvas(){
  const r=(S.ramos||[]).find(x=>x.id===currentRamoId);
  if(!r||!canvasDisponible())return;
  const id=r.id;
  canvasPesosRamo.set(id,{cargando:true});repintarPesosCanvas();
  try{
    const curso=(await cursosCanvas()).find(c=>c.sigla===siglaRamoCanvas(r));
    if(!curso)canvasPesosRamo.set(id,{error:'No encontramos este ramo en tu Canvas de este semestre.'});
    else{
      const grupos=curso.usaPesos?await canvasGet(`courses/${curso.id}/assignment_groups`,{per_page:100}):[];
      canvasPesosRamo.set(id,{grupos:Array.isArray(grupos)?grupos:[],usaPesos:curso.usaPesos});
    }
    track('canvas_pesos',{encontrado:!!curso,usa_pesos:!!(curso&&curso.usaPesos)});
  }catch(e){canvasPesosRamo.set(id,{error:'No pudimos leer Canvas. Revisa la conexión o el token.'});}
  repintarPesosCanvas();
}

// ─── AVISO DE NOTAS NUEVAS DE CANVAS (Lucas, 2026-12-15) ────────────────────
// «De qué le sirve a alguien un aviso de Canvas 60 min tarde»: lo revisa el
// servidor cada ~5 minutos, aunque la app esté cerrada. Al prenderlo, el iPhone
// manda su token de Canvas a gradehub.cl/canvas-conexion SOLO para el aviso
// (queda cifrado; no le da Canvas al agente) y registra su token de avisos.
// El aviso dice el ramo y la evaluación, nunca la nota; tocarlo abre la
// revisión de notas de siempre, de a una y con «Omitir». Opcional, por cuenta.
// Solo iPhone por ahora: Android necesita Firebase para recibir avisos.
const CLAVE_AVISO_NOTAS_CANVAS='gradehub_canvas_aviso_notas';
let avisoNotasCanvasPendiente=false;
function canvasPuedeAvisar(){
  if(typeof canvasDisponible!=='function'||!canvasDisponible())return false;
  if(typeof pluginAvisosAmigos!=='function'||!pluginAvisosAmigos())return false;
  const cap=typeof window!=='undefined'&&window.Capacitor;
  const cabecera=Array.isArray(cap?.PluginHeaders)&&cap.PluginHeaders.find(h=>h&&h.name==='GradeHubCanvas');
  return !!(cabecera&&Array.isArray(cabecera.methods)&&cabecera.methods.some(m=>m&&m.name==='enviarAviso'));
}
// Se guarda la cuenta: en el mismo iPhone otra cuenta parte apagada.
function avisoNotasCanvasActivo(){try{return !!currentUser&&localStorage.getItem(CLAVE_AVISO_NOTAS_CANVAS)===currentUser.id;}catch(e){return false;}}
function avisoNotasCanvasHTML(){
  if(!canvasPuedeAvisar())return '';
  return `<label class="amigos-ajuste" for="canvas-aviso-notas"><span><b>Notas nuevas de Canvas</b><small>Te avisamos apenas salga una nota, sin mostrarla.</small></span>
    <input id="canvas-aviso-notas" type="checkbox" role="switch"${avisoNotasCanvasActivo()?' checked':''} onchange="cambiarAvisoNotasCanvas(this)"></label>`;
}
async function cambiarAvisoNotasCanvas(input){
  input.disabled=true;
  try{if(input.checked)await activarAvisoNotasCanvas();else await desactivarAvisoNotasCanvas();}
  finally{for(const i of document.querySelectorAll('#canvas-aviso-notas')){i.checked=avisoNotasCanvasActivo();i.disabled=false;}}
}
async function jwtCanvasAviso(){
  const sesion=supabaseClient&&(await supabaseClient.auth.getSession()).data;
  const jwt=sesion&&sesion.session&&sesion.session.access_token;
  if(!jwt)throw new Error('Inicia sesión de nuevo para seguir.');
  return jwt;
}
// El token de avisos de este iPhone (sin diálogo si ya hay permiso).
async function registrarIphoneAvisoCanvas(){
  const r=await pluginAvisosAmigos().activar();
  if(!r||r.permiso!=='concedido'||!r.token)return false;
  const {error}=await supabaseClient.rpc('canvas_aviso_dispositivo',{p_token:r.token});
  if(error)throw error;
  return true;
}
// El token de Canvas vence en el servidor a los 89 días; la app lo renueva.
async function enviarTokenAvisoCanvas(){
  const vence=new Date(Date.now()+89*864e5).toISOString();
  await pluginCanvas().enviarAviso({jwt:await jwtCanvasAviso(),vence});
}
async function activarAvisoNotasCanvas(){
  if(!canvasPuedeAvisar())return false;
  const cuenta=currentUser.id;
  try{
    if(!(await pluginCanvas().estado())?.conectado){showToast('Conecta Canvas primero.',true);return false;}
    if(!await registrarIphoneAvisoCanvas()){
      showToast('Permite las notificaciones de GradeHub en la app Ajustes del iPhone.',true);return false;
    }
    await enviarTokenAvisoCanvas();
  }catch(e){
    if(currentUser?.id===cuenta)showToast(e?.message&&/Canvas|sesión/.test(e.message)?e.message:'No pudimos activar el aviso. Inténtalo de nuevo.',true);
    return false;
  }
  if(currentUser?.id!==cuenta)return false;
  try{localStorage.setItem(CLAVE_AVISO_NOTAS_CANVAS,cuenta);}catch(e){}
  track('canvas_aviso_notas',{activo:true});
  if(typeof vibrar==='function')vibrar('exito');
  showToast('Listo. Te avisaremos apenas salga una nota en Canvas.');
  return true;
}
// Apagar borra del servidor los ids vistos, el token de avisos y, si el
// agente no usa Canvas, también el token de Canvas.
async function desactivarAvisoNotasCanvas(){
  try{localStorage.removeItem(CLAVE_AVISO_NOTAS_CANVAS);}catch(e){}
  try{if(supabaseClient&&currentUser)await supabaseClient.rpc('canvas_aviso_apagar',{});}catch(e){}
  track('canvas_aviso_notas',{activo:false});
}
// Al entrar: si el servidor lo apagó (Canvas rechazó el token) se refleja; si
// el token del servidor vence en menos de 30 días, se renueva solo.
async function renovarAvisoNotasCanvas(){
  if(avisoNotasCanvasActivo()&&canvasPuedeAvisar()){
    try{
      const {data:e,error}=await supabaseClient.rpc('canvas_aviso_estado',{});
      if(error)throw error;
      if(!e||!e.activo){try{localStorage.removeItem(CLAVE_AVISO_NOTAS_CANVAS);}catch(x){}}
      else{
        const estado=await pluginAvisosAmigos().estado();
        if(estado&&estado.permiso==='concedido')await registrarIphoneAvisoCanvas();
        if(!e.vence||Date.parse(e.vence)-Date.now()<30*864e5)await enviarTokenAvisoCanvas();
      }
    }catch(e){}
  }
  if(avisoNotasCanvasPendiente){avisoNotasCanvasPendiente=false;abrirNotasCanvasDesdeAviso();}
}
// Tocar el aviso: la revisión de notas de siempre, de a una y con «Omitir».
function abrirNotasCanvasDesdeAviso(){
  if(!currentUser||!canvasDisponible()){avisoNotasCanvasPendiente=true;return false;}
  showTab('home');
  track('canvas_aviso_notas_abierto');
  traerNotasCanvas();
  return true;
}
