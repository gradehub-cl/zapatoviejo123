// Con qué período se opina de un ramo y se informa a su profe en TAV / verano.
// Mismo criterio que supabase/opiniones_verano.sql. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return el()},focus(){},select(){}};}
const Reloj=class extends Date{constructor(...a){super(...(a.length?a:[Reloj.ahora]));}static now(){return Reloj.ahora;}};
const hoy=t=>{Reloj.ahora=Date.parse(t);};hoy('2027-01-20T15:00:00Z');
const ids={},store=new Map(),ctx={console,Date:Reloj,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js','hojas.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),js=x=>x&&JSON.parse(JSON.stringify(x));
const id=t=>Date.parse(t).toString(36)+'abcde';
const ramo=(t,extra)=>({id:id(t),nombre:'Ramo sintético',sigla:'SYN900',seccion:3,creditos:10,categorias:[],gates:[],origen:{tenant:'uc',ramoKey:'SYN900'},...extra});
const cuenta=extra=>{ctx.fixture={...js(run('freshState()')),tenant:'uc',carrera:'ING-PC',ramos:[],historial:[],onboardingDone:true,...extra};run("S=fixture;currentUser={id:'sintetica'}");};
const profe=()=>js(run('contextoDocente(S.ramos[0])')),opinion=(...a)=>js(run(`contextoCalificarRamo(${a.join(',')||'S.ramos[0]'})`));
const viejo=ramo('2026-08-10T12:00:00Z'),nuevo=ramo('2027-01-04T12:00:00Z',{sigla:'SYN901'});

cuenta({verano:{hasta:'2027-03-01'},periodoRamos:'2027-v',ramos:[nuevo]});
assert.equal(profe().p_periodo,'2027-v');assert.equal(opinion().p_periodo,'2027-v');
assert.equal(run('periodoOpinionTexto(contextoCalificarRamo(S.ramos[0]))'),'TAV 2027','se lee como lo dice la UC');
assert.equal(js(run("encontrarRamoParaCalificar('uc','syn901')")).periodo,'2027-v');
assert.equal(run("profesorPropuestoRamo(S.ramos[0],contextoDocente(S.ramos[0]))"),'','no propone al profe del semestre');

cuenta({verano:{hasta:'2027-03-01'},periodoRamos:'2026-2',ramos:[viejo,nuevo]});
assert.equal(profe().p_periodo,'2026-2');assert.equal(opinion().p_periodo,'2026-2','2026-2 sin archivar sigue siendo 2026-2');
assert.equal(opinion('S.ramos[1]').p_periodo,'2027-v');assert.equal(opinion('S.ramos[1]',"'2026-2'"),null,'nunca con el período de otro');

cuenta({periodoRamos:'2026-2',ramos:[viejo]});
assert.equal(profe().p_periodo,'2026-2','sin TAV, igual que siempre');assert.equal(opinion('S.ramos[0]',"'2027-v'"),null);

const archivo=(label,tenant='uc')=>({historial:[{id:'h',label,archivedAt:Reloj.ahora,ramos:[ramo('2027-01-04T12:00:00Z',{origen:{tenant,ramoKey:'SYN900'}})]}]});
const cerrado=label=>opinion('S.historial[0].ramos[0]',JSON.stringify(label));
cuenta(archivo('TAV 2027'));assert.equal(cerrado('TAV 2027').p_periodo,'2027-v','al archivar se pregunta y va el código');
assert.equal(js(run("encontrarRamoParaCalificar('uc','syn900')")).periodo,'TAV 2027');
cuenta({...archivo('Verano 2027','fen'),tenant:'fen'});assert.equal(cerrado('Verano 2027').p_periodo,'2027-v');
cuenta(archivo('2026-2'));assert.equal(cerrado('2026-2').p_periodo,'2026-2');
for(const l of ['TAV 2028','2027-1','primero 2026','']){cuenta(archivo(l));assert.equal(cerrado(l),null,l);}

hoy('2026-12-20T15:00:00Z');cuenta(archivo('TAV 2027'));assert.equal(cerrado('TAV 2027').p_periodo,'2027-v');
// El 1-12 empieza en hora de Chile, no en la del teléfono (UTC-3 en verano).
hoy('2026-12-01T02:00:00Z');cuenta(archivo('TAV 2027'));assert.equal(cerrado('TAV 2027'),null,'30-11 23:00 en Chile: aún no empieza el verano');
hoy('2026-12-01T04:00:00Z');cuenta(archivo('TAV 2027'));assert.equal(cerrado('TAV 2027').p_periodo,'2027-v','1-12 01:00 en Chile: ya empezó');
hoy('2027-04-10T15:00:00Z');
cuenta({verano:null,periodoRamos:'2027-v',ramos:[nuevo]});
assert.equal(profe(),null,'en abril, un TAV sin archivar no se informa');assert.equal(opinion(),null);
cuenta(archivo('TAV 2027'));assert.equal(cerrado('TAV 2027').p_periodo,'2027-v','archivado sí se opina');
console.log('opiniones-verano-cliente: OK');
