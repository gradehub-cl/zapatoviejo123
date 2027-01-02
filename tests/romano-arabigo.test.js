// El mismo ramo y la misma evaluación escritos con número romano o arábigo (o
// con espacios de más) cuentan como uno al juntar reportes de pauta
// (2026-11-28): «Contabilidad 1» = «Contabilidad I», «Solemne II» = «Solemne 2».
// Se prueban los límites («X I» no es «X» ni «X II»; «I1» sigue siendo
// Interrogación 1), que lo ya guardado se siga reconociendo sin reescribirlo,
// qué claves de las mallas cambian y que la app y el servidor digan lo mismo.
// Ramos y pautas sintéticos.
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false; } },
  value: '', innerHTML: '', textContent: '', focus() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null; }, querySelectorAll() { return []; }, querySelector() { return stub; }, dataset: {} };
const ctx = { window: { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: stub, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }, navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console };
vm.createContext(ctx);
const MALLAS = fs.readdirSync(raiz).filter(f => /^mallas-[a-z]+\.js$/.test(f));
for (const f of ['data.js', 'engine.js', 'app.js', ...MALLAS]) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx, { filename: f });
const run = c => vm.runInContext(c, ctx);
const J = JSON.stringify;
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const clave = (nombre, tenant = 'fen') => run(`ramoKey(${J(nombre)},${J(tenant)},null)`);
const cat = (nombre, claves, tenant = 'fen') => run(`claveCatalogo(${J(nombre)},${J(claves)},${J(tenant)})`);
const h = (est, regla) => run('huellaEstructura')(est, regla);
const n = (nombre, regla) => run('nombreHuella')(nombre, regla);

const romana = [{ nombre: 'Solemne I', peso: 30 }, { nombre: 'Solemne II', peso: 30 }, { nombre: 'Examen', peso: 40 }];
const arabiga = [{ nombre: 'Solemne 1', peso: 30 }, { nombre: 'solemne  2', peso: 30 }, { nombre: 'Examen', peso: 40 }];
const serieRomana = [{ nombre: 'Control I', peso: 20 }, { nombre: 'Control II', peso: 20 }, { nombre: 'Control III', peso: 20 }, { nombre: 'Examen', peso: 40 }];
const serieJunta = [{ nombre: 'Controles', peso: 60, slots: 3 }, { nombre: 'Examen', peso: 40 }];
const casos = [
  romana, arabiga, serieRomana, serieJunta,
  [{ nombre: 'P I', peso: 50 }, { nombre: 'Prueba 2', peso: 50 }],
  [{ nombre: 'I1', peso: 30 }, { nombre: 'Interrogación II ', peso: 30 }, { nombre: 'Taller IA', peso: 20 }, { nombre: 'Plan C', peso: 20 }],
  [{ nombre: 'I', peso: 40 }, { nombre: 'Prueba de la Unidad IV', peso: 30 }, { nombre: 'Informe X', peso: 30 }],
  [{ nombre: 'Etapa V de Proyecto', peso: 50 }, { nombre: 'Lab IX', peso: 25 }, { nombre: 'Tarea VIII', peso: 25 }],
];

(async () => {
  console.log('\n=== El ramo: una sola clave ===');
  chk('«Contabilidad I» = «Contabilidad 1» = «contabilidad  i»',
    clave('Ramo Sintético I') === 'ramo sintetico i' && clave('Ramo Sintético 1') === 'ramo sintetico i' && clave('ramo  sintético   i ') === 'ramo sintetico i');
  chk('del 1 al 10', ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'].every((r, i) => clave('Ramo Sintético ' + (i + 1)) === 'ramo sintetico ' + r));
  chk('«X I» no es «X» ni «X II»', clave('Ramo Sintético 1') !== clave('Ramo Sintético') && clave('Ramo Sintético 1') !== clave('Ramo Sintético II'));
  chk('solo el número final: «Taller 2 de Diseño» y «Plan V de Estudios» no cambian',
    clave('Taller 2 de Diseño') === 'taller 2 de diseno' && clave('Plan V de Estudios') === 'plan v de estudios');
  chk('ni un año, un 11 o un número pegado', clave('Seminario 2026') === 'seminario 2026' && clave('Ramo 11') === 'ramo 11' && clave('Web2') === 'web2');
  chk('el sinónimo se reconoce con espacios de más', clave('Métodos  Cuantitativos') === clave('Métodos Cuantitativos I'));
  chk('en la UC un ramo sin sigla también', clave('Ramo Sintético Inexistente 3', 'uc') === 'ramo sintetico inexistente iii');

  console.log('\n=== Buscar en el catálogo ===');
  const fen = run(`[...new Set(Object.values(MALLA).flatMap(c=>Object.values(c).flat()))]`);
  chk('«Métodos Matemáticos 2» encuentra el de la malla', cat('Métodos Matemáticos 2', fen) === 'Métodos Matemáticos II');
  chk('«metodos  matematicos 2» también', cat('metodos  matematicos 2', fen) === 'Métodos Matemáticos II');
  chk('la coincidencia exacta manda', cat('Ramo Sintético 1', ['Ramo Sintético I', 'Ramo Sintético 1']) === 'Ramo Sintético 1');
  chk('«X 1» no encuentra «X II»', cat('Ramo Sintético 1', ['Ramo Sintético II']) === null);
  chk('«Gestión de Personas I» no recibe «Gestión de Personas» (ambos en la malla)',
    fen.includes('Gestión de Personas') && fen.includes('Gestión de Personas I') && cat('Gestión de Personas I', ['Gestión de Personas']) === null);
  chk('ni escrito «Gestión de Personas 1»', cat('Gestión de Personas 1', ['Gestión de Personas']) === null && cat('Gestión de Personas 1', fen) === 'Gestión de Personas I');
  chk('el rescate «Contabilidad I» → «Contabilidad» sigue igual', cat('Contabilidad I', ['Contabilidad']) === 'Contabilidad');

  console.log('\n=== Las claves de las mallas ===');
  const base = run(`(()=>{const out=[];
    for(const t of ['fen','uc']){const m=mallaFor(t)||{};for(const c in m)for(const s in m[c])(m[c][s]||[]).forEach(x=>out.push(x));}
    for(const t in PRESETS_POR_TENANT)out.push(...Object.keys(PRESETS_POR_TENANT[t]||{}));
    for(const t in CREDITOS_POR_TENANT)out.push(...Object.keys(CREDITOS_POR_TENANT[t]||{}));
    for(const t in SINONIMOS)out.push(...Object.keys(SINONIMOS[t]),...Object.values(SINONIMOS[t]));
    return out.filter(x=>typeof x==='string'&&normRamo(x)!==normName(x));})()`);
  chk(`mallas FEN y UC, pautas, créditos y sinónimos: ninguna clave cambia (${base.join(', ') || 'ninguna'})`, base.length === 0);
  // Las mallas que se cargan aparte sí traen ramos con número arábigo: su clave
  // pasa a romano (la PR lo explica). Acá se fija que sea SOLO en esos.
  const extra = run(`(()=>{const cambian=[],mal=[];
    for(const t of Object.keys(ARCHIVO_MALLAS)){const nombres=new Set();
      const rec=v=>{if(typeof v==='string')nombres.add(v);else if(Array.isArray(v))v.forEach(rec);else if(v&&typeof v==='object'){if(typeof v.nombre==='string')nombres.add(v.nombre);else Object.values(v).forEach(rec);}};
      rec(mallasExtraDe(t)||{});
      nombres.forEach(x=>{if(normRamo(x)===normName(x))return;cambian.push(t+': '+x);
        if(!/ (10|[1-9])$/.test(normName(x))||normRamo(x)!==normName(x).replace(/ \\d+$/,' '+['','i','ii','iii','iv','v','vi','vii','viii','ix','x'][normName(x).match(/\\d+$/)[0]]))mal.push(x);});}
    return {cambian,mal};})()`);
  chk(`mallas aparte: solo cambian los ramos que terminan en arábigo (${extra.cambian.length})`, extra.cambian.length > 0 && extra.mal.length === 0);
  chk('fuera de la UC son los de UChile, PUCV, UAI, UAndes, UDD, UDP, UNAB, Duoc, UdeC, UTalca, UV y las de Perú (PUCP, UPC, UTP, Continental, UCSS, UPN)', [...new Set(extra.cambian.map(x => x.split(':')[0]).filter(t => t !== 'uc'))].sort().join() === 'duoc,fen,pepucp,peuc,peucss,peupc,peupn,peutp,pucv,uai,uandes,udd,udec,udp,unab,utal,uv');

  console.log('\n=== Lo ya guardado se lee, no se reescribe ===');
  const guardado = { id: 'r', nombre: 'Otro Nombre', origen: { tenant: 'fen', carrera: 'IC', ramoKey: 'ramo  sintetico 2' }, categorias: [], gates: [] };
  run(`S.tenant='fen';S.carrera='IC';globalThis.__g=${J(guardado)};`);
  chk('un ramoKey guardado en arábigo lee el consenso de su ramo', run('claveReporte(__g)') === 'ramo sintetico ii' && run('ramoNormReporte(__g)') === 'ramo sintetico ii');
  chk('y no se reescribe', run('__g.origen.ramoKey') === 'ramo  sintetico 2');
  chk('una clave ya en romano queda igual', run(`claveReporte({nombre:'x',origen:{tenant:'fen',ramoKey:'ramo sintetico ii'}})`) === 'ramo sintetico ii');
  chk('una sigla no se toca', run(`numeroFinalRomano('ZZZ1234')`) === 'ZZZ1234' && run(`numeroFinalRomano(undefined)`) === undefined);
  run(`supabaseClient={rpc:async()=>({data:[{ramo_key:'ramo sintetico 2',respaldos:3},{ramo_key:'ZZZ1234',respaldos:4}],error:null})};currentUser={id:'u'};`);
  const filas = await run(`cargarConsenso('fen')`);
  chk('un reporte guardado con el ramo en arábigo se lee con la clave nueva', filas && filas[0].ramo_key === 'ramo sintetico ii' && filas[1].ramo_key === 'ZZZ1234');

  console.log('\n=== La evaluación: «Solemne II» = «Solemne 2» ===');
  chk('la misma pauta en romano y en arábigo', h(romana) === h(arabiga));
  chk('«Control I, II y III» iguales = «Controles» ×3', h(serieRomana) === h(serieJunta));
  chk('del I al X', ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'].every((r, i) => n('Tarea ' + r) === 'tarea ' + (i + 1)));
  chk('«I1» sigue siendo «Interrogación 1»', n('I1') === 'interrogacion 1' && n('I1') === n('Interrogación I'));
  chk('«P I» = «Prueba 1»', n('P I') === 'prueba 1');
  chk('una letra que no es romano no cambia («Taller IA», «Plan C», «Control R1»)', n('Taller IA') === 'taller ia' && n('Plan C') === 'plan c' && n('Control R1') === 'control r 1');
  chk('un romano solo o en medio no cambia', n('I') === 'i' && n('V') === 'v' && n('Etapa V de Proyecto') === 'etapa v proyecto');
  chk('«Solemne I» no es «Solemne II»', n('Solemne I') !== n('Solemne II'));

  console.log('\n=== Las reglas anteriores siguen igual ===');
  chk('la del 2026-11-21 no conocía romanos', n('Tarea II', 'sinRomanos') === 'tarea ii' && n('I1', 'sinRomanos') === 'interrogacion 1' && n('Control de Lectura', 'sinRomanos') === 'control lectura');
  chk('la del 2026-10-05, ni abreviaturas ni romanos', n('Tarea II', true) === 'tarea ii' && n('I1', true) === 'i 1' && n('Control de Lectura', true) === 'control de lectura');
  for (const [regla, nombre] of [['sinRomanos', 'la regla del 2026-11-21'], [true, 'la regla del 2026-10-05']]) {
    run(`globalThis.__r={id:'r1',nombre:'Ramo sintético',origen:null,consensoRespaldos:3,
      categorias:[{id:'a',nombre:'Solemne I',peso:30,notas:[]},{id:'b',nombre:'Solemne II',peso:30,notas:[]},{id:'c',nombre:'Examen de Cierre',peso:40,notas:[]}],gates:[]};
      __r.consensoAportado=huellaEstructura(estructuraParaConsenso(estructuraDe(__r)),${J(regla)});`);
    chk(`una pauta recibida del consenso con ${nombre} no se reenvía como voto propio`,
      run('__r.consensoAportado!==huellaEstructura(estructuraParaConsenso(estructuraDe(__r)))') && run('pautaPropiaParaConsenso(__r)') === false);
  }
  run(`__r.categorias[0].peso=20;__r.categorias[2].peso=50;`);
  chk('si la persona la cambia, sí cuenta', run('pautaPropiaParaConsenso(__r)') === true);
  run(`globalThis.__d={consensoDescartado:{huella:huellaEstructura(estructuraParaConsenso(${J(romana)}),'sinRomanos'),respaldos:3}};`);
  chk('«Dejar la mía» de antes sigue callando esa pauta', run(`consensoDescartado(__d,{estructura:${J(romana)},respaldos:4})`) === true);

  console.log('\n=== La app y el servidor dicen lo mismo ===');
  const { PGlite } = await import('@electric-sql/pglite');
  const leer = archivo => fs.readFileSync(path.join(raiz, 'supabase', archivo), 'utf8');
  const funcion = archivo => { const sql = leer(archivo), i = sql.indexOf('create or replace function public.huella_catalogo'); return i < 0 ? '' : sql.slice(i, sql.indexOf('$$;', i) + 3); };
  const fn = funcion('catalog_consensus.sql');
  chk('el SQL para producción trae la misma función que catalog_consensus.sql', fn && fn === funcion('huella_romanos.sql') && fn === funcion('huella_abreviaturas.sql'));
  const db = new PGlite();
  await db.exec(fn);
  for (const est of casos) {
    const { rows } = await db.query('select public.huella_catalogo($1::jsonb) as h', [J(est)]);
    chk(`misma huella: ${est.map(e => e.nombre).join(', ')}`, rows[0].h === h(est));
  }

  console.log('\n=== La migración de los reportes guardados ===');
  // La misma restricción única que tiene producción (no está en ningún SQL del
  // repo): el 2026-11-28 la primera versión de la migración chocó con ella.
  await db.exec(`create table public.catalog_reports(id serial primary key, user_id int not null, tenant text not null default 'fen', carrera text,
    ramo_norm text not null, ramo_sigla text, estructura jsonb not null, huella text not null default '', updated_at timestamptz not null default now(),
    unique nulls not distinct (user_id, tenant, carrera, ramo_norm));`);
  const poner = (user, ramo, extra = {}) => db.query('insert into public.catalog_reports(user_id,carrera,ramo_norm,ramo_sigla,estructura,huella,updated_at) values($1,$2,$3,$4,$5::jsonb,$6,$7)',
    [user, extra.carrera || null, ramo, extra.sigla || null, J(extra.est || romana), h(extra.est || romana, 'sinRomanos'), extra.fecha || '2026-11-01']);
  const nombres = ['ramo sintetico 1', 'ramo  sintetico   2', ' ramo sintetico 10', 'ramo sintetico ii', 'ramo sintetico', 'taller 2 de diseno', 'ramo 11', 'seminario 2026', 'web2'];
  for (const [i, r] of nombres.entries()) await poner(i + 1, r);
  await poner(20, 'taller 3', { sigla: 'ZZZ1234', est: arabiga });
  // Quien ya reportó el mismo ramo de las dos formas.
  await poner(30, 'ramo sintetico i', { carrera: 'IC' }); await poner(30, 'ramo sintetico 1', { carrera: 'IC', fecha: '2026-11-20' });
  // Dos formas que normalizan igual y ninguna es todavía la romana: se mueve la más reciente.
  await poner(31, 'ramo sintetico 2', { fecha: '2026-11-02' }); await poner(31, 'ramo  sintetico 2', { fecha: '2026-11-20' });
  // La clave romana ya la ocupa un reporte con sigla.
  await poner(32, 'ramo sintetico iii', { sigla: 'ZZZ3333' }); await poner(32, 'ramo sintetico 3');
  // Misma persona, otra carrera: no choca.
  await poner(30, 'ramo sintetico 1', { carrera: 'CA' });
  const migracion = leer('huella_romanos.sql');
  let choco = null;
  try { await db.exec(migracion); } catch (e) { choco = e.message; await db.exec('rollback'); }
  chk('no choca con la restricción única' + (choco ? ': ' + choco : ''), !choco);
  let { rows } = await db.query('select user_id, carrera, ramo_norm, ramo_sigla, huella from public.catalog_reports order by id');
  chk('cada ramo sin sigla queda con la clave que calcula la app', nombres.every((r, i) => rows[i].ramo_norm === run(`numeroFinalRomano(${J(r)})`)));
  chk('y de verdad cambió los que tenía que cambiar', rows[0].ramo_norm === 'ramo sintetico i' && rows[1].ramo_norm === 'ramo sintetico ii' && rows[2].ramo_norm === 'ramo sintetico x' && rows[5].ramo_norm === 'taller 2 de diseno');
  chk('un reporte con sigla conserva su nombre', rows[9].ramo_norm === 'taller 3' && rows[9].ramo_sigla === 'ZZZ1234');
  chk('las huellas en romano y en arábigo quedan en el mismo grupo', new Set(rows.map(r => r.huella)).size === 1 && rows[0].huella === h(romana));
  const de = (user, carrera = null) => rows.filter(r => r.user_id === user && r.carrera === carrera).map(r => r.ramo_norm);
  chk('si la persona ya tenía la clave romana, la otra fila queda como estaba', de(30, 'IC').join('|') === 'ramo sintetico i|ramo sintetico 1');
  chk('de dos formas que normalizan igual se mueve solo la más reciente', de(31).join('|') === 'ramo sintetico 2|ramo sintetico ii');
  chk('no pisa la clave de un reporte con sigla', de(32).join('|') === 'ramo sintetico iii|ramo sintetico 3');
  chk('otra carrera de la misma persona sí se mueve', de(30, 'CA').join('|') === 'ramo sintetico i');
  chk('no se borra ninguna fila', rows.length === nombres.length + 8);
  await db.exec(`alter table public.catalog_reports add column tocada boolean not null default false;
    create function public.marcar() returns trigger language plpgsql as $f$ begin new.tocada := true; return new; end $f$;
    create trigger marcar before update on public.catalog_reports for each row execute function public.marcar();`);
  await db.exec(migracion);
  ({ rows } = await db.query('select count(*)::int as n from public.catalog_reports where tocada'));
  chk('aplicarla de nuevo no toca ninguna fila', rows[0].n === 0);

  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
