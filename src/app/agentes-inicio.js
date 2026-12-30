// ─── DE TU AGENTE, EN INICIO (#1444) ─────────────────────────────────────────
//
// Un solo bloque, en el lugar donde estaba la tarjeta «Hoy» (#1404), con los
// avisos que dejó el agente (`dejar_aviso` del MCP) y todo lo que propuso y
// sigue esperando revisión: ramos, ponderaciones, notas, fechas, décimas y
// faltas. Antes las propuestas vivían en dos cajas distintas y las de notas o
// fechas solo se veían si uno abría el ramo justo.
//
// En la web y en la app por igual (decisión de Martín, 2026-12-22): las dos
// cajas viejas de propuestas ya no se pintan en ningún lado. `agenteInicioActivo`
// sigue existiendo porque esas cajas la consultan antes de pintarse.
//
// Sin nada pendiente el bloque no existe: una cuenta sin agente ve Inicio
// exactamente igual que antes.
//
// Los avisos se guardan con la cuenta que los pidió. Si cambia la sesión antes
// de que la respuesta llegue, o después, no se pintan: los avisos de una cuenta
// no pueden asomarse en el Inicio de otra.
let avisosAgente={uid:null,filas:[]};
// Ids que la persona descartó en esta sesión. La fila sigue en `filas` y solo no
// se muestra: si la base falla, sale de acá y el aviso vuelve a su lugar, sin
// tocar a los demás. Una carga que venía en camino tampoco lo revive.
const avisosDescartados=new Set();
// Horarios propuestos (proponer_horario). Con la cuenta, como los avisos.
let propuestasHorarioAgente={uid:null,filas:[]};
// Sección, créditos o nota final propuestos (proponer_datos_ramo).
let propuestasDatosAgente={uid:null,filas:[]};

function agenteInicioActivo(){
  return true;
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
  llegarSinSalto(document.getElementById('home-agente'),renderAgenteInicio);
  return avisosAgente.filas;
}

function avisosAgenteVigentes(){
  if(!currentUser||avisosAgente.uid!==currentUser.id)return [];
  const hoy=fechaHorarioChile(new Date());
  return avisosAgente.filas.filter(a=>a.vence>=hoy&&!avisosDescartados.has(a.id));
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
    detalle:'De tu horario',accion:['abrirRamosPropuestos'],
  });
  for(const p of propuestasHorarioVigentes()){
    const r=ramoDePropuestaPauta(p);
    if(r)filas.push({titulo:r.nombre,detalle:'Horario de clases',accion:['abrirPropuestaHorario',String(p.id)]});
  }
  for(const p of propuestasDatosVigentes()){
    const r=ramoDePropuestaPauta(p);
    if(r)filas.push({titulo:r.nombre,detalle:textoCamposDatos(p),accion:['abrirPropuestaDatos',String(p.id)]});
  }
  filas.push(...marcasPendientesInicio(),...clasesPendientesInicio(),...semestresPendientesInicio());
  for(const p of (typeof propuestasPautaAgente!=='undefined'?propuestasPautaAgente:[])){
    const r=ramoDePropuestaPauta(p);
    filas.push({titulo:(r&&r.nombre)||p.ramo,detalle:p.tipo==='programa'?'Programa con reglas':'Ponderaciones',accion:['abrirPropuestasPautaAgente']});
  }
  for(const r of S.ramos||[]){
    const partes=[];
    const notas=typeof propuestasNotasDeRamo==='function'?propuestasNotasDeRamo(r).reduce((s,p)=>s+p.notas.length,0):0;
    const fechas=typeof propuestasFechasDeRamo==='function'?propuestasFechasDeRamo(r).reduce((s,p)=>s+((p.fechas||[]).length||1),0):0;
    const ajustes=typeof propuestaAjustesDelRamo==='function'?propuestaAjustesDelRamo(r):null;
    if(notas)partes.push(notas===1?'1 nota':`${notas} notas`);
    if(fechas)partes.push(fechas===1?'1 fecha':`${fechas} fechas`);
    if(ajustes)partes.push(ajustes.decimas.length&&ajustes.faltas!==null?'Décimas y faltas':ajustes.decimas.length?'Décimas':'Faltas');
    if(partes.length)filas.push({titulo:r.nombre,detalle:partes.join(' · '),accion:['openRamo',String(r.id)]});
  }
  return filas;
}

const ICONO_AGENTE_AVISO='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
const ICONO_AGENTE_REVISAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8l3 3v13H5V4z"/><path d="M9 12l2 2 4-4"/></svg>';
const ICONO_AGENTE_CERRAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function renderAgenteInicio(){
  const caja=document.getElementById('home-agente');
  if(!caja)return;
  // Todo lo del agente es de una cuenta: sin sesión no hay nada que mostrar.
  if(!agenteInicioActivo()||typeof currentUser==='undefined'||!currentUser){caja.hidden=true;caja.innerHTML='';return;}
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
          ${r?`<button type="button" class="home-agente-link" data-accion="openRamo" data-args="${argsAccion(String(r.id))}">Ver ramo</button>`:''}
        </div>
        <button type="button" class="home-agente-cerrar" data-accion="descartarAvisoAgente" data-args="${argsAccion(String(a.id))}" aria-label="Descartar aviso: ${esc(a.texto)}">${ICONO_AGENTE_CERRAR}</button>
      </li>`;}).join('')}</ul>`:''}
    ${pendientes.length?`<ul class="home-agente-lista" aria-label="Por revisar">${pendientes.map(p=>`<li>
      <button type="button" class="home-agente-revisar" data-accion="${esc(p.accion[0])}" data-args="${argsAccion(...p.accion.slice(1))}">
        <span class="home-agente-ic">${ICONO_AGENTE_REVISAR}</span>
        <span class="home-agente-txt"><strong>${esc(p.titulo)}</strong><span class="home-agente-meta">${esc(p.detalle)}</span></span>
        <span class="home-agente-cta">Revisar<span class="chevron-r" aria-hidden="true">›</span></span>
      </button>
    </li>`).join('')}</ul>`:''}`;
}

// Descartar rehace el bloque y se lleva el botón que tenía el foco. Pasa a la ✕
// que quedó en su lugar (la siguiente o, si era la última, la anterior); sin
// avisos, a lo primero por revisar o a «Agregar ramo», que viene justo después.
function enfocarTrasDescartar(i){
  const caja=document.getElementById('home-agente');
  const cerrar=[...caja.querySelectorAll('.home-agente-cerrar')];
  const destino=cerrar[Math.min(i,cerrar.length-1)]||caja.querySelector('.home-agente-revisar')
    ||[...document.querySelectorAll('#screen-home [data-accion="openAddRamoModal"]')].find(b=>b.getClientRects().length);
  if(destino)destino.focus();
}

// Descartar se ve al tiro y se guarda después. Si la base falla, el aviso
// vuelve: mejor que reaparezca a que la persona crea que lo sacó y no.
async function descartarAvisoAgente(id){
  if(!currentUser||avisosAgente.uid!==currentUser.id||avisosDescartados.has(id))return;
  const uid=currentUser.id,caja=document.getElementById('home-agente');
  // -1 si el foco no estaba en la ✕ de este aviso: entonces no se mueve.
  const i=[...caja.querySelectorAll('.home-agente-cerrar')].findIndex(b=>b===document.activeElement&&JSON.parse(b.dataset.args)[0]===id);
  avisosDescartados.add(id);
  renderAgenteInicio();
  if(i>=0)enfocarTrasDescartar(i);
  try{
    const {error}=await supabaseClient.rpc('descartar_aviso_agente',{p_id:id});
    if(error)throw error;
  }catch(e){
    avisosDescartados.delete(id);
    if(currentUser&&currentUser.id===uid){
      // El foco no va al aviso que vuelve: se queda en el mismo control del
      // bloque donde estaba, que este repintado reemplaza por uno igual.
      const foco=caja.contains(document.activeElement)?document.activeElement.dataset:null;
      renderAgenteInicio();
      if(foco)[...caja.querySelectorAll('button')].find(b=>b.dataset.accion===foco.accion&&b.dataset.args===foco.args)?.focus();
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
      <button type="button" class="btn-cancel" data-accion="confirmarDescartarPropuestaHorario" data-args="${argsAccion(String(p.id))}">Descartar</button>
      <button type="button" class="btn-confirm" data-accion="revisarPropuestaHorario" data-args="${argsAccion(String(p.id))}">Revisar y guardar</button>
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
    <p class="modal-desc">Tu agente lo sacó ${esc(deFuenteAgente(p.fuente))}. <b>Todavía no está guardado.</b></p>
    <dl class="agente-datos-lista">${CAMPOS_DATOS_RAMO.filter(([k])=>k in p.datos).map(([k,t])=>`<div>
      <dt>${esc(t)}</dt>
      <dd><span${actual[k]==null||actual[k]===''?'':' class="agente-datos-antes"'}>${esc(valorDatoRamo(k,actual[k]))}</span><span aria-hidden="true">→</span><span class="sr-only">pasa a</span><b>${esc(valorDatoRamo(k,p.datos[k]))}</b></dd>
    </div>`).join('')}</dl>
    ${'notaFinal' in p.datos&&!fuera?'<p class="agent-proposal-help">La nota final oficial manda sobre la calculada en tu promedio.</p>':''}
    ${fuera?`<p class="agent-proposal-warning">La nota final está fuera de la escala de tu universidad; no se va a guardar.</p>`:''}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="descartarPropuestaDatos" data-args="${argsAccion(String(p.id))}">Descartar</button>
      <button type="button" class="btn-confirm" data-accion="aplicarPropuestaDatos" data-args="${argsAccion(String(p.id))}">Guardar cambios</button>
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

// ─── AUSENCIA JUSTIFICADA O RECORRECCIÓN PROPUESTAS ──────────────────────────
// Marcas sobre una evaluación. La hoja dice lo que va a pasar con las reglas de
// la app (a dónde va el porcentaje, hasta cuándo se puede pedir) y se aplica con
// las mismas funciones de la ficha. Si la persona ya lo hizo por su cuenta, la
// propuesta se da por aplicada sin preguntar.
let propuestasMarcaAgente={uid:null,filas:[]};
function propuestaMarcaLimpia(valor){
  if(!valor||typeof valor!=='object'||!['ausencia','recorreccion'].includes(valor.tipo))return null;
  const id=String(valor.id||''),ramo=String(valor.ramo||'').trim(),ramoKey=String(valor.ramo_key||'').trim(),fuente=String(valor.fuente||'').trim();
  const m=valor.evaluaciones;
  if(!/^[0-9a-f-]{36}$/i.test(id)||!ramo||!ramoKey||!fuente||!m||typeof m!=='object')return null;
  const evaluacion=typeof m.evaluacion==='string'?m.evaluacion.trim().slice(0,120):'';
  if(!evaluacion)return null;
  const casilla=Number.isInteger(m.casilla)&&m.casilla>=1&&m.casilla<=100?m.casilla:null;
  const hasta=valor.tipo==='recorreccion'&&typeof m.hasta==='string'&&FECHA_RE.test(m.hasta)?m.hasta:null;
  return {id,tipo:valor.tipo,ramo,ramoKey,fuente:fuente.slice(0,500),evaluacion,casilla,hasta};
}
function propuestasMarcaVigentes(){
  if(!currentUser||propuestasMarcaAgente.uid!==currentUser.id)return [];
  return propuestasMarcaAgente.filas;
}
function quitarPropuestaMarca(id){
  propuestasMarcaAgente={uid:propuestasMarcaAgente.uid,filas:propuestasMarcaAgente.filas.filter(p=>p.id!==id)};
}
// Ramo, evaluación, casilla (0-based solo si la evaluación tiene varias) y nota.
function destinoMarca(p){
  const r=ramoDePropuestaPauta(p);
  const cat=r&&(r.categorias||[]).find(c=>normName(c.nombre)===normName(p.evaluacion));
  if(!r||!cat)return {r,cat:null,slot:undefined,nota:null};
  const varias=Number(cat.slots)>1;
  const slot=varias&&p.casilla?p.casilla-1:undefined;
  const conValor=(cat.notas||[]).filter(n=>n&&Number.isFinite(n.valor));
  const buscado=p.casilla?p.casilla-1:null;
  const nota=buscado===null?conValor[0]||null:conValor.find(n=>(Number.isInteger(n.slot)?n.slot:0)===buscado)||null;
  return {r,cat,slot,nota};
}
function nombreMarca(r,cat,slot){
  return Number.isInteger(slot)&&typeof etiquetaCasilla==='function'?etiquetaCasilla(r,cat,slot):cat.nombre;
}
// true si ya está hecho en la app (la persona lo marcó a mano).
function marcaYaHecha(p){
  const {r,cat,slot,nota}=destinoMarca(p);
  if(!r||!cat)return false;
  if(p.tipo==='recorreccion')return !!nota&&nota.recorreccionPendiente===true;
  const a=typeof ausenciaDeEvaluacion==='function'?ausenciaDeEvaluacion(r,cat,slot):null;
  return !!a&&a.declarada;
}
function resolverMarca(id,accion){
  quitarPropuestaMarca(id);
  return Promise.resolve(supabaseClient&&supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:accion})).catch(()=>{});
}
// Las que ya están hechas se cierran solas; el resto va a la lista de Inicio.
function marcasPendientesInicio(){
  const out=[];
  for(const p of propuestasMarcaVigentes().slice()){
    if(marcaYaHecha(p)){resolverMarca(p.id,'aplicada');continue;}
    const {r,cat,slot}=destinoMarca(p);
    if(!r)continue;
    const que=cat?nombreMarca(r,cat,slot):p.evaluacion;
    out.push({titulo:r.nombre,detalle:p.tipo==='ausencia'?`Ausencia justificada · ${que}`:`Recorrección · ${que}`,accion:['abrirPropuestaMarca',String(p.id)]});
  }
  return out;
}
function abrirPropuestaMarca(id){
  const p=propuestasMarcaVigentes().find(x=>x.id===id);
  const d=p&&destinoMarca(p);
  if(!p||!d.r){showToast('Esa propuesta ya no está disponible');renderAgenteInicio();return;}
  const {r,cat,slot,nota}=d;
  const titulo=p.tipo==='ausencia'?'Ausencia justificada':'Recorrección';
  const que=cat?nombreMarca(r,cat,slot):p.evaluacion;
  let cuerpo='',boton='';
  if(!cat){
    cuerpo=`<p class="agent-proposal-warning">«${esc(p.evaluacion)}» ya no está en tus ponderaciones.</p>`;
  }else if(p.tipo==='ausencia'){
    const a=typeof ausenciaDeEvaluacion==='function'?ausenciaDeEvaluacion(r,cat,slot):null;
    if(!a)cuerpo=`<p class="agent-proposal-warning">${evaluacionSinNota(cat)?'Tu programa no dice qué pasa si faltas a esta evaluación, así que no se puede marcar.':'Esta evaluación ya tiene nota: una ausencia no aplica.'}</p>`;
    else if(a.oficial){
      cuerpo=`<p class="agente-marca-efecto">${esc(a.texto)}</p>`;
      boton=`<button type="button" class="btn-confirm" data-accion="aplicarPropuestaMarca" data-args="${argsAccion(String(p.id))}">Marcar justificada</button>`;
    }else{
      cuerpo='<p class="agente-marca-efecto">Tu programa no trae la regla. Elige tú a dónde va el porcentaje, como dice tu curso.</p>';
      boton=`<button type="button" class="btn-confirm" data-accion="aplicarPropuestaMarca" data-args="${argsAccion(String(p.id))}">Elegir regla</button>`;
    }
  }else if(!nota){
    cuerpo='<p class="agent-proposal-warning">Esta evaluación no tiene nota en GradeHub, así que no hay qué recorregir.</p>';
  }else{
    const plazo=typeof plazoRecorreccion==='function'?plazoRecorreccion({...nota,recorreccionPendiente:true,...(p.hasta?{recorreccionHasta:p.hasta}:{})},cat,S.tenant):{fecha:null};
    cuerpo=`<dl class="agente-datos-lista"><div><dt>Nota</dt><dd><b>${esc(textoCalificacionNota(nota))}</b></dd></div>
      <div><dt>Plazo</dt><dd>${esc(plazo.fecha?textoPlazoRecorreccion(plazo):'Sin plazo calculable')}</dd></div></dl>
      <p class="agent-proposal-help">Queda como «Falta mandar» en la ficha. La nota no cambia.</p>`;
    boton=`<button type="button" class="btn-confirm" data-accion="aplicarPropuestaMarca" data-args="${argsAccion(String(p.id))}">Marcar pendiente</button>`;
  }
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title">${esc(titulo)}</h2>
    <p class="modal-desc"><b>${esc(r.nombre)} · ${esc(que)}</b>. Tu agente lo sacó ${esc(deFuenteAgente(p.fuente))}. Todavía no está guardado.</p>
    ${cuerpo}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="descartarPropuestaMarca" data-args="${argsAccion(String(p.id))}">Descartar</button>
      ${boton||`<button type="button" class="btn-confirm" data-accion="closeModal">Cerrar</button>`}
    </div>`;
  openModal();
}
function aplicarPropuestaMarca(id){
  const p=propuestasMarcaVigentes().find(x=>x.id===id);
  const d=p&&destinoMarca(p);
  if(!p||!d.r||!d.cat)return closeModal();
  const {r,cat,slot,nota}=d;
  if(p.tipo==='recorreccion'){
    if(!nota)return closeModal();
    nota.recorreccionPendiente=true;
    if(p.hasta)nota.recorreccionHasta=p.hasta;
    save();resolverMarca(id,'aplicada');
    if(typeof track==='function')track('recorreccion_agente_aplicada');
    closeModal();renderHome();showToast('Recorrección pendiente anotada');
    return;
  }
  const a=typeof ausenciaDeEvaluacion==='function'?ausenciaDeEvaluacion(r,cat,slot):null;
  if(!a)return closeModal();
  closeModal();
  openRamo(r.id);
  if(!a.oficial){
    // La persona arma la regla en la hoja de siempre; la propuesta se cierra
    // sola cuando la ausencia quede declarada.
    openAusenciaJustificadaModal(cat.id);
    return;
  }
  declararAusenciaJustificada(cat.id,slot);
  if(marcaYaHecha(p)){
    resolverMarca(id,'aplicada');
    if(typeof track==='function')track('ausencia_agente_aplicada');
    showToast('Ausencia justificada marcada');
  }
}
async function descartarPropuestaMarca(id){
  try{
    const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'descartada'});
    if(error)throw error;
    quitarPropuestaMarca(id);closeModal();renderAgenteInicio();showToast('Propuesta descartada');
  }catch(e){showToast('No se pudo descartar. Intenta de nuevo.',true);}
}

// ─── CAMBIO DE UNA CLASE UN DÍA ──────────────────────────────────────────────
// Se suspendió, cambió de sala o de hora solo ese día. Se guarda con
// `cambiarDiaHorario`, lo mismo que «Cambiar solo este día» en Horario.
let propuestasClaseAgente={uid:null,filas:[]};
function propuestaClaseLimpia(valor){
  if(!valor||typeof valor!=='object'||valor.tipo!=='clase')return null;
  const id=String(valor.id||''),ramo=String(valor.ramo||'').trim(),ramoKey=String(valor.ramo_key||'').trim(),fuente=String(valor.fuente||'').trim();
  const c=valor.evaluaciones;
  if(!/^[0-9a-f-]{36}$/i.test(id)||!ramo||!ramoKey||!fuente||!c||typeof c!=='object')return null;
  if(!fechaHorarioValida(c.fecha)||!horaHorarioValida(c.inicio))return null;
  const hora=horaHorarioValida(c.nuevoInicio)&&horaHorarioValida(c.nuevoFin)&&c.nuevoFin>c.nuevoInicio;
  const sala=typeof c.sala==='string'&&c.sala.trim()?c.sala.trim().slice(0,100):null;
  const suspendida=c.suspendida===true;
  if(suspendida===!!(sala||hora)||(!suspendida&&!sala&&!hora))return null;
  return {id,ramo,ramoKey,fuente:fuente.slice(0,500),fecha:c.fecha,inicio:c.inicio,suspendida,sala,
    ...(hora?{nuevoInicio:c.nuevoInicio,nuevoFin:c.nuevoFin}:{})};
}
function propuestasClaseVigentes(){
  if(!currentUser||propuestasClaseAgente.uid!==currentUser.id)return [];
  return propuestasClaseAgente.filas;
}
function quitarPropuestaClase(id){
  propuestasClaseAgente={uid:propuestasClaseAgente.uid,filas:propuestasClaseAgente.filas.filter(p=>p.id!==id)};
}
function resolverPropuestaClase(id,accion){
  quitarPropuestaClase(id);
  return Promise.resolve(supabaseClient&&supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:accion})).catch(()=>{});
}
function bloqueDePropuestaClase(p){
  const r=ramoDePropuestaPauta(p);
  const b=r&&copiarHorario(r.horario).find(x=>x.dias.includes(diaDeFechaHorario(p.fecha))&&x.inicio===p.inicio);
  return {r,b:b||null};
}
// Una propuesta altera solo los campos que trae para esa ocurrencia.
function cambioDePropuestaClase(p,b){
  if(p.suspendida)return {noVoy:true};
  const actual=b.cambios?.[p.fecha];
  return {
    inicio:p.nuevoInicio??actual?.inicio??b.inicio,
    fin:p.nuevoFin??actual?.fin??b.fin,
    sala:p.sala??actual?.sala??b.sala,
    ...(actual?.fecha?{fecha:actual.fecha}:{}),
  };
}
function conflictoPropuestaClase(p,actual){
  if(p.suspendida&&actual?.fecha)return 'Ya moviste esa clase a otro día. Revisa su nueva fecha en Horario.';
  if(!p.suspendida&&actual?.noVoy)return 'Marcaste que no vas ese día. Para guardar el cambio, vuelve a activar la clase en Horario.';
  return '';
}
function claseYaCambiada(p){
  const {b}=bloqueDePropuestaClase(p);
  const actual=b?.cambios?.[p.fecha];
  if(!actual)return false;
  if(p.suspendida)return actual.noVoy===true;
  return !actual.noVoy
    &&(!p.nuevoInicio||(actual.inicio===p.nuevoInicio&&actual.fin===p.nuevoFin))
    &&(p.sala===null||(actual.sala??b.sala)===p.sala);
}
// «de el correo» → «del correo»: la fuente la escribe el agente.
function deFuenteAgente(f){
  const t=String(f||'').trim();
  return /^el\s/i.test(t)?'del '+t.slice(3):'de '+t;
}
function fechaClaseTexto(f){
  return typeof nombreFechaAgenda==='function'?nombreFechaAgenda(f).toLowerCase():fechaCorta(f);
}
function textoCambioClase(p){
  if(p.suspendida)return 'Suspendida';
  return [p.nuevoInicio?`${p.nuevoInicio}–${p.nuevoFin}`:'',p.sala?`sala ${p.sala}`:''].filter(Boolean).join(' · ');
}
function clasesPendientesInicio(){
  const out=[];
  for(const p of propuestasClaseVigentes().slice()){
    if(claseYaCambiada(p)){resolverPropuestaClase(p.id,'aplicada');continue;}
    const {r}=bloqueDePropuestaClase(p);
    if(!r)continue;
    out.push({titulo:r.nombre,detalle:`Clase del ${fechaClaseTexto(p.fecha)} · ${textoCambioClase(p)}`,accion:['abrirPropuestaClase',String(p.id)]});
  }
  return out;
}
function abrirPropuestaClase(id){
  const p=propuestasClaseVigentes().find(x=>x.id===id);
  const {r,b}=p?bloqueDePropuestaClase(p):{};
  if(!p||!r){showToast('Esa propuesta ya no está disponible');renderAgenteInicio();return;}
  const actual=b?.cambios?.[p.fecha];
  const conflicto=b?conflictoPropuestaClase(p,actual):`Esa clase ya no está en tu horario (${p.inicio}).`;
  let cuerpo,boton='';
  if(conflicto){
    cuerpo=`<p class="agent-proposal-warning">${esc(conflicto)}</p>`;
  }else{
    const horaActual=`${actual?.inicio??b.inicio}–${actual?.fin??b.fin}`;
    const salaActual=(actual?.sala??b.sala)||'Sin sala';
    const alcance=p.suspendida?'Queda apagada ese día: no sale en tu semana, el widget ni los avisos.'
      :actual?.fecha?`La clase sigue movida al ${fechaClaseTexto(actual.fecha)}.`:'Solo ese día.';
    const fila=(t,a,d)=>`<div><dt>${esc(t)}</dt><dd><span class="agente-datos-antes">${esc(a)}</span><span aria-hidden="true">→</span><span class="sr-only">pasa a</span><b>${esc(d)}</b></dd></div>`;
    const filas=p.suspendida?fila(b.tipo||'Clase',horaActual,'Suspendida')
      :(p.nuevoInicio?fila('Hora',horaActual,`${p.nuevoInicio}–${p.nuevoFin}`):'')+(p.sala!==null?fila('Sala',salaActual,p.sala):'');
    cuerpo=`<dl class="agente-datos-lista">${filas}</dl>
      <p class="agent-proposal-help">${esc(alcance)} Las demás semanas no cambian.</p>`;
    boton=`<button type="button" class="btn-confirm" data-accion="aplicarPropuestaClase" data-args="${argsAccion(String(p.id))}">Guardar cambio</button>`;
  }
  document.getElementById('modal-content').innerHTML=`
    <h2 class="modal-title">${esc(r.nombre)}</h2>
    <p class="modal-desc"><b>${esc(fechaClaseTexto(p.fecha).replace(/^./,c=>c.toUpperCase()))}</b>. Tu agente lo sacó ${esc(deFuenteAgente(p.fuente))}. Todavía no está guardado.</p>
    ${cuerpo}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="descartarPropuestaClase" data-args="${argsAccion(String(p.id))}">Descartar</button>
      ${boton||'<button type="button" class="btn-confirm" data-accion="closeModal">Cerrar</button>'}
    </div>`;
  openModal();
}
function aplicarPropuestaClase(id){
  const p=propuestasClaseVigentes().find(x=>x.id===id);
  const {r,b}=p?bloqueDePropuestaClase(p):{};
  if(!p||!r||!b)return closeModal();
  if(conflictoPropuestaClase(p,b.cambios?.[p.fecha]))return abrirPropuestaClase(id);
  if(!cambiarDiaHorario(r.id,b.id,p.fecha,cambioDePropuestaClase(p,b))){showToast('No se pudo guardar ese cambio',true);return;}
  resolverPropuestaClase(id,'aplicada');
  if(typeof track==='function')track('cambio_clase_agente_aplicado',{suspendida:p.suspendida});
  closeModal();renderHome();showToast('Cambio guardado solo para ese día');
}
async function descartarPropuestaClase(id){
  try{
    const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'descartada'});
    if(error)throw error;
    quitarPropuestaClase(id);closeModal();renderAgenteInicio();showToast('Propuesta descartada');
  }catch(e){showToast('No se pudo descartar. Intenta de nuevo.',true);}
}

// ─── SEMESTRES ANTERIORES ────────────────────────────────────────────────────
// Misma revisión y mismo guardado que «Cargar tus semestres anteriores»
// (avance-curricular.js): nada pisa un semestre que ya está ni el en curso.
let propuestasSemestresAgente={uid:null,filas:[]};
function propuestaSemestresLimpia(valor){
  if(!valor||typeof valor!=='object'||valor.tipo!=='semestres')return null;
  const id=String(valor.id||''),fuente=String(valor.fuente||'').trim();
  if(!/^[0-9a-f-]{36}$/i.test(id)||!fuente||!Array.isArray(valor.evaluaciones))return null;
  const filas=[];
  for(const s of valor.evaluaciones.slice(0,16)){
    if(!s||!Number.isInteger(s.anio)||!['1','2','v'].includes(s.periodo)||!Array.isArray(s.ramos))continue;
    const periodo=etiquetaSemestre(s.anio,s.periodo);
    for(const r of s.ramos.slice(0,15)){
      const nombre=typeof r?.nombre==='string'?r.nombre.trim().slice(0,160):'';
      if(!nombre||!notaPortalValida(r.nota))continue;
      filas.push({periodo,nombre,sigla:typeof r.sigla==='string'?r.sigla.slice(0,20):'',nota:r.nota,
        creditos:Number.isInteger(r.creditos)&&r.creditos>=0&&r.creditos<=60?r.creditos:null});
    }
  }
  return filas.length?{id,fuente:fuente.slice(0,500),filas}:null;
}
function propuestasSemestresVigentes(){
  if(!currentUser||propuestasSemestresAgente.uid!==currentUser.id)return [];
  return propuestasSemestresAgente.filas;
}
function quitarPropuestaSemestres(id){
  propuestasSemestresAgente={uid:propuestasSemestresAgente.uid,filas:propuestasSemestresAgente.filas.filter(p=>p.id!==id)};
}
function filasNuevasSemestres(p){
  const actual=semestreEnCursoAvance();
  return p.filas.filter(f=>!bloqueoAvance(f,S.historial,actual));
}
function semestresPendientesInicio(){
  const out=[];
  for(const p of propuestasSemestresVigentes().slice()){
    const nuevas=filasNuevasSemestres(p);
    // Ya los cargó por su cuenta: no queda nada que agregar. Si lo que falta es
    // del semestre en curso, la propuesta espera a que lo archive.
    if(!nuevas.length&&p.filas.some(f=>bloqueoAvance(f,S.historial,semestreEnCursoAvance())==='en-curso'))continue;
    if(!nuevas.length){
      quitarPropuestaSemestres(p.id);
      Promise.resolve(supabaseClient&&supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:p.id,p_accion:'aplicada'})).catch(()=>{});
      continue;
    }
    const sems=[...new Set(nuevas.map(f=>f.periodo))];
    out.push({titulo:'Semestres anteriores',detalle:`${nuevas.length===1?'1 ramo':`${nuevas.length} ramos`} de ${sems.length>2?`${sems.length} semestres`:sems.join(' y ')}`,accion:['abrirPropuestaSemestres',String(p.id)]});
  }
  return out;
}
function abrirPropuestaSemestres(id){
  const p=propuestasSemestresVigentes().find(x=>x.id===id);
  if(!p){showToast('Esa propuesta ya no está disponible');renderAgenteInicio();return;}
  const actual=semestreEnCursoAvance();
  const conDatos=p.filas.map(f=>({...f,
    creditos:f.creditos!==null?f.creditos:(typeof creditosDe==='function'?creditosDe(f.nombre,S.tenant,null,f.sigla||undefined)??null:null),
    bloqueo:bloqueoAvance(f,S.historial,actual),marcada:true}));
  avance={
    filas:conDatos.filter(r=>!r.bloqueo).sort((a,b)=>ordenSemestre(b.periodo)-ordenSemestre(a.periodo)),
    bloqueadas:conDatos.filter(r=>r.bloqueo),
    omitidos:0,
    propuesta:{id:p.id,fuente:p.fuente},
  };
  renderRevisionAvance();
}
async function descartarPropuestaSemestres(id){
  try{
    const {error}=await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'descartada'});
    if(error)throw error;
    quitarPropuestaSemestres(id);
    avance={filas:[],bloqueadas:[],omitidos:0};
    closeModal();renderAgenteInicio();showToast('Propuesta descartada');
  }catch(e){showToast('No se pudo descartar. Intenta de nuevo.',true);}
}
