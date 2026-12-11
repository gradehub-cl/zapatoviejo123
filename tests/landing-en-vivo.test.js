// El muro «en vivo» de la landing sale de una RPC que cualquiera puede llamar
// sin sesión. Este test revienta si deja ver un ramo con pocas cuentas, el
// promedio de una o dos notas, o algo de una persona. Datos sintéticos.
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
  await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb);');
  await db.exec(sql);
  await db.exec(sql); // reaplicable
  const comoAnon = async () => {
    await db.exec('set role anon');
    const d = (await db.query('select public.landing_en_vivo() as d')).rows[0].d;
    await db.exec('reset role');
    return d;
  };
  const ramo = (sigla, nombre, notas) => ({ sigla, nombre, seccion: 3, categorias: [{ nombre: 'Interrogación 1', notas: notas.map(valor => ({ valor })) }] });
  // 35 cuentas con MAT1610 (pasa el umbral) y 5 con un ramo chico.
  for (let i = 1; i <= 40; i++) {
    await db.query('insert into auth.users(id,email) values($1,$2)', [u(i), `sintetico${i}@example.invalid`]);
    const ramos = i <= 35 ? [ramo('MAT1610', 'Cálculo I', [5.5])] : [ramo('ABC1234', 'Taller chico', [6.1])];
    if (i === 1) ramos.push(ramo('Mi ramo de Juan Pérez', 'x', [6]));
    await db.query('insert into public.user_ramos values($1,$2)', [u(i), JSON.stringify({ ramos })]);
  }
  await db.exec('select public.landing_en_vivo_refrescar();');
  const d0 = await comoAnon();
  chk('en el primer conteo no hay momentos: lo que ya estaba no es nuevo', Array.isArray(d0.momentos) && d0.momentos.length === 0);
  chk('el gráfico cuenta todas las notas por décima', d0.hist['5.5'] === 35 && d0.hist['6.1'] === 5 && d0.hist['6.0'] === 1);
  chk('la nota más común y cuántas aprueban', d0.comun === '5.5' && d0.aprueban === 100);

  // En la ventana siguiente: un 7,0 en MAT1610, una nota en el ramo chico.
  await db.query(`update public.user_ramos set data = jsonb_set(data, '{ramos,0,categorias,0,notas}', data->'ramos'->0->'categorias'->0->'notas' || '[{"valor":7}]') where user_id=$1`, [u(2)]);
  await db.query(`update public.user_ramos set data = jsonb_set(data, '{ramos,0,categorias,0,notas}', data->'ramos'->0->'categorias'->0->'notas' || '[{"valor":2.0}]') where user_id=$1`, [u(38)]);
  await db.exec('select public.landing_en_vivo_refrescar();');
  const d1 = await comoAnon();
  const mat = d1.momentos.find(m => m.sigla === 'MAT1610');
  chk('el 7,0 nuevo aparece como momento del ramo grande', mat && mat.nuevas === 1 && mat.sietes === 1);
  chk('con una sola nota nueva no se da su promedio', mat && mat.promedio === null);
  chk('un ramo con menos de 30 cuentas nunca sale', !d1.momentos.some(m => m.sigla === 'ABC1234'));
  chk('lo que no tiene forma de sigla nunca sale', !JSON.stringify(d1).includes('Juan'));
  chk('no sale ninguna cuenta, sección ni nombre de ramo', !/user_id|0000-0000|seccion|Cálculo|Taller/.test(JSON.stringify(d1)));
  chk('cada momento trae solo sigla, nuevas, sietes y promedio',
    d1.momentos.every(m => Object.keys(m).sort().join() === 'nuevas,promedio,sietes,sigla'));

  // Tres notas nuevas: ahí sí hay promedio.
  for (const i of [3, 4, 5])
    await db.query(`update public.user_ramos set data = jsonb_set(data, '{ramos,0,categorias,0,notas}', data->'ramos'->0->'categorias'->0->'notas' || '[{"valor":4.5}]') where user_id=$1`, [u(i)]);
  await db.exec('select public.landing_en_vivo_refrescar();');
  const m2 = (await comoAnon()).momentos.find(m => m.sigla === 'MAT1610');
  chk('con 3 o más notas nuevas se muestra su promedio', m2 && m2.nuevas === 3 && Number(m2.promedio) === 4.5 && m2.sietes === 0);
  // Borrar notas no da momentos negativos ni inventados.
  for (const i of [6, 7])
    await db.query(`update public.user_ramos set data = jsonb_set(data, '{ramos,0,categorias,0,notas}', '[]') where user_id=$1`, [u(i)]);
  await db.exec('select public.landing_en_vivo_refrescar();');
  chk('si solo se borraron notas, no aparece nada', (await comoAnon()).momentos.length === 0);
  await db.exec('select public.landing_en_vivo_refrescar();');
  chk('sin notas nuevas, el muro queda vacío', (await comoAnon()).momentos.length === 0);

  await db.exec('set role anon');
  for (const s of ['select * from public.landing_en_vivo_cache', 'select public.landing_en_vivo_refrescar()', 'select public.landing_en_vivo_calcular()'])
    await assert.rejects(db.query(s), /permission denied/);
  await db.exec('reset role');
  chk('sin sesión solo se entra por landing_en_vivo: ni la tabla, ni el conteo, ni el refresco', true);
  chk('security definer + stable, y solo anon/authenticated la ejecutan',
    /security definer\s+stable/.test(sql) && /grant execute on function public\.landing_en_vivo\(\) to anon, authenticated/.test(sql));

  console.log(`\n${ok} ok, ${fail} fail`);
  if (fail) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
