require('./fijar-fecha')('2027-05-14');
// Con una universidad peruana la app dice «curso», «sílabo» y «ciclo», usa los
// feriados y la hora de Lima y escribe 14.33. Todo vive en peru.js, que se baja
// solo en ese caso. Se cambia lo que se ve, nunca lo que la persona escribió ni
// lo que se guarda.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const eq=(n,a,b)=>chk(`${n} (${a})`,a===b);
const B='peru.js',orden=JSON.parse(leer('src/orden.json'));

chk('es un bundle que termina marcándose como cargado',orden[B].at(-1)==='src/peru/fin-de-archivo.js'&&leer('src/peru/fin-de-archivo.js').includes("['peru.js']=true"));
chk('el HTML no lo pide al abrir',!leer('index.html').includes(B));
chk('el service worker guarda la copia versionada',/RECURSOS_ADICIONALES = [^\n]*\|peru\\\.js/.test(leer('sw.js')));
chk('el deploy lo publica y lo declara',leer('.github/workflows/deploy.yml').includes(' '+B+' ')&&/^\/peru\.js$/m.test(leer('_headers')));

const pedidos=[],nodo=()=>({style:{setProperty(){},removeProperty(){},getPropertyValue:()=>''},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},setAttribute(){},removeAttribute(){},getAttribute:()=>null,appendChild(){},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],remove(){},value:'',innerHTML:'',textContent:'',nodeType:1});
const ctx={console,setTimeout,clearTimeout,URL,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{share:d=>JSON.stringify(d)},CanvasRenderingContext2D:class{fillText(t){return t;}},location:{href:'https://gradehub.cl/',search:'',hash:'',pathname:'/',origin:''},
  addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},NodeFilter:{SHOW_TEXT:4,SHOW_ELEMENT:1},
  MutationObserver:class{observe(){}disconnect(){}},
  document:{documentElement:nodo(),body:nodo(),addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:nodo,createElement:nodo,createTreeWalker:()=>({nextNode:()=>false}),
    head:{appendChild(s){if(s.src){pedidos.push(s.src);setTimeout(()=>{vm.runInContext(leer(B),ctx);s.onload();},0);}}}}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx),espera=()=>new Promise(r=>setTimeout(r,10));
(async()=>{
  run("S={...S,tenant:'uc',ramos:[],historial:[]};applyTheme()");await espera();
  chk('una cuenta chilena no lo descarga',!pedidos.some(p=>p.includes('peru')));
  eq('Chile: 18 de septiembre es feriado',run("feriadoHorario('2027-09-18')"),'Fiestas Patrias');
  run("S.tenant='peupc'");
  eq('Perú, antes de que llegue: no muestra feriados chilenos',run("feriadoHorario('2027-09-18')"),null);
  run('applyTheme();applyTheme()');await espera();
  eq('una cuenta peruana lo pide una sola vez',pedidos.filter(p=>p.includes('peru')).length,1);
  eq('28 de julio es feriado',run("feriadoHorario('2027-07-28')"),'Fiestas Patrias');
  eq('18 de septiembre no',run("feriadoHorario('2027-09-18')"),null);
  // A las 00:30 UTC del 15 de mayo son las 20:30 en Santiago y las 19:30 en Lima.
  eq('la hora es la de Lima',run("partesHorarioChile('2027-05-15T00:30:00Z').hour"),'19');
  eq('sugiere sus evaluaciones',run("sugerenciasEvaluacion('peupc')[0]"),'Práctica calificada 1');
  eq('cada una con los nombres de su reglamento',run("sugerenciasEvaluacion('peunmsm').slice(0,3).join()"),'Evaluación de proceso,Evaluación parcial,Evaluación final');
  eq('las numeradas salen una por una',run("sugerenciasEvaluacion('peunalm').slice(0,4).join()"),'Paso 1,Paso 2,Paso 3,Examen parcial');
  eq('sin reglamento leído quedan las comunes',run("vocabularioEvaluacion('peuss').ejemplo"),'Práctica calificada');
  chk('ninguna sigla de la lista está mal escrita',run("EVALUACIONES_PERU_POR_U.split('\\n').every(l=>{const t=TENANTS['pe'+l.split(':')[0]];return t&&t.pais==='pe';})"));
  chk('los nombres quedan completos y sin repetir',run("Object.entries(VOCABULARIO_EVALUACION_POR_TENANT).filter(([t])=>TENANTS[t]&&TENANTS[t].pais==='pe').every(([,v])=>v.ejemplo&&new Set(v.nombres).size===v.nombres.length&&v.nombres.every(n=>n.length>3&&!/[*|]/.test(n)))"));
  eq('Villarreal parte a las 8 en horas de 50 minutos',run("bloquesHorarioDe('peunfv').bloques.slice(0,2).map(b=>b.inicio+'-'+b.fin).join()"),'08:00-08:50,08:50-09:40');
  eq('San Martín: solo Ingeniería y Arquitectura tienen tabla',run("bloquesHorarioDe('peusmp','Ingeniería Civil').bloques[18].fin+' '+bloquesHorarioDe('peusmp','Derecho')"),'22:15 null');

  ctx.p=(t,propios=[])=>run('palabrasPeru')(t,propios);
  for(const [a,b] of [
    ['Mis ramos','Mis cursos'],['Agregar ramo','Agregar curso'],['Ramos','Cursos'],['RAMOS','CURSOS'],['3 ramos · 12 créditos','3 cursos · 12 créditos'],
    ['Sube el programa de este ramo','Sube el sílabo de este curso'],['Promedio del semestre','Promedio del ciclo'],['Sem. 4 · 2027-1','Ciclo 4 · 2027-1'],
    ['Antes de la toma de ramos','Antes de la matrícula'],['Las tomas de ramos','Las matrículas'],['Listo. Ramos con nota','Listo. Cursos con nota'],['(ramo)','(curso)'],
    ['Promedio 14,33','Promedio 14.33'],['sube tu 14,11, según tus créditos','sube tu 14.11, según tus créditos'],[',55','.55'],['13,33% de 40%','13.33% de 40%'],
    ['Programación','Programación'],['Me programaron tarde','Me programaron tarde'],['Ramón','Ramón'],['https://gradehub.cl/','https://gradehub.cl/'],
    ['Juan Ramos','Juan Ramos'],['Ramos Pérez, Juan','Ramos Pérez, Juan'],['Ramos, Juan','Ramos, Juan'],['J. Ramos','J. Ramos'],['Lunes 1, 2, 3','Lunes 1, 2, 3'],['1,2,3','1,2,3'],
  ])eq(`«${a}»`,ctx.p(a),b);
  eq('el nombre que puso la persona no cambia',ctx.p('Semestre de Física · 2 ramos',['Semestre de Física']),'Semestre de Física · 2 cursos');
  eq('pasarlo dos veces da lo mismo',ctx.p(ctx.p('Tus ramos del semestre: 14,5')),'Tus cursos del ciclo: 14.5');
  run("S.ramos=[{id:'a',nombre:'Programa de Arte',categorias:[{nombre:'Semestre I',notas:[]}]}]");
  eq('los nombres propios salen de sus cursos',run('textosPropiosPeru().sort().join()'),'Programa de Arte,Semestre I');

  // Lo que no pasa por la pantalla.
  eq('avisos y widgets usan sus palabras',run("GH_TEXTO_PAIS('Te queda 1 ramo del semestre · 13,5')"),'Te queda 1 curso del ciclo · 13.5');
  eq('un enlace va tal cual',run("GH_TEXTO_PAIS('Mi ramo https://gradehub.cl/programa?x=1,5')"),'Mi curso https://gradehub.cl/programa?x=1,5');
  eq('un código también',run("GH_TEXTO_PAIS('PRO-RAMO')"),'PRO-RAMO');
  eq('las imágenes que se comparten',run("new CanvasRenderingContext2D().fillText('Mis ramos')"),'Mis cursos');
  eq('lo que se comparte',run("navigator.share({title:'Mi ramo',text:'Mira este ramo',url:'https://gradehub.cl/ramo'})"),'{"title":"Mi curso","text":"Mira este curso","url":"https://gradehub.cl/ramo"}');
  chk('el calendario que se exporta declara Lima',run("agendaEvents=()=>[];buildICS()").includes('X-WR-TIMEZONE:America/Lima'));

  run("S.tenant='uc';applyTheme()");
  eq('y todo vuelve a como estaba',run("[new CanvasRenderingContext2D().fillText('Mis ramos'),navigator.share({text:'Mi ramo'}),GH_TEXTO_PAIS].join()"),'Mis ramos,{"text":"Mi ramo"},');
  eq('al volver a una universidad chilena, hora de Santiago',run("partesHorarioChile('2027-05-15T00:30:00Z').hour"),'20');
  eq('y sus feriados',run("feriadoHorario('2027-09-18')"),'Fiestas Patrias');
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
