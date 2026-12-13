// Cierre del semestre en grupos (supabase/amigos_grupo_notas.sql) sobre
// PostgreSQL real en memoria: cifras de todos, nunca de menos de tres.
// Solo cuentas, ramos y notas sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const A=u(1),B=u(2),C=u(3),D=u(4),E=u(5);
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false),set_config('test.aal','aal1',false)",[uid||'']);await db.exec('set role authenticated');};
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);`);
  for(const f of ['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','amigos','amigos_grupos','amigos_notas'])await db.exec(read('supabase/'+f+'.sql'));
  for(let i=0;i<2;i++)await db.exec(read('supabase/amigos_grupo_notas.sql'));
  paso('se aplica dos veces, después de grupos y notas');
  for(const id of [A,B,C,D,E])await q('insert into auth.users(id) values($1)',[id]);
  for(const [id,n,us] of [[A,'Ana','ana_s'],[B,'Beto','beto_ej'],[C,'Carla','carla.p'],[D,'Dani','dani99'],[E,'Eli','eli.e']]){
    await q("insert into public.profiles values($1,$2,'Sintético','uc','Carrera de Ejemplo')",[id,n]);
    await q('insert into public.usernames(user_id,username) values($1,$2)',[id,us]);
  }
  for(const x of [B,C,D,E])await q("insert into public.amistades(de,para,estado,aceptada_at) values($1,$2,'aceptada',now())",[A,x]);
  await sesion(A);
  const g=await uno('select public.crear_grupo($1,$2)',['Estudio Sintético',['beto_ej','carla.p','dani99']]);
  for(const x of [B,C,D]){await sesion(x);await uno('select public.responder_grupo($1,true)',[g]);}
  const pub=async(uid,ramos)=>{await sesion(uid);return uno('select public.publicar_mis_notas($1)',[JSON.stringify(ramos)]);};
  const resumen=async uid=>{await sesion(uid);return uno('select public.grupo_resumen_notas($1)',[g]);};

  await sesion(E);await assert.rejects(q('select public.grupo_resumen_notas($1)',[g]),/no estás/);
  paso('quien no está en el grupo no ve nada');

  assert.deepEqual(await resumen(A),{comparto:false,miembros:4,minimo:3});
  paso('recíproco: sin compartir tus notas, solo cuántos son');

  await pub(A,[{sigla:'SYN101',nombre:'Curso Uno',promedio:5.0,avance:100,nivel:'good',notas:6},{sigla:'SYN202',nombre:'Curso Dos',promedio:6.0,avance:100,nivel:'good',notas:4}]);
  await pub(B,[{sigla:'SYN101',nombre:'Curso Uno',promedio:6.4,avance:100,nivel:'good',notas:5}]);
  let r=await resumen(A);
  assert.deepEqual(r,{comparto:true,miembros:4,minimo:3,comparten:2});
  assert.equal(r.promedio,undefined);
  paso('con dos que comparten no hay cifras: se despejaría la nota del otro');

  // C publica desde una app anterior: sin conteo de notas.
  await pub(C,[{sigla:'SYN101',nombre:'Curso Uno',promedio:4.1,avance:100,nivel:'warn'},{sigla:'SYN303',nombre:'Curso Tres',promedio:6.9,avance:100,nivel:'good'}]);
  r=await resumen(B);
  assert.equal(r.comparten,3);
  // Por persona: A 5,5 · B 6,4 · C 5,5 → 5,8
  assert.equal(Number(r.promedio),5.8);
  assert.equal(r.ramos,5);
  assert.equal(r.notas,null,'el conteo tampoco sale de menos de tres personas');
  assert.equal(r.notas_personas,2);
  assert.deepEqual(r.en_comun.map(x=>[x.sigla,x.nombre,Number(x.promedio),x.personas]),[['SYN101','Curso Uno',5.2,3]]);
  paso('con tres: promedio por persona, ramos y solo ramos que tienen tres o más');
  assert.ok(!JSON.stringify(r).match(/ana_s|beto_ej|carla|Ana|Beto|Carla|0000-4000/),'sin nombres ni ids');
  paso('ninguna cifra dice de quién es');

  await pub(D,[{sigla:'SYN202',nombre:'Curso Dos',promedio:4.0,avance:100,nivel:'warn',notas:7}]);
  r=await resumen(C);
  assert.equal(r.comparten,4);assert.equal(r.notas,22);assert.equal(r.notas_personas,3);
  paso('el conteo de notas aparece con tres que lo mandan');

  // D bloquea a A: A deja de contar a D, igual que en grupo_detalle.
  await sesion(D);await uno('select public.bloquear_usuario($1)',['ana_s']);
  await db.exec('reset role');assert.equal(await uno('select public.amigos_hay_bloqueo($1,$2)',[A,D]),true);
  r=await resumen(A);assert.equal(r.comparten,3,'A no cuenta a D');
  paso('un bloqueo saca a esa persona de las cifras de quien bloqueó o fue bloqueado');

  await sesion(B);await uno('select public.dejar_de_compartir_notas()');
  r=await resumen(C);assert.equal(r.comparten,3);
  await sesion(B);assert.equal((await uno('select public.grupo_resumen_notas($1)',[g])).comparto,false);
  paso('dejar de compartir saca tus notas al tiro y te deja sin ver');

  await sesion(A);await assert.rejects(q('select * from public.amigos_notas n'),/permission denied/);
  paso('la tabla sigue cerrada');
  console.log(`\nPASS: ${ok}   FAIL: 0`);
}catch(e){console.error(e);console.log(`\nPASS: ${ok}   FAIL: 1`);process.exit(1);}})();
