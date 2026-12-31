require('./fijar-fecha')('2026-10-14');
// «5,4 en la I2 de Cálculo» cae en su casilla, el mensaje del curso llena las
// fechas y ante la duda se pregunta. Pauta propia, no presetRamo().
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');let ok=0,fail=0;
const chk=(n,c,ver)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n,ver===undefined?'':JSON.stringify(ver));}};
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,querySelector:()=>null,querySelectorAll:()=>[],closest:()=>null,remove(){},focus(){}});
const ctx={console,setTimeout,clearTimeout,URL,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{href:'https://gradehub.cl/',search:''},addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{documentElement:nodo(),body:nodo(),head:nodo(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],getElementById:nodo,createElement:nodo}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','render-main.js',...(JSON.parse(fs.readFileSync(path.join(raiz,'src/orden.json')))['hojas.js']?['hojas.js']:[])])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx);
run(`
var casillas=(id,nombre,peso,valores,extra={})=>({id,nombre,peso,slots:valores.length,directNota:true,...extra,notas:valores.flatMap((v,i)=>v==null?[]:[{id:id+i,slot:i,nombre:nombre+' '+(i+1),peso:1,valor:v}])});
var sola=(id,nombre,peso,valor=null)=>({id,nombre,peso,directNota:true,notas:valor==null?[]:[{id:id+'n',nombre,peso:1,valor}]});
var ramo=(id,nombre,sigla,categorias)=>({id,nombre,sigla,color:'#123456',creditos:10,categorias,gates:[],horario:[]});
var armar=()=>{S={tenant:'uc',carrera:null,userName:'Dani',historial:[],ramos:[
  ramo('calc','Cálculo II','MAT1620',[casillas('ci','Interrogaciones',60,[5.8,null,null]),sola('ce','Examen',40)]),
  ramo('fis','Física: Electricidad y Magnetismo','FIS1533',[casillas('fi','Interrogaciones',50,[4.1,4.6,null]),casillas('fl','Laboratorios',20,[null,null,null,null]),sola('fe','Examen',30)]),
  ramo('pro','Introducción a la Programación','IIC1103',[sola('p1','Interrogación 1',30),sola('p2','Interrogación 2',30),{id:'pt',nombre:'Tareas',peso:40,directNota:false,notas:[{id:'pt1',nombre:'Tarea 1',peso:1,valor:6.5},{id:'pt2',nombre:'Tarea 2',peso:1,valor:6}]}]),
  ramo('eco','Introducción a la Economía','ICS1513',[casillas('ec','Controles de lectura',20,[null,null]),casillas('eq','Controles',20,[null,null]),sola('es','Solemne',60)]),
  ramo('fil','Filosofía: ¿para qué?','FIL2001',[sola('fp','Podcast',50),sola('ff','Ensayo final',50)]),
]};calculoRamo.olvidarMemoriaDeCalculo();};armar();
var ver=(t,o)=>{const l=leerAnotaciones(t,o);return l.items.map(x=>[x.estado,x.ramo&&x.ramo.id||null,x.cat?x.cat.id:null,x.slot??null,x.valor??null,x.fecha||null,x.hora||null,x.sala||null].join('|'));};
`);
const ver=(t,o)=>run(`ver(${JSON.stringify(t)},${JSON.stringify(o||{})})`);
const es=(t,esperado,o)=>{const v=ver(t,o);chk('«'+t.replace(/\n/g,' ⏎ ')+'»',JSON.stringify(v)===JSON.stringify([].concat(esperado)),v);};

console.log('— una nota');
es('5,4 en la I2 de Cálculo','lista|calc|ci|1|5.4|||');
es('5.4 i2 calculo','lista|calc|ci|1|5.4|||');
es('i2 cálculo 54','lista|calc|ci|1|5.4|||');
es('Me saqué un 6 en la segunda interrogación de cálculo 2','lista|calc|ci|1|6|||');
es('cinco coma cuatro en la interrogación 2 de cálculo','lista|calc|ci|1|5.4|||');
es('interro 2 calclo 4,45','lista|calc|ci|1|4.45|||');
es('MAT1620 I3: 6,1','lista|calc|ci|2|6.1|||');
es('mat 1620 examen 5,0','lista|calc|ce||5|||');
es('lab 3 física 6,2','lista|fis|fl|2|6.2|||');
es('lab3 electro 7','lista|fis|fl|2|7|||');
es('tarea 3 progra 6,8','lista|pro|pt||6.8|||');
es('i1 progra 5,5','lista|pro|p1||5.5|||');
es('podcast 6,5','lista|fil|fp||6.5|||');
es('prueba 2 de cálculo 5,1','lista|calc|ci|1|5.1|||');
es('5,5 en el examen de física','lista|fis|fe||5.5|||');
es('i2 calculo 5','lista|calc|ci|1|5|||');es('i2 calculo 2 5','lista|calc|ci|1|5|||');es('examen de cálculo 2','incompleta|calc||||||');es('Interrogación 2: 6.1 (Cálculo II)','lista|calc|ci|1|6.1|||');
console.log('— sin número: la que sigue');
es('5,0 en la interrogación de física','lista|fis|fi|2|5|||');
es('control de lectura 2 economía 6,0','lista|eco|ec|1|6|||');
console.log('— el ramo se llama como una evaluación');
run(`S.ramos.push(ramo('tal','Taller de Integración','MED200',[casillas('tp','Presentación oral',50,[null,null,null]),sola('te','Examen',50)]));`);
es('presentación oral 3 taller 5,5','lista|tal|tp|2|5.5|||');
es('presentación oral 3 taller','incompleta|tal||||||');
es('taller 5,5 examen','lista|tal|te||5.5|||');
es('i1 física 5,0 presentación 1 6,0',['lista|fis|fi|0|5|||','lista|tal|tp|0|6|||']);
es('taller presentación 2 6,1','lista|tal|tp|1|6.1|||');
run('S.ramos.pop()');
console.log('— varias de una');
es('I2 5,4, I3 6,0 de cálculo',['lista|calc|ci|1|5.4|||','lista|calc|ci|2|6|||'],{ramoId:'calc'});
es('Física\nLab 1: 5,0\nLab 2: 6,0\nCálculo II\nI2 4,4',['lista|fis|fl|0|5|||','lista|fis|fl|1|6|||','lista|calc|ci|1|4.4|||']);
es('5,4 en la i2 de cálculo y 6 en el lab 1 de física',['lista|calc|ci|1|5.4|||','lista|fis|fl|0|6|||']);
es('Lab 1 5,0 Lab 2 6,0 Lab 3 7,0 física',['lista|fis|fl|0|5|||','lista|fis|fl|1|6|||','lista|fis|fl|2|7|||'],{ramoId:'fis'});
es('Cálculo II I2=5,4 examen 6,1',['lista|calc|ci|1|5.4|||','lista|calc|ce||6.1|||']);es('i2 y i3 de física',ver('i2 y i3 de física'));
console.log('— fechas');es('Interrogación 2 – 20% – 8 de abril','duda|||||2027-04-08||');
es('la I3 de cálculo es el viernes 23 a las 18:30 en la sala B12','lista|calc|ci|2||2026-10-23|18:30|B12');
es('I3 cálculo 25 de octubre','lista|calc|ci|2||2026-10-25||');
es('I3 cálculo 25/10 18.30 hrs','lista|calc|ci|2||2026-10-25|18:30|');
es('examen de física mañana a las 3','lista|fis|fe|||2026-10-15|15:00|'.replace('|||2026','||2026').replace('fe||','fe|||'));
es('solemne economía el martes','lista|eco|es|||2026-10-20||');
es('examen cálculo 8 de marzo','lista|calc|ce|||2027-03-08||');
es('i3 calculo el 30','lista|calc|ci|2||2026-10-30||');
es('i2 calculo 5,4 fue el 2 de octubre','lista|calc|ci|1|5.4|2026-10-02||');
es('[12/10/26, 10:22] Juan Pérez: Hola a todos, fechas de Física:\n• *I3*: martes 27 de octubre, 18:30 hrs, sala K203\n• Lab 1 – 19 de octubre\n• Examen (30%): 5 de diciembre 08:30\nSaludos!',
  ['lista|fis|fi|2||2026-10-27|18:30|K203','lista|fis|fl|0||2026-10-19||','lista|fis|fe|||2026-12-05|08:30|']);
chk('un día que no calza con su número se avisa',run(`leerAnotaciones('I3 cálculo martes 25 de octubre').items[0].choca`)===true&&run(`leerAnotaciones('I3 cálculo domingo 25 de octubre').items[0].choca`)===false);
console.log('— ante la duda, no adivina');
es('5,4 en la I3','duda|||||||'.slice(0,11).replace(/\|*$/,'')+'|||||||');
chk('ofrece los ramos que tienen esa evaluación',JSON.stringify(run(`leerAnotaciones('5,4 en la I3').items[0].opciones.map(r=>r.id)`))==='["calc","fis"]');
es('5,4 en la I3','lista|fis|fi|2|5.4|||',{dudas:{'5,4 en la I3':'fis'}});
es('5,4 en la I9 de cálculo','sin_lugar|calc||||||');
es('8,5 en la i2 de cálculo','nota_invalida|calc|ci|1||||');
es('i2 de cálculo','incompleta|calc||||||');
es('hola que tal',[]);es('nos vemos a las 3',[]);es('Juan 5',[]);
es('Cálculo I i2 5,0',ver('i2 5,0')[0]);
es('',[]);
console.log('— lo que ya está');
es('i1 cálculo 5,8','igual|calc|ci|0|5.8|||');
chk('una nota distinta dice cuál reemplaza',run(`leerAnotaciones('i1 cálculo 6,0').items[0].pisaNota`)===5.8);

console.log('— guardar y deshacer');
run(`save=()=>calculoRamo.olvidarMemoriaDeCalculo();track=()=>{};renderHome=()=>{};renderRamo=()=>{};renderAgenda=()=>{};closeModal=()=>{};vibrar=()=>{};momentoResena=()=>{};lecturaDespuesDeNota=()=>'ok';var aviso;showToast=(t,e,a)=>{aviso={t,a};};
  armar();var antes=JSON.stringify(S.ramos);var texto='i1 cálculo 6,0\\ni2 cálculo 5,4 fue el 2 de octubre\\ntarea 3 progra 6,8\\npodcast 6,5\\nexamen física 5 de diciembre 08:30\\nlab 2 física 20 de octubre';
  anotarGuardar(leerAnotaciones(texto).items);`);
const nota=(r,c,f)=>run(`(()=>{const n=S.ramos.find(r=>r.id==='${r}').categorias.find(c=>c.id==='${c}').notas.find(${f});return n?[n.nombre,n.valor,n.fecha||null].join('|'):null;})()`);
chk('la nota va a su casilla, con su fecha',nota('calc','ci','n=>n.slot===1')==='Interrogación 2|5.4|2026-10-02',nota('calc','ci','n=>n.slot===1'));
chk('corregir conserva la nota (mismo id)',nota('calc','ci',"n=>n.id==='ci0'")==='Interrogaciones 1|6|',nota('calc','ci',"n=>n.id==='ci0'"));
chk('una lista crece con su nombre',nota('pro','pt','n=>n.valor===6.8')==='Tarea 3|6.8|',nota('pro','pt','n=>n.valor===6.8'));
chk('la fecha sola no pone nota',nota('fis','fl','n=>n.slot===1')==='Laboratorio 2||2026-10-20',nota('fis','fl','n=>n.slot===1'));
chk('y cuenta como puesta por la persona',run(`S.ramos[1].categorias[2].fecha+S.ramos[1].categorias[2].hora+S.ramos[1].categorias[2].fechaOrigen`)==='2026-12-0508:30usuario');
chk('el aviso dice cuánto guardó',run('aviso.t')==='Guardamos 4 notas y 3 fechas',run('aviso.t'));
run('aviso.a.alTocar()');
chk('«Deshacer» deja todo como estaba',run('JSON.stringify(S.ramos)===antes'),run('aviso.t'));
run(`anotarGuardar(leerAnotaciones('i2 cálculo 5,4').items);S.ramos[0].categorias[0].notas.find(n=>n.slot===1).valor=6.2;aviso.a.alTocar();`);
chk('si la nota cambió en otro lado, deshacer no la toca',nota('calc','ci','n=>n.slot===1')==='Interrogación 2|6.2|');

console.log('— hora propuesta');
run(`armar();S.ramos[0].categorias[0].notas[0].fecha='2026-09-10';S.ramos[0].categorias[0].notas[0].hora='18:30';S.ramos[0].horario=[{id:'h',dias:['V'],inicio:'08:20',fin:'09:30',sala:'A5'}];`);
chk('la de las otras interrogaciones',run(`horaPropuesta(S.ramos[0],'Interrogación 2','2026-10-23').hora`)==='18:30');
chk('si no hay, la clase de ese día',run(`horaPropuesta(S.ramos[0],'Examen','2026-10-23').texto`)==='Ese día tienes clase a las 08:20 en A5');
chk('sin clase ese día, nada',run(`horaPropuesta(S.ramos[0],'Examen','2026-10-22')`)===null);
chk('el nombre que sigue',run(`nombreNotaSiguiente(S.ramos[2],S.ramos[2].categorias[2])`)==='Tarea 3');
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
