// ─── DESCUENTOS DEL ANUNCIO, DESDE EL PANEL DEL PROFE (Lucas, 2026-12-14) ────
// Dos descuentos por anuncio para quien llega desde GradeHub: primera clase
// (15% sugerido, porque el 10% ya es común) y alumno que vuelve. Cada uno con su
// código. Se aplican al tiro (profesor_codigos_anuncio) y el panel cuenta
// cuántas personas pidieron cada código, nunca quiénes.
// Regla de Lucas: el mejor descuento está en GradeHub.
const SUGERIDO_CODIGO_CLASE={primera:15,vuelve:10};
// Se recuerda la respuesta de la cuenta que preguntó. Una falla no es un «no»:
// se lanza y se olvida, para que «Reintentar» vuelva a preguntar.
let puedoPonerDescuento=null;
function puedoPonerDescuentoProfesor(){
  const cuenta=currentUser?.id;
  if(puedoPonerDescuento?.cuenta===cuenta)return puedoPonerDescuento.respuesta;
  const consulta=puedoPonerDescuento={cuenta};
  consulta.respuesta=(async()=>{
    try{
      const {data,error}=await supabaseClient.rpc('puedo_poner_descuento');
      if(error)throw error;
      return data===true;
    }catch(e){if(puedoPonerDescuento===consulta)puedoPonerDescuento=null;throw e;}
  })();
  return consulta.respuesta;
}
// Valida lo escrito. Pura: la prueban los tests.
function validarCodigosAnuncio(filas){
  const out={},vistos=new Set();
  for(const [tipo,{pct,codigo}] of Object.entries(filas)){
    // «15%» vale como 15: el % ya se ve al lado del campo.
    const p=String(pct??'').trim().replace(/\s*%$/,''),c=String(codigo??'').trim().toUpperCase();
    const n=p===''?null:Number(p);
    if(n!==null&&!(Number.isInteger(n)&&n>=1&&n<=50))return {ok:false,campo:tipo+'-pct',error:'El descuento va de 1% a 50%, en números enteros.'};
    if(c&&n===null)return {ok:false,campo:tipo+'-pct',error:'Para usar un código, pon también el porcentaje.'};
    if(c&&!/^[A-Z0-9][A-Z0-9_-]{2,19}$/.test(c))return {ok:false,campo:tipo+'-codigo',error:'El código usa de 3 a 20 letras o números, sin espacios.'};
    if(c&&vistos.has(c))return {ok:false,campo:tipo+'-codigo',error:'Usa un código distinto para cada tipo: así sabes cuál usaron.'};
    if(c)vistos.add(c);
    out[tipo]={pct:n,codigo:c||null};
  }
  return {ok:true,datos:out};
}
function descuentosProfesorHTML(id,actual,pedidos){
  const miles=n=>new Intl.NumberFormat('es-CL').format(n);
  const fila=(tipo,titulo,ayuda)=>{
    const pct=actual[tipo+'_pct'],codigo=actual[tipo+'_codigo']||'',n=pedidos&&Number.isInteger(pedidos[tipo])?pedidos[tipo]:null;
    return `<fieldset class="clase-descuento-fila"><legend>${titulo}</legend><p class="profesor-info">${ayuda}</p>
      <div class="clase-descuento-campos">
        <label><span>Descuento</span><span class="clase-descuento-pct"><input id="cd-${tipo}-pct-${esc(id)}" data-cd="${tipo}-pct" type="text" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="${SUGERIDO_CODIGO_CLASE[tipo]}" value="${pct==null?'':esc(pct)}"><i aria-hidden="true">%</i></span></label>
        <label><span>Código</span><input data-cd="${tipo}-codigo" type="text" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${tipo==='primera'?'PRIMERA15':'VUELVE10'}" value="${esc(codigo)}"></label>
      </div>
      ${n!==null&&pct!=null&&codigo?`<p class="clase-descuento-pedidos"><b>${miles(n)}</b> ${n===1?'persona pidió este código':'personas pidieron este código'}</p>`:''}
    </fieldset>`;
  };
  return `<h4>Descuentos</h4>
    <p class="profesor-info">Para quienes llegan desde GradeHub. El código se ve con «Ver código» en tu anuncio, así sabes cuántos alumnos te trae GradeHub. Funciona mejor si es tu mejor descuento abierto.</p>
    ${fila('primera','Primera clase','Para alumnos nuevos. Sugerimos 15%: el 10% ya es común.')}
    ${fila('vuelve','Alumno que vuelve','Para quien ya tomó clases contigo.')}
    <div class="clase-descuento-acciones"><button type="button" class="clase-accion" data-cd-guardar>Guardar descuentos</button><p class="profesor-estado" role="status" aria-live="polite"></p></div>`;
}
async function pintarDescuentosProfesor(caja){
  if(!caja||caja.dataset.listo)return;
  caja.dataset.listo='1';
  const id=caja.dataset.descuentosAnuncio;
  let actual,pedidos=null;
  try{
    if(!await puedoPonerDescuentoProfesor()){caja.innerHTML='';caja.hidden=true;return;}
    const [c,p]=await Promise.all([supabaseClient.rpc('mis_codigos_anuncio',{p_anuncio_id:id}),supabaseClient.rpc('codigos_pedidos_anuncio',{p_anuncio_id:id})]);
    if(c.error)throw c.error;
    actual=(Array.isArray(c.data)?c.data[0]:c.data)||{};
    if(!p.error&&Array.isArray(p.data)){pedidos={};p.data.forEach(f=>{if(Number.isInteger(f.cuentas))pedidos[f.tipo]=f.cuentas;});}
  }catch(e){
    caja.dataset.listo='';
    // Con un servidor sin esta función no hay nada que reintentar.
    if(e&&typeof sqlClasesDesactualizado==='function'&&sqlClasesDesactualizado(e)){caja.innerHTML='';caja.hidden=true;return;}
    pintarFalloCarga(caja,'tus descuentos',()=>pintarDescuentosProfesor(caja));
    caja.hidden=false;return;
  }
  if(!caja.isConnected)return;
  caja.innerHTML=descuentosProfesorHTML(id,actual,pedidos);caja.hidden=false;
  const estado=caja.querySelector('.profesor-estado'),guardar=caja.querySelector('[data-cd-guardar]');
  // Campo de texto, no type=number: así «15,5» llega tal cual y avisa, en vez de
  // llegar vacío y borrar en silencio el descuento que ya había.
  const marcarError=v=>{estado.textContent=v.error;estado.dataset.error='1';const campo=caja.querySelector(`[data-cd="${v.campo}"]`);if(campo){campo.setAttribute('aria-invalid','true');campo.focus();}};
  caja.addEventListener('input',e=>{
    if(!e.target.matches?.('[data-cd]'))return;
    e.target.removeAttribute('aria-invalid');
    if(estado.dataset.error){estado.textContent='';delete estado.dataset.error;}
  });
  const leer=t=>({pct:caja.querySelector(`[data-cd="${t}-pct"]`).value,codigo:caja.querySelector(`[data-cd="${t}-codigo"]`).value});
  guardar.addEventListener('click',async()=>{
    if(guardar.disabled)return;
    const v=validarCodigosAnuncio({primera:leer('primera'),vuelve:leer('vuelve')});
    if(!v.ok){marcarError(v);return;}
    caja.querySelectorAll('[data-cd][aria-invalid]').forEach(c=>c.removeAttribute('aria-invalid'));
    delete estado.dataset.error;
    guardar.disabled=true;estado.textContent='Guardando…';
    try{
      const {error}=await supabaseClient.rpc('profesor_codigos_anuncio',{p_anuncio_id:id,
        p_primera_pct:v.datos.primera.pct,p_primera_codigo:v.datos.primera.codigo,p_vuelve_pct:v.datos.vuelve.pct,p_vuelve_codigo:v.datos.vuelve.codigo});
      if(error){estado.textContent=/distinto/.test(String(error.message||''))?'Usa un código distinto para cada tipo.':'No pudimos guardar. Revisa los datos e intenta de nuevo.';return;}
      estado.textContent='Guardado. Ya se ve en tu anuncio.';
      ['primera','vuelve'].forEach(t=>{caja.querySelector(`[data-cd="${t}-codigo"]`).value=v.datos[t].codigo||'';});
    }catch(e){estado.textContent='No pudimos guardar. Revisa tu conexión e intenta de nuevo.';}
    finally{guardar.disabled=false;}
  });
}
