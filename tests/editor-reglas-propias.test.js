// Reglas que la persona escribe en el editor: examen que reemplaza y décimas.
const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const ids={},almacen=new Map();
const el=()=>({innerHTML:'',value:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){}});
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]??=el(),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:el,querySelectorAll:()=>[]},localStorage:{getItem:k=>almacen.get(k)||null,setItem:(k,v)=>almacen.set(k,v),removeItem:k=>almacen.delete(k)},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://ejemplo.test',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout(){},clearTimeout(){},getComputedStyle:()=>({transitionDuration:'0s'}),URL};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run(`JSON.stringify(${s})`));
// Las ponderaciones son sintéticas y propias: nada sale del catálogo.
run(`S.tenant='fen';S.onboardingDone=true;S.tipoCuenta='estudiante';
 renderRamo=()=>{};closeModal=()=>{};openModal=()=>{};showToast=()=>{};informarAportePauta=()=>{};track=()=>{};
 armar=(notas,mas={})=>{S=normalize({...S,ramos:[{id:'r',nombre:'Curso sintético',origen:null,gates:[],
  categorias:[['p1','Prueba 1',20],['p2','Prueba 2',20],['p3','Prueba 3',20],['c','Controles',10],['ex','Examen',30]].map(([id,nombre,peso],i)=>({id,nombre,peso,directNota:true,notas:notas[i]==null?[]:[{id:'n'+id,valor:notas[i],peso:1}]})),...mas}]});currentRamoId='r';return S.ramos[0];};
 editar=f=>{openPautaManualModal();f();guardarPautaManual();return S.ramos[0];};
 recargar=()=>{S=normalize(JSON.parse(JSON.stringify(S)));return S.ramos[0];};`);
const ramo=()=>json('S.ramos[0]'),prom=()=>run('ramoAvg(S.ramos[0])');
const cerca=(a,b,m)=>assert(Math.abs(a-b)<1e-6,`${m}: ${a} ≠ ${b}`);
const reemplazar=(cantidad,min='')=>run(`editar(()=>{activarReemplazo(true);['p1','p2','p3'].forEach(k=>marcarDestinoReemplazo(k,true));actualizarReemplazo('cantidad','${cantidad}');actualizarReemplazo('min','${min}');})`);

// ── El examen reemplaza la peor ──
run('armar([2,3,5,5,6])');const sin=prom();cerca(sin,4.3,'sin regla');
reemplazar('una');
assert.deepEqual(ramo().reemplazoPropio,{examenId:'ex',destinosIds:['p1','p2','p3'],cantidad:'una'},'sugiere el examen y guarda la regla aparte');
cerca(prom(),5.1,'una: 2 pasa a 6');
assert.equal(ramo().categorias[0].notas[0].valor,2,'la nota escrita no cambia');
run('recargar()');cerca(prom(),5.1,'sobrevive a recargar y sincronizar');
reemplazar('todas');cerca(prom(),5.9,'todas las que suben: 2, 3 y 5 pasan a 6');
reemplazar('una','6,5');cerca(prom(),sin,'bajo el mínimo del examen no reemplaza');
// Un examen peor no baja nada, y sin examen no hay reemplazo.
run('armar([5,5,5,5,3])');const antes=prom();reemplazar('todas');cerca(prom(),antes,'nunca baja el promedio');
run('armar([2,3,5,5,null])');const parcial=prom();reemplazar('una');cerca(prom(),parcial,'sin examen no se aplica');
// Lo que se necesita en el examen ya cuenta con el reemplazo.
const necesaria=run("notaNecesaria(S.ramos[0],3.95)");
const valor=typeof necesaria==='number'?necesaria:necesaria?.nota??necesaria?.valor??necesaria?.needed;
assert(Number.isFinite(valor),'hay nota necesaria: '+JSON.stringify(necesaria));
run(`S.ramos[0].categorias[4].notas=[{id:'nex',valor:${Math.ceil(valor*10-1e-9)/10},peso:1}]`);assert(prom()>=3.95-1e-9,'con esa nota alcanza');
run(`S.ramos[0].categorias[4].notas=[{id:'nex',valor:${Math.ceil(valor*10-1e-9)/10-0.1},peso:1}]`);assert(prom()<3.95,'y con una décima menos no');

// Quitar evaluaciones deja la regla coherente.
run('armar([2,3,5,5,6])');reemplazar('una');
run("S.ramos[0].categorias=S.ramos[0].categorias.filter(c=>c.id!=='p1');recargar()");
assert.deepEqual(ramo().reemplazosOptativos[0].destinosIds,['p2','p3'],'una evaluación borrada sale');
run("S.ramos[0].categorias=S.ramos[0].categorias.filter(c=>c.id!=='ex');recargar()");
assert.equal(ramo().reemplazosOptativos,undefined,'sin examen no hay regla');
run('armar([2,3,5,5,6])');reemplazar('una');run('editar(()=>activarReemplazo(false))');
assert.equal(ramo().reemplazoPropio,undefined);cerca(prom(),sin,'desmarcar la quita');
// Errores: no guardan nada.
run('armar([2,3,5,5,6])');run('editar(()=>activarReemplazo(true))');
assert.match(run('pautaDraftError'),/Marca qué notas/);assert.equal(ramo().reemplazoPropio,undefined);
// La regla del programa manda y no se ofrece escribir otra.
run("armar([2,3,5,5,6]);S.ramos[0].reemplazosOptativos=[{tipo:'reemplazo',fuenteId:'ex',destinosIds:['p1'],rendidasIds:['p1']}];openPautaManualModal()");
assert.deepEqual(json('pautaReemplazoDraft'),{programa:true});
run('guardarPautaManual()');assert.equal(ramo().reemplazosOptativos.length,1,'guardar no toca la del programa');

// ── Décimas ──
run('armar([5,5,5,5,5])');
run("editar(()=>{agregarDecimas();actualizarDecimas(0,'pregunta','Participación');actualizarDecimas(0,'max','5');agregarDecimas();actualizarDecimas(1,'pregunta','Participación');actualizarDecimas(1,'destino','p1');})");
assert.deepEqual(ramo().bonusPropio.map(b=>[b.id,b.destino,b.max]),[['participacion','final',5],['participacion-2','p1',undefined]]);
cerca(prom(),5,'nadie recibe décimas sin anotarlas');
run("S.ramos[0].bonusIngresado={participacion:3};recargar()");cerca(prom(),5.3,'suma las anotadas');
run("editar(()=>actualizarDecimas(0,'pregunta','Asistir a clases'))");
assert.equal(ramo().bonusPropio[0].id,'participacion','cambiar el nombre conserva lo anotado');cerca(prom(),5.3,'y el cálculo');
run("editar(()=>actualizarDecimas(0,'max','99'))");assert.match(run('pautaDraftError'),/entre 1 y 60/);
// Las que escribió un agente y dependen de faltas o de una condición siguen igual.
run("armar([5,5,5,5,5],{bonusPropio:[{id:'talleres',pregunta:'Talleres',ayuda:'',entrada:'faltas',destino:'final',hasta:1,suma:0.3},{id:'quiz',pregunta:'Quiz',ayuda:'Del agente',entrada:'decimas',destino:'final',si:{catIds:['ex'],mayorQue:4}}]})");
const agente=JSON.stringify(ramo().bonusPropio.slice().sort((a,b)=>a.id<b.id?-1:1));
run('editar(()=>{})');assert.equal(JSON.stringify(ramo().bonusPropio.slice().sort((a,b)=>a.id<b.id?-1:1)),agente,'abrir y guardar no cambia lo del agente');
run("editar(()=>quitarDecimas(0))");assert.deepEqual(ramo().bonusPropio.map(b=>b.id),['talleres']);
// Una cuenta sin estas reglas no gana campos nuevos al abrir y guardar.
run('armar([5,5,5,5,5])');run('editar(()=>{})');
assert(!('reemplazoPropio' in ramo())&&!('bonusPropio' in ramo())&&!('bonus' in ramo()),'sin campos nuevos');
console.log('PASS: examen que reemplaza y décimas escritas a mano');
