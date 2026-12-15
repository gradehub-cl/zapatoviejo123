// Aviso de notas nuevas de Canvas (Lucas, 2026-12-15): qué nota es nueva y qué
// dice el aviso. Sin red ni secretos: lo usan canvas-revisar.js y los tests.
// La nota nunca va en el aviso ni se guarda; solo los ids de las tareas avisadas.
export const VISTOS_MAX = 400;

const recortar = (texto, max) => {
  const limpio = String(texto || '').replace(/\s+/g, ' ').trim();
  return limpio.length > max ? limpio.slice(0, max - 1) + '…' : limpio;
};

// Una nota que la persona ya puede ver en Canvas: con puntaje o nota, no
// eximida y, si Canvas dice cuándo se publicó, ya publicada.
export function notasPublicadas(filas) {
  const vistas = new Set(), salida = [];
  for (const f of Array.isArray(filas) ? filas : []) {
    const tarea = f && f.assignment_id;
    if (!Number.isSafeInteger(tarea) || tarea <= 0 || vistas.has(tarea)) continue;
    if (f.excused === true) continue;
    if (typeof f.workflow_state === 'string' && f.workflow_state !== 'graded') continue;
    if ('posted_at' in f && f.posted_at === null) continue;
    const hayNota = Number.isFinite(f.score) || (typeof f.grade === 'string' && f.grade.trim() !== '');
    if (!hayNota) continue;
    const a = f.assignment && typeof f.assignment === 'object' ? f.assignment : {};
    vistas.add(tarea);
    salida.push({ tarea, curso: Number.isSafeInteger(a.course_id) ? a.course_id : 0, nombre: recortar(a.name, 60) });
  }
  return salida;
}

// Las que no se habían avisado y la lista de vistas actualizada.
export function revisarNuevas(publicadas, vistos) {
  const conocidas = new Set(Array.isArray(vistos) ? vistos : []);
  const nuevas = publicadas.filter(n => !conocidas.has(n.tarea));
  const todos = [...(Array.isArray(vistos) ? vistos : []), ...nuevas.map(n => n.tarea)].slice(-VISTOS_MAX);
  return { nuevas, vistos: todos };
}

// Dónde salió la nota, nunca cuánto te sacaste. Cabe en avisos_salientes
// (título ≤ 80, cuerpo ≤ 200).
export function textoAviso(nuevas, cursos = {}) {
  if (!nuevas.length) return null;
  const ramo = n => recortar(cursos[n.curso], 40);
  if (nuevas.length === 1) {
    const [n] = nuevas;
    return {
      titulo: ramo(n) ? `Salió una nota en ${ramo(n)}` : 'Salió una nota en Canvas',
      cuerpo: (n.nombre ? n.nombre + '. ' : '') + 'Tócala para revisarla y guardarla en GradeHub.',
    };
  }
  const nombres = [...new Set(nuevas.map(ramo).filter(Boolean))];
  const lista = nombres.length === 0 ? '' : nombres.length === 1 ? `En ${nombres[0]}. `
    : nombres.length === 2 ? `En ${nombres[0]} y ${nombres[1]}. `
    : `En ${nombres[0]}, ${nombres[1]} y ${nombres.length === 3 ? nombres[2] : (nombres.length - 2) + ' ramos más'}. `;
  return { titulo: `${nuevas.length} notas nuevas en Canvas`, cuerpo: (lista + 'Tócalas para revisarlas y guardarlas en GradeHub.').slice(0, 200) };
}
