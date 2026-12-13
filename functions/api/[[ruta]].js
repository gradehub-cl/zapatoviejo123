// Ruta trampa (honeypot). robots.txt prohíbe /api/ y nada de GradeHub enlaza
// acá: la app habla con Supabase y con /mcp, /ds, /ga y /cal, nunca con /api.
// Quien llega es un bot que ignora robots.txt o que lo leyó para buscar lo
// jugoso. Se registra (supabase/trampas.sql) y recibe programas FALSOS.
//
// No bloquea a nadie ni guarda la IP: Supabase guarda solo una huella con sal.

const SUPABASE_URL = 'https://lsulsnswzesyekpsvlql.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_JwBMAOR7iHW-gcRdLMGrYw_eCOISwqA';

// Ramos inventados (canarios). Si aparecen en otra app, nos rasparon.
export const PROGRAMAS_FALSOS = {
  version: '2026-2',
  programas: [
    { universidad: 'uc', sigla: 'MAT2971', nombre: 'Topología de Redes Difusas',
      evaluaciones: [{ nombre: 'Interrogación 1', peso: 23 }, { nombre: 'Interrogación 2', peso: 23 },
        { nombre: 'Tareas', peso: 17 }, { nombre: 'Examen', peso: 37 }] },
    { universidad: 'fen', sigla: 'ENECO347', nombre: 'Microeconomía de Mercados Lunares',
      evaluaciones: [{ nombre: 'Control 1', peso: 22 }, { nombre: 'Control 2', peso: 22 },
        { nombre: 'Ayudantías', peso: 11 }, { nombre: 'Examen', peso: 45 }] },
  ],
};

export function registrar(request, ruta, pedir = fetch) {
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const cabeceras = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
    'User-Agent': (request.headers.get('User-Agent') || '').slice(0, 300),
  };
  if (/^[0-9a-fA-F:.]{3,64}$/.test(ip)) cabeceras['X-Trampa-IP'] = ip;
  const pais = request.headers.get('CF-IPCountry');
  if (pais && /^[A-Z0-9]{2}$/.test(pais)) cabeceras['CF-IPCountry'] = pais;
  return pedir(`${SUPABASE_URL}/rest/v1/rpc/trampa_registrar`, {
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(5000), headers: cabeceras,
    body: JSON.stringify({ p_tipo: 'ruta_api', p_ruta: ruta.slice(0, 200) }),
  }).then(r => { if (r.body) void r.body.cancel().catch(() => {}); }).catch(() => {});
}

export async function onRequest({ request, waitUntil }, pedir = fetch) {
  const url = new URL(request.url);
  const espera = registrar(request, url.pathname, pedir);
  if (typeof waitUntil === 'function') waitUntil(espera); else await espera;
  return new Response(JSON.stringify(PROGRAMAS_FALSOS), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
