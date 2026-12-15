
// ─── Compartir: la hoja de respuestas como imagen de historia (1080×1920) ───
// Se dibuja en un canvas con las medidas de Figma (wrapped-concepto.md, 4b):
// cuadrícula de 72 px, márgenes de 96 px y la zona segura de las historias
// (250 px arriba y 340 px abajo, libres). Cada historia se comparte con su
// leyenda pública; la final, con la hoja completa (`s.hoja`, #1409). Nunca
// lleva el nombre ni el correo de la persona, ni nombres de evaluaciones.
function textoPlano(html){return new DOMParser().parseFromString(`<p>${html}</p>`,'text/html').body.textContent||'';}
async function imagenWrapped(s,conPromedio=false){
  const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const ctx=cv.getContext('2d');
  const PAPEL='#F3EFE4',CUADRO='#D9D3C3',GRAFITO='#1D1D1F',GRIS='#4A4740',NARANJO='#FF9F3A';
  const fuente=(peso,px)=>`${peso} ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",system-ui,sans-serif`;
  const texto=(t,x,y,peso,px,color=GRAFITO,alinear='left')=>{ctx.fillStyle=color;ctx.font=fuente(peso,px);ctx.textAlign=alinear;ctx.fillText(t,x,y);ctx.textAlign='left';};
  const linea=(x1,y1,x2,y2,ancho)=>{ctx.strokeStyle=GRAFITO;ctx.lineWidth=ancho;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
  // El resaltador: un trazo ondulado detrás de la mitad inferior del texto.
  const marca=(x,y,ancho,px,color)=>{
    ctx.save();ctx.globalCompositeOperation='multiply';ctx.strokeStyle=color;ctx.lineWidth=px*.5;ctx.lineCap='butt';
    const yy=y-px*.2;ctx.beginPath();ctx.moveTo(x-12,yy+3);
    ctx.quadraticCurveTo(x+ancho*.25,yy-6,x+ancho*.5,yy+2);ctx.quadraticCurveTo(x+ancho*.75,yy+8,x+ancho+12,yy-2);
    ctx.stroke();ctx.restore();
  };
  ctx.fillStyle=PAPEL;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=CUADRO;
  for(let i=0;i<=W;i+=72)ctx.fillRect(i,0,2,H);
  for(let j=0;j<=H;j+=72)ctx.fillRect(0,j,W,2);
  const X=96,D=W-96,ANCHO=D-X;
  // Encabezado: «HOJA DE RESPUESTAS» y la marca, con doble raya debajo.
  texto('HOJA DE RESPUESTAS',X,298,800,40);
  texto('GradeHub',D,298,700,36,GRAFITO,'right');
  linea(X,330,D,330,2);linea(X,338,D,338,2);
  const etiqueta=(t,y,color=GRIS)=>texto(t,X,y,600,34,color);
  const h=s.hoja;
  if(h){
    const LIMA='#B6F23A';
    const recortar=(t,peso,px,max)=>{ctx.font=fuente(peso,px);let v=t;while(ctx.measureText(v).width>max&&v.length>2)v=v.slice(0,-2)+'…';return v;};
    etiqueta('Periodo',412);texto(WRAPPED_PERIODO,X,484,800,56);linea(X,504,D,504,3);
    let y=598,n=1;
    if(h.personalidad){
      etiqueta(`${n++}. ¿Qué tipo de estudiante fuiste?`,y,GRAFITO);
      'ABCDE'.split('').forEach((l,i)=>{
        const cx=X+36+i*94,cy=y+60,llena=l===h.personalidad.letra;
        ctx.beginPath();ctx.arc(cx,cy,36,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle=GRAFITO;
        if(llena){ctx.fillStyle=GRAFITO;ctx.fill();}ctx.stroke();
        texto(l,cx,cy+12,700,32,llena?PAPEL:GRAFITO,'center');
      });
      const nombre=recortar(textoPlano(h.personalidad.nombre),900,68,ANCHO-40),yb=y+210;
      ctx.font=fuente(900,68);const w=ctx.measureText(nombre).width;
      marca(X,yb,w,68,NARANJO);texto(nombre,X,yb,900,68);
      // El círculo a lápiz alrededor de la respuesta.
      ctx.strokeStyle=GRAFITO;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();
      ctx.moveTo(X+w*.1,yb-86);ctx.quadraticCurveTo(X+w+88,yb-100,X+w+44,yb+16);
      ctx.quadraticCurveTo(X+w*.5,yb+60,X-34,yb+12);ctx.quadraticCurveTo(X-52,yb-82,X+w*.55,yb-94);ctx.stroke();
      y=yb+112;
    }
    if(h.estrella){
      etiqueta(`${n++}. Ramo estrella`,y,GRAFITO);
      const ramo=recortar(textoPlano(h.estrella),900,76,ANCHO),yr=y+100;
      ctx.font=fuente(900,76);marca(X,yr,ctx.measureText(ramo).width,76,LIMA);texto(ramo,X,yr,900,76);
      y=yr+94;
    }
    if(h.mejor){
      etiqueta(`${n++}. Mejor nota`,y,GRAFITO);
      texto(h.mejor,X-8,y+306,900,250);
      // El timbre: doble anillo, el texto alrededor y la tinta gastada.
      const cx=D-135,cy=y+196,r=135;
      ctx.save();ctx.translate(cx,cy);ctx.rotate(-12*Math.PI/180);ctx.globalAlpha=.88;ctx.strokeStyle=GRAFITO;
      ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,r*.95,0,Math.PI*2);ctx.stroke();
      ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r*.66,0,Math.PI*2);ctx.stroke();
      const anillo=`★ MEJOR NOTA ★ ${WRAPPED_PERIODO} ★ `;
      ctx.font=fuente(800,20);ctx.fillStyle=GRAFITO;ctx.textAlign='center';
      [...anillo].forEach((c,i)=>{ctx.save();ctx.rotate(i/anillo.length*Math.PI*2);ctx.fillText(c,0,-r*.78);ctx.restore();});
      ctx.font=fuente(900,58);ctx.fillText('Nº 1',0,20);ctx.textAlign='left';
      let t=7;const azar=()=>((t=(t*9301+49297)%233280)/233280);
      ctx.fillStyle=PAPEL;ctx.globalAlpha=1;
      for(let i=0;i<70;i++){ctx.beginPath();ctx.arc((azar()-.5)*2*r,(azar()-.5)*2*r,1+azar()*3,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    }
  }else{
    const [tema,dato,detalle]=s.compartible;
    etiqueta(WRAPPED_PERIODO,424);
    texto(tema,X,640,700,48);
    const partir=(cadena,peso,px)=>{
      ctx.font=fuente(peso,px);const lineas=[''];
      for(const palabra of cadena.split(' ')){
        const i=lineas.length-1,unida=[lineas[i],palabra].filter(Boolean).join(' ');
        if(lineas[i]&&ctx.measureText(unida).width>ANCHO)lineas.push(palabra);
        else lineas[i]=unida;
      }
      return lineas;
    };
    const lineas=partir(dato,850,100);
    lineas.forEach((linea,i)=>{
      const y=840+i*116;ctx.font=fuente(850,100);
      marca(X,y,ctx.measureText(linea).width,100,NARANJO);texto(linea,X,y,850,100);
    });
    partir(detalle,500,48).forEach((linea,i)=>texto(linea,X,940+lineas.length*116+i*66,500,48));
    // El dibujo usa exclusivamente el mismo dato que se acaba de revelar.
    const burbuja=(x,y,r,llena)=>{
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=GRAFITO;ctx.lineWidth=3;
      if(llena){ctx.fillStyle=GRAFITO;ctx.fill();}ctx.stroke();
    };
    if(Number.isFinite(s.fraccion)){
      linea(X,1400,D,1400,3);
      for(let i=0;i<=20;i++)linea(X+i*ANCHO/20,1400,X+i*ANCHO/20,i%5?1416:1434,3);
      burbuja(X+ANCHO*s.fraccion,1400,15,true);
    }else if(s.marcas){
      const n=Math.min(s.marcas,60),columnas=15;
      for(let i=0;i<Math.ceil(n/columnas)*columnas;i++)
        burbuja(X+18+i%columnas*59,1320+Math.floor(i/columnas)*40,13,i<n);
    }else{
      ctx.save();ctx.translate(D-150,1408);ctx.rotate(-.07);
      linea(-150,-44,150,-44,3);linea(-150,28,150,28,3);
      texto('ARCHIVADO',0,8,800,38,GRAFITO,'center');ctx.restore();
    }
  }
  linea(X,1512,D,1512,3);
  // Pie: el promedio solo si la persona lo eligió, y las notas anotadas.
  const promedio=s.tipo==='final'&&conPromedio&&s.big,notas=h&&h.notas;
  const pie=promedio&&notas?`Promedio ${s.big} · ${notas} notas`:promedio?`Promedio del semestre ${s.big}`:notas?`${notas} notas anotadas`:'';
  if(pie)texto(pie,X,1574,700,36);
  texto('gradehub.cl',D,1574,700,40,GRAFITO,'right');
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  return blob?new File([blob],'mi-semestre-gradehub.png',{type:'image/png'}):null;
}
function ofrecerHistoriaWrapped(s,caja){
  if(!s.compartible)return;
  const detalle=s.tipo==='goma'?'La imagen incluye tu mejor nota, sin identificar el ramo.':'';
  caja.insertAdjacentHTML('beforeend',`${detalle?`<p class="wrapped-pie">${detalle}</p>`:''}<button class="wrapped-compartir historia" type="button" disabled>${ICONO_COMPARTIR}<span>Preparando imagen…</span></button>`);
  prepararImagenWrapped(s);
  actualizarCompartirWrapped();
}
// Preparar fuera del gesto; el toque llama share directamente con un File listo.
function prepararImagenWrapped(s){
  if(_wrapped.imagen)return;
  const estado=_wrapped;
  // Mostrar u ocultar el promedio pide otra imagen: la anterior ya no vale, y
  // no puede llegar tarde y compartirse con la opción contraria.
  const pedido=estado.imagen=imagenWrapped(s,!!estado.conPromedio).catch(()=>null).then(async archivo=>{
    const vista=archivo?await vistaImagenWrapped(archivo):null;
    if(_wrapped!==estado||estado.imagen!==pedido)return;
    estado.archivo=archivo;estado.vista=vista;estado.imagenTerminada=true;actualizarCompartirWrapped();
  });
}
// La vista previa va como `data:`, porque la CSP de `_headers` no permite
// imágenes `blob:`: con un blob la tarjeta salía vacía solo en producción.
function vistaImagenWrapped(archivo){
  return new Promise(listo=>{
    if(typeof FileReader==='undefined')return listo(null);
    const lector=new FileReader();
    lector.onload=()=>listo(lector.result);
    lector.onerror=()=>listo(null);
    lector.readAsDataURL(archivo);
  });
}
// Mostrar u ocultar el promedio vuelve a dibujar la hoja. Apagado por defecto:
// el promedio es íntimo y la tarjeta se comparte igual sin él.
function cambiarPromedioWrapped(si){
  if(!_wrapped)return;
  const estado=_wrapped,s=estado.slides[estado.i];
  if(s.tipo!=='final')return;
  estado.conPromedio=!!si;estado.imagen=null;estado.archivo=null;estado.vista=null;estado.imagenTerminada=false;
  const tarjeta=estado.ov.querySelector('.wrapped-tarjeta');
  if(tarjeta)tarjeta.textContent='Preparando tu hoja…';
  actualizarCompartirWrapped();prepararImagenWrapped(s);
}
function actualizarCompartirWrapped(){
  if(!_wrapped)return;
  const listo=!!_wrapped.archivo,caja=_wrapped.ov.querySelector('.wrapped-slide');
  const boton=caja.querySelector('.wrapped-compartir'),descarga=caja.querySelector('.wrapped-descargar');
  if(!boton)return;
  boton.disabled=!listo;if(descarga)descarga.disabled=!listo;
  const s=_wrapped.slides&&_wrapped.slides[_wrapped.i];
  boton.querySelector('span').textContent=listo?(s?.hoja?'Compartir mi hoja':'Compartir esta historia'):_wrapped.imagenTerminada?'Imagen no disponible':'Preparando imagen…';
  // La vista previa es la misma imagen que se comparte.
  const vista=caja.querySelector('.wrapped-tarjeta');
  if(vista&&listo&&s?.compartible&&_wrapped.vista){
    const h=s.hoja,partes=h?[h.personalidad&&'¿Qué tipo de estudiante fuiste? '+h.personalidad.nombre,h.estrella&&'Ramo estrella: '+h.estrella,
      h.mejor&&'Mejor nota: '+h.mejor,h.notas&&h.notas+' notas anotadas'].filter(Boolean):s.compartible;
    vista.innerHTML=`<img src="${_wrapped.vista}" alt="Tu hoja del semestre: ${esc(textoPlano(partes.join('. '))+(_wrapped.conPromedio&&s.big?'. Promedio '+s.big:''))}" width="1080" height="1920">`;
  }
}
function archivoWrappedVigente(){
  return _wrapped&&_wrapped.archivo&&(_wrapped.vistaPrevia||(wrappedDisponible()&&(!_wrapped.version||contextoWrappedVigente(_wrapped))));
}
// En la app de iPhone, `navigator.share` con archivos no abre la hoja de
// compartir y el enlace `download` no hace nada (WKWebView no descarga): Lucas,
// 14-dic-2026, «no funcionan». Ahí la imagen va al plugin nativo, que abre la
// hoja de iOS o la guarda en Fotos. Una app sin el plugin (build antiguo)
// sigue por el camino web.
function pluginCompartirWrapped(){
  const cap=typeof window!=='undefined'?window.Capacitor:null;
  if(typeof enAppIOS!=='function'||!enAppIOS()||!cap)return null;
  try{return (cap.Plugins&&cap.Plugins.GradeHubCompartir)||null;}catch(e){return null;}
}
async function base64ImagenWrapped(estado){
  return estado.vista||await vistaImagenWrapped(estado.archivo);
}
async function guardarWrappedNativo(plugin,estado){
  try{
    const base64=await base64ImagenWrapped(estado);if(!base64)throw new Error('sin imagen');
    const r=await plugin.guardarImagen({base64});
    if(r&&r.guardada)showToast('Imagen guardada en Fotos');
    else if(r&&r.permiso===false)showToast('Para guardarla, permite agregar a Fotos en Ajustes › GradeHub',true);
    else showToast('No se pudo guardar la imagen',true);
  }catch(e){showToast('No se pudo guardar la imagen',true);}
}
function descargarWrapped(){
  if(!archivoWrappedVigente())return;
  const nativo=pluginCompartirWrapped();
  if(nativo){
    if(!_wrapped.pausa&&_wrapped.slides?.length)pausarWrapped(true);
    return guardarWrappedNativo(nativo,_wrapped);
  }
  const archivo=_wrapped.archivo,a=document.createElement('a'),url=URL.createObjectURL(archivo);
  a.href=url;a.download=archivo.name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function compartirWrapped(){
  if(!archivoWrappedVigente())return;
  const estado=_wrapped,archivo=estado.archivo;
  if(!estado.vistaPrevia){track('wrapped_share',{});registrarWrapped('compartir',estado.i+1,estado.slides.length);}
  const historia=estado.i;
  if(!estado.pausa&&estado.slides?.length)pausarWrapped(true);
  const nativo=pluginCompartirWrapped();
  if(nativo){
    try{
      const base64=await base64ImagenWrapped(estado);
      if(base64){await nativo.compartirImagen({base64,nombre:archivo.name});return;}
    }catch(e){}
    if(_wrapped===estado&&estado.archivo===archivo)return guardarWrappedNativo(nativo,estado);
    return;
  }
  try{
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[archivo]})){
      await navigator.share({files:[archivo],title:'Mi semestre en GradeHub'});
      return;
    }
  }catch(e){if(e&&e.name==='AbortError')return;}
  // Si el navegador rechaza archivos también se puede guardar la historia.
  if(_wrapped===estado&&estado.i===historia&&estado.archivo===archivo)descargarWrapped();
}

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
  if(!wrappedEnEsteDispositivo()){pintarWrappedWebHome(caja,estado);return;}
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
  document.getElementById('home-wrapped-btn').addEventListener('click',abrirWrapped);
}

// Docente por sección: adaptación acotada del draft #445. Sin persistencia local.
