// ─── CÓDIGOS DE DESCUENTO POR TIPO DE ALUMNO (Lucas, 2026-12-14) ────────────
// Un anuncio puede tener dos descuentos para quien llega desde GradeHub: el de
// la primera clase y el de quien ya tomó clases con ese profe. El código se ve
// al tocar «Ver código» con sesión iniciada: así el profe sabe cuántas
// personas le trajo GradeHub (anuncio_codigos_tipo.sql). Nunca sabe quiénes.
const TIPOS_CODIGO_CLASE=[['primera','en tu primera clase'],['vuelve','si ya tomaste clases con este profe']];
const descuentosClaseCache=new Map();
function descuentosDeAnuncio(id){
  if(!id||typeof supabaseClient==='undefined'||!supabaseClient)return Promise.resolve(null);
  if(!descuentosClaseCache.has(id))descuentosClaseCache.set(id,(async()=>{
    try{
      const {data,error}=await supabaseClient.rpc('descuentos_anuncio',{p_anuncio_id:id});
      if(error){descuentosClaseCache.delete(id);return null;}
      const f=Array.isArray(data)?data[0]:data;
      return f||{};
    }catch(e){descuentosClaseCache.delete(id);return null;}
  })());
  return descuentosClaseCache.get(id);
}
// Las filas que se muestran, a partir de la respuesta del servidor. Pura: la
// prueban los tests.
function filasDescuentosClase(d){
  if(!d)return [];
  const pct=n=>Number.isInteger(n)&&n>=1&&n<=50?n:null;
  return TIPOS_CODIGO_CLASE.map(([tipo,texto])=>{
    const p=pct(d[tipo+'_pct']);
    return p?{tipo,texto,pct:p,conCodigo:d[tipo+'_con_codigo']===true}:null;
  }).filter(Boolean);
}
function descuentosClaseHTML(filas,{conSesion=true}={}){
  if(!filas.length)return '';
  return `<section class="catalogo-codigos" aria-label="Descuentos por venir de GradeHub"><h4>Descuentos por venir de GradeHub</h4><ul>${filas.map(f=>
    `<li data-codigo-fila="${esc(f.tipo)}"><span><b>−${f.pct}%</b> ${esc(f.texto)}</span>${
      !f.conCodigo?'<small>Dile que vienes de GradeHub.</small>'
      :conSesion?`<button type="button" class="catalogo-codigo-ver" data-pedir-codigo="${esc(f.tipo)}">Ver código</button>`
      :'<small>Inicia sesión para ver el código.</small>'}</li>`).join('')}</ul></section>`;
}
async function pintarDescuentosClase(caja){
  if(!caja||caja.dataset.listo)return;
  caja.dataset.listo='1';
  const id=caja.dataset.codigosClase;
  const filas=filasDescuentosClase(await descuentosDeAnuncio(id));
  if(!caja.isConnected)return;
  const conSesion=typeof currentUser!=='undefined'&&!!currentUser;
  caja.innerHTML=descuentosClaseHTML(filas,{conSesion});
  caja.hidden=!filas.length;
  caja.querySelectorAll('[data-pedir-codigo]').forEach(b=>b.addEventListener('click',()=>pedirCodigoClase(id,b)));
}
async function pedirCodigoClase(id,boton){
  if(!boton||boton.getAttribute('aria-busy')==='true')return;
  const fila=boton.closest('[data-codigo-fila]');
  boton.setAttribute('aria-busy','true');boton.disabled=true;
  let codigo=null;
  try{
    const {data,error}=await supabaseClient.rpc('pedir_codigo_anuncio',{p_anuncio_id:id,p_tipo:boton.dataset.pedirCodigo});
    if(!error&&typeof data==='string'&&/^[A-Z0-9][A-Z0-9_-]{2,19}$/.test(data))codigo=data;
  }catch(e){} // sin conexión: mismo aviso que sin código
  // Al deshabilitar el botón el foco se pierde: se repone, salvo que la persona
  // ya esté en otro control.
  const activo=document.activeElement,reponer=!activo||activo===boton||activo===document.body;
  if(!codigo){
    boton.disabled=false;boton.removeAttribute('aria-busy');
    if(reponer)boton.focus({preventScroll:true});
    if(typeof showToast==='function')showToast('No pudimos mostrar el código. Intenta de nuevo.',true);
    return;
  }
  const caja=document.createElement('span');caja.className='catalogo-codigo';
  caja.innerHTML=`<button type="button" class="catalogo-codigo-valor" aria-label="Copiar el código ${esc(codigo)}"><b>${esc(codigo)}</b><small>Copiar</small></button><small role="status">Díselo al escribirle.</small>`;
  boton.replaceWith(caja);
  const copiar=caja.querySelector('button');
  copiar.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(codigo);if(typeof showToast==='function')showToast('Código copiado');}catch(e){if(typeof showToast==='function')showToast('No pudimos copiarlo. Anota el código: '+codigo,true);}
  });
  if(reponer)copiar.focus({preventScroll:true});
  if(fila)fila.classList.add('catalogo-codigo-abierto');
}
