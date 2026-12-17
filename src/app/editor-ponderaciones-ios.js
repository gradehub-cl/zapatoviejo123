// El editor iOS usa el mismo borrador y guardado que la ficha web.
let ponderacionesIOS={quitadas:[],reordenadas:false};
const TIPOS_ATAJOS_PONDERACIONES={
  pruebas:{titulo:'Pruebas iguales',ejemplo:'3 pruebas con el mismo peso',cantidad:3},
  controles:{titulo:'Controles con descarte',ejemplo:'6 controles, se borra el peor',cantidad:6,peso:30},
  examen:{titulo:'Examen',ejemplo:'Un examen que vale 30%',peso:30}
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
function atajoPonderaciones(filas,tipo,cantidad,peso){
  const esPruebas=tipo==='pruebas';
  if(!Object.prototype.hasOwnProperty.call(TIPOS_ATAJOS_PONDERACIONES,tipo))return {error:'Elige un atajo.'};
  if(tipo!=='examen'&&(!Number.isInteger(cantidad)||cantidad<2||cantidad>100))
    return {error:'Escribe una cantidad entre 2 y 100.',campo:'cantidad'};
  if(!esPruebas&&(!Number.isFinite(peso)||peso<=0||peso>100||r2(peso)!==peso))
    return {error:'Escribe un peso mayor que 0 y hasta 100%.',campo:'peso'};

  const nuevas=[];
  if(esPruebas){
    const nombres=new Set(filas.map(f=>normName(f.nombre)));
    for(let n=1;nuevas.length<cantidad;n++){
      const nombre='Prueba '+n;
      if(nombres.has(normName(nombre)))continue;
      nuevas.push({nombre,peso:0,autoPeso:true});
    }
  }else{
    nuevas.push(tipo==='examen'?{nombre:'Examen',peso}
      :{nombre:'Controles',peso,varias:true,cantidad,reglas:{descarte:'1'}});
  }
  const todas=[...filas,...nuevas];
  const automaticas=todas.filter(f=>f.autoPeso);
  const centesimas=10000-centesimasPonderaciones(todas.filter(f=>!f.autoPeso));
  if(centesimas<automaticas.length)
    return {error:'No alcanza el porcentaje disponible. Baja un peso y vuelve a intentar.',campo:esPruebas?'cantidad':'peso'};
  const partes=dividirCentesimasPonderaciones(centesimas,automaticas.length);
  return {nuevas,pesos:automaticas.map((fila,i)=>[fila,partes[i]/100])};
}

function reiniciarPonderacionesIOS(){
  ponderacionesIOS={quitadas:[],reordenadas:false};
  pautaDraft.forEach(claveFilaPauta);
}
function filaPonderacionesIOS(datos={}){
  const fila={id:null,nombre:'',peso:0,tieneNotas:false,varias:false,cantidad:null,...datos};
  claveFilaPauta(fila);
  return fila;
}
function enfocarPonderacionesIOS(id){
  document.getElementById(id)?.focus();
}
function agregarPonderacionesIOS(varias){
  pautaDraft.push(filaPonderacionesIOS(varias?{varias:true,cantidad:2}:{}));
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderacionesIOS('m-pauta-nombre-'+(pautaDraft.length-1));
}
function usarAtajoPonderacionesIOS(event,tipo){
  event.preventDefault();
  const form=event.target.closest?event.target.closest('form'):event.currentTarget;
  const datos=new FormData(form);
  const crudo=String(datos.get('peso')||'').trim();
  const peso=/^\d{1,3}(?:[.,]\d{1,2})?$/.test(crudo)?Number(crudo.replace(',','.')):NaN;
  const base=pautaDraft.filter(f=>f.id||f.nombre.trim()||f.peso||f.varias||Object.values(f.reglas||{}).some(Boolean));
  const resultado=atajoPonderaciones(base,tipo,Number(datos.get('cantidad')),peso);
  if(resultado.error){
    const error=form.querySelector('[role="alert"]');
    error.textContent=resultado.error;
    form.elements.namedItem(resultado.campo)?.focus();
    return;
  }
  resultado.pesos.forEach(([fila,peso])=>{fila.peso=peso;});
  pautaDraft=[...base,...resultado.nuevas.map(filaPonderacionesIOS)];
  document.getElementById('pond-atajos').open=false;
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderacionesIOS('pond-atajos-titulo');
  anunciarPonderacionesIOS(resultado.nuevas.length===1
    ?resultado.nuevas[0].nombre+' agregado'
    :resultado.nuevas.length+' pruebas agregadas');
}
function repartirPonderacionesIOS(){
  const cambios=repartoPonderaciones(pautaDraft);
  if(!cambios.length)return;
  cambios.forEach(([fila,peso])=>{fila.peso=peso;delete fila.autoPeso;});
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderacionesIOS('m-pauta-total');
  anunciarPonderacionesIOS('Porcentaje distribuido. Tus ponderaciones suman 100%.');
}
function anunciarPonderacionesIOS(texto){
  const estado=document.getElementById('pond-estado');
  if(estado)estado.textContent=texto;
}
function pintarTotalPonderacionesIOS(){
  const total=document.getElementById('m-pauta-total');
  if(!total)return;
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
  barra.firstElementChild.style.transform='scaleX('+Math.min(1,Math.max(0,centesimas/10000))+')';
  const boton=total.querySelector('button');
  boton.hidden=diferencia<=0||!pautaDraft.some(f=>f.nombre.trim());
}

function moverPonderacionIOS(desde,hacia){
  if(desde===hacia||!pautaDraft[desde]||!pautaDraft[hacia])return;
  const [fila]=pautaDraft.splice(desde,1);
  pautaDraft.splice(hacia,0,fila);
  ponderacionesIOS.reordenadas=true;
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderacionesIOS('m-pauta-quitar-'+hacia);
  anunciarPonderacionesIOS((fila.nombre||'Evaluación')+' en la posición '+(hacia+1)+' de '+pautaDraft.length+'.');
}
function quitarPonderacionIOS(i){
  const fila=pautaDraft[i];
  if(!fila)return;
  const siguiente=pautaDraft[i+1],anterior=pautaDraft[i-1];
  ponderacionesIOS.quitadas.push({fila,i,siguiente,anterior});
  pautaDraft.splice(i,1);
  if(!pautaDraft.length)document.getElementById('pond-atajos').open=true;
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderacionesIOS('pond-deshacer');
}
function deshacerPonderacionIOS(){
  const quitada=ponderacionesIOS.quitadas.pop();
  if(!quitada)return;
  const siguiente=pautaDraft.indexOf(quitada.siguiente);
  const anterior=pautaDraft.indexOf(quitada.anterior);
  const i=siguiente>=0?siguiente:anterior>=0?anterior+1:Math.min(quitada.i,pautaDraft.length);
  pautaDraft.splice(i,0,quitada.fila);
  limpiarErrorPauta();
  renderPautaManualModal();
  enfocarPonderacionesIOS('m-pauta-quitar-'+i);
  anunciarPonderacionesIOS((quitada.fila.nombre||'Evaluación')+' restaurada.');
}
function quitadasPonderacionesIOS(ramo){
  return ponderacionesIOS.quitadas.filter(({fila})=>fila.id).map(({fila})=>{
    const cat=ramo.categorias.find(c=>c.id===fila.id);
    const gemela=fila.tieneNotas&&pautaDraft.find(f=>f.id&&f.nombre.trim()&&normName(f.nombre)===normName(fila.nombre));
    return {id:fila.id,hacia:gemela?.id||null,notas:gemela?0:(cat?.notas||[]).filter(n=>Number.isFinite(n.valor)).length};
  });
}
function abrirOpcionesPonderacionesIOS(boton,i){
  const fila=pautaDraft[i];
  if(!fila)return;
  abrirMenu(boton,[
    ...(i>0?[{texto:'Subir',accion:()=>moverPonderacionIOS(i,i-1)}]:[]),
    ...(i<pautaDraft.length-1?[{texto:'Bajar',accion:()=>moverPonderacionIOS(i,i+1)}]:[]),
    {texto:fila.varias?'Convertir en evaluación':'Convertir en grupo',accion:()=>{
      actualizarPautaVarias(i,!fila.varias);
      enfocarPonderacionesIOS('m-pauta-quitar-'+i);
    }},
    {texto:'Quitar evaluación',peligro:true,accion:()=>quitarPonderacionIOS(i)}
  ]);
  document.getElementById('menu-flotante')?.classList.add('pond-menu');
}

function gestosPonderacionesIOS(lista){
  let gesto=null;
  const hoja=lista.closest('.modal-sheet');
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
    if(asa&&destino)moverPonderacionIOS(desde,Number(destino.dataset.pondFila));
    if(!asa&&x-e.clientX>=64)quitarPonderacionIOS(desde);
  }
  lista.addEventListener('pointerup',terminar);
  lista.addEventListener('pointercancel',terminar);
  lista.addEventListener('lostpointercapture',e=>{
    if(e.target===gesto?.fila)terminar(e);
  });
}

function casillasPonderacionesIOS(cantidad){
  if(!cantidad)return '';
  const visibles=Math.min(8,cantidad);
  return Array.from({length:visibles},(_,i)=>'<span>'+(i+1)+'</span>').join('')
    +(cantidad>visibles?'<span>+'+(cantidad-visibles)+'</span>':'');
}
function cantidadPonderacionesIOS(i,valor){
  actualizarPautaCantidad(i,valor);
  pintarCasillasPonderacionesIOS(i);
}
function pintarCasillasPonderacionesIOS(i){
  const fila=pautaDraft[i];
  const vista=document.getElementById('pond-casillas-'+i);
  if(vista&&fila)vista.innerHTML=casillasPonderacionesIOS(fila.cantidad);
}
function filaPonderacionesIOSHTML(fila,i,ejemplo,manual){
  const invalido=t=>pautaDraftErrorIndex===i&&pautaDraftErrorTarget===t?' aria-invalid="true" aria-describedby="m-pauta-error"':'';
  const nombre=esc(fila.nombre||'la evaluación');
  const grupo=fila.varias?'<div class="pond-grupo"><label class="pond-cantidad"><span>Casillas</span>'
    +`<input type="text" inputmode="numeric" id="m-pauta-cantidad-${i}" value="${fila.cantidad||''}" placeholder="Ej. 4" maxlength="3" aria-label="Casillas de ${nombre}"${invalido('cantidad')} data-al-escribir="cantidadPonderacionesIOS" data-args="${argsAccion(i,'$valor')}"></label>`
    +`<div class="pond-casillas" id="pond-casillas-${i}" aria-hidden="true">${casillasPonderacionesIOS(fila.cantidad)}</div>`
    +(fila.reglas?.descarte&&Number(fila.reglas.descarte)>0
      ?'<p>'+textoDescartePonderacionesIOS(Number(fila.reglas.descarte),manual)+'</p>':'')+'</div>':'';
  return `<li class="pond-fila${fila.varias?' pond-fila-grupo':''}" data-pond-fila="${i}">
    <div class="pond-quitar-fondo" aria-hidden="true">Quitar</div>
    <div class="pond-fila-contenido">
      <div class="pond-fila-cabeza">
        <input type="text" class="pauta-nombre" id="m-pauta-nombre-${i}" value="${esc(fila.nombre)}" placeholder="${fila.varias?'Ej. Controles':'Ej. '+ejemplo}" maxlength="${NOMBRE_MAX}" list="m-pauta-sugerencias" autocomplete="off" aria-label="${fila.varias?'Nombre del grupo':'Nombre de la evaluación'}"${invalido('nombre')} data-al-escribir="actualizarPautaNombre" data-args-al-escribir="${argsAccion(i,'$valor')}" data-al-enter="pautaTecla" data-args-al-enter="${argsAccion('$evento',i,'nombre')}">
        <label class="pond-peso"><input type="text" inputmode="decimal" id="m-pauta-peso-${i}" value="${fila.peso?String(r2(fila.peso)).replace('.',','):''}" placeholder="0" maxlength="6" aria-label="${fila.varias?'Peso del grupo':'Peso'} de ${nombre} en porcentaje"${invalido('peso')} data-al-escribir="actualizarPautaPeso" data-args-al-escribir="${argsAccion(i,'$valor')}" data-al-enter="pautaTecla" data-args-al-enter="${argsAccion('$evento',i,'peso')}"><span aria-hidden="true">%</span></label>
        <button type="button" class="pauta-mas" id="m-pauta-quitar-${i}" aria-label="Mover u otras opciones de ${nombre}" aria-haspopup="menu" aria-expanded="false" data-accion="abrirOpcionesPonderacionesIOS" data-args="${argsAccion('$this',i)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10M7 12h10M7 16h10" stroke-linecap="round"/></svg></button>
      </div>${grupo}
    </div>
  </li>`;
}
function textoDescartePonderacionesIOS(n,manual){
  if(manual)return n===1?'Puedes borrar 1 nota':`Puedes borrar ${n} notas`;
  return n===1?'Se borra la peor':`Se borran las ${n} peores`;
}
function atajosPonderacionesIOSHTML(manual){
  return Object.entries(TIPOS_ATAJOS_PONDERACIONES).map(([tipo,a])=>`<details class="pond-atajo" name="pond-atajo" data-panel="atajo-${tipo}">
    <summary><span><strong>${a.titulo}</strong><small>${tipo==='controles'&&manual?'6 controles, eliges cuál borrar':a.ejemplo}</small></span></summary>
    <form data-al-enviar="usarAtajoPonderacionesIOS" data-args="${argsAccion('$evento',String(tipo))}">
      <div class="pond-atajo-campos">
        ${a.cantidad?`<label>Cantidad<input name="cantidad" type="text" inputmode="numeric" maxlength="3" value="${a.cantidad}"></label>`:''}
        ${a.peso?`<label>${tipo==='examen'?'Peso del examen':'Peso del grupo'} (%)<input name="peso" type="text" inputmode="decimal" maxlength="6" value="${a.peso}"></label>`:''}
      </div>
      <button type="submit" class="btn-primary">Agregar ${tipo==='examen'?'examen':tipo}</button>
      <p role="alert"></p>
    </form>
  </details>`).join('');
}
function reglasPonderacionesIOSHTML(r,manual){
  const abrirRegla=pautaDraftErrorIndex!==null&&['descarte','min','tope','puntos','exigencia'].includes(pautaDraftErrorTarget);
  const abrirEximicion=pautaDraftErrorTarget.startsWith('exi-');
  const abrirRequisitos=pautaDraftErrorTarget.startsWith('req-');
  const etiquetas=[];
  if(pautaEximicionDraft?.activa||pautaEximicionDraft?.programa)etiquetas.push('Eximición');
  if(pautaRequisitosDraft?.length||(r?.gates||[]).some(g=>g.type==='group_min'))etiquetas.push('Aprobar por partes');
  if(pautaDraft.some(f=>f.reglas?.min||f.reglas?.minimoPrograma))etiquetas.push('Mínimos');
  const filas=pautaDraft.map((fila,i)=>reglasEvaluacionEditorHTML({
    reglas:fila.reglas,varias:fila.varias,manual,ios:true,
    titulo:esc(fila.nombre.trim()||'Evaluación '+(i+1)),panel:'regla-'+claveFilaPauta(fila),
    abierto:abrirRegla&&pautaDraftErrorIndex===i,
    id:k=>'m-pauta-'+k+'-'+i,
    alEscribir:k=>['actualizarReglaPauta',i,k],
    invalido:k=>pautaDraftErrorIndex===i&&pautaDraftErrorTarget===k?' aria-invalid="true" aria-describedby="m-pauta-error"':''
  })).join('');
  const abierto=abrirRegla||abrirEximicion||abrirRequisitos;
  return `<details class="pond-panel pond-reglas" data-panel="reglas"${abierto?' open data-abrir':''}>
    <summary><span><strong>Más reglas</strong><small>${etiquetas.length?etiquetas.join(' · '):'Eximición, mínimos y aprobación por partes'}</small></span></summary>
    <div class="pond-reglas-cuerpo">
      ${eximicionEditorHTML(true,abrirEximicion)}
      ${requisitosGrupoHTML(true,abrirRequisitos)}
      ${filas?`<h3>Por evaluación</h3>${filas}`:''}
    </div>
  </details>`;
}
function renderPonderacionesIOS(alAbrir){
  const cont=document.getElementById('modal-content');
  const hoja=cont.closest('.modal-sheet');
  const scroll=hoja.scrollTop;
  const paneles=new Map(alAbrir?[]:[...cont.querySelectorAll('details[data-panel]')].map(el=>[el.dataset.panel,el.open]));
  const ramo=S.ramos.find(r=>r.id===currentRamoId);
  const manual=gh_descarteManual(ramo,S.tenant);
  const carrera=S.carrera||S.carreraNombre;
  const fuentes=puedeUsarPlantillaPauta()?ramosParaDuplicarPauta(S.ramos,currentRamoId):[];
  const duplicar=fuentes.length?`<label class="pauta-copiar"><span>Copiar de otro ramo</span>
    <select id="m-pauta-origen" data-al-cambiar="duplicarPautaDesdeRamo"><option value="">Elegir</option>${fuentes.map(r=>`<option value="${esc(r.id)}">${esc(r.nombre)}</option>`).join('')}</select></label>`:'';
  const fuentesHTML=canvasProgramaEditorHTML()+canvasPesosEditorHTML()+duplicar;
  const quitadas=ponderacionesIOS.quitadas;
  const ultima=quitadas[quitadas.length-1]?.fila;
  const notasPorBorrar=ultima?.id&&quitadasPonderacionesIOS(ramo).find(q=>q.id===ultima.id)?.notas;
  const atajos=`<details class="pond-panel pond-atajos" id="pond-atajos" data-panel="atajos"${pautaDraft.length?'':' open'}>
    <summary id="pond-atajos-titulo"><strong>Atajos</strong></summary>
    <div class="pond-atajos-cuerpo">${atajosPonderacionesIOSHTML(manual)}</div>
  </details>`;
  const error=pautaDraftError?`<p id="m-pauta-error" role="alert">${esc(pautaDraftError)}</p>`:'<p id="m-pauta-error" role="alert" hidden></p>';
  const evaluaciones=`<section aria-labelledby="pond-evaluaciones">
    <h3 id="pond-evaluaciones">Evaluaciones</h3>
    <ol class="pond-lista" role="list" aria-label="Orden de las evaluaciones">${pautaDraft.map((f,i)=>filaPonderacionesIOSHTML(f,i,ejemploEvaluacion(S.tenant,carrera),manual)).join('')}</ol>
    <div class="pond-agregar">
      <button type="button" aria-label="Agregar evaluación" data-accion="agregarPonderacionesIOS" data-args="[false]"><span aria-hidden="true">+</span> Evaluación</button>
      <button type="button" aria-label="Agregar grupo" data-accion="agregarPonderacionesIOS" data-args="[true]"><span aria-hidden="true">+</span> Grupo</button>
    </div>
  </section>`;
  cont.innerHTML=`<div class="ponderaciones-ios">
    <header class="pond-titulo"><h2 class="modal-title" id="modal-titulo" tabindex="-1">Tus ponderaciones</h2><p>${esc(ramo?.nombre||'')}</p></header>
    <section id="m-pauta-total" class="pond-total" aria-label="Total de ponderaciones" tabindex="-1">
      <div class="pond-total-linea"><div class="pond-total-numeros"><strong data-pond-total></strong><span>de 100%</span></div>
        <p data-pond-faltante aria-live="polite" aria-atomic="true"></p></div>
      <div class="pond-medidor" role="progressbar" aria-label="Peso asignado" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <button type="button" data-accion="repartirPonderacionesIOS" hidden>Repartir lo que falta</button>
    </section>
    <p class="pond-estado" id="pond-estado" role="status" aria-atomic="true"></p>
    ${error}
    ${ultima?`<div class="pond-deshacer"><span>${esc(ultima.nombre.trim()||'Evaluación')} · Quitada${notasPorBorrar?`<small>${notasPorBorrar===1?'Se borrará una nota':'Se borrarán '+notasPorBorrar+' notas'} al guardar</small>`:''}</span><button type="button" id="pond-deshacer" aria-label="Deshacer retiro de ${esc(ultima.nombre.trim()||'la evaluación')}" data-accion="deshacerPonderacionIOS">Deshacer</button></div>`:''}
    <datalist id="m-pauta-sugerencias">${opcionesSugerenciasEvaluacion(S.tenant,carrera)}</datalist>
    ${pautaDraft.length?evaluaciones+atajos:atajos+evaluaciones}
    ${reglasPonderacionesIOSHTML(ramo,manual)}
    ${fuentesHTML?`<details class="pond-panel" data-panel="fuentes"><summary><strong>Importar o copiar</strong></summary><div class="pond-reglas-cuerpo">${fuentesHTML}</div></details>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="cancelarPautaManual">Cancelar</button><button type="button" class="btn-confirm" data-accion="guardarPautaManual">Guardar</button></div>
  </div>`;
  cont.querySelectorAll('details[data-panel]').forEach(el=>{
    if(!el.hasAttribute('data-abrir')&&paneles.has(el.dataset.panel))el.open=paneles.get(el.dataset.panel);
  });
  pintarTotalPonderacionesIOS();
  const lista=cont.querySelector('.pond-lista');
  gestosPonderacionesIOS(lista);
  hoja.scrollTop=alAbrir?0:scroll;
}
