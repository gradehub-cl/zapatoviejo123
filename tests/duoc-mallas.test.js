// Duoc UC entra con las 91 carreras del índice oficial de mallas y la malla de
// las 68 presenciales (mallas-duoc.js). Lo que no puede pasar: que una carrera
// prometa una malla que no está, que la malla traiga casilleros que no son
// ramos o un ramo repetido, que el archivo no se pida al elegir Duoc, que la
// duración declarada corte la malla, o que una carrera online (por bimestres)
// sugiera ramos por semestre.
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

run("cargarMallasUC('duoc')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-duoc\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-duoc.js','utf8'),ctx);
const MD=run('MALLAS_DUOC_EXTRA'),duoc=run('CARRERAS_DECLARABLES.duoc');

const conMalla=duoc.filter(c=>c.malla);
assert.equal(duoc.length,91,'las 91 carreras del índice de malla.duoc.cl');
assert.equal(conMalla.length,68,'68 presenciales con malla');
assert.equal([...Object.keys(MD)].sort().join(),[...conMalla.map(c=>c.malla)].sort().join(),'cada malla la declara una carrera y viceversa');
assert.equal(new Set(duoc.map(c=>c.n)).size,duoc.length,'sin carreras repetidas');
// submit_catalog_report rechaza p_carrera de más de 80 caracteres (consenso_periodo.sql).
for(const c of conMalla)assert.ok(c.malla.length<=80,c.malla+' pasa de 80 caracteres');
for(const c of duoc.filter(c=>/\(online\)/.test(c.n)))assert.ok(!c.malla,c.n+': las online van por bimestres, sin malla');
assert.ok(duoc.some(c=>c.n==='Ingeniería en Ciberseguridad (online)'&&!c.malla),'una online sigue declarable');

for(const [k,m] of Object.entries(MD)){
  assert.ok(m[1]&&m[1].length>=4,k+' tiene ramos en 1°');
  const todos=Object.values(m).flat();
  assert.equal(new Set(todos.map(r=>r.toLowerCase())).size,todos.length,k+' no repite un ramo');
  for(const r of todos){
    assert.doesNotMatch(r,/^(formaci[oó]n (cristiana|optativa|disciplinar|de capacidades|en capacidades)|optativ|electiv|vacante|- ?asignatura|pr[aá]ctica (profesional|laboral)|proceso de titulaci)/i,k+': no es un ramo: '+r);
    assert.doesNotMatch(r,/\s{2}|^\s|\s$/,k+': espacios: '+r);
    if(r.split(' ').some(w=>w.length>4))assert.notEqual(r,r.toUpperCase(),k+': quedó en mayúsculas: '+r);
  }
  const c=conMalla.find(x=>x.malla===k);
  assert.ok(c.semestres>=Math.max(...Object.keys(m).map(Number)),k+': la duración declarada no corta la malla');
}

// Casos puntuales contra la página de cada malla.
assert.equal(run("mallaDeCarrera('duoc','DUOC-INGENIERIA-EN-INFORMATICA')[1][0]"),'Fundamentos de Programación');
assert.ok(run("mallaDeCarrera('duoc','DUOC-INGENIERIA-EN-INFORMATICA')[2].includes('Base de Datos Aplicada I')"),'números romanos en mayúscula');
assert.ok(run("mallaDeCarrera('duoc','DUOC-TECNICO-EN-ENFERMERIA')"),'Técnico en Enfermería con malla');
assert.ok(run("Object.values(mallaDeCarrera('duoc','DUOC-INGENIERIA-EN-MARKETING-DIGITAL')).flat().includes('Diseño UX/UI')"),'siglas en mayúscula');
assert.equal(run("semestresDeCarrera('duoc','DUOC-TECNICO-EN-ADMINISTRACION')"),4,'un técnico dura 4');
assert.equal(run("semestresDeCarrera('duoc','DUOC-INGENIERIA-EN-INFORMATICA')"),8,'una ingeniería dura 8');
assert.equal(run("mallaDeCarrera('usm','DUOC-INGENIERIA-EN-INFORMATICA')"),null,'no se cruza con otra universidad');
assert.ok(run("carrerasDeclarables('duoc').filter(c=>coincideBusquedaCarrera(c,'ingeniería en administración')).length")>=3,'las menciones se encuentran juntas');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/mallas-duoc\.js/,'deploy.yml publica mallas-duoc.js');
console.log('OK Duoc: '+conMalla.length+' mallas de malla.duoc.cl, '+duoc.length+' carreras declarables');
