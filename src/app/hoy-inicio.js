// ─── HOY, BAJO EL SALUDO DE INICIO (2026-12-23) ─────────────────────────────
// Un dato útil al día, con lo que la persona ya tiene guardado. Entre el 23-11
// y el 6-12, el 78 % de los días con visita terminaron en anotar una nota y solo
// el 10 % pasó por la Agenda: sin nota nueva, Inicio decía lo mismo que ayer.
//
// Es una sola frase, sin tarjeta ni ícono. Lo que tiene fecha manda, en este
// orden: prueba hoy o mañana, un ramo recién aprobado, lo que pasó mientras no
// entrabas, feriado mañana, clases que quedan hoy, prueba de
// la semana. Sin nada de eso, rota una lectura por día: no cambia al volver a
// dibujar. Si no hay nada cierto que decir, no sale. No avisa ni hay rachas. Solo
// se guarda, en este dispositivo, el día de la última visita.
const HOY_DIAS_PRUEBA=7,HOY_SEMANA_MS=7*864e5;
const hoyMinuscula=s=>s.charAt(0).toLowerCase()+s.slice(1);
const hoyDiasEntre=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
function hoyCuando(iso,dias){
  if(dias===0)return 'Hoy';
  if(dias===1)return 'Mañana';
  const d=new Date(iso+'T12:00:00');
  return `El ${TOMAS_DIAS[d.getDay()]} ${d.getDate()}`;
}
// El widget «Hoy» pide la frase de muchos días seguidos con las mismas notas: ahí
// esta cifra, que es lo que más demora, se busca una vez por evaluación.
let _hoyMetas=null;
function hoyMeta(e){
  const k=e.ramo.id+'|'+e.cat.id+'|'+(e.nota?e.nota.id:'');
  if(!_hoyMetas)return notaParaIrConCuatro(e);
  if(!_hoyMetas.has(k))_hoyMetas.set(k,notaParaIrConCuatro(e));
  return _hoyMetas.get(k);
}
function hoyEvaluacion(eventos,hoy){
  const e=eventos[0];
  if(!e)return null;
  const dias=hoyDiasEntre(hoy,e.fecha);
  if(dias>HOY_DIAS_PRUEBA)return null;
  const cuando=hoyCuando(e.fecha,dias)+(horaHorarioValida(e.hora)?` a las ${e.hora}`:'');
  const mismoDia=eventos.filter(x=>x.fecha===e.fecha).length-1;
  let extra='';
  if(mismoDia)extra=`Ese día tienes ${mismoDia===1?'otra evaluación':`otras ${mismoDia} evaluaciones`}.`;
  else if(ramoAvg(e.ramo)!==null){
    // La misma cifra de la Agenda y los widgets, que nunca pide de menos.
    const ir=hoyMeta(e);
    if(ir&&ir.nota)extra=`Con un ${notaConComa(ir.nota)} quedas aprobando el ramo.`;
  }
  const peso=pesoEventoAgenda(e);
  if(!extra&&peso)extra=`Vale ${pesoTexto(peso)}% del ramo.`;
  return {tipo:'evaluacion',dias,titulo:`${nombreEventoAgenda(e)} de ${e.ramo.nombre}`,detalle:`${cuando}. ${extra}`.trim(),ramoId:e.ramo.id};
}
// Un ramo aprobado con una nota de hoy o de ayer.
function hoyLogro(hoy){
  const dia=t=>t?fechaHorarioChile(new Date(t)):'',lista=[];
  for(const r of S.ramos||[]){
    const cuando=(r.categorias||[]).flatMap(c=>c.notas||[]).filter(n=>n&&n.valor!=null).map(n=>fechaEdicionNotaValida(n.editadaEn)||'').sort().at(-1);
    if(!cuando||hoyDiasEntre(dia(cuando),hoy)>1)continue;
    const l=logroRamo(r);
    if(l)lista.push({r,l,cuando});
  }
  const x=lista.sort((a,b)=>a.cuando<b.cuando?1:-1)[0];
  if(!x)return null;
  const quedan=S.ramos.filter(r=>notaRegistradaRamo(r)===null&&!ramoCompletamenteEvaluado(r)).length;
  return {tipo:'logro',titulo:x.l.texto,ramoId:x.r.id,
    detalle:x.l.detalle?x.l.detalle.charAt(0).toUpperCase()+x.l.detalle.slice(1)+'.':quedan?`Te ${quedan===1?'queda 1 ramo':`quedan ${quedan} ramos`} por cerrar.`:'Era el último que te quedaba por cerrar.'};
}
// Volver después de varios días: las evaluaciones que pasaron entremedio y
// siguen sin nota. Con una sola ya pregunta «¿Cómo te fue?», más abajo.
const HOY_DIAS_AUSENTE=3,CLAVE_HOY_VISITA='gradehub_ultima_visita';
function hoyVisitaAnterior(hoy){
  const cuenta=typeof currentUser!=='undefined'&&currentUser?.id||'local';
  try{
    const v=JSON.parse(localStorage.getItem(CLAVE_HOY_VISITA)||'null');
    return !v||v.cuenta!==cuenta?null:v.dia<hoy?v.dia:v.antes||null;
  }catch(e){return null;}
}
// Se anota al salir y no al dibujar: pintar Inicio no escribe nada.
function hoyGuardarVisita(hoy=fechaHorarioChile(new Date())){
  if(!(S.ramos||[]).length)return;
  const cuenta=typeof currentUser!=='undefined'&&currentUser?.id||'local';
  try{localStorage.setItem(CLAVE_HOY_VISITA,JSON.stringify({cuenta,dia:hoy,antes:hoyVisitaAnterior(hoy)}));}catch(e){}
}
function hoyRegreso(hoy,antes,ahora){
  if(!antes||hoyDiasEntre(antes,hoy)<HOY_DIAS_AUSENTE)return null;
  const pasaron=agendaEvents().filter(e=>e.fecha>=antes&&estadoEventoAgenda(e,undefined,ahora)==='esperando_nota'),n=pasaron.length;
  if(n<2)return null;
  const d=new Date(antes+'T12:00:00'),nombre=e=>`${nombreEventoAgenda(e)} de ${e.ramo.nombre}`;
  return {tipo:'regreso',titulo:`Desde el ${d.getDate()} de ${TOMAS_MESES[d.getMonth()]} pasaron ${n} evaluaciones`,
    detalle:`${n===2?`${nombre(pasaron[0])} y ${nombre(pasaron[1])}`:`${nombre(pasaron[0])} y ${n-1} más`}. Anota las que ya tengas.`,pestana:'agenda'};
}
function hoyFeriado(hoy){
  const manana=new Date(Date.parse(hoy)+864e5),iso=manana.toISOString().slice(0,10),nombre=feriadoHorario(iso);
  return nombre&&manana.getUTCDay()%6?{tipo:'feriado',titulo:'Mañana es feriado',detalle:`${nombre}.`}:null;
}
function hoyClases(ahora){
  if(!(S.ramos||[]).some(r=>(r.horario||[]).length)||clasesTerminadasHorario(ahora))return null;
  const {clasesHoy}=resumenHorarioClases(S.ramos,ahora,r=>periodoDeRamo(r),true);
  const quedan=clasesHoy.filter(c=>Date.parse(c.finAt)>ahora.getTime()),c=quedan[0];
  if(!c)return null;
  const despues=quedan.length-1;
  return {tipo:'clase',titulo:`${c.ramo}${Date.parse(c.inicioAt)<=ahora.getTime()?`, hasta las ${c.fin}`:` a las ${c.inicio}`}`,
    detalle:[c.sala?`Sala ${c.sala.replace(/^sala\s+/i,'')}.`:'',despues?`Después te ${despues===1?'queda 1 clase':`quedan ${despues} clases`}.`:'Es tu última clase de hoy.'].filter(Boolean).join(' '),pestana:'agenda'};
}
// Cuánto necesita un ramo a medio camino. Calla cuando la cifra no se puede
// decir en una frase: peso sin declarar, laboratorio, reglas condicionales.
function hoyRamo(r){
  const pct=ramoProgress(r).pct,avg=ramoAvg(r);
  if(avg===null||!(pct>0&&pct<100)||calculoRamo.pesoSinDeclarar(r)||partesDelVinculo(r)||notaNecesariaCondicional(r)||reglaDescarteConCantidadAbierta(r))return null;
  const n=notaNecesaria(r),e=escalaNotas();
  if(n===null||n>e.max)return null;
  const vas=`Vas ${fmtNotaRamo(r,avg)}, con ${pct}% evaluado.`,cifra=nfNecesaria(n);
  if(n<=e.min)return {tipo:'margen',titulo:`Tienes margen en ${r.nombre}`,detalle:`Te alcanza con un ${cifra} en lo que queda. ${vas}`,ramoId:r.id};
  return {tipo:'necesita',titulo:`Con un ${cifra} en lo que queda apruebas ${r.nombre}`,detalle:vas,ramoId:r.id};
}
// Solo cuando sube: si baja, ya lo dicen el promedio y su gráfico.
function hoySubida(ahora){
  const desde=ahora.getTime()-HOY_SEMANA_MS,puntos=modeloEvolucionStats().filter(p=>p.valor!==null);
  const i=puntos.findIndex(p=>p.tiempo!==null&&p.tiempo>=desde);
  if(i<1)return null;
  const antes=fmtPromedioGeneral(puntos[i-1].valor),ultimo=puntos.at(-1).valor;
  if(ultimo<=puntos[i-1].valor||fmtPromedioGeneral(ultimo)===antes)return null;
  const mejor=puntos.slice(i).reduce((a,b)=>(b.delta||0)>(a.delta||0)?b:a);
  return {tipo:'subida',titulo:`Tu promedio subió de ${antes} a ${fmtPromedioGeneral(ultimo)} en una semana`,detalle:`Lo que más ayudó: ${mejor.nombre} de ${mejor.ramo}.`,pestana:'stats'};
}
function hoyMejorNota(){
  const puntos=modeloEvolucionStats();
  if(!(puntos.length>3))return null;
  const m=puntos.reduce((a,b)=>b.nota>=a.nota?b:a),r=S.ramos[m.ri];
  return m.nota>escalaNotas().aprueba?{tipo:'mejor',titulo:`Tu mejor nota del semestre es un ${textoCalificacionNota({valor:m.nota})}`,detalle:`${m.nombre} de ${m.ramo}.`,ramoId:r&&r.id}:null;
}
function hoySemanasCargadas(eventos,hoy){
  const n=eventos.filter(e=>hoyDiasEntre(hoy,e.fecha)<=14).length,e=eventos[0];
  return n<2?null:{tipo:'quincena',titulo:`${n} evaluaciones en las próximas dos semanas`,detalle:`La primera: ${nombreEventoAgenda(e)} de ${e.ramo.nombre}, ${hoyMinuscula(hoyCuando(e.fecha,hoyDiasEntre(hoy,e.fecha)))}.`,pestana:'agenda'};
}
// Vacaciones: cuánto queda, solo con el calendario oficial de su universidad.
function hoyVuelta(hoy){
  const cal=typeof CALENDARIOS_ACADEMICOS!=='undefined'?CALENDARIOS_ACADEMICOS[S.tenant]:null;
  const h=(cal?cal.hitos:[]).find(x=>x.desde>hoy&&/^Empiezan las clases (de|del) (alumnos antiguos|(primer|segundo) semestre)$/.test(x.texto));
  const dias=h?hoyDiasEntre(hoy,h.desde):0;
  if(!dias||dias>100)return null;
  const d=new Date(h.desde+'T12:00:00');
  return {tipo:'vuelta',titulo:dias===1?'Mañana empiezan las clases':`Quedan ${dias} días de vacaciones`,detalle:`Las clases empiezan el ${TOMAS_DIAS[d.getDay()]} ${d.getDate()} de ${TOMAS_MESES[d.getMonth()]}.`};
}
// Los semestres cerrados, del más nuevo al más viejo; el TAV va aparte.
function hoyHistorial(){
  return (S.historial||[]).filter(h=>h&&h.label&&Array.isArray(h.ramos)&&!/-v$/.test(codigoPeriodo(h.label)||'')).map(h=>({h,label:h.label,v:gpaHistorial(h)})).filter(x=>Number.isFinite(x.v));
}
function hoyMejorSemestre(){
  const lista=hoyHistorial();
  if(!(lista.length>1))return null;
  const m=lista.reduce((a,b)=>b.v>a.v?b:a);
  return {tipo:'mejor_semestre',titulo:m===lista[0]?`${m.label} fue tu mejor semestre`:`Tu mejor semestre sigue siendo ${m.label}`,detalle:`Promedio ${fmtPromedioGeneral(m.v)}. Llevas ${lista.length} semestres cerrados.`};
}
function hoyMejorRamo(){
  const u=hoyHistorial()[0];
  if(!u||!(u.h.ramos.length>1))return null;
  const m=u.h.ramos.map(r=>({r,v:notaRamoParaResumen(r,u.h.ramos)})).filter(x=>Number.isFinite(x.v)).reduce((a,b)=>!a||b.v>a.v?b:a,null);
  return m&&m.v>=escalaNotas().aprueba?{tipo:'mejor_ramo',titulo:`${m.r.nombre} fue tu mejor ramo de ${u.label}`,detalle:`Lo cerraste con un ${fmtNotaRamo(m.r,m.v)}.`}:null;
}
// El semestre terminó con todo aprobado.
function hoyAprobados(){
  const r=S.ramos||[],g=gpa(r);
  return r.length>1&&g!==null&&r.every(x=>logroRamo(x)?.tipo==='aprobado')
    ?{tipo:'aprobados',titulo:`Aprobaste tus ${r.length} ramos de ${etiquetaPeriodoRamos()}`,detalle:`Terminaste con promedio ${fmtPromedioGeneral(g)}.`,pestana:'stats'}:null;
}
// Solo cuando sube, como la lectura de la semana.
function hoySubioSemestre(){
  const [u,a]=hoyHistorial(),de=a&&fmtPromedioGeneral(a.v),al=u&&fmtPromedioGeneral(u.v);
  return a&&u.v>a.v&&de!==al?{tipo:'subio_semestre',titulo:`Subiste de ${de} a ${al}`,detalle:`Tu promedio de ${a.label} y el de ${u.label}.`}:null;
}
// El año, en diciembre y enero, con sus dos semestres cerrados.
function hoyAnio(hoy){
  const mes=Number(hoy.slice(5,7)),anio=Number(hoy.slice(0,4))-(mes===1?1:0);
  if(mes!==12&&mes!==1)return null;
  const h=hoyHistorial().map(x=>({cod:codigoPeriodo(x.label),v:x.v,ramos:x.h.ramos}));
  // El semestre sin archivar cuenta solo con todas sus notas: con un 5,5 al 30%
  // decía «aprobaste» de un ramo que seguía en curso.
  const cerrado=r=>notaPortalValida(r.notaOficial)||ramoConFinalCerrada(r,S.ramos);
  if((S.ramos||[]).length&&S.ramos.every(cerrado))h.push({cod:codigoPeriodo(etiquetaPeriodoRamos()),v:gpa(S.ramos),ramos:S.ramos});
  const s=[1,2].map(n=>h.find(x=>x.cod===`${anio}-${n}`));
  if(s.some(x=>!x||x.v===null))return null;
  const n=s.flatMap(x=>x.ramos.filter(r=>{const v=notaRamoParaResumen(r,x.ramos);return Number.isFinite(v)&&notaAprobadaRamo(r,v);})).length;
  return n>1?{tipo:'anio',titulo:`En ${anio} aprobaste ${n} ramos`,detalle:`Promedio ${fmtPromedioGeneral(s[0].v)} el primer semestre y ${fmtPromedioGeneral(s[1].v)} el segundo.`}:null;
}
function hoyCarrera(){
  return typeof planCarreraDisponible==='function'&&planCarreraDisponible()
    ?{tipo:'carrera',titulo:'¿Cuánto te queda de carrera?',detalle:'Reparte los ramos que te faltan y mira en qué semestre terminas.',hacer:abrirPlanCarrera}:null;
}
function lineaHoyInicio(ahora=new Date(),antes=null){
  if(esCuentaProfesor()||(typeof modoCentro==='function'&&modoCentro()))return null;
  const hoy=fechaHorarioChile(ahora),dia=Math.floor(Date.parse(hoy)/864e5);
  // Entre las que aplican hoy: con dos o más, nunca sale la de ayer.
  const rotar=lecturas=>{const l=lecturas.filter(Boolean);return l[dia%l.length]||null;};
  const ramos=S.ramos||[];
  if(!ramos.length)return entreSemestresDisponible(S,ahora.getTime())&&!semestreEmpezadoSinRamos(S,ahora)?rotar([hoyVuelta(hoy),hoySubioSemestre(),hoyCarrera(),hoyMejorSemestre(),hoyAnio(hoy),hoyMejorRamo()]):null;
  const eventos=agendaEvents().filter(e=>estadoEventoAgenda(e,undefined,ahora)==='por_venir');
  const prueba=hoyEvaluacion(eventos,hoy);
  if(prueba&&prueba.dias<=1)return prueba;
  const nuevo=hoyLogro(hoy)||hoyRegreso(hoy,antes,ahora);
  if(nuevo)return nuevo;
  // Terminado el semestre (momento-semestre.js) no se habla de lo que queda.
  if(semestreYaTermino(ahora))return prueba||rotar([hoyVuelta(hoy),hoyAprobados(),hoyCarrera(),hoyMejorNota(),hoyAnio(hoy)]);
  return hoyFeriado(hoy)||hoyClases(ahora)||prueba
    ||rotar([hoySubida(ahora),...ramos.map(hoyRamo),hoySemanasCargadas(eventos,hoy),hoyMejorNota()]);
}
function renderHoyInicio(ahora=new Date()){
  const caja=document.getElementById('home-hoy');if(!caja)return;
  let x=null;
  // Es un complemento: si un dato raro lo rompe, Inicio sigue igual.
  try{x=lineaHoyInicio(ahora,hoyVisitaAnterior(fechaHorarioChile(ahora)));}catch(e){console.warn('hoy-inicio',e);}
  caja.hidden=!x;
  const html=x?`<strong>${esc(x.titulo)}</strong><span>${esc(x.detalle)}</span>`:'',va=x&&(x.ramoId||x.pestana||x.hacer);
  caja.innerHTML=!x?'':va?`<button type="button" class="home-hoy-linea">${html}</button>`:`<p class="home-hoy-linea">${html}</p>`;
  const boton=va&&caja.querySelector('button');
  if(boton)boton.onclick=()=>{track('hoy_inicio',{tipo:x.tipo});x.hacer?x.hacer():x.ramoId?openRamo(x.ramoId):showTab(x.pestana);};
  // La misma prueba no se repite más abajo como «Próxima evaluación».
  const abajo=document.getElementById('home-insights');
  if(abajo&&x&&x.tipo==='evaluacion')abajo.style.display='none';
}
// Al volver a la app al otro día, la frase es la de hoy.
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')hoyGuardarVisita();
  else if(typeof currentTab!=='undefined'&&currentTab==='home')renderHoyInicio();
});
