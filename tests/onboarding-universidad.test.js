// El paso 2 pregunta dónde estudias. Si llega con una universidad puesta y
// "Continuar" habilitado, quien no se fija avanza con la que la app eligió por
// él: termina en las carreras de la otra universidad —donde la primera opción
// de FEN es "Ingeniería Comercial"— y se lleva la malla, los colores y el
// vocabulario que no son los suyos, sin que nada falle.
//
// `selectedTenant` nace en 'fen' porque la app tiene que pintarse de algo antes
// de saber quién eres. Este test fija que empezar el onboarding lo limpia.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const app=process.env.GRADEHUB_APP||raiz+'app.js';
const src=['data.js','engine.js'].map(f=>fs.readFileSync(raiz+f,'utf8'))
  .concat(fs.readFileSync(app,'utf8'),fs.readFileSync(raiz+'render-main.js','utf8'),fs.readFileSync(raiz+'render-agenda.js','utf8')).join('\n');

const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return stub;},clientWidth:400,clientHeight:400,scrollTop:0,dataset:{},click(){},closest(){return stub;},insertBefore(){},removeChild(){},remove(){},getBoundingClientRect(){return {top:0,left:0,width:0,height:0,bottom:0,right:0};},children:[],firstElementChild:null,contains(){return false;},disabled:false};
const ctx={
  window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

console.log('=== El paso 2 empieza sin universidad elegida ===');
run('obIniciar()');
chk('empezar el onboarding no deja una universidad puesta', !run('selectedTenant'));
chk('el paso 2 no se da por respondido solo', run('obStepValid(2)')===false);
// Parado EN el paso 2, no en el 1: si se mide con obStep=1 el botón sale
// deshabilitado por el nombre vacío y la aserción pasa siempre, mida o no el bug.
run('obStep=2');
chk('y parado en el paso 2, "Continuar" queda deshabilitado', run('(checkOb(),document.getElementById("ob-next").disabled)')===true);
run('obStep=1');

console.log('\n=== Elegir una sí lo responde ===');
run('selectTenant("uc")');
chk('elegir UC responde el paso', run('obStepValid(2)')===true && run('selectedTenant')==='uc');
run('obIniciar()');
chk('volver a empezar lo limpia otra vez', !run('selectedTenant'));

// Los tests que llaman obStepValid con datos explícitos (el embudo completo)
// no dependen del estado global y tienen que seguir funcionando igual.
chk('con datos explícitos sigue validando el dato, no la global',
  run('obStepValid(2,{tenant:"fen"})')===true && run('obStepValid(2,{tenant:""})')===false);

console.log('\n=== Ingeniería Civil UBB por año de ingreso ===');
const historica='UBB-CIVIL-2014-2025', vigente='UBB-CIVIL-2026';
// Las demás carreras de la UBB no dependen del año (mallas-regionales las prueba).
const planes=anio=>Array.from(ctx.carrerasDeclarables('ubio',anio),c=>c.malla).filter(m=>/^UBB-/.test(m||''));
chk('2014, 2023 y 2025 ofrecen solo la malla histórica',
  [2014,2023,2025].every(anio=>planes(anio).length===1&&planes(anio)[0]===historica));
chk('2026 y siguientes ofrecen solo el Plan 3',
  [2026,2027].every(anio=>planes(anio).length===1&&planes(anio)[0]===vigente));
chk('una cuenta sin año puede elegir explícitamente y 2013 queda fuera de ambos planes',
  planes(null).length===2&&planes(2013).length===0);
run(`selectedTenant='ubio';obGeneracion=2026;selectedCarrera='${historica}';selectedCarreraNombre='Ingeniería Civil';initCarreraGrid()`);
chk('corregir el año en el onboarding borra la selección incompatible',run('selectedCarrera')===null);
run(`selectedCarrera='${vigente}';selectedSem=4`);
chk('el onboarding 2026 sugiere los ramos del Plan 3',ctx.obRamosActuales().includes('Geomática')&&!ctx.obRamosActuales().includes('Topografía'));
run(`selectedCarrera='${historica}'`);
chk('el plan 2023 sugiere los ramos históricos',ctx.obRamosActuales().includes('Topografía')&&!ctx.obRamosActuales().includes('Geomática'));
chk('las sugerencias del buscador quedan en el plan respectivo',
  ctx.searchCatalog('Topografía','ubio',historica,4).some(r=>r.nombre==='Topografía')&&
  !ctx.searchCatalog('Topografía','ubio',vigente,4).length&&
  !ctx.searchCatalog('Topografía','ubio',null,4).length&&ctx.mallaDeCarrera('uc',historica)===null);
chk('el cierre reconoce el semestre 11 solo en la malla histórica',
  ctx.mallaTieneSemestre({tenant:'ubio',carrera:historica},11)&&!ctx.mallaTieneSemestre({tenant:'ubio',carrera:vigente},11));
run(`S=normalize({tenant:'ubio',carrera:null,carreraNombre:'Ingeniería Civil',generacion:2023,careerSemestre:4,
  ramos:[{id:'r1',nombre:'Topografía',categorias:[{id:'c1',nombre:'Informe',peso:100,notas:[{id:'n1',valor:5.8}]}]}]})`);
chk('una cuenta existente conserva su ramo y nota al seleccionar el plan',
  run(`mallaFaltantes().length===0&&(S.carrera='${historica}',mallaFaltantes().includes('Estática'))&&
    !mallaFaltantes().includes('Topografía')&&S.ramos[0].categorias[0].notas[0].valor===5.8`));

console.log('\n=== Mallas adicionales por carrera ===');
const planComun='UCH-PLAN-COMUN', computacion='UCH-COMPUTACION', contador='UCH-CA-2026', derecho='UCH-DERECHO';
chk('Beauchef se carga bajo demanda',ctx.mallaDeCarrera('fen',planComun)===null&&run('ARCHIVO_MALLAS.fen')==='mallas-uchile.js');
for(const archivo of ['mallas-uchile.js','mallas-uc.js','mallas-uai.js','mallas-udd.js']){
  vm.runInContext(fs.readFileSync(raiz+archivo,'utf8'),ctx);
}
const ofertas2026=ctx.carrerasDeclarables('fen',2026);
// Al menos dos semestres con ramos: Tecnología Médica general trae solo 1°-2°
// (lo común a sus menciones) y la pedagogía para licenciados dura tres.
chk('cada plan UChile declarado tiene datos asociados',
  ofertas2026.filter(c=>c.malla?.startsWith('UCH-')).every(c=>Object.keys(ctx.mallaDeCarrera('fen',c.malla)||{}).length>=2));
chk('el Plan Común se ofrece desde 2019 y las especialidades van en Ajustes',
  !ctx.carrerasDeclarables('fen',2018).some(c=>c.malla===planComun)&&
  ofertas2026.some(c=>c.malla===planComun&&!c.soloAjustes)&&ofertas2026.some(c=>c.malla===computacion&&c.soloAjustes));
chk('Derecho innovado parte en 2022 y Contador Auditor se acota a ingreso 2026',
  !ctx.carrerasDeclarables('fen',2021).some(c=>c.malla===derecho)&&
  ctx.carrerasDeclarables('fen',2022).some(c=>c.malla===derecho)&&
  !ctx.carrerasDeclarables('fen',2025).some(c=>c.malla===contador)&&ofertas2026.some(c=>c.malla===contador));
const resultado=ctx.searchCatalog('MA1001','fen',planComun,1)[0];
chk('Beauchef usa código y créditos oficiales del plan propio',
  resultado?.sigla==='MA1001'&&resultado.creditos===6&&resultado.propio&&resultado.semestre===1);
run(`S=normalize({tenant:'fen',carrera:'${planComun}',careerSemestre:1,ramos:[]})`);
const ramoGuardado=ctx.crearRamoDesdeCatalogo(resultado.nombre,resultado.sigla);
chk('agregar el ramo deja grabados su sigla, créditos y carrera',
  ramoGuardado.sigla==='MA1001'&&ramoGuardado.creditos===6&&ramoGuardado.origen.carrera===planComun&&ramoGuardado.categorias.length===0);
chk('un ramo de Beauchef no recibe una pauta por nombre desde FEN',
  ctx.definicionPreset('Cálculo I','fen',planComun)===null&&ctx.findPresetName('Introducción a la Economía','fen',derecho)===null&&
  ctx.creditosDe('Introducción a la Economía','fen',null,null,derecho)===5);
chk('las sugerencias respetan la especialidad y la facultad',
  ctx.searchCatalog('CC3001','fen',computacion,5)[0]?.semestre===5&&
  !ctx.searchCatalog('CC3001','fen',planComun,4).length&&!ctx.searchCatalog('MA1001','fen','IC',1).length);
const general='UC-ING-BIOMEDICA', premed='UC-ING-BIOMEDICA-PREMEDICINA';
chk('Premedicina y General tienen sus propios ramos de sexto semestre',
  ctx.mallaDeCarrera('uc',premed)[6].includes('Morfología I')&&
  !ctx.mallaDeCarrera('uc',general)[6].includes('Morfología I')&&ctx.mallaDeCarrera('uc',general)[6].includes('Circuitos Eléctricos'));
chk('Ingeniería UAI puede elegir Plan Común sin elegir especialidad',
  ctx.mallaDeCarrera('uai','UAI-INGENIERIA-CIVIL-PLAN-COMUN')[4].includes('Taller de Diseño en Ingeniería')&&
  !ctx.mallaDeCarrera('uai','UAI-INGENIERIA-CIVIL-PLAN-COMUN')[5]);
const publicidad='UDD-PUBLICIDAD-Y-MARKETING-INGENIERIA-COMERCIAL';
chk('el doble título UDD se elige después y tiene doce semestres',
  ctx.carrerasDeclarables('udd',2026).some(c=>c.malla===publicidad&&c.soloAjustes)&&
  !ctx.carrerasDeclarables('udd',2025).some(c=>c.malla===publicidad)&&
  ctx.mallaDeCarrera('udd',publicidad)[12].includes('Inserción Laboral'));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
