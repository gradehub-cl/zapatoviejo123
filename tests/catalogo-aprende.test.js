// El catálogo aprende (Lucas, 2026-12-07): además de la pauta propia viajan la
// corrección de un programa hecha en el editor y la confirmación de quien
// mantuvo lo recibido hasta el 75%. Ramos y programas sintéticos.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const el={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true;}},
  appendChild(){},addEventListener(){},setAttribute(){},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];}};
const disco=new Map();
const ctx=vm.createContext({console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},
  document:{createElement:()=>el,querySelector(){return null;},addEventListener(){},getElementById:()=>el,documentElement:el,body:el},
  localStorage:{getItem:k=>disco.get(k)??null,setItem:(k,v)=>disco.set(k,v),removeItem:k=>disco.delete(k)},
  navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout(){},clearTimeout(){}});
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run("coordinacionRamo=()=>({coordinado:true,fuente:'malla'})");
run("S.tenant='fen';S.carrera='IC';S.onboardingDone=true;currentUser={id:'sintetica'};save=()=>{}");
run("PRESETS_FEN['Programa sintético']={periodo:'2026-2',creditos:6,evals:[['Prueba 1',30],['Prueba 2',30],['Examen',40]]}");
const origen=r=>run('origenAportePauta')(r);
const notas=(r,cuantas)=>{r.categorias.forEach((c,i)=>{c.notas=i<cuantas?[{id:'n'+i,nombre:c.nombre,valor:5}]:[];});return r;};

// 1. Programa del catálogo sin tocar: no es voto mientras no se viva el ramo.
const prog=run("crearRamoDesdeCatalogo('Programa sintético',null,null)");
assert.equal(prog.categorias.length,3,'el programa sintético se carga');
assert.equal(origen(prog),null,'recibirlo no es voto');
notas(prog,2);
assert.equal(run('ramoProgress')(prog).pct,60);
assert.equal(origen(prog),null,'con 60% evaluado todavía no confirma');
notas(prog,3);
assert.equal(origen(prog),'confirmacion','con todo evaluado y sin cambios, confirma el programa');
prog.confirmacionAportada=run('huellaVotoRamo')(prog);
assert.equal(origen(prog),null,'se confirma una sola vez');

// 2. El mismo programa corregido en el editor: viaja como corrección (#1439).
const corr=run("crearRamoDesdeCatalogo('Programa sintético',null,null)");
corr.categorias.find(c=>c.nombre==='Examen').peso=30;
corr.categorias.find(c=>c.nombre==='Prueba 1').peso=40;
assert.equal(run('pautaPropiaParaConsenso')(corr),false,'no es una pauta propia');
assert.equal(origen(corr),'correccion','editar el programa en el editor es una corrección');
corr.consensoAportado=run('huellaVotoRamo')(corr);
assert.equal(origen(corr),null,'la corrección se manda una vez');
notas(corr,3);
assert.equal(origen(corr),null,'una pauta corregida no confirma el programa');

// 3. Cambiar y volver a dejarlo igual al programa no es corrección.
const vuelta=run("crearRamoDesdeCatalogo('Programa sintético',null,null)");
vuelta.categorias.find(c=>c.nombre==='Examen').nombre='Examen final';
assert.equal(origen(vuelta),'correccion');
vuelta.categorias.find(c=>c.nombre==='Examen final').nombre='Examen';
assert.equal(origen(vuelta),null);

// 4. Sugerencia aceptada (sin programa): confirma recién al 75%.
run("supabaseClient={}");
const sug={id:'s',nombre:'Ramo sintético sin programa',periodo:'2026-2',categorias:[],gates:[]};
run('S.ramos').push(sug);
const est=[{nombre:'Control',peso:50},{nombre:'Final',peso:50}];
assert.equal(run('aceptarPautaSugeridaEnRamo')(sug,{estructura:est,huella:run('huellaEstructura')(est),respaldos:1},run('contextoPautaSugerida')(sug)),true);
assert.equal(origen(sug),null,'aceptarla no es voto');
notas(sug,1);assert.equal(origen(sug),null,'50% no basta');
notas(sug,2);assert.equal(origen(sug),'confirmacion','vivida hasta el final sin cambios, confirma');
sug.categorias[0].peso=60;sug.categorias[1].peso=40;
assert.equal(origen(sug),'automatico','si la cambia, es su propia pauta');

// 5. Apagar el aporte en Ajustes lo apaga todo, también estas señales.
// 5b. Programa UC que llega por sigla a otra carrera (2026-12-10): antes la
// app lo buscaba solo por nombre y carrera, no lo encontraba y nunca lo
// confirmaba ni ofrecía reportarlo.
run("PRESETS_UC['Ramo sintético por sigla']={sigla:'SYN1234',periodo:'2026-2',evals:[['Interrogación 1',30],['Interrogación 2',30],['Examen',40]]}");
const ucProg=run("presetRamo('Ramo sintético por sigla','uc','CARRERA-SINTETICA',undefined,'SYN1234')");
assert.ok(ucProg,'el programa sintético llega por sigla');
assert.equal(run("presetRamo('Ramo sintético por sigla','uc','CARRERA-SINTETICA')"),null,'solo por nombre no se encuentra');
const porSigla={id:'ps',nombre:'Ramo sintético por sigla',sigla:'SYN1234',origen:{tenant:'uc',carrera:'CARRERA-SINTETICA',ramoKey:'SYN1234'},
  categorias:ucProg.categorias,gates:ucProg.gates||[],pautaHuella:run('huellaPauta')(ucProg.categorias)};
assert.ok(run('programaDelRamo')(porSigla),'programaDelRamo usa la sigla');
assert.equal(origen(porSigla),null,'recibirlo no es voto');
notas(porSigla,3);
assert.equal(origen(porSigla),'confirmacion','usado tal cual hasta el final, confirma el programa');
const ucCorr={...porSigla,id:'pc',categorias:ucProg.categorias.map(c=>({...c,notas:[],peso:c.nombre==='Examen'?50:c.nombre==='Interrogación 1'?20:c.peso}))};
assert.equal(origen(ucCorr),'correccion','corregido en el editor es corrección, no un voto suelto');

run("S.aportarPautasAutomaticamente=false");
let llamadas=0;run("aportarPropuestaAlCatalogo=async()=>{throw Error('no debe enviar')}");
run('aportarPautasAlCatalogo')().then(n=>{assert.equal(n,0);llamadas++;
  // 6. Con el aporte encendido, cada señal viaja con su origen y su marca.
  run("S.aportarPautasAutomaticamente=true;S.ramos=[];globalThis.__enviados=[];aportarPropuestaAlCatalogo=async(r,o)=>{__enviados.push(o);return true}");
  run('S.ramos').push(prog,corr);delete prog.confirmacionAportada;delete corr.consensoAportado;corr.categorias.forEach(c=>c.notas=[]);
  return run('aportarPautasAlCatalogo')();
}).then(n=>{
  assert.equal(n,2);
  assert.deepEqual([...run('__enviados')].sort(),['confirmacion','correccion']);
  assert.equal(prog.confirmacionAportada,run('huellaVotoRamo')(prog),'la confirmación tiene su marca');
  assert.equal(prog.consensoAportado,undefined,'y no se confunde con un voto propio');
  assert.equal(corr.consensoAportado,run('huellaVotoRamo')(corr));
  console.log('PASS catálogo aprende: correcciones del editor, confirmación al 75%, una vez, respeta Ajustes');
}).catch(e=>{console.error(e);process.exit(1);});
