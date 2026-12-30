// La UdeC ya se podía elegir como institución, pero sin carreras: había que
// escribirla a mano (auditoría de #1376, cuenta 5, Enfermería UdeC). Ahora trae
// las 92 de admision.udec.cl/carreras-udec; Enfermería, Derecho, Psicología,
// Medicina, Odontología e Ingeniería Comercial traen malla. Lo que no puede pasar: un nombre repetido, una carrera que
// prometa una malla que no existe, o que una cuenta que escribió su carrera a
// mano pierda algo al aparecer la lista.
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

const udec=run('CARRERAS_DECLARABLES.udec');
assert.ok(Array.isArray(udec),'la UdeC tiene carreras declarables');
assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='udec')"),'la UdeC se ofrece al elegir universidad');
assert.equal(udec.length,92,'74 de Concepción, 7 de Chillán y 11 de Los Ángeles');
assert.equal(new Set(udec.map(c=>c.n)).size,udec.length,'sin nombres repetidos');
// Cada malla va en su propia PR: Enfermería, Derecho, Psicología, Medicina, Odontología e Ingeniería Comercial (Concepción), probadas en udec-mallas.test.js.
assert.deepEqual([...udec.filter(c=>'malla' in c).map(c=>c.n)],['Derecho','Enfermería','Ingeniería Comercial','Medicina','Odontología','Psicología'],'solo Derecho, Enfermería, Ingeniería Comercial, Medicina, Odontología y Psicología de Concepción traen malla');
for(const c of udec){
  assert.equal(c.n,c.n.normalize('NFC'),'nombre en NFC: '+c.n);
  assert.equal(c.n,c.n.trim(),'sin espacios de más: '+c.n);
}
for(const n of ['Enfermería','Enfermería – Chillán','Enfermería – Los Ángeles','Ingeniería Civil – Primer Año Común','Medicina'])
  assert.ok(udec.some(c=>c.n===n),'trae '+n);
assert.equal(udec.filter(c=>/ – Chillán$/.test(c.n)).length,7);
assert.equal(udec.filter(c=>/ – Los Ángeles$/.test(c.n)).length,11);
assert.ok(run('carrerasDeclarables("udec")').some(c=>c.n==='Enfermería'),'la lista llega al onboarding');

// Cuenta sintética de antes de este cambio: carrera escrita a mano que no calza
// con la lista, un ramo a mano y una nota. Normalizar no le cambia nada.
const ramo={id:'sintetico-1',nombre:'Cuidados Básicos Sintéticos',color:'#223C6A',creditos:null,seccion:null,origen:null,
  categorias:[{id:'cat-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota-1',nombre:'Certamen',valor:5.4,peso:1}]}],gates:[]};
const anterior=plain(ctx.normalize({tenant:'udec',carrera:null,carreraNombre:'Enfermeria plan especial (escrita a mano)',
  onboardingDone:true,careerSemestre:3,ramos:[ramo],historial:[]}));
assert.ok(!udec.some(c=>c.n===anterior.carreraNombre),'la carrera escrita no calza con la lista');
const guardado=JSON.stringify(anterior);
ctx.anterior=anterior;
run('S=normalize(anterior)');
const despues=plain(run('S'));
assert.deepEqual(despues,JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(despues.tenant,'udec');
assert.equal(despues.carrera,null);
assert.equal(despues.carreraNombre,'Enfermeria plan especial (escrita a mano)');
assert.equal(despues.ramos.length,1);
assert.equal(despues.ramos[0].nombre,'Cuidados Básicos Sintéticos');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
console.log('OK UdeC: 92 carreras declarables, seis con malla; la carrera escrita a mano se conserva');
