// Abre GradeHub en un navegador con sesión, nube y teléfono simulados. Nada sale
// a internet: Supabase se reemplaza por `nube()` y todo lo externo se corta.
// Todos los datos son inventados (datos.js).
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const { chromium } = require('playwright');

const UID = '11111111-1111-4111-8111-111111111111';
const TIPOS = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', wasm: 'application/wasm', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2' };

// Sirve la carpeta del repo ya compilada (npm run build).
function servir(raiz) {
  const servidor = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    let archivo = path.join(raiz, p);
    if (!path.extname(archivo) && fs.existsSync(archivo + '.html')) archivo += '.html';
    try {
      const cuerpo = fs.readFileSync(archivo);
      res.writeHead(200, { 'content-type': TIPOS[path.extname(archivo).slice(1)] || 'application/octet-stream' });
      res.end(cuerpo);
    } catch { res.writeHead(404).end(); }
  });
  return new Promise(ok => servidor.listen(0, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + servidor.address().port, cerrar: () => servidor.close() })));
}

// filas: user_ramos por usuario · rpc: respuesta (o función) por nombre · tablas: función por tabla.
const nube = () => ({ filas: {}, rpc: {}, tablas: {} });

// Lo que la página recibe en vez de supabase-js. Cada consulta va a `responder`.
const CLIENTE = `(()=>{
const usuario={id:'${UID}',email:'qa@example.invalid',app_metadata:{provider:'email'},user_metadata:{}};
const sesion={user:usuario,access_token:'x'};
function consulta(tabla){
  const filtros=[];let op='select',val=null,cols='';
  const o=new Proxy({},{get(_,k){
    if(k==='then'){const p=window.__nube({t:'from',tabla,op,val,filtros,cols});return p.then.bind(p);}
    if(['insert','update','upsert','delete'].includes(k))return v=>{op=k;val=v;return o;};
    if(k==='select')return c=>{cols=c||'';return o;};
    return (...a)=>{filtros.push([k,...a]);return o;};
  }});
  return o;
}
window.supabase={createClient:()=>({
  auth:{
    getSession:async()=>({data:{session:sesion},error:null}),getUser:async()=>({data:{user:usuario},error:null}),
    onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null}),
    mfa:{getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:'aal1',nextLevel:'aal1'},error:null}),listFactors:async()=>({data:{totp:[],all:[]},error:null})},
  },
  from:consulta,
  rpc:(n,a)=>{const p=window.__nube({t:'rpc',n,a});return Object.assign(p,{maybeSingle:()=>p,single:()=>p,select:()=>p});},
  functions:{invoke:async()=>({data:null,error:{}})},storage:{from:()=>({})},
  channel:()=>{const c={on:()=>c,subscribe:()=>c,unsubscribe(){}};return c;},removeChannel(){},
})};})();`;

const responder = n => m => {
  if (m.t === 'rpc') {
    const r = n.rpc[m.n];
    return { data: r ? (typeof r === 'function' ? r(m.a) : r) : null, error: null };
  }
  if (m.tabla !== 'user_ramos') {
    const r = n.tablas[m.tabla], una = m.filtros.some(f => /ingle/.test(f[0]));
    return { data: r ? r(m) : una ? null : [], error: null };
  }
  const filtro = k => m.filtros.find(f => f[1] === k) || [];
  const uid = filtro('user_id')[2] || m.val?.user_id, fila = n.filas[uid];
  if (m.op === 'select') return { data: !fila ? null : /_rev/.test(m.cols) ? { rev: fila._rev == null ? null : String(fila._rev) } : { data: structuredClone(fila) }, error: null };
  if (m.op === 'insert' && fila) return { data: null, error: { code: '23505' } };
  if (m.op === 'insert' || m.op === 'upsert') { n.filas[uid] = m.val.data; return { data: null, error: null }; }
  if (m.op === 'update') {
    const rev = filtro('data->>_rev');
    if (!fila || (rev[0] && String(fila._rev ?? null) !== String(rev[2]))) return { data: [], error: null };
    n.filas[uid] = m.val.data;
    return { data: [{ user_id: uid }], error: null };
  }
  return { data: null, error: null };
};

// Hace creer a la página que corre en la app. window.__nat anota lo que pidió al
// teléfono y window.__resp['Plugin.metodo'] cambia una respuesta. No vibra,
// no trae márgenes de pantalla ni teclado: eso solo se ve en el simulador.
function telefono(plataforma) {
  window.__nat = [];
  const base = {
    getLaunchUrl: async () => ({}), checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }),
    getPending: async () => ({ notifications: [] }), getInfo: async () => ({ build: '30', version: '1.0.4' }), schedule: async () => ({ notifications: [] }),
  };
  const plugins = new Proxy({}, { get: (_, plugin) => typeof plugin !== 'string' ? undefined : new Proxy({}, { get: (_, metodo) => metodo === 'then' ? undefined : async (...a) => {
    if (metodo === 'addListener') return { remove() {} };
    window.__nat.push(plugin + '.' + String(metodo));
    const propia = (window.__resp || {})[plugin + '.' + String(metodo)];
    if (propia) return typeof propia === 'function' ? propia(...a) : propia;
    return base[metodo] ? base[metodo](...a) : {};
  } }) });
  window.Capacitor = { getPlatform: () => plataforma, isNativePlatform: () => true, isPluginAvailable: () => true, Plugins: plugins, registerPlugin: n => plugins[n] };
}

// app: null (web) | 'ios' | 'android' · reloj: fecha ISO en que «está» la app ·
// local: claves de localStorage antes de abrir. La página trae `errores`.
async function pagina(navegador, url, n, { ancho = 390, alto = 844, oscuro = false, app = null, reloj = null, escala = 2, local = null, movimiento = false } = {}) {
  const ctx = await navegador.newContext({
    viewport: { width: ancho, height: alto }, deviceScaleFactor: escala, colorScheme: oscuro ? 'dark' : 'light',
    reducedMotion: movimiento ? 'no-preference' : 'reduce', serviceWorkers: 'block', hasTouch: ancho < 800, isMobile: ancho < 800,
    locale: 'es-CL', timezoneId: 'America/Santiago',
    ...(app === 'android' ? { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36' } : {}),
  });
  await ctx.addInitScript({ content: CLIENTE });
  await ctx.exposeFunction('__nube', responder(n));
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (/\/supabase(\.min)?\.js/.test(u)) return r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: CLIENTE });
    return u.startsWith(url) ? r.continue() : r.abort();
  });
  if (app) await ctx.addInitScript(telefono, app);
  if (reloj) await ctx.addInitScript(t => {
    const Real = Date, salto = t - Real.now();
    window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + salto); } static now() { return Real.now() + salto; } };
  }, Date.parse(reloj));
  if (local) await ctx.addInitScript(l => {
    if (localStorage.getItem('__banco')) return;
    for (const k in l) localStorage.setItem(k, l[k]);
    localStorage.setItem('__banco', '1');
  }, local);
  const p = await ctx.newPage();
  p.errores = [];
  p.on('pageerror', e => p.errores.push(String(e.stack || e).slice(0, 300)));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|integrity/.test(m.text())) p.errores.push(m.text().slice(0, 250)); });
  await p.goto(url + '/');
  await p.waitForFunction(() => typeof showTab === 'function' && document.readyState === 'complete');
  await p.waitForTimeout(900);
  return p;
}

// Toca lo que dice `texto` (expresión regular) en la ventana de más arriba.
async function tocar(p, texto, cual = 0) {
  const el = (await p.evaluateHandle(([t, i]) => {
    const re = new RegExp(t, 'i');
    const raiz = [...document.querySelectorAll('.confirm-overlay.open')].pop() || document.querySelector('#modal.open') || document;
    return [...raiz.querySelectorAll('button,a,[role=button],summary,label,[onclick]')].filter(e => {
      const r = e.getBoundingClientRect();
      return r.width && !e.disabled && r.left < innerWidth && r.right > 0 && (re.test(e.innerText || '') || re.test(e.getAttribute('aria-label') || ''));
    })[i] || null;
  }, [texto, cual])).asElement();
  if (!el) throw new Error(`No encuentro «${texto}» en la pantalla`);
  await el.scrollIntoViewIfNeeded();
  await el.click({ timeout: 4000 });
  await p.waitForTimeout(450);
}

module.exports = { UID, servir, nube, pagina, tocar, abrir: () => chromium.launch() };
