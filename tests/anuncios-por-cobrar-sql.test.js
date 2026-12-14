// PostgreSQL real en memoria. Solo cuentas y anuncios sintéticos.
// admin_inicio_campanas(): solo admin con segundo factor, y el inicio de una
// campaña republicada es su primera publicación (lo mismo que suma costo_campana).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const db=new PGlite();
const prof='00000000-0000-0000-0000-000000000001',alumno='00000000-0000-0000-0000-000000000002',admin='00000000-0000-0000-0000-000000000003';
const aviso='00000000-0000-0000-0000-000000000004',solo='00000000-0000-0000-0000-000000000005';
const q=async(t,p=[])=>(await db.query(t,p)).rows;
const sesion=(id,aal='aal2')=>db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('audit.aal',$2,false)",[id,aal]);
const crear=id=>db.query(`insert into tutor_anuncios(id,autor_id,tenant,ramos_siglas,modalidad,ubicacion,precio_clp,descripcion,contacto_tipo,contacto_valor,titulo)
  values($1,$2,'uc',array['TEST100'],'individual','online',10000,'Descripción sintética de más de veinte caracteres','whatsapp','56900000000','Clase ficticia')`,[id,prof]);
(async()=>{
  await db.exec(leer('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',coalesce(current_setting('audit.aal',true),'aal1')) $$;
    create table public.user_ramos(user_id uuid);`);
  await db.exec(leer('supabase/clases_particulares.sql'));
  await db.exec(leer('supabase/admin_clases.sql'));
  await db.exec(leer('supabase/administradores.sql'));
  const archivo=leer('supabase/anuncios_por_cobrar.sql');
  await db.exec(archivo);await db.exec(archivo);
  await db.query('insert into auth.users(id) values($1),($2),($3)',[prof,alumno,admin]);
  await db.query('insert into admin.administradores(user_id) values($1)',[admin]);
  await db.query(`insert into tutor_perfiles(user_id,nombre_publico,presentacion,estado,revisado_at)
    values($1,'Profesor sintético','Experiencia ficticia para probar comportamiento','aprobado',now())`,[prof]);
  await crear(aviso);await crear(solo);
  // Primera publicación el día 0 (vence el 10); republicada el día 6, antes de vencer.
  await db.query(`update tutor_anuncios set estado='publicado',revisado_at=now(),pagado_at=now(),
    publicado_at='2026-12-06',vence_at='2026-12-16',medicion_desde='2026-12-06' where id in ($1,$2)`,[aviso,solo]);
  await db.query(`update tutor_anuncios set publicado_at='2026-12-01',medicion_desde='2026-12-01' where id=$1`,[solo]);
  await db.query(`insert into anuncio_alcance(anuncio_id,user_id,publicacion,vence_publicacion) values($1,$2,'2026-12-01','2026-12-11')`,[aviso,alumno]);
  await sesion(alumno);
  await assert.rejects(db.query('select admin_inicio_campanas()'),/sin acceso/);
  await sesion(admin,'aal1');
  await assert.rejects(db.query('select admin_inicio_campanas()'),/sin acceso/,'admin sin segundo factor no entra');
  await sesion(admin);
  const filas=(await q('select admin_inicio_campanas() as r'))[0].r;
  const inicio=id=>Date.parse(filas.find(f=>f.anuncio_id===id).inicio);
  assert.equal(inicio(aviso),Date.parse('2026-12-01T00:00:00Z'),'la republicación cuenta desde la primera publicación');
  assert.equal(inicio(solo),Date.parse('2026-12-01T00:00:00Z'),'una sola publicación parte en su fecha');
  const permisos=await q(`select has_function_privilege('anon','public.admin_inicio_campanas()','execute') anon,
    has_function_privilege('authenticated','admin.inicio_campana(uuid)','execute') interna`);
  assert.equal(permisos[0].anon,false);assert.equal(permisos[0].interna,false);
  console.log('PASS anuncios_por_cobrar.sql: solo admin con MFA, inicio de campaña republicada, reaplicable');
})().catch(e=>{console.error(e);process.exit(1);});
