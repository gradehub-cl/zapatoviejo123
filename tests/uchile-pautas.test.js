// Pautas de primer semestre de la Facultad de Medicina de la U. de Chile
// (src/data/uchile-pautas.js): que sumen 100, digan de dónde salen, lleguen solo
// a su carrera y que sus mínimos y eximiciones hagan lo que dice el programa.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),
    head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','mallas-uchile.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),J=JSON.stringify;
run("S.tenant='fen'");

const P=run('PRESETS_UCHILE'),mallas=run('CURSOS_MALLA_UCHILE');
const fuente=fs.readFileSync(raiz+'src/data/uchile-pautas.js','utf8');
const doc=fs.readFileSync(raiz+'docs/mallas-uchile.md','utf8');
assert.equal(Object.keys(P).length,13,'ocho carreras, Tecnología Médica con sus cinco menciones');
let total=0;const codigos=new Set();
for(const carrera of Object.keys(P))for(const [nombre,p] of Object.entries(P[carrera])){
  const que=`${carrera} · ${nombre}`;total++;
  const curso=mallas[carrera][1].find(([n])=>n===nombre);
  assert.ok(curso,que+': es de su primer semestre, con el mismo nombre');
  assert.equal(Math.round(p.evals.reduce((s,e)=>s+e[1],0)*1e6)/1e6,100,que+' suma 100');
  assert.equal(p.periodo,'2026-1',que);
  const codigo=p.reglasDelCurso[0].match(/^Programa ([A-Z]{3}\d{4,5}) /)[1];codigos.add(codigo);
  assert.ok(fuente.includes(`nm_web.php?curso=${codigo}&periodof=2026.1`),que+': dirección del programa');
  assert.match(doc,new RegExp('`'+codigo+'` \\| [^|]+\\| `[0-9a-f]{64}`'),que+': huella de la fuente en docs');
  // Un nombre mal escrito en una regla la apagaría en silencio.
  const nombres=new Set(p.evals.map(e=>e[0]));
  const citados=[...(p.grupos||[]),...(p.reprobarPorCantidad||[])].flatMap(g=>g.evals||[])
    .concat(p.eximicion?[p.eximicion.evaluacion,...p.eximicion.segun,...(p.eximicion.minimos||[]).flatMap(m=>m.evaluaciones)]:[]);
  for(const n of citados)assert.ok(nombres.has(n),que+': «'+n+'» existe en la pauta');
  for(const n of (p.reprobarPorCantidad||[]).flatMap(q=>q.grupos||[]))assert.ok(p.grupos.some(x=>x.nombre===n),que+': la parte «'+n+'» existe');
  const r=run(`presetRamo(${J(nombre)},'fen',${J(carrera)})`);
  assert.ok(r,que+' se carga');
  assert.equal(run(`findPresetName(${J(nombre.toUpperCase())},'fen',${J(carrera)})`),nombre);
  assert.equal(r.gates.length,(p.grupos||[]).length+(p.reprobarPorCantidad||[]).length+p.evals.filter(e=>e[2]&&e[2].min).length,que+': llegan sus mínimos');
  // Con examen, la presentación pesa 70%.
  const examen=p.evals.find(e=>e[0]==='Examen');
  if(examen)assert.equal(examen[1],30,que);else assert.equal(p.eximicion,undefined,que);
}
assert.equal(total,70);
assert.equal(codigos.size,38,'38 programas');

// El mismo nombre es otro curso en cada carrera, y ninguno se cruza con la FEN.
const pesos=c=>J(run(`presetRamo('Química general y orgánica','fen',${J(c)}).categorias.map(c=>c.peso)`));
assert.equal(new Set(['UCH-MEDICINA','UCH-ENFERMERIA','UCH-KINESIOLOGIA','UCH-FONOAUDIOLOGIA','UCH-TECMED'].map(pesos)).size,5);
assert.equal(run("presetRamo('Química general y orgánica','fen','IC')"),null);
assert.equal(run("presetRamo('Química general y orgánica','fen',null)"),null);
assert.equal(run("presetRamo('Química general y orgánica','uc','UCH-MEDICINA')"),null);
for(const n of run('Object.keys(PRESETS_FEN)'))assert.equal(run(`findPresetName(${J(n)},'fen','UCH-DERECHO')`),null,'los programas FEN no llegan a otra facultad: '+n);
assert.equal(run("findPresetName('Inglés I','fen','UCH-MEDICINA')"),null,'el nivel de inglés no está identificado');

// Ramos armados desde su pauta, con notas sintéticas.
const ramo=(nombre,carrera,notas)=>{
  ctx.args=[nombre,carrera];
  const p=run("presetRamo(args[0],'fen',args[1])");
  const r={id:'r',nombre,origen:{tenant:'fen',carrera},categorias:p.categorias,gates:p.gates};
  let k=0;
  for(const c of r.categorias){
    const v=Object.prototype.hasOwnProperty.call(notas,c.nombre)?notas[c.nombre]:notas.resto;
    if(v===undefined||v===null)continue;
    c.notas=Array.from({length:c.slots||1},(_,slot)=>({id:'n'+(++k),nombre:c.nombre,valor:Array.isArray(v)?v[slot]:v,peso:1,...(c.slots>1?{slot}:{})}));
  }
  ctx.r=r;run('S.ramos=[r]');return r;
};
const final=()=>run('notaFinalOficial(ramoAvg(r))'),aprueba=()=>run('notaAprobadaRamo(r,ramoAvg(r))');

// Medicina, Química: 70/30 y eximición desde 5,5 sin nada bajo 4,0.
ramo('Química general y orgánica','UCH-MEDICINA',{resto:5.5,Examen:null});
assert.equal(run('estadoEximicion(r).activa'),true);assert.equal(final(),5.5);
ramo('Química general y orgánica','UCH-MEDICINA',{resto:5.4,Examen:null});
assert.equal(run('estadoEximicion(r).activa'),false,'5,4 no se exime');
ramo('Química general y orgánica','UCH-MEDICINA',{'Certamen 1':3.9,resto:7,Examen:null});
assert.equal(run('estadoEximicion(r).activa'),false,'un certamen bajo 4,0 quita la eximición');
ramo('Química general y orgánica','UCH-MEDICINA',{resto:3.4,Examen:7});
assert.equal(final(),3.4,'bajo 3,5 de presentación el examen no cuenta');
ramo('Química general y orgánica','UCH-MEDICINA',{resto:4,Examen:null});
assert.ok(run('notaNecesaria(r,4)')>=3.8,'con 4,0 de presentación falta cerca de un 4,0');

// Kinesiología, Química: examen reprobatorio.
ramo('Química general y orgánica','UCH-KINESIOLOGIA',{resto:6,Examen:3});
assert.equal(final(),3.9);assert.equal(aprueba(),false,'un 3,0 en el examen reprueba aunque el promedio sea 5,1');
ramo('Química general y orgánica','UCH-KINESIOLOGIA',{resto:4.5,Examen:null});
assert.ok(run('notaNecesaria(r,4)')>=3.95-1e-9,'nunca pide menos que el mínimo del examen');
// Medicina, Matemáticas: el programa no dice que sea reprobatorio y se avisa.
ramo('Matemáticas','UCH-MEDICINA',{resto:4.9,Examen:3});
assert.equal(final(),4.3);
assert.ok(run('reglasNoCalculadas(r)').some(t=>/no dice si el examen es reprobatorio/.test(t)));

// Enfermería, Química: certámenes y controles se aprueban por separado, con 4,00.
const controles='Controles de seminarios, talleres y trabajo práctico';
ramo('Química general y orgánica','UCH-ENFERMERIA',{resto:3.96,[controles]:7});
assert.equal(final(),3.9);
ramo('Química general y orgánica','UCH-ENFERMERIA',{resto:4,[controles]:7});
assert.equal(final(),4.9);
// Kinesiología, Histología: un certamen entre 3,50 y 3,99; dos, o uno bajo 3,50, no.
const h=(a,b,c)=>{ramo('Histología y embriología','UCH-KINESIOLOGIA',{'Certamen teórico-práctico 1':a,'Certamen teórico-práctico 2':b,'Certamen teórico-práctico 3':c,resto:6});return aprueba();};
assert.equal(h(3.6,5,5),true);assert.equal(h(3.6,3.9,6),false);assert.equal(h(3.4,6,6),false);
// Medicina, persona y sociedad: 4,0 sin aproximar.
ramo('Medicina, persona y sociedad','UCH-MEDICINA',{'Certamen 1':4,'Certamen 2':4,resto:3.92});
assert.equal(aprueba(),false,'3,96 no alcanza');
// Tecnología Médica, Física: una unidad en 3,9 se compensa, en 3,0 no.
const f=u1=>{ramo('Física I','UCH-TECMED-MORFO',{'Certamen Unidad 1':u1,'Controles de seminario Unidad 1':u1,'Trabajo práctico Unidad 1':u1,resto:5});return aprueba();};
assert.equal(f(3.9),true);assert.equal(f(3),false);
// Una condición que la app no puede ver se confirma a mano.
ramo('Demografía y epidemiología','UCH-OBSTETRICIA',{resto:6,Examen:null});
assert.equal(run('estadoEximicion(r).activa'),false);assert.equal(run('estadoEximicion(r).puedeConfirmar'),true);

// Una cuenta que ya tenía el ramo con sus propias ponderaciones las conserva.
ctx.r={id:'r',nombre:'Matemáticas',origen:{tenant:'fen',carrera:'UCH-MEDICINA'},gates:[],
  categorias:[{id:'a',nombre:'Pruebas',peso:60,directNota:true,notas:[{id:'x',nombre:'Pruebas',valor:5,peso:1}]},{id:'b',nombre:'Examen',peso:40,directNota:true,notas:[]}]};
const antes=J(ctx.r.categorias);run('S.ramos=[r];normalize(S)');
assert.equal(J(run('S.ramos[0].categorias').map(c=>[c.nombre,c.peso,c.notas.map(n=>n.valor)])),J(JSON.parse(antes).map(c=>[c.nombre,c.peso,c.notas.map(n=>n.valor)])));
assert.equal(run('estadoEximicion(S.ramos[0])'),null,'ni recibe la eximición de una pauta que no es la suya');
console.log(`OK pautas de Medicina U. de Chile: ${total} ramos, ${codigos.size} programas`);
