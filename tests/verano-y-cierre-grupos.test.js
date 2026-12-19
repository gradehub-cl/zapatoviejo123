// Verano fácil y cierre de clases en grupos (Lucas, 2026-12-13). Datos sintéticos.
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const ids={},store=new Map();
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return el()},focus(){},select(){}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),set=(k,v)=>{ctx.fixture=v;run(k+'=fixture')};
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const cat=(id,peso,notas)=>({id,nombre:id,peso,directNota:true,notas:notas.map((v,i)=>({id:id+i,nombre:id+' '+(i+1),valor:v,peso:1}))});
const ramo=(id,sigla,notas,horario)=>({id,nombre:'Ramo sintético '+id,sigla,creditos:10,categorias:[cat('Prueba',50,notas.slice(0,2)),cat('Examen',50,notas.slice(2))],gates:[],...(horario?{horario}:{})});
const abiertos=[];
ctx.save=()=>{};ctx.closeModal=()=>{};ctx.openModal=()=>{};ctx.renderHome=()=>{};ctx.renderStats=()=>{};ctx.showToast=()=>{};ctx.track=()=>{};
ctx.abrirProximoSemestre=()=>abiertos.push('proximo');ctx.openMallaModal=()=>abiertos.push('malla');ctx.openAddRamoModal=()=>abiertos.push('agregar');
ctx.ofrecerCalificarRamosCerrados=()=>abiertos.push('calificar');
function estado(extra){set('S',{...run('freshState()'),tenant:'uc',carrera:null,careerSemestre:3,ramos:[ramo('a','SYN101',[5,6,5.5])],historial:[],...extra});run("currentUser={id:'u'}");}

console.log('Nombre del verano');
chk('UC: TAV (dato en TENANTS, sin if por universidad)',run("nombreVerano('uc')")==='TAV'&&run("TENANTS.uc.verano")==='TAV');
chk('UDD, UAndes y U. de Chile: Verano',['udd','uandes','fen','uai'].every(t=>run(`nombreVerano('${t}')`)==='Verano'));
chk('«en verano» y «en TAV»',run("enPeriodoVerano('Verano')")==='en verano'&&run("enPeriodoVerano('TAV')")==='en TAV');

console.log('El período de ahora');
estado({verano:{hasta:'2027-03-01'}});
const enero=`new Date(2027,0,10)`;
chk('en verano, «TAV 2027», no 2026-2',run(`etiquetaPeriodoActual(${enero})`)==='TAV 2027');
chk('su código para reportes es 2027-v',run(`periodoActual(${enero})`)==='2027-v'&&run("codigoPeriodo('Verano 2027')")==='2027-v'&&run("codigoPeriodo('2026-2')")==='2026-2');
chk('sin verano marcado, el semestre de siempre',(estado({}),run(`etiquetaPeriodoActual(${enero})`))===run('semester()'));
chk('temporada: diciembre a febrero',run('temporadaVerano(new Date(2026,11,13))')&&run('temporadaVerano(new Date(2027,1,20))')&&!run('temporadaVerano(new Date(2027,2,2))'));

console.log('Archivar el verano');
run('enAppNativa=()=>true');run('enVerano=()=>true');
estado({verano:{hasta:'2027-03-01'},historial:[{id:'h2',label:'2026-2',archivedAt:Date.UTC(2026,11,12),careerSemestre:3,ramos:[]}],careerSemestre:4});
run('prepararArchivoSemestre()');
chk('el título dice TAV 2027',ids['modal-content'].innerHTML.includes('Archivar TAV 2027'));
ids['cierre-oficial-0']=Object.assign(el(),{value:''});
run('enVerano=function(){return !!(S.verano&&S.verano.hasta)}');
abiertos.length=0;run('guardarArchivoRevisado()');
chk('queda archivado como TAV 2027, aparte del 2026-2',run('S.historial[0].label')==='TAV 2027'&&run('S.historial[1].label')==='2026-2');
chk('el cierre del ramo usa el código 2027-v',run('S.historial[0].ramos[0].cierre.periodo')==='2027-v');
chk('se apaga el verano: lo siguiente es del semestre que viene',run('S.verano')===null);
const hojaVerano=ids['modal-content'].innerHTML;
chk('no vuelve a subir de semestre ni ofrece otro verano',!hojaVerano.includes('Ahora estoy en')&&!hojaVerano.includes('Tomo ramos'));

console.log('Empezar el verano al archivar el semestre');
chk('va al final: la acción principal sigue siendo el semestre siguiente',JSON.stringify(run("opcionesSiguientePaso({conProximo:true,conMalla:false,verano:'TAV'})").map(x=>x[0]))==='["proximo","verano"]');
chk('sin verano, las opciones de antes',JSON.stringify(run('opcionesSiguientePaso({conProximo:false,conMalla:true})').map(x=>x[0]))==='["malla","agregar"]');
run('temporadaVerano=()=>true');
estado({});run('prepararArchivoSemestre()');ids['cierre-oficial-0'].value='';
run('guardarArchivoRevisado()');
const hoja=ids['modal-content'].innerHTML;
chk('la hoja ofrece «Tomo ramos en TAV»',hoja.includes('data-sp="verano"')&&hoja.includes('Tomo ramos en TAV')&&(hoja.match(/sp-principal/g)||[]).length===1);
abiertos.length=0;
run('elegirSiguientePaso("verano",{siguiente:4,subir:true,copias:S.historial[0].ramos,label:"2026-2"})');
chk('elegirlo marca el verano hasta el 1 de marzo y abre el buscador',/^\d{4}-03-01$/.test(run('S.verano.hasta'))&&abiertos.join()==='agregar');
chk('y deja el semestre nuevo marcado (la TAV va antes de ese semestre)',run('S.careerSemestre')===4);

console.log('Inicio vacío');
estado({ramos:[],historial:[{id:'h',label:'2026-2',archivedAt:Date.UTC(2026,11,12),ramos:[]}]});
run('enVerano=()=>false');
chk('ofrece el verano en la app a quien ya archivó',run('veranoInicioDisponible()')===true);
run('enAppNativa=()=>false');chk('en la web también (Lucas 16-12, «prende todo»)',run('veranoInicioDisponible()')===true);run('enAppNativa=()=>true');
chk('ni a una cuenta sin semestres archivados',(set('S.historial',[]),run('veranoInicioDisponible()'))===false);
// Lucas 16-12: tocó «Tomo ramos en TAV» sin querer y no veía cómo salir.
run('enVerano=function(){return !!(S.verano&&S.verano.hasta)}');
estado({ramos:[],verano:{hasta:'2027-03-01'},historial:[{id:'h',label:'2026-2',archivedAt:1,ramos:[]}]});
chk('en TAV sin ramos, el botón ofrece salir',run('salirVeranoInicioDisponible()')===true);
abiertos.length=0;run('empezarVerano()');
chk('tocarlo sale de la TAV sin abrir el buscador',run('S.verano')===null&&!abiertos.length);
chk('y el botón ya no ofrece salir',run('salirVeranoInicioDisponible()')===false);
estado({ramos:[ramo('a','AAA100',[5,5,5])],verano:{hasta:'2027-03-01'},historial:[]});
chk('con un ramo en TAV no aparece (se sale en Ajustes)',run('salirVeranoInicioDisponible()')===false);

console.log('Fin de clases en grupos');
run('enVerano=function(){return !!(S.verano&&S.verano.hasta)}');
const periodo=run('semester()'),[anio,num]=periodo.split('-').map(Number);
const cierre=num===2?Date.UTC(anio,11,5,15):Date.UTC(anio,5,28,15),mitad=num===2?Date.UTC(anio,8,20,15):Date.UTC(anio,3,20,15);
estado({});
chk('con clases, el grupo sigue diciendo quién está libre',run('clasesTerminadas()')===false);
run(`marcarCierreVisto('${periodo}')`);
chk('ver el Wrapped del semestre termina las clases',run('clasesTerminadas()')===true);
run(`marcarCierreVisto('2020-1')`);
chk('un Wrapped de otro semestre no',run('clasesTerminadas()')===false);
run(`marcarCierreVisto('${periodo}')`);run("currentUser={id:'otra'}");
chk('ni el Wrapped que vio otra cuenta en este teléfono',run('clasesTerminadas()')===false);
run("currentUser={id:'u'}");store.clear();
set('S.historial',[{id:'h',label:periodo,archivedAt:cierre,ramos:[]}]);
chk('archivar al cierre termina las clases',run('clasesTerminadas()')===true);
set('S.historial',[{id:'h',label:periodo,archivedAt:mitad,ramos:[]}]);
chk('archivar por error a mitad de semestre no',run('clasesTerminadas()')===false);
set('S.historial',[{id:'h',label:periodo,archivedAt:cierre,ramos:[]}]);
run("S.verano={hasta:'2099-03-01'}");set('S.ramos',[ramo('t','SYN900',[],[{id:'b',dias:['L'],inicio:'09:00',fin:'10:20'}])]);
chk('en verano con ramos con horario, vuelven los libres',run('clasesTerminadas()')===false);
set('S.ramos',[ramo('t','SYN900',[])]);
chk('en verano sin horario, siguen terminadas',run('clasesTerminadas()')===true);
run('S.verano=null');

console.log('Lo que se comparte al cierre');
estado({ramos:[]});
set('S.historial',[{id:'h',label:periodo,archivedAt:cierre,ramos:[ramo('x','SYN111',[5,6,7])]}]);
const pub=run('resumenNotasAmigos(ramosParaCompartir())');
chk('archivado al cierre: se siguen compartiendo esos ramos',pub.length===1&&pub[0].sigla==='SYN111');
chk('con cuántas notas lleva, sin las notas',pub[0].notas===3&&!JSON.stringify(pub).includes('"valor"'));
set('S.historial',[{id:'h',label:'2019-1',archivedAt:Date.UTC(2019,5,28),ramos:[ramo('x','SYN111',[5])]}]);
chk('un semestre viejo no se comparte',run('ramosParaCompartir()').length===0);

console.log('La tarjeta del grupo');
run('amigosNotasDisponible=true');
const d=n=>{ctx.fixtureD={id:'g1',filas:[{username:'yo_s',yo:true,estado:'miembro'},{username:'b_s',nombre:'Beto',estado:'miembro'},{username:'c_s',nombre:'Carla',estado:'miembro'}],notas:n};return run('cierreGrupoHTML(fixtureD)');};
const sinSql=d(null);
chk('sin el SQL: se terminaron las clases, sin cifras',sinSql.includes('Se terminaron las clases')&&!sinSql.includes('grupo-cifra'));
const sinCompartir=d({comparto:false,miembros:3,minimo:3});
chk('si no compartes: una acción para compartir',sinCompartir.includes('data-amigos="grupo-compartir-notas"')&&sinCompartir.includes('Compartir mis notas'));
const pocos=d({comparto:true,miembros:3,minimo:3,comparten:2});
chk('con dos: cuánto falta y por qué, sin cifras',pocos.includes('Falta 1 persona')&&pocos.includes('deducir')&&!pocos.includes('grupo-cifra'));
const listo=d({comparto:true,miembros:3,minimo:3,comparten:3,promedio:5.8,ramos:5,notas:1234,notas_personas:3,en_comun:[{sigla:'SYN101',nombre:'Curso Uno',promedio:5.2,personas:3}]});
chk('con tres: notas anotadas, promedio del grupo y ramos en común',listo.includes('1.234')&&listo.includes('5,8')&&listo.includes('Curso Uno')&&listo.includes('5,2')&&listo.includes('3 de 3'));
chk('sin semáforo ni nota necesaria',!/\b(good|warn|bad)\b/.test(listo)&&!/necesit/i.test(listo));
const parcial=d({comparto:true,miembros:4,minimo:3,comparten:4,promedio:6,ramos:8,notas:40,notas_personas:3,en_comun:[]});
chk('si el conteo no es de todos, lo dice',parcial.includes('entre 3 personas'));
const uno=d({comparto:true,miembros:4,minimo:3,comparten:3,promedio:6,ramos:1,notas:1,notas_personas:1,en_comun:[]});
chk('con una persona, una nota y un ramo: en singular',uno.includes('entre 1 persona')&&!uno.includes('1 personas')&&uno.includes('Nota anotada')&&uno.includes('Ramo con nota'));
const sinConteo=d({comparto:true,miembros:4,minimo:3,comparten:3,promedio:6,ramos:8,notas:null,notas_personas:2,en_comun:[]});
chk('sin conteo suficiente no inventa notas anotadas',!sinConteo.includes('Notas anotadas'));

console.log(`\n${ok} OK, 0 FAIL`);
