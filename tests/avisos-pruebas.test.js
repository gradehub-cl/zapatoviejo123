// Avisos antes de una evaluación (app iOS, #645), versión sin servidor:
// notificaciones locales por fase y la Actividad en Vivo dentro de las 8 horas
// previas. Opt-in por dispositivo. En la web no corre nada. Todo sintético.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function contexto(nativa,{permiso='granted'}={}){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
  const ids={};const porId=id=>ids[id]||(ids[id]=el());
  const almacen=new Map();
  const reg={programadas:[],canceladas:[],actividades:[],pendientes:[],pidioPermiso:0,sensaciones:[]};
  const window={addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,
    registerPlugin:()=>({guardarResumen:()=>Promise.resolve(),borrarResumen:()=>Promise.resolve(),
      sincronizarActividades:o=>{reg.actividades.push(o.actividades);return Promise.resolve();},
      leerSensaciones:()=>{const s=reg.sensaciones.splice(0);return Promise.resolve({sensaciones:s});}}),
    Plugins:{LocalNotifications:{
      getPending:async()=>({notifications:reg.pendientes}),
      cancel:async o=>{reg.canceladas.push(...o.notifications.map(n=>n.id));reg.pendientes=reg.pendientes.filter(n=>!o.notifications.some(x=>x.id===n.id));},
      checkPermissions:async()=>({display:permiso}),
      requestPermissions:async()=>{reg.pidioPermiso++;return {display:permiso};},
      schedule:async o=>{reg.programadas.push(...o.notifications);reg.pendientes.push(...o.notifications);},
    }}};
  const ctx={window,document:{getElementById:porId,createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
    navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout:f=>{f();return 1;},clearTimeout(){},console,URL};
  vm.createContext(ctx);
  vm.runInContext(['data.js','engine.js','app.js','herramientas.js'].map(leer).join('\n'),ctx);
  const run=c=>vm.runInContext(c,ctx);
  run(`syncToCloud=function(){};track=function(){};S.tenant='uc';S.onboardingDone=true;S.ramos=normalize({ramos:[
    {id:'a',nombre:'Cálculo Sintético',color:'#7F77DD',gates:[],categorias:[
      {id:'i2',nombre:'Interrogación 2',peso:30,fecha:'2026-10-07',hora:'17:30',notas:[]},
      {id:'sin',nombre:'Tarea sin hora',peso:20,fecha:'2026-10-07',notas:[]},
      {id:'ex',nombre:'Examen',peso:50,fecha:'2026-10-20',hora:'08:20',notas:[]}]},
    {id:'b',nombre:'Física Sintética',color:'#1D9E75',gates:[],categorias:[
      {id:'c1',nombre:'Control 1',peso:50,fecha:'2026-10-01',hora:'10:00',notas:[]},
      {id:'c2',nombre:'Control 2',peso:50,fecha:'2026-10-07',hora:'12:00',notas:[{id:'y',valor:5}]}]}
  ]}).ramos;`);
  return {run,reg,porId,almacen};
}
const AHORA='new Date(2026,9,7,12,0)';

console.log('=== Qué evaluaciones cuentan ===');
const a=contexto(true);
const lista=a.run(`pruebasConHora(${AHORA},14).map(p=>p.evaluacion+'@'+p.inicio.getHours()+':'+p.inicio.getMinutes()+'-'+p.fin.getHours())`);
chk('solo las pendientes con hora, desde ahora y dentro de 14 días',lista.join()==='Interrogación 2@17:30-19,Examen@8:20-10');
chk('una sin hora no entra acá (no hay inicio ni término)',!lista.some(x=>/Tarea sin hora/.test(x)));
chk('lo que ya pasó o ya tiene nota no cuenta',!lista.some(x=>/Control/.test(x)));

console.log('\n=== El nombre de la evaluación es el de la Agenda ===');
{
  const c=contexto(true);
  c.run(`S.ramos=normalize({ramos:[{id:'k',nombre:'Química Sintética',color:'#000',gates:[],categorias:[
    {id:'ctl',nombre:'Controles',peso:100,slots:3,directNota:true,notas:[{id:'n2',slot:1,nombre:'Controles 2',fecha:'2026-10-09',hora:'10:00'}]}]}]}).ramos;`);
  const p=c.run(`pruebasConHora(${AHORA},14).find(p=>p.ramoId==='k')`);
  chk('la evaluación se llama «Control 2», como en la Agenda',!!p&&p.evaluacion==='Control 2');
  const t=p?c.run(`avisosDePrueba(pruebasConHora(${AHORA},14).find(p=>p.ramoId==='k'),${AHORA}).map(x=>x.titulo)`):[];
  chk('el aviso de la víspera dice «Mañana: Control 2 de …»',t[0]==='Mañana: Control 2 de Química Sintética');
  chk('la clave del aviso no cambia (sigue con los ids)',!!p&&p.clave==='k|ctl|n2|2026-10-09');
}

console.log('\n=== Los avisos de cada fase ===');
// Lucas, 15-11: menos y más útiles. La noche anterior (hora, sala y lo que
// necesitas), 15 minutos antes (caminar a la sala) y al terminar (cómo te fue).
const DIA_ANTES='new Date(2026,9,6,12,0)';
const avisos=a.run(`avisosDePrueba(pruebasConHora(${DIA_ANTES},14)[0],${DIA_ANTES}).map(x=>({d:x.at.getDate(),h:x.at.getHours()+':'+String(x.at.getMinutes()).padStart(2,'0'),t:x.titulo,c:x.cuerpo,u:x.url,id:x.id}))`);
chk('la noche anterior a las 20:00, 15 minutos antes y al terminar',avisos.map(x=>x.d+' '+x.h).join()==='6 20:00,7 17:15,7 19:30');
chk('la noche anterior dice qué es, a qué hora y lo que necesitas',/^Mañana: Interrogación 2 de Cálculo Sintético$/.test(avisos[0].t)&&/^17:30 · (Necesitas \d,\d|Vas aprobando)$/.test(avisos[0].c));
chk('después: caminar a la sala y cómo te fue (sin repaso ni agua)',/^Camina a tu sala$/.test(avisos[1].t)&&/^¿Cómo te fue en Interrogación 2\?$/.test(avisos[2].t)&&!avisos.some(x=>/agua|baño|repaso/i.test(x.t)));
chk('"cómo te fue" abre el simulador del ramo; el resto, el ramo',avisos[2].u==='cl.gradehub.app://simular/a'&&avisos[0].u==='cl.gradehub.app://ramo/a');
chk('los identificadores son estables y distintos',new Set(avisos.map(x=>x.id)).size===3&&avisos.every(x=>Number.isInteger(x.id)&&x.id>0&&x.id<2**31));
chk('lo que ya pasó no se programa',a.run(`avisosDePrueba(pruebasConHora(${AHORA},14)[0],new Date(2026,9,7,17,16)).length`)===1);
const caminar=(extra='')=>a.run(`avisosDePrueba({...pruebasConHora(${AHORA},14)[0]${extra}},${AHORA}).find(x=>/^Camina/.test(x.titulo)).titulo`);
chk('con sala, dice cuál',caminar(",sala:'B12'")==='Camina a la sala B12');
// La prueba cae dentro de una clase del ramo: toma su sala y su término.
a.run(`S.ramos[0].horario=copiarHorario([{dias:['W'],inicio:'17:30',fin:'18:40',tipo:'Cátedra',sala:'K201'}]);`);
const conClase=a.run(`(p=>p.sala+'|'+p.fin.getHours()+':'+p.fin.getMinutes())(pruebasConHora(${AHORA},14)[0])`);
chk('si la prueba cae en una clase del ramo, toma su sala y su hora de término',conClase==='K201|18:40');
chk('y el aviso de caminar nombra esa sala',caminar()==='Camina a la sala K201');
a.run(`S.ramos[0].horario=copiarHorario([{dias:['J'],inicio:'17:30',fin:'18:40',tipo:'Cátedra',sala:'K201'}]);`);
chk('si no calza con ninguna clase (otro día), no se adivina la sala',a.run(`pruebasConHora(${AHORA},14)[0].sala`)===null);
a.run(`S.ramos[0].horario=[];`);
// «¿Cómo te fue?» mueve la nota sombra de esa evaluación: Normal = 4,0.
a.almacen.set('gradehub_sensaciones',JSON.stringify({'a|i2||2026-10-07':{valor:4,fecha:Date.now()}}));
a.run(`sesionNotasSombra={estado:null,ramos:new Map()};`);
const sombra=a.run(`(()=>{const r=S.ramos[0],m=notasSombraDelRamo(r);const p=m&&m.pendientes.find(q=>q.catId==='i2');return p?m.fijas.get(p.clave):null;})()`);
chk('«Bien» deja la sombra de esa evaluación en 5,0',sombra===5);
a.almacen.set('gradehub_sensaciones',JSON.stringify({'a|i2||2026-10-07':{valor:3,fecha:Date.now()}}));
a.run(`sesionNotasSombra={estado:null,ramos:new Map()};`);
chk('«Normal» la deja en 4,0',a.run(`(()=>{const r=S.ramos[0],m=notasSombraDelRamo(r);const p=m.pendientes.find(q=>q.catId==='i2');return m.fijas.get(p.clave);})()`)===4);
a.almacen.set('gradehub_sensaciones',JSON.stringify({'a|i2||2026-10-07':{valor:1,fecha:Date.now()}}));
a.run(`sesionNotasSombra={estado:null,ramos:new Map()};`);
chk('«Muy mal» la deja en 2,0',a.run(`(()=>{const r=S.ramos[0],m=notasSombraDelRamo(r);const p=m.pendientes.find(q=>q.catId==='i2');return m.fijas.get(p.clave);})()`)===2);
chk('la sensación no entra a S',!JSON.stringify(a.run('S')).includes('sensacion'));
a.almacen.delete('gradehub_sensaciones');a.run(`sesionNotasSombra={estado:null,ramos:new Map()};`);

console.log('\n=== Entregas, madrugada y vísperas juntas ===');
{
  const c=contexto(true);
  c.run(`S.ramos=normalize({ramos:[
    {id:'e',nombre:'Economía Sintética',color:'#000',gates:[],categorias:[
      {id:'t1',nombre:'Tarea 1',peso:20,fecha:'2026-10-09',hora:'23:59',notas:[]},
      {id:'inf',nombre:'Informe final',peso:30,fecha:'2026-10-12',hora:'08:00',notas:[]},
      {id:'med',nombre:'Control nocturno',peso:10,fecha:'2026-10-14',hora:'00:00',notas:[]},
      {id:'tarde',nombre:'Interrogación 1',peso:40,fecha:'2026-10-15',hora:'20:00',notas:[]}]},
    {id:'f',nombre:'Física Sintética',color:'#111',gates:[],categorias:[
      {id:'c1',nombre:'Control 1',peso:50,fecha:'2026-10-09',hora:'10:00',notas:[]},
      {id:'c2',nombre:'Control 2',peso:50,fecha:'2026-10-09',hora:'15:30',notas:[]}]}]}).ramos;`);
  const ver=(id)=>c.run(`(p=>avisosDePrueba(p,${AHORA}).map(x=>x.at.getDate()+' '+horaDe(x.at)+' '+x.titulo+' | '+x.cuerpo))(pruebasConHora(${AHORA},14).find(p=>p.clave.split('|')[1]==='${id}'))`);
  const t1=ver('t1');
  chk('una tarea a las 23:59 es una entrega: sin «Camina a tu sala» ni «¿Cómo te fue?»',t1.length===2&&!t1.some(x=>/Camina|Cómo te fue/.test(x)));
  chk('la víspera dice «Mañana vence» y el mismo día avisa 3 horas antes',/^8 20:00 Mañana vence: Tarea 1 de Economía Sintética \| A las 23:59/.test(t1[0])&&t1[1]==='9 20:59 Hoy vence Tarea 1 | Economía Sintética, a las 23:59.');
  const inf=ver('inf');
  chk('un informe a las 8:00 es entrega por el nombre y no suena a las 5 de la mañana',inf.length===1&&/^11 20:00 Mañana vence: Informe final/.test(inf[0]));
  const med=ver('med');
  chk('una entrega a medianoche es del día anterior: la víspera es dos noches antes y dice «A medianoche»',/^12 20:00 Mañana vence: Control nocturno de Economía Sintética \| A medianoche/.test(med[0])&&/^13 21:00 Hoy vence/.test(med[1]));
  const tarde=ver('tarde');
  chk('una prueba que termina a las 22:00 todavía pregunta «¿Cómo te fue?»',tarde.some(x=>/Cómo te fue/.test(x)));
  c.run(`S.ramos[0].categorias[3].hora='21:30';`);
  chk('a las 21:30 se trata como entrega: nada de caminar a la sala a esa hora',!ver('tarde').some(x=>/Camina/.test(x)));
  const juntas=c.run(`juntarVisperas(pruebasConHora(${AHORA},14).flatMap(p=>avisosDePrueba(p,${AHORA}))).filter(x=>x.at.getDate()===8&&x.at.getHours()===20)`);
  chk('tres evaluaciones el mismo día: un solo aviso la víspera',juntas.length===1&&juntas[0].titulo==='Mañana tienes 3 evaluaciones');
  chk('las nombra en orden de hora y abre la Agenda',juntas[0].cuerpo==='10:00 Control 1 de Física Sintética · 15:30 Control 2 de Física Sintética · 23:59 Tarea 1 de Economía Sintética'&&juntas[0].url==='cl.gradehub.app://agenda');
  const unaSola=c.run(`juntarVisperas(pruebasConHora(${AHORA},14).flatMap(p=>avisosDePrueba(p,${AHORA}))).filter(x=>x.fase===0&&x.at.getDate()===11)`);
  chk('un día con una sola evaluación conserva su aviso de siempre',unaSola.length===1&&/^Mañana vence: Informe final/.test(unaSola[0].titulo));
  c.run(`S.ramos[0].categorias[3].hora='20:00';localStorage.setItem('gradehub_avisos_pruebas','1');`);
  c.run(`sincronizarActividadesPrueba(${AHORA})`);
  chk('una entrega no abre una Actividad en Vivo',c.reg.actividades.pop().map(x=>x.evaluacion).join()==='Control 1,Control 2');
  chk('deja espacio para los avisos de las tomas de ramos (64 en iOS)',c.run('AVISOS_PRUEBA_MAX')+12<=64);
}

console.log('\n=== Sin hora: solo la noche anterior ===');
{
  const c=contexto(true);
  c.run(`S.ramos=normalize({ramos:[{id:'s',nombre:'Química Sintética',color:'#000',gates:[],categorias:[
    {id:'p',nombre:'Prueba 1',peso:30,fecha:'2026-10-09',notas:[]},
    {id:'t',nombre:'Tarea 2',peso:20,fecha:'2026-10-12',notas:[]},
    {id:'h',nombre:'Prueba 2',peso:20,fecha:'2026-10-07',notas:[]},
    {id:'z',nombre:'Examen',peso:30,fecha:'2026-11-20',notas:[]}]}]}).ramos;`);
  const ver=()=>c.run(`juntarVisperas(pruebasConHora(${AHORA},60).concat(pruebasSinHora(${AHORA},60)).flatMap(p=>avisosDePrueba(p,${AHORA}))).map(x=>x.at.getDate()+' '+horaDe(x.at)+' '+x.titulo+' | '+x.cuerpo)`);
  const v=ver();
  chk('una prueba sin hora avisa una vez, la noche anterior a las 20:00',v.filter(x=>/Prueba 1/.test(x)).length===1&&/^8 20:00 Mañana: Prueba 1 de Química Sintética \| .*Anota la hora/.test(v[0]));
  chk('una tarea sin hora dice «Mañana vence» y no pide la hora',v.some(x=>/^11 20:00 Mañana vence: Tarea 2/.test(x)&&!/Anota la hora/.test(x)));
  chk('la de hoy ya no avisa',!v.some(x=>/Prueba 2/.test(x)));
  c.run(`S.ramos[0].categorias.push({id:'q',nombre:'Control',peso:0,fecha:'2026-10-09',hora:'10:00',notas:[]})`);
  const j=ver().filter(x=>/^8 20:00/.test(x));
  chk('con otra del mismo día van juntas, la sin hora al final',j.length===1&&/Mañana tienes 2 evaluaciones \| 10:00 Control de Química Sintética · Prueba 1 de Química Sintética$/.test(j[0]));
}

console.log('\n=== Oferta en la Agenda ===');
{
  const c=contexto(true);
  chk('en la app, sin activar, se ofrece',/Activar avisos/.test(c.run('ofertaAvisosHTML()')));
  c.almacen.set('gradehub_avisos_pruebas','1');
  chk('ya activos, no',c.run('ofertaAvisosHTML()')==='');
  c.almacen.delete('gradehub_avisos_pruebas');
  c.run('renderAgenda=()=>{};descartarOfertaAvisos()');
  chk('«Ahora no» no vuelve a preguntar',c.run('ofertaAvisosHTML()')==='');
  chk('en la web no aparece',contexto(false).run('ofertaAvisosHTML()')==='');
}

console.log('\n=== Tu semana, los domingos ===');
const semana=c=>c.run(`avisosDeSemana(${AHORA}).map(x=>x.at.getDate()+'/'+(x.at.getMonth()+1)+' '+horaDe(x.at)+' '+x.titulo+' | '+x.cuerpo)`);
{
  // Miércoles 7-10. Domingos: 11, 18, 25 de octubre y 1 de noviembre.
  const c=contexto(true);
  chk('dice lo de lunes a domingo, con su día, y no manda nada en semanas vacías',semana(c).join()==='18/10 19:00 Tu semana: 1 evaluación | Examen de Cálculo Sintético el martes.');
  const con=f=>{c.run(`S.ramos=normalize({ramos:[{id:'s',nombre:'Química Sintética',color:'#000',gates:[],categorias:${JSON.stringify(f.map((fecha,i)=>({id:'e'+i,nombre:'Prueba '+(i+1),peso:20,fecha,notas:[]})))}}]}).ramos`);return semana(c);};
  chk('dos: «y»; el domingo siguiente también cuenta, este no',con(['2026-10-11','2026-10-12','2026-10-18']).join()==='11/10 19:00 Tu semana: 2 evaluaciones | Prueba 2 de Química Sintética el lunes y Prueba 3 de Química Sintética el domingo.');
  chk('con cinco nombra dos y cuenta el resto',/Tu semana: 5 evaluaciones \| Prueba 1 .* el lunes, Prueba 2 .* el martes y 3 más\.$/.test(con(['2026-10-12','2026-10-13','2026-10-14','2026-10-15','2026-10-16'])[0]));
  chk('sin abrir la app, se acaba a los cuatro domingos',con(['2026-10-13','2026-10-20','2026-10-27','2026-11-03','2026-11-10']).length===4);
  con(['2026-10-12']);
  chk('solo el lunes y con los otros avisos prendidos: basta el de la víspera',c.run(`avisosDeSemana(${AHORA},true).length`)===0&&c.run(`avisosDeSemana(${AHORA},false).length`)===1);
  con(['2026-10-13']);
  chk('un domingo antes de las 19:00 alcanza a salir; después, no',c.run('avisosDeSemana(new Date(2026,9,11,18,59)).length')===1&&c.run('avisosDeSemana(new Date(2026,9,11,19,0)).length')===0);
}

console.log('\n=== Opt-in: sin activar no se programa nada ===');
(async()=>{
  {
    const c=contexto(true);
    chk('el de los domingos viene apagado',c.run('avisoSemanaActivo()')===false);
    chk('prenderlo pide el permiso y programa solo ese',(await c.run('alternarAvisoSemana()'))===true&&c.reg.pidioPermiso===1&&!c.almacen.has('gradehub_avisos_pruebas'));
    c.reg.programadas.length=0;await c.run(`programarAvisosPruebas(${AHORA})`);
    chk('va sin alarma exacta y abre la Agenda',c.reg.programadas.length===1&&c.reg.programadas[0].isExactNotification===false&&c.reg.programadas[0].extra.url==='cl.gradehub.app://agenda');
    c.almacen.set('gradehub_avisos_pruebas','1');await c.run(`programarAvisosPruebas(${AHORA})`);
    const ids=c.reg.pendientes.map(n=>n.id);
    chk('convive con los de cada evaluación sin repetir identificadores',ids.length===6&&new Set(ids).size===6);
    await c.run('alternarAvisoSemana()');c.reg.programadas.length=0;await c.run(`programarAvisosPruebas(${AHORA})`);
    chk('apagarlo saca solo el de los domingos',!c.almacen.has('gradehub_aviso_semana')&&c.reg.pendientes.length===5&&!c.reg.pendientes.some(n=>/^Tu semana/.test(n.title)));
    c.almacen.set('gradehub_aviso_semana','1');await c.run('cancelarAvisosCuenta()');
    chk('al salir de la cuenta también se va',c.reg.pendientes.length===0);
    const no=contexto(true,{permiso:'denied'});
    chk('sin permiso no queda prendido',(await no.run('alternarAvisoSemana()'))===false&&!no.almacen.has('gradehub_aviso_semana')&&no.porId('s-aviso-semana').checked===false);
    chk('en la web no hace nada',(await contexto(false).run('alternarAvisoSemana()'))===false);
  }
  await a.run(`programarAvisosPruebas(${AHORA})`);
  chk('sin activar, cero avisos',a.reg.programadas.length===0);
  a.run(`sincronizarActividadesPrueba(${AHORA})`);
  chk('y ninguna Actividad en Vivo',a.reg.actividades.pop().length===0);
  chk('el botón aparece solo en la app',a.run('avisosPruebasDisponibles()')===true);

  console.log('\n=== Activar ===');
  await a.run('alternarAvisosPruebas()');
  chk('pide el permiso en ese momento',a.reg.pidioPermiso===1);
  chk('queda activo solo en este dispositivo, fuera de S',a.almacen.get('gradehub_avisos_pruebas')==='1'&&!/avisos/.test(a.run('JSON.stringify(S)')));
  a.reg.programadas.length=0;a.reg.actividades.length=0;
  await a.run(`programarAvisosPruebas(${AHORA})`);
  chk('programa los avisos de las dos evaluaciones (2 de hoy, porque la noche anterior ya pasó, y 3 del examen)',a.reg.programadas.length===5);
  {
    // Dos guardados seguidos: la última versión manda y no queda la fecha vieja.
    const c=contexto(true);c.almacen.set('gradehub_avisos_pruebas','1');
    const p1=c.run(`programarAvisosPruebas(${AHORA})`);
    c.run(`S.ramos[0].categorias[2].fecha='2026-10-22'`);
    await Promise.all([p1,c.run(`programarAvisosPruebas(${AHORA})`)]);
    const ids=c.reg.pendientes.map(n=>n.id);
    chk('dos reprogramaciones a la vez no se cruzan ni dejan la fecha vieja',ids.length===5&&new Set(ids).size===5&&!c.reg.pendientes.some(n=>n.schedule.at.getDate()===20));
    c.run(`S.ramos[0].categorias[2].fecha='2026-11-20'`);
    await c.run(`programarAvisosPruebas(${AHORA})`);
    const lejos=c.reg.pendientes.find(n=>/^Mañana: Examen/.test(n.title));
    chk('una a seis semanas ya queda programada, sin una nota necesaria que puede quedar vieja',!!lejos&&lejos.body==='8:20');
    c.reg.pendientes.push({id:900000001,extra:{gradehub:'toma'}},{id:7,extra:{}});
    await c.run('cancelarAvisosCuenta()');
    chk('al salir de la cuenta se van evaluaciones y tomas, nada más',c.reg.pendientes.map(n=>n.id).join()==='7');
  }
  chk('cada aviso va marcado como de GradeHub',a.reg.programadas.every(n=>n.extra.gradehub==='prueba'&&/^cl\.gradehub\.app:\/\//.test(n.extra.url)));
  const antes=a.reg.programadas.length;
  await a.run(`programarAvisosPruebas(${AHORA})`);
  chk('reprogramar no duplica: cancela los anteriores',a.reg.canceladas.length>=antes&&a.reg.pendientes.length===5);
  a.run(`sincronizarActividadesPrueba(${AHORA})`);
  const act=a.reg.actividades.pop();
  chk('manda las de los próximos 3 días, no las lejanas',act.length===1&&act[0].evaluacion==='Interrogación 2');
  chk('cada una con su hora de partida: 6 horas antes, para que iOS la programe',act[0].inicio-act[0].desde===6*36e5);
  chk('no lleva notas, solo qué evaluación, dónde y cuándo',!('necesitas' in act[0])&&typeof act[0].inicio==='number'&&act[0].fin-act[0].inicio===120*6e4);
  a.run(`S.ramos[1].categorias.push({id:'c3',nombre:'Control 3',peso:0,fecha:'2026-10-08',hora:'09:00',notas:[]},{id:'c4',nombre:'Control 4',peso:0,fecha:'2026-10-09',hora:'09:00',notas:[]},{id:'c5',nombre:'Control 5',peso:0,fecha:'2026-10-09',hora:'15:00',notas:[]})`);
  a.run(`sincronizarActividadesPrueba(${AHORA})`);
  chk('como mucho 3 a la vez',a.reg.actividades.pop().map(x=>x.evaluacion).join()==='Interrogación 2,Control 3,Control 4');
  a.run(`S.ramos[1].categorias.splice(2)`);

  console.log('\n=== "¿Cómo te fue?" desde la Actividad ===');
  a.reg.sensaciones.push({clave:'a|i2||2026-10-07',valor:4,fecha:Date.now()},{clave:'x',valor:9,fecha:Date.now()});
  chk('recoge lo respondido con la app cerrada y descarta lo inválido',(await a.run('recogerSensaciones()'))===1);
  chk('queda solo en este dispositivo, fuera de S',/"a\|i2\|\|2026-10-07":\{"valor":4/.test(a.almacen.get('gradehub_sensaciones'))&&!/sensaci/.test(a.run('JSON.stringify(S)')));
  chk('la usa en la evaluación de ese ramo que sigue sin nota',a.run(`(x=>x&&x.cat.id+':'+x.s.nota)(sensacionPendiente(S.ramos[0]))`)==='i2:5,0'&&a.run('sensacionPendiente(S.ramos[1])')===null);
  chk('una sensación vieja ya no precarga nada',a.run(`sensacionPendiente(S.ramos[0],Date.now()+4*864e5)`)===null);
  chk('el simulador parte con esa nota de partida',/precargarSensacion\(r\)/.test((leer('app.js')+leer('herramientas.js')))&&a.run(`SENSACIONES.map(s=>s.texto).join()`)==='Muy mal,Mal,Normal,Bien,Muy bien');
  console.log('\n=== Tu olfato ===');
  chk('sin nota todavía, no hay nada que revelar',a.run('revisarOlfato().length')===0);
  a.run(`S.ramos[0].categorias[0].notas.push({id:'g1',nombre:'Interrogación 2',valor:6.4})`);
  const rev=a.run('revisarOlfato().map(x=>x.resultado+"|"+textoRevelacion(x))');
  chk('al llegar la nota se junta con lo que dijiste',rev.length===1&&/^pesimista\|Dijiste que Interrogación 2 te fue bien y te sacaste un 6,4: fuiste pesimista\.$/.test(rev[0]));
  chk('la sensación se consume y el par queda en este dispositivo',a.run('sensacionPendiente(S.ramos[0])')===null&&/"valor":4,"nota":6.4/.test(a.almacen.get('gradehub_olfato')));
  chk('con una sola vez no hay costumbre',a.run('notaHabitual(4)')===null);
  a.run(`localStorage.setItem('gradehub_olfato',JSON.stringify([...olfatoGuardado(),{valor:4,nota:5.8,fecha:1},{valor:2,nota:4.6,fecha:2}]))`);
  chk('con dos, el simulador parte con lo que sueles sacarte',a.run('notaHabitual(4).texto')==='6,1');
  const o=a.run('resumenOlfato()');
  chk('con tres pruebas hay veredicto',o.pares===3&&o.veredicto==='pesimista'&&o.filas.map(f=>f.s.texto).join()==='Mal,Bien');
  chk('una nota que llega a otra evaluación no cuenta',(()=>{a.run(`localStorage.setItem('gradehub_sensaciones',JSON.stringify({'b|c2||2026-10-07':{valor:3,fecha:Date.now(),previas:['y']}}))`);return a.run('revisarOlfato().length')===0;})());
  chk('"Tu olfato" está en Estadísticas solo en la app',a.run('ordenSecciones().includes("olfato")')===true&&/piezas\.olfato=/.test(leer('render-main.js')));
  chk('se mide lo que engancha: responder, precargar, revelar y apagar',['sensacion_respondida','simulador_precargado','olfato_revelado','avisos_pruebas_desactivados'].every(e=>(leer('app.js')+leer('herramientas.js')).includes(`track('${e}'`)));

  console.log('\n=== Tu olfato en otra escala ===');
  const u=contexto(true);
  const sens=v=>u.run(`localStorage.setItem('gradehub_sensaciones',JSON.stringify({'a|i2||2026-10-07':{valor:${v},fecha:Date.now(),previas:[]}}));localStorage.removeItem('gradehub_olfato')`);
  const revelar=n=>{u.run(`S.ramos[0].categorias[0].notas=[{id:'g1',nombre:'Interrogación 2',valor:${n}}]`);return u.run('revisarOlfato().map(x=>x.resultado+"|"+textoRevelacion(x))')[0];};
  sens(4);
  chk('en la UC la nota se dice como se escribió: 6,75, no 6,8',revelar(6.75)==='pesimista|Dijiste que Interrogación 2 te fue bien y te sacaste un 6,75: fuiste pesimista.');
  u.run(`S.tenant='usm'`);
  sens(4);u.run(`S.ramos[0].categorias[0].notas=[]`);
  u.run(`precargarSensacion(S.ramos[0])`);
  chk('en la USM el simulador parte con un 67, no con un 5,0',u.porId('sim-in-i2').value==='67');
  sens(4);
  chk('en la USM «Bien» y un 68 es acierto, dicho como se escribió',revelar(68)==='acierto|Dijiste que Interrogación 2 te fue bien y te sacaste un 68: le achuntaste.');
  sens(4);
  chk('en la USM «Bien» y un 95 es ser pesimista',/^pesimista\|.*te sacaste un 95: fuiste pesimista\.$/.test(revelar(95)));
  sens(3);
  chk('en la USM «Normal» (50) y un 30 es ser optimista',/^optimista\|/.test(revelar(30)));
  u.run(`localStorage.setItem('gradehub_olfato',JSON.stringify([{valor:4,nota:68,fecha:1},{valor:4,nota:73,fecha:2},{valor:2,nota:30,fecha:3}]))`);
  const ou=u.run('resumenOlfato()');
  chk('en la USM lo habitual va en puntos enteros y el veredicto en esa escala',u.run('notaHabitual(4).texto')==='71'&&ou.filas.find(f=>f.s.valor===2).h.texto==='30'&&ou.veredicto==='acierto');

  chk('al volver a la app se recoge',/addListener\('resume',\(\)=>recogerSensaciones\(\)\)/.test(leer('app-session.js')));

  console.log('\n=== Desactivar y cerrar sesión ===');
  await a.run('alternarAvisosPruebas()');
  chk('desactivar cancela todo',a.reg.pendientes.length===0&&!a.almacen.has('gradehub_avisos_pruebas'));
  await a.run('alternarAvisosPruebas()');
  await a.run(`programarAvisosPruebas(${AHORA})`);
  a.run('borrarResumenWidgets()');
  await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));
  chk('cerrar sesión termina las Actividades y cancela los avisos',a.reg.actividades.pop().length===0&&a.reg.pendientes.length===0);

  console.log('\n=== Sin permiso ===');
  const b=contexto(true,{permiso:'denied'});
  await b.run('alternarAvisosPruebas()');
  chk('no se activa y dice dónde permitirlo',!b.almacen.has('gradehub_avisos_pruebas')&&/Ajustes del iPhone/.test(b.porId('s-avisos-estado').textContent));

  console.log('\n=== En la web no hay nada de esto ===');
  const w=contexto(false);
  chk('sin plugin de notificaciones',w.run('avisosPruebasDisponibles()')===false);
  chk('ni "Tu olfato" en Estadísticas',w.run('ordenSecciones().includes("olfato")')===false);
  chk('activar no hace nada',(await w.run('alternarAvisosPruebas()'))===false&&!w.almacen.has('gradehub_avisos_pruebas'));
  chk('Ajustes solo muestra la opción si hay notificaciones (la app)',/\$\{avisosPruebasDisponibles\(\)\?`[\s\S]{0,200}Avisos antes de tus evaluaciones/.test((leer('app.js')+leer('herramientas.js'))));

  console.log('\n=== Tocar el aviso ===');
  a.run(`globalThis.__abierto=[];openRamo=id=>__abierto.push('ramo:'+id);openSimuladorModal=()=>__abierto.push('simulador');`);
  chk('"cómo te fue" abre el ramo y su simulador',a.run(`abrirEnlaceWidget('cl.gradehub.app://simular/a')`)===true&&a.run('__abierto.join()')==='ramo:a,simulador');
  chk('app-session escucha los toques en los avisos de GradeHub',/localNotificationActionPerformed[\s\S]{0,200}gradehub==='prueba'/.test(leer('app-session.js')));

  console.log('\n=== Lado nativo ===');
  const plugin=leer('ios/App/App/WidgetsPlugin.swift'),widgets=leer('ios/App/GradeHubWidgets/GradeHubWidgets.swift');
  chk('el plugin inicia y termina Actividades en Vivo',/sincronizarActividades/.test(plugin)&&/Activity\.request/.test(plugin)&&/\.end\(/.test(plugin));
  chk('la extensión dibuja la Actividad y la isla dinámica',/ActivityConfiguration\(for: ActividadPruebaAtributos\.self\)/.test(widgets)&&/DynamicIsland/.test(widgets));
  chk('al empezar la prueba pasa a "Suerte" sola',/isStale/.test(widgets)&&/staleDate: e\.inicio > Date\(\) \? e\.inicio/.test(plugin));
  chk('la app declara que usa Actividades en Vivo',/NSSupportsLiveActivities/.test(leer('ios/App/App/Info.plist')));
  chk('desde iOS 26 se programa sola a su hora, con la app cerrada',/#available\(iOS 26\.0, \*\)[\s\S]{0,700}start: desde/.test(plugin));
  chk('el riel de fases y los botones de "¿cómo te fue?" en la pantalla de bloqueo',/struct RielFases/.test(widgets)&&/Button\(intent: ResponderSensacion/.test(widgets));
  const compartido=leer('ios/App/Shared/ActividadPrueba.swift');
  chk('responder corre sin abrir la app y no vuelve a aparecer',/LiveActivityIntent/.test(compartido)&&/respondidas/.test(compartido)&&/Sensacion\.respondidas\(\)/.test(plugin)&&/leerSensaciones/.test(plugin));
  chk('si cambia la hora de una que ya está en pantalla, se actualiza',/a\.content\.state\.inicio != estado\.inicio[\s\S]{0,200}await a\.update\(Self\.contenido\(estado\)\)/.test(plugin));
  chk('una programada que cambió de hora se termina y se vuelve a pedir',/esProgramada\(a\) \{ await a\.end\(nil, dismissalPolicy: \.immediate\)/.test(plugin)&&/activityState == \.pending/.test(plugin));
  chk('el modelo compartido está en los dos targets',(leer('ios/App/App.xcodeproj/project.pbxproj').match(/ActividadPrueba\.swift in Sources \*\/ = /g)||[]).length===2);

  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
