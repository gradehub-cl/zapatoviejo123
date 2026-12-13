// Compartir tras contactar un anuncio (Plan Alumnos, 2026-12-13). PostgreSQL en
// memoria, cuentas sintéticas. El código del panel del profesor solo se entrega
// a quien registró un contacto con su anuncio, y nunca al autor.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const u=i=>`00000000-0000-0000-0000-0000000000${String(i).padStart(2,'0')}`;
const PROFE=u(1),ALUMNO=u(2),CURIOSO=u(3),PROFE_SIN_PANEL=u(4);
const A1='10000000-0000-0000-0000-000000000001',A2='10000000-0000-0000-0000-000000000002';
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
  for(const f of ['clases_particulares','curso_posicion','profesor_alumnos','profesor_alumnos_desde_anuncio'])
    await db.exec(leer('supabase/'+f+'.sql'));
  await db.exec(leer('supabase/profesor_alumnos_desde_anuncio.sql')); // reaplicable
  for(const id of [PROFE,ALUMNO,CURIOSO,PROFE_SIN_PANEL])await db.query('insert into auth.users(id) values($1)',[id]);
  for(const [id,panel] of [[PROFE,true],[PROFE_SIN_PANEL,false]])
    await db.query(`insert into tutor_perfiles(user_id,nombre_publico,presentacion,estado,revisado_at,panel_alumnos,codigo_alumnos)
      values($1,'Profesor sintético','Presentación ficticia para probar el panel','aprobado',now(),$2,$3)`,[id,panel,panel?'AB3CDEFG':'HJ4KLMNP']);
  for(const [id,autor] of [[A1,PROFE],[A2,PROFE_SIN_PANEL]])
    await db.query(`insert into tutor_anuncios(id,autor_id,tenant,ramos_siglas,modalidad,ubicacion,precio_clp,descripcion,contacto_tipo,contacto_valor)
      values($1,$2,'uc','{MAT1620}','individual','online',15000,'Clases sintéticas de Cálculo II para probar','whatsapp','+56900000000')`,[id,autor]);
  await db.query(`insert into anuncio_interacciones(anuncio_id,user_id,tipo) values($1,$3,'contacto'),($2,$3,'contacto'),($1,$4,'apertura'),($1,$5,'contacto')`,[A1,A2,ALUMNO,CURIOSO,PROFE]);

  await soy(null);
  check('sin sesión no entrega nada',!!(await falla('select codigo_profesor_de_anuncio($1)',[A1])));
  await soy(ALUMNO);
  check('quien contactó recibe el código del panel',(await q('select codigo_profesor_de_anuncio($1) c',[A1]))[0].c==='AB3CDEFG');
  check('si el profesor no tiene el panel activo, nada',(await q('select codigo_profesor_de_anuncio($1) c',[A2]))[0].c===null);
  await soy(CURIOSO);
  check('solo abrir el anuncio no alcanza',(await q('select codigo_profesor_de_anuncio($1) c',[A1]))[0].c===null);
  await soy(PROFE);
  check('el autor no recibe su propio código por acá',(await q('select codigo_profesor_de_anuncio($1) c',[A1]))[0].c===null);
  const permisos=await q(`select has_function_privilege('anon','public.codigo_profesor_de_anuncio(uuid)','execute') anon,
    has_function_privilege('authenticated','public.codigo_profesor_de_anuncio(uuid)','execute') auth`);
  check('anon no puede llamarla; authenticated sí',permisos[0].anon===false&&permisos[0].auth===true);
  console.log(`PASS compartir tras contactar (SQL): ${pruebas} pruebas`);
}catch(e){console.error(e);process.exit(1);}})();
