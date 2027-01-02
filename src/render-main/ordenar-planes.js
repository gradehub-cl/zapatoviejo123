// Ordenar los planes guardados y el menú «···» de cada uno (Lucas, 2027-01-02). El
// nombre sale del lugar (proximoRenombrados): mientras se arrastra ya se lee cómo van
// a quedar. Sin arrastrar, lo mismo está en el menú. HIG: Drag and drop, Menus.
const PLANES_FILAS='.ah-planes,.px-guardados',PLANES_APRETAR=350,PLANES_CORRER=5;
function planDeNodo(x){return x.dataset.id||x.dataset.ahPlan||x.dataset.guardado||'';}
function planesDeFila(fila){return [...fila.children].filter(planDeNodo);}
function planNodoNombre(x){return x.querySelector('.px-gd-nombre')||x;}
// El nombre es el primer texto: lo que sigue (la marca de sin guardar) no se toca.
function planEscribirNombre(x,nombre){const n=planNodoNombre(x);if(n.firstChild&&n.firstChild.nodeValue!==nombre)n.firstChild.nodeValue=nombre;}
function planesMover(id,a){
  const l=proximoGuardados().slice(),de=l.findIndex(g=>g.id===id);
  if(de<0||a<0||a>=l.length||a===de)return false;
  l.splice(a,0,...l.splice(de,1));
  proximoPonerPlanes(proximoRenombrados(l));
  if(typeof track==='function')track('proximo_planes_ordenados',{de,a});
  proximoRepintarTodo();
  const g=l[a];anunciar(`${g.nombre} quedó en el lugar ${a+1} de ${l.length}`);
  return true;
}
function planDuplicar(id){
  proximoGuardarPendiente();armadorManualGuardarPendiente();
  const g=proximoGuardados().find(x=>x.id===id);
  if(!g||proximoGuardados().length>=PROXIMO_MAX_GUARDADOS)return;
  const copia=copiarHorariosGuardados([{...g,id:uid(),nombre:proximoNombreLibre(),creado:new Date().toISOString(),inscritos:[]}])[0];
  if(!copia)return;
  proximoPonerPlanes([...proximoGuardados(),copia]);
  armaHorarioSel=copia.id;
  if(document.getElementById('px-planes'))proximoEsManual()?armadorManualAbrirGuardado(copia.id):proximoAbrirGuardado(copia.id);
  else if(document.getElementById('am-grilla-zona'))armadorManualAbrirGuardado(copia.id);
  else proximoRepintarTodo();
  showToast(`«${copia.nombre}» es una copia de «${g.nombre}»`);
}
// Deja el plan como estaba antes de empezar a cambiarlo.
function proximoVolverAlPrevio(){
  const manual=proximoEsManual(),x=(manual?_manual:_proximo).previo,g=x&&proximoGuardados().find(y=>y.id===x.id);
  if(!g)return;
  proximoSoltarReloj();if(manual)armadorManualSoltarReloj();
  proximoPonerPlanes(proximoGuardados().map(y=>y!==g?y:{...x,nombre:g.nombre,inscritos:proximoInscritosEn(g,new Map(x.ramos.map(r=>[r.sigla,Number(r.nrc)])))}));
  manual?armadorManualAbrirGuardado(g.id):proximoAbrirGuardado(g.id);
  showToast(`«${g.nombre}» volvió a como estaba`);
}
// El nombre se cambia donde se lee: en su pestaña.
// `planes`: la fila de pestañas; `listo`: cómo se repinta.
function armadorRenombrar(id,planes,listo){
  const g=proximoGuardados().find(x=>x.id===id),pestana=planes?.querySelector('[aria-pressed="true"]');
  if(!g||!pestana)return;
  pestana.outerHTML=`<input type="text" class="ar-nombre" aria-label="Nombre del plan" maxlength="60" value="${esc(g.nombre)}" autocomplete="off"/>`;
  const campo=planes.querySelector('.ar-nombre');
  let terminado=false;
  const terminar=guardar=>{
    if(terminado)return;
    terminado=true;
    const nombre=String(campo.value||'').replace(/\s+/g,' ').trim().slice(0,60);
    if(guardar&&nombre&&nombre!==g.nombre){S.horariosGuardados=proximoGuardados().map(x=>x.id===id?{...x,nombre}:x);save();}
    listo();
  };
  campo.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();terminar(true);}
    // Cancela solo el nombre: sin frenarlo, el Escape global cierra la ventana.
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();terminar(false);}
  });
  campo.addEventListener('blur',()=>terminar(true));
  campo.focus();campo.select();
}
// `g`: el plan guardado.
function abrirMenuPlan(boton,g,b={}){
  if(!boton.isConnected)return;
  const lista=proximoGuardados(),i=g?lista.findIndex(x=>x.id===g.id):-1,n=ofertaSinNrc()?0:b.nrc?.length,manual=proximoEsManual();
  const fila=document.getElementById('px-planes'),previo=fila&&(manual?_manual:_proximo).previo;
  abrirMenu(boton,[
    ...(i>=0?[{texto:'Renombrar',accion:()=>fila?armadorRenombrar(g.id):armadorRenombrar(g.id,boton.parentElement.querySelector('.ah-planes'),proximoRepintarTodo)}]:[]),
    ...(i>=0&&lista.length<PROXIMO_MAX_GUARDADOS?[{texto:'Duplicar',accion:()=>planDuplicar(g.id)}]:[]),
    ...(i>0?[{texto:'Mover a la izquierda',accion:()=>planesMover(g.id,i-1)}]:[]),
    ...(i>=0&&i<lista.length-1?[{texto:'Mover a la derecha',accion:()=>planesMover(g.id,i+1)}]:[]),
    ...(previo&&previo.id===g?.id?[{texto:'Deshacer cambios',accion:proximoVolverAlPrevio}]:[]),
    ...(b.rearma&&!b.plan?[{texto:'Guardar como otro plan',accion:()=>proximoGuardarHorario(_proximoMira.i)}]:[]),
    ...(n?[{texto:n>1?'Copiar todos los NRC':'Copiar el NRC',accion:()=>armaHorarioCopiarTodos({ramos:b.nrc})}]:[]),
    ...(i>=0?['sep',{texto:'Borrar plan',peligro:true,accion:()=>manual&&document.getElementById('am-grilla-zona')?armadorManualBorrar(g.id):proximoBorrarGuardado(g.id)}]:[]),
  ]);
}
// ── Arrastrar ───────────────────────────────────────────────────────────────
// Con el dedo se mantiene apretado, para que deslizar siga moviendo la fila o la
// pantalla; con el mouse basta correrlo un poco.
let _planLleva=null;
function planTomar(x,px,py){
  const fila=x.parentElement;
  _planLleva={x,fila,id:planDeNodo(x),x0:px,y0:py,px,py};
}
function planLevantar(){
  const t=_planLleva;
  if(!t||!t.x.isConnected){_planLleva=null;return;}
  const nodos=planesDeFila(t.fila);
  if(nodos.length<2){_planLleva=null;return;}
  const baja=t.fila.classList.contains('px-guardados'),cajas=nodos.map(n=>{const r=n.getBoundingClientRect();return baja?{de:r.top,mide:r.height}:{de:r.left,mide:r.width};});
  const de=nodos.indexOf(t.x);
  Object.assign(t,{nodos,cajas,baja,de,a:de,paso:de+1<cajas.length?cajas[de+1].de-cajas[de].de:cajas[de].de+cajas[de].mide-cajas[de-1].de-cajas[de-1].mide,
    lista:nodos.map(n=>proximoGuardados().find(g=>g.id===planDeNodo(n))).filter(Boolean)});
  if(t.lista.length!==nodos.length){_planLleva=null;return;}
  t.arriba=true;
  t.fila.classList.add('planes-moviendo');t.x.classList.add('plan-llevado');
  document.addEventListener('keydown',planTecla,true);
  vibrar('levantar');planSeguir();
}
function planSeguir(){
  const t=_planLleva;
  if(!t.x.isConnected){planSoltar(false);return;}
  const {cajas,de}=t,fin=cajas.at(-1),yo=cajas[de];
  const d=Math.max(cajas[0].de-yo.de,Math.min(fin.de+fin.mide-yo.de-yo.mide,t.baja?t.py-t.y0:t.px-t.x0));
  const eje=v=>t.baja?`0 ${v}px`:`${v}px 0`;
  t.x.style.translate=eje(d);
  // Pasa a un vecino cuando su borde cruza la mitad de ese vecino.
  let a=de;
  while(a<cajas.length-1&&yo.de+d+yo.mide>cajas[a+1].de+cajas[a+1].mide/2)a++;
  while(a>0&&yo.de+d<cajas[a-1].de+cajas[a-1].mide/2)a--;
  if(a===t.a)return;
  t.a=a;
  t.nodos.forEach((n,i)=>{if(i!==de)n.style.translate=i>de&&i<=a?eje(-t.paso):i<de&&i>=a?eje(t.paso):'';});
  const orden=t.lista.slice();orden.splice(a,0,...orden.splice(de,1));
  for(const g of proximoRenombrados(orden))planEscribirNombre(t.nodos[t.lista.findIndex(y=>y.id===g.id)],g.nombre);
  vibrar('seleccion');
}
function planTecla(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();planSoltar(false);}}
function planSoltar(deja){
  const t=_planLleva;_planLleva=null;
  if(!t)return false;
  clearTimeout(t.reloj);t.deja?.();
  if(!t.arriba)return false;
  document.removeEventListener('keydown',planTecla,true);
  const antes=t.x.getBoundingClientRect(),clase=t.fila.className.split(' ')[0],caja=t.fila.parentElement;
  t.fila.classList.remove('planes-moviendo');t.x.classList.remove('plan-llevado');
  t.nodos.forEach((n,i)=>{n.style.translate='';planEscribirNombre(n,t.lista[i].nombre);});
  // El lugar se busca en la lista de ahora: mientras tanto pudo llegar otro plan.
  if(deja&&t.a!==t.de)planesMover(t.id,proximoGuardados().findIndex(g=>g.id===t.lista[t.a].id));
  const x=[...(caja.isConnected?caja:document).querySelectorAll('.'+clase+'>*')].find(n=>planDeNodo(n)===t.id),r=x?.getBoundingClientRect();
  // Desde donde se soltó hasta su lugar.
  if(r&&x.animate&&!movimientoReducido())x.animate([{translate:`${antes.left-r.left}px ${antes.top-r.top}px`},{translate:'0 0'}],curvaMovimiento('--motion-base'));
  return true;
}
function planAgarrable(e){
  const x=e.target.closest?.('.ah-plan,.px-gd'),fila=x?.parentElement;
  return x&&planDeNodo(x)&&fila.matches(PLANES_FILAS)&&!x.querySelector('input')&&!e.target.closest('.px-gd-icono')&&planesDeFila(fila).length>1?x:null;
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('touchstart',e=>{
    planSoltar(false); // Un segundo dedo cancela.
    const x=e.touches.length===1&&planAgarrable(e);
    if(!x)return;
    const d=e.touches[0],nodo=e.target;
    planTomar(x,d.clientX,d.clientY);
    const t=_planLleva;
    const mueve=f=>{
      if(_planLleva!==t)return;
      t.px=f.touches[0].clientX;t.py=f.touches[0].clientY;
      if(!t.arriba){if(Math.hypot(t.px-t.x0,t.py-t.y0)>8)planSoltar(false);return;}
      if(f.cancelable)f.preventDefault();
      f.stopPropagation();planSeguir();
    };
    // Soltar no es tocar: no abre el plan.
    const suelta=f=>{if(_planLleva===t&&t.arriba&&f.cancelable)f.preventDefault();planSoltar(f.type==='touchend');};
    nodo.addEventListener('touchmove',mueve,{passive:false});nodo.addEventListener('touchend',suelta);nodo.addEventListener('touchcancel',suelta);
    t.deja=()=>{nodo.removeEventListener('touchmove',mueve);nodo.removeEventListener('touchend',suelta);nodo.removeEventListener('touchcancel',suelta);};
    t.reloj=setTimeout(planLevantar,PLANES_APRETAR);
  },{passive:true});
  document.addEventListener('contextmenu',e=>{if(_planLleva?.reloj)e.preventDefault();});
  document.addEventListener('mousedown',e=>{
    const x=e.button===0&&!_planLleva&&planAgarrable(e);
    if(!x)return;
    planTomar(x,e.clientX,e.clientY);
    const t=_planLleva;
    const mueve=f=>{
      if(_planLleva!==t)return;
      if(!f.buttons){planSoltar(false);return;} // Soltó el botón fuera de la ventana.
      t.px=f.clientX;t.py=f.clientY;
      if(t.arriba)planSeguir();else if(Math.hypot(t.px-t.x0,t.py-t.y0)>PLANES_CORRER)planLevantar();
    };
    const suelta=()=>{
      if(!planSoltar(true))return;
      const calla=k=>{k.stopPropagation();k.preventDefault();};
      document.addEventListener('click',calla,true);setTimeout(()=>document.removeEventListener('click',calla,true),0);
    };
    document.addEventListener('mousemove',mueve);document.addEventListener('mouseup',suelta);
    t.deja=()=>{document.removeEventListener('mousemove',mueve);document.removeEventListener('mouseup',suelta);};
  });
}
