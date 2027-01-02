// Opiniones externas (Facebook «Estudiantes UC»), piso 2 y pesos por antigüedad
// y fuente. PostgreSQL real en memoria, sin datos ni servicios de producción.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows;
const soy=async i=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[i?u(i):'']);await db.exec('set role authenticated');};
const comoAdmin=()=>db.exec('reset role');
const resumen=async(clave='TST100')=>(await q("select ramo_resumen_publico('uc',$1) as j",[clave]))[0].j;
const externa=(o)=>q(`insert into ramo_calificaciones_externas(fuente,lote,tenant,ramo_clave,docente,periodo,facilidad,asistencia,recomienda_nivel,etiquetas)
 values('facebook','prueba','uc',profesor_normalizar($1),$2,$3,$4,$5,$6,$7)`,[o.ramo||'TST100',o.docente||null,o.periodo,o.facilidad??null,o.asistencia??null,o.nivel??null,o.etiquetas||[]]);
(async()=>{try{
 await db.exec(read('bin/supabase-stubs.sql'));
 // Como Supabase: lo nuevo nace con permisos para anon y authenticated.
 await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb); alter default privileges in schema public grant execute on functions to anon,authenticated; alter default privileges in schema public grant all on tables to anon,authenticated;');
 for(const f of ['profesores','ramo_calificaciones','calificaciones_etiquetas','profesor_buscar','ramo_calificaciones_externas','ramo_calificaciones_externas'])await db.exec(read(`supabase/${f}.sql`));
 const periodo=(await q('select profesor_periodo_actual() as p'))[0].p;
 const atras=k=>{let [a,s]=periodo.split('-').map(Number);for(let i=0;i<k;i++){if(s===2)s=1;else{s=2;a--;}}return a+'-'+s;};

 // Nadie lee ni escribe la tabla desde el cliente; las funciones internas no se exponen.
 for(const p of ['SELECT','INSERT','UPDATE','DELETE'])for(const rol of ['anon','authenticated'])
  assert.equal((await q('select has_table_privilege($1,$2,$3) as p',[rol,'public.ramo_calificaciones_externas',p]))[0].p,false,rol+' '+p);
 assert.equal((await q("select relrowsecurity from pg_class where relname='ramo_calificaciones_externas'"))[0].relrowsecurity,true);
 for(const f of ['calificacion_peso(text,boolean)','ramo_resumen_bloque(jsonb)','ramo_piso_publicacion()'])
  assert.equal((await q('select has_function_privilege($1,$2,$3) as p',['authenticated','public.'+f,'EXECUTE']))[0].p,false,f);
 assert.equal((await q('select ramo_piso_publicacion() as p'))[0].p,2);

 // Pesos: app de este semestre 1; externa 0,5; −20 % por semestre; piso 0,25.
 const peso=async(p,e)=>Number((await q('select calificacion_peso($1,$2) as w',[p,e]))[0].w);
 assert.equal(await peso(periodo,false),1);assert.equal(await peso(periodo,true),0.5);
 assert.ok(Math.abs(await peso(atras(1),false)-0.8)<1e-9);assert.ok(Math.abs(await peso(atras(2),true)-0.32)<1e-9);
 assert.equal(await peso(atras(20),false),0.25);assert.equal(await peso(atras(20),true),0.125);

 // Con una sola opinión no se expone nada; con dos, sí.
 await externa({periodo:atras(1),facilidad:5,nivel:3,etiquetas:['interesante']});
 await soy(1);await assert.rejects(q('select * from ramo_calificaciones_externas'),/permission denied/);
 assert.deepEqual(await resumen(),{disponible:false},'bajo dos no se expone siquiera n');
 await comoAdmin();await externa({periodo:atras(1),facilidad:3,nivel:1,etiquetas:['interesante'],docente:'María Ejemplo'});
 await soy(1);let r=await resumen();
 assert.equal(r.disponible,true);assert.equal(r.piso,2);assert.equal(r.total,2);assert.equal(r.facilidad,4);assert.equal(r.recomiendan_de_10,5);
 assert.deepEqual(r.etiquetas,[{id:'interesante',n:2}],'una etiqueta de la lista aparece desde dos opiniones');
 assert.equal(r.docentes.length,1);assert.equal(r.docentes[0].nombre,'María Ejemplo');assert.equal(r.docentes[0].opiniones,null,'el profe con una opinión no se publica');

 // Una cuenta real de este semestre pesa más que las externas antiguas.
 await comoAdmin();await q('insert into auth.users(id) values($1)',[u(1)]);
 await q('insert into user_ramos values($1,$2)',[u(1),JSON.stringify({tenant:'uc',tipoCuenta:'estudiante',ramos:[],historial:[]})]);
 await q(`insert into ramo_calificaciones(user_id,tenant,ramo_clave,seccion,periodo,facilidad,recomienda,recomienda_nivel,etiquetas) values($1,'uc','tst100',1,$2,1,false,1,'{}')`,[u(1),periodo]);
 await soy(1);r=await resumen();
 assert.equal(r.total,3,'los conteos siguen siendo personas, sin pesos');
 // (1·1 + 0,4·5 + 0,4·3) / 1,8 = 2,33
 assert.equal(r.facilidad,2.3);assert.equal(r.recomiendan_de_10,2,'0,4·10 / 1,8 = 2,2');
 assert.deepEqual(r.facilidad_distribucion.map(x=>x.n),[1,0,1,0,1]);

 // Una opinión sin facilidad ni recomendación no inventa ceros.
 await comoAdmin();await externa({ramo:'TST200',periodo,asistencia:true});await externa({ramo:'TST200',periodo,asistencia:true});
 await soy(1);r=await resumen('TST200');
 assert.equal(r.total,2);assert.equal(r.facilidad,null);assert.equal(r.recomiendan_de_10,null);assert.deepEqual(r.asistencia,{si:2,no:0});

 // El profe nombrado aparece en el resumen y en la búsqueda por profe.
 await comoAdmin();await externa({periodo,facilidad:4,nivel:3,docente:'María Ejemplo'});
 await soy(1);r=await resumen();
 const d=r.docentes.find(x=>x.nombre==='María Ejemplo');assert.equal(d.opiniones.total,2);
 assert.deepEqual((await q("select ramo_clave,docente from profesor_buscar_ramos('uc','ejemplo')")),[{ramo_clave:'tst100',docente:'María Ejemplo'}]);

 // Un profe oculto: fuera del desglose, de la búsqueda y del piso.
 await comoAdmin();await q("insert into profesor_ocultos(tenant,nombre) values('uc','María Ejemplo')");
 await soy(1);r=await resumen();
 assert.equal(r.docentes.some(x=>x.nombre==='María Ejemplo'),false);
 assert.deepEqual(await q("select * from profesor_buscar_ramos('uc','ejemplo')"),[]);
 assert.equal(r.total,4,'el agregado sigue contando, como con las cuentas, si alcanza el piso sin el oculto');

 // Restricciones de la tabla.
 await comoAdmin();
 await assert.rejects(externa({periodo,facilidad:6}),/check/);
 await assert.rejects(externa({periodo,etiquetas:['otro']}),/check/);
 await assert.rejects(externa({periodo}),/check/,'una fila sin ninguna respuesta no entra');
 await assert.rejects(externa({periodo:'2026',facilidad:3}),/check/);

 // Ficha del profe (19-12): estrellas y etiquetas externas, ponderadas.
 await db.exec('delete from profesor_ocultos');
 for(const f of ['profesor_etiquetas_publicas','ramo_calificaciones_externas_profe','ramo_calificaciones_externas_profe'])await db.exec(read(`supabase/${f}.sql`));
 const ext=(o)=>q(`insert into ramo_calificaciones_externas(fuente,lote,tenant,ramo_clave,docente,periodo,recomienda_nivel,estrellas,profe_etiquetas)
  values('facebook','prueba','uc','tst300',$1,$2,$3,$4,$5)`,[o.docente,o.periodo,o.nivel??null,o.estrellas,o.tags||[]]);
 await ext({docente:'Pedro Sintético',periodo,nivel:3,estrellas:5,tags:['motiva','paciente']});
 await ext({docente:'Pedro Sintético',periodo:atras(2),nivel:3,estrellas:4,tags:['motiva']});
 await ext({docente:'Pedro Sintético',periodo:atras(1),nivel:1,estrellas:1});
 await soy(1);r=await resumen('TST300');
 let pe=r.docentes.find(x=>x.nombre==='Pedro Sintético').estrellas;
 assert.equal(pe.total,3);
 // (0,5·5 + 0,32·4 + 0,4·1) / 1,22 = 3,4
 assert.equal(Number(pe.promedio),3.4,'promedio ponderado por antigüedad');
 assert.deepEqual(pe.etiquetas,[{id:'motiva',n:2}],'etiquetas del profe desde el piso (2 en este test)');
 await comoAdmin();
 await assert.rejects(ext({docente:'Pedro Sintético',periodo,estrellas:6}),/check/);
 await assert.rejects(ext({docente:'Pedro Sintético',periodo,estrellas:3,tags:['mucha_lectura']}),/check/,'solo etiquetas de la lista del profe');
 await assert.rejects(ext({docente:null,periodo,estrellas:3}),/check/,'estrellas sin profe no');

 // El lote de Facebook se aplica y es reaplicable.
 await db.exec(read('supabase/ramo_calificaciones_externas_facebook.sql'));
 await db.exec(read('supabase/ramo_calificaciones_externas_facebook.sql'));
 const [n]=await q("select count(*)::int as n,count(distinct ramo_clave)::int as ramos,count(*) filter(where docente ~ '/')::int as dobles from ramo_calificaciones_externas where lote='fb-estudiantes-uc-2026-12'");
 assert.ok(n.n>=300&&n.ramos>=80,'lote completo: '+JSON.stringify(n));assert.equal(n.dobles,0);
 await soy(1);assert.equal((await resumen('MAT1630')).disponible,true);
 // La segunda pasada (enero) se suma con su propio lote: no toca el de diciembre.
 await comoAdmin();
 for(let i=0;i<2;i++)await db.exec(read('supabase/ramo_calificaciones_externas_facebook_2027_01.sql'));
 const lotes=await q("select lote,count(*)::int as n from ramo_calificaciones_externas where lote like 'fb-%' group by lote order by lote");
 assert.deepEqual(lotes,[{lote:'fb-estudiantes-uc-2026-12',n:n.n},{lote:'fb-estudiantes-uc-2027-01',n:219}]);
 assert.equal((await q("select count(*)::int as n from ramo_calificaciones_externas where lote='fb-estudiantes-uc-2027-01' and docente ~ '/'"))[0].n,0);
 await soy(1);assert.equal((await resumen('UC_0001')).disponible,true,'una sigla con guion bajo también se encuentra');
 console.log('ramo-calificaciones-externas-sql: ok');
}catch(e){console.error(e);process.exitCode=1;}finally{await db.close();}})();
