// «Tu promedio en el tiempo» vuelve al final de Inicio (Lucas, 2026-12-17;
// feedback 29283603): se ve con notas en el semestre y no con la pestaña
// Estadísticas antigua (profes), ni entre semestres sin ramos.
const fs = require('fs'), vm = require('vm');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const fuente = leer('src/render-main/estadisticas-evolucion.js');
const fn = fuente.match(/function evolucionInicioDisponible[\s\S]*?\n\}/)[0];
const ctx = { activo: true };
vm.createContext(ctx);
vm.runInContext('var S={};function ramosProfesActivo(){return activo;}\n' + fn, ctx);
const disp = (ramos, activo = true) => { ctx.activo = activo; return vm.runInContext('evolucionInicioDisponible(' + JSON.stringify({ ramos }) + ')', ctx); };
const conNota = [{ categorias: [{ notas: [{ valor: 5.5 }, { valor: null }] }] }];
const sinNota = [{ categorias: [{ notas: [{ valor: null }] }] }];
chk('con una nota en el semestre se muestra', disp(conNota) === true);
chk('sin notas no se muestra', disp(sinNota) === false);
chk('entre semestres (sin ramos) no se muestra', disp([]) === false);
chk('con la pestaña Estadísticas antigua (profes) no se repite', disp(conNota, false) === false);

const html = leer('index.html');
chk('el contenedor va antes del gráfico por semestre', html.indexOf('id="home-evolucion"') > 0 && html.indexOf('id="home-evolucion"') < html.indexOf('id="home-semestres"'));
chk('Inicio lo pinta', /pintarEvolucionInicio\(\)/.test(leer('src/render-main/inicio.js')));
chk('reusa la tarjeta de Estadísticas y enlaza el gráfico', /tarjetaEvolucionStatsHTML\(gpa\(S\.ramos\)/.test(fuente) && /enlazarGraficosEvolucion\(caja\)/.test(fuente));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
