// El resumen de la campaña en el editor de anuncio dice «1 día», «1 contacto»
// y «1 persona que la ve» en singular, y sigue en plural con varios.
// Tarifa: día $100, vista $10, contacto $1.000 (campanas-precio.js).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx={console,Intl,document:{addEventListener(){},getElementById(){return null;}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../profesor.js'),'utf8'),ctx);
const texto=(d,tope)=>vm.runInContext(`textoResumenCampana(${d},${tope})`,ctx);
assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(TARIFA_CAMPANA)',ctx)),{dia:100,vista:10,apertura:50,contacto:1000},'los casos asumen esta tarifa');

// Tope que no cubre los días: alcanza para 1 día.
const unDia=texto(3,150);
assert.match(unDia,/^Tu tope alcanza para 1 día: /);assert.doesNotMatch(unDia,/1 días/);
assert.match(texto(5,300),/^Tu tope alcanza para 3 días: /,'varios días siguen en plural');

// 1 día y quedan $1.500: 1 contacto, 150 personas.
const unContacto=texto(1,1600);
assert.match(unContacto,/^1 día suman /);
assert.match(unContacto,/por ejemplo 1 contacto, o 150 personas que la ven\.$/);assert.doesNotMatch(unContacto,/1 contactos/);

// Quedan $15: 0 contactos, 1 persona que la ve.
const unaPersona=texto(2,215);
assert.match(unaPersona,/^2 días suman /);
assert.match(unaPersona,/por ejemplo 0 contactos, o 1 persona que la ve\.$/);assert.doesNotMatch(unaPersona,/1 personas/);

// Varios: como hoy, con miles en es-CL.
assert.match(texto(10,50000),/^10 días suman \$1\.000\. Te quedan \$49\.000 para personas: por ejemplo 49 contactos, o 4\.900 personas que la ven\.$/);
console.log('anuncio-campana-singular OK');
