// Promedio de estrellas con coma decimal («4,7»), en la ficha y su aria-label.
function promedioCalificacionTexto(x){return Number(x).toFixed(1).replace('.',',');}
function htmlResumenCalificacion(estado){
  const total=Math.max(0,Number(estado&&estado.total)||0),promedio=estado&&estado.promedio!=null?Number(estado.promedio):NaN;
  return total>=3&&promedio>=1&&promedio<=5?` <span class="calif-linea"><span class="calif-estrella-ficha" aria-hidden="true">★</span> <strong>${promedioCalificacionTexto(promedio)}</strong><span class="calif-sr"> de 5</span></span>`:'';
}
function payloadCalificacion(contexto,estrellas,etiquetas,otros=[]){
  const validas=new Set((typeof PROFESOR_ETIQUETAS!=='undefined'?PROFESOR_ETIQUETAS:[]).map(x=>x.id));
  const lista=[...new Set(etiquetas)].filter(x=>validas.has(x)).slice(0,3);
  return {...contexto,p_estrellas:estrellas,p_etiquetas:lista,p_otros:otros.slice(0,3-lista.length)};
}
// Etiquetas escritas: la misma sin tildes, mayúsculas ni espacios de más cuenta una.
function normalEtiquetaEscrita(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();}
// El error de «Otro» marca su campo y se asocia al mensaje, sin soltar el contador.
// Sin texto se limpia, pero solo si el aviso era de este campo.
function marcarErrorOtro(campo,mensaje,texto=''){
  if(!texto&&!campo.hasAttribute('aria-invalid'))return;
  const ids=(campo.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==mensaje.id);
  if(texto){ids.push(mensaje.id);campo.setAttribute('aria-invalid','true');}else campo.removeAttribute('aria-invalid');
  campo.setAttribute('aria-describedby',ids.join(' '));mensaje.textContent=texto;
}
// Las seis más cercanas; las seleccionadas permanecen aunque cambien las estrellas.
// Con datos de este profesor (sug, de profesor_etiquetas_sugeridas): se quitan
// las que nadie eligió y entran las dos más elegidas aunque no sean de esas
// estrellas, para que lo que más se dice de él siempre se vea (Lucas, 2026-11-18).
function etiquetasSugeridasProfesor(estrellas,seleccionadas=[],sug=null){
  if(!estrellas)return [];
  const validas=new Set(PROFESOR_ETIQUETAS.map(e=>e.id)),datos=sug&&sug.disponible===true;
  const sinUso=new Set(datos&&Array.isArray(sug.sin_uso)?sug.sin_uso:[]);
  const populares=datos&&Array.isArray(sug.orden)?sug.orden.filter(id=>validas.has(id)&&!sinUso.has(id)).slice(0,2):[];
  const cercanas=new Set([...PROFESOR_ETIQUETAS].filter(e=>!sinUso.has(e.id)).sort((a,b)=>Math.abs(a.valencia-estrellas)-Math.abs(b.valencia-estrellas)||a.valencia-b.valencia).slice(0,6).map(e=>e.id));
  return PROFESOR_ETIQUETAS.filter(e=>cercanas.has(e.id)||populares.includes(e.id)||seleccionadas.includes(e.id)).map(e=>e.id);
}
// Escritas que repiten tres cuentas o más con este profesor, como sugerencia.
function escritasSugeridasProfesor(sug,ya=[]){
  if(!sug||sug.disponible!==true||!Array.isArray(sug.propias))return [];
  const vistos=new Set(ya.map(normalEtiquetaEscrita)),out=[];
  for(const t of sug.propias){const n=normalEtiquetaEscrita(t);if(typeof t!=='string'||!n||vistos.has(n))continue;vistos.add(n);out.push(t.trim());}
  return out.slice(0,3);
}
function errorCalificacion(error){
  const mensaje=String(error&&error.message||'');
  if(/texto no permitido/.test(mensaje))return 'Esa etiqueta no se puede usar';
  if(/sin informar/.test(mensaje))return 'Primero dinos quién te hace clases.';
  if(/profesor oculto/.test(mensaje))return 'Este profesor pidió no aparecer en GradeHub, así que no se puede calificar.';
  if(/etiquetas/.test(mensaje))return 'Elige hasta 3 etiquetas.';
  if(/nombre inválido/.test(mensaje))return 'Escribe el nombre completo del profesor.';
  return errorDocente(error);
}
// Mismo criterio que profesor_normalizar en SQL: sin tildes, mayúsculas ni signos.
function nombreProfesorNormal(s){
  return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
// Solo propone para la confirmación; no publica un nombre ni fabrica consenso.
function profesorPropuestoRamo(r,contexto){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return '';
  if(!r||!contexto||(r.origen?.tenant&&r.origen.tenant!==S.tenant))return '';
  const seccion=Number(contexto.p_seccion);
  if(!Number.isInteger(seccion)||seccion<1||seccion>999||seccion!==Number(r.seccion)
    ||contexto.p_ramo_id!==r.id||contexto.p_periodo!==semester())return '';
  const canvas=typeof profesoresCanvasRamo==='function'?profesoresCanvasRamo(r):[];
  if(canvas.length===1)return canvas[0];
  if(canvas.length>1)return '';
  const sigla=String(r.sigla||r.origen?.ramoKey||'').trim().toUpperCase();
  const nombre=PROFESORES_PROPUESTOS[S.tenant]?.[contexto.p_periodo]?.[sigla]?.[seccion];
  return typeof nombre==='string'?nombre:'';
}
// Panel de Calificar profesor: primero quién es y después cómo es. `cerrado`:
// ramo ya archivado (opinar-cierre.js), que no tiene ficha a la que volver.
function abrirCalificarProfesor(r,contexto,{nombre,mio,calif},cerrado=null){
  // Lo publicado (nombre por consenso y promedio) se puede denunciar (App Review 1.2).
  const publico=nombre;
  const denunciarHTML=publico&&typeof botonDenunciaHTML==='function'?'<button type="button" class="docente-link calif-denunciar" data-calif-denunciar>Denunciar nombre o calificación</button>':'';
  const enlazarDenuncia=raiz=>{const b=raiz.querySelector('[data-calif-denunciar]');if(b)b.onclick=()=>abrirDenuncia({tipo:'opinion',nombre:publico,contexto,origen:b});};
  nombre=nombre||mio||profesorPropuestoRamo(r,contexto);
  const cuenta=currentUser&&currentUser.id;
  const vigente=()=>currentUser&&currentUser.id===cuenta&&(cerrado?cerrado.vigente():S.ramos.includes(r)
    &&JSON.stringify(contextoDocente(r))===JSON.stringify(contexto));
  const cancelar=()=>cerrado?cerrado.volver(false):closeModal();
  const contenido=document.getElementById('modal-content');
  // Quien no conoce a su profe (pasa harto en Cálculo) igual puede calificar
  // el ramo: el enlace aparece solo si el ramo queda pendiente (Lucas, 2026-11-18).
  const ramoPendiente=!cerrado&&typeof consultarCalificacionRamoFicha==='function'&&typeof abrirCalificarRamo==='function'
    ?Promise.resolve(consultarCalificacionRamoFicha(r)).then(e=>e?.puede_calificar===true&&!e.mia,()=>false):Promise.resolve(false);
  const SOLO_RAMO='<button type="button" class="docente-link calif-solo-ramo" data-solo-ramo hidden>Calificar solo el ramo</button>';
  const enlazarSoloRamo=()=>{
    const b=contenido.querySelector('[data-solo-ramo]');if(!b)return;
    b.onclick=()=>{if(vigente())abrirCalificarRamo(r);};
    ramoPendiente.then(ok=>{if(ok&&vigente()&&contenido.querySelector('[data-solo-ramo]')===b)b.hidden=false;});
  };
  const pasoNombre=()=>{
    if(nombre){
      contenido.innerHTML=`<div class="modal-title">Calificar profesor</div>
        <p class="calif-pregunta">¿Es tu profesor <strong>${esc(nombre)}</strong>?</p>
        <button type="button" class="docente-link" data-completar>Completar o corregir el nombre</button>
        <div class="modal-btns calif-si-no"><button type="button" class="btn-cancel" data-otro>No, es otra persona</button><button type="button" class="btn-confirm" data-si>Sí, es mi profesor</button></div>${SOLO_RAMO}
        ${denunciarHTML}`;
      enlazarSoloRamo();enlazarDenuncia(contenido);
      contenido.querySelector('[data-si]').onclick=()=>pasoCalificar(nombre);
      contenido.querySelector('[data-completar]').onclick=()=>pedirNombre(nombre);
      contenido.querySelector('[data-otro]').onclick=()=>pedirNombre(mio&&nombreProfesorNormal(mio)!==nombreProfesorNormal(nombre)?mio:'');
      openModal();enfocarEnHoja(contenido.querySelector('[data-si]'));
    }else{pedirNombre(mio);openModal();}
  };
  const pedirNombre=valor=>{
    contenido.innerHTML=`<div class="modal-title">Calificar profesor</div>
      <form class="calif-nombre" novalidate>
        <label class="modal-label" for="calif-nombre">Nombre, segundo nombre y apellido</label>
        <div class="modal-input"><input type="text" id="calif-nombre"${typeof profesoresCanvasRamo==='function'&&profesoresCanvasRamo(r).length?' list="calif-profes-canvas"':''} class="calif-campo-texto" maxlength="100" autocomplete="off" autocapitalize="words" placeholder="Ej.: María José Pérez" value="${esc(valor||'')}" aria-describedby="calif-nombre-ayuda calif-nombre-error"></div>
        ${typeof nombresProfesorCanvasHTML==='function'?nombresProfesorCanvasHTML(r):''}
        <p id="calif-nombre-ayuda" class="calif-opcional">Puedes seguir sin el segundo nombre si no lo sabes.</p>
        <p id="calif-nombre-error" class="calif-error" role="alert"></p>
        <div class="modal-btns"><button type="button" class="btn-cancel" data-cancelar>Cancelar</button><button type="submit" class="btn-confirm">Continuar</button></div>
      </form>${SOLO_RAMO}`;
    enlazarSoloRamo();
    const form=contenido.querySelector('form'),input=form.querySelector('input');
    form.querySelector('[data-cancelar]').onclick=cancelar;
    const aviso=form.querySelector('[role=alert]');
    input.addEventListener('input',()=>{aviso.textContent='';input.removeAttribute('aria-invalid');});
    form.onsubmit=e=>{
      e.preventDefault();
      const limpio=limpiarTextoProfesor(input.value,100);
      if(limpio.length<3){aviso.textContent='Escribe el nombre completo del profesor.';input.setAttribute('aria-invalid','true');input.focus();return;}
      pasoCalificar(limpio);
    };
    enfocarEnHoja(input);
  };
  const pasoCalificar=elegido=>{
    const mia=Number(calif.mi_estrellas)||0,mias=new Set(Array.isArray(calif.mi_etiquetas)?calif.mi_etiquetas:[]);
    const escritas=Array.isArray(calif.mi_otros)?calif.mi_otros:calif.mi_otro?[calif.mi_otro]:[];
    const chipEscrita=(t,sugerida=false)=>`<label class="calif-chip calif-escrita"><input type="checkbox" name="calif-etiqueta" value="${esc(t)}" data-escrita${sugerida?' data-sugerida':' checked'}><span>${esc(t)}</span></label>`;
    let sugProfesor=null;
    contenido.innerHTML=`<div class="modal-title">Calificar profesor</div>
      <form class="calif-form" novalidate>
        <p class="calif-quien"><span>${esc(elegido)}</span><button type="button" class="docente-link" data-cambiar>Cambiar</button></p>
        <fieldset class="calif-campo"><legend>¿Cómo era como profe?</legend>
          <div class="calif-opciones" data-valor="${mia}">${[1,2,3,4,5].map(n=>`<label class="calif-opcion"><input type="radio" name="calif-estrellas" value="${n}"${n===mia?' checked':''}><span aria-hidden="true">★</span><span class="calif-sr">${n} de 5</span></label>`).join('')}</div>
        </fieldset>
        <fieldset class="calif-campo"><legend>¿Cómo era? <span class="calif-opcional">hasta 3</span></legend>
          <div class="calif-chips">${PROFESOR_ETIQUETAS.map(e=>`<label class="calif-chip" data-valencia="${e.valencia}"><input type="checkbox" name="calif-etiqueta" value="${esc(e.id)}"${mias.has(e.id)?' checked':''}><span>${esc(e.texto)}</span></label>`).join('')}${escritas.map(t=>chipEscrita(t)).join('')}<label class="calif-chip calif-otro"><input type="checkbox" name="calif-etiqueta" value="otro"><span>Otro</span></label></div>
          <div class="calif-otro-campo" hidden><input type="text" class="calif-otro-texto" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Tu etiqueta" aria-label="Escribe tu etiqueta" aria-describedby="calif-otro-cuenta"><span id="calif-otro-cuenta" class="calif-otro-cuenta">0/40</span><button type="button" class="docente-link" data-agregar>Agregar</button></div>
        </fieldset>
        <p id="calif-error" class="calif-error" role="alert"></p>
        ${mia?'<button type="button" class="docente-link calif-borrar" data-borrar>Borrar mi calificación</button>':''}
        ${denunciarHTML}
        <div class="modal-btns"><button type="button" class="btn-cancel" data-cancelar>Cancelar</button><button type="submit" class="btn-confirm">Guardar</button></div>
      </form>`;
    const form=contenido.querySelector('form'),mensaje=form.querySelector('[role=alert]');
    enlazarDenuncia(form);
    const estrellas=()=>Number((form.querySelector('input[name=calif-estrellas]:checked')||{}).value)||0;
    const marcar=()=>{
      const v=estrellas();form.querySelectorAll('.calif-opcion').forEach((l,i)=>l.classList.toggle('lleno',i<v));
      form.querySelector('.calif-opciones').dataset.valor=v;
      const seleccionadas=[...form.querySelectorAll('input[name=calif-etiqueta]:checked')].map(x=>x.value);
      const sugeridas=new Set(etiquetasSugeridasProfesor(v,seleccionadas,sugProfesor));
      form.querySelectorAll('.calif-chip:not(.calif-otro):not(.calif-escrita)').forEach(l=>{l.hidden=!sugeridas.has(l.querySelector('input').value);});
      form.querySelector('.calif-chips').closest('fieldset').hidden=!v;
      const marcadoOtro=form.querySelector('.calif-otro input').checked,campo=form.querySelector('.calif-otro-campo');
      if(campo.hidden===marcadoOtro){campo.hidden=!marcadoOtro;if(marcadoOtro)enfocarEnHoja(campo.querySelector('input'));}
      const chips=[...form.querySelectorAll('input[name=calif-etiqueta]')],n=chips.filter(x=>x.checked).length;
      chips.forEach(x=>{x.disabled=!x.checked&&n>=3;});
    };
    const textoOtro=form.querySelector('.calif-otro-texto'),otroChip=form.querySelector('.calif-otro input');
    // Desmarcar una escrita la quita: no queda como sugerencia. El foco pasa a
    // «Otro», después de marcar(), que lo habilita si estaba en el máximo.
    form.addEventListener('change',e=>{
      const quitada=e.target.matches('[data-escrita]:not([data-sugerida])')&&!e.target.checked;
      if(quitada)e.target.closest('label').remove();
      if(e.target===otroChip)marcarErrorOtro(textoOtro,mensaje);
      marcar();if(quitada)otroChip.focus();
    });marcar();
    // Sugerencias de este profesor: llegan después y no frenan el formulario.
    // Sin la RPC (SQL sin aplicar) queda como antes.
    (async()=>{
      try{
        const {data,error}=await supabaseClient.rpc('profesor_etiquetas_sugeridas',contexto);
        if(error||!form.isConnected||!vigente())return;
        sugProfesor=data;
        const ya=[...form.querySelectorAll('[data-escrita]')].map(x=>x.value);
        const otro=form.querySelector('.calif-otro');
        escritasSugeridasProfesor(sugProfesor,ya).forEach(t=>otro.insertAdjacentHTML('beforebegin',chipEscrita(t,true)));
        marcar();
      }catch(e){}
    })();
    const contar=()=>{form.querySelector('.calif-otro-cuenta').textContent=[...textoOtro.value].length+'/40';};
    textoOtro.addEventListener('input',()=>{contar();marcarErrorOtro(textoOtro,mensaje);});
    const escritasMarcadas=()=>[...form.querySelectorAll('[data-escrita]:checked')].map(x=>x.value);
    // Lo escrito en «Otro» pasa a ser una etiqueta más; «Otro» vuelve a quedar libre.
    const agregarEscrita=()=>{
      const t=textoOtro.value.replace(/\s+/g,' ').trim();
      if([...t].length<3){marcarErrorOtro(textoOtro,mensaje,'Escribe tu etiqueta.');textoOtro.focus();return null;}
      if([...t].length>40){marcarErrorOtro(textoOtro,mensaje,'La etiqueta puede tener hasta 40 caracteres.');textoOtro.focus();return null;}
      marcarErrorOtro(textoOtro,mensaje);mensaje.textContent='';
      // Si ya está (marcada o como sugerencia), se marca esa en vez de repetirla.
      const igual=[...form.querySelectorAll('[data-escrita]')].find(x=>normalEtiquetaEscrita(x.value)===normalEtiquetaEscrita(t));
      if(igual)igual.checked=true;else otroChip.closest('label').insertAdjacentHTML('beforebegin',chipEscrita(t));
      textoOtro.value='';contar();otroChip.checked=false;marcar();
      return igual||otroChip.closest('label').previousElementSibling.querySelector('input');
    };
    // El campo se cierra al agregar: el foco pasa a la etiqueta recién puesta o a la que ya estaba.
    const agregarYEnfocar=()=>agregarEscrita()?.focus();
    form.querySelector('[data-agregar]').onclick=agregarYEnfocar;
    textoOtro.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();agregarYEnfocar();}});
    form.querySelector('[data-cancelar]').onclick=cancelar;
    form.querySelector('[data-cambiar]').onclick=()=>pedirNombre(elegido);
    const enviar=async(pasos,aviso,ofrecerRamo=false)=>{
      const botones=[...form.querySelectorAll('button')];
      if(botones.some(b=>b.disabled)||!vigente())return;
      botones.forEach(b=>{b.disabled=true;});mensaje.textContent='';
      try{
        for(const [rpc,args] of pasos){const {error}=await supabaseClient.rpc(rpc,args);if(error)throw error;}
        if(ofrecerRamo&&typeof track==='function')track('opinion_profe',{nueva:!mia});
        if(cerrado){if(!cerrado.volver(true))showToast(aviso);return;}
        closeModal();
        if(vigente()&&currentRamoId===r.id){
          await renderDocenteRamo(r);
          if(vigente()&&!document.getElementById('modal').classList.contains('open')){
            const volver=document.querySelector('#ramo-profe button')||document.getElementById('calif-accion');
            enfocarEnHoja(volver);
          }
        }
        const ofrecida=ofrecerRamo&&vigente()&&typeof ofrecerCalificarRamoTrasProfesor==='function'&&await ofrecerCalificarRamoTrasProfesor(r);
        if(!ofrecida&&vigente())showToast(aviso);
      }catch(error){
        if(form.isConnected){mensaje.textContent=errorCalificacion(error);botones.forEach(b=>{b.disabled=false;});}
      }
    };
    const borrar=form.querySelector('[data-borrar]');
    if(borrar)borrar.onclick=()=>showConfirm('¿Borrar tu calificación?','Se quitarán tus estrellas y etiquetas.',()=>enviar([['profesor_calificacion_borrar',contexto]],'Borramos tu calificación'),{label:'Borrar',danger:true,focusCancel:true});
    form.onsubmit=e=>{
      e.preventDefault();marcarErrorOtro(textoOtro,mensaje);
      if(!estrellas()){mensaje.textContent='Elige de 1 a 5 estrellas.';form.querySelector('input[name=calif-estrellas]').focus();return;}
      if(otroChip.checked&&!agregarEscrita())return;
      const etiquetas=[...form.querySelectorAll('input[name=calif-etiqueta]:checked:not([data-escrita])')].map(x=>x.value).filter(x=>x!=='otro'),otros=escritasMarcadas();
      if(etiquetas.length+otros.length>3){mensaje.textContent='Elige hasta 3 etiquetas.';return;}
      // Primero queda dicho quién es (si cambió) y después la calificación, que es para él.
      const pasos=nombreProfesorNormal(elegido)===nombreProfesorNormal(mio)?[]:[['profesor_docente_informar',{...contexto,p_nombre:elegido}]];
      pasos.push(['profesor_calificar',payloadCalificacion(contexto,estrellas(),etiquetas,otros)]);
      enviar(pasos,'Tu calificación quedó guardada',true);
    };
    enfocarEnHoja(form.querySelector(mia?'input[name=calif-estrellas]:checked':'input[name=calif-estrellas]'));
  };
  // Editar una calificación propia, con su profesor ya dicho, va directo a las estrellas.
  if(mio&&Number(calif.mi_estrellas)){pasoCalificar(mio);openModal();}
  else pasoNombre();
}
