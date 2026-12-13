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
