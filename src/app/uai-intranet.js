// ─── TRAER TODO DESDE MI UAI (solo app) ─────────────────────────────────────
// Lucas, 2026-12-30: «un traer de Mi UAI», como Mi UC y la FEN. La persona
// entra una vez con su cuenta UAI (Microsoft) en una vista aparte y el
// teléfono lee, con esa sesión (plugin GradeHubUAI):
//   · Intranet › Mis Ramos Actuales e Histórico: ramos con sigla y sección,
//     sus notas parciales (la lupa de cada ramo) y el programa en PDF.
//   · El horario que la intranet muestra al costado, con hora, tipo y sala.
//   · Situación Académica: semestres pasados con nota final y créditos.
//   · Webcursos, después y si alcanza: fechas, avisos y notas que falten.
// Revisado con una cuenta UAI real el 2026-12-30. De la intranet no se usa el
// nombre ni el RUT. Los pasos y la revisión son los de Webcursos
// (moodle-notas.js), y nada se guarda sin que la persona lo confirme.
function pluginUAI(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return (typeof enAppNativa==='function'&&enAppNativa()&&cap?.Plugins?.GradeHubUAI)||null;
}
function uaiDisponible(){return !esCuentaProfesor()&&S.tenant==='uai'&&!!pluginUAI();}

// ─── Lectores (funciones puras) ─────────────────────────────────────────────
const textoUai=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
// «S-SEM. 2026/2» → 2026-2. Verano se guarda como TAV; otro régimen, null.
function periodoUai(texto){
  const t=textoUai(texto),verano=/verano/i.test(t)&&/\b(20\d{2})\b/.exec(t);
  if(verano)return etiquetaSemestre(Number(verano[1]),'v');
  const m=/\bS-SEM\.?\s*(20\d{2})\s*\/\s*([12])(?!\d)/i.exec(t);
  return m?etiquetaSemestre(Number(m[1]),m[2]):null;
}
const numeroUai=t=>/^\d{1,3}(?:[.,]\d+)?$/.test(textoUai(t))?Number(textoUai(t).replace(',','.')):null;
// «CORE: ESCRITURA ARGUMENTATIVA Sección 10» → «Escritura Argumentativa», y
// «EDUCACIÓN FÍSICA II» → «Deporte II», como en las mallas de la app.
function nombreUai(texto){
  const t=textoUai(texto).replace(/\s+Secci[oó]n\s+\d+$/i,'').replace(/^CORE\s*:/i,'').trim()
    .replace(/^EDUCACI[OÓ]N F[IÍ]SICA\b/i,'DEPORTE').replace(/\bSUSTENTABILIDAD\b/i,'SOSTENIBILIDAD').slice(0,NOMBRE_MAX);
  return t===t.toUpperCase()?nombreFen(t):t;
}
const siglaUai=t=>(/^[A-Z]{2,5}\d{2,4}[A-Z]?$/.exec(textoUai(t).toUpperCase())||[''])[0];
// El nombre con que la app conoce el ramo, si está en el catálogo UAI (que no
// tiene siglas): así toma su programa y sus ponderaciones. Solo si calza
// entero: «Inglés III» no es «Inglés II». «&» e «y» son lo mismo.
function nombreCatalogoUai(nombre,catalogo){
  const clave=n=>claveNombreHorario(String(n).replace(/\s(?:&|y)\s/gi,' ')),k=clave(nombre);
  const lista=catalogo||indiceBusquedaCatalogo('uai',S.carrera).todos;
  const nombres=[...new Set(lista.filter(x=>x&&x.nombre&&clave(x.nombre)===k).map(x=>x.nombre))];
  return k&&nombres.length===1?nombres[0]:nombre;
}
// El ramo de GradeHub que corresponde: por sigla y, si no la tiene, por nombre.
function ramoDeUai(sigla,nombre,ramos=S.ramos||[]){
  const exacto=sigla&&ramos.find(r=>normName(r.sigla||'')===normName(sigla));
  if(exacto)return exacto;
  const claves=new Set([nombre,nombreCatalogoUai(nombre)].map(n=>normName(n)));
  const mismos=ramos.filter(r=>(!r.sigla||!sigla)&&claves.has(normName(r.nombre)));
  return mismos.length===1?mismos[0]:null;
}
// Los ramos del semestre que la persona tiene abierto en GradeHub. Si todavía
// no archiva 2026-2, los de 2027-1 no se mezclan con esos.
function ramosAbiertosUai(ramos,label){
  const lista=(Array.isArray(ramos)?ramos:[]).filter(r=>r&&siglaUai(r.sigla)&&textoUai(r.nombre));
  if(!label)return {ramos:lista.filter(r=>r.actual),despues:null};
  const mios=lista.filter(r=>periodoUai(r.periodo)===label);
  const nuevos=lista.filter(r=>r.actual&&ordenSemestre(periodoUai(r.periodo))>ordenSemestre(label));
  return {ramos:mios,despues:nuevos.length?periodoUai(nuevos[0].periodo):null};
}
const DIA_UAI=['','L','M','W','J','V','S'];
const TIPO_UAI={'catedra':'Cátedra','ayudantia':'Ayudantía','laboratorio':'Laboratorio','taller':'Taller'};
function horarioUai(clases,sigla){
  const bloques=[];
  for(const c of Array.isArray(clases)?clases:[]){
    if(!c||siglaUai(c.sigla)!==sigla)continue;
    const dia=DIA_UAI[Number(c.dia)],h=/^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(textoUai(c.horario));
    if(!dia||!h)continue;
    const b={dias:[dia],inicio:hora2(h[1]),fin:hora2(h[2]),tipo:TIPO_UAI[normName(textoUai(c.tipo))]||'',
      sala:/no definid/i.test(textoUai(c.sala))?'':textoUai(c.sala).slice(0,40)};
    if(b.fin<=b.inicio)continue;
    const igual=bloques.find(x=>x.inicio===b.inicio&&x.fin===b.fin&&x.tipo===b.tipo&&x.sala===b.sala);
    if(!igual)bloques.push(b);
    else if(!igual.dias.includes(dia))igual.dias.push(dia);
  }
  return copiarHorario(bloques);
}
// Con la forma que lee la revisión de cualquier horario.
function leidosUai(ramos,clases){
  return ramos.map(r=>{
    const sigla=siglaUai(r.sigla),seccion=Number(textoUai(r.seccion));
    return {nombre:nombreCatalogoUai(nombreUai(r.nombre)),codigo:sigla,codigoVeces:2,exacto:true,
      seccion:Number.isInteger(seccion)&&seccion>0?seccion:null,horario:r.actual?horarioUai(clases,sigla):[]};
  });
}
// Situación Académica: una tabla por semestre con Número, Sigla, Asignatura,
// Nota, Créditos, Horas, Resultado, Categoría y Pond. Lo eximido, pendiente o
// aprobado sin nota (0,0) no va; Educación Física va fuera del promedio, como
// en la UAI (su ponderación es 0).
function leerSemestresUai(semestres){
  const filas=[],vistos=new Set(),creditosDe={};let omitidos=0;
  for(const s of Array.isArray(semestres)?semestres:[]){
    const periodo=periodoUai(s&&s.titulo);
    if(!periodo)continue;
    for(const f of Array.isArray(s.filas)?s.filas:[]){
      const c=(Array.isArray(f)?f:[]).map(textoUai),sigla=siglaUai(c[1]);
      if(!sigla||c[8]===undefined)continue;
      const nota=numeroUai(c[3]),creditos=numeroUai(c[4]);
      if(creditos>0&&creditos<=60)creditosDe[sigla+'|'+periodo]=creditos;
      if(/pendiente|inscrit/i.test(c[6]))continue;
      if(!/^(aprobad|reprobad)/i.test(c[6])||nota===null||nota<1||nota>7){omitidos++;continue;}
      const clave=sigla+'|'+periodo;
      if(vistos.has(clave))continue;
      vistos.add(clave);
      filas.push({sigla,nombre:nombreUai(c[2])||sigla,nota:Math.round(nota*10)/10,creditos:creditos>0&&creditos<=60?creditos:null,periodo,
        ...(/deporte/i.test(c[7])?{exclusionPromedio:'educacion_fisica'}:{})});
    }
  }
  return {filas,omitidos,creditos:creditosDe};
}
// Las notas parciales de la lupa: fecha, descripción, tipo y nota. Los profes
// anotan también resúmenes: la nota de presentación («NP», «NPE»), el promedio
// de un grupo («P» junto a P1 y P2, «PROMEDIO DE CONTROLES» junto a C1 y C2).
// No son evaluaciones: proponerlos contaría dos veces lo mismo.
const CODIGO_NOTA_UAI={P:'Prueba',C:'Control',L:'Laboratorio',T:'Tarea',S:'Solemne',Q:'Quiz',EX:'Examen'};
function tareasUai(notas,sigla=''){
  const filas=(Array.isArray(notas)?notas:[]).map(f=>(Array.isArray(f)?f:[]).map(textoUai)).filter(f=>f.length===4&&f[1]);
  const plano=f=>normName(f[1]);
  const numeradas=new Set(filas.map(f=>(/^([a-z]{1,3}|[a-z ]+?)\s*\d+$/.exec(plano(f))||[])[1]).filter(Boolean));
  const tiposNumerados=new Set(filas.filter(f=>/\d$/.test(f[1])).map(f=>normName(f[2])));
  const resumen=f=>{
    const n=plano(f);
    if(/^n(p|t)[a-z]*\d*$/.test(n)||/nota (de )?(presentacion|final)/.test(n)||n==='plab')return true;
    if(numeradas.has(n))return true;
    return /^promedio\b/.test(n)&&(filas.some(x=>x!==f&&plano(x).startsWith(n.replace(/^promedio( de)?\s+/,'').replace(/e?s$/,'')))||tiposNumerados.has(normName(f[2])));
  };
  const vistos=new Map(),out=[];
  for(const f of filas){
    const valor=numeroUai(f[3]);
    if(valor===null||valor<1||valor>7||resumen(f))continue;
    const cod=/^(P|C|L|T|S|Q|EX)\s*(\d{1,2})?$/i.exec(f[1]);
    const nombre=cod&&(cod[2]||/^ex$/i.test(cod[1]))?CODIGO_NOTA_UAI[cod[1].toUpperCase()]+(/^ex$/i.test(cod[1])&&(!cod[2]||cod[2]==='1')?'':' '+cod[2]):f[1].slice(0,200);
    const base=('u'+sigla+'_'+plano(f).replace(/[^a-z0-9]/g,'')).slice(0,36),veces=(vistos.get(base)||0)+1;
    vistos.set(base,veces);
    out.push({id:base+(veces>1?'_'+veces:''),name:nombre,assignment_group:{name:f[2]},grading_type:'letter_grade',
      submission:{grade:String(Math.round(valor*100)/100).replace('.',',')}});
  }
  return out;
}

// ─── Flujo ───────────────────────────────────────────────────────────────────
function htmlTraerTodoUAI(estadoTexto,reintentar=false){
  return `<h2 class="modal-title" id="modal-titulo">Traer todo desde Mi UAI</h2>
    <p class="modal-desc">Entras una vez con tu cuenta UAI. Traemos tus ramos con sección y horario, tus notas, tus semestres pasados y los programas. Revisas todo antes de guardar.</p>
    <p class="settings-help portal-uc-nota">Tu clave la escribes solo en la página de Microsoft: GradeHub no la ve ni la guarda. Si usas passkey y no funciona acá, elige otra forma de iniciar sesión, como la app de autenticación.</p>
    <p id="m-uai-estado" class="horario-importar-estado" role="status" aria-live="polite">${esc(estadoTexto)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button>${reintentar?'<button type="button" class="btn-confirm" onclick="traerTodoDeUAI()">Intentar de nuevo</button>':''}</div>`;
}
let _uaiAbierto=false;
async function traerDeUAI(){
  const plugin=pluginUAI();
  if(!plugin||_uaiAbierto)return null;
  _uaiAbierto=true;
  const cuenta=currentUser?.id,tenant=S.tenant;
  try{
    const r=await plugin.abrir({});
    if(currentUser?.id!==cuenta||S.tenant!==tenant||!r||r.cancelado||r.tipo!=='uai')return null;
    const lista=v=>Array.isArray(v)?v:[],w=r.webcursos||{};
    return {ramos:lista(r.ramos),clases:lista(r.clases),semestres:lista(r.semestres),
      webcursos:{cursos:lista(w.cursos),eventos:lista(w.eventos),avisos:lista(w.avisos)}};
  }catch(e){return null;}
  finally{_uaiAbierto=false;}
}
async function traerTodoDeUAI(){
  if(!uaiDisponible())return;
  _moodleTodo=null;
  const modal=document.getElementById('modal-content');
  modal.innerHTML=htmlTraerTodoUAI('Abriendo Mi UAI…');
  openModal();
  const estado=document.getElementById('m-uai-estado');
  const r=await traerDeUAI();
  if(document.getElementById('m-uai-estado')!==estado)return;
  if(!r){modal.innerHTML=htmlTraerTodoUAI('No trajimos nada. Puedes volver a intentarlo.',true);return;}
  prepararTodoUAI(r);
  pintarResumenUAI();
}
function prepararTodoUAI(r){
  const {ramos,despues}=ramosAbiertosUai(r.ramos,(S.ramos||[]).length?etiquetaPeriodoRamos():null);
  const pasados=leerSemestresUai(r.semestres);
  const intranet=ramos.map(x=>{
    const sigla=siglaUai(x.sigla),tareas=tareasUai(x.notas,sigla);
    return {id:-1,nombre:nombreUai(x.nombre),sigla,tareas,conNota:tareas.length,programas:[],conFechas:0,ramoId:'',base64:typeof x.base64==='string'?x.base64:''};
  });
  const deWebcursos=r.webcursos.cursos.map(c=>{
    const tareas=tareasCursoMoodle(c);
    // «4182-S-ECO123-3-2-2026»: el nombre corto trae la sigla.
    const sigla=(textoUai(c&&c.corto).toUpperCase().split('-').map(siglaUai).filter(Boolean))[0]||'';
    return {id:Number(c&&c.id)||0,nombre:textoUai(c&&c.nombre).slice(0,200),sigla,tareas,conNota:tareas.filter(t=>notaDesdeCanvas(t)).length,
      programas:Array.isArray(c&&c.programas)?c.programas:[],conFechas:0,ramoId:'',webcursos:true};
  });
  _moodleTodo={uai:true,ramos,clases:r.clases,filas:pasados.filas,omitidos:pasados.omitidos,creditos:pasados.creditos,despues,
    cursos:intranet.concat(deWebcursos),eventos:r.webcursos.eventos,avisos:r.webcursos.avisos,pasos:[]};
  track('uai_traido',{actuales:ramos.length,pasados:pasados.filas.length,con_notas:intranet.filter(c=>c.conNota).length,
    programas:intranet.filter(c=>c.base64).length,clases:r.clases.length,webcursos:deWebcursos.length});
}
function pintarResumenUAI(){
  const t=_moodleTodo;if(!t)return;
  const plural=(n,a,b)=>n+' '+(n===1?a:b);
  const intranet=t.cursos.filter(c=>!c.webcursos),notas=intranet.reduce((s,c)=>s+c.conNota,0),pdf=intranet.filter(c=>c.base64).length;
  const semestres=new Set(t.filas.map(f=>f.periodo)).size,hay=t.ramos.length||t.filas.length||t.cursos.length;
  const lineas=[
    `<li><b>Este semestre:</b> ${t.ramos.length?plural(t.ramos.length,'ramo','ramos'):'no encontramos ramos inscritos'}</li>`,
    notas?`<li><b>Notas parciales:</b> ${plural(notas,'nota publicada','notas publicadas')}</li>`:'',
    `<li><b>Semestres pasados:</b> ${t.filas.length?`${plural(t.filas.length,'ramo','ramos')} con nota en ${plural(semestres,'semestre','semestres')}`:'no encontramos ramos con nota'}</li>`,
    pdf?`<li><b>Programas:</b> ${plural(pdf,'programa en PDF','programas en PDF')}</li>`:''
  ].filter(Boolean);
  document.getElementById('modal-content').innerHTML=`<h2 class="modal-title" id="modal-titulo">${hay?'Esto encontramos en Mi UAI':'No encontramos ramos'}</h2>
    ${hay?`<ul class="miuc-resumen">${lineas.join('')}</ul>`:''}
    <p class="modal-desc">${hay?'Ahora los revisas por partes. <b>Todavía no guardamos nada.</b>':'Puedes intentarlo de nuevo.'}</p>
    ${t.despues?`<p class="settings-help">Tus ramos de ${esc(t.despues)} también están. Archiva el semestre que tienes abierto y vuelve a traerlos.</p>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button>
      ${hay?'<button type="button" class="btn-confirm" onclick="revisarTodoUAI()">Revisar y guardar</button>':'<button type="button" class="btn-confirm" onclick="traerTodoDeUAI()">Intentar de nuevo</button>'}</div>`;
  openModal();
}
function revisarTodoUAI(){
  const t=_moodleTodo;if(!t||!t.uai)return;
  // Los ramos primero: las notas, las fechas y los programas necesitan dónde ir.
  t.pasos=[pasoRamosUAI,pasoNotasUAI,pasoFechasUAI,pasoPasadosUAI,pasoProgramasUAI];
  if(!seguirTodoMoodle()){closeModal();showToast('Ya tenías todo lo de Mi UAI.');}
}
// Se busca en cada paso: los ramos pueden haberse agregado recién.
function emparejarUAI(){
  for(const c of _moodleTodo.cursos){
    const r=ramoDeUai(c.sigla,nombreUai(c.nombre))||(c.webcursos?ramoDeCursoMoodle(c,S.ramos||[]):null);
    c.ramoId=r?r.id:'';
  }
  // Un ramo con notas en la intranet no las repite desde Webcursos.
  const conIntranet=new Set(_moodleTodo.cursos.filter(c=>!c.webcursos&&c.conNota).map(c=>c.ramoId));
  for(const c of _moodleTodo.cursos)if(c.webcursos&&conIntranet.has(c.ramoId)){c.tareas=[];c.conNota=0;}
}
function pasoRamosUAI(){
  const t=_moodleTodo;
  if(!t.ramos.length)return false;
  // Sin ramos en curso, los de la intranet pueden ser de un semestre que aún
  // no parte (en diciembre ya muestra 2027-1): quedan anotados en el suyo.
  const p=periodoUai(t.ramos[0].periodo);
  if(!(S.ramos||[]).length&&/-[12]$/.test(p||'')&&ordenPeriodo(p)>ordenPeriodo(periodoActual()))S.periodoRamos=p;
  const antes=new Set((S.ramos||[]).map(r=>r.id));
  _despuesHorarioMiUC=()=>{if(_moodleTodo===t){creditosRamosUAI(t,antes);seguirTodoMoodle();}};
  abrirImportarHorarioBuscacursos();
  if(!document.getElementById('m-horario-estado')){_despuesHorarioMiUC=null;return false;}
  reconocerHorarioBuscacursos({leidos:leidosUai(t.ramos,t.clases),origen:'uai'});
  return true;
}
// Los créditos de Situación Académica, solo para los ramos recién agregados
// que el catálogo dejó sin créditos: los que ya estaban no se tocan.
function creditosRamosUAI(t,antes){
  let cambio=false;
  for(const x of t.ramos){
    const sigla=siglaUai(x.sigla),r=ramoDeUai(sigla,nombreUai(x.nombre)),c=t.creditos[sigla+'|'+periodoUai(x.periodo)];
    if(r&&!antes.has(r.id)&&r.creditos==null&&c){r.creditos=c;cambio=true;}
  }
  if(cambio)save();
}
function pasoNotasUAI(){emparejarUAI();return pasoNotasMoodle();}
function pasoFechasUAI(){emparejarUAI();return pasoFechasMoodle();}
function pasoPasadosUAI(){
  const t=_moodleTodo,caja=document.getElementById('modal-content');
  if(!t.filas.length)return false;
  const catalogo=indiceBusquedaCatalogo('uai',S.carrera).todos.filter(x=>x&&x.nombre);
  t.enPasados=true;
  openModal();
  revisarFilasAvance(t.filas.map(f=>({...f,nombre:nombreCatalogoUai(f.nombre,catalogo)})),t.omitidos,()=>_moodleTodo===t&&document.getElementById('modal-content')===caja)
    .catch(()=>{});
  return true;
}
function botonSaltarPasadosUAI(){
  return _moodleTodo&&_moodleTodo.enPasados&&_moodleTodo.pasos.length?'<button type="button" class="btn-cancel" onclick="seguirTrasPasadosUAI()">Saltar este paso</button>':'';
}
// Lo llama avance-curricular.js al guardar. Fuera de este flujo no hace nada.
function seguirTrasPasadosUAI(){
  const t=_moodleTodo;
  if(!t||!t.enPasados)return;
  t.enPasados=false;
  if(!seguirTodoMoodle())closeModal();
}
function pasoProgramasUAI(){emparejarUAI();return pasoProgramasMoodle();}
