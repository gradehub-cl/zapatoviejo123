// Importar fechas (calendario .ics, Canvas, FEN, Webcursos) a una evaluación
// de varias casillas que todavía no tiene notas: cada fecha va a su casilla.
// Antes «Control 2» caía en el Control 1 ya escrito, o en todo el grupo.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},value:'',innerHTML:'',textContent:'',dataset:{}};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:stub,body:stub,querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
const ramo=(notas,extra={})=>({id:'r',nombre:'Ramo Sintético',categorias:[{id:'c',nombre:'Controles',peso:40,slots:3,notas,...extra},{id:'e',nombre:'Examen',peso:60,notas:[]}]});
const poner=r=>run('S.ramos=['+JSON.stringify(r)+']');
const ahora='new Date("2026-10-01T12:00:00Z")';
const tareas=n=>JSON.stringify(n.map(([name,d])=>({name,due_at:d+'T15:00:00Z'})));
const proponer=l=>json(`resumenFechasCanvas(${tareas(l)},S.ramos[0],${ahora}).propuestas`);

// Con el Control 1 ya escrito, el 2 va a su casilla vacía.
poner(ramo([{id:'n1',nombre:'Control 1',valor:6,peso:1,slot:0}]));
const antes=run('JSON.stringify(S.ramos)');
let p=proponer([['Control 2','2026-10-20'],['Control 3','2026-10-27'],['Control 9','2026-11-03']]);
assert.deepEqual(p.map(x=>x.target),['r|c|@canvas-slot-1','r|c|@canvas-slot-2',null],'cada control a su casilla; el 9 no existe y no se adivina');
assert.equal(run('JSON.stringify(S.ramos)'),antes,'proponer no crea casillas');
ctx.p=p;
assert.equal(run('aplicarPropuestasIcs(p)'),2);
let c=json('S.ramos[0].categorias[0]');
assert.equal(c.fecha,undefined,'el grupo entero no recibe la fecha');
assert.deepEqual(c.notas.map(n=>[n.slot,n.nombre,n.valor,n.fecha||null]),[[0,'Control 1',6,null],[1,'Control 2',null,'2026-10-20'],[2,'Control 3',null,'2026-10-27']]);
assert(!c.notas.some(n=>String(n.id).startsWith('@')),'la casilla creada lleva id propio');
// La nota final no cambia: una casilla con fecha sigue pendiente.
poner(ramo([{id:'n1',nombre:'Control 1',valor:6,peso:1,slot:0}]));
const nota=run('JSON.stringify(ramoAvg(S.ramos[0]))');
run('aplicarPropuestasIcs(p)');
assert.equal(run('JSON.stringify(ramoAvg(S.ramos[0]))'),nota,'poner una fecha no mueve el promedio');

// Sin ninguna nota: antes solo entraba la primera, y al grupo.
poner(ramo([]));
p=proponer([['Control 1','2026-10-13'],['Control 2','2026-10-20'],['Examen','2026-12-01']]);
assert.deepEqual(p.map(x=>x.target),['r|c|@canvas-slot-0','r|c|@canvas-slot-1','r|e|']);
// Un nombre sin número sigue yendo al grupo, como antes.
assert.equal(proponer([['Controles','2026-10-13']])[0].target,'r|c|');

// Archivo .ics (Webcursos, Aula USM): mismo destino y se puede elegir a mano.
const ics='BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:a\r\nDTSTART;VALUE=DATE:20261020\r\nSUMMARY:Control 2 — Ramo Sintético\r\nEND:VEVENT\r\nEND:VCALENDAR';
ctx.ics=ics;
assert.equal(json('prepararImportacionIcs(ics)')[0].target,'r|c|@canvas-slot-1');
assert.match(run(`opcionesDestinoIcs('',new Set(),'r')`),/>Control 3<\/option>/);

// Webcursos: el curso viene en CATEGORIES y el título no trae el ramo. Al
// elegir el ramo una vez, cada entrega del curso queda en su evaluación.
const ev=(uid,titulo,dia)=>`BEGIN:VEVENT\r\nUID:${uid}\r\nDTSTART;VALUE=DATE:202610${dia}\r\nSUMMARY:${titulo}\r\nCATEGORIES:4182-S-ECO123-3-2-2026\r\nEND:VEVENT\r\n`;
ctx.moodle='BEGIN:VCALENDAR\r\nPRODID:-//Moodle Pty Ltd//NONSGML Moodle Version 2024100700//EN\r\n'
  +ev('a','Vencimiento de Control 1','13')+ev('b','Control 2 cierra','20')+ev('c','Control 3 abre','21')+ev('d','Vencimiento de Lectura','22')+'END:VCALENDAR';
run('icsImportDraft=prepararImportacionIcs(moodle);redibujarRevisionIcs=()=>{};');
assert.deepEqual(json('icsImportDraft.map(x=>x.target)'),[null,null,null,null]);
run(`asignarRamoIcs(0,'r')`);
assert.deepEqual(json('icsImportDraft.map(x=>[x.ramoId,x.target])'),[['r','r|c|@canvas-slot-0'],['r','r|c|@canvas-slot-1'],['r',null],['r',null]],'lo que abre y lo que no calza se elige a mano');
run(`asignarRamoIcs(0,'')`);
assert.equal(run('icsImportDraft[0].target'),null,'sin ramo no hay evaluación');

// Quien le quitó la fecha al grupo no recibe casillas nuevas; una casilla sola tampoco.
poner(ramo([],{fechaQuitada:true}));assert.equal(run(`casillasVaciasIcs(S.ramos[0],S.ramos[0].categorias[0]).length`),0);
assert.equal(run(`casillasVaciasIcs(S.ramos[0],S.ramos[0].categorias[1]).length`),0);
console.log('PASS fechas en casillas vacías');
