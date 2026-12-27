// Traer todo desde la FEN (Docencia Web + Registro Curricular) en la app:
// lectores, contrato del puente y scripts nativos. Solo datos sintéticos;
// sin red, sin cuentas ni claves.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0;const check=async(n,fn)=>{await fn();ok++;console.log('  OK   '+n);};

function contexto({plugin=null,nativa=true}={}){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true},toggle(){}},addEventListener(){},appendChild(){},insertBefore(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
  const nodos={};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',registerPlugin:()=>({}),Plugins:plugin?{GradeHubFEN:plugin}:{}};
  const ctx={window,document:{getElementById:id=>nodos[id]||(nodos[id]=el()),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',hash:'',protocol:'capacitor:'},
    setTimeout:f=>{f();return 1;},clearTimeout(){},console,URL,atob:s=>Buffer.from(s,'base64').toString('binary'),Blob,
    currentUser:{id:'00000000-0000-0000-0000-000000000001'}};
  vm.createContext(ctx);
  vm.runInContext(['data.js','engine.js','app.js','herramientas.js'].map(leer).join('\n'),ctx);
  vm.runInContext(`S.tenant='fen';S.carrera='Ingeniería Comercial';esCuentaProfesor=()=>false;track=()=>{};`,ctx);
  return ctx;
}
const run=(ctx,c)=>vm.runInContext(c,ctx);
const json=v=>JSON.parse(JSON.stringify(v));

// Filas como las devuelve el script de Registro Curricular › Notas.
const NOTAS=[
  ['Cátedra','Nombre','Situación','Nota','UD','Categoría','Tipo','Extrac.','Profesor(es)'],
  ['Otoño 2026'],
  ['TST1001/00','RAMO RECONOCIDO I','APROBADA','','2','RECONOCIDA','O','',''],
  ['TST1005/04','INTRODUCCIÓN A LA PRUEBA','APROBADA','5,1','6','CURSADA','O','','Docente Sintético'],
  ['TST1010/01','MÉTODOS SINTÉTICOS I','REPROBADA','3,4','6','CURSADA','O','','Docente Sintético'],
  ['Primavera 2026'],
  ['TST2005/06','GESTIÓN DE LA PRUEBA','APROBADA','6,2','6','CURSADA','O','','Docente Sintético'],
  ['TST2005/06','GESTIÓN DE LA PRUEBA','APROBADA','6,2','6','CURSADA','O','','Docente Sintético'],
  ['TST3506/11','INGLÉS IV','APROBADA','5.8','4','CURSADA','O','',''],
  ['Verano 2027'],
  ['TST4000/01','RAMO EN CURSO','INSCRITA','','6','CURSADA','O','','']
];
// Cursos como los devuelve el script de Docencia Web › Mis Cursos.
const CURSOS=[
  {catedra:'ENTST2005',seccion:'06',periodo:'20262',texto:'ENTST2005/06 - Primavera 2026 GESTIÓN DE LA PRUEBA CAT: Lun, Mie 15:30 - 16:50 H-107 AYU: Vie 17:00 - 18:20 H-309 Pregrado ALUMNO VIGENTE'},
  {catedra:'ENTST3506',seccion:'11',periodo:'20262',texto:'ENTST3506/11 - Primavera 2026 INGLÉS IV CAT: Mar, Jue 8:30 - 9:50 P-307 Pregrado 7 Aviso/Descarga ALUMNO VIGENTE'},
  {catedra:'ENTST3506',seccion:'11',periodo:'20262',texto:'repetido'},
  {catedra:'',seccion:'',periodo:'',texto:'Sin sigla'}
];
const SOLEMNES=[
  [['Solemnes','Fecha','Hora','Código','Cátedra','Profesor','Sala'],
   ['MARTES 22 SEP 2099','12:00 - 15:00 HRS.','ENTST2005/06','ALUMNO - GESTIÓN DE LA PRUEBA','DOCENTE','Informada por coordinación'],
   ['LUNES 2 NOV 2099','8:30 - 11:30 HRS.','ENTST2005/06','ALUMNO - GESTIÓN DE LA PRUEBA','DOCENTE','H-201'],
   ['LUNES 21 SEP 2020','12:00 - 15:00 HRS.','ENTST3506/11','ALUMNO - INGLÉS IV','DOCENTE','H-101']],
  [['Exámenes','Fecha','Hora','Código','Cátedra','Profesor','Sala'],
   ['VIERNES 4 DIC 2099','09:00 - 12:00 HRS.','ENTST2005/06','ALUMNO - GESTIÓN DE LA PRUEBA','DOCENTE','pendiente por programar']]
];

(async()=>{
await check('solo en la app, en la FEN, para estudiantes de carreras FEN',()=>{
  const plugin={abrir:async()=>({cancelado:true})};
  assert.equal(run(contexto({nativa:false,plugin}),'fenDocenciaDisponible()'),false,'la web no lo ofrece');
  assert.equal(run(contexto({plugin:null}),'fenDocenciaDisponible()'),false,'un binario sin el plugin no lo ofrece');
  const c=contexto({plugin});
  assert.equal(run(c,'fenDocenciaDisponible()'),true);
  run(c,`S.carrera='UCH-sintetica'`);assert.equal(run(c,'fenDocenciaDisponible()'),false,'otra facultad de la UChile no');
  run(c,`S.carrera='Ingeniería Comercial';S.tenant='uc'`);assert.equal(run(c,'fenDocenciaDisponible()'),false,'otra U no');
  run(c,`S.tenant='fen';esCuentaProfesor=()=>true`);assert.equal(run(c,'fenDocenciaDisponible()'),false,'cuenta de profe no');
});

await check('Perfil muestra «Traer todo desde la FEN» solo con conFEN',()=>{
  const c=contexto();
  const claves=g=>json(g).flatMap(([,f])=>f.map(x=>x[0]));
  const base={soloProfesor:false,hayRamos:true,conFicha:false,conSesion:true};
  assert.equal(claves(run(c,`gruposPerfil(${JSON.stringify(base)})`)).includes('fen'),false);
  assert.equal(claves(run(c,`gruposPerfil(${JSON.stringify({...base,conFEN:true})})`))[0],'fen');
});

await check('Registro Curricular: semestres con nota final y créditos',()=>{
  const c=contexto();
  const r=json(run(c,`leerNotasFen(${JSON.stringify(NOTAS)})`));
  assert.deepEqual(r.filas,[
    {sigla:'TST1005',nombre:'Introducción a la Prueba',nota:5.1,creditos:6,periodo:'2026-1'},
    {sigla:'TST1010',nombre:'Métodos Sintéticos I',nota:3.4,creditos:6,periodo:'2026-1'},
    {sigla:'TST2005',nombre:'Gestión de la Prueba',nota:6.2,creditos:6,periodo:'2026-2'},
    {sigla:'TST3506',nombre:'Inglés IV',nota:5.8,creditos:4,periodo:'2026-2'}
  ]);
  assert.equal(r.omitidos,2,'reconocido sin nota e inscrito sin nota');
  assert.deepEqual(json(run(c,`leerNotasFen(null)`)),{filas:[],omitidos:0});
  assert.deepEqual(json(run(c,`leerNotasFen([['x'],'y',[1,2]])`)).filas,[]);
});

await check('Docencia Web: ramos con sección y horario con horas exactas',()=>{
  const c=contexto();
  const r=json(run(c,`leerCursosFen(${JSON.stringify(CURSOS)})`));
  assert.equal(r.length,2);
  const g=r.find(x=>x.codigo==='TST2005');
  assert.equal(g.nombre,'Gestión de la Prueba');assert.equal(g.seccion,6);assert.equal(g.codigoVeces,2);
  assert.deepEqual(g.horario.map(b=>[b.dias,b.inicio,b.fin,b.tipo,b.sala]),[
    [['L','W'],'15:30','16:50','Cátedra','H-107'],[['V'],'17:00','18:20','Ayudantía','H-309']]);
  const i=r.find(x=>x.codigo==='TST3506');
  assert.deepEqual(i.horario.map(b=>[b.dias,b.inicio,b.fin,b.sala]),[[['M','J'],'08:30','09:50','P-307']],'sin «Pregrado» en la sala');
});

await check('Solemnes y exámenes: fecha, hora y número por ramo',()=>{
  const c=contexto();
  const r=json(run(c,`leerSolemnesFen(${JSON.stringify(SOLEMNES)})`));
  assert.deepEqual(r.map(e=>[e.nombre,e.sigla,e.fecha,e.hora,e.sala]),[
    ['Solemne 1','TST3506','2020-09-21','12:00','H-101'],
    ['Solemne 1','TST2005','2099-09-22','12:00',''],
    ['Solemne 2','TST2005','2099-11-02','08:30','H-201'],
    ['Examen','TST2005','2099-12-04','09:00','']
  ]);
});

await check('una solemne repetida no corre la numeración; una fecha imposible no entra',()=>{
  const c=contexto();
  const fila=(f,h,sala)=>[f,h,'ENTST2005/06','ALUMNO - GESTIÓN DE LA PRUEBA','DOCENTE',sala];
  const tablas=[[['Solemnes','Fecha','Hora','Código','Cátedra','Profesor','Sala'],
    fila('MARTES 22 SEP 2099','12:00 - 15:00 HRS.','H-101'),fila('MARTES 22 SEP 2099','12:00 - 15:00 HRS.','H-101'),
    fila('JUEVES 31 SEP 2099','12:00 - 15:00 HRS.',''),fila('LUNES 2 NOV 2099','8:30 - 11:30 HRS.','H-201')]];
  const r=json(run(c,`leerSolemnesFen(${JSON.stringify(tablas)})`));
  assert.deepEqual(r.map(e=>[e.nombre,e.fecha]),[['Solemne 1','2099-09-22'],['Solemne 2','2099-11-02']]);
});

await check('una nota sobre 7 no se importa',()=>{
  const c=contexto();
  const r=json(run(c,`leerNotasFen(${JSON.stringify([['Otoño 2026'],['TST1005/04','RAMO SINTÉTICO','APROBADA','7,5','6','CURSADA','O','','']])})`));
  assert.deepEqual(r,{filas:[],omitidos:1});
});

await check('las fechas caen en la evaluación del mismo nombre; lo pasado no',()=>{
  const c=contexto();
  run(c,`S.ramos=[{id:'r1',nombre:'Gestión de la Prueba',sigla:'TST2005',categorias:[
    {id:'c1',nombre:'Solemnes',peso:60,notas:[{id:'n1',nombre:'Solemne 1',peso:1},{id:'n2',nombre:'Solemne 2',peso:1,fecha:'2099-01-01'}]},
    {id:'c2',nombre:'Examen',peso:40,notas:[]}]},
    {id:'r2',nombre:'Inglés IV',sigla:'TST3506',categorias:[{id:'c3',nombre:'Solemne 1',peso:100,notas:[]}]}];`);
  const p=json(run(c,`propuestasFechasFen(leerSolemnesFen(${JSON.stringify(SOLEMNES)}),'2026-12-16')`));
  assert.deepEqual(p.map(x=>[x.titulo,x.fecha,x.hora,x.target]),[
    ['Solemne 1 · Gestión de la Prueba','2099-09-22','12:00','r1|c1|n1'],
    ['Examen · Gestión de la Prueba','2099-12-04','09:00','r1|c2|']
  ],'la Solemne 2 ya tenía fecha y la de Inglés ya pasó');
  assert.equal(p[0].origen,'fen');
});

await check('programas: solo PDF de ramos sin ponderaciones',()=>{
  const c=contexto();
  run(c,`S.ramos=[{id:'r1',nombre:'Gestión de la Prueba',sigla:'TST2005',categorias:[]},{id:'r2',nombre:'Inglés IV',sigla:'TST3506',categorias:[{id:'c',nombre:'Prueba',peso:100,notas:[]}]}];`);
  const p=json(run(c,`programasFen([{catedra:'ENTST2005',seccion:'06',base64:'JVBERg=='},{catedra:'ENTST2005',seccion:'06',base64:'JVBERg=='},{catedra:'ENTST3506',seccion:'11',base64:'JVBERg=='},{catedra:'ENTST9999',seccion:'01',base64:'JVBERg=='},{catedra:'ENTST2005',seccion:'06'}])`));
  assert.deepEqual(p.map(x=>[x.ramoId,x.sigla]),[['r1','TST2005']]);
});

await check('el puente: cancelar, errores o resultados raros no traen nada',async()=>{
  for(const r of [{cancelado:true},null,{tipo:'texto',texto:'x'}]){
    const c=contexto({plugin:{abrir:async()=>r}});
    assert.equal(await run(c,'traerDeFEN()'),null,JSON.stringify(r));
  }
  // Entró y no había nada que leer: el resumen lo dice, con el detalle para soporte.
  for(const r of [{tipo:'fen'},{tipo:'fen',cursos:'x',notas:{},pasos:7}]){
    const c=contexto({plugin:{abrir:async()=>r}});
    assert.deepEqual(json(await run(c,'traerDeFEN()')),{cursos:[],solemnes:[],notas:[],programas:[],pasos:''},JSON.stringify(r));
  }
  const c=contexto({plugin:{abrir:async()=>{throw new Error('Ya está abierto')}}});
  assert.equal(await run(c,'traerDeFEN()'),null);
  const pedidos=[];const d=contexto({plugin:{abrir:async a=>{pedidos.push(a);return {tipo:'fen',cursos:CURSOS,solemnes:[],notas:NOTAS,programas:[]}}}});
  run(d,`getComputedStyle=()=>({backgroundColor:'rgb(1, 2, 3)',color:'rgb(4, 5, 6)'})`);
  const t=json(await run(d,'traerDeFEN()'));
  assert.ok(Object.keys(pedidos[0]).every(k=>['color','colorTexto'].includes(k)),'solo el color del tema: la web no elige URL ni script');
  assert.equal(t.cursos.length,4);assert.equal(t.notas.length,NOTAS.length);
});

await check('si cambia la cuenta mientras Docencia Web está abierto, se descarta',async()=>{
  let fin;const c=contexto({plugin:{abrir:()=>new Promise(r=>fin=r)}});
  const p=run(c,'traerDeFEN()');
  c.currentUser={id:'00000000-0000-0000-0000-000000000002'};
  fin({tipo:'fen',cursos:CURSOS,solemnes:[],notas:[],programas:[]});
  assert.equal(await p,null);
});

// Lo que trajo la FEN, sin tocar la pantalla. La fecha de hoy se fija acá.
const leerTodo=(c,hoy,extra='')=>{
  c.HOY=hoy;
  run(c,`__D=Date;Date=class extends __D{constructor(...a){a.length?super(...a):super(HOY);}static now(){return +new __D(HOY);}};${extra}`);
  return json(run(c,`leerTodoFEN(${JSON.stringify({cursos:CURSOS,solemnes:SOLEMNES.map(t=>t.filter(f=>!/2099/.test(f[0]))),notas:NOTAS.slice(0,-2),programas:[],pasos:'x'})})`));
};
await check('semestre con finales publicadas y sin exámenes: va entero a los pasados',()=>{
  const t=leerTodo(contexto(),'2026-12-26T15:00:00Z',`S.ramos=[];S.historial=[];`);
  assert.equal(t.periodo,'2026-2');assert.equal(t.cerrado,true);assert.deepEqual(t.ramos,[]);
  assert.deepEqual(t.resumen.cerrado,{label:'2026-2',ramos:2,conNota:2});assert.equal(t.resumen.pasados,2);
});
await check('en medio del semestre los ramos van a Inicio',()=>{
  const t=leerTodo(contexto(),'2026-10-14T15:00:00Z',`S.ramos=[];S.historial=[];`);
  assert.equal(t.cerrado,false);assert.deepEqual(t.ramos.map(r=>r.codigo),['TST2005','TST3506']);
});
await check('con un examen por delante el semestre no está cerrado',()=>{
  const c=contexto();leerTodo(c,'2026-12-26T15:00:00Z',`S.ramos=[];S.historial=[];`);
  const t=json(run(c,`leerTodoFEN(${JSON.stringify({cursos:CURSOS,solemnes:SOLEMNES,notas:NOTAS,programas:[],pasos:''})})`));
  assert.equal(t.cerrado,false);assert.equal(t.evaluaciones.length,3);
});
await check('lo que falta publicar queda sin nota; lo reconocido o retirado no espera ninguna',()=>{
  const c=contexto();leerTodo(c,'2026-12-26T15:00:00Z',`S.ramos=[];S.historial=[];`);
  const sin=(situacion)=>json(run(c,`leerTodoFEN(${JSON.stringify({cursos:CURSOS,solemnes:[],programas:[],pasos:'',
    notas:[['Primavera 2026'],NOTAS[6],['TST3506/11','INGLÉS IV',situacion,'','4','','O','','']]})})`)).filas.filter(f=>f.sinNota).map(f=>[f.sigla,f.nombre]);
  assert.deepEqual(sin('INSCRITA'),[['TST3506','Inglés IV']]);
  assert.deepEqual(sin('RETIRADA'),[]);assert.deepEqual(sin('APROBADA'),[]);
});
await check('con ramos en Inicio, los de otro semestre no se mezclan',()=>{
  const c=contexto();leerTodo(c,'2026-12-26T15:00:00Z',`S.historial=[];S.ramos=[{id:'r1',nombre:'Gestión de la Prueba',sigla:'TST2005',categorias:[]}];S.periodoRamos='2026-2';`);
  const cursos=CURSOS.concat({catedra:'ENTST7001',seccion:'1',periodo:'20271',texto:'ENTST7001/01 - Otoño 2027 RAMO QUE VIENE CAT: Lun 8:30 - 9:50 P-1'});
  const t=json(run(c,`leerTodoFEN(${JSON.stringify({cursos,solemnes:[],notas:[],programas:[],pasos:''})})`));
  assert.equal(t.periodo,'2026-2');assert.deepEqual(t.siglas,['TST2005','TST3506']);assert.equal(t.resumen.otros,1);
});
await check('«Guardar todo» sigue si una parte falla y se detiene si cierran la hoja',async()=>{
  const preparar=hoja=>{const c=contexto();
    run(c,`var pasos=[],fin=0;openModal=()=>{};pintarFinFEN=()=>{fin++;};console={error(){}};
      _fenTodo={ramos:[1],evaluaciones:[1],filas:[1],programas:[]};
      GUARDAR_PASO_FEN.semestre=async()=>{pasos.push('semestre');throw new Error('sin red');};
      GUARDAR_PASO_FEN.fechas=async()=>{pasos.push('fechas');return ${hoja};};
      GUARDAR_PASO_FEN.pasados=async()=>{pasos.push('pasados');return 'guardado';};`);return c;};
  let c=preparar("'aldia'");await run(c,'guardarTodoFEN()');
  assert.deepEqual(json(run(c,'pasos')),['semestre','fechas','pasados']);
  assert.deepEqual(json(run(c,'_fenTodo.hecho')),{semestre:'fallo',fechas:'aldia',pasados:'guardado'});assert.equal(run(c,'fin'),1);
  c=preparar('null');await run(c,'guardarTodoFEN()');
  assert.deepEqual(json(run(c,'pasos')),['semestre','fechas']);assert.equal(run(c,'_fenTodo'),null);assert.equal(run(c,'fin'),0);assert.equal(run(c,'_fenGuardando'),false);
});
await check('el detalle avanza, se salta lo vacío y «Volver» no rebota',()=>{
  const c=contexto();
  run(c,`var vistos=[],fin=0;openModal=()=>{};pintarFinFEN=()=>{fin++;_fenFlujo=null;};sellarPeriodoDeMiUC=()=>{};
    _fenTodo={ramos:[1],evaluaciones:[1],filas:[1],programas:[],resumen:{}};pintarResumenFEN=()=>vistos.push('resumen');
    ABRIR_PASO_FEN.semestre=()=>{vistos.push('s');return true;};ABRIR_PASO_FEN.fechas=()=>false;ABRIR_PASO_FEN.pasados=()=>{vistos.push('p');return true;};`);
  run(c,'revisarTodoFEN()');assert.equal(run(c,'seguirImportacionFen()'),true);
  assert.deepEqual(json(run(c,'vistos')),['s','p']);
  run(c,'volverPasoFEN()');run(c,'volverPasoFEN()');assert.deepEqual(json(run(c,'vistos')),['s','p','s','resumen']);
  run(c,`revisarTodoFEN();seguirPasoFEN();seguirPasoFEN()`);assert.equal(run(c,'fin'),1);
  assert.deepEqual(json(run(c,'_fenTodo.hecho')),{semestre:'saltado',fechas:'aldia',pasados:'saltado'});
  assert.equal(run(c,'seguirImportacionFen()'),false,'sin importación no hace nada');
});

await check('si la página de notas no responde se dice, y no pasa por «no tienes»',()=>{
  const c=contexto(),leer1=pasos=>json(run(c,`leerTodoFEN(${JSON.stringify({cursos:CURSOS,solemnes:[],notas:[],programas:[],pasos})})`)).sinLeer;
  assert.equal(leer1('docencia:ok > registro:error'),true);
  assert.equal(leer1('docencia:ok > registro:error-inicio > registro:ok'),false);
  assert.equal(leer1('docencia:ok > registro:vacio-inicio > red'),true);
  assert.equal(leer1('docencia:ok > registro:vacio'),false);assert.equal(leer1(''),false,'una app anterior no manda los pasos');
});
await check('las notas: usa la tabla abierta y, si la página falla, pasa por el inicio',async()=>{
  const cuerpo=/static let scriptRegistro = #"""\n([\s\S]*?)\n"""#/.exec(leer('ios/App/App/FENPlugin.swift'))[1];
  const fila={children:[]},conTabla={querySelector:q=>q==='#tHistorialAlumno'?{querySelectorAll:()=>[fila]}:null,querySelectorAll:()=>[]};
  const sinTabla={querySelector:()=>null,querySelectorAll:()=>[]},entrada={querySelector:q=>/ValidaAcceso/.test(q)?{}:null,querySelectorAll:()=>[]};
  const correr=async(abierta,respuestas)=>{
    const pedidos=[],docs=[];
    const f=new (Object.getPrototypeOf(async function(){}).constructor)('document','location','fetch','DOMParser',cuerpo);
    const r=await f(abierta,{origin:'https://registro.test'},async u=>{pedidos.push(u);const x=respuestas.shift();docs.push(x.doc);return {ok:x.s===200,status:x.s,text:async()=>''};},
      class{parseFromString(){return docs[docs.length-1];}});
    return [r.estado,r.forma,pedidos];
  };
  const N='/SecretariaEstudios/MisNotas';
  assert.deepEqual(await correr(conTabla,[]),['ok','notas:abierta',[]]);
  assert.deepEqual(await correr(sinTabla,[{s:500},{s:200,doc:sinTabla},{s:200,doc:conTabla}]),['ok','notas:500,200,200',[N,'/',N]]);
  assert.deepEqual((await correr(sinTabla,[{s:500},{s:200,doc:sinTabla},{s:500}])).slice(0,2),['error','notas:500,200,500']);
  assert.equal((await correr(sinTabla,[{s:500},{s:200,doc:entrada},{s:500}]))[0],'login');
  assert.equal((await correr(sinTabla,[{s:200,doc:entrada},{s:200,doc:entrada},{s:200,doc:entrada}]))[0],'login');
  assert.equal((await correr(sinTabla,[{s:200,doc:sinTabla},{s:200,doc:sinTabla},{s:200,doc:sinTabla}]))[0],'vacio');
});

await check('la clave solo se escribe en el formulario de la FEN, una vez, y no se guarda',()=>{
  const swift=leer('ios/App/App/FENPlugin.swift'),login=/static let scriptLogin = #"""\n([\s\S]*?)\n"""#/.exec(swift)[1];
  assert.doesNotThrow(()=>new vm.Script('(async function(usuario,clave,enviar){\n'+login+'\n})'));
  assert.match(login,/u\.protocol==='https:'&&u\.host===location\.host&&\['docenciaweb\.fen\.uchile\.cl','registrocurricular\.fen\.uchile\.cl'\]\.includes\(u\.host\)/);
  assert.match(swift,/estado == "login" && !self\.enviadoAlRegistro/,'en Registro Curricular se entra una sola vez');
  assert.match(login,/form\[action\*="ValidaAcceso"\]/);
  // Clave mala (Lucas, 26-12-2026): se avisa sobre los campos y el segundo
  // intento parte sin la sesión rechazada.
  assert.match(swift,/\[cabeza, cajaError, tarjetaCampos/);
  assert.match(swift,/guard repite else \{ partir\(\); return \}[\s\S]{0,60}stopLoading\(\)\s*almacen\.removeData/);
  assert.ok(!/fetch|XMLHttp|localStorage|console/.test(login));
  assert.ok(!/UserDefaults|Keychain|SecItem|print\(|NSLog/.test(swift));
  // Todas las páginas traen un campo de clave oculto (Código de Ética): el
  // inicio de sesión se reconoce por su formulario, no por ese campo.
  assert.ok(!/querySelector\('input\[type="password"\]'\)/.test(swift+leer('android/app/src/main/java/cl/gradehub/app/GradeHubFEN.java')));
});

await check('Swift y Java corren el mismo script, sin barras invertidas',()=>{
  const swift=leer('ios/App/App/FENPlugin.swift'),java=leer('android/app/src/main/java/cl/gradehub/app/GradeHubFEN.java');
  const deSwift=n=>(new RegExp(`static let ${n} = #"""\\n([\\s\\S]*?)\\n"""#`).exec(swift)||[])[1];
  const deJava=n=>(new RegExp(`static final String ${n} = """\\n([\\s\\S]*?)\\n""";`).exec(java)||[])[1];
  for(const [s,j] of [['scriptDocencia','SCRIPT_DOCENCIA'],['scriptRegistro','SCRIPT_REGISTRO']]){
    const a=deSwift(s),b=deJava(j);
    assert.ok(a&&a.length>100,s);
    assert.equal(a,b,s+' igual en las dos');
    assert.ok(!a.includes('\\'),s+' sin barras invertidas');
    assert.ok(!/"""/.test(a),s+' sin comillas triples');
    // Solo lee con la sesión de la propia página: nada sale a otro sitio.
    assert.ok(!/https?:/.test(a),s+' sin direcciones de otros sitios');
    assert.doesNotThrow(()=>new vm.Script('(async function(){\n'+a+'\n})'),s+' es JS válido');
  }
  assert.match(swift,/WKWebsiteDataStore\.nonPersistent\(\)/);
  assert.match(java,/getOrCreateProfile\(PERFIL\)/);
  assert.match(leer('ios/App/App/MainViewController.swift'),/registerPluginInstance\(GradeHubFENPlugin\(\)\)/);
  assert.match(leer('android/app/src/main/java/cl/gradehub/app/MainActivity.java'),/registerPlugin\(GradeHubFEN\.class\)/);
  assert.equal((leer('ios/App/App.xcodeproj/project.pbxproj').match(/FENPlugin\.swift/g)||[]).length,6);
});

await check('la política de navegación es la misma en Swift y Java',()=>{
  const swift=leer('ios/App/App/FENPlugin.swift'),java=leer('android/app/src/main/java/cl/gradehub/app/GradeHubFEN.java');
  const rutas=t=>(t.match(/"(\/[a-z\/]*|)"(?=[,\]\)])/g)||[]).join();
  assert.equal(rutas(/rutasSinLectura[^\n]*/.exec(swift)[0]),rutas(/RUTAS_SIN_LECTURA[\s\S]*?\)\);/.exec(java)[0]));
  for(const t of [swift,java]){
    assert.match(t,/docenciaweb\.fen\.uchile\.cl/);
    assert.match(t,/registrocurricular\.fen\.uchile\.cl\/SecretariaEstudios\/MisNotas/);
    assert.match(t,/"\.fen\.uchile\.cl"/);
  }
});

console.log(`\n${ok} pruebas OK`);
})().catch(e=>{console.error(e);process.exit(1);});
