// ─── TRAER DESDE MI UC (solo app) ───────────────────────────────────────────
// La persona inicia sesión en la página oficial de la UC dentro de la app
// (plugin GradeHubPortalUC) y elige qué traer: el texto de la página que tiene
// abierta o el PDF que descarga. Su clave la recibe solo la UC; la sesión UC
// se borra al cerrar. Lo traído pasa por los mismos lectores y revisiones que
// la foto, el PDF y el texto pegado: nada se agrega sin confirmar, y del texto
// solo se usan siglas, secciones, notas y semestres (nunca nombre ni RUT).
function pluginPortalUC(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return (typeof enAppNativa==='function'&&enAppNativa()&&cap?.Plugins?.GradeHubPortalUC)||null;
}
function portalUCDisponible(){return !esCuentaProfesor()&&S.tenant==='uc'&&!!pluginPortalUC();}

// El botón de las pantallas nativas (Mi UC y FEN) usa el color principal del
// tema de la persona.
function tonoBotonPrincipal(){
  try{
    const b=document.createElement('button');b.className='btn-primary';b.hidden=true;document.body.appendChild(b);
    const e=getComputedStyle(b),t={color:e.backgroundColor,colorTexto:e.color};
    b.remove();return t;
  }catch(e){return {};}
}

let _portalUCAbierto=false;
// Devuelve lo traído o null si se canceló, falló o cambió la cuenta mientras
// tanto. Una sola ventana a la vez.
async function traerDePortalUC(destino){
  const plugin=pluginPortalUC();
  if(!plugin||_portalUCAbierto)return null;
  _portalUCAbierto=true;
  const cuenta=currentUser?.id,tenant=S.tenant,estado=S;
  try{
    const tono=tonoBotonPrincipal();
    // Canvas sin token: con la cuenta de GradeHub, el plugin deja la sesión de
    // Canvas en memoria. En «Traer todo», solo si Canvas no está conectado.
    const canvas=typeof pluginCanvas==='function'?pluginCanvas():null;
    const libre=destino==='todo'&&canvas&&cuenta?await canvas.estado().then(e=>e?.cuentaUC===true&&e.conectado!==true,()=>false):false;
    const r=await plugin.abrir({destino,...tono,...(destino==='canvas'||libre?{cuenta}:{})});
    if(currentUser?.id!==cuenta||S.tenant!==tenant||S!==estado)return null;
    // Cerrar a medio camino dice hasta dónde llegó, sin datos de la persona.
    if(r&&r.cancelado&&typeof r.pasos==='string'&&r.pasos)track('portal_uc_cancelado',{destino,pasos:pasosLimpiosMiUC(r.pasos)});
    if(!r||r.cancelado)return null;
    if(r.tipo==='canvas'&&r.conectado===true)return {tipo:'canvas'};
    if(r.tipo==='texto'&&typeof r.texto==='string'&&r.texto.trim())return {tipo:'texto',texto:r.texto};
    if(r.tipo==='pdf'&&typeof r.base64==='string'&&r.base64)return {tipo:'pdf',archivo:blobDeBase64Pdf(r.base64)};
    if(r.tipo==='todo'){
      const txt=v=>typeof v==='string'&&v.trim()?v:'';
      const todo={tipo:'todo',canvasSesion:r.canvasSesion===true,carga:txt(r.carga),ficha:txt(r.ficha),seguimiento:txt(r.seguimiento),canvas:cursosCanvasDeCarga(r.canvas),tomas:typeof leerTomasUC==='function'?leerTomasUC(txt(r.tomas)):[],pasos:typeof r.pasos==='string'?pasosLimpiosMiUC(r.pasos):''};
      return todo.carga||todo.ficha||todo.seguimiento||todo.tomas.length?todo:null;
    }
    return null;
  }catch(e){return null;}
  finally{_portalUCAbierto=false;}
}
function pasosLimpiosMiUC(t){return t.replace(/;[^\s>]*/g,'').replace(/[^\w:>./ -]/g,'').slice(0,600);}
function blobDeBase64Pdf(b64){
  const bin=atob(b64),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return new Blob([bytes],{type:'application/pdf'});
}

// Semestres anteriores: Seguimiento Curricular (ficha en PDF o texto de la página).
async function traerAvanceDePortalUC(){
  const aviso=document.getElementById('m-avance-aviso');
  if(!aviso)return;
  const vigente=iniciarLecturaAvance(()=>document.getElementById('m-avance-aviso')===aviso);
  const decir=t=>{if(vigente())aviso.textContent=t;};
  const r=await traerDePortalUC('avance');
  if(!vigente())return;
  if(!r){decir('No trajimos nada. Puedes volver a entrar o subir la ficha en PDF.');return;}
  track('portal_uc_traido',{destino:'avance',tipo:r.tipo});
  let filas=[],omitidos=0,registro=null;
  if(r.tipo==='pdf'){
    decir('Leyendo tu ficha…');
    const pdfjs=await cargarPdfJs();
    if(!vigente())return;
    if(!pdfjs){decir('No pudimos abrir el lector de PDF. Revisa tu conexión e intenta de nuevo.');return;}
    try{({filas,omitidos,registro}=leerFichaAcademica(await lineasDePdf(r.archivo,pdfjs)));}
    catch(e){decir('No pudimos abrir ese PDF. Intenta de nuevo o súbelo desde Archivos.');return;}
  }else{
    ({filas,omitidos,registro}=leerFichaPegada(r.texto)||leerAvanceCurricular(r.texto));
  }
  if(!vigente())return;
  if(!filas.length&&!copiarRegistroUC(registro)){
    decir('En esa página no encontramos ramos con nota. Abre «Ficha Académica Acumulada» o «Seguimiento Curricular» y toca «Traer esta página».');
    return;
  }
  await revisarFilasAvance(filas,omitidos,vigente,registro);
}

// Horario del semestre: la Carga Académica de Mi UC trae siglas con sección
// (MAT1620-2); el lector de BuscaCursos completa días, horas y salas.
async function traerHorarioDePortalUC(){
  const estado=document.getElementById('m-horario-estado');
  if(!estado)return false;
  const vigente=()=>document.getElementById('m-horario-estado')===estado;
  const r=await traerDePortalUC('miuc');
  if(!vigente())return false;
  if(!r){estado.textContent='No trajimos nada. Puedes volver a entrar o subir un pantallazo.';return false;}
  track('portal_uc_traido',{destino:'horario',tipo:r.tipo});
  if(r.tipo==='pdf'){
    let lecturas;
    try{lecturas=await lecturasDePdfHorario(r.archivo,p=>{if(vigente())estado.textContent=`Leyendo tu horario… ${Math.round(p*100)}%`;});}
    catch(e){if(vigente())estado.textContent='No pudimos leer ese PDF. Prueba con la página de tu Carga Académica.';return false;}
    return vigente()&&reconocerHorarioBuscacursos(lecturas);
  }
  const entrada=document.getElementById('m-horario-texto');
  if(!entrada)return false;
  entrada.value=r.texto;
  return reconocerHorarioBuscacursos();
}

// El botón que abre Mi UC (acción declarativa, acciones.js), con la promesa de la clave al lado.
function botonPortalUC(accion,texto){
  return `<button type="button" class="btn-confirm portal-uc-btn" data-accion="${esc(accion)}">${esc(texto)}</button>
    <p class="settings-help portal-uc-nota">Entras tú, en la página de la UC. Tu clave la recibe la UC: GradeHub no la ve ni la guarda.</p>`;
}

// ─── TRAER TODO DESDE MI UC ─────────────────────────────────────────────────
// Un botón en Perfil (Lucas, 15-12-2026): un solo inicio de sesión y la app
// recorre la Carga Académica y el Avance Curricular. Primero dice qué
// encontró; después se revisa el semestre (ramos, secciones, horario) y
// enseguida los semestres pasados. Nada se guarda sin confirmar.
let _miucTodo=null,_despuesHorarioMiUC=null,_canvasMiUC=null;
// ─── CADA RAMO CON SU CANVAS ────────────────────────────────────────────────
// La Carga Académica enlaza cada curso con su Canvas. La app lee «SIGLA curso»
// por línea; acá se sanea y, al guardar el semestre, queda en
// S.canvasCursosUC = {periodo, cursos:{SIGLA:curso}}. Es solo el enlace para
// abrir el curso: no toca notas, ni el token de Canvas, ni la importación.
const CURSO_CANVAS_UC_RE=/^(?:sis_course_id:)?[\w.~%-]{1,80}$/;
function cursosCanvasDeCarga(texto){
  const cursos={};
  if(typeof texto!=='string')return null;
  texto.split('\n').slice(0,40).forEach(l=>{
    const m=/^([A-Z]{3,4}\d{3,4}[A-Z]?) (\S+)$/.exec(l.trim());
    if(m&&CURSO_CANVAS_UC_RE.test(m[2])&&!cursos[m[1]])cursos[m[1]]=m[2];
  });
  return Object.keys(cursos).length?cursos:null;
}
function copiarCanvasCursosUC(v){
  if(!v||typeof v!=='object'||typeof v.periodo!=='string'||!/^\d{4}-[12v]$/.test(v.periodo)||!v.cursos||typeof v.cursos!=='object')return null;
  const cursos={};
  Object.keys(v.cursos).slice(0,40).forEach(k=>{
    if(/^[A-Z]{3,4}\d{3,4}[A-Z]?$/.test(k)&&typeof v.cursos[k]==='string'&&CURSO_CANVAS_UC_RE.test(v.cursos[k]))cursos[k]=v.cursos[k];
  });
  return Object.keys(cursos).length?{periodo:v.periodo,cursos}:null;
}
// Se llama al guardar el semestre traído de Mi UC, antes de save().
function guardarCanvasDeMiUC(){
  const cursos=_canvasMiUC;_canvasMiUC=null;
  const periodo=typeof periodoDeRamosActuales==='function'?periodoDeRamosActuales():null;
  if(!cursos||!periodo||S.tenant!=='uc')return 0;
  const propios={};
  (S.ramos||[]).forEach(r=>{const s=siglaRamoCanvas(r);if(s&&cursos[s])propios[s]=cursos[s];});
  const limpio=copiarCanvasCursosUC({periodo,cursos:propios});
  if(limpio)S.canvasCursosUC=limpio;
  return limpio?Object.keys(limpio.cursos).length:0;
}
// El enlace al curso de Canvas de un ramo del semestre, o ''. Hoy ninguna
// pantalla lo muestra (Lucas, 2026-12-25); el dato guardado no se toca.
function urlCanvasDeRamo(r){
  const c=S.tenant==='uc'?S.canvasCursosUC:null;
  if(!c||!r||!(S.ramos||[]).includes(r)||typeof periodoDeRamosActuales!=='function'||c.periodo!==periodoDeRamosActuales())return '';
  const curso=c.cursos[siglaRamoCanvas(r)||''];
  return curso&&CURSO_CANVAS_UC_RE.test(curso)?'https://cursos.canvas.uc.cl/courses/'+curso:'';
}
function htmlTraerTodoMiUC(estadoTexto,reintentar=false){
  return `<div class="modal-title">Traer todo desde Mi UC</div>
    <p class="modal-desc">Entras con tu cuenta UC una sola vez. Traemos tus ramos de este semestre con su sección y horario, y tus semestres pasados con sus notas. Te mostramos un resumen antes de guardar.</p>
    <p class="settings-help portal-uc-nota">Tu clave va solo a la UC, desde tu teléfono: no llega a GradeHub ni se guarda.</p>
    <p id="m-miuc-estado" class="horario-importar-estado" role="status" aria-live="polite">${esc(estadoTexto)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>${reintentar?'<button type="button" class="btn-confirm" data-accion="traerTodoDePortalUC">Intentar de nuevo</button>':''}</div>`;
}
async function traerTodoDePortalUC(){
  if(!portalUCDisponible())return;
  _miucTodo=null;_miucFlujo=null;_despuesHorarioMiUC=null;_canvasMiUC=null;
  const modal=document.getElementById('modal-content');
  modal.innerHTML=htmlTraerTodoMiUC('Abriendo la página de la UC…');
  openModal();
  const estado=document.getElementById('m-miuc-estado');
  const vigente=()=>document.getElementById('m-miuc-estado')===estado;
  const r=await traerDePortalUC('todo');
  if(!vigente())return;
  if(!r||r.tipo!=='todo'){
    // Se pinta la hoja entera: en la app, «Cerrar» ya subió a la barra y la
    // fila de botones, vacía, se quitó (armarBarraDeHoja).
    modal.innerHTML=htmlTraerTodoMiUC('No trajimos nada. Puedes volver a intentarlo.',true);
    return;
  }
  leerTodoMiUC(r);
  pintarResumenMiUC();
}
// De qué semestre es la Carga Académica. Lo dicen los enlaces a Canvas
// (sis_course_id:<período>-<NRC>-…, donde 20 es el primer semestre, 22 el
// segundo y 24 la TAV de enero siguiente); sin ellos, la fecha.
function periodoDeCargaMiUC(canvas,fecha=new Date()){
  const cuenta=new Map();
  Object.values(canvas||{}).forEach(c=>{
    const m=/^sis_course_id(?::|%3A)(20\d{2})(20|22|24)-/i.exec(String(c));if(!m)return;
    const p=m[2]==='24'?`${Number(m[1])+1}-v`:`${m[1]}-${m[2]==='20'?1:2}`;
    cuenta.set(p,(cuenta.get(p)||0)+1);
  });
  return cuenta.size?[...cuenta].sort((a,b)=>b[1]-a[1])[0][0]:periodoDeFecha(fecha);
}
// Terminadas las clases y con notas finales ya publicadas, la Carga Académica
// sigue mostrando el semestre que acaba de cerrar. Entraba como «en curso»,
// junto con la toma del siguiente, y las finales ya publicadas quedaban aparte
// en el historial (Lucas, 2026-12-25). Con Inicio vacío, ese semestre va entero
// a los pasados. Con ramos en Inicio no se toca nada: se archiva desde ahí.
// Salvo que Inicio ya tenga los del semestre que viene (ingreso 2027 elegido
// por error, o la toma ya cargada): ahí la carga vieja no se mezcla con ellos.
function cargaDeSemestreCerrado(periodo,filas,fecha=new Date(),siglas=[]){
  const orden=ordenSemestre(etiquetaDeCodigo(periodo,'uc'));
  if((S.ramos||[]).length)return !!orden&&!!S.periodoRamos&&ordenSemestre(etiquetaDeCodigo(S.periodoRamos,'uc'))>orden
    &&!S.ramos.every(r=>siglas.includes(siglaRamoCanvas(r)));
  if(!orden||orden>=ordenSemestre(semestreEnCursoAvance({ramos:[]},fecha)))return false;
  return (filas||[]).some(f=>f.periodo&&ordenSemestre(f.periodo)===orden)||(S.historial||[]).some(h=>h&&ordenSemestre(h.label)===orden);
}
// Los ramos de la carga que la ficha todavía no trae con nota. Los que la UC ya
// da por aprobados sin nota (inglés, convalidados) no esperan ninguna.
function ramosSinNotaDeCarga(codigos,filas,label,registro){
  const orden=ordenSemestre(label),conNota=new Set(filas.filter(f=>f.periodo&&ordenSemestre(f.periodo)===orden).map(f=>f.sigla)),aprobadas=new Set(registro?registro.aprobadas:[]),vistos=new Set();
  return codigos.filter(c=>!conNota.has(c.sigla)&&!aprobadas.has(c.sigla)&&!vistos.has(c.sigla)&&vistos.add(c.sigla))
    .map(c=>({sigla:c.sigla,nombre:c.sigla,nota:null,periodo:label,seccion:c.seccion,sinNota:true}));
}
// Los ramos recién traídos son del semestre de la carga. Una cuenta creada con
// el ingreso del año siguiente tiene sellado 2027-1, y los de 2026-2 quedaban
// como de ese semestre. Solo si todos los de Inicio están en la carga.
function sellarPeriodoDeMiUC(t=_miucTodo){
  const p=t&&t.periodo;
  if(!p||!/-[12]$/.test(p)||!(S.ramos||[]).length||S.periodoRamos===p)return;
  const siglas=new Set(t.siglas||[]);
  if(!S.ramos.every(r=>siglas.has(siglaRamoCanvas(r))))return;
  S.periodoRamos=p;save();renderHome();
}
// Al guardar los semestres pasados: el año de ingreso no puede ser futuro si
// ya hay ramos con nota, y cerrar el semestre sube al siguiente, como archivar.
// La FEN usa las dos con lo suyo (fen-docencia.js).
function ajustarSemestreConMiUC(filas,t=pasoMiUC()==='pasados'?_miucTodo:null){
  if(!t)return;
  const hoy=new Date(),anios=filas.filter(f=>!f.sinNota).map(f=>(parseEtiquetaSemestre(f.periodo)||{}).anio).filter(Number.isInteger);
  if(anios.length&&Number.isInteger(S.generacion)&&S.generacion>hoy.getFullYear()){
    S.generacion=Math.min(...anios);
    const total=typeof semestresDeCarrera==='function'?semestresDeCarrera(S.tenant,S.carrera):14;
    S.careerSemestre=Math.min(total,semestreSegunGeneracion(S.generacion,hoy));
    t.ingresoCorregido=true;
  }
  // En enero y febrero el semestre calculado ya es el que empieza en marzo.
  const cerro=t.cerrado&&filas.some(f=>!f.completar&&ordenSemestre(f.periodo)===ordenSemestre(etiquetaDeCodigo(t.periodo,'uc')));
  const siguiente=cerro&&hoy.getMonth()>1?semestreSiguienteCierre(S,false):null;
  if(siguiente)S.careerSemestre=siguiente;
}
// Lee lo que trajo la UC y lo deja en _miucTodo, sin guardar nada. Devuelve
// cuántos pasos hay por revisar.
function leerTodoMiUC(r){
  // La primera lectura que traiga ramos: una ficha reconocida pero sin filas
  // no tapa a las otras (build 27: «ficha:si > seguimiento:si» y cero ramos).
  const lecturas=[r.ficha&&leerFichaPegada(r.ficha),r.seguimiento&&leerAvanceCurricular(r.seguimiento),r.ficha&&leerAvanceCurricular(r.ficha)].filter(Boolean);
  const lectura=lecturas.find(l=>l.filas&&l.filas.length)||lecturas[0]||{filas:[],omitidos:0};
  let filas=lectura.filas||[];const omitidos=lectura.omitidos||0;
  const codigos=r.carga?extraerCodigosHorarioBuscacursos(r.carga.replace(/\//g,'-')).filter(c=>c.seccion!=null):[];
  const siglas=[...new Set(codigos.map(c=>c.sigla))],actuales=siglas.length;
  // `pasos` no trae datos de la persona: solo por qué estados pasó la app.
  // Y la forma del texto (cuántas siglas y columnas), nunca su contenido.
  const periodo=actuales?periodoDeCargaMiUC(r.canvas):null,label=periodo&&etiquetaDeCodigo(periodo,'uc');
  // La nota puede salir en una lectura y no en la otra: se busca en las dos
  // antes de dejar un ramo sin nota (Lucas, 2026-12-26).
  if(label){
    const orden=ordenSemestre(label),deEse=f=>f.periodo&&ordenSemestre(f.periodo)===orden,tiene=new Set(filas.filter(deEse).map(f=>f.sigla));
    for(const l of lecturas)for(const f of l.filas||[])if(deEse(f)&&siglas.includes(f.sigla)&&!tiene.has(f.sigla)){tiene.add(f.sigla);filas=filas.concat(f);}
  }
  const semestres=new Set(filas.map(f=>f.periodo)).size;
  const forma=t=>t?`${(t.match(/^[ \t]*[A-Z]{2,5}\d{2,4}[A-Z]{0,2}\b/gm)||[]).length}s/${(t.match(/\t/g)||[]).length}t/${t.length}c`:'-';
  const pasos=((typeof r.pasos==='string'?r.pasos.slice(0,600):'')+((r.ficha||r.seguimiento)&&!filas.length?` | ficha ${forma(r.ficha)} seg ${forma(r.seguimiento)}`:'')).trim();
  if(r.canvasSesion&&typeof lecturaCanvasInicio!=='undefined')lecturaCanvasInicio=null;
  const porque=filas.length?'':(r.ficha||r.seguimiento)?'La UC mostró tu ficha, pero no pudimos leer ramos con nota en ella.'
    :/sin-programas/.test(pasos)?'La página de Avance Curricular de la UC respondió con un error y no cargó tus programas.'
    :/elegir-programa/.test(pasos)?'Tienes más de un programa en la UC: hay que elegirlo en la página.'
    :/login:(form|sin-form|sin-usuario|error)/.test(pasos)&&!actuales?'No pudimos entrar con ese usuario y clave.'
    :'No alcanzamos a llegar a tu Ficha Académica.';
  // El registro de la UC (aprobados y PPA oficial) sale siempre de la ficha.
  // Los aprobados salen de la ficha; el PPA, de la ficha o, si ahí no viene,
  // de la tabla «Cumplimiento de Programa» del Seguimiento Curricular.
  let registro=copiarRegistroUC((lecturas.find(l=>copiarRegistroUC(l.registro))||{}).registro);
  const ppaSeguimiento=registro&&registro.ppa?null:(typeof ppaDeFicha==='function'?ppaDeFicha(r.seguimiento):null);
  if(ppaSeguimiento)registro={aprobadas:registro?registro.aprobadas:[],ppa:ppaSeguimiento};
  const planTomas=planTomasUC(r.tomas||[]);
  const cerrado=!!periodo&&cargaDeSemestreCerrado(periodo,filas,new Date(),siglas),sinNota=cerrado?ramosSinNotaDeCarga(codigos,filas,label,registro):[];
  const conFila=c=>new RegExp('^[ \\t]*'+c+'\\b','m').test(r.ficha||'');
  track('portal_uc_traido',{destino:'todo',actuales,pasados:filas.length,tomas:(r.tomas||[]).length,ficha:!!r.ficha,seguimiento:!!r.seguimiento,...(r.canvasSesion?{canvas:true}:{}),...(sinNota.length?{sin_nota:sinNota.length,sin_nota_en_ficha:sinNota.filter(f=>conFila(f.sigla)).length}:{}),pasos});
  _miucTodo={carga:actuales&&!cerrado?r.carga:'',filas:filas.concat(sinNota),omitidos,registro,periodo,siglas,cerrado,canvas:actuales&&!cerrado?r.canvas:null,tomas:planTomas.nuevas.length?r.tomas:[],canvasSesion:r.canvasSesion};
  const delCerrado=cerrado?filas.filter(f=>f.periodo&&ordenSemestre(f.periodo)===ordenSemestre(label)).length:0;
  _miucTodo.resumen={actuales,pasados:filas.length-delCerrado,semestres:semestres-(delCerrado?1:0),porque,pasos,cerrado:cerrado?{label,ramos:delCerrado+sinNota.length,conNota:delCerrado}:null,textoTomas:planTomas.nuevas.length?textoPlanTomasUC(planTomas):''};
  _miucFlujo=null;
  return pasosDeMiUC(_miucTodo).length;
}
// Recién creada la cuenta con Mi UC. Al cerrar la hoja, sea como sea, quien
// quedó sin ramos este semestre ve cómo agregarlos (terminarOnboardingMiUC).
let _miucOnboarding=false;
function revisarMiUCOnboarding(){
  _miucOnboarding=true;
  pintarResumenMiUC();openModal();
}
function terminarOnboardingMiUC(){
  if(!_miucOnboarding)return;
  _miucOnboarding=false;
  if(!S.onboardingDone)return;
  if(!(S.ramos||[]).length&&!entreSemestresDisponible())mostrarRamosCargados(0,0,0,true);
  else if(typeof abrirAmigoPendiente==='function')abrirAmigoPendiente();
}
// El resumen de lo que se encontró: la portada de los pasos. Se vuelve a
// pintar al tocar «Volver» en el primer paso.
function pintarResumenMiUC(){
  const t=_miucTodo,modal=document.getElementById('modal-content');
  if(!t||!t.resumen||!modal)return;
  const {actuales,pasados,semestres,porque,pasos,textoTomas,cerrado}=t.resumen,registro=t.registro;
  const lineas=[
    cerrado?`<li><b>${esc(cerrado.label)}, que ya terminó:</b> ${cerrado.ramos} ${cerrado.ramos===1?'ramo':'ramos'}, ${cerrado.conNota===cerrado.ramos?'con su nota final':!cerrado.conNota?'y la UC todavía no muestra sus notas finales':`${cerrado.conNota} con nota final. En ${cerrado.ramos-cerrado.conNota===1?'el otro':'los otros'} la UC todavía no la muestra`}</li>`:actuales?`<li><b>Este semestre:</b> ${actuales} ${actuales===1?'ramo':'ramos'} con sección y horario</li>`:'<li><b>Este semestre:</b> no encontramos ramos inscritos</li>',
    pasados?`<li><b>${cerrado?'Semestres anteriores':'Semestres pasados'}:</b> ${pasados} ${pasados===1?'ramo':'ramos'} con nota en ${semestres} ${semestres===1?'semestre':'semestres'}</li>`:cerrado?'':`<li><b>Semestres pasados:</b> ${registro?'ninguno con nota. Sí trajimos lo que la UC da por aprobado o tu PPA oficial.':'no los trajimos. '+esc(porque)}</li>`,
    ...(textoTomas?[`<li><b>Tu toma de ramos:</b> ${esc(textoTomas)}</li>`]:[]),
    ...(t.canvasSesion&&!cerrado?['<li><b>Canvas:</b> conectado hasta que cierres la app. Al final puedes traer tus notas</li>']:[])
  ];
  const detalle=!pasados&&!cerrado&&!registro&&pasos?`<p class="settings-help miuc-detalle">Detalle para soporte: ${esc(pasos)}</p>`:'';
  const n=pasosDeMiUC(t).length;
  // Un solo resumen y «Guardar todo» (Lucas, 26-12-2026: paso por paso «nadie
  // lo va a revisar»). El detalle queda a un toque para quien lo quiera.
  modal.innerHTML=`<div class="modal-title">${n?'Esto encontramos en Mi UC':'No encontramos ramos'}</div>
    <ul class="miuc-resumen">${lineas.join('')}</ul>
    <p class="modal-desc">${n?'<b>Todavía no guardamos nada.</b> Las notas que ya tienes no cambian.':'Puede que tu Carga Académica todavía no esté publicada. Puedes intentarlo de nuevo más tarde.'}</p>
    ${detalle}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>
      ${n?'<button type="button" class="btn-cancel" data-accion="revisarTodoMiUC">Revisar el detalle</button><button type="button" class="btn-confirm" data-accion="guardarTodoMiUC">Guardar todo</button>':'<button type="button" class="btn-confirm" data-accion="traerTodoDePortalUC">Intentar de nuevo</button>'}
    </div>`;
}
// ─── LOS PASOS DE «TRAER TODO» ──────────────────────────────────────────────
// Lucas, 23-12-2026: cada paso se puede saltar con un botón claro, también
// cuando no hay nada nuevo, y «Volver» lleva al paso anterior de Mi UC, no a
// otra pantalla. Los pasos son los que traen algo: este semestre, la toma de
// ramos y los semestres pasados. Desde «Revisar el detalle» se confirman uno a
// uno; con «Guardar todo» (_miucFlujo.solo) corren seguidos y guardan lo que
// cada revisión trae marcado. Lo que reemplazaría algo tuyo viene desmarcado:
// eso no se guarda sin preguntar, se avisa al final.
const NOMBRES_PASOS_MIUC={semestre:'Este semestre',tomas:'Tu toma de ramos',pasados:'Semestres pasados'};
let _miucFlujo=null;
function pasosDeMiUC(t){
  return [t.carga&&'semestre',t.tomas&&t.tomas.length&&'tomas',(t.filas.length||t.registro)&&'pasados'].filter(Boolean);
}
function pasoMiUC(){return _miucFlujo&&_miucTodo?_miucFlujo.pasos[_miucFlujo.i]||null:null;}
// «Paso 2 de 3 · Tu toma de ramos», para la pantalla del paso `clave`.
function encabezadoPasoMiUC(clave){
  if(pasoMiUC()!==clave)return '';
  const f=_miucFlujo;
  return `<p class="miuc-paso" role="status">Paso ${f.i+1} de ${f.pasos.length} · ${esc(NOMBRES_PASOS_MIUC[clave])}</p>`;
}
// Los botones que comparten los pasos: Volver y, si hay algo que guardar, Saltar.
function botonesPasoMiUC(clave,conSaltar){
  if(pasoMiUC()!==clave)return '';
  return `<button type="button" class="btn-cancel" data-accion="volverPasoMiUC">Volver</button>${conSaltar?'<button type="button" class="btn-cancel" data-accion="seguirPasoMiUC" data-args="[&quot;saltado&quot;]">Saltar este paso</button>':''}`;
}
function revisarTodoMiUC(){
  const t=_miucTodo;if(!t)return;
  const pasos=pasosDeMiUC(t);
  if(!pasos.length){_miucTodo=null;closeModal();return;}
  _miucFlujo={pasos,i:0,hecho:{}};
  abrirPasoMiUC();
}
function guardarTodoMiUC(){
  const t=_miucTodo;if(!t||_miucFlujo)return;
  const pasos=pasosDeMiUC(t);if(!pasos.length)return;
  _miucFlujo={pasos,i:0,hecho:{},solo:true,distintos:0};
  abrirPasoMiUC();
}
function guardaSoloMiUC(clave){return !!(_miucFlujo&&_miucFlujo.solo&&pasoMiUC()===clave);}
// La UC trae otra sección u otro horario que el guardado: solo ese paso.
function revisarDistintosMiUC(){
  if(!_miucTodo||!_miucTodo.carga)return;
  _miucFlujo={pasos:['semestre'],i:0,hecho:{}};
  abrirPasoMiUC();
}
// Con la revisión del semestre ya pintada: guarda lo marcado y cuenta lo que no.
function guardarSemestreSoloMiUC(){
  const nuevos=_horarioUCReconocido||[],otros=[...(_horarioSeccionesUC||[]),...(_horarioClasesUC||[])];
  _miucFlujo.distintos=new Set(otros.filter(r=>!r.marcado).map(r=>r.sigla)).size;
  const hay=nuevos.some(r=>r.marcado)||otros.some(r=>r.marcado);
  if(!hay){seguirPasoMiUC('aldia');return;}
  if(!aplicarHorarioBuscacursos()&&pasoMiUC()==='semestre')seguirPasoMiUC('fallo');
}
function seguirPasoMiUC(resultado){
  const f=_miucFlujo,clave=pasoMiUC();
  if(!f||!clave)return;
  if(clave==='semestre'&&resultado==='guardado')sellarPeriodoDeMiUC();
  // Lo ya guardado no pasa a «saltado» por volver y seguir de largo.
  if(resultado==='guardado'||!f.hecho[clave])f.hecho[clave]=resultado;
  f.i++;
  abrirPasoMiUC();
}
function volverPasoMiUC(){
  const f=_miucFlujo;if(!f||!_miucTodo)return;
  if(f.i<=0){_miucFlujo=null;pintarResumenMiUC();openModal();return;}
  f.i--;
  abrirPasoMiUC();
}
function abrirPasoMiUC(){
  const t=_miucTodo,clave=pasoMiUC();
  if(!t||!_miucFlujo)return;
  if(_miucFlujo.solo&&clave){guardarPasoSoloMiUC(clave);return;}
  if(clave==='semestre'){
    abrirImportarHorarioBuscacursos();
    _canvasMiUC=t.canvas||null;
    const entrada=document.getElementById('m-horario-texto');
    if(!entrada){seguirPasoMiUC('saltado');return;}
    entrada.value=t.carga;
    reconocerHorarioBuscacursos();
  }else if(clave==='tomas'){
    pintarPasoTomasMiUC();
  }else if(clave==='pasados'){
    // La hoja queda abierta mientras baja el catálogo: si se cerrara, los
    // pasos se darían por terminados (soltarPasosMiUC).
    const modal=document.getElementById('modal-content');
    if(modal){modal.innerHTML=`${encabezadoPasoMiUC('pasados')}<div class="modal-title">Semestres pasados</div><p class="horario-importar-estado" role="status">Preparando tus semestres…</p>`;openModal();}
    revisarFilasAvance(t.filas,t.omitidos,()=>pasoMiUC()==='pasados'&&!!document.getElementById('modal-content'),t.registro);
  }else pintarFinMiUC();
}
// Un paso de «Guardar todo»: la hoja queda en «Guardando…» y cada revisión
// guarda sola al estar lista (guardaSoloMiUC). Si el catálogo no carga, se
// sigue con lo demás y el cierre dice qué faltó.
async function guardarPasoSoloMiUC(clave){
  const t=_miucTodo,f=_miucFlujo,modal=document.getElementById('modal-content');if(!modal)return;
  if(clave==='tomas'){
    const plan=planTomasUC(t.tomas||[]);
    seguirPasoMiUC(plan.nuevas.length&&!plan.igual&&guardarTomasUC(t.tomas,'todo')?'guardado':'aldia');
    return;
  }
  modal.innerHTML=`<div class="modal-title">Guardando lo de Mi UC</div>
    <p id="m-horario-estado" class="horario-importar-estado" role="status" aria-live="polite">Guardando ${esc(NOMBRES_PASOS_MIUC[clave].toLowerCase())}…</p>
    <textarea id="m-horario-texto" hidden></textarea>`;
  openModal();
  const sigue=()=>_miucFlujo===f&&pasoMiUC()===clave;
  try{
    if(clave==='semestre'){
      _canvasMiUC=t.canvas||null;
      const entrada=document.getElementById('m-horario-texto');if(entrada)entrada.value=t.carga;
      if(!await reconocerHorarioBuscacursos()&&sigue())seguirPasoMiUC('fallo');
    }else await revisarFilasAvance(t.filas,t.omitidos,sigue,t.registro);
  }catch(e){
    console.error('Mi UC, guardar '+clave,e);
    if(sigue())seguirPasoMiUC('fallo');
  }
}
function pintarPasoTomasMiUC(){
  const t=_miucTodo,modal=document.getElementById('modal-content');if(!t||!modal)return;
  const plan=planTomasUC(t.tomas||[]),guardadas=_miucFlujo.hecho.tomas==='guardado';
  const hay=plan.nuevas.length&&!plan.igual&&!guardadas;
  const filas=plan.nuevas.map(x=>`<li>${esc(textoFechaToma({...x,inicio:tomaInicio(x)}))}</li>`).join('');
  modal.innerHTML=`${encabezadoPasoMiUC('tomas')}<div class="modal-title">Tu toma de ramos</div>
    <p class="modal-desc">${guardadas?'Ya guardamos tus tomas.':plan.igual?'Son las mismas tomas que ya tenías anotadas. No hay nada que cambiar.':!plan.nuevas.length?'No quedan tomas por venir.':'La UC te asignó estos horarios para inscribir ramos. Si los guardas, te avisamos antes de cada uno.'}</p>
    ${filas?`<ul class="miuc-resumen">${filas}</ul>`:''}
    ${hay&&plan.quitadas.length?`<p class="settings-help">${plan.quitadas.length===1?'Reemplaza una toma que habías anotado y no calza':`Reemplazan ${plan.quitadas.length} tomas que habías anotado y no calzan`} con la UC.</p>`:''}
    <div class="modal-btns">
      ${botonesPasoMiUC('tomas',hay)}
      ${hay?'<button type="button" class="btn-confirm" data-accion="guardarPasoTomasMiUC">Guardar mis tomas</button>':'<button type="button" class="btn-confirm" data-accion="seguirPasoMiUC" data-args="[&quot;saltado&quot;]">Seguir</button>'}
    </div>`;
  openModal();
}
function guardarPasoTomasMiUC(){
  const t=_miucTodo;if(!t||pasoMiUC()!=='tomas')return;
  const n=guardarTomasUC(t.tomas,'todo');
  if(n)showToast(n===1?'Toma guardada':`${n} tomas guardadas`);
  seguirPasoMiUC(n?'guardado':'saltado');
}
function pintarFinMiUC(){
  const f=_miucFlujo,modal=document.getElementById('modal-content'),conCanvas=!!(_miucTodo&&_miucTodo.canvasSesion&&(S.ramos||[]).length),ingreso=!!(_miucTodo&&_miucTodo.ingresoCorregido);
  const fallo=!!f&&f.pasos.some(p=>f.hecho[p]==='fallo'),distintos=f&&f.distintos||0;
  _miucFlujo=null;_canvasMiUC=null;
  if(!fallo&&!distintos)_miucTodo=null;
  if(!f||!modal)return;
  const guardados=f.pasos.filter(p=>f.hecho[p]==='guardado').length;
  track('portal_uc_pasos',{pasos:f.pasos.length,guardados,...(f.solo?{todo:true}:{}),...(fallo?{fallo:true}:{})});
  // Con «Guardar todo» y nada más que decir, directo a la app.
  if(f.solo&&!fallo&&!distintos&&!ingreso&&!conCanvas){
    closeModal();showToast(guardados?'Guardamos lo de Mi UC':'Ya tenías todo al día');
    return;
  }
  const textos={guardado:'guardado',aldia:'ya estaba al día',fallo:'no pudimos guardarlo'},alDia=f.pasos.every(p=>f.hecho[p]==='guardado'||f.hecho[p]==='aldia');
  modal.innerHTML=`<div class="modal-title">${fallo?'Faltó una parte':guardados||alDia?'Listo':'No guardamos nada'}</div>
    <ul class="miuc-resumen">${f.pasos.map(p=>`<li><b>${esc(NOMBRES_PASOS_MIUC[p])}:</b> ${textos[f.hecho[p]]||'lo saltaste'}</li>`).join('')}</ul>
    <p class="modal-desc">${fallo?'Puede ser tu conexión. Lo demás quedó guardado; intenta de nuevo con lo que falta.':alDia?'Ya quedó todo en GradeHub.':'Lo que saltaste lo puedes traer cuando quieras desde Perfil › «Traer todo desde Mi UC».'}</p>
    ${distintos?`<p class="modal-desc">${distintos===1?'Un ramo tiene':`${distintos} ramos tienen`} otra sección u horario en la UC. Dejamos lo que ya tenías.</p>`:''}
    ${ingreso?`<p class="modal-desc">Según tu ficha entraste en ${S.generacion}, así que corregimos tu año de ingreso. Quedaste en ${S.careerSemestre}° semestre; puedes cambiarlo en Ajustes.</p>`:''}
    <div class="modal-btns">${fallo?'<button type="button" class="btn-cancel" data-accion="guardarTodoMiUC">Intentar de nuevo</button>':distintos?'<button type="button" class="btn-cancel" data-accion="revisarDistintosMiUC">Ver las diferencias</button>':conCanvas?'<button type="button" class="btn-cancel" data-accion="traerNotasTrasMiUC">Traer mis notas de Canvas</button>':''}<button type="button" class="btn-confirm" data-accion="closeModal">Listo</button></div>`;
  openModal();
}
// Canvas quedó conectado con el mismo inicio de sesión: directo a revisar notas.
function traerNotasTrasMiUC(){closeModal();openSettings('canvas',{volverA:'Perfil',accionCanvas:'notas'});}
// La persona cerró la hoja a mitad de camino: los pasos se sueltan.
function soltarPasosMiUC(){
  if(!_miucFlujo&&!_miucOnboarding)return;
  const hoja=document.getElementById('modal');
  if(hoja&&hoja.classList&&hoja.classList.contains('open'))return;
  if(_miucFlujo){_miucFlujo=null;_miucTodo=null;_canvasMiUC=null;}
  terminarOnboardingMiUC();
}
// El horario avisa al guardar (aplicarHorarioBuscacursos). Con los pasos de
// Mi UC sigue al paso siguiente; la FEN deja acá su propia continuación.
function seguirTrasHorarioMiUC(){
  if(pasoMiUC()==='semestre'){seguirPasoMiUC('guardado');return;}
  const f=_despuesHorarioMiUC;_despuesHorarioMiUC=null;
  if(typeof f==='function')f();
}
