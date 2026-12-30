require('./fijar-fecha')('2027-01-04'); // primer día de la toma 2027-1
// Cupos reservados en el armador y aviso de ramos en espera
// (src/hojas/ramos-en-espera.js). Siglas, escuelas y personas INVENTADAS.
const fs=require('fs'),vm=require('vm'),path=require('path'),raiz=path.join(__dirname,'..');
const elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',hidden:false,dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
  addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},insertAdjacentHTML(){},contains(){return false},querySelector(){return null},querySelectorAll(){return []}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>null,querySelectorAll:()=>[],createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','hojas.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const toasts=[];let guardados=0;
ctx.showToast=m=>toasts.push(m);ctx.track=()=>{};ctx.save=()=>{guardados++;};
const run=c=>vm.runInContext(c,ctx),plano=v=>JSON.parse(JSON.stringify(v));
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const VIEJA='2026-12-30T04:35:00Z',HOY='2027-01-04T14:30:00Z';
const R=(detalle,total,disponibles)=>({detalle,total,ocupadas:total-disponibles,disponibles});
const sec=(nrc,seccion,libres,vista,extra={})=>({periodo:'2027-1',nrc,sigla:'TST7001',seccion,nombre:'Ramo Sintético',profesores:['Alfa Ana'],campus:'San Joaquín',formato:'',creditos:10,vacantes_total:105,vacantes_disponibles:libres,
  horario:[{dias:['L'],modulo:seccion,tipo:'CLAS',sala:''}],vista_por_ultima_vez:vista,vigente:true,...extra});
const poner=filas=>{ctx.__f=filas;run("_proximo.secciones.set('2027-1|TST7001',__f);_proximo.seccionesHora.set('2027-1|TST7001',Date.now())");};
const cupos=f=>{ctx.__x=f;return plano(run('armadorCupos(__x)'));};
run("S={...S,tenant:'uc',ramos:[],historial:[],horariosGuardados:[]};_proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'TST7001',nombre:'Ramo Sintético'}]");

console.log('\nCupos reservados');
const conR=sec(90001,1,105,HOY,{vacantes_reservadas:[R('Escuela Inventada',42,42)],reservas_vistas:HOY});
chk('105 con 42 reservados: 63 libres',cupos(conR).libres===63&&cupos(conR).total===63);
for(const [n,x] of [['sin columna',{}],['null',{vacantes_reservadas:null,reservas_vistas:null}],['consultado y sin reservas',{vacantes_reservadas:[],reservas_vistas:HOY}]])chk(n+': como hoy, 105',cupos(sec(1,1,105,HOY,x)).libres===105);
const otroDia=sec(90001,1,60,HOY,{vacantes_reservadas:[R('Escuela Inventada',42,42)],reservas_vistas:VIEJA});
chk('reservas de otra lectura no se restan',cupos(otroDia).libres===60);
chk('nunca un número negativo',cupos({...conR,vacantes_disponibles:10}).libres===0);
poner([conR]);
chk('el texto separa libres y reservados',run("proximoCuposTexto(63,'TST7001',90001)")===' · 63 libres · 42 reservados');
chk('y dice para quién',/Reservados: 42 para Escuela Inventada</.test(run("proximoReservasHTML('TST7001',90001)")));
poner([sec(90001,1,42,HOY,{vacantes_reservadas:[R('Escuela <b>',42,42)],reservas_vistas:HOY})]);
chk('solo quedan reservados: sin cupos libres, y el motor lo sabe',run("proximoCuposTexto(0,'TST7001',90001)")===' · sin cupos libres · 42 reservados'&&run("armarHorarios(__f,['TST7001'],{}).combinaciones[0].avisos[0].tipo")==='sin_cupos');
chk('el nombre de la escuela va escapado',!/<b>/.test(run("proximoReservasHTML('TST7001',90001)")));
poner([otroDia]);
chk('reservas viejas llevan su fecha',/El total incluye reservados\. El 30 de diciembre eran 42 para Escuela Inventada/.test(run("proximoReservasHTML('TST7001',90001)")));
poner([sec(90001,1,12,HOY)]);
chk('sin dato: el texto de siempre y ninguna línea',run("proximoCuposTexto(12,'TST7001',90001)")===' · 12 cupos'&&run("proximoReservasHTML('TST7001',90001)")==='');

console.log('\nRamos en espera');
poner([sec(90001,1,0,VIEJA),sec(90002,2,5,VIEJA)]);
chk('se ofrece solo en una sección sin cupos',/Avísame si se libera/.test(run("esperaBotonHTML('TST7001',{nrc:90001,seccion:1,cupos:0})"))&&run("esperaBotonHTML('TST7001',{nrc:90002,seccion:2,cupos:5})")==='');
chk('seguir guarda una vez',run("esperaPoner('TST7001',90001,1)")===true&&run("esperaPoner('TST7001',90001,1)")===false&&guardados===1&&run('S.ramosEspera.length')===1);
const estado=()=>plano(run('esperaEstado(S.ramosEspera[0])'));
run('esperaAvisar()');chk('con la misma lectura no avisa',!estado().libre&&!toasts.length);
run('pintarEsperaInicio()');chk('Inicio dice de cuándo es el dato',/Secc\. 1\. Sin cupos el 30 de diciembre\./.test(elementos['home-espera'].innerHTML));
poner([sec(90001,1,40,HOY,{vacantes_reservadas:[R('Escuela Inventada',42,40)],reservas_vistas:HOY})]);
chk('si solo se liberan reservados, no avisa',!estado().libre);
poner([sec(90001,1,3,HOY)]);run('esperaAvisar();esperaAvisar()');
chk('una lectura nueva con cupos avisa una vez',estado().libre&&toasts.length===1&&/Se liberó un cupo en TST7001/.test(toasts[0]));
run('pintarEsperaInicio()');chk('Inicio muestra cupos, hora y NRC',/Se liberó Ramo Sintético/.test(elementos['home-espera'].innerHTML)&&/3 cupos libres a las 11:30, según BuscaCursos/.test(elementos['home-espera'].innerHTML)&&/NRC 90001/.test(elementos['home-espera'].innerHTML));
run("S.horariosGuardados=[{id:'a',periodo:'2027-1',nombre:'Plan A',ramos:[{sigla:'TST7001',seccion:1,nrc:90001}],bloques:[],inscritos:['TST7001']}]");
chk('ya inscrita: no se espera',run('esperaLista().length')===0);
run("S.horariosGuardados=[];esperaQuitar(90001)");chk('dejar de seguir',run('S.ramosEspera.length')===0);

toasts.length=0;run("esperaPoner('TST7001',90001,1,true);_proximo.llenas.set(90001,{sigla:'TST7001',seccion:1});esperaAvisar()");
chk('recién marcada llena: la lectura anterior con cupos no cuenta',!estado().libre&&!toasts.length);
poner([sec(90001,1,2,'2027-01-04T18:00:00Z')]);run('esperaAvisar()');
chk('con una posterior avisa y se quita la marca de llena',estado().libre&&toasts.length===1&&!run('_proximo.llenas.has(90001)'));
poner([sec(90002,2,5,HOY)]);chk('si la sección desaparece lo dice',estado().noEsta);
run("S.tenant='uai'");chk('fuera de la UC no hay espera',run('esperaLista().length')===0&&run("esperaBotonHTML('TST7001',{nrc:1,seccion:1,cupos:0})")==='');

console.log('\nSaneo');
const sano=v=>{ctx.__v=v;return plano(run('copiarRamosEspera(__v)'));},x={periodo:'2027-1',sigla:'TST7001',nombre:'Ramo',seccion:1,nrc:90001,desde:VIEJA};
chk('id propio y sin repetir',sano([{...x,id:'otro'},x]).length===1&&sano([x])[0].id==='2027-1-90001');
chk('lo que no calza se descarta',sano([null,'x',{...x,nrc:'9'},{...x,sigla:'<b>'},{...x,desde:'ayer'},{...x,periodo:'2027'}]).length===0&&sano('x').length===0);
chk('no más de diez',sano(Array.from({length:15},(_,i)=>({...x,nrc:90001+i}))).length===10);
chk('una cuenta que nunca siguió nada queda igual',run("'ramosEspera' in normalize({ramos:[]})")===false);
console.log(`\n${ok} OK, ${fail} fallas`);if(fail)process.exitCode=1;
