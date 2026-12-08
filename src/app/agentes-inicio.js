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
