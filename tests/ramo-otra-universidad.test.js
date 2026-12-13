// Un ramo de otra universidad se calcula con las reglas de ESA universidad
// (Lucas, 13-12): la ficha, el semáforo, la nota necesaria y el promedio del
// semestre tienen que decir lo mismo. Antes la ficha usaba la U de la cuenta y
// el promedio la del ramo: un 3,946 de la UC se veía «4,0» aprobado en una
// cuenta UAndes y entraba como 3,9 al promedio.
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const ids={},store=new Map();
function el(){return {value:'',innerHTML:'',textContent:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return el()},focus(){},select(){}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const cat=(id,peso,nota)=>({id,nombre:id,peso,directNota:true,notas:nota==null?[]:[{id:'n'+id,nombre:id,valor:nota,peso:1}]});
const ramo=(id,a,b,origen)=>({id,nombre:'Ramo sintético '+id,creditos:10,categorias:[cat('P'+id,50,a),cat('E'+id,50,b)],gates:[],...(origen?{origen:{tenant:origen}}:{})});
function estado(ramos,tenant){ctx.fixture={...run('freshState()'),tenant,ramos,historial:[]};run('S=fixture');}
const cerca=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-9,`${msg}: ${a} ≠ ${b}`);

// Referencia: 3,946 es 3,9 en la UC y 4,0 en la UAndes (dos pasos).
estado([ramo('a',3.946,3.946)],'uc');
assert.equal(run('fmtNotaRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'3,9');
estado([ramo('a',3.946,3.946)],'uandes');
assert.equal(run('fmtNotaRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'4,0');

// 1) Cuenta UAndes con un ramo de la UC: ficha, semáforo y promedio dicen 3,9.
estado([ramo('a',3.946,3.946,'uc')],'uandes');
assert.equal(run('fmtNotaRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'3,9','ficha con la regla de la UC');
assert.equal(run('nivelRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'bad','semáforo con la regla de la UC');
cerca(run('notaRamoParaResumen(S.ramos[0],S.ramos)'),3.9,'promedio con la regla de la UC');
cerca(run('calculoRamo.notaFinalOficial(ramoAvg(S.ramos[0]),S.ramos[0])'),3.9,'motor con la regla de la UC');
assert.equal(run('fmtPromedioGeneral(gpa(S.ramos))'),'3,9');

// 2) Al revés: cuenta UC con un ramo de la UAndes → 4,0 aprobado en todas partes.
estado([ramo('a',3.946,3.946,'uandes')],'uc');
assert.equal(run('fmtNotaRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'4,0');
assert.equal(run('nivelRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'warn');
cerca(run('notaRamoParaResumen(S.ramos[0],S.ramos)'),4.0,'promedio con la regla de la UAndes');

// 3) Sin origen manda la cuenta; con cierre de otra U, la del cierre.
estado([ramo('a',3.946,3.946)],'uandes');
assert.equal(run('nivelRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'warn');
estado([{...ramo('a',3.946,3.946),cierre:{tenant:'uc'}}],'uandes');
assert.equal(run('fmtNotaRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'3,9');

// 4) Nota necesaria: el ramo de la UAndes en una cuenta UC pide lo mismo que en
// una cuenta UAndes, y distinto de un ramo UC con las mismas notas.
const necesaria=(r,tenant)=>{estado([r],tenant);return run('notaNecesaria(S.ramos[0])');};
for(const p1 of [3.89,3.5,2.1,4.4,5.93]){
  const enSuCuenta=necesaria(ramo('a',p1,null),'uandes');
  cerca(necesaria(ramo('a',p1,null,'uandes'),'uc'),enSuCuenta,`necesaria UAndes en cuenta UC (${p1})`);
  cerca(necesaria(ramo('a',p1,null,'uc'),'uandes'),necesaria(ramo('a',p1,null),'uc'),`necesaria UC en cuenta UAndes (${p1})`);
}
// Y la necesaria mostrada alcanza con la regla del ramo (nunca una décima menos).
estado([ramo('a',3.89,null,'uc')],'uandes');
const mostrada=Number(run('nfNecesariaDato(notaNecesaria(S.ramos[0]))'));
run(`S.ramos[0].categorias[1].notas=[{id:'x',nombre:'x',valor:${mostrada},peso:1}]`);
assert.ok(run('notaRamoParaResumen(S.ramos[0],S.ramos)')>=4,'la necesaria alcanza con la regla de la UC');
run(`S.ramos[0].categorias[1].notas=[{id:'x',nombre:'x',valor:${mostrada-0.1},peso:1}]`);
assert.ok(run('notaRamoParaResumen(S.ramos[0],S.ramos)')<4,'una décima menos no alcanza');

// 5) Quien se cambió a una U con OTRA escala (USM 0–100) anota en la escala de
// la cuenta: el ramo con origen de 1 a 7 se calcula con la cuenta, nunca con una
// necesaria negativa ni un «aprobado» con 40/100.
cerca(necesaria(ramo('a',40,null,'uc'),'usm'),necesaria(ramo('a',40,null),'usm'),'cuenta USM con ramo de origen UC');
assert.ok(necesaria(ramo('a',40,null,'uc'),'usm')>=55,'la necesaria sigue en la escala 0–100');
cerca(necesaria(ramo('a',5.5,null,'usm'),'uc'),necesaria(ramo('a',5.5,null),'uc'),'cuenta UC con ramo de origen USM');
estado([ramo('a',40,40,'uc')],'usm');
assert.equal(run('nivelRamo(S.ramos[0],ramoAvg(S.ramos[0]))'),'bad');
cerca(run('notaRamoParaResumen(S.ramos[0],S.ramos)'),40,'promedio en la escala de la cuenta');

// 6) La animación tras anotar termina en el mismo número y color que la ficha.
estado([ramo('a',3.946,3.946,'uc')],'uandes');
assert.equal(run('promedioMarkup(ramoAvg(S.ramos[0]),"ramo",S.ramos[0])'),'3<span class="ramo-decimal">,9</span>');
assert.equal(run('cambioDeUmbral(4.2,ramoAvg(S.ramos[0]),S.ramos[0])'),true,'de 4,2 a 3,9 cruza a reprobado');
console.log('ramo de otra universidad OK');
