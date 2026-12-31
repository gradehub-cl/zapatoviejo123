// ─── ADMIN: CARTAS POR APROBAR («Carta al que viene») ───────────────────────
// Ninguna carta llega sin pasar por acá (supabase/ramo_cartas.sql). El panel ve
// el texto y el ramo, nunca quién escribió. Se aprueba una versión: si la
// persona la cambió mientras se leía, el servidor no la da por aprobada.
let cartasAdminVersion=0;
function cartaAdminHTML(c,ahora){
  const id=esc(c.id),reportes=Number(c.reportes)||0;
  const meta=[String(c.ramo_clave||'').toUpperCase(),nombreUniversidadAdmin(c.tenant),c.periodo,c.profesor?`Con ${c.profesor}`:'',c.nota==null?'Sin nota':`Muestra su ${Number(c.nota).toFixed(1).replace('.',',')}`,haceAdmin(c.actualizada,ahora)].filter(Boolean).join(' · ');
  return `<article class="adm-comentario" data-carta-admin="${id}" data-version="${esc(c.version)}">
    <p class="adm-comentario-meta">${c.estado==='reportada'?`<b>${reportes===1?'La reportaron':`${reportes} reportes`}</b> · `:''}${esc(meta)}</p>
    <p class="adm-comentario-texto">${esc(c.texto)}</p>
    <div class="adm-comentario-acciones"><button type="button" class="clase-accion" data-carta-decide="si">Aprobar</button><button type="button" class="clase-accion" data-carta-decide="no">No publicar</button></div>
  </article>`;
}
async function pintarCartasAdmin(raiz,{todos=false}={}){
  const caja=raiz&&typeof raiz.querySelector==='function'&&raiz.querySelector('#admin-cartas');if(!caja||typeof caja.querySelector!=='function')return;
  const lista=caja.querySelector('[data-cartas-lista]'),version=++cartasAdminVersion,ahora=Date.now();
  let datos;
  try{
    const {data,error}=await supabaseClient.rpc('admin_cartas');
    if(version!==cartasAdminVersion||!caja.isConnected)return;
    if(error)throw error;
    datos=data&&typeof data==='object'?data:{};
  }catch(e){
    if(version!==cartasAdminVersion||!caja.isConnected)return;
    // Sin el SQL la sección no aparece.
    caja.hidden=sqlClasesDesactualizado(e);caja.dataset.pendientes='0';
    if(caja.hidden)lista.innerHTML='';
    else pintarFalloCarga(lista,'las cartas',()=>pintarCartasAdmin(raiz,{todos}));
    contarHoyAdmin(raiz);return;
  }
  const cartas=Array.isArray(datos.cartas)?datos.cartas:[],total=Number(datos.total)||cartas.length;
  caja.dataset.pendientes=String(total);caja.hidden=!total;
  const visibles=todos?cartas:cartas.slice(0,MAX_COMENTARIOS_HOY);
  lista.innerHTML=`<p class="admin-hig-nota">Aprueba lo que ayude a pasar el ramo. No publiques nombres de personas, insultos ni respuestas de pruebas.</p><div class="adm-comentarios-lista">${visibles.map(c=>cartaAdminHTML(c,ahora)).join('')}</div>`+
    (visibles.length<cartas.length?`<button type="button" class="adm-hoy-mas" data-cartas-todas>Ver las ${milesViz(cartas.length)}</button>`:'')+
    (total>cartas.length?`<p class="admin-hig-nota">Se muestran ${cartas.length} de ${milesViz(total)}.</p>`:'');
  contarHoyAdmin(raiz);
  lista.querySelector('[data-cartas-todas]')?.addEventListener('click',()=>pintarCartasAdmin(raiz,{todos:true}));
  lista.querySelectorAll('[data-carta-decide]').forEach(b=>b.addEventListener('click',async()=>{
    const art=b.closest('[data-carta-admin]'),botones=[...art.querySelectorAll('button')],aprobar=b.dataset.cartaDecide==='si';
    if(botones.some(x=>x.disabled))return;botones.forEach(x=>{x.disabled=true;});
    try{
      const {data,error}=await supabaseClient.rpc('admin_revisar_carta',{p_id:art.dataset.cartaAdmin,p_version:Number(art.dataset.version),p_aprobar:aprobar});
      if(error)throw error;
      if(!art.isConnected)return;
      if(data!==true){showToast('Esa carta cambió. Actualizamos la lista.',true);pintarCartasAdmin(raiz,{todos});return;}
      art.innerHTML=`<p class="adm-comentario-hecho" role="status">${aprobar?'Aprobada. Ya puede llegar.':'No se publicó.'}</p>`;
      caja.dataset.pendientes=String(Math.max(0,(Number(caja.dataset.pendientes)||1)-1));contarHoyAdmin(raiz);
    }catch(e){
      showToast(mensajeErrorAdmin(e,'No se guardó. Actualiza e intenta de nuevo.'),true);
      if(art.isConnected)botones.forEach(x=>{x.disabled=false;});
    }
  }));
}
