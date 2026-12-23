// El horario como paso siguiente cuando todavía no hay notas (2026-12-23).
// Al empezar el semestre nadie tiene notas: el resumen del onboarding e Inicio
// ofrecen subir el horario, y nada pide una nota que no existe.
// Cuentas y ramos sintéticos. Se ejecutan los bundles reales.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ids=new Map(),store=new Map(),eventos=[];
function nodo(){const listeners={};return {listeners,innerHTML:'',textContent:'',value:'',hidden:true,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},dataset:{},isConnected:true,addEventListener(k,f){listeners[k]=f},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []},focus(){}};}
const porId=id=>{if(!ids.has(id))ids.set(id,nodo());return ids.get(id)};
const caja=porId('home-horario'),modal=porId('modal-content'),nota=porId('home-nota-pendiente');
const botones={'[data-horario-inicio-subir]':nodo(),'[data-horario-inicio-no]':nodo()};caja.querySelector=s=>botones[s]||null;
const ctx={console,Intl,Date,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},document:{getElementById:porId,createElement:()=>nodo(),documentElement:nodo(),body:nodo(),addEventListener(){},querySelector(){return null},querySelectorAll:()=>[]},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://ejemplo.invalid',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout(){},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
ctx.__evento=(n,p)=>eventos.push([n,p]);
run(`track=(n,p)=>__evento(n,p);openModal=()=>{};renderProgramaInicio=async()=>{};globalThis.abiertos=0;abrirImportarHorarioBuscacursos=()=>{abiertos++};
  globalThis.variante='control';varianteExperimento=()=>variante;clasesTerminadasHorario=()=>false;`);
let ok=0;const chk=(n,f)=>{f();ok++;console.log('  OK   '+n);};
const ramo=(id,extra={})=>({id,nombre:'Ramo sintético '+id,color:'#888',gates:[],categorias:[{id:'c'+id,nombre:'Prueba',peso:100,notas:[]}],...extra});
const HORARIO=[{id:'b1',dias:['L'],inicio:'08:20',fin:'09:30'}];
// Fechas fijas: el período se lee de los ramos y no del día en que corre la prueba.
const fecha=(iso,periodo='2027-1')=>run(`periodoDeRamo=()=>'${periodo}';periodoDeRamosActuales=()=>'${periodo}';horarioPorSubir(S,new Date('${iso}T15:00:00Z'))`);
function preparar(ramos){ctx.__ramos=ramos;run(`S={...freshState(),tenant:'uc',onboardingDone:true,tipoCuenta:'estudiante',careerSemestre:1,ramos:__ramos};currentUser={id:'cuenta-sintetica'};variante='control';abiertos=0;horarioInicioVisto='';`);store.clear();eventos.length=0;caja.hidden=true;caja.innerHTML='';modal.innerHTML='';nota.hidden=true;}

console.log('\n=== Cuándo falta el horario ===');
preparar([ramo('a')]);
chk('en marzo, con ramos sin horario, falta',()=>assert.equal(fecha('2027-03-10'),true));
chk('dos semanas antes de partir también',()=>assert.equal(fecha('2027-02-10'),true));
chk('en enero, para ramos de marzo, todavía no',()=>assert.equal(fecha('2027-01-10'),false));
chk('en diciembre, con solo exámenes, ya no',()=>assert.equal(fecha('2026-12-23','2026-2'),false));
chk('con un ramo con horario, ya no',()=>{preparar([ramo('a'),ramo('b',{horario:HORARIO})]);assert.equal(fecha('2027-03-10'),false);});
chk('sin ningún ramo, siempre sirve',()=>{preparar([]);assert.equal(fecha('2027-01-10'),true);});
chk('a un profesor nunca',()=>{preparar([ramo('a')]);run("S.tipoCuenta='profesor'");assert.equal(fecha('2027-03-10'),false);});

run('const _horarioPorSubirReal=horarioPorSubir;horarioPorSubir=(e=S)=>_horarioPorSubirReal(e,new Date("2027-03-10T15:00:00Z"));');
fecha('2027-03-10');
const resumen=(n,o,tras)=>{run(`mostrarRamosCargados(${n},${o}${tras?',0,true':''})`);return modal.innerHTML;};

console.log('\n=== Resumen al terminar el onboarding ===');
preparar([ramo('a'),ramo('b'),ramo('c')]);
chk('con ramos, el paso siguiente es el horario y no una nota',()=>{const h=resumen(3,3);assert.match(h,/btn-confirm" onclick="subirHorarioDesdeResumen\(\)">Subir mi horario/);assert.match(h,/Ahora no/);assert.doesNotMatch(h,/[Ii]ngresa tus notas/);assert.doesNotMatch(h,/falta algún ramo/);});
chk('una sola acción principal',()=>assert.equal((modal.innerHTML.match(/btn-confirm/g)||[]).length,1));
chk('mide que se vio y que se usó',()=>{run('subirHorarioDesdeResumen()');assert.equal(JSON.stringify(eventos),JSON.stringify([['horario_paso',{lugar:'resumen',accion:'ver',ramos:3}],['horario_paso',{lugar:'resumen',accion:'subir'}]]));assert.equal(run('abiertos'),1);});
chk('con uno o dos ramos dice que también agrega los que faltan',()=>{preparar([ramo('a')]);assert.match(resumen(1,0),/falta algún ramo/);});
chk('sin ramos no manda a explorar: ofrece el horario',()=>{preparar([]);const h=resumen(0,0);assert.match(h,/Faltan tus ramos/);assert.match(h,/Subir mi horario/);});
chk('si canceló el horario, ofrece agregarlos a mano',()=>{const h=resumen(0,0,true);assert.match(h,/onclick="openAddRamoModal\(\)">Agregar ramo/);assert.doesNotMatch(h,/Subir mi horario/);});
chk('si los ramos ya traen horario, queda el resumen de siempre',()=>{preparar([ramo('a',{horario:HORARIO})]);const h=resumen(1,1);assert.match(h,/Tu semestre está listo/);assert.doesNotMatch(h,/Subir mi horario/);});

console.log('\n=== Inicio ===');
chk('con ramos, sin notas y sin horario, sale la tarjeta',()=>{preparar([ramo('a')]);const antes=run('JSON.stringify(S)');run('renderHorarioInicio();renderHorarioInicio()');assert.equal(caja.hidden,false);assert.match(caja.innerHTML,/Sube tu horario/);assert.equal(eventos.length,1,'se cuenta una vez aunque Inicio se repinte');assert.equal(run('JSON.stringify(S)'),antes,'mostrarla no cambia la cuenta');});
chk('su botón abre la misma lectura de horario',()=>{botones['[data-horario-inicio-subir]'].listeners.click();assert.equal(run('abiertos'),1);});
chk('«Ahora no» la guarda por el semestre, fuera de gradehub_v1',()=>{botones['[data-horario-inicio-no]'].listeners.click();assert.equal(caja.hidden,true);run('renderHorarioInicio()');assert.equal(caja.hidden,true);assert.equal([...store.keys()].join(),'gh_horario_inicio_no');});
chk('otra cuenta en el mismo dispositivo no hereda el descarte',()=>{run("currentUser={id:'otra'};renderHorarioInicio()");assert.equal(caja.hidden,false);});
chk('con una nota puesta no se insiste',()=>{preparar([ramo('a',{categorias:[{id:'c',nombre:'Prueba',peso:100,notas:[{id:'n',valor:5,peso:1}]}]})]);run('renderHorarioInicio()');assert.equal(caja.hidden,true);});
chk('si Inicio ya pregunta por una nota, espera',()=>{preparar([ramo('a')]);nota.hidden=false;run('renderHorarioInicio()');assert.equal(caja.hidden,true);});
chk('sin ramos no sale: ahí está el botón de Inicio vacío',()=>{preparar([]);run('renderHorarioInicio()');assert.equal(caja.hidden,true);});

console.log('\n=== La prueba A/B esconde el paso ===');
chk('con la variante «sin-paso» no hay tarjeta ni botón, y se ve lo de siempre',()=>{preparar([ramo('a')]);run("variante='sin-paso';renderHorarioInicio()");assert.equal(caja.hidden,true);assert.doesNotMatch(resumen(1,1),/Subir mi horario/);assert.equal(eventos.length,0);});

console.log('\n=== Texto bajo el promedio vacío ===');
chk('con evaluaciones, dice cuándo aparece',()=>assert.equal(run('textoSinPromedioInicio([{categorias:[{}]}])'),'Aparece con tu primera nota.'));
chk('sin evaluaciones no pide una nota: no hay dónde ponerla',()=>assert.equal(run('textoSinPromedioInicio([{categorias:[]},{}])'),'Abre un ramo y agrega sus evaluaciones.'));
console.log(`\n${ok} OK, 0 FAIL`);
