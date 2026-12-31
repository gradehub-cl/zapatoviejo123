// Poner una fecha: la hojita del calendario queda en el aire mientras baja la hoja y vuela
// hasta la evaluación que cambió. Si su fila no está a la vista (plegada, u otra pestaña), va
// al aviso. Es una copia: no se toca ni se lee.
// Se llama antes de guardar; lo que devuelve se llama con la Agenda ya pintada y entrega el
// texto del aviso, que dice en qué día quedó.
function fechaASuLugar(){
  const leer=()=>new Map(agendaEvents().map(e=>[agendaEventoKey(e),e])),antes=leer();
  const campos=[...document.querySelectorAll('#modal-content input[type=date]')].map(c=>[c.value,c.getBoundingClientRect()]);
  return ()=>{
    const ahora=leer(),nuevas=[...ahora].filter(([k,e])=>e.fecha&&antes.get(k)?.fecha!==e.fecha);
    if(!nuevas.length)return [...antes.keys()].some(k=>!ahora.has(k))?'Quedó sin fecha':'';
    if(!movimientoReducido())nuevas.slice(0,3).forEach(([k,e],i)=>volarFecha(k,e,campos.find(c=>c[0]===e.fecha)?.[1],i*70));
    if(nuevas.length>1)return `${nuevas.length} fechas guardadas`;
    const e=nuevas[0][1],f=formatEventDate(e.fecha);
    return `Quedó el ${f.dow} ${f.day} ${f.mon}, ${cuandoTexto(diasHasta(e.fecha)).toLowerCase()}`;
  };
}
function volarFecha(clave,e,campo,espera){
  if(!campo?.width||typeof document.body.animate!=='function')return;
  const f=formatEventDate(e.fecha),h=document.createElement('div');
  h.setAttribute('aria-hidden','true');h.inert=true;
  h.innerHTML=`<b style="display:block;background:${esc(e.ramo.color||'var(--primary)')};height:9px"></b><span style="display:block;font-size:1.375rem;font-weight:700;line-height:1;margin-top:7px">${f.day}</span><span style="font-size:.75rem;color:var(--fg2)">${f.mon}</span>`;
  const x=campo.left+Math.min(campo.width/2,90)-26,y=campo.top+campo.height/2-29;
  Object.assign(h.style,{position:'fixed',left:x+'px',top:y+'px',width:'52px',height:'58px',zIndex:'499',pointerEvents:'none',textAlign:'center',overflow:'hidden',borderRadius:'10px',background:'var(--card)',color:'var(--fg)',fontVariantNumeric:'tabular-nums',boxShadow:'0 0 0 1px var(--border),0 8px 22px rgba(0,0,0,.22)'});
  document.body.append(h);
  const {duration,easing}=curvaMovimiento('--motion-screen');
  h.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:duration*.6,easing,delay:espera,fill:'backwards'});
  // Recién ahí la lista terminó de acomodarse y se sabe dónde quedó.
  setTimeout(()=>{
    const fila=[...document.querySelectorAll(`#agenda-body [data-agenda-key="${clave}"]:not([inert])`)].find(n=>n.offsetParent);
    const dia=fila?.querySelector('.ag-priority-date,.ag-row-when'),a=dia?.getBoundingClientRect(),tapa=document.querySelector('.tabbar,#tabbar')?.getBoundingClientRect().top||innerHeight;
    const cabe=a&&a.width&&a.top>0&&a.bottom<Math.min(innerHeight,tapa),t=cabe?a:document.getElementById('toast').getBoundingClientRect();
    if(!t.width)return h.remove();
    const k=Math.min(1,Math.max(.35,t.height/58)),dx=t.left+(cabe?22:t.width/2)-x-26,dy=t.top+t.height/2-y-29;
    const viaje=h.animate([{transform:'none',opacity:1},{opacity:1,offset:.8},{transform:`translate(${dx}px,${dy}px) scale(${k})`,opacity:0}],{duration:duration*1.3,easing:'cubic-bezier(.5,0,.2,1)',fill:'both'});
    viaje.onfinish=viaje.oncancel=()=>{h.remove();if(cabe&&dia.isConnected){dia.style.transformOrigin='0 50%';dia.animate([{transform:'none'},{transform:'scale(1.08)'},{transform:'none'}],curvaMovimiento('--motion-screen'));}};
  },duration*.9+espera);
}
