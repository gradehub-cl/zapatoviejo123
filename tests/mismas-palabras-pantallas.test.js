// La misma cosa se dice igual en todas las pantallas (revisión de conjunto del
// 24-12-2026): un ramo entre 4,0 y 4,9 es «al borde» en la ficha y en Inicio, y
// la nota que se necesita no se pinta como una nota que se sacó.
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const inicio=leer('src/render-main/inicio.js'),ficha=leer('src/render-main/ficha-ramo.js');
assert.match(ficha,/nivel==='warn'\?'Al borde'/);
assert.match(inicio,/\$\{warn\} al borde</);
assert.doesNotMatch(inicio,/\$\{warn\} en riesgo/,'«En riesgo» en la ficha es bajo la nota de aprobación');
const sombra=leer('src/app/notas-sombra.js');
assert.doesNotMatch(sombra,/color=getColor\(v\)/,'el deslizador del examen no pinta de rojo un 1,9 que se necesita');
assert.match(sombra,/exigenciaNotaNecesaria\(v\)/);
// El orden sin elegir se llama por lo que hace, y el lector sigue diciendo cuál está puesto.
assert.match(inicio,/manual:'Ordenar'/);
assert.match(inicio,/Ordenar ramos\. Ahora: \$\{[^`]*'Manual'/);
// Las filas de la Agenda usan la etiqueta corta; la tarjeta destacada, la completa.
const tarjetas=leer('src/render-agenda/tarjetas.js');
assert.match(tarjetas,/ag-row-peso">\$\{pesoEventoAgendaTexto\(e,true\)\}/);
assert.match(tarjetas,/ag-priority-weight">\$\{pesoEventoAgendaTexto\(e\)\}/);
console.log('OK: mismas palabras y colores entre pantallas');
