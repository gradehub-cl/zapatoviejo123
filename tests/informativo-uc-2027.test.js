// Informativo Curricular 1-2027 de Ingeniería UC (#2252): los cambios van
// encima del catálogo solo desde su período, y el armador no sugiere ramos que
// no se dictan ese semestre. Personas sintéticas; las siglas sí son reales.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,dataset:{},style:{setProperty(){}},
  classList:{add(){},remove(){},contains(){return true}},addEventListener(){},appendChild(){},focus(){},
  setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>elemento(),querySelectorAll:()=>[],
    createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const plano=v=>JSON.parse(JSON.stringify(v));
const set=a=>new Set(a);
const vigente=(fila,sigla,periodo)=>plano(ctx.requisitosVigentesUC(fila,sigla,periodo));
const evaluar=(sigla,periodo,c={},fila=null)=>plano(ctx.evaluarRequisitosUC(ctx.requisitosVigentesUC(fila,sigla,periodo),{conHistorial:true,
  aprobadas:set(c.aprobadas||[]),cursando:set(c.cursando||[]),enPlan:set(c.enPlan||[]),equivalencias:run('requisitosEquivalencias(UC_EQUIVALENCIAS_2027)')}));

console.log('\nLos textos copiados del informativo');
{
  const cambios=plano(run('UC_REQUISITOS_CAMBIOS')),siglas=Object.keys(cambios);
  chk('84 siglas (17 son Proyecto de Título)',siglas.length===84&&run('Object.keys(UC_PROYECTOS_TITULO_2027).length')===17);
  const malos=siglas.filter(s=>!ctx.requisitosLeer(cambios[s].prerrequisitos??''));
  chk('todos los prerrequisitos se entienden'+(malos.length?': '+malos:''),!malos.length);
  chk('todos dicen desde cuándo',siglas.every(s=>['2027-1','2027-2'].includes(cambios[s].desde)));
}

console.log('\nRigen desde su período y no antes');
{
  const fila={sigla:'FIS1533',prerrequisitos:'FIS0153(c) y MAT1630',relacion:'o',restricciones:'(Programa=X)',equivalencias:'(FIS1532)'};
  chk('2026-2: queda el catálogo',vigente(fila,'FIS1533','2026-2').prerrequisitos===fila.prerrequisitos);
  const n=vigente(fila,'FIS1533','2027-1');
  chk('2027-1: el nuevo, con la restricción y las equivalencias de antes',/FIS1514 o ICE1514/.test(n.prerrequisitos)&&n.restricciones==='(Programa=X)'&&n.equivalencias==='(FIS1532)');
  chk('IRB2002 cambia recién en 2027-2',vigente({sigla:'IRB2002',prerrequisitos:'IRB2001'},'IRB2002','2027-1').prerrequisitos==='IRB2001'
    &&/IEE2713/.test(vigente(null,'IRB2002','2027-2').prerrequisitos));
  chk('sin fila y solo cambia la restricción: sigue sin datos',ctx.requisitosVigentesUC(null,'IEE3233','2027-1')===null);
  chk('un ramo sin cambios no se toca',ctx.requisitosVigentesUC(fila,'MAT1610','2027-1')===fila);
  chk('un período raro no aplica nada',ctx.requisitosVigentesUC(fila,'FIS1533',null)===fila);
  chk('Práctica I pierde los créditos y pide VRA100C',(p=>p.prerrequisitos==='VRA100C'&&p.restricciones===null)(vigente({sigla:'ING1001',restricciones:'(Creditos >= 70)',relacion:null},'ING1001','2027-1')));
}

console.log('\nCasos de estudiantes');
{
  chk('Electromagnetismo sin Dinámica: le falta',evaluar('FIS1533','2027-1',{aprobadas:['FIS0153','MAT1630']}).estado==='falta');
  chk('Electromagnetismo cursando Dinámica: depende de aprobarla',(e=>e.estado==='si_apruebas'&&e.cursando.includes('FIS1514'))(evaluar('FIS1533','2027-1',{aprobadas:['FIS0153','MAT1630'],cursando:['FIS1514']})));
  chk('Taller de Integración sin Capstone: le falta',evaluar('IIC3104','2027-1',{aprobadas:['IIC3113','IIC3703']}).estado==='falta');
  chk('con el Capstone aprobado: cumple',evaluar('IIC3104','2027-1',{aprobadas:['IIC3113','IIC3703','IIC2154']}).estado==='cumple');
  // El informativo escribe «IMT3150 o IMT3130(c) y (Capstone)»: el Capstone se exige siempre.
  chk('el Capstone se exige en las dos ramas de IMT3140',evaluar('IMT3140','2027-1',{aprobadas:['IMT3150']}).estado==='falta');
  chk('IRB2001 vale por IRB1010',run("requisitosTiene('IRB1010',new Set(['IRB2001']),requisitosEquivalencias(UC_EQUIVALENCIAS_2027))")===true);
}

console.log('\nSemestre en que se dicta');
{
  chk('IIQ2113 en 2027-1: solo el segundo',ctx.avisoDictacionUC('IIQ2113','2027-1')==='Desde 2027 se dicta solo el segundo semestre.');
  chk('IIQ2113 en 2027-2 y en 2026-1: sin aviso',ctx.avisoDictacionUC('IIQ2113','2027-2')===''&&ctx.avisoDictacionUC('IIQ2113','2026-1')==='');
  chk('IIC2685 en 2027-2: solo el primero',/primer semestre/.test(ctx.avisoDictacionUC('IIC2685','2027-2')));
  chk('IEE0153 parte en 2027-2',/2027-2/.test(ctx.avisoDictacionUC('IEE0153','2027-1'))&&ctx.avisoDictacionUC('IEE0153','2027-2')==='');
  chk('FIZ0411 lo reemplaza FIZ2411',/FIZ2411/.test(ctx.avisoDictacionUC('FIZ0411','2028-1')));
  chk('un nombre del prototipo no es una sigla',ctx.avisoDictacionUC('constructor','2027-1')==='');
}

console.log('\nEn el armador');
{
  run("S={...S,tenant:'uc',ramos:[],historial:[]};proximoPeriodo=()=>'2027-1';_proximo=proximoEstadoInicial('local');");
  const html=s=>ctx.proximoAnunciosUC(s);
  chk('avisa que no se dicta',/solo el segundo semestre/.test(html('IIQ2113')));
  run("_proximo.secciones.set('2027-1|IIQ2113',[{nrc:'1'}])");
  chk('si BuscaCursos trae secciones, manda la oferta',html('IIQ2113')==='');
  chk('Proyecto de Título: no se puede retirar',/No se puede retirar/.test(html('ICS3913')));
  chk('un ramo cualquiera no dice nada',html('MAT1610')==='');
  chk('IIC103G: interárea y no se puede retirar',/Cuenta para un área de Formación General, salvo Filosofía y Teología/.test(html('IIC103G'))&&/No se puede retirar/.test(html('IIC103G')));
  chk('UC_0001 (Voces) también es interárea',/Formación General/.test(html('UC_0001')));
  chk('un Proyecto de Título no es interárea',!/Formación General/.test(html('ICS3913')));
  chk('la tabla de inglés tiene sus 11 filas',Object.keys(run('UC_EN_INGLES_2027.secciones')).length===11);
  // La fila de una opción de horario, con una sola sección por ramo.
  const fila=(sigla,seccion)=>ctx.proximoSeccionesHTML({ramos:[{sigla,secciones:[{nrc:99901,seccion,profesores:[],cupos:null}]}]},null);
  const ingles=/Esta sección se dicta en inglés/;
  chk('IBM3101-1 en 2027-1: se dicta en inglés',ingles.test(fila('IBM3101',1)));
  chk('ICS2523-4 en 2027-1: se dicta en inglés',ingles.test(fila('ICS2523',4)));
  chk('otra sección del mismo ramo: nada',!ingles.test(fila('ICS2523',1)));
  chk('un ramo que no está en la lista: nada',!ingles.test(fila('MAT1610',1)));
  run("proximoPeriodo=()=>'2027-2'");
  chk('IBM3101-1 en 2027-2: nada',!ingles.test(fila('IBM3101',1)));
  run("proximoPeriodo=()=>'2027-1'");
  const avisos=siglas=>plano(ctx.proximoAvisosHorario({avisos:[],ramos:siglas.map(sigla=>({sigla}))}));
  chk('dos ramos de Ingeniería: revisar las pruebas',avisos(['ICS1513','IIC2233']).length===1);
  chk('uno solo, o de otra facultad: nada',!avisos(['ICS1513','MAT1610']).length&&!avisos(['DEJ1001','MAT1610']).length);
}

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
