// En qué momento del semestre está la persona (src/app/momento-semestre.js):
// lo que hizo manda sobre sus fechas, y sus fechas sobre el calendario oficial.
require('./fijar-fecha')('2026-12-26');
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},innerHTML:'',textContent:'',hidden:false,addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,querySelector(){return this.boton||(this.boton=nodo());},querySelectorAll:()=>[],closest:()=>null,remove(){},focus(){}});
const ids={},el=id=>ids[id]||(ids[id]=nodo()),guardado={};
const ctx={console,setTimeout,clearTimeout,localStorage:{getItem:k=>guardado[k]??null,setItem(k,v){guardado[k]=String(v);},removeItem(k){delete guardado[k];}},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},
  window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},
  document:{documentElement:nodo(),body:nodo(),addEventListener(){},querySelector:()=>nodo(),querySelectorAll:()=>[],getElementById:el,createElement:nodo}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const run=s=>vm.runInContext(s,ctx);
const estado=(tenant,ramos,o={})=>{ctx.__e=JSON.stringify({tenant,ramos,historial:[],verano:null,horariosGuardados:[],tomasRamos:[],periodoRamos:null,onboardingDone:true,...o});run('S={...S,...JSON.parse(__e)};');};
// `semester()` mira el reloj, no la fecha que recibe la función: se mueven juntos.
const Reloj=run('Date');
const aLas=(dia,s)=>{ctx.__d=dia+'T15:00:00Z';ctx.Date=new Proxy(Reloj,{construct:(t,a)=>Reflect.construct(t,a.length?a:[ctx.__d]),get:(t,k)=>k==='now'?()=>Reloj.parse(ctx.__d):Reflect.get(t,k)});try{return run(s);}finally{ctx.Date=Reloj;}};
const momento=dia=>aLas(dia,'momentoSemestre(new Date(__d))');
const id=(dia,x='aaaaa')=>Date.parse(dia+'T15:00:00Z').toString(36)+x;
const ramo=(notas,o={})=>({id:id('2026-08-10'),nombre:'Ramo de prueba',color:'#456',creditos:10,categorias:[
  {id:'a',nombre:'Prueba',peso:50,notas:[{id:'a0',nombre:'Prueba',valor:5,peso:1,slot:0}]},
  {id:'b',nombre:'Examen',peso:50,notas:notas>1?[{id:'b0',nombre:'Examen',valor:5,peso:1,slot:0}]:[],...(o.examen?{fecha:o.examen}:{})}],...o});
const p2={periodoRamos:'2026-2'};

console.log('\n=== Calendario oficial, sin que la persona haya hecho nada ===');
estado('uc',[ramo(1)],p2);
chk('UC en octubre: cursando',momento('2026-10-20')==='cursando');
chk('UC el 27 de noviembre, último día de clases: cursando',momento('2026-11-27')==='cursando');
chk('UC el 30 de noviembre: exámenes',momento('2026-11-30')==='examenes');
chk('UC el 16 de diciembre, último día: exámenes',momento('2026-12-16')==='examenes');
chk('UC el 17 con notas pendientes: terminado',momento('2026-12-17')==='terminado');
estado('udd',[ramo(1)],p2);
chk('UDD termina antes que la UC',momento('2026-12-08')==='terminado');
estado('fen',[ramo(1)],p2);
chk('sin fecha oficial espera al 20 de diciembre',momento('2026-12-19')==='cursando'&&momento('2026-12-20')==='terminado');
estado('uc',[ramo(1,{id:id('2027-03-10')})],{periodoRamos:'2027-1'});
chk('en junio sigue y el 14 de julio terminó',momento('2027-06-20')==='cursando'&&momento('2027-07-14')==='terminado');
estado('fen',[ramo(1,{id:id('2027-03-10')})],{periodoRamos:'2027-1'});
chk('sin fecha de julio publicada no se adivina',momento('2027-07-25')==='cursando');

console.log('\n=== Lo de la persona manda ===');
estado('fen',[ramo(1,{examen:'2027-01-12'})],p2);
chk('una prueba en enero gana al calendario',momento('2026-12-26')==='cursando'&&momento('2027-01-13')==='terminado');
estado('fen',[ramo(1,{examen:'2027-11-12'})],p2);
chk('una fecha mal puesta, a meses, no lo deja pegado',momento('2026-12-26')==='terminado');
estado('uc',[ramo(2)],p2);
chk('con todas sus notas en exámenes: terminado',momento('2026-12-03')==='terminado');
chk('con todas sus notas en octubre: cursando',momento('2026-10-20')==='cursando');
estado('uc',[ramo(1)],p2);
guardado.gradehub_cierre_visto='local|2026-2';
chk('ya vio su Wrapped: terminado',momento('2026-12-10')==='terminado');
delete guardado.gradehub_cierre_visto;
const hist=[{id:'h',label:'2026-2',archivedAt:Date.parse('2026-12-18T15:00:00Z'),ramos:[ramo(2)]}];
estado('uc',[],{historial:hist});
chk('archivó: entre semestres, y en marzo empezando',momento('2026-12-26')==='entre'&&momento('2027-03-05')==='empezando');
estado('uc',[]);
chk('cuenta sin nada: nuevo',momento('2026-12-26')==='nuevo');
estado('uc',[ramo(1,{id:id('2026-12-22')})],{historial:hist,periodoRamos:'2027-1'});
chk('ya cargó los de 2027-1: entre',momento('2027-01-20')==='entre');
estado('uc',[ramo(1)],{...p2,verano:{hasta:'2027-03-01'}});
chk('marcó TAV: verano',momento('2027-01-10')==='verano');

console.log('\n=== Lo que cambia en las pantallas ===');
estado('uc',[ramo(1)],p2);
// En esta rama el armador existe solo dentro de la app.
ctx.window.Capacitor={isNativePlatform:()=>true};
chk('sin archivar, el armador ya sale en Herramientas',run('herramientasInicioDisponibles()').some(x=>x[0]==='proximo'));
delete ctx.window.Capacitor;
chk('y ya no pide notas para aprobar ni clases',!['necesita','margen','clase','feriado'].includes(run('lineaHoyInicio(new Date("2026-12-26T15:00:00Z"))')?.tipo));
chk('terminado el semestre la semana va sin clases; en exámenes no se tocan',run('clasesTerminadasHorario(new Date("2026-12-17T15:00:00Z"))')===true&&run('clasesTerminadasHorario(new Date("2026-12-01T15:00:00Z"))')===false);
run('renderHome()');
chk('el saludo dice que está cerrando',/^Cerrando 2026.2/.test(el('home-greeting').innerHTML));

console.log('\n=== Inscripción oficial ===');
const toma=dia=>{ctx.__d=dia+'T15:00:00Z';return run('tomasTemporada(new Date(__d))');};
chk('UC: desde tres semanas antes hasta el 18 de enero',!toma('2026-12-13')&&toma('2026-12-14')&&toma('2027-01-18')&&!toma('2027-01-19'));
chk('la tarjeta dice las fechas',run('textoTomaOficial(new Date("2026-12-26T15:00:00Z"))')==='En la UC es del 4 al 18 de enero. ');
estado('fen',[ramo(1)],p2);
chk('sin fecha oficial, la regla de siempre',toma('2027-01-25')&&run('textoTomaOficial()')==='');

console.log('\n=== La toma en Inicio se va al cargar el semestre que viene ===');
const tarjeta=dia=>aLas(dia,'tomasDisponible(S,Date.now())');
const nuevoRamo=ramo(0,{id:id('2027-01-01','ccccc'),categorias:[{id:'a',nombre:'Prueba',peso:100,notas:[]}]});
for(const t of ['fen','uc']){
  estado(t,[],{historial:hist});
  chk(t+': archivado y sin ramos, sale',tarjeta('2027-01-02')===true);
  estado(t,[nuevoRamo],{historial:hist,periodoRamos:'2027-1'});
  chk(t+': al agregar un ramo de 2027-1 se va',tarjeta('2027-01-02')===false);
  estado(t,[nuevoRamo]);
  chk(t+': cuenta nueva que carga en enero, también',tarjeta('2027-01-02')===false);
  estado(t,[ramo(1)],p2);
  chk(t+': con 2026-2 sin archivar sigue',tarjeta('2027-01-02')===true);
  estado(t,[ramo(1),nuevoRamo],p2);
  chk(t+': sin archivar pero con uno de 2027-1, se va',tarjeta('2027-01-02')===false);
  estado(t,[nuevoRamo],{historial:hist,periodoRamos:'2027-1',tomasRamos:[{id:'t',fecha:'2027-01-11',hora:'10:00'}]});
  chk(t+': con una toma anotada por delante se queda',tarjeta('2027-01-02')===true&&tarjeta('2027-01-12')===false);
  estado(t,[ramo(1,{id:id('2027-01-01','ddddd')})]);
  chk(t+': si carga en enero uno ya con notas es del que pasó, y sigue',tarjeta('2027-01-02')===true);
  estado(t,[nuevoRamo],{historial:hist,verano:{hasta:'2027-03-01'}});
  chk(t+': en TAV o verano sigue',tarjeta('2027-01-02')===true);
}

console.log('\n=== ¿Es de TAV? ===');
const quizas=dia=>aLas(dia,'ramosQuizasDeVerano(new Date(__d)).map(r=>r.nombre)').join();
const tav=ramo(0,{id:id('2027-01-05','bbbbb'),nombre:'Ramo de enero',categorias:[]});
estado('uc',[ramo(1),tav],p2);
chk('pregunta solo por el agregado en enero',quizas('2027-01-06')==='Ramo de enero');
chk('fuera de la TAV no pregunta',quizas('2027-02-02')==='');
estado('uc',[{...tav,sigla:'MAT1610'}],{historial:hist,periodoRamos:'2027-1',horariosGuardados:[{id:'g',nombre:'Plan A',periodo:'2027-1',ramos:[{sigla:'MAT1610'}]}]});
chk('si está en su plan de 2027-1 no pregunta',quizas('2027-01-06')==='');
estado('fen',[tav],{historial:hist});
chk('sin fechas de verano oficiales no pregunta',quizas('2027-01-06')==='');
estado('uc',[ramo(1),tav],p2);
const antes=JSON.stringify(run('S.ramos'));
aLas('2027-01-06','cambiarVerano(true)');
chk('decir que sí deja el de enero en TAV y el otro en 2026-2',aLas('2027-01-06','S.ramos.map(r=>periodoDeRamo(r,S,new Date(__d)))').join()==='2026-2,2027-v');
chk('y no toca ramos ni notas',JSON.stringify(run('S.ramos'))===antes);

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
