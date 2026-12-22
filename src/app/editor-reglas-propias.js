// ─── EXAMEN QUE REEMPLAZA UNA NOTA Y DÉCIMAS, ESCRITAS A MANO ───────────────
// El motor ya calculaba las dos reglas cuando venían del programa. Acá la
// persona las escribe. Lo suyo se guarda aparte (`reemplazoPropio`,
// `bonusPropio`) y normalize() lo resuelve contra las evaluaciones vigentes:
// la regla del programa manda siempre. null = el editor no está abierto.
let pautaReemplazoDraft=null,pautaDecimasDraft=null;

function reemplazoEditor(r){
  const propia=reemplazoPropioDelRamo(r);
  if((r.reemplazosOptativos||[]).length&&!propiaRigeReemplazo(r))return {programa:true};
  if(!propia)return {activa:false,examen:'',destinos:[],cantidad:'una',min:''};
  const p=propia[0];
  return {activa:true,examen:p.fuenteId,destinos:p.destinosIds.slice(),cantidad:p.cantidad==='todas'?'todas':'una',min:textoNotaEditor(p.minFuente)};
}
function decimasEditor(r){
  const todas=copiarBonusPropio(r.bonusPropio,r.categorias)||[];
  // En una escala de 0 a 100 no hay décimas que sumar.
  if(escalaNotas().max>10)return null;
  if(resolverBonus(definicionPresetDelRamo(r),r.categorias))return {programa:true};
  // Las que dependen de las faltas las escribe un agente: se conservan tal cual.
  return {items:todas.filter(b=>b.entrada==='decimas').map(b=>({original:b,pregunta:b.pregunta,destino:b.destino,max:b.max?String(b.max):''})),
    otras:todas.filter(b=>b.entrada!=='decimas')};
}
function validarReemplazoEditor(d,filas,escala){
  if(!d||d.programa)return {sinCambios:true};
  if(!d.activa)return {reemplazo:null};
  const fila=k=>filas.find(f=>f.nombre.trim()&&claveFilaPauta(f)===k);
  const examen=fila(d.examen);
  if(!examen)return {campo:'examen',error:'Elige qué evaluación reemplaza a las otras.'};
  const destinos=d.destinos.filter(k=>k!==d.examen).map(fila).filter(Boolean);
  if(!destinos.length)return {campo:'destinos',error:'Marca qué notas puede reemplazar.'};
  const texto=String(d.min||'').trim(),min=Number(texto.replace(',','.'));
  if(texto&&(!/^\d+(?:[.,]\d{1,2})?$/.test(texto)||min<escala.min||min>escala.max))
    return {campo:'min',error:`Escribe un mínimo entre ${escala.min} y ${escala.max}, o déjalo vacío.`};
  return {reemplazo:{examen,destinos,cantidad:d.cantidad==='todas'?'todas':'una',...(texto?{min}:{})}};
}
function validarDecimasEditor(d,filas){
  if(!d||d.programa)return {sinCambios:true};
  const lista=[],usados=new Set(d.otras.map(b=>b.id));
  d.items.forEach(x=>{if(x.original)usados.add(x.original.id);});
  for(let i=0;i<d.items.length;i++){
    const x=d.items[i],pregunta=String(x.pregunta||'').trim(),max=String(x.max||'').trim();
    if(!pregunta&&!max)continue;
    if(!pregunta)return {campo:'pregunta-'+i,error:'Escribe por qué te dan esas décimas.'};
    const fila=x.destino==='final'?null:filas.find(f=>f.nombre.trim()&&claveFilaPauta(f)===x.destino);
    if(x.destino!=='final'&&!fila)return {campo:'destino-'+i,error:'Elige a qué nota se suman las décimas.'};
    if(max&&(!/^\d+$/.test(max)||Number(max)<1||Number(max)>BONUS_MAX))
      return {campo:'max-'+i,error:`El máximo va entre 1 y ${BONUS_MAX} décimas, o déjalo vacío.`};
    // El id guarda lo que la persona ya anotó: cambiar el nombre no lo mueve.
    let id=x.original?.id;
    if(!id){
      const base=idDecimasPrograma(pregunta).slice(0,28)||'decimas';
      id=base;for(let n=2;usados.has(id);n++)id=base+'-'+n;
      usados.add(id);
    }
    lista.push({id,pregunta,fila,max:max?Number(max):null,original:x.original||null});
  }
  if(lista.length+d.otras.length>6)return {campo:'pregunta-'+(d.items.length-1),error:'Puedes tener hasta 6 reglas de décimas.'};
  return {lista,otras:d.otras};
}
function guardarReglasPropiasEditor(r,reemplazo,decimas,idDe){
  if(!reemplazo.sinCambios){
    const x=reemplazo.reemplazo;
    if(x)r.reemplazoPropio={examenId:idDe(x.examen),destinosIds:x.destinos.map(idDe),cantidad:x.cantidad,...('min' in x?{min:x.min}:{})};
    else delete r.reemplazoPropio;
    const reglas=reemplazoPropioDelRamo(r);
    if(reglas)r.reemplazosOptativos=reglas;else delete r.reemplazosOptativos;
  }
  if(!decimas.sinCambios){
    const lista=[...decimas.lista.map(x=>{
      const {max,...resto}=x.original||{ayuda:'',entrada:'decimas'};
      return {...resto,id:x.id,pregunta:x.pregunta,destino:x.fila?idDe(x.fila):'final',...(x.max?{max:x.max}:{})};
    }),...decimas.otras];
    if(lista.length)r.bonusPropio=lista;else delete r.bonusPropio;
    const vigente=bonusDelRamo(r);
    if(vigente)r.bonus=vigente;else delete r.bonus;
  }
}
function invalidoReglaPropia(t){return pautaDraftErrorIndex===null&&pautaDraftErrorTarget===t?' aria-invalid="true" aria-describedby="m-pauta-error"':'';}
function casillaEvalHTML(tipo,atributos,marcada,texto){
  return `<label class="pauta-requisito-eval"><input type="${tipo}"${marcada?' checked':''} ${atributos}><span>${texto}</span></label>`;
}
function detalleReemplazoHTML(){
  const d=pautaReemplazoDraft,otras=pautaDraft.filter(f=>f.nombre.trim()&&claveFilaPauta(f)!==d.examen);
  const cual=(valor,texto)=>casillaEvalHTML('radio',`name="m-ree-cantidad" data-al-cambiar="actualizarReemplazo" data-args="${argsAccion('cantidad',valor)}"`,d.cantidad===valor,texto);
  return `<label class="pauta-requisito-efecto"><span>Examen</span><select id="m-ree-examen" data-al-cambiar="elegirExamenReemplazo" data-args="[&quot;$valor&quot;]"${invalidoReglaPropia('ree-examen')}>${opcionesEvalsHTML(d.examen,null)}</select></label>
    <p>Puede reemplazar:</p>
    <div class="pauta-requisito-evals" id="m-ree-destinos" tabindex="-1" role="group" aria-label="Notas que puede reemplazar"${invalidoReglaPropia('ree-destinos')}>${otras.length?otras.map(f=>{const k=claveFilaPauta(f);
      return casillaEvalHTML('checkbox',`data-al-cambiar="marcarDestinoReemplazo" data-args="${argsAccion(String(k),'$marcado')}"`,d.destinos.includes(k),esc(f.nombre.trim()));}).join(''):'<small>Primero escribe las evaluaciones.</small>'}</div>
    <div class="pauta-requisito-evals" role="radiogroup" aria-label="Cuántas notas reemplaza">${cual('una','Solo una, la que más te sirva')}${cual('todas','Todas las que te suba')}</div>
    <label class="pauta-requisito-nota"><span>Nota mínima en el examen, si la piden</span><input type="text" inputmode="decimal" maxlength="5" id="m-ree-min" value="${esc(d.min)}" data-al-escribir="actualizarReemplazo" data-args="${argsAccion('min','$valor')}"${invalidoReglaPropia('ree-min')}></label>
    <small>Cuenta cuando anotas el examen y solo si te sube el promedio. La nota que tenías queda guardada.</small>`;
}
function reemplazoEditorHTML(abrir=false){
  const d=pautaReemplazoDraft;if(!d)return '';
  return `<details class="editor-reglas pauta-requisitos" data-panel="reemplazo"${abrir?' open data-abrir':''}>
    <summary>Examen que reemplaza una nota</summary>
    <div class="editor-reglas-campos">${d.programa?'<p>El programa ya indica qué nota se reemplaza en este ramo.</p>':
      casillaEvalHTML('checkbox','id="m-ree-activa" data-al-cambiar="activarReemplazo" data-args="[&quot;$marcado&quot;]"',d.activa,'El examen puede reemplazar una nota')
      +`<div id="m-ree-detalle"${d.activa?'':' hidden'}>${d.activa?detalleReemplazoHTML():''}</div>`}
    </div>
  </details>`;
}
function pintarReemplazo(){
  const caja=document.getElementById('m-ree-detalle'),d=pautaReemplazoDraft;
  if(!caja||!d||d.programa)return;
  caja.hidden=!d.activa;caja.innerHTML=d.activa?detalleReemplazoHTML():'';
}
function activarReemplazo(si){
  const d=pautaReemplazoDraft;if(!d||d.programa)return;
  limpiarErrorPauta();d.activa=!!si;
  if(d.activa&&!d.examen){const ex=pautaDraft.find(f=>/examen/i.test(f.nombre));if(ex)d.examen=claveFilaPauta(ex);}
  pintarReemplazo();
}
function elegirExamenReemplazo(clave){
  const d=pautaReemplazoDraft;if(!d)return;
  limpiarErrorPauta();d.examen=clave;d.destinos=d.destinos.filter(k=>k!==clave);pintarReemplazo();
  document.getElementById('m-ree-examen')?.focus();
}
function marcarDestinoReemplazo(clave,si){
  const d=pautaReemplazoDraft;if(!d)return;
  limpiarErrorPauta();d.destinos=d.destinos.filter(k=>k!==clave);if(si)d.destinos.push(clave);
}
function actualizarReemplazo(campo,valor){const d=pautaReemplazoDraft;if(!d)return;limpiarErrorPauta();d[campo]=valor;}

function decimasEditorHTML(abrir=false){
  const d=pautaDecimasDraft;if(!d)return '';
  const items=(d.items||[]).map((x,i)=>`<fieldset class="pauta-requisito">
      <legend>Décimas ${i+1}</legend>
      <label class="pauta-requisito-nombre"><span>Por qué</span><input type="text" id="m-dec-pregunta-${i}" value="${esc(x.pregunta)}" placeholder="Ej: Participación" maxlength="80" data-al-escribir="actualizarDecimas" data-args="${argsAccion(i,'pregunta','$valor')}"${invalidoReglaPropia('dec-pregunta-'+i)}></label>
      <label class="pauta-requisito-efecto"><span>Se suman a</span><select id="m-dec-destino-${i}" data-al-cambiar="actualizarDecimas" data-args="${argsAccion(i,'destino','$valor')}"${invalidoReglaPropia('dec-destino-'+i)}>${opcionesDestinoDecimasHTML(x.destino)}</select></label>
      <label class="pauta-requisito-nota"><span>Máximo de décimas</span><input type="text" inputmode="numeric" maxlength="2" id="m-dec-max-${i}" value="${esc(x.max)}" placeholder="Ej. 5" data-al-escribir="actualizarDecimas" data-args="${argsAccion(i,'max','$valor')}"${invalidoReglaPropia('dec-max-'+i)}></label>
      <button type="button" class="pauta-requisito-quitar" data-accion="quitarDecimas" data-args="${argsAccion(i)}">Quitar décimas</button>
    </fieldset>`).join('');
  return `<details class="editor-reglas pauta-requisitos" data-panel="decimas"${abrir?' open data-abrir':''}>
    <summary>Décimas extra</summary>
    <div class="editor-reglas-campos">${d.programa?'<p>El programa ya indica las décimas de este ramo.</p>':`
      <p>Después anotas en el ramo cuántas ganaste.</p>
      ${d.otras.length?`<p>Se ${d.otras.length===1?'mantiene':'mantienen'}: ${esc(listaY(d.otras.map(b=>b.pregunta)))}.</p>`:''}
      ${items}
      <button type="button" class="pauta-agregar" id="m-dec-agregar" data-accion="agregarDecimas"><span aria-hidden="true">+</span> Agregar décimas</button>`}
    </div>
  </details>`;
}
function opcionesDestinoDecimasHTML(destino){
  const vivo=destino==='final'||pautaDraft.some(f=>f.nombre.trim()&&claveFilaPauta(f)===destino);
  return (vivo?'':'<option value="" selected>Elegir</option>')+`<option value="final"${destino==='final'?' selected':''}>La nota final</option>`
    +pautaDraft.filter(f=>f.nombre.trim()).map(f=>{const k=claveFilaPauta(f);return `<option value="${esc(k)}"${k===destino?' selected':''}>${esc(f.nombre.trim())}</option>`;}).join('');
}
function agregarDecimas(){
  const d=pautaDecimasDraft;if(!d?.items)return;
  d.items.push({original:null,pregunta:'',destino:'final',max:''});renderPautaManualModal();
  setTimeout(()=>document.getElementById('m-dec-pregunta-'+(d.items.length-1))?.focus(),0);
}
function quitarDecimas(i){
  const d=pautaDecimasDraft;if(!d?.items?.[i])return;
  d.items.splice(i,1);limpiarErrorPauta();renderPautaManualModal();
  setTimeout(()=>document.getElementById('m-dec-agregar')?.focus(),0);
}
function actualizarDecimas(i,campo,valor){const x=pautaDecimasDraft?.items?.[i];if(!x)return;limpiarErrorPauta();x[campo]=valor;}
// Cambiar el nombre de una evaluación arriba se ve acá sin perder el foco.
function refrescarReglasPropias(){
  if(pautaReemplazoDraft?.activa&&!document.activeElement?.closest?.('#m-ree-detalle'))pintarReemplazo();
  (pautaDecimasDraft?.items||[]).forEach((x,i)=>{const s=document.getElementById('m-dec-destino-'+i);if(s)s.innerHTML=opcionesDestinoDecimasHTML(x.destino);});
}
