// La puerta del Wrapped en Inicio. Vive en render-main.js porque se pinta al
// abrir la app; la presentación, la música, la hoja y el compartir van en
// wrapped.js (src/wrapped/), que se baja recién al abrirlo. Al llegar, sus
// funciones de verdad reemplazan las dos entradas de acá.
//
// El estado de la presentación abierta: lo lee la tarjeta (para cerrarla si
// el semestre cambia) y la app nativa (experiencia-nativa.js). Mientras sea
// null, wrapped.js puede no haber llegado.
let _wrapped=null,_wrappedAbriendo=false,_wrappedVentanaTimer=null;
function abrirWrapped(...a){return llamarDiferido('wrapped.js',abrirWrapped,a);}
function abrirWrappedVistaPrevia(...a){return llamarDiferido('wrapped.js',abrirWrappedVistaPrevia,a);}
// Al volver a la app, la tarjeta se reevalúa (la sorpresa no queda fuera de
// fecha). La historia abierta se pausa y sigue en wrapped.js.
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible')renderWrappedHome();
});

// Tres casos: todo listo, falta poco en un ramo, o faltan notas en varios.
// «Revisa las ponderaciones…» no es una nota: ese ramo se nombra para revisar.
// Lucas, 9-dic-2026: mientras falten notas, la tarjeta anticipa una sorpresa
// (sin decir qué es) y abajo dice qué falta. Igual en la app y en la web.
const TITULO_SORPRESA_WRAPPED='Completa todas tus notas para una sorpresa';
function textoCierreWrappedHome(estado){
  if(estado.listo)return {titulo:'Tu hoja está completa',detalle:`Ya están todas tus notas de ${String(estado.label).replace(/-/g,"\u2011")}. Tus ramos y notas se conservan.`,boton:'Semestre terminado'};
  const p=estado.pendientes;
  if(p.length===1){
    const notas=p[0].evaluaciones.filter(e=>!/^Revisa /.test(e)).length;
    const falta=notas===1?`Te falta una nota en ${p[0].nombre}.`:notas>1?`Te faltan ${notas} notas en ${p[0].nombre}.`:`Revisa ${p[0].nombre}.`;
    return {titulo:TITULO_SORPRESA_WRAPPED,detalle:falta,boton:'Completar notas'};
  }
  return {titulo:TITULO_SORPRESA_WRAPPED,detalle:`Te faltan notas en ${p.length} ramos.`,boton:'Ver qué falta'};
}
// En la web el Wrapped no se abre: la misma tarjeta invita a verlo en la app.
// En el teléfono, solo su tienda; en computador, las dos. Los logos son los
// badges oficiales en español de Apple y Google (marcas/), sin modificar.
function pintarWrappedWebHome(caja,estado){
  if(!estado.listo){pintarWrappedWebPendiente(caja,estado);return;}
  const plataforma=plataformaTiendaWrapped();
  const clave=JSON.stringify(['web',estado.label,plataforma]);
  if(caja.innerHTML&&caja.dataset.estado===clave)return;
  caja.dataset.estado=clave;
  const tiendas=[
    ['ios',WRAPPED_TIENDA_IOS,'App Store','marcas/app-store-es.svg','Descargar en el App Store',144],
    ['android',WRAPPED_TIENDA_ANDROID,'Play Store','marcas/google-play-es.png','Descargar en Google Play',161],
  ].filter(t=>t[1]&&(!plataforma||t[0]===plataforma));
  const disponible='Ya disponible en '+tiendas.map(t=>'la '+t[2]).join(' y en ');
  const badges=tiendas.map(([id,url,,img,alt,ancho])=>`<a class="home-wrapped-badge" data-tienda="${id}" href="${esc(url)}" target="_blank" rel="noopener"><img src="${img}" alt="${esc(alt)}" width="${ancho}" height="48"></a>`).join('');
  caja.innerHTML=`<div class="home-wrapped-texto">
      <span class="home-wrapped-k">Cierre del semestre</span>
      <strong>Tu Wrapped está en la app</strong>
      <small>Tu semestre en historias se ve en la app de GradeHub, con las mismas notas que tienes acá.</small>
    </div>
    <div class="home-wrapped-pila" aria-hidden="true"><i></i><i></i><i></i><b>${esc(estado.label)}</b></div>
    <div class="home-wrapped-tiendas"><span class="home-wrapped-disponible">${esc(disponible)}</span>${badges}</div>`;
  caja.querySelectorAll('.home-wrapped-badge').forEach(a=>a.addEventListener('click',()=>track('wrapped_tienda',{tienda:a.dataset.tienda})));
}
// Lucas, 9-dic-2026: a quien le faltan notas, la web le anticipa una sorpresa
// sin decir qué es; con todas las notas recién aparece la invitación a la app.
function pintarWrappedWebPendiente(caja,estado){
  const falta=textoCierreWrappedHome(estado);
  const clave=JSON.stringify(['web-pendiente',estado.label,falta.detalle]);
  if(caja.innerHTML&&caja.dataset.estado===clave)return;
  caja.dataset.estado=clave;
  caja.innerHTML=`<div class="home-wrapped-texto">
      <span class="home-wrapped-k">Cierre del semestre</span>
      <strong>${esc(falta.titulo)}</strong>
      <small>${esc(falta.detalle)} La sorpresa se abre en la app de GradeHub.</small>
      <button id="home-wrapped-btn" type="button" data-etiqueta="${esc(falta.boton)}"><span>${esc(falta.boton)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>
    </div>
    <div class="home-wrapped-pila" aria-hidden="true"><i></i><i></i><i></i><b>${esc(estado.label)}</b></div>`;
  caja.querySelector('#home-wrapped-btn').addEventListener('click',()=>{
    const base=wrappedDisponible()&&ramosWrapped();if(!base)return;
    const cierre=cierreWrapped(base);if(cierre.listo){renderWrappedHome();return;}
    revisarCierreWrapped(base,cierre);
  });
}
function renderWrappedHome(){
  clearTimeout(_wrappedVentanaTimer);
  renderCierreSemestreHome();
  const caja=document.getElementById('home-wrapped');
  if(!caja)return;
  if(ramosWrapped())_wrappedVentanaTimer=setTimeout(renderWrappedHome,60000-Date.now()%60000);
  // En Node (los tests) el reloj del minuto mantenía vivo el proceso y la suite
  // no terminaba. `unref` no existe en el navegador, donde todo sigue igual.
  if(_wrappedVentanaTimer&&typeof _wrappedVentanaTimer.unref==='function')_wrappedVentanaTimer.unref();
  if(_wrapped&&!_wrapped.vistaPrevia&&!contextoWrappedVigente(_wrapped))cerrarWrapped(true);
  const estado=estadoCierreWrapped();
  if(!estado){caja.style.display='none';caja.innerHTML='';delete caja.dataset.estado;if(_wrapped&&!_wrapped.vistaPrevia)cerrarWrapped(true);return;}
  caja.style.display='grid';
  // Quien ya lo vio (en la app) tampoco ve en la web la invitación a verlo.
  if(!wrappedEnEsteDispositivo()){
    if(wrappedYaVisto()){caja.style.display='none';caja.innerHTML='';delete caja.dataset.estado;return;}
    consultarWrappedVistoServidor();pintarWrappedWebHome(caja,estado);return;
  }
  // Quien ya lo vio no lo tiene más en Inicio: vuelve a verlo desde Perfil.
  // No se cierra el Wrapped abierto: la marca se pone justo al abrirlo.
  if(wrappedYaVisto()){caja.style.display='none';caja.innerHTML='';delete caja.dataset.estado;return;}
  // La tarjeta dice cuánto falta antes de tocar nada: así se sabe que hay que
  // poner la última nota, sin anticipar qué viene después (es sorpresa).
  const texto=textoCierreWrappedHome(estado);
  // Conservar el botón y su foco mientras nada cambie. El reloj del minuto no
  // debe quitarlo bajo el dedo ni desconectar el foco de vuelta del modal.
  const clave=JSON.stringify([estado.label,texto]);
  if(caja.innerHTML&&caja.dataset.estado===clave)return;
  caja.dataset.estado=clave;
  caja.innerHTML=`<div class="home-wrapped-texto">
      <span class="home-wrapped-k">Cierre del semestre</span>
      <strong>${esc(texto.titulo)}</strong>
      <small>${esc(texto.detalle)}</small>
      <button id="home-wrapped-btn" type="button" data-etiqueta="${esc(texto.boton)}"><span>${esc(texto.boton)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>
    </div>
    <div class="home-wrapped-pila" aria-hidden="true"><i></i><i></i><i></i><b>${esc(estado.label)}</b></div>`;
  // Quien ve la tarjeta va a abrirlo: se baja ya, para que el toque abra al
  // tiro y la música parta con el gesto (Safari la bloquea si no).
  cargarBundleDiferido('wrapped.js');
  document.getElementById('home-wrapped-btn').addEventListener('click',abrirWrapped);
}

// Docente por sección: adaptación acotada del draft #445. Sin persistencia local.
