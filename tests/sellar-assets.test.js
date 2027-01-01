// Caché por contenido (informe web, mejora 16): cada `archivo?v=` lleva un
// resumen de su contenido, así que un deploy no obliga a volver a bajar lo que
// no cambió, y el service worker nunca guarda bytes con una URL ajena.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto, createHash } = require('node:crypto');
const { resumen, sellarTexto, sellarDist } = require('../bin/sellar-assets.js');

const raiz = path.join(__dirname, '..');
let fallos = 0;
async function check(nombre, fn) {
  try { await fn(); console.log('OK ' + nombre); }
  catch (e) { fallos++; console.log('FAIL ' + nombre + '\n  ' + (e && e.stack || e)); }
}

(async () => {
  await check('el resumen es de 10 hex y cambia con el contenido', () => {
    assert.match(resumen(Buffer.from('a')), /^[a-f0-9]{10}$/);
    assert.notEqual(resumen(Buffer.from('a')), resumen(Buffer.from('b')));
    assert.equal(resumen(Buffer.from('a')), createHash('sha256').update('a').digest('hex').slice(0, 10));
  });

  await check('sella cada archivo con su propio resumen y deja el resto igual', () => {
    const bytes = { 'a.js': Buffer.from('uno'), 'b.css': Buffer.from('dos') };
    const { texto } = sellarTexto(`<script src="a.js?v=__ASSET_VERSION__"></script><link href="b.css?v=__ASSET_VERSION__"><img src="/icon.svg?v=capas-1">`, r => bytes[r]);
    assert.ok(texto.includes('a.js?v=' + resumen(bytes['a.js'])));
    assert.ok(texto.includes('b.css?v=' + resumen(bytes['b.css'])));
    assert.ok(texto.includes('icon.svg?v=capas-1'));
  });

  await check('falla si queda un marcador o falta el archivo', () => {
    assert.throws(() => sellarTexto(`x?v=__ASSET_VERSION__ y`, () => Buffer.from('')), /marcador/);
    assert.throws(() => sellarTexto(`"a.js?v=__ASSET_VERSION__"`, () => { throw new Error('ENOENT'); }), /ENOENT/);
    assert.throws(() => sellarTexto(`"../secreto?v=__ASSET_VERSION__"`, () => Buffer.from('')), /sospechosa/);
  });

  await check('sobre una copia real de dist: HTML, precache y calculadora quedan iguales', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-sello-'));
    try {
      const archivos = ['index.html', 'sw.js', 'calculadora.html', 'nota-examen.html', 'promedio.html', 'notas-uc.html', 'notas-uchile.html', 'notas-uai.html', 'notas-uandes.html', 'notas-udd.html', 'notas-udp.html', 'calculadoras.css', 'calculadoras.js', 'data.js', 'engine.js', 'app.js', 'app-session.js', 'marketplace.js', 'render-main.js', 'render-agenda.js', 'styles.css', 'festivos.css', 'pie.css', 'festivos.js', 'landing.js', 'icon.svg', 'icon-192.png', 'logo.svg'];
      archivos.push('mallas-uc.js'); // un archivo diferido, de los que se anotan en gh-diferidos
      for (const f of archivos) fs.copyFileSync(path.join(raiz, f), path.join(dir, f));
      // Lo que hace antes el paso «Sellar cache y versión con el commit».
      const conCommit = () => {
        const p = path.join(dir, 'index.html');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/(?<!\?v=)__ASSET_VERSION__/g, 'abc1234'));
      };
      conCommit();
      const log = console.log; console.log = () => {};
      try { sellarDist(dir); } finally { console.log = log; }
      const index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
      const sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
      const calc = fs.readFileSync(path.join(dir, 'calculadora.html'), 'utf8');
      const h = resumen(fs.readFileSync(path.join(dir, 'app.js')));
      assert.ok(index.includes('app.js?v=' + h));
      assert.ok(sw.includes("'/app.js?v=" + h + "'"));
      assert.ok(calc.includes('/engine.js?v=' + resumen(fs.readFileSync(path.join(dir, 'engine.js')))));
      // La meta y el CACHE_NAME no son de este paso: los sella el commit antes.
      assert.ok(index.includes('name="gh-version" content="abc1234"'));
      assert.ok(sw.includes("'gradehub-dev'"));
      // Un precache al que le falta lo que pide el HTML no se publica.
      fs.writeFileSync(path.join(dir, 'sw.js'), fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8').replace("'/render-agenda.js?v=__ASSET_VERSION__',", ''));
      fs.copyFileSync(path.join(raiz, 'index.html'), path.join(dir, 'index.html'));
      fs.copyFileSync(path.join(raiz, 'calculadora.html'), path.join(dir, 'calculadora.html'));
      conCommit();
      console.log = () => {};
      try { assert.throws(() => sellarDist(dir), /render-agenda\.js/); } finally { console.log = log; }
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });

  // ── El service worker, con caches y red simulados ──────────────────────────
  // La app (/ e /index.html) dice de qué commit es, como la deja el deploy.
  const paginaApp = (version = 'abc1234') => `<meta name="gh-version" content="${version}"/>`;
  const pagina = (ruta, version) => /^\/?(index\.html)?$/.test(ruta) ? paginaApp(version) : 'pagina ' + ruta;
  function respuesta(texto, ok = true) {
    const cuerpo = Buffer.from(texto);
    return {
      ok, status: ok ? 200 : 404, texto, headers: new Headers(),
      clone() { return respuesta(texto, ok); },
      text: async () => texto,
      arrayBuffer: async () => cuerpo.buffer.slice(cuerpo.byteOffset, cuerpo.byteOffset + cuerpo.length),
    };
  }
  function montarSW({ version = 'abc1234', viejos = {}, red = {}, diferidos = '' } = {}) {
    const almacenes = { 'gradehub-viejo': new Map(Object.entries(viejos)) };
    const pedidos = [];
    const caches = {
      open: async n => {
        const m = almacenes[n] || (almacenes[n] = new Map());
        return { put: async (k, r) => { m.set(String(k), r); } };
      },
      match: async k => { for (const m of Object.values(almacenes)) if (m.has(String(k))) return m.get(String(k)); return undefined; },
      keys: async () => Object.keys(almacenes),
      delete: async n => delete almacenes[n],
    };
    const fuente = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8').replace("'gradehub-dev'", `'gradehub-${version}'`).replace("const DIFERIDOS = '';", `const DIFERIDOS = '${diferidos}';`);
    const manejadores = {};
    vm.runInNewContext(fuente, {
      self: { addEventListener: (t, fn) => { manejadores[t] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } },
      caches, crypto: webcrypto, URL, Uint8Array, Array, Promise,
      location: { origin: 'https://gradehub.cl' },
      fetch: async (url) => {
        const ruta = String(url && url.url || url).replace('https://gradehub.cl', '');
        pedidos.push(ruta);
        const base = ruta.split('?')[0];
        return red[base] !== undefined ? respuesta(red[base]) : respuesta(pagina(base, version));
      },
    });
    return { manejadores, almacenes, pedidos, cache: () => almacenes['gradehub-' + version] };
  }
  async function instalar(sw, shell) {
    let espera;
    sw.manejadores.install({ waitUntil: p => { espera = p; } });
    await espera;
  }
  async function pedirAlWorker(sw, url) {
    let respuesta;
    const pendientes = [];
    sw.manejadores.fetch({
      request: { method: 'GET', url, mode: 'no-cors', headers: new Headers(), toString: () => url },
      respondWith: p => { respuesta = p; }, waitUntil: p => pendientes.push(p),
    });
    const r = await respuesta;
    await Promise.all(pendientes);
    return r;
  }
  const sellar = (shellFuente, bytes) => shellFuente.replace(/'\/([\w./-]+)\?v=__ASSET_VERSION__'/g, (_, r) => `'/${r}?v=${resumen(Buffer.from(bytes[r] ?? ''))}'`);

  await check('instalar reutiliza la copia anterior de un archivo que no cambió y baja el resto', async () => {
    const contenidos = { 'data.js': 'datos', 'app.js': 'app nuevo' };
    const hData = resumen(Buffer.from('datos'));
    const original = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
    const reales = {};
    for (const f of ['engine.js', 'app-session.js', 'marketplace.js', 'render-main.js', 'render-agenda.js', 'styles.css', 'festivos.css', 'festivos.js', 'icon.svg', 'logo.svg', 'icon-192.png']) reales[f] = 'contenido ' + f;
    Object.assign(reales, contenidos);
    const fuente = sellar(original, reales);
    const vieja = respuesta('datos'); vieja.marca = 'vieja';
    // Montar con el SHELL sellado.
    const sw2 = (() => {
      const almacenes = { 'gradehub-viejo': new Map([['/data.js?v=' + hData, vieja]]) };
      const pedidos = [];
      const caches = {
        open: async n => { const m = almacenes[n] || (almacenes[n] = new Map()); return { put: async (k, r) => { m.set(String(k), r); } }; },
        match: async k => { for (const m of Object.values(almacenes)) if (m.has(String(k))) return m.get(String(k)); },
        keys: async () => Object.keys(almacenes), delete: async n => delete almacenes[n],
      };
      const man = {};
      vm.runInNewContext(fuente.replace("'gradehub-dev'", "'gradehub-abc1234'"), {
        self: { addEventListener: (t, fn) => { man[t] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } },
        caches, crypto: webcrypto, URL, Uint8Array, Array, Promise, location: { origin: 'https://gradehub.cl' },
        fetch: async url => { const r = String(url); pedidos.push(r); const b = r.split('?')[0].replace(/^\//, ''); return respuesta(reales[b] ?? pagina(b)); },
      });
      return { manejadores: man, almacenes, pedidos };
    })();
    await instalar(sw2);
    const nuevo = sw2.almacenes['gradehub-abc1234'];
    assert.equal(nuevo.get('/data.js?v=' + hData).marca, 'vieja', 'data.js debía salir del cache anterior');
    assert.ok(!sw2.pedidos.some(p => p.startsWith('/data.js')), 'data.js no debía bajarse otra vez');
    assert.ok(sw2.pedidos.some(p => p.startsWith('/app.js?v=')), 'app.js cambió: se baja');
    assert.ok(nuevo.has('/app.js?v=' + resumen(Buffer.from('app nuevo'))));
    assert.ok(sw2.pedidos.includes('/index.html'), 'las páginas se bajan siempre');
  });

  await check('una respuesta que no calza con su resumen no se guarda (ni al instalar ni después)', async () => {
    const sw = montarSW({ red: { '/app.js': 'otro deploy' } });
    const url = '/app.js?v=' + resumen(Buffer.from('lo esperado'));
    const r = await pedirAlWorker(sw, 'https://gradehub.cl' + url);
    assert.equal(r.texto, 'otro deploy', 'igual se entrega a la página');
    assert.ok(!(sw.cache() && sw.cache().has('https://gradehub.cl' + url)) && !(sw.cache() && [...sw.cache().keys()].some(k => String(k).includes('app.js'))), 'no quedó guardada');
  });

  await check('una respuesta que calza con su resumen se guarda', async () => {
    const sw = montarSW({ red: { '/app.js': 'lo esperado' } });
    const url = 'https://gradehub.cl/app.js?v=' + resumen(Buffer.from('lo esperado'));
    await pedirAlWorker(sw, url);
    assert.ok(sw.cache() && sw.cache().size === 1, 'quedó guardada');
  });

  await check('mallas con la versión del commit se guardan solo para ese deploy', async () => {
    const sw = montarSW({ version: 'abc1234', red: { '/mallas-uc.js': 'm' } });
    for (const v of ['abc1234', 'fff0000']) {
      const url = 'https://gradehub.cl/mallas-uc.js?v=' + v;
      await pedirAlWorker(sw, url);
    }
    const claves = [...(sw.cache() || new Map()).keys()].map(String);
    assert.deepEqual(claves.filter(k => k.includes('mallas')), ['https://gradehub.cl/mallas-uc.js?v=abc1234']);
  });

  await check('mallas y catálogo UC piden su propio resumen; sin él, la versión del commit y nunca el resumen de app.js', () => {
    const fuente = fs.readFileSync(path.join(raiz, 'src/app/catalogo-carga.js'), 'utf8');
    const ini = fuente.indexOf('function versionCargaDiferida(archivo){');
    const fin = fuente.indexOf('\n}\n', ini) + 3;
    const correr = (meta, appSrc, lista = '') => vm.runInNewContext(fuente.slice(ini, fin) + ';versionCargaDiferida("mallas-uc.js")', {
      document: { querySelector: sel => sel === 'meta[name="gh-diferidos"]' ? { content: lista } : sel.startsWith('meta') ? (meta === null ? null : { content: meta }) : { src: appSrc } },
    });
    assert.equal(correr('abc1234', 'https://x/app.js?v=0123456789'), '?v=abc1234');
    assert.equal(correr(null, 'https://x/app.js?v=abc1234'), '?v=abc1234', 'HTML viejo: el query de app.js');
    assert.equal(correr('__ASSET_VERSION__', 'https://x/app.js?v=__ASSET_VERSION__'), '?v=__ASSET_VERSION__', 'en local queda el marcador');
    const lista = 'cursos-uc.js:aaaaaaaaaa mallas-uc.js:0011223344';
    assert.equal(correr('abc1234', 'https://x/app.js?v=0123456789', lista), '?v=0011223344', 'el resumen de su contenido');
    assert.equal(correr('abc1234', 'https://x/app.js?v=0123456789', 'mallas-ucn.js:aaaaaaaaaa'), '?v=abc1234', 'fuera de la lista: el commit');
    assert.equal((fuente.match(/\+versionCargaDiferida\((?:archivo|'cursos-uc\.js')\)/g) || []).length, 3, 'mallas, cursos-uc.js y profesor.js la usan con su nombre');
  });

  await check('todo archivo diferido del repo queda en la lista, y la misma va a la página y al SW', () => {
    const { listaDiferidos, anotarDiferidos } = require('../bin/sellar-assets.js');
    const lista = listaDiferidos(fs.readdirSync(raiz), f => fs.readFileSync(path.join(raiz, f)));
    const nombres = lista.split(' ').map(x => x.split(':')[0]);
    const app = fs.readFileSync(path.join(raiz, 'app.js'), 'utf8');
    const pedidos = new Set([...app.matchAll(/'((?:mallas-|oferta-|cursos-|profesor|wrapped)[\w-]*\.js)'/g)].map(m => m[1]));
    assert.ok(pedidos.size > 10);
    for (const p of pedidos) assert.ok(nombres.includes(p), p + ' se bajaría de nuevo en cada deploy');
    const r = anotarDiferidos({ index: fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), sw: fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8') }, lista);
    assert.ok(r.index.includes('name="gh-diferidos" content="' + lista + '"') && r.sw.includes("const DIFERIDOS = '" + lista + "';"));
    assert.throws(() => anotarDiferidos({ index: '', sw: '' }, lista), /gh-diferidos/);
  });

  await check('al activar conserva los diferidos ya bajados que no cambiaron y borra el resto', async () => {
    const h = resumen(Buffer.from('m'));
    const sw = montarSW({ version: 'abc1234', diferidos: 'cursos-uc.js:' + h + ' mallas-uc.js:' + h, viejos: {
      ['/mallas-uc.js?v=' + h]: respuesta('m'), '/profesor.js?v=0000000000': respuesta('viejo'),
    } });
    let espera; sw.manejadores.activate({ waitUntil: p => { espera = p; } }); await espera;
    assert.deepEqual(Object.keys(sw.almacenes), ['gradehub-abc1234']);
    assert.deepEqual([...sw.cache().keys()], ['/mallas-uc.js?v=' + h], 'solo el que ya tenía; no baja los demás');
    assert.deepEqual(sw.pedidos, []);
  });

  await check('un bundle diferido con el resumen en el nombre se guarda solo si calza, y se conserva al activar', async () => {
    const h = resumen(Buffer.from('m')), ruta = '/v/hojas.' + h + '.js';
    let sw = montarSW({ version: 'abc1234', red: { [ruta]: 'm' } });
    await pedirAlWorker(sw, 'https://gradehub.cl' + ruta);
    assert.equal(sw.cache().size, 1);
    sw = montarSW({ version: 'abc1234', red: { [ruta]: 'otro deploy' } });
    await pedirAlWorker(sw, 'https://gradehub.cl' + ruta);
    assert.ok(!sw.cache() || !sw.cache().size);
    sw = montarSW({ version: 'abc1234', diferidos: 'hojas.js:' + h, viejos: { [ruta]: respuesta('m') } });
    let espera; sw.manejadores.activate({ waitUntil: p => { espera = p; } }); await espera;
    assert.deepEqual([...sw.cache().keys()], [ruta]);
  });

  await check('si al instalar llega un archivo de otro deploy, la instalación falla y queda el SW anterior', async () => {
    const original = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
    const fuente = sellar(original, { 'app.js': 'esperado' }).replace("'gradehub-dev'", "'gradehub-abc1234'");
    const man = {};
    const almacenes = {};
    vm.runInNewContext(fuente, {
      self: { addEventListener: (t, fn) => { man[t] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } },
      caches: { open: async n => { const m = almacenes[n] || (almacenes[n] = new Map()); return { put: async (k, r) => m.set(String(k), r) }; }, match: async () => undefined },
      crypto: webcrypto, URL, Uint8Array, Array, Promise, location: { origin: 'https://gradehub.cl' },
      fetch: async url => respuesta(String(url).startsWith('/app.js') ? 'otro deploy' : /^\/(index\.html)?$/.test(url) ? paginaApp() : ''),
    });
    let espera; man.install({ waitUntil: p => { espera = p; } });
    await assert.rejects(espera, /app\.js/);
  });

  if (fallos) { console.log(fallos + ' fallaron'); process.exit(1); }
})();
