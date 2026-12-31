// Fechas de compañeros: 3 cuentas con la misma fecha y hora la sugieren a las
// demás en la Agenda y en el editor. Nunca se llena ni se pisa sola, y usarla
// no cuenta como un voto más. Solo cuentas y ramos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0;const chk=(nombre,cond)=>{assert.ok(cond,nombre);console.log('  OK   '+nombre);ok++;};

// ─── SQL: umbral de 3 en PostgreSQL real ───
const db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(sql,args=[])=>(await db.query(sql,args)).rows;
const soy=async i=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[u(i)]);await db.exec('set role authenticated');};
const enDias=d=>{const x=new Date();x.setDate(x.getDate()+d);return x.toISOString().slice(0,10);};
// Dos días del período actual (el servidor solo sirve ese): hoy y el día de al
// lado que no cruce a otro período.
const periodoDe=f=>{const [a,m]=f.split('-').map(Number);return m<=2?`${a-1}-2`:m<=7?`${a}-1`:`${a}-2`;};
const FECHA=enDias(0),OTRA=periodoDe(enDias(1))===periodoDe(FECHA)?enDias(1):enDias(-1);
const ramo=(key,cat,fecha,hora,origen='usuario',seccion)=>({id:'r',nombre:'Curso sintético',origen:{tenant:'uc',ramoKey:key},...(seccion===undefined?{}:{seccion}),
  categorias:[{nombre:cat,peso:100,fecha,hora,fechaOrigen:origen,horaOrigen:origen,notas:[]}]});

(async()=>{
  console.log('\n=== SQL date_consensus ===');
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade, data jsonb);');
  await db.exec(read('supabase/date_consensus.sql'));
  await db.exec(read('supabase/date_consensus.sql')); // se puede correr de nuevo
  const poner=async(i,ramos)=>{
    await db.exec('reset role');
    await db.query('insert into auth.users(id,email) values($1,$2) on conflict do nothing',[u(i),`sintetico${i}@example.invalid`]);
    await db.query('insert into user_ramos values($1,$2) on conflict (user_id) do update set data=excluded.data',[u(i),JSON.stringify({ramos})]);
  };
  // La función lee una tabla que pg_cron refresca cada 15 minutos: acá el
  // refresco se pide a mano antes de cada lectura.
  const refrescar=async()=>{await db.exec('reset role');await db.exec('select public.date_consensus_refrescar()');};
  const consenso=async(tenant='uc')=>{await refrescar();await soy(9);return q('select * from date_consensus($1)',[tenant]);};
  await poner(1,[ramo('TST101','Prueba 1',FECHA,'10:00')]);
  await poner(2,[ramo('TST101','prueba  1',FECHA,'10:00')]);
  let filas0=await consenso();
  chk('con 2 personas ya aparece como reporte, con sus 2 respaldos (#1438)',filas0.length===1&&filas0[0].fecha_respaldos===2&&filas0[0].hora_respaldos===2);
  await poner(3,[ramo('TST101','Prueba 1',FECHA,'10:00','catalogo')]);
  chk('una fecha del catálogo no cuenta como persona',(await consenso())[0].fecha_respaldos===2);
  await poner(3,[ramo('TST101','Prueba 1',FECHA,'10:00','consenso')]);
  chk('una fecha usada desde compañeros tampoco cuenta (sin eco)',(await consenso())[0].fecha_respaldos===2);
  await poner(3,[ramo('TST101','PRUEBA 1',FECHA,'10:00')]);
  let filas=await consenso();
  chk('con 3 personas aparece fecha y hora',filas.length===1&&filas[0].fecha===FECHA&&filas[0].hora==='10:00'&&filas[0].fecha_respaldos===3);
  chk('no devuelve quién la puso',!Object.keys(filas[0]).some(k=>/user|email/.test(k)));
  await poner(4,[ramo('TST101','Prueba 1',OTRA,'10:00')]);await poner(5,[ramo('TST101','Prueba 1',OTRA,'10:00')]);await poner(6,[ramo('TST101','Prueba 1',OTRA,'10:00')]);
  chk('empate 3 contra 3: no elige ninguna',(await consenso()).length===0);
  await poner(7,[ramo('TST101','Prueba 1',OTRA,'12:00')]);
  filas=await consenso();
  chk('gana la de más respaldo; la hora solo si 3 coinciden en ella',filas.length===1&&filas[0].fecha===OTRA&&filas[0].fecha_respaldos===4&&filas[0].hora==='10:00');
  // ─── Precalculado: una pasada para todas las universidades ───
  const enFen=r=>({...r,origen:{tenant:'fen',ramoKey:'TST101'}});
  for(const i of [10,11,12])await poner(i,[enFen(ramo('TST101','Prueba 1',FECHA,'09:00'))]);
  await soy(9);
  chk('sin refresco, lo nuevo todavía no aparece',(await q("select * from date_consensus('fen')")).length===0);
  filas=await consenso('fen');
  chk('otra universidad con la misma clave de ramo tiene su propio consenso',filas.length===1&&filas[0].fecha===FECHA&&filas[0].fecha_respaldos===3&&filas[0].hora==='09:00');
  filas=await consenso();
  chk('y no se mezcla con el de la primera',filas.length===1&&filas[0].fecha===OTRA&&filas[0].fecha_respaldos===4);
  await refrescar();await refrescar();await db.exec('reset role');
  chk('refrescar dos veces no duplica filas',(await q('select count(*)::int n from date_consensus_cache'))[0].n===2);

  // ─── #1438: período y sección ───
  await db.exec('reset role');
  const per=async f=>(await q('select public.date_consensus_periodo($1::date) p',[f]))[0].p;
  chk('el período sale de la fecha: ene-feb son del -2 anterior, mar-jul -1, ago-dic -2',
    await per('2026-02-28')==='2025-2'&&await per('2026-03-01')==='2026-1'&&await per('2026-07-31')==='2026-1'&&await per('2026-08-01')==='2026-2'&&await per('2026-12-20')==='2026-2');
  const secciones=async(tenant='uc')=>{await refrescar();await soy(9);return q('select * from date_consensus_secciones($1)',[tenant]);};
  // Ramo coordinado: las secciones votan juntas.
  await poner(20,[ramo('TST300','Examen',FECHA,'15:00','usuario',1)]);
  await poner(21,[ramo('TST300','Examen',FECHA,'15:00','usuario',2)]);
  await poner(22,[ramo('TST300','Examen',FECHA,'15:00')]);
  filas=(await consenso()).filter(f=>f.ramo_key==='TST300');
  chk('ramo coordinado: secciones 1, 2 y sin sección suman juntas',filas.length===1&&filas[0].fecha_respaldos===3&&filas[0].hora==='15:00');
  // Ramo no coordinado: cada sección por su lado y sin sección no cuenta.
  await db.exec('reset role');
  await db.exec(`insert into public.pautas_catalogo_registro(tenant,clave,periodo,nombre,nombre_norm,definicion)
    values ('uc','TST400','','Curso no coordinado','curso no coordinado','{"coordinado":false}')`);
  await poner(30,[ramo('TST400','Examen',FECHA,'15:00','usuario',1)]);
  await poner(31,[ramo('TST400','Examen',FECHA,'15:00','usuario',2)]);
  await poner(32,[ramo('TST400','Examen',FECHA,'15:00')]);
  {const s=await secciones();chk('no coordinado: cada sección cuenta solo lo suyo y sin sección no cuenta',(await consenso()).every(f=>f.ramo_key!=='TST400')&&s.length===2&&s.every(f=>f.fecha_respaldos===1));}
  await poner(33,[ramo('TST400','Examen',FECHA,'15:00','usuario',1)]);
  await poner(34,[ramo('TST400','Examen',FECHA,'15:00','usuario',1)]);
  let sec=await secciones();
  sec=sec.filter(f=>f.seccion===1);
  chk('no coordinado: 3 de la sección 1 la sugieren solo con su sección',sec.length===1&&sec[0].seccion===1&&sec[0].ramo_key==='TST400'&&sec[0].fecha===FECHA&&sec[0].fecha_respaldos===3&&sec[0].hora==='15:00');
  chk('date_consensus no trae ramos no coordinados',(await consenso()).every(f=>f.ramo_key!=='TST400'));
  for(const i of [35,36,37])await poner(i,[ramo('TST400','Examen',OTRA,'09:00','usuario',2)]);
  sec=await secciones();
  chk('la sección 2 tiene su propia fecha',sec.length===2&&sec.find(f=>f.seccion===2).fecha===OTRA&&sec.find(f=>f.seccion===1).fecha===FECHA);
  // También por nombre normalizado (FEN guarda el nombre como clave).
  await db.exec('reset role');
  await db.exec(`insert into public.pautas_catalogo_registro(tenant,clave,periodo,nombre,nombre_norm,definicion)
    values ('fen','curso por nombre','2026-2','Curso por Nombre','curso por nombre','{"coordinado":false}')`);
  const enFenNombre=(i,s)=>poner(i,[{...ramo('Curso por Nombre','Solemne',FECHA,null,'usuario',s),origen:{tenant:'fen',ramoKey:'curso por nombre'}}]);
  for(const i of [40,41,42])await enFenNombre(i,3);
  sec=await secciones('fen');
  chk('el registro se cruza también por nombre normalizado',sec.length===1&&sec[0].seccion===3);
  // Solo el período actual: una fila de otro período no se sirve.
  await db.exec('reset role');
  await db.exec(`update date_consensus_cache set periodo='1999-1' where ramo_key='TST300'`);
  await soy(9);
  chk('una fila de otro período no se sirve',(await q("select * from date_consensus('uc')")).every(f=>f.ramo_key!=='TST300'));
  await refrescar();
  await db.exec('delete from user_ramos where user_id = any($1::uuid[])'.replace('$1::uuid[]',`array[${[20,21,22,30,31,32,33,34,35,36,37,40,41,42].map(i=>`'${u(i)}'::uuid`).join(',')}]`));
  await refrescar();
  chk('la tabla no guarda quién votó',!(await q("select column_name c from information_schema.columns where table_name='date_consensus_cache'")).some(f=>/user|email/.test(f.c)));
  await soy(9);
  for(const s of ['select * from date_consensus_cache','select date_consensus_refrescar()','select * from date_consensus_calcular()',"select date_consensus_no_coordinado('uc','TST400')"])
    await assert.rejects(q(s),/permission denied/);
  chk('con sesión solo se entra por date_consensus: ni la tabla, ni el cálculo, ni el refresco',true);
  await db.exec('reset role');await db.exec("update date_consensus_cache set actualizado_at=now()-interval '2 days'");
  await soy(9);
  chk('si el refresco lleva más de un día sin correr, deja de sugerir',(await q("select * from date_consensus('uc')")).length===0);
  await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub','',false)");await db.exec('set role anon');
  await assert.rejects(q("select * from date_consensus('uc')"),/permission denied/);
  await assert.rejects(q("select * from date_consensus_secciones('uc')"),/permission denied/);chk('sin sesión no se puede leer (tampoco por sección)',true);

  // ─── App: sugerencia, nunca relleno ───
  console.log('\n=== App ===');
  const src=['data.js','engine.js','app.js','render-agenda.js'].map(f=>read(f)).join('\n');
  const els={};
  const el=id=>els[id]||(els[id]={id,value:'',dataset:{},hidden:false,style:{},disabled:false,replaceWith(){}});
  const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return stub;},querySelectorAll(){return [];},clientWidth:400,dataset:{},click(){}};
  const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>/^m-/.test(id)?el(id):stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx);
  ctx.__filas=[
    {ramo_key:'TST101',categoria_key:'prueba 1',nota_key:null,fecha:FECHA,fecha_respaldos:3,hora:'10:00',hora_respaldos:3},
    {ramo_key:'TST101',categoria_key:'controles',nota_key:'control 2',fecha:OTRA,fecha_respaldos:4,hora:null,hora_respaldos:null},
  ];
  run(`S.tenant='uc';currentUser={id:'u-sintetico'};supabaseClient={rpc:async()=>({data:__filas,error:null})};
    var R={id:'r1',nombre:'Curso sintético',origen:{tenant:'uc',ramoKey:'TST101'},categorias:[
      {id:'c1',nombre:'Prueba 1',peso:50,fecha:null,hora:null,notas:[]},
      {id:'c2',nombre:'Controles',peso:50,slots:2,notas:[{id:'n2',nombre:'Control 2',peso:1,slot:1,fecha:null}]}]};`);
  chk('antes de cargar no hay sugerencia',run('fechaCompartida(R,R.categorias[0],null,R.categorias[0])')===null);
  chk('carga una vez por sesión',await run('cargarFechasCompartidas()')===true);
  const sug=run('fechaCompartida(R,R.categorias[0],null,R.categorias[0])');
  chk('evaluación sin fecha recibe la de compañeros (sin importar mayúsculas)',sug&&sug.fecha===FECHA&&sug.hora==='10:00'&&sug.respaldos===3);
  chk('el texto dice cuántos y cuándo',/^3 compañeros la tienen el \S+ \d+ \S+, 10:00$/.test(run('textoFechaCompartida(fechaCompartida(R,R.categorias[0],null,R.categorias[0]))')));
  chk('una casilla recibe la suya por nombre',run('fechaCompartida(R,R.categorias[1],"Control 2",R.categorias[1].notas[0])').fecha===OTRA);
  chk('nada se llenó solo',run('R.categorias[0].fecha')===null&&run('R.categorias[1].notas[0].fecha')===null);
  chk('si ya tiene otra fecha, no sugiere',run(`fechaCompartida(R,R.categorias[0],null,{fecha:'${OTRA}'})`)===null);
  {const s=run(`fechaCompartida(R,R.categorias[0],null,{fecha:'${FECHA}',fechaOrigen:'usuario'})`);
   chk('misma fecha sin hora: sugiere solo la hora',s&&s.soloHora===true&&s.hora==='10:00');
   chk('el texto habla solo de la hora',run(`textoFechaCompartida(fechaCompartida(R,R.categorias[0],null,{fecha:'${FECHA}'}))`)==='3 compañeros la tienen a las 10:00');}
  chk('misma fecha con hora: no sugiere',run(`fechaCompartida(R,R.categorias[0],null,{fecha:'${FECHA}',hora:'11:00'})`)===null);
  chk('misma fecha y la hora quitada a propósito: no sugiere',run(`fechaCompartida(R,R.categorias[0],null,{fecha:'${FECHA}',horaQuitada:true})`)===null);
  chk('misma fecha pero compañeros sin hora: no sugiere',run(`fechaCompartida(R,R.categorias[1],"Control 2",{fecha:'${OTRA}'})`)===null);
  // Usar solo la hora: la fecha propia no se toca y sigue siendo voto propio.
  run(`var P={nombre:'Prueba 1',fecha:'${FECHA}',hora:null,fechaOrigen:'usuario',horaOrigen:null,notas:[]};
    for(const k of ['m-ph-fecha','m-ph-hora'])delete document.getElementById(k).dataset.compartida;
    document.getElementById('m-ph-fecha').value='${FECHA}';document.getElementById('m-ph-hora').value='';
    usarFechaCompartida('m-ph','${FECHA}','10:00',true);
    marcarFechaUsuarioSiCambio(P,document.getElementById('m-ph-fecha').value,document.getElementById('m-ph-hora').value);marcarOrigenCompartido(P,'m-ph');`);
  chk('Usar solo la hora no reescribe la fecha propia',run('P.fecha')===FECHA&&run('P.fechaOrigen')==='usuario'&&run('fechaAportaRespaldo(P)')===true);
  chk('y la hora adoptada queda como consenso (sin voto)',run('P.hora')==='10:00'&&run('P.horaOrigen')==='consenso'&&run('horaAportaRespaldo(P)')===false);
  chk('si la quitó a propósito, no sugiere',run('fechaCompartida(R,R.categorias[0],null,{fechaQuitada:true})')===null);
  chk('otro ramo no recibe nada',run(`fechaCompartida({origen:{tenant:'uc',ramoKey:'OTRO'}},R.categorias[0],null,null)`)===null);
  chk('el editor muestra el botón Usar',/Usar<\/button>/.test(run(`sugerenciaFechaHTML('m-cat',fechaCompartida(R,R.categorias[0],null,R.categorias[0]))`)));

  // Usar → Guardar: queda como 'consenso', que no es voto.
  run(`usarFechaCompartida('m-cat','${FECHA}','10:00');var C=R.categorias[0];marcarFechaUsuario(C,document.getElementById('m-cat-fecha').value,leerHora('m-cat'));marcarOrigenCompartido(C,'m-cat');`);
  chk('Usar llena los campos y Guardar la deja como consenso',run('C.fecha')===FECHA&&run('C.hora')==='10:00'&&run('C.fechaOrigen')==='consenso'&&run('C.horaOrigen')==='consenso');
  chk('consenso no cuenta como respaldo',run('fechaAportaRespaldo(C)')===false&&run('horaAportaRespaldo(C)')===false);
  chk('consenso sobrevive al guardar y leer',run('normalize(JSON.parse(JSON.stringify({ramos:[R]}))).ramos[0].categorias[0].fechaOrigen')==='consenso');
  run(`document.getElementById('m-cat-fecha').value='${OTRA}';marcarFechaUsuario(C,'${OTRA}',leerHora('m-cat'));marcarOrigenCompartido(C,'m-cat');`);
  chk('si la cambia antes de guardar, es suya y sí cuenta',run('C.fechaOrigen')==='usuario'&&run('fechaAportaRespaldo(C)')===true);

  run(`supabaseClient={rpc:async()=>({data:null,error:{message:'function date_consensus does not exist'}})};currentUser={id:'otra-cuenta'};`);
  chk('sin la función en Supabase, la app sigue sin sugerencias',await run('cargarFechasCompartidas()')===false&&run('fechaCompartida(R,R.categorias[1],"Control 2",R.categorias[1].notas[0])')===null);

  // ─── #1438: el primer aporte se muestra como reporte ───
  {const T=f=>run(`textoFechaCompartida(${JSON.stringify(f)})`);
   chk('1 estudiante: «Reportada por 1 estudiante»',/^Reportada por 1 estudiante: \S+ \d+ \S+, 10:00$/.test(T({fecha:FECHA,hora:'10:00',respaldos:1,horaRespaldos:1})));
   chk('2 estudiantes, en plural',/^Reportada por 2 estudiantes: /.test(T({fecha:FECHA,hora:null,respaldos:2,horaRespaldos:0})));
   chk('fecha de consenso con hora de 1: lo dice aparte',/^3 compañeros la tienen el .*, 10:00 \(hora reportada por 1 estudiante\)$/.test(T({fecha:FECHA,hora:'10:00',respaldos:3,horaRespaldos:1})));
   chk('solo la hora, reportada por 1',T({fecha:FECHA,hora:'10:00',respaldos:3,horaRespaldos:1,soloHora:true})==='Hora reportada por 1 estudiante: 10:00');}
  run(`supabaseClient={rpc:async(n)=>n==='date_consensus'?{data:[{ramo_key:'TST101',categoria_key:'prueba 1',nota_key:null,fecha:'${FECHA}',fecha_respaldos:1,hora:null,hora_respaldos:null}],error:null}:{data:[],error:null}};currentUser={id:'cuenta-primer-aporte'};`);
  await run('cargarFechasCompartidas()');
  chk('un solo reporte ya se sugiere',run('fechaCompartida(R,R.categorias[0],null,null)')?.respaldos===1);

  // ─── #1438 en la app: sección y reintento ───
  ctx.__secciones=[{ramo_key:'TST400',seccion:1,categoria_key:'examen',nota_key:null,fecha:FECHA,fecha_respaldos:3,hora:'15:00',hora_respaldos:3}];
  run(`var LLAMADAS=[];supabaseClient={rpc:async(n)=>{LLAMADAS.push(n);return n==='date_consensus_secciones'?{data:__secciones,error:null}:{data:__filas,error:null};}};currentUser={id:'cuenta-secciones'};
    var NC=s=>({id:'nc',nombre:'Curso no coordinado',origen:{tenant:'uc',ramoKey:'TST400'},...(s===undefined?{}:{seccion:s}),categorias:[{id:'e',nombre:'Examen',peso:100,fecha:null,notas:[]}]});`);
  chk('pide lo coordinado y lo de cada sección',await run('cargarFechasCompartidas()')===true&&run('LLAMADAS.join()')==='date_consensus,date_consensus_secciones');
  chk('no coordinado: la sección 1 recibe la de su sección',run('fechaCompartida(NC(1),NC(1).categorias[0],null,NC(1).categorias[0])')?.fecha===FECHA);
  chk('no coordinado: otra sección no recibe nada',run('fechaCompartida(NC(2),NC(2).categorias[0],null,NC(2).categorias[0])')===null);
  chk('no coordinado: sin sección no recibe nada',run('fechaCompartida(NC(),NC().categorias[0],null,NC().categorias[0])')===null);
  chk('lo coordinado sigue llegando igual',run('fechaCompartida(R,R.categorias[0],null,null)')?.fecha===FECHA);
  run(`supabaseClient={rpc:async(n)=>n==='date_consensus_secciones'?{data:null,error:{message:'function date_consensus_secciones does not exist'}}:{data:__filas,error:null}};currentUser={id:'cuenta-sql-viejo'};`);
  chk('si el SQL nuevo no está aplicado, sigue con lo coordinado',await run('cargarFechasCompartidas()')===true&&run('fechaCompartida(R,R.categorias[0],null,null)')?.fecha===FECHA);
  // Un fallo no queda pegado toda la sesión.
  run(`var AHORA=Date.now();Date.now=()=>AHORA;var FALLA=true;supabaseClient={rpc:async()=>FALLA?{data:null,error:{message:'Failed to fetch'}}:{data:__filas,error:null}};currentUser={id:'cuenta-sin-red'};`);
  chk('sin red no hay sugerencias',await run('cargarFechasCompartidas()')===false);
  chk('y no se vuelve a pedir en cada pintada',run('fechasCompartidasVencidas()')===false);
  run('FALLA=false;AHORA+=61*1000;');
  chk('al minuto se reintenta',run('fechasCompartidasVencidas()')===true&&await run('cargarFechasCompartidas()')===true);
  chk('y llega lo de los compañeros',run('fechaCompartida(R,R.categorias[0],null,null)')?.fecha===FECHA);
  chk('con datos, se vuelve a pedir a los 15 minutos',run('fechasCompartidasVencidas()')===false&&(run('AHORA+=15*60*1000'),run('fechasCompartidasVencidas()'))===true);

  console.log(`\n${ok} OK`);
})().catch(e=>{console.error(e);process.exit(1);});
