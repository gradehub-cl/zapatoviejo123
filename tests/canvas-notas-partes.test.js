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
// «P1» y «P2» sueltos en el grupo «Pruebas» son dos pruebas, no partes de una.
const sueltas=JSON.parse(run(`JSON.stringify(notasCanvasPorEvaluacion([{name:'P1',grading_type:'points',points_possible:60,assignment_group:{name:'Pruebas'},submission:{score:54}},{name:'P2',grading_type:'points',points_possible:60,assignment_group:{name:'Pruebas'},submission:{score:18}}]).items.map(x=>x.nombre))`));
assert.deepEqual(sueltas,['P1','P2'],'P1 y P2 en «Pruebas» no se suman en una nota');
// Pero «P1» y «P2» dentro del grupo «I2» sí son partes de la Interrogación 2.
assert.deepEqual(JSON.parse(run("JSON.stringify(parteCanvas('P2','I2'))")),{base:'I2',parte:'2'});
// Una lista sin cantidad: la nota ya escrita se reconoce y no se repite en el lugar libre.
{
  const lista=`{id:'rl',nombre:'Ramo lista',categorias:[{id:'ta',nombre:'Tareas',peso:60,notas:[{id:'t1',nombre:'Tarea 1',valor:5},{id:'t2',nombre:'Tarea 2',valor:null},{id:'t3',nombre:'Tarea 3',valor:null}]},{id:'ex',nombre:'Examen',peso:40,notas:[]}]}`;
  const r=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([{name:'Tarea 1',grading_type:'points',points_possible:7,assignment_group:{name:'Tareas'},submission:{score:5}},{name:'Tarea 2',grading_type:'points',points_possible:7,assignment_group:{name:'Tareas'},submission:{score:6}}],${lista}))`));
  assert.equal(r.conteos.yaTienes,1,'Tarea 1 ya está escrita');
  assert.deepEqual(r.propuestas.map(p=>[p.titulo,p.target]),[['Tarea 2','rl|ta|']]);
}
// Las notas escritas de la lista no esconden otras tareas del mismo grupo.
{
  const t=(n,v)=>`{name:'${n}',grading_type:'points',points_possible:7,assignment_group:{name:'Tareas'},submission:{score:${v}}}`;
  const f=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([${t('Tarea 2',6)},${t('Tarea 3',4)}],{id:'rf',nombre:'F',categorias:[{id:'ta',nombre:'Tareas',peso:100,notas:[{id:'a',nombre:'Tarea 1',valor:5},{id:'b',nombre:'Tarea 2',valor:null},{id:'c',nombre:'Tarea 3',valor:null}]}]}))`));
  assert.equal(f.conteos.yaTienes,0,'Tarea 3 no es «ya la tienes»');
  assert.deepEqual(f.propuestas.map(p=>p.titulo),['Tarea 2','Tarea 3']);
  // Notas que se llaman como la lista no dicen cuál es: se proponen las dos, como antes.
  const e=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([${t('Tarea 1',5)},${t('Tarea 2',6)}],{id:'re',nombre:'E',categorias:[{id:'ta',nombre:'Tareas',peso:100,notas:[{id:'a',nombre:'Tareas',valor:5},{id:'b',nombre:'Tareas',valor:null}]}]}))`));
  assert.deepEqual(e.propuestas.map(p=>p.titulo),['Tarea 1','Tarea 2']);
}
// «P1», «P2», «P3» en el grupo «Examen» sí son partes del examen (como antes).
{
  const pe=(n,v)=>`{name:'${n}',grading_type:'points',points_possible:20,assignment_group:{name:'Examen'},submission:{score:${v}}}`;
  const r=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([${pe('P1',10)},${pe('P2',15)},${pe('P3',12)}],{id:'rx',nombre:'X',categorias:[{id:'i',nombre:'Interrogaciones',peso:60,slots:2,notas:[]},{id:'ex',nombre:'Examen',peso:40,notas:[]}]}))`));
  assert.deepEqual(r.propuestas.map(p=>[p.titulo,p.partes,p.target]),[['Examen',3,'rx|ex|']]);
}
// Una nota escrita de la lista se reconoce solo con el mismo nombre: «Quiz semana 2» no es «Quiz semana 1».
{
  const q=JSON.parse(run(`JSON.stringify(resumenNotasCanvas([{name:'Quiz semana 2',grading_type:'points',points_possible:7,assignment_group:{name:'Quices'},submission:{score:6}}],{id:'rq',nombre:'Q',categorias:[{id:'t',nombre:'Quices',peso:100,notas:[{id:'a',nombre:'Quiz semana 1',valor:5},{id:'b',nombre:'',valor:null}]}]}))`));
  assert.equal(q.conteos.yaTienes,0);assert.deepEqual(q.propuestas.map(p=>p.target),['rq|t|']);
}
// En enero llegan las notas del segundo semestre del año anterior (y las del verano).
{
  const cursos=`[{id:1,course_code:'MAT1620-2',term:{name:'2026 Segundo Semestre'}},{id:2,course_code:'MAT1610-1',term:{name:'2026 Primer Semestre'}},{id:3,course_code:'FIL2001-1',term:{name:'2027 TAV'}},{id:4,course_code:'MAT1630-1',term:{name:'2027 Primer Semestre'}}]`;
  assert.deepEqual(JSON.parse(run(`JSON.stringify(cursosCanvasDelSemestre(${cursos},new Date(2027,0,8)).map(c=>c.id))`)),[1,3],'en enero: 2.º semestre anterior y el verano, no el 1.º que viene');
  assert.deepEqual(JSON.parse(run(`JSON.stringify(cursosCanvasDelSemestre(${cursos},new Date(2026,9,21)).map(c=>c.id))`)),[1]);
  // El corte es por el día de Chile, no por la zona del equipo.
  const ids=iso=>JSON.parse(run(`JSON.stringify(cursosCanvasDelSemestre(${cursos},new Date('${iso}')).map(c=>c.id))`));
  assert.deepEqual(ids('2027-01-01T02:00:00Z'),[1],'31-12 en Chile: aún 2.º semestre 2026, no el verano');
  assert.deepEqual(ids('2027-03-01T02:00:00Z'),[1,3],'28-02 en Chile: sigue el verano');
  assert.deepEqual(ids('2027-07-01T03:30:00Z'),[4],'30-06 en Chile: primer semestre 2027');
}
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
