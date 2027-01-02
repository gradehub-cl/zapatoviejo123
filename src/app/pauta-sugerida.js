// Solo se persiste la procedencia y el respaldo visto. Las opciones de la
// consulta se quedan en la ficha hasta que la persona toma una decisión.
function copiarPautaSugerida(d){
  const a=d?.aceptada;
  const respaldos=n=>Number.isSafeInteger(n)&&n>0;
  const texto=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
  const aceptada=a&&respaldos(a.respaldos)&&texto(a.huella,4000)&&
    /^[0-9a-f]{16}$/.test(a.firma)&&/^[0-9a-f]{16}$/.test(a.voto)&&
    texto(a.tenant,20)&&/^\d{4}-[12v]$/.test(a.periodo)&&texto(a.clave,160)&&
    (a.seccion===null||seccionReporte(a)!==null)
    ?{huella:a.huella,respaldos:a.respaldos,firma:a.firma,voto:a.voto,
      tenant:a.tenant,periodo:a.periodo,clave:a.clave,seccion:a.seccion,...copiarFuenteSugerida(a)}:null;
  const descartada=respaldos(d?.descartada)?d.descartada:0;
  // «Ahora no» a lo de un semestre anterior se guarda aparte: contado como
  // `descartada`, diez reportes de 2026-1 escondían lo de este semestre hasta
  // que once lo reportaran, y el ramo no recibía ni el consenso de su curso.
  const descartadaAnterior=respaldos(d?.descartadaAnterior)?d.descartadaAnterior:0;
  return aceptada||descartada||descartadaAnterior?{...(aceptada?{aceptada}:{}),...(descartada?{descartada}:{}),
    ...(descartadaAnterior?{descartadaAnterior}:{})}:null;
}

// De dónde salió una sugerencia que no es un reporte cualquiera: el programa
// de unas secciones, el catálogo (distribuciones-pauta.js) o, cargada sola,
// los estudiantes de tu sección o tu profe (distribucionDeMiCurso); o el enlace
// que mandó un compañero (ramo-compartir.js). Campo
// opcional: sin él, la pauta es reportada, como siempre.
function copiarFuenteSugerida(a){
  if(a?.fuente==='catalogo'||a?.fuente==='seccion'||a?.fuente==='profe')return {fuente:a.fuente};
  if(a?.fuente==='compartida')
    return {fuente:'compartida',...(/^\d{4}-[12v]$/.test(a.periodoReportado||'')?{periodoReportado:a.periodoReportado}:{})};
  if(a?.fuente==='anterior'&&/^\d{4}-[12v]$/.test(a.periodoReportado||''))
    return {fuente:'anterior',periodoReportado:a.periodoReportado,...(a.deTuProfe===true?{deTuProfe:true}:{})};
  const secciones=Array.isArray(a?.secciones)?a.secciones.filter(n=>Number.isInteger(n)&&n>=1&&n<=999).slice(0,20):[];
  return a?.fuente==='programa'&&secciones.length?{fuente:'programa',secciones}:{};
}
function textoReferenciaSugerida(o){
  if(o?.fuente==='catalogo')return 'Ponderaciones publicadas para este ramo; pueden no ser las de tu sección';
  if(o?.fuente==='programa')return `Programa oficial de la${o.secciones.length>1?'s secciones':' sección'} ${listaY(o.secciones.map(String))}`;
  if(o?.fuente==='seccion'||o?.fuente==='profe')return `Ponderaciones según ${o.respaldos} estudiantes de tu ${o.fuente==='profe'?'profe':'sección'}`;
  if(o?.fuente==='compartida')return `Ponderaciones${o.periodoReportado?' de '+o.periodoReportado:''} compartidas con un enlace, sin confirmar`;
  if(o?.fuente==='anterior'&&o.periodoReportado)
    return `Reportada en ${o.periodoReportado} por ${o.respaldos} estudiante${o.respaldos===1?'':'s'}${o.deTuProfe?' de tu profe':''}, sin confirmar`;
  return '';
}
function textoProcedenciaSugerida(a){return textoReferenciaSugerida(a)||textoPautaSugerida(a.respaldos);}

// Firma estable del contenido, sin copiar las evaluaciones al metadato.
function hashPautaSugerida(texto){
  let h=0xcbf29ce484222325n;
  for(const letra of texto)h=BigInt.asUintN(64,(h^BigInt(letra.codePointAt(0)))*0x100000001b3n);
  return h.toString(16).padStart(16,'0');
}
function firmaPautaSugerida(r){
  const cats=catsDePauta(r.categorias);
  const nombres=new Map(cats.map(c=>[c.id,c.nombre]));
  return hashPautaSugerida(JSON.stringify([
    estructuraDe(r),cats.map(c=>[c.nombre,c.peso,c.directNota===false,c.dropLowest?.count??null,c.dropLowest?.fraction??null]),
    (r.gates||[]).map(g=>[g.type,nombres.get(g.catId),Array.isArray(g.catIds)?g.catIds.map(id=>nombres.get(id)):null,g.min,g.cap,g.exacto,g.efecto,...(g.promedio?[g.promedio]:[]),...(g.origen==='editor'?[g.origen]:[])]),
    firmaReglasCalculo(r),
  ]));
}
function pautaSugeridaIntacta(r){
  const a=r?.pautaSugerida?.aceptada;
  return !!a&&a.firma===firmaPautaSugerida(r);
}
function quitarProcedenciaSugerida(r){
  const {descartada,descartadaAnterior}=r.pautaSugerida||{};
  if(descartada||descartadaAnterior)r.pautaSugerida={...(descartada?{descartada}:{}),...(descartadaAnterior?{descartadaAnterior}:{})};
  else delete r.pautaSugerida;
}
// Hasta cuántos respaldos se dijo «Ahora no». Lo de otro semestre mira las dos
// marcas (las anteriores a 2026-12-21 se guardaban todas en `descartada`); lo
// de este semestre, solo la suya.
function descarteSugerida(r,anterior){
  const d=r?.pautaSugerida||{};
  return anterior?Math.max(d.descartada||0,d.descartadaAnterior||0):d.descartada||0;
}
function repiteVotoSugerido(r,est){
  const a=r?.pautaSugerida?.aceptada;
  return !!a&&huellasPosibles(est).some(h=>a.voto===hashPautaSugerida(h));
}
function contextoPautaSugerida(r){
  return {tenant:S.tenant,periodo:periodoReporte(r),clave:claveReporte(r),seccion:seccionReporte(r)};
}
function elegiblePautaSugerida(r){
  if(!r||esCuentaProfesor()||!S.onboardingDone||!currentUser||!supabaseClient||!universidadCompartida(S.tenant))return false;
  if(r.origen?.tenant&&r.origen.tenant!==S.tenant)return false;
  if(r.categorias?.length||r.gates?.length||r.cierre||Number.isFinite(r.avgOverride)||r.pautaSugerida?.aceptada)return false;
  // Un ramo no coordinado sin pauta para la sección de la persona no tiene
  // nada oficial que cargar: ahí entran las sugerencias.
  const def=definicionPreset(r.nombre,r.origen?.tenant||S.tenant,r.origen?.carrera||S.carrera);
  const sinPautaPropia=!def||!!programaSemestreParaVerano(r)||(!Array.isArray(def)&&def.coordinado===false&&!pautaPresetSuficiente(evalsDePreset(def)));
  return !!claveReporte(r)&&!pautaPendiente(r)&&sinPautaPropia;
}
function opcionPautaSugerida(fila,r){
  if(!fila||typeof fila.huella!=='string'||!fila.huella.trim()||fila.huella.length>4000||
    !Number.isSafeInteger(fila.respaldos)||fila.respaldos<1||!Array.isArray(fila.estructura)||fila.estructura.length>30)return null;
  const enEscala=v=>Number.isFinite(v)&&v>=1&&v<=7;
  const estructura=[];
  for(const e of fila.estructura){
    if(typeof e?.nombre!=='string'||!Number.isFinite(e.peso)||e.peso<=0||e.peso>100||
      (e.slots!==undefined&&(!Number.isInteger(e.slots)||e.slots<1||e.slots>100))||
      (e.min!==undefined&&!enEscala(e.min))||(e.cap!==undefined&&!enEscala(e.cap)))return null;
    const nombre=limpiarNombreAjeno(e.nombre);
    if(!nombre)return null;
    estructura.push({nombre,peso:e.peso,...(e.slots!==undefined?{slots:e.slots}:{}),
      ...(e.min!==undefined?{min:e.min}:{}),...(e.cap!==undefined?{cap:e.cap}:{})});
  }
  if(!estadoReporte(estructura).lista)return null;
  // Una compuerta explícita reemplazaría el mínimo institucional que hoy se
  // infiere para un único examen. Esa combinación no se ofrece como sugerencia.
  const norma=gh_reglasNota(r.origen?.tenant||S.tenant).examenFinal;
  if(norma&&norma.sobre!=='presentacion'&&estructura.some(e=>e.min!==undefined)&&estructura.filter(e=>norma.nombres.includes(normName(e.nombre))).length===1)return null;
  return {huella:fila.huella,respaldos:fila.respaldos,estructura:ordenarEstructuraConsenso(estructura)};
}
// ¿A estas ponderaciones les falta el examen que el reglamento exige?
//
// Medido el 2026-12-22 en la UDD: 20 de 34 ramos reportados suman 100% sin
// examen, y ahí todo ramo tiene uno que vale normalmente entre 30% y 50%. Son
// los pesos de la presentación escritos como si fueran los de la nota final:
// Contabilidad I llegaba con certámenes 30/30 y controles 40. Con eso la nota
// necesaria sale más baja que la real, justo lo que no puede pasar.
// Devuelve el rango habitual del examen, o null si no falta o no hay regla.
// Basta que un nombre hable de examen o de algo final: ante la duda, no avisa.
function examenQueFalta(est,tenant){
  const rango=gh_reglasNota(tenant).examenFinal?.pesoHabitual;
  if(!rango)return null;
  const filas=(est||[]).filter(e=>Number(e?.peso)>0);
  if(!filas[1]||filas.some(e=>/\b(examen|examenes|exam|final)\b/.test(normName(e.nombre))))return null;
  return rango;
}
// En un ramo no coordinado el consenso no se aplica solo (coordinacion-ramo.js)
// y la RPC no lo devuelve como sugerencia: se ofrece desde acá, con el mismo
// texto que cualquier otra, porque describe la pauta de algún profesor.
function opcionesDeConsensoNoCoordinado(r,cons){
  if(!ramoNoCoordinado(r))return [];
  const clave=claveReporte(r);
  return (cons||[]).filter(c=>c&&c.ramo_key===clave&&consensoVigenteParaRamo(c,r)&&c.respaldos>=CONSENSO_AUTO)
    .map(c=>opcionPautaSugerida({huella:c.huella,respaldos:c.respaldos,estructura:c.estructura},r));
}
// ¿La distribución más respaldada se carga sola, como un consenso?
//
// El consenso del servidor exige tres reportes con la pauta escrita IGUAL,
// nombres incluidos. Al 2026-11-21 eso casi nunca pasaba: en Pensamiento
// Crítico II (UAndes) 19 de 19 daban los mismos pesos, pero escribían «Act.
// Semanal», «Act.Semana», «Act. Semana»… y el grupo idéntico más grande era
// de 2. Cada estudiante nuevo tenía que tocar la sugerencia para recibirla.
//
// Acá decide la distribución (mismos pesos y nombres parecidos), con los
// mismos umbrales que el consenso: tres personas o más y al menos el 60% de
// quienes reportaron el ramo (catalog_consensus_periodo). Sin empate, sin
// haberla descartado («Ahora no») y solo en ramos coordinados: en uno no
// coordinado describe la pauta de un profesor (ahí decide distribucionDeMiCurso).
// Las demás garantías las pone aceptarPautaSugeridaEnRamo: ramo vacío, sin
// programa oficial ni pendiente.
// `total` cuenta personas, no distribuciones: también las que no calzan.
function distribucionAutomatica(dists,total,r){
  return ramoCoordinado(r)?distribucionRespaldada(dists,total,r):null;
}
function personasQueReportaron(filas){
  return filas.reduce((s,f)=>s+(Number.isSafeInteger(f?.respaldos)&&f.respaldos>0?f.respaldos:0),0);
}
// Ramo no coordinado (decisión de Martín, 2026-11-28): la misma regla, pero
// contando solo a quienes comparten sección o profesor con la persona. Son las
// filas `mio` de pautas_sugeridas, que trae una fila vigente por persona. Nunca
// se mezclan secciones: los nombres, las casillas y el 60% salen solo de esas
// filas. Sin sección ni profe conocido no hay filas `mio` y nada entra solo.
// Más estricto que el caso coordinado en dos cosas: cualquier «Ahora no» en el
// ramo la deja como sugerencia, y si tu sección tiene programa oficial manda él.
const FILAS_MAX_PAUTAS_SUGERIDAS=80; // el `limit` de la RPC: con el tope, el total puede venir cortado
function distribucionDeMiCurso(filas,seccion,r){
  if(!ramoNoCoordinado(r)||r.pautaSugerida?.descartada||filas.length>=FILAS_MAX_PAUTAS_SUGERIDAS)return null;
  if(opcionesReferencia(r).some(o=>o.tuya==='programa'))return null;
  const mias=filas.filter(f=>f?.mio===true),dists=agruparDistribuciones(mias,seccion);
  const o=distribucionRespaldada(dists,personasQueReportaron(mias),r);
  return o&&{...o,fuente:dists[0].mismaSeccion===o.respaldos?'seccion':'profe'};
}
function distribucionRespaldada(dists,total,r){
  const [d,otra]=dists||[];
  if(!d||!Number.isSafeInteger(total)||d.respaldos<CONSENSO_AUTO||d.respaldos*5<total*3)return null;
  if(otra&&otra.respaldos===d.respaldos)return null;
  if(d.respaldos<=(r.pautaSugerida?.descartada||0))return null;
  // Sin el examen obligatorio no entra sola: se ofrece, diciendo lo que falta.
  if(examenQueFalta(d.estructura,r.origen?.tenant||S.tenant))return null;
  return opcionPautaSugerida({huella:d.huella,respaldos:d.respaldos,estructura:d.estructura},r);
}
// Coordinado: la distribución más respaldada (o dos si empatan), como siempre.
// No coordinado: hasta tres, primero la de tu profe o tu sección.
// `salida.automatica` recibe la opción que se carga sola, si la hay.
const MAX_OPCIONES_NO_COORDINADO=3;
// Si nadie reportó el ramo este semestre, se sugiere lo del último semestre
// que tenga reportes (decisión de Lucas, 2026-12-05): en marzo los mechones
// agregan ramos que alguien ya reportó en el primer semestre del año anterior.
// Se dice de qué semestre es y nunca se carga solo: el consenso y la
// distribución automática siguen siendo solo del semestre actual.
//
// La pauta de un profe se comparte entre sus secciones y se guarda para otros
// años (Lucas, 2026-12-08). Por eso, mirando atrás, va primero lo que
// reportaron los estudiantes de tu profe de este semestre (`mio` con
// p_periodo_mio), aunque haya un semestre más reciente con reportes de otros.
// En un ramo no coordinado se busca aunque este semestre ya haya reportes, si
// ninguno es de tu profe ni de tu sección. Dos años hacia atrás.
const SEMESTRES_ATRAS_SUGERENCIA=4;
// El TAV/verano suele evaluarse distinto (Lucas, 2026-12-20: Cálculo en TAV
// va sin examen ni laboratorio). Un ramo de verano mira primero los veranos
// anteriores y recién después los semestres, que dicen de qué semestre son y
// nunca se cargan solos. Al revés, un semestre NUNCA mira un verano: lo que
// cambie en el TAV no dice nada del primer semestre, que normalmente mantiene
// lo del segundo semestre anterior.
const VERANOS_ATRAS_SUGERENCIA=2;
function periodosAnterioresSugerencia(periodo,n=SEMESTRES_ATRAS_SUGERENCIA){
  const m=/^(\d{4})-([12v])$/.exec(periodo||'');if(!m)return [];
  let y=Number(m[1]),k=m[2]==='v'?1:Number(m[2]);
  // El verano se cuenta como el primer semestre: lo anterior es el 2° del año antes.
  if(m[2]!=='v'){if(k===2)k=1;else{k=2;y--;}}
  else{k=2;y--;}
  const out=[];
  if(m[2]==='v')for(let i=1;i<=VERANOS_ATRAS_SUGERENCIA;i++)out.push(`${Number(m[1])-i}-v`);
  n+=out.length;
  while(out.length<n){out.push(`${y}-${k}`);if(k===2)k=1;else{k=2;y--;}}
  return out;
}
// Lo de semestres pasados casi no cambia: una consulta por ramo y sesión.
const _semestresAnteriores=new Map();
function leerFilasSemestreAnterior(ctx){
  const clave=JSON.stringify([ctx.tenant,ctx.periodo,ctx.clave,ctx.seccion]);
  if(!_semestresAnteriores.has(clave)){
    const p=buscarSemestreAnterior(ctx);
    _semestresAnteriores.set(clave,p);
    // Un fallo no se queda guardado: se vuelve a intentar en la próxima ficha.
    p.then(x=>{if(x===undefined)_semestresAnteriores.delete(clave);});
  }
  return _semestresAnteriores.get(clave).then(x=>x||null);
}
// Lo más nuevo manda, salvo que sea una sola persona contra lo que tres o más
// reportaron igual en un semestre anterior (2026-12-20): un reporte suelto
// puede ser un error, y lo que muchos confirmaron rara vez cambia de un año a
// otro. Si el semestre reciente ya tiene dos que coinciden, gana él: puede
// que el programa haya cambiado. Ya se leen los cuatro semestres buscando a tu
// profe, así que esto no hace consultas de más.
function respaldoMayorFilas(filas){return agruparDistribuciones(filas,null)[0]?.respaldos||0;}
// Un ramo de verano se queda con los veranos si alguno tiene reportes: un
// solo reporte del TAV pasado describe mejor el TAV que tres del semestre,
// que se evalúa distinto (Lucas, 2026-12-20). Recién sin veranos mira semestres.
const esVeranoSugerencia=p=>/^\d{4}-v$/.test(p||'');
// El programa del semestre tampoco entra solo en un ramo de verano: Cálculo I
// en TAV quedaba con un laboratorio y un examen que ahí no existen, y la nota
// necesaria salía de esas ponderaciones. Se ofrece en la ficha, diciendo que es
// del semestre. Uno publicado para ese mismo verano sí entra, como siempre.
function esProgramaDeOtroPeriodo(p,periodoRamo){
  return !!p&&esVeranoSugerencia(periodoRamo)&&p.periodo!==periodoRamo;
}
// El programa del semestre que se le puede ofrecer a un ramo de verano, o null.
function programaSemestreParaVerano(r){
  if(!r?.origen?.tenant||!esVeranoSugerencia(periodoReporte(r)))return null;
  const p=programaDelRamo(r);
  return esProgramaDeOtroPeriodo(p,periodoReporte(r))?p:null;
}
// ¿Las ponderaciones de este ramo de verano son las del semestre, tal cual?
function veranoConProgramaDelSemestre(r){
  return !!(r?.categorias?.length&&r.pautaHuella&&!r.consensoRespaldos&&!r.pautaSugerida?.aceptada&&
    !pautaEditada(r)&&programaSemestreParaVerano(r));
}
function ofertaProgramaSemestreHTML(r){
  const p=!(r.categorias||[]).length&&!(r.gates||[]).length?programaSemestreParaVerano(r):null;
  if(!p)return '';
  const filas=p.categorias.filter(c=>Number(c.peso)>0).map(c=>`${esc(c.nombre)} (${pesoTexto(c.peso)}%)`).join(', ');
  return `<p><b>${enPeriodoVerano()==='en verano'?'En verano':'En '+esc(nombreVerano())} suele evaluarse distinto.</b> Estas son las ponderaciones del semestre${p.periodo?' '+esc(p.periodo):''}: ${filas}. Úsalas solo si calzan con el programa de tu curso.</p>
    <div><button type="button" class="btn-cancel" onclick="usarProgramaSemestre('${esc(r.id)}')">Usar las del semestre</button></div>`;
}
function usarProgramaSemestre(ramoId){
  const r=(S.ramos||[]).find(x=>x.id===ramoId);
  if(!r||(r.categorias||[]).length||(r.gates||[]).length)return;
  const p=programaSemestreParaVerano(r);if(!p)return;
  ponerPautaDeSeccion(r,p);
  save();track('verano_programa_semestre');renderRamo();
  showToast('Ponderaciones del semestre cargadas');
}
function semestreAnteriorPreferido(encontrados,verano=false){
  if(verano&&encontrados.some(e=>esVeranoSugerencia(e.periodo)))encontrados=encontrados.filter(e=>esVeranoSugerencia(e.periodo));
  const [reciente]=encontrados;
  if(!reciente||respaldoMayorFilas(reciente.filas)>1)return reciente||null;
  return encontrados.find(e=>respaldoMayorFilas(e.filas)>=CONSENSO_AUTO)||reciente;
}
async function buscarSemestreAnterior(ctx){
  const encontrados=[],verano=esVeranoSugerencia(ctx.periodo);let fallo=false;
  // Se piden todos a la vez y se revisan en orden: de a uno, la sugerencia llegaba
  // después de cuatro idas al servidor, con la persona ya leyendo la ficha.
  const pedidos=periodosAnterioresSugerencia(ctx.periodo).map(periodo=>[periodo,leerFilasDistribucion({...ctx,periodo,periodoMio:ctx.periodo})]);
  for(const [periodo,pedido] of pedidos){
    const leidas=await pedido;
    if(!leidas){fallo=true;continue;}
    if(!leidas.filas.length)continue;
    const conPeriodo={...leidas,periodo};
    // Tu profe en un semestre no le gana a un TAV pasado con reportes: en el
    // TAV el mismo profe suele evaluar distinto.
    const veranoAntes=verano&&!esVeranoSugerencia(periodo)&&encontrados.some(e=>esVeranoSugerencia(e.periodo));
    if(leidas.filas.some(f=>f?.mio===true)&&!veranoAntes)return conPeriodo;
    encontrados.push(conPeriodo);
  }
  return semestreAnteriorPreferido(encontrados,verano)||(fallo?undefined:null);
}
async function leerPautaSugerida(ctx,r,cons,salida){
  try{
    let leidas=await leerFilasDistribucion(ctx)||{filas:[],completas:false};
    // Con la RPC anterior el consenso no viene entre las filas: se suma acá.
    let extras=leidas.completas?[]:opcionesDeConsensoNoCoordinado(r,cons).filter(Boolean)
      .map(o=>({estructura:o.estructura,respaldos:o.respaldos,seccion:null,profe:null,profesor:null,mio:false}));
    if(!leidas.filas.length&&!extras.length){
      const anterior=await leerFilasSemestreAnterior(ctx);
      // Con el programa del semestre ya ofrecido en la ficha, los reportes de un
      // semestre dirían lo mismo otra vez: ahí solo aportan los de otro verano.
      if(anterior&&!esVeranoSugerencia(anterior.periodo)&&programaSemestreParaVerano(r)){
        if(salida)salida.automatica=null;
        return [];
      }
      if(anterior){
        if(salida)salida.automatica=null;
        return opcionesSemestreAnterior(anterior,ctx,r);
      }
    }
    // Ramo no coordinado sin reportes de tu profe ni de tu sección este
    // semestre: lo que reportaron con tu profe en otro semestre va primero.
    let deTuProfeAntes=[];
    if(ramoNoCoordinado(r)&&leidas.completas&&!leidas.filas.some(f=>f?.mio===true)){
      const anterior=await leerFilasSemestreAnterior(ctx);
      if(anterior?.filas.some(f=>f?.mio===true))deTuProfeAntes=opcionesSemestreAnterior(anterior,ctx,r);
    }
    const dists=agruparDistribuciones([...leidas.filas,...extras],ctx.seccion);
    if(leidas.completas)registrarEvidenciaCoordinacion(ctx,dists,leidas.filas);
    // Ramo coordinado con una sola persona este semestre: si en un semestre
    // anterior tres o más reportaron otra cosa, se muestran las dos. Lo de
    // antes nunca entra solo y dice de qué semestre es.
    let respaldadaAntes=[];
    if(!ramoNoCoordinado(r)&&leidas.completas&&(dists[0]?.respaldos||0)<=1){
      const anterior=await leerFilasSemestreAnterior(ctx);
      // En un ramo de verano, lo de un semestre no se pone delante del TAV.
      if(anterior&&respaldoMayorFilas(anterior.filas)>=CONSENSO_AUTO&&
        (!esVeranoSugerencia(ctx.periodo)||esVeranoSugerencia(anterior.periodo)))
        respaldadaAntes=opcionesSemestreAnterior(anterior,ctx,r)
          .filter(o=>!dists.some(d=>mismaDistribucion(d.estructura,o.estructura))).slice(0,1);
    }
    // Solo con las filas completas se sabe cuántas personas reportaron.
    if(salida)salida.automatica=!leidas.completas?null:
      distribucionAutomatica(dists,personasQueReportaron(leidas.filas),r)||distribucionDeMiCurso(leidas.filas,ctx.seccion,r);
    const opciones=dists.map(d=>{
      const o=opcionPautaSugerida({huella:d.huella,respaldos:d.respaldos,estructura:d.estructura},r);
      // `mio` también marca a los de tu sección: es «tu profe» solo si alguno
      // calza sin ser de tu sección; si no, es «tu sección».
      return o&&{...o,secciones:d.secciones,profesores:d.profesores,
        tuya:d.mios>d.mismaSeccion?'profe':d.mismaSeccion>0?'seccion':null};
    }).filter(Boolean);
    const descartada=r.pautaSugerida?.descartada||0;
    if(!ramoNoCoordinado(r)){
      const max=Math.max(0,...opciones.map(f=>f.respaldos));
      const actuales=opciones.filter(f=>f.respaldos===max&&max>descartada).slice(0,2);
      // Lo que confirmaron varios antes va primero; la de este semestre, al lado.
      return respaldadaAntes.length?[...respaldadaAntes,...actuales].slice(0,2):actuales;
    }
    // La de tu profe o tu sección sigue apareciendo aunque hayas dicho «Ahora
    // no» a otras: es justo la que calza con tu curso. El programa oficial de
    // tu sección va antes que todo; el resto de lo publicado, al final.
    const referencias=opcionesReferencia(r).filter(o=>!opciones.some(x=>x.huella===o.huella));
    const prioridad={programa:3,profe:2,seccion:1};
    const porPrioridad=(a,b)=>(prioridad[b.tuya]||0)-(prioridad[a.tuya]||0)||b.respaldos-a.respaldos;
    // Hasta tres reportadas (la tuya primero) y, al final, lo publicado.
    const reportadas=opciones.filter(f=>f.tuya||f.respaldos>descartada).sort(porPrioridad).slice(0,MAX_OPCIONES_NO_COORDINADO);
    const publicadas=referencias.filter(f=>f.tuya||!descartada);
    const antes=deTuProfeAntes.filter(o=>!opciones.some(x=>x.huella===o.huella));
    return [...publicadas.filter(f=>f.tuya),...antes,...reportadas,...publicadas.filter(f=>!f.tuya)]
      .slice(0,MAX_OPCIONES_NO_COORDINADO+1);
  }catch(e){return [];}
}
// Lo de otro semestre se ofrece como la distribución más respaldada, con el
// semestre a la vista. Si hay reportes de tu profe, solo esos y marcados así
// (la sección pudo cambiar, el profe no); si no, de todos, sin sección ni profe.
function opcionesSemestreAnterior(leidas,ctx,r){
  const mias=leidas.filas.filter(f=>f?.mio===true);
  const deTuProfe=mias.length>0;
  const dists=agruparDistribuciones(deTuProfe?mias:leidas.filas,null);
  const opciones=dists.map(d=>{
    const o=opcionPautaSugerida({huella:d.huella,respaldos:d.respaldos,estructura:d.estructura},r);
    return o&&{...o,fuente:'anterior',periodoReportado:leidas.periodo,
      ...(deTuProfe?{deTuProfe:true,tuya:'profe'}:{})};
  }).filter(Boolean);
  const descartada=deTuProfe?0:descarteSugerida(r,true);
  const max=Math.max(0,...opciones.map(f=>f.respaldos));
  return opciones.filter(f=>f.respaldos===max&&max>descartada).slice(0,2);
}
function aceptarPautaSugeridaEnRamo(r,opcion,ctx){
  if(!elegiblePautaSugerida(r)||JSON.stringify(contextoPautaSugerida(r))!==JSON.stringify(ctx))return false;
  const valida=opcionPautaSugerida(opcion,r);
  if(!valida||(!opcion.tuya&&valida.respaldos<=descarteSugerida(r,opcion.fuente==='anterior')))return false;
  const pauta=pautaDeConsenso(valida.estructura);
  const ids=fusionarPauta(r,pauta.categorias);
  r.gates=traducirIdsCategoria(pauta.gates,ids);
  r.pautaHuella=huellaPauta(catsDePauta(r.categorias));
  delete r.consensoRespaldos;
  r.consensoAportado=huellaEstructura(estructuraParaConsenso(estructuraDe(r)));
  r.pautaSugerida={...r.pautaSugerida,aceptada:{
    ...ctx,huella:valida.huella,respaldos:valida.respaldos,
    firma:firmaPautaSugerida(r),voto:hashPautaSugerida(r.consensoAportado),...copiarFuenteSugerida(opcion),
  }};
  return true;
}
function textoPautaSugerida(n){
  return `Reportada por ${n} estudiante${n===1?'':'s'}, sin confirmar`;
}
function actualizarProcedenciaSugerida(r,cons){
  const a=r.pautaSugerida?.aceptada;
  if(!a||r.consensoRespaldos||!pautaSugeridaIntacta(r)||!ramoCoordinado(r))return false;
  const ctx=contextoPautaSugerida(r);
  if(Object.keys(ctx).some(k=>ctx[k]!==a[k]))return false;
  const mia=estructuraParaConsenso(estructuraDe(r));
  const hit=(cons||[]).find(c=>c.ramo_key===ctx.clave&&consensoVigenteParaRamo(c,r)&&
    c.respaldos>=CONSENSO_AUTO&&nadaQueOfrecer(estructuraParaConsenso(c.estructura),mia));
  if(!hit)return false;
  r.consensoRespaldos=hit.respaldos;
  return true;
}

// «Profe: Ana Pérez» o «Secciones 2 y 5»: solo nombres ya públicos (tres
// cuentas que coinciden, sin docentes ocultos) y números de sección.
function listaY(xs){return !xs[1]?xs.join(''):xs.slice(0,-1).join(', ')+' y '+xs[xs.length-1];}
function quienPautaSugerida(o){
  if(o.profesores?.length)return (o.profesores.length>1?'Profes: ':'Profe: ')+listaY(o.profesores.slice(0,3));
  if(o.secciones?.length)return (o.secciones.length>1?'Secciones ':'Sección ')+listaY(o.secciones.slice(0,4).map(String))+(o.secciones.length>4?' y otras':'');
  return '';
}
function textoExamenQueFalta(opcion){
  const rango=examenQueFalta(opcion.estructura,S.tenant);
  return rango?`<span class="pauta-sugerida-sin-examen"><b>No trae el examen.</b> En ${esc(TENANTS[S.tenant]?.conArticulo||'tu universidad')} casi siempre hay uno, entre ${rango[0]}% y ${rango[1]}%. Si tu ramo lo tiene, te ayudamos a agregarlo después.</span>`:'';
}
const TUYA_PAUTA_SUGERIDA={programa:'Tu sección',profe:'Tu profe',seccion:'Tu sección'};
function htmlPautaSugerida(opciones,{noCoordinado,sinSeccion,pedirSeccion}){
  const varias=opciones.length>1;
  const descripcion=(opcion,i)=>{
    const filas=opcion.estructura.map(e=>`<span class="pauta-sugerida-fila">
      <span><span>${esc(e.nombre)}</span>${e.slots>1?`<small>${e.slots} notas</small>`:''}
      ${e.min!==undefined?`<small>Mínimo ${esc(String(e.min).replace('.',','))} · tope ${esc(String(e.cap??SIM_MIN).replace('.',','))}</small>`:''}</span>
      <strong>${pesoTexto(e.peso)}%</strong></span>`).join('');
    const tuya=TUYA_PAUTA_SUGERIDA[opcion.tuya]||'';
    const origen=textoReferenciaSugerida(opcion)||textoPautaSugerida(opcion.respaldos);
    const quien=opcion.fuente?'':quienPautaSugerida(opcion);
    const contenido=`${varias?`<strong>Opción ${i+1}</strong>`:''}${tuya?`<span class="pauta-sugerida-tuya">${tuya}</span>`:''}
      <span class="pauta-sugerida-respaldo">${esc(origen)}${quien?` · ${esc(quien)}`:''}</span>${filas}${textoExamenQueFalta(opcion)}`;
    const clase='pauta-sugerida-opcion'+(tuya?' pauta-sugerida-opcion-tuya':'');
    const etiqueta=[`Opción ${i+1}`,tuya,origen,quien].filter(Boolean).join(', ');
    // La de tu profe o tu sección va primero y ya elegida: es la que calza.
    return varias?`<label class="${clase}"><input type="radio" name="pauta-sugerida-opcion" value="${i}"${tuya&&i===0?' checked':''} aria-label="${esc(etiqueta)}"><span>${contenido}</span></label>`
      :`<div class="${clase}">${contenido}</div>`;
  };
  const titulo=noCoordinado?(varias?'Versiones que reportan en este ramo':'Ponderaciones que reportan en este ramo'):(varias?'Dos versiones sugeridas':'Ponderaciones sugeridas');
  const ayuda=noCoordinado?'Este ramo cambia según profesor o sección. Elige la que calce con el programa de tu curso.'
    :'Compárala con el programa de tu curso antes de usarla.';
  // Saber la sección de más estudiantes es lo que permite sugerir la correcta.
  // En la app se pide ahí mismo, sin abrir el editor del ramo (pedirSeccion).
  const pista=pedirSeccion?htmlPedirSeccion('sugerencia'):noCoordinado&&sinSeccion?`<p class="pauta-sugerida-pista">Si agregas tu sección, te mostramos primero la de tu curso. <button type="button" class="docente-link" data-agregar-seccion>Agregar sección</button></p>`:'';
  const preelegida=varias&&opciones[0].tuya;
  return `<fieldset>
    <legend>${titulo}</legend>
    <p>${ayuda}</p>${pista}
    <div class="pauta-sugerida-opciones">${opciones.map(descripcion).join('')}</div>
    </fieldset>
    <div class="modal-btns pauta-sugerida-acciones">
      <button type="button" class="btn-cancel">Ahora no</button>
      <button type="button" class="btn-confirm"${varias&&!preelegida?' disabled':''}>Usar estas ponderaciones</button>
    </div>`;
}

// Pedir la sección en un ramo no coordinado (Lucas, 2026-11-25). Cada sección
// arma su programa, y sin saber la de cada estudiante no se puede sugerir la
// que calza: ni el programa de su sección ni lo que reportan sus compañeros.
// Hasta el 2026-11-25 solo había un enlace dentro de la sugerencia que abría
// el editor completo del ramo; casi nadie la ponía. Ahora se pide ahí mismo,
// en la ficha, mientras el ramo no tenga sección. Solo en la app (lo nuevo va
// a la app hasta el lanzamiento); la web conserva el enlace.
//
// Pedirla pronto sin molestar (Lucas, 2026-12-07). Con el ramo vacío la
// sección es el camino a sus ponderaciones y se pide sin más. Con ponderaciones
// ya puestas solo sirve a sus compañeros: se pide una vez, con «Ahora no», y
// vuelve una sola vez al final, cuando el ramo va en 75% o más, que es cuando
// lo que reportó está completo. Lo descartado vive en este dispositivo, como
// la oferta del programa de la sección (ficha-ramo.js): no toca gradehub_v1.
const AVANCE_PEDIR_SECCION_FINAL=75;
const PREFIJO_PEDIR_SECCION='gradehub_pedir_seccion|';
function pideSeccionRamo(r){
  return typeof enAppNativa==='function'&&enAppNativa()&&!esCuentaProfesor()&&!!r&&
    !Number.isInteger(r.seccion)&&!r.cierre&&!Number.isFinite(r.avgOverride)&&ramoNoCoordinado(r);
}
function clavePedirSeccion(r){
  return PREFIJO_PEDIR_SECCION+[typeof currentUser!=='undefined'&&currentUser?.id||'local',r.id].join('|');
}
function etapaPedirSeccion(r){
  const avance=typeof ramoProgress==='function'?ramoProgress(r).pct:0;
  return avance>=AVANCE_PEDIR_SECCION_FINAL?'final':'temprano';
}
// 'temprano' | 'final' | null: cuándo pedirla en un ramo con ponderaciones.
function momentoPedirSeccion(r){
  if(!pideSeccionRamo(r))return null;
  let descartada=null;
  try{descartada=localStorage.getItem(clavePedirSeccion(r));}catch(e){}
  const etapa=etapaPedirSeccion(r);
  if(descartada==='final'||descartada===etapa)return null;
  return etapa;
}
function descartarPedirSeccion(r,etapa){
  try{localStorage.setItem(clavePedirSeccion(r),etapa);}catch(e){}
}
// modo: 'vacio' (ramo sin ponderaciones ni sugerencias), 'sugerencia' (dentro
// de la tarjeta de sugerencias, que ya dice que el ramo cambia por sección),
// 'temprano' y 'final' (ramo con ponderaciones; se pueden descartar).
// Nunca promete lo que no hace: la sección ordena las sugerencias y manda el
// reporte a quienes comparten sección. No dice que sirva otros semestres.
function htmlPedirSeccion(modo){
  const textos={
    vacio:['¿En qué sección estás?','Este ramo cambia según la sección. Con ella te mostramos el programa o las ponderaciones de tu curso.'],
    sugerencia:['¿En qué sección estás?','Así ponemos primero la de tu curso.'],
    temprano:['¿En qué sección estás?','Este ramo cambia según la sección. Con ella, tus ponderaciones les llegan a tus compañeros de sección.'],
    final:['¿En qué sección estuviste?','Ya vas terminando este ramo. Con tu sección, tus ponderaciones les sirven a quienes están en tu mismo curso.'],
  };
  const [titulo,para]=textos[modo]||textos.vacio;
  const descartable=modo==='temprano'||modo==='final';
  return `<div class="pedir-seccion pedir-seccion-${modo}">
    <label for="pedir-seccion-input"><b>${titulo}</b><span>${para}</span></label>
    <div class="pedir-seccion-fila">
      <input type="text" inputmode="numeric" pattern="[0-9]*" id="pedir-seccion-input" maxlength="3" autocomplete="off" enterkeyhint="done" placeholder="Ej.: 3" aria-describedby="pedir-seccion-error">
      <button type="button" class="pedir-seccion-guardar" data-guardar-seccion>Guardar sección</button>
    </div>
    <p id="pedir-seccion-error" class="pedir-seccion-error" role="alert" hidden></p>
    ${descartable?'<button type="button" class="pedir-seccion-ahora-no" data-ahora-no-seccion>Ahora no</button>':''}
  </div>`;
}
function mostrarPedirSeccion(el,r,modo,vigente){
  el.className='pauta-sugerida pauta-sugerida-solo-seccion';
  el.innerHTML=htmlPedirSeccion(modo);
  el.style.display='block';
  enlazarPedirSeccion(el,r,vigente);
  el.querySelector('[data-ahora-no-seccion]')?.addEventListener('click',()=>{
    if(!vigente())return;
    descartarPedirSeccion(r,modo);track('seccion_ahora_no',{momento:modo});
    deslizarCambio(el,()=>{el.style.display='none';el.innerHTML='';});
  });
}
function enlazarPedirSeccion(el,r,vigente){
  const input=el.querySelector('#pedir-seccion-input'),boton=el.querySelector('[data-guardar-seccion]');
  if(!input||!boton)return;
  const guardar=()=>{
    if(!vigente())return;
    const seccion=parseSeccion(input.value);
    if(seccion==null){mostrarErrorCampo('pedir-seccion-input','pedir-seccion-error','Escribe tu sección como un número entre 1 y 999.');return;}
    // Lo mismo que guarda el editor del ramo: la sección y sus fechas.
    const vacio=!r.categorias?.length;
    r.seccion=seccion;
    completarFechasOficiales(r,{tenant:S.tenant,carrera:S.carrera});
    save();track('seccion_desde_ficha');renderRamo();
    showToast(vacio&&r.categorias?.length?`Sección ${seccion} guardada · cargamos su programa`:`Sección ${seccion} guardada`);
  };
  boton.addEventListener('click',guardar);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();guardar();}});
  input.addEventListener('input',()=>limpiarErrorCampo('pedir-seccion-input','pedir-seccion-error'));
}

// Ramos donde la ficha mostró una sugerencia: ahí no se ofrece subir el PDF.
const ramosConSugerenciaVista=new Set();
let consultaPautaSugerida=0;
let ultimaSugerenciaVista=null;
function pautaSugeridaEnFicha(r){
  return currentRamoId===r.id&&document.getElementById('screen-ramo')?.classList.contains('active');
}
async function pintarPautaSugerida(r,el){
  if(!elegiblePautaSugerida(r)||!pautaSugeridaEnFicha(r))return;
  const consulta=++consultaPautaSugerida,estado=S,usuario=currentUser.id,ctx=contextoPautaSugerida(r);
  const vigente=()=>consulta===consultaPautaSugerida&&S===estado&&currentUser?.id===usuario&&
    S.ramos.find(x=>x.id===r.id)===r&&pautaSugeridaEnFicha(r)&&elegiblePautaSugerida(r)&&
    JSON.stringify(contextoPautaSugerida(r))===JSON.stringify(ctx);
  const cons=await cargarConsenso(ctx.tenant,ctx.periodo,ctx.seccion);
  if(coordinacionRamo(r)===null)await asegurarMallasCoordinacion(ctx.tenant);
  if(!vigente())return;
  // Primero las distribuciones: pueden mostrar que el ramo no es coordinado, y
  // entonces el consenso no se aplica solo.
  const salida={};
  const opciones=await leerPautaSugerida(ctx,r,cons,salida);
  if(!vigente())return;
  if(ponerConsensoEnRamo(r,cons||[])){save();renderRamo();return;}
  // Sin tres iguales letra por letra, la distribución que los junta por pesos
  // y nombres parecidos entra sola si cumple lo mismo (distribucionAutomatica);
  // en un ramo no coordinado, solo la de tu sección o tu profe (distribucionDeMiCurso).
  // Queda como una sugerencia aceptada: la ficha dice de dónde salió y, si se
  // forma el consenso exacto, pasa a contarse como tal.
  if(salida.automatica&&aceptarPautaSugeridaEnRamo(r,salida.automatica,ctx)){
    save();track('pauta_sugerida_automatica');renderRamo();return;
  }
  const pedirSeccion=pideSeccionRamo(r);
  if(!opciones.length){
    // Sin nada que sugerir todavía, la sección igual sirve: con ella llegan
    // el programa de su sección y lo que reporten sus compañeros de curso.
    if(pedirSeccion)llegarSinSalto(el,()=>mostrarPedirSeccion(el,r,'vacio',vigente));
    return;
  }
  const noCoordinado=ramoNoCoordinado(r);
  llegarSinSalto(el,()=>{
    el.className='pauta-sugerida';
    el.innerHTML=htmlPautaSugerida(opciones,{noCoordinado,sinSeccion:!Number.isInteger(r.seccion),pedirSeccion});
    el.style.display='block';
    ramosConSugerenciaVista.add(r.id);
    document.querySelector('[data-ficha-subir-pdf]')?.remove();
    const tarjetaPdf=document.getElementById('ramo-programa-pdf');if(tarjetaPdf)tarjetaPdf.hidden=true;
  });
  enlazarPedirSeccion(el,r,vigente);
  const varias=opciones.length>1;
  const aceptar=el.querySelector('.btn-confirm'),descartar=el.querySelector('.btn-cancel');
  el.querySelector('[data-agregar-seccion]')?.addEventListener('click',()=>{if(vigente())openEditRamoModal();});
  const radios=[...el.querySelectorAll('input[type=radio]')];
  radios.forEach(input=>input.addEventListener('change',()=>{aceptar.disabled=false;}));
  const vista=JSON.stringify([usuario,r.id,ctx,opciones.map(f=>[f.huella,f.respaldos])]);
  if(vista!==ultimaSugerenciaVista){ultimaSugerenciaVista=vista;track('pauta_sugerida_vista');}
  const terminar=evento=>{
    save();track(evento);renderRamo();
    document.querySelector('.add-cat-btn')?.focus();
  };
  descartar.addEventListener('click',()=>{
    if(!vigente())return;
    const deAntes=opciones.filter(f=>f.fuente==='anterior'),deAhora=opciones.filter(f=>f.fuente!=='anterior');
    r.pautaSugerida={...r.pautaSugerida,
      ...(deAhora.length?{descartada:Math.max(r.pautaSugerida?.descartada||0,...deAhora.map(f=>f.respaldos))}:{}),
      ...(deAntes.length?{descartadaAnterior:Math.max(r.pautaSugerida?.descartadaAnterior||0,...deAntes.map(f=>f.respaldos))}:{})};
    terminar('pauta_sugerida_descartada');
  });
  aceptar.addEventListener('click',async()=>{
    const elegida=opciones[varias?Number(radios.find(i=>i.checked)?.value):0];
    if(!elegida||!vigente())return;
    aceptar.disabled=true;descartar.disabled=true;radios.forEach(i=>{i.disabled=true;});
    // La RPC vuelve a comprobar consenso, programa y sección. Si cambió el
    // respaldo o la estructura, se muestra la versión vigente antes de guardar.
    const actuales=await leerPautaSugerida(ctx,r,await cargarConsenso(ctx.tenant,ctx.periodo,ctx.seccion));
    if(!vigente())return;
    const actual=actuales.find(f=>f.huella===elegida.huella&&f.respaldos===elegida.respaldos&&
      JSON.stringify(f.estructura)===JSON.stringify(elegida.estructura));
    if(!actual||!aceptarPautaSugeridaEnRamo(r,actual,ctx)){
      renderRamo();showToast('La sugerencia cambió. Revisa la ficha para seguir.',true);return;
    }
    terminar('pauta_sugerida_aceptada');ofrecerUbicarNotas(r);
  });
}

// ─── El examen que falta (UDD, 2026-12-22) ───────────────────────────────────
// Quien arma sus ponderaciones con los pesos de la presentación (certámenes y
// controles que ya suman 100%) deja fuera el examen. La ficha pregunta cuánto
// vale y reparte: nadie tiene que recalcular cada porcentaje. No cambia nada
// hasta que la persona elige, conserva notas, ids y fechas, y se deshace.
// Vive en app.js y no con la ficha porque render-main.js está al tope de su peso.
const CLAVE_SIN_EXAMEN='gh_ramo_sin_examen';
function claveSinExamen(r){return (typeof currentUser!=='undefined'&&currentUser?.id||'local')+'|'+r.id;}
function ramosSinExamenConfirmados(){
  try{const v=JSON.parse(localStorage.getItem(CLAVE_SIN_EXAMEN)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}
}
function examenQueFaltaEnRamo(r){
  if(!r||esCuentaProfesor()||r.cierre||Number.isFinite(r.avgOverride)||(r.gates||[]).length)return null;
  // Con un programa oficial manda el programa, aunque no nombre un examen.
  if(!r.categorias?.length||r.categorias.some(c=>c.fueraDePauta)||programaDelRamo(r))return null;
  if(Math.abs(r.categorias.reduce((s,c)=>s+(Number(c.peso)||0),0)-100)>0.05)return null;
  const rango=examenQueFalta(r.categorias,r.origen?.tenant||S.tenant);
  return rango&&!ramosSinExamenConfirmados().includes(claveSinExamen(r))?rango:null;
}
function pintarExamenQueFalta(r,caja){
  const rango=caja&&examenQueFaltaEnRamo(r);
  if(!rango)return false;
  const [min,max]=rango,medio=Math.round((min+max)/2);
  const u=TENANTS[r.origen?.tenant||S.tenant]?.conArticulo||'tu universidad';
  caja.className='examen-falta';
  caja.innerHTML=`<div><h3>¿Cuánto vale el examen?</h3>
    <p>Tus ponderaciones suman 100% sin examen, y en ${esc(u)} casi siempre hay uno. Búscalo en el programa: lo agregamos y las demás bajan en proporción.</p>
    <div class="examen-falta-opciones" role="group" aria-label="Porcentaje del examen">${[min,medio,max].map(p=>`<button type="button" data-examen-peso="${p}">${p}%</button>`).join('')}</div>
    <div class="examen-falta-otras"><button type="button" data-examen-otro>Otro porcentaje</button><button type="button" data-examen-no>No tiene examen</button></div></div>`;
  caja.style.display='block';
  caja.querySelectorAll('[data-examen-peso]').forEach(b=>b.addEventListener('click',()=>agregarExamenQueFalta(r.id,Number(b.dataset.examenPeso))));
  caja.querySelector('[data-examen-otro]')?.addEventListener('click',()=>openPautaManualModal());
  caja.querySelector('[data-examen-no]')?.addEventListener('click',()=>{
    try{localStorage.setItem(CLAVE_SIN_EXAMEN,JSON.stringify([...ramosSinExamenConfirmados(),claveSinExamen(r)].slice(-60)));}catch(e){}
    track('examen_falta',{accion:'no_tiene'});renderRamo();
  });
  return true;
}
// Pesos con examen: los actuales por (100 − examen)/100, a dos decimales. Lo
// que se pierde al redondear va a la más pesada, para que sumen 100 justo.
function pesosConExamen(pesos,examen){
  const nuevos=pesos.map(p=>r2(p*(100-examen)/100));
  const mayor=nuevos.indexOf(Math.max(...nuevos));
  nuevos[mayor]=r2(nuevos[mayor]+100-examen-nuevos.reduce((s,p)=>s+p,0));
  return nuevos;
}
function agregarExamenQueFalta(ramoId,examen){
  const r=S.ramos.find(x=>x.id===ramoId);
  if(!examenQueFaltaEnRamo(r)||!(examen>0&&examen<100))return;
  const antes=r.categorias.map(c=>[c.id,c.peso]),nuevos=pesosConExamen(antes.map(p=>p[1]),examen);
  const id=uid();
  r.categorias.forEach((c,i)=>{c.peso=nuevos[i];});
  r.categorias.push({id,nombre:'Examen',peso:examen,ponderaNotas:false,directNota:true,notas:[]});
  save();track('examen_falta',{accion:'agregar'});renderRamo();
  showToast(`Agregamos el examen con ${examen}%`,false,{etiqueta:'Deshacer',alTocar:()=>{
    const ramo=S.ramos.find(x=>x.id===ramoId),cat=ramo?.categorias.find(c=>c.id===id);
    // Con una nota en el examen o las evaluaciones cambiadas, ya no es deshacer.
    const igual=cat&&!cat.notas?.length&&ramo.categorias.length===antes.length+1&&
      antes.every(([cid],i)=>ramo.categorias.find(c=>c.id===cid)?.peso===nuevos[i]);
    if(!igual){showToast('Este ramo ya cambió. Corrígelo en Editar.',true);return;}
    ramo.categorias=ramo.categorias.filter(c=>c.id!==id);
    antes.forEach(([cid,peso])=>{ramo.categorias.find(c=>c.id===cid).peso=peso;});
    save();if(currentRamoId===ramoId)renderRamo();
  }});
}

// ─── La sugerencia en Inicio (2026-12-22) ────────────────────────────────────
// La usa renderProgramaInicio (render-main/inicio.js); acá por el mismo peso.
const sugerenciasInicio=new Map();
// La misma lectura que hace la ficha, guardada unos minutos. Se guarda la
// promesa: dos pintadas seguidas de Inicio hacen una sola consulta.
function sugerenciaInicio(r){
  const ctx=elegiblePautaSugerida(r)?contextoPautaSugerida(r):null;
  if(!ctx)return Promise.resolve(null);
  const clave=claveProgramaInicio(r)+'|'+JSON.stringify(ctx),guardada=sugerenciasInicio.get(clave);
  if(guardada&&Date.now()-guardada.fecha<PROGRAMA_INICIO_VIGENCIA)return guardada.lectura;
  const lectura=(async()=>{
    try{
      const cons=await cargarConsenso(ctx.tenant,ctx.periodo,ctx.seccion);
      if(coordinacionRamo(r)===null)await asegurarMallasCoordinacion(ctx.tenant);
      const opciones=await leerPautaSugerida(ctx,r,cons);
      return opciones?.[0]||null;
    }catch(e){return null;}
  })();
  sugerenciasInicio.set(clave,{lectura,fecha:Date.now()});
  return lectura;
}
function textoSugerenciaInicio(o){
  if(o.fuente&&o.fuente!=='anterior')return 'Salen de un programa publicado de este ramo. Revisa que calcen con tu curso y úsalas con un toque.';
  const n=o.respaldos,cuando=o.fuente==='anterior'?' en '+o.periodoReportado:'';
  return `${n===1?'Las reportó 1 estudiante':`Las reportaron ${n} estudiantes`}${cuando}. Compáralas con tu programa y úsalas con un toque.`;
}
function pintarSugerenciaInicio(caja,r,opcion){
  const clave=claveProgramaInicio(r)+'|sugerencia';
  if(caja.dataset.clave===clave&&!caja.hidden)return;
  caja.dataset.clave=clave;
  const nombre=esc(r.nombre);
  caja.innerHTML=`<span class="programa-pdf-icono" aria-hidden="true">${ICONO_PROGRAMA_PDF}</span>
    <div class="programa-inicio-texto">
      <h2 id="programa-inicio-titulo">Hay ponderaciones para ${nombre}</h2>
      <p>${esc(textoSugerenciaInicio(opcion))}</p>
      <button type="button" class="programa-inicio-subir" data-sugerencia-inicio-ver>Ver ponderaciones</button>
    </div>
    <button type="button" class="programa-inicio-cerrar" data-programa-inicio-no aria-label="Ahora no: ponderaciones de ${nombre}"></button>`;
  caja.hidden=false;
  if(!programaInicioVisto.has(clave)){programaInicioVisto.add(clave);track('sugerencia_inicio',{accion:'ver'});}
  caja.querySelector('[data-sugerencia-inicio-ver]').addEventListener('click',()=>{track('sugerencia_inicio',{accion:'abrir'});openRamo(r.id);});
  caja.querySelector('[data-programa-inicio-no]').addEventListener('click',()=>{
    track('sugerencia_inicio',{accion:'ahora_no'});descartarProgramaInicio(r);delete caja.dataset.clave;void renderProgramaInicio();
  });
}
