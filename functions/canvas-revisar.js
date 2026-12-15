// Aviso de notas nuevas de Canvas (Lucas, 2026-12-15). pg_cron llama acá cada
// 20 segundos con un secreto (supabase/canvas_aviso_notas.sql). Se toma un lote
// de personas con el aviso prendido, se descifra su token con la llave que vive
// solo en Cloudflare, se leen en Canvas sus últimas notas publicadas y se
// devuelve a la base qué tareas son nuevas y el texto del aviso. Nunca se
// guarda ni se registra una nota, un token o un nombre.
import { baseCanvas, leerJson, llaveDe, descifrarTokenCanvas, pruebaLectura } from './canvas-conexion.js';
import { notasPublicadas, revisarNuevas, textoAviso } from './canvas-aviso-notas.js';

const LOTE = 20, PLAZO_REVISAR_MS = 20000, MAX_NOTAS = 512 * 1024, MAX_CURSOS = 256 * 1024, MAX_RPC = 256 * 1024;
const responder = (valor, status = 200) => new Response(JSON.stringify(valor), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

// Iguales en tiempo constante (el largo no es secreto).
function iguales(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

async function leerCanvas(pedir, url, token, limite, signal) {
  const r = await pedir(url, { method: 'GET', redirect: 'manual', cache: 'no-store', signal,
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
  if (r.status !== 200) { if (r.body) await r.body.cancel(); return { status: r.status }; }
  return { status: 200, datos: await leerJson(r, limite, signal) };
}

// Una persona: nunca lanza; devuelve lo que se guarda o null si hay que
// reintentar en la próxima vuelta (Canvas caído, plazo).
export async function revisarPersona(fila, env, pedir, signal) {
  const token = await descifrarTokenCanvas(fila, await llaveDe(env, fila.llave_version));
  const notas = new URL('/api/v1/users/self/graded_submissions', fila.host);
  notas.search = new URLSearchParams([['only_current_enrollment', 'true'], ['only_published_assignments', 'true'],
    ['include[]', 'assignment'], ['per_page', '20']]).toString();
  const r = await leerCanvas(pedir, notas.href, token, MAX_NOTAS, signal);
  if (r.status === 401) {
    // 401 también puede ser un permiso puntual: se confirma con users/self.
    const yo = await leerCanvas(pedir, new URL('/api/v1/users/self', fila.host).href, token, 64 * 1024, signal);
    return yo.status === 401 ? { user_id: fila.user_id, rechazado: true } : null;
  }
  if (r.status !== 200 || !Array.isArray(r.datos)) return null;
  const { nuevas, vistos } = revisarNuevas(notasPublicadas(r.datos), fila.vistos);
  const resultado = { user_id: fila.user_id, vistos };
  // La primera revisión solo aprende qué notas hay: no avisa las de antes.
  if (!fila.base || !nuevas.length) return resultado;
  const cursos = {};
  const c = await leerCanvas(pedir, new URL('/api/v1/courses?enrollment_state=active&per_page=50', fila.host).href, token, MAX_CURSOS, signal).catch(() => null);
  for (const curso of c && Array.isArray(c.datos) ? c.datos : []) if (Number.isSafeInteger(curso?.id) && typeof curso.name === 'string') cursos[curso.id] = curso.name;
  return { ...resultado, ...textoAviso(nuevas, cursos) };
}

export async function revisarCanvas(request, env, pedir = fetch) {
  if (request.method !== 'POST') return responder({ error: 'método' }, 405);
  const secreto = request.headers.get('X-Canvas-Secreto') || '';
  if (!env.CANVAS_REVISAR_SECRETO || env.CANVAS_REVISAR_SECRETO.length < 32 || !iguales(secreto, env.CANVAS_REVISAR_SECRETO)) return responder({ error: 'no autorizado' }, 401);
  const base = baseCanvas(new URL(request.url), env);
  if (!base) return responder({ error: 'no disponible' }, 503);
  const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), PLAZO_REVISAR_MS);
  const rpc = async (nombre, cuerpo) => {
    const r = await pedir(base.supabase + '/rest/v1/rpc/' + nombre, { method: 'POST', redirect: 'manual', signal: corte.signal,
      headers: { 'Content-Type': 'application/json', apikey: base.publicable },
      body: JSON.stringify({ p_secreto: secreto, ...cuerpo }) });
    if (r.status !== 200) { if (r.body) await r.body.cancel(); throw new Error('base'); }
    return leerJson(r, MAX_RPC, corte.signal);
  };
  try {
    const lote = await rpc('canvas_aviso_lote', { p_limite: LOTE });
    if (!Array.isArray(lote) || !lote.length) return responder({ revisadas: 0 });
    const pruebas = [];
    for (const f of lote) pruebas.push({ user_id: f.user_id, prueba: await pruebaLectura(env, f.user_id, f.llave_version) });
    const filas = await rpc('canvas_aviso_leer', { p_filas: pruebas });
    const resultados = (await Promise.all((Array.isArray(filas) ? filas : []).map(f =>
      revisarPersona(f, env, pedir, corte.signal).catch(() => null)))).filter(Boolean);
    const avisos = resultados.length ? await rpc('canvas_aviso_guardar', { p_resultados: resultados }) : 0;
    return responder({ revisadas: resultados.length, avisos });
  } catch {
    return responder({ error: corte.signal.aborted ? 'plazo' : 'no se pudo' }, 503);
  } finally { clearTimeout(reloj); }
}
export async function onRequest({ request, env }) { return revisarCanvas(request, env); }
