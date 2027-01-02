
// ─── EDITAR RAMO ─────────────────────────────────────────────────────────────
let editRamoError='';
// Exigencia de las pruebas del ramo (Lucas, 2026-11-17): con ella las notas de
// Canvas en puntos pasan a nota sola. Solo en la app, donde está Canvas.
let modalExigencia=null;
function exigenciaRamoEditorHTML(){
  if(!(typeof enAppNativa==='function'&&enAppNativa())||typeof exigenciaOpcionesHTML!=='function')return '';
  return `<span class="modal-label" id="m-ramo-exig-t">Exigencia de las pruebas</span>
    <div id="m-ramo-exigencia">${exigenciaOpcionesHTML(modalExigencia,{id:'m-ramo-exig-otra',elegir:['elegirExigenciaRamo'],etiqueta:'Exigencia de las pruebas',titulo:false})}</div>
    <p class="exigencia-ayuda" id="m-ramo-exig-ayuda">Con ella pasamos a nota los puntajes de Canvas. Si no la sabes, deja 50%.</p>
    <p class="exigencia-ayuda error" id="m-ramo-exig-error" role="alert" hidden></p>`;
}
const EXIGENCIA_RAMO_ERROR='La exigencia es un porcentaje entre 1 y 99, como 55.';
// El campo «Otra» lo arma exigenciaOpcionesHTML; acá se le une la ayuda y el
// error cada vez que se dibuja.
function describirExigenciaRamo(){
  document.getElementById('m-ramo-exig-otra')?.setAttribute('aria-describedby','m-ramo-exig-ayuda m-ramo-exig-error');
}
function elegirExigenciaRamo(valor){
  const e=exigenciaValida(valor);
  if(e===null){
    const error=document.getElementById('m-ramo-exig-error');
    if(error){error.textContent=EXIGENCIA_RAMO_ERROR;error.hidden=false;}
    document.getElementById('m-ramo-exig-otra')?.setAttribute('aria-invalid','true');
    return;
  }
  modalExigencia=e;
  const caja=document.getElementById('m-ramo-exigencia');
  // Redibujar borra el botón tocado: el foco pasa al que queda marcado. Desde
  // «Otra» no se mueve, porque la persona ya va a otro control.
  const enBoton=!!document.activeElement?.closest?.('#m-ramo-exigencia button');
  if(caja)caja.innerHTML=exigenciaOpcionesHTML(e,{id:'m-ramo-exig-otra',elegir:['elegirExigenciaRamo'],etiqueta:'Exigencia de las pruebas',titulo:false});
  if(enBoton)caja?.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
  describirExigenciaRamo();
  limpiarErrorCampo('m-ramo-exig-otra','m-ramo-exig-error');
}
function camposNotaFinalRamo(r){
  if(esCuentaProfesor())return '';
  const modo=gh_modoRedondeoFinal(r)||'',oficial=notaRegistradaRamo(r);
  const opciones=[['',redondeoDelPrograma(r)?.final?'Según el programa':'Según mi universidad'],['normal','Normal'],['arriba','Hacia arriba'],['truncar','Truncar']];
  return `<label class="modal-label" for="m-ramo-redondeo">Redondeo de la nota final</label>
    <div class="modal-input"><select id="m-ramo-redondeo" aria-describedby="m-ramo-redondeo-ayuda" style="min-height:44px;width:100%;padding:10px 13px;font:inherit;color:var(--fg);background:var(--bg2);border:1px solid var(--border);border-radius:8px">${opciones.map(([v,n])=>`<option value="${v}"${v===modo?' selected':''}>${n}</option>`).join('')}</select></div>
    <p class="exigencia-ayuda" id="m-ramo-redondeo-ayuda">Se aplica a la décima de la nota final del ramo.</p>
    <label class="modal-label" for="m-ramo-nota-oficial">Nota final oficial (opcional)</label>
    <div class="modal-input"><input type="text" id="m-ramo-nota-oficial" inputmode="${inputModeNota(S.tenant)}" autocapitalize="characters" maxlength="6" value="${oficial===null?'':fmtNotaRamo(r,oficial)}" placeholder="${esc(ejemploNotaEntrada(S.tenant))}" autocomplete="off" aria-describedby="m-ramo-nota-oficial-ayuda m-ramo-nota-oficial-error"/></div>
    <p class="exigencia-ayuda" id="m-ramo-nota-oficial-ayuda">Anota la nota que publicó tu universidad.</p>
    <p class="exigencia-ayuda error" id="m-ramo-nota-oficial-error" role="alert" hidden></p>`;
}
function openEditRamoModal(){
  const r=S.ramos.find(x=>x.id===currentRamoId);
  editRamoError='';
  modalColor=r.color;
  modalExigencia=typeof exigenciaRamo==='function'?exigenciaRamo(r):50;
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Editar ramo</div>
    <label class="modal-label">Nombre del ramo</label>
    <div class="modal-input"><input type="text" id="m-ramo-name" value="${esc(r.nombre)}" maxlength="${NOMBRE_MAX}" autocomplete="off" aria-describedby="m-ramo-error"/></div>
    <p id="m-ramo-error" role="alert" hidden style="margin:-6px 0 10px;font-size:0.8125rem;color:var(--red);"></p>
    <label class="modal-label">Créditos <span style="text-transform:none;font-weight:500;color:var(--fg3);letter-spacing:0;">(SCT)</span></label>
    <div class="modal-input"><input type="text" inputmode="numeric" id="m-ramo-creditos" value="${r.creditos!=null?r.creditos:''}" placeholder="Ej: 10" maxlength="3" autocomplete="off" aria-describedby="m-ramo-creditos-error"/></div>
    <p class="exigencia-ayuda error" id="m-ramo-creditos-error" role="alert" hidden></p>
    ${selectorExclusionPromedio(r,'m-ramo-promedio')}
    <label class="modal-label" for="m-ramo-seccion">Sección</label>
    <div class="modal-input"><input type="text" inputmode="numeric" id="m-ramo-seccion" value="${r.seccion!=null?r.seccion:''}" placeholder="Ej: 3" maxlength="3" autocomplete="off" aria-describedby="m-ramo-seccion-error"/></div>
    <p id="m-ramo-seccion-error" role="alert" hidden style="margin:-6px 0 10px;font-size:0.8125rem;color:var(--red);"></p>
    ${camposNotaFinalRamo(r)}
    ${exigenciaRamoEditorHTML()}
    <span class="modal-label">Profesor</span>
    <button type="button" class="editar-profe" id="editar-profe"><span>Sin profesor<small>Sin calificar</small></span></button>
    <label class="modal-label" style="display:flex;min-height:44px;align-items:center;gap:10px;text-transform:none;font-weight:500;letter-spacing:0;cursor:pointer;margin:2px 0 12px;line-height:1.35;">
      <input type="checkbox" id="m-ramo-faltas" ${faltasActivas(r)?'checked':''} data-al-cambiar="mostrarSiMarcado" data-args="[&quot;m-ramo-faltas-limite-box&quot;,&quot;$this&quot;]" style="width:18px;height:18px;flex-shrink:0;accent-color:var(--primary);"/>
      <span>Llevar la cuenta de mis faltas <span style="color:var(--fg3);">(aparece en la ficha del ramo)</span></span>
    </label>
    <div id="m-ramo-faltas-limite-box" ${faltasActivas(r)?'':'hidden'}>
      <label class="modal-label" for="m-ramo-faltas-limite">Máximo de faltas <span style="text-transform:none;font-weight:500;color:var(--fg3);letter-spacing:0;">(opcional)</span></label>
      <div class="modal-input"><input type="text" inputmode="numeric" id="m-ramo-faltas-limite" value="${r.faltas&&r.faltas.limite!=null?r.faltas.limite:''}" placeholder="Ej: 4" maxlength="2" autocomplete="off" aria-describedby="m-ramo-faltas-error"/></div>
      <p id="m-ramo-faltas-error" role="alert" hidden style="margin:-6px 0 10px;font-size:0.8125rem;color:var(--red);"></p>
    </div>
    <label class="modal-label">Color</label>
    <div class="color-row" id="m-colors"></div>
    <div class="modal-btns">
      <button class="btn-cancel" data-accion="closeModal">Cancelar</button>
      <button class="btn-confirm" data-accion="confirmEditRamo">Guardar</button>
    </div>`;
  renderModalColors();openModal();
  if(typeof pintarProfesorEditarRamo==='function')pintarProfesorEditarRamo(r);
  const foco=document.getElementById('m-ramo-name');
  enfocarEnHoja(foco,()=>foco.select());
  document.getElementById('m-ramo-name').addEventListener('keydown',e=>{if(e.key==='Enter')confirmEditRamo();});
  document.getElementById('m-ramo-name').addEventListener('input',()=>{if(editRamoError){editRamoError='';limpiarErrorCampo('m-ramo-name','m-ramo-error');}});
  document.getElementById('m-ramo-creditos').addEventListener('input',()=>limpiarErrorCampo('m-ramo-creditos','m-ramo-creditos-error'));
  document.getElementById('m-ramo-seccion').addEventListener('keydown',e=>{if(e.key==='Enter')confirmEditRamo();});
  document.getElementById('m-ramo-seccion').addEventListener('input',()=>limpiarErrorCampo('m-ramo-seccion','m-ramo-seccion-error'));
  document.getElementById('m-ramo-faltas-limite').addEventListener('keydown',e=>{if(e.key==='Enter')confirmEditRamo();});
  document.getElementById('m-ramo-faltas-limite').addEventListener('input',()=>limpiarErrorCampo('m-ramo-faltas-limite','m-ramo-faltas-error'));
  const oficial=document.getElementById('m-ramo-nota-oficial');
  oficial?.addEventListener('keydown',e=>{if(e.key==='Enter')confirmEditRamo();});
  oficial?.addEventListener('input',()=>limpiarErrorCampo('m-ramo-nota-oficial','m-ramo-nota-oficial-error'));
  // En la caja y no en el campo: elegir 50 % o 60 % vuelve a dibujar «Otra».
  describirExigenciaRamo();
  document.getElementById('m-ramo-exigencia')?.addEventListener('input',e=>{if(e.target?.id==='m-ramo-exig-otra')limpiarErrorCampo('m-ramo-exig-otra','m-ramo-exig-error');});
}
function confirmEditRamo(){
  const input=document.getElementById('m-ramo-name');
  const name=(input&&input.value||'').trim();
  if(!name){editRamoError='Escribe el nombre del ramo para guardarlo.';mostrarErrorCampo('m-ramo-name','m-ramo-error',editRamoError);return false;}
  // Se valida antes de tocar el ramo: con la sección mal escrita no se guarda
  // nada, ni siquiera el nombre, y el modal sigue abierto con lo escrito.
  const seccion=parseSeccion((document.getElementById('m-ramo-seccion')||{}).value);
  if(seccion===undefined){mostrarErrorCampo('m-ramo-seccion','m-ramo-seccion-error','La sección es un número, como 3. Déjala vacía si no la sabes.');return false;}
  const r=S.ramos.find(x=>x.id===currentRamoId);
  if(!r)return false;
  const textoCreditos=((document.getElementById('m-ramo-creditos')||{}).value||'').trim();
  // Si no se tocó el campo, los créditos quedan como estaban: el catálogo tiene
  // ramos fuera del rango que se escribe a mano (internados de 100).
  const creditosIntactos=textoCreditos===String(r.creditos??'');
  if(!creditosIntactos&&textoCreditos&&parseCreditos(textoCreditos)===null){mostrarErrorCampo('m-ramo-creditos','m-ramo-creditos-error','Los créditos son un número entre 0 y 60. Déjalo vacío si no los sabes.');return false;}
  const conFaltas=!!(document.getElementById('m-ramo-faltas')||{}).checked;
  const limiteFaltas=conFaltas?parseLimiteFaltas((document.getElementById('m-ramo-faltas-limite')||{}).value):null;
  if(limiteFaltas===undefined){mostrarErrorCampo('m-ramo-faltas-limite','m-ramo-faltas-error',`El máximo es un número entre 1 y ${FALTAS_MAX}. Déjalo vacío si no lo sabes.`);return false;}
  const editarNotaFinal=!esCuentaProfesor();
  const campoOficial=editarNotaFinal?document.getElementById('m-ramo-nota-oficial'):null;
  const textoOficial=campoOficial?.value.trim();
  const notaOficial=textoOficial?notaSemestreAnterior(textoOficial):null;
  if(textoOficial&&!notaPortalValida(notaOficial)){
    mostrarErrorCampo('m-ramo-nota-oficial','m-ramo-nota-oficial-error',`Escribe una nota ${rangoNotasTexto()} o deja el campo vacío.`);
    return false;
  }
  // «Otra» mal escrita tampoco guarda nada: antes se guardaba la exigencia
  // anterior y la hoja se cerraba sin avisar. Vacía, vale la opción elegida.
  const conExigencia=!!document.getElementById('m-ramo-exigencia');
  const textoExigencia=conExigencia?(document.getElementById('m-ramo-exig-otra')?.value||'').trim():'';
  const otraExigencia=textoExigencia?exigenciaValida(textoExigencia):null;
  if(textoExigencia&&otraExigencia===null){mostrarErrorCampo('m-ramo-exig-otra','m-ramo-exig-error',EXIGENCIA_RAMO_ERROR);return false;}
  const redondeo=editarNotaFinal?document.getElementById('m-ramo-redondeo'):null;
  const opcion=redondeo?.selectedOptions?.[0];
  if(opcion&&!opcion.defaultSelected){
    const modo=gh_modoRedondeoFinal({redondeoFinal:redondeo.value});
    if(modo)r.redondeoFinal=modo;else delete r.redondeoFinal;
  }
  if(typeof campoOficial?.defaultValue==='string'&&textoOficial!==campoOficial.defaultValue.trim()){
    if(notaOficial===null)delete r.notaOficial;else r.notaOficial=notaOficial;
  }
  guardarExclusionPromedio(r,'m-ramo-promedio');
  r.nombre=name;r.color=modalColor;
  if(!creditosIntactos)r.creditos=parseCreditos(textoCreditos);
  const cambioSeccion=r.seccion!==seccion;
  r.seccion=seccion;
  // 50 % es lo de siempre: no se guarda. Otra exigencia queda en el ramo.
  if(conExigencia){
    if(otraExigencia!==null)modalExigencia=otraExigencia;
    if(modalExigencia!==null&&modalExigencia!==50)r.exigencia=modalExigencia;else delete r.exigencia;
  }
  // Las fechas de la sección (los controles de Dinámica, por ejemplo) se
  // ven al tiro, sin esperar a la próxima carga.
  completarFechasOficiales(r,{tenant:S.tenant,carrera:S.carrera,soloFechas:!cambioSeccion});
  // Apagarlo no borra la cuenta: si se vuelve a encender, sigue donde estaba.
  if(conFaltas)r.faltas={...r.faltas,activo:true,cantidad:r.faltas?r.faltas.cantidad:0,limite:limiteFaltas};
  else if(r.faltas)r.faltas={...r.faltas,activo:false};
  save();track('edit_ramo');closeModal();renderRamo();
}

// Clasificación explícita y opcional: no se deduce por el nombre del ramo.
function selectorExclusionPromedio(r,id){
  const regla=gh_reglasNota(r.origen?.tenant||r.cierre?.tenant||S.tenant).promedioAcademico;
  if(!regla)return '';
  const opciones=[['','Incluido'],['educacion_fisica','Educación Física'],['extraprogramatica','Extraprogramática'],['convalidada','Convalidada']];
  return `<label class="modal-label" for="${id}">Promedio académico</label><div class="modal-input"><select id="${id}" style="min-height:44px;width:100%;padding:10px 13px;font:inherit;color:var(--fg);background:var(--bg2);border:1px solid var(--border);border-radius:8px">${opciones.filter(([v])=>!v||regla.exclusiones.includes(v)).map(([v,n])=>`<option value="${v}"${r.exclusionPromedio===v?' selected':''}>${n}</option>`).join('')}</select></div>`;
}
function guardarExclusionPromedio(r,id){
  const campo=document.getElementById(id);if(!campo)return;
  const regla=gh_reglasNota(r.origen?.tenant||r.cierre?.tenant||S.tenant).promedioAcademico;
  if(regla?.exclusiones.includes(campo.value))r.exclusionPromedio=campo.value;
  else delete r.exclusionPromedio;
}
