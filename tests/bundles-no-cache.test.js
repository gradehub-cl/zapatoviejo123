// Cada bundle generado se sirve sin hash en el nombre, así que el navegador solo
// lo mantiene sincronizado con los demás si revalida en cada carga. Si un
// bundle queda con el caché por defecto de Pages (4 horas), puede mezclarse una
// versión vieja con una nueva y romper la app entera.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const headers = fs.readFileSync(path.join(raiz, '_headers'), 'utf8');
const orden = JSON.parse(fs.readFileSync(path.join(raiz, 'src', 'orden.json'), 'utf8'));

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

console.log('\n=== Bundles con Cache-Control: no-cache ===');
const bloques = {};
let actual = null;
for (const linea of headers.split('\n')) {
  if (/^\//.test(linea)) { actual = linea.trim(); bloques[actual] = bloques[actual] || []; }
  else if (/^\s+\S/.test(linea) && actual) bloques[actual].push(linea.trim());
  else if (!linea.trim() || linea.startsWith('#')) { /* comentario o vacío: sigue el bloque */ }
}
const bundles = Object.keys(orden);
chk('src/orden.json declara los siete bundles', bundles.length >= 7);
for (const b of bundles) {
  chk(b + ' revalida en cada carga', (bloques['/' + b] || []).includes('Cache-Control: no-cache'));
}
for (const f of ['index.html', 'styles.css', 'sw.js']) {
  chk(f + ' revalida en cada carga', (bloques['/' + f] || []).includes('Cache-Control: no-cache'));
}

console.log('\n' + ok + ' OK, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
