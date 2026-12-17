// supabase/admin_hoy.sql con PostgreSQL real en memoria y cuentas sintéticas:
// la bandeja de comentarios no entrega quién escribió, responder avisa solo a
// esa persona, archivar no avisa, y crecimiento/embudo solo devuelven cifras.
// Todo exige cuenta administradora con segundo factor.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const db=new PGlite(),uid=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const q=async(sql,args=[])=>(await db.query(sql,args)).rows;
const login=async(n,aal)=>{
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[n?uid(n):'']);
  await db.query("select set_config('request.jwt.claim.aal',$1,false)",[aal||'aal1']);
  await db.exec('set role authenticated');
};
(async()=>{try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  // Lo mínimo de administradores.sql: la llave (admin 1 con aal2) y el registro.
  await db.exec(`create schema if not exists admin;
    create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal',current_setting('request.jwt.claim.aal',true))$$;
    create table admin.acciones(id bigint generated always as identity primary key, admin_id uuid, accion text not null, objetivo uuid, detalle jsonb, created_at timestamptz not null default now());
    create function admin.exigir_administrador() returns void language plpgsql stable as
      $$begin if not (auth.uid()='${uid(1)}'::uuid and auth.jwt()->>'aal'='aal2') then raise exception 'sin acceso' using errcode='42501'; end if; end$$;
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb);`);
  await db.exec(leer('supabase/user_feedback.sql'));
  await db.exec(leer('supabase/visitas_diarias.sql'));
  const sql=leer('supabase/admin_hoy.sql');await db.exec(sql);await db.exec(sql);
  await db.exec('grant usage on schema public to authenticated');

  // Cuentas: 1 admin; 2..6 estudiantes nuevas en distintos pasos; 7 profesor; 8 antigua.
  for(let n=1;n<=8;n++)await q('insert into auth.users(id,created_at) values ($1,$2)',[uid(n),n===8?new Date(Date.now()-60*864e5):new Date()]);
  const nota={ramos:[{categorias:[{notas:[{valor:5.5}]}]}]};
  const datos={2:{},3:{tenant:'uc'},4:{tenant:'uc',ramos:[{categorias:[]}]},5:{tenant:'fen',...nota},6:{tenant:'uai',...nota},7:{tenant:'uc',tipoCuenta:'profesor',...nota},8:{tenant:'uc',...nota}};
  for(const [n,d] of Object.entries(datos))await q('insert into public.user_ramos(user_id,data) values ($1,$2)',[uid(n),d]);
  const fb=async(n,m,cat='problema')=>(await q("insert into public.user_feedback(user_id,categoria,mensaje,universidad) values ($1,$2,$3,'uc') returning id",[uid(n),cat,m]))[0].id;
  const f1=await fb(2,'Comentario sintético uno'),f2=await fb(3,'Comentario sintético dos','sugerencia'),f3=await fb(4,'Comentario sintético tres','otro');

  const rpcs=['select public.admin_comentarios()',`select public.admin_responder_comentario('${f1}','Arreglado en la prueba.')`,`select public.admin_archivar_comentario('${f2}')`,'select public.admin_crecimiento_universidades()','select public.admin_embudo_cuentas()'];
  for(const r of rpcs){
    await login(0);await assert.rejects(q(r),/sin acceso/,'sin sesión: '+r);
    await login(1,'aal1');await assert.rejects(q(r),/sin acceso/,'admin sin MFA: '+r);
    await login(2,'aal2');await assert.rejects(q(r),/sin acceso/,'no admin con MFA: '+r);
  }
  await db.exec('reset role;set role anon');await assert.rejects(q('select public.admin_comentarios()'),/permission denied/);

  await login(1,'aal2');
  let bandeja=(await q('select public.admin_comentarios() b'))[0].b;
  assert.equal(bandeja.total_pendientes,3);assert.equal(bandeja.pendientes.length,3);
  assert.deepEqual(Object.keys(bandeja.pendientes[0]).sort(),['categoria','created_at','id','mensaje','universidad'],'sin user_id ni correo');
  assert(!JSON.stringify(bandeja).includes(uid(2)),'no entrega quién escribió');

  assert.equal((await q('select public.admin_responder_comentario($1,$2) r',[f1,'Arreglado en la prueba.']))[0].r,true);
  assert.equal((await q('select public.admin_responder_comentario($1,$2) r',[f1,'Otra vez.']))[0].r,false,'se responde una sola vez');
  await assert.rejects(q('select public.admin_responder_comentario($1,$2)',[f3,'x']),/entre 3 y 240/,'respuesta muy corta');
  assert.equal((await q('select public.admin_archivar_comentario($1) r',[f2]))[0].r,true);
  assert.equal((await q('select public.admin_archivar_comentario($1) r',[f1]))[0].r,false,'no archiva uno ya respondido');
  bandeja=(await q('select public.admin_comentarios() b'))[0].b;
  assert.deepEqual(bandeja.pendientes.map(p=>p.id),[f3]);assert.equal(bandeja.respondidos[0].solucion,'Arreglado en la prueba.');
  await db.exec('reset role');
  assert.deepEqual((await q('select accion from admin.acciones order by id')).map(r=>r.accion),['responder_comentario','archivar_comentario'],'queda registrado');

  // El aviso le llega solo a quien escribió; archivar no avisa.
  await login(2);assert.equal((await q('select * from public.mis_feedback_solucionados()')).length,1);
  await login(3);assert.equal((await q('select * from public.mis_feedback_solucionados()')).length,0,'archivar no avisa');

  // Embudo: 5 estudiantes nuevas (2..6), sin el profesor ni la cuenta antigua; el admin 1 no tiene datos y cuenta como creada.
  await login(1,'aal2');
  const e=(await q('select public.admin_embudo_cuentas(30) e'))[0].e;
  assert.deepEqual(e,{dias:30,cuentas:6,con_universidad:4,con_ramos:3,con_nota:2});
  assert.equal((await q('select public.admin_embudo_cuentas(1000) e'))[0].e.dias,90,'tope de 90 días');

  // Por universidad: semana cerrada vs. la anterior.
  await db.exec('reset role');
  const lunes=(await q("select (date_trunc('week',(now() at time zone 'America/Santiago')::date)::date-7)::text d"))[0].d;
  await q(`insert into public.visitas_diarias(user_id,dia) values ($1,$4::date),($2,$4::date),($3,$4::date),($1,$4::date-7)`,[uid(4),uid(5),uid(6),lunes]);
  await login(1,'aal2');
  const u=(await q('select public.admin_crecimiento_universidades() u'))[0].u;
  assert.deepEqual(u.map(x=>[x.universidad,x.activas,x.activas_antes]).filter(x=>x[1]),[['fen',1,0],['uai',1,0],['uc',1,1]]);
  assert(!JSON.stringify(u).includes('00000000-'),'solo cifras');
  console.log('admin_hoy.sql OK: MFA en las 5 RPC, bandeja sin autor, responder avisa una vez, archivar no avisa, embudo y universidades agregados.');
}catch(e){console.error(e);process.exit(1);}})();
