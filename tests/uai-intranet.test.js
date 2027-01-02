// Traer todo desde Mi UAI (intranet + Webcursos) en la app: lectores, contrato
// del puente, recorrido y script nativo. Solo datos sintéticos; sin red.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8'),hay=f=>fs.existsSync(path.join(raiz,f));
let ok=0;const check=async(n,fn)=>{await fn();ok++;console.log('  OK   '+n);};

function contexto({plugin=null,nativa=true}={}){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true},toggle(){}},addEventListener(){},appendChild(){},insertBefore(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
  const nodos={};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',registerPlugin:()=>({}),Plugins:plugin?{GradeHubUAI:plugin}:{}};
  const ctx={window,document:{getElementById:id=>nodos[id]||(nodos[id]=el()),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',hash:'',protocol:'capacitor:'},
    setTimeout:f=>{f();return 1;},clearTimeout(){},console,URL,atob:s=>Buffer.from(s,'base64').toString('binary'),Blob,
    currentUser:{id:'00000000-0000-0000-0000-000000000001'}};
  vm.createContext(ctx);
  // En main, Mi UAI va en los bundles diferidos; en ios, en app.js.
  vm.runInContext(['data.js','engine.js','app.js',...['lector-horario.js','hojas.js','herramientas.js'].filter(hay)].map(leer).join('\n'),ctx);
  vm.runInContext(`S.tenant='uai';S.carrera='Ingeniería Comercial';esCuentaProfesor=()=>false;track=()=>{};`,ctx);
  return ctx;
}
const run=(ctx,c)=>vm.runInContext(c,ctx);
const json=v=>JSON.parse(JSON.stringify(v));
const J=JSON.stringify;

const RAMO=(sigla,nombre,periodo,actual,notas=[],base64='')=>({sigla,seccion:'3',nombre,periodo,resultado:'Pendiente',actual,notas,base64});
const N=(d,t,n)=>['01-01-1900',d,t,n];
const RAMOS=[
  RAMO('TST101','CORE: ESCRITURA DE PRUEBA Sección 3','S-SEM. 2027/1',true,[],'JVBERg=='),
  RAMO('TST102','MÉTODOS SINTÉTICOS I','S-SEM. 2027/1',true),
  RAMO('TST201','GESTIÓN DE LA PRUEBA','S-SEM. 2026/2',false,[N('P1','Solemne','5,1363636'),N('P2','Solemne','4'),N('P','Solemne','4,6')],'JVBERg==')
];
const CLASES=[
  {sigla:'TST101',dia:1,modulo:5,tipo:'CÁTEDRA',seccion:'3',horario:'15:00-16:10',sala:'(no definido)'},
  {sigla:'TST101',dia:3,modulo:5,tipo:'CÁTEDRA',seccion:'3',horario:'15:00-16:10',sala:'(no definido)'},
  {sigla:'TST101',dia:5,modulo:1,tipo:'AYUDANTÍA',seccion:'3',horario:'8:15 - 9:25',sala:'101-A'},
  {sigla:'TST102',dia:9,modulo:1,tipo:'CÁTEDRA',seccion:'3',horario:'08:15-09:25',sala:''}
];
const F=(sigla,nombre,nota,cred,res,cat='REGULAR')=>['1',sigla,nombre,nota,cred,'4',res,cat,'1'];
const SEMESTRES=[
  {titulo:'PRIMER Semestre (S-SEM. 2026/1)',filas:[
    F('TST001','INTRODUCCIÓN A LA PRUEBA Sección 2','5,1','6','APROBADO'),F('TST002','MÉTODOS SINTÉTICOS Sección 1','3,4','6','REPROBADO(0)'),
    F('GYM001','EDUCACIÓN FÍSICA I Sección 9','6,8','2','APROBADO','DEPORTE'),F('TST003','INGLÉS Sección 1','0,0','0','EXIMIDO','INGLES')]},
  {titulo:'PRIMER Semestre (S-SEM. 2027/1)',filas:[F('TST101','ESCRITURA DE PRUEBA Sección 3','0,0','6','PENDIENTE')]}
];
const TODO={tipo:'uai',ramos:RAMOS,clases:CLASES,semestres:SEMESTRES};

(async()=>{
await check('solo en la UAI, para estudiantes; sin el plugin se pega desde la intranet',()=>{
  const plugin={abrir:async()=>({cancelado:true})},conPegar=hay('src/app/uai-pegar.js');
  for(const o of [{nativa:false,plugin},{plugin:null}]){
    const c=contexto(o);
    assert.equal(run(c,'uaiDisponible()'),conPegar);
    if(conPegar)assert.equal(run(c,`var _pego=0;abrirPegarUAI=()=>{_pego++;};traerTodoDeUAI();_pego`),1);
  }
  const c=contexto({plugin});
  assert.equal(run(c,'uaiDisponible()'),true);
  assert.equal(run(c,`S.tenant='uc';uaiDisponible()`),false);
  assert.equal(run(c,`S.tenant='uai';esCuentaProfesor=()=>true;uaiDisponible()`),false);
});

await check('Perfil muestra «Traer todo desde Mi UAI», con su ícono, solo con conUAI',()=>{
  const c=contexto(),base={soloProfesor:false,hayRamos:true,conFicha:false,conSesion:true};
  const claves=g=>json(g).flatMap(([,f])=>f.map(x=>x[0]));
  assert.equal(claves(run(c,`gruposPerfil(${J(base)})`)).includes('uai'),false);
  assert.equal(claves(run(c,`gruposPerfil(${J({...base,conUAI:true})})`))[0],'uai');
  assert.match(run(c,`iconoHerramienta('uai')`),/<path/);
});

await check('períodos, nombres y siglas de la intranet',()=>{
  const c=contexto();
  assert.equal(run(c,`periodoUai('PRIMER Semestre (S-SEM. 2026/1)')`),'2026-1');
  assert.equal(run(c,`periodoUai('S-SEM. 2027/2')`),'2027-2');
  assert.equal(run(c,`periodoUai('T-TRIM. 2026/3')`),null);
  assert.equal(run(c,`nombreUai('CORE: ESCRITURA DE PRUEBA Sección 10')`),'Escritura de Prueba');
  assert.equal(run(c,`nombreUai('EDUCACIÓN FÍSICA II')`),'Deporte II');
  assert.equal(run(c,`siglaUai('eco122')`),'ECO122');assert.equal(run(c,`siglaUai('x y')`),'');
  // «&» e «y» son el mismo nombre; un número distinto es otro ramo.
  const cat=J([{nombre:'Datos & Pruebas'},{nombre:'Inglés II'}]);
  assert.equal(run(c,`nombreCatalogoUai('Datos y Pruebas',${cat})`),'Datos & Pruebas');
  assert.equal(run(c,`nombreCatalogoUai('Inglés III',${cat})`),'Inglés III');
  assert.equal(run(c,`ramoCatalogoParaHorario({nombre:'Inglés III',exacto:true},${cat},new Map())`),null);
});

await check('semestres pasados: notas finales, Deporte aparte, sin eximidos ni pendientes',()=>{
  const c=contexto(),r=json(run(c,`leerSemestresUai(${J(SEMESTRES)})`));
  assert.deepEqual(r.filas,[
    {sigla:'TST001',nombre:'Introducción a la Prueba',nota:5.1,creditos:6,periodo:'2026-1'},
    {sigla:'TST002',nombre:'Métodos Sintéticos',nota:3.4,creditos:6,periodo:'2026-1'},
    {sigla:'GYM001',nombre:'Deporte I',nota:6.8,creditos:2,periodo:'2026-1',exclusionPromedio:'educacion_fisica'}]);
  assert.equal(r.omitidos,1);
  assert.deepEqual(json(run(c,`leerSemestresUai([null,{},{titulo:'x',filas:'y'}])`)),{filas:[],omitidos:0,creditos:{}});
  assert.equal(r.creditos['TST101|2027-1'],6,'los del semestre que viene también traen créditos');
});

await check('lo guardado de Deporte no entra al promedio',()=>{
  const c=contexto(),h=`ramosHistorialAvance(leerSemestresUai(${J(SEMESTRES)}).filas)`;
  assert.deepEqual(json(run(c,h)).map(r=>r.exclusionPromedio||''),['','','educacion_fisica']);
  assert.ok(Math.abs(run(c,`gpa(${h})`)-4.25)<0.051,'5,1 y 3,4 con iguales créditos');
});

await check('horario: días juntos, tipo, hora con dos cifras y sin sala inventada',()=>{
  const c=contexto(),h=json(run(c,`horarioUai(${J(CLASES)},'TST101')`));
  assert.deepEqual(h.map(b=>[b.dias,b.inicio,b.fin,b.tipo,b.sala||'']),[
    [['L','W'],'15:00','16:10','Cátedra',''],[['V'],'08:15','09:25','Ayudantía','101-A']]);
  assert.deepEqual(json(run(c,`horarioUai(${J(CLASES)},'TST102')`)),[],'un día imposible no entra');
});

await check('notas parciales: sin promedios ni notas de presentación',()=>{
  const c=contexto(),t=n=>json(run(c,`tareasUai(${J(n)},'TST201').map(t=>[t.name,notaDesdeCanvas(t)?.valor])`));
  assert.deepEqual(t([N('P1','Solemne','5,1363636'),N('P2','Solemne','4'),N('P','Solemne','4,6'),N('NP','Examen','4,8'),N('NPE','Examen','4,8'),N('EX','Examen','6,1')]),
    [['Prueba 1',5.14],['Prueba 2',4],['Examen',6.1]]);
  assert.deepEqual(t([N('CONTROL 1','Control','5'),N('CONTROL 2','Control','6'),N('PROMEDIO DE CONTROLES','Control','5,5'),N('Nota de presentación','Control','5,2')]),
    [['CONTROL 1',5],['CONTROL 2',6]]);
  assert.deepEqual(t([N('Promedio de controles','Control','5,5'),N('Ensayo','Tarea','6')]),[['Promedio de controles',5.5],['Ensayo',6]],'el promedio queda si es lo único');
  assert.deepEqual(t([N('Prueba','Solemne','0'),N('Otra','Solemne','8'),N('Tercera','Solemne','')]),[],'fuera de 1 a 7 no es nota');
  const ids=json(run(c,`tareasUai(${J([N('Ensayo','Tarea','5'),N('Ensayo','Tarea','6')])},'TST201').map(t=>t.id)`));
  assert.equal(new Set(ids).size,2);ids.forEach(i=>assert.match(i,/^\w{1,40}$/));
});

await check('un semestre sin archivar no se mezcla con el que viene',()=>{
  const c=contexto(),r=l=>{const x=json(run(c,`ramosAbiertosUai(${J(RAMOS)},${J(l)})`));return [x.ramos.map(y=>y.sigla),x.despues];};
  assert.deepEqual(r(null),[['TST101','TST102'],null]);
  assert.deepEqual(r('2026-2'),[['TST201'],'2027-1']);
  assert.deepEqual(r('2027-1'),[['TST101','TST102'],null]);
});

await check('el ramo se busca por sigla y, sin ella, por nombre único',()=>{
  const c=contexto(),R=[{id:'a',nombre:'Otro',sigla:'TST101'},{id:'b',nombre:'Gestión de la Prueba'},{id:'d',nombre:'Doble'},{id:'e',nombre:'Doble'}];
  const b=(s,n)=>run(c,`ramoDeUai('${s}','${n}',${J(R)})?.id||''`);
  assert.equal(b('TST101','Lo que sea'),'a');assert.equal(b('TST201','Gestión de la Prueba'),'b');
  assert.equal(b('TST900','Doble'),'');assert.equal(b('TST999','Otro'),'','mismo nombre, otra sigla');
});

await check('el puente: cancelar, errores, otra cuenta o resultados raros no traen nada',async()=>{
  for(const r of [{cancelado:true},null,{tipo:'fen'},{}])
    assert.equal(await run(contexto({plugin:{abrir:async()=>r}}),'traerDeUAI()'),null,J(r));
  assert.equal(await run(contexto({plugin:{abrir:async()=>{throw new Error('x')}}}),'traerDeUAI()'),null);
  const raro=json(await run(contexto({plugin:{abrir:async()=>({tipo:'uai',ramos:'x',webcursos:{cursos:3}})}}),'traerDeUAI()'));
  assert.deepEqual(raro,{ramos:[],clases:[],semestres:[],webcursos:{cursos:[],eventos:[],avisos:[]}});
  let soltar;const c=contexto({plugin:{abrir:()=>new Promise(f=>{soltar=f;})}});
  const espera=run(c,'traerDeUAI()');
  run(c,`currentUser={id:'00000000-0000-0000-0000-000000000002'}`);soltar(TODO);
  assert.equal(await espera,null,'cambió la cuenta');
});

await check('recorrido: resumen, ramos en su semestre, pasados y programas',async()=>{
  const c=contexto({plugin:{abrir:async()=>TODO}});
  run(c,'openModal=()=>{};closeModal=()=>{};showToast=()=>{}');
  await run(c,'traerTodoDeUAI()');
  const html=()=>run(c,`document.getElementById('modal-content').innerHTML`);
  assert.match(html(),/2 ramos/);assert.match(html(),/3 ramos con nota en 1 semestre/);assert.match(html(),/Todavía no guardamos nada/);
  assert.equal(run(c,'S.ramos.length'),0,'nada se guarda antes de confirmar');
  // Paso 1: los ramos van a la revisión del horario, con sigla y sección.
  run(c,`abrirImportarHorarioBuscacursos=()=>{};var _leidos=null;reconocerHorarioBuscacursos=x=>{_leidos=x;};periodoActual=()=>'2026-2';revisarTodoUAI()`);
  assert.deepEqual(json(run(c,'_leidos')).leidos.map(x=>[x.codigo,x.seccion,x.horario.length]),[['TST101',3,2],['TST102',3,0]]);
  assert.equal(run(c,'S.periodoRamos'),'2027-1');
  // Guardado el paso 1, sin notas ni fechas, sigue en los semestres pasados.
  run(c,`S.ramos=[{id:'r1',nombre:'Escritura de Prueba',sigla:'TST101',creditos:null,categorias:[]}];save=()=>{};var _filas=null;revisarFilasAvance=async f=>{_filas=f;};seguirTrasHorarioMiUC()`);
  assert.equal(json(run(c,'_filas')).length,3);
  assert.equal(run(c,'S.ramos[0].creditos'),6);
  run(c,'seguirTrasPasadosUAI()');
  assert.match(html(),/Programas de tus ramos/);
  assert.deepEqual(json(run(c,'loteProgramas.filas')).map(p=>[p.ramoId,p.base64,p.sigla,p.marcado]),[['r1','JVBERg==','TST101',true]]);
});

await check('con 2026-2 abierto propone sus notas y no las repite desde Webcursos',()=>{
  const c=contexto();
  run(c,`S.ramos=[{id:'r9',nombre:'Gestión de la Prueba',sigla:'TST201',categorias:[{id:'c1',nombre:'Pruebas',peso:100,slots:2,notas:[]}]}];
    S.periodoRamos='2026-2';
    prepararTodoUAI({...${J(TODO)},webcursos:{cursos:[{id:7,nombre:'GESTIÓN DE LA PRUEBA Sec.3',corto:'4182-S-TST201-3-2-2026',tabla:'',programas:[]}],eventos:[],avisos:[]}});
    _moodleTodo.cursos[1].conNota=1;emparejarUAI()`);
  assert.deepEqual(json(run(c,'_moodleTodo.cursos')).map(x=>[x.sigla,x.ramoId,x.conNota]),[['TST201','r9',2],['TST201','r9',0]]);
  assert.equal(run(c,'_moodleTodo.despues'),'2027-1');
  const p=json(run(c,'resumenNotasCanvas(_moodleTodo.cursos[0].tareas,S.ramos[0]).propuestas'));
  assert.deepEqual(p.map(x=>x.valor),[5.14,4]);assert.equal(new Set(p.map(x=>x.target).filter(Boolean)).size,2,'cada nota en su casilla');
});

await check('varios programas: un permiso, todos leyéndose, y una falla no frena al resto',async()=>{
  const c=contexto();
  run(c,`S.ramos=['a','b','d','e'].map(id=>({id,nombre:'Ramo '+id,categorias:[]}));enAppNativa=()=>true;esCuentaProfesor=()=>false;
    openModal=()=>{};currentUser={id:'u1'};supabaseClient={rpc:async()=>({data:{estado:'listo',propuesta:{evaluaciones:[{nombre:'X',peso:100}]}}})};
    validarProgramaPdf=async()=>({});var _datos=[];mandarProgramaPdf=async(a,d)=>{_datos.push(d);if(d.ramoId==='b')throw Error('No pudimos subir el PDF.');return d.ramoId==='d'?{duplicado:true}:{id:'p-'+d.ramoId};};
    pedirLecturaProgramaPropio=async id=>id==='p-a'?{estado:'listo',propuesta:{evaluaciones:[{nombre:'X',peso:100}]}}:null;
    var _toasts=[];showToast=x=>_toasts.push(x);
    abrirLoteProgramas(S.ramos.map(r=>({ramoId:r.id,nombre:r.nombre,titulo:'',bajar:async()=>({})})),'uai','x')`);
  assert.equal(run(c,'_datos.length'),0,'nada se sube sin apretar Leer');
  await run(c,'leerLoteProgramas()');
  assert.deepEqual(json(run(c,'loteProgramas.filas')).map(f=>f.estado),['listo','fallo','ya','listo']);
  assert.ok(json(run(c,'_datos')).every(d=>d.autorizaIA===true));
  assert.match(run(c,'_toasts.join()'),/ya están leídos/);
  // Cupo del mes agotado: no sigue subiendo.
  run(c,`_datos=[];mandarProgramaPdf=async(a,d)=>{_datos.push(d);throw Error('Puedes mandar hasta 5 programas al mes.');};loteProgramas=null;
    abrirLoteProgramas(Array.from({length:7},(_,i)=>({ramoId:S.ramos[i%4].id,nombre:'n',titulo:'',bajar:async()=>({})})),'uai','x')`);
  assert.equal(run(c,'loteProgramas.filas.filter(f=>f.marcado).length'),5,'parte marcado lo que cabe en el mes');
  await run(c,'leerLoteProgramas()');
  assert.equal(run(c,'_datos.length'),1);
});

// La versión del navegador vive solo en main.
if(hay('src/app/uai-pegar.js')){
  const MIS=['Ver','Sigla','Sección','Asignatura','Período','Resultado','','TST101','3','CORE: ESCRITURA DE PRUEBA Sección 3','S-SEM. 2027/1','Pendiente','TST102','12','MÉTODOS SINTÉTICOS I','S-SEM. 2027/1','Pendiente'];
  const SIT=['PRIMER Semestre (S-SEM. 2026/1)','Número','Sigla','Asignatura','Nota','Créditos',
    '1','TST001','INTRODUCCIÓN A LA PRUEBA Sección 2','5,1','6','4','APROBADO','REGULAR','1',
    '2','TST002','MÉTODOS SINTÉTICOS Sección 1','3,4','6','4','REPROBADO(0)','REGULAR','1',
    '3','GYM001','EDUCACIÓN FÍSICA I Sección 9','6,8','2','2','APROBADO','DEPORTE','0',
    '4','TST003','INGLÉS Sección 1','0,0','0','0','EXIMIDO','INGLES','0'];
  await check('pegar la intranet: las dos páginas, en texto, dan lo mismo que la app',()=>{
    const c=contexto({nativa:false}),p=x=>json(run(c,`leerPegadoUai(celdasPegadasUai(${J(x)},''))`));
    for(const sep of ['\t','\n']){
      const r=p(['Nombre Inventado','RUT 11.111.111-1',...MIS].join(sep));
      assert.deepEqual(r.ramos.map(x=>[x.sigla,x.seccion,x.nombre,x.actual]),[['TST101','3','CORE: ESCRITURA DE PRUEBA Sección 3',true],['TST102','12','MÉTODOS SINTÉTICOS I',true]]);
      assert.deepEqual(r.semestres,[]);assert.ok(!/Inventado|11\.111/.test(J(r)),'ni nombre ni RUT');
      const s=p(SIT.join(sep));
      assert.deepEqual(s.ramos,[]);
      assert.deepEqual(json(run(c,`leerSemestresUai(${J(s.semestres)})`)).filas,json(run(c,`leerSemestresUai(${J(SEMESTRES.slice(0,1))})`)).filas);
      const ambas=p([...MIS,...SIT].join(sep));
      assert.equal(ambas.ramos.length,2);assert.equal(ambas.semestres[0].filas.length,4);
    }
  });
  await check('pegar otra cosa, o una fila a medias, no inventa ramos',()=>{
    const c=contexto({nativa:false}),p=x=>json(run(c,`leerPegadoUai(celdasPegadasUai(${J(x)},''))`));
    for(const x of ['','hola','TST101\tTST102\t3','TST001\tPrueba\t5,1\t6\t4\tAPROBADO',SIT.slice(0,1).concat('TST001','Prueba','5,1','APROBADO').join('\t')])
      assert.deepEqual(p(x),{ramos:[],semestres:[]},x);
    const viejos=p(['TST101','3','Uno','S-SEM. 2026/2','x','TST102','3','Dos','S-SEM. 2027/1','x'].join('\t'));
    assert.deepEqual(viejos.ramos.map(x=>x.actual),[false,true]);
  });
  await check('lo pegado sigue la misma revisión y no toca nada antes',()=>{
    const c=contexto({nativa:false});
    run(c,`openModal=()=>{};prepararTodoUAI({...leerPegadoUai(${J([...MIS,...SIT])}),clases:[],webcursos:{cursos:[],eventos:[],avisos:[]}});pintarResumenUAI()`);
    const html=run(c,`document.getElementById('modal-content').innerHTML`);
    assert.match(html,/2 ramos/);assert.match(html,/3 ramos con nota en 1 semestre/);assert.equal(run(c,'S.ramos.length'),0);
  });
}

const SWIFT='ios/App/App/UAIPlugin.swift',JAVA='android/app/src/main/java/cl/gradehub/app/GradeHubUAI.java';
if(hay(SWIFT))await check('Webcursos se lee solo tras entrar y no queda esperando sin fin',()=>{
  const s=fs.readFileSync(path.join(__dirname,'../ios/App/App/UAIPlugin.swift'),'utf8');
  assert.match(s,/vigilarWebcursos\(\)/);assert.match(s,/haySesionWebcursos/);assert.match(s,/fallosWebcursos < 4/);
  assert.match(s,/mostrarVelo\("Leyendo las fechas y avisos de Webcursos/,'la espera se ve');
});

if(hay(SWIFT))await check('plugin de iPhone: script fijo, solo lee en la UAI y queda registrado',()=>{
  const swift=leer('ios/App/App/UAIPlugin.swift');
  const a=(/static let lector = #"{3}\n([\s\S]*?)\n"{3}#/.exec(swift)||[])[1];
  assert.ok(a&&a.length>1000);
  assert.ok(!a.includes('\\'),'sin barras invertidas');
  assert.ok(!/"{3}/.test(a));assert.ok(!/https?:/.test(a),'nada sale a otro sitio');
  assert.doesNotThrow(()=>new vm.Script('(async function(){\n'+a+'\n})'));
  assert.match(swift,/GradeHubMoodlePlugin\.almacen\(\)/);
  assert.match(swift,/hasPrefix\("\/account"\)/);
  assert.match(leer('ios/App/App/MainViewController.swift'),/registerPluginInstance\(GradeHubUAIPlugin\(\)\)/);
  const pbx=leer('ios/App/App.xcodeproj/project.pbxproj');
  assert.equal((pbx.match(/UAIPlugin\.swift/g)||[]).length,6);
  // Con un identificador repetido, Xcode se queda con el otro archivo y no compila.
  const ids=[...pbx.matchAll(/^\t\t([0-9A-F]{24}) .*= \{isa = PBX(?:BuildFile|FileReference)/gm)].map(m=>m[1]);
  assert.ok(ids.length>50);assert.equal(new Set(ids).size,ids.length,'identificadores del proyecto sin repetir');
});

await check('plugin de Android: mismo lector que iPhone, solo lee en la UAI y queda registrado',()=>{
  const java=leer(JAVA),lector=(/static final String LECTOR = "{3}\n([\s\S]*?)\n"{3};/.exec(java)||[])[1];
  assert.ok(lector&&lector.length>1000);
  assert.ok(!lector.includes('\\'));assert.ok(!/https?:/.test(lector),'nada sale a otro sitio');
  assert.doesNotThrow(()=>new vm.Script('(async function(){\n'+lector+'\n})'));
  const sesion=/HAY_SESION_WEBCURSOS = "([^"]+)"/.exec(java)[1];
  if(hay(SWIFT)){
    const swift=leer(SWIFT);
    assert.equal(lector,/static let lector = #"{3}\n([\s\S]*?)\n"{3}#/.exec(swift)[1]);
    assert.equal(sesion,/haySesionWebcursos = "([^"]+)"/.exec(swift)[1]);
  }
  assert.match(java,/startsWith\("\/account"\)/,'la página de entrada no se lee');
  assert.match(java,/"https:\/\/intranet\.uai\.cl\/Account\/SignIn"/);
  assert.match(java,/fallos >= FALLOS_MAX/,'no reintenta sin fin');
  assert.match(java,/onRenderProcessGone/);
  assert.match(leer('android/app/src/main/java/cl/gradehub/app/MainActivity.java'),/registerPlugin\(GradeHubUAI\.class\)/);
});

console.log(`\n${ok} pruebas OK`);
})().catch(e=>{console.error(e);process.exit(1);});
