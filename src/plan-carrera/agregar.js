// ─── PLAN DE LA CARRERA: AGREGAR RAMOS ───────────────────────────────────────
// Un OFG, un electivo o un ramo de otra carrera en el semestre que la persona
// elija (Lucas, 2026-12-31). Se guardan en S.planCarrera.agregados como
// «SIGLA|créditos|nombre», un solo texto por ramo para que el sync no lo parta.
// Si el ramo es de su malla no se agrega dos veces: se mueve a ese semestre.
//
// HIG: Search fields, Lists and tables, Undo and redo.

const planTextoAgregado=x=>`${x.sigla||''}|${typeof x.creditos==='number'?x.creditos:''}|${x.nombre}`;
// Los agregados con la misma forma que un ramo de la malla. Si después cambia de
// malla y la nueva lo trae, manda la malla.
function planAgregados(estado,malla=planRamosDeMalla(estado)){
  const g=planGuardado(estado),objetivo=proximoSemestreObjetivo(estado)||1,primero=proximoPeriodo();
  const claves=new Set(malla.map(r=>r.clave)),siglas=new Set(malla.flatMap(planSiglasDe));
  return Object.entries(g.agregados||{}).flatMap(([clave,texto])=>{
    const [sigla,cr,...nombre]=texto.split('|');
    if(claves.has(clave)||siglas.has(sigla))return [];
    const s=(g.en||{})[clave]?planDistancia(primero,g.en[clave]):0;
    return [{clave,nombre:nombre.join('|'),sigla:sigla||null,creditos:cr===''?null:Number(cr),semestre:objetivo+Math.max(0,s),dura:1,agregado:true}];
  });
}
const planSiglasDelPlan=estado=>[...planRamosDeMalla(estado),...planAgregados(estado)].map(r=>r.sigla).filter(Boolean);

// ── Buscar ──────────────────────────────────────────────────────────────────
function planBuscarRamo(periodo){
  const p=_planCarrera;
  if(p.si===null&&p.ramo===null&&!p.buscar)p.hojaY=document.querySelector('.modal-sheet')?.scrollTop||0;
  p.si=p.ramo=null;p.buscar={periodo,q:'',filas:[],poniendo:false};planPintar();
  const caja=document.querySelector(p.ancho?'#pc-raiz .plc-lado':'.modal-sheet');if(caja)caja.scrollTop=0;
  document.querySelector('#pc-raiz [data-pc="q"]')?.focus({preventScroll:true});
}
const planDelPlan=(p,x)=>p.plan.todos.find(r=>r.clave===planClave(x.nombre)||(!!x.sigla&&planSiglasDe(r).includes(x.sigla)));
// Lo que calza con lo escrito, con lo que ya se sabe de cada uno.
function planHallar(p){
  const q=p.buscar.q.trim(),e=planE();
  if(!q)return p.plan.todos.filter(r=>r.estado==='no').map(r=>({nombre:r.nombre,sigla:r.sigla,creditos:r.creditos,r}));
  const filas=opinionesRamosDeBusqueda(q,e,20).map(x=>{
    const nombre=proximoNombreLimpio(x.nombre),sigla=x.sigla||null,r=planDelPlan(p,{nombre:x.nombre,sigla});
    return {nombre:r?r.nombre:nombre,sigla:r?r.sigla:sigla,creditos:r?r.creditos:creditosDe(x.nombre,p.tenant,null,sigla,e.carrera),r};
  });
  // Lo que no está en ningún catálogo se agrega con el nombre que le puso.
  const nombre=q.replace(/[|\s]+/g,' ').trim().slice(0,100);
  if(nombre.length>2&&!catalogoOpinionesEnCamino()&&!filas.some(x=>planClave(x.nombre)===planClave(nombre)||normName(x.sigla||'')===normName(nombre)))
    filas.push({nombre:nombre[0].toUpperCase()+nombre.slice(1),sigla:null,creditos:null,r:planDelPlan(p,{nombre}),propio:true});
  return filas;
}
function planEstadoHallado(p,{r,propio}){
  if(!r)return {texto:propio?'Con el nombre que escribiste':''};
  if(r.estado==='aprobado')return {texto:r.supuesto?'Lo dimos por aprobado':'Ya lo aprobaste',no:true};
  if(r.estado==='cursando')return {texto:'Lo cursas ahora',no:true};
  if(r.estado==='no')return {texto:'Lo sacaste de tu plan'};
  const i=p.plan.tareas.findIndex(t=>t.clave===r.clave),en=p.plan.pos&&i>=0?p.plan.periodos[p.plan.pos[i]]:'';
  return en===p.buscar.periodo?{texto:'Ya está en este semestre',no:true}:{texto:en?`Está en ${en}: se mueve acá`:''};
}
function planHalladosHTML(p){
  const b=p.buscar;b.filas=planHallar(p);
  const filas=b.filas.map((x,k)=>{
    const {texto,no}=planEstadoHallado(p,x),detalle=[x.sigla,planCr(x.creditos),texto].filter(Boolean).join(' · ');
    return `<li><button type="button" class="plc-fila plc-hallado" data-pc="poner" data-pc-arg="${k}" data-pc-id="h-${k}" ${no||b.poniendo?'disabled':''}><span class="plc-fila-texto"><span class="plc-nombre">${x.propio?`Agregar «${esc(x.nombre)}»`:esc(x.nombre)}</span>${detalle?`<span class="plc-detalle">${esc(detalle)}</span>`:''}</span>${no?'':`<svg class="ic plc-mas" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_MAS}</svg>`}</button></li>`;
  }).join('');
  if(!b.q.trim())return `<p class="plc-nota">Un OFG, un electivo o un ramo de otra carrera. Si es de tu malla, lo movemos a este semestre.</p>${filas?`<h3 class="plc-titulo">Los que sacaste de tu plan</h3><ul class="plc-lista">${filas}</ul>`:''}`;
  return `${filas?`<ul class="plc-lista">${filas}</ul>`:''}${catalogoOpinionesEnCamino()?'<p class="plc-nota">Buscando ramos…</p>':filas?'':'<p class="plc-nota">Sigue escribiendo para buscar.</p>'}`;
}
// Al escribir cambia solo la lista: el campo no se vuelve a dibujar.
function planPintarHallados(){
  const p=_planCarrera,caja=document.querySelector('#pc-raiz .plc-hallados');
  if(!p||!p.buscar||!p.plan||!caja)return;
  caja.innerHTML=planHalladosHTML(p);
  const n=p.buscar.filas.length,dice=caja.previousElementSibling;
  if(dice)dice.textContent=p.buscar.poniendo?'Agregando…':p.buscar.q.trim()?planCuantos(n,'resultado','resultados'):'';
}
function planAlEscribir(e){
  const p=_planCarrera,b=p&&p.buscar;
  if(p&&p.pegar&&e.target.dataset.pc==='texto')p.pegar.texto=e.target.value;
  if(!b||e.target.dataset.pc!=='q')return;
  b.q=e.target.value;
  pedirCatalogoOpiniones(b.q,()=>{if(_planCarrera===p&&p.buscar===b)planPintarHallados();});
  planPintarHallados();
}
function planBuscarHTML(p){
  const b=p.buscar;
  return `${planTituloHTML(p,`Agregar a ${b.periodo}`)}
    <input type="search" class="px-buscar" data-pc="q" data-pc-id="q" value="${esc(b.q)}" placeholder="Nombre o sigla" aria-label="Buscar un ramo por nombre o sigla" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="100">
    <p class="sr-only" role="status"></p><div class="plc-hallados">${planHalladosHTML(p)}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pc="volver">Volver</button></div>`;
}

// ── Poner y quitar ──────────────────────────────────────────────────────────
// Los campos de un ramo en el plan, para deshacer solo eso.
const PLAN_DE_RAMO=['agregados','en','desde','estados'];
function planRamoGuardado(clave){const g=planGuardado(planE());return Object.fromEntries(PLAN_DE_RAMO.map(c=>[c,(g[c]||{})[clave]]));}
function planPonerRamo(g,clave,valores){
  Object.entries(valores).forEach(([c,v])=>{g[c]={...(g[c]||{})};if(v===undefined)delete g[c][clave];else g[c][clave]=v;});
}
async function planAgregar(k){
  const p=_planCarrera,b=p.buscar,x=b&&b.filas[k];
  if(!x||b.poniendo)return;
  const s=planDistancia(p.plan.primero,b.periodo);
  // Qué pide y cuándo se dictó, antes de ponerlo: así se sabe si cabe ahí.
  if(p.tenant==='uc'&&x.sigla&&!p.requisitos.has(x.sigla)){
    b.poniendo=true;planPintarHallados();
    await planLeerSiglas(p,[x.sigla,...planSiglasDelPlan(planE())]);
    if(!planCarreraVigente(p)||p.buscar!==b)return;
    b.poniendo=false;
  }
  const r=x.r,clave=r?r.clave:planClave(x.nombre),previo=JSON.stringify(planGuardado(planE())),estaba=planRamoGuardado(clave),fin=p.plan.semestres;
  if(!clave)return;
  // Un electivo contado sin nombre ahora lo tiene: no se cuenta dos veces.
  const descuenta=!r&&(planGuardado(planE()).electivos||0)>0;
  p.buscar=null;
  planGuardar(g=>{
    planPonerRamo(g,clave,{en:b.periodo,desde:undefined,...(r?{}:{agregados:planTextoAgregado(x)}),...(r&&r.estado==='no'?{estados:undefined}:{})});
    if(descuenta)g.electivos--;
  });
  const plan=p.plan,i=plan.tareas.findIndex(t=>t.clave===clave);
  if(i<0||!plan.pos||plan.pos[i]!==s){
    const motivo=i<0?'No pudimos agregarlo: ya tienes 60 ramos agregados':plan.pos?planPorQueNo(plan,i,s):'Con ese ramo no alcanzan los semestres';
    p.buscar=b;planGuardar(g=>{Object.keys(g).forEach(c=>delete g[c]);Object.assign(g,JSON.parse(previo));});
    showToast(motivo,true);return;
  }
  if(typeof track==='function')track('plan_carrera_agregar',{malla:!!r&&!r.agregado});
  if(!p.ancho){const hoja=document.querySelector('.modal-sheet');if(hoja)hoja.scrollTop=p.hojaY||0;}
  const carta=[...document.querySelectorAll('#pc-raiz .plc-carta')].find(c=>c.dataset.pcId==='r-'+clave);
  carta?.focus({preventScroll:true});carta?.scrollIntoView?.({block:'nearest',inline:'nearest'});
  planAvisar(`${x.nombre} quedó en ${b.periodo}${descuenta?', en vez de un electivo':''}${plan.semestres!==fin?`. Ahora terminas en ${plan.periodos[plan.semestres-1]}`:''}`,()=>planGuardar(g=>{
    planPonerRamo(g,clave,estaba);if(descuenta)g.electivos=Math.min(40,(g.electivos||0)+1);
  }));
}
function planQuitar(clave){
  const p=_planCarrera,r=p.plan.todos.find(x=>x.clave===clave&&x.agregado);
  if(!r)return;
  const estaba=planRamoGuardado(clave);
  p.ramo=null;
  planGuardar(g=>planPonerRamo(g,clave,{agregados:undefined,en:undefined,desde:undefined,estados:undefined}));
  if(!p.ancho){const hoja=document.querySelector('.modal-sheet');if(hoja)hoja.scrollTop=p.hojaY||0;}
  planAvisar(`Quitaste ${r.nombre} de tu plan`,()=>planGuardar(g=>planPonerRamo(g,clave,estaba)));
}
