// OAuth 2.1 para conectar agentes a GradeHub sin pegar una URL secreta.
//
// POR QUÉ. Google (Apps conectadas de Gemini), Claude y ChatGPT conectan un
// servidor MCP con UNA dirección pública y un inicio de sesión OAuth: la
// persona aprieta «Permitir» en gradehub.cl y el agente recibe su llave. Hasta
// acá la llave viajaba dentro de la URL (/mcp/<token>), que hay que copiar a
// mano y vale como contraseña. Esa forma sigue funcionando; esta se suma.
//
// SIN TABLAS NUEVAS. La llave que recibe el agente es la misma de siempre: la
// crea crear_vinculo_agente con la sesión de la persona, vence a los 90 días y
// se desconecta en Ajustes › Agentes. Lo que este archivo agrega son sobres
// firmados o cifrados con OAUTH_KEY (32 bytes base64, secreto de Cloudflare):
//   · client_id   — firmado: la lista de redirect_uri que registró el cliente.
//   · solicitud   — firmada: lo que la app necesita para pedir «Permitir».
//   · code        — cifrado: la llave + el code_challenge (PKCE), 5 minutos.
//   · refresh     — cifrado: la llave; al refrescar se comprueba que siga viva.
// Sin OAUTH_KEY todo responde 503 y la conexión por URL sigue igual.
//
// A DÓNDE PUEDE VOLVER EL CÓDIGO. Solo a los agentes conocidos y al propio
// computador (loopback, para Claude Code o Gemini CLI). Un registro dinámico
// abierto con cualquier redirect_uri dejaría a un tercero armar un «Permitir»
// que le entrega la llave de otra persona.

const SUPABASE_URL = 'https://lsulsnswzesyekpsvlql.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_JwBMAOR7iHW-gcRdLMGrYw_eCOISwqA';
export const EMISOR = 'https://gradehub.cl';
const VIDA_SOLICITUD = 15 * 60;
const VIDA_CODIGO = 5 * 60;
const VIDA_ACCESO = 24 * 60 * 60;
const MAX_CUERPO = 16 * 1024;
const TOKEN = /^[0-9a-f]{64}$/;

// Google publica estas seis (developers.google.com/connected-apps/mcp/oauth).
const DESTINOS = [
  { host: /^oauth-redirect(-sandbox|-test)?\.googleusercontent\.com$/, ruta: /^\/[ra]\//, nombre: 'Gemini' },
  { host: /^(claude\.ai|claude\.com)$/, ruta: /^\/api\/mcp\/auth_callback$/, nombre: 'Claude' },
  { host: /^(chatgpt\.com|chat\.openai\.com)$/, ruta: /^\/(connector_platform_oauth_redirect|aip\/[^/]+\/oauth\/callback)$/, nombre: 'ChatGPT' },
];

export function destinoPermitido(uri) {
  let u;
  try { u = new URL(uri); } catch { return null; }
  if (u.username || u.password || u.hash) return null;
  if (u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '[::1]')) {
    return { nombre: 'Agente en tu computador', local: true };
  }
  if (u.protocol !== 'https:' || u.port) return null;
  const d = DESTINOS.find(x => x.host.test(u.hostname) && x.ruta.test(u.pathname));
  return d ? { nombre: d.nombre, local: false } : null;
}

// ─── Sobres ────────────────────────────────────────────────────────────────
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const desdeB64url = texto => {
  if (!/^[A-Za-z0-9_-]+$/.test(texto)) throw new Error('formato');
  const b = texto.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b + '='.repeat((4 - b.length % 4) % 4)), c => c.charCodeAt(0));
};
const utf8 = t => new TextEncoder().encode(t);
const ahora = () => Math.floor(Date.now() / 1000);

function material(env) {
  const k = env && env.OAUTH_KEY;
  if (!/^[A-Za-z0-9+/]{43}=$/.test(k || '')) return null;
  const bytes = Uint8Array.from(atob(k), c => c.charCodeAt(0));
  return bytes.byteLength === 32 ? bytes : null;
}
async function derivar(env, uso, algoritmo, usos) {
  const m = material(env);
  if (!m) throw new SinConfigurar();
  const base = await crypto.subtle.importKey('raw', m, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: utf8('GradeHub/OAuth/v1'), info: utf8(uso) }, base, algoritmo, false, usos);
}
export class SinConfigurar extends Error {}

// Firmado (se puede leer, no falsificar): client_id y solicitud.
export async function firmar(env, tipo, datos) {
  const llave = await derivar(env, 'firma', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign']);
  const cuerpo = b64url(utf8(JSON.stringify({ ...datos, tipo })));
  const firma = await crypto.subtle.sign('HMAC', llave, utf8(cuerpo));
  return cuerpo + '.' + b64url(firma);
}
export async function verificarFirma(env, tipo, sobre) {
  try {
    const [cuerpo, firma, ...resto] = String(sobre || '').split('.');
    if (!cuerpo || !firma || resto.length || cuerpo.length > 4096) return null;
    const llave = await derivar(env, 'firma', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['verify']);
    if (!await crypto.subtle.verify('HMAC', llave, desdeB64url(firma), utf8(cuerpo))) return null;
    const datos = JSON.parse(new TextDecoder().decode(desdeB64url(cuerpo)));
    if (!datos || datos.tipo !== tipo) return null;
    if (datos.exp && datos.exp < ahora()) return null;
    return datos;
  } catch (e) {
    if (e instanceof SinConfigurar) throw e;
    return null;
  }
}

// Cifrado (nadie más lo lee): código y refresh, que llevan la llave adentro.
export async function cifrar(env, tipo, datos) {
  const llave = await derivar(env, 'cifrado', { name: 'AES-GCM', length: 256 }, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8(tipo) }, llave, utf8(JSON.stringify(datos)));
  return b64url(iv) + '.' + b64url(c);
}
export async function descifrar(env, tipo, sobre) {
  try {
    const [iv, c, ...resto] = String(sobre || '').split('.');
    if (!iv || !c || resto.length || c.length > 4096) return null;
    const llave = await derivar(env, 'cifrado', { name: 'AES-GCM', length: 256 }, ['decrypt']);
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: desdeB64url(iv), additionalData: utf8(tipo) }, llave, desdeB64url(c));
    const datos = JSON.parse(new TextDecoder().decode(plano));
    if (datos.exp && datos.exp < ahora()) return null;
    return datos;
  } catch (e) {
    if (e instanceof SinConfigurar) throw e;
    return null;
  }
}

async function pkceS256(verificador) {
  return b64url(await crypto.subtle.digest('SHA-256', utf8(verificador)));
}

// ─── Respuestas ────────────────────────────────────────────────────────────
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
});
const errorOauth = (codigo, descripcion, status = 400, extra = CORS) => json({ error: codigo, error_description: descripcion }, status, extra);
const texto = (mensaje, status = 400) => new Response(mensaje, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
const sinConfigurar = () => errorOauth('temporarily_unavailable', 'La conexión con OAuth aún no está activa en GradeHub.', 503);

function volverCon(redirectUri, params) {
  const u = new URL(redirectUri);
  for (const [k, v] of Object.entries(params)) if (v != null && v !== '') u.searchParams.set(k, v);
  u.searchParams.set('iss', EMISOR);
  return u.toString();
}

async function leerFormulario(request) {
  const largo = Number(request.headers.get('content-length') || 0);
  if (largo > MAX_CUERPO) return null;
  const crudo = await request.text();
  if (crudo.length > MAX_CUERPO) return null;
  const tipo = String(request.headers.get('content-type') || '');
  if (tipo.includes('application/json')) {
    try { const o = JSON.parse(crudo); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
  }
  return Object.fromEntries(new URLSearchParams(crudo));
}

// client_id puede venir en el cuerpo o en Basic (client_secret_basic); el
// secreto se ignora: estos clientes son públicos y PKCE es lo que protege.
function clienteDe(request, cuerpo) {
  const auth = String(request.headers.get('authorization') || '');
  if (/^basic /i.test(auth)) {
    try {
      const [id] = atob(auth.slice(6).trim()).split(':');
      return decodeURIComponent(id);
    } catch { return ''; }
  }
  return String(cuerpo.client_id || '');
}

// ─── Registro dinámico (RFC 7591) ──────────────────────────────────────────
async function registrar(request, env) {
  const cuerpo = await leerFormulario(request);
  if (!cuerpo) return errorOauth('invalid_client_metadata', 'Cuerpo inválido.');
  const uris = Array.isArray(cuerpo.redirect_uris) ? cuerpo.redirect_uris.map(String) : [];
  if (!uris.length || uris.length > 10) return errorOauth('invalid_redirect_uri', 'Indica entre 1 y 10 redirect_uris.');
  const malas = uris.filter(u => !destinoPermitido(u));
  if (malas.length) return errorOauth('invalid_redirect_uri', 'GradeHub solo acepta los agentes conocidos (Gemini, Claude, ChatGPT) o este computador.');
  const nombre = String(cuerpo.client_name || '').slice(0, 60);
  const clientId = await firmar(env, 'cliente', { ru: uris, n: nombre });
  return json({
    client_id: clientId,
    client_id_issued_at: ahora(),
    client_name: nombre || undefined,
    redirect_uris: uris,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  }, 201, CORS);
}

// ─── Autorizar: valida y manda a la app a pedir «Permitir» ─────────────────
async function autorizar(request, env) {
  const q = new URL(request.url).searchParams;
  const clientId = q.get('client_id') || '';
  const redirectUri = q.get('redirect_uri') || '';
  const cliente = await verificarFirma(env, 'cliente', clientId);
  if (!cliente) return texto('Este agente no está registrado en GradeHub. Vuelve a conectarlo desde tu agente.');
  // Con un solo redirect registrado puede omitirse; si viene, tiene que calzar exacto.
  const destino = redirectUri || (cliente.ru.length === 1 ? cliente.ru[0] : '');
  if (!destino || !cliente.ru.includes(destino) || !destinoPermitido(destino)) {
    return texto('La dirección de vuelta no corresponde a este agente.');
  }
  const state = q.get('state') || '';
  const fallar = (error, d) => Response.redirect(volverCon(destino, { error, error_description: d, state }), 302);
  if (q.get('response_type') !== 'code') return fallar('unsupported_response_type', 'Solo se admite response_type=code.');
  const cc = q.get('code_challenge') || '';
  if ((q.get('code_challenge_method') || '') !== 'S256' || !/^[A-Za-z0-9_-]{43,128}$/.test(cc)) {
    return fallar('invalid_request', 'Falta PKCE con S256.');
  }
  if (state.length > 1024) return fallar('invalid_request', 'state demasiado largo.');
  const agente = destinoPermitido(destino);
  const solicitud = await firmar(env, 'solicitud', {
    ci: clientId, ru: destino, cc, st: state,
    // El nombre que ve la persona sale del destino, no del registro: un
    // client_name inventado no puede presentarse como «Gemini».
    ag: agente.local ? (cliente.n ? `${cliente.n} (en tu computador)` : agente.nombre) : agente.nombre,
    exp: ahora() + VIDA_SOLICITUD,
  });
  return Response.redirect(`${EMISOR}/?conectar=${encodeURIComponent(solicitud)}`, 302);
}

// ─── Código: la app (con sesión) entrega la llave recién creada ────────────
async function emitirCodigo(request, env) {
  const origen = request.headers.get('origin');
  if (origen !== new URL(request.url).origin) return json({ error: 'Origen no permitido.' }, 403);
  const cuerpo = await leerFormulario(request);
  if (!cuerpo) return json({ error: 'Cuerpo inválido.' }, 400);
  const solicitud = await verificarFirma(env, 'solicitud', cuerpo.solicitud);
  if (!solicitud || !destinoPermitido(solicitud.ru)) return json({ error: 'La solicitud venció. Vuelve a conectar desde tu agente.' }, 400);
  if (cuerpo.cancelar === true) {
    return json({ redirect: volverCon(solicitud.ru, { error: 'access_denied', error_description: 'La persona no autorizó la conexión.', state: solicitud.st }) });
  }
  const token = String(cuerpo.token || '');
  if (!TOKEN.test(token)) return json({ error: 'Llave inválida.' }, 400);
  const code = await cifrar(env, 'codigo', { t: token, cc: solicitud.cc, ru: solicitud.ru, ci: solicitud.ci, exp: ahora() + VIDA_CODIGO });
  return json({ redirect: volverCon(solicitud.ru, { code, state: solicitud.st }) });
}

function rpcAgenteDatos(token) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/agente_datos`, {
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    body: JSON.stringify({ p_token: token }),
  });
}

// ─── Token ─────────────────────────────────────────────────────────────────
async function token(request, env) {
  const cuerpo = await leerFormulario(request);
  if (!cuerpo) return errorOauth('invalid_request', 'Cuerpo inválido.');
  const clientId = clienteDe(request, cuerpo);
  if (!await verificarFirma(env, 'cliente', clientId)) return errorOauth('invalid_client', 'Cliente desconocido.', 401);

  if (cuerpo.grant_type === 'authorization_code') {
    const datos = await descifrar(env, 'codigo', cuerpo.code);
    if (!datos || datos.ci !== clientId) return errorOauth('invalid_grant', 'El código venció o no es de este agente.');
    if (cuerpo.redirect_uri && cuerpo.redirect_uri !== datos.ru) return errorOauth('invalid_grant', 'redirect_uri no calza.');
    const verificador = String(cuerpo.code_verifier || '');
    if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verificador) || await pkceS256(verificador) !== datos.cc) {
      return errorOauth('invalid_grant', 'code_verifier no calza.');
    }
    return json({
      access_token: datos.t, token_type: 'Bearer', expires_in: VIDA_ACCESO,
      refresh_token: await cifrar(env, 'refresco', { t: datos.t, ci: clientId }),
    }, 200, CORS);
  }

  if (cuerpo.grant_type === 'refresh_token') {
    const datos = await descifrar(env, 'refresco', cuerpo.refresh_token);
    if (!datos || datos.ci !== clientId || !TOKEN.test(datos.t)) return errorOauth('invalid_grant', 'Refresh inválido.');
    // Desconectar en Ajustes o el vencimiento de 90 días cortan acá: el agente
    // tiene que volver a pedir «Permitir».
    let viva = false;
    try { const r = await rpcAgenteDatos(datos.t); viva = r.ok && (await r.json()) != null; } catch { return errorOauth('temporarily_unavailable', 'GradeHub no está disponible.', 503); }
    if (!viva) return errorOauth('invalid_grant', 'Esta conexión ya no es válida. Vuelve a conectar.');
    // Google pide no rotar el refresh: se devuelve el mismo.
    return json({ access_token: datos.t, token_type: 'Bearer', expires_in: VIDA_ACCESO, refresh_token: cuerpo.refresh_token }, 200, CORS);
  }

  return errorOauth('unsupported_grant_type', 'Solo authorization_code y refresh_token.');
}

export async function onRequest({ request, params, env = {} }) {
  const ruta = (params && params.ruta && params.ruta[0]) || '';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  try {
    if (ruta === 'autorizar' && request.method === 'GET') return await autorizar(request, env);
    if (ruta === 'registro' && request.method === 'POST') return await registrar(request, env);
    if (ruta === 'token' && request.method === 'POST') return await token(request, env);
    if (ruta === 'codigo' && request.method === 'POST') return await emitirCodigo(request, env);
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    if (e instanceof SinConfigurar) return sinConfigurar();
    throw e;
  }
}
