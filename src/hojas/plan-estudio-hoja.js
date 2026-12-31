// La hoja de «Tu plan de estudio»: horas, días y qué toca cada día. El cálculo y la
// tarjeta de la Agenda están en src/render-agenda/plan-estudio.js.
function razonPlan(e){
  const partes=[pesoEventoAgendaTexto(e)];
  if(e.peso!==null&&e.impacto>e.peso*1.3+1)partes.push('Por las reglas del ramo, mueve más que su peso');
  if(e.imposible)partes.push('Con lo pendiente ya no alcanza para aprobar');
  else if(e.necesita!==null&&!reglaDescarteConCantidadAbierta(e.ramo)){
    if(e.necesita<=escalaNotas().min)partes.push('Tienes margen para aprobar');
    else partes.push(`Necesitas ${nfNecesaria(e.necesita)} en lo que queda para aprobar`);
  }
  if(e.dificultad.texto)partes.push(esc(e.dificultad.texto));
  return partes.join('. ')+'.';
}
function filaPlanHTML(b,{marcable=false,hecha=false}={}){
  const cuerpo=`${puntoPlan(b.e)}<span><b>${esc(nombreEventoAgenda(b.e))}</b>${datosPlanHTML(b.e,b.rangos?.length?rangosPlan(b.rangos):'')}</span><strong>${b.horas} h</strong>`;
  return marcable?`<li data-plan-clave="${esc(b.e.clave)}"><label class="plan-marca"><input type="checkbox" data-plan-hecha="${esc(b.e.clave)}" data-horas="${b.horas}"${hecha?' checked':''} aria-label="Ya estudié ${b.horas} h de ${esc(nombreEventoAgenda(b.e))}, ${esc(b.e.ramo.nombre)}">${cuerpo}</label></li>`:`<li data-plan-clave="${esc(b.e.clave)}">${cuerpo}</li>`;
}
function hojaPlanHTML(plan,prefs){
  const dias=plan?plan.dias.map((d,i)=>{
    const filas=[...d.hechas.map(b=>filaPlanHTML(b,{marcable:true,hecha:true})),...d.bloques.map(b=>filaPlanHTML(b,{marcable:!i}))].join('');
    if(!filas&&i)return '';
    return `<section class="plan-dia"><h3>${i===0?'Hoy':i===1?'Mañana':esc(nombreFechaAgenda(d.fecha))}</h3>${!i&&d.bloques.length?'<p>Marca lo que ya estudiaste y el resto se reacomoda.</p>':''}${filas?`<ul class="plan-lista">${filas}</ul>`:'<p>Nada en el plan para hoy.</p>'}</section>`;
  }).join(''):'';
  const sinFecha=agendaSinFecha().length;
  const nota=!plan?'':[plan.total<prefs.horas?`El plan usa ${plan.total} de tus ${prefs.horas} h.`:'',
    plan.conHoras?'Las horas calzan con tus clases.':'Agrega tu horario en la Agenda y te diremos a qué hora.',
    sinFecha?`${sinFecha===1?'Hay 1 evaluación sin fecha que no entra':`Hay ${sinFecha} evaluaciones sin fecha que no entran`} al plan.`:''].filter(Boolean).join(' ');
  return `<div class="plan-hoja"><h2 class="modal-title">Tu plan de estudio</h2>
    <p class="modal-desc">Es una sugerencia. Cambia sola cuando anotas una nota o mueves una fecha.</p>
    <div class="plan-ajuste"><span id="plan-horas-lbl">Horas por semana</span><div class="plan-paso" role="group" aria-labelledby="plan-horas-lbl">
      <button type="button" data-plan-paso="-2" aria-label="Menos horas"${prefs.horas<=PLAN_ESTUDIO.minHoras?' disabled':''}>−</button><output aria-live="polite">${prefs.horas} h</output>
      <button type="button" data-plan-paso="2" aria-label="Más horas"${prefs.horas>=PLAN_ESTUDIO.maxHoras?' disabled':''}>+</button></div></div>
    <p class="plan-lbl" id="plan-dias-lbl">Días en que estudias</p>
    <div class="horario-dias" role="group" aria-labelledby="plan-dias-lbl">${DIAS_HORARIO.map(([k,n])=>`<label><input type="checkbox" data-plan-dia="${k}"${prefs.descanso.includes(k)?'':' checked'}><span aria-hidden="true">${n.slice(0,3)}</span><span class="horario-sr">${n}</span></label>`).join('')}</div>
    ${plan?`${dias}${nota?`<p class="plan-nota">${nota}</p>`:''}
    <section class="plan-dia"><h3>Por qué este reparto</h3><ul class="plan-lista plan-razones">${plan.evals.map(({e,horas,luego})=>`<li>${puntoPlan(e)}<span><b>${esc(nombreEventoAgenda(e))}</b>${datosPlanHTML(e)}<small>${razonPlan(e)}${luego?` ${horas?'Después':'Parte después de estos 7 días'}: ${luego} h${horas?' más':''}.`:''}</small></span><strong>${horas} h</strong></li>`).join('')}</ul></section>`
      :'<p class="plan-nota">No tienes evaluaciones con fecha en las próximas cuatro semanas. Cuando le pongas fecha a una en la Agenda, acá sale cuándo estudiarla.</p>'}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-plan-cerrar>Cerrar</button></div></div>`;
}
// «Marca lo que ya estudiaste y el resto se reacomoda»: cada bloque se desliza a su día nuevo,
// así se ve qué se corrió. Uno que cambió de día se reconoce por su evaluación.
function acomodarPlan(caja){
  const leer=()=>[...caja.querySelectorAll('.plan-dia,.plan-dia li,.plan-nota,.plan-hoja .modal-btns')].map(el=>({el,eval:el.dataset.planClave,dia:el.parentElement.closest('.plan-dia'),
    clave:[el.tagName+el.className,el.closest('.plan-dia')?.querySelector('h3').textContent,el.matches('li')&&(el.dataset.planClave||el.querySelector('b').textContent),!!el.dataset.planClave&&!!el.querySelector(':checked')].join('|'),arriba:el.getBoundingClientRect().top}));
  const antes=movimientoReducido()?[]:leer();
  return ()=>{
    if(!antes.length||typeof antes[0].el.animate!=='function')return;
    const curva=curvaMovimiento('--motion-screen'),libres=new Set(antes),corrido=new Map(),toma=f=>{const a=[...libres].find(f);if(a)libres.delete(a);return a;};
    leer().map(n=>[n,toma(a=>a.clave===n.clave)]).forEach(([n,igual])=>{
      const a=igual||n.eval&&toma(a=>a.eval===n.eval);
      if(!a)return n.el.animate([{opacity:0},{opacity:1}],curva);
      // El día ya se desliza entero: su bloque solo se mueve la diferencia.
      const total=a.arriba-n.arriba,dy=total-(corrido.get(n.dia)||0),fondo=n.dia?{backgroundColor:getComputedStyle(n.el.parentElement).backgroundColor,borderRadius:'inherit'}:{};
      corrido.set(n.el,total);
      if(Math.abs(dy)>=1)n.el.animate([{transform:`translateY(${dy}px)`,...fondo},{transform:'none',...fondo}],curva);
    });
  };
}
function pintarHojaPlan(foco=null){
  const caja=document.getElementById('modal-content'),prefs=planEstudioPrefs(),plan=planDeEstudio(new Date(),prefs);
  const hoja=document.querySelector('.modal-sheet'),alto=hoja?hoja.scrollTop:0;
  const acomodar=acomodarPlan(caja);
  caja.innerHTML=hojaPlanHTML(plan,prefs);
  const cambiar=(hacer,selector)=>{
    const p=planEstudioPrefs();hacer(p);
    if(!guardarPlanEstudioPrefs(p))showToast('No pudimos guardar el cambio en este dispositivo',true);
    pintarHojaPlan(selector);if(currentTab==='agenda')renderAgenda();
  };
  caja.querySelector('[data-plan-cerrar]').addEventListener('click',()=>closeModal());
  caja.querySelectorAll('[data-plan-paso]').forEach(b=>b.addEventListener('click',()=>cambiar(p=>{
    p.horas=Math.min(PLAN_ESTUDIO.maxHoras,Math.max(PLAN_ESTUDIO.minHoras,p.horas+Number(b.dataset.planPaso)));},`[data-plan-paso="${b.dataset.planPaso}"]`)));
  caja.querySelectorAll('[data-plan-dia]').forEach(c=>c.addEventListener('change',()=>cambiar(p=>{
    p.descanso=p.descanso.filter(d=>d!==c.dataset.planDia);if(!c.checked)p.descanso.push(c.dataset.planDia);},`[data-plan-dia="${c.dataset.planDia}"]`)));
  caja.querySelectorAll('[data-plan-hecha]').forEach(c=>c.addEventListener('change',()=>cambiar(p=>{
    const hoy=isoHoyAgenda(),k=c.dataset.planHecha,vivas=new Set(agendaEvents().map(agendaEventoKey));
    const dias={...(p.hechas[k]||{})};
    if(c.checked)dias[hoy]=(dias[hoy]||0)+Number(c.dataset.horas);else delete dias[hoy];
    p.hechas[k]=dias;
    // Lo de evaluaciones que ya no existen se bota.
    Object.keys(p.hechas).forEach(x=>{if(!vivas.has(x)||!Object.keys(p.hechas[x]).length)delete p.hechas[x];});
  },`[data-plan-hecha="${c.dataset.planHecha}"]`)));
  if(hoja)hoja.scrollTop=alto;
  acomodar();
  if(foco){let el=caja.querySelector(foco);if(el?.disabled&&el.dataset.planPaso)el=caja.querySelector('[data-plan-paso]:not([disabled])');el?.focus({preventScroll:true});}
}
function abrirPlanEstudio(){pintarHojaPlan();openModal();track('plan_estudio_abierto',{});}
