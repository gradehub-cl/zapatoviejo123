
// ─── HISTORIAL EDITABLE ──────────────────────────────────────────────────────
// El promedio de un ramo archivado se puede corregir a mano (avgOverride) sin
// tocar sus evaluaciones. Sirve cuando un profe cambia una nota después del cierre.
function histRamoAvg(r,ramos){
  return notaRamoParaResumen(r,ramos);
}
// Recalcula el promedio del semestre archivado respetando overrides y créditos
function recomputeHistGpa(h){
  // El vínculo y la exclusión del laboratorio pertenecen a este semestre,
  // no a S.ramos. Se usa la misma cuenta que al archivar y al comparar.
  h.gpa=gpa(h.ramos||[]);
}

function openEditHistRamoModal(histId,ramoId){
  const h=S.historial.find(x=>x.id===histId);if(!h)return;
  const r=(h.ramos||[]).find(x=>x.id===ramoId);if(!r)return;
  if(r.cierre||notaPortalValida(r.notaOficial)){abrirNotaOficialHistorial(histId,ramoId);return;}
  const actual=histRamoAvg(r,h.ramos);
  const esOverride=typeof r.avgOverride==='number';
  // Un ramo cargado a mano solo tiene esa nota: «Restaurar» se la borraba.
  const restaurable=esOverride&&(r.categorias||[]).length>0;
  // La corrección guardada se muestra tal cual (5,14), no redondeada a la nota
  // oficial: guardar sin tocar el campo no debe cambiarla.
  const enCampo=esOverride?r.avgOverride:actual;
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">${esc(r.nombre)}</div>
    <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin-bottom:16px;">
      Corrige el promedio final de este ramo en <b>${esc(h.label)}</b>. No se tocan sus evaluaciones.
    </p>
    <label class="modal-label" for="m-hist-avg">Promedio final (${rangoNotasEtiqueta()})</label>
    <div class="modal-input"><input type="text" inputmode="${inputModeNota()}" autocapitalize="characters" id="m-hist-avg" value="${enCampo!==null?fmtNota(enCampo):''}" placeholder="${ejemploNotaEntrada()}" maxlength="4" aria-describedby="m-hist-err"/></div>
    ${selectorExclusionPromedio(r,'m-hist-promedio')}
    ${typeof cartaHistorialHTML==='function'?cartaHistorialHTML(h,r):''}
    <button type="button" class="btn-cancel" data-accion="abrirNotaOficialHistorial" data-args="${argsAccion(String(histId),String(ramoId))}">Usar nota del portal</button>
    <p id="m-hist-err" role="alert" hidden style="font-size:0.75rem;color:var(--red);margin:-6px 0 12px;"></p>
    <div class="modal-btns">
      ${restaurable?`<button class="btn-cancel" data-accion="resetHistRamoAvg" data-args="${argsAccion(String(histId),String(ramoId))}">Restaurar</button>`:`<button class="btn-cancel" data-accion="closeModal">Cancelar</button>`}
      <button class="btn-confirm" data-accion="confirmEditHistRamo" data-args="${argsAccion(String(histId),String(ramoId))}">Guardar</button>
    </div>`;
  openModal();
  setTimeout(()=>{const i=document.getElementById('m-hist-avg');if(i){i.focus();i.select();}},100);
  const campo=document.getElementById('m-hist-avg');
  campo.addEventListener('keydown',e=>{if(e.key==='Enter')confirmEditHistRamo(histId,ramoId);});
  campo.addEventListener('input',()=>limpiarErrorCampo('m-hist-avg','m-hist-err'));
}

function confirmEditHistRamo(histId,ramoId){
  const texto=document.getElementById('m-hist-avg').value;
  const v=parseNota(texto);
  if(isNaN(v)){
    mostrarErrorCampo('m-hist-avg','m-hist-err','Escribe una nota '+rangoNotasTexto()+'.');
    return;
  }
  const h=S.historial.find(x=>x.id===histId);if(!h)return;
  const r=(h.ramos||[]).find(x=>x.id===ramoId);if(!r)return;
  // Abrir y guardar sin tocar el campo no congela el promedio calculado
  // (5,456 se muestra «5,46»): solo se guarda la exclusión.
  const actual=histRamoAvg(r,h.ramos);
  const sinTocar=typeof r.avgOverride!=='number'&&actual!==null&&texto.trim()===fmtNota(actual);
  guardarExclusionPromedio(r,'m-hist-promedio');
  if(!sinTocar)r.avgOverride=v;
  recomputeHistGpa(h);
  save();track('edit_hist_ramo');closeModal();renderStats();
  showToast('Promedio actualizado');
}

function resetHistRamoAvg(histId,ramoId){
  const h=S.historial.find(x=>x.id===histId);if(!h)return;
  const r=(h.ramos||[]).find(x=>x.id===ramoId);if(!r)return;
  if(!(r.categorias||[]).length)return;
  delete r.avgOverride;
  recomputeHistGpa(h);
  save();closeModal();renderStats();
  showToast('Se restauró el promedio');
}
