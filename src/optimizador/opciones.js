// ─── UN RAMO CON OPCIONES ───────────────────────────────────────────────────
// «De OFG pongo tres y que me arme el mejor horario con alguna» (Lucas,
// 2026-12-31). Los ramos que comparten `o` (proximoUnidades) ocupan un solo lugar:
// el motor prueba con cada uno y toma el que mejor calza. Mientras se eligen
// (`_proximo.armando`), todo lo que se agrega cae ahí: del buscador, de la malla,
// de los OFG por área o de los ramos que ya estaban.
function optNombreUnidad(sigla,p=_proximo){
  const u=proximoUnidades(p).find(x=>x.includes(sigla));
  if(u?.area)return optAreaNombre(u.area);
  return u&&u.length>1?`uno entre ${proximoLista(u)}`:sigla;
}
function optListaHTML(fila){
  const p=_proximo,ramo=s=>p.ramos.find(r=>r.sigla===s),clase=p.paso==='todo'?'am-ramos':'px-ramos';
  const grupo=(o,u)=>{
    const abre=o===p.armando,sueltos=abre?p.ramos.filter(r=>!u.includes(r.sigla)&&!proximoGrupos(p).some(g=>g.includes(r.sigla))&&!(p.rearme?.inscritos||[]).includes(r.sigla)):[];
    const boton=(v,t)=>`<button type="button" class="px-enlace" data-opt-grupo="${v}|${o}">${t}</button>`;
    return `<li class="opt-grupo${abre?' opt-armando':''}"><div class="opt-grupo-cab"><h4 tabindex="-1" class="px-num">${u.length>1?`Tomas uno de estos ${u.length}`:'Ramo con opciones'}</h4>${u.length>1?optSeguroHTML(u[0],p,true):''}</div>
      ${abre?`<p class="px-nota">${u.length>1?'Agrega más o toca «Listo».':'Agrega dos o más, igual que cualquier ramo. Usamos el que mejor calce en tu horario.'}</p>`:''}
      ${u.length?`<ul class="${clase}">${u.map(s=>fila(ramo(s))).join('')}</ul>`:''}
      ${sueltos.length?`<p class="px-label">Usar uno que ya agregaste</p><div class="opt-sueltos">${sueltos.map(r=>`<button type="button" class="px-aj-op px-num" data-opt-grupo="usar|${esc(r.sigla)}" aria-label="Usar ${esc(r.nombre||r.sigla)} como opción">${esc(r.sigla)}</button>`).join('')}</div>`:''}
      ${abre?`${optOfgHTML({bloques:[]},proximoPeriodo(),true)}<button type="button" class="btn-cancel opt-boton" data-opt-grupo="listo">Listo</button>`
        :`<div class="opt-grupo-pie">${boton('abrir','Agregar opción')}${boton('separar','Tomarlos todos')}</div>`}</li>`;
  };
  // El que se está llenando va primero, junto al buscador.
  const mio=p.armando?p.ramos.filter(r=>r.o===p.armando).map(r=>r.sigla):[];
  return (p.armando?grupo(p.armando,mio):'')+proximoUnidades(p).filter(u=>!u.area&&(!p.armando||!mio.includes(u[0]))).map(u=>u.length>1?grupo(ramo(u[0]).o,u):fila(ramo(u[0]))).join('')+(p.areas.length?optAreaListaHTML(fila,p):'');
}
function optOpcionesHTML(p=_proximo){
  return p.armando||!p.ramos.length||proximoSinOferta()?''
    :`<div class="opt-varios"><button type="button" class="btn-cancel" data-opt-grupo="nuevo">Agregar un ramo con opciones</button><p class="px-nota">Pon varios, por ejemplo tres OFG, y te armamos el mejor horario con uno de ellos.</p>${optAreaElegirHTML(p)}</div>`;
}
function optGrupoTocar(v){
  const p=_proximo,[que,x]=v.split('|'),o=Number(x),volver=proximoVuelta(PROXIMO_BORRADOR),antes=p.armando,suyos=p.ramos.filter(r=>r.o===o).length;
  if(que==='nuevo'){
    if(!proximoCabe(p))return;
    p.armando=1+Math.max(0,...p.ramos.map(r=>r.o||0));
  }else if(que==='abrir')p.armando=o;
  else if(que==='listo')p.armando=0;
  else if(que==='usar'){
    const ya=p.ramos.filter(r=>r.o===antes).some(r=>p.seguros.has(r.sigla));
    p.ramos=p.ramos.map(r=>r.sigla===x?{...r,o:antes}:r);
    if(ya)p.seguros.delete(x);
  }else if(que==='separar'){
    if(proximoUnidades(p).length+suyos-1>PROXIMO_MAX_RAMOS){showToast(`Hasta ${PROXIMO_MAX_RAMOS} ramos por semestre`);return;}
    p.ramos=p.ramos.map(r=>r.o===o?{...r,o:0}:r);
  }
  const cambia=que==='usar'||que==='separar';
  if(cambia)Object.assign(p,{guardado:null,opcion:0,rearme:null});
  if(typeof track==='function')track('proximo_opciones',{que,opciones:p.ramos.filter(r=>r.o===(p.armando||antes)).length});
  proximoPintarRamos();
  if(document.getElementById('px-horarios'))proximoPintarHorarios();
  if(que==='separar')volver(`Ahora tomas los ${suyos}`);
  // El botón tocado ya no está: el foco sigue en el ramo con opciones o en cómo abrir otro.
  const destino=document.querySelector(p.armando?'.opt-armando h4':que==='listo'?`[data-opt-grupo="abrir|${antes}"],[data-opt-grupo="nuevo"]`:'[data-opt-grupo="nuevo"]');
  destino?.focus({preventScroll:true});
  if(que==='nuevo'||que==='abrir')(document.getElementById('px-buscar')||destino)?.scrollIntoView?.({block:proximoEsAncho()?'nearest':'center'});
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const b=e.target?.closest?.('[data-opt-grupo]');
  if(b)optGrupoTocar(b.dataset.optGrupo);
});
