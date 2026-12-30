// ─── LISTA «APROBADOS SIN NOTA» ─────────────────────────────────────────────
// Va al final del Historial (Lucas, 2026-12-30). El dato y su saneo están en
// avance-curricular.js; se marca desde el armador (proximo-semestre.js).
// Los de la UC que no están en sus semestres ni cursando, y los que marcó.
function listaAprobadosSinNota(estado=S){
  if(estado.tenant!=='uc')return [];
  const {aprobadas,pendientes}=requisitosAprobadasDelHistorial(estado.historial,estado.tenant);
  const visibles=new Set([...aprobadas,...pendientes,...(estado.ramos||[]).map(r=>requisitosSiglaUC(r,estado.tenant))]);
  const deUC=(estado.registroUC&&estado.registroUC.aprobadas)||[],marcados=Object.keys(copiarAprobadosSinNota(estado.aprobadosSinNota));
  return [...deUC.filter(s=>!visibles.has(s)).map(sigla=>({sigla,marcado:false})),
    ...marcados.filter(s=>!deUC.includes(s)).map(sigla=>({sigla,marcado:true}))].sort((a,b)=>a.sigla.localeCompare(b.sigla));
}
function quitarAprobadoSinNota(sigla){
  const fecha=copiarAprobadosSinNota(S.aprobadosSinNota)[sigla];
  if(!fecha)return;
  cambiarAprobadoSinNota(sigla,null);renderStats();
  document.querySelector('.hist-sin-nota .hist-header')?.focus?.({preventScroll:true});
  showToast(`Quitaste ${sigla} de tus aprobados`,false,{etiqueta:'Deshacer',alTocar:()=>{cambiarAprobadoSinNota(sigla,fecha);renderStats();}});
}
function aprobadosSinNotaHTML(){
  const lista=listaAprobadosSinNota();
  if(!lista.length)return '';
  const abierto=!!openHist['sin-nota'];
  // Los nombres vienen del catálogo completo, que se baja recién al desplegar.
  if(abierto&&!cursosUcExtra())cargarCursosUC().then(ok=>{if(ok)renderStats();});
  const filas=lista.map(({sigla,marcado})=>{
    const fila=cursoUcCompleto(null,sigla),nombre=fila?fila[1]:'';
    return `<li class="hist-sin-nota-fila"><span class="hist-ramo-name">${nombre?`${esc(nombre)} `:''}<span class="hist-cr">${esc(sigla)}</span><small>${marcado?'Lo marcaste tú':'Según la UC'}</small></span>${marcado
      ?`<button type="button" class="hist-sin-nota-quitar" data-accion="quitarAprobadoSinNota" data-args="${argsAccion(sigla)}" aria-label="Quitar ${esc(nombre||sigla)}">Quitar</button>`:''}</li>`;
  }).join('');
  return `<div class="hist-card hist-sin-nota">
    <div class="hist-header" role="button" tabindex="0" data-accion="toggleHist" data-args="${argsAccion('sin-nota')}" aria-expanded="${abierto}" aria-controls="hist-body-sin-nota">
      <div class="hist-sin-nota-titulo"><b>Aprobados sin nota</b><span>${lista.length} ramo${lista.length!==1?'s':''} · no cuenta${lista.length!==1?'n':''} en tu promedio</span></div>
      ${iconoDespliegue(abierto)}
    </div>
    <div class="hist-body${abierto?' open':''}" id="hist-body-sin-nota"><ul class="hist-sin-nota-lista">${filas}</ul></div>
  </div>`;
}
