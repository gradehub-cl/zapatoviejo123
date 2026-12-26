// La Universidad San Sebastián entra con las carreras de admisión 2027 y la malla
// de los PDF oficiales (mallas-uss.js). Lo que no puede pasar: que una carrera
// prometa una malla que no está, que la malla traiga casilleros que no son
// ramos, restos de la leyenda del PDF o un ramo repetido, que el archivo no se
// pida al elegir la USS o que la duración declarada corte la malla.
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

run("cargarMallasUC('uss')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-uss\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-uss.js','utf8'),ctx);
const MU=run('MALLAS_USS_EXTRA'),uss=run('CARRERAS_DECLARABLES.uss');

const conMalla=uss.filter(c=>c.malla);
assert.equal(uss.length,36,'33 carreras, Tecnología Médica en sus 4 menciones');
assert.equal(conMalla.length,31,'31 con malla');
assert.equal([...Object.keys(MU)].sort().join(),[...conMalla.map(c=>c.malla)].sort().join(),'cada malla la declara una carrera y viceversa');
assert.equal(new Set(uss.map(c=>c.n)).size,uss.length,'sin carreras repetidas');
// submit_catalog_report rechaza p_carrera de más de 80 caracteres (consenso_periodo.sql).
for(const c of conMalla)assert.ok(c.malla.length<=80,c.malla+' pasa de 80 caracteres');
assert.deepEqual([...uss.filter(c=>!c.malla).map(c=>c.n)].sort(),['Bachillerato en Ciencias de la Salud','Licenciatura en Literatura',
  'Tecnología Médica, mención Laboratorio Clínico, Hematología y Banco de Sangre','Tecnología Médica, mención Morfofisiopatología y Citodiagnóstico',
  'Tecnología Médica, mención Oftalmología y Optometría'].sort(),'las sin malla, a propósito');

for(const [k,m] of Object.entries(MU)){
  assert.ok(m[1]&&m[1].length>=4,k+' tiene ramos en 1°');
  const todos=Object.values(m).flat();
  assert.equal(new Set(todos.map(r=>r.toLowerCase())).size,todos.length,k+' no repite un ramo');
  for(const r of todos){
    assert.doesNotMatch(r,/^(electivo|optativo|pr[aá]ctica profesional( I+)?$|pr[aá]ctica inicial$|taller en empresa|proyecto de t[ií]tulo|memoria de t[ií]tulo)/i,k+': no es un ramo: '+r);
    assert.doesNotMatch(r,/•|\(\*\)|v[ií]a de titulaci|^[a-z]|\s{2}|^\s|\s$/,k+': resto del PDF: '+r);
    assert.ok(r.length>=4,k+': fragmento: '+r);
  }
  const c=conMalla.find(x=>x.malla===k);
  assert.ok(c.semestres>=Math.max(...Object.keys(m).map(Number)),k+': la duración declarada no corta la malla');
}

// Casos puntuales contra el PDF de cada malla.
assert.equal(run("mallaDeCarrera('uss','USS-DERECHO')[1][0]"),'Introducción al Derecho');
assert.ok(run("mallaDeCarrera('uss','USS-DERECHO')[8].includes('Clínica Jurídica I')"),'Clínica Jurídica con tilde');
assert.deepEqual([...run("mallaDeCarrera('uss','USS-INGENIERIA-CIVIL-INDUSTRIAL')[10]")],['Gestión de Talento Humano','Gestión de Carrera y Desarrollo Profesional'],'10° sin la leyenda de titulación');
assert.ok(run("mallaDeCarrera('uss','USS-PEDAGOGIA-EN-EDUCACION-BASICA')[4].includes('Práctica I: 1° y 2° básico')"),'práctica con nombre se queda');
assert.equal(run("semestresDeCarrera('uss','USS-ARQUITECTURA')"),11,'Arquitectura dura 11');
assert.equal(run("semestresDeCarrera('uss','USS-ADMINISTRACION-EN-ECOTURISMO')"),8);
// Odontología se leyó a mano (otra maqueta): 12 semestres y sus ramos en la columna que toca.
assert.equal(uss.find(c=>c.n==='Odontología').malla,'USS-ODONTOLOGIA');
assert.equal(run("semestresDeCarrera('uss','USS-ODONTOLOGIA')"),12,'Odontología dura 12');
assert.ok(run("mallaDeCarrera('uss','USS-ODONTOLOGIA')[1].includes('Introducción a la Odontología')"),'1.° trae Introducción a la Odontología');
assert.deepEqual([...run("mallaDeCarrera('uss','USS-ODONTOLOGIA')[12]")],['Internado Clínico Asistencial'],'12.° es solo el internado');
// Medicina también se leyó a mano (misma maqueta): 14 semestres, internados desde 11.°.
assert.equal(uss.find(c=>c.n==='Medicina').malla,'USS-MEDICINA');
assert.equal(run("semestresDeCarrera('uss','USS-MEDICINA')"),14,'Medicina dura 14');
assert.ok(run("mallaDeCarrera('uss','USS-MEDICINA')[1].includes('Bases y Fundamentos de la Medicina')"),'1.° trae Bases y Fundamentos de la Medicina');
assert.deepEqual([...run("mallaDeCarrera('uss','USS-MEDICINA')[11]")],['Internado de Medicina Interna','Internado de Pediatría'],'11.° son los dos internados');
assert.equal(run("mallaDeCarrera('duoc','USS-DERECHO')"),null,'no se cruza con otra universidad');
assert.equal(run("carrerasDeclarables('uss').filter(c=>coincideBusquedaCarrera(c,'tecnólogo médico')).length"),4,'las 4 menciones se encuentran juntas');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/mallas-uss\.js/,'deploy.yml publica mallas-uss.js');
console.log('OK USS: '+conMalla.length+' mallas de los PDF oficiales, '+uss.length+' carreras declarables');
