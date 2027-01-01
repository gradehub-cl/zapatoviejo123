// ─── ADMIN: CARTAS («Carta al que viene») ───────────────────────
// La que pasa el filtro se publica sola (supabase/ramo_cartas.sql). Acá se deciden
// las reportadas y las delicadas, y se miran o quitan las publicadas. El panel ve
// el texto y el ramo, nunca quién escribió. Se decide sobre una versión: si la
// persona la cambió mientras se leía, el servidor no aplica la decisión.
let cartasAdminVersion=0;
function cartaAdminHTML(c,ahora){
  const id=esc(c.id),reportes=Number(c.reportes)||0;
  const meta=[String(c.ramo_clave||'').toUpperCase(),nombreUniversidadAdmin(c.tenant),c.periodo,c.profesor?`Con ${c.profesor}`:'',c.nota==null?'Sin nota':`Muestra su ${Number(c.nota).toFixed(1).replace('.',',')}`,haceAdmin(c.actualizada,ahora)].filter(Boolean).join(' · ');
  const publicada=c.estado==='aprobada';
  return `<article class="adm-comentario" data-carta-admin="${id}" data-version="${esc(c.version)}"${publicada?' data-publicada':''}>
    <p class="adm-comentario-meta">${c.estado==='reportada'?`<b>${reportes===1?'La reportaron':`${reportes} reportes`}</b> · `:''}${esc(meta)}</p>
    <p class="adm-comentario-texto">${esc(c.texto)}</p>
    <div class="adm-comentario-acciones">${publicada&&c.vista?'':`<button type="button" class="clase-accion" data-carta-decide="si">${publicada?'Está bien':'Aprobar'}</button>`}<button type="button" class="clase-accion" data-carta-decide="no">${publicada?'Quitar':'No publicar'}</button></div>
  </article>`;
}
async function pintarCartasAdmin(raiz,{todos=false,publicadas=false}={}){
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
    else pintarFalloCarga(lista,'las cartas',()=>pintarCartasAdmin(raiz,{todos,publicadas}));
    contarHoyAdmin(raiz);return;
  }
  const cartas=Array.isArray(datos.cartas)?datos.cartas:[],total=Number(datos.total)||cartas.length;
  const yaSalieron=Array.isArray(datos.publicadas)?datos.publicadas:[],salieron=Number(datos.publicadas_total)||yaSalieron.length,sinVer=Number(datos.sin_ver)||0;
  // Las publicadas no suman a lo pendiente: nadie tiene que revisarlas.
  caja.dataset.pendientes=String(total);caja.hidden=!total&&!salieron;
  const visibles=todos?cartas:cartas.slice(0,MAX_COMENTARIOS_HOY);
  lista.innerHTML=(total?`<p class="admin-hig-nota">Estas esperan tu decisión: las reportaron o tocan un tema delicado.</p><div class="adm-comentarios-lista">${visibles.map(c=>cartaAdminHTML(c,ahora)).join('')}</div>`:'')+
    (visibles.length<cartas.length?`<button type="button" class="adm-hoy-mas" data-cartas-todas>Ver las ${milesViz(cartas.length)}</button>`:'')+
    (total>cartas.length?`<p class="admin-hig-nota">Se muestran ${cartas.length} de ${milesViz(total)}.</p>`:'')+
    (!salieron?'':!publicadas?`<button type="button" class="adm-hoy-mas" data-cartas-publicadas>Ver publicadas (${milesViz(salieron)}${sinVer?`, ${milesViz(sinVer)} sin ver`:''})</button>`
      :`<p class="admin-hig-nota">Ya están llegando. Quita las que nombren a alguien, insulten o den respuestas de pruebas.</p><div class="adm-comentarios-lista">${yaSalieron.map(c=>cartaAdminHTML(c,ahora)).join('')}</div>${salieron>yaSalieron.length?`<p class="admin-hig-nota">Se muestran ${yaSalieron.length} de ${milesViz(salieron)}.</p>`:''}`);
  contarHoyAdmin(raiz);
  lista.querySelector('[data-cartas-todas]')?.addEventListener('click',()=>pintarCartasAdmin(raiz,{todos:true,publicadas}));
  lista.querySelector('[data-cartas-publicadas]')?.addEventListener('click',()=>pintarCartasAdmin(raiz,{todos,publicadas:true}));
  lista.querySelectorAll('[data-carta-decide]').forEach(b=>b.addEventListener('click',async()=>{
    const art=b.closest('[data-carta-admin]'),eraPublicada='publicada' in art.dataset,botones=[...art.querySelectorAll('button')],aprobar=b.dataset.cartaDecide==='si';
    if(botones.some(x=>x.disabled))return;botones.forEach(x=>{x.disabled=true;});
    try{
      const {data,error}=await supabaseClient.rpc('admin_revisar_carta',{p_id:art.dataset.cartaAdmin,p_version:Number(art.dataset.version),p_aprobar:aprobar});
      if(error)throw error;
      if(!art.isConnected)return;
      if(data!==true){showToast('Esa carta cambió. Actualizamos la lista.',true);pintarCartasAdmin(raiz,{todos,publicadas});return;}
      art.innerHTML=`<p class="adm-comentario-hecho" role="status">${eraPublicada?(aprobar?'Vista. Sigue publicada.':'La quitamos. Ya no le llega a nadie.'):aprobar?'Aprobada. Ya puede llegar.':'No se publicó.'}</p>${eraPublicada&&!aprobar?'<button type="button" class="adm-hoy-mas" data-carta-deshacer>Deshacer</button>':''}`;
      const deshacer=art.querySelector('[data-carta-deshacer]');
      if(deshacer)deshacer.addEventListener('click',async()=>{
        deshacer.disabled=true;
        try{const r=await supabaseClient.rpc('admin_revisar_carta',{p_id:art.dataset.cartaAdmin,p_version:Number(art.dataset.version),p_aprobar:true});if(r.error)throw r.error;pintarCartasAdmin(raiz,{todos,publicadas});}
        catch(e){showToast(mensajeErrorAdmin(e,'No se guardó. Actualiza e intenta de nuevo.'),true);deshacer.disabled=false;}
      });
      if(!eraPublicada)caja.dataset.pendientes=String(Math.max(0,(Number(caja.dataset.pendientes)||1)-1));contarHoyAdmin(raiz);
    }catch(e){
      showToast(mensajeErrorAdmin(e,'No se guardó. Actualiza e intenta de nuevo.'),true);
      if(art.isConnected)botones.forEach(x=>{x.disabled=false;});
    }
  }));
}
