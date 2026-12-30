// Si nadie reportó el ramo este semestre, se sugiere lo del último semestre que
// tenga reportes (hasta dos años), diciendo cuál, y nunca se carga solo (Lucas,
// 2026-12-05). Datos sintéticos.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const el={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true;}},
  appendChild(){},addEventListener(){},setAttribute(){},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];}};
const ctx=vm.createContext({console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},
  document:{createElement:()=>el,querySelector(){return null;},addEventListener(){},getElementById:()=>el,documentElement:el,body:el},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout(){},clearTimeout(){}});
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run("coordinacionRamo=()=>({coordinado:true,fuente:'malla'})");

assert.deepEqual([...run("periodosAnterioresSugerencia('2027-1')")],['2026-2','2026-1','2025-2','2025-1']);
assert.deepEqual([...run("periodosAnterioresSugerencia('2026-2')")],['2026-1','2025-2','2025-1','2024-2']);
assert.deepEqual([...run("periodosAnterioresSugerencia('malo')")],[]);
// TAV/verano (Lucas, 2026-12-20): primero veranos anteriores, después semestres; un semestre nunca mira un verano.
assert.deepEqual([...run("periodosAnterioresSugerencia('2027-v')")],['2026-v','2025-v','2026-2','2026-1','2025-2','2025-1']);
assert(![...run("periodosAnterioresSugerencia('2027-1')")].some(p=>p.endsWith('-v')),'el 1er semestre no hereda lo del TAV');

const est=[{nombre:'Solemne',peso:60,slots:2},{nombre:'Controles',peso:40}];
const huella=run('huellaEstructura')(est);
const fila=(n)=>Array.from({length:n},()=>({estructura:est,huella,respaldos:1,seccion:null,profe:null,profesor:null,mio:false}));
// El servidor sintético: nada en 2027-1 ni 2026-2; dos personas en 2026-1.
const pedidas=[];
run("S.tenant='udd';S.onboardingDone=true;currentUser={id:'sintetica'}");
ctx.porPeriodo={'2026-1':fila(2)};
run(`supabaseClient={rpc:async(nombre,args)=>{globalThis.__pedidas.push(args.p_periodo);return {data:globalThis.porPeriodo[args.p_periodo]||[],error:null};}}`);
ctx.__pedidas=pedidas;
const ramo={id:'r',nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};
run('S').ramos=[ramo];
const c=run('contextoPautaSugerida')(ramo);

(async()=>{
  const salida={};
  const opciones=await run('leerPautaSugerida')(c,ramo,[],salida);
  assert.equal(opciones.length,1,'se sugiere lo de 2026-1');
  assert.equal(opciones[0].respaldos,2);
  assert.equal(opciones[0].fuente,'anterior');
  assert.equal(opciones[0].periodoReportado,'2026-1');
  assert.equal(salida.automatica,null,'lo de otro semestre nunca se carga solo');
  assert.ok(pedidas.includes('2027-1')&&pedidas.includes('2026-2')&&pedidas.includes('2026-1'));
  assert.equal(run('textoReferenciaSugerida')(opciones[0]),'Reportada en 2026-1 por 2 estudiantes, sin confirmar');

  // Al aceptarla queda dicho de qué semestre venía, y el ramo sigue en 2027-1.
  assert.equal(run('aceptarPautaSugeridaEnRamo')(ramo,opciones[0],c),true);
  assert.equal(ramo.pautaSugerida.aceptada.fuente,'anterior');
  assert.equal(ramo.pautaSugerida.aceptada.periodoReportado,'2026-1');
  assert.equal(ramo.pautaSugerida.aceptada.periodo,'2027-1');
  assert.equal(run('textoProcedenciaSugerida')(ramo.pautaSugerida.aceptada),'Reportada en 2026-1 por 2 estudiantes, sin confirmar');

  // Si este semestre ya hay un reporte, manda ese. Se mira atrás solo para ver
  // si tres o más reportaron otra cosa (2026-12-20); aquí atrás hay dos, que
  // además coinciden con el de este semestre, y la consulta ya está guardada.
  pedidas.length=0;
  ctx.porPeriodo['2027-1']=fila(1);
  const otro={id:'o',nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};
  run('S').ramos=[otro];
  const actuales=await run('leerPautaSugerida')(run('contextoPautaSugerida')(otro),otro,[],{});
  assert.equal(actuales.length,1);
  assert.equal(actuales[0].fuente,undefined);
  assert.equal(actuales[0].respaldos,1);
  assert.deepEqual(pedidas.filter(p=>p!=='2027-1'),[],'lo de antes ya estaba leído en esta sesión');
  console.log('OK: sin reportes este semestre se sugiere el anterior, sin cargarse solo');
  // La pauta de tu profe se guarda para otros años (Lucas, 2026-12-08): mirando
  // atrás va primero lo de tu profe, aunque un semestre más reciente tenga
  // reportes de otros. `mio` llega solo si se pidió con p_periodo_mio.
  const est2=[{nombre:'Proyecto',peso:50},{nombre:'Examen',peso:50}];
  const fila2=(n,mio)=>Array.from({length:n},()=>({estructura:est2,huella:huella2,respaldos:1,seccion:4,profe:'p',profesor:null,mio}));
  const huella2=run('huellaEstructura')(est2);
  const conMio={};
  run(`supabaseClient={rpc:async(nombre,args)=>{globalThis.__pedidas.push(args.p_periodo+'|'+(args.p_periodo_mio||''));
    const f=globalThis.porPeriodo[args.p_periodo]||[];
    return {data:args.p_periodo_mio?f:f.map(x=>({...x,mio:false})),error:null};}}`);
  pedidas.length=0;
  ctx.porPeriodo={'2026-2':fila(3),'2025-2':fila2(1,true)};
  run('_semestresAnteriores.clear()');
  const tercero={id:'t',nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};
  run('S').ramos=[tercero];
  const deProfe=await run('leerPautaSugerida')(run('contextoPautaSugerida')(tercero),tercero,[],{});
  assert.equal(deProfe.length,1);
  assert.equal(deProfe[0].periodoReportado,'2025-2','lo de tu profe gana a un semestre más reciente');
  assert.equal(deProfe[0].huella,run('opcionPautaSugerida')({huella:huella2,respaldos:1,estructura:est2},tercero).huella);
  assert.equal(run('textoReferenciaSugerida')(deProfe[0]),'Reportada en 2025-2 por 1 estudiante de tu profe, sin confirmar');
  assert.ok(pedidas.every(p=>p.startsWith('2027-1|')||p.endsWith('|2027-1')),'los semestres pasados se piden con p_periodo_mio');
  assert.equal(run('aceptarPautaSugeridaEnRamo')(tercero,deProfe[0],run('contextoPautaSugerida')(tercero)),true);
  assert.equal(tercero.pautaSugerida.aceptada.deTuProfe,true);
  assert.equal(run('textoProcedenciaSugerida')(tercero.pautaSugerida.aceptada),'Reportada en 2025-2 por 1 estudiante de tu profe, sin confirmar');

  // Una segunda ficha del mismo ramo no vuelve a consultar el pasado.
  pedidas.length=0;
  const cuarto={id:'c',nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};
  run('S').ramos=[cuarto];
  await run('leerPautaSugerida')(run('contextoPautaSugerida')(cuarto),cuarto,[],{});
  assert.deepEqual(pedidas,['2027-1|'],'semestres pasados: una vez por sesión');

  // Si el servidor no conoce p_periodo_mio, nada de otro semestre es «tuyo».
  run(`supabaseClient={rpc:async(nombre,args)=>args.p_periodo_mio?{error:{code:'PGRST202'}}:{data:globalThis.porPeriodo[args.p_periodo]||[],error:null}}`);
  run('_semestresAnteriores.clear()');
  const quinto={id:'q',nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};
  run('S').ramos=[quinto];
  const sinParam=await run('leerPautaSugerida')(run('contextoPautaSugerida')(quinto),quinto,[],{});
  assert.equal(sinParam[0].periodoReportado,'2026-2','sin el parámetro, el más reciente');
  assert.equal(sinParam[0].deTuProfe,undefined);

  // No coordinado: aunque este semestre haya reportes de otros, lo de tu profe
  // de otro año va primero.
  run("coordinacionRamo=()=>({coordinado:false,fuente:'fuera-de-malla'})");
  run(`supabaseClient={rpc:async(nombre,args)=>{const f=globalThis.porPeriodo[args.p_periodo]||[];
    return {data:args.p_periodo_mio?f:f.map(x=>({...x,mio:false})),error:null};}}`);
  ctx.porPeriodo={'2027-1':fila(2).map(f=>({...f,seccion:9})),'2026-1':fila2(2,true)};
  run('_semestresAnteriores.clear()');
  const sexto={id:'s',nombre:'Ramo sintético UDD',periodo:'2027-1',seccion:1,categorias:[],gates:[]};
  run('S').ramos=[sexto];
  const mezcla=await run('leerPautaSugerida')(run('contextoPautaSugerida')(sexto),sexto,[],{});
  assert.equal(mezcla[0].periodoReportado,'2026-1');
  assert.equal(mezcla[0].tuya,'profe');
  assert.equal(mezcla[0].respaldos,2);
  assert.ok(mezcla.some(o=>!o.fuente&&o.respaldos===2),'lo de este semestre sigue ofreciéndose');
  console.log('OK: la pauta de tu profe de otro año va primero');

  // ─── Pauta antigua respaldada frente a un reporte nuevo suelto (2026-12-20) ───
  run("coordinacionRamo=()=>({coordinado:true,fuente:'malla'})");
  run(`supabaseClient={rpc:async(nombre,args)=>{const f=globalThis.porPeriodo[args.p_periodo]||[];
    return {data:args.p_periodo_mio?f:f.map(x=>({...x,mio:false})),error:null};}}`);
  const nuevoRamo=id=>{const r={id,nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};run('S').ramos=[r];return r;};
  const sinProfe=n=>fila2(n,false).map(f=>({...f,seccion:null,profe:null}));
  // Nadie este semestre; uno solo en 2026-2 con otra pauta; tres iguales en 2026-1.
  ctx.porPeriodo={'2026-2':sinProfe(1),'2026-1':fila(3)};
  run('_semestresAnteriores.clear()');
  let r1=nuevoRamo('a1');
  let o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,1);
  assert.equal(o1[0].periodoReportado,'2026-1','tres que coinciden ganan a uno suelto más reciente');
  assert.equal(o1[0].respaldos,3);
  // Si el semestre reciente ya tiene dos que coinciden, manda lo reciente.
  ctx.porPeriodo={'2026-2':sinProfe(2),'2026-1':fila(5)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('a2');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1[0].periodoReportado,'2026-2','dos recientes que coinciden: puede que el programa cambiara');
  // Uno solo atrás en todos lados: el más reciente, como antes.
  ctx.porPeriodo={'2026-2':sinProfe(1),'2026-1':fila(2)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('a3');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1[0].periodoReportado,'2026-2');
  // Una sola persona este semestre y tres antes con otra pauta: se muestran las
  // dos, lo respaldado primero, y nada entra solo.
  ctx.porPeriodo={'2027-1':sinProfe(1),'2026-2':fila(3)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('a4');
  const s4={};
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],s4);
  assert.equal(o1.length,2);
  assert.equal(o1[0].periodoReportado,'2026-2');
  assert.equal(o1[0].respaldos,3);
  assert.equal(o1[1].fuente,undefined,'la de este semestre sigue al lado');
  assert.equal(o1[1].respaldos,1);
  assert.equal(s4.automatica,null);
  // Si lo de antes es la misma pauta, no se repite.
  ctx.porPeriodo={'2027-1':fila(1),'2026-2':fila(3)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('a5');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,1);
  assert.equal(o1[0].fuente,undefined);
  // Dos este semestre que coinciden: no se mira atrás.
  pedidas.length=0;
  run(`supabaseClient={rpc:async(nombre,args)=>{globalThis.__pedidas.push(args.p_periodo);return {data:globalThis.porPeriodo[args.p_periodo]||[],error:null};}}`);
  ctx.porPeriodo={'2027-1':sinProfe(2),'2026-2':fila(6)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('a6');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,1);
  assert.equal(o1[0].respaldos,2);
  assert.deepEqual(pedidas,['2027-1']);
  console.log('OK: un reporte suelto no tapa lo que varios confirmaron antes');

  // ─── «Ahora no» a lo de otro semestre (2026-12-21) ───
  // Diez reportaron en 2026-2; la persona dice «Ahora no». Cuando cuatro de
  // este semestre reportan otra cosa, eso le llega (y entra solo): antes el
  // descarte de lo antiguo lo tapaba hasta que once lo reportaran.
  ctx.porPeriodo={'2026-2':fila(10)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('d1');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1[0].fuente,'anterior');
  r1.pautaSugerida={descartadaAnterior:10};
  assert.deepEqual(JSON.parse(JSON.stringify(run('copiarPautaSugerida')(r1.pautaSugerida))),{descartadaAnterior:10},'se guarda');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,0,'lo de 2026-2 ya descartado no vuelve');
  ctx.porPeriodo['2027-1']=sinProfe(4);
  run('_semestresAnteriores.clear()');
  const sd={};
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],sd);
  assert.equal(o1.length,1);
  assert.equal(o1[0].respaldos,4);
  assert.ok(sd.automatica,'cuatro de cuatro este semestre entran solos');
  assert.equal(run('aceptarPautaSugeridaEnRamo')(r1,sd.automatica,run('contextoPautaSugerida')(r1)),true);
  // Un descarte antiguo (todo en `descartada`) sigue escondiendo lo de antes.
  ctx.porPeriodo={'2026-2':fila(3)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('d2');r1.pautaSugerida={descartada:3};
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,0);
  // Entre dispositivos se guarda la marca más alta de cada una.
  const vacio=x=>({id:'s',nombre:'Ramo sintético UDD',categorias:[],gates:[],...x});
  const fusion={categorias:[]};
  run('conciliarPautaSugeridaSync')(vacio({}),vacio({pautaSugerida:{descartadaAnterior:4}}),vacio({pautaSugerida:{descartada:2,descartadaAnterior:7}}),fusion,'local');
  assert.deepEqual(JSON.parse(JSON.stringify(fusion.pautaSugerida)),{descartada:2,descartadaAnterior:7});
  console.log('OK: decir «Ahora no» a lo de otro semestre no tapa lo de este');

  // ─── TAV: los veranos van antes que cualquier semestre (2026-12-21) ───
  const tav=id=>{const r={id,nombre:'Ramo sintético UDD',periodo:'2027-v',categorias:[],gates:[]};run('S').ramos=[r];return r;};
  // Uno solo en el TAV pasado (sin examen) y tres en 2026-2: manda el TAV.
  ctx.porPeriodo={'2026-v':sinProfe(1),'2026-2':fila(3)};
  run('_semestresAnteriores.clear()');
  r1=tav('v1');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,1);
  assert.equal(o1[0].periodoReportado,'2026-v','un reporte del TAV describe mejor el TAV que tres del semestre');
  // Tu profe en 2026-2 tampoco le gana a un TAV pasado con reportes.
  ctx.porPeriodo={'2026-v':sinProfe(2),'2026-2':fila2(2,true)};
  run('_semestresAnteriores.clear()');
  r1=tav('v2');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1[0].periodoReportado,'2026-v');
  // Entre veranos sigue la regla de siempre: tres en 2025-v ganan a uno en 2026-v.
  ctx.porPeriodo={'2026-v':sinProfe(1),'2025-v':fila(3),'2026-2':fila(6)};
  run('_semestresAnteriores.clear()');
  r1=tav('v3');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1[0].periodoReportado,'2025-v');
  // Sin veranos, lo del semestre se ofrece diciendo de cuál es.
  ctx.porPeriodo={'2026-2':fila(3)};
  run('_semestresAnteriores.clear()');
  r1=tav('v4');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1[0].periodoReportado,'2026-2');
  // Uno este verano y cinco en 2026-2 con otra pauta: el semestre no se pone delante.
  ctx.porPeriodo={'2027-v':sinProfe(1),'2026-2':fila(5)};
  run('_semestresAnteriores.clear()');
  r1=tav('v5');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,1);
  assert.equal(o1[0].fuente,undefined,'queda solo la del TAV de este verano');
  // En un semestre, tres de antes con otra pauta sí van al lado (como siempre).
  ctx.porPeriodo={'2027-1':sinProfe(1),'2026-2':fila(5)};
  run('_semestresAnteriores.clear()');
  r1=nuevoRamo('v6');
  o1=await run('leerPautaSugerida')(run('contextoPautaSugerida')(r1),r1,[],{});
  assert.equal(o1.length,2);
  console.log('OK: un ramo de TAV se queda con lo de los TAV anteriores');

})().catch(e=>{console.error(e);process.exit(1);});
