// Historial de versiones del respaldo (supabase/user_ramos_versiones.sql) sobre
// PostgreSQL real en memoria. Solo cuentas y datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false)",[uid||'']);await db.exec('set role authenticated');};
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
const doc=(ramos,extra={})=>JSON.stringify({onboardingDone:true,ramos:ramos.map((n,i)=>({id:'r'+i,nombre:n,categorias:[]})),historial:[],...extra});
const A=u(1),B=u(2);
const versiones=async uid=>{await db.exec('reset role');return q('select motivo,jsonb_array_length(data->\'ramos\') as n from public.user_ramos_versiones where user_id=$1 order by guardada_en desc,id desc',[uid]);};
// Simula que pasó el tiempo: corre hacia atrás las versiones guardadas.
const envejecer=async(uid,intervalo)=>{await db.exec('reset role');await q(`update public.user_ramos_versiones set guardada_en=guardada_en-interval '${intervalo}' where user_id=$1`,[uid]);};
const subir=async(uid,data)=>{await db.exec('reset role');await q('update public.user_ramos set data=$2 where user_id=$1',[uid,data]);};
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);`);
  await db.exec(read('supabase/user_ramos_versiones.sql'));
  await db.exec(read('supabase/user_ramos_versiones.sql'));paso('se puede aplicar dos veces');
  for(const id of [A,B]){await q('insert into auth.users(id) values($1)',[id]);await q('insert into public.user_ramos values($1,$2)',[id,doc(['Micro','Macro'])]);}

  // ─── Cuándo se guarda una versión ───
  await subir(A,doc(['Micro','Macro'],{userName:'X'}));
  assert.deepEqual(await versiones(A),[{motivo:'periodica',n:2}]);paso('la primera subida guarda la versión anterior');
  await subir(A,doc(['Micro','Macro'],{userName:'Y'}));
  assert.equal((await versiones(A)).length,1);paso('dentro de 24 horas no se guarda otra por subir');
  await subir(A,doc(['Micro','Macro'],{userName:'Y'}));
  assert.equal((await versiones(A)).length,1);paso('una subida idéntica no guarda nada');
  await subir(A,doc(['Micro']));
  assert.deepEqual((await versiones(A))[0],{motivo:'achica',n:2});paso('si la copia nueva trae menos ramos se guarda la anterior al tiro');
  await subir(A,doc([]));
  assert.equal((await versiones(A)).filter(v=>v.motivo==='achica').length,1);paso('dos achiques seguidos: una sola versión cada 10 minutos');
  await envejecer(A,'25 hours');
  await subir(A,doc(['Conta']));
  assert.deepEqual((await versiones(A))[0],{motivo:'periodica',n:0});paso('pasadas 24 horas se guarda otra');

  // ─── Se conservan las últimas 5 ───
  for(let i=0;i<8;i++){await envejecer(A,'25 hours');await subir(A,doc(['Conta','R'+i]));}
  assert.equal((await versiones(A)).length,5);paso('quedan solo las 5 más nuevas');

  // ─── Nunca bloquea la subida ───
  await envejecer(A,'25 hours');
  await db.exec('reset role');await db.exec('alter table public.user_ramos_versiones add constraint romper check (false) not valid');
  await subir(A,doc(['Seguro']));
  assert.equal(await uno("select data->'ramos'->0->>'nombre' from public.user_ramos where user_id=$1",[A]),'Seguro');paso('si guardar la versión falla, la subida igual se guarda');
  await db.exec('alter table public.user_ramos_versiones drop constraint romper');

  // ─── Acceso ───
  await subir(B,doc(['Solo B']));
  await sesion(A);
  assert.ok((await q('select user_id from public.user_ramos_versiones')).every(r=>r.user_id===A));paso('cada persona ve solo sus versiones');
  await assert.rejects(q('insert into public.user_ramos_versiones(user_id,data,motivo) values($1,$2,$3)',[A,'{}','periodica']),/permission denied/);
  await assert.rejects(q('delete from public.user_ramos_versiones'),/permission denied/);
  await assert.rejects(q('update public.user_ramos_versiones set data=\'{}\''),/permission denied/);paso('nadie las escribe ni borra desde el cliente');
  await db.exec('reset role');await db.exec('set role anon');await assert.rejects(q('select * from public.user_ramos_versiones'),/permission denied/);paso('sin sesión no se leen');

  // ─── Tabla cerrada y en cascada ───
  await db.exec('reset role');
  assert.equal(await uno("select relrowsecurity from pg_class where relname='user_ramos_versiones'"),true);
  assert.equal(await uno(`select confdeltype from pg_constraint where conrelid='public.user_ramos_versiones'::regclass and contype='f' and confrelid='auth.users'::regclass`),'c');
  await q('delete from auth.users where id=$1',[B]);
  assert.equal(await uno('select count(*)::int from public.user_ramos_versiones where user_id=$1',[B]),0);paso('RLS activo y se borran con la cuenta');
  console.log(`\n${ok} OK`);
}catch(e){console.error('FAIL',e);process.exit(1);}})();
