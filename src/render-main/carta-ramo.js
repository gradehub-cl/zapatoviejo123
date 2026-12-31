// ─── CARTA AL QUE VIENE (Lucas, 2026-12-30) ─────────────────────────────────
// Quien terminó un ramo le deja unas líneas a quien lo toma después. Acá vive lo
// que se necesita al abrir: qué cartas llegaron y dónde se anuncian. El sobre, la
// carta y el editor van en hojas.js (src/hojas/carta-ramo.js).
// Solo en memoria: ni las cartas ni lo leído entran a S. Sin
// supabase/ramo_cartas.sql la consulta falla y no se ve nada de esto.
let cartasRamo={clave:'',lista:[],pedir:[],listo:false};
function claveCartasRamo(){
  return typeof currentUser==='undefined'||!currentUser||typeof esCuentaProfesor==='function'&&esCuentaProfesor()||!(S.ramos||[]).length&&!(S.historial||[]).length?''
    :currentUser.id+'|'+(S.periodoRamos||'')+'|'+(S.ramos||[]).map(r=>r.id+':'+(r.sigla||r.nombre)+':'+(r.seccion||'')).join('|');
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
  cartasRamo={clave,lista:primera?[]:cartasRamo.lista,pedir:primera?[]:cartasRamo.pedir,listo:!primera&&cartasRamo.listo};
  if(!clave||!cliente)return;
  try{
    if(!primera&&typeof respaldoAlDia==='function'&&!(await respaldoAlDia()))return;
    if(cartasRamo.clave!==clave)return;
    const {data,error}=await cliente.rpc('ramo_cartas_recibidas');
    if(error||cartasRamo.clave!==clave||supabaseClient!==cliente)return;
    cartasRamo.lista=Array.isArray(data)?data.filter(c=>c&&typeof c.texto==='string'):[];cartasRamo.listo=true;
    if((S.historial||[]).length&&cartaPedirPendiente())cliente.rpc('ramo_cartas_pedir').then(({data,error})=>{
      if(error||cartasRamo.clave!==clave||!Array.isArray(data))return;
      cartasRamo.pedir=data;pintarPedirCartas();
    },()=>{});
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
// La carta no usa la sección: basta un ramo archivado con su semestre.
function contextoCarta(r,periodo){
  if(typeof currentUser==='undefined'||!currentUser||esCuentaProfesor()||!r)return null;
  const p=typeof codigoPeriodo==='function'&&codigoPeriodo(periodo)||periodo;
  return /^20\d{2}-[12v]$/.test(p||'')?{p_ramo_id:r.id,p_periodo:p}:null;
}
// ── Pedirla a quienes ya tomaron ramos (Lucas, 2026-12-30) ──
// Una tarjeta en Inicio, bajo los ramos. El servidor dice de cuáles: terminados,
// sin carta suya y con gente suficiente para que llegue. «Ahora no» la calla por
// el semestre en este dispositivo.
let cartaPedirCallada='';
function claveCartaPedir(){return `gh_carta_pedir_v1:${currentUser?.id}:${semester()}`;}
function cartaPedirPendiente(){
  const k=claveCartaPedir();try{return cartaPedirCallada!==k&&localStorage.getItem(k)!=='1';}catch(e){return cartaPedirCallada!==k;}
}
function callarPedirCartas(){
  cartaPedirCallada=claveCartaPedir();try{localStorage.setItem(cartaPedirCallada,'1');}catch(e){}
  pintarPedirCartas();
}
function ramosParaCarta(){
  return cartasRamo.pedir.flatMap(x=>(S.historial||[]).flatMap(h=>h&&codigoPeriodo(h.label)===x.periodo?(h.ramos||[]).filter(r=>r&&r.id===x.ramo_id).map(r=>({r,periodo:h.label})):[]));
}
function pintarPedirCartas(){
  const caja=document.getElementById('home-cartas');if(!caja)return;
  // Un pedido a la vez: si falta opinar del último semestre, ese va primero y
  // al terminarlo se ofrece la carta. Tampoco junto a una carta por abrir.
  const lista=cartasRamo.pedir.length&&cartaPedirPendiente()&&!S.ramos.some(cartaPorAbrir)
    &&!(typeof opinarEntreSemestres==='function'&&entreSemestresDisponible()&&opinarEntreSemestres())?ramosParaCarta():[];
  caja.hidden=!lista.length;if(!lista.length){caja.innerHTML='';return;}
  const n=lista.length,primero=esc(lista[0].r.nombre);
  caja.innerHTML=`<h2 id="home-cartas-titulo">Déjale una carta al que viene</h2><p>${n===1?`Ya tomaste ${primero}.`:`Ya tomaste ${primero} y ${n-1} ramo${n===2?'':'s'} más.`} ¿Qué te habría servido saber el primer día?</p>
    <div class="semestre-nuevo-acciones"><button type="button" class="semestre-nuevo-siguen" data-carta-pedir="si">Escribir</button><button type="button" class="semestre-nuevo-siguen carta-ahora-no" data-carta-pedir="no">Ahora no</button></div>`;
  caja.querySelector('[data-carta-pedir="si"]').onclick=()=>abrirPedirCartas(ramosParaCarta());
  caja.querySelector('[data-carta-pedir="no"]').onclick=()=>{if(typeof track==='function')track('carta_pedida',{accion:'ahora_no'});callarPedirCartas();};
}
function cartaEscrita(r){cartasRamo.pedir=cartasRamo.pedir.filter(x=>x.ramo_id!==r.id);pintarPedirCartas();}
// La puerta de quien escribió, desde el ramo archivado en «Tus semestres».
function cartaHistorialHTML(h,r){
  return cartasRamo.listo&&h&&r&&contextoCarta(r,h.label)
    ?`<button type="button" class="carta-link carta-historial" data-accion="abrirCartaHistorial" data-args="${argsAccion(String(h.id),String(r.id))}">Carta al que viene</button>`:'';
}
function abrirCartaHistorial(histId,ramoId){
  const h=(S.historial||[]).find(x=>x.id===histId),r=h&&(h.ramos||[]).find(x=>x.id===ramoId);
  if(r)return abrirCartaRamo(r,{periodo:h.label,desde:'historial'});
}
// De un ramo recién opinado: si todavía no le escribió a quien viene.
async function cartaPorEscribir(r,periodo){
  const c=cartasRamo.listo&&contextoCarta(r,periodo);if(!c)return false;
  try{const {data,error}=await supabaseClient.rpc('ramo_carta_mia',c);return !error&&data?.puede_escribir===true&&!data.mia;}catch(e){return false;}
}
function abrirCartaRamo(...a){return llamarDiferido('hojas.js',abrirCartaRamo,a);}
function abrirPedirCartas(...a){return llamarDiferido('hojas.js',abrirPedirCartas,a);}
