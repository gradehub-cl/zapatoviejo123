// Buscar amigos mientras escribes (supabase/amigos_buscar.sql) sobre PostgreSQL
// real en memoria. Solo cuentas y nombres sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false),set_config('test.aal','aal1',false)",[uid||'']);await db.exec('set role authenticated');};
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
const buscar=async t=>(await q('select * from public.buscar_amigos($1)',[t]));
const nombres=async t=>(await buscar(t)).map(r=>r.username);
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
// Quién es quién: [id, nombre, apellido, universidad, username|null]
const S=u(1),A=u(2),B=u(3),C=u(4),D=u(5),E=u(6),F=u(7),G=u(8),X=u(9),R=u(10);
const gente=[[S,'Sofía','Sintética','uc','sofi.s'],[A,'Lucas','Pérez','uc','lucas.p'],[B,'Luis','Raza','uc','luisraza'],
  [C,'Lucía','Ñuñez','uc','lu_c'],[D,'Pedro','Lucas','uc','pedrito'],[E,'Lucas','Otro','uai','lucas.uai'],
  [F,'Lucas','Sin Username','uc',null],[G,'Lucas','Bloqueado','uc','lucas.bloq'],[X,'Ximena','Ejemplo','uc','xime'],[R,'Rita','Rápida','uc','rita.r']];
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);`);
  for(const f of ['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','amigos'])await db.exec(read('supabase/'+f+'.sql'));
  await db.exec(read('supabase/amigos_buscar.sql'));
  await db.exec(read('supabase/amigos_buscar.sql'));paso('se puede aplicar dos veces');

  for(const [id,n,ap,uni,user] of gente){
    await db.exec('reset role');await q('insert into auth.users(id) values($1)',[id]);
    await q("insert into public.profiles values($1,$2,$3,$4,'Carrera de Ejemplo')",[id,n,ap,uni]);
    if(user){await sesion(id);await uno('select public.fijar_username($1)',[user]);}
  }
  // Sofía es amiga de Ximena, y Ximena de Luis: Luis tiene 1 amigo en común con Sofía.
  await sesion(S);await uno('select public.solicitar_amistad($1)',['xime']);
  await sesion(X);await uno('select public.solicitar_amistad($1)',['sofi.s']);await uno('select public.solicitar_amistad($1)',['luisraza']);
  await sesion(B);await uno('select public.solicitar_amistad($1)',['xime']);
  await sesion(G);await uno('select public.bloquear_usuario($1)',['sofi.s']);

  // ─── Tabla cerrada y en cascada ───
  await sesion(S);await assert.rejects(q('select * from public.amigos_busquedas'),/permission denied/);
  await db.exec('reset role');
  assert.equal(await uno("select relrowsecurity from pg_class where relname='amigos_busquedas'"),true);
  assert.equal(await uno(`select confdeltype from pg_constraint where conrelid='public.amigos_busquedas'::regclass and contype='f' and confrelid='auth.users'::regclass`),'c');
  await sesion(null);await assert.rejects(q('select * from public.buscar_amigos($1)',['lu']),/iniciado sesión/);
  await db.exec('reset role');await db.exec('set role anon');await assert.rejects(q('select * from public.buscar_amigos($1)',['lu']),/permission denied/);
  paso('tabla sin acceso directo, en cascada, y sin sesión no busca');

  // ─── Mientras escribes ───
  await sesion(S);
  assert.deepEqual(await nombres('l'),[],'una letra no busca');
  assert.deepEqual(await nombres('  '),[],'vacío no busca');
  assert.deepEqual(await nombres('lu'),['luisraza','lu_c','lucas.p','pedrito'],
    'empieza con el username primero (con amigos en común antes), después el apellido; sin otra U, sin username ni bloqueados');
  assert.deepEqual(await nombres('Lucas P'),['lucas.p'],'nombre y apellido seguidos');
  assert.deepEqual(await nombres('perez'),['lucas.p'],'apellido sin tilde');
  assert.deepEqual(await nombres('ÑUÑ'),['lu_c'],'mayúsculas y eñe');
  assert.deepEqual(await nombres('raza'),['luisraza'],'por apellido');
  assert.deepEqual(await nombres('uca'),['lucas.p','pedrito'],'con 3 letras, también lo que contiene');
  assert.deepEqual(await nombres('@LUCAS.P'),['lucas.p'],'username exacto con @ y mayúsculas');
  assert.deepEqual(await nombres('%%'),[],'% no es comodín');
  assert.deepEqual(await nombres('u_'),[],'_ no es comodín');
  assert.deepEqual(await nombres('lucas.uai'),[],'otra U no aparece ni con el username exacto');
  assert.deepEqual(await nombres('lucas.bloq'),[],'quien me bloqueó no aparece');
  await sesion(G);assert.deepEqual(await nombres('sofi'),[],'ni yo a quien bloqueé');
  await sesion(S);
  assert.deepEqual(await nombres('sofi'),[],'yo no aparezco por parte de mi nombre');
  assert.equal((await buscar('sofi.s'))[0].relacion,'yo','pero sí con mi username exacto');
  paso('coincidencias parciales, orden y filtros de U y bloqueo');

  const r=await buscar('lu');
  assert.deepEqual(Object.keys(r[0]).sort(),['apellido','en_comun','nombre','relacion','universidad','username'],'nada de user_id, correo ni carrera');
  assert.equal(r.find(x=>x.username==='luisraza').en_comun,1);
  assert.equal(r.find(x=>x.username==='lucas.p').en_comun,0);
  assert.equal((await buscar('xime'))[0].relacion,'amigos');
  await uno('select public.solicitar_amistad($1)',['lucas.p']);
  assert.equal((await buscar('lucas'))[0].relacion,'enviada');
  await sesion(A);assert.equal((await buscar('sofi'))[0].relacion,'recibida');
  paso('relación y amigos en común, sin datos de cuenta');

  // ─── Límites contra listar a todos ───
  await db.exec('reset role');
  for(let i=0;i<12;i++){const id=u(100+i);await q('insert into auth.users(id) values($1)',[id]);await q("insert into public.profiles values($1,'Luna','Clon','uc',null)",[id]);
    await sesion(id);await uno('select public.fijar_username($1)',['luna'+i]);await db.exec('reset role');}
  await sesion(S);assert.equal((await buscar('luna')).length,8,'a lo más 8');
  await sesion(R);
  for(let i=0;i<200;i++)await buscar('ab');
  await assert.rejects(buscar('ab'),/muchas búsquedas/,'la 201 en 10 minutos no');
  assert.deepEqual(await nombres('a'),[],'lo que no busca no gasta');
  await db.exec('reset role');await q("update public.amigos_busquedas set ventana = now() - interval '11 minutes' where user_id=$1",[R]);
  await sesion(R);assert.deepEqual(await nombres('lucas.p'),['lucas.p'],'pasada la ventana, vuelve');
  assert.equal(await uno('select cuenta from public.amigos_busquedas where user_id=$1',[R]).catch(()=>'sin acceso'),'sin acceso');
  paso('mínimo 2 letras, máximo 8, y 200 búsquedas cada 10 minutos');

  await db.exec('reset role');await q('delete from auth.users where id=$1',[R]);
  assert.equal(await uno('select count(*)::int from public.amigos_busquedas where user_id=$1',[R]),0);
  paso('borrar la cuenta se lleva su contador');

  console.log(`\nPASS: ${ok}   FAIL: 0`);
}catch(e){console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);}})();
