// Amigos en el mismo ramo del próximo semestre (supabase/amigos_proximo.sql)
// sobre PostgreSQL real en memoria. Solo cuentas, nombres y siglas sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false),set_config('test.aal','aal1',false)",[uid||'']);await db.exec('set role authenticated');};
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
// [id, nombre, universidad, username]
const YO=u(1),AMI=u(2),OCULTA=u(3),PEND=u(4),OTRAU=u(5),BLOQ=u(6),SINPLAN=u(7);
const gente=[[YO,'Sofía','uc','sofi.s'],[AMI,'Cata','uc','cata.c'],[OCULTA,'Rita','uc','rita.r'],[PEND,'Pedro','uc','pedro.p'],
  [OTRAU,'Lola','uai','lola.l'],[BLOQ,'Beto','uc','beto.b'],[SINPLAN,'Nico','uc','nico.n']];
const plan=(periodo,ramos)=>({id:'p'+Math.random().toString(36).slice(2,8),nombre:'Plan A',periodo,ramos,bloques:[]});
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);`);
  for(const f of ['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','amigos'])await db.exec(read('supabase/'+f+'.sql'));
  await db.exec(read('supabase/amigos_proximo.sql'));
  await db.exec(read('supabase/amigos_proximo.sql'));paso('se puede aplicar dos veces');

  for(const [id,n,uni,user] of gente){
    await db.exec('reset role');await q('insert into auth.users(id) values($1)',[id]);
    await q("insert into public.profiles values($1,$2,'Sintética',$3,'Carrera de Ejemplo')",[id,n,uni]);
    await sesion(id);await uno('select public.fijar_username($1)',[user]);
  }
  const datos={
    [AMI]:{horariosGuardados:[plan('2027-1',[{sigla:'TST1001',seccion:2,nrc:9001,profesores:['Docente Ficticio']},{sigla:'TST1002',seccion:1,nrc:9002}]),
      plan('2027-1',[{sigla:'TST1001',seccion:3,nrc:9003}]),plan('2026-2',[{sigla:'VIE1000',seccion:1,nrc:9004}])],
      ramos:[{nombre:'Ramo secreto',evaluaciones:[{nota:6.5}]}]},
    [OCULTA]:{horariosGuardados:[plan('2027-1',[{sigla:'TST1001',seccion:2,nrc:9001}])]},
    [PEND]:{horariosGuardados:[plan('2027-1',[{sigla:'TST1001',seccion:2,nrc:9001}])]},
    [OTRAU]:{horariosGuardados:[plan('2027-1',[{sigla:'TST1001',seccion:2,nrc:9001}])]},
    [BLOQ]:{horariosGuardados:[plan('2027-1',[{sigla:'TST1001',seccion:2,nrc:9001}])]},
    [SINPLAN]:{ramos:[]},
  };
  await db.exec('reset role');
  for(const [id,d] of Object.entries(datos))await q('insert into public.user_ramos values($1,$2)',[id,JSON.stringify(d)]);
  // Amistades: Cata, Rita y Nico aceptadas; Pedro pendiente; Lola es de otra U; Beto aceptado y luego bloqueado.
  for(const [id,user] of [[AMI,'cata.c'],[OCULTA,'rita.r'],[SINPLAN,'nico.n'],[BLOQ,'beto.b']]){
    await sesion(YO);await uno('select public.solicitar_amistad($1)',[user]);
    await sesion(id);await uno('select public.solicitar_amistad($1)',['sofi.s']);
  }
  await sesion(YO);await uno('select public.solicitar_amistad($1)',['pedro.p']);
  await sesion(OCULTA);await uno('select public.amigos_compartir_horario(false)');
  await sesion(BLOQ);await uno('select public.bloquear_usuario($1)',['sofi.s']);

  await sesion(YO);
  const filas=await q('select * from public.amigos_proximo($1)',['2027-1']);
  assert.deepEqual(filas.map(f=>f.username),['cata.c'],'solo la amiga aceptada de la misma U que comparte y tiene plan del período');
  const ramos=filas[0].ramos.map(r=>r.sigla+':'+r.seccion).sort();
  assert.deepEqual(ramos,['TST1001:2','TST1001:3','TST1002:1'],'siglas y secciones de todos sus planes del período, sin repetir');
  assert.equal(filas[0].nombre,'Cata');
  paso('solo amigos aceptados, misma U, que comparten horario, sin bloqueos; nada de otro período');
  const llaves=new Set(filas[0].ramos.flatMap(Object.keys));
  assert.deepEqual([...llaves].sort(),['seccion','sigla'],'de cada plan solo sigla y sección');
  assert.ok(!JSON.stringify(filas).includes('9001')&&!JSON.stringify(filas).includes('secreto')&&!JSON.stringify(filas).includes('Docente'),'ni NRC, ni profes, ni ramos de este semestre');
  assert.ok(!('user_id' in filas[0]),'sin user_id');
  paso('de cada plan solo sigla y sección; sin NRC, profes, notas ni user_id');
  assert.deepEqual(await q('select * from public.amigos_proximo($1)',['2026-2']).then(r=>r.map(f=>f.username)),['cata.c']);
  assert.deepEqual(await q('select * from public.amigos_proximo($1)',['cualquier cosa']),[]);
  assert.deepEqual(await q('select * from public.amigos_proximo(null)'),[]);
  paso('otro período o período mal escrito');

  await sesion(null);await assert.rejects(q('select * from public.amigos_proximo($1)',['2027-1']),/iniciado sesión/);
  await db.exec('reset role');await db.exec('set role anon');await assert.rejects(q('select * from public.amigos_proximo($1)',['2027-1']),/permission denied/);
  paso('sin sesión no responde y anon no tiene permiso');
  await db.exec('reset role');
  assert.equal(await uno("select prosecdef from pg_proc where proname='amigos_proximo'"),true);
  assert.ok((await uno("select array_to_string(proconfig,',') from pg_proc where proname='amigos_proximo'")).includes('search_path='));
  paso('security definer con search_path fijo');
  console.log(`\namigos-proximo-sql: ${ok} OK`);
}catch(e){console.error(e);process.exit(1);}})();
