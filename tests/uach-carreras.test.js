// La UACh: Derecho y el resto de su oferta de pregrado, con malla y siglas en
// mallas-uach.js (las reglas comunes van en mallas-regionales). Lo que no puede pasar:
// que la carrera prometa una malla que no está, que la malla traiga optativos o
// el examen de licenciatura como si fueran ramos, o que el archivo no se pida al
// elegirla.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const scripts=[];
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),
    head:{appendChild:s=>scripts.push(s)},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);

// El archivo se pide al elegir la UACh, antes de tener la malla en memoria.
run("cargarMallasUC('uach')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-uach\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-uach.js','utf8'),ctx);
const MA=run('MALLAS_UACH_EXTRA'),uach=run('CARRERAS_DECLARABLES.uach');

assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='uach')"),'la UACh se ofrece al elegir universidad');
// Las 66 opciones de la lista de admisión (#1445) más 12 por mención o título.
assert.equal(uach.length,66+12,'las 66 de admisión más las menciones');
assert.equal(uach[0].n,'Derecho','Derecho sigue primero');
assert.equal(uach[0].malla,'UACH-DERECHO');
assert.equal(uach.filter(c=>!c.malla).map(c=>c.n).join('|'),'Interpretación Musical Superior','la única sin malla mezcla un plan por instrumento');
assert.equal(new Set(uach.map(c=>c.n)).size,uach.length,'sin nombres repetidos');
for(const c of uach){
  assert.equal(c.n,c.n.normalize('NFC'),'nombre en NFC: '+c.n);
  assert.equal(c.n,c.n.trim(),'sin espacios de más: '+c.n);
}
assert.ok(!uach.some(c=>/^Derecho ./.test(c.n)),'sin «Derecho – Puerto Montt»: las dos sedes comparten plan');
for(const n of ['Psicología','Psicología – Puerto Montt','Medicina – Osorno','Ingeniería en Conservación de Recursos Naturales – Ingeniería Forestal'])
  assert.ok(uach.some(c=>c.n===n),'trae '+n);
assert.equal(uach.filter(c=>c.n.endsWith(' – Puerto Montt')).length,23);
assert.ok(run('carrerasDeclarables("uach")').some(c=>c.n==='Kinesiología'),'la lista llega al onboarding');

// Cuentas sintéticas de antes del cambio. Normalizar no les cambia nada: ni la
// que eligió Derecho ni la que escribió su carrera a mano.
const plain=x=>JSON.parse(JSON.stringify(x));
const ramo={id:'sintetico-1',nombre:'Ramo Sintético de Prueba',color:'#223C6A',creditos:null,seccion:null,origen:null,
  categorias:[{id:'cat-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota-1',nombre:'Certamen',valor:5.4,peso:1}]}],gates:[]};
const aMano=plain(ctx.normalize({tenant:'uach',carrera:null,carreraNombre:'Kinesiologia Valdivia (escrita a mano)',
  onboardingDone:true,careerSemestre:3,ramos:[ramo],historial:[]}));
assert.ok(!uach.some(c=>c.n===aMano.carreraNombre),'la carrera escrita no calza con la lista');
const guardado=JSON.stringify(aMano);
ctx.anterior=aMano;
run('S=normalize(anterior)');
const despues=plain(run('S'));
assert.deepEqual(despues,JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(despues.carreraNombre,'Kinesiologia Valdivia (escrita a mano)');
assert.equal(despues.ramos[0].nombre,'Ramo Sintético de Prueba');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
const conDerecho=plain(ctx.normalize({tenant:'uach',carrera:'Derecho',onboardingDone:true,careerSemestre:2,ramos:[ramo],historial:[]}));
const guardadoDerecho=JSON.stringify(conDerecho);
ctx.anterior=conDerecho;
run('S=normalize(anterior)');
assert.deepEqual(plain(run('S')),JSON.parse(guardadoDerecho),'la cuenta con Derecho no cambia');
assert.equal(run("S.carrera"),'Derecho');
assert.equal(run("(carrerasDeclarables('uach').find(c=>c.n===S.carrera)||{}).malla"),'UACH-DERECHO','y sigue con su malla');

const m=MA['UACH-DERECHO'],todos=Object.values(m).flat();
assert.equal(Object.keys(m).join(),'1,2,3,4,5,6,7,8,9','nueve semestres con ramos: el 10° es solo el examen de licenciatura');
assert.equal(todos.length,51,'58 casilleros menos 6 optativos y el examen de licenciatura');
assert.equal(new Set(todos).size,todos.length,'sin repetidos');
for(const r of todos)assert.doesNotMatch(r,/^(optativo|examen de licenciatura)|\*/i,'no es un ramo: '+r);
for(const r of ['Educación Física y Salud','Redacción de Contratos','Pasantía Profesional','Teoría del Delito, del Sujeto Responsable y de la Pena'])assert.ok(todos.includes(r),'trae '+r);
assert.ok(m[6].includes('Redacción de Instrumentos Administrativos'),'en 6°, como la página y la malla; su programa dice 7°');

// Cada ramo del plan oficial trae su sigla, y solo esos.
const SI=run('SIGLAS_UACH_EXTRA');
assert.deepEqual([...Object.keys(SI)].sort(),[...Object.keys(MA)].sort(),'siglas para cada malla');
for(const [cod,sig] of Object.entries(SI)){
  const ramos=Object.values(MA[cod]).flat();
  assert.deepEqual([...Object.keys(sig)].sort(),[...ramos].sort(),cod+': una sigla por ramo');
  for(const [n,x] of Object.entries(sig))assert.match(x,/^[A-Z]{3,5} ?\d{2,3}[A-Z]?$/,cod+': '+n);
}
assert.equal(run("siglasExtraDe('uach')['UACH-DERECHO']['Acto Jurídico']"),SI['UACH-DERECHO']['Acto Jurídico']);

// El cargador encuentra la malla y solo en la UACh.
assert.ok(run("mallaDeCarrera('uach','UACH-DERECHO')[3].includes('Acto Jurídico')"));
assert.equal(run("mallaDeCarrera('pucv','UACH-DERECHO')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('uach','UDD-DERECHO')"),null,'ni recibe el Derecho de otra');
assert.equal(Object.keys(run("carrerasFor('uach')")).length,0,'la UACh no hereda carreras de la FEN');
console.log('OK UACh: '+uach.length+' carreras; '+Object.keys(MA).length+' mallas con siglas, carga diferida y sin cruces');
