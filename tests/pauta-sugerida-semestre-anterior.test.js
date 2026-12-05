// Si nadie reportó el ramo este semestre, se sugiere lo del último semestre que
// tenga reportes, diciendo cuál, y nunca se carga solo (decisión de Lucas,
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

assert.deepEqual([...run("periodosAnterioresSugerencia('2027-1')")],['2026-2','2026-1','2025-2']);
assert.deepEqual([...run("periodosAnterioresSugerencia('2026-2')")],['2026-1','2025-2','2025-1']);
assert.deepEqual([...run("periodosAnterioresSugerencia('malo')")],[]);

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

  // Si este semestre ya hay un reporte, manda ese y no se mira atrás.
  pedidas.length=0;
  ctx.porPeriodo['2027-1']=fila(1);
  const otro={id:'o',nombre:'Ramo sintético UDD',periodo:'2027-1',categorias:[],gates:[]};
  run('S').ramos=[otro];
  const actuales=await run('leerPautaSugerida')(run('contextoPautaSugerida')(otro),otro,[],{});
  assert.equal(actuales.length,1);
  assert.equal(actuales[0].fuente,undefined);
  assert.equal(actuales[0].respaldos,1);
  assert.deepEqual(pedidas.filter(p=>p!=='2027-1'),[],'no consulta semestres anteriores');
  console.log('OK: sin reportes este semestre se sugiere el anterior, sin cargarse solo');
})().catch(e=>{console.error(e);process.exit(1);});
