// La UDP tiene malla en todas sus carreras (mallas-udp.js); Informática y
// Telecomunicaciones, en sus dos planes. Lo que no puede pasar: que una opción prometa una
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

// Las 49 opciones llevan malla: Informática y Telecomunicaciones, una por plan;
// las otras 47, la de su ficha de admisión 2026 (las menciones de una misma
// ficha comparten código).
assert.equal(udp.length,49);
assert.ok(udp.every(c=>c.malla),'ninguna opción sin malla');
for(const n of ['Derecho','Ingeniería Civil Industrial','Ingeniería Civil en Ciencia de Datos e Inteligencia Artificial','Medicina'])
  assert.ok(udp.some(c=>c.n===n),'sigue '+n);
assert.equal(new Set(udp.map(c=>c.n)).size,udp.length,'sin nombres repetidos');
assert.equal(Object.keys(MA).sort().join(),[...new Set(udp.map(c=>c.malla))].sort().join(),'las mallas que declaran las carreras, ni una más');
assert.equal(Object.keys(MA).length,43);
assert.equal(run("carrerasDeclarables('udp').filter(c=>coincideBusquedaCarrera(c,normName('telecomunicaciones'))).map(c=>c.malla).join()"),'UDP-EIT-2020,UDP-EIT-2026','la búsqueda ofrece los dos planes');

// Fichas de admisión: sin casilleros que no son ramos, sin repetidos, y las
// menciones mezcladas solo en sus semestres comunes.
for(const [cod,m] of Object.entries(MA)){
  if(cod.startsWith('UDP-EIT-'))continue;
  const todos=Object.values(m).flat();
  assert.equal(new Set(todos).size,todos.length,cod+': sin repetidos');
  for(const r of todos){
    assert.doesNotMatch(r,/^(electivo|optat|optativo|curso optativo|curso de formaci[oó]n general|pasant[ií]a|actividad de titulaci[oó]n|trayectoria )/i,cod+': no es un ramo: '+r);
    assert.doesNotMatch(r,/^Pr[aá]ctica( I| II| Profesional( \d| I| II)?)?$/,cod+': práctica suelta: '+r);
    assert.doesNotMatch(r,/^Curso de Inglés General$|de Profundización \d+$/,cod+': casillero: '+r);
  }
}
const ult=c=>Math.max(...Object.keys(MA[c]).map(Number));
assert.equal(ult('UDP-INGENIERIA-COMERCIAL'),6,'Comercial: las menciones se separan en 7°');
assert.equal(ult('UDP-TECNOLOGIA-MEDICA'),3,'Tecnología Médica: las menciones se separan en 4°');
assert.equal(ult('UDP-ING-ADMINISTRACION-EMPRESAS'),5,'Adm. de Empresas: las menciones se separan en 6°');
assert.ok(MA['UDP-INGENIERIA-COMERCIAL'][1].includes('Fundamentos de Administración y Negocios I'));
assert.ok(MA['UDP-MEDICINA'][11].includes('Internado de Cirugía')&&!Object.entries(MA['UDP-MEDICINA']).some(([s,l])=>s!=='11'&&l.includes('Internado de Cirugía')),'internado anual: solo en su primer semestre');
assert.ok(MA['UDP-PEDAGOGIA-EN-EDUCACION-PARVULARIA'][4].includes('Formación Práctica 1: Nivel Sala Cuna'),'práctica con nombre: queda');
assert.equal(run("semestresDeCarrera('udp','UDP-PEDAGOGIA-MEDIA-EN-MATEMATICA')"),2,'programa de un año: el onboarding ofrece 2 semestres');
const dur=n=>udp.find(c=>c.n===n).semestres;
assert.equal(dur('Pedagogía Media en Matemática'),2);
assert.equal(dur('Bachillerato en Ciencias Sociales y Humanidades'),4);
assert.equal(dur('Ingeniería Comercial mención Economía'),10,'la malla trae 6, la carrera dura 10');
assert.equal(dur('Medicina'),undefined,'Medicina: la malla misma dice 14');
assert.equal(run("mallaDeCarrera('udp','UDP-MEDICINA')")?Object.keys(run("mallaDeCarrera('udp','UDP-MEDICINA')")).length:0,14);
assert.ok(udp.find(c=>c.n==='Contador Auditor (vespertino)').malla==='UDP-CONTADOR-AUDITOR-VESPERTINO','vespertino con su propia malla');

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

// Siglas por plan: el mismo nombre tiene otra sigla en el otro plan.
const SI=run('SIGLAS_UDP_EXTRA');
assert.equal(Object.keys(SI).sort().join(),'UDP-EIT-2020,UDP-EIT-2026,UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL','siglas solo donde la escuela las publica, una tabla por plan');
for(const [cod,t] of Object.entries(SI)){
  const ramos=Object.values(MA[cod]).flat();
  for(const [n,s] of Object.entries(t)){
    assert.ok(ramos.includes(n),cod+': la sigla es de un ramo de su malla: '+n);
    assert.match(s,/^[A-Z]{3}\d{4}$/,cod+': forma de sigla UDP: '+s);
  }
  assert.equal(new Set(Object.values(t)).size,Object.keys(t).length,cod+': sin siglas repetidas');
}
assert.equal(Object.keys(SI['UDP-EIT-2026']).length,40,'2026: todos menos Inglés General I a III, sin programa');
assert.equal(Object.keys(SI['UDP-EIT-2020']).length,37,'2020: fuera los 6 donde página y PDF no coinciden');
for(const n of ['Redes de Datos','Electricidad y Magnetismo','Inglés I','Inglés II','Introducción a la Economía','Proyecto en TICs II'])
  assert.equal(SI['UDP-EIT-2020'][n],undefined,'no se elige entre dos códigos: '+n);
const sigla=(nombre,carrera,extra={})=>run(`siglaDeRamo(${JSON.stringify({nombre,origen:carrera===undefined?{tenant:'udp'}:{tenant:'udp',carrera},...extra})},'udp')`);
assert.equal(sigla('Química','UDP-EIT-2026'),'CBQ1100');
assert.equal(sigla('Química','UDP-EIT-2020'),'CBQ1000','mismo nombre, otro plan, otra sigla');
assert.equal(sigla('Optimización','UDP-EIT-2020'),'CII2750');
assert.equal(sigla('Química'),null,'sin carrera no se adivina el plan');
assert.equal(sigla('Redes de Datos','UDP-EIT-2020'),null,'sin sigla donde las fuentes no coinciden');
assert.equal(sigla('Química','UDP-EIT-2026',{sigla:'XYZ1234'}),'XYZ1234','la sigla guardada manda');
assert.equal(run(`siglaDeRamo({nombre:'Química',origen:{tenant:'udd',carrera:'UDP-EIT-2026'}},'udd')`),null,'no se cruza con otra universidad');
// Un ramo cargado de la malla queda sellado con su sigla; uno escrito a mano, no.
const r26={nombre:'Bases de Datos',origen:{tenant:'udp',carrera:'UDP-EIT-2026',ramoKey:'bases de datos'},creditos:null};
ctx.__r=r26;run('sellarDatosCatalogo(__r)');
assert.equal(r26.sigla,'CIT2307');
assert.equal(r26.creditos,null,'no le inventa créditos');
assert.equal(r26.origen.ramoKey,'bases de datos','la clave de consenso no cambia');
const manual={nombre:'Bases de Datos',origen:null};ctx.__r=manual;run('sellarDatosCatalogo(__r)');
assert.equal(manual.sigla,undefined,'un ramo escrito a mano no recibe sigla');
console.log('OK UDP: 49 opciones con malla (47 de admisión 2026; Informática y Telecom. 2026 y 2020, 43 ramos cada una), carga diferida sin cruces y siglas por plan');
