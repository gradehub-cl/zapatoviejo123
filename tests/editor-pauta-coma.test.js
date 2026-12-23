// El editor de ponderaciones escribe los porcentajes con coma, igual que su
// propio input («33,33»). Antes el resumen decía «66.67 / 100% · faltan 33.33%».
// Solo cambia el texto: los pesos del borrador siguen siendo números.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const appPath=process.env.GRADEHUB_APP||raiz+'app.js';
const src=[raiz+'data.js',raiz+'engine.js',appPath,raiz+'app-session.js',raiz+'render-main.js',raiz+'render-agenda.js']
  .map(f=>fs.readFileSync(f,'utf8')).join('\n');
function elemento(){return {style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},appendChild(){},remove(){},focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},value:'',innerHTML:'',textContent:'',hidden:false,dataset:{},clientWidth:375,clientHeight:600,children:[]};}
const ids={};
const ctx={
  window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>ids[id]||(ids[id]=elemento()),createElement:elemento,addEventListener(){},querySelector(){return elemento()},querySelectorAll(){return []},documentElement:elemento(),body:elemento()},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  getComputedStyle:()=>({getPropertyValue:()=>''}),setTimeout(fn){fn();return 0},clearTimeout(){},requestAnimationFrame(){return 0},cancelAnimationFrame(){},console,gtag(){}
};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
const fila=(id,peso)=>`{id:'${id}',nombre:'${id}',peso:${peso},tieneNotas:false}`;

run(`pautaDraft=[${fila('Control 1',33.333)},${fila('Control 2',33.333)}]`);
const total={dataset:{},hijos:{},querySelector(q){return this.hijos[q]??={style:{},textContent:'',setAttribute(k,v){this[k]=v;}};}};
ids['m-pauta-total']=total;
const resumen=()=>{run('pintarTotalPonderaciones()');return total.querySelector('[data-pond-total]').textContent+' · '+total.querySelector('[data-pond-faltante]').textContent;};
let r=resumen();
assert.match(r,/66,67% · Falta 33,33%/,r);
assert.doesNotMatch(r,/\d\.\d/,r);
assert.equal(run('pautaDraft[0].peso'),33.333,'el borrador sigue con el número');

run(`pautaDraft=[${fila('Solemne',60)},${fila('Examen',52.5)}]`);
r=resumen();
assert.match(r,/112,5%/,r);
assert.match(r,/Te pasas por 12,5%/,r);
assert.doesNotMatch(r,/\d\.\d/,r);

run(`pautaDraft=[${fila('Solemne',62.5)},${fila('Examen',37.5)}]`);
r=resumen();
assert.match(r,/100% · Suma completa/,r);

// Ningún porcentaje visible del editor vuelve a interpolar r2() directo.
const fuente=fs.readFileSync(raiz+'src/app/editor-pauta.js','utf8');
assert.doesNotMatch(fuente,/\$\{r2\([^}]*\)\} ?%/,'usa pesoTexto() para mostrar porcentajes');
console.log('editor-pauta-coma: OK');
