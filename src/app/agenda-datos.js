
// ─── CONFIGURACIÓN EDITABLE ───────────────────────────────────────────────────
// ─── AGENDA DE EVALUACIONES ──────────────────────────────────────────────────
// Recolecta todas las categorías con fecha ingresada, las ordena y agrupa por
// proximidad. La ingesta de fechas se agrega en el modal de categoría (próximo batch).
// ─── INSIGHT HELPERS (cards inteligentes del home) ─────────────────────────
// Sale de la misma lista que la Agenda y con su mismo criterio de "por venir".
// Tenía su propia cuenta: solo miraba la fecha de la categoría, ignoraba las
// fechas por casilla y daba por rendida una categoría con casillas solo
// fechadas (notas sin valor). Inicio decía "Solemne 1 en 5 días" mientras la
// Agenda ponía primero "Control 1" en 2.
function nextExam(){
  // agendaEvents ya viene ordenada por fecha y hora, sin eximidas.
  const e=agendaEvents().find(e=>estadoEventoAgenda(e)==='por_venir');
  if(!e)return null;
  return {ramo:e.ramo,cat:e.cat,nombre:nombreEventoAgenda(e),date:new Date(e.fecha+'T00:00:00'),daysUntil:diasHasta(e.fecha)};
}

function latestGrade(){
  // La más reciente por fecha, con el mismo criterio de «Tu promedio en el
  // tiempo» (fecha de la evaluación o, si falta, cuándo se editó). Antes era la
  // última del último ramo de la lista: con el examen de ayer en otro ramo,
  // Inicio seguía mostrando una nota de noviembre. Sin fechas manda el orden.
  let last=null;
  S.ramos.forEach(r=>{
    r.categorias.forEach(c=>{
      (c.notas||[]).forEach(n=>{
        if(n.valor===null||n.valor===undefined)return;
        const cuando=fechaNotaEvolucion(n,c),t=cuando.tiempo??-Infinity;
        if(!last||t>=(last.cuando.tiempo??-Infinity))last={ramo:r,cat:c,nota:n,cuando};
      });
    });
  });
  return last;
}

function mostRiskyRamo(){
  // La cuenta de cuánto falta por rendir vive en `notaNecesaria`, que sabe de
  // casillas declaradas y del ramo vinculado (Dinámica y su laboratorio son dos
  // actas y una nota). Acá había una tercera copia que repartía por categoría
  // entera: una categoría con `slots:6` y una nota se daba por cerrada, así que
  // con un solo informe de seis esta tarjeta pedía 5,2 donde el número real era
  // 4,07. Tenerla escrita de nuevo es lo que hizo que se equivocara distinto.
  let best=null;
  S.ramos.forEach(r=>{
    if(r.categorias.length===0)return;
    const avg=ramoAvg(r);
    if(avg===null)return;
    if(nivelRamo(r,avg)==='good')return; // no está en riesgo
    const needed=notaNecesaria(r);
    if(needed===null)return; // ya evaluado todo
    if(needed<=escalaNotas().min)return;   // trivial: le sobra con cualquier nota
    // Un ramo que ya no se puede aprobar con lo que queda es el que MÁS
    // necesita aparecer. Antes se descartaba, y la tarjeta vacía se leía como
    // "no hay problema" justo para quien peor está.
    const imposible=needed>escalaNotas().max;
    const cand={ramo:r,avg,needed,imposible};
    if(!best) best=cand;
    else if(best.imposible!==cand.imposible) best=cand.imposible?cand:best;
    else if(needed>best.needed) best=cand;
  });
  return best;
}

// Progreso del ramo: % de peso evaluado
function ramoProgress(r){return calculoRamo.avanceRamo(r);}
function ramoRecienCerrado(anterior,actual){return Number.isFinite(anterior)&&anterior<100&&actual===100;}

function nombreEventoAgenda(e){return e.nota?nombreNotaCasilla(e.ramo,e.cat,e.nota):e.cat.nombre;}
function pesoEventoAgenda(e){
  const c=e.cat,peso=Number(c.peso)||0;
  const fechadas=(c.notas||[]).filter(n=>n.fecha);
  // Una evaluación directa tiene una sola nota: al reconstruir el historial
  // completo de rendidas, esa nota conserva el peso de su categoría aunque la
  // fecha haya vivido en la categoría o no haya existido nunca.
  if(e.historialRendida===true&&e.nota&&c.directNota===true&&!(Number.isInteger(c.slots)&&c.slots>1)&&(c.notas||[]).length<=1)return peso;
  if(!e.nota&&!fechadas.length)return peso;
  // El porcentaje individual no es fijo si se descarta una nota o no sabemos
  // cuántas habrá. El peso del grupo no puede disfrazarse de peso de esa entrega.
  if(c.dropLowest||!Number.isInteger(c.slots)||c.slots<1)return null;
  const hojas=hojasCategoria(c),total=hojas.reduce((s,h)=>s+h.weight,0);
  if(!total)return null;
  const propias=new Set(fechadas.map(n=>n.id));
  const seleccion=e.nota?hojas.filter(h=>h.id===e.nota.id):hojas.filter(h=>!propias.has(h.id));
  return peso*seleccion.reduce((s,h)=>s+h.weight,0)/total;
}

// Sin argumento, los ramos de la persona. El panel del profesor le pasa los
// ramos que un alumno le compartió, para usar exactamente la misma regla.
// Cómo se dice la sala de una prueba en una línea con «·»: «Sala B12», o tal
// cual si ya dice qué es («Aula Magna», «Lab. C-11»). Vacío si no hay sala o
// si no estamos en la app (lo nuevo va solo a la app hasta el lanzamiento).
function textoSalaEvaluacion(sala){
  const s=typeof sala==='string'?sala.trim():'';
  if(!s)return '';
  return /^(?:(?:sala|aula|auditorio|lab|laboratorio|edificio|pabell[oó]n|gimnasio|online|en l[ií]nea|zoom)\b|(?:aud|edif)\.)/i.test(s)?s:'Sala '+s;
}
function salaVisible(item){
  return item&&typeof salaEvaluacionDisponible==='function'&&salaEvaluacionDisponible()?textoSalaEvaluacion(salaEvaluacion(item)||item.sala):'';
}
function agendaEvents(ramos){
  const out=[];
  (ramos||S.ramos).forEach(r=>{
    r.categorias.forEach(c=>{
      if(categoriaEximida(r,c))return;
      // Las notas con fecha propia son evaluaciones sueltas dentro del grupo:
      // "Casos y ensayos" puede tener tres casos en tres fechas distintas, y
      // cada uno tiene que poder aparecer en su día. Si la nota trae fecha,
      // manda la suya; la de la categoría vale para el grupo entero.
      (c.notas||[]).forEach(n=>{
        if(!n.fecha)return;
        out.push({
          fecha:n.fecha, hora:n.hora||null, sala:salaEvaluacion(n)||null, ramo:r, cat:c, nota:n,
          pending:n.valor===null||n.valor===undefined,
          notas:[n], targetCount:1,
        });
      });
      if(!c.fecha)return;
      const propias=(c.notas||[]).filter(n=>n.fecha);
      const conFechaPropia=propias.length;
      // Solo cuenta lo rendido, por casilla. Tocar una casilla y cancelar deja
      // una nota vacía guardada (abrirCasilla), y "Guardada como pendiente"
      // también: contarlas daba la evaluación por rendida y desaparecía de la
      // Agenda y de "Próxima evaluación" sin tener nota. Y la fecha del grupo
      // solo cubre las casillas sin fecha propia: esas son eventos aparte.
      const casillas=Number.isInteger(c.slots)&&c.slots>1;
      const rendidas=(c.notas||[]).filter(n=>!n.fecha&&typeof n.valor==='number');
      const notasCount=casillas?new Set(rendidas.map(n=>Number.isInteger(n.slot)?n.slot:n.id)).size:rendidas.length;
      const targetCount=casillas?Math.max(1,c.slots-new Set(propias.filter(n=>Number.isInteger(n.slot)).map(n=>n.slot)).size):1;
      const pending=notasCount<targetCount;
      // Si TODAS las notas del grupo tienen su propia fecha, la del grupo ya no
      // aporta: mostrarla duplicaría lo mismo en otro día.
      if(conFechaPropia&&notasCount<=0&&(c.slots||0)<=conFechaPropia)return;
      out.push({
        fecha:c.fecha, hora:c.hora||null, sala:salaEvaluacion(c)||null, ramo:r, cat:c, pending,
        notas:(c.notas||[]).filter(n=>!n.fecha), targetCount,
      });
    });
  });
  out.sort(compararFechaAgenda);
  return out;
}

// ─── FECHAS DE COMPAÑEROS ────────────────────────────────────────────────────
// La RPC date_consensus (supabase/date_consensus.sql) devuelve la fecha en que
// coinciden 3 o más cuentas para una evaluación del mismo ramo, del período
// actual. Es solo una sugerencia: nunca llena ni pisa una fecha sola, y no se
// guarda en el estado: "3 compañeros" envejece.
// Ramos no coordinados (#1438): cada sección tiene sus fechas. Esos llegan por
// date_consensus_secciones con su sección y solo se ofrecen a quien tiene esa
// misma sección en el ramo; date_consensus ya no los trae.
// Se vuelve a pedir cada 15 minutos (lo que tarda el servidor en refrescar) y,
// si falló, al minuto: antes un error o una respuesta vacía quedaba toda la
// sesión.
let _fechasCompartidas=null,_fechasCompartidasClave=null,_fechasCompartidasPromesa=null,_fechasCompartidasHasta=0;
const FECHAS_COMPARTIDAS_MS=15*60*1000,FECHAS_COMPARTIDAS_REINTENTO_MS=60*1000;
const normFechaCompartida=s=>String(s||'').trim().toLowerCase()
  .replace(/[áéíóúüñ]/g,c=>({á:'a',é:'e',í:'i',ó:'o',ú:'u',ü:'u',ñ:'n'})[c]).replace(/\s+/g,' ');
const claveFechaCompartida=(tenant,ramoKey,cat,nota,seccion)=>[tenant,ramoKey,cat,nota||'',Number.isInteger(seccion)?'s'+seccion:''].join('|');
function fechaCompartidaDeFila(f){const hora=HORA_RE.test(f.hora||'')?f.hora:null;return {fecha:f.fecha,hora,respaldos:f.fecha_respaldos,horaRespaldos:hora&&Number.isSafeInteger(f.hora_respaldos)?f.hora_respaldos:0};}
const filaFechaCompartidaValida=f=>f&&FECHA_RE.test(f.fecha||'')&&Number.isSafeInteger(f.fecha_respaldos);
// ¿Toca pedirlas (nunca se pidieron, cambió la cuenta o ya pasó el plazo)?
function fechasCompartidasVencidas(){
  if(typeof currentUser==='undefined'||!currentUser||!universidadCompartida(S.tenant))return false;
  return _fechasCompartidasClave!==currentUser.id+'|'+S.tenant||Date.now()>=_fechasCompartidasHasta;
}
function cargarFechasCompartidas(){
  if(typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient||!universidadCompartida(S.tenant))return Promise.resolve(false);
  const clave=currentUser.id+'|'+S.tenant;
  if(_fechasCompartidasClave===clave&&(_fechasCompartidasPromesa&&Date.now()<_fechasCompartidasHasta))return _fechasCompartidasPromesa;
  // Otra cuenta o universidad: lo anterior no le sirve. Un refresco de la
  // misma conserva lo que había mientras llega lo nuevo.
  if(_fechasCompartidasClave!==clave)_fechasCompartidas=null;
  _fechasCompartidasClave=clave;
  // Mientras se pide, nadie más pide (se reemplaza al terminar).
  _fechasCompartidasHasta=Date.now()+FECHAS_COMPARTIDAS_REINTENTO_MS;
  const tenant=S.tenant;
  const pedir=nombre=>Promise.resolve(supabaseClient.rpc(nombre,{p_tenant:tenant})).then(r=>r||{},e=>({error:e}));
  _fechasCompartidasPromesa=Promise.all([pedir('date_consensus'),pedir('date_consensus_secciones')]).then(([todos,secciones])=>{
    if(_fechasCompartidasClave!==clave)return false;
    // Sin date_consensus (sin red o sin la función) no hay nada que mostrar;
    // se reintenta al minuto. date_consensus_secciones puede faltar si el SQL
    // nuevo aún no está aplicado: se sigue solo con lo coordinado.
    if(todos.error||!Array.isArray(todos.data))return false;
    const mapa=new Map();
    for(const f of todos.data)if(filaFechaCompartidaValida(f))mapa.set(claveFechaCompartida(tenant,f.ramo_key,f.categoria_key,f.nota_key),fechaCompartidaDeFila(f));
    if(!secciones.error&&Array.isArray(secciones.data))for(const f of secciones.data)
      if(filaFechaCompartidaValida(f)&&Number.isInteger(f.seccion))mapa.set(claveFechaCompartida(tenant,f.ramo_key,f.categoria_key,f.nota_key,f.seccion),fechaCompartidaDeFila(f));
    _fechasCompartidas=mapa;
    _fechasCompartidasHasta=Date.now()+FECHAS_COMPARTIDAS_MS;
    return mapa.size>0;
  },()=>false);
  return _fechasCompartidasPromesa;
}
// Sugerencia para una evaluación (nota=null) o para una casilla por su nombre.
// Solo si todavía no tiene fecha y la persona no la quitó a propósito. En un
// ramo no coordinado, solo la de su propia sección.
// Si ya tiene la MISMA fecha pero le falta la hora, sugiere solo la hora
// (soloHora): la fecha que puso la persona no se toca (#1438).
function fechaCompartida(r,cat,nombreNota,item){
  if(!_fechasCompartidas||!r||!cat||!r.origen||!r.origen.ramoKey||item&&item.fechaQuitada)return null;
  const cat_=normFechaCompartida(cat.nombre),nota_=nombreNota==null?'':normFechaCompartida(nombreNota);
  const f=(Number.isInteger(r.seccion)&&_fechasCompartidas.get(claveFechaCompartida(r.origen.tenant,r.origen.ramoKey,cat_,nota_,r.seccion)))
    ||_fechasCompartidas.get(claveFechaCompartida(r.origen.tenant,r.origen.ramoKey,cat_,nota_));
  if(!f||!(f.respaldos>=1))return null;
  if(item&&item.fecha){
    if(item.fecha!==f.fecha||item.hora||item.horaQuitada||!f.hora)return null;
    return {...f,soloHora:true};
  }
  return f;
}
function textoFechaCompartida(f){
  // Con 3 o más es consenso («3 compañeros la tienen»); con 1 o 2 se dice que
  // es un reporte (#1438), para que se tome como dato a confirmar.
  const estudiantes=n=>`${n} estudiante${n===1?'':'s'}`;
  const hr=f.horaRespaldos||f.respaldos;
  if(f.soloHora)return hr>=3?`${hr} compañeros la tienen a las ${f.hora}`:`Hora reportada por ${estudiantes(hr)}: ${f.hora}`;
  const d=formatEventDate(f.fecha),dia=`${d.dow} ${d.day} ${d.mon}`;
  if(f.respaldos<3)return `Reportada por ${estudiantes(f.respaldos)}: ${dia}${f.hora?`, ${f.hora}`:''}`;
  const hora=!f.hora?'':hr>=3?`, ${f.hora}`:`, ${f.hora} (hora reportada por ${estudiantes(hr)})`;
  return `${f.respaldos} compañeros la tienen el ${dia}${hora}`;
}
// En el editor: una línea bajo el campo de fecha con un botón que la copia.
// Guardar decide; el botón solo llena los campos.
function sugerenciaFechaHTML(idBase,f){
  if(!f)return '';
  return `<p id="${idBase}-compartida" style="display:flex;align-items:center;gap:8px;margin:-6px 0 14px;font-size:0.8125rem;color:var(--fg2);line-height:1.35;">
      <span style="flex:1;min-width:0;">${esc(textoFechaCompartida(f))}</span>
      <button type="button" onclick="usarFechaCompartida('${idBase}','${f.fecha}','${f.hora||''}',${f.soloHora?'true':'false'})" style="flex:0 0 auto;min-height:44px;padding:0 14px;background:var(--card);border:1px solid var(--border2);border-radius:8px;color:var(--fg);font-size:0.8125rem;font-weight:600;cursor:pointer;">Usar</button>
    </p>`;
}
// soloHora: la fecha ya es la misma y es de la persona; se llena solo la hora.
function usarFechaCompartida(idBase,fecha,hora,soloHora){
  const f=document.getElementById(idBase+'-fecha'),h=document.getElementById(idBase+'-hora');
  if(!f)return;
  if(!soloHora){f.value=fecha;f.dataset.compartida=fecha;}
  if(h&&hora){h.value=hora;h.dataset.compartida=hora;h.dataset.compartidaFecha=fecha;}
  sincronizarHora(idBase);
  const linea=document.getElementById(idBase+'-compartida');if(linea){linea.hidden=true;linea.style.display='none';}
}
// Después de marcarFechaUsuario: si lo guardado es lo que vino de compañeros
// (sin cambios), queda como 'consenso' y no cuenta como un voto más. La hora
// se mira aparte: puede venir sola sobre una fecha propia, pero solo si la
// fecha sigue siendo aquella a la que corresponde.
function marcarOrigenCompartido(item,idBase){
  const f=document.getElementById(idBase+'-fecha'),h=document.getElementById(idBase+'-hora');
  if(!item.fecha)return;
  if(f&&f.dataset.compartida===item.fecha)item.fechaOrigen='consenso';
  if(item.hora&&h&&h.dataset.compartida===item.hora&&(h.dataset.compartidaFecha||f&&f.dataset.compartida)===item.fecha)item.horaOrigen='consenso';
}
