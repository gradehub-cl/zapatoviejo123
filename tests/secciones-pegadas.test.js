require('./fijar-fecha')('2026-12-23');
// Secciones que la persona copia de BuscaCursos y pega en el armador, y «Se
// llenó». Siglas y personas INVENTADAS; la forma del texto es la que copia
// Chromium de la página (medida el 23-12-2026 con bin/fixtures/buscacursos-*.html).
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const elementos={},guardado=new Map();
function elemento(){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
  addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []}};}
const ctx={console,window:{addEventListener(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>null,querySelectorAll:()=>[],createElement:elemento,addEventListener(){},
    documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem:k=>guardado.has(k)?guardado.get(k):null,setItem:(k,v)=>guardado.set(k,String(v)),removeItem:k=>guardado.delete(k)},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','hojas.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
for(const f of ['closeModal','openModal','save'])ctx[f]=()=>{};
ctx.showToast=()=>{};ctx.track=()=>{};
const run=c=>vm.runInContext(c,ctx),plano=v=>JSON.parse(JSON.stringify(v));
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const CAB='\n2027 Primer Semestre\n \nTodas\nNRC\tSigla\tPermite Retiro\t¿Se dicta en inglés?\tSec.\t¿Requiere Aprob. Especial?\tÁrea de FG\tFormato Curso\tCategoría\tNombre\tProfesor\tCampus\tCréd.\tVacantes\tHorario\tAgregar al horario\nTotal\tDisponibles\tReservadas\n';
const fila=(nrc,sigla,sec,nombre,profes,libres,horario,area='')=>`${nrc}\t\nInfo ${sigla}\nSI\tNO\t${sec}\tNO\t${area}\tPresencial\n\n${nombre}\t${profes}\tSan Joaquín\t10\t60\t${libres}\tVer detalle\t\n${horario.map(h=>h.join('\t')).join('\n')}\nAgregar a mi horario\n`;
const leer=(t,h='')=>{ctx.__t=t;ctx.__h=h;const r=run('(()=>{const r=leerBuscacursosPegado(__t,__h);return {...r,porSigla:Object.fromEntries(r.porSigla)};})()');return plano(r);};
const pegar=t=>{ctx.__t=t;return plano(run('aplicarBuscacursosPegado(leerBuscacursosPegado(__t))'));};
const A=fila(90001,'TST5001',1,'Ramo Sintético 1 2 3','Alfa Ana,\nBeta Luis',12,[['L-W:2','CLAS','A1'],['J:6','AYU','B1']],'Artes')
  +fila(90002,'TST5001',2,'Ramo Sintético 1 2 3','Gama Eva',5,[['L-W:2,3','CLAS','A2']])+fila(90003,'TST5001',3,'Ramo Sintético 1 2 3','(Sin Profesores)',0,[['M:1','CLAS','A3']]);
const B=fila(90011,'QQQ5002',1,'Otro Ramo','Delta Iris',9,[['M:1','CLAS','C1']])+fila(90012,'QQQ5002',2,'Otro Ramo','Eta Leo',4,[['L-W:2','CLAS','C2']]);

console.log('\nLeer lo copiado');
{
  const r=leer(CAB+A+B),t=r.porSigla.TST5001;
  chk('período, siglas y secciones',r.periodo==='2027-1'&&t.length===3&&r.porSigla.QQQ5002.length===2&&r.ilegibles===0);
  chk('nombre con números, profes en varias líneas, campus, formato y cupos',t[0].nombre==='Ramo Sintético 1 2 3'&&t[0].profesores.join('|')==='Alfa Ana|Beta Luis'&&t[0].campus==='San Joaquín'&&t[0].formato==='Presencial'&&t[0].vacantes_disponibles===12&&t[0].nrc===90001&&t[0].seccion===1);
  chk('horario con cátedra y ayudantía',JSON.stringify(t[0].horario.map(h=>[h.dias.join(''),h.modulo,h.tipo]))==='[["LW",2,"CLAS"],["J",6,"AYU"]]');
  chk('dos módulos seguidos',t[1].horario.map(h=>h.modulo).join()==='2,3');
  chk('«Sin Profesores» no es una persona',t[2].profesores.length===0);
  chk('horario parcial de la fuente queda incompleto, no inventado',plano(leer(CAB+fila(90020,'TST5003',1,'X','Y Z',1,[['L:','CLAS','']])).porSigla.TST5003[0].horario)[0].modulo===null);
  chk('copia cortada antes del horario: sección marcada incompleta',run('armadorBloquesSeccion('+JSON.stringify(leer(CAB+A.split('Ver detalle')[0]).porSigla.TST5001[0])+').incompleto')===true);
  chk('copia cortada antes de las vacantes: se cuenta como ilegible',leer(CAB+A.split('San Joaquín')[0]).ilegibles===1);
  chk('sin el selector, el período sale de los enlaces del HTML',leer(A,'<a href="https://buscacursos.uc.cl/?cxml_semestre=2026-2&amp;x">').periodo==='2026-2'&&leer(A).periodo===null);
  chk('espacios duros y saltos de Windows',leer((CAB+A).replace(/\n/g,'\r\n').replace(/San Joaquín/g,'San\u00a0Joaquín')).porSigla.TST5001[0].campus==='San Joaquín');
  chk('otra cosa: nada',Object.keys(leer('hola 12345 y chao').porSigla).length===0);
}

console.log('\nPegadas desordenadas');
{
  // La forma medida en Chrome de Mac el 26-12-2026: la fila de FG trae el
  // formato en su propia línea, y la última sala parece una sigla.
  const FG=fila(90031,'TTF5004',2,'Tema Inventado','Rey Mauro',29,[['L-W:2','CLAS','AE107']],'Formacion Teologica').replace('Teologica\tPres','Teologica\n\nPres');
  const todo=CAB+A+B+FG,base=JSON.stringify(leer(todo).porSigla).replace(/"vista[^,]*,/g,''),igual=t=>JSON.stringify(leer(t).porSigla).replace(/"vista[^,]*,/g,'')===base;
  chk('área de FG y sala parecida a una sigla',leer(todo).porSigla.TTF5004[0].horario[0].sala==='AE107'&&leer(todo).porSigla.TTF5004[0].nombre==='Tema Inventado');
  chk('una celda por línea',igual(todo.replace(/\t/g,'\n').replace(/\n+/g,'\n')));
  chk('con barras, como tabla de texto',igual(CAB+(A+B+FG).replace(/[\t\n]+/g,' | ').replace(/Beta Luis/g,'Beta Luis')));
  const corto=r=>Object.values(r.porSigla).flat().map(f=>[f.nrc,f.sigla,f.seccion,f.campus,f.vacantes_total,f.vacantes_disponibles,f.horario.map(h=>[h.dias.join(''),h.modulo,h.tipo,h.sala])]);
  const una=leer(todo.replace(/\s+/g,' '));
  chk('todo en una línea: mismas secciones, cupos y horarios',JSON.stringify(corto(una))===JSON.stringify(corto(leer(todo)))&&una.periodo==='2027-1');
  chk('en una línea separa nombre y profe si el ramo tiene varias secciones',una.porSigla.QQQ5002[0].nombre==='Otro Ramo'&&una.porSigla.QQQ5002[1].profesores[0]==='Eta Leo');
  chk('en una línea y con una sola sección no inventa profe',una.porSigla.TTF5004[0].profesores.length===0);
  const medio=leer((A+B).slice((A+B).indexOf('Alfa')));
  chk('parte a mitad de una fila: la avisa y lee el resto',medio.ilegibles===1&&medio.porSigla.TST5001.map(f=>f.seccion).join()==='2,3'&&medio.porSigla.QQQ5002.length===2);
  const repetida=leer(B+A+B.replace('\t9\t','\t1\t'));
  chk('repetida: queda lo último que se pegó',repetida.porSigla.QQQ5002.length===2&&repetida.porSigla.QQQ5002[0].vacantes_disponibles===1);
  const wsp=leer('[26-12-26, 14:03:10] Ana P: '+A+'[26-12-26, 14:05:10] Ana P: '+B);
  chk('mensajes de WhatsApp',wsp.porSigla.TST5001.length===3&&wsp.porSigla.QQQ5002.length===2);
  const orden=leer('Nombre\tSigla\tSec\tNRC\tHorario\tProfesor\nOtro Ramo\tQQQ5002\t1\t90011\tM:1\tCLAS\tC1\tDelta Iris\t9 cupos\nOtro Ramo\tQQQ5002\t2\t90012\tL-W:2\tCLAS\tAE107\tEta Leo\tsin cupos').porSigla.QQQ5002;
  chk('columnas en otro orden',orden.length===2&&orden[1].seccion===2&&orden[1].horario[0].sala==='AE107'&&orden[1].vacantes_disponibles===0&&orden[0].vacantes_disponibles===9&&orden[0].profesores[0]==='Delta Iris'&&orden[0].nombre==='Otro Ramo');
  const mano=leer('QQQ5002 Otro Ramo\nsec 1, NRC 90011, M:1 CLAS C1, 9 cupos\nsec 2, NRC 90012, L-W:2 CLAS').porSigla.QQQ5002;
  chk('escrito a mano; sin cupos escritos queda sin dato, no en cero',mano.map(f=>f.seccion).join()==='1,2'&&mano[0].horario[0].sala==='C1'&&mano[1].vacantes_disponibles===null);
  const listas=CAB.replace('2027 Primer Semestre','2027 Primer Semestre\n2026 TAV\n2026 Segundo Semestre')+A;
  chk('lista completa de semestres: no adivina, usa el marcado en el HTML',leer(listas).periodo===null&&leer(listas,'<option value="2026-3">x</option><option value="2027-1" selected="selected">').periodo==='2027-1');
  ctx.__t=CAB.replace('2027 Primer','2026 Segundo')+A+CAB+B;
  chk('dos semestres juntos: solo el que se está armando',run("(r=>r.periodo+[...r.porSigla.keys()])(leerBuscacursosPegado(__t,'',Date.now(),'2027-1'))")==='2027-1QQQ5002');
  const antes=Date.now();
  for(const x of ['L-','12345\n','TST5001 ','NRC ',' ','1 '])leer(x.repeat(600000/x.length));
  chk('un texto enorme y ajeno no congela el equipo',Date.now()-antes<3000);
}

console.log('\nUsarlo en el armador');
(async()=>{
  run("S={...S,tenant:'uc',ramos:[],historial:[],horariosGuardados:[]};_proximo=proximoEstadoInicial(proximoDueno());_proximoHayOferta={periodo:proximoPeriodo(),falta:true,hasta:Date.now()+1e6}");
  run("_proximo.ramos=[{sigla:'TST5001',nombre:'Ramo'},{sigla:'QQQ5002',nombre:'Otro'}]");
  chk('otro semestre se rechaza y no toca nada',/es de 2026-2/.test(pegar((CAB+A).replace('2027 Primer','2026 Segundo')).error)&&run('_proximo.pegadas.size')===0);
  chk('texto ajeno: error claro',/no hay secciones/.test(pegar('hola').error));
  chk('búsqueda sin resultados: lo dice',/no encontró secciones/.test(pegar('La búsqueda no produjo resultados.').error));
  chk('antes de pegar no hay oferta',run('proximoSinOferta()')===true);
  chk('pega un ramo',/3 secciones de TST5001/.test(pegar(CAB+A).ok)&&run('proximoSinOferta()')===false);
  const falta=run('proximoMensajeHorarios(proximoResultadoActual(),"listo")');
  chk('dice qué ramo falta pegar',/Falta pegar las secciones de QQQ5002/.test(falta));
  pegar(CAB+B);
  // El servidor responde sin secciones (lectura en pausa): lo pegado sigue.
  ctx.supabaseClient={from(){},rpc:()=>Promise.resolve({data:[],error:null})};
  run('_proximo.seccionesHora.clear()');
  await run("proximoCargarSecciones(_proximo,proximoPeriodo(),['TST5001','QQQ5002'])");
  chk('una respuesta vacía del servidor no borra lo pegado',run("_proximo.secciones.get(proximoPeriodo()+'|TST5001').length")===3);
  const nueva=[{sigla:'TST5001',nrc:1,vista_por_ultima_vez:'2099-01-01T00:00:00Z'}],vieja=[{...nueva[0],vista_por_ultima_vez:'2020-01-01T00:00:00Z'}];
  const vig=f=>run(`proximoFilasVigentes(_proximo,proximoPeriodo(),'TST5001',${JSON.stringify(f)}).length`);
  chk('entre servidor y pegado manda lo más nuevo',vig(nueva)===1&&vig(vieja)===3);
  const combos=()=>plano(run('proximoResultadoActual().resultado.combinaciones.map(c=>c.ramos.map(r=>r.sigla+":"+r.secciones[0].seccion).sort().join())'));
  chk('arma horarios sin topes y pone al final los sin cupos',combos().length===3&&!combos()[0].includes('TST5001:3')&&combos()[2].includes('TST5001:3'));
  chk('dice de cuándo son los cupos',/de cuando los pegaste/.test(run("proximoCuposFrescura(proximoResultadoActual().filas)")));
  chk('sobrevive a recargar, solo para la misma cuenta',run('proximoEstadoInicial(proximoDueno()).pegadas.size')===2&&run("proximoEstadoInicial('otra').pegadas.size")===0);

  console.log('\nLa base común');
  const pedidos=[],deOtro=(nrc,seccion,cuando,libres=3)=>({periodo:run('proximoPeriodo()'),nrc,sigla:'TST5001',seccion,nombre:'Ramo',profesores:[],campus:null,vacantes_total:9,vacantes_disponibles:libres,horario:[{dias:['V'],modulo:3,tipo:'CLAS',sala:''}],vista_por_ultima_vez:cuando,personas:1});
  let otros=[];
  run("currentUser={id:'00000000-0000-4000-8000-000000000001'}");
  ctx.supabaseClient={from(){},rpc:(n,a)=>{pedidos.push([n,plano(a)]);return Promise.resolve({data:n==='uc_secciones_de_estudiantes'&&a.p_sigla==='TST5001'?otros:[],error:null});}};
  const compartir=async t=>{pedidos.length=0;ctx.__t=t;await run('proximoCompartirPegadas(leerBuscacursosPegado(__t))');return pedidos.map(x=>x[1]);};
  const envio=(await compartir(CAB+A+fila(90030,'TST5001',9,'X','Y Z',1,[['L:','CLAS','']])))[0];
  chk('manda solo secciones con horario completo y ningún texto pegado',envio.p_periodo==='2027-1'&&envio.p_filas.length===3&&Object.keys(envio.p_filas[0]).sort().join()==='campus,horario,nrc,profesores,seccion,sigla,vacantes_disponibles,vacantes_total');
  chk('sin semestre claro, o de otro semestre, no manda nada',(await compartir(A)).length===0&&(await compartir((CAB+A).replace('2027 Primer','2026 Segundo'))).length===0);
  otros=[deOtro(90001,1,'2020-01-01T00:00:00Z'),deOtro(90009,9,'2020-01-01T00:00:00Z')];
  run('_proximo.seccionesHora.clear()');
  await run("proximoCargarSecciones(_proximo,proximoPeriodo(),['TST5001'])");
  chk('lo de otros completa lo propio sin pisar lo más nuevo',run("_proximo.secciones.get(proximoPeriodo()+'|TST5001').map(f=>f.nrc+(f.compartida?'c':'')).join()")==='90001,90002,90003,90009c');
  run("__antes=_proximo;_proximo=proximoEstadoInicial('otra');_proximo.ramos=[{sigla:'TST5001',nombre:'Ramo'}]");
  chk('sin pegar nada, primero no hay oferta',run('proximoSinOferta()')===true);
  await run("proximoCargarSecciones(_proximo,proximoPeriodo(),['TST5001'])");
  chk('con lo que pegó otra persona ya hay horarios, y lo dice',run('proximoSinOferta()')===false&&run('proximoResultadoActual().resultado.combinaciones.length')>0&&/pegaron otros estudiantes.*Confírmalas/.test(run('proximoCuposFrescura(proximoResultadoActual().filas,Date.parse("2020-01-01T01:00:00Z"))')));
  chk('lo de otros no se guarda como propio',run("proximoLocalGuardar(),localStorage.getItem('gradehub_uc_secciones')")===null);
  run('_proximo=__antes;proximoLocalGuardar()');
  ctx.supabaseClient={from(){},rpc:n=>Promise.resolve(n==='catalogo_uc_secciones_publicas'?{data:[],error:null}:{data:null,error:{code:'PGRST202'}})};
  await run("proximoTraerCompartidas(supabaseClient,proximoPeriodo(),'TST5001')");
  chk('si la base aún no existe, no insiste ni molesta',run('_compartidasNoHay')===true&&(await run("proximoTraerCompartidas(supabaseClient,proximoPeriodo(),'TST5001')")).length===0);
  run("currentUser=null;_proximo.secciones.set(proximoPeriodo()+'|TST5001',_proximo.pegadas.get(proximoPeriodo()+'|TST5001'))");

  console.log('\nUna búsqueda con muchos ramos');
  const muchos=CAB+A+[1,2,3,4,5].map(i=>fila(91000+i,'ZZZ100'+i,1,'N','P Q',1,[['V:1','CLAS','']])).join('');
  pegar(muchos);
  chk('no agrega decenas de ramos',run('_proximo.ramos.length')===2);

  console.log('\nSe llenó');
  pegar(CAB+A+B);
  run("_proximo.opcion=0;proximoGuardarHorario(0);__plan=S.horariosGuardados[0];_proximo.guardado=__plan.id;proximoMarcarInscrito(__plan.id,'QQQ5002',true);_proximo.guardado=__plan.id");
  const plan=plano(run('S.horariosGuardados[0].ramos.map(r=>[r.sigla,r.nrc])')),nrc=plan.find(x=>x[0]==='TST5001')[1],inscrito=plan.find(x=>x[0]==='QQQ5002')[1];
  run(`proximoSeLleno('TST5001',${nrc})`);
  const c=plano(run('proximoResultadoActual().resultado.combinaciones.map(c=>c.ramos.map(r=>[r.sigla,r.secciones.map(s=>s.nrc)]))'));
  chk('rearma sin la sección llena y sin mover lo inscrito',c.length>0&&c.every(x=>x.every(([s,n])=>s==='QQQ5002'?n[0]===inscrito:!n.includes(nrc))));
  chk('avisa qué quedó igual',/Tus otros ramos quedan en el mismo horario/.test(run('proximoLlenasHTML(true)')));
  chk('el plan guardado no cambia',JSON.stringify(plano(run('S.horariosGuardados[0].ramos.map(r=>[r.sigla,r.nrc])')))===JSON.stringify(plan));
  chk('y ahí sale marcada',/la marcaste llena/.test(run('proximoSeccionesHTML(proximoComboDeGuardado(S.horariosGuardados[0]),null,S.horariosGuardados[0])')));
  run('proximoGuardarHorario(0)');
  chk('el plan nuevo conserva lo inscrito',plano(run('S.horariosGuardados[1].inscritos')).join()==='QQQ5002');
  run('proximoSeLleno("TST5001",90001);proximoSeLleno("TST5001",90002);proximoSeLleno("TST5001",90003)');
  run('for(const n of [90001,90002,90003])_proximo.llenas.set(n,{sigla:"TST5001",seccion:n-90000})');
  chk('todas llenas: lo dice',/Marcaste llenas todas las secciones de TST5001/.test(run('proximoMensajeHorarios(proximoResultadoActual(),"listo")')));
  pegar(CAB+A);
  chk('al pegar de nuevo, las que traen cupos se desmarcan',plano(run('[..._proximo.llenas.keys()]')).join()==='90003');

  // Dos ramos que solo calzan moviendo el otro.
  run("proximoLocalOlvidar();_proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'TST5001',nombre:''},{sigla:'QQQ5002',nombre:''}]");
  pegar(CAB+fila(1001,'TST5001',1,'N','P',5,[['L:1','CLAS','']])+fila(1002,'TST5001',2,'N','P',5,[['L:2','CLAS','']])+fila(2001,'QQQ5002',1,'M','P',5,[['L:2','CLAS','']])+fila(2002,'QQQ5002',2,'M','P',5,[['L:3','CLAS',''],['V:3','CLAS','']]));
  run("_proximo.opcion=proximoResultadoActual().resultado.combinaciones.findIndex(c=>c.ramos.some(r=>r.secciones[0].nrc===1001)&&c.ramos.some(r=>r.secciones[0].nrc===2001));proximoSeLleno('TST5001',1001)");
  chk('si nada calza, mueve los otros y lo avisa',run('_proximo.rearme.movidos')===true&&run('proximoResultadoActual().resultado.combinaciones.length')===1&&/también mueven otros/.test(run('proximoLlenasHTML(true)')));
  run('proximoSeLleno("TST5001",1001)');
  // La única que calza sin mover nada está sin cupos: mejor mover el otro.
  run("_proximo.secciones.get(proximoPeriodo()+'|TST5001').push({nrc:1003,sigla:'TST5001',seccion:3,horario:[{dias:['J'],modulo:1,tipo:'CLAS'}],vacantes_disponibles:0,profesores:[]});_proximo.opcion=proximoResultadoActual().resultado.combinaciones.findIndex(c=>c.ramos.some(r=>r.secciones[0].nrc===1001)&&c.ramos.some(r=>r.secciones[0].nrc===2001));proximoSeLleno('TST5001',1001)");
  chk('prefiere mover un ramo antes que proponer una sin cupos',run('_proximo.rearme.movidos')===true&&run('armadorSinCupos(proximoResultadoActual().resultado.combinaciones[0])')===0);
  run("_proximo.secciones.get(proximoPeriodo()+'|TST5001').pop();proximoSeLleno('TST5001',1001)");
  chk('deshacer vuelve a mostrar todas',run('_proximo.llenas.size')===0&&run('proximoResultadoActual().resultado.combinaciones.length')===3);

  console.log('\nEn plena toma');
  run("proximoLocalOlvidar();S.horariosGuardados=[];_proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'TST5001',nombre:''},{sigla:'QQQ5002',nombre:''}]");
  pegar(CAB+fila(1001,'TST5001',1,'N','P',5,[['L:1','CLAS','R1']])+fila(1002,'TST5001',2,'N','P',5,[['L:1','CLAS','R2']])+fila(1003,'TST5001',3,'N','P',5,[['J:1','CLAS','SIN SALA']])+fila(2001,'QQQ5002',1,'M','P',5,[['L:2','CLAS','R3']]));
  run("proximoGuardarHorario(proximoResultadoActual().resultado.combinaciones.findIndex(c=>c.ramos.some(r=>r.secciones[0].nrc===1001)));__id=S.horariosGuardados[0].id;proximoMarcarInscrito(__id,'QQQ5002',true)");
  const nrcs=()=>plano(run('S.horariosGuardados.map(g=>[g.nombre,(g.inscritos||[]).join(),g.ramos.map(r=>r.nrc).sort().join()].join("|"))')).join(' ');
  await run("proximoSeLleno('TST5001',1001,__id)");
  chk('otra sección con el mismo horario entra al plan, con lo inscrito',nrcs()==='Plan A|QQQ5002|1002,2001');
  // Sin plan abierto, pero mirando la opción que es ese plan.
  run("_proximo.guardado=null;_proximo.opcion=proximoResultadoActual().resultado.combinaciones.findIndex(c=>c.ramos.some(r=>r.secciones[0].nrc===1002))");
  await run("proximoSeLleno('TST5001',1002)");
  chk('una opción ya guardada se rearma como ese plan, sin mover lo inscrito',run('_proximo.rearme&&_proximo.rearme.plan===__id&&_proximo.rearme.inscritos.join()')==='QQQ5002');
  chk('ofrece actualizar ese plan',/Actualizar Plan A/.test(run('proximoRearmeGuardarHTML(0)')));
  run('proximoGuardarHorario(0,_proximo.rearme.plan)');
  chk('actualizar cambia el mismo plan y no crea otro',nrcs()==='Plan A|QQQ5002|1003,2001'&&run('S.horariosGuardados[0].id===__id'));
  chk('las salas salen de lo pegado; «SIN SALA» no es una sala',plano(run("['TST5001','QQQ5002'].map(s=>celdasDeSeccionUC(_proximo.pegadas.get(proximoPeriodo()+'|'+s).find(f=>f.nrc===(s==='TST5001'?1003:2001)))[0].sala)")).join('|')==='|R3');
  // Pintar repinta la pestaña, que pide refrescar: no puede volver a empezar.
  ctx.__veces=0;
  run("__pintar=proximoPintarHorarios;proximoPintarHorarios=()=>{if(++__veces<50)proximoRefrescarSiViejo();};_proximo.paso='todo';_proximo.seccionesHora=new Map();_proximo.recarga=0;proximoRecargarHorarios();proximoPintarHorarios=__pintar;_proximo.paso='ramos'");
  chk('con lo pegado en computador no se repinta sin parar',ctx.__veces===1);

  console.log('\nDeshacer');
  // Sin red en la prueba: lo diferido no se pide (esperaría 30 s).
  const avisos=[];ctx.showToast=(m,e,a)=>avisos.push([m,a]);ctx.cargarBundleDiferido=async()=>false;
  const limpio="proximoLocalOlvidar();S.horariosGuardados=[];_proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'TST5001',nombre:'Uno'},{sigla:'QQQ5002',nombre:'Dos'}]";
  run(limpio);
  pegar(CAB+[1,2,3].map(i=>fila(1000+i,'TST5001',i,'N','P',5,[['L:1','CLAS','']])).join('')+fila(1004,'TST5001',4,'N','P',5,[['J:1','CLAS','']])+fila(2001,'QQQ5002',1,'M','P',5,[['L:2','CLAS','']]));
  const usa=()=>run("S.horariosGuardados[0].ramos.find(r=>r.sigla==='TST5001').nrc");
  run("proximoGuardarHorario(proximoResultadoActual().resultado.combinaciones.findIndex(c=>c.ramos.some(r=>r.secciones[0].nrc===1001)));__id=S.horariosGuardados[0].id");
  await run("proximoSeLleno('TST5001',1001,__id)");await run("proximoSeLleno('TST5001',1002,__id)");
  chk('dos marcas seguidas: el plan pasa a la tercera',usa()===1003);
  // Lo guardado en el equipo alcanza para deshacer después de cerrar la app.
  run("_proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'TST5001',nombre:'Uno'},{sigla:'QQQ5002',nombre:'Dos'}]");
  chk('cada una se deshace al lado del ramo',(run("proximoLlenaBotonHTML('TST5001',{nrc:1003,seccion:3},__id)").match(/data-pb="deshacer"/g)||[]).length===2);
  run('proximoLlenaDeshacer([1002],__id)');
  chk('deshacer la última devuelve el plan a la segunda',usa()===1002&&run('_proximo.llenas.size')===1);
  run('proximoLlenaDeshacer([1001],__id)');
  chk('y la primera, a la que tenía',usa()===1001&&run('_proximo.llenas.size')===0);
  await run("proximoSeLleno('TST5001',1001,__id)");ctx.__usa=usa();await run("proximoSeLleno('TST5001',__usa,__id)");
  run('proximoLlenaDeshacer([1001,__usa],__id)');
  chk('todas de una vez también',usa()===1001);
  await run("proximoSeLleno('TST5001',1001,__id)");
  avisos.at(-1)[1].alTocar();
  chk('el aviso trae Deshacer',usa()===1001);
  await run("proximoSeLleno('TST5001',1001,__id)");run("proximoMarcarInscrito(__id,'TST5001',true);proximoLlenaDeshacer([1001],__id)");
  chk('lo que ya inscribió no se mueve al deshacer',usa()!==1001&&run('_proximo.llenas.size')===0);
  // Mirando una opción: vuelve a la misma, con lo fijado, aunque deshaga primero la más vieja.
  run(limpio);pegar(CAB+fila(1001,'TST5001',1,'N','P',5,[['L:1','CLAS','']])+fila(1002,'TST5001',2,'N','P',5,[['M:1','CLAS','']])+fila(1003,'TST5001',3,'N','P',5,[['W:1','CLAS','']])+fila(2001,'QQQ5002',1,'M','P',5,[['L:2','CLAS','']])+fila(2002,'QQQ5002',2,'M','P',5,[['V:3','CLAS','']]));
  run("_proximo.opcion=2");
  const mira=()=>run("proximoFirma(proximoResultadoActual().resultado.combinaciones[_proximo.opcion])+_proximo.opcion"),era=mira();
  const lleva=s=>run(`proximoResultadoActual().resultado.combinaciones[_proximo.opcion].ramos.find(r=>r.sigla==='${s}').secciones[0].nrc`);
  const a=lleva('TST5001'),b=lleva('QQQ5002');
  run(`proximoSeLleno('TST5001',${a})`);run(`proximoSeLleno('QQQ5002',${b})`);
  run(`proximoLlenaDeshacer([${a}])`);
  chk('deshacer la más vieja deja la otra llena',run('_proximo.llenas.size')===1&&run('_proximo.rearme.nrc')===b&&lleva('TST5001')===a);
  run(`proximoLlenaDeshacer([${b}])`);
  chk('y al deshacer las dos vuelve la misma opción',mira()===era);
  run(`proximoSeLleno('TST5001',${a});proximoRearmeMover()`);
  chk('soltar los otros ramos se puede devolver',/Dejar mis otros ramos donde estaban/.test(run('proximoLlenasHTML(true)'))&&run('proximoRearmeMover();_proximo.rearme.movidos')===false);
  run(limpio);pegar(CAB+A+B);
  run("proximoCambiarAjuste('fija','TST5001|nrc:90001')");await run("proximoSeLleno('TST5001',90001)");run('proximoLlenaDeshacer([90001])');
  chk('la sección fijada vuelve a estar fijada',run('_proximo.fijas.TST5001?.nrc')===90001);
  // Lo demás que se hacía de un toque y no tenía vuelta.
  const borrador=()=>run('JSON.stringify(proximoBorrador())');
  run("_proximo.bloqueos.add('L1');_proximo.seguros.add('TST5001')");
  let antes=borrador();
  run("proximoQuitar('TST5001')");avisos.at(-1)[1].alTocar();
  chk('sacar un ramo',avisos.at(-1)[0]==='Sacaste Uno'&&borrador()===antes);
  run("proximoQuitar('TST5001')");{const u=avisos.at(-1);run("_proximo.ramos.push({sigla:'ZZZ1009',nombre:'Tres'})");u[1].alTocar();}
  chk('sin perder el que agregó mientras tanto',run('_proximo.ramos.map(r=>r.sigla).join()')==='TST5001,QQQ5002,ZZZ1009');
  run('_proximo.ramos.pop()');antes=borrador();
  run("proximoCambiarAjuste('limpiar')");avisos.at(-1)[1].alTocar();
  chk('quitar los ajustes',borrador()===antes);
  run('proximoPlanNuevo()');avisos.at(-1)[1].alTocar();
  chk('dejar un horario sin guardar por uno nuevo',avisos.at(-1)[1].etiqueta==='Recuperar'&&borrador()===antes);
  run("_proximo.bloqueos.clear();proximoGuardarHorario(0)");{const n=avisos.length;run('proximoPlanNuevo()');chk('ya guardado no molesta',avisos.length===n);}
  ctx.showToast=()=>{};

  run('proximoLocalOlvidar()');
  chk('al cerrar sesión no queda nada en el equipo',!guardado.has('gradehub_uc_secciones')&&run('_proximo.pegadas.size')===0);
  chk('otra U no lo ofrece',run("S.tenant='udp';proximoPegarHTML()")==='');
  console.log(`\n${ok} OK, ${fail} FAIL`);
  if(fail)process.exit(1);
})();
