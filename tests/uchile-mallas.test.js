// La U. de Chile suma las mallas de admisión 2026 del resto de las facultades
// (mallas-uchile.js, sin siglas). Lo que no puede pasar: que una carrera
// prometa una malla que no está, que entren casilleros que no son ramos
// (CFG, electivos, deportivos, cursos libres), que un ramo se repita en dos
// semestres, que la duración ofrezca semestres de más, o que las carreras sin
// malla dejen de poder declararse.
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
vm.runInContext(fs.readFileSync(raiz+'mallas-uchile.js','utf8'),ctx);
const CU=run('CURSOS_MALLA_UCHILE'),fen=run('CARRERAS_DECLARABLES.fen');

const uch=fen.filter(c=>c.malla&&c.malla.startsWith('UCH-'));
for(const c of uch)assert.ok(CU[c.malla],c.n+' declara '+c.malla+' y no está en mallas-uchile.js');
assert.equal(Object.keys(CU).sort().join(),[...new Set(uch.map(c=>c.malla))].sort().join(),'sin mallas que nadie declara');
assert.ok(uch.length>=75,'al menos 75 opciones UChile con malla ('+uch.length+')');
// Las cinco que faltaban (2026-12-19) conservan su nombre: quien ya la declaró
// sin malla sigue encontrándola igual, y ahora puede tomar su malla.
for(const [n,m] of [['Interpretación Musical','UCH-INTERPRETACION-MUSICAL'],['Medicina Veterinaria','UCH-VETERINARIA'],
  ['Programa Académico de Bachillerato','UCH-BACHILLERATO'],['Derecho','UCH-DERECHO-2002'],['Contador Auditor','UCH-CA-2020']])
  assert.equal(fen.find(c=>c.n===n)?.malla,m,n+' sigue declarable con el mismo nombre y ahora con malla');

// Las de Beauchef, Derecho y Contador Auditor llegaron antes con otro criterio
// (tablas de facultad, con siglas); acá se revisan solo las de admisión.
const PREVIAS=new Set(['PLAN-COMUN','BIOTECNOLOGIA','COMPUTACION','ELECTRICA','INDUSTRIAL','MATEMATICA','MECANICA','MINAS','QUIMICA',
  'GEOLOGIA','ASTRONOMIA','GEOFISICA','FISICA','CIVIL','CIVIL-ESTRUCTURAS','CIVIL-HIDRAULICA','CIVIL-TRANSPORTE','DERECHO','CA-2026','DERECHO-2002','CA-2020','CA-2013'].map(x=>'UCH-'+x));
const nuevas=Object.entries(CU).filter(([k])=>!PREVIAS.has(k));
assert.ok(nuevas.length>=60,'60 mallas de admisión ('+nuevas.length+')');
for(const [k,m] of nuevas){
  const todos=Object.values(m).flat();
  for(const r of todos){
    assert.ok(Array.isArray(r)&&r.length===3&&typeof r[0]==='string','fila [nombre, sigla, SCT] en '+k);
    assert.ok(r[2]===null||(Number.isInteger(r[2])&&r[2]>0&&r[2]<=30),k+': SCT raro en '+r[0]);
    assert.doesNotMatch(r[0],/^(electivo|cfg|curso (de formaci[oó]n general|libre|complementario|menci[oó]n)|formaci[oó]n (general|profesional electiva)|deportivo|actividades recreativas|internado electivo|pr[aá]ctica profesional$|examen de t[ií]tulo)/i,k+': no es un ramo: '+r[0]);
    assert.doesNotMatch(r[0],/\*|\s{2}|^\s|\s$|\S- /,k+': marca, guion de corte o espacio sobrante: '+r[0]);
    assert.notEqual(r[0],r[0].toUpperCase(),k+': quedó en mayúsculas: '+r[0]);
  }
  const nombres=todos.map(r=>run('normName')(r[0]));
  assert.equal(new Set(nombres).size,nombres.length,k+' no repite un ramo en dos semestres');
}

// Duraciones: lo declarado manda y nunca queda bajo el último semestre con ramos.
for(const c of uch.filter(c=>c.semestres)){
  const ult=Math.max(...Object.keys(CU[c.malla]).map(Number));
  assert.ok(c.semestres>=ult,c.n+': dura '+c.semestres+' pero tiene ramos en '+ult+'°');
  assert.equal(run(`semestresDeCarrera('fen',${JSON.stringify(c.malla)})`),c.semestres,c.n+' ofrece sus semestres, no 11');
}

// Casos puntuales contra el PDF.
const malla=(c,s)=>run(`mallaDeCarrera('fen',${JSON.stringify(c)})`)[s];
assert.ok(malla('UCH-MEDICINA',1).includes('Anatomía I'),'Medicina 1°');
assert.ok(malla('UCH-SONIDO',1).includes('Teclado funcional I')&&!malla('UCH-SONIDO',2).includes('Teclado funcional I'),'Sonido: el anual queda en su primer semestre');
assert.ok(malla('UCH-SONIDO',10).includes('Memoria de título 2'),'Sonido 10°');
assert.ok(malla('UCH-MEDICINA',11).includes('Internado de medicina interna'),'internados de Medicina en 11°');
assert.equal(run("semestresDeCarrera('fen','UCH-MEDICINA')"),14);
assert.equal(run("semestresDeCarrera('fen','UCH-PED-MEDIA')"),3,'la pedagogía para licenciados dura 3');
assert.equal(malla('UCH-TECMED',3),undefined,'Tecnología Médica general: solo lo común a las cinco menciones');
assert.ok(malla('UCH-TECMED-OFTALMOLOGIA',5).includes('Optometría I'),'mención con su plan completo');
assert.equal(malla('UCH-LING-LITERATURA',5),undefined,'Lingüística y Literatura: solo lo común a las dos menciones');
assert.ok(malla('UCH-HISTORIA',1).includes('Sociedades indígenas en América'),'nombres propios con mayúscula');
assert.equal(run("creditosDe('Anatomía I','fen',null,null,'UCH-MEDICINA')"),6,'SCT del PDF');
assert.equal(run("mallaDeCarrera('udd','UCH-MEDICINA')"),null,'no se cruza con otra universidad');
assert.ok(run("carrerasDeclarables('fen').some(c=>c.malla==='UCH-PSICOLOGIA'&&coincideBusquedaCarrera(c,'psicolog'))"));
// Psicología: SCT del «Plan de Formación» de FACSO (docs/mallas-uchile.md), sin
// tocar ramos, semestres ni siglas.
{
  const psi=CU['UCH-PSICOLOGIA'],todos=Object.values(psi).flat();
  const sct=n=>todos.find(([x])=>x===n)?.[2];
  assert.equal(sct('Filosofía'),5,'Psicología: Filosofía 5 SCT');
  assert.equal(sct('Inglés I'),3,'Psicología: Inglés I 3 SCT');
  assert.equal(sct('Teorías y sistemas psicológicos'),4,'Psicología: Teorías y sistemas psicológicos 4 SCT');
  for(const s of [1,2,3,4])for(const [n,,c] of psi[s])assert.equal(typeof c,'number','Psicología '+s+'°: '+n+' sin SCT');
  assert.ok(todos.every(r=>r[1]===null),'Psicología: las siglas siguen en null');
  assert.deepEqual(Object.fromEntries(Object.entries(psi).map(([s,r])=>[s,r.length])),{1:6,2:6,3:7,4:7,5:5,7:1,8:1,9:1,10:1},'Psicología: los mismos ramos por semestre');
  assert.equal(run("creditosDe('Psicología del desarrollo I','fen',null,null,'UCH-PSICOLOGIA')"),5,'el SCT llega al ramo por nombre');
}
assert.ok(malla('UCH-VETERINARIA',10).includes('Internado de medicina veterinaria'),'Veterinaria: internados en 10°');
assert.ok(malla('UCH-VETERINARIA',2).includes('Estructura macroscópica del organismo animal')&&!malla('UCH-VETERINARIA',3).includes('Estructura macroscópica del organismo animal'),'Veterinaria: la unidad anual queda en su primer semestre');
assert.equal(malla('UCH-BACHILLERATO',3),undefined,'Bachillerato general: solo lo común a las dos menciones');
assert.ok(malla('UCH-BACHILLERATO-CIENCIAS',3).includes('Física 2'),'Bachillerato Ciencias 3°');
assert.ok(malla('UCH-IM-CANTO',5).includes('Ópera I')&&!malla('UCH-IM-CANTO',5).includes('Instrumento principal I'),'Canto lleva Canto I, no Instrumento principal I');
assert.equal(malla('UCH-IM-PIANO',2),undefined,'Interpretación Musical: la etapa básica es anual (1° y 3°)');
assert.ok(malla('UCH-IM-ORGANO',13).includes('Instrumento principal V'),'Órgano 13°');
assert.ok(malla('UCH-DERECHO-2002',8).includes('Profesión Jurídica'),'Derecho 2002: Profesión Jurídica desde 8°');
assert.equal(Object.values(CU['UCH-DERECHO-2002']).flat().length,40,'Derecho 2002: 38 obligatorias + Clínicas Jurídicas I + seminario de memoria');
assert.ok(malla('UCH-CA-2020',9).includes('Auditoría IV: auditoría TIC'),'Contador Auditor 2020 9°');
assert.ok(run("carrerasDeclarables('fen',2024)").some(c=>c.malla==='UCH-CA-2020'),'Contador Auditor 2020 para ingresos hasta 2025');
assert.ok(!run("carrerasDeclarables('fen',2026)").some(c=>c.malla==='UCH-CA-2020'),'y no para 2026');
assert.ok(run("carrerasDeclarables('fen',2017)").some(c=>c.malla==='UCH-CA-2013'),'Contador Auditor plan 2013 para ingresos 2013-2019');
assert.ok(!run("carrerasDeclarables('fen',2020)").some(c=>c.malla==='UCH-CA-2013'),'y no desde 2020');
assert.equal(Object.values(CU['UCH-CA-2013']).flat().reduce((t,r)=>t+r[2],0),300-6*6-2*4,'plan 2013: 300 créditos menos 6 electivos y 4 libres');
assert.equal(Object.values(CU['UCH-CA-2020']).flat().reduce((t,r)=>t+r[2],0),300-3*6-3*2,'plan 2020: 300 créditos menos 3 electivos y 3 libres');
assert.ok(malla('UCH-CA-2020',1).includes('Inglés')&&malla('UCH-CA-2020',2).includes('Inglés I'),'plan 2020: «Inglés» en 1° e «Inglés I» en 2°, como el decreto');
console.log('OK UChile: '+uch.length+' opciones con malla, sin casilleros que no son ramos');

// Prerrequisitos (REQUISITOS_UCHILE_EXTRA y REQUISITOS_FEN): cada ramo y cada
// requisito existe en esa malla con el mismo nombre, y el requisito va en un
// semestre anterior. Lo que no es un ramo de la malla lleva «*».
vm.runInContext(fs.readFileSync(raiz+'src/plan-carrera/requisitos-fen.js','utf8'),ctx);
const RQ=run("requisitosExtraDe('fen')");let conRequisito=0;
for(const [cod,ramos] of Object.entries(RQ)){
  const m=run(`mallaDeCarrera('fen',${JSON.stringify(cod)})`),semestre={};
  assert.ok(m,cod+' tiene malla');
  for(const [s,lista] of Object.entries(m))for(const n of lista)semestre[n]=Math.min(semestre[n]||99,Number(s));
  for(const [ramo,texto] of Object.entries(ramos)){
    assert.ok(semestre[ramo],`${cod}: ${ramo} está en la malla`);conRequisito++;
    for(const pide of texto.split(';').filter(x=>x&&x[0]!=='*'))assert.ok(semestre[pide]<semestre[ramo],`${cod}: ${ramo} va después de ${pide}`);
  }
}
assert.ok(conRequisito>1700,'ramos con prerrequisito: '+conRequisito);
assert.equal(RQ['UCH-PLAN-COMUN']['Electromagnetismo'],'Cálculo en varias variables;Ecuaciones diferenciales ordinarias;Mecánica');
assert.equal(RQ['UCH-INDUSTRIAL']['Marketing'],'Modelamiento y optimización;Estadística;Evaluación de proyectos');
assert.equal(RQ['UCH-DERECHO']['Derecho Civil VII'],'Derecho Civil V;Derecho Comercial I');
assert.equal(RQ['UCH-DERECHO-2002']['Derecho Civil VII'],'Derecho Civil III;Derecho Comercial I','cada plan de Derecho pide lo suyo');
assert.equal(RQ.IC['Finanzas I'],'Finanzas;Contabilidad Empresarial I');
assert.equal(RQ.IC['Tecnología y Sistemas de Información'],undefined,'un ramo que la malla 2026 movió antes de su requisito queda sin fuente');
assert.equal(RQ['UCH-MEDICINA']['Bioquímica'],'Química general y orgánica','reglamento nuevo de Medicina, no el plan antiguo');
{
  // La licenciatura son todos los ramos hasta 10°: cada uno tiene que quedar pedido, directo o en cadena.
  const med=RQ['UCH-MEDICINA'],vistos=new Set(),sigue=n=>{(med[n]||'').split(';').filter(p=>p&&p[0]!=='*').forEach(p=>{if(!vistos.has(p)){vistos.add(p);sigue(p);}});};
  sigue('Internado de medicina interna');
  for(let s=1;s<=10;s++)malla('UCH-MEDICINA',s).forEach(n=>assert.ok(vistos.has(n),'el internado pide '+n));
}
assert.equal(RQ['UCH-TECMED-OFTALMOLOGIA']['Genética'],RQ['UCH-TECMED']['Genética'],'las menciones comparten 1° y 2°');
console.log(`OK UChile: ${conRequisito} ramos con prerrequisito publicado, todos dentro de su malla`);
