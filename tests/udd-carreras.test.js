// La UDD entra con sus carreras oficiales y las mallas de mallas-udd.js. Lo que
// no puede pasar: que una carrera prometa una malla que no está, que la malla
// traiga casilleros que no son ramos, que el archivo no se pida al elegirla o
// que la UDD herede algo de otra universidad.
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

// El archivo se pide al elegir la UDD, antes de tener la malla en memoria.
run("cargarMallasUC('udd')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-udd\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-udd.js','utf8'),ctx);
const MU=run('MALLAS_UDD_EXTRA'),udd=run('CARRERAS_DECLARABLES.udd');

assert.ok(run("tenantsVisibles().some(([codigo])=>codigo==='udd')"),'la UDD se ofrece al elegir universidad');
assert.ok(udd.length>=39,'trae la lista oficial completa');
assert.equal(new Set(udd.map(c=>c.n)).size,udd.length,'sin nombres repetidos');

// Ninguna carrera promete una malla que no existe, y ninguna malla queda huérfana.
for(const c of udd.filter(c=>c.malla))assert.ok(MU[c.malla],c.n+' declara '+c.malla+' y no está en mallas-udd.js');
const declaradas=new Set(udd.map(c=>c.malla).filter(Boolean));
for(const k of Object.keys(MU))assert.ok(declaradas.has(k),k+' no la declara ninguna carrera');
assert.equal(udd.filter(c=>!c.malla).map(c=>c.n).sort().join(' | '),
  'Medicina',
  'sin malla quedan solo las que no publican una por semestre');

for(const [k,m] of Object.entries(MU)){
  assert.ok(m[1]&&m[1].length,k+' tiene ramos en 1°');
  for(const [s,ramos] of Object.entries(m)){
    assert.equal(new Set(ramos).size,ramos.length,k+' '+s+'° sin repetidos');
    for(const r of ramos){
      assert.doesNotMatch(r,/^(electivo|optativo|minor|major|menci[oó]n|mag[ií]ster|cr[eé]ditos extra|programa complementario|examen de)|\*|\((ingl[eé]s|verano)\)/i,k+': no es un ramo: '+r);
      // Los casilleros dobles de la línea de habilidades son dos asignaturas.
      assert.doesNotMatch(r,/(Oral|Escrita|Lectura Crítica|Pensamiento Crítico) ?\//,k+': casillero doble sin separar: '+r);
    }
  }
}

// El cargador encuentra la malla de la carrera y solo en la UDD.
assert.ok(run("mallaDeCarrera('udd','UDD-INGENIERIA-COMERCIAL')[1].includes('Álgebra')"),'Comercial 1°');
assert.ok(run("mallaDeCarrera('udd','UDD-ENFERMERIA-CONCEPCION')[2].includes('Lectura Crítica')"),'Concepción tiene su propia Enfermería');
assert.ok(run("mallaDeCarrera('udd','UDD-ENFERMERIA-SANTIAGO')[4].includes('Lectura Crítica')"),'y Santiago la suya');
assert.equal(run("mallaDeCarrera('udd','UDD-MEDICINA')"),null,'Medicina no inventa una malla');
assert.equal(run("mallaDeCarrera('uandes','UDD-DERECHO')"),null,'no se cruza con otra universidad');
assert.equal(run("semestresDeCarrera('udd','UDD-DOBLE-GRADO-INGENIERIA-COMERCIAL-DERECHO')"),12,'el doble grado ofrece sus 12 semestres');

// Sin lista heredada, la UDD no recibe las carreras de la FEN.
assert.deepEqual(Object.keys(run("carrerasFor('udd')")),[],'la UDD no hereda carreras de la FEN');
assert.equal(run("carrerasFor('fen')['IC']"),'Ing. Comercial','la FEN conserva las suyas');

// Sin sigla, el ramo se compara por su nombre normalizado, como en UAI y UAndes.
assert.equal(run(`claveRamoCurso({id:'r1',nombre:'Microeconomía',origen:{tenant:'udd',carrera:'UDD-INGENIERIA-COMERCIAL',ramoKey:'microeconomia'},categorias:[],gates:[]},'udd')`),'microeconomia');
// Que cada carrera UDD termine el onboarding lo prueba onboarding-todos-entran.
console.log('OK: carreras y mallas UDD oficiales, cargadas solo para la UDD');

// Las tres que se sumaron el 2026-12-08 declaran su largo, para que el
// onboarding no ofrezca 11 semestres.
for(const [n,sem] of [['Bachillerato en Medicina',2],['Ingeniería Civil Plan Común',4],['Doble Título Ingeniería Comercial + Diseño',12]]){
  const c=udd.find(x=>x.n===n);
  assert.ok(c&&c.malla&&MU[c.malla],n+' tiene malla');
  assert.equal(c.semestres,sem,n+' declara '+sem+' semestres');
  assert.equal(Math.max(...Object.keys(MU[c.malla]).map(Number)),sem,n+' llega a su último semestre');
}

// Doble grado Periodismo + FPE (#1445), del PDF de la Facultad de Comunicaciones:
// 8 semestres, ramos de los dos grados y sin los casilleros que no son ramos.
{
  const c=udd.find(x=>x.n==='Periodismo y Comunicación + Licenciatura en Filosofía, Política y Economía (Santiago)');
  assert.ok(c&&c.malla&&MU[c.malla],'el doble grado con FPE tiene malla');
  const m=MU[c.malla];
  assert.equal(Math.max(...Object.keys(m).map(Number)),8,'llega a 8°');
  assert.equal(run(`semestresDeCarrera('udd',${JSON.stringify(c.malla)})`)>=8,true);
  assert.ok(m[1].includes('Alfabetización Mediática 1'),'Periodismo en 1°');
  assert.ok(m[1].includes('Principios de Filosofía, Política y Economía'),'FPE en 1°');
  assert.ok(m[7].includes('Introducción a la Elección Pública'),'FPE en 7°');
  assert.ok(m[8].includes('Proyecto de Título')&&m[8].includes('Mercado y Sociedad'));
  // Como en la base de Periodismo y en el doble de Publicidad.
  for(const [ramo,sem] of [['Semana i',4],['Prepráctica 1',5],['Prepráctica 2',6],['Práctica Profesional',8]])assert.ok(m[sem].includes(ramo),ramo+' en '+sem+'°');
  assert.ok(MU['UDD-PERIODISMO-Y-COMUNICACION'][1].includes('Fotoperiodismo'),'la malla base no cambia');
}

// Siglas por carrera (2026-12-11), sacadas de los programas que publica cada
// facultad. El mismo nombre cambia de sigla según la facultad, así que van por
// carrera y solo con la carrera con que se cargó el ramo.
const SU=run('SIGLAS_UDD_EXTRA');
for(const [cod,t] of Object.entries(SU)){
  assert.ok(MU[cod],cod+': la tabla es de una carrera con malla');
  const ramos=Object.values(MU[cod]).flat();
  for(const [n,s] of Object.entries(t)){
    assert.ok(ramos.includes(n),cod+': la sigla es de un ramo de su malla: '+n);
    assert.match(s,/^[A-Z]{1,6}(\d{3}|DCP\d{2})[A-Z]?$/,cod+': forma de sigla UDD: '+s);
  }
  assert.equal(new Set(Object.values(t)).size,Object.keys(t).length,cod+': sin siglas repetidas');
}
assert.ok(Object.values(SU).reduce((n,t)=>n+Object.keys(t).length,0)>=350,'las siglas de los programas publicados');
const siglaUdd=(nombre,carrera,extra={})=>run(`siglaDeRamo(${JSON.stringify({nombre,origen:carrera===undefined?{tenant:'udd'}:{tenant:'udd',carrera},...extra})},'udd')`);
assert.equal(siglaUdd('Lectura Crítica','UDD-DERECHO'),'DDCP13');
assert.equal(siglaUdd('Lectura Crítica','UDD-PERIODISMO-Y-COMUNICACION'),'PEDCP13','mismo nombre, otra facultad, otra sigla');
assert.equal(siglaUdd('Contabilidad I','UDD-INGENIERIA-COMERCIAL'),'ECF122');
assert.equal(siglaUdd('Lectura Crítica'),null,'sin carrera no se adivina la facultad');
for(const [n,c] of [['Microeconomía','UDD-INGENIERIA-COMERCIAL'],['Teorías Psicodinámicas','UDD-PSICOLOGIA'],['Guion I','UDD-CINE-Y-COMUNICACION-AUDIOVISUAL']])
  assert.equal(siglaUdd(n,c),null,'dos programas con siglas distintas: no se elige: '+n);
assert.equal(siglaUdd('Contabilidad I','UDD-INGENIERIA-COMERCIAL',{sigla:'SYN123'}),'SYN123','la sigla guardada manda');
assert.equal(run(`siglaDeRamo({nombre:'Lectura Crítica',origen:{tenant:'udp',carrera:'UDD-DERECHO'}},'udp')`),null,'no se cruza con otra universidad');

// La protección que pidió Lucas: con o sin sigla, el reporte de ponderaciones
// de la UDD cae en el mismo grupo, el de su nombre. Ni la clave local ni la
// que se manda al servidor usan la sigla fuera de la UC.
const conSigla={id:'r2',nombre:'Contabilidad I',origen:{tenant:'udd',carrera:'UDD-INGENIERIA-COMERCIAL',ramoKey:'contabilidad i'},categorias:[],gates:[]};
ctx.__r=conSigla;run('sellarDatosCatalogo(__r)');
assert.equal(conSigla.sigla,'ECF122','el ramo de la malla queda sellado con su sigla');
assert.equal(conSigla.origen.ramoKey,'contabilidad i','la clave de consenso no cambia');
const sinSigla={id:'r3',nombre:'Contabilidad I',origen:{tenant:'udd',carrera:'UDD-INGENIERIA-COMERCIAL',ramoKey:'contabilidad i'},categorias:[],gates:[]};
ctx.__a=conSigla;ctx.__b={...sinSigla,origen:{...sinSigla.origen,carrera:'UDD-DOBLE-GRADO-INGENIERIA-COMERCIAL-DERECHO'},sigla:undefined};
assert.equal(run('claveReporte(__a)'),run('claveReporte(__b)'),'mismo grupo con y sin sigla');
assert.equal(run('claveReporte(__a)'),'contabilidad i');
assert.equal(run('siglaReporteUC(__a)'),null,'al servidor no viaja sigla: agrupa por nombre');
// La comparación con el curso (curso_notas) sí pasa a la sigla, como en la
// UDP: cada dispositivo retira su clave anterior al subir la nueva.
assert.equal(run(`claveRamoCurso(__a,'udd')`),'ECF122');
const manualUdd={nombre:'Contabilidad I',origen:null};ctx.__r=manualUdd;run('sellarDatosCatalogo(__r)');
assert.equal(manualUdd.sigla,undefined,'un ramo escrito a mano no recibe sigla');
console.log('OK UDD: siglas por carrera desde los programas, sin tocar el consenso por nombre');

// Admisión 2027: la UDD cambió la malla de varias carreras. Quien entra en 2027
// ve solo la nueva, y quien entró antes conserva la suya, con el mismo código.
const nombresUdd=g=>run(`carrerasDeclarables('udd',${g}).map(c=>c.n)`);
const nuevos=udd.filter(c=>/-2027$/.test(c.malla||''));
assert.equal(nuevos.length,16,'los planes que cambiaron para 2027');
for(const c of nuevos){
  assert.equal(c.desdeIngreso,2027,c.n+' parte en 2027');
  assert.match(c.n,/ \(plan 2027\)$/);
  assert.ok(nombresUdd(2027).includes(c.n)&&!nombresUdd(2026).includes(c.n),c.n+' solo para ingresos 2027');
  assert.ok(Math.max(...Object.keys(MU[c.malla]).map(Number))<=c.semestres,c.n+' cabe en sus semestres');
  for(const anterior of udd.filter(x=>c.alias.includes(x.n))){
    assert.equal(anterior.hastaIngreso,2026,anterior.n+' queda para ingresos hasta 2026');
    assert.ok(nombresUdd(2026).includes(anterior.n)&&!nombresUdd(2027).includes(anterior.n),anterior.n+' no se le ofrece a un novato 2027');
  }
}
assert.ok(run("mallaDeCarrera('udd','UDD-DERECHO-2027')[1].includes('Instituciones Políticas')"));
assert.ok(run("mallaDeCarrera('udd','UDD-DERECHO')[1].includes('Historia del Derecho')"),'la malla anterior de Derecho no cambia');
assert.equal(siglaUdd('Emprender con Impacto','UDD-INGENIERIA-COMERCIAL'),'ECS225','quien entró antes conserva su sigla');
assert.equal(siglaUdd('Contabilidad I','UDD-INGENIERIA-COMERCIAL-2027'),'ECF122');
assert.equal(siglaUdd('Emprendimiento I','UDD-INGENIERIA-COMERCIAL-2027'),null,'un ramo renombrado no hereda sigla');
console.log('OK UDD: planes 2027 aparte de los anteriores');

// Prerrequisitos de los programas publicados: cada ramo y cada requisito existe
// en esa malla con el mismo nombre, y el requisito va en un semestre anterior.
const RU=run('REQUISITOS_UDD_EXTRA');let conRequisito=0;
for(const cod of Object.keys(RU)){
  assert.ok(MU[cod],cod+' tiene malla');
  const semestre={};
  for(const [s,lista] of Object.entries(MU[cod]))for(const n of lista)semestre[n]=Math.min(semestre[n]||99,Number(s));
  for(const [ramo,texto] of Object.entries(RU[cod])){
    assert.ok(semestre[ramo],`${cod}: ${ramo} está en la malla`);conRequisito++;
    for(const pide of texto.split(';').filter(x=>x&&x[0]!=='*'))assert.ok(semestre[pide]<semestre[ramo],`${cod}: ${ramo} va después de ${pide}`);
  }
}
assert.ok(conRequisito>350);
assert.equal(RU['UDD-INGENIERIA-COMERCIAL']['Finanzas'],'Contabilidad II');
assert.equal(RU['UDD-DERECHO-2027'],undefined,'un plan rediseñado espera a sus programas');
assert.equal(RU['UDD-INGENIERIA-COMERCIAL-2027']['Proyecto de Análisis de Datos'],undefined,'no hereda si el requisito cambió de nombre');
console.log(`OK UDD: ${conRequisito} ramos con prerrequisito publicado, todos dentro de su malla`);
