// Correo a cuentas sin ramos (supabase/reactivacion_sin_ramos.sql) con
// PostgreSQL real en memoria y cuentas sintéticas: elige solo cuentas sin
// ramos, salta demo/admin/profes/bajas/recientes, no repite y respeta el tope.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const db=new PGlite(),uid=n=>`00000000-0000-0000-0000-${String(n).padStart(12,'0')}`;
const q=async(sql,args=[])=>(await db.query(sql,args)).rows;
(async()=>{try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  // Solo lo que el archivo lee, con pg_net y Vault simulados.
  await db.exec(`create schema admin; create schema net; create schema vault;
    create table admin.administradores(user_id uuid primary key);
    create table admin.cuentas_excluidas_metricas(user_id uuid primary key);
    create table public.tutor_perfiles(user_id uuid primary key);
    create table public.user_ramos(user_id uuid primary key, data jsonb);
    create table vault.decrypted_secrets(name text, decrypted_secret text);
    create table net.envios(id bigserial primary key, url text, body jsonb);
    create function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as
      $$insert into net.envios(url,body) values (url,body) returning id$$;`);
  const sql=leer('supabase/reactivacion_sin_ramos.sql');await db.exec(sql);await db.exec(sql);
  const viejo="now()-interval '10 days'";
  // 1 admin, 2 demo, 3 profe, 4 baja, 5 sin fila, 6 ramos vacíos, 7 con ramos, 8 recién creada, 9 sin correo, 10..109 sin ramos
  for(let n=1;n<=9;n++)await db.query(`insert into auth.users(id,email,created_at) values ($1,$2,${n===8?'now()':viejo})`,[uid(n),n===9?null:`p${n}@ejemplo.test`]);
  for(let n=10;n<110;n++)await db.query(`insert into auth.users(id,email,created_at) values ($1,$2,${viejo}+make_interval(mins=>$3))`,[uid(n),`p${n}@ejemplo.test`,n]);
  await db.query(`insert into admin.administradores values ($1)`,[uid(1)]);
  await db.query(`insert into admin.cuentas_excluidas_metricas values ($1)`,[uid(2)]);
  await db.query(`insert into public.tutor_perfiles values ($1)`,[uid(3)]);
  await db.query(`insert into admin.correo_bajas(user_id) values ($1)`,[uid(4)]);
  await db.query(`insert into public.user_ramos values ($1,'{"ramos":[]}'),($2,'{"ramos":[{"id":"r1"}]}'),($3,'{"tenant":"fen"}')`,[uid(6),uid(7),uid(10)]);
  const pend=async()=>Number((await q(`select admin.reactivacion_pendientes() n`))[0].n);
  assert.equal(await pend(),102,'cuentas 5, 6 y 10..109 (la 10 tiene fila sin ramos)');
  const sinClave=(await q(`select admin.enviar_reactivacion(90) n`))[0].n;
  assert.equal(sinClave,0,'sin API key no manda ni anota');
  assert.equal(await pend(),102);
  await db.query(`insert into vault.decrypted_secrets values ('resend_api_key','re_sintetica')`);
  await assert.rejects(q(`select admin.enviar_reactivacion(96)`),/1 a 95/,'no deja pasar el tope diario');
  assert.equal((await q(`select admin.enviar_reactivacion(90) n`))[0].n,90);
  assert.equal(await pend(),12);
  const env=await q(`select body from net.envios`);
  const para=env.map(e=>e.body.to[0]);
  assert.equal(new Set(para).size,90,'nadie recibe dos veces en la tanda');
  for(const n of [1,2,3,4,7,8])assert.ok(!para.includes(`p${n}@ejemplo.test`),`no le llega a la cuenta ${n}`);
  assert.ok(para.includes('p5@ejemplo.test')&&para.includes('p6@ejemplo.test'),'las más antiguas primero');
  assert.match(env[0].body.text,/responde «baja»/);
  assert.match(env[0].body.headers['List-Unsubscribe'],/mailto:hola@gradehub\.cl/);
  assert.ok(!/pauta/i.test(env[0].body.text+env[0].body.html),'vocabulario: programa/ponderaciones, no pauta');
  assert.equal((await q(`select admin.enviar_reactivacion(90) n`))[0].n,12);
  assert.equal((await q(`select admin.enviar_reactivacion(90) n`))[0].n,0,'terminada la campaña no manda más');
  assert.equal((await q(`select count(*) n from net.envios`))[0].n,102);
  assert.equal((await q(`select admin.enviar_reactivacion_prueba() n`))[0].n,1,'la prueba va solo a administradores');
  assert.equal((await q(`select count(*) n from admin.correo_campana_envios`))[0].n,102,'la prueba no anota');
  await db.query(`delete from auth.users where id=$1`,[uid(5)]);
  assert.equal((await q(`select count(*) n from admin.correo_campana_envios`))[0].n,101,'borrar la cuenta borra su registro');
  console.log('reactivacion-sin-ramos-sql: OK');
}catch(e){console.error(e);process.exit(1);}})();
