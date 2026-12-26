
// ─── QUÉ SEMESTRE FUE ────────────────────────────────────────────────────────
// El nombre se escribía a mano y cada quien ponía lo que se le ocurriera
// ("2024 1", "primero 2024", "2o sem"), sin forma de corregir una errata. Se
// elige de una lista y sale siempre con la forma que ya usa el resto de la app.
// El verano no es "1" ni "2": en la UC es la TAV, y en el resto se nombra sin
// pedirle prestado el término a otra universidad.
const PERIODOS_SEMESTRE=[
  {id:'1',corto:'1°',nombre:'Primer semestre'},
  {id:'2',corto:'2°',nombre:'Segundo semestre'},
  {id:'v',corto:'',nombre:'Temporada de verano'}
];
// En el onboarding la cuenta todavía no tiene universidad: se pasa la elegida.
function nombreVerano(tenant=S.tenant){const t=typeof TENANTS!=='undefined'&&TENANTS[tenant];return (t&&t.verano)||'Verano';}
// El año del verano es el de enero: «TAV 2027» va entre 2026-2 y 2027-1. Sale
// de `S.verano.hasta` (siempre el 1 de marzo de ese año).
function anioVeranoActual(estado=S){
  const h=estado&&estado.verano&&estado.verano.hasta;
  return /^\d{4}-03-01$/.test(h||'')?Number(h.slice(0,4)):null;
}
// Lo que se muestra y archiva como «este semestre». En verano no es 2026-2:
// archivar los ramos de la TAV con la etiqueta del semestre anterior los
// mezclaba con el 2026-2 ya archivado.
function etiquetaPeriodoActual(fecha=new Date()){
  const a=enVerano(fecha)&&anioVeranoActual();
  return a?etiquetaSemestre(a,'v'):semester(fecha);
}
// El código que usan los reportes y el consenso: «2027-v», «2026-2».
function codigoPeriodo(label){
  const p=parseEtiquetaSemestre(label);
  return p?`${p.anio}-${p.periodo}`:null;
}
function periodoActual(fecha=new Date()){return codigoPeriodo(etiquetaPeriodoActual(fecha))||semester(fecha);}
// Diciembre a febrero: cuando tiene sentido ofrecer el verano a quien ya
// terminó el semestre. Fuera de eso el botón no aparece (en el onboarding sí).
function temporadaVerano(fecha=new Date()){const m=fecha.getMonth();return m===11||m<=1;}
// «en verano», «en TAV»: el nombre común va en minúscula; la sigla, tal cual.
function enPeriodoVerano(nombre=nombreVerano()){return nombre==='Verano'?'en verano':`en ${nombre}`;}
function cortoPeriodo(p){return p.id==='v'?nombreVerano():p.corto;}

function etiquetaSemestre(anio,periodo){
  const a=Number(anio)||anioActualSemestre();
  return periodo==='v'?`${nombreVerano()} ${a}`:`${a}-${periodo==='2'?2:1}`;
}

// Para volver a abrir el selector en lo que la persona ya había elegido. Un
// semestre archivado trae `2025-1` de `semester()`; uno escrito a mano antes de
// que existiera el selector puede traer cualquier cosa, y ahí se parte del año
// en curso en vez de adivinar.
function parseEtiquetaSemestre(label){
  const t=String(label||'').trim();
  let m=t.match(/^(\d{4})\s*-\s*([12])$/);
  if(m)return{anio:Number(m[1]),periodo:m[2]};
  m=t.match(/^(?:TAV|Verano)\s+(\d{4})$/i);
  if(m)return{anio:Number(m[1]),periodo:'v'};
  return null;
}

function anioActualSemestre(){
  return Number(String(semester()).slice(0,4))||new Date().getFullYear();
}

function aniosSemestre(sel){
  // En enero y febrero `semester()` sigue en el año anterior, pero el verano que
  // se está cerrando ya es del nuevo: sin esto no se podía cargar «TAV 2027».
  const hoy=Math.max(anioActualSemestre(),new Date().getFullYear());
  const out=[];
  for(let a=hoy;a>=hoy-9;a--)out.push(a);
  if(sel&&out.indexOf(Number(sel))<0){out.push(Number(sel));out.sort((x,y)=>y-x);}
  return out;
}

function selectorSemestreHTML(anio,periodo,onAnio,onPeriodo){
  const a=Number(anio);
  const anios=aniosSemestre(a).map(y=>`<option value="${y}"${y===a?' selected':''}>${y}</option>`).join('');
  const pers=PERIODOS_SEMESTRE.map(pp=>`<button type="button" class="sem-btn${pp.id===periodo?' sel':''}" aria-pressed="${pp.id===periodo?'true':'false'}" title="${esc(pp.nombre)}" data-accion="${esc(onPeriodo)}" data-args="${argsAccion(String(pp.id))}">${esc(cortoPeriodo(pp))}</button>`).join('');
  return `<select class="feedback-select sem-picker-anio" aria-label="Año" data-al-cambiar="${esc(onAnio)}" data-args="[&quot;$valor&quot;]">${anios}</select>
    <div class="sem-picker-per" role="group" aria-label="Período">${pers}</div>`;
}

// ─── DE QUÉ SEMESTRE SON LOS RAMOS DE AHORA ─────────────────────────────────
// Inicio, el archivo y los reportes al consenso usaban la fecha de hoy. El 2 de
// marzo los ramos de 2026-2 que nadie archivó pasaban a llamarse «2027-1»: se
// archivaban con esa etiqueta y sus ponderaciones se sumaban al consenso del
// semestre nuevo. Ahora el estado guarda `periodoRamos` («2026-2», «2027-v»):
// el semestre al que pertenecen los ramos actuales, y nada más.
const FORMA_PERIODO=/^(\d{4})-([12v])$/;
function ordenPeriodo(codigo){
  const m=FORMA_PERIODO.exec(String(codigo||''));
  return m?Number(m[1])*3+({v:0,1:1,2:2}[m[2]]):null;
}
function mayorPeriodo(a,b){
  const oa=ordenPeriodo(a),ob=ordenPeriodo(b);
  if(oa===null)return ob===null?null:b;
  return ob!==null&&ob>oa?b:a;
}
// «2027-v» → «TAV 2027» (o «Verano 2027»); «2026-2» se queda igual.
function etiquetaDeCodigo(codigo,tenant){
  const m=FORMA_PERIODO.exec(String(codigo||''));
  if(!m)return null;
  return m[2]==='v'?`${nombreVerano(tenant)} ${m[1]}`:`${m[1]}-${m[2]}`;
}
// El semestre de una fecha, como lo vive quien agrega ramos ese día. Enero es
// el final del segundo semestre (la UChile cierra en enero); desde febrero ya
// se preparan los ramos del primero, igual que el onboarding, que en enero y
// febrero calcula el semestre que empieza en marzo.
function periodoDeFecha(fecha){
  const d=fecha instanceof Date?fecha:new Date(fecha);
  if(!Number.isFinite(d.getTime()))return null;
  const y=d.getFullYear(),m=d.getMonth();
  if(m===0)return `${y-1}-2`;
  return m<=6?`${y}-1`:`${y}-2`;
}
// Los ids de ramo nacen de uid(): Date.now() en base 36 y cinco letras al azar.
// Solo se cree una fecha razonable (desde 2024 y no en el futuro).
function fechaCreacionRamo(r){
  const m=/^([0-9a-z]{8})[0-9a-z]{5}$/.exec(String(r&&r.id||''));
  const t=m?parseInt(m[1],36):NaN;
  return Number.isFinite(t)&&t>=Date.UTC(2024,0,1)&&t<=Date.now()+864e5?t:null;
}
// Después de archivar P, lo que se agrega ya es de un semestre posterior.
// Solo cuenta un archivo hecho al cierre (desde junio, noviembre o mediados de
// enero): uno de septiembre con la etiqueta 2026-2 fue un error a mitad de
// semestre y los ramos de ahora siguen siendo de 2026-2. Una TAV se archiva a
// fines de enero, no recién en febrero.
// Un semestre cargado a mano (o desde la ficha académica) no es un cierre:
// con los ramos de 2026-2 todavía en Inicio los convertía en 2027-1. Cuenta
// solo para los ramos que se agregaron después de cargarlo.
// Mira todo el historial y no el primero: tras sincronizar puede venir en otro
// orden. Devuelve la carpeta y el período que le sigue.
function ultimoCierre(estado){
  let mejor=null;
  const ramos=estado&&estado.ramos||[];
  for(const h of estado&&estado.historial||[]){
    const p=h&&parseEtiquetaSemestre(h.label);
    if(!p)continue;
    const desde=p.periodo==='1'?Date.UTC(p.anio,5,1,4):p.periodo==='2'?Date.UTC(p.anio,10,1,3):Date.UTC(p.anio,0,15,3);
    if(!(Number(h.archivedAt)>=desde))continue;
    if(h.manual&&!ramos.every(r=>fechaCreacionRamo(r)>Number(h.archivedAt)))continue;
    const sigue=p.periodo==='v'?`${p.anio}-1`:p.periodo==='2'?`${p.anio+1}-v`:`${p.anio}-2`;
    if(!mejor||ordenPeriodo(sigue)>ordenPeriodo(mejor.sigue))mejor={h,sigue};
  }
  return mejor;
}
function periodoTrasArchivo(estado){const u=ultimoCierre(estado);return u&&u.sigue;}
// Tras 2026-2 lo siguiente puede ser el verano 2027 o 2027-1. Es verano solo
// si así quedó guardado o si la cuenta lo tiene marcado.
function semestreTrasVerano(p,estado,guardado){
  return /-v$/.test(p||'')&&p!==guardado&&!(estado&&estado.verano)?p.slice(0,4)+'-1':p;
}
function codigoVeranoActual(estado,fecha=new Date()){
  if(!estado||!enVerano(fecha,estado))return null;
  const a=anioVeranoActual(estado);
  return a?`${a}-v`:null;
}
// El semestre de los ramos actuales. Lo guardado manda, salvo que un archivo
// posterior (hecho, por ejemplo, desde una versión vieja de la app) muestre
// que esos ramos ya son de otro semestre. Sin dato guardado se deduce de cuándo
// se crearon: el más antiguo, porque un ramo nuevo agregado en marzo a una
// lista de 2026-2 no convierte a los otros en ramos de 2027-1.
function periodoDeRamosActuales(estado=S,fecha=new Date()){
  if(!estado||!(estado.ramos||[]).length)return null;
  const tras=periodoTrasArchivo(estado);
  const guardado=FORMA_PERIODO.test(estado.periodoRamos||'')?estado.periodoRamos:null;
  const verano=codigoVeranoActual(estado,fecha);
  // Un ramo de TAV olvidado, después de archivar la TAV: sigue siendo de TAV.
  if(guardado&&guardado===verano)return guardado;
  if(guardado){
    const base=semestreTrasVerano(mayorPeriodo(guardado,tras),estado,guardado);
    // Borró los ramos viejos y dejó solo los nuevos: el sello ya no es de ellos.
    const propios=estado.ramos.map(r=>periodoPorCreacion(r,base,estado,fecha));
    return propios.includes(base)?base:propios.reduce((a,b)=>ordenPeriodo(b)<ordenPeriodo(a)?b:a);
  }
  if(verano)return verano;
  const fechas=estado.ramos.map(fechaCreacionRamo).filter(t=>t!==null);
  const deducido=fechas.length?periodoDeFecha(Math.min(...fechas)):null;
  return semestreTrasVerano(mayorPeriodo(deducido,tras),estado,null)||periodoActual(fecha);
}
// El de un ramo suelto. En marzo se agregan los de 2027-1 encima de los de
// 2026-2 que nadie archivó: la lista sigue siendo de 2026-2, pero los nuevos
// no, ni para sus reportes ni para el cierre. Sin fecha de creación creíble es
// del período de la lista. A una TAV solo la sigue lo agregado desde marzo.
function periodoPorCreacion(r,base,estado=S,fecha=new Date()){
  const t=fechaCreacionRamo(r),m=FORMA_PERIODO.exec(base||'');
  if(t===null||!m)return base;
  if(m[2]==='v')return t>=Date.UTC(Number(m[1]),2,1,3)?mayorPeriodo(base,periodoDeFecha(t)):base;
  const verano=codigoVeranoActual(estado,fecha);
  if(verano&&t>=Date.UTC(Number(verano.slice(0,4)),0,1,3))return mayorPeriodo(base,verano);
  return mayorPeriodo(base,periodoDeFecha(t));
}
function periodoDeRamo(r,estado=S,fecha=new Date()){return periodoPorCreacion(r,periodoDeRamosActuales(estado,fecha),estado,fecha);}
// El que tendrán ramos agregados hoy a una lista vacía.
function periodoParaRamosNuevos(estado=S,fecha=new Date()){
  const guardado=estado&&!(estado.ramos||[]).length?estado.periodoRamos:null;
  return codigoVeranoActual(estado,fecha)||semestreTrasVerano(mayorPeriodo(mayorPeriodo(periodoDeFecha(fecha),periodoTrasArchivo(estado)),guardado),estado,null)||periodoActual(fecha);
}
// Sin ramos y con el semestre ya empezado: desde el 1 de marzo (o de agosto)
// los ramos que se agreguen son de este semestre, no del que viene. Ahí ya no
// toca «Arma tu próximo semestre» ni preguntar por la toma, sino cargar los
// ramos (ensayo de marzo, 22-12-2026). Con una toma anotada por delante sigue
// siendo tiempo de toma: algunas universidades la hacen en marzo.
function semestreEmpezadoSinRamos(estado=S,fecha=new Date()){
  if(!estado||(estado.ramos||[]).length)return false;
  const actual=periodoActual(fecha);
  // Solo en los primeros dos meses, como el armador (proximoPeriodo): en
  // diciembre, a quien no tiene ramos no se le dice que «empezó 2026-2».
  if(!/-[12]$/.test(actual)||proximoPeriodo(fecha)!==actual||periodoParaRamosNuevos(estado,fecha)!==actual)return false;
  return !(typeof proximaToma==='function'&&proximaToma(estado,fecha.getTime()));
}
// Se guarda al primer save con ramos y se suelta al quedar vacío (archivar).
// Sin ramos solo se conserva un semestre que aún no empieza: quien se registra
// en enero («En marzo empiezas…») y agrega sus ramos después los tenía como
// 2026-2, y en marzo la app le pedía archivarlos.
function sellarPeriodoRamos(estado=S){
  if(!estado)return;
  if(!(estado.ramos||[]).length){
    const p=estado.periodoRamos;
    if(!(/-[12]$/.test(p||'')&&ordenPeriodo(p)>ordenPeriodo(periodoDeFecha(new Date()))&&!codigoVeranoActual(estado)))estado.periodoRamos=null;
    return;
  }
  const p=periodoDeRamosActuales(estado);
  if(p&&estado.periodoRamos!==p)estado.periodoRamos=p;
}
function etiquetaPeriodoRamos(estado=S){
  return etiquetaDeCodigo(periodoDeRamosActuales(estado),estado&&estado.tenant)||etiquetaPeriodoActual();
}
// Con qué etiqueta se archivan. Nadie cierra un semestre que no ha empezado:
// si ya archivó 2026-2 y en enero archiva «2027-1», es un ramo que se le había
// olvidado, y va a la carpeta de 2026-2 (o de la TAV) sin subir de semestre.
function etiquetaCierreRamos(estado=S,fecha=new Date()){
  const p=periodoDeRamosActuales(estado,fecha),u=ultimoCierre(estado);
  const olvidado=u&&/-[12]$/.test(p||'')&&ordenPeriodo(p)>ordenPeriodo(periodoActual(fecha));
  return olvidado?u.h.label:etiquetaPeriodoRamos(estado);
}
// Marcar o desmarcar el verano en Ajustes. Lo de 2026-2 sin archivar sigue
// siendo de 2026-2; solo cambia lo que se agregó después del cierre.
function cambiarVerano(activar,estado=S){
  sellarPeriodoRamos(estado);
  estado.verano=activar?{hasta:finDeVerano()}:null;
  const p=estado.periodoRamos||'';
  if(activar&&p===estado.verano.hasta.slice(0,4)+'-1')estado.periodoRamos=p.slice(0,4)+'-v';
  if(!activar&&/-v$/.test(p))estado.periodoRamos=null; // se deduce de nuevo al guardar
}
// Lo que dice la casilla de Ajustes según de qué semestre son los ramos.
function textoVeranoAjustes(verano){
  const p=periodoDeRamosActuales()||'';
  return /-2$/.test(p)?`Tus ramos de ahora son de ${p}: archívalos y agrega los de ${verano}.`:`Tus ramos de ahora se archivan como ${verano}.`;
}
// Ya empezó un semestre posterior al de los ramos (desde el 1 de marzo o de
// agosto). En verano no: ahí se archiva aparte y lo ofrece el cierre.
function semestreDeRamosTerminado(estado=S,fecha=new Date()){
  if(!estado||!(estado.ramos||[]).length||enVerano(fecha))return false;
  const actual=periodoActual(fecha);
  if(!/-[12]$/.test(actual))return false;
  const ramos=periodoDeRamosActuales(estado,fecha),oa=ordenPeriodo(actual),or=ordenPeriodo(ramos);
  return oa!==null&&or!==null&&or<oa;
}
