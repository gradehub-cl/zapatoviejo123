
// ─── NOTAS SIN PORCENTAJE (2026-12-23, decisión de Lucas: el rango) ──────────
// La nota llega antes que el programa. Se guarda en `r.notasSueltas`, un campo
// opcional del ramo, y no como una evaluación de 0 %: con `categorias` no vacío
// se apagan el programa automático, el consenso y las sugerencias.
// Reglas que no cambian:
//   · Nunca entra al promedio hasta que la persona dice dónde va.
//   · Con una sin ubicar no se dice cuánto necesitas (notasPorUbicar, motor):
//     podría ser menos de lo que de verdad hace falta.
//   · Ubicarla no pisa una nota que ya está y se puede deshacer.
// Una versión anterior de la app no la muestra, pero la conserva: normalize()
// y la fusión copian los campos del ramo que no conocen.
function sueltasDelRamo(r){return (Array.isArray(r&&r.notasSueltas)?r.notasSueltas:[]).filter(n=>n&&Number.isFinite(n.valor));}
// Saneo al cargar. Solo se llama si el ramo ya trae el campo: las cuentas que
// nunca lo usaron quedan iguales. Una lista vacía se conserva, porque así la
// fusión distingue «ubiqué todas» de «esta copia no conoce el campo».
function copiarNotasSueltas(v,tenant){
  const conocidos=new Set(['id','nombre','valor','editadaEn','calificacionConceptual','noCuenta']);
  return comoLista(v).filter(n=>n&&typeof n==='object'&&!Array.isArray(n)).map(n=>{
    const editada=fechaEdicionNotaValida(n.editadaEn),concepto=calificacionConceptualGuardada(n,tenant);
    return {...camposNuevos(n,conocidos),id:idSeguro(n.id),
      nombre:typeof n.nombre==='string'&&n.nombre.trim()?n.nombre.trim().slice(0,NOMBRE_MAX):'Nota',
      valor:Number.isFinite(n.valor)?n.valor:null,
      ...(editada?{editadaEn:editada}:{}),...(concepto?{calificacionConceptual:concepto}:{}),
      ...(n.noCuenta===true?{noCuenta:true}:{})};
  });
}
// Dos teléfonos con la misma nota: si uno la ubicó y el otro la corrigió, la
// fusión deja las dos copias; si cada uno la ubicó en un lugar distinto, queda
// dos veces en el promedio. Se deja una sola: la ubicada (la última, si hay
// dos), con el valor que se escribió más tarde.
function juntarNotasSueltas(r){
  if(!r||!Array.isArray(r.categorias))return r;
  const veces=new Map(),tiempo=x=>Date.parse(fechaEdicionNotaValida(x)||'')||0;
  // La app 1.0.1 bota `ubicadaEn` al guardar: ahí la reconoce su id.
  const idsSueltas=new Set(comoLista(r.notasSueltas).map(n=>n&&n.id));
  r.categorias.forEach(cat=>comoLista(cat&&cat.notas).forEach(nota=>{
    if(!nota||!fechaEdicionNotaValida(nota.ubicadaEn)&&!idsSueltas.has(nota.id))return;
    const clave=nota.sueltaId||nota.id;
    veces.set(clave,[...(veces.get(clave)||[]),{cat,nota}]);
  }));
  const conValorDe=(nota,otra)=>{
    if(!Number.isFinite(otra.valor)||tiempo(otra.editadaEn)<=tiempo(nota.editadaEn))return;
    nota.valor=otra.valor;nota.editadaEn=otra.editadaEn;delete nota.puntos;
    if(otra.calificacionConceptual)nota.calificacionConceptual=otra.calificacionConceptual;else delete nota.calificacionConceptual;
  };
  veces.forEach(copias=>{
    if(!copias[1])return;
    copias.sort((a,b)=>tiempo(b.nota.ubicadaEn)-tiempo(a.nota.ubicadaEn));
    copias.slice(1).forEach(({cat,nota})=>{conValorDe(copias[0].nota,nota);sacarNotaUbicada(cat,nota);});
  });
  if(Array.isArray(r.notasSueltas)&&veces.size)r.notasSueltas=r.notasSueltas.filter(s=>{
    const ubicada=s&&veces.get(s.id);if(!ubicada)return true;
    conValorDe(ubicada[0].nota,s);return false;
  });
  return r;
}
// Sin conexión, dos teléfonos pueden poner notas DISTINTAS en el mismo lugar.
// Ahí cabe una: la fusión las trataba como la misma evaluación y la otra se
// perdía sin aviso. Antes de fusionar, la que no queda vuelve a «Sin
// porcentaje» de su copia, para ubicarla de nuevo. Se queda la escrita directo
// en ese lugar o, entre dos ubicadas, la última.
function devolverSueltasEnChoque(base,local,nube){
  const conId=v=>comoLista(v).filter(x=>x&&typeof x==='object'&&typeof x.id==='string');
  const ramosDe=d=>new Map([...conId(d&&d.ramos),...conId(d&&d.historial).flatMap(h=>conId(h.ramos))].map(r=>[r.id,r]));
  const L=ramosDe(local);
  if(![...L.values()].some(r=>Array.isArray(r.notasSueltas)))return {local,nube};
  const N=ramosDe(nube),B=ramosDe(base),fuera={local:[],nube:[]},tiempo=x=>Date.parse(fechaEdicionNotaValida(x)||'')||0;
  L.forEach((rl,rid)=>{
    const rn=N.get(rid),rb=B.get(rid);if(!rn)return;
    const enBase=new Set([rb,rl,rn].flatMap(r=>conId(r&&r.notasSueltas).map(n=>n.id)));
    // La app 1.0.1 bota `sueltaId`: ahí la reconoce su id.
    const clave=n=>n.sueltaId||(enBase.has(n.id)?n.id:null);
    conId(rl.categorias).forEach(cl=>{
      const cn=conId(rn.categorias).find(c=>c.id===cl.id),cb=conId(rb&&rb.categorias).find(c=>c.id===cl.id);
      const casillas=[cl,cn].some(c=>c&&c.slots>1);
      if(!cn||!casillas&&!(cl.directNota===true&&cn.directNota===true))return;
      const cambio=n=>{const b=conId(cb&&cb.notas).find(x=>x.id===n.id);return !b||b.valor!==n.valor||clave(b)!==clave(n);};
      conId(cl.notas).forEach(x=>{
        const y=conId(cn.notas).find(n=>Number.isFinite(n.valor)&&(!casillas||n.slot===x.slot));
        if(!y||!Number.isFinite(x.valor)||casillas&&!Number.isInteger(x.slot)||!cambio(x)||!cambio(y))return;
        const kx=clave(x),ky=clave(y);
        if(kx===ky||(!kx||!ky)&&x.valor===y.valor)return;
        const saleLocal=!ky?true:!kx?false:(tiempo(x.ubicadaEn)-tiempo(y.ubicadaEn)||(kx>ky?1:-1))<0;
        const original=conId(rb&&rb.notasSueltas).find(n=>n.id===(saleLocal?kx:ky));
        fuera[saleLocal?'local':'nube'].push({rid,cid:cl.id,id:(saleLocal?x:y).id,clave:saleLocal?kx:ky,nombre:original&&original.nombre});
      });
    });
  });
  const sacar=(doc,lista)=>{
    if(!lista.length)return doc;
    const copia=JSON.parse(JSON.stringify(doc)),R=ramosDe(copia);
    lista.forEach(({rid,cid,id,clave,nombre})=>{
      const r=R.get(rid),cat=r.categorias.find(c=>c&&c.id===cid);
      devolverSuelta(r,cat,cat.notas.find(n=>n&&n.id===id),clave,nombre);
    });
    return copia;
  };
  return {local:sacar(local,fuera.local),nube:sacar(nube,fuera.nube)};
}
function devolverSuelta(r,cat,nota,clave,nombre){
  const {peso,slot,fecha,hora,puntos,sueltaId,ubicadaEn,...datos}=nota;
  r.notasSueltas=[...comoLista(r.notasSueltas).filter(n=>n&&n.id!==clave),{...datos,id:clave,nombre:nombre||nota.nombre}];
  sacarNotaUbicada(cat,nota);
}
// Después de fusionar: si una nota cambió de lugar en los dos teléfonos, puede
// caer donde quedó otra. En un lugar de una sola nota, la misma regla.
function separarSueltasJuntas(r){
  if(!r||!Array.isArray(r.notasSueltas)||!Array.isArray(r.categorias))return;
  juntarNotasSueltas(r);
  r.categorias.forEach(cat=>{
    const casillas=cat&&cat.slots>1;if(!cat||!casillas&&cat.directNota!==true)return;
    const lugares=new Map();
    comoLista(cat.notas).forEach(n=>{
      if(!n||!Number.isFinite(n.valor)||casillas&&!Number.isInteger(n.slot))return;
      const k=casillas?n.slot:0;lugares.set(k,[...(lugares.get(k)||[]),n]);
    });
    lugares.forEach(notas=>{
      if(!notas[1]||!notas.some(n=>n.sueltaId))return;
      const orden=n=>n.sueltaId?Date.parse(fechaEdicionNotaValida(n.ubicadaEn)||'')||0:Infinity;
      const queda=notas.reduce((a,b)=>orden(b)>orden(a)||orden(b)===orden(a)&&String(b.sueltaId)>String(a.sueltaId)?b:a);
      notas.forEach(n=>{if(n!==queda&&n.sueltaId)devolverSuelta(r,cat,n,n.sueltaId);});
    });
  });
}
// Si el lugar ya tenía fecha, queda pendiente ese día en vez de desaparecer.
function sacarNotaUbicada(cat,nota){
  if(!nota.fecha){cat.notas=cat.notas.filter(n=>n!==nota);return;}
  nota.valor=null;
  ['editadaEn','calificacionConceptual','puntos','sueltaId','ubicadaEn','recorreccionPendiente','recorreccionHasta'].forEach(k=>delete nota[k]);
}

// ── Lo que se dice del promedio ──
function rangoNotasSueltas(r){
  const v=sueltasDelRamo(r).filter(n=>n.noCuenta!==true).map(n=>n.valor);
  return v.length?{min:Math.min(...v),max:Math.max(...v),n:v.length}:null;
}
function textoRangoSueltas(r,corto){
  const g=rangoNotasSueltas(r);if(!g)return '';
  const a=fmtNota(g.min),b=fmtNota(g.max);
  return a===b?a:corto?`${a} a ${b}`:`Entre ${a} y ${b}`;
}
// «tu Control 1» o «tus 2 notas»: el nombre lo escribió la persona y puede ser largo.
function nombreSueltas(notas){
  return notas.length===1?(notas[0].nombre.length<=24?`tu ${notas[0].nombre}`:'tu nota'):`tus ${notas.length} notas`;
}
// Las que impiden decir cuánto necesitas: las propias o las de su laboratorio.
function sueltasDelVinculado(r,ramosContexto){
  const otro=r&&r.aporta&&r.aporta.peso?ramoVinculado(r,ramosContexto):null,notas=otro?notasPorUbicar(otro):[];
  return notas.length?{ramo:otro,notas}:null;
}
// «2 notas sin porcentaje» en la fila de Inicio.
function textoSueltasInicio(r){
  const n=notasPorUbicar(r).length;if(!n)return '';
  return `${n} ${n===1?'nota':'notas'} ${(r.categorias||[]).length?'por ubicar':'sin porcentaje'}`;
}
function htmlMensajeSueltas(r,avg){
  const notas=notasPorUbicar(r);if(!notas.length)return '';
  if(!r.categorias.length)return `<span class="ficha-mensaje">${notas.length>1?'Tu promedio depende de cuánto valga cada una. ':''}Con los porcentajes te decimos cuánto necesitas para aprobar.</span>`;
  return `<span class="ficha-mensaje">Ubica ${esc(nombreSueltas(notas))} para saber ${avg===null?'tu promedio y ':''}cuánto necesitas en lo que falta.</span>
    <button type="button" class="ramo-action sueltas-ubicar" data-accion="abrirUbicarNotas" data-args="${argsAccion(String(r.id))}">Ubicar ${notas.length===1?'mi nota':'mis notas'}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`;
}
// El promedio grande de la ficha. `avg` es el del motor, que no las cuenta.
function pintarSueltasFicha(r,avg){
  const num=document.getElementById('ramo-hero-avg'),lbl=document.getElementById('ramo-hero-lbl'),chip=document.getElementById('ramo-min-chip');
  if(!num||!lbl||!chip||notaRegistradaRamo(r)!==null)return;
  const notas=notasPorUbicar(r);if(!notas.length)return;
  if(avg===null){
    lbl.textContent='Tus notas hasta ahora';
    num.textContent=textoRangoSueltas(r);num.className='ramo-num empty rango-sueltas';
  }else lbl.textContent=`Promedio hasta ahora, sin ${nombreSueltas(notas)}`;
  const mensaje=htmlMensajeSueltas(r,avg);
  // Un mínimo incumplido o una eximición se siguen diciendo: van antes.
  if(chip.style.display==='none'||!chip.textContent.trim()){chip.className='ramo-chip ramo-meta';chip.innerHTML=mensaje;}
  else chip.innerHTML+=mensaje;
  chip.style.display='inline-flex';
  const sim=document.getElementById('sim-btn');if(sim)sim.style.display='none';
}
function htmlSueltasFicha(r){
  const notas=sueltasDelRamo(r);if(!notas.length)return '';
  const vacio=!r.categorias.length;
  return `<section class="eval-group ficha-serie sueltas-ficha"><header class="ficha-serie-hd"><h2>Sin porcentaje</h2></header><div class="ficha-serie-lista">${notas.map(n=>`
    <div class="eval-row"><div class="eval-row-info"><div class="eval-row-name">${esc(n.nombre)}</div>${n.noCuenta?'<div class="eval-row-weight">No cuenta para la nota</div>':''}</div>
      <button type="button" class="suelta-nota" data-accion="abrirNotaSuelta" data-args="${argsAccion(String(r.id),String(n.id))}" aria-label="Editar ${esc(n.nombre)}, nota ${esc(textoCalificacionNota(n))}">${esc(textoCalificacionNota(n))}</button></div>`).join('')}</div>
    ${vacio?`<div class="casillas-pie"><button type="button" class="casillas-btn" data-accion="abrirNotaSuelta" data-args="${argsAccion(String(r.id))}">+ Anotar otra nota</button></div>`:''}</section>`;
}

// La lista de evaluaciones de un ramo sin ponderaciones. Vive acá y no con la
// ficha porque render-main.js está al tope de su peso.
function pintarRamoVacio(cl,r,delCatalogo){
  // Sin evaluaciones, subir el programa va junto a armarlas a mano: la
  // tarjeta de arriba dependía de una respuesta del servidor y podía no
  // salir. El formulario revisa si ya tenemos ese programa antes de subir.
  const ofrecePdf=delCatalogo&&typeof abrirProgramaPdf==='function'&&!esCuentaProfesor()&&!ramoTieneProgramaCargado(r);
  const avisoSeccion=r.origen&&avisoSinPautaSeccion(r.nombre,r.origen.tenant,r.origen.carrera,r.seccion,r.sigla);
  const armar=`<button type="button" class="btn-primary empty-accion" data-accion="openPautaManualModal">Armar mis ponderaciones</button>`;
  const subir=ofrecePdf?`<button type="button" class="empty-accion empty-accion-pdf" data-ficha-subir-pdf>Subir programa</button>`:'';
  // Lo sugerido son las ponderaciones; la nota se puede anotar igual sin ellas
  // (Lucas, 2026-12-23).
  const falta=delCatalogo?`Todavía no tenemos las de este ramo${esVeranoSugerencia(periodoReporte(r))?' '+esc(enPeriodoVerano()):''}. `:'';
  const sueltas=htmlSueltasFicha(r);
  cl.innerHTML=sueltas?`${sueltas}<div class="sueltas-armar">${armar}${subir}</div>`:`<div class="empty" style="padding:32px 20px;">
    <div class="empty-icon"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></div>
    <div class="empty-title">Parte por las ponderaciones</div>
    <div class="empty-sub">${avisoSeccion?esc(avisoSeccion):falta+'Con cada evaluación y su porcentaje te decimos cuánto necesitas.'}</div>
    ${armar}${subir}
    <button type="button" class="suelta-alternativa" data-accion="abrirNotaSuelta" data-args="${argsAccion(String(r.id))}">Anotar una nota sin porcentaje</button>
  </div>`;
  cl.querySelector('[data-ficha-subir-pdf]')?.addEventListener('click',()=>abrirProgramaPdf(r.id));
  // Con Canvas conectado y el PDF del programa a la vista, traerlo pasa a
  // ser la acción principal: el formulario lo adjunta solo y la persona
  // solo da el permiso para leerlo (Lucas 15-12).
  if(ofrecePdf&&typeof programaCanvasDelRamo==='function')programaCanvasDelRamo(r).then(encontrado=>{
    const boton=cl.querySelector('[data-ficha-subir-pdf]'),armar=boton?.parentElement.querySelector('.btn-primary');
    if(!encontrado||!boton?.isConnected||currentRamoId!==r.id||!armar)return;
    boton.textContent='Traer programa de Canvas';
    boton.className='btn-primary empty-accion';
    armar.className='empty-accion empty-accion-pdf';
    armar.before(boton);
    if(!avisoSeccion){
      const texto=boton.parentElement.querySelector('.empty-sub'),titulo=boton.parentElement.querySelector('.empty-title');
      if(titulo)titulo.textContent='Encontramos tu programa';
      if(texto)texto.textContent='Encontramos «'+encontrado.nombre+'» en tu Canvas. Lo leemos y te proponemos las ponderaciones para que las revises.';
    }
  });
}

// ── Anotar, corregir y borrar ──
// Los nombres que usa su universidad, con el número que sigue: si ya anotó el
// Certamen 1, ofrece el 2.
function sugerenciasNotaSuelta(r){
  const usados=new Set(sueltasDelRamo(r).map(n=>normName(n.nombre))),bases=[];
  sugerenciasEvaluacion(r.origen?.tenant||S.tenant,r.origen?.carrera||S.carrera).forEach(n=>{
    const base=n.replace(/\s+\d+$/,'');if(!bases.includes(base))bases.push(base);
  });
  return bases.slice(0,3).map(base=>{let i=1;while(usados.has(normName(`${base} ${i}`)))i++;return `${base} ${i}`;});
}
function abrirNotaSuelta(ramoId,notaId){
  const r=S.ramos.find(x=>x.id===ramoId);if(!r)return;
  const n=notaId?sueltasDelRamo(r).find(x=>x.id===notaId):null;
  if(notaId&&!n){showToast('Esa nota ya no está ahí',true);return;}
  const args=argsAccion(String(r.id),n?String(n.id):'');
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">${n?'Editar nota':'Anotar una nota'}</div>
    <label class="modal-label" for="m-suelta-nombre">Qué fue</label>
    <div class="modal-input"><input type="text" id="m-suelta-nombre" maxlength="${NOMBRE_MAX}" autocomplete="off" aria-describedby="m-suelta-nombre-error" value="${esc(n?n.nombre:'')}"/></div>
    <p id="m-suelta-nombre-error" class="suelta-error" role="alert" hidden></p>
    ${n?'':`<div class="suelta-chips" role="group" aria-label="Nombres sugeridos">${sugerenciasNotaSuelta(r).map(s=>`<button type="button" data-accion="usarNombreSuelta" data-args="${argsAccion(s)}">${esc(s)}</button>`).join('')}</div>`}
    <label class="modal-label" for="m-nota-val">${etiquetaNotaEntrada()}</label>
    <div class="modal-input"><input type="text" inputmode="${inputModeNota()}" autocapitalize="characters" autocomplete="off" id="m-nota-val" aria-describedby="m-nota-val-error" placeholder="${ejemploNotaEntrada()}" value="${esc(n?textoCalificacionNota(n):'')}"/></div>
    <p id="m-nota-val-error" class="suelta-error" role="alert" hidden></p>
    ${n?`<div class="toggle-row"><div><div class="toggle-label" id="m-suelta-no">No cuenta para la nota</div><div class="toggle-sub" id="m-suelta-no-ayuda">Queda anotada, sin entrar al promedio</div></div>
      <label class="toggle"><input type="checkbox" id="m-suelta-nocuenta" role="switch" aria-labelledby="m-suelta-no" aria-describedby="m-suelta-no-ayuda"${n.noCuenta?' checked':''}/><span class="toggle-slider"></span></label></div>
      <button type="button" class="suelta-borrar" data-accion="borrarNotaSuelta" data-args="${args}">Borrar nota</button>`
      :'<p class="suelta-info">No necesitas saber cuánto vale. La ubicas cuando tengas el programa.</p>'}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button>
      <button type="button" class="btn-confirm" data-accion="guardarNotaSuelta" data-args="${args}">${n?'Guardar cambios':'Guardar nota'}</button></div>`;
  openModal();
  // Enter pasa del nombre a la nota y ahí guarda, como en las otras hojas.
  const campoNombre=document.getElementById('m-suelta-nombre'),campoNota=document.getElementById('m-nota-val');
  const alEnter=(campo,tecla,hacer)=>{
    campo.enterKeyHint=tecla;
    campo.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();hacer();}});
  };
  alEnter(campoNombre,'next',()=>campoNota.focus());
  alEnter(campoNota,'done',()=>guardarNotaSuelta(r.id,n?n.id:''));
  enfocarEnHoja(n?campoNota:campoNombre);
}
function usarNombreSuelta(nombre){
  document.getElementById('m-suelta-nombre').value=nombre;
  limpiarErrorCampo('m-suelta-nombre','m-suelta-nombre-error');
  document.getElementById('m-nota-val').focus();
}
function guardarNotaSuelta(ramoId,notaId){
  const r=S.ramos.find(x=>x.id===ramoId);if(!r)return false;
  limpiarErrorCampo('m-suelta-nombre','m-suelta-nombre-error');limpiarErrorCampo('m-nota-val','m-nota-val-error');
  const nombre=document.getElementById('m-suelta-nombre').value.trim(),raw=document.getElementById('m-nota-val').value;
  if(!nombre){mostrarErrorCampo('m-suelta-nombre','m-suelta-nombre-error','Escribe qué fue: Prueba 1, Control 2.');return false;}
  if(!raw.trim()){mostrarErrorCampo('m-nota-val','m-nota-val-error',`Escribe la nota. ${ejemploNotaEntrada()}.`);return false;}
  const valor=leerCalificacionHoja(raw);if(valor===undefined||valor===null)return false;
  let n=notaId?sueltasDelRamo(r).find(x=>x.id===notaId):null;
  if(notaId&&!n){closeModal();renderRamo();showToast('Esa nota ya no está ahí',true);return false;}
  const nueva=!n;
  if(nueva){n={id:uid(),nombre};r.notasSueltas=[...comoLista(r.notasSueltas),n];}
  n.nombre=nombre;asignarCalificacionNota(n,raw,valor);
  const no=document.getElementById('m-suelta-nocuenta');
  if(no){if(no.checked)n.noCuenta=true;else delete n.noCuenta;}
  save();track('nota_suelta',{accion:nueva?'anotar':'editar'});closeModal();renderRamo();
  vibrar('nota');showToast(nueva&&!r.categorias.length?'Nota guardada. La ubicas cuando tengas el programa':'Nota guardada');
  return true;
}
function borrarNotaSuelta(ramoId,notaId){
  const r=S.ramos.find(x=>x.id===ramoId),i=r?comoLista(r.notasSueltas).findIndex(n=>n&&n.id===notaId):-1;if(i<0)return;
  const copia={...r.notasSueltas[i]};
  r.notasSueltas=r.notasSueltas.filter(n=>n.id!==notaId);
  save();track('nota_suelta',{accion:'borrar'});closeModal();renderRamo();
  showToast(`Borraste ${copia.nombre}`,false,{etiqueta:'Deshacer',alTocar:()=>{
    const ramo=S.ramos.find(x=>x.id===ramoId);if(!ramo){showToast('Ese ramo ya no está',true);return;}
    const lista=comoLista(ramo.notasSueltas).filter(n=>n.id!==copia.id);lista.splice(i,0,copia);
    ramo.notasSueltas=lista;save();if(currentRamoId===ramoId)renderRamo();
  }});
}

// ── Ubicar: a qué evaluación corresponde cada nota ──
// Solo los lugares sin nota. Una lista sin cantidad fija siempre recibe otra.
function lugaresParaSueltas(r){
  const out=[],pct=p=>pesoTexto(p)+' %';
  const pesos=typeof pesosCasillasFicha==='function'&&Math.abs((r.categorias||[]).reduce((s,c)=>s+(Number(c.peso)||0),0)-100)<=0.05?pesosCasillasFicha(calculoRamoConCompuertas(r)):new Map();
  const vacia=n=>!n||n.valor===null||n.valor===undefined;
  (r.categorias||[]).forEach(c=>{
    if(categoriaEximida(r,c))return;
    const notas=c.notas||[],peso=Number(c.peso)||0;
    if(Number.isInteger(c.slots)&&c.slots>1){
      for(let i=0;i<c.slots;i++){
        if(!vacia(notas.find(n=>n.slot===i)))continue;
        const etiqueta=etiquetaCasilla(r,c,i),w=pesos.get(c.id+'|s'+i);
        out.push({clave:c.id+'|'+i,catId:c.id,slot:i,etiqueta,nombres:[etiqueta,`${c.nombre} ${detalleCasillas(r,c).inicio+i}`],
          texto:etiqueta,vale:!c.dropLowest&&w>0?`vale ${pct(w*100)}`:`dentro del ${pct(peso)}`});
      }
    }else if(c.directNota===false){
      out.push({clave:c.id+'|lista',catId:c.id,slot:null,lista:true,etiqueta:c.nombre,nombres:[],base:c.nombre,texto:c.nombre,vale:`dentro del ${pct(peso)}`});
    }else if(notas.every(vacia)){
      out.push({clave:c.id+'|',catId:c.id,slot:null,etiqueta:c.nombre,nombres:[c.nombre],texto:c.nombre,vale:`vale ${pct(peso)}`});
    }
  });
  return out;
}
// «Certámenes» y «Certamen 1» son la misma familia; el número decide cuál.
function partesNombreSuelta(nombre){
  const m=normName(nombre).replace(/[^a-z0-9]+/g,' ').trim().match(/^(.*?)(?:\s*(\d{1,2}|i{1,3}|iv|v))?$/);
  const romano={i:1,ii:2,iii:3,iv:4,v:5};
  const base=(m[1]||'').split(' ').map(p=>p.length>4&&/[lnrdz]es$/.test(p)?p.slice(0,-2):p.length>3&&/s$/.test(p)?p.slice(0,-1):p).join(' ');
  return {base,num:m[2]?romano[m[2]]||Number(m[2]):null};
}
// Un lugar por nota, solo si el nombre lo dice sin dudas. Lo demás queda en
// «La ubico después»: nunca se adivina.
function proponerLugares(r){
  const lugares=lugaresParaSueltas(r),usados=new Set(),out=new Map();
  notasPorUbicar(r).forEach(n=>{
    const a=partesNombreSuelta(n.nombre);if(!a.base)return;
    const calza=l=>!usados.has(l.clave)&&(l.lista?partesNombreSuelta(l.base).base===a.base
      :l.nombres.some(x=>{const b=partesNombreSuelta(x);return b.base===a.base&&(b.num===a.num||l.slot===null&&b.num===null&&a.num===1);}));
    const posibles=lugares.filter(calza);if(posibles.length!==1)return;
    if(!posibles[0].lista)usados.add(posibles[0].clave);
    out.set(n.id,posibles[0].clave);
  });
  return out;
}
function abrirUbicarNotas(ramoId){
  const r=S.ramos.find(x=>x.id===ramoId),notas=r?notasPorUbicar(r):[];if(!notas.length||!r.categorias.length)return;
  const lugares=lugaresParaSueltas(r),propuesta=proponerLugares(r);
  const oficial=programaDelRamo(r)&&!pautaEditada(r);
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">${oficial?'Llegó el programa':notas.length===1?'Ubica tu nota':'Ubica tus notas'}</div>
    <p class="suelta-info">${lugares.length?'Revisa dónde va cada nota. Tu promedio cambia solo cuando confirmes.':'Todas tus evaluaciones ya tienen nota. Agrega la que falta en Editar, o marca que esta no cuenta.'}</p>
    ${notas.map((n,i)=>`<div class="suelta-lugar"><label for="m-lugar-${i}"><span>${esc(n.nombre)}</span><b>${esc(textoCalificacionNota(n))}</b></label>
      <select id="m-lugar-${i}" data-suelta="${esc(n.id)}" aria-describedby="m-lugar-error">
        <option value="">La ubico después</option>
        ${lugares.map(l=>`<option value="${esc(l.clave)}"${propuesta.get(n.id)===l.clave?' selected':''}>${esc(l.texto)} · ${esc(l.vale)}</option>`).join('')}
        <option value="no">No cuenta para la nota</option></select></div>`).join('')}
    <p id="m-lugar-error" class="suelta-error" role="alert" hidden></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Después</button>
      <button type="button" class="btn-confirm" id="m-lugar-ok" data-accion="confirmarUbicarNotas" data-args="${argsAccion(String(r.id))}"></button></div>`;
  const campos=[...document.querySelectorAll('#modal-content select[data-suelta]')];
  const contar=()=>{
    const n=campos.filter(c=>c.value&&c.value!=='no').length,ok=document.getElementById('m-lugar-ok');
    document.getElementById('m-lugar-error').hidden=true;
    campos.forEach(c=>c.removeAttribute('aria-invalid'));
    ok.textContent=n?`Ubicar ${n} ${n===1?'nota':'notas'}`:'Guardar';ok.disabled=!campos.some(c=>c.value);
  };
  campos.forEach(c=>c.addEventListener('change',contar));contar();
  openModal();track('nota_suelta',{accion:'ver_lugares'});
}
// El cambio de datos va aparte de la hoja. `elecciones`: id de la nota → clave
// del lugar o «no». Devuelve cómo deshacerlo, o null si algo ya no calza (en
// ese caso no cambia nada).
function ubicarNotasSueltas(r,elecciones){
  const lugares=new Map(lugaresParaSueltas(r).map(l=>[l.clave,l])),ahora=new Date().toISOString(),usados=new Set(),plan=[];
  for(const [id,clave] of elecciones){
    if(!clave)continue;
    const nota=sueltasDelRamo(r).find(n=>n.id===id),lugar=lugares.get(clave);
    if(!nota||(clave!=='no'&&(!lugar||(!lugar.lista&&usados.has(clave)))))return null;
    usados.add(clave);plan.push({nota,lugar:clave==='no'?null:lugar});
  }
  const hechas=[];
  plan.forEach(({nota,lugar})=>{
    const antes={...nota};
    if(!lugar){nota.noCuenta=true;hechas.push({antes});return;}
    const cat=r.categorias.find(c=>c.id===lugar.catId);cat.notas=comoLista(cat.notas);
    // Un lugar con fecha y sin nota conserva su registro: la fecha es de ahí.
    const pendiente=lugar.lista?null:lugar.slot===null?cat.notas[0]:cat.notas.find(n=>n.slot===lugar.slot);
    const {noCuenta,...datos}=nota;
    const puesta={...datos,...(pendiente||{}),id:pendiente?pendiente.id:nota.id,nombre:lugar.lista?nota.nombre:lugar.etiqueta,valor:nota.valor,peso:pendiente?.peso||1,
      ...(lugar.slot===null?{}:{slot:lugar.slot}),sueltaId:nota.id,ubicadaEn:ahora};
    ['editadaEn','calificacionConceptual'].forEach(k=>{if(nota[k])puesta[k]=nota[k];else delete puesta[k];});
    cat.notas=pendiente?cat.notas.map(n=>n===pendiente?puesta:n):[...cat.notas,puesta];
    r.notasSueltas=r.notasSueltas.filter(n=>n.id!==nota.id);
    hechas.push({antes,catId:cat.id,id:puesta.id,pendiente:pendiente?{...pendiente}:null});
  });
  return hechas;
}
function deshacerUbicarNotas(r,hechas){
  // Si la nota cambió después, deshacer la perdería: no se toca nada.
  const buscar=h=>r.categorias.find(c=>c.id===h.catId)?.notas.find(n=>n.id===h.id);
  if(hechas.some(h=>h.catId&&buscar(h)?.valor!==h.antes.valor))return false;
  hechas.forEach(h=>{
    if(h.catId){
      const cat=r.categorias.find(c=>c.id===h.catId);
      cat.notas=h.pendiente?cat.notas.map(n=>n.id===h.id?h.pendiente:n):cat.notas.filter(n=>n.id!==h.id);
    }
    r.notasSueltas=[...comoLista(r.notasSueltas).filter(n=>n.id!==h.antes.id),h.antes];
  });
  return true;
}
function confirmarUbicarNotas(ramoId){
  const r=S.ramos.find(x=>x.id===ramoId);if(!r)return;
  const campos=[...document.querySelectorAll('#modal-content select[data-suelta]')],vistos=new Set();
  for(const c of campos){
    if(c.value&&c.value!=='no'&&!c.value.endsWith('|lista')&&vistos.has(c.value)){
      const e=document.getElementById('m-lugar-error');e.textContent='Elegiste el mismo lugar para dos notas. Cambia una.';e.hidden=false;c.setAttribute('aria-invalid','true');c.focus();return;
    }
    vistos.add(c.value);
  }
  const hechas=ubicarNotasSueltas(r,campos.map(c=>[c.dataset.suelta,c.value]));
  if(!hechas){closeModal();renderRamo();showToast('El ramo cambió. Vuelve a ubicar tus notas.',true);return;}
  save();track('nota_suelta',{accion:'ubicar'});closeModal();renderRamo();
  if(typeof renderAgenda==='function')renderAgenda();
  const n=hechas.filter(h=>h.catId).length;if(n)vibrar('nota');
  showToast(n?`${n===1?'Nota ubicada':n+' notas ubicadas'}`:'Listo, no cuenta para la nota',false,{etiqueta:'Deshacer',alTocar:()=>{
    const ramo=S.ramos.find(x=>x.id===ramoId);
    if(!ramo||!deshacerUbicarNotas(ramo,hechas)){showToast('Este ramo ya cambió. Corrígelo en la ficha.',true);return;}
    save();if(currentRamoId===ramoId)renderRamo();if(typeof renderAgenda==='function')renderAgenda();
  }});
}
// Después de armar o aceptar ponderaciones. Con el programa que llega solo no
// se abre nada encima: la ficha lo pide arriba, junto al promedio.
function ofrecerUbicarNotas(r){
  if(!r||!(r.categorias||[]).length||!notasPorUbicar(r).length)return false;
  setTimeout(()=>{if(currentRamoId===r.id&&!document.querySelector('.modal-overlay.open'))abrirUbicarNotas(r.id);},200);
  return true;
}
