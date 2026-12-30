// El calendario suscrito sigue entre semestres (Lucas, 2026-12-20: «no quiero
// que tengamos que vincularlo de nuevo»). El token es de la cuenta, así que la
// URL nunca se cortaba; lo que pasaba es que al archivar el feed quedaba vacío
// y Google borraba las pruebas del semestre recién terminado. Además, la toma
// de ramos que se anota en Inicio entra sola al calendario.
const fs = require('fs');
const raiz = __dirname + '/../';
const leer = f => fs.readFileSync(raiz + f, 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const sql = leer('supabase/calendar_feed.sql');
const fnTxt = leer('functions/cal/[token].js');

console.log('=== SQL: semestre archivado y tomas ===');
chk('lee también los ramos archivados', /dueno\.data->'historial'/.test(sql) && /true as archivado/.test(sql));
chk('lo archivado se limita al último año', /current_date - 366/.test(sql) && /not archivado or c->>'fecha' >= desde\.dia/.test(sql) && /not archivado or n->>'fecha' >= desde\.dia/.test(sql));
chk('cada arreglo se revisa antes de abrirlo (un error deja el feed en 503)',
  (sql.match(/jsonb_typeof\([^)]*\) = 'array'/g) || []).length >= 6);
chk('lee las tomas de S.tomasRamos', /dueno\.data->'tomasRamos'/.test(sql) && /'toma'\s+as tipo/.test(sql));
chk('las tomas se nombran por orden de fecha, como la app', /row_number\(\) over \(order by x->>'fecha', x->>'hora'\)/.test(sql) && /'Primera','Segunda'/.test(sql));
chk('una toma sin hora válida no sale', /\(x->>'hora'\) ~ '\^\(\[01\]\\d\|2\[0-3\]\):\[0-5\]\\d\$'/.test(sql));
chk('el feed sigue sin devolver notas', !/'v'|->>'v'|nota\b.*as/.test(sql.split('create function public.calendar_feed_data')[1]));
chk('cambia el retorno: suelta la función antes', /drop function if exists public\.calendar_feed_data\(text\);\s*\n\s*create function public\.calendar_feed_data/.test(sql));
chk('los permisos se vuelven a dar en el mismo archivo', /grant execute on function public\.calendar_feed_data\(text\) to anon, authenticated;/.test(sql));

console.log('\n=== Pages Function: la toma como evento ===');
const mod = { exports: {} };
const codigo = fnTxt.replace(/export async function onRequestGet/, 'async function onRequestGet') + '\nmodule.exports={buildICS};';
new Function('module', 'TextEncoder', codigo)(mod, TextEncoder);
const { buildICS } = mod.exports;
const ics = buildICS([
  { ramo: 'Cálculo I', evaluacion: 'Examen', peso: 30, fecha: '2026-12-10', hora: null, tipo: 'evaluacion' },
  { ramo: null, evaluacion: 'Primera toma de ramos', peso: null, fecha: '2027-01-04', hora: '10:00', tipo: 'toma' },
]);
chk('la toma sale con su nombre, sin «— null»', /SUMMARY:Primera toma de ramos\r\n/.test(ics) && !/null/.test(ics));
chk('con su hora', /DTSTART:20270104T100000/.test(ics));
chk('avisa 15 minutos antes', /TRIGGER:-PT15M/.test(ics) && /En 15 minutos: Primera toma de ramos/.test(ics));
chk('no dice que vale un porcentaje', !/Vale null|Parte de un grupo de evaluaciones de null/.test(ics));
chk('la evaluación archivada conserva el mismo UID de siempre', /UID:20261210-Examen/.test(ics));
const viejo = buildICS([{ ramo: 'Progra', evaluacion: 'I1', peso: 25, fecha: '2027-04-01', hora: '18:30' }]);
chk('sin columna tipo (SQL de antes) todo es evaluación', /SUMMARY:I1 — Progra/.test(viejo) && !/PT15M/.test(viejo));

console.log('\n=== Ajustes lo dice ===');
chk('Ajustes › Calendario avisa que sigue entre semestres', /se actualiza solo cada pocas horas, también el próximo semestre/.test(leer('src/app/ajustes.js')));
chk('Inicio avisa que la toma también sale en el calendario', /Si suscribiste tu calendario, también sale ahí/.test(leer('src/app/tomas-ramos.js')));

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
