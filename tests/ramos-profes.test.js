// Ramos y profes (solo app): GradeHub Score de 1 a 10 con lo que ya publican
// las RPC de opiniones y notas finales, y la pestaña que reemplaza a
// Estadísticas solo en la app. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(k,v){this['_'+k]=v;},removeAttribute(){},getAttribute(k){return this['_'+k]??null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nuevoStub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},querySelector:()=>null,querySelectorAll:()=>[],body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const sc=o=>vm.runInContext(`gradehubScore(${JSON.stringify(o)})`,ctx);

// Fórmula: 1 + 9 × (30% facilidad + 25% recomiendan + 25% aprueban + 20% diferencia).
chk('todo al máximo da 10',sc({facilidad:5,recomiendan:10,aprueban:100,diferencia:0.5}).valor===10);
chk('todo al mínimo da 1',sc({facilidad:1,recomiendan:0,aprueban:0,diferencia:-1.5}).valor===1);
const medio=sc({facilidad:3,recomiendan:5,aprueban:50,diferencia:-0.5});
chk('todo al medio da 5,5',medio.valor===5.5&&medio.completo===true);
// Caso concreto: facilidad 1,9; recomiendan 5; aprueba 50%; diferencia −0,8.
// 0,3·0,225 + 0,25·0,5 + 0,25·0,5 + 0,2·0,35 = 0,3875 → 1 + 9·0,3875 = 4,49 → 4,5.
chk('caso exigente da 4,5',sc({facilidad:1.9,recomiendan:5,aprueban:50,diferencia:-0.8}).valor===4.5);
chk('la diferencia se topa (+3 cuenta como +0,5)',sc({facilidad:3,recomiendan:5,aprueban:50,diferencia:3}).valor===sc({facilidad:3,recomiendan:5,aprueban:50,diferencia:0.5}).valor);
// Sin diferencia, el promedio final ocupa su lugar: 7,0 = 1; 4,0 = 0.
chk('sin diferencia usa el promedio final',sc({aprueban:100,promedio:7}).valor===10&&sc({aprueban:0,promedio:4}).valor===1);
chk('solo opiniones alcanza',sc({facilidad:5,recomiendan:10}).valor===10&&sc({facilidad:5,recomiendan:10}).completo===false);
chk('solo notas alcanza',!!sc({aprueban:80,diferencia:0}));
// Desde 17-12 (Lucas): con opiniones basta facilidad o recomiendan; una nota suelta no.
chk('una opinión con una sola cifra alcanza',sc({facilidad:4})?.completo===false&&sc({recomiendan:9})?.completo===false);
chk('una nota suelta no alcanza',sc({promedio:6})===null&&sc({aprueban:80})===null);
chk('sin datos no hay score',sc({})===null);
chk('valores fuera de rango se ignoran',sc({facilidad:9,recomiendan:-1})===null&&sc({aprueban:120,diferencia:0})===null);
chk('null no cuenta como 0',sc({facilidad:null,recomiendan:null,aprueban:80,promedio:5.5})?.completo===false);

// Colores de Lucas: ≥7 verde, 5–6,9 amarillo, <5 rojo.
const col=v=>vm.runInContext(`colorScore(${v})`,ctx);
chk('7,0 es verde',col(7)==='var(--green)');
chk('6,9 es amarillo',col(6.9)==='var(--yellow)');
chk('5,0 es amarillo',col(5)==='var(--yellow)');
chk('4,9 es rojo',col(4.9)==='var(--red)');

// Solo en la app y no para profes.
vm.runInContext('enAppNativa=()=>false;esCuentaProfesor=()=>false;',ctx);
// Regla cambiada (Lucas 16-12, «prende todo»): también en la web.
chk('en la web también es Ramos y profes',vm.runInContext('ramosProfesActivo()',ctx)===true);
vm.runInContext('enAppNativa=()=>true;',ctx);
chk('en la app la pestaña es Ramos y profes',vm.runInContext('ramosProfesActivo()',ctx)===true);
vm.runInContext('esCuentaProfesor=()=>true;',ctx);
chk('una cuenta de profesor no la ve',vm.runInContext('ramosProfesActivo()',ctx)===false);
vm.runInContext('esCuentaProfesor=()=>false;ajustarPestanaRamosProfes();',ctx);
chk('la pestaña cambia de nombre accesible',el('nav-stats').getAttribute('aria-label')==='Ramos y profes');
vm.runInContext('esCuentaProfesor=()=>true;ajustarPestanaRamosProfes();esCuentaProfesor=()=>false;',ctx);
chk('y vuelve a Estadísticas para un profesor',el('nav-stats').getAttribute('aria-label')==='Estadísticas');
// Regla de Lucas (17-12): quien sigue en semestre (con ramos) ve Estadísticas.
chk('con ramos en curso NO es Ramos y profes',vm.runInContext('ramosProfesActivo({ramos:[{id:"r1"}]})',ctx)===false);
chk('sin ramos (entre semestres) sí',vm.runInContext('ramosProfesActivo({ramos:[]})',ctx)===true);
vm.runInContext('ajustarPestanaRamosProfes();var _r=S.ramos;S.ramos=[{id:"r1"}];ajustarPestanaRamosProfes();',ctx);
chk('al tener ramos la pestaña vuelve a Estadísticas',el('nav-stats').getAttribute('aria-label')==='Estadísticas');
vm.runInContext('S.ramos=_r;',ctx);
chk('renderStats no salta a Ramos y profes con ramos',/ramosProfesActivo\(\)\)\{refrescarHistorialHoja\(\);renderRamosProfes\(\);return;\}/.test(require('fs').readFileSync(__dirname+'/../src/render-main/estadisticas.js','utf8')));

// No coordinado (regla cambiada, Lucas 19-12): sin tabla de profes; cada profe es
// una variante del ramo con su propio GradeHub Score y sus cifras.
const notas={docentes:[{nombre:'Profe A',total:12,promedio:5.8,aprueban:90,diferencia:0.2},{nombre:'Profe B',total:11,promedio:4.3,aprueban:55,diferencia:-0.9},{nombre:'Profe C',total:2,promedio:6,aprueban:100}]};
const opin={docentes:[{nombre:'Profe A',opiniones:{total:6,facilidad:4.1,recomiendan_de_10:8}},{nombre:'Profe B',opiniones:{total:5,facilidad:2,recomiendan_de_10:4},estrellas:{total:4,promedio:4.8}}]};
ctx.__n={disponible:true,total:23,promedio:5.1,aprueban:73,...notas};ctx.__o={disponible:true,total:11,facilidad:3.1,recomiendan_de_10:6,...opin};
const vars=vm.runInContext('variantesRamoProfes(__n,__o)',ctx);
chk('una variante por profe con datos',vars.length===2&&vars.every(v=>/Profe [AB]/.test(v.nombre)));
chk('un grupo bajo el piso de 3 no aparece',!vars.some(v=>v.nombre==='Profe C'));
// A: facilidad 4,1 y recomiendan 8, 90% aprueba, diferencia +0,2 → score propio, mayor que el de B.
chk('cada variante tiene su propio score y van de mejor a peor',vars[0].nombre==='Profe A'&&vars[0].score.valor>vars[1].score.valor);
chk('el score de la variante usa solo los datos de ese profe',vars[0].score.valor===vm.runInContext("gradehubScore({facilidad:4.1,recomiendan:8,aprueban:90,diferencia:0.2,promedio:5.8}).valor",ctx));
const cab=vm.runInContext('encabezadoRamoProfesHTML(__n,__o,false)',ctx);
chk('no coordinado: solo las variantes, sin tabla de profes ni score del ramo',cab.solo===true&&/Con Profe A/.test(cab.html)&&/Con Profe B/.test(cab.html)&&!/rp-tabla|rp-hero/.test(cab.html));
chk('la variante muestra las estrellas del profe',/4,8 de 5 estrellas/.test(cab.html));
chk('sin saber si es coordinado, también variantes',vm.runInContext('encabezadoRamoProfesHTML(__n,__o,null)',ctx).solo===true);
const cabC=vm.runInContext('encabezadoRamoProfesHTML(__n,__o,true)',ctx);
chk('coordinado: score del ramo y nada de variantes',typeof cabC==='string'&&/rp-hero/.test(cabC)&&!/Con Profe/.test(cabC));
chk('sin datos por profe: igual que antes',typeof vm.runInContext("encabezadoRamoProfesHTML(null,{disponible:true,total:2,facilidad:4},false)",ctx)==='string');

// Historial: la hoja usa el mismo HTML de Estadísticas, sin el gráfico (ya está en Inicio).
vm.runInContext(`S.historial=[{id:'h1',label:'2026-1',archivedAt:1,ramos:[{id:'r',nombre:'Ramo Sintético',creditos:10,categorias:[{id:'c',nombre:'Examen',peso:100,directNota:true,notas:[{id:'n',nombre:'Examen',valor:5.5,peso:1}]}]}]},
  {id:'h2',label:'2025-2',archivedAt:1,ramos:[{id:'q',nombre:'Otro Sintético',creditos:10,categorias:[{id:'c',nombre:'Examen',peso:100,directNota:true,notas:[{id:'n',nombre:'Examen',valor:5,peso:1}]}]}]}];`,ctx);
const conGrafico=vm.runInContext("historialStatsHTML(null,'todo')",ctx),sinGrafico=vm.runInContext("historialStatsHTML(null,'todo',{grafico:false})",ctx);
chk('Estadísticas (web) conserva el gráfico',/stats-hist-comparacion/.test(conGrafico));
chk('la hoja «Tus semestres» no repite el gráfico',!/stats-hist-comparacion/.test(sinGrafico)&&/2026-1/.test(sinGrafico)&&/Semestre anterior/.test(sinGrafico));

// Lo que más se repite (Lucas 16-12): tres a la vista y «+N más»; sin opiniones no sale (piso 1 desde el 16-12).
ctx.__op={etiquetas:[{id:'controles_semanales',n:12},{id:'exigente_justo',n:9},{id:'buen_material',n:7},{id:'mucha_lectura',n:5},{id:'trabajo_grupo',n:0},{id:'inventada',n:20}],escritas:[{texto:'Ayudantías clave',n:6},{texto:'<b>x</b>',n:4}]};
const chips=vm.runInContext('comentariosRepetidosHTML(__op)',ctx);
chk('el más repetido va primero',chips.indexOf('Controles semanales')<chips.indexOf('Exigente pero justo'));
chk('tres visibles y el resto escondido con «+3 más»',(chips.match(/<li>/g)||[]).length===4&&(chips.match(/<li hidden>/g)||[]).length===3&&/\+3 más/.test(chips));
chk('sin opiniones o etiqueta desconocida no sale',!/Trabajo en grupo/.test(chips)&&!/inventada/.test(chips));
chk('las escritas se escapan',/&lt;b&gt;/.test(chips)&&!/<b>x/.test(chips));
const tarjeta=vm.runInContext('comentariosRepetidosHTML(__op,{max:2,conMas:false})',ctx);
chk('la tarjeta muestra dos, sin lista ni botón',(tarjeta.match(/<span>/g)||[]).length===2&&!/<li|<button/.test(tarjeta));
chk('sin opiniones no hay chips',vm.runInContext('comentariosRepetidosHTML(null)',ctx)==='');

// Singular (16-12): con el piso en 1, «1 opinión» y no «1 opiniones»; #rp-estado lo lee VoiceOver.
const enc=total=>vm.runInContext(`encabezadoRamoProfesHTML(null,${JSON.stringify({disponible:true,total,facilidad:4,recomiendan_de_10:8})},null)`,ctx);
// Regla cambiada (22-12): con una o dos opiniones y sin notas, se dice que son pocas.
chk('una opinión va en singular y se dice que es poca',/, pero con solo 1 opinión\./.test(enc(1))&&!/1 opiniones/.test(enc(1)));
chk('dos opiniones siguen en plural',/con solo 2 opiniones\./.test(enc(2)));
chk('desde tres opiniones, la frase de siempre',/\. Con 3 opiniones\./.test(enc(3)));
const estadoRp=n=>{vm.runInContext(`currentUser={id:'x'};rpConsulta='calculo';rpAsegurar=()=>{};rpBuscarProfes=()=>{};tarjetaRamoProfesHTML=()=>'';
  opinionesRamosDeBusqueda=()=>Array.from({length:${n}},(_,i)=>({nombre:'Ramo '+i}));pintarListaRamosProfes();currentUser=null;rpConsulta='';`,ctx);return el('rp-estado').textContent;};
chk('un resultado se lee «1 ramo»',estadoRp(1)==='1 ramo');
chk('varios siguen en plural',estadoRp(3)==='3 ramos');
// Gemela en Buscar opiniones: #bo-estado también lo lee VoiceOver.
const estadoBo=n=>{const antes=vm.runInContext('typeof opinionesRamosDeBusqueda==="function"?opinionesRamosDeBusqueda:null',ctx);
  vm.runInContext(`currentUser={id:'x'};opinionesRamosDeBusqueda=()=>Array.from({length:${n}},(_,i)=>({nombre:'Ramo '+i}));buscarOpiniones('ab');currentUser=null;`,ctx);
  ctx.__antes=antes;vm.runInContext('if(__antes)opinionesRamosDeBusqueda=__antes',ctx);return el('bo-estado').textContent;};
chk('buscar opiniones: un resultado va en singular',estadoBo(1)==='1 resultado');
chk('buscar opiniones: varios siguen en plural',estadoBo(3)==='3 resultados');

// Coordinado con la regla de toda la app (Lucas 19-12, cambia la del 16-12):
// después del programa y los reportes, la malla como criterio adicional.
(async()=>{
  const cs=f=>vm.runInContext(`coordinacionRamo=()=>(${JSON.stringify(f)});asegurarMallasCoordinacion=async()=>{};rpCoordinacionSabida({nombre:'Ramo Sintético'},'uc')`,ctx);
  chk('el programa dice coordinado',await cs({coordinado:true,fuente:'programa'})===true);
  chk('los reportes dicen que cambia por profe',await cs({coordinado:false,fuente:'reportes'})===false);
  chk('un ramo de malla es coordinado',await cs({coordinado:true,fuente:'malla'})===true);
  chk('un electivo u OFG fuera de la malla no lo es',await cs({coordinado:false,fuente:'fuera-de-malla'})===false);
  chk('sin dato, nada',await cs(null)===null);
  // Ficha de profesor (Lucas 16-12): mismo profe por nombre, una fila por
  // profe en la búsqueda y cifras ponderadas por cuántas personas hay detrás.
  const mp=(a,b)=>vm.runInContext(`mismoProfe(${JSON.stringify(a)},${JSON.stringify(b)})`,ctx);
  chk('mismo nombre con tildes es el mismo profe',mp('José Pérez','jose perez'));
  chk('nombre más largo calza con el corto',mp('Francisco Barrios','Francisco Barrios Soto'));
  chk('solo el apellido no basta',!mp('Barrios','Francisco Barrios'));
  chk('Francisca no es Francisco',!mp('Francisca Barrios','Francisco Barrios'));
  ctx.__f=[{ramo_clave:'mat1620',docente:'Ana Rojas'},{ramo_clave:'mat1610',docente:'ana rojas'},{ramo_clave:'mat1620',docente:'Ana Rojas'},{ramo_clave:'mat1203',docente:'Beto Soto'}];
  const g=vm.runInContext('agruparProfesBusqueda(__f)',ctx);
  chk('la búsqueda junta los ramos de un mismo profe',g.length===2&&g[0].filas.length===2);
  ctx.__r=[{op:{total:6,facilidad:4,recomiendan_de_10:8},estrellas:{total:6,promedio:4.5},notas:{total:30,promedio:5.5,aprueban:90,diferencia:0}},
    {op:{total:2,facilidad:2,recomiendan_de_10:4},estrellas:{total:3,promedio:3},notas:null},{op:null,notas:null,estrellas:null}];
  const t=vm.runInContext('resumenFichaProfe(__r)',ctx);
  // (4,5·6 + 3·3) / 9 = 4,0; facilidad (4·6 + 2·2) / 8 = 3,5.
  chk('estrellas ponderadas por estudiantes',Math.abs(t.estrellas.v-4)<1e-9&&t.estrellas.n===9);
  // Regla cambiada (Lucas 18-12): facilidad y «lo recomiendan» son de la encuesta del ramo, no describen al profe.
  chk('la ficha del profe no usa facilidad ni recomiendan',!('facilidad' in t)&&!('recomiendan' in t)&&t.opiniones===8);
  chk('las notas salen solo de donde hay',t.aprueban.v===90&&t.notas===30);
  chk('la ficha del profe no calcula score',!('score' in t));
  ctx.__l=[{r:{nombre:'Ramo Sintético'},...ctx.__r[0]}];
  const html=vm.runInContext("contenidoFichaProfeHTML('Profe A',__l)",ctx);
  chk('la ficha no dice «Cómo enseña» ni muestra score',!/Cómo enseña|GradeHub Score/.test(html)&&/fp-hero-cifra/.test(html));
  chk('la ficha no explica pisos',!/desde 1 persona|Nadie ve/.test(html));
  chk('la ficha no muestra Facilidad ni Lo recomiendan',!/Facilidad|Lo recomiendan/.test(html));
  // Regla de Lucas 19-12: promedio final y % que aprueba son del ramo; en la ficha van solo por ramo.
  chk('arriba no junta promedio final ni aprueban',!/Promedio final|>Aprueban</.test(html)&&/Promedio 5,5 · 90% aprueba/.test(html));
  // Lo que dicen del profe sale de SU encuesta (Lucas 18-12), no de las etiquetas del ramo.
  ctx.__e=[{r:{nombre:'Ramo Uno'},op:{total:3,etiquetas:[{id:'mucha_lectura',n:3}]},estrellas:{total:3,promedio:4.3,etiquetas:[{id:'motiva',n:3},{id:'exigente',n:1}],escritas:[{texto:'Buenas clases',n:3},{texto:'Suelta',n:2}]},notas:null},
    {r:{nombre:'Ramo Dos'},op:null,estrellas:{total:2,promedio:4,etiquetas:[{id:'exigente',n:2},{id:'inventada',n:5}]},notas:null}];
  const te=vm.runInContext('resumenFichaProfe(__e)',ctx);
  chk('suma las etiquetas del profe de todos sus ramos',te.etiquetas.map(e=>e.texto+':'+e.n).sort().join()==='Buenas clases:3,Exigente:3,Motiva:3');
  chk('no mezcla las etiquetas del ramo',!te.etiquetas.some(e=>/lectura/i.test(e.texto)));
  chk('escritas solo con tres que coinciden',!te.etiquetas.some(e=>e.texto==='Suelta'));
  const he=vm.runInContext("contenidoFichaProfeHTML('Profe B',__e)",ctx);
  // Pulido 20-12: lo que dicen va en una sola fila de chips, la más repetida primero y destacada.
  chk('lo que más dicen va primero y destacado',/<h3>Lo que más dicen de sus clases<\/h3><ul class="rp-comentarios"[^>]*><li class="fp-top">(Buenas clases|Exigente|Motiva) <small>3/.test(he)&&!/fp-dato/.test(he));
  chk('todo en chips, sin las del ramo',/Exigente <small>3/.test(he)&&/Motiva <small>3/.test(he)&&!/Mucha lectura/.test(he)&&!/Más de lo que dicen/.test(he));
  chk('sin la nota de opiniones del ramo',!/de sus ramos\./.test(he));
  ctx.__p=[{r:{nombre:'Ramo Uno',sigla:'SIN1001'},periodo:'2026-2',op:null,estrellas:null,notas:null,cargando:false}];
  const hp=vm.runInContext("contenidoFichaProfeHTML('Profe C',__p)",ctx);
  chk('el período dice que es el último',/SIN1001 · Último: 2026-2/.test(hp));
  chk('sin datos no explica pisos',/Aún no hay suficientes datos/.test(hp)&&/Aún no hay suficientes calificaciones/.test(hp)&&!/pocas opiniones|Aparecen cuando/.test(hp));
  // En la hoja del ramo, las estrellas del profe se ven como estrellas (Lucas 18-12).
  const fila=vm.runInContext("filaRamoHTML('Profe C',ENSENA_RAMO.dato({estrellas:{total:2,promedio:4.2}}))",ctx);
  chk('la fila del profe muestra estrellas y no «de 5»',/fp-estrellas/.test(fila)&&/4,2 de 5 estrellas/.test(fila)&&!/rr-riel/.test(fila)&&!/<small>de 5/.test(fila));
  const otra=vm.runInContext("filaRamoHTML('Profe C',METRICAS_RAMO[0].dato({opiniones:{total:2,facilidad:4}}))",ctx);
  chk('las demás cifras siguen con su barra',/rr-riel/.test(otra)&&/<small>de 5/.test(otra));
  const vacio=vm.runInContext('resumenFichaProfe([{op:null,notas:null,estrellas:null}])',ctx);
  chk('sin datos no se inventa nada',vacio.estrellas===null&&vacio.etiquetas.length===0);
  chk('iniciales sin partículas',vm.runInContext("inicialesProfe('María de la Fuente')",ctx)==='MF'&&vm.runInContext("inicialesProfe('Ana Rojas Soto')",ctx)==='AR');
  // Ficha del profe mientras llegan sus ramos: en la web y en la app, el esqueleto
  // con la forma de lo que viene (HIG: Loading); el texto solo de respaldo.
  {
    const caja={_h:'',cuerpo:null,sub:{textContent:''},volver:{},titulo:nuevoStub(),
      set innerHTML(v){this._h=v;const m=v.match(/data-fp-body>([\s\S]*)<\/div>\s*<div class="modal-btns">/);this.cuerpo={innerHTML:m?m[1]:null,querySelectorAll:()=>[]};},
      get innerHTML(){return this._h;},
      querySelector(q){return q==='[data-fp-body]'?this.cuerpo:q==='[data-fp-sub]'?this.sub:q==='[data-fp-volver]'?this.volver:q==='.modal-title'?this.titulo:null;}};
    ids['modal-content']=caja;el('modal').classList.contains=()=>true;
    vm.runInContext(`openModal=()=>{};enfocarEnHoja=()=>{};track=()=>{};hojaResumenRamoActual=null;currentUser={id:'x'};
      cargarResumenRamo=async()=>null;cargarDificultadRamo=async()=>null;var __llamadas=[];
      supabaseClient={rpc:(n,a)=>{__llamadas.push([n,a]);return new Promise(r=>{__resolver=d=>r({data:d,error:null});});}};var __resolver=null;`,ctx);
    const abrir=app=>{vm.runInContext(`enAppNativa=()=>${app};var __p=abrirFichaProfesor('Ana Rojas');`,ctx);return caja.cuerpo.innerHTML;};
    const llegar=async filas=>{ctx.__filas=filas;vm.runInContext('__resolver(__filas)',ctx);await vm.runInContext('__p',ctx);return caja.cuerpo.innerHTML;};
    const fila='<div class="esq-fila"><span class="esq esq-barra"></span><span class="esq esq-barra"></span><span class="esq esq-barra"></span></div>';
    const cargandoApp=abrir(true);
    chk('app: la ficha espera con el esqueleto, etiqueta para el lector y formas ocultas',cargandoApp===`<div class="esqueleto fp-esqueleto" role="status" aria-label="Cargando sus ramos"><div aria-hidden="true"><div class="fp-arriba"><span class="esq esq-bloque"></span></div><span class="esq esq-barra fp-esq-titulo"></span><div class="fp-ramos">${fila+fila}</div></div></div>`);
    chk('app: un solo role="status" y sin el texto de la web',caja.innerHTML.split('role="status"').length===2&&!caja.innerHTML.includes('Cargando sus ramos…'));
    chk('app: la cabecera y el botón no cambian',/<div class="modal-title fp-nombre">Ana Rojas<\/div><p class="fp-sub" data-fp-sub>Profe<\/p>/.test(caja.innerHTML)&&/data-fp-volver>Cerrar<\/button>/.test(caja.innerHTML));
    const listoApp=await llegar([{ramo_clave:'sin1001',docente:'Ana Rojas',periodo:'2026-2'},{ramo_clave:'sin1002',docente:'Ana Rojas',periodo:'2026-2'}]);
    chk('app: al llegar, sus ramos reemplazan al esqueleto',/<h3>Sus ramos<\/h3>/.test(listoApp)&&(listoApp.match(/class="fp-ramo"/g)||[]).length===2&&!/esqueleto|class="esq /.test(listoApp)&&caja.sub.textContent==='Profe de 2 ramos');
    abrir(true);
    const vacioApp=await llegar([]);
    chk('app: sin ramos sale el vacío de siempre',vacioApp==='<div class="rr-vacio" role="status"><h3>Todavía no hay datos de este profe</h3><p>Aparecen cuando sus estudiantes lo nombran en GradeHub.</p></div>');
    chk('web: el mismo esqueleto que la app',abrir(false)===cargandoApp);
    vm.runInContext('var __esq=esqueletoHTML;esqueletoHTML=undefined;',ctx);
    chk('sin esqueletoHTML sale el texto de respaldo',abrir(false)==='<p role="status">Cargando sus ramos…</p>'&&abrir(true)==='<p role="status">Cargando sus ramos…</p>');
    vm.runInContext('esqueletoHTML=__esq;',ctx);
    abrir(false);
    const vacioWeb=await llegar([]);
    chk('web: mismo vacío',vacioWeb===vacioApp);
    chk('misma consulta, una por apertura',vm.runInContext('__llamadas.length===6&&__llamadas.every(l=>l[0]==="profesor_buscar_ramos"&&l[1].p_q==="Ana Rojas")',ctx));
    const fuente=fs.readFileSync(path.join(raiz,'src/render-main/ramos-profes.js'),'utf8'),css=fs.readFileSync(path.join(raiz,'styles.css'),'utf8');
    chk('el esqueleto ya no depende de la app, solo de que exista esqueletoHTML',fuente.includes(`if(typeof esqueletoHTML!=='function')return '<p role="status">Cargando sus ramos…</p>';`));
    const reglas=css.split('\n').filter(l=>l.includes('.fp-esqueleto '));
    chk('el CSS va junto a .fp-hero, sin !important ni grises fijos',reglas.length>0&&css.indexOf('.fp-esqueleto ')>css.indexOf(':root .fp-hero-vacio p:last-child{')&&css.indexOf('.fp-esqueleto ')<css.indexOf(':root .fp-estrellas{')&&!reglas.some(l=>/!important|#[0-9a-f]{3,6}|rgb/i.test(l)));
    vm.runInContext('currentUser=null;supabaseClient=null;',ctx);
  }
  console.log(`\n${ok} ok, ${fail} fail`);if(fail)process.exit(1);
})();
