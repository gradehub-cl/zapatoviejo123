// ─── PEGAR EL AVANCE CURRICULAR ──────────────────────────────────────────────
// Cargar tres años a mano, ramo por ramo, es la razón por la que casi nadie llena
// su historial. Esto lee el texto copiado del portal y arma los mismos semestres
// que `guardarSemestreAnterior`: nota final en `avgOverride`, sin evaluaciones y
// sin campos nuevos en `S`.
//
// Solo agrega semestres que no estén en el historial: de uno existente apenas
// completa la nota final de un ramo que quedó esperándola, y nunca toca el
// semestre en curso. El texto pegado no se guarda ni se manda a ninguna parte.
const SIGLA_AVANCE_RE=/(?<![A-Z0-9])[A-Z]{3}[0-9]{3,4}[A-Z]?(?![A-Z0-9])/g;
const NOTA_AVANCE_RE=/(?<![\w.,\/-])[1-7][.,][0-9](?![\d.,])/g;
// 202420 es como el portal UC escribe 2024-1; los otros son como se ve en la
// concentración de notas o al copiar desde el celular.
const PERIODO_AVANCE_RE=/\b(20\d{2})(10|20|22)\b|\b(20\d{2})\s*[-\/]\s*([12]|TAV)\b|\b([12])\s*[-\/]\s*(20\d{2})\b|\b(primer|segundo)\s+semestre\s+(?:del?\s+)?(20\d{2})\b|\b(TAV|verano)\s+(?:del?\s+)?(20\d{2})\b/gi;
// "(1)" junto a la nota marca una convalidación: no se cursó, no va al promedio.
const NO_CUENTA_AVANCE_RE=/promedio|\bpp[ae]\b|retir|anulad|convalid|homolog|reconocid|\(\d\)/i;
const TRAMO_MAX_AVANCE=250;

function periodoAvance(m){
  const codigo={10:'v',20:'1',22:'2'};
  if(m[1])return etiquetaSemestre(m[1],codigo[m[2]]);
  if(m[3])return etiquetaSemestre(m[3],/tav/i.test(m[4])?'v':m[4]);
  if(m[5])return etiquetaSemestre(m[6],m[5]);
  if(m[7])return etiquetaSemestre(m[8],/^primer/i.test(m[7])?'1':'2');
  return etiquetaSemestre(m[10],'v');
}

// Recorre el texto en orden: el último semestre visto vale para lo que sigue y la
// última sigla antes de una nota es el ramo cursado. Así da lo mismo si el pegado
// trae una fila por línea o una celda por línea, y en el avance UC la fila del
// requisito (OFG, optativo) no le gana a la del curso que lo cumplió.
// Un semestre escrito después de la nota, en la misma línea, también es de esa fila.
// ponytail: con una celda por línea y la nota ANTES del semestre, la fila tomaría
// el semestre anterior. No hay cómo distinguirlo; la revisión lo deja a la vista.
function leerAvanceCurricular(texto){
  const t=String(texto||'');
  const marcas=[
    ...[...t.matchAll(SIGLA_AVANCE_RE)].map(m=>({tipo:'sigla',m})),
    ...[...t.matchAll(NOTA_AVANCE_RE)].map(m=>({tipo:'nota',m})),
    ...[...t.matchAll(PERIODO_AVANCE_RE)].map(m=>({tipo:'periodo',m}))
  ].sort((a,b)=>a.m.index-b.m.index);
  const filas=[],vistos=new Set();
  let periodo=null,sigla=null,omitidos=0;
  for(const {tipo,m} of marcas){
    if(tipo==='periodo'){periodo=periodoAvance(m);continue;}
    if(tipo==='sigla'){sigla=m;continue;}
    if(!sigla)continue;
    const finSigla=sigla.index+sigla[0].length,finNota=m.index+m[0].length;
    const tramo=t.slice(finSigla,finNota+8),codigo=sigla[0];
    sigla=null;
    const nota=Number(m[0].replace(',','.'));
    if(tramo.length>TRAMO_MAX_AVANCE||nota>7)continue;
    if(NO_CUENTA_AVANCE_RE.test(tramo)){omitidos++;continue;}
    const despues=[...t.slice(finNota).split('\n')[0].matchAll(PERIODO_AVANCE_RE)][0];
    const periodoFila=despues?periodoAvance(despues):periodo;
    const clave=codigo+'|'+periodoFila;
    if(vistos.has(clave))continue;
    vistos.add(clave);
    const celda=t.slice(finSigla,m.index).split(/[\t\n]/).map(c=>c.trim()).find(Boolean)||'';
    filas.push({
      sigla:codigo,
      nombre:celda.split(/\s{2,}|\s\d/)[0].trim()||codigo,
      nota,
      periodo:periodoFila
    });
  }
  return {filas,omitidos};
}

// 2024-2 > 2024-1 > TAV 2024: la TAV va en enero, antes del primer semestre.
function ordenSemestre(label){
  const p=parseEtiquetaSemestre(label);
  return p?p.anio*10+({v:0,1:1,2:2})[p.periodo]:null;
}

// El primer semestre que todavía no se puede importar. semester() es el último
// que empezó, así que en enero y febrero bloqueaba 2026-2, ya terminado, como
// «en curso»; y en marzo dejaba importarlo con sus ramos aún sin archivar, y al
// archivarlos quedaba repetido. Mandan los ramos actuales, hasta donde diga la
// fecha: desde el 15 de diciembre y el 15 de julio el semestre ya cerró. El día
// es el de Chile, como en el conector: el reloj del teléfono puede estar en otra zona.
function semestreEnCursoAvance(estado=S,fecha=new Date()){
  const [y,mes,dia]=fechaHorarioChile(fecha).split('-').map(Number),m=mes-1,quincena=dia>=15;
  const hoy=m<=1?etiquetaSemestre(y,'v'):m===11&&quincena?etiquetaSemestre(y+1,'v'):
    m<6||(m===6&&!quincena)?`${y}-1`:`${y}-2`;
  const ramos=(estado.ramos||[]).length?etiquetaPeriodoRamos(estado):null;
  return ramos&&ordenSemestre(ramos)<ordenSemestre(hoy)?ramos:hoy;
}
// Por qué una fila no se puede importar; null si se puede.
function bloqueoAvance(fila,historial,actual){
  if(!fila.periodo)return 'sin-semestre';
  const orden=ordenSemestre(fila.periodo);
  if(orden>=ordenSemestre(actual))return 'en-curso';
  return (historial||[]).some(h=>h&&(h.label===fila.periodo||ordenSemestre(h.label)===orden))?'ya-esta':null;
}

// El ramo de un semestre ya guardado que sigue sin nota final, o null.
function ramoEsperandoNota(fila,historial){
  const orden=fila.periodo&&typeof fila.nota==='number'?ordenSemestre(fila.periodo):null;
  const h=orden===null?null:(historial||[]).find(x=>x&&Array.isArray(x.ramos)&&ordenSemestre(x.label)===orden);
  const r=h&&h.ramos.find(x=>x&&siglaRamoCanvas(x)===fila.sigla&&cierreRamoIncompleto(x,h.ramos));
  return r?{h,r}:null;
}

// El primer historial manda como "semestre anterior" en Estadísticas, así que un
// semestre viejo no puede quedar arriba de uno más nuevo.
function insertarEnHistorial(historial,entrada){
  const orden=ordenSemestre(entrada.label);
  const i=historial.findIndex(h=>{
    const o=h&&ordenSemestre(h.label);
    return typeof o==='number'&&o<orden;
  });
  historial.splice(i<0?historial.length:i,0,entrada);
}

function ramosHistorialAvance(filas){
  return filas.map(r=>({
    id:uid(),nombre:r.nombre,sigla:r.sigla,color:COLORS[Math.floor(Math.random()*COLORS.length)],
    creditos:r.creditos,...(r.sinNota?{cierreIncompleto:true,...(r.seccion!=null?{seccion:r.seccion}:{})}:{avgOverride:r.nota}),categorias:[],origen:{manual:true}
  }));
}

// Las finales que la UC ya publicó de los ramos que siguen en Inicio (Lucas,
// 2026-12-23). No entran al historial desde acá: rellenan la hoja de archivar,
// donde se revisan y se guardan. Los «agregados al final» son de otro semestre.
// → {label, notas: Map(id del ramo → nota), total} o null. No escribe nada.
const PORTAL_NOTAS={uc:'La UC',fen:'La FEN'};
function notasUCDelSemestre(filas,label=etiquetaCierreRamos()){
  if(!PORTAL_NOTAS[S.tenant]||!(S.ramos||[]).length)return null;
  const orden=ordenSemestre(label);if(orden===null)return null;
  const porSigla=new Map((filas||[]).filter(f=>ordenSemestre(f.periodo)===orden&&notaPortalValida(f.nota)).map(f=>[f.sigla,f.nota]));
  const dudosos=ramosDudososCierre(),propios=S.ramos.filter(r=>dudosos.get(r.id)!==false);
  const notas=new Map(propios.map(r=>[r.id,porSigla.get(siglaRamoCanvas(r))]).filter(([,n])=>n!==undefined));
  return notas.size?{label,notas,total:propios.length}:null;
}
// Con todas publicadas se ofrece archivar; con algunas, solo se cuenta.
function notasUCListas(){return !!(avance.finales&&avance.finales.notas.size===avance.finales.total);}
function textoNotasUC(f){
  return f.notas.size===f.total?`${PORTAL_NOTAS[S.tenant]} ya publicó tus notas finales de ${f.label}. Después las revisas para archivar el semestre.`
    :`${PORTAL_NOTAS[S.tenant]} publicó ${f.notas.size} de ${f.total} notas finales de ${f.label}. Cuando estén todas, tráelas de nuevo para archivar el semestre.`;
}
let avance={filas:[],bloqueadas:[],omitidos:0};
let versionLecturaAvance=0;
// ─── LO QUE DICE LA UC ──────────────────────────────────────────────────────
// S.registroUC = {aprobadas:[siglas], ppa, fecha}: se guarda al confirmar una
// ficha. No entra al cálculo de GradeHub: las aprobadas completan la malla y
// los requisitos (convalidaciones incluidas) y el PPA es solo para comparar.
function copiarRegistroUC(v){
  if(!v||typeof v!=='object')return null;
  const aprobadas=[...new Set((Array.isArray(v.aprobadas)?v.aprobadas:[]).filter(x=>typeof x==='string'&&/^[A-Z]{2,5}\d{2,4}[A-Z]{0,2}$/.test(x)))].slice(0,400);
  const ppa=typeof v.ppa==='number'&&v.ppa>=1&&v.ppa<=7?Math.round(v.ppa*100)/100:null;
  const fecha=typeof v.fecha==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.fecha)?v.fecha:null;
  return aprobadas.length||ppa!==null?{aprobadas,ppa,fecha}:null;
}
function textoRegistroUC(r){
  const partes=[
    r.aprobadas.length?`${r.aprobadas.length===1?'1 ramo que la UC da por aprobado':r.aprobadas.length+' ramos que la UC da por aprobados'} (con convalidados y aprobados sin nota), para tu malla y los requisitos`:'',
    r.ppa!==null?`tu PPA oficial (${nf(r.ppa,2)}), para compararlo con el nuestro`:''
  ].filter(Boolean);
  return partes.length?`También guardamos ${partes.join(' y ')}. No cambian tus notas ni tu promedio en GradeHub.`:'';
}
// PPA oficial junto al de GradeHub, y un aviso si no calzan.
function comparacionPPAUC(nuestro){
  const r=S.tenant==='uc'?S.registroUC:null;
  if(!r||typeof r.ppa!=='number')return '';
  const cuando=r.fecha?` al ${r.fecha.split('-').reverse().join('-')}`:'';
  const dif=typeof nuestro==='number'?Math.abs(Math.round(nuestro*100)-Math.round(r.ppa*100))/100:null;
  const nota=dif===null?'':dif<0.05?' Calza con el nuestro.'
    :` No calza con el nuestro (${nf(dif,2)} de diferencia): puede faltar un semestre, créditos de algún ramo, o que hayas tenido notas después de esa fecha.`;
  return `<p class="stats-hist-vacio">PPA oficial de la UC${esc(cuando)}: <strong>${nf(r.ppa,2)}</strong>.${esc(nota)}</p>`;
}

function avanceCurricularDisponible(){return !esCuentaProfesor()&&!!AVANCE_CURRICULAR[S.tenant];}

function iniciarLecturaAvance(campoVigente){
  const version=++versionLecturaAvance,cuenta=currentUser?.id,tenant=S.tenant;
  return ()=>version===versionLecturaAvance&&currentUser?.id===cuenta&&S.tenant===tenant&&
    campoVigente()&&document.getElementById('modal')?.classList.contains('open');
}

function openAvanceCurricular(){
  if(!avanceCurricularDisponible())return;
  const fuente=AVANCE_CURRICULAR[S.tenant];
  // En la app UC, lo primero es entrar a Mi UC sin bajar nada (portal-uc.js).
  const miUC=typeof portalUCDisponible==='function'&&portalUCDisponible();
  // El PDF va primero. La misma ficha y el seguimiento se pueden pegar como texto.
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Cargar tus semestres anteriores</div>
    ${miUC?`<p class="modal-desc">Entra a ${esc(fuente.sistema)} con tu cuenta UC y trae tu ${esc(fuente.ficha)}. La leemos en tu teléfono y revisas todo antes de agregarlo.</p>
    ${botonPortalUC('traerAvanceDePortalUC','Traer desde Mi UC')}
    <details class="horario-texto-alt">
      <summary>Prefiero subir el PDF</summary>`:''}
    <p class="modal-desc">Sube tu ${esc(fuente.ficha)} en PDF. <b>El archivo no sale de tu dispositivo</b> y revisas todo antes de agregarlo.</p>
    <ol class="avance-pasos">
      <li>Abre <a href="${esc(fuente.url)}" target="_blank" rel="noopener">${esc(fuente.sistema)}</a> con tu cuenta UC. Elige tu programa y toca «Consultar».</li>
      <li>Elige la pestaña «${esc(fuente.pestanaFicha)}».</li>
      <li>Descarga el PDF y vuelve a GradeHub.</li>
    </ol>
    <p class="settings-help">Si el enlace falla, entra desde ${esc(fuente.alternativa)}.</p>
    <label class="${miUC?'btn-cancel':'btn-confirm'} horario-foto-btn" for="m-avance-ficha">Subir ficha en PDF</label>
    <input type="file" id="m-avance-ficha" class="horario-foto-input" accept="application/pdf,.pdf" data-al-cambiar="subirFichaAcademica" data-args="[&quot;$this&quot;]" aria-describedby="m-avance-aviso"/>
    ${miUC?'</details>':''}
    <p class="settings-help" id="m-avance-aviso" role="status" aria-live="polite">Solo leemos siglas, créditos, notas y semestres.</p>
    <details class="horario-texto-alt">
      <summary>Pegar texto de ${esc(fuente.portal)}</summary>
      <p class="settings-help" id="m-avance-texto-ayuda">Copia la tabla de ramos con sus encabezados desde «${esc(fuente.pestanaFicha)}». También puedes copiar la página de «${esc(fuente.pestanaAvance)}» con los ramos que ya cursaste.</p>
      <textarea id="m-avance-texto" class="horario-importar-texto" rows="5" maxlength="200000" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Texto de ${esc(fuente.portal)}" aria-describedby="m-avance-texto-ayuda m-avance-texto-aviso" data-al-escribir="alEscribirAvancePegado" data-args="[&quot;$this&quot;]"></textarea>
      <button type="button" class="btn-cancel" id="m-avance-leer" disabled data-accion="leerAvancePegado">Revisar texto</button>
      <p class="settings-help" id="m-avance-texto-aviso" role="status" aria-live="polite"></p>
    </details>
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="openSemestreAnteriorModal">Atrás</button>
    </div>`;
  openModal();
}

function alEscribirAvancePegado(campo){
  habilitarSiHayTexto('m-avance-leer',campo);
  limpiarErrorCampo('m-avance-texto','m-avance-texto-aviso');
}

async function leerAvancePegado(){
  const campo=document.getElementById('m-avance-texto');
  if(!campo)return;
  const ficha=leerFichaPegada(campo.value);
  const {filas,omitidos,registro}=ficha||leerAvanceCurricular(campo.value);
  if(!filas.length&&!copiarRegistroUC(registro)){
    // Distingue "no hay notas" (copió solo los ramos en curso) de "no es el avance".
    const conSiglas=ficha||campo.value.match(SIGLA_AVANCE_RE);
    mostrarErrorCampo('m-avance-texto','m-avance-texto-aviso',conSiglas
      ?'No encontramos ramos con nota. Copia la tabla de los ramos cursados con sus encabezados.'
      :'No reconocimos el texto. Copia la tabla de la ficha o la página de Seguimiento Curricular.');
    return;
  }
  const vigente=iniciarLecturaAvance(()=>document.getElementById('m-avance-texto')===campo);
  await revisarFilasAvance(filas,omitidos,vigente,registro);
}

// Lo comparten el texto pegado y la ficha académica en PDF: completa nombre y
// créditos desde el catálogo, marca lo que no se puede importar y abre la
// revisión si todavía corresponde a la última lectura de la hoja.
async function revisarFilasAvance(filas,omitidos,vigente,registro){
  if(!vigente())return;
  // El nombre y los créditos oficiales salen del catálogo. Sin él (sin conexión)
  // quedan el nombre leído y créditos en null, igual que un ramo escrito a mano.
  // Solo en la UC: una sigla de la FEN puede calzar con la de otro curso UC.
  const deLaUC=S.tenant==='uc';
  if(deLaUC)await cargarCursosUC();
  if(!vigente())return;
  const actual=semestreEnCursoAvance();
  const conDatos=filas.map(r=>{
    const fila=deLaUC?cursoUcCompleto(null,r.sigla):null,nombre=(fila&&fila[1])||r.nombre;
    // Los créditos de la ficha son los del registro de la persona: mandan.
    const creditos=typeof r.creditos==='number'?r.creditos:(creditosDe(nombre,S.tenant,null,r.sigla)??null);
    return {...r,nombre,creditos,completar:!!ramoEsperandoNota(r,S.historial),marcada:true};
  }).map(r=>({...r,bloqueo:r.completar?null:bloqueoAvance(r,S.historial,actual)})).filter(r=>!r.sinNota||(!r.bloqueo&&r.creditos!==0));
  avance={
    filas:conDatos.filter(r=>!r.bloqueo).sort((a,b)=>ordenSemestre(b.periodo)-ordenSemestre(a.periodo)),
    bloqueadas:conDatos.filter(r=>r.bloqueo),
    omitidos,
    // Lo que dice la UC (ficha-academica.js). Solo UC; se guarda al confirmar.
    registro:S.tenant==='uc'&&typeof copiarRegistroUC==='function'?copiarRegistroUC(registro&&{...registro,fecha:fechaHorarioChile(new Date())}):null,
    finales:notasUCDelSemestre(conDatos.filter(r=>r.bloqueo==='en-curso'))
  };
  renderRevisionAvance();
}

function textoNoImportadosAvance(){
  const cuenta=b=>avance.bloqueadas.filter(r=>r.bloqueo===b).length;
  const ya=[...new Set(avance.bloqueadas.filter(r=>r.bloqueo==='ya-esta').map(r=>r.periodo))];
  const fuera=[
    cuenta('en-curso')&&!avance.finales&&`del semestre en curso (${cuenta('en-curso')})`,
    cuenta('sin-semestre')&&`sin semestre (${cuenta('sin-semestre')})`,
    // La ficha también deja fuera notas con letra (A, R) y ramos sin créditos.
    avance.omitidos&&`convalidados, retirados o sin nota numérica (${avance.omitidos})`
  ].filter(Boolean);
  return [
    ya.length?`Ya en tu historial, sin cambios: ${ya.join(', ')}.`:'',
    fuera.length?`Sin agregar: ${fuera.join(', ')}.`:''
  ].filter(Boolean).join(' ');
}

function renderRevisionAvance(){
  let semestre=null;
  const filas=avance.filas.map((r,i)=>{
    const titulo=r.periodo!==semestre?`<label class="modal-label" style="margin-top:12px;">${esc(r.periodo)}</label>`:'';
    semestre=r.periodo;
    return `${titulo}
    <label style="display:flex;align-items:center;gap:11px;min-height:44px;padding:6px 2px;border-bottom:1px solid var(--border);cursor:pointer;">
      <input type="checkbox" ${r.marcada?'checked':''} data-al-cambiar="marcarAvance" data-args="${argsAccion(i,'$marcado')}" style="width:18px;height:18px;flex-shrink:0;accent-color:var(--primary);"/>
      <span style="flex:1;min-width:0;font-size:0.875rem;color:var(--fg);">${esc(r.nombre)} <span class="rep-tag">${esc(r.sigla)}</span></span>
      <span style="font-size:0.875rem;font-weight:600;color:var(--fg);font-variant-numeric:tabular-nums;">${r.sinNota?'Sin nota':nf(r.nota,1)}</span>
    </label>`;
  }).join('');
  const fuera=textoNoImportadosAvance(),esperan=avance.filas.filter(r=>r.sinNota).length;
  // Desde una propuesta del agente (agentes-inicio.js) no hay paso anterior:
  // «Atrás» pasa a ser Descartar y se dice de dónde salieron las notas.
  const propuesta=avance.propuesta||null;
  // Dentro de «Traer todo desde Mi UC» es un paso más (portal-uc.js): se puede
  // saltar y «Volver» va al paso anterior, no a la pantalla de pegar la ficha.
  const pasoMiUCAca=!propuesta&&typeof pasoMiUC==='function'&&pasoMiUC()==='pasados';
  const algoQueGuardar=avance.filas.length||avance.registro||notasUCListas();
  document.getElementById('modal-content').innerHTML=`
    ${pasoMiUCAca?encabezadoPasoMiUC('pasados'):''}<div class="modal-title">${pasoMiUCAca&&!algoQueGuardar?'Tus semestres pasados ya están':'Revisa antes de guardar'}</div>
    ${propuesta?`<p class="modal-desc">Tu agente las sacó ${esc(typeof deFuenteAgente==='function'?deFuenteAgente(propuesta.fuente):'de '+propuesta.fuente)}. <b>Todavía no están guardadas.</b></p>`:''}
    <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin-bottom:10px;">
      ${filas?'Compara con tu portal y desmarca lo que no calce. Se agregan como semestres nuevos a tu historial.':'No hay semestres nuevos para agregar.'}
    </p>
    ${filas?`<div style="max-height:46vh;overflow-y:auto;margin-bottom:12px;">${filas}</div>`:''}
    ${esperan?`<p class="settings-help">${PORTAL_NOTAS[S.tenant]||'Tu universidad'} todavía no publica ${esperan===1?'la nota final de un ramo':`la nota final de ${esperan} ramos`}. ${esperan===1?'Lo guardamos':'Los guardamos'} igual y pones la nota cuando salga.</p>`:''}
    ${fuera?`<p class="settings-help">${esc(fuera)}</p>`:''}
    ${avance.registro?`<p class="settings-help" id="m-avance-registro">${esc(textoRegistroUC(avance.registro))}</p>`:''}
    ${avance.finales?`<p class="settings-help" id="m-avance-finales">${esc(textoNotasUC(avance.finales))}</p>`:''}
    <div class="modal-btns">
      ${pasoMiUCAca?botonesPasoMiUC('pasados',!!algoQueGuardar):propuesta?`<button class="btn-cancel" data-accion="descartarPropuestaSemestres" data-args="${argsAccion(String(propuesta.id))}">Descartar</button>`:'<button class="btn-cancel" data-accion="openAvanceCurricular">Atrás</button>'}
      ${pasoMiUCAca&&!algoQueGuardar?'<button type="button" class="btn-confirm" data-accion="seguirPasoMiUC" data-args="[&quot;saltado&quot;]">Seguir</button>':'<button class="btn-confirm" id="m-avance-guardar" data-accion="guardarAvanceCurricular"></button>'}
    </div>`;
  actualizarBotonAvance();
  if(typeof vestirPasoFEN==='function')vestirPasoFEN('pasados');
  // «Guardar todo» de Mi UC (portal-uc.js): lo marcado se guarda sin este paso.
  if(!propuesta&&typeof guardaSoloMiUC==='function'&&guardaSoloMiUC('pasados')){
    if(algoQueGuardar)guardarAvanceCurricular();else seguirPasoMiUC('aldia');
    return;
  }
  openModal();
}

function marcarAvance(i,marcada){
  if(!avance.filas[i])return;
  avance.filas[i].marcada=marcada;
  actualizarBotonAvance();
}

function actualizarBotonAvance(){
  const boton=document.getElementById('m-avance-guardar');if(!boton)return;
  const n=avance.filas.filter(r=>r.marcada).length;
  // Sin ramos nuevos todavía se puede guardar lo que dice la UC.
  boton.disabled=!n&&!avance.registro&&!notasUCListas();
  boton.textContent=!n&&notasUCListas()?`Revisar notas de ${avance.finales.label}`:!n&&avance.registro?'Guardar lo de la UC':n===1?'Agregar 1 ramo':`Agregar ${n} ramos`;
}

function guardarAvanceCurricular(){
  const porSemestre=new Map(),completar=[];
  for(const r of avance.filas){
    if(!r.marcada)continue;
    if(r.completar){completar.push(r);continue;}
    if(!porSemestre.has(r.periodo))porSemestre.set(r.periodo,[]);
    porSemestre.get(r.periodo).push(r);
  }
  const registro=avance.registro||null;
  const finales=notasUCListas()?avance.finales:null;
  if(!porSemestre.size&&!completar.length&&!registro&&!finales)return;
  if(registro)S.registroUC=registro;
  let total=0;
  for(const fila of completar){
    const e=ramoEsperandoNota(fila,S.historial);if(!e)continue;
    e.r.notaOficial=fila.nota;e.r.cierreIncompleto=false;recomputeHistGpa(e.h);total++;
  }
  for(const [label,filas] of porSemestre){
    const ramos=ramosHistorialAvance(filas);
    total+=ramos.length;
    insertarEnHistorial(S.historial,{id:uid(),label,archivedAt:Date.now(),manual:true,gpa:gpa(ramos),ramos});
  }
  // Lo que se está trayendo de Mi UC o de la FEN puede corregir el ingreso.
  const deFEN=typeof traidoFEN==='function'?traidoFEN():null,traido=deFEN||(typeof _miucTodo!=='undefined'?_miucTodo:null);
  if(typeof ajustarSemestreConMiUC==='function')ajustarSemestreConMiUC([...porSemestre.values()].flat(),deFEN||undefined);
  if(porSemestre.size||total||registro)save();
  if(porSemestre.size&&traido&&traido.ingresoCorregido&&typeof syncProfile==='function')syncProfile();
  track('avance_curricular_importado',{ramos:total,semestres:porSemestre.size,...(finales?{finales:finales.notas.size}:{}),...(avance.propuesta?{agente:true}:{})});
  // Primero se guarda y después se marca la propuesta: si la red falla, la
  // persona tiene sus semestres y la propuesta se cierra sola al volver.
  if(avance.propuesta&&typeof quitarPropuestaSemestres==='function'){
    quitarPropuestaSemestres(avance.propuesta.id);
    Promise.resolve(supabaseClient&&supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:avance.propuesta.id,p_accion:'aplicada'})).catch(()=>{});
  }
  avance={filas:[],bloqueadas:[],omitidos:0};
  if(registro)track('registro_uc_guardado',{aprobadas:registro.aprobadas.length,ppa:registro.ppa!==null});
  // Paso de «Traer todo desde Mi UC»: tras guardar sigue el cierre de los pasos.
  const enPasoMiUC=!finales&&typeof pasoMiUC==='function'&&pasoMiUC()==='pasados';
  if(!enPasoMiUC)closeModal();
  renderHome();renderStats();
  if(finales){archivarConNotasUC(finales);return;}
  showToast(total?`${total===1?'1 ramo agregado':`${total} ramos agregados`} a tu historial`:'Guardamos lo que dice la UC');
  if(enPasoMiUC){seguirPasoMiUC('guardado');return;}
  // «Traer todo desde la FEN» sigue con el paso siguiente (fen-docencia.js).
  if(typeof seguirImportacionFen==='function')seguirImportacionFen();
}
