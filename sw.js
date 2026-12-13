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
  if (!respuesta || !respuesta.ok) return Promise.resolve(false);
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
    if (copia) return cache.put(ruta, copia);
    return fetch(ruta, {cache: 'no-cache'}).then(respuesta =>
      (sellado ? guardable(url, respuesta) : Promise.resolve(respuesta.ok)).then(ok => {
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
  const url = new URL(request.url);

  // Requests externos
  if (url.origin !== location.origin) {
    // Resto de externos (Supabase, etc.): pasar sin cachear
    return;
  }

  // Navegación: network-first → usuario siempre ve versión nueva online,
  // y la cacheada offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          return response;
        })
        // Sin red: la app misma es la página offline (lee localStorage).
        // Pages responde /index.html con un 308 a /, así que esa entrada del
        // precache es una redirección, y Chrome no acepta una redirección como
        // respuesta a una navegación: salía el dinosaurio. Se sirve la página
        // pedida o '/', y si la copia vino redirigida se rearma sin la marca.
        .catch(() => caches.match(request)
          .then(r => r || caches.match('/'))
          .then(r => r && r.redirected ? new Response(r.body, r) : r))
    );
    return;
  }

  // Assets estáticos: cache-first. Solo se guarda lo que calza con su URL
  // (ver guardable): Cloudflare ignora ?v= y puede responder otro archivo.
  event.respondWith(
    caches.match(request).then(cached =>
      cached || fetch(request).then(response => {
        // La copia se saca ya: cuando termine de revisarse, la página puede
        // haber leído la respuesta y ya no se podría clonar.
        const copia = response.ok ? response.clone() : null;
        guardable(url, copia).then(ok => {
          if (ok) return caches.open(CACHE_NAME).then(cache => cache.put(request, copia));
        }).catch(() => {});
        return response;
      })
    ).catch(() => {})
  );
});
