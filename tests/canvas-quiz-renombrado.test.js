// Reimportar notas de Canvas proponía de nuevo un quiz que ya se había traído
// si quedó guardado con otro nombre (en la lista «Quizzes», o renombrado
// después). Revisión de bugs, 13-12-2026. Datos sintéticos con forma de Canvas.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const modal={innerHTML:''};
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},
  value:'',innerHTML:'',textContent:'',dataset:{},hidden:false};
const campos={};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>id==='modal-content'?modal:(campos[id]||stub),createElement:()=>stub,addEventListener(){},
    documentElement:stub,body:stub,querySelector:()=>stub,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
run(`save=()=>{};renderHome=()=>{};renderRamo=()=>{};track=()=>{};closeModal=()=>{};openModal=()=>{};showToast=()=>{};`);
run(`S.tenant='uc';S.ramos=[{id:'r',nombre:'Ramo sintético',categorias:[
  {id:'q',nombre:'Quizzes',peso:40,notas:[{id:'v1',nombre:'Quizzes',valor:null},{id:'v2',nombre:'Quizzes',valor:null}]},
  {id:'e',nombre:'Examen',peso:60,notas:[]}]}];`);
const quiz=(id,name,score)=>({id,name,grading_type:'points',points_possible:10,assignment_group:{name:'Quizzes'},submission:{score}});
ctx.tareas=[quiz(9101,'Quiz semana 3',8)];

console.log('\n=== Traer el quiz y guardarlo en la lista ===');
let r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
chk('primero se propone',r.propuestas.length===1&&r.propuestas[0].canvasId==='9101');
// Se guarda como lo hace la revisión de Canvas.
run('abrirRevisionNotasCanvas(JSON.parse('+JSON.stringify(JSON.stringify(r.propuestas))+'),0)');
const i=run('canvasNotasCola[canvasNotasPos]');
campos['cn-nota-'+i]={value:'5,6',focus(){}};
run('guardarNotaCanvas()');
const guardada=run('S.ramos[0].categorias[0].notas[0]');
chk('la nota queda guardada con el id de su tarea',!!guardada&&guardada.valor===5.6&&guardada.canvasId==='9101');

console.log('\n=== Reimportar no la vuelve a proponer ===');
r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
chk('guardada con el nombre de la lista, ya no se propone',r.propuestas.length===0&&r.conteos.yaTienes===1);
run(`S.ramos[0].categorias[0].notas[0].nombre='Control de lectura'`);
r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
chk('renombrada a mano, tampoco',r.propuestas.length===0&&r.conteos.yaTienes===1);
ctx.tareas=[quiz(9101,'Quiz semana 3',8),quiz(9102,'Quiz semana 4',9)];
r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
chk('un quiz nuevo sí se propone',r.propuestas.length===1&&r.propuestas[0].titulo==='Quiz semana 4');

console.log('\n=== El id sobrevive a guardar y cargar ===');
const norm=JSON.parse(run('JSON.stringify(normalize(JSON.parse(JSON.stringify(S))))'));
chk('normalize conserva canvasId',norm.ramos[0].categorias[0].notas[0].canvasId==='9101');
const raro=JSON.parse(run(`JSON.stringify(normalize({tenant:'uc',historial:[],ramos:[{id:'x',nombre:'X',categorias:[{id:'c',nombre:'C',peso:100,notas:[{id:'n',nombre:'N',valor:5,canvasId:'<script>'},{id:'m',nombre:'M',valor:null,canvasId:'77'}]}]}]}))`));
chk('un id raro o en una nota vacía no se guarda',raro.ramos[0].categorias[0].notas.every(n=>n.canvasId===undefined));

console.log('\n=== Por partes ===');
run(`S.ramos=[{id:'r2',nombre:'Otro',categorias:[{id:'i',nombre:'Interrogación 1',peso:100,notas:[]}]}]`);
ctx.tareas=[{id:501,name:'Interrogación 1 - Parte 1',grading_type:'points',points_possible:10,assignment_group:{name:'Pruebas'},submission:{score:6}},
  {id:502,name:'Interrogación 1 - Parte 2',grading_type:'points',points_possible:10,assignment_group:{name:'Pruebas'},submission:{score:7}}];
r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
chk('la evaluación por partes lleva el id de su primera parte',r.propuestas.length===1&&r.propuestas[0].canvasId==='p501');

console.log('\n=== En la USM se guarda en su escala ===');
run(`S.tenant='usm';S.ramos=[{id:'r3',nombre:'Física',categorias:[{id:'q',nombre:'Quizzes',peso:100,notas:[]}]}]`);
ctx.tareas=[quiz(7001,'Quiz 1',8)];
r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
run('abrirRevisionNotasCanvas(JSON.parse('+JSON.stringify(JSON.stringify(r.propuestas))+'),0)');
campos['cn-nota-'+run('canvasNotasCola[canvasNotasPos]')]={value:'78',focus(){}};
run('guardarNotaCanvas()');
chk('un 78 se guarda (antes «entre 1,0 y 7,0»)',run('S.ramos[0].categorias[0].notas[0]?.valor')===78);

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
