// Avisos que un agente deja en Inicio (#1444): dejar_aviso, listar_avisos y
// retirar_aviso, con el tope por día, el máximo de vivos, el vencimiento y el
// borrado en cascada probados contra Postgres de verdad (PGlite). Datos
// sintéticos: dos cuentas inventadas y un ramo que no existe.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,PROHIBIDO,validarAviso};', H);
const { HERRAMIENTAS, validarAviso } = H.__H;
const TOKEN = 'c'.repeat(64);

(async () => {
  console.log('=== Las herramientas están declaradas y no tocan el semestre ===');
  const dejar = HERRAMIENTAS.find(h => h.nombre === 'dejar_aviso');
  chk('dejar_aviso, listar_avisos y retirar_aviso existen', !!dejar && ['listar_avisos', 'retirar_aviso'].every(n => HERRAMIENTAS.some(h => h.nombre === n)));
  chk('son de tipo aviso, no escritura', HERRAMIENTAS.filter(h => /aviso/.test(h.nombre) && !h.nombre.startsWith('canvas_')) /* canvas_avisos lee anuncios de Canvas */.every(h => h.tipo === 'aviso'));
  chk('dejar_aviso no recibe notas', !Object.keys(dejar.args).some(a => /^(nota|notas|valor|calificacion)$/i.test(a)));
  chk('dice que no cambia notas y que tiene tope', /No cambia notas/.test(dejar.resumen) && /5 avisos nuevos por día/.test(dejar.resumen));

  console.log('\n=== La forma se valida antes de llegar a la base ===');
  const HOY = '2026-12-08';
  chk('un aviso normal pasa', validarAviso({ texto: 'Mañana tienes el control 2 de Curso Sintético' }, HOY) === null);
  chk('muy corto no', /entre 3 y 180/.test(validarAviso({ texto: 'ok' }, HOY)));
  chk('muy largo no', /entre 3 y 180/.test(validarAviso({ texto: 'x'.repeat(181) }, HOY)));
  chk('sin enlaces', /sin enlaces/.test(validarAviso({ texto: 'Revisa https://ejemplo.invalid ahora' }, HOY)));
  chk('vence con formato', /AAAA-MM-DD/.test(validarAviso({ texto: 'Aviso sintético', vence: '8/12' }, HOY)));
  chk('vence en un día que no existe no', validarAviso({ texto: 'Mañana hay control', vence: '2026-02-30' }, '2026-02-20') === 'Aviso inválido: vence va como AAAA-MM-DD.');
  chk('vence real dentro de los 14 días sí', validarAviso({ texto: 'Mañana hay control', vence: '2026-02-28' }, '2026-02-20') === null);
  chk('vence no en el pasado', /entre hoy y 14/.test(validarAviso({ texto: 'Aviso sintético', vence: '2026-12-07' }, HOY)));
  chk('ni a más de 14 días', /entre hoy y 14/.test(validarAviso({ texto: 'Aviso sintético', vence: '2026-12-23' }, HOY)) && validarAviso({ texto: 'Aviso sintético', vence: '2026-12-22' }, HOY) === null);

  console.log('\n=== La base: tope, vivos, repetidos, vencimiento y dueña ===');
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite(), q = async (sql, p = []) => (await db.query(sql, p)).rows;
  const fallo = async (sql, p) => { try { await q(sql, p); return ''; } catch (e) { return e.message; } };
  await db.exec(leer('bin/supabase-stubs.sql'));
  for (const f of ['agente_mcp', 'agente_sin_pgcrypto', 'agente_avisos']) await db.exec(leer('supabase/' + f + '.sql'));
  const uid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
  const [ANA, BETO] = [uid(1), uid(2)], TA = 'a'.repeat(64), TB = 'b'.repeat(64), TV = 'e'.repeat(64);
  for (const u of [ANA, BETO]) await q('insert into auth.users(id) values($1)', [u]);
  await q("insert into agent_links(user_id,token,agente,expires_at) values($1,$2,'Claude',now()+interval '1 day'),($3,$4,'ChatGPT',now()+interval '1 day'),($1,$5,'Viejo',now()-interval '1 day')", [ANA, TA, BETO, TB, TV]);
  const hoy = (await q('select agente_hoy_chile()::text h'))[0].h;
  const dejarSql = (t, texto, vence = null, ramo = null) => q('select dejar_aviso_agente($1,$2,$3,$4,$5::date,$6) r', [t, texto, ramo, ramo, vence, null]).then(r => r[0].r);

  const a1 = await dejarSql(TA, 'Mañana tienes el control 2 de Curso Sintético', null, 'Curso Sintético');
  chk('deja un aviso nuevo', a1.nuevo === true && !!a1.id && a1.quedanHoy === 4);
  const fila = (await q('select * from agent_notices where id=$1', [a1.id]))[0];
  chk('guarda el nombre del agente y vence en dos días por defecto', fila.agente === 'Claude' && fila.status === 'activo'
    && (await q('select ($1::date - agente_hoy_chile()) d', [fila.vence]))[0].d === 2);
  const rep = await dejarSql(TA, '  mañana tienes el CONTROL 2 de curso sintético ');
  chk('el mismo texto vivo no se repite', rep.nuevo === false && rep.id === a1.id);
  chk('limpia saltos de línea y espacios', (await dejarSql(TA, 'Dos\nlíneas   juntas')).nuevo === true
    && (await q("select count(*)::int n from agent_notices where texto='Dos líneas juntas'"))[0].n === 1);
  chk('vence fuera de rango no entra', /entre hoy y 14/.test(await fallo('select dejar_aviso_agente($1,$2,null,null,$3::date,null)', [TA, 'Aviso sintético lejano', '2099-01-01'])));
  chk('token vencido no deja nada', /La conexión ya no es válida/.test(await fallo('select dejar_aviso_agente($1,$2)', [TV, 'Aviso sintético'])));
  for (const n of [3, 4, 5]) await dejarSql(TA, `Aviso sintético ${n}`);
  chk('el sexto del día se rechaza', /Ya hay 5 avisos nuevos hoy/.test(await fallo('select dejar_aviso_agente($1,$2)', [TA, 'Aviso sintético 6'])));
  // Los de días anteriores no cuentan para el tope de hoy, pero sí como vivos.
  await q("update agent_notices set created_at=now()-interval '3 days' where user_id=$1", [ANA]);
  for (const n of [6, 7, 8]) await dejarSql(TA, `Aviso sintético ${n}`);
  chk('con 8 vivos pide retirar uno', /ya tiene 8 avisos vivos/.test(await fallo('select dejar_aviso_agente($1,$2)', [TA, 'Aviso sintético 9'])));

  console.log('\n=== Lo que ve la persona y lo que ve el agente ===');
  await q("select set_config('request.jwt.claim.sub',$1,false)", [ANA]);
  let inicio = await q('select * from listar_avisos_inicio()');
  chk('Inicio muestra como mucho 8, de la cuenta con sesión', inicio.length === 8 && inicio.every(x => typeof x.texto === 'string'));
  await q("update agent_notices set vence=agente_hoy_chile()-1 where texto='Aviso sintético 3'");
  inicio = await q('select * from listar_avisos_inicio()');
  chk('lo vencido ya no sale', inicio.length === 7 && !inicio.some(x => x.texto === 'Aviso sintético 3'));
  await q('select descartar_aviso_agente($1)', [a1.id]);
  inicio = await q('select * from listar_avisos_inicio()');
  chk('descartar lo saca de Inicio', inicio.length === 6 && !inicio.some(x => x.id === a1.id));
  await q("select set_config('request.jwt.claim.sub',$1,false)", [BETO]);
  chk('otra cuenta no ve esos avisos', (await q('select * from listar_avisos_inicio()')).length === 0);
  const otro = (await q('select id from agent_notices where user_id=$1 limit 1', [ANA]))[0].id;
  await q('select descartar_aviso_agente($1)', [otro]);
  chk('ni puede descartarlos', (await q('select status from agent_notices where id=$1', [otro]))[0].status === 'activo');
  const la = (await q('select listar_avisos_agente($1) l', [TA]))[0].l;
  chk('el agente lista los vivos y cuántos van hoy', la.avisos.length === 6 && la.nuevosHoy === 3);
  chk('el agente de otra cuenta no los ve', (await q('select listar_avisos_agente($1) l', [TB]))[0].l.avisos.length === 0);
  chk('el de otra cuenta no los retira', /No encontré ese aviso/.test(await fallo('select retirar_aviso_agente($1,$2)', [TB, otro])));
  chk('el propio sí', (await q('select retirar_aviso_agente($1,$2) r', [TA, otro]))[0].r === true
    && (await q('select status from agent_notices where id=$1', [otro]))[0].status === 'retirado');

  console.log('\n=== Desvincular y borrar la cuenta limpian los avisos ===');
  await dejarSql(TB, 'Aviso sintético de Beto');
  await q('delete from agent_links where token=$1', [TB]);
  chk('desvincular el agente borra sus avisos', (await q('select count(*)::int n from agent_notices where user_id=$1', [BETO]))[0].n === 0);
  await q('delete from auth.users where id=$1', [ANA]);
  chk('borrar la cuenta borra sus avisos', (await q('select count(*)::int n from agent_notices'))[0].n === 0);
  await db.exec(leer('supabase/agente_avisos.sql'));
  chk('el SQL se puede volver a aplicar', true);
  const sql = leer('supabase/agente_avisos.sql');
  chk('RLS activo y FK con cascada', /enable row level security/.test(sql) && /references auth\.users\(id\) on delete cascade/.test(sql));
  chk('la tabla no se expone al navegador', /revoke all on table public\.agent_notices from public, anon, authenticated/.test(sql));
  chk('hoy en hora de Chile', /America\/Santiago/.test(sql) && hoy.length === 10);

  console.log('\n=== El conector ===');
  const servidor = respuestas => {
    const llamadas = [];
    const ctx = {
      console, Response, structuredClone, Intl, Date, AbortSignal, leerJson: peticion => peticion.json(),
      HERRAMIENTAS: [], NOMBRES: ['dejar_aviso', 'listar_avisos', 'retirar_aviso'], validarAviso,
      fetch: async (url, options) => {
        llamadas.push({ url, options });
        const r = respuestas[url.split('/').pop()];
        return { ok: r.ok !== false, json: async () => structuredClone(r.cuerpo) };
      },
      module: { exports: {} }, exports: {},
    };
    vm.createContext(ctx);
    vm.runInContext(leer('engine.js'), ctx, { filename: 'engine.js' });
    ctx.motorCompartido = { gh_crearCalculoRamo: ctx.module.exports.gh_crearCalculoRamo };
    vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__mcp={onRequestPost};', ctx);
    return async (name, args) => {
      const r = await ctx.__mcp.onRequestPost({ params: { ruta: [TOKEN] },
        request: { json: async () => ({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name, arguments: args || {} } }) } });
      return { cuerpo: await r.json(), llamadas };
    };
  };
  const salida = c => JSON.parse(c.result.content[0].text);
  const ID = '11111111-2222-4333-8444-555555555555';
  const estado = { ramos: [{ id: 'r1', nombre: 'Curso Sintético', sigla: 'SIN101', categorias: [], origen: { ramoKey: 'curso sintetico' } }] };
  let llamar = servidor({ agente_datos: { cuerpo: estado }, dejar_aviso_agente: { cuerpo: { id: ID, nuevo: true, quedanHoy: 4 } } });
  let r = await llamar('dejar_aviso', { texto: 'Mañana tienes control', ramo: 'SIN101' });
  const cuerpoRpc = JSON.parse(r.llamadas.find(x => x.url.endsWith('/dejar_aviso_agente')).options.body);
  chk('resuelve el ramo por sigla y manda su nombre y clave', cuerpoRpc.p_ramo === 'Curso Sintético' && cuerpoRpc.p_ramo_key === 'curso sintetico');
  chk('a la RPC viaja el token, no un user_id', cuerpoRpc.p_token === TOKEN && !('p_user' in cuerpoRpc) && !('user_id' in cuerpoRpc));
  chk('responde con id, ramo y que sale en Inicio', salida(r.cuerpo).id === ID && salida(r.cuerpo).ramo === 'Curso Sintético' && /Inicio/.test(salida(r.cuerpo).mensaje));
  const aBase = l => l.filter(x => x.url.endsWith('/dejar_aviso_agente')).length;
  const antes = aBase(r.llamadas);
  r = await llamar('dejar_aviso', { texto: 'Aviso de un ramo que no está', ramo: 'ZZZ999' });
  chk('un ramo que no está no llega a la base', !!r.cuerpo.error && aBase(r.llamadas) === antes);
  r = await llamar('dejar_aviso', { texto: 'mira www.ejemplo.invalid' });
  chk('un enlace no llega a la base', /sin enlaces/.test(r.cuerpo.error?.message || '') && aBase(r.llamadas) === antes);
  llamar = servidor({ agente_datos: { cuerpo: estado }, dejar_aviso_agente: { ok: false, cuerpo: { message: 'Ya hay 5 avisos nuevos hoy para esta persona. Espera a mañana o retira uno que ya no sirva.' } } });
  r = await llamar('dejar_aviso', { texto: 'Uno más de la cuenta' });
  chk('el agente lee el tope tal cual', /Ya hay 5 avisos/.test(r.cuerpo.error?.message || ''));
  llamar = servidor({ agente_datos: { cuerpo: estado }, dejar_aviso_agente: { ok: false, cuerpo: { message: 'relation "x" does not exist', details: 'interno' } } });
  r = await llamar('dejar_aviso', { texto: 'Algo que falla adentro' });
  chk('un error interno no se filtra', r.cuerpo.error?.message === 'No se pudo guardar el aviso.');
  llamar = servidor({ agente_datos: { cuerpo: estado }, listar_avisos_agente: { cuerpo: { avisos: [{ id: ID, texto: 'Aviso' }], nuevosHoy: 2 } } });
  r = await llamar('listar_avisos');
  chk('listar_avisos dice cuántos quedan hoy', salida(r.cuerpo).total === 1 && salida(r.cuerpo).quedanHoy === 3);
  llamar = servidor({ agente_datos: { cuerpo: estado }, retirar_aviso_agente: { cuerpo: true } });
  r = await llamar('retirar_aviso', { id: 'malo' });
  chk('retirar con id malo no llega a la base', !!r.cuerpo.error && !r.llamadas.some(x => x.url.endsWith('/retirar_aviso_agente')));
  r = await llamar('retirar_aviso', { id: ID });
  chk('retirar con id bueno confirma', salida(r.cuerpo).retirado === true);
  llamar = servidor({ agente_datos: { cuerpo: null }, dejar_aviso_agente: { cuerpo: { id: ID } } });
  r = await llamar('dejar_aviso', { texto: 'Con token muerto' });
  chk('con token muerto se corta antes', !!r.cuerpo.error && !r.llamadas.some(x => x.url.endsWith('/dejar_aviso_agente')));

  console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
  process.exit(fail ? 1 : 0);
})();
