// El tablero de «Planifica tu carrera»: mover un ramo a mano respeta los
// requisitos, y probar un major no toca la cuenta. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const nodo=()=>({hidden:true,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},contains(){return false;},dataset:{}});
const ids={},doc={body:nodo(),documentElement:nodo(),activeElement:null,getElementById:id=>ids[id]||(ids[id]=nodo()),createElement:nodo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:doc,localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(leer).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx);
for(const f of JSON.parse(leer('src/orden.json'))['plan-carrera.js']||[])run(leer(f));
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

// ── Motor: `quiere` ─────────────────────────────────────────────────────────
const r=run(`(()=>{
  const azar=planAzar(20261230);let validos=0,logrados=0,total=0;
  for(let k=0;k<400;k++){
    const n=5+Math.floor(azar()*9),o={tope:3+Math.floor(azar()*3),inicio:1+Math.floor(azar()*2),pausas:new Set(azar()<.2?[1]:[])};
    const ts=Array.from({length:n},(_,i)=>{const d=i&&azar()<.55?Math.floor(azar()*i):-1;return {clave:'t'+i,nombre:'T'+i,creditos:1,desde:0,dicta:azar()<.15?1+Math.floor(azar()*2):null,req:d<0?true:{dep:d,co:false},ideal:Math.floor(azar()*4)};});
    // Un lugar que se puede: sale de otro plan válido de los mismos ramos.
    const otro=planVoraz(ts,o,ts.map(()=>azar()),30),i=Math.floor(azar()*n);
    if(!otro)continue;
    total++;
    const con=ts.map((t,j)=>j===i?{...t,desde:otro[i],quiere:otro[i]}:t),p=planCalcular(con,o);
    if(p.pos&&planValido(p.tareas,o,p.pos))validos++;
    if(p.pos&&p.pos[i]===otro[i])logrados++;
  }
  return {total,validos,logrados};
})()`);
chk(`el plan con un ramo puesto a mano siempre cumple requisitos y tope (${r.validos} de ${r.total})`,r.total>300&&r.validos===r.total);
chk(`y el ramo queda donde se puso cuando se puede (${r.logrados} de ${r.total})`,r.logrados===r.total);
const antes=run(`(()=>{const ts=[{creditos:1,req:true,ideal:0},{creditos:1,req:{dep:0,co:false},ideal:1,quiere:0,desde:0}],p=planCalcular(ts,{tope:5,inicio:1,pausas:new Set()});return [...p.pos];})()`);
chk('ponerlo antes de su requisito no se salta el requisito',antes[1]>antes[0]);

// ── Pantalla ────────────────────────────────────────────────────────────────
run(`
  var avisos=[],guardados=0;
  semester=()=>'2026-2';proximoPeriodo=()=>'2027-1';proximoSemestreObjetivo=()=>3;save=()=>{guardados++;};showToast=m=>avisos.push(m);syncProfile=async()=>{};renderHome=()=>{};
  registrarCuentaAnalitica=()=>{};track=()=>{};
  Object.assign(CREDITOS_UC,{'Zeta Uno':[10,'TST1001'],'Zeta Dos':[10,'TST1002'],'Zeta Tres':[10,'TST1003'],'Zeta Cuatro':[10,'TST1004'],'Omega':[10,'TST2001']});
  globalThis.MALLAS_UC_EXTRA={'FIC':{1:['Zeta Uno'],2:['Zeta Dos'],3:['Zeta Tres','Omega'],4:['Zeta Cuatro']},'FIC-A':{1:['Zeta Uno'],2:['Zeta Dos'],3:['Omega']}};
  CARRERAS_DECLARABLES.uc.push({n:'Ficticia',malla:'FIC'},{n:'Ficticia · Major en Pruebas',malla:'FIC-A',soloAjustes:true});
  S.tenant='uc';S.carrera='FIC';S.careerSemestre=2;S.historial=[];delete S.planCarrera;
  S.ramos=[{id:'c',nombre:'Zeta Dos',sigla:'TST1002',color:'#000',creditos:10,categorias:[]}];
  _planCarrera=planCarreraInicial();_planCarrera.estado='listo';
  _planCarrera.requisitos=new Map([['TST1004',{sigla:'TST1004',prerrequisitos:'TST1003'}],['TST1003',{sigla:'TST1003',prerrequisitos:'TST1002'}],['TST2001',{sigla:'TST2001',prerrequisitos:null}]]);
  var donde=n=>{const p=_planCarrera.plan;return p.periodos[p.pos[p.tareas.findIndex(t=>t.nombre===n)]];};
  planRehacer();
`);
chk('parte en el semestre de la malla',run("donde('Omega')")==='2027-1');
run("planMover(planClave('Omega'),'2028-1')");
chk('mover un ramo lo deja ahí y lo guarda',run("donde('Omega')")==='2028-1'&&run("S.planCarrera.en[planClave('Omega')]")==='2028-1'&&run('guardados')>0);
chk('y avisa la nueva fecha de término',run('avisos.at(-1)')==='Ahora terminas en 2028-1');
const previo=run('JSON.stringify(S.planCarrera)');
run("planMover(planClave('Zeta Cuatro'),'2027-1')");
chk('si le falta un requisito, dice cuál y no cambia nada',run('avisos.at(-1)')==='Zeta Cuatro necesita antes Zeta Tres'&&run('JSON.stringify(S.planCarrera)')===previo);
run("planMover(planClave('Omega'),null)");
chk('«Automático» lo devuelve',run("donde('Omega')")==='2027-1'&&!run("!!(S.planCarrera||{}).en"));
chk('un período mal escrito no se guarda',run("copiarPlanCarrera({carrera:'FIC',en:{omega:'2028'}}).en")===undefined);
chk('un semestre que ya pasó no cuenta',run("S.planCarrera={carrera:'FIC',en:{[planClave('Omega')]:'2025-1'}};planRehacer();donde('Omega')")==='2027-1');

const html=run('planTableroHTML(_planCarrera)');
chk('el tablero trae lo que cursa y lo que viene',/Cursando ahora/.test(html)&&/2027-1/.test(html)&&/Zeta Tres/.test(html));
chk('ofrece el major de su carrera',/value="FIC-A"/.test(run('planMajorHTML(_planCarrera)')));

chk('un requisito se une con codos, sin puntos perdidos',run("planTrazo([[0,0],[5,0],[5,40],[12,40]])")==='<path d="M0,0L2.5,0Q5,0 5,2.5L5,36.5Q5,40 8.5,40L12,40"/>');
// En la app la X de la barra queda fuera de #pc-raiz: no hacía nada (31-12-2026).
const equis=nodo(),pide=doc.querySelector;let marca={};equis.classList.toggle=(c,si)=>{marca[c]=si;};
doc.querySelector=s=>/hoja-barra-izq/.test(s)?equis:null;
run("var toques=[];PLAN_ACCIONES.cerrar=()=>toques.push('cerrar');var _volver=PLAN_ACCIONES.volver;PLAN_ACCIONES.volver=()=>toques.push('volver');planBarraApp(_planCarrera)");
equis.onclick();const enTablero=marca['hoja-cerrar'];
run("_planCarrera.ramo='omega';planBarraApp(_planCarrera)");equis.onclick();
chk('la barra de la app cierra el plan y dentro de un ramo vuelve',run("toques.join()")==='cerrar,volver'&&enTablero&&marca['hoja-volver']);
run("_planCarrera.ramo=null;PLAN_ACCIONES.volver=_volver");doc.querySelector=pide;

const cuenta=run('JSON.stringify([S.carrera,S.planCarrera])'),veces=run('guardados');
(async()=>{
  run("planCarreraVigente=p=>p===_planCarrera;planTraerRequisitos=async p=>{p.estado='listo';planRehacer();}");
  await run("planProbarMajor('FIC-A')");
  chk('probar un major arma su plan',run("_planCarrera.plan.tareas.length")===1);
  run("PLAN_ACCIONES.electivo('1')");
  chk('y nada de eso toca la cuenta',run('JSON.stringify([S.carrera,S.planCarrera])')===cuenta&&run('guardados')===veces);
  run('planUsarMajor()');
  chk('«Es mi major» lo guarda con sus ajustes',run('S.carrera')==='FIC-A'&&run('S.planCarrera.electivos')===1&&run('S.planCarrera.carrera')==='FIC-A');
  
// ── Marcas: lo que GradeHub sabe ────────────────────────────────────────────
const eval1=v=>`[{id:'k',nombre:'P',peso:100,directNota:true,notas:[{id:'n',nombre:'P',valor:${v},peso:1}]}]`;
run(`
  _planCarrera=planCarreraInicial();_planCarrera.estado='listo';delete S.planCarrera;S.registroUC=null;S.aprobadosSinNota={};
  S.historial=[{id:'h1',label:'2026-1',ramos:[{id:'p1',nombre:'Zeta Uno',sigla:'TST1001',creditos:10,categorias:${eval1(5.5)}},{id:'p2',nombre:'Omega',sigla:'TST2001',creditos:10,categorias:${eval1(3.1)}}]}];
  S.ramos=[{id:'c',nombre:'Zeta Dos',sigla:'TST1002',color:'#000',creditos:10,categorias:[]}];planRehacer();
  var pasada=()=>planColumnasPasadas(_planCarrera).join(''),carta=(html,n)=>html.split('<li>').find(x=>x.includes('>'+n+'<'))||'';
`);
chk('un ramo archivado con nota se marca aprobado',run("carta(pasada(),'Zeta Uno').includes('plc-marca-si')"));
chk('y uno bajo la nota, reprobado y por repetir',run("carta(pasada(),'Omega').includes('plc-marca-no')&&planAvanceHTML(_planCarrera).includes('1 reprobado por repetir')&&donde('Omega')!==undefined"));
chk('el que cursa sin nota queda sin marca',run("!carta(planColumnaActual(_planCarrera),'Zeta Dos').includes('plc-marca')"));
run(`S.ramos[0].categorias=${eval1(3.2)};planRehacer();`);
chk('uno que ya cerró reprobado se marca y el plan lo repite',run("carta(planColumnaActual(_planCarrera),'Zeta Dos').includes('plc-marca-no')&&donde('Zeta Dos')==='2027-1'"));
chk('pero la ficha lo sigue viendo en curso',run("planEstados(S).find(r=>r.nombre==='Zeta Dos').estado")==='cursando');
run(`S.ramos[0].categorias=${eval1(6)};planRehacer();`);
chk('uno que cerró aprobado se marca aprobado',run("carta(planColumnaActual(_planCarrera),'Zeta Dos').includes('plc-marca-si')"));
run("S.historial=[];S.registroUC={aprobadas:['TST1001'],ppa:null,fecha:null};planRehacer();");
chk('lo que la UC da por aprobado se marca aunque no tenga nota',run("carta(pasada(),'Zeta Uno').includes('plc-marca-si')"));
run("S.registroUC=null;planRehacer();");
chk('lo que solo suponemos no se marca',run("carta(pasada(),'Zeta Uno').includes('¿Lo aprobaste?')&&!carta(pasada(),'Zeta Uno').includes('plc-marca')"));
run("PLAN_ACCIONES.todos()");
chk('hasta que la persona lo confirma',run("carta(pasada(),'Zeta Uno').includes('plc-marca-si')"));

// ── Marcar y sacar ──────────────────────────────────────────────────────────
// Lucas, 31-12-2026: marcó un ramo como aprobado y no lo podía sacar.
run(`
  var deshacer=null;showToast=(m,_,a)=>{avisos.push(m);deshacer=a&&a.alTocar;};
  var estado=n=>_planCarrera.plan.todos.find(r=>r.nombre===n).estado,ver=n=>{_planCarrera.ramo=planClave(n);return planRamoHTML(_planCarrera);};
  var limpio=()=>{S.historial=[];S.registroUC=null;S.aprobadosSinNota={};delete S.planCarrera;S.ramos=[{id:'c',nombre:'Zeta Dos',sigla:'TST1002',color:'#000',creditos:10,categorias:[]}];_planCarrera=planCarreraInicial();_planCarrera.estado='listo';_planCarrera.requisitos=new Map([['TST1004',{sigla:'TST1004',prerrequisitos:'TST1003'}],['TST2001',{sigla:'TST2001',prerrequisitos:null}]]);planRehacer();};
  S.carrera='FIC';limpio();var om=planClave('Omega');PLAN_ACCIONES.aprobado(om);
`);
chk('«Ya lo aprobé» lo saca del plan y lo saben el armador y el Historial',run("estado('Omega')")==='aprobado'&&run("'TST2001' in S.aprobadosSinNota&&requisitosDesdeEstado(S).aprobadas.has('TST2001')"));
chk('su carta se puede tocar y ofrece sacarlo',run("carta(pasada(),'Omega').includes('data-pc=\"ramo\"')&&ver('Omega').includes('data-pc=\"falta\"')"));
run('PLAN_ACCIONES.falta(om)');
chk('sacarlo lo devuelve al plan sin dejar rastro',run("estado('Omega')")==='falta'&&run("!('TST2001' in S.aprobadosSinNota)&&!(S.planCarrera||{}).estados"));
run('deshacer()');
chk('«Deshacer» repone la marca',run("estado('Omega')")==='aprobado');
run("PLAN_ACCIONES.deshacer(om);PLAN_ACCIONES.no(om)");
chk('«No lo voy a tomar» se puede deshacer desde el aviso y desde la lista',run("estado('Omega')")==='no'&&run("planOtrosHTML(_planCarrera).includes('data-pc=\"deshacer\"')")&&run("deshacer();estado('Omega')")==='falta');
chk('un ramo supuesto se confirma o se corrige en su carta',run("ver('Zeta Uno').includes('data-pc=\"aprobado\"')&&ver('Zeta Uno').includes('data-pc=\"falta\"')"));
run("PLAN_ACCIONES.falta(planClave('Zeta Uno'));S.historial=[{id:'h1',label:'2026-1',ramos:[{id:'p1',nombre:'Zeta Uno',sigla:'TST1001',creditos:10,categorias:"+eval1(5.5)+"}]}];planRehacer()");
chk('si después lo aprueba con nota, la nota le gana a la marca vieja',run("estado('Zeta Uno')")==='aprobado'&&run("ver('Zeta Uno').includes('Lo aprobaste en 2026-1 con 5,5')"));
run(`limpio();S.ramos[0].categorias=${eval1(3.2)};planRehacer();PLAN_ACCIONES.aprobado(planClave('Zeta Dos'))`);
chk('uno que cerró reprobado también se puede marcar aprobado',run("estado('Zeta Dos')")==='aprobado');
run("PLAN_ACCIONES.falta(planClave('Zeta Dos'))");
chk('y volver atrás',run("estado('Zeta Dos')")==='falta');
run("limpio();S.historial=[{id:'h1',label:'2026-1',ramos:[{id:'p1',nombre:'Zeta Uno',sigla:'TST1001',creditos:10,categorias:[]}]}];planRehacer()");
chk('uno archivado sin nota final se puede resolver',run("ver('Zeta Uno').includes('sin nota final')")&&run("PLAN_ACCIONES.falta(planClave('Zeta Uno'));estado('Zeta Uno')")==='falta');
run("limpio();planMover(om,'2028-1');planMover(om,'2027-2');deshacer()");
chk('deshacer un movimiento lo deja donde la persona lo tenía',run("donde('Omega')")==='2028-1');
run("limpio();PLAN_ACCIONES.no(planClave('Zeta Tres'))");
chk('un requisito que sacó se nombra, no «no aparece en tu malla»',run("ver('Zeta Cuatro').includes('Pide Zeta Tres, que marcaste')&&!ver('Zeta Cuatro').includes('no aparece en tu malla')"));
run("limpio();PLAN_ACCIONES.carga('1');PLAN_ACCIONES.carga('-1')");
chk('volver a la carga normal no la deja fija',run("(S.planCarrera||{}).carga")===undefined);
run('limpio()');
await run("planProbarMajor('FIC-A')");
run('PLAN_ACCIONES.aprobado(om)');
chk('marcar mientras prueba un major no toca la cuenta',run("estado('Omega')")==='aprobado'&&run("Object.keys(S.aprobadosSinNota).length")===0);
run('planUsarMajor()');
chk('al elegirlo, la marca queda en la cuenta',run("S.carrera")==='FIC-A'&&run("'TST2001' in S.aprobadosSinNota"));
run('deshacer()');
chk('y elegir el major también se deshace entero',run("S.carrera")==='FIC'&&run("Object.keys(S.aprobadosSinNota).length")===0);

// ── Llevar un ramo con el dedo ──────────────────────────────────────────────
run('limpio()');
chk('todo ramo por tomar se puede llevar',run("planColumnasFuturas(_planCarrera).join('').includes('data-mueve')"));
const dedo=run(`(()=>{
  const oye={};let suena=null,previno=0;
  const reloj=[globalThis.setTimeout,globalThis.clearTimeout];
  globalThis.setTimeout=f=>{suena=f;return 1;};globalThis.clearTimeout=()=>{suena=null;};
  const carta={dataset:{clave:'x'},addEventListener(){},removeEventListener(){}};
  const lleva=planConectarArrastre({addEventListener:(n,f)=>{oye[n]=f;}});
  const toca=(n,x,y,dedos=1)=>oye[n]({target:{closest:()=>carta},touches:Array(dedos).fill({clientX:x,clientY:y}),cancelable:true,preventDefault(){previno++;},stopPropagation(){}});
  toca('touchstart',10,10);const espera=!!suena;toca('touchmove',12,13);const tiembla=!!suena;toca('touchmove',30,10);const desliza=!!suena;
  toca('touchstart',10,10,2);const dos=!!suena;
  [globalThis.setTimeout,globalThis.clearTimeout]=reloj;
  return {espera,tiembla,desliza,dos,previno,lleva:lleva()};
})()`);
chk('apretar espera, un temblor no lo corta y deslizar sigue recorriendo el tablero',dedo.espera&&dedo.tiembla&&!dedo.desliza&&dedo.previno===0&&!dedo.lleva);
chk('con dos dedos no se levanta nada',!dedo.dos);

const prueba=(n,s)=>run(`(()=>{const antes=JSON.stringify(S.planCarrera),x=planProbarMover(_planCarrera,planClave('${n}'),${s});return {...x,igual:antes===JSON.stringify(S.planCarrera)};})()`);
chk('antes de soltar dice qué falta y no toca el plan',!prueba('Zeta Cuatro',0).cabe&&/^Necesita antes /.test(prueba('Zeta Cuatro',0).texto)&&prueba('Zeta Cuatro',0).igual);
chk('y avisa si terminaría después',(x=>x.cabe&&/^Terminarías en /.test(x.texto))(prueba('Zeta Cuatro',run('_planCarrera.plan.semestres+1'))));

// ── Áreas y orden ───────────────────────────────────────────────────────────
const colores=run(`(()=>{const xs=[['Cálculo I','MAT1'],['Álgebra Lineal','MAT2'],['Programación','IIC1'],['Inteligencia Artificial','IIC2'],['Química para Ingeniería','QIM1'],['Desafíos','ING1']].map(([nombre,sigla])=>({nombre,sigla})),f=planColores(xs);return xs.map(x=>f(x.nombre,x.sigla));})()`);
chk('el mismo departamento lleva el mismo color, aunque el nombre no diga el área',colores[0]===colores[1]&&colores[2]===colores[3]&&colores[0]!==colores[2]);
chk('«Química para Ingeniería» es química y a nadie le toca el verde por descarte',colores[4]===run("colorDeFamilia('Química')")&&colores[5]&&colores[5]!=='#22c55e');
chk('si casi toda la carrera es de una sola área, no se pinta',run("(()=>{const xs=Array.from({length:9},(_,i)=>({nombre:'Derecho Civil '+i,sigla:'DER'+i}));return planColores(xs)(xs[0].nombre,'DER0');})()")==='');
chk('los OFG y electivos van al final, y lo de formación general justo antes',run("[['Apreciación Musical',false],['Filosofía: ¿para qué?',true],['Cálculo I',true],['Electivo',true],['Taller de Electivos Sociales',true]].map(x=>planAlFinal(...x)).join()")==='2,1,0,2,0');

// ── Agregar ramos ───────────────────────────────────────────────────────────
// Datos sintéticos: malla ficticia de cuatro ramos y ramos inventados.
run(`S.planCarrera={carrera:'FIC'};_planCarrera=planCarreraInicial();_planCarrera.estado='listo';
  _planCarrera.requisitos=new Map([['TST1004',{sigla:'TST1004',prerrequisitos:'TST1003'}],['TST1003',{sigla:'TST1003',prerrequisitos:'TST1002'}],['TST2001',{sigla:'TST2001',prerrequisitos:null}],['OFG100',{sigla:'OFG100',prerrequisitos:null}],['OFG200',{sigla:'OFG200',prerrequisitos:'TST1004'}]]);
  planCarreraVigente=()=>true;proximoCargarRequisitos=async()=>true;planTraerVistos=async()=>{};planRehacer();
  var sumar=async(x,periodo)=>{const p=_planCarrera;p.buscar={periodo,q:'',filas:[{...x,r:planDelPlan(p,x)}],poniendo:false};await planAgregar(0);return p;};`);
const OFG="{nombre:'Cerámica Inventada',sigla:'OFG100',creditos:10}",claveOFG=run("planClave('Cerámica Inventada')");
const base=run("({fin:_planCarrera.plan.finMalla,sem:_planCarrera.plan.semestres,tope:_planCarrera.plan.topeNormal,n:planRamosDeMalla(S).length})");
await run(`sumar(${OFG},'2027-2')`);
chk('un ramo de afuera queda en el semestre elegido y guardado en un solo texto',run("donde('Cerámica Inventada')")==='2027-2'&&run(`S.planCarrera.agregados['${claveOFG}']`)==='OFG100|10|Cerámica Inventada'&&run("_planCarrera.buscar")===null);
chk('no cambia lo que marca la malla: ni su final, ni la carga normal, ni sus ramos',run("_planCarrera.plan.finMalla")===base.fin&&run("_planCarrera.plan.topeNormal")===base.tope&&run('planRamosDeMalla(S).length')===base.n);
chk('va después de los ramos de la carrera',(h=>h.indexOf('Zeta Cuatro')<h.indexOf('Cerámica Inventada'))(run('planTableroHTML(_planCarrera)').split('data-s="1"')[1]));
chk('su detalle ofrece quitarlo y no habla de la malla',(h=>/data-pc="quitar"/.test(h)&&!/data-pc="no"/.test(h)&&/Lo agregaste tú/.test(h))(run(`(()=>{_planCarrera.ramo='${claveOFG}';const h=planRamoHTML(_planCarrera);_planCarrera.ramo=null;return h;})()`)));
chk('el saneo lo conserva y bota lo mal escrito',run(`Object.keys(copiarPlanCarrera({carrera:'FIC',agregados:{...S.planCarrera.agregados,malo:'sin barras',otro:5}}).agregados).join()`)===claveOFG);
chk('al aprobarlo deja de estar por tomar',run(`planEstados({...S,historial:[{id:'h',label:'2026-1',ramos:[{id:'x',nombre:'Cerámica Inventada',sigla:'OFG100',categorias:[],notaFinalOficial:6}]}]}).find(r=>r.clave==='${claveOFG}').estado`)!=='falta');
const conOfg=run('JSON.stringify(S.planCarrera)');
await run("sumar({nombre:'Cerámica Avanzada',sigla:'OFG200',creditos:10},'2027-1')");
chk('si pide algo que falta, dice qué y no cambia nada',/necesita antes Zeta Cuatro/.test(run('avisos.at(-1)'))&&run('JSON.stringify(S.planCarrera)')===conOfg&&run('!!_planCarrera.buscar'));
await run("sumar({nombre:'Omega',sigla:'TST2001',creditos:10},'2028-1')");
chk('uno de la malla se mueve, no se repite',run("donde('Omega')")==='2028-1'&&run("Object.keys(S.planCarrera.agregados).length")===1&&run("_planCarrera.plan.tareas.filter(t=>t.nombre==='Omega').length")===1);
run(`planQuitar('${claveOFG}')`);
chk('quitarlo no deja rastro',!run("!!S.planCarrera.agregados")&&!run(`!!(S.planCarrera.en||{})['${claveOFG}']`)&&!run("_planCarrera.plan.todos.some(r=>r.agregado)"));
run("planGuardar(g=>{g.electivos=2;})");await run(`sumar(${OFG},'2027-2')`);
chk('con electivos ya contados, ocupa el lugar de uno',run('S.planCarrera.electivos')===1&&/en vez de un electivo/.test(run('avisos.at(-1)')));
chk('si la malla ya trae ese ramo, no sale dos veces',run("planAgregados({...S,planCarrera:{carrera:'FIC',agregados:{alias:'TST2001|10|Omega con otro nombre'}}}).length")===0);
run('_planCarrera.buscar={periodo:"2027-1",q:"",filas:[],poniendo:false}');
chk('un nombre con código no se ejecuta',!/<img/.test(run(`(()=>{const p=_planCarrera;p.buscar.q='<img src=x>';const h=planHalladosHTML(p)+planBuscarHTML(p);p.buscar=null;return h;})()`)));

// ── Oferta del semestre que viene ───────────────────────────────────────────
const falta=(sem,leidos,siglas)=>run(`planFaltaEnOferta({sigla:'TST1',semestre:${sem}},{leidos:{'2027-1':${leidos}},siglas:${JSON.stringify(siglas)}},'2027-1')`);
chk('si sale en la oferta, no se dice nada',falta(2,7993,{TST1:['2027-1']})===null);
chk('con la oferta a medio leer, tampoco',falta(2,400,{})===null);
chk('si no sale y la malla lo pone en el otro semestre, se dicta ahí',falta(4,7993,{})==='otro');
chk('si la malla lo pone en este, se avisa por la sigla y no se mueve',falta(3,7993,{})==='sigla');

// Al abrir, la hoja no sube: la cruz se corría bajo el dedo y el toque se perdía.
chk('la cruz está en su lugar desde el primer cuadro',/@starting-style\{#modal\.open \.modal-sheet:has\(#pc-raiz\)\{opacity:0;transform:none;\}\}/.test(leer('styles.css')));

console.log(`\nplan-carrera-tablero: ${ok} OK, ${fail} FAIL`);
  process.exit(fail?1:0);
})();
