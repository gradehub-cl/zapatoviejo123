// Lecturas de Canvas para el MCP (#1063). Solo GET, rutas y filtros cerrados,
// con el token que la persona conectó para su agente (functions/canvas-conexion.js).
// Sin PDF: el programa se lee del texto del curso en Canvas; los PDF los lee la app.
import { baseCanvas, leerBytes, leerJson, leerConexionServidor, llaveDe, descifrarTokenCanvas, HOSTS_CANVAS } from '../canvas-conexion.js';
import motorCompartido from '../../engine.js';

const LIMITE = 2 * 1024 * 1024;
const SIGLA = /^[A-Z]{3,4}[0-9]{3,4}[A-Z]?$/;
const codigoCurso = /^([A-Z]{3,4}[0-9]{3,4}[A-Z]?)-(\d{1,3})$/;
const idValido = id => Number.isSafeInteger(id) && id > 0 && id <= 999999999999;
const desconectado = 'Para leer tus cursos, conecta Canvas en Ajustes.';
const formatos = {
  cursos: ['courses', { enrollment_state: 'active', enrollment_type: 'student', per_page: '50' }],
  evaluaciones: ['assignment_groups', { 'include[]': 'assignments', per_page: '100' }],
  notas: ['assignments', { 'include[]': 'submission', per_page: '100' }],
  avisos: ['discussion_topics', { only_announcements: 'true', per_page: '50' }],
  programa: ['', { 'include[]': 'syllabus_body' }],
};
function ruta(host, tipo, curso) {
  if (tipo !== 'cursos' && !idValido(curso)) throw new Error('curso');
  if (!Object.hasOwn(formatos, tipo)) throw new Error('ruta');
  const [sufijo, params] = formatos[tipo];
  const path = tipo === 'cursos' ? sufijo : ['courses', curso, sufijo].filter(Boolean).join('/');
  const url = new URL('/api/v1/' + path, host);
  url.search = new URLSearchParams(params).toString();
  return url;
}
// Nunca seguir una URL recibida. Del Link solo se admite el número consecutivo,
// con origen, ruta y filtros idénticos. Se reconstruye el GET desde la lista.
function paginaSiguiente(link, inicial, pagina) {
  const segmento = String(link || '').split(',').find(s => /;\s*rel="next"/i.test(s));
  if (!segmento) return null;
  const destino = new URL(segmento.match(/<([^>]+)>/)?.[1]);
  const numero = destino.searchParams.getAll('page');
  destino.searchParams.delete('page');
  destino.searchParams.sort();
  const base = new URL(inicial);
  base.searchParams.sort();
  if (destino.href !== base.href || numero.length !== 1 || numero[0] !== String(pagina + 1) || pagina >= 10) throw new Error('paginación');
  return pagina + 1;
}
class RechazoCanvas extends Error {
  constructor(status) { super('Canvas'); this.status = status; }
}
function lector(host, token, signal, pedir) {
  let disponibles = LIMITE, solicitudes = 0;
  return async (tipo, curso) => {
    const inicial = ruta(host, tipo, curso), filas = [];
    let pagina = 1;
    do {
      if (++solicitudes > 40 || signal.aborted) throw new Error('límite');
      const url = new URL(inicial);
      if (pagina > 1) url.searchParams.set('page', String(pagina));
      const r = await pedir(url.href, { method: 'GET', redirect: 'manual', cache: 'no-store', signal,
        headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
      if (r.status !== 200) {
        if (r.body) await r.body.cancel();
        throw new RechazoCanvas(r.status);
      }
      const bytes = await leerBytes(r, disponibles, signal);
      disponibles -= bytes.length;
      const data = JSON.parse(new TextDecoder().decode(bytes));
      if (tipo === 'programa') return data;
      if (!Array.isArray(data)) throw new Error('lista');
      for (const fila of data) if (fila && typeof fila === 'object') filas.push(fila);
      pagina = paginaSiguiente(r.headers.get('Link'), inicial, pagina);
    } while (pagina);
    return filas;
  };
}
const motor = motorCompartido.GH_PROGRAMA_PAUTA;
const texto = html => motor.htmlATexto(typeof html === 'string' ? html
  .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '').replace(/<\/(?:td|th)>/gi, ' ') : '');
const titulo = s => texto(s).slice(0, 180);
function emparejar(lista, estado, siglaDeRamo) {
  const ramos = Array.isArray(estado.ramos) ? estado.ramos : [];
  const cursos = lista.flatMap(c => {
    const m = codigoCurso.exec(String(c.course_code || '').trim().toUpperCase());
    return idValido(c.id) ? [{ id: c.id, sigla: m?.[1] || null, seccion: m ? Number(m[2]) : null, nombre: titulo(c.name), usaPesos: c.apply_assignment_group_weights === true }] : [];
  });
  for (const c of cursos) {
    const compatibles = ramos.filter(r => c.sigla && siglaDeRamo(r) === c.sigla && (!r.seccion || Number(r.seccion) === c.seccion));
    const ramo = compatibles.length === 1 && compatibles[0];
    c.emparejado = !!ramo && cursos.filter(otro => otro.sigla === c.sigla && (!ramo.seccion || otro.seccion === c.seccion)).length === 1;
  }
  return cursos;
}
const fecha = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/i.test(s) && Number.isFinite(Date.parse(s));
const enChile = new Intl.DateTimeFormat('es-CL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Santiago' });
function avisos(lista) {
  return lista.filter(a => a.published !== false && a.is_announcement !== false && fecha(a.posted_at) && Date.parse(a.posted_at) <= Date.now()
    && (!a.delayed_post_at || (fecha(a.delayed_post_at) && Date.parse(a.delayed_post_at) <= Date.now())))
    .sort((a,b) => Date.parse(b.posted_at) - Date.parse(a.posted_at)).map(a => ({
      titulo: titulo(a.title), fechaChile: enChile.format(Date.parse(a.posted_at)), texto: texto(a.message).slice(0, 2000),
    }));
}
function notas(lista) {
  return lista.flatMap(a => {
    const s = a.submission;
    if (a.published === false || !s || s.excused || s.workflow_state !== 'graded' || !fecha(s.posted_at) || Date.parse(s.posted_at) > Date.now()) return [];
    const nombre = titulo(a.name), grade = String(s.grade ?? '').trim();
    if (a.grading_type === 'points' && Number.isFinite(s.score) && Number.isFinite(a.points_possible) && a.points_possible > 0)
      return [{ nombre, puntos: s.score, maximo: a.points_possible }];
    if (a.grading_type === 'percent' && /^\d{1,3}([.,]\d+)?%$/.test(grade)) return [{ nombre, porcentaje: grade }];
    if (['letter_grade','gpa_scale'].includes(a.grading_type) && /^[1-7]([.,]\d{1,2})?$/.test(grade) && Number(grade.replace(',','.')) <= 7)
      return [{ nombre, calificacionPublicada: grade, escala: 'Confirmar con el programa antes de proponer una nota.' }];
    return [];
  });
}
function grupos(lista, usaPesos) {
  return lista.map(g => ({
    grupo: titulo(g.name), ponderacion: usaPesos && Number.isFinite(g.group_weight) && g.group_weight >= 0 && g.group_weight <= 100 ? g.group_weight : null,
    evaluaciones: (Array.isArray(g.assignments) ? g.assignments : []).filter(a => a && a.published !== false)
      .map(a => ({ nombre: titulo(a.name), fecha: fecha(a.due_at) ? a.due_at : null })),
  }));
}
// El motor explica la revisión con códigos internos; el agente se los repetiría a la persona.
const porcentaje = n => String(Math.round(n * 100) / 100).replace('.', ',');
const razones = {
  weights_do_not_sum_100: r => 'Los porcentajes del programa suman ' + porcentaje(r.total || 0) + ' %, no 100.',
  duplicate_evaluation_name: () => 'El programa repite evaluaciones.',
  invalid_weight_or_name: () => 'Hay porcentajes o nombres de evaluaciones que no pudimos leer bien.',
  relevant_unparsed_line: () => 'Hay líneas de la sección de evaluación que no pudimos leer.',
};
function motivoLectura(r) {
  if (r.status !== 'needs_review' || !r.reasons.length) return r.motivo;
  const frases = [...new Set(r.reasons.map(c => razones[c]?.(r)
    || 'El programa trae condiciones o alternativas que hay que revisar.'))];
  return frases.join(' ') + ' Revísalo y escribe los porcentajes a mano.';
}
function analizar(contenido, sigla, origen) {
  if (!contenido) return null;
  if (contenido.length > 50000 || contenido.split('\n').length > 600) return { omitido: 'largo' };
  const r = motor.extraerDeTexto(contenido, { encabezadosAmplios: true, courseCode: sigla });
  if (r.reasons.includes('course_code_mismatch')) return { omitido: 'otro_ramo' };
  return { fuente: 'según el programa en Canvas', origen, texto: contenido, lectura: { estado: r.estado, motivo: motivoLectura(r),
    ponderaciones: r.status === 'auto_importable' ? r.filas.map(f => ({ nombre: f.nombre, porcentaje: f.peso })) : [],
    citasParaRevisar: r.complexRuleLines.map(c => c.line) } };
}
async function programaCurso(leer, curso) {
  const html = await leer('programa',curso.id);
  const leido = analizar(texto(html?.syllabus_body), curso.sigla, 'Programa del curso');
  if (leido?.omitido === 'otro_ramo') return { aviso: 'El programa de Canvas parece ser de otro ramo; revísalo en Canvas.' };
  if (leido?.omitido === 'largo') return { aviso: 'El programa escrito en Canvas es demasiado largo para leerlo acá. Pídele a la persona que lo suba en la app (ficha del ramo › Subir programa).' };
  if (leido?.lectura.estado === 'propuesta') return leido;
  if (leido) return { ...leido, aviso: 'Mostramos el texto disponible. No encontramos ponderaciones que se puedan proponer desde el programa.' };
  return { aviso: 'Este curso no tiene el programa escrito en Canvas. Si es un PDF, pídele a la persona que lo suba en GradeHub (ficha del ramo › Subir programa).' };
}
export async function consultarCanvas(nombre, args, tokenMcp, request, env, siglaDeRamo, pedir = fetch) {
  const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 8000);
  try {
    const base = baseCanvas(new URL(request.url),env);
    if (!base) throw new Error('configuración');
    const rpc = async (nombreRpc, argsRpc) => {
      const r = await pedir(base.supabase + '/rest/v1/rpc/' + nombreRpc, { method:'POST', redirect:'manual', signal:corte.signal,
        headers:{ 'Content-Type':'application/json', apikey:base.publicable }, body: JSON.stringify(argsRpc) });
      if (r.status !== 200) { if (r.body) await r.body.cancel(); throw new Error('base'); }
      return leerJson(r, LIMITE, corte.signal);
    };
    const vinculo = { p_token: tokenMcp };
    const estado = await rpc('agente_datos', vinculo);
    if (!estado) return { error: 'Esta conexión ya no es válida: la persona la desconectó o la reemplazó por otra. Para volver a usarla, crea un enlace nuevo en GradeHub, en Perfil › Agentes conectados, y conéctalo de nuevo.' };
    const fila = await leerConexionServidor(env,rpc,'canvas_conexion_agente',vinculo);
    if (!fila) return { error: desconectado };
    const sigla = typeof args.sigla === 'string' && args.sigla.trim().toUpperCase();
    if (Object.keys(args).some(k => k !== 'sigla' || nombre === 'canvas_cursos') || ('sigla' in args && !SIGLA.test(sigla))
      || (!sigla && !['canvas_cursos','canvas_avisos'].includes(nombre))) return { error:'Indica la sigla del ramo tal como aparece en GradeHub.' };
    const token = await descifrarTokenCanvas(fila,await llaveDe(env,fila.llave_version));
    if (!Object.values(HOSTS_CANVAS).includes(fila.host)) throw new Error('conexión');
    const leer = lector(fila.host,token,corte.signal,pedir);
    try {
      const cursos = emparejar(await leer('cursos'),estado,siglaDeRamo);
      let datos;
      if (nombre === 'canvas_cursos') datos = cursos.map(({sigla,seccion,nombre,emparejado}) => ({ sigla,seccion,nombre,emparejado }));
      else {
        const seleccion = cursos.filter(c => (!sigla || c.sigla === sigla) && (c.emparejado || (!sigla && nombre === 'canvas_avisos')));
        if (sigla && seleccion.length !== 1) return { error:'No encontramos un único curso de Canvas emparejado con esa sigla y sección.' };
        if (nombre === 'canvas_avisos') {
          datos = [];
          for (const c of seleccion) datos.push({ ramo:c.nombre, sigla:c.sigla, seccion:c.seccion, avisos:avisos(await leer('avisos',c.id)) });
        } else {
          const c = seleccion[0];
          if (nombre === 'canvas_programa') datos = await programaCurso(leer,c);
          if (nombre === 'canvas_notas') datos = notas(await leer('notas',c.id));
          if (nombre === 'canvas_evaluaciones') datos = grupos(await leer('evaluaciones',c.id),c.usaPesos);
        }
      }
      const salida = JSON.stringify(datos);
      if (corte.signal.aborted || !salida || salida.length > 150000 || [token,tokenMcp,fila.iv,fila.token_cifrado].some(s => salida.includes(s))) throw new Error('respuesta');
      return { fuente: 'Canvas', datos };
    } catch (e) {
      if (!(e instanceof RechazoCanvas) || e.status !== 401) throw e;
      await rpc('canvas_borrar_rechazada_agente', { ...vinculo,p_iv:fila.iv });
      return { error: 'Canvas rechazó el token. Para continuar, conecta Canvas en Ajustes.' };
    }
  } catch { return { error:'No pudimos leer Canvas. Intenta de nuevo o consulta un ramo a la vez.' }; }
  finally { clearTimeout(reloj); }
}
