// Widgets de la app iOS (#634): la app arma un resumen con el mismo motor de
// la interfaz y se lo pasa al plugin nativo. Los widgets no calculan. En la web
// no hay plugin y nada de esto corre. Todo sintético.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function contexto(nativa,extra=[]){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
  const llamadas={guardar:[],borrar:0,registrado:null};
  const window={addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,Plugins:{},registerPlugin(nombre){llamadas.registrado=nombre;return {
    guardarResumen(o){llamadas.guardar.push(o);return Promise.resolve();},borrarResumen(){llamadas.borrar++;return Promise.resolve();}};}};
  const timers=[];
  const ctx={window,document:{getElementById:()=>el(),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
    setTimeout:(f)=>{timers.push(f);return timers.length;},clearTimeout:()=>{timers.length=0;},console,URL};
  vm.createContext(ctx);
  vm.runInContext(['data.js','engine.js','app.js',...extra,'render-agenda.js'].map(leer).join('\n'),ctx);
  const run=c=>vm.runInContext(c,ctx);
  run('syncToCloud=function(){};');
  run(`S.tenant='uc';S.onboardingDone=true;S.ramos=normalize({ramos:[
    {id:'a',nombre:'Cálculo Sintético',color:'#7F77DD',gates:[],categorias:[
      {id:'i1',nombre:'Interrogación 1',peso:30,notas:[{id:'x',valor:4.2}]},
      {id:'i2',nombre:'Interrogación 2',peso:30,fecha:'2026-10-08',notas:[]},
      {id:'ex',nombre:'Examen',peso:40,fecha:'2026-12-01',notas:[]}]},
    {id:'b',nombre:'Física Sintética',color:'#1D9E75',gates:[],categorias:[
      {id:'c0',nombre:'Control 0',peso:20,fecha:'2026-09-01',notas:[]},
      {id:'c1',nombre:'Control 1',peso:40,notas:[{id:'y',valor:5.8}]},
      {id:'c2',nombre:'Control 2',peso:40,fecha:'2026-10-13',notas:[]}]}
  ]}).ramos;`);
  return {run,llamadas,correrTimers:()=>{const t=timers.splice(0);t.forEach(f=>f());}};
}

console.log('=== El resumen sale del mismo motor que la interfaz ===');
const a=contexto(false);
const r=a.run('resumenParaWidgets(new Date(2026,9,6,12))');
chk('versión 1 y fecha de actualización',r.version===1&&typeof r.actualizado==='string');
chk('el promedio general es el oficial de la interfaz',r.promedio.oficial===a.run('notaFinalOficial(gpa(S.ramos))')&&r.promedio.nivel===a.run('nivelNota(gpa(S.ramos))'));
chk('cada ramo con su nota oficial y su nivel',r.ramos.length===2&&r.ramos[0].promedio===a.run('notaFinalOficial(ramoAvg(S.ramos[0]))')&&r.ramos[0].nivel===a.run('nivelRamo(S.ramos[0],ramoAvg(S.ramos[0]))'));
chk('la agenda trae solo lo pendiente desde hoy, en orden',r.agenda.map(e=>e.evaluacion).join()==='Interrogación 2,Control 2,Examen');
chk('lo vencido no aparece',!r.agenda.some(e=>e.evaluacion==='Control 0'));
// Cálculo I (sintético): I1 = 4,2 (30%), I2 (30%) y Examen (40%) pendientes.
// Para ir con 4 tras la I2: (4,2·30 + x·30)/60 ≥ 3,95 → x ≥ 3,7.
chk('"para ir con 4" cuenta lo evaluado más esa evaluación, nada de lo que viene',r.agenda[0].necesitas==='3.7');
chk('no es el promedio que necesitas en todo lo pendiente',r.agenda[0].necesitas!==a.run('nfNecesariaDato(notaNecesaria(S.ramos[0]))'));
chk('en la última evaluación del ramo es la nota para cerrarlo con 4',
  a.run(`(()=>{const r=normalize({ramos:[{id:'u',nombre:'Última',color:'#000',gates:[],categorias:[
    {id:'p',nombre:'Prueba',peso:60,notas:[{id:'q',valor:5.0}]},{id:'f',nombre:'Final',peso:40,fecha:'2026-12-01',notas:[]}]}]}).ramos[0];
    const e={ramo:r,cat:r.categorias[1],nota:null};return notaParaIrConCuatro(e).nota===nfNecesariaDato(notaNecesaria(r));})()`));
chk('con margen: aunque te saques un 1,0 sigues con 4',
  a.run(`(()=>{const r=normalize({ramos:[{id:'m',nombre:'Holgado',color:'#000',gates:[],categorias:[
    {id:'p',nombre:'Prueba',peso:80,notas:[{id:'q',valor:6.5}]},{id:'f',nombre:'Control',peso:20,fecha:'2026-12-01',notas:[]}]}]}).ramos[0];
    return !!notaParaIrConCuatro({ramo:r,cat:r.categorias[1],nota:null}).margen;})()`));
chk('si sola no alcanza, lo dice en vez de inventar un 7,5',
  a.run(`(()=>{const r=normalize({ramos:[{id:'n',nombre:'Difícil',color:'#000',gates:[],categorias:[
    {id:'p',nombre:'Prueba',peso:80,notas:[{id:'q',valor:2.0}]},{id:'f',nombre:'Control',peso:20,fecha:'2026-12-01',notas:[]}]}]}).ramos[0];
    return !!notaParaIrConCuatro({ramo:r,cat:r.categorias[1],nota:null}).inalcanzable;})()`));
chk('una compuerta que topa la nota sube lo que necesitas',
  a.run(`(()=>{const r=normalize({ramos:[{id:'g',nombre:'Con piso',color:'#000',categorias:[
    {id:'p',nombre:'Prueba',peso:50,notas:[{id:'q',valor:6.0}]},{id:'f',nombre:'Examen',peso:50,fecha:'2026-12-01',notas:[]}],
    gates:[{type:'min_grade_required',catId:'f',min:3.0,cap:3.9}]}]}).ramos[0];
    return notaParaIrConCuatro({ramo:r,cat:r.categorias[1],nota:null}).nota;})()`)==='3.0');
chk('no toca los datos guardados',a.run('JSON.stringify(S.ramos)')===a.run('(resumenParaWidgets(new Date(2026,9,6,12)),JSON.stringify(S.ramos))'));
chk('lleva el color del ramo para su línea lateral',r.agenda[0].color==='#7F77DD');
chk('lleva cuánto del ramo define, el mismo de la Agenda',r.agenda[0].parte===30&&r.agenda[1].parte===40);
chk('cada ramo lleva su color para la línea lateral',r.ramos[0].color==='#7F77DD');
chk('las estadísticas son las mismas de la pantalla Estadísticas',r.estadisticas.avance===a.run('avanceEvaluaciones(S.ramos).pct')
  &&r.estadisticas.rango.piso===a.run('nfDato(proyeccionSemestre(S.ramos).piso)')&&r.estadisticas.rango.techo===a.run('nfDato(proyeccionSemestre(S.ramos).techo)')
  &&r.estadisticas.exigente.ramoId===a.run('loQueFaltaPorRamo(S.ramos)[0].ramo.id')&&r.estadisticas.exigente.necesitas===a.run('nfNecesariaDato(loQueFaltaPorRamo(S.ramos)[0].necesita)'));
chk('no lleva notas individuales ni nombres de personas',!JSON.stringify(r).includes('"valor"')&&!('userName' in r));

console.log('\n=== El widget recibe la mínima de la universidad cuando basta para aprobar ===');
const metas=contexto(false);
for(const [tenant,hecha,esperada] of [['uc',6,'1.0'],['usm',70,'0']]){
  metas.run(`S.tenant='${tenant}';S.ramos=[{id:'r',nombre:'Ramo sintético',categorias:[
    {id:'p',nombre:'Prueba',peso:90,notas:[{id:'q',valor:${hecha}}]},
    {id:'f',nombre:'Final',peso:10,fecha:'2026-12-01',notas:[]}]}];`);
  const meta=metas.run('resumenParaWidgets(new Date(2026,10,30,12)).agenda[0]');
  chk(`la mínima de ${tenant} llega en necesitas (${esperada})`,meta?.margen===true&&meta.necesitas===esperada);
}

console.log('\n=== Pendientes, en orden de urgencia (#639) ===');
const p=contexto(false);
p.run(`S.ramos[1].categorias[1].notas[0].recorreccionPendiente=true;S.ramos[1].categorias[1].notas[0].nombre='Control 1';delete S.ramos[0].categorias[2].fecha;`);
const lista=p.run(`pendientes(new Date(2026,9,7,12)).map(x=>x.tipo+':'+x.nombre).join()`);
chk('mañana, recorregir, lo que pasó sin nota y lo que no tiene fecha',lista==='hoy:Interrogación 2,recorregir:Control 1,sin-nota:Control 0,sin-fecha:Examen');
chk('lo de pasado mañana todavía no es pendiente',!p.run(`pendientes(new Date(2026,9,6,12)).some(x=>x.tipo==='hoy')`));
chk('una evaluación con nota deja de ser pendiente',p.run(`(S.ramos[1].categorias[0].notas.push({id:'z',valor:5}),!pendientes(new Date(2026,9,7,12)).some(x=>x.tipo==='sin-nota'))`));
const rp=p.run('resumenParaWidgets(new Date(2026,9,7,12))');
chk('el resumen lleva los pendientes menos los de hoy, que el widget saca de la agenda',rp.pendientes.map(x=>x.tipo).join()==='recorregir,sin-fecha'&&rp.pendientes[0].ramoId==='b'&&rp.agenda[0].evaluacion==='Interrogación 2');
chk('pendientes no guarda nada',p.run('JSON.stringify(S.ramos)')===p.run('(pendientes(new Date(2026,9,7,12)),JSON.stringify(S.ramos))'));

console.log('\n=== En la web no hay plugin ===');
a.run('publicarResumenWidgets();borrarResumenWidgets();');
a.correrTimers();
chk('no se registra ningún plugin ni se manda nada',a.run('pluginWidgets()')===null);

console.log('\n=== En la app se manda al plugin ===');
const b=contexto(true);
b.run('publicarResumenWidgets();publicarResumenWidgets();publicarResumenWidgets();');
b.correrTimers();
chk('usa el plugin GradeHubWidgets',b.llamadas.registrado==='GradeHubWidgets');
chk('varios guardados seguidos son un solo envío',b.llamadas.guardar.length===1);
chk('lo que se manda es el resumen en JSON',JSON.parse(b.llamadas.guardar[0].json).version===1);
b.run('save()');b.correrTimers();
chk('guardar en la app actualiza los widgets',b.llamadas.guardar.length===2);
b.run('S.onboardingDone=false;publicarResumenWidgets();');b.correrTimers();
chk('sin onboarding terminado se borra en vez de mandar',b.llamadas.borrar===1&&b.llamadas.guardar.length===2);
b.run('borrarResumenWidgets()');
chk('borrar al cerrar sesión llama al plugin',b.llamadas.borrar===2);
chk('cerrarSesion lo llama',/borrarResumenWidgets\(\)/.test(leer('app-session.js').slice(leer('app-session.js').indexOf('async function cerrarSesion'),leer('app-session.js').indexOf('async function cerrarSesion')+600)));
{
  // «Borrar datos de este dispositivo» recarga sin sesión y nadie más limpia
  // los widgets: tienen que borrarse ahí mismo.
  const app=leer('app.js'),ini=app.indexOf('function confirmResetApp');
  chk('y también borra las copias apartadas de otras cuentas',ini>=0&&/CACHE_APARTADA_PREFIX/.test(app.slice(ini,app.indexOf('location.reload()',ini))));
  chk('Borrar datos de este dispositivo también los borra',ini>=0&&/borrarResumenWidgets\(\)/.test(app.slice(ini,app.indexOf('location.reload()',ini))));
}

// Así llega de verdad en la app: sin @capacitor/core no hay registerPlugin, y el
// puente nativo deja el plugin en Capacitor.Plugins.
const c=contexto(false);
c.run(`window.Capacitor={isNativePlatform:()=>true,Plugins:{GradeHubWidgets:{guardarResumen(o){globalThis.__enviado=o;return Promise.resolve();},borrarResumen(){return Promise.resolve();}}}};_pluginWidgets=undefined;publicarResumenWidgets();`);
c.correrTimers();
chk('sin registerPlugin usa el plugin que deja el puente nativo',c.run('typeof __enviado')==='object'&&JSON.parse(c.run('__enviado.json')).version===1);

console.log('\n=== Tocar un widget abre la pantalla exacta ===');
b.run(`S.onboardingDone=true;globalThis.__abierto=null;openRamo=id=>{__abierto='ramo:'+id};showTab=t=>{__abierto='tab:'+t};`);
chk('ramo existente',b.run(`abrirEnlaceWidget('cl.gradehub.app://ramo/a')`)===true&&b.run('__abierto')==='ramo:a');
chk('la agenda',b.run(`abrirEnlaceWidget('cl.gradehub.app://agenda')`)===true&&b.run('__abierto')==='tab:agenda');
chk('estadísticas',b.run(`abrirEnlaceWidget('cl.gradehub.app://estadisticas')`)===true&&b.run('__abierto')==='tab:stats');
chk('un ramo que ya no existe deja en Inicio',b.run(`abrirEnlaceWidget('cl.gradehub.app://ramo/zz')`)===false&&b.run('__abierto')==='tab:home');
b.run(`__abierto=null`);
chk('otro esquema o la vuelta del login no se tocan',b.run(`abrirEnlaceWidget('https://gradehub.cl/ramo/a')`)===false&&b.run(`abrirEnlaceWidget('cl.gradehub.app://login-callback?code=x')`)===false&&b.run('__abierto')===null);

console.log('\n=== El lado nativo está en el proyecto ===');
const pbx=leer('ios/App/App.xcodeproj/project.pbxproj');
chk('la extensión de widgets es un target y va embebida en la app',/productType = "com.apple.product-type.app-extension"/.test(pbx)&&/Embed Foundation Extensions/.test(pbx));
// El grupo vive en Firma.xcconfig: con otra cuenta de Apple cambia, y cada uno
// lo pone en su Firma.local.xcconfig sin tocar el proyecto ni el Swift.
const firma=leer('ios/App/Firma.xcconfig');
chk('app y widget comparten el mismo App Group',['ios/App/App/App.entitlements','ios/App/GradeHubWidgets/GradeHubWidgets.entitlements'].every(f=>/<string>\$\(GRADEHUB_APP_GROUP\)<\/string>/.test(leer(f)))&&/^GRADEHUB_APP_GROUP = group\.cl\.gradehub\.app\.shared$/m.test(firma));
chk('el Swift lee el grupo del Info.plist de su target',['ios/App/App/Info.plist','ios/App/GradeHubWidgets/Info.plist'].every(f=>/<key>GradeHubAppGroup<\/key>\s*<string>\$\(GRADEHUB_APP_GROUP\)<\/string>/.test(leer(f)))
  &&['ios/App/App/WidgetsPlugin.swift','ios/App/Shared/Resumen.swift','ios/App/Shared/ActividadPrueba.swift'].every(f=>/static let grupo = Bundle\.main\.object\(forInfoDictionaryKey: "GradeHubAppGroup"\)/.test(leer(f))));
chk('el plugin y el lector compartido usan la misma clave',/"resumen\.v1"/.test(leer('ios/App/App/WidgetsPlugin.swift'))&&/"resumen\.v1"/.test(leer('ios/App/Shared/Resumen.swift')));
// Resumen.swift lo compilan los dos targets: Siri y los widgets leen lo mismo.
chk('el lector del resumen entra a la app y a la extensión',(pbx.match(/\/\* Resumen\.swift in Sources \*\//g)||[]).length===4);

console.log('\n=== La firma de cada uno no entra al proyecto ===');
chk('el proyecto no trae Team ni Bundle ID escritos',!/DEVELOPMENT_TEAM =/.test(pbx)&&!/PRODUCT_BUNDLE_IDENTIFIER = cl\./.test(pbx)
  &&(pbx.match(/PRODUCT_BUNDLE_IDENTIFIER = "\$\(GRADEHUB_BUNDLE_ID\)";/g)||[]).length===2&&(pbx.match(/PRODUCT_BUNDLE_IDENTIFIER = "\$\(GRADEHUB_BUNDLE_ID\)\.widgets";/g)||[]).length===2);
chk('Debug y Release de los dos targets parten de Firma.xcconfig',/#include "App\/Firma\.xcconfig"/.test(leer('ios/debug.xcconfig'))
  &&(pbx.match(/baseConfigurationReference = [0-9A-F]+ \/\* Firma\.xcconfig \*\//g)||[]).length===2&&(pbx.match(/baseConfigurationReference = [0-9A-F]+ \/\* debug\.xcconfig \*\//g)||[]).length===3);
chk('la firma personal va en un archivo que git ignora',/^GRADEHUB_BUNDLE_ID = cl\.gradehub\.app$/m.test(firma)&&/#include\? "Firma\.local\.xcconfig"/.test(firma)&&/^ios\/App\/Firma\.local\.xcconfig$/m.test(leer('.gitignore')));
chk('el widget y los atajos no calculan notas: no hay promedios ni ponderaciones en Swift',['ios/App/GradeHubWidgets/GradeHubWidgets.swift','ios/App/Shared/Resumen.swift','ios/App/App/Atajos.swift'].every(f=>!/\bpeso\b|ponderad|ramoAvg|\.reduce\(/i.test(leer(f))));
chk('la nota en el widget es privada en la pantalla de bloqueo',/privacySensitive/.test(leer('ios/App/GradeHubWidgets/GradeHubWidgets.swift')));
// Siri dice ramos, salas y notas en voz alta: con el iPhone bloqueado pide desbloquear antes.
chk('los atajos de Siri piden desbloquear el iPhone',(leer('ios/App/App/Atajos.swift').match(/authenticationPolicy: IntentAuthenticationPolicy = \.requiresAuthentication/g)||[]).length===2);

console.log('\n=== Nota necesaria del widget: nunca menor que la real (fuerza bruta) ===');
// Ramos sintéticos al azar (semilla fija): para cada evaluación pendiente se
// prueba cada décima de 1,0 a 7,0 con el motor y se compara con lo que dice el
// widget. La nota mostrada tiene que aprobar y la décima anterior no.
{
  const d=contexto(false);
  const res=d.run(`(()=>{
    let semilla=7,malos=[],casos=0;
    const azar=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647;};
    for(let k=0;k<150;k++){
      const n=2+Math.floor(azar()*4),pesos=[];let resto=100;
      for(let i=0;i<n;i++){const p=i===n-1?resto:Math.max(5,Math.round(azar()*resto/(n-i)*1.6));pesos.push(Math.min(p,resto-(n-1-i)*5));resto-=pesos[i];}
      const pend=Math.floor(azar()*n);
      const cats=pesos.map((p,i)=>({id:'c'+i,nombre:'Ev '+i,peso:p,fecha:i===pend?'2026-12-20':undefined,
        notas:i===pend||azar()<0.3?[]:[{id:'n'+i,valor:Math.round((1+azar()*6)*10)/10}]}));
      const r=normalize({ramos:[{id:'z'+k,nombre:'Sintético '+k,color:'#000',gates:[],categorias:cats}]}).ramos[0];
      const e={ramo:r,cat:r.categorias[pend],nota:null};
      const m=notaParaIrConCuatro(e);if(!m)continue;casos++;
      const ok=x=>{const c=ramoConNotaHipotetica(r,e,x);const v=ramoAvg(c);return v!==null&&notaAprobadaRamo(c,v);};
      let real=null;for(let i=10;i<=70;i++)if(ok(i/10)){real=i/10;break;}
      if(m.margen){if(real!==1)malos.push(k+':margen');continue;}
      if(m.inalcanzable){if(real!==null)malos.push(k+':inalcanzable '+real);continue;}
      const x=Number(m.nota);
      if(!ok(x)||x<real-1e-9)malos.push(k+': muestra '+m.nota+' real '+real);
    }
    return {casos,malos};
  })()`);
  chk('la nota del widget aprueba y nunca es menor que la mínima real ('+res.casos+' casos)',res.casos>100&&res.malos.length===0);
  if(res.malos.length)console.log('   ',res.malos.slice(0,5).join(' | '));
  chk('lo que más te exige: si redondeado pasa el 7,0, dice que no alcanza (no «7,1»)',
    d.run('necesitaEnEscala(7.03)')===null&&d.run('necesitaEnEscala(7)')==='7.0'&&d.run('necesitaEnEscala(5.21)')==='5.3'&&d.run('necesitaEnEscala(0.4)')==='1.0');
  const r2=d.run('resumenParaWidgets(new Date(2026,9,6,12))');
  chk('el resumen trae la escala de la cuenta para barras y decimales',r2.escala&&r2.escala.min===1&&r2.escala.max===7&&r2.escala.aprueba===4&&r2.escala.paso===0.1);
}

console.log('\n=== Examen con pendientes anteriores o sin fecha (IIC1103, 2026-12-09) ===');
// Programa sintético con la forma de Intro a la Programación: compuerta
// ponderada I1+I2+Examen ≥ 4 (si no, 3,9), Tarea 3 ya pasada sin nota y
// participación sin fecha. Antes el widget ignoraba esas dos y decía «con
// margen» (1,0) mientras la app pedía 1,3 en lo pendiente.
{
  const d=contexto(false);
  const res=d.run(`(()=>{
    const r=normalize({ramos:[{id:'p',nombre:'Programación Sintética',color:'#000',
      gates:[{type:'group_min',catIds:['i1','i2','ex'],min:4,cap:3.9,nombre:'Evaluaciones principales'}],categorias:[
      {id:'i1',nombre:'Interrogación 1',peso:15,fecha:'2026-09-24',notas:[{id:'a',valor:7}]},
      {id:'i2',nombre:'Interrogación 2',peso:20,fecha:'2026-10-22',notas:[{id:'b',valor:6.5}]},
      {id:'ex',nombre:'Examen',peso:30,fecha:'2026-12-10',notas:[]},
      {id:'t1',nombre:'Tarea 1',peso:5,fecha:'2026-10-02',notas:[{id:'c',valor:7}]},
      {id:'t2',nombre:'Tarea 2',peso:5,fecha:'2026-10-27',notas:[{id:'d',valor:7}]},
      {id:'t3',nombre:'Tarea 3',peso:5,fecha:'2026-12-02',notas:[]},
      {id:'pa',nombre:'Nota de participación',peso:16,notas:[]},
      {id:'ia',nombre:'Trabajos de IA',peso:4,slots:2,notas:[{id:'e',valor:7,slot:0},{id:'f',valor:7,slot:1}]}]}]}).ramos[0];
    const e={ramo:r,cat:r.categorias.find(c=>c.nombre==='Examen'),nota:null};
    const m=notaParaIrConCuatro(e);
    const todo=x=>{const c=JSON.parse(JSON.stringify(r));c.categorias.filter(k=>['Examen','Tarea 3','Nota de participación'].includes(k.nombre)).forEach(k=>k.notas=[{id:'h'+k.id,valor:x}]);const v=ramoAvg(c);return notaAprobadaRamo(c,v);};
    let real=null;for(let i=10;i<=70;i++)if(todo(i/10)){real=(i/10).toFixed(1);break;}
    // Con una tarea futura no cambia: «nada de lo que viene después».
    const r2=JSON.parse(JSON.stringify(r));r2.categorias.find(c=>c.id==='t3').fecha='2026-12-20';r2.categorias.find(c=>c.id==='pa').fecha='2026-12-20';
    const m2=notaParaIrConCuatro({ramo:r2,cat:r2.categorias.find(c=>c.id==='ex'),nota:null});
    return {m,real,app:nfNecesariaDato(notaNecesaria(r)),m2};
  })()`);
  chk('pide la misma nota que la app ('+res.app+'), no «con margen»',!res.m.margen&&res.m.nota===res.app);
  chk('es la mínima que aprueba con esa nota en todo lo pendiente anterior',res.m.nota===res.real);
  chk('lo pendiente posterior al examen sigue sin suponerse',!!res.m2.margen);
}

console.log('\n=== El nombre de la evaluación es el de la Agenda ===');
{
  // Casilla de una categoría con varias: la Agenda dice «Control 2», no el
  // nombre guardado de la casilla («Controles 2»).
  const c=contexto(false);
  c.run(`S.ramos=normalize({ramos:[{id:'k',nombre:'Química Sintética',color:'#000',gates:[],categorias:[
    {id:'ctl',nombre:'Controles',peso:100,slots:3,directNota:true,notas:[{id:'n2',slot:1,nombre:'Controles 2',fecha:'2026-10-20'}]}]}]}).ramos;`);
  const ev=c.run('resumenParaWidgets(new Date(2026,9,6,12))').agenda.find(e=>e.ramoId==='k');
  chk('el widget dice «Control 2» como la Agenda',!!ev&&ev.evaluacion==='Control 2'&&ev.evaluacion===c.run('nombreEventoAgenda(agendaEvents().find(e=>e.ramo.id==="k"&&e.nota))'));
}

console.log('\n=== Nada desactualizado: lo de hoy que ya empezó, recesos y volver a la app ===');
{
  const c=contexto(false);
  c.run(`S.ramos=normalize({ramos:[{id:'k',nombre:'Química Sintética',color:'#000',gates:[],categorias:[
    {id:'p1',nombre:'Prueba 1',peso:50,fecha:'2026-10-06',hora:'08:30',notas:[]},{id:'p2',nombre:'Prueba 2',peso:30,fecha:'2026-10-06',hora:'18:30',notas:[]},
    {id:'ctl',nombre:'Controles',peso:20,slots:3,directNota:true,notas:[{id:'n2',slot:1,nombre:'Controles 2',fecha:'2026-10-20'}]}]}]}).ramos;`);
  const r=c.run(`resumenParaWidgets(new Date('2026-10-06T12:00:00-03:00'))`);
  chk('la prueba de hoy que ya empezó sale de la agenda y queda una sola vez, como «Falta la nota»',
    !r.agenda.some(e=>e.evaluacion==='Prueba 1')&&r.pendientes.filter(p=>p.evaluacion==='Prueba 1'&&p.tipo==='sin-nota').length===1);
  chk('la de hoy más tarde sigue siendo la próxima',r.agenda[0].evaluacion==='Prueba 2');
  chk('el nombre de una casilla es el de la Agenda («Control 2»)',r.agenda.some(e=>e.evaluacion==='Control 2'));
  chk('sin horario en ningún ramo lo dice',r.conHorario===false);
  // Clases solo hasta diciembre: en enero la lista va vacía, pero horario hay.
  chk('con horario y sin clases esta semana no dice que falta el horario',(()=>{
    const x=c.run(`(()=>{S.ramos[0].horario=[{id:'b',dias:['L'],inicio:'08:00',fin:'09:00'}];const o=ramosConClasesEn;ramosConClasesEn=()=>[];
      try{return resumenParaWidgets(new Date('2026-10-06T12:00:00-03:00'));}finally{ramosConClasesEn=o;}})()`);
    return x.conHorario===true&&x.clasesProximas.length===0;})());

  chk('un ramo cerrado con 4,3 va como aprobado, igual que en Inicio',c.run(`(()=>{S.ramos=normalize({ramos:[{id:'z',nombre:'Cerrado',color:'#000',gates:[],categorias:[{id:'u',nombre:'Prueba',peso:100,notas:[{id:'n',valor:4.3}]}]}]}).ramos;
    return resumenParaWidgets(new Date(2026,9,6,12)).ramos[0].nivel;})()`)==='good');

  const v=contexto(true);
  v.run('publicarResumenWidgets()');v.correrTimers();
  v.run('refrescarWidgetsAlVolver()');v.correrTimers();
  chk('volver a la app altiro no manda lo mismo otra vez',v.llamadas.guardar.length===1);
  v.run('_widgetsPublicadoAt=0;refrescarWidgetsAlVolver()');v.correrTimers();
  chk('volver después de un rato pone al día los widgets',v.llamadas.guardar.length===2);
  v.run('_widgetsPublicadoAt=0;S.onboardingDone=false;refrescarWidgetsAlVolver()');v.correrTimers();
  chk('sin sesión, volver a la app no toca los widgets',v.llamadas.guardar.length===2&&v.llamadas.borrar===0);
}

console.log('\n=== La nota necesaria con casillas y horas propias ===');
{
  const d=contexto(false);
  const res=d.run(`(()=>{
    const r={id:'r',nombre:'Ramo sintético',categorias:[{id:'p',nombre:'Prueba',peso:40,notas:[{id:'p1',valor:5}]},
      {id:'c',nombre:'Controles',peso:60,slots:3,fecha:'2026-12-11',hora:'10:00',notas:[
        {id:'antes',slot:0,valor:null,fecha:'2026-12-11',hora:'08:30'},
        {id:'sin-fecha-propia',slot:1,valor:null},
        {id:'despues',slot:2,valor:null,fecha:'2026-12-11',hora:'15:00'}]}]};
    const cat=r.categorias[1], e={ramo:r,cat,nota:null};
    const copia=ramoConNotaHipotetica(r,e,4);
    const cop = copia.categorias[1].notas.map(n=>n.valor);
    const conResto=conPendientesNoPosteriores(copia,e,4)?.categorias[1].notas.map(n=>n.valor);
    const individual={...e,nota:cat.notas[1]};
    const otra=ramoConNotaHipotetica(r,individual,4);
    const copiaNota=conPendientesNoPosteriores(otra,individual,4)?.categorias[1].notas.map(n=>n.valor);
    const desdeResumen=(()=>{S.ramos=[r];return resumenParaWidgets(new Date('2026-12-11T12:00:00Z')).agenda.find(x=>x.evaluacion==='Controles'&&x.hora==='10:00');})();
    return {cop,conResto,copiaNota,desdeResumen,original:cat.notas.map(n=>n.valor)};
  })()`);
  chk('el evento de grupo llena sus casillas ya creadas sin fecha propia',JSON.stringify(res.cop)==='[null,4,null]');
  chk('también cuenta la casilla anterior del mismo grupo y excluye la de más tarde',JSON.stringify(res.conResto)==='[4,4,null]');
  chk('una casilla individual incluye pendientes previas de su grupo',JSON.stringify(res.copiaNota)==='[4,4,null]');
  chk('el resumen muestra una nota necesaria para el evento de grupo ('+res.desdeResumen?.necesitas+')',res.desdeResumen?.necesitas==='2.9');
  chk('las tres casillas originales quedan vacías',JSON.stringify(res.original)==='[null,null,null]');
}

console.log('\n=== Widget «Hoy»: la frase de Inicio, para los días que vienen ===');
{
  const c=contexto(false,['app-session.js','marketplace.js','render-main.js']),en=(...f)=>`new Date(Date.UTC(${f}))`;
  // Martes 6-10-2026, 12:00 de Chile. La Interrogación 2 es el jueves 8 a las 10:00.
  c.run(`S.ramos[0].categorias[1].hora='10:00';`);
  const hoy=c.run(`resumenParaWidgets(${en(2026,9,6,15)}).hoy`);
  const vale=t=>hoy.frases.filter(f=>Date.parse(f.desde)<=t).at(-1);
  const igual=(...f)=>{const x=vale(Date.UTC(...f)),y=c.run(`lineaHoyInicio(${en(f)})`);return y?x.titulo===y.titulo&&x.detalle===y.detalle:!x.titulo;};
  chk('ahora dice lo mismo que Inicio',igual(2026,9,6,15)&&/^Interrogación 2 de Cálculo Sintético$/.test(hoy.frases[0].titulo));
  chk('la víspera dice «Mañana» y ese día «Hoy», sin abrir la app',/^Mañana a las 10:00/.test(vale(Date.UTC(2026,9,7,15)).detalle)&&/^Hoy a las 10:00/.test(vale(Date.UTC(2026,9,8,4)).detalle));
  chk('cuando empieza la prueba deja de anunciarla',vale(Date.UTC(2026,9,8,13,30)).titulo!==hoy.frases[0].titulo||!/^Hoy/.test(vale(Date.UTC(2026,9,8,13,30)).detalle));
  chk('cada mediodía de las dos semanas coincide con Inicio',Array.from({length:13},(_,i)=>igual(2026,9,6+i,15)).every(Boolean));
  chk('cambia a la medianoche de Chile, no a la del teléfono',hoy.frases.some(f=>f.desde==='2026-10-07T03:00:00.000Z'));
  chk('vence a las dos semanas',hoy.hasta==='2026-10-20T03:00:00.000Z'&&hoy.frases.every(f=>f.desde<hoy.hasta));
  chk('tocarla abre el ramo de la frase',hoy.frases[0].enlace==='cl.gradehub.app://ramo/a');
  chk('no repite la misma frase seguida',hoy.frases.every((f,i)=>!i||f.titulo!==hoy.frases[i-1].titulo||f.detalle!==hoy.frases[i-1].detalle));
  chk('armarla no guarda nada',c.run(`(()=>{const a=JSON.stringify(S);resumenParaWidgets(${en(2026,9,6,15)});return a===JSON.stringify(S);})()`));
  // Con clases: al terminar una, la siguiente, a la hora exacta.
  c.run(`S.ramos=normalize({ramos:[{id:'h',nombre:'Horario Sintético',color:'#000',gates:[],categorias:[],horario:[
    {id:'b1',dias:['W'],inicio:'10:00',fin:'11:10',sala:'K201'},{id:'b2',dias:['W'],inicio:'14:00',fin:'15:10',sala:'K202'}]}]}).ramos;`);
  const cl=c.run(`resumenParaWidgets(${en(2026,9,6,15)}).hoy.frases`).filter(f=>f.tipo==='clase').map(f=>f.desde.slice(5,16)+' '+f.titulo);
  chk('el miércoles pasa de clase en clase',cl.slice(0,4).join('|')==='10-07T03:00 Horario Sintético a las 10:00|10-07T13:00 Horario Sintético, hasta las 11:10|10-07T14:10 Horario Sintético a las 14:00|10-07T17:00 Horario Sintético, hasta las 15:10');
  // Vacaciones sin ramos: la cuenta baja sola y dura más, porque casi no se abre la app.
  c.run(`S.ramos=[];S.historial=[{id:'z',label:'2026-2',archivedAt:Date.UTC(2026,11,20),ramos:[]}];`);
  const v=c.run(`resumenParaWidgets(${en(2027,0,10,15)}).hoy`),quedan=v.frases.filter(f=>f.tipo==='vuelta').map(f=>Number(/\d+/.exec(f.titulo)));
  chk('en vacaciones cuenta los días que quedan, por 45 días',quedan.length>5&&quedan.every((n,i)=>!i||n<quedan[i-1])&&v.hasta.startsWith('2027-02-24'));
  chk('una cuenta de profesor no recibe frases',c.run(`(()=>{const f=esCuentaProfesor;esCuentaProfesor=()=>true;const x=frasesHoyWidget(${en(2026,9,6,15)},[],[]);esCuentaProfesor=f;return x.frases.every(y=>!y.titulo);})()`));
  // Muchas frases no pueden trabar el teléfono ni pasar del máximo del plugin.
  chk('pesa poco',JSON.stringify(hoy).length<20000);
}

console.log('\n=== «Hoy» es el día de Chile, no el del teléfono ===');
{
  const c=contexto(false);
  c.run(`S.ramos=normalize({ramos:[{id:'z',nombre:'Zona Sintética',color:'#000',gates:[],categorias:[
    {id:'i',nombre:'Interrogación',peso:100,fecha:'2026-10-08',hora:'23:00',notas:[]}]}]}).ramos;`);
  const zonaOriginal=process.env.TZ;
  try{
    process.env.TZ='Europe/Madrid';
    // 21:00 del 8 en Chile; en Madrid ya es 9.
    chk('con el teléfono en Madrid, la evaluación de hoy sigue en la agenda',
      c.run("resumenParaWidgets(new Date('2026-10-09T00:00:00Z'))").agenda.some(e=>e.fecha==='2026-10-08'));
  }finally{
    if(zonaOriginal===undefined)delete process.env.TZ;
    else process.env.TZ=zonaOriginal;
  }
}

console.log('\n=== Qué widgets hay ===');
{
  const w=leer('ios/App/GradeHubWidgets/GradeHubWidgets.swift');
  const paquete=w.slice(w.indexOf('struct GradeHubWidgets: WidgetBundle'));
  chk('quedan hoy, próxima evaluación, promedio, pendientes, próxima clase, hoy en la u, la Actividad y la calculadora',
    ['HoyWidget()','ProximaEvaluacionWidget()','PromedioGeneralWidget()','PendientesWidget()','ProximaClaseWidget()','ActividadPruebaWidget()','HoyEnLaUWidget()','CalculadoraNotasControl()'].every(x=>paquete.includes(x)));
  chk('«Estadísticas» se fusionó con Promedio general (rango y lo que más te exige)',!/EstadisticasWidget|ElegirEstadistica/.test(w)&&/PUEDE QUEDAR ENTRE/.test(w)&&/Lo que más te exige/.test(w));
  const familias=k=>{const i=w.indexOf('kind: "'+k+'"');return w.slice(i,w.indexOf('supportedFamilies',i)+200);};
  chk('los widgets del semestre tienen tamaño grande para iPad',['proxima-evaluacion','promedio-general','proxima-clase','hoy-en-la-u'].every(k=>/\.systemLarge/.test(familias(k))));
  chk('el promedio en el bloqueo es privado',/accessoryCircularCapacity[\s\S]{0,200}/.test(w)&&/Text\(nota\(p\.oficial\)\)\.monospacedDigit\(\)\.privacySensitive\(\)/.test(w));
  chk('el widget no escribe una nota mínima propia: usa la de la escala',!/"1\.0"/.test(w));
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
