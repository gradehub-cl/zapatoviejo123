// La UTEM ya se podía elegir como institución, pero sin carreras: había que
// escribirla a mano (#1445). Ahora trae las 32 de pregrado de
// utem.cl/oferta-academica/pregrado/carreras, sin malla todavía. Lo que no puede pasar: un nombre repetido,
// una carrera que prometa una malla que no existe, o que una cuenta que escribió
// su carrera a mano pierda algo al aparecer la lista.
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

const utem=run('CARRERAS_DECLARABLES.utem');
assert.ok(Array.isArray(utem),'la UTEM tiene carreras declarables');
assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='utem')"),'la UTEM se ofrece al elegir universidad');
assert.equal(utem.length,32,'las 32 de pregrado (34 fichas menos las 2 de prosecución de estudios)');
assert.equal(new Set(utem.map(c=>c.n)).size,utem.length,'sin nombres repetidos');
assert.ok(utem.every(c=>!('malla' in c)&&!('semestres' in c)&&!('alias' in c)),'ninguna trae malla: cada malla va en su propia PR');
for(const c of utem){
  assert.equal(c.n,c.n.normalize('NFC'),'nombre en NFC: '+c.n);
  assert.equal(c.n,c.n.trim(),'sin espacios de más: '+c.n);
  assert.ok(!/\s{2}/.test(c.n),'sin espacios dobles: '+c.n);
  assert.ok(!/PROSECUCI/i.test(c.n),'sin prosecución de estudios: '+c.n);
}
for(const n of ['Administración Pública','Arquitectura','Bachillerato en Ciencias de la Ingeniería','Bibliotecología y Documentación','Ingeniería Civil en Computación mención Informática'])
  assert.ok(utem.some(c=>c.n===n),'trae '+n);
assert.ok(run('carrerasDeclarables("utem")').some(c=>c.n==='Arquitectura'),'la lista llega al onboarding');

// Cuenta sintética de antes de este cambio: carrera escrita a mano que no calza
// con la lista, un ramo a mano y una nota. Normalizar no le cambia nada.
const ramo={id:'sintetico-1',nombre:'Ramo Sintético de Prueba',color:'#223C6A',creditos:null,seccion:null,origen:null,
  categorias:[{id:'cat-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota-1',nombre:'Certamen',valor:5.4,peso:1}]}],gates:[]};
const anterior=plain(ctx.normalize({tenant:'utem',carrera:null,carreraNombre:'Ing. Civil Informatica (escrita a mano)',
  onboardingDone:true,careerSemestre:3,ramos:[ramo],historial:[]}));
assert.ok(!utem.some(c=>c.n===anterior.carreraNombre),'la carrera escrita no calza con la lista');
const guardado=JSON.stringify(anterior);
ctx.anterior=anterior;
run('S=normalize(anterior)');
const despues=plain(run('S'));
assert.deepEqual(despues,JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(despues.tenant,'utem');
assert.equal(despues.carrera,null);
assert.equal(despues.carreraNombre,'Ing. Civil Informatica (escrita a mano)');
assert.equal(despues.ramos.length,1);
assert.equal(despues.ramos[0].nombre,'Ramo Sintético de Prueba');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
console.log('OK UTEM: 32 carreras declarables sin malla; la carrera escrita a mano se conserva');
