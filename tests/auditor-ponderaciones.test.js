// El auditor de programas (bin/auditar-ponderaciones.js) corre acá con cada PR:
// un programa nuevo que no suma 100, que cita una evaluación que no existe o que
// deja sin calcular una regla que reprueba no se mergea sin que alguien lo mire.
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { programas, auditarRepo, auditarProduccion, leerProduccion, ordenar, REVISADOS } = require('../bin/auditar-ponderaciones.js');

const filas = programas(), hallazgos = auditarRepo(filas);
assert.ok(filas.length > 350, 'Lee los programas de todas las universidades');
const sinMirar = hallazgos.filter(h => !REVISADOS[h.id]);
assert.deepEqual(sinMirar.map(h => `${h.id}: ${h.texto}`), [],
  'Hallazgos nuevos. Corrige el programa o, si está bien, explica por qué en docs/auditoria-ponderaciones-revisadas.json');
const vivos = new Set(hallazgos.map(h => h.id));
assert.deepEqual(Object.keys(REVISADOS).filter(id => !vivos.has(id)), [], 'Ya no aparecen: sácalos de docs/auditoria-ponderaciones-revisadas.json');

// Cada regla, con un programa inventado que la rompe y otro parecido que no.
const p = (def, extra = {}) => ({ tenant: 'uc', carrera: '', nombre: 'Ramo', clave: 'AAA100', version: '', id: 'uc|AAA100', def, ...extra });
const reglas = (...ps) => auditarRepo(ps).map(h => h.regla);
const base = [['Prueba', 60], ['Examen', 40]];
assert.deepEqual(reglas(p({ evals: base })), []);
assert.deepEqual(reglas(p({ evals: [['Prueba', 60], ['Examen', 30]] })), ['suma']);
assert.deepEqual(reglas(p({ evals: [['A', 33.3], ['B', 33.3], ['C', 33.4]] })), []);
assert.deepEqual(reglas(p({ evals: base, formulasCondicionales: [{ nombre: 'F', pesos: [{ evaluacion: 'Prueba', peso: 100 }, { evaluacion: 'Examen', peso: 0 }] }] })), []);
assert.deepEqual(reglas(p({ evals: base, formulasCondicionales: [{ nombre: 'F', pesos: [{ evaluacion: 'Prueba', peso: 90 }] }] })), ['suma']);
assert.deepEqual(reglas(p({ evals: base, grupos: [{ nombre: 'G', evals: ['Pruebas'], min: 4, cap: 'self' }] })), ['regla-imposible'], 'nombra una evaluación que no existe');
assert.deepEqual(reglas(p({ evals: [['Prueba', 60], ['Examen', 40, { min: 3 }]] })), ['regla-imposible'], 'mínimo sin tope');
assert.deepEqual(reglas(p({ evals: [['Prueba', 60], ['Examen', 40, { min: 4, cap: 4 }]] })), ['regla-imposible'], 'no llega al mínimo y aprueba igual');
assert.deepEqual(reglas(p({ evals: [['Prueba', 60, { slots: 2, dropLowest: { count: 2 } }], ['Examen', 40]] })), ['regla-imposible']);
assert.deepEqual(reglas(p({ evals: base, eximicion: { evaluacion: 'Examen', segun: ['Examen'], min: 5 } })), ['regla-imposible']);
// La que reprueba se marca; la que favorece, la que depende de asistencia y la
// que ya tiene su mínimo, no.
assert.deepEqual(reglas(p({ evals: base, noCalcula: ['Con menos de 3,0 en el Examen repruebas'] })), ['pide-de-menos']);
assert.deepEqual(reglas(p({ evals: base, noCalcula: ['Con 5,0 te eximes del Examen'] })), []);
assert.deepEqual(reglas(p({ evals: base, noCalcula: ['Con menos de 75% de asistencia repruebas'] })), []);
assert.deepEqual(reglas(p({ evals: base, reglasDelCurso: ['Para aprobar necesitas 3,0 en el Examen'] })), ['pide-de-menos']);
assert.deepEqual(reglas(p({ evals: [['Prueba', 60], ['Examen', 40, { min: 3, cap: 3.9 }]], reglasDelCurso: ['Para aprobar necesitas 3,0 en el Examen'] })), []);
// Hermanos: la II exige un mínimo en el examen y la I no.
assert.deepEqual(reglas(p({ evals: base }, { nombre: 'Física I' }), p({ evals: [['Prueba', 60], ['Examen', 40, { min: 3, cap: 3.9 }]] }, { nombre: 'Física II' })), ['hermanos']);

// Producción, con conteos inventados.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auditor-'));
const guardar = (n, lineas) => fs.writeFileSync(path.join(dir, n + '.json'), JSON.stringify([{ z: lineas.join('\n') }]));
const inventados = [
  p({ evals: base }, { nombre: 'Corregido', clave: 'COR1' }),
  p({ evals: [['Prueba', 60], ['Tarea', 10], ['Examen', 30]] }, { nombre: 'Eximidos', clave: 'EXI1' }),
  p({ evals: [['Casos', 40], ['Grupo: propuesta', 10], ['Grupo: informe', 20], ['Examen', 30]] }, { nombre: 'Agrupado', clave: 'AGR1' }),
  p({ evals: base }, { nombre: 'Disperso', clave: 'DIS1' }),
  p({ evals: base }, { nombre: 'Tranquilo', clave: 'TRA1' }),
  p({ evals: base }, { nombre: 'Traspaso', clave: 'TRS1' }),
  p({ periodo: '2025-1', evals: base }, { nombre: 'Viejo', clave: 'VIE1' }),
];
guardar('variantes', [
  'uc~COR1~Corregido~n30~ed12~s2~mano0~10 en 2s: Examen 30 + Prueba 70',
  'uc~corregido~Corregido~n10~ed0~s0~mano1',
  'uc~EXI1~Eximidos~n20~ed8~s1~mano0~8 en 0s: Prueba 85.71428571428571 + Tarea 14.285714285714286',
  'uc~AGR1~Agrupado~n20~ed8~s1~mano0~8 en 0s: Casos 40 + Examen 30 + Grupo 30x2',
  'uc~DIS1~Disperso~n50~ed20~s3~mano0~4 en 1s: Examen 20 + Prueba 80 || 3 en 1s: Examen 50 + Prueba 50',
  'uc~TRA1~Tranquilo~n90~ed2~s3~mano0',
  'uc~VIE1~Viejo~n5~ed0~s0~mano0',
  'uc~TRS1~Traspaso~n10~ed6~s0~mano0~6 en 0s: Examen 100',
]);
guardar('reportes', [
  'uc~2026-2~DIS1~Disperso~tot20~vars9~top6 en 0s (con seccion 0) conf0 corr3 expl0 2026-10-01..2026-11-01~Examen 30 + Prueba 1 35 + Prueba 2 35~5 en 0s: Examen 30 + P1 35 + P2 35',
  'uc~2026-2~CRU~Cruzado~tot9~vars2~top5 en 0s (con seccion 0) conf0 corr0 expl0 2026-10-01..2026-10-01~Examen 30 + Tarea 1 30 + Tarea 2 40~2 en 0s: Examen 30 + Tarea 1 40 + Tarea 2 30',
  'uc~2026-2~OTRO~Sin Programa~tot4~vars1~top4 en 1s (con seccion 4) conf0 corr0 expl0 2026-10-01..2026-10-01~Examen 30 + Prueba 60',
]);
guardar('discrepancias', ['uc~TRA1~2026-2~oficial~personas3~app_mayor2~app_menor1~dif_mediana0.10~cruza_4_0 1']);
guardar('estado', ['registro uc:5', 'reportes 2026-2:24/20', 'ene-feb o verano guardados como semestre: 3', 'ramos de verano en cuentas: 0']);
const prod = leerProduccion(dir);
assert.equal(prod.uso.find(u => u.nombre === 'Corregido').n, 40, 'Junta el mismo ramo escrito de dos formas');
const lista = ordenar(auditarProduccion(prod, inventados), prod.uso);
const de = n => lista.filter(h => h.nombre === n).map(h => h.regla).sort();
assert.deepEqual(de('Corregido'), ['todos-corrigen-igual']);
assert.deepEqual(de('Eximidos'), ['misma-escrita-distinto'], 'sacar el examen al eximirse no es corregir el programa');
assert.deepEqual(de('Agrupado'), ['misma-escrita-distinto']);
assert.deepEqual(de('Traspaso'), ['todos-corrigen-igual'], 'mismo nombre con otro peso sí es otra distribución');
assert.deepEqual(de('Tranquilo'), []);
assert.deepEqual(de('Disperso'), ['cada-uno-distinto', 'mismos-pesos-otros-nombres', 'reportan-otro-programa']);
assert.deepEqual(de('Cruzado'), [], 'los mismos pesos repartidos al revés son otra versión');
assert.deepEqual(de('Sin Programa'), ['consenso-de-una-seccion', 'consenso-no-suma']);
assert.ok(lista.some(h => h.regla === 'aprobado-que-no-era' && h.gravedad === 'grave'));
assert.deepEqual(de('Viejo'), ['programa-viejo']);
assert.deepEqual(de('Registro de programas'), ['registro-atrasado']);
assert.deepEqual(de('TAV'), ['tav-en-semestre']);
const orden = ordenar([{ tenant: 'x', nombre: 'Poca', gravedad: 'grave', gente: 2 }, { tenant: 'x', nombre: 'Mucha', gravedad: 'mirar', gente: 90 }, { tenant: 'x', nombre: 'Sin dato', gravedad: 'grave' }]);
assert.deepEqual(orden.map(h => h.nombre), ['Mucha', 'Poca', 'Sin dato'], 'Primero lo que afecta a más gente');
fs.rmSync(dir, { recursive: true });
console.log(`Auditor de ponderaciones: ${filas.length} programas, ${hallazgos.length} hallazgos, todos revisados`);
