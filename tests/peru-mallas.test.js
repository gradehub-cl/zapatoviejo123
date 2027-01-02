// Las mallas de Perú se bajan con la universidad y traen todo lo suyo: carreras,
// siglas, créditos y prerrequisitos (data.js va al tope de su peso). Lo que no
// puede pasar: que el archivo no se pida o no se publique, que una carrera
// prometa una malla que no está, que quede un casillero de electivo como ramo,
// que un ramo pida uno que viene después o que lo de una universidad se vea en otra.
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
const plano=x=>JSON.parse(JSON.stringify(x));

const archivos=run('ARCHIVO_MALLAS'),deploy=fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8');
const deTenants=Object.keys(archivos).filter(t=>run(`(TENANTS['${t}']||{}).pais`)==='pe');
const enDisco=fs.readdirSync(raiz).filter(f=>/^mallas-pe[a-z]+\.js$/.test(f)&&f!=='mallas-pe.js').sort();
assert.deepEqual(deTenants.map(t=>archivos[t]).sort(),enDisco,'cada archivo de malla peruana lo pide su universidad');
assert.ok(deTenants.length,'hay al menos una universidad peruana con malla');

// Antes de bajar no hay nada, y no falla.
assert.equal(run("carrerasDeUniversidad('peulima')"),null);
assert.equal(run("mallasExtraDe('peulima')"),null);
assert.equal(run("creditosDe('Cálculo I','peulima',null,null,'PEULIMA-ECONOMIA')"),null);

for(const t of deTenants){
  scripts.length=0;run(`cargarMallasUC('${t}')`);
  assert.equal(scripts.length,1,t+' pide su malla');
  assert.ok(scripts[0].src.startsWith(archivos[t]),t+' pide su archivo');
  assert.ok(deploy.includes(archivos[t]),'deploy.yml publica '+archivos[t]);
  vm.runInContext(fs.readFileSync(raiz+archivos[t],'utf8'),ctx);
  const carreras=plano(run(`carrerasDeclarables('${t}')`)),mallas=plano(run(`mallasExtraDe('${t}')`));
  const conMalla=carreras.filter(c=>c.malla);
  assert.deepEqual(Object.keys(mallas).sort(),conMalla.map(c=>c.malla).sort(),t+': cada malla la declara una carrera y viceversa');
  assert.equal(new Set(carreras.map(c=>c.n)).size,carreras.length,t+' sin carreras repetidas');
  for(const c of conMalla){
    const m=mallas[c.malla],k=c.malla,orden=new Map();
    // submit_catalog_report rechaza p_carrera de más de 80 caracteres.
    assert.ok(k.length<=80&&k.startsWith(t.toUpperCase()+'-'),k);
    assert.ok(c.semestres>=Math.max(...Object.keys(m).map(Number)),k+': la duración no corta la malla');
    for(const [ciclo,ramos] of Object.entries(m))for(const r of ramos){
      assert.ok(!orden.has(r.toLowerCase()),k+' repite '+r);orden.set(r.toLowerCase(),Number(ciclo));
      assert.doesNotMatch(r,/^(electivo|optativo|curso electivo)/i,k+': no es un curso: '+r);
      assert.doesNotMatch(r,/^[a-z]|\s{2}|^\s|\s$|\|/,k+': resto del documento: '+r);
      const cr=run(`creditosDe(${JSON.stringify(r)},'${t}',null,null,'${k}')`);
      assert.ok(cr===null||cr>=0&&cr<=30,k+': créditos de '+r+': '+cr);
    }
    const pide=plano((run(`requisitosExtraDe('${t}')`)||{})[k]||{});
    for(const [r,texto] of Object.entries(pide))for(const p of texto.split(';').filter(x=>x&&x[0]!=='*'))
      assert.ok(orden.get(p.toLowerCase())<orden.get(r.toLowerCase()),`${k}: ${r} pide ${p}, que no va antes`);
    for(const r of Object.keys(plano((run(`siglasExtraDe('${t}')`)||{})[k]||{})))assert.ok(orden.has(r.toLowerCase()),k+': sigla de un ramo que no está: '+r);
  }
}

// Casos puntuales contra el plan 2026-1 de la U. de Lima.
assert.equal(run("carrerasDeclarables('peulima').length"),14,'las 14 carreras de pregrado');
assert.deepEqual([...run("mallaDeCarrera('peulima','PEULIMA-INGENIERIA-DE-SISTEMAS')[1]")],
  ['Lenguaje y Comunicación I','Procesos Psicológicos','Ética Ciudadana','Introducción a la Ingeniería','Metodologías de Investigación','Precálculo']);
assert.equal(run("siglaDeRamo({nombre:'Cálculo III',origen:{tenant:'peulima',carrera:'PEULIMA-INGENIERIA-DE-SISTEMAS'}},'peulima')"),'560047');
// El mismo curso vale distinto según la carrera: Cálculo II son 5 en Sistemas y 4 en Civil.
assert.equal(run("creditosDe('Cálculo II','peulima',null,null,'PEULIMA-INGENIERIA-DE-SISTEMAS')"),5);
assert.equal(run("creditosDe('Cálculo II','peulima',null,null,'PEULIMA-INGENIERIA-CIVIL')"),4);
assert.equal(run("requisitosExtraDe('peulima')['PEULIMA-INGENIERIA-CIVIL']['Instalaciones en Edificaciones']"),'Modelación de Información de Edificaciones II;Física II');
assert.equal(run("semestresDeCarrera('peulima','PEULIMA-DERECHO')"),12,'Derecho dura 12 ciclos');
assert.equal(run("semestresDeCarrera('peulima','PEULIMA-ECONOMIA')"),10);

// PUCP: el plan cambia en 2027. Cada quien ve el de su ingreso.
const puc=g=>plano(run(`carrerasDeclarables('pepucp',${g})`)).filter(c=>/^Ingeniería Civil/.test(c.n)).map(c=>c.malla);
assert.deepEqual(puc(2027),['PEPUCP-INGENIERIA-CIVIL-2027']);
assert.deepEqual(puc(2025),['PEPUCP-INGENIERIA-CIVIL']);
assert.equal(run("mallaDeCarrera('pepucp','PEPUCP-INGENIERIA-CIVIL-2027')[1][0]"),'Fundamentos de Cálculo');
assert.equal(run("requisitosExtraDe('pepucp')['PEPUCP-INGENIERIA-INFORMATICA']['Programación 2']"),'Técnicas de Programación;*Algoritmia y Estructura de Datos (antes o a la vez)');
assert.equal(run("creditosDe('Ética y Responsabilidad Profesional','pepucp',null,null,'PEPUCP-DERECHO')"),3);
assert.equal(run("carrerasDeclarables('peupc').length"),66);
assert.equal(run("semestresDeCarrera('peupc','PEUPC-MEDICINA')"),14);
assert.equal(run("carrerasDeclarables('peutp').length"),50);
assert.equal(run("semestresDeCarrera('peutp','PEUTP-DERECHO')"),12);

for(const [t,n] of Object.entries({peuc:33,peupn:46,peucv:35,peurp:17,peucsm:10,peuni:8,peunmsm:3,peunalm:3,peucss:2,peunica:2}))
  assert.equal(run(`carrerasDeclarables('${t}').length`),n,t+': carreras leídas');
assert.equal(run("requisitosExtraDe('peucsm')['PEUCSM-INGENIERIA-CIVIL']['Concreto Armado I']"),'Análisis Estructural I');
assert.equal(run("creditosDe('Análisis Estructural I','peucsm',null,null,'PEUCSM-INGENIERIA-CIVIL')"),5);

// Nada se cruza con otras universidades, y siguen escondidas.
assert.equal(run("mallaDeCarrera('uss','PEULIMA-DERECHO')"),null);
assert.equal(run("datosExtraPeru('MALLAS','pucv')"),null,'una sigla chilena con p no entra por acá');
for(const t of deTenants)assert.equal(run(`TENANTS['${t}'].oculto`),true,t+' sigue escondida');
console.log('OK Perú: '+deTenants.length+' universidades con malla');
