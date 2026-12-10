// El promedio del semestre usa la nota final a la décima de cada ramo que ya
// tiene todas sus notas; los ramos en curso siguen con su valor exacto.
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const ids={},store=new Map();
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return el()},focus(){},select(){}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const cat=(id,peso,nota)=>({id,nombre:id,peso,directNota:true,notas:nota==null?[]:[{id:'n'+id,nombre:id,valor:nota,peso:1}]});
// Dos notas al 50%: el promedio exacto es (a+b)/2.
const ramo=(id,a,b,creditos=10)=>({id,nombre:'Ramo sintético '+id,creditos,categorias:[cat('P'+id,50,a),cat('E'+id,50,b)],gates:[]});
function estado(ramos,tenant='uc'){ctx.fixture={...run('freshState()'),tenant,ramos,historial:[]};run('S=fixture');}
const cerca=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-9,`${msg}: ${a} ≠ ${b}`);

// 1) Cinco ramos cerrados: exactos 5,64 · 5,93 · 6,94 · 5,36 · 6,88 → 6,15
//    (se vería 6,2), finales 5,6 · 5,9 · 6,9 · 5,4 · 6,9 → 6,14 («6,1»).
estado([ramo('a',5.6,5.68),ramo('b',5.9,5.96),ramo('c',6.9,6.98),ramo('d',5.3,5.42),ramo('e',6.9,6.86)]);
cerca(run('gpa(S.ramos)'),6.14,'ramos cerrados usan la final a la décima');
assert.equal(run('fmtPromedioGeneral(gpa(S.ramos))'),'6,1');

// 2) Ponderado por créditos con finales: 6,0×10 + 4,0×20 → 4,6667.
estado([ramo('a',6.04,6.04,10),ramo('b',3.96,3.96,20)]);
cerca(run('gpa(S.ramos)'),(6*10+4*20)/30,'ponderado con finales');

// 3) Un ramo en curso sigue con su valor exacto (no inventa una final).
estado([ramo('a',5.64,5.64),ramo('b',6.26,null)]);
cerca(run('gpa(S.ramos)'),(5.6+6.26)/2,'en curso queda exacto');

// 4) Tope: un 3,95 cerrado es 4,0 (aprueba) y entra como 4,0.
estado([ramo('a',3.9,4.0)]);
cerca(run('gpa(S.ramos)'),4.0,'3,95 cierra en 4,0');

// 5) UAndes redondea en dos pasos: 3,946 → 3,95 → 4,0.
estado([ramo('a',3.946,3.946)],'uandes');
cerca(run('gpa(S.ramos)'),4.0,'regla de la universidad');

// 6) Ramo completo cuyo laboratorio vinculado sigue en curso: aún sin final.
// El ramo con `aporta` lleva la nota combinada; el vinculado no entra solo.
const principal={...ramo('p',5.64,5.64),aporta:{ramo:'Ramo sintético l',peso:20}};
const lab={id:'l',nombre:'Ramo sintético l',creditos:0,categorias:[cat('Inf',100,null)],gates:[]};
estado([principal,lab]);
assert.equal(run('ramoConFinalCerrada(S.ramos[0],S.ramos)'),false);
run('S.ramos[1].categorias[0].notas=[{id:"x",nombre:"Inf",valor:6,peso:1}]');
assert.equal(run('ramoConFinalCerrada(S.ramos[0],S.ramos)'),true);
const conLab=run('ramoAvg(S.ramos[0],undefined,S.ramos)');
cerca(conLab,0.8*5.64+0.2*6,'combinado');
cerca(run('gpa(S.ramos)'),run(`notaFinalOficial(${conLab})`),'con el laboratorio cerrado entra la final');

// 7) La nota oficial del portal sigue mandando.
estado([{...ramo('a',5.64,5.64),notaOficial:5.5}]);
cerca(run('gpa(S.ramos)'),5.5,'nota oficial');
console.log('promedio con finales redondeadas OK');
