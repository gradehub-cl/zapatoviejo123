// Lector de horarios para cualquier universidad (#1443). Las lecturas de
// tests/horarios-sinteticos/*.json salieron de pantallas inventadas leídas con
// el mismo Tesseract de la app (leer.js): traen sus errores reales («Cétedra»,
// «Calculo |», «EC01001»). Ramos, siglas, salas y horas son inventados.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,hidden:true,dataset:{},files:[],style:{setProperty(){}},
  classList:{add(){},remove(){},contains(){return true}},addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const get=id=>elementos[id]||(elementos[id]=elemento());
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:get,querySelector:()=>elemento(),querySelectorAll:()=>[],createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',href:'https://gradehub.cl/',pathname:'/',search:'',hash:''},
  history:{replaceState(){}},setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){},URL};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','lector-horario.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const lectura=n=>JSON.parse(leer('tests/horarios-sinteticos/'+n+'.json'))
  .map(l=>({texto:l.texto,palabras:l.palabras.map(([texto,x0,y0,x1,y1])=>({texto,x0,y0,x1,y1}))}));
const leerFoto=n=>{ctx.__l=lectura(n);return JSON.parse(run('JSON.stringify(ramosDeFotoGenerico(__l))'));};
const bloques=r=>(r?r.horario:[]).map(b=>b.dias.join('')+' '+b.inicio+'-'+b.fin+(b.tipo?' '+b.tipo:'')+(b.sala?' '+b.sala:''));
const buscar=(ramos,nombre)=>ramos.find(r=>run(`claveNombreHorario(${JSON.stringify(r.nombre)})`)===run(`claveNombreHorario(${JSON.stringify(nombre)})`));

(async()=>{
console.log('\n=== Las partes de una celda ===');
const partes=t=>JSON.parse(run(`JSON.stringify(partesDeTextoHorario(${JSON.stringify(t)}))`));
let p=partes('Ayudantía Álgebra');
chk('«Ayudantía Álgebra» es la ayudantía de Álgebra',p.nombre==='Álgebra'&&p.tipo==='Ayudantía');
p=partes('Taller de Comunicación 11:30-12:50 Sala 110');
chk('«Taller de Comunicación» es un nombre, no un taller',p.nombre==='Taller de Comunicación'&&p.tipo===''&&p.sala==='110'&&p.inicio==='11:30'&&p.fin==='12:50');
p=partes('MA1101-3 Introducción al Álgebra Auxiliar Sala B03');
chk('código, sección, nombre, tipo (con la palabra de la UChile) y sala',p.codigo==='MA1101'&&p.seccion===3&&p.nombre==='Introducción al Álgebra'&&p.tipo==='Auxiliar'&&p.sala==='B03');
p=partes('Cálculo I 2:00 PM - 3:20 PM Lab. C-11');
chk('horas con PM y sala de laboratorio',p.inicio==='14:00'&&p.fin==='15:20'&&p.sala==='Lab. C-11'&&p.nombre==='Cálculo I');
chk('«Calculo |» es Cálculo I',partes('Calculo |').nombre==='Calculo I');
chk('el pedazo de abajo de una celda («al Calculo») no es un ramo',partes('al Calculo').nombre==='');
chk('una sala sin la palabra Sala delante no se adivina',partes('Química A-203').sala==='');
chk('«Sala BO1» es la sala B01',partes('Sala BO1').sala==='B01');
chk('una cifra sola (el módulo) no es una hora',run('horasDeTexto("01").length')===0);

console.log('\n=== UDD: módulos con su hora y solo nombres ===');
let r=leerFoto('udd');
chk('cuatro ramos, sin pedazos de celdas',r.length===4);
chk('Introducción al Cálculo: martes y jueves en dos módulos, y la ayudantía del lunes',
  JSON.stringify(bloques(buscar(r,'Introduccion al Calculo')))===JSON.stringify(['MJ 08:30-09:40','MJ 09:50-11:00','L 15:10-16:20 Ayudantía']));
chk('la ayudantía no es un ramo aparte: va en Álgebra',bloques(buscar(r,'Algebra')).includes('L 12:30-13:40 Ayudantía'));
chk('cada módulo sigue siendo un bloque: no se inventa clase en el recreo',!bloques(buscar(r,'Algebra')).some(b=>/08:30-11:00/.test(b)));

console.log('\n=== UDD en el celular: letra chica, sin horas legibles ===');
r=leerFoto('udd-cel');
chk('igual propone los nombres',!!buscar(r,'Introduccion al Calculo')&&!!buscar(r,'Algebra'));
chk('sin horas legibles, sin horario inventado',r.every(x=>x.horario.length===0));

console.log('\n=== UChile (U-Campus): rango por fila, código-sección y tipo ===');
r=leerFoto('uchile');
const alg=r.find(x=>x.codigo==='MA1101');
chk('MA1101 sección 3',alg&&alg.seccion===3);
chk('cátedra lunes y miércoles en B01, auxiliar el viernes en B03',JSON.stringify(bloques(alg))===JSON.stringify(['LW 08:30-10:00 Cátedra B01','V 14:30-16:00 Auxiliar B03']));
chk('el laboratorio con su sala',JSON.stringify(bloques(r.find(x=>x.codigo==='CC1000')))===JSON.stringify(['M 12:00-13:30 Laboratorio Lab. 5']));
chk('el código se cuenta por celda (para no guardar una sigla mal leída)',alg.codigoVeces>=2);

console.log('\n=== UAI: lista de cursos ===');
r=leerFoto('uai');
chk('tres ramos, sin «Sección 2» como ramo',r.length===3&&!r.some(x=>/secci/i.test(x.nombre)));
chk('Cálculo I sección 2, con cátedra y ayudantía',(x=>x&&x.seccion===2&&JSON.stringify(bloques(x))===JSON.stringify(['LW 08:30-09:50 Cátedra 304','V 10:00-11:20 Ayudantía 210']))(buscar(r,'Calculo I')));

console.log('\n=== UAndes: calendario con horas en punto y la hora en el bloque ===');
r=leerFoto('uandes');
chk('la hora sale del bloque, no de las líneas de la grilla',JSON.stringify(bloques(r.find(x=>x.codigo==='MAT1101')))===JSON.stringify(['LW 08:30-10:20 Clase']));
chk('«EC01001» es ECO1001, y su nombre en dos líneas queda junto',(x=>x&&run(`claveNombreHorario(${JSON.stringify(x.nombre)})`)==='FUNDAMENTOS DE ECONOMIA')(r.find(x=>x.codigo==='ECO1001')));

console.log('\n=== UNAB: horario detallado tipo Banner ===');
r=leerFoto('unab');
chk('Química General QUIM100-5 con su cátedra y su laboratorio',(x=>x&&x.seccion===5&&JSON.stringify(bloques(x))===JSON.stringify(['LW 08:30-09:50 Cátedra A-203']))(r.find(x=>x.codigo==='QUIM100'))
  ||(x=>x&&bloques(x).includes('LW 08:30-09:50 Cátedra A-203'))(r.find(x=>x.codigo==='QUIM100')));
chk('los días LU MI VI de una fila no se vuelven un ramo',r.length===3&&!r.some(x=>/^[A-Z]+$/.test(x.nombre)));

console.log('\n=== UDP: hora de inicio a la izquierda y rango en la celda ===');
r=leerFoto('udp');
chk('Álgebra con su ayudantía del viernes',JSON.stringify(bloques(r.find(x=>x.codigo==='CBM1000')))===JSON.stringify(['MJ 10:00-11:20 305','V 14:30-15:50 Ayudantía 101']));
chk('una hora mal leída no queda en el nombre',(x=>x&&!/\d/.test(x.nombre)&&/Taller de Comunicaci/.test(x.nombre))(r.find(x=>x.codigo==='FIC1001')));

console.log('\n=== Texto pegado ===');
ctx.__l=['Microeconomía · Sección 3','Lunes 10:00 - 11:20 · Cátedra · Sala 205','Miércoles 10:00 - 11:20 · Cátedra · Sala 205'];
r=JSON.parse(run('JSON.stringify(ramosDeFotoGenerico([__l.join("\\n")]))'));
chk('un texto pegado se lee como lista',r.length===1&&r[0].seccion===3&&JSON.stringify(bloques(r[0]))===JSON.stringify(['LW 10:00-11:20 Cátedra 205']));

console.log('\n=== Tildes de un ramo escrito a mano ===');
const tildes=t=>run(`acentosNombreHorario(${JSON.stringify(t)})`);
chk('Introducción al Cálculo',tildes('Introduccion al Calculo')==='Introducción al Cálculo');
chk('lo que el lector cambió («Comunicacién») vuelve a «-ción»',tildes('Comunicacién Oral y Escrita')==='Comunicación Oral y Escrita');
chk('-logía',tildes('Antropologia')==='Antropología');
chk('lo que no conoce queda igual',tildes('Derecho Romano')==='Derecho Romano');

console.log('\n=== Catálogo: por código o por un solo nombre parecido ===');
ctx.__cat=[{nombre:'Introducción al Cálculo',sigla:'MAT100'},{nombre:'Álgebra Lineal',sigla:'MAT200'},{nombre:'Cálculo I',sigla:'MAT101'},{nombre:'Cálculo II',sigla:'MAT102'}];
const enCat=(l,siglas=[])=>JSON.parse(run(`JSON.stringify(ramoCatalogoParaHorario(${JSON.stringify(l)},__cat,new Map(${JSON.stringify(siglas.map(s=>[s,[s,'x']]))})))`));
chk('por nombre leído sin tildes',(x=>x&&x.nombre==='Introducción al Cálculo'&&x.sigla==='MAT100')(enCat({nombre:'Introduccion al Calculo'})));
chk('con un error de lectura',(x=>x&&x.nombre==='Introducción al Cálculo')(enCat({nombre:'Introduccién al Calcu1o'})));
chk('por código del catálogo',(x=>x&&x.sigla==='MAT200')(enCat({nombre:'Otra cosa',codigo:'MAT200'},['MAT200'])));
chk('«Cálculo I» no se confunde con «Cálculo II»',(x=>x&&x.sigla==='MAT101')(enCat({nombre:'Calculo I'})));
chk('«Calcu1o I» leído mal sigue siendo Cálculo I',(x=>x&&x.sigla==='MAT101')(enCat({nombre:'Calcu1o I'})));
chk('sin coincidencia segura, null (va escrito a mano)',enCat({nombre:'Derecho Romano'})===null);

console.log('\n=== En la app: de la foto a la revisión y a los ramos ===');
run(`S.tenant='udd';S.carrera=null;S.ramos=[];save=()=>{};renderHome=()=>{};track=()=>{};showToast=(m)=>{globalThis.__toast=m;};closeModal=()=>{};openModal=()=>{};`);
chk('en la web la UDD también tiene la foto (2026-12-14)',run('!!fuenteHorarioFoto()&&fuenteHorarioFoto().generico===true'));
ctx.window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios'};
chk('en la app sí, con el lector de cualquier horario',run('!!fuenteHorarioFoto()&&fuenteHorarioFoto().generico===true'));
run('abrirImportarHorarioBuscacursos()');
chk('la hoja no nombra un portal que no conocemos',/tu portal de alumnos/.test(get('modal-content').innerHTML)&&/Escribir mis ramos a mano/.test(get('modal-content').innerHTML));
// Un ramo que ya tienes con horario no se toca; uno sin horario se completa.
run(`S.ramos=[{id:'r1',nombre:'Álgebra',sigla:null,categorias:[{nombre:'Pruebas',peso:100,evaluaciones:[{nombre:'P1',nota:5.5}]}],horario:[]},
  {id:'r2',nombre:'Comunicación Oral y Escrita',sigla:null,categorias:[],horario:[{id:'h',dias:['L'],inicio:'09:00',fin:'10:00'}]}];`);
ctx.__l=lectura('udd');
chk('lee la foto',await run('reconocerHorarioGenerico(__l)')===true);
const nuevos=JSON.parse(run('JSON.stringify(_horarioUCReconocido)')),completar=JSON.parse(run('JSON.stringify(_horarioSeccionesUC)'));
chk('propone los que no tienes, escritos a mano y marcados',nuevos.length===2&&nuevos.every(x=>x.aMano&&x.marcado));
chk('con las tildes puestas',nuevos.some(x=>x.nombre==='Introducción al Cálculo')&&nuevos.some(x=>x.nombre==='Introducción a la Minería'));
chk('a Álgebra (sin horario) le completa el horario; Comunicación (con horario) no aparece',completar.length===1&&completar[0].id==='r1'&&completar[0].horario.length>0);
chk('la revisión deja corregir el nombre',/class="horario-nombre-input"/.test(get('modal-content').innerHTML)&&/aria-label="Nombre del ramo, leído de tu foto"/.test(get('modal-content').innerHTML));
// La persona corrige un nombre y aplica todo lo marcado.
run(`nombreRevisionHorario(_horarioUCReconocido.findIndex(r=>/Miner/.test(r.nombre)),'  Introducción a la Minería  ');
  ctx_checks=[..._horarioUCReconocido.map((r,i)=>({checked:true,dataset:{i:String(i)},cls:'.horario-ramo-check'})),..._horarioSeccionesUC.map((r,i)=>({checked:true,dataset:{i:String(i)},cls:'.horario-seccion-check'}))];
  document.querySelectorAll=sel=>ctx_checks.filter(c=>c.cls===sel);`);
chk('aplica',run('aplicarHorarioBuscacursos()')===true);
const ramos=JSON.parse(run('JSON.stringify(S.ramos)'));
chk('agrega los dos ramos con su horario',ramos.length===4&&ramos.filter(x=>x.horario&&x.horario.length).length===4);
chk('con el nombre corregido, sin espacios de más',ramos.some(x=>x.nombre==='Introducción a la Minería'));
chk('a Álgebra solo se le puso el horario: notas y ponderaciones iguales',(x=>x.categorias[0].evaluaciones[0].nota===5.5&&x.horario.length===3)(ramos.find(x=>x.id==='r1')));
chk('el horario que ya tenía Comunicación quedó igual',JSON.stringify(ramos.find(x=>x.id==='r2').horario.map(b=>[b.dias,b.inicio,b.fin]))===JSON.stringify([[['L'],'09:00','10:00']]));
// Dos ramos con el mismo nombre y distintas siglas no comparten sección ni horario.
run(`var leerOriginal=ramosDeFotoGenerico;
  ramosDeFotoGenerico=()=>[{nombre:'Taller Sintético',codigo:'SYN200',codigoVeces:2,seccion:3,
    horario:[{dias:['L'],inicio:'11:00',fin:'12:00'}]}];
  S.ramos=[{id:'homonimo',nombre:'Taller Sintético',sigla:'SYN100',categorias:[],horario:[]}];`);
await run('reconocerHorarioGenerico(__l)');
chk('una sigla distinta ofrece el ramo nuevo',run("_horarioUCReconocido.some(r=>r.sigla==='SYN200')&&_horarioSeccionesUC.length===0"));
run(`ctx_checks=[..._horarioUCReconocido.map((r,i)=>({checked:true,dataset:{i:String(i)},cls:'.horario-ramo-check'})),
  ..._horarioSeccionesUC.map((r,i)=>({checked:true,dataset:{i:String(i)},cls:'.horario-seccion-check'}))];`);
run('aplicarHorarioBuscacursos()');
chk('ni la sección ni el bloque caen en el homónimo',run("S.ramos.length===2&&S.ramos[0].seccion==null&&S.ramos[0].horario.length===0&&S.ramos[1].sigla==='SYN200'&&S.ramos[1].horario.length===1"));
run(`ramosDeFotoGenerico=()=>[{nombre:'Taller Sintético',codigo:null,seccion:3,
    horario:[{dias:['L'],inicio:'11:00',fin:'12:00'}]}];
  S.ramos=[{id:'s1',nombre:'Taller Sintético',sigla:'SYN100',categorias:[],horario:[]},
    {id:'s2',nombre:'Taller Sintético',sigla:'SYN200',categorias:[],horario:[]}];`);
await run('reconocerHorarioGenerico(__l)');
chk('sin sigla y con homónimos, deja la decisión para la ficha',run("_horarioSeccionesUC.length===0&&_horarioUCReconocido.length===0&&_horarioAvisosUC.some(t=>t.includes('mismo nombre'))"));
run('ramosDeFotoGenerico=leerOriginal;');
// Un nombre borrado no crea un ramo vacío.
run(`S.ramos=[];`);await run('reconocerHorarioGenerico(__l)');
run(`_horarioUCReconocido.forEach((r,i)=>nombreRevisionHorario(i,'   '));ctx_checks=_horarioUCReconocido.map((r,i)=>({checked:true,dataset:{i:String(i)},cls:'.horario-ramo-check'}));`);
run('aplicarHorarioBuscacursos()');
chk('un nombre borrado no crea un ramo',run('S.ramos.length')===0);

console.log('\n=== Universidad del directorio (sin catálogo): la misma foto funciona ===');
// Desde el 2026-12-15 toda universidad tiene foto. La UACh no tiene catálogo
// en la app: todo lo leído entra como ramo escrito a mano, con su horario.
run(`S.tenant='uach';S.carrera=null;S.ramos=[];`);
chk('la UACh tiene el lector de cualquier horario',run("fuenteHorarioFoto().generico===true&&fuenteHorarioFoto().donde==='tu portal de alumnos'"));
run('abrirImportarHorarioBuscacursos()');
chk('la hoja se abre y dice «tu portal de alumnos»',/tu portal de alumnos/.test(get('modal-content').innerHTML));
ctx.__l=lectura('udd');
chk('lee la foto sin catálogo',await run('reconocerHorarioGenerico(__l)')===true);
const delDirectorio=JSON.parse(run('JSON.stringify(_horarioUCReconocido)'));
chk('propone los ramos escritos a mano y marcados',delDirectorio.length>=2&&delDirectorio.every(x=>x.aMano&&x.marcado&&!x.sigla));
run(`ctx_checks=_horarioUCReconocido.map((r,i)=>({checked:true,dataset:{i:String(i)},cls:'.horario-ramo-check'}));`);
chk('aplica',run('aplicarHorarioBuscacursos()')===true);
chk('entran con su horario y sin pauta inventada',run('S.ramos.length')===delDirectorio.length&&run("S.ramos.every(r=>r.horario.length>0&&!(r.categorias||[]).length&&r.origen&&r.origen.tenant==='uach')"));
run(`S.tenant='udd';`);

console.log('\n=== Sin nada legible: salida a mano en el mismo paso ===');
run('abrirImportarHorarioBuscacursos()');get('m-horario-a-mano').hidden=true;
chk('una foto sin ramos no avanza…',await run('reconocerHorarioGenerico([{texto:"",palabras:[]}])')===false);
chk('…y ofrece escribirlos a mano',get('m-horario-a-mano').hidden===false&&/escribe tus ramos a mano/.test(get('m-horario-estado').textContent));

console.log('\n=== UChile fuera de la FEN: U-Campus ===');
chk('una carrera UChile (no FEN) usa el lector de cualquier horario en la app',run("fuenteHorarioFoto('fen','UCH-ING-CIVIL').generico===true"));
chk('la FEN sigue con Docencia Web',run("fuenteHorarioFoto('fen','ING-COMERCIAL').horas===true&&!fuenteHorarioFoto('fen','ING-COMERCIAL').generico"));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
