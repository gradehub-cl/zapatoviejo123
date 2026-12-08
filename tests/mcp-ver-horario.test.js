// ver_horario (#1444): las clases de los próximos días como las pinta la app,
// con los cambios de un día aplicados y sin las que la persona marcó «no voy».
// Datos sintéticos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS};', H);
const tool = H.__H.HERRAMIENTAS.find(h => h.nombre === 'ver_horario');
chk('ver_horario existe y es de lectura', !!tool && tool.tipo === 'lectura');
chk('no recibe notas', !Object.keys(tool.args || {}).some(a => /^(nota|notas|valor)$/i.test(a)));

const ctx = { console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['ver_horario'], module: { exports: {} }, exports: {} };
vm.createContext(ctx);
vm.runInContext(leer('engine.js'), ctx, { filename: 'engine.js' });
ctx.motorCompartido = { gh_crearCalculoRamo: ctx.module.exports.gh_crearCalculoRamo };
vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__v={verHorario,despachar};', ctx);
const { verHorario, despachar } = ctx.__v;

// 2026-12-07 es lunes.
const ramos = [
  { id: 'd', nombre: 'Sala vacía sintética', horario: [{ id: 'b4', dias: ['V'], inicio: '09:00', fin: '10:00', sala: '   ' }] },
  { id: 'a', nombre: 'Curso sintético', sigla: 'SYN100', horario: [
    { id: 'b1', dias: ['L', 'W'], inicio: '08:20', fin: '09:30', sala: 'B12', tipo: 'Cátedra',
      cambios: { '2026-12-09': { noVoy: true }, '2026-12-14': { inicio: '10:00', fin: '11:10', fecha: '2026-12-15', sala: 'A1' } } },
    { id: 'b2', dias: ['J'], inicio: '14:00', fin: '15:10', sala: '', tipo: 'Ayudantía', cambios: { '2026-12-10': { inicio: '14:00', fin: '15:10', sala: 'Lab 3' } } },
  ] },
  { id: 'b', nombre: 'Otro sintético', horario: [{ id: 'b3', dias: ['M'], inicio: '11:00', fin: '12:10', noVoy: true }] },
  { id: 'c', nombre: 'Sin horario sintético' },
];
let r = verHorario(ramos, {}, '2026-12-07');
chk('mira 7 días por defecto', r.desde === '2026-12-07' && r.hasta === '2026-12-13');
chk('el lunes sale con sala y tipo', r.clases[0].fecha === '2026-12-07' && r.clases[0].dia === 'lunes' && r.clases[0].sala === 'B12' && r.clases[0].tipo === 'Cátedra' && r.clases[0].sigla === 'SYN100');
chk('el miércoles con «no voy» de ese día no sale', !r.clases.some(c => c.fecha === '2026-12-09'));
chk('una sala vacía es null, no texto', r.clases.some(c => c.ramo === 'Sala vacía sintética' && c.sala === null));
chk('el bloque que siempre «no va» no sale', !r.clases.some(c => c.ramo === 'Otro sintético'));
const jue = r.clases.find(c => c.fecha === '2026-12-10');
chk('el cambio de sala de un día se aplica', jue && jue.sala === 'Lab 3' && /cambio/.test(jue.cambio));
chk('dice qué ramos no tienen horario', r.sinHorario.length === 1 && r.sinHorario[0] === 'Sin horario sintético');
r = verHorario(ramos, { dias: 14 }, '2026-12-07');
chk('la clase movida sale en su fecha nueva y no en la vieja', !r.clases.some(c => c.fecha === '2026-12-14') && r.clases.some(c => c.fecha === '2026-12-15' && c.inicio === '10:00' && c.sala === 'A1' && /movida desde el 2026-12-14/.test(c.cambio)));
chk('ordenadas por fecha y hora', r.clases.every((c, i, a) => !i || (a[i - 1].fecha + a[i - 1].inicio) <= (c.fecha + c.inicio)));
chk('no pasa de 14 días', verHorario(ramos, { dias: 99 }, '2026-12-07').hasta === '2026-12-20');
chk('bloques rotos se ignoran sin caerse', verHorario([{ nombre: 'Roto', horario: [{ dias: 'L', inicio: '9', fin: '8' }, null] }], {}, '2026-12-07').clases.length === 0);
chk('se despacha por nombre', Array.isArray(despachar('ver_horario', { ramos }, {}).clases));
chk('no devuelve notas', !/"notas"|"valor"/.test(JSON.stringify(verHorario(ramos, {}, '2026-12-07'))));

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
