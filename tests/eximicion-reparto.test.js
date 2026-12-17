// Eximición propia con reparto elegido: el peso del examen se reparte solo
// entre las evaluaciones que la persona marca (o dentro de una parte, como
// «Parte teórica»), y las demás conservan su peso. Forma de QIM100E (70 %
// teórico + 30 % práctico; al eximirse, la parte teórica es la presentación),
// con notas sintéticas.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return stub},querySelectorAll(){return []},closest(){return stub},firstElementChild:{style:{}},clientWidth:400,dataset:{},click(){}};
const ctx={getComputedStyle:()=>({transitionDuration:"0s"}),window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx),val=run;
run('syncToCloud=function(){};track=function(){};renderRamo=function(){};showToast=function(){};animarPromedio=function(){};vibrar=function(){};mostrarEcoGpa=function(){};');
let ok=0,fail=0;const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);if(c)ok++;else fail++;};
const cerca=(a,b)=>typeof a==='number'&&Math.abs(a-b)<1e-6;
const notas=o=>run(`S.ramos[0].categorias.forEach(c=>{const v=${JSON.stringify(o)}[c.id];c.notas=v==null?[]:[{id:'n'+c.id,nombre:c.nombre,peso:1,valor:v}]});`);
const final=()=>val('ramoAvg(S.ramos[0])');
const oficial=()=>val('notaFinalOficial(ramoAvg(S.ramos[0]),S.ramos[0])');
const pesos=()=>Object.fromEntries(val('resumenCategoriasCalculadas(S.ramos[0])').map(c=>[c.id,c.peso]));

const ramo=`{id:'q',nombre:'Química Sintética',categorias:[
  {id:'i1',nombre:'Interrogación 1',peso:22.05,directNota:true,notas:[]},{id:'i2',nombre:'Interrogación 2',peso:22.05,directNota:true,notas:[]},
  {id:'ta',nombre:'Talleres',peso:4.9,directNota:true,notas:[]},{id:'ex',nombre:'Examen',peso:21,directNota:true,notas:[]},
  {id:'in',nombre:'Informes',peso:18,directNota:true,notas:[]},{id:'co',nombre:'Controles',peso:12,directNota:true,notas:[]}],
  gates:[{type:'group_min',origen:'editor',nombre:'Parte teórica',catIds:['i1','i2','ta','ex'],min:4,cap:'self',efecto:'reemplazar'}]}`;
const teo={i1:4,i2:4.5,ta:5,in:7,co:7};
// Reparto en la parte teórica: (4·31,5 + 4,5·31,5 + 5·7 + 7·30)/100 = 5,1275.
const conReparto=(4*31.5+4.5*31.5+5*7+7*30)/100;
// Reparto entre todas (como antes): (4·22,05 + 4,5·22,05 + 5·4,9 + 7·30)/79 = 5,3408.
const entreTodas=(4*22.05+4.5*22.05+5*4.9+7*30)/79;

console.log('\n=== Cuentas existentes: sin elegir, igual que antes ===');
ctx.window.Capacitor={isNativePlatform:()=>true};
run(`S={tenant:'uc',ramos:[${ramo}]};currentRamoId='q';`);
run(`S.ramos[0].eximicionPropia={examenId:'ex',segun:['i1','i2','ta'],min:4,minimos:[]};S.ramos[0].eximicionConfirmada=true;`);
notas(teo);
chk('eximido, reparte entre todas (5,34)',val('estadoEximicion(S.ramos[0]).activa')===true&&cerca(final(),entreTodas));

console.log('\n=== Elegir «Parte teórica» en el editor ===');
val('openPautaManualModal')();
chk('el draft parte con «todas»',val('pautaEximicionDraft.reparto')==='todas');
chk('ofrece la parte que incluye el examen',val('JSON.stringify(partesConExamenEximicion(pautaEximicionDraft).map(g=>[g.nombre,g.claves]))')==='[["Parte teórica",["i1","i2","ta"]]]');
val('elegirRepartoEximicion')('parte-0');
val('guardarPautaManual')();
chk('guarda repartirEn por id',val('JSON.stringify(S.ramos[0].eximicionPropia.repartirEn)')==='["i1","i2","ta"]');
chk('cambiar el reparto pide confirmar de nuevo',!val("'eximicionConfirmada' in S.ramos[0]"));
run('S.ramos[0].eximicionConfirmada=true;');
chk('la final reparte solo en la parte teórica (5,13)',cerca(final(),conReparto));
chk('nota oficial 5,1 y no 5,3',cerca(oficial(),5.1));
const p=pesos();
chk('pesos: I 31,5 + 31,5, talleres 7, informes 18, controles 12',cerca(p.i1,31.5)&&cerca(p.i2,31.5)&&cerca(p.ta,7)&&p.in===18&&p.co===12&&!('ex' in p));
chk('la regla visible dice el reparto',/solo entre Interrogación 1, Interrogación 2, Talleres/.test(val('textoEximicionRegla(estadoEximicion(S.ramos[0]))')));
ctx.window.Capacitor=undefined;
chk('la web calcula lo mismo',cerca(final(),conReparto));
ctx.window.Capacitor={isNativePlatform:()=>true};

console.log('\n=== Sin eximirse no cambia nada ===');
run('S.ramos[0].eximicionConfirmada=false;');
notas({...teo,ex:5});
chk('con examen rendido, pesos originales',cerca(final(),(4*22.05+4.5*22.05+5*4.9+5*21+7*30)/100));
notas({i1:3,i2:3.5,ta:4,in:7,co:7});
run('S.ramos[0].eximicionConfirmada=true;');
chk('presentación bajo el mínimo: no se exime y no reparte',val('estadoEximicion(S.ramos[0]).activa')===false&&pesos().i1===22.05);

console.log('\n=== Elegir a mano y casos borde ===');
notas(teo);
val('openPautaManualModal')();
chk('al reabrir muestra la parte elegida',val('pautaEximicionDraft.reparto')==='elegir'&&val('pautaEximicionDraft.repartirEn.join()')==='i1,i2,ta');
val('elegirRepartoEximicion')('elegir');
run(`pautaEximicionDraft.repartirEn=['in'];`);
val('guardarPautaManual')();
run('S.ramos[0].eximicionConfirmada=true;');
chk('todo el 21 % a Informes',cerca(pesos().in,39)&&cerca(final(),(4*22.05+4.5*22.05+5*4.9+7*39+7*12)/100));
val('openPautaManualModal')();
run(`pautaEximicionDraft.repartirEn=[];`);
const antes=val('JSON.stringify(S.ramos[0].eximicionPropia)');
val('guardarPautaManual')();
chk('sin ninguna marcada no se guarda',val('JSON.stringify(S.ramos[0].eximicionPropia)')===antes&&/reparte/.test(val('pautaDraftError')));
run(`pautaEximicionDraft.repartirEn=['i1','i2','ta','in','co'];`);
val('guardarPautaManual')();
chk('marcar todas se guarda como antes (sin campo)',!('repartirEn' in val('S.ramos[0].eximicionPropia')));
run('S.ramos[0].eximicionConfirmada=true;');
chk('y calcula entre todas',cerca(final(),entreTodas));
run(`S.ramos[0].eximicionPropia.repartirEn=['i1','borrada'];`);
chk('si una evaluación elegida ya no existe, vuelve a repartir entre todas',cerca(final(),entreTodas));
run(`S.ramos[0].eximicionPropia.repartirEn=['ex'];`);
chk('el examen no puede recibir su propio peso',cerca(final(),entreTodas));

console.log('\n=== Programa con reparto predeterminado, y la persona lo cambia ===');
// Un programa sintético que dice «al eximirse, la nota teórica es la
// presentación»: repartirEn trae solo la parte teórica.
run(`definicionPresetDelRamo=(function(orig){return r=>r&&r.id==='p'?{eximicion:{evaluacion:'Examen',segun:['Interrogación 1','Interrogación 2','Talleres'],min:4,ignoraDescartes:false,
  repartirEn:['Interrogación 1','Interrogación 2','Talleres']}}:orig(r);})(definicionPresetDelRamo);`);
run(`S={tenant:'uc',ramos:[{...${ramo},id:'p',gates:[]}]};currentRamoId='p';`);
notas(teo);
chk('eximido por programa, reparte solo en la parte teórica',val('estadoEximicion(S.ramos[0]).activa')===true&&cerca(final(),conReparto));
val('openPautaManualModal')();
chk('el editor no deja editar la eximición del programa, pero sí el reparto',val('pautaEximicionDraft.programa')===true&&val('pautaEximicionDraft.examen')==='ex'&&val('pautaEximicionDraft.defecto.join()')==='i1,i2,ta');
chk('ofrece «Como dice el programa»',/Como dice el programa: Interrogación 1, Interrogación 2, Talleres/.test(val('repartoProgramaHTML()')));
val('guardarPautaManual')();
chk('guardar sin tocar no agrega nada',!('repartoExamen' in val('S.ramos[0]')));
val('openPautaManualModal')();
val('elegirRepartoEximicion')('todas');
val('guardarPautaManual')();
chk('elegir «todas» se guarda aparte',val('JSON.stringify(S.ramos[0].repartoExamen)')==='{"todas":true}');
chk('y calcula entre todas',cerca(final(),entreTodas));
chk('la regla visible ya no dice reparto',!/solo entre/.test(val('textoEximicionRegla(estadoEximicion(S.ramos[0]))')));
val('openPautaManualModal')();
chk('al reabrir muestra lo elegido',val('pautaEximicionDraft.reparto')==='todas');
val('elegirRepartoEximicion')('elegir');
run(`pautaEximicionDraft.repartirEn=['in','co'];`);
val('guardarPautaManual')();
chk('elegir a mano guarda los ids',val('JSON.stringify(S.ramos[0].repartoExamen)')==='{"catIds":["in","co"]}');
chk('todo el 21 % al práctico',cerca(pesos().in,18*(1+21/30))&&cerca(pesos().co,12*(1+21/30))&&pesos().i1===22.05);
val('openPautaManualModal')();
val('elegirRepartoEximicion')('programa');
val('guardarPautaManual')();
chk('volver a lo del programa borra la elección',!('repartoExamen' in val('S.ramos[0]'))&&cerca(final(),conReparto));
run(`S.ramos[0].repartoExamen={catIds:['in','borrada']};`);
chk('una elección con evaluaciones que ya no están vuelve al programa',cerca(final(),conReparto));
run(`S.ramos[0].repartoExamen={todas:true};S.ramos[0].eximicionPropia={examenId:'ex',segun:['i1'],min:7,minimos:[]};`);
chk('repartoExamen no pisa una eximición propia (va dentro de ella)',val('estadoEximicion(S.ramos[0]).regla.origen')!=='editor');

console.log('\n=== Agentes: el programa propone el reparto ===');
run(`S={tenant:'uc',ramos:[${ramo}]};`);
const traducir=x=>val(`JSON.stringify(reglasProgramaParaRamo({evaluaciones:[],reglas:{eximicion:${JSON.stringify(x)}}},S.ramos[0].categorias))`);
const conPropuesta=JSON.parse(traducir({examen:'Examen',presentacion:['Interrogación 1','Interrogación 2','Talleres'],minimo:4,repartirEn:['Interrogación 1','Interrogación 2','Talleres']}));
chk('la propuesta del agente trae repartirEn por id',JSON.stringify(conPropuesta.eximicionPropia?.repartirEn)==='["i1","i2","ta"]');
chk('sin repartirEn, la propuesta queda como antes',!('repartirEn' in JSON.parse(traducir({examen:'Examen',presentacion:['Talleres'],minimo:4})).eximicionPropia));
chk('repartir en el examen es inválido',/inválido/.test(JSON.parse(traducir({examen:'Examen',presentacion:['Talleres'],minimo:4,repartirEn:['Examen']})).error||''));

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
