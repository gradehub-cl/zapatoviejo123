// Siglas de Ingeniería Civil en Ciencia de Datos e IA (UDP), sacadas de los
// descriptores de eit.udp.cl/asignaturas-2. Lo que no puede pasar: una sigla
// para un ramo que no está en la malla, una sigla con otra forma, la misma sigla
// en dos ramos, o una sigla puesta donde el nombre no calza con el descriptor.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),
    head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','mallas-udp.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);

const COD='UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL';
const t=run('SIGLAS_UDP_EXTRA')[COD];
assert.ok(t,'hay tabla de siglas para la malla');
const ramos=Object.values(run('MALLAS_UDP_EXTRA')[COD]).flat();
for(const [n,s] of Object.entries(t)){
  assert.ok(ramos.includes(n),'el nombre existe en la malla: '+n);
  assert.match(s,/^[A-Z]{3}\d{4}$/,'forma de sigla UDP: '+s);
}
assert.equal(new Set(Object.values(t)).size,Object.keys(t).length,'sin la misma sigla en dos ramos');
assert.equal(Object.keys(t).length,35,'35 de 40: fuera los 5 cuyo nombre no calza con un descriptor');
for(const n of ['Estructuras de Datos y Algoritmos','Arquitecturas para IN','Retos en Inteligencia Artificial','DS en Sector Industrial I','DS en Sector Industrial II'])
  assert.equal(t[n],undefined,'sin sigla donde el nombre no calza: '+n);

// Entra sola por siglasExtraDe, con la misma tabla.
assert.equal(run('siglasExtraDe("udp")')[COD],t);

// Un ramo por nombre, cargado desde la malla.
const sigla=nombre=>run(`siglaDeRamo(${JSON.stringify({nombre,origen:{tenant:'udp',carrera:COD}})},'udp')`);
assert.equal(sigla('Big Data'),'CDI2003');
assert.equal(sigla('Data Science: Datos y Visualización'),'CDI1101');
assert.equal(sigla('Química'),'CBQ1100','ramo de ciencias básicas compartido con Informática');
assert.equal(sigla('Retos en Inteligencia Artificial'),null,'no se adivina');
console.log('OK UDP Ciencia de Datos: 35 siglas de 40 ramos, desde los descriptores de la EIT');
