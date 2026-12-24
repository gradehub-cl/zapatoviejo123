
// ─── PRIORIDAD DE EVALUACIONES ───────────────────────────────────────────────
// La lista no ordena solo por fecha: pondera urgencia × peso × riesgo del ramo.
// Un examen de 40% en 5 días importa más que un control de 5% mañana.

function diasHasta(iso,ahora=new Date()){
  return (Date.parse(iso)-Date.parse(fechaHorarioChile(ahora)))/86400000;
}

// La hora desconocida queda al final de su propio día.
function compararFechaAgenda(a,b){
  const hora=e=>horaHorarioValida(e.hora)?e.hora:'24:00';
  return a.fecha.localeCompare(b.fecha)||hora(a).localeCompare(hora(b));
}

// Cuánto necesita el estudiante en lo que le queda para aprobar el ramo (o null)
function reglaDescarteConCantidadAbierta(ramo){
  return (ramo.categorias||[]).find(c=>c.dropLowest&&!Number.isInteger(c.slots))||null;
}
// Convierte una nota recién ingresada en una consecuencia académica concreta.
// El cálculo habla solo de lo que queda pendiente y respeta compuertas activas.
// `antes` es el promedio previo: si se ve distinto, el aviso dice de cuánto a cuánto.
// Los dos momentos buenos de un ramo: lo aprobaste, o ya no hay nota pendiente
// que te lo quite. Antes, pasar un ramo decía «ramo completamente evaluado».
// «Asegurado» lo decide el modelo de notas sombra, que comprueba el mínimo de la
// escala con la pauta completa y calla si hay reglas que no representa. Un ramo
// con laboratorio vinculado queda fuera: ahí decide una de sus partes.
function logroRamo(r){
  const nota=ramoAvg(r);
  if(nota===null||partesDelVinculo(r)||!notaAprobadaRamo(r,nota))return null;
  if(notaRegistradaRamo(r)!==null||ramoCompletamenteEvaluado(r))return {tipo:'aprobado',texto:`Aprobaste ${r.nombre} con un ${fmtNotaRamo(r,nota)}`};
  const m=modeloNotasSombra(r);
  return m&&m.estado==='ya'?{tipo:'asegurado',texto:`Ya aprobaste ${r.nombre}`,detalle:`aunque saques ${textoNotaSombra(m.minimo)} en lo que queda`}:null;
}
function lecturaDespuesDeNota(ramo,antes=null){
  const desdeInicio=typeof consumirEntradaNotaInicio==='function'&&consumirEntradaNotaInicio(ramo);
  const avg=ramoAvg(ramo);
  if(avg===null)return 'Nota guardada';
  if(notaRegistradaRamo(ramo)!==null)return `Nota guardada · final oficial ${fmtNotaRamo(ramo,avg)}`;
  const ahora=fmtNotaRamo(ramo,avg),previo=antes===null?ahora:fmtNotaRamo(ramo,antes);
  const vas=`Vas ${ahora}${previo===ahora?'':` (antes ${previo})`}`;
  const gate=gatesActivas(ramo)[0];
  if(gate&&gate.conteo)return `${gate.resumen} · nota topada en ${fmtPromedio(gate.cap)}`;
  if(gate)return `${gate.nombre} quedó en ${fmtPromedio(gate.actual)} · nota topada en ${fmtPromedio(gate.cap)}`;
  const sueltas=notasPorUbicar(ramo);
  if(sueltas.length)return `${vas}, sin ${nombreSueltas(sueltas)} · ubícala${sueltas.length>1?'s':''} para saber cuánto necesitas`;
  const delLab=sueltasDelVinculado(ramo);
  if(delLab)return `${vas} · ubica ${nombreSueltas(delLab.notas)} en ${delLab.ramo.nombre} para saber cuánto necesitas`;
  const descarteAbierto=reglaDescarteConCantidadAbierta(ramo);
  if(descarteAbierto)return `${vas} · la nota mínima depende de los próximos ${descarteAbierto.nombre.toLowerCase()}`;
  const necesita=notaNecesaria(ramo),logro=logroRamo(ramo);
  if(logro)return logro.detalle?`${logro.texto}, ${logro.detalle}`:logro.texto+(previo===ahora?'':` (antes ${previo})`);
  if(necesita===null)return `${vas} · ramo completamente evaluado`;
  if(necesita>escalaNotas().max)return `${vas} · ya no alcanza solo con lo pendiente`;
  // Todo lo que agregó ya tiene nota, pero al ramo le faltan ponderaciones: no
  // está terminado, y pedir una nota «en lo pendiente» no diría en qué.
  const sinDeclarar=calculoRamo.pesoSinDeclarar(ramo);
  if(sinDeclarar&&estadoParaNotaNecesaria(ramo).pendiente*100<=sinDeclarar+1e-6)
    return `${vas} · falta agregar el ${pesoTexto(sinDeclarar)}% del ramo`;
  if(notaNecesariaCondicional(ramo))return `${vas} · con ${nfNecesaria(necesita)} en cada evaluación pendiente llegas al ${notaDeAprobar()}`;
  if(necesita<=escalaNotas().min)return `${vas} · tienes margen para aprobar`;
  if(desdeInicio)return `Ahora necesitas ${nfNecesaria(necesita)} en lo que queda para aprobar`;
  if(nivelNota(notaFinalOficial(avg,ramo),true)==='good'&&necesita<=escalaNotas().aprueba)return `${vas} · buen margen en lo pendiente`;
  return `${vas} · necesitas ${nfNecesaria(necesita)} en lo pendiente para aprobar`;
}

// Hasta dónde llega "ahora". Un mes es lo que alguien alcanza a preparar y
// reorganizar; más allá, saber que un ramo va mal no cambia qué haces hoy.
const HORIZONTE_FOCO=30;

// Seis semanas cubren una demora académica larga sin convertir el resto del
// semestre en una espera silenciosa. Después de 42 días, la Agenda no asume
// que se rindió: pide revisar si falta la nota o si la fecha quedó obsoleta.
const DIAS_PARA_REVISAR_FECHA=42;

// La fecha describe cuándo estaba agendada una evaluación, no demuestra que se
// haya rendido. Una fecha pasada sin nota sigue pendiente para los cálculos,
// pero en la Agenda es otra clase de pendiente: espera confirmación o la nota,
// no compite con lo que todavía se puede estudiar.
function estadoEventoAgenda(e,dias,ahora=new Date()){
  if(!e.pending)return 'con_nota';
  const d=Number.isFinite(dias)?dias:diasHasta(e.fecha,ahora);
  if(d<-DIAS_PARA_REVISAR_FECHA)return 'requiere_revision';
  if(d<0)return 'esperando_nota';
  if(d===0&&horaHorarioValida(e.hora)){
    const instante=instanteHorarioChile(e.fecha,e.hora);
    const {hour,minute}=partesHorarioChile(ahora);
    const paso=instante?Date.parse(instante)<=ahora.getTime():e.hora<=hour+':'+minute;
    if(paso)return 'esperando_nota';
  }
  return 'por_venir';
}

// Recomendado prioriza APROBAR los ramos (Lucas, 2026-11-19). Antes el riesgo
// solo sumaba desde un 5,0 necesario, así que un ramo al que le bastaba un 2,4
// valía lo mismo que uno que pedía un 4,0, y ganaba la prueba que pesaba más.
// Ahora la nota que necesitas en lo pendiente (N) modula de forma continua:
// N=4,0 es neutro; bajo eso la evaluación cede (2,4 → ×0,53; con margen, ×0,3)
// y sobre eso sube hasta ×2 con N=7,0. Sin N calculable, neutro.
const FACTOR_APROBAR_MIN=0.3,FACTOR_APROBAR_MAX=2;
// N se lleva a la escala común para que en la USM un 20 y un 80 no queden
// los dos topados en 7 y con la misma prioridad.
function factorAprobar(necesita){
  if(!Number.isFinite(necesita))return 1;
  const n=Math.min(7,Math.max(1,notaEnEscalaComun(necesita)));
  if(n<=4)return Math.pow(FACTOR_APROBAR_MIN,(4-n)/3);
  return 1+(FACTOR_APROBAR_MAX-1)*(n-4)/3;
}

function withPriority(e){
  const ahora=new Date(),dias=diasHasta(e.fecha,ahora);
  const peso=pesoEventoAgenda(e)||0;
  const avg=ramoAvg(e.ramo);
  const necesita=notaNecesaria(e.ramo);
  const estadoAgenda=estadoEventoAgenda(e,dias,ahora);

  // Una fecha pasada sin nota no desaparece, pero tampoco puede ser "Tu foco
  // ahora": la nota suele llegar días después y la prueba puede haberse movido.
  // Todo evento por venir queda por encima, incluso si pesa poco o está lejos.
  if(estadoAgenda==='esperando_nota'||estadoAgenda==='requiere_revision'){
    const nivel=estadoAgenda==='requiere_revision'?'revision':'espera';
    return {...e,dias,score:-1000+dias,nivel,estadoAgenda,avg,necesita};
  }

  // Urgencia: decae de forma CONTINUA, con vida media de tres semanas.
  //
  // Antes eran tramos, y el último —"más de 30 días"— metía en la misma bolsa
  // algo a cinco semanas y algo a cuatro meses. Ahí el tiempo dejaba de existir
  // y entre dos evaluaciones lejanas solo competía el peso: un examen de 30% en
  // diciembre le ganaba a una interrogación de 15% en septiembre.
  const urgencia=100*Math.pow(2,-dias/21);

  // Un ramo que ya no se puede aprobar no compite por "Tu foco ahora"
  // (Lucas, 2026-10-20): su riesgo no suma y su puntaje baja. Sigue en la
  // Agenda, pero el tiempo se va primero a lo que todavía se puede salvar.
  const imposible=necesita!==null&&necesita>escalaNotas().max;
  // Riesgo por tramos: solo decide el color de la barra (`nivel`). El orden
  // usa `factorAprobar`, que es continuo.
  let riesgo=0;
  if(avg!==null){
    if(!notaAprobadaRamo(e.ramo,avg))riesgo=45;
    else if(nivelRamo(e.ramo,avg)==='warn')riesgo=20;
  }
  // Si necesita una nota alta en lo que queda, es una alerta real
  if(necesita!==null){
    if(notaEnEscalaComun(necesita)>6.0)riesgo+=30;
    else if(notaEnEscalaComun(necesita)>5.0)riesgo+=15;
  }

  // Lo que cuesta aprobar reordena. Bajar prioridad vale siempre; subirla,
  // solo dentro del horizonte que uno puede preparar: avisar de un examen a
  // cuatro meses porque el ramo va mal es volver a poner algo lejano en el
  // lugar de "ahora".
  const enHorizonte=dias>=0&&dias<=HORIZONTE_FOCO;
  const aprobar=factorAprobar(necesita);
  const factor=(imposible||!enHorizonte)?Math.min(1,aprobar):aprobar;

  // Los tres factores se MULTIPLICAN, no se suman, y ese es el arreglo de
  // fondo. Sumando, `peso*1.2` valía 36 puntos fijos para un 30%: como la
  // urgencia tiende a cero con el tiempo, el peso terminaba ganando siempre si
  // la evaluación estaba lo bastante lejos. Multiplicando, la cercanía manda y
  // el peso y el riesgo modulan: un 30% pesa un 30% más que un 0%, esté donde
  // esté, pero nunca convierte diciembre en "ahora".
  const score=urgencia*(1+peso/100)*factor*(imposible?0.25:1);

  // Nivel legible para el color de la barra. Va por DÍAS y no por el valor de
  // `urgencia`: los cortes viejos (85, 35) eran los escalones de la escala
  // anterior, y con la curva continua "urgencia>=85" pasó de significar dos
  // días a significar cinco sin que nadie lo decidiera. Los umbrales en días
  // son los mismos de antes, ahora escritos como lo que siempre fueron.
  let nivel='baja';
  if(dias<=2&&peso>=20)nivel='critica';
  else if(riesgo>=45||dias<=2)nivel='alta';
  else if(dias<=14||peso>=30)nivel='media';

  return {...e,dias,score,nivel,estadoAgenda,avg,necesita};
}

function cuandoTexto(dias){
  if(dias<0)return dias===-1?'Ayer':`Hace ${Math.abs(dias)} días`;
  if(dias===0)return 'Hoy';
  if(dias===1)return 'Mañana';
  if(dias<=13)return `En ${dias} días`;
  // Hasta ocho semanas se cuenta en semanas. Con meses redondeados desde el
  // día 31, 44 días decían «En 1 mes» y 46 «En 2 meses»: una diferencia de
  // dos días se leía como un mes entero, justo en la recta final del semestre.
  if(dias<=59){const sem=Math.round(dias/7);return `En ${sem} semana${sem!==1?'s':''}`;}
  const m=Math.round(dias/30.44);return `En ${m} meses`;
}

// El aviso del ramo en la Agenda: ramo bajo 4,0, nota exigente en lo pendiente
// o que ya no alcanza. Lo usan las filas y las tarjetas de prioridad, y se
// pinta UNA vez por ramo, en su primera aparición (ver renderAgenda): antes
// solo lo tenían las filas, y un ramo en riesgo que estaba en prioridades lo
// decía en gris mientras otro lo decía en rojo.
// Bajo este porcentaje del ramo, una evaluación «pesa poco» (Lucas, 2026-10-22).
const EVALUACION_PESA_POCO=10;
function alertaRamoAgendaHTML(e){
  const icono='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".8" fill="currentColor"/></svg>';
  const caja=(tono,texto)=>`<div class="ag-alert ${tono}">${icono}${texto}</div>`;
  // Textos y tonos de Lucas (2026-10-20).
  //
  // La GRAVEDAD sale de N, el promedio que necesitas en todo lo pendiente: es
  // lo realista. Si saliera de la nota en esta evaluación, un quiz de 5% podía
  // decir "es urgente, necesitas un 6,8" en un ramo al que le basta un 4,1.
  // El MENSAJE depende de cuánto pesa esta evaluación dentro de lo que queda:
  // si pesa un tercio o más, se dice la nota X en ella que te deja aprobando
  // después de rendirla (la de los widgets); si pesa menos, se habla de N.
  // Urgente va en rojo por decisión de Lucas; importante, en ámbar.
  if(e.necesita===null)return '';
  if(e.necesita>escalaNotas().max)return caja('bad','No es posible que apruebes este ramo, pero da lo mejor de ti.');
  const N=nfNecesaria(e.necesita);
  if(e.avg===null||notaAprobadaRamo(e.ramo,e.avg))
    return notaEnEscalaComun(e.necesita)>5.0?caja('warn',`Necesitas ${N} en lo que queda para aprobar`):'';
  const urgente=notaEnEscalaComun(e.necesita)>5.0,tono=urgente?'bad':'warn';
  const peso=pesoEventoAgenda(e);
  const pendiente=estadoParaNotaNecesaria(e.ramo).pendiente;
  if(peso===null||!(pendiente>0))return caja(tono,urgente
    ?`Es urgente: necesitas un ${N} en lo pendiente para aprobar el ramo.`
    :`Es importante: necesitas un ${N} en lo pendiente para aprobar el ramo.`);
  // Reglas de Lucas (2026-10-22), con el ramo bajo 4,0:
  // 1. Si esta evaluación sola te puede dejar en 4,0, se dice la nota X que
  //    lo logra, pese lo que pese.
  // 2. Si no, y vale menos del 10% del RAMO, «pesa poco» y se habla de N.
  //    Antes se comparaba con un tercio de lo que quedaba por rendir, y a un
  //    20% con 70% por rendir le decía «pesa poco» (reporte de un usuario).
  const ir=notaParaIrConCuatro(e);
  if(ir&&ir.nota)return caja(tono,urgente
    ?`Es urgente: necesitas un ${notaConComa(ir.nota)} para ir aprobando el ramo.`
    :`Es importante: si sacas un ${notaConComa(ir.nota)}, estarás aprobando el ramo.`);
  if(peso<EVALUACION_PESA_POCO)return caja(tono,urgente
    ?`Es urgente: esta evaluación pesa poco, pero necesitas un ${N} en lo pendiente para aprobar el ramo.`
    :`Esta evaluación pesa poco, pero una buena nota te ayudará: necesitas un ${N} en lo pendiente para aprobar el ramo.`);
  // 3. Vale 10% o más y sola no alcanza: lo mismo que «pesa poco», sin decirlo (Lucas, 2026-10-22).
  return caja(tono,urgente
    ?`Es urgente: necesitas un ${N} en lo pendiente para aprobar el ramo.`
    :`Una buena nota en esta evaluación te ayudará: necesitas un ${N} en lo pendiente para aprobar el ramo.`);
}
function agendaItemHTML(e,avisoHTML=alertaRamoAgendaHTML){
  const f=formatEventDate(e.fecha);
  const peso=pesoEventoAgenda(e);
  const alerta=e.mostrarAlerta?avisoHTML(e):'';
  // Sin data-accion: tocar la fila solo despliega su detalle (activarDetallesAgenda),
  // igual que «Tus prioridades» y «Ya rendidas». Al ramo se va con «Ver ramo».
  return `<button class="ag-row ${e.nivel}" style="--ag-course:${esc(e.ramo.color)}">
    <span class="ag-row-bar" style="background:${esc(e.ramo.color)}"></span>
    <div class="ag-row-main">
      <div class="ag-row-top">
        <span class="ag-row-when ${e.nivel}">${cuandoTexto(e.dias)}</span>
        <span class="ag-row-date">${f.day} ${f.mon}${e.hora?' · '+esc(e.hora):''}${salaVisible(e)?' · '+esc(salaVisible(e)):''}</span>
        <span class="ag-row-peso ${peso!==null&&peso>=30?'heavy':''}">${pesoEventoAgendaTexto(e,true)}</span>
      </div>
      <div class="ag-row-name">${esc(nombreEventoAgenda(e))}</div>
      <div class="ag-row-sub"><span class="ag-ramo-dot" style="background:${esc(e.ramo.color)}"></span>${esc(e.ramo.nombre)}${e.avg!==null?` · ${notaRegistradaRamo(e.ramo)===null?'vas':'final oficial'} ${fmtNotaRamo(e.ramo,e.avg)}`:''}</div>
      ${alerta}
    </div>
    <span class="chevron-r">›</span>
  </button>`;
}

// Segunda línea de cada fila del plan de estudio (plan-estudio.js): ramo y
// cuándo. Si no caben juntos, el punto que los separa no queda colgando al
// principio ni al final de una línea; lo pone styles.css (.plan-datos).
function datosPlanHTML(e,detalle=cuandoTexto(e.dias).toLowerCase().replace(/ /g,'\u00a0')){
  return `<small><span class="plan-datos"><span>${esc(e.ramo.nombre)}</span>${detalle?` <span>${detalle}</span>`:''}</span></small>`;
}
