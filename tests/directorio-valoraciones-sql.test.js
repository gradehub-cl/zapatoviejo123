// La lista de Apoyo trae cuántas reseñas visibles tiene cada perfil y su
// promedio (supabase/directorio_valoraciones.sql). PGlite, cuentas inventadas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const sql=read('supabase/directorio_valoraciones.sql'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const P=u(1),P2=u(2),A=u(3),B=u(4),C=u(5),D=u(6);
const salida=sql.split('create function public.directorio_perfiles')[1].split('language sql')[0];
assert(!/user_id|correo|email|autor/.test(salida),'la lista no entrega quién reseñó');
assert.match(sql,/not r\.oculta/,'una reseña oculta por admin no cuenta');
assert.match(sql,/^begin;[\s\S]*drop function if exists public\.directorio_perfiles\(text\);[\s\S]*commit;\s*$/m,'borrar y crear en una sola transacción');
assert.match(sql,/revoke all on function public\.directorio_perfiles\(text\) from public,anon;/);
(async()=>{const db=new PGlite();try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal',current_setting('test.aal',true))$$;create table user_ramos(user_id uuid);`);
  for(const f of ['clases_particulares','perfil_profesor','admin_clases','administradores','directorio_perfiles','ramos_por_universidad'])await db.exec(read('supabase/'+f+'.sql'));
  // Solo la tabla de resenas_profesor.sql: sus funciones piden más SQL que esta prueba no usa.
  await db.exec(read('supabase/resenas_profesor.sql').match(/create table if not exists public\.tutor_resenas[\s\S]*?\);/)[0]);
  await db.exec(sql);await db.exec(sql); // Reaplicable.
  for(const id of [P,P2,A,B,C,D])await db.query('insert into auth.users(id) values($1) on conflict do nothing',[id]);
  for(const [id,n] of [[P,'Academia sintética'],[P2,'Profe sin reseñas']])
    await db.query(`insert into tutor_perfiles(user_id,nombre_publico,presentacion,estado,revisado_at,perfil_publico,universidades,categorias,etiqueta,color_tarjeta,en_directorio) values($1,$2,'Presentación ficticia para esta prueba','aprobado',now(),true,array['uc'],array['clases'],'Clases STEM','#777777',true)`,[id,n]);
  for(const [autor,e,oculta] of [[A,5,false],[B,4,false],[C,4,false],[D,1,true]])
    await db.query('insert into tutor_resenas(tutor_id,autor_id,estrellas,oculta) values($1,$2,$3,$4)',[P,autor,e,oculta]);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[A]);await db.exec('set role authenticated');
  const filas=(await db.query("select nombre_publico,calificacion from directorio_perfiles('uc') order by nombre_publico")).rows;
  assert.deepEqual(filas.map(f=>[f.nombre_publico,f.calificacion.total,Number(f.calificacion.promedio)]),
    [['Academia sintética',3,4.3],['Profe sin reseñas',0,0]],'cuenta solo las visibles; sin reseñas, total 0');
  await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub','',false)");await db.exec('set role anon');
  await assert.rejects(db.query("select * from directorio_perfiles('uc')"),/permission denied/,'sin sesión no se lee');
  await db.exec('reset role');
  // Borrar la cuenta de quien reseñó borra su reseña y el promedio se actualiza.
  await db.query('delete from auth.users where id=$1',[A]);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[B]);await db.exec('set role authenticated');
  assert.equal((await db.query("select calificacion from directorio_perfiles('uc') where nombre_publico='Academia sintética'")).rows[0].calificacion.total,2);
  console.log('OK directorio_valoraciones: total y promedio de reseñas visibles, sin autores, reaplicable, solo con sesión');
}catch(e){console.error(e);process.exitCode=1;}finally{await db.close();}})();
