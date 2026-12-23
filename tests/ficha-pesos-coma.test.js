// La ficha escribe los pesos con coma decimal, como el resto de la app:
// «33,33 %» y «12,5 %», nunca «33.33%» ni «12.5%». Es solo presentación: la
// pauta (sintética, propia, sin presetRamo) y el promedio no cambian.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js']
  .map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
function classList(){const c=new Set();return{add(...x){x.forEach(v=>c.add(v));},remove(...x){x.forEach(v=>c.delete(v));},contains(v){return c.has(v);}};}
function el(){let html='';const attrs={};
  const nodo={style:{setProperty(){},removeProperty(){}},classList:classList(),children:[],textContent:'',value:'',dataset:{},
    addEventListener(){},appendChild(h){this.children.push(h);return h;},setAttribute(k,v){attrs[k]=String(v);},removeAttribute(k){delete attrs[k];},getAttribute(k){return attrs[k]||null;},
    querySelector(){return nodo;},querySelectorAll(){return [];},focus(){},select(){},click(){},remove(){},clientWidth:400};
  Object.defineProperty(nodo,'innerHTML',{get(){return html;},set(v){html=String(v);this.children=[];}});
  return nodo;}
const ids={};const byId=id=>ids[id]||(ids[id]=el());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:byId,createElement:el,addEventListener(){},documentElement:el(),querySelector(){return el();},querySelectorAll(){return [];},body:el()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);

// Pauta propia: dos controles (33,333 %), una prueba directa (12,5 %) y talleres
// con notas libres (20 %). Suma 65,833 %, así que también sale el aviso.
run(`S=normalize({tenant:'uc',onboardingDone:true,ramos:[{id:'r1',nombre:'Ramo sintético',color:'#6d5dd3',creditos:10,origen:null,gates:[],categorias:[
  {id:'c',nombre:'Controles',peso:33.333,directNota:true,slots:2,notas:[{id:'c1',nombre:'Control 1',slot:0,valor:5,peso:1}]},
  {id:'p',nombre:'Prueba',peso:12.5,directNota:true,notas:[{id:'p1',nombre:'Prueba',valor:4.5,peso:1}]},
  {id:'t',nombre:'Talleres',peso:20,notas:[{id:'t1',nombre:'Taller 1',valor:6,peso:1},{id:'t2',nombre:'Taller 2',valor:null,peso:1}]}
]}]});currentRamoId='r1';`);
const antes=run('JSON.stringify(S)'),promedio=run('ramoAvg(S.ramos[0])');

const barra=run('barraCategoriaFichaHTML(S.ramos[0],S.ramos[0].categorias[0],calculoRamoConCompuertas(S.ramos[0]))');
assert.match(barra,/aria-label="Controles: 33,33% del ramo/,'VoiceOver lee el peso con coma');
assert.doesNotMatch(barra,/33\.33%/);

run('renderRamo()');
const juntar=n=>(n.innerHTML||'')+(n.children||[]).map(juntar).join('');
const html=Object.values(ids).map(juntar).join('\n')+Object.values(ids).map(n=>n.textContent||'').join('\n');
// Rediseño 2026-12: «Controles · 33,33 %» en el encabezado y cuánto vale cada casilla en su fila.
assert.match(html,/Controles · 33,33 %/,'fila de controles con coma');
assert.match(html,/Prueba · 12,5 %/,'fila de nota directa con coma');
assert.match(html,/Talleres · 20 %/,'un entero sigue sin decimales');
assert.doesNotMatch(html,/vale \d/,'si no suman 100 % no se dice cuánto vale cada casilla: manda el aviso');
assert.match(html,/65,83 % ponderado/,'contexto bajo el título con coma');
assert.match(html,/suman <b>65,83%<\/b>/,'aviso de ponderación con coma');
for(const malo of ['33.33%','12.5%','65.83%'])assert(!html.includes(malo),'sin '+malo+' con punto');
assert.equal(run('JSON.stringify(S)'),antes,'pintar la ficha no cambia la pauta ni las notas');
assert.equal(run('ramoAvg(S.ramos[0])'),promedio,'el promedio es el mismo');
console.log('OK: la ficha escribe 12,5% y 33,33% con coma; pauta y promedio intactos');
