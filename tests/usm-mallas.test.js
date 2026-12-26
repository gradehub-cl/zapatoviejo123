// La USM tiene 71 mallas (mallas-usm.js), casi todas de sus fichas de admisión: la
// tabla «Plan de Estudios» y, para los planes rediseñados en 2025 y 2026, el PDF
// de la ficha, separados por año de ingreso. Lo que no puede pasar: que una carrera
// prometa una malla que no está, que la malla traiga casilleros que no son
// ramos o un ramo repetido, que el archivo no se pida al elegirla, que la
// duración declarada corte la malla, o que las carreras sin malla dejen de
// poder declararse.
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

run("cargarMallasUC('usm')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-usm\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-usm.js','utf8'),ctx);
const MU=run('MALLAS_USM_EXTRA'),usm=run('CARRERAS_DECLARABLES.usm');

const conMalla=usm.filter(c=>c.malla);
assert.equal(conMalla.length,71,'71 opciones con malla');
assert.equal(usm.length,77,'77 opciones declarables');
for(const c of conMalla)assert.ok(MU[c.malla],c.n+' declara '+c.malla+' y no está en mallas-usm.js');
assert.equal(Object.keys(MU).sort().join(),conMalla.map(c=>c.malla).sort().join(),'sin mallas que nadie declara');
assert.equal(new Set(usm.map(c=>c.n)).size,usm.length,'sin carreras repetidas');
// submit_catalog_report rechaza p_carrera de más de 80 caracteres (consenso_periodo.sql).
for(const c of conMalla)assert.ok(c.malla.length<=80,c.malla+' pasa de 80 caracteres: los reportes de ponderaciones fallarían');
for(const n of ['Ingeniería Civil Mecánica','Ingeniería Comercial','Ingeniería Civil Industrial Vespertina (ICIPEV)'])
  assert.ok(usm.some(c=>c.n===n&&!c.malla),n+' sigue declarable, sin malla');

for(const [k,m] of Object.entries(MU)){
  assert.ok(m[1]&&m[1].length>=3,k+' tiene ramos en 1°');
  const todos=Object.values(m).flat();
  assert.equal(new Set(todos).size,todos.length,k+' no repite un ramo en dos semestres');
  for(const r of todos){
    assert.doesNotMatch(r,/electivo|optativo|^human[ií]st|o humanista|\/\s*OFG|^deporte|^libre \d|asignatura (de|complementaria|libre)|l[ií]nea formativa|^pr[aá]ctica( profesional| industrial)?( [IVX]+)?$|actividad formativa|ciencias de la ingenier[ií]a \(/i,k+': no es un ramo: '+r);
    assert.doesNotMatch(r,/\*|\s{2}|^\s|\s$|,$|Titulo\b|Maquina\b|Humanistico|Minerolog|Termodinámina|CICLO|PRÁCTICA|Magíster/,k+': errata o marca de la ficha: '+r);
  }
  const c=conMalla.find(x=>x.malla===k);
  const ultimo=Math.max(...Object.keys(m).map(Number));
  assert.ok(!c.semestres||c.semestres>=ultimo,k+': la duración declarada no corta la malla');
}

// Plan antiguo y plan nuevo según el año de ingreso (Dirección de Estudios USM,
// «Proceso Cambio de Plan de Estudios» 2026-1: civiles y Comercial desde 2025;
// Mecánica, Civil, Arquitectura y Diseño de Productos desde 2026).
const opciones=g=>run(`carrerasDeclarables('usm',${g}).filter(c=>coincideBusquedaCarrera(c,'civil informática')).map(c=>c.malla).join()`);
assert.equal(opciones(2024),'USM-INGENIERIA-CIVIL-INFORMATICA','ingreso 2024: plan antiguo');
assert.equal(opciones(2025),'USM-INGENIERIA-CIVIL-INFORMATICA-2025','ingreso 2025: plan nuevo');
assert.equal(run("carrerasDeclarables('usm',2025).filter(c=>c.n.startsWith('Ingeniería Civil Mecánica')).map(c=>c.n).join()"),'Ingeniería Civil Mecánica','Mecánica cambia recién en 2026');
assert.equal(run("carrerasDeclarables('usm',2026).filter(c=>c.n.startsWith('Ingeniería Civil Mecánica')).map(c=>c.malla).join()"),'USM-INGENIERIA-CIVIL-MECANICA-2026');
for(const c of usm.filter(c=>/\(plan 20\d\d\)$/.test(c.n))){
  const base=usm.find(x=>x.n===c.n.replace(/ \(plan 20\d\d\)$/,''));
  assert.ok(base&&base.hastaIngreso===c.desdeIngreso-1,c.n+': el plan antiguo termina justo antes del nuevo');
}
assert.equal(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-INFORMATICA-2025')[1].join('|')"),['Comunicación Efectiva en Español / Inglés I','Educación Física I','Introducción a la Programación','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'].join('|'));
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-MECANICA-2026')[9].includes('Taller de Innovación y Emprendimiento en Ingeniería Mecánica')"),'casillero de tres líneas del PDF');

// Casos puntuales contra la ficha.
assert.equal(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-INFORMATICA')[1].join('|')"),['Programación','Matemática I','Introducción a la Física','Educación Física I'].join('|'));
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-INFORMATICA')[11].includes('Trabajo de Título II')"),'Trabajo de Título II en 11°');
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-AMBIENTAL')[11].includes('Evaluación de Proyectos (Inglés)')"),'el casillero pegado de Ambiental queda partido en dos');
assert.equal(run("semestresDeCarrera('usm','USM-TECNICO-UNIVERSITARIO-EN-INFORMATICA')"),4,'el técnico dura 4');
assert.equal(run("semestresDeCarrera('usm','USM-INGENIERIA-DE-EJECUCION-EN-SOFTWARE')"),6,'la ejecución vespertina dura 6');
assert.equal(run("semestresDeCarrera('usm','USM-INGENIERIA-CIVIL-TELEMATICA')"),12,'Telemática llega a 12');
assert.equal(run("mallaDeCarrera('usach','USM-INGENIERIA-CIVIL-INFORMATICA')"),null,'no se cruza con otra universidad');
assert.ok(run("carrerasDeclarables('usm').some(c=>c.malla==='USM-INGENIERIA-CIVIL-INFORMATICA'&&coincideBusquedaCarrera(c,'informática'))"));
// Civil Física: el plan 2025 se leyó del PDF (ramos como imagen) y va por año de ingreso.
const fisica=g=>run(`carrerasDeclarables('usm',${g}).filter(c=>coincideBusquedaCarrera(c,'civil física')).map(c=>c.malla).join()`);
assert.equal(fisica(2024),'USM-INGENIERIA-CIVIL-FISICA','Civil Física, ingreso 2024: plan antiguo');
assert.equal(fisica(2025),'USM-INGENIERIA-CIVIL-FISICA-2025','Civil Física, ingreso 2025: plan nuevo');
// Civil de Minas: el plan 2025 se leyó de la imagen web 2026 de la ficha (el PDF no abre).
const minas=usm.find(c=>c.n==='Ingeniería Civil de Minas (plan 2025)');
assert.equal(minas.malla,'USM-INGENIERIA-CIVIL-DE-MINAS-2025','Minas (plan 2025) tiene malla');
assert.equal(Object.keys(MU['USM-INGENIERIA-CIVIL-DE-MINAS-2025']).map(Number).sort((a,b)=>a-b).join(),'1,2,3,4,5,6,7,8,9,10','Minas (plan 2025): 10 semestres');
const minas1=run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-DE-MINAS-2025')[1]");
for(const r of ['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'])
  assert.ok(minas1.includes(r),'Minas (plan 2025), 1°: '+r);
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-DE-MINAS-2025')[3].includes('Introducción a la Minería')"),'Introducción a la Minería en 3°');
assert.equal(run("carrerasDeclarables('usm',2024).filter(c=>c.n.startsWith('Ingeniería Civil de Minas')).map(c=>c.malla).join()"),'USM-INGENIERIA-CIVIL-DE-MINAS','Minas, ingreso 2024: plan antiguo intacto');
assert.equal(run("Object.keys(mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-FISICA-2025')).join()"),'1,2,3,4,5,6,7,8,9,10','Civil Física 2025 va del 1.° al 10.°');
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-FISICA-2025')[10].includes('Memoria de Título')"),'Memoria de Título en 10°');
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL-FISICA-2025')[6].includes('Física Cuántica I')"),'Física Cuántica I en 6°');
assert.ok(run("carrerasDeclarables('usm').some(c=>c.n==='Ingeniería Civil Plan Común'&&coincideBusquedaCarrera(c,'plan común'))"));

// Arquitectura y Civil: el plan antiguo sale de la página de su departamento.
assert.equal(run("carrerasDeclarables('usm',2025).filter(c=>/^Arquitectura/.test(c.n)).map(c=>c.malla).join()"),'USM-ARQUITECTURA','Arquitectura, ingreso 2025: plan 1311');
assert.equal(run("carrerasDeclarables('usm',2026).filter(c=>/^Arquitectura/.test(c.n)).map(c=>c.malla).join()"),'USM-ARQUITECTURA-2026');
assert.equal(run("semestresDeCarrera('usm','USM-ARQUITECTURA')"),11,'el título cruza 10° y 11°');
assert.equal(run("carrerasDeclarables('usm',2025).filter(c=>/^Ingeniería Civil($| \\(plan)/.test(c.n)).map(c=>c.malla).join()"),'USM-INGENIERIA-CIVIL');
assert.ok(run("mallaDeCarrera('usm','USM-INGENIERIA-CIVIL')[3].includes('Estática de Estructuras')"));

// Tildes en un solo carácter: con la tilde combinada el nombre se ve igual,
// pero guardado no es el mismo texto.
const fuente=fs.readFileSync(raiz+'mallas-usm.js','utf8');
assert.equal(fuente,fuente.normalize('NFC'),'mallas-usm.js en NFC');

// Siglas por plan: el mismo nombre tiene otra sigla en el otro plan.
const SI=run('SIGLAS_USM_EXTRA');
for(const [cod,t] of Object.entries(SI)){
  const ramos=Object.values(MU[cod]).flat();
  for(const [n,s] of Object.entries(t)){
    assert.ok(ramos.includes(n),cod+': la sigla es de un ramo de su malla: '+n);
    assert.match(s,/^[A-Z]{3}\d{3,5}$/,cod+': forma de sigla USM: '+s);
  }
  assert.equal(new Set(Object.values(t)).size,Object.keys(t).length,cod+': sin siglas repetidas');
}
const sigla=(nombre,carrera)=>run(`siglaDeRamo(${JSON.stringify({nombre,origen:carrera?{tenant:'usm',carrera}:{tenant:'usm'}})},'usm')`);
assert.equal(sigla('Educación Física I','USM-ARQUITECTURA'),'EFI100');
assert.equal(sigla('Educación Física I','USM-ARQUITECTURA-2026'),'EFI200','mismo nombre, otro plan, otra sigla');
assert.equal(sigla('Economía I-A','USM-INGENIERIA-CIVIL-INFORMATICA'),'IWN170');
assert.equal(sigla('Economía I-A','USM-INGENIERIA-CIVIL'),'ICS733');
assert.equal(sigla('Laboratorio de Comunicaciones','USM-INGENIERIA-CIVIL-ELECTRONICA'),'ELO241');
assert.equal(sigla('Laboratorio de Comunicaciones','USM-INGENIERIA-CIVIL-ELECTRONICA-2025'),null,'mismo ramo en el plan 2025: sin sigla hasta tener su documento');
assert.equal(sigla('Educación Física I'),null,'sin carrera no se adivina el plan');
assert.equal(sigla('Matemática I','USM-INGENIERIA-CIVIL-AMBIENTAL'),null,'sin sigla donde el departamento no la publica');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/mallas-usm\.js/,'deploy.yml publica mallas-usm.js');
console.log('OK USM: 71 mallas (planes antiguos y rediseñados), 77 opciones declarables');
