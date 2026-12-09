// La sala de una prueba («B12», «Aula Magna»): se guarda en la evaluación o en
// la casilla con fecha propia, sobrevive a normalize, llega a la Agenda y al
// MCP, y se queda personal: no entra a las fechas de compañeros (#1438).
// Datos sintéticos.
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const src = ['data.js', 'engine.js', 'app.js', 'render-agenda.js'].map(leer).join('\n');

const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '/', search: '', hash: '' }, history: { replaceState() {} }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = c => vm.runInContext(c, ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const datos = {
  tenant: 'uc',
  ramos: [{ id: 'r1', nombre: 'Curso Sintético de Salas', categorias: [
    { id: 'c1', nombre: 'Interrogación 1', peso: 30, fecha: '2099-04-10', hora: '18:30', sala: '  Aula   Magna  ', notas: [] },
    { id: 'c2', nombre: 'Controles', peso: 20, slots: 3, directNota: true, notas: [
      { id: 'n1', nombre: 'Control 1', valor: null, peso: 1, slot: 0, fecha: '2099-03-20', sala: 'B12' },
      { id: 'n2', nombre: 'Control 2', valor: null, peso: 1, slot: 1, sala: 'Sin fecha no sirve' },
    ] },
    { id: 'c3', nombre: 'Examen', peso: 50, fecha: '2099-06-30', sala: 'x'.repeat(200), notas: [] },
    { id: 'c4', nombre: 'Tarea', peso: 0, fecha: '2099-05-01', sala: 42, notas: [] },
  ] }],
};
run(`globalThis.__d=normalize(${JSON.stringify(datos)})`);
const cats = run('__d.ramos[0].categorias');

console.log('\n=== normalize guarda la sala, limpia y solo con fecha ===');
chk('la sala de una evaluación se limpia de espacios', cats[0].sala === 'Aula Magna');
chk('la de una casilla con fecha propia se conserva', cats[1].notas.find(n => n.id === 'n1').sala === 'B12');
chk('sin fecha no queda sala', !('sala' in cats[1].notas.find(n => n.id === 'n2')));
chk('se corta a 60 caracteres', cats[2].sala.length === 60);
chk('una sala que no es texto se descarta', cats[3].sala === undefined);
chk('una cuenta sin salas queda igual que antes', !Object.keys(run(`normalize({ramos:[{id:'x',nombre:'Ramo',categorias:[{id:'k',nombre:'Prueba',peso:100,fecha:'2099-01-01',notas:[{id:'q',nombre:'Nota',valor:5,peso:1}]}]}]}).ramos[0].categorias[0].notas[0]`)).includes('sala'));
chk('sobrevive a guardar y volver a cargar', run('normalize(JSON.parse(JSON.stringify(__d))).ramos[0].categorias[0].sala') === 'Aula Magna');

console.log('\n=== la Agenda la recibe ===');
run('S.ramos=__d.ramos');
const evs = run('agendaEvents()');
chk('la evaluación trae su sala', evs.find(e => e.cat.id === 'c1').sala === 'Aula Magna');
chk('la casilla trae la suya', evs.find(e => e.nota && e.nota.id === 'n1').sala === 'B12');
chk('sin sala es null', evs.find(e => e.cat.id === 'c4').sala === null);

console.log('\n=== se queda personal (#1438) ===');
chk('las fechas de compañeros no leen la sala', !/sala/i.test(leer('supabase/date_consensus.sql')));
chk('las pruebas que ve el grupo de amigos no llevan la sala', !/sala/.test(run('resumenPruebasAmigos.toString()')));

console.log('\n=== MCP: proponer_fechas acepta una sala corta ===');
const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,validarPropuestaFechas};', H);
const { HERRAMIENTAS, validarPropuestaFechas } = H.__H;
const pf = HERRAMIENTAS.find(h => h.nombre === 'proponer_fechas');
chk('el esquema declara la sala', pf.args.fechas.items.properties.sala?.maxLength === 60);
const anio = new Date().getUTCFullYear();
chk('una sala corta pasa', validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10`, sala: 'B12' }] }) === null);
chk('una sala larga no', /sala/.test(validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10`, sala: 'x'.repeat(61) }] }) || ''));
chk('una sala que no es texto no', /sala/.test(validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10`, sala: 12 }] }) || ''));

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
