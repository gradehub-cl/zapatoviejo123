// Dibuja el editor de ponderaciones, el mismo en la web, Android y iPhone. El
// borrador, la validación y el guardado están en editor-pauta.js.
let quitadasEditor={quitadas:[],reordenadas:false};
const TIPOS_ATAJOS_PONDERACIONES={
  pruebas:{titulo:'Varias con el mismo peso',cantidad:3,peso:true},
  controles:{titulo:'Controles, tareas o laboratorios',ejemplo:'Un grupo de notas que se promedian',nombre:'Controles',cantidad:6,peso:true},
  examen:{titulo:'Examen',ejemplo:'Con su porcentaje',peso:true}
};
const textoPesoPonderaciones=cent=>String(cent/100).replace('.',',')+'%';

function centesimasPonderaciones(filas){
  return Math.round(filas.reduce((s,f)=>s+(Number(f.peso)||0),0)*100);
}
function dividirCentesimasPonderaciones(total,cantidad){
  if(!cantidad)return [];
  const base=Math.floor(total/cantidad);
  return Array.from({length:cantidad},(_,i)=>base+(i<total%cantidad?1:0));
}
function repartoPonderaciones(filas){
  const nombradas=filas.filter(f=>f.nombre.trim());
  const faltan=10000-centesimasPonderaciones(nombradas);
  if(faltan<=0||!nombradas.length)return [];
  const sinPeso=nombradas.filter(f=>!f.peso);
  const elegidas=sinPeso.length?sinPeso:nombradas;
  const partes=dividirCentesimasPonderaciones(faltan,elegidas.length);
  return elegidas.map((fila,i)=>[fila,Number(((Number(fila.peso)||0)+partes[i]/100).toFixed(12))]);
}
// «Interrogación» en la UC, «Solemne» en la FEN, «Certamen» en la UDD: la
// primera sugerencia de cada universidad, sin su número.
function nombreAtajoPruebas(){
  return sugerenciasEvaluacion(S.tenant,S.carrera||S.carreraNombre)[0].replace(/ \d+$/,'');
}
function atajoPonderaciones(filas,tipo,cantidad,peso,nombreBase='',descarte=0){
  const esPruebas=tipo==='pruebas';
  if(!Object.prototype.hasOwnProperty.call(TIPOS_ATAJOS_PONDERACIONES,tipo))return {error:'Elige un atajo.'};
  if(tipo!=='examen'&&(!Number.isInteger(cantidad)||cantidad<2||cantidad>100))
    return {error:'Escribe una cantidad entre 2 y 100.',campo:'cantidad'};
  if(tipo==='controles'&&(!Number.isInteger(descarte)||descarte<0||descarte>=cantidad))
    return {error:'Deja al menos una nota que cuente.',campo:'descarte'};
  // «Varias con el mismo peso» sin peso se reparten lo que quede del 100%.
  const repartir=esPruebas&&(peso===null||peso===undefined);
  if(!repartir&&(!Number.isFinite(peso)||peso<0||peso>100||r2(peso)!==peso))
    return {error:'Escribe un peso de hasta 100%, o déjalo vacío si no lo sabes.',campo:'peso'};

  const nuevas=[];
  if(esPruebas){
    const nombres=new Set(filas.map(f=>normName(f.nombre)));
    for(let n=1;nuevas.length<cantidad;n++){
      const nombre=(nombreBase||'Prueba')+' '+n;
      if(nombres.has(normName(nombre)))continue;
      nuevas.push(repartir?{nombre,peso:0,autoPeso:true}:{nombre,peso});
    }
  }else{
    nuevas.push(tipo==='examen'?{nombre:'Examen',peso}
      :{nombre:nombreBase||'Controles',peso,varias:true,cantidad,reglas:{descarte:descarte?String(descarte):''}});
  }
  const todas=[...filas,...nuevas];
  const automaticas=todas.filter(f=>f.autoPeso);
  const centesimas=10000-centesimasPonderaciones(todas.filter(f=>!f.autoPeso));
  if(centesimas<automaticas.length)
    return {error:'No alcanza el porcentaje disponible. Baja un peso e intenta de nuevo.',campo:repartir?'cantidad':'peso'};
  const partes=dividirCentesimasPonderaciones(centesimas,automaticas.length);
  return {nuevas,pesos:automaticas.map((fila,i)=>[fila,partes[i]/100])};
}

function reiniciarPonderaciones(){
  quitadasEditor={quitadas:[],reordenadas:false};
  pautaDraft.forEach(claveFilaPauta);
}
function filaPonderaciones(datos={}){
  const fila={id:null,nombre:'',peso:0,tieneNotas:false,varias:false,cantidad:null,...datos};
  claveFilaPauta(fila);
  return fila;
}
function enfocarPonderaciones(id){
  document.getElementById(id)?.focus();
}
function agregarPonderaciones(varias){
  pautaDraft.push(filaPonderaciones(varias?{varias:true,cantidad:2}:{}));
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderaciones('m-pauta-nombre-'+(pautaDraft.length-1));
}
function usarAtajoPonderaciones(event,tipo){
  event.preventDefault();
  const form=event.target.closest?event.target.closest('form'):event.currentTarget;
  const datos=new FormData(form);
  const crudo=String(datos.get('peso')||'').trim();
  // Vacío = todavía no lo sabe: queda en 0 y el total muestra lo que falta.
  const peso=!crudo?(tipo==='pruebas'?null:0):/^\d{1,3}(?:[.,]\d{1,2})?$/.test(crudo)?Number(crudo.replace(',','.')):NaN;
  const base=pautaDraft.filter(f=>f.id||f.nombre.trim()||f.peso||f.varias||Object.values(f.reglas||{}).some(Boolean));
  const resultado=atajoPonderaciones(base,tipo,Number(datos.get('cantidad')),peso,
    String(datos.get('nombre')||'').trim(),Number(datos.get('descarte')||0));
  if(resultado.error){
    // El aviso queda asociado a su campo y se borra al escribir (#1376).
    const errorId=idAtajoPonderaciones(tipo,'error');
    form.querySelectorAll('input').forEach(c=>c.removeAttribute('aria-invalid'));
    if(resultado.campo&&form.elements.namedItem(resultado.campo)){
      mostrarErrorCampo(idAtajoPonderaciones(tipo,resultado.campo),errorId,resultado.error);
    }else{
      const error=form.querySelector('[role="alert"]');
      error.textContent=resultado.error;error.hidden=false;
    }
    return;
  }
  resultado.pesos.forEach(([fila,peso])=>{fila.peso=peso;});
  pautaDraft=[...base,...resultado.nuevas.map(filaPonderaciones)];
  // Mientras falte porcentaje, los atajos siguen a la vista: después de las
  // pruebas casi siempre viene el examen.
  const falta=centesimasPonderaciones(pautaDraft.filter(f=>f.nombre.trim()))<10000;
  document.getElementById('pond-atajos').open=falta;
  form.closest('details').open=false;
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderaciones(falta?'pond-atajos-titulo':'m-pauta-total');
  anunciarPonderaciones(resultado.nuevas.length===1
    ?resultado.nuevas[0].nombre+' agregado'
    :resultado.nuevas.length+' evaluaciones agregadas');
}
// Abrir un atajo deja escribiendo en su primer dato (dentro del toque, o el
// iPhone no muestra el teclado). Enter pasa por los datos y en el último agrega.
function prepararAtajoPonderaciones(atajo){
  const campos=[...atajo.querySelectorAll('input')];
  campos.forEach((c,i)=>{c.enterKeyHint=i<campos.length-1?'next':'done';});
  atajo.querySelector('summary').addEventListener('click',e=>{
    if(atajo.open)return;
    e.preventDefault();
    atajo.open=true;
    campos.find(c=>c.name!=='nombre')?.focus();
  });
  atajo.addEventListener('keydown',e=>{
    const i=campos.indexOf(e.target);
    if(e.key!=='Enter'||e.isComposing||i<0||i===campos.length-1)return;
    e.preventDefault();
    campos[i+1].focus();
  });
}
// Las que se reparten lo que queda siguen haciéndolo mientras la persona
// escribe el peso de las otras; en cuanto edita una de ellas, quedan fijas.
function reajustarAutoPesos(){
  const auto=pautaDraft.filter(f=>f.autoPeso);
  const resto=10000-centesimasPonderaciones(pautaDraft.filter(f=>!f.autoPeso));
  if(!auto.length||resto<auto.length)return;
  const partes=dividirCentesimasPonderaciones(resto,auto.length);
  auto.forEach((fila,k)=>{
    fila.peso=partes[k]/100;
    const input=document.getElementById('m-pauta-peso-'+pautaDraft.indexOf(fila));
    if(input)input.value=pesoTexto(fila.peso);
  });
}
function repartirPonderaciones(){
  const cambios=repartoPonderaciones(pautaDraft);
  if(!cambios.length)return;
  cambios.forEach(([fila,peso])=>{fila.peso=peso;delete fila.autoPeso;});
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderaciones('m-pauta-total');
  anunciarPonderaciones('Porcentaje distribuido. Tus ponderaciones suman 100%.');
}
function anunciarPonderaciones(texto){
  const estado=document.getElementById('pond-estado');
  if(estado)estado.textContent=texto;
}
function pintarTotalPonderaciones(){
  const total=document.getElementById('m-pauta-total');
  if(!total||!total.querySelector('[data-pond-total]'))return;
  const centesimas=centesimasPonderaciones(pautaDraft.filter(f=>f.nombre.trim()));
  const diferencia=10000-centesimas;
  const valor=textoPesoPonderaciones(centesimas);
  total.dataset.estado=diferencia===0?'listo':diferencia<0?'exceso':'falta';
  total.querySelector('[data-pond-total]').textContent=valor;
  const estado=total.querySelector('[data-pond-faltante]');
  const mensaje=diferencia>0?'Falta '+textoPesoPonderaciones(diferencia)
    :diferencia<0?'Te pasas por '+textoPesoPonderaciones(-diferencia):'Suma completa';
  if(estado.textContent!==mensaje)estado.textContent=mensaje;
  const barra=total.querySelector('[role="progressbar"]');
  barra.setAttribute('aria-valuenow',Math.min(100,Math.max(0,centesimas/100)));
  barra.setAttribute('aria-valuetext',valor+' de 100%. '+mensaje);
  total.querySelector('.pond-medidor i').style.transform='scaleX('+Math.min(1,Math.max(0,centesimas/10000))+')';
  const boton=total.querySelector('button');
  boton.hidden=diferencia<=0||!pautaDraft.some(f=>f.nombre.trim());
}

function moverPonderacion(desde,hacia){
  if(desde===hacia||!pautaDraft[desde]||!pautaDraft[hacia])return;
  const [fila]=pautaDraft.splice(desde,1);
  pautaDraft.splice(hacia,0,fila);
  quitadasEditor.reordenadas=true;
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderaciones('m-pauta-quitar-'+hacia);
  anunciarPonderaciones((fila.nombre||'Evaluación')+' en la posición '+(hacia+1)+' de '+pautaDraft.length+'.');
}
function quitarPonderacion(i){
  const fila=pautaDraft[i];
  if(!fila)return;
  const siguiente=pautaDraft[i+1],anterior=pautaDraft[i-1];
  quitadasEditor.quitadas.push({fila,i,siguiente,anterior});
  pautaDraft.splice(i,1);
  reajustarAutoPesos();
  if(!pautaDraft.length)document.getElementById('pond-atajos').open=true;
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderaciones('pond-deshacer');
}
function deshacerPonderacion(){
  const quitada=quitadasEditor.quitadas.pop();
  if(!quitada)return;
  const siguiente=pautaDraft.indexOf(quitada.siguiente);
  const anterior=pautaDraft.indexOf(quitada.anterior);
  const i=siguiente>=0?siguiente:anterior>=0?anterior+1:Math.min(quitada.i,pautaDraft.length);
  pautaDraft.splice(i,0,quitada.fila);
  reajustarAutoPesos();
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderaciones('m-pauta-quitar-'+i);
  anunciarPonderaciones((quitada.fila.nombre||'Evaluación')+' restaurada.');
}
function quitadasPonderaciones(ramo){
  return quitadasEditor.quitadas.filter(({fila})=>fila.id).map(({fila})=>{
    const cat=ramo?.categorias.find(c=>c.id===fila.id);
    const gemela=fila.tieneNotas&&pautaDraft.find(f=>f.id&&f.nombre.trim()&&normName(f.nombre)===normName(fila.nombre));
    return {id:fila.id,hacia:gemela?.id||null,notas:gemela?0:(cat?.notas||[]).filter(n=>Number.isFinite(n.valor)).length};
  });
}
function abrirOpcionesPonderaciones(boton,i){
  const fila=pautaDraft[i];
  if(!fila)return;
  abrirMenu(boton,[
    ...(i>0?[{texto:'Subir',accion:()=>moverPonderacion(i,i-1)}]:[]),
    ...(i<pautaDraft.length-1?[{texto:'Bajar',accion:()=>moverPonderacion(i,i+1)}]:[]),
    {texto:fila.varias?'Es una sola nota':'Son varias notas',accion:()=>{
      actualizarPautaVarias(i,!fila.varias);
      enfocarPonderaciones('m-pauta-quitar-'+i);
    }},
    {texto:'Quitar evaluación',peligro:true,accion:()=>quitarPonderacion(i)}
  ]);
  document.getElementById('menu-flotante')?.classList.add('pond-menu');
}

function gestosPonderaciones(lista){
  let gesto=null;
  const hoja=document.querySelector('#modal .modal-sheet');
  lista.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    const fila=e.target.closest('[data-pond-fila]');
    const asa=e.target.closest('.pauta-mas');
    const editando=e.target===document.activeElement&&e.target.matches('input');
    if(!fila||(!asa&&(e.pointerType==='mouse'||e.target.closest('button')||editando)))return;
    gesto={id:e.pointerId,fila,asa,x:e.clientX,y:e.clientY,activo:false,destino:null};
  });
  lista.addEventListener('pointermove',e=>{
    if(gesto?.id!==e.pointerId)return;
    const {asa,fila}=gesto,dx=e.clientX-gesto.x,dy=e.clientY-gesto.y;
    if(!gesto.activo){
      if(asa?Math.abs(dy)<9:dx>-12||Math.abs(dx)<=Math.abs(dy)*1.3)return;
      gesto.activo=true;
      fila.setPointerCapture(e.pointerId);
      fila.dataset.gesto=asa?'mover':'quitar';
    }
    if(!asa){
      fila.style.setProperty('--pond-desliza',Math.max(-96,Math.min(0,dx))+'px');
      return;
    }
    const marco=hoja.getBoundingClientRect();
    if(e.clientY>marco.bottom-56)hoja.scrollTop+=12;
    if(e.clientY<marco.top+88)hoja.scrollTop-=12;
    const destino=[...lista.querySelectorAll('[data-pond-fila]')].find(el=>e.clientY<el.getBoundingClientRect().bottom)
      ||lista.lastElementChild;
    if(gesto.destino===destino)return;
    gesto.destino?.removeAttribute('data-destino');
    gesto.destino=destino;
    if(destino!==fila)destino.setAttribute('data-destino','');
  });
  function terminar(e){
    if(gesto?.id!==e.pointerId)return;
    const {fila,asa,activo,destino,x}=gesto;
    gesto=null;
    delete fila.dataset.gesto;
    fila.style.removeProperty('--pond-desliza');
    destino?.removeAttribute('data-destino');
    if(!activo||e.type!=='pointerup')return;
    const desde=Number(fila.dataset.pondFila);
    if(asa&&destino)moverPonderacion(desde,Number(destino.dataset.pondFila));
    if(!asa&&x-e.clientX>=64)quitarPonderacion(desde);
  }
  lista.addEventListener('pointerup',terminar);
  lista.addEventListener('pointercancel',terminar);
  lista.addEventListener('lostpointercapture',e=>{
    if(e.target===gesto?.fila)terminar(e);
  });
}

function filaPonderacionesHTML(fila,i,ejemplo,manual){
  const invalido=t=>pautaDraftErrorIndex===i&&pautaDraftErrorTarget===t?' aria-invalid="true" aria-describedby="m-pauta-error"':'';
  const nombre=esc(fila.nombre||'la evaluación');
  const reglas=fila.reglas||{};
  const descarte=reglas.descartePrograma?'<p>El programa ya indica cuáles se borran.</p>'
    :`<label class="pond-cantidad"><span>${manual?'Cuántas puedes borrar':'Cuántas de las peores se borran'}</span>`
      +`<input type="text" inputmode="numeric" id="m-pauta-descarte-${i}" value="${esc(reglas.descarte||'')}" placeholder="0" maxlength="2" aria-label="${manual?'Notas que puedes borrar':'Peores notas que se borran'} en ${nombre}"${invalido('descarte')} data-al-escribir="actualizarReglaPauta" data-args="${argsAccion(i,'descarte','$valor')}"></label>`;
  const grupo=fila.varias||reglas.descarte?`<div class="pond-grupo">${fila.varias?'<label class="pond-cantidad"><span>Cuántas notas son</span>'
    +`<input type="text" inputmode="numeric" id="m-pauta-cantidad-${i}" value="${fila.cantidad||''}" placeholder="Ej. 4" maxlength="3" aria-label="Cuántas notas son en ${nombre}"${invalido('cantidad')} data-al-escribir="actualizarPautaCantidad" data-args="${argsAccion(i,'$valor')}"></label>`:''}${descarte}</div>`:'';
  return `<li class="pond-fila${fila.varias?' pond-fila-grupo':''}" data-pond-fila="${i}">
    <div class="pond-quitar-fondo" aria-hidden="true">Quitar</div>
    <div class="pond-fila-contenido">
      <div class="pond-fila-cabeza">
        <input type="text" class="pauta-nombre" enterkeyhint="next" id="m-pauta-nombre-${i}" value="${esc(fila.nombre)}" placeholder="${fila.varias?'Ej. Controles':'Ej. '+ejemplo}" maxlength="${NOMBRE_MAX}"${listaSugerencias('m-pauta-sugerencias')} autocomplete="off" aria-label="${fila.varias?'Nombre del grupo':'Nombre de la evaluación'}"${invalido('nombre')} data-al-escribir="actualizarPautaNombre" data-args-al-escribir="${argsAccion(i,'$valor')}" data-al-enter="pautaTecla" data-args-al-enter="${argsAccion('$evento',i,'nombre')}">
        <label class="pond-peso"><input type="text" enterkeyhint="next" inputmode="decimal" id="m-pauta-peso-${i}" value="${fila.peso?String(r2(fila.peso)).replace('.',','):''}" placeholder="0" maxlength="6" aria-label="${fila.varias?'Peso del grupo':'Peso'} de ${nombre} en porcentaje"${invalido('peso')} data-al-escribir="actualizarPautaPeso" data-args-al-escribir="${argsAccion(i,'$valor')}" data-al-enter="pautaTecla" data-args-al-enter="${argsAccion('$evento',i,'peso')}"><span aria-hidden="true">%</span></label>
        <button type="button" class="pauta-mas" id="m-pauta-quitar-${i}" aria-label="Mover u otras opciones de ${nombre}" aria-haspopup="menu" aria-expanded="false" data-accion="abrirOpcionesPonderaciones" data-args="${argsAccion('$this',i)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10M7 12h10M7 16h10" stroke-linecap="round"/></svg></button>
      </div>
      <p class="pond-resumen" id="pond-resumen-${i}">${resumenReglasFila(fila)}</p>${grupo}
    </div>
  </li>`;
}
// Lo que está escrito en «Más reglas» se ve también en la fila.
function resumenReglasFila(fila){
  const r=fila.reglas||{},texto=v=>esc(String(v||'').trim());
  return [texto(r.min)&&'Mínimo '+texto(r.min),
    texto(r.puntos)&&texto(r.puntos)+' puntos'+(texto(r.exigencia)?' al '+texto(r.exigencia)+'%':'')].filter(Boolean).join(' · ');
}
function pintarResumenReglas(i){
  const el=document.getElementById('pond-resumen-'+i);
  if(el)el.innerHTML=resumenReglasFila(pautaDraft[i]);
}
const idAtajoPonderaciones=(tipo,campo)=>'pond-atajo-'+tipo+'-'+campo;
function atajosPonderacionesHTML(manual){
  const base=nombreAtajoPruebas();
  return Object.entries(TIPOS_ATAJOS_PONDERACIONES).map(([tipo,a])=>{
    // Cada dato apunta al aviso de su atajo y lo borra al corregirlo.
    const campo=nombre=>{
      const id=idAtajoPonderaciones(tipo,nombre),error=idAtajoPonderaciones(tipo,'error');
      return `name="${nombre}" id="${id}" aria-describedby="${error}" data-al-escribir="limpiarErrorCampo" data-args-al-escribir="${argsAccion(id,error)}"`;
    };
    return `<details class="pond-atajo" name="pond-atajo" data-panel="atajo-${tipo}">
    <summary><span><strong>${a.titulo}</strong><small>${tipo==='pruebas'?`${esc(base)} 1, 2 y 3`:a.ejemplo}</small></span></summary>
    <form data-al-enviar="usarAtajoPonderaciones" data-args="${argsAccion('$evento',String(tipo))}">
      <div class="pond-atajo-campos">
        ${tipo==='examen'?'':`<label class="pond-atajo-nombre">Nombre<input ${campo('nombre')} type="text" maxlength="${NOMBRE_MAX-4}" autocomplete="off" value="${esc(a.nombre||base)}"></label>`}
        ${a.cantidad?`<label>Cantidad<input ${campo('cantidad')} type="text" inputmode="numeric" maxlength="3" value="${a.cantidad}"></label>`:''}
        ${a.peso?`<label>${{pruebas:'Peso de cada una',controles:'Peso del grupo',examen:'Peso del examen'}[tipo]} (%)<input ${campo('peso')} type="text" inputmode="decimal" maxlength="6" placeholder="0"></label>`:''}
        ${tipo==='controles'?`<label>${manual?'Puedes borrar':'Se borran'}<input ${campo('descarte')} type="text" inputmode="numeric" maxlength="2" value="1"></label>`:''}
      </div>
      ${tipo==='pruebas'?'<small>Sin peso, se reparten lo que quede del 100%.</small>':''}
      <button type="submit" class="btn-primary">Agregar</button>
      <p id="${idAtajoPonderaciones(tipo,'error')}" role="alert"></p>
    </form>
  </details>`;}).join('');
}
function reglasPonderacionesHTML(r,manual){
  const abrirRegla=pautaDraftErrorIndex!==null&&['min','tope','puntos','exigencia'].includes(pautaDraftErrorTarget);
  const abrirEximicion=pautaDraftErrorTarget.startsWith('exi-');
  const abrirRequisitos=pautaDraftErrorTarget.startsWith('req-');
  const abrirReemplazo=pautaDraftErrorTarget.startsWith('ree-');
  const abrirDecimas=pautaDraftErrorTarget.startsWith('dec-');
  const etiquetas=[];
  if(pautaEximicionDraft?.activa||pautaEximicionDraft?.programa)etiquetas.push('Eximición');
  if(pautaRequisitosDraft?.length||(r?.gates||[]).some(g=>g.type==='group_min'))etiquetas.push('Aprobar por partes');
  if(pautaReemplazoDraft?.activa||pautaReemplazoDraft?.programa)etiquetas.push('Reemplazo');
  if(pautaDecimasDraft?.items?.length||pautaDecimasDraft?.otras?.length||pautaDecimasDraft?.programa)etiquetas.push('Décimas');
  if(pautaDraft.some(f=>f.reglas?.min||f.reglas?.minimoPrograma))etiquetas.push('Mínimos');
  const filas=pautaDraft.map((fila,i)=>reglasEvaluacionEditorHTML({
    reglas:fila.reglas,varias:fila.varias,manual,conDescarte:false,exigencia:exigenciaRamo(r),
    titulo:esc(fila.nombre.trim()||'Evaluación '+(i+1)),panel:'regla-'+claveFilaPauta(fila),
    abierto:abrirRegla&&pautaDraftErrorIndex===i,
    id:k=>'m-pauta-'+k+'-'+i,
    alEscribir:k=>['actualizarReglaPauta',i,k],
    invalido:k=>pautaDraftErrorIndex===i&&pautaDraftErrorTarget===k?' aria-invalid="true" aria-describedby="m-pauta-error"':''
  })).join('');
  const abierto=abrirRegla||abrirEximicion||abrirRequisitos||abrirReemplazo||abrirDecimas;
  return `<details class="pond-panel pond-reglas" data-panel="reglas"${abierto?' open data-abrir':''}>
    <summary><span><strong>Más reglas</strong><small>${etiquetas.length?etiquetas.join(' · '):'Eximición, reemplazos, décimas, mínimos y puntajes'}</small></span></summary>
    <div class="pond-reglas-cuerpo">
      ${eximicionEditorHTML(abrirEximicion)}
      ${reemplazoEditorHTML(abrirReemplazo)}
      ${requisitosGrupoHTML(abrirRequisitos)}
      ${decimasEditorHTML(abrirDecimas)}
      ${filas?`<h3>Nota mínima o puntaje de cada una</h3>${filas}`:''}
    </div>
  </details>`;
}
function renderPautaManualModal(alAbrir=false){
  const cont=document.getElementById('modal-content');
  const hoja=document.querySelector('#modal .modal-sheet');
  const scroll=hoja?.scrollTop||0;
  const paneles=new Map(alAbrir?[]:[...cont.querySelectorAll('details[data-panel]')].map(el=>[el.dataset.panel,el.open]));
  const ramo=S.ramos.find(r=>r.id===currentRamoId);
  const manual=gh_descarteManual(ramo,S.tenant);
  const carrera=S.carrera||S.carreraNombre;
  const fuentes=puedeUsarPlantillaPauta()?ramosParaDuplicarPauta(S.ramos,currentRamoId):[];
  const duplicar=fuentes.length?`<label class="pauta-copiar"><span>Copiar de otro ramo</span>
    <select id="m-pauta-origen" data-al-cambiar="duplicarPautaDesdeRamo"><option value="">Elegir</option>${fuentes.map(r=>`<option value="${esc(r.id)}">${esc(r.nombre)}</option>`).join('')}</select></label>`:'';
  const fuentesHTML=canvasProgramaEditorHTML()+canvasPesosEditorHTML()+duplicar;
  const quitadas=quitadasEditor.quitadas;
  const ultima=quitadas[quitadas.length-1]?.fila;
  const notasPorBorrar=ultima?.id&&quitadasPonderaciones(ramo).find(q=>q.id===ultima.id)?.notas;
  const atajos=`<details class="pond-panel pond-atajos" id="pond-atajos" data-panel="atajos"${pautaDraft.length?'':' open'}>
    <summary id="pond-atajos-titulo"><strong>Atajos</strong></summary>
    <div class="pond-atajos-cuerpo">${atajosPonderacionesHTML(manual)}</div>
  </details>`;
  const error=pautaDraftError?`<p id="m-pauta-error" role="alert">${esc(pautaDraftError)}</p>`:'<p id="m-pauta-error" role="alert" hidden></p>';
  const evaluaciones=`<section aria-labelledby="pond-evaluaciones">
    <h3 id="pond-evaluaciones">Evaluaciones</h3>
    <ol class="pond-lista" role="list" aria-label="Orden de las evaluaciones">${pautaDraft.map((f,i)=>filaPonderacionesHTML(f,i,ejemploEvaluacion(S.tenant,carrera),manual)).join('')}</ol>
    <div class="pond-agregar">
      <button type="button" aria-label="Agregar evaluación" data-accion="agregarPonderaciones" data-args="[false]"><span aria-hidden="true">+</span> Evaluación</button>
      <button type="button" aria-label="Agregar grupo" data-accion="agregarPonderaciones" data-args="[true]"><span aria-hidden="true">+</span> Grupo de notas</button>
    </div>
  </section>`;
  cont.innerHTML=`<div class="ponderaciones-editor">
    <header class="pond-titulo"><h2 class="modal-title" id="modal-titulo" tabindex="-1">Tus ponderaciones</h2><p>${esc(ramo?.nombre||'')}</p></header>
    <section id="m-pauta-total" class="pond-total" aria-label="Total de ponderaciones" tabindex="-1">
      <div class="pond-total-linea"><div class="pond-total-numeros"><strong data-pond-total></strong><span>de 100%</span></div>
        <p data-pond-faltante aria-live="polite" aria-atomic="true"></p></div>
      <div class="pond-medidor" role="progressbar" aria-label="Peso asignado" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <button type="button" data-accion="repartirPonderaciones" hidden>Repartir lo que falta</button>
    </section>
    <p class="pond-estado" id="pond-estado" role="status" aria-atomic="true"></p>
    ${error}
    ${ultima?`<div class="pond-deshacer"><span>${esc(ultima.nombre.trim()||'Evaluación')} · Quitada${notasPorBorrar?`<small>${notasPorBorrar===1?'Se borrará una nota':'Se borrarán '+notasPorBorrar+' notas'} al guardar</small>`:''}</span><button type="button" id="pond-deshacer" aria-label="Deshacer retiro de ${esc(ultima.nombre.trim()||'la evaluación')}" data-accion="deshacerPonderacion">Deshacer</button></div>`:''}
    <datalist id="m-pauta-sugerencias">${opcionesSugerenciasEvaluacion(S.tenant,carrera)}</datalist>
    ${pautaDraft.length?evaluaciones+atajos:atajos+evaluaciones}
    ${reglasPonderacionesHTML(ramo,manual)}
    ${fuentesHTML?`<details class="pond-panel" data-panel="fuentes"><summary><strong>Importar o copiar</strong></summary><div class="pond-reglas-cuerpo">${fuentesHTML}</div></details>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="cancelarPautaManual">Cancelar</button><button type="button" class="btn-confirm" data-accion="guardarPautaManual">Guardar</button></div>
  </div>`;
  cont.querySelectorAll('details[data-panel]').forEach(el=>{
    if(!el.hasAttribute('data-abrir')&&paneles.has(el.dataset.panel))el.open=paneles.get(el.dataset.panel);
  });
  cont.querySelectorAll('.pond-atajo').forEach(prepararAtajoPonderaciones);
  pintarTotalPonderaciones();
  const lista=cont.querySelector('.pond-lista');
  if(lista)gestosPonderaciones(lista);
  if(hoja)hoja.scrollTop=alAbrir?0:scroll;
}
