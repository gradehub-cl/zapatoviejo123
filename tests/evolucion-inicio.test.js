// «Tu promedio en el tiempo» vive en Estadísticas y desde Inicio se llega con
// una fila (Lucas, 2026-12-24; lo buscaban en Inicio, feedback 29283603). La
// fila sale con notas en el semestre, no para profes ni entre semestres.
const fs = require('fs'), vm = require('vm');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const fuente = leer('src/render-main/estadisticas-evolucion.js');
const fn = fuente.match(/function evolucionInicioDisponible[\s\S]*?\n\}/)[0];
const ctx = { activo: true };
vm.createContext(ctx);
vm.runInContext('var S={};function esCuentaProfesor(){return !activo;}\n' + fn, ctx);
const disp = (ramos, activo = true) => { ctx.activo = activo; return vm.runInContext('evolucionInicioDisponible(' + JSON.stringify({ ramos }) + ')', ctx); };
const conNota = [{ categorias: [{ notas: [{ valor: 5.5 }, { valor: null }] }] }];
const sinNota = [{ categorias: [{ notas: [{ valor: null }] }] }];
chk('con una nota en el semestre se muestra', disp(conNota) === true);
chk('sin notas no se muestra', disp(sinNota) === false);
chk('entre semestres (sin ramos) no se muestra', disp([]) === false);
chk('una cuenta de profesor no la ve', disp(conNota, false) === false);

const html = leer('index.html');
chk('es una fila que lleva a Estadísticas, junto a simular', /<button[^>]*id="home-evolucion" data-accion="verEvolucionStats" hidden>/.test(html) && html.indexOf('id="home-evolucion"') < html.indexOf('id="sim-global-btn"'));
chk('Inicio lo pinta', /pintarEvolucionInicio\(\)/.test(leer('src/render-main/inicio.js')));
chk('Inicio no dibuja el gráfico', !/tarjetaEvolucionStatsHTML/.test(fuente.slice(fuente.indexOf('function pintarEvolucionInicio'))));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
