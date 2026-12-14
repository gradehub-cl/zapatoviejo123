// Notas privadas del profesor (Plan Alumnos fase 2, 2026-12-13). PostgreSQL en
// memoria, cuentas sintéticas: solo el profesor las ve y se borran con la conexión.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const u=i=>`00000000-0000-0000-0000-0000000000${String(i).padStart(2,'0')}`;
const PROFE=u(1),ALUMNO=u(2),OTRO_PROFE=u(3),ALUMNA2=u(4);
const C1='20000000-0000-0000-0000-000000000001',C2='20000000-0000-0000-0000-000000000002';
const db=new PGlite();
let pruebas=0;
const check=(nombre,cond)=>{assert.ok(cond,nombre);pruebas++;console.log('  OK   '+nombre);};
const q=async(sql,params=[])=>(await db.query(sql,params)).rows;
const soy=id=>db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);
const falla=async(sql,params=[])=>{try{await db.query(sql,params);return null;}catch(e){return e.message;}};
(async()=>{try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb not null default '{}');`);
  for(const f of ['clases_particulares','curso_posicion','profesor_alumnos','profesor_notas_privadas','profesor_notas_privadas'])
    await db.exec(leer('supabase/'+f+'.sql'));
  for(const id of [PROFE,ALUMNO,OTRO_PROFE,ALUMNA2])await db.query('insert into auth.users(id) values($1)',[id]);
  for(const id of [PROFE,OTRO_PROFE])
    await db.query(`insert into tutor_perfiles(user_id,nombre_publico,presentacion,estado,revisado_at)
      values($1,'Profesor sintético','Presentación ficticia para probar el panel','aprobado',now())`,[id]);
  await db.query(`insert into profesor_alumnos(id,tutor_id,alumno_id,nombre_visible,ramos) values($1,$2,$3,'Alumno sintético','{r1}'),($4,$2,$5,'Alumna sintética','{r1}')`,[C1,PROFE,ALUMNO,C2,ALUMNA2]);

  await soy(PROFE);
  check('el profesor guarda una nota de su alumno',(await q('select guardar_nota_alumno($1,$2) t',[C1,'  Repasar derivadas  ']))[0].t!==null);
  const mias=await q('select * from mis_notas_alumnos()');
  check('y la ve recortada, solo la suya',mias.length===1&&mias[0].id===C1&&mias[0].texto==='Repasar derivadas');
  check('guardar de nuevo la reemplaza',(await q('select guardar_nota_alumno($1,$2) t',[C1,'Repasar integrales']))[0].t!==null&&
    (await q('select texto from mis_notas_alumnos()'))[0].texto==='Repasar integrales');
  check('vacía, se borra',(await q('select guardar_nota_alumno($1,$2) t',[C2,'x']))&&(await q('select guardar_nota_alumno($1,$2) t',[C2,'   ']))[0].t===null&&
    (await q('select count(*)::int n from profesor_alumnos_notas where conexion_id=$1',[C2]))[0].n===0);
  check('más de 2000 caracteres no',!!(await falla('select guardar_nota_alumno($1,$2)',[C1,'a'.repeat(2001)])));
  await soy(OTRO_PROFE);
  check('otro profesor no la ve',(await q('select * from mis_notas_alumnos()')).length===0);
  check('ni escribe en un alumno ajeno',!!(await falla('select guardar_nota_alumno($1,$2)',[C1,'hola'])));
  await soy(ALUMNO);
  check('el alumno no recibe notas por la RPC',(await q('select * from mis_notas_alumnos()')).length===0);
  check('el alumno no puede guardar notas',!!(await falla('select guardar_nota_alumno($1,$2)',[C1,'hola'])));
  await soy(PROFE);
  await db.query('delete from profesor_alumnos where id=$1',[C1]);
  check('si deja de compartir, la nota se borra con la conexión',(await q('select count(*)::int n from profesor_alumnos_notas'))[0].n===0);
  const permisos=await q(`select has_table_privilege('authenticated','public.profesor_alumnos_notas','select') t,
    has_function_privilege('anon','public.guardar_nota_alumno(uuid,text)','execute') anon`);
  check('authenticated no lee la tabla directo y anon no llama las funciones',permisos[0].t===false&&permisos[0].anon===false);
  console.log(`PASS notas privadas del profesor (SQL): ${pruebas} pruebas`);
}catch(e){console.error(e);process.exit(1);}})();
