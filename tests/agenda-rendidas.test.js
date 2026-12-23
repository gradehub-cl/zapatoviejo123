// El historial de Agenda incluye todas las notas, aunque nunca tuvieron fecha,
// y nace colapsado mostrando una sola referencia.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return null},clientWidth:400,dataset:{},contains(){return true}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}}),scrollBy(){}},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:stub,querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},requestAnimationFrame:f=>f(),setTimeout,clearTimeout,console,getComputedStyle:()=>({getPropertyValue:()=> '0ms'})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const estado={ramos:[{id:'r1',nombre:'Cálculo',color:'#123456',gates:[],categorias:[
  {id:'c1',nombre:'Prueba',peso:50,directNota:true,fecha:'2026-09-01',notas:[{id:'n1',nombre:'Prueba',valor:5.5,peso:1}]},
  {id:'c2',nombre:'Controles',peso:50,directNota:true,slots:2,notas:[{id:'n2',nombre:'Control 1',valor:4.8,peso:1,slot:0},{id:'n3',nombre:'Control 2',valor:6.1,peso:1,slot:1}]},
]}]};
run(`S=normalize(${JSON.stringify(estado)})`);

console.log('\n=== Todas las notas llegan al fondo de Agenda ===');
const rendidas=JSON.parse(run('JSON.stringify(agendaRendidas().map(e=>({nombre:e.nota.nombre,fecha:e.fecha})))'));
chk('incluye las tres evaluaciones con nota',rendidas.length===3);
chk('incluye las dos que nunca tuvieron fecha',rendidas.filter(e=>e.fecha===null).length===2);
chk('la fechada más reciente queda como referencia inicial',rendidas[0].nombre==='Prueba');

console.log('\n=== La sección nace colapsada ===');
let html=run('agendaRendidasHTML(agendaRendidas(),[])');
chk('cerrada anuncia el total',/Ya rendidas/.test(html)&&/>3</.test(html));
chk('cerrada muestra solo la última',/Prueba/.test(html)&&!/Control 1/.test(html)&&!/Control 2/.test(html));
chk('la evaluación directa conserva su peso',/50%/.test(html)&&!/Peso variable/.test(html));
chk('la nota sin fecha se rotula sin inventar una',/Sin fecha/.test(run("agendaRendidaHTML(agendaRendidas().find(e=>e.nota.id==='n2'))")));

console.log('\n=== Se puede desplegar y volver a cerrar ===');
run('toggleRendidasAgenda()');
html=run('agendaRendidasHTML(agendaRendidas(),[])');
chk('abierta muestra las tres',/Prueba/.test(html)&&/Control 1/.test(html)&&/Control 2/.test(html));
chk('el control explica cómo volver a la última',/Ver última/.test(html));
run('toggleRendidasAgenda()');
chk('al cerrar vuelve a una sola',!(/Control 1/.test(run('agendaRendidasHTML(agendaRendidas(),[])'))));
chk('con varias, el control sigue ahí',/data-agenda-action="toggle-rendidas"/.test(run('agendaRendidasHTML(agendaRendidas(),[])'))&&/Ver todas/.test(run('agendaRendidasHTML(agendaRendidas(),[])')));

console.log('\n=== Con una sola no hay control que no haga nada ===');
const estadoUna={ramos:[{id:'r9',nombre:'Química',color:'#224466',gates:[],categorias:[
  {id:'q1',nombre:'Prueba única',peso:100,directNota:true,fecha:'2026-09-01',notas:[{id:'qn1',nombre:'Prueba única',valor:5.5,peso:1}]},
]}]};
run(`S=normalize(${JSON.stringify(estadoUna)})`);
const htmlUna=run('agendaRendidasHTML(agendaRendidas(),[])');
chk('no trae el botón de desplegar',!/data-agenda-action="toggle-rendidas"/.test(htmlUna)&&!/Ver todas/.test(htmlUna)&&!/aria-expanded/.test(htmlUna));
chk('sí trae el encabezado, el contador y la evaluación',/Ya rendidas/.test(htmlUna)&&/class="ag-count">1</.test(htmlUna)&&/Prueba única/.test(htmlUna));
run('agendaRendidasAbiertas=true');
chk('aunque el estado quedara abierto, con una sigue sin botón',!/toggle-rendidas/.test(run('agendaRendidasHTML(agendaRendidas(),[])')));
run('agendaRendidasAbiertas=false');
run(`S=normalize(${JSON.stringify(estado)})`);

console.log('\n=== Funciona aunque ninguna rendida tenga fecha ===');
run("delete S.ramos[0].categorias[0].fecha;agendaRendidasAbiertas=false;(agendaVista='evaluaciones',renderAgenda())");
chk('no cae en la pantalla vacía',/Ya rendidas/.test(stub.innerHTML)&&/Control 2/.test(stub.innerHTML));

console.log('\n=== El detalle muestra la nota como se escribió, igual que la fila ===');
const estadoNotas={ramos:[{id:'r2',nombre:'Física',color:'#654321',gates:[],categorias:[
  {id:'d1',nombre:'Prueba 1',peso:30,directNota:true,notas:[{id:'m1',nombre:'Prueba 1',valor:3.95,peso:1}]},
  {id:'d2',nombre:'Prueba 2',peso:30,directNota:true,notas:[{id:'m2',nombre:'Prueba 2',valor:5.14,peso:1}]},
  {id:'d3',nombre:'Prueba 3',peso:40,directNota:true,notas:[{id:'m3',nombre:'Prueba 3',valor:5.4,peso:1}]},
]}]};
run(`S=normalize(${JSON.stringify(estadoNotas)})`);
const tituloDe=id=>run(`referenciaEvaluacionAgenda(agendaRendidas().find(e=>e.nota.id==='${id}')).titulo`);
chk('3,95 no se redondea a 4,0',tituloDe('m1')==='Nota registrada: 3,95'&&!/4,0/.test(tituloDe('m1')));
chk('5,14 conserva sus dos decimales',tituloDe('m2')==='Nota registrada: 5,14');
chk('5,4 sigue igual',tituloDe('m3')==='Nota registrada: 5,4');
chk('la fila y el detalle dicen la misma nota',
  />3,95</.test(run("agendaRendidaHTML(agendaRendidas().find(e=>e.nota.id==='m1'))"))
  &&/Nota registrada: 3,95/.test(run("detalleEvaluacionAgendaHTML(agendaRendidas().find(e=>e.nota.id==='m1'),[])")));
chk('con dos notas sigue el promedio a un decimal',
  run("referenciaEvaluacionAgenda({...agendaRendidas().find(e=>e.nota.id==='m1'),notas:[{id:'x1',valor:3.95,peso:1},{id:'x2',valor:5.14,peso:1}]}).titulo")==='Nota registrada: '+run('fmt(avgPond([{valor:3.95,peso:1},{valor:5.14,peso:1}]))'));
chk('sin notas no cambia el texto',
  run("referenciaEvaluacionAgenda({...agendaRendidas().find(e=>e.nota.id==='m1'),notas:[]}).titulo")==='Evaluación registrada');

console.log('\n=== En la escala de 0 a 100 un entero va sin decimal ===');
run("S.tenant='usm';S.ramos[0].categorias[0].notas[0].valor=62");
chk('la escala de prueba llega a 100',run('escalaNotas().max')===100);
chk('62 no pasa a 62,0',tituloDe('m1')==='Nota registrada: 62');

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
