// El export no mezcla la facultad con la universidad ni las pautas con reclamos.
// Tablas y cuentas inventadas; nunca copia el archivo adjunto de producción.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');

(async()=>{
  const db=new PGlite();
  try{
    await db.exec(`create table profiles(id text primary key,nombre text,universidad text,carrera text);
      create table catalog_reports(id text primary key,created_at timestamptz,updated_at timestamptz,
        user_id text,tenant text,carrera text,ramo text,ramo_sigla text,ramo_norm text,nota text,estructura jsonb);
      create table reportes_programa(id text primary key,created_at timestamptz,tenant text,carrera text,
        ramo text,evaluacion text,descripcion text);
      insert into profiles values ('a','Cuenta A','uc','Ingeniería'),
        ('b','Cuenta B','fen','Ingeniería Comercial'),('c','Cuenta C','uandes','Medicina'),
        ('d','Cuenta D','udp','Derecho'),('e','Cuenta E','udp','  ');
      insert into catalog_reports values
        ('1','2026-10-20 12:00Z','2026-11-01 12:00Z','a','uc','Derecho','Ramo A','ABC100','ramo a',null,'[]'),
        ('2','2026-10-21 12:00Z','2026-10-21 12:00Z','b','fen','Carrera B','Ramo B',null,'ramo b',null,'[]'),
        ('3','2026-10-22 12:00Z','2026-10-22 12:00Z','c','uc','Carrera C','Ramo C',null,'ramo c',null,'[]'),
        ('4','2026-10-23 12:00Z','2026-10-23 12:00Z','sin-perfil','uai',null,'Ramo D',null,'ramo d',null,'[]'),
        ('5','2026-10-24 12:00Z','2026-10-24 12:00Z','sin-perfil','uandes',null,'Ramo E',null,'ramo e',null,'[]'),
        ('6','2026-10-25 12:00Z','2026-10-25 12:00Z','a','desconocido',null,'Ramo F',null,'ramo f',null,'[]'),
        ('7','2026-10-26 12:00Z','2026-10-26 12:00Z','d','udp',null,'Ramo G',null,'ramo g',null,'[]'),
        ('8','2026-10-27 12:00Z','2026-10-27 12:00Z','e','udp',null,'Ramo H',null,'ramo h',null,'[]');
      insert into reportes_programa values
        ('rep1','2026-10-15 01:30Z','uc','Derecho','Ramo A','Prueba 1','Diferencia sintética'),
        ('rep2','2026-10-16 12:00Z','fen','Carrera B','Ramo B',null,'Otra diferencia sintética');`);
    const sql=fs.readFileSync(path.join(__dirname,'../docs/consultas-reportes.sql'),'utf8');
    const ejecutar=()=>db.exec(sql);
    const [catalogo,programas]=await ejecutar();
    assert.equal(catalogo.rows.length,8,'LEFT JOIN conserva reportes sin perfil');
    const porId=Object.fromEntries(catalogo.rows.map(r=>[r.id,r]));
    assert.equal(porId['1'].universidad,'U. Católica');
    assert.equal(porId['1'].carrera,'Derecho');
    assert.equal(porId['2'].universidad,'U. de Chile');
    assert.equal(porId['3'].universidad,'U. Católica','manda el tenant del reporte, aunque cambie el perfil');
    assert.equal(porId['4'].universidad,'U. Adolfo Ibáñez');
    assert.equal(porId['5'].universidad,'U. de los Andes');
    assert.equal(porId['6'].universidad,null,'no inventa universidad para un tenant desconocido');
    assert.deepEqual(Object.keys(porId['1']),['id','created_at','updated_at','user_id','nombre',
      'universidad','tenant','carrera','ramo','ramo_sigla','ramo_norm','nota','estructura',
      'carrera_mostrada','carrera_fuente'],'conserva las columnas del export y agrega dos al final');
    assert.deepEqual(catalogo.rows.map(r=>r.id),['1','8','7','6','5','4','3','2'],
      'ordena por la última actualización: la edición del reporte 1 sube');
    assert.equal(new Date(porId['1'].created_at).toISOString(),'2026-10-20T12:00:00.000Z','conserva la fecha original');
    // Carrera: la histórica manda; si falta, la del perfil solo si es de la misma universidad.
    assert.equal(porId['1'].carrera_mostrada,'Derecho');
    assert.equal(porId['1'].carrera_fuente,'Carrera del reporte');
    assert.equal(porId['7'].carrera,null,'no reescribe la carrera histórica');
    assert.equal(porId['7'].carrera_mostrada,'Derecho');
    assert.equal(porId['7'].carrera_fuente,'Carrera actual del perfil');
    assert.equal(porId['7'].universidad,'U. Diego Portales','nombra universidades fuera de las cuatro primeras');
    assert.equal(porId['8'].carrera_mostrada,null,'una carrera en blanco no se muestra');
    assert.equal(porId['8'].carrera_fuente,null);
    assert.equal(porId['6'].carrera_mostrada,null,'perfil de otra universidad: carrera sin informar');
    assert.equal(porId['4'].carrera_mostrada,null,'sin perfil: carrera sin informar');
    assert.deepEqual(programas.rows.map(r=>r.id),['rep2','rep1'],'consulta los mensajes, incluidos los antiguos');
    assert.equal(programas.rows[0].universidad,'U. de Chile');
    assert.equal(programas.rows[1].universidad,'U. Católica');
    // Verifica el reloj local dentro de Postgres: PGlite convierte timestamp
    // sin zona a Date usando la zona del proceso que corre el test.
    const consultaProgramas=sql.slice(sql.lastIndexOf('\nwith\n')).trim().replace(/;$/,'');
    const local=await db.query(`select to_char(fecha_envio_chile,'YYYY-MM-DD HH24:MI:SS') as fecha
      from (${consultaProgramas}) r where id='rep1'`);
    assert.equal(local.rows[0].fecha,'2026-10-14 22:30:00');
    assert.equal(new Date(programas.rows[1].created_at).toISOString(),'2026-10-15T01:30:00.000Z');
    assert.deepEqual(await ejecutar(),[catalogo,programas],'repetir la consulta no recrea ni actualiza reportes');
    {// Las dos listas de universidades son las de TENANTS, con el mismo nombre visible.
      const vm=require('node:vm'),ctx={};vm.createContext(ctx);
      vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/data/universidades.js'),'utf8')+';this.T=TENANTS',ctx);
      const esperado=Object.entries(ctx.T).map(([k,v])=>`('${k}', '${v.name.replace(/'/g,"''")}')`);
      const listas=[...sql.matchAll(/values\n([\s\S]*?)\n  \)/g)].map(m=>m[1].split(',\n').map(l=>l.trim()));
      assert.equal(listas.length,2,'una lista por consulta');
      for(const l of listas)assert.deepEqual(l,esperado,'la lista de universidades sigue a TENANTS');}
    console.log('PASS: consultas de reportes, universidad y fechas de envío');
  }finally{await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
