// Aparecer en búsquedas y mostrar el apellido (supabase/amigos_visibilidad.sql)
// sobre PostgreSQL real en memoria. Solo cuentas y nombres sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false),set_config('test.aal','aal1',false)",[uid||'']);await db.exec('set role authenticated');};
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
const buscar=t=>q('select * from public.buscar_amigos($1)',[t]);
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
// Vera es la que elige; Sofía la busca, Ximena es su amiga, Gabriel comparte grupo.
const V=u(1),S=u(2),X=u(3),G=u(4);
const gente=[[V,'Vera','Escondida','vera.v'],[S,'Sofía','Sintética','sofi.s'],[X,'Ximena','Ejemplo','xime'],[G,'Gabriel','Grupal','gabo.g']];
const aplicar=async f=>{await db.exec('reset role');await db.exec(read(`supabase/${f}.sql`));};
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);`);
  for(const f of ['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','amigos','amigos_grupos','amigos_buscar'])await aplicar(f);
  for(const [id,n,ap,user] of gente){
    await db.exec('reset role');await q('insert into auth.users(id) values($1)',[id]);
    await q("insert into public.profiles values($1,$2,$3,'uc','Carrera de Ejemplo')",[id,n,ap]);
    await sesion(id);await uno('select public.fijar_username($1)',[user]);
  }
  await sesion(V);await uno("select public.solicitar_amistad('xime')");
  await sesion(X);await uno("select public.solicitar_amistad('vera.v')");await uno("select public.solicitar_amistad('gabo.g')");
  await sesion(G);await uno("select public.solicitar_amistad('xime')");
  // Vera había apagado su horario antes de que existieran estos ajustes.
  await sesion(V);await uno('select public.amigos_compartir_horario(false)');
  await sesion(X);const g=await uno("select public.crear_grupo('Estudio',array['vera.v','gabo.g'])");
  for(const id of [V,G]){await sesion(id);await uno('select public.responder_grupo($1,true)',[g]);}
  // Lo que ve cada una, para comparar antes y después de aplicar.
  const foto=async()=>{const r={};for(const [id] of gente){await sesion(id);
    r[id]=[await buscar('ve'),await buscar('escondida'),await buscar('gabo'),await q("select * from public.buscar_usuario('vera.v')"),await q('select username,nombre,apellido,estado from public.mis_amistades()'),
      id===S?null:await q('select * from public.grupo_detalle($1)',[g])];}return JSON.stringify(r);};
  const antes=await foto();
  await aplicar('amigos_visibilidad');await aplicar('amigos_visibilidad');
  assert.equal(await foto(),antes);
  paso('se aplica dos veces y nadie cambia lo que comparte sin elegirlo');

  await sesion(V);let e=await uno('select public.amigos_estado()');
  assert.equal(e.aparece_busqueda,true);assert.equal(e.muestra_apellido,true);assert.equal(e.comparte_horario,false,'el horario apagado sigue apagado');
  await assert.rejects(q('select * from public.amigos_ajustes'),/permission denied/);
  await assert.rejects(q('select public.amigos_ve_apellido($1,$2)',[S,V]),/permission denied/);
  await sesion(null);await assert.rejects(q('select public.amigos_visibilidad(false,false)'),/iniciado sesión/);
  await db.exec('reset role');await db.exec('set role anon');await assert.rejects(q('select public.amigos_visibilidad(false,false)'),/permission denied/);
  paso('sin acceso directo y solo con sesión');

  // ─── No aparecer en búsquedas ───
  await sesion(V);assert.deepEqual(await uno('select public.amigos_visibilidad(false)'),{aparece_busqueda:false,muestra_apellido:true});
  assert.equal((await uno('select public.amigos_estado()')).comparte_horario,false,'no prende el horario');
  assert.equal((await buscar('vera.v'))[0].relacion,'yo');
  await sesion(S);
  for(const t of ['ve','vera','vera.','era','escondida','vera escondida'])assert.deepEqual(await buscar(t),[],t);
  assert.equal((await buscar('@VERA.V'))[0].username,'vera.v','con el username exacto, sí');
  assert.equal((await q("select * from public.buscar_usuario('vera.v')")).length,1,'y con el link');
  await sesion(X);assert.equal((await buscar('ver'))[0].relacion,'amigos','su amiga la sigue encontrando');
  await sesion(S);await uno("select public.solicitar_amistad('vera.v')");
  assert.equal((await buscar('vera'))[0].relacion,'enviada','quien ya le pidió ve su solicitud');
  await sesion(V);await uno('select public.amigos_visibilidad(true,null)');
  await sesion(G);assert.equal((await buscar('ver')).length,1,'al prenderlo vuelve');
  paso('fuera de las búsquedas, menos username exacto, amistades y solicitudes');

  // ─── Apellido solo para amigos ───
  await sesion(V);assert.deepEqual(await uno('select public.amigos_visibilidad(null,false)'),{aparece_busqueda:true,muestra_apellido:false});
  assert.equal((await buscar('vera.v'))[0].apellido,'Escondida','una ve el suyo');
  const deVera=async()=>[(await buscar('vera'))[0].apellido,(await q("select * from public.buscar_usuario('vera.v')"))[0].apellido];
  await sesion(G);assert.deepEqual(await deVera(),[null,null]);
  for(const t of ['escondida','escon','vera escondida'])assert.deepEqual(await buscar(t),[],'buscar el apellido no lo delata: '+t);
  const enGrupo=async()=>(await q('select * from public.grupo_detalle($1)',[g])).find(x=>x.username==='vera.v').apellido;
  assert.equal(await enGrupo(),null,'en el grupo tampoco');
  await sesion(S);assert.equal((await q('select * from public.mis_amistades()')).find(x=>x.username==='vera.v').apellido,null,'ni con la solicitud pendiente');
  await sesion(X);assert.deepEqual(await deVera(),['Escondida','Escondida']);assert.equal(await enGrupo(),'Escondida');
  assert.equal((await q('select * from public.mis_amistades()')).find(x=>x.username==='vera.v').apellido,'Escondida');
  assert.equal((await buscar('escondida')).length,1,'su amiga sí la encuentra por apellido');
  await sesion(V);const id=(await q('select * from public.mis_amistades()')).find(x=>x.username==='sofi.s').id;await uno('select public.responder_amistad($1,true)',[id]);
  await sesion(S);assert.equal((await q('select * from public.mis_amistades()')).find(x=>x.username==='vera.v').apellido,'Escondida','al aceptar, lo ve');
  paso('el apellido lo ven solo sus amigos, también al buscar por él');

  await db.exec('reset role');await q('delete from auth.users where id=$1',[V]);
  assert.equal(await uno('select count(*)::int from public.amigos_ajustes where user_id=$1',[V]),0);
  paso('borrar la cuenta se lleva sus ajustes');
  console.log(`\nPASS: ${ok}   FAIL: 0`);
}catch(e){console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);}})();
