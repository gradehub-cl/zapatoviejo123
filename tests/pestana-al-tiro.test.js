// Al tocar la barra, la pestaña se mueve primero y se pone al día en el cuadro
// siguiente. Nunca puede quedar sin poner al día, ni dejar tapada (inert) la
// pestaña que se ve.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const raiz=__dirname+'/../';
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('✓ '+n);};
const nodos={},pasos=[];let cuadros=[],relojes=[];
const nodo=id=>nodos[id]||(nodos[id]={id,style:{setProperty(){},removeProperty(){}},dataset:{},inert:false,hidden:false,_c:new Set(),attrs:{},
  classList:{add(c){nodos[id]._c.add(c);},remove(c){nodos[id]._c.delete(c);},contains:c=>nodos[id]._c.has(c),toggle(){}},
  setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},getAttribute(k){return this.attrs[k]??null;},
  getBoundingClientRect:()=>({left:999}),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},appendChild(){},remove(){}});
const app=nodo('app');app._c.add('tab-mode');
const ctx={console,navigator:{},URL,location:{href:'https://gradehub.cl/',search:'',hash:'',pathname:'/'},history:{replaceState(){},pushState(){}},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}},innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
  setTimeout:(f,ms)=>{relojes.push([f,ms||0]);return relojes.length;},clearTimeout(){},requestAnimationFrame:f=>cuadros.push(f),cancelAnimationFrame(){},
  document:{documentElement:nodo('html'),body:nodo('body'),head:nodo('head'),addEventListener(){},getElementById:nodo,createElement:()=>nodo('nuevo'+Math.random()),querySelector:s=>s==='.app'?app:null,querySelectorAll:()=>[]}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx,{filename:f});
ctx.pasos=pasos;
vm.runInContext(`NAV_TABS=['home','agenda','stats'];currentTab='home';currentTabIdx=0;track=()=>{};tutorialPantalla=()=>{};
  renderHome=()=>pasos.push('home');renderAgenda=()=>pasos.push('agenda');renderStats=()=>pasos.push('stats');`,ctx);
cuadros=[];relojes=[];
const run=s=>vm.runInContext(s,ctx);
const cuadro=()=>{const c=cuadros;cuadros=[];c.forEach(f=>f());const r=relojes.filter(x=>x[1]===0);relojes=relojes.filter(x=>x[1]);r.forEach(x=>x[0]());};

run("showTab('agenda',true)");
chk('la barra cambia al tiro',nodo('nav-agenda')._c.has('active')&&/calc\(0%/.test(nodo('screen-agenda').style.transform));
chk('y todavía no repinta',pasos.length===0);
cuadro();
chk('al cuadro siguiente queda al día, una vez',pasos.join()==='agenda');
relojes.forEach(x=>x[0]());relojes=[];
chk('el respaldo por tiempo no la repinta de nuevo',pasos.join()==='agenda');
chk('la que se ve recibe toques y las demás no',!nodo('screen-agenda').inert&&nodo('screen-home').inert&&nodo('screen-stats').inert);

pasos.length=0;run("showTab('stats',true);showTab('home',true)");cuadro();
chk('dos toques seguidos: solo se repinta la que quedó',pasos.join()==='home'&&!nodo('screen-home').inert&&nodo('screen-stats').inert);

pasos.length=0;run("showTab('stats')");
chk('llamada desde el código, sigue repintando en el momento',pasos.join()==='stats');
pasos.length=0;run("_pestanasSinPintar.add('agenda');showTab('agenda',true)");
chk('una pestaña que nunca se armó no se muestra vacía: se arma antes',pasos.join()==='agenda');
relojes=[];cuadros=[];pasos.length=0;run("showTab('home',true)");relojes.filter(x=>x[1]).forEach(x=>x[0]());
chk('sin cuadros (segundo plano) igual queda al día',pasos.join()==='home');
const html=fs.readFileSync(raiz+'index.html','utf8');
chk('la barra lo pide así',['home','agenda','stats'].every(t=>html.includes(`id="nav-${t}" data-accion="showTab" data-args='["${t}",true]'`)));
console.log(`\nPestaña al tiro: ${ok} comprobaciones OK`);
