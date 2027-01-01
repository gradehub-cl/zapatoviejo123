// ver_malla (#1444): la malla de la carrera cruzada con el historial y el
// semestre en curso, y el módulo que la lleva al Worker. Datos sintéticos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

console.log('=== Módulo de mallas ===');
const mallas = require('../bin/mallas-mcp.js').armar();
chk('trae las universidades con malla', ['uc', 'fen', 'uai', 'uandes', 'udd', 'udp', 'unab'].every(t => mallas[t] && Object.keys(mallas[t]).length));
chk('la base de data.js (Ing. UC, FEN) está', !!mallas.uc['ING-PC'] && !!mallas.fen.IC);
chk('solo nombres por semestre', Object.values(mallas.uc['ING-PC']).every(l => Array.isArray(l) && l.every(n => typeof n === 'string')));
chk('UC Medicina trae nombres, no tuplas', Object.values(mallas.uc['UC-MEDICINA'] || { 1: ['x'] }).flat().every(n => typeof n === 'string'));
chk('el deploy genera el módulo y lo publica', /node bin\/mallas-mcp\.js/.test(leer('.github/workflows/deploy.yml')) && /functions\/mcp\/mallas-datos\.js/.test(leer('.github/workflows/deploy.yml')));
chk('no se versiona', /mallas-datos\.js/.test(leer('.gitignore')));

const elegir = require('../bin/mallas-mcp.js').porElegirUC(mallas);
chk('Ingeniería UC: el exploratorio y el biológico en 2°, y nada en 1° que está completo', /exploratorio/.test(elegir['ING-PC'][2].espacios.join()) && elegir['ING-PC'][2].creditos === 20 && !elegir['ING-PC'][1]);
chk('nunca un semestre con créditos negativos o más que el semestre', Object.values(elegir).every(c => Object.values(c).every(x => x.creditos >= 5 && x.creditos < 50)));

console.log('\n=== Herramienta ===');
const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,NOMBRES};', H);
const t = H.__H.HERRAMIENTAS.find(h => h.nombre === 'ver_malla');
chk('existe y es de lectura', !!t && t.tipo === 'lectura' && H.__H.NOMBRES.includes('ver_malla'));

const ctx = { console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['ver_malla'], module: { exports: {} }, exports: {} };
vm.createContext(ctx); vm.runInContext(leer('engine.js'), ctx);
ctx.motorCompartido = ctx.module.exports;
ctx.MALLAS = { uc: { 'SYN-CARRERA': { 1: ['Cálculo I', 'Álgebra Lineal'], 2: ['Cálculo II', 'Física'], 3: ['Ecuaciones Diferenciales'] } } };
ctx.POR_ELEGIR_UC = { 'SYN-CARRERA': { 2: { creditos: 20, espacios: ['Optativo de prueba'] } } };
vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__d={despachar};', ctx);
const { despachar } = ctx.__d;
const estado = {
  tenant: 'uc', carrera: 'SYN-CARRERA',
  historial: [{ label: '2025-1', ramos: [
    { nombre: 'Calculo I', avgOverride: 5.2, categorias: [] },
    { nombre: 'Álgebra Lineal', avgOverride: 3.4, categorias: [] },
    { nombre: 'Taller Electivo', avgOverride: 6.5, categorias: [] }] }],
  ramos: [{ nombre: 'Cálculo II', categorias: [] }, { nombre: 'Álgebra Lineal', categorias: [] }],
};
const r = despachar('ver_malla', estado, {});
const por = Object.fromEntries(r.semestres.flatMap(s => s.ramos.map(x => [x.nombre, x])));
chk('aprobado con su nota y semestre, aunque falte la tilde', por['Cálculo I'].estado === 'aprobado' && por['Cálculo I'].nota === 5.2 && por['Cálculo I'].semestreAprobado === '2025-1');
chk('reprobado que vuelve a cursar sale cursando', por['Álgebra Lineal'].estado === 'cursando');
chk('cursando y pendiente', por['Cálculo II'].estado === 'cursando' && por['Física'].estado === 'pendiente');
chk('resumen por ramos', r.resumen.aprobado === 1 && r.resumen.cursando === 2 && r.resumen.pendiente === 2 && r.resumen.total === 5 && r.resumen.avanceRamos === 20);
chk('lo aprobado fuera de la malla se dice', JSON.stringify(r.aprobadosFueraDeMalla) === '["Taller Electivo"]');
chk('aclara que no es el avance oficial', /oficial/.test(r.nota));
chk('dice cuánto queda por elegir, con el nombre solo donde consta', r.semestres[1].porElegir.creditosAprox === 20 && r.semestres[1].porElegir.espacios[0] === 'Optativo de prueba' && !r.semestres[0].porElegir && /estima/.test(r.notaPorElegir));
chk('semestres en orden', r.semestres.map(s => s.semestre).join() === '1,2,3');
const sin = despachar('ver_malla', { tenant: 'uc', carrera: 'OTRA', historial: [], ramos: [] }, {});
chk('sin malla lo dice y no inventa', sin.sinMalla === true && /No la inventes/.test(sin.nota));
chk('reprobado sin volver a cursar', despachar('ver_malla', { ...estado, ramos: [] }, {}).semestres[0].ramos[1].estado === 'reprobado');

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
