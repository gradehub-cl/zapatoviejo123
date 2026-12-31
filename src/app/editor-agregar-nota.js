
let addNotaError='';
// «Tarea 4» si ya están la 1, la 2 y la 3: el nombre que sigue en el grupo.
function nombreNotaSiguiente(r,cat){
  const notas=cat.notas||[],usados=new Set(notas.map(n=>normName(n.nombre)));
  let i=notas.length;while(usados.has(normName(etiquetaCasilla(r,cat,i))))i++;
  return etiquetaCasilla(r,cat,i);
}
function openAddNotaModal(catId){
  addNotaError='';
  const r=S.ramos.find(x=>x.id===currentRamoId);const cat=r.categorias.find(c=>c.id===catId);
  const pauta=estadoPauta(r.categorias);
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Nueva nota de ${esc(cat.nombre)}</div>
    ${pauta.lista?'':`<div class="weight-setup-nudge"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18"/><path d="M3 8h18"/><path d="M4 8l2 10h12l2-10"/></svg><div><b>Tus ponderaciones suman ${pesoTexto(pauta.total)}%.</b><br>Esta nota se guarda igual. Completa el resto cuando tengas el programa.<br><button type="button" data-accion="abrirPautaDesdeNota">Editar evaluaciones</button></div></div>`}
    <label class="modal-label">Nombre</label>
    <div class="modal-input"><input type="text" id="m-nota-name" value="${esc(nombreNotaSiguiente(r,cat))}" placeholder="Ej: Prueba 1" maxlength="${NOMBRE_MAX}" autocomplete="off" aria-describedby="m-nota-error"/></div>
    <p id="m-nota-error" role="alert" hidden style="margin:-6px 0 10px;font-size:0.8125rem;color:var(--red);"></p>
    <label class="modal-label" for="m-nota-val">${etiquetaNotaEntrada()} <span style="text-transform:none;font-weight:500;color:var(--fg3);letter-spacing:0;">(vacía si todavía no la rindes)</span></label>
    <div class="modal-input"><input type="text" inputmode="${inputModeNota()}" autocapitalize="characters" id="m-nota-val" aria-describedby="m-nota-val-error" placeholder="${ejemploNotaEntrada()}"/></div>
    <p id="m-nota-val-error" role="alert" hidden style="margin:-6px 0 10px;font-size:0.8125rem;color:var(--red);"></p>
    ${campoFechaHoraHTML('m-nota','',null,false,'')}
    <div class="toggle-row">
      <div><div class="toggle-label" id="m-pond-nombre">Ponderación personalizada</div><div class="toggle-sub" id="m-pond-ayuda">Por defecto se promedia simple</div></div>
      <label class="toggle"><input type="checkbox" id="m-pond-toggle" role="switch" aria-labelledby="m-pond-nombre" aria-describedby="m-pond-ayuda" data-al-cambiar="togglePondSlider"/><span class="toggle-slider"></span></label>
    </div>
    <div id="pond-slider-wrap" style="display:none;margin-top:12px;">
      ${pesoNotaHTML(40)}
      <div class="slider-desc">Las notas se ponderan por el porcentaje asignado</div>
    </div>
    <div class="modal-btns" style="margin-top:14px;">
      <button class="btn-cancel" data-accion="closeModal">Cancelar</button>
      <button class="btn-confirm" id="m-add-nota-btn" data-accion="confirmAddNota" data-args="${argsAccion(String(catId))}">Agregar nota</button>
    </div>`;
  openModal();
  enfocarEnHoja(document.getElementById('m-nota-val'));
  function checkValid(){
    const vacia=!document.getElementById('m-nota-val').value.trim();
    const btn=document.getElementById('m-add-nota-btn');
    if(btn)btn.textContent=vacia?'Anotar como pendiente':'Agregar nota';
  }
  document.getElementById('m-nota-name').addEventListener('input',()=>{if(addNotaError){addNotaError='';limpiarErrorCampo('m-nota-name','m-nota-error');}checkValid();});
  document.getElementById('m-nota-val').addEventListener('input',()=>{
    limpiarErrorCampo('m-nota-val','m-nota-val-error');
    checkValid();
  });
}
// Peso de una nota dentro de su evaluación. Como la ponderación de una
// evaluación: se escribe con hasta dos decimales (2,5%) y el slider acerca de
// a 1. Antes era solo el slider y se guardaba con parseInt: 2,5 quedaba en 2.
function pesoNotaHTML(peso){
  const v=r2(peso||40);
  return `<label class="modal-label" for="m-nota-peso-num">Peso de esta nota</label>
      <div class="peso-control"><div class="peso-field">
        <input type="text" inputmode="decimal" id="m-nota-peso-num" value="${pesoTexto(v)}" maxlength="6" data-al-enfocar="seleccionarTexto" data-args-al-enfocar="[&quot;$this&quot;]" data-al-escribir="escribirPesoNota" data-args-al-escribir="[&quot;$this&quot;]" data-al-salir="normalizarPesoNota" data-args-al-salir="[&quot;$this&quot;]"/>
        <span class="peso-pct">%</span>
      </div></div>
      <input type="range" min="1" max="100" step="1" value="${Math.round(v)}" id="m-nota-peso" class="peso-slider" aria-label="Ajustar el peso de esta nota" data-al-escribir="copiarValorACampo" data-args="[&quot;m-nota-peso-num&quot;,&quot;$valor&quot;]"/>`;
}
function escribirPesoNota(input){
  const raw=input.value.replace(/[^0-9.,]/g,'');
  if(raw!==input.value)input.value=raw;
  const v=leerPesoTexto(raw),slider=document.getElementById('m-nota-peso');
  if(slider&&v>0)slider.value=String(Math.min(100,Math.max(1,Math.round(v))));
}
// Vacío o cero vuelve a 40, como antes; más de 100 queda en 100.
function normalizarPesoNota(campo){campo.value=pesoTexto(leerPesoNota());}
function leerPesoNota(){
  const v=leerPesoTexto((document.getElementById('m-nota-peso-num')||{}).value);
  return v>0?Math.min(100,v):40;
}
function togglePondSlider(){
  document.getElementById('pond-slider-wrap').style.display=document.getElementById('m-pond-toggle').checked?'block':'none';
}
function leerCalificacionHoja(raw){
  const valor=parseNota(raw);
  if(isNaN(valor)&&raw.trim()){
    mostrarErrorCampo('m-nota-val','m-nota-val-error',`Revisa el rango y el formato de la nota. ${ejemploNotaEntrada()}.`);
    return undefined;
  }
  return isNaN(valor)?null:valor;
}
function confirmAddNota(catId){
  const input=document.getElementById('m-nota-name');
  const name=(input&&input.value||'').trim();
  const rawNota=document.getElementById('m-nota-val').value;
  // La nota puede quedar pendiente: se registra qué viene y cuándo, y el valor
  // se agrega al rendirla. `gradesOf` y `avgPond` ya ignoran las que no tienen
  // valor, así que una pendiente no arrastra el promedio hacia abajo.
  if(!name){addNotaError='Escribe el nombre de la nota para agregarla.';mostrarErrorCampo('m-nota-name','m-nota-error',addNotaError);return false;}
  const val=leerCalificacionHoja(rawNota);
  if(val===undefined)return false;
  const fechaNota=(document.getElementById('m-nota-fecha')||{}).value||null;
  const usaPond=document.getElementById('m-pond-toggle').checked;
  const peso=usaPond?leerPesoNota():1;
  const r=S.ramos.find(x=>x.id===currentRamoId);const cat=r.categorias.find(c=>c.id===catId);
  const horaNota=leerHora('m-nota');
  const nueva={id:uid(),nombre:name,peso,fecha:fechaNota,hora:horaNota,fechaOrigen:fechaNota?'usuario':null,horaOrigen:horaNota?'usuario':null};
  asignarSalaEvaluacion(nueva,leerSala('m-nota'));
  asignarCalificacionNota(nueva,rawNota,val);
  cat.notas.push(nueva);
  openCats[catId]=true;save();track('add_nota',{ponderada:usaPond,pendiente:val===null});closeModal();renderRamo();
  if(val!==null){vibrar('nota');momentoResena('nota');}
  // Si trae fecha entra a la Agenda, que vive en otra pantalla.
  if(typeof renderAgenda==='function')renderAgenda();
  showToast(val===null?(fechaNota?'Anotada para el '+fechaCorta(fechaNota):'Guardada como pendiente'):lecturaDespuesDeNota(r));
}
