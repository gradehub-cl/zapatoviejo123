require('./fijar-fecha')('2026-12-26');
// El armador recuerda en el equipo lo que quedó a medio armar: ramos, ajustes y
// la grilla a mano (src/app/secciones-pegadas.js). Siglas y personas INVENTADAS.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),guardado=new Map();
let bloqueado=false;
function abrirApp(){
  const elementos={};
  const elemento=()=>({innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
    addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []}});
  const ctx={console,window:{addEventListener(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
    document:{getElementById:id=>ctx.noEsta.has(id)?null:elementos[id]||(elementos[id]=elemento()),querySelector:()=>null,querySelectorAll:()=>[],createElement:elemento,addEventListener(){},
      documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
    localStorage:{getItem:k=>guardado.has(k)?guardado.get(k):null,setItem:(k,v)=>{if(bloqueado)throw new Error('lleno');guardado.set(k,String(v));},removeItem:k=>guardado.delete(k)},navigator:{},
    location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
    setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
  vm.createContext(ctx);
  ctx.noEsta=new Set();
  for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
  for(const f of ['closeModal','openModal','save','showToast','track'])ctx[f]=()=>{};
  ctx.enAppNativa=()=>true;
  vm.runInContext("currentUser={id:'cuenta-a'};supabaseClient=null;S=normalize({...freshState(),tenant:'uc',carrera:'OTRA',userName:'Persona Sintética',onboardingDone:true});",ctx);
  ctx.elementos=elementos;
  ctx.run=c=>vm.runInContext(c,ctx);
  return ctx;
}
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const VER="JSON.stringify([_proximo.ramos.map(r=>r.sigla+':'+r.nombre),proximoCuantos(),[..._proximo.seguros],[..._proximo.diasLibres],_proximo.desde,_proximo.hasta,[..._proximo.campus],[..._proximo.bloqueos],_proximo.fijas,_proximo.topes,_proximo.acepta,_proximo.prioridad])";

console.log('\nCerrar y volver');
{
  let a=abrirApp();
  a.run(`abrirProximoSemestre();for(const s of ['TST1001','TST1002','TST1003'])proximoAgregar(s,'Ramo '+s);
    proximoCambiarAjuste('cuantos','2');proximoCambiarAjuste('seguro','TST1002');proximoCambiarAjuste('dia','V');proximoCambiarAjuste('desde','2');
    proximoCambiarAjuste('campus','San Joaquín');proximoCambiarAjuste('fija','TST1001|profe:Alfa Ana');proximoCambiarAjuste('topes',true);
    proximoCambiarAjuste('topa','TST1003|cat|topa');proximoCambiarAjuste('topa','TST1002|lab|no');proximoCambiarAjuste('topa','*|ayu|voy');proximoCambiarAjuste('prioridad','dias');
    _proximo.bloqueos.add('L1');document.getElementById('px-horarios');proximoPintarHorarios();`);
  const antes=a.run(VER);
  chk('hay algo que recordar',antes.includes('TST1003')&&antes.includes('Alfa Ana')&&guardado.has('gradehub_armador'));
  chk('nada de esto va a los datos de la cuenta',!a.run('JSON.stringify(S)').includes('TST1001'));
  a=abrirApp();a.run('abrirProximoSemestre()');
  chk('al volver está todo igual',a.run(VER)===antes||console.log(antes,a.run(VER)));
  a.run("proximoQuitar('TST1002')");
  a=abrirApp();a.run('abrirProximoSemestre()');
  chk('y sigue lo último, no lo primero',a.run('_proximo.ramos.map(r=>r.sigla).join()')==='TST1001,TST1003'&&a.run('_proximo.seguros.size')===0);
  chk('quitar un ramo lo saca de los que pueden topar',a.run("proximoQuitar('TST1003');Object.keys(_proximo.acepta).join()")==='*');

  a=abrirApp();a.run("currentUser={id:'cuenta-b'};abrirProximoSemestre()");
  chk('otra cuenta no lo ve, y abrir sin elegir nada no lo borra',a.run('_proximo.ramos.length')===0&&guardado.has('gradehub_armador'));
  a=abrirApp();a.run("currentUser=null;abrirProximoSemestre()");
  chk('sin sesión tampoco',a.run('_proximo.ramos.length')===0&&guardado.has('gradehub_armador'));
  a=abrirApp();a.run("S.tenant='udp';abrirProximoSemestre()");
  chk('ni en otra universidad',a.run('_proximo.ramos.length')===0);
  a=abrirApp();a.run("proximoPeriodo=()=>'2027-2';abrirProximoSemestre()");
  chk('ni para otro período',a.run('_proximo.ramos.length')===0);

  a=abrirApp();a.run('armaHorarioNuevo()');
  chk('«Nuevo» parte en blanco',a.run('_proximo.ramos.length')===0&&!guardado.has('gradehub_armador'));
}

console.log('\nDatos dañados');
{
  const d={dueno:'cuenta-a',tenant:'uc',periodo:'2027-1',ramos:[{sigla:'<img>',nombre:'x'},{sigla:'TST1001',nombre:'A'},{sigla:'TST1001'},null,...Array.from({length:20},(_,i)=>({sigla:'TTT10'+(10+i)}))],
    cuantos:'3',seguros:['NOESTA1','TST1001',5],dias:['V','X'],desde:99,hasta:'4',campus:'x',bloqueos:['L1','Z9','L77'],fijas:{TST1001:{nrc:'9'},TTT1010:{evita:'Beta Luis'},OTRO111:{nrc:3}},topes:7};
  guardado.set('gradehub_armador',JSON.stringify(d));
  let a=abrirApp();a.run('abrirProximoSemestre()');
  chk('solo queda lo que se entiende',a.run('_proximo.ramos.length')<=8&&a.run('_proximo.ramos[0].sigla')==='TST1001'&&a.run('JSON.stringify([_proximo.cuantos,[..._proximo.seguros],[..._proximo.diasLibres],_proximo.desde,_proximo.hasta,[..._proximo.campus],[..._proximo.bloqueos],_proximo.fijas,_proximo.topes])')
    ==='[null,["TST1001"],["V"],null,null,[],["L1"],{"TTT1010":{"evita":"Beta Luis"}},0]');
  for(const malo of ['{','null','[]','"x"','{"dueno":"cuenta-a","tenant":"uc","periodo":"2027-1"}','{"dueno":"cuenta-a","tenant":"uc","periodo":"2027-1","ramos":5,"fijas":7,"seguros":{}}']){
    guardado.set('gradehub_armador',malo);guardado.set('gradehub_armador_manual',malo);
    a=abrirApp();let bien=true;try{a.run('abrirProximoSemestre();armadorManualPreparar()');}catch(e){bien=false;console.log(e.message);}
    chk('abre igual con '+malo.slice(0,30),bien&&a.run('_proximo.ramos.length')===0);
  }
  bloqueado=true;a=abrirApp();let bien=true;try{a.run("abrirProximoSemestre();proximoAgregar('TST1001','A')");}catch(e){bien=false;}
  chk('sin espacio en el equipo se arma igual',bien&&a.run('_proximo.ramos.length')===1);bloqueado=false;guardado.clear();
}

console.log('\nLa grilla a mano');
{
  let a=abrirApp();
  a.run(`abrirProximoSemestre();proximoAgregar('TST1001','Ramo Uno');proximoAgregar('TST1002','Ramo Dos');proximoArmarAMano();
    armadorManualTocar('L',2);armadorManualTocar('W',2);`);
  chk('hay bloques puestos',a.run('_manual.bloques.length')===2);
  a=abrirApp();a.run('abrirProximoSemestre()');
  chk('vuelve a la grilla con sus bloques, también el ramo sin ubicar',a.run('proximoEsManual()')&&a.run('_manual.bloques.map(b=>b.sigla+b.dia+b.modulo).join()')==='TST1001L2,TST1001W2'&&a.run('_manual.ramos.length')===2);
  a.run('armadorManualGuardar();armadorManualTocar("V",2)');
  const planes=a.run('JSON.stringify(S.horariosGuardados)');
  a=abrirApp();a.__p=planes;a.run('S.horariosGuardados=JSON.parse(__p);abrirProximoSemestre()');
  chk('un plan con cambios sin guardar vuelve con los cambios, y el plan sigue intacto',a.run('_manual.bloques.length')===3&&a.run('_manual.guardado===S.horariosGuardados[0].id')&&a.run('S.horariosGuardados[0].bloques.length')===2&&a.run('_manual.firma!==armadorManualFirma()'));
  a=abrirApp();a.run('abrirProximoSemestre()');
  chk('si el plan se borró en otro equipo, no queda amarrado a él',a.run('_manual.guardado')===null&&a.run('_manual.bloques.length')===3);
  guardado.clear();a=abrirApp();a.run("S.tenant='udp';abrirProximoSemestre();armadorManualAgregar('','Taller Inventado')");
  a=abrirApp();a.run("S.tenant='udp';abrirProximoSemestre()");
  chk('en otra U: un ramo sin bloques todavía también se recuerda',a.run('_manual.ramos.map(r=>r.nombre).join()')==='Taller Inventado'&&a.run('_manual.bloques.length')===0);
}

console.log('\nConfigurar sin oferta');
{
  // Sin secciones del período, los ajustes tienen que verse igual (Lucas, 2026-12-26).
  const a=abrirApp();a.run("_proximoHayOferta={periodo:proximoPeriodo(),falta:true,hasta:Infinity};abrirProximoSemestre()");
  a.noEsta.add('px-horarios');
  const html=()=>a.elementos['px-ajustes'].innerHTML;
  chk('sin ramos ya se puede elegir un día libre',a.run('proximoSinOferta()')&&html().includes('Viernes libre')&&html().includes('Llegar desde')&&html().includes('Bloquear horas'));
  chk('dice que se aplica cuando lleguen las secciones',html().includes('Cuando lleguen las secciones de 2027-1'));
  a.run("proximoCambiarAjuste('dia','V')");
  chk('elegirlo lo marca y lo recuerda',/data-valor="V" aria-pressed="true"/.test(html())&&JSON.parse(guardado.get('gradehub_armador')).dias.join()==='V');
  chk('en computador «Configurar» está siempre arriba de la columna, con cuántas hay puestas',a.run('proximoEscritorioHTML(true)').includes('data-seg="ajustes">Configurar<')&&a.run('proximoAjustesPuestos()')===1);
  a.run("proximoAgregar('TST1001','Ramo Uno');proximoArmarAMano()");
  chk('a mano, la grilla marca el viernes',/am-celda-fuera" data-am="celda" data-dia="V"/.test(a.run('armadorManualGrillaHTML()'))&&!/am-celda-fuera" data-am="celda" data-dia="J"/.test(a.run('armadorManualGrillaHTML()')));
  a.run("armadorManualTocar('V',2)");
  chk('y avisa si pones clases ahí',a.elementos['am-grilla-zona'].innerHTML.includes('Ramo Uno tiene clases el viernes, que querías libre'));
  a.run("proximoCambiarAjuste('dia','V')");
  chk('al soltarlo se va el aviso',!a.elementos['am-grilla-zona'].innerHTML.includes('que querías libre'));
  a.run("proximoVolverAOferta();for(const s of ['TST1002','TST1003'])proximoAgregar(s,s)");
  chk('«¿Cuántos vas a tomar?» también se ve sin oferta',a.run('typeof optCuantosHTML==="undefined"')||a.run('optCuantosHTML()').includes('Todos (3)'));
  guardado.clear();
}

console.log('\nComputador sin oferta: la grilla desde el principio');
{
  const sin="_proximoHayOferta={periodo:proximoPeriodo(),falta:true,hasta:Infinity};",con="_proximoHayOferta.falta=false;";
  const recordado=()=>JSON.parse(guardado.get('gradehub_armador'));
  let a=abrirApp();a.run(sin+"_proximo=proximoEstadoInicial(proximoDueno());proximoElegirArmador()");
  chk('entra solo al armador a mano',a.run('_proximo.aMano&&_proximo.auto'));
  a.run("armadorManualAgregar('TST1001','Ramo Uno');armadorManualAgregar('TST1002','Ramo Dos');proximoCambiarAjuste('topa','TST1002|lab|topa')");
  chk('los ramos de la grilla son también los del armador con oferta',a.run("_proximo.ramos.map(r=>r.sigla).join()")==='TST1001,TST1002');
  chk('mientras no ubique nada, no queda anotado que lo eligió',recordado().aMano===false&&recordado().ramos.length===2);
  a.run("armadorManualQuitar('TST1002')");
  chk('quitar uno lo quita de los dos, con su ajuste',a.run('_proximo.ramos.length')===1&&a.run('Object.keys(_proximo.acepta).length')===0);
  a.run(con+'proximoElegirArmador()');
  chk('al llegar la oferta pasa solo, con sus ramos',a.run('!_proximo.aMano&&_proximo.ramos[0].sigla')==='TST1001');

  a=abrirApp();a.run(sin+"_proximo=proximoEstadoInicial(proximoDueno());proximoElegirArmador();armadorManualTocar('L',1)");
  chk('con clases ubicadas sí queda anotado',recordado().aMano===true);
  a=abrirApp();a.run("_proximo=proximoEstadoInicial(proximoDueno());"+sin+'proximoElegirArmador();armadorManualPreparar();'+con+'proximoElegirArmador()');
  chk('y al llegar la oferta no se le quita la grilla',a.run('_proximo.aMano')===true&&a.run('_manual.bloques.length')===1);

  a=abrirApp();guardado.clear();a.run(sin+"_proximo=proximoEstadoInicial(proximoDueno());_proximo.guardado='x';proximoElegirArmador()");
  chk('mirando un plan guardado con secciones, se queda ahí',a.run('_proximo.aMano')===false);
  a=abrirApp();a.run("S.tenant='udp';_proximo=proximoEstadoInicial(proximoDueno());proximoElegirArmador()");
  chk('en otra U no cambia nada',a.run('_proximo.auto')===false);
  guardado.clear();
}
{
  const a=abrirApp(),planes='armadorPlanesHTML(null)';
  chk('sin planes se ve cuál se está armando',/Plan A <span[^>]*>sin guardar/.test(a.run(planes))&&!a.run(planes).includes('data-bar="nuevo"'));
  a.run("S.horariosGuardados=[{id:'g1',nombre:'Plan A',periodo:'2027-1',ramos:[],bloques:[]}]");
  chk('mirando uno guardado ofrece otro nuevo',/data-id="g1" aria-pressed="true"/.test(a.run(planes.replace('null','S.horariosGuardados[0]')))&&a.run(planes.replace('null','S.horariosGuardados[0]')).includes('+ Nuevo'));
}

console.log('\nTeléfono: fichas, quitar y deshacer');
{
  const a=abrirApp();a.run(`var avisos=[];showToast=(m,e,x)=>avisos.push([m,x]);_proximo=proximoEstadoInicial(proximoDueno());_proximo.aMano=true;_manual=armadorManualEstado(proximoDueno());
    armadorManualAgregar('TST1001','Ramo Uno');armadorManualAgregar('TST1002','Ramo Dos');armadorManualElegir('TST1001');armadorManualTocar('L',1);armadorManualTocar('W',1);`);
  const fichas=a.run('armadorManualFichasHTML()');
  chk('la ficha dice qué ramo falta por ubicar',/aria-label="Ramo Dos, sin ubicar"/.test(fichas)&&/aria-pressed="true" aria-label="Ramo Uno"/.test(fichas));
  a.run("armadorManualQuitar('TST1001')");
  chk('quitar un ramo saca también sus clases',a.run('_manual.ramos.length===1&&!_manual.bloques.length'));
  a.run('avisos.at(-1)[1].alTocar()');
  chk('deshacer lo devuelve a su lugar con sus clases',a.run("_manual.ramos.map(r=>r.sigla).join()==='TST1001,TST1002'&&_manual.bloques.length===2&&_manual.activo==='TST1001'"));
  a.run('avisos.at(-1)[1].alTocar()');
  chk('y no lo duplica',a.run('_manual.ramos.length===2&&_manual.bloques.length===2'));
  a.run("avisos=[];armadorManualQuitar('TST1002')");
  chk('sin clases ubicadas no hay nada que deshacer',a.run('!avisos.length'));
  chk('sin saber si hay oferta no promete horarios',/Volver a elegir ramos/.test(a.run('armadorManualVolverHTML()')));
  a.run("_proximoHayOferta={periodo:proximoPeriodo(),falta:false,hasta:0}");
  chk('con oferta ofrece volver a los horarios',/Volver a los horarios con BuscaCursos/.test(a.run('armadorManualVolverHTML()')));
}

console.log('\nCerrar sesión');
{
  guardado.set('gradehub_armador','{}');guardado.set('gradehub_armador_manual','{}');
  const a=abrirApp();a.run('proximoLocalOlvidar()');
  chk('no queda nada en el equipo',![...guardado.keys()].some(k=>k.startsWith('gradehub_armador')));
}
console.log('\nVolver a una grilla a mano ya empezada');
{
  // El optimizador trae la tabla «¿A qué vas a ir?»: tiene que bajarse también por este camino.
  const a=abrirApp();a.run("var pedidos=[];cargarBundleDiferido=f=>{pedidos.push(f);return Promise.resolve(false);};proximoOptimiza=()=>false;");
  a.run("_proximo=proximoEstadoInicial(proximoDueno());_proximo.aMano=true;_proximo.auto=false;abrirProximoSemestre();");
  chk('baja el optimizador aunque la grilla no la haya elegido la app',a.run("proximoEsManual()&&pedidos.includes('optimizador.js')"));
}

console.log('\nUn ramo con opciones');
{
  guardado.clear();
  let a=abrirApp();
  a.run("abrirProximoSemestre();proximoAgregar('TST1001','Uno');_proximo.armando=1;for(const s of ['TST1002','TST1003','TST1004'])proximoAgregar(s,'Ramo '+s);_proximo.armando=0;proximoPintarRamos()");
  chk('las opciones ocupan un solo lugar',a.run('JSON.stringify(proximoUnidades())')==='[["TST1001"],["TST1002","TST1003","TST1004"]]');
  chk('y comparten color',a.run("proximoClaseColor('TST1002')===proximoClaseColor('TST1004')&&proximoClaseColor('TST1001')!==proximoClaseColor('TST1002')"));
  a=abrirApp();a.run('abrirProximoSemestre()');
  chk('al volver siguen siendo opciones',a.run('JSON.stringify(proximoGrupos())')==='[["TST1002","TST1003","TST1004"]]'&&a.run('_proximo.armando')===0);
  a.run("proximoQuitar('TST1002');proximoQuitar('TST1003')");
  chk('si queda una sola, es un ramo como cualquiera',a.run('JSON.stringify([proximoGrupos(),proximoUnidades()])')==='[[],[["TST1001"],["TST1004"]]]');
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
