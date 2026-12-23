// Los ramos de 0 créditos (laboratorios de Física UC) no pierden el dato al
// guardar «Editar ramo»: sin él, el promedio general deja de ponderar.
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
let ok = 0, fail = 0;
const chk = (n, c, d) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n, d === undefined ? '' : JSON.stringify(d)); } };
const nada = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : nada(), apply: () => nada(), set: () => true });
const campos = {};
let editando = false; // Al cargar, cualquier elemento existe; al editar, solo los de la hoja.
const documento = new Proxy(function () {}, { get: (t, k) => k === 'getElementById' ? id => editando ? campos[id] || null : nada() : nada(), set: () => true });
const ctx = { console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame() {}, Intl, URL, crypto: require('crypto').webcrypto,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: documento, navigator: { userAgent: '', onLine: true }, location: { href: 'http://x/', search: '', hash: '', pathname: '/' },
  matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, fetch: async () => ({ ok: false }) };
ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(['data.js', 'engine.js', 'app.js', 'app-session.js'].map(f => fs.readFileSync(path.join(raiz, f), 'utf8')).join('\n'), ctx);
vm.runInContext('save=()=>{};track=()=>{};closeModal=()=>{};renderRamo=()=>{};', ctx);
editando = true;
const js = s => vm.runInContext(s, ctx);

const ramo = (id, nombre, creditos, valor) => ({ id, nombre, creditos, categorias: [{ id: 'c' + id, nombre: 'Examen', peso: 100, directNota: true, notas: [{ id: 'n' + id, nombre: 'Examen', valor }] }] });
// Guarda «Editar ramo» del laboratorio; `escrito` es lo que queda en Créditos.
function editar(creditos, escrito) {
  ctx.__d = { tenant: 'uc', ramos: [ramo('l', 'Laboratorio Inventado', creditos, 7), ramo('a', 'Ramo Inventado', 10, 4), ramo('b', 'Otro Inventado', 10, 5)] };
  js("S=normalize(__d);currentRamoId='l';modalColor='#2563eb';");
  const antes = js('gpa(S.ramos)');
  Object.assign(campos, { 'm-ramo-name': { value: 'Laboratorio Inventado' }, 'm-ramo-creditos': { value: escrito ?? String(js('S.ramos[0].creditos') ?? ''), setAttribute() {}, removeAttribute() {}, focus() {} }, 'm-ramo-creditos-error': { hidden: true }, 'm-ramo-seccion': { value: '3' } });
  const guardo = js('confirmEditRamo()');
  return { guardo, antes, despues: js('gpa(S.ramos)'), creditos: js('S.ramos[0].creditos'), seccion: js('S.ramos[0].seccion'), modo: js('gpaMode(S.ramos)') };
}

console.log('\n[Créditos al editar el ramo]');
let r = editar(0);
chk('cambiar la sección conserva los 0 créditos', r.guardo !== false && r.seccion === 3 && r.creditos === 0, r);
chk('el promedio sigue ponderado y no se mueve', r.modo === 'creditos' && r.antes === 4.5 && r.despues === 4.5, r);
r = editar(100);
chk('un internado de 100 créditos queda igual', r.creditos === 100, r);
r = editar(null, '0');
chk('se puede escribir 0', r.creditos === 0, r);
r = editar(10, '');
chk('vaciar el campo quita los créditos', r.creditos === null, r);
r = editar(10, '8');
chk('escribir otro número lo cambia', r.creditos === 8, r);
r = editar(10, '61');
chk('uno fuera de rango escrito a mano avisa y no borra lo que había', r.guardo === false && r.creditos === 10 && r.seccion !== 3, r);

console.log(`\n${ok} OK, ${fail} FAIL`);
if (fail) process.exit(1);
