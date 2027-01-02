// La USACH entra con las mallas de las 61 carreras cuyo PDF oficial se pudo
// leer completo (mallas-usach.js). Lo que no puede pasar: que una carrera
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

run("cargarMallasUC('usach')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-usach\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-usach.js','utf8'),ctx);
const MU=run('MALLAS_USACH_EXTRA'),usach=run('CARRERAS_DECLARABLES.usach');

const conMalla=usach.filter(c=>c.malla);
assert.equal(conMalla.length,61,'61 carreras con malla');
for(const c of conMalla)assert.ok(MU[c.malla],c.n+' declara '+c.malla+' y no está en mallas-usach.js');
assert.equal(Object.keys(MU).sort().join(),conMalla.map(c=>c.malla).sort().join(),'sin mallas que nadie declara');
assert.equal(new Set(usach.map(c=>c.n)).size,usach.length,'sin carreras repetidas');
// submit_catalog_report rechaza p_carrera de más de 80 caracteres (consenso_periodo.sql).
for(const c of conMalla)assert.ok(c.malla.length<=80,c.malla+' pasa de 80 caracteres: los reportes de ponderaciones fallarían');
for(const n of ['Ingeniería Comercial en Economía','Ingeniería Civil en Informática y Computación','Pedagogía en Física y Matemática','Contador Público y Auditor (Vespertino)'])
  assert.ok(usach.some(c=>c.n===n&&!c.malla),n+' sigue declarable, sin malla');

for(const [k,m] of Object.entries(MU)){
  assert.ok(m[1]&&m[1].length>=4,k+' tiene ramos en 1°');
  const todos=Object.values(m).flat();
  assert.equal(new Set(todos).size,todos.length,k+' no repite un ramo en dos semestres');
  for(const r of todos){
    assert.doesNotMatch(r,/electivo|^pr[aá]ctica( profesional)?( [IVX]+)?$|^titulaci[oó]n$/i,k+': no es un ramo: '+r);
    assert.doesNotMatch(r,/\*|\s{2}|^\s|\s$| ü |Programacióm|Estatégica|BACHILLER|fl(c|ci)/,k+': errata o marca del PDF: '+r);
  }
  const c=conMalla.find(x=>x.malla===k);
  const ultimo=Math.max(...Object.keys(m).map(Number));
  assert.ok(!c.semestres||c.semestres>=ultimo,k+': la duración declarada no corta la malla');
}

// Prerrequisitos y siglas de las resoluciones: solo ramos de la malla, y un
// requisito siempre va en un semestre anterior.
const RQ=run("requisitosExtraDe('usach')"),SG=run("siglasExtraDe('usach')");
assert.equal(Object.keys(RQ).length,10,'10 carreras con prerrequisitos');
for(const [k,o] of Object.entries(RQ)){
  const nivel={};for(const [s,a] of Object.entries(MU[k]))a.forEach(r=>{nivel[r]=+s});
  for(const [r,pide] of Object.entries(o))for(const p of pide.split(';')){
    assert.ok(nivel[r]&&nivel[p],k+': '+r+' ← '+p+' no está en la malla');
    assert.ok(nivel[p]<nivel[r],k+': '+r+' pide '+p+', que no va antes');
  }
}
for(const [k,o] of Object.entries(SG)){
  const todos=Object.values(MU[k]).flat();
  for(const [r,s] of Object.entries(o)){assert.ok(todos.includes(r),k+': sigla de '+r);assert.match(s,/^\d{5,6}$/,k+': '+r)}
  assert.equal(new Set(Object.values(o)).size,Object.keys(o).length,k+': siglas sin repetir');
}
assert.equal(RQ['USACH-INGENIERIA-CIVIL-EN-ELECTRICIDAD']['Redes Eléctricas I'],'Álgebra II para Ingeniería;Cálculo II para Ingeniería');
assert.equal(SG['USACH-INGENIERIA-CIVIL-EN-ELECTRICIDAD']['Redes Eléctricas I'],'11157');
assert.equal(run("semestresDeCarrera('usach','USACH-DISENO-INDUSTRIAL')"),9,'Diseño Industrial dura 9');

// Casos puntuales contra el PDF.
assert.equal(run("mallaDeCarrera('usach','USACH-INGENIERIA-CIVIL-INDUSTRIAL')[1].join('|')"),['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Industrial','Introducción al Diseño en la Ingeniería'].join('|'));
assert.ok(run("mallaDeCarrera('usach','USACH-ENFERMERIA')[9].includes('Internado Enfermería Comunitaria')"),'internados de Enfermería en 9°');
assert.ok(run("mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-INGLES')[4].includes('Fundamentos de Lingüística General')"),'el casillero partido en dos líneas queda como un ramo');
assert.equal(run("semestresDeCarrera('usach','USACH-INGENIERIA-DE-EJECUCION-EN-MINAS')"),8,'una ejecución dura 8');
assert.equal(run("semestresDeCarrera('usach','USACH-TECNICO-UNIVERSITARIO-EN-ANALISIS-QUIMICO-Y-FISICO')"),6,'el técnico dura 6');
assert.equal(run("semestresDeCarrera('usach','USACH-INGENIERIA-FISICA')"),12,'Ingeniería Física dura 12');
assert.ok(usach.some(c=>c.n==='Terapia Ocupacional'&&c.malla==='USACH-TERAPIA-OCUPACIONAL'),'Terapia Ocupacional declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-TERAPIA-OCUPACIONAL')[1].includes('Concepto Histórico de las Terapias Ocupacionales')"),'Terapia Ocupacional trae su 1° del PDF');
assert.equal(run("semestresDeCarrera('usach','USACH-TERAPIA-OCUPACIONAL')"),10,'Terapia Ocupacional dura 10: las Prácticas Profesionales siguen en 10°');
assert.ok(usach.some(c=>c.n==='Ingeniería Estadística'&&c.malla==='USACH-INGENIERIA-ESTADISTICA'),'Ingeniería Estadística declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-INGENIERIA-ESTADISTICA')[1].includes('Introducción a la Probabilidad y Estadística')"),'Ingeniería Estadística trae su 1° del PDF');
assert.ok(usach.some(c=>c.n==='Ingeniería de Alimentos'&&c.malla==='USACH-INGENIERIA-DE-ALIMENTOS'),'Ingeniería de Alimentos declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-INGENIERIA-DE-ALIMENTOS')[1].includes('Introducción a la Ingeniería de Alimentos')"),'Ingeniería de Alimentos trae su 1° del PDF');
assert.ok(usach.some(c=>c.n==='Gestión de Personas'&&c.malla==='USACH-GESTION-DE-PERSONAS'),'Gestión de Personas declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-GESTION-DE-PERSONAS')[1].includes('Introducción a la Gestión de Personas')"),'Gestión de Personas trae su 1° del PDF');
assert.equal(run("semestresDeCarrera('usach','USACH-GESTION-DE-PERSONAS')"),9,'Gestión de Personas dura 9');
assert.ok(usach.some(c=>c.n==='Medicina'&&c.malla==='USACH-MEDICINA'),'Medicina declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-MEDICINA')[1].includes('Anatomía Humana I')"),'Medicina trae su 1° del PDF');
assert.ok(run("mallaDeCarrera('usach','USACH-MEDICINA')[14].includes('Internado Ginecología y Obstetricia')"),'Medicina trae su 14° del PDF');
assert.equal(run("semestresDeCarrera('usach','USACH-MEDICINA')"),14,'Medicina dura 14');
assert.ok(usach.some(c=>c.n==='Pedagogía en Educación General Básica'&&c.malla==='USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA'),'Pedagogía Básica declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA')[1].includes('Abordajes Interseccionales de las Infancias')"),'Pedagogía Básica trae su 1° del PDF');
assert.ok(run("mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA')[10].includes('Seminario de Título II')"),'Pedagogía Básica trae su 10° del PDF');
assert.ok(!run("mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA')[7].some(r=>/Menci[oó]n/.test(r))"),'Pedagogía Básica: los ramos de mención no entran');
assert.equal(run("semestresDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA')"),11,'Pedagogía Básica dura 10 y no declara semestres: se ofrece el mínimo de 11, como las de 10–11');
assert.ok(usach.some(c=>c.n==='Pedagogía en Educación Física'&&c.malla==='USACH-PEDAGOGIA-EN-EDUCACION-FISICA'),'Educación Física declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-FISICA')[1].includes('Fundamentos de la Motricidad Humana')"),'Educación Física trae su 1° del PDF');
assert.ok(run("mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-FISICA')[10].includes('Ética y Desempeño Profesional Docente')"),'Educación Física trae su 10° del PDF');
assert.equal(run("semestresDeCarrera('usach','USACH-PEDAGOGIA-EN-EDUCACION-FISICA')"),11,'Educación Física dura 10 y no declara semestres: se ofrece el mínimo de 11');
assert.ok(usach.some(c=>c.n==='Licenciatura en Historia'&&c.malla==='USACH-LICENCIATURA-EN-HISTORIA'),'Licenciatura en Historia declara su malla sin cambiar de nombre');
assert.ok(run("mallaDeCarrera('usach','USACH-LICENCIATURA-EN-HISTORIA')[1].includes('Pueblos y Culturas Originarias de América')"),'Licenciatura en Historia trae su 1° del PDF');
assert.ok(run("mallaDeCarrera('usach','USACH-LICENCIATURA-EN-HISTORIA')[7].includes('Neoliberalismo y Movimientos Sociales en Chile')"),'Licenciatura en Historia trae su 7° del PDF');
assert.equal(run("semestresDeCarrera('usach','USACH-LICENCIATURA-EN-HISTORIA')"),8,'Licenciatura en Historia dura 8');
const PQB="mallaDeCarrera('usach','USACH-PEDAGOGIA-EN-QUIMICA-Y-BIOLOGIA')";
assert.ok(usach.some(c=>c.n==='Pedagogía en Química y Biología'&&c.malla==='USACH-PEDAGOGIA-EN-QUIMICA-Y-BIOLOGIA'&&!c.semestres),'Pedagogía en Química y Biología declara su malla sin cambiar de nombre y sin semestres (dura 10)');
assert.ok(run(PQB),'mallaDeCarrera encuentra Pedagogía en Química y Biología');
assert.equal(run("Object.keys("+PQB+").join()"),'1,2,3,4,5,6,7,8,9,10','Pedagogía en Química y Biología trae los 10 semestres del PDF');
assert.ok(run(PQB+"[1].includes('Aprendizaje Autónomo: Lectura y escritura científica')"),'Pedagogía en Química y Biología trae su 1° del PDF');
assert.ok(run(PQB+"[10].includes('Práctica Profesional III: Enseñanza de la Química')"),'Pedagogía en Química y Biología trae su 10° del PDF');
assert.ok(!run("Object.values("+PQB+").flat().some(r=>/electivo|Físicoqu|Curriculum/i.test(r))"),'Pedagogía en Química y Biología: sin electivos ni erratas del PDF');
assert.equal(run("semestresDeCarrera('usach','USACH-PEDAGOGIA-EN-QUIMICA-Y-BIOLOGIA')"),11,'Pedagogía en Química y Biología dura 10 y no declara semestres: se ofrece el mínimo de 11');
assert.equal(run("mallaDeCarrera('unab','USACH-DERECHO')"),null,'no se cruza con otra universidad');
assert.ok(run("carrerasDeclarables('usach').some(c=>c.malla==='USACH-INGENIERIA-CIVIL-EN-MINAS'&&coincideBusquedaCarrera(c,'minas'))"));
assert.ok(run("carrerasDeclarables('usach').filter(c=>coincideBusquedaCarrera(c,'informática')).length>=4"),'el Plan Común se encuentra buscando «informática»');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/mallas-usach\.js/,'deploy.yml publica mallas-usach.js');
console.log('OK USACH: 61 mallas desde las fuentes oficiales, 77 carreras declarables');
