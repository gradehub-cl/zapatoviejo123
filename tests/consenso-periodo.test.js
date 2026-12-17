const assert=require('assert/strict'),fs=require('fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{
 const db=new PGlite();await db.exec(fs.readFileSync('bin/supabase-stubs.sql','utf8'));
 await db.exec(`create table catalogo_uc(sigla text primary key,nombre text,creditos int,busqueda text);
 create table user_ramos(user_id uuid primary key references auth.users(id),data jsonb);
 create table catalog_reports(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id),tenant text,carrera text,ramo text,ramo_norm text,estructura jsonb,huella text,nota text,created_at timestamptz default now());`);
 await db.exec(fs.readFileSync('supabase/catalog_consensus.sql','utf8'));
 await db.exec(fs.readFileSync('supabase/programas_proteccion.sql','utf8'));const sql=fs.readFileSync('supabase/consenso_periodo.sql','utf8');await db.exec(sql);await db.exec(sql);
 const esperadas=require('../bin/actualizar-registro-pautas').pautasCatalogo();
 const registradas=(await db.query('select tenant,clave,nombre,nombre_norm,periodo,definicion from pautas_catalogo_registro')).rows;
 const ordenar=filas=>filas.sort((a,b)=>JSON.stringify([a.tenant,a.clave,a.periodo]).localeCompare(JSON.stringify([b.tenant,b.clave,b.periodo])));
 // Lucas, 2026-11-03: reglas de asistencia que no cambian la nota no se muestran.
 // La semilla histórica conserva estos cuatro avisos. Su retiro del cliente no
 // requiere SQL: solo exceptuamos esos textos; todo lo demás (también otras
 // reglas informativas, fuentes, fechas y reglas de cálculo) se compara igual.
 const retirados=new Set([
  'Una evaluación atrasada con justificación formal se rinde el último día de clases',
  'Si faltas con justificación a un control, lo recuperas con un control recuperativo en el último taller del semestre',
  'Si faltas con justificación a las dos interrogaciones, el equipo docente evalúa tu caso',
  'Las inasistencias a talleres no se justifican',
 ]);
 const sinAvisosRetirados=filas=>filas.map(f=>{
  if(f.tenant!=='uc'||!['Dinámica','El misterioso caso del curso de ficción policial (Edición especial Santiago Negro)'].includes(f.nombre))return f;
  const definicion={...f.definicion};
  for(const campo of ['reglasDelCurso','noCalcula'])if(Array.isArray(definicion[campo])){
   definicion[campo]=definicion[campo].filter(t=>!retirados.has(t));
   if(!definicion[campo].length)delete definicion[campo];
  }
  return {...f,definicion};
 });
 assert.deepEqual(ordenar(sinAvisosRetirados(registradas)),ordenar(sinAvisosRetirados(esperadas)),'el servidor protege todas las pautas oficiales; solo difieren los cuatro avisos retirados');
 assert.equal(registradas.filter(p=>p.tenant==='udd').length,23,'incluye las nuevas pautas UDD');
 const a=[{nombre:'Pruebas',peso:60},{nombre:'Examen',peso:40}],b=[{nombre:'Pruebas',peso:70},{nombre:'Examen',peso:30}];
 const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0');
 for(let i=1;i<=20;i++){await db.query('insert into auth.users(id) values($1)',[id(i)]);await db.query('insert into user_ramos values($1,$2)',[id(i),JSON.stringify({tenant:'uc',onboardingDone:true})]);}
 const report=async(i,est=a,{clave='MAT9999',periodo='2026-2',seccion=null,origen='explicito'}={})=>{
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id(i)]);
  return db.query(`select submit_catalog_report_periodo('uc','IC','Sintético',$1,$1,$2,'h',null,$3,$4,$5)`,[clave,JSON.stringify(est),seccion,periodo,origen]);
 };
 const cons=async(periodo='2026-2',seccion=null)=>(await db.query("select * from catalog_consensus_periodo('uc',$1,$2)",[periodo,seccion])).rows;
 for(let i=1;i<=3;i++)await report(i);for(let i=4;i<=6;i++)await report(i,b);
 assert.equal((await cons()).length,0,'3 contra 3 en disputa');
 await report(4,a);assert.equal((await cons()).length,1,'4 de 6 cumple 60%');
 await report(6,a,{periodo:'2025-2'});assert.equal((await cons('2025-2')).length,0,'otro período no suma');
 await db.exec('delete from catalog_reports');
 for(let i=1;i<=4;i++)await report(i);await report(5,b);
 assert.equal((await cons())[0].respaldos,4,'4 contra 1 es consenso');
 await db.exec('delete from catalog_reports');
 for(let i=1;i<=3;i++)await report(i,a,{seccion:1});for(let i=4;i<=6;i++)await report(i,b,{seccion:2});
 assert.equal((await cons()).length,0,'sin sección no recibe variante arbitraria');
 assert.equal((await cons('2026-2',1))[0].respaldos,3);assert.equal((await cons('2026-2',2))[0].respaldos,3);
 await report(7,a,{seccion:null});assert.equal((await cons('2026-2',1))[0].respaldos,4,'sin sección cuenta en su ámbito');
 await db.exec('delete from catalog_reports');
 await db.query(`insert into pautas_catalogo_registro values('uc','MAT9999','2026-2','Sintético','MAT9999','[]')`);
 for(let i=1;i<=3;i++)await report(i,a,{origen:'automatico'});
 assert.equal((await cons()).length,0,'automático no contradice oficial');
 for(let i=1;i<=3;i++)await report(i,a);assert.equal((await cons())[0].respaldos,3,'explícito sí participa');
 await report(1,b,{origen:'automatico'});assert.equal((await cons())[0].respaldos,3,'auto no reemplaza explícito');
 // El catálogo aprende (2026-12-07): en un ramo con programa cuentan las
 // correcciones del editor y las confirmaciones de quien lo mantuvo.
 await db.exec('delete from catalog_reports');
 for(let i=1;i<=3;i++)await report(i,b,{origen:'correccion'});
 assert.equal((await cons())[0].respaldos,3,'tres correcciones iguales forman consenso');
 for(let i=4;i<=5;i++)await report(i,a,{origen:'confirmacion'});
 assert.equal((await cons())[0].respaldos,3,'3 de 5 sigue siendo 60%');
 await report(6,a,{origen:'confirmacion'});
 assert.equal((await cons()).length,0,'tres confirmaciones del programa dejan la corrección en disputa');
 for(let i=7;i<=8;i++)await report(i,a,{origen:'confirmacion'});
 assert.deepEqual((await cons()).map(c=>c.respaldos),[5],'si la mayoría lo mantiene (5 de 8), gana el programa');
 await report(9,a);await report(9,b,{origen:'confirmacion'});
 assert.equal((await db.query("select origen from catalog_reports where user_id=$1",[id(9)])).rows[0].origen,'explicito','una confirmación no pisa un reporte explícito');
 await assert.rejects(report(13,a,{origen:'inventado'}),/origen inválido/);
 // Sin programa: quien arma y dos que confirman al final llegan a consenso.
 await report(10,b,{clave:'MAT9997',origen:'automatico'});
 for(let i=11;i<=12;i++)await report(i,b,{clave:'MAT9997',origen:'confirmacion'});
 assert.equal((await cons()).find(c=>c.ramo_key==='MAT9997').respaldos,3,'1 que arma + 2 que confirman');
 await assert.rejects(report(8,[{peso:50},{nombre:'Prueba',peso:50}]),/inválida/);
 await assert.rejects(report(8,[{nombre:'Final',peso:100}]),/entre 2 y 30/);
 await assert.rejects(report(8,[{nombre:'',peso:50},{nombre:'Prueba',peso:50}]),/inválida/);
 await assert.rejects(report(8,[{nombre:'A',peso:0},{nombre:'B',peso:100}]),/inválida/);
 await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id(9)]);
 await db.query(`select submit_catalog_report('uc','IC','Antiguo','antiguo','MAT9998',$1,'h',null)`,[JSON.stringify(a)]);
 assert.equal((await db.query("select origen from catalog_reports where ramo_sigla='MAT9998'")).rows[0].origen,'automatico');
 await db.exec('set role authenticated');await assert.rejects(db.exec('insert into pautas_catalogo_registro values(\'uc\',\'trampa\',\'\',\'x\',\'x\',\'[]\')'),/permission denied/);
 await db.close();console.log('PASS consenso: mayoría, período, secciones, oficial, validación, legado y RLS');
})().catch(e=>{console.error(e);process.exit(1)});
