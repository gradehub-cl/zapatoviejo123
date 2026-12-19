// OAuth 2.1 del conector MCP (functions/oauth/[[ruta]].js + Bearer en /mcp).
//
// Lo que pide Google para Apps conectadas de Gemini (y usan Claude y ChatGPT):
// descubrimiento, registro dinámico, PKCE S256, refresh sin rotar, 401 con
// WWW-Authenticate en /mcp. Y lo que cuidamos nosotros: el código solo vuelve
// a agentes conocidos, una solicitud alterada no pasa, una llave desconectada
// deja de refrescar, y sin OAUTH_KEY nada cambia para la conexión por URL.
// Todo con llaves y tokens sintéticos.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const esbuild = require('esbuild');
const raiz = path.join(__dirname, '..');

let ok = 0;
const chk = (n, f) => { f(); ok++; console.log('  OK   ' + n); };
const env = { OAUTH_KEY: Buffer.alloc(32, 9).toString('base64') };
const llave = 'c'.repeat(64);
const GOOGLE = 'https://oauth-redirect.googleusercontent.com/r/gradehub-sintetico';
const b64url = b => Buffer.from(b).toString('base64url');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-oauth-'));
  const fetchOriginal = global.fetch;
  try {
    await esbuild.build({ absWorkingDir: raiz, entryPoints: { oauth: 'functions/oauth/[[ruta]].js', mcp: 'functions/mcp/[[ruta]].js' },
      outdir: dir, outExtension: { '.js': '.mjs' }, bundle: true, platform: 'browser', format: 'esm', logLevel: 'silent',
      plugins: [{ name: 'mallas', setup(b) { b.onResolve({ filter: /mallas-datos\.js$/ }, () => ({ path: 'mallas', namespace: 'mallas' })); b.onLoad({ filter: /.*/, namespace: 'mallas' }, () => ({ contents: 'export default {}' })); } }] });
    const oauth = await import(pathToFileURL(path.join(dir, 'oauth.mjs')).href);
    const mcp = await import(pathToFileURL(path.join(dir, 'mcp.mjs')).href);

    let vivas = new Set([llave]);
    global.fetch = async (url, op) => {
      const u = new URL(url);
      assert.equal(u.hostname, 'lsulsnswzesyekpsvlql.supabase.co');
      const { p_token } = JSON.parse(op.body);
      return Response.json(vivas.has(p_token) ? { tenant: 'uc', ramos: [] } : null);
    };
    const llamar = (ruta, init = {}, e = env) => oauth.onRequest({ request: new Request('https://gradehub.cl/oauth/' + ruta, init), params: { ruta: [ruta] }, env: e });
    const postJson = (ruta, cuerpo, headers = {}) => llamar(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(cuerpo) });
    const postForm = (ruta, cuerpo) => llamar(ruta, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(cuerpo).toString() });

    console.log('=== Descubrimiento ===');
    chk('metadatos del servidor de autorización con lo que exige Google', () => {
      const m = JSON.parse(fs.readFileSync(path.join(raiz, '.well-known/oauth-authorization-server'), 'utf8'));
      assert.equal(m.issuer, 'https://gradehub.cl');
      for (const k of ['authorization_endpoint', 'token_endpoint', 'registration_endpoint']) assert.match(m[k], /^https:\/\/gradehub\.cl\/oauth\//);
      assert.deepEqual(m.response_types_supported, ['code']);
      assert.deepEqual(m.code_challenge_methods_supported, ['S256']);
      assert(m.grant_types_supported.includes('refresh_token'));
      const r = JSON.parse(fs.readFileSync(path.join(raiz, '.well-known/oauth-protected-resource'), 'utf8'));
      assert.equal(r.resource, 'https://gradehub.cl/mcp');
      assert.deepEqual(r.authorization_servers, ['https://gradehub.cl']);
      const deploy = fs.readFileSync(path.join(raiz, '.github/workflows/deploy.yml'), 'utf8');
      assert(deploy.includes('.well-known/oauth-authorization-server') && deploy.includes('functions/oauth/[[ruta]].js'));
    });

    console.log('=== Registro dinámico ===');
    { const r = await postJson('registro', { redirect_uris: ['https://atacante.example/cb'], client_name: 'Gemini' });
      assert.equal(r.status, 400); assert.equal((await r.json()).error, 'invalid_redirect_uri');
      const r2 = await postJson('registro', { redirect_uris: ['http://gradehub.cl.atacante.example/cb'] }); assert.equal(r2.status, 400);
      chk('rechaza un redirect_uri que no es de un agente conocido', () => {}); }
    const reg = await postJson('registro', { redirect_uris: [GOOGLE], client_name: 'Google' });
    assert.equal(reg.status, 201);
    const { client_id: clientId, token_endpoint_auth_method } = await reg.json();
    chk('acepta los redirect de Google y entrega client_id público', () => assert.equal(token_endpoint_auth_method, 'none'));
    chk('loopback, Claude y ChatGPT pasan; http fuera de loopback no', () => {
      assert(oauth.destinoPermitido('http://127.0.0.1:33418/callback'));
      assert(oauth.destinoPermitido('https://claude.ai/api/mcp/auth_callback'));
      assert(oauth.destinoPermitido('https://chatgpt.com/connector_platform_oauth_redirect'));
      assert(!oauth.destinoPermitido('http://oauth-redirect.googleusercontent.com/r/x'));
      assert(!oauth.destinoPermitido('https://oauth-redirect.googleusercontent.com.atacante.example/r/x'));
    });

    console.log('=== Autorizar → «Permitir» en la app → código ===');
    const verificador = b64url(crypto.randomBytes(40));
    const challenge = b64url(crypto.createHash('sha256').update(verificador).digest());
    const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: GOOGLE, code_challenge: challenge, code_challenge_method: 'S256', state: 'estado-1' });
    // El enrutador usa params.ruta: se arma igual que Pages.
    const autorizar = qs => oauth.onRequest({ request: new Request('https://gradehub.cl/oauth/autorizar?' + qs), params: { ruta: ['autorizar'] }, env });
    const a = await autorizar(q);
    assert.equal(a.status, 302);
    const conectar = new URL(a.headers.get('location'));
    chk('manda a gradehub.cl/?conectar=… con la solicitud firmada', () => {
      assert.equal(conectar.origin + conectar.pathname, 'https://gradehub.cl/');
      assert.match(conectar.searchParams.get('conectar'), /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    });
    const solicitud = conectar.searchParams.get('conectar');
    chk('el nombre que ve la persona sale del destino (Gemini), no del registro', () => {
      const d = JSON.parse(Buffer.from(solicitud.split('.')[0], 'base64url').toString());
      assert.equal(d.ag, 'Gemini');
    });
    { const sinPkce = new URLSearchParams(q); sinPkce.delete('code_challenge');
      const r = await autorizar(sinPkce); assert.equal(r.status, 302);
      assert.equal(new URL(r.headers.get('location')).searchParams.get('error'), 'invalid_request');
      chk('sin PKCE S256 vuelve con error', () => {}); }
    { const otro = new URLSearchParams(q); otro.set('redirect_uri', 'https://claude.ai/api/mcp/auth_callback');
      const r = await autorizar(otro); assert.equal(r.status, 400);
      chk('un redirect que el cliente no registró no recibe nada', () => {}); }

    const codigoDesde = (cuerpo, origen = 'https://gradehub.cl') => postJson('codigo', cuerpo, origen ? { Origin: origen } : {});
    { const r = await codigoDesde({ solicitud, token: llave }, 'https://atacante.example'); assert.equal(r.status, 403);
      chk('/oauth/codigo solo acepta la propia app', () => {}); }
    { const [c, f] = solicitud.split('.');
      const d = JSON.parse(Buffer.from(c, 'base64url').toString()); d.ru = 'https://claude.ai/api/mcp/auth_callback';
      const r = await codigoDesde({ solicitud: b64url(JSON.stringify(d)) + '.' + f, token: llave }); assert.equal(r.status, 400);
      chk('una solicitud alterada se rechaza', () => {}); }
    { const r = await codigoDesde({ solicitud, cancelar: true });
      const u = new URL((await r.json()).redirect);
      chk('cancelar vuelve con access_denied y el state', () => { assert.equal(u.searchParams.get('error'), 'access_denied'); assert.equal(u.searchParams.get('state'), 'estado-1'); }); }
    const cod = await codigoDesde({ solicitud, token: llave });
    const vuelta = new URL((await cod.json()).redirect);
    const code = vuelta.searchParams.get('code');
    chk('el código vuelve al redirect de Google con state e iss, y no lleva la llave a la vista', () => {
      assert.equal(vuelta.origin + vuelta.pathname, GOOGLE);
      assert.equal(vuelta.searchParams.get('state'), 'estado-1');
      assert.equal(vuelta.searchParams.get('iss'), 'https://gradehub.cl');
      assert(!vuelta.toString().includes(llave));
    });

    console.log('=== Token ===');
    { const r = await postForm('token', { grant_type: 'authorization_code', code, code_verifier: b64url(crypto.randomBytes(40)), client_id: clientId, redirect_uri: GOOGLE });
      assert.equal(r.status, 400); assert.equal((await r.json()).error, 'invalid_grant');
      chk('un code_verifier distinto no canjea', () => {}); }
    { const otroCliente = await (await postJson('registro', { redirect_uris: [GOOGLE] })).json();
      const r = await postForm('token', { grant_type: 'authorization_code', code, code_verifier: verificador, client_id: otroCliente.client_id + 'x' });
      assert.equal(r.status, 401); chk('un client_id falsificado no canjea', () => {}); }
    const tok = await postForm('token', { grant_type: 'authorization_code', code, code_verifier: verificador, client_id: clientId, redirect_uri: GOOGLE });
    assert.equal(tok.status, 200);
    const t = await tok.json();
    chk('entrega Bearer, vencimiento y refresh', () => {
      assert.equal(t.access_token, llave); assert.equal(t.token_type, 'Bearer');
      assert(t.expires_in > 0); assert(t.refresh_token && !t.refresh_token.includes(llave));
    });
    { const basic = 'Basic ' + Buffer.from(encodeURIComponent(clientId) + ':x').toString('base64');
      const r = await llamar('token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: t.refresh_token }).toString() });
      const d = await r.json();
      chk('refresh devuelve la misma llave y el mismo refresh (Google pide no rotar)', () => { assert.equal(r.status, 200); assert.equal(d.access_token, llave); assert.equal(d.refresh_token, t.refresh_token); }); }
    vivas = new Set();
    { const r = await postForm('token', { grant_type: 'refresh_token', refresh_token: t.refresh_token, client_id: clientId });
      assert.equal(r.status, 400); assert.equal((await r.json()).error, 'invalid_grant');
      chk('desconectada en Ajustes, el refresh deja de funcionar', () => {}); }
    vivas = new Set([llave]);

    console.log('=== /mcp con Bearer ===');
    const pedirMcp = (body, headers = {}, ruta = []) => mcp.onRequestPost({ request: new Request('https://gradehub.cl/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }), params: { ruta }, env: {} });
    { const r = await pedirMcp({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
      chk('sin llave: 401 con resource_metadata', () => {
        assert.equal(r.status, 401);
        assert.match(r.headers.get('www-authenticate'), /resource_metadata="https:\/\/gradehub\.cl\/\.well-known\/oauth-protected-resource"/);
      }); }
    { const r = await pedirMcp({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, { Authorization: 'Bearer ' + llave });
      const d = await r.json();
      chk('con Bearer válido lista las herramientas', () => { assert.equal(r.status, 200); assert(d.result.tools.length > 10); }); }
    vivas = new Set();
    { const r = await pedirMcp({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'listar_ramos', arguments: {} } }, { Authorization: 'Bearer ' + llave });
      chk('Bearer desconectado: 401 invalid_token para que el agente pida «Permitir» otra vez', () => {
        assert.equal(r.status, 401); assert.match(r.headers.get('www-authenticate'), /invalid_token/);
      }); }
    { const r = await pedirMcp({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'listar_ramos', arguments: {} } }, {}, [llave]);
      const d = await r.json();
      chk('la URL con llave sigue respondiendo igual que antes', () => { assert.equal(r.status, 200); assert.equal(d.error.code, -32001); }); }

    console.log('=== Sin OAUTH_KEY ===');
    { const r = await oauth.onRequest({ request: new Request('https://gradehub.cl/oauth/registro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ redirect_uris: [GOOGLE] }) }), params: { ruta: ['registro'] }, env: {} });
      chk('responde 503 y no inventa nada', () => assert.equal(r.status, 503)); }

    console.log('=== La app ===');
    chk('la app captura ?conectar, lo saca de la barra y pregunta con «Permitir»', () => {
      const src = fs.readFileSync(path.join(raiz, 'src/app/agentes-conexion.js'), 'utf8');
      assert(src.includes("q.get('conectar')") && src.includes('history.replaceState'));
      assert(src.includes("label:'Permitir'") && src.includes("crear_vinculo_agente"));
      const entrada = fs.readFileSync(path.join(raiz, 'src/app-session/entrada-cuenta.js'), 'utf8');
      assert(entrada.includes('revisarConexionAgentePendiente'));
    });

    console.log(`\n${ok} OK`);
  } catch (e) {
    console.error('  FAIL', e);
    process.exitCode = 1;
  } finally {
    global.fetch = fetchOriginal;
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
