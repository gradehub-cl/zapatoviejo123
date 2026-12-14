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
function pautaBancoEstado(estado){return ({confirmada:'Confirmada',en_disputa:'En disputa',sin_pauta:'Sin programa'})[estado]||'Sin programa';}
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
function filaPautaBancoHTML(f,i){
  const {validan,distintas}=variantesBancoSeparadas(f);
  f={...f,estado:estadoBancoSugerido(f,distintas)};
  return `<details class="pautas-banco-fila"><summary><span><strong>${esc(f.sigla)}</strong> ${esc(f.nombre)}</span><span>${pautaBancoEstado(f.estado)}</span></summary>
    <div class="pautas-banco-detalle"><section><h3>Programa del catálogo</h3><p>${esc(f.periodo_catalogo||'Período no declarado')}</p>
    ${f.pauta?pautaBancoEstructuraHTML(f.pauta):'<p>Sin programa en el catálogo.</p>'}
    <p>${esc(f.fuente||'Fuente documental no registrada')}</p>${f.documento_path?`<button type="button" data-pauta-documento="${i}">Abrir programa</button>`:''}
    ${(f.faltantes||[]).length?`<ul>${f.faltantes.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</section>
    <section><h3>Reportes · ${esc(f.periodo)}</h3>${validanBancoHTML(validan,f.sinCambios)}${validan.length&&distintas.length?'<h4 class="pautas-banco-subtitulo">Distintas al programa</h4>':''}${distintas.length?distintas.map(v=>`<article><h4>${v.personas} ${v.personas===1?'persona':'personas'} · ${ORIGEN_REPORTE_BANCO[v.origen]||'Automático'} · ${v.seccion?'Sección '+esc(v.seccion):'Sin sección'}</h4>${pautaBancoEstructuraHTML(v.estructura)}${(v.comentarios||[]).map(n=>`<p>${esc(n)}</p>`).join('')}</article>`).join(''):validan.length?'<p>Nadie reportó ponderaciones distintas.</p>':'<p>Sin reportes en este período.</p>'}</section>
    <section><h3>Diferencias con el portal</h3><div data-pauta-discrepancias="${i}">Abre la ficha para consultar.</div></section>
    <form data-pauta-form="${i}"><h3>Revisión interna</h3><label>Estado<select name="estado">${['confirmada','en_disputa','sin_pauta'].map(v=>`<option value="${v}"${v===f.estado?' selected':''}>${pautaBancoEstado(v)}</option>`).join('')}</select></label>
    <label>Nota del equipo<textarea name="nota" maxlength="4000" rows="3">${esc(f.nota_interna||'')}</textarea></label>
    <label>Programa PDF<input name="documento" type="file" accept="application/pdf,.pdf"></label><p>Hasta 10 MB · privado, sin publicar cambios al catálogo.</p>
    <button type="submit" class="accion-principal">Guardar revisión</button><p role="status" data-pauta-aviso></p></form></div></details>`;
}
async function renderAdminPautas(caja){
  if(!caja||caja.dataset.pautasLista)return;
  caja.dataset.pautasLista='1';
  caja.innerHTML=`<h2>Programas</h2><form class="pautas-banco-filtros"><label>Universidad<select name="tenant">${Object.keys(TENANTS).map(t=>`<option value="${t}">${esc(TENANTS[t].label||TENANTS[t].name)}</option>`).join('')}</select></label><label>Período<input name="periodo" type="text" pattern="[0-9]{4}-[12v]" value="${esc(semester())}" maxlength="6" required></label><label>Buscar<input name="buscar" type="search" placeholder="Sigla o nombre" maxlength="160"></label><button type="submit">Buscar</button></form><div data-pautas-resultados role="status"></div>`;
  const filtros=caja.querySelector('form'),resultados=caja.querySelector('[data-pautas-resultados]');
  let peticion=0;
  async function cargar(){
    const esta=++peticion,tenant=filtros.elements.tenant.value,periodo=filtros.elements.periodo.value;
    resultados.textContent='Cargando programas…';
    try{
      const {data,error}=await supabaseClient.rpc('admin_pautas_banco',{p_tenant:tenant,p_periodo:periodo,p_busqueda:filtros.elements.buscar.value.trim()});
      if(esta!==peticion||caja.isConnected===false)return;
      if(error)throw error;
      const filas=Array.isArray(data)?data:[];
      // Opcional: sin el SQL aplicado, el banco se ve igual que antes.
      try{
        const usos=await supabaseClient.rpc('admin_programas_sin_cambios',{p_tenant:tenant});
        if(esta!==peticion)return;
        const porClave=new Map((usos.error?[]:usos.data||[]).map(u=>[u.clave,u]));
        filas.forEach(f=>{f.sinCambios=porClave.get(f.sigla)||null;});
      }catch(e){}
      resultados.innerHTML=filas.length?filas.map(filaPautaBancoHTML).join(''):'No encontramos programas para esa búsqueda.';
      resultados.querySelectorAll('.pautas-banco-fila').forEach((detalle,i)=>detalle.addEventListener('toggle',async()=>{
        if(!detalle.open||detalle.dataset.discrepanciasCargadas)return;
        const f=filas[i],destino=detalle.querySelector('[data-pauta-discrepancias]');detalle.dataset.discrepanciasCargadas='1';
        try{
          const {data,error}=await supabaseClient.rpc('admin_discrepancias_pauta',{p_tenant:tenant,p_sigla:f.sigla,p_periodo:periodo});
          if(error)throw error;
          destino.innerHTML=(data||[]).length?(data||[]).map(d=>`<p><strong>${d.personas} ${d.personas===1?'persona':'personas'}</strong> · GradeHub ${esc(d.calculada)} / portal ${esc(d.oficial)} · Pauta ${d.pauta_origen==='oficial'?'oficial':'editada'}<br><small>Huella: ${esc(d.huella)}</small></p>`).join('')+'<p>Una diferencia requiere revisar la pauta y si se ingresaron todas las notas; por sí sola no demuestra un error del motor.</p>':'Sin diferencias registradas.';
        }catch(error){destino.textContent='No pudimos consultar. Revisa que discrepancias_nota.sql esté aplicado e intenta de nuevo.';delete detalle.dataset.discrepanciasCargadas;}
      }));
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
          const detalle=form.closest('.pautas-banco-fila');detalle.querySelector('summary > span:last-child').textContent=pautaBancoEstado(fila.estado);
          if(ruta){
            fila.documento_path=ruta;fila.documento_sha256=hash;
            if(!detalle.querySelector('[data-pauta-documento]')){
              const abrir=document.createElement('button');abrir.type='button';abrir.textContent='Abrir programa';abrir.dataset.pautaDocumento=form.dataset.pautaForm;
              abrir.addEventListener('click',()=>abrirDocumentoPautaBanco(fila));form.prepend(abrir);
            }
          }
          aviso.textContent='Revisión guardada';
        }catch(error){aviso.textContent=error.message||'No pudimos guardar. Intenta de nuevo.';}finally{boton.disabled=false;}
      }));
      resultados.querySelectorAll('[data-pauta-documento]').forEach(b=>b.addEventListener('click',async()=>{
        const f=filas[Number(b.dataset.pautaDocumento)];
        await abrirDocumentoPautaBanco(f);
      }));
    }catch(error){resultados.textContent=sqlClasesDesactualizado(error)?'Aplica pautas_banco.sql para consultar el banco.':'No pudimos cargar las pautas. Revisa tu sesión con segundo factor e intenta de nuevo.';}
  }
  filtros.addEventListener('submit',e=>{e.preventDefault();cargar();});await cargar();
}
