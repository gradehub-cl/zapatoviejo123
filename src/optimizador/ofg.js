// ─── OFG QUE CALZAN CON EL HORARIO QUE SE MIRA ──────────────────────────────
// Para los cursos de Formación General la persona no parte por una sigla: parte
// por un área y por el hueco que le queda. Elige el área y salen los que caben
// en la opción que está mirando, con sus ajustes. Agregar uno lo suma a sus ramos
// con esa sección fijada.
// El área de cada curso es la que dice BuscaCursos (supabase/catalogo_uc_areas.sql).
// Sin esa función o sin datos del período no se muestra nada.
const OPT_OFG_PRIMEROS=6,OPT_OFG_CADA_MS=10*60e3;
let _optAreas={periodo:'',lista:[],hasta:0},_optOfg={periodo:'',area:'',estado:'',filas:[],todos:false};
function optAreasTraer(periodo){
  const cliente=proximoCliente();
  if(!cliente||(_optAreas.periodo===periodo&&Date.now()<_optAreas.hasta))return;
  const pedido=_optAreas={periodo,lista:_optAreas.periodo===periodo?_optAreas.lista:[],hasta:Date.now()+OPT_OFG_CADA_MS};
  proximoConEspera(cliente.rpc('catalogo_uc_areas_publicas',{p_periodo:periodo})).then(({data,error})=>{
    if(error||!Array.isArray(data)||pedido!==_optAreas)return;
    const antes=pedido.lista.length;
    pedido.lista=data.map(x=>x&&x.area).filter(x=>typeof x==='string'&&x);
    if(!antes&&pedido.lista.length){optOfgPintar();if(!_proximo.armando)proximoPintarRamos();}
  }).catch(()=>{});
}
// Los bloques de `suyos` que caen encima de `otros`. Una ayudantía puede topar sin
// dejar el ramo fuera, pero la persona tiene que saberlo antes de inscribir. Pura.
function optTopesCon(suyos,otros){
  return suyos.flatMap(b=>(otros||[]).filter(o=>o.dia===b.dia&&o.modulo===b.modulo).map(o=>({sigla:o.sigla,dia:b.dia,modulo:b.modulo,tipo:armadorTipoTope(o),suyo:armadorTipoTope(b)})));
}
// Un curso por fila, con su mejor sección para este horario. Pura.
function optOfgQueCalzan(filas,c,preferencias,fuera=new Set()){
  const siglas=[...new Set(filas.map(f=>f.sigla))].filter(s=>!fuera.has(s)&&PROXIMO_SIGLA_RE.test(s)),dias=new Set((c.bloques||[]).filter(b=>!b.noVoy).map(b=>b.dia));
  const alts=armadorAlternativas(filas,{ramos:siglas.map(sigla=>({sigla,secciones:[]})),bloques:c.bloques},preferencias,99);
  return siglas.filter(s=>alts[s]).map(sigla=>{
    const opciones=alts[sigla].map(a=>({...a,sinCupos:a.secciones[0].cupos===0,topes:optTopesCon(a.bloques,c.bloques),suma:new Set(a.bloques.filter(b=>b.fijo&&!dias.has(b.dia)).map(b=>b.dia)).size}))
      .sort((a,b)=>Number(a.sinCupos)-Number(b.sinCupos)||a.topes.length-b.topes.length||a.suma-b.suma||a.secciones[0].seccion-b.secciones[0].seccion);
    const x=opciones[0],s=x.secciones[0],f=filas.find(y=>Number(y.nrc)===Number(s.nrc));
    return {sigla,nombre:f?.nombre||sigla,creditos:f?.creditos,nrc:Number(s.nrc),seccion:s.seccion,cupos:s.cupos,bloques:x.bloques,sinCupos:x.sinCupos,topes:x.topes,suma:x.suma};
  }).sort((a,b)=>Number(a.sinCupos)-Number(b.sinCupos)||a.topes.length-b.topes.length||a.suma-b.suma||a.nombre.localeCompare(b.nombre,'es'));
}
function optOfgFilas(){
  const p=_proximo;
  return _optOfg.filas.filter(f=>!p.llenas.has(Number(f.nrc))&&(!p.campus.size||p.campus.has(f.campus))&&(!p.formato.size||p.formato.has(f.formato)));
}
function optOfgFuera(){
  const {aprobadas,cursando}=requisitosDesdeEstado(S);
  return new Set([...aprobadas,...cursando,..._proximo.ramos.map(r=>r.sigla)]);
}
// `opcion`: dentro de un ramo con opciones que se está llenando (opciones.js). Ahí van
// todos los del área, calcen o no con el horario de ahora: el motor elige después.
function optOfgHTML(c,periodo=proximoPeriodo(),opcion=false){
  if(_proximo.armando&&!opcion)return '';
  if(!c||!PROXIMO_UNIVERSIDADES.has(S.tenant)||proximoOferta())return '';
  optAreasTraer(periodo);
  const areas=_optAreas.periodo===periodo?_optAreas.lista:[],o=_optOfg.periodo===periodo?_optOfg:{};
  if(!areas.length)return '';
  const elegir=`<label class="opt-topes"><span>Área</span><select class="px-aj-sel" data-opt-area><option value="">Elige un área</option>${areas.map(a=>`<option value="${esc(a)}"${a===o.area?' selected':''}>${esc(a)}</option>`).join('')}</select></label>`;
  let cuerpo='';
  if(o.estado==='cargando')cuerpo='<p role="status">Buscando cursos de esa área…</p>';
  else if(o.estado==='error')cuerpo='<p role="alert">No pudimos traer los cursos de esa área.</p><button type="button" class="btn-cancel opt-boton" data-opt-ofg="reintentar">Intentar de nuevo</button>';
  else if(o.area){
    const lista=optOfgQueCalzan(optOfgFilas(),c,proximoPreferencias(),optOfgFuera()),ver=o.todos?lista:lista.slice(0,OPT_OFG_PRIMEROS),lleno=_proximo.ramos.length>=PROXIMO_MAX_OPCIONES||!opcion&&proximoUnidades().length>=PROXIMO_MAX_RAMOS;
    const total=new Set(o.filas.map(f=>f.sigla)).size;
    cuerpo=lista.length?`<p role="status">${opcion?optPlural(lista.length,'curso','cursos'):`${lista.length===1?'Calza 1':`Calzan ${lista.length}`} de ${optPlural(total,'curso','cursos')}`}${proximoHayAjustes()?' con tus ajustes':''}.</p>
      <ul class="opt-ofg-lista">${ver.map(x=>`<li><span class="opt-ofg-texto"><b>${esc(x.nombre)}</b><span>${esc(x.sigla)} · secc. ${esc(x.seccion)}${Number(x.creditos)>0?` · ${esc(x.creditos)} créditos`:''}</span><span>${esc(proximoCuandoTexto(x.bloques))}${optOfgCupos(x)}</span>${opcion?'':optOfgTopes(x)}${x.suma&&!opcion?`<span>Te suma ${optPlural(x.suma,'día','días')}</span>`:''}</span>
        <button type="button" class="btn-cancel" data-opt-ofg="${esc(x.sigla)}|${x.nrc}"${lleno?' aria-disabled="true"':''} aria-label="Agregar ${esc(x.nombre)}, sección ${esc(x.seccion)}">Agregar</button></li>`).join('')}</ul>
      ${ver.length<lista.length?`<button type="button" class="btn-cancel opt-boton" data-opt-ofg="todos">Ver los ${lista.length}</button>`:''}`
      :`<p role="status">${total?`Ningún curso de esta área calza con este horario${proximoHayAjustes()?' y tus ajustes':''}. Prueba con otra opción o con otra área.`:'No hay cursos de esta área en este período.'}</p>`;
  }
  return `<section class="opt-porque opt-ofg px-num" aria-labelledby="opt-ofg-t"><h4 id="opt-ofg-t">${opcion?'O elige OFG por área':'OFG que calzan con este horario'}</h4>${elegir}${cuerpo}</section>`;
}
// «Topa con la ayudantía de MAT1640 (Mié)». Solo ayudantías: una clase encima de otra lo deja fuera.
function optOfgTopes(x){
  return [...new Set(x.topes.map(t=>t.suyo==='ayu'?`Su ayudantía topa con ${t.sigla}`:`Topa con la ayudantía de ${t.sigla}`))].map(t=>`<span class="opt-ofg-tope">${esc(t)}</span>`).join('');
}
// Los cupos con su fecha si la lectura es vieja, igual que en los ramos elegidos.
function optOfgCupos(x){
  if(!Number.isInteger(x.cupos))return '';
  const viejo=proximoCuposViejos(proximoCuposHora(_optOfg.filas.filter(f=>f.sigla===x.sigla)));
  if(!x.cupos)return viejo?' · estaba sin cupos':' · sin cupos';
  return ` · ${viejo?'tenía ':''}${optPlural(x.cupos,'cupo','cupos')}`;
}
function optOfgPintar(foco){
  if(_proximo.armando)proximoPintarRamos();
  else if(document.getElementById('px-horarios'))proximoPintarHorarios();
  if(foco)document.querySelector(foco)?.focus({preventScroll:true});
}
async function optOfgArea(area){
  const periodo=proximoPeriodo(),cliente=proximoCliente(),mio=_optOfg={periodo,area,estado:area?'cargando':'',filas:[],todos:false};
  optOfgPintar('[data-opt-area]');
  if(!area)return;
  try{
    if(!cliente)throw 0;
    const {data,error}=await proximoConEspera(cliente.rpc('catalogo_uc_secciones_area',{p_periodo:periodo,p_area:area}));
    if(error||!Array.isArray(data))throw 0;
    mio.filas=data;mio.estado='listo';
    if(typeof track==='function')track('proximo_ofg_area',{area,cursos:new Set(data.map(f=>f.sigla)).size});
  }catch(e){mio.estado='error';}
  // Si ya eligió otra, esta llegó tarde.
  if(mio!==_optOfg)return;
  const a=document.activeElement;
  optOfgPintar(!a||a===document.body||a.closest?.('.opt-ofg')?'[data-opt-area]':'');
}
function optOfgAgregar(sigla,nrc){
  const p=_proximo,periodo=proximoPeriodo(),filas=_optOfg.filas.filter(f=>f.sigla===sigla),f=filas.find(x=>Number(x.nrc)===nrc);
  if(!f||p.ramos.some(r=>r.sigla===sigla))return;
  if(!proximoCabe(p))return;
  const cuantos=proximoCuantos(p),o=p.armando;
  p.ramos.push({sigla,nombre:proximoNombreLimpio(f.nombre),...(o?{o}:{})});
  p.secciones.set(periodo+'|'+sigla,filas);
  p.seccionesHora=p.seccionesHora||new Map();p.seccionesHora.set(periodo+'|'+sigla,Date.now());
  // Como opción no se fija la sección: se busca la que mejor calce.
  if(!o)p.fijas={...p.fijas,[sigla]:{nrc}};
  // Si toma solo algunos, este es uno más y va sí o sí.
  if(cuantos&&!o){p.cuantos=cuantos+1;p.seguros.add(sigla);}
  Object.assign(p,{guardado:null,opcion:0,rearme:null});
  if(typeof track==='function')track('proximo_ofg_agregado',{});
  // El curso agregado entra arriba de la lista: ni el scroll ni el foco se mueven de
  // donde la persona está mirando. (El foco en el selector lo subía a la vista.)
  const botones=()=>[...document.querySelectorAll('.opt-ofg-lista button')],lista=()=>document.querySelector('.opt-ofg-lista'),alto=()=>lista()?.getBoundingClientRect?.().top;
  const i=botones().findIndex(b=>b.dataset.optOfg===`${sigla}|${nrc}`),y=alto();
  proximoPintarRamos();
  if(o)proximoRecargarHorarios();
  optOfgPintar();
  const d=alto()-y,caja=o&&d&&lista().closest('.px-col,.modal-sheet');
  if(caja)caja.scrollTop+=d;
  (botones()[i]||botones().at(-1)||document.querySelector('[data-opt-area]'))?.focus({preventScroll:true});
  showToast(`${proximoNombreLimpio(f.nombre)} quedó ${o?'como opción':'en tus ramos'}`);
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('change',e=>{if(e.target?.dataset&&'optArea' in e.target.dataset)optOfgArea(e.target.value);});
  document.addEventListener('click',e=>{
    const v=e.target?.closest?.('[data-opt-ofg]')?.dataset.optOfg;
    if(!v)return;
    if(v==='reintentar')optOfgArea(_optOfg.area);
    else if(v==='todos'){
      _optOfg.todos=true;optOfgPintar();
      document.querySelectorAll('.opt-ofg-lista button')[OPT_OFG_PRIMEROS]?.focus({preventScroll:true});
    }else{const [sigla,nrc]=v.split('|');optOfgAgregar(sigla,Number(nrc));}
  });
}
