// La primera malla de la UV: Derecho (Valparaíso, jornada diurna), del PDF
// «Derecho-UV.pdf» de su ficha de admisión (mallas-uv.js). Lo que no puede
// pasar: que la carrera prometa una malla que no está, que el archivo no se pida
// o no se publique, que entren los electivos, el examen de integración o un
// ramo repetido (la «Clínica Jurídica» de 9.° y 10.° va una vez), o que otra
// carrera o universidad herede esta malla.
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

// El archivo se pide al elegir la UV, antes de tener la malla en memoria.
run("cargarMallasUC('uv')");
assert.equal(scripts.length,1,'pide la malla diferida');
assert.match(scripts[0].src,/^mallas-uv\.js/);
vm.runInContext(fs.readFileSync(raiz+'mallas-uv.js','utf8'),ctx);
const MU=run('MALLAS_UV_EXTRA'),uv=run('CARRERAS_DECLARABLES.uv');

const conMalla=uv.filter(c=>'malla' in c);
assert.equal(conMalla.length,1,'una sola carrera con malla');
assert.equal(conMalla[0].n,'Derecho');
assert.equal(Object.keys(MU).join(),conMalla[0].malla,'una malla, la que declara la carrera');
assert.ok(!('semestres' in conMalla[0]),'dura 10 semestres, el valor por omisión');

const m=MU['UV-DERECHO'],todos=Object.values(m).flat();
assert.equal(Object.keys(m).join(),'1,2,3,4,5,6,7,8,9,10','diez semestres, como el PDF');
assert.equal(todos.length,58,'66 casilleros menos 6 electivos, el examen de integración y la Clínica Jurídica repetida');
assert.equal(new Set(todos.map(r=>r.toLowerCase())).size,todos.length,'sin repetidos');
assert.equal(todos.filter(r=>r==='Clínica Jurídica').length,1,'Clínica Jurídica una sola vez');
assert.ok(m[9].includes('Clínica Jurídica')&&!m[10].includes('Clínica Jurídica'),'la Clínica Jurídica queda en 9.°');
for(const r of todos){
  assert.doesNotMatch(r,/electivo|examen de integraci|remedial|\*/i,'no es un ramo: '+r);
  assert.doesNotMatch(r,/\s{2}|^\s|\s$|^[a-z]/,'resto del PDF: '+r);
  assert.notEqual(r,r.toUpperCase(),'no queda en mayúsculas como el PDF: '+r);
}

// Casos puntuales contra el PDF.
assert.equal(m[1][0],'Derecho Romano','1.° parte con Derecho Romano');
assert.ok(m[3].includes('Derecho Civil: Teoría del Acto Jurídico'));
assert.ok(m[4].includes('Derecho Penal: Introducción al Derecho Penal y a la Teoría del Delito'),'4.° y 6.° no se mezclan');
assert.ok(m[6].includes('Derecho Penal: Delitos contra Bienes Jurídicos del Individuo'));
assert.ok(m[8].includes('Taller de Integración Perfil Sello UV I'));
assert.ok(m[9].includes('Taller de Integración Perfil Sello UV II'));
assert.equal(m[10][m[10].length-1],'Seminario de Licenciatura II','10.° cierra con Seminario de Licenciatura II');
for(const t of ['Taller de Inglés I','Taller de Inglés II','Taller de Inglés III','Taller de Integración I','Taller de Integración II','Taller de Integración III','Seminario de Licenciatura I','Seminario Integración','Taller de Inserción Profesional'])
  assert.ok(todos.includes(t),'queda '+t);

// El cargador la encuentra y solo en la UV.
assert.ok(run("mallaDeCarrera('uv','UV-DERECHO')[1].includes('Derecho Romano')"));
assert.equal(run("mallaDeCarrera('udec','UV-DERECHO')"),null,'no se cruza con otra universidad');
assert.equal(run("mallaDeCarrera('uv','UDEC-DERECHO')"),null,'ni recibe el Derecho de otra');

// El deploy publica el archivo.
assert.match(fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8'),/\smallas-uv\.js\s/,'deploy.yml publica mallas-uv.js');
console.log('OK UV: Derecho, '+todos.length+' ramos en 10 semestres, carga diferida y sin cruces');
