// La USM califica de 0 a 100 y se aprueba con 55 (Reglamento General N.º 1,
// art. 29). Una estudiante escribió que la app solo le aceptaba notas entre 1 y
// 7: la escala estaba escrita a mano en el ingreso, el semáforo y la nota
// necesaria. Ahora sale de GH_REGLAS_NOTA_POR_TENANT, y este archivo cuida las
// dos mitades: que la USM funcione y que el resto siga exactamente igual.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = c => vm.runInContext(c, ctx);
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const eq = (n, got, exp) => chk(`${n}  (${got})`, Number.isNaN(exp) ? Number.isNaN(got) : got === exp);
const cerca = (n, got, exp) => chk(`${n}  (${got})`, Math.abs(got - exp) < 1e-6);

// Pauta propia, no un preset: tres certámenes 30/30/40.
const ramo = (c1, c2, c3) => JSON.stringify({ id: 'r', nombre: 'Matemática', categorias: [['c1', 30, c1], ['c2', 30, c2], ['c3', 40, c3]]
  .map(([id, peso, v]) => ({ id, nombre: id, peso, notas: v == null ? [] : [{ id: id + 'n', valor: v }] })) });
const necesita = (...n) => run(`(()=>{const r=${ramo(...n)};S.ramos=[r];return notaNecesaria(r);})()`);
const promedio = (...n) => run(`(()=>{const r=${ramo(...n)};S.ramos=[r];return ramoAvg(r);})()`);

console.log('\n=== La regla sale del reglamento ===');
chk('USM: 0 a 100, se aprueba con 55', JSON.stringify(run("gh_reglasNota('usm')")) === '{"grade_scale":{"min":0,"max":100},"rounding":{"decimals":1},"passing_grade":55}');

console.log('\n=== USM: ingresar notas ===');
run("S.tenant='usm'");
eq('"65" es un 65, no un 6,5', run('parseNota("65")'), 65);
eq('"100" entra', run('parseNota("100")'), 100);
eq('"0" entra', run('parseNota("0")'), 0);
eq('"7" es un 7 de 100', run('parseNota("7")'), 7);
eq('"62,5" entra', run('parseNota("62,5")'), 62.5);
eq('"101" está fuera de la escala', run('parseNota("101")'), NaN);
eq('"-1" no es nota', run('parseNota("-1")'), NaN);
eq('un 62 se muestra sin decimal', run('fmtNota(62)'), '62');
eq('un 62,5 conserva el suyo', run('fmtNota(62.5)'), '62,5');
eq('el mensaje de error habla de su escala', run('rangoNotasTexto()'), 'entre 0 y 100');

console.log('\n=== USM: semáforo ===');
eq('54,9 reprueba', run('nivelNota(54.9)'), 'bad');
eq('54,94 se queda en 54,9: reprueba', run('nivelNota(54.94)'), 'bad');
eq('55 aprueba, al borde', run('nivelNota(55)'), 'warn');
eq('69,9 sigue al borde', run('nivelNota(69.9)'), 'warn');
eq('70 ya está tranquilo', run('nivelNota(70)'), 'good');
eq('100 también', run('nivelNota(100)'), 'good');
chk('un 6,5 de 100 no se pinta de aprobado', !run('notaAprobada(6.5)'));
cerca('el 55 se pinta como el 4,0', run('notaHue(55)'), 48);
cerca('el 0 como el 1,0', run('notaHue(0)'), 0);
chk('100 es la nota perfecta y 0 la urgente', run('notaPerfecta(100)&&notaUrgente(0)&&!notaPerfecta(95)&&!notaUrgente(10)'));

console.log('\n=== USM: promedio y nota necesaria, con topes ===');
cerca('60·30% + 50·30% + 70·40% = 61', promedio(60, 50, 70), 61);
cerca('con 60 y 50 falta 54,875 en el último', necesita(60, 50, null), 54.875);
eq('y se muestra hacia arriba, en puntos enteros', run(`nfNecesaria(${necesita(60, 50, null)})`), '55');
cerca('con 20 y 30 hace falta casi el máximo', necesita(20, 30, null), 99.875);
eq('que se lee 100: todavía alcanza', run(`nfNecesaria(${necesita(20, 30, null)})`), '100');
chk('con 10 y 20 ya no alcanza ni con 100', necesita(10, 20, null) > 100);
chk('con 100 y 100 ya aprobó: no pide más que el mínimo', necesita(100, 100, null) <= 0);
eq('el simulador del semestre topa en 100', run('simGlobalNormaliza(150)'), 100);
eq('en 0', run('simGlobalNormaliza(-3)'), 0);
eq('y va en puntos enteros', run('simGlobalNormaliza(62.4)'), 62);

console.log('\n=== El resto de las universidades no cambia ===');
for (const t of ['uc', 'fen', 'uandes', 'udd']) {
  run(`S.tenant='${t}'`);
  eq(`${t}: "65" sigue siendo 6,5`, run('parseNota("65")'), 6.5);
  eq(`${t}: "100" sigue fuera`, run('parseNota("100")'), NaN);
  eq(`${t}: "0" sigue fuera`, run('parseNota("0")'), NaN);
  eq(`${t}: 3,9 reprueba`, run('nivelNota(3.9)'), 'bad');
  eq(`${t}: 4,0 al borde`, run('nivelNota(4)'), 'warn');
  eq(`${t}: 5,0 tranquilo`, run('nivelNota(5)'), 'good');
  eq(`${t}: un 6 se muestra 6,0`, run('fmtNota(6)'), '6,0');
  eq(`${t}: el rango del mensaje`, run('rangoNotasTexto()'), 'entre 1,0 y 7,0');
  eq(`${t}: la necesaria sube a la décima`, run('nfNecesaria(3.80357)'), '3,9');
  eq(`${t}: el simulador topa en 7,0`, run('simGlobalNormaliza(55)'), 7);
}
run("S.tenant='uc'");
cerca('uc: con 5,0 y 3,0 falta 3,875 en el último', necesita(5, 3, null), 3.875);
chk('uc: con 1,0 y 1,0 ya no alcanza', necesita(1, 1, null) > 7);
const colores = []; for (let c = 100; c <= 700; c++) colores.push(run(`notaEnEscalaComun(${c / 100})===${c / 100}`));
chk('uc: de 1,00 a 7,00 el color usa el mismo número, sin pasar por ninguna cuenta', colores.every(Boolean));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
