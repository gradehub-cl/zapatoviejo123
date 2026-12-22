

// ─── Compartir: la hoja de respuestas como imagen de historia (1080×1920) ───
// Medido el 22-12-2026: el 80 % termina el Wrapped y el 3 % lo comparte. La
// imagen anterior era papel sobre papel, con un tercio vacío. Ahora la hoja va
// sobre un color, el apodo ocupa el ancho y cada nota es una burbuja del color
// de su ramo, así que también se ve llena con pocos datos.
// Todo lo importante va entre 250 y 1700 px: arriba Instagram pone su barra.
// Cada historia se comparte con su leyenda pública; la final, con la hoja
// completa (`s.hoja`, #1409). Nunca lleva el nombre ni el correo de la persona,
// ni nombres de evaluaciones, ni qué nota es cada burbuja.
function textoPlano(html){return new DOMParser().parseFromString(`<p>${html}</p>`,'text/html').body.textContent||'';}
async function imagenWrapped(s,conPromedio=false){
  const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const ctx=cv.getContext('2d');
  const PAPEL='#F3EFE4',CUADRO='#D9D3C3',GRAFITO='#1D1D1F',GRIS='#4A4740';
  const h=s.hoja,p=h&&h.personalidad,ACENTO=HOJA_ACENTOS[p?Math.max(0,'ABCDE'.indexOf(p.letra)):s.tipo==='goma'?3:s.fraccion?2:4];
  const fuente=(peso,px)=>`${peso} ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",system-ui,sans-serif`;
  const texto=(t,x,y,peso,px,color=GRAFITO,alinear='left')=>{ctx.fillStyle=color;ctx.font=fuente(peso,px);ctx.textAlign=alinear;ctx.fillText(t,x,y);ctx.textAlign='left';};
  const medir=(t,peso,px)=>{ctx.font=fuente(peso,px);return ctx.measureText(t).width;};
  const linea=(x1,y1,x2,y2,ancho)=>{ctx.strokeStyle=GRAFITO;ctx.lineWidth=ancho;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
  const burbuja=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle=GRAFITO;if(color){ctx.fillStyle=color;ctx.fill();}ctx.stroke();};
  // El resaltador: un trazo ondulado detrás de la mitad inferior del texto.
  const marca=(x,y,ancho,px,color)=>{
    ctx.save();ctx.globalCompositeOperation='multiply';ctx.strokeStyle=color;ctx.lineWidth=px*.5;ctx.lineCap='butt';
    const yy=y-px*.2;ctx.beginPath();ctx.moveTo(x-12,yy+3);
    ctx.quadraticCurveTo(x+ancho*.25,yy-6,x+ancho*.5,yy+2);ctx.quadraticCurveTo(x+ancho*.75,yy+8,x+ancho+12,yy-2);
    ctx.stroke();ctx.restore();
  };
  const X=96,D=W-96,ANCHO=D-X,ARRIBA=200,ABAJO=1720;
  const partir=(cadena,peso,px)=>{
    const lineas=[''];
    for(const palabra of cadena.split(' ')){
      const i=lineas.length-1,unida=[lineas[i],palabra].filter(Boolean).join(' ');
      if(lineas[i]&&medir(unida,peso,px)>ANCHO)lineas.push(palabra);else lineas[i]=unida;
    }
    return lineas;
  };
  // El tamaño más grande con que el texto cabe en el ancho y en `max` líneas.
  const ajustar=(t,peso,px,max)=>{
    let l=partir(t,peso,px);
    while(px>48&&(l.length>max||l.some(x=>medir(x,peso,px)>ANCHO))){px-=8;l=partir(t,peso,px);}
    return {l,px};
  };
  // El fondo de color y dos hojas: la de atrás, girada, da la profundidad.
  ctx.fillStyle=ACENTO;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,(ARRIBA+ABAJO)/2);ctx.rotate(-.03);ctx.fillStyle=GRAFITO;ctx.fillRect(-490,(ARRIBA-ABAJO)/2,980,ABAJO-ARRIBA);ctx.restore();
  ctx.fillStyle=PAPEL;ctx.fillRect(48,ARRIBA,W-96,ABAJO-ARRIBA);
  ctx.fillStyle=CUADRO;
  for(let i=120;i<W-48;i+=72)ctx.fillRect(i,ARRIBA,2,ABAJO-ARRIBA);
  for(let j=ARRIBA+72;j<ABAJO;j+=72)ctx.fillRect(48,j,W-96,2);
  // Encabezado: «HOJA DE RESPUESTAS» y la marca, con doble raya debajo.
  texto('HOJA DE RESPUESTAS',X,298,800,40);
  texto('GradeHub',D,298,700,36,GRAFITO,'right');
  // El logo va pegado a la izquierda del nombre, sobre su línea de base y
  // justo bajo la zona segura (250 px): el texto ya está medido con su fuente.
  logoWrapped(ctx,D-ctx.measureText('GradeHub').width-14,298,48);
  linea(X,330,D,330,2);linea(X,338,D,338,2);
  // La hoja se arma por bloques; lo que sobra de alto se reparte entre ellos,
  // para que no quede un hueco al final cuando hay pocos datos.
  const bloques=[],bloque=(alto,pintar)=>bloques.push({alto,pintar});
  const etiqueta=(t,y)=>texto(t,X,y+34,600,36,GRIS);
  const titular=(rotulo,dato,px,max,frase,burbujas)=>{
    const t=ajustar(dato,900,px,max),f=frase?partir(frase,500,42):[],alto=t.px*1.02,sobre=burbujas?186:76;
    bloque(sobre+alto*t.l.length+(f.length?24+f.length*60:0),y=>{
      etiqueta(rotulo,y);
      if(burbujas)[...'ABCDE'].forEach((l,i)=>{const llena=l===burbujas;burbuja(X+38+i*98,y+110,36,llena?GRAFITO:'');texto(l,X+38+i*98,y+122,700,34,llena?PAPEL:GRAFITO,'center');});
      t.l.forEach((l,i)=>{const yy=y+sobre+alto*i+t.px*.8;marca(X,yy,medir(l,900,t.px),t.px,ACENTO);texto(l,X-t.px*.03,yy,900,t.px);});
      f.forEach((l,i)=>texto(l,X,y+sobre+alto*t.l.length+66+i*60,500,42));
    });
  };
  // El timbre: doble anillo, el texto alrededor y la tinta gastada.
  const timbre=(cx,cy,r)=>{
    ctx.save();ctx.translate(cx,cy);ctx.scale(r/128,r/128);r=128;ctx.rotate(-12*Math.PI/180);ctx.globalAlpha=.9;ctx.strokeStyle=ctx.fillStyle='#2F45C4';
    ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,r*.95,0,Math.PI*2);ctx.stroke();
    ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r*.66,0,Math.PI*2);ctx.stroke();
    const anillo=`★ MEJOR NOTA ★ ${WRAPPED_PERIODO} ★ `;
    ctx.font=fuente(800,20);ctx.textAlign='center';
    [...anillo].forEach((c,i)=>{ctx.save();ctx.rotate(i/anillo.length*Math.PI*2);ctx.fillText(c,0,-r*.76);ctx.restore();});
    ctx.font=fuente(900,58);ctx.fillText('Nº 1',0,20);ctx.textAlign='left';
    let t=7;const azar=()=>((t=(t*9301+49297)%233280)/233280);
    ctx.fillStyle=PAPEL;ctx.globalAlpha=1;
    for(let i=0;i<70;i++){ctx.beginPath();ctx.arc((azar()-.5)*2*r,(azar()-.5)*2*r,1+azar()*3,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  };
  const desde=400,hasta=1556;
  // Con muchos datos el titular cede tamaño hasta que los bloques respiran.
  const armar=px=>{
    bloques.length=0;
    if(p)titular(`${WRAPPED_PERIODO} · ¿Qué tipo de estudiante fuiste?`,textoPlano(p.nombre),px,3,textoPlano(p.frase||''),p.letra);
    else if(s.tipo==='final')titular(WRAPPED_PERIODO,s.compartible[1],h?px:210,3,h?'':s.compartible[2]);
    else titular(s.compartible[0],s.compartible[1],/\d/.test(s.compartible[1])?460:190,3,s.compartible[2]);
    if(h){
      if(h.mejor)bloque(px*1.45+64,y=>{etiqueta('Mejor nota',y);texto(h.mejor,X-8,y+52+px*1.02,900,px*1.3);timbre(D-120,y+120,120);});
      if(h.estrella){
        const e=ajustar(textoPlano(h.estrella),900,76,2);
        bloque(56+e.l.length*e.px*1.1,y=>{etiqueta('Ramo estrella',y);e.l.forEach((l,i)=>texto(l,X,y+56+e.px*(.86+i*1.1),900,e.px));});
      }
    }
    if(s.puntos&&s.puntos.length){
      // Hasta 60; las filas salen parejas y las burbujas tan grandes como quepan.
      const n=Math.min(s.puntos.length,60),porFila=n<=5?n:Math.max(6,Math.ceil(n/(n<=16?2:n<=33?3:4))),filas=Math.ceil(n/porFila),paso=Math.min(ANCHO/porFila,n<=4?200:150,280/filas),r=paso*.4;
      bloque(64+filas*paso,y=>{etiqueta(s.conteo,y);for(let i=0;i<n;i++)burbuja(X+r+2+i%porFila*paso,y+64+r+2+Math.floor(i/porFila)*paso,r,s.puntos[i]);});
    }
    if(s.tipo==='goma')bloque(420,y=>timbre(D-210,y+210,210));
    if(Number.isFinite(s.fraccion))bloque(70,y=>{
      linea(X,y+30,D,y+30,4);
      for(let i=0;i<=20;i++)linea(X+i*ANCHO/20,y+30,X+i*ANCHO/20,i%5?y+50:y+70,4);
      burbuja(X+ANCHO*s.fraccion,y+30,24,ACENTO);
    });
    // La forma de la remontada, sin ninguna cifra.
    if(s.curva&&s.curva.length>1)bloque(360,y=>{
      const lo=Math.min(...s.curva,4),hi=Math.max(...s.curva,4),yy=v=>y+330-(v-lo)/(hi-lo||1)*300,xx=i=>X+30+i*(ANCHO-60)/(s.curva.length-1);
      for(let x=X;x<D;x+=36)linea(x,yy(4),x+18,yy(4),3);
      ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=GRAFITO;ctx.lineWidth=12;ctx.beginPath();s.curva.forEach((v,i)=>i?ctx.lineTo(xx(i),yy(v)):ctx.moveTo(xx(i),yy(v)));ctx.stroke();ctx.lineCap='butt';
      burbuja(xx(0),yy(s.curva[0]),22,PAPEL);burbuja(xx(s.curva.length-1),yy(s.curva[s.curva.length-1]),30,ACENTO);
    });
    return (hasta-desde-bloques.reduce((a,b)=>a+b.alto,0))/Math.max(bloques.length-1,1);
  };
  let px=170,hueco=armar(px);
  while(hueco<48&&px>96)hueco=armar(px-=8);
  let y=desde;bloques.forEach(b=>{b.pintar(y);y+=b.alto+hueco;});
  linea(X,1604,D,1604,3);
  // Pie: el promedio, solo si la persona lo eligió.
  if(s.tipo==='final'&&conPromedio&&s.big)texto(`Promedio ${s.big}`,X,1670,800,48);
  texto('gradehub.cl',D,1670,800,48,GRAFITO,'right');
  texto('¿Y cómo fue el tuyo?',W/2,1812,800,48,GRAFITO,'center');
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  return blob?new File([blob],'mi-semestre-gradehub.png',{type:'image/png'}):null;
}
// El logo de tres capas, con la geometría y los colores planos de `logo.svg`.
// Se dibuja con trazados y no con `drawImage`: no hay recurso que esperar y el
// lienzo se puede exportar siempre. Va de abajo hacia arriba y cada capa se
// recorta contra el contorno de las que tiene encima, que es lo que hacen las
// máscaras del SVG (por el hueco de una capa no se asoma la de abajo).
// `xDer` es el borde derecho del logo e `yBase` su borde inferior, en el lienzo.
function logoWrapped(ctx,xDer,yBase,alto){
  if(typeof Path2D==='undefined')return;
  const L={
    exterior:'M57 12.20862Q64 8.27112 71 12.20862L111.62912 35.0625Q118.62912 39 111.62912 42.9375L71 65.79138Q64 69.72888 57 65.79138L16.37088 42.9375Q9.37088 39 16.37088 35.0625Z',
    plano:'M57 12.20862Q64 8.27112 71 12.20862L111.62912 35.0625Q118.62912 39 111.62912 42.9375L71 65.79138Q64 69.72888 57 65.79138L16.37088 42.9375Q9.37088 39 16.37088 35.0625Z M62 16.85388Q64 15.72888 66 16.85388L103.37088 37.875Q105.37088 39 103.37088 40.125L66 61.14612Q64 62.27112 62 61.14612L24.62912 40.125Q22.62912 39 24.62912 37.875Z',
    capas:['#A6A8B1','#2DD4BF','#A78BFA'],paso:25,
    // Caja del dibujo en unidades del SVG, sin el desplazamiento del grupo.
    derecha:115.12912,arriba:10.23987,abajo:117.76013
  };
  const e=alto/(L.abajo-L.arriba);
  const plano=new Path2D(L.plano),fuera=new Path2D('M-128 -128H256V256H-128Z'+L.exterior);
  ctx.save();ctx.translate(xDer-L.derecha*e,yBase-L.abajo*e);ctx.scale(e,e);
  for(let i=L.capas.length-1;i>=0;i--){
    ctx.save();
    for(let j=0;j<i;j++){ctx.translate(0,L.paso*j);ctx.clip(fuera,'evenodd');ctx.translate(0,-L.paso*j);}
    ctx.translate(0,L.paso*i);ctx.fillStyle=L.capas[i];ctx.fill(plano,'evenodd');
    ctx.restore();
  }
  ctx.restore();
}
// «1 nota anotada» / «12 notas anotadas»; corto, para el pie con promedio:
// «1 nota» / «12 notas». Igual que la lámina (wrapped-datos.js).
function textoNotasWrapped(n,corto){
  return n+(n===1?' nota':' notas')+(corto?'':n===1?' anotada':' anotadas');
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
  boton.querySelector('span').textContent=listo?(s?.tipo==='final'?'Compartir mi hoja':'Compartir esta historia'):_wrapped.imagenTerminada?'Imagen no disponible':'Preparando imagen…';
  // La vista previa es la misma imagen que se comparte.
  const vista=caja.querySelector('.wrapped-tarjeta');
  if(vista&&listo&&s?.compartible&&_wrapped.vista){
    const h=s.hoja,partes=h?[h.personalidad&&'¿Qué tipo de estudiante fuiste? '+h.personalidad.nombre,h.estrella&&'Ramo estrella: '+h.estrella,
      h.mejor&&'Mejor nota: '+h.mejor,h.notas&&textoNotasWrapped(h.notas)].filter(Boolean):s.compartible;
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
  // Guardar también es llevársela: muchos la suben después desde Fotos.
  if(!_wrapped.vistaPrevia)track('wrapped_guardar',{historia:_wrapped.slides?.[_wrapped.i]?.tipo||'dato'});
  const nativo=pluginCompartirWrapped();
  if(nativo){
    if(!_wrapped.pausa&&_wrapped.slides?.length)pausarWrapped(true);
    return guardarWrappedNativo(nativo,_wrapped);
  }
  guardarArchivo(_wrapped.archivo,_wrapped.archivo.name);
}
async function compartirWrapped(){
  if(!archivoWrappedVigente())return;
  const estado=_wrapped,archivo=estado.archivo;
  if(!estado.vistaPrevia){track('wrapped_share',{historia:estado.slides[estado.i]?.tipo||'dato',promedio:!!estado.conPromedio});estado.compartio=true;registrarWrapped('compartir',estado.i+1,estado.slides.length);}
  const historia=estado.i;
  if(!estado.pausa&&estado.slides?.length)pausarWrapped(true);
  const nativo=pluginCompartirWrapped();
  if(nativo){
    try{
      const base64=await base64ImagenWrapped(estado);
      if(base64){
        const r=await nativo.compartirImagen({base64,nombre:archivo.name});
        // iOS dice si de verdad se envió y a qué app; no a quién.
        if(r&&r.completado&&!estado.vistaPrevia)track('wrapped_compartido',{destino:String(r.destino||'').slice(0,60)});
        return;
      }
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
