// ─── DE TU AGENTE, EN INICIO (#1444) ─────────────────────────────────────────
//
// Un solo bloque, en el lugar donde estaba la tarjeta «Hoy» (#1404), con los
// avisos que dejó el agente (`dejar_aviso` del MCP) y todo lo que propuso y
// sigue esperando revisión: ramos, ponderaciones, notas, fechas, décimas y
// faltas. Antes las propuestas vivían en dos cajas distintas y las de notas o
// fechas solo se veían si uno abría el ramo justo.
//
// Solo en la app (enAppNativa): hasta el lanzamiento, lo nuevo va a la app. En
// la web siguen las dos cajas de siempre, sin cambios.
//
// Sin nada pendiente el bloque no existe: una cuenta sin agente ve Inicio
// exactamente igual que antes.
//
// Los avisos se guardan con la cuenta que los pidió. Si cambia la sesión antes
// de que la respuesta llegue, o después, no se pintan: los avisos de una cuenta
// no pueden asomarse en el Inicio de otra.
let avisosAgente={uid:null,filas:[]};
// Horarios propuestos (proponer_horario). Con la cuenta, como los avisos.
let propuestasHorarioAgente={uid:null,filas:[]};
// Sección, créditos o nota final propuestos (proponer_datos_ramo).
let propuestasDatosAgente={uid:null,filas:[]};

function agenteInicioActivo(){
  return typeof enAppNativa==='function'&&enAppNativa();
}

function avisoAgenteLimpio(valor){
  if(!valor||typeof valor!=='object')return null;
  const id=String(valor.id||''),texto=String(valor.texto||'').replace(/\s+/g,' ').trim();
  const vence=String(valor.vence||'').slice(0,10);
  if(!/^[0-9a-f-]{36}$/i.test(id)||!texto||!/^\d{4}-\d{2}-\d{2}$/.test(vence))return null;
  return {
    id,texto:texto.slice(0,180),vence,
    ramo:String(valor.ramo||'').trim().slice(0,160),
    ramoKey:String(valor.ramo_key||'').trim(),
    agente:String(valor.agente||'').trim().slice(0,60),
  };
}

async function cargarAvisosAgente(){
  if(!agenteInicioActivo()||!currentUser||!supabaseClient)return [];
  const uid=currentUser.id;
  try{
    const {data,error}=await supabaseClient.rpc('listar_avisos_inicio');
    if(error)throw error;
    if(!currentUser||currentUser.id!==uid)return [];
    avisosAgente={uid,filas:(Array.isArray(data)?data:[]).map(avisoAgenteLimpio).filter(Boolean).slice(0,8)};
  }catch(e){
    // Igual que la bandeja de propuestas: un extra que nunca impide entrar. Si
    // la tabla todavía no existe, el bloque muestra solo las propuestas.
    if(!currentUser||currentUser.id!==uid)return [];
    avisosAgente={uid,filas:[]};
  }
  renderAgenteInicio();
  return avisosAgente.filas;
}

function avisosAgenteVigentes(){
  if(!currentUser||avisosAgente.uid!==currentUser.id)return [];
  const hoy=fechaHorarioChile(new Date());
  return avisosAgente.filas.filter(a=>a.vence>=hoy);
}

// «Hasta hoy», «Hasta mañana», «Hasta el jue 11». La fecha es del día en
// Chile, la misma que usa la base para vencerlo.
function venceAvisoTexto(iso){
  const dias=Math.round(diasHasta(iso));
  if(dias<=0)return 'Hasta hoy';
  if(dias===1)return 'Hasta mañana';
  const d=new Date(iso+'T12:00:00Z');
  const dia=['dom','lun','mar','mié','jue','vie','sáb'][d.getUTCDay()];
  return `Hasta el ${dia} ${d.getUTCDate()}`;
}

function ramoDeAvisoAgente(a){
  if(!a.ramo&&!a.ramoKey)return null;
  return (S.ramos||[]).find(r=>a.ramoKey&&r.origen&&r.origen.ramoKey===a.ramoKey)
    ||(S.ramos||[]).find(r=>normName(r.nombre)===normName(a.ramo))||null;
}

// Una fila por cosa que revisar, con su destino: la hoja de ramos, la de
// ponderaciones o la ficha del ramo, donde ya se aceptan notas, fechas y
// ajustes con todo a la vista.
function pendientesAgenteInicio(){
  const filas=[];
  const ramos=typeof propuestasRamosAgente!=='undefined'&&propuestasRamosAgente[0]
    ?propuestasRamosAgente[0].ramos.filter(r=>!ramoPropuestoYaEsta(r)):[];
  if(ramos.length)filas.push({
    titulo:ramos.length===1?'1 ramo para agregar':`${ramos.length} ramos para agregar`,
    detalle:'De tu horario',accion:'abrirRamosPropuestos()',
  });
  for(const p of propuestasHorarioVigentes()){
    const r=ramoDePropuestaPauta(p);
    if(r)filas.push({titulo:r.nombre,detalle:'Horario de clases',accion:`abrirPropuestaHorario('${esc(p.id)}')`});
  }
  for(const p of propuestasDatosVigentes()){
    const r=ramoDePropuestaPauta(p);
    if(r)filas.push({titulo:r.nombre,detalle:textoCamposDatos(p),accion:`abrirPropuestaDatos('${esc(p.id)}')`});
  }
  for(const p of (typeof propuestasPautaAgente!=='undefined'?propuestasPautaAgente:[])){
    const r=ramoDePropuestaPauta(p);
    filas.push({titulo:(r&&r.nombre)||p.ramo,detalle:p.tipo==='programa'?'Programa con reglas':'Ponderaciones',accion:'abrirPropuestasPautaAgente()'});
  }
  for(const r of S.ramos||[]){
    const partes=[];
    const notas=typeof propuestasNotasDeRamo==='function'?propuestasNotasDeRamo(r).reduce((s,p)=>s+p.notas.length,0):0;
    const fechas=typeof propuestasFechasDeRamo==='function'?propuestasFechasDeRamo(r).reduce((s,p)=>s+((p.fechas||[]).length||1),0):0;
    const ajustes=typeof propuestaAjustesDelRamo==='function'?propuestaAjustesDelRamo(r):null;
    if(notas)partes.push(notas===1?'1 nota':`${notas} notas`);
    if(fechas)partes.push(fechas===1?'1 fecha':`${fechas} fechas`);
    if(ajustes)partes.push(ajustes.decimas.length&&ajustes.faltas!==null?'Décimas y faltas':ajustes.decimas.length?'Décimas':'Faltas');
    if(partes.length)filas.push({titulo:r.nombre,detalle:partes.join(' · '),accion:`openRamo('${esc(r.id)}')`});
  }
  return filas;
}

const ICONO_AGENTE_AVISO='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
const ICONO_AGENTE_REVISAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8l3 3v13H5V4z"/><path d="M9 12l2 2 4-4"/></svg>';
const ICONO_AGENTE_CERRAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function renderAgenteInicio(){
  const caja=document.getElementById('home-agente');
  if(!caja)return;
  if(!agenteInicioActivo()){caja.hidden=true;caja.innerHTML='';return;}
  const avisos=avisosAgenteVigentes();
  const pendientes=pendientesAgenteInicio();
  const total=avisos.length+pendientes.length;
  if(!total){caja.hidden=true;caja.innerHTML='';return;}
  caja.hidden=false;
  caja.innerHTML=`
    <div class="home-agente-hd">
      <h2 class="section-hd-title" id="home-agente-titulo">De tu agente</h2>
      <span class="ag-count" aria-label="${total} ${total===1?'pendiente':'pendientes'}">${total}</span>
    </div>
    ${avisos.length?`<ul class="home-agente-lista" aria-label="Avisos">${avisos.map(a=>{
      const r=ramoDeAvisoAgente(a);
      const meta=[r?r.nombre:a.ramo,a.agente,venceAvisoTexto(a.vence)].filter(Boolean).join(' · ');
      return `<li class="home-agente-aviso">
        <span class="home-agente-ic">${ICONO_AGENTE_AVISO}</span>
        <div class="home-agente-txt">
          <p>${esc(a.texto)}</p>
          <span class="home-agente-meta">${esc(meta)}</span>
          ${r?`<button type="button" class="home-agente-link" onclick="openRamo('${esc(r.id)}')">Ver ramo</button>`:''}
        </div>
        <button type="button" class="home-agente-cerrar" onclick="descartarAvisoAgente('${esc(a.id)}')" aria-label="Descartar aviso: ${esc(a.texto)}">${ICONO_AGENTE_CERRAR}</button>
      </li>`;}).join('')}</ul>`:''}
    ${pendientes.length?`<ul class="home-agente-lista" aria-label="Por revisar">${pendientes.map(p=>`<li>
      <button type="button" class="home-agente-revisar" onclick="${p.accion}">
        <span class="home-agente-ic">${ICONO_AGENTE_REVISAR}</span>
        <span class="home-agente-txt"><strong>${esc(p.titulo)}</strong><span class="home-agente-meta">${esc(p.detalle)}</span></span>
        <span class="home-agente-cta">Revisar<span class="chevron-r" aria-hidden="true">›</span></span>
      </button>
    </li>`).join('')}</ul>`:''}`;
}

// Descartar se ve al tiro y se guarda después. Si la base falla, el aviso
// vuelve: mejor que reaparezca a que la persona crea que lo sacó y no.
async function descartarAvisoAgente(id){
  if(!currentUser||avisosAgente.uid!==currentUser.id)return;
  const uid=currentUser.id,antes=avisosAgente.filas;
  avisosAgente={uid,filas:antes.filter(a=>a.id!==id)};
  renderAgenteInicio();
  try{
    const {error}=await supabaseClient.rpc('descartar_aviso_agente',{p_id:id});
    if(error)throw error;
  }catch(e){
    if(currentUser&&currentUser.id===uid){
      avisosAgente={uid,filas:antes};
      renderAgenteInicio();
      showToast('No pudimos descartar el aviso. Intenta de nuevo.',true);
    }
  }
}

// ─── HORARIO PROPUESTO ───────────────────────────────────────────────────────
// Se revisa en dos pasos: una hoja que dice qué llega y qué reemplaza, y el
// mismo editor de horario de la ficha, ya lleno, donde la persona corrige lo
// que el agente leyó mal antes de guardar. Nada se escribe hasta Guardar.
function propuestaHorarioLimpia(valor){
  if(!valor||typeof valor!=='object')return null;
  const id=String(valor.id||''),ramo=String(valor.ramo||'').trim(),ramoKey=String(valor.ramo_key||'').trim(),fuente=String(valor.fuente||'').trim();
  if(!/^[0-9a-f-]{36}$/i.test(id)||!ramo||!ramoKey||!fuente||!Array.isArray(valor.evaluaciones))return null;
  const bloques=copiarHorario(valor.evaluaciones.slice(0,14));
  if(!bloques.length)return null;
  return {id,ramo,ramoKey,fuente:fuente.slice(0,500),bloques};
}
function propuestasHorarioVigentes(){
  if(!currentUser||propuestasHorarioAgente.uid!==currentUser.id)return [];
  return propuestasHorarioAgente.filas;
}
function propuestaHorarioPorId(id){return propuestasHorarioVigentes().find(p=>p.id===id)||null;}
function quitarPropuestaHorario(id){
  propuestasHorarioAgente={uid:propuestasHorarioAgente.uid,filas:propuestasHorarioAgente.filas.filter(p=>p.id!==id)};
}
// Lo que se conserva al reemplazar: la marca «no voy» de un bloque que sigue
// igual (mismos días y horas). Así aceptar el horario de la U no le devuelve
// las ayudantías que ya había apagado.
function bloquesHorarioPropuestos(ramo,propuesta){
  const actuales=copiarHorario(ramo&&ramo.horario);
  const clave=b=>b.dias.join('')+'|'+b.inicio+'|'+b.fin;
  const apagados=new Set(actuales.filter(b=>b.noVoy).map(clave));
  return copiarHorario(propuesta.bloques.map(b=>apagados.has(clave(b))?{...b,noVoy:true}:b));
}
function textoBloqueHorario(b){
  return `${diasBloqueHorario(b)} · ${b.inicio}–${b.fin}`;
}
function abrirPropuestaHorario(id){
  const p=propuestaHorarioPorId(id),ramo=p&&ramoDePropuestaPauta(p);
  if(!p||!ramo){showToast('Esa propuesta ya no está disponible');renderAgenteInicio();return;}
  const actuales=copiarHorario(ramo.horario);
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title">Horario de ${esc(ramo.nombre)}</h2>
    <p class="modal-desc">Tu agente lo leyó de ${esc(p.fuente)}. <b>Todavía no está guardado.</b></p>
    <ul class="agente-horario-lista">${p.bloques.map(b=>`<li><b>${esc(textoBloqueHorario(b))}</b>${b.tipo||b.sala?`<span>${esc([b.tipo,b.sala].filter(Boolean).join(' · '))}</span>`:''}</li>`).join('')}</ul>
    ${actuales.length?`<p class="agent-proposal-help">Reemplaza ${actuales.length===1?'el bloque':'los '+actuales.length+' bloques'} que tienes ahora. Las clases que marcaste «no voy» siguen así si no cambian de hora.</p>`:''}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" onclick="confirmarDescartarPropuestaHorario('${esc(p.id)}')">Descartar</button>
      <button type="button" class="btn-confirm" onclick="revisarPropuestaHorario('${esc(p.id)}')">Revisar y guardar</button>
    </div>`;
  openModal();
}
function revisarPropuestaHorario(id){
  const p=propuestaHorarioPorId(id),ramo=p&&ramoDePropuestaPauta(p);
  if(!p||!ramo)return closeModal();
  const ramoId=ramo.id,inicial=JSON.stringify(ramo.horario),cuenta=currentUser&&currentUser.id;
  abrirEditorHorario({titulo:`Horario de ${ramo.nombre}`,bloques:bloquesHorarioPropuestos(ramo,p),textoGuardar:'Guardar horario',
    alCancelar:()=>abrirPropuestaHorario(id),
    alGuardar:bloques=>{
      const actual=(S.ramos||[]).find(r=>r.id===ramoId);
      if(!actual||!currentUser||currentUser.id!==cuenta||JSON.stringify(actual.horario)!==inicial)
        return 'El ramo o su horario cambió. Cierra y vuelve a abrir para revisarlo.';
      actual.horario=bloques;save();
      quitarPropuestaHorario(id);
      // Igual que los ramos propuestos: primero se guarda, después se marca.
      // Si la red falla, la persona tiene su horario y la propuesta reaparece.
      Promise.resolve(supabaseClient&&supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'aplicada'})).catch(()=>{});
      if(typeof track==='function')track('horario_agente_aplicado',{bloques:bloques.length});
      closeModal();renderHome();showToast('Horario guardado');
    }});
}
function confirmarDescartarPropuestaHorario(id){
  showConfirm('¿Descartar el horario propuesto?','Tu horario queda como está. Tu agente puede proponerlo de nuevo.',()=>descartarPropuestaHorario(id),{label:'Descartar',danger:true,focusCancel:true});
}
async function descartarPropuestaHorario(id){
  try{
    const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'descartada'});
    if(error)throw error;
    quitarPropuestaHorario(id);closeModal();renderAgenteInicio();showToast('Propuesta descartada');
  }catch(e){showToast('No se pudo descartar. Intenta de nuevo.',true);}
}

// ─── SECCIÓN, CRÉDITOS O NOTA FINAL PROPUESTOS ───────────────────────────────
// Una hoja con el antes y el después de cada dato. Se aplica con las mismas
// reglas de «Editar ramo»: la sección vuelve a pedir las fechas de esa sección
// y la nota final solo entra si está en la escala de la universidad.
const CAMPOS_DATOS_RAMO=[['seccion','Sección'],['creditos','Créditos'],['notaFinal','Nota final oficial']];
function propuestaDatosLimpia(valor){
  if(!valor||typeof valor!=='object')return null;
  const id=String(valor.id||''),ramo=String(valor.ramo||'').trim(),ramoKey=String(valor.ramo_key||'').trim(),fuente=String(valor.fuente||'').trim();
  const d=valor.evaluaciones;
  if(!/^[0-9a-f-]{36}$/i.test(id)||!ramo||!ramoKey||!fuente||!d||typeof d!=='object')return null;
  const datos={};
  if(Number.isInteger(d.seccion)&&d.seccion>=1&&d.seccion<=999)datos.seccion=d.seccion;
  if(Number.isInteger(d.creditos)&&d.creditos>=1&&d.creditos<=60)datos.creditos=d.creditos;
  if(typeof d.notaFinal==='number'&&Number.isFinite(d.notaFinal))datos.notaFinal=d.notaFinal;
  if(!Object.keys(datos).length)return null;
  return {id,ramo,ramoKey,fuente:fuente.slice(0,500),datos};
}
function propuestasDatosVigentes(){
  if(!currentUser||propuestasDatosAgente.uid!==currentUser.id)return [];
  return propuestasDatosAgente.filas;
}
function textoCamposDatos(p){
  const n=CAMPOS_DATOS_RAMO.filter(([k])=>k in p.datos).map(([k,t])=>k==='notaFinal'?'nota final':t.toLowerCase());
  const t=n.length>1?n.slice(0,-1).join(', ')+' y '+n[n.length-1]:n[0];
  return t.charAt(0).toUpperCase()+t.slice(1);
}
function valorDatoRamo(k,v){
  if(v===null||v===undefined||v==='')return 'Sin dato';
  return k==='notaFinal'?nf(v):String(v);
}
function abrirPropuestaDatos(id){
  const p=propuestasDatosVigentes().find(x=>x.id===id),r=p&&ramoDePropuestaPauta(p);
  if(!p||!r){showToast('Esa propuesta ya no está disponible');renderAgenteInicio();return;}
  const actual={seccion:r.seccion,creditos:r.creditos,notaFinal:r.notaOficial};
  const fuera='notaFinal' in p.datos&&!notaPortalValida(p.datos.notaFinal);
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title">${esc(r.nombre)}</h2>
    <p class="modal-desc">Tu agente lo sacó de ${esc(p.fuente)}. <b>Todavía no está guardado.</b></p>
    <dl class="agente-datos-lista">${CAMPOS_DATOS_RAMO.filter(([k])=>k in p.datos).map(([k,t])=>`<div>
      <dt>${esc(t)}</dt>
      <dd><span${actual[k]==null||actual[k]===''?'':' class="agente-datos-antes"'}>${esc(valorDatoRamo(k,actual[k]))}</span><span aria-hidden="true">→</span><span class="sr-only">pasa a</span><b>${esc(valorDatoRamo(k,p.datos[k]))}</b></dd>
    </div>`).join('')}</dl>
    ${'notaFinal' in p.datos&&!fuera?'<p class="agent-proposal-help">La nota final oficial manda sobre la calculada en tu promedio.</p>':''}
    ${fuera?`<p class="agent-proposal-warning">La nota final está fuera de la escala de tu universidad; no se va a guardar.</p>`:''}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" onclick="descartarPropuestaDatos('${esc(p.id)}')">Descartar</button>
      <button type="button" class="btn-confirm" onclick="aplicarPropuestaDatos('${esc(p.id)}')">Guardar cambios</button>
    </div>`;
  openModal();
}
function quitarPropuestaDatos(id){
  propuestasDatosAgente={uid:propuestasDatosAgente.uid,filas:propuestasDatosAgente.filas.filter(p=>p.id!==id)};
}
function aplicarPropuestaDatos(id){
  const p=propuestasDatosVigentes().find(x=>x.id===id),r=p&&ramoDePropuestaPauta(p);
  if(!p||!r)return closeModal();
  const d=p.datos;
  const cambioSeccion='seccion' in d&&r.seccion!==d.seccion;
  if('seccion' in d)r.seccion=d.seccion;
  if('creditos' in d)r.creditos=d.creditos;
  if('notaFinal' in d&&notaPortalValida(d.notaFinal))r.notaOficial=d.notaFinal;
  if(cambioSeccion&&typeof completarFechasOficiales==='function')completarFechasOficiales(r,{tenant:S.tenant,carrera:S.carrera,soloFechas:false});
  save();
  quitarPropuestaDatos(id);
  Promise.resolve(supabaseClient&&supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'aplicada'})).catch(()=>{});
  if(typeof track==='function')track('datos_ramo_agente_aplicados',{campos:Object.keys(d).length});
  closeModal();renderHome();showToast('Ramo actualizado');
}
async function descartarPropuestaDatos(id){
  try{
    const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'descartada'});
    if(error)throw error;
    quitarPropuestaDatos(id);closeModal();renderAgenteInicio();showToast('Propuesta descartada');
  }catch(e){showToast('No se pudo descartar. Intenta de nuevo.',true);}
}
