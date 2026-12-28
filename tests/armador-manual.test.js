// Armador a mano (Lucas 16-12): fuera de la UC no hay oferta pública que leer,
// así que se eligen ramos del catálogo y se ubican en la grilla con los
// bloques de la U. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},contains(){return true;},classList:{_c:new Set(),add(c){this._c.add(c);},remove(c){this._c.delete(c);},contains(c){return this._c.has(c);},toggle(c,v){v?this._c.add(c):this._c.delete(c);}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(k,v){this['_'+k]=v;},removeAttribute(){},getAttribute(k){return this['_'+k]??null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nuevoStub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},
  querySelector:()=>null,querySelectorAll:()=>[],head:{appendChild(){}},body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
run(`S.tenant='udd';S.carrera='Ingeniería Civil Industrial';S.careerSemestre=2;S.ramos=[];S.historial=[];S.horariosGuardados=[];
  esCuentaProfesor=()=>false;enAppNativa=()=>true;showToast=(m)=>{globalThis.__toast=m;};save=()=>{};openModal=()=>{};track=()=>{};`);

chk('en la UC no se arma a mano (manda BuscaCursos)',run(`armadorManualDisponible({tenant:'uc'})`)===false);
chk('en la UDD sí',run(`armadorManualDisponible({tenant:'udd'})`)===true&&run('proximoSemestreDisponible()')===true);
chk('cuenta de profesor: no',run(`(()=>{const a=esCuentaProfesor;esCuentaProfesor=()=>true;const r=proximoSemestreDisponible();esCuentaProfesor=a;return r;})()`)===false);
chk('la grilla de la UDD usa sus módulos de 70 min',run(`(()=>{const t=armadorManualTabla();return t.nombre==='Módulo UDD'&&t.bloques.length===9&&t.bloques[0].inicio==='08:30'&&t.bloques[0].fin==='09:40';})()`));
chk('una U sin tabla va por horas de 08:00 a 22:00',run(`(()=>{const t=armadorManualTabla({tenant:'unab',carrera:''});return t.generica&&t.bloques.length===14&&t.bloques[0].inicio==='08:00'&&t.bloques[13].fin==='22:00';})()`));
chk('los módulos de la UC no cambian',JSON.stringify(run(`armadorModulosValidos('uc')[1]`))===JSON.stringify(['08:20','09:30']));
chk('fuera de la UC, sin tabla, los módulos son horas y no los de la UC',run(`armadorModulosValidos('unab')[1][0]`)==='08:00');

chk('la clave es la sigla, o el nombre si no tiene',run(`armadorManualClave('ici1101','Cálculo I')`)==='ICI1101'&&run(`armadorManualClave('','  Cálculo   I ')`)==='Cálculo I');
chk('nombre corto para la celda conserva el número',run(`armadorManualCorto({nombre:'Introducción a la Economía II'})`)==='Introdu II');

// Agregar ramos y tocar la grilla.
run(`_manual=armadorManualEstado(proximoDueno());armadorManualAgregar('','Cálculo I');armadorManualAgregar('','Álgebra Lineal');`);
chk('agregar deja el último como ramo activo',run('_manual.activo')==='Álgebra Lineal'&&run('_manual.ramos.length')===2);
chk('agregar el mismo ramo dos veces no lo duplica',run(`(armadorManualAgregar('','Cálculo I'),_manual.ramos.length)`)===2&&run('_manual.activo')==='Cálculo I');
run(`armadorManualTocar('L',1);armadorManualTocar('L',3);armadorManualTocar('W',1);`);
chk('tocar ubica el ramo activo',run(`_manual.bloques.filter(b=>b.sigla==='Cálculo I').length`)===3);
run(`armadorManualTocar('W',1);`);
chk('tocar otra vez lo saca',run(`_manual.bloques.some(b=>b.dia==='W')`)===false);
run(`armadorManualElegir('Álgebra Lineal');_manual.tipo='AYU';armadorManualTocar('L',3);`);
const res=run('armadorManualResumen(_manual.bloques)');
chk('resumen: días, ventanas y topes',res.diasTotales===1&&res.ventanas===1&&res.topes.length===1&&res.topes[0].modulo===3);
chk('la ayudantía queda como no fija',run(`_manual.bloques.find(b=>b.sigla==='Álgebra Lineal').fijo`)===false);
chk('la grilla avisa el tope',/Topan Cálculo I y Álgebra Lineal el lunes a las 11:10/.test(el('am-grilla-zona').innerHTML));
chk('cada celda es un botón con nombre accesible',/<button type="button" class="am-celda[^"]*" data-am="celda" data-dia="L" data-modulo="1" aria-label="Lunes 08:30 a 09:40: Cálculo I"/.test(el('am-grilla-zona').innerHTML));
chk('sin ramo activo, tocar pide elegir uno',run(`(()=>{_manual.activo=null;armadorManualTocar('J',2);const r=__toast;_manual.activo='Cálculo I';return r;})()`)==='Primero elige o agrega un ramo');

// Guardar: el plan queda en horariosGuardados con manual:true.
run('armadorManualGuardar()');
const g=run('S.horariosGuardados[0]');
chk('guarda el plan como Plan A, a mano y sin NRC',g&&g.nombre==='Plan A'&&g.manual===true&&g.ramos.every(r=>r.nrc===null&&r.seccion===null));
chk('el plan guarda los bloques y el período siguiente',g.bloques.length===3&&g.periodo===run('proximoPeriodo()'));
chk('guardado sin cambios: no ofrece guardar otra vez',/Guardado como «Plan A»/.test(el('am-grilla-zona').innerHTML)&&!/am-guardar/.test(el('am-grilla-zona').innerHTML));
run(`armadorManualTocar('V',5);`);
chk('con cambios ofrece «Guardar cambios»',/Guardar cambios/.test(el('am-grilla-zona').innerHTML));
run('armadorManualGuardar()');
chk('guardar cambios actualiza el mismo plan',run('S.horariosGuardados.length')===1&&run('S.horariosGuardados[0].bloques.length')===4);

// Un ramo que sigue «Sin ubicar» no se pierde al guardar y reabrir el plan.
run(`armadorManualAgregar('','Taller de Diseño');armadorManualSeccion('4');armadorManualGuardar();armadorManualCargar(S.horariosGuardados[0]);`);
chk('un ramo sin ubicar sigue en el plan al reabrirlo',run(`_manual.ramos.map(r=>r.nombre).join('|')`)==='Cálculo I|Álgebra Lineal|Taller de Diseño');
chk('y conserva su sección',run(`_manual.ramos[2].seccion`)===4);
chk('guardar sin cambios no ofrece guardar otra vez',run(`_manual.firma===armadorManualFirma()`));

// Saneamiento al cargar y al sincronizar.
const limpio=run(`copiarHorariosGuardados([{id:'m1',nombre:'Plan B',periodo:'2027-1',manual:true,ramos:[{sigla:'Taller de Diseño',nombre:'Taller de Diseño'}],bloques:[{sigla:'Taller de Diseño',dia:'S',modulo:13,tipo:'CLAS',fijo:true}]}])`);
chk('un plan a mano sobrevive al saneamiento (clave con nombre, módulo 13)',limpio.length===1&&limpio[0].manual===true&&limpio[0].bloques[0].modulo===13);
chk('un plan UC sin NRC se sigue descartando',run(`copiarHorariosGuardados([{id:'u1',periodo:'2027-1',ramos:[{sigla:'MAT1610',nombre:'Cálculo I'}],bloques:[{sigla:'MAT1610',dia:'L',modulo:1}]}]).length`)===0);
chk('un plan UC con NRC no gana el campo manual',run(`'manual' in copiarHorariosGuardados([{id:'u2',periodo:'2027-1',ramos:[{sigla:'MAT1610',nombre:'Cálculo I',seccion:1,nrc:1234}],bloques:[{sigla:'MAT1610',dia:'L',modulo:1}]}])[0]`)===false);

// Al empezar el semestre, los bloques pasan a ser el horario del ramo.
const h=run(`armadorManualHorarioRamo([{sigla:'x',dia:'L',modulo:1,fijo:true},{sigla:'x',dia:'W',modulo:1,fijo:true},{sigla:'x',dia:'J',modulo:2,fijo:false}])`);
chk('horario con las horas de la UDD, días juntos y la ayudantía aparte',h.length===2&&h[0].inicio==='08:30'&&h[0].dias.join()==='L,W'&&h[1].tipo==='Ayudantía'&&h[1].inicio==='09:50');

// En el armador a mano se marca lo inscrito. En computador va en la columna
// derecha: tests/armador-computador.test.js.
run(`__zonas=[0,1].map(()=>({innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]}));__qsa=document.querySelectorAll;document.querySelectorAll=q=>q==='.am-inscripcion'?__zonas:[];__toma=tomaEsHoy;tomaEsHoy=()=>true;armadorManualPintarInscripcion(S.horariosGuardados[0]);`);
chk('el día de la toma salen las casillas junto a los ramos, una sola vez',(run('__zonas[0].innerHTML').match(/data-ah-ins=/g)||[]).length===3&&run('__zonas[1].innerHTML')==='');
run(`armadorManualPintarInscripcion(null)`);
chk('con cambios sin guardar no se marcan',run('__zonas[0].innerHTML')==='');
run(`document.querySelectorAll=__qsa;tomaEsHoy=__toma;`);

// La pestaña del teléfono muestra el plan sin NRC.
run(`armaHorarioSel=null;proximoEsAncho=()=>false;pintarArmaHorario();`);
const pest=el('arma-horario').innerHTML;
chk('la pestaña muestra el plan a mano sin NRC',/Plan A/.test(pest)&&/Cambiar ramos u horario/.test(pest)&&!/NRC/.test(pest));
chk('la grilla de la pestaña usa el nombre corto',/px-b-sigla">Cálculo I</.test(pest));

// Al cargar el plan como ramos, la sección que escribió va con cada ramo.
(async()=>{
  run(`periodoParaRamosNuevos=()=>S.horariosGuardados[0].periodo;renderHome=()=>{};globalThis.__puestos=null;agregarRamosPropuestos=l=>{globalThis.__puestos=l;return l.length;};`);
  await run('cargarHorarioGuardado()');
  const puestos=run('__puestos')||[];
  chk('cargar el plan trae los tres ramos',puestos.length===3);
  chk('la sección escrita a mano llega al ramo',puestos[2]?.seccion===4&&puestos[0]?.seccion===null);
  console.log(`\n${ok} ok, ${fail} fail`);setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
})();
