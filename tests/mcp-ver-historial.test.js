// ver_historial (#1444): semestres cerrados con la nota final de cada ramo,
// sin promedio acumulado. Datos sintéticos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS};', H);
const tool = H.__H.HERRAMIENTAS.find(h => h.nombre === 'ver_historial');
chk('ver_historial existe, es de lectura y avisa que no calcula el acumulado', !!tool && tool.tipo === 'lectura' && /No calcula el promedio acumulado/.test(tool.resumen));

const ctx = { console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['ver_historial'], module: { exports: {} }, exports: {} };
vm.createContext(ctx);
vm.runInContext(leer('engine.js'), ctx, { filename: 'engine.js' });
ctx.motorCompartido = ctx.module.exports;
vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__v={despachar};', ctx);
const { despachar } = ctx.__v;

const historial = [
  { id: 'h1', label: '2026-1', ramos: [
    { id: 'a', nombre: 'Curso sintético', sigla: 'SYN100', creditos: 10, categorias: [{ id: 'c', nombre: 'Prueba', peso: 100, notas: [{ id: 'n', valor: 5.46 }] }] },
    { id: 'b', nombre: 'Reprobado sintético', creditos: 5, categorias: [{ id: 'c', nombre: 'Prueba', peso: 100, notas: [{ id: 'n', valor: 3.2 }] }] },
    { id: 'c', nombre: 'Registrado sintético', creditos: 10, notaOficial: 6.1, categorias: [{ id: 'c', nombre: 'Prueba', peso: 100, notas: [{ id: 'n', valor: 4.0 }] }] },
    { id: 'd', nombre: 'Vacío sintético', categorias: [] },
  ] },
  { id: 'h0', label: '2025-2', ramos: [{ id: 'e', nombre: 'Antiguo sintético', categorias: [{ id: 'c', nombre: 'Prueba', peso: 100, notas: [{ id: 'n', valor: 4.0 }] }] }] },
];
let r = despachar('ver_historial', { ramos: [], historial, tenant: null }, {});
chk('del más nuevo al más antiguo', r.semestres.length === 2 && r.semestres[0].semestre === '2026-1' && r.semestres[1].semestre === '2025-2');
const [s1] = r.semestres;
chk('nota calculada con redondeo oficial', s1.ramos[0].notaFinal === 5.5 && s1.ramos[0].aprobado === true && s1.ramos[0].sigla === 'SYN100' && s1.ramos[0].creditos === 10);
chk('reprobado bajo el mínimo', s1.ramos[1].aprobado === false);
chk('la nota registrada manda sobre la calculada', s1.ramos[2].notaFinal === 6.1);
chk('un ramo sin notas no inventa nota', s1.ramos[3].notaFinal === null && !!s1.ramos[3].sinNota);
chk('no trae acumulado y dice por qué', !('promedio' in r) && !('acumulado' in r) && /Estadísticas/.test(r.nota));
r = despachar('ver_historial', { ramos: [], historial, tenant: null }, { semestre: '2025-2' });
chk('filtra por semestre', r.semestres.length === 1 && r.semestres[0].ramos[0].nombre === 'Antiguo sintético');
r = despachar('ver_historial', { ramos: [], historial, tenant: null }, { semestre: '2019-1' });
chk('semestre inexistente: error con la lista', !!r.error && r.semestres.includes('2026-1'));
r = despachar('ver_historial', { ramos: [] }, {});
chk('sin historial no se cae', r.semestres.length === 0 && /Todavía no hay/.test(r.nota));
chk('no devuelve notas parciales', !/"valor"|"categorias"/.test(JSON.stringify(despachar('ver_historial', { ramos: [], historial }, {}))));

// Orden con veranos (TAV / Verano) y etiquetas sin año, guardados revueltos.
const ramoSint = n => [{ id: 'r' + n, nombre: 'Ramo sintético ' + n, categorias: [{ id: 'c', nombre: 'Prueba', peso: 100, notas: [{ id: 'n', valor: 5.0 }] }] }];
const largo = 'Semestre sintético con una etiqueta muy larga que pasa los cuarenta ';
const revuelto = ['Verano 2025', '2026-1', 'Intercambio', 'TAV 2026', '2025-2', '2026-2'].map((label, i) => ({ id: 'x' + i, label, ramos: ramoSint(i) }));
const antes = JSON.stringify(revuelto);
r = despachar('ver_historial', { ramos: [], historial: revuelto, tenant: null }, {});
chk('veranos donde corresponde y la etiqueta sin año al final',
  r.semestres.map(s => s.semestre).join(' | ') === '2026-2 | 2026-1 | TAV 2026 | 2025-2 | Verano 2025 | Intercambio');
chk('cada semestre conserva sus ramos al reordenar', r.semestres[2].ramos[0].nombre === 'Ramo sintético 3' && r.semestres[5].ramos[0].nombre === 'Ramo sintético 2' && r.semestres[0].ramos[0].notaFinal === 5);
chk('ordenar no toca el historial guardado', JSON.stringify(revuelto) === antes);
r = despachar('ver_historial', { ramos: [], historial: [...revuelto, { id: 'y', label: 'Convalidados', ramos: ramoSint(9) }], tenant: null }, {});
chk('las etiquetas sin año quedan entre ellas por texto, como antes', r.semestres.slice(-2).map(s => s.semestre).join(' | ') === 'Intercambio | Convalidados');
r = despachar('ver_historial', { ramos: [], historial: [{ id: 'l1', label: largo + '2024', ramos: ramoSint(1) }, { id: 'l2', label: largo + '2026', ramos: ramoSint(2) }, { id: 'l3', label: '2025-1', ramos: ramoSint(3) }], tenant: null }, {});
chk('el orden usa la etiqueta completa, no la cortada a 40', r.semestres.map(s => s.ramos[0].nombre).join(' | ') === 'Ramo sintético 2 | Ramo sintético 3 | Ramo sintético 1' && r.semestres[0].semestre.length === 40);
r = despachar('ver_historial', { ramos: [], historial: revuelto, tenant: null }, { semestre: 'TAV 2026' });
chk('pedir «TAV 2026» devuelve solo ese', r.semestres.length === 1 && r.semestres[0].semestre === 'TAV 2026' && r.semestres[0].ramos[0].nombre === 'Ramo sintético 3');

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
