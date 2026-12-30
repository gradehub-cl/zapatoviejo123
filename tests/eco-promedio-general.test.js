// El aviso «Promedio del semestre A → B» usa el mismo redondeo que Inicio y no sale
// cuando las dos cifras se ven iguales (5,2 → 5,2). Todo sintético.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js']
  .map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
function elemento(){
  let html='';const atributos={};
  const nodo={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;},toggle(){}},children:[],value:'',textContent:'',dataset:{},checked:false,
    addEventListener(){},appendChild(h){this.children.push(h);return h;},setAttribute(k,v){atributos[k]=v;},removeAttribute(k){delete atributos[k];},getAttribute(k){return atributos[k]||null;},
    querySelector(){return nodo;},querySelectorAll(){return [];},closest(){return null;},contains(){return false;},focus(){},select(){},remove(){},click(){},clientWidth:400};
  Object.defineProperty(nodo,'innerHTML',{get(){return html;},set(v){html=String(v);this.children=[];}});
  return nodo;
}
const ids={};const porId=id=>ids[id]||(ids[id]=elemento());
const agregados=[];
const fila={appendChild(h){agregados.push(h);return h;}};
const ctx={
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:elemento,addEventListener(){},documentElement:elemento(),
    querySelector:s=>s==='.ramo-hero-num-row'?fila:elemento(),querySelectorAll(){return [];},body:elemento()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},
  setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,getComputedStyle:()=>({getPropertyValue:()=>''}),console,URL,
};
vm.createContext(ctx);vm.runInContext(src,ctx);
const eco=(a,d)=>{agregados.length=0;vm.runInContext(`mostrarEcoGpa(${a},${d})`,ctx);return agregados.slice();};
let ok=0,fail=0;
const chk=(n,c,d)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}${c||!d?'':' → '+d}`);c?ok++:fail++;};
chk('5,2 → 5,2 no agrega aviso',eco('31/6','31.1/6').length===0);
const r=eco(5.1667,5.36);
chk('5,2 → 5,4 agrega un aviso',r.length===1);
chk('texto con coma y redondeo de Inicio',r[0]&&r[0].textContent==='Promedio del semestre 5,2 → 5,4',r[0]&&r[0].textContent);
console.log(`${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
