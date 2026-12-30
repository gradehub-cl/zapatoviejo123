// ─── RESEÑAS VERIFICADAS DE PROFES (Lucas, 2026-12-14) ───────────────────────
// Solo reseña quien contactó al profe desde GradeHub o pidió uno de sus códigos
// (resenas_profesor.sql). Puede publicarla con su nombre o anónima. Así el
// profe tiene un motivo para que sus alumnos le escriban por GradeHub.
const MAX_TEXTO_RESENA=600,RESENAS_VISIBLES=3;
// `etiqueta`: texto ya formateado (nunca del usuario) para que VoiceOver lea el
// mismo promedio que se ve al lado, no el entero al que se redondea el dibujo.
function estrellasResenaHTML(n,etiqueta){
  const e=Math.max(0,Math.min(5,Math.round(Number(n)||0)));
  return `<span class="resena-estrellas" role="img" aria-label="${etiqueta||e} de 5 estrellas">${'★'.repeat(e)}<i aria-hidden="true">${'★'.repeat(5-e)}</i></span>`;
}
function firmaResenaTexto(r){
  if(r&&typeof r.firma==='string'&&r.firma.trim())return r.firma.trim();
  const u=typeof UNIVERSIDADES_PERFIL!=='undefined'&&(UNIVERSIDADES_PERFIL.find(([k])=>k===r?.universidad)||[])[1];
  return u?`Estudiante de la ${u}`:'Estudiante de GradeHub';
}
function fechaResenaTexto(f){
  const d=new Date(f);if(!Number.isFinite(d.getTime()))return '';
  return d.toLocaleDateString('es-CL',{month:'long',year:'numeric',timeZone:'America/Santiago'});
}
function promedioResenaTexto(p){
  const n=Number(p);return Number.isFinite(n)?n.toLocaleString('es-CL',{minimumFractionDigits:1,maximumFractionDigits:1}):'—';
}
// Lista de reseñas, la misma para el estudiante y para el profe. Pura.
function listaResenasHTML(datos,{todas=false}={}){
  const ultimas=Array.isArray(datos?.ultimas)?datos.ultimas:[];
  const visibles=todas?ultimas:ultimas.slice(0,RESENAS_VISIBLES);
  return `<ul class="resenas-lista">${visibles.map(r=>`<li>${estrellasResenaHTML(r.estrellas)}${r.texto?`<p>${esc(r.texto)}</p>`:''}<small>${esc(firmaResenaTexto(r))} · ${esc(fechaResenaTexto(r.fecha))}</small></li>`).join('')}</ul>`+
    (!todas&&ultimas.length>RESENAS_VISIBLES?`<button type="button" class="resenas-mas" data-resenas-todas>Ver todas (${ultimas.length})</button>`:'');
}
function cabeceraResenasHTML(datos){
  const n=Number(datos?.cantidad)||0;
  return n?`<p class="resenas-resumen"><b>${promedioResenaTexto(datos.promedio)}</b>${estrellasResenaHTML(datos.promedio,promedioResenaTexto(datos.promedio))}<span>${n===1?'1 reseña':`${n} reseñas`}</span></p>`
    :'<p class="resenas-resumen resenas-vacio">Aún sin reseñas.</p>';
}
// El bloque de la tarjeta del estudiante. Pura salvo el estado que recibe.
function resenasClaseHTML(datos){
  if(!datos)return '';
  const mia=datos.mia;
  return `<h4>Reseñas</h4>${cabeceraResenasHTML(datos)}${Number(datos.cantidad)?listaResenasHTML(datos):''}
    <p class="resenas-nota">Solo reseñan quienes le escribieron o pidieron su código desde GradeHub.</p>
    ${datos.puedo?`<button type="button" class="catalogo-codigo-ver" data-resena-abrir>${mia?'Editar tu reseña':'Dejar una reseña'}</button>`:''}`;
}
// La firma real la pone el servidor (admin.firma_resena: nombre e inicial del
// apellido del perfil). Acá solo consta el nombre de este dispositivo, así que
// la vista previa muestra el primer nombre y deja el resto en puntos.
function nombreVistaPreviaResena(){
  const nombre=typeof S!=='undefined'&&S&&typeof S.userName==='string'?S.userName.trim().split(/\s+/)[0]:'';
  return nombre||'Tu nombre';
}
function formularioResenaHTML(mia){
  const e=mia?.estrellas||0;
  return `<form class="resena-form" novalidate><fieldset><legend>¿Cómo te fue?</legend><div class="resena-elegir">${[1,2,3,4,5].map(n=>
    `<label><input type="radio" name="resena-estrellas" value="${n}"${n===e?' checked':''}><span aria-hidden="true">★</span><span class="sr-precio">${n} de 5</span></label>`).join('')}</div></fieldset>
    <label class="modal-label" for="resena-texto">Tu reseña · opcional</label>
    <textarea id="resena-texto" maxlength="${MAX_TEXTO_RESENA}" placeholder="Qué te sirvió, cómo explica, si lo recomiendas.">${esc(mia?.texto||'')}</textarea>
    <label class="resena-anonima"><input type="checkbox" name="resena-anonima"${mia?.anonima?' checked':''}><span>Publicarla anónima</span></label>
    <p class="profesor-info">Con tu nombre se ve «${esc(nombreVistaPreviaResena())}…»; anónima, «Estudiante de tu universidad».</p>
    <div class="resena-acciones"><button type="submit" class="catalogo-clase-contacto">Publicar</button>${mia?'<button type="button" class="resenas-mas" data-resena-borrar>Borrar mi reseña</button>':''}</div>
    <p class="profesor-estado" role="status" aria-live="polite"></p></form>`;
}
async function pintarResenasClase(caja){
  if(!caja||caja.dataset.listo||typeof supabaseClient==='undefined'||!supabaseClient)return;
  caja.dataset.listo='1';
  const id=caja.dataset.resenasClase;
  let datos=null;
  try{const {data,error}=await supabaseClient.rpc('resenas_de_anuncio',{p_anuncio_id:id});if(!error)datos=data;}catch(e){}
  if(!caja.isConnected)return;
  if(!datos){caja.hidden=true;return;}
  const pintar=()=>{
    caja.innerHTML=resenasClaseHTML(datos);caja.hidden=false;
    caja.querySelector('[data-resenas-todas]')?.addEventListener('click',()=>{const l=caja.querySelector('.resenas-lista');const b=caja.querySelector('[data-resenas-todas]');if(l)l.outerHTML=listaResenasHTML(datos,{todas:true});b?.remove();
      // El botón desaparece: el foco pasa a la primera reseña recién mostrada.
      const nueva=caja.querySelectorAll('.resenas-lista li')[RESENAS_VISIBLES];if(nueva){nueva.tabIndex=-1;nueva.focus();}
    });
    caja.querySelector('[data-resena-abrir]')?.addEventListener('click',abrir);
  };
  // Solo tras publicar o borrar: el formulario enfocado se reemplaza, así que el foco vuelve al botón.
  const recargar=async()=>{try{const {data,error}=await supabaseClient.rpc('resenas_de_anuncio',{p_anuncio_id:id});if(!error&&data)datos=data;}catch(e){}pintar();caja.querySelector('[data-resena-abrir]')?.focus({preventScroll:true});};
  const abrir=()=>{
    const boton=caja.querySelector('[data-resena-abrir]');if(!boton)return;
    const envoltura=document.createElement('div');envoltura.innerHTML=formularioResenaHTML(datos.mia);
    const form=envoltura.firstElementChild;boton.replaceWith(form);
    const estado=form.querySelector('.profesor-estado');
    form.querySelector('input[name="resena-estrellas"]:checked,input[name="resena-estrellas"]')?.focus();
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const estrellas=Number(form.querySelector('input[name="resena-estrellas"]:checked')?.value||0);
      if(!estrellas){estado.textContent='Elige de 1 a 5 estrellas.';return;}
      const enviar=form.querySelector('[type=submit]');enviar.disabled=true;estado.textContent='Publicando…';
      try{
        const {error}=await supabaseClient.rpc('dejar_resena_profesor',{p_anuncio_id:id,p_estrellas:estrellas,
          p_texto:form.querySelector('textarea').value.trim()||null,p_anonima:form.querySelector('input[name="resena-anonima"]').checked});
        if(error){estado.textContent='No pudimos publicarla. Intenta de nuevo.';enviar.disabled=false;return;}
        if(typeof showToast==='function')showToast('Reseña publicada');
        await recargar();
      }catch(err){estado.textContent='No pudimos publicarla. Revisa tu conexión.';enviar.disabled=false;}
    });
    form.querySelector('[data-resena-borrar]')?.addEventListener('click',()=>{
      const borrar=async()=>{try{const {error}=await supabaseClient.rpc('borrar_mi_resena',{p_anuncio_id:id});if(error){estado.textContent='No pudimos borrarla.';return;}await recargar();}catch(err){estado.textContent='No pudimos borrarla.';}};
      if(typeof showConfirm==='function')showConfirm('¿Borrar tu reseña?','Deja de verse en el perfil de este profe.',borrar,{label:'Borrar',danger:true});else borrar();
    });
  };
  pintar();
}
// Clases › Perfil: lo que dicen de ti. Lo mismo que ve el estudiante, sin
// quién lo escribió, y cómo juntar más.
async function pintarMisResenasProfesor(caja){
  if(!caja||typeof supabaseClient==='undefined'||!supabaseClient)return;
  let datos=null;
  try{const {data,error}=await supabaseClient.rpc('mis_resenas_profesor');if(!error)datos=data;}catch(e){}
  if(!caja.isConnected)return;
  if(!datos){caja.hidden=true;return;}
  caja.hidden=false;
  caja.innerHTML=`<h3>Tus reseñas</h3>${cabeceraResenasHTML(datos)}${Number(datos.cantidad)?listaResenasHTML(datos):''}
    <p class="resenas-nota">Solo te pueden reseñar quienes te escriben o piden tu código desde GradeHub. Pídele a tus alumnos que te contacten desde tu anuncio: es la forma de juntar reseñas en tu perfil.</p>`;
  caja.querySelector('[data-resenas-todas]')?.addEventListener('click',e=>{const l=caja.querySelector('.resenas-lista');if(l)l.outerHTML=listaResenasHTML(datos,{todas:true});e.currentTarget.remove();});
}
