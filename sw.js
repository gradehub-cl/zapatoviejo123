// GradeHub Service Worker
// Estrategia: la app (/) abre con la copia guardada y se actualiza por detrás;
// las demás páginas van primero a la red. Cache-first para assets estáticos.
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
// Archivos que se piden desde JS (mallas, catálogos, profesor.js, wrapped.js) y
// el resumen de cada uno: 'mallas-uc.js:0123456789 …'. Lo llena el deploy
// (bin/sellar-assets.js). No se bajan al instalar: solo se conservan los que
// este teléfono ya había usado y no cambiaron.
const DIFERIDOS = '';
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
  // Detienen el primer cuadro y el arranque aunque no haya tema festivo puesto.
  '/festivos.css?v=__ASSET_VERSION__',
  '/festivos.js?v=__ASSET_VERSION__',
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
const RECURSOS_ADICIONALES = /^\/(?:mallas-[a-z]+\.js|oferta-[a-z]+\.js|cursos-uc\.js|profesor\.js|wrapped\.js|plan-carrera\.js|optimizador\.js|lector-horario\.js|hojas\.js|herramientas\.js|peru\.js|festivos\.(?:js|css)|v\/[a-z-]+\.[a-f0-9]{10}\.js|landing-3d\.js|landing\.js|unirse\.js|horario\.js|qr\/qrcode\.js|(?:ocr|pdf|marcas|apple|musica)\/[\w./-]+\.(?:js|mjs|gz|svg|png|m4a))$/;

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
  // Los bundles diferidos llevan el resumen en el nombre: /v/hojas.0123456789.js
  const v = url.searchParams.get('v') || (/^\/v\/[a-z-]+\.([a-f0-9]{10})\.js$/.exec(url.pathname) || [])[1];
  if (!v) return Promise.resolve(true);
  if (RESUMEN.test(v)) return resumenDe(respuesta).then(h => h === v).catch(() => false);
  // Archivos que se piden desde JS con la versión del commit (una página de
  // antes de DIFERIDOS): valen solo para este deploy. En local no hay nada sellado.
  return Promise.resolve(VERSION_SW === 'dev' || v === VERSION_SW);
}
// ── La copia de la app ───────────────────────────────────────────────────────
// Hasta el 2026-12-22 abrir la app esperaba siempre el HTML de la red. Con
// 10-30 deploys al día, ese HTML casi siempre pedía un app.js y un styles.css
// nuevos: había que bajar cientos de KB antes de ver las notas, y con una red
// que no responde no abría nunca. Ahora abre con el conjunto completo que ya
// está en el teléfono; el SW nuevo baja lo suyo por detrás y la próxima vez
// que se abre (o al salir de la app) ya es la versión nueva.
//
// Una copia de más de 3 días no se usa de entrada: quien vuelve después de un
// tiempo espera la red, y la copia queda para cuando no hay.
const COPIA_VIGENTE_MS = 3 * 24 * 60 * 60 * 1000;
const ESPERA_RED_MS = 4000;
function copiaVigente(copia) {
  const fecha = Date.parse(copia.headers.get('Date') || '');
  return fecha > 0 && Date.now() - fecha < COPIA_VIGENTE_MS;
}
// El HTML de la app dice de qué commit es. Guardar el de otro deploy junto a
// los assets de este dejaría un conjunto a medias.
function esDeEstaVersion(respuesta) {
  if (VERSION_SW === 'dev') return Promise.resolve(true);
  return respuesta.clone().text().then(html => html.includes('name="gh-version" content="' + VERSION_SW + '"'));
}
// Una copia redirigida no sirve para navegar: se rearma sin la marca. Pages
// responde /index.html con un 308 a /, y Chrome mostraba el dinosaurio.
function copiaDePagina(pagina) {
  const solo = {cacheName: CACHE_NAME};
  return caches.match(pagina, solo).then(r => r || caches.match('/', solo))
    .then(r => r && r.redirected ? new Response(r.body, r) : r);
}

function precachear(cache, ruta) {
  const url = new URL(ruta, location.origin);
  const sellado = RESUMEN.test(url.searchParams.get('v') || '');
  // Un asset sellado que ya estaba en un cache anterior es el mismo archivo.
  const previo = sellado ? caches.match(ruta) : Promise.resolve(null);
  return previo.then(copia => {
    if (copia && puedeGuardar(copia)) return cache.put(ruta, copia);
    return fetch(ruta, {cache: 'no-cache', credentials: 'omit'}).then(respuesta =>
      (sellado ? guardable(url, respuesta)
        : !respuesta.ok || !puedeGuardar(respuesta) ? Promise.resolve(false)
        : ruta === '/' || ruta === '/index.html' ? esDeEstaVersion(respuesta)
        : Promise.resolve(true)).then(ok => {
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

// Lo que ya se bajó y sigue igual pasa al cache nuevo antes de borrar el viejo:
// si no, cada deploy hacía bajar otra vez el catálogo UC (117 KB) y las mallas.
function conservarDiferidos() {
  const rutas = DIFERIDOS.split(' ').filter(Boolean)
    .flatMap(x => ['/' + x.replace(':', '?v='), '/v/' + x.replace(/^(.+)\.js:(.+)$/, '$1.$2.js')]);
  return caches.open(CACHE_NAME).then(cache => Promise.all(rutas.map(ruta =>
    caches.match(ruta).then(copia => copia && cache.put(ruta, copia)))))
    .catch(() => {}); // sin espacio: se bajan de nuevo al usarlos
}

// ── ACTIVATE: limpiar caches viejos ──────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    conservarDiferidos().then(() => caches.keys())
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

  // Navegación. La app sin parámetros abre con la copia guardada (ver arriba).
  // Recargar a propósito, un enlace con parámetros (invitación, vuelta de
  // Google) y las demás páginas van a la red, y si no responde en 4 s se
  // muestra la copia: la app misma es la página offline (lee localStorage).
  if (request.mode === 'navigate') {
    const pagina = PAGINAS.has(url.pathname) ? url.pathname : url.pathname + '.html';
    if (!PAGINAS.has(pagina)) return;
    const esApp = pagina === '/' || pagina === '/index.html';
    const recarga = request.cache === 'reload' || request.cache === 'no-cache';
    const copia = copiaDePagina(pagina).catch(() => undefined);
    const desdeRed = () => {
      const red = fetch(request).then(response => {
        // Los enlaces llevan parámetros de sesión o invitación. La copia
        // offline se guarda y se sirve siempre desde la ruta pública.
        if (!url.search && response.ok && puedeGuardar(response)) {
          const clone = response.clone();
          event.waitUntil((esApp ? esDeEstaVersion(clone) : Promise.resolve(true))
            .then(ok => ok && caches.open(CACHE_NAME).then(cache => cache.put(request, clone)))
            .catch(() => {}));
        }
        return response;
      });
      let reloj;
      const plazo = new Promise(resolve => { reloj = setTimeout(resolve, ESPERA_RED_MS); });
      return Promise.race([red, plazo])
        .then(r => r || copia.then(c => c || red), () => copia)
        .finally(() => clearTimeout(reloj));
    };
    event.respondWith(copia.then(c =>
      c && esApp && !url.search && !recarga && copiaVigente(c) ? c : desdeRed()));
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
