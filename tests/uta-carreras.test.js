// La UTA ya se podía elegir como institución, pero sin carreras: había que
// escribirla a mano (#1445). Ahora trae las 47 de admision.uta.cl/carrera, sin
// malla todavía; las que se dictan en Arica y en Iquique van una vez por sede.
// Lo que no puede pasar: un nombre repetido, una carrera que prometa una malla
// que no existe, o que una cuenta que escribió su carrera a mano pierda algo al
// aparecer la lista.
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
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
const plain=x=>JSON.parse(JSON.stringify(x));

const uta=run('CARRERAS_DECLARABLES.uta');
assert.ok(Array.isArray(uta),'la UTA tiene carreras declarables');
assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='uta')"),'la UTA se ofrece al elegir universidad');
assert.equal(uta.length,47,'las 47 tarjetas de «Carreras»');
assert.equal(new Set(uta.map(c=>c.n)).size,uta.length,'sin nombres repetidos');
assert.ok(uta.every(c=>!('malla' in c)&&!('semestres' in c)),'ninguna trae malla: cada malla va en su propia PR');
for(const c of uta){
  assert.equal(c.n,c.n.normalize('NFC'),'nombre en NFC: '+c.n);
  assert.equal(c.n,c.n.trim(),'sin espacios de más: '+c.n);
}
// Las ocho que se dictan en las dos sedes van una vez por sede, y ninguna queda sin sede.
for(const n of ['Derecho','Enfermería','Ingeniería Civil Eléctrica','Ingeniería Civil Industrial',
  'Kinesiología y Rehabilitación','Nutrición y Dietética','Psicología','Trabajo Social']){
  assert.ok(uta.some(c=>c.n===n+' (Arica)'),'trae '+n+' (Arica)');
  assert.ok(uta.some(c=>c.n===n+' (Iquique)'),'trae '+n+' (Iquique)');
  assert.ok(!uta.some(c=>c.n===n),n+' no va sin sede');
}
assert.equal(uta.filter(c=>/ \((Arica|Iquique)\)$/.test(c.n)).length,16,'solo esas ocho llevan sede');
for(const n of ['Medicina','Agronomía','Contador Auditor-Contador Público','Ingeniería Comercial C/M en Gestión y Comercio Exterior',
  'Pedagogía en Historia, Geografía y Ciencias Sociales'])
  assert.ok(uta.some(c=>c.n===n),'trae '+n);
assert.ok(run('carrerasDeclarables("uta")').some(c=>c.n==='Enfermería (Iquique)'),'la lista llega al onboarding');

// Cuenta sintética de antes de este cambio: carrera escrita a mano que no calza
// con la lista, un ramo a mano y una nota. Normalizar no le cambia nada.
const ramo={id:'sintetico-1',nombre:'Ramo Sintético de Prueba',color:'#223C6A',creditos:null,seccion:null,origen:null,
  categorias:[{id:'cat-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota-1',nombre:'Certamen',valor:5.4,peso:1}]}],gates:[]};
const anterior=plain(ctx.normalize({tenant:'uta',carrera:null,carreraNombre:'Enfermeria Iquique (escrita a mano)',
  onboardingDone:true,careerSemestre:3,ramos:[ramo],historial:[]}));
assert.ok(!uta.some(c=>c.n===anterior.carreraNombre),'la carrera escrita no calza con la lista');
const guardado=JSON.stringify(anterior);
ctx.anterior=anterior;
run('S=normalize(anterior)');
const despues=plain(run('S'));
assert.deepEqual(despues,JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(despues.tenant,'uta');
assert.equal(despues.carrera,null);
assert.equal(despues.carreraNombre,'Enfermeria Iquique (escrita a mano)');
assert.equal(despues.ramos.length,1);
assert.equal(despues.ramos[0].nombre,'Ramo Sintético de Prueba');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
console.log('OK UTA: 47 carreras declarables sin malla; la carrera escrita a mano se conserva');
