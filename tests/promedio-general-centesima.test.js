// #1072: mismo gpa en Inicio y Estadísticas, sin truncar ni redondear dos
// veces para presentarlo. Desde el 2026-12-10 un ramo con todas sus notas entra
// con su final a la décima, como la universidad (ver
// tests/promedio-finales-redondeadas.test.js); los de acá están completos.
// Desde el 2026-11-11 (Lucas) el promedio general va con UN decimal; tocarlo en
// Inicio muestra el exacto. Las diferencias siguen con dos (fmtDiferenciaPromedio).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.env.GRADEHUB_ROOT||__dirname+'/..',els=new Map();
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],appendChild(){},remove(){},addEventListener(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},closest(){return null},focus(){},select(){},value:'',innerHTML:'',textContent:'',dataset:{},clientWidth:375});
const get=id=>{if(!els.has(id))els.set(id,el());return els.get(id)};
const ctx={console,setTimeout(){},clearTimeout(){},requestAnimationFrame(){},window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:get,createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// Prueba la Estadísticas clásica (cuentas de profesor y centro): Ramos y profes la reemplaza para estudiantes en app y web.
run('ramosProfesActivo=()=>false');
// La frase de hoy cambia cada día y algunos trae un botón que este simulacro no tiene: acá no se prueba.
run('renderHoyInicio=()=>{}');
const ramo=(id,valor,creditos=10)=>({id,nombre:'Ramo sintético '+id,color:'#888888',creditos,origen:null,gates:[],categorias:[{id:'p'+id,nombre:'Prueba',peso:100,directNota:true,notas:[{id:'n'+id,nombre:'Prueba',valor,peso:1}]}]});
function comprobar(ramos,esperado){ctx.ramos=ramos;run(`S=normalize({...freshState(),onboardingDone:true,tenant:'uc',ramos});cacheEvolucionStats=null;`);const antes=run('JSON.stringify(S)'),bruto=ctx.gpa(ramos),promedios=ramos.map(r=>ctx.ramoAvg(r));run('renderHome();renderStats()');assert.equal(get('home-gpa').innerHTML.replace(/<[^>]+>/g,''),esperado);assert.ok(get('stats-body').innerHTML.includes('class="stats-evolucion-valor"'+(bruto===null?'':' style="color:'+ctx.getColor(bruto)+'"')+'>'+esperado+'</div>'));assert.equal(run('seriePromedioNotas(S.ramos).at(-1).valor'),bruto);assert.ok(run('contenidoEvolucionStatsHTML()').includes('Promedio '+esperado));assert.equal(run('JSON.stringify(S)'),antes);assert.deepEqual(ramos.map(r=>ctx.ramoAvg(r)),promedios);return bruto;}
const bruto=comprobar([ramo('a',5.2),ramo('b',5.2898)],'5,3');assert.ok(Math.abs(bruto-5.25)<1e-12,'promedia las finales 5,2 y 5,3, no 5,2 y 5,2898');
comprobar([ramo('a',5.42)],'5,4');comprobar([ramo('a',5.25)],'5,3');comprobar([ramo('a',5.2,15),ramo('b',5.2898,5)],'5,2');comprobar([ramo('a',5.2,null),ramo('b',5.2898,5)],'5,3');
for(const [v,esperado] of [[5.42,'5,4'],[5.2449,'5,2'],[5.25,'5,3'],[3.95,'4,0'],[3.949,'3,9'],[4,'4,0'],[null,'—'],[NaN,'—'],[Infinity,'—']])assert.equal(ctx.fmtPromedioGeneral(v),esperado);
for(const [v,esperado] of [[0.04,'0,04'],[0.105,'0,11'],[0,'0,00']])assert.equal(ctx.fmtDiferenciaPromedio(v),esperado);
assert.equal(ctx.fmtPromedio(3.98),'4,0','el formato de nota final de ramo sigue a la décima');assert.equal(ctx.notaFinalOficial(3.98),4);
assert.match(run('hitosEvolucionHTML([{nombre:"P",ramo:"R",nota:5.2,valor:5.225,delta:null}],1)'),/Promedio 5,2/);
// UAndes redondea a la centésima antes de la décima (GH_REGLAS_NOTA_POR_TENANT,
// art. 22). El número del promedio general sigue la misma regla que su color
// y que la animación: con 3,946 Inicio mostraba «3,9» pintado de aprobado, la
// animación lo dejaba en «4,0» y el repintado volvía a «3,9».
const texto=id=>get(id).innerHTML.replace(/<[^>]+>/g,'');
for(const [tenant,casos] of [
  ['uandes',[[3.946,'4,0','warn'],[3.944,'3,9','bad'],[3.945,'4,0','warn'],[5.448,'5,5','good'],[4.449,'4,5','warn'],[5.42,'5,4','good']]],
  ['uc',[[3.946,'3,9','bad'],[5.448,'5,4','good'],[4.449,'4,4','warn'],[3.95,'4,0','warn']]],
]){
  for(const [v,esperado,nivel] of casos){
    ctx.ramos=[ramo('a',v)];
    run(`S=normalize({...freshState(),onboardingDone:true,tenant:'${tenant}',ramos});pendingGpaFeedback=null;renderHome();`);
    assert.ok(Math.abs(ctx.gpa(ctx.ramos)-Number(esperado.replace(',','.')))<1e-9,'un ramo cerrado entra con su final');
    assert.equal(ctx.fmtPromedioGeneral(v),esperado,`${tenant} ${v}: número`);
    assert.equal(texto('home-gpa'),esperado,`${tenant} ${v}: Inicio`);
    assert.ok(get('home-gpa').className.split(' ').includes(nivel),`${tenant} ${v}: color ${nivel}, dio ${get('home-gpa').className}`);
    assert.equal(ctx.fmtPromedio(v),esperado,`${tenant} ${v}: la animación termina en la misma cifra`);
    // Al ingresar una nota, la animación pinta el valor final y el repintado no salta.
    run(`pintarPromedio(document.getElementById('home-gpa'),${v},'gpa','')`);
    assert.equal(texto('home-gpa'),esperado,`${tenant} ${v}: final de la animación`);
    run('renderHome()');
    assert.equal(texto('home-gpa'),esperado,`${tenant} ${v}: repintado`);
  }
}
run(`S.tenant='uc'`);
console.log('OK promedio general a la décima: 5,42→5,4; 3,949→3,9; 3,95→4,0; Inicio y Estadísticas iguales; diferencias con dos decimales; UAndes 3,946→4,0 en número, color y animación');
