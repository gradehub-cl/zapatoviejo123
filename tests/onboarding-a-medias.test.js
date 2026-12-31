// El onboarding no se pierde ni engaña mientras carga (31-12-2026).
//
// 1. El último paso pide un pantallazo del horario. Si el teléfono cerraba la
//    app mientras se buscaba, al volver se partía otra vez del nombre.
// 2. Con la malla de la carrera todavía bajando, el paso de ramos decía «No
//    tenemos ramos sugeridos» y ofrecía «Continuar sin ramos».
// Datos sintéticos.
const fs=require('fs'),vm=require('vm');
const elementos=new Map();
const el=()=>({value:'',checked:false,hidden:false,innerHTML:'',textContent:'',disabled:false,dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return true;}},addEventListener(){},removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return null;},querySelectorAll(){return [];},focus(){},remove(){},closest(){return null;}});
const porId=id=>{if(!elementos.has(id))elementos.set(id,el());return elementos.get(id);};
const almacen=new Map();
const ctx={console:{...console,warn(){}},window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),body:el(),head:{appendChild(){}},querySelector(){return null;},querySelectorAll(){return [];},visibilityState:'visible'},
  localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
  navigator:{},location:{origin:'',hash:'',pathname:'/',search:'',reload(){}},history:{replaceState(){}},setTimeout(){return 1;},clearTimeout(){},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run(`track=()=>{};showToast=()=>{};supabaseClient={auth:{signOut:async()=>{}}};`);
const valor=id=>porId(id).value;

let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const u=(id='sint-1')=>`currentUser={id:'${id}',email:'${id}@example.com',app_metadata:{provider:'email'},user_metadata:{}};`;
const esperar=()=>new Promise(r=>setImmediate(r));
// La malla llega cuando la prueba quiera.
run(`let respondeMalla=null,pedidasMalla=0,mallaLista=false;
  cargarMallasUC=()=>{pedidasMalla++;return new Promise(r=>{respondeMalla=r;});};
  { const real=mallasExtraDe;mallasExtraDe=t=>mallaLista&&real(t)||(mallaLista?{}:null); }
  { const real=mallaDeCarrera;mallaDeCarrera=(t,c)=>t==='uai'?(mallaLista?{1:['Ramo Uno','Ramo Dos']}:null):real(t,c); }`);
const elegir=()=>{run(`enterOnboarding();`);porId('ob-name').value='Nova';porId('ob-apellido').value='Prueba';
  run(`obGeneracion=new Date().getFullYear();selectedSem=1;obSemManual=true;obStep=2;selectTenant('uai');selectedCarrera='UAI-PRUEBA';selectedCarreraNombre='Carrera de prueba';obStep=5;obRender();`);};
const boton=()=>porId('ob-next'),lista=()=>porId('ob-course-picker').innerHTML;

(async()=>{
  console.log('=== La malla en camino se espera, no se da por vacía ===');
  run(u());elegir();
  chk('el botón no ofrece seguir sin ramos', !/sin ramos/.test(boton().textContent)&&boton().disabled===true);
  chk('ni dice que no hay sugeridos', /Buscando los ramos/.test(lista())&&!/No tenemos/.test(lista()));
  run('obNext()');chk('Enter tampoco se lo salta', run('S.onboardingDone')!==true);
  run(`obRamos.push({nombre:'Electivo de prueba',manual:true});obRender();`);
  run('mallaLista=true;respondeMalla(true);');await esperar();
  chk('al llegar suma los sugeridos y conserva lo agregado', run('obRamos.map(r=>r.nombre).join()')==='Ramo Uno,Ramo Dos,Electivo de prueba');
  chk('y el botón los cuenta', boton().textContent==='Continuar con 3 ramos'&&boton().disabled===false);

  console.log('\n=== Si no llega, se puede seguir y no se pide en bucle ===');
  run('mallaLista=false;pedidasMalla=0;');elegir();
  const pedidas=run('pedidasMalla');
  run('respondeMalla(false)');await esperar();
  chk('se habilita seguir', boton().disabled===false&&/No alcanzamos a traer/.test(lista()));
  run('obRender();obRender();');chk('no la vuelve a pedir en cada pintada', run('pedidasMalla')===pedidas);

  console.log('\n=== Volver retoma donde iba ===');
  run('mallaLista=true;');elegir();
  run(`obToggleRamo('Ramo Dos',false);guardarBorradorOnboarding();`);
  run(`enterOnboarding();`);
  chk('vuelve al paso de ramos', run('obStep')===5);
  chk('con nombre, año, universidad y carrera', valor('ob-name')==='Nova'&&valor('ob-apellido')==='Prueba'&&run('obGeneracion===new Date().getFullYear()&&selectedTenant')==='uai'&&run('selectedCarrera')==='UAI-PRUEBA');
  chk('y sin volver a marcar lo que desmarcó', run('obRamos.map(r=>r.nombre).join()')==='Ramo Uno');
  run(`{const b=JSON.parse(localStorage.getItem(CLAVE_BORRADOR_OB));b.generacion=null;localStorage.setItem(CLAVE_BORRADOR_OB,JSON.stringify(b));}enterOnboarding();`);
  chk('si falta un dato, vuelve al paso que falta', run('obStep')===1);

  console.log('\n=== Es de esa cuenta y se borra ===');
  elegir();run('guardarBorradorOnboarding();');run(u('sint-2')+'enterOnboarding();');
  chk('otra cuenta parte en blanco', run('obStep')===1&&valor('ob-name')===''&&almacen.get('gradehub_onboarding')===undefined);
  run(u());elegir();run('guardarBorradorOnboarding();');
  run(`{const b=JSON.parse(localStorage.getItem(CLAVE_BORRADOR_OB));b.t-=8*864e5;localStorage.setItem(CLAVE_BORRADOR_OB,JSON.stringify(b));}enterOnboarding();`);
  chk('a la semana se olvida', run('obStep')===1&&run('selectedTenant')===null);
  elegir();run('guardarBorradorOnboarding();');await run('cerrarSesion()');
  chk('cerrar sesión lo borra', almacen.get('gradehub_onboarding')===undefined);
  run(u());elegir();run('guardarBorradorOnboarding();enterApp=()=>{};mostrarRamosCargados=()=>{};completeOnboarding();');
  chk('terminar también', run('S.onboardingDone')===true&&almacen.get('gradehub_onboarding')===undefined);

  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
