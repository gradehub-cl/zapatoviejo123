// ─── ARMA TU HORARIO A MANO (U sin oferta pública; Lucas, 2026-12-16) ──────
// En la UC el armador propone horarios con la oferta de BuscaCursos. El resto
// de las universidades no publica algo así que podamos leer, así que ahí el
// estudiante elige sus ramos del catálogo y los ubica él mismo en la grilla,
// tocando los bloques de su U (BLOQUES_HORARIO en src/data/horarios.js; la U o
// carrera sin tabla usa bloques de una hora, armadorBloquesGenericos).
//
// Lo que se guarda es el mismo `horariosGuardados` del armador UC, con
// `manual: true`: los ramos llevan su sigla si el catálogo la tiene (si no, el
// nombre hace de clave) y no tienen sección ni NRC. Mientras se arma vive en
// memoria y se olvida al cambiar de cuenta. Plan A a D, igual que en la UC.
//
// Horarios por consenso (Lucas 16-12): cada ramo puede llevar su sección, y
// lo que otros de la misma U pusieron para ese ramo y sección se sugiere
// (horario_consenso.sql): desde 1 persona se muestra, con 3 iguales queda
// confirmado. Lo que se toma de una sugerencia se guarda con `sugerido: true`
// hasta que la persona lo cambie, para que no cuente como aporte propio.
//
// Web, Android e iOS (Lucas 16-12: «casi todo va a los 3 canales»). Sin
// listeners en el HTML: todo se conecta acá con un solo listener por caja,
// así este archivo es idéntico en main e ios.
const ARMADOR_MANUAL_TIPOS=[['CLAS','Clase'],['AYU','Ayudantía']];
const ARMADOR_MANUAL_DIAS=['L','M','W','J','V','S'];
let _manual=armadorManualEstado();

function armadorManualEstado(dueno=null){
  return {dueno,...(dueno?{tenant:S.tenant,periodo:proximoPeriodo()}:{}),ramos:[],bloques:[],activo:null,tipo:'CLAS',guardado:null,firma:'',verSabado:false};
}
// Toda U con cuenta de estudiante que no sea la UC (ahí manda BuscaCursos).
function armadorManualDisponible(estado=typeof S!=='undefined'?S:null){
  return !!(estado&&estado.tenant)&&!PROXIMO_UNIVERSIDADES.has(estado.tenant);
}
function armadorManualTabla(estado=S){
  return bloquesHorarioDe(estado.tenant,estado.carrera)||armadorBloquesGenericos();
}
// Un plan guardado recuerda con qué tabla se armó (`tabla`). Si la U estrena
// tabla (UDP, USACH, USM, UCSC y PUCV el 2026-12-19; antes usaban bloques de
// una hora) o la persona cambia de carrera, el módulo 3 ya no es la misma
// hora: cada bloque pasa al de la tabla nueva que más se le cruza, para que la
// clase siga a la misma hora. Los planes sin `tabla` son anteriores al
// 2026-12-16 y se armaron con la tabla de ese día. Función pura: devuelve el
// mismo plan si no hay nada que mover.
const ARMADOR_TABLAS_NUEVAS_19_12=new Set(['udp','usach','usm','ucsc','pucv']);
function armadorManualTablaPorClave(clave){
  if(clave==='horas')return armadorBloquesGenericos();
  const t=typeof BLOQUES_HORARIO!=='undefined'&&Object.prototype.hasOwnProperty.call(BLOQUES_HORARIO,clave)?BLOQUES_HORARIO[clave]:null;
  return t?{clave,bloques:t.bloques}:null;
}
function armadorManualPlanAlDia(g,estado=S){
  if(!g||!g.manual||!Array.isArray(g.bloques)||!estado||!estado.tenant)return g;
  const nueva=armadorManualTabla(estado);
  const vieja=g.tabla||(ARMADOR_TABLAS_NUEVAS_19_12.has(nueva.clave)?'horas':nueva.clave);
  if(vieja===nueva.clave)return g;
  const antes=armadorManualTablaPorClave(vieja);
  if(!antes)return g;
  const min=h=>{const [a,b]=String(h).split(':').map(Number);return a*60+b;};
  const horas=new Map(antes.bloques.map(b=>[Number(b.etiqueta),[min(b.inicio),min(b.fin)]]));
  const vistos=new Set(),bloques=[];
  for(const b of g.bloques){
    const h=horas.get(b.modulo);
    if(!h)continue;
    let mejor=null,cruce=0;
    for(const n of nueva.bloques){
      const c=Math.min(h[1],min(n.fin))-Math.max(h[0],min(n.inicio));
      if(c>cruce){cruce=c;mejor=Number(n.etiqueta);}
    }
    const k=b.sigla+'|'+b.dia+'|'+mejor;
    if(mejor===null||vistos.has(k))continue;
    vistos.add(k);bloques.push({...b,modulo:mejor});
  }
  return {...g,tabla:nueva.clave,bloques};
}
// La clave de un ramo: su sigla si la tiene; si no, su nombre. Con la misma
// limpieza que copiarHorariosGuardados, para que lo guardado calce.
function armadorManualClave(sigla,nombre){
  const limpio=x=>String(x||'').replace(/\s+/g,' ').trim();
  return (limpio(sigla).toUpperCase()||limpio(nombre)).slice(0,60);
}
// Lo que cabe en una celda del celular: la sigla, o el nombre acortado.
function armadorManualCorto(r){
  if(r.siglaReal)return r.siglaReal;
  const fuera=new Set(['de','del','la','las','el','los','y','e','en','a','al','para','con','por']);
  const palabras=String(r.nombre||r.sigla||'').split(/\s+/).filter(Boolean);
  const ultima=palabras.length>1?palabras[palabras.length-1]:'';
  const numero=/^([IVX]{1,4}|\d{1,2})$/.test(ultima)?' '+ultima:'';
  const base=palabras.filter(p=>!fuera.has(p.toLowerCase()));
  const primera=(base[0]||palabras[0]||'').slice(0,7);
  return primera+numero;
}
// Para la grilla de un plan guardado: sigla, o nombre corto.
function armadorManualEtiquetas(g){
  const porClave=new Map((g.ramos||[]).map(r=>[r.sigla,{sigla:r.sigla,nombre:r.nombre,siglaReal:r.sigla!==armadorManualClave('',r.nombre)?r.sigla:''}]));
  return b=>armadorManualCorto(porClave.get(b.sigla)||{sigla:b.sigla,nombre:b.sigla});
}
function armadorManualOrden(){return _manual.ramos.map(r=>r.sigla);}
function armadorManualFirma(p=_manual,conNoVoy=true){
  return JSON.stringify([p.ramos.map(r=>[r.sigla,r.seccion??null,r.nrc??null,!!r.sugerido]),p.bloques.map(b=>[b.sigla,b.dia,b.modulo,b.tipo,...(conNoVoy&&proximoNoVa(b)?['no']:[])]).sort()]);
}
// Días con clase, ventanas (módulos libres entre dos clases del mismo día) y topes.
function armadorManualResumen(bloques){
  const porDia=new Map(),fijos=new Set(),celdas=new Map(),duros=new Map(),faltas=new Map();
  for(const b of bloques){
    if(!proximoNoVa(b)){
      if(b.fijo)fijos.add(b.dia);
      if(!porDia.has(b.dia))porDia.set(b.dia,new Set());
      porDia.get(b.dia).add(b.modulo);
    }
    const k=b.dia+'|'+b.modulo;
    if(!celdas.has(k))celdas.set(k,new Set());
    celdas.get(k).add(b.sigla);
    if(!proximoAcepta(b.sigla,armadorTipoTope(b)))duros.set(k,(duros.get(k)||new Set()).add(b.sigla));
    else if(!faltas.has(k))faltas.set(k,b);
  }
  let ventanas=0;
  for(const mods of porDia.values()){const l=[...mods].sort((a,b)=>a-b);ventanas+=l[l.length-1]-l[0]+1-l.length;}
  const topes=[...celdas.entries()].filter(([,s])=>s.size>1).map(([k,s])=>{const [dia,modulo]=k.split('|');// Vale si a lo más una de las clases es de las que no puede perder.
    return {dia,modulo:Number(modulo),siglas:[...s],falta:(duros.get(k)?.size||0)<2?faltas.get(k):null};});
  return {diasFijos:fijos.size,diasTotales:porDia.size,ventanas,topes};
}

// ── Abrir ───────────────────────────────────────────────────────────────────
function armadorManualPreparar(){
  const dueno=proximoDueno();
  // Los ajustes (día libre, horas) son los mismos del armador con oferta.
  if(_proximo.dueno!==dueno)_proximo=proximoEstadoInicial(dueno);
  if(_manual.dueno!==dueno)_manual=armadorManualRetomar(armadorManualEstado(dueno));
  armadorManualCargarConsenso();
  // Las mallas de casi todas las U viven en un archivo aparte: al llegar, el
  // buscador y las sugerencias de la malla se completan solos.
  if(typeof cargarMallasUC==='function'&&!(typeof mallasExtraDe==='function'&&mallasExtraDe(S.tenant))){
    let carga;
    try{carga=cargarMallasUC(S.tenant);}catch(e){return;}
    Promise.resolve(carga).then(ok=>{
      if(!ok||!document.getElementById('am-ramos'))return;
      armadorManualPintarRamos();
      const q=document.getElementById('am-buscar');if(q&&q.value)armadorManualBuscar(q.value);
    }).catch(()=>{});
  }
}
// Con oferta (la UC) también se llega acá cuando esta no nos ha llegado: solo
// cuentan los planes hechos a mano, los otros se abren en su armador.
function armadorManualUltimoPlan(){
  const l=proximoGuardados().filter(g=>g.manual||proximoSoloManual());
  return l[l.length-1]||null;
}
// Empieza con los ramos que ya había elegido en el armador con oferta. Si
// `sigue` (venía de acá y solo fue a mirar la oferta), conserva lo que ya
// había ubicado, la sección, el NRC y el plan que estaba editando.
function armadorManualTraer(ramos,sigue=false){
  const dueno=proximoDueno(),antes=sigue&&_manual.dueno===dueno?_manual:null;
  _manual=armadorManualEstado(dueno);
  _manual.ramos=ramos.map(r=>antes?.ramos.find(x=>x.sigla===r.sigla)
    ||{sigla:armadorManualClave(r.sigla,r.nombre),nombre:r.nombre||r.sigla,siglaReal:r.sigla,seccion:null,nrc:null,sugerido:false});
  if(antes){
    // Los que no tienen sigla no viajan al armador con oferta: siguen acá.
    _manual.ramos.push(...antes.ramos.filter(r=>!PROXIMO_SIGLA_RE.test(r.sigla)));
    const claves=new Set(_manual.ramos.map(r=>r.sigla));
    Object.assign(_manual,{bloques:antes.bloques.filter(b=>claves.has(b.sigla)),guardado:antes.guardado,firma:antes.firma,vista:antes.vista});
  }
  _manual.activo=_manual.ramos[0]?.sigla||null;
}
function armadorManualVolverHTML(){
  // Mientras no se sepa si hay oferta no se prometen horarios que quizás no existen.
  const sabe=!!proximoOferta()||_proximoHayOferta.periodo===proximoPeriodo()&&_proximoHayOferta.falta===false;
  return proximoSoloManual()?'':`<button type="button" class="px-enlace am-volver" data-am="oferta">${sabe||proximoTienePegadas()?`Volver a los horarios con ${esc(proximoFuente())}`:'Volver a elegir ramos'}</button>${_proximoHayOferta.falta&&proximoPuedePegar()?'<button type="button" class="px-enlace am-volver" data-pb="abrir">Pegar desde BuscaCursos</button>':''}`;
}
// Inicio y la Agenda no prometen bloques que el armador después dice no tener.
function armadorManualGrillaTexto(estado=S){
  return armadorManualTabla(estado).generica?'una grilla por horas':'los bloques de tu universidad';
}
function armadorManualCabeceraTexto(){
  const t=armadorManualTabla();
  return t.generica
    ?'Elige tus ramos del catálogo y toca la grilla para ubicar sus clases. Todavía no tenemos los bloques de tu universidad, así que la grilla va por horas.'
    :`Elige tus ramos del catálogo y toca la grilla para ubicar sus clases. La grilla usa los bloques de tu universidad (${t.nombre}).`;
}
// Teléfono o computador, siempre en una sola hoja: ramos arriba (o a la
// izquierda en pantalla ancha) y la grilla para tocar.
function armadorManualAbrir(volviendo=false){
  armadorManualPreparar();
  if(!volviendo&&typeof track==='function')track('armador_manual_abierto',{ancho:proximoEsAncho(),tenant:S.tenant});
  // En computador, entre semestres, el armador vive en la pestaña.
  if(proximoEsAncho()&&typeof armaHorarioActivo==='function'&&armaHorarioActivo()&&typeof showTab==='function'){
    if(typeof closeModal==='function')closeModal();showTab('agenda');return;
  }
  if(!_manual.ramos.length&&!_manual.guardado&&!_manual.nuevo){const g=armadorManualUltimoPlan();if(g)armadorManualCargar(g);}
  const caja=document.getElementById('modal-content');
  if(proximoEsAncho()){
    // En computador la ventana es el mismo armador de la pestaña, a pantalla completa.
    const antes=document.querySelector('#modal.open #px-buscar,#modal.open #am-buscar')?.value||'';
    caja.innerHTML=armadorManualColumnasHTML(true);
    caja.querySelector('.px-cerrar')?.addEventListener('click',()=>closeModal());
    openModal();
    armadorManualConectar(caja.querySelector('.am-hoja'));
    armadorManualPintar();
    if(antes){document.getElementById('am-buscar').value=antes;armadorManualBuscar(antes);}
    return;
  }
  caja.innerHTML=`<div class="am-hoja">
    <div class="am-cab">
      <div class="am-cab-texto"><div class="modal-title">Arma tu horario <span class="am-periodo">${esc(proximoPeriodo()||'')}</span></div>
      <p class="modal-desc">${esc(armadorManualCabeceraTexto())}</p></div>
      <button type="button" class="px-cerrar" aria-label="Cerrar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </div>
    <div id="am-enlaces" class="am-enlaces"></div>
    ${armadorManualCuerpoHTML()}
  </div>`;
  // En la app la X se muda a la barra, fuera de .am-hoja: lleva su propio aviso.
  caja.querySelector('.px-cerrar')?.addEventListener('click',()=>closeModal());
  openModal();
  armadorManualConectar(caja.querySelector('.am-hoja'));
  armadorManualPintar();
}
// Buscar o configurar, la grilla con sus planes y los ramos elegidos.
function armadorManualColumnasHTML(ventana=false){
  return `<div class="px-pantalla am-hoja am-incrustado">
    ${armadorBarraHTML(ventana)}
    <div class="px-cuerpo">
      ${armadorIzquierdaHTML(armadorManualBuscadorHTML('Nombre o sigla'))}
      <section class="px-col px-col-grilla" aria-label="Tu semana">
        <div id="am-aviso"></div>
        <div id="am-grilla-zona"></div>
      </section>
      ${armadorDerechaHTML('<ul id="am-ramos" class="am-ramos" aria-live="polite"></ul>')}
    </div>
  </div>`;
}
// Dentro de la pestaña «Arma tu horario» en computador. Si ya está, no se
// rehace: se perdería lo escrito en el buscador.
function armadorManualIncrustar(caja){
  armadorManualPreparar();
  if(caja.querySelector('.am-incrustado')){armadorManualPintar();return;}
  if(!_manual.ramos.length&&!_manual.guardado&&!_manual.nuevo){const g=armadorManualUltimoPlan();if(g)armadorManualCargar(g);}
  // Lo que alcanzó a escribir mientras se revisaba si había oferta.
  const antes=caja.querySelector('#px-buscar'),escrito=antes?.value||'',enfocado=!!antes&&document.activeElement===antes;
  caja.innerHTML=armadorManualColumnasHTML();
  armadorManualConectar(caja.querySelector('.am-hoja'));
  armadorManualPintar();
  if(antes){const q=document.getElementById('am-buscar');if(escrito){q.value=escrito;armadorManualBuscar(escrito);}if(enfocado)q.focus();}
}
// Con las tres columnas del computador el texto de arriba sobra; queda lo que cambia algo.
function armadorManualAvisoHTML(){
  if(_proximo.auto&&proximoSinOferta())return `<p><span class="px-num">Sin secciones de ${esc(proximoPeriodo())}: ubica tus clases a mano.</span>${proximoPuedePegar()?'<button type="button" class="px-enlace" data-pb="abrir">Pegar desde BuscaCursos</button>':''}</p>`;
  if(!proximoSoloManual())return armadorManualVolverHTML();
  return armadorManualTabla().generica?'<p>Todavía no tenemos los bloques de tu universidad, así que la grilla va por horas.</p>':'';
}
function armadorManualBuscadorHTML(ayuda='Nombre o sigla del ramo'){
  return `<label class="px-label" for="am-buscar">Agregar ramo</label>
        <input type="search" id="am-buscar" class="px-buscar" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${ayuda}"/>
        <div id="am-resultados" class="px-resultados"></div>
        <div id="am-sugeridos"></div>`;
}
function armadorManualCuerpoHTML(){
  return `<div class="am-planes-zona" id="am-planes"></div>
    <div class="am-cuerpo">
      <section class="am-col am-col-ramos" aria-labelledby="am-ramos-titulo">
        <h3 class="px-col-titulo" id="am-ramos-titulo">Tus ramos</h3>
        ${armadorManualBuscadorHTML()}
        <ul id="am-ramos" class="am-ramos" aria-live="polite"></ul>
        <div class="am-inscripcion"></div>
      </section>
      <section class="am-col am-col-grilla" aria-label="Tu semana">
        <div id="am-grilla-zona"></div>
        <div class="am-inscripcion"></div>
      </section>
      <div id="px-ajustes"></div>
    </div>`;
}
// Un listener por hoja: clics de [data-am] y lo que se escribe en el buscador.
function armadorManualConectar(hoja){
  if(!hoja||hoja.dataset.amConectada)return;
  hoja.dataset.amConectada='1';
  hoja.addEventListener('click',e=>{
    const b=e.target&&typeof e.target.closest==='function'?e.target.closest('[data-am]'):null;
    if(!b||!hoja.contains(b))return;
    const d=b.dataset;
    switch(d.am){
      case 'oferta':proximoVolverAOferta();break;
      case 'agregar':armadorManualAgregar(d.sigla||'',d.nombre||'');break;
      case 'activo':armadorManualElegir(d.clave);break;
      case 'quitar':armadorManualQuitar(d.clave);break;
      case 'opiniones':proximoVerOpiniones(d.clave);break;
      case 'sabado':_manual.verSabado=!_manual.verSabado;armadorManualPintarGrilla();break;
      case 'tipo':_manual.tipo=d.tipo==='AYU'?'AYU':'CLAS';armadorManualPintarGrilla();break;
      case 'celda':armadorManualTocar(d.dia,Number(d.modulo));break;
      case 'guardar':armadorManualGuardar();break;
      case 'compartir':armadorManualCompartir();break;
      case 'plan':armadorManualAbrirGuardado(d.id);break;
      case 'nuevo':armadorManualNuevo();break;
      case 'renombrar':armadorManualRenombrar(d.id);break;
      case 'borrar':armadorManualBorrar(d.id);break;
      case 'sugerencia':armadorManualAdoptar(Number(d.i));break;
    }
  });
  hoja.addEventListener('input',e=>{
    if(!e.target)return;
    if(e.target.id==='am-buscar')armadorManualBuscar(e.target.value);
    else if(e.target.id==='am-seccion')armadorManualSeccion(e.target.value);
    else if(e.target.id==='am-nrc')armadorManualNRC(e.target.value);
  });
}

// ── Elegir ramos ────────────────────────────────────────────────────────────
// Los ramos del semestre que viene en su malla, que no aprobó ni está cursando.
function armadorManualSugeridos(estado=S,semestre=null){
  const objetivo=semestre||proximoSemestreObjetivo(estado);
  if(!estado.carrera||!objetivo)return [];
  const nombres=((typeof mallaDeCarrera==='function'?mallaDeCarrera(estado.tenant,estado.carrera):null)||{})[objetivo]||[];
  const hechos=new Set([...(estado.historial||[]).flatMap(h=>(h.ramos||[]).map(r=>normName(r.nombre))),...(estado.ramos||[]).map(r=>normName(r.nombre))]);
  const ya=new Set(_manual.ramos.map(r=>normName(r.nombre)));
  const out=[];
  for(const n of nombres){
    const nombre=proximoNombreLimpio(n);
    if(!nombre||hechos.has(normName(nombre))||ya.has(normName(nombre))||out.some(x=>x.nombre===nombre))continue;
    let sigla='';
    try{sigla=siglaDeRamo({nombre,origen:{tenant:estado.tenant,carrera:estado.carrera}},estado.tenant)||'';}catch(e){sigla='';}
    out.push({sigla,nombre});
  }
  return out;
}
function armadorManualResultados(q,estado=S){
  const texto=String(q||'').trim();
  if(!texto)return [];
  const ya=new Set(_manual.ramos.map(r=>r.sigla)),out=[];
  for(const r of searchCatalog(texto,estado.tenant,estado.carrera,estado.careerSemestre)){
    const nombre=proximoNombreLimpio(r.nombre),clave=armadorManualClave(r.sigla,nombre);
    if(!nombre||ya.has(clave)||out.some(x=>armadorManualClave(x.sigla,x.nombre)===clave))continue;
    out.push({sigla:String(r.sigla||''),nombre});
    if(out.length>=6)break;
  }
  // Un electivo que el catálogo no tiene: se agrega con lo que escribió.
  const propio=texto.replace(/\s+/g,' ').slice(0,60);
  if(texto.length>=3&&!out.some(x=>normName(x.nombre)===normName(propio))&&!ya.has(armadorManualClave('',propio)))out.push({sigla:'',nombre:propio,propio:true});
  return out;
}
function armadorManualBuscar(q){
  const caja=document.getElementById('am-resultados');
  if(!caja)return;
  proximoBuscarEnUC(q,'am-buscar',armadorManualBuscar);
  caja.innerHTML=armadorManualResultados(q).map(r=>`<button type="button" class="px-resultado" data-am="agregar" data-sigla="${esc(r.sigla)}" data-nombre="${esc(r.nombre)}">
    ${r.sigla?`<span class="px-sigla">${esc(r.sigla)}</span>`:''}<span class="px-nombre">${r.propio?`Agregar «${esc(r.nombre)}»`:esc(r.nombre)}</span></button>`).join('');
}
function armadorManualAgregar(sigla,nombre){
  armadorManualPreparar();
  nombre=String(nombre||'').replace(/\s+/g,' ').trim().slice(0,80);
  const clave=armadorManualClave(sigla,nombre);
  if(!clave)return;
  if(_manual.ramos.some(r=>r.sigla===clave)){armadorManualElegir(clave);return;}
  if(_manual.ramos.length>=PROXIMO_MAX_RAMOS){showToast(`Hasta ${PROXIMO_MAX_RAMOS} ramos por semestre`);return;}
  const siglaReal=String(sigla||'').trim().toUpperCase().slice(0,12);
  _manual.ramos.push({sigla:clave,nombre:nombre||clave,siglaReal:siglaReal||'',seccion:null,nrc:null,sugerido:false});
  _manual.activo=clave;
  if(typeof track==='function')track('armador_manual_ramo',{ramos:_manual.ramos.length});
  const entrada=document.getElementById('am-buscar');
  if(entrada){entrada.value='';if(proximoEsAncho())entrada.focus();}
  armadorManualBuscar('');
  armadorManualPintar();
}
function armadorManualElegir(clave){
  if(!_manual.ramos.some(r=>r.sigla===clave))return;
  _manual.activo=clave;
  armadorManualPintar();
  armadorManualEnfocarRamo(clave);
}
// El ramo está en la lista (computador) o en las fichas sobre la grilla (teléfono).
function armadorManualEnfocarRamo(clave){
  const sel=`[data-am="activo"][data-clave="${typeof CSS!=='undefined'&&CSS.escape?CSS.escape(clave):clave}"]`;
  const b=[document.querySelector(`#am-ramos ${sel}`),document.querySelector(`#am-grilla-zona ${sel}`)].find(x=>x&&(!x.getClientRects||x.getClientRects().length));
  b?.focus();
}
function armadorManualQuitar(clave){
  const {ramos,bloques,activo,dueno,guardado}=_manual,quita=ramos.find(r=>r.sigla===clave);
  if(!quita)return;
  _manual.ramos=_manual.ramos.filter(r=>r.sigla!==clave);
  _manual.bloques=_manual.bloques.filter(b=>b.sigla!==clave);
  if(_manual.activo===clave)_manual.activo=_manual.ramos[0]?.sigla||null;
  armadorManualPintar();
  // Con clases ya ubicadas, volver a ponerlas una por una es lento (HIG: Undo and redo).
  if(bloques.some(b=>b.sigla===clave))showToast(`Sacaste ${quita.nombre}`,false,{etiqueta:'Deshacer',alTocar:()=>{
    if(_manual.dueno!==dueno||_manual.guardado!==guardado||_manual.ramos.some(r=>r.sigla===clave)||_manual.ramos.length>=PROXIMO_MAX_RAMOS)return;
    const i=ramos.indexOf(quita);
    _manual.ramos=[..._manual.ramos.slice(0,i),quita,..._manual.ramos.slice(i)];
    _manual.bloques=[..._manual.bloques,...bloques.filter(b=>b.sigla===clave)];_manual.activo=activo;
    armadorManualPintar();armadorManualEnfocarRamo(clave);
  }});
  // En el teléfono el buscador abriría el teclado encima de la grilla.
  if(!proximoEsAncho()&&_manual.activo)armadorManualEnfocarRamo(_manual.activo);
  else document.getElementById('am-buscar')?.focus();
}
// Tocar un bloque pone ahí el ramo elegido; tocarlo otra vez lo saca.
function armadorManualTocar(dia,modulo){
  const activo=_manual.activo;
  if(!activo||!_manual.ramos.some(r=>r.sigla===activo)){showToast('Primero elige o agrega un ramo');document.getElementById('am-buscar')?.focus();return;}
  const i=_manual.bloques.findIndex(b=>b.sigla===activo&&b.dia===dia&&b.modulo===modulo);
  const ramo=_manual.ramos.find(r=>r.sigla===activo);
  if(ramo)ramo.sugerido=false;
  if(i>=0)_manual.bloques.splice(i,1);
  else{
    if(_manual.bloques.length>=120){showToast('Llegaste al máximo de bloques');return;}
    _manual.bloques.push({sigla:activo,dia,modulo,tipo:_manual.tipo,fijo:_manual.tipo!=='AYU'});
  }
  if(typeof vibrar==='function')vibrar('suave');
  armadorManualPintar();
  document.querySelector(`#am-grilla-zona [data-am="celda"][data-dia="${dia}"][data-modulo="${modulo}"]`)?.focus();
}

// ── Pintar ──────────────────────────────────────────────────────────────────
function armadorManualPintar(){
  const enlaces=document.getElementById('am-enlaces');
  if(enlaces)enlaces.innerHTML=armadorManualVolverHTML();
  armadorManualPintarPlanes();
  armadorManualPintarRamos();
  proximoPintarAjustes();
  armadorManualPintarGrilla();
  armadorManualAutoguardar();
}
// Qué ajuste rompe un bloque puesto a mano: 'dia_libre', 'hora', 'bloqueo' o null.
// Se marca y se avisa; no se prohíbe, porque la sección la elige la persona.
function armadorManualFuera(b,pref=armadorPreferencias(proximoPreferencias())){return armadorFueraDePreferencia(b,pref);}
function armadorManualFueraAvisos(porClave,nombreDia){
  const pref=armadorPreferencias(proximoPreferencias()),vistos=new Set();
  for(const b of _manual.bloques){
    const f=b.fijo&&!proximoNoVa(b)&&armadorManualFuera(b,pref),dia=(nombreDia[b.dia]||b.dia).toLowerCase();
    if(f)vistos.add(f==='dia_libre'?`${porClave.get(b.sigla)||b.sigla} tiene clases el ${dia}, que querías libre`:`${porClave.get(b.sigla)||b.sigla} tiene clases el ${dia} a una hora que no querías`);
  }
  return [...vistos];
}
function armadorManualPintarPlanes(){
  const zona=document.getElementById('am-planes');
  if(!zona)return;
  const lista=proximoGuardados(),g=armadorManualGuardadoVisto();
  zona.innerHTML=lista.length?`<div class="ah-planes" role="group" aria-label="Planes guardados">${lista.map(x=>`<button type="button" class="ah-plan" data-am="plan" data-id="${esc(x.id)}" aria-pressed="${x===g}">${esc(x.nombre)}</button>`).join('')}
    ${lista.length<PROXIMO_MAX_GUARDADOS?`<button type="button" class="ah-plan ah-nuevo" data-am="nuevo" aria-pressed="${!g}">+ Nuevo</button>`:''}</div>`:'';
}
function armadorManualPintarRamos(){
  const lista=document.getElementById('am-ramos');
  if(!lista)return;
  proximoSeguirManual();
  const orden=armadorManualOrden();
  const tres=!!lista.closest?.('.am-incrustado'),a=document.activeElement,foco=a&&/^am-(seccion|nrc)$/.test(a.id)&&lista.contains?.(a)?[a.id,a.selectionStart]:null;
  const conDatos=r=>_proximo.auto&&_proximo.ramos.some(x=>x.sigla===r.sigla);
  const html=_manual.ramos.map(r=>{
    const n=_manual.bloques.filter(b=>b.sigla===r.sigla).length,activo=r.sigla===_manual.activo,clave=`data-clave="${esc(r.sigla)}"`;
    // En computador, la misma tarjeta del armador con secciones (armador-computador.js).
    if(tres)return armadorTarjetaHTML({r,color:proximoClaseColor(r.sigla,orden),abierta:activo,elegir:`data-am="activo" ${clave} aria-pressed="${activo}"`,quitar:`data-am="quitar" ${clave}`,
      meta:[[r.siglaReal&&r.siglaReal!==r.nombre?r.siglaReal:'',Number.isInteger(r.seccion)?`Secc. ${r.seccion}`:'',n?`${n} bloque${n!==1?'s':''}`:'Sin ubicar'].filter(Boolean).join(' · ')],
      opiniones:conDatos(r)&&armadorHayOpiniones()?`data-am="opiniones" ${clave}`:'',nrc:!activo&&r.nrc?proximoNrcBoton(r.nrc,r.sigla,r.seccion||''):'',
      cuerpo:activo?`<div id="am-seccion-caja">${armadorManualSeccionHTML(r)}</div>${conDatos(r)?proximoRamoDatosHTML(r):''}`:''});
    return `<li class="am-ramo${activo?' am-activo':''}">
      <button type="button" class="am-ramo-elegir" data-am="activo" ${clave} aria-pressed="${activo}">
        <span class="px-color ${proximoClaseColor(r.sigla,orden)}" aria-hidden="true"></span>
        <span class="am-ramo-texto"><span class="am-ramo-nombre">${esc(r.nombre)}</span>
        <span class="am-ramo-meta px-num">${r.siglaReal?esc(r.siglaReal)+' · ':''}${Number.isInteger(r.seccion)?`Sección ${r.seccion} · `:''}${n?`${n} bloque${n!==1?'s':''}`:'Sin ubicar'}</span></span>
      </button>
      <button type="button" class="px-quitar" data-am="quitar" ${clave} aria-label="Quitar ${esc(r.nombre)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      ${conDatos(r)?`<div class="am-ramo-datos">${activo?proximoRamoDatosHTML(r):proximoRequisitoHTML(r)}${activo&&armadorHayOpiniones()?`<button type="button" class="px-enlace" data-am="opiniones" ${clave}>Ver notas y opiniones<span class="px-oculto"> de ${esc(r.nombre)}</span></button>`:''}</div>`:''}</li>`;
  }).join('')+(_proximo.auto?proximoCargarPasadosHTML():'')||(tres?ARMADOR_SIN_RAMOS:'');
  if(tres)armadorPintarCaja(lista,html);else lista.innerHTML=html;
  if(foco){const c=document.getElementById(foco[0]);c?.focus();c?.setSelectionRange?.(foco[1],foco[1]);}
  const sug=document.getElementById('am-sugeridos');
  // En el teléfono ya la vio al elegir sus ramos: repetirla aleja la grilla.
  if(sug&&(tres||proximoSoloManual())){
    armadorMallaHTML(sug,n=>proximoSoloManual()?armadorManualSugeridos(S,n):proximoSugeridos(S,orden,n),r=>`data-am="agregar" data-sigla="${esc(r.sigla)}" data-nombre="${esc(r.nombre)}"`);
  }
}
function armadorManualGrillaHTML(){
  const t=armadorManualTabla(),orden=armadorManualOrden(),porClave=new Map(_manual.ramos.map(r=>[r.sigla,r]));
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  const dias=ARMADOR_MANUAL_DIAS.filter(d=>d!=='S'||_manual.bloques.some(b=>b.dia==='S')||_manual.verSabado);
  const tras=t.almuerzo?t.bloques.find(b=>b.inicio===t.almuerzo[1]):null;
  const pref=armadorPreferencias(proximoPreferencias());
  let filas='';
  t.bloques.forEach((m,i)=>{
    const modulo=Number(m.etiqueta);
    if(tras&&m===tras&&i>0)filas+=`<tr class="px-almuerzo"><th scope="row"><span class="px-oculto">Almuerzo</span></th><td colspan="${dias.length}"><span>Almuerzo</span></td></tr>`;
    filas+=`<tr><th scope="row"><span class="px-num px-h-ini">${esc(m.inicio)}</span><span class="px-num px-h-fin">${esc(m.fin)}</span></th>`;
    for(const d of dias){
      const aca=_manual.bloques.filter(b=>b.dia===d&&b.modulo===modulo);
      const nombres=aca.map(b=>(porClave.get(b.sigla)||{}).nombre||b.sigla);
      const fuera=armadorManualFuera({dia:d,modulo},pref);
      const estado=(aca.length?nombres.join(' y ')+(aca.length>1?', tope':''):'libre')+(fuera?', no querías clases':'');
      filas+=`<td class="${aca.length>1?'px-tope':''}"><button type="button" class="am-celda${aca.some(b=>b.sigla===_manual.activo)?' am-celda-activa':''}${fuera?' am-celda-fuera':''}" data-am="celda" data-dia="${d}" data-modulo="${modulo}" aria-label="${esc(`${nombreDia[d]} ${m.inicio} a ${m.fin}: ${estado}`)}">${aca.map(b=>{
        const r=porClave.get(b.sigla)||{sigla:b.sigla,nombre:b.sigla};
        return `<span class="am-b ${proximoClaseColor(b.sigla,orden)}${b.fijo?'':' am-b-ayu'}${proximoNoVa(b)?' px-no-voy':''}"><span class="am-b-sigla">${esc(armadorManualCorto(r)).replace(/^([A-Z]{3})(?=\d)/,'$1<wbr>')}</span>${proximoNoVa(b)?'<span class="am-b-tipo">No vas</span>':b.fijo?'':'<span class="am-b-tipo">Ayud.</span>'}</span>`;
      }).join('')}</button></td>`;
    }
    filas+='</tr>';
  });
  return `<table class="px-grilla px-grilla-grande am-grilla"><thead><tr><th scope="col"><span class="px-oculto">Hora</span></th>${dias.map(d=>`<th scope="col" abbr="${nombreDia[d]}">${nombreDia[d].slice(0,3)}<span class="am-dia-resto">${nombreDia[d].slice(3)}</span></th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>`;
}
function armadorManualPintarGrilla(){
  const zona=document.getElementById('am-grilla-zona');
  if(!zona)return;
  const t=armadorManualTabla(),activo=_manual.ramos.find(r=>r.sigla===_manual.activo);
  const res=armadorManualResumen(_manual.bloques),nombreDia=Object.fromEntries(DIAS_HORARIO);
  const porClave=new Map(_manual.ramos.map(r=>[r.sigla,r.nombre]));
  const instruccion=!_manual.ramos.length
    ?'Agrega un ramo y después toca los bloques donde tiene clases.'
    :activo?`Toca ${zona.closest?.('.am-incrustado')?'dónde':'los bloques donde'} tienes ${_manual.tipo==='AYU'?'ayudantía':'clases'} de ${activo.nombre}.`:'Elige un ramo de tu lista para ubicarlo.';
  const tipos=`<div class="am-tipos" role="group" aria-label="Qué estás ubicando">${ARMADOR_MANUAL_TIPOS.map(([k,txt])=>`<button type="button" class="px-dia am-tipo" data-am="tipo" data-tipo="${k}" aria-pressed="${_manual.tipo===k}">${txt}</button>`).join('')}</div>`;
  const topes=res.topes.map(x=>`Topan ${proximoLista(x.siglas.map(s=>porClave.get(s)||s))} el ${(nombreDia[x.dia]||x.dia).toLowerCase()} a las ${(armadorModulosValidos()[x.modulo]||[])[0]||''}${x.falta?`. Marcaste que puedes faltar a la ${x.falta.fijo?'clase':'ayudantía'} de ${porClave.get(x.falta.sigla)||x.falta.sigla}`:''}`);
  topes.push(...armadorManualFueraAvisos(porClave,nombreDia));
  const g=armadorManualGuardadoVisto(),cambios=g&&_manual.firma!==armadorManualFirma();
  const guardar=!_manual.bloques.length?''
    :g&&!cambios?`<p class="px-guardado-ok"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Guardado como «${esc(g.nombre)}»</p>`
    :`<button type="button" class="ah-principal am-guardar" data-am="guardar">${g?'Guardar cambios':'Guardar horario'}</button>`;
  const fuente=t.generica?'':`<p class="px-nota am-fuente">${t.porConfirmar?'Horas de cada':'Horas oficiales de cada'} ${esc(t.nombre.charAt(0).toLowerCase()+t.nombre.slice(1))}${t.porConfirmar?', por confirmar con la universidad':''}.${t.fuente?` <a href="${esc(t.fuente)}" target="_blank" rel="noopener">Fuente</a>`:''}</p>`;
  // En computador la sección va con su ramo y lo del plan, en la barra.
  const tres=!!zona.closest?.('.am-incrustado'),lado=tres&&document.getElementById('am-seccion-caja');
  const acciones=`<div class="am-acciones">${guardar}${_manual.bloques.length?'<button type="button" class="btn-cancel am-compartir" data-am="compartir">Compartir</button>':''}</div>`;
  if(lado)lado.innerHTML=activo?armadorManualSeccionHTML(activo):'';
  const aviso=tres&&document.getElementById('am-aviso');
  if(aviso)aviso.innerHTML=armadorManualAvisoHTML();
  // El resumen va arriba de la grilla, en un renglón que siempre existe: abajo
  // quedaba fuera de la pantalla y el tope no se veía al ponerlo.
  const malos=res.topes.filter(x=>!x.falta).length,resumen=_manual.bloques.length?`${malos?`<b class="am-con-tope"><span class="px-punto" aria-hidden="true"></span>${malos} tope${malos!==1?'s':''}</b> · `:''}${res.topes.length>malos?`${res.topes.length-malos} tope${res.topes.length-malos!==1?'s':''} que aceptas · `:''}${res.diasTotales} día${res.diasTotales!==1?'s':''} con clases · ${res.ventanas} ventana${res.ventanas!==1?'s':''}`:activo?'Toca un bloque otra vez para sacarlo.':'';
  const faltan=_manual.bloques.length?_manual.ramos.filter(r=>!_manual.bloques.some(b=>b.sigla===r.sigla)).length:0;
  const guia=`<div class="am-guia-texto"><p class="am-instruccion" role="status">${esc(instruccion)}</p>${resumen?`<p class="px-resumen px-num am-resumen">${resumen}${faltan?` · ${faltan} sin ubicar`:''}</p>`:''}</div>`,elegirTipo=_manual.ramos.length?tipos:'';
  const sabado=_manual.ramos.length&&!_manual.bloques.some(b=>b.dia==='S')?`<button type="button" class="px-enlace am-sabado" data-am="sabado">${_manual.verSabado?'Quitar el sábado':'Agregar el sábado'}</button>`:'',avisos=topes.length?`<ul class="px-avisos">${topes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  if(tres){
    armadorPintarCaja(zona,`<div class="px-opcion"><div class="am-guia">${activo?`<span class="px-color ${proximoClaseColor(activo.sigla,armadorManualOrden())}" aria-hidden="true"></span>`:''}${guia}${elegirTipo}</div>
      ${armadorManualGrillaHTML()}${avisos}<div class="ar-bajo">${sabado}${fuente}</div></div>`);
    armadorPintarBarra({plan:g,cambios,hay:!!_manual.bloques.length,nrc:_manual.ramos.filter(r=>r.nrc)});
    armadorPintarLado(cambios?null:g);
    armadorRecordar();
    return;
  }
  armadorPintarCaja(zona,`${armadorManualFichasHTML()+guia+(activo?`<div class="am-seccion-zona am-sug-zona">${armadorManualSugerenciasHTML(activo)}</div>`:'')+elegirTipo}
    <div class="am-grilla-caja">${armadorManualGrillaHTML()}</div>
    ${sabado}
    ${avisos}
    ${acciones}
    ${g?`<div class="am-plan-acciones"><button type="button" class="px-enlace" data-am="renombrar" data-id="${esc(g.id)}">Renombrar</button><button type="button" class="px-enlace am-borrar" data-am="borrar" data-id="${esc(g.id)}">Borrar plan</button></div>`:''}
    ${activo?armadorManualDetalleHTML(activo):''}
    ${fuente}`);
  armadorManualPintarInscripcion(cambios?null:g);
  armadorRecordar();
}
// Con el plan guardado: bajo la grilla o, el día de la toma, junto a los ramos. En
// computador va en la columna derecha (armadorPintarLado).
function armadorManualPintarInscripcion(g){
  if(typeof document.querySelectorAll!=='function')return;
  const zonas=document.querySelectorAll('.am-inscripcion'),arriba=tomaEsHoy();
  zonas.forEach((z,i)=>{
    const va=!!g&&i===(arriba?0:1);
    // Plegada hasta que sirve: antes de la toma repetía la lista de ramos entera.
    const n=va?g.ramos.filter(r=>(g.inscritos||[]).includes(r.sigla)).length:0,abierta=z.querySelector('.am-ins')?.open??(n>0||tomaEsHoy());
    z.innerHTML=va?`<details class="desplegable am-ins"${abierta?' open':''}><summary>Inscripción <span class="am-ins-n px-num">${n} de ${g.ramos.length}</span></summary>${armaHorarioInscripcionHTML(g)}</details>`:'';
    if(va)armaHorarioConectarInscripcion(z,g,()=>armadorManualPintarInscripcion(armadorManualGuardadoVisto()));
  });
}

// ── Guardar ─────────────────────────────────────────────────────────────────
function armadorManualGuardadoVisto(){
  return _manual.guardado?proximoGuardados().find(g=>g.id===_manual.guardado)||null:null;
}
function armadorManualPlan(base){
  const res=armadorManualResumen(_manual.bloques);
  const claves=new Set(_manual.ramos.map(r=>r.sigla));
  return {
    id:base?base.id:uid(),nombre:base?base.nombre:proximoNombreLibre(),periodo:base?base.periodo:proximoPeriodo(),
    creado:base?.creado||new Date().toISOString(),manual:true,diasLibres:[],tabla:armadorManualTabla().clave,
    // También los que siguen «Sin ubicar»: antes se perdían al reabrir el plan.
    ramos:_manual.ramos.map(r=>({sigla:r.sigla,nombre:String(r.nombre||'').slice(0,80),seccion:Number.isInteger(r.seccion)?r.seccion:null,nrc:Number.isInteger(r.nrc)?r.nrc:null,profesores:[],otras:[],...(r.sugerido?{sugerido:true}:{})})),
    bloques:_manual.bloques.map(b=>({sigla:b.sigla,dia:b.dia,modulo:b.modulo,tipo:b.tipo,fijo:!!b.fijo,...(proximoNoVa(b)?{noVoy:true}:{})})),
    inscritos:base&&Array.isArray(base.inscritos)?base.inscritos.filter(s=>claves.has(s)):[],
    diasFijos:res.diasFijos,ventanas:res.ventanas,
  };
}
// Lo mismo que en el armador con secciones (proximoAutoguardar): cambiar algo prende
// «Guardar» y al rato se guarda solo en el mismo plan.
// «¿A qué vas a ir?» lo comparten todos los planes: que cambie mirando otro no
// guarda nada en este (`vista` no lo cuenta); cambiarlo acá, sí.
let _manualReloj=null;
function armadorManualVista(){return armadorManualFirma(_manual,false);}
function armadorManualSoltarReloj(){clearTimeout(_manualReloj);_manualReloj=null;}
function armadorManualAutoguardar(){
  armadorManualSoltarReloj();
  const m=_manual,g=armadorManualGuardadoVisto();
  if(!m.bloques.length||(m.vista||'')===armadorManualVista()||(g?m.firma===armadorManualFirma():proximoGuardados().length>=PROXIMO_MAX_GUARDADOS))return;
  _manualReloj=setTimeout(()=>{
    if(m!==_manual)return;
    // Está escribiendo la sección o el NRC: se guarda cuando termine.
    if(/^am-(seccion|nrc|renombrar)$/.test(document.activeElement?.id||'')){armadorManualAutoguardar();return;}
    armadorManualGuardarPendiente();
  },PROXIMO_AUTO_MS);
}
function armadorManualGuardarPendiente(){
  if(!_manualReloj)return;
  armadorManualSoltarReloj();
  if(_manual.dueno!==proximoDueno()||_manual.tenant!==S.tenant)return;
  const g=armadorManualGuardadoVisto();
  if(g&&(g.inscritos||[]).some(s=>!_manual.ramos.some(r=>r.sigla===s))){_manual.vista=armadorManualVista();showToast('Sacaste un ramo que ya inscribiste. Si así quedó, toca Guardar.');return;}
  armadorManualGuardar(true);
}
function armadorManualGuardar(solo=false){
  armadorManualSoltarReloj();
  if(!_manual.bloques.length){showToast('Ubica al menos un ramo en la grilla');return;}
  const base=armadorManualGuardadoVisto();
  if(!base&&proximoGuardados().length>=PROXIMO_MAX_GUARDADOS){showToast(`Puedes guardar hasta ${PROXIMO_MAX_GUARDADOS} planes, del A al D. Borra uno para guardar otro.`);return;}
  const limpio=copiarHorariosGuardados([armadorManualPlan(base)])[0];
  if(!limpio){showToast('No se pudo guardar este horario',true);return;}
  if(!base||_manual.previo?.id!==base.id)_manual.previo=base;
  S.horariosGuardados=base?proximoGuardados().map(x=>x.id===base.id?limpio:x):[...proximoGuardados(),limpio];
  save();
  _manual.guardado=armaHorarioSel=limpio.id;_manual.firma=armadorManualFirma();_manual.vista=armadorManualVista();
  if(typeof track==='function')track('proximo_horario_guardado',{ramos:limpio.ramos.length,total:S.horariosGuardados.length,manual:true,cambio:!!base,...(solo?{solo}:{})});
  if(solo)anunciar(`Guardado en ${limpio.nombre}`);
  else showToast(base?`«${limpio.nombre}» quedó al día`:`Guardado como «${limpio.nombre}»`);
  if(!solo&&!base&&window.horarioGuardado)horarioGuardado(limpio.id);
  armadorManualPintar();
  armadorManualRefrescarPestana();
}
// La pestaña «Arma tu horario» del teléfono muestra los mismos planes.
function armadorManualRefrescarPestana(){
  if(typeof pintarArmaHorario==='function'&&document.getElementById('screen-agenda')?.classList?.contains('arma-horario')&&!document.querySelector('#arma-horario .am-incrustado'))pintarArmaHorario();
}
function armadorManualCargar(g){
  const tabla=armadorManualTabla(),validos=new Set(tabla.bloques.map(b=>Number(b.etiqueta)));
  _manual.guardado=g.id;
  _manual.ramos=g.ramos.map(r=>({sigla:r.sigla,nombre:r.nombre||r.sigla,siglaReal:r.sigla!==armadorManualClave('',r.nombre)?r.sigla:'',seccion:Number.isInteger(r.seccion)&&r.seccion>0?r.seccion:null,nrc:Number.isInteger(r.nrc)&&r.nrc>0?r.nrc:null,sugerido:r.sugerido===true}));
  _manual.bloques=(g.bloques||[]).filter(b=>validos.has(b.modulo)).map(b=>({sigla:b.sigla,dia:b.dia,modulo:b.modulo,tipo:b.noVoy?b.tipo:b.fijo===false?'AYU':'CLAS',fijo:b.fijo!==false}));
  _manual.activo=_manual.ramos[0]?.sigla||null;
  _proximo.acepta=proximoAceptaDe(g,_proximo);
  _manual.firma=armadorManualFirma();_manual.vista=armadorManualVista();_manual.previo=null;
}
function armadorManualAbrirGuardado(id){
  armadorManualPreparar();
  armadorManualGuardarPendiente();
  const g=proximoGuardados().find(x=>x.id===id);
  if(!g)return;
  if(!g.manual&&!proximoSoloManual()){proximoAbrirGuardado(id);return;}
  const volver=armadorManualVuelta();
  armadorManualCargar(g);
  if(typeof track==='function')track('proximo_horario_abierto',{manual:true});
  volver?.();
  if(document.getElementById('am-grilla-zona'))armadorManualPintar();else armadorManualAbrir(true);
}
// Cambiar de plan en computador es un toque: lo que quedaba sin guardar se puede
// recuperar (HIG: Undo and redo).
function armadorManualVuelta(){
  const antes={..._manual},g=armadorManualGuardadoVisto();
  if(!proximoEsAncho()||!antes.bloques.length||antes.firma===armadorManualFirma())return null;
  return ()=>showToast(g?`Dejaste cambios sin guardar en «${g.nombre}»`:'Dejaste un plan sin guardar',false,{etiqueta:'Recuperar',alTocar:()=>{
    if(_manual.dueno!==antes.dueno||!proximoEsManual())return;
    _manual=antes;armadorManualPintar();
  }});
}
function armadorManualNuevo(){
  armadorManualGuardarPendiente();
  const volver=armadorManualVuelta();
  _manual=armadorManualEstado(proximoDueno());
  _manual.nuevo=true;
  volver?.();
  if(_proximo.vista!=='ramos')proximoVista('ramos');
  armadorManualPintar();
  document.getElementById('am-buscar')?.focus();
}
function armadorManualRenombrar(id){
  const g=proximoGuardados().find(x=>x.id===id),zona=document.querySelector('#am-grilla-zona .am-plan-acciones');
  if(!g||!zona)return;
  zona.innerHTML=`<label class="px-label" for="am-renombrar">Nombre del plan</label><input type="text" id="am-renombrar" class="px-buscar" maxlength="60" value="${esc(g.nombre)}" autocomplete="off"/>`;
  const campo=document.getElementById('am-renombrar');
  // Al repintar se saca el campo y eso puede disparar otro blur: termina una vez.
  let terminado=false;
  const terminar=(guardar,volver)=>{
    if(terminado||!campo.isConnected)return;
    terminado=true;
    const nombre=String(campo.value||'').replace(/\s+/g,' ').trim().slice(0,60);
    if(guardar&&nombre&&nombre!==g.nombre){S.horariosGuardados=proximoGuardados().map(x=>x.id===id?{...x,nombre}:x);save();}
    armadorManualPintar();armadorManualRefrescarPestana();
    if(volver)document.querySelector('#am-grilla-zona [data-am="renombrar"]')?.focus();
  };
  campo.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();terminar(true,true);}
    // Cancela solo el nombre: sin frenarlo, el Escape global cierra la hoja.
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();terminar(false,true);}
  });
  campo.addEventListener('blur',()=>terminar(true,false));
  campo.focus();campo.select?.();
}
function armadorManualBorrar(id){
  const g=proximoGuardados().find(x=>x.id===id);
  if(!g)return;
  showConfirm(`¿Borrar «${g.nombre}»?`,'Se borra de todos tus dispositivos. Tus ramos y notas no cambian.',()=>{
    armadorManualSoltarReloj();
    proximoSacarPlan(g);
    _manual=armadorManualEstado(proximoDueno());
    armadorManualPintar();armadorManualRefrescarPestana();
  },{label:'Borrar',focusCancel:true});
}

// ── Sección y horarios de otros ─────────────────────────────────────────────
// La RPC horario_consenso trae, para la U, la tabla de bloques y el período
// que se está armando, los bloques que otros pusieron por ramo y sección. Se
// pide al abrir y cada 15 minutos (lo que tarda el servidor en refrescar);
// sin sesión no hay nada que pedir. No se guarda en la cuenta: envejece.
let _manualConsenso={clave:'',mapa:new Map(),hasta:0,pidiendo:false};
const ARMADOR_MANUAL_CONSENSO_MS=15*60*1000,ARMADOR_MANUAL_CONFIRMADO=3;
const armadorManualNormClave=s=>String(s||'').trim().toLowerCase()
  .replace(/[áéíóúüñ]/g,c=>({á:'a',é:'e',í:'i',ó:'o',ú:'u',ü:'u',ñ:'n'})[c]).replace(/\s+/g,' ');
// «L1,W1,V3a» → bloques. Lo que no calza se descarta.
function armadorManualBloquesDeTexto(texto){
  const out=[];
  for(const p of String(texto||'').split(',')){
    const m=/^([LMWJVS])(\d{1,2})(a?)$/.exec(p);
    if(m)out.push({dia:m[1],modulo:Number(m[2]),fijo:!m[3]});
  }
  return out;
}
function armadorManualConsensoDeFilas(filas){
  const mapa=new Map();
  for(const f of Array.isArray(filas)?filas:[]){
    if(!f||typeof f.ramo_key!=='string'||!Number.isSafeInteger(f.respaldos)||f.respaldos<1)continue;
    const bloques=armadorManualBloquesDeTexto(f.bloques);
    if(!bloques.length)continue;
    const k=armadorManualNormClave(f.ramo_key);
    if(!mapa.has(k))mapa.set(k,[]);
    mapa.get(k).push({seccion:Number.isInteger(f.seccion)&&f.seccion>0?f.seccion:null,bloques,respaldos:f.respaldos});
  }
  return mapa;
}
function armadorManualCargarConsenso(){
  if(typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient||!universidadCompartida(S.tenant))return;
  const tabla=armadorManualTabla().clave,periodo=proximoPeriodo();
  if(!tabla||!periodo)return;
  const clave=[currentUser.id,S.tenant,tabla,periodo].join('|');
  if(_manualConsenso.pidiendo||(_manualConsenso.clave===clave&&Date.now()<_manualConsenso.hasta))return;
  if(_manualConsenso.clave!==clave)_manualConsenso={clave,mapa:new Map(),hasta:0,pidiendo:false};
  _manualConsenso.pidiendo=true;
  Promise.resolve(supabaseClient.rpc('horario_consenso',{p_tenant:S.tenant,p_tabla:tabla,p_periodo:periodo})).then(r=>{
    if(_manualConsenso.clave!==clave)return;
    _manualConsenso.pidiendo=false;
    // Sin la función (SQL sin aplicar) o sin red: se reintenta al minuto.
    if(!r||r.error||!Array.isArray(r.data)){_manualConsenso.hasta=Date.now()+60*1000;return;}
    _manualConsenso.mapa=armadorManualConsensoDeFilas(r.data);
    _manualConsenso.hasta=Date.now()+ARMADOR_MANUAL_CONSENSO_MS;
    if(_manualConsenso.mapa.size&&document.getElementById('am-grilla-zona'))armadorManualPintarGrilla();
  },()=>{if(_manualConsenso.clave===clave){_manualConsenso.pidiendo=false;_manualConsenso.hasta=Date.now()+60*1000;}});
}
// Sugerencias para un ramo: primero las de su sección (si la puso), después
// el resto, la más respaldada antes. Solo bloques que existen en su tabla.
function armadorManualSugerencias(r,mapa=_manualConsenso.mapa){
  const lista=(mapa&&mapa.get(armadorManualNormClave(r.sigla)))||[];
  const validos=new Set(armadorManualTabla().bloques.map(b=>Number(b.etiqueta)));
  const propia=Number.isInteger(r.seccion)?r.seccion:null;
  return lista.filter(x=>x.bloques.every(b=>validos.has(b.modulo)))
    .map(x=>({...x,suya:propia!==null&&x.seccion===propia}))
    .sort((a,b)=>(b.suya-a.suya)||(b.respaldos-a.respaldos)||((a.seccion??999)-(b.seccion??999)))
    .slice(0,6);
}
// «Lu y Mi 08:30 · Vi 10:15 ayud.»
function armadorManualDescribir(bloques){
  const modulos=armadorModulosValidos(),corto={L:'Lu',M:'Ma',W:'Mi',J:'Ju',V:'Vi',S:'Sá'},grupos=new Map();
  for(const b of [...bloques].sort((a,b)=>a.modulo-b.modulo||ARMADOR_MANUAL_DIAS.indexOf(a.dia)-ARMADOR_MANUAL_DIAS.indexOf(b.dia))){
    const k=b.modulo+(b.fijo?'':'a');
    if(!grupos.has(k))grupos.set(k,{modulo:b.modulo,fijo:b.fijo,dias:[]});
    if(!grupos.get(k).dias.includes(b.dia))grupos.get(k).dias.push(b.dia);
  }
  return [...grupos.values()].map(g=>`${proximoLista(g.dias.map(d=>corto[d]||d))} ${(modulos[g.modulo]||[])[0]||g.modulo}${g.fijo?'':' ayud.'}`).join(' · ');
}
function armadorManualRespaldoTexto(n){
  return n>=ARMADOR_MANUAL_CONFIRMADO?`Confirmado por ${n} estudiantes`:n===1?'Lo puso 1 estudiante':`Lo pusieron ${n} estudiantes`;
}
function armadorManualSeccionHTML(r){
  return `<div class="am-seccion-zona">${armadorManualCamposHTML(r)}${armadorManualSugerenciasHTML(r)}</div>`;
}
function armadorManualCamposHTML(r){
  return `<div class="am-campos"><div><label class="px-label am-seccion-label" for="am-seccion">Sección<span class="am-de-ramo"> de ${esc(r.nombre)}</span></label>
    <input type="text" id="am-seccion" class="am-seccion px-num" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="Opcional" autocomplete="off" value="${Number.isInteger(r.seccion)?r.seccion:''}"/></div>
    ${armadorManualNRCHTML(r)}</div>`;
}
function armadorManualSugerenciasHTML(r){
  const sug=armadorManualSugerencias(r);
  _manual.sugerencias=sug;
  const actual=new Set(_manual.bloques.filter(b=>b.sigla===r.sigla).map(b=>b.dia+b.modulo+(b.fijo?'':'a')));
  const igual=x=>x.bloques.length===actual.size&&x.bloques.every(b=>actual.has(b.dia+b.modulo+(b.fijo?'':'a')));
  return !sug.length?'':`<p class="px-label am-sug-titulo">Lo que pusieron otros de tu U</p>
    <div class="am-sugerencias">${sug.map((x,i)=>{const puesto=igual(x);return `<button type="button" class="am-sugerencia" data-am="sugerencia" data-i="${i}" aria-pressed="${puesto}">
      <span class="am-sug-cab">${x.seccion?`Sección ${x.seccion}`:'Sin sección'}${puesto?' · puesto':''}</span>
      <span class="am-sug-horas px-num">${esc(armadorManualDescribir(x.bloques))}</span>
      <span class="am-sug-resp">${esc(armadorManualRespaldoTexto(x.respaldos))}</span></button>`;}).join('')}</div>`;
}
// En el teléfono los ramos van como fichas pegadas a la grilla: la lista entera la
// dejaba fuera de la pantalla y había que subir para cambiar de ramo.
function armadorManualFichasHTML(){
  const orden=armadorManualOrden();
  return !_manual.ramos.length?'':`<div class="am-fichas" role="group" aria-label="Tus ramos">${_manual.ramos.map(r=>{
    const puesto=_manual.bloques.some(b=>b.sigla===r.sigla);
    return `<button type="button" class="am-ficha${puesto?'':' am-ficha-falta'}" data-am="activo" data-clave="${esc(r.sigla)}" aria-pressed="${r.sigla===_manual.activo}" aria-label="${esc(r.nombre)}${puesto?'':', sin ubicar'}"><span class="px-color ${proximoClaseColor(r.sigla,orden)}" aria-hidden="true"></span><span class="am-ficha-texto">${esc(armadorManualCorto(r))}</span></button>`;}).join('')}</div>`;
}
// Bajo la grilla del teléfono: lo opcional del ramo elegido y cómo sacarlo.
function armadorManualDetalleHTML(r){
  return `<section class="am-detalle" aria-label="${esc(r.nombre)}"><h3 class="am-detalle-nombre">${esc(r.nombre)}</h3>
    <div class="am-seccion-zona">${armadorManualCamposHTML(r)}</div>
    <button type="button" class="px-enlace am-borrar am-detalle-quitar" data-am="quitar" data-clave="${esc(r.sigla)}">Quitar este ramo</button></section>`;
}
function armadorManualSeccion(valor){
  const r=_manual.ramos.find(x=>x.sigla===_manual.activo);
  if(!r)return;
  const n=Number(String(valor||'').replace(/\D/g,'').slice(0,3));
  r.seccion=Number.isInteger(n)&&n>0?n:null;
  // Repintar solo las sugerencias y el botón de guardar, sin perder el foco.
  const zona=document.getElementById('am-grilla-zona');
  if(!zona)return;
  const campo=document.getElementById('am-seccion'),pos=campo?campo.selectionStart:null;
  armadorManualPintarRamos();
  armadorManualPintarGrilla();
  const nuevo=document.getElementById('am-seccion');
  if(nuevo){nuevo.focus();if(pos!==null&&nuevo.setSelectionRange)nuevo.setSelectionRange(pos,pos);}
}
// En la UC se inscribe con el NRC: se puede anotar, y un enlace abre las
// secciones del ramo en BuscaCursos para copiarlo de ahí. En las demás U, nada.
function armadorManualNRCHTML(r){
  const url=proximoBuscaCursosURL(r.sigla);
  if(!url)return '';
  return `<div><label class="px-label am-seccion-label" for="am-nrc">NRC</label>
    <input type="text" id="am-nrc" class="am-seccion am-nrc px-num" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Opcional" autocomplete="off" value="${Number.isInteger(r.nrc)?r.nrc:''}"/></div>
    <a class="px-enlace am-bc" href="${esc(url)}" target="_blank" rel="noopener">Ver ${esc(r.sigla)} en BuscaCursos</a>`;
}
function armadorManualNRC(valor){
  const r=_manual.ramos.find(x=>x.sigla===_manual.activo);
  if(!r)return;
  const n=Number(String(valor||'').replace(/\D/g,'').slice(0,6));
  r.nrc=n>0?n:null;
  const campo=document.getElementById('am-nrc'),pos=campo?campo.selectionStart:null;
  armadorManualPintarGrilla();
  const nuevo=document.getElementById('am-nrc');
  if(nuevo){nuevo.focus();if(pos!==null&&nuevo.setSelectionRange)nuevo.setSelectionRange(pos,pos);}
}
// Tomar una sugerencia reemplaza los bloques de ese ramo.
function armadorManualAdoptar(i){
  const x=(_manual.sugerencias||[])[i],r=_manual.ramos.find(y=>y.sigla===_manual.activo);
  if(!x||!r)return;
  const otros=_manual.bloques.filter(b=>b.sigla!==r.sigla);
  _manual.bloques=[...otros,...x.bloques.map(b=>({sigla:r.sigla,dia:b.dia,modulo:b.modulo,tipo:b.fijo?'CLAS':'AYU',fijo:b.fijo}))].slice(0,120);
  // El NRC es de la sección que tenía: con otra ya no vale.
  if(x.seccion){if(r.seccion!==x.seccion)r.nrc=null;r.seccion=x.seccion;}
  r.sugerido=true;
  if(typeof track==='function')track('armador_manual_sugerencia',{respaldos:x.respaldos,seccion:!!x.seccion});
  if(typeof vibrar==='function')vibrar('suave');
  showToast(x.seccion?`Pusimos el horario de la sección ${x.seccion}`:'Pusimos ese horario');
  armadorManualPintar();
  document.querySelector('#am-grilla-zona [data-am="sugerencia"][aria-pressed="true"]')?.focus();
}

// ── Compartir ───────────────────────────────────────────────────────────────
// Lo que está en la grilla, guardado o no. Los ramos «Sin ubicar» no van.
function armadorManualCompartir(){
  const base=armadorManualGuardadoVisto(),conHora=new Set(_manual.bloques.map(b=>b.sigla));
  const ramos=_manual.ramos.filter(r=>conHora.has(r.sigla));
  abrirCompartirHorario({tenant:S.tenant,periodo:base?.periodo||proximoPeriodo(),manual:true,ramos,bloques:_manual.bloques,etiqueta:armadorManualEtiquetas({ramos})});
}
// Al empezar el semestre, los bloques de un plan hecho a mano pasan a ser el
// horario del ramo, con las horas de la tabla de la U.
function armadorManualHorarioRamo(bloques,tenant=S.tenant){
  const modulos=armadorModulosValidos(tenant),grupos=new Map();
  for(const b of bloques||[]){
    const h=modulos[b.modulo];
    if(!h)continue;
    const t=armadorTipoTope({...b,fijo:b.fijo!==false}),tipo=t==='ayu'?'Ayudantía':t==='lab'?TIPOS_BUSCACURSOS[String(b.tipo).toUpperCase()]:'Cátedra',k=h[0]+'|'+h[1]+'|'+tipo;
    if(!grupos.has(k))grupos.set(k,{dias:[],inicio:h[0],fin:h[1],sala:'',tipo});
    if(!grupos.get(k).dias.includes(b.dia))grupos.get(k).dias.push(b.dia);
  }
  return copiarHorario([...grupos.values()]);
}
