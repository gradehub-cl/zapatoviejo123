// supabase/ramo_pronostico.sql con PostgreSQL real en memoria y datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows,admin=()=>db.exec('reset role');
const hoy=async f=>{await admin();await db.query("select set_config('prueba.ahora',$1,false)",[f]);};
const cat=(nombre,peso,...v)=>({id:nombre,nombre,peso,notas:v.map((valor,i)=>({id:nombre+i,valor,peso:1}))});
const ramo=(sigla,cats,extra={})=>({id:'r'+sigla,nombre:'Ramo '+sigla,sigla,origen:{tenant:'uc',ramoKey:sigla},categorias:cats,...extra});
const cuenta=async(i,data,{dias=60,tipo='estudiante'}={})=>{await admin();
 await q("insert into auth.users(id,created_at) values($1,now()-make_interval(days=>$2)) on conflict do nothing",[u(i),dias]);
 await q('insert into user_ramos(user_id,data,dato_tipo_cuenta) values($1,$2,$3) on conflict(user_id) do update set data=excluded.data',[u(i),JSON.stringify({tenant:'uc',ramos:[],historial:[],...data}),tipo]);};
const refrescar=async()=>{await admin();await q('select ramo_pronostico_refrescar()');};
const pedir=async(clave,tenant='uc')=>{await admin();await db.query("select set_config('request.jwt.claim.sub',$1,false)",[u(1)]);await db.exec('set role authenticated');
 const j=(await q('select ramo_pronostico($1,$2) j',[tenant,clave]))[0].j;await admin();return j;};
const examen=j=>j.evaluaciones?.find(e=>e.clave==='examen');
(async()=>{try{
 await db.exec(read('bin/supabase-stubs.sql'));
 await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb,dato_tipo_cuenta text);alter table auth.users add column if not exists created_at timestamptz default now();alter default privileges in schema public grant execute on functions to anon,authenticated;');
 for(const f of ['profesores','ramo_calificaciones','ramo_dificultad'])await db.exec(read(`supabase/${f}.sql`));
 const d=(await q("select pg_get_functiondef('public.profesor_periodo_actual()'::regprocedure) d"))[0].d;
 await hoy('2026-12-22T12:00:00-03:00');await db.exec(d.replace(/current_timestamp/ig,"current_setting('prueba.ahora')::timestamptz"));
 const sql=read('supabase/ramo_pronostico.sql');await db.exec(sql);

 // 12 personas con el ramo completo: notas del examen 4,0 y 5,0 por mitades.
 const lleno=(i,extra)=>ramo('TST100',[cat('Interrogación 1',40,4,5),cat('Examen',60,i%2?4:5)],extra);
 for(let i=1;i<=12;i++)await cuenta(i,{ramos:[lleno(i)],periodoRamos:'2026-2'});
 // No cuentan: a medias, cuenta nueva, profesor, pesos incompletos, TAV y escala 0 a 100.
 await cuenta(20,{ramos:[ramo('TST100',[cat('Interrogación 1',40,7),cat('Examen',60)])]});
 await cuenta(21,{ramos:[lleno(1)]},{dias:3});
 await cuenta(22,{ramos:[lleno(1)]},{tipo:'profesor'});
 await cuenta(23,{ramos:[ramo('TST100',[cat('Interrogación 1',40,7),cat('Examen',30,7)])]});
 await cuenta(24,{ramos:[lleno(1)],periodoRamos:'2027-v'});
 await cuenta(25,{historial:[{label:'TAV 2026',ramos:[lleno(1)]}]});
 await refrescar();
 let filas=await q("select * from ramo_evaluaciones_resumen where ramo_clave='tst100' order by evaluacion");
 assert.deepEqual(filas.map(f=>[f.evaluacion,f.periodo,f.personas]),[['examen','2026-2',12],['interrogacion 1','2026-2',12]]);
 // La tabla no guarda cuentas.
 assert.equal((await q("select 1 from information_schema.columns where table_name='ramo_evaluaciones_resumen' and column_name ~ 'user'")).length,0);

 // El semestre de hoy no se publica; en marzo sí.
 assert.deepEqual(await pedir('TST100'),{disponible:false});
 await hoy('2027-03-20T12:00:00-03:00');
 let j=await pedir('TST-100'.replace('-',''));
 assert.deepEqual(examen(j),{clave:'examen',media:4.5,desv:0.5,personas:10});
 assert.equal(j.evaluaciones.find(e=>e.clave==='interrogacion 1').media,4.5,'promedia las casillas');

 // En marzo la gente borra sus ramos: lo de 2026-2 no se pierde ni se achica.
 for(let i=1;i<=6;i++)await cuenta(i,{ramos:[],periodoRamos:'2027-1'});
 await refrescar();assert.equal(examen(await pedir('TST100')).personas,10);
 // Archivado sigue contando una sola vez aunque quede también en curso.
 for(let i=1;i<=12;i++)await cuenta(i,{ramos:[lleno(i)],periodoRamos:'2026-2',historial:[{label:'2026-2',ramos:[lleno(i,{cierre:{tenant:'uc',calculada:4.6}})]}]});
 await refrescar();assert.equal((await q("select personas from ramo_evaluaciones_resumen where ramo_clave='tst100' and evaluacion='examen' and periodo='2026-2'"))[0].personas,12);

 // Pisos: con 9 no se publica; con 4 ni se guarda.
 for(let i=30;i<39;i++)await cuenta(i,{historial:[{label:'2026-2',ramos:[ramo('TST200',[cat('Control',50,5),cat('Examen',50,5)])]}]});
 for(let i=40;i<44;i++)await cuenta(i,{historial:[{label:'2026-2',ramos:[ramo('TST300',[cat('Control',50,5),cat('Examen',50,5)])]}]});
 await refrescar();
 assert.deepEqual(await pedir('TST200'),{disponible:false});
 assert.equal((await q("select 1 from ramo_evaluaciones_resumen where ramo_clave='tst300'")).length,0);
 await cuenta(39,{historial:[{label:'2026-2',ramos:[ramo('TST200',[cat('Control',50,5),cat('Examen',50,5)])]}]});
 await refrescar();assert.equal(examen(await pedir('TST200')).desv,0.3,'nunca una variación de 0');

 // Sin sigla se traduce con el mapa de ramo_dificultad.
 for(let i=50;i<61;i++)await cuenta(i,{historial:[{label:'2026-2',ramos:[{id:'x',nombre:'Cálculo I',cierre:{tenant:'uc'},categorias:[cat('I1',50,5),cat('Examen',50,4)]}]}]});
 await refrescar();for(const c of ['MAT1610','Cálculo I'])assert.equal(examen(await pedir(c)).media,4,c);

 assert.deepEqual(await pedir('TST100','usm'),{disponible:false});
 assert.deepEqual(await pedir(''),{disponible:false});assert.deepEqual(await pedir(null,null),{disponible:false});
 // Dos años después ya no se usa.
 await hoy('2029-04-01T12:00:00-04:00');assert.deepEqual(await pedir('TST100'),{disponible:false});

 // Permisos: solo la RPC pública, con sesión.
 await db.exec('set role authenticated');
 for(const s of ['select * from ramo_evaluaciones_resumen','select ramo_pronostico_refrescar()',"select ramo_pronostico_clave('uc','x')",'select ramo_pronostico_piso()'])await assert.rejects(q(s),/permission denied/,s);
 await db.exec('reset role;set role anon');await assert.rejects(q("select ramo_pronostico('uc','TST100')"),/permission denied/);
 await admin();await db.query("select set_config('request.jwt.claim.sub','',false)");await assert.rejects(q("select ramo_pronostico('uc','TST100')"),/sin sesión/);
 const antes=await q('select * from ramo_evaluaciones_resumen order by 1,2,3,4');await db.exec(sql);
 assert.deepEqual(await q('select * from ramo_evaluaciones_resumen order by 1,2,3,4'),antes,'reaplicable');
 console.log('ramo-pronostico-sql: OK');
}catch(e){console.error(e);process.exit(1);}})();
