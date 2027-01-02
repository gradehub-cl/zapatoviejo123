// Armador UC sin depender de nuestra lectura de BuscaCursos (Lucas, 2026-12-23).
// 1. Secciones pegadas: la persona copia los resultados que ve en BuscaCursos y
//    los pega; se leen en su equipo (src/hojas/pegar-buscacursos.js) y el
//    armador las usa como si fueran la oferta: opciones, plan B y NRC.
// 2. «Se llenó»: marca una sección sin cupo y rearma lo que queda, primero sin
//    mover los otros ramos.
// 3. La base común (Lucas, 2026-12-26): lo leído, sin el texto ni el nombre de
//    quien pega, le sirve a quien busca el mismo ramo mientras no tengamos la
//    oferta oficial (supabase/secciones_pegadas.sql).
// Lo propio vive en este equipo, por cuenta y período. A la cuenta van solo los
// planes que se guardan. Los botones llevan data-pb y un único escucha, para que
// el archivo sea el mismo en la web y en la app.
const PROXIMO_LOCAL_KEY='gradehub_uc_secciones';
function proximoPuedePegar(){return PROXIMO_UNIVERSIDADES.has(S.tenant)&&!proximoOferta()&&/^\d{4}-[12]$/.test(proximoPeriodo()||'');}
function proximoLocalLeer(plan){
  let d=null;
  try{d=JSON.parse(localStorage.getItem(PROXIMO_LOCAL_KEY)||'null');}catch(e){}
  if(!d||d.dueno!==plan.dueno||d.periodo!==proximoPeriodo())return plan;
  for(const [sigla,filas] of Object.entries(d.pegadas||{})){
    if(!PROXIMO_SIGLA_RE.test(sigla)||!Array.isArray(filas)||!filas.length)continue;
    plan.pegadas.set(d.periodo+'|'+sigla,filas);
    plan.secciones.set(d.periodo+'|'+sigla,filas);
  }
  for(const x of Array.isArray(d.llenas)?d.llenas:[])if(x&&Number(x.nrc))plan.llenas.set(Number(x.nrc),{sigla:String(x.sigla||''),seccion:Number(x.seccion)||0,...(Number(x.cambio)?{cambio:Number(x.cambio),plan:String(x.plan||'')}:{}),...(x.fija===true?{fija:true}:{}),...(x.seguia===true?{seguia:true}:{})});
  return plan;
}
function proximoLocalGuardar(plan=_proximo){
  const periodo=proximoPeriodo(),pegadas={};
  plan.pegadas.forEach((filas,k)=>{if(k.startsWith(periodo+'|'))pegadas[k.slice(periodo.length+1)]=filas;});
  const llenas=[...plan.llenas].map(([nrc,x])=>({nrc,...x}));
  try{
    if(!Object.keys(pegadas).length&&!llenas.length)localStorage.removeItem(PROXIMO_LOCAL_KEY);
    else localStorage.setItem(PROXIMO_LOCAL_KEY,JSON.stringify({dueno:plan.dueno,periodo,pegadas,llenas}));
  }catch(e){}
}
function proximoLocalOlvidar(){
  try{localStorage.removeItem(PROXIMO_LOCAL_KEY);localStorage.removeItem(ARMADOR_KEY);localStorage.removeItem(ARMADOR_KEY+'_manual');}catch(e){}
  _proximo=proximoEstadoInicial();
}
// ── Lo que quedó a medio armar ──────────────────────────────────────────────
// Ramos, ajustes y la grilla hecha a mano siguen ahí al cerrar o recargar
// (Lucas, 2026-12-26). Solo en este equipo, de esta cuenta, universidad y
// período; a la cuenta siguen yendo solo los planes guardados. Se escribe al
// repintar y se borra al cerrar sesión. Todo lo leído se valida de nuevo.
const ARMADOR_KEY='gradehub_armador';
function armadorLeido(clave,dueno){
  let d=null;
  try{d=JSON.parse(localStorage.getItem(clave)||'null');}catch(e){}
  return d&&d.dueno===dueno&&d.tenant===S.tenant&&d.periodo===proximoPeriodo()?d:null;
}
function armadorEscribir(clave,de,datos){
  try{
    // Vacío, borra solo lo propio: abrir sin sesión no pisa lo de una cuenta.
    if(!datos){if(armadorLeido(clave,de.dueno))localStorage.removeItem(clave);return;}
    const t=JSON.stringify({dueno:de.dueno,tenant:de.tenant,periodo:de.periodo,...datos});
    if(localStorage.getItem(clave)!==t)localStorage.setItem(clave,t);
  }catch(e){}
}
function proximoBorrador(p=_proximo){
  return {ramos:p.ramos.map(({sigla,nombre,nota,requisitos,o})=>({sigla,nombre,nota,requisitos,o})),...(p.areas?.length?{areas:p.areas.slice()}:{}),cuantos:p.cuantos,seguros:[...p.seguros],
    dias:[...p.diasLibres],desde:p.desde,hasta:p.hasta,campus:[...p.campus],formato:[...p.formato],bloqueos:[...p.bloqueos],fijas:p.fijas,topes:p.topes,traslado:p.traslado,acepta:p.acepta,prioridad:p.prioridad};
}
function armadorRecordar(){
  const p=_proximo,m=_manual,dueno=proximoDueno();
  if(p.dueno===dueno&&p.tenant===S.tenant){
    const b=proximoBorrador(p),visto=p.guardado||(p.recien&&p.recien.firma===JSON.stringify(b)?p.recien.id:null);
    armadorEscribir(ARMADOR_KEY,p,p.ramos.length||p.areas.length||proximoHayAjustes(p)?{...b,aMano:!!p.aMano&&!(p.auto&&!m.bloques.length),visto,edita:p.edita,pend:p.base!==proximoFirmaArmado(p)}:null);
  }
  if(m.dueno===dueno&&m.tenant===S.tenant)
    armadorEscribir(ARMADOR_KEY+'_manual',m,m.ramos.length?{ramos:m.ramos,bloques:m.bloques,guardado:m.guardado,tabla:armadorManualTabla().clave}:null);
}
function armadorTextos(x){return Array.isArray(x)?x.filter(t=>typeof t==='string').map(t=>t.slice(0,90)).slice(0,60):[];}
function armadorEsta(plan,s){return plan.ramos.some(r=>r.sigla===s)||plan.areas.some(a=>s==='OFG:'+a.toUpperCase());}
// Los ajustes del borrador o de un plan guardado, validados contra lo de ahora.
function armadorPonerAjustes(plan,d){
  const lista=armadorTextos,mods=armadorModulosValidos(),esta=s=>armadorEsta(plan,s),modulo=x=>Number.isInteger(x)&&mods[x]?x:null;
  plan.fijas={};plan.acepta={};
  for(const [s,f] of Object.entries(d.fijas&&typeof d.fijas==='object'?d.fijas:{})){
    const [k,v]=Object.entries(f||{})[0]||[];
    if(esta(s)&&(k==='nrc'?Number.isSafeInteger(v):['profe','evita'].includes(k)&&typeof v==='string'))plan.fijas[s]={[k]:v};
  }
  Object.assign(plan,{diasLibres:new Set(lista(d.dias).filter(x=>PROXIMO_DIAS_SEMANA.includes(x))),desde:modulo(d.desde),hasta:modulo(d.hasta),
    campus:new Set(lista(d.campus)),formato:new Set(lista(d.formato)),bloqueos:new Set(lista(d.bloqueos).filter(x=>PROXIMO_DIAS_SEMANA.includes(x[0])&&mods[x.slice(1)])),
    topes:d.topes===1?1:0,traslado:d.traslado===true,prioridad:['dias','ventanas','profes'].includes(d.prioridad)?d.prioridad:''});
  // Antes se guardaba `falta`: los ramos a los que podía faltar entero.
  for(const s of lista(d.falta).filter(esta))for(const t of ['lab','cat'])plan.acepta=proximoAceptaCon(plan,s,t,true);
  for(const [s,v] of Object.entries(d.acepta&&typeof d.acepta==='object'?d.acepta:{}).sort(([a])=>a==='*'?-1:1))if(s==='*'||PROXIMO_SIGLA_RE.test(s))
    for(const t of ['ayu','lab','cat'])if(typeof v?.[t]==='boolean'||v?.[t]==='no')plan.acepta=proximoAceptaCon(plan,s,t,v[t]);
}
function armadorRetomar(plan){
  Object.assign(plan,{tenant:S.tenant,periodo:proximoPeriodo()});
  const d=armadorLeido(ARMADOR_KEY,plan.dueno);
  if(!d)return plan;
  for(const r of (Array.isArray(d.ramos)?d.ramos:[]).slice(0,PROXIMO_MAX_OPCIONES)){
    const sigla=r&&String(r.sigla||'');
    if(!PROXIMO_SIGLA_RE.test(sigla||'')||plan.ramos.some(x=>x.sigla===sigla))continue;
    plan.ramos.push({sigla,nombre:String(r.nombre||'').slice(0,80),...(r.nota?{nota:String(r.nota).slice(0,200)}:{}),...(Array.isArray(r.requisitos)?{requisitos:armadorTextos(r.requisitos)}:{}),...(r.o>0&&r.o<99?{o:Number(r.o)}:{})});
    if(proximoUnidades(plan).length>PROXIMO_MAX_RAMOS)plan.ramos.pop();
  }
  plan.areas=[...new Set(armadorTextos(d.areas))].slice(0,3);
  armadorPonerAjustes(plan,d);
  Object.assign(plan,{cuantos:Number.isInteger(d.cuantos)&&d.cuantos>0?d.cuantos:null,seguros:new Set(armadorTextos(d.seguros).filter(x=>armadorEsta(plan,x))),aMano:d.aMano===true,visto:typeof d.visto==='string'?d.visto:null});
  // Lo que alcanzó a cambiar sin guardarse se guarda al volver; lo demás, no.
  plan.edita=typeof d.edita==='string'?d.edita:null;
  plan.base=d.pend===true?null:proximoFirmaArmado(plan);
  if(plan.visto)plan.recien={id:plan.visto,firma:JSON.stringify(proximoBorrador(plan))};
  return plan;
}
// En computador se vuelve al plan guardado que se estaba mirando.
function proximoVolverAlVisto(){
  const p=_proximo,id=p.visto;p.visto=null;
  if(id&&!p.guardado&&proximoGuardados().some(g=>g.id===id&&!g.manual)){p.guardado=p.edita=id;p.base=proximoFirmaArmado(p);}
}
function armadorManualRetomar(m){
  Object.assign(m,{tenant:S.tenant,periodo:proximoPeriodo()});
  const d=armadorLeido(ARMADOR_KEY+'_manual',m.dueno);
  if(!d||d.tabla!==armadorManualTabla().clave||!Array.isArray(d.ramos))return m;
  const g=proximoGuardados().find(x=>x.id===d.guardado);
  // La misma limpieza de un plan guardado, que exige al menos un bloque.
  const ancla={sigla:'-',dia:'L',modulo:1},limpio=copiarHorariosGuardados([{id:'borrador',periodo:m.periodo,manual:true,
    ramos:[...d.ramos.slice(0,PROXIMO_MAX_RAMOS)],bloques:Array.isArray(d.bloques)&&d.bloques.length?d.bloques:[{...ancla,sigla:d.ramos[0]?.sigla}]}])[0];
  if(!limpio)return m;
  if(!(Array.isArray(d.bloques)&&d.bloques.length))limpio.bloques=[];
  _manual=m;
  if(g)armadorManualCargar(g);
  const firma=g?m.firma:'';
  armadorManualCargar(limpio);
  return Object.assign(m,{guardado:g?g.id:null,firma,vista:armadorManualVista()});
}
// Entre lo que trajo el servidor y lo pegado manda lo más nuevo, ramo por ramo.
function proximoFilasVigentes(plan,periodo,sigla,servidor){
  const suyas=plan.pegadas.get(periodo+'|'+sigla),filas=Array.isArray(servidor)?servidor:[];
  // Dos copias a medias se completan: de cada sección queda la más nueva.
  if(suyas&&filas.some(f=>f.compartida)){
    const porNrc=new Map(suyas.map(f=>[Number(f.nrc),f]));
    for(const f of filas){const ya=porNrc.get(Number(f.nrc));if(!ya||Date.parse(f.vista_por_ultima_vez)>Date.parse(ya.vista_por_ultima_vez))porNrc.set(Number(f.nrc),f);}
    return [...porNrc.values()].sort((a,b)=>a.seccion-b.seccion);
  }
  return suyas&&(!filas.length||proximoCuposHora(suyas)>proximoCuposHora(filas))?suyas:filas;
}
// Lo que se está mirando salió de lo pegado, no de nuestra lectura.
function proximoSonPegadas(filas){return !!(filas&&filas.length&&filas.every(f=>f&&f.pegada));}
function proximoTienePegadas(plan=_proximo,periodo=proximoPeriodo()){
  return plan.ramos.some(r=>plan.pegadas.has(periodo+'|'+r.sigla)||proximoSonCompartidas(plan.secciones.get(periodo+'|'+r.sigla)));
}
// ── La base común ───────────────────────────────────────────────────────────
function proximoSonCompartidas(filas){return !!(filas&&filas.some(f=>f&&f.compartida));}
let _compartidasNoHay=false; // La base todavía no tiene la función: no se insiste.
async function proximoTraerCompartidas(cliente,periodo,sigla){
  if(_compartidasNoHay||typeof currentUser==='undefined'||!currentUser||!/^\d{4}-[12]$/.test(periodo))return [];
  try{
    const {data,error}=await proximoConEspera(cliente.rpc('uc_secciones_de_estudiantes',{p_periodo:periodo,p_sigla:sigla}));
    if(error&&error.code==='PGRST202')_compartidasNoHay=true;
    if(error&&error.code!=='PGRST202')return null; // No se sabe: no es «nadie la pegó».
    return !error&&Array.isArray(data)?data.map(f=>({...f,vigente:true,pegada:true,compartida:true})):[];
  }catch(e){return null;}
}
// Manda las secciones leídas, no el texto. Si no se sabe de qué semestre son,
// no se manda nada. Que falle no le importa a quien pegó: lo suyo ya está.
async function proximoCompartirPegadas(leido){
  const cliente=proximoCliente(),periodo=proximoPeriodo();
  if(_compartidasNoHay||!cliente||typeof currentUser==='undefined'||!currentUser||!leido.periodo||leido.periodo!==periodo)return;
  const filas=[...leido.porSigla.values()].flat().filter(f=>f.horario.every(h=>h.modulo&&h.dias.length)).slice(0,600)
    .map(f=>({nrc:f.nrc,sigla:f.sigla,seccion:f.seccion,profesores:f.profesores,campus:f.campus,vacantes_total:f.vacantes_total,vacantes_disponibles:f.vacantes_disponibles,horario:f.horario}));
  if(!filas.length)return;
  try{
    const {error}=await cliente.rpc('uc_secciones_pegar',{p_periodo:periodo,p_filas:filas});
    if(error&&error.code==='PGRST202')_compartidasNoHay=true;
  }catch(e){}
}
// Sin la oferta oficial, al elegir un ramo se mira si alguien ya lo pegó.
function proximoPreguntarCompartidas(){
  const plan=_proximo,periodo=proximoPeriodo();
  if(!proximoPuedePegar()||!_proximoHayOferta.falta||_proximoHayOferta.periodo!==periodo||_compartidasNoHay||!proximoCliente())return;
  const vistas=plan.preguntadas||(plan.preguntadas=new Map());
  const siglas=plan.ramos.map(r=>r.sigla).filter(s=>!proximoTieneSecciones(plan,periodo,s)&&!(Date.now()-(vistas.get(s)||0)<PROXIMO_VIGENCIA_MS));
  if(!siglas.length)return;
  siglas.forEach(s=>vistas.set(s,Date.now()));
  proximoCargarSecciones(plan,periodo,siglas).then(ok=>{
    if(!ok)siglas.forEach(s=>vistas.delete(s));
    if(plan!==_proximo||!siglas.some(s=>proximoTieneSecciones(plan,periodo,s)))return;
    proximoPintarRamos();
    if(plan.paso==='todo')proximoRecargarHorarios();
  });
}
// Lo pegado queda como oferta del período. Una sección que ahora trae cupos
// deja de estar marcada llena.
function proximoUsarPegadas(porSigla){
  const p=_proximo,periodo=proximoPeriodo();
  porSigla.forEach((filas,sigla)=>{
    p.pegadas.set(periodo+'|'+sigla,filas);
    p.secciones.set(periodo+'|'+sigla,filas);
    for(const f of filas)if(f.vacantes_disponibles>0)p.llenas.delete(Number(f.nrc));
  });
  Object.assign(p,{opcion:0,rearme:null});
  proximoLocalGuardar(p);
}
function proximoPegarHTML(texto='¿Ya está en BuscaCursos? Copia los resultados, pégalos acá y te armamos horarios sin topes, con plan B.'){
  return proximoPuedePegar()?`<div class="px-a-mano pb-entrada">${texto?`<p>${esc(texto)}</p>`:''}<button type="button" class="btn-cancel" data-pb="abrir">Pegar desde BuscaCursos</button></div>`:'';
}
// La hoja se baja al abrirla (hojas.js).
function abrirPegarBuscacursos(...a){return llamarDiferido('hojas.js',abrirPegarBuscacursos,a);}
// Ramos en espera (src/hojas/ramos-en-espera.js): hasta que llega hojas.js no hay
// botón ni promesa de avisar. Si hace falta uno, se baja al tiro.
function esperaPoner(){return false;}
function esperaQuitar(){}
function esperaSigue(){return false;}
function esperaBotonHTML(sigla,s){if(s.cupos===0)void cargarBundleDiferido('hojas.js');return '';}
function pintarEsperaInicio(){if(S.ramosEspera?.length)void cargarBundleDiferido('hojas.js');return false;}

// ── Se llenó una sección ────────────────────────────────────────────────────
function proximoEstaLlena(nrc){return _proximo.llenas.has(Number(nrc));}
// El plan que se está cambiando o rearmando, si sigue guardado.
function proximoRearmePlan(){
  const id=_proximo.rearme&&_proximo.rearme.plan;
  return _proximo.guardado?null:id?proximoGuardados().find(g=>g.id===id)||null:proximoEditado();
}
function proximoRearmeGuardarHTML(i){
  const g=proximoRearmePlan();
  return g?`<button type="button" class="btn-confirm px-guardar" data-pb="actualizar" data-i="${Number(i)}">Guardar en ${esc(g.nombre)}</button>`:'';
}
function proximoRepintarPlanes(){proximoPintarHorarios();proximoPintarGuardados();}
// Repintar borra el botón tocado: el foco vuelve a «Se llenó» del mismo ramo (o
// al primero, sin sigla). La pestaña y el armador pueden tener el mismo botón;
// solo el de la pestaña lleva data-plan.
function proximoEnfocarLlena(sigla=null,planId=null){
  ([...document.querySelectorAll('[data-pb="llena"]')].find(b=>(b.dataset.plan||null)===planId&&(!sigla||b.dataset.sigla===sigla))
    // En computador ese botón va dentro del ramo: si está cerrado, el ramo.
    ||document.querySelector('#px-ramos .am-ramo-elegir'))?.focus?.({preventScroll:true});
}
// En el plan guardado, la sección llena cede su lugar a otra del mismo horario:
// así el NRC a la vista, el aviso y los ramos que se cargan después son los que
// de verdad se inscriben.
function proximoCambiarSeccion(g,sigla,otra){
  const fila=(_proximo.secciones.get(g.periodo+'|'+sigla)||[]).find(f=>Number(f.nrc)===Number(otra.nrc));
  S.horariosGuardados=proximoGuardados().map(x=>x.id!==g.id?x:{...x,ramos:x.ramos.map(r=>r.sigla!==sigla?r:{...r,seccion:otra.seccion,nrc:otra.nrc,
    profesores:fila?(fila.profesores||[]).slice(0,3):[],
    otras:[...(r.otras||[]).filter(o=>Number(o.nrc)!==Number(otra.nrc)),{seccion:r.seccion,nrc:r.nrc}]})});
  save();
}
// `planId`: desde la pestaña del teléfono, donde el armador no está abierto.
async function proximoSeLleno(sigla,nrc,planId=null){
  if(_proximo.dueno!==proximoDueno())_proximo=proximoEstadoInicial(proximoDueno());
  const p=_proximo,n=Number(nrc);
  let g=planId?proximoGuardados().find(x=>x.id===planId):proximoGuardadoVisto();
  if(!n||(planId&&!g))return;
  if(p.llenas.has(n)){proximoLlenaDeshacer([n],planId);return;}
  const opcion=g?null:proximoResultadoActual().resultado.combinaciones[p.opcion];
  // Una opción que ya está guardada es ese plan: lo inscrito no se mueve.
  if(opcion)g=proximoGuardadoDe(opcion,proximoPeriodo())||null;
  const c=g?proximoComboDeGuardado(g):opcion;
  const ramo=c&&c.ramos.find(r=>r.sigla===sigla),sec=ramo&&ramo.secciones.find(s=>Number(s.nrc)===n);
  if(!sec)return;
  // Lo que cambia por marcarla queda en la marca, para poder deshacerlo entero.
  const marca={sigla,seccion:sec.seccion,...(esperaSigue(n)?{seguia:true}:{})},deshacer={etiqueta:'Deshacer',alTocar:()=>proximoLlenaDeshacer([n],planId)};
  if(!g&&Number(p.fijas[sigla]?.nrc)===n)marca.fija=true;
  p.llenas.set(n,marca);
  // La quería y se llenó: se le avisa si se libera (ramos-en-espera.js).
  if(!g||g.periodo===proximoPeriodo())esperaPoner(sigla,n,sec.seccion,true);
  if(typeof track==='function')track('proximo_seccion_llena',{guardado:!!g});
  const periodo=proximoPeriodo();
  const otra=ramo.secciones.find(s=>Number(s.nrc)!==n&&!p.llenas.has(Number(s.nrc))&&!s.noEsta&&s.cupos!==0);
  // Con el mismo horario en otra sección no hay nada que rearmar.
  if(otra){
    if(g&&Number(ramo.secciones[0].nrc)===n){Object.assign(marca,{cambio:Number(otra.nrc),plan:g.id});proximoCambiarSeccion(g,sigla,otra);}
    else if(!g){p.rearme=null;if(p.fijas[sigla]&&Number(p.fijas[sigla].nrc)===n){p.fijas={...p.fijas};delete p.fijas[sigla];}}
    proximoLocalGuardar(p);
    proximoRepintarPlanes();proximoEnfocarLlena(sigla,planId);
    showToast(g?`${g.nombre} ahora usa la sección ${otra.seccion}, con el mismo horario`:`Usa la sección ${otra.seccion}: tiene el mismo horario`,false,deshacer);
    return;
  }
  proximoLocalGuardar(p);
  // Un plan guardado sin la oferta a mano: queda marcada, con su plan B a la vista.
  const conOferta=()=>g.periodo===periodo&&g.ramos.every(r=>proximoTieneSecciones(p,periodo,r.sigla));
  const tocado=document.activeElement;
  if(g&&!conOferta()&&g.periodo===periodo)await proximoCargarSecciones(p,periodo,g.ramos.map(r=>r.sigla));
  if(p!==_proximo||!p.llenas.has(n))return;
  if(g&&!conOferta()){
    // Si mientras cargaba pasó a otro control, el foco se queda ahí.
    const sigue=[tocado,document.body].includes(document.activeElement);
    proximoRepintarPlanes();
    if(sigue)proximoEnfocarLlena(sigla,planId);
    showToast(ramo.planB?.length?'Marcada llena. Prueba con su plan B':'Marcada llena. Pega las secciones de BuscaCursos para rearmar',false,deshacer);
    return;
  }
  if(planId)armaHorarioCambiar(planId);
  const inscritos=g?g.ramos.filter(r=>r.sigla!==sigla&&(g.inscritos||[]).includes(r.sigla)).map(r=>r.sigla):(p.rearme?.inscritos||[]).filter(x=>x!==sigla);
  const fijas={...p.fijas};
  if(fijas[sigla]&&Number(fijas[sigla].nrc)===n)delete fijas[sigla];
  // Lo inscrito no se mueve; del resto se conserva el horario, no la sección.
  // `original`: el horario de antes, para mover lo menos posible (src/optimizador/).
  const conserva={},soloInscritos={},original=Object.fromEntries(c.ramos.map(r=>[r.sigla,r.secciones.map(s=>Number(s.nrc))]));
  for(const r of c.ramos){
    if(r.sigla===sigla)continue;
    if(inscritos.includes(r.sigla))conserva[r.sigla]=soloInscritos[r.sigla]=[Number(r.secciones[0].nrc)];
    else conserva[r.sigla]=r.secciones.map(s=>Number(s.nrc));
  }
  const antes={guardado:p.guardado,opcion:p.opcion,rearme:p.rearme&&{...p.rearme}};
  Object.assign(p,{guardado:null,opcion:0,fijas});
  // De los candidatos, se rearma con los mismos ramos de esta opción.
  const toma=c.ramos.length<p.ramos.length+p.areas.length?c.ramos.map(r=>r.sigla):null;
  p.rearme={sigla,seccion:sec.seccion,nrc:n,inscritos,conserva,original,toma,movidos:false,antes,plan:g?g.id:p.rearme?.plan||null};
  // Mover otros ramos solo si sin eso no queda nada, o nada con cupos.
  const mejor=()=>{const c=proximoResultadoActual().resultado.combinaciones[0];return !c?0:armadorSinCupos(c)?1:2;};
  const quieto=mejor();
  if(quieto<2){
    Object.assign(p.rearme,{conserva:soloInscritos,movidos:true});
    if(quieto&&mejor()<2)Object.assign(p.rearme,{conserva,movidos:false,soloSinCupos:true});
    // Y cambiar un ramo por otro de la lista, solo si con estos no hay cómo.
    else if(toma&&!quieto&&!mejor()){
      Object.assign(p.rearme,{toma:null,cambia:true});
      if(!mejor())Object.assign(p.rearme,{toma,cambia:false});
    }
  }
  proximoPintarHorarios();
  document.getElementById('pb-rearme')?.focus?.();
}
// Suelta los ramos que se estaban conservando, menos los ya inscritos. Tocarlo
// de nuevo los deja otra vez donde estaban.
function proximoRearmeMover(){
  const r=_proximo.rearme;
  if(!r)return;
  if(r.quietos)Object.assign(r,{conserva:r.quietos,quietos:null,movidos:false});
  else Object.assign(r,{quietos:r.conserva,conserva:Object.fromEntries(Object.entries(r.conserva).filter(([s])=>r.inscritos.includes(s))),movidos:true});
  _proximo.opcion=0;
  proximoPintarHorarios();
  document.getElementById('pb-rearme')?.focus?.({preventScroll:true});
}
// Deshacer una marca devuelve lo que había antes de ponerla: la sección del plan
// guardado, la que estaba fijada y el horario que se miraba (Lucas, 2026-12-31).
function proximoLlenaDeshacer(nrcs,planId=null){
  const p=_proximo;
  let antes=null,sigla=null;
  // De la última a la primera: cada una vuelve a lo que dejó la anterior.
  for(const n of [...p.llenas.keys()].reverse().filter(x=>nrcs.includes(x))){
    const x=p.llenas.get(n);
    p.llenas.delete(n);sigla=x.sigla;
    if(!x.seguia)esperaQuitar(n);
    if(x.fija&&!p.fijas[sigla]&&p.ramos.some(r=>r.sigla===sigla))p.fijas={...p.fijas,[sigla]:{nrc:n}};
    if(x.cambio){
      let usa=x.cambio;
      while(p.llenas.get(usa)?.cambio)usa=p.llenas.get(usa).cambio;
      const g=proximoGuardados().find(y=>y.id===x.plan),r=g?.ramos.find(y=>y.sigla===sigla);
      // Si ya la inscribió o la cambió por su cuenta, no se toca.
      if(r&&Number(r.nrc)===usa&&!(g.inscritos||[]).includes(sigla))proximoCambiarSeccion(g,sigla,{nrc:n,seccion:x.seccion});
    }
    if(p.rearme?.nrc===n){antes=p.rearme.antes;p.rearme=antes.rearme;continue;}
    // Una marca más vieja que la que se está rearmando: esa sección vuelve a
    // servir y la más nueva sigue llena.
    const mira=p.rearme;let hijo=mira;
    while(hijo&&hijo.antes?.rearme?.nrc!==n)hijo=hijo.antes?.rearme;
    if(mira?.conserva[sigla])mira.conserva={...mira.conserva,[sigla]:hijo?hijo.antes.rearme.original[sigla]:[...mira.conserva[sigla],n]};
    if(hijo)hijo.antes=hijo.antes.rearme.antes;
  }
  if(!sigla)return;
  if(antes)Object.assign(p,antes);
  if(p.rearme&&!p.guardado&&!proximoResultadoActual().resultado.combinaciones.length)Object.assign(p,{rearme:null,opcion:0});
  proximoLocalGuardar(p);proximoRepintarPlanes();
  proximoEnfocarLlena(sigla,planId);
}
function proximoLlenasDe(siglas){return [...(_proximo.llenas||[])].filter(([,x])=>siglas.includes(x.sigla));}
function proximoDeshacerBoton(nrcs,que,texto='Deshacer',planId=''){
  return `<button type="button" class="px-enlace" data-pb="deshacer" data-nrc="${nrcs.join()}"${planId?` data-plan="${esc(planId)}"`:''} aria-label="${esc(`Deshacer: ${que}`)}">${texto}</button>`;
}
// Qué se marcó lleno y qué pasó con el resto. `hay`: quedó alguna opción.
function proximoLlenasHTML(hay){
  const p=_proximo,r=p.rearme,llenas=proximoLlenasDe(p.ramos.map(x=>x.sigla)),espera=llenas.some(([nrc])=>esperaSigue(nrc));
  if(!llenas.length)return '';
  const cuantos=(r?.toma||proximoUnidades(p)).length,otros=cuantos>1;
  const texto=!r?'':!hay?(r.inscritos.length?`No queda otra forma de tomar ${r.sigla} sin topar con lo que ya inscribiste.`:'No queda otra forma de juntar estos ramos.')
    :r.soloSinCupos&&!r.movidos?'Lo único que calza ahora no tiene cupos.':!otros?'':r.cambia?'Con los mismos ramos no hay cómo: estas opciones cambian alguno por otro de tu lista.':!r.movidos?'Tus otros ramos quedan en el mismo horario.'
    :r.inscritos.length?'Estas opciones mueven otros ramos, pero no lo que ya inscribiste.':'Estas opciones también mueven otros ramos.';
  const puedeMover=r&&!r.movidos&&otros&&!r.soloSinCupos&&r.inscritos.length<cuantos-1;
  const mover=puedeMover?'Ver más opciones moviendo otros ramos':r?.quietos?'Dejar mis otros ramos donde estaban':'';
  return `<div class="px-viejos pb-rearme" id="pb-rearme" role="status" tabindex="-1"><ul class="pb-llenas">${llenas.map(([n,x])=>`<li><span class="px-viejos-titulo px-num">Sin la secc. ${esc(x.seccion)} de ${esc(x.sigla)}</span>${proximoDeshacerBoton([n],`se llenó la sección ${x.seccion} de ${x.sigla}`)}</li>`).join('')}</ul>${texto||espera?`<p>${esc([texto,espera?`Si se libera${llenas.length>1?' una':''}, te avisamos en Inicio.`:''].filter(Boolean).join(' '))}</p>`:''}
    ${mover||llenas.length>1?`<div class="pb-rearme-acciones">${mover?`<button type="button" class="px-enlace" data-pb="mover">${mover}</button>`:''}${llenas.length>1?proximoDeshacerBoton(llenas.map(([n])=>n),'todas las secciones llenas','Deshacer todas'):''}</div>`:''}</div>`;
}
// Al lado del ramo: marcar la sección que se mira y deshacer las ya marcadas, sin
// salir a buscarlas (HIG: Undo and redo).
function proximoLlenaBotonHTML(sigla,s,planId=''){
  const si=proximoEstaLlena(s.nrc);
  return (s.nrc&&!s.noEsta?`<button type="button" class="px-enlace px-fijar" data-pb="llena" data-sigla="${esc(sigla)}" data-nrc="${Number(s.nrc)}"${planId?` data-plan="${esc(planId)}"`:''} aria-pressed="${si}" aria-label="${esc(`${si?'Quitar la marca de llena a':'Marcar llena'} la sección ${s.seccion} de ${sigla}`)}">${si?'Marcada llena · deshacer':'Marcar llena'}</button>${esperaBotonHTML(sigla,s)}`:'')
    +proximoLlenasDe([sigla]).filter(([n])=>n!==Number(s.nrc)).map(([n,x])=>`<span class="pb-marca px-num"><span>Secc. ${esc(x.seccion)} marcada llena</span>${proximoDeshacerBoton([n],`se llenó la sección ${x.seccion} de ${sigla}`,'Deshacer',planId)}</span>`).join('');
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-pb]'):null;
  if(!b)return;
  const que=b.dataset.pb;
  if(que==='abrir')abrirPegarBuscacursos();
  else if(que==='llena')void proximoSeLleno(b.dataset.sigla,b.dataset.nrc,b.dataset.plan||null);
  else if(que==='actualizar')proximoGuardarHorario(Number(b.dataset.i),proximoRearmePlan()?.id);
  else if(que==='mover')proximoRearmeMover();
  else if(que==='deshacer')proximoLlenaDeshacer(b.dataset.nrc.split(',').map(Number),b.dataset.plan||null);
});
