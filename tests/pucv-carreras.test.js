// La PUCV ofrece sus carreras de pregrado con la malla de mallas-pucv.js. Lo que
// no puede pasar: que una carrera prometa una malla que no está, que una malla
// traiga casilleros que no son ramos, que el archivo no se pida al elegirla,
// que cambie Ingeniería Civil (ya hay cuentas con ella) o que quien estudia otra
// ingeniería civil caiga en Ingeniería Civil por el nombre.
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

// El archivo se pide al elegir la PUCV, antes de tener la malla en memoria.
run("cargarMallasUC('pucv')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-pucv\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-pucv.js','utf8'),ctx);
const MP=run('MALLAS_PUCV_EXTRA'),pucv=run('CARRERAS_DECLARABLES.pucv');

assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='pucv')"),'la PUCV se ofrece al elegir universidad');
const conMalla=pucv.filter(c=>c.malla);
assert.equal(pucv.length,90,'carreras, menciones y especializaciones de pucv.cl/pucv/pregrado');
assert.equal(conMalla.length,86);
assert.equal(new Set(pucv.map(c=>c.n)).size,pucv.length,'sin nombres repetidos');
assert.deepEqual([...Object.keys(MP)].sort(),[...conMalla.map(c=>c.malla)].sort(),'cada malla la declara una carrera y viceversa');
for(const c of conMalla)assert.ok(c.malla.length<=80,'clave de malla corta: '+c.malla);

const sinMalla=[...pucv.filter(c=>!c.malla).map(c=>c.n)].sort();
assert.deepEqual(sinMalla,['Ingeniería Civil Mecánica Vespertina','Ingeniería Civil Metalúrgica','Ingeniería Civil en Transporte',
  'Licenciatura en Estudios Teológicos, Bíblicos y Diálogo Ecuménico'].sort());

for(const [codigo,m] of Object.entries(MP)){
  const todos=Object.values(m).flat(),sems=Object.keys(m).map(Number);
  assert.ok(todos.length>=5,codigo+' trae ramos');
  assert.equal(new Set(todos.map(r=>r.toLowerCase())).size,todos.length,codigo+' sin repetidos');
  for(const r of todos){
    assert.doesNotMatch(r,/^(electivo|optativ|formaci[oó]n fundamental|ciclo |licenciatura$|pr[aá]ctica profesional( \d)?$|pr[aá]ctica \d (laboral|profesional)$)|\*|[a-záéíóú]- /i,codigo+': no es un ramo: '+r);
    assert.match(r,/^[A-ZÁÉÍÓÚÑ0-9]/,codigo+': mayúscula inicial: '+r);
    if(r.length>4)assert.notEqual(r,r.toUpperCase(),codigo+': no quedó en mayúsculas: '+r);
  }
  const c=conMalla.find(x=>x.malla===codigo);
  if(c.semestres)assert.ok(Math.max(...sems)<=c.semestres,codigo+' no pasa de su duración');
}

// Ingeniería Civil queda tal cual estaba.
const m=MP['PUCV-INGENIERIA-CIVIL'],todos=Object.values(m).flat();
assert.equal(Object.keys(m).join(),'1,2,3,4,5,6,7,8,9,10,11','los 11 semestres del plan');
assert.equal(todos.length,49,'56 ramos del plan menos 4 electivos y 3 de formación fundamental');
for(const r of ['Inglés 1','Inglés 4','Antropología Cristiana','Ética Cristiana','Diseño en Acero'])assert.ok(todos.includes(r),'trae '+r);

// Casos puntuales contra el PDF.
const malla=n=>MP[pucv.find(c=>c.n===n).malla];
assert.ok(malla('Ingeniería Civil Informática')[1].length>=4);
assert.ok(malla('Derecho')[1].includes('Fuentes, Proceso y Bienes en el Derecho Romano'));
assert.ok(malla('Agronomía especialización Viticultura y Enología')[9].includes('Vinificación'));
assert.ok(!malla('Agronomía especialización Fruticultura')[9].includes('Vinificación'),'cada especialización con sus ramos');
assert.ok(malla('Kinesiología')[1].includes('Introducción a la Kinesiología'));
assert.ok(!Object.values(malla('Kinesiología')).flat().some(r=>/^Práctica Profesional/.test(r)),'sin prácticas sueltas');
assert.ok(malla('Pedagogía en Matemáticas')[4].includes('Práctica Docente Inicial'),'una práctica con nombre se queda');
assert.equal(pucv.find(c=>c.n==='Bachillerato en Ciencias').semestres,4);

// Oftalmología: la grilla del PDF leída como imagen; los requisitos («*») no son ramos.
assert.equal(pucv.find(c=>c.n==='Tecnología Médica mención Oftalmología').malla,'PUCV-TECNOLOGIA-MEDICA-MENCION-OFTALMOLOGIA');
const oft=malla('Tecnología Médica mención Oftalmología');
assert.ok(oft[1].includes('Anatomía Humana'));
assert.ok(oft[8].includes('Contactología'));
assert.deepEqual([...oft[9]],['Trabajo de Título']);
assert.ok(!Object.values(oft).flat().some(r=>/Formación Fundamental|Optativo|Práctica Profesional/.test(r)),'sin casilleros que no son ramo');
assert.equal(run("semestresDeCarrera('pucv','PUCV-TECNOLOGIA-MEDICA-MENCION-OFTALMOLOGIA')"),10);

// Los cuatro planes leídos el 2026-12-22.
assert.ok(malla('Diseño')[2].includes('Taller del Oficio 1'));
assert.ok(malla('Licenciatura en Filosofía')[8].includes('Historia de la Filosofía Contemporánea 2'),'errata del PDF: repite «Contemporánea 1»');
assert.ok(malla('Licenciatura en Lingüística Aplicada')[7].includes('Lingüística Computacional'));
assert.ok(malla('Licenciatura en Lingüística y Literatura Hispanoamericana')[4].includes('Literaturas de las Américas 1'));
assert.equal(run("carrerasDeclarables('pucv').filter(c=>coincideBusquedaCarrera(c,'lingüística y literatura')).length"),2,'el nombre antiguo encuentra los dos planes');

// Siglas de los programas de Ingeniería Civil.
const SI=run('SIGLAS_PUCV_EXTRA');
assert.equal(Object.keys(SI).join(),'PUCV-INGENIERIA-CIVIL','solo donde hay programas publicados');
for(const [n,s] of Object.entries(SI['PUCV-INGENIERIA-CIVIL'])){
  assert.ok(todos.includes(n),'la sigla es de un ramo de la malla: '+n);
  assert.match(s,/^([A-Z]{3}\d{4}|FIN100296)$/,'forma de sigla PUCV: '+s);
}
assert.equal(run("siglaDeRamo({nombre:'Hidráulica',origen:{tenant:'pucv',carrera:'PUCV-INGENIERIA-CIVIL'}},'pucv')"),'CIV3030');
assert.equal(run("siglaDeRamo({nombre:'Hidráulica',origen:{tenant:'pucv'}},'pucv')"),null,'sin carrera no se adivina');

// El cargador encuentra la malla y solo en la PUCV.
assert.ok(run("mallaDeCarrera('pucv','PUCV-INGENIERIA-CIVIL')[1].includes('Desafíos en Ingeniería Civil')"));
assert.equal(run("semestresDeCarrera('pucv','PUCV-INGENIERIA-CIVIL')"),11);
assert.equal(run("semestresDeCarrera('pucv','PUCV-INGENIERIA-EN-INFORMATICA')"),8);
assert.equal(run("mallaDeCarrera('ucn','PUCV-INGENIERIA-CIVIL')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('pucv','UCN-COQ-ICI')"),null);

// Buscar otra ingeniería civil da esa carrera, no Ingeniería Civil.
for(const q of ['Ingeniería Civil Industrial','Ingeniería Civil Informática','Ingeniería Civil Química']){
  const r=run(`carrerasDeclarables('pucv').filter(c=>coincideBusquedaCarrera(c,${JSON.stringify(q)})).map(c=>c.n)`);
  assert.deepEqual([...r],[q],q);
}
assert.equal(run("carrerasDeclarables('pucv').filter(c=>coincideBusquedaCarrera(c,'obras civiles')).length"),1);
assert.equal(run("carrerasDeclarables('pucv').filter(c=>coincideBusquedaCarrera(c,'tecnología médica')).length"),3,'las tres menciones');
assert.equal(Object.keys(run("carrerasFor('pucv')")).length,0,'la PUCV no hereda carreras de la FEN');
console.log('OK PUCV: '+conMalla.length+' mallas, '+pucv.length+' opciones declarables, carga diferida y sin cruces');
