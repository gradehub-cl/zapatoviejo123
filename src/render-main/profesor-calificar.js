// Promedio de estrellas con coma decimal («4,7»), en la ficha y su aria-label.
function promedioCalificacionTexto(x){return Number(x).toFixed(1).replace('.',',');}
function htmlResumenCalificacion(estado){
  const total=Math.max(0,Number(estado&&estado.total)||0),promedio=estado&&estado.promedio!=null?Number(estado.promedio):NaN;
  return total>=3&&promedio>=1&&promedio<=5?` <span class="calif-linea"><span class="calif-estrella-ficha" aria-hidden="true">★</span> <strong>${promedioCalificacionTexto(promedio)}</strong><span class="calif-sr"> de 5</span></span>`:'';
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
// El formulario vive en hojas.js (src/hojas/calificar-profesor.js) y se baja al abrirlo.
function abrirCalificarProfesor(...a){return llamarDiferido('hojas.js',abrirCalificarProfesor,a);}
