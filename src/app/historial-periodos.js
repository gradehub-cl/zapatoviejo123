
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
