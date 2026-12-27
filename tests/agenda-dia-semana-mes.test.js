require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
// Agenda Evaluaciones | Horario (antes Día | Semana | Mes): vistas, día en orden, evaluaciones
// sobre el horario y grilla del mes. Solo datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const elementos=new Map();
function nodo(id){return {id,hidden:false,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},dataset:{},
  innerHTML:'',textContent:'',value:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},appendChild(){},addEventListener(){},
  querySelector(){return null},querySelectorAll(){return []},closest(){return null},contains(){return false}};}
const get=id=>{if(!elementos.has(id))elementos.set(id,nodo(id));return elementos.get(id);};
const almacen=new Map();
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}}),scrollBy(){}},
  document:{getElementById:get,createElement:()=>nodo(''),addEventListener(){},documentElement:nodo('html'),querySelector:()=>null,querySelectorAll:()=>[],body:nodo('body')},
  localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
  navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

// «Hoy» = miércoles 18 de noviembre de 2026, 9:47 en Chile.
const AHORA="new Date('2026-11-18T12:47:00Z')";
const estado={tenant:'uc',ramos:[
  {id:'calc',nombre:'Cálculo <II>',color:'#3b82f6',gates:[],horario:[
    {id:'b1',dias:['L','W','V'],inicio:'08:20',fin:'09:30',tipo:'Cátedra',sala:'B12'}],
   categorias:[
    {id:'c4',nombre:'Control 4',peso:20,directNota:true,fecha:'2026-11-18',hora:'10:00',notas:[]},
    {id:'ex',nombre:'Examen',peso:50,directNota:true,fecha:'2026-12-02',hora:'09:00',notas:[]},
    {id:'i1',nombre:'Interrogación 1',peso:30,directNota:true,fecha:'2026-09-10',notas:[{id:'n1',nombre:'Interrogación 1',valor:5,peso:1}]}]},
  {id:'prog',nombre:'Programación',color:'#a3e635',gates:[],horario:[
    {id:'b2',dias:['W'],inicio:'16:10',fin:'17:20',tipo:'Laboratorio',sala:'Lab 3'},
    {id:'b3',dias:['W'],inicio:'14:50',fin:'16:00',tipo:'Ayudantía',noVoy:true}],
   categorias:[
    {id:'t3',nombre:'Tarea 3',peso:40,directNota:true,fecha:'2026-11-18',notas:[]},
    {id:'t4',nombre:'Tarea 4',peso:30,directNota:true,fecha:'2026-11-21',notas:[]},
    {id:'ex2',nombre:'Examen',peso:30,directNota:true,fecha:'2026-11-20',hora:'18:30',notas:[]}]}]};
run(`S=normalize(${JSON.stringify(estado)});currentTab='agenda';esCuentaProfesor=()=>false;`);

console.log('\n=== Vistas ===');
chk('parte en Evaluaciones',run('agendaVista')==='evaluaciones');
chk('pinta «Evaluaciones | Horario» con Evaluaciones marcada',run('pintarVistaAgenda()')==='evaluaciones'&&/aria-pressed="true">Evaluaciones/.test(get('agenda-vista').innerHTML)&&/>Horario</.test(get('agenda-vista').innerHTML)&&!/>Día<|>Mes</.test(get('agenda-vista').innerHTML));
chk('no depende de la app: en la web también',run('enAppNativa=()=>false;pintarVistaAgenda()')==='evaluaciones'&&get('agenda-vista').hidden===false);
run("agendaVista='algo-raro'");
chk('una vista desconocida vuelve a Evaluaciones',run('pintarVistaAgenda()')==='evaluaciones');
run("agendaVista='semana'");
chk('las vistas de antes se traducen: Semana → Horario',run('pintarVistaAgenda()')==='horario');
run("agendaVista='evaluaciones'");
run('esCuentaProfesor=()=>true');
chk('el profesor sigue con la lista, sin pestañas',run('pintarVistaAgenda()')==='lista'&&get('agenda-vista').hidden===true);
run('esCuentaProfesor=()=>false');
const etiq=sala=>run(`etiquetaClaseSemana({ramo:{nombre:'R'},bloque:{tipo:'Cátedra'},clase:{inicio:'08:20',fin:'09:30',sala:${JSON.stringify(sala)}}},'lunes')`);
chk('VoiceOver: «Sala B12» no se lee «sala Sala B12»',!/sala Sala/i.test(etiq('Sala B12'))&&/, Sala B12/.test(etiq('Sala B12')));
chk('VoiceOver: «Lab 3» no se lee «sala Lab 3»',!/sala Lab/i.test(etiq('Lab 3'))&&/, Lab 3/.test(etiq('Lab 3')));
chk('VoiceOver: «K201» sigue diciendo «Sala K201»',/, Sala K201$/.test(etiq('K201')));
chk('VoiceOver: sin sala no agrega nada',!/sala/i.test(etiq('')));

console.log('\n=== Día ===');
let dia=run(`diaAgendaHTML('2026-11-18',${AHORA})`);
chk('«Se rinde hoy» con las dos evaluaciones del día',/Se rinde hoy/.test(dia)&&/Control 4/.test(dia)&&/Tarea 3/.test(dia));
chk('«Necesitas» dice que es el promedio en lo pendiente',/Necesitas<\/small><b>[\d,]+<\/b><small>en lo pendiente/.test(dia));
const orden=[...dia.matchAll(/class="agenda-dia-(?:fila|ahora)[^"]*"[^>]*>(?:\s*<span class="agenda-dia-hora">([^<]+)<\/span>)?/g)].map(m=>m[1]||'ahora');
chk('el día va en orden: clase 08:20, ahora, control 10:00, ayudantía, laboratorio, tarea sin hora',
  JSON.stringify(orden)===JSON.stringify(['08:20','ahora','10:00','14:50','16:10','Sin hora']));
chk('la clase a la que no va se marca, sin borrarla',/agenda-dia-fila no-voy[^>]*data-horario-bloque="b3"/.test(dia)&&/No vas/.test(dia));
chk('el nombre del ramo se escapa',/Cálculo &lt;II&gt;/.test(dia)&&!/Cálculo <II>/.test(dia));
chk('cada evaluación abre la ficha con la acción de siempre',/data-agenda-action="ver-ramo" data-ramo-id="calc"/.test(dia));
const otro=run(`diaAgendaHTML('2026-11-20',${AHORA})`);
chk('otro día: «Ese día», sin línea de ahora',/Se rinde ese día/.test(otro)&&!/agenda-dia-ahora/.test(otro));
run('S.ramos[1].categorias[1].fecha="2026-11-10"');
chk('lo pendiente sale solo hoy',/Fecha pasada sin nota|Revisar fecha/.test(run(`diaAgendaHTML('2026-11-18',${AHORA})`))&&!/Fecha pasada sin nota|Revisar fecha/.test(run(`diaAgendaHTML('2026-11-20',${AHORA})`)));
run('S.ramos[1].categorias[1].fecha="2026-11-21"');
const sabado=run(`diaAgendaHTML('2026-11-21',${AHORA})`);
chk('un día sin clases muestra igual su evaluación sin hora, una sola vez',(sabado.match(/Tarea 4<\/b>/g)||[]).length===1&&/Sin hora/.test(sabado));
const domingo=run(`diaAgendaHTML('2026-11-22',${AHORA})`);
chk('un día vacío lo dice y ofrece lo próximo',/Nada agendado este día/.test(domingo)&&/Lo próximo: Examen · Cálculo &lt;II&gt;/.test(domingo));
chk('bajo el Horario el día no repite lo pendiente',!/Fecha pasada sin nota|Revisar fecha|Pendientes/.test(run(`diaAgendaHTML('2026-11-18',${AHORA},{conPendientes:false})`)));

console.log('\n=== Semana ===');
const eventos='agendaEvents()';
let semana=run(`horarioSemanaHTML(S.ramos,${AHORA},{eventos:${eventos}})`);
chk('la cabecera trae la fecha de cada día',/>Lun<b>16<\/b>/.test(semana)&&/<span class="hoy">Mié<b>18<\/b>/.test(semana));
chk('la evaluación con hora va en su día, como bloque',(semana.match(/class="horario-semana-eval"/g)||[]).length===2&&/Control 4<\/b><span class="horario-semana-eval-ramo">Cálculo &lt;II&gt;<\/span><span>10:00/.test(semana)&&/Examen<\/b><span class="horario-semana-eval-ramo">Programación<\/span><span>18:30/.test(semana));
chk('la sin hora va en la franja «Día» y dice de qué ramo es',/horario-semana-todo-dia/.test(semana)&&/horario-semana-chip[^>]*><b>Tarea 3<\/b><span class="horario-semana-eval-ramo">Programación</.test(semana));
chk('sábado aparece porque tiene una evaluación; domingo no',/>Sáb<b>21<\/b>/.test(semana)&&!/>Dom</.test(semana));
chk('el rango de horas incluye la evaluación de las 18:30',/>19:00</.test(semana));
chk('los bloques de evaluación miden al menos 44 pt',[...semana.matchAll(/horario-semana-eval"[^>]*height:(\d+)px/g)].every(m=>+m[1]>=44));
chk('el texto sobre el color se elige por contraste',/--ramo:#3b82f6;--ramo-texto:#111113/.test(semana)&&run("textoSobreColorAgenda('#1f2937')")==='#ffffff'&&run("textoSobreColorAgenda('#a3e635')")==='#111113'&&run("textoSobreColorAgenda('rojo')")==='');
const siguiente=run(`horarioSemanaHTML(S.ramos,${AHORA},{eventos:${eventos},semana:2})`);
chk('dos semanas más: sus fechas, sin «hoy» y con el examen del 2',/>Lun<b>30<\/b>/.test(siguiente)&&!/class="hoy"/.test(siguiente)&&/Examen<\/b><span class="horario-semana-eval-ramo">[^<]+<\/span><span>09:00/.test(siguiente));
chk('sin clases ni evaluaciones no hay grilla',run(`horarioSemanaHTML([{id:'x',nombre:'X',horario:[]}],${AHORA},{eventos:[]})`)==='');
chk('sin clases pero con evaluaciones, igual se ven',/horario-semana-eval/.test(run(`horarioSemanaHTML([],${AHORA},{eventos:${eventos}})`)));
chk('rango de la semana',run("rangoSemanaAgenda('2026-11-16')")==='16 – 20 de noviembre'&&run("rangoSemanaAgenda('2026-11-30')")==='30 de noviembre – 4 de diciembre'&&run("rangoSemanaAgenda('2026-11-16',6)")==='16 – 21 de noviembre');

console.log('\n=== Mes ===');
run("agendaMesOffset=0;agendaMesSel=null");
let mes=run(`mesAgendaHTML(${AHORA})`);
chk('noviembre 2026, empieza el lunes 26 de octubre',/Noviembre 2026/.test(mes)&&/data-mes-dia="2026-10-26"/.test(mes)&&!/data-mes-dia="2026-12-07"/.test(mes));
chk('hoy marcado y seleccionado',/class="agenda-mes-dia hoy" data-mes-dia="2026-11-18" aria-pressed="true"/.test(mes));
const dia18=mes.match(/data-mes-dia="2026-11-18"[^>]*>[\s\S]*?<\/button>/)[0];
chk('un punto por evaluación, del color del ramo',(dia18.match(/<i style/g)||[]).length===2&&/#3b82f6/.test(dia18)&&/#a3e635/.test(dia18));
chk('el día dice cuántas evaluaciones tiene',/aria-label="Miércoles 18 de noviembre, 2 evaluaciones, hoy"/.test(mes));
chk('abajo, lo del día elegido',/agenda-mes-detalle[\s\S]*Control 4/.test(mes)&&/agenda-mes-detalle[\s\S]*Tarea 3/.test(mes));
run("agendaMesSel='2026-11-22'");
chk('un día sin nada lo dice',/Sin evaluaciones este día/.test(run(`mesAgendaHTML(${AHORA})`)));
run("agendaMesOffset=1;agendaMesSel=null");
mes=run(`mesAgendaHTML(${AHORA})`);
chk('diciembre: elige el 1 y ofrece volver a hoy',/Diciembre 2026/.test(mes)&&/data-mes-dia="2026-12-01" aria-pressed="true"/.test(mes)&&/data-agenda-nav="0"/.test(mes));
run("agendaMesOffset=0;agendaMesSel=null");
chk('sin evaluaciones con fecha no hay grilla',run(`(()=>{const g=S;S={...S,ramos:[]};const h=mesAgendaHTML(${AHORA});S=g;return h;})()`)==='');
run("agendaVista='evaluaciones';agendaMesVisible=false;renderAgenda()");
chk('Evaluaciones parte en la lista, con «Ver mes» junto a las pestañas y sin la grilla',!/class="agenda-mes"/.test(get('agenda-body').innerHTML)&&/data-agenda-mes-toggle aria-expanded="false">Ver mes/.test(get('agenda-vista-accion').innerHTML)&&/Tus prioridades|Después/.test(get('agenda-body').innerHTML));
run("agendaMesVisible=true;renderAgenda()");
chk('con «Ver mes», la grilla va arriba de la lista',/^<section class="agenda-mes"/.test(get('agenda-body').innerHTML)&&/Ocultar mes/.test(get('agenda-vista-accion').innerHTML)&&/Tus prioridades|Después/.test(get('agenda-body').innerHTML));
run("agendaMesVisible=false");

console.log('\n=== Un solo encabezado para las tres vistas ===');
const encabezados=['evaluaciones','horario'].map(v=>{run(`agendaVista='${v}';renderAgenda()`);return [get('agenda-title').textContent,get('agenda-sub').textContent,get('agenda-export-btn').style.display];});
chk('Evaluaciones y Horario muestran el mismo título, resumen y «Calendario»',encabezados.every(e=>JSON.stringify(e)===JSON.stringify(encabezados[0]))&&encabezados[0][0]==='Qué se viene'&&encabezados[0][2]==='block');
chk('el resumen habla de evaluaciones, no de clases',/pendiente|por venir|al día|sin nota/.test(encabezados[0][1])&&!/clase/.test(encabezados[0][1]));

console.log('\n=== Fin de semana: se abre la semana que viene ===');
const SAB="new Date('2026-11-21T15:00:00Z')",DOM="new Date('2026-11-23T02:59:00Z')",LUN="new Date('2026-11-23T03:00:00Z')";
run('S.ramos[1].categorias[1].fecha="2026-11-10"');
chk('sábado sin nada el fin de semana → la que viene',run(`semanaBaseAgenda(${SAB})`)===1);
chk('domingo 23:59 → la que viene',run(`semanaBaseAgenda(${DOM})`)===1);
chk('lunes 00:00 → la de ese lunes',run(`semanaBaseAgenda(${LUN})`)===0);
chk('miércoles → la actual',run(`semanaBaseAgenda(${AHORA})`)===0);
run('S.ramos[1].categorias[1].fecha="2026-11-22"');
chk('sábado con una evaluación el domingo → la actual',run(`semanaBaseAgenda(${SAB})`)===0);
run(`agendaSemanaOffset=0;renderHorarioSemana(document.getElementById('agenda-body'),${SAB})`);
{const c=get('agenda-body').innerHTML;
chk('con prueba el domingo, el rango llega al domingo',/agenda-nav-titulo">16 – 22 de noviembre</.test(c));
chk('y la tira muestra también el sábado, sin saltarse un día',/data-semana-dia="2026-11-21"/.test(c)&&/data-semana-dia="2026-11-22"/.test(c));}
run('S.ramos[1].categorias[1].fecha="2026-11-10";S.ramos[0].horario.push({id:"bs",dias:["S"],inicio:"10:00",fin:"11:00",tipo:"Ayudantía"})');
chk('sábado con ayudantía el sábado → la actual',run(`semanaBaseAgenda(${SAB})`)===0);
// Terminadas las clases, ese bloque ya no se pinta: quedarse en la semana
// mostraba lunes a viernes pasados y ningún «hoy».
chk('sábado con clase los sábados y el semestre terminado → la que viene',run(`(()=>{const real=clasesTerminadasHorario;clasesTerminadasHorario=()=>true;try{return semanaBaseAgenda(${SAB});}finally{clasesTerminadasHorario=real;}})()`)===1);
run('S.ramos[0].horario=S.ramos[0].horario.filter(b=>b.id!=="bs")');
// Una clase movida a este sábado también cuenta, aunque su día sea miércoles.
run('S.ramos[0].horario[0].cambios={"2026-11-18":{fecha:"2026-11-21",inicio:"10:00",fin:"11:10"}}');
chk('sábado con una clase movida a ese día → la actual',run(`semanaBaseAgenda(${SAB})`)===0);
run('delete S.ramos[0].horario[0].cambios');
run(`agendaSemanaOffset=0;renderHorarioSemana(document.getElementById('agenda-body'),${SAB})`);
let cuerpo=get('agenda-body').innerHTML;
chk('el sábado abre en 23 – 27 de noviembre y lo dice',/agenda-nav-titulo">23 – 27 de noviembre</.test(cuerpo)&&/La semana que viene/.test(cuerpo)&&!/data-agenda-nav="0"/.test(cuerpo));
run(`agendaSemanaOffset=-1;renderHorarioSemana(document.getElementById('agenda-body'),${SAB})`);
cuerpo=get('agenda-body').innerHTML;
chk('una atrás se ve la semana pasada, con «Hoy» para volver',/agenda-nav-titulo">16 – 20 de noviembre</.test(cuerpo)&&/data-agenda-nav="0"/.test(cuerpo)&&!/La semana que viene/.test(cuerpo));
run('agendaSemanaOffset=0;S.ramos[1].categorias[1].fecha="2026-11-21"');

console.log('\n=== Ver la semana no es editarla ===');
run(`S.ramos.push({id:'etica',nombre:'Ética',color:'#c2255c',gates:[],horario:[],categorias:[]});renderHorarioSemana(document.getElementById('agenda-body'),${AHORA})`);
cuerpo=get('agenda-body').innerHTML;
chk('la vista no trae «Agregar clase» ni «Subir foto» ni la lista «Sin horario»',!/Agregar clase|Subir foto del horario|Subir mi horario|horario-semana-faltan"|<h2[^>]*>Sin horario/.test(cuerpo));
chk('un solo acceso: «Editar horario», junto a las pestañas',/>Editar horario<\/button>/.test(get('agenda-vista-accion').innerHTML)&&!/Editar horario/.test(cuerpo));
chk('los ramos sin horario son una línea que abre lo mismo',/data-horario-accion="editar">1 ramo sin horario<span>Completar/.test(cuerpo));
chk('arriba, la tira de días con hoy elegido; debajo, el día en orden',/class="horario-tira"[\s\S]*data-semana-dia="2026-11-18" aria-pressed="true" aria-label="Miércoles 18 de noviembre, hoy"/.test(cuerpo)&&/horario-semana-detalle" aria-label="Miércoles 18 de noviembre"[\s\S]*Se rinde hoy[\s\S]*Control 4/.test(cuerpo)&&!/Revisar fecha|Fecha pasada sin nota/.test(cuerpo));
chk('el orden es tira → día → semana completa',cuerpo.indexOf('horario-tira')<cuerpo.indexOf('horario-semana-detalle')&&cuerpo.indexOf('horario-semana-detalle')<cuerpo.indexOf('Semana completa')&&cuerpo.indexOf('Semana completa')<cuerpo.indexOf('class="horario-semana"'));
chk('la columna del día elegido se marca en la semana',/horario-semana-dia hoy sel"/.test(cuerpo)&&/<span class="hoy sel">Mié/.test(cuerpo));
run(`agendaSemanaSel='2026-11-20';renderHorarioSemana(document.getElementById('agenda-body'),${AHORA})`);
cuerpo=get('agenda-body').innerHTML;
chk('tocar otro día lo muestra',/horario-semana-detalle" aria-label="Viernes 20 de noviembre"/.test(cuerpo)&&/data-semana-dia="2026-11-20" aria-pressed="true"/.test(cuerpo)&&/Se rinde ese día/.test(cuerpo));
run(`agendaSemanaSel='2026-12-24';renderHorarioSemana(document.getElementById('agenda-body'),${AHORA})`);
chk('un día elegido de otra semana no se arrastra: vuelve a hoy',/horario-semana-detalle" aria-label="Miércoles 18 de noviembre"/.test(get('agenda-body').innerHTML));
chk('en una semana sin hoy, abre el lunes',run(`diaElegidoSemana('2026-11-30','2026-11-18',S.ramos,[])`)==='2026-11-30');
chk('un sábado sin columna no se elige',run(`(agendaSemanaSel='2026-11-28',diaElegidoSemana('2026-11-23','2026-11-18',S.ramos,[]))`)==='2026-11-23');
run('agendaSemanaSel=null');
const hoja=run('tuHorarioHTML()');
chk('«Tu horario» lista los ramos con y sin horario',/data-tu-horario-ramo="calc"[\s\S]*Cátedra lun, mié, vie 08:20–09:30[\s\S]*Editar/.test(hoja)&&/data-tu-horario-ramo="etica"[\s\S]*Sin horario[\s\S]*Agregar/.test(hoja));
chk('«Tu horario» marca la clase a la que no va',/Ayudantía mié 14:50–16:00 \(no vas\)/.test(hoja));
chk('«Tu horario» trae foto (UC), agregar clase y una sola acción principal',/data-tu-horario="foto"/.test(hoja)&&/data-tu-horario="agregar"/.test(hoja)&&(hoja.match(/btn-confirm/g)||[]).length===1);
run(`esCuentaProfesor=()=>true;document.getElementById('modal-content').innerHTML='';abrirTuHorario()`);
chk('un profesor no abre «Tu horario»',get('modal-content').innerHTML==='');
run(`esCuentaProfesor=()=>false;S.ramos=S.ramos.filter(r=>r.id!=='etica')`);

console.log('\n=== Se recuerda la vista ===');
almacen.set('gh_agenda_vista','horario');
let nuevo=vm.createContext({...ctx});vm.runInContext(src,nuevo);
chk('al volver, abre en la última vista elegida',vm.runInContext('agendaVista',nuevo)==='horario');
almacen.set('gh_agenda_vista','dia');
nuevo=vm.createContext({...ctx});vm.runInContext(src,nuevo);
chk('quien tenía Día guardado abre en Horario',vm.runInContext('agendaVista',nuevo)==='horario');
almacen.set('gh_agenda_vista','mes');
nuevo=vm.createContext({...ctx});vm.runInContext(src,nuevo);
chk('quien tenía Mes guardado abre en Evaluaciones',vm.runInContext('agendaVista',nuevo)==='evaluaciones');
chk('no toca gradehub_v1',![...almacen.keys()].includes('gradehub_v1'));

console.log('\n=== La próxima evaluación se elige con el reloj de Chile ===');
const tarde="new Date('2026-11-18T16:00:00Z')";
const RealDate=Date;
let horaSimulada='2026-11-18T16:00:00Z';
ctx.Date=class extends RealDate{
  constructor(...a){super(...(a.length?a:[horaSimulada]));}
  static now(){return RealDate.parse(horaSimulada);}
};
run(`S=normalize({tenant:'uc',ramos:[{id:'r',nombre:'Ramo de prueba',color:'#3b82f6',gates:[],categorias:[
  {id:'sin-hora',nombre:'Entrega sin hora',peso:10,fecha:'2026-11-18',notas:[]},
  {id:'tarde',nombre:'Prueba de tarde',peso:20,fecha:'2026-11-18',hora:'15:30',notas:[]},
  {id:'pasada',nombre:'Prueba de la mañana',peso:20,fecha:'2026-11-18',hora:'09:00',notas:[]},
  {id:'grupo',nombre:'Controles',peso:20,slots:2,notas:[{id:'casilla',nombre:'Control con hora',slot:0,valor:null,fecha:'2026-11-18',hora:'13:00'}]},
  {id:'siguiente',nombre:'Prueba de mañana',peso:30,fecha:'2026-11-19',hora:'09:00',notas:[]}
]}]});agendaOrdenActual='fecha';agendaVista='evaluaciones';renderAgenda()`);
const [prioridad,pendientesTarde]=get('agenda-body').innerHTML.split('aria-label="Pendientes"');
chk('la de la tarde es la próxima de Inicio y de Agenda',run('nextExam()?.cat.id')==='tarde'
  &&/Próxima evaluación<\/span>\s*<div class="ag-priority-name">Prueba de tarde/.test(prioridad));
chk('lo de hoy sin hora sigue por venir, detrás de las evaluaciones con hora',/Entrega sin hora/.test(prioridad)
  &&prioridad.indexOf('Prueba de tarde')<prioridad.indexOf('Entrega sin hora'));
chk('la prueba de la mañana y la casilla que empieza a las 13:00 pasan a Pendientes',!!pendientesTarde
  &&/Prueba de la mañana/.test(pendientesTarde)&&/Control con hora/.test(pendientesTarde)
  &&!/Prueba de la mañana|Control con hora/.test(prioridad));
chk('un día histórico apunta a lo próximo desde ahora e indica su hora',/Lo próximo: Prueba de tarde[^<]*15:30/.test(run(`diaAgendaHTML('2026-11-17',${tarde})`)));
const hoyTarde=run(`diaAgendaHTML('2026-11-18',${tarde})`);
chk('las de hora pasada quedan en la cronología y salen del bloque «Se rinde hoy»',
  /Prueba de la mañana/.test(hoyTarde.split('Tu día')[1]||'')&&!/Prueba de la mañana|Control con hora/.test(hoyTarde.split('Tu día')[0]));
chk('en el minuto de inicio deja de estar por venir, aunque no tenga nota',run(
  "estadoEventoAgenda({fecha:'2026-11-18',hora:'13:00',pending:true})")==='esperando_nota');
const estadoSinHora=instante=>run(`estadoEventoAgenda({fecha:'2026-11-18',pending:true},undefined,new Date('${instante}'))`);
chk('sin hora queda por venir hasta la medianoche de Chile',
  estadoSinHora('2026-11-19T02:59:59Z')==='por_venir'&&estadoSinHora('2026-11-19T03:00:00Z')==='esperando_nota');
const timersAgenda=[];
ctx.document.visibilityState='visible';
ctx.setTimeout=(fn,ms)=>{timersAgenda.push({fn,ms});return timersAgenda.length;};
ctx.clearTimeout=()=>{};
horaSimulada='2026-11-18T15:59:00Z';
run('renderAgenda()');
chk('un minuto antes la casilla de las 13:00 es la próxima',/Próxima evaluación<\/span>\s*<div class="ag-priority-name">Control con hora/.test(get('agenda-body').innerHTML));
const cambioDeHora=timersAgenda.find(t=>t.ms===60000);
horaSimulada='2026-11-18T16:00:00Z';
cambioDeHora?.fn();
chk('si Agenda queda abierta, cambia la prioridad al llegar la hora',!!cambioDeHora
  &&/Próxima evaluación<\/span>\s*<div class="ag-priority-name">Prueba de tarde/.test(get('agenda-body').innerHTML));
delete ctx.document.visibilityState;
ctx.setTimeout=setTimeout;
ctx.clearTimeout=clearTimeout;
ctx.Date=RealDate;

console.log('\n=== El examen con nota por eximición tampoco pide fecha ===');
run(`S=normalize({tenant:'uc',ramos:[{id:'fe',nombre:'Revelación y Fe',sigla:'TTF012',seccion:1,
  origen:{tenant:'uc',carrera:'ING-PC',ramoKey:'TTF012'},faltas:{activo:true,cantidad:1,limite:6},gates:[],
  categorias:PRESETS_UC['Revelación y Fe'].porSeccion[1].evals.map(([nombre,peso],i)=>({
    id:'fe'+i,nombre,peso,directNota:true,notas:i<3?[{id:'previa'+i,nombre,valor:6.5,peso:1}]:[]
  }))}]});`);
chk('la pauta de TTF012 activa la eximición con datos sintéticos',run('estadoEximicion(S.ramos[0])?.activa')===true);
chk('el examen eximido sin fecha no aparece pendiente en la agenda',run(`!pendientesDeAgenda(${tarde}).some(p=>p.cat.id==='fe3')`));
run("S.ramos[0].categorias[3].fecha='2026-11-18';S.ramos[0].categorias[3].hora='16:30'");
chk('con fecha tampoco aparece en la lista, día ni mes',run(`!agendaEvents().some(e=>e.cat.id==='fe3')&&
  !diaAgendaHTML('2026-11-18',${tarde}).includes('Examen final')&&!mesAgendaHTML(${tarde}).includes('Examen final')`));
run('S.ramos[0].faltas.cantidad=7');
chk('si la eximición deja de aplicar el examen reaparece con su horario',run(
  "agendaEvents().some(e=>e.cat.id==='fe3'&&e.hora==='16:30')"));

console.log('\n=== Clases terminadas: sin clases por delante, ni en la semana ni en el widget ===');
// Señal de cierre: el Wrapped del semestre visto en este teléfono (amigos-pantalla).
run(`S=normalize(${JSON.stringify({tenant:'uc',ramos:[{id:'t1',nombre:'Ramo sintético',color:'#3b82f6',gates:[],
  horario:[{id:'tb',dias:['L','W','V'],inicio:'08:20',fin:'09:30',tipo:'Cátedra',sala:'B12'}],
  categorias:[{id:'tc',nombre:'Control 4',peso:100,directNota:true,fecha:'2026-11-18',hora:'10:00',notas:[]}]}]})})`);
run("clasesTerminadas=()=>true");
const diaTerminado=run(`diaAgendaHTML('2026-11-18',${AHORA},{conPendientes:false})`);
chk('hoy ya no pinta la clase de siempre',!/Cátedra · 08:20/.test(diaTerminado));
chk('la evaluación de hoy sigue',/Control 4/.test(diaTerminado));
chk('una semana pasada se ve como fue',run(`bloquesSemanaHorario(S.ramos,'2026-11-09',${AHORA})`).get('L')?.length===1);
chk('en esa semana pasada no dice que tu horario ya no sale',run(`avisoSinClasesHTML('2026-11-15',${AHORA})`)==='');
chk('el sábado, la semana de lunes a viernes ya pasó',run(`avisoSinClasesHTML('2026-11-20',new Date('2026-11-21T12:00:00-03:00'))`)==='');
chk('en la de hoy y las que vienen, sí',['2026-11-22','2026-11-29'].every(d=>/Se terminaron las clases/.test(run(`avisoSinClasesHTML('${d}',${AHORA})`))));
const resumenW=run(`JSON.parse(JSON.stringify(resumenParaWidgets(${AHORA})))`);
chk('el widget no trae próxima clase',resumenW.proximaClase===null&&resumenW.clasesProximas.length===0);
chk('y sabe por qué está vacío',resumenW.clasesTerminadas===true);
run("clasesTerminadas=()=>false");
const resumenN=run(`JSON.parse(JSON.stringify(resumenParaWidgets(${AHORA})))`);
chk('sin cierre, todo como antes',resumenN.clasesProximas.length>0&&!('clasesTerminadas' in resumenN)&&/Cátedra/.test(run(`diaAgendaHTML('2026-11-20',${AHORA},{conPendientes:false})`)));

console.log('\n=== En vacaciones ===');
{
  const pintar=cuando=>{run(`agendaSemanaOffset=0;agendaSemanaSel=null;renderHorarioSemana(document.getElementById('agenda-body'),new Date('${cuando}'))`);return get('agenda-body').innerHTML;};
  const vacia=pintar('2026-12-26T15:00:00Z');
  chk('sin clases ni evaluaciones no queda «Semana completa» sin nada debajo',!/horario-semana-dia/.test(vacia)&&!/Semana completa/.test(vacia)&&/horario-tira/.test(vacia));
  chk('en el semestre el título sigue',/Semana completa/.test(pintar('2026-11-18T12:47:00Z')));
}

console.log('\n=== Dos evaluaciones a la misma hora ===');
{
  const ev=(id,hora)=>`{fecha:'2026-11-18',hora:'${hora}',ramo:S.ramos[0],cat:{id:'${id}',nombre:'${id}',peso:10,notas:[]},pending:true,notas:[]}`;
  const estilos=evs=>[...run(`horarioSemanaHTML(S.ramos,${AHORA},{eventos:[${evs}]})`).matchAll(/class="horario-semana-eval"[^>]*style="([^"]*)"/g)].map(m=>m[1]);
  const juntas=estilos([ev('uno','08:20'),ev('dos','08:20')].join());
  chk('van lado a lado, sin taparse',juntas.length===2&&/left:calc\(0\*100%\/2\)/.test(juntas[0])&&/left:calc\(1\*100%\/2\)/.test(juntas[1])&&juntas.every(x=>/width:calc\(100%\/2\)/.test(x)));
  chk('si no se topan, cada una usa todo el ancho',estilos([ev('uno','08:20'),ev('dos','15:00')].join()).every(x=>!/width/.test(x)));
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
