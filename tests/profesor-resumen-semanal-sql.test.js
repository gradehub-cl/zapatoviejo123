// Correo semanal para profesores (Plan Alumnos fase 2, 2026-12-13). PostgreSQL
// en memoria, cuentas sintéticas; Resend, Vault y pg_net simulados. Para mirar
// el correo: VER=1 node tests/profesor-resumen-semanal-sql.test.js > correo.html
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const u=i=>`00000000-0000-0000-0000-0000000000${String(i).padStart(2,'0')}`;
const PROFE=u(1),ALUMNA=u(2),SIN_ALUMNOS=u(3),APAGADO=u(4),ADMIN=u(5),PENDIENTE=u(6),SIN_PANEL=u(7);
const db=new PGlite();
let pruebas=0;
const ver=!!process.env.VER;
const check=(nombre,cond)=>{assert.ok(cond,nombre);pruebas++;if(!ver)console.log('  OK   '+nombre);};
const q=async(sql,params=[])=>(await db.query(sql,params)).rows;
const soy=id=>db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);
(async()=>{try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb not null default '{}');
    create schema if not exists vault; create table vault.decrypted_secrets (name text, decrypted_secret text);
    create schema if not exists net; create table net.llamadas (url text, headers jsonb, body jsonb);
    create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds integer default 5000)
    returns bigint language sql as $$ insert into net.llamadas values (url, headers, body); select 7::bigint $$;`);
  for(const f of ['clases_particulares','admin_clases','administradores','curso_posicion','profesor_alumnos','profesor_resumen_semanal','profesor_resumen_semanal'])
    await db.exec(leer('supabase/'+f+'.sql'));
  for(const [id,correo] of [[PROFE,'profe@ejemplo.test'],[ALUMNA,'alumna@ejemplo.test'],[SIN_ALUMNOS,'nuevo@ejemplo.test'],[APAGADO,'apagado@ejemplo.test'],[ADMIN,'admin@ejemplo.test'],[PENDIENTE,'pendiente@ejemplo.test'],[SIN_PANEL,'sinpanel@ejemplo.test']])
    await db.query('insert into auth.users(id,email) values($1,$2)',[id,correo]);
  await db.query('insert into admin.administradores(user_id) values($1)',[ADMIN]);
  for(const [id,estado,nombre] of [[PROFE,'aprobado','Profe <b>Sintética</b>'],[SIN_ALUMNOS,'aprobado','Profe nuevo'],[APAGADO,'aprobado','Profe apagado'],[PENDIENTE,'pendiente','Profe pendiente'],[SIN_PANEL,'aprobado','Profe sin panel']])
    await db.query(`insert into tutor_perfiles(user_id,nombre_publico,presentacion,estado,revisado_at,codigo_alumnos)
      values($1,$2,'Presentación ficticia para probar el correo',$3,case when $3='pendiente' then null else now() end,$4)`,[id,nombre,estado,id===SIN_ALUMNOS?'HJ4KLMNP':null]);
  await db.query('update tutor_perfiles set panel_alumnos=false where user_id=$1',[SIN_PANEL]);
  await db.query(`insert into profesor_alumnos(tutor_id,alumno_id,nombre_visible,ramos) values($1,$2,'Cami <i>','{r1}')`,[PROFE,ALUMNA]);
  const hoy=new Date(Date.now()-3*3600e3).toISOString().slice(0,10),dia=n=>new Date(Date.parse(hoy)+n*864e5).toISOString().slice(0,10);
  await db.query('insert into user_ramos(user_id,data) values($1,$2)',[ALUMNA,JSON.stringify({ramos:[
    {id:'r1',nombre:'Cálculo II',categorias:[
      {id:'c1',nombre:'Interrogación 2',fecha:dia(2),notas:[]},
      {id:'c2',nombre:'Interrogación 1',fecha:dia(1),notas:[{id:'n',valor:3.4}]},
      {id:'c3',nombre:'Examen',fecha:dia(20),notas:[]},
      {id:'c4',nombre:'Controles',fecha:dia(3),slots:3,notas:[{id:'a',valor:6.5}]},
      {id:'c5',nombre:'Fecha antigua inválida',fecha:'2026-02-30',notas:[]}]},
    {id:'r2',nombre:'Ramo no compartido',categorias:[{id:'x',nombre:'Secreta',fecha:dia(1),notas:[]}]}]})]);

  const d=(await q('select admin.resumen_profesor_datos($1) d',[PROFE]))[0].d;
  check('cuenta sus alumnos',d.alumnos===1&&d.nuevos===1);
  check('lista solo evaluaciones pendientes de los próximos 7 días de ramos compartidos',
    JSON.stringify(d.proximas.map(e=>e.evaluacion))===JSON.stringify(['Interrogación 2','Controles']));
  const fechas=(await q("select admin.rp_fecha('2024-02-29') bisiesta, admin.rp_fecha('2026-02-29') invalida"))[0];
  check('una fecha inválida del respaldo no interrumpe el correo y el 29 de febrero válido se conserva',
    fechas.bisiesta instanceof Date&&fechas.bisiesta.toISOString().slice(0,10)==='2024-02-29'&&fechas.invalida===null&&d.pendientes===2);
  check('sin anuncio publicado no hay sección de anuncio',d.anuncio===null);
  check('cuenta evaluaciones por día, por alumno y por ramo',d.pendientes===2&&d.por_dia.length===7&&
    d.por_dia.reduce((a,x)=>a+x.v,0)===2&&d.por_alumno[0].proximas===2&&d.por_alumno[0].ramos===1&&
    d.por_ramo.length===1&&d.por_ramo[0].etq==='Cálculo II'&&d.por_ramo[0].v===1&&d.semanas.length===6&&d.semanas[5].v===1);
  const html=(await q('select admin.resumen_profesor_html($1) h',[d]))[0].h;
  check('el HTML escapa nombres',/Profe &lt;b&gt;Sintética/.test(html)&&/Cami &lt;i&gt;/.test(html));
  check('no lleva notas ni promedios',!/3[,.]4|6[,.]5|promedio/i.test(html));
  check('dice cómo apagarlo',/Para dejar de recibirlo/.test(html));
  check('trae gráficos de barras y la lista de alumnos',/La semana que viene/.test(html)&&/Tus alumnos/.test(html)&&/Ramos que te comparten/.test(html)&&/últimas 6 semanas/.test(html));
  const ej=(await q('select admin.resumen_profesor_html(admin.resumen_profesor_ejemplo()) h'))[0].h;
  check('el ejemplo muestra el embudo del anuncio contra la semana anterior',/Tu anuncio esta semana/.test(ej)&&/\+44 vs\. la semana pasada/.test(ej)&&/13% de los que lo vieron/.test(ej)&&/día a día/.test(ej));
  check('el ejemplo no lleva SVG ni imágenes (Gmail no los muestra)',!/<svg|<img/i.test(ej));
  // Con anuncio: embudo de la semana y de la anterior, y personas nuevas por día.
  await db.exec('alter table tutor_anuncios disable trigger user');
  const an=(await q(`insert into tutor_anuncios(autor_id,tenant,ramos_siglas,modalidad,ubicacion,precio_clp,descripcion,contacto_tipo,contacto_valor,estado,revisado_at,pagado_at,publicado_at)
    values($1,'uc','{MAT1620}','individual','online',15000,'Descripción ficticia del anuncio de prueba','whatsapp','+56900000000','publicado',now(),now(),now()) returning id`,[SIN_ALUMNOS]))[0].id;
  await db.query(`insert into anuncio_alcance(anuncio_id,user_id,dia) values($1,$2,$4::date),($1,$3,$4::date - 9)`,[an,ALUMNA,ADMIN,hoy]);
  await db.query(`insert into anuncio_interacciones(anuncio_id,user_id,tipo,dia) values($1,$2,'apertura',$3::date)`,[an,ALUMNA,hoy]);
  const da=(await q('select admin.resumen_profesor_datos($1) d',[SIN_ALUMNOS]))[0].d;
  check('el anuncio trae la semana, la anterior y los días',da.anuncio.vieron===1&&da.anuncio.abrieron===1&&da.anuncio.previa.vieron===1&&
    da.anuncio.dias.length===7&&da.anuncio.dias[6].v===1&&da.anuncio.dias[6].foco===true);
  const vacio=(await q('select admin.resumen_profesor_html(admin.resumen_profesor_datos($1)) h',[SIN_ALUMNOS]))[0].h;
  check('sin alumnos invita con su link',/Todavía nadie te comparte su avance/.test(vacio)&&/gradehub\.cl\/\?profe=HJ4KLMNP/.test(vacio));
  if(ver){process.stdout.write((await q('select admin.resumen_profesor_html(admin.resumen_profesor_ejemplo()) h'))[0].h);return;}

  await soy(APAGADO);
  check('el profesor lo apaga',(await q('select fijar_resumen_semanal_profesor(false) ok'))[0].ok===true&&(await q('select mi_resumen_semanal_profesor() v'))[0].v===false);
  check('sin clave en Vault no manda nada',(await q('select admin.enviar_resumen_profesores() n'))[0].n===0);
  await db.query("insert into vault.decrypted_secrets values('resend_api_key','re_prueba')");
  check('la prueba va solo a los administradores',(await q('select admin.enviar_resumen_profesor_prueba() n'))[0].n===1&&
    (await q("select body->'to'->>0 para from net.llamadas"))[0].para==='admin@ejemplo.test');
  await db.query('delete from net.llamadas');
  check('el envío real va a los aprobados con panel que no lo apagaron',(await q('select admin.enviar_resumen_profesores() n'))[0].n===2&&
    JSON.stringify((await q("select body->'to'->>0 para from net.llamadas order by 1")).map(r=>r.para))===JSON.stringify(['nuevo@ejemplo.test','profe@ejemplo.test']));
  check('no le llega a un profesor sin panel de alumnos',!(await q("select body->'to'->>0 para from net.llamadas")).some(r=>r.para==='sinpanel@ejemplo.test'));
  const permisos=await q(`select has_function_privilege('authenticated','admin.enviar_resumen_profesores()','execute') e,
    has_function_privilege('anon','public.fijar_resumen_semanal_profesor(boolean)','execute') a`);
  check('nadie de afuera puede mandarlo',permisos[0].e===false&&permisos[0].a===false);
  const cron=leer('supabase/profesor_resumen_semanal.sql').split('\n').filter(l=>/cron\.schedule/.test(l));
  check('el archivo no programa el envío (Lucas lo aprueba antes)',cron.every(l=>/^\s*--/.test(l)));
  console.log(`PASS correo semanal de profesores (SQL): ${pruebas} pruebas`);
}catch(e){console.error(e);process.exit(1);}})();
