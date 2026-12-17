// proponer_horario (#1444): el agente propone el horario de un ramo, la base lo
// deja pendiente y la app lo guarda solo cuando la persona lo revisa. Sintético.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,validarPropuestaHorario};', H);
const { HERRAMIENTAS, validarPropuestaHorario } = H.__H;
const TOKEN = 'c'.repeat(64);

(async () => {
  console.log('=== Herramienta y validación ===');
  const t = HERRAMIENTAS.find(h => h.nombre === 'proponer_horario');
  chk('existe, es propuesta y dice que no guarda', !!t && t.tipo === 'propuesta' && /No lo guarda/.test(t.resumen));
  let v = validarPropuestaHorario({ fuente: 'Horario sintético', bloques: [{ dias: ['Lunes', 'miercoles'], inicio: '08:20', fin: '09:30', sala: ' B12 ', tipo: 'Cátedra' }] });
  chk('pasa días a letras de la app, en orden, y limpia la sala', !v.error && JSON.stringify(v.bloques[0]) === JSON.stringify({ dias: ['L', 'W'], inicio: '08:20', fin: '09:30', sala: 'B12', tipo: 'Cátedra' }));
  chk('día inexistente', /día que no existe/.test(validarPropuestaHorario({ fuente: 'x', bloques: [{ dias: ['feriado'], inicio: '08:00', fin: '09:00' }] }).error));
  chk('fin antes del inicio', /fin después/.test(validarPropuestaHorario({ fuente: 'x', bloques: [{ dias: ['lunes'], inicio: '10:00', fin: '09:00' }] }).error));
  chk('sin fuente', /de dónde/.test(validarPropuestaHorario({ bloques: [{ dias: ['lunes'], inicio: '08:00', fin: '09:00' }] }).error));
  chk('repetidos', /repetidos/.test(validarPropuestaHorario({ fuente: 'x', bloques: [{ dias: ['lunes'], inicio: '08:00', fin: '09:00' }, { dias: ['lunes'], inicio: '08:00', fin: '09:00' }] }).error));
  chk('más de 14 no', /entre 1 y 14/.test(validarPropuestaHorario({ fuente: 'x', bloques: Array.from({ length: 15 }, (_, i) => ({ dias: ['lunes'], inicio: '08:00', fin: '09:00', tipo: 'T' + i })) }).error));

  console.log('\n=== La base ===');
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite(), q = async (sql, p = []) => (await db.query(sql, p)).rows;
  const fallo = async (sql, p) => { try { await q(sql, p); return ''; } catch (e) { return e.message; } };
  await db.exec(leer('bin/supabase-stubs.sql'));
  for (const f of ['agente_mcp', 'agente_sin_pgcrypto', 'agente_propuestas', 'agente_notas_propuestas', 'agente_fechas_propuestas', 'agente_ramos_propuestas', 'agente_propuestas_gestion', 'agente_programa_ajustes', 'agente_horario_propuestas']) {
    await db.exec(leer('supabase/' + f + '.sql'));
  }
  const ANA = '00000000-0000-0000-0000-000000000001', TA = 'a'.repeat(64), TV = 'e'.repeat(64);
  await q('insert into auth.users(id) values($1)', [ANA]);
  await q("insert into agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day'),($1,$3,now()-interval '1 day')", [ANA, TA, TV]);
  const B = JSON.stringify([{ dias: ['L', 'W'], inicio: '08:20', fin: '09:30', sala: 'B12' }]);
  const proponer = (t, b = B) => q('select proponer_horario_agente($1,$2,$3,$4::jsonb,$5) id', [t, 'Curso sintético', 'SYN100', b, 'Horario sintético']).then(r => r[0].id);
  const id1 = await proponer(TA);
  chk('queda pendiente con tipo horario', (await q('select tipo,status from agent_pauta_proposals where id=$1', [id1]))[0].status === 'pendiente');
  const id2 = await proponer(TA);
  chk('una nueva para el mismo ramo reemplaza a la anterior', (await q('select status from agent_pauta_proposals where id=$1', [id1]))[0].status === 'descartada' && (await q('select status from agent_pauta_proposals where id=$1', [id2]))[0].status === 'pendiente');
  chk('día con forma mala no entra', /cada bloque/.test(await fallo('select proponer_horario_agente($1,$2,$3,$4::jsonb,$5)', [TA, 'C', 'k', JSON.stringify([{ dias: ['lunes'], inicio: '08:00', fin: '09:00' }]), 'f'])));
  chk('fin antes del inicio no entra', /cada bloque/.test(await fallo('select proponer_horario_agente($1,$2,$3,$4::jsonb,$5)', [TA, 'C', 'k', JSON.stringify([{ dias: ['L'], inicio: '10:00', fin: '09:00' }]), 'f'])));
  chk('token vencido no entra', /La conexión/.test(await fallo('select proponer_horario_agente($1,$2,$3,$4::jsonb,$5)', [TV, 'C', 'k', B, 'f'])));
  await q("select set_config('request.jwt.claim.sub',$1,false)", [ANA]);
  chk('la app la lista con su tipo', (await q('select * from listar_propuestas_pauta_agente()')).some(f => f.id === id2 && f.tipo === 'horario'));
  chk('el agente la ve y la retira', (await q('select listar_propuestas_agente($1) l', [TA]))[0].l.some(f => f.id === id2) && (await q('select retirar_propuesta_agente($1,$2) r', [TA, id2]))[0].r === true);
  await db.exec(leer('supabase/agente_horario_propuestas.sql'));
  chk('el SQL se puede volver a aplicar', true);
  chk('sin tabla nueva', !/create table/i.test(leer('supabase/agente_horario_propuestas.sql')));

  console.log('\n=== El conector ===');
  const ctx = {
    console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['proponer_horario'], validarPropuestaHorario,
    AbortSignal, leerJson: peticion => peticion.json(),
    fetch: async (url, options) => { llamadas.push({ url, options }); const n = url.split('/').pop(); return { ok: true, json: async () => n === 'agente_datos' ? estado : ID }; },
    module: { exports: {} }, exports: {},
  };
  const llamadas = [], ID = '11111111-2222-4333-8444-555555555555';
  const estado = { ramos: [{ id: 'r1', nombre: 'Curso sintético', sigla: 'SYN100', categorias: [], origen: { ramoKey: 'SYN100' }, horario: [{ dias: ['L'], inicio: '08:00', fin: '09:00' }] }] };
  vm.createContext(ctx);
  vm.runInContext(leer('engine.js'), ctx);
  ctx.motorCompartido = { gh_crearCalculoRamo: ctx.module.exports.gh_crearCalculoRamo };
  vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__mcp={onRequestPost};', ctx);
  const llamar = async args => (await (await ctx.__mcp.onRequestPost({ params: { ruta: [TOKEN] }, request: { json: async () => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'proponer_horario', arguments: args } }) } })).json());
  let r = await llamar({ ramo: 'SYN100', fuente: 'Horario sintético', bloques: [{ dias: ['martes'], inicio: '10:00', fin: '11:20' }] });
  const salida = JSON.parse(r.result.content[0].text);
  const cuerpo = JSON.parse(llamadas.find(x => x.url.endsWith('/proponer_horario_agente')).options.body);
  chk('manda letras de día y la clave del ramo', cuerpo.p_bloques[0].dias[0] === 'M' && cuerpo.p_ramo_key === 'SYN100' && cuerpo.p_token === TOKEN);
  chk('avisa que no está guardado y que reemplaza', /NO está guardado/.test(salida.mensaje) && /reemplaza/.test(salida.mensaje));
  r = await llamar({ ramo: 'ZZZ999', fuente: 'x', bloques: [{ dias: ['lunes'], inicio: '08:00', fin: '09:00' }] });
  chk('ramo que no está: error', !!r.error);

  console.log('\n=== La app: revisar y guardar ===');
  const el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {}, contains() { return false } }, hidden: false, addEventListener() {}, appendChild() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelector() { return null }, querySelectorAll() { return [] }, innerHTML: '', textContent: '' });
  const els = {}; const get = id => els[id] || (els[id] = el());
  const app = { window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
    document: { getElementById: get, createElement: el, addEventListener() {}, documentElement: el(), querySelector: () => null, querySelectorAll: () => [], body: el() },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} }, navigator: {}, location: { origin: '', pathname: '/', hash: '' }, setTimeout, clearTimeout, console, syncToCloud() {} };
  vm.createContext(app); vm.runInContext(['data.js', 'engine.js', 'app.js', 'render-main.js'].map(leer).join('\n'), app);
  const run = s => vm.runInContext(s, app);
  app.filas = [{ id: ID, tipo: 'horario', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Horario sintético', evaluaciones: [{ dias: ['L', 'W'], inicio: '08:20', fin: '09:30', sala: 'B12', tipo: 'Cátedra' }, { dias: ['V'], inicio: '14:00', fin: '15:10', tipo: 'Ayudantía' }] }];
  app.rpcs = [];
  run(`enAppNativa=()=>true;renderHome=()=>{};currentUser={id:'u1'};openModal=()=>{};closeModal=()=>{};showToast=()=>{};save=()=>{guardados=(typeof guardados==='number'?guardados:0)+1};
    S.ramos=[{id:'r1',nombre:'Curso sintético',origen:{ramoKey:'SYN100'},categorias:[],horario:[{dias:['V'],inicio:'14:00',fin:'15:10',tipo:'Ayudantía',noVoy:true},{dias:['J'],inicio:'09:00',fin:'10:00'}]}];
    supabaseClient={rpc:async(n,a)=>{rpcs.push({n,a});return n==='listar_propuestas_pauta_agente'?{data:filas,error:null}:{data:[],error:null}}};`);
  await run('cargarPropuestasPautaAgente()');
  chk('carga la propuesta de horario', run('propuestasHorarioVigentes().length') === 1);
  chk('sale en «De tu agente» con su destino', /Horario de clases/.test(get('home-agente').innerHTML) && new RegExp(`data-accion="abrirPropuestaHorario" data-args="\\[&quot;${ID}&quot;\\]"`).test(get('home-agente').innerHTML));
  chk('nada se guardó al cargar', run('S.ramos[0].horario.length') === 2 && run('typeof guardados') === 'undefined');
  run(`abrirPropuestaHorario('${ID}')`);
  const hoja = get('modal-content').innerHTML;
  chk('la hoja dice qué llega y qué reemplaza', /lun, mié · 08:20–09:30/.test(hoja) && /Reemplaza los 2 bloques/.test(hoja) && /Todavía no está guardado/.test(hoja));
  run('abrirEditorHorario=o=>{editor=o}');
  run(`revisarPropuestaHorario('${ID}')`);
  chk('el editor abre con la ayudantía todavía apagada', run('editor.bloques.find(b=>b.tipo==="Ayudantía").noVoy') === true && run('editor.bloques.length') === 2);
  run('editor.alGuardar(copiarHorario(editor.bloques))');
  chk('al guardar se reemplaza el horario y se guarda una vez', run('S.ramos[0].horario.length') === 2 && run('S.ramos[0].horario[0].inicio') === '08:20' && run('guardados') === 1);
  await new Promise(r => setTimeout(r, 0));
  chk('y se marca aplicada', app.rpcs.some(x => x.n === 'resolver_propuesta_pauta_agente' && x.a.p_id === ID && x.a.p_accion === 'aplicada'));
  chk('y deja de estar pendiente', run('propuestasHorarioVigentes().length') === 0);
  await run('cargarPropuestasPautaAgente()');
  run(`S.ramos[0].horario=[]`);
  run(`revisarPropuestaHorario('${ID}');S.ramos[0].horario=[{dias:['L'],inicio:'07:00',fin:'08:00'}]`);
  chk('si el horario cambió mientras revisaba, no lo pisa', /cambió/.test(run('editor.alGuardar(copiarHorario(editor.bloques))')) && run('S.ramos[0].horario[0].inicio') === '07:00');
  run(`currentUser={id:'u2'}`);
  chk('otra cuenta no ve la propuesta', run('propuestasHorarioVigentes().length') === 0);

  console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
  process.exit(fail ? 1 : 0);
})();
