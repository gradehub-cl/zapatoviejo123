// Armador a mano: elegir un horario sugerido y renombrar un plan repintan la
// grilla; el foco tiene que volver a un botón y no caer a <body>. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},contains(){return true;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nuevoStub());

// La grilla: al repintarla sale el campo del nombre, y como en Chrome eso
// dispara su blur antes de desconectarlo.
let html='',campo=null,foco=null;
const grilla=el('am-grilla-zona');
Object.defineProperty(grilla,'innerHTML',{get:()=>html,set(v){
  if(campo){const c=campo;if(foco===c){foco=null;c.oyentes.blur({});}c.isConnected=false;if(campo===c)campo=null;}
  html=v;
}});
const acciones={set innerHTML(v){
  html=html.replace(/<div class="am-plan-acciones">.*?<\/div>/,`<div class="am-plan-acciones">${v}</div>`);
  campo={isConnected:true,value:(/value="([^"]*)"/.exec(v)||[])[1],oyentes:{},addEventListener(t,f){this.oyentes[t]=f;},focus(){foco=this;},select(){}};
}};
// Busca en lo pintado el botón que pide el selector: todos sus [atributo="valor"].
const buscar=sel=>{
  if(sel==='#am-grilla-zona .am-plan-acciones')return html.includes('class="am-plan-acciones"')?acciones:null;
  if(!sel.startsWith('#am-grilla-zona ')&&!sel.startsWith('[data-am='))return null;
  const attrs=sel.match(/[\w-]+="[^"]*"/g)||[];
  const tag=(html.match(/<button[^>]*>/g)||[]).find(t=>attrs.length&&attrs.every(a=>t.includes(a)));
  return tag?{tag,focus(){foco=this;}}:null;
};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:id=>id==='am-renombrar'?campo:el(id),createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},
  querySelector:buscar,querySelectorAll:()=>[],head:{appendChild(){}},body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
run(`S.tenant='udd';S.carrera='Ingeniería Civil Industrial';S.careerSemestre=2;S.ramos=[];S.historial=[];S.horariosGuardados=[];globalThis.__saves=0;
  esCuentaProfesor=()=>false;enAppNativa=()=>true;showToast=()=>{};save=()=>{__saves++;};track=()=>{};
  _manual=armadorManualEstado(proximoDueno());armadorManualAgregar('ICI1101','Cálculo I');
  _manualConsenso.mapa=armadorManualConsensoDeFilas([{ramo_key:'ICI1101',seccion:1,bloques:'L1,W1',respaldos:5},{ramo_key:'ICI1101',seccion:2,bloques:'M2,J2',respaldos:3}]);
  armadorManualPintar();`);

chk('parte con dos sugerencias y ninguna puesta',(html.match(/data-am="sugerencia"/g)||[]).length===2&&!/data-am="sugerencia"[^>]*aria-pressed="true"/.test(html));
foco=null;run('armadorManualAdoptar(1)');
chk('adoptar enfoca la sugerencia que quedó puesta',/data-am="sugerencia"/.test(foco?.tag||'')&&/aria-pressed="true"/.test(foco.tag)&&run('_manual.ramos[0].seccion')===2);

run('armadorManualGuardar()');
const nombre=()=>run('S.horariosGuardados[0].nombre');
const abrir=valor=>{run('__saves=0;armadorManualRenombrar(S.horariosGuardados[0].id)');const c=campo;c.value=valor;return c;};
const tecla=(c,key)=>{const e={key,prevenido:0,frenado:0,preventDefault(){this.prevenido++;},stopPropagation(){this.frenado++;}};c.oyentes.keydown(e);return e;};
const enRenombrar=()=>/data-am="renombrar"/.test(foco?.tag||'');

let c=abrir('Mi plan');
chk('renombrar deja el foco en el campo',foco===c);
tecla(c,'Enter');
chk('Enter guarda una sola vez',nombre()==='Mi plan'&&run('__saves')===1);
chk('Enter vuelve a «Renombrar»',enRenombrar());

c=abrir('No va');
const antes=run('S.horariosGuardados'),e=tecla(c,'Escape');
chk('Escape no guarda ni cambia los planes',run('S.horariosGuardados')===antes&&nombre()==='Mi plan'&&run('__saves')===0);
chk('Escape no llega a cerrar la hoja',e.prevenido===1&&e.frenado===1);
chk('Escape vuelve a «Renombrar»',enRenombrar());

c=abrir('Por blur');
const otro={};foco=otro;c.oyentes.blur({});
chk('salir del campo guarda una vez',nombre()==='Por blur'&&run('__saves')===1);
chk('salir del campo no mueve el foco',foco===otro);

console.log(`\n${ok} ok, ${fail} fail`);setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
