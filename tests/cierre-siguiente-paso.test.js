require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
// Siguiente paso al archivar (solo app; Lucas, 2026-11-23): la hoja propone
// subir de semestre y lleva a la toma de ramos. Datos sintéticos.
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const ids={},store=new Map();let guardados=0;
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return el()},focus(){},select(){}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),set=(k,v)=>{ctx.fixture=v;run(k+'=fixture')};
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const cat=(id,peso,nota)=>({id,nombre:id,peso,directNota:true,notas:nota==null?[]:[{id:'n'+id,nombre:id,valor:nota,peso:1}]});
const ramo={id:'a',nombre:'Ramo sintético A',creditos:10,categorias:[cat('Prueba',50,5),cat('Examen',50,5)],gates:[]};
const pendiente={id:'b',nombre:'Ramo sintético B',creditos:10,categorias:[cat('Prueba',50,6),cat('Examen',50,null)],gates:[]};
const abiertos=[];
ctx.save=()=>guardados++;ctx.closeModal=()=>{};ctx.openModal=()=>{};ctx.renderHome=()=>{};ctx.showToast=()=>{};ctx.track=()=>{};
ctx.abrirProximoSemestre=()=>abiertos.push('proximo');ctx.openMallaModal=()=>abiertos.push('malla');ctx.openAddRamoModal=()=>abiertos.push('agregar');
ctx.ofrecerCalificarRamosCerrados=()=>abiertos.push('calificar');
function estado(extra){set('S',{...run('freshState()'),tenant:'uc',carrera:null,careerSemestre:3,ramos:JSON.parse(JSON.stringify([ramo,pendiente])),historial:[],...extra});run("currentUser={id:'u'}");}

console.log('Opciones');
chk('UC: armar el próximo semestre va primero',JSON.stringify(run('opcionesSiguientePaso({conProximo:true,conMalla:true})').map(x=>x[0]))==='["proximo","malla"]');
chk('sin armador ni malla: agregar ramos',JSON.stringify(run('opcionesSiguientePaso({conProximo:false,conMalla:false})').map(x=>x[0]))==='["agregar"]');
chk('sin armador con malla: malla y agregar',JSON.stringify(run('opcionesSiguientePaso({conProximo:false,conMalla:true})').map(x=>x[0]))==='["malla","agregar"]');

console.log('Semestre siguiente');
estado({});
chk('3° → 4°',run('semestreSiguienteCierre(S,false)')===4);
chk('en verano no se sube',run('semestreSiguienteCierre(S,true)')===null);
chk('sin semestre no se propone',run('semestreSiguienteCierre({...S,careerSemestre:null},false)')===null);
chk('no pasa del último semestre de la carrera',run('semestreSiguienteCierre({...S,careerSemestre:semestresDeCarrera(S.tenant,S.carrera)},false)')===null);

console.log('Archivar en la web también sube de semestre');
run('enAppNativa=()=>false');estado({});run('prepararArchivoSemestre()');ids['cierre-oficial-0']=Object.assign(el(),{value:''});ids['cierre-oficial-1']=Object.assign(el(),{value:''});
abiertos.length=0;run('guardarArchivoRevisado()');
// Regla cambiada (Lucas 16-12: todo a los 3 canales): la hoja «¿Qué sigue?» también sale en la web.
chk('web: muestra la hoja «¿Qué sigue?» (3 canales, Lucas 16-12)',ids['modal-content'].innerHTML.includes('Archivaste')&&ids['modal-content'].innerHTML.includes('¿Qué sigue?'));
chk('web: el semestre de carrera sube al archivar (Lucas, 2026-12-15)',run('S.careerSemestre')===4&&run('S.historial[0].careerSemestre')===3);
chk('web: «Ver ramos de mi malla» mira el semestre nuevo',run('mallaFaltantes.toString()').includes('S.careerSemestre'));

// Con una malla real: archivó 2.° y el botón ofrece los ramos del 3.°.
const conMalla=run(`Object.keys(mallaFor('uc')).find(k=>((mallaFor('uc')[k]||{})[2]||[]).length&&((mallaFor('uc')[k]||{})[3]||[]).length)`);
estado({carrera:conMalla,careerSemestre:2});run('prepararArchivoSemestre()');ids['cierre-oficial-0'].value='';ids['cierre-oficial-1'].value='';run('guardarArchivoRevisado()');
chk('web: archivó 2.° y «Ver ramos de mi malla» ofrece los del 3.°',!!conMalla&&run('S.careerSemestre')===3&&JSON.stringify(run('mallaFaltantes()'))===JSON.stringify(run(`mallaFor('uc')[${JSON.stringify(conMalla)}][3]`)));

console.log('Archivar en la app');
run('enAppNativa=()=>true');estado({});run('prepararArchivoSemestre()');ids['cierre-oficial-0'].value='';ids['cierre-oficial-1'].value='';
abiertos.length=0;run('guardarArchivoRevisado()');
const hoja=ids['modal-content'].innerHTML;
chk('muestra la hoja',hoja.includes('Archivaste')&&hoja.includes('¿Qué sigue?'));
chk('propone 4° semestre, marcado',hoja.includes('Ahora estoy en 4° semestre')&&hoja.includes('id="sp-subir" checked'));
chk('avisa el ramo sin nota final',hoja.includes('Un ramo quedó sin nota final'));
chk('una sola acción principal',(hoja.match(/sp-principal/g)||[]).length===1);
chk('ya subió al archivar, sin esperar a que elija (cerrar la hoja no lo deja atrás)',run('S.careerSemestre')===4);
chk('archivó con el semestre de entonces',run('S.historial[0].careerSemestre')===3);

console.log('Elegir');
const antes=guardados;
chk('casilla marcada y agregar ramos',run('elegirSiguientePaso("agregar",{siguiente:4,subir:true,copias:S.historial[0].ramos,label:"2026-2"})')===true&&run('S.careerSemestre')===4&&abiertos.join()==='agregar'&&guardados>=antes);
chk('elegir dos veces no sube dos veces',run('elegirSiguientePaso("no",{siguiente:4,subir:true,copias:S.historial[0].ramos,label:"2026-2"})')===true&&run('S.careerSemestre')===4);
chk('«Ahora no» ofrece calificar',abiertos.includes('calificar'));
estado({careerSemestre:4});abiertos.length=0;
chk('casilla desmarcada: vuelve al semestre de antes',run('elegirSiguientePaso("proximo",{siguiente:4,subir:false,copias:[],label:"2026-2"})')===false&&run('S.careerSemestre')===3&&abiertos.join()==='proximo');
estado({careerSemestre:6});
chk('si otra pantalla lo cambió, desmarcar no lo pisa',run('elegirSiguientePaso("no",{siguiente:4,subir:false,copias:[],label:"2026-2"})')===false&&run('S.careerSemestre')===6);

console.log('Cuándo no sube');
run('enAppNativa=()=>false');
estado({verano:{hasta:'2099-03-01'}});run('prepararArchivoSemestre()');run('guardarArchivoRevisado()');
chk('archivar el verano no sube',run('S.careerSemestre')===3);
estado({careerSemestre:null});run('S.careerSemestre=semestresDeCarrera(S.tenant,S.carrera)');const ult=run('S.careerSemestre');run('prepararArchivoSemestre()');run('guardarArchivoRevisado()');
chk('en el último semestre de la carrera no sube',run('S.careerSemestre')===ult);
// Archivó 2026-2 en 3.° (subió a 4.°), se acordó de un ramo y lo archiva
// después: va a la MISMA carpeta y no sube otra vez (21-12-2026).
estado({careerSemestre:4,ramos:[JSON.parse(JSON.stringify({...ramo,id:'c',nombre:'Ramo sintético olvidado'}))]});
set('S.historial',[{id:'h26',label:run('etiquetaPeriodoRamos()'),careerSemestre:3,archivedAt:1,gpa:5,ramos:[JSON.parse(JSON.stringify(ramo))]}]);
run('prepararArchivoSemestre()');ids['cierre-oficial-0'].value='';run('guardarArchivoRevisado()');
chk('el mismo período no crea una segunda carpeta',run('S.historial.length')===1&&run('S.historial[0].id')==='h26');
chk('el ramo olvidado queda en esa carpeta, con su promedio recalculado',run('S.historial[0].ramos.map(r=>r.nombre).join()')==='Ramo sintético A,Ramo sintético olvidado'&&run('S.historial[0].gpa')===run('gpa(S.historial[0].ramos)'));
chk('archivar otra vez el mismo período no sube de semestre',run('S.careerSemestre')===4);
chk('la carpeta conserva el semestre de carrera de la primera vez',run('S.historial[0].careerSemestre')===3);
estado({careerSemestre:4});set('S.historial',[{id:'h25',label:'2025-2',careerSemestre:3,ramos:[]}]);
run('prepararArchivoSemestre()');ids['cierre-oficial-0'].value='';ids['cierre-oficial-1'].value='';run('guardarArchivoRevisado()');
chk('un período nuevo sigue creando su carpeta y subiendo',run('S.historial.length')===2&&run('S.careerSemestre')===5);
run('enAppNativa=()=>true');

console.log('Próximo semestre después de subir');
estado({ramos:[]});
set('S.historial',[{id:'h',label:'2026-2',careerSemestre:3,ramos:[]}]);
run('S.careerSemestre=4');
chk('ya archivó y subió: el que viene es el 4°',run('proximoSemestreObjetivo(S)')===4);
run('S.careerSemestre=3');
chk('archivó sin subir: el que viene es el 4°',run('proximoSemestreObjetivo(S)')===4);
estado({});
chk('con ramos en curso: el siguiente',run('proximoSemestreObjetivo(S)')===4);
estado({ramos:[]});set('S.historial',[]);run('S.careerSemestre=1');
chk('novato sin ramos ni historial: arma su 1.°, no el 2.°',run('proximoSemestreObjetivo(S)')===1);
run('S.careerSemestre=3');
chk('sin historial en 3.°: el siguiente, como siempre',run('proximoSemestreObjetivo(S)')===4);

let terminado=false;
process.on('exit',c=>{if(!terminado&&!c){console.error('FAIL: el test no llegó al final');process.exitCode=1;}});
(async()=>{
console.log('Cargar el horario guardado al empezar el semestre');
run('enAppNativa=()=>true');
// Recién archivado 2026-2 (en diciembre), lista vacía. Horarios guardados en
// el armador (#1908) del período que viene; siglas inventadas.
const archivado=[{id:'h',label:'2026-2',careerSemestre:3,archivedAt:Date.UTC(2026,11,10),ramos:[]}];
const ramoG=(sigla,seccion,nrc)=>({sigla,nombre:'Ramo sintético '+sigla,seccion,nrc,profesores:[],otras:[]});
const guardado=(id,inscritos,extra={})=>({id,nombre:'Horario '+id,periodo:'2027-1',creado:'2026-12-15T12:00:00Z',diasLibres:[],
  ramos:[ramoG('TST2001',2,5001),ramoG('TST2002',1,5003),ramoG('TST2003',1,5005)],
  bloques:[{sigla:'TST2001',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST2001',dia:'W',modulo:2,tipo:'CLAS',fijo:true},
    {sigla:'TST2002',dia:'M',modulo:3,tipo:'CLAS',fijo:true},{sigla:'TST2003',dia:'J',modulo:4,tipo:'CLAS',fijo:true}],
  diasFijos:4,ventanas:0,inscritos,...extra});
const conGuardados=(lista,extra)=>{estado({ramos:[],historial:archivado,...extra});set('S.horariosGuardados',run('copiarHorariosGuardados')(lista));};
const pedidos=[];
ctx.proponerHorarioDesdeCatalogo=async a=>{pedidos.push(a);return a.sigla==='TST2001'?{celdas:[{dia:'L',mod:2,tipo:'Cátedra',sala:'B12'},{dia:'W',mod:2,tipo:'Cátedra',sala:'B12'}],profesores:[]}:null;};
conGuardados([guardado('a',['TST2001','TST2002'])]);
chk('el horario guardado pasa el saneo y es de 2027-1',run('S.horariosGuardados.length')===1&&run('periodoParaRamosNuevos(S)')==='2027-1');
const h=run('horarioGuardadoParaCargar()');
chk('se ofrece con la lista vacía, solo con lo inscrito',!!h&&h.ramos.map(r=>r.sigla).join()==='TST2001,TST2002');
chk('en la hoja va primero y dice cuántos y de qué horario',JSON.stringify(run('opcionesSiguientePaso({conProximo:true,conMalla:true,horario:horarioGuardadoParaCargar()})').map(x=>x[0]))==='["horario","proximo","malla"]'&&
  run('opcionesSiguientePaso({conProximo:true,conMalla:false,horario:horarioGuardadoParaCargar()})')[0][1]==='Cargar tus ramos de 2027-1'&&
  /2 ramos de «Horario a»/.test(run('opcionesSiguientePaso({conProximo:true,conMalla:false,horario:horarioGuardadoParaCargar()})')[0][2]));
conGuardados([guardado('a',[]),guardado('b',['TST2003'])]);
chk('con varios, el que tiene inscritos',run('horarioGuardadoParaCargar().id')==='b');
conGuardados([guardado('a',[])]);
chk('uno solo sin inscritos: todos sus ramos',run('horarioGuardadoParaCargar().ramos.length')===3);
conGuardados([guardado('a',[]),guardado('b',[])]);
chk('varios sin inscritos: no adivina',run('horarioGuardadoParaCargar()')===null);
conGuardados([guardado('a',['TST2001'])],{ramos:[{id:'x',nombre:'Ramo que ya está',categorias:[]}]});
chk('con ramos en la lista no se ofrece: nunca encima de lo que hay',run('horarioGuardadoParaCargar()')===null);
conGuardados([guardado('a',['TST2001'])],{verano:{hasta:'2099-01-01'}});
chk('en verano no se ofrece: esos ramos serían de la TAV',run('horarioGuardadoParaCargar()')===null);
conGuardados([guardado('a',['TST2001'],{periodo:'2026-2'})]);
chk('un horario de otro período no se ofrece',run('horarioGuardadoParaCargar()')===null);
run('enAppNativa=()=>false');conGuardados([guardado('a',['TST2001'])]);
chk('en la web también se ofrece (3 canales, Lucas 16-12)',!!run('horarioGuardadoParaCargar()'));
run('enAppNativa=()=>true');

conGuardados([guardado('a',['TST2001','TST2002'])]);
const guardadoAntes=JSON.stringify(run('S.horariosGuardados')),antesCarga=guardados;
chk('carga el horario',await run('cargarHorarioGuardado()')===true);
const r1=run("S.ramos.find(r=>r.sigla==='TST2001')"),r2=run("S.ramos.find(r=>r.sigla==='TST2002')");
chk('entran solo los inscritos, con su sección',run('S.ramos.length')===2&&r1&&r1.seccion===2&&r2&&r2.seccion===1);
chk('pidió las salas del período del horario, por sección',pedidos.length===2&&pedidos.every(p=>p.periodo==='2027-1')&&pedidos.find(p=>p.sigla==='TST2001').seccion===2);
chk('con BuscaCursos: horario con sala',r1.horario.length===1&&r1.horario[0].sala==='B12'&&r1.horario[0].dias.join()==='L,W');
chk('sin BuscaCursos: el horario guardado, sin sala',r2.horario.length===1&&r2.horario[0].dias.join()==='M'&&r2.horario[0].tipo==='Cátedra'&&!r2.horario[0].sala);
chk('se sellan como 2027-1 y se guarda',run('periodoDeRamosActuales(S)')==='2027-1'&&guardados>antesCarga);
chk('el horario guardado no se toca',JSON.stringify(run('S.horariosGuardados'))===guardadoAntes);
chk('sin marcar nada, ninguna clase llega como «No voy»',!/noVoy/.test(JSON.stringify(run('S.ramos'))));
{
  // A lo que no va en el plan llega así a su semana; lo demás, no.
  const antes=run('S');
  const g=guardado('n',['TST2001','TST2002']);g.bloques=g.bloques.map(b=>b.sigla==='TST2001'?{...b,noVoy:true}:b);
  conGuardados([g]);await run('cargarHorarioGuardado()');
  const no=s=>run(`S.ramos.find(r=>r.sigla==='${s}').horario.map(b=>!!b.noVoy).join()`);
  chk('a lo que no va en el plan llega marcado a la Agenda',no('TST2001')==='true'&&no('TST2002')==='false');
  // El laboratorio llega como laboratorio: «No voy» apaga solo a lo que no va.
  const h=run(`armadorManualHorarioRamo([{sigla:'X',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'X',dia:'J',modulo:2,tipo:'lab',fijo:true},{sigla:'X',dia:'V',modulo:2,tipo:'AYU',fijo:false}])`);
  chk('cátedra, laboratorio y ayudantía llegan cada uno con su tipo',h.map(b=>b.dias+b.tipo).join()==='LCátedra,JLaboratorio,VAyudantía');
  ctx.__antes=antes;run('S=__antes');
}
chk('cargar otra vez no hace nada',await run('cargarHorarioGuardado()')===false&&run('S.ramos.length')===2);

// Mientras se espera la red aparece un ramo: no se carga nada encima.
conGuardados([guardado('a',['TST2001','TST2002'])]);
const soltar=[];ctx.proponerHorarioDesdeCatalogo=()=>new Promise(r=>{soltar.push(r);});
const enCurso=run('cargarHorarioGuardado()');
chk('dos toques no cargan dos veces',await run('cargarHorarioGuardado()')===false);
run("S.ramos.push({id:'y',nombre:'Agregado mientras tanto',categorias:[]})");
soltar.forEach(r=>r(null));
chk('si cambió la lista mientras esperaba, no agrega nada',await enCurso===false&&run('S.ramos.length')===1);

console.log('Inicio vacío');
conGuardados([guardado('a',['TST2001','TST2002'])]);
const btn=Object.assign(el(),{style:{display:'none'}}),caja=el(),texto=el();
let conClase=null;caja.classList={add:c=>{if(c==='con-plan')conClase=true;},remove:c=>{if(c==='con-plan')conClase=false;},toggle(){},contains(){return false}};
ids['gpa-plan-btn']=btn;ids['gpa-empty-hint']=caja;ids['gpa-empty-texto']=texto;
run('pintarHorarioGuardadoInicio()');
chk('muestra «Cargar mis ramos de 2027-1» como acción principal',btn.style.display==='inline-flex'&&btn.textContent==='Cargar mis ramos de 2027-1'&&conClase===true&&/«Horario a» para 2027-1: 2 ramos/.test(texto.textContent));
run('S.horariosGuardados=[];pintarHorarioGuardadoInicio()');
chk('sin horario guardado se esconde',btn.style.display==='none'&&conClase===false);

console.log('Todas las universidades: subir el horario');
const claves=o=>JSON.stringify(run(`opcionesSiguientePaso(${JSON.stringify(o)})`).map(x=>x[0]));
chk('sin armador: la foto va primero, antes de la malla',claves({conProximo:false,conMalla:true,conFoto:true})==='["foto","malla","agregar"]');
chk('UC: horario guardado y armador antes que la foto',JSON.stringify(run('opcionesSiguientePaso({conProximo:true,conMalla:true,conFoto:true,horario:{periodo:"2027-1",nombre:"H",ramos:[{}]}})').map(x=>x[0]))==='["horario","proximo","foto","malla"]');
const fotoAbierta=[];ctx.abrirImportarHorarioBuscacursos=()=>fotoAbierta.push(run('S.tenant'));
for(const t of ['fen','uai','uandes','udd','udp','unab','uach','usach','duoc','inacap']){
  estado({tenant:t,ramos:[],historial:archivado});run('ofrecerSiguientePasoCierre([],"2026-2")');
  const hojaT=ids['modal-content'].innerHTML;
  if(!(hojaT.includes('Subir tu horario')&&(hojaT.match(/sp-principal/g)||[]).length===1)){chk(`${t}: la hoja ofrece subir el horario`,false);}
  run('elegirSiguientePaso("foto",{siguiente:null,subir:false,copias:[],label:"2026-2"})');
}
chk('FEN, UAI, UAndes, UDD, UDP, UNAB, UACh, USACH, Duoc e INACAP: la hoja ofrece subir el horario y lo abre',fotoAbierta.join()==='fen,uai,uandes,udd,udp,unab,uach,usach,duoc,inacap');
estado({tenant:'uach',ramos:[],historial:archivado});
const fotoBtn=Object.assign(el(),{style:{display:'none'}});ids['gpa-foto-btn']=fotoBtn;
run('pintarHorarioGuardadoInicio()');
chk('Inicio vacío en la app: «Subir mi horario» para la UACh',fotoBtn.style.display==='inline-flex');
run('enAppNativa=()=>false;pintarHorarioGuardadoInicio()');
chk('en la web también aparece en Inicio',fotoBtn.style.display==='inline-flex');
run('var _esProf=esCuentaProfesor;esCuentaProfesor=()=>true;pintarHorarioGuardadoInicio()');
chk('una cuenta de profesor no lo ve',fotoBtn.style.display==='none');
run('esCuentaProfesor=_esProf;enAppNativa=()=>true');
conGuardados([guardado('a',['TST2001'])]);run('pintarHorarioGuardadoInicio()');
chk('con un horario guardado para cargar, no compite con él',fotoBtn.style.display==='none');

terminado=true;
console.log(`\n${ok} OK, 0 FAIL`);
})().catch(e=>{console.error(e);process.exit(1);});
