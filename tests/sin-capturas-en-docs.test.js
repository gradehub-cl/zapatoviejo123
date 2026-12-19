// Las capturas de diseño y QA viven en la rama `evidencias`, no en main ni en
// ios (decisión de Lucas, 14-12-2026): cada clon nuevo bajaba ~64 MB de PNG
// que nadie leía. Este test frena imágenes nuevas en docs/. Las que quedan
// abajo son las que había ese día fuera de docs/diseno y docs/capturas.
const assert = require('assert');
const { execFileSync } = require('child_process');
const path = require('path');

const PERMITIDAS = new Set(`
docs/canvas-ajustes-claro.png
docs/canvas-ajustes-oscuro.png
docs/canvas-revision-claro.png
docs/canvas-revision-oscuro.png
docs/marketplace/anuncios-dos-ramos/1280-claro.png
docs/marketplace/anuncios-dos-ramos/1280-oscuro.png
docs/marketplace/anuncios-dos-ramos/375-claro.png
docs/marketplace/anuncios-dos-ramos/375-oscuro.png
docs/marketplace/campanas-gratis/detalle-admin-375-claro.png
docs/marketplace/campanas-gratis/detalle-admin-375-oscuro.png
docs/marketplace/campanas-gratis/gratis-375-claro.png
docs/marketplace/campanas-gratis/gratis-375-oscuro.png
docs/marketplace/campanas-gratis/metricas-profesor-375-claro.png
docs/marketplace/campanas-gratis/metricas-profesor-375-oscuro.png
docs/marketplace/campanas-gratis/pagada-375-claro.png
docs/marketplace/campanas-gratis/pagada-375-oscuro.png
docs/marketplace/cierre-por-anuncio/antes-cerrar-375-claro.png
docs/marketplace/cierre-por-anuncio/antes-cerrar-375-oscuro.png
docs/marketplace/cierre-por-anuncio/despues-cerrar-a-375-claro.png
docs/marketplace/cierre-por-anuncio/despues-cerrar-a-375-oscuro.png
docs/marketplace/cierre-por-anuncio/despues-cerrar-ambos-375-claro.png
docs/marketplace/cierre-por-anuncio/despues-cerrar-ambos-375-oscuro.png
`.split('\n').map(s => s.trim()).filter(Boolean));

const raiz = path.join(__dirname, '..');
let archivos;
try {
  archivos = execFileSync('git', ['ls-files', 'docs'], { cwd: raiz, encoding: 'utf8' }).split('\n').filter(Boolean);
} catch (e) {
  console.log('SKIP: sin git no se puede listar docs/');
  process.exit(0);
}
const imagenes = archivos.filter(f => /\.(png|jpe?g|webp|gif|heic|mov|mp4)$/i.test(f));
const nuevas = imagenes.filter(f => !PERMITIDAS.has(f));
assert.deepEqual(nuevas, [], 'Imágenes nuevas en docs/: súbelas a la rama `evidencias` y enlázalas desde la PR (docs/guia/reglas-y-entrega.md).\n' + nuevas.join('\n'));
assert.ok(!archivos.some(f => /^docs\/(diseno|capturas)\//.test(f)), 'docs/diseno y docs/capturas viven en la rama `evidencias`');
console.log(`PASS: docs/ sin capturas nuevas (${imagenes.length} heredadas)`);
