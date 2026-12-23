// El resumen lee los mismos ramos y notas compartidos que la Lista.
const claveRamoResumenPanel=(al,r)=>JSON.stringify([al.tenant,claveRamoListaPanel({ramo:r})]);
const personasResumenPanel=filas=>new Set(filas.map(f=>f.al.id)).size;
const pluralResumenPanel=(n,uno,muchos)=>n+' '+(n===1?uno:muchos);
const fechaLargaPanel=iso=>new Date(iso+'T12:00:00').toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});
// El día de Chile (como el resto de la app) más n días, ya normalizado: el
// 22-12 + 13 es '2027-01-04', no '2026-12-35'.
const mediodiaChilePanel=(ahora,n=0)=>{const [a,m,d]=fechaHorarioChile(ahora).split('-').map(Number);return new Date(Date.UTC(a,m-1,d+n,12));};
const isoHoyChilePanel=(ahora,n=0)=>mediodiaChilePanel(ahora,n).toISOString().slice(0,10);
function datosResumenAlumnosPanel(alumnos,filas,ahora=new Date()){
  const dias=Array.from({length:7},(_,i)=>{
    const d=mediodiaChilePanel(ahora,i);
    return {fecha:d.toISOString().slice(0,10),eje:d.toLocaleDateString('es-CL',{weekday:'short',day:'numeric',timeZone:'UTC'}),evaluaciones:[]};
  });
  const porFecha=new Map(dias.map(d=>[d.fecha,d]));
  // Lo que viene en dos semanas, para avisar con tiempo (Lucas, 2026-12-14:
  // «en una semana 30 de tus alumnos tienen el Control 2 de Cálculo»).
  const hasta=isoHoyChilePanel(ahora,13),desde=dias[0].fecha;
  const proximas=[];
  alumnos.forEach(al=>conRamosAlumnoPanel(al,()=>{
    agendaEvents((al.ramos||[]).map(ramoParaPanel)).forEach(e=>{
      if(!e.pending)return;
      const ev={al,ramo:e.ramo,hora:e.hora||null,fecha:e.fecha,nombre:e.nota?.nombre||e.cat.nombre,categoria:e.cat.nombre};
      const dia=porFecha.get(e.fecha);
      if(dia)dia.evaluaciones.push(ev);
      if(e.fecha>=desde&&e.fecha<=hasta)proximas.push(ev);
    });
  }));
  const ramos=new Map(filas.filter(f=>f.ramo).map(f=>[claveRamoResumenPanel(f.al,f.ramo),f.ramo]));
  return {alumnos,filas,dias,ramos,proximas};
}
function alcanceResumenAlumnosPanel(datos,{ramo='',orden='urgencia'}={}){
  const coincide=(al,r)=>!ramo||(r&&claveRamoResumenPanel(al,r)===ramo);
  const filas=datos.filas.filter(f=>coincide(f.al,f.ramo));
  const casos=filas.filter(f=>f.nivel==='bad'||f.nivel==='warn'||enPestanaListaPanel(f,'apoyo'));
  if(orden==='fecha')casos.sort((a,b)=>
    (a.proxima?.fecha||'9999').localeCompare(b.proxima?.fecha||'9999')||
    (a.proxima?.hora||'').localeCompare(b.proxima?.hora||''));
  const dias=datos.dias.map(d=>({...d,evaluaciones:d.evaluaciones.filter(e=>coincide(e.al,e.ramo))}));
  // Un caso es un alumno en un ramo. Quien ya no tiene ramos compartidos no cuenta.
  const niveles={bad:0,warn:0,good:0,neutral:0};
  filas.forEach(f=>{if(f.ramo)niveles[f.nivel]++;});
  // Dónde poner el esfuerzo: por ramo, cuántos alumnos necesitan apoyo.
  const esfuerzo=new Map();
  filas.forEach(f=>{if(!f.ramo)return;const k=claveRamoResumenPanel(f.al,f.ramo);
    if(!esfuerzo.has(k))esfuerzo.set(k,{clave:k,nombre:f.ramo.nombre,alumnos:new Set(),apoyo:new Set()});
    const e=esfuerzo.get(k);e.alumnos.add(f.al.id);if(casos.includes(f))e.apoyo.add(f.al.id);});
  const porRamo=[...esfuerzo.values()].map(e=>({clave:e.clave,nombre:e.nombre,alumnos:e.alumnos.size,apoyo:e.apoyo.size}))
    .sort((a,b)=>b.apoyo-a.apoyo||b.alumnos-a.alumnos||a.nombre.localeCompare(b.nombre,'es'));
  const casoDe=new Set(casos.map(f=>JSON.stringify([f.al.id,claveRamoResumenPanel(f.al,f.ramo)])));
  const viene=gruposResumenAlumnosPanel((datos.proximas||[]).filter(e=>coincide(e.al,e.ramo)))
    .map(g=>({grupo:g,fecha:g.map(e=>e.fecha).sort()[0],personas:personasResumenPanel(g),
      apoyo:new Set(g.filter(e=>casoDe.has(JSON.stringify([e.al.id,claveRamoResumenPanel(e.al,e.ramo)]))).map(e=>e.al.id)).size}))
    .sort((a,b)=>b.personas-a.personas||a.fecha.localeCompare(b.fecha));
  return {casos,dias,niveles,evaluaciones:dias.flatMap(d=>d.evaluaciones),porRamo,viene,
    alumnos:ramo?personasResumenPanel(filas):datos.alumnos.length,atencion:personasResumenPanel(casos),ramos:datos.ramos};
}
// Sin nada hoy, la agenda parte en el primer día que tenga evaluaciones.
const diaInicialResumenPanel=dias=>Math.max(0,dias.findIndex(d=>d.evaluaciones.length));
function gruposResumenAlumnosPanel(evaluaciones){
  const grupos=new Map();
  evaluaciones.forEach(e=>{
    const clave=JSON.stringify([claveRamoResumenPanel(e.al,e.ramo),claveEvaluacionPanel(e.categoria),claveEvaluacionPanel(e.nombre)]);
    if(!grupos.has(clave))grupos.set(clave,[]);
    grupos.get(clave).push(e);
  });
  return [...grupos.values()];
}
// «Cómo van»: los casos repartidos en el semáforo, que acá sí dice lo suyo
// (aprobando / al borde / reprobando). Cada tramo va con su palabra y su
// cuenta en la leyenda: el color nunca es lo único que lo dice (HIG: Charts).
const NIVELES_RESUMEN=[['bad','Reprobando','reprobando'],['warn','Al borde','al borde'],['good','Aprobando','aprobando'],['neutral','Sin notas','sin notas']];
function comoVanResumenHTML(niveles){
  const total=NIVELES_RESUMEN.reduce((s,[k])=>s+niveles[k],0);
  if(!total)return '';
  // El titular dice lo más urgente que haya, en el orden del semáforo.
  const [clave,,palabra]=NIVELES_RESUMEN.find(([k])=>niveles[k]),n=niveles[clave];
  const verbo=clave==='neutral'?(n===1?'sigue':'siguen'):(n===1?'va':'van');
  return `<section class="ras-tarjeta ras-como" aria-labelledby="ras-como"><header class="ras-cabeza"><div><h2 id="ras-como">Cómo van</h2><small>${pluralResumenPanel(total,'ramo compartido','ramos compartidos')}</small></div></header>
    <p class="ras-titular"><strong>${n}</strong> de ${total} ${verbo} ${palabra}</p>
    <div class="ras-semaforo" aria-hidden="true">${NIVELES_RESUMEN.filter(([k])=>niveles[k]).map(([k])=>`<i data-nivel="${k}" style="flex-grow:${niveles[k]}"></i>`).join('')}</div>
    <ul class="ras-leyenda">${NIVELES_RESUMEN.map(([k,nombre])=>`<li data-nivel="${k}"${niveles[k]?'':' class="ras-cero"'}><b>${niveles[k]}</b> ${nombre}</li>`).join('')}</ul></section>`;
}
// «Dónde poner tu esfuerzo» (Lucas, 2026-12-14): por ramo, cuántos de tus
// alumnos necesitan apoyo. Tocar un ramo filtra el Resumen por ese ramo.
function esfuerzoResumenHTML(r,ramo){
  const filas=(r.porRamo||[]).slice(0,5);
  if(!filas.length)return '';
  const max=Math.max(1,...filas.map(f=>f.alumnos));
  return `<section class="ras-tarjeta ras-esfuerzo" aria-labelledby="ras-esfuerzo"><header class="ras-cabeza"><div><h2 id="ras-esfuerzo">Dónde poner tu esfuerzo</h2><small>Alumnos que necesitan apoyo, por ramo</small></div></header>
    <ul class="ras-lista ras-esfuerzo-lista">${filas.map(f=>`<li><button type="button" class="ras-fila" data-ras-ramo-elegir="${esc(ramo===f.clave?'':f.clave)}" aria-pressed="${ramo===f.clave}">
      <span><b>${esc(f.nombre)}</b><small>${f.apoyo} de ${pluralResumenPanel(f.alumnos,'alumno','alumnos')}</small></span>
      <span class="ras-esfuerzo-barra" aria-hidden="true"><i style="width:${(f.alumnos/max*100).toFixed(1)}%"><i style="width:${f.alumnos?(f.apoyo/f.alumnos*100).toFixed(1):0}%"></i></i></span>
      <span class="ras-esfuerzo-n"><b>${f.apoyo}</b></span></button></li>`).join('')}</ul></section>`;
}
// Lo más grande que viene en dos semanas, dicho en una línea.
function alertaVieneResumenHTML(r,ahora=new Date()){
  const v=(r.viene||[])[0];
  if(!v||v.personas<2)return '';
  const dias=Math.round((new Date(v.fecha+'T12:00:00Z')-mediodiaChilePanel(ahora))/864e5);
  const cuando=dias<=0?'Hoy':dias===1?'Mañana':dias<7?`En ${dias} días`:dias<14?'En '+(dias<=8?'una semana':`${dias} días`):'';
  const e=v.grupo[0];
  return `<aside class="ras-alerta" aria-label="Lo que viene"><p><b>${esc(cuando)}</b>, ${v.personas} de tus alumnos tienen ${esc(e.nombre)} de ${esc(e.ramo.nombre)}${v.apoyo?` · ${pluralResumenPanel(v.apoyo,'necesita','necesitan')} apoyo`:''}.</p>
    <button type="button" class="agent-refresh" data-ras-viene="0">Ver quiénes</button></aside>`;
}
function resumenInicioAlumnosHTML(r,{ramo='',orden='urgencia',dia=0,limite=6,ahora=new Date()}={}){
  const plural=pluralResumenPanel,elegido=r.dias[dia],grupos=gruposResumenAlumnosPanel(elegido.evaluaciones);
  const opcion=(id,n,sel)=>`<option value="${esc(id)}"${id===sel?' selected':''}>${esc(n)}</option>`;
  const puntos=r.dias.map((d,i)=>({eje:d.eje,valor:d.evaluaciones.length,tenue:i===0,
    lectura:`${fechaLargaPanel(d.fecha)}, ${plural(d.evaluaciones.length,'evaluación','evaluaciones')}`}));
  const fila=f=>conUniversidadPanel(f.al.tenant,()=>{
    const noAlcanza=f.necesita!==null&&f.necesita>escalaNotas().max;
    const motivo=noAlcanza?'No alcanza':f.nivel==='bad'?'Reprobando':f.nivel==='warn'?'Al borde':'Meta exigente';
    const fecha=f.proxima?fechaCorta(f.proxima.fecha):'—';
    const meta=f.necesita!==null&&!noAlcanza?' · '+nfNecesaria(f.necesita)+' para aprobar':'';
    return `<li><button type="button" class="ras-fila" data-ver-alumno="${esc(f.al.id)}" data-alumno-ramo="${esc(f.r.id)}">
      <span><b>${esc(f.al.nombre_visible)}</b><small>${esc(f.ramo.nombre)}</small></span>
      <span class="ras-razon"${f.motivo?` title="${esc(f.motivo)}"`:''}><b class="ras-estado" data-nivel="${noAlcanza?'bad':f.nivel}">${motivo}</b><small>${esc(fecha+meta)}</small></span><span aria-hidden="true">›</span></button></li>`;
  });
  return `<div class="ras">
    ${alertaVieneResumenHTML(r,ahora)}
    <div class="ras-filtro"><label>Ramo <select data-ras-ramo>${opcion('','Todos los ramos',ramo)}${[...r.ramos].sort((a,b)=>a[1].nombre.localeCompare(b[1].nombre,'es')).map(([k,x])=>opcion(k,x.nombre,ramo)).join('')}</select></label><time datetime="${esc(r.dias[0].fecha)}">${esc(fechaLargaPanel(r.dias[0].fecha))}</time></div>
    <div class="ras-arriba">${comoVanResumenHTML(r.niveles)}${esfuerzoResumenHTML(r,ramo)||`
    <div class="ras-cifras">${metricaAdminHTML({titulo:'Alumnos conectados',valor:r.alumnos})}${metricaAdminHTML({titulo:'Necesitan apoyo',valor:r.atencion})}${metricaAdminHTML({titulo:'Evaluaciones en 7 días',valor:r.evaluaciones.length})}</div>`}</div>
    <div class="ras-grid">
      <section class="ras-tarjeta" aria-labelledby="ras-atencion"><header class="ras-cabeza"><div><h2 id="ras-atencion">Necesitan apoyo</h2><small>${plural(r.casos.length,'caso','casos')} · ${plural(r.atencion,'alumno','alumnos')}</small></div>
      <label>Orden <select data-ras-orden>${opcion('urgencia','Por urgencia',orden)}${opcion('fecha','Próxima evaluación',orden)}</select></label></header>
      ${r.casos.length?`<ul class="ras-lista">${r.casos.slice(0,limite).map(fila).join('')}</ul>`:'<p class="profesor-hig-vacio">Ningún alumno necesita apoyo en este alcance.</p>'}
      ${r.casos.length>limite?'<button type="button" class="agent-refresh ras-mas" data-ras-mas>Ver más casos</button>':''}</section>
      <section class="ras-tarjeta" aria-labelledby="ras-semana"><header class="ras-cabeza"><div><h2 id="ras-semana">Esta semana</h2><small>${plural(personasResumenPanel(r.evaluaciones),'alumno','alumnos')} · ${esc(fechaCorta(r.dias[0].fecha))} al ${esc(fechaCorta(r.dias.at(-1).fecha))}</small></div></header>
      ${columnasAdminHTML({titulo:'Evaluaciones por día',puntos,elegido:dia,sinCabeza:true,porDia:true})}
      <label class="ras-selector-dia">Día <select data-ras-dia>${puntos.map((p,i)=>opcion(String(i),p.lectura,String(dia))).join('')}</select></label>
      <div class="ras-cabeza ras-dia"><h3>${dia===0?'Hoy':dia===1?'Mañana':esc(fechaLargaPanel(elegido.fecha))}</h3><small>${plural(elegido.evaluaciones.length,'evaluación','evaluaciones')}</small></div>
      ${grupos.length?`<ul class="ras-lista">${grupos.map((g,i)=>`<li><button type="button" class="ras-fila" data-ras-grupo="${i}">
        <span><b>${esc(g[0].nombre)}</b><small>${esc(g[0].ramo.nombre)}</small></span><span>${plural(personasResumenPanel(g),'alumno','alumnos')}</span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>`:'<p class="profesor-hig-vacio">Sin evaluaciones este día.</p>'}</section>
    </div>
    <details class="ras-metodo"><summary>Cómo se calcula</summary><p>Cada alumno cuenta una vez en los totales de personas. Un caso corresponde a un alumno en un ramo. La agenda cuenta evaluaciones pendientes con fecha. Este resumen no mide el efecto de las clases.</p></details>
  </div>`;
}
function alumnosDiaResumenHTML(grupo){
  return `<div class="modal-title">${esc(grupo[0].nombre)}</div><p class="modal-desc">${esc(grupo[0].ramo.nombre)}</p>
    <ul class="ras-lista">${grupo.map(e=>`<li><button type="button" class="ras-fila" data-ver-alumno="${esc(e.al.id)}" data-alumno-ramo="${esc(e.ramo.id)}"><b>${esc(e.al.nombre_visible)}</b><span>${esc(e.hora||'—')}</span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button></div>`;
}
function contenidoAlumnoPanelHTML(al,compDe,ahora){
  return `${(al.ramos||[]).map(r=>{const comp=compDe(al,r)||{};return antesAhoraAlumnoHTML(metricasAlumnoRamoPanel(al,r,compDe),{inicios:new Map([[r.id,inicioRamoPanel(al,r)]]),seccion:comp.sinSeccion||Number.isInteger(comp.seccion),sinSeccion:!!comp.sinSeccion});}).join('')}
    ${(al.ramos||[]).length?(ctx=>(al.ramos||[]).map(r=>ramoPanelHTML(r,compDe(al,r),ahora,ctx,lineaInicioRamoHTML(al,r),(al.ramos||[]).length===1)).join(''))(ramosDelAlumnoPanel(al)):'<p class="clase-sin-datos">Ya no tiene los ramos que te compartió.</p>'}
    <button type="button" class="settings-danger-btn" data-quitar-alumno="${esc(al.id)}" data-nombre="${esc(al.nombre_visible)}">Quitar de mi lista</button>`;
}
function alumnosOrdenadosPanel(lista,ahora=new Date()){
  return lista.map(al=>datosFilaAlumnoPanel(al,ahora))
    .sort((a,b)=>b.prioridad-a.prioridad||b.exigencia-a.exigencia||
      (a.proxima?.fecha||'9999').localeCompare(b.proxima?.fecha||'9999')||
      String(a.al.nombre_visible||'').localeCompare(String(b.al.nombre_visible||''),'es'));
}
// En la pantalla principal solo se generan filas compactas. La ficha completa
// se construye para un alumno cuando el profesor la abre.
function alumnosPanelHTML(lista,compDe,ahora=new Date(),{soloFilas=false,limite=Infinity}={}){
  const abierto=lista.length===1?' open':'';
  const ordenados=alumnosOrdenadosPanel(lista,ahora);
  // Con varios ramos, el estado de cada uno: el peor solo escondía que en el
  // otro va bien (o al revés).
  const texto=n=>n==='bad'?'Reprobando':n==='warn'?'Al borde':n==='good'?'Aprobando':'Sin notas';
  const chip=(n,contenido,aria)=>`<span class="panel-alumnos-fila-estado panel-resumen-sem ${n==='neutral'?'':`panel-resumen-${n}`}" aria-label="${aria}">${contenido}</span>`;
  const estadoHTML=(nivel,porRamo)=>porRamo.length
    ?`<span class="panel-alumnos-fila-estados">${porRamo.map(d=>chip(d.nivel,`${esc(d.nombre)} · ${texto(d.nivel)}`,`${esc(d.nombre)}: ${texto(d.nivel).toLowerCase()}`)).join('')}</span>`
    :chip(nivel,texto(nivel),`Estado: ${texto(nivel).toLowerCase()}`);
  return ordenados.slice(0,limite).map(({al,nivel,proxima,exigente,porRamo})=>conUniversidadPanel(al.tenant,()=>{
    const fila=`<span class="panel-alumnos-fila"><span class="panel-alumnos-fila-cabeza"><b>${esc(al.nombre_visible)}</b><small>${(al.ramos||[]).length} ${(al.ramos||[]).length===1?'ramo':'ramos'}</small></span>
        ${estadoHTML(nivel,porRamo)}
        ${porRamo.filter(d=>d.motivo).map(d=>`<span class="panel-alumnos-fila-meta">${porRamo.length>1?esc(d.nombre)+': ':''}${esc(d.motivo)}</span>`).join('')}
        ${proximaFilaAlumnoHTML(proxima,exigente)}</span>`;
    return soloFilas?`<button type="button" data-ver-alumno="${esc(al.id)}" class="panel-alumnos-alumno panel-alumnos-fila-boton">${fila}<span class="panel-alumnos-abrir" aria-hidden="true">›</span></button>`
      :`<details data-alumno="${esc(al.id)}" class="panel-alumnos-alumno"${abierto}>
      <summary>${fila}</summary>${contenidoAlumnoPanelHTML(al,compDe,ahora)}</details>`;
  })).join('');
}

// Exportar: una fila por alumno, ramo y evaluación, armada en el navegador con
// lo que el panel ya tiene; no pasa por ningún servidor. Punto y coma y coma
// decimal, como lo abre Excel en Chile; Google Sheets lo detecta igual.
function protegerTextoCsv(texto){
  // Las planillas pueden ignorar espacios iniciales o reconocer signos de ancho completo.
  return texto.replace(/^[^\S\t\r\n]*[\t\r\n=+\-@＝＋－＠]/u,inicio=>"'"+inicio);
}
function celdaCsvPanel(v){
  if(v===null||v===undefined)return '';
  const texto=String(v);
  // Las diferencias negativas conservan su formato numérico con coma decimal.
  const s=/^-\d+(,\d+)?$/.test(texto)?texto:protegerTextoCsv(texto);
  return /[;"\t\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
// `compSeccionDe` da la comparación con la sección de cada alumno: va en las
// cuatro columnas que siguen al inicio de clases. Los tamaños de muestra se
// agregan después, sin mover las columnas que ya existían.
function csvAlumnosPanel(alumnos,compDe,compSeccionDe=null){
  const num=v=>v===null||v===undefined?'':String(v).replace('.',',');
  const gh=e=>{const dato=datosComparacionPanel(e);return dato?num(fmtPromedio(dato.promedio)):'';};
  // Las de "antes y ahora" (#697) y cuándo empezó en el ramo (2026-10-20) van
  // al final para no mover las columnas que alguien ya usa en su planilla.
  const filas=[['Alumno','Ramo','Sigla','Categoría','Evaluación','Nota','Promedio del ramo','GradeHub evaluación','GradeHub categoría','GradeHub ramo','Fecha','Antes o desde que empezó','Diferencia con el ramo','Empezó contigo en este ramo','Sección','Sección evaluación','Sección categoría','Sección ramo','Estudiantes en GradeHub (ramo)','Estudiantes en GradeHub (sección)','Método','Preparó con el profesor','Percentil evaluación','Percentil antes','Percentil ahora','Cambio percentil']];
  alumnos.forEach(al=>conUniversidadPanel(al.tenant,()=>{const ctx=ramosDelAlumnoPanel(al);
    const conFecha=new Map(metricasAlumnoPanel(al,compDe).evaluaciones.map(e=>[e.id,e]));
    const tiempo=id=>{const e=conFecha.get(id);if(!e)return ['','sin fecha',''];
      return [e.fecha||'',e.metodo==='manual'?'':e.lado==='antes'?'antes':'desde que empezó',e.curso===null?'':num((e.nota-e.curso).toFixed(1))];};
    (al.ramos||[]).forEach(r=>{
    const empezo=inicioRamoPanel(al,r).dia||'';
    const seccion=Number.isInteger(r.seccion)?r.seccion:'no declarada';
    const compSec=(compSeccionDe&&compSeccionDe(al,r))||{};
    const secNota=new Map((compSec.evaluaciones||[]).map(e=>[e.clave,e]));
    const secCategoria=new Map((compSec.categorias||[]).map(e=>[e.clave,e]));
    const ramo=ramoParaPanel(r),comp=compDe(al,r)||{};
    const avg=typeof ramoAvg==='function'?ramoAvg(ramo,undefined,ctx):null;
    const sigla=(typeof siglaDeRamo==='function'?siglaDeRamo(ramo):ramo.sigla)||'';
    const porNota=new Map((comp.evaluaciones||[]).map(e=>[e.clave,e]));
    const porCategoria=new Map((comp.categorias||[]).map(e=>[e.clave,e]));
    const base=[al.nombre_visible,ramo.nombre,sigla];
    const prom=avg===null?'':num(fmtPromedio(avg)),ghRamo=gh(comp.ramo);
    const categorias=categoriasDeRamoPanel(ramo);
    const muestras=[datosComparacionPanel(comp.ramo)?.personas??'',datosComparacionPanel(compSec.ramo)?.personas??''];
    // Un ramo sin notas igual sale, para que el archivo tenga a todos.
    if(!categorias.length){filas.push([...base,'','','',prom,'','',ghRamo,'','','',empezo,seccion,'','',gh(compSec.ramo),...muestras,preparacionRamoPanel(al,r)?.manual?'manual':'fecha','','','','','']);return;}
    categorias.forEach(c=>c.notas.forEach(n=>filas.push([...base,c.nombre,n.nombre,num(fmt(n.valor)),prom,
      gh(porNota.get(n.clave)),gh(porCategoria.get(c.clave)),ghRamo,...tiempo(n.id),empezo,
      seccion,gh(secNota.get(n.clave)),gh(secCategoria.get(c.clave)),gh(compSec.ramo),...muestras,preparacionRamoPanel(al,r)?.manual?'manual':'fecha',preparacionRamoPanel(al,r)?.manual?(conFecha.get(n.id)?.lado==='ahora'?'sí':'no'):'',num(percentilEvaluacionPanel(al,r,n.id,comp)),...['antes','ahora','cambio'].map(k=>num(resumenPercentilesPanel(metricasAlumnoRamoPanel(al,r,compDe))[k]))])));
  });}));
  return filas.map(f=>f.map(celdaCsvPanel).join(';')).join('\r\n');
}
// Una fila por ramo compartido. Las diferencias usan exactamente el corte y
// las comparaciones del panel; sin muestra suficiente la celda queda vacía.
function csvResumenAlumnosPanel(alumnos,compDe,compSeccionDe=null,ahora=new Date()){
  const num=v=>v===null||v===undefined||!Number.isFinite(Number(v))?'':String(v).replace('.',',');
  const prom=v=>v===null||v===undefined?'':num(fmtPromedioDato(Number(v)));
  const comparable=x=>{const dato=datosComparacionPanel(x);return dato?prom(dato.promedio):'';};
  const diferencia=v=>v===null||v===undefined?'':num(v.toFixed(1));
  const estado={good:'Aprobando',warn:'Al borde',bad:'Reprobando',neutral:'Sin notas'};
  const filas=[['Alumno','Ramo','Sigla','Sección','Empezó contigo en este ramo','Promedio del ramo','GradeHub ramo','Sección ramo','Diferencia con el ramo antes','Diferencia con el ramo desde que empezó','Cambio','Estado','Próxima evaluación','Nota necesaria para aprobar','Estudiantes en GradeHub (ramo)','Estudiantes en GradeHub (sección)','Método','No preparadas frente a GradeHub','Preparadas frente a GradeHub','Cambio entre grupos','Percentil antes','Percentil ahora','Cambio percentil']];
  (alumnos||[]).forEach(al=>conRamosAlumnoPanel(al,ctx=>{
    (al.ramos||[]).forEach(r=>{
      const ramo=ramoParaPanel(r),comp=compDe(al,r)||{};
      const sec=(compSeccionDe&&compSeccionDe(al,r))||{};
      const avg=typeof ramoAvg==='function'?ramoAvg(ramo,undefined,ctx):null;
      const nivel=avg===null?'neutral':nivelRamo(ramo,avg);
      const met=metricasAlumnoRamoPanel(al,r,compDe);
      const proxima=proximaEvaluacionPanel(ramo,ahora,ctx);
      filas.push([al.nombre_visible,ramo.nombre,
        (typeof siglaDeRamo==='function'?siglaDeRamo(ramo):ramo.sigla)||'',
        Number.isInteger(r.seccion)?r.seccion:'no declarada',
        inicioRamoPanel(al,r).dia||'',prom(avg),comparable(comp.ramo),comparable(sec.ramo),
        met.metodo==='manual'?'':diferencia(met.antes.diferencia),met.metodo==='manual'?'':diferencia(met.ahora.diferencia),
        met.metodo==='manual'?'':diferencia(met.cambio),estado[nivel]||'Sin notas',
        proxima?proxima.evaluacion:'',proxima&&proxima.necesita?num(proxima.necesita):'',
        datosComparacionPanel(comp.ramo)?.personas??'',datosComparacionPanel(sec.ramo)?.personas??'',met.metodo,met.metodo==='manual'?diferencia(met.antes.diferencia):'',met.metodo==='manual'?diferencia(met.ahora.diferencia):'',met.metodo==='manual'?diferencia(met.cambio):'',...['antes','ahora','cambio'].map(k=>num(resumenPercentilesPanel(met)[k]))]);
    });
  }));
  return filas.map(f=>f.map(celdaCsvPanel).join(';')).join('\r\n');
}
async function exportarAlumnosPanel(lista,compDe,compSeccionDe=null,formato='detalle',ejemplo=false){
  const hoy=new Date(),dd=n=>String(n).padStart(2,'0');
  const nombre=`gradehub-alumnos${ejemplo?'-ejemplo':''}${formato==='resumen'?'-resumen':''}-${hoy.getFullYear()}-${dd(hoy.getMonth()+1)}-${dd(hoy.getDate())}.csv`;
  // La marca BOM hace que Excel lea bien las tildes.
  const csv=formato==='resumen'?csvResumenAlumnosPanel(lista,compDe,compSeccionDe,hoy):csvAlumnosPanel(lista,compDe,compSeccionDe);
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});
  if(!ejemplo)track('panel_alumnos_exportado',{alumnos:lista.length});
  // En el teléfono, guardar un archivo es la hoja de compartir del sistema.
  try{
    const archivo=typeof File==='function'?new File([blob],nombre,{type:blob.type}):null;
    const tactil=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;
    if(tactil&&archivo&&navigator.share&&navigator.canShare&&navigator.canShare({files:[archivo]})){
      await navigator.share({files:[archivo]});return;
    }
  }catch(e){if(e&&e.name==='AbortError')return;}
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=nombre;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  showToast(ejemplo?'Archivo de ejemplo descargado.':'Archivo descargado.');
}
function elegirArchivoAlumnosPanel(alElegir){
  const caja=document.getElementById('modal-content');if(!caja)return;
  caja.innerHTML=`<div class="modal-title" id="modal-titulo">Exportar a Excel</div>
    <p class="compartir-explica">Elige el archivo que necesitas.</p>
    <div class="panel-alumnos-exportar-opciones">
      <button type="button" data-exportar-panel="detalle"><b>Detalle por evaluación</b><span>Una fila por evaluación, para tablas dinámicas</span></button>
      <button type="button" data-exportar-panel="resumen"><b>Resumen por alumno</b><span>Una fila por alumno y ramo, para gráficos</span></button>
    </div>
    <div class="modal-btns"><button type="button" class="btn-cancel" id="alumnos-exportar-cancelar">Cancelar</button></div>`;
  openModal();
  caja.querySelector('#alumnos-exportar-cancelar').addEventListener('click',closeModal);
  caja.querySelectorAll('[data-exportar-panel]').forEach(b=>b.addEventListener('click',()=>{
    const formato=b.dataset.exportarPanel;
    closeModal();alElegir(formato);
  }));
}

// La pestaña "Alumnos" (#697): el panel ya no vive dentro de Clases.
let versionTabAlumnos=0;
async function renderAlumnosTab(){
  const raiz=document.getElementById('alumnos-body');
  if(!raiz)return;
  const usuario=currentUser,version=++versionTabAlumnos;
  // Una cuenta de profesor tiene esta pestaña desde el primer día (#697), pero
  // sus consultas exigen estar aprobado: mientras no lo esté, se dice por qué
  // está vacía en vez de mostrar un error.
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor()){
    if(perfilProfesorConocido()===undefined)await cargarPerfilProfesor().catch(()=>{});
    if(currentUser!==usuario||version!==versionTabAlumnos)return;
    if(!esProfesorAprobado()){
      raiz.innerHTML='<div class="profesor-hig">'+
        '<p class="profesor-info" role="status">Cuando aprobemos tu postulación, acá vas a ver las notas que tus alumnos decidan compartirte.</p></div>';
      return;
    }
  }
  renderAlumnosProfesor(raiz);
}
