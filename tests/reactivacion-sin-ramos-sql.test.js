// Correo a cuentas sin ramos (supabase/reactivacion_sin_ramos.sql) con
// PostgreSQL real en memoria y cuentas sintéticas: elige solo cuentas sin
// ramos, salta demo/admin/profes/historial/relays/bajas/recientes, no repite,
// respeta el tope, manda cada tanda en una petición y reintenta las rechazadas.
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
    create table net._http_response(id bigint primary key, status_code int);
    create function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as
      $$insert into net.envios(url,body) values (url,body) returning id$$;`);
  const sql=leer('supabase/reactivacion_sin_ramos.sql');await db.exec(sql);await db.exec(sql);
  const viejo="now()-interval '10 days'";
  // 1 admin, 2 demo, 3 profe con perfil, 4 baja, 5 sin fila, 6 ramos vacíos, 7 con ramos, 8 recién creada,
  // 9 sin correo, 10 fila sin ramos, 11 solo historial, 12 profesor sin perfil, 13 relay de Apple, 14..113 sin ramos
  const correo=n=>n===9?null:n===13?`p${n}@privaterelay.appleid.com`:`p${n}@ejemplo.cl`;
  for(let n=1;n<=13;n++)await db.query(`insert into auth.users(id,email,created_at) values ($1,$2,${n===8?'now()':viejo})`,[uid(n),correo(n)]);
  for(let n=14;n<114;n++)await db.query(`insert into auth.users(id,email,created_at) values ($1,$2,${viejo}+make_interval(mins=>$3))`,[uid(n),correo(n),n]);
  // Dominios de prueba y correos mal formados: Resend rechaza la tanda entera si trae uno.
  for(const [n,e] of [[200,'demo@example.com'],[201,'qa@EXAMPLE.org'],[202,'x@algo.test'],[203,'y@maquina.local'],[204,'sin-arroba'],[205,'z@dominio']])
    await db.query(`insert into auth.users(id,email,created_at) values ($1,$2,${viejo})`,[uid(n),e]);
  await db.query(`insert into admin.administradores values ($1)`,[uid(1)]);
  await db.query(`insert into admin.cuentas_excluidas_metricas values ($1)`,[uid(2)]);
  await db.query(`insert into public.tutor_perfiles values ($1)`,[uid(3)]);
  await db.query(`insert into admin.correo_bajas(user_id) values ($1)`,[uid(4)]);
  await db.query(`insert into public.user_ramos values ($1,'{"ramos":[]}'),($2,'{"ramos":[{"id":"r1"}]}'),($3,'{"tenant":"fen","ramos":{}}'),
    ($4,'{"ramos":[],"historial":[{"periodo":"2026-1"}]}'),($5,'{"ramos":[],"tipoCuenta":"profesor"}')`,[uid(6),uid(7),uid(10),uid(11),uid(12)]);
  const pend=async()=>Number((await q(`select admin.reactivacion_pendientes() n`))[0].n);
  const anotadas=async()=>Number((await q(`select count(*) n from admin.correo_campana_envios`))[0].n);
  assert.equal(await pend(),103,'cuentas 5, 6, 10 y 14..113');
  assert.equal((await q(`select admin.enviar_reactivacion(70) n`))[0].n,0,'sin API key no manda ni anota');
  assert.equal(await pend(),103);
  await db.query(`insert into vault.decrypted_secrets values ('resend_api_key','re_sintetica')`);
  await assert.rejects(q(`select admin.enviar_reactivacion(81)`),/1 a 80/,'no deja pasar el tope diario');
  assert.equal((await q(`select admin.enviar_reactivacion() n`))[0].n,70,'tanda por defecto de 70');
  assert.equal(await pend(),33);
  let env=await q(`select id,url,body from net.envios order by id`);
  assert.equal(env.length,1,'la tanda es una sola petición');
  assert.match(env[0].url,/\/emails\/batch$/);
  const para=env[0].body.map(c=>c.to[0]);
  assert.equal(para.length,70);assert.equal(new Set(para).size,70,'nadie recibe dos veces en la tanda');
  for(const n of [1,2,3,4,7,8,11,12,13])assert.ok(!para.includes(`p${n}@ejemplo.cl`)&&!para.includes(correo(n)),`no le llega a la cuenta ${n}`);
  assert.ok(para.includes('p5@ejemplo.cl')&&para.includes('p6@ejemplo.cl')&&para.includes('p10@ejemplo.cl'),'las más antiguas primero');
  const c0=env[0].body[0];
  assert.match(c0.text,/responde «baja»/);
  assert.match(c0.headers['List-Unsubscribe'],/mailto:hola@gradehub\.cl/);
  assert.ok(!/pauta/i.test(c0.text+c0.html),'vocabulario: programa/ponderaciones, no pauta');
  const deploy=leer('.github/workflows/deploy.yml');
  for(const img of c0.html.match(/https:\/\/gradehub\.cl\/correo\/[\w.-]+/g)||[]){
    const f=img.replace('https://gradehub.cl/','');
    assert.ok(fs.existsSync(path.join(raiz,f))&&deploy.includes(f),`la imagen ${f} existe y se publica`);
  }
  assert.equal((await q(`select count(*) n from admin.correo_campana_envios where request_id=$1`,[env[0].id]))[0].n,70,'cada envío guarda su petición');
  // Sin respuesta aún: revisar no toca nada. Con 429: vuelven a la fila.
  assert.equal((await q(`select admin.reactivacion_revisar() n`))[0].n,0);
  await db.query(`insert into net._http_response values ($1,429)`,[env[0].id]);
  assert.equal((await q(`select admin.reactivacion_revisar() n`))[0].n,70,'una tanda rechazada se reintenta');
  assert.equal(await pend(),103);
  assert.equal((await q(`select admin.enviar_reactivacion(70) n`))[0].n,70);
  env=await q(`select id from net.envios order by id`);
  await db.query(`insert into net._http_response values ($1,200)`,[env[1].id]);
  assert.equal((await q(`select admin.reactivacion_revisar() n`))[0].n,0,'una tanda aceptada queda anotada');
  assert.equal((await q(`select admin.enviar_reactivacion(70) n`))[0].n,33);
  assert.equal((await q(`select admin.enviar_reactivacion(70) n`))[0].n,0,'terminada la campaña no manda más');
  assert.equal(await anotadas(),103);
  const antes=(await q(`select count(*) n from net.envios`))[0].n;
  assert.equal((await q(`select admin.enviar_reactivacion_prueba() n`))[0].n,1,'la prueba va solo a administradores');
  const prueba=(await q(`select body from net.envios order by id desc limit 1`))[0].body;
  assert.deepEqual(prueba.map(c=>c.to[0]),['p1@ejemplo.cl']);
  assert.equal((await q(`select admin.enviar_reactivacion_prueba('extra@ejemplo.cl') n`))[0].n,2,'la prueba puede ir también a otro correo');
  assert.equal(Number((await q(`select count(*) n from net.envios`))[0].n),Number(antes)+2);
  assert.equal(await anotadas(),103,'la prueba no anota');
  await db.query(`delete from auth.users where id=$1`,[uid(5)]);
  assert.equal(await anotadas(),102,'borrar la cuenta borra su registro');
  console.log('reactivacion-sin-ramos-sql: OK');
}catch(e){console.error(e);process.exit(1);}})();
