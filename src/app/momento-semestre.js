// ─── EN QUÉ MOMENTO DEL SEMESTRE ESTÁ LA PERSONA (Lucas, 2026-12-26) ────────
// Una sola respuesta para Inicio, Herramientas, el horario y la toma. Antes cada
// pantalla lo adivinaba por su cuenta, casi siempre por si había archivado, y la
// mayoría no archiva: del 19 al 26-12, de 286 personas solo 81 lo habían hecho.
//
// Manda lo más seguro primero: lo que la persona marcó o hizo (TAV, archivar,
// ver su Wrapped, tener todas sus notas), después sus propias fechas (una prueba
// por rendir gana al calendario: hay paros y facultades que siguen en enero) y
// recién al final el calendario oficial (PERIODOS_OFICIALES).
//   cursando · examenes · terminado (sin archivar) · entre · empezando ·
//   verano · nuevo (sin ramos ni semestres)
const MOMENTO_DIAS_PRUEBA=45;
// Sin fecha oficial, el 2.° semestre se da por terminado el 20 de diciembre, igual
// que en Amigos (sinClasesAmigos). El 1.° no tiene respaldo: espera a agosto.
function finOficialSemestre(periodo,tenant=S.tenant){
  const o=((PERIODOS_OFICIALES[tenant]||{}).semestres||{})[periodo];
  return o||(/-2$/.test(periodo||'')?{fin:periodo.slice(0,4)+'-12-19'}:{});
}
function momentoSemestre(fecha=new Date()){
  const ramos=S.ramos||[],hoy=fechaHorarioChile(fecha);
  if(enVerano(fecha))return 'verano';
  if(!ramos.length)return semestreEmpezadoSinRamos(S,fecha)?'empezando':(S.historial||[]).length?'entre':'nuevo';
  const p=periodoDeRamosActuales(S,fecha),actual=periodoActual(fecha);
  if(ordenPeriodo(p)>ordenPeriodo(actual))return 'entre'; // ya cargó los del que viene
  if(semestreDeRamosTerminado(S,fecha))return 'terminado';
  const {clases,fin}=finOficialSemestre(p);
  // Antes de fin de semestre no se revisa nada más: es lo normal todo el año.
  if(hoy<p.slice(0,4)+(/-2$/.test(p)?'-11-15':'-06-15'))return 'cursando';
  const suyos=ramos.filter(r=>periodoDeRamo(r,S,fecha)===p);
  if(cierreVisto(p)||revisionCierreSemestre({ramos:suyos,actual:true}).listo)return 'terminado';
  const tope=new Date(Date.parse(hoy)+MOMENTO_DIAS_PRUEBA*864e5).toISOString().slice(0,10);
  const porRendir=agendaEvents().some(e=>e.fecha<=tope&&suyos.includes(e.ramo)&&estadoEventoAgenda(e,undefined,fecha)==='por_venir');
  if(!porRendir&&fin&&hoy>fin)return 'terminado';
  return clases&&hoy>clases?'examenes':'cursando';
}
// Terminó sus clases y pruebas, haya archivado o no.
function semestreYaTermino(fecha=new Date()){return ['terminado','entre'].includes(momentoSemestre(fecha));}
// Ya agregó un ramo del semestre que viene: Inicio deja de preguntar por la toma
// (Lucas, 2027-01-01). También cuenta uno sin notas creado tras el fin del suyo.
function yaCargoProximoSemestre(estado=S,fecha=new Date()){
  return (estado.ramos||[]).some(r=>{
    const p=periodoDeRamo(r,estado,fecha),t=fechaCreacionRamo(r),{fin}=finOficialSemestre(p,estado.tenant);
    return ordenPeriodo(p)>ordenPeriodo(periodoActual(fecha))||fin&&t&&fechaHorarioChile(new Date(t))>fin&&!ramoConNotasSeccion(r);
  });
}
// La inscripción oficial en curso o que parte dentro de tres semanas.
// undefined: la universidad no la publica. null: no hay una cerca.
const TOMA_OFICIAL_ANTICIPO_DIAS=21;
function tomaOficial(fecha=new Date(),tenant=S.tenant){
  const tomas=(PERIODOS_OFICIALES[tenant]||{}).tomas;
  if(!tomas)return undefined;
  const hoy=fechaHorarioChile(fecha),pronto=new Date(Date.parse(hoy)+TOMA_OFICIAL_ANTICIPO_DIAS*864e5).toISOString().slice(0,10);
  return tomas.find(t=>t.desde<=pronto&&hoy<=t.hasta)||null;
}
function textoTomaOficial(fecha=new Date()){
  const t=tomaOficial(fecha),u=TENANTS[S.tenant];
  if(!t||!u)return '';
  const [d,h]=[t.desde,t.hasta].map(x=>x.split('-').map(Number));
  return `En la ${u.short} es del ${d[2]}${d[1]===h[1]?'':' de '+TOMAS_MESES[d[1]-1]} al ${h[2]} de ${TOMAS_MESES[h[1]-1]}. `;
}
// Ramos agregados durante la TAV sin haber marcado que está en ella. Quedaban
// como 2026-2 o 2027-1, y con eso sus ponderaciones iban al consenso de otro
// semestre. La fecha no alcanza para decidir (en enero también se cargan los de
// marzo), así que se pregunta. Los que están en un plan guardado no se preguntan.
function ramosQuizasDeVerano(fecha=new Date()){
  const v=(PERIODOS_OFICIALES[S.tenant]||{}).verano,hoy=fechaHorarioChile(fecha);
  if(!v||esCuentaProfesor()||enVerano(fecha)||hoy<v.desde||hoy>v.hasta)return [];
  // Con el semestre sin archivar, solo lo agregado desde enero pasa a la TAV
  // (periodoPorCreacion): lo de diciembre sigue siendo del semestre.
  const cerro=!!periodoTrasArchivo(S),desde=cerro?v.desde:v.hasta.slice(0,4)+'-01-01';
  const plan=new Set(planesProximoSemestre().flatMap(g=>(g.ramos||[]).map(r=>r.sigla)));
  return (S.ramos||[]).filter(r=>{
    const t=fechaCreacionRamo(r),sigla=siglaDeRamo(r);
    return t!==null&&fechaHorarioChile(new Date(t))>=desde&&!(sigla&&plan.has(sigla));
  });
}
function textoPreguntaVerano(fecha=new Date()){
  const lista=ramosQuizasDeVerano(fecha);
  if(!lista.length)return null;
  const verano=etiquetaSemestre(finDeVerano(fecha).slice(0,4),'v'),uno=lista.length===1;
  return {titulo:uno?`¿Tomas ${lista[0].nombre} en ${verano}?`:`¿Tomas estos ${lista.length} ramos en ${verano}?`,
    detalle:`${uno?'Si es así, se archiva':'Si es así, se archivan'} aparte y no cambia${uno?'':'n'} tu semestre.`,boton:`Sí, ${uno?'es':'son'} de ${verano}`,verano:true};
}
function responderVerano(si){
  if(typeof track==='function')track('momento_verano',{respuesta:si?'si':'no'});
  if(si){cambiarVerano(true);save();showToast(`Listo, quedaron en ${etiquetaPeriodoActual()}`);}
  renderHome();
}
// Una vez por apertura: para saber si la regla calza con lo que hace la gente.
let _momentoMedido=false;
function medirMomento(){
  if(_momentoMedido||typeof track!=='function'||esCuentaProfesor()||!S.onboardingDone)return;
  _momentoMedido=true;track('momento_semestre',{fase:momentoSemestre(),toma:!!tomaOficial(),archivado:!(S.ramos||[]).length});
}
