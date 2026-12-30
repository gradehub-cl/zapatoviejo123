// El onboarding no puede ofrecer una salida que en realidad termina en silencio.
// Estos tres casos llegaron después de que #231 dejara carreras enteras fuera:
// no rompen JS, solo hacen que una persona crea que no puede seguir.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const app=process.env.GRADEHUB_APP||raiz+'app.js';
const src=['data.js','engine.js'].map(f=>fs.readFileSync(raiz+f,'utf8'))
  .concat(fs.readFileSync(app,'utf8'),fs.readFileSync(raiz+'render-main.js','utf8'),fs.readFileSync(raiz+'render-agenda.js','utf8')).join('\n');

const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return stub;},clientWidth:400,clientHeight:400,scrollTop:0,dataset:{},click(){},closest(){return stub;},insertBefore(){},removeChild(){},remove(){},getBoundingClientRect(){return {top:0,left:0,width:0,height:0,bottom:0,right:0};},children:[],firstElementChild:null,contains(){return false;}};
const ctx={
  window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function element(){
  const attrs={};
  return {style:{},value:'',innerHTML:'',textContent:'',hidden:true,className:'',onclick:null,children:[],focused:false,
    addEventListener(){},setAttribute(k,v){attrs[k]=String(v);},removeAttribute(k){delete attrs[k];},getAttribute(k){return attrs[k]||null;},focus(){this.focused=true;},appendChild(node){this.children.push(node);return node;}};
}
const els=new Map();
const grid=element();
Object.defineProperty(grid,'innerHTML',{get(){return this._html||'';},set(v){this._html=v;this.children=[];}});
els.set('carrera-grid',grid);
ctx.document={getElementById:id=>els.get(id)||stub,createElement:()=>element(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub};

console.log('\n=== Ramo manual vacío explica qué falta ===');
const manual=element(),error=element();manual.value='   ';els.set('ob-manual-name',manual);els.set('ob-manual-error',error);
run('obRamos=[];obManualError="";renderObCoursePicker=()=>{};obRender=()=>{};');
chk('no se devuelve callado y devuelve el foco al campo',run('obAgregarManual()')===false&&/Escribe el nombre/.test(error.textContent)&&error.hidden===false&&manual.focused===true&&manual.getAttribute('aria-invalid')==='true');

console.log('\n=== Ninguna carrera declarable queda escondida ===');
run('selectedTenant="uc";carreraFiltro="";selectedCarrera=null;selectedCarreraNombre=null;initCarreraGrid();');
// Los majors de Ingeniería (soloAjustes) se eligen en Ajustes, no al registrarse.
const total=run('carrerasDeclarables("uc").filter(c=>!c.soloAjustes).length');
const opciones=grid.children.filter(b=>b.className==='carrera-opt');
chk(`las ${total} carreras UC se pueden recorrer sin buscar`,opciones.length===total);

console.log('\n=== La salida manual existe aunque la búsqueda encuentre parecidos ===');
run('selectedTenant="uc";carreraFiltro="Pedagogía";selectedCarrera="ING-PC";selectedCarreraNombre=null;initCarreraGrid();');
const resultados=grid.children.filter(b=>b.className==='carrera-opt'&&!/^Usar /.test(b.innerHTML));
const salida=grid.children.find(b=>/^Usar /.test(b.innerHTML));
if(salida)salida.onclick();
chk('con resultados parciales igual permite declarar lo escrito',resultados.length>0&&!!salida&&run('selectedCarrera')===null&&run('selectedCarreraNombre')==='Pedagogía'&&run('obStepValid(3)')===true);

console.log('\n=== Sinónimos de carrera, misma identidad ===');
const antes=run('JSON.stringify(S)');
run('selectedTenant="uc";carreraFiltro="ingenieria";initCarreraGrid();');
const ingenierias=grid.children.filter(b=>b.textContent==='Ingeniería Civil');
chk('Ingeniería Civil encuentra una sola Ingeniería UC',ingenierias.length===1);
ingenierias[0]?.onclick();
chk('elegir el sinónimo conserva código y nombre canónicos',run('selectedCarrera')==='ING-PC'&&run('selectedCarreraNombre')==='Ingeniería Civil');
chk('buscar y elegir no escribe el estado guardado',run('JSON.stringify(S)')===antes);
chk('plan común y acentos también encuentran la misma opción',run('coincideBusquedaCarrera(carrerasDeclarables("uc").find(c=>c.malla==="ING-PC"),"plan comun de ingenieria")'));
run('carreraFiltro="teatro";initCarreraGrid();');
chk('Teatro encuentra Actuación sin duplicar la carrera',grid.children.filter(b=>b.textContent==='Actuación').length===1);
chk('un diploma no declarado no se convierte en el plan común',run('!coincideBusquedaCarrera(carrerasDeclarables("uc").find(c=>c.malla==="ING-PC"),"Ingeniería Civil Industrial")'));
// La Chile tiene su propia Actuación Teatral con el alias Teatro: lo que no
// puede pasar es que aparezca la Actuación de la UC.
chk('los alias UC no aparecen en otra universidad',run('carrerasDeclarables("fen").filter(c=>coincideBusquedaCarrera(c,"Teatro")).map(c=>c.n).join()==="Actuación Teatral"'));
// Novatos escriben la carrera como la dicen, sin «en» ni «y» (marzo 2027).
chk('«ingeniería civil informática» encuentra las de la USACH aunque digan «en Informática y …»',run('carrerasDeclarables("usach").filter(c=>coincideBusquedaCarrera(c,"ingeniería civil informática")).length')>=3);
chk('«ing. comercial» encuentra Ingeniería Comercial',run('carrerasDeclarables("fen").some(c=>c.n==="Ingeniería Comercial"&&coincideBusquedaCarrera(c,"ing. comercial"))'));
chk('las palabras van en el mismo nombre: «derecho medicina» no encuentra nada en la UC',run('carrerasDeclarables("uc").filter(c=>coincideBusquedaCarrera(c,"derecho medicina")).length')===0);
chk('escribir solo conectores no encuentra cualquier carrera',run('coincideBusquedaCarrera({n:"Derecho"},"de la")')===false);
chk('en la UDD «Derecho» pone primero Derecho y no el Bachillerato',run('ordenarBusquedaCarreras(carrerasDeclarables("udd").filter(c=>coincideBusquedaCarrera(c,"derecho")),"derecho")[0].n')==='Derecho');
chk('en la UAndes «Medicina» pone primero Medicina',run('ordenarBusquedaCarreras(carrerasDeclarables("uandes").filter(c=>coincideBusquedaCarrera(c,"medicina")),"medicina")[0].n')==='Medicina');
chk('Ajustes usa la misma búsqueda por nombre y alias',fs.readFileSync(raiz+'src/app/ajustes.js','utf8').includes('todas.filter(c=>coincideBusquedaCarrera(c,q))'));

console.log('\nPASS: '+ok+'   FAIL: '+fail);process.exit(fail?1:0);
