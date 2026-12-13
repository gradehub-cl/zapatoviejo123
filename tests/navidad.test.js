// Navidad (Lucas, 13-12-2026): guirnalda sin tocar la paleta ni gradehub_v1, y
// se apaga sola fuera del 1-dic al 6-ene aunque el admin la deje prendida.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/..',store=new Map(),css={},clases=new Set();
function el(){return {style:{setProperty(k,v){css[k]=v},removeProperty(k){delete css[k]}},classList:{add(c){clases.add(c)},remove(c){clases.delete(c)},toggle(c,v){if(v)clases.add(c);else clases.delete(c)},contains:c=>clases.has(c)},children:[],appendChild(){},remove(){},addEventListener(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}};}
const raiz=el();
const ctx={console,Date,setTimeout(){},clearTimeout(){},requestAnimationFrame(){},window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:el,addEventListener(){},documentElement:raiz,body:el(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js','festivos.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run(`S={...freshState(),acento:'turquesa',fondo:'papel'};`);
const temporada=f=>run(`esTemporadaNavidad(new Date(${f}))`);
assert.equal(temporada('2026,10,30'),false,'30-nov no');
assert.equal(temporada('2026,11,1'),true,'1-dic sí');
assert.equal(temporada('2026,11,31,23,59'),true);
assert.equal(temporada('2027,0,6,23,59'),true,'6-ene sí');
assert.equal(temporada('2027,0,7'),false,'7-ene ya no');
run('ponerTemaFestivo(null)');const sinTema={...css},estado=run('JSON.stringify(S)');
run('ponerTemaFestivo("navidad")');
if(temporada('')){assert.ok(clases.has('navidad'),'en temporada se ve');}else assert.ok(!clases.has('navidad'),'fuera de temporada no se ve');
assert.deepEqual(css,sinTema,'la paleta de cada persona no cambia');
assert.equal(run('JSON.stringify(S)'),estado,'no toca gradehub_v1');
assert.equal(run('fraseInicio(new Date(2026,11,24))'),'Feliz Navidad');
assert.equal(run('fraseInicio(new Date(2026,11,25))'),'Feliz Navidad');
const frases=new Set();for(let d=1;d<=20;d++)frases.add(run(`fraseInicio(new Date(2026,11,${d}))`));
assert.ok(frases.size>=5,'frases navideñas rotan');assert.ok([...frases].every(f=>!/tumba|sangre|miedo/.test(f)));
const normal=run('ponerTemaFestivo(null);fraseInicio(new Date(2027,0,10))');run('ponerTemaFestivo("navidad")');
assert.equal(run('fraseInicio(new Date(2027,0,10))'),normal,'fuera de temporada, frase de siempre');
run('ponerTemaFestivo(null)');assert.ok(!clases.has('navidad')&&!clases.has('navidad-oscuro'),'apagar la quita');
// La guirnalda: sin rojo (reprobado), movimiento solo sin reduce y con var(--ease-*).
const c=fs.readFileSync(root+'/festivos.css','utf8'),nav=c.slice(c.indexOf('/* Navidad'),c.indexOf('/* Gorrito')),gorro=c.slice(c.indexOf('/* Gorrito'),c.indexOf('/* Interruptor'));
assert.ok(nav.length>500);
const colores=t=>t.replace(/%23/gi,'#');
assert.doesNotMatch(colores(nav),/#(?:c02b3f|ff5f7a|b3263a|f00|ff0000|dc2626|ef4444)\b/i,'la guirnalda no usa rojo');
assert.doesNotMatch(colores(gorro),/#(?:c02b3f|ff5f7a)\b/i,'el gorrito no usa el rojo del reprobado');
assert.match(gorro,/brand-word::before/);assert.match(gorro,/pointer-events:none/);
assert.doesNotMatch(nav,/cubic-bezier/);assert.match(nav,/@media \(prefers-reduced-motion:no-preference\)\{[^}]*animation:navidad-brilla[^;]*var\(--ease-/);
assert.match(nav,/pointer-events:none/);
console.log('OK: temporada 1-dic a 6-ene, paleta y datos intactos, frases, apagado, guirnalda sin rojo y respetando reduce, gorrito en el logo');
