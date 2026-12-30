// proponer_ausencia y proponer_recorreccion (#1444): marcas sobre una
// evaluación que el agente propone y la persona acepta en la app, con las
// reglas de la ficha. Datos sintéticos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,NOMBRES,textoCorto,fechaExiste};', H);
const { HERRAMIENTAS, NOMBRES } = H.__H;
const TOKEN = 'c'.repeat(64), ID = '11111111-2222-4333-8444-555555555555', ID2 = '11111111-2222-4333-8444-666666666666';

(async () => {
  console.log('=== Herramientas ===');
  for (const n of ['proponer_ausencia', 'proponer_recorreccion']) {
    const t = HERRAMIENTAS.find(h => h.nombre === n);
    chk(n + ' existe, es propuesta y está en la lista', !!t && t.tipo === 'propuesta' && NOMBRES.includes(n));
  }
  chk('solo recorrección acepta plazo', 'hasta' in HERRAMIENTAS.find(h => h.nombre === 'proponer_recorreccion').args && !('hasta' in HERRAMIENTAS.find(h => h.nombre === 'proponer_ausencia').args));

  console.log('\n=== La base ===');
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite(), q = async (sql, p = []) => (await db.query(sql, p)).rows;
  const fallo = async (sql, p) => { try { await q(sql, p); return ''; } catch (e) { return e.message; } };
  await db.exec(leer('bin/supabase-stubs.sql'));
  for (const f of ['agente_mcp', 'agente_sin_pgcrypto', 'agente_propuestas', 'agente_notas_propuestas', 'agente_fechas_propuestas', 'agente_ramos_propuestas', 'agente_propuestas_gestion', 'agente_programa_ajustes', 'agente_horario_propuestas', 'agente_datos_ramo_propuestas', 'agente_ausencia_recorreccion']) await db.exec(leer('supabase/' + f + '.sql'));
  const ANA = '00000000-0000-0000-0000-000000000001', TA = 'a'.repeat(64);
  await q('insert into auth.users(id) values($1)', [ANA]);
  await q("insert into agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day')", [ANA, TA]);
  const sql = 'select proponer_marca_agente($1,$2,$3,$4,$5::jsonb,$6) id';
  const a = (await q(sql, [TA, 'ausencia', 'Curso sintético', 'SYN100', '{"evaluacion":"I1"}', 'Correo sintético']))[0].id;
  const b = (await q(sql, [TA, 'ausencia', 'Curso sintético', 'SYN100', '{"evaluacion":"i1"}', 'Correo sintético']))[0].id;
  chk('la misma marca reemplaza a la pendiente', (await q('select status from agent_pauta_proposals where id=$1', [a]))[0].status === 'descartada' && (await q('select tipo,status from agent_pauta_proposals where id=$1', [b]))[0].status === 'pendiente');
  const c = (await q(sql, [TA, 'recorreccion', 'Curso sintético', 'SYN100', '{"evaluacion":"I1","casilla":2,"hasta":"2026-12-20"}', 'Portal']))[0].id;
  chk('otra marca del mismo ramo convive', (await q('select count(*)::int n from agent_pauta_proposals where status=$1', ['pendiente']))[0].n === 2 && !!c);
  chk('ausencia no lleva plazo', /plazo/.test(await fallo(sql, [TA, 'ausencia', 'C', 'k', '{"evaluacion":"I1","hasta":"2026-12-20"}', 'f'])));
  chk('claves desconocidas no entran', /evaluación/.test(await fallo(sql, [TA, 'recorreccion', 'C', 'k', '{"evaluacion":"I1","nota":7}', 'f'])));
  chk('casilla debe ser entera', /casilla/.test(await fallo(sql, [TA, 'recorreccion', 'C', 'k', '{"evaluacion":"I1","casilla":1.5}', 'f'])));
  chk('tipo desconocido no entra', /tipo/.test(await fallo(sql, [TA, 'notas', 'C', 'k', '{"evaluacion":"I1"}', 'f'])));
  chk('sin fuente no entra', /dónde/.test(await fallo(sql, [TA, 'ausencia', 'C', 'k', '{"evaluacion":"I1"}', ' '])));
  chk('token vencido no entra', /conexión/.test(await fallo(sql, ['z'.repeat(64), 'ausencia', 'C', 'k', '{"evaluacion":"I1"}', 'f'])));
  const def = (await q('select pg_get_constraintdef(oid) d from pg_constraint where conname=$1', ['agent_pauta_proposals_tipo_chk']))[0].d;
  chk('el check conserva horario y datos', /horario/.test(def) && /datos/.test(def) && /recorreccion/.test(def));
  await db.exec(leer('supabase/agente_ausencia_recorreccion.sql'));
  chk('reaplicable y sin tabla nueva', !/create table/i.test(leer('supabase/agente_ausencia_recorreccion.sql')));

  console.log('\n=== El conector ===');
  const llamadas = [];
  const estado = { ramos: [{ id: 'r1', nombre: 'Curso sintético', sigla: 'SYN100', origen: { ramoKey: 'SYN100' }, categorias: [
    { id: 'i1', nombre: 'I1', peso: 30, notas: [] },
    { id: 'ct', nombre: 'Controles', peso: 20, directNota: true, slots: 3, notas: [{ valor: 5.1, slot: 0 }] },
    { id: 'ex', nombre: 'Examen', peso: 50, notas: [] }] }] };
  const ctx = { console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['proponer_ausencia', 'proponer_recorreccion'], textoCorto: H.__H.textoCorto, fechaExiste: H.__H.fechaExiste,
    AbortSignal, leerJson: peticion => peticion.json(),
    fetch: async (url, options) => { llamadas.push({ url, options }); return { ok: true, json: async () => url.endsWith('agente_datos') ? estado : ID }; }, module: { exports: {} }, exports: {} };
  vm.createContext(ctx); vm.runInContext(leer('engine.js'), ctx);
  ctx.motorCompartido = { gh_crearCalculoRamo: ctx.module.exports.gh_crearCalculoRamo };
  vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__mcp={onRequestPost};', ctx);
  const llamar = async (name, args) => (await (await ctx.__mcp.onRequestPost({ params: { ruta: [TOKEN] }, request: { json: async () => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) } })).json());
  const err = r => r.error?.message || (r.result?.isError ? r.result.content[0].text : '');
  let r = await llamar('proponer_ausencia', { ramo: 'SYN100', evaluacion: 'i1', fuente: 'Correo sintético' });
  const cuerpo = JSON.parse(llamadas.find(x => x.url.endsWith('/proponer_marca_agente')).options.body);
  chk('ausencia: manda el nombre de la evaluación como está en el ramo', cuerpo.p_tipo === 'ausencia' && cuerpo.p_marca.evaluacion === 'I1' && !('hasta' in cuerpo.p_marca));
  chk('ausencia: dice que no está declarada', /NO está declarada/.test(r.result?.content?.[0]?.text || ''));
  r = await llamar('proponer_ausencia', { ramo: 'SYN100', evaluacion: 'Controles', casilla: 1, fuente: 'x' });
  chk('ausencia sobre una casilla con nota no va', /ya tiene nota/.test(err(r)));
  r = await llamar('proponer_recorreccion', { ramo: 'SYN100', evaluacion: 'Controles', fuente: 'x' });
  chk('recorrección en varias casillas pide cuál', /casilla/.test(err(r)));
  r = await llamar('proponer_recorreccion', { ramo: 'SYN100', evaluacion: 'Controles', casilla: 2, fuente: 'x' });
  chk('recorrección sin nota no va', /no tiene nota/.test(err(r)));
  r = await llamar('proponer_recorreccion', { ramo: 'SYN100', evaluacion: 'Controles', casilla: 1, hasta: '2026-12-20', fuente: 'Portal' });
  const ultimo = JSON.parse(llamadas.filter(x => x.url.endsWith('/proponer_marca_agente')).pop().options.body);
  chk('recorrección válida manda casilla y plazo', ultimo.p_tipo === 'recorreccion' && ultimo.p_marca.casilla === 1 && ultimo.p_marca.hasta === '2026-12-20');
  r = await llamar('proponer_recorreccion', { ramo: 'SYN100', evaluacion: 'Controles', casilla: 1, hasta: '20-12-2026', fuente: 'x' });
  chk('plazo mal escrito no va', /AAAA-MM-DD/.test(err(r)));
  for (const hasta of ['2027-02-30', '2027-04-31']) {
    r = await llamar('proponer_recorreccion', { ramo: 'SYN100', evaluacion: 'I1', hasta, fuente: 'x' });
    chk(`plazo que no existe (${hasta}) no va`, /AAAA-MM-DD/.test(err(r)));
  }
  for (const hasta of ['2028-02-29', '2027-03-15', undefined]) {
    r = await llamar('proponer_recorreccion', { ramo: 'SYN100', evaluacion: 'I1', ...(hasta ? { hasta } : {}), fuente: 'x' });
    chk(`plazo ${hasta ?? '(sin plazo)'} pasa`, !/AAAA-MM-DD/.test(err(r)));
  }
  r = await llamar('proponer_ausencia', { ramo: 'SYN100', evaluacion: 'Laboratorio', fuente: 'x' });
  chk('evaluación que no existe no va', !!err(r));

  console.log('\n=== La app ===');
  const el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {}, contains() { return false } }, hidden: false, addEventListener() {}, appendChild() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelector() { return null }, querySelectorAll() { return [] }, innerHTML: '', textContent: '' });
  const els = {}; const get = id => els[id] || (els[id] = el());
  const app = { window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
    document: { getElementById: get, createElement: el, addEventListener() {}, documentElement: el(), querySelector: () => null, querySelectorAll: () => [], body: el() },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} }, navigator: {}, location: { origin: '', pathname: '/', hash: '' }, setTimeout, clearTimeout, console, syncToCloud() {} };
  vm.createContext(app); vm.runInContext(['data.js', 'engine.js', 'app.js', 'render-main.js'].map(leer).join('\n'), app);
  const run = s => vm.runInContext(s, app);
  app.filas = [
    { id: ID, tipo: 'ausencia', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Correo sintético', evaluaciones: { evaluacion: 'I1' } },
    { id: ID2, tipo: 'recorreccion', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Portal sintético', evaluaciones: { evaluacion: 'Controles', casilla: 1, hasta: '2026-12-20' } }];
  app.rpcs = [];
  run(`enAppNativa=()=>true;renderHome=()=>{};renderRamo=()=>{};track=()=>{};currentUser={id:'u1'};openModal=()=>{};closeModal=()=>{};showToast=()=>{};save=()=>{guardados=(typeof guardados==='number'?guardados:0)+1};
    openRamo=id=>{currentRamoId=id};openAusenciaJustificadaModal=id=>{modalRegla=id};
    reglasAusenciaOficiales=()=>({reemplazos:[{desdeId:'i1',haciaId:'ex'}]});
    S.ramos=[{id:'r1',nombre:'Curso sintético',origen:{ramoKey:'SYN100'},categorias:[
      {id:'i1',nombre:'I1',peso:30,notas:[]},
      {id:'ct',nombre:'Controles',peso:20,directNota:true,slots:3,notas:[{id:'n1',valor:5.1,slot:0}]},
      {id:'ex',nombre:'Examen',peso:50,notas:[]}]}];
    supabaseClient={rpc:async(n,a)=>{rpcs.push({n,a});return n==='listar_propuestas_pauta_agente'?{data:filas,error:null}:{data:[],error:null}}};`);
  await run('cargarPropuestasPautaAgente()');
  const caja = get('home-agente').innerHTML;
  chk('las dos salen en «De tu agente»', /Ausencia justificada · I1/.test(caja) && /Recorrección · /.test(caja) && /abrirPropuestaMarca/.test(caja));
  chk('nada cambió al cargar', !run('S.ramos[0].ausenciasJustificadas') && run('S.ramos[0].categorias[1].notas[0].recorreccionPendiente') === undefined);
  run(`abrirPropuestaMarca('${ID}')`);
  chk('la ausencia dice a dónde va el porcentaje', /Examen/.test(get('modal-content').innerHTML) && /Marcar justificada/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaMarca('${ID}')`);
  await new Promise(r => setTimeout(r, 0));
  chk('declara la ausencia con la función de la ficha', JSON.stringify(run('S.ramos[0].ausenciasJustificadas')) === '["i1"]');
  chk('y la marca aplicada', app.rpcs.some(x => x.n === 'resolver_propuesta_pauta_agente' && x.a.p_id === ID && x.a.p_accion === 'aplicada'));
  run(`abrirPropuestaMarca('${ID2}')`);
  chk('la recorrección muestra nota y plazo', /5,1/.test(get('modal-content').innerHTML) && /Marcar pendiente/.test(get('modal-content').innerHTML) && /La nota no cambia/.test(get('modal-content').innerHTML));
  run(`S.ramos[0].categorias[1].notas[0].valor=6.75`);
  run(`abrirPropuestaMarca('${ID2}')`);
  chk('la recorrección muestra la nota como se escribió (6,75, no 6,8)', /<b>6,75<\/b>/.test(get('modal-content').innerHTML) && !/6,8/.test(get('modal-content').innerHTML));
  run(`S.tenant='usm';S.ramos[0].categorias[1].notas[0].valor=88`);
  run(`abrirPropuestaMarca('${ID2}')`);
  chk('en la USM un 88 sale «88», no «88,0»', /<b>88<\/b>/.test(get('modal-content').innerHTML));
  run(`S.tenant=null;S.ramos[0].categorias[1].notas[0].valor=5.1`);
  run(`aplicarPropuestaMarca('${ID2}')`);
  chk('marca la nota sin cambiarla', run('S.ramos[0].categorias[1].notas[0].recorreccionPendiente') === true && run('S.ramos[0].categorias[1].notas[0].recorreccionHasta') === '2026-12-20' && run('S.ramos[0].categorias[1].notas[0].valor') === 5.1);
  app.rpcs.length = 0;
  run(`S.ramos[0].ausenciasJustificadas=[];S.ramos[0].categorias[1].notas[0].recorreccionPendiente=true`);
  await run('cargarPropuestasPautaAgente()');
  await new Promise(r => setTimeout(r, 0));
  chk('si ya estaba hecha a mano, se cierra sola', !/Recorrección · /.test(get('home-agente').innerHTML) && app.rpcs.some(x => x.a && x.a.p_id === ID2 && x.a.p_accion === 'aplicada'));
  run(`reglasAusenciaOficiales=()=>null;S.ramos[0].reglasAusenciaJustificadaUsuario=null`);
  run(`abrirPropuestaMarca('${ID}')`);
  chk('sin regla del programa ofrece elegirla', /Elegir regla/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaMarca('${ID}')`);
  chk('y abre la hoja de siempre sin declarar nada', run('modalRegla') === 'i1' && run('S.ramos[0].ausenciasJustificadas.length') === 0);
  run(`S.ramos[0].categorias[0].notas=[{id:'x',valor:6}]`);
  run(`abrirPropuestaMarca('${ID}')`);
  chk('si ya tiene nota, solo se puede descartar', /ya tiene nota/.test(get('modal-content').innerHTML) && !/aplicarPropuestaMarca/.test(get('modal-content').innerHTML));
  await run(`descartarPropuestaMarca('${ID}')`);
  chk('descartar la saca de la lista', !/Ausencia justificada/.test(get('home-agente').innerHTML));
  console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
  process.exit(fail ? 1 : 0);
})();
