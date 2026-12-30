// Lo que dice la UC en la ficha, aparte de las notas: ramos que da por
// aprobados (convalidados y aprobados con «A» incluidos) y el PPA oficial.
// Datos sintéticos con la forma de la ficha UC.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},
  value:'',innerHTML:'',textContent:'',dataset:{}};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},
    documentElement:stub,body:stub,querySelector:()=>stub,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
vm.runInContext(leer('src/render-main/aprobados-sin-nota.js'),ctx);
const run=s=>vm.runInContext(s,ctx);
const json=s=>JSON.parse(run(`JSON.stringify(${s})`));
run(`S.tenant='uc';`);
let ok=0;
const check=(nombre,fn)=>{fn();ok++;console.log('  OK   '+nombre);};

const encabezado='Sigla\tSección\tCr.\tNombre Curso\tCalif(*)\tSem.\tAño\t(**)';
const filas=[
  ['TST1001','4','10','Aprobado Con Nota','6.2','1','2025',''],
  ['TST1002','1','10','Reprobado Con Nota','3.4','1','2025',''],
  ['TST1003','','10','Convalidado','5.5','1','2025','(1)'],
  ['VRA0001','1','0','Examen Aprobado Con Letra','A','2','2025',''],
  ['TST1004','2','10','Reprobado Con Letra','R','2','2025',''],
  ['TST1005','2','10','Pendiente','P/I','2','2025',''],
  ['TST1006','3','10','En Curso','','2','2026',''],
  ['TST1007','1','10','Al Borde','3.9','2','2025',''],
];
const texto=pie=>['Ficha Académica Acumulada',encabezado,...filas.map(f=>f.join('\t')),'',...pie].join('\n');

check('aprobados según la UC: con nota, convalidados y con «A»; no los reprobados, pendientes ni en curso',()=>{
  ctx.__t=texto(['Créditos inscritos\t20','PPA\t5.36']);
  const r=json('leerFichaPegada(__t)');
  assert.deepEqual(r.registro.aprobadas.sort(),['TST1001','TST1003','VRA0001']);
  assert.equal(r.registro.ppa,5.36);
  assert.deepEqual(r.filas.map(f=>f.sigla),['TST1001','TST1002','TST1007'],'el historial sigue igual: solo notas numéricas con créditos');
});

check('el PPA se lee en la misma línea, en la siguiente o con coma; sin PPA queda null',()=>{
  for(const [pie,esperado] of [[['PPA\t6.24'],6.24],[['PPA','5,36'],5.36],[['PPA: 4.0'],4],[['PPA\t\n\t5.1'],5.1],[['PPA\t4.10','PPA\t4.85'],4.85],[['Sin promedio'],null],[['PPA\t8.5'],null]]){
    ctx.__t=texto(pie);
    assert.equal(json('leerFichaPegada(__t)').registro.ppa,esperado,JSON.stringify(pie));
  }
  ctx.__l=[encabezado,...filas.map(f=>f.join('\t')),'PPA','5,36'];
  assert.equal(json('leerFichaAcademica(__l)').registro.ppa,5.36,'como lo arma el PDF: en dos líneas');
});

check('el registro se sanea: siglas con forma, PPA entre 1 y 7, fecha ISO',()=>{
  assert.deepEqual(json(`copiarRegistroUC({aprobadas:['TST1001','TST1001','<b>x</b>',7,'tst1'],ppa:5.364,fecha:'2026-12-21',otro:1})`),{aprobadas:['TST1001'],ppa:5.36,fecha:'2026-12-21'});
  assert.equal(json(`copiarRegistroUC({aprobadas:[],ppa:9})`),null);
  assert.equal(json(`copiarRegistroUC('x')`),null);
  assert.deepEqual(json(`normalize({tenant:'uc',ramos:[],historial:[],registroUC:{aprobadas:['TST1003'],ppa:'5',fecha:'ayer'}}).registroUC`),{aprobadas:['TST1003'],ppa:null,fecha:null});
  assert.equal(run(`'registroUC' in normalize({tenant:'uc',ramos:[],historial:[]})`),false,'las cuentas sin registro no ganan un campo');
});

check('los requisitos cuentan lo que la UC da por aprobado, convalidaciones incluidas',()=>{
  const e=`{tenant:'uc',historial:[],ramos:[],careerSemestre:4,registroUC:{aprobadas:['TST1003','VRA0001'],ppa:null,fecha:null}}`;
  const r=run(`(()=>{const x=requisitosDesdeEstado(${e});return JSON.stringify({a:[...x.aprobadas].sort(),h:x.conHistorial})})()`);
  assert.deepEqual(JSON.parse(r),{a:['TST1003','VRA0001'],h:true});
  assert.equal(run(`requisitosDesdeEstado({tenant:'uai',historial:[],ramos:[],registroUC:{aprobadas:['TST1003']}}).aprobadas.size`),0,'solo UC');
});

check('en Estadísticas se compara con el PPA de GradeHub y se avisa si no calzan',()=>{
  run(`S.registroUC={aprobadas:[],ppa:5.36,fecha:'2026-12-21'}`);
  assert.match(run('comparacionPPAUC(5.38)'),/PPA oficial de la UC al 21-12-2026: <strong>5[.,]36<\/strong>\. Calza con el nuestro\./);
  assert.match(run('comparacionPPAUC(5.8)'),/No calza con el nuestro \(0[.,]44 de diferencia\)/);
  assert.match(run('comparacionPPAUC(null)'),/<strong>5[.,]36<\/strong>\.<\/p>/);
  run(`S.registroUC=null`);assert.equal(run('comparacionPPAUC(5)'),'');
  run(`S.registroUC={aprobadas:[],ppa:5.36,fecha:null};S.tenant='uai'`);assert.equal(run('comparacionPPAUC(5)'),'','solo UC');
  run(`S.tenant='uc';S.registroUC=null`);
});

check('se guarda recién al confirmar la revisión, también si no hay ramos nuevos',()=>{
  run(`avance={filas:[],bloqueadas:[],omitidos:0,registro:copiarRegistroUC({aprobadas:['TST1003'],ppa:5.36,fecha:'2026-12-21'})};
    var __g=0;save=()=>{__g++};track=()=>{};closeModal=()=>{};renderHome=()=>{};renderStats=()=>{};showToast=()=>{};`);
  assert.equal(run('S.registroUC'),null);
  run('guardarAvanceCurricular()');
  assert.deepEqual(json('S.registroUC'),{aprobadas:['TST1003'],ppa:5.36,fecha:'2026-12-21'});
  assert.equal(run('__g'),1);assert.equal(run('S.historial.length'),0,'no inventa semestres');
  assert.match(run(`textoRegistroUC(S.registroUC)`),/1 ramo que la UC da por aprobado .* tu PPA oficial \(5[.,]36\).* No cambian tus notas ni tu promedio/);
  run(`avance={filas:[],bloqueadas:[],omitidos:0};__g=0;S.registroUC=null`);run('guardarAvanceCurricular()');
  assert.equal(run('__g'),0,'sin ramos ni registro no guarda nada');
});
check('solo el PPA no pasa por ficha leída, y guardarlo no borra los aprobados',()=>{
  assert.equal(run(`fichaSinRamos([],{aprobadas:[],ppa:5.36})`),true);
  assert.equal(run(`fichaSinRamos([],null)`),true);
  assert.equal(run(`fichaSinRamos([],{aprobadas:['VRA0001'],ppa:null})`),false);
  assert.equal(run(`fichaSinRamos([{sigla:'TST1001'}],{aprobadas:[],ppa:5.36})`),false,'un semestre entero reprobado sí es ficha');
  run(`S.registroUC={aprobadas:['VRA0001'],ppa:5.1,fecha:'2026-12-01'};
    avance={filas:[],bloqueadas:[],omitidos:0,registro:copiarRegistroUC({aprobadas:[],ppa:5.36,fecha:'2026-12-21'})}`);
  run('guardarAvanceCurricular()');
  assert.deepEqual(json('S.registroUC'),{aprobadas:['VRA0001'],ppa:5.36,fecha:'2026-12-21'});
  run(`avance={filas:[],bloqueadas:[],omitidos:0};S.registroUC=null`);
});
check('«Ya lo aprobé» cumple el requisito, se deshace y no toca notas ni la ficha',()=>{
  run(`var __t=null;showToast=(m,e,a)=>{__t=a};proximoPintarRamos=()=>{};renderStats=()=>{};
    S.registroUC={aprobadas:['TST1003'],ppa:5,fecha:null};S.aprobadosSinNota=undefined;S.historial=[];S.ramos=[];S.careerSemestre=4;`);
  const antes=json('[S.registroUC,S.historial,S.ramos]');
  const estado=()=>run(`evaluarRequisitosUC({sigla:'TST2000',prerrequisitos:'VRA0001'},requisitosDesdeEstado(S)).estado`);
  assert.equal(estado(),'falta');
  assert.match(run(`proximoYaAprobadoHTML('TST2000',{estado:'falta',faltan:[{sigla:'VRA0001'}]})`),/proximoYaAprobado[\s\S]*Ya lo aprobé/);
  assert.match(run(`proximoYaAprobadoHTML('TST2000',{estado:'falta',faltan:[{sigla:'VRA0001'},{sigla:'TST1009'}]})`),/Ya aprobé VRA0001[\s\S]*Ya aprobé TST1009/);
  assert.equal(run(`proximoYaAprobadoHTML('TST2000',{estado:'cumple',faltan:[]})`),'');
  run(`proximoYaAprobado('VRA0001','TST2000')`);
  assert.equal(estado(),'cumple');
  assert.deepEqual(json('[S.registroUC,S.historial,S.ramos]'),antes);
  assert.deepEqual(json('listaAprobadosSinNota()'),[{sigla:'TST1003',marcado:false},{sigla:'VRA0001',marcado:true}]);
  run('__t.alTocar()');assert.equal(estado(),'falta','Deshacer');
  run(`proximoYaAprobado('VRA0001','TST2000');quitarAprobadoSinNota('VRA0001')`);assert.equal(estado(),'falta','Quitar');
  run('__t.alTocar()');assert.equal(estado(),'cumple');
  run(`S.registroUC={aprobadas:['VRA0001'],ppa:null,fecha:null}`);
  assert.deepEqual(json('listaAprobadosSinNota()'),[{sigla:'VRA0001',marcado:false}],'si después lo trae la ficha no sale dos veces');
  run(`S.registroUC=null;delete S.aprobadosSinNota`);
});
check('marcar un requisito no hace creer que el historial está completo, y el dato se sanea',()=>{
  const e=`{tenant:'uc',historial:[],ramos:[],careerSemestre:4,aprobadosSinNota:{VRA0001:'2026-12-30'}}`;
  assert.equal(run(`requisitosDesdeEstado(${e}).conHistorial`),false);
  assert.equal(run(`proximoHistorialIncompleto(${e})`),true);
  assert.equal(run(`requisitosDesdeEstado({...${e},tenant:'uai'}).aprobadas.size`),0,'solo UC');
  assert.deepEqual(json(`normalize({tenant:'uc',ramos:[],historial:[],aprobadosSinNota:{VRA0001:'2026-12-30','<b>':'2026-12-30',TST1:7}}).aprobadosSinNota`),{VRA0001:'2026-12-30'});
  assert.deepEqual(json(`normalize({tenant:'uc',ramos:[],historial:[],aprobadosSinNota:['x']}).aprobadosSinNota`),{});
  assert.equal(run(`'aprobadosSinNota' in normalize({tenant:'uc',ramos:[],historial:[]})`),false,'las demás cuentas no ganan un campo');
});
check('el PPA como columna de una tabla (Seguimiento Curricular)',()=>{
  const t=s=>run(`ppaDeFicha(${JSON.stringify(s)})`);
  assert.equal(t('Cumplimiento de Programa\nCréditos\tPPA\tPPA Cursos Aprob.\n120\t5,36\t5,61\n'),5.36,'toma la columna PPA, no la de cursos aprobados');
  assert.equal(t('PPA Cursos Aprob.\tPPA\n5,61\t5,36'),5.36);
  assert.equal(t('PPA Cursos Aprob.\n5,61\n'),null,'solo la otra columna: nada');
  assert.equal(t('Créditos\tPPA\n120\t—\n'),null);
  assert.equal(t('PPA\tPPA Cursos Aprob.\n8,2\t5,0'),null,'fuera de 1 a 7');
});
(async()=>{
await (async()=>{
  // 21:30 en Santiago ya es el día siguiente en UTC.
  run(`var __D=Date;Date=class extends __D{constructor(...a){a.length?super(...a):super('2026-12-22T00:30:00Z')}static now(){return new __D('2026-12-22T00:30:00Z').getTime()}};
    cargarCursosUC=async()=>{};renderRevisionAvance=()=>{};`);
  await run(`revisarFilasAvance([],0,()=>true,{aprobadas:['TST1003'],ppa:5.36})`);
  assert.equal(run('avance.registro.fecha'),'2026-12-21','la fecha es la de Chile');
  run('Date=__D');ok++;console.log('  OK   el PPA oficial queda con la fecha de Chile, también de noche');
})();
await (async()=>{
  run(`var __hoja={innerHTML:''},__est={textContent:''},__rev=null;
    document.getElementById=id=>id==='modal-content'?__hoja:id==='m-miuc-estado'?__est:null;
    portalUCDisponible=()=>true;openModal=()=>{};revisarFilasAvance=(...a)=>{__rev=a};`);
  const solo=t=>{run(`__rev=null;traerDePortalUC=async()=>({tipo:'todo',ficha:${JSON.stringify(t)},seguimiento:'',carga:'',canvas:null,pasos:''})`);return run('traerTodoDePortalUC()');};
  const conv=f=>['Ficha Académica Acumulada',encabezado,f.join('\t'),''].join('\n');
  await solo(conv(['VRA0001','1','0','Examen Aprobado Con Letra','A','2','2025','']));
  assert.match(run('__hoja.innerHTML'),/Esto encontramos en Mi UC[\s\S]*la UC da por aprobado[\s\S]*Revisar y guardar/);
  run('revisarTodoMiUC()');
  assert.deepEqual(json('__rev[3].aprobadas'),['VRA0001'],'llega a la revisión');
  await solo(conv(['TST1005','2','10','Pendiente','P/I','2','2025','']));
  assert.match(run('__hoja.innerHTML'),/No encontramos ramos/,'sin nada que guardar no ofrece guardar');
  ok++;console.log('  OK   una ficha solo con convalidados o aprobados con letra también se puede guardar');
})();
await (async()=>{
  const aviso={textContent:''},input={files:[{size:10,type:'application/pdf',name:'x.pdf'}],value:''};
  ctx.__in=input;ctx.__av=aviso;
  run(`document.getElementById=id=>id==='m-avance-ficha'?__in:id==='m-avance-aviso'?__av:null;
    iniciarLecturaAvance=()=>()=>true;cargarPdfJs=async()=>({});__rev=null;`);
  const subir=async ls=>{ctx.__ls=ls;run('__rev=null;lineasDePdf=async()=>__ls');await run('subirFichaAcademica(__in)');};
  await subir(['SEGUIMIENTO CURRICULAR','PPA','5,36']);
  assert.match(aviso.textContent,/Ese PDF es el Seguimiento Curricular/);
  assert.equal(run('__rev'),null,'no ofrece guardar solo el PPA');
  await subir(['Otra cosa','PPA','5,36']);
  assert.match(aviso.textContent,/no encontramos ramos con nota/);
  await subir(['FICHA ACADÉMICA ACUMULADA','VRA0001\t1\t0\tExamen Aprobado Con Letra\tA\t1\t2026']);
  assert.deepEqual(json('__rev[3].aprobadas'),['VRA0001']);
  ok++;console.log('  OK   un PDF que solo trae el PPA avisa y no abre la revisión');
})();
console.log(`\nPASS registro UC: ${ok} casos`);
})().catch(e=>{console.error(e);process.exitCode=1});
