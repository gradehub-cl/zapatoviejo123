
// La UNAB entra con las mallas de las 55 carreras diurnas que las publican en
// su ficha de admisión (mallas-unab.js). Lo que no puede pasar: que una carrera
// prometa una malla que no está, que la malla traiga casilleros que no son
// ramos o un ramo anual repetido, que el archivo no se pida al elegirla, o que
// las carreras sin malla (International College) dejen de poder declararse.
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

run("cargarMallasUC('unab')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-unab\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-unab.js','utf8'),ctx);
const MU=run('MALLAS_UNAB_EXTRA'),unab=run('CARRERAS_DECLARABLES.unab');

const conMalla=unab.filter(c=>c.malla);
assert.equal(conMalla.length,61,'61 opciones con malla');
for(const c of conMalla)assert.ok(c.malla.length<=80,c.malla+' pasa de 80 caracteres');
for(const c of conMalla)assert.ok(MU[c.malla],c.n+' declara '+c.malla+' y no está en mallas-unab.js');
assert.equal(Object.keys(MU).sort().join(),conMalla.map(c=>c.malla).sort().join(),'sin mallas que nadie declara');
for(const n of ['Global Management','International Business','Computer Science Engineering','Engineering and Technology Management','Licenciatura en Historia'])
  assert.ok(unab.some(c=>c.n===n&&!c.malla),n+' sigue declarable, sin malla');

for(const [k,m] of Object.entries(MU)){
  assert.ok(m[1]&&m[1].length>=4,k+' tiene ramos en 1°');
  const todos=Object.values(m).flat();
  assert.equal(new Set(todos).size,todos.length,k+' no repite un ramo en dos semestres');
  for(const r of todos){
    assert.doesNotMatch(r,/^(electivo|\d+ electivos|t[oó]picos? de (especialidad|negocios)|curso de especializaci[oó]n|bloque de conocimientos|formaci[oó]n general [IVX]+$|eje de formaci[oó]n|pr[aá]ctica profesional$|pr[aá]ctica (I|II)$|permanencia en obra)/i,k+': no es un ramo: '+r);
    assert.doesNotMatch(r,/\*|\s{2}|^\s|\s$/,k+': marca o espacio sobrante: '+r);
  }
}

// Casos puntuales contra la ficha.
assert.equal(run("mallaDeCarrera('unab','UNAB-INGENIERIA-COMERCIAL')[1].join('|')"),['Fundamentos de Economía','Juego de Negocios','Gestión de Organizaciones','Matemática I','Habilidades Comunicativas'].join('|'));
assert.ok(run("mallaDeCarrera('unab','UNAB-MEDICINA')[9].includes('Internado de Cirugía')"),'internados de Medicina en 9°');
assert.equal(run("mallaDeCarrera('unab','UNAB-MEDICINA')[10]"),undefined,'el internado anual no se repite en 10°');
assert.equal(run("semestresDeCarrera('unab','UNAB-ODONTOLOGIA')"),12,'Odontología dura 12 aunque 12° solo repita lo anual');
assert.equal(run("semestresDeCarrera('unab','UNAB-BACHILLERATO-EN-CIENCIAS-DE-LA-SALUD')"),4,'el bachillerato dura 4');
assert.equal(run("mallaDeCarrera('udd','UNAB-MEDICINA')"),null,'no se cruza con otra universidad');
assert.ok(run("carrerasDeclarables('unab').some(c=>c.malla==='UNAB-INGENIERIA-COMERCIAL'&&coincideBusquedaCarrera(c,'comercial'))"));

// Carreras con una malla por mención: antes todos recibían la de una sola.
const menciones=q=>run(`carrerasDeclarables('unab').filter(c=>coincideBusquedaCarrera(c,${JSON.stringify(q)})).map(c=>c.malla)`);
assert.equal(menciones('tecnología médica').length,5,'las cinco menciones');
assert.equal(menciones('marina mercante').length,2,'Cubierta y Máquina');
assert.ok(MU['UNAB-TECNOLOGIA-MEDICA'][6].includes('Audiología Básica'),'el código anterior sigue siendo Otorrinolaringología');
assert.ok(MU['UNAB-TECNOLOGIA-MEDICA-IMAGENOLOGIA'][8].includes('Resonancia Magnética'));
assert.ok(MU['UNAB-INGENIERIA-EN-MARINA-MERCANTE'][5].includes('Combustión Interna I'),'el código anterior sigue siendo Máquina');
for(const s of [1,2,3])for(const k of ['BIOANALISIS','IMAGENOLOGIA','MORFOFISIOPATOLOGIA','OFTALMOLOGIA'])
  assert.equal(MU['UNAB-TECNOLOGIA-MEDICA-'+k][s].join(),MU['UNAB-TECNOLOGIA-MEDICA'][s].join(),'primeros tres semestres comunes: '+k);
// Administración de Empresas: plan nuevo solo para quien entra desde 2027.
const adm=g=>run(`carrerasDeclarables('unab',${g}).filter(c=>c.n.startsWith('Ingeniería en Administración de Empresas')).map(c=>c.malla).join()`);
assert.equal(adm(2026),'UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS');
assert.equal(adm(2027),'UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS-2027');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/mallas-unab\.js/,'deploy.yml publica mallas-unab.js');
console.log('OK UNAB: 61 mallas desde las fichas y sus PDF, sin casilleros que no son ramos');
