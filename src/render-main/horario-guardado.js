// Guardar un horario nuevo: la semana se achica y viaja hasta donde quedó (Lucas, 2026-12-31).
// En el computador es la pestaña de su plan; en el teléfono, el aviso que dice su nombre. Es una
// copia: el horario de verdad sigue en su lugar y se puede tocar mientras tanto.
function horarioGuardado(id){
  const grilla=[...document.querySelectorAll('.px-grilla')].find(g=>g.offsetParent),de=grilla?.getBoundingClientRect();
  if(!de||typeof grilla.animate!=='function'||movimientoReducido()||de.bottom<0||de.top>innerHeight)return;
  const copia=grilla.cloneNode(true);
  copia.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
  copia.removeAttribute('id');copia.setAttribute('aria-hidden','true');copia.inert=true;
  // Los colores del bloque dependen de la caja donde vive: la copia se los lleva puestos.
  const bloques=copia.querySelectorAll('.px-bloque,.px-bloque *');
  grilla.querySelectorAll('.px-bloque,.px-bloque *').forEach((x,i)=>{const e=getComputedStyle(x);for(const q of ['backgroundColor','boxShadow','padding','fontSize'])bloques[i].style[q]=e[q];});
  let caja=grilla,fondo='';
  while(caja&&/^(|transparent|rgba\(.*, 0\))$/.test(fondo)){fondo=getComputedStyle(caja).backgroundColor;caja=caja.parentElement;}
  // Bajo el aviso (500), para que la semana se meta detrás de él.
  Object.assign(copia.style,{position:'fixed',left:de.left+'px',top:de.top+'px',width:de.width+'px',height:de.height+'px',margin:'0',zIndex:'499',pointerEvents:'none',transformOrigin:'0 0',background:fondo,borderRadius:'14px',boxShadow:'0 10px 30px rgba(0,0,0,.2)',willChange:'transform,opacity'});
  // La pantalla se repinta justo después de guardar: el destino se busca con eso ya hecho.
  requestAnimationFrame(()=>{
    const pestana=[...document.querySelectorAll('#px-planes [data-bar="plan"]')].find(x=>x.dataset.id===String(id)&&x.offsetParent);
    const destino=pestana||document.getElementById('toast'),a=destino?.getBoundingClientRect();
    if(!a?.width)return;
    const k=Math.min(a.height/de.height,a.width/de.width),x=a.left+a.width/2-de.left-de.width*k/2,y=a.top+a.height/2-de.top-de.height*k/2;
    const {duration}=curvaMovimiento('--motion-screen');
    document.body.append(copia);
    // Parte y llega suave, porque va de un lugar a otro de la misma pantalla.
    const viaje=copia.animate([{transform:'none',opacity:1},{opacity:1,offset:.93},{transform:`translate(${x}px,${y}px) scale(${k})`,opacity:0}],{duration:duration*1.7,easing:'cubic-bezier(.5,0,.2,1)',fill:'both'});
    viaje.onfinish=viaje.oncancel=()=>{copia.remove();if(pestana?.isConnected)pestana.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],curvaMovimiento('--motion-screen'));};
  });
}
