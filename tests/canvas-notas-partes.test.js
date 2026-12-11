// Notas de Canvas por partes y revisión por ramo (Lucas, 2026-12-10).
// Datos sintéticos con forma de Canvas UC; no hay token ni cuentas reales.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const modal={innerHTML:''};
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},
  value:'',innerHTML:'',textContent:'',dataset:{}};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>id==='modal-content'?modal:stub,createElement:()=>stub,addEventListener(){},
    documentElement:stub,body:stub,querySelector:()=>stub,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run(`S.tenant='uc';S.ramos=[{id:'r',nombre:'Ramo sintético',sigla:'SYN300',categorias:[
  {id:'i1',nombre:'Interrogación 1',peso:25,notas:[]},
  {id:'i2',nombre:'Interrogación 2',peso:25,notas:[{id:'n2',nombre:'Interrogación 2',valor:5}]},
  {id:'c',nombre:'Controles',peso:30,slots:3,notas:[{id:'c1',nombre:'Control 1',valor:6,slot:0}]},
  {id:'t',nombre:'Tarea 1',peso:20,notas:[]}]}];`);
const pts=(name,score,max,grupo)=>({name,grading_type:'points',points_possible:max,assignment_group:{name:grupo||'Evaluaciones'},submission:score==null?{}:{score}});
const nota=(name,grade)=>({name,grading_type:'letter_grade',assignment_group:{name:'Evaluaciones'},submission:{grade}});
ctx.tareas=[
  pts('Interrogación 1 - Parte 1',10,20),pts('Interrogación 1 - Parte 2',15,20),pts('Interrogación 1 - Parte 3',12,20),
  pts('I2 P1',8,10),pts('I2 P2',9,10),
  pts('Control extra',5,7),pts('Control 2',6.3,7),
  pts('Tarea 1 Parte 1',18,20),pts('Tarea 1 Parte 2',null,20),
  nota('Encuesta docente','5,5')
];
const antes=run('JSON.stringify(S)');
const r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareas,S.ramos[0]))'));
const por=t=>r.propuestas.filter(p=>p.titulo===t);
assert.equal(por('Interrogación 1').length,1,'las tres partes son una sola nota, no tres');
const i1=por('Interrogación 1')[0];
assert.equal(i1.target,'r|i1|');assert.equal(i1.partes,3);
assert.deepEqual(i1.puntos,{obtenido:37,total:60},'los puntajes de las partes se suman');
assert.equal(i1.valor,run('notaDesdePuntaje(37,60,50)'),'con la exigencia del ramo');
assert.equal(i1.crudo,'10 + 15 + 12 de 60 pts');
assert.equal(por('I2').length,0,'la I2 ya tiene nota: sus partes no se proponen');
assert.equal(r.conteos.yaTienes,1);
const extra=por('Control extra')[0];
assert.equal(extra.target,null,'solo por el tipo y con dos casillas libres: se pregunta');assert.ok(extra.elegir);
assert.equal(por('Control 2')[0].target,'r|c|2','el número manda la casilla');
const tarea=por('Tarea 1')[0];
assert.ok(tarea.incompleta&&tarea.target===null,'falta una parte: no se propone una nota a medias');
assert.equal(por('Encuesta docente')[0].target,null,'sin casilla libre que calce, queda aparte');
assert.equal(run('JSON.stringify(S)'),antes,'leer no escribe');
// Partes con nota 1 a 7: promedio simple, avisado.
const prom=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([{name:'Interrogación 1 (Pregunta 1)',grading_type:'letter_grade',submission:{grade:'6,0'}},{name:'Interrogación 1 (Pregunta 2)',grading_type:'letter_grade',submission:{grade:'5,0'}}],S.ramos[0]).propuestas)`));
assert.equal(prom.length,1);assert.equal(prom[0].valor,5.5);assert.ok(prom[0].promedioPartes);
// Una evaluación cuyo nombre no es una parte no se toca.
assert.equal(run("parteCanvas('Prueba 2')"),null);assert.equal(run("parteCanvas('Interrogación 2')"),null);
assert.deepEqual(JSON.parse(run("JSON.stringify(parteCanvas('[SYN300] I1 - P3'))")),{base:'I1',parte:'3'});
// «Parte 1» y «Parte 2» a secas dentro del grupo «I1» de Canvas.
const grupo=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([{name:'Parte 1',grading_type:'points',points_possible:30,assignment_group:{name:'I1'},submission:{score:20}},{name:'Parte 2',grading_type:'points',points_possible:30,assignment_group:{name:'I1'},submission:{score:25}}],S.ramos[0]).propuestas)`));
assert.equal(grupo.length,1,'el grupo de Canvas es la evaluación');assert.equal(grupo[0].target,'r|i1|');assert.equal(grupo[0].crudo,'20 + 25 de 60 pts');
// La revisión: de a una, primero lo que calza o pide elegir; lo que no calza
// va al final solo si su ramo tiene una casilla vacía.
run('abrirRevisionNotasCanvas(resumenNotasCanvas(tareas,S.ramos[0]).propuestas,1)');
const cola=JSON.parse(run('JSON.stringify(canvasNotasCola.map(i=>canvasNotasDraft[i].titulo))'));
assert.deepEqual(cola,['Interrogación 1','Control extra','Control 2','Tarea 1','Encuesta docente']);
let html=modal.innerHTML;
assert.match(html,/Ramo sintético/);assert.match(html,/1 de 5/);assert.match(html,/>Omitir</);
assert.match(html,/3 partes · 10 \+ 15 \+ 12 de 60 pts en Canvas/);
run('omitirNotaCanvas()');html=modal.innerHTML;
assert.match(html,/2 de 5/);assert.match(html,/Elige dónde va/);assert.match(html,/>Omitir</);
assert.match(html,/disabled>Guardar</,'sin casilla elegida, no se puede guardar');
for(let k=0;k<4;k++)run('omitirNotaCanvas()');
assert.match(modal.innerHTML,/No guardaste ninguna nota\. Otra ya la tenías\./);
assert.equal(run('JSON.stringify(S)'),antes,'omitir todo no escribe nada');
console.log('PASS Canvas notas por partes: una nota por evaluación, casilla por número, ambiguas preguntan, revisión de a una con Omitir');
