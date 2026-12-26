// Base común de secciones pegadas (supabase/secciones_pegadas.sql) sobre
// PostgreSQL real en memoria. Cuentas, siglas y personas inventadas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const sesion=async uid=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false)",[uid||'']);await db.exec('set role authenticated');};
const P=new Date().getFullYear()+1+'-1';
const h=(dias,modulo,tipo,sala='')=>({dias,modulo,tipo,sala});
const sec=(nrc,seccion,libres,horario,extra={})=>({nrc,sigla:'TST5001',seccion,profesores:['Alfa Ana'],campus:'San Joaquín',vacantes_total:60,vacantes_disponibles:libres,horario,...extra});
const pegar=async(uid,filas,p=P)=>{await sesion(uid);return Object.values((await q('select public.uc_secciones_pegar($1,$2::jsonb)',[p,JSON.stringify(filas)]))[0])[0];};
const leer=async(uid=u(1),s='TST5001')=>{await sesion(uid);return q('select * from public.uc_secciones_de_estudiantes($1,$2)',[P,s]);};
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec('create table user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);create table catalogo_uc(sigla text primary key,nombre text not null,creditos integer,busqueda text not null);alter table catalogo_uc enable row level security;');
  for(const f of ['profesores','catalogo_uc_secciones'])await db.exec(read('supabase/'+f+'.sql'));
  await db.exec(read('supabase/secciones_pegadas.sql'));await db.exec(read('supabase/secciones_pegadas.sql'));paso('se puede aplicar dos veces');
  for(let i=1;i<=4;i++)await q('insert into auth.users(id) values($1)',[u(i)]);
  await q("insert into public.catalogo_uc(sigla,nombre,creditos,busqueda) values('TST5001','Ramo Sintético',10,'ramo sintetico'),('TST5002','Otro',10,'otro')");

  await sesion(u(1));await assert.rejects(q('select * from public.uc_secciones_pegadas'),/permission denied/);
  await db.exec('reset role');await db.exec('set role anon');
  await assert.rejects(q('select public.uc_secciones_pegar($1,$2::jsonb)',[P,'[]']),/permission denied/);
  await assert.rejects(q('select * from public.uc_secciones_de_estudiantes($1,$2)',[P,'TST5001']),/permission denied/);
  await sesion(null);await assert.rejects(q('select public.uc_secciones_pegar($1,$2::jsonb)',[P,'[]']),/iniciado sesión/);
  paso('tabla cerrada; sin sesión no se escribe ni se lee');

  assert.equal(await pegar(u(1),[sec(90001,1,12,[h(['W','L'],2,'CLAS','A1'),h(['J'],6,'AYU')]),sec(90002,2,5,[h(['M'],1,'CLAS','B2')])]),2);
  let r=await leer(u(2));
  assert.equal(r.length,2);assert.equal(r[0].personas,1);assert.equal(r[0].nombre,'Ramo Sintético');assert.equal(r[0].vacantes_disponibles,12);
  assert.deepEqual(r[0].horario.find(x=>x.tipo==='CLAS'),{dias:['L','W'],modulo:2,tipo:'CLAS',sala:''});
  assert.deepEqual(r[0].profesores,[]);
  paso('con una persona ya sirve a otra, sin sala ni un profe que nadie más confirma');

  await pegar(u(2),[sec(90001,1,9,[h(['J'],6,'AYU'),h(['L','W'],2,'CLAS','a1')])]);
  r=await leer(u(3));
  assert.equal(r[0].personas,2);assert.equal(r[0].vacantes_disponibles,9);assert.deepEqual(r[0].profesores,['Alfa Ana']);assert.equal(r[0].horario.find(x=>x.tipo==='CLAS').sala,'A1');
  paso('dos copias iguales en otro orden cuentan como dos; mandan los cupos más nuevos');

  await pegar(u(3),[sec(90001,1,60,[h(['V'],8,'CLAS')],{profesores:['Texto Falso']})]);
  r=await leer(u(4));
  assert.equal(r[0].horario.length,2);assert.equal(r[0].personas,2);assert.ok(!r[0].profesores.includes('Texto Falso'));
  paso('una copia distinta no le gana a las que coinciden');

  assert.equal(await pegar(u(4),[sec(90003,3,1,[h(['L'],99,'CLAS')]),sec(90004,3,1,[h(['X'],1,'CLAS')]),sec(90005,0,1,[h(['L'],1,'CLAS')]),{...sec(90006,4,1,[h(['L'],1,'CLAS')]),sigla:'NOE9999'},
    'hola',null,sec(90007,5,1,'x'),sec(90008,6,70,[h(['L'],1,'CLAS','<b>x</b>')],{campus:'Marte',profesores:['<script>','Beta Luis']})]),1);
  r=(await leer()).find(x=>x.nrc===90008);
  assert.equal(r.campus,null);assert.equal(r.vacantes_disponibles,60);assert.equal(r.horario[0].sala,'');
  paso('lo inválido se salta fila por fila y el resto entra');
  await assert.rejects(pegar(u(1),[],'2020-1'),/período/);
  await assert.rejects(pegar(u(1),Array(601).fill({})),/filas/);
  paso('topes de período y cantidad');

  await db.exec('reset role');
  await q("insert into public.profesor_ocultos(tenant,nombre) values('uc','Ana Alfa')").catch(async e=>{throw new Error('profesor_ocultos: '+e.message);});
  assert.deepEqual((await leer())[0].profesores,['Sin informar']);
  paso('un profe que pidió no aparecer no aparece');

  await db.exec('reset role');
  await q(`insert into public.catalogo_uc_secciones(periodo,nrc,sigla,seccion,nombre,campus,formato,creditos,vacantes_total,vacantes_disponibles,horario,retirable,ingles,aprobacion_especial) values($1,90001,'TST5001',1,'Ramo','San Joaquín','Presencial',10,60,1,'[]',true,false,false)`,[P]);
  assert.equal((await leer()).length,0);
  paso('con la oferta oficial del ramo, lo pegado deja de salir');
  await db.exec('reset role');
  await q('delete from public.catalogo_uc_secciones');await q('delete from auth.users where id=$1',[u(2)]);
  assert.equal((await leer())[0].personas,1);
  paso('al borrar la cuenta se va lo que pegó');
  console.log(`\n${ok} OK`);
}catch(e){console.error('  FAIL',e.message);process.exitCode=1;}finally{await db.close();}})();
