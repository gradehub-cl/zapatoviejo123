// Un ramo de TAV/verano no hereda solo el programa del semestre, y sus clases
// salen aunque 2026-2 siga sin archivar (Lucas, 2026-12-20). Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ids={},store=new Map(),FECHA=Date.parse('2027-01-05T15:00:00-03:00');
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return el()},focus(){},select(){}};}
const Reloj=class extends Date{constructor(...a){super(...(a.length?a:[Reloj.ahora]));}static now(){return Reloj.ahora;}};Reloj.ahora=FECHA;
const ctx={console,Date:Reloj,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),js=x=>JSON.parse(JSON.stringify(x));
for(const f of ['save','closeModal','openModal','renderHome','renderStats','renderRamo','showToast','track'])ctx[f]=()=>{};
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
// Programa sintético: el de un ramo real puede cambiar.
run(`PRESETS_UC['Ramo sintético de verano']={sigla:'SYN900',periodo:'2026-2',creditos:10,evals:[['Pruebas',60,{slots:3}],['Laboratorio',10],['Examen',30,{fecha:'2026-12-10'}]]};
  definicionPreset=(n,t)=>t==='uc'&&normName(n)===normName('Ramo sintético de verano')?PRESETS_UC['Ramo sintético de verano']:null;
  findPresetName=n=>normName(n)===normName('Ramo sintético de verano')?'Ramo sintético de verano':null;`);
const cuenta=extra=>{ctx.fixture={...js(run('freshState()')),tenant:'uc',carrera:'ING-PC',careerSemestre:3,ramos:[],historial:[],onboardingDone:true,...extra};run("S=fixture;currentUser={id:'sintetica'}");};
const agregar=()=>run("crearRamoDesdeCatalogo('Ramo sintético de verano','SYN900')");
const id=t=>Date.parse(t).toString(36)+'abcde';

console.log('En el semestre, todo como siempre');
cuenta({periodoRamos:'2027-1'});
chk('el programa entra solo',agregar().categorias.length===3);

console.log('En TAV');
cuenta({verano:{hasta:'2027-03-01'}});
const r=agregar();run('sellarPeriodoRamos()');
chk('el ramo es de 2027-v y queda sin ponderaciones',run('periodoDeRamo(S.ramos[0])')==='2027-v'&&!r.categorias.length&&!r.gates.length);
chk('conserva los créditos del programa',r.creditos===10);
chk('no queda pendiente: no entra en la próxima visita',run('pautaPendiente(S.ramos[0])')===null);
ctx.copia=js(run('S'));
chk('ni al volver a cargar la cuenta',run('normalize(copia).ramos[0].categorias.length')===0);
const oferta=run('ofertaProgramaSemestreHTML(S.ramos[0])');
chk('la ficha las ofrece y dice de qué semestre son',/En TAV suele evaluarse distinto/.test(oferta)&&/del semestre 2026-2/.test(oferta)&&/Laboratorio \(10%\)/.test(oferta));
run("supabaseClient={rpc(){}}");
chk('recibe lo que reporten otros en TAV',run('elegiblePautaSugerida(S.ramos[0])')===true);
run('usarProgramaSemestre(S.ramos[0].id)');
chk('un toque las carga, sin las fechas del semestre',run('S.ramos[0].categorias.length')===3&&run('S.ramos[0].categorias.every(c=>!c.fecha)'));
chk('y la ficha sabe que no son del TAV',run('veranoConProgramaDelSemestre(S.ramos[0])')===true&&run('ofertaProgramaSemestreHTML(S.ramos[0])')==='');
run("S.ramos[0].consensoRespaldos=4;S.ramos[0].categorias.pop();S.ramos[0].pautaHuella=huellaPauta(S.ramos[0].categorias)");
chk('lo reportado en TAV no se cambia por el programa del semestre',run('cambioDePauta(S.ramos[0])')===null);
run("S.ramos[0].categorias=[{id:'mia',nombre:'Pruebas',peso:100,notas:[{id:'n',valor:5,peso:1}]}];usarProgramaSemestre(S.ramos[0].id)");
chk('nunca pisa ponderaciones ni notas propias',run('S.ramos[0].categorias.length')===1&&run('S.ramos[0].categorias[0].notas[0].valor')===5);
chk('las fechas de 2027-1 tampoco sirven en TAV',run("programaDeSemestreAnterior('2027-1','2027-v')")===true&&run("programaDeSemestreAnterior('2027-1','2027-1')")===false);

console.log('2026-2 sin archivar y un ramo de TAV');
const horario=[{id:'b',dias:['L'],inicio:'08:20',fin:'09:30',sala:'',tipo:''}];
const viejo={id:id('2026-08-10T12:00:00Z'),nombre:'Ramo sintético de verano',sigla:'SYN900',creditos:10,categorias:[],gates:[],horario};
const nuevo={id:id('2027-01-04T12:00:00Z'),nombre:'Otro sintético',sigla:'SYN901',creditos:10,categorias:[],gates:[],horario};
cuenta({verano:{hasta:'2027-03-01'},periodoRamos:'2026-2',ramos:[viejo,nuevo]});
const clases=run("bloquesSemanaHorario(S.ramos,'2027-01-11')").get('L')||[];
chk('en enero sale la clase del TAV y no la de 2026-2',clases.length===1&&clases[0].ramo.sigla==='SYN901');
chk('también en el widget y los avisos',js(run("resumenHorarioClases(S.ramos,new Date('2027-01-10T12:00:00Z'),r=>periodoDeRamo(r))")).clasesProximas.every(c=>c.sigla==='SYN901'));
chk('repetir el ramo de 2026-2 explica qué hacer',run('ramoDeOtroPeriodo(S.ramos[0])')===true&&/primero archiva 2026-2/.test(run('repetirRamoHTML(S.ramos[0])')));
chk('uno del mismo período, no',run('ramoDeOtroPeriodo(S.ramos[1])')===false);

console.log('Después del TAV');
cuenta({historial:[{id:'h',label:'TAV 2027',archivedAt:FECHA,careerSemestre:3,ramos:[]}]});
chk('no se vuelve a ofrecer el TAV ya archivado',run('veranoInicioDisponible()')===false);
chk('«TAV 2027 archivado», sin «Semestre»',run('pasosEntreSemestres(S)[0].titulo')==='TAV 2027 archivado');
chk('en enero se puede cargar a mano un semestre de 2027',run('aniosSemestre()[0]')===2027);
console.log('PASS: '+ok);
