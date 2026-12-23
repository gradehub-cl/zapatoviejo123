// La frase de hoy bajo el saludo de Inicio (src/render-main/hoy-inicio.js).
require('./fijar-fecha')('2026-10-20');
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},innerHTML:'',textContent:'',hidden:false,addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,querySelector(){return this.boton||(this.boton=nodo());},querySelectorAll:()=>[],closest:()=>null,remove(){},focus(){}});
const ids={},el=id=>ids[id]||(ids[id]=nodo());
const ctx={console,setTimeout,clearTimeout,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},
  window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},
  document:{documentElement:nodo(),body:nodo(),addEventListener(){},querySelector:()=>nodo(),querySelectorAll:()=>[],getElementById:el,createElement:nodo}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const estado=(ramos,o={})=>{ctx.__e=JSON.stringify({tenant:'uc',ramos,historial:[],onboardingDone:true,...o});vm.runInContext('S={...S,periodoRamos:undefined,...JSON.parse(__e)};',ctx);};
const linea=iso=>{ctx.__d=iso;return vm.runInContext('lineaHoyInicio(new Date(__d))',ctx);};
const cat=(id,nombre,peso,notas=[],o={})=>({id,nombre,peso,notas:notas.map(([valor,fecha],i)=>({id:id+i,nombre,valor,peso:1,slot:i,...(fecha?{fecha}:{})})),...(notas.length>1?{slots:notas.length}:{}),...o});
const ramo=(id,nombre,categorias,o={})=>({id,nombre,color:'#456',creditos:10,categorias,...o});
const A=()=>ramo('a','Ramo A',[cat('a1','Prueba',50,[[5,'2026-09-10']]),cat('a2','Examen',50)]);
const B=()=>ramo('b','Ramo B',[cat('b1','Prueba',60,[[3,'2026-09-11']]),cat('b2','Examen',40)]);

console.log('\n=== Lo que tiene fecha manda ===');
const conPrueba=(fecha,hora)=>{const r=B();r.categorias[1].fecha=fecha;if(hora)r.categorias[1].hora=hora;return r;};
estado([A(),conPrueba('2026-10-21','17:30')]);
let x=linea('2026-10-20T15:00:00Z');
chk('prueba mañana: cuál, cuándo y con cuánto queda aprobando',x.tipo==='evaluacion'&&x.titulo==='Examen de Ramo B'&&x.detalle.startsWith('Mañana a las 17:30. Con un ')&&x.ramoId==='b');
const pide=Number(/Con un (\d,\d)/.exec(x.detalle)[1].replace(',','.'));
const final=v=>{ctx.__v=v;return vm.runInContext(`(()=>{const r=JSON.parse(JSON.stringify(S.ramos[1]));r.categorias[1].notas=[{id:'z',nombre:'Examen',valor:__v,peso:1}];return notaAprobadaRamo(r,ramoAvg(r));})()`,ctx);};
chk('la nota que pide alcanza de verdad y una décima menos no',final(pide)===true&&final(Math.round((pide-.1)*10)/10)===false);
chk('el mismo día dice Hoy',linea('2026-10-21T12:00:00Z').detalle.startsWith('Hoy a las 17:30.'));
chk('ya rendida, deja de ser la de hoy',linea('2026-10-21T22:00:00Z').tipo!=='evaluacion');
chk('en la semana dice el día',linea('2026-10-17T15:00:00Z').detalle.startsWith('El miércoles 21 a las 17:30.'));
chk('a más de siete días no se adelanta',linea('2026-10-12T15:00:00Z').tipo!=='evaluacion');
const sinNota=ramo('c','Ramo C',[cat('c1','Control',30,[],{fecha:'2026-10-21'}),cat('c2','Examen',70)]);
estado([sinNota]);
chk('sin notas en el ramo dice cuánto vale',linea('2026-10-20T15:00:00Z').detalle==='Mañana. Vale 30% del ramo.');
estado([sinNota,conPrueba('2026-10-21')]);
chk('dos el mismo día: lo avisa',/Ese día tienes otra evaluación\.$/.test(linea('2026-10-20T15:00:00Z').detalle));

console.log('\n=== Clases y feriados ===');
const bloque=(id,dias,inicio,fin,sala='')=>({id,dias,inicio,fin,sala,tipo:''});
estado([{...A(),horario:[bloque('h1',['M'],'10:00','11:20','Sala B12')]},{...B(),horario:[bloque('h2',['M'],'16:00','17:20')]}]);
x=linea('2026-10-20T12:00:00Z');
chk('antes de la primera clase: hora, sala y cuántas quedan',x.tipo==='clase'&&x.titulo==='Ramo A a las 10:00'&&x.detalle==='Sala B12. Después te queda 1 clase.');
chk('en plena clase dice hasta cuándo',linea('2026-10-20T13:30:00Z').titulo==='Ramo A, hasta las 11:20');
chk('la última lo dice',linea('2026-10-20T16:00:00Z').detalle==='Es tu última clase de hoy.');
chk('terminadas las clases, pasa a otra lectura',linea('2026-10-20T21:00:00Z').tipo!=='clase');
estado([A()],{periodoRamos:'2027-1'});
x=linea('2027-06-27T15:00:00Z');
chk('feriado de lunes: se dice el domingo',x.tipo==='feriado'&&x.detalle==='San Pedro y San Pablo.');
chk('un feriado que cae sábado no',linea('2027-04-30T15:00:00Z').tipo!=='feriado');

console.log('\n=== Sin nada con fecha, una lectura distinta cada día ===');
estado([A(),B()]);
const dias=[...Array(8)].map((_,i)=>linea(new Date(Date.parse('2026-10-20T15:00:00Z')+i*864e5).toISOString()));
chk('nunca repite la de ayer',dias.every((d,i)=>d&&(!i||d.titulo!==dias[i-1].titulo)));
chk('no cambia dentro del mismo día',linea('2026-10-20T11:00:00Z').titulo===linea('2026-10-21T01:00:00Z').titulo);
const necesita=dias.filter(d=>d.tipo==='necesita');
chk('dice con cuánto apruebas y cómo vas',necesita.some(d=>/^Con un \d,\d en lo que queda apruebas Ramo [AB]$/.test(d.titulo)&&/^Vas \d,\d, con \d+% evaluado\.$/.test(d.detalle)));
chk('usa la misma cifra que la ficha',necesita.every(d=>{ctx.__id=d.ramoId;return d.titulo.includes(' '+vm.runInContext('nfNecesaria(notaNecesaria(S.ramos.find(r=>r.id===__id)))',ctx)+' ');}));
estado([ramo('d','Ramo D',[cat('d1','Prueba',80,[[1,'2026-09-10']]),cat('d2','Examen',20)])]);
chk('si ya no alcanza, no lo repite cada día',linea('2026-10-20T15:00:00Z')===null);
estado([ramo('e','Ramo E',[cat('e1','Prueba',50,[[5,'2026-09-10']])])]);
chk('con peso sin declarar no promete una cifra',linea('2026-10-20T15:00:00Z')===null);
estado([ramo('f','Ramo F',[cat('f1','Pruebas',60,[[4,'2026-09-10'],[6.5,'2026-10-19']]),cat('f2','Examen',40)])]);
x=linea('2026-10-20T15:00:00Z');const x2=linea('2026-10-21T15:00:00Z');
chk('cuenta la subida de la última semana',[x,x2].some(d=>/^Tu promedio subió de 4,0 a 5,3 en una semana$/.test(d.titulo)&&d.pestana==='stats'));
estado([ramo('g','Ramo G',[cat('g1','Prueba',50),cat('g2','Examen',50)])]);
chk('recién partiendo, sin notas ni fechas, no sale',linea('2026-08-20T15:00:00Z')===null);

console.log('\n=== Entre semestres ===');
const cerrado=(label,v,at)=>({id:label,label,archivedAt:Date.parse(at),gpa:v,ramos:[ramo(label+'1','Ramo Uno',[cat(label+'c','Final',100,[[v]])]),ramo(label+'2','Ramo Dos',[cat(label+'d','Final',100,[[v-1]])])]});
estado([],{historial:[cerrado('2026-2',6,'2026-12-20'),cerrado('2026-1',5,'2026-07-15')]});
const vac=[0,1,2].map(i=>linea(new Date(Date.parse('2026-12-23T15:00:00Z')+i*864e5).toISOString()));
chk('tres días, tres lecturas',new Set(vac.map(v=>v&&v.tipo)).size===3);
const vuelta=vac.find(v=>v.tipo==='vuelta'),i=vac.indexOf(vuelta);
chk('cuenta los días hasta las clases con el calendario oficial',vuelta.titulo===`Quedan ${70-i} días de vacaciones`&&vuelta.detalle==='Las clases empiezan el miércoles 3 de marzo.');
chk('no inventa la fecha si la universidad no la publicó',(()=>{vm.runInContext("S.tenant='uai'",ctx);return [0,1,2,3].every(k=>linea(new Date(Date.parse('2026-12-23T15:00:00Z')+k*864e5).toISOString()).tipo!=='vuelta');})());
estado([A()],{historial:[cerrado('2026-1',5,'2026-07-15')]});
chk('en enero, con 2026-2 sin archivar, no pide notas para aprobar',[8,9,10].every(d=>{const v=linea(`2027-01-${String(d).padStart(2,'0')}T15:00:00Z`);return !v||!['necesita','margen','clase'].includes(v.tipo);}));

console.log('\n=== En la pantalla ===');
estado([ramo('a"b','<i>Ramo</i>',[cat('a1','Prueba',50,[[5,'2026-09-10']]),cat('a2','Examen',50,[],{fecha:'2026-10-21'})])]);
vm.runInContext("renderHoyInicio(new Date('2026-10-20T15:00:00Z'))",ctx);
chk('es un botón y escapa el nombre',/^<button type="button" class="home-hoy-linea"><strong>Examen de &lt;i&gt;Ramo/.test(el('home-hoy').innerHTML)&&el('home-hoy').hidden===false);
chk('la misma prueba no se repite abajo',el('home-insights').style.display==='none');
vm.runInContext("lineaHoyInicio=()=>{throw Error('dato raro')};console={...console,warn(){}};renderHoyInicio()",ctx);
chk('si algo falla, se esconde y no rompe Inicio',el('home-hoy').hidden===true&&el('home-hoy').innerHTML==='');
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
