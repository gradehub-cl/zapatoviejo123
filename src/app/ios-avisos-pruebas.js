// ─── AVISOS ANTES DE UNA EVALUACIÓN (app iOS, #645) ─────────────────────────
// Versión sin servidor. Para cada evaluación pendiente CON HORA, tres avisos
// (Lucas, 15-11: menos y más útiles, sin agobiar): la noche anterior con la
// hora, la sala y lo que necesitas; 15 minutos antes, caminar a la sala; y al
// terminar, «¿cómo te fue?». La Actividad en Vivo acompaña desde 6 horas antes.
// Es opt-in y vale por dispositivo: la preferencia no entra a S ni a la nube.
// Sin hora solo va el de la noche anterior (2026-12-22): antes no sonaba nada, y
// la mayoría anota el día de la prueba mucho antes de saber la hora.
const CLAVE_AVISOS_PRUEBAS='gradehub_avisos_pruebas';
const DURACION_PRUEBA_MIN=120;
// iOS guarda hasta 64 notificaciones pendientes por app, y las tomas de ramos
// (tomas-ramos.js) usan hasta 12: con 60 acá, una toma podía quedar sin aviso.
const AVISOS_PRUEBA_MAX=50;
// Se programan solo al abrir la app: con 14 días, quien la dejaba tres semanas
// llegaba a la prueba sin aviso. El tope de arriba deja las más próximas.
const DIAS_AVISOS_PRUEBA=60;
// Pasado este plazo el aviso no dice cuánto necesitas: es lo que se sabía al
// programarlo, y para entonces puede haber notas puestas en otro dispositivo.
const DIAS_NECESITAS_AVISO=14;
function pluginNotificaciones(){
  // Los avisos son notificaciones locales: no dependen de los widgets, así
  // que también corren en Android.
  if(!enAppNativa())return null;
  const cap=window.Capacitor;
  return cap&&cap.Plugins&&cap.Plugins.LocalNotifications||null;
}
function avisosPruebasDisponibles(){return !!pluginNotificaciones();}
function avisosPruebasActivos(){try{return localStorage.getItem(CLAVE_AVISOS_PRUEBAS)==='1';}catch(e){return false;}}
function fechaHoraLocal(fecha,hora){
  const f=/^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha||''),h=/^(\d{1,2}):(\d{2})$/.exec(hora||'');
  return f&&h?new Date(+f[1],+f[2]-1,+f[3],+h[1],+h[2]):null;
}
function horaDe(d){return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;}
// Si la prueba cae dentro de una clase de ese ramo (mismo día y hora), lo
// más probable es que sea en esa sala y que dure lo que dura la clase: una
// interrogación en horario de cátedra. Si no calza con ninguna clase (un
// examen en otro horario), no se adivina la sala: queda «tu sala». La sala
// que la persona anotó en la evaluación manda sobre la de la clase.
const LETRA_DIA_PRUEBA=['D','L','M','W','J','V','S'];
function claseDeLaPrueba(ramo,inicio){
  if(typeof copiarHorario!=='function')return null;
  const dia=LETRA_DIA_PRUEBA[inicio.getDay()],min=inicio.getHours()*60+inicio.getMinutes();
  const enMin=h=>{const m=/^(\d{1,2}):(\d{2})$/.exec(h||'');return m?+m[1]*60+ +m[2]:null;};
  return copiarHorario(ramo&&ramo.horario).find(b=>{
    const ini=enMin(b.inicio),fin=enMin(b.fin);
    return b.dias.includes(dia)&&ini!=null&&fin!=null&&min>=ini&&min<fin;
  })||null;
}
function pruebasConHora(ahora,dias){
  ahora=ahora||new Date();
  const limite=ahora.getTime()+dias*864e5;
  return agendaEvents().filter(e=>e.pending&&e.hora).map(e=>{
    const inicio=fechaHoraLocal(e.fecha,e.hora);
    if(!inicio)return null;
    const clase=claseDeLaPrueba(e.ramo,inicio),finClase=clase?fechaHoraLocal(e.fecha,clase.fin):null;
    return {clave:[e.ramo.id,e.cat.id,e.nota?e.nota.id:'',e.fecha].join('|'),ramoId:e.ramo.id,ramo:e.ramo.nombre,necesitas:textoNecesitasPrueba(e.ramo),
      sigla:(typeof siglaDeRamo==='function'?siglaDeRamo(e.ramo):null)||null,color:e.ramo.color||null,
      evaluacion:nombreEventoAgenda(e)||e.cat.nombre,sala:e.sala||clase&&clase.sala||null,
      entrega:esEntregaConHora(e,inicio),
      inicio,fin:finClase&&finClase>inicio?finClase:new Date(inicio.getTime()+DURACION_PRUEBA_MIN*6e4)};
  }).filter(p=>p&&p.fin.getTime()>ahora.getTime()&&p.inicio.getTime()<=limite);
}
// Las pendientes con día y sin hora, desde mañana. No tienen inicio ni término:
// sirven para el aviso de la víspera, no para la Actividad en Vivo.
function pruebasSinHora(ahora,dias){
  ahora=ahora||new Date();
  const limite=ahora.getTime()+dias*864e5;
  return agendaEvents().filter(e=>e.pending&&!fechaHoraLocal(e.fecha,e.hora)).map(e=>{
    const dia=fechaHoraLocal(e.fecha,'12:00');
    return dia&&{clave:[e.ramo.id,e.cat.id,e.nota?e.nota.id:'',e.fecha].join('|'),ramoId:e.ramo.id,ramo:e.ramo.nombre,
      necesitas:textoNecesitasPrueba(e.ramo),evaluacion:nombreEventoAgenda(e)||e.cat.nombre,entrega:nombreDeEntrega(e),inicio:dia,sinHora:true};
  }).filter(p=>p&&p.inicio.getTime()>ahora.getTime()&&p.inicio.getTime()<=limite);
}
// Una tarea o un informe con hora (casi siempre las 23:59 que trae Canvas) no
// se rinde en una sala: es una entrega. Antes recibía «Camina a tu sala» a las
// 23:44 y «¿Cómo te fue?» a las 2 de la mañana. Se reconoce por el nombre o por
// la hora: nadie rinde una prueba presencial antes de las 7 ni después de las 21.
const RE_ENTREGA_AVISO=/^(tareas?|entregas?|informes?|proyectos?|ensayos?|reportes?|t\s*\d)\b/;
function nombreDeEntrega(e){
  const nombres=[e.nota&&e.nota.nombre,e.cat&&e.cat.nombre].filter(Boolean)
    .map(n=>(typeof normName==='function'?normName(n):String(n).toLowerCase()).replace(/[^a-z0-9 ]/g,' ').trim());
  return nombres.some(n=>RE_ENTREGA_AVISO.test(n));
}
function esEntregaConHora(e,inicio){
  const h=inicio.getHours();
  return nombreDeEntrega(e)||h>=21||h<7;
}
// Nada de avisos de madrugada: de 23:00 a 7:00 no suena ninguno que no sea el
// de partir a la prueba misma.
function horaTranquila(d){const h=d.getHours();return h>=7&&h<23;}
function idAvisoPrueba(clave,fase){
  let h=5381;for(const c of clave)h=((h*33)^c.charCodeAt(0))>>>0;
  return (h%200000000)*4+fase+1;
}
// Lo que necesitas para aprobar el ramo, en una frase corta. Sin dato, o si ya
// no alcanza, no se dice nada: el aviso no es el lugar para una mala noticia.
function textoNecesitasPrueba(r){
  let v=null;try{v=notaNecesariaParaAprobar(r).valor;}catch(e){}
  if(!Number.isFinite(v)||v>escalaNotas().max)return null;
  return v<=escalaNotas().min?'Vas aprobando':'Necesitas '+nfNecesaria(v);
}
// Los textos. Tono de compañero (AGENTS.md); los decide Lucas.
function avisosDePrueba(p,ahora){
  const hora=p.sinHora?null:horaDe(p.inicio),limite=(ahora||new Date()).getTime();
  // El día al que «pertenece»: una entrega a las 0:00 del jueves es del miércoles.
  const dia=new Date(p.entrega&&p.inicio.getHours()<7?p.inicio.getTime()-7*36e5:p.inicio.getTime());
  const nocheAntes=new Date(dia);nocheAntes.setDate(nocheAntes.getDate()-1);nocheAntes.setHours(20,0,0,0);
  const url=destino=>`cl.gradehub.app://${destino}/${p.ramoId}`;
  let fases;
  if(p.sinHora){
    fases=[[0,nocheAntes,`${p.entrega?'Mañana vence':'Mañana'}: ${p.evaluacion} de ${p.ramo}`,
      [p.necesitas,p.entrega?null:'Anota la hora y te avisamos 15 minutos antes'].filter(Boolean).join(' · ')||'Sin hora anotada']];
  }else if(p.entrega){
    const aLas=hora==='0:00'?'A medianoche':'A las '+hora,tresAntes=new Date(p.inicio.getTime()-3*36e5);
    fases=[
      [0,nocheAntes,`Mañana vence: ${p.evaluacion} de ${p.ramo}`,[aLas,p.necesitas].filter(Boolean).join(' · ')],
      horaTranquila(tresAntes)&&tresAntes.toDateString()===dia.toDateString()
        ?[1,tresAntes,`Hoy vence ${p.evaluacion}`,`${p.ramo}, ${aLas.toLowerCase()}.`]:null,
    ];
  }else{
    const sala=textoSalaEvaluacion(p.sala),lugar=!sala?'tu sala':/^Sala /.test(sala)?'la sala '+sala.slice(5):sala;
    fases=[
      [0,nocheAntes,`Mañana: ${p.evaluacion} de ${p.ramo}`,[hora,sala||null,p.necesitas].filter(Boolean).join(' · ')],
      [1,new Date(p.inicio.getTime()-15*6e4),`Camina a ${lugar}`,`${p.evaluacion} de ${p.ramo} a las ${hora}.`],
      horaTranquila(p.fin)?[3,p.fin,`¿Cómo te fue en ${p.evaluacion}?`,'Toca para contarlo y ver cómo quedas.','simular']:null,
    ];
  }
  return fases.filter(Boolean).map(([fase,at,titulo,cuerpo,destino])=>({id:idAvisoPrueba(p.clave,fase),fase,at,titulo,cuerpo,url:url(destino||'ramo'),
    ramo:p.ramo,evaluacion:p.evaluacion,hora})).filter(a=>a.at.getTime()>limite);
}
// Tres evaluaciones el mismo día eran tres avisos juntos a las 20:00. Se
// juntan en uno que las nombra en orden y abre la Agenda.
function juntarVisperas(lista){
  const grupos=new Map();
  lista.forEach(a=>{if(a.fase!==0)return;const k=a.at.getTime();if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(a);});
  const fuera=new Set();
  const juntas=[...grupos.values()].filter(g=>g.length>1).map(g=>{
    g.forEach(a=>fuera.add(a));
    return {id:g[0].id,fase:0,at:g[0].at,titulo:`Mañana tienes ${g.length} evaluaciones`,
      cuerpo:g.map(a=>`${a.hora?a.hora+' ':''}${a.evaluacion} de ${a.ramo}`).join(' · '),url:'cl.gradehub.app://agenda'};
  });
  return lista.filter(a=>!fuera.has(a)).concat(juntas).sort((a,b)=>a.at-b.at);
}
// ─── TU SEMANA, LOS DOMINGOS (Lucas, 2026-12-24) ─────────────────────────────
// Un aviso a las 19:00 con lo que se rinde o vence de lunes a domingo. Se prende
// aparte, en Ajustes, y viene apagado. No insiste: sin evaluaciones esa semana no
// llega, no se ofrece en otra pantalla y, si nadie abre la app en cuatro
// domingos, se acaba. Con los otros avisos prendidos, una semana con evaluaciones
// solo el lunes ya la dice el de la víspera, una hora después.
const CLAVE_AVISO_SEMANA='gradehub_aviso_semana',SEMANAS_AVISO=4,HORA_AVISO_SEMANA=19;
function avisoSemanaActivo(){try{return localStorage.getItem(CLAVE_AVISO_SEMANA)==='1';}catch(e){return false;}}
function avisosDeSemana(ahora,conVispera){
  ahora=ahora||new Date();
  const iso=d=>isoOf(d.getFullYear(),d.getMonth(),d.getDate()),mas=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,HORA_AVISO_SEMANA);
  const eventos=agendaEvents().filter(e=>e.pending),avisos=[];
  for(let i=0,domingo=mas(ahora,(7-ahora.getDay())%7);i<SEMANAS_AVISO;i++,domingo=mas(domingo,7)){
    if(domingo<=ahora)continue;
    const lunes=iso(mas(domingo,1)),fin=iso(mas(domingo,7)),lista=eventos.filter(e=>e.fecha>=lunes&&e.fecha<=fin),n=lista.length;
    if(!n||conVispera&&lista.every(e=>e.fecha===lunes))continue;
    const frase=e=>`${nombreEventoAgenda(e)||e.cat.nombre} de ${e.ramo.nombre} el ${TOMAS_DIAS[new Date(e.fecha+'T12:00:00').getDay()]}`;
    const partes=lista.slice(0,n>3?2:3).map(frase);if(n>3)partes.push(`${n-2} más`);
    avisos.push({id:idAvisoPrueba('semana|'+lunes,2),fase:2,at:domingo,titulo:`Tu semana: ${n===1?'1 evaluación':n+' evaluaciones'}`,
      cuerpo:(partes.length>1?partes.slice(0,-1).join(', ')+' y '+partes.at(-1):partes[0])+'.',url:'cl.gradehub.app://agenda'});
  }
  return avisos;
}
// Android 12+ pide permiso aparte para alarmas a la hora exacta («Alarmas y
// recordatorios»). Sin él, Android puede atrasar un aviso hasta una hora, y el
// plugin abre esa pantalla del sistema cada vez que programa una alarma exacta
// (o sea, con cada nota guardada). Por eso se pide una vez, al activar los
// avisos, y después se programa exacta solo si la persona la permitió.
async function alarmaExactaPermitida(ln){
  if(enAppIOS()||typeof ln.checkExactNotificationSetting!=='function')return true;
  try{const r=await ln.checkExactNotificationSetting();return !!r&&r.exact_alarm==='granted';}catch(e){return false;}
}
// De a una: cada guardado reprograma, y dos a la vez se cruzaban. La que partió
// antes, con la fecha vieja, podía programar después de que la otra cancelara.
let _avisosPruebasCola=Promise.resolve();
function enColaAvisosPruebas(tarea){
  const turno=_avisosPruebasCola.then(tarea);
  _avisosPruebasCola=turno.catch(()=>{});
  return turno;
}
function programarAvisosPruebas(ahora){return enColaAvisosPruebas(()=>reprogramarAvisosPruebas(ahora));}
// Al salir de la cuenta: ni evaluaciones ni tomas de ramos de quien se fue.
function cancelarAvisosCuenta(){
  const ln=pluginNotificaciones();if(!ln)return Promise.resolve();
  if(typeof _tomasFirmaAvisos!=='undefined')_tomasFirmaAvisos=null;
  return enColaAvisosPruebas(async()=>{
    const r=await ln.getPending();
    const ids=((r&&r.notifications)||[]).filter(n=>n&&n.extra&&(n.extra.gradehub==='prueba'||n.extra.gradehub==='toma')).map(n=>({id:n.id}));
    if(ids.length)await ln.cancel({notifications:ids});
  }).catch(()=>{});
}
async function reprogramarAvisosPruebas(ahora){
  if(esCuentaProfesor())return 0;
  const ln=pluginNotificaciones();if(!ln)return 0;
  try{
    const pendientes=await ln.getPending();
    const nuestras=((pendientes&&pendientes.notifications)||[]).filter(n=>n&&n.extra&&n.extra.gradehub==='prueba');
    if(nuestras.length)await ln.cancel({notifications:nuestras.map(n=>({id:n.id}))});
    const pruebas=avisosPruebasActivos(),semana=avisoSemanaActivo();
    if(!pruebas&&!semana||!S.onboardingDone)return 0;
    const permiso=await ln.checkPermissions();
    if(!permiso||permiso.display!=='granted')return 0;
    // pruebasConHora viene en orden de fecha y hora, así que la víspera junta
    // las evaluaciones en el orden del día; las sin hora, al final.
    const lejos=(ahora||new Date()).getTime()+DIAS_NECESITAS_AVISO*864e5;
    const semanas=semana?avisosDeSemana(ahora,pruebas):[];
    const lista=!pruebas?[]:juntarVisperas(pruebasConHora(ahora,DIAS_AVISOS_PRUEBA).concat(pruebasSinHora(ahora,DIAS_AVISOS_PRUEBA))
      .flatMap(p=>avisosDePrueba(p.inicio.getTime()>lejos?{...p,necesitas:null}:p,ahora)))
      .slice(0,AVISOS_PRUEBA_MAX-semanas.length);
    // isExactNotification y allowWhileIdle son de Android (iOS no los lee):
    // allowWhileIdle despierta al teléfono aunque esté en reposo.
    const exacta=lista.length?await alarmaExactaPermitida(ln):true;
    // El del domingo no necesita la hora exacta: no pide ese permiso en Android.
    const todos=lista.concat(semanas);
    if(todos.length)await ln.schedule({notifications:todos.map(a=>({id:a.id,title:globalThis.GH_TEXTO_PAIS?.(a.titulo)??a.titulo,body:globalThis.GH_TEXTO_PAIS?.(a.cuerpo)??a.cuerpo,
      schedule:{at:a.at,allowWhileIdle:true},isExactNotification:exacta&&a.fase!==2,extra:{gradehub:'prueba',url:a.url}}))});
    return todos.length;
  }catch(e){return 0;}
}
// Los avisos solo se activaban desde Ajustes, donde casi nadie entra. Se
// ofrecen una vez en la Agenda, cuando ya hay algo que avisar: el permiso del
// sistema se pide recién al tocar «Activar avisos». «Ahora no» vale para siempre
// en este dispositivo; en Ajustes siguen estando.
const CLAVE_OFERTA_AVISOS='gradehub_avisos_oferta';
function ofertaAvisosHTML(){
  if(!avisosPruebasDisponibles()||avisosPruebasActivos()||esCuentaProfesor())return '';
  try{if(localStorage.getItem(CLAVE_OFERTA_AVISOS)==='no')return '';}catch(e){return '';}
  return `<section class="programa-inicio avisos-oferta" aria-labelledby="avisos-oferta-titulo">
    <svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>
    <div class="programa-inicio-texto">
      <h2 id="avisos-oferta-titulo">¿Te avisamos antes de cada evaluación?</h2>
      <p>La noche anterior y, si anotaste la hora, también ese día.</p>
      <button type="button" class="programa-inicio-subir" data-agenda-action="activar-avisos">Activar avisos</button>
    </div>
    <button type="button" class="programa-inicio-cerrar" data-agenda-action="descartar-avisos" aria-label="Ahora no: avisos de evaluaciones"></button>
  </section>`;
}
function descartarOfertaAvisos(){
  try{localStorage.setItem(CLAVE_OFERTA_AVISOS,'no');}catch(e){}
  track('avisos_oferta',{accion:'ahora_no'});
  renderAgenda();
}
async function activarAvisosDesdeAgenda(){
  track('avisos_oferta',{accion:'activar'});
  const listo=avisosPruebasActivos()||await alternarAvisosPruebas();
  // Si negó el permiso, el sistema ya no vuelve a preguntar: repetir la oferta
  // no serviría de nada.
  if(!listo)try{localStorage.setItem(CLAVE_OFERTA_AVISOS,'no');}catch(e){}
  showToast(listo?'Listo. Te avisaremos la noche anterior':'Permite las notificaciones de GradeHub en los ajustes del teléfono',!listo);
  if(currentTab==='agenda')renderAgenda();
}
// iOS mantiene viva una Actividad hasta 8 horas: 6 antes de la prueba y las 2
// que dura. Una entrega no tiene sala, ni «Suerte» ni «¿cómo te fue?»: no va. Las próximas se mandan con su hora de partida (`desde`); desde
// iOS 26 el teléfono las deja programadas y aparecen solas, con la app cerrada.
const HORAS_ACTIVIDAD_ANTES=6,ACTIVIDADES_MAX=3;
function sincronizarActividadesPrueba(ahora){
  if(esCuentaProfesor())return;
  const p=pluginWidgets();if(!p||typeof p.sincronizarActividades!=='function')return;
  ahora=ahora||new Date();
  const vigentes=avisosPruebasActivos()&&S.onboardingDone?pruebasConHora(ahora,3).filter(x=>!x.entrega).slice(0,ACTIVIDADES_MAX):[];
  try{
    const r=p.sincronizarActividades({actividades:vigentes.map(x=>({clave:x.clave,ramoId:x.ramoId,ramo:x.ramo,sigla:x.sigla,
      color:x.color,evaluacion:x.evaluacion,sala:x.sala,inicio:x.inicio.getTime(),fin:x.fin.getTime(),
      desde:x.inicio.getTime()-HORAS_ACTIVIDAD_ANTES*36e5}))});
    if(r&&typeof r.catch==='function')r.catch(()=>{});
  }catch(e){}
}
// "¿Cómo te fue?" se responde tocando la Actividad en Vivo, con la app cerrada:
// el iPhone lo deja en el App Group y acá se recoge. Es una sensación, no una
// nota: vive solo en este dispositivo (fuera de S y de la nube) y sirve para
// abrir el simulador con una nota de partida que la persona cambia si quiere.
const CLAVE_SENSACIONES='gradehub_sensaciones';
// Las mismas notas que mueve la sombra (NOTA_SOMBRA_SENSACION): «Normal» es el 4,0.
const SENSACIONES=[
  {valor:1,texto:'Muy mal',nota:'2,0'},{valor:2,texto:'Mal',nota:'3,0'},{valor:3,texto:'Normal',nota:'4,0'},
  {valor:4,texto:'Bien',nota:'5,0'},{valor:5,texto:'Muy bien',nota:'6,0'}];
// La nota de partida de una sensación en la escala de la cuenta, con la misma
// regla que la sombra: «Bien» es un 5,0 de 1 a 7 y un 67 de 0 a 100. En la
// escala común devuelve la nota fija tal cual.
function notaDeSensacion(s){
  const e=escalaNotas(),v=parseNota(s.nota);
  if(e.min===1&&e.max===7)return v;
  const f=1/e.paso;
  return Math.round((e.min+(v-1)*(e.max-e.min)/6)*f)/f;
}
function sensacionesGuardadas(){
  try{const o=JSON.parse(localStorage.getItem(CLAVE_SENSACIONES)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{};}
  catch(e){return {};}
}
async function recogerSensaciones(){
  const p=pluginWidgets();if(!p||typeof p.leerSensaciones!=='function')return 0;
  try{
    const r=await p.leerSensaciones();
    const nuevas=(r&&Array.isArray(r.sensaciones)?r.sensaciones:[])
      .filter(x=>x&&typeof x.clave==='string'&&SENSACIONES.some(s=>s.valor===x.valor));
    if(!nuevas.length)return 0;
    const todas=sensacionesGuardadas(),limite=Date.now()-30*864e5;
    nuevas.forEach(x=>{
      const [ramoId,catId]=x.clave.split('|');
      const r=S.ramos.find(y=>y.id===ramoId),cat=r&&(r.categorias||[]).find(c=>c.id===catId);
      todas[x.clave]={valor:x.valor,fecha:Number(x.fecha)||Date.now(),previas:cat?notasConValor(cat).map(n=>n.id):[]};
      track('sensacion_respondida');
    });
    Object.keys(todas).forEach(k=>{if(!(todas[k].fecha>limite))delete todas[k];});
    try{localStorage.setItem(CLAVE_SENSACIONES,JSON.stringify(todas));}catch(e){}
    return nuevas.length;
  }catch(e){return 0;}
}
// La sensación más reciente de este ramo cuya evaluación sigue sin nota.
function sensacionPendiente(r,ahora){
  const todas=sensacionesGuardadas(),hace=(ahora||Date.now())-3*864e5;
  return Object.entries(todas).map(([clave,x])=>{
    const [ramoId,catId]=clave.split('|');
    const cat=ramoId===r.id&&(r.categorias||[]).find(c=>c.id===catId);
    const s=SENSACIONES.find(y=>y.valor===x.valor);
    return cat&&s&&x.fecha>hace&&!simCatLlena(cat)?{cat,s,fecha:x.fecha}:null;
  }).filter(Boolean).sort((a,b)=>b.fecha-a.fecha)[0]||null;
}
function precargarSensacion(r){
  const x=sensacionPendiente(r);if(!x)return null;
  const inp=document.getElementById('sim-in-'+x.cat.id);if(!inp)return null;
  const propia=notaHabitual(x.s.valor);
  const partida=fmtNota(notaDeSensacion(x.s));
  inp.value=propia?propia.texto:partida;simAddNota(x.cat.id);
  const intro=document.querySelector('.sim-intro');
  if(intro)intro.textContent=propia
    ?`Dijiste que ${x.cat.nombre} te fue ${x.s.texto.toLowerCase()}: partimos con un ${propia.texto}, lo que sueles sacarte cuando dices eso. Cámbialo si quieres.`
    :`Dijiste que ${x.cat.nombre} te fue ${x.s.texto.toLowerCase()}: partimos con un ${partida}. Cámbialo si quieres.`;
  track('simulador_precargado',{propia:!!propia});
  return x;
}
