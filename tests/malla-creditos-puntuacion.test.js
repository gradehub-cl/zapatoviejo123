// Un ramo de la malla UC que difiere del catálogo solo por un signo
// («Filosofía ¿Para qué?» / «Filosofía: ¿Para Qué?», «Geomorfología I
// Tectonismo…» / «Geomorfología I: Tectonismo…») se quedaba sin créditos y
// salía del PPA ponderado. Ahora se rescata por nombre sin puntuación, solo
// cuando calza con UNA clave. Datos sintéticos; nombres de ramos oficiales.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'render-agenda.js', 'mallas-uc.js', 'cursos-uc.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const val = n => vm.runInContext(n, ctx);
let ok = 0, fail = 0;
const eq = (n, got, exp) => { const c = got === exp; c ? ok++ : fail++; console.log((c ? '  OK   ' : '  FAIL ') + n + '  (' + JSON.stringify(got) + ')'); };

const creditosDe = val('creditosDe'), claveCatalogo = val('claveCatalogo'), cursoUcCompleto = val('cursoUcCompleto');

console.log('\n=== Ramos de malla que difieren del catálogo por un signo ===');
eq('Filosofía sin dos puntos suma sus 10 SCT', creditosDe('Filosofía ¿Para qué?', 'uc', null, null, 'UC-BIOLOGIA'), 10);
eq('Geomorfología I sin «:» encuentra GEO3123', creditosDe('Geomorfología I Tectonismo y Relieves Estructurales', 'uc', null, null, 'UC-GEOGRAFIA'), 10);
eq('«Natación/ Gimnasia» encuentra EFS1510', (cursoUcCompleto('Natación/ Gimnasia', null) || [])[0], 'EFS1510');
eq('«Liderazgo y Comunicación I (*)» encuentra VIL0304', (cursoUcCompleto('Liderazgo y Comunicación I (*)', null) || [])[0], 'VIL0304');
eq('el nombre exacto sigue mandando', creditosDe('Filosofía: ¿Para Qué?', 'uc', null, null, 'UC-BIOLOGIA'), 10);
eq('un nombre inventado sigue sin dato (null, no 0)', creditosDe('Taller Inventado de Prueba', 'uc', null, null, ''), null);
eq('otros caracteres no se ignoran («Cálculo <II>» no es Cálculo II)', claveCatalogo('Cálculo <II>', ['Cálculo II'], 'uc'), null);

console.log('\n=== Solo con un calce único ===');
eq('dos claves iguales sin puntuación: no se adivina', claveCatalogo('Ramo: A', ['Ramo A.', 'Ramo-A'], 'uc'), null);
eq('una sola clave: se usa', claveCatalogo('Ramo: A', ['Ramo A.', 'Otro'], 'uc'), 'Ramo A.');
eq('con sigla dada no se rescata por nombre', cursoUcCompleto('Natación/ Gimnasia', 'XXX0000'), null);

console.log('\n=== Ninguna malla UC queda fuera por un signo ===');
const mallas = Object.assign({}, val('MALLA_UC'), val('MALLAS_UC_EXTRA'));
const sinPunt = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s.,:;\/()*'"-]+/g, ' ').trim();
const catalogo = new Set(val('CURSOS_UC_FULL').map(f => sinPunt(f[1])));
const perdidos = [];
for (const [c, m] of Object.entries(mallas)) for (const rs of Object.values(m)) for (const r of rs)
  if (catalogo.has(sinPunt(r)) && creditosDe(r, 'uc', null, null, c) == null) perdidos.push(c + ': ' + r);
eq('ramos de malla con calce en el catálogo y sin créditos', perdidos.join(' | '), '');

console.log('\n=== Ramos que la malla abrevia (NOMBRES_MALLA_UC) ===');
const abreviados = Object.entries(val('NOMBRES_MALLA_UC'));
const porSigla = new Map(val('CURSOS_UC_FULL').map(f => [f[0], f]));
const enMallas = new Set(Object.values(mallas).flatMap(m => Object.values(m).flat()));
eq('cada sigla existe en el catálogo con esos créditos',
  abreviados.filter(([, [cr, s]]) => !porSigla.has(s) || porSigla.get(s)[2] !== cr).map(([n]) => n).join(' | '), '');
eq('cada nombre es de una malla vigente', abreviados.filter(([n]) => !enMallas.has(n)).map(([n]) => n).join(' | '), '');
eq('ninguno pisa un nombre que ya está en el catálogo', abreviados.filter(([n]) => catalogo.has(sinPunt(n))).map(([n]) => n).join(' | '), '');
eq('«Fund. Filosóficos del Derecho» encuentra DEF313', (cursoUcCompleto('Fund. Filosóficos del Derecho', null) || [])[0], 'DEF313');
eq('y suma sus 10 SCT', creditosDe('Fund. Filosóficos del Derecho', 'uc', null, null, 'UC-DERECHO'), 10);
eq('con su propia sigla también', creditosDe('Fund. Filosóficos del Derecho', 'uc', null, 'DEF313', 'UC-DERECHO'), 10);
eq('con otra sigla no se usa', cursoUcCompleto('Fund. Filosóficos del Derecho', 'XXX0000'), null);
eq('uno dudoso sigue sin dato', creditosDe('Taller de Montaje', 'uc', null, null, 'UC-ACTUACION'), null);

// El índice por sigla y por nombre responde lo mismo que recorrer el catálogo:
// la primera fila que calza.
{
  const filas = val('cursosUcExtra()'), normal = val('normName'), distintas = [];
  const porSigla = new Map(), porNombre = new Map();
  for (const f of [...filas].reverse()) { porSigla.set(normal(f[0]), f); porNombre.set(normal(f[1]), f); }
  for (const f of filas) {
    if (cursoUcCompleto(null, f[0]) !== porSigla.get(normal(f[0])) || cursoUcCompleto(f[1], null) !== porNombre.get(normal(f[1]))) distintas.push(f[0]);
  }
  eq(`las ${filas.length > 10000 ? 'más de 10.000' : filas.length} filas del catálogo salen por sigla y por nombre`, distintas.length, 0);
  const repetidos = val('indiceUcExacto')([null, ['TST1', 'Ramo Ficticio', 5], ['TST2', 'ramo ficticio', 10], ['TST1', 'Otro Ficticio', 15], ['', '', 1]]);
  eq('de un nombre o una sigla repetida queda la primera fila', [repetidos.nombres.get('ramo ficticio')[2], repetidos.siglas.get('tst1')[2]].join(), '5,5');
  eq('lo vacío no entra al índice', repetidos.nombres.has('') || repetidos.siglas.has(''), false);
}

console.log(`\n${ok} OK, ${fail} FAIL`);
if (fail) process.exit(1);
