// La UNAP ya se podía elegir como institución, pero sin carreras: había que
// escribirla a mano (#1445). Ahora trae las 37 de «Oferta Académica PREGRADO» de
// admisionunap.cl (32 de la Casa Central y 5 de la Sede Victoria), sin malla
// todavía. Lo que no puede pasar: un nombre repetido, una carrera que prometa una
// malla que no existe, o que una cuenta que escribió su carrera a mano pierda
// algo al aparecer la lista.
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

const unap=run('CARRERAS_DECLARABLES.unap');
assert.ok(Array.isArray(unap),'la UNAP tiene carreras declarables');
assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='unap')"),'la UNAP se ofrece al elegir universidad');
assert.equal(unap.length,37,'las 37 fichas de Oferta Académica PREGRADO');
assert.equal(new Set(unap.map(c=>c.n)).size,unap.length,'sin nombres repetidos');
assert.ok(unap.every(c=>!('malla' in c)&&!('semestres' in c)),'ninguna trae malla: cada malla va en su propia PR');
for(const c of unap){
  assert.equal(c.n,c.n.normalize('NFC'),'nombre en NFC: '+c.n);
  assert.equal(c.n,c.n.trim(),'sin espacios de más: '+c.n);
  assert.ok(!/\s{2}/.test(c.n),'sin espacios dobles: '+c.n);
}
const victoria=unap.filter(c=>c.n.endsWith(' – Victoria'));
assert.equal(victoria.length,5,'las cinco de la Sede Victoria llevan la sede');
for(const n of ['Enfermería','Derecho','Medicina','Enfermería – Victoria','Ingeniería Comercial con Mención Gestión Estratégica – Victoria'])
  assert.ok(unap.some(c=>c.n===n),'trae '+n);
assert.ok(run('carrerasDeclarables("unap")').some(c=>c.n==='Enfermería – Victoria'),'la lista llega al onboarding');

// Cuenta sintética de antes de este cambio: carrera escrita a mano que no calza
// con la lista, un ramo a mano y una nota. Normalizar no le cambia nada.
const ramo={id:'sintetico-1',nombre:'Ramo Sintético de Prueba',color:'#223C6A',creditos:null,seccion:null,origen:null,
  categorias:[{id:'cat-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota-1',nombre:'Certamen',valor:5.4,peso:1}]}],gates:[]};
const anterior=plain(ctx.normalize({tenant:'unap',carrera:null,carreraNombre:'Enfermeria Victoria (escrita a mano)',
  onboardingDone:true,careerSemestre:3,ramos:[ramo],historial:[]}));
assert.ok(!unap.some(c=>c.n===anterior.carreraNombre),'la carrera escrita no calza con la lista');
const guardado=JSON.stringify(anterior);
ctx.anterior=anterior;
run('S=normalize(anterior)');
const despues=plain(run('S'));
assert.deepEqual(despues,JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(despues.tenant,'unap');
assert.equal(despues.carrera,null);
assert.equal(despues.carreraNombre,'Enfermeria Victoria (escrita a mano)');
assert.equal(despues.ramos.length,1);
assert.equal(despues.ramos[0].nombre,'Ramo Sintético de Prueba');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
console.log('OK UNAP: 37 carreras declarables sin malla; la carrera escrita a mano se conserva');
