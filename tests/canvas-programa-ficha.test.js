// Canvas UC · ofrecer el PDF del programa antes de abrir el formulario de
// subida (Lucas 15-12). Datos sintéticos: ningún curso ni archivo real.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ids=new Map();
function nodo(id){if(ids.has(id))return ids.get(id);const n={isConnected:true,innerHTML:'',outerHTML:'',textContent:'',value:'',disabled:false,
  style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},querySelector(){return nodo('query')},closest(){return nodo('hoja')},firstElementChild:{style:{}},dataset:{}};
  ids.set(id,n);return n;}
let conexion={conectado:true,pdfOriginal:true},cursos=[],archivos=[],llamadas=[];
const plugin={
  estado:async()=>{llamadas.push('estado');return conexion;},
  get:async({path})=>{llamadas.push(path);return {data:path==='courses'?cursos:{}};},
  archivosCurso:async({curso})=>{llamadas.push('archivos:'+curso);return {data:archivos};},
  leerArchivo:async()=>{throw Error('no debe descargar nada al ofrecer');}};
const ctx={getComputedStyle:()=>({transitionDuration:'0s'}),console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
  Capacitor:{isNativePlatform:()=>true,Plugins:{GradeHubCanvas:plugin}}},
  document:{getElementById:nodo,createElement:()=>nodo('nuevo'),addEventListener(){},documentElement:nodo('html'),body:nodo('body'),querySelector:()=>nodo('query'),querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const curso=(id,codigo,termino)=>({id,course_code:codigo,name:'Curso sintético',term:{name:termino}});
const ofrecer=async()=>{run('programaCanvasFicha.clear()');return JSON.parse(JSON.stringify(await run("programaCanvasDelRamo(S.ramos[0])")));};

(async()=>{
  ctx.currentUser={id:'00000000-0000-0000-0000-000000000001'};
  run("S.tenant='uc';S.tipoCuenta='estudiante';S.ramos=[{id:'r',nombre:'Ramo sintético',sigla:'SIN1000',seccion:2,periodo:'2026-2',categorias:[]}]");
  cursos=[curso(41,'SIN1000-1','2026 Segundo Semestre'),curso(42,'SIN1000-2','2026 Segundo Semestre'),curso(43,'SIN1000-2','2026 Primer Semestre')];
  archivos=[{id:7,nombre:'Pauta de corrección I1.pdf',tipo:'pdf',tamano:1000},{id:8,nombre:'Programa SIN1000 2026-2.pdf',tipo:'pdf',tamano:200000}];

  // Encuentra el PDF del programa en el curso de su sección y período, sin descargarlo.
  assert.deepEqual(await ofrecer(),{nombre:'Programa SIN1000 2026-2.pdf',cantidad:1});
  assert.ok(llamadas.includes('archivos:42'),'pide los archivos del curso de la sección 2 de 2026-2');
  assert.ok(!llamadas.includes('archivos:41')&&!llamadas.includes('archivos:43'));

  // Cache: la segunda vez no vuelve a preguntarle a Canvas.
  llamadas=[];run('programaCanvasFicha.clear()');
  await run('programaCanvasDelRamo(S.ramos[0])');const primeras=llamadas.length;
  await run('programaCanvasDelRamo(S.ramos[0])');
  assert.equal(llamadas.length,primeras,'una respuesta por ramo dentro de los 10 minutos');

  // Sin PDF con «programa» en el nombre, no se ofrece nada.
  archivos=[{id:9,nombre:'Calendario.pdf',tipo:'pdf',tamano:1000},{id:10,nombre:'Programa.docx',tipo:'docx',tamano:1000}];
  assert.equal(await ofrecer(),null);
  // Un PDF demasiado grande para el lector tampoco.
  archivos=[{id:11,nombre:'Programa.pdf',tipo:'pdf',tamano:11*1024*1024}];
  assert.equal(await ofrecer(),null);
  archivos=[{id:8,nombre:'Programa.pdf',tipo:'pdf',tamano:1000}];

  // App vieja sin PDF original, o Canvas desconectado: nada.
  conexion={conectado:true};assert.equal(await ofrecer(),null);
  conexion={conectado:false,pdfOriginal:true};assert.equal(await ofrecer(),null);
  conexion={conectado:true,pdfOriginal:true};

  // Sección ambigua: dos cursos del período y el ramo sin sección.
  run('S.ramos[0].seccion=null');
  assert.equal(await ofrecer(),null,'con dos secciones posibles no adivina');
  cursos=[curso(42,'SIN1000-2','2026 Segundo Semestre')];
  assert.equal((await ofrecer()).nombre,'Programa.pdf','con una sola sección la toma');

  // Errores de Canvas no rompen la ficha.
  const getReal=plugin.get;plugin.get=async()=>{throw Error('sin red');};
  assert.equal(await ofrecer(),null);plugin.get=getReal;

  // Otra U, ramo de otra U, cuenta de profesor o web: no se consulta Canvas.
  run("S.ramos[0].origen={tenant:'uandes'}");llamadas=[];
  assert.equal(await ofrecer(),null);assert.equal(llamadas.length,0);
  run('delete S.ramos[0].origen');
  run("S.tenant='udd'");assert.equal(await ofrecer(),null);run("S.tenant='uc'");
  run("S.ramos[0].sigla=''");run("S.ramos[0].nombre=''");assert.equal(await ofrecer(),null);

  // Editor: si el texto no trajo porcentajes, ofrece el lector con el PDF.
  run("S.ramos[0].nombre='Ramo sintético';S.ramos[0].sigla='SIN1000';currentRamoId='r';pautaDraft=[]");
  assert.equal(run("ofreceLectorDesdeEditorCanvas(S.ramos[0],{estado:'sin_pesos'})"),true);
  assert.equal(run("ofreceLectorDesdeEditorCanvas(S.ramos[0],{estado:'propuesta'})"),false);
  assert.equal(run("ofreceLectorDesdeEditorCanvas(S.ramos[0],{estado:'otro_ramo'})"),false);
  run("pautaDraft=[{nombre:'Examen',peso:100}]");
  assert.equal(run("ofreceLectorDesdeEditorCanvas(S.ramos[0],{estado:'sin_pesos'})"),false,'no tapa lo que ya escribió');
  console.log('OK Canvas programa en la ficha: ofrece el PDF de su sección sin descargarlo y respeta los límites del lector');
})().catch(e=>{console.error(e);process.exit(1)});
