// El Wrapped asumía la escala 1,0 a 7,0 y la regla de la cuenta (revisión de
// bugs, 13-12-2026). En la USM (0 a 100, aprueba con 55) cualquier nota sobre
// 7 era un «siete» y las barras se salían de la hoja; un ramo de otra U se
// mostraba con el redondeo de la cuenta (decisión de Lucas 13-12: un ramo de
// otra U se calcula siempre con las reglas de esa U). Datos inventados.
const fs=require('fs'),vm=require('vm');
process.env.TZ='America/Santiago';
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','wrapped.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
function el(){let html='';const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;}},children:[],dataset:{},
  addEventListener(){},appendChild(h){return h;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return el();},querySelectorAll(){return [];},focus(){},remove(){}};
  Object.defineProperty(n,'innerHTML',{get(){return html;},set(v){html=String(v);}});return n;}
const ids={};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),querySelector(){return el();},querySelectorAll(){return [];},body:el()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const run=c=>vm.runInContext(c,ctx);
const ramo=(nombre,notas,extra={})=>({id:nombre,nombre,color:'#000',categorias:notas.map((v,i)=>({id:nombre+i,nombre:'Certamen '+(i+1),peso:100/notas.length,directNota:true,
  notas:v==null?[]:[{id:nombre+i+'n',nombre:'Certamen '+(i+1),valor:v,fecha:`2026-09-${String(10+i*7).padStart(2,'0')}`}]})),gates:[],...extra});

console.log('\n=== USM: los umbrales se miden en su escala ===');
run("S.tenant='usm'");
ctx.__p=(valores,extra={})=>({valores,aprobando:2,nRamos:2,ranking:[],mitades:null,...extra});
let p=run('personalidadWrapped(__p([60,62,58]))');
chk(`notas parejas en 60 son «Siempre parejo», no sietes (salió ${p.nombre})`,p.id==='parejo');
p=run('personalidadWrapped(__p([100,100,58]))');
chk(`dos 100 son la personalidad de la nota máxima (${p.nombre})`,p.id==='siete'&&p.nombre==='Cien sin miedo'&&/con un 100/.test(p.frase));
chk('las opciones también hablan de 100',p.opciones.some(o=>o.nombre==='Cien sin miedo')&&!p.opciones.some(o=>o.nombre==='Siete sin miedo'));
ctx.__r=[ramo('Física',[100,90]),ramo('Química',[40,70])];
const d=run('datosWrapped(__r)');
const lam=n=>d.laminas.find(l=>l.r.nombre===n);
chk('un 90 no es «Con un 100», un 100 sí',lam('Física').siete===true&&lam('Química').siete===false);
chk('la racha cuenta desde 70 (equivale a 5,0)',run(`rachaWrapped([{n:{valor:72}},{n:{valor:85}},{n:{valor:70}},{n:{valor:50}}])`)===3);
chk('y no cuenta 8 como «sobre 5,0»',run(`rachaWrapped([{n:{valor:8}},{n:{valor:9}},{n:{valor:10}}])`)===0);
const html=run('laminasWrapped(datosWrapped(__r).laminas.map(l=>({...l,serie:[{valor:40},{valor:100}]})))');
chk('el sello de la lámina dice «Con un 100»',/Con un 100/.test(html)&&!/7,0/.test(html));
const tabla=run('tablaWrapped(datosWrapped(__r).ranking)');
chk('la escala bajo la tabla es 0 · 55 · 100',/<span>0<\/span><span>55<\/span><span>100<\/span>/.test(tabla));
const anchos=[...tabla.matchAll(/--v:([\d.]+)%/g)].map(m=>Number(m[1]));
chk(`las barras quedan dentro de la hoja (${anchos.join(', ')})`,anchos.length===2&&anchos.every(a=>a>0&&a<=100)&&anchos[0]>anchos[1]);
const curva=run('curvaWrapped([40,45,60],1,62,null)');
chk('la curva marca el 55 como línea de aprobación',/>55<\/text>/.test(curva)&&!/>4,0</.test(curva));
const empuje=run("empujeWrapped('80',52,58)");
chk('la regla del empuje usa puntos de la USM',/>50<\/text>/.test(empuje)&&/>55<\/text>/.test(empuje)&&!/5,5/.test(empuje));

console.log('\n=== Escala común: todo igual que antes ===');
run("S.tenant='uc'");
p=run('personalidadWrapped(__p([7,7,5]))');
chk('dos sietes siguen siendo «Siete sin miedo»',p.id==='siete'&&p.nombre==='Siete sin miedo');
chk('la racha sigue desde 5,0',run(`rachaWrapped([{n:{valor:5}},{n:{valor:6.1}},{n:{valor:5.5}}])`)===3);
ctx.__u=[ramo('Cálculo',[7,6]),ramo('Álgebra',[4,5])];
chk('la tabla sigue con 1,0 · 4,0 · 7,0',/<span>1,0<\/span><span>4,0<\/span><span>7,0<\/span>/.test(run('tablaWrapped(datosWrapped(__u).ranking)')));
chk('el sello sigue «Con un 7,0»',/Con un 7,0/.test(run('laminasWrapped(datosWrapped(__u).laminas)')));

console.log('\n=== Un ramo de otra U se muestra con sus reglas ===');
// UAndes redondea en dos pasos: 3,946 → 3,95 → 4,0. Con la regla común, 3,9.
ctx.__o=[ramo('Ética',[3.946],{origen:{tenant:'uandes'}}),ramo('Historia',[5.5])];
const dO=run('datosWrapped(__o)');
const etica=dO.ranking.find(x=>x.nombre==='Ética');
chk('el ranking lleva el ramo',!!etica&&etica.r&&etica.r.nombre==='Ética');
chk('la tabla muestra 4,0 en Ética (regla UAndes), no 3,9',/Ética[\s\S]*?class="prom">4,0</.test(run('tablaWrapped(datosWrapped(__o).ranking)')));
chk('y queda aprobado en su lámina',dO.laminas.find(l=>l.r.nombre==='Ética').aprobado===true);

console.log('\n=== La mejor nota se muestra como se escribió (#1429) ===');
// slidesWrapped arma la goma, la imagen compartible y la hoja final.
const goma=(tenant,ramos)=>{run(`S.tenant='${tenant}'`);ctx.__g=ramos;
  const s=run("slidesWrapped(datosWrapped(__g),null,'2026-2',null)");
  const g=s.find(x=>x.tipo==='goma'),f=s.find(x=>x.tipo==='final');
  return {cifra:g&&g.cifra,comp:g&&g.compartible[1],hoja:f&&f.hoja&&f.hoja.mejor};};
let m=goma('usm',[ramo('Física',[62,88]),ramo('Química',[71,60])]);
chk(`USM: la goma dice «88», no «88,0» (${JSON.stringify(m)})`,m.cifra==='88'&&m.comp==='88'&&m.hoja==='88');
m=goma('uc',[ramo('Cálculo',[5.14,6.75]),ramo('Álgebra',[4.5,5.2])]);
chk(`UC: un 6,75 sale «6,75», no «6,8» (${JSON.stringify(m)})`,m.cifra==='6,75'&&m.comp==='6,75'&&m.hoja==='6,75');
m=goma('uc',[ramo('Cálculo',[5.1,6]),ramo('Álgebra',[4.5,5.2])]);
chk(`UC: un 6,0 sigue «6,0» (${JSON.stringify(m)})`,m.cifra==='6,0'&&m.comp==='6,0'&&m.hoja==='6,0');

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
