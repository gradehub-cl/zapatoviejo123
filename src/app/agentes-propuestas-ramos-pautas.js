// ─── RAMOS PROPUESTOS POR UN AGENTE ─────────────────────────────────────────
//
// Aparece en Inicio y no en Ajustes: quien pegó su horario en el chat vuelve a
// la app a ver sus ramos, no a buscar una bandeja. Se pinta solo si hay algo
// pendiente, y no se aplica nada hasta que la persona lo acepta.
function pintarRamosPropuestos(){
  const el=document.getElementById('ramos-propuestos');
  if(!el)return;
  if(typeof agenteInicioActivo==='function'&&agenteInicioActivo()){el.style.display='none';el.innerHTML='';renderAgenteInicio();return;}
  const propuesta=propuestasRamosAgente[0];
  const nuevos=propuesta?propuesta.ramos.filter(r=>!ramoPropuestoYaEsta(r)):[];
  if(!propuesta||!nuevos.length){el.style.display='none';el.innerHTML='';return;}
  el.className='weight-setup-nudge';
  el.style.width='auto';el.style.margin='12px 20px';
  el.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div><b>Tu agente te propone ${nuevos.length} ${nuevos.length===1?'ramo':'ramos'}.</b><br>Todavía no están agregados. Míralos y decide tú.<div style="margin-top:8px;"><button type="button" class="rep-link" style="width:auto;padding:7px 12px;margin:0;" data-accion="abrirRamosPropuestos">Ver los ramos</button></div></div>`;
  el.style.display='flex';
}
// Cada ramo con su casilla: aceptar la lista entera y aceptar tres de seis son
// el mismo camino. Lo que no se puede es editar el nombre acá — para eso está
// Editar ramo, con la pantalla que ya existe.
function abrirRamosPropuestos(){
  const propuesta=propuestasRamosAgente[0];
  if(!propuesta){showToast('No tienes ramos pendientes');return;}
  const nuevos=propuesta.ramos.filter(r=>!ramoPropuestoYaEsta(r));
  if(!nuevos.length){showToast('Ya tienes todos esos ramos');return;}
  const filas=nuevos.map((r,i)=>{
    const detalle=[r.sigla?esc(r.sigla):'',r.seccion?`Sección ${r.seccion}`:''].filter(Boolean).join(' · ');
    return `<label class="agent-ramo-row">
      <input type="checkbox" class="agent-ramo-check" data-i="${i}" checked/>
      <span><b>${esc(r.nombre)}</b>${detalle?`<small>${detalle}</small>`:''}</span>
    </label>`;
  }).join('');
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Ramos por agregar</div>
    <p class="modal-desc">Tu agente los leyó de ${esc(propuesta.fuente)}. <b>No están agregados.</b> Desmarca los que no lleves este semestre.</p>
    <div class="agent-ramo-list">${filas}</div>
    <p class="agent-proposal-help">A los que tengan programa en el catálogo se les cargan sus ponderaciones al agregarlos. Ninguno llega con notas.</p>
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="confirmarDescartarRamosPropuestos">Descartar</button>
      <button type="button" class="btn-confirm" data-accion="aplicarRamosPropuestos">Agregar los marcados</button>
    </div>`;
  openModal();
}
function confirmarDescartarRamosPropuestos(){
  const propuesta=propuestasRamosAgente[0];
  if(!propuesta)return closeModal();
  showConfirm('¿Descartar los ramos propuestos?','No se agrega ninguno. Tu agente puede proponerlos de nuevo cuando quieras.',()=>descartarRamosPropuestos(propuesta.id),{label:'Descartar',danger:true,focusCancel:true});
}
async function descartarRamosPropuestos(id){
  try{
    const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'descartada'});if(error)throw error;
    propuestasRamosAgente=propuestasRamosAgente.filter(p=>p.id!==id);
    closeModal();pintarRamosPropuestos();showToast('Propuesta descartada');
  }catch{showToast('No se pudo descartar. Intenta de nuevo.',true);}
}
// Se agregan con el mismo camino que un ramo del catálogo, para que lleguen con
// su pauta oficial, sus créditos y su origen. La sección viaja aparte porque el
// catálogo no la conoce: la sabe el horario.
// Mientras se espera al servidor la hoja sigue abierta y sus casillas apuntan a
// la lista de antes: un segundo toque agregaría un ramo desmarcado.
let _aplicandoRamosPropuestos=false;
async function aplicarRamosPropuestos(){
  if(_aplicandoRamosPropuestos)return;
  const propuesta=propuestasRamosAgente[0];
  if(!propuesta)return closeModal();
  const nuevos=propuesta.ramos.filter(r=>!ramoPropuestoYaEsta(r));
  const marcados=[...document.querySelectorAll('.agent-ramo-check')]
    .filter(c=>c.checked).map(c=>nuevos[Number(c.dataset.i)]).filter(Boolean);
  if(!marcados.length){showToast('No marcaste ningún ramo',true);return;}
  let puestos=0;
  marcados.forEach(r=>{
    if(ramoPropuestoYaEsta(r))return;
    const creado=crearRamoDesdeCatalogo(r.nombre,r.sigla);
    if(!creado)return;
    if(r.seccion)creado.seccion=r.seccion;
    puestos++;
  });
  save();
  // La propuesta se marca resuelta en el servidor DESPUÉS de guardar los ramos:
  // si la red se cae, la persona ve sus ramos y la propuesta sigue pendiente,
  // que es el lado bueno del error. Al revés perdería las dos cosas.
  _aplicandoRamosPropuestos=true;
  try{await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:propuesta.id,p_accion:'aplicada'});}catch{}finally{_aplicandoRamosPropuestos=false;}
  propuestasRamosAgente=propuestasRamosAgente.filter(p=>p.id!==propuesta.id);
  track('ramos_agente_aplicados',{cantidad:puestos});
  closeModal();pintarRamosPropuestos();renderHome();
  showToast(puestos===1?'Ramo agregado':`${puestos} ramos agregados`);
}
async function cargarPropuestasPautaAgente(opts){
  opts=opts||{};
  if(!currentUser||!supabaseClient)return [];
  const usuarioId=currentUser.id;
  // Los avisos del agente se leen a la par: llegan en el mismo momento en que
  // la persona vuelve de hablar con él. Solo en la app.
  if(typeof cargarAvisosAgente==='function')cargarAvisosAgente().catch(()=>{});
  propuestasPautaCargando=true;
  try{
    const {data,error}=await supabaseClient.rpc('listar_propuestas_pauta_agente');
    if(error)throw error;
    if(!currentUser||currentUser.id!==usuarioId)return [];
    // `tipo` nace con default 'pauta' en la base, así que una propuesta vieja
    // sin la columna se sigue leyendo como lo que es.
    const filas=(Array.isArray(data)?data:[]).filter(f=>{
      if(!f||!propuestaYaAplicada(f.id))return true;
      avisarPropuestaAplicada(f.id);
      return false;
    });
    // Un plan de horario que guardó el agente (src/hojas/planes-agente.js).
    const planes=filas.filter(f=>f&&f.tipo==='plan');
    if(planes.length)cargarBundleDiferido('hojas.js').then(ok=>{if(ok&&currentUser&&currentUser.id===usuarioId)guardarPlanesAgente(planes);});
    // Un programa con reglas se revisa en la misma tarjeta que las
    // ponderaciones: es lo mismo, más las reglas que lo acompañan.
    propuestasPautaAgente=[
      ...filas.filter(f=>(f&&f.tipo||'pauta')==='pauta').map(propuestaPautaLimpia),
      ...filas.filter(f=>f&&f.tipo==='programa').map(propuestaProgramaLimpia),
    ].filter(Boolean);
    propuestasAjustesAgente=filas.filter(f=>f&&f.tipo==='ajustes').map(propuestaAjustesLimpia).filter(Boolean);
    propuestasNotasAgente=filas.filter(f=>f&&f.tipo==='notas').map(propuestaNotasLimpia).filter(Boolean);
    propuestasFechasAgente=filas.filter(f=>f&&f.tipo==='fechas').map(propuestaFechasLimpia).filter(Boolean);
    propuestasRamosAgente=filas.filter(f=>f&&f.tipo==='ramos').map(propuestaRamosLimpia).filter(Boolean);
    // El horario se revisa solo en la app (agentes-inicio.js).
    if(typeof propuestaHorarioLimpia==='function')propuestasHorarioAgente={uid:usuarioId,filas:filas.filter(f=>f&&f.tipo==='horario').map(propuestaHorarioLimpia).filter(Boolean)};
    if(typeof propuestaDatosLimpia==='function')propuestasDatosAgente={uid:usuarioId,filas:filas.filter(f=>f&&f.tipo==='datos').map(propuestaDatosLimpia).filter(Boolean)};
    if(typeof propuestaMarcaLimpia==='function')propuestasMarcaAgente={uid:usuarioId,filas:filas.map(propuestaMarcaLimpia).filter(Boolean)};
    if(typeof propuestaClaseLimpia==='function')propuestasClaseAgente={uid:usuarioId,filas:filas.map(propuestaClaseLimpia).filter(Boolean)};
    if(typeof propuestaSemestresLimpia==='function')propuestasSemestresAgente={uid:usuarioId,filas:filas.map(propuestaSemestresLimpia).filter(Boolean)};
    pintarRamosPropuestos();
    renderPropuestasPautaHome();
    if(opts.mostrar&&propuestasPautaAgente.length)abrirPropuestasPautaAgente();
    else if(opts.mostrar&&opts.avisar)showToast('No tienes ponderaciones pendientes');
    return propuestasPautaAgente;
  }catch(e){
    // La bandeja es una mejora, no una razón para impedir que alguien entre a
    // sus notas. La tabla se aplica manualmente y mientras no exista la app
    // sigue funcionando exactamente como antes.
    if(opts.avisar)showToast('No pudimos cargar las ponderaciones pendientes. Intenta de nuevo.',true);
    return [];
  }finally{propuestasPautaCargando=false;}
}
function filasPropuestaPauta(propuesta){
  return propuesta.evaluaciones.map(e=>`<li><b>${esc(e.nombre)}</b><span>${pesoTexto(e.peso)}%${e.casillas?` · ${e.casillas} nota${e.casillas!==1?'s':''}`:''}</span></li>`).join('');
}
// Las reglas de un programa, dichas en palabras, debajo de los pesos. Las que
// el motor no calcula se muestran aparte para que no se lean como calculadas.
function reglasPropuestaPautaHTML(propuesta){
  if(!propuesta.programa)return '';
  const {calculadas,noCalculadas}=textosReglasPrograma(propuesta);
  return `${calculadas.length?`<p class="agent-proposal-help"><b>Reglas que se calcularán</b></p><ul class="agent-proposal-rules">${calculadas.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
    ${noCalculadas.length?`<p class="agent-proposal-help"><b>Reglas que GradeHub no calcula</b> (se guardan como nota del ramo)</p><ul class="agent-proposal-rules">${noCalculadas.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`;
}
function abrirPropuestasPautaAgente(){
  if(!propuestasPautaAgente.length){showToast('No tienes ponderaciones pendientes');return;}
  const tarjetas=propuestasPautaAgente.map(p=>{
    const ramo=ramoDePropuestaPauta(p);
    const sinRamo=!ramo;
    return `<article class="agent-proposal-card">
      <div class="agent-proposal-heading"><div><b>${esc(ramo?ramo.nombre:p.ramo)}</b><span>Propuesta recibida ${esc(fechaAgente(p.createdAt,'recientemente'))}</span></div><span class="agent-proposal-total">100%</span></div>
      <p class="agent-proposal-source"><b>Fuente:</b> ${esc(p.fuente)}</p>
      <ul class="agent-proposal-list">${filasPropuestaPauta(p)}</ul>
      ${reglasPropuestaPautaHTML(p)}
      ${sinRamo?`<p class="agent-proposal-warning">Este ramo ya no está en tu semestre. Puedes descartar la propuesta.</p>`:`<p class="agent-proposal-help">Revisa que calce con tu programa. Aplicarla conserva las notas que ya hayas puesto con el mismo nombre${p.programa?' y reemplaza las reglas que el ramo tenía por estas':''}.</p>`}
      <div class="modal-btns agent-proposal-actions">
        <button type="button" class="btn-cancel" data-accion="confirmarDescartarPropuestaPauta" data-args="${argsAccion(String(p.id))}">Descartar</button>
        ${sinRamo?'':`<button type="button" class="btn-confirm" data-accion="confirmarAplicarPropuestaPauta" data-args="${argsAccion(String(p.id))}">${p.programa?'Aplicar programa':'Aplicar ponderaciones'}</button>`}
      </div>
    </article>`;
  }).join('');
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Ponderaciones por revisar</div>
    <p class="modal-desc">Tu agente propuso estas evaluaciones desde un programa. <b>No se han aplicado.</b> Revísalas antes de decidir.</p>
    <div class="agent-proposals">${tarjetas}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Lo reviso después</button></div>`;
  openModal();
}
function propuestaConReglaQueCambia(r,propuesta){
  const nombres=new Set(propuesta.evaluaciones.map(e=>normName(e.nombre)));
  const porId=new Map((r.categorias||[]).map(c=>[c.id,c]));
  const ids=[];
  (r.gates||[]).forEach(g=>{if(g.catId)ids.push(g.catId);(g.catIds||[]).forEach(id=>ids.push(id));});
  return ids.some(id=>{const cat=porId.get(id);return cat&&!nombres.has(normName(cat.nombre));});
}
function confirmarAplicarPropuestaPauta(id){
  const propuesta=propuestasPautaAgente.find(p=>p.id===id);
  const ramo=ramoDePropuestaPauta(propuesta);
  if(!propuesta||!ramo){showToast('Esta propuesta ya no está disponible',true);return;}
  // Un programa trae sus propias reglas y reemplaza las anteriores, así que
  // no hay una regla vieja que perder: la persona ve las nuevas en la tarjeta.
  if(propuesta.programa){
    showConfirm(`¿Aplicar el programa de ${ramo.nombre}?`,'Cambiarán las evaluaciones, sus porcentajes y las reglas del ramo por las de la propuesta. Las notas que ya ingresaste se conservan cuando coinciden por nombre.',()=>aplicarPropuestaPauta(id),{label:'Aplicar programa',danger:false,focusCancel:true});
    return;
  }
  if(propuestaConReglaQueCambia(ramo,propuesta)){
    showToast('Esta propuesta cambia una evaluación con una regla de aprobación. Revísala manualmente para no perder esa regla.',true);return;
  }
  showConfirm(`¿Aplicar las ponderaciones de ${ramo.nombre}?`,'Cambiarán los nombres y porcentajes de las evaluaciones. Las notas que ya ingresaste se conservan cuando coinciden por nombre.',()=>aplicarPropuestaPauta(id),{label:'Aplicar ponderaciones',danger:false,focusCancel:true});
}
// Una propuesta aceptada se guarda en el ramo y recién después se marca en el
// servidor. Su id queda en la misma copia que las notas (`propuestasAplicadas`,
// viaja con la sincronización): si el aviso al servidor no llega, la propuesta
// no se vuelve a ofrecer en ningún dispositivo y el aviso se repite al cargar.
const PROPUESTAS_APLICADAS_MAX=60;
function propuestaYaAplicada(id){return Array.isArray(S.propuestasAplicadas)&&S.propuestasAplicadas.includes(id);}
function guardarPropuestaAplicada(id){
  S.propuestasAplicadas=[...(Array.isArray(S.propuestasAplicadas)?S.propuestasAplicadas:[]).filter(x=>x!==id),id].slice(-PROPUESTAS_APLICADAS_MAX);
  save();
  avisarPropuestaAplicada(id);
}
function avisarPropuestaAplicada(id){
  try{Promise.resolve(supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'aplicada'})).catch(()=>{});}catch(e){}
}
async function resolverPropuestaPauta(id,accion){
  const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:accion});
  if(error)throw error;
  propuestasPautaAgente=propuestasPautaAgente.filter(p=>p.id!==id);
  renderPropuestasPautaHome();
}
async function aportarPropuestaAlCatalogo(r,origen='automatico'){
  const estructura=estructuraParaConsenso(estructuraDe(r));
  const estado=estadoReporte(estructuraDe(r));
  if(!estructura.length||!estado.lista)return false;
  try{
    const {error,conSeccion}=await rpcReporteCatalogo(r,{
      p_tenant:S.tenant,p_carrera:(r.origen&&r.origen.carrera)||S.carrera,
      p_ramo:r.nombre,p_ramo_norm:ramoNormReporte(r),p_ramo_sigla:siglaReporteUC(r),
      p_estructura:estructura,p_huella:huellaEstructura(estructura),p_nota:null,
    },{origen});
    if(!error&&conSeccion)r.seccionAportada=seccionReporte(r);
    return !error;
  }catch(e){return false;}
}
async function aplicarPropuestaPauta(id){
  const propuesta=propuestasPautaAgente.find(p=>p.id===id);
  let ramo=ramoDePropuestaPauta(propuesta);
  if(!propuesta||!ramo||!currentUser||!supabaseClient)return;
  const ramoId=ramo.id,cuenta=currentUser.id;
  try{
    propuestasPautaAgente=propuestasPautaAgente.filter(p=>p.id!==id);
    renderPropuestasPautaHome();
    _suspenderAportePautas=true;
    clearTimeout(_aportePautasTimer);
    const nuevas=propuesta.evaluaciones.map(e=>{
      const anterior=(ramo.categorias||[]).find(c=>normName(c.nombre)===normName(e.nombre));
      const cat={id:anterior?anterior.id:uid(),nombre:e.nombre,peso:e.peso,ponderaNotas:false,directNota:true,notas:[]};
      if(e.casillas)cat.slots=e.casillas;
      return cat;
    });
    fusionarPauta(ramo,nuevas);
    // Sin reglas, el agente leyó ponderaciones: no inventamos ni reemplazamos
    // compuertas, aportes o recuperativos. Con reglas (programa), se escriben
    // las suyas como si la persona las hubiera puesto en el editor.
    if(propuesta.programa)aplicarReglasPrograma(ramo,propuesta);
    ramo.pautaHuella=null;
    delete ramo.consensoRespaldos;
    guardarPropuestaAplicada(id);track('pauta_agente_confirmada',{evaluaciones:propuesta.evaluaciones.length,programa:!!propuesta.programa});
    if(_aportePautasEnCurso)await _aportePautasEnCurso;
    const reportada=await aportarPropuestaAlCatalogo(ramo);
    // Mientras se esperaba la red, la sincronización pudo reemplazar S entera:
    // el ramo de antes ya no es el que se guarda.
    if(!currentUser||currentUser.id!==cuenta)return;
    ramo=(S.ramos||[]).find(r=>r.id===ramoId);
    if(!ramo){closeModal();return;}
    if(reportada){
      ramo.consensoAportado=huellaEstructura(estructuraParaConsenso(estructuraDe(ramo)));
      save();
    }
    closeModal();
    if(currentRamoId===ramo.id)renderRamo();else renderHome();
    const que=propuesta.programa?'Programa aplicado':'Ponderaciones aplicadas';
    showToast(reportada?`${que} · también lo sumamos al consenso`:`${que} · no pudimos sumarlo al consenso ahora`);
    ofrecerUbicarNotas(ramo);
  }catch(e){showToast('No pudimos aplicar estas ponderaciones. Intenta de nuevo.',true);}
  finally{_suspenderAportePautas=false;}
}
function confirmarDescartarPropuestaPauta(id){
  const propuesta=propuestasPautaAgente.find(p=>p.id===id);if(!propuesta)return;
  showConfirm('¿Descartar estas ponderaciones?','Se elimina esta propuesta pendiente. No cambia tus ramos ni tus notas.',async()=>{
    try{
      await resolverPropuestaPauta(id,'descartada');
      if(propuestasPautaAgente.length)abrirPropuestasPautaAgente();else{closeModal();showToast('Propuesta descartada');}
    }catch(e){showToast('No pudimos descartar esta propuesta. Intenta de nuevo.',true);}
  },{label:'Descartar',danger:true,focusCancel:true});
}
