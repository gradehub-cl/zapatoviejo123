// "Reportar pauta" deja corregir nombres, porcentajes y filas. Hasta el
// 2026-09-26 eso solo viajaba al servidor y la ficha seguía con la pauta
// anterior: parecía que la corrección se había borrado. Ahora queda también en
// el ramo, sin perder notas, fechas ni reglas. Pauta de ejemplo escrita acá.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return null;},querySelectorAll(){return [];}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const ramo=()=>({id:'r1',nombre:'Biología de prueba',origen:null,gates:[],categorias:[
  {id:'c1',nombre:'Controles',peso:20,directNota:true,slots:5,notas:[{id:'n1',nombre:'Control 1',slot:0,valor:6.1,peso:1}]},
  {id:'i1',nombre:'Interrogación 1',peso:40,directNota:true,fecha:'2026-10-01',notas:[{id:'n2',nombre:'Interrogación 1',valor:5.4,peso:1}]},
  {id:'ex',nombre:'Examen',peso:40,directNota:true,notas:[]}]});
const aplicar=(r,borrador)=>{ctx.__r=r;ctx.__b=borrador;return run('aplicarReporteAlRamo(__r,__b)');};

console.log('=== Lo corregido en el reporte queda en el ramo ===');
let r=ramo();
let res=aplicar(r,[{nombre:'Controles',peso:20,slots:5},{nombre:'Interrogación 1',peso:30},{nombre:'Interrogación 2',peso:30},{nombre:'Examen',peso:20}]);
const cat=n=>r.categorias.find(c=>c.nombre===n);
chk('se aplica',res==='aplicada');
chk('los porcentajes nuevos quedan',cat('Interrogación 1').peso===30&&cat('Examen').peso===20);
chk('la evaluación nueva aparece',cat('Interrogación 2')&&cat('Interrogación 2').peso===30);
chk('las notas se conservan',cat('Controles').notas[0].valor===6.1&&cat('Interrogación 1').notas[0].valor===5.4);
chk('y la fecha y el id de lo que sigue',cat('Interrogación 1').fecha==='2026-10-01'&&cat('Interrogación 1').id==='i1');
chk('las casillas se mantienen',cat('Controles').slots===5);

console.log('\n=== Nada se pierde ===');
r=ramo();
aplicar(r,[{nombre:'Controles',peso:20,slots:5},{nombre:'Examen',peso:80}]);
const fuera=r.categorias.find(c=>c.nombre==='Interrogación 1');
chk('una evaluación con nota que sale de la pauta queda en 0% con su nota',fuera&&fuera.peso===0&&fuera.fueraDePauta&&fuera.notas[0].valor===5.4);
r=ramo();
chk('sin cambios no se toca nada',aplicar(r,[{nombre:'Controles',peso:20,slots:5},{nombre:'Interrogación 1',peso:40},{nombre:'Examen',peso:40}])==='igual'&&r.categorias.length===3);
chk('filas sin nombre se ignoran',(r=>aplicar(r,[{nombre:'  ',peso:0}])==='igual'&&r.categorias.length===3)(ramo()));

console.log('\n=== Una regla de aprobación no se pierde en silencio ===');
r=ramo();r.gates=[{type:'min_grade_required',catId:'ex',min:3.5,cap:3.9}];
chk('si el reporte quita la evaluación con regla, no se aplica',aplicar(r,[{nombre:'Controles',peso:20,slots:5},{nombre:'Interrogación 1',peso:80}])==='regla'&&r.categorias.find(c=>c.id==='ex').peso===40);
r=ramo();r.gates=[{type:'min_grade_required',catId:'ex',min:3.5,cap:3.9}];
chk('si solo cambia su porcentaje, se aplica y la regla sigue apuntando a ella',aplicar(r,[{nombre:'Controles',peso:20,slots:5},{nombre:'Interrogación 1',peso:30},{nombre:'Examen',peso:50}])==='aplicada'&&r.categorias.some(c=>c.id==='ex'&&c.peso===50));

console.log('\n=== Renombrar no es quitar y agregar ===');
// Lo que abre el modal: cada fila con el nombre con que llegó.
const borradorDe=r=>{ctx.__r=r;return run('estructuraReporte(__r)');};
r=ramo();
let b=borradorDe(r);
b.find(e=>e.nombre==='Interrogación 1').nombre='I1';
chk('el renombre se aplica',aplicar(r,b)==='aplicada'&&cat('I1')&&!cat('Interrogación 1'));
chk('la nota sigue en la evaluación renombrada',cat('I1').notas.length===1&&cat('I1').notas[0].valor===5.4);
chk('con su peso, su fecha y su id',cat('I1').peso===40&&cat('I1').fecha==='2026-10-01'&&cat('I1').id==='i1');
chk('nada queda fuera de pauta en 0%',!r.categorias.some(c=>c.fueraDePauta));
r=ramo();r.gates=[{type:'min_grade_required',catId:'ex',min:3.5,cap:3.9}];
b=borradorDe(r);b.find(e=>e.nombre==='Examen').nombre='Examen final';
chk('renombrar la evaluación con regla no la bloquea',aplicar(r,b)==='aplicada'&&r.categorias.some(c=>c.id==='ex'&&c.nombre==='Examen final'));
r=ramo();b=borradorDe(r);
// Si otra fila toma el nombre original, la renombrada es nueva: no se adivina.
b.find(e=>e.nombre==='Interrogación 1').nombre='I2';
b.push({nombre:'Interrogación 1',peso:0});
b.find(e=>e.nombre==='Examen').peso=40;
aplicar(r,b);
chk('si el nombre original sigue en otra fila, la nota se queda con esa',cat('Interrogación 1')&&cat('Interrogación 1').notas[0]&&cat('Interrogación 1').notas[0].valor===5.4&&cat('I2').notas.length===0);
ctx.__b=borradorDe(ramo());
chk('el nombre original no viaja al servidor',!run('sinOriginalReporte(__b)').some(e=>'original' in e));

console.log('\n=== El envío guarda primero ===');
const app=fs.readFileSync(path.join(raiz,'app.js'),'utf8');
const envio=app.slice(app.indexOf('async function enviarReporte'),app.indexOf('async function cargarConsenso'));
chk('la pauta se guarda antes de llamar al servidor',envio.indexOf('aplicarReporteAlRamo')>-1&&envio.indexOf('aplicarReporteAlRamo')<envio.indexOf('rpcReporteCatalogo('));
chk('si el envío falla, lo dice sin decir que se perdió',/Tus ponderaciones quedaron guardadas, pero el reporte no se pudo enviar/.test(envio));

console.log('\n=== El campo del porcentaje se escribe con coma y hasta dos decimales ===');
run('pintarEstadoReporte=()=>{}');
const escribir=(...v)=>{ctx.__c=v.map(value=>({value}));run(`reporteDraft=__c.map((_,i)=>({nombre:'Prueba '+i,peso:0}));__c.forEach((c,i)=>actualizarReportePeso(i,c))`);return ctx.__c.map(c=>c.value);};
chk('la coma se queda al escribir',escribir('12,5')[0]==='12,5');
chk('un punto se muestra como coma',escribir('12.5')[0]==='12,5');
chk('tres tercios de 33,33 se pueden enviar',escribir('33,33','33,33','33,33').join('|')==='33,33|33,33|33,33'&&run('estadoReporte(reporteDraft).lista'));
run('normalizarReportePeso(0,__c[0])');
chk('al salir del campo sigue con coma',ctx.__c[0].value==='33,33');
chk('más de 100 queda en 100',escribir('250')[0]==='100');

console.log('\n=== Cancelar, Escape y el fondo preguntan antes de botar lo corregido (#1376) ===');
{
  // Otro contexto con la hoja y la confirmación de verdad: se sabe si están
  // abiertas y qué dice la pregunta. Pauta sintética, sin presetRamo().
  const overlay=()=>{const o=Object.create(stub);o.abierto=false;o.classList={add(){o.abierto=true;},remove(){o.abierto=false;},contains(c){return c==='open'&&o.abierto;}};return o;};
  const modal=overlay(),conf=overlay(),titulo=Object.create(stub),desc=Object.create(stub);
  const botones=Object.create(stub);botones.style={};botones.querySelector=()=>stub;
  const accion=Object.create(stub);accion.parentElement=botones;
  const caja=Object.create(stub);caja.innerHTML='';
  const ids={modal,'confirm-overlay':conf,'modal-content':caja,'confirm-action':accion,'confirm-title':titulo,'confirm-desc':desc};
  const c2={...ctx,document:{...ctx.document,getElementById:id=>ids[id]||(id==='m-rep-btn'?(/id="m-rep-btn"/.test(caja.innerHTML)?stub:null):stub)}};
  delete c2.__r;delete c2.__b;
  vm.createContext(c2);vm.runInContext(src,c2);
  const r2=x=>vm.runInContext(x,c2);
  r2(`globalThis.__k={cierres:0,envios:0};const _cerrar=closeModal;closeModal=function(){__k.cierres++;return _cerrar.apply(this,arguments);};
    save=()=>{};renderRamo=()=>{};showToast=()=>{};track=()=>{};currentUser={id:'u1'};supabaseClient={};
    programaDelRamo=()=>null;repiteVotoSugerido=()=>false;rpcReporteCatalogo=async()=>{__k.envios++;return {error:null};};`);
  const abrir=()=>{r2('closeConfirm()');modal.abierto=false;caja.innerHTML='';
    r2(`S.ramos=[{id:'rs',nombre:'Química sintética',origen:null,gates:[],categorias:[
      {id:'a',nombre:'Tareas sintéticas',peso:30,directNota:true,notas:[]},{id:'b',nombre:'Prueba sintética',peso:70,directNota:true,notas:[]}]}];
      __k.cierres=0;__k.envios=0;openReportModal('rs')`);};
  const k=x=>r2('__k.'+x);
  const pregunta=()=>conf.abierto&&titulo.textContent==='¿Descartar los cambios?'&&/corregiste en este reporte no se ha enviado/.test(desc.textContent)&&accion.textContent==='Descartar';
  const peso=(nombre,v)=>r2(`actualizarReportePeso(reporteDraft.findIndex(e=>e.nombre===${JSON.stringify(nombre)}),{value:${JSON.stringify(v)}})`);

  abrir();
  chk('el reporte abre la hoja y se reconoce',modal.abierto&&r2('reporteAbierto()'));
  chk('su «Cancelar» llama a cancelarReporte',/class="btn-cancel" data-accion="cancelarReporte"/.test(caja.innerHTML));
  r2('pedirCerrarModal()');
  chk('abrir y cerrar sin tocar nada no pregunta',!modal.abierto&&!conf.abierto&&k('cierres')===1);
  abrir();r2('cancelarReporte()');
  chk('«Cancelar» sin cambios cierra directo',!modal.abierto&&!conf.abierto&&k('cierres')===1);

  abrir();peso('Tareas sintéticas','40');r2('pedirCerrarModal()');
  chk('cambiar un peso y Escape pregunta y la hoja sigue abierta',pregunta()&&modal.abierto&&k('cierres')===0);
  r2('closeConfirm()');
  chk('«Cancelar» de la pregunta deja lo corregido',modal.abierto&&r2(`reporteDraft.find(e=>e.nombre==='Tareas sintéticas').peso`)==40);
  r2('pedirCerrarModal()');accion.onclick();
  chk('«Descartar» cierra una sola vez',!modal.abierto&&!conf.abierto&&k('cierres')===1);

  abrir();r2(`actualizarReporteComentario({value:'el examen sintético cambió'})`);r2('cancelarReporte()');
  chk('escribir un comentario y «Cancelar» pregunta',pregunta()&&modal.abierto);
  accion.onclick();
  chk('y aceptar cierra',!modal.abierto&&k('cierres')===1);

  abrir();r2('agregarReporteFila()');
  chk('agregar una fila repinta sin perder la firma de cuando se abrió',modal.abierto&&r2('reporteDraft.length')===3);
  r2('pedirCerrarModal()');
  chk('y Escape pregunta',pregunta()&&modal.abierto);
  abrir();r2(`quitarReporteFila(reporteDraft.findIndex(e=>e.nombre==='Tareas sintéticas'))`);r2('pedirCerrarModal()');
  chk('quitar una fila y Escape pregunta',pregunta()&&modal.abierto);
  abrir();peso('Tareas sintéticas','40');peso('Tareas sintéticas','30');r2('pedirCerrarModal()');
  chk('cambiar un peso y dejarlo como estaba no pregunta',!modal.abierto&&!conf.abierto);

  abrir();peso('Tareas sintéticas','40');peso('Prueba sintética','60');
  (async()=>{
    await r2(`enviarReporte('rs')`);
    chk('enviar con éxito cierra sin preguntar',k('envios')===1&&!modal.abierto&&!conf.abierto&&k('cierres')===1);
    r2('pedirCerrarModal()');
    chk('Escape después de enviar no pregunta',!conf.abierto);
    caja.innerHTML='<h2 class="modal-title">Otra hoja</h2>';modal.abierto=true;r2('pedirCerrarModal()');
    chk('otra hoja sigue cerrando directo',!modal.abierto&&!conf.abierto);
    console.log('\nPASS: '+ok+'   FAIL: '+fail);
    process.exit(fail?1:0);
  })();
}

