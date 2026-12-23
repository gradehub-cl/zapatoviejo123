// Ensayo de marzo (22-12-2026): qué ve quien archiva 2026-2 con 2027-1 ya
// empezado, y qué ramos de la malla se le ofrecen. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const stub=()=>({hidden:true,style:{setProperty(){},removeProperty(){}},dataset:{},addEventListener(){},appendChild(){},closest(){return null;},classList:{_c:new Set(),add(c){this._c.add(c);},remove(c){this._c.delete(c);},contains(c){return this._c.has(c);},toggle(c,v){(v===undefined?!this._c.has(c):v)?this._c.add(c):this._c.delete(c);}},setAttribute(){},getAttribute(){return null;},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return[];},insertAdjacentHTML(){},focus(){},textContent:'',innerHTML:''});
const ids={},el=id=>ids[id]||(ids[id]=stub()),mem={};
// El reloj de la prueba: `Date` sin argumentos responde AHORA.
let AHORA=Date.parse('2027-03-03T12:00:00Z');
class Reloj extends Date{constructor(...a){a.length?super(...a):super(AHORA);}static now(){return AHORA;}}
const ctx={Date:Reloj,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},classList:stub().classList},body:stub(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v);},removeItem:k=>{delete mem[k];}},navigator:{},location:{search:'',hash:''},console,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame(){},matchMedia:()=>({matches:true}),URLSearchParams,Intl,TextEncoder};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx),json=c=>JSON.parse(run(`JSON.stringify(${c})`));
let ok=0,fail=0;const chk=(n,c)=>{c?ok++:fail++;console.log((c?'  OK   ':'  FAIL ')+n);};
const ramo=(nombre,v,x={})=>({id:'r'+nombre,nombre,creditos:6,categorias:[{id:'c',nombre:'Examen',peso:100,directNota:true,notas:v===null?[]:[{id:'n',nombre:'Examen',valor:v,peso:1}]}],...x});
const carpeta=(label,fecha,ramos)=>({id:label,label,archivedAt:Date.parse(fecha),ramos});
const estado=o=>{ctx.__e={userName:'Persona',tenant:'fen',carrera:'IC',careerSemestre:3,ramos:[],verano:null,horariosGuardados:[],tomasRamos:[],periodoRamos:null,historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo('Ramo A',5)])],...o};run('Object.assign(S,__e)');};
const plan=x=>({id:'a',nombre:'Plan A',periodo:'2027-1',manual:true,ramos:[{sigla:'TST1',nombre:'Ramo'}],bloques:[],inscritos:[],...x});
run('save=()=>{};enAppNativa=()=>true');

console.log('Semestre ya empezado, sin ramos');
estado({});
chk('3 de marzo: empezó 2027-1',run('semestreEmpezadoSinRamos()')===true);
const en=f=>{const antes=AHORA;AHORA=Date.parse(f);const r=run('semestreEmpezadoSinRamos()');AHORA=antes;return r;};
chk('en enero y febrero todavía no',!en('2027-01-10T12:00:00Z')&&!en('2027-02-27T12:00:00Z'));
chk('archivado 2027-1 en julio: 2027-2 no ha empezado',(estado({historial:[carpeta('2027-1','2027-07-12T12:00:00Z',[ramo('Ramo A',5)])]}),!en('2027-07-20T12:00:00Z'))&&en('2027-08-03T12:00:00Z'));
estado({ramos:[ramo('Ramo B',null)]});
chk('con ramos cargados no aplica',run('semestreEmpezadoSinRamos()')===false);
estado({tomasRamos:[{id:'t',fecha:'2027-03-05',hora:'10:00'}]});
chk('con una toma por delante sigue siendo tiempo de toma',run('semestreEmpezadoSinRamos()')===false&&run('tomasDisponible()')===true);

chk('en diciembre, sin ramos y con un semestre viejo cargado, no dice que empezó',(estado({historial:[{...carpeta('2025-1','2026-12-01T12:00:00Z',[ramo('Ramo A',5)]),manual:true}]}),!en('2026-12-22T12:00:00Z')));

console.log('Inicio');
estado({tomasRamos:[{id:'t',fecha:'2027-01-05',hora:'10:00'}]});
chk('quedan dos pasos: archivado y cargar',json('pasosEntreSemestres().map(p=>p.clave)').join()==='archivado,cargar');
chk('ya no pregunta por la toma de ramos',run('tomasDisponible()')===false);
chk('la acción es subir el horario',run('accionEntreSemestres().texto')==='Subir mi horario');
run('pintarEntreSemestres()');
const html=el('home-pasos').innerHTML;
chk('dice que empezó 2027-1 y no habla del próximo semestre',/Empezó 2027-1/.test(html)&&!/próximo semestre|Hacia/.test(html));
chk('una sola acción principal',(html.match(/pasos-accion/g)||[]).length===1);
estado({horariosGuardados:[plan()]});
chk('con un plan guardado, cargarlo',run('accionEntreSemestres().texto')==='Cargar mis ramos de 2027-1'&&/1 ramo de tu Plan A/.test(run('pasosEntreSemestres()[1].detalle')));
estado({horariosGuardados:[plan(),plan({id:'b',nombre:'Plan B'})]});
chk('con varios planes sin marcar, verlos',run('accionEntreSemestres().texto')==='Ver mis planes');
AHORA=Date.parse('2026-12-22T12:00:00Z');estado({});
chk('en diciembre todo sigue igual: cuatro pasos y toma',json('pasosEntreSemestres().map(p=>p.clave)').join()==='archivado,armar,inscribir,cargar'&&run('tomasDisponible()')===true);
AHORA=Date.parse('2027-03-03T12:00:00Z');

console.log('Hoja «¿Qué sigue?»');
const claves=o=>json(`opcionesSiguientePaso(${JSON.stringify(o)}).map(x=>x[0])`).join();
chk('empezado: primero cargar, al final armar',claves({conProximo:true,conMalla:true,conFoto:true,empezado:'2027-1'})==='foto,malla,agregar,proximo');
chk('sin empezar, el orden de siempre',claves({conProximo:true,conMalla:true,conFoto:true})==='proximo,foto,malla');

console.log('Ramos de la malla');
const gp='Gestión de Personas',mk='Marketing';
estado({});
chk('FEN trae los dos en 3.°',json('mallaFaltantes()').includes(gp)&&json('mallaFaltantes()').includes(mk));
estado({historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo(gp,5),ramo(mk,3)])]});
chk('el aprobado ya no se ofrece y el reprobado sí',!json('mallaFaltantes()').includes(gp)&&json('mallaFaltantes()').includes(mk));
chk('el reprobado que ya está en la lista no se repite',json('mallaParaRepetir().map(r=>r.nombre)').join()==='');
estado({historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo(gp,null)])]});
chk('sin nota final no se da por aprobado ni reprobado',json('mallaFaltantes()').includes(gp)&&!json('ramosCursadosHistorial().reprobados').length);
estado({historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo('Contabilidad',3.9,{sigla:'CON1005'}),ramo('Métodos Matemáticos II',3.94)]),carpeta('2026-1','2026-07-20T12:00:00Z',[ramo('Métodos Matemáticos I',3)])]});
chk('lo reprobado en el último semestre se ofrece aparte; lo anterior no',json('mallaParaRepetir().map(r=>r.nombre)').join()==='Contabilidad,Métodos Matemáticos II');
chk('un 3,95 final es 4,0: aprobado',(estado({historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo('Contabilidad',3.95)])]}),json('mallaParaRepetir()').length===0));
chk('no se ofrece si ya lo tiene',(estado({ramos:[ramo('Contabilidad',null)],historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo('Contabilidad',3)])]}),json('mallaParaRepetir()').length===0));
chk('electivos e internados se pueden tomar de nuevo',['Electivo I','Optativo en Ciencias','Internado Pediatría','Práctica I'].every(n=>run(`RAMO_MALLA_REPETIBLE.test(${JSON.stringify(n)})`))&&!run(`RAMO_MALLA_REPETIBLE.test('Contabilidad')`));
estado({historial:[carpeta('2026-2','2026-12-20T12:00:00Z',[ramo('Contabilidad',3,{sigla:'CON1005'})])]});
run(`_mallaList=['Contabilidad'];_mallaSel={Contabilidad:true};_mallaSiglas={Contabilidad:'CON1005'};closeModal=()=>{};showToast=()=>{};track=()=>{};confirmAddMalla()`);
chk('al repetirlo entra con su sigla, sin las notas viejas',run('S.ramos[0].sigla')==='CON1005'&&json('S.ramos[0].categorias.flatMap(c=>c.notas).filter(n=>Number.isFinite(n.valor))').length===0);

console.log(`\n${ok} OK, ${fail} FAIL`);process.exit(fail?1:0);
