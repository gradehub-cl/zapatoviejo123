// La UDP tiene malla en una carrera, Informática y Telecomunicaciones, en sus dos
// planes (mallas-udp.js). Lo que no puede pasar: que una opción prometa una
// malla que no está, que los planes se mezclen, que la malla traiga electivos,
// formación general o pasantías como si fueran ramos, o que el archivo no se
// pida al elegir la UDP.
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

// El archivo se pide al elegir la UDP, antes de tener la malla en memoria.
run("cargarMallasUC('udp')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-udp\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-udp.js','utf8'),ctx);
const MA=run('MALLAS_UDP_EXTRA'),udp=run('CARRERAS_DECLARABLES.udp');

// Las 47 carreras que ya estaban siguen, con el mismo nombre y sin malla.
const conMalla=udp.filter(c=>c.malla),sinMalla=udp.filter(c=>!c.malla);
assert.equal(sinMalla.length,47);
for(const n of ['Derecho','Ingeniería Civil Industrial','Ingeniería Civil en Ciencia de Datos e Inteligencia Artificial','Medicina'])
  assert.ok(sinMalla.some(c=>c.n===n),'sigue '+n);
assert.equal(new Set(udp.map(c=>c.n)).size,udp.length,'sin nombres repetidos');

// Informática y Telecomunicaciones: una opción por plan, cada una con su malla.
assert.equal(conMalla.map(c=>c.n).join(' | '),
  'Ingeniería Civil en Informática y Telecomunicaciones (malla 2026) | Ingeniería Civil en Informática y Telecomunicaciones (malla 2020)');
assert.equal(Object.keys(MA).sort().join(),conMalla.map(c=>c.malla).sort().join(),'las mallas que declaran las carreras, ni una más');
assert.equal(run("carrerasDeclarables('udp').filter(c=>coincideBusquedaCarrera(c,normName('telecomunicaciones'))).map(c=>c.malla).join()"),'UDP-EIT-2020,UDP-EIT-2026','la búsqueda ofrece los dos planes');
assert.equal(run("carrerasDeclarables('udp').slice(0,2).every(c=>c.malla)"),true,'y son las primeras de la lista, como toda carrera con malla');

const forma={'UDP-EIT-2026':[5,4,5,6,5,6,4,4,3,1],'UDP-EIT-2020':[5,4,5,6,5,5,4,5,3,1]};
for(const [cod,porSem] of Object.entries(forma)){
  const m=MA[cod],todos=Object.values(m).flat();
  assert.equal(Object.keys(m).join(),'1,2,3,4,5,6,7,8,9,10',cod+': diez semestres; el 11° es solo la titulación');
  assert.equal(Object.values(m).map(s=>s.length).join(),porSem.join(),cod+': ramos por semestre, como la página y el folleto');
  assert.equal(todos.length,43);
  assert.equal(new Set(todos).size,todos.length,cod+': sin repetidos');
  for(const r of todos)assert.doesNotMatch(r,/electivo|formaci[oó]n general|pasant[ií]a|pr[aá]ctica|titulaci[oó]n/i,'no es un ramo con nota: '+r);
}
// Los planes no se mezclan: cada uno trae los ramos que el otro no tiene.
const m26=MA['UDP-EIT-2026'],m20=MA['UDP-EIT-2020'],t26=Object.values(m26).flat(),t20=Object.values(m20).flat();
for(const r of ['Introducción al Álgebra','Cálculo en Varias Variables','Big Data','Inteligencia Artificial Avanzada','Inglés General I'])
  assert.ok(t26.includes(r)&&!t20.includes(r),'solo en la malla 2026: '+r);
for(const r of ['Álgebra y Geometría','Cálculo III','Bases de Datos Avanzadas','Ingeniería de Software','Contabilidad y Costos','Inglés I'])
  assert.ok(t20.includes(r)&&!t26.includes(r),'solo en la malla 2020: '+r);
assert.ok(m26[7].includes('Inteligencia Artificial')&&m20[8].includes('Inteligencia Artificial'),'Inteligencia Artificial: 7° en 2026, 8° en 2020');
assert.ok(m26[6].includes('Introducción a la Economía')&&m20[8].includes('Introducción a la Economía'),'Introducción a la Economía: 6° en 2026, 8° en 2020');

// El cargador encuentra cada malla y solo en la UDP.
assert.ok(run("mallaDeCarrera('udp','UDP-EIT-2026')[1].includes('Introducción al Cálculo')"));
assert.ok(run("mallaDeCarrera('udp','UDP-EIT-2020')[1].includes('Cálculo I')"));
assert.equal(run("mallaDeCarrera('uach','UDP-EIT-2026')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('udp','UACH-DERECHO')"),null,'ni recibe la malla de otra');
assert.equal(Object.keys(run("carrerasFor('udp')")).length,0,'la UDP no hereda carreras de la FEN');
console.log('OK UDP: Informática y Telecomunicaciones, mallas 2026 y 2020, 43 ramos cada una, carga diferida y sin cruces');
