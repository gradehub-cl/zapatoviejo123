// El muro «en vivo» de la landing sale de una RPC que cualquiera puede llamar
// sin sesión. Este test revienta si deja ver un ramo con pocas cuentas, la
// hora exacta de un cambio o algo de una persona. Datos sintéticos.
const fs = require('fs');
const assert = require('node:assert/strict');
const { PGlite } = require('@electric-sql/pglite');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const sql = leer('supabase/landing_en_vivo.sql');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

(async () => {
  const db = new PGlite(), u = i => `00000000-0000-0000-0000-${String(i).padStart(12, '0')}`;
  await db.exec(leer('bin/supabase-stubs.sql'));
  await db.exec(`create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb);
    create table public.curso_notas(user_id uuid not null references auth.users(id) on delete cascade, tenant text not null,
      ramo_sigla text not null, promedio numeric not null, updated_at timestamptz not null default now(), estado text, estado_at timestamptz, primary key(user_id, tenant, ramo_sigla));`);
  await db.exec(sql);
  await db.exec(sql); // reaplicable
  const comoAnon = async () => {
    await db.exec('set role anon');
    const d = (await db.query('select public.landing_en_vivo() as d')).rows[0].d;
    await db.exec('reset role');
    return d;
  };
  const ramo = notas => ({ nombre: 'Cálculo I', seccion: 3, categorias: [{ nombre: 'Interrogación 1', notas: notas.map(valor => ({ valor })) }] });
  // 35 cuentas con MAT1610 (pasa el umbral), 5 con un ramo chico y 31 con una
  // clave que no es sigla.
  for (let i = 1; i <= 40; i++) {
    await db.query('insert into auth.users(id,email) values($1,$2)', [u(i), `sintetico${i}@example.invalid`]);
    await db.query('insert into public.user_ramos values($1,$2)', [u(i), JSON.stringify({ ramos: [ramo(i <= 35 ? [5.5] : [6.1, '7', 'x'])] })]);
    const sigla = i <= 35 ? 'MAT1610' : 'ABC1234', antes = i <= 30 ? "now() - interval '3 hours'" : 'now()';
    await db.query(`insert into public.curso_notas values($1,'uc',$2,$3,${antes})`, [u(i), sigla, i <= 35 ? 5 : 6.5]);
  }
  for (let i = 1; i <= 31; i++)
    await db.query(`insert into public.curso_notas values($1,'uai','juan perez ramo',6,now())`, [u(i)]);
  await db.exec('select public.landing_en_vivo_refrescar();');
  const d = await comoAnon();
  chk('el gráfico cuenta todas las notas válidas por décima', d.hist['5.5'] === 35 && d.hist['6.1'] === 5 && d.hist['7.0'] === 5 && !('x' in d.hist));
  chk('la nota más común y cuántas aprueban', d.comun === '5.5' && d.aprueban === 100);
  const mat = d.momentos.find(m => m.sigla === 'MAT1610');
  chk('el ramo grande aparece con cuántos lo movieron en la última hora', mat && mat.recientes === 5 && Number(mat.promedio_curso) === 5);
  chk('la hora del último cambio va redondeada a 5 minutos', mat && new Date(mat.ultimo).getTime() % 300000 === 0);
  chk('un ramo con menos de 30 cuentas nunca sale', !d.momentos.some(m => m.sigla === 'ABC1234'));
  chk('una clave que no es sigla nunca sale', !JSON.stringify(d).toLowerCase().includes('juan'));
  chk('no sale ninguna cuenta ni sección', !/user_id|0000-0000|seccion/.test(JSON.stringify(d)));
  // Desde el 2026-12-11 (Lucas) sale la U, para «alguien en la UC pasó Cálculo I».
  chk('cada momento trae solo sigla, U, recientes, promedio del curso, cierres y horas',
    d.momentos.every(m => Object.keys(m).sort().join() === 'pasaron,por_decimas,promedio_curso,recientes,sigla,u,ultimo,ultimo_cierre'));

  await db.exec("update public.curso_notas set updated_at = now() - interval '2 hours'");
  await db.exec('select public.landing_en_vivo_refrescar();');
  chk('sin cambios en la última hora, el muro queda vacío', (await comoAnon()).momentos.length === 0);
  chk('refrescar no acumula filas', (await db.query('select count(*)::int n from public.landing_en_vivo_cache')).rows[0].n === 1);

  await db.exec('set role anon');
  for (const s of ['select * from public.landing_en_vivo_cache', 'select public.landing_en_vivo_refrescar()', 'select public.landing_en_vivo_calcular()'])
    await assert.rejects(db.query(s), /permission denied/);
  await db.exec('reset role');
  chk('sin sesión solo se entra por landing_en_vivo: ni la tabla, ni el conteo, ni el refresco', true);
  chk('security definer + stable, y solo anon/authenticated la ejecutan',
    /security definer\s+stable/.test(sql) && /grant execute on function public\.landing_en_vivo\(\) to anon, authenticated/.test(sql));

  console.log(`\n${ok} ok, ${fail} fail`);
  if (fail) process.exit(1);
})().catch(e => { console.error(e.message); process.exit(1); });
