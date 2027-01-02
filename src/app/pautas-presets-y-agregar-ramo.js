// `sigla`, la guardada en el ramo, habilita en otra carrera UC el programa del
// mismo curso (#1090). Sin ella, igual que antes. `seccion` (#1004) es
// opcional: solo al pasarla se pide la pauta de esa sección de un ramo no
// coordinado; sin pasarla, un ramo no coordinado sigue sin pauta para todos.
function presetRamo(nombre,tenant,carrera,ahora,sigla,seccion){
  const def=seccion===undefined?definicionPreset(nombre,tenant,carrera,sigla):definicionPresetDeSeccion(nombre,tenant,carrera,sigla,seccion);if(!def)return null;
  const evals=Array.isArray(def)?def:(def.evals||[]);
  // Un programa puede traer reglas sin publicar ponderaciones. No se inventa una
  // pauta vacía: sus reglas se muestran por reglasDelPreset(). Tampoco se carga
  // una que es casi toda grupos sin cantidad (pautaPresetSuficiente).
  if(!evals.length||!pautaPresetSuficiente(evals))return null;
  const periodo=periodoDePreset(def);
  const estadoPeriodo=estadoPeriodoPauta(periodo,ahora);
  const incluirFechas=estadoPeriodo==='vigente'&&!programaDeSemestreAnterior(periodo,(S.ramos||[]).length?periodoDeRamosActuales(S,ahora):periodoParaRamosNuevos(S,ahora));
  const categorias=[],gates=[];
  const porNombre={};
  evals.forEach(([nom,peso,extra])=>{
    const id=uid();
    const cat={id,nombre:nom,peso,ponderaNotas:false,directNota:true,notas:[]};
    if(extra&&extra.slots)cat.slots=extra.slots;
    if(extra&&extra.optativa===true&&peso===0)cat.optativa=true;
    if(extra&&typeof extra.slotLabel==='string')cat.slotLabel=extra.slotLabel;
    if(extra&&Number.isInteger(extra.slotStart))cat.slotStart=extra.slotStart;
    if(extra&&Array.isArray(extra.nombresCasillas))cat.nombresCasillas=extra.nombresCasillas.slice();
    if(extra&&Array.isArray(extra.pesosCasillas))cat.pesosCasillas=extra.pesosCasillas.slice();
    // Casillas que se anotan en puntos y se convierten con denominador variable.
    if(extra&&extra.puntos&&Number(extra.puntos.max)>0)cat.puntosCasilla={max:Number(extra.puntos.max),descontar:extra.puntos.descontar|0};
    // Una corrección de nombres no puede soltar las notas que alguien ya
    // escribió con la versión anterior. También puede reunir categorías
    // antiguas en casillas concretas si el dato nuevo aclara que eran un grupo.
    if(extra&&Array.isArray(extra.nombresAnteriores))cat.nombresAnteriores=extra.nombresAnteriores.map(x=>
      typeof x==='string'?x:{nombre:x.nombre,slot:x.slot,peso:x.peso});
    if(extra&&extra.lista)cat.directNota=false;
    if(extra&&extra.dropLowest)cat.dropLowest=extra.dropLowest;
    // Una pauta de 2026-2 puede seguir siendo buena para sus porcentajes en
    // 2027-1, pero sus días de prueba no. Nunca se inventa una fecha nueva: si
    // el período venció o no se conoce, simplemente no se ofrece.
    if(extra&&extra.fecha&&incluirFechas){cat.fecha=extra.fecha;cat.fechaOrigen='catalogo';}
    categorias.push(cat);porNombre[nom]=id;
    if(extra&&extra.min)gates.push({type:'min_grade_required',catId:id,min:extra.min,cap:extra.cap,nombre:nom,...(extra.exacto===true?{exacto:true}:{}),...(Number.isInteger(extra.decimales)?{decimales:extra.decimales}:{})});
  });
  const aporta=(!Array.isArray(def)&&def.aporta)?{...def.aporta}:null;
  (!Array.isArray(def)&&def.grupos||[]).forEach(g=>{
    const ids=g.evals.map(n=>porNombre[n]).filter(Boolean);
    if(ids.length)gates.push({type:'group_min',catIds:ids,min:g.min,cap:g.cap,nombre:g.nombre,
      ...(g.exacto===true?{exacto:true}:{}),...(g.efecto==='reemplazar'?{efecto:'reemplazar'}:{}),
      ...(g.promedio==='simple'?{promedio:'simple'}:{}),
      ...(Number.isInteger(g.decimales)?{decimales:g.decimales}:{}),
      ...((g.redondearPonderado===true||Number.isInteger(g.redondearPonderado))&&ids.length===g.evals.length?{redondearPonderado:g.redondearPonderado}:{})});
  });
  // «N evaluaciones bajo X reprueba» (MED310B: tres capítulos bajo 4,0).
  (!Array.isArray(def)&&def.reprobarPorCantidad||[]).forEach(q=>{
    // Con `grupos` se cuentan partes del curso (las de `def.grupos`, por nombre).
    // Va con otro `type` a propósito: una app sin actualizar lo ignora.
    if(Array.isArray(q.grupos)){
      const partes=q.grupos.map(n=>({nombre:n,catIds:((def.grupos||[]).find(g=>g.nombre===n)?.evals||[]).map(e=>porNombre[e]).filter(Boolean)}));
      if(partes.every(x=>x.catIds.length)&&Number.isInteger(q.cantidad)&&q.cantidad>0&&q.cantidad<=partes.length)
        gates.push({type:'groups_below',catIds:partes.flatMap(x=>x.catIds),grupos:partes,cantidad:q.cantidad,min:q.min,cap:q.cap,nombre:q.nombre,
          ...(q.etiqueta?{etiqueta:q.etiqueta}:{}),...(q.exacto===true?{exacto:true}:{}),...(Number.isInteger(q.decimales)?{decimales:q.decimales}:{})});
      return;
    }
    const ids=q.evals.map(n=>porNombre[n]).filter(Boolean);
    if(ids.length===q.evals.length&&Number.isInteger(q.cantidad)&&q.cantidad>0&&q.cantidad<=ids.length)
      gates.push({type:'count_below',catIds:ids,cantidad:q.cantidad,min:q.min,cap:q.cap,nombre:q.nombre,
        ...(q.etiqueta?{etiqueta:q.etiqueta}:{}),...(q.ayuda?{ayuda:q.ayuda}:{}),...(q.exacto===true?{exacto:true}:{})});
  });
  if(!Array.isArray(def)&&Number.isInteger(def.redondeoParcial))gates.push({type:'redondeo_parcial',decimales:def.redondeoParcial});
  // Las reglas nuevas usan gates; un ramo ya guardado las recibe únicamente
  // cuando su dueño acepta actualizar la pauta.
  const pauta=categorias.map(c=>({catId:c.id,nombre:c.nombre,peso:c.peso,slots:c.slots||1,dropLowest:c.dropLowest||null}));
  const ids=nombres=>nombres.map(n=>porNombre[n]).filter(Boolean);
  (!Array.isArray(def)&&def.formulasCondicionales||[]).forEach(regla=>{
    const cuando=(regla.cuando||[]).map(c=>({...c,catIds:ids(c.evals)}));
    if(cuando.some((c,i)=>c.catIds.length!==regla.cuando[i].evals.length))return;
    gates.push({type:'conditional_weights',nombre:regla.nombre,pauta,cuando,
      ambigua:regla.ambigua===true,pesos:(regla.pesos||[]).map(e=>({catId:porNombre[e.evaluacion],peso:e.peso}))});
  });
  const limite=!Array.isArray(def)&&def.limiteAusencias;
  if(limite)gates.push({type:'absence_limit',nombre:limite.nombre,pauta,max:limite.max,
    traspasos:limite.desde.map(n=>({desdeId:porNombre[n],haciaId:porNombre[limite.hacia]}))});
  const recuperativo=!Array.isArray(def)?copiarRecuperativo(def.recuperativo):null;
  const reglasAusenciaJustificada=resolverReglasAusencia(def,categorias);
  const reemplazosOptativos=resolverReemplazosOptativos(def,categorias);
  const bonus=resolverBonus(def,categorias);
  const promedioParcial=!Array.isArray(def)&&def.promedioParcial==='por-casilla'?'por-casilla':null;
  return {categorias,gates,aporta,recuperativo,reemplazosOptativos,reglasAusenciaJustificada,bonus,promedioParcial,periodo,estadoPeriodo,
    creditos:(!Array.isArray(def)&&typeof def.creditos==='number')?def.creditos:null};
}

// El período que tendrá un ramo agregado ahora (periodoDeRamo, antes de crearlo).
function periodoDeRamoNuevo(){return (S.ramos||[]).length?periodoDeRamo({id:uid()}):periodoParaRamosNuevos(S);}
// El programa que entra solo al agregar un ramo. En verano, el del semestre no
// (esProgramaDeOtroPeriodo, pauta-sugerida.js): se ofrece en la ficha.
function programaAlAgregar(p){return esProgramaDeOtroPeriodo(p,periodoDeRamoNuevo())?null:p;}
// La sigla con que se pide el programa al CREAR un ramo del catálogo. Es la
// misma que `sellarDatosCatalogo` le pone al guardar, y con la que
// `pautaPendiente` le carga el programa a un ramo vacío en la visita siguiente.
// Sin esto, en la primera visita un estudiante de Química que agregaba
// «Cálculo I» desde su malla veía el ramo sin evaluaciones, la escribía a mano
// y desde ahí el programa ya no entraba solo: su pauta viajaba al consenso como
// si el ramo no tuviera programa (aportes de MAT1610, MAT1620, IIC1103 y
// EAE1110 desde otras carreras, 2026-12-01). La sigla solo AGREGA programas
// (`presetUcDisponible`): a Ingeniería y Comercial no les cambia nada, y fuera
// de la UC no se usa. Un ramo escrito a mano no pasa por acá.
function siglaParaCrearRamo(nombre,sigla,tenant,carrera){
  if(typeof sigla==='string'&&sigla.trim())return sigla;
  if(usaMallaUchile(tenant,carrera))return cursoMallaUchile(nombre,tenant,carrera)?.[1]||null;
  if(tenant!=='uc'||!nombre)return null;
  return siglaDeRamo({nombre,origen:{tenant,carrera,ramoKey:ramoKey(nombre,tenant,carrera)}},tenant)||null;
}
// Pautas por sección (#1004). Una sola puerta para todo lo de esta función:
// selector, aviso, oferta y la carga al agregar o al poner la sección. Por
// ahora solo en la app (regla del 2026-11-13); en la web todo queda como en
// main. Si cargar sola o sugerir vale también para la web lo decide Lucas.
function pautasPorSeccionEnUso(){return enAppNativa();}
// No existe una migración implícita: `normalize` no carga nada por sección, y
// una cuenta existente sigue viendo la sugerencia de la ficha. Esto se llama
// solo cuando la persona agrega el ramo o le pone la sección. Un ramo manual
// antiguo conserva su procedencia y sus notas.
const contextosSeccionPauta=new WeakMap();
function datosPautaSeccion(r,contexto){
  const o=r&&(r.origen||contexto||contextosSeccionPauta.get(r));
  if(!o?.tenant||seccionValida(r.seccion)==null)return null;
  const def=pautaOficialDelRamo(r.nombre,o.tenant);
  if(def?.coordinado!==false||r.sigla&&def.sigla&&normName(r.sigla)!==normName(def.sigla))return null;
  const p=presetRamo(r.nombre,o.tenant,o.carrera,undefined,r.sigla||null,r.seccion);
  return esProgramaDeOtroPeriodo(p,periodoReporte(r))?null:p;
}
function ramoConNotasSeccion(r){
  const tiene=notas=>(notas||[]).some(n=>typeof n.valor==='number'&&Number.isFinite(n.valor)||tiene(n.subnotas)||tiene(n.notas));
  return (r.categorias||[]).some(c=>typeof c.nota==='number'||typeof c.directValor==='number'||tiene(c.notas));
}
// Lo que la persona ya decidió manda: un promedio final escrito a mano, un
// ramo cerrado, o una sugerencia aceptada o descartada («Ahora no») en la
// ficha (pauta-sugerida.js). Ahí la pauta de la sección no entra sola.
function ramoAdmiteCargaDeSeccion(r){
  return !(r.categorias||[]).length&&!(r.gates||[]).length&&!ramoConNotasSeccion(r)&&
    !r.cierre&&!Number.isFinite(r.avgOverride)&&!r.pautaSugerida;
}
function ponerPautaDeSeccion(r,p){
  const contexto=contextosSeccionPauta.get(r);
  if(!r.origen&&contexto)r.origen={tenant:contexto.tenant,carrera:contexto.carrera,ramoKey:ramoKey(r.nombre,contexto.tenant,contexto.carrera,r.sigla)};
  r.categorias=p.categorias;r.gates=p.gates;
  for(const campo of ['aporta','promedioParcial','recuperativo','reemplazosOptativos','reglasAusenciaJustificada','bonus'])r[campo]=p[campo]||null;
  r.pautaHuella=huellaPauta(p.categorias);
  delete r.consensoRespaldos;delete r.consensoAportado;
  // La pauta deja de ser la que alguien reportó: su procedencia no se arrastra.
  quitarProcedenciaSugerida(r);
}
function cargarPautaSeccionVacia(r,contexto){
  if(!r||contexto?.soloFechas||!pautasPorSeccionEnUso())return false;
  if(contexto?.tenant&&seccionValida(r.seccion)!=null)contextosSeccionPauta.set(r,{tenant:contexto.tenant,carrera:contexto.carrera});
  if(!ramoAdmiteCargaDeSeccion(r))return false;
  const p=datosPautaSeccion(r,contexto);if(!p)return false;
  ponerPautaDeSeccion(r,p);return true;
}

function confirmAddMalla(){
  const elegidos=_mallaList.filter(n=>_mallaSel[n]);
  if(!elegidos.length){
    const error=document.getElementById('malla-error');
    if(error){error.textContent='Selecciona al menos un ramo para agregar.';error.hidden=false;}
    const btn=document.getElementById('malla-btn');if(btn)btn.focus();
    return false;
  }
  elegidos.forEach(n=>{
    // Por findPresetName y no por el nombre crudo: la malla dice
    // "Filosofía: ¿Para Qué?" y el preset "Filosofía: ¿para qué?". Buscando
    // exacto no calzaban, así que el ramo se agregaba sin pauta — con la
    // estrella de "pauta oficial" al lado, porque el selector SÍ normaliza.
    const repetido=_mallaSiglas[n]||null;
    const sigla=siglaParaCrearRamo(n,repetido,S.tenant,S.carrera);
    const presetName=findPresetName(n,S.tenant,S.carrera,sigla);
    const preset=programaAlAgregar(presetName?presetRamo(presetName,S.tenant,S.carrera,undefined,sigla):null);
    S.ramos.push({id:uid(),nombre:n,...(repetido?{sigla:repetido}:{}),color:nextRamoColor(n),origen:origenActual(n),categorias:preset?preset.categorias:[],gates:preset?preset.gates:[],aporta:preset?preset.aporta:null,promedioParcial:preset?preset.promedioParcial:null,recuperativo:preset?preset.recuperativo:null,reglasAusenciaJustificada:preset?preset.reglasAusenciaJustificada:null,bonus:preset?preset.bonus:null,reemplazosOptativos:preset?preset.reemplazosOptativos:null,pautaHuella:preset?huellaPauta(preset.categorias):null});
    consensoAlAgregar(S.ramos[S.ramos.length-1]);
  });
  save();track('add_malla_ramos',{count:elegidos.length,carrera:S.carrera,sem:S.careerSemestre});
  closeModal();
  if(document.getElementById('screen-home').classList.contains('active'))renderHome();
  showToast(`✓ ${elegidos.length} ramo${elegidos.length!==1?'s':''} agregado${elegidos.length!==1?'s':''}`);
}

// Un solo campo: lo que el estudiante escribe es a la vez la búsqueda en su
// malla y el nombre del ramo si no está ahí. Créditos y color se editan
// después en la ficha del ramo — pedirlos acá era pedir una decisión en el
// peor momento, cuando todavía no tiene el ramo.
let alAgregarRamo=null,alCancelarAgregarRamo=null;
function openAddRamoModal(despuesDeAgregar,despuesDeCancelar){
  alAgregarRamo=typeof despuesDeAgregar==='function'?despuesDeAgregar:null;
  alCancelarAgregarRamo=typeof despuesDeCancelar==='function'?despuesDeCancelar:null;
  // Una malla diferida todavía no está en `catalogRamos`, pero justamente se
  // carga al abrir este camino. Ocultar los resultados hasta que exista haría
  // imposible iniciar esa carga para toda la UAI.
  const hayMalla=catalogRamos(S.tenant,S.carrera).length>0
    ||presetsFueraDeMalla(S.tenant,S.carrera).length>0
    ||S.tenant==='uc'||!!(S.carrera&&ARCHIVO_MALLAS[S.tenant]);
  const hayCatalogo=hayMalla||usaRamosDeUniversidad(S.tenant);
  const uni=(TENANTS[S.tenant]&&TENANTS[S.tenant].short)||'';
  const buscaPorSigla=S.tenant==='uc'||usaMallaUchile(S.tenant,S.carrera);
  const etiquetaRamo=buscaPorSigla?'Nombre o sigla del ramo':'Nombre del ramo';
  const ejemploRamo=S.tenant==='uc'?'Ej.: IIC2333 o Cálculo II':buscaPorSigla?'Ej.: MA1001 o Introducción al Cálculo':'Ej.: Microeconomía I';
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Agregar ramo</div>
    <label class="modal-label">${etiquetaRamo}${hayMalla&&uni?` <span style="text-transform:none;font-weight:500;color:var(--fg3);letter-spacing:0;">· lo buscamos en la malla ${esc(uni)}</span>`:''}</label>
    <div class="modal-input"><input type="text" id="m-ramo-search" placeholder="${ejemploRamo}" maxlength="${NOMBRE_MAX}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="m-ramo-error"/></div>
    <p id="m-ramo-error" role="alert" hidden style="margin:7px 0 0;font-size:0.75rem;line-height:1.4;color:var(--red);"></p>
    ${hayCatalogo?'<div id="m-ramo-results" class="cat-results"></div>':''}
    ${fuenteHorarioFoto()?`<button type="button" class="horario-importar-link" onclick="abrirImportarHorarioBuscacursos()">${enAppNativa()?'Subir tu horario (foto, PDF o calendario)':'Subir foto de tu horario'}</button>`:''}
    <div class="modal-btns">
      <button class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button class="btn-confirm" id="m-add-ramo-btn" onclick="confirmarAgregarRamoConSeccion()">Agregar ramo</button>
    </div>`;
  openModal();

  const input=document.getElementById('m-ramo-search');
  // preventScroll: a los 100 ms la hoja todavía viene subiendo desde abajo de
  // la pantalla, y Safari de iPhone desplazaba la página entera para mostrar
  // el campo. Al cerrar, la página quedaba corrida y la lista no respondía.
  setTimeout(()=>{try{input.focus({preventScroll:true});}catch(e){input.focus();}},100);
  const pintar=()=>{
    limpiarErrorCampo('m-ramo-search','m-ramo-error');
    if(hayCatalogo)renderCatalogResults(input.value);
  };
  input.addEventListener('input',pintar);
  input.addEventListener('keydown',e=>{if(e.key==='Enter')confirmarAgregarRamoConSeccion();});
  pintar();
}

// El botón principal y Enter aceptan la misma sección que la fila elegida.
// No altera el agregador manual ni el de pautas coordinadas.
function confirmarAgregarRamoConSeccion(){
  // Sin selector (la web), el botón y Enter hacen lo de siempre.
  if(!pautasPorSeccionEnUso())return confirmAddRamo();
  const texto=(document.getElementById('m-ramo-search')?.value||'').trim();
  const coincidencias=searchCatalog(texto,S.tenant,S.carrera,S.careerSemestre).filter(r=>
    normName(texto)===normName(r.nombre)||r.sigla&&normName(texto)===normName(r.sigla));
  if(coincidencias.some(r=>datosRamoNoCoordinado(r.nombre,r.sigla))){
    if(coincidencias.length!==1){mostrarErrorCampo('m-ramo-search','m-ramo-error','Elige el ramo de la lista para confirmar su sigla y sección.');return false;}
    // La fila de la lista sale deshabilitada si ya lo tienes: Enter tampoco lo repite.
    if(S.ramos.some(r=>normName(r.nombre)===normName(coincidencias[0].nombre))){mostrarErrorCampo('m-ramo-search','m-ramo-error','Ya tienes ese ramo en tu semestre.');return false;}
    addFromCatalog(coincidencias[0].nombre,coincidencias[0].sigla);return true;
  }
  return confirmAddRamo();
}

// Resultados de búsqueda del catálogo. Solo ramos de la universidad y carrera
// del estudiante — nunca de otra casa de estudios.
function renderCatalogResults(q){
  const box=document.getElementById('m-ramo-results');if(!box)return;
  const repintar=()=>{
    const input=document.getElementById('m-ramo-search');
    if(input&&input.value===q)renderCatalogResults(q);
  };
  repintarAlCargarMallas(S.tenant,repintar);
  repintarAlCargarCursosUC(S.tenant,repintar,q,S.carrera);
  const yaTengo=new Map(S.ramos.map(r=>[normName(r.nombre),r]));
  let res=searchCatalog(q,S.tenant,S.carrera,S.careerSemestre);
  if(!String(q||'').trim())res=ordenarAlAbrirBuscador(res,yaTengo);
  res=res.slice(0,6);
  if(res.length===0){
    // Sin malla y sin escribir nada no hay qué decir: el campo ya lo explica.
    const sinMalla=usaRamosDeUniversidad(S.tenant)&&!mallaDeCarrera(S.tenant,S.carrera);
    if(sinMalla&&!String(q||'').trim()){box.innerHTML='';return;}
    const texto=!q||!q.trim()?'Sin ramos en el catálogo.'
      :catalogoUcEnCamino(S.tenant)?'Buscando en el catálogo de la UC…'
      :sinMalla?'Todavía nadie lo agrega con ese nombre. Lo sumamos como ramo tuyo.'
      :'No está en tu malla. Lo agregamos como ramo tuyo.';
    box.innerHTML=`<div class="cat-empty">${texto}</div>`;
    return;
  }
  // Un ramo con secciones no se agrega al primer toque: se despliega su
  // «Sección» y un botón para agregarlo. Así la lista no muestra un selector
  // bajo cada resultado, ya en «Otra / no sé» sin haberlo tocado (Martín,
  // 2026-12-07). Los demás se agregan al tocarlos, como siempre.
  box.innerHTML=res.map((r,i)=>{
    const mio=yaTengo.get(normName(r.nombre)),tengo=!!mio,repite=tengo&&ramoDeOtroPeriodo(mio);
    const seccion=tengo?'':selectorSeccionRamoHTML(r.nombre,S.tenant,S.carrera,r.sigla,'agregar-seccion-'+i);
    const agregar=`addFromCatalogCodificado('${obCodificarNombre(r.nombre)}','${obCodificarNombre(r.sigla||'')}')`;
    const accion=tengo?'disabled':seccion?`aria-expanded="false" aria-controls="agregar-desplegable-${i}" onclick="desplegarSeccionCatalogo(this)"`:`onclick="${agregar}"`;
    return `<div class="cat-hit-fila"><button class="cat-hit${tengo?' ya':''}" ${accion}>
      <span class="cat-hit-info">
        <span class="cat-hit-name">${esc(r.nombre)}</span>
        <span class="cat-hit-meta">${obCatalogMeta(r)}</span>
      </span>
      ${tengo?`<span class="cat-hit-tag">${repite?'en tu '+esc(etiquetaDeCodigo(periodoDeRamo(mio),S.tenant)):'ya lo tienes'}</span>`:'<span class="chevron-r">+</span>'}
    </button>${seccion?`<div class="cat-hit-desplegable" id="agregar-desplegable-${i}" hidden>${seccion}<button type="button" class="btn-primary cat-hit-agregar" onclick="${agregar}">Agregar ${esc(r.nombre)}</button></div>`:''}${repite?repetirRamoHTML(mio):''}</div>`;
  }).join('');
}
// Quien reprobó en 2026-2 y toma el mismo ramo en TAV veía «ya lo tienes» y no
// podía avanzar: el de antes sigue en Inicio hasta que se archiva su semestre.
function ramoDeOtroPeriodo(r){
  const suyo=ordenPeriodo(periodoDeRamo(r)),nuevo=ordenPeriodo(periodoDeRamoNuevo());
  return suyo!==null&&nuevo!==null&&suyo<nuevo;
}
function repetirRamoHTML(r){
  const antes=etiquetaDeCodigo(periodoDeRamo(r),S.tenant),ahora=etiquetaDeCodigo(periodoDeRamoNuevo(),S.tenant);
  return `<div class="cat-hit-repetir"><p>Para tomarlo de nuevo en ${esc(ahora)}, primero archiva ${esc(antes)}.</p><button type="button" class="docente-link" onclick="confirmArchiveSemester()">Archivar ${esc(antes)}</button></div>`;
}

// Agrega directo desde el catálogo, con sello de procedencia y preset si existe
function desplegarSeccionCatalogo(boton){
  const fila=boton.closest('.cat-hit-fila'),caja=fila&&fila.querySelector('.cat-hit-desplegable');
  if(!caja)return;
  const abrir=caja.hidden;
  // Uno abierto a la vez: el resto de la lista sigue limpio.
  fila.parentElement.querySelectorAll('.cat-hit-desplegable').forEach(c=>{c.hidden=true;});
  fila.parentElement.querySelectorAll('.cat-hit[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));
  caja.hidden=!abrir;boton.setAttribute('aria-expanded',String(abrir));
  if(abrir){const sel=caja.querySelector('select');if(sel)sel.focus({preventScroll:true});caja.scrollIntoView?.({block:'nearest',behavior:movimientoReducido()?'auto':'smooth'});}
}
function addFromCatalogCodificado(nombre,sigla){
  addFromCatalog(decodeURIComponent(nombre),sigla?decodeURIComponent(sigla):null);
}
// Crea el ramo y lo deja en S, sin tocar la pantalla ni guardar: así el mismo
// camino sirve para agregar uno a mano y para aceptar varios de una propuesta.
// Devuelve el ramo creado para quien necesite completarlo (la sección, por
// ejemplo, que el catálogo no conoce).
function crearRamoDesdeCatalogo(nombre,sigla,seccion){
  const candidato=findPresetName(nombre,S.tenant,S.carrera,sigla);
  // Dos cursos UC pueden compartir nombre y tener siglas distintas. El
  // horario trae la sigla exacta: nunca adjuntar la pauta de un homónimo.
  const siglaPreset=candidato&&S.tenant==='uc'?siglaDePreset(candidato):null;
  const presetName=sigla&&siglaPreset&&normName(sigla)!==normName(siglaPreset)?null:candidato;
  const general=presetName?presetRamo(presetName,S.tenant,S.carrera,undefined,sigla):null;
  // Un ramo no coordinado (coordinacion-ramo.js) no trae pauta para todos,
  // pero sus datos siguen valiendo: nombre, sigla y créditos del programa.
  const referencia=!general&&!usaMallaUchile(S.tenant,S.carrera)?datosRamoNoCoordinado(nombre,sigla):null;
  const siglaFinal=sigla||referencia?.sigla||null,nombreFinal=presetName||referencia?.nombre||nombre;
  // Pautas por sección (#1004): con la sección conocida (la del horario o la
  // elegida en Agregar ramo) entra la pauta de ESA sección, si tiene programa.
  if(referencia&&seccion===undefined)seccion=seccionElegidaRamo(nombre,S.tenant,S.carrera,sigla);
  seccion=referencia&&pautasPorSeccionEnUso()?seccionValida(seccion):null;
  const programa=general||(seccion!=null?presetRamo(referencia.nombre,S.tenant,S.carrera,undefined,siglaFinal,seccion):null);
  const preset=programaAlAgregar(programa);
  const fila=S.tenant==='uc'?cursoUcCompleto(nombre,siglaFinal):null;
  // Los créditos de la pauta mandan: buscada sin sigla, la fila del catálogo
  // puede ser la del homónimo (TEB110 tiene 8; TTF012, 10).
  const creditos=typeof programa?.creditos==='number'?programa.creditos:typeof referencia?.creditos==='number'?referencia.creditos
    :fila&&typeof fila[2]==='number'?fila[2]:creditosDe(nombre,S.tenant,programa,siglaFinal,S.carrera);
  const ramo={
    id:uid(),nombre:nombreFinal,color:nextRamoColor(nombreFinal),sigla:siglaFinal,
    creditos,...(seccion!=null?{seccion}:{}),origen:origenActual(nombreFinal,siglaFinal),
    categorias:preset?preset.categorias:[],gates:preset?preset.gates:[],aporta:preset?preset.aporta:null,promedioParcial:preset?preset.promedioParcial:null,recuperativo:preset?preset.recuperativo:null,reglasAusenciaJustificada:preset?preset.reglasAusenciaJustificada:null,bonus:preset?preset.bonus:null,reemplazosOptativos:preset?preset.reemplazosOptativos:null,pautaHuella:preset?huellaPauta(preset.categorias):null,
  };
  S.ramos.push(ramo);
  consensoAlAgregar(ramo);
  return ramo;
}
function addFromCatalog(nombre,sigla){
  const ramo=crearRamoDesdeCatalogo(nombre,sigla);
  save();track('add_ramo_catalogo',{preset:!!(ramo.categorias||[]).length});
  const despues=alAgregarRamo;
  alCancelarAgregarRamo=null;
  closeModal();renderHome();
  showToast((ramo.categorias||[]).length?'Agregado con sus ponderaciones':avisoSinPautaSeccion(ramo.nombre,S.tenant,S.carrera,ramo.seccion,ramo.sigla)||'Ramo agregado');
  if(despues)despues();
}

// BuscaCursos repite SIGLA-SECCIÓN en cada bloque del horario. Extraer no
// significa aceptar: las siglas se validan contra cursos-uc.js después.
//
// La sección es opcional: en una foto el lector a veces pierde el "-1", y
// perder la sección no puede costar el ramo entero. Si la misma sigla aparece
// con y sin sección, manda la que la trae.
