
// ─── FALTAS DEL RAMO ─────────────────────────────────────────────────────────
// El contador solo se encendía al fondo de Editar ramo, así que casi nadie sabía
// que existe. Desde «Sobre el ramo» se enciende, se cambia el máximo y se apaga.
// Guarda lo mismo que Editar ramo (r.faltas) y tampoco toca el promedio.
function abrirFaltas(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const activas=faltasActivas(r),limite=r.faltas&&r.faltas.limite!=null?r.faltas.limite:'';
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title" id="modal-titulo">${activas?'Tus faltas':'Contar mis faltas'}</div>
    <p class="modal-desc">Sumas en la ficha del ramo cada clase a la que no fuiste. No cambia tu promedio.</p>
    <label class="modal-label" for="m-faltas-limite">¿Cuántas puedes tener? (opcional)</label>
    <div class="modal-input"><input type="text" inputmode="numeric" id="m-faltas-limite" value="${limite}" placeholder="Ej: 4" maxlength="2" autocomplete="off" aria-describedby="m-faltas-error m-faltas-ayuda"/></div>
    <p class="exigencia-ayuda error" id="m-faltas-error" role="alert" hidden></p>
    <p class="exigencia-ayuda" id="m-faltas-ayuda">Sale en el programa del ramo. Con ese número te decimos cuántas te quedan.</p>
    ${activas?'<button type="button" class="course-picker-manual" data-accion="dejarDeContarFaltas">Dejar de contar</button>':''}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button>
      <button type="button" class="btn-confirm" data-accion="guardarFaltas">${activas?'Guardar':'Empezar a contar'}</button>
    </div>`;
  const campo=document.getElementById('m-faltas-limite');
  campo.addEventListener('keydown',e=>{if(e.key==='Enter')guardarFaltas();});
  campo.addEventListener('input',()=>limpiarErrorCampo('m-faltas-limite','m-faltas-error'));
  openModal();
}
function guardarFaltas(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const limite=parseLimiteFaltas(document.getElementById('m-faltas-limite').value);
  if(limite===undefined){mostrarErrorCampo('m-faltas-limite','m-faltas-error',`Escribe un número entre 1 y ${FALTAS_MAX}, o déjalo vacío si no lo sabes.`);return;}
  const nuevas=!faltasActivas(r);
  r.faltas={...r.faltas,activo:true,cantidad:r.faltas?r.faltas.cantidad:0,limite};
  save();if(nuevas)track('faltas_activadas');
  closeModal();renderRamo();
  // El contador va arriba de las evaluaciones: sin mostrarlo, no se sabe qué pasó.
  document.getElementById('faltas-contador')?.scrollIntoView({block:'center'});
}
// Apagarlo no borra la cuenta: si se vuelve a encender, sigue donde estaba.
function dejarDeContarFaltas(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r||!r.faltas)return;
  r.faltas={...r.faltas,activo:false};
  save();closeModal();renderRamo();
}
