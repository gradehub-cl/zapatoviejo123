// El armador a mano ocupa la pantalla entera y es largo: en la app su X va en
// la barra de la hoja, siempre a la vista, y sigue cerrando fuera de .am-hoja.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const armador=leer('src/app/armador-manual.js'),hojas=leer('src/app/hojas-modales.js'),css=leer('styles.css');
assert.match(armador,/class="am-cab">[\s\S]{0,400}class="px-cerrar" onclick="closeModal\(\)" aria-label="Cerrar"/,'la X cierra sola: en la barra ya no la escucha la hoja');
assert.match(hojas,/querySelector\('\.settings-cerrar,\.am-cab \.px-cerrar'\)/,'la barra se lleva la X del armador');
assert.match(css,/:has\(\.am-hoja\):not\(:has\(\.hoja-barra\)\)::before/,'con barra no hace falta la franja bajo la hora');
console.log('Armador a mano, X a la vista: OK');
