// Cualquier universidad chilena funciona solo por consenso (Lucas, 2-1-2027).
// En una sin malla cargada, tres reportes iguales entran solos, el buscador
// ofrece los ramos que ya armaron otros y «Otra institución» no mezcla lo de
// lugares distintos. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const elementos=new Map();
const el=()=>({value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){}});
const porId=id=>{if(!elementos.has(id))elementos.set(id,el());return elementos.get(id);};
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:el,addEventListener(){},documentElement:el(),body:el(),head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),J=JSON.stringify,plano=x=>JSON.parse(J(x));
const EST=[{nombre:'Prueba 1',peso:30},{nombre:'Prueba 2',peso:30},{nombre:'Examen',peso:40}];
const pedidas=[];
ctx.responder=(n,a)=>{pedidas.push(n+':'+(a.p_tenant||''));return ctx.rpc[n]?ctx.rpc[n](a):{data:[],error:null};};
ctx.rpc={};
run("save=()=>{};currentUser={id:'sintetica'};supabaseClient={rpc:async(n,a)=>responder(n,a)};");
const coord=(nombre,tenant,carrera=null)=>plano(run(`coordinacionRamo(${J({nombre,origen:{tenant,carrera}})})`));
const vacio=(nombre,tenant)=>({id:'r-'+nombre,nombre,origen:{tenant,carrera:null,ramoKey:run(`ramoKey(${J(nombre)},'${tenant}')`)},categorias:[],gates:[]});
(async()=>{
  // ─── Sin malla, el ramo no se toma como electivo ───
  for(const t of ['umag','unap','aiep'])assert.deepEqual(coord('Cálculo I',t),{coordinado:true,fuente:'sin-malla'},t);
  // En una universidad con mallas, estar fuera de ellas sigue diciendo electivo.
  assert.deepEqual(coord('Taller Sintético Fuera','fen'),{coordinado:false,fuente:'fuera-de-malla'});
  // Registro básico con mallas en camino: todavía no se sabe.
  assert.equal(coord('Cálculo I','usach'),null);
  run("var MALLAS_USACH_EXTRA={'CARRERA-SINTETICA':{1:['Ramo de Malla']}}");
  assert.deepEqual(coord('Electivo Sintético','usach','CARRERA-SINTETICA'),{coordinado:false,fuente:'fuera-de-malla'},'su carrera tiene malla y el ramo no está');
  assert.deepEqual(coord('Electivo Sintético','usach'),{coordinado:true,fuente:'sin-malla'},'su carrera no tiene malla');
  // Los dos planes de Ingeniería Civil de la UBB viven aparte; las demás mallas
  // bajan con mallas-ubio.js. Ya cargado, un ramo de esos planes es de la malla.
  run('var MALLAS_UBIO_EXTRA={}');
  const [planUbb,ramoUbb]=plano(run("(()=>{const c=Object.keys(MALLAS_UBB)[0];return [c,Object.values(MALLAS_UBB[c]).flat()[0]];})()"));
  assert.deepEqual(coord(ramoUbb,'ubio',planUbb),{coordinado:true,fuente:'malla'});
  // Los reportes corrigen: dos profes con pautas distintas lo hacen no coordinado.
  run(`S.tenant='umag';S.onboardingDone=true;S.ramos=[${J(vacio('Ramo Que Cambia','umag'))}]`);
  run("_evidenciaCoordinacion.set(claveEvidenciaCoordinacion('umag',periodoReporte(S.ramos[0]),claveReporte(S.ramos[0])),'no-coordinado')");
  assert.deepEqual(plano(run('coordinacionRamo(S.ramos[0])')),{coordinado:false,fuente:'reportes'});

  // ─── Tres iguales entran solos; dos, no ───
  const consenso=(tenant,respaldos)=>{ctx.rpc.catalog_consensus_periodo=a=>({error:null,data:a.p_tenant===tenant?[{ramo:'Cálculo I',ramo_key:'calculo i',estructura:EST,huella:run('huellaEstructura')(EST),respaldos,periodo:a.p_periodo,seccion:null}]:[]});};
  const entrar=async tenant=>{run(`_consensoPorTenant.clear();S.tenant='${tenant}';S.ramos=[${J(vacio('Cálculo I',tenant))}]`);const n=await run('aplicarConsensoAuto()');return [n,run('S.ramos[0].categorias.length')];};
  consenso('umag',2);assert.deepEqual(await entrar('umag'),[0,0],'dos no bastan');
  consenso('umag',3);assert.deepEqual(await entrar('umag'),[1,3],'tres sí');
  assert.equal(run('S.ramos[0].consensoRespaldos'),3);

  // ─── «Otra institución» no comparte ───
  consenso('otra',9);pedidas.length=0;
  assert.deepEqual(await entrar('otra'),[0,0]);
  assert.equal(run('elegiblePautaSugerida(S.ramos[0])'),false);
  run(`S.ramos[0].categorias=pautaDeConsenso(${J(EST)}).categorias`);
  assert.equal(await run('aportarPautasAlCatalogo()'),0);
  assert.equal(await run('cargarFechasCompartidas()'),false);
  assert.equal(await run("cargarDificultadRamo('otra','calculo i')"),null);
  assert.equal(await run("cargarRamosDeUniversidad('otra')"),false);
  assert.deepEqual(pedidas,[],'no pide ni manda nada');

  // ─── En el onboarding un vacío no deja la sesión sin consenso ───
  consenso('nadie',3);run("_consensoPorTenant.clear();S.onboardingDone=false");
  await run("cargarConsenso('umag')");assert.equal(run("consensoCargado('umag')"),null);
  run('S.onboardingDone=true');consenso('umag',3);
  assert.equal((await run("cargarConsenso('umag')")).length,1);

  // ─── El buscador ofrece lo que ya armaron otros ───
  run("selectedTenant='umag';selectedCarrera=null;selectedCarreraNombre='Carrera inventada';selectedSem=1;obRamos=[];obStep=5;");
  run('renderObCoursePicker()');
  assert.doesNotMatch(porId('ob-course-picker').innerHTML,/id="ob-course-search"/,'sin nada que buscar, va directo a escribir');
  ctx.rpc.ramos_de_universidad=()=>({data:[{ramo:'Cálculo I'},{ramo:'cálculo 1'},{ramo:'Taller\u202E de <b>Ríos</b>'},{ramo:''},null],error:null});
  assert.equal(await run("cargarRamosDeUniversidad('umag')"),true);
  assert.deepEqual(plano(run("ramosDeUniversidad('umag')")),['Cálculo I','Taller de <b>Ríos</b>'],'sin repetidos ni caracteres invisibles');
  run('renderObCoursePicker()');
  assert.match(porId('ob-course-picker').innerHTML,/id="ob-course-search"/);
  run("renderObCourseResults('calculo 1')");
  assert.match(porId('ob-course-results').innerHTML,/Cálculo I<[\s\S]*en la U\. de Magallanes/);
  run("renderObCourseResults('taller')");
  assert.doesNotMatch(porId('ob-course-results').innerHTML,/<b>/,'el nombre ajeno se escapa');
  // Agregado desde ahí, queda con la clave con que se juntan los reportes.
  run("S.tenant='umag';S.carrera=null;S.ramos=[];_consensoPorTenant.clear()");
  run("crearRamoDesdeCatalogo('Cálculo I',null)");
  assert.equal(run('claveReporte(S.ramos[0])'),'calculo i');
  // Donde ya hay catálogo propio no se pide, y sin la función no se insiste.
  pedidas.length=0;
  for(const t of ['uc','fen','udd'])await run(`cargarRamosDeUniversidad('${t}')`);
  assert.deepEqual(pedidas,[]);
  ctx.rpc.ramos_de_universidad=()=>({data:null,error:{code:'PGRST202'}});
  assert.equal(await run("cargarRamosDeUniversidad('unap')"),false);
  await run("cargarRamosDeUniversidad('unap')");
  assert.equal(pedidas.length,1,'espera antes de reintentar');
  console.log('OK: una universidad sin malla funciona por consenso');
})().catch(e=>{console.error(e);process.exitCode=1;});
