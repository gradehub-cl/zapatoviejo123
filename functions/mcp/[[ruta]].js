// Servidor MCP de GradeHub — Cloudflare Pages Function.
//
// Un agente conectado consulta acá en vez de recibir un archivo: el estudiante
// vincula una vez y desde entonces las respuestas salen del estado del momento.
//
// Vive junto al feed de calendario y por la misma razón: Pages trae Functions
// en el plan gratis, así que viaja en el mismo deploy y no agrega proveedor. Se
// llama con la publishable, igual que el navegador; la clave secreta no entra
// acá ni haría falta, porque toda la autorización la resuelve una RPC
// `security definer` a partir del token.
//
// EL TOKEN NO LO ESCRIBE NADIE A MANO. Se canjea por un código de un solo uso
// que la app muestra durante cinco minutos, y el que queda guardado lo emite el
// servidor. Así el estudiante nunca tiene en la mano un secreto permanente que
// pueda pegar en el lugar equivocado, y desconectar desde Ajustes lo corta de
// verdad.

import { HERRAMIENTAS, NOMBRES, validarPropuestaPauta, validarPropuestaNotas, validarPropuestaRamos, validarPropuestaFechas, validarPropuestaAjustes, tieneReglasPrograma, validarAviso, validarPropuestaHorario, validarPropuestaDatosRamo, textoCorto, validarCambioClase, validarSemestresAnteriores, fechaExiste } from './herramientas.js';
import motorCompartido from '../../engine.js';
import { consultarCanvas } from './canvas-lecturas.js';
import { CuerpoDemasiadoGrande, leerJson } from '../canvas-conexion.js';
import MALLAS, { POR_ELEGIR_UC } from './mallas-datos.js';
import { consultarToma } from './toma.js';

const SUPABASE_URL = 'https://lsulsnswzesyekpsvlql.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_JwBMAOR7iHW-gcRdLMGrYw_eCOISwqA';
const MAX_PEDIDO_MCP = 256 * 1024;
const PLAZO_PEDIDO_MCP = 8000;

// Las versiones que este servidor sabe hablar, de la más nueva a la más vieja.
// Importa para los conectores de ChatGPT, Claude y Gemini: piden una versión de
// 2025 y, si el servidor contesta otra, algunos cortan ahí. Las tres se
// sostienen con lo que hay acá —el POST responde JSON, que Streamable HTTP
// permite— y ninguna obliga a SSE ni a sesiones, que son opcionales.
const PROTOCOLOS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const PROTOCOLO = PROTOCOLOS[PROTOCOLOS.length - 1];
const INSTRUCCIONES = [
  'Consulta estado_semestre para una vista general y resumen_para_hoy para el repaso del día.',
  'Usa la sigla del ramo si está disponible. Antes de simular o proponer notas o fechas, consulta ver_ramo. En una evaluación con varias casillas, usa el nombre del grupo y su número de casilla por separado.',
  'Si ver_ramo indica registrosSinCasilla, confirma a cuál corresponden antes de asumir que una casilla está vacía.',
  'Usa simular y que_necesito_para_aprobar para calcular con las reglas guardadas en GradeHub.',
  'Una nota necesaria se dice con su campo «…Redondeado» o «…Redondeada», que ya sube a la décima: nunca la redondees al más cercano, porque una décima menos puede no alcanzar.',
  'Para la toma de ramos: buscar_ramos da las siglas, ver_secciones los horarios, profes y cupos, revisar_requisitos si puede tomarlos, buscar_ofg los cursos de Formación General que calzan, armar_horarios el horario (con «ofg» suma uno del área que le falta), ver_opiniones lo que dicen de ramos y profes, fechas_pruebas si se le juntan y ver_planes lo que ya guardó. guardar_plan guarda o cambia un plan cuando la persona lo pida, y mis_preferencias recuerda lo que quiere siempre en su horario. Una ayudantía sí puede topar: si hay «topes» o «avisos», díselo antes de que inscriba. Di siempre de cuándo son los cupos. Nada de eso inscribe en la universidad; con el «link» ve el horario en la app.',
  'Para proponer ramos, horario, cambios de una clase un día, semestres anteriores, sección, créditos o nota final, ausencias justificadas, recorrecciones, ponderaciones, programas con sus reglas, notas, fechas, décimas o faltas, usa una fuente y pide que confirmen los datos faltantes. Cada propuesta queda pendiente de revisión en la app.',
  'Para recordarle algo a la persona (una evaluación de mañana, una nota publicada), usa dejar_aviso: sale en Inicio de la app. Revisa listar_avisos antes para no repetir.',
].join(' ');

// Formato fijo: descarta basura antes de tocar la base.
const tokenValido = t => /^[0-9a-f]{64}$/.test(t);
const esObjeto = valor => valor !== null && typeof valor === 'object' && !Array.isArray(valor);

function rpc(nombre, cuerpo) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${nombre}`, {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(12000),
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(cuerpo),
  });
}

// Lectura de una tabla pública (el catálogo UC), con la misma llave de la app.
function tabla(consulta) {
  return fetch(`${SUPABASE_URL}/rest/v1/${consulta}`, {
    redirect: 'manual', signal: AbortSignal.timeout(12000),
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  });
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });

const respuesta = (id, result) => json({ jsonrpc: '2.0', id, result });
const error = (id, code, message, status = 200) => json({ jsonrpc: '2.0', id, error: { code, message } }, status);

function origenMcpPermitido(request) {
  const origen = request?.headers?.get('Origin');
  return origen == null || origen === new URL(request.url).origin;
}

// El esquema que MCP espera para cada herramienta. Se arma desde la misma lista
// que usa el despacho, para que no puedan divergir: una herramienta anunciada y
// no implementada es una promesa rota, y una implementada sin anunciar es una
// puerta que nadie revisó.
function comoMcp(h) {
  const properties = {};
  for (const [k, v] of Object.entries(h.args || {})) {
    properties[k] = typeof v === 'string' ? { type: 'string', description: v } : v;
  }
  return {
    name: h.nombre,
    title: h.titulo,
    description: h.resumen,
    inputSchema: {
      type: 'object', properties,
      ...(h.requeridos ? { required: h.requeridos } : {}),
    },
    annotations: {
      readOnlyHint: h.tipo === 'lectura',
      destructiveHint: false,
      ...(h.tipo === 'propuesta' ? { idempotentHint: false } : {}),
      openWorldHint: false,
    },
  };
}

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

function copiarRecuperativo(regla) {
  if (!regla || !Number.isFinite(regla.min) || !Number.isFinite(regla.max) || !Number.isFinite(regla.nota) || regla.min > regla.max) return null;
  return { min: regla.min, max: regla.max, nota: regla.nota };
}

// Para buscar, «Cálculo II», «calculo 2» y «Cálculo-II» son lo mismo: la gente
// y los agentes escriben el número como les sale, y el nombre del ramo lo trae
// en romano. Solo compara; el nombre que se muestra no cambia.
const ROMANOS = { i: '1', ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10' };
const normBusqueda = s => norm(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(w => ROMANOS[w] || w).join(' ');

function coincidenciasRamo(ramos, consulta) {
  const q = norm(consulta), qb = normBusqueda(consulta);
  if (!q) return [];
  // Las herramientas prometen «nombre o sigla»: «TTF012» también encuentra
  // Revelación y Fe, aunque la sigla no esté en el nombre.
  const exacto = ramos.find(r => norm(r.nombre) === q)
    || ramos.find(r => norm(siglaDeRamo(r)) === q)
    || ramos.find(r => norm(r.origen && r.origen.ramoKey) === q)
    || (qb && ramos.find(r => normBusqueda(r.nombre) === qb));
  if (exacto) return [exacto];
  // Una parte del nombre vale solo si calza con UN ramo. Con «Cálculo» y dos
  // Cálculos en el semestre, antes se elegía el primero en silencio y la
  // simulación (o la propuesta) caía en el ramo equivocado.
  return qb ? ramos.filter(r => normBusqueda(r.nombre).includes(qb)) : [];
}

function buscarRamo(ramos, consulta) {
  const encontrados = coincidenciasRamo(ramos, consulta);
  return encontrados.length === 1 ? encontrados[0] : null;
}

// El error cuando no hay un único ramo: si el nombre calza con varios, se
// nombran para que el agente pregunte cuál en vez de elegir uno.
function mensajeRamoNoEncontrado(ramos, consulta, base = 'No encontré ese ramo') {
  const varios = Array.isArray(ramos) ? coincidenciasRamo(ramos, consulta) : [];
  if (varios.length < 2) return base;
  return `«${String(consulta).trim()}» calza con más de un ramo: ${varios.map(r => r.nombre).join(', ')}. Pregunta cuál es y usa su nombre completo o su sigla.`;
}

// Las reglas que el ramo trae guardadas, para que el agente las vea y las
// explique (Lucas, 2026-11-17: «que puedan ver bien todas las reglas, como las
// de Revelación y Fe»). Solo describe: el cálculo sigue en el motor. El
// catálogo no viaja al servidor, así que lo que vive solo ahí (las reglas
// informativas del curso) se lee del ramo cuando la app lo guardó.
function reglasDelRamo(r, calculo) {
  const coma = n => String(n).replace('.', ',');
  const cats = Array.isArray(r.categorias) ? r.categorias : [];
  const nombreDe = id => (cats.find(c => c.id === id) || {}).nombre || null;
  const out = {};
  if (Number.isInteger(r.seccion)) out.seccion = r.seccion;
  const descartes = cats.filter(c => Number.isInteger(c.dropLowest?.count) && c.dropLowest.count > 0)
    .map(c => ({ evaluacion: c.nombre, seDescartan: c.dropLowest.count, texto: `En ${c.nombre} se descarta${c.dropLowest.count > 1 ? 'n las ' + c.dropLowest.count + ' notas más bajas' : ' la nota más baja'}.` }));
  if (descartes.length) out.descartes = descartes;
  const compuertas = (Array.isArray(r.gates) ? r.gates : []).filter(g => g && (g.type === 'min_grade_required' || g.type === 'group_min'))
    .map(g => {
      const sobre = g.type === 'group_min' ? (g.catIds || []).map(nombreDe).filter(Boolean) : [nombreDe(g.catId)].filter(Boolean);
      const tope = g.cap === 'self' ? 'la final queda en ese promedio' : Number.isFinite(g.cap) ? `la final queda en ${coma(g.cap)}` : 'no se aprueba';
      return { nombre: g.nombre || sobre.join(', '), sobre, minimo: g.min, ...(g.promedio === 'simple' ? { promedio: 'simple' } : {}), ...(g.cap != null ? { tope: g.cap } : {}),
        texto: `${g.nombre || sobre.join(' + ')}: ${g.promedio === 'simple' ? 'promedio simple ' : ''}mínimo ${coma(g.min)}; si no, ${tope}.` };
    });
  if (compuertas.length) out.compuertas = compuertas;
  const conteos = (Array.isArray(r.gates) ? r.gates : []).filter(g => g && (g.type === 'count_below' || g.type === 'groups_below')).map(g => {
    const sobre = g.type === 'groups_below' ? (g.grupos || []).map(x => x.nombre) : (g.catIds || []).map(nombreDe).filter(Boolean);
    return { nombre: g.nombre || null, sobre, cantidad: g.cantidad, minimo: g.min, tope: g.cap,
      texto: `${g.cantidad} o más de ${sobre.join(', ')} bajo ${coma(g.min)} reprueban: la final ${g.cap === 'self' ? 'es la menor de ellas' : `queda en ${coma(g.cap)}`}.` };
  });
  if (conteos.length) out.reprobarPorCantidad = conteos;
  const parcial = (Array.isArray(r.gates) ? r.gates : []).find(g => g && g.type === 'redondeo_parcial');
  if (parcial) out.redondeoParcial = { decimales: parcial.decimales, texto: `Las notas parciales y promedios se calculan con ${parcial.decimales} decimales; la final, a la décima.` };
  const puntajes = cats.filter(c => Number(c.puntajeTotal) > 0 || c.puntosCasilla).map(c => c.puntosCasilla
    ? { evaluacion: c.nombre, puntosPorCasilla: { maximo: c.puntosCasilla.max, descontar: c.puntosCasilla.descontar || 0 } }
    : { evaluacion: c.nombre, puntajeTotal: Number(c.puntajeTotal), ...(Number.isFinite(c.exigencia) ? { exigencia: c.exigencia } : {}) });
  if (puntajes.length) out.puntajes = puntajes;
  if (Array.isArray(r.reglasPropiasTexto) && r.reglasPropiasTexto.length) out.reglasNoCalculadasPropias = r.reglasPropiasTexto.filter(t => typeof t === 'string').slice(0, 10);
  const calculadas = (calculo.reglasCalculoVigentes?.(r) || []).map(g => ({ tipo: g.type, nombre: g.nombre || null }));
  if (calculadas.length) out.formulas = calculadas;
  const ex = calculo.estadoEximicion?.(r), regla = ex?.regla || r.eximicion;
  if (regla && (!Array.isArray(regla.secciones) || regla.secciones.includes(r.seccion))) {
    const nombres = Array.isArray(regla.evaluaciones) ? regla.evaluaciones : [regla.evaluacion].filter(Boolean);
    out.eximicion = {
      evaluacion: regla.evaluacion, ...(nombres.length > 1 ? { evaluaciones: nombres } : {}), segun: regla.segun, minimo: regla.min, promedio: regla.promedio || null,
      ...(Number.isInteger(regla.maxInasistencias) ? { maxInasistencias: regla.maxInasistencias, faltasRegistradas: r.faltas?.activo ? r.faltas.cantidad ?? 0 : null } : {}),
      ...(regla.notaExamen ? { notaExamen: regla.notaExamen } : {}),
      ...(ex?.reparto ? { pesoExamenSeReparteEn: ex.reparto } : {}),
      ...(ex ? { cumple: !!ex.elegible, activa: !!ex.activa, promedioActual: ex.promedio ?? null, notaExamenCalculada: ex.notaExamen ?? null } : {}),
      texto: `Se exime de ${regla.etiqueta || nombres.join(' y ')} con promedio${regla.promedio === 'simple' ? ' simple' : ''} de ${(regla.segun || []).join(', ')} desde ${coma(regla.min)}`
        + (Number.isInteger(regla.maxInasistencias) ? ` y con ${regla.maxInasistencias} faltas como máximo` : '') + '.',
    };
  }
  const bonus = (Array.isArray(r.bonus) ? r.bonus : []).map(b => ({
    id: b.id, pregunta: b.pregunta || null, texto: b.ayuda || null, tipo: b.entrada || null,
    destino: b.destino === 'final' ? 'nota final' : b.destino === 'grupo' ? (b.catIds || []).map(nombreDe).filter(Boolean) : nombreDe(b.destino),
    ...(Number.isInteger(b.max) ? { maximo: b.max } : {}),
    ...(Number.isInteger(b.hasta) ? { hastaFaltas: b.hasta, suma: b.suma } : {}),
    ...(b.si ? { siPromedioMayorQue: { evaluaciones: (b.si.catIds || []).map(nombreDe).filter(Boolean), nota: b.si.mayorQue } } : {}),
    ...(r.bonusConfirmado && b.id in r.bonusConfirmado ? { confirmado: r.bonusConfirmado[b.id] === true } : {}),
    ...(r.bonusIngresado && b.id in r.bonusIngresado ? { ingresado: r.bonusIngresado[b.id] } : {}),
  }));
  if (bonus.length) out.bonus = bonus;
  const ausencias = r.reglasAusenciaJustificada;
  if (ausencias && (ausencias.reemplazos || ausencias.traspasos)) out.ausenciasJustificadas = {
    reemplazos: (ausencias.reemplazos || []).map(x => ({ desde: x.desde, hacia: x.hacia })),
    ...(ausencias.traspasos ? { traspasos: ausencias.traspasos } : {}),
    ...(Number.isInteger(ausencias.maxReemplazos) ? { maxReemplazos: ausencias.maxReemplazos } : {}),
  };
  if (Array.isArray(r.reemplazosOptativos) && r.reemplazosOptativos.length) out.reemplazosOptativos = r.reemplazosOptativos.length;
  const vinculo = calculo.referenciaRamoVinculado?.(r);
  if (vinculo) out.ramoVinculado = { ramo: vinculo.ramo, ...(vinculo.sigla ? { sigla: vinculo.sigla } : {}), ...(Number.isFinite(vinculo.peso) ? { peso: vinculo.peso } : {}), ...(Number.isFinite(vinculo.min) ? { minimo: vinculo.min } : {}) };
  if (r.faltas?.activo) out.faltas = { registradas: r.faltas.cantidad ?? 0, ...(Number.isInteger(r.faltas.limite) ? { maximo: r.faltas.limite } : {}) };
  // Reglas informativas del programa que el promedio no incluye (por ejemplo,
  // el 1,0 a una evaluación no rendida sin justificación). Solo si la app las
  // guardó en el ramo: el servidor no tiene el catálogo.
  for (const k of ['reglasDelCurso', 'reglasNoCalculadas']) if (Array.isArray(r[k]) && r[k].length) out[k] = r[k].filter(t => typeof t === 'string').slice(0, 20);
  return out;
}

// ¿La pauta guardada es la del catálogo oficial, tal como se cargó? Es lo que
// separa «no tiene mínimo de examen» de «no lo tenemos anotado». Repite el
// núcleo de `pautaEditada` (src/app/pautas-actualizacion.js) porque el servidor
// no tiene el catálogo: misma huella `nombre:peso` sobre las evaluaciones que
// son parte de la pauta, y una regla puesta a mano o una pauta sugerida ya no
// es la oficial. tests/mcp-reglas-ramo.test.js compara las dos respuestas.
function pautaOficialSinEditar(r) {
  if (!r || typeof r.pautaHuella !== 'string' || !r.pautaHuella || r.pautaSugerida?.aceptada || r.consensoRespaldos) return false;
  if ((r.gates || []).some(g => g && g.origen === 'editor')) return false;
  const cats = (r.categorias || []).filter(c => !c.fueraDePauta);
  if (cats.some(c => c.descarteOrigen === 'editor')) return false;
  const huella = cats.map(c => `${c.nombre}:${Math.round((Number(c.peso) || 0) * 100) / 100}`).join('|');
  return cats.length > 0 && huella === r.pautaHuella;
}

// El mínimo de examen dicho siempre, también cuando NO hay. Callarse obligaba al
// agente a adivinar si Cálculo no tiene mínimo o si nadie lo anotó. Sale de las
// compuertas que el motor aplica de verdad —las de la pauta y la del reglamento
// de la universidad (GH_REGLAS_NOTA_POR_TENANT)—, no de las guardadas a secas.
const ES_EXAMEN = /^(examen|evaluacion final)\b/;
function examenDelRamo(r, calculo) {
  const coma = n => String(n).replace('.', ',');
  const cats = Array.isArray(r.categorias) ? r.categorias : [];
  const examenes = cats.filter(c => Number(c.peso) > 0 && ES_EXAMEN.test(norm(c.nombre)));
  if (!examenes.length) return { evaluaciones: [], minimo: null, texto: 'El ramo no tiene una evaluación de examen en sus ponderaciones.' };
  const ids = new Set(examenes.map(c => c.id));
  const guardadas = Array.isArray(r.gates) ? r.gates : [];
  const efectivas = (calculo.compuertasEfectivas ? calculo.compuertasEfectivas(r) : guardadas)
    .filter(g => g && ((g.type === 'min_grade_required' && ids.has(g.catId)) || (g.type === 'group_min' && (g.catIds || []).some(id => ids.has(id)))));
  const nombres = examenes.map(c => c.nombre);
  const oficial = pautaOficialSinEditar(r);
  if (!efectivas.length) {
    return {
      evaluaciones: nombres, minimo: null, pautaOficialSinEditar: oficial,
      texto: oficial
        ? `${nombres.join(' y ')} no tiene nota mínima: el programa cargado no la pide.`
        : `${nombres.join(' y ')} no tiene nota mínima en las ponderaciones guardadas, pero las armó o editó la persona: confírmalo con el programa.`,
    };
  }
  const nombreDe = id => (cats.find(c => c.id === id) || {}).nombre || null;
  const reglas = efectivas.map(g => {
    const sobre = g.type === 'group_min' ? (g.catIds || []).map(nombreDe).filter(Boolean) : [nombreDe(g.catId)].filter(Boolean);
    const origen = guardadas.includes(g) ? 'pauta' : 'reglamento';
    const efecto = g.efecto === 'reemplazar' || g.cap === 'self' ? 'la final queda en esa nota'
      : Number.isFinite(g.cap) ? `la final queda en ${coma(g.cap)}` : 'no se aprueba';
    return { sobre, minimo: g.min, ...(g.cap != null ? { tope: g.cap } : {}), origen,
      texto: `${sobre.join(' + ')}: mínimo ${coma(g.min)}; si no, ${efecto}${origen === 'reglamento' ? ' (reglamento de la universidad)' : ''}.` };
  });
  return { evaluaciones: nombres, minimo: Math.max(...reglas.map(x => x.minimo)), pautaOficialSinEditar: oficial, reglas, texto: reglas.map(x => x.texto).join(' ') };
}

// La exigencia que la persona guardó para el ramo: «exigencia» la pone Editar
// ramo en la app y «exigenciaPuntaje» la calculadora. Es del ramo, no de cada
// evaluación, y sin ella la app usa 50 %. El puntaje máximo de cada evaluación
// no se guarda en ninguna parte: eso va en `sinDato`.
function exigenciaDelRamo(r) {
  // Como exigenciaValida en la app: «60 %» o «62,5» escritos a mano también valen.
  const valida = v => {
    const e = Number(typeof v === 'string' ? v.replace('%', '').replace(',', '.').trim() : v);
    return v !== null && v !== '' && Number.isFinite(e) && e >= 1 && e <= 99 ? Math.round(e * 10) / 10 : null;
  };
  if (valida(r.exigencia) !== null) return { porcentaje: valida(r.exigencia), origen: 'ramo' };
  if (valida(r.exigenciaPuntaje) !== null) return { porcentaje: valida(r.exigenciaPuntaje), origen: 'calculadora' };
  return { porcentaje: null, origen: null, texto: 'La persona no guardó exigencia para este ramo; la app usa 50 % por defecto. Pregúntala o léela del programa antes de convertir puntos.' };
}

// La sala de una prueba, si la persona la anotó. Como la hora, solo vale con
// fecha (salaEvaluacion en src/app/persistencia-y-normalizacion.js).
const salaDe = item => (item && item.fecha && typeof item.sala === 'string' && item.sala.trim()
  ? item.sala.replace(/\s+/g, ' ').trim().slice(0, 60) : null);

// De dónde salió una fecha o una hora. Los valores son los de la app
// (ORIGENES_FECHA): 'usuario' la escribió o confirmó la persona —también una
// propuesta de agente que aceptó—, 'catalogo' viene de la pauta publicada,
// 'calendario' de Canvas o de un calendario importado. Lo que no lo dice queda
// 'desconocido', que no es lo mismo que oficial.
const ORIGENES = new Set(['usuario', 'catalogo', 'calendario']);
const origenDe = (valor, origen) => (valor ? (ORIGENES.has(origen) ? origen : 'desconocido') : null);

const SIN_DATO = {
  puntajeMaximo: 'GradeHub no guarda el puntaje máximo de cada evaluación. Para pasar puntos a nota usa puntaje_a_nota con el total que diga el programa o Canvas.',
  origenNota: 'No se guarda de dónde salió cada nota (Canvas, correo o a mano). editadaEn dice cuándo cambió su valor, cuando se sabe.',
  temario: 'No se guarda qué materia entra en cada evaluación; pídela o léela del programa.',
};

// Cada llamada arma el adaptador con los ramos entregados por `agente_datos`.
// No se guarda identidad ni estado académico en el isolate: otro request nunca
// puede heredar la cuenta anterior. El catálogo no viaja al servidor, por eso
// las reglas que el ramo persiste se usan tal cual y no se infieren por nombre.
function calculoPara(ramos, tenant) {
  return motorCompartido.gh_crearCalculoRamo({
    normName: norm,
    copiarRecuperativo,
    definicionPresetDelRamo: ramo => ramo && (ramo.eximicion || ramo.redondeoPrograma)
      ? { ...(ramo.eximicion ? { eximicion: ramo.eximicion } : {}), ...(ramo.redondeoPrograma ? { redondeo: ramo.redondeoPrograma } : {}) } : null,
    ramos: () => ramos,
    // Cada universidad redondea su nota oficial a su manera (ver
    // GH_REGLAS_NOTA_POR_TENANT en engine.js). Sin tenant, la regla común.
    tenant: () => tenant,
  });
}

// La nota necesaria exacta (3,6123) es para cuentas; la que se dice es la
// décima de arriba (3,7), igual que `nfNecesaria` en la app. Un agente que
// redondea al más cercano diría 3,6, y con 3,6 no se aprueba: es el único
// error que no se puede cometer. Fuera de escala o sin pendiente, null.
function necesariaRedondeada(valor, tenant) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return null;
  const escala = escalaDe(tenant);
  if (valor > escala.max) return null;
  const paso = escala.paso;
  const arriba = Math.ceil((valor - 1e-9) / paso) * paso;
  return Math.max(escala.min, Math.round(arriba * 10) / 10);
}

// La escala de la cuenta: 1,0 a 7,0 con 4,0 para aprobar, o la USM (0 a 100,
// aprueba con 55). Las notas se anotan en la escala de la cuenta (un ramo de
// otra U solo usa sus reglas si comparte escala, gh_mismaEscalaNotas), así que
// metas, supuestos y validaciones se miden con esta.
function escalaDe(tenant) {
  const reglas = typeof motorCompartido.gh_reglasNota === 'function' ? motorCompartido.gh_reglasNota(tenant) : null;
  const e = reglas?.grade_scale || { min: 1, max: 7 };
  return { min: e.min, max: e.max, aprueba: reglas?.passing_grade ?? 4, paso: e.max > 10 ? 1 : 0.1 };
}
const escalaComun = escala => escala.min === 1 && escala.max === 7;
const notaEnTexto = (v, escala) => (escala.paso >= 1 ? String(Math.round(v)) : v.toFixed(1).replace('.', ','));
const rangoEscala = escala => `${notaEnTexto(escala.min, escala)} a ${notaEnTexto(escala.max, escala)}`;
const enEscala = (v, escala) => Number.isFinite(v) && v >= escala.min && v <= escala.max;

function alcanzaMetaOficial(calculo, ramo, promedio, meta, aprueba = 4) {
  const registrada = calculo.notaRegistradaRamo(ramo);
  const final = calculo.notaFinalOficial(promedio, ramo);
  const objetivo = calculo.notaFinalOficial(meta);
  return final !== null && final >= objetivo
    && !(registrada === null && objetivo >= aprueba && calculo.gatesActivas(ramo).length);
}

// ¿Cuánto necesito en ESTA evaluación, con todo lo demás fijo? `notaNecesaria`
// reparte la misma nota en todo lo pendiente, y con examen y laboratorio
// pendientes esa respuesta no sirve para preparar el examen. No hay fórmula
// nueva: se fija lo demás con los supuestos del agente (o `resto`) en una copia
// del ramo —y del ramo vinculado, si lo hay— y se le pregunta al mismo
// `notaNecesaria`, que ya respeta compuertas, descartes, eximición, el vínculo
// con su mínimo y el redondeo oficial. Lo único pendiente que queda es la
// evaluación pedida, así que su respuesta es la nota de esa evaluación.
function necesitaEnEvaluacion(ramosGuardados, ramoGuardado, args, meta, tenant) {
  const escala = escalaDe(tenant);
  // Lo que falta para que las ponderaciones sumen 100 % es un pendiente más:
  // también se supone o se pide, nunca se reparte en silencio.
  const { conPesoSinDeclarar } = calculoPara(ramosGuardados, tenant);
  const ramos = ramosGuardados.map(r => conPesoSinDeclarar(r));
  const ramo = ramos[ramosGuardados.indexOf(ramoGuardado)];
  const calculoBase = calculoPara(ramos, tenant);
  const vinculado = calculoBase.ramoVinculado ? calculoBase.ramoVinculado(ramo, ramos) : null;
  const partes = [ramo, ...(vinculado ? [vinculado] : [])];
  const enRamo = (r, nombre) => (r.categorias || []).filter(c => norm(c.nombre) === norm(nombre));
  // La evaluación se busca primero en el ramo pedido y después en el vinculado
  // (el laboratorio de Dinámica vive en otro ramo y entra a su nota).
  const ubicar = (nombre, ramoPedido) => {
    const donde = ramoPedido == null ? partes : partes.filter(r => norm(r.nombre) === norm(ramoPedido) || norm(siglaDeRamo(r)) === norm(ramoPedido));
    for (const r of donde) {
      const cats = enRamo(r, nombre);
      if (cats.length > 1) return { error: `Hay más de una evaluación llamada "${nombre}" en ${r.nombre}. Corrige las ponderaciones en la app antes de calcular.` };
      if (cats.length) return { r, cat: cats[0] };
    }
    const declaradas = partes.flatMap(r => (r.categorias || []).map(c => (partes.length > 1 ? `${c.nombre} (${r.nombre})` : c.nombre)));
    return { error: `No encontré "${nombre}" en ${ramo.nombre}. Las evaluaciones que tiene son: ${declaradas.join(', ')}.` };
  };
  const slotsDe = c => (Number.isInteger(c.slots) && c.slots > 1 ? c.slots : 1);
  const casillaValida = (c, casilla) => casilla == null || (Number.isInteger(casilla) && casilla >= 1 && casilla <= slotsDe(c));

  const objetivo = ubicar(String(args.evaluacion || '').trim());
  if (objetivo.error) return { error: objetivo.error };
  const { r: ramoObjetivo, cat: objetivoCat } = objetivo;
  const casillaObjetivo = args.casilla == null ? null : args.casilla;
  if (!casillaValida(objetivoCat, casillaObjetivo)) return { error: `${objetivoCat.nombre} tiene ${slotsDe(objetivoCat)} casilla${slotsDe(objetivoCat) > 1 ? 's' : ''}; la casilla va de 1 a ${slotsDe(objetivoCat)}.` };
  const pendientesObjetivo = pendientesDeCategoria(objetivoCat).filter(c => casillaObjetivo == null || slotsDe(objetivoCat) === 1 || c === casillaObjetivo);
  if (!pendientesObjetivo.length) return { error: `${objetivoCat.nombre}${casillaObjetivo != null && slotsDe(objetivoCat) > 1 ? ' casilla ' + casillaObjetivo : ''} ya tiene nota: no queda nada que calcular ahí. Para probar otra nota usa simular.` };
  const esObjetivo = (r, c, casilla) => r === ramoObjetivo && c === objetivoCat && (casillaObjetivo == null || slotsDe(c) === 1 || casilla === casillaObjetivo);

  let resto = null;
  if (args.resto != null) {
    resto = Number(args.resto);
    if (!enEscala(resto, escala)) return { error: `«resto» tiene que ser una nota entre ${rangoEscala(escala).replace(' a ', ' y ')}.` };
  }
  const supuestos = args.supuestos == null ? [] : args.supuestos;
  if (!Array.isArray(supuestos) || supuestos.length > 60) return { error: 'Los supuestos tienen que venir en una lista de hasta 60.' };
  // Cada supuesto cae sobre una casilla pendiente. Uno sin casilla en una
  // evaluación de varias vale para todas sus casillas pendientes.
  const fijadas = new Map();
  const clave = (r, c, casilla) => `${r.id}|${c.id}|${casilla == null ? '' : casilla}`;
  for (const s of supuestos) {
    const nombre = String(s && s.evaluacion || '').trim(), valor = Number(s && s.valor), casilla = s && s.casilla;
    if (!nombre) return { error: 'Cada supuesto necesita el nombre de su evaluación.' };
    if (!enEscala(valor, escala)) return { error: `El supuesto de "${nombre}" está fuera de la escala ${rangoEscala(escala)}.` };
    const lugar = ubicar(nombre, s.ramo);
    if (lugar.error) return { error: lugar.error };
    if (!casillaValida(lugar.cat, casilla)) return { error: `La casilla de "${nombre}" va de 1 a ${slotsDe(lugar.cat)}.` };
    const pedidas = pendientesDeCategoria(lugar.cat).filter(c => casilla == null || slotsDe(lugar.cat) === 1 || c === casilla);
    const libres = pedidas.filter(c => !esObjetivo(lugar.r, lugar.cat, c));
    if (!libres.length) {
      return { error: pedidas.length
        ? `"${nombre}" es la evaluación que estás calculando: no puede ser también un supuesto.`
        : `"${nombre}"${casilla != null && slotsDe(lugar.cat) > 1 ? ' casilla ' + casilla : ''} ya tiene nota; los supuestos son solo para lo pendiente.` };
    }
    for (const c of libres) {
      if (fijadas.has(clave(lugar.r, lugar.cat, c))) return { error: `Hay dos supuestos para "${nombre}"${c != null ? ' casilla ' + c : ''}.` };
      fijadas.set(clave(lugar.r, lugar.cat, c), { r: lugar.r, cat: lugar.cat, casilla: c, valor, origen: 'supuesto' });
    }
  }
  // Todo lo pendiente fuera de la evaluación pedida queda fijo: con un
  // supuesto, con `resto`, o se pide en vez de suponerlo en silencio.
  const faltan = [];
  for (const r of partes) for (const c of r.categorias || []) for (const casilla of pendientesDeCategoria(c)) {
    if (!(Number(c.peso) > 0) || esObjetivo(r, c, casilla) || fijadas.has(clave(r, c, casilla))) continue;
    if (resto !== null) fijadas.set(clave(r, c, casilla), { r, cat: c, casilla, valor: resto, origen: 'resto' });
    else faltan.push(`${c.nombre}${c.sinDeclarar ? ` (${Math.round(c.peso * 100) / 100}% que falta para sumar 100)` : ''}${casilla != null ? ' ' + casilla : ''}${r !== ramo ? ' (' + r.nombre + ')' : ''}`);
  }
  if (faltan.length) {
    return { error: `Para calcular ${objetivoCat.nombre} con el resto fijo falta suponer: ${faltan.join(', ')}. Pásalos en «supuestos» o usa «resto» para darles a todos la misma nota.` };
  }

  const fijas = [...fijadas.values()];
  const clones = new Map(partes.map(r => [r, ramoSimulado(r, fijas.filter(f => f.r === r).map(f => ({ evaluacion: f.cat.nombre, valor: f.valor, casilla: f.casilla })))]));
  const calculo = calculoPara(ramos.map(x => clones.get(x) || x), tenant);
  const necesaria = calculo.notaNecesaria(clones.get(ramo), meta);
  let estado = 'alcanzable';
  if (necesaria === null) estado = 'no_calculable';
  else if (necesaria > escala.max) estado = 'fuera_de_escala';
  else if (necesaria <= escala.min + 1e-9) estado = 'con_cualquier_nota';
  // La comprobación con la nota puesta: la misma copia con la evaluación
  // pedida en esa nota, para que el agente vea la final y las compuertas.
  let comprobacion = null;
  if (estado === 'alcanzable' || estado === 'con_cualquier_nota') {
    const valor = Math.max(escala.min, Math.min(escala.max, necesaria));
    const conObjetivo = new Map([...clones].map(([orig, c]) => [orig, orig === ramoObjetivo
      ? ramoSimulado(c, pendientesObjetivo.map(casilla => ({ evaluacion: objetivoCat.nombre, valor, casilla })))
      : c]));
    const calc2 = calculoPara(ramos.map(x => conObjetivo.get(x) || x), tenant);
    const final = calc2.ramoAvg(conObjetivo.get(ramo));
    comprobacion = {
      finalConEsaNota: final,
      alcanzaLaMeta: alcanzaMetaOficial(calc2, conObjetivo.get(ramo), final, meta, escala.aprueba),
      compuertasIncumplidas: calc2.gatesActivas(conObjetivo.get(ramo)).map(g => ({ nombre: g.nombre, actual: g.actual, minimo: g.min, tope: g.cap })),
    };
  }
  return {
    ramo: ramo.nombre, meta,
    evaluacion: objetivoCat.nombre,
    ...(ramoObjetivo !== ramo ? { enRamoVinculado: ramoObjetivo.nombre } : {}),
    ...(slotsDe(objetivoCat) > 1 ? { casillas: pendientesObjetivo } : {}),
    notaNecesaria: necesaria,
    notaNecesariaRedondeada: necesariaRedondeada(necesaria, tenant),
    estado,
    ...(estado === 'no_calculable' ? { motivo: [ramo, vinculado].some(r => r && calculoBase.notasPorUbicar(r).length) ? AVISO_SIN_PORCENTAJE : 'El motor no puede proyectar esta evaluación (por ejemplo, una ausencia justificada sin resolver o una eximición ya cerrada).' } : {}),
    ...(comprobacion || {}),
    supuestos: fijas.map(f => ({ evaluacion: f.cat.nombre, ...(f.casilla != null ? { casilla: f.casilla } : {}), ...(f.r !== ramo ? { ramo: f.r.nombre } : {}), valor: f.valor, origen: f.origen })),
    ...((calculoBase.reglasCalculoVigentes?.(ramo) || []).some(g => g.type === 'conditional_weights')
      ? { advertencia: 'Este ramo cambia de fórmula según las notas: con otros supuestos la respuesta puede cambiar más de lo esperado.' } : {}),
    ...sinPorcentaje(ramo, calculoBase),
    nota: 'Cálculo con el resto fijo en los supuestos. No se guardó nada.',
  };
}

// Notas que la persona anotó sin saber cuánto valen (`notasSueltas`). No entran
// al promedio, y mientras falte ubicar una el motor no da nota necesaria. Va
// con su aviso para que el agente no la calcule por su cuenta.
function sinPorcentaje(ramo, calculo) {
  const notas = (Array.isArray(ramo.notasSueltas) ? ramo.notasSueltas : []).filter(n => n && Number.isFinite(n.valor));
  if (!notas.length) return {};
  const porUbicar = calculo.notasPorUbicar(ramo).length;
  return {
    notasSinPorcentaje: notas.map(n => ({ nombre: n.nombre, valor: n.valor, ...(n.noCuenta === true ? { noCuenta: true } : {}) })),
    ...(porUbicar ? { avisoSinPorcentaje: AVISO_SIN_PORCENTAJE } : {}),
  };
}
const AVISO_SIN_PORCENTAJE = 'Estas notas no están en el promedio porque falta saber cuánto valen. No digas cuánto necesita para aprobar ni la estimes: podría ser menos de lo real. Pídele que las ubique en la ficha del ramo, en la app.';

function queNecesitoParaAprobar(ramos, args, tenant) {
  const ramo = buscarRamo(ramos, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(ramos, args.ramo), ramos: ramos.map(r => r.nombre) };
  const escala = escalaDe(tenant);
  const meta = args.meta == null ? escala.aprueba : Number(args.meta);
  if (!enEscala(meta, escala)) return { error: `La meta debe ser una nota entre ${rangoEscala(escala).replace(' a ', ' y ')}.` };
  if (args.evaluacion != null) return necesitaEnEvaluacion(ramos, ramo, args, meta, tenant);

  const calculo = calculoPara(ramos, tenant);
  const promedioNecesario = calculo.notaNecesaria(ramo, meta);
  const promedioActual = calculo.ramoAvg(ramo);
  const compuertasIncumplidas = calculo.gatesActivas(ramo).map(g => ({
    nombre: g.nombre,
    actual: g.actual,
    minimo: g.min,
    tope: g.cap,
  }));

  const base = calculo.calculoRamoConCompuertas?.(ramo);
  const motivosPendientes = [];
  if(base?.ausencias?.bloqueadas?.length)motivosPendientes.push('Las pruebas justificadas superan el máximo del examen; falta resolver el derecho a examen o la recuperativa con el curso.');
  if(base?.res.formulas?.some(f=>f.ambigua))motivosPendientes.push('El programa se contradice en el límite exacto 3,8: confirma con el profesor cómo ponderar las tareas.');
  let estado = 'alcanzable';
  if (promedioNecesario === null) estado = promedioActual === null ? 'sin_notas' : (alcanzaMetaOficial(calculo, ramo, promedioActual, meta, escala.aprueba) ? 'meta_alcanzada' : 'sin_evaluaciones_pendientes');
  else if (promedioNecesario > escala.max) estado = 'fuera_de_escala';
  else if (promedioNecesario < escala.min) estado = 'con_cualquier_nota';

  if(motivosPendientes.length)estado='requiere_confirmacion_curso';
  const vinculado = calculo.ramoVinculado(ramo, ramos);
  const porUbicar = [ramo, vinculado].some(r => r && calculo.notasPorUbicar(r).length);
  if (porUbicar) estado = 'faltan_notas_por_ubicar';
  return {
    ramo: ramo.nombre,
    meta,
    ...(motivosPendientes.length?{motivosPendientes}:{}),
    ...((calculo.reglasCalculoVigentes?.(ramo)||[]).some(g=>g.type==='conditional_weights')?{supuesto:'La misma nota en cada evaluación pendiente. Cambiar una nota puede activar otra fórmula; el resultado no es un mínimo monotónico.'}:{}),
    promedioActual,
    promedioNecesario,
    promedioNecesarioRedondeado: necesariaRedondeada(promedioNecesario, tenant),
    ...(calculo.pesoSinDeclarar(ramo) > 0 ? {
      porcentajeSinAgregar: Math.round(calculo.pesoSinDeclarar(ramo) * 100) / 100,
      aviso: 'Las ponderaciones de este ramo no suman 100%. Lo que falta se cuenta como una evaluación pendiente con la misma nota.',
    } : {}),
    ...(calculo.estadoEximicion(ramo)?.regla.notaExamen==='maxima'?{eximicion:{
      activa:calculo.estadoEximicion(ramo).activa,presentacion:calculo.estadoEximicion(ramo).promedio,
      notaExamen:calculo.estadoEximicion(ramo).notaExamen,
      necesariaEnPrevias:calculo.notaNecesariaEximicion(ramo),requiereAsistencia:true,
    }}:{}),
    ...(escalaComun(escala) ? {} : { escala: { min: escala.min, max: escala.max, aprueba: escala.aprueba } }),
    factibleEnEscala: porUbicar ? null : promedioNecesario === null ? alcanzaMetaOficial(calculo, ramo, promedioActual, meta, escala.aprueba) : promedioNecesario <= escala.max,
    estado,
    // No se esconden detrás del promedio: una compuerta puede impedir aprobar
    // aunque la exigencia ponderada sí quepa dentro de la escala.
    compuertasIncumplidas,
    ...sinPorcentaje(ramo, calculo),
    ...(porUbicar ? { avisoSinPorcentaje: AVISO_SIN_PORCENTAJE } : {}),
  };
}

// La propuesta solo puede caer sobre un ramo que ya está en el semestre. Así
// nunca crea un ramo a espaldas de la persona ni queda una pauta huérfana que
// la app no pueda revisar y aplicar con sus notas a la vista.
function ramoParaPropuesta(estado, consulta) {
  const ramos = Array.isArray(estado.ramos) ? estado.ramos : [];
  return buscarRamo(ramos, consulta);
}

function errorPropuesta(valor) {
  if (!valor || typeof valor !== 'object') return 'No se pudo guardar la propuesta.';
  const mensaje = String(valor.message || valor.details || '');
  // La RPC devuelve errores pensados para que el agente los corrija. No se
  // reenvía el resto de la respuesta de PostgREST: puede incluir detalles de
  // infraestructura que no ayudan a arreglar una pauta.
  return mensaje.startsWith('Propuesta inválida:') || mensaje.startsWith('No se encontró') || mensaje.startsWith('La conexión')
    ? mensaje
    : 'No se pudo guardar la propuesta.';
}

function casillasDeCategoria(c) {
  return Number.isInteger(c.slots) && c.slots > 1 ? c.slots : 1;
}

function errorCasilla(c, casilla) {
  const cantidad = casillasDeCategoria(c);
  if (casilla == null || casilla <= cantidad) return null;
  return cantidad === 1
    ? `«${c.nombre}» tiene una sola casilla. Usa 1 u omite «casilla».`
    : `«${c.nombre}» tiene ${cantidad} casillas. Usa un número entre 1 y ${cantidad} según ver_ramo.`;
}

function validarEvaluacionesDePropuesta(ramo, filas) {
  const categorias = ramo.categorias || [];
  const destinos = filas.map(fila => ({ fila, categoria: categorias.find(c => norm(c.nombre) === norm(fila.evaluacion)) }));
  const sinCalce = destinos.filter(d => !d.categoria).map(d => String(d.fila.evaluacion).trim());
  if (sinCalce.length) {
    return `No encontré estas evaluaciones en ${ramo.nombre}: ${sinCalce.join(', ')}. Las que tiene son: ${categorias.map(c => c.nombre).join(', ')}.`;
  }
  for (const { fila, categoria } of destinos) {
    const error = errorCasilla(categoria, fila.casilla);
    if (error) return error;
  }
  return null;
}

const RAMO_NO_ENCONTRADO = 'No encontré ese ramo en el semestre. Revisa listar_ramos por la sigla. Si falta, usa proponer_ramos con la fuente y espera a que la persona lo acepte.';

async function guardarPropuestaFechas(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const invalida = validarPropuestaFechas(args) || validarEvaluacionesDePropuesta(ramo, args.fechas);
  if (invalida) return { error: invalida };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  try {
    const r = await rpc('proponer_fechas_agente', {
      p_token: token,
      p_ramo: String(ramo.nombre || '').trim(),
      p_ramo_key: clave,
      p_fechas: args.fechas,
      p_fuente: String(args.fuente || '').trim(),
    });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return {
      id: data, ramo: ramo.nombre, fechas: args.fechas.length,
      mensaje: 'Fechas propuestas. NO están guardadas: la persona las acepta, edita o rechaza en la ficha del ramo.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

async function guardarPropuestaNotas(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const invalida = validarPropuestaNotas(args, escalaDe(estado.tenant)) || validarEvaluacionesDePropuesta(ramo, args.notas);
  if (invalida) return { error: invalida };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  try {
    const r = await rpc('proponer_notas_agente', {
      p_token: token,
      p_ramo: String(ramo.nombre || '').trim(),
      p_ramo_key: clave,
      p_notas: args.notas,
      p_fuente: String(args.fuente || '').trim(),
    });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return {
      id: data, ramo: ramo.nombre, notas: args.notas.length,
      mensaje: 'Notas propuestas. NO están guardadas: la persona las acepta, edita o rechaza en la ficha del ramo.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

async function guardarPropuestaPauta(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const evaluaciones = args.evaluaciones;
  const invalida = validarPropuestaPauta(args, escalaDe(estado.tenant));
  if (invalida) return { error: invalida };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  // Con reglas es un programa completo y va por su propia RPC (tipo
  // 'programa'): una app anterior que solo entiende pesos no la ve, en vez de
  // aplicarla sin sus reglas.
  const programa = tieneReglasPrograma(args);
  try {
    const r = programa
      ? await rpc('proponer_programa_agente', {
        p_token: token,
        p_ramo: String(ramo.nombre || '').trim(),
        p_ramo_key: clave,
        p_programa: { evaluaciones, reglas: args.reglas || {} },
        p_fuente: String(args.fuente || '').trim(),
      })
      : await rpc('proponer_pauta_agente', {
        p_token: token,
        p_ramo: String(ramo.nombre || '').trim(),
        p_ramo_key: clave,
        p_evaluaciones: evaluaciones,
        p_fuente: String(args.fuente || '').trim(),
      });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return programa
      ? { id: data, ramo: ramo.nombre, tipo: 'programa', mensaje: 'Programa propuesto con sus reglas. NO está aplicado: la persona lo revisa en GradeHub y, si lo aplica, sus reglas reemplazan las que el ramo tenía. Las notas se conservan por nombre.' }
      : { id: data, ramo: ramo.nombre, mensaje: 'Propuesta guardada. La persona la revisará en GradeHub antes de aplicarla.' };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// Décimas ganadas y faltas: van contra las reglas que el ramo YA tiene (las
// del catálogo o las de un programa aplicado). Se resuelve acá el id de cada
// regla, para que la app no tenga que adivinar a cuál se refería el agente.
async function guardarPropuestaAjustes(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const invalida = validarPropuestaAjustes(args);
  if (invalida) return { error: invalida };
  const reglas = (Array.isArray(ramo.bonus) ? ramo.bonus : []).filter(b => b && typeof b.id === 'string');
  const decimas = [];
  for (const d of args.decimas || []) {
    const q = norm(d.regla);
    const regla = reglas.find(b => norm(b.id) === q) || reglas.find(b => norm(b.pregunta) === q);
    if (!regla) {
      return { error: reglas.length
        ? `${ramo.nombre} no tiene la regla «${String(d.regla).trim()}». Sus reglas de décimas son: ${reglas.map(b => `${b.id} («${b.pregunta}»)`).join(', ')}.`
        : `${ramo.nombre} no tiene reglas de décimas. Si el programa las tiene, propónlas primero con proponer_pauta (reglas.decimas).` };
    }
    if (regla.entrada === 'confirmacion') return { error: `«${regla.pregunta}» se marca como sí o no en la app; no lleva cantidad.` };
    if (regla.entrada === 'decimas' && Number.isInteger(regla.max) && d.cantidad > regla.max) {
      return { error: `«${regla.pregunta}» cuenta hasta ${regla.max} décimas. Propón la cantidad que cuenta (${regla.max}) o revisa el dato.` };
    }
    decimas.push({ id: regla.id, pregunta: regla.pregunta || regla.id, entrada: regla.entrada, cantidad: d.cantidad });
  }
  const ajustes = { ...(decimas.length ? { decimas } : {}), ...(Number.isInteger(args.faltas) ? { faltas: args.faltas } : {}) };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  try {
    const r = await rpc('proponer_ajustes_agente', {
      p_token: token,
      p_ramo: String(ramo.nombre || '').trim(),
      p_ramo_key: clave,
      p_ajustes: ajustes,
      p_fuente: String(args.fuente || '').trim(),
    });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return { id: data, ramo: ramo.nombre, ...ajustes, mensaje: 'Ajustes propuestos. NO están guardados: la persona los acepta o rechaza en la ficha del ramo.' };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// Los ramos del horario. Es la única propuesta que no cae sobre un ramo que ya
// existe —justamente propone los que faltan—, así que lo que se comprueba acá
// es lo contrario: que no venga proponiendo lo que la persona ya tiene.
async function guardarPropuestaRamos(token, estado, args) {
  const invalida = validarPropuestaRamos(args);
  if (invalida) return { error: invalida };
  const actuales = Array.isArray(estado.ramos) ? estado.ramos : [];
  // Como ramoPropuestoYaEsta en app.js: si los dos tienen sigla, manda la sigla.
  // Por nombre se confunden los homónimos (TEB110 y TTF012 se llaman igual).
  const yaTiene = r => actuales.some(x => {
    const propia = siglaDeRamo(x), pedida = r.sigla == null ? '' : String(r.sigla).trim().toUpperCase();
    return propia && pedida ? propia === pedida : norm(x.nombre) === norm(r.nombre);
  });
  const repetidos = args.ramos.filter(yaTiene).map(r => String(r.nombre).trim());
  const nuevos = args.ramos.filter(r => !yaTiene(r)).map(r => {
    const fila = { nombre: String(r.nombre).trim() };
    const sigla = r.sigla == null ? '' : String(r.sigla).trim();
    if (sigla) fila.sigla = sigla.toUpperCase();
    if (Number.isInteger(r.seccion)) fila.seccion = r.seccion;
    return fila;
  });
  if (!nuevos.length) {
    return { error: `Ya tiene todos esos ramos en su semestre: ${repetidos.join(', ')}. No hay nada que proponer.` };
  }
  try {
    const r = await rpc('proponer_ramos_agente', {
      p_token: token,
      p_ramos: nuevos,
      p_fuente: String(args.fuente || '').trim(),
    });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return {
      id: data,
      ramos: nuevos.length,
      // Se dicen los que se dejaron fuera: el agente le puede avisar en vez de
      // que la persona note después que faltaba uno.
      yaLosTenia: repetidos,
      mensaje: 'Ramos propuestos. NO están agregados: la persona los revisa y acepta en GradeHub, y ahí se les cargan las ponderaciones del programa si existen.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// La bandeja de propuestas vista desde el agente: qué dejó pendiente y cómo
// sacar una que leyó mal. Antes una propuesta equivocada quedaba viva hasta que
// la persona la rechazara, y el agente que se dio cuenta no podía ni verla.
// Retirar solo alcanza propuestas PENDIENTES de la dueña del token (lo decide
// la RPC, no este archivo): lo aceptado o rechazado ya es decisión de ella.
const ID_PROPUESTA = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function listarPropuestas(token) {
  try {
    const r = await rpc('listar_propuestas_agente', { p_token: token });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const filas = await r.json();
    const pendientes = (Array.isArray(filas) ? filas : []).map(f => ({
      id: f.id, tipo: f.tipo, ramo: f.tipo === 'ramos' || f.tipo === 'semestres' ? null : f.ramo, creada: f.creada, fuente: f.fuente, contenido: f.contenido,
    }));
    return {
      pendientes,
      total: pendientes.length,
      nota: 'Siguen esperando a la persona en la app. retirar_propuesta saca una por su id. Una propuesta nueva de notas, fechas, horario, datos del ramo o ajustes para el mismo ramo, un cambio de la misma clase el mismo día, o de ramos o semestres anteriores, reemplaza sola a la pendiente anterior; una de ponderaciones no (tampoco una de programa): retira la vieja antes de proponer otra.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para leer las propuestas.' };
  }
}

async function retirarPropuesta(token, args) {
  const id = String(args && args.id || '').trim();
  if (!ID_PROPUESTA.test(id)) return { error: 'Propuesta inválida: el id es el que devolvió la propuesta o listar_propuestas.' };
  try {
    const r = await rpc('retirar_propuesta_agente', { p_token: token, p_id: id });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    return { id, retirada: true, mensaje: 'Propuesta retirada: ya no le aparece a la persona. No se tocó nada de su semestre.' };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para retirar la propuesta.' };
  }
}

// Da forma a las herramientas que responden directamente desde el estado
// autorizado. `proponer_pauta` se despacha aparte porque usa su propia RPC;
// cualquier herramienta todavía pendiente devuelve `undefined` y el endpoint
// lo dice con todas sus letras.
// La sigla NO está guardada en el ramo: la app la deriva de sus tablas de
// catálogo, que no viven acá. Lo único disponible del lado del servidor es la
// clave de origen, y solo sirve cuando tiene forma de código oficial —los ramos
// UC antiguos guardaron ahí el nombre normalizado—. Se devuelve null cuando no
// se puede saber, que es distinto de inventarla: mismo criterio que usa
// `siglaDeRamo` en app.js para ese caso.
// Horario de un ramo (#1444). Queda pendiente; la app lo revisa y lo guarda.
async function guardarPropuestaHorario(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const v = validarPropuestaHorario(args);
  if (v.error) return { error: v.error };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  const yaTiene = Array.isArray(ramo.horario) && ramo.horario.length > 0;
  try {
    const r = await rpc('proponer_horario_agente', {
      p_token: token, p_ramo: String(ramo.nombre || '').trim(), p_ramo_key: clave,
      p_bloques: v.bloques, p_fuente: String(args.fuente || '').trim(),
    });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return {
      id: data, ramo: ramo.nombre, bloques: v.bloques.length,
      mensaje: 'Horario propuesto. NO está guardado: la persona lo revisa en la app y puede corregirlo antes de aceptarlo.'
        + (yaTiene ? ' Ese ramo ya tiene horario: al aceptarlo se reemplaza.' : ''),
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// Sección, créditos o nota final de un ramo. Se dice el valor de hoy junto al
// propuesto para que el agente no proponga lo que ya está.
async function guardarPropuestaDatosRamo(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const invalida = validarPropuestaDatosRamo(args, escalaDe(estado.tenant));
  if (invalida) return { error: invalida };
  const actual = { seccion: ramo.seccion ?? null, creditos: ramo.creditos ?? null, notaFinal: ramo.notaOficial ?? null };
  const datos = {};
  for (const k of ['seccion', 'creditos', 'notaFinal']) {
    if (args[k] == null) continue;
    const v = k === 'notaFinal' ? Math.round(args[k] * 100) / 100 : args[k];
    if (actual[k] !== v) datos[k] = v;
  }
  if (!Object.keys(datos).length) return { error: `${ramo.nombre} ya tiene esos datos. No hay nada que proponer.` };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  try {
    const r = await rpc('proponer_datos_ramo_agente', {
      p_token: token, p_ramo: String(ramo.nombre || '').trim(), p_ramo_key: clave,
      p_datos: datos, p_fuente: String(args.fuente || '').trim(),
    });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return { id: data, ramo: ramo.nombre, propuesto: datos, actual, mensaje: 'Datos propuestos. NO están guardados: la persona los revisa y acepta en la app.' };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// Ausencia justificada o recorrección sobre UNA evaluación (#1444). Se exige
// lo mínimo para que la app pueda mostrarla: que la evaluación y la casilla
// existan y, según el caso, que tenga nota (recorrección) o no (ausencia). Lo
// que el programa permite lo decide la app con sus reglas al revisarla.
async function guardarPropuestaMarca(token, estado, args, tipo) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  if (!textoCorto(args.fuente, 500)) return { error: 'Propuesta inválida: di de dónde salió el dato.' };
  if (!textoCorto(args.evaluacion, 120)) return { error: 'Propuesta inválida: indica la evaluación como sale en ver_ramo.' };
  if (args.casilla != null && !(Number.isInteger(args.casilla) && args.casilla >= 1 && args.casilla <= 100)) return { error: 'Propuesta inválida: la casilla es un entero desde 1.' };
  if (tipo === 'recorreccion' && args.hasta != null && (typeof args.hasta !== 'string' || !fechaExiste(args.hasta))) return { error: 'Propuesta inválida: «hasta» va como AAAA-MM-DD.' };
  const sinCalce = validarEvaluacionesDePropuesta(ramo, [{ evaluacion: args.evaluacion, casilla: args.casilla ?? null }]);
  if (sinCalce) return { error: sinCalce };
  const cat = (ramo.categorias || []).find(c => norm(c.nombre) === norm(args.evaluacion));
  const varias = casillasDeCategoria(cat) > 1;
  if (varias && args.casilla == null && tipo === 'recorreccion') return { error: `«${cat.nombre}» tiene ${casillasDeCategoria(cat)} casillas: indica cuál con «casilla».` };
  const notas = (cat.notas || []).filter(n => n && Number.isFinite(n.valor));
  const slot = args.casilla != null ? args.casilla - 1 : null;
  const tieneNota = slot === null ? notas.length > 0 : notas.some(n => (Number.isInteger(n.slot) ? n.slot : 0) === slot);
  if (tipo === 'recorreccion' && !tieneNota) return { error: `${cat.nombre}${slot !== null ? ` (casilla ${args.casilla})` : ''} no tiene nota en GradeHub. Si la publicaron, propónla primero con proponer_notas.` };
  if (tipo === 'ausencia' && tieneNota) return { error: `${cat.nombre}${slot !== null ? ` (casilla ${args.casilla})` : ''} ya tiene nota: una ausencia justificada no aplica.` };
  const marca = { evaluacion: cat.nombre, ...(args.casilla != null ? { casilla: args.casilla } : {}), ...(tipo === 'recorreccion' && args.hasta ? { hasta: args.hasta } : {}) };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  try {
    const r = await rpc('proponer_marca_agente', { p_token: token, p_tipo: tipo, p_ramo: String(ramo.nombre || '').trim(), p_ramo_key: clave, p_marca: marca, p_fuente: String(args.fuente).trim() });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    const data = await r.json();
    return {
      id: data, ramo: ramo.nombre, ...marca,
      mensaje: tipo === 'ausencia'
        ? 'Ausencia propuesta. NO está declarada: en la app la persona ve a dónde va ese porcentaje según el programa y decide.'
        : 'Recorrección propuesta. NO está marcada ni cambia la nota: la persona la acepta en la app.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// Un cambio de UNA clase un día (#1444). Se busca la clase en el horario del
// ramo para no proponer algo que la app no podría aplicar.
async function guardarPropuestaCambioClase(token, estado, args) {
  const ramo = ramoParaPropuesta(estado, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO) };
  const v = validarCambioClase(args);
  if (v.error) return { error: v.error };
  const { fecha, inicio } = v.marca;
  const dia = diaDeFecha(fecha);
  const bloques = bloquesDeRamo(ramo);
  const delDia = ocurrenciasDeFecha(bloques, fecha);
  if (!delDia.length) return { error: `${ramo.nombre} no tiene clases los ${NOMBRE_DIA[dia]} según el horario vigente para el ${fecha}. Revisa ver_horario.` };
  const horas = delDia.map(c => c.inicio).join(', ');
  // Primero la hora vigente (la que muestra ver_horario); si ninguna calza, la
  // habitual, pero solo entre las clases propias de ese día: una clase movida
  // hacia ese día no compite por su hora de siempre.
  let calzan = inicio ? delDia.filter(c => c.inicio === inicio) : delDia;
  if (inicio && !calzan.length) calzan = delDia.filter(c => c.original === fecha && c.bloque.inicio === inicio);
  if (!calzan.length) return { error: `Ese ${NOMBRE_DIA[dia]} ${ramo.nombre} tiene clases a las ${horas}. Revisa en ver_horario cuál es la hora vigente.` };
  if (calzan.length > 1) return { error: inicio
    ? 'Hay dos clases que coinciden con la misma hora vigente o habitual. Identifica la clase en Horario.'
    : `Ese ${NOMBRE_DIA[dia]} ${ramo.nombre} tiene más de una clase (${horas}). Indica cuál con «inicio».` };
  const [clase] = calzan;
  if (clase.original !== fecha) return { error: 'Esa clase fue movida a otro día. Revisa o edita ese cambio directamente en Horario.' };
  // La app arma el cambio desde la hora y sala habituales y reemplaza el de ese
  // día: aceptar esta propuesta borraría en silencio lo que la persona ya cambió.
  const previo = clase.cambio && typeof clase.cambio === 'object' ? clase.cambio : null;
  if (previo && (HORA_OK.test(previo.inicio) || HORA_OK.test(previo.fin) || typeof previo.sala === 'string')) {
    return { error: `Esa clase ya tiene un cambio guardado para el ${fecha} (${previo.inicio || clase.bloque.inicio}${typeof previo.sala === 'string' && previo.sala.trim() ? `, sala ${previo.sala.trim()}` : ''}). Pídele a la persona que lo edite en Horario.` };
  }
  const habitual = clase.bloque.inicio;
  // La app aplica la propuesta por día de la semana y hora habitual.
  if (bloques.filter(b => b.dias.includes(dia) && b.inicio === habitual).length !== 1) {
    return { error: 'Hay más de un bloque con esa hora habitual. Identifica la clase en Horario.' };
  }
  const marca = { ...v.marca, inicio: habitual };
  const clave = String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre));
  try {
    const r = await rpc('proponer_cambio_clase_agente', { p_token: token, p_ramo: String(ramo.nombre || '').trim(), p_ramo_key: clave, p_cambio: marca, p_fuente: String(args.fuente).trim() });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    return { id: await r.json(), ramo: ramo.nombre, ...marca, mensaje: 'Cambio propuesto solo para ese día. NO está guardado: la persona lo acepta en la app.' };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// 2025-1 → 20251; «Verano 2025» o «TAV 2025» → 20250. Lo mismo que ordena la app.
function ordenEtiqueta(label) {
  const t = String(label || '').trim();
  let m = t.match(/^(\d{4})\s*-\s*([12])$/);
  if (m) return Number(m[1]) * 10 + Number(m[2]);
  m = t.match(/(20\d{2})/);
  return m ? Number(m[1]) * 10 : null;
}
// El primero que no se puede agregar, igual que semestreEnCursoAvance en la app:
// mandan los ramos actuales, hasta donde diga la fecha.
function ordenSemestreEnCurso(estado, hoy = hoyDe(estado && estado.tenant)) {
  const [a, m, d] = hoy.split('-').map(Number);
  const porFecha = m <= 2 ? a * 10 : m === 12 && d >= 15 ? (a + 1) * 10 : m < 7 || (m === 7 && d < 15) ? a * 10 + 1 : a * 10 + 2;
  if (!Array.isArray(estado && estado.ramos) || !estado.ramos.length) return porFecha;
  const p = /^(\d{4})-([12v])$/.exec(estado.periodoRamos || '');
  // Sin el período guardado (app antigua), el último semestre que empezó.
  const ramos = p ? Number(p[1]) * 10 + (p[2] === 'v' ? 0 : Number(p[2])) : m <= 2 ? (a - 1) * 10 + 2 : m <= 7 ? a * 10 + 1 : a * 10 + 2;
  return Math.min(ramos, porFecha);
}

// Semestres cerrados con notas finales (#1444). Lo que ya está en el historial
// o el semestre en curso se dice y no se manda: la app tampoco lo agregaría.
async function guardarPropuestaSemestres(token, estado, args) {
  const v = validarSemestresAnteriores(args, escalaDe(estado.tenant));
  if (v.error) return { error: v.error };
  const yaEstan = new Set((Array.isArray(estado.historial) ? estado.historial : []).map(h => h && ordenEtiqueta(h.label)).filter(Boolean));
  const enCurso = ordenSemestreEnCurso(estado);
  const nombre = s => s.periodo === 'v' ? `verano ${s.anio}` : `${s.anio}-${s.periodo}`;
  const orden = s => s.anio * 10 + (s.periodo === 'v' ? 0 : Number(s.periodo));
  const fuera = v.semestres.filter(s => yaEstan.has(orden(s)) || orden(s) >= enCurso);
  const semestres = v.semestres.filter(s => !fuera.includes(s));
  if (!semestres.length) return { error: `Ninguno se puede agregar: ${fuera.map(s => `${nombre(s)} (${orden(s) >= enCurso ? 'en curso o futuro' : 'ya está en el historial'})`).join(', ')}.` };
  try {
    const r = await rpc('proponer_semestres_agente', { p_token: token, p_semestres: semestres, p_fuente: String(args.fuente).trim() });
    if (!r.ok) return { error: errorPropuesta(await r.json().catch(() => null)) };
    return {
      id: await r.json(), semestres: semestres.map(nombre), ramos: semestres.reduce((n, s) => n + s.ramos.length, 0),
      ...(fuera.length ? { sinAgregar: fuera.map(nombre) } : {}),
      mensaje: 'Semestres propuestos. NO están guardados: la persona los revisa en la app y desmarca lo que no calce.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para guardar la propuesta.' };
  }
}

// Avisos para Inicio (#1444). La base decide el tope diario, los vivos y el
// vencimiento; acá se valida la forma y se resuelve el ramo contra el semestre,
// para que la app pueda ofrecer abrirlo sin adivinar.
function errorAviso(valor) {
  const mensaje = String((valor && (valor.message || valor.details)) || '');
  return /^(Aviso inválido:|Ya hay 5|Esta persona ya tiene|No encontré ese aviso|La conexión)/.test(mensaje)
    ? mensaje
    : 'No se pudo guardar el aviso.';
}

async function dejarAviso(token, estado, args) {
  const hoy = hoyDe(estado && estado.tenant);
  const invalido = validarAviso(args, hoy);
  if (invalido) return { error: invalido };
  let ramo = null;
  if (args.ramo != null) {
    ramo = ramoParaPropuesta(estado, args.ramo);
    if (!ramo) return { error: mensajeRamoNoEncontrado(estado.ramos, args.ramo, RAMO_NO_ENCONTRADO.replace('Si falta, usa proponer_ramos con la fuente y espera a que la persona lo acepte.', 'O deja el aviso sin ramo.')) };
  }
  try {
    const r = await rpc('dejar_aviso_agente', {
      p_token: token,
      p_texto: String(args.texto).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim(),
      p_ramo: ramo ? String(ramo.nombre || '').trim() : null,
      p_ramo_key: ramo ? String((ramo.origen && ramo.origen.ramoKey) || norm(ramo.nombre)) : null,
      p_vence: args.vence || null,
      p_fuente: typeof args.fuente === 'string' && args.fuente.trim() ? args.fuente.trim() : null,
    });
    if (!r.ok) return { error: errorAviso(await r.json().catch(() => null)) };
    const data = await r.json() || {};
    return {
      id: data.id,
      nuevo: data.nuevo !== false,
      ...(ramo ? { ramo: ramo.nombre } : {}),
      vence: args.vence || sumarDias(hoy, 2),
      ...(Number.isInteger(data.quedanHoy) ? { quedanHoy: data.quedanHoy } : {}),
      mensaje: data.nuevo === false
        ? 'Ese aviso ya estaba vivo en Inicio; no se repitió.'
        : 'Aviso dejado: la persona lo ve en Inicio de la app hasta que venza o lo descarte.',
    };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para dejar el aviso.' };
  }
}

async function listarAvisos(token) {
  try {
    const r = await rpc('listar_avisos_agente', { p_token: token });
    if (!r.ok) return { error: errorAviso(await r.json().catch(() => null)) };
    const data = await r.json() || {};
    const avisos = Array.isArray(data.avisos) ? data.avisos : [];
    const nuevosHoy = Number(data.nuevosHoy) || 0;
    return { avisos, total: avisos.length, nuevosHoy, quedanHoy: Math.max(0, 5 - nuevosHoy) };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para leer los avisos.' };
  }
}

async function retirarAviso(token, args) {
  const id = String(args && args.id || '').trim();
  if (!ID_PROPUESTA.test(id)) return { error: 'Aviso inválido: el id es el que devolvió dejar_aviso o listar_avisos.' };
  try {
    const r = await rpc('retirar_aviso_agente', { p_token: token, p_id: id });
    if (!r.ok) return { error: errorAviso(await r.json().catch(() => null)) };
    return { id, retirado: true, mensaje: 'Aviso retirado de Inicio.' };
  } catch {
    return { error: 'No se pudo conectar con GradeHub para retirar el aviso.' };
  }
}

const FORMA_SIGLA = /^[A-Z]{2,5}\d{3,4}[A-Z]?$/i;
function siglaDeRamo(r) {
  if (r && typeof r.sigla === 'string' && FORMA_SIGLA.test(r.sigla)) return r.sigla.toUpperCase();
  const clave = r && r.origen && r.origen.ramoKey;
  return typeof clave === 'string' && FORMA_SIGLA.test(clave) ? clave.toUpperCase() : null;
}

// Los umbrales son los de app.js: bajo 5,0 es riesgo, y sobre 7,0 de exigencia
// ya no alcanza (`notaNecesaria` ya limpia el ruido de punto flotante; con 7,05
// de holgura, necesitar 7,025 se leía alcanzable y con 7,0 no se aprobaba). Si
// acá dijeran otra cosa, la app y el agente contestarían distinto sobre el
// mismo ramo.
// La escala es la de la universidad: en la USM (0 a 100) el máximo es 100 y
// «sin riesgo» parte en 70, igual que `nivelNota` en la app.
function riesgoDeRamo(promedio, necesario, tenant) {
  if (promedio === null) return 'sin_notas';
  const reglas = typeof motorCompartido.gh_reglasNota === 'function' ? motorCompartido.gh_reglasNota(tenant) : null;
  const max = reglas?.grade_scale?.max ?? 7, aprueba = reglas?.passing_grade ?? 4;
  if (necesario !== null && necesario > max) return 'ya_no_alcanza';
  if (Math.round(promedio * 100) / 100 < aprueba + (max - aprueba) / 3) return 'en_riesgo';
  return 'bien';
}

// ─── ESTADO DEL SEMESTRE Y SIMULACIÓN ───────────────────────────────────────

// "Hoy" es el de Chile, no el del servidor. Cloudflare corre en UTC: desde las
// 20:00 o 21:00 de acá allá ya es mañana, y resumen_para_hoy anunciaba como de
// hoy las pruebas de mañana y daba por pasadas las de esta noche.
const esPeru = tenant => typeof motorCompartido.gh_reglasNota === 'function' && motorCompartido.gh_reglasNota(tenant)?.pais === 'pe';
const zonaDe = tenant => (esPeru(tenant) ? 'America/Lima' : 'America/Santiago');
// La fecha de hoy donde estudia la persona; sin universidad, la de Chile.
const hoyChile = (ahora = new Date(), tenant = null) => new Intl.DateTimeFormat('en-CA', { timeZone: zonaDe(tenant) }).format(ahora);
const hoyDe = tenant => hoyChile(undefined, tenant);
const PALABRAS_PERU = 'Estudia en Perú: dile «curso» (no «ramo»), «sílabo» (no «programa»), «ciclo» (no «semestre») y «matrícula» (no «toma de ramos»). Notas de 0 a 20, con punto decimal. Las horas son de Lima.';
const sumarDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// Una ventana absurda (`dias: 1e9`) reventaba el Date con un RangeError.
const ventanaDias = (dias, porDefecto) => Math.min(366, Number(dias) > 0 ? Math.ceil(Number(dias)) : porDefecto);

// Todas las fechas del semestre: la de cada evaluación y la propia de cada
// casilla. Una casilla con fecha es una evaluación suelta dentro del grupo —el
// Control 2 puede ser tres semanas después del Control 1— y la fecha de la
// categoría vale para el grupo entero. Antes solo evaluaciones_proximas miraba
// las casillas; estado_semestre y resumen_para_hoy no las veían, igual que le
// pasaba a "Próxima evaluación" en la app (#534).
function fechasDeRamos(ramos) {
  const out = [];
  ramos.forEach(r => (r.categorias || []).forEach(c => {
    (c.notas || []).forEach(n => {
      if (!n.fecha) return;
      const casilla = Number.isInteger(n.slot) && n.slot >= 0 && n.slot < casillasDeCategoria(c) ? n.slot + 1 : null;
      out.push({
        ramo: r.nombre, evaluacion: n.nombre || c.nombre, fecha: n.fecha,
        hora: n.hora || null, origenHora: origenDe(n.hora, n.horaOrigen), sala: salaDe(n), peso: c.peso, grupo: c.nombre,
        rendida: typeof n.valor === 'number',
        ...(casilla != null ? { casilla } : {}),
      });
    });
    if (!c.fecha) return;
    // La fecha del grupo vale para las casillas sin fecha propia, como en
    // porRegistrar. Sin `rendida`, una prueba que ya tenía nota seguía saliendo
    // como la próxima del ramo, y la app (agendaEvents) ya no la mostraba.
    const conFecha = new Set((c.notas || []).filter(n => n.fecha && Number.isInteger(n.slot)).map(n => n.slot + 1));
    const rendida = !pendientesDeCategoria(c).some(casilla => !conFecha.has(casilla));
    out.push({ ramo: r.nombre, evaluacion: c.nombre, fecha: c.fecha, hora: c.hora || null, origenHora: origenDe(c.hora, c.horaOrigen), sala: salaDe(c), peso: c.peso, rendida });
  }));
  // Mismo orden que la Agenda: dos pruebas el mismo día van por hora.
  return out.sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.hora || '').localeCompare(b.hora || ''));
}

// La regla del promedio general es la de `gpa()` en app.js y tiene que decir lo
// mismo que la app: se pondera por créditos SOLO si todos los ramos con nota
// los tienen, y un ramo que aporta su nota a otro (el laboratorio de Dinámica)
// no entra por su cuenta, porque ya está contado adentro del otro.
//
// Desde #1640 un ramo cerrado (todas sus notas, y también las del laboratorio
// que se combina con él) entra con su final a la décima, con la regla de la
// universidad del ramo: 5,6467 / 5,925 / 6,94 / 5,355 / 6,888 dan 6,14 → «6,1»,
// no 6,151 → «6,2». La nota del portal manda. Y los ramos que la universidad
// saca del promedio académico (UAI) tampoco cuentan acá.
function notaRamoParaPromedio(r, ramos, calculo, tenant) {
  const registrada = calculo.notaRegistradaRamo(r);
  if (registrada != null) return registrada;
  const valor = calculo.ramoAvg(r);
  if (valor === null) return null;
  const otro = calculo.ramoVinculado(r, ramos);
  const cerrado = !!r.cierre || (calculo.ramoCompletamenteEvaluado(r)
    && (!otro || calculo.notaRegistradaRamo(otro) != null || Number.isFinite(otro.avgOverride) || calculo.ramoCompletamenteEvaluado(otro)));
  // La final con la regla de la U del ramo, la misma que usa la app (motor).
  return cerrado ? calculo.notaFinalOficial(valor, r) : valor;
}

// La nota de un ramo archivado para saber si está aprobado: la oficial o la del
// motor. Archivado sin todas sus notas (cierreIncompleto), todavía no hay final.
function notaDeArchivado(r, ramos, tenant) {
  const calculo = calculoPara(ramos, tenant);
  const oficial = r && r.notaOficial;
  if (!Number.isFinite(oficial) && r && r.cierreIncompleto && !calculo.ramoCompletamenteEvaluado(r)) return null;
  return calculo.ramoAvg(r, undefined, ramos);
}

function promedioGeneral(ramos, calculo, tenant) {
  const aportados = new Set(ramos.filter(r => r && r.aporta && r.aporta.ramo).map(r => norm(r.aporta.ramo)));
  const excluido = r => {
    const reglas = typeof motorCompartido.gh_reglasNota === 'function' ? motorCompartido.gh_reglasNota((r.origen && r.origen.tenant) || (r.cierre && r.cierre.tenant) || tenant) : null;
    return !!(reglas && reglas.promedioAcademico && (reglas.promedioAcademico.exclusiones || []).includes(r.exclusionPromedio));
  };
  const cuentan = ramos.filter(r => !aportados.has(norm(r.nombre)) && !excluido(r));
  const conNota = cuentan.map(r => ({ r, avg: notaRamoParaPromedio(r, ramos, calculo, tenant) })).filter(x => x.avg !== null);
  if (!conNota.length) return { valor: null, modo: 'sin_notas', ramosConNota: 0 };
  const tieneCreditos = r => typeof r.creditos === 'number' && r.creditos >= 0;
  const simple = conNota.reduce((a, x) => a + x.avg, 0) / conNota.length;
  if (!conNota.every(x => tieneCreditos(x.r))) return { valor: simple, modo: 'simple', ramosConNota: conNota.length };
  const den = conNota.reduce((a, x) => a + x.r.creditos, 0);
  return {
    valor: den > 0 ? conNota.reduce((a, x) => a + x.avg * x.r.creditos, 0) / den : simple,
    modo: den > 0 ? 'creditos' : 'simple',
    ramosConNota: conNota.length,
  };
}

function proximaConFecha(ramo, hoy) {
  const f = fechasDeRamos([ramo]).find(x => x.fecha >= hoy && !x.rendida);
  return f ? { evaluacion: f.evaluacion, fecha: f.fecha, hora: f.hora, origenHora: f.origenHora, sala: f.sala, peso: f.peso,
    ...(f.casilla != null ? { grupo: f.grupo, casilla: f.casilla } : {}) } : null;
}

// Una copia del ramo con notas hipotéticas puestas encima. No toca el original
// ni vuelve a la base: se calcula y se bota. Las casillas usan `slot` como en
// el resto de la app, así el motor las cuenta igual que si fueran reales.
function ramoSimulado(ramo, notas) {
  const clon = { ...ramo, categorias: (ramo.categorias || []).map(c => ({ ...c, notas: (c.notas || []).map(n => ({ ...n })) })) };
  notas.forEach(({ evaluacion, valor: entrada, casilla }) => {
    const cat = clon.categorias.find(c => norm(c.nombre) === norm(evaluacion));
    if (!cat) return;
    const valor = Number(entrada);
    const slots = Number.isInteger(cat.slots) && cat.slots > 1 ? cat.slots : 0;
    if (slots) {
      const slot = (Number.isInteger(casilla) ? casilla : 1) - 1;
      const existente = cat.notas.find(n => n.slot === slot);
      if (existente) existente.valor = valor;
      else cat.notas.push({ id: `__sim__${cat.id}__${slot}`, nombre: `${cat.nombre} ${slot + 1}`, valor, slot, peso: 1 });
    } else if (cat.notas.length) {
      cat.notas[0] = { ...cat.notas[0], valor };
    } else {
      cat.notas.push({ id: `__sim__${cat.id}`, nombre: cat.nombre, valor, peso: 1 });
    }
  });
  return clon;
}

function errorSimulacion(ramo, notas, escala = { min: 1, max: 7, paso: 0.1 }) {
  if (!Array.isArray(notas)) return 'Las notas tienen que venir en una lista.';
  if (notas.length > 60) return 'Como máximo 60 notas por simulación.';
  const categorias = ramo.categorias || [];
  for (const n of notas) {
    const evaluacion = String(n && n.evaluacion || '').trim();
    const valor = Number(n && n.valor);
    const casilla = n && n.casilla;
    if (!evaluacion) return 'Cada nota necesita el nombre de su evaluación.';
    if (!enEscala(valor, escala)) return `"${evaluacion}" tiene una nota fuera de la escala ${rangoEscala(escala)}.`;
    if (casilla != null && (!Number.isInteger(casilla) || casilla < 1 || casilla > 100)) return 'La casilla debe ser un entero entre 1 y 100.';
    const cat = categorias.find(c => norm(c.nombre) === norm(evaluacion));
    if (!cat) {
      return `No encontré "${evaluacion}" en ${ramo.nombre}. Las evaluaciones que tiene son: ${categorias.map(c => c.nombre).join(', ')}.`;
    }
    const error = errorCasilla(cat, casilla);
    if (error) return error;
  }
  return null;
}

function prepararAusenciasSimuladas(ramo, ausencias, notas) {
  if (!Array.isArray(ausencias)) return { error: 'Las ausencias tienen que venir en una lista.' };
  if (ausencias.length > 60) return { error: 'Como máximo 60 ausencias por simulación.' };
  if (!ausencias.length) return { categorias: [] };
  const oficial = ramo.reglasAusenciaJustificada;
  const estudiante = ramo.reglasAusenciaJustificadaUsuario?.declaradaPor === 'estudiante'
    ? ramo.reglasAusenciaJustificadaUsuario : null;
  const regla = oficial || estudiante;
  if (!regla) return { error: 'Este ramo no tiene declarada la regla de inasistencia justificada; revisa el programa o declárala en la app.' };
  const categorias = [], vistas = new Set();
  for (const ausencia of ausencias) {
    const nombre = String(ausencia?.evaluacion || '').trim();
    if (!nombre) return { error: 'Cada ausencia necesita el nombre de su evaluación.' };
    const encontradas = (ramo.categorias || []).filter(c => norm(c.nombre) === norm(nombre));
    if (!encontradas.length) return { error: `No encontré "${nombre}" en ${ramo.nombre}.` };
    if (encontradas.length > 1) return { error: `Hay más de una evaluación llamada "${nombre}". Corrige las ponderaciones en la app antes de simular la ausencia.` };
    const cat = encontradas[0];
    if (vistas.has(cat.id)) return { error: `La ausencia de ${cat.nombre} está repetida.` };
    vistas.add(cat.id);
    const casilla = ausencia.casilla;
    if (casilla != null && (!Number.isInteger(casilla) || casilla < 1 || casilla > 100))
      return { error: 'La casilla debe ser un entero entre 1 y 100.' };
    if (casilla != null && Number.isInteger(cat.slots) && cat.slots > 1)
      return { error: `La justificación de ${cat.nombre} se aplica a la evaluación completa, no a una sola casilla. Omite «casilla» para simularla.` };
    if (casilla != null && casilla !== 1)
      return { error: `${cat.nombre} tiene una sola casilla; usa 1 u omite «casilla».` };
    if (!(Number(cat.peso) > 0)) return { error: `${cat.nombre} no tiene un peso válido para justificar.` };
    if ((cat.notas || []).some(n => n?.valor != null))
      return { error: `${cat.nombre} ya tiene nota; no se puede simular una inasistencia justificada.` };
    if (notas.some(n => norm(n?.evaluacion) === norm(cat.nombre)))
      return { error: `No se puede poner una nota hipotética y justificar ${cat.nombre} en el mismo escenario.` };
    const entradas = ['rezagos', 'reemplazos', 'traspasos']
      .flatMap(tipo => Array.isArray(regla[tipo]) ? regla[tipo] : []);
    if (!entradas.some(x => x.desdeId === cat.id))
      return { error: `La regla guardada no indica qué ocurre al justificar ${cat.nombre}; revisa el programa o la declaración en la app.` };
    categorias.push(cat);
  }
  return { categorias };
}

function detalleAusenciasSimuladas(ramo, categorias, estado) {
  return categorias.map(cat => {
    const aplicada = (estado.activas || []).find(x => x.desdeId === cat.id);
    const pendiente = (estado.pendientes || []).find(x => x.desdeId === cat.id);
    const inactiva = (estado.inactivas || []).find(x => x.desdeId === cat.id);
    if (inactiva || (!aplicada && !pendiente))
      return { error: `La ausencia de ${cat.nombre} no se puede aplicar a estas ponderaciones; revisa la regla en la app.` };
    const movimiento = aplicada || pendiente;
    const destino = (ramo.categorias || []).find(c => c.id === movimiento.haciaId);
    const nuevoDestino = (estado.estructura.children || []).find(c => c.id === movimiento.haciaId);
    return {
      evaluacion: cat.nombre,
      tipo: movimiento.tipo,
      estado: aplicada ? 'aplicada' : 'pendiente',
      ...(pendiente ? { motivo: pendiente.motivo } : {}),
      pesoOriginal: cat.peso,
      destino: destino?.nombre || null,
      ...(movimiento.tipo === 'traspaso' && aplicada ? {
        pesoNuevoDestino: nuevoDestino?.weight ?? null,
        pesoAplicado: aplicada.pesoAplicado,
        topeAplicado: aplicada.pesoExcedente > 0,
        pesoExcedenteConNotaUno: aplicada.pesoExcedente,
        ...(aplicada.pesoExcedente > 0 ? { topePesoDestino: aplicada.topePesoDestino, notaExceso: aplicada.notaExceso } : {}),
      } : {}),
      origenRegla: estado.origenRegla,
      yaDeclarada: (ramo.ausenciasJustificadas || []).includes(cat.id),
    };
  });
}

// Sin notas hipotéticas, la pregunta es la otra: dónde rinde estudiar. Para cada
// evaluación sin nota se calcula la nota final sacándose un 7 y sacándose un 1,
// con TODO lo demás pendiente fijo en 4,0 en los dos casos. Ese supuesto es lo
// que hace comparable el número: sin él, con el semestre entero pendiente, cada
// evaluación parece mover la final entera, porque el promedio de lo rendido es
// esa sola nota. Sale del mismo motor, así que respeta pesos, casillas,
// descartes y compuertas en vez de suponer que el peso es el impacto.
const BASE_PENDIENTE = 4;

function pendientesDeCategoria(cat) {
  const slots = Number.isInteger(cat.slots) && cat.slots > 1 ? cat.slots : 0;
  const conNota = (cat.notas || []).filter(n => typeof n.valor === 'number');
  if (!slots) return conNota.length ? [] : [undefined];
  const ocupados = new Set(conNota.map(n => n.slot));
  const libres = [];
  for (let i = 0; i < slots; i++) if (!ocupados.has(i)) libres.push(i + 1);
  return libres;
}

function detalleCasillasDeCategoria(cat) {
  // El conector acepta hasta 100 casillas. Acota también la respuesta si un
  // respaldo antiguo contiene un número mayor al que permite hoy el editor.
  const declaradas = casillasDeCategoria(cat);
  const notasPorCasilla = new Map();
  let registrosSinCasilla = 0;
  for (const nota of cat.notas || []) {
    if (Number.isInteger(nota.slot) && nota.slot >= 0 && nota.slot < declaradas) {
      // Como al cargar el ramo en la app, la última entrada es la vigente.
      notasPorCasilla.set(nota.slot, nota);
    } else {
      registrosSinCasilla++;
    }
  }
  const detalleCasillas = Array.from({ length: Math.min(100, declaradas) }, (_, slot) => {
    const registro = notasPorCasilla.get(slot);
    return {
      casilla: slot + 1,
      nombre: registro?.nombre || cat.nombresCasillas?.[slot] || null,
      nota: Number.isFinite(registro?.valor) ? registro.valor : null,
      fecha: registro?.fecha || null,
      hora: registro?.fecha ? registro.hora || null : null,
    };
  });
  return { detalleCasillas, ...(registrosSinCasilla ? { registrosSinCasilla } : {}) };
}

function impactoPendientes(ramosGuardados, ramoGuardado, meta, tenant) {
  // Con una nota sin ubicar no se sabe qué decide aprobar.
  if (calculoPara(ramosGuardados, tenant).notasPorUbicar(ramoGuardado).length) return [];
  const escala = escalaDe(tenant);
  // El porcentaje que falta agregar también queda por rendir: entra en los dos
  // escenarios, pero no se lista porque no es una evaluación que se pueda preparar.
  const { conPesoSinDeclarar } = calculoPara(ramosGuardados, tenant);
  const ramo = conPesoSinDeclarar(ramoGuardado);
  const ramos = ramosGuardados.map(r => (r === ramoGuardado ? ramo : r));
  // Lo demás pendiente queda en la nota de aprobación de la escala (4,0, o 55
  // en la USM): con 4 fijo, en la USM todo lo pendiente quedaba casi en cero.
  const basePendiente = escalaComun(escala) ? BASE_PENDIENTE : escala.aprueba;
  const pendientes = (ramo.categorias || [])
    .map(cat => ({ cat, casillas: pendientesDeCategoria(cat) }))
    .filter(x => x.casillas.length);
  const relleno = valorPorCategoria => pendientes.flatMap(({ cat, casillas }) =>
    casillas.map(casilla => ({ evaluacion: cat.nombre, valor: valorPorCategoria(cat), casilla })));
  // «Decide aprobar» se mide como la app: con la final oficial (3,95 es 4,0 en
  // la UC) y las compuertas, no con el promedio crudo contra la meta.
  const escenario = valorPorCategoria => {
    const clon = ramoSimulado(ramo, relleno(valorPorCategoria));
    const calculo = calculoPara(ramos.map(x => (x === ramo ? clon : x)), tenant);
    const valor = calculo.ramoAvg(clon);
    return { valor, alcanza: valor !== null && alcanzaMetaOficial(calculo, clon, valor, meta, escala.aprueba) };
  };
  return pendientes.filter(({ cat }) => !cat.sinDeclarar).map(({ cat, casillas }) => {
    const conMejor = escenario(c => (c === cat ? escala.max : basePendiente));
    const conPeor = escenario(c => (c === cat ? escala.min : basePendiente));
    const mejor = conMejor.valor, peor = conPeor.valor;
    if (mejor === null || peor === null) return null;
    return {
      evaluacion: cat.nombre,
      peso: cat.peso,
      casillasPendientes: casillas.length,
      // En la escala común se conservan los nombres de siempre; en otra (USM)
      // decir «si sacas 7» con 100 confundía al agente.
      ...(escalaComun(escala)
        ? { notaFinalSiSacas7: mejor, notaFinalSiSacas1: peor }
        : { notaFinalConLaMaxima: mejor, notaFinalConLaMinima: peor, escala: { min: escala.min, max: escala.max } }),
      // Cuánto se mueve la nota final entre el mejor y el peor caso: es el
      // orden en que conviene repartir las horas.
      mueveLaFinal: Math.round((mejor - peor) * 100) / 100,
      decideAprobar: !conPeor.alcanza && conMejor.alcanza,
    };
  }).filter(Boolean).sort((a, b) => b.mueveLaFinal - a.mueveLaFinal);
}

// Evaluaciones cuya fecha ya pasó y siguen sin nota. Es el dato que más rinde
// en un repaso: la app no puede saber la nota, pero sí puede notar que la
// prueba fue hace dos semanas y la casilla sigue vacía, que es justo cuando el
// promedio que se está mirando ya no es el real.
function porRegistrar(ramos, hoy, diasAtras = 45) {
  const desde = sumarDias(hoy, -diasAtras);
  const enRango = f => !!f && f < hoy && f >= desde;
  const filas = [];
  ramos.forEach(r => (r.categorias || []).forEach(c => {
    // Una casilla con fecha propia se cuenta sola; la fecha de la categoría
    // vale para las casillas que no tienen la suya.
    const propias = (c.notas || []).filter(n => n.fecha && Number.isInteger(n.slot) && typeof n.valor !== 'number');
    propias.forEach(n => {
      if (enRango(n.fecha)) filas.push({ ramo: r.nombre, evaluacion: n.nombre || c.nombre, fecha: n.fecha, casillasSinNota: 1 });
    });
    if (!enRango(c.fecha)) return;
    const conFecha = new Set(propias.map(n => n.slot + 1));
    const faltan = pendientesDeCategoria(c).filter(casilla => !conFecha.has(casilla)).length;
    if (faltan) filas.push({ ramo: r.nombre, evaluacion: c.nombre, fecha: c.fecha, casillasSinNota: faltan });
  }));
  return filas.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

function simular(ramos, args, tenant) {
  const ramo = buscarRamo(ramos, args.ramo);
  if (!ramo) return { error: mensajeRamoNoEncontrado(ramos, args.ramo), ramos: ramos.map(r => r.nombre) };
  const escala = escalaDe(tenant);
  const meta = args.meta == null ? escala.aprueba : Number(args.meta);
  if (!enEscala(meta, escala)) return { error: `La meta debe ser una nota entre ${rangoEscala(escala).replace(' a ', ' y ')}.` };
  const notas = args.notas == null ? [] : args.notas;
  const invalida = errorSimulacion(ramo, notas, escala);
  if (invalida) return { error: invalida };
  const ausencias = args.ausencias == null ? [] : args.ausencias;
  const preparadas = prepararAusenciasSimuladas(ramo, ausencias, notas);
  if (preparadas.error) return { error: preparadas.error };

  const actual = calculoPara(ramos, tenant).ramoAvg(ramo);
  if (!notas.length && !preparadas.categorias.length) {
    return {
      ramo: ramo.nombre, meta, promedioActual: actual,
      impacto: impactoPendientes(ramos, ramo, meta, tenant),
      ...sinPorcentaje(ramo, calculoPara(ramos, tenant)),
      supuesto: `Para comparar, el resto de lo pendiente se deja en ${notaEnTexto(escalaComun(escala) ? BASE_PENDIENTE : escala.aprueba, escala)} en los dos escenarios.`,
      nota: 'Nada de esto está guardado: es lo que pasaría con cada evaluación que le queda.',
    };
  }

  const clon = ramoSimulado(ramo, notas);
  if (preparadas.categorias.length) {
    clon.ausenciasJustificadas = [...new Set([
      ...(Array.isArray(ramo.ausenciasJustificadas) ? ramo.ausenciasJustificadas : []),
      ...preparadas.categorias.map(cat => cat.id),
    ])];
  }
  const calculo = calculoPara(ramos.map(x => (x === ramo ? clon : x)), tenant);
  const estadoAusencias = preparadas.categorias.length ? calculo.estadoAusenciasJustificadas(clon) : null;
  const detalleAusencias = estadoAusencias ? detalleAusenciasSimuladas(ramo, preparadas.categorias, estadoAusencias) : [];
  const noAplicable = detalleAusencias.find(x => x.error);
  if (noAplicable) return { error: noAplicable.error };
  const simulado = calculo.ramoAvg(clon);
  const faltaDespues = calculo.notaNecesaria(clon, meta);
  return {
    ramo: ramo.nombre,
    meta,
    promedioActual: actual,
    promedioSimulado: simulado,
    alcanzaLaMeta: alcanzaMetaOficial(calculo, clon, simulado, meta, escala.aprueba),
    // Lo que todavía quedaría por rendir después de estas notas: null cuando ya
    // no queda nada pendiente.
    promedioNecesarioEnLoQueQueda: faltaDespues,
    ...sinPorcentaje(ramo, calculo),
    promedioNecesarioEnLoQueQuedaRedondeado: necesariaRedondeada(faltaDespues, tenant),
    compuertasIncumplidas: calculo.gatesActivas(clon).map(g => ({ nombre: g.nombre, actual: g.actual, minimo: g.min, tope: g.cap })),
    ...(detalleAusencias.length ? { ausenciasSimuladas: detalleAusencias, origenReglaAusencia: estadoAusencias.origenRegla } : {}),
    nota: detalleAusencias.length
      ? 'Simulación: no se guardó ninguna nota ni inasistencia.'
      : 'Simulación: no se guardó ninguna nota.',
  };
}

// Puntos a nota con la escala de la calculadora pública (gh_notaDesdePuntaje):
// un agente que convierte a mano los puntos de Canvas se equivoca, y la fórmula
// ya vive en el motor. Es una herramienta aparte a propósito: ninguna otra pide
// puntos, cada evaluación pide su nota (#735). Sin exigencia dicha se usa la
// del ramo; sin ramo ni exigencia, 50 %, y la respuesta lo dice.
function puntajeANota(ramos, args, tenant) {
  const puntaje = Number(args.puntaje), total = Number(args.total);
  if (!Number.isFinite(puntaje) || !Number.isFinite(total) || total <= 0 || puntaje < 0 || puntaje > total) {
    return { error: 'El puntaje tiene que ser un número entre 0 y el total, y el total mayor que 0.' };
  }
  let exigencia = null, origen = null;
  if (args.exigencia != null) {
    exigencia = Number(args.exigencia);
    if (!Number.isFinite(exigencia) || exigencia < 1 || exigencia > 99) return { error: 'La exigencia es un porcentaje entre 1 y 99, como 60.' };
    origen = 'pedida';
  } else if (args.ramo != null) {
    const r = buscarRamo(ramos, args.ramo);
    if (!r) return { error: mensajeRamoNoEncontrado(ramos, args.ramo), ramos: ramos.map(x => x.nombre) };
    const guardada = exigenciaDelRamo(r);
    if (guardada.porcentaje !== null) { exigencia = guardada.porcentaje; origen = guardada.origen; }
  }
  if (exigencia === null) { exigencia = 50; origen = 'por_defecto'; }
  const convertir = motorCompartido && motorCompartido.gh_notaDesdePuntaje;
  // En la escala de la cuenta, como canvas-notas.js en la app: en la USM, 100
  // de 100 es 100 y no 7.
  const escala = escalaDe(tenant);
  const r = typeof convertir === 'function' ? convertir(puntaje, total, { exigencia: exigencia / 100, nmin: escala.min, naprob: escala.aprueba, nmax: escala.max }) : null;
  if (!r) return { error: 'No se pudo convertir ese puntaje.' };
  return {
    puntaje, total, exigencia, origenExigencia: origen,
    nota: Math.min(escala.max, Math.max(escala.min, r.nota)),
    ...(escalaComun(escala) ? {} : { escala: { min: escala.min, max: escala.max, aprueba: escala.aprueba } }), notaSinRedondear: Math.round(r.cruda * 1000) / 1000, puntajeAprobacion: Math.round(r.puntajeAprobacion * 100) / 100,
    ...(origen === 'por_defecto' ? { supuesto: 'No hay exigencia del ramo guardada: se usó 50 %. Si el programa dice otra, vuelve a pedirla con «exigencia».' } : {}),
  };
}

// El horario de cada ramo, como lo pinta la app (clasesDeFechaHorario en
// src/app/horario-clases.js): lo de todas las semanas con el cambio de ese día
// aplicado, y una clase movida sale en su fecha nueva. Lo que la persona marcó
// «no voy» (siempre o ese día) no sale, igual que en el widget.
const DIAS_SEMANA = ['D', 'L', 'M', 'W', 'J', 'V', 'S'];
const NOMBRE_DIA = { D: 'domingo', L: 'lunes', M: 'martes', W: 'miércoles', J: 'jueves', V: 'viernes', S: 'sábado' };
const HORA_OK = /^([01]\d|2[0-3]):[0-5]\d$/;
const FECHA_OK = /^\d{4}-\d{2}-\d{2}$/;
const diaDeFecha = f => DIAS_SEMANA[new Date(f + 'T12:00:00Z').getUTCDay()];
function bloquesDeRamo(r) {
  return (Array.isArray(r && r.horario) ? r.horario : []).filter(b => b && Array.isArray(b.dias)
    && HORA_OK.test(b.inicio) && HORA_OK.test(b.fin) && b.fin > b.inicio);
}
function ocurrenciasDeFecha(bloques, fecha) {
  const dia = diaDeFecha(fecha), ocurrencias = [];
  for (const bloque of bloques) {
    const cambios = bloque.cambios && typeof bloque.cambios === 'object' ? bloque.cambios : {};
    const poner = (original, cambio) => {
      if (bloque.noVoy === true || cambio?.noVoy) return;
      const inicio = HORA_OK.test(cambio?.inicio) ? cambio.inicio : bloque.inicio;
      ocurrencias.push({ bloque, original, cambio, inicio });
    };
    const cambioDelDia = cambios[fecha];
    if (bloque.dias.includes(dia) && !cambioDelDia?.fecha) poner(fecha, cambioDelDia);
    for (const original of Object.keys(cambios)) {
      const cambio = cambios[original];
      if (FECHA_OK.test(original) && cambio?.fecha === fecha) poner(original, cambio);
    }
  }
  return ocurrencias;
}
// Los mismos feriados nacionales y bordes de semestre que usa la app
// (FERIADOS_CHILE y fechaEnPeriodoClases); tests/mcp-ver-horario.test.js
// comprueba que no se separen.
const FERIADOS = new Set(['2026-12-25', '2027-01-01', '2027-03-26', '2027-03-27', '2027-05-01', '2027-05-21', '2027-06-21', '2027-06-28', '2027-07-16', '2027-08-15', '2027-09-17', '2027-09-18', '2027-09-19', '2027-10-11', '2027-10-31', '2027-11-01', '2027-12-08', '2027-12-25']);
// Los de Perú, iguales a FERIADOS_PERU (src/peru/peru.js).
const FERIADOS_PERU = new Set(['2027-01-01', '2027-03-25', '2027-03-26', '2027-05-01', '2027-06-07', '2027-06-29', '2027-07-23', '2027-07-28', '2027-07-29', '2027-08-06', '2027-08-30', '2027-10-08', '2027-11-01', '2027-12-08', '2027-12-09', '2027-12-25']);
function fechaEnPeriodoClases(fecha, periodo) {
  const m = /^(\d{4})-([12v])$/.exec(periodo || '');
  if (!m) return true;
  const [desde, hasta] = m[2] === '1' ? ['02-22', '07-31'] : m[2] === '2' ? ['07-20', '12-31'] : ['01-01', '02-28'];
  return fecha >= `${m[1]}-${desde}` && fecha <= `${m[1]}-${hasta}`;
}
// «2027-v» se dice «Verano 2027»: el código es interno.
function nombrePeriodo(periodo) {
  const m = /^(\d{4})-([12v])$/.exec(periodo || '');
  return !m ? null : m[2] === 'v' ? `Verano ${m[1]}` : periodo;
}
function verHorario(ramos, args, hoy = hoyChile(), periodo = null, tenant = null) {
  const dias = Math.min(14, Number.isInteger(args && args.dias) && args.dias > 0 ? args.dias : 7);
  const clases = [];
  const feriados = esPeru(tenant) ? FERIADOS_PERU : FERIADOS;
  for (let i = 0; i < dias; i++) {
    const fecha = sumarDias(hoy, i), dia = diaDeFecha(fecha);
    if (!fechaEnPeriodoClases(fecha, periodo)) continue;
    for (const r of ramos) for (const { bloque, original, cambio, inicio } of ocurrenciasDeFecha(bloquesDeRamo(r), fecha)) {
      if (feriados.has(fecha) && !cambio) continue;
      const fin = HORA_OK.test(cambio?.fin) ? cambio.fin : bloque.fin;
      const sala = typeof cambio?.sala === 'string' ? cambio.sala : bloque.sala;
      clases.push({
        fecha, dia: NOMBRE_DIA[dia], ramo: r.nombre, sigla: siglaDeRamo(r) || null, inicio, fin,
        sala: typeof sala === 'string' && sala.trim() ? sala.trim().slice(0, 100) : null,
        tipo: typeof bloque.tipo === 'string' && bloque.tipo.trim() ? bloque.tipo.trim().slice(0, 60) : null,
        ...(cambio ? { cambio: original !== fecha ? `movida desde el ${original}` : 'cambio de ese día' } : {}),
      });
    }
  }
  clases.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio.localeCompare(b.inicio) || String(a.ramo).localeCompare(String(b.ramo)));
  const sinHorario = ramos.filter(r => !bloquesDeRamo(r).length).map(r => r.nombre);
  return {
    zonaHoraria: zonaDe(tenant), desde: hoy, hasta: sumarDias(hoy, dias - 1),
    ...(nombrePeriodo(periodo) ? { periodo: nombrePeriodo(periodo) } : {}), clases,
    ...(sinHorario.length ? { sinHorario, nota: 'Estos ramos no tienen horario cargado en GradeHub; la persona lo agrega en la ficha del ramo.' } : {}),
  };
}

// Semestres cerrados. La nota final es la misma que muestra la app para un
// ramo archivado: la registrada (notaOficial) si existe, si no el promedio con
// la regla de redondeo de la universidad. Sin acumulado (ver herramientas.js).
function verHistorial(estado, args, tenant) {
  const historial = Array.isArray(estado.historial) ? estado.historial : [];
  const pedido = args && typeof args.semestre === 'string' ? norm(args.semestre) : '';
  const minimo = (typeof motorCompartido.gh_reglasNota === 'function' && motorCompartido.gh_reglasNota(tenant)?.passing_grade) || 4;
  const semestres = historial
    .filter(h => h && Array.isArray(h.ramos) && (!pedido || norm(h.label) === pedido))
    // Del más nuevo al más antiguo como ordena la app («2026-1» > «TAV 2026» >
    // «2025-2»), con la etiqueta completa. Lo que no trae año va al final, por texto.
    .sort((a, b) => {
      const oa = ordenEtiqueta(a.label), ob = ordenEtiqueta(b.label);
      if (oa !== ob) return oa === null ? 1 : ob === null ? -1 : ob - oa;
      return String(b.label || '').slice(0, 40).localeCompare(String(a.label || '').slice(0, 40));
    })
    .map(h => {
      const calculo = calculoPara(h.ramos, tenant);
      return {
        semestre: String(h.label || '').slice(0, 40),
        ramos: h.ramos.filter(Boolean).map(r => {
          let nota = null;
          try { nota = calculo.notaFinalOficial(calculo.ramoAvg(r, undefined, h.ramos), r); } catch { nota = null; }
          const valida = typeof nota === 'number' && Number.isFinite(nota);
          return {
            nombre: r.nombre, sigla: siglaDeRamo(r) || null, creditos: r.creditos ?? null,
            notaFinal: valida ? nota : null,
            ...(valida ? { aprobado: nota >= minimo } : { sinNota: 'Le faltan notas o la nota final.' }),
          };
        }),
      };
    });
  if (pedido && !semestres.length) {
    return { error: 'No encontré ese semestre en el historial.', semestres: historial.map(h => h && h.label).filter(Boolean) };
  }
  return {
    semestres,
    nota: semestres.length
      ? 'El promedio acumulado depende de las reglas de la universidad y se ve en Estadísticas de la app; no lo calcules sumando estas notas.'
      : 'Todavía no hay semestres cerrados en GradeHub.',
  };
}

// Malla de la carrera con lo aprobado (historial), lo reprobado y lo que cursa.
// El calce es por nombre o sigla normalizados; lo que no calza se dice.
function verMalla(estado, tenant, mallas = MALLAS, elegir = tenant === 'uc' ? POR_ELEGIR_UC : null) {
  const carrera = typeof estado.carrera === 'string' ? estado.carrera : '';
  const malla = tenant && carrera && mallas && mallas[tenant] ? mallas[tenant][carrera] : null;
  if (!malla || !Object.keys(malla).length) {
    return { sinMalla: true, nota: 'GradeHub no tiene la malla de esta carrera. No la inventes: la persona puede verla en el portal de su universidad.' };
  }
  const minimo = (typeof motorCompartido.gh_reglasNota === 'function' && motorCompartido.gh_reglasNota(tenant)?.passing_grade) || 4;
  const claves = r => [norm(r && r.nombre), norm(siglaDeRamo(r) || '')].filter(Boolean);
  const aprobados = new Map(), reprobados = new Map();
  for (const h of Array.isArray(estado.historial) ? estado.historial : []) {
    if (!h || !Array.isArray(h.ramos)) continue;
    const calculo = calculoPara(h.ramos, tenant);
    for (const r of h.ramos.filter(Boolean)) {
      let nota = null;
      try { nota = calculo.notaFinalOficial(calculo.ramoAvg(r, undefined, h.ramos), r); } catch { nota = null; }
      if (typeof nota !== 'number' || !Number.isFinite(nota)) continue;
      const dato = { nota, semestre: String(h.label || '').slice(0, 40), nombre: r.nombre };
      for (const k of claves(r)) (nota >= minimo ? aprobados : reprobados).set(k, dato);
    }
  }
  const cursando = new Set((Array.isArray(estado.ramos) ? estado.ramos : []).flatMap(claves));
  const usados = new Set();
  const cuenta = { aprobado: 0, cursando: 0, reprobado: 0, pendiente: 0 };
  const libres = (elegir && elegir[carrera]) || {};
  const semestres = Object.keys(malla).sort((a, b) => Number(a) - Number(b)).map(sem => ({
    semestre: Number(sem) || sem,
    ...(libres[sem] ? { porElegir: { creditosAprox: libres[sem].creditos, ...(libres[sem].espacios ? { espacios: libres[sem].espacios } : {}) } } : {}),
    ramos: malla[sem].map(nombre => {
      const k = norm(nombre);
      const ap = aprobados.get(k), re = reprobados.get(k);
      const estadoRamo = ap ? 'aprobado' : cursando.has(k) ? 'cursando' : re ? 'reprobado' : 'pendiente';
      cuenta[estadoRamo]++;
      if (ap) usados.add(ap.nombre);
      return { nombre, estado: estadoRamo, ...(ap ? { nota: ap.nota, semestreAprobado: ap.semestre } : re && estadoRamo === 'reprobado' ? { nota: re.nota } : {}) };
    }),
  }));
  const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
  const fuera = [...new Set([...aprobados.values()].map(a => a.nombre))].filter(n => !usados.has(n));
  return {
    carrera, semestres,
    resumen: { ...cuenta, total, avanceRamos: total ? Math.round((cuenta.aprobado / total) * 100) : 0 },
    ...(fuera.length ? { aprobadosFueraDeMalla: fuera.slice(0, 40) } : {}),
    ...(Object.keys(libres).length ? { notaPorElegir: '«porElegir» es lo que el semestre deja para elegir: optativos, exploratorio, OFG, major o minor. Se estima con 50 créditos por semestre menos los ramos con nombre; «espacios» viene solo donde consta el nombre en la fuente oficial. No sabemos cuáles ya cumplió: compáralo con «aprobadosFueraDeMalla» y que lo confirme en el portal de la UC.' } : {}),
    nota: 'El avance cuenta solo los ramos con nombre en la malla (no electivos, optativos ni formación general) y el calce es por nombre: un ramo con otro nombre en el historial sale como pendiente. El avance oficial está en el portal de la universidad.',
  };
}

// Con cuánto aprueba esta persona, si su universidad no está confirmada. Se fija
// justo antes de calcular, en el mismo turno, así que no se cruza con otra
// cuenta; y queda solo esa nota, no el estado.
function usarApruebaDe({ tenant, notaAprueba }) {
  motorCompartido.gh_apruebaSegun?.(() => ({ tenant, notaAprueba }));
}

function despachar(nombre, estado, args) {
  usarApruebaDe(estado);
  const ramos = Array.isArray(estado.ramos) ? estado.ramos : [];
  const tenant = typeof estado.tenant === 'string' ? estado.tenant : null;
  const buscar = q => buscarRamo(ramos, q);

  if (nombre === 'ver_horario') return verHorario(ramos, args, hoyDe(tenant), estado.periodoRamos, tenant);
  if (nombre === 'ver_historial') return verHistorial(estado, args, tenant);
  if (nombre === 'ver_malla') return verMalla(estado, tenant);

  if (nombre === 'listar_ramos') {
    // Prometía "promedio actual, cuánto llevan evaluado y si están en riesgo" y
    // devolvía el nombre, los créditos y un conteo. Un agente que lee la
    // descripción pide esto y recibe otra cosa, así que se arregla la
    // implementación y no la promesa: son los tres datos que hacen útil la
    // herramienta, y el motor ya los calcula.
    //
    // `cantidadEvaluaciones` en vez de `evaluaciones`: la clave `evaluaciones`
    // en `ver_ramo` es el ARRAY de evaluaciones, y tenerla acá como número
    // hacía que la misma palabra significara dos cosas distintas.
    const calculo = calculoPara(ramos, tenant);
    return ramos.map(r => {
      const promedio = calculo.ramoAvg(r);
      const necesario = calculo.notaNecesaria(r);
      const avance = calculo.estadoParaNotaNecesaria(r);
      return {
        nombre: r.nombre,
        sigla: siglaDeRamo(r),
        creditos: r.creditos ?? null,
        promedio,
        // Fracción del peso del ramo que ya tiene nota, en porcentaje entero.
        avanceEvaluado: avance && avance.total > 0 ? Math.round((1 - avance.pendiente) * 100) : 0,
        cantidadEvaluaciones: (r.categorias || []).length,
        // Los mismos umbrales que usa la app para su tarjeta de riesgo (5,0 de
        // promedio y 7,05 de exigencia). Tenerlos escritos de nuevo con otros
        // números diría que un ramo está en riesgo en la app y bien acá.
        riesgo: riesgoDeRamo(promedio, necesario, tenant),
        ...sinPorcentaje(r, calculo),
      };
    });
  }

  if (nombre === 'ver_ramo') {
    const r = buscar(args.ramo);
    if (!r) return { error: mensajeRamoNoEncontrado(ramos, args.ramo), ramos: ramos.map(x => x.nombre) };
    const calculo = calculoPara(ramos, tenant);
    const reglas = reglasDelRamo(r, calculo);
    // La casilla se cuenta desde 1, como la dice la persona y como la piden
    // simular y proponer_notas; `slot` es la posición interna, desde 0.
    const casillaDe = n => (Number.isInteger(n.slot) ? { casilla: n.slot + 1 } : {});
    return {
      nombre: r.nombre,
      sigla: siglaDeRamo(r),
      ...(Object.keys(reglas).length ? { reglas } : {}),
      examen: examenDelRamo(r, calculo),
      exigencia: exigenciaDelRamo(r),
      ...sinPorcentaje(r, calculo),
      evaluaciones: (r.categorias || []).map(c => ({
        nombre: c.nombre,
        peso: c.peso,
        casillas: c.slots || 1,
        // Qué es cada casilla cuando no son la N-ésima de lo mismo: sin esto el
        // agente no sabe si la casilla 1 de "Trabajos de IA" son las Cápsulas.
        ...(Array.isArray(c.nombresCasillas) && c.nombresCasillas.length ? { nombresCasillas: c.nombresCasillas } : {}),
        fecha: c.fecha || null,
        hora: c.fecha && c.hora ? c.hora : null,
        origenFecha: origenDe(c.fecha, c.fechaOrigen),
        origenHora: origenDe(c.fecha && c.hora, c.horaOrigen),
        sala: salaDe(c),
        notas: (c.notas || []).filter(n => typeof n.valor === 'number').map(n => ({
          nombre: n.nombre, valor: n.valor, ...casillaDe(n),
          // Cuándo cambió el valor por última vez. Las notas anteriores a ese
          // registro no lo tienen, y eso no se rellena con una fecha inventada.
          ...(typeof n.editadaEn === 'string' && n.editadaEn ? { editadaEn: n.editadaEn } : {}),
        })),
        // Una casilla con fecha propia es una evaluación suelta dentro del
        // grupo (el Control 2 tres semanas después del 1), tenga o no nota.
        ...((c.notas || []).some(n => n.fecha) ? {
          fechasPorCasilla: (c.notas || []).filter(n => n.fecha).map(n => ({
            nombre: n.nombre, ...casillaDe(n), fecha: n.fecha, hora: n.hora || null, sala: salaDe(n),
            origenFecha: origenDe(n.fecha, n.fechaOrigen), origenHora: origenDe(n.hora, n.horaOrigen),
          })),
        } : {}),
        ...(casillasDeCategoria(c) > 1 ? detalleCasillasDeCategoria(c) : {}),
      })),
      sinDato: SIN_DATO,
    };
  }

  if (nombre === 'evaluaciones_proximas') {
    const hoy = hoyDe(tenant), hasta = sumarDias(hoy, ventanaDias(args.dias, 30));
    return fechasDeRamos(ramos).filter(f => f.fecha >= hoy && f.fecha <= hasta);
  }

  if (nombre === 'estado_semestre') {
    const dias = ventanaDias(args.dias, 14);
    const hoy = hoyDe(tenant), hasta = sumarDias(hoy, dias);
    const calculo = calculoPara(ramos, tenant);
    const filas = ramos.map(r => {
      const promedio = calculo.ramoAvg(r);
      const necesario = calculo.notaNecesaria(r);
      const avance = calculo.estadoParaNotaNecesaria(r);
      return {
        nombre: r.nombre,
        sigla: siglaDeRamo(r),
        creditos: r.creditos ?? null,
        promedio,
        avanceEvaluado: avance && avance.total > 0 ? Math.round((1 - avance.pendiente) * 100) : 0,
        riesgo: riesgoDeRamo(promedio, necesario, tenant),
        // El mismo número que contesta `que_necesito_para_aprobar` con meta 4,0,
        // para que el agente no tenga que preguntarlo ramo por ramo.
        necesitaParaAprobar: necesario,
        necesitaParaAprobarRedondeado: necesariaRedondeada(necesario, tenant),
        ...sinPorcentaje(r, calculo),
        proximaEvaluacion: proximaConFecha(r, hoy),
      };
    });
    const proximas = fechasDeRamos(ramos).filter(f => f.fecha >= hoy && f.fecha <= hasta);
    return {
      // En marzo los ramos pueden ser todavía los de 2026-2, sin archivar.
      ...(nombrePeriodo(estado.periodoRamos) ? { periodo: nombrePeriodo(estado.periodoRamos) } : {}),
      promedioGeneral: promedioGeneral(ramos, calculo, tenant),
      ramos: filas,
      proximas,
      // Lo que hay que mirar primero, ya filtrado: un agente que recibe 8 ramos
      // no debería tener que deducir cuáles son los que duelen.
      atencion: filas.filter(f => f.riesgo === 'en_riesgo' || f.riesgo === 'ya_no_alcanza').map(f => f.nombre),
      ventanaDias: dias,
    };
  }

  if (nombre === 'resumen_para_hoy') {
    const dias = ventanaDias(args.dias, 7);
    const hoy = hoyDe(tenant), hasta = sumarDias(hoy, dias);
    const calculo = calculoPara(ramos, tenant);
    const proximas = fechasDeRamos(ramos).filter(f => f.fecha >= hoy && f.fecha <= hasta).map(f => ({ ...f, esHoy: f.fecha === hoy }));
    const enRiesgo = ramos.map(r => {
      const promedio = calculo.ramoAvg(r);
      const necesario = calculo.notaNecesaria(r);
      // El agente dice la nota necesaria desde el campo «…Redondeado» (sube a
      // la décima). Sin él, redondeaba 5,53 a 5,5 y con 5,5 se reprobaba.
      return { ramo: r.nombre, promedio, necesitaParaAprobar: necesario, necesitaParaAprobarRedondeado: necesariaRedondeada(necesario, tenant), riesgo: riesgoDeRamo(promedio, necesario, tenant), ...sinPorcentaje(r, calculo) };
    }).filter(f => f.riesgo === 'en_riesgo' || f.riesgo === 'ya_no_alcanza');
    // Lo que más mueve, mirando el semestre entero y no un ramo: es la respuesta
    // a "¿en qué me conviene ponerme?" cuando hay cuatro cosas encima. Primero
    // lo que decide aprobar; entre dos que deciden, la que está peor parada —su
    // peor escenario es más grave—, y recién ahí cuánto mueve la final.
    const dondeRinde = ramos
      .flatMap(r => impactoPendientes(ramos, r, escalaDe(tenant).aprueba, tenant).map(i => ({ ramo: r.nombre, ...i })))
      .sort((a, b) => {
        if (a.decideAprobar !== b.decideAprobar) return a.decideAprobar ? -1 : 1;
        const peorA = a.notaFinalSiSacas1 ?? a.notaFinalConLaMinima, peorB = b.notaFinalSiSacas1 ?? b.notaFinalConLaMinima;
        if (peorA !== peorB) return peorA - peorB;
        return b.mueveLaFinal - a.mueveLaFinal;
      })
      .slice(0, 3);
    const sinRegistrar = porRegistrar(ramos, hoy);
    return {
      fecha: hoy,
      ventanaDias: dias,
      promedioGeneral: promedioGeneral(ramos, calculo, tenant),
      hoy: proximas.filter(p => p.esHoy),
      proximas,
      enRiesgo,
      porRegistrar: sinRegistrar,
      dondeRinde,
      // Para que el agente no arme un mensaje cuando no hay nada que contar.
      hayAlgoQueContar: !!(proximas.length || enRiesgo.length || sinRegistrar.length),
    };
  }

  if (nombre === 'simular') {
    return simular(ramos, args, tenant);
  }

  if (nombre === 'puntaje_a_nota') {
    return puntajeANota(ramos, args, tenant);
  }

  if (nombre === 'que_necesito_para_aprobar') {
    return queNecesitoParaAprobar(ramos, args, tenant);
  }

  return undefined;
}

export async function onRequestPost({ request, params, env = {} }) {
  if (!origenMcpPermitido(request)) return error(null, -32600, 'Origen no permitido.', 403);
  const token = String((params.ruta && params.ruta[0]) || '');
  if (!tokenValido(token)) return json({ error: 'Not found' }, 404);

  const signal = AbortSignal.timeout(PLAZO_PEDIDO_MCP);
  let peticion;
  try {
    peticion = await leerJson(request, MAX_PEDIDO_MCP, signal);
  } catch (e) {
    if (e instanceof CuerpoDemasiadoGrande) return error(null, -32600, 'Solicitud MCP demasiado grande.', 413);
    if (signal.aborted) return error(null, -32600, 'La solicitud MCP tardó demasiado.', 408);
    return error(null, -32700, 'JSON inválido');
  }

  // Se tolera la omisión de jsonrpc de clientes antiguos que ya enviaban 2.0.
  if (!esObjeto(peticion) || typeof peticion.method !== 'string' || !peticion.method
    || (peticion.jsonrpc !== undefined && peticion.jsonrpc !== '2.0')) {
    return error(null, -32600, 'Solicitud MCP inválida');
  }
  const { id = null, method, params: args = {} } = peticion;
  if (id !== null && typeof id !== 'string' && !Number.isFinite(id)) {
    return error(null, -32600, 'Identificador de solicitud inválido');
  }

  // El handshake sigue con notifications/initialized, una notificación sin
  // id que el transporte HTTP confirma con 202 y sin cuerpo.
  if (peticion.id === undefined) {
    return new Response(null, { status: 202, headers: { 'Cache-Control': 'no-store' } });
  }
  if (!esObjeto(args)) return error(id, -32602, 'Los parámetros de MCP tienen que ser un objeto.');

  if (method === 'ping') return respuesta(id, {});

  if (method === 'initialize') {
    // Conserva el respaldo que usaban los clientes sin una versión admitida.
    const pedida = String(args.protocolVersion || '');
    return respuesta(id, {
      protocolVersion: PROTOCOLOS.includes(pedida) ? pedida : PROTOCOLO,
      capabilities: { tools: {} },
      serverInfo: { name: 'GradeHub', version: '1' },
      instructions: INSTRUCCIONES,
    });
  }

  if (method === 'tools/list') {
    // Las lecturas de Canvas aparecen recién cuando el servidor tiene su llave
    // (CANVAS_TOKEN_KEY): antes, un agente mandaría a conectar algo que no existe.
    const canvasActivo = !!(env && env.CANVAS_TOKEN_KEY);
    return respuesta(id, { tools: HERRAMIENTAS.filter(h => !h.pendiente && (canvasActivo || !h.nombre.startsWith('canvas_'))).map(comoMcp) });
  }

  if (method === 'tools/call') {
    const { name: nombre, arguments: argumentos = {} } = args;
    if (typeof nombre !== 'string' || !nombre) return error(id, -32602, 'Indica el nombre de la herramienta MCP.');
    if (nombre === 'agregar_ramo') {
      return error(id, -32601, 'Para sugerir un ramo, usa proponer_ramos con «ramos» y «fuente». GradeHub lo deja pendiente de revisión.');
    }
    // Lista blanca: solo lo declarado. Sin esto, cualquier nombre que la RPC
    // llegue a entender mañana quedaría accesible sin haber pasado por la
    // revisión de qué puede hacer un agente.
    if (!NOMBRES.includes(nombre)) return error(id, -32601, `Herramienta desconocida: ${nombre}`);
    if (!esObjeto(argumentos)) return error(id, -32602, 'Los argumentos de la herramienta tienen que ser un objeto.');

    // Canvas se lee con el token que la persona conectó para su agente; sin
    // conexión, la herramienta lo dice. Nunca escribe: para eso, proponer_*.
    if (nombre.startsWith('canvas_')) {
      const datos = await consultarCanvas(nombre, argumentos, token, request, env, siglaDeRamo);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(datos) }], ...(datos.error ? { isError: true } : {}) });
    }

    // La base entrega el estado y el despacho se arma acá. Es a propósito: dar
    // forma a cada herramienta en SQL obligaría a reescribir en plpgsql reglas
    // que ya existen en JS —casillas declaradas, descartes, compuertas, el ramo
    // vinculado— y una segunda copia de esas cuentas es exactamente como este
    // proyecto se ha equivocado antes.
    let estado;
    try {
      const r = await rpc('agente_datos', { p_token: token });
      if (!r.ok) return error(id, -32000, 'No se pudo consultar GradeHub');
      estado = await r.json();
    } catch {
      return error(id, -32000, 'GradeHub no está disponible');
    }
    // Token vencido o revocado: la RPC devuelve null y acá se corta.
    if (!estado) return error(id, -32001, 'Esta conexión ya no es válida: la persona la desconectó o la reemplazó por otra. Para volver a usarla, crea un enlace nuevo en GradeHub, en Perfil › Agentes conectados, y conéctalo de nuevo.');
    usarApruebaDe(estado);

    if (nombre === 'listar_propuestas' || nombre === 'retirar_propuesta') {
      const resultado = nombre === 'listar_propuestas' ? await listarPropuestas(token) : await retirarPropuesta(token, argumentos);
      if (resultado.error) return error(id, -32602, resultado.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(resultado) }] });
    }

    if (nombre === 'dejar_aviso' || nombre === 'listar_avisos' || nombre === 'retirar_aviso') {
      const resultado = nombre === 'dejar_aviso' ? await dejarAviso(token, estado, argumentos)
        : nombre === 'listar_avisos' ? await listarAvisos(token) : await retirarAviso(token, argumentos);
      if (resultado.error) return error(id, -32602, resultado.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(resultado) }] });
    }

    if (nombre === 'proponer_ausencia' || nombre === 'proponer_recorreccion') {
      const propuesta = await guardarPropuestaMarca(token, estado, argumentos, nombre === 'proponer_ausencia' ? 'ausencia' : 'recorreccion');
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_cambio_clase' || nombre === 'proponer_semestres_anteriores') {
      const propuesta = nombre === 'proponer_cambio_clase' ? await guardarPropuestaCambioClase(token, estado, argumentos) : await guardarPropuestaSemestres(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_datos_ramo') {
      const propuesta = await guardarPropuestaDatosRamo(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_horario') {
      const propuesta = await guardarPropuestaHorario(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_fechas') {
      const propuesta = await guardarPropuestaFechas(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_ramos') {
      const propuesta = await guardarPropuestaRamos(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_notas') {
      const propuesta = await guardarPropuestaNotas(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_ajustes') {
      const propuesta = await guardarPropuestaAjustes(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    if (nombre === 'proponer_pauta') {
      const propuesta = await guardarPropuestaPauta(token, estado, argumentos);
      if (propuesta.error) return error(id, -32602, propuesta.error);
      return respuesta(id, { content: [{ type: 'text', text: JSON.stringify(propuesta) }] });
    }

    const datos = HERRAMIENTAS.some(h => h.nombre === nombre && h.toma)
      ? await consultarToma(nombre, argumentos, estado, { rpc, tabla, token, notaDe: notaDeArchivado, siglaDeRamo, normBusqueda, mallas: MALLAS, hoy: hoyDe(estado.tenant), ahora: Date.now() })
      : despachar(nombre, estado, argumentos);
    if (datos === undefined) return error(id, -32601, `Herramienta aún no disponible: ${nombre}`);

    // Un ramo que no existe o una meta fuera de escala salían dentro de un
    // resultado EXITOSO, con una clave `error` adentro. Un agente no tiene cómo
    // distinguir eso de un dato, así que lo leía como respuesta válida. MCP
    // tiene `isError` justamente para esto, y el texto sigue viajando —incluye
    // la lista de ramos que sí existen, que es lo que deja reintentar bien.
    const esFallo = !!(datos && typeof datos === 'object' && !Array.isArray(datos) && datos.error);
    return respuesta(id, {
      content: [{ type: 'text', text: JSON.stringify(datos) }, ...(esPeru(estado.tenant) ? [{ type: 'text', text: PALABRAS_PERU }] : [])],
      ...(esFallo ? { isError: true } : {}),
    });
  }

  return error(id, -32601, `Método no soportado: ${method}`);
}

// Un GET sirve para comprobar que la vinculación quedó viva sin ejecutar nada.
export async function onRequestGet({ params, request }) {
  if (!origenMcpPermitido(request)) return error(null, -32600, 'Origen no permitido.', 403);
  const token = String((params.ruta && params.ruta[0]) || '');
  if (!tokenValido(token)) return json({ error: 'Not found' }, 404);
  // Un cliente que abre el canal de eventos pide text/event-stream. No lo
  // servimos —acá todo va en la respuesta del POST— y decirlo con un 405 es
  // distinto de devolverle un 200 con un JSON que no esperaba: lo segundo lo
  // deja esperando un flujo que nunca llega.
  const acepta = String((request && request.headers && request.headers.get('accept')) || '');
  if (acepta.includes('text/event-stream')) {
    return json({ error: 'Este servidor responde en el POST; no abre un canal de eventos.' }, 405);
  }
  return json({ servidor: 'GradeHub', protocolo: PROTOCOLO, herramientas: NOMBRES });
}
