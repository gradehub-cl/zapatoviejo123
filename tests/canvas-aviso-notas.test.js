// Aviso de notas nuevas de Canvas (Lucas, 2026-12-15): lo revisa el servidor.
// Canvas simulado + RPC reales en Postgres local. Solo datos sintéticos.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const { webcrypto } = require('node:crypto'), { PGlite } = require('@electric-sql/pglite');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let ok = 0; const chk = (n, c) => { assert.ok(c, n); ok++; console.log('  OK   ' + n); };
const A = '00000000-0000-0000-0000-000000000001', B = '00000000-0000-0000-0000-000000000002';
const TOKEN = '123~' + 'A'.repeat(24), SECRETO = 's'.repeat(40), HOST = 'https://cursos.canvas.uc.cl';
const env = { CANVAS_TOKEN_KEY: Buffer.alloc(32, 37).toString('base64'), CANVAS_REVISAR_SECRETO: SECRETO };
const json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json' } });
const sinExport = f => leer(f).replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '');

(async () => { try {
  const ctx = vm.createContext({ Response, Request, URL, URLSearchParams, Uint8Array, TextEncoder, TextDecoder, AbortController,
    setTimeout, clearTimeout, atob, btoa, crypto: webcrypto, fetch: () => { throw new Error('red prohibida'); } });
  vm.runInContext(sinExport('functions/canvas-conexion.js') + sinExport('functions/canvas-aviso-notas.js') + sinExport('functions/canvas-revisar.js'), ctx);
  const f = n => vm.runInContext(n, ctx);

  console.log('=== Qué es nuevo y qué dice el aviso ===');
  const fila = (id, extra = {}) => ({ assignment_id: id, workflow_state: 'graded', score: 5.5, grade: '5.5', posted_at: '2026-12-15T12:00:00Z',
    assignment: { course_id: 7, name: 'Interrogación ' + id, description: '<p>larga</p>' }, ...extra });
  const pub = f('notasPublicadas')([fila(1), fila(2, { posted_at: null, score: null, grade: null }), fila(3, { excused: true }),
    fila(4, { workflow_state: 'submitted' }), fila(5, { score: null, grade: 'A' }), fila(1)]);
  chk('solo las notas visibles y publicadas, sin repetir', JSON.stringify(pub.map(n => n.tarea)) === '[1,5]');
  const { nuevas, vistos } = f('revisarNuevas')(pub, [1]);
  chk('nueva = no vista antes', nuevas.length === 1 && nuevas[0].tarea === 5 && JSON.stringify(vistos) === '[1,5]');
  chk('recuerda como máximo 400', f('revisarNuevas')([{ tarea: 9999 }], Array.from({ length: 400 }, (_, i) => i + 1)).vistos.length === 400);
  const uno = f('textoAviso')([{ tarea: 5, curso: 7, nombre: 'Interrogación 2' }], { 7: 'Cálculo sintético' });
  chk('una nota: ramo y evaluación, nunca la nota', uno.titulo === 'Salió una nota en Cálculo sintético' && /^Interrogación 2\. Tócala/.test(uno.cuerpo) && !/5[.,]5/.test(uno.titulo + uno.cuerpo));
  const varias = f('textoAviso')([1, 2, 3, 4].map(t => ({ tarea: t, curso: t, nombre: 'x' })), { 1: 'Uno', 2: 'Dos', 3: 'Tres', 4: 'Cuatro' });
  chk('varias: cuántas y en qué ramos, y cabe en la cola', varias.titulo === '4 notas nuevas en Canvas' && /En Uno, Dos y 2 ramos más\./.test(varias.cuerpo) && varias.cuerpo.length <= 200);
  chk('sin nombre del curso igual se entiende', f('textoAviso')([{ tarea: 1, curso: 0, nombre: '' }], {}).titulo === 'Salió una nota en Canvas');

  console.log('\n=== La base ===');
  const db = new PGlite(), q = async (s, p = []) => (await db.query(s, p)).rows;
  const como = async (rol, usuario, sql, params = []) => {
    await q("select set_config('request.jwt.claim.sub',$1,false)", [usuario || '']);
    await db.exec('set role ' + rol);
    try { return await q(sql, params); } finally { await db.exec('reset role'); }
  };
  const falla = async (...a) => { try { await como(...a); return false; } catch { return true; } };
  await db.exec(leer('bin/supabase-stubs.sql'));
  await db.exec(`create schema vault; create table vault.decrypted_secrets(name text, decrypted_secret text);
    create schema net; create table net.llamadas(url text, headers jsonb);
    create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds int) returns bigint language sql as $$ insert into net.llamadas values(url, headers); select 1::bigint $$;`);
  await db.exec(leer('supabase/agente_mcp.sql'));
  await db.exec(leer('supabase/canvas_conexion.sql'));
  await db.exec(leer('supabase/amigos_avisos.sql').match(/create table if not exists public\.avisos_salientes \([\s\S]*?\n\);/)[0]);
  await db.exec(leer('supabase/canvas_aviso_notas.sql'));
  await db.exec(leer('supabase/canvas_aviso_notas.sql'));
  chk('reaplicable', true);
  await q('insert into auth.users(id) values($1),($2)', [A, B]);
  for (const t of ['canvas_conexiones', 'canvas_dispositivos']) {
    chk(t + ': RLS y sin acceso directo', (await q(`select relrowsecurity r from pg_class where oid='public.${t}'::regclass`))[0].r
      && (await q(`select count(*)::int n from pg_policy where polrelid='public.${t}'::regclass`))[0].n === 0
      && !(await q(`select has_table_privilege('anon','public.${t}','SELECT') a, has_table_privilege('authenticated','public.${t}','SELECT') b`)).some(r => r.a || r.b));
  }
  chk('canvas_dispositivos se borra con la cuenta', /on delete cascade/i.test(leer('supabase/canvas_aviso_notas.sql').match(/create table if not exists public\.canvas_dispositivos[\s\S]*?\);/)[0]));

  // A conecta Canvas solo para el aviso (como lo haría canvas-conexion.js).
  const guardar = async (usuario, uso, tenia) => {
    const venceA = new Date(Date.now() + 80 * 864e5).toISOString(), llave = await f('llaveDe')(env, 1);
    const c = await f('cifrarTokenCanvas')(TOKEN, usuario, venceA, llave, 1, HOST);
    const prueba = await f('pruebaLectura')(env, usuario, 1);
    const huella = Buffer.from(await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(prueba))).toString('hex');
    await como('authenticated', usuario, 'select public.guardar_canvas_conexion($1,$2,$3,$4,$5,$6)', [HOST, c.token_cifrado, c.iv, venceA, '1', huella]);
    await como('authenticated', usuario, 'select public.canvas_conexion_uso($1,$2)', [uso, tenia]);
  };
  await guardar(A, 'aviso', false);
  let c = (await q('select * from canvas_conexiones where user_id=$1', [A]))[0];
  chk('una conexión solo para el aviso no es del agente', c.aviso && !c.agente);
  await q("insert into agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day')", [A, 'a'.repeat(64)]);
  chk('el agente no la ve', (await como('anon', null, 'select public.canvas_conexion_agente($1) v', ['a'.repeat(64)]))[0].v === null);
  chk('Ajustes › Agentes la ve como no del agente', (await como('authenticated', A, 'select public.canvas_conexion_mia() v'))[0].v.agente === false);
  await como('authenticated', A, 'select public.canvas_aviso_dispositivo($1)', ['d'.repeat(64)]);
  chk('estado para la app, sin token', JSON.stringify(Object.keys((await como('authenticated', A, 'select public.canvas_aviso_estado() v'))[0].v).sort()) === '["activo","vence"]');

  console.log('\n=== gradehub.cl/canvas-revisar ===');
  let canvas = [fila(1)], selfStatus = 200, notasStatus = 200;
  const llamadas = [];
  const pedir = async (url, opt) => {
    llamadas.push(url);
    assert.equal(opt.redirect, 'manual'); assert(opt.signal);
    if (url.includes('/rest/v1/rpc/')) {
      const nombre = url.split('/').pop(), args = JSON.parse(opt.body);
      assert(!opt.headers.Authorization, 'sin sesión: solo la clave publicable');
      const orden = { canvas_aviso_lote: ['p_secreto', 'p_limite'], canvas_aviso_leer: ['p_secreto', 'p_filas'], canvas_aviso_guardar: ['p_secreto', 'p_resultados'] }[nombre];
      assert(orden, 'solo RPC del aviso: ' + nombre);
      const vals = orden.map(k => typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k]);
      const tipos = { p_limite: '::int', p_filas: '::jsonb', p_resultados: '::jsonb' };
      try { return json((await como('anon', null, `select public.${nombre}(${orden.map((k, i) => '$' + (i + 1) + (tipos[k] || '')).join(',')}) v`, vals))[0].v); }
      catch { return json({ message: 'error' }, 400); }
    }
    assert(url.startsWith(HOST + '/api/v1/'), 'solo el host guardado');
    assert.equal(opt.headers.Authorization, 'Bearer ' + TOKEN);
    if (url.includes('/users/self/graded_submissions')) return notasStatus === 200 ? json(canvas) : json({ errors: [] }, notasStatus);
    if (url.endsWith('/users/self')) return json({ id: 1 }, selfStatus);
    if (url.includes('/courses?')) return json([{ id: 7, name: 'Cálculo sintético' }]);
    throw new Error('ruta inesperada ' + url);
  };
  const revisar = (secreto = SECRETO) => f('revisarCanvas')(new Request('https://gradehub.cl/canvas-revisar', { method: 'POST', headers: { 'X-Canvas-Secreto': secreto } }), env, pedir);
  const otraVuelta = () => q('update canvas_conexiones set aviso_revisado=null');
  const cola = () => q('select * from avisos_salientes order by id');

  chk('sin el secreto no hace nada', (await revisar('x'.repeat(40))).status === 401 && llamadas.length === 0);
  await q("insert into vault.decrypted_secrets values('canvas_revisar_secreto',$1)", [SECRETO]);
  chk('la base también exige el secreto', await falla('anon', null, 'select public.canvas_aviso_lote($1,5)', ['y'.repeat(40)]));
  let r = await (await revisar()).json();
  chk('la primera vuelta solo aprende: no avisa las notas de antes', r.revisadas === 1 && r.avisos === 0 && (await cola()).length === 0);
  chk('guarda solo ids, nunca la nota', JSON.stringify((await q('select aviso_vistos v from canvas_conexiones'))[0].v) === '[1]'
    && !JSON.stringify(await q('select * from canvas_conexiones')).includes('5.5'));
  r = await (await revisar()).json();
  chk('no revisa a la misma persona antes de 4 minutos', r.revisadas === 0);
  canvas = [fila(2), fila(1), fila(3, { posted_at: null, score: null, grade: null })];
  await otraVuelta(); r = await (await revisar()).json();
  const filaCola = (await cola())[0];
  chk('una nota nueva entra a la cola de avisos del iPhone', r.avisos === 1 && (await cola()).length === 1 && filaCola.token === 'd'.repeat(64));
  chk('el aviso dice ramo y evaluación, no la nota, y abre la revisión', filaCola.titulo === 'Salió una nota en Cálculo sintético'
    && /Interrogación 2/.test(filaCola.cuerpo) && !/5[.,]5/.test(filaCola.titulo + filaCola.cuerpo) && filaCola.enlace === 'cl.gradehub.app://notascanvas');
  await otraVuelta(); r = await (await revisar()).json();
  chk('la misma nota no se avisa dos veces; una sin publicar tampoco', r.avisos === 0 && (await cola()).length === 1);
  notasStatus = 503; await otraVuelta(); r = await (await revisar()).json();
  chk('Canvas caído: se reintenta en la próxima vuelta sin apagar nada', r.revisadas === 0 && (await q('select aviso from canvas_conexiones'))[0].aviso);
  notasStatus = 401; selfStatus = 401; await otraVuelta(); r = await (await revisar()).json();
  chk('token rechazado: se apaga, se borra y se avisa una vez', (await q('select * from canvas_conexiones')).length === 0
    && /se apagó/.test((await cola()).at(-1).titulo));
  await otraVuelta(); r = await (await revisar()).json();
  chk('sin aviso prendido no lee nada', r.revisadas === 0);

  console.log('\n=== Apagar y separar del agente ===');
  await guardar(B, 'agente', false);
  await guardar(B, 'aviso', true);
  c = (await q('select * from canvas_conexiones where user_id=$1', [B]))[0];
  chk('prender el aviso no le quita Canvas al agente', c.aviso && c.agente);
  await como('authenticated', B, 'select public.borrar_canvas_conexion()');
  c = (await q('select * from canvas_conexiones where user_id=$1', [B]))[0];
  chk('quitarle Canvas al agente deja el aviso', c && c.aviso && !c.agente);
  await como('authenticated', B, 'select public.canvas_aviso_dispositivo($1)', ['e'.repeat(64)]);
  await como('authenticated', B, 'select public.canvas_aviso_apagar()');
  chk('apagar el aviso borra la conexión y el iPhone', (await q('select * from canvas_conexiones where user_id=$1', [B])).length === 0
    && (await q('select * from canvas_dispositivos where user_id=$1', [B])).length === 0);
  chk('pg_cron llama con el secreto de Vault, no del archivo', !leer('supabase/canvas_aviso_notas.sql').includes(SECRETO)
    && /vault\.decrypted_secrets where name = 'canvas_revisar_secreto'/.test(leer('supabase/canvas_aviso_notas.sql')));

  console.log('\n=== App ===');
  const swift = leer('ios/App/App/CanvasPlugin.swift'), js = leer('src/app/canvas-notas.js');
  chk('iOS manda el token para el aviso con un método propio', /CAPPluginMethod\(name: "enviarAviso"/.test(swift) && /enviar\(call, uso: "aviso"\)/.test(swift) && /"uso": uso/.test(swift));
  chk('la web solo ofrece el aviso si el build trae enviarAviso', /m\.name==='enviarAviso'/.test(js));
  chk('el enlace del aviso cabe en la cola de avisos', /'\^cl\\\.gradehub\\\.app:\/\/\[a-z\]\+/.test(leer('supabase/amigos_avisos.sql')) && /notascanvas/.test(leer('src/app/ios-widgets.js')));
  console.log(`\nPASS: ${ok}   FAIL: 0`);
} catch (e) { console.error(e); console.log(`\nPASS: ${ok}   FAIL: 1`); process.exit(1); } })();
