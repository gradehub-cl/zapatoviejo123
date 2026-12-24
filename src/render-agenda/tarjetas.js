function agendaOrdenHTML(activo=agendaOrdenActual){
  const opciones=[['fecha','Fecha'],['recomendado','Recomendado'],['peso','Peso']];
  return `<div class="ag-order-options" role="group" aria-label="Ordenar evaluaciones pendientes">
      ${opciones.map(([valor,label])=>`<button type="button" class="ag-order-option${activo===valor?' active':''}" aria-pressed="${activo===valor?'true':'false'}" data-agenda-action="ordenar" data-agenda-orden="${valor}">${label}</button>`).join('')}
    </div>`;
}

function focoAgendaCopy(e){
  if(e.estadoAgenda==='esperando_nota'||e.estadoAgenda==='requiere_revision')return 'Fecha pasada: agrega la nota o corrige la fecha.';
  if(e.dias===0)return 'Es hoy. Repasa lo esencial y llega con tiempo.';
  if(e.dias===1)return 'Es mañana: es lo que más te conviene atender ahora.';
  if(e.dias<=2)return `Faltan ${e.dias} días: es lo que más te conviene atender ahora.`;
  if(e.necesita!==null&&notaEnEscalaComun(e.necesita)>5.0)return `Te exige ${nfNecesaria(e.necesita)} en lo pendiente para aprobar: adelántate.`;
  // Sin el "cuándo": la tarjeta ya lo dice en su propia línea justo arriba.
  return 'Por cercanía, peso y cómo vas.';
}

// Con el aviso rojo o ámbar del ramo en la tarjeta, la razón no lo repite:
// dice cuándo es o cuánto pesa.
function razonDestacadaAgenda(e,conAlerta=false){
  if(e.estadoAgenda==='esperando_nota'||e.estadoAgenda==='requiere_revision')return focoAgendaCopy(e);
  if(conAlerta){
    if(e.dias===0)return 'Es hoy. Repasa lo esencial y llega con tiempo.';
    if(e.dias===1)return 'Es mañana: es lo que más te conviene atender ahora.';
    if(e.dias===2)return 'Faltan 2 días: es lo que más te conviene atender ahora.';
    const pesoAlerta=pesoEventoAgenda(e);
    return pesoAlerta!==null&&pesoAlerta>=30?`Define ${pesoTexto(pesoAlerta)}% del ramo.`:'Por cercanía, peso y cómo vas.';
  }
  if(e.necesita!==null&&e.necesita>escalaNotas().max)return 'Con lo pendiente ya no alcanza para aprobar el ramo.';
  if(e.necesita!==null&&notaEnEscalaComun(e.necesita)>5.0)return `Necesitas ${nfNecesaria(e.necesita)} en lo pendiente para aprobar.`;
  // Desde que hoy y mañana entran a las prioridades, "con tiempo" ya no aplica.
  if(e.avg!==null&&notaRegistradaRamo(e.ramo)===null&&!notaAprobadaRamo(e.ramo,e.avg))return e.dias>=0&&e.dias<=1
    ?`Vas ${fmtNotaRamo(e.ramo,e.avg)} en el ramo y es ${e.dias===0?'hoy':'mañana'}: repasa lo esencial.`
    :`Vas ${fmtNotaRamo(e.ramo,e.avg)} en el ramo: conviene prepararla con tiempo.`;
  const peso=pesoEventoAgenda(e);
  if(peso!==null&&peso>=30)return `Define ${pesoTexto(peso)}% del ramo.`;
  return focoAgendaCopy(e);
}

// `corto` es para las filas: el nombre de la evaluación ya va debajo, y con el
// del grupo la etiqueta se caía a una línea propia, sola a la derecha.
function pesoEventoAgendaTexto(e,corto=false){
  const peso=pesoEventoAgenda(e);
  return peso===null?`Parte del ${pesoTexto(Number(e.cat.peso)||0)}%${corto?'':` de ${esc(e.cat.nombre)}`}`:`${pesoTexto(peso)}% del ramo`;
}

// La cifra es el promedio de TODO lo pendiente, no una meta de esta prueba.
// Conserva la elegibilidad del aviso anterior y usa el medidor de la app.
function medidorRamoAgendaHTML(e){
  if(!Number.isFinite(e.necesita)||!alertaRamoAgendaHTML(e))return '';
  const exigencia=exigenciaNotaNecesaria(e.necesita);
  const imposible=e.necesita>escalaNotas().max;
  const cifra=imposible?'—':nfNecesaria(Math.max(escalaNotas().min,e.necesita));
  const lectura=imposible?'Lo pendiente no alcanza para aprobar el ramo':`Necesitas ${cifra} promedio en lo pendiente para aprobar el ramo`;
  return `<div class="ag-need" role="img" aria-label="${esc(lectura)}. ${exigencia.palabra}.">
    <span class="ag-need-context" aria-hidden="true"><strong>En lo pendiente</strong><span>Para llegar al ${notaDeAprobar()}</span></span>
    <span class="ag-need-meter" aria-hidden="true">${htmlMedidorNota(imposible?escalaNotas().max:e.necesita)}
      <span class="ag-need-value" style="color:${esc(exigencia.color)}"><strong>${cifra}</strong><small>${exigencia.palabra}</small></span>
    </span>
  </div>`;
}

function agendaDestacadaHTML(e,posicion){
  if(!e)return '';
  const f=formatEventDate(e.fecha);
  const foco=agendaOrdenActual==='fecha'?'Próxima evaluación':agendaOrdenActual==='peso'?'Mayor peso':'Tu foco ahora';
  const medidor=e.mostrarAlerta?medidorRamoAgendaHTML(e):'';
  return `<button type="button" class="ag-priority-card ${e.nivel}" style="--ag-course:${esc(e.ramo.color)}">
    <span class="ag-priority-rank">${posicion===0?foco:'Siguiente'}</span>
    <div class="ag-priority-name">${esc(nombreEventoAgenda(e))}</div>
    <div class="ag-priority-course"><span class="ag-ramo-dot" style="background:${esc(e.ramo.color)}" aria-hidden="true"></span>${esc(e.ramo.nombre)}</div>
    <div class="ag-priority-date">${cuandoTexto(e.dias)} <span>· ${f.day} ${f.mon}${e.hora?' · '+esc(e.hora):''}${salaVisible(e)?' · '+esc(salaVisible(e)):''}</span></div>
    <span class="ag-priority-weight">${pesoEventoAgendaTexto(e)}</span>
    ${medidor}
  </button>`;
}

function agendaEventoKey(e){
  // Una categoría puede traer varias notas con fecha propia. La categoría sola
  // no alcanza como llave: dos casos distintos compartirían el mismo panel y
  // los atributos aria dejarían de apuntar a un detalle único.
  return `${e.ramo.id}--${e.cat.id}--${e.nota?.id||'categoria'}`.replace(/[^a-zA-Z0-9_-]/g,'-');
}

// La Agenda conoce la nota necesaria como promedio de TODO lo pendiente. Si
// quedan varias evaluaciones, presentarla como "la nota que necesitas aquí"
// sería una precisión falsa: depende de cómo le vaya en las demás.
function referenciaEvaluacionAgenda(e){
  if(e.estadoAgenda==='con_nota'||e.pending===false){
    const nota=avgPond(e.notas);
    // Con una sola nota, el detalle dice lo mismo que la fila: la nota como se
    // escribió (3,95 no pasa a 4,0) o su concepto. El promedio queda con fmt.
    const notaUnica=e.notas.length===1?e.notas[0]:null;
    return nota===null?{
      titulo:'Evaluación registrada',
      texto:'Abre el ramo para revisar cómo quedó anotada.',
    }:{
      titulo:`Nota registrada: ${notaUnica?textoCalificacionNota(notaUnica):fmt(nota)}`,
      texto:'Ya cuenta en el promedio actual del ramo.',
    };
  }
  const descarte=reglaDescarteConCantidadAbierta(e.ramo);
  if(descarte)return {
    titulo:'Todavía no hay una meta exacta',
    texto:`Depende de cuántas notas entren en ${descarte.nombre}.`,
  };
  if(e.necesita===null)return {
    titulo:'Todavía no hay una meta calculable',
    texto:'Completa las ponderaciones del ramo para estimar cuánto necesitas.',
  };
  if(e.necesita>escalaNotas().max)return {
    titulo:'No alcanza solo con lo pendiente',
    texto:'Abre el ramo para revisar alternativas y reglas de aprobación.',
  };
  if(e.necesita<=escalaNotas().min)return {
    titulo:'Tienes margen para aprobar',
    texto:'Incluso un promedio bajo en lo pendiente mantiene el ramo sobre '+notaDeAprobar()+'.',
  };
  return {
    titulo:`${nfNecesaria(e.necesita)} para aprobar`,
    texto:`Necesitas ${nfNecesaria(e.necesita)} promedio en lo pendiente para llegar a ${notaDeAprobar()}.`,
  };
}

function siguienteEvaluacionAgenda(actual,pendientes){
  const cronologia=ordenarAgenda(pendientes,'fecha');
  const indice=cronologia.findIndex(e=>agendaEventoKey(e)===agendaEventoKey(actual));
  if(indice>=0)return cronologia[indice+1]||null;
  // Las rendidas no pertenecen a la lista de pendientes, pero desde su detalle
  // todavía conviene saber cuál es la próxima cosa que sí queda por preparar.
  if(!actual.fecha)return cronologia[0]||null;
  // Mismo criterio que la lista: sin hora queda al final de su día.
  return cronologia.find(e=>compararFechaAgenda(e,actual)>0)||null;
}

function detalleEvaluacionAgendaHTML(e,pendientes){
  const referencia=referenciaEvaluacionAgenda(e);
  const siguiente=siguienteEvaluacionAgenda(e,pendientes);
  const key=agendaEventoKey(e);
  const despues=siguiente?{
    titulo:nombreEventoAgenda(siguiente),
    texto:`${cuandoTexto(siguiente.dias)} · ${siguiente.ramo.nombre}`,
  }:{
    titulo:'Nada más agendado',
    // Con nota ya no es pendiente: decir «la última pendiente» se contradice.
    // El texto de las rendidas sigue siendo cierto aunque haya pendientes antes.
    texto:e.estadoAgenda==='con_nota'||e.pending===false
      ?'No hay evaluaciones pendientes con fecha después de esta.'
      :'Es la última evaluación pendiente con fecha.',
  };
  return `<div class="ag-event-detail" id="ag-detail-${key}" role="region" aria-labelledby="ag-trigger-${key}" hidden>
    <div class="ag-event-detail-block">
      <span class="ag-event-detail-label">Tu referencia</span>
      <strong>${esc(referencia.titulo)}</strong>
      <span>${esc(referencia.texto)}</span>
    </div>
    <div class="ag-event-detail-block">
      <span class="ag-event-detail-label">Después</span>
      <strong>${esc(despues.titulo)}</strong>
      <span>${esc(despues.texto)}</span>
    </div>
    <div class="ag-event-acciones">${e.estadoAgenda==='con_nota'||e.pending===false?'':`<button type="button" class="ag-event-course" data-agenda-action="cambiar-fecha" data-ramo-id="${esc(e.ramo.id)}" data-cat-id="${esc(e.cat.id)}" data-nota-id="${esc(e.nota?.id||'')}">Cambiar fecha</button>`}<button type="button" class="ag-event-course" data-agenda-action="ver-ramo" data-ramo-id="${esc(e.ramo.id)}">Ver ramo</button></div>
  </div>`;
}

function agendaEventoHTML(e,contenido,pendientes,tipo='row'){
  const key=agendaEventoKey(e);
  return `<div class="ag-event ag-event-${tipo}" data-agenda-key="${key}">
    ${contenido}
    <span class="ag-event-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 10 4 4 4-4"/></svg></span>
    ${detalleEvaluacionAgendaHTML(e,pendientes)}
  </div>`;
}

function agendaRendidaHTML(e){
  const a=avgPond(e.notas);
  const notaUnica=e.notas.length===1?e.notas[0]:null;
  const f=e.fecha?formatEventDate(e.fecha):null;
  return `<button type="button" class="ag-row done" style="--ag-course:${esc(e.ramo.color)}">
    <span class="ag-row-bar" style="background:${esc(e.ramo.color)}"></span>
    <div class="ag-row-main">
      <div class="ag-row-top"><span class="ag-row-when done">${f?`${f.day} ${f.mon}${e.hora?' · '+esc(e.hora):''}`:'Sin fecha'}</span><span class="ag-row-peso">${pesoEventoAgendaTexto(e,true)}</span></div>
      <div class="ag-row-name">${esc(nombreEventoAgenda(e))}</div>
      <div class="ag-row-sub"><span class="ag-ramo-dot" style="background:${esc(e.ramo.color)}"></span>${esc(e.ramo.nombre)}</div>
    </div>
    ${a!==null?`<span class="ramo-nota ${colorClass(a)}" style="--grade-color:${getColor(a)};min-width:auto;font-size:1.1875rem;">${notaUnica?textoCalificacionNota(notaUnica):fmtPromedio(a)}</span>`:""}
    <span class="chevron-r">›</span>
  </button>`;
}

function agendaRendidasHTML(items,pendientes){
  if(!items.length)return '';
  const lista=visibles=>`<div class="seccion-lista ag-rendidas-list">${visibles.map(e=>agendaEventoHTML(e,agendaRendidaHTML(e),pendientes,'done')).join('')}</div>`;
  // Con una sola no hay nada que desplegar: un control que no cambia nada
  // confunde (HIG, Disclosure controls). Igual que «Después» y «Pendientes».
  if(items.length===1)return `<section class="ag-rendidas">
    <div class="ag-list-hd"><span class="section-hd-title">Ya rendidas</span><span class="ag-count">1</span></div>
    ${lista(items)}
  </section>`;
  const visibles=agendaRendidasAbiertas?items:items.slice(0,1);
  return `<section class="ag-rendidas">
    <button type="button" class="ag-rendidas-toggle" data-agenda-action="toggle-rendidas" aria-expanded="${agendaRendidasAbiertas?'true':'false'}">
      <span class="section-hd-title">Ya rendidas</span><span class="ag-count">${items.length}</span>
      <span class="ag-rendidas-hint">${agendaRendidasAbiertas?'Ver menos':'Ver todas'}</span>
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
    </button>
    ${lista(visibles)}
  </section>`;
}
