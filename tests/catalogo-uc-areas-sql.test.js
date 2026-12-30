// Áreas de Formación General de la UC (supabase/catalogo_uc_areas.sql) sobre
// PostgreSQL real en memoria. Cursos, siglas y docentes sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),db=new PGlite(),q=async(s,p=[])=>(await db.query(s,p)).rows;
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
const rol=r=>db.exec('reset role;'+(r?`set role ${r}`:''));
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec('create table user_ramos(user_id uuid primary key references auth.users(id),data jsonb);create table catalogo_uc(sigla text primary key,nombre text not null,creditos integer,busqueda text not null);alter table catalogo_uc enable row level security;');
  for(const f of ['profesores','catalogo_uc_secciones'])await db.exec(read('supabase/'+f+'.sql'));
  const sql=read('supabase/catalogo_uc_areas.sql');await db.exec(sql);await db.exec(sql);paso('se puede aplicar dos veces');
  await q("insert into public.profesor_ocultos(tenant,nombre) values('uc','Docente Reservado')");
  const sec=(nrc,sigla,seccion,vigente=true,periodo='2027-1')=>q(`insert into public.catalogo_uc_secciones values($1,$2,$3,$4,$5,$6,'San Joaquín','Presencial',10,40,5,'[{"dias":["L"],"modulo":2,"tipo":"CLAS","sala":"X"}]',true,false,false,now(),$7)`,
    [periodo,nrc,sigla,seccion,'Curso '+sigla,['Reservado Docente'],vigente]);
  await sec(1,'TST100',1);await sec(2,'TST100',2);await sec(3,'TST200',1);await sec(4,'TST300',1,false);await sec(5,'TST100',1,true,'2026-2');
  const cargar=(p,f)=>q('select public.catalogo_uc_areas_cargar($1,$2::jsonb) as n',[p,JSON.stringify(f)]);
  await rol('service_role');
  const filas=[{sigla:'TST100',area:'Artes'},{sigla:'TST100',area:' Artes '},{sigla:'TST100',area:'Ciencias'},{sigla:'TST200',area:'Ciencias'},{sigla:'TST300',area:'Solo cerrados'},{sigla:'TST200',area:null}];
  assert.equal((await cargar('2027-1',filas))[0].n,4);assert.equal((await cargar('2027-1',filas))[0].n,4);paso('carga sin repetir, y volver a cargar no duplica');
  await assert.rejects(cargar('2027-1',[]),/incompletas/);await assert.rejects(cargar('2027-1',[{sigla:'TST100',area:'Artes'}]),/incompletas/);
  await assert.rejects(cargar('2027-1',filas.map(f=>({...f,sigla:'mala sigla'}))));
  assert.equal((await q("select count(*)::int n from public.catalogo_uc_areas"))[0].n,4);paso('una lista vacía, a medias o mala no borra lo que había');
  for(const r of ['anon','authenticated']){
    await rol(r);
    assert.deepEqual((await q("select * from public.catalogo_uc_areas_publicas('2027-1')")).map(x=>x.area),['Artes','Ciencias']);
    const s=await q("select * from public.catalogo_uc_secciones_area('2027-1','Ciencias')");
    assert.deepEqual(s.map(x=>x.nrc),[1,2,3]);assert.ok(s.every(x=>x.profesores.join()==='Sin informar'));
    assert.deepEqual(await q("select * from public.catalogo_uc_areas_publicas('2026-2')"),[]);assert.deepEqual(await q("select * from public.catalogo_uc_secciones_area('2027-1','Otra')"),[]);
    await assert.rejects(q('select * from public.catalogo_uc_areas'),/permission denied/);
    await assert.rejects(cargar('2027-1',filas),/permission denied/);
  }
  paso('la app ve áreas con cursos vigentes y secciones con el docente tapado; ni lee la tabla ni carga');
  console.log(`\ncatalogo-uc-areas-sql: ${ok} OK`);
}catch(e){console.error(e);process.exit(1);}})();
