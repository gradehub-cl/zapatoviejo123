// supabase/agente_preferencias.sql: una fila por cuenta, solo por la función y con el
// token vigente, y se borra con la cuenta. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{PGlite}=require('@electric-sql/pglite');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),db=new PGlite(),q=async(s,p=[])=>(await db.query(s,p)).rows;
const id=n=>'00000000-0000-0000-0000-00000000000'+n,T=c=>c.repeat(64),pref=async(t,d)=>(await q('select public.agente_preferencias($1,$2::jsonb) r',[t,d===undefined?null:JSON.stringify(d)]))[0].r;
(async()=>{try{
  for(const f of ['bin/supabase-stubs.sql','supabase/agente_mcp.sql','supabase/agente_sin_pgcrypto.sql','supabase/agente_preferencias.sql','supabase/agente_preferencias.sql'])await db.exec(leer(f));
  for(const n of [1,2]){await q('insert into auth.users(id) values($1)',[id(n)]);await q("insert into public.agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day')",[id(n),T('ab'[n-1])]);}
  await q("insert into public.agent_links(user_id,token,expires_at) values($1,$2,now()-interval '1 day')",[id(1),T('c')]);
  await db.exec('grant usage on schema public to anon; set role anon');
  assert.deepEqual(await pref(T('a')),{});
  assert.deepEqual(await pref(T('a'),{desde:'09:40'}),{desde:'09:40'});assert.deepEqual(await pref(T('a'),{hasta:'18:00'}),{hasta:'18:00'},'reemplaza la fila entera');
  assert.deepEqual(await pref(T('b')),{},'no ve las de otra cuenta');
  for(const t of [T('c'),'x',null])await assert.rejects(pref(t,{desde:'1'}),/conexión/);
  for(const d of [[],'x',{notas:1},{campus:['x'.repeat(5000)]}])await assert.rejects(pref(T('a'),d),/inválida/);
  await assert.rejects(q('select * from public.agent_preferences'),/permission denied/);
  await db.exec('reset role');
  assert.equal((await q("select relrowsecurity r from pg_class where relname='agent_preferences'"))[0].r,true);
  await pref(T('b'),{desde:'10:00'});assert.deepEqual(await pref(T('b'),{}),{});assert.equal((await q('select count(*)::int n from public.agent_preferences'))[0].n,1,'vacío borra la fila');
  await q('delete from auth.users where id=$1',[id(1)]);assert.equal((await q('select count(*)::int n from public.agent_preferences'))[0].n,0);
  console.log('PASS agente-preferencias-sql');
}finally{await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
