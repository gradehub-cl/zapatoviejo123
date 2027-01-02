// Notas desde Webcursos UAI (Moodle 4.5) en la app (Lucas, 2026-12-15).
// Tabla sintética con la forma de grade/report/user de Moodle 4.5; no hay
// cuentas, cursos ni notas reales.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const modal={innerHTML:''};
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},
  value:'',innerHTML:'',textContent:'',dataset:{}};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>id==='modal-content'?modal:stub,createElement:()=>stub,addEventListener(){},
    documentElement:stub,body:stub,querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout};
vm.createContext(ctx);
// En main, Webcursos va en los bundles diferidos; en ios, en app.js.
for(const f of ['data.js','engine.js','app.js','hojas.js','herramientas.js'])if(fs.existsSync(path.join(__dirname,'..',f)))vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

// Filas como las arma Moodle: categoría, actividades y totales.
const U=9;
const cat=(id,nombre)=>`<tr><th class="level1 levelodd d1 b1b b1t category column-itemname" id="cat_${id}_${U}" colspan="7"><div><span>${nombre}</span></div></th></tr>`;
const item=(id,catId,nombre,nota,rango,clase='item b1b',pre='ig')=>`<tr><th class="level2 leveleven ${clase} column-itemname" id="row_${pre}${id}_${U}" colspan="1"><div class="item d-flex align-items-center"><div class="me-1"><img class="icon"></div><div><span class="d-block text-uppercase small" title="Tarea">Tarea</span><div class="rowtitle"><a href="#">${nombre}</a></div></div></div></th>`
  +`<td class="level2 leveleven ${clase} column-weight" headers="cat_${catId}_${U} row_ig${id}_${U} weight${U}">30,00 %</td>`
  +`<td class="level2 leveleven ${clase} column-grade" headers="cat_${catId}_${U} row_ig${id}_${U} grade${U}"><div class="d-flex"><div>${nota}</div><div class="ps-1"><a aria-label="Menú">…</a></div></div></td>`
  +`<td class="level2 leveleven ${clase} column-range" headers="cat_${catId}_${U} row_ig${id}_${U} range${U}">${rango}</td>`
  +`<td class="level2 leveleven ${clase} column-percentage" headers="cat_${catId}_${U} row_ig${id}_${U} percentage${U}">—</td></tr>`;
const tabla='<table class="generaltable boxaligncenter user-grade" summary="Informe"><thead><tr><th>Ítem</th></tr></thead><tbody>'
  +cat(1,'Microeconomía Sección 2 (2026-2)')
  +cat(2,'Pruebas')
  +item(11,2,'Prueba 1','5,50','1,00&ndash;7,00')
  +item(12,2,'Prueba 2','-','1,00&ndash;7,00')
  +item(13,2,'Total Pruebas','5,50','1,00&ndash;7,00','d2 baggb')
  +item(14,1,'Control 1','42,00','0,00&ndash;60,00')
  // Como en Webcursos UAI (revisado 2026-12-16): row_<id>_ sin «ig», rangos sin
  // decimales y la nota 1–7 escrita en una actividad con el rango 0–150.
  +item(17,1,'Tarea 1','5,8','0&ndash;150','item b1b','')
  +item(18,1,'Prueba 3','6,1','1&ndash;7','item b1b','')
  +item(15,1,'Taller &amp; foro','Aprobado','Aprobado&ndash;Reprobado')
  +item(16,1,'Total del curso','5,10','1,00&ndash;7,00','d1 baggb')
  +'</tbody></table>';

const filas=JSON.parse(run(`JSON.stringify(filasInformeMoodle(${JSON.stringify(tabla)}))`));
assert.deepEqual(filas.map(f=>f.nombre),['Prueba 1','Prueba 2','Control 1','Tarea 1','Prueba 3','Taller & foro'],'los totales de categoría y del curso no son evaluaciones');
assert.equal(filas[0].categoria,'Pruebas');assert.equal(filas[0].nota,'5,50');assert.equal(filas[0].id,'11');
assert.equal(filas[2].categoria,'Microeconomía Sección 2 (2026-2)');
assert.deepEqual(JSON.parse(run(`JSON.stringify(rangoMoodle('1,00–7,00'))`)),{min:1,max:7});
assert.equal(run(`rangoMoodle('Aprobado–Reprobado')`),null);

run(`S.tenant='uai';S.ramos=[
  {id:'micro',nombre:'Microeconomía',categorias:[
    {id:'p',nombre:'Pruebas',peso:60,slots:2,notas:[]},
    {id:'c',nombre:'Controles',peso:40,slots:2,notas:[{id:'c1',nombre:'Control 2',valor:6,slot:1}]}]},
  {id:'macro',nombre:'Macroeconomía',categorias:[{id:'e',nombre:'Examen',peso:100,notas:[]}]}];`);
const antes=run('JSON.stringify(S)');
ctx.curso={id:501,nombre:'Microeconomía  Sección 2 (2026-2)',corto:'MICRO-S2',tabla};
const tareas=JSON.parse(run('JSON.stringify(tareasCursoMoodle(curso))'));
assert.equal(tareas[2].assignment_group.name,'','la categoría raíz se llama como el curso, aunque cambie el espaciado');
assert.equal(tareas[0].id,'w11','id propio de Webcursos, distinto de cualquier id de Canvas');
assert.deepEqual(JSON.parse(run(`JSON.stringify(notaDesdeCanvas(tareasCursoMoodle(curso)[0]))`)),{valor:5.5,crudo:'5,5'},'una nota de 1 a 7 se toma tal cual');
assert.deepEqual(JSON.parse(run(`JSON.stringify(notaDesdeCanvas(tareasCursoMoodle(curso)[3]))`)),{valor:5.8,crudo:'5,8'},'una nota 1–7 en una actividad 0–150 es la nota, no 5,8 puntos de 150');
assert.equal(run('tareasCursoMoodle(curso)[3].id'),'w17','row_<id>_ sin «ig» también se lee');
assert.deepEqual(JSON.parse(run(`JSON.stringify(notaDesdeCanvas(tareasCursoMoodle(curso)[4]))`)),{valor:6.1,crudo:'6,1'});
assert.equal(run('notaDesdeCanvas(tareasCursoMoodle(curso)[1])'),null,'sin nota publicada no se propone');
assert.equal(run('notaDesdeCanvas(tareasCursoMoodle(curso)[5])'),null,'una nota en palabras no se propone');
const control=JSON.parse(run('JSON.stringify(notaDesdeCanvas(tareasCursoMoodle(curso)[2]))'));
assert.deepEqual(control.puntos,{obtenido:42,total:60},'un puntaje se pasa a nota con la exigencia del ramo');

// Un valor entre 1 y 7 es nota solo si la escala llega a 7 o es la que Moodle
// pone por defecto. 6 de 10 no es un 6,0: mostraría una nota mejor que la real.
const leerFila=(nota,rango)=>JSON.parse(run(`JSON.stringify(notaDesdeCanvas(tareaDesdeFilaMoodle({id:'1',nombre:'Quiz',nota:'${nota}',rango:'${rango}'},'')))`));
for(const [nota,rango,total] of [['6,00','0,00–10,00',10],['5','0–5',5],['1','0–1',1],['7','0–60',60]]){
  const l=leerFila(nota,rango);
  assert.equal(l.valor,null,`${nota} en ${rango} es puntaje`);
  assert.deepEqual(l.puntos,{obtenido:Number(nota.replace(',','.')),total});
}
for(const rango of ['0–7','1–7','0–100','0–150'])assert.equal(leerFila('5,5',rango).valor,5.5,`5,5 en ${rango} es la nota`);

// Curso → ramo por nombre (la UAI no tiene siglas).
assert.equal(run(`ramoDeCursoMoodle(curso,S.ramos).id`),'micro');
assert.equal(run(`ramoDeCursoMoodle({nombre:'Macroeconomía avanzada'},S.ramos).id`),'macro');
assert.equal(run(`ramoDeCursoMoodle({nombre:'Taller de Expresión Oral I'},S.ramos)`),null);
assert.equal(run(`ramoDeCursoMoodle({nombre:'Economía y Microeconomía'},[{id:'a',nombre:'Economía'},{id:'b',nombre:'Microeconomía'}]).id`),'b','gana el nombre más largo');
assert.equal(run(`ramoDeCursoMoodle({nombre:'Economía Finanzas'},[{id:'a',nombre:'Economía'},{id:'b',nombre:'Finanzas'}])`),null,'empate: la persona elige');

// La revisión es la de Canvas, con el nombre de Webcursos.
const r=JSON.parse(run('JSON.stringify(resumenNotasCanvas(tareasCursoMoodle(curso),S.ramos[0]))'));
const p1=r.propuestas.find(p=>p.titulo==='Prueba 1');
assert.equal(p1.target,'micro|p|1');assert.equal(p1.valor,5.5);assert.equal(p1.canvasId,'w11');
assert(!r.propuestas.some(p=>p.titulo==='Prueba 2'||p.titulo==='Total del curso'));
assert.equal(run('JSON.stringify(S)'),antes,'leer y proponer no escribe nada');

run(`fuenteNotasRevision='Webcursos'`);
assert.equal(run(`textoOrigenNotaCanvas({crudo:'5,5 de 7'})`),'5,5 de 7 en Webcursos');
run(`abrirRevisionNotasCanvas(${JSON.stringify(r.propuestas)},0,'','Webcursos')`);
assert.match(modal.innerHTML,/Notas de Webcursos/);
run('terminarNotasCanvas()');
assert.equal(run('fuenteNotasRevision'),'Canvas','al cerrar vuelve a Canvas para la próxima lectura');

// Las partes incompletas nombran el portal desde el paso mismo, no «Canvas».
run(`var _openReal=openModal,_abrirReal=abrirRevisionNotasCanvas,vistas=null;openModal=()=>{};
  abrirRevisionNotasCanvas=p=>{vistas=p;};
  var ramosReales=S.ramos;S.ramos=[{id:'par',nombre:'Partes',categorias:[{id:'p',nombre:'Pruebas',peso:100,slots:1,notas:[]}]}];
  var parte=(id,n,nota)=>tareaDesdeFilaMoodle({id,nombre:'Prueba 1 (Pregunta '+n+')',nota,rango:'1–7',categoria:'Pruebas'},'');
  _moodleTodo={cursos:[{ramoId:'par',conNota:1,tareas:[parte('1',1,'6,0'),parte('2',2,'-')]}]};`);
assert.equal(run('pasoNotasMoodle()'),true);
assert.match(run('vistas.find(p=>p.incompleta).crudo'),/en Webcursos$/);
run(`fuenteNotasRevision='Canvas';_moodleTodo={cursos:[]};`);
assert.equal(run('pasoNotasMoodle()'),false);
assert.equal(run('fuenteNotasRevision'),'Canvas','un paso sin notas no deja el nombre del portal pegado');
run('openModal=_openReal;abrirRevisionNotasCanvas=_abrirReal;S.ramos=ramosReales;_moodleTodo=null;');

// El canvasId «w…» pasa la normalización: al reimportar se reconoce.
assert(/\^p\?\\w\{1,40\}\$/.test(leer('src/app/persistencia-y-normalizacion.js')));

// Sin plugin (builds anteriores, web) no aparece nada.
assert.equal(run('moodleNotasDisponible()'),false);
assert.equal(run(`NOTAS_PORTAL_POR_TENANT.uai.host`),'webc.uai.cl');

// Fechas: entregas del calendario (sin «Vencimiento de») y avisos del profe.
assert.equal(run(`nombreEventoMoodle('Vencimiento de Control 1')`),'Control 1');
assert.equal(run(`nombreEventoMoodle('Ensayo final cierra')`),'Ensayo final');
const futuro=Math.floor(Date.UTC(2031,3,14,15,0)/1000);
ctx.eventosSint=[
  {id:1,curso:501,nombre:'Vencimiento de Control 1',modulo:'assign',tipo:'due',inicio:futuro,duracion:0},
  {id:2,curso:501,nombre:'Control 1 abre',modulo:'assign',tipo:'open',inicio:futuro,duracion:0},
  {id:3,curso:501,nombre:'Clase por Zoom',modulo:'zoom',tipo:'zoom',inicio:futuro,duracion:3600},
  {id:4,curso:777,nombre:'Vencimiento de Tarea',modulo:'assign',tipo:'due',inicio:futuro,duracion:0}];
const f501=JSON.parse(run('JSON.stringify(fechasCursoMoodle(eventosSint,501))'));
assert.deepEqual(f501.tareas.map(t=>t.name),['Control 1'],'solo entregas que vencen, del curso pedido; ni aperturas ni Zoom');
const anuncios=JSON.parse(run(`JSON.stringify(anunciosCursoMoodle([{curso:501,titulo:'Sala  examen',texto:'Hola  a todos',publicado:${futuro}},{curso:9,titulo:'x',texto:'y',publicado:1}],501))`));
assert.equal(anuncios.length,1);assert.equal(anuncios[0].title,'Sala examen');assert.equal(anuncios[0].posted_at,new Date(futuro*1000).toISOString());
ctx.cursosSint=[{id:501,ramoId:'micro',programas:[{id:88,nombre:'Programa del curso   Archivo',pdf:true}]},
  {id:502,ramoId:'micro',programas:[{id:89,nombre:'Syllabus',pdf:true}]},
  {id:503,ramoId:'macro',programas:[{id:90,nombre:'Programa del curso',pdf:false}]},
  {id:504,ramoId:'',programas:[{id:91,nombre:'Programa',pdf:true}]}];
const fechas=JSON.parse(run(`JSON.stringify(propuestasFechasMoodle(cursosSint,eventosSint,[],new Date(Date.UTC(2031,0,1))))`));
assert(fechas.length>=1&&fechas.every(p=>p.ramoId==='micro'&&p.origen==='webcursos'),'las fechas van al ramo del curso y dicen de dónde vienen');
assert.equal(new Set(fechas.map(p=>p.target).filter(Boolean)).size,fechas.filter(p=>p.target).length,'cátedra y ayudantía no repiten evaluación');
// Programas: uno por ramo, solo PDF, solo ramos emparejados.
run('ramoTieneProgramaCargado=()=>false');
const progs=JSON.parse(run('JSON.stringify(programasPendientesMoodle(cursosSint))'));
assert.deepEqual(progs,[{ramoId:'micro',nombre:'Microeconomía',recurso:88,titulo:'Programa del curso'}]);
run(`ramoTieneProgramaCargado=r=>r.id==='micro'`);
assert.equal(run('programasPendientesMoodle(cursosSint).length'),0,'un ramo con programa no se ofrece');
assert.equal(run('JSON.stringify(S)'),antes,'fechas y programas tampoco escriben nada al proponer');
// El paso de programas reutiliza el lector de siempre con el PDF ya bajado.
const hojaPrograma='src/hojas/programa-pdf.js';
assert.match(leer(fs.existsSync(path.join(__dirname,'..',hojaPrograma))?hojaPrograma:'src/app/programas-pdf.js'),/function abrirProgramaPdf\(ramoId,inicial=null\)/);
assert.match(leer('src/app/calendario-importar.js'),/seguirFechasMoodle\(revision\)/);
// Cerrar a medias y después importar un .ics cualquiera no retoma Webcursos.
run(`pasosCorridos=0;_moodleTodo={cursos:[],revisionFechas:{},pasos:[()=>{pasosCorridos++;return true;}]};seguirFechasMoodle(null);seguirFechasMoodle({});`);
assert.equal(run('pasosCorridos'),0,'otra importación de fechas no sigue con Webcursos');
run('seguirFechasMoodle(_moodleTodo.revisionFechas)');
assert.equal(run('pasosCorridos'),1,'las fechas de Webcursos siguen al paso de programas');
run('_moodleTodo=null');
assert.match(leer('src/app/canvas-notas.js'),/seguirTodoMoodle\(\)/);

// El lector nativo es el mismo en iOS y Android, y los sitios de la lista
// cerrada son los de NOTAS_PORTAL_POR_TENANT.
const swiftPath='ios/App/App/MoodlePlugin.swift';
if(fs.existsSync(path.join(__dirname,'..',swiftPath))){
  const swift=leer(swiftPath);
  const lectorSwift=/static let lector = #"""\n([\s\S]*?)\n"""#/.exec(swift);
  assert(lectorSwift,'lector en Swift');
  assert(!/password|clave|token\.php|moodlemobile|launch\.php/i.test(lectorSwift[1]),'el lector no toca claves ni imita a la app de Moodle');
  assert(swift.includes('static let sitios: Set<String> = ["webc.uai.cl"]'));
  assert(leer('ios/App/App.xcodeproj/project.pbxproj').includes('MoodlePlugin.swift in Sources'));
  assert(leer('ios/App/App/MainViewController.swift').includes('registerPluginInstance(GradeHubMoodlePlugin())'));
  const javaPath='android/app/src/main/java/cl/gradehub/app/GradeHubMoodle.java';
  if(fs.existsSync(path.join(__dirname,'..',javaPath))){
    const java=leer(javaPath);
    const lectorJava=/static final String LECTOR = """\n([\s\S]*?)\n"""/.exec(java);
    assert(lectorJava,'lector en Java');
    assert.equal(lectorJava[1],lectorSwift[1],'iOS y Android leen lo mismo');
    assert(!lectorJava[1].includes('\\'),'sin barras: el texto es idéntico en Swift y en Java');
    assert(java.includes('Set.of("webc.uai.cl")'));
    assert(java.includes('"login.microsoftonline.com"')&&java.includes('for (String sitio : SITIOS_LOGIN) borrarCookies(cookies, sitio);'),'cerrar sesión en Android también olvida la cuenta de Microsoft');
    assert(/SITIOS_LOGIN = Set\.of\([^)]*"intranet\.uai\.cl"/.test(java),'cerrar sesión en Android también cierra la intranet de la UAI');
    assert(java.includes('public void descargarPrograma(') && swift.includes('name: "descargarPrograma"'),'bajar el programa en las dos apps');
    assert(java.includes('sitio.equalsIgnoreCase(siguiente.getHost())') && swift.includes('url.host?.lowercased() == sitio'),'las cookies no salen del sitio al seguir redirecciones');
    assert(leer('android/app/src/main/java/cl/gradehub/app/MainActivity.java').includes('registerPlugin(GradeHubMoodle.class)'));
  }
}
console.log('PASS Webcursos: tabla de Moodle, ramo por nombre, revisión de a una y lector nativo');
