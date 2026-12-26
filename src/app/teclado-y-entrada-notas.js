// ─── EL TECLADO NO PUEDE TAPAR LO QUE ESTÁS ESCRIBIENDO ──────────────────────
// En el teléfono, el teclado se come la mitad de abajo de la pantalla. Al tocar
// una casilla que está en esa mitad, quedaba escondida detrás: se escribía a
// ciegas, sin ver la nota ni el nombre de la evaluación. Pasa sobre todo en las
// evaluaciones desplegables largas —Participación de Programación abre diez
// casillas, 618px de alto— donde casi cualquiera cae abajo.
//
// El navegador a veces la sube solo, pero dentro de un contenedor con scroll
// propio (`.scroll`) suele dejarla justo bajo el borde del teclado, que se ve
// igual que no hacer nada.
//
// `visualViewport` es lo único que sabe el alto REAL con el teclado abierto:
// window.innerHeight no cambia cuando el teclado aparece.
// El scroll no puede subir un campo que ya está al final del contenido: no hay
// nada abajo contra lo que empujar. La última casilla de una evaluación es
// justo ese caso, y es la que más se toca al ponerse al día. Por eso primero se
// le presta al contenedor el alto que el teclado tapó, y recién después se
// sube el campo.
function espacioTeclado(){
  const vp=window.visualViewport;
  return vp?Math.max(0,Math.round(window.innerHeight-vp.height-(vp.offsetTop||0))):0;
}
function contenedorDesplazable(el){
  return (el.closest&&(el.closest('.modal-sheet')||el.closest('.scroll')))||null;
}
function asegurarVisibleSobreTeclado(el){
  if(!el||!el.getBoundingClientRect)return;
  if(typeof ajustarCampoNativo==='function'&&ajustarCampoNativo(el))return;
  const cont=contenedorDesplazable(el);
  const oculto=espacioTeclado();
  if(cont&&oculto>0)cont.style.paddingBottom=oculto+'px';
  // La fila de Guardar va pegada sobre el teclado: también tapa.
  const pie=cont&&cont.querySelector&&cont.querySelector('.modal-btns');
  const tapa=pie&&!pie.contains(el)&&getComputedStyle(pie).position==='sticky'?pie.offsetHeight:0;
  const alto=window.innerHeight-oculto-tapa;
  const r=el.getBoundingClientRect();
  // Margen para que no quede pegada al borde del teclado, sino con aire.
  // Sin `behavior:'smooth'`: la animación no llegaba a correr antes de que el
  // teclado terminara de subir, así que el campo se quedaba tapado igual. Y de
  // paso respeta a quien pidió menos movimiento.
  if(r.bottom>alto-16||r.top<8){
    try{el.scrollIntoView({block:'center'});}
    catch(e){el.scrollIntoView(false);}
  }
}
function soltarEspacioTeclado(){
  // En la app, el que está prestado se devuelve cuando la hoja termina de achicarse.
  const prestado=typeof _prestadoAlTeclado==='undefined'?null:_prestadoAlTeclado;
  document.querySelectorAll('.scroll,.modal-sheet').forEach(c=>{if(c!==prestado)c.style.paddingBottom='';});
}

// Delegado: se engancha una vez y cubre todo lo que se dibuje después, sin que
// cada render tenga que acordarse.
document.addEventListener('focusin',e=>{
  const el=e.target;
  if(!el||!el.matches||!el.matches('input,textarea,select'))return;
  // El teclado tarda en aparecer, y antes de que aparezca la cuenta da bien y
  // no se hace nada. Se mide después.
  setTimeout(()=>{
    // Si ya se fue a otro campo, que ese otro se encargue: mover la pantalla por
    // uno que quedó atrás es peor que no hacer nada.
    if(el.isConnected&&(document.activeElement===el||document.activeElement===document.body))asegurarVisibleSobreTeclado(el);
  },320);
});
// Al cerrarse el teclado el préstamo se devuelve, o queda un hueco en blanco al
// final de la pantalla que nadie explica.
document.addEventListener('focusout',()=>{
  setTimeout(()=>{
    const a=document.activeElement;
    if(!a||!a.matches||!a.matches('input,textarea,select')){soltarEspacioTeclado();recuperarAltoPwa();compensarAltoPwa();}
  },120);
});
// En la PWA de iPhone el alto de la pantalla puede quedar encogido, con un recuadro
// vacío bajo la barra de pestañas, hasta cerrar la app. Se ve después de abrir un
// campo o de volver a la app. Esconder y mostrar `.app` en el mismo cuadro obliga a
// WebKit a medir de nuevo, sin parpadeo. Se compara con la pantalla y no con el alto
// anterior, porque ese puede partir ya encogido.
function recuperarAltoPwa(){
  if(!navigator.standalone||!window.matchMedia('(orientation:portrait)').matches)return;
  if(screen.height-window.innerHeight<=4||espacioTeclado()>0)return;
  const a=document.activeElement;
  if(a&&a.matches&&a.matches('input,textarea,select'))return;
  const app=document.querySelector('.app');if(!app)return;
  const scrolls=[...app.querySelectorAll('.scroll,.modal-sheet')].map(s=>[s,s.scrollTop]);
  app.style.display='none';void app.offsetHeight;app.style.display='';
  scrolls.forEach(([s,top])=>{s.scrollTop=top;});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{recuperarAltoPwa();compensarAltoPwa();},140);});
// Si iOS sigue informando una pantalla más corta, la zona de abajo igual pertenece
// a la página: se ve de su color y no del fondo de la ventana. Se mide el borde que
// usa `position:fixed` y la barra, el contenido y las hojas se estiran hasta el
// borde real. Parte solo para admins: en el simulador no se pudo reproducir, y si
// iOS no dibujara ahí la barra quedaría cortada (Martín, 2026-11-04).
let sondaAltoPwa=null;
function compensarAltoPwa(){
  if(!navigator.standalone||typeof esAdministrador!=='function'||!esAdministrador())return;
  if(!window.matchMedia('(orientation:portrait)').matches||espacioTeclado()>0)return;
  if(!sondaAltoPwa){
    sondaAltoPwa=document.createElement('div');
    sondaAltoPwa.style.cssText='position:fixed;top:0;bottom:0;width:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(sondaAltoPwa);
  }
  const falta=Math.round(screen.height-sondaAltoPwa.getBoundingClientRect().bottom);
  document.documentElement.style.setProperty('--falta-pwa',(falta>4&&falta<=120?falta:0)+'px');
}
window.addEventListener('resize',compensarAltoPwa);
window.visualViewport&&window.visualViewport.addEventListener('resize',()=>{
  if(espacioTeclado()===0)soltarEspacioTeclado();
});

// Cuántas casillas tiene un grupo lo decide también el estudiante: el programa
// puede decir 2 controles y su sección tomar 4. No se baja de una casilla ya
// ocupada, para que ninguna nota quede sobrando.
function minimoCasillas(cat){
  return Math.max(2,(Number(cat.dropLowest?.count)||0)+1,...(cat.notas||[]).filter(n=>Number.isInteger(n.slot)&&casillaConDato(n)).map(n=>n.slot+1));
}
// Abrir la hoja de una casilla crea su nota vacía (abrirCasilla). Esa no es un
// dato: sin esto, mirar la última casilla y cancelar escondía "Quitar la última".
function casillaConDato(n){return n.valor!=null||!!n.fecha||n.recorreccionPendiente===true;}
function cambiarCasillas(catId,delta){
  const r=S.ramos.find(x=>x.id===currentRamoId);
  const cat=r&&r.categorias.find(c=>c.id===catId);
  if(!cat||!(cat.slots>1))return;
  const nuevo=cat.slots+delta;
  if(nuevo<minimoCasillas(cat)||nuevo>100)return;
  cat.slots=nuevo;
  cat.notas=(cat.notas||[]).filter(n=>!(Number.isInteger(n.slot)&&n.slot>=nuevo&&!casillaConDato(n)));
  save();renderRamo();
}
// "+ Agregar nota" de un grupo: suma una casilla y la deja lista para escribir.
function agregarCasilla(catId){
  cambiarCasillas(catId,1);
  const cat=S.ramos.find(x=>x.id===currentRamoId)?.categorias.find(c=>c.id===catId);
  const boton=cat&&document.querySelector(`#cat-list .nota-en-fila[data-cat-id="${catId}"][data-slot="${cat.slots-1}"]`);
  if(boton)abrirNotaEnFila(boton);
}
// "+ Agregar nota" de una lista abierta: crea la nota siguiente con el nombre de
// la evaluación en singular ("Tarea 4"), pendiente, y la deja lista para escribir.
// El nombre y la fecha se cambian tocando la fila.
function agregarNotaLista(catId){
  const r=S.ramos.find(x=>x.id===currentRamoId);
  const cat=r&&r.categorias.find(c=>c.id===catId);if(!cat)return;
  cat.notas=Array.isArray(cat.notas)?cat.notas:[];
  const usados=new Set(cat.notas.map(n=>normName(n.nombre)));
  let i=cat.notas.length;while(usados.has(normName(etiquetaCasilla(r,cat,i))))i++;
  const nueva=asignarCalificacionNota({id:uid(),nombre:etiquetaCasilla(r,cat,i),peso:1},'',null);
  cat.notas.push(nueva);openCats[catId]=true;
  save();track('add_nota',{ponderada:false,pendiente:true});renderRamo();
  const boton=document.querySelector(`#cat-list .nota-en-fila[data-nota-id="${nueva.id}"]`);
  if(boton)abrirNotaEnFila(boton);
}
// Un texto que no es nota ("75", "8", "5 5", "R") no toca lo guardado. Antes
// se leía como vacío: la casilla sin fecha se borraba y la con fecha quedaba
// pendiente, y eso se guardaba y subía sin aviso (un 5,5 desaparecía por un
// dedo de más). Se vuelve a dibujar la ficha, que repone la nota guardada en
// el campo, y se dice qué formato vale, como en las hojas de nota (#1318).
function rechazarNotaInvalida(){
  if(typeof avisoErrorNativo==='function')avisoErrorNativo();
  renderRamo();
  showToast(`No se cambió la nota: revisa el rango y el formato. ${ejemploNotaEntrada()}.`);
}
// Corregir una casilla que se anota en puntos (IIC2233): el campo muestra
// puntos y se vuelve a convertir. Vacío la deja pendiente, como una nota.
function setSlotPuntos(catId,slot,raw){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const cat=r.categorias.find(c=>c.id===catId);if(!cat)return;
  const txt=String(raw||'').trim();
  if(!txt){setSlotNota(catId,slot,'');return;}
  const leida=leerNotaEnCategoria(txt,r,cat);
  if(isNaN(leida.valor)){
    if(typeof avisoErrorNativo==='function')avisoErrorNativo();
    renderRamo();showToast(`No se cambió: escribe tus puntos, de 0 a ${nf(cat.puntosCasilla.max,0)}.`);return;
  }
  setSlotNota(catId,slot,String(leida.valor),leida.puntos);
}
// Copia de la nota antes de vaciarla o reemplazarla, para «Deshacer». Vuelve tal
// como estaba (nombre, fecha, recorrección…) y solo ella: mientras el aviso está
// a la vista puede llegar una nota de otro dispositivo, y reponer la lista
// entera la borraba.
function copiaParaDeshacerNotas(r,cat,nombre,notas){
  const lista=cat.notas||[];
  return {ramoId:r.id,catId:cat.id,nombre,notas:notas.map(n=>({nota:JSON.parse(JSON.stringify(n)),orden:lista.indexOf(n)}))};
}
// La nota que hoy ocupa el lugar de `antes`, si su lugar admite una sola.
function notaEnSuLugar(cat,antes){
  const lista=cat.notas||[],misma=lista.find(n=>n.id===antes.id);
  if(misma)return misma;
  if(Number.isInteger(antes.slot)&&cat.slots>1)return lista.find(n=>n.slot===antes.slot);
  return cat.directNota===true?lista.find(n=>n.valor!=null)||lista[0]:undefined;
}
// `quedo` es lo que dejó la acción que se deshace (null si se vació).
function reponerNotas(cat,copia,quedo){
  if(copia.notas.some(({nota})=>{const hoy=notaEnSuLugar(cat,nota);return (hoy&&hoy.valor!=null?hoy.valor:null)!==quedo;}))return false;
  for(const {nota,orden} of copia.notas){
    const hoy=notaEnSuLugar(cat,nota),lista=(cat.notas||[]).filter(n=>n!==hoy);
    lista.splice(hoy?cat.notas.indexOf(hoy):Math.min(orden,lista.length),0,nota);
    cat.notas=lista;
  }
  return true;
}
function ofrecerDeshacerNotas(copia,mensaje,quedo=null){
  showToast(mensaje||`Borraste la nota de ${copia.nombre}`,false,{etiqueta:'Deshacer',alTocar:()=>{
    const r=S.ramos.find(x=>x.id===copia.ramoId);const cat=r&&r.categorias.find(c=>c.id===copia.catId);
    if(!cat){showToast('Ese ramo ya no está',true);return;}
    if(!reponerNotas(cat,copia,quedo)){showToast('Esa nota cambió en otro dispositivo. La dejamos como está.',true);return;}
    save();track('deshacer_nota');
    if(currentRamoId===r.id)renderRamo();
    showToast(`Volvió la nota de ${copia.nombre}`);
  }});
}
// Al guardar, el resumen de arriba puede crecer o achicarse (otra línea de «lo
// que necesitas») y las casillas se corrían bajo el dedo justo al pasar a la
// siguiente. Si la lista ya estaba desplazada, se queda donde estaba.
function yListaFicha(){const l=document.getElementById('cat-list');return l&&l.getBoundingClientRect?l.getBoundingClientRect().top:null;}
function reponerListaFicha(antes){
  const l=antes!=null&&document.getElementById('cat-list'),cont=l&&l.closest&&l.closest('.scroll');
  if(cont&&cont.scrollTop>0)cont.scrollTop+=l.getBoundingClientRect().top-antes;
}
function setSlotNota(catId,slot,raw,puntos){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const cat=r.categorias.find(c=>c.id===catId);if(!cat)return;
  const promedioAntes=ramoAvg(r),gpaAntes=gpa(S.ramos),yLista=yListaFicha();
  // Si esta nota completa el semestre, el aviso lo dice (cierre y Wrapped).
  const cierreAntes=typeof estadoCierreWrapped==='function'?estadoCierreWrapped():null;
  const txt=String(raw||'').trim();
  if(txt!==''&&isNaN(parseNota(txt))){rechazarNotaInvalida();return;}
  // La casilla se EDITA, no se rehace. Antes se borraba y se volvía a crear, y
  // con eso se perdía todo lo que no fuera el número: la fecha de esa casilla,
  // su hora y el nombre que le hubieran puesto. Escribir la nota del Control 2
  // borraba que era el 18 de octubre.
  // En una lista abierta no hay casillas: `slot` trae el id de la nota. Esa nota
  // tiene nombre propio, así que vaciarla la deja pendiente; se borra desde su
  // hoja o con "Quitar la última".
  const porId=typeof slot==='string';
  const existente=cat.notas.find(n=>porId?n.id===slot:n.slot===slot);
  const val=txt===''?NaN:parseNota(txt),leida={valor:val,puntos:isNaN(val)?null:puntos};
  // Vaciar el campo o escribir encima cambia la nota sin preguntar: se ofrece deshacerlo.
  const deshacer=existente&&existente.valor!=null&&existente.valor!==val?copiaParaDeshacerNotas(r,cat,existente.nombre||etiquetaCasilla(r,cat,slot),[existente]):null;
  if(txt!==''&&!isNaN(val)){
    if(existente)asignarPuntosNota(asignarCalificacionNota(existente,txt,val),leida.puntos);
    else if(!porId)cat.notas.push(asignarPuntosNota(asignarCalificacionNota({id:uid(),nombre:etiquetaCasilla(r,cat,slot),peso:1,slot},txt,val),leida.puntos));
  }else if(existente){
    // Vaciar la nota no borra la casilla si tiene fecha: queda pendiente, que
    // es lo que dice "esto se rinde ese día y todavía no tengo la nota".
    if(existente.fecha||porId)asignarPuntosNota(asignarCalificacionNota(existente,'',null),null);
    else cat.notas=cat.notas.filter(n=>n.slot!==slot);
  }
  save();track('set_nota_slot',leida.puntos?{puntaje:true}:undefined);renderRamo();
  if(deshacer&&txt==='')ofrecerDeshacerNotas(deshacer);
  const notaValida=txt!==''&&!isNaN(val);
  if(notaValida){
    vibrar('nota');momentoResena('nota');
    const promedioDespues=ramoAvg(r);const gpaDespues=gpa(S.ramos);
    animarPromedio(document.getElementById('ramo-hero-avg'),promedioAntes,promedioDespues,'ramo',r);
    if(cambioDePromedio(gpaAntes,gpaDespues)){
      pendingGpaFeedback={antes:gpaAntes,despues:gpaDespues};
      mostrarEcoGpa(gpaAntes,gpaDespues);
    }
    const lectura=(leida?.puntos?`${textoPuntosNota(leida.puntos)}${leida.puntos.lineal?'':' = '+fmtNota(leida.valor)}. `:'')+lecturaDespuesDeNota(r,promedioAntes);
    const aviso=(cierreAntes&&avisoCierreTrasNota(cierreAntes,r))||lectura;
    if(deshacer)ofrecerDeshacerNotas(deshacer,aviso,val);else showToast(aviso);
  }
  reponerListaFicha(yLista);
}
// Nota directa para secciones de preset: crea/actualiza/borra la única nota.
function setDirectNota(catId,raw,puntos){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const cat=r.categorias.find(c=>c.id===catId);if(!cat)return;
  const promedioAntes=ramoAvg(r),gpaAntes=gpa(S.ramos),yLista=yListaFicha();
  // Si esta nota completa el semestre, el aviso lo dice (cierre y Wrapped).
  const cierreAntes=typeof estadoCierreWrapped==='function'?estadoCierreWrapped():null;
  const txt=String(raw||'').trim();
  // Antes el texto inválido ya no borraba nada, pero se repintaba sin decir
  // por qué la nota volvía a la anterior.
  if(txt!==''&&isNaN(parseNota(txt))){rechazarNotaInvalida();return;}
  const deshacer=(cat.notas||[]).some(n=>n&&n.valor!=null&&n.valor!==parseNota(txt))?copiaParaDeshacerNotas(r,cat,cat.nombre,cat.notas):null;
  if(txt===''){cat.notas=[];}
  else{
    var val=parseNota(txt),leida={valor:val,puntos:isNaN(val)?null:puntos};
    if(!isNaN(val)){
      // Igual que las casillas: editar el objeto conserva los metadatos de la
      // nota, incluida una recorrección pendiente.
      const existente=cat.notas[0];
      if(existente){existente.nombre=cat.nombre;existente.peso=1;asignarPuntosNota(asignarCalificacionNota(existente,txt,val),leida.puntos);}
      else cat.notas=[asignarPuntosNota(asignarCalificacionNota({id:uid(),nombre:cat.nombre,peso:1},txt,val),leida.puntos)];
    }
  }
  save();track('set_nota_directa',leida?.puntos?{puntaje:true}:undefined);renderRamo();
  if(deshacer&&txt==='')ofrecerDeshacerNotas(deshacer);
  const notaValida=txt!==''&&!isNaN(leida?.valor);
  if(notaValida){
    vibrar('nota');momentoResena('nota');
    const promedioDespues=ramoAvg(r);const gpaDespues=gpa(S.ramos);
    animarPromedio(document.getElementById('ramo-hero-avg'),promedioAntes,promedioDespues,'ramo',r);
    if(cambioDePromedio(gpaAntes,gpaDespues)){
      pendingGpaFeedback={antes:gpaAntes,despues:gpaDespues};
      mostrarEcoGpa(gpaAntes,gpaDespues);
    }
    const lectura=(leida?.puntos?`${textoPuntosNota(leida.puntos)}${leida.puntos.lineal?'':' = '+fmtNota(leida.valor)}. `:'')+lecturaDespuesDeNota(r,promedioAntes);
    const aviso=(cierreAntes&&avisoCierreTrasNota(cierreAntes,r))||lectura;
    if(deshacer)ofrecerDeshacerNotas(deshacer,aviso,val);else showToast(aviso);
  }
  reponerListaFicha(yLista);
}
function confirmDeleteRamo(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  showConfirm(`¿Eliminar «${r.nombre}»?`,`Se eliminarán todas sus evaluaciones y notas. Esta acción no se puede deshacer.`,()=>{
    track('delete_ramo');S.ramos=S.ramos.filter(x=>x.id!==currentRamoId);save();goHome();
  });
}
function confirmDeleteCat(catId){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r)return;
  const cat=r.categorias.find(c=>c.id===catId);if(!cat)return;
  const ramoId=r.id;
  const suma=cats=>cats.reduce((s,c)=>s+(Number(c.peso)||0),0);
  // Las mismas reglas que quitarla en «Editar evaluaciones»: una repetida le
  // pasa sus notas a la otra, y el porcentaje se reparte solo si sumaba 100%.
  const gemela=r.categorias.find(c=>c.id!==catId&&normName(c.nombre)===normName(cat.nombre));
  const n=(cat.notas||[]).filter(x=>typeof x.valor==='number').length;
  const reparte=!gemela&&Number(cat.peso)>0&&Math.abs(suma(r.categorias)-100)<0.05&&suma(r.categorias)-Number(cat.peso)>0;
  const desc=[
    gemela?`Hay otra evaluación llamada "${cat.nombre}": sus notas quedan en esa y no se pierde ninguna.`
      :n?`Se ${n===1?'borra su nota':`borran sus ${n} notas`}.`:'',
    reparte?`Su ${pesoTexto(cat.peso)}% se reparte entre las demás.`:'',
    'No se puede deshacer.',
  ].filter(Boolean).join(' ');
  showConfirm(`¿Eliminar «${cat.nombre}»?`,desc,()=>{
    // La sincronización puede haber reemplazado S con la confirmación abierta.
    const r=S.ramos.find(x=>x.id===ramoId),cat=r?.categorias.find(c=>c.id===catId);if(!cat)return;
    const totalAntes=suma(r.categorias);
    soltarCategoria(r,cat,gemela&&r.categorias.find(c=>c.id===gemela.id));
    r.categorias=r.categorias.filter(c=>c.id!==catId);
    if(Array.isArray(r.gates))r.gates=reglasEditorVigentes(r.gates,new Set(r.categorias.map(c=>c.id)));
    if(!gemela)repartirPesoRestante(r.categorias,totalAntes);
    save();track('eliminar_categoria');closeModal();renderRamo();
    if(typeof renderAgenda==='function')renderAgenda();
    if(typeof renderHome==='function')renderHome();
    showToast('Evaluación eliminada');
  },{focusCancel:true});
}
function deleteNota(catId,notaId){
  const r=S.ramos.find(x=>x.id===currentRamoId);const cat=r.categorias.find(c=>c.id===catId);
  cat.notas=cat.notas.filter(n=>n.id!==notaId);save();renderRamo();vibrar('borrar');
}
