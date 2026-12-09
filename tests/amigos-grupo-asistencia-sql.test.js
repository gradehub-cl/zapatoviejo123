// «Voy» en una sala del grupo (supabase/amigos_grupo_asistencia.sql) sobre
// PostgreSQL real en memoria. Solo cuentas y salas sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const A=u(1),B=u(2),C=u(3),D=u(4);
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false),set_config('test.aal','aal1',false)",[uid||'']);await db.exec('set role authenticated');};
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
const dia=n=>{const d=new Date(Date.now()-3*36e5);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const quienes=async g=>(await q('select username,yo,va from public.grupo_asistencia($1) order by username',[g])).map(r=>`${r.username}:${r.va}`).join();
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);`);
  for(const f of ['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','amigos','amigos_grupos','amigos_calendario'])await db.exec(read('supabase/'+f+'.sql'));
  for(const [id,n,us] of [[A,'Ana','ana_s'],[B,'Beto','beto_ej'],[C,'Carla','carla.p'],[D,'Dani','dani99']]){
    await q('insert into auth.users(id) values($1)',[id]);
    await q("insert into public.profiles values($1,$2,'Sintético','uc','Carrera de Ejemplo')",[id,n]);
    await q('insert into public.usernames(user_id,username) values($1,$2)',[id,us]);
  }
  for(const [x,y] of [[A,B],[A,C],[A,D]])await q("insert into public.amistades(de,para,estado,aceptada_at) values($1,$2,'aceptada',now())",[x,y]);
  await db.exec(read('supabase/amigos_grupo_asistencia.sql'));await db.exec(read('supabase/amigos_grupo_asistencia.sql'));
  paso('se aplica dos veces');

  await sesion(A);await assert.rejects(q('select * from public.amigos_grupo_asistencia'),/permission denied/);
  await db.exec('reset role');
  const fk=await q(`select a.attname col,c.confdeltype from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey)
    where c.contype='f' and c.conrelid='public.amigos_grupo_asistencia'::regclass order by 1`);
  assert.deepEqual(fk.map(f=>`${f.col}:${f.confdeltype}`),['reserva_id:c','user_id:c']);
  assert.equal(await uno("select relrowsecurity from pg_class where oid='public.amigos_grupo_asistencia'::regclass"),true);
  paso('tabla cerrada, con RLS y en cascada');

  await sesion(A);const g=await uno('select public.crear_grupo($1,$2)',['Estudio',['beto_ej','carla.p','dani99']]);
  for(const x of [B,C]){await sesion(x);await uno('select public.responder_grupo($1,true)',[g]);}
  await sesion(B);const sala=await uno("select public.agregar_reserva_grupo($1,'Sala B-12',$2,'12:10','14:00','4821')",[g,dia(1)]);
  await sesion(A);assert.equal(await uno('select public.marcar_asistencia_reserva($1,true)',[sala]),true);
  await sesion(C);await uno('select public.marcar_asistencia_reserva($1,false)',[sala]);
  await sesion(B);assert.equal(await quienes(g),'ana_s:true,carla.p:false');
  await sesion(A);await uno('select public.marcar_asistencia_reserva($1,false)',[sala]);
  assert.equal(await quienes(g),'ana_s:false,carla.p:false','cambiar de opinión reemplaza');
  await uno('select public.marcar_asistencia_reserva($1,null)',[sala]);
  assert.equal(await quienes(g),'carla.p:false','tocar otra vez lo quita');
  paso('voy, no puedo, cambiar y quitar; todos ven quiénes');

  await sesion(D);await assert.rejects(q('select public.marcar_asistencia_reserva($1,true)',[sala]),/ya no está/,'una invitación pendiente no responde');
  await assert.rejects(q('select * from public.grupo_asistencia($1)',[g]),/no estás/);
  await db.exec('reset role');const vieja=(await q("insert into public.amigos_grupo_reservas(grupo_id,user_id,lugar,fecha,inicio,fin) values($1,$2,'Vieja',$3,'10:00','11:00') returning id",[g,B,dia(-1)]))[0].id;
  await sesion(A);await assert.rejects(q('select public.marcar_asistencia_reserva($1,true)',[vieja]),/ya pasó/);
  await uno('select public.bloquear_usuario($1)',['carla.p']);
  assert.equal(await quienes(g),'','un bloqueo oculta su respuesta');
  await uno('select public.desbloquear_usuario($1)',['carla.p']);
  paso('invitación, sala pasada y bloqueo');

  await sesion(C);await uno('select public.salir_de_grupo($1)',[g]);
  await db.exec('reset role');assert.equal(await uno('select count(*)::int from public.amigos_grupo_asistencia where user_id=$1',[C]),0,'salir se lleva sus respuestas');
  await sesion(A);await uno('select public.marcar_asistencia_reserva($1,true)',[sala]);
  await sesion(B);await uno('select public.borrar_reserva_grupo($1)',[sala]);
  await db.exec('reset role');assert.equal(await uno('select count(*)::int from public.amigos_grupo_asistencia'),0,'borrar la sala se lleva las respuestas');
  await sesion(B);const otra=await uno("select public.agregar_reserva_grupo($1,'Sala 2',$2,'12:10','14:00')",[g,dia(2)]);
  await sesion(A);await uno('select public.marcar_asistencia_reserva($1,true)',[otra]);
  await q('select public.eliminar_mi_cuenta()');
  await db.exec('reset role');assert.equal(await uno('select count(*)::int from public.amigos_grupo_asistencia where user_id=$1',[A]),0);
  paso('salir, borrar la sala y eliminar la cuenta no dejan respuestas');
  console.log(`\nPASS: ${ok}   FAIL: 0`);
}catch(e){console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);}})();
