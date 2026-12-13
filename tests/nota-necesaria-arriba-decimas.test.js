// Con «Redondeo: hacia arriba» y décimas, la búsqueda de la nota necesaria
// terminaba justo sobre el borde (3,500000001). La pantalla mostraba 3,5, pero
// con 3,5 la final quedaba en 3,9: le decía al estudiante una nota que no le
// alcanzaba. Además, una nota necesaria entre 7,0 y 7,05 se leía «imposible»
// en la ficha y «necesitas 7,1» en Inicio, Agenda y Estadísticas.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js'].forEach(f=>vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const S=g('S');
const final=r=>{S.ramos=[r];return g('notaFinalOficial')(g('ramoAvg')(r));};
const conNota=(r,v)=>({...r,categorias:r.categorias.map(c=>c.notas.length?c:{...c,notas:[{id:'p'+c.id,valor:v,peso:1}]})});

console.log('\n=== Hacia arriba + décimas: la décima mostrada alcanza ===');
[[4,4],[3,4],[2,4],[1,4],[4,5],[2,5.5]].forEach(([decimas,meta])=>{
  const r={id:'r',nombre:'Ramo arriba',redondeoFinal:'arriba',origen:null,gates:[],
    categorias:[{id:'a',nombre:'Prueba',peso:100,notas:[]}],
    bonus:[{id:'b1',destino:'final',entrada:'decimas',max:5}],bonusIngresado:{b1:decimas}};
  S.ramos=[r];
  const nec=g('notaNecesaria')(r,meta);
  const mostrada=Number(g('nfNecesariaDato')(nec));
  const f=final(conNota(r,mostrada));
  chk(`${decimas} décimas, meta ${meta}: muestra ${mostrada} y la final queda ${f}`,f>=meta);
  // Y no pide de más: una décima menos ya no alcanza.
  const menos=Math.round((mostrada-0.1)*10)/10;
  if(menos>=1)chk(`  con ${menos} no alcanza`,final(conNota(r,menos))<meta);
});

console.log('\n=== UDD con Examen y «hacia arriba»: la décima mostrada aprueba ===');
// Todo ramo UDD con Examen pasa por la proyección (la regla del reglamento lo
// agrega como compuerta). El borde 3,900000001 se mostraba 3,9 y con 3,9 en
// todo la final quedaba en 3,9: reprobaba con la nota que la app pedía.
S.tenant='udd';
[[3.9,4],[4.6,3.7],[3.2,4.3]].forEach(([s1,esperada])=>{
  const r={id:'u',nombre:'Ramo UDD',origen:{tenant:'udd'},gates:[],redondeoFinal:'arriba',categorias:[
    {id:'s1',nombre:'Solemne 1',peso:30,notas:[{id:'n1',valor:s1,peso:1}]},
    {id:'s2',nombre:'Solemne 2',peso:30,notas:[]},
    {id:'ex',nombre:'Examen',peso:40,notas:[]}]};
  S.ramos=[r];
  const mostrada=Number(g('nfNecesariaDato')(g('notaNecesaria')(r,4)));
  chk(`Solemne 1 = ${s1}: pide ${mostrada} y con eso aprueba`,mostrada===esperada&&final(conNota(r,mostrada))>=4);
  chk(`  con ${Math.round((mostrada-0.1)*10)/10} no aprueba`,final(conNota(r,Math.round((mostrada-0.1)*10)/10))<4);
});
S.tenant='uc';

console.log('\n=== Descarte y décimas: se decide con la nota oficial ===');
// 3,9499999 es 4,0 en pantalla (gh_notaOficial) y 3,9 en `.value`: se pedía
// una décima de más o se decía «ya no alcanza» cuando sí alcanzaba.
const conDescarte={id:'d',nombre:'Con descarte',origen:null,gates:[],categorias:[
  {id:'t',nombre:'Tareas',peso:15,slots:2,notas:[{id:'t0',valor:4.0,peso:1,slot:0},{id:'t1',valor:4.2,peso:1,slot:1}]},
  {id:'c',nombre:'Controles',peso:85,slots:5,dropLowest:{count:1},notas:[]}]};
S.ramos=[conDescarte];
const necDescarte=Number(g('nfNecesariaDato')(g('notaNecesaria')(conDescarte,5)));
const controles=v=>({...conDescarte,categorias:[conDescarte.categorias[0],{...conDescarte.categorias[1],notas:[0,1,2,3,4].map(i=>({id:'c'+i,valor:v,peso:1,slot:i}))}]});
chk(`meta 5,0 con descarte pide ${necDescarte}, no 5,2`,necDescarte===5.1&&final(controles(5.1))>=5);
const conDecimas=(p1,dec)=>({id:'x',nombre:'Con décimas',origen:null,gates:[],
  categorias:[{id:'p',nombre:'Pruebas',peso:50,notas:[{id:'p1',valor:p1,peso:1}]},{id:'e',nombre:'Examen',peso:50,notas:[]}],
  bonus:[{id:'b',entrada:'decimas',max:5,destino:'final'}],bonusIngresado:{b:dec}});
const r46=conDecimas(2.3,5);S.ramos=[r46];
const nec46=Number(g('nfNecesariaDato')(g('notaNecesaria')(r46,4)));
chk(`2,3 y 5 décimas pide ${nec46}, no 4,7`,nec46===4.6&&final(conNota(r46,4.6))>=4&&final(conNota(r46,4.5))<4);

console.log('\n=== Necesitar entre 7,0 y 7,05 es «ya no alcanza» en todas las pantallas ===');
const imposible={id:'r2',nombre:'Ramo sin salida',origen:null,gates:[],categorias:[
  {id:'i1',nombre:'Interrogación 1',peso:60,notas:[{id:'n1',valor:1.9,peso:1}]},
  {id:'ex',nombre:'Examen',peso:40,notas:[]}]};
S.ramos=[imposible];
const nec=g('notaNecesaria')(imposible);
chk(`necesita ${nec} (> 7)`,nec>7&&nec<7.05);
chk('con 7,0 en el examen la final no llega a 4,0',final(conNota(imposible,7))<4);
const fuentes=['src/app/agenda-prioridad.js','src/app/agenda-datos.js','src/app/estadisticas-piezas.js','src/render-main/estadisticas.js','src/render-agenda/tarjetas.js','src/render-agenda/agenda-dia-mes.js','src/render-agenda/estado-y-orden.js','src/marketplace/alumnos-lista.js','src/marketplace/alumnos-resumen.js','src/marketplace/alumnos-evolucion.js'];
fuentes.forEach(f=>chk(`${f} compara contra el máximo, sin 0,05 de holgura`,!/escalaNotas\(\)\.max\+0\.05|necesita[<>]=?7\.05/.test(fs.readFileSync(raiz+f,'utf8'))));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
