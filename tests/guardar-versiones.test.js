// Una página que quedó abierta baja los bundles diferidos de su propia versión y
// no los del último deploy (armador, errores_app 30 y 31-12-2026).
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { CODIGO, siguienteLista, guardarVersiones } = require('../bin/guardar-versiones.js');
const { resumen } = require('../bin/sellar-assets.js');
const raiz = path.join(__dirname, '..'), DIA = 864e5, T0 = Date.parse('2027-01-04T11:30:00Z');
let fallos = 0;
async function check(nombre, fn) {
  const log = console.log; console.log = () => {};
  let e = null; try { await fn(); } catch (x) { e = x; } finally { console.log = log; }
  if (e) { fallos++; console.log('  FAIL ' + nombre + '\n  ' + (e.stack || e)); } else console.log('  OK   ' + nombre);
}
function dist(marca) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-v-'));
  for (const f of CODIGO) fs.writeFileSync(path.join(d, f), f === 'optimizador.js' ? f + marca : f);
  return d;
}
// El sitio publicado: responde lo que dejó el deploy anterior.
const sitio = (dir, caido) => async url => {
  if (caido) throw new Error('sin red');
  const f = path.join(dir, new URL(url).pathname);
  return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('no', { status: 404 });
};
const v = (d, marca) => path.join(d, 'v', 'optimizador.' + resumen(Buffer.from('optimizador.js' + marca)) + '.js');

(async () => {
  const a = dist('A'), b = dist('B'), c = dist('C');
  await check('el primer deploy publica los suyos aunque todavía no haya lista', async () => {
    const l = await guardarVersiones(a, { pedir: sitio('/no-existe'), ahora: T0 });
    assert.equal(l.length, CODIGO.length); assert.ok(fs.existsSync(v(a, 'A')));
  });
  await check('el siguiente conserva el anterior y no repite lo que no cambió', async () => {
    const l = await guardarVersiones(b, { pedir: sitio(a), ahora: T0 + 30 * DIA });
    assert.equal(l.length, CODIGO.length + 1);
    assert.equal(fs.readFileSync(v(b, 'A'), 'utf8'), 'optimizador.jsA'); assert.ok(fs.existsSync(v(b, 'B')));
  });
  await check('la semana corre desde que se reemplazó, no desde que se publicó', async () => {
    const l = JSON.parse(fs.readFileSync(path.join(b, 'v/lista.json')));
    const actual = [{ archivo: 'optimizador.js', hash: 'c'.repeat(10) }];
    assert.ok(siguienteLista(l, actual, T0 + 36 * DIA).some(x => x.hash === resumen(Buffer.from('optimizador.jsA'))));
    assert.ok(!siguienteLista(l, actual, T0 + 38 * DIA).some(x => x.hash === resumen(Buffer.from('optimizador.jsA'))));
  });
  await check('un archivo que no calza con su resumen no se publica', async () => {
    fs.writeFileSync(v(b, 'A'), 'otra cosa');
    await guardarVersiones(c, { pedir: sitio(b), ahora: T0 + 31 * DIA });
    assert.ok(!fs.existsSync(v(c, 'A')) && fs.existsSync(v(c, 'B')) && fs.existsSync(v(c, 'C')));
  });
  await check('sin red el deploy sigue con los suyos', async () => {
    const d = dist('D'), l = await guardarVersiones(d, { pedir: sitio(b, true), ahora: T0 });
    assert.equal(l.length, CODIGO.length); fs.rmSync(d, { recursive: true });
  });
  await check('una lista rara no escribe fuera de v/', () => {
    assert.equal(siguienteLista([{ archivo: '../x.js', hash: 'a'.repeat(10) }, { archivo: 'hojas.js', hash: '../../x' }, null], [], T0).length, 0);
    assert.equal(siguienteLista({ x: 1 }, [], T0).length, 0);
  });
  await check('la lista cubre todos los bundles que la app baja al usarlos', () => {
    const fuentes = Object.keys(JSON.parse(fs.readFileSync(path.join(raiz, 'src/orden.json'), 'utf8')));
    const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
    assert.deepEqual(fuentes.filter(f => !html.includes('src="' + f + '?')).sort(), CODIGO.slice().sort());
  });
  await check('la app los pide por ese nombre, y en local o en el iPhone por el de siempre', () => {
    const f = fs.readFileSync(path.join(raiz, 'src/app/catalogo-carga.js'), 'utf8');
    const trozo = n => f.slice(f.indexOf('function ' + n + '('), f.indexOf('\n}\n', f.indexOf('function ' + n + '(')) + 3);
    const src = lista => {
      const pedidos = [], ctx = { pedidos, document: { querySelector: s => s === 'meta[name="gh-diferidos"]' ? { content: lista } : null, createElement: () => ({}) } };
      vm.runInNewContext('const _diferidosPendientes={};' + trozo('versionCargaDiferida') + 'function bundleDiferidoCargado(){return false}function plazoCarga(s){pedidos.push(s.src)}' + trozo('cargarBundleDiferido') + 'cargarBundleDiferido("plan-carrera.js")', ctx);
      return pedidos[0];
    };
    assert.equal(src('plan-carrera.js:0123456789'), 'v/plan-carrera.0123456789.js');
    assert.equal(src(''), 'plan-carrera.js');
  });
  [a, b, c].forEach(d => fs.rmSync(d, { recursive: true, force: true }));
  console.log(`\nFAIL: ${fallos}`); process.exit(fallos ? 1 : 0);
})();
