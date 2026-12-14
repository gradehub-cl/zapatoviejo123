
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
  return a?etiquetaSemestre(a,'v'):semester();
}
// El código que usan los reportes y el consenso: «2027-v», «2026-2».
function codigoPeriodo(label){
  const p=parseEtiquetaSemestre(label);
  return p?`${p.anio}-${p.periodo}`:null;
}
function periodoActual(fecha=new Date()){return codigoPeriodo(etiquetaPeriodoActual(fecha))||semester();}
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
  const hoy=anioActualSemestre();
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
// Solo cuenta un archivo hecho al cierre (desde junio, noviembre o febrero):
// uno de septiembre con la etiqueta 2026-2 fue un error a mitad de semestre y
// los ramos de ahora siguen siendo de 2026-2.
function periodoTrasArchivo(estado){
  const h=(estado&&estado.historial||[])[0];
  const p=h&&parseEtiquetaSemestre(h.label);
  if(!p)return null;
  const desde=p.periodo==='1'?Date.UTC(p.anio,5,1,4):p.periodo==='2'?Date.UTC(p.anio,10,1,3):Date.UTC(p.anio,1,1,3);
  if(!(Number(h.archivedAt)>=desde))return null;
  if(p.periodo==='v')return `${p.anio}-1`;
  return p.periodo==='2'?`${p.anio+1}-v`:`${p.anio}-2`;
}
// Tras 2026-2 lo siguiente puede ser el verano 2027 o 2027-1. Es verano solo
// si así quedó guardado o si la cuenta lo tiene marcado.
function semestreTrasVerano(p,estado,guardado){
  return /-v$/.test(p||'')&&p!==guardado&&!(estado&&estado.verano)?p.slice(0,4)+'-1':p;
}
function codigoVeranoActual(estado,fecha=new Date()){
  if(estado!==S||!enVerano(fecha))return null;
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
  if(guardado)return semestreTrasVerano(mayorPeriodo(guardado,tras),estado,guardado);
  const verano=codigoVeranoActual(estado,fecha);
  if(verano)return verano;
  const fechas=estado.ramos.map(fechaCreacionRamo).filter(t=>t!==null);
  const deducido=fechas.length?periodoDeFecha(Math.min(...fechas)):null;
  return semestreTrasVerano(mayorPeriodo(deducido,tras),estado,null)||periodoActual(fecha);
}
// El que tendrán ramos agregados hoy a una lista vacía.
function periodoParaRamosNuevos(estado=S,fecha=new Date()){
  return codigoVeranoActual(estado,fecha)||semestreTrasVerano(mayorPeriodo(periodoDeFecha(fecha),periodoTrasArchivo(estado)),estado,null)||periodoActual(fecha);
}
// Se guarda al primer save con ramos y se suelta al quedar vacío (archivar).
function sellarPeriodoRamos(estado=S){
  if(!estado)return;
  if(!(estado.ramos||[]).length){estado.periodoRamos=null;return;}
  const p=periodoDeRamosActuales(estado);
  if(p&&estado.periodoRamos!==p)estado.periodoRamos=p;
}
function etiquetaPeriodoRamos(estado=S){
  return etiquetaDeCodigo(periodoDeRamosActuales(estado),estado&&estado.tenant)||etiquetaPeriodoActual();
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
