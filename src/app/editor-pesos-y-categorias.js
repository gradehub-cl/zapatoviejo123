// ─── CONTROL DE PONDERACIÓN ──────────────────────────────────────────────────
// Input numérico + slider que se sincronizan. El slider salta de 5 en 5 (valores
// redondos, que es lo normal en una pauta); el input acepta hasta dos decimales
// con coma o punto (33,33%). Antes solo enteros: abrir una evaluación de 33,33%
// y guardar la dejaba en 33 sin avisar.
// `excluirCatId` permite calcular cuánto % queda libre sin contarse a sí misma.
function leerPesoTexto(t){return r2(parseFloat(String(t||'').replace(',','.')));}
function pesoTexto(v){return String(r2(v)).replace('.',',');}
function pesoControlHTML(valor,excluirCatId){
  // Un 0 % es real (controles optativos del programa): solo sin valor va 30.
  const v=r2(valor==null?30:valor);
  const r=S.ramos.find(x=>x.id===currentRamoId);
  let usado=0;
  if(r)r.categorias.forEach(c=>{if(c.id!==excluirCatId)usado+=(c.peso||0);});
  const libre=r2(100-usado);
  return `
    <label class="modal-label">Ponderación en el ramo</label>
    <div class="peso-control">
      <div class="peso-field">
        <input type="text" inputmode="decimal" id="m-cat-peso-num" value="${pesoTexto(v)}" maxlength="6" aria-label="Ponderación en porcentaje"/>
        <span class="peso-pct">%</span>
      </div>
      <div class="peso-hint" id="m-peso-hint"></div>
    </div>
    <input type="range" min="0" max="100" step="5" value="${Math.round(v/5)*5}" id="m-cat-peso" class="peso-slider" aria-label="Ajustar ponderación"/>
    <div class="peso-marks" aria-hidden="true"><span style="--p:0">0</span><span style="--p:25">25</span><span style="--p:50">50</span><span style="--p:75">75</span><span style="--p:100">100</span></div>
    <input type="hidden" id="m-peso-libre" value="${libre}"/>`;
}

// Conecta input ↔ slider y actualiza el hint de "cuánto queda"
function wirePesoControl(){
  const num=document.getElementById('m-cat-peso-num');
  const slider=document.getElementById('m-cat-peso');
  const hint=document.getElementById('m-peso-hint');
  const libre=parseFloat((document.getElementById('m-peso-libre')||{}).value)||0;
  if(!num||!slider)return;

  function refreshHint(v){
    if(!hint)return;
    const resto=r2(libre-v);
    if(Math.abs(resto)<0.05){
      hint.textContent='Las evaluaciones suman 100%';
      hint.className='peso-hint ok';
    }else if(resto>0){
      hint.textContent=`Faltan ${pesoTexto(resto)}% para completar 100%`;
      hint.className='peso-hint';
    }else{
      hint.textContent=`Te pasas por ${pesoTexto(Math.abs(resto))}%`;
      hint.className='peso-hint over';
    }
  }
  function setVal(v,fromInput){
    v=Math.max(0,Math.min(100,v));
    slider.value=String(Math.round(v/5)*5); // el slider siempre cae en múltiplo de 5
    if(!fromInput)num.value=pesoTexto(v);
    refreshHint(v);
  }
  // Escribir a mano: 0–100 con hasta dos decimales
  num.addEventListener('input',()=>{
    const raw=num.value.replace(/[^0-9.,]/g,'');
    if(raw!==num.value)num.value=raw;
    const v=leerPesoTexto(raw);
    if(!isNaN(v))setVal(v,true);
  });
  num.addEventListener('blur',()=>{
    let v=leerPesoTexto(num.value);
    if(isNaN(v)||v<=0)v=1;
    if(v>100)v=100;
    num.value=pesoTexto(v);setVal(v,true);
  });
  // Mover el slider: salta de 5 en 5
  slider.addEventListener('input',()=>{
    const v=parseInt(slider.value,10);
    num.value=String(v);refreshHint(v);
  });
  refreshHint(leerPesoTexto(num.value)||0);
}

// Peso actual de una categoría (fallback si el input quedó vacío al editar)
function cat0Peso(catId){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return 30;
  const c=r.categorias.find(x=>x.id===catId);
  return c?c.peso:30;
}
// Lee el valor final del control (prioriza lo escrito a mano)
function readPesoControl(fallback){
  const num=document.getElementById('m-cat-peso-num');
  let v=num?leerPesoTexto(num.value):NaN;
  if(isNaN(v)){
    const slider=document.getElementById('m-cat-peso');
    v=slider?parseInt(slider.value,10):NaN;
  }
  if(isNaN(v)||v<=0)return fallback==null?30:fallback;
  return Math.min(100,v);
}

// Créditos: entero 1–60, o null si viene vacío/inválido
// Una sección es el número del curso dentro de la sigla ("MAT1610-3"). Se
// guarda como entero para poder compararla después con BuscaCursos.
const SECCION_MAX=999;
function seccionValida(n){
  return (Number.isInteger(n)&&n>=1&&n<=SECCION_MAX)?n:null;
}
// Vacío = sin sección (null). Algo escrito que no es una sección = undefined,
// para avisar en vez de borrar en silencio lo que la persona escribió.
function parseSeccion(raw){
  const txt=String(raw==null?'':raw).trim();
  if(!txt)return null;
  return /^\d{1,3}$/.test(txt)?(seccionValida(Number(txt))??undefined):undefined;
}
// Faltas a clases: un registro que lleva el estudiante, no una regla del
// programa. No toca ningún promedio. `activo:false` esconde el contador sin
// perder la cuenta, por si se apaga sin querer; `limite` es el máximo que la
// persona anotó (null = no lo sabe).
const FALTAS_MAX=99;
// `fechas` (opcional): las clases marcadas con «Falté a esta clase» en la
// Agenda, {'2026-10-14T10:00':true}, con el día y la hora en que tocaba la
// clase. Solo evita contar dos veces la misma y permite deshacerla; el total
// sigue siendo `cantidad`, que nunca es menor que las clases marcadas (dos
// equipos que marcan clases distintas suman las dos al juntarse).
const FALTA_CLASE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
function clavesFaltas(f){
  const m=f&&f.fechas;
  return m&&typeof m==='object'&&!Array.isArray(m)?Object.keys(m).filter(k=>m[k]===true&&FALTA_CLASE.test(k)).sort().slice(-FALTAS_MAX):[];
}
function fechasFaltas(claves){return claves.length?{fechas:Object.fromEntries(claves.map(k=>[k,true]))}:{};}
function copiarFaltas(f){
  if(!f||typeof f!=='object'||Array.isArray(f))return null;
  const cantidad=Number.isInteger(f.cantidad)&&f.cantidad>=0?Math.min(f.cantidad,FALTAS_MAX):0;
  const limite=Number.isInteger(f.limite)&&f.limite>=1&&f.limite<=FALTAS_MAX?f.limite:null;
  const claves=clavesFaltas(f);
  return {activo:f.activo!==false,cantidad:Math.max(cantidad,claves.length),limite,...fechasFaltas(claves)};
}
function faltasActivas(r){return !!(r&&r.faltas&&r.faltas.activo);}
// El máximo del programa manda sobre el que anotó la persona.
function limiteFaltas(r,eximicion=estadoEximicion(r)){
  return Number.isInteger(eximicion?.regla.maxInasistencias)?eximicion.regla.maxInasistencias:r.faltas?r.faltas.limite:null;
}
function textoQuedanFaltas(cantidad,limite){
  const quedan=limite-cantidad;
  return quedan>1?`Te quedan ${quedan} de ${limite}.`
    :quedan===1?`Te queda 1 de ${limite}.`
    :quedan===0?`Llegaste al máximo de ${limite}.`
    :`Pasaste el máximo de ${limite} por ${-quedan}.`;
}
function faltoAClase(r,clave){return faltasActivas(r)&&clavesFaltas(r.faltas).includes(clave);}
// Marca o desmarca una clase y mueve la cuenta en uno. Si el contador estaba
// apagado, se enciende y sigue desde donde estaba.
function marcarFaltaClase(ramoId,clave,falto){
  const r=(S.ramos||[]).find(x=>x.id===ramoId);
  if(!r||!FALTA_CLASE.test(clave)||faltoAClase(r,clave)===falto)return false;
  const f=copiarFaltas(r.faltas)||{cantidad:0,limite:null};
  const antes=clavesFaltas(f),estaba=antes.includes(clave);
  if(falto&&!estaba&&f.cantidad>=FALTAS_MAX)return false;
  const claves=falto?[...new Set([...antes,clave])].sort():antes.filter(k=>k!==clave);
  r.faltas={activo:true,cantidad:f.cantidad+(falto?(estaba?0:1):-1),limite:f.limite,...fechasFaltas(claves)};
  save();track(falto?'falta_sumada':'falta_restada');
  return true;
}
// Vacío = sin máximo (null). Algo escrito que no es un número = undefined.
function parseLimiteFaltas(raw){
  const txt=String(raw==null?'':raw).trim();
  if(!txt)return null;
  const n=/^\d{1,2}$/.test(txt)?Number(txt):NaN;
  return n>=1&&n<=FALTAS_MAX?n:undefined;
}
// Décimas o talleres de una regla de `bonus`. Anotar parte en 0: hasta ahí no
// suma nada. El tope de la regla (5 décimas) también es el del contador.
function topeBonus(b){return b.entrada==='decimas'&&typeof b.max==='number'?b.max:BONUS_MAX;}
function cambiarBonus(id,delta){
  const r=S.ramos.find(x=>x.id===currentRamoId);
  const b=r&&(r.bonus||[]).find(x=>x.id===id);if(!b)return;
  const actual=r.bonusIngresado&&Number.isInteger(r.bonusIngresado[id])?r.bonusIngresado[id]:null;
  const nueva=delta===null?0:Math.max(0,Math.min(topeBonus(b),(actual===null?0:actual)+delta));
  if(nueva===actual)return;
  r.bonusIngresado={...(r.bonusIngresado||{}),[id]:nueva};
  save();track('bonus_ingresado',{entrada:b.entrada});renderRamo();
}
function cambiarFaltas(delta){
  const r=S.ramos.find(x=>x.id===currentRamoId);
  if(!faltasActivas(r))return;
  const nueva=Math.max(0,Math.min(FALTAS_MAX,r.faltas.cantidad+delta));
  if(nueva===r.faltas.cantidad)return;
  // Restar a mano por debajo de las clases marcadas desmarca la última.
  const {fechas,...resto}=r.faltas;
  r.faltas={...resto,cantidad:nueva,...fechasFaltas(clavesFaltas(r.faltas).slice(0,nueva))};
  save();track(delta>0?'falta_sumada':'falta_restada');renderRamo();
}
// 0 es un dato, no un vacío (tieneCreditos): los laboratorios de Física UC valen 0.
function parseCreditos(raw){
  const n=parseInt(String(raw==null?'':raw).trim(),10);
  return (!isNaN(n)&&n>=0&&n<=60)?n:null;
}
function confirmAddRamo(){
  const escrito=document.getElementById('m-ramo-search').value.trim();
  // Escrito a mano entra con mayúscula inicial, como el resto de la lista.
  const name=escrito.charAt(0).toLocaleUpperCase('es')+escrito.slice(1);
  if(!name){
    mostrarErrorCampo('m-ramo-search','m-ramo-error','Escribe el nombre o la sigla del ramo para agregarlo.');
    return false;
  }
  if(usaMallaUchile(S.tenant,S.carrera)){
    const q=normName(name);
    const curso=catalogRamos(S.tenant,S.carrera).find(r=>normName(r.nombre)===q||normName(r.sigla||'')===q);
    if(curso){
      if(S.ramos.some(r=>normName(r.nombre)===normName(curso.nombre))){
        mostrarErrorCampo('m-ramo-search','m-ramo-error','Ya tienes ese ramo en tu semestre.');
        return false;
      }
      addFromCatalog(curso.nombre,curso.sigla);
      return true;
    }
  }
  // Si el nombre coincide con un ramo del catálogo del tenant, carga sus ponderaciones oficiales.
  const presetName=findPresetName(name,S.tenant,S.carrera);
  const programa=presetName?presetRamo(presetName,S.tenant,S.carrera):null,preset=programaAlAgregar(programa);
  const cr=creditosDe(presetName||name,S.tenant,programa,null,S.carrera);
  S.ramos.push({id:uid(),nombre:presetName||name,color:nextRamoColor(presetName||name),creditos:cr,origen:presetName?origenActual(presetName):null,categorias:preset?preset.categorias:[],gates:preset?preset.gates:[],aporta:preset?preset.aporta:null,promedioParcial:preset?preset.promedioParcial:null,recuperativo:preset?preset.recuperativo:null,reglasAusenciaJustificada:preset?preset.reglasAusenciaJustificada:null,bonus:preset?preset.bonus:null,reemplazosOptativos:preset?preset.reemplazosOptativos:null,pautaHuella:preset?huellaPauta(preset.categorias):null});
  consensoAlAgregar(S.ramos[S.ramos.length-1]);
  const despues=alAgregarRamo;
  alCancelarAgregarRamo=null;
  save();track('add_ramo',{total_ramos:S.ramos.length,preset:!!preset,con_creditos:!!cr});closeModal();renderHome();
  showToast(preset?'Ponderaciones cargadas':'Ramo agregado');
  if(despues)despues();
}

// Fecha y hora van juntas en la interfaz porque así se piensan ("la I1 es el
// martes a las 14:00"), pero separadas en el dato. La hora queda deshabilitada
// mientras no haya fecha: una hora suelta no se puede poner en ninguna agenda.
// La sala de la prueba («B12», «Aula Magna») va debajo, en la misma caja: se
// anota cuando se sabe dónde es, y sin fecha tampoco tiene dónde aparecer.
// En la web y en la app por igual: la sala no depende del teléfono. `sala`
// undefined = la hoja no la ofrece.
function campoFechaHoraHTML(idBase,fecha,hora,conQuitar,sala){
  const f=esc(fecha||''),h=esc(hora||'');
  const conSala=sala!==undefined&&salaEvaluacionDisponible();
  return `<label class="modal-label">${conSala?'Fecha, hora y sala':'Fecha'} <span style="text-transform:none;font-weight:500;color:var(--fg3);letter-spacing:0;">(opcional, sale en la Agenda)</span></label>
    <div class="modal-input" style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;">
      <label class="campo-dia">Fecha<input type="date" id="${idBase}-fecha" value="${f}" autocomplete="off" data-al-escribir="sincronizarHora" data-args-al-escribir="${argsAccion(String(idBase))}" data-al-enfocar="sembrarFechaHoy" data-args-al-enfocar="${argsAccion(String(idBase))}"/></label>
      <label class="campo-hora">Hora<input type="time" id="${idBase}-hora" value="${h}" autocomplete="off" aria-label="Hora (opcional)" ${fecha?'':'disabled'}/></label>
      ${campoSalaHTML(idBase,fecha,sala,'Sala (opcional)')}
      ${conQuitar&&fecha?`<button type="button" data-accion="limpiarFechaHora" data-args="${argsAccion(String(idBase))}" style="flex:0 0 auto;min-height:44px;padding:10px 12px;background:var(--card);border:1px solid var(--border2);border-radius:8px;color:var(--fg2);font-size:0.75rem;font-weight:600;cursor:pointer;">Quitar fecha</button>`:''}
    </div>`;
}
// La sala va en la web y en la app (decisión del 2026-12-22). Queda como
// función porque la consultan la hoja, las casillas y la Agenda.
function salaEvaluacionDisponible(){return true;}
// Apagada, dice qué falta para poder escribirla.
function ayudaSala(fecha){return fecha?'Opcional':'Primero pon la fecha';}
function campoSalaHTML(idBase,fecha,sala,etiqueta){
  if(sala===undefined||!salaEvaluacionDisponible())return '';
  return `<label class="campo-sala">Sala<input type="text" id="${idBase}-sala" class="campo-sala-evaluacion" value="${esc(sala||'')}" maxlength="${SALA_EVALUACION_MAX}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${ayudaSala(fecha)}" aria-label="${esc(etiqueta)}" ${fecha?'':'disabled'}/></label>`;
}
// undefined: la hoja no tiene el campo y la sala guardada no se toca.
function leerSala(idBase){
  const s=document.getElementById(idBase+'-sala');
  if(!s||typeof s.value!=='string')return undefined;
  const f=document.getElementById(idBase+'-fecha');
  if(!f||!f.value)return null;
  return s.value.replace(/\s+/g,' ').trim().slice(0,SALA_EVALUACION_MAX)||null;
}
function asignarSalaEvaluacion(item,sala){
  if(sala===undefined||!item)return false;
  const antes=item.sala||null;
  if(sala&&item.fecha)item.sala=sala;else delete item.sala;
  return antes!==(item.sala||null);
}
// El campo nativo parte vacío y obliga a escribir el año completo cada vez, aunque
// una evaluación del semestre siempre cae en el año en curso. Al entrar al campo
// vacío se siembra HOY: el año queda puesto y normalmente solo hay que corregir
// el día y el mes.
//
// Se hace al enfocar y no al abrir el modal a propósito: quien no toca la fecha
// no se lleva una puesta sin querer, y el botón «Quitar fecha» sigue estando para
// borrarla. Tampoco pisa una fecha que ya existía.
function sembrarFechaHoy(idBase){
  const f=document.getElementById(idBase+'-fecha');
  if(!f||f.value)return;
  f.value=fechaHorarioChile(Date.now());
  sincronizarHora(idBase);
}
// Quitar la fecha se lleva la hora: quedaría un dato que no se puede mostrar.
function sincronizarHora(idBase){
  const f=document.getElementById(idBase+'-fecha'),h=document.getElementById(idBase+'-hora');
  if(!f||!h)return;
  h.disabled=!f.value;
  if(!f.value)h.value='';
  const s=document.getElementById(idBase+'-sala');
  if(s){s.disabled=!f.value;s.placeholder=ayudaSala(f.value);if(!f.value)s.value='';}
  globalThis.sugerirHora?.(idBase);
  if(idBase==='m-cat'||idBase==='m-nota')actualizarAvisoPlazoRecorreccion(idBase);
}
function limpiarFechaHora(idBase){
  const f=document.getElementById(idBase+'-fecha');
  if(f)f.value='';
  sincronizarHora(idBase);
}
function leerHora(idBase){
  const f=document.getElementById(idBase+'-fecha'),h=document.getElementById(idBase+'-hora');
  if(!f||!f.value||!h)return null;
  return HORA_RE.test(h.value||'')?h.value:null;
}

const idReglaModal=clave=>`m-cat-regla-${clave}`;
function leerReglasEvaluacionModal(r,varias,cantidad){
  const leer=clave=>document.getElementById(idReglaModal(clave))?.value||'';
  const puntaje=document.getElementById(idReglaModal('puntos'))?{puntos:leer('puntos'),exigencia:leer('exigencia')}:{};
  const reglas=validarReglasEvaluacionEditor({descarte:leer('descarte'),min:leer('min'),...puntaje},
    varias,cantidad,gh_reglasNota(r.origen?.tenant||S.tenant).grade_scale);
  if(!reglas.error)return reglas;
  const id=idReglaModal(reglas.campo),campo=document.getElementById(id);
  campo.closest('details').open=true;
  campo.setAttribute('aria-describedby','m-cat-error');
  mostrarErrorCampo(id,'m-cat-error',reglas.error);
  return null;
}
let addCatError='';
function mostrarErrorCampo(inputId,errorId,mensaje){
  if(typeof avisoErrorNativo==='function')avisoErrorNativo();
  const input=document.getElementById(inputId),error=document.getElementById(errorId);
  if(error){error.textContent=mensaje;error.hidden=false;}
  if(input){input.setAttribute('aria-invalid','true');input.focus();}
}
function limpiarErrorCampo(inputId,errorId){
  const input=document.getElementById(inputId),error=document.getElementById(errorId);
  if(input)input.removeAttribute('aria-invalid');
  if(error){error.textContent='';error.hidden=true;}
}
function openAddCatModal(prefillDate){
  addCatError='';
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Nueva evaluación</div>
    <label class="modal-label">Nombre</label>
    <div class="modal-input"><input type="text" id="m-cat-name" placeholder="Ej: Prueba 1, Tarea 2, Laboratorio" maxlength="${NOMBRE_MAX}" autocomplete="off" aria-describedby="m-cat-error"/></div>
    <p id="m-cat-error" role="alert" hidden style="margin:-6px 0 10px;font-size:0.8125rem;color:var(--red);"></p>
    ${pesoControlHTML(30,null)}
    <label class="modal-label" style="display:flex;min-height:44px;align-items:center;gap:10px;text-transform:none;font-weight:500;letter-spacing:0;cursor:pointer;margin:2px 0 14px;line-height:1.35;">
      <input type="checkbox" id="m-cat-varias" style="width:18px;height:18px;flex-shrink:0;accent-color:var(--primary);"/>
      <span>Son varias notas que se promedian <span style="color:var(--fg3);">(controles, laboratorios, tareas)</span></span>
    </label>
    ${cantidadVariasHTML({notas:[]},false,false)}
    ${campoFechaHoraHTML('m-cat',prefillDate||'',null,false,'')}
    ${reglasEvaluacionEditorHTML({manual:gh_descarteManual(r,S.tenant),id:idReglaModal,permiteCambiarVarias:true})}
    <div class="modal-btns">
      <button class="btn-cancel" data-accion="closeModal">Cancelar</button>
      <button class="btn-confirm" id="m-add-cat-btn" data-accion="confirmAddCat">Agregar evaluación</button>
    </div>`;
  openModal();wirePesoControl();
  const varias=document.getElementById('m-cat-varias'),filaCantidad=document.getElementById('m-cat-cantidad-fila');
  if(varias&&filaCantidad)varias.addEventListener('change',()=>{filaCantidad.hidden=!varias.checked;});
  enfocarEnHoja(document.getElementById('m-cat-name'));
  document.getElementById('m-cat-name').addEventListener('input',()=>{if(addCatError){addCatError='';limpiarErrorCampo('m-cat-name','m-cat-error');}});
  document.getElementById('m-cat-name').addEventListener('keydown',e=>{if(e.key==='Enter')confirmAddCat();});
}
function confirmAddCat(){
  const input=document.getElementById('m-cat-name');
  const name=(input&&input.value||'').trim();
  const peso=readPesoControl(30);
  if(!name){addCatError='Escribe el nombre de la evaluación para agregarla.';mostrarErrorCampo('m-cat-name','m-cat-error',addCatError);return false;}
  const fechaInput=document.getElementById('m-cat-fecha');
  const fecha=(fechaInput&&fechaInput.value)?fechaInput.value:null;
  const r=S.ramos.find(x=>x.id===currentRamoId);
  // directNota: una evaluación es UNA nota que se escribe en su fila, igual que
  // en las pautas oficiales. Sin esto quedaba como una lista a la que había que
  // entrar para agregar notas adentro — una "Prueba 1" no tiene notas adentro,
  // tiene una nota. Sigue siendo lo que sale por defecto.
  //
  // Pero "Controles 20%" sí tiene varias notas adentro, y a mano no había forma
  // de decirlo: la casilla es el único camino que tiene el estudiante hacia la
  // tarjeta con "+ Agregar nota" que las pautas oficiales usan vía `lista:true`.
  // Varias notas son un grupo de casillas, con su cantidad (ver cantidadVariasHTML).
  const varias=!!(document.getElementById('m-cat-varias')||{}).checked;
  const cantidad=varias?leerCantidadVarias({notas:[]},false):null;if(cantidad===false)return false;
  const reglas=leerReglasEvaluacionModal(r,varias,cantidad);if(!reglas)return false;
  const hora=leerHora('m-cat');
  const cat={id:uid(),nombre:name,peso,fecha,hora,fechaOrigen:fecha?'usuario':null,horaOrigen:hora?'usuario':null,ponderaNotas:false,directNota:true,notas:[],...(cantidad?{slots:cantidad}:{})};
  asignarSalaEvaluacion(cat,leerSala('m-cat'));
  guardarReglasEvaluacionEditor(r,cat,reglas);
  r.categorias.push(cat);abrirGrupoVacio(cat);
  save();track('add_categoria',{peso,tiene_fecha:!!fecha,varias_notas:varias});closeModal();renderRamo();
}
