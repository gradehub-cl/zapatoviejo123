// Cómo llegó cada variante (catalog_reports.origen). «Confirmación» es quien
// mantuvo lo recibido hasta el 75% evaluado; «Corrección» es quien cambió el
// programa del catálogo en el editor (consenso-catalogo.js, 2026-12-07).
const ORIGEN_REPORTE_BANCO={explicito:'Explícito',automatico:'Automático',correccion:'Corrección del programa',confirmacion:'Confirmación'};
async function abrirDocumentoPautaBanco(f){
        const nativa=typeof enAppNativa==='function'&&enAppNativa();
        const ventana=nativa?null:window.open('about:blank','_blank');if(ventana)ventana.opener=null;
        try{
          const {data,error}=await supabaseClient.storage.from('pautas-programas').createSignedUrl(f.documento_path,60);
          if(error)throw error;
          if(typeof abrirFuera==='function'&&abrirFuera(data.signedUrl)){if(ventana)ventana.close();return;}
          if(ventana)ventana.location.href=data.signedUrl;
          else showToast('Permite abrir una ventana para ver el programa.');
        }catch(error){if(ventana)ventana.close();showToast('No pudimos abrir el documento. Intenta de nuevo.');}
}
// Banco privado: el catálogo y las pautas de estudiantes no se editan desde acá.
function pautaBancoEstado(estado){return ({confirmada:'Validado',en_disputa:'En disputa',sin_pauta:'Sin programa'})[estado]||'Sin programa';}
function pautaBancoEstructuraHTML(estructura){
  const evals=Array.isArray(estructura)?estructura:estructura&&estructura.evals||[];
  return `<ul class="pautas-banco-pesos">${evals.map(e=>{const nombre=Array.isArray(e)?e[0]:e.nombre,peso=Array.isArray(e)?e[1]:e.peso;return `<li><span>${esc(nombre)}</span><strong>${esc(peso)}%</strong></li>`;}).join('')}</ul>`;
}
// Lo que coincide con el programa del catálogo no es un reporte: es alguien
// que lo usó tal cual (casi siempre una confirmación al 75% evaluado). Mostrarlo
// como variante hacía parecer que la gente reportaba programas ya cargados
// (Lucas, 2026-12-10): se cuenta aparte como validación. Se compara solo
// nombre, peso y casillas, con la misma huella del consenso.
function estructuraBancoComparable(estructura){
  const evals=Array.isArray(estructura)?estructura:estructura&&estructura.evals||[];
  return evals.map(e=>Array.isArray(e)?{nombre:e[0],peso:Number(e[1]),slots:e[2]&&Number(e[2].slots)||1}:{nombre:e&&e.nombre,peso:Number(e&&e.peso),slots:Number(e&&e.slots)||1});
}
function variantesBancoSeparadas(f){
  const variantes=f.variantes||[];
  const huella=typeof huellaEstructura==='function'?est=>huellaEstructura(estructuraBancoComparable(est)):null;
  const programa=huella&&f.pauta?huella(f.pauta):'';
  if(!programa)return {validan:[],distintas:variantes};
  const validan=[],distintas=[];
  variantes.forEach(v=>(huella(v.estructura)===programa?validan:distintas).push(v));
  return {validan,distintas};
}
// Sin revisión del equipo, el estado sale de lo que difiere del programa: una
// corrección o un reporte explícito distinto, o tres personas con otra versión.
function estadoBancoSugerido(f,distintas){
  if(f.revisado_at||!f.pauta)return f.estado;
  const disputa=distintas.some(v=>v.origen==='explicito'||v.origen==='correccion')||distintas.reduce((s,v)=>s+(Number(v.personas)||0),0)>=3;
  return disputa?'en_disputa':'confirmada';
}
// `sinCambios` (admin_programas_sin_cambios) es quien hoy tiene el programa
// tal cual, avance o no; las confirmaciones son quienes lo mantuvieron hasta
// el 75% evaluado. Se dicen por separado: una persona puede estar en ambas.
function validanBancoHTML(validan,sinCambios){
  const usan=Number(sinCambios&&sinCambios.personas)||0;
  if(!validan.length&&!usan)return '';
  const suma=origenes=>validan.filter(v=>origenes.includes(v.origen)).reduce((s,v)=>s+(Number(v.personas)||0),0);
  const confirman=suma(['confirmacion']),iguales=suma(['automatico','explicito','correccion']);
  const secciones=[...new Set(validan.map(v=>v.seccion).filter(Boolean))];
  const lineas=[
    usan?`<p><strong>${usan} ${usan===1?'persona lo usa':'personas lo usan'} sin cambios</strong></p>`:'',
    confirman?`<p>${confirman} ${confirman===1?'lo mantuvo':'lo mantuvieron'} hasta el 75% evaluado.</p>`:'',
    iguales?`<p>${iguales} ${iguales===1?'armó o reportó':'armaron o reportaron'} las mismas ponderaciones.</p>`:'',
    secciones.length?`<p>Secciones ${secciones.map(s=>esc(s)).join(', ')}.</p>`:''];
  if(!usan)lineas[1]=lineas[1].replace('<p>','<p><strong>').replace('</p>','</strong></p>');
  return `<div class="pautas-banco-validan"><h4>Lo validan</h4>${lineas.join('')}</div>`;
}
function filaPautaBancoHTML(f,i,pdfs=[]){
  const {validan,distintas}=variantesBancoSeparadas(f);
  const grupo=f.grupo||grupoProgramaAdmin(f,pdfs);
  f={...f,estado:estadoBancoSugerido(f,distintas)};
  const chip=grupo==='oficial'?pautaBancoEstado(f.estado):'';
  return `<details class="pautas-banco-fila" data-fila="${i}"><summary><span><strong>${esc(f.sigla)}</strong> ${esc(f.nombre)}<small class="programas-linea">${esc(resumenProgramaAdmin(f,grupo,distintas,pdfs))}</small></span>${chip?`<span class="programas-chip">${chip}</span>`:''}</summary>
    <div class="pautas-banco-detalle">${estadoProgramaAdminHTML(f,grupo,validan,distintas,pdfs)}<section><h3>Programa oficial</h3>${evalsBancoAdmin(f.pauta).length?`<p>${esc(f.periodo_catalogo||'Período no declarado')}</p>`:''}
    ${evalsBancoAdmin(f.pauta).length?pautaBancoEstructuraHTML(f.pauta):'<p>No tenemos el programa oficial.</p>'}
    <p>${esc(f.fuente||'Fuente documental no registrada')}</p>${f.documento_path?`<button type="button" data-pauta-documento="${i}">Abrir programa</button>`:''}
    ${(f.faltantes||[]).length?`<ul>${f.faltantes.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</section>
    <section><h3>Reportes · ${esc(f.periodo)}</h3>${validanBancoHTML(validan,f.sinCambios)}${validan.length&&distintas.length?'<h4 class="pautas-banco-subtitulo">Distintas al programa</h4>':''}${distintas.length?distintas.map(v=>`<article><h4>${v.personas} ${v.personas===1?'persona':'personas'} · ${ORIGEN_REPORTE_BANCO[v.origen]||'Automático'} · ${v.seccion?'Sección '+esc(v.seccion):'Sin sección'}</h4>${pautaBancoEstructuraHTML(v.estructura)}${(v.comentarios||[]).map(n=>`<p>${esc(n)}</p>`).join('')}</article>`).join(''):validan.length?'<p>Nadie reportó ponderaciones distintas.</p>':'<p>Sin reportes en este período.</p>'}</section>
    ${pdfsProgramaAdminHTML(pdfs)}
    <section><h3>Diferencias con el portal</h3><div data-pauta-discrepancias="${i}">Abre la ficha para consultar.</div></section>
    <details class="programas-notas"><summary>Notas del equipo</summary><form data-pauta-form="${i}"><label>Estado<select name="estado">${['confirmada','en_disputa','sin_pauta'].map(v=>`<option value="${v}"${v===f.estado?' selected':''}>${pautaBancoEstado(v)}</option>`).join('')}</select></label>
    <label>Nota del equipo<textarea name="nota" maxlength="4000" rows="3">${esc(f.nota_interna||'')}</textarea></label>
    <label>Programa PDF<input name="documento" type="file" accept="application/pdf,.pdf"></label><p>Hasta 10 MB · privado, sin publicar cambios al catálogo.</p>
    <button type="submit" class="accion-principal">Guardar revisión</button><p role="status" data-pauta-aviso></p></form></details></div></details>`;
}
// Programas por origen (Lucas, 14-12-2026): da lo mismo cómo se formaron las
// ponderaciones; van en un solo grupo y adentro se separan por origen, de lo
// más firme a lo más débil. Lo sin ponderaciones va aparte.
const GRUPOS_PROGRAMA_ADMIN=[
  ['oficial','Programa oficial','Lo cargamos desde el programa del curso.'],
  ['pdf','Leído del PDF de un estudiante','Lo leyó el lector con IA desde un PDF que subió un estudiante.'],
  ['consenso','Consenso','Tres o más personas reportaron las mismas ponderaciones.'],
  ['sueltos','Reportes sueltos','Una o dos personas por versión. Todavía no hay consenso.'],
];
function evalsBancoAdmin(pauta){return Array.isArray(pauta)?pauta:pauta&&Array.isArray(pauta.evals)?pauta.evals:[];}
// En el registro, coordinado:false marca los ramos donde cada profe arma su programa.
function coordinadoBancoAdmin(f){return !(f.pauta&&!Array.isArray(f.pauta)&&f.pauta.coordinado===false);}
// Personas detrás de la versión más reportada. La confirmación al 75% suele ser
// la misma persona que ya la reportó, así que no se suma dos veces.
function respaldoMaximoBancoAdmin(variantes){
  const por=new Map();
  (variantes||[]).filter(v=>v.origen!=='confirmacion').forEach(v=>por.set(v.huella,(por.get(v.huella)||0)+(Number(v.personas)||0)));
  return Math.max(0,...por.values());
}
function grupoProgramaAdmin(f,pdfs=[]){
  if(evalsBancoAdmin(f.pauta).length)return 'oficial';
  if(pdfs.some(p=>p.lectura?.estado==='listo'||p.lectura?.estado==='publicado'))return 'pdf';
  if(respaldoMaximoBancoAdmin(f.variantes)>=3)return 'consenso';
  return (f.variantes||[]).length?'sueltos':'sin';
}
const personasAdmin=n=>`${n} ${n===1?'persona':'personas'}`;
// Una línea que se entiende sin abrir la ficha.
function resumenProgramaAdmin(f,grupo,distintas,pdfs=[]){
  const partes=[coordinadoBancoAdmin(f)?'Coordinado':'No coordinado'];
  if(grupo==='oficial'){
    partes.push('programa '+(f.periodo_catalogo||'sin período'));
    const usan=Number(f.sinCambios?.personas)||0,difieren=distintas.reduce((s,v)=>s+(Number(v.personas)||0),0);
    partes.push(difieren?personasAdmin(difieren)+' con algo distinto':usan?'validado este semestre':'sin reportes este semestre');
  }else if(grupo==='pdf')partes.push('leído de un PDF');
  else if(grupo==='consenso')partes.push('consenso de '+personasAdmin(respaldoMaximoBancoAdmin(f.variantes)));
  else if(grupo==='sueltos'){const n=(f.variantes||[]).reduce((s,v)=>s+(Number(v.personas)||0),0);partes.push(n===1?'1 reporte suelto':n+' reportes sueltos');}
  else partes.push('sin ponderaciones');
  if(pdfs.length)partes.push(pdfs.length===1?'1 PDF':pdfs.length+' PDFs');
  return partes.join(' · ');
}
// El estado del ramo dicho en palabras, como lo preguntaría el equipo.
function estadoProgramaAdminHTML(f,grupo,validan,distintas,pdfs=[]){
  const coordinado=coordinadoBancoAdmin(f),lineas=[];
  lineas.push(coordinado?(f.pauta?'Es coordinado: un mismo programa para todas las secciones.':'Se trata como coordinado: no está marcado como ramo donde cada profe arma su programa.'):'No es coordinado: cada profe arma su programa. Abajo va el estado por profe.');
  if(grupo==='oficial'){
    lineas.push(`Tenemos el programa oficial${f.periodo_catalogo?' de '+esc(f.periodo_catalogo):''}${f.fuente?' ('+esc(f.fuente)+')':''}.`);
    const usan=Number(f.sinCambios?.personas)||0,iguales=validan.reduce((s,v)=>s+(Number(v.personas)||0),0);
    const difieren=distintas.reduce((s,v)=>s+(Number(v.personas)||0),0);
    if(difieren)lineas.push(`${personasAdmin(difieren)} reportaron algo distinto en ${esc(f.periodo)}. Míralo en «Reportes».`);
    else if(usan||iguales)lineas.push(`Validado para ${esc(f.periodo)}: ${usan?personasAdmin(usan)+' lo usan sin cambios':personasAdmin(iguales)+' reportaron lo mismo'} y nadie reportó algo distinto.`);
    else lineas.push(`Nadie lo ha usado ni reportado en ${esc(f.periodo)} todavía.`);
  }else if(grupo==='pdf')lineas.push('No tenemos programa oficial. Hay ponderaciones leídas del PDF de un estudiante: le llegan a esa persona y, cuando las guarda, se sugieren al resto.');
  else if(grupo==='consenso')lineas.push(`No tenemos programa oficial. Hay consenso: ${personasAdmin(respaldoMaximoBancoAdmin(f.variantes))} reportaron las mismas ponderaciones en ${esc(f.periodo)}.`);
  else if(grupo==='sueltos')lineas.push(`No tenemos programa oficial ni consenso. Solo hay reportes sueltos en ${esc(f.periodo)}.`);
  else lineas.push(`No tenemos programa ni reportes en ${esc(f.periodo)}.`);
  if(pdfs.length)lineas.push(pdfs.length===1?'Un estudiante subió el PDF del programa.':`${pdfs.length} estudiantes subieron el PDF del programa.`);
  return `<section class="programas-estado"><h3>Estado</h3>${lineas.map(l=>`<p>${l}</p>`).join('')}${coordinado?'':'<div data-programa-profes>Abre la ficha para ver cada profe.</div>'}</section>`;
}
// Ramo no coordinado: una línea por profe (o por sección si su nombre no es
// público), con lo que hay de cada uno. Usa la misma consulta que alimenta las
// sugerencias, así que nunca trae quién reportó.
function profesProgramaAdminHTML(filas){
  const grupos=new Map();
  (filas||[]).forEach(x=>{
    const clave=x.profe||('s'+(x.seccion??'?'));
    if(!grupos.has(clave))grupos.set(clave,{profesor:x.profesor,secciones:new Set(),versiones:new Map()});
    const g=grupos.get(clave);if(x.seccion!=null)g.secciones.add(x.seccion);if(x.profesor)g.profesor=x.profesor;
    g.versiones.set(x.huella,(g.versiones.get(x.huella)||0)+(Number(x.respaldos)||0));
  });
  if(!grupos.size)return '<p>Nadie ha reportado ponderaciones de ningún profe este semestre.</p>';
  const items=[...grupos.values()].map(g=>{
    const versiones=[...g.versiones.values()].sort((a,b)=>b-a),mejor=versiones[0]||0;
    const secciones=[...g.secciones].sort((a,b)=>a-b);
    const nombre=g.profesor?esc(g.profesor):(secciones.length?'Profe de la sección '+secciones.join(', '):'Profe sin sección');
    const estado=mejor>=3?`Validado: ${personasAdmin(mejor)} con las mismas ponderaciones`:
      versiones.length>1?`Sin validar: ${versiones.length} versiones distintas`:`Sin validar: ${mejor===1?'un reporte suelto':personasAdmin(mejor)+' con lo mismo'}`;
    return {mejor,html:`<li><span>${nombre}${g.profesor&&secciones.length?` <small>sección ${secciones.join(', ')}</small>`:''}</span><strong>${estado}</strong></li>`};
  }).sort((a,b)=>b.mejor-a.mejor);
  const validados=items.filter(i=>i.mejor>=3).length;
  return `<p>${validados} de ${items.length} ${items.length===1?'profe':'profes'} con ponderaciones validadas. Los profes sin ningún reporte no aparecen.</p><ul class="programas-profes">${items.map(i=>i.html).join('')}</ul>`;
}
// PDFs que subieron estudiantes para el ramo: solo se consulta en qué quedó la
// lectura. Nadie del equipo los revisa (Lucas, 14-12-2026).
const ESTADOS_LECTURA_ADMIN={
  listo:'Leído. La persona lo revisa y lo guarda en su ficha.',
  procesando:'Leyéndose ahora.',
  pendiente:'Leyéndose ahora.',
  publicado:'Leído y compartido.',
  revision:'No se pudo leer solo. La persona arma las ponderaciones a mano.',
};
function estadoLecturaAdminTexto(p,vista){
  if(vista?.estado&&ESTADOS_LECTURA_ADMIN[vista.estado])return ESTADOS_LECTURA_ADMIN[vista.estado];
  if(!p.autoriza_ia)return 'Subido sin permiso de lectura. La persona arma las ponderaciones a mano.';
  return 'Se leerá cuando la persona abra el ramo en una versión de la app que lo lea sola.';
}
function pdfsProgramaAdminHTML(pdfs){
  if(!pdfs.length)return '';
  return `<section class="programas-pdfs"><h3>PDFs de estudiantes</h3>${pdfs.map(p=>`<article>
    <p><strong>${esc([p.seccion?'Sección '+p.seccion:null,p.paginas+' '+(p.paginas===1?'página':'páginas'),new Date(p.created_at).toLocaleDateString('es-CL',{timeZone:'America/Santiago'})].filter(Boolean).join(' · '))}</strong></p>
    <p>${esc(estadoLecturaAdminTexto(p,p.lectura))}</p>
    <div class="programas-pdf-acciones"><button type="button" data-programa-descargar="${esc(p.id)}">Descargar PDF</button>${p.lectura?.propuesta?`<button type="button" data-programa-ver="${esc(p.id)}">Ver lectura</button>`:''}</div>
    <div data-programa-resultado="${esc(p.id)}"></div></article>`).join('')}</section>`;
}
async function descargarPdfProgramaAdmin(p){
  let r;try{r=await supabaseClient.storage.from('programas').createSignedUrl(p.ruta,60);}catch{r={error:true};}
  if(r.error||!r.data?.signedUrl){showToast('No pudimos preparar la descarga. Revisa tu sesión.');return;}
  if(typeof enAppNativa==='function'&&enAppNativa()&&typeof abrirFuera==='function'){abrirFuera(r.data.signedUrl);return;}
  const a=document.createElement('a');a.href=r.data.signedUrl;a.rel='noopener noreferrer';a.target='_blank';a.download='programa-'+p.id+'.pdf';a.click();
}
// PDFs del período, con su lectura. Sin el SQL de programas, la lista queda vacía.
async function pdfsProgramaPeriodoAdmin(tenant,periodo){
  let envios=[];
  try{const r=await supabaseClient.rpc('admin_programas_enviados',{p_tenant:tenant});envios=r.error?[]:(r.data||[]).filter(p=>p.periodo===periodo);}catch{}
  await Promise.all(envios.map(async p=>{
    try{
      const r=p.sigla?await supabaseClient.rpc('programa_ia_vista',{p_tenant:p.tenant,p_sigla:p.sigla,p_periodo:p.periodo,p_seccion:p.seccion??null}):
        await supabaseClient.rpc('programa_ia_vista_envio',{p_id:p.id});
      p.lectura=r.error?null:r.data;
    }catch{p.lectura=null;}
  }));
  return envios;
}
function programasAgrupadosHTML(filas,pdfsDe,sueltos){
  const porGrupo=new Map([...GRUPOS_PROGRAMA_ADMIN.map(g=>[g[0],[]]),['sin',[]]]);
  filas.forEach((f,i)=>porGrupo.get(f.grupo).push(filaPautaBancoHTML(f,i,pdfsDe(f))));
  const con=GRUPOS_PROGRAMA_ADMIN.reduce((n,g)=>n+porGrupo.get(g[0]).length,0),sin=porGrupo.get('sin').length;
  const resumen=`<p class="programas-resumen" role="status">${filas.length} ${filas.length===1?'ramo':'ramos'} · ${con} con ponderaciones · ${sin} sin ponderaciones</p>`;
  const bloque=(id,titulo,texto,filasHTML,abierto)=>filasHTML.length?`<details class="programas-subgrupo" data-programas-grupo="${id}"${abierto?' open':''}><summary><span>${titulo}</span><span class="programas-cuenta">${filasHTML.length}</span></summary><p class="programas-ayuda">${texto}</p>${filasHTML.join('')}</details>`:'';
  // Lo oficial suele ser lo más largo y lo que menos se mira: parte cerrado.
  const conHTML=GRUPOS_PROGRAMA_ADMIN.map(([id,t,x])=>bloque(id,t,x,porGrupo.get(id),id!=='oficial'||filas.length<=10)).join('');
  return resumen+(con?`<section class="programas-grupo"><h3>Con ponderaciones</h3>${conHTML}</section>`:'')+
    (sin?`<section class="programas-grupo"><h3>Sin ponderaciones</h3>${bloque('sin','Sin ponderaciones','No hay programa ni reportes en este período.',porGrupo.get('sin'),true)}</section>`:'')+
    (sueltos.length?`<section class="programas-grupo"><h3>PDFs de ramos que no están en esta lista</h3>${pdfsProgramaAdminHTML(sueltos).replace('<h3>PDFs de estudiantes</h3>','')}</section>`:'');
}
async function renderAdminPautas(caja){
  if(!caja||caja.dataset.pautasLista)return;
  caja.dataset.pautasLista='1';
  caja.innerHTML=`<h2>Programas</h2><form class="pautas-banco-filtros" novalidate><label>Universidad<select name="tenant">${Object.keys(TENANTS).map(t=>`<option value="${t}">${esc(TENANTS[t].label||TENANTS[t].name)}</option>`).join('')}</select></label><label>Período<input id="pautas-banco-periodo" name="periodo" type="text" pattern="[0-9]{4}-[12v]" value="${esc(semester())}" maxlength="6" required aria-describedby="pautas-banco-periodo-error"></label><label>Ramo<input name="buscar" type="search" placeholder="Sigla o nombre, por ejemplo Cálculo II" maxlength="160"></label><button type="submit">Buscar</button></form><p class="calif-error" role="alert" id="pautas-banco-periodo-error" hidden></p><p class="programas-ayuda">Elige la universidad y busca un ramo para ver en qué estado está su programa.</p><div data-pautas-resultados role="status"></div>`;
  const filtros=caja.querySelector('form'),resultados=caja.querySelector('[data-pautas-resultados]');
  let peticion=0;
  async function cargar(){
    const esta=++peticion,tenant=filtros.elements.tenant.value,periodo=filtros.elements.periodo.value.trim();
    resultados.textContent='Cargando programas…';
    // Los usos sin cambios y los PDFs no dependen de la búsqueda del banco: se
    // piden al mismo tiempo (antes eran tres esperas, una detrás de otra).
    const pedir=f=>{try{return Promise.resolve(f()).catch(()=>({error:true}));}catch(e){return Promise.resolve({error:true});}};
    const usosPedidos=pedir(()=>supabaseClient.rpc('admin_programas_sin_cambios',{p_tenant:tenant}));
    const pdfsPedidos=pdfsProgramaPeriodoAdmin(tenant,periodo).catch(()=>[]);
    try{
      const {data,error}=await supabaseClient.rpc('admin_pautas_banco',{p_tenant:tenant,p_periodo:periodo,p_busqueda:filtros.elements.buscar.value.trim()});
      if(esta!==peticion||caja.isConnected===false)return;
      if(error)throw error;
      const filas=Array.isArray(data)?data:[];
      // Opcional: sin el SQL aplicado, el banco se ve igual que antes.
      const usos=await usosPedidos;
      if(esta!==peticion)return;
      const porClave=new Map((usos.error?[]:usos.data||[]).map(u=>[u.clave,u]));
      filas.forEach(f=>{f.sinCambios=porClave.get(f.sigla)||null;});
      const pdfs=await pdfsPedidos;
      if(esta!==peticion||caja.isConnected===false)return;
      const siglas=new Set(filas.map(f=>f.sigla)),pdfsDe=f=>pdfs.filter(p=>p.sigla&&p.sigla===f.sigla);
      filas.forEach(f=>{f.grupo=grupoProgramaAdmin(f,pdfsDe(f));});
      // Sin búsqueda, solo los PDFs de ramos fuera de la lista (sin sigla o con
      // otra). Con búsqueda, los de otros ramos no vienen al caso.
      const sueltos=filtros.elements.buscar.value.trim()?[]:pdfs.filter(p=>!p.sigla||!siglas.has(p.sigla));
      resultados.innerHTML=filas.length||sueltos.length?programasAgrupadosHTML(filas,pdfsDe,sueltos):'No encontramos ese ramo en esta universidad y período.';
      const filasDOM=[...resultados.querySelectorAll('.pautas-banco-fila')];
      // Un solo resultado se abre solo: es la ficha que se buscó.
      if(filasDOM.length===1){filasDOM[0].open=true;filasDOM[0].closest('.programas-subgrupo')?.setAttribute('open','');}
      resultados.querySelectorAll('[data-programa-descargar]').forEach(b=>b.addEventListener('click',()=>{const p=pdfs.find(x=>x.id===b.dataset.programaDescargar);if(p)void descargarPdfProgramaAdmin(p);}));
      resultados.querySelectorAll('[data-programa-ver]').forEach(b=>b.addEventListener('click',()=>{
        const p=pdfs.find(x=>x.id===b.dataset.programaVer),salida=resultados.querySelector(`[data-programa-resultado="${b.dataset.programaVer}"]`);
        if(!p?.lectura?.propuesta||!salida||typeof htmlSugerenciaProgramaPdf!=='function')return;
        const abierta=!!salida.innerHTML;salida.innerHTML=abierta?'':htmlSugerenciaProgramaPdf(p.lectura.propuesta);b.textContent=abierta?'Ver lectura':'Ocultar lectura';
      }));
      const cargarProfes=async(profes,sigla)=>{
        profes.textContent='Consultando cada profe…';
        let r;try{r=await supabaseClient.rpc('pautas_sugeridas',{p_tenant:tenant,p_periodo:periodo,p_ramo_key:sigla});}catch{r={error:true};}
        if(!profes.isConnected)return;
        if(r.error)pintarFalloCarga(profes,'los profes',()=>cargarProfes(profes,sigla));
        else profes.innerHTML=profesProgramaAdminHTML(r.data);
      };
      const cargarDetalle=async detalle=>{
        if(!detalle.open||detalle.dataset.discrepanciasCargadas)return;
        const f=filas[Number(detalle.dataset.fila)],destino=detalle.querySelector('[data-pauta-discrepancias]');detalle.dataset.discrepanciasCargadas='1';
        const profes=detalle.querySelector('[data-programa-profes]');
        if(profes)void cargarProfes(profes,f.sigla);
        try{
          const {data,error}=await supabaseClient.rpc('admin_discrepancias_pauta',{p_tenant:tenant,p_sigla:f.sigla,p_periodo:periodo});
          if(error)throw error;
          destino.innerHTML=(data||[]).length?(data||[]).map(d=>`<p><strong>${d.personas} ${d.personas===1?'persona':'personas'}</strong> · GradeHub ${esc(d.calculada)} / portal ${esc(d.oficial)} · ${d.pauta_origen==='oficial'?'Programa oficial':'Ponderaciones editadas'}<br><small>Huella: ${esc(d.huella)}</small></p>`).join('')+'<p>Una diferencia requiere revisar las ponderaciones y si se ingresaron todas las notas; por sí sola no demuestra un error del motor.</p>':'Sin diferencias registradas.';
        }catch(error){destino.textContent='No pudimos consultar. Revisa que discrepancias_nota.sql esté aplicado e intenta de nuevo.';delete detalle.dataset.discrepanciasCargadas;}
      };
      filasDOM.forEach(detalle=>{detalle.addEventListener('toggle',()=>cargarDetalle(detalle));if(detalle.open)void cargarDetalle(detalle);});
      resultados.querySelectorAll('[data-pauta-form]').forEach(form=>form.addEventListener('submit',async e=>{
        e.preventDefault();const fila=filas[Number(form.dataset.pautaForm)],aviso=form.querySelector('[data-pauta-aviso]'),boton=botonEnvioDe(form);boton.disabled=true;
        try{
          let ruta=null,hash=null;const archivo=form.elements.documento.files[0];
          if(archivo){
            if(archivo.type!=='application/pdf'||archivo.size>10485760)throw Error('Elige un PDF de hasta 10 MB.');
            const bytes=await archivo.arrayBuffer();
            if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('Ese archivo no parece un PDF.');
            hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
            ruta=[tenant,fila.sigla,periodo,crypto.randomUUID()+'.pdf'].join('/');
            const subida=await supabaseClient.storage.from('pautas-programas').upload(ruta,archivo,{contentType:'application/pdf',upsert:false});if(subida.error)throw subida.error;
          }
          const guardado=await supabaseClient.rpc('admin_guardar_pauta_banco',{p_tenant:tenant,p_sigla:fila.sigla,p_periodo:periodo,p_estado:form.elements.estado.value,p_nota:form.elements.nota.value,p_documento_path:ruta,p_sha256:hash});
          if(guardado.error)throw guardado.error;
          fila.estado=form.elements.estado.value;fila.nota_interna=form.elements.nota.value;
          const detalle=form.closest('.pautas-banco-fila');if(fila.grupo==='oficial')detalle.querySelector(':scope > summary > .programas-chip').textContent=pautaBancoEstado(fila.estado);
          if(ruta){
            fila.documento_path=ruta;fila.documento_sha256=hash;
            if(!detalle.querySelector('[data-pauta-documento]')){
              const abrir=document.createElement('button');abrir.type='button';abrir.textContent='Abrir programa';abrir.dataset.pautaDocumento=form.dataset.pautaForm;
              abrir.addEventListener('click',()=>abrirDocumentoPautaBanco(fila));form.prepend(abrir);
            }
          }
          aviso.textContent='Revisión guardada';
        }catch(error){aviso.textContent=mensajeErrorAdmin(error,'No pudimos guardar. Intenta de nuevo.');}finally{boton.disabled=false;}
      }));
      resultados.querySelectorAll('[data-pauta-documento]').forEach(b=>b.addEventListener('click',async()=>{
        const f=filas[Number(b.dataset.pautaDocumento)];
        await abrirDocumentoPautaBanco(f);
      }));
    }catch(error){resultados.textContent=sqlClasesDesactualizado(error)?'Aplica pautas_banco.sql para consultar el banco.':'No pudimos cargar los programas. Revisa tu sesión con segundo factor e intenta de nuevo.';}
  }
  filtros.addEventListener('submit',e=>{
    e.preventDefault();
    if(!/^\d{4}-[12v]$/.test(filtros.elements.periodo.value.trim())){mostrarErrorCampo('pautas-banco-periodo','pautas-banco-periodo-error','Escribe el período como 2026-1, 2026-2 o 2026-v (verano).');return;}
    limpiarErrorCampo('pautas-banco-periodo','pautas-banco-periodo-error');cargar();
  });await cargar();
}
