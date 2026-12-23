// proponer_cambio_clase y proponer_semestres_anteriores (#1444): un cambio de
// una clase un día y semestres cerrados con nota final, como propuestas que la
// persona revisa en la app. Datos sintéticos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,NOMBRES,textoCorto,validarCambioClase,validarSemestresAnteriores,leerSemestre};', H);
const { HERRAMIENTAS, NOMBRES, validarCambioClase: vc, validarSemestresAnteriores: vs, leerSemestre } = H.__H;
const TOKEN = 'c'.repeat(64), ID = '11111111-2222-4333-8444-555555555555', ID2 = '11111111-2222-4333-8444-666666666666';
const LUNES = '2026-12-14';

(async () => {
  console.log('=== Herramientas y validación ===');
  for (const n of ['proponer_cambio_clase', 'proponer_semestres_anteriores']) chk(n + ' existe y es propuesta', HERRAMIENTAS.some(h => h.nombre === n && h.tipo === 'propuesta') && NOMBRES.includes(n));
  chk('suspendida pasa', !!vc({ fecha: LUNES, suspendida: true, fuente: 'Correo' }).marca);
  chk('suspendida con sala no', /suspendida/.test(vc({ fecha: LUNES, suspendida: true, sala: 'K1', fuente: 'x' }).error));
  chk('sin cambio no', /suspende/.test(vc({ fecha: LUNES, fuente: 'x' }).error));
  chk('hora sin fin no', /nuevoFin/.test(vc({ fecha: LUNES, nuevoInicio: '10:00', fuente: 'x' }).error));
  chk('fecha inexistente no', /AAAA-MM-DD/.test(vc({ fecha: '2026-02-30x', sala: 'K', fuente: 'x' }).error));
  chk('30 de febrero no', /AAAA-MM-DD/.test(vc({ fecha: '2026-02-30', suspendida: true, fuente: 'correo' }).error));
  chk('mes 13 no', /AAAA-MM-DD/.test(vc({ fecha: '2026-13-01', sala: 'K', fuente: 'x' }).error));
  chk('29 de febrero de un bisiesto sí', vc({ fecha: '2028-02-29', suspendida: true, fuente: 'correo' }).marca?.fecha === '2028-02-29');
  chk('lee 2025-1, verano y TAV', JSON.stringify([leerSemestre('2025-1'), leerSemestre('Verano 2025'), leerSemestre('TAV 2024')]) === '[{"anio":2025,"periodo":"1"},{"anio":2025,"periodo":"v"},{"anio":2024,"periodo":"v"}]');
  chk('semestre raro no', /no es un semestre/.test(vs({ fuente: 'x', semestres: [{ semestre: 'primero', ramos: [{ nombre: 'A', notaFinal: 5 }] }] }).error));
  chk('semestre repetido no', /dos veces/.test(vs({ fuente: 'x', semestres: [{ semestre: '2025-1', ramos: [{ nombre: 'A', notaFinal: 5 }] }, { semestre: '2025 - 1', ramos: [{ nombre: 'B', notaFinal: 5 }] }] }).error));
  chk('nota fuera de escala no', /1,0 a 7,0/.test(vs({ fuente: 'x', semestres: [{ semestre: '2025-1', ramos: [{ nombre: 'A', notaFinal: 70 }] }] }).error));

  console.log('\n=== La base ===');
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite(), q = async (sql, p = []) => (await db.query(sql, p)).rows;
  const fallo = async (sql, p) => { try { await q(sql, p); return ''; } catch (e) { return e.message; } };
  await db.exec(leer('bin/supabase-stubs.sql'));
  for (const f of ['agente_mcp', 'agente_sin_pgcrypto', 'agente_propuestas', 'agente_notas_propuestas', 'agente_fechas_propuestas', 'agente_ramos_propuestas', 'agente_propuestas_gestion', 'agente_programa_ajustes', 'agente_horario_propuestas', 'agente_datos_ramo_propuestas', 'agente_ausencia_recorreccion', 'agente_clase_semestres']) await db.exec(leer('supabase/' + f + '.sql'));
  const ANA = '00000000-0000-0000-0000-000000000001', TA = 'a'.repeat(64);
  await q('insert into auth.users(id) values($1)', [ANA]);
  await q("insert into agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day')", [ANA, TA]);
  const sc = 'select proponer_cambio_clase_agente($1,$2,$3,$4::jsonb,$5) id';
  const a = (await q(sc, [TA, 'Curso', 'SYN100', JSON.stringify({ fecha: LUNES, inicio: '08:20', suspendida: true }), 'Correo']))[0].id;
  const b = (await q(sc, [TA, 'Curso', 'SYN100', JSON.stringify({ fecha: LUNES, inicio: '08:20', sala: 'K2' }), 'Correo']))[0].id;
  await q(sc, [TA, 'Curso', 'SYN100', JSON.stringify({ fecha: '2026-12-21', inicio: '08:20', suspendida: true }), 'Correo']);
  const est = async id => (await q('select status from agent_pauta_proposals where id=$1', [id]))[0].status;
  chk('la misma clase el mismo día reemplaza; otro día convive', await est(a) === 'descartada' && await est(b) === 'pendiente' && (await q("select count(*)::int n from agent_pauta_proposals where tipo='clase' and status='pendiente'"))[0].n === 2);
  chk('suspendida con sala no entra', /Propuesta inválida/.test(await fallo(sc, [TA, 'C', 'k', JSON.stringify({ fecha: LUNES, inicio: '08:20', suspendida: true, sala: 'X' }), 'f'])));
  chk('sin hora de la clase no entra', /Propuesta inválida/.test(await fallo(sc, [TA, 'C', 'k', JSON.stringify({ fecha: LUNES, sala: 'X' }), 'f'])));
  chk('claves raras no entran', /Propuesta inválida/.test(await fallo(sc, [TA, 'C', 'k', JSON.stringify({ fecha: LUNES, inicio: '08:20', sala: 'X', nota: 7 }), 'f'])));
  const ss = 'select proponer_semestres_agente($1,$2::jsonb,$3) id';
  const sem = [{ anio: 2025, periodo: '2', ramos: [{ nombre: 'Curso A', sigla: 'SYN101', creditos: 10, nota: 5.5 }] }];
  const s1 = (await q(ss, [TA, JSON.stringify(sem), 'Ficha']))[0].id;
  const s2 = (await q(ss, [TA, JSON.stringify(sem), 'Ficha']))[0].id;
  chk('una nueva de semestres reemplaza a la anterior', await est(s1) === 'descartada' && await est(s2) === 'pendiente');
  chk('nota 8 no entra', /Propuesta inválida/.test(await fallo(ss, [TA, JSON.stringify([{ anio: 2025, periodo: '2', ramos: [{ nombre: 'A', nota: 8 }] }]), 'f'])));
  chk('periodo raro no entra', /Propuesta inválida/.test(await fallo(ss, [TA, JSON.stringify([{ anio: 2025, periodo: '3', ramos: [{ nombre: 'A', nota: 5 }] }]), 'f'])));
  chk('sin fuente no entra', /dónde/.test(await fallo(ss, [TA, JSON.stringify(sem), ' '])));
  chk('token vencido no entra', /conexión/.test(await fallo(ss, ['z'.repeat(64), JSON.stringify(sem), 'f'])));
  const def = (await q('select pg_get_constraintdef(oid) d from pg_constraint where conname=$1', ['agent_pauta_proposals_tipo_chk']))[0].d;
  chk('el check conserva los tipos anteriores', ['horario', 'datos', 'ausencia', 'recorreccion', 'clase', 'semestres', 'programa'].every(t => def.includes(t)));
  await db.exec(leer('supabase/agente_clase_semestres.sql'));
  chk('reaplicable y sin tabla nueva', !/create table/i.test(leer('supabase/agente_clase_semestres.sql')));

  console.log('\n=== El conector ===');
  const llamadas = [];
  const estado = {
    historial: [{ label: '2025-1', ramos: [] }],
    ramos: [{ id: 'r1', nombre: 'Curso sintético', sigla: 'SYN100', origen: { ramoKey: 'SYN100' }, categorias: [], horario: [
      { id: 'b1', dias: ['L', 'W'], inicio: '08:20', fin: '09:30', sala: 'K201', tipo: 'Cátedra' },
      { id: 'b2', dias: ['L'], inicio: '14:00', fin: '15:10', tipo: 'Ayudantía' }] }],
  };
  const ctx = { console, Response, structuredClone, Intl, Date, HERRAMIENTAS: [], NOMBRES: ['proponer_cambio_clase', 'proponer_semestres_anteriores'],
    AbortSignal, leerJson: peticion => peticion.json(),
    textoCorto: H.__H.textoCorto, validarCambioClase: vc, validarSemestresAnteriores: vs,
    fetch: async (url, options) => { llamadas.push({ url, options }); return { ok: true, json: async () => url.endsWith('agente_datos') ? estado : ID }; }, module: { exports: {} }, exports: {} };
  vm.createContext(ctx); vm.runInContext(leer('engine.js'), ctx);
  ctx.motorCompartido = { gh_crearCalculoRamo: ctx.module.exports.gh_crearCalculoRamo };
  vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '') + '\n;globalThis.__mcp={onRequestPost};', ctx);
  const llamar = async (name, args) => (await (await ctx.__mcp.onRequestPost({ params: { ruta: [TOKEN] }, request: { json: async () => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) } })).json());
  const err = r => r.error?.message || '';
  const ultimo = rpc => JSON.parse(llamadas.filter(x => x.url.endsWith('/' + rpc)).pop().options.body);
  let r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, suspendida: true, fuente: 'x' });
  chk('dos clases ese día: pide cuál', /más de una clase/.test(err(r)));
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: '2026-12-15', suspendida: true, fuente: 'x' });
  chk('sin clase ese día: lo dice', /no tiene clases los martes/.test(err(r)));
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '10:00', sala: 'B1', fuente: 'x' });
  chk('hora que no calza: dice cuáles hay', /08:20, 14:00/.test(err(r)));
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: '2026-12-16', sala: 'B12', fuente: 'Correo sintético' });
  chk('una sola clase ese día: la toma sola', ultimo('proponer_cambio_clase_agente').p_cambio.inicio === '08:20' && ultimo('proponer_cambio_clase_agente').p_cambio.sala === 'B12' && /solo para ese día/.test(r.result?.content?.[0]?.text || ''));
  const bloques = estado.ramos[0].horario;
  const cuantosCambios = () => llamadas.filter(x => x.url.endsWith('/proponer_cambio_clase_agente')).length;
  bloques[0].cambios = { [LUNES]: { inicio: '10:00', fin: '11:10' } };
  let totalCambios = cuantosCambios();
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '10:00', sala: 'B12', fuente: 'Correo' });
  chk('con un cambio ya guardado ese día no propone otro (la app lo pisaría)',
    /ya tiene un cambio guardado/.test(err(r)) && cuantosCambios() === totalCambios);
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '08:20', sala: 'B12', fuente: 'Correo' });
  chk('por la hora habitual tampoco pisa el cambio guardado', /ya tiene un cambio guardado/.test(err(r)) && cuantosCambios() === totalCambios);
  delete bloques[0].cambios;
  bloques.push({ dias: ['J'], inicio: '14:00', fin: '15:10', cambios: { '2026-12-17': { fecha: LUNES, inicio: '17:00', fin: '18:10' } } });
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '14:00', sala: 'B12', fuente: 'Correo' });
  chk('una clase movida a ese día no compite por su hora habitual',
    !err(r) && cuantosCambios() === totalCambios + 1 && ultimo('proponer_cambio_clase_agente').p_cambio.inicio === '14:00');
  bloques.pop();
  bloques[0].cambios = {};
  bloques[0].cambios[LUNES] = { inicio: '14:00', fin: '15:10' };
  totalCambios = cuantosCambios();
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '14:00', sala: 'B12', fuente: 'Correo' });
  chk('si coinciden dos clases en la misma hora, no envía una propuesta al azar',
    /dos clases.*misma hora/.test(err(r)) && cuantosCambios() === totalCambios);
  bloques[0].cambios[LUNES] = { noVoy: true };
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '08:20', sala: 'B12', fuente: 'Correo' });
  chk('una clase marcada como no voy no admite propuestas', !!err(r) && cuantosCambios() === totalCambios);
  bloques[0].cambios[LUNES] = { fecha: '2026-12-15', inicio: '10:00', fin: '11:10' };
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '08:20', sala: 'B12', fuente: 'Correo' });
  chk('una clase movida no admite propuestas sobre el día anterior', !!err(r) && cuantosCambios() === totalCambios);
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: '2026-12-15', inicio: '10:00', sala: 'B12', fuente: 'Correo' });
  chk('explica dónde revisar una clase trasladada y evita guardar otra fecha', /movida/.test(err(r)) && cuantosCambios() === totalCambios);
  bloques.push({ dias: ['L'], inicio: '08:20', fin: '09:30', noVoy: true });
  delete bloques[0].cambios;
  r = await llamar('proponer_cambio_clase', { ramo: 'SYN100', fecha: LUNES, inicio: '08:20', sala: 'B12', fuente: 'Correo' });
  chk('dos bloques con la misma referencia habitual requieren distinguirlos en Horario',
    /más de un bloque.*hora habitual/.test(err(r)) && cuantosCambios() === totalCambios);
  bloques.pop();
  r = await llamar('proponer_semestres_anteriores', { fuente: 'Ficha sintética', semestres: [
    { semestre: '2025-1', ramos: [{ nombre: 'Ya está', notaFinal: 5 }] },
    { semestre: '2025-2', ramos: [{ nombre: 'Curso A', sigla: 'syn101', creditos: 10, notaFinal: 5.55 }] },
    { semestre: '2030-1', ramos: [{ nombre: 'Futuro', notaFinal: 6 }] }] });
  const env = ultimo('proponer_semestres_agente').p_semestres;
  const txt = JSON.parse(r.result?.content?.[0]?.text || '{}');
  chk('manda solo lo que se puede agregar', env.length === 1 && env[0].anio === 2025 && env[0].periodo === '2' && env[0].ramos[0].sigla === 'SYN101' && env[0].ramos[0].nota === 5.55);
  chk('y dice lo que quedó fuera', JSON.stringify(txt.sinAgregar) === '["2025-1","2030-1"]');
  r = await llamar('proponer_semestres_anteriores', { fuente: 'x', semestres: [{ semestre: '2025-1', ramos: [{ nombre: 'A', notaFinal: 5 }] }] });
  chk('si nada se puede agregar, error', /ya está en el historial/.test(err(r)));

  console.log('\n=== La app ===');
  const el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {}, contains() { return false } }, hidden: false, addEventListener() {}, appendChild() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelector() { return null }, querySelectorAll() { return [] }, innerHTML: '', textContent: '' });
  const els = {}; const get = id => els[id] || (els[id] = el());
  const app = { window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
    document: { getElementById: get, createElement: el, addEventListener() {}, documentElement: el(), querySelector: () => null, querySelectorAll: () => [], body: el() },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} }, navigator: {}, location: { origin: '', pathname: '/', hash: '' }, setTimeout, clearTimeout, console, syncToCloud() {} };
  vm.createContext(app); vm.runInContext(['data.js', 'engine.js', 'app.js', 'render-main.js'].map(leer).join('\n'), app);
  const run = s => vm.runInContext(s, app);
  app.filas = [
    { id: ID, tipo: 'clase', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Correo sintético', evaluaciones: { fecha: LUNES, inicio: '08:20', suspendida: true } },
    { id: ID2, tipo: 'semestres', ramo: 'Semestres anteriores', ramo_key: 'historial', fuente: 'Ficha sintética', evaluaciones: [
      { anio: 2025, periodo: '1', ramos: [{ nombre: 'Ya está', nota: 5 }] },
      { anio: 2025, periodo: '2', ramos: [{ nombre: 'Curso A', sigla: 'SYN101', creditos: 10, nota: 5.5 }, { nombre: 'Curso B', nota: 4.2 }] }] }];
  app.rpcs = [];
  run(`enAppNativa=()=>true;renderHome=()=>{};renderStats=()=>{};track=()=>{};esCuentaProfesor=()=>false;currentUser={id:'u1'};openModal=()=>{};closeModal=()=>{};showToast=()=>{};save=()=>{guardados=(typeof guardados==='number'?guardados:0)+1};
    S.historial=[{id:'h1',label:'2025-1',ramos:[]}];
    S.ramos=[{id:'r1',nombre:'Curso sintético',origen:{ramoKey:'SYN100'},categorias:[],horario:[{id:'b1',dias:['L','W'],inicio:'08:20',fin:'09:30',sala:'K201',tipo:'Cátedra'}]}];
    supabaseClient={rpc:async(n,a)=>{rpcs.push({n,a});return n==='listar_propuestas_pauta_agente'?{data:filas,error:null}:{data:[],error:null}}};`);
  await run('cargarPropuestasPautaAgente()');
  const caja = get('home-agente').innerHTML;
  chk('las dos salen en «De tu agente»', /Clase del .* · Suspendida/.test(caja) && /2 ramos de 2025-2/.test(caja));
  chk('nada cambió al cargar', !run('S.ramos[0].horario[0].cambios') && run('S.historial.length') === 1);
  run(`abrirPropuestaClase('${ID}')`);
  chk('la hoja muestra antes y después', /08:20–09:30/.test(get('modal-content').innerHTML) && /Suspendida<\/b>/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaClase('${ID}')`);
  await new Promise(r => setTimeout(r, 0));
  chk('guarda solo ese día como «no voy»', JSON.stringify(run('S.ramos[0].horario[0].cambios')) === `{"${LUNES}":{"noVoy":true}}` && !run('S.ramos[0].horario[0].noVoy'));
  chk('y la marca aplicada', app.rpcs.some(x => x.a && x.a.p_id === ID && x.a.p_accion === 'aplicada'));
  run(`abrirPropuestaSemestres('${ID2}')`);
  const hoja = get('modal-content').innerHTML;
  chk('la revisión es la de semestres anteriores, con la fuente', /Revisa antes de guardar/.test(hoja) && /Ficha sintética/.test(hoja) && /Curso A/.test(hoja) && !/Ya está<\/span>/.test(hoja));
  chk('«Atrás» pasa a Descartar', /descartarPropuestaSemestres/.test(hoja) && !/openAvanceCurricular/.test(hoja));
  run('guardarAvanceCurricular()');
  await new Promise(r => setTimeout(r, 0));
  chk('agrega el semestre al historial en orden, sin tocar el que estaba', JSON.stringify(run('S.historial.map(h=>h.label)')) === '["2025-2","2025-1"]' && run('S.historial[0].ramos.length') === 2 && run('S.historial[0].ramos[0].avgOverride') === 5.5);
  chk('y la marca aplicada', app.rpcs.some(x => x.a && x.a.p_id === ID2 && x.a.p_accion === 'aplicada'));
  app.rpcs.length = 0;
  await run('cargarPropuestasPautaAgente()');
  await new Promise(r => setTimeout(r, 0));
  const despues = get('home-agente').innerHTML;
  chk('si ya está hecho, se cierra solo', !/Semestres anteriores/.test(despues) && !/Suspendida/.test(despues) && app.rpcs.filter(x => x.a && x.a.p_accion === 'aplicada').length === 2);
  // Un semestre que todavía tiene sus ramos sin archivar: la propuesta espera.
  app.rpcs.length = 0;
  run(`semestreReal=semestreEnCursoAvance;semestreEnCursoAvance=()=>'2026-2'`);
  app.filas = [{ id: ID2, tipo: 'semestres', ramo: 'Semestres anteriores', ramo_key: 'historial', fuente: 'Ficha', evaluaciones: [{ anio: 2026, periodo: '2', ramos: [{ nombre: 'Curso C', nota: 5 }] }] }];
  await run('cargarPropuestasPautaAgente()');
  await new Promise(r => setTimeout(r, 0));
  chk('una propuesta del semestre en curso no se muestra ni se da por aplicada', !/Semestres anteriores/.test(get('home-agente').innerHTML) && !app.rpcs.some(x => x.a && x.a.p_accion));
  run(`semestreEnCursoAvance=()=>'TAV 2027';renderAgenteInicio()`);
  chk('y aparece cuando ese semestre cierra', /1 ramo de 2026-2/.test(get('home-agente').innerHTML));
  run('semestreEnCursoAvance=semestreReal');
  console.log('\n=== El conector y la app cortan en el mismo semestre ===');
  const cortes = [];
  for (const dia of ['2026-11-20', '2026-12-14', '2026-12-15', '2027-01-10', '2027-02-28', '2027-03-01', '2027-07-14', '2027-07-15', '2027-08-02'])
    for (const periodoRamos of [null, '2026-2', '2027-1', '2027-2']) {
      const e = { tenant: 'uc', historial: [], ramos: periodoRamos ? [{ id: 'r1' }] : [], periodoRamos };
      app.e = ctx.e = e;
      const enApp = run(`ordenSemestre(semestreEnCursoAvance(e,new Date('${dia}T12:00:00')))`), enConector = vm.runInContext(`ordenSemestreEnCurso(e,'${dia}')`, ctx);
      if (enApp !== enConector) cortes.push(`${dia} ${periodoRamos}: ${enApp} ≠ ${enConector}`);
    }
  // Cerca de medianoche de Chile, el mismo instante en los dos lados.
  for (const instante of ['2026-12-15T01:30:00Z', '2026-12-15T04:00:00Z', '2027-07-15T03:30:00Z', '2027-07-15T04:30:00Z'])
    for (const periodoRamos of [null, '2026-2']) {
      const e = { tenant: 'uc', historial: [], ramos: periodoRamos ? [{ id: 'r1' }] : [], periodoRamos };
      app.e = ctx.e = e;
      const enApp = run(`ordenSemestre(semestreEnCursoAvance(e,new Date('${instante}')))`), enConector = vm.runInContext(`ordenSemestreEnCurso(e,hoyChile(new Date('${instante}')))`, ctx);
      if (enApp !== enConector) cortes.push(`${instante} ${periodoRamos}: ${enApp} ≠ ${enConector}`);
    }
  chk('mismo corte en cada fecha' + (cortes.length ? ': ' + cortes.join('; ') : ''), !cortes.length);
  app.filas = [{ id: ID, tipo: 'clase', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Correo', evaluaciones: { fecha: LUNES, inicio: '11:00', sala: 'B1' } }];
  await run('cargarPropuestasPautaAgente()');
  run(`abrirPropuestaClase('${ID}')`);
  chk('clase que ya no está: solo descartar', /ya no está en tu horario/.test(get('modal-content').innerHTML) && !/aplicarPropuestaClase/.test(get('modal-content').innerHTML));
  const proponerClase = async (cambio, anterior) => {
    app.filas = [{ id: ID, tipo: 'clase', ramo: 'Curso sintético', ramo_key: 'SYN100', fuente: 'Correo',
      evaluaciones: { fecha: LUNES, inicio: '08:20', ...cambio } }];
    app.anterior = anterior;
    run(`S.ramos[0].horario[0].cambios = { '${LUNES}': anterior };`);
    await run('cargarPropuestasPautaAgente()');
    run(`abrirPropuestaClase('${ID}')`);
  };
  const cambioGuardado = () => JSON.parse(JSON.stringify(run(`S.ramos[0].horario[0].cambios['${LUNES}']`)));
  await proponerClase({ sala: 'B2' }, { inicio: '10:00', fin: '11:20', sala: 'B1' });
  chk('el antes del cambio de sala muestra la de ese día', /B1<\/span>/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaClase('${ID}')`);
  chk('cambiar solo la sala conserva la hora de ese día', JSON.stringify(cambioGuardado()) === '{"inicio":"10:00","fin":"11:20","sala":"B2"}');
  await proponerClase({ nuevoInicio: '13:00', nuevoFin: '14:00' }, { inicio: '10:00', fin: '11:20', sala: 'B1', fecha: '2026-12-15' });
  chk('el antes del cambio de hora muestra la de ese día', /10:00–11:20/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaClase('${ID}')`);
  chk('cambiar solo la hora conserva la fecha movida y la sala personal', JSON.stringify(cambioGuardado()) === '{"inicio":"13:00","fin":"14:00","fecha":"2026-12-15","sala":"B1"}');
  await proponerClase({ sala: 'B2' }, { noVoy: true });
  chk('una clase marcada como no voy solo se puede descartar', !/aplicarPropuestaClase/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaClase('${ID}')`);
  chk('un cambio de sala no reactiva una clase marcada como no voy', cambioGuardado().noVoy === true);
  await proponerClase({ suspendida: true }, { inicio: '10:00', fin: '11:20', fecha: '2026-12-15' });
  chk('una suspensión del día original no se puede aplicar al traslado', !/aplicarPropuestaClase/.test(get('modal-content').innerHTML));
  run(`aplicarPropuestaClase('${ID}')`);
  chk('la clase movida sigue en su fecha', cambioGuardado().fecha === '2026-12-15');
  console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
  process.exit(fail ? 1 : 0);
})();
