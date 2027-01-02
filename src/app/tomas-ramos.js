// ─── TU PRÓXIMO SEMESTRE: TOMAS DE RAMOS Y MINI PLAN A (Lucas, 2026-12-17) ──
// Entre semestres (sin ramos en curso, entreSemestresDisponible) y en
// temporada de toma (tomasDisponible), Inicio muestra la fecha de la próxima toma («Tu toma: lunes 4 de enero, 10:00») y
// una miniatura del Plan A del armador. La persona anota sus tomas (primera,
// segunda… y agrega o quita las que quiera) y la app del celular avisa la
// noche anterior y 15 minutos antes, con notificaciones locales (como los
// avisos de pruebas, ios-avisos-pruebas.js). En computador la tarjeta va a la
// derecha de los pasos, en el espacio que quedaba vacío.
// Dato: campo nuevo S.tomasRamos = [{id,fecha:'AAAA-MM-DD',hora:'HH:MM'}]. Se
// sanea solo si existe (copiarTomasRamos) y viaja con el sync emparejado por
// id; la app 1.0 lo deja pasar sin tocarlo. El nombre sale de las
// etapas oficiales o del orden por fecha (nombresDeTomas): no se guarda.
// Sin listeners en el HTML (data-accion en main, onclick en ios): todo se
// conecta acá, igual en las dos ramas.
const TOMAS_MAX=6;
const TOMAS_ORDINALES=['Primera','Segunda','Tercera','Cuarta','Quinta','Sexta'];
const TOMAS_DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const TOMAS_MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
let tomasEditando=null; // id de la toma abierta, 'nueva' o null
let _tomasFirmaAvisos=null;

// Entre semestres siempre. Con ramos en curso (quien no ha archivado 2026-2
// cuando parte la toma del 4 de enero) o en TAV, la tarjeta también sale en
// temporada de toma: del 15 de diciembre a enero y en julio, o si hay una toma
// anotada en los próximos 45 días. Antes se escondía justo esos días (revisión
// de la toma 2027-1, 21-12): en TAV hasta el 1 de marzo.
// Sin ramos ni semestres archivados (cuenta nueva) no sale, salvo que ya haya
// guardado un plan: ahí está en la toma y el Plan A no aparecía en Inicio.
const TOMAS_ANTICIPO_DIAS=45;
// Con la inscripción oficial publicada, manda esa: en la UC cierra el 18 de enero.
function tomasTemporada(fecha=new Date()){
  const oficial=typeof tomaOficial==='function'?tomaOficial(fecha):undefined;
  if(oficial!==undefined)return !!oficial;
  const [,mes,dia]=fechaHorarioChile(fecha).split('-').map(Number);
  return (mes===12&&dia>=15)||mes===1||mes===7;
}
function tomasDisponible(estado=S,ahora=Date.now()){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return false;
  if(typeof modoCentro==='function'&&modoCentro())return false;
  if(typeof entreSemestresDisponible==='function'&&entreSemestresDisponible(estado,ahora))
    return !(typeof semestreEmpezadoSinRamos==='function'&&semestreEmpezadoSinRamos(estado,new Date(ahora)));
  const prox=proximaToma(estado,ahora);
  if(prox&&prox.inicio.getTime()-ahora<=TOMAS_ANTICIPO_DIAS*864e5)return true;
  if(typeof yaCargoProximoSemestre==='function'&&yaCargoProximoSemestre(estado,new Date(ahora)))return false;
  const enCurso=(estado.ramos||[]).length>0||(typeof enVerano==='function'&&enVerano(new Date(ahora)));
  return (enCurso||!!planParaTomas(estado))&&tomasTemporada(new Date(ahora));
}
function tomaInicio(t){
  const f=/^(\d{4})-(\d{2})-(\d{2})$/.exec(t&&t.fecha||''),h=/^(\d{2}):(\d{2})$/.exec(t&&t.hora||'');
  return f&&h?new Date(+f[1],+f[2]-1,+f[3],+h[1],+h[2]):null;
}
// A qué semestre apunta una toma: de octubre a mayo al primero, de junio a
// septiembre al segundo. Número que crece con el tiempo.
function temporadaDeToma(fecha){
  const m=fecha.getMonth(),y=fecha.getFullYear();
  return m>=9?(y+1)*2:m>=5?y*2+1:y*2;
}
// Cómo se llama cada toma. Si la universidad publica sus etapas y todas las
// fechas calzan con una distinta, va el nombre oficial: en la UC son dos tomas y
// tres reajustes, y salían como cinco tomas (Lucas, 2027-01-02). Si no, por orden.
function nombresDeTomas(lista,tenant=S.tenant){
  const etapas=(typeof PERIODOS_OFICIALES==='object'&&PERIODOS_OFICIALES[tenant]?.tomas||[]).flatMap(t=>t.etapas||[]);
  const oficiales=lista.map(t=>etapas.find(e=>e.desde<=t.fecha&&t.fecha<=e.hasta)?.nombre);
  return oficiales.every(Boolean)&&new Set(oficiales).size===lista.length?oficiales:lista.map((t,i)=>`${TOMAS_ORDINALES[i]||(i+1)+'.ª'} toma`);
}
// Ordenadas por fecha, con su nombre. Las de semestres anteriores no
// cuentan: en julio la primera salía como «Tercera toma», y con seis viejas
// (que no se ven ni se pueden borrar) ya no dejaba anotar otra. Función pura.
function tomasOrdenadas(estado=S,ahora=Date.now()){
  const desde=temporadaDeToma(new Date(ahora));
  const lista=(Array.isArray(estado.tomasRamos)?estado.tomasRamos:[])
    .map(t=>({...t,inicio:tomaInicio(t)})).filter(t=>t.inicio&&temporadaDeToma(t.inicio)>=desde)
    .sort((a,b)=>a.inicio-b.inicio);
  const nombres=nombresDeTomas(lista,estado.tenant);
  return lista.map((t,i)=>({...t,nombre:nombres[i]}));
}
// La próxima que no ha pasado (sigue «en curso» una hora después de partir).
function proximaToma(estado=S,ahora=Date.now()){
  return tomasOrdenadas(estado,ahora).find(t=>t.inicio.getTime()+36e5>ahora)||null;
}
function textoFechaToma(t){
  const d=t.inicio;
  return `${TOMAS_DIAS[d.getDay()]} ${d.getDate()} de ${TOMAS_MESES[d.getMonth()]}, ${t.hora}`;
}
function textoFechaTomaCorta(t){
  const d=t.inicio;
  return `${TOMAS_DIAS[d.getDay()].slice(0,3)} ${d.getDate()} ${TOMAS_MESES[d.getMonth()].slice(0,3)} · ${t.hora}`;
}
function textoFaltaToma(t,ahora=Date.now()){
  const ms=t.inicio.getTime()-ahora;
  if(ms<=0)return 'Es ahora';
  const hoy=new Date(ahora);hoy.setHours(0,0,0,0);
  const dia=new Date(t.inicio);dia.setHours(0,0,0,0);
  const dias=Math.round((dia-hoy)/864e5);
  if(dias===0)return ms<36e5?`En ${Math.max(1,Math.round(ms/6e4))} min`:'Hoy';
  if(dias===1)return 'Mañana';
  return `En ${dias} días`;
}
// El Plan A, o el primero guardado del próximo semestre.
// El período es el que arma el armador (proximoPeriodo: en enero, 2027-1),
// también con 2026-2 sin archivar o en TAV, donde periodoParaRamosNuevos daba
// 2026-2 o 2027-v y salía el Plan A de una toma anterior. Un plan de otro
// período no se muestra; uno sin período (antiguo) sí.
function planesProximoSemestre(estado=S){
  const lista=Array.isArray(estado.horariosGuardados)?estado.horariosGuardados.filter(Boolean):[];
  const periodo=typeof proximoPeriodo==='function'?proximoPeriodo():typeof periodoParaRamosNuevos==='function'?periodoParaRamosNuevos(estado):null;
  return periodo?lista.filter(g=>g.periodo===periodo||!g.periodo):lista;
}
function planParaTomas(estado=S){
  const del=planesProximoSemestre(estado);
  // En plena toma, el que ya se está inscribiendo: puede ser el Plan B.
  const n=g=>(g.inscritos||[]).length,enCurso=del.filter(n).sort((a,b)=>n(b)-n(a))[0];
  return enCurso||del.find(g=>g.nombre==='Plan A')||del[0]||null;
}
// Miniatura de la grilla: un cuadrito de color por bloque, sin texto.
function miniPlanHTML(g){
  const bloques=(g.bloques||[]).filter(b=>b&&b.dia&&b.modulo);
  if(!bloques.length)return '';
  const dias=['L','M','W','J','V'].concat(bloques.some(b=>b.dia==='S')?['S']:[]);
  const mods=bloques.map(b=>b.modulo),desde=Math.min(...mods),hasta=Math.max(...mods);
  const orden=g.ramos.map(r=>r.sigla);
  let celdas='';
  for(let m=desde;m<=hasta;m++)for(const d of dias){
    const b=bloques.find(x=>x.dia===d&&x.modulo===m);
    const i=b?Math.max(0,orden.indexOf(b.sigla)):-1;
    celdas+=b?`<span class="tomas-mini-b px-c${i%8}${b.fijo===false||b.noVoy?' ayu':''}"></span>`:'<span></span>';
  }
  return `<div class="tomas-mini" style="--tomas-cols:${dias.length}" aria-hidden="true">${celdas}</div>`;
}
// El error va bajo su campo. Sin role="alert": el toast ya lo anuncia.
function tomasErrorHTML(id){
  return `<p id="${id}" hidden style="margin:6px 0 0;font-size:0.8125rem;line-height:1.4;color:var(--red);"></p>`;
}
function tomasFormHTML(t){
  const min=fechaHorarioChile(new Date());
  return `<form class="tomas-form" novalidate data-tomas-form="${esc(t?t.id:'nueva')}">
    <div class="tomas-form-campos">
      <div><label>Día<input type="date" id="tomas-fecha" name="fecha" aria-describedby="tomas-fecha-error" required min="${min}" value="${esc(t?t.fecha:'')}"></label>${tomasErrorHTML('tomas-fecha-error')}</div>
      <div><label>Hora<input type="time" id="tomas-hora" name="hora" aria-describedby="tomas-hora-error" required step="300" value="${esc(t?t.hora:'09:00')}"></label>${tomasErrorHTML('tomas-hora-error')}</div>
    </div>
    <div class="tomas-form-botones">
      ${t?'<button type="button" class="tomas-quitar" data-tomas-quitar>Quitar</button>':'<button type="button" class="tomas-quitar" data-tomas-cancelar>Cancelar</button>'}
      <button type="submit" class="tomas-guardar">Guardar</button>
    </div></form>`;
}
function tomasCaja(){
  let caja=document.getElementById('home-tomas');
  const pasos=document.getElementById('home-pasos');
  const ancla=pasos&&typeof pasos.closest==='function'?pasos.closest('.gpa-card'):null;
  if(!caja&&ancla&&typeof ancla.insertAdjacentHTML==='function'){
    // Bajo la próxima evaluación, que va pegada al promedio.
    (document.getElementById('home-insights')||ancla).insertAdjacentHTML('afterend','<section id="home-tomas" class="home-tomas" aria-labelledby="tomas-titulo" hidden></section>');
    caja=document.getElementById('home-tomas');
  }
  return caja;
}
function pintarTomasInicio(ver=tomasDisponible()){
  const pantalla=document.getElementById('screen-home');
  // La columna derecha en computador es solo entre semestres (al lado de los
  // pasos). Con ramos en curso o en TAV, la grilla encogía y montaba las
  // tarjetas de abajo: ahí la tarjeta va en el flujo, bajo el promedio.
  const entre=!!ver&&typeof entreSemestresDisponible==='function'&&entreSemestresDisponible();
  if(pantalla&&pantalla.classList&&typeof pantalla.classList.toggle==='function')pantalla.classList.toggle('con-tomas',entre);
  if(typeof programarAvisosTomas==='function')programarAvisosTomas();
  const caja=ver?tomasCaja():document.getElementById('home-tomas');
  if(!caja)return false;
  if(!ver){caja.hidden=true;caja.innerHTML='';tomasEditando=null;return false;}
  const tomas=tomasOrdenadas(),prox=proximaToma(),ahora=Date.now();
  const futuras=tomas.filter(t=>t.inicio.getTime()+36e5>ahora);
  const app=typeof enAppNativa==='function'&&enAppNativa();
  const destacado=prox?`<p class="tomas-eyebrow">${/reajuste$/.test(prox.nombre)?'Tu reajuste':'Tu toma'}</p>
      <p class="tomas-fecha">${esc(textoFechaToma(prox))}</p>
      <p class="tomas-falta px-num">${esc(textoFaltaToma(prox,ahora))} · ${esc(prox.nombre)}</p>`
    :`<p class="tomas-fecha tomas-fecha-vacia">¿Cuándo es tu toma de ramos?</p>
      <p class="tomas-falta">${typeof textoTomaOficial==='function'?esc(textoTomaOficial()):''}Anota el día y la hora de cada toma y te avisamos en el celular.</p>`;
  const lista=futuras.map(t=>tomasEditando===t.id?`<li class="tomas-item editando">${tomasFormHTML(t)}</li>`
    :`<li class="tomas-item"><button type="button" class="tomas-fila" data-tomas-editar="${esc(t.id)}" aria-label="${esc(t.nombre)}, ${esc(textoFechaToma(t))}. Cambiar">
        <span class="tomas-nombre">${esc(t.nombre)}</span><span class="tomas-cuando px-num">${esc(textoFechaTomaCorta(t))}</span><span class="chevron-r" aria-hidden="true">›</span></button></li>`).join('');
  const agregar=tomasEditando==='nueva'?`<div class="tomas-item editando">${tomasFormHTML(null)}</div>`
    :(tomas.length<TOMAS_MAX?`<button type="button" class="tomas-agregar${prox?'':' principal'}" data-tomas-agregar>${prox?'+ Agregar otra toma':'Agregar mi toma'}</button>`:'');
  // La UC asigna las ventanas a cada uno: mejor traerlas que copiarlas a mano.
  const deUC=tomasUCDisponible()&&tomasEditando===null&&!futuras[2]
    ?`<button type="button" class="tomas-agregar" data-tomas-uc>${typeof portalUCDisponible==='function'&&portalUCDisponible()?'Traer mis tomas desde Mi UC':'Pegar mis tomas desde Mi UC'}</button>`:'';
  // El calendario suscrito (Ajustes › Calendario) trae las tomas solo: el feed
  // las lee de S.tomasRamos (calendar_feed.sql, 2026-12-20).
  const nota=futuras.length?`<p class="tomas-nota">${app?'Te avisamos la noche anterior y 15 minutos antes.':'Te avisamos en el celular si tienes la app GradeHub.'} Si suscribiste tu calendario, también sale ahí.</p>`:'';
  const g=planParaTomas();
  let plan='';
  if(g){
    const ins=new Set(Array.isArray(g.inscritos)?g.inscritos:[]),listos=g.ramos.filter(r=>ins.has(r.sigla)).length;
    plan=`<button type="button" class="tomas-plan" data-tomas-plan>
      ${miniPlanHTML(g)}
      <span class="tomas-plan-texto"><strong>${esc(g.nombre)}</strong><span class="px-num">${g.ramos.length} ramo${g.ramos.length===1?'':'s'}${listos?` · ${listos} de ${g.ramos.length} inscritos`:''}</span><span class="tomas-plan-ver">${g.ramos.some(r=>r.nrc)?'Ver horario y NRC':'Ver horario'}</span></span>
      <span class="chevron-r" aria-hidden="true">›</span></button>
      <button type="button" class="tomas-agregar" data-tomas-compartir>Compartir con mi grupo</button>`;
  // Con ramos sin archivar o en TAV no están los pasos ni la pestaña «Arma tu
  // horario»: sin esto no había cómo llegar al armador para la toma.
  }else if(!entre&&typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible())
    plan=`<button type="button" class="tomas-agregar" data-tomas-armar>Arma tu horario de ${esc(proximoPeriodo())}</button>`;
  caja.innerHTML=`<h2 class="tomas-titulo" id="tomas-titulo">Tu próximo semestre</h2>
    <div class="tomas-tarjeta">
      <div class="tomas-destacado" role="status">${destacado}</div>
      ${lista?`<ul class="tomas-lista" aria-label="Tus tomas de ramos">${lista}</ul>`:''}
      ${agregar}${deUC}${nota}
      ${plan}
    </div>`;
  caja.querySelectorAll('[data-tomas-editar]').forEach(b=>b.addEventListener('click',()=>{tomasEditando=b.dataset.tomasEditar;pintarTomasInicio();enfocarFormTomas();}));
  caja.querySelector('[data-tomas-agregar]')?.addEventListener('click',()=>{tomasEditando='nueva';pintarTomasInicio();enfocarFormTomas();});
  caja.querySelector('[data-tomas-uc]')?.addEventListener('click',()=>void traerTomasUC());
  caja.querySelector('[data-tomas-cancelar]')?.addEventListener('click',()=>{tomasEditando=null;pintarTomasInicio();enfocarTomas();});
  caja.querySelector('[data-tomas-quitar]')?.addEventListener('click',()=>{quitarToma(tomasEditando);enfocarTomas();});
  caja.querySelector('[data-tomas-form]')?.addEventListener('submit',ev=>{ev.preventDefault();const id=guardarToma(ev.target);if(id)enfocarTomas(id);});
  for(const id of ['tomas-fecha','tomas-hora'])document.getElementById(id)?.addEventListener('input',()=>limpiarErrorCampo(id,id+'-error'));
  caja.querySelector('[data-tomas-plan]')?.addEventListener('click',()=>{if(typeof track==='function')track('tomas_ver_plan',{});abrirPlanDeToma();});
  caja.querySelector('[data-tomas-armar]')?.addEventListener('click',()=>{if(typeof track==='function')track('tomas_armar',{});abrirPlanDeToma();});
  caja.querySelector('[data-tomas-compartir]')?.addEventListener('click',()=>compartirPlanGuardado(g,'inicio'));
  caja.hidden=false;
  return true;
}
// «Ver horario y NRC» y el aviso del celular. Entre semestres la pestaña
// Agenda es «Arma tu horario» y muestra el plan; con ramos sin archivar o en
// TAV es la Agenda de siempre, así que se abre el armador en ese plan.
function abrirPlanDeToma(){
  const g=planParaTomas();
  if(typeof armaHorarioActivo==='function'&&armaHorarioActivo()){
    if(g&&typeof armaHorarioSel!=='undefined')armaHorarioSel=g.id;
    showTab('agenda');
    // En computador la pestaña es el armador: queda en el plan, no en la última búsqueda.
    if(g&&typeof proximoEsAncho==='function'&&proximoEsAncho()&&proximoGuardadoVisto()?.id!==g.id)proximoAbrirGuardado(g.id);
    return;
  }
  if(g&&typeof armaHorarioCambiar==='function'){armaHorarioCambiar(g.id);return;}
  if(typeof abrirProximoSemestre==='function'&&typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible()){abrirProximoSemestre();return;}
  showTab('agenda');
}
function enfocarFormTomas(){
  const f=document.querySelector('#home-tomas [data-tomas-form] input[name=fecha]');
  if(f&&typeof f.focus==='function')f.focus();
}
// Guardar, cancelar y quitar rehacen la tarjeta y el botón tocado desaparece:
// el foco pasa a la fila de esa toma, a «Agregar» o a la primera fila. Se llama
// solo desde esos botones; los demás repintados no mueven el foco.
function enfocarTomas(id){
  const caja=document.getElementById('home-tomas');if(!caja)return;
  const filas=[...caja.querySelectorAll('[data-tomas-editar]')];
  (filas.find(b=>b.dataset.tomasEditar===id)||caja.querySelector('[data-tomas-agregar]')||filas[0])?.focus();
}
function nuevoIdToma(){
  return 't'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
}
// Devuelve el id de la toma guardada, o nada si falta un dato.
function guardarToma(form){
  const fecha=form.fecha&&form.fecha.value,hora=form.hora&&form.hora.value;
  const t={fecha,hora:typeof hora==='string'?hora.slice(0,5):''};
  // Avisos propios en español (sin la burbuja del navegador): el form lleva novalidate.
  const avisa=(campo,msg)=>{if(campo&&campo.id&&typeof mostrarErrorCampo==='function')mostrarErrorCampo(campo.id,campo.id+'-error',msg);if(campo&&typeof campo.focus==='function')campo.focus();showToast(msg,true);};
  if(typeof fecha!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(fecha)){avisa(form.fecha,'Elige el día de tu toma');return;}
  if(fecha<fechaHorarioChile(new Date())){avisa(form.fecha,'Elige un día desde hoy');return;}
  if(!t.hora){avisa(form.hora,'Elige la hora de tu toma');return;}
  if(!tomaInicio(t)){showToast('Elige el día y la hora');return;}
  const id=form.dataset.tomasForm,guardada=id==='nueva'?nuevoIdToma():id,lista=Array.isArray(S.tomasRamos)?S.tomasRamos:[];
  if(id==='nueva'){
    // Al anotar una nueva se sueltan las de semestres anteriores: el calendario
    // suscrito y el tope de seis cuentan la lista guardada.
    const vigentes=new Set(tomasOrdenadas().map(x=>x.id)),quedan=lista.filter(x=>vigentes.has(x.id));
    if(quedan.length>=TOMAS_MAX)return;
    S.tomasRamos=[...quedan,{id:guardada,...t}];
  }else S.tomasRamos=lista.map(x=>x.id===id?{...x,...t}:x);
  tomasEditando=null;
  save();
  if(typeof track==='function')track('toma_guardada',{nueva:id==='nueva',total:S.tomasRamos.length});
  pintarTomasInicio();
  void pedirPermisoAvisosTomas();
  return guardada;
}
function quitarToma(id){
  S.tomasRamos=(Array.isArray(S.tomasRamos)?S.tomasRamos:[]).filter(x=>x.id!==id);
  tomasEditando=null;
  save();
  if(typeof track==='function')track('toma_quitada',{total:S.tomasRamos.length});
  pintarTomasInicio();
  showToast('Toma quitada');
}

// ─── LAS TOMAS QUE ASIGNA LA UC (Lucas, 2026-12-23) ───
// La UC le da a cada estudiante sus ventanas de inscripción en «Fechas de
// Inscripción de Cursos» (portal.uc.cl): Desde, Hasta, Hora Inicial y Hora
// Final. En la app llegan con Mi UC (portal-uc.js); en la web, o si no se puede, se
// pega la página. Del texto solo se usan esas fechas y horas: la página
// también trae nombre y RUT, que no se leen ni se guardan.
const TOMAS_UC_URL='https://portal.uc.cl/web/comunidad-uc/inscripcion-de-cursos';
const TOMAS_UC_MESES={ENE:1,FEB:2,MAR:3,ABR:4,MAY:5,JUN:6,JUL:7,AGO:8,SEP:9,OCT:10,NOV:11,DIC:12};
// Función pura: [{fecha,hora}] en orden, sin repetir.
function leerTomasUC(texto){
  const pad=n=>String(n).padStart(2,'0'),vistas=new Map();
  for(const m of String(texto||'').slice(0,200000).matchAll(/\b(\d{1,2})-([A-Z]{3})-(\d{4})\s+\d{1,2}-[A-Z]{3}-\d{4}\s+(\d{1,2}):(\d{2})\s+\d{1,2}:\d{2}\b/gi)){
    const mes=TOMAS_UC_MESES[m[2].toUpperCase()];
    if(!mes||+m[4]>23||+m[5]>59)continue;
    const t={fecha:`${m[3]}-${pad(mes)}-${pad(m[1])}`,hora:`${pad(m[4])}:${m[5]}`},d=tomaInicio(t);
    if(d&&d.getMonth()===mes-1&&d.getDate()===+m[1])vistas.set(t.fecha+t.hora,t);
  }
  return [...vistas.values()].sort((a,b)=>tomaInicio(a)-tomaInicio(b));
}
// Cómo quedan las tomas con lo que dice la UC. Manda la UC para lo que viene;
// lo que ya pasó no se toca. Una toma del mismo día conserva su id (y con él
// su aviso). `quitadas` son las anotadas a mano que la UC no tiene. Función pura.
function planTomasUC(leidas,estado=S,ahora=Date.now()){
  const pendiente=t=>t.inicio.getTime()+36e5>ahora;
  const actuales=tomasOrdenadas(estado,ahora),pasadas=actuales.filter(t=>!pendiente(t)),vienen=actuales.filter(pendiente);
  const nuevas=(leidas||[]).filter(t=>{const inicio=tomaInicio(t);return inicio&&pendiente({inicio});}).slice(0,TOMAS_MAX);
  if(!nuevas.length)return {tomas:null,nuevas:[],quitadas:[],igual:false};
  const libres=[...vienen];
  const quedan=nuevas.map(t=>{
    let i=libres.findIndex(v=>v.fecha===t.fecha&&v.hora===t.hora);
    if(i<0)i=libres.findIndex(v=>v.fecha===t.fecha);
    const antes=i<0?null:libres.splice(i,1)[0];
    return {id:antes?antes.id:nuevoIdToma(),fecha:t.fecha,hora:t.hora};
  });
  const quitadas=vienen.filter(v=>!nuevas.some(t=>t.fecha===v.fecha&&t.hora===v.hora));
  const igual=!quitadas.length&&vienen.length===nuevas.length;
  const espacio=TOMAS_MAX-quedan.length;
  return {tomas:[...(espacio?pasadas.slice(-espacio):[]).map(({id,fecha,hora})=>({id,fecha,hora})),...quedan],nuevas:quedan,quitadas,igual};
}
// «2 tomas y 3 reajustes; la primera es el martes 5 de enero, 14:40», y qué reemplaza.
function textoPlanTomasUC(plan){
  if(!plan||!plan.nuevas.length)return '';
  const n=plan.nuevas.length,primera=textoFechaToma({...plan.nuevas[0],inicio:tomaInicio(plan.nuevas[0])});
  const re=nombresDeTomas(plan.nuevas).filter(x=>/reajuste$/.test(x)).length,to=n-re;
  const cuantas=[to?`${to} toma${to===1?'':'s'}`:'',re?`${re} reajuste${re===1?'':'s'}`:''].filter(Boolean).join(' y ');
  const base=n===1?`${cuantas}: ${primera}`:`${cuantas}; ${to?'la primera':'el primero'} es el ${primera}`;
  const q=plan.quitadas.length;
  return base+(plan.igual?'. Son las mismas que ya tenías anotadas.':q?`. ${q===1?'Reemplaza una que habías anotado y no calza':`Reemplazan ${q} que habías anotado y no calzan`} con la UC.`:'.');
}
function guardarTomasUC(leidas,origen){
  if(S.tenant!=='uc')return 0;
  const plan=planTomasUC(leidas);
  if(!plan.tomas)return 0;
  if(!plan.igual){S.tomasRamos=plan.tomas;save();}
  tomasEditando=null;
  if(typeof track==='function')track('tomas_uc_guardadas',{origen,total:plan.nuevas.length});
  pintarTomasInicio();
  void pedirPermisoAvisosTomas();
  return plan.nuevas.length;
}
function tomasUCDisponible(){return S.tenant==='uc';}
// En la app, con Mi UC; si no se puede o se cancela, queda pegar la página.
async function traerTomasUC(){
  if(typeof portalUCDisponible!=='function'||!portalUCDisponible()){abrirPegarTomasUC();return;}
  const r=await traerDePortalUC('tomas');
  const leidas=r&&r.tipo==='texto'?leerTomasUC(r.texto):[];
  if(!leidas.length){abrirPegarTomasUC(r?'La UC todavía no muestra tus horarios de toma. Si ya los ves en su página, pégalos acá.':'No trajimos tus tomas. También puedes pegarlas.');return;}
  abrirPegarTomasUC('',leidas);
}
function abrirPegarTomasUC(aviso='',traidas=null){
  const caja=document.getElementById('modal-content');if(!caja)return;
  const pegar=!traidas;
  caja.innerHTML=`<div class="modal-title">${pegar?'Pega tus horarios de toma':'Tus horarios de toma'}</div>
    ${pegar?`<p class="modal-desc tomas-uc-intro">Abre <a href="${TOMAS_UC_URL}" target="_blank" rel="noopener noreferrer">Inscripción de cursos en Mi UC</a>, selecciona toda la página, cópiala y pégala acá. Solo usamos las fechas y horas de tus tomas.</p>
    <label class="sr-only" for="m-tomas-uc">Texto copiado de Mi UC</label>
    <textarea id="m-tomas-uc" class="tomas-uc-texto" rows="4" placeholder="05-ENE-2027  05-ENE-2027  09:00  10:00" autocomplete="off" spellcheck="false"></textarea>`:''}
    <p class="tomas-uc-estado" role="status" aria-live="polite">${esc(aviso)}</p>
    <ul class="tomas-lista tomas-uc-lista" aria-label="Tomas que encontramos" hidden></ul>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-tomas-uc-cerrar>Cerrar</button><button type="button" class="btn-confirm" data-tomas-uc-guardar disabled>Guardar</button></div>`;
  const campo=caja.querySelector('#m-tomas-uc'),estado=caja.querySelector('.tomas-uc-estado'),lista=caja.querySelector('.tomas-uc-lista');
  const guardar=caja.querySelector('[data-tomas-uc-guardar]');
  let leidas=traidas||[];
  const revisar=()=>{
    if(campo)leidas=leerTomasUC(campo.value);
    const plan=planTomasUC(leidas);
    guardar.disabled=!plan.nuevas.length;
    lista.hidden=!plan.nuevas.length;
    const nombres=nombresDeTomas(plan.nuevas);
    lista.innerHTML=plan.nuevas.map((t,i)=>`<li class="tomas-item tomas-uc-fila"><span class="tomas-nombre">${esc(nombres[i])}</span><span class="tomas-cuando px-num">${esc(textoFechaTomaCorta({...t,inicio:tomaInicio(t)}))}</span></li>`).join('');
    estado.textContent=plan.nuevas.length?`Encontramos ${textoPlanTomasUC(plan)}`
      :campo&&!campo.value.trim()?aviso
      :leidas.length?'Esas tomas ya pasaron. En la página de la UC elige el semestre que viene y toca «Consultar».'
      :'No encontramos fechas de toma en ese texto. Copia la página completa, con el cuadro «Se debe inscribir durante las siguientes horas».';
  };
  if(campo)campo.addEventListener('input',revisar);
  caja.querySelector('[data-tomas-uc-cerrar]').addEventListener('click',()=>closeModal());
  guardar.addEventListener('click',()=>{
    const n=guardarTomasUC(leidas,pegar?'pegado':'miuc');
    closeModal();
    if(n)showToast(n===1?'Toma guardada':`${n} tomas guardadas`);
  });
  if(traidas)revisar();
  openModal();
}

// ─── Avisos en el celular (solo app) ───
function idAvisoToma(id,fase){
  let h=5381;for(const c of String(id))h=((h*33)^c.charCodeAt(0))>>>0;
  return 900000000+(h%10000000)*2+fase;
}
// La noche anterior a las 20:00 y 15 minutos antes. Función pura.
function avisosDeTomas(estado=S,ahora=Date.now()){
  const plan=planParaTomas(estado),listos=new Set(plan?.inscritos||[]),faltan=plan?plan.ramos.filter(r=>!listos.has(r.sigla)):[];
  const nombres=faltan.length<=3?proximoLista(faltan.map(r=>r.nombre||r.sigla)):`${faltan.length} ramos`;
  const sinNrc=typeof ofertaSinNrc==='function'&&ofertaSinNrc();
  const nrc=!plan?'':plan.ramos.length&&!faltan.length?` Ya tienes inscrito todo tu ${plan.nombre}.`:listos.size?` Te ${faltan.length===1?'falta':'faltan'} ${nombres}.`
    :sinNrc?'':!plan.manual||plan.ramos.some(r=>r.nrc)?` Ten a mano los NRC de tu ${plan.nombre}.`:'';
  return tomasOrdenadas(estado).flatMap(t=>{
    const noche=new Date(t.inicio);noche.setDate(noche.getDate()-1);noche.setHours(20,0,0,0);
    const nombre=t.nombre.toLowerCase();
    return [
      {id:idAvisoToma(t.id,0),at:noche,titulo:`Mañana es tu ${nombre}`,cuerpo:`A las ${t.hora}.${nrc}`},
      {id:idAvisoToma(t.id,1),at:new Date(t.inicio.getTime()-15*6e4),titulo:`Tu ${nombre} parte a las ${t.hora}`,cuerpo:plan?`Toca para ver tu horario${sinNrc?'':' y copiar los NRC'}.`:'Toca para abrir GradeHub.'},
    ];
  }).filter(a=>a.at.getTime()>ahora);
}
function pluginAvisosTomas(){
  if(esCuentaProfesor()||typeof pluginNotificaciones!=='function')return null;
  return pluginNotificaciones();
}
async function pedirPermisoAvisosTomas(){
  const ln=pluginAvisosTomas();if(!ln)return;
  try{
    const p=await ln.checkPermissions();
    if(!p||p.display!=='granted'){
      const r=await ln.requestPermissions();
      if(!r||r.display!=='granted'){showToast('Para que te avisemos antes de tu toma, activa las notificaciones de GradeHub en Ajustes');return;}
    }
    _tomasFirmaAvisos=null;
    await programarAvisosTomas();
  }catch(e){}
}
async function programarAvisosTomas(ahora=Date.now()){
  const ln=pluginAvisosTomas();if(!ln)return 0;
  const pais=t=>globalThis.GH_TEXTO_PAIS?.(t)??t;
  const lista=(S.onboardingDone?avisosDeTomas(S,ahora):[]).map(a=>({...a,titulo:pais(a.titulo),cuerpo:pais(a.cuerpo)}));
  const firma=JSON.stringify(lista.map(a=>[a.id,a.at.getTime(),a.cuerpo]));
  if(firma===_tomasFirmaAvisos)return lista.length;
  _tomasFirmaAvisos=firma;
  try{
    const pendientes=await ln.getPending();
    const nuestras=((pendientes&&pendientes.notifications)||[]).filter(n=>n&&n.extra&&n.extra.gradehub==='toma');
    if(nuestras.length)await ln.cancel({notifications:nuestras.map(n=>({id:n.id}))});
    if(!lista.length)return 0;
    const permiso=await ln.checkPermissions();
    if(!permiso||permiso.display!=='granted'){_tomasFirmaAvisos=null;return 0;}
    const exacta=typeof alarmaExactaPermitida==='function'?await alarmaExactaPermitida(ln):true;
    await ln.schedule({notifications:lista.map(a=>({id:a.id,title:a.titulo,body:a.cuerpo,
      schedule:{at:a.at,allowWhileIdle:true},isExactNotification:exacta,extra:{gradehub:'toma',url:'cl.gradehub.app://agenda'}}))});
    return lista.length;
  }catch(e){_tomasFirmaAvisos=null;return 0;}
}
