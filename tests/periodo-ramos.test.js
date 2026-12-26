// De qué semestre son los ramos actuales (historial-periodos.js). Datos
// sintéticos: ninguna cuenta real.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const el=()=>({value:'',innerHTML:'',textContent:'',hidden:true,dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return el()},querySelectorAll(){return []},focus(){}});
const ids=new Map(),porId=id=>{if(!ids.has(id))ids.set(id,el());return ids.get(id);};
const guardado={};
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:el,addEventListener(){},documentElement:el(),body:el(),head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// Reloj fijo dentro del contexto: semester() y uid() leen new Date()/Date.now().
run(`const _DateReal=Date;var _ahoraQA=0;
  Date=class extends _DateReal{constructor(...a){super(...(a.length?a:[_ahoraQA]));}static now(){return _ahoraQA;}};`);
const hoy=iso=>run(`_ahoraQA=new _DateReal(${JSON.stringify(iso)}).getTime();`);
const idDe=iso=>run(`new _DateReal(${JSON.stringify(iso)}).getTime().toString(36)+'abcde'`);
let ok=0;const chk=(n,a,b)=>{assert.deepEqual(a,b,n);ok++;console.log('  OK   '+n);};

console.log('\n=== Los ramos guardan su semestre ===');
hoy('2026-12-14T15:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',onboardingDone:true,careerSemestre:3,ramos:[
  {id:'${idDe('2026-08-05T12:00:00-04:00')}',nombre:'Ramo sintético A',categorias:[]},
  {id:'${idDe('2026-09-20T12:00:00-03:00')}',nombre:'Ramo sintético B',categorias:[]}],historial:[]});`);
chk('una cuenta anterior, sin el dato, se deduce de cuándo creó sus ramos',run('periodoDeRamosActuales()'),'2026-2');
run('sellarPeriodoRamos(S)');
chk('al guardar queda sellado',run('S.periodoRamos'),'2026-2');

hoy('2027-03-02T10:00:00-03:00');
chk('el 2 de marzo el semestre de hoy ya es 2027-1',run('periodoActual()'),'2027-1');
chk('pero los ramos siguen siendo de 2026-2',run('periodoDeRamosActuales()'),'2026-2');
chk('Inicio y el archivo los llaman 2026-2',run('etiquetaPeriodoRamos()'),'2026-2');
chk('los reportes al consenso de esos ramos van a 2026-2',run('periodoReporte(S.ramos[0])'),'2026-2');
chk('se avisa que empezó otro semestre',run('semestreDeRamosTerminado()'),true);
chk('la tarjeta nombra los dos semestres',run('JSON.stringify(textoSemestreNuevo())'),JSON.stringify({titulo:'Empezó el primer semestre 2027',detalle:'Tus ramos son de 2026-2. Archívalos para guardar sus notas y cargar los de este semestre.',boton:'Archivar 2026-2'}));
hoy('2027-02-27T10:00:00-03:00');
chk('en febrero todavía no se avisa',run('semestreDeRamosTerminado()'),false);

console.log('\n=== Archivar y empezar el semestre siguiente ===');
hoy('2027-03-02T10:00:00-03:00');
run(`S.historial.unshift({id:'h1',label:etiquetaPeriodoRamos(),archivedAt:Date.now(),ramos:S.ramos});S.ramos=[];sellarPeriodoRamos(S);`);
chk('archivado en marzo queda como 2026-2',run('S.historial[0].label'),'2026-2');
chk('sin ramos no hay semestre guardado',run('S.periodoRamos'),null);
run(`S.ramos.push({id:uid(),nombre:'Ramo sintético C',categorias:[]});sellarPeriodoRamos(S);`);
chk('el ramo nuevo es de 2027-1',run('S.periodoRamos'),'2027-1');
chk('y ya no hay aviso',run('semestreDeRamosTerminado()'),false);

console.log('\n=== Un archivo hecho desde una versión anterior de la app ===');
run(`S.periodoRamos='2026-2';S.historial.unshift({id:'h2',label:'2026-2',archivedAt:Date.now(),ramos:[]});`);
chk('un sello viejo no le gana al archivo que vino después',run('periodoDeRamosActuales()'),'2027-1');

console.log('\n=== Armado en diciembre para 2027-1 ===');
hoy('2026-12-14T15:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',onboardingDone:true,careerSemestre:4,historial:[{id:'h3',label:'2026-2',archivedAt:Date.now()-864e5,ramos:[]}],ramos:[{id:'${idDe('2026-12-13T12:00:00-03:00')}',nombre:'Ramo sintético D',categorias:[]}]});`);
chk('ramos cargados tras archivar 2026-2 son de 2027-1',run('periodoDeRamosActuales()'),'2027-1');
hoy('2027-03-02T10:00:00-03:00');
chk('en marzo no piden archivarse',run('semestreDeRamosTerminado()'),false);

console.log('\n=== Fechas del programa anterior (ensayo de marzo, 22-12-2026) ===');
hoy('2026-12-22T12:00:00-03:00');
const CERRADO=`[{id:'h9',label:'2026-2',archivedAt:Date.now()-6e4,ramos:[]}]`;
const nuevaCuenta=h=>run(`S=normalize({...freshState(),tenant:'uc',carrera:'ING-PC',onboardingDone:true,ramos:[],historial:${h}});`);
const fechas="presetRamo('Cálculo II','uc','ING-PC').categorias.filter(c=>c.fecha).length";
nuevaCuenta('[]');chk('cursando 2026-2, el ramo entra con sus fechas',run(fechas)>0,true);
nuevaCuenta(CERRADO);chk('ya archivó: el ramo de 2027-1 entra sin las de 2026',run(fechas),0);
chk('pero con sus ponderaciones',run("presetRamo('Cálculo II','uc','ING-PC').categorias.reduce((s,c)=>s+c.peso,0)"),100);
const recargado=h=>run(`(()=>{const p=presetRamo('Cálculo II','uc','ING-PC');const d=normalize({...freshState(),tenant:'uc',carrera:'ING-PC',ramos:[{id:uid(),nombre:'Cálculo II',origen:{tenant:'uc',carrera:'ING-PC'},categorias:p.categorias.map(({fecha,fechaOrigen,...c})=>c)}],historial:${h}});return d.ramos[0].categorias.filter(c=>c.fecha).length})()`);
chk('al recargar tampoco se las pone',recargado(CERRADO),0);
chk('y a quien cursa 2026-2 se las sigue completando',recargado('[]')>0,true);
hoy('2027-01-05T12:00:00-03:00');
const vicios="(e=>infoPeriodoPauta({id:'v',nombre:'Los Vicios Capitales',origen:{tenant:'uandes',carrera:null},categorias:e.map(([nombre,peso],i)=>({id:'c'+i,nombre,peso,notas:[]}))}).periodo)";
const clave=run("Object.keys(PRESETS_POR_TENANT.uandes).find(n=>/Vicios Capitales/.test(n))");
chk('con las ponderaciones de 2026-2 la ficha no dice 2027-1',run(vicios+`(PRESETS_POR_TENANT.uandes[${JSON.stringify(clave)}].evals)`),'2026-2');
chk('con las de 2027-1, sí',run(vicios+`(PRESETS_POR_TENANT.uandes[${JSON.stringify(clave)}].siguiente.evals)`),'2027-1');

console.log('\n=== Novato que se registra en febrero ===');
hoy('2027-02-10T10:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uandes',ramos:[],historial:[]});`);
chk('febrero ya prepara 2027-1',run('periodoParaRamosNuevos()'),'2027-1');
chk('enero sigue siendo 2026-2',(hoy('2027-01-10T10:00:00-03:00'),run('periodoDeFecha(new Date())')),'2026-2');
hoy('2027-01-20T10:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',periodoRamos:'2027-1',ramos:[{id:uid(),nombre:'Ramo sintético E',categorias:[{id:'c1',nombre:'Prueba',peso:100,notas:[]}]}],historial:[]});`);
chk('un novato con ramos de 2027-1 no entra al Wrapped 2026-2',run('ramosWrapped()'),null);
// Lucas, 25-12-2026: una cuenta nueva que trajo sus finales de Mi UC veía «ya
// están todas tus notas» sin haber puesto ninguna.
run(`S.historial=[{id:'h1',label:'2026-2',archivedAt:Date.now(),manual:true,gpa:5.4,ramos:[{id:'x1',nombre:'Ramo sintético F',avgOverride:5.4,categorias:[]}]}];`);
chk('un 2026-2 cargado solo con notas finales no abre el Wrapped',run('ramosWrapped()'),null);
run(`S.ramos=[];S.historial[0].ramos[0].categorias=[{id:'c1',nombre:'Prueba',peso:100,notas:[{id:'n1',valor:5.4}]}];`);
chk('con evaluaciones adentro, sí',run('ramosWrapped().label'),'2026-2');

console.log('\n=== Qué semestre arma el armador (ensayo de marzo, 22-12-2026) ===');
const arma=(iso,extra)=>{hoy(iso+'T12:00:00-03:00');run(`S=normalize({...freshState(),tenant:'uc',onboardingDone:true,careerSemestre:3,...(${extra})});`);return [run('proximoPeriodo()'),run('proximoSemestreObjetivo(S)')];};
const uno="[{id:uid(),nombre:'Ramo sintético',categorias:[]}]",H2="{id:'h2',label:'2026-2',archivedAt:1,careerSemestre:2,ramos:[]}",HV="{id:'hv',label:'TAV 2027',archivedAt:2,careerSemestre:3,ramos:[]}";
chk('3-mar con 2026-2 sin archivar: 2027-1, el semestre que viene',arma('2027-03-03',`{periodoRamos:'2026-2',ramos:[{id:'${idDe('2026-08-05T12:00:00-04:00')}',nombre:'Ramo sintético',categorias:[]}]}`),['2027-1',4]);
chk('10-feb con 2027-1 ya cargado: sigue en su semestre',arma('2027-02-10',`{periodoRamos:'2027-1',ramos:${uno},historial:[${H2}]}`),['2027-1',3]);
chk('10-mar con 2027-1 en curso: 2027-2, uno más',arma('2027-03-10',`{periodoRamos:'2027-1',ramos:${uno},historial:[${H2}]}`),['2027-2',4]);
chk('cursando la TAV no suma un semestre',arma('2027-01-15',`{periodoRamos:'2027-v',verano:{hasta:'2027-03-01'},ramos:${uno},historial:[${H2}]}`),['2027-1',3]);
chk('ni después de archivarla',arma('2027-02-05',`{ramos:[],historial:[${HV},${H2}]}`),['2027-1',3]);
chk('en diciembre con 2026-2 en curso, como siempre',arma('2026-12-10',`{periodoRamos:'2026-2',ramos:${uno}}`),['2027-1',4]);

console.log('\n=== Verano ===');
hoy('2027-01-12T10:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',verano:{hasta:'2027-03-01'},ramos:[{id:uid(),nombre:'Ramo sintético F',categorias:[]}],historial:[{id:'h4',label:'2026-2',archivedAt:Date.now()-864e5,ramos:[]}]});sellarPeriodoRamos(S);`);
chk('ramos de verano quedan como 2027-v',run('S.periodoRamos'),'2027-v');
chk('y se llaman TAV 2027',run('etiquetaPeriodoRamos()'),'TAV 2027');
hoy('2027-03-03T10:00:00-03:00');
chk('pasado el verano se avisa para archivarlos',run('semestreDeRamosTerminado()'),true);
chk('con su nombre',run('textoSemestreNuevo().boton'),'Archivar TAV 2027');

console.log('\n=== Ensayo de marzo (22-12-2026) ===');
const dia=iso=>idDe(iso+'T12:00:00-03:00');
const cuenta=(extra)=>run(`S=normalize({...freshState(),tenant:'uc',onboardingDone:true,careerSemestre:2,...(${extra})});`);
const R=(iso,n='x',mas='')=>`{id:'${dia(iso).slice(0,12)}${n}',nombre:'Ramo sintético ${n}',creditos:10,categorias:[]${mas}}`;
const cerrar=(valores,incluir={})=>{run('prepararArchivoSemestre()');valores.forEach((v,i)=>ids.set('cierre-oficial-'+i,Object.assign(el(),{value:v})));
  valores.forEach((v,i)=>{const c=el();if(i in incluir)c.checked=incluir[i];ids.set('cierre-incluir-'+i,c);});run('guardarArchivoRevisado()');};
const carpetas=()=>JSON.parse(run('JSON.stringify(S.historial.map(h=>[h.label,h.ramos.map(r=>r.nombre.slice(-1)).join("")]))'));
run('save=()=>sellarPeriodoRamos(S);renderHome=renderStats=closeModal=openModal=showToast=track=()=>{};ofrecerCalificarTrasCierre=()=>{};fotoPaginaCierre=undefined;');

hoy('2026-12-22T12:00:00-03:00');
cuenta(`{periodoRamos:'2026-2',ramos:[${R('2026-08-05','a')}],historial:[{id:'m',label:'2026-2',manual:true,archivedAt:Date.now()-6e4,gpa:5,ramos:[{id:'m1',nombre:'Ramo sintético a',creditos:10,avgOverride:5,categorias:[],origen:{manual:true}},{id:'m2',nombre:'Ramo sintético z',creditos:10,avgOverride:6,categorias:[],origen:{manual:true}}]}]}`);
chk('cargar 2026-2 a mano no convierte los ramos actuales en 2027-1',run('periodoDeRamosActuales()'),'2026-2');
run('prepararArchivoSemestre()');
chk('la hoja trae la nota que ya había escrito a mano',/value="5,0"/.test(porId('modal-content').innerHTML),true);
cerrar(['5']);
chk('al archivar, el ramo no queda dos veces',carpetas(),[['2026-2','za']]);
chk('con el promedio de los dos, y sube de semestre una vez',[run('S.historial[0].gpa'),run('S.careerSemestre'),run('S.historial[0].manual')],[5.5,3,undefined]);
cuenta(`{ramos:[],historial:[{id:'m',label:'2026-2',manual:true,archivedAt:Date.now()-6e4,ramos:[]}]}`);
chk('sin ramos, lo que se agregue después de cargar 2026-2 sí es de 2027-1',run('periodoParaRamosNuevos()'),'2027-1');

hoy('2027-04-15T12:00:00-03:00');
cuenta(`{periodoRamos:'2026-2',ramos:[${R('2026-08-05','a')},${R('2027-03-08','n')}],historial:[]}`);
chk('la lista mezclada sigue siendo de 2026-2',run('periodoDeRamosActuales()'),'2026-2');
chk('pero el ramo agregado en marzo reporta en 2027-1',[run('periodoReporte(S.ramos[0])'),run('periodoReporte(S.ramos[1])')],['2026-2','2027-1']);
chk('el cierre lo deja fuera de partida',run('JSON.stringify([...ramosDudososCierre().values()])'),'[false]');
cerrar(['5',''],{1:false});
chk('se archiva solo el viejo y el nuevo se queda',[carpetas(),run('S.ramos.length'),run('S.periodoRamos')],[[['2026-2','a']],1,'2027-1']);
cuenta(`{periodoRamos:'2026-2',ramos:[${R('2026-08-05','a')},${R('2027-03-08','n')}],historial:[]}`);
cerrar(['5','6'],{1:true});
chk('marcarlo lo archiva también',[carpetas(),run('S.ramos.length')],[[['2026-2','an']],0]);
cuenta(`{periodoRamos:'2026-2',ramos:[${R('2027-03-08','n')}],historial:[]}`);
chk('si borró los viejos, los que quedan son de 2027-1',run('periodoDeRamosActuales()'),'2027-1');

hoy('2027-01-05T12:00:00-03:00');
const CIERRE=`{id:'h',label:'2026-2',archivedAt:Date.UTC(2026,11,22),careerSemestre:1,ramos:[${R('2026-08-05','a')}]}`;
cuenta(`{ramos:[${R('2027-01-05','o')}],historial:[${CIERRE}]}`);
chk('un ramo olvidado se archiva en 2026-2, que ya está cerrado',run('etiquetaCierreRamos()'),'2026-2');
cerrar(['4']);
chk('en la misma carpeta y sin subir otro semestre',[carpetas(),run('S.careerSemestre')],[[['2026-2','ao']],2]);

hoy('2027-01-15T12:00:00-03:00');
cuenta(`{periodoRamos:'2027-1',ramos:[],historial:[]}`);run('save()');
chk('quien se registra en enero y agrega sus ramos después los tiene en 2027-1',[run('S.periodoRamos'),run('periodoParaRamosNuevos()')],['2027-1','2027-1']);

console.log('\n=== TAV ===');
const TAV=`{id:'t',label:'TAV 2027',archivedAt:Date.UTC(2027,0,28),ramos:[]}`;
hoy('2027-01-29T12:00:00-03:00');
cuenta(`{ramos:[],historial:[${TAV},${CIERRE}]}`);
chk('archivada en enero, lo que sigue es 2027-1',run('periodoParaRamosNuevos()'),'2027-1');
hoy('2027-02-03T12:00:00-03:00');
cuenta(`{periodoRamos:'2027-v',verano:{hasta:'2027-03-01'},ramos:[${R('2027-02-03','v')}],historial:[${TAV},${CIERRE}]}`);
chk('un ramo de TAV olvidado sigue siendo de TAV',run('etiquetaPeriodoRamos()'),'TAV 2027');
hoy('2027-01-06T12:00:00-03:00');
cuenta(`{periodoRamos:'2027-1',ramos:[${R('2027-01-04','v')}],historial:[${CIERRE}]}`);
run('cambiarVerano(true);save()');chk('marcar TAV en Ajustes cambia los ramos agregados después del cierre',run('S.periodoRamos'),'2027-v');
run('cambiarVerano(false);save()');chk('y desmarcarla los devuelve',run('S.periodoRamos'),'2027-1');
cuenta(`{ramos:[${R('2026-08-05','a')},${R('2027-01-04','v')}],historial:[]}`);
run('cambiarVerano(true);save()');
chk('con 2026-2 sin archivar, esos ramos siguen en 2026-2 y Ajustes lo dice',[run('S.periodoRamos'),run("textoVeranoAjustes('TAV 2027')")],['2026-2','Tus ramos de ahora son de 2026-2: archívalos y agrega los de TAV 2027.']);
cerrar(['5',''],{1:false});
chk('archivar 2026-2 sube de semestre y deja la TAV andando',[carpetas(),run('S.careerSemestre'),run('S.periodoRamos'),run('!!S.verano')],[[['2026-2','a']],3,'2027-v',true]);

console.log('\n=== Normalización ===');
chk('una forma inválida se descarta',run(`normalize({...freshState(),periodoRamos:'2027-3'}).periodoRamos`),null);
chk('una válida se conserva',run(`normalize({...freshState(),periodoRamos:'2027-v'}).periodoRamos`),'2027-v');
console.log(`\nPASS: ${ok}   FAIL: 0`);
