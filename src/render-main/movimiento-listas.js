// ─── LISTAS QUE CAMBIAN ────────────────────────────────────────────────────
// Al plegar una evaluación, descartar una tarjeta o cambiar el orden de los
// ramos, lo de abajo saltaba a su lugar nuevo en un cuadro y se perdía de vista
// qué se había movido. Acá cada elemento parte desde donde estaba y se desliza
// a donde quedó (solo `transform`: el diseño ya está en su estado final, así que
// un toque a mitad de camino funciona). Con movimiento reducido no se desliza.
const LISTAS_QUE_SE_MUEVEN=':scope>*,:scope>*>*,#home-ramos>*,#cat-list>*,.ficha-serie-lista>*,.hist-card';
function claveEnLista(el){
  if(el.dataset.ramoId)return 'r'+el.dataset.ramoId;
  if(el.dataset.fichaCategoria)return 'c'+el.dataset.fichaCategoria;
  // Lo que se vuelve a dibujar entero se reconoce por su lugar en la lista.
  const caja=el.closest('#cat-list,#stats-body');
  return caja&&caja!==el?el.className+[...el.parentElement.children].indexOf(el):el;
}
function curvaMovimiento(duracion){
  const css=getComputedStyle(document.documentElement);
  return {duration:parseFloat(css.getPropertyValue(duracion))||220,easing:css.getPropertyValue('--ease-out').trim()||'ease-out'};
}
// `ancla`: cualquier elemento de la pantalla que cambia. `cambio` la modifica.
function deslizarCambio(ancla,cambio){
  const raiz=ancla&&typeof ancla.closest==='function'?ancla.closest('.scroll'):null;
  if(!raiz||typeof raiz.animate!=='function'||movimientoReducido())return cambio();
  const lista=()=>[...raiz.querySelectorAll(LISTAS_QUE_SE_MUEVEN)];
  const antes=new Map(lista().map(el=>[claveEnLista(el),el.getBoundingClientRect()]));
  const resultado=cambio();
  const nodos=lista();
  nodos.forEach(el=>el.getAnimations().forEach(a=>{if(a.id==='de-lugar')a.cancel();}));
  const ahora=nodos.map(el=>el.getBoundingClientRect()),corrido=new Map(),curva=curvaMovimiento('--motion-base');
  nodos.forEach((el,i)=>{
    const a=antes.get(claveEnLista(el)),b=ahora[i];
    if(!a||!a.height||!b.height)return;
    // Si la caja que lo contiene ya se desliza, solo se mueve la diferencia.
    let dx=a.left-b.left,dy=a.top-b.top,padre=el.parentElement;
    while(padre&&padre!==raiz&&!corrido.has(padre))padre=padre.parentElement;
    const p=corrido.get(padre)||[0,0];corrido.set(el,[dx,dy]);dx-=p[0];dy-=p[1];
    if(Math.abs(dx)<1&&Math.abs(dy)<1)return;
    if(Math.min(a.top,b.top)>innerHeight||Math.max(a.bottom,b.bottom)<0)return;
    el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{...curva,id:'de-lugar'});
  });
  return resultado;
}
function moviendoseDeLugar(el){return typeof el.getAnimations==='function'&&el.getAnimations().some(a=>a.id==='de-lugar');}
// Plegar y desplegar redibuja la pantalla: el botón que se tocó ya no existe,
// así que se busca de nuevo para girar su flecha y mostrar lo que se abrió.
// `guardado`: cómo estaba según la app, por si la cabecera no está dibujada.
function plegarEnLista(cabecera,guardado,cambio){
  const antes=cabecera(),abierto=antes?antes.getAttribute('aria-expanded')==='true':!!guardado;
  deslizarCambio(antes,()=>cambio(!abierto));
  const hd=cabecera();
  if(!hd||hd===antes||typeof hd.animate!=='function')return;
  if(antes.contains(document.activeElement)||document.activeElement===document.body)hd.focus({preventScroll:true});
  if(movimientoReducido())return;
  hd.querySelector('.ic-despliegue')?.animate([{transform:`rotate(${abierto?180:0}deg)`},{transform:`rotate(${abierto?0:180}deg)`}],curvaMovimiento('--motion-base'));
  if(!abierto)hd.parentElement.querySelector('.eval-group-body,.hist-body')?.animate([{opacity:0},{opacity:1}],curvaMovimiento('--motion-base'));
}
// La tarjeta que se arrastra vuelve a la lista en vez de desaparecer en el aire.
function soltarEnLugar(copia,fila,listo){
  const fin=()=>{copia.remove();listo();};
  if(typeof copia.animate!=='function'||movimientoReducido())return fin();
  const a=copia.getBoundingClientRect(),b=fila.getBoundingClientRect();
  const anim=copia.animate([{transform:`translate(${b.left-a.left}px,${b.top-a.top}px)`}],curvaMovimiento('--motion-fast'));
  anim.onfinish=anim.oncancel=fin;
}
