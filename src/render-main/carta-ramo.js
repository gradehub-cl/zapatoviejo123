// ─── CARTA AL QUE VIENE (Lucas, 2026-12-30) ─────────────────────────────────
// Quien terminó un ramo le deja unas líneas a quien lo toma después. Acá vive lo
// que se necesita al abrir: qué cartas llegaron y dónde se anuncian. El sobre, la
// carta y el editor van en hojas.js (src/hojas/carta-ramo.js).
// Solo en memoria: ni las cartas ni lo leído entran a S. Sin
// supabase/ramo_cartas.sql la consulta falla y no se ve nada de esto.
let cartasRamo={clave:'',lista:[],listo:false};
function claveCartasRamo(){
  return typeof currentUser==='undefined'||!currentUser||typeof esCuentaProfesor==='function'&&esCuentaProfesor()||!(S.ramos||[]).length&&!(S.historial||[]).length?''
    :currentUser.id+'|'+(S.periodoRamos||'')+'|'+(S.ramos||[]).map(r=>r.id+':'+(r.sigla||r.nombre)).join('|');
}
function cartasDeRamo(r){return cartasRamo.lista.filter(c=>c.ramo_id===r?.id);}
// El anuncio es de la primera: abierta una, el resto queda en la ficha.
function cartaPorAbrir(r){const x=cartasDeRamo(r);return x.length>0&&!x.some(c=>c.leida);}
// Una consulta por cuenta y por lista de ramos. Si la lista cambió recién, el
// servidor todavía no la conoce: se espera el respaldo.
async function cargarCartasRamo(){
  const clave=claveCartasRamo(),cliente=typeof supabaseClient==='undefined'?null:supabaseClient;
  if(clave===cartasRamo.clave)return;
  const primera=!cartasRamo.clave.startsWith(String(clave.split('|')[0]||'-')+'|');
  cartasRamo={clave,lista:primera?[]:cartasRamo.lista,listo:!primera&&cartasRamo.listo};
  if(!clave||!cliente)return;
  try{
    if(!primera&&typeof respaldoAlDia==='function'&&!(await respaldoAlDia()))return;
    if(cartasRamo.clave!==clave)return;
    const {data,error}=await cliente.rpc('ramo_cartas_recibidas');
    if(error||cartasRamo.clave!==clave||supabaseClient!==cliente)return;
    cartasRamo.lista=Array.isArray(data)?data.filter(c=>c&&typeof c.texto==='string'):[];cartasRamo.listo=true;
    if(!cartasRamo.lista.length)return;
    cargarBundleDiferido('hojas.js');
    // Suele llegar mientras Inicio recién se está mostrando: se repinta igual.
    if(S.ramos.some(cartaPorAbrir))renderHome();
    if(document.getElementById('screen-ramo')?.classList.contains('active'))pintarCartaFicha(S.ramos.find(r=>r.id===currentRamoId));
  }catch(e){} // Sin SQL o sin red, Inicio y la ficha siguen igual.
}
function pintarCartaFicha(r){
  const caja=document.getElementById('ramo-carta');if(!caja)return;
  const mias=cartasDeRamo(r);
  if(!mias.length){caja.hidden=true;caja.innerHTML='';caja.dataset.firma='';return;}
  // La ficha se repinta con cada nota: el sobre no parpadea ni pierde el foco.
  const n=mias.filter(c=>c.leida).length,firma=[r.id,r.nombre,r.sigla,r.color,n,...mias.map(c=>c.id)].join('|');
  if(caja.dataset.firma===firma)return;
  if(!bundleDiferidoCargado('hojas.js')){
    caja.hidden=true;caja.dataset.firma='';
    cargarBundleDiferido('hojas.js').then(ok=>{if(ok&&currentRamoId===r.id&&S.ramos.includes(r))pintarCartaFicha(r);});return;
  }
  pintarCartaEnFicha(caja,r,mias,n);caja.dataset.firma=firma;caja.hidden=false;
}
// La puerta de quien escribió, desde el ramo archivado en «Tus semestres».
function cartaHistorialHTML(h,r){
  return cartasRamo.listo&&h&&r&&contextoCalificarRamo(r,h.label)
    ?`<button type="button" class="carta-link carta-historial" data-accion="abrirCartaHistorial" data-args="${argsAccion(String(h.id),String(r.id))}">Carta al que viene</button>`:'';
}
function abrirCartaHistorial(histId,ramoId){
  const h=(S.historial||[]).find(x=>x.id===histId),r=h&&(h.ramos||[]).find(x=>x.id===ramoId);
  if(r)return abrirCartaRamo(r,{periodo:h.label,desde:'historial'});
}
// De un ramo recién opinado: si todavía no le escribió a quien viene.
async function cartaPorEscribir(r,periodo){
  const c=cartasRamo.listo&&contextoCalificarRamo(r,periodo);if(!c)return false;
  try{const {data,error}=await supabaseClient.rpc('ramo_carta_mia',argumentosCalificarRamo(c));return !error&&data?.puede_escribir===true&&!data.mia;}catch(e){return false;}
}
function abrirCartaRamo(...a){return llamarDiferido('hojas.js',abrirCartaRamo,a);}
