// Con el texto grande del teléfono, «Tus amigos» quedaba debajo de «Solicitudes»;
// y sin conexión salía un error rojo aunque la lista guardada estuviera a la vista.
const fs=require('fs'),path=require('path'),assert=require('assert');
const lee=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const barra=lee('styles.css').match(/\.amigos-barra\{display:flex;[^}]*\}/);
assert.ok(barra&&/flex-wrap:wrap/.test(barra[0]),'la barra de Amigos baja de línea si no cabe');
assert.ok(/!opc\.silencioso&&!\(typeof navigator!=='undefined'&&navigator\.onLine===false\)\)showToast/.test(lee('src/app/amigos-pantalla.js')),'sin conexión y con lista guardada no hay error rojo');
console.log('OK amigos-texto-grande');
