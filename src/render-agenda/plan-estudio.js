// ─── TU PLAN DE ESTUDIO (Lucas, 2026-12-22) ─────────────────────────────────
// Reparte las horas que la persona quiere estudiar entre las evaluaciones de
// las próximas cuatro semanas y muestra los siete días que vienen. No guarda
// el plan: se arma de nuevo cada vez con las notas, fechas y clases que haya,
// así que anotar una nota o mover una prueba lo cambia solo.
//
// CUÁNTO VALE CADA HORA. Tres cosas se multiplican (docs/plan-estudio.md):
//  1. Cuánto mueve esa evaluación la nota final. Se le pregunta al motor (la
//     final con un punto más y con uno menos), no al porcentaje: así entran
//     mínimos, descartes y casillas.
//  2. Lo que falta para aprobar, con el mismo factorAprobar de la Agenda.
//  3. Lo difícil que ha sido para otros, si hay datos. Sin datos, neutro.
// La nota necesaria no se calcula acá: es la de siempre (notaNecesaria) y se
// muestra con nfNecesaria, que sube a la décima.
//
// EL REPARTO. Cada hora va a la evaluación con más valor por hora ya puesta
// (valor/(horas+2)): el doble de valor recibe cerca del doble de horas, y
// ninguna se come la semana. Una hora solo se asigna si cabe antes de la prueba.
const PLAN_ESTUDIO={horizonte:28,horas:10,minHoras:2,maxHoras:40,arranque:2,techo:16,desde:9*60,hasta:21*60,almuerzo:[13*60,14*60],porDia:2};
const CLAVE_PLAN_ESTUDIO='gradehub_plan_estudio';

// Preferencias de este dispositivo, por cuenta. No van a gradehub_v1.
function planEstudioPrefs(){
  const cuenta=typeof currentUser!=='undefined'&&currentUser?.id||null,base={cuenta,horas:PLAN_ESTUDIO.horas,descanso:[],hechas:{}};
  try{
    const g=JSON.parse(localStorage.getItem(CLAVE_PLAN_ESTUDIO)||'null');
    if(!g||g.cuenta!==cuenta)return base;
    const h=Number(g.horas),hechas={};
    for(const [k,dias] of Object.entries(g.hechas||{})){
      const limpias=Object.entries(dias||{}).filter(([f,n])=>fechaHorarioValida(f)&&Number.isInteger(n)&&n>0&&n<=24);
      if(limpias.length)hechas[k]=Object.fromEntries(limpias);
    }
    return {cuenta,horas:Number.isInteger(h)&&h>=PLAN_ESTUDIO.minHoras&&h<=PLAN_ESTUDIO.maxHoras?h:base.horas,
      descanso:DIAS_HORARIO.map(([d])=>d).filter(d=>(Array.isArray(g.descanso)?g.descanso:[]).includes(d)),hechas};
  }catch(e){return base;}
}
function guardarPlanEstudioPrefs(p){try{localStorage.setItem(CLAVE_PLAN_ESTUDIO,JSON.stringify(p));return true;}catch(e){return false;}}

// Cuántos puntos del ramo (sobre 100) mueve esta evaluación, según el motor:
// lo demás pendiente queda en cómo va la persona. null si no se puede calcular.
function impactoEvaluacionPlan(e,avg=ramoAvg(e.ramo)){
  const s=escalaNotas(),paso=(s.max-s.min)/6;
  const centro=Math.min(s.max-paso,Math.max(s.min+paso,avg===null?s.aprueba+paso/2:avg));
  const final=x=>{
    const r=ramoConNotaHipotetica(e.ramo,e,x);if(!r)return null;
    return ramoAvg(conPendientesNoPosteriores(r,{cat:{}},centro)||r);
  };
  const alta=final(centro+paso),baja=final(centro-paso);
  if(alta===null||baja===null||!Number.isFinite(alta-baja))return null;
  return Math.min(100,Math.max(0,(alta-baja)/(2*paso)*100));
}

// Lo que les ha costado a otros: el promedio de esa evaluación en semestres
// anteriores (ramo_pronostico) o, si no hay, el promedio final del ramo.
const planDificultades=new Map();
function dificultadPlan(e){
  if(typeof claveCalificarRamo!=='function')return {factor:1,texto:''};
  const tenant=tenantDelRamo(e.ramo),clave=claveCalificarRamo(e.ramo);
  const factor=m=>Math.min(1.4,Math.max(0.8,1+(4.8-m)*0.35));
  const propia=planDificultades.get(tenant+'|'+clave)?.stats?.get(nombreProfesorNormal(e.cat.nombre));
  if(propia)return {factor:factor(propia.media),texto:`En semestres anteriores promedió ${notaDeEscala(propia.media)}`};
  const breve=typeof dificultadBreveDe==='function'?dificultadBreveDe(tenant,clave):null;
  if(breve&&grupoNotasValido(breve))return {factor:factor(Number(breve.promedio)),texto:`El ramo suele terminar en ${notaDeEscala(Number(breve.promedio))}`};
  return {factor:1,texto:''};
}
// Pide los datos una vez y repinta solo si llegó algo.
function pedirDificultadPlan(ramos,alLlegar){
  if(typeof currentUser==='undefined'||!currentUser||typeof claveCalificarRamo!=='function')return;
  const porTenant=new Map();
  for(const r of ramos){
    // TAV y verano se evalúan distinto (Lucas, 2026-12-20): no se comparan.
    if(/-v$/.test(String(periodoOpinionDe(r)||'')))continue;
    const tenant=tenantDelRamo(r),clave=claveCalificarRamo(r),k=tenant+'|'+clave;if(!clave)continue;
    if(!porTenant.has(tenant))porTenant.set(tenant,[]);
    porTenant.get(tenant).push(clave);
    if(planDificultades.has(k)&&Date.now()<planDificultades.get(k).hasta)continue;
    planDificultades.set(k,{hasta:Date.now()+300000,stats:planDificultades.get(k)?.stats||null});
    cargarPronosticoRamo(tenant,clave).then(d=>{
      if(!d)return;
      const stats=evaluacionesPronostico(d);
      planDificultades.set(k,{hasta:Infinity,stats});if(stats.size)alLlegar();
    });
  }
  porTenant.forEach((claves,tenant)=>asegurarDificultadBreve(tenant,claves,alLlegar));
}

// Las evaluaciones que entran al plan, con su valor. Las de hoy no: ya no
// queda un día para prepararlas.
function evaluacionesDelPlan(ahora=new Date(),eventos=agendaEvents()){
  return eventos.map(e=>({...e,dias:diasHasta(e.fecha,ahora)}))
    .filter(e=>e.dias>=1&&e.dias<=PLAN_ESTUDIO.horizonte&&estadoEventoAgenda(e,e.dias,ahora)==='por_venir')
    .map(e=>{
      const avg=ramoAvg(e.ramo),necesita=notaNecesaria(e.ramo),peso=pesoEventoAgenda(e);
      const impacto=impactoEvaluacionPlan(e,avg)??peso??0,dificultad=dificultadPlan(e);
      const imposible=necesita!==null&&necesita>escalaNotas().max;
      // Con margen para aprobar cede, pero no a cero: igual hay que llegar preparado.
      const aprobar=imposible?0.25:Math.max(0.5,factorAprobar(necesita));
      const valor=impacto*aprobar*dificultad.factor;
      return {...e,clave:agendaEventoKey(e),avg,necesita,peso,impacto,imposible,dificultad,valor,
        techo:Math.min(PLAN_ESTUDIO.techo,Math.max(1,Math.ceil(valor/2)))};
    }).filter(e=>e.valor>0);
}

// Tramos libres de una fecha, en minutos: de 9 a 21, sin almuerzo, clases ni
// evaluaciones con hora. Parten en punto o a la media.
function tramosLibresPlan(fecha,ramos,eventos,desde=PLAN_ESTUDIO.desde){
  const ocupado=[PLAN_ESTUDIO.almuerzo];
  for(const c of clasesDeFechaHorario(ramosConClasesEn(ramos,fecha,r=>periodoDeRamo(r)),fecha))if(!c.noVoy)ocupado.push([minutosHorario(c.inicio),minutosHorario(c.fin)]);
  for(const e of eventos)if(e.fecha===fecha&&horaHorarioValida(e.hora))ocupado.push([minutosHorario(e.hora),minutosHorario(e.hora)+120]);
  ocupado.sort((a,b)=>a[0]-b[0]);
  const libres=[];let t=Math.max(PLAN_ESTUDIO.desde,desde);
  for(const [a,b] of [...ocupado,[PLAN_ESTUDIO.hasta,PLAN_ESTUDIO.hasta]]){
    const ini=Math.ceil(t/30)*30,fin=Math.min(a,PLAN_ESTUDIO.hasta);
    if(fin-ini>=60)libres.push([ini,fin]);
    t=Math.max(t,b);
  }
  return libres;
}
const horasDeTramos=tramos=>tramos.reduce((n,[a,b])=>n+Math.floor((b-a)/60),0);

// Reparte las horas de cada siete días según lo libre que está cada uno.
// `hechas` son las de hoy ya marcadas: cuentan dentro de lo de hoy.
function capacidadPlan(libres,horas,hechas=0){
  const cap=libres.map((_,i)=>i?0:hechas);
  for(let s=0;s<libres.length;s+=7){
    const dias=libres.slice(s,s+7).map((n,i)=>({i:s+i,max:n+(s+i===0?hechas:0)})).filter(d=>d.max>0);
    for(let n=s?0:hechas;n<horas;n++){
      const d=dias.filter(x=>cap[x.i]<x.max).sort((a,b)=>(cap[a.i]+1)/Math.min(6,a.max)-(cap[b.i]+1)/Math.min(6,b.max)||a.i-b.i)[0];
      if(!d)break;
      cap[d.i]++;
    }
  }
  return cap;
}

// Cuántas horas le tocan a cada evaluación. Cabe una más si, para cada día D,
// lo que vence hasta D no supera las horas que hay hasta D. Con esa condición
// (restricciones anidadas) ir siempre por la mejor hora da el mejor reparto:
// tests/plan-estudio.test.js lo compara con probar todas las combinaciones.
// `tareas`: [{clave,valor,techo,vence (último día para estudiar),previas}].
function repartirHorasPlan(tareas,cap){
  const hasta=[];cap.reduce((a,c,i)=>hasta[i]=a+c,0);
  const usadas=cap.map(()=>0),horas=tareas.map(()=>0);
  const cabe=t=>{for(let d=t.vence;d<cap.length;d++)if(usadas[d]>=hasta[d])return false;return true;};
  const valor=i=>tareas[i].valor/(tareas[i].previas+horas[i]+PLAN_ESTUDIO.arranque);
  for(;;){
    let mejor=-1;
    tareas.forEach((t,i)=>{
      if(t.previas+horas[i]>=t.techo||!cabe(t))return;
      if(mejor<0||valor(i)>valor(mejor)+1e-9||Math.abs(valor(i)-valor(mejor))<=1e-9&&t.vence<tareas[mejor].vence)mejor=i;
    });
    if(mejor<0)return horas;
    horas[mejor]++;for(let d=tareas[mejor].vence;d<cap.length;d++)usadas[d]++;
  }
}

// En qué día va cada hora. Si sobran horas se baja el ritmo en vez de terminar
// todo la primera semana, y se alternan ramos: hasta dos horas seguidas del
// mismo por día, salvo que no quede otra. Todo queda antes de su prueba.
function repartirDiasPlan(tareas,horas,cap,hechas=0){
  const acum=[];cap.reduce((a,c,i)=>acum[i]=a+c,0);
  const pedidas=d=>hechas+tareas.reduce((n,t,i)=>n+(t.vence<=d?horas[i]:0),0);
  let ritmo=0;cap.forEach((_,d)=>{if(acum[d]>0)ritmo=Math.max(ritmo,pedidas(d)/acum[d]);});
  const meta=acum.map(c=>Math.ceil(Math.min(1,ritmo)*c-1e-9));
  const quedan=[...horas],dias=cap.map(()=>[]);let puestas=hechas;
  cap.forEach((_,d)=>{
    const hoy=tareas.map(()=>0);
    while(puestas<meta[d]){
      const vivas=tareas.map((_,i)=>i).filter(i=>quedan[i]>0&&tareas[i].vence>=d);if(!vivas.length)break;
      // Si hasta el día D ya no sobra ninguna hora, toca algo que venza ahí.
      let limite=Infinity;
      for(let D=d;D<cap.length&&limite===Infinity;D++){
        const falta=tareas.reduce((n,t,i)=>n+(t.vence<=D?quedan[i]:0),0);
        if(falta&&falta>=meta[D]-puestas)limite=D;
      }
      const urge=i=>quedan[i]/Math.max(1,meta[tareas[i].vence]-puestas);
      const i=vivas.filter(i=>tareas[i].vence<=limite).sort((a,b)=>(hoy[a]>=PLAN_ESTUDIO.porDia)-(hoy[b]>=PLAN_ESTUDIO.porDia)||urge(b)-urge(a)||tareas[a].vence-tareas[b].vence||a-b)[0];
      quedan[i]--;hoy[i]++;puestas++;
    }
    dias[d]=hoy.map((n,i)=>({i,horas:n})).filter(x=>x.horas);
  });
  return dias;
}

// A qué hora: primero el tramo libre más largo del día.
function horasDelDiaPlan(bloques,tramos){
  const cupos=[];
  [...tramos].sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])||a[0]-b[0]).forEach(([a,b])=>{for(let t=a;t+60<=b;t+=60)cupos.push(t);});
  const total=bloques.reduce((n,b)=>n+b.horas,0),usar=cupos.slice(0,total).sort((a,b)=>a-b);
  return bloques.map(b=>{
    const rangos=[];
    usar.splice(0,b.horas).forEach(t=>{const u=rangos[rangos.length-1];if(u&&u[1]===t)u[1]=t+60;else rangos.push([t,t+60]);});
    return {...b,rangos};
  });
}

// El plan completo, o null si no hay nada que repartir. No escribe nada.
function planDeEstudio(ahora=new Date(),prefs=planEstudioPrefs(),eventos=agendaEvents()){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return null;
  const evals=evaluacionesDelPlan(ahora,eventos);if(!evals.length)return null;
  const hoy=isoHoyAgenda(ahora),p=partesHorarioChile(ahora),ramos=S.ramos||[],sinClases=clasesTerminadasHorario(ahora);
  const fechas=Array.from({length:PLAN_ESTUDIO.horizonte},(_,i)=>sumarDiasAgenda(hoy,i));
  const tramos=fechas.map((f,i)=>prefs.descanso.includes(claveDiaAgenda(f))?[]
    :tramosLibresPlan(f,sinClases?[]:ramos,eventos,i?undefined:Number(p.hour)*60+Number(p.minute)));
  const hechasHoy=evals.reduce((n,e)=>n+(prefs.hechas[e.clave]?.[hoy]||0),0);
  const cap=capacidadPlan(tramos.map(horasDeTramos),prefs.horas,hechasHoy);
  const tareas=evals.map(e=>({clave:e.clave,valor:e.valor,techo:e.techo,vence:e.dias-1,previas:Object.values(prefs.hechas[e.clave]||{}).reduce((a,n)=>a+n,0)}));
  // Lo ya hecho hoy ocupa su lugar: solo se reparte lo que queda.
  const porRepartir=cap.map((c,i)=>i?c:c-hechasHoy),horas=repartirHorasPlan(tareas,porRepartir);
  const conHoras=!sinClases&&ramos.some(r=>copiarHorario(r.horario).length);
  const dias=repartirDiasPlan(tareas,horas,cap,hechasHoy).slice(0,7).map((bloques,d)=>({fecha:fechas[d],descanso:prefs.descanso.includes(claveDiaAgenda(fechas[d])),
    hechas:d?[]:evals.map(e=>({e,horas:prefs.hechas[e.clave]?.[hoy]||0})).filter(x=>x.horas),
    bloques:horasDelDiaPlan(bloques,tramos[d]).map(b=>({e:evals[b.i],horas:b.horas,rangos:conHoras?b.rangos:[]}))}));
  // `luego`: horas que tiene en el plan después de estos siete días.
  const semana=evals.map((e,i)=>({e,luego:horas[i]-dias.reduce((n,d)=>n+d.bloques.reduce((m,b)=>m+(b.e===e?b.horas:0),0),0),horas:dias.reduce((n,d)=>n+[...d.bloques,...d.hechas].reduce((m,b)=>m+(b.e===e?b.horas:0),0),0)}));
  return {evals:semana.sort((a,b)=>b.horas-a.horas||a.e.dias-b.e.dias),dias,total:semana.reduce((n,x)=>n+x.horas,0),conHoras,prefs};
}

// ─── Lo que se ve ───────────────────────────────────────────────────────────
const horaPlan=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
const rangosPlan=rangos=>rangos.map(([a,b])=>`${horaPlan(a)}\u00a0a\u00a0${horaPlan(b)}`).join(' y ');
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
function puntoPlan(e){return `<span class="ag-ramo-dot" style="background:${esc(e.ramo.color||'var(--fg3)')}" aria-hidden="true"></span>`;}
function planEstudioHTML(plan){
  if(!plan)return '';
  // Acá van por fecha, como el resto de la Agenda; el reparto por horas está en la hoja.
  const conHoras=plan.evals.filter(x=>x.horas).sort((a,b)=>a.e.dias-b.e.dias),hoy=plan.dias[0].bloques;
  const titulo='<div class="ag-list-hd plan-titulo"><span class="section-hd-title">Tu plan de estudio</span></div>';
  if(!conHoras.length)return `${titulo}<section class="seccion-lista plan-estudio" aria-label="Tu plan de estudio"><p class="plan-hoy">No quedan horas libres antes de tus evaluaciones. Revisa los días y las horas del plan.</p>
    <button type="button" class="plan-ver" data-agenda-action="ver-plan">Ajustar mi plan</button></section>`;
  const primero=hoy[0]||null,hechas=plan.dias[0].hechas.length;
  const textoHoy=primero?`<strong>Hoy:</strong> ${hoy.map(b=>`${esc(nombreEventoAgenda(b.e))} de ${esc(b.e.ramo.nombre)}, ${b.horas} h`).join('; ')}`
    :hechas?'<strong>Hoy:</strong> ya hiciste lo que tocaba':'<strong>Hoy:</strong> nada en el plan';
  return `${titulo}<section class="seccion-lista plan-estudio" aria-label="Tu plan de estudio">
    <p class="plan-total"><strong>${plan.total} h</strong> en los próximos 7 días</p>
    <div class="plan-barra" aria-hidden="true">${conHoras.map(x=>`<i style="flex-grow:${x.horas};background:${esc(x.e.ramo.color||'var(--fg3)')}"></i>`).join('')}</div>
    <ul class="plan-lista">${conHoras.slice(0,3).map(x=>`<li>${puntoPlan(x.e)}<span><b>${esc(nombreEventoAgenda(x.e))}</b>${datosPlanHTML(x.e)}</span><strong>${x.horas} h</strong></li>`).join('')}</ul>
    <p class="plan-hoy">${textoHoy}.</p>
    <button type="button" class="plan-ver" data-agenda-action="ver-plan">Ver mi semana</button></section>`;
}
function tarjetaPlanEstudio(ahora=new Date(),eventos=agendaEvents()){
  let plan=null;
  // El plan es un extra: si algo falla, la Agenda se ve igual.
  try{plan=planDeEstudio(ahora,undefined,eventos);}catch(e){return '';}
  if(!plan)return '';
  pedirDificultadPlan(new Set(plan.evals.map(x=>x.e.ramo)),()=>{if(currentTab==='agenda')renderAgenda();if(hojaPlanAbierta())pintarHojaPlan();});
  return planEstudioHTML(plan);
}

function hojaPlanAbierta(){return !!document.querySelector('#modal.open #modal-content .plan-hoja');}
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
