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

let _portalUCAbierto=false;
// Devuelve lo traído o null si se canceló, falló o cambió la cuenta mientras
// tanto. Una sola ventana a la vez.
async function traerDePortalUC(destino){
  const plugin=pluginPortalUC();
  if(!plugin||_portalUCAbierto)return null;
  _portalUCAbierto=true;
  const cuenta=currentUser?.id,tenant=S.tenant,estado=S;
  try{
    // El botón de la pantalla nativa usa el color principal del tema de la persona.
    const tono=(()=>{try{const b=document.createElement('button');b.className='btn-primary';b.hidden=true;document.body.appendChild(b);const e=getComputedStyle(b),t={color:e.backgroundColor,colorTexto:e.color};b.remove();return t;}catch(e){return {};}})();
    const r=await plugin.abrir({destino,...tono});
    if(currentUser?.id!==cuenta||S.tenant!==tenant||S!==estado)return null;
    if(!r||r.cancelado)return null;
    if(r.tipo==='texto'&&typeof r.texto==='string'&&r.texto.trim())return {tipo:'texto',texto:r.texto};
    if(r.tipo==='pdf'&&typeof r.base64==='string'&&r.base64)return {tipo:'pdf',archivo:blobDeBase64Pdf(r.base64)};
    if(r.tipo==='todo'){
      const txt=v=>typeof v==='string'&&v.trim()?v:'';
      const todo={tipo:'todo',carga:txt(r.carga),ficha:txt(r.ficha),seguimiento:txt(r.seguimiento),canvas:cursosCanvasDeCarga(r.canvas),tomas:typeof leerTomasUC==='function'?leerTomasUC(txt(r.tomas)):[],pasos:typeof r.pasos==='string'?r.pasos.replace(/;[^\s>]*/g,'').replace(/[^\w:>./ -]/g,'').slice(0,600):''};
      return todo.carga||todo.ficha||todo.seguimiento||todo.tomas.length?todo:null;
    }
    return null;
  }catch(e){return null;}
  finally{_portalUCAbierto=false;}
}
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
// Cuántos enlaces traídos de Mi UC faltan por guardar entre los ramos que ya
// están en el semestre: con todos al día no hay nada más que marcar, y el
// enlace se perdía.
function canvasMiUCPendientes(){
  if(!_canvasMiUC||S.tenant!=='uc')return 0;
  return (S.ramos||[]).filter(r=>{const s=siglaRamoCanvas(r);return s&&_canvasMiUC[s]&&urlCanvasDeRamo(r)!=='https://cursos.canvas.uc.cl/courses/'+_canvasMiUC[s];}).length;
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
// El enlace al curso de Canvas de un ramo del semestre, o ''.
function urlCanvasDeRamo(r){
  const c=S.tenant==='uc'?S.canvasCursosUC:null;
  if(!c||!r||!(S.ramos||[]).includes(r)||typeof periodoDeRamosActuales!=='function'||c.periodo!==periodoDeRamosActuales())return '';
  const curso=c.cursos[siglaRamoCanvas(r)||''];
  return curso&&CURSO_CANVAS_UC_RE.test(curso)?'https://cursos.canvas.uc.cl/courses/'+curso:'';
}
function htmlTraerTodoMiUC(estadoTexto,reintentar=false){
  return `<div class="modal-title">Traer todo desde Mi UC</div>
    <p class="modal-desc">Entras con tu cuenta UC una sola vez. Traemos tus ramos de este semestre con su sección y horario, y tus semestres pasados con sus notas. Revisas todo antes de guardar.</p>
    <p class="settings-help portal-uc-nota">Tu clave va solo a la UC, desde tu teléfono: no llega a GradeHub ni se guarda.</p>
    <p id="m-miuc-estado" class="horario-importar-estado" role="status" aria-live="polite">${esc(estadoTexto)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>${reintentar?'<button type="button" class="btn-confirm" data-accion="traerTodoDePortalUC">Intentar de nuevo</button>':''}</div>`;
}
async function traerTodoDePortalUC(){
  if(!portalUCDisponible())return;
  _miucTodo=null;_despuesHorarioMiUC=null;_canvasMiUC=null;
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
  // La primera lectura que traiga ramos: una ficha reconocida pero sin filas
  // no tapa a las otras (build 27: «ficha:si > seguimiento:si» y cero ramos).
  const lecturas=[r.ficha&&leerFichaPegada(r.ficha),r.seguimiento&&leerAvanceCurricular(r.seguimiento),r.ficha&&leerAvanceCurricular(r.ficha)].filter(Boolean);
  const lectura=lecturas.find(l=>l.filas&&l.filas.length)||lecturas[0]||{filas:[],omitidos:0};
  const filas=lectura.filas||[],omitidos=lectura.omitidos||0;
  const actuales=r.carga?new Set(extraerCodigosHorarioBuscacursos(r.carga.replace(/\//g,'-')).filter(c=>c.seccion!=null).map(c=>c.sigla)).size:0;
  const semestres=new Set(filas.map(f=>f.periodo)).size;
  // `pasos` no trae datos de la persona: solo por qué estados pasó la app.
  // Y la forma del texto (cuántas siglas y columnas), nunca su contenido.
  const forma=t=>t?`${(t.match(/^[ \t]*[A-Z]{2,5}\d{2,4}[A-Z]{0,2}\b/gm)||[]).length}s/${(t.match(/\t/g)||[]).length}t/${t.length}c`:'-';
  const pasos=((typeof r.pasos==='string'?r.pasos.slice(0,600):'')+((r.ficha||r.seguimiento)&&!filas.length?` | ficha ${forma(r.ficha)} seg ${forma(r.seguimiento)}`:'')).trim();
  track('portal_uc_traido',{destino:'todo',actuales,pasados:filas.length,tomas:(r.tomas||[]).length,ficha:!!r.ficha,seguimiento:!!r.seguimiento,pasos});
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
  _miucTodo={carga:actuales?r.carga:'',filas,omitidos,registro,canvas:actuales?r.canvas:null,tomas:planTomas.nuevas.length?r.tomas:[]};
  const lineas=[
    actuales?`<li><b>Este semestre:</b> ${actuales} ${actuales===1?'ramo':'ramos'} con sección y horario</li>`:'<li><b>Este semestre:</b> no encontramos ramos inscritos</li>',
    filas.length?`<li><b>Semestres pasados:</b> ${filas.length} ${filas.length===1?'ramo':'ramos'} con nota en ${semestres} ${semestres===1?'semestre':'semestres'}</li>`:`<li><b>Semestres pasados:</b> ${registro?'ninguno con nota. Sí trajimos lo que la UC da por aprobado o tu PPA oficial.':'no los trajimos. '+esc(porque)}</li>`,
    ...(planTomas.nuevas.length?[`<li><b>Tu toma de ramos:</b> ${esc(textoPlanTomasUC(planTomas))}</li>`]:[])
  ];
  const detalle=!filas.length&&!registro&&pasos?`<p class="settings-help miuc-detalle">Detalle para soporte: ${esc(pasos)}</p>`:'';
  const hay=actuales||filas.length||registro||planTomas.nuevas.length;
  modal.innerHTML=`<div class="modal-title">${hay?'Esto encontramos en Mi UC':'No encontramos ramos'}</div>
    <ul class="miuc-resumen">${lineas.join('')}</ul>
    <p class="modal-desc">${hay?(!actuales?'Ahora lo revisas.':filas.length||registro?'Ahora los revisas: primero este semestre y después tus semestres pasados.':'Ahora revisas este semestre. Los semestres pasados los puedes traer después desde «Semestres anteriores».')+' <b>Todavía no guardamos nada.</b>':'Puede que tu Carga Académica esté vacía o que la UC no haya cargado la ficha. Puedes intentarlo de nuevo.'}</p>
    ${detalle}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>
      ${hay?'<button type="button" class="btn-confirm" data-accion="revisarTodoMiUC">Revisar y guardar</button>':'<button type="button" class="btn-confirm" data-accion="traerTodoDePortalUC">Intentar de nuevo</button>'}
    </div>`;
}
function revisarTodoMiUC(){
  const t=_miucTodo;if(!t)return;
  // Ya las vio en el resumen: se guardan con «Revisar y guardar».
  const tomas=t.tomas&&t.tomas.length?guardarTomasUC(t.tomas,'todo'):0;
  t.tomas=[];
  if(!t.carga&&!t.filas.length&&!t.registro){_miucTodo=null;closeModal();if(tomas)showToast(tomas===1?'Toma guardada':`${tomas} tomas guardadas`);return;}
  const pasados=()=>{
    _despuesHorarioMiUC=null;_miucTodo=null;
    if(t.filas.length||t.registro)revisarFilasAvance(t.filas,t.omitidos,()=>!!document.getElementById('modal-content'),t.registro);
  };
  if(!t.carga){pasados();return;}
  _despuesHorarioMiUC=t.filas.length||t.registro?pasados:null;
  abrirImportarHorarioBuscacursos();
  _canvasMiUC=t.canvas||null;
  const entrada=document.getElementById('m-horario-texto');
  if(!entrada){pasados();return;}
  entrada.value=t.carga;
  reconocerHorarioBuscacursos();
}
// Tras guardar (u omitir) el semestre, sigue con los semestres pasados.
function seguirTrasHorarioMiUC(){
  const f=_despuesHorarioMiUC;_despuesHorarioMiUC=null;
  if(typeof f==='function')f();
}
