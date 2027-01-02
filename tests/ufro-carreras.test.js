// La UFRO ya se podía elegir como institución, pero sin carreras: había que
// escribirla a mano (#1445). Ahora trae las 45 de admision.ufro.cl/carreras-temuco
// con ficha propia (las mallas se prueban en
// mallas-regionales.test.js). Lo que no puede pasar: un nombre repetido,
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

const ufro=run('CARRERAS_DECLARABLES.ufro');
assert.ok(Array.isArray(ufro),'la UFRO tiene carreras declarables');
assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='ufro')"),'la UFRO se ofrece al elegir universidad');
// A esas se suman las opciones por plan nuevo y por mención, que traen su malla.
const extra=ufro.filter(c=>/\(plan 20\d\d\)$|^Pedagogía en Ciencias mención /.test(c.n));
assert.equal(ufro.length-extra.length,45,'las 45 de Carreras Temuco con ficha 200');
assert.equal(extra.length,12,'9 planes nuevos y 3 menciones de Pedagogía en Ciencias');
for(const c of extra)assert.ok(c.malla,c.n+' existe solo porque trae su malla');
assert.equal(new Set(ufro.map(c=>c.n)).size,ufro.length,'sin nombres repetidos');
for(const c of ufro){
  assert.equal(c.n,c.n.normalize('NFC'),'nombre en NFC: '+c.n);
  assert.equal(c.n,c.n.trim(),'sin espacios de más: '+c.n);
}
for(const n of ['Enfermería','Derecho','Agronomía','Plan Común Ingeniería Civil','Bachillerato en Ciencias Sociales','Contador Público y Auditor','Pedagogía en Ciencias Mención Biología, Química o Física'])
  assert.ok(ufro.some(c=>c.n===n),'trae '+n);
assert.ok(run('carrerasDeclarables("ufro")').some(c=>c.n==='Enfermería'),'la lista llega al onboarding');
assert.equal(run('carrerasDeclarables("ufro")').length,ufro.length,'el onboarding recibe la lista entera');
assert.ok(!ufro.some(c=>/^T[eé]cnic/i.test(c.n)),'las técnicas de Pucón (ficha 404) no entran');

// Cuenta sintética de antes de este cambio: carrera escrita a mano que no calza
// con la lista, un ramo a mano y una nota. Normalizar no le cambia nada.
const ramo={id:'sintetico-1',nombre:'Ramo Sintético de Prueba',color:'#223C6A',creditos:null,seccion:null,origen:null,
  categorias:[{id:'cat-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota-1',nombre:'Certamen',valor:5.4,peso:1}]}],gates:[]};
const anterior=plain(ctx.normalize({tenant:'ufro',carrera:null,carreraNombre:'Tecnico en Turismo Pucon (escrita a mano)',
  onboardingDone:true,careerSemestre:3,ramos:[ramo],historial:[]}));
assert.ok(!ufro.some(c=>c.n===anterior.carreraNombre),'la carrera escrita no calza con la lista');
const guardado=JSON.stringify(anterior);
ctx.anterior=anterior;
run('S=normalize(anterior)');
const despues=plain(run('S'));
assert.deepEqual(despues,JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(despues.tenant,'ufro');
assert.equal(despues.carrera,null);
assert.equal(despues.carreraNombre,'Tecnico en Turismo Pucon (escrita a mano)');
assert.equal(despues.ramos.length,1);
assert.equal(despues.ramos[0].nombre,'Ramo Sintético de Prueba');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
console.log('OK UFRO: 45 carreras declarables; la carrera escrita a mano se conserva');
