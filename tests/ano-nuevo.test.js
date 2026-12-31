// Año Nuevo (Lucas, 30-12-2026): fuegos artificiales al tocar Inicio, sin tocar la
// paleta ni gradehub_v1. Se apaga solo fuera del 30-dic al 3-ene.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/..',store=new Map(),css={},clases=new Set();
function el(){return {style:{setProperty(k,v){css[k]=v},removeProperty(k){delete css[k]}},classList:{add(c){clases.add(c)},remove(c){clases.delete(c)},toggle(c,v){if(v)clases.add(c);else clases.delete(c)},contains:c=>clases.has(c)},children:[],appendChild(){},remove(){},addEventListener(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}};}
const raiz=el();
const ctx={console,Date,setTimeout(){},clearTimeout(){},requestAnimationFrame:()=>1,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:el,addEventListener(){},documentElement:raiz,body:el(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js','festivos.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run(`S={...freshState(),acento:'turquesa',fondo:'papel'};`);
const temporada=f=>run(`esTemporadaAnoNuevo(new Date(${f}))`);
assert.equal(temporada('2026,11,29,23,59'),false);
assert.equal(temporada('2026,11,30'),true);
assert.equal(temporada('2027,0,3,23,59'),true);
assert.equal(temporada('2027,0,4'),false,'el 4 parte la toma de ramos UC');
// Reloj fijo: la prueba dice lo mismo todo el año.
const poner=iso=>run(`Date=class extends DateReal{constructor(...a){a.length?super(...a):super('${iso}')}}`);
run('var DateReal=Date');poner('2026-12-31T20:00:00');
run('ponerTemaFestivo(null)');const sinTema={...css},estado=run('JSON.stringify(S)');
run('ponerTemaFestivo("ano_nuevo")');
assert.ok(clases.has('ano-nuevo')&&!clases.has('navidad'));
assert.deepEqual(css,sinTema,'la paleta de cada persona no cambia');
assert.equal(run('JSON.stringify(S)'),estado,'no toca gradehub_v1');
assert.equal(run('fraseInicio(new Date(2026,11,31))'),'Feliz 2027');
assert.equal(run('fraseInicio(new Date(2027,0,1))'),'Feliz 2027');
assert.notEqual(run('fraseInicio(new Date(2027,0,2))'),run('_f=fraseInicio,ponerTemaFestivo(null),_f(new Date(2027,0,2))'));
run('ponerTemaFestivo("ano_nuevo");innerWidth=390;innerHeight=844');
run('tirarFuego(200,300)');assert.equal(run('FUEGOS.cohetes.length'),1);
// Todas las formas revientan y el total de chispas tiene tope.
for(const forma of run('FUEGOS.formas.join()').split(','))run(`FUEGOS.chispas=[];reventarFuego({x:200,y:300,forma:'${forma}',fuerza:1,color:'#0d9488',otro:'#7c5ce0'});if(!FUEGOS.chispas.length||FUEGOS.chispas.some(c=>!Number.isFinite(c.dx+c.dy+c.vida)))throw Error('${forma}')`);
run(`for(let i=0;i<40;i++)reventarFuego({x:200,y:300,forma:'peonia',fuerza:1,color:'a',otro:'b'})`);
assert.equal(run('FUEGOS.chispas.length===FUEGOS.maximo'),true);
// Los tres letreros que pidió Lucas salen todos en una vuelta de la bolsa.
assert.deepEqual([...run('letrerosAnoNuevo()')],['Feliz\naño nuevo','2027','GradeHub']);
run('FUEGOS.bolsas={}');
const vuelta=run('Array.from({length:FUEGOS.formas.length+4},formaAlAzar).sort().join("|")').split('|');
assert.equal(new Set(vuelta).size,vuelta.length,'no repite antes de mostrar todas');
for(const t of ['=Feliz\naño nuevo','=2027','=GradeHub'])assert.ok(vuelta.includes(t),t);
// Sorpresas: la primera es la botella, entre 7 y 14 toques; el resto, barajadas.
run('ctxAhora=0;performance={now:()=>ctxAhora+=5000};FUEGOS.sorpresas=[]');
const salen=[];let toques=0;
for(let i=0;i<120&&salen.length<4;i++){run('jugarFuego(200,300)');toques++;const c=run('FUEGOS.sorpresas.length?FUEGOS.sorpresas[0].cual:""');if(c){assert.ok(toques>=7&&toques<=14,'a los '+toques);toques=0;salen.push(c);run('FUEGOS.sorpresas=[]');}}
assert.equal(salen[0],'botella');assert.equal(new Set(salen).size,3);
// Un error al pintar apaga todo: no puede quedar un velo sobre las notas.
run('cancelAnimationFrame=()=>{};lienzoFuegos=()=>{throw Error("x")};FUEGOS.velo=.6;cuadroFuegos(1)');
assert.equal(run('FUEGOS.velo+FUEGOS.chispas.length+FUEGOS.cuadro'),0);
run('cancelAnimationFrame=()=>{};ponerTemaFestivo(null)');
assert.ok(!clases.has('ano-nuevo'),'apagar lo quita');assert.equal(run('FUEGOS.chispas.length+FUEGOS.cohetes.length'),0);
run('tirarFuego(1,1)');assert.equal(run('FUEGOS.cohetes.length'),0,'apagado no tira nada');
poner('2027-01-04T10:00:00');run('ponerTemaFestivo("ano_nuevo")');assert.ok(!clases.has('ano-nuevo'),'fuera de fecha no se ve');
const c=fs.readFileSync(root+'/festivos.css','utf8'),an=c.slice(c.indexOf('/* Año Nuevo'),c.indexOf('/* Interruptor'));
assert.match(an,/\.fuegos\{[^}]*pointer-events:none/,'el lienzo no se come los toques');
assert.doesNotMatch(an.replace(/%23/gi,'#'),/#(?:c02b3f|ff5f7a|b3263a|f00|ff0000|dc2626|ef4444)\b/i,'sin rojo de reprobado');
console.log('OK: temporada 30-dic a 3-ene, paleta y datos intactos, saludo, formas, tope de chispas y apagado');
