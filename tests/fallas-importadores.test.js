// Cuando un importador no puede leer algo, tiene que decirlo: ni «no hay nada»
// ni una espera sin fin (Lucas, 2026-12-27). Fallas simuladas, datos sintéticos.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},focus(){},remove(){},
  querySelectorAll(){return []},querySelector(){return null},value:'',innerHTML:'',textContent:'',dataset:{}};
const nodos={},nodo=id=>nodos[id]||(nodos[id]={...stub,dataset:{}});
// Relojes a mano: los plazos vencen cuando la prueba lo dice.
let relojes=[];
const vencer=ms=>{const listos=relojes.filter(r=>r.ms===ms);relojes=relojes.filter(r=>r.ms!==ms);listos.forEach(r=>r.f());return listos.length;};
const ctx={console,Intl,URL,Response,AbortController,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},
  document:{getElementById:nodo,createElement:()=>({...stub}),addEventListener(){},documentElement:{...stub},body:{...stub},head:{appendChild(){}},
    querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{href:'https://gradehub.cl/',origin:'',pathname:'/',hash:'',search:''},
  history:{replaceState(){}},setTimeout:(f,ms)=>{const r={f,ms};relojes.push(r);return r;},clearTimeout:r=>{relojes=relojes.filter(x=>x!==r);}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','lector-horario.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),turno=()=>new Promise(r=>setImmediate(r));
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const falla=code=>Object.assign(new Error('falla '+code),{code:String(code)});

(async()=>{
  ctx.__avisos=[];ctx.__toasts=[];ctx.__get=async()=>[];
  run(`S.tenant='uc';S.ramos=[
    {id:'a',nombre:'Curso Alfa',sigla:'TST1001',gates:[],categorias:[{id:'a1',nombre:'Interrogación 1',peso:100,notas:[]}]},
    {id:'b',nombre:'Curso Beta',sigla:'TST1002',gates:[],categorias:[{id:'b1',nombre:'Interrogación 1',peso:100,notas:[]}]}];
    var __cursos=[{id:1,sigla:'TST1001',nombre:'Curso Alfa',usaPesos:true},{id:2,sigla:'TST1002',nombre:'Curso Beta',usaPesos:true}];
    var __cursosReal=cursosCanvas;
    canvasDisponible=()=>true;estadoConexionCanvas=async()=>true;siglaRamoCanvas=r=>r.sigla;
    cursosCanvas=async()=>__cursos;cursoCanvasParaRamo=(r,cs)=>cs.find(c=>c.sigla===r.sigla);
    avisoCanvas=(t)=>{if(t)__avisos.push(t);};showToast=(t,e)=>__toasts.push([t,!!e]);openModal=()=>{};track=()=>{};save=()=>{};
    canvasGet=(p,q)=>__get(p,q);pluginCanvas=()=>({get:async o=>({data:await __get(o.path,o.params),grupos:[]})});
    leerDocenciaCanvas=async()=>true;abrirRevisionDocenciaCanvas=()=>false;renderRevisionIcs=()=>{};`);
  const ultimo=()=>String(ctx.__avisos.at(-1)||'');
  const tarea=(nombre,extra)=>({name:nombre,grading_type:'points',points_possible:7,assignment_group:{name:'Pruebas'},submission:{score:6},...extra});

  console.log('=== Canvas: una falla no es una lista vacía ===');
  ctx.__get=async()=>({html:'mantención'});
  let error=null;try{await run('__cursosReal()');}catch(e){error=e;}
  chk('una respuesta que no es lista se trata como falla, no como «no tienes ramos»',!!error);
  await run('traerNotasCanvas()');
  chk('al traer notas tampoco dice que Canvas no tiene notas',/No pudimos leer tus notas/.test(ultimo()));

  console.log('=== Canvas: un curso cerrado no bota a los demás ===');
  ctx.__get=async p=>{if(p.includes('courses/1/'))throw falla(403);return [tarea('Interrogación 1')];};
  await run('traerNotasCanvas()');
  chk('trae las notas del otro ramo y nombra el que no pudo leer',run('canvasNotasDraft.length')===1&&/No pudimos leer las notas de Curso Alfa\./.test(run('canvasNotasSinLeer')));
  ctx.__get=async p=>{if(p.includes('courses/1/'))throw falla(403);return [];};
  await run('traerNotasCanvas()');
  chk('sin notas nuevas en los demás, igual nombra el que faltó',/las notas de Curso Alfa\. En los demás ramos/.test(ultimo()));
  await run('traerFechasCanvas()');
  chk('con las fechas pasa lo mismo',/No pudimos leer las evaluaciones de Curso Alfa\./.test(ultimo()));
  ctx.__get=async()=>{throw falla(403);};
  await run('traerNotasCanvas()');chk('si ninguno se pudo leer, es una falla (notas)',/No pudimos leer tus notas/.test(ultimo()));
  await run('traerFechasCanvas()');chk('si ninguno se pudo leer, es una falla (fechas)',/No pudimos leer las fechas/.test(ultimo()));
  let leidos=0;ctx.__get=async()=>{leidos++;throw falla(0);};
  await run('traerNotasCanvas()');
  chk('sin conexión se corta al primero, no insiste curso por curso',leidos===1&&/No pudimos leer tus notas/.test(ultimo()));

  console.log('=== Canvas: pesos y programa se pueden reintentar ===');
  run(`currentRamoId='a'`);
  ctx.__get=async()=>({error:'x'});await run('verPesosCanvas()');
  chk('los pesos que no llegaron no son «este curso no usa pesos»',/No pudimos leer Canvas/.test(run('canvasPesosEditorHTML()'))&&/Reintentar/.test(run('canvasPesosEditorHTML()')));
  ctx.__plugin={archivosCurso:async()=>({data:[{id:9,nombre:'Programa TST1001.pdf',tipo:'pdf'}]}),leerArchivo:async()=>{throw falla(0);}};
  run('pluginCanvas=()=>__plugin');
  ctx.__get=async()=>({syllabus_body:''});await run('leerProgramaCanvas()');
  chk('el programa que no se pudo abrir no es «no hay archivos»',/Encontramos el programa en Canvas, pero no pudimos abrirlo/.test(run('canvasProgramaEditorHTML()'))&&/Reintentar/.test(run('canvasProgramaEditorHTML()')));

  console.log('=== Fechas de la UC y secciones compartidas ===');
  run(`S.ramos[0].seccion=1;currentUser={id:'x'};esCuentaProfesor=()=>false;
    supabaseClient={auth:{getSession:async()=>({data:{session:{access_token:'t'}}})},rpc:async()=>({data:null,error:{message:'timeout'}})}`);
  ctx.__toasts.length=0;await run('traerFechasDeLaUC()');
  chk('si no se pudo buscar la sección, no pide revisarla',ctx.__toasts.length>0&&/No pudimos leer las fechas/.test(ctx.__toasts.at(-1)[0])&&ctx.__toasts.at(-1)[1]);
  chk('una consulta fallida no es «nadie la ha pegado»',await run(`proximoTraerCompartidas(supabaseClient,'2027-1','TST1001')`)===null);

  console.log('=== Foto del horario: el lector ===');
  chk('no bajó: culpa a la descarga, no a la foto',/No pudimos bajar el lector/.test(run(`textoLectorNoCarga(Error('ocr-no-carga'))`)));
  chk('otro error no se disfraza',run(`textoLectorNoCarga(Error('otro'))`)==='');
  let cerrado=0;
  run(`imagenesParaOcr=async()=>['imagen'];cargarTesseract=async()=>true`);
  ctx.window.Tesseract={createWorker:async()=>({setParameters:async()=>{},recognize:()=>new Promise(()=>{}),terminate:async()=>{cerrado++;}})};
  let como='';const lectura=run(`leerFotoOcr({type:'image/jpeg',size:1000})`).then(()=>{como='bien';},e=>{como=e.message;});
  for(let i=0;i<20;i++)await turno();
  chk('mientras no vence el plazo, sigue esperando',como==='');
  const vencidos=vencer(90000);await lectura;
  chk('90 s sin avanzar: se rinde, lo dice y cierra el lector',vencidos===1&&como==='lector-pegado'&&cerrado===1&&/dejó de avanzar/.test(run(`textoLectorNoCarga(Error('lector-pegado'))`)));

  console.log('=== Calendario de Canvas en la web ===');
  let cortado=false;run('canvasDisponible=()=>false');
  ctx.fetch=(u,o)=>new Promise((_,mal)=>o.signal.addEventListener('abort',()=>{cortado=true;mal(Object.assign(new Error('Aborted'),{name:'AbortError'}));}));
  const pedido=run(`pedirCalendarioCanvas('https://cursos.canvas.uc.cl/feeds/calendars/user_sintetico.ics')`).then(()=>null,e=>e);
  for(let i=0;i<5;i++)await turno();
  vencer(30000);const corte=await pedido;
  chk('un servidor colgado se corta a los 30 s con un aviso en español',cortado&&!!corte&&!/abort/i.test(corte.message));

  console.log('=== Programa en PDF ===');
  run(`lecturasProgramaPedidas.clear()`);
  ctx.fetch=async()=>new Response('no',{status:503});
  await run(`pedirLecturaProgramaPropio('envio')`);
  chk('si la lectura no se alcanzó a pedir, se puede volver a pedir',run(`lecturasProgramaPedidas.has('envio')`)===false);
  ctx.fetch=async()=>new Response('{"estado":"procesando"}',{status:200});
  await run(`pedirLecturaProgramaPropio('envio')`);
  chk('si se pidió bien, no se pide dos veces',run(`lecturasProgramaPedidas.has('envio')`)===true);
})().catch(e=>{console.error(e);fail++;}).finally(()=>{console.log(`\nPASS: ${ok}   FAIL: ${fail}`);if(fail)process.exit(1);});
