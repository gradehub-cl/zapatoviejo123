// Cupos reservados e historial de la toma (supabase/catalogo_uc_secciones.sql)
// sobre PostgreSQL real en memoria, con el archivo que arma el conversor.
// Siglas, escuelas y personas INVENTADAS.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process'),{PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows,dir=fs.mkdtempSync(path.join(os.tmpdir(),'cupos-'));
const sec=(nrc,total,libres,reservas)=>({periodo:'2027-1',nrc,sigla:'TST7001',seccion:nrc-100,nombre:'Ramo Sintético',profesores:['Alfa Ana'],campus:'San Joaquín',creditos:10,vacantes_total:total,vacantes_disponibles:libres,horario:[{raw:['L:1','CLAS','A1']}],vacantes_reservadas:reservas});
const R=(detalle,total,disponibles)=>({detalle,total,ocupadas:total-disponibles,disponibles});
async function cargar(fecha,secciones){
  for(const f of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,f));
  const j=path.join(dir,'a.json');fs.writeFileSync(j,JSON.stringify({fecha,periodos:[{periodo:'2027-1',secciones}]}));
  const r=spawnSync(process.execPath,['bin/secciones-uc-a-sql.js',raiz,path.join(dir,'o.sql'),j],{cwd:raiz,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
  for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(dir,f),'utf8'));
}
const publicas=async()=>{await db.exec('set role anon');const r=await q("select * from catalogo_uc_secciones_publicas('2027-1','TST7001')");await db.exec('reset role');return r;};
const fotos=()=>q('select nrc,leida_en,vacantes_disponibles d,vacantes_reservadas r from catalogo_uc_cupos_historial order by leida_en,nrc');
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec('create table user_ramos(user_id uuid primary key references auth.users(id),data jsonb);create table catalogo_uc(sigla text primary key,nombre text not null,creditos integer,busqueda text not null);alter table catalogo_uc enable row level security;');
  await db.exec(read('supabase/profesores.sql'));
  const nuevo=read('supabase/catalogo_uc_secciones.sql');
  // Producción ya tiene la tabla sin las columnas nuevas, con datos y con la RPC de áreas encima.
  await db.exec(nuevo);await db.exec(read('supabase/catalogo_uc_areas.sql'));
  await db.exec('drop table catalogo_uc_cupos_historial cascade;drop trigger catalogo_uc_cupos_foto on catalogo_uc_secciones;alter table catalogo_uc_secciones drop column vacantes_reservadas cascade,drop column reservas_vistas cascade;');
  await cargar('2026-12-30T04:35:00Z',[sec(101,105,105),sec(102,50,50)]);
  await db.exec(nuevo);await db.exec(nuevo);
  let f=await fotos();assert.equal(f.length,2,'lo ya cargado es la primera foto, una sola vez');assert.equal(f[0].leida_en.toISOString(),'2026-12-30T04:35:00.000Z');
  let p=await publicas();assert.equal(p.length,2);assert.equal(p[0].vacantes_reservadas,null,'sin consultar queda null');
  await q("select catalogo_uc_areas_cargar('2027-1',$1::jsonb)",[JSON.stringify([{sigla:'TST7001',area:'Área Inventada'}])]);
  await db.exec('set role anon');assert.equal((await q("select * from catalogo_uc_secciones_area('2027-1','Área Inventada')")).length,2,'la RPC de áreas sigue sirviendo');await db.exec('reset role');

  await cargar('2027-01-04T12:00:00Z',[sec(101,105,90,[R('Escuela Inventada',42,40)]),sec(102,50,0,[])]);
  p=await publicas();assert.deepEqual(p[0].vacantes_reservadas,[R('Escuela Inventada',42,40)]);assert.equal(p[0].reservas_vistas.getTime(),p[0].vista_por_ultima_vez.getTime());assert.deepEqual(p[1].vacantes_reservadas,[]);
  f=await fotos();assert.equal(f.length,4);assert.equal(f[2].r[0].disponibles,40,'la foto trae las reservas de esa lectura');

  // Una lectura sin reservas las conserva con su hora vieja, y no las mete en la foto.
  await cargar('2027-01-04T18:00:00Z',[sec(101,105,30),sec(102,50,3)]);
  p=await publicas();assert.equal(p[0].vacantes_disponibles,30);assert.equal(p[0].vacantes_reservadas[0].disponibles,40);assert.ok(p[0].reservas_vistas<p[0].vista_por_ultima_vez);
  f=await fotos();assert.equal(f.length,6);assert.equal(f[4].r,null);
  // Recargar lo mismo no repite fotos, y una lectura más vieja no pisa nada.
  await cargar('2027-01-04T18:00:00Z',[sec(101,105,30),sec(102,50,3)]);await cargar('2027-01-02T12:00:00Z',[sec(101,105,99)]);
  assert.equal((await fotos()).length,6);assert.equal((await publicas())[0].vacantes_disponibles,30);

  for(const rol of ['anon','authenticated']){await db.exec('set role '+rol);await assert.rejects(q('select * from catalogo_uc_cupos_historial'),/permission denied/);await assert.rejects(q('insert into catalogo_uc_cupos_historial(periodo) values(1)'),/permission denied/);await db.exec('reset role');}
  console.log('ok cupos reservados e historial');
}finally{await db.close();fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
