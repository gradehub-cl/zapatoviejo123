// Las ventanas que comparan ponderaciones (cambio de pauta, consenso y pauta
// sugerida) escriben los porcentajes con coma, como el resto de la app:
// «12,5% → 15%», no «12.5% → 15%». Con un peso entero el texto no cambia.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const raiz = __dirname + '/../';
const modal = { innerHTML: '' };
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: id => id === 'modal-content' ? modal : stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx);
['data.js', 'engine.js', 'app.js'].forEach(f => vm.runInContext(fs.readFileSync(raiz + f, 'utf8'), ctx));
const g = s => vm.runInContext(s, ctx);

// Pauta sugerida: una evaluación de 33,333% se lee 33,33%.
{
  const est = [{ nombre: 'Prueba', peso: 33.333 }, { nombre: 'Examen', peso: 66.667 }];
  const html = g('htmlPautaSugerida')([{ estructura: est, respaldos: 2 }], { noCoordinado: true, sinSeccion: true });
  assert.match(html, /33,33%/);
  assert.match(html, /66,67%/);
  assert.doesNotMatch(html, /33\.33%/);
  const entera = g('htmlPautaSugerida')([{ estructura: [{ nombre: 'Examen', peso: 100 }], respaldos: 2 }], { noCoordinado: true, sinSeccion: true });
  assert.match(entera, /<strong>100%<\/strong>/);
}

// Cambio de pauta: pauta propia escrita acá (no presetRamo del catálogo).
{
  const RAMO = 'Ramo sintético ponderaciones con coma';
  g('PRESETS_FEN')[RAMO] = { evals: [['Prueba', 15], ['Tarea', 85]] };
  const categorias = [['Prueba', 12.5], ['Tarea', 87.5]].map(([nombre, peso], i) => ({ id: 'c' + i, nombre, peso, notas: [] }));
  const r = { id: 'r1', nombre: RAMO, color: '#000', creditos: null, origen: { tenant: 'fen', carrera: 'IC' },
    gates: [], categorias, pautaHuella: g('huellaPauta')(categorias) };
  ctx.__r = r;
  g('S.ramos=[__r]');
  const cambio = g('cambioDePauta')(r);
  assert.ok(cambio, 'hay un cambio de pauta');
  assert.ok(cambio.cambios.some(c => c.tipo === 'peso' && c.nombre === 'Prueba' && c.antes === 12.5 && c.despues === 15));
  g('verCambioDePauta')('r1');
  assert.match(modal.innerHTML, /12,5% → <b>15%<\/b>/);
  assert.match(modal.innerHTML, /87,5% → <b>85%<\/b>/);
  assert.doesNotMatch(modal.innerHTML, /12\.5%/);
}

console.log('ponderaciones con coma: OK');
