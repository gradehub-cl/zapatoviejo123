// proponer_datos_ramo (#1444): sección, créditos o nota final oficial como
// propuesta; la app muestra antes y después y aplica con las reglas de Editar
// ramo. Datos sintéticos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,validarPropuestaDatosRamo};', H);
const { HERRAMIENTAS, validarPropuestaDatosRamo: val } = H.__H;
const TOKEN = 'c'.repeat(64), ID = '11111111-2222-4333-8444-555555555555';

(async () => {
  console.log('=== Herramienta y validación ===');
  const t = HERRAMIENTAS.find(h => h.nombre === 'proponer_datos_ramo');
  chk('existe, es propuesta y no cambia el nombre', !!t && t.tipo === 'propuesta' && !('nombre' in t.args) && !('sigla' in t.args));
  chk('la que recibe nota final dice que no la guarda', /No los guarda/.test(t.resumen));
  chk('algo válido pasa', val({ fuente: 'Portal sintético', seccion: 3 }) === null);
  chk('sin nada que proponer', /propón/.test(val({ fuente: 'x' })));
  chk('sección fuera de rango', /sección/.test(val({ fuente: 'x', seccion: 0 })));
  chk('nota fuera de escala', /nota final/.test(val({ fuente: 'x', notaFinal: 8 })));

  console.log('\n=== La base ===');
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite(), q = async (sql, p = []) => (await db.query(sql, p)).rows;
  const fallo = async (sql, p) => { try { await q(sql, p); return ''; } catch (e) { return e.message; } };
  await db.exec(leer('bin/supabase-stubs.sql'));
  for (const f of ['agente_mcp', 'agente_sin_pgcrypto', 'agente_propuestas', 'agente_notas_propuestas', 'agente_fechas_propuestas', 'agente_ramos_propuestas', 'agente_propuestas_gestion', 'agente_programa_ajustes', 'agente_horario_propuestas', 'agente_datos_ramo_propuestas']) await db.exec(leer('supabase/' + f + '.sql'));
  const ANA = '00000000-0000-0000-0000-000000000001', TA = 'a'.repeat(64);
  await q('insert into auth.users(id) values($1)', [ANA]);
  await q("insert into agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day')", [ANA, TA]);
  const sql = 'select proponer_datos_ramo_agente($1,$2,$3,$4::jsonb,$5) id';
  const a = (await q(sql, [TA, 'Curso sintético', 'SYN100', '{"seccion":3}', 'Portal']))[0].id;
  const b = (await q(sql, [TA, 'Curso sintético', 'SYN100', '{"seccion":4,"notaFinal":5.4}', 'Portal']))[0].id;
  chk('una nueva reemplaza a la anterior del mismo ramo', (await q('select status from agent_pauta_proposals where id=$1', [a]))[0].status === 'descartada' && (await q('select tipo,status from agent_pauta_proposals where id=$1', [b]))[0].tipo === 'datos');
  chk('campos desconocidos no entran', /propón sección/.test(await fallo(sql, [TA, 'C', 'k', '{"nombre":"Otro"}', 'f'])));
  chk('nota fuera de 1 a 7 no entra', /nota final/.test(await fallo(sql, [TA, 'C', 'k', '{"notaFinal":9}', 'f'])));
  chk('la horario sigue permitida en el check', !!(await q('select pg_get_constraintdef(oid) d from pg_constraint where conname=$1', ['agent_pauta_proposals_tipo_chk']))[0].d.match(/horario/));
  await db.exec(leer('supabase/agente_datos_ramo_propuestas.sql'));
  chk('reaplicable y sin tabla nueva', !/create table/i.test(leer('supabase/agente_datos_ramo_propuestas.sql')));

  console.log('\n=== El conector ===');
  const llamadas = [];
  const estado = { ramos: [{ id: 'r1', nombre: 'Curso sintético', sigla: 'SYN100', seccion: 3, creditos: 10, categorias: [], origen: { ramoKey: 'SYN100' } }] };
  const ctx = { console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['proponer_datos_ramo'], validarPropuestaDatosRamo: val,
    AbortSignal, leerJson: peticion => peticion.json(),
    fetch: async (url, options) => { llamadas.push({ url, options }); return { ok: true, json: async () => url.endsWith('agente_datos') ? estado : ID }; }, module: { exports: {} }, exports: {} };
  vm.createContext(ctx); vm.runInContext(leer('engine.js'), ctx);
  ctx.motorCompartido = { gh_crearCalculoRamo: ctx.module.exports.gh_crearCalculoRamo };
  vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__mcp={onRequestPost};', ctx);
  const llamar = async args => (await (await ctx.__mcp.onRequestPost({ params: { ruta: [TOKEN] }, request: { json: async () => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'proponer_datos_ramo', arguments: args } }) } })).json());
  let r = await llamar({ ramo: 'SYN100', seccion: 3, creditos: 12, fuente: 'Malla sintética' });
  const cuerpo = JSON.parse(llamadas.find(x => x.url.endsWith('/proponer_datos_ramo_agente')).options.body);
  chk('solo manda lo que cambia', JSON.stringify(cuerpo.p_datos) === '{"creditos":12}');
  chk('responde con antes y después', JSON.parse(r.result.content[0].text).actual.creditos === 10);
  r = await llamar({ ramo: 'SYN100', seccion: 3, fuente: 'x' });
  chk('si ya está igual, no propone', /ya tiene esos datos/.test(r.error?.message || ''));

  console.log('\n=== La app ===');
  const el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {}, contains() { return false } }, hidden: false, addEventListener() {}, appendChild() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelector() { return null }, querySelectorAll() { return [] }, innerHTML: '', textContent: '' });
  const els = {}; const get = id => els[id] || (els[id] = el());
  const app = { window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
    document: { getElementById: get, createElement: el, addEventListener() {}, documentElement: el(), querySelector: () => null, querySelectorAll: () => [], body: el() },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} }, navigator: {}, location: { origin: '', pathname: '/', hash: '' }, setTimeout, clearTimeout, console, syncToCloud() {} };
  vm.createContext(app); vm.runInContext(['data.js', 'engine.js', 'app.js', 'render-main.js'].map(leer).join('\n'), app);
  const run = s => vm.runInContext(s, app);
  app.filas = [{ id: ID, tipo: 'datos', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Portal sintético', evaluaciones: { seccion: 4, notaFinal: 5.4 } }];
  app.rpcs = [];
  run(`enAppNativa=()=>true;renderHome=()=>{};currentUser={id:'u1'};openModal=()=>{};closeModal=()=>{};showToast=()=>{};save=()=>{guardados=(typeof guardados==='number'?guardados:0)+1};
    completarFechasOficiales=(r,o)=>{fechas=o};
    S.ramos=[{id:'r1',nombre:'Curso sintético',seccion:3,creditos:10,origen:{ramoKey:'SYN100'},categorias:[{id:'c',nombre:'Prueba',peso:100,notas:[{id:'n',valor:4.2}]}]}];
    supabaseClient={rpc:async(n,a)=>{rpcs.push({n,a});return n==='listar_propuestas_pauta_agente'?{data:filas,error:null}:{data:[],error:null}}};`);
  await run('cargarPropuestasPautaAgente()');
  chk('sale en «De tu agente»', /Sección y nota final/.test(get('home-agente').innerHTML) && /abrirPropuestaDatos/.test(get('home-agente').innerHTML));
  chk('nada cambió al cargar', run('S.ramos[0].seccion') === 3 && run('S.ramos[0].notaOficial') === undefined);
  run(`abrirPropuestaDatos('${ID}')`);
  const hoja = get('modal-content').innerHTML;
  chk('la hoja muestra antes y después', /Sección<\/dt>[\s\S]*>3<\/span>[\s\S]*<b>4<\/b>/.test(hoja) && /Nota final oficial<\/dt>[\s\S]*Sin dato[\s\S]*<b>5,4<\/b>/.test(hoja));
  run(`aplicarPropuestaDatos('${ID}')`);
  chk('aplica sección y nota final y guarda una vez', run('S.ramos[0].seccion') === 4 && run('S.ramos[0].notaOficial') === 5.4 && run('guardados') === 1);
  chk('al cambiar la sección vuelve a pedir sus fechas', run('fechas.soloFechas') === false);
  await new Promise(r => setTimeout(r, 0));
  chk('y la marca aplicada', app.rpcs.some(x => x.n === 'resolver_propuesta_pauta_agente' && x.a.p_accion === 'aplicada'));
  app.filas = [{ id: ID, tipo: 'datos', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Portal', evaluaciones: { notaFinal: 70 } }];
  await run('cargarPropuestasPautaAgente()');
  run('delete S.ramos[0].notaOficial');
  run(`abrirPropuestaDatos('${ID}')`);
  chk('una nota fuera de escala se advierte', /fuera de la escala/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaDatos('${ID}')`);
  chk('y no se guarda', run('S.ramos[0].notaOficial') === undefined);
  console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
  process.exit(fail ? 1 : 0);
})();
