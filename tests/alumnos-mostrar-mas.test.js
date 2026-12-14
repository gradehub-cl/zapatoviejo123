// «Mostrar 50 más» en la Lista de Alumnos se esconde con [hidden] cuando no
// quedan filas. `.est .est-mas{display:block}` le ganaba a [hidden] y el botón
// salía siempre, aunque hubiera 9 filas (auditoría del panel, 14-12-2026).
const fs=require('fs'),path=require('path'),assert=require('assert');
const css=fs.readFileSync(process.env.GRADEHUB_CSS||path.join(__dirname,'..','styles.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
assert.match(css,/\.est \.est-mas\[hidden\]\{display:none;?\}/,'el botón escondido no debe verse');
const js=fs.readFileSync(path.join(__dirname,'..','src','marketplace','alumnos-pantalla.js'),'utf8');
assert.match(js,/class="est-mas" id="alumnos-mas"\$\{[^}]*' hidden':''\}/,'la Lista sigue escondiéndolo con [hidden]');
console.log('OK alumnos-mostrar-mas');
