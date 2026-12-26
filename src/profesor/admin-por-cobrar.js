// ─── POR COBRAR (admin · Anuncios) ──────────────────────────────────────────
//
// Cuánto deben los profes por sus campañas, sin anotar nada a mano (Lucas,
// 2026-12-14). El consumo sale de costo_campana() (nunca pasa del tope) y lo
// pagado, de admin.cobros con estado «cobrado». Lo que se debe es la resta:
// ya no depende de que alguien marque «En deuda».
//
// Una campaña republicada antes de vencer es la misma campaña: su costo suma
// las publicaciones anteriores, así que lo pagado también se suma desde su
// inicio (admin_inicio_campanas, supabase/anuncios_por_cobrar.sql). Sin ese
// SQL solo cuenta lo pagado de la publicación actual.
//
// Destino estable para otros paneles: data-admin-ir="anuncios:cobros".
const DIAS_ATRASO_COBRO=7;
// {anuncio_id: inicio} desde el RPC; '-infinity' = medido desde siempre.
function iniciosCampanaAdmin(filas){
  const m=new Map();
  for(const f of Array.isArray(filas)?filas:[]){
    if(!f||!f.anuncio_id)continue;
    const t=/^-inf/i.test(String(f.inicio))?-Infinity:Date.parse(f.inicio);
    if(!Number.isNaN(t))m.set(f.anuncio_id,t);
  }
  return m;
}
function cobrosAnuncioAdmin(a){
  return Array.isArray(a.cobros)?a.cobros:a.cobro?[{...a.cobro,publicado_at:a.publicado_at}]:[];
}
// Una campaña: lo consumido, lo pagado y lo que queda, con su estado.
function cuentaCampanaAdmin(a,ahora=Date.now(),inicios=null){
  const costo=costoCampanaClase(a.campana);
  if(!a.publicado_at||!costo||costo.sinCosto)return null;
  const pub=Date.parse(a.publicado_at),inicio=inicios&&inicios.has(a.id)?inicios.get(a.id):pub;
  const cobros=cobrosAnuncioAdmin(a),t=c=>Date.parse(c.publicado_at);
  const deCampana=c=>t(c)>=Math.min(inicio,pub)&&t(c)<=pub;
  const pagado=cobros.filter(c=>c.estado==='cobrado'&&deCampana(c)).reduce((n,c)=>n+(Number(c.monto_clp)||0),0);
  // Campañas anteriores del mismo anuncio: solo cuenta lo anotado («En deuda»).
  const deudasAnteriores=cobros.filter(c=>c.estado==='deuda'&&!deCampana(c));
  const deudaAnterior=deudasAnteriores.reduce((n,c)=>n+(Number(c.monto_clp)||0),0);
  const vig=vigenciaAnuncio(a,ahora),enCurso=vig==='publicado'||vig==='programado';
  const consumido=costo.total,saldo=Math.max(0,consumido-pagado);
  const vence=Date.parse(a.vence_at||''),fin=enCurso?vence:Math.min(Number.isFinite(vence)?vence:ahora,ahora);
  const atrasado=!enCurso&&saldo>0&&Number.isFinite(fin)&&ahora-fin>DIAS_ATRASO_COBRO*864e5;
  const ultimoPago=cobros.filter(c=>c.estado==='cobrado'&&deCampana(c)).map(c=>Date.parse(c.actualizado_at||c.publicado_at)).filter(Number.isFinite).sort((x,y)=>y-x)[0]??null;
  return {a,costo,consumido,pagado,saldo,deudaAnterior,deudasAnteriores,enCurso,vig,fin,atrasado,ultimoPago,
    pagadoPublicacion:cobros.filter(c=>c.estado==='cobrado'&&t(c)===pub).reduce((n,c)=>n+(Number(c.monto_clp)||0),0)};
}
function mesChileAdmin(t){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit'}).format(new Date(t));}
// Totales para las cifras de arriba y para otros paneles (bandeja «Hoy»).
function porCobrarAdmin(profesores,ahora=Date.now(),inicios=null){
  // deudas: cada monto que suma «Te deben», con la fecha de su publicación
  // (el gráfico «Cobrado por mes» los reparte por mes sin contar distinto).
  const r={debe:0,enCurso:0,topeEnCurso:0,activas:0,terminadasDebe:0,pagadoMes:0,pagadoTotal:0,desde:null,proximo:null,profes:[],deudas:[]};
  const anotar=(publicado,monto)=>{if(monto>0)r.deudas.push({t:Date.parse(publicado),monto});};
  const mes=mesChileAdmin(ahora);
  for(const p of profesores||[]){
    const campanas=[];let debe=0,enCurso=0,pagado=0,atrasadas=0,conCosto=0,sinCosto=0;
    for(const a of p.anuncios||[]){
      for(const c of cobrosAnuncioAdmin(a))if(c.estado==='cobrado'){
        const m=Number(c.monto_clp)||0,cuando=Date.parse(c.actualizado_at||c.publicado_at);
        r.pagadoTotal+=m;if(Number.isFinite(cuando)){if(mesChileAdmin(cuando)===mes)r.pagadoMes+=m;if(r.desde===null||cuando<r.desde)r.desde=cuando;}
      }
      const k=cuentaCampanaAdmin(a,ahora,inicios);
      if(!k){
        if(a.publicado_at&&costoCampanaClase(a.campana)?.sinCosto){sinCosto++;continue;}
        // Sin cuenta de campaña (anuncio antiguo): solo vale lo anotado «En deuda».
        for(const c of cobrosAnuncioAdmin(a))if(c.estado==='deuda'){const m=Number(c.monto_clp)||0;debe+=m;anotar(c.publicado_at,m);}
        continue;
      }
      conCosto++;campanas.push(k);pagado+=k.pagado;debe+=k.deudaAnterior;
      for(const c of k.deudasAnteriores)anotar(c.publicado_at,Number(c.monto_clp)||0);
      if(k.enCurso){enCurso+=k.saldo;r.enCurso+=k.saldo;r.activas++;r.topeEnCurso+=k.costo.tope||0;}
      else{debe+=k.saldo;if(k.saldo>0){r.terminadasDebe++;anotar(a.publicado_at,k.saldo);}if(k.atrasado)atrasadas++;}
      const candidato=!k.enCurso&&k.saldo>0?{k,p,peso:0,t:k.fin}:k.enCurso&&k.saldo>0?{k,p,peso:1,t:k.fin}:null;
      if(candidato&&(!r.proximo||candidato.peso<r.proximo.peso||candidato.peso===r.proximo.peso&&candidato.t<r.proximo.t))r.proximo=candidato;
    }
    r.debe+=debe;
    if(conCosto||sinCosto||debe)r.profes.push({p,campanas,debe,enCurso,pagado,atrasadas,sinCosto});
  }
  // Primero quien más debe; los que están al día, al final.
  r.profes.sort((x,y)=>y.debe-x.debe||y.enCurso-x.enCurso||String(x.p.nombre||'').localeCompare(String(y.p.nombre||''),'es'));
  return r;
}
const fechaCobroAdmin=t=>new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',timeZone:'America/Santiago'}).format(new Date(t));
function cuandoTerminoAdmin(k,ahora){
  if(k.enCurso)return Number.isFinite(k.fin)?`termina ${fechaCobroAdmin(k.fin)}`:'activa';
  const dias=diasEntreFechasClase(diaMetricasChile(k.fin),diaMetricasChile(ahora));
  return dias<=0?'terminó hoy':dias===1?'terminó ayer':`terminó hace ${dias} días`;
}
// Barra apilada: pagado | debe | en curso. Partes en proporción del total.
function barraCobroAdminHTML(partes,clase=''){
  const total=partes.reduce((n,[,v])=>n+v,0);
  return `<span class="pc-barra${clase?' '+clase:''}" aria-hidden="true">${total?partes.filter(([,v])=>v>0).map(([c,v])=>`<i class="pc-${c}" style="flex-grow:${v}"></i>`).join(''):''}</span>`;
}
function chipCampanaAdmin(k,ahora){
  if(k.enCurso){const d=diasRestantesAnuncio(k.a,ahora);return `<span class="pc-chip">${k.vig==='programado'?'Programada':`Activa${d!=null?` · ${d} ${d===1?'día':'días'}`:''}`}</span>`;}
  if(k.saldo>0)return `<span class="pc-chip${k.atrasado?' pc-chip-atraso':''}">${k.atrasado?'Atrasada':'Por cobrar'}</span>`;
  return '<span class="pc-chip pc-chip-ok">Pagada</span>';
}
function campanaCobroAdminHTML(k,ahora){
  const a=k.a,tope=k.costo.tope,pct=tope?Math.round(100*Math.min(1,k.consumido/tope)):null;
  const meta=[(a.ramos_siglas||[]).join(' · '),cuandoTerminoAdmin(k,ahora),k.ultimoPago&&!k.saldo?`pagó ${fechaCobroAdmin(k.ultimoPago)}`:''].filter(Boolean).join(' · ');
  const boton=k.saldo>0?`<button type="button" class="${k.enCurso?'clase-accion':'accion-principal'}" data-pc-pagar="${esc(a.id)}" aria-expanded="false" aria-controls="pc-hoja-${esc(a.id)}">${k.enCurso?'Cobrar ahora':'Marcar pagado'}</button>`
    :k.pagadoPublicacion>0?`<button type="button" class="clase-accion" data-pc-deshacer="${esc(a.id)}">Deshacer</button>`:'';
  return `<li class="pc-campana" data-pc-campana="${esc(a.id)}">
    <div class="pc-c-id"><button type="button" class="pc-c-ver" data-cc-abrir="${esc(a.id)}" aria-haspopup="dialog"><b>${esc(a.titulo||'Sin título')}</b><span class="pc-c-ver-pista">Abrir campaña <i aria-hidden="true">›</i></span></button>${chipCampanaAdmin(k,ahora)}<small>${esc(meta)}</small></div>
    <div class="pc-c-consumo">${barraCobroAdminHTML([[k.enCurso?'curso':k.saldo?'debe':'pagado',k.consumido],['resto',Math.max(0,(tope||k.consumido)-k.consumido)]],'pc-barra-fina')}
      <small><span>${esc(pesosClase(k.consumido))}${tope?` de ${esc(pesosClase(tope))}`:''}</span>${pct!=null?`<span>${pct}%</span>`:''}</small></div>
    <span class="pc-num pc-c-pagado"><small>Pagado</small><b class="${k.pagado?'pc-ok':''}">${esc(pesosClase(k.pagado))}</b></span>
    <span class="pc-num"><small>${k.enCurso?'Va en':'Debe'}</small><b class="${k.atrasado?'pc-atraso':k.saldo&&!k.enCurso?'':'pc-tenue'}">${esc(pesosClase(k.saldo))}</b></span>
    <div class="pc-c-accion">${boton}</div>
    <div class="pc-hoja" id="pc-hoja-${esc(a.id)}" data-pc-hoja="${esc(a.id)}" hidden></div>
  </li>`;
}
function hojaPagoAdminHTML(k,prefijo='pc'){
  const id=esc(prefijo+'-'+k.a.id);
  return `<fieldset class="pc-pago"><legend>Marcar pagado</legend>
    <div class="pc-opciones" role="radiogroup" aria-label="Monto">
      <button type="button" role="radio" aria-checked="true" data-pc-opcion="todo">Todo · ${esc(pesosClase(k.saldo))}</button>
      <button type="button" role="radio" aria-checked="false" data-pc-opcion="otro">Otro monto</button></div>
    <label class="adm-oculto" for="monto-${id}">Monto pagado</label>
    <input id="monto-${id}" class="pc-monto" type="text" inputmode="numeric" autocomplete="off" data-pc-monto value="${esc(textoPesosEscrito(k.saldo))}" readonly>
    <p class="pc-queda" data-pc-queda>Queda <b>$0</b></p>
    <p class="profesor-info" role="alert" data-pc-error></p>
    <div class="pc-pago-acciones"><button type="button" class="clase-accion" data-pc-cancelar>Cancelar</button><button type="button" class="accion-principal" data-pc-confirmar>Marcar pagado</button></div>
  </fieldset>`;
}
function porCobrarAdminHTML(profesores,ahora=Date.now(),inicios=null){
  const r=porCobrarAdmin(profesores,ahora,inicios),px=r.proximo;
  const mes=new Intl.DateTimeFormat('es-CL',{month:'long',timeZone:'America/Santiago'}).format(new Date(ahora));
  const cifra=(clase,titulo,valor,pie)=>`<div class="pc-cifra"><span><i class="pc-punto pc-${clase}" aria-hidden="true"></i>${esc(titulo)}</span><strong>${esc(valor)}</strong><small>${esc(pie)}</small></div>`;
  const proximo=px?`<div class="pc-proximo"><span>Próximo cobro</span><strong>${esc(pesosClase(px.k.saldo))}</strong>
      <small><b>${esc(px.p.nombre||'Sin nombre')}</b> · ${esc(px.k.a.titulo||'Sin título')} · ${esc(cuandoTerminoAdmin(px.k,ahora))}</small>
      ${px.k.enCurso?`<button type="button" class="accion-principal" data-cc-abrir="${esc(px.k.a.id)}" aria-haspopup="dialog">Ver campaña</button>`:`<button type="button" class="accion-principal" data-pc-ir="${esc(px.k.a.id)}" data-pc-ir-prof="${esc(px.p.user_id)}">Marcar pagado</button>`}</div>`
    :'<div class="pc-proximo pc-proximo-vacio"><span>Próximo cobro</span><strong>Al día</strong><small>Nadie debe nada.</small></div>';
  const fila=({p,campanas,debe,enCurso,pagado,atrasadas,sinCosto})=>{
    const n=campanas.length+sinCosto,sub=`${n} ${n===1?'campaña':'campañas'}${!campanas.length?' · sin costo':!debe&&!enCurso?' · al día':''}`;
    return `<li class="pc-prof"><details data-pc-prof="${esc(p.user_id)}"><summary>
      <span class="pc-id"><span class="pe-avatar" aria-hidden="true">${esc(Array.from(String(p.nombre||'P'))[0])}</span><span><b>${esc(p.nombre||'Sin nombre')}</b><small>${esc(sub)}</small></span></span>
      ${barraCobroAdminHTML([['pagado',pagado],['debe',debe],['curso',enCurso]])}
      <span class="pc-num pc-col-pagado"><small>Pagado</small><b>${campanas.length?esc(pesosClase(pagado)):'—'}</b></span>
      <span class="pc-num pc-col-debe"><small>Te debe</small><b class="${atrasadas?'pc-atraso':debe?'':'pc-tenue'}">${esc(pesosClase(debe))}</b>${atrasadas?`<small class="pc-atraso">${atrasadas} ${atrasadas===1?'atrasada':'atrasadas'}</small>`:enCurso?`<small>+${esc(pesosClase(enCurso))} en curso</small>`:''}</span>
      <span class="pc-flecha" aria-hidden="true">›</span></summary>
      ${campanas.length?`<ul class="pc-campanas">${campanas.sort((x,y)=>(x.enCurso-y.enCurso)||(y.saldo-x.saldo)).map(k=>campanaCobroAdminHTML(k,ahora)).join('')}</ul>`:'<p class="pc-vacio">Solo campañas sin costo.</p>'}
    </details></li>`;
  };
  return `<section class="pc" aria-label="Por cobrar">
    <div class="pc-arriba">
      ${cifra('debe','Te deben',pesosClase(r.debe),`${r.terminadasDebe} ${r.terminadasDebe===1?'campaña terminada':'campañas terminadas'}`)}
      ${cifra('curso','En curso',pesosClase(r.enCurso),`${r.activas} ${r.activas===1?'activa':'activas'}${r.topeEnCurso?` · tope ${pesosClase(r.topeEnCurso)}`:''}`)}
      ${cifra('pagado',`Pagado en ${mes}`,pesosClase(r.pagadoMes),r.desde!==null?`${pesosClase(r.pagadoTotal)} desde ${new Intl.DateTimeFormat('es-CL',{month:'long',timeZone:'America/Santiago'}).format(new Date(r.desde))}`:'Sin pagos registrados')}
      ${proximo}
    </div>
    ${r.profes.length?`<div class="pc-leyenda" aria-hidden="true"><span><i class="pc-punto pc-pagado"></i>Pagado</span><span><i class="pc-punto pc-debe"></i>Te debe</span><span><i class="pc-punto pc-curso"></i>En curso</span></div>
    <ul class="pc-profes">${r.profes.map(fila).join('')}</ul>`:'<p class="pc-vacio">Todavía no hay campañas con costo.</p>'}
  </section>`;
}
// Pagar suma al cobro de la publicación actual: lo de antes no se pisa.
// Apretar una campaña abre su centro de control (data-cc-abrir, un solo
// oyente en pintarPanelAdmin).
function enlazarPorCobrarAdmin(raiz,profesores,ahora,inicios,repintar){
  const caja=raiz.querySelector('[data-admin-por-cobrar]');
  if(!caja||typeof caja.querySelectorAll!=='function')return;
  const cuentas=new Map(profesores.flatMap(p=>(p.anuncios||[]).map(a=>[a.id,cuentaCampanaAdmin(a,ahora,inicios)])).filter(([,k])=>k));
  const abrirProfe=(id,anuncio)=>{
    const d=[...caja.querySelectorAll('[data-pc-prof]')].find(x=>x.dataset.pcProf===id);
    if(d)d.open=true;
    const boton=anuncio&&[...caja.querySelectorAll('[data-pc-pagar]')].find(b=>b.dataset.pcPagar===anuncio);
    if(boton){boton.focus();return boton;}
    d?.querySelector('summary')?.focus();
    return null;
  };
  caja.querySelectorAll('[data-pc-ir]').forEach(b=>b.addEventListener('click',()=>{
    const boton=abrirProfe(b.dataset.pcIrProf,b.dataset.pcIr);
    if(boton&&!cuentas.get(b.dataset.pcIr)?.enCurso)boton.click();
  }));
  caja.querySelectorAll('[data-pc-pagar]').forEach(b=>b.addEventListener('click',()=>abrirPagoCampanaAdmin(b,caja.querySelector(`#pc-hoja-${b.dataset.pcPagar}`),cuentas.get(b.dataset.pcPagar),repintar)));
  caja.querySelectorAll('[data-pc-deshacer]').forEach(b=>b.addEventListener('click',()=>{
    const k=cuentas.get(b.dataset.pcDeshacer);if(!k)return;
    showConfirm('¿Deshacer el pago?',`Se quita el pago de ${pesosClase(k.pagadoPublicacion)} de esta publicación y vuelve a quedar por cobrar.`,async()=>{
      try{
        const r=await marcarCobroAdmin({p_anuncio_id:k.a.id,p_publicado_at:k.a.publicado_at,p_estado:'pendiente',p_monto_clp:null});
        if(r.error||r.data!==true){showToast(mensajeErrorAdmin(r.error,'No se pudo deshacer.'),true);return;}
        showToast('Pago quitado');await repintar();
      }catch(e){showToast('No pudimos deshacer el pago. Intenta de nuevo.',true);}
    },{label:'Deshacer',danger:false,focusCancel:true});
  }));
  return {abrirProfe};
}
// La hoja de «Marcar pagado»: la usan Por cobrar y el centro de control.
function abrirPagoCampanaAdmin(b,hoja,k,repintar,prefijo='pc'){
  if(!k||!hoja)return;
  if(!hoja.hidden){hoja.hidden=true;b.setAttribute('aria-expanded','false');return;}
  hoja.innerHTML=hojaPagoAdminHTML(k,prefijo);hoja.hidden=false;b.setAttribute('aria-expanded','true');
  const monto=hoja.querySelector('[data-pc-monto]'),queda=hoja.querySelector('[data-pc-queda]'),error=hoja.querySelector('[data-pc-error]');
  const opciones=[...hoja.querySelectorAll('[data-pc-opcion]')],confirmar=hoja.querySelector('[data-pc-confirmar]');
  campoPesos(monto);
  const leer=()=>pesosDeTexto(monto.value);
  const actualizar=()=>{const v=leer();queda.innerHTML=`Queda <b>${esc(pesosClase(Number.isSafeInteger(v)?Math.max(0,k.saldo-v):k.saldo))}</b>`;error.textContent='';monto.removeAttribute('aria-invalid');};
  opciones.forEach(o=>o.addEventListener('click',()=>{
    const todo=o.dataset.pcOpcion==='todo';
    opciones.forEach(x=>x.setAttribute('aria-checked',String(x===o)));
    if(todo){monto.value=textoPesosEscrito(k.saldo);monto.readOnly=true;monto.setAttribute('readonly','');}
    else{monto.readOnly=false;monto.removeAttribute('readonly');monto.value='';monto.focus();}
    actualizar();
  }));
  monto.addEventListener('input',actualizar);
  hoja.querySelector('[data-pc-cancelar]').addEventListener('click',()=>{hoja.hidden=true;b.setAttribute('aria-expanded','false');b.focus();});
  confirmar.addEventListener('click',async()=>{
    const v=leer();
    if(!Number.isSafeInteger(v)||v<1||v>k.saldo){error.textContent=`Escribe un monto entre $1 y ${pesosClase(k.saldo)}.`;monto.setAttribute('aria-invalid','true');monto.focus();return;}
    const total=k.pagadoPublicacion+v;
    if(confirmar.disabled||total>5000000)return;
    confirmar.disabled=true;
    try{
      const r=await marcarCobroAdmin({p_anuncio_id:k.a.id,p_publicado_at:k.a.publicado_at,p_estado:'cobrado',p_monto_clp:total});
      if(r.error||r.data!==true){error.textContent=mensajeErrorAdmin(r.error,'No se guardó el pago. Actualiza e intenta de nuevo.');return;}
      showToast(`Pago de ${pesosClase(v)} registrado`);await repintar();
    }catch(e){error.textContent='No pudimos guardar el pago. Revisa tu conexión.';}
    finally{if(confirmar.isConnected)confirmar.disabled=false;}
  });
  (opciones[0]||monto).focus();
}
