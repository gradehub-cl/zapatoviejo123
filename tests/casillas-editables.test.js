// La cantidad de notas de un grupo se edita en la ficha: el programa puede decir
// 2 controles y la sección tomar 4 (Martín, 2026-11-03).
const fs=require('fs'),vm=require('vm');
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
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},getComputedStyle:()=>({getPropertyValue:()=>''}),requestAnimationFrame:()=>0,setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);if(c)ok++;else fail++;};
const run=c=>vm.runInContext(c,ctx);
const cerca=(a,b)=>Math.abs(a-b)<1e-9;
const juntar=n=>(n.innerHTML||'')+(n.children||[]).map(juntar).join('');
const cargar=(tenant,ramo)=>{ctx.__r=JSON.stringify(ramo);
  run(`S=normalize({tenant:'${tenant}',onboardingDone:true,ramos:[JSON.parse(__r)]});currentRamoId=S.ramos[0].id;renderRamo();`);
  return {html:juntar(byId('cat-list')),avg:run('ramoAvg(S.ramos[0])')};};
const nota=(id,valor,extra)=>({id,nombre:id,valor,peso:1,...extra});

console.log('\n=== Cantidad de notas de un grupo ===');
const grupo=notas=>({id:'r1',nombre:'R',color:'#6d5dd3',creditos:6,origen:null,gates:[],categorias:[
  {id:'c1',nombre:'Controles',peso:100,slots:2,directNota:true,notas}]});
const dos=cargar('fen',grupo([nota('a',6,{slot:0}),nota('b',4,{slot:1})]));
chk('el grupo ofrece agregar una nota, sin contador',/"agregarCasilla" data-args="\[&quot;c1&quot;\]"[^>]*>(?:<svg[\s\S]*?<\/svg>)?Agregar nota</.test(dos.html)&&!/Cantidad de notas|sim-meta/.test(dos.html));
chk('con todas las casillas ocupadas no ofrece quitar',!/Quitar la última/.test(dos.html));
run(`agregarCasilla('c1');agregarCasilla('c1');`);
// Rediseño 2026-12 (Lucas): un solo Editar arriba; quitar casillas vive en ese
// editor (cantidad), no en un botón suelto de la ficha.
chk('con la última vacía tampoco hay botón suelto para quitarla',!/Quitar la última/.test(juntar(byId('cat-list'))));
chk('sube de 2 a 4',run('S.ramos[0].categorias[0].slots')===4);
chk('las notas y el promedio siguen iguales',cerca(run('ramoAvg(S.ramos[0])'),5));
chk('se dibujan las cuatro',(juntar(byId('cat-list')).match(/<div class="eval-sub/g)||[]).length===4);
run(`setSlotNota('c1',3,'7');cambiarCasillas('c1',-1);`);
chk('no baja de una casilla con nota',run('S.ramos[0].categorias[0].slots')===4);
run(`setSlotNota('c1',3,'');cambiarCasillas('c1',-1);cambiarCasillas('c1',-1);cambiarCasillas('c1',-1);`);
chk('ni de dos casillas',run('S.ramos[0].categorias[0].slots')===2);

console.log('\n=== Eliminar una nota de un grupo ===');
cargar('fen',grupo([nota('a',6,{slot:0}),nota('b',4,{slot:1})]));
run(`agregarCasilla('c1');setSlotNota('c1',2,'7');`);
const idTercera=run(`S.ramos[0].categorias[0].notas.find(n=>n.slot===2).id`);
run(`openEditNotaModal('c1','${idTercera}')`);
chk('la hoja de una casilla ofrece eliminar la nota',/"confirmarEliminarNota" data-args="\[&quot;c1&quot;/.test(byId('modal-content').innerHTML));
run(`deleteNota('c1','${idTercera}')`);
chk('la nota se va y el promedio vuelve a 5',run(`S.ramos[0].categorias[0].notas.length`)===2&&cerca(run('ramoAvg(S.ramos[0])'),5));
chk('la casilla vacía queda; se quita desde Editar',!/Quitar la última/.test(juntar(byId('cat-list')))&&run(`S.ramos[0].categorias[0].slots`)>=3);
run(`abrirCasilla('c1',2);closeModal();renderRamo();`);
chk('mirar la casilla y cancelar no cambia la ficha',/agregarCasilla/.test(juntar(byId('cat-list'))));
run(`cambiarCasillas('c1',-1)`);
chk('al quitarla no queda una nota vacía sobrando',run('S.ramos[0].categorias[0].slots')===2&&run(`S.ramos[0].categorias[0].notas.every(n=>n.slot<2)`));

chk('una casilla con nombre propio del programa no se cambia',!/Agregar nota|Quitar la última/.test(cargar('fen',{...grupo([]),categorias:[
  {id:'c1',nombre:'Trabajos',peso:100,slots:2,directNota:true,notas:[],nombresCasillas:['Cápsulas','Talleres']}]}).html));

console.log('\n=== Vaciar una nota se puede deshacer ===');
run(`__avisos=[];showToast=(m,e,a)=>__avisos.push({m,a});`);
cargar('fen',grupo([nota('a',6,{slot:0,nombre:'C1',fecha:'2026-10-18'}),nota('b',4,{slot:1})]));
const antesDeVaciar=JSON.stringify(run('S.ramos[0].categorias[0].notas'));
run(`setSlotNota('c1',0,'')`);
const aviso=run('__avisos.at(-1)');
chk('vaciar la casilla avisa qué nota se borró y ofrece deshacer',aviso.m==='Borraste la nota de C1'&&aviso.a&&aviso.a.etiqueta==='Deshacer');
chk('la nota se borró de verdad',run(`S.ramos[0].categorias[0].notas.find(n=>n.slot===0)?.valor`)==null&&cerca(run('ramoAvg(S.ramos[0])'),4));
run('__avisos.at(-1).a.alTocar()');
chk('deshacer devuelve la nota con su nombre y fecha',JSON.stringify(run('S.ramos[0].categorias[0].notas'))===antesDeVaciar&&cerca(run('ramoAvg(S.ramos[0])'),5));
run('__avisos=[]');run(`setSlotNota('c1',2,'')`);
chk('vaciar una casilla que ya estaba vacía no ofrece deshacer',!run('__avisos.some(x=>x.a)'));
cargar('fen',{...grupo([]),categorias:[{id:'c1',nombre:'Examen',peso:100,notas:[nota('e',5.5,{nombre:'Examen'})]}]});
run(`__avisos=[];setDirectNota('c1','')`);
chk('una nota directa vaciada también se puede deshacer',run('S.ramos[0].categorias[0].notas.length')===0&&run('__avisos.at(-1)?.a?.etiqueta')==='Deshacer');
run('__avisos.at(-1).a.alTocar()');
chk('y vuelve igual',run('S.ramos[0].categorias[0].notas[0]?.valor')===5.5);

console.log('\n=== Corregir una nota ===');
cargar('fen',grupo([nota('a',4.2,{slot:0,fecha:'2026-10-18'}),nota('b',4,{slot:1})]));
const antesDeCorregir=JSON.stringify(run('S.ramos[0].categorias[0].notas'));
run(`__avisos=[];setSlotNota('c1',0,'6')`);
chk('escribir encima también se puede deshacer',run('__avisos.at(-1)?.a?.etiqueta')==='Deshacer');
chk('y el aviso dice de cuánto a cuánto quedó el promedio',/^Aprobaste .* con un 5,0 \(antes 4,1\)$/.test(run('__avisos.at(-1).m')));
run('__avisos.at(-1).a.alTocar()');
chk('deshacer repone la nota con su fecha',JSON.stringify(run('S.ramos[0].categorias[0].notas'))===antesDeCorregir);
run(`__avisos=[];setSlotNota('c1',0,'4,2')`);
chk('dejar el mismo valor no ofrece deshacer',!run('__avisos.some(x=>x.a)'));
cargar('fen',grupo([]));run(`__avisos=[];setSlotNota('c1',0,'6')`);
chk('la primera nota no habla de un promedio anterior',!/antes/.test(run('__avisos.at(-1).m')));

console.log('\n=== La letra (UC D/A/R) va en la hoja de la evaluación ===');
const sola=n=>({...grupo([]),categorias:[{id:'c1',nombre:'Taller',peso:100,directNota:true,notas:n}]});
cargar('uc',sola([nota('t',4)]));run(`openEditCatModal('c1')`);
chk('la hoja de una sola nota la pide',/id="m-nota-val" value="4,0"/.test(byId('modal-content').innerHTML));
cargar('fen',sola([nota('t',4)]));run(`openEditCatModal('c1')`);
chk('sin conceptos la hoja queda como antes',!/id="m-nota-val"/.test(byId('modal-content').innerHTML));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
