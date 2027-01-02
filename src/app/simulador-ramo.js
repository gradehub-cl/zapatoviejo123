
function openSimuladorModal(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  simState={};simAusencias={};simMeta=escalaNotas().aprueba;
  document.getElementById('modal-content').innerHTML=`
    <p class="sim-kicker">Simulador</p>
    <div class="modal-title sim-ramo">${esc(r.nombre)}${r.seccion?` · Sección ${r.seccion}`:''}</div>
    <p class="sim-intro">Escribe notas hipotéticas y mira cómo quedaría tu promedio. No se guardan hasta que confirmes.</p>
    <div class="sim-proj">
      <div class="sim-proj-label">Promedio proyectado</div>
      <div class="sim-proj-nums">
        <div class="sim-proj-num" id="sim-avg">—</div>
        <div class="solo-parte" id="sim-solo-parte" hidden></div>
      </div>
      <div id="sim-delta"></div>
      <div class="sim-meta" role="group" aria-labelledby="sim-meta-etiqueta">
        <span id="sim-meta-etiqueta">Tu meta</span>
        <button type="button" class="sim-meta-btn" id="sim-meta-menos" data-accion="simCambiarMeta" data-args="${argsAccion(-(escalaNotas().paso))}" aria-label="Bajar la meta">−</button>
        <output id="sim-meta" aria-live="polite">${notaDeAprobar()}</output>
        <button type="button" class="sim-meta-btn" id="sim-meta-mas" data-accion="simCambiarMeta" data-args="${argsAccion(escalaNotas().paso)}" aria-label="Subir la meta">+</button>
      </div>
      <div class="sim-needed" id="sim-needed" aria-live="polite" hidden></div>
      <div class="sim-needed" id="sim-requisitos" aria-live="polite" hidden></div>
    </div>
    <div class="sim-section-label">Evaluaciones</div>
    <div class="sim-cats" id="sim-cats"></div>
    <div class="modal-btns">
      <button class="btn-cancel" data-accion="closeModal">Cerrar</button>
      <button class="btn-confirm" id="sim-commit-btn" data-accion="simCommit" disabled>Guardar como reales</button>
    </div>`;
  openModal();
  renderSimulador();
  precargarSensacion(r);
  // En computador se parte escribiendo; en el teléfono el teclado taparía la lista.
  if(punteroDeMouse())document.querySelector('#sim-cats [data-sim-id]')?.focus();
}

// Combina notas reales (con su peso) + hipotéticas (peso 1) de una categoría
function simCombinadas(c){
  // Sin la guarda, una categoría a la que le falte el arreglo de notas revienta
  // acá —y como simCatAvg se llama al pintar, la ventana del simulador quedaba
  // rota apenas se abría. normalize() lo garantiza al cargar, pero no una
  // categoría creada en esta sesión por un camino que lo olvide.
  const notas=Array.isArray(c.notas)?c.notas:[],simuladas=simState[c.id]||[];
  // La que ocupa una pendiente de la lista («I3», con fecha) la reemplaza, con
  // su peso: si quedan las dos, la meta cuenta esa evaluación dos veces.
  const suya=s=>s.pendienteId?simPendientes(c).find(n=>n.id===s.pendienteId):null;
  const ocupadas=new Set(simuladas.map(suya).filter(Boolean));
  return [...notas.filter(n=>!ocupadas.has(n)), ...simuladas.map(s=>({
    valor:s.valor,peso:suya(s)?.peso||1,
    ...(Number.isInteger(s.slot)?{slot:s.slot}:{}),
  }))];
}
// Lista abierta: las evaluaciones ya anotadas que esperan su nota, en orden.
function simPendientes(c){
  return (Array.isArray(c.notas)?c.notas:[]).filter(n=>n&&n.id&&n.valor==null&&!Number.isInteger(n.slot));
}
// La primera pendiente que ninguna nota simulada ocupa todavía.
function simPendienteLibre(c){
  const ocupadas=new Set((simState[c.id]||[]).map(n=>n.pendienteId));
  return simPendientes(c).find(n=>!ocupadas.has(n.id))||null;
}
function simCatAvg(c){return avgPond(simCombinadas(c));}
// Proyección del simulador: mismo motor y mismas compuertas que el promedio real.
// Mezcla notas reales + hipotéticas y delega en ramoAvg (gate-aware).
function simProjectedRamo(r){
  const base={...r,categorias:r.categorias.map(c=>{
    // Una nota hipotética ocupa la casilla pendiente; si se deja también su
    // placeholder sin valor, la meta la contaría dos veces como pendiente.
    const ocupaCasilla=(simState[c.id]||[]).length&&(simNotaSola(r,c)||c.slots>1);
    const combinadas=simCombinadas(c).filter(n=>!ocupaCasilla||n.valor!==null&&n.valor!==undefined);
    return {...c,notas:combinadas.map((n,i)=>({
      id:n.id||('sim_'+c.id+'_'+i),nombre:n.nombre||'Nota',valor:n.valor,peso:n.peso||1,
      ...(Number.isInteger(n.slot)?{slot:n.slot}:{}),
    }))};
  })};
  // Las ausencias simuladas se inyectan como si fueran una regla del programa y
  // las resuelve el mismo motor: nada de aritmética nueva acá. Se suman a las
  // que el ramo ya tuviera declaradas, porque "y además falto a esta" es
  // justamente la pregunta.
  const categorias=new Set(base.categorias.map(c=>c.id));
  const entradas=Object.entries(simAusencias).filter(([id,a])=>{
    if(!a||!categorias.has(id))return false;
    if(a.tipo!=='promedio')return a.hacia!==id&&categorias.has(a.hacia);
    return a.deIds?.length===2&&a.deIds[0]!==a.deIds[1]&&a.deIds.every(fuente=>fuente!==id&&categorias.has(fuente));
  });
  if(!entradas.length)return base;
  const previa=reglasAusenciaOficiales(r)||r.reglasAusenciaJustificadaUsuario||{};
  const promedios=entradas.filter(([,a])=>a.tipo==='promedio')
    .map(([desdeId,a])=>({desdeId,deIds:a.deIds,pesosIguales:true}));
  const desdePromedio=new Set(promedios.map(a=>a.desdeId));
  const conservar=reglas=>(reglas||[]).filter(a=>!desdePromedio.has(a?.desdeId));
  return {...base,
    reglasAusenciaJustificada:{
      ...previa,
      rezagos:conservar(previa.rezagos),
      reemplazos:[...conservar(previa.reemplazos),
        ...entradas.filter(([,a])=>a.tipo==='reemplazo').map(([desdeId,a])=>({desdeId,haciaId:a.hacia}))],
      traspasos:[...conservar(previa.traspasos),
        ...entradas.filter(([,a])=>a.tipo==='traspaso').map(([desdeId,a])=>({desdeId,haciaId:a.hacia}))],
      promedios:[...conservar(previa.promedios),...promedios],
    },
    ausenciasJustificadas:[...new Set([...(r.ausenciasJustificadas||[]),...entradas.map(([id])=>id)])],
  };
}
// Solo tiene sentido faltar a algo que todavía no rendiste: si ya tienes la
// nota, no faltaste. Tampoco se ofrece cuando le pusiste una nota hipotética,
// que es la pregunta contraria.
function simPuedeFaltar(c){
  return avgPond(Array.isArray(c.notas)?c.notas:[])===null && !(simState[c.id]||[]).length;
}
function simToggleFalta(catId){
  if(simAusencias[catId])delete simAusencias[catId];
  else{
    const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
    // Por defecto, al examen: es a donde lo manda casi toda normativa que sí
    // lo declara, y es lo primero que alguien quiere preguntar. Se busca por
    // nombre y, si no hay, se usa la última evaluación, que suele serlo.
    const otras=(r.categorias||[]).filter(c=>c.id!==catId);
    if(!otras.length){showToast('Necesitas otra evaluación a la que mover el peso',true);return;}
    const destino=otras.find(c=>/examen/i.test(c.nombre||''))||otras[otras.length-1];
    simAusencias[catId]={hacia:destino.id,tipo:'traspaso'};
  }
  renderSimulador();
  simEnfocarFalta(catId);
}
// Rehacer la lista borra el control tocado: el foco sigue en esa evaluación.
// Si «Falté» ya no se ofrece, va a su nombre: un campo abriría el teclado.
function simEnfocarFalta(catId){
  const control=document.getElementById(`sim-falta-${catId}`)||document.getElementById(`sim-falta-btn-${catId}`);
  if(control&&!control.hidden){control.focus();return;}
  const nombre=document.getElementById(`sim-cat-avg-${catId}`)?.parentElement?.querySelector('.sim-cat-name');
  if(nombre){nombre.tabIndex=-1;nombre.focus();}
}
function simSetFalta(catId,valor){
  const [tipo,hacia]=String(valor||'').split('|');
  if(tipo==='promedio')simAusencias[catId]={tipo,deIds:['','']};
  else if(hacia)simAusencias[catId]={hacia,tipo:tipo==='reemplazo'?'reemplazo':'traspaso'};
  else return;
  renderSimulador();
  document.getElementById(`sim-falta-${catId}${tipo==='promedio'?'-fuente-0':''}`)?.focus();
}
function simSetFaltaFuente(catId,indice,fuente){
  const falta=simAusencias[catId];
  if(falta?.tipo!=='promedio')return;
  falta.deIds[indice]=fuente;
  renderSimulador();
  document.getElementById(`sim-falta-${catId}-fuente-${indice}`)?.focus();
}
function simProjectedAvg(r){return ramoAvg(simProjectedRamo(r));}

// La meta del simulador (Lucas, 2026-10-23): «Nota mínima» y «Simular» eran
// dos botones que respondían casi lo mismo. Ahora hay uno solo, y la meta
// parte en 4,0 (aprobar) y se ajusta de a 0,1 en la misma hoja. No se guarda.
// El número lo resuelve el motor sobre el mismo ramo que pinta el proyectado.
let simMeta=4.0;
function simCambiarMeta(d){
  const e=escalaNotas();
  simMeta=Math.round(Math.min(e.max,Math.max(e.min,simMeta+d))*10)/10;
  const foco=document.activeElement;
  renderSimulador();
  // Al llegar al límite el botón tocado se apaga y el foco se perdería.
  if(foco?.disabled&&/^sim-meta-(menos|mas)$/.test(foco.id))
    document.getElementById(foco.id==='sim-meta-mas'?'sim-meta-menos':'sim-meta-mas')?.focus();
}
function simNotaNecesaria(proyectado,meta=simMeta,gruposSeparados=false){
  const m=notaDeEscala(meta),aprobar=Math.abs(meta-escalaNotas().aprueba)<1e-9;
  // Con un descarte cuya cantidad no se conoce, el efecto depende de notas que
  // no existen: no se inventa un número (era de la calculadora).
  const descarteAbierto=reglaDescarteConCantidadAbierta(proyectado);
  if(descarteAbierto)return {texto:`No calculamos una nota exacta mientras falte saber cuántas evaluaciones de ${descarteAbierto.nombre} habrá`,
    detalle:'El programa descarta la peor nota, así que su efecto depende de las notas que todavía no existen.'};
  const sueltas=notasPorUbicar(proyectado);
  if(sueltas.length)return {texto:`Ubica ${nombreSueltas(sueltas)} para calcularlo`};
  const peso=(proyectado.categorias||[]).reduce((s,c)=>s+(Number(c.peso)||0),0);
  if(Math.abs(peso-100)>0.05)return {texto:'Completa las ponderaciones para calcularlo'};
  const calculo=calculoRamoConCompuertas(proyectado);
  const motivo=motivoCalculoPendiente(proyectado);
  if(motivo)return {texto:'Resultado pendiente de confirmar con el curso',detalle:motivo};
  if(calculo.ausencias?.pendientes.some(a=>a.pesosIguales===true))
    return {texto:'Ingresa las dos notas para calcular el reemplazo simulado'};
  // Lo pendiente se mide igual que notaNecesaria: una categoría sin notas y
  // sin cantidad declarada no siempre aparece en emptyLeaves, y el simulador
  // daba el ramo por cerrado mientras «Nota mínima» pedía una nota.
  const quedaPendiente=calculo.res.emptyLeaves.length>0||estadoParaNotaNecesaria(proyectado).pendiente>1e-9;
  if(!quedaPendiente&&!notaNecesariaCondicional(proyectado)){
    // Ramo cerrado: si llegó a la meta o no (era de la calculadora).
    const avg=ramoAvg(proyectado);
    if(avg===null||aprobar)return null;
    const ok=notaFinalOficial(avg,proyectado)>=notaFinalOficial(meta,proyectado);
    return {texto:ok?`Ya tienes el ${m}`:`Ya no quedan evaluaciones para llegar a ${m}`};
  }

  const vinculo=partesDelVinculo(proyectado);
  // En un ramo con laboratorio, lo que falta es para la cátedra sola.
  const necesaria=notaNecesaria(proyectado,meta,vinculo?{soloPropio:true}:null);
  const deCatedra=vinculo?' de cátedra':'';
  const nodos=new Map((calculo.estructura.children||[]).map(c=>[c.id,c]));
  const compuertas=(proyectado.gates||[]).filter(g=>['min_grade_required','group_min','count_below','groups_below'].includes(g?.type)).map(g=>{
    const activa=gatesActivas({...proyectado,gates:[g]})[0]||null;
    const ids=Array.isArray(g.catIds)?g.catIds:[g.catId];
    const pendiente=(ids||[]).some(id=>{
      const nodo=nodos.get(id);
      return nodo&&gh_hasPendingLeaf(nodo,calculo.notas);
    });
    return {g,activa,pendiente};
  });
  const bloqueante=compuertas.find(x=>x.activa&&!x.pendiente);
  if(bloqueante&&meta>bloqueante.activa.cap+1e-9)return {texto:`Con esto ya no alcanzas el ${m}`,
    detalle:bloqueante.activa.conteo?`${bloqueante.activa.texto}: el programa reprueba el curso.`:`${bloqueante.activa.nombre} está bajo el mínimo de ${fmtPromedio(bloqueante.activa.min)} y topa la nota.`};
  if(necesaria===null)return null;
  if(!Number.isFinite(necesaria)||necesaria>escalaNotas().max)return {texto:`Con esto ya no alcanzas el ${m}${deCatedra}`};

  const pendientes=compuertas.filter(x=>x.pendiente);
  const condiciones=pendientes.filter(x=>!['count_below','groups_below'].includes(x.g.type)&&(!gruposSeparados||x.g.type!=='group_min')).map(x=>{
    const ids=x.g.type==='group_min'?x.g.catIds:[x.g.catId];
    const nombre=x.g.nombre||(ids||[]).map(id=>(proyectado.categorias||[]).find(c=>c.id===id)?.nombre).filter(Boolean).join(' y ')||'el requisito del ramo';
    return `Además, ${nombre} debe llegar a ${fmtPromedio(x.g.min)} para cumplir su mínimo.`;
  }).join(' ');
  if(notaNecesariaCondicional(proyectado))return {texto:`Con ${nfNecesaria(necesaria)} en cada evaluación pendiente llegas a ${m}`,detalle:'Cambiar una nota puede activar otra fórmula. Comprueba cada escenario en el simulador.'};
  // El piso de la escala, no un 1 fijo: en la USM (0 a 100) pedir 0,5 no es
  // tenerlo asegurado.
  if(necesaria<=escalaNotas().min)return pendientes.length
    ?{texto:`El promedio ponderado ya alcanza el ${m}${deCatedra}`,detalle:condiciones}
    :{texto:`Ya tienes el ${m}${deCatedra} asegurado`};
  return {texto:vinculo
    ?(aprobar?`Para aprobar cátedra necesitas ${nfNecesaria(necesaria)} en lo que queda`:`Para el ${m} de cátedra necesitas ${nfNecesaria(necesaria)} en lo que queda`)
    :`Para el ${m} necesitas ${nfNecesaria(necesaria)} en lo que queda`,detalle:condiciones};
}

function renderSimuladorResumen(r){
  const real=ramoAvg(r);
  const proyectado=simProjectedRamo(r);
  const proj=ramoAvg(proyectado);
  const hasSim=Object.values(simState).some(arr=>arr&&arr.length);

  const avgEl=document.getElementById('sim-avg');
  avgEl.textContent=proj!==null?fmtPromedio(proj,proyectado):'—';
  avgEl.style.color=proj!==null?getColorRamo(proyectado,proj):'var(--fg3)';

  const deltaEl=document.getElementById('sim-delta');
  // ¿La proyección quedó topada por un piso de nota? Avisar el porqué.
  const gateHit=(r.gates||[]).find(g=>{if(g.type!=='min_grade_required')return false;const c=r.categorias.find(x=>x.id===g.catId);if(!c)return false;const a=avgPond(simCombinadas(c));return a!==null&&!gh_cumpleCompuerta(a,g);});
  if(gateHit&&proj!==null){
    deltaEl.className='sim-delta down';
    // Las compuertas del editor y las de Canvas no traen nombre: se muestra el de su evaluación.
    const nombreTope=gateHit.nombre||r.categorias.find(x=>x.id===gateHit.catId).nombre;
    deltaEl.textContent=`${nombreTope} bajo ${notaDeEscala(gateHit.min)}: la nota queda topada en ${notaDeEscala(gateHit.cap)}`;
    deltaEl.style.display='inline-block';
  } else if(proj!==null&&real!==null&&hasSim){
    const d=r2(notaFinalOficial(proj,proyectado)-notaFinalOficial(real,proyectado));
    const cls=d>0?'up':d<0?'down':'flat';
    deltaEl.className='sim-delta '+cls;
    deltaEl.textContent=`${d>0?'+':''}${simConComa(d.toFixed(1))} vs tu ${fmtPromedio(real,proyectado)} actual`;
    deltaEl.style.display='inline-block';
  } else if(real!==null){
    deltaEl.className='sim-delta flat';
    deltaEl.textContent=`Tu promedio actual: ${fmtPromedio(real,proyectado)}`;
    deltaEl.style.display='inline-block';
  } else {deltaEl.style.display='none';}

  const metaEl=document.getElementById('sim-meta');
  if(metaEl)metaEl.textContent=notaDeEscala(simMeta);
  const menos=document.getElementById('sim-meta-menos'),mas=document.getElementById('sim-meta-mas');
  if(menos)menos.disabled=simMeta<=escalaNotas().min;if(mas)mas.disabled=simMeta>=escalaNotas().max;
  const neededEl=document.getElementById('sim-needed');
  const requisitosEl=document.getElementById('sim-requisitos');
  const htmlRequisitos=requisitosEl?simRequisitosHTML(proyectado):'';
  const faltanFuentes=Object.values(simAusencias).some(a=>a?.tipo==='promedio'&&a.deIds.some(id=>!id));
  const necesaria=faltanFuentes?{texto:'Elige las dos evaluaciones para simular el reemplazo'}
    :simNotaNecesaria(proyectado,simMeta,!!htmlRequisitos);
  if(neededEl){
    neededEl.hidden=!necesaria;
    neededEl.textContent=necesaria?[necesaria.texto,necesaria.detalle].filter(Boolean).join(' '):'';
  }
  if(requisitosEl){
    requisitosEl.hidden=!htmlRequisitos;
    requisitosEl.innerHTML=htmlRequisitos;
  }
  const soloEl=document.getElementById('sim-solo-parte');
  if(soloEl){
    const html=htmlSoloCatedra(proyectado);
    soloEl.hidden=!html;soloEl.innerHTML=html;
  }

  const cb=document.getElementById('sim-commit-btn');if(cb)cb.disabled=!hasSim;
}

function simRequisitosHTML(ramo){
  const requisitos=calculoRamo.compuertasEfectivas(ramo).filter(g=>g?.type==='group_min'&&Number.isFinite(g.min));
  if(requisitos.length<=1)return '';
  const {estructura,res,notas}=calculoRamoConCompuertas(ramo);
  const nodos=new Map(estructura.children.map(n=>[n.id,n]));
  return `<strong>Requisitos de aprobación</strong><ul>${requisitos.map(g=>{
    const ids=g.catIds||[];
    const nombre=g.nombre||ids.map(id=>nodos.get(id)?.name).filter(Boolean).join(' y ')||'Requisito';
    const valor=avgDeGrupoCalculado(res,estructura,ids,g.promedio==='simple');
    const pendiente=ids.some(id=>{
      const nodo=nodos.get(id);
      return nodo?.weight>0&&gh_hasPendingLeaf(nodo,notas);
    });
    const estado=pendiente?'Faltan notas':valor===null?'Sin nota':gh_cumpleCompuerta(valor,g)?'Cumple':'Bajo el mínimo';
    const minimo=Number.isInteger(g.min)?nf(g.min,1):notaConComa(g.min);
    const promedio=valor===null?'':`${g.exacto?fmtPromedioExacto(valor):fmtPromedio(valor)} · `;
    return `<li><strong>${esc(nombre)}</strong> (mínimo ${minimo}). ${promedio}${estado}</li>`;
  }).join('')}</ul>`;
}

function simFaltaPromedioHTML(catId,otras,deIds){
  return deIds.map((fuente,indice)=>{
    const id=`sim-falta-${catId}-fuente-${indice}`;
    return `<label class="sim-falta-label" for="${esc(id)}">${indice===0?'Primera evaluación':'Segunda evaluación'}</label>
      <select id="${esc(id)}" data-al-cambiar="simSetFaltaFuente" data-args="${argsAccion(catId,indice,'$valor')}">
        <option value="">Elige una evaluación</option>
        ${otras.filter(o=>o.id!==deIds[1-indice]).map(o=>`<option value="${esc(o.id)}"${o.id===fuente?' selected':''}>${esc(o.nombre)}</option>`).join('')}
      </select>`;
  }).join('')+'<small class="sim-falta-hint">Las dos notas valen lo mismo en este promedio simulado.</small>';
}

function renderSimulador(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  renderSimuladorResumen(r);

  document.getElementById('sim-cats').innerHTML=r.categorias.map(c=>{
    const catAvg=simCatAvg(c);
    // `c.notas` puede no venir: normalize() lo garantiza al cargar, pero una
    // categoría recién creada en esta sesión por un camino que lo olvide llega
    // sin el arreglo, y ahí `c.notas.map` reventaba al ABRIR el simulador —o
    // sea la ventana quedaba rota sin decir por qué. El resto del archivo ya usa
    // esta guarda; acá faltaba.
    const falta=simAusencias[c.id]||null;
    const otras=falta?r.categorias.filter(o=>o.id!==c.id):[];
    const notasReales=Array.isArray(c.notas)?c.notas:[];
    // Una casilla con fecha y sin nota todavía no es una nota: desde que cada
    // casilla puede tener su propia fecha existen notas con `valor` en null, y
    // se colaban como una etiqueta vacía ("Laboratorio 1: ").
    // La evaluación de una sola nota ya dice su nombre y su nota en el
    // encabezado: la etiqueta repetía «Interrogación 1: 5,2» justo debajo. Una
    // conceptual se conserva, porque el encabezado muestra su equivalente numérico.
    const repetida=n=>simNotaSola(r,c)&&nombreNotaCasilla(r,c,n)===c.nombre&&!calificacionConceptualGuardada(n);
    const realChips=notasReales.filter(n=>n&&n.valor!==null&&n.valor!==undefined&&!repetida(n))
      .map(n=>`<span class="sim-chip real">${esc(nombreNotaCasilla(r,c,n))}: ${textoCalificacionNota(n)}</span>`).join('');
    const campos=simCamposNotaHTML(r,c);
    // Una sola nota pendiente cabe en la misma línea que su nombre.
    const enLinea=!falta&&!!campos&&simNotaSola(r,c)&&!(c.slots>1);
    return `
      <div class="sim-cat${enLinea?' en-linea':''}">
        <div class="sim-cat-head">
          <div><div class="sim-cat-name">${esc(c.nombre)}</div><div class="sim-cat-meta">${pesoTexto(c.peso)}% del ramo</div></div>
          <div class="sim-cat-avg" id="sim-cat-avg-${esc(c.id)}" style="color:${getColor(catAvg)}">${fmtPromedio(catAvg)}</div>
        </div>
        ${realChips?`<div class="sim-chips">${realChips}</div>`:''}
        ${falta?`<div class="sim-falta activa">
          <div class="sim-falta-hd"><b>Ausencia simulada</b><button type="button" class="sim-falta-x" data-accion="simToggleFalta" data-args="${argsAccion(String(c.id))}" aria-label="Ya no faltar a ${esc(c.nombre)}">✕</button></div>
          <label class="sim-falta-label" for="sim-falta-${c.id}">¿Qué pasa con su ${pesoTexto(c.peso)}%?</label>
          <select id="sim-falta-${c.id}" data-al-cambiar="simSetFalta" data-args="${argsAccion(String(c.id),'$valor')}">${
            otras.map(o=>{
              const t=esc(o.nombre);
              return `<option value="traspaso|${esc(o.id)}"${falta.tipo==='traspaso'&&falta.hacia===o.id?' selected':''}>El ${pesoTexto(c.peso)}% se suma a ${t}</option>`+
                     `<option value="reemplazo|${esc(o.id)}"${falta.tipo==='reemplazo'&&falta.hacia===o.id?' selected':''}>Me ponen la nota de ${t}</option>`;
            }).join('')}${otras.length>=2?`<option value="promedio"${falta.tipo==='promedio'?' selected':''}>Promedio simple de dos evaluaciones</option>`:''}</select>
          ${falta.tipo==='traspaso'?'<small class="sim-falta-hint">La acumulación tiene un máximo de 75%. El excedente cuenta con nota 1,0.</small>':''}
          ${falta.tipo==='promedio'?simFaltaPromedioHTML(c.id,otras,falta.deIds):''}
        </div>`:''}
        ${falta||!campos?'':`<div class="sim-fields" id="sim-fields-${esc(c.id)}">${campos}</div>`}
      </div>`;
  }).join('');
}

// Una evaluación de nota única (Solemne, Examen) es UNA nota: si ya la tiene,
// real o hipotética, no hay nada más que simular ahí. Antes se podía "agregar"
// un 7.0 encima del 5.5 real y el simulador promediaba los dos; al guardar, la
// categoría quedaba con dos notas que la ficha muestra como una sola casilla.
// La lista abierta con 0 o 1 nota se ve como nota sola en la ficha
// (seVeComoNotaSola), y el simulador la trata igual.
function simNotaSola(r,c){return !!c.directNota||seVeComoNotaSola(r,c);}
function simCatLlena(cat,r){
  r=r||S.ramos.find(x=>(x.categorias||[]).includes(cat));
  if(!simNotaSola(r,cat)||(Number.isInteger(cat.slots)&&cat.slots>1))return false;
  return (cat.notas||[]).some(n=>n.valor!=null)||((simState[cat.id]||[]).length>0);
}
function simCampoNotaHTML(r,c,slot,indice,nota,ofreceFalta){
  const id=`sim-in-${c.id}${indice?'-'+indice:''}`;
  const sola=!Number.isInteger(slot)&&simNotaSola(r,c);
  // Sigue la cuenta de las notas que ya tiene: tras «Tareas 3» viene la 4.
  const numero=(c.notas||[]).filter(n=>n&&n.valor!=null).length+indice+1;
  const abierta=!Number.isInteger(slot)&&!sola;
  const pendiente=!abierta?null:nota?simPendientes(c).find(n=>n.id===nota.pendienteId):simPendienteLibre(c);
  const etiqueta=Number.isInteger(slot)?nombreCasilla(r,c,slot):sola?c.nombre:pendiente?.nombre||`Nota ${numero}`;
  const lector=!abierta?etiqueta:pendiente?.nombre?`${c.nombre}, ${pendiente.nombre}`:`${c.nombre}, nota ${numero}`;
  // Teclado de números, salvo que esta evaluación ya se califique con letras.
  const e=escalaNotas(),rango=`${notaDeEscala(e.min)}–${notaDeEscala(e.max)}`;
  const conLetras=(c.notas||[]).some(n=>n&&calificacionConceptualGuardada(n));
  return `<div class="sim-field-row">
    <label for="${esc(id)}">${esc(etiqueta)}</label>
    <div class="sim-field-control">
      ${ofreceFalta?`<button type="button" class="sim-falta-btn" id="sim-falta-btn-${esc(c.id)}"
        data-accion="simToggleFalta" data-args="${argsAccion(c.id)}"${nota?' hidden':''} aria-label="Falté a ${esc(c.nombre)}">Falté</button>`:''}
      <input type="text" inputmode="${conLetras?'text':'decimal'}" autocapitalize="characters" autocomplete="off" maxlength="4"
        id="${esc(id)}" data-sim-id="${esc(nota?.id||'')}" data-sim-pendiente="${esc(pendiente?.id||'')}" value="${nota?esc(textoCalificacionNota(nota)):''}"
        placeholder="${rango}" aria-label="Nota hipotética de ${esc(lector)}"
        data-al-escribir="simNotaAlEscribir" data-args-al-escribir="${argsAccion(c.id,Number.isInteger(slot)?slot:null,'$this')}"
        data-al-salir="simNotaAlSalir" data-args-al-salir="${argsAccion(c.id,Number.isInteger(slot)?slot:null,'$this')}"/>
    </div>
  </div>`;
}
function simCamposNotaHTML(r,c){
  const notas=simState[c.id]||[];
  if(Number.isInteger(c.slots)&&c.slots>1){
    const ocupadas=new Set((c.notas||[]).filter(n=>n&&n.valor!=null&&Number.isInteger(n.slot)).map(n=>n.slot));
    return Array.from({length:c.slots},(_,slot)=>slot).filter(slot=>!ocupadas.has(slot))
      .map((slot,i)=>simCampoNotaHTML(r,c,slot,i,notas.find(n=>n.slot===slot),i===0&&simPuedeFaltar(c))).join('');
  }
  if(simNotaSola(r,c)){
    if((c.notas||[]).some(n=>n&&n.valor!=null))return '';
    return simCampoNotaHTML(r,c,null,0,notas[0],simPuedeFaltar(c));
  }
  return [...notas.map((n,i)=>simCampoNotaHTML(r,c,null,i,n,false)),
    simCampoNotaHTML(r,c,null,notas.length,null,simPuedeFaltar(c))].join('');
}
// La nota entra al estado temporal en cada tecla. El resumen se repinta sin
// reconstruir los campos: hacerlo aquí le quitaría el foco al teclado del iPhone.
function simNotaAlEscribir(catId,slot,input){
  const r=S.ramos.find(x=>x.id===currentRamoId);
  const c=r&&(r.categorias||[]).find(x=>x.id===catId);if(!c||!input)return;
  // La misma lectura de la ficha (parseNota): 55 → 5,5 y D/A/R en la escala
  // común, 0 a 100 en la USM. Lo que la ficha rechaza no entra como hipótesis.
  // Antes una cifra fuera de escala se acercaba al borde: un −1 quedaba en 1,0
  // y se podía guardar como nota real.
  const raw=input.value,nota=parseNota(raw);
  if(input.setAttribute&&input.removeAttribute){
    if(raw.trim()&&isNaN(nota))input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
  }
  const lista=simState[catId]||(simState[catId]=[]);
  const fija=Number.isInteger(slot);
  const id=input.dataset?.simId||'';
  const sola=simNotaSola(r,c);
  const indice=fija?lista.findIndex(n=>n.slot===slot):sola?0:lista.findIndex(n=>n.id===id);
  const anterior=indice>=0?lista[indice]:null;
  if(isNaN(nota)){
    if(anterior)lista.splice(indice,1);
    if(input.dataset)input.dataset.simId='';
    // Al borrar la última nota de un grupo abierto, sobra el campo vacío que
    // había aparecido a continuación. Quitarlo no mueve el foco actual.
    if(anterior&&!fija&&!sola&&input.closest){
      const siguiente=input.closest('.sim-field-row')?.nextElementSibling;
      if(siguiente&&!siguiente.nextElementSibling&&!siguiente.querySelector('input')?.value)siguiente.remove();
    }
  }else if(anterior){
    asignarCalificacionNota(anterior,raw,nota);
  }else{
    const pendienteId=!fija&&!sola&&input.dataset?.simPendiente;
    const nueva=asignarCalificacionNota({id:uid(),...(fija?{slot}:{}),...(pendienteId?{pendienteId}:{})},raw,nota);
    const fila=!fija&&!sola&&input.closest?input.closest('.sim-field-row'):null;
    const posicion=fila?.parentElement?Array.from(fila.parentElement.children).indexOf(fila):-1;
    if(posicion>=0)lista.splice(Math.min(posicion,lista.length),0,nueva);
    else lista.push(nueva);
    if(input.dataset)input.dataset.simId=nueva.id;
    // Una categoría sin cantidad declarada siempre deja una casilla vacía al
    // final. Se añade sin reemplazar el input que la persona está editando.
    if(!fija&&!sola&&fila){
      const contenedor=fila.parentElement;
      if(contenedor&&!fila.nextElementSibling&&contenedor.insertAdjacentHTML)
        contenedor.insertAdjacentHTML('beforeend',simCampoNotaHTML(r,c,null,lista.length,null,false));
    }
  }
  if(!lista.length)delete simState[catId];
  renderSimuladorResumen(r);
  const avg=document.getElementById('sim-cat-avg-'+catId);
  if(avg){const n=simCatAvg(c);avg.textContent=fmtPromedio(n);avg.style.color=getColor(n);}
  const falta=document.getElementById('sim-falta-btn-'+catId);
  if(falta)falta.hidden=!simPuedeFaltar(c);
}
function simNotaAlSalir(catId,slot,input){
  if(input.value.trim()&&isNaN(parseNota(input.value))){
    if(input.removeAttribute)input.removeAttribute('aria-invalid');
    showToast('Ingresa una nota '+rangoNotasTexto(),true);
  }
  const lista=simState[catId]||[];
  const nota=Number.isInteger(slot)?lista.find(n=>n.slot===slot)
    :lista.find(n=>n.id===input.dataset?.simId);
  input.value=nota?textoCalificacionNota(nota):'';
}
function simAddNota(catId){
  const inp=document.getElementById('sim-in-'+catId);if(!inp)return;
  const rawNota=inp.value;
  const val=parseNota(rawNota);
  if(isNaN(val)){showToast('Ingresa una nota '+rangoNotasTexto()+'',true);return;}
  const r=S.ramos.find(x=>x.id===currentRamoId);
  const cat=r&&(r.categorias||[]).find(c=>c.id===catId);if(!cat)return;
  if(simCatLlena(cat)){showToast(`${cat.nombre} es una sola nota y ya la tiene`,true);return;}
  if(!simState[catId])simState[catId]=[];
  const tieneCasillas=Number.isInteger(cat.slots)&&cat.slots>1;
  let slot;
  if(tieneCasillas){
    const ocupadas=new Set([
      ...(cat.notas||[]).filter(n=>n.valor!=null&&Number.isInteger(n.slot)).map(n=>n.slot),
      ...simState[catId].filter(n=>Number.isInteger(n.slot)).map(n=>n.slot),
    ]);
    slot=Array.from({length:cat.slots},(_,i)=>i).find(i=>!ocupadas.has(i));
    if(slot===undefined){showToast(`Ya simulaste las ${cat.slots} casillas de ${cat.nombre}`,true);return;}
  }
  const libre=slot===undefined&&!simNotaSola(r,cat)?simPendienteLibre(cat):null;
  simState[catId].push(asignarCalificacionNota({id:uid(),...(slot===undefined?{}:{slot}),...(libre?{pendienteId:libre.id}:{})},rawNota,val));
  renderSimulador();
  setTimeout(()=>{const i=document.getElementById('sim-in-'+catId);if(i)i.focus();},30);
}
function simCommit(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const simuladas=simState;
  const total=Object.values(simuladas).reduce((a,arr)=>a+(arr?arr.length:0),0);
  if(total===0)return;
  showConfirm('Guardar como notas reales',total===1?'Se agregará 1 nota hipotética como nota real en este ramo.':`Se agregarán ${total} notas hipotéticas como notas reales en este ramo.`,()=>{
    if(simState!==simuladas||currentRamoId!==r.id)return;
    const vigente=S.ramos.find(x=>x.id===r.id);
    let guardadas=0;
    for(const c of vigente?.categorias||[]){
      const fija=Number.isInteger(c.slots)&&c.slots>1;
      const sola=!fija&&simNotaSola(vigente,c);
      for(const s of simuladas[c.id]||[]){
        const conCasilla=Number.isInteger(s.slot);
        if(fija!==conCasilla||(fija&&(s.slot<0||s.slot>=c.slots)))continue;
        const notas=c.notas||[];
        // La casilla puede tener fecha o haberse llenado mientras se confirmaba.
        const enLugar=fija?notas.filter(n=>n.slot===s.slot):sola?notas:s.pendienteId?notas.filter(n=>n.id===s.pendienteId):[];
        if(enLugar.some(n=>n.valor!=null))continue;
        const pendiente=enLugar[0];
        const nota=pendiente||{
          id:uid(),nombre:fija?nombreCasilla(vigente,c,s.slot):'Simulada '+(notas.length+1),
          peso:1,...(fija?{slot:s.slot}:{}),
        };
        asignarCalificacionNota(nota,s.calificacionConceptual??String(s.valor),s.valor);
        if(!pendiente){notas.push(nota);c.notas=notas;}
        guardadas++;
        openCats[c.id]=true;
      }
    }
    simState={};
    if(guardadas){save();track('sim_commit',{notas:guardadas});}
    closeModal();renderRamo();
    if(guardadas===total)showToast('✓ Notas agregadas');
    else showToast(guardadas?`Guardamos ${guardadas} de ${total} notas. Algunas evaluaciones cambiaron.`
      :'Las evaluaciones cambiaron. No se guardaron notas.',true);
  },{label:'Guardar',danger:false});
}

// Enter pasa a la nota siguiente, como en la ficha; en la última cierra el teclado.
const camposSim=()=>[...document.querySelectorAll('#sim-cats [data-sim-id]')];
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||!e.target.matches?.('#sim-cats [data-sim-id]'))return;
  e.preventDefault();
  const campos=camposSim(),sig=campos[campos.indexOf(e.target)+1];
  if(sig)sig.focus();else e.target.blur();
});
// Con el teclado abierto, en el teléfono, el resumen se reduce a lo que cambia y
// queda fijo arriba: antes se escribía sin ver el promedio. Al salir se espera un
// momento, o el botón que se está tocando se movería antes de recibir el clic.
let _simSalida=null;
document.addEventListener('focusin',e=>{
  if(!e.target.matches?.('#sim-cats [data-sim-id]'))return;
  clearTimeout(_simSalida);
  const campos=camposSim();
  e.target.enterKeyHint=campos.at(-1)===e.target?'done':'next';
  e.target.select();
  e.target.closest('.modal-sheet').classList.add('sim-escribiendo');
});
document.addEventListener('focusout',e=>{
  if(!e.target.matches?.('#sim-cats [data-sim-id]'))return;
  clearTimeout(_simSalida);
  _simSalida=setTimeout(()=>{
    document.querySelector('.sim-escribiendo')?.classList.remove('sim-escribiendo');
    // Al volver el resumen entero la lista se achica: la nota recién escrita sigue a la vista.
    const lista=e.target.closest('.sim-cats');
    if(lista)lista.scrollTop+=Math.max(0,e.target.getBoundingClientRect().bottom-lista.getBoundingClientRect().bottom+16);
  },250);
});
