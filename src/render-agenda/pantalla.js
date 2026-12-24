let agendaReloj=null;
function programarRelojAgenda(eventos,ahora){
  clearTimeout(agendaReloj);
  if(currentTab!=='agenda'||document.visibilityState!=='visible')return;
  const hoy=fechaHorarioChile(ahora),manana=sumarDiasAgenda(hoy,1);
  // En el cambio al horario de verano, el día empieza a la 01:00.
  const cambioDeDia=instanteHorarioChile(manana,'00:00')||instanteHorarioChile(manana,'01:00');
  const proximos=eventos.filter(e=>e.fecha===hoy&&e.pending&&horaHorarioValida(e.hora))
    .map(e=>Date.parse(instanteHorarioChile(e.fecha,e.hora)))
    .filter(ms=>ms>ahora.getTime());
  const cambio=Math.min(Date.parse(cambioDeDia),...proximos);
  if(!Number.isFinite(cambio)||cambio<=ahora.getTime())return;
  agendaReloj=setTimeout(()=>{
    if(currentTab==='agenda'&&document.visibilityState==='visible')renderAgenda();
  },cambio-ahora.getTime());
}

if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('visibilitychange',()=>{
  if(currentTab==='agenda'&&document.visibilityState==='visible')renderAgenda();
});

function renderAgenda(){return pintarConMemoria(dibujarAgenda);}
function dibujarAgenda(){
  // Entre semestres, en la app, esta pestaña es «Arma tu horario» (arma-tu-horario.js).
  if(typeof pintarArmaHorario==='function'&&pintarArmaHorario())return;
  const body=document.getElementById("agenda-body");if(!body)return;
  const ahora=new Date(),eventos=agendaEvents();
  programarRelojAgenda(eventos,ahora);
  activarAccionesAgenda(body);
  agendaDetalleAbierto=null;
  // Las fechas de compañeros se piden al entrar y después cada 15 minutos (al
  // minuto si falló); al llegar con algo, se repinta una vez.
  if(fechasCompartidasVencidas())cargarFechasCompartidas().then(hay=>{if(hay)renderAgenda();});
  // Evaluaciones | Horario (horario-semana.js). Evaluaciones es la lista de
  // siempre, con el mes arriba si se pide; el profesor ve solo la lista.
  const vista=typeof pintarVistaAgenda==='function'?pintarVistaAgenda():'lista';
  // El título, el resumen y «Calendario» no cambian al pasar de una vista a
  // otra (Lucas, 2026-11-21: «está mezclado y es difícil entenderlo»). Cada
  // vista pinta solo su cuerpo.
  encabezadoAgenda(ahora,eventos);
  if(vista==='horario'){renderHorarioSemana(body,ahora);return;}
  renderListaAgenda(body,vista==='evaluaciones',ahora,eventos);
}
// El resumen de arriba habla siempre de evaluaciones, en las tres vistas.
function resumenAgendaTexto(ahora=new Date(),events=agendaEvents()){
  const listaPendientes=pendientesDeAgenda(ahora),rendidas=agendaRendidas();
  if(events.length===0&&listaPendientes.length===0&&rendidas.length===0)return '';
  if(events.length===0)return listaPendientes.length?`${listaPendientes.length} pendiente${listaPendientes.length!==1?'s':''}`:'Todo al día';
  const pendientesEv=events.map(e=>({...e,estadoAgenda:estadoEventoAgenda(e,undefined,ahora)})).filter(e=>e.estadoAgenda!=='con_nota');
  const porVenir=pendientesEv.filter(e=>e.estadoAgenda==='por_venir');
  const fechasPasadas=pendientesEv.filter(e=>e.estadoAgenda==='esperando_nota'||e.estadoAgenda==='requiere_revision');
  const fechasPorRevisar=fechasPasadas.filter(e=>e.estadoAgenda==='requiere_revision');
  // «18 pendientes · 1 por venir» no decía qué faltaba: se separa lo que solo
  // espera la nota, lo que no tiene fecha y lo demás (recorrecciones).
  if(listaPendientes.length>0){
    const cuenta=tipo=>listaPendientes.filter(p=>p.tipo===tipo).length;
    const sinNota=cuenta('sin-nota'),sinFecha=cuenta('sin-fecha'),otros=listaPendientes.length-sinNota-sinFecha;
    return [porVenir.length?`${porVenir.length} por venir`:'',sinNota?`${sinNota} sin nota`:'',sinFecha?`${sinFecha} sin fecha`:'',
      otros?`${otros} pendiente${otros!==1?'s':''}`:''].filter(Boolean).join(' · ');
  }
  if(porVenir.length===0&&fechasPasadas.length===0)return 'Todo al día';
  if(porVenir.length===0)return `${fechasPasadas.length} fecha${fechasPasadas.length!==1?'s':''} pasada${fechasPasadas.length!==1?'s':''} sin nota`;
  const prox=porVenir[0];
  const partes=[`${porVenir.length} por venir`,`la próxima ${cuandoTexto(diasHasta(prox.fecha,ahora)).toLowerCase()}${horaHorarioValida(prox.hora)?' a las '+prox.hora:''}`];
  if(fechasPasadas.length)partes.push(`${fechasPasadas.length} sin nota`);
  if(fechasPorRevisar.length)partes.push(`${fechasPorRevisar.length} por revisar`);
  return partes.join(' · ');
}
function encabezadoAgenda(ahora=new Date(),eventos=agendaEvents()){
  const titulo=document.getElementById('agenda-title'),sub=document.getElementById('agenda-sub');
  if(titulo)titulo.textContent='Qué se viene';
  if(sub)sub.textContent=resumenAgendaTexto(ahora,eventos);
  // Importar fechas sirve justo cuando la Agenda aún no tiene ninguna. El menú
  // decide cuáles opciones de salida aplican; esconder el acceso lo volvería
  // inaccesible para su caso principal.
  const expBtn=document.getElementById('agenda-export-btn');
  if(expBtn)expBtn.style.display='block';
}
// El mes es opcional: abierto empujaba «Tus prioridades» fuera de la pantalla.
const CLAVE_MES_AGENDA='gh_agenda_mes';
// En computador hay una columna libre a la derecha: ahí parte a la vista, salvo
// que la persona lo haya ocultado.
let agendaMesVisible=(()=>{try{const v=localStorage.getItem(CLAVE_MES_AGENDA);if(v!==null)return v==='1';}catch(e){return false;}
  return typeof matchMedia==='function'&&!enAppNativa()&&matchMedia('(min-width:1200px)').matches;})();
function renderListaAgenda(body,conMes=false,ahora=new Date(),events=agendaEvents()){
  // La grilla del mes va arriba de la lista, si se pidió; sin fechas no hay grilla.
  const mesPosible=conMes&&typeof mesAgendaHTML==='function'&&events.length>0;
  const mes=mesPosible&&agendaMesVisible?mesAgendaHTML(ahora):'';
  if(conMes&&typeof accionVistaAgenda==='function')accionVistaAgenda(mesPosible?`<button type="button" class="agenda-vista-accion" data-agenda-mes-toggle aria-expanded="${agendaMesVisible}">${agendaMesVisible?'Ocultar mes':'Ver mes'}</button>`:'',()=>{
    agendaMesVisible=!agendaMesVisible;
    try{localStorage.setItem(CLAVE_MES_AGENDA,agendaMesVisible?'1':'0');}catch(e){}
    renderAgenda();
    document.querySelector('#agenda-vista [data-agenda-mes-toggle]')?.focus();
  });
  // Tres grupos para la pantalla ancha: prioridades a la izquierda; mes y lo
  // demás a la derecha. En el celular no dibujan caja (display:contents).
  const pintar=(principal,lado='')=>{
    const cal=typeof calendarioAcademicoHTML==='function'?calendarioAcademicoHTML(ahora):'';
    body.innerHTML=mes+(principal?`<div class="ag-col-principal">${principal}</div>`:'')+(lado||cal?`<div class="ag-col-lado">${lado}${cal}</div>`:'');
    if(mes)enlazarMesAgenda(body);
  };
  const sinFecha=agendaSinFecha();
  const rendidas=agendaRendidas();
  const listaPendientes=pendientesDeAgenda(ahora);

  if(events.length===0&&listaPendientes.length===0&&rendidas.length===0){
    const hayRamos=S.ramos.length>0;
    const primerRamo=hayRamos?S.ramos[0]:null;
    const primeraSinFecha=sinFecha[0];
    const title=primeraSinFecha?"Anota tu primera fecha":hayRamos?"Agrega tus evaluaciones":"Agrega tu primer ramo";
    const desc=primeraSinFecha
      ? `Tienes ${sinFecha.length} ${sinFecha.length===1?'evaluación sin fecha':'evaluaciones sin fecha'}. Puedes partir por ${esc(primeraSinFecha.cat.nombre)}.`
      : hayRamos
      ? "Registra tus pruebas, entregas y exámenes para organizarlos acá."
      : "Después podrás poner fecha a tus evaluaciones y ver qué se viene.";
    const ctaLabel=primeraSinFecha?"Poner primera fecha":hayRamos?"Agregar evaluación":"Agregar mi primer ramo";
    const ctaAction=primeraSinFecha?'agregar-fecha':hayRamos?'agregar-evaluacion':'agregar-ramo';
    const ctaRamo=hayRamos?` data-ramo-id="${esc(primerRamo.id)}"`:'';
    pintar(`
      <div class="ag-empty">
        <div class="ag-empty-icon" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 16h40"/><path d="M12 32h40"/><path d="M12 48h26"/>
            <circle cx="6" cy="16" r="2.4" fill="currentColor" stroke="none"/>
            <circle cx="6" cy="32" r="2.4" fill="currentColor" stroke="none"/>
            <circle cx="6" cy="48" r="2.4" fill="currentColor" stroke="none"/>
          </svg>
        </div>
        <div class="ag-empty-title">${title}</div>
        <div class="ag-empty-desc">${desc}</div>
        <button type="button" class="ag-empty-cta" data-agenda-action="${ctaAction}"${ctaRamo}>${ctaLabel}</button>
      </div>`);
    return;
  }

  if(events.length===0){
    pintar('',agendaPendientesHTML(listaPendientes,ahora)+agendaRendidasHTML(rendidas,[]));
    activarDetallesAgenda(body);
    return;
  }

  const eventosPendientes=events.filter(e=>e.pending).map(withPriority);
  // Hoy y mañana también: son lo más próximo y van en "Tus prioridades".
  const porVenir=eventosPendientes.filter(e=>e.estadoAgenda==='por_venir');
  const ordenadas=ordenarAgenda(porVenir,agendaOrdenActual);

  // Las prioridades van siempre arriba; Pendientes, debajo y plegado.
  let html='';

  // Las dos primeras se leen antes de escanear la lista. El orden elegido
  // también decide cuáles son: "Recomendado" usa la mezcla académica existente;
  // Fecha y Peso son overrides explícitos del estudiante.
  if(porVenir.length>0){
    const destacadas=destacadasAgenda(porVenir,agendaOrdenActual);
    // El aviso del ramo va en su primera aparición, sea tarjeta o fila.
    const ramosConAviso=new Set();
    destacadas.forEach(e=>{e.mostrarAlerta=!ramosConAviso.has(e.ramo.id);ramosConAviso.add(e.ramo.id);});
    const restantes=ordenadas.slice(destacadas.length);
    // Las dos iban lado a lado, en mitades iguales. En 375px esa mitad no
    // alcanzaba para el contenido: "Métodos Matemáti", "es lo que más te
    // convie…". Y sobre todo, dos cosas del mismo tamaño no son una jerarquía:
    // si las dos gritan igual, el estudiante tiene que leer las dos para saber
    // cuál es primero. Ahora la primera ocupa el ancho y la segunda va debajo,
    // más contenida — se ve cuál manda antes de leer nada.
    // El orden va en la misma línea del título, como pestañas de texto
    // (Lucas, 2026-11-03: la cápsula grande no calzaba con el resto).
    html+=`<div class="ag-list-hd ag-priority-heading"><span class="section-hd-title">Tus prioridades</span>${agendaOrdenHTML(agendaOrdenActual)}</div><div class="seccion-lista ag-priority-stack">${destacadas.map((e,i)=>agendaEventoHTML(e,agendaDestacadaHTML(e,i),porVenir,i===0?'priority':'priority-sec')).join('')}</div>`;
    if(typeof ofertaAvisosHTML==='function')html+=ofertaAvisosHTML();
    if(conMes&&typeof tarjetaPlanEstudio==='function')html+=tarjetaPlanEstudio(ahora,events);
    // La alerta de "necesitas X para aprobar" es del ramo, no de la evaluación:
    // se muestra solo en la más prioritaria de cada ramo para no repetirla.
    const ramosVistos=new Set(destacadas.map(e=>e.ramo.id));
    restantes.forEach(e=>{
      e.mostrarAlerta=!ramosVistos.has(e.ramo.id);
      ramosVistos.add(e.ramo.id);
    });
    if(restantes.length){
      const ocultas=Math.max(0,restantes.length-AGENDA_RESTANTES_VISIBLES);
      const plegada=!agendaRestantesAbiertas&&ocultas>0;
      // Plegada se dibujan cuatro: tres enteras y la siguiente a medio salir,
      // borrosa. No es un decorado ni una copia: es la fila de verdad, con su
      // markup normal y una clase encima. Anidarla dentro de un botón dejaba el
      // contenido vacío y sacaba su detalle fuera de la lista.
      const visibles=plegada?restantes.slice(0,AGENDA_RESTANTES_VISIBLES+1):restantes;
      html+=`<div class="ag-list-hd ag-rest-heading"><span class="section-hd-title">Después</span><span class="ag-count">${restantes.length}</span>${
        agendaRestantesAbiertas&&ocultas>0
          ? `<button type="button" class="ag-rest-toggle" data-agenda-action="toggle-restantes">Ver menos</button>`
          : ''}</div>`;
      html+=`<div class="seccion-lista ag-rest-list${plegada?' plegada':''}">${
        visibles.map((e,i)=>{
          const fantasma=plegada&&i===AGENDA_RESTANTES_VISIBLES;
          const fila=agendaEventoHTML(e,agendaItemHTML(e,medidorRamoAgendaHTML),porVenir);
          // La asomada no se toca ni se lee: el botón de abajo es el que despliega.
          return fantasma?fila.replace('class="ag-event ','inert aria-hidden="true" class="ag-event ag-event-fantasma '):fila;
        }).join('')}`;
      if(plegada){
        html+=`<button type="button" class="ag-rest-ver" data-agenda-action="toggle-restantes">Ver ${ocultas} más</button>`;
      }
      html+=`</div>`;
    }
  } else if(!listaPendientes.length){
    html+=`<div class="ag-alldone">
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      <div><div class="ag-alldone-t">Nada pendiente.</div><div class="ag-alldone-s">Todas tus evaluaciones con fecha ya están rendidas.</div></div>
    </div>`;
  }

  pintar(html,agendaPendientesHTML(listaPendientes,ahora)+agendaRendidasHTML(rendidas,porVenir));
  activarDetallesAgenda(body);
}
