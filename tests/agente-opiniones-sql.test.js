// supabase/agente_opiniones.sql: el token del agente da las mismas opiniones que ve
// su dueño, no deja sesión puesta y no abre nada más. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{PGlite}=require('@electric-sql/pglite');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),db=new PGlite();
const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0'),token=c=>c.repeat(64);
const q=async(s,p=[])=>(await db.query(s,p)).rows;
const pedir=async(t,ramos=null,profe=null)=>(await q('select public.agente_opiniones($1,$2,$3) r',[t,ramos,profe]))[0].r;
(async()=>{try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  // Las tres funciones de opiniones tienen sus propias pruebas: acá basta con que
  // exijan sesión y digan de quién y de qué universidad les preguntan.
  await db.exec(`create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);
    create table public.agent_links(user_id uuid not null references auth.users(id) on delete cascade,token text unique,expires_at timestamptz not null);
    create function public.ramo_resumen_publico(p_tenant text,p_ramo_clave text) returns jsonb language plpgsql stable security definer set search_path='' as $$
      begin if auth.uid() is null then raise exception 'sin sesión'; end if; return jsonb_build_object('u',auth.uid(),'t',p_tenant,'r',p_ramo_clave); end $$;
    create function public.ramos_dificultad_breve(p_tenant text,p_claves text[]) returns jsonb language plpgsql stable security definer set search_path='' as $$
      begin if auth.uid() is null then raise exception 'sin sesión'; end if; return to_jsonb(p_claves); end $$;
    create function public.profesor_buscar_ramos(p_tenant text,p_q text) returns table(ramo_clave text,docente text,periodo text) language plpgsql stable security definer set search_path='' as $$
      begin if auth.uid() is null then raise exception 'sin sesión'; end if; return query select 'syn1'::text,p_q,'2026-2'::text; end $$;
    revoke all on function public.ramo_resumen_publico(text,text),public.ramos_dificultad_breve(text,text[]),public.profesor_buscar_ramos(text,text) from public,anon,authenticated;
    revoke all on table public.agent_links,public.user_ramos from public,anon,authenticated;`);
  await db.exec(leer('supabase/agente_opiniones.sql'));await db.exec(leer('supabase/agente_opiniones.sql'));
  for(const n of [1,2,3])await q('insert into auth.users(id) values($1)',[id(n)]);
  await q("insert into public.user_ramos values($1,'{\"tenant\":\"uc\"}'),($2,'{\"tenant\":\"fen\"}')",[id(1),id(2)]);
  await q("insert into public.agent_links values($1,$2,now()+interval '1 day'),($3,$4,now()-interval '1 day'),($5,$6,now()+interval '1 day')",[id(1),token('a'),id(2),token('b'),id(3),token('c')]);
  await db.exec('grant usage on schema public to anon; set role anon');
  let r=await pedir(token('a'),['SYN1',' SYN2 ','',null,'SYN1'],'soto');
  assert.deepEqual(r.ramos.map(x=>x.ramo),['SYN1','SYN2']);
  assert.deepEqual(r.ramos[0].resumen,{u:id(1),t:'uc',r:'SYN1'},'responde como el dueño del token y con su universidad');
  assert.deepEqual(r.dificultad.sort(),['SYN1','SYN2']);assert.equal(r.profe[0].docente,'soto');
  assert.equal((await q("select coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),'nada') s"))[0].s,'nada','no deja sesión puesta');
  assert.equal(await pedir(token('b'),['SYN1']),null,'un token vencido no responde');
  assert.equal(await pedir('x',['SYN1']),null,'uno inventado tampoco');
  assert.deepEqual((await pedir(token('c'),['SYN1'])).ramos,[],'sin universidad no hay opiniones');
  assert.deepEqual((await pedir(token('a'),null,'so')).profe,[],'menos de tres letras no busca');
  assert.equal((await pedir(token('a'),Array.from({length:40},(_,i)=>'S'+i))).ramos.length,12,'tope de ramos');
  await assert.rejects(q("select public.ramo_resumen_publico('uc','SYN1')"),/permission denied/,'las funciones de la app siguen cerradas para anon');
  await assert.rejects(q('select * from public.agent_links'),/permission denied/);
  await db.exec('reset role');
  console.log('PASS agente_opiniones: dueño, vencimiento, topes, permisos y reaplicación');
}finally{await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
