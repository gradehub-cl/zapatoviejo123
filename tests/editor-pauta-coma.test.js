// El editor de ponderaciones escribe los porcentajes con coma, igual que su
// propio input («33,33»). Gemela en ios de #1990: acá el resumen y «Usar X%»
// los dibuja el editor nuevo (editor-ponderaciones.js), que ya cuenta en
// centésimas y escribe con coma; lo que queda en editor-pauta.js no puede
// volver a interpolar r2() directo. Solo cambia el texto: los pesos siguen
// siendo números.
const fs=require('fs'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const pauta=fs.readFileSync(raiz+'src/app/editor-pauta.js','utf8');
assert.doesNotMatch(pauta,/\$\{r2\([^}]*\)\} ?%/,'usa pesoTexto() para mostrar porcentajes');
const pond=fs.readFileSync(raiz+'src/app/editor-ponderaciones.js','utf8');
const def=pond.match(/const textoPesoPonderaciones=([^;\n]+);/);
assert.ok(def,'falta textoPesoPonderaciones en editor-ponderaciones.js');
const texto=eval(def[1]);
assert.equal(texto(3333),'33,33%');
assert.equal(texto(1250),'12,5%');
assert.equal(texto(10000),'100%');
assert.doesNotMatch(texto(6667),/\./);
console.log('editor-pauta-coma: OK');
