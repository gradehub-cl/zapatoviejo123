// ─── PLAN DE LA CARRERA: AVISO EN LA FICHA DE UN RAMO ────────────────────────
// Lo llama pintarRutaRamo (src/render-main/ruta-ramo.js). Habla solo cuando el
// ramo va mal según planComoVa, y dice una cosa cierta: cuánto mueve el final,
// que no lo mueve, o que falta saber quién lo pide. Nunca «estás en riesgo».
let _planAviso={};

async function planAvisoFicha(r,vigente=()=>true){
  if(planComoVa(r)?.nivel!=='mal')return '';
  const dueno=proximoDueno(),k=JSON.stringify([dueno,S.tenant,S.carrera]);
  if(_planAviso.k!==k)_planAviso={k,tenant:S.tenant,requisitos:new Map(),vistos:null,listo:null,hechos:new Map()};
  const p=_planAviso;
  const listo=await(p.listo||(p.listo=planAvisoDatos(p)));
  if(!listo){if(p.listo)p.listo=null;return '';} // Sin red se intenta de nuevo al volver a la ficha.
  if(p!==_planAviso||!vigente())return '';
  // Las notas no cambian el plan, solo si hay que hablar: no van en la firma.
  const firma=JSON.stringify([S.careerSemestre,S.planCarrera||null,S.registroUC||null,S.aprobadosSinNota||null,S.historial,(S.ramos||[]).map(x=>[x.id,x.nombre,x.sigla,x.creditos])]);
  if(p.firma!==firma){p.firma=firma;p.hechos.clear();}
  if(!p.hechos.has(r.id)){
    await new Promise(f=>setTimeout(f,16)); // Primero se ve la ficha.
    if(p!==_planAviso||!vigente())return '';
    const completa=planEntradaCompleta(S,p),t=completa.cursando.map(i=>completa.tareas[i]).find(x=>planRamoEnCurso(S,x)===r);
    p.hechos.set(r.id,t?planSiRepruebas(S,p,completa,t.clave)[0]||null:null);
  }
  return planAvisoHTML(r,p.hechos.get(r.id));
}
async function planAvisoDatos(p){
  await Promise.all([mallaDeCarrera(S.tenant,S.carrera)?true:cargarMallasUC(S.tenant),S.tenant==='uc'?cargarCursosUC():true]);
  const siglas=planRamosDeMalla(S).map(x=>x.sigla).filter(Boolean);
  if(p!==_planAviso)return false;
  if(p.tenant!=='uc')return planRamosDeMalla(S).length>0;
  const [ok]=await Promise.all([proximoCargarRequisitos(p,siglas),planTraerVistos(p,siglas)]);
  return ok&&siglas.length>0;
}
function planAvisoHTML(r,x){
  if(!x)return '';
  const cerro=ramoProgress(r).pct>=100,falta=notaNecesaria(r),alcanza=!cerro&&falta!==null&&falta<=escalaNotas().max;
  const si=cerro?'Si lo repites':'Si no resulta';
  let frase,boton='Ver qué se mueve';
  if(x.atraso>0){
    const cuanto=`${x.max>x.atraso?'al menos ':''}${planSemestres(x.atraso)} después`;
    frase=`${alcanza?`Conviene cuidarlo${x.esperan?`: ${planCuantos(x.esperan,'ramo lo espera','ramos lo esperan')}`:''}. `:''}${si}, ${x.exacto&&x.min>=x.atraso?'terminarías':'podrías terminar'} ${cuanto}.`;
  }else if(x.max===0&&x.seguro)frase=`${si}, por prerrequisitos no se atrasa tu carrera.`;
  else if(x.max===0||x.respondido)frase=`${si}, con lo que sabemos no se atrasa tu carrera. Falta confirmar los prerrequisitos de más adelante.`;
  else{frase='No sabemos qué ramos lo piden. Márcalos y te decimos si mueve el final de tu carrera.';boton='Marcar ramos';}
  return `<h2 class="ficha-lbl">En tu carrera</h2><p class="pron-frase">${esc(frase)}</p>
    <button type="button" class="plc-enlace" data-accion="abrirPlanCarrera" data-args="${argsAccion(x.clave)}">${boton}</button>`;
}
