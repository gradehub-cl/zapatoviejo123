// Aceptar a alguien: tu inicial cruza la fila y queda junto a la suya, y al irse la
// solicitud se dice qué ramos comparten (Lucas, 2026-12-31). Antes solo salía un aviso.
function animarAmistad(fila){
  const suyo=fila?.querySelector('.amigo-avatar'),boton=fila?.querySelector('[data-amigos="aceptar"]'),texto=fila?.querySelector('.amigo-texto');
  if(!suyo||!boton||!texto||typeof suyo.animate!=='function'||movimientoReducido())return null;
  const largo=curvaMovimiento('--motion-screen'),corto=curvaMovimiento('--motion-fast'),caja=suyo.getBoundingClientRect(),desde=boton.getBoundingClientRect();
  const mio=suyo.cloneNode(false),x=Math.round(caja.width*.7),quedar=(el,cuadros,curva)=>el.animate(cuadros,{...curva,fill:'both'});
  mio.className='amigo-avatar';mio.textContent=(String(S.userName||'').trim()[0]||'T').toUpperCase();
  // Flota sobre la fila: no la agranda ni mueve lo demás. El borde lo separa del otro.
  Object.assign(mio.style,{position:'absolute',margin:'0',zIndex:'1',background:'var(--primary)',color:'var(--primary-fg)',borderColor:'transparent',boxShadow:`0 0 0 2px ${getComputedStyle(fila.closest('.grupo-celdas')||fila).backgroundColor}`});
  if(getComputedStyle(fila).position==='static')fila.style.position='relative';
  mio.style.left=suyo.offsetLeft+'px';mio.style.top=suyo.offsetTop+'px';
  fila.append(mio);fila.inert=true;
  quedar(fila.querySelector('.amigo-acciones'),[{opacity:1},{opacity:0}],corto);
  // Primero cruza por la línea de los botones y después sube: así no pasa por encima del nombre.
  const dx=desde.left+desde.width/2-caja.left-caja.width/2,dy=desde.top+desde.height/2-caja.top-caja.height/2;
  quedar(mio,[{transform:`translate(${dx}px,${dy}px) scale(.7)`,opacity:0},{transform:`translate(${dx*.75+x*.25}px,${dy}px)`,opacity:1,offset:.2},{transform:`translate(${x}px,${dy*.7}px)`,offset:.6},{transform:`translateX(${x}px)`,opacity:1}],{...largo,duration:largo.duration*1.6});
  quedar(texto,[{transform:'none'},{transform:`translateX(${x}px)`}],largo);
  const dice=texto.querySelector('small');if(dice)dice.textContent='Ahora son amigos';
  return new Promise(f=>setTimeout(f,1150));
}
function textoAmistad(a,nombre){
  const comun=a?ramosEnComunAmigo(a,amigosHorariosCache.get(a.id)):[];
  return !comun.length?`Ahora son amigos con ${nombre}`
    :`${(a.nombre||'').trim()||nombre} y tú tienen ${comun[0].nombre}${comun.length>1?` y ${comun.length-1} ramo${comun.length>2?'s':''} más`:''} en común`;
}
// Se llama con la amistad ya aceptada en el servidor.
async function amistadNueva(id,nombre){
  const fila=document.querySelector(`.amigos-solicitudes [data-amigos="aceptar"][data-id="${CSS.escape(String(id))}"]`)?.closest('li'),espera=animarAmistad(fila);
  if(espera){
    await espera;
    if(fila.isConnected)deslizarCambio(fila,()=>{const seccion=fila.closest('section.amigos-solicitudes-seccion');(seccion&&seccion.querySelectorAll('li:not([hidden])').length<2?seccion:fila).hidden=true;});
  }
  await refrescarAmigos();
  const a=(amigosListaCache||[]).find(x=>x.id===id&&x.estado==='amigos');
  showToast(textoAmistad(a,nombre),false,a&&espera?{etiqueta:'Ver',alTocar:()=>abrirAmigo(id)}:null);
}
