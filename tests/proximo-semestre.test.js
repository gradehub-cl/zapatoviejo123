require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
// «Arma tu próximo semestre»: aviso de requisitos y horarios. Siglas INVENTADAS
// (TST/QQQ), personas sintéticas y un Supabase de mentira: sin red ni datos
// reales de la oferta.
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
const toasts=[];
for(const f of ['closeModal','openModal'])if(typeof ctx[f]!=='function')ctx[f]=()=>{};
ctx.showToast=m=>toasts.push(m);
ctx.track=()=>{};
const run=c=>vm.runInContext(c,ctx);
const plano=v=>JSON.parse(JSON.stringify(v));
const pausa=()=>new Promise(r=>setTimeout(r,0));
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

(async()=>{
console.log('\nPeríodo siguiente');
chk('2026-2 → 2027-1',run("periodoSiguiente('2026-2')")==='2027-1');
chk('2027-1 → 2027-2',run("periodoSiguiente('2027-1')")==='2027-2');
chk('fuera de forma: null',run("periodoSiguiente('2027-3')")===null&&run('periodoSiguiente(null)')===null);

console.log('\nSiglas poco comunes de la UC');
{
  const raras=['ESM02MA','EDU21DC','VRI00T1','VRI0T13','UC_0001'];
  chk('el armador las deja agregar',raras.every(s=>run(`PROXIMO_SIGLA_RE.test('${s}')`)));
  chk('una sigla a medio escribir o cualquier texto no entra',['ESM02M','UC_001','UC0','VRI0T','CALCULO','TALLER1','ESM02MAT','MAT16101'].every(s=>!run(`PROXIMO_SIGLA_RE.test('${s}')`)));
  chk('un horario guardado las conserva',raras.every(s=>run(`copiarHorariosGuardados([{id:'r',periodo:'2027-1',ramos:[{sigla:'${s}',nombre:'Inventado',seccion:1,nrc:1234}],bloques:[{sigla:'${s}',dia:'L',modulo:1}]}])[0]?.ramos[0].sigla`)===s));
  chk('la misma regla al elegir y al guardar',[...raras,'TST1001','QQQ101A','TALLER1','ESM02M','MAT16101',''].every(s=>run(`siglaRamoValida('${s}')===PROXIMO_SIGLA_RE.test('${s}')`)));
  chk('el nombre va sin la sigla entre paréntesis',run("proximoNombreLimpio('Inventado (ESM02MA)')")==='Inventado'&&run("proximoNombreLimpio('Inventado (TST1001)')")==='Inventado'&&run("proximoNombreLimpio('Inventado (TALLER)')")==='Inventado (TALLER)');
}

console.log('\nQué semestre arma según la fecha (bug de marzo, 20-12)');
{
  // Reloj falso dentro del contexto: semester() y periodoActual() leen new Date().
  run('var __DateReal=Date;');
  const conFecha=(iso,ramos)=>run(`Date=class extends __DateReal{constructor(...a){a.length?super(...a):super(${JSON.stringify(iso)});}static now(){return new __DateReal(${JSON.stringify(iso)}).getTime();}};S.ramos=${JSON.stringify(ramos)};proximoPeriodo();`);
  chk('diciembre, novato sin ramos: 2027-1',conFecha('2026-12-20T12:00:00',[])==='2027-1');
  chk('2 de marzo, novato sin ramos: el semestre que empieza (2027-1), no 2027-2',conFecha('2027-03-02T12:00:00',[])==='2027-1');
  chk('abril sin ramos (archivó o recién llega): 2027-1',conFecha('2027-04-10T12:00:00',[])==='2027-1');
  chk('marzo con ramos cursando: el siguiente (2027-2)',conFecha('2027-03-15T12:00:00',[{id:'x'}])==='2027-2');
  chk('junio sin ramos: 2027-2 (ya se piensa en el segundo)',conFecha('2027-06-15T12:00:00',[])==='2027-2');
  chk('agosto sin ramos: el 2.° que empieza (2027-2)',conFecha('2027-08-05T12:00:00',[])==='2027-2');
  chk('agosto con ramos: 2028-1',conFecha('2027-08-20T12:00:00',[{id:'x'}])==='2028-1');
  run('Date=__DateReal;S.ramos=[];');
}

console.log('\nQué se le dice por cada estado');
{
  const aviso=ev=>plano(ctx.proximoAvisoRequisito(ev));
  const base={faltan:[],cursando:[],otrasOpciones:false,restriccion:null,texto:'TST1001'};
  chk('cumple: verde',aviso({...base,estado:'cumple'}).tono==='ok');
  const si=aviso({...base,estado:'si_apruebas',cursando:['TST1001','TST1002']});
  chk('si apruebas: amarillo y nombra lo que cursa',si.tono==='borde'&&si.titulo==='Cumples si apruebas TST1001 y TST1002');
  const falta=aviso({...base,estado:'falta',faltan:[{sigla:'TST1001',co:false},{sigla:'QQQ0001',co:true}],otrasOpciones:true});
  chk('falta: rojo y dice qué falta',falta.tono==='falta'&&falta.titulo==='Te falta TST1001 y QQQ0001 (puede ser en paralelo)');
  chk('falta con otras opciones: lo dice',/otras combinaciones/.test(falta.detalle));
  const conRestriccionO=aviso({...base,estado:'falta',faltan:[{sigla:'TST1001',co:false}],restriccion:{texto:'(Programa=Carrera Inventada)',relacion:'o'}});
  chk('falta pero la restricción «o» puede reemplazar: no rojo',conRestriccionO.tono==='borde'&&/O bien cumplir/.test(conRestriccionO.restriccion));
  chk('restricción «y»: además',/^Además pide/.test(aviso({...base,estado:'cumple',restriccion:{texto:'(Créditos>=100)',relacion:'y'}}).restriccion));
  const sinHist=aviso({...base,estado:'sin_historial'});
  chk('sin historial: no dice «te falta», pide cargar semestres',sinHist.tono==='neutro'&&sinHist.accion==='ficha'&&!/falta/i.test(sinHist.titulo));
  chk('ilegible y sin datos no se tiñen',aviso({...base,estado:'ilegible'}).tono==='neutro'&&aviso({...base,estado:'sin_datos'}).tono==='neutro');
}

console.log('\nBuscar ramos');
{
  run("S={...S,tenant:'uc',userName:'Persona Sintética',carrera:null,careerSemestre:3,ramos:[],historial:[]}");
  const r=plano(ctx.proximoResultados('tst2001',ctx.S,[]));
  chk('una sigla escrita se ofrece aunque no esté en la app',r[0]&&r[0].sigla==='TST2001'&&r[0].nombre==='');
  chk('una sigla ya elegida no se repite',!plano(ctx.proximoResultados('TST2001',ctx.S,['TST2001'])).some(x=>x.sigla==='TST2001'));
  chk('texto vacío: nada',plano(ctx.proximoResultados('  ',ctx.S,[])).length===0);
  chk('el nombre pierde la sigla de desambiguación',run("proximoNombreLimpio('Álgebra (TST1289)')")==='Álgebra');
}

console.log('\nSugeridos de la malla');
{
  // Busca una carrera UC real con siglas en su 2° semestre; los ramos son del
  // catálogo público, no de una persona.
  const carrera=run(`Object.keys(mallaFor('uc')).find(c=>((mallaFor('uc')[c]||{})[2]||[]).filter(n=>siglaCatalogoUC(n)).length>=2)`);
  run(`S={...S,tenant:'uc',carrera:${JSON.stringify(carrera)},careerSemestre:1,ramos:[],historial:[]}`);
  const todos=plano(ctx.proximoSugeridos(ctx.S));
  chk('trae ramos del semestre siguiente con sigla',todos.length>=2&&todos.every(x=>/^[A-Z]{2,4}\d{3,4}[A-Z]?$/.test(x.sigla)));
  const primera=todos[0].sigla;
  ctx.__cursando=[{id:'c1',nombre:'Ramo actual',sigla:primera,categorias:[],origen:{tenant:'uc'}}];
  run('S={...S,ramos:__cursando}');
  chk('lo que ya cursa no se sugiere',!plano(ctx.proximoSugeridos(ctx.S)).some(x=>x.sigla===primera));
  chk('lo ya elegido no se sugiere',!plano(ctx.proximoSugeridos({...ctx.S,ramos:[]},[todos[1].sigla])).some(x=>x.sigla===todos[1].sigla));
  chk('sin carrera: nada',plano(ctx.proximoSugeridos({...ctx.S,carrera:null})).length===0);
}

console.log('\nMallas UC que viven en su propio archivo (30-12)');
{
  run(`MALLAS_UC_EXTRA={'UC-TST':{1:['Ramo Uno Inventado','Optativo'],2:['Ramo Dos Inventado','Ramo Con Sigla (TST1002)','Ramo Dos Inventado']}}`);
  run(`S={...S,tenant:'uc',carrera:'UC-TST',careerSemestre:1,ramos:[{id:'a',nombre:'Otro ramo',categorias:[]}],historial:[]}`);
  const r=plano(ctx.proximoSugeridos(ctx.S));
  chk('se ven los ramos del semestre que viene, una vez cada uno',r.map(x=>x.nombre).join()==='Ramo Dos Inventado,Ramo Con Sigla');
  chk('un nombre que puede ser de varias escuelas va sin sigla',r[0]&&r[0].sigla===''&&r[1].sigla==='TST1002');
  run(`S={...S,historial:[{label:'2026-1',ramos:[{nombre:'RAMO DOS inventado',notaFinal:5}]}]}`);
  chk('lo ya cursado no se sugiere aunque no tenga sigla',!plano(ctx.proximoSugeridos(ctx.S)).some(x=>x.nombre==='Ramo Dos Inventado'));
  run(`S={...S,historial:[]};agregarCursosUcRemotos([{sigla:'TST3001',nombre:'Curso Repetido Inventado',creditos:10},{sigla:'QQQ3001',nombre:'Curso Repetido Inventado',creditos:10},{sigla:'TST3002',nombre:'Curso Único Inventado',creditos:10}])`);
  const b=plano(ctx.proximoResultados('repetido inventado',ctx.S,[]));
  chk('dos siglas con el mismo nombre: una fila, sin adivinar',b.length===1&&b[0].sigla==='');
  chk('una sola sigla: se muestra',plano(ctx.proximoResultados('unico inventado',ctx.S,[]))[0].sigla==='TST3002');
  chk('escribir la sigla lleva a esa y no a la otra',plano(ctx.proximoResultados('QQQ3001',ctx.S,[]))[0].sigla==='QQQ3001');
  run(`agregarCursosUcRemotos(Array.from({length:12},(_,i)=>({sigla:'TSV30'+(10+i),nombre:'Muchos '+String.fromCharCode(65+i)+' Inventado',creditos:10})))`);
  chk('más de seis calces: salen todos, no solo los primeros',plano(ctx.proximoResultados('muchos',ctx.S,[])).length===12);
  const antesCliente=ctx.proximoCliente,antesDueno=ctx.proximoDueno;let pedidas=null,repintado=0;
  ctx.proximoDueno=()=>'u-inventado';
  const periodo=run('proximoPeriodo()'),responder=(n,siglas)=>{ctx.proximoCliente=()=>({rpc:async(f,a)=>{pedidas=a.p_siglas;return {data:{leidos:{[periodo]:n},siglas}};}});};
  const primeros=()=>plano(ctx.proximoResultados('muchos',ctx.S,[])).map(x=>x.sigla);
  responder(10,{});await ctx.proximoVerDictados(['TSV3010'],()=>repintado++);
  chk('con la oferta a medias no se mueve nada',primeros()[0]==='TSV3010'&&!repintado);
  responder(5000,{TSV3012:[periodo],TSV3013:['2020-1']});await ctx.proximoVerDictados(['TSV3010','TSV3011','TSV3012','TSV3013','UC_0001'],()=>repintado++);
  chk('lo que no se dicta queda al final, sin desaparecer',primeros()[0]==='TSV3010'&&primeros()[1]==='TSV3012'&&primeros().slice(-2).join()==='TSV3011,TSV3013'&&primeros().length===12&&repintado===1);
  chk('no se pregunta dos veces por lo mismo ni se juzga una sigla rara',!pedidas.includes('TSV3010')&&run(`_proximoDicta.get(proximoPeriodo()+'UC_0001')`)===null);
  ctx.proximoCliente=antesCliente;ctx.proximoDueno=antesDueno;
  chk('un ramo de la malla también sale al buscarlo',plano(ctx.proximoResultados('ramo dos',ctx.S,[])).some(x=>x.nombre==='Ramo Dos Inventado'));
  run(`MALLAS_UC_EXTRA=undefined;S={...S,ramos:[],historial:[],carrera:null}`);
}

console.log('\nOtras secciones de un ramo sin horario publicado (30-12)');
{
  const pon=h=>run(`_proximo.secciones.set(proximoPeriodo()+'|TST4001',[{sigla:'TST4001',seccion:2,nrc:40002,horario:${h}}])`);
  const html=()=>ctx.proximoRespaldoHTML('TST4001',[{seccion:2,nrc:40002}],[]);
  pon('[]');chk('no promete que sea el mismo horario',/también sin horario publicado/.test(html())&&!/mismo horario/.test(html()));
  pon(`[{dias:['L'],modulo:1,tipo:'CLAS'}]`);chk('con horario sí lo dice',/Si se llena, mismo horario/.test(html()));
  run(`_proximo.secciones.clear()`);
}

console.log('\nPantalla con Supabase de mentira');
{
  const periodo=run('proximoPeriodo()');
  const req={
    TST2001:{sigla:'TST2001',prerrequisitos:'TST1001 y TST1002',relacion:null,restricciones:null,equivalencias:null},
    TST2002:{sigla:'TST2002',prerrequisitos:'QQQ1000',relacion:null,restricciones:null,equivalencias:null},
    QQQ1000:{sigla:'QQQ1000',prerrequisitos:null,relacion:null,restricciones:null,equivalencias:'(QQQ0999)'},
  };
  let nrc=5000;
  const sec=(sigla,seccion,horario)=>({periodo,nrc:++nrc,sigla,seccion,nombre:'Ramo '+sigla,profesores:['Docente Ficticio'],horario,vigente:true});
  const b=(dias,modulo,tipo='CLAS')=>({dias,modulo,tipo,sala:'SIN SALA'});
  // MAT1610 está todos los semestres: con él, el armador sabe que hay oferta.
  let oferta={
    MAT1610:[sec('MAT1610',1,[b(['L'],1)])],
    TST2001:[sec('TST2001',1,[b(['L','W'],2)]),sec('TST2001',2,[b(['M','J'],2)])],
    TST2002:[sec('TST2002',1,[b(['L','W'],2)]),sec('TST2002',2,[b(['L','W'],3),b(['V'],1,'AYU')])],
  };
  const pedidos={req:[],rpc:[]};
  ctx.supabaseClient={
    from:tabla=>({select:()=>({in:(col,lista)=>{pedidos.req.push(lista.slice());return Promise.resolve({data:lista.map(s=>req[s]).filter(Boolean),error:null});}})}),
    rpc:(fn,args)=>{pedidos.rpc.push(args);return Promise.resolve({data:args.p_periodo===periodo?(oferta[args.p_sigla]||[]):[],error:null});},
  };
  const ramo=(sigla,nota)=>({id:'r'+sigla,nombre:'Ramo '+sigla,sigla,creditos:10,avgOverride:nota,categorias:[],origen:{manual:true}});
  ctx.__h=[{id:'h1',label:'2026-1',ramos:[ramo('TST1001',5.5),ramo('QQQ0999',4.2)]}];
  ctx.__r=[{...ramo('TST1002',null),origen:{tenant:'uc'}}];
  run("S={...S,tenant:'uc',userName:'Persona Sintética',carrera:null,careerSemestre:4,historial:__h,ramos:__r}");

  // Desde el 2026-12-14 también en la web (Lucas): se abre sin la app.
  run('abrirProximoSemestre()');
  chk('en la web se abre con el período siguiente',/Arma tu próximo semestre/.test(elementos['modal-content'].innerHTML)&&elementos['modal-content'].innerHTML.includes(periodo));
  chk('sin ramos no se puede pedir horarios',elementos['px-ver-horarios'].disabled===true);

  run("proximoAgregar('UC_0001','Inventado')");
  chk('una sigla poco común queda en los ramos al tocarla',run("_proximo.ramos.map(r=>r.sigla).join()")==='UC_0001');
  run("proximoQuitar('UC_0001')");
  run("proximoAgregar('TST2001','Ramo Uno')");
  chk('mientras carga lo dice',/Revisando prerrequisitos/.test(elementos['px-ramos'].innerHTML));
  await pausa();await pausa();await pausa();
  chk('si cursa lo que falta: «cumples si apruebas»',/Cumples si apruebas TST1002/.test(elementos['px-ramos'].innerHTML));
  run("proximoAgregar('TST2002','Ramo Dos')");
  await pausa();await pausa();await pausa();
  chk('una equivalencia aprobada cuenta como el requisito',/TST2002[\s\S]*Cumples los prerrequisitos/.test(elementos['px-ramos'].innerHTML));
  chk('pidió también las siglas citadas en los requisitos',pedidos.req.some(l=>l.includes('QQQ1000')));
  chk('no vuelve a pedir lo que ya tiene',pedidos.req.flat().filter(s=>s==='TST2001').length===1);
  chk('con ramos ya se puede pedir horarios',elementos['px-ver-horarios'].disabled===false);
  run("proximoAgregar('TST2001','Ramo Uno')");
  chk('no se agrega dos veces',run('_proximo.ramos.length')===2);

  run('proximoVerHorarios()');
  await pausa();await pausa();await pausa();
  const html=elementos['px-horarios'].innerHTML;
  chk('pidió la oferta del período siguiente, por sigla',pedidos.rpc.filter(a=>a.p_sigla!=='MAT1610').length===2&&pedidos.rpc.every(a=>a.p_periodo===periodo));
  chk('propone combinaciones sin topes',/Opción 1/.test(html)&&/<table class="px-grilla"/.test(html));
  chk('la mejor junta todo en lunes y miércoles: 2 días',/Opción 1<span class="px-resumen px-num">2 días · 0 ventanas/.test(html));
  chk('muestra NRC para inscribir',/NRC 50\d\d/.test(html));
  const res=plano(run('proximoResultadoActual().resultado'));
  chk('ninguna combinación con tope de cátedra',res.combinaciones.every(c=>!c.avisos.some(a=>a.tipo==='tope')));
  run("proximoAlternarDia('M',null)");
  const conLibre=plano(run('proximoResultadoActual().resultado'));
  chk('con martes libre, TST2001 va lunes y miércoles',conLibre.combinaciones.every(c=>c.ramos.find(r=>r.sigla==='TST2001').secciones[0].seccion===1));
  run("proximoAlternarDia('M',null)");

  // Ajustes del horario (Lucas 16-12): llegada, salida, campus y modalidad.
  {
    const filas=plano(run('proximoResultadoActual().filas'));
    const total=res.combinaciones.length;
    const panel=()=>elementos['px-ajustes'].innerHTML;
    chk('el tablero ofrece día libre, llegada y salida',/Día libre/.test(panel())&&/Llegar desde/.test(panel())&&/Irme hasta/.test(panel()));
    chk('con un solo campus y modalidad no ofrece elegirlos',!/Campus|Modalidad/.test(panel()));
    run("proximoCambiarAjuste('desde','99')");
    const tarde=plano(run('proximoResultadoActual().resultado'));
    chk('llegar más tarde que toda la oferta deja ramos sin opciones',tarde.sinOpciones.length>0&&!tarde.combinaciones.length);
    chk('y lo dice como ajuste, no como día libre',/Con esos ajustes/.test(elementos['px-horarios'].innerHTML));
    run("proximoCambiarAjuste('desde','')");
    chk('«Da igual» devuelve las mismas opciones',run('proximoResultadoActual().resultado.combinaciones.length')===total);
    run("proximoCambiarAjuste('campus','Campus Inventado')");
    const otro=plano(run('proximoResultadoActual().resultado'));
    chk('un campus sin secciones cuenta como ajuste, no como ramo sin oferta',otro.sinSecciones.length===0&&otro.sinOpciones.every(x=>x.motivo==='filtro')&&otro.sinOpciones.length===2);
    chk('la oferta cargada no se toca',run('proximoResultadoActual().filas.length')===filas.length);
    chk('aparece «Quitar ajustes»',/Quitar ajustes/.test(panel()));
    run("proximoCambiarAjuste('limpiar')");
    chk('quitar ajustes deja todo como antes',run('proximoResultadoActual().resultado.combinaciones.length')===total&&!run('proximoHayAjustes()'));
    run("proximoCambiarAjuste('hasta','3');proximoCambiarAjuste('desde','5')");
    chk('llegar después de la salida elegida suelta la salida',run('_proximo.desde')===5&&run('_proximo.hasta')===null);
    run("proximoCambiarAjuste('limpiar')");
  }

  ctx.navigator.clipboard={writeText:async t=>{ctx.__copiado=t;}};
  await run('proximoCopiarNRC(0)');
  chk('copia un NRC por ramo',/^TST2001 NRC \d+\nTST2002 NRC \d+$/.test(ctx.__copiado)&&toasts.includes('NRC copiados'));

  // Una opción a la vez, con «Opción N de M» y flechas.
  const totalOpciones=run('proximoResultadoActual().resultado.combinaciones.length');
  chk('muestra solo una opción por pantalla',(html.match(/<section class="px-opcion"/g)||[]).length===1);
  if(totalOpciones>1){
    chk('dice cuántas opciones hay',new RegExp('Opción 1 de '+totalOpciones).test(html));
    run('proximoElegirOpcion(1)');
    chk('la flecha pasa a la opción 2',/Opción 2 de /.test(elementos['px-horarios'].innerHTML)&&run('_proximo.opcion')===1);
    run('proximoElegirOpcion(99)');
    chk('no se pasa de la última',run('_proximo.opcion')===1);
    run("proximoToqueInicio({changedTouches:[{clientX:300,clientY:100}]});proximoToqueFin({changedTouches:[{clientX:120,clientY:110}]})");
    chk('deslizar a la izquierda avanza',run('_proximo.opcion')===Math.min(2,totalOpciones-1));
    run("proximoToqueInicio({changedTouches:[{clientX:100,clientY:100}]});proximoToqueFin({changedTouches:[{clientX:130,clientY:300}]})");
    chk('un gesto vertical no cambia de opción',run('_proximo.opcion')===Math.min(2,totalOpciones-1));
    run("proximoAlternarDia('M',null);proximoAlternarDia('M',null)");
    chk('cambiar el día libre vuelve a la primera opción',run('_proximo.opcion')===0);
  }

  // Compartir abre la hoja con el link del horario (compartir-horario.test.js).
  run('globalThis.__plan=null;globalThis.__abrirCompartir=abrirCompartirHorario;abrirCompartirHorario=p=>{__plan=p;}');
  run('proximoCompartirHorario(0)');
  chk('compartir manda los ramos con sección y NRC de la opción que se mira',run('__plan.periodo===proximoPeriodo()&&__plan.ramos.length>0&&__plan.ramos.every(r=>r.nrc&&Number.isInteger(r.seccion))&&__plan.bloques.length>0'));
  run('abrirCompartirHorario=__abrirCompartir');

  // Oferta todavía sin publicar.
  oferta={};
  run("_proximo.secciones.clear();_proximo.ramos=[{sigla:'TST2001',nombre:''}]");
  run('proximoVerHorarios()');
  await pausa();await pausa();await pausa();
  chk('sin oferta: lo dice, no inventa horarios',/Todavía no tenemos la oferta/.test(elementos['px-horarios'].innerHTML)&&!/Opción/.test(elementos['px-horarios'].innerHTML));

  // Falla de red.
  ctx.supabaseClient.rpc=()=>Promise.resolve({data:null,error:{code:'500'}});
  run("_proximo.secciones.clear()");
  run('proximoVerHorarios()');
  await pausa();await pausa();await pausa();
  chk('error de red: antes de decirlo, prueba otra vez',!/Reintentar/.test(elementos['px-horarios'].innerHTML));
  await new Promise(r=>setTimeout(r,900));
  chk('error de red: ofrece reintentar',/Reintentar/.test(elementos['px-horarios'].innerHTML));

  // Un fallo de prerrequisitos conserva el error hasta que se pida reintentar.
  const fromOriginal=ctx.supabaseClient.from;
  let intentosReq=0,resolverReqAnterior;
  ctx.supabaseClient.from=()=>({select:()=>({in:()=>{
    intentosReq++;
    return intentosReq===1?Promise.resolve({error:{code:'500'}}):new Promise(r=>{resolverReqAnterior=r;});
  }})});
  run("abrirProximoSemestre(true);_proximo.requisitos.clear();_proximo.estadoReq='listo';");
  run("proximoAgregar('TST2002','Ramo Dos')");
  await pausa();
  chk('un fallo se muestra sin reintentos automáticos',intentosReq===1&&/Reintentar/.test(elementos['px-ramos'].innerHTML));
  if(resolverReqAnterior)resolverReqAnterior({data:[],error:null});
  await pausa();
  ctx.supabaseClient.from=fromOriginal;
  await run('proximoActualizarRequisitos()');
  chk('reintentar recupera el aviso de equivalencia',/TST2002[\s\S]*Cumples los prerrequisitos/.test(elementos['px-ramos'].innerHTML));

  // Con una respuesta pendiente, cambiar el día no adelanta el estado final.
  let resolverOferta;
  ctx.supabaseClient.rpc=()=>new Promise(r=>{resolverOferta=r;});
  run("_proximo.ramos=[{sigla:'TST3001',nombre:''}];");
  run('proximoVerHorarios()');
  run("proximoAlternarDia('L',null)");
  chk('sigue mostrando carga al marcar día libre',/Buscando secciones/.test(elementos['px-horarios'].innerHTML));
  // En la app, mientras tanto va el esqueleto de la semana y no el párrafo.
  const enAppAntes=run('enAppNativa');
  run('enAppNativa=()=>true');
  run('proximoPintarHorarios()');
  chk('en la app: esqueleto con role="status" y etiqueta, sin el párrafo de carga; el de «está demorando» aparte',/class="esqueleto px-esqueleto" role="status" aria-label="Buscando secciones en /.test(elementos['px-horarios'].innerHTML)&&!/<p[^>]*>Buscando/.test(elementos['px-horarios'].innerHTML)&&/px-demora/.test(elementos['px-horarios'].innerHTML));
  chk('en la app, vista ancha: la variante de la grilla grande',/class="esqueleto px-esqueleto px-esqueleto-grande" role="status" aria-label="Buscando secciones en /.test(run('proximoBuscandoHTML(true)')));
  ctx.__enAppAntes=enAppAntes;run('enAppNativa=__enAppAntes');
  run('proximoPintarHorarios()');
  chk('en la web: también el esqueleto con role="status" y etiqueta, sin el párrafo de carga; el de «está demorando» aparte',/class="esqueleto px-esqueleto" role="status" aria-label="Buscando secciones en BuscaCursos"/.test(elementos['px-horarios'].innerHTML)&&!/<p[^>]*>Buscando/.test(elementos['px-horarios'].innerHTML)&&/px-demora/.test(elementos['px-horarios'].innerHTML));
  resolverOferta({data:[],error:null});
  await pausa();
  chk('el mensaje de oferta vacía aparece solo después de la respuesta',/Todavía no tenemos la oferta/.test(elementos['px-horarios'].innerHTML));

  await pausa();
  let resolverRequisitos;
  ctx.supabaseClient.from=()=>({select:()=>({in:()=>new Promise(r=>{resolverRequisitos=r;})})});
  run("abrirProximoSemestre(true);proximoAgregar('TST4001','Ramo anterior')");
  // Otra cuenta en el mismo teléfono no ve lo elegido.
  ctx.currentUser={id:'otra-cuenta-sintetica'};
  run('abrirProximoSemestre()');
  chk('al cambiar de cuenta se olvida lo elegido',run('_proximo.ramos.length')===0);
  resolverRequisitos({data:[],error:null});
  await pausa();
  chk('una consulta anterior no modifica el plan de la otra cuenta',run('_proximo.requisitos.size===0&&_proximo.estadoReq==="listo"'));

  run("S={...S,tenant:'fen'}");
  ctx.currentUser={id:'tercera-cuenta'};
  elementos['modal-content'].innerHTML='';
  run('abrirProximoSemestre()');
  // Regla cambiada (Lucas 16-12): fuera de la UC se arma a mano (armador-manual.js).
  chk('otra universidad: abre el armador a mano, sin BuscaCursos',/am-hoja/.test(elementos['modal-content'].innerHTML)&&!/BuscaCursos/.test(elementos['modal-content'].innerHTML));
  // Regla cambiada (Lucas 17-12): la toma de ramos solo para quien terminó el
  // semestre (sin ramos en curso).
  run("var _ramosPrueba=S.ramos;S={...S,ramos:[]}");
  chk('y aparece en las herramientas',plano(run('herramientasInicioDisponibles()')).some(([c])=>c==='proximo'));
  run("S={...S,tenant:'uc'}");
  chk('en la UC aparece en las herramientas',plano(run('herramientasInicioDisponibles()')).some(([c])=>c==='proximo'));
  run("S={...S,ramos:[{id:'r-en-curso',nombre:'Ramo en curso',categorias:[{id:'ex',nombre:'Examen',peso:100,notas:[],fecha:'2026-12-29'}]}]}");
  // Regla afinada (Lucas 26-12): «en curso» es con algo por rendir. El 22-12 la
  // UC ya terminó: sin pruebas pendientes sale aunque no haya archivado.
  chk('con ramos en curso no aparece en las herramientas',!plano(run('herramientasInicioDisponibles()')).some(([c])=>c==='proximo'||c==='opiniones'));
  run("S={...S,ramos:_ramosPrueba}");
  delete ctx.window.Capacitor;
}

console.log('\nHorarios guardados (Lucas, 2026-12-15)');
{
  const periodo=run('proximoPeriodo()');
  const fila=(sigla,seccion,nrc,dias,modulo,tipo='CLAS')=>({sigla,nombre:'Ramo '+sigla,seccion,nrc,profesores:['Persona Sintética'],vacantes_disponibles:5,horario:[{tipo,dias,modulo}]});
  ctx.__oferta={TST5001:[fila('TST5001',1,7001,['L','W'],2),fila('TST5001',2,7002,['M','J'],2)],TST5002:[fila('TST5002',1,7003,['L','W'],3)]};
  ctx.supabaseClient={from:()=>({select:()=>({in:()=>Promise.resolve({data:[],error:null})})}),rpc:(fn,a)=>Promise.resolve(fn==='catalogo_uc_secciones_publicas'?{data:ctx.__oferta[a.p_sigla]||[],error:null}:{data:null,error:{code:'sin-red'}})};
  ctx.currentUser={id:'cuenta-horarios'};
  let guardados=0;ctx.save=()=>{guardados++;};
  run("S={...S,tenant:'uc',ramos:[],historial:[]};delete S.horariosGuardados");
  run("abrirProximoSemestre();proximoAgregar('TST5001','Ramo Cinco');proximoAgregar('TST5002','Ramo Seis');proximoVerHorarios()");
  await pausa();await pausa();await pausa();
  chk('la fila fija del pie ofrece guardar, una sola vez',/Guardar horario/.test(elementos['px-guardar-pie'].innerHTML)&&!/Guardar horario/.test(elementos['px-horarios'].innerHTML));
  run('proximoGuardarHorario(0)');
  chk('ya guardada, el pie termina',/Listo/.test(elementos['px-guardar-pie'].innerHTML)&&!/Guardar horario/.test(elementos['px-guardar-pie'].innerHTML));
  const g=plano(run('S.horariosGuardados'));
  chk('guarda una foto con sección, NRC y bloques',g.length===1&&g[0].nombre==='Plan A'&&g[0].periodo===periodo
    &&g[0].ramos.map(r=>r.sigla+':'+r.nrc).join()==='TST5001:7001,TST5002:7003'&&g[0].bloques.length===4&&guardados===1);
  chk('ya guardada: lo dice en vez de ofrecerlo otra vez',/Guardado como «Plan A»/.test(elementos['px-horarios'].innerHTML));
  run('proximoGuardarHorario(0)');
  chk('no se guarda dos veces la misma opción',run('S.horariosGuardados.length')===1&&toasts.includes('Ya está guardado como «Plan A»'));
  chk('lo que se guarda pasa el saneo tal cual',JSON.stringify(plano(run('copiarHorariosGuardados(S.horariosGuardados)')))===JSON.stringify(g));
  // A qué no va: marca opcional en los bloques del plan.
  {
    const c="(proximoResultadoActual().resultado.combinaciones[0])",marca=`({...${c},bloques:${c}.bloques.map(b=>b.sigla==='TST5002'?{...b,noVoy:true}:b)})`;
    const no=plano(run(`copiarHorariosGuardados([{...S.horariosGuardados[0],bloques:${marca}.bloques}])`))[0];
    chk('el saneo conserva «No vas», y solo donde está',no.bloques.filter(b=>b.noVoy).length===2&&no.bloques.every(b=>!b.noVoy||b.sigla==='TST5002')&&!g[0].bloques.some(b=>'noVoy' in b));
    chk('las mismas secciones yendo a otras clases son otro horario',run(`proximoGuardadoDe(${c},'${periodo}')`)!==null&&run(`proximoGuardadoDe(${marca},'${periodo}')`)===null);
    chk('abrir el plan recuerda a qué no va',JSON.stringify(plano(run(`proximoAceptaDe({bloques:${marca}.bloques})`)))==='{"TST5002":{"cat":"no"}}'&&run('JSON.stringify(proximoAceptaDe(S.horariosGuardados[0]))')==='{}');
  }
  // Plan B, fijar y horas bloqueadas (Lucas, 2026-12-20).
  chk('guarda el plan B: la otra sección de TST5001 no topa con TST5002',(g[0].ramos[0].planB||[]).length===1&&g[0].ramos[0].planB[0].nrc===7002&&/\d\d:\d\d/.test(g[0].ramos[0].planB[0].cuando)&&!g[0].ramos[1].planB);
  chk('un horario viejo sin plan B se sanea igual (campo opcional)',!('planB' in plano(run("copiarHorariosGuardados([{...S.horariosGuardados[0],ramos:S.horariosGuardados[0].ramos.map(({planB,...r})=>r)}])"))[0].ramos[0]));
  chk('la opción muestra el plan B',/Plan B, otro horario que no topa/.test(elementos['px-horarios'].innerHTML));
  const nrcDe=sigla=>run(`proximoResultadoActual().resultado.combinaciones.map(c=>c.ramos.find(r=>r.sigla==='${sigla}').secciones[0].nrc).join()`);
  run("proximoCambiarAjuste('fija','TST5001|nrc:7002')");
  chk('fijar sección: todas las opciones la usan',nrcDe('TST5001')==='7002');
  run("proximoPintarAjustes()");
  chk('el ajuste muestra el selector con la sección fijada',/Fijar profe o sección/.test(elementos['px-ajustes'].innerHTML)&&/value="TST5001\|nrc:7002" selected/.test(elementos['px-ajustes'].innerHTML));
  run("proximoFijarSeccion('TST5001',7002)");
  chk('el botón de la sección fijada la suelta',run('Object.keys(_proximo.fijas).length')===0&&nrcDe('TST5001')==='7001,7002');
  run("_proximo.bloqueos=new Set(['L2']);proximoPintarAjustes()");
  chk('hora bloqueada: saca la sección con cátedra ahí',nrcDe('TST5001')==='7002');
  chk('la grilla de bloquear horas se pinta con lo bloqueado',/Bloquear horas/.test(elementos['px-ajustes'].innerHTML)&&/data-bq="L2" aria-pressed="true"/.test(elementos['px-ajustes'].innerHTML)&&/Quitar las 1/.test(elementos['px-ajustes'].innerHTML));
  run("proximoCambiarAjuste('sinbloqueos')");
  chk('quitar las horas bloqueadas',run('_proximo.bloqueos.size')===0);
  // Abrirlo trae de vuelta sus ramos y su día libre.
  run("proximoQuitar('TST5002');_proximo.diasLibres=new Set(['V'])");
  run(`proximoAbrirGuardado('${g[0].id}')`);
  await pausa();await pausa();
  chk('abrir uno devuelve sus ramos y día libre',run("_proximo.ramos.map(r=>r.sigla).join()")==='TST5001,TST5002'&&run('_proximo.diasLibres.size')===0);
  chk('se ve la foto guardada con su nombre',/Plan A/.test(elementos['px-horarios'].innerHTML)&&/NRC 7003/.test(elementos['px-horarios'].innerHTML));
  ctx.navigator.clipboard={writeText:async t=>{ctx.__copiado=t;}};
  await run("proximoCopiarNRC('guardado')");
  chk('copiar NRC del guardado',ctx.__copiado==='TST5001 NRC 7001\nTST5002 NRC 7003');
  run(`proximoRenombrarListo('${g[0].id}','  Plan   A  ')`);
  chk('renombrar limpia espacios',run('S.horariosGuardados[0].nombre')==='Plan A');
  run(`proximoRenombrarListo('${g[0].id}','   ')`);
  chk('un nombre vacío no borra el anterior',run('S.horariosGuardados[0].nombre')==='Plan A');
  // Día de la toma: un NRC a la vez y marcar lo inscrito.
  await run("proximoCopiarUno('7003','TST5002',null)");
  chk('copia un solo NRC, sin texto extra',ctx.__copiado==='7003'&&toasts.includes('NRC 7003 copiado (TST5002)'));
  // Uno por ramo más uno por cada sección del plan B guardado (20-12).
  const planB=run('S.horariosGuardados[0].ramos.reduce((n,r)=>n+(r.planB||[]).length+(r.otras||[]).length,0)');
  chk('cada NRC tiene su botón para copiar',(elementos['px-horarios'].innerHTML.match(/data-accion="proximoCopiarUno"/g)||[]).length===2+planB);
  run(`proximoMarcarInscrito('${g[0].id}','TST5001',true)`);
  chk('marcar inscrito queda en el guardado y se respalda',JSON.stringify(plano(run('S.horariosGuardados[0].inscritos')))==='["TST5001"]'&&guardados>=2);
  run(`proximoMarcarInscrito('${g[0].id}','TST5001',false)`);
  chk('desmarcar lo quita',run('S.horariosGuardados[0].inscritos.length')===0);

  let confirmar=null;ctx.showConfirm=(t,d,fn)=>{confirmar=fn;};
  run(`proximoBorrarGuardado('${g[0].id}')`);
  chk('borrar pregunta antes',run('S.horariosGuardados.length')===1&&typeof confirmar==='function');
  confirmar();
  chk('al confirmar se borra y deja de verse',run('S.horariosGuardados.length')===0&&run('_proximo.guardado')===null);
  // Otra cuenta no ve los de esta: viven en S, que es de cada cuenta.
  // Plan A a D (Lucas, 2026-12-15): antes el tope era 12.
  chk('el tope es de 4 planes',run('PROXIMO_MAX_GUARDADOS')===4);
  chk('los nombres van de Plan A a Plan D',run("(()=>{const a=S.horariosGuardados;S.horariosGuardados=[{nombre:'Plan A'},{nombre:'Plan C'}];const n=proximoNombreLibre();S.horariosGuardados=a;return n;})()")==='Plan B');
  ctx.currentUser=null;
}

console.log('\nSaneo de horarios guardados');
{
  const bueno={id:'h_1',nombre:'Plan',periodo:'2027-1',creado:'2026-12-15T12:00:00.000Z',diasLibres:['V','X'],
    ramos:[{sigla:'TST1001',nombre:'Ramo',seccion:1,nrc:'123',profesores:['A','B','C','D']}],
    bloques:[{sigla:'TST1001',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'QQQ0001',dia:'L',modulo:3,tipo:'CLAS',fijo:true},{sigla:'TST1001',dia:'Z',modulo:2}],diasFijos:1,ventanas:0};
  ctx.__h=[bueno,{...bueno},{id:'<script>',periodo:'2027-1',ramos:bueno.ramos,bloques:bueno.bloques},'x',null,{...bueno,id:'h_2',periodo:'2027-3'}];
  const r=plano(run('copiarHorariosGuardados(__h)'));
  chk('descarta repetidos, ids raros, períodos inválidos y basura',r.length===1&&r[0].id==='h_1');
  chk('NRC en texto pasa a número; hasta 3 profes',r[0].ramos[0].nrc===123&&r[0].ramos[0].profesores.length===3);
  chk('solo bloques de sus ramos y con día válido',r[0].bloques.length===1);
  const conOtras=plano(run("copiarHorariosGuardados([{...__h[0],ramos:[{...__h[0].ramos[0],otras:[{seccion:3,nrc:'456'},{seccion:'x',nrc:1},null]}],inscritos:['TST1001','TST1001','QQQ0001']}])"))[0];
  chk('otras secciones saneadas',JSON.stringify(conOtras.ramos[0].otras)==='[{"seccion":3,"nrc":456}]');
  chk('inscritos: solo ramos del horario y sin repetir',JSON.stringify(conOtras.inscritos)==='["TST1001"]');
  chk('días libres válidos',JSON.stringify(r[0].diasLibres)==='["V"]');
  chk('no es lista: queda vacía',plano(run('copiarHorariosGuardados({})')).length===0);
  ctx.__muchos=Array.from({length:20},(_, i)=>({...bueno,id:'h'+i}));
  chk('al sanear conserva hasta 12 (quien guardó más antes de Plan A-D no pierde ninguno)',run('copiarHorariosGuardados(__muchos).length')===12);
  chk('una cuenta sin horarios no recibe el campo al normalizar',!('horariosGuardados' in run("normalize({ramos:[],historial:[]})")));
  chk('una con horarios los conserva saneados',run("normalize({ramos:[],historial:[],horariosGuardados:__h}).horariosGuardados.length")===1);
  // Dos dispositivos guardan cada uno el suyo: la fusión del sync conserva ambos.
  const sync={console};vm.createContext(sync);
  vm.runInContext(fs.readFileSync(path.join(raiz,'src/app-session/sync-fusion.js'),'utf8'),sync);
  sync.__a=[{horariosGuardados:[]},{horariosGuardados:[{...bueno,id:'h_l'}]},{horariosGuardados:[{...bueno,id:'h_n'}]}];
  chk('la fusión del sync junta los guardados de dos dispositivos',vm.runInContext("fusionarSync(...__a).horariosGuardados.map(x=>x.id).sort().join()",sync)==='h_l,h_n');
  sync.__a=[{horariosGuardados:[{...bueno,id:'h_x'}]},{horariosGuardados:[{...bueno,id:'h_x'}]},{horariosGuardados:[]}];
  chk('borrado en otro dispositivo: se va también acá',vm.runInContext("fusionarSync(...__a).horariosGuardados.length",sync)===0);
}

console.log('\nMensajes de horarios: singular y plural');
{
  run("_proximo.desde=null;_proximo.hasta=null;_proximo.campus=new Set();_proximo.formato=new Set()");
  ctx.__m=(sinSecciones,sinOpciones)=>({periodo:'2027-1',siglas:['TST7001','TST7002'],filas:[{}],resultado:{sinSecciones,sinOpciones:sinOpciones.map(sigla=>({sigla})),combinaciones:[]}});
  const msg=(a,b)=>run(`proximoMensajeHorarios(__m(${JSON.stringify(a)},${JSON.stringify(b)}))`);
  const uno=msg(['TST7001'],['TST7002']);
  chk('un ramo sin secciones: «Quítalo»',/No tenemos secciones de TST7001 en 2027-1\. Quítalo para/.test(uno));
  chk('un ramo sin opciones: «se queda»',/TST7002 se queda sin secciones/.test(uno));
  const dos=msg(['TST7001','TST7002'],['TST7003','TST7004']);
  chk('dos ramos sin secciones: «Quítalos»',/No tenemos secciones de TST7001 y TST7002 en 2027-1\. Quítalos para/.test(dos));
  chk('dos ramos sin opciones: «se quedan»',/TST7003 y TST7004 se quedan sin secciones/.test(dos));
}

console.log('\nSolo escribe sus horarios guardados');
{
  const fuente=fs.readFileSync(path.join(raiz,'src/app/proximo-semestre.js'),'utf8');
  chk('no escribe en localStorage ni sincroniza por su cuenta',!/localStorage|syncToCloud|saveState|persist\(/.test(fuente));
  chk('en S solo escribe horariosGuardados',!/\bS\.(?!horariosGuardados\b)[A-Za-z_]+\s*=(?!=)/.test(fuente));
  chk('no inserta ni actualiza en Supabase',!/\.from\([^)]*\)[\s\S]{0,40}\.(insert|update|upsert|delete)\(/.test(fuente)&&(fuente.match(/\.from\(/g)||[]).length===1);
}

console.log('\nHora de los cupos (Lucas, 2026-12-17)');
{
  const ahora=Date.parse('2027-01-04T12:20:00Z'),f=v=>run(`proximoCuposFrescura(${JSON.stringify(v)},${ahora})`);
  chk('usa la lectura más nueva',f([{vista_por_ultima_vez:'2027-01-04T10:31:00Z'},{vista_por_ultima_vez:'2027-01-04T12:08:00Z'}])==='Cupos de BuscaCursos actualizados hace 12 min.');
  chk('recién',f([{vista_por_ultima_vez:'2027-01-04T12:19:40Z'}])==='Cupos de BuscaCursos actualizados recién.');
  chk('horas',f([{vista_por_ultima_vez:'2027-01-04T09:00:00Z'}])==='Cupos de BuscaCursos actualizados hace 3 h.');
  chk('más de un día avisa que pueden haber cambiado',f([{vista_por_ultima_vez:'2026-12-13T09:34:00Z'}])==='Cupos de BuscaCursos del 13 de diciembre: pueden haber cambiado.');
  chk('sin fecha no dice nada',f([{nrc:1},{vista_por_ultima_vez:'no'}])===''&&f([])==='');
  const fuente=fs.readFileSync(path.join(raiz,'src/app/proximo-semestre.js'),'utf8');
  // Regla cambiada el 21-12: el plan guardado también dice hace cuánto se leyeron sus cupos.
  chk('se muestra en celular, computador y en el horario guardado',fuente.includes('proximoCuposHTML(g?proximoFilasDeGuardado(g):datos.filas)')&&fuente.includes('proximoCuposHTML(proximoFilasDeGuardado(g))'));
}

console.log('\nCupos de una lectura vieja (22-12: BuscaCursos bloqueó la lectura)');
{
  const viejos=(t,ahora)=>run(`proximoCuposViejos(Date.parse('${t}'),Date.parse('${ahora}'))`);
  chk('más de un día: viejos, en cualquier mes',viejos('2026-12-20T12:29:00Z','2026-12-22T18:00:00Z'));
  chk('diciembre, 5 horas: al día',!viejos('2026-12-20T12:00:00Z','2026-12-20T17:00:00Z'));
  chk('toma, 4 horas a mediodía: viejos',viejos('2027-01-04T12:00:00Z','2027-01-04T16:00:00Z'));
  chk('toma, 2 horas: al día',!viejos('2027-01-04T14:00:00Z','2027-01-04T16:00:00Z'));
  chk('toma, de noche: la lectura del último bloque sigue sirviendo',!viejos('2027-01-04T21:02:00Z','2027-01-05T10:00:00Z'));
  chk('sin hora no se dice que es vieja',!run('proximoCuposViejos(0)'));
  chk('con varios ramos manda el leído hace más tiempo',run(`proximoCuposHora([{sigla:'TSTA001',vista_por_ultima_vez:'2026-12-20T12:00:00Z'},{sigla:'TSTB001',vista_por_ultima_vez:'2027-01-04T12:00:00Z'}])`)===Date.parse('2026-12-20T12:00:00Z'));
  run(`globalThis.__tenantAntes=S.tenant;S.tenant='uc';_proximo=proximoEstadoInicial(proximoDueno());
    globalThis.__fila=(sigla,h)=>({sigla,nrc:1,seccion:1,vacantes_disponibles:3,vista_por_ultima_vez:new Date(Date.now()-h*3600e3).toISOString()});
    _proximo.secciones.set(proximoPeriodo()+'|TST7001',[__fila('TST7001',72)]);_proximo.secciones.set(proximoPeriodo()+'|TST7002',[__fila('TST7002',0)])`);
  chk('cupos viejos en pasado, los de hoy en presente',/· tenía 3 cupos$/.test(run(`proximoSeccionTexto({seccion:1,profesores:[],cupos:3},'TST7001')`))&&/· 3 cupos$/.test(run(`proximoSeccionTexto({seccion:1,profesores:[],cupos:3},'TST7002')`)));
  chk('sin cupos en una lectura vieja: no lo afirma de hoy',run(`proximoEstadoCorto({cupos:0},'TST7001')`)===' · estaba sin cupos'&&/no tenía cupos libres en este horario el \d+ de/.test(run(`proximoAvisoHorario({tipo:'sin_cupos',siglas:['TST7001']})`)));
  const aviso=run(`proximoCuposHTML([__fila('TST7001',72)])`);
  chk('el aviso dice de cuándo son y enlaza al ramo en BuscaCursos',/Cupos del \d+ de/.test(aviso)&&aviso.includes('https://buscacursos.uc.cl/?cxml_semestre=')&&aviso.includes('cxml_sigla=TST7001'));
  chk('al día: la línea corta de siempre',/actualizados recién/.test(run(`proximoCuposHTML([__fila('TST7002',0)])`)));
  const sin=h=>run(`_proximoLectura={hora:${h===null?0:`Date.now()-${h}*3600e3`},hasta:Date.now()+1e6};proximoSinOfertaHTML('2027-1',['TST7001'])`);
  chk('sin oferta y lectura vieja: no culpa a la UC, dice cuándo leímos',/La última vez que pudimos leer BuscaCursos fue el \d+ de/.test(sin(72))&&!/todavía no publica/.test(sin(72)));
  chk('sin oferta y lectura al día: BuscaCursos no la publicaba',/BuscaCursos todavía no publicaba/.test(sin(1)));
  chk('siempre se puede armar a mano',[null,1,72].every(h=>sin(h).includes('proximoArmarAMano')));
  chk('fuera de la UC no hay enlace a BuscaCursos',run(`S.tenant='udp';proximoBuscaCursosURL('MAT1620','2027-1')`)==='');
  run('S.tenant=__tenantAntes;_proximoLectura={hora:0,hasta:0}');
}

console.log('\nPlan a mano en la UC (22-12)');
{
  run(`globalThis.__antes=[S.tenant,S.horariosGuardados];S.tenant='uc';S.horariosGuardados=[];
    _proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'MAT1620',nombre:'Cálculo II'},{sigla:'FIS1514',nombre:'Dinámica'}];proximoArmarAMano()`);
  chk('pasa con los ramos ya elegidos',run('proximoEsManual()')===true&&run('_manual.ramos.map(r=>r.sigla).join()')==='MAT1620,FIS1514');
  run(`armadorManualSeccion('2');armadorManualNRC('11002');armadorManualTocar('L',1);armadorManualGuardar()`);
  const g=plano(run('S.horariosGuardados'));
  chk('guarda sección y NRC, y pasa el saneo',g.length===1&&g[0].manual===true&&g[0].ramos.map(r=>r.sigla).join()==='MAT1620,FIS1514'&&g[0].ramos[0].seccion===2&&g[0].ramos[0].nrc===11002
    &&JSON.stringify(plano(run('copiarHorariosGuardados(S.horariosGuardados)')))===JSON.stringify(g));
  run(`_manual=armadorManualEstado(proximoDueno());armadorManualCargar(S.horariosGuardados[0])`);
  chk('al reabrirlo el NRC sigue ahí',run('_manual.ramos[0].nrc')===11002);
  run('proximoVolverAOferta()');
  chk('volver no pierde los ramos',run('proximoEsManual()')===false&&run('_proximo.ramos.length')===2);
  run('proximoAbrirGuardado(S.horariosGuardados[0].id)');
  chk('un plan a mano se abre en su armador',run('proximoEsManual()')===true);
  run(`S.horariosGuardados=[...S.horariosGuardados,{id:'bc1',nombre:'Plan B',periodo:proximoPeriodo(),ramos:[{sigla:'MAT1620',nombre:'C',seccion:1,nrc:1,otras:[]}],bloques:[{sigla:'MAT1620',dia:'L',modulo:1,tipo:'CLAS',fijo:true}],diasLibres:[],diasFijos:1,ventanas:0}];armadorManualAbrirGuardado('bc1')`);
  chk('y uno de BuscaCursos vuelve al armador con oferta',run('proximoEsManual()')===false&&run('_proximo.guardado')==='bc1');
  run('[S.tenant,S.horariosGuardados]=__antes;_proximo=proximoEstadoInicial(proximoDueno());_manual=armadorManualEstado()');
}

console.log('\nSin oferta, a mano es el camino principal (23-12)');
{
  run(`globalThis.__antes=[S.tenant,S.horariosGuardados];S.tenant='uc';S.horariosGuardados=[];_manual=armadorManualEstado();
    _proximo=proximoEstadoInicial(proximoDueno());_proximo.ramos=[{sigla:'MAT1620',nombre:'Cálculo II'},{sigla:'FIS1514',nombre:'Dinámica'}];
    _proximoLectura={hora:0,hasta:Date.now()+1e6};_proximoHayOferta={periodo:proximoPeriodo(),falta:true,hasta:Date.now()+1e6}`);
  const html=run(`proximoSinOfertaHTML(proximoPeriodo(),['MAT1620'])`);
  chk('el botón principal va antes del aviso de BuscaCursos',html.includes('ah-principal')&&html.indexOf('proximoArmarAMano')<html.indexOf('Todavía no tenemos la oferta'));
  chk('la entrada ya lo dice',/los ubicas tú en la grilla/.test(run('proximoIntroUC(proximoPeriodo())')));
  chk('con oferta sigue el texto de siempre',run(`_proximoHayOferta.falta=false;proximoIntroUC(proximoPeriodo())`).includes('horarios sin topes con la oferta de BuscaCursos'));
  chk('lo que se supo de otro período no cuenta',run(`_proximoHayOferta={periodo:'2020-1',falta:true,hasta:0};proximoSinOferta()`)===false);
  chk('otra U nunca queda «sin oferta» de BuscaCursos',run(`_proximoHayOferta={periodo:proximoPeriodo(),falta:true,hasta:Date.now()+1e6};S.tenant='udp';proximoSinOferta()`)===false);
  run(`S.tenant='uc';proximoVerHorarios()`);
  chk('en el teléfono el botón lleva directo a la grilla, con los ramos',run('proximoEsManual()')===true&&run('_manual.ramos.map(r=>r.sigla).join()')==='MAT1620,FIS1514');
  run(`armadorManualSeccion('2');armadorManualNRC('11002');armadorManualTocar('L',1);armadorManualAgregar('','Taller propio');armadorManualGuardar();proximoVolverAOferta();
    _proximo.ramos=_proximo.ramos.filter(r=>r.sigla!=='FIS1514');_proximo.ramos.push({sigla:'QIM100A',nombre:'Química'});proximoArmarAMano()`);
  chk('ir y volver no borra lo ubicado, la sección ni el NRC',run('_manual.bloques.length')===1&&run('_manual.ramos[0].seccion')===2&&run('_manual.ramos[0].nrc')===11002);
  chk('sigue el plan que se editaba, sin el ramo quitado y con el nuevo',run('_manual.guardado')===run('S.horariosGuardados[0].id')&&run('_manual.ramos.map(r=>r.nombre).join()')==='Cálculo II,Química,Taller propio');
  run(`_proximo.aMano=false;_proximo.guardado='x';proximoPlanNuevo();_proximo.ramos=[{sigla:'MAT1620',nombre:'Cálculo II'}];proximoArmarAMano()`);
  chk('un plan nuevo parte limpio y no pisa el guardado',run('_manual.bloques.length')===0&&run('_manual.guardado')===null&&run('S.horariosGuardados.length')===1);
  chk('sin conexión también se puede armar a mano',run(`proximoMensajeHorarios({periodo:proximoPeriodo(),siglas:['MAT1620'],filas:[],resultado:{}},'error')`).includes('proximoArmarAMano'));
  run('[S.tenant,S.horariosGuardados]=__antes;_proximo=proximoEstadoInicial(proximoDueno());_manual=armadorManualEstado();_proximoLectura={hora:0,hasta:0};_proximoHayOferta={periodo:"",falta:false,hasta:0}');
}

console.log('\nPlan guardado el día de la toma (revisión 21-12)');
{
  const periodo=run('proximoPeriodo()');
  ctx.__periodo=periodo;
  run(`_proximo=proximoEstadoInicial(proximoDueno());
    globalThis.__plan={id:'pt',nombre:'Plan A',periodo:__periodo,ramos:[
      {sigla:'TST6001',nombre:'Ramo',seccion:1,nrc:8001,otras:[{seccion:3,nrc:8003}],planB:[{seccion:2,nrc:8002,cuando:'Ma 08:20'}]},
      {sigla:'TST6002',nombre:'Ramo',seccion:1,nrc:8101,otras:[],planB:[]},
      {sigla:'TST6003',nombre:'Ramo',seccion:4,nrc:8204,otras:[],planB:[]}],bloques:[],diasFijos:1,ventanas:0}`);
  const sinOferta=plano(run('proximoComboDeGuardado(__plan)'));
  chk('sin oferta traída: como antes, sin cupos ni avisos',sinOferta.ramos.every(r=>r.secciones[0].cupos===null&&!r.secciones[0].noEsta)&&!sinOferta.avisos.length);
  const f=(sigla,nrc,cupos)=>({sigla,nrc,seccion:nrc%100,vacantes_disponibles:cupos,vista_por_ultima_vez:new Date().toISOString()});
  run(`_proximo.secciones.set(__periodo+'|TST6001',${JSON.stringify([f('TST6001',8001,0),f('TST6001',8003,0),f('TST6001',8002,7)])});
    _proximo.secciones.set(__periodo+'|TST6002',${JSON.stringify([f('TST6002',8101,12)])});
    _proximo.secciones.set(__periodo+'|TST6003',${JSON.stringify([f('TST6003',8299,3)])})`);
  const c=plano(run('proximoComboDeGuardado(__plan)'));
  chk('cupos de ahora en la sección, en «si se llena» y en el plan B',c.ramos[0].secciones[0].cupos===0&&c.ramos[0].secciones[1].cupos===0&&c.ramos[0].planB[0].cupos===7&&c.ramos[1].secciones[0].cupos===12);
  chk('sin cupos en ese horario: avisa y manda al plan B',c.avisos.some(a=>a.tipo==='sin_cupos'&&a.siglas[0]==='TST6001'&&a.planB)
    &&/TST6001 no tiene cupos libres en este horario según BuscaCursos: prueba con su plan B/.test(run(`proximoAvisoHorario(${JSON.stringify(c.avisos.find(a=>a.tipo==='sin_cupos'))})`)));
  chk('sección que BuscaCursos ya no tiene: lo dice',c.ramos[2].secciones[0].noEsta&&/Secc\. 4 · ya no está en BuscaCursos/.test(run(`proximoSeccionTexto(${JSON.stringify(c.ramos[2].secciones[0])})`))
    &&c.avisos.some(a=>a.tipo==='no_esta'&&a.siglas[0]==='TST6003'));
  chk('con cupos no hay aviso',!c.avisos.some(a=>a.siglas[0]==='TST6002'));
  chk('hace cuánto se leyeron: solo las secciones del plan',plano(run('proximoFilasDeGuardado(__plan)')).map(x=>x.nrc).sort().join()==='8001,8002,8003,8101');
  chk('un plan de otro período no se cruza con la oferta',plano(run(`proximoComboDeGuardado({...__plan,periodo:'2020-1'})`)).avisos.length===0);

  // Progreso al abrir el plan: mismo texto que al marcar una casilla.
  {
    const g2=i=>({id:'pp',nombre:'P',periodo:'2020-1',manual:true,ramos:[{sigla:'MAT1610',nombre:'C',seccion:1,nrc:1,otras:[],planB:[]},{sigla:'IIC1103',nombre:'I',seccion:1,nrc:2,otras:[],planB:[]}],bloques:[],diasFijos:1,ventanas:0,inscritos:i});
    const html=i=>{ctx.__g=g2(i);return run('proximoSeccionesHTML(proximoComboDeGuardado(__g),null,__g)');};
    chk('plan con todo inscrito dice «Listo: 2 de 2 inscritos» al abrirlo',html(['MAT1610','IIC1103']).includes('Listo: 2 de 2 inscritos'));
    const uno=html(['MAT1610']);
    chk('con uno inscrito dice «1 de 2 inscritos» sin «Listo»',uno.includes('1 de 2 inscritos')&&!uno.includes('Listo'));
    chk('inscritos que ya no están en el plan: invita a marcar',html(['XXX0000']).includes('Marca cada ramo a medida que lo inscribes'));
  }

  // Secciones viejas: se vuelven a pedir pasados 5 minutos, sin esqueleto.
  let pedidos=0;
  ctx.supabaseClient={from:()=>null,rpc:(fn,a)=>{pedidos++;return Promise.resolve({data:[f(a.p_sigla,9001,4)],error:null});}};
  run(`_proximo.seccionesHora.set(__periodo+'|TST6002',Date.now())`);
  chk('recién traídas están frescas',run(`proximoSeccionesFrescas(_proximo,__periodo,'TST6002')`)===true);
  await run(`proximoCargarSecciones(_proximo,__periodo,['TST6002'])`);
  chk('frescas: no se vuelven a pedir',pedidos===0);
  run(`_proximo.seccionesHora.set(__periodo+'|TST6002',Date.now()-6*60e3)`);
  await run(`proximoCargarSecciones(_proximo,__periodo,['TST6002'])`);
  chk('con más de 5 minutos: se vuelven a pedir',pedidos===1&&run(`_proximo.secciones.get(__periodo+'|TST6002')[0].nrc`)===9001);
  // Un corte de un instante no llega a la pantalla.
  let fallas=0;
  ctx.supabaseClient={from:()=>null,rpc:(fn,a)=>++fallas===1?Promise.reject(new Error('sin red')):Promise.resolve({data:[f(a.p_sigla,9002,4)],error:null})};
  chk('si falla una vez y después responde, trae la oferta',await run(`proximoCargarSecciones(_proximo,__periodo,['TST6009'])`)===true&&fallas===2);
  ctx.supabaseClient={from:()=>null,rpc:()=>Promise.resolve({data:null,error:{code:'sin-red'}})};
  run(`_proximo.seccionesHora.set(__periodo+'|TST6002',Date.now()-6*60e3)`);
  chk('si falla al refrescar, queda lo que había y no es error',await run(`proximoCargarSecciones(_proximo,__periodo,['TST6002'])`)===true&&run(`_proximo.secciones.get(__periodo+'|TST6002').length`)===1);
}

console.log('\nAmigos en el mismo ramo (Lucas, 2026-12-20)');
{
  ctx.currentUser={id:'cuenta-amigos'};
  const pedidos=[];
  ctx.supabaseClient={rpc:(fn,a)=>{pedidos.push(fn+':'+a.p_periodo);return Promise.resolve(fn==='amigos_proximo'?{data:[
    {username:'cata.c',nombre:'Cata Sintética',ramos:[{sigla:'TST5001',seccion:2},{sigla:'TST5001',seccion:3}]},
    {username:'nico.n',nombre:'',ramos:[{sigla:'tst5001',seccion:1}]},
    {username:'lola.l',nombre:'Lola',ramos:[{sigla:'TST5009',seccion:null}]}],error:null}:{data:null,error:{code:'x'}});}};
  run("_proximoAmigos={clave:null,estado:'nada',porSigla:new Map()};proximoAmigosCargar();proximoAmigosCargar()");
  await pausa();await pausa();
  chk('pide una sola vez por cuenta y período',pedidos.length===1&&pedidos[0]==='amigos_proximo:'+run('proximoPeriodo()'));
  chk('bajo el ramo: quiénes lo tienen en su plan (nombre de pila o @username)',/Cata y @nico\.n lo tienen en su plan/.test(run("proximoAmigosHTML('TST5001')")));
  chk('uno solo: «lo tiene»',/Lola lo tiene en su plan/.test(run("proximoAmigosHTML('TST5009')")));
  chk('en la sección: quién va en esa',run("proximoAmigosSeccionTexto('TST5001',2)")==='Cata va en esta sección'&&run("proximoAmigosSeccionTexto('TST5001',4)")==='');
  chk('sin amigos en el ramo no dice nada',run("proximoAmigosHTML('TST0000')")==='');
  run("_proximoAmigos={clave:null,estado:'nada',porSigla:new Map()}");
  ctx.supabaseClient={rpc:()=>Promise.resolve({data:null,error:{code:'PGRST202'}})};
  run('proximoAmigosCargar()');await pausa();
  chk('sin la función en el servidor: no muestra nada ni falla',run("_proximoAmigos.estado")==='error'&&run("proximoAmigosHTML('TST5001')")==='');
  run("_proximoAmigos={clave:null,estado:'nada',porSigla:new Map()}");
  ctx.currentUser=null;run('proximoAmigosCargar()');
  chk('sin sesión no pregunta',run("_proximoAmigos.estado")==='nada');
}

console.log(`\n${ok} OK, ${fail} FAIL`);
setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
})();
