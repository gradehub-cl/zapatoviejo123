// Cuentas inventadas para el banco. `normal` se ve como una cuenta cualquiera;
// `dificil` trae lo peor que alguien podría escribir de verdad: nombres larguísimos,
// de una letra, pesos con decimales, salas eternas. Nunca pongas acá datos reales.
const bloque = (id, dias, inicio, fin, sala) => ({ id, dias, inicio, fin, sala, tipo: 'Cátedra' });
const SINGULAR = { Interrogaciones: 'Interrogación', Tareas: 'Tarea', Pruebas: 'Prueba', Examen: 'Examen' };

const RAMOS = {
  normal: [['Cálculo II', 'MAT1620'], ['Física: Electricidad y Magnetismo', 'FIS1533'], ['Introducción a la Programación', 'IIC1103'], ['Química General', 'QIM100E'], ['Filosofía: ¿para qué?', 'FIL2001']],
  dificil: [['Taller de Integración Interdisciplinaria: Otorrinolaringología y Electroencefalografía Clínica', 'MED310B-2'], ['Ética', 'F1'], ['Responsabilidad Extracontractual y Contrainterrogatorio Internacional', 'DER-00412-A'], ['Q', 'QIM100E'], ['Filosofía: ¿para qué?', 'FIL2001']],
};
// Aprobado cómodo, al borde, casi todo por rendir, bajo 4,0 y sin ponderaciones.
const NOTAS = [[[5.8, 6.1, null], [6.5, 6.2]], [[4.1, 4.6, null], [5.5, 6.0]], [[6.3, null, null], [7, 6.8]], [[3.2, 3.9, null], [5.0, 4.4]], null];
const COLORES = ['#0d7a6b', '#4657d8', '#b4540a', '#8a3ffc', '#c2185b'];
const HORAS = [['08:20', '09:30'], ['09:40', '10:50'], ['11:00', '12:20'], ['13:30', '14:40'], ['14:50', '16:10']];
const ANTERIORES = ['Cálculo I', 'Álgebra Lineal', 'Desafíos de la Ingeniería', 'Dinámica', 'Introducción a la Economía', 'Química para Ingeniería', 'Ecuaciones Diferenciales', 'Termodinámica', 'Probabilidades y Estadística'];

function cuenta({ tipo = 'normal', hoy = Date.now(), ...cambios } = {}) {
  const dia = n => new Date(hoy + n * 864e5).toISOString().slice(0, 10);
  // `faltan`: en cuántos días es la primera evaluación sin nota.
  const categoria = (id, nombre, peso, valores, faltan = 7) => ({
    id, nombre, peso, ...(valores.length > 1 ? { slots: valores.length } : { directNota: true }),
    notas: valores.map((valor, i) => ({ id: `${id}n${i}`, ...(valores.length > 1 ? { slot: i } : {}), nombre: SINGULAR[nombre] + (valores.length > 1 ? ` ${i + 1}` : ''), valor, peso: 1, fecha: dia(valor == null ? faltan + i * 4 : -40 + i * 9) })),
  });
  const ramos = RAMOS[tipo].map(([nombre, sigla], i) => ({
    id: 'r' + i, nombre, sigla, creditos: 10, color: COLORES[i], seccion: 1, gates: [],
    horario: [bloque('h' + i, i % 2 ? ['M', 'J'] : ['L', 'W'], ...HORAS[i], 'A' + i)],
    categorias: !NOTAS[i] ? [] : [categoria(`c${i}a`, 'Interrogaciones', 60, NOTAS[i][0], 3 + i), categoria(`c${i}b`, 'Tareas', 10, NOTAS[i][1]), categoria(`c${i}c`, 'Examen', 30, [null], 15 + i)],
  }));
  if (tipo === 'dificil') {
    const [largo, , tercios] = ramos;
    largo.categorias[0].nombre = 'Evaluaciones Interdisciplinarias Teórico-Prácticas';
    largo.categorias[0].notas.forEach((n, i) => { n.nombre = `Presentación oral de electroencefalografía ${i + 1}`; });
    largo.horario[0].sala = 'Auditorio Monseñor Carlos Casanueva, Campus Casa Central, piso 2';
    [33.3333, 33.3333, 33.3334].forEach((peso, i) => { tercios.categorias[i].peso = peso; });
  }
  const historial = [3, 2, 1].map(s => ({
    id: 'hh' + s, label: ['2025-1', '2025-2', '2026-1'][s - 1], archivedAt: Date.UTC(2025, 6 * s, 10), careerSemestre: s, gpa: 5 + s * .2,
    ramos: [1, 2, 3].map(k => ({ id: `hr${s}${k}`, nombre: ANTERIORES[(s - 1) * 3 + k - 1], creditos: 10, nota: 4.2 + k * .6, categorias: [categoria(`hc${s}${k}`, 'Pruebas', 100, [4.2 + k * .6])] })),
  }));
  return { schema: 1, onboardingDone: true, userName: tipo === 'dificil' ? 'María José Fernanda' : 'Dani', userApellido: tipo === 'dificil' ? 'Larraín-Etcheberrigaray Undurraga' : 'Prueba', tenant: 'uc', carrera: 'UC-INGENIERIA', careerSemestre: 4, theme: 'auto', tutoriales: {}, ramos, historial, ...cambios };
}

// Amigos y grupos, que vienen de funciones de la base y no de la cuenta.
function amigos() {
  const ramo = (nombre, sigla, dias, inicio, fin, sala) => ({ nombre, sigla, seccion: 1, horario: [{ dias, inicio, fin, sala, tipo: 'Cátedra' }] });
  const ana = [ramo('Cálculo II', 'MAT1620', ['L', 'W'], '08:20', '09:30', 'A5')], beto = [ramo('Economía', 'ICS1513', ['L', 'W', 'V'], '11:00', '12:20', 'C3')];
  const persona = (id, username, nombre, apellido, estado) => ({ id, username, nombre, apellido, universidad: 'uc', carrera: null, estado });
  return {
    amigos_estado: { username: 'dani.p', comparte_horario: true, recibidas: 1 },
    mis_amistades: [persona('a1', 'ana.s', 'Ana', 'Soto', 'amigos'), persona('a2', 'beto', 'Beto', 'Rojas', 'amigos'), persona('a3', 'caro_l', 'Carolina', 'Larraín Errázuriz', 'amigos'), persona('a5', 'fran', 'Fran', 'Díaz', 'recibida'), persona('a6', 'gabi', 'Gabi', 'Mora', 'enviada')],
    amigos_horarios: [{ id: 'a1', ramos: ana }, { id: 'a2', ramos: beto }],
    amigos_notas_estado: { comparte: true }, amigos_notas: [{ id: 'a1', ramos: [{ sigla: 'MAT1620', promedio: 5.6, nivel: 'good' }] }], amigos_pruebas_estado: true,
    publicar_mis_notas: 1, publicar_mis_pruebas: 1, mis_bloqueados: [],
    mis_grupos: [{ id: 'g1', nombre: 'Los de Cálculo', estado: 'miembro', miembros: 4, soy_creador: true, nombres: ['Ana', 'Beto'] }, { id: 'g2', nombre: 'Física jueves', estado: 'invitado', miembros: 3, invitado_por: 'beto', nombres: ['Beto', 'Caro'] }],
    grupo_detalle: [{ username: 'dani.p', nombre: 'Dani', apellido: 'Prueba', yo: true, creador: true, estado: 'miembro' }, { username: 'ana.s', nombre: 'Ana', apellido: 'Soto', estado: 'miembro', ramos: ana }, { username: 'beto', nombre: 'Beto', apellido: 'Rojas', estado: 'miembro', ramos: beto }, { username: 'caro_l', nombre: 'Carolina', apellido: 'Larraín', estado: 'invitado', ramos: null }],
    grupo_calendario: [], grupo_novedades: [], grupo_asistencia: [],
    grupo_resumen_notas: { comparto: true, comparten: 3, miembros: 4, minimo: 3, notas: 41, notas_personas: 3, promedio: 5.4, ramos: 12, en_comun: [{ sigla: 'MAT1620', nombre: 'Cálculo II', personas: 3, promedio: 5.1 }] },
  };
}

module.exports = { cuenta, amigos };
