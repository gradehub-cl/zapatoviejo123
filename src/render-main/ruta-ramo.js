// ─── FICHA: QUÉ LE HACE ESTE RAMO A TU CARRERA ───────────────────────────────
// Solo si el ramo va mal de verdad: cuánto movería el final de la carrera, o
// que no lo mueve. El cálculo es el de «Planifica tu carrera»; acá va lo mínimo
// para decidir si vale la pena bajarlo. Sin datos o sin red no aparece nada.
function rutaRamoAplica(r){
  const avg=typeof planCarreraDisponible==='function'&&planCarreraDisponible()?ramoAvg(r):null;
  return avg!==null&&!notaAprobadaRamo(r,avg)&&ramoProgress(r).pct>=20;
}
let versionRutaRamo=0;
async function pintarRutaRamo(r){
  const caja=document.getElementById('ramo-ruta');if(!caja)return;
  const version=++versionRutaRamo,vigente=()=>version===versionRutaRamo&&currentRamoId===r.id;
  const poner=html=>{caja.hidden=!html;if(caja.innerHTML!==html)caja.innerHTML=html;};
  if(!rutaRamoAplica(r)){poner('');return;}
  if(caja.dataset.ramo!==String(r.id)){poner('');caja.dataset.ramo=String(r.id);}
  let html='';
  try{
    if(typeof planAvisoFicha==='function'||await cargarBundleDiferido('plan-carrera.js')){
      if(!vigente())return;
      html=await planAvisoFicha(r,vigente);
    }
  }catch{html='';}
  if(!vigente())return;
  poner(html||'');
  const b=caja.querySelector('[data-ruta-ramo]');if(b)b.onclick=()=>abrirPlanCarrera(b.dataset.rutaRamo);
}
