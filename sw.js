// GradeHub Service Worker
// Estrategia: network-first para HTML (usuario siempre ve la versión más nueva),
// cache-first para assets estáticos (íconos, fuentes).
// Los datos del usuario viven en localStorage + Supabase — el SW solo maneja la app shell.

// Lo sella el deploy con el SHA del commit (.github/workflows/deploy.yml).
// NO lo edites a mano y NO lo vuelvas a convertir en un contador: era una línea
// que todas las ramas escribían a la vez. Seis conflictos, uno publicó un
// service worker con marcadores de conflicto adentro, y la última vez tres PRs
// reclamaron 'gradehub-v73' al mismo tiempo — el segundo y el tercero en
// mergearse habrían publicado sin cambiar el cache, en silencio.
// En local se queda en 'dev': no hay nada que invalidar sirviendo archivos.
const CACHE_NAME = 'gradehub-dev';
const VERSION_SW = CACHE_NAME.replace(/^gradehub-/, '');
const SHELL = [
  '/',
  '/index.html',
  '/preguntas.html',
  '/calculadora.html',
  '/privacidad.html',
  '/data.js?v=__ASSET_VERSION__',
  '/engine.js?v=__ASSET_VERSION__',
  '/app.js?v=__ASSET_VERSION__',
  '/app-session.js?v=__ASSET_VERSION__',
  '/marketplace.js?v=__ASSET_VERSION__',
  '/render-main.js?v=__ASSET_VERSION__',
  '/render-agenda.js?v=__ASSET_VERSION__',
  '/styles.css?v=__ASSET_VERSION__',
  '/manifest.json',
  '/icon.svg',
  '/icon.svg?v=__ASSET_VERSION__',
  '/logo.svg?v=__ASSET_VERSION__',
  '/icon.svg?v=capas-1',
  '/icon-192.png',
  '/icon-192.png?v=__ASSET_VERSION__',
  '/icon-512.png',
];
const PAGINAS = new Set(SHELL.filter(ruta => ruta === '/' || ruta.endsWith('.html')));
const RECURSOS = new Set(SHELL.filter(ruta => !PAGINAS.has(ruta)).map(ruta => ruta.split('?')[0]));
const RECURSOS_ADICIONALES = /^\/(?:mallas-[a-z]+\.js|oferta-[a-z]+\.js|cursos-uc\.js|profesor\.js|wrapped\.js|plan-carrera\.js|festivos\.(?:js|css)|landing-3d\.js|landing\.js|unirse\.js|qr\/qrcode\.js|(?:ocr|pdf|marcas|apple|musica)\/[\w./-]+\.(?:js|mjs|gz|svg|png|m4a))$/;

function puedeGuardar(response) {
  const control = response.headers.get('Cache-Control') || '';
  return !/(?:^|,)\s*(?:private|no-store)\s*(?:[=,]|$)/i.test(control);
}

// Solo informa la versión ya activada. No instala, recarga ni toca datos.
self.addEventListener('message', event => {
  if(event.data?.tipo === 'GH_VERSION' && event.ports?.[0]) {
    event.ports[0].postMessage({version: CACHE_NAME.replace(/^gradehub-/, '')});
  }
});

// ── Assets sellados por contenido ────────────────────────────────────────────
// El deploy pone en cada ?v= un resumen de 10 caracteres del archivo mismo
// (bin/sellar-assets.js). Una URL igual entre dos deploys es el mismo archivo,
// así que la copia del cache anterior sirve tal cual y no se vuelve a bajar.
// Cloudflare ignora ?v=: lo que llega de la red se compara con el resumen
// antes de guardarlo, para que una copia de otro deploy nunca quede guardada
// con una URL que no le corresponde.
const RESUMEN = /^[a-f0-9]{10}$/;
function resumenDe(respuesta) {
  return respuesta.clone().arrayBuffer()
    .then(bytes => crypto.subtle.digest('SHA-256', bytes))
    .then(h => Array.from(new Uint8Array(h).slice(0, 5), b => b.toString(16).padStart(2, '0')).join(''));
}
// true si la respuesta puede guardarse con esta URL.
function guardable(url, respuesta) {
  if (!respuesta || !respuesta.ok || !puedeGuardar(respuesta)) return Promise.resolve(false);
  const v = url.searchParams.get('v');
  if (!v) return Promise.resolve(true);
  if (RESUMEN.test(v)) return resumenDe(respuesta).then(h => h === v).catch(() => false);
  // Archivos que se piden desde JS con la versión del commit (mallas-*.js):
  // valen solo para este deploy, como antes. En local no hay nada sellado.
  return Promise.resolve(VERSION_SW === 'dev' || v === VERSION_SW);
}
function precachear(cache, ruta) {
  const url = new URL(ruta, location.origin);
  const sellado = RESUMEN.test(url.searchParams.get('v') || '');
  // Un asset sellado que ya estaba en un cache anterior es el mismo archivo.
  const previo = sellado ? caches.match(ruta) : Promise.resolve(null);
  return previo.then(copia => {
    if (copia && puedeGuardar(copia)) return cache.put(ruta, copia);
    return fetch(ruta, {cache: 'no-cache', credentials: 'omit'}).then(respuesta =>
      (sellado ? guardable(url, respuesta) : Promise.resolve(respuesta.ok && puedeGuardar(respuesta))).then(ok => {
        if (ok) return cache.put(ruta, respuesta);
        // Llegó un archivo de otro deploy (uno nuevo salió mientras se
        // instalaba). Mejor no instalar que instalar a medias: el SW anterior
        // sigue con su conjunto completo y la próxima revisión trae el sw.js
        // más nuevo. Que Cloudflare cambie los bytes para siempre lo vigila
        // el último paso de deploy.yml.
        throw new Error('precache: ' + ruta + (respuesta.ok ? ' no coincide con su versión' : ' respondió ' + respuesta.status));
      }));
  });
}

// ── INSTALL: precachear la app shell ─────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(SHELL.map(ruta => precachear(cache, ruta))))
      .then(() => self.skipWaiting())
  );
});

// ── ACTIVATE: limpiar caches viejos ──────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// ── FETCH: lógica de respuesta ────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  // cache.put solo acepta GET: un POST reventaba el handler en cada request.
  if (request.method !== 'GET') return;
  if (request.cache === 'no-store' || request.headers.has('Authorization') || request.headers.has('Range')) return;
  const url = new URL(request.url);

  // Requests externos
  if (url.origin !== location.origin) {
    // Resto de externos (Supabase, etc.): pasar sin cachear
    return;
  }

  // Navegación: network-first → usuario siempre ve versión nueva online,
  // y la cacheada offline.
  if (request.mode === 'navigate') {
    const pagina = PAGINAS.has(url.pathname) ? url.pathname : url.pathname + '.html';
    if (!PAGINAS.has(pagina)) return;
    event.respondWith(
      fetch(request)
        .then(response => {
          // Los enlaces llevan parámetros de sesión o invitación. La copia
          // offline se guarda y se sirve siempre desde la ruta pública.
          if (!url.search && response.ok && puedeGuardar(response)) {
            const clone = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, clone)).catch(() => {}));
          }
          return response;
        })
        // Sin red: la app misma es la página offline (lee localStorage).
        // Pages responde /index.html con un 308 a /, así que esa entrada del
        // precache es una redirección, y Chrome no acepta una redirección como
        // respuesta a una navegación: salía el dinosaurio. Se sirve la página
        // pedida o '/', y si la copia vino redirigida se rearma sin la marca.
        .catch(() => caches.match(pagina)
          .then(r => r || caches.match('/'))
          .then(r => r && r.redirected ? new Response(r.body, r) : r))
    );
    return;
  }

  // Assets estáticos: cache-first. Solo se guarda lo que calza con su URL
  // (ver guardable): Cloudflare ignora ?v= y puede responder otro archivo.
  if (!RECURSOS.has(url.pathname) && !RECURSOS_ADICIONALES.test(url.pathname)) return;
  if (url.search && !/^\?v=[\w-]{1,20}$/.test(url.search)) return;
  event.respondWith(
    caches.match(request).then(cached =>
      (cached && puedeGuardar(cached) ? cached : null) || fetch(request).then(response => {
        // La copia se saca ya: cuando termine de revisarse, la página puede
        // haber leído la respuesta y ya no se podría clonar.
        const copia = response.ok ? response.clone() : null;
        event.waitUntil(guardable(url, copia).then(ok => {
          if (ok) return caches.open(CACHE_NAME).then(cache => cache.put(request, copia));
        }).catch(() => {}));
        return response;
      })
    ).catch(() => {})
  );
});
