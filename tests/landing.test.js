// La landing (2026-12-11) se pone delante del login solo para quien llega por
// primera vez a gradehub.cl en el navegador. Este test revienta si empieza a
// tapar la app a quien ya tiene sesión, a la app nativa o a un link especial.
const fs = require('fs'), vm = require('vm');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const html = leer('index.html'), css = leer('styles.css'), arranque = leer('src/app-session/arranque.js');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const decide = html.match(/<script>(try\{\(function\(d\)\{if\(d\.classList\.contains\('app-nativa'\)\)[\s\S]*?)<\/script>/);
chk('hay un script en <head> que decide antes de pintar', !!decide && html.indexOf(decide[0]) < html.indexOf('<body>'));
function correr({ ruta = '/', query = '', hash = '', ls = {}, nativa = false, standalone = false, sinStorage = false } = {}) {
  const clases = new Set(nativa ? ['app-nativa'] : []);
  const claves = Object.keys(ls);
  const ctx = {
    document: { documentElement: { classList: { contains: c => clases.has(c), add: c => clases.add(c) } } },
    location: { pathname: ruta, search: query, hash },
    URLSearchParams,
    navigator: { standalone: false },
    matchMedia: q => ({ matches: standalone && /standalone/.test(q) }),
  };
  ctx.window = ctx;
  if (sinStorage) Object.defineProperty(ctx, 'localStorage', { get() { throw new Error('bloqueado'); } });
  else ctx.localStorage = { length: claves.length, key: i => claves[i] };
  vm.runInNewContext(decide[1], ctx);
  return clases.has('landing');
}
const sesion = { 'sb-lsulsnswzesyekpsvlql-auth-token': '{}' };
chk('primera visita a la raíz: landing', correr() === true);
chk('con campaña (utm, Instagram): landing', correr({ query: '?utm_source=qr&fbclid=x&igshid=y' }) === true);
chk('con sesión guardada: nunca', correr({ ls: sesion }) === false);
chk('si ya entró antes en este equipo: directo al login', correr({ ls: { gradehub_ultimo_login: 'google' } }) === false);
chk('en la app nativa (Android carga gradehub.cl): nunca', correr({ nativa: true }) === false);
chk('instalada como app en la pantalla de inicio: nunca', correr({ standalone: true }) === false);
chk('link de amigo (?amigo=): nunca', correr({ query: '?amigo=sofi' }) === false);
chk('vuelta de OAuth (?code=): nunca', correr({ query: '?code=abc' }) === false);
chk('recuperación de clave (#…): nunca', correr({ hash: '#access_token=x&type=recovery' }) === false);
chk('otras páginas: nunca', correr({ ruta: '/calculadora' }) === false);
chk('si el navegador bloquea localStorage: no se arriesga', correr({ sinStorage: true }) === false);

chk('la landing parte oculta y solo html.landing la muestra', /#landing\{display:none\}/.test(css) && /html\.landing #landing\{display:block;/.test(css));
chk('trae botones «Entrar» que llevan al login', (html.match(/data-lp-entrar/g) || []).length >= 3 && /raiz\.classList\.remove\('landing'\)/.test(html));
chk('con sesión, el arranque la quita igual', /currentUser=session\.user;[\s\S]{0,300}quitarLanding\(\)/.test(arranque));
chk('la recuperación de clave también la quita', /PASSWORD_RECOVERY'\)\{\n\s*quitarLanding\(\)/.test(arranque) && /function quitarLanding\(\)\{try\{document\.documentElement\.classList\.remove\('landing'\)/.test(arranque));
// El script de la landing vive en landing.js: index.html se baja en cada
// apertura y solo quien ve la landing lo necesita.
const js = leer('landing.js');
let compila = true; try { new vm.Script(js); } catch (e) { compila = false; }
chk('el script de la landing compila', js.length > 1000 && compila);
chk('index.html ya no trae el script de la landing en línea', !html.includes('lp.querySelectorAll(\'[data-lp-entrar]\')') && !/rpc\('estadisticas_publicas'\)/.test(html));
chk('sigue envuelto en una función (ningún nombre al ámbito global)', /^\(function\(\)\{$/m.test(js) && /\n\}\)\(\);\s*$/.test(js));
const cargador = (html.match(/<script>\n\/\/ La landing vive en landing\.js[\s\S]*?<\/script>/) || [''])[0];
function cargar(clases, falla) {
  const pedidos = [], quitadas = [];
  const raiz = { classList: { contains: c => clases.includes(c), remove: c => quitadas.push(c) } };
  const ctx = {
    document: { documentElement: raiz, createElement: () => ({}), body: { appendChild: s => pedidos.push(s) }, addEventListener() {}, querySelectorAll: () => [] },
    setTimeout() {},
  };
  vm.runInNewContext(cargador.replace(/^<script>|<\/script>$/g, ''), ctx);
  if (falla && pedidos[0]) pedidos[0].onerror();
  return { pedidos: pedidos.map(s => s.src), quitadas };
}
chk('el cargador pide landing.js solo con html.landing', !!cargador && cargar(['landing']).pedidos.join() === 'landing.js?v=__ASSET_VERSION__' && cargar([]).pedidos.length === 0 && cargar(['app-nativa']).pedidos.length === 0);
chk('si landing.js no llega, se cae al login', cargar(['landing'], true).quitadas.includes('landing'));
chk('<head> lo pide antes solo cuando decide mostrar la landing', /d\.classList\.add\('landing'\);try\{[^}]*rel='preload'[^}]*as='script'[^}]*'landing\.js\?v=__ASSET_VERSION__'/.test(decide[1]));
chk('el service worker guarda la copia versionada', /RECURSOS_ADICIONALES = [^\n]*landing\\\.js/.test(leer('sw.js')));
chk('el deploy publica landing.js', /^\s*landing-3d\.js landing\.js$/m.test(leer('.github/workflows/deploy.yml')));
chk('las cifras salen de la misma RPC pública y con el mínimo de cuentas', /rpc\('estadisticas_publicas'\)/.test(js) && /Number\(d\.cuentas\)>=100/.test(js));
chk('las cifras parten ocultas (si la RPC falla no queda una banda vacía)', /id="lp-vivo" hidden/.test(html) && /#landing \.lp-vivo\[hidden\]\{display:none\}/.test(css));
chk('respeta reducir movimiento', /#landing[^{]*prefers-reduced-motion|prefers-reduced-motion:reduce\)\{#landing/.test(css) && /prefers-reduced-motion: reduce/.test(js));
chk('tiendas con sus enlaces oficiales', /apps\.apple\.com\/cl\/app\/id6834207639/.test(html) && /id=cl\.gradehub\.app/.test(html));

// Después de entrar, #lp-escena queda oculta (0×0) pero el `resize` sigue
// escuchando: un lienzo de tamaño cero hace lanzar a drawImage. Se corre el
// bloque del lienzo de landing.js con un DOM falso que lanza igual que Chrome.
const lienzo = (js.match(/\nconst esc=document\.getElementById\('lp-escena'\)[\s\S]*?window\.addEventListener\('resize',[^\n]*\n/) || [''])[0];
function escena() {
  const medida = { width: 375, height: 420 }, oyentes = [], dibujos = [];
  const lienzoFalso = nombre => {
    const cv = { width: 0, height: 0 }, nada = () => {};
    const c = new Proxy({ drawImage(o) { if (!o.width || !o.height) throw new Error('InvalidStateError: lienzo de tamaño cero'); dibujos.push(nombre + ' ' + o.width + 'x' + o.height); } }, { get: (t, k) => k in t ? t[k] : nada, set: () => true });
    cv.getContext = () => c;
    return cv;
  };
  const ids = { 'lp-escena': { getBoundingClientRect: () => ({ ...medida }) }, 'lp-lienzo': lienzoFalso('cv'), 'lp-aro': { style: {} }, 'lp-pista': { style: {}, querySelector: () => ({}) } };
  const ctx = { document: { getElementById: id => ids[id], createElement: () => lienzoFalso('buf') }, performance: { now: () => 0 }, matchMedia: () => ({ matches: false }), devicePixelRatio: 1, reduce: false, addEventListener: (t, f) => { if (t === 'resize') oyentes.push(f); } };
  ctx.window = ctx;
  vm.runInNewContext(lienzo + '}', ctx);
  return { medida, dibujos, cv: ids['lp-lienzo'], resize() { try { oyentes.forEach(f => f()); return true; } catch (e) { return false; } } };
}
chk('el bloque del lienzo se deja correr aparte', !!lienzo);
if (lienzo) {
  const e = escena();
  chk('con la portada a la vista dibuja el Excel a su ancho', e.cv.width === 375 && e.dibujos.length === 1);
  e.medida.width = 0; e.medida.height = 0;
  chk('portada oculta (0×0): el resize no lanza ni deja el lienzo en cero', e.resize() === true && e.cv.width === 375 && e.dibujos.length === 1);
  e.medida.width = 1280; e.medida.height = 420;
  chk('si la portada vuelve, el siguiente resize redibuja al ancho nuevo', e.resize() === true && e.cv.width === 1280 && e.dibujos.length === 2);
}

// El login espera detrás de la portada: mientras no se ve, no recibe foco.
chk('la app queda oculta para teclado y lectores mientras está la portada', /html\.landing \.app\{visibility:hidden\}/.test(css));
// Las cifras de ejemplo tienen que ser posibles: si vas sobre 4,0 no te pueden
// pedir más de 4,0 (ni al revés), y lo que mueve el promedio suma cero.
{
  const num = t => +t.replace('−', '-').replace('+', '').replace(',', '.');
  const portada = html;
  const prios = portada.split('class="lp-sprio"').slice(1).map(x => [num(x.match(/Vas (\d,\d)/)[1]), num(x.match(/<b>(\d,\d)<\/b><small>/)[1])]);
  chk('prioridades de ejemplo: hay dos y son posibles', prios.length === 2 && prios.every(([va, pide]) => (va - 4) * (pide - 4) <= 0));
  const mueve = [...portada.matchAll(/class="lp-(?:mas|menos)">([+−]\d,\d\d)/g)].map(m => num(m[1]));
  chk('«Qué mueve tu promedio» suma cero', mueve.length === 5 && Math.abs(mueve.reduce((a, b) => a + b, 0)) < 0.005);
}

// «Arma tu próximo horario»: el ejemplo busca de verdad. Nunca muestra dos clases
// a la misma hora, cumple lo que se pide y siempre queda salida si algo se llena.
{
  const js = leer('landing.js'), a = js.indexOf('const ARMA=['), b = js.indexOf('function pintarArma');
  const { ARMA, armarDemo } = vm.runInNewContext('(()=>{' + js.slice(a, b) + 'return{ARMA,armarDemo}})()', { DIAS: [1, 2, 3, 4, 5], document: { getElementById() {} } });
  const nada = [-1, -1, -1, -1], pide = (...p) => armarDemo(new Set(p), nada);
  chk('horario de ejemplo: cada preferencia se cumple', pide('viernes').viernes && pide('tarde').entra > 0 && pide('viernes', 'tarde').viernes && pide('viernes', 'tarde').entra > 0 && pide('viernes', 'ventanas').ventanas < pide('viernes').ventanas);
  chk('horario de ejemplo: pedir viernes libre cambia algo', !pide().viernes);
  let malos = 0;
  for (let p = 0; p < 8; p++) for (let x = 0; x < 256; x++) {
    const llena = nada.map((_, i) => (x >> 2 * i & 3) - 1), r = armarDemo(new Set(['viernes', 'tarde', 'ventanas'].filter((_, i) => p >> i & 1)), llena);
    const usados = r ? [].concat(...r.sec.map((j, i) => ARMA[i].sec[j])) : [];
    if (!r || new Set(usados).size !== usados.length || r.sec.some((j, i) => j === llena[i])) malos++;
  }
  chk('horario de ejemplo: sin topes ni secciones llenas en los 2.048 casos', malos === 0);
}

console.log(`\n${ok} ok, ${fail} fail`);
if (fail) process.exit(1);
