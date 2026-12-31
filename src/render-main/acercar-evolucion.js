// Semana, Mes y Semestre son ventanas de la misma línea: al cambiar de una a otra se acerca o
// se aleja, en vez de saltar a otro dibujo. Así se ve qué pedazo del semestre se está mirando.
// Los puntos que responden al dedo ya están en su lugar final desde el primer cuadro.
function acercarEvolucion(zona,pintar){
  const leer=()=>{
    const g=zona.querySelector('.evolucion-trazado');if(!g)return null;
    const puntos=[...g.querySelectorAll('.evolucion-punto')].map(p=>({clave:p.dataset.lectura,x:parseFloat(p.style.left),y:parseFloat(p.style.top)}));
    return {g,puntos,trazos:[...g.querySelectorAll('.evolucion-area,.evolucion-linea')].map(p=>p.getAttribute('d')),alto:g.offsetHeight,
      actual:g.querySelector('.es-actual'),referencia:parseFloat(g.querySelector('.evolucion-referencia').style.top),
      eje:new Map([...zona.querySelectorAll('.evolucion-eje span')].map(s=>[s.textContent,parseFloat(s.style.top)]))};
  };
  const a=movimientoReducido()?null:leer();
  pintar();
  const b=a&&leer();
  if(!b||typeof b.g.animate!=='function'||a.puntos.length===b.puntos.length)return;
  const acerca=a.puntos.length>b.puntos.length,ancha=acerca?a:b,corta=acerca?b:a,n=corta.puntos.length;
  const desde=ancha.puntos.findIndex(p=>p.clave===corta.puntos[0]?.clave),mismos=ancha.puntos.slice(desde,desde+n);
  if(desde<0||mismos.length<n||mismos.some((p,i)=>p.clave!==corta.puntos[i].clave))return;
  // La ventana corta es la ancha escalada: el horizontal sale de sus puntas y el vertical
  // de los dos puntos más separados.
  const p0=mismos[0],q0=corta.puntos[0];
  const sx=n>1?(corta.puntos[n-1].x-q0.x)/(mismos[n-1].x-p0.x):ancha.puntos.length-1;
  let lejos=0;mismos.forEach((p,i)=>{if(Math.abs(p.y-p0.y)>Math.abs(mismos[lejos].y-p0.y))lejos=i;});
  const alto=mismos[lejos].y-p0.y,sy=Math.abs(alto)>.5?(corta.puntos[lejos].y-q0.y)/alto:1;
  const ventana=`matrix(${sx},0,0,${sy},${q0.x-sx*p0.x},${q0.y-sy*p0.y})`,entera='matrix(1,0,0,1,0,0)';
  const base=curvaMovimiento('--motion-screen'),curva={duration:base.duration*1.5,easing:'cubic-bezier(.4,0,.1,1)'};
  const svg=b.g.querySelector('svg');svg.style.clipPath='inset(-6px -6px 0 0)';
  let fin;
  b.g.querySelectorAll('.evolucion-area,.evolucion-linea').forEach((t,i)=>{
    const propio=b.trazos[i];t.setAttribute('d',ancha.trazos[i]);
    const cuadros=[{transform:acerca?entera:ventana},{transform:acerca?ventana:entera}];
    // Con una sola nota no hay línea: la que queda se desvanece hacia el punto.
    if(n===1){cuadros[acerca?1:0].opacity=0;cuadros[acerca?0:1].opacity=1;}
    fin=t.animate(cuadros,curva);
    fin.finished.then(()=>t.setAttribute('d',propio),()=>{});
  });
  fin?.finished.then(()=>{svg.style.clipPath='';},()=>{});
  const mover=(el,dx,dy)=>el&&el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{...curva,composite:'add'});
  const pasa=(q,r)=>parseFloat(q.style.top)-parseFloat(r.style.top);
  if(a.actual&&b.actual&&a.actual.dataset.lectura===b.actual.dataset.lectura)
    mover(b.actual,(parseFloat(a.actual.style.left)-parseFloat(b.actual.style.left))/100*b.g.offsetWidth,pasa(a.actual,b.actual)/100*b.alto);
  mover(b.g.querySelector('.evolucion-referencia'),0,(a.referencia-b.referencia)/100*b.alto);
  zona.querySelectorAll('.evolucion-eje span').forEach(s=>{
    const antes=a.eje.get(s.textContent);
    if(antes===undefined)s.animate([{opacity:0},{opacity:1}],curva);
    else mover(s,0,(antes-b.eje.get(s.textContent))/100*b.alto);
  });
  zona.querySelector('.stats-evolucion-fechas')?.animate([{opacity:0},{opacity:1}],curva);
}
