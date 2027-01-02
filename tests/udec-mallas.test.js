// Las mallas de la UdeC: Enfermería, Derecho, Psicología, Medicina, Odontología e Ingeniería Comercial del Campus Concepción, de los PDF
// que enlazan sus fichas de admisión (mallas-udec.js). Lo que no puede
// pasar: que la carrera prometa una malla que no está, que el archivo no se pida
// o no se publique, que entren los casilleros «Complementario» o un ramo
// repetido, o que Chillán, Los Ángeles u otra carrera hereden esta malla.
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

// El archivo se pide al elegir la UdeC, antes de tener la malla en memoria.
run("cargarMallasUC('udec')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-udec\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-udec.js','utf8'),ctx);
const MU=run('MALLAS_UDEC_EXTRA'),udec=run('CARRERAS_DECLARABLES.udec');

// Dieciséis con malla, todas de Concepción. Acá se prueban una a una las seis primeras; las diez
// que salieron de los PDF el 2-1-2027 van en mallas-regionales.test.js.
const conMalla=udec.filter(c=>'malla' in c);
assert.ok(conMalla.length===16&&conMalla.every(c=>!/ – /.test(c.n)),'las de Campus Concepción, sin sufijo de sede');
for(const n of ['DERECHO','ENFERMERIA','INGENIERIA-COMERCIAL','MEDICINA','ODONTOLOGIA','PSICOLOGIA'])assert.ok(conMalla.some(c=>c.malla==='UDEC-'+n),'sigue UDEC-'+n);
assert.equal(Object.keys(MU).sort().join(),conMalla.map(c=>c.malla).sort().join(),'las mallas son las que declaran las carreras');
for(const n of ['Derecho','Enfermería','Ingeniería Comercial','Psicología'])assert.ok(!('semestres' in conMalla.find(c=>c.n===n)),n+' dura 10 semestres, el valor por omisión');
assert.equal(udec.find(c=>c.n==='Medicina').semestres,14,'Medicina dura 14 semestres, SEM I a SEM XIV');
assert.equal(udec.find(c=>c.n==='Odontología').semestres,11,'Odontología dura 11 semestres, SEM I a SEM XI');
for(const n of ['Enfermería – Chillán','Enfermería – Los Ángeles','Derecho – Chillán'])
  assert.ok(!('malla' in udec.find(c=>c.n===n)),n+' tiene su propia ficha y sigue sin malla');

const m=MU['UDEC-ENFERMERIA'],todos=Object.values(m).flat();
assert.equal(Object.keys(m).join(),'1,2,3,4,5,6,7,8,9,10','diez semestres, como el PDF');
assert.equal(todos.length,43,'45 casilleros menos los 2 «Complementario»');
assert.equal(new Set(todos.map(r=>r.toLowerCase())).size,todos.length,'sin repetidos');
for(const r of todos){
  assert.doesNotMatch(r,/^(complementario|electivo|optativo|pr[aá]ctica|actividad de titulaci|tesis|seminario de t[ií]tulo)/i,'no es un ramo: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]/,'resto del PDF: '+r);
}

// Casos puntuales contra el PDF.
assert.equal(m[1][0],'Biología Celular Básica Enfermería','1.° parte con Biología Celular');
assert.ok(m[1].includes('Inglés Comunicativo I Nivel Principiante'));
assert.ok(m[3].includes('Enfermería en Salud Familiar y Comunitaria I'));
assert.ok(m[7].includes('Enfermería en Salud Familiar y Comunitaria II'));
assert.deepEqual([...m[9]],['Internado Extramural'],'9.° es solo el internado extramural');
assert.deepEqual([...m[10]],['Internado Intramural'],'10.° es solo el internado intramural');

// El cargador la encuentra y solo en la UdeC.
assert.ok(run("mallaDeCarrera('udec','UDEC-ENFERMERIA')[4].includes('Farmacología Enfermería')"));
assert.equal(run("mallaDeCarrera('uss','UDEC-ENFERMERIA')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('udec','USS-ENFERMERIA')"),null,'ni recibe la Enfermería de otra');

// Derecho (Concepción), del PDF «DERECHO · Facultad de Ciencias Jurídicas y Sociales».
const d=MU['UDEC-DERECHO'],todosD=Object.values(d).flat();
assert.equal(Object.keys(d).join(),'1,2,3,4,5,6,7,8,9,10','diez semestres, como el PDF');
assert.equal(todosD.length,54,'60 casilleros menos «Complementario», cuatro «Electivo» y «Memoria de Prueba»');
assert.equal(new Set(todosD.map(r=>r.toLowerCase())).size,todosD.length,'sin repetidos');
for(const r of todosD){
  assert.doesNotMatch(r,/complementario|electivo|memoria de prueba/i,'no es un ramo fijo: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]|Il\b/,'resto del PDF: '+r);
}
assert.ok(d[1].includes('Instituciones Políticas'),'1.° trae Instituciones Políticas');
assert.ok(d[10].includes('Filosofía del Derecho'),'10.° trae Filosofía del Derecho');
for(const [s,r] of [[2,'Derecho Romano II'],[2,'Introducción al Derecho II'],[4,'Fundamentos de Derecho Constitucional II'],[7,'Derecho Administrativo II'],[8,'Expresión Jurídica II']])
  assert.ok(d[s].includes(r),'«Il» del PDF va como II: '+r);
assert.ok(run("mallaDeCarrera('udec','UDEC-DERECHO')[6].includes('Contratos Civiles')"),'el cargador encuentra Derecho');
assert.equal(run("mallaDeCarrera('uach','UDEC-DERECHO')"),null,'no se cruza con otra universidad');

// Psicología (Concepción), del PDF «PSICOLOGÍA · Facultad de Ciencias Sociales».
const p=MU['UDEC-PSICOLOGIA'],todosP=Object.values(p).flat();
assert.equal(Object.keys(p).join(),'1,2,3,4,5,6,7,8,9,10','diez semestres, como el PDF');
assert.equal(todosP.length,45,'49 casilleros menos «Complementaria 1» y las tres «Electiva»');
assert.equal(new Set(todosP.map(r=>r.toLowerCase())).size,todosP.length,'sin repetidos');
for(const r of todosP){
  assert.doesNotMatch(r,/complementari|electiv/i,'no nombra un curso: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]/,'resto del PDF: '+r);
}
assert.equal(p[1][0],'Bases Biológicas del Comportamiento-Psicología','1.° parte con Bases Biológicas, con su guion');
assert.ok(p[1].includes('Epistemología'),'1.° trae Epistemología');
assert.ok(p[2].includes('Inglés Comunicativo I Nivel Básico'));
assert.ok(p[3].includes('Inglés Comunicativo II Nivel Elemental'));
assert.ok(p[8].includes('Taller de Competencias de Investigación Aplicada'));
assert.deepEqual([...p[9]],['Práctica Profesional I'],'9.° es solo la práctica, sin «Electiva 2»');
assert.deepEqual([...p[10]],['Práctica Profesional II'],'10.° es solo la práctica, sin «Electiva 3»');
assert.ok(run("mallaDeCarrera('udec','UDEC-PSICOLOGIA')[10].includes('Práctica Profesional II')"),'el cargador encuentra Psicología');
assert.equal(run("mallaDeCarrera('uach','UDEC-PSICOLOGIA')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('udec','UAI-PSICOLOGIA')"),null,'ni recibe la Psicología de otra');

// Medicina (Concepción), del PDF «MEDICINA · Facultad de Medicina».
const med=MU['UDEC-MEDICINA'],todosM=Object.values(med).flat();
assert.equal(Object.keys(med).join(),'1,2,3,4,5,6,7,8,9,10,11,12,13,14','catorce semestres, como el PDF');
assert.equal(todosM.length,45,'48 casilleros menos los dos «Electivo» y «Complementario»');
assert.equal(new Set(todosM.map(r=>r.toLowerCase())).size,todosM.length,'sin repetidos');
for(const r of todosM){
  assert.doesNotMatch(r,/complementari|electiv|\*/i,'no nombra un curso o trae la nota al pie: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]/,'resto del PDF: '+r);
}
assert.equal(med[1][0],'Química General y Orgánica Básica','1.° parte con Química General y Orgánica Básica');
assert.ok(med[1].includes('Anatomía Integrada'),'Anatomía Integrada (I-II) va en su primer semestre');
assert.ok(!med[2].includes('Anatomía Integrada'));
assert.ok(med[3].includes('Inglés comunicativo 1 Nivel Básico'));
assert.ok(med[8].includes('Bioética II: Problemas Bioéticos al Final y al Inicio de la Vida'));
assert.ok(med[9].includes('Especialidades Médicas'),'Especialidades Médicas (IX-X) va en 9.°');
assert.deepEqual([...med[10]],['Integrado de Salud Mental'],'10.° es el tercer trimestre');
assert.deepEqual([...med[11]],['Internado de Especialidades'],'11.° es un solo internado, sin sus rotaciones');
assert.deepEqual([...med[14]],['Internado de Medicina Interna','Internado de Neurología'],'14.° cierra con dos internados');
assert.ok(run("mallaDeCarrera('udec','UDEC-MEDICINA')[14].includes('Internado de Neurología')"),'el cargador encuentra Medicina');
assert.equal(run("mallaDeCarrera('uach','UDEC-MEDICINA')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('udec','USACH-MEDICINA')"),null,'ni recibe la Medicina de otra');
for(const n of ['Medicina Veterinaria','Medicina Veterinaria – Chillán'])
  assert.ok(!('malla' in udec.find(c=>c.n===n)),n+' no hereda la malla de Medicina');

// Odontología (Concepción), del PDF «ODONTOLOGÍA · Facultad de Odontología».
const odo=MU['UDEC-ODONTOLOGIA'],todosO=Object.values(odo).flat();
assert.equal(Object.keys(odo).join(),'1,2,3,4,5,6,7,8,9,10,11','once semestres, como el PDF');
assert.equal(todosO.length,62,'70 casilleros menos los ocho «Electivos/Complementarios»');
assert.equal(new Set(todosO.map(r=>r.toLowerCase())).size,todosO.length,'sin repetidos');
for(const r of todosO){
  assert.doesNotMatch(r,/complementari|electiv/i,'no nombra un curso: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]/,'resto del PDF: '+r);
  assert.doesNotMatch(r,/ [IVX]*l[IVX]*( |$)/,'romano con «l» de la capa de texto: '+r);
}
assert.deepEqual([...odo[1]],['Biología Celular','Introducción a la Odontología','Innovación y Emprendimiento','Anatomía Descriptiva','Física Aplicada a la Odontología','Química General','Inglés Comunicativo I Nivel Básico'],'1.° tal como el PDF');
assert.ok(odo[2].includes('Fundamentos de Bioseguridad y Calidad en la Atención Clínica Odontológica'));
assert.ok(odo[10].includes('Cirugía Oral III'));
assert.deepEqual([...odo[11]],['Internado en Salud Familiar y Comunitaria'],'11.° es el internado');
assert.ok(run("mallaDeCarrera('udec','UDEC-ODONTOLOGIA')[11].includes('Internado en Salud Familiar y Comunitaria')"),'el cargador encuentra Odontología');
assert.equal(run("mallaDeCarrera('uach','UDEC-ODONTOLOGIA')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('udec','UCH-ODONTOLOGIA')"),null,'ni recibe la Odontología de otra');

// Ingeniería Comercial (Concepción), del PDF «INGENIERÍA COMERCIAL · Facultad de
// Ciencias Económicas y Administrativas». Dura 10 semestres, pero desde el 7.° se
// parte en dos líneas: solo va el tronco común (1.° a 6.° y lo que ambas repiten en 7.°).
const ic=MU['UDEC-INGENIERIA-COMERCIAL'],todosI=Object.values(ic).flat();
assert.equal(Object.keys(ic).join(),'1,2,3,4,5,6,7','tronco común: 1.° a 7.°; del 8.° al 10.° cada línea tiene lo suyo');
assert.equal(todosI.length,35,'1.° a 6.° sin «Formación General I», más los dos comunes del 7.°');
assert.equal(new Set(todosI.map(r=>r.toLowerCase())).size,todosI.length,'sin repetidos');
for(const r of todosI){
  assert.doesNotMatch(r,/complementari|electiv|formación general/i,'no nombra un curso: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]/,'resto del PDF: '+r);
}
for(const r of ['Gestión de Marketing II','Tópicos en Microeconomía','Econometría II','Trabajo Profesional en Administración','Trabajo Profesional en Economía I'])
  assert.ok(!todosI.includes(r),'ramo de una sola línea, no del tronco común: '+r);
assert.deepEqual([...ic[1]],['Gestión de Empresas','Cálculo I','Economía I','Álgebra I','Derecho Corporativo I'],'1.° tal como el PDF');
assert.deepEqual([...ic[6]],['Finanzas II','Gestión de Operaciones','Econometría I','Macroeconomía II','Inglés Comunicativo III Nivel Básico','Administración Estratégica I'],'6.°, el último antes de que se separen');
assert.deepEqual([...ic[7]],['Evaluación de Proyectos','Inglés Comunicativo IV Nivel Básico Alto'],'7.°: lo que repiten las dos líneas');
assert.ok(run("mallaDeCarrera('udec','UDEC-INGENIERIA-COMERCIAL')[4].includes('Cálculo Financiero')"),'el cargador encuentra Ingeniería Comercial');
assert.equal(run("mallaDeCarrera('uach','UDEC-INGENIERIA-COMERCIAL')"),null,'no se cruza con otra universidad');
for(const n of ['Ingeniería Comercial – Chillán','Ingeniería Comercial – Los Ángeles','Ingeniería Civil Industrial'])
  assert.ok(!('malla' in udec.find(c=>c.n===n)),n+' sigue sin malla');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/\smallas-udec\.js\s/,'deploy.yml publica mallas-udec.js');
console.log('OK UdeC: Enfermería ('+todos.length+'), Derecho ('+todosD.length+'), Psicología ('+todosP.length+'), Medicina ('+todosM.length+', 14 semestres), Odontología ('+todosO.length+', 11 semestres) e Ingeniería Comercial ('+todosI.length+', tronco común) de Concepción, carga diferida y sin cruces');
