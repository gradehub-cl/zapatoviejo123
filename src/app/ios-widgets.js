// ─── WIDGETS DE LA APP iOS (#634) ──────────────────────────────────────────
// Los widgets no calculan: la app arma un resumen con las mismas funciones que
// usa la interfaz (notaFinalOficial, nivelRamo, notaNecesaria, nfNecesaria) y
// lo entrega al lado nativo, que lo guarda para que los widgets lo muestren.
// En la web (fuera de la app) no hay plugin y nada de esto corre.
const WIDGETS_VERSION=1;
// Cuánto necesitas en ESTA evaluación para ir con 4 después de rendirla: lo
// ya evaluado más ella, sin suponer nada de lo que viene después (decisión de
// Lucas, 2026-10-08). Si es la última del ramo, es la nota para cerrarlo con 4.
// Se calcula con el motor de siempre (ramoAvg, compuertas, aprobación del ramo)
// sobre una copia con la nota hipotética; nada de esto toca S.
function ramoConNotaHipotetica(r,e,x){
  const copia=JSON.parse(JSON.stringify(r));
  const cat=(copia.categorias||[]).find(k=>k.id===e.cat.id);if(!cat)return null;
  cat.notas=Array.isArray(cat.notas)?cat.notas:[];
  if(e.nota){
    const n=cat.notas.find(k=>k.id===e.nota.id);if(!n)return null;
    n.valor=x;return copia;
  }
  if(Number.isInteger(cat.slots)&&cat.slots>1){
    // Un evento de la categoría cubre sus casillas que no tienen fecha propia.
    for(let i=0;i<cat.slots;i++){
      const n=cat.notas.find(nota=>nota.slot===i);
      if(n?.fecha||typeof n?.valor==='number')continue;
      if(n)n.valor=x;
      else cat.notas.push({id:'hipotetica'+i,nombre:cat.nombre,peso:1,valor:x,slot:i});
    }
    return copia;
  }
  if(cat.notas.some(n=>typeof n.valor==='number'))return null;
  cat.notas.push({id:'hipotetica',nombre:cat.nombre,peso:1,valor:x});
  return copia;
}
// Lo pendiente que NO viene después de esta evaluación (con fecha anterior o
// igual, o sin fecha) también recibe la nota hipotética. «Sin suponer nada de
// lo que viene después» daba por hecho que lo anterior ya tenía nota: con la
// Tarea 3 sin anotar y la participación sin fecha, el widget decía 1,1 para el
// examen y la app 1,5 (Lucas, 2026-12-09). Nunca mostrar menos de lo que hace
// falta. Devuelve null si no había nada así que llenar.
function conPendientesNoPosteriores(r,e,x){
  const evento=e.nota?.fecha?e.nota:e.cat;
  const antes=(cat,nota)=>{
    const pendiente=nota?.fecha?nota:cat;
    if(!pendiente.fecha||!evento.fecha)return true;
    if(pendiente.fecha!==evento.fecha)return pendiente.fecha<evento.fecha;
    // Sin una hora conocida no podemos afirmar que venga después.
    return !pendiente.hora||!evento.hora||pendiente.hora<=evento.hora;
  };
  let toco=false;
  (r.categorias||[]).forEach(c=>{
    if(categoriaEximida(r,c)||!(Number(c.peso)>0))return;
    c.notas=Array.isArray(c.notas)?c.notas:[];
    if(Number.isInteger(c.slots)&&c.slots>1){
      for(let i=0;i<c.slots;i++){
        const n=c.notas.find(k=>k.slot===i);
        if(n&&typeof n.valor==='number')continue;
        if(!antes(c,n))continue;
        if(n)n.valor=x;else c.notas.push({id:'hipotetica-'+c.id+'-'+i,nombre:c.nombre,peso:1,valor:x,slot:i});
        toco=true;
      }
      return;
    }
    if(c.notas.some(n=>typeof n.valor==='number'))return;
    const vacias=c.notas.filter(n=>antes(c,n));
    if(c.notas.length){vacias.forEach(n=>{n.valor=x;toco=true;});return;}
    if(!antes(c))return;
    c.notas.push({id:'hipotetica-'+c.id,nombre:c.nombre,peso:1,valor:x});toco=true;
  });
  // El porcentaje que falta agregar no tiene fecha: tampoco se sabe que venga después.
  const completo=calculoRamo.conPesoSinDeclarar(r,x);
  if(completo!==r){r.categorias=completo.categorias;toco=true;}
  return toco?r:null;
}
// `ramosContexto` son los ramos donde buscar el vinculado (el laboratorio de
// Dinámica); sin él, los de la persona. El panel del profesor pasa los del alumno.
// Busca en la escala de la cuenta, de a su paso: décimas de 1,0 a 7,0 o puntos
// enteros de 0 a 100 en la USM. Antes buscaba siempre entre 1 y 7, y en la USM
// un ramo al que le bastaba un 50 salía «sola no alcanza».
function notaParaIrConCuatro(e,ramosContexto){
  // Con una nota sin porcentaje por ubicar, la cifra podría pedir de menos.
  if(notasPorUbicar(e.ramo).length||sueltasDelVinculado(e.ramo,ramosContexto))return null;
  const s=escalaNotas(),pasos=Math.round((s.max-s.min)/s.paso),decimales=s.paso<1?1:0;
  const nota=i=>Math.round((s.min+i*s.paso)*10)/10;
  const buscar=armar=>{
    const aprueba=i=>{
      const r=armar(nota(i));if(!r)return null;
      const v=ramoAvg(r,undefined,ramosContexto);return v===null?null:notaAprobadaRamo(r,v);
    };
    const conMinima=aprueba(0),conMaxima=aprueba(pasos);
    if(conMinima===null||conMaxima===null)return null;
    if(conMinima)return {margen:true};
    if(!conMaxima)return {inalcanzable:true};
    let bajo=0,alto=pasos;
    while(alto-bajo>1){const m=(bajo+alto)>>1;if(aprueba(m))alto=m;else bajo=m;}
    return {nota:nota(alto).toFixed(decimales)};
  };
  const sola=buscar(x=>ramoConNotaHipotetica(e.ramo,e,x));
  if(!sola)return null;
  // Si había pendientes anteriores o sin fecha, se busca también con ellos en
  // la misma nota y se queda la exigencia mayor: nunca una nota menor.
  const hipotetica=ramoConNotaHipotetica(e.ramo,e,s.min);
  if(!hipotetica||!conPendientesNoPosteriores(hipotetica,e,s.min))return sola;
  const conResto=buscar(x=>{const r=ramoConNotaHipotetica(e.ramo,e,x);return r&&conPendientesNoPosteriores(r,e,x);});
  if(!conResto)return sola;
  const rango=m=>m.inalcanzable?Infinity:m.margen?-Infinity:Number(m.nota);
  return rango(conResto)>rango(sola)?conResto:sola;
}
// Lo que hay que hacer, en orden de urgencia (#639): lo de hoy o mañana, mandar
// a recorregir, lo que ya pasó sin nota y lo que no tiene fecha. Se deriva de
// lo que ya existe y no guarda nada. `ahora` se inyecta en los tests.
function pendientes(ahora){
  ahora=ahora||new Date();
  const manana=sumarDiasAgenda(fechaHorarioChile(ahora),1);
  // El mismo nombre que usa la Agenda para cada casilla.
  const item=(tipo,ramo,cat,nota,fecha,hora)=>({tipo,ramo,cat,nota:nota||null,fecha:fecha||null,hora:hora||null,
    nombre:(nota&&nombreNotaCasilla(ramo,cat,nota))||cat.nombre});
  const fechadas=agendaEvents().filter(e=>e.pending&&e.fecha<=manana)
    .map(e=>({...e,estadoAgenda:estadoEventoAgenda(e,undefined,ahora)}));
  return [
    ...fechadas.filter(e=>e.estadoAgenda==='por_venir').map(e=>item('hoy',e.ramo,e.cat,e.nota,e.fecha,e.hora)),
    ...recorreccionesPendientes().map(x=>item('recorregir',x.ramo,x.cat,x.nota,x.plazo&&x.plazo.fecha)),
    ...fechadas.filter(e=>e.estadoAgenda!=='por_venir').map(e=>item('sin-nota',e.ramo,e.cat,e.nota,e.fecha,e.hora)),
    ...agendaSinFecha().map(x=>item('sin-fecha',x.ramo,x.cat)),
  ];
}
// Lo que pide un ramo en lo pendiente, redondeado hacia arriba (nunca menos de
// lo que hace falta). Si redondeado ya pasa la máxima, no alcanza: null. Antes
// un 7,03 salía «7,1», una nota que no existe.
function necesitaEnEscala(n){
  const e=escalaNotas();if(n===null||n===undefined||isNaN(n))return null;
  const d=nfNecesariaDato(Math.max(e.min,n));
  return Number(d)>e.max+1e-9?null:d;
}
function resumenParaWidgets(ahora){
  ahora=ahora||new Date();
  const hoy=fechaHorarioChile(ahora);
  const sigla=r=>(typeof siglaDeRamo==='function'?siglaDeRamo(r):null)||null;
  const g=gpa(S.ramos);
  const ramos=S.ramos.map(r=>{
    const v=ramoAvg(r);
    return {id:r.id,nombre:r.nombre,color:r.color||null,promedio:calculoRamo.notaFinalOficial(v,r),// El color con que se ve en Inicio: cerrado con 4,3 ya aprobó, no va «al borde».
      nivel:v===null?null:colorClassRamo(r,v)};
  });
  // Lo de hoy o mañana no va: el widget lo saca de la agenda, que sabe la hora.
  const tareas=pendientes(ahora).filter(p=>p.tipo!=='hoy').slice(0,12).map(p=>({tipo:p.tipo,ramoId:p.ramo.id,ramo:p.ramo.nombre,
    sigla:sigla(p.ramo),color:p.ramo.color||null,evaluacion:p.nombre,fecha:p.fecha}));
  // Las mismas cifras de Estadísticas (renderStats). Van con PUNTO (`…Dato`):
  // los widgets Swift las leen con Locale en_US_POSIX; la coma es solo de pantalla.
  const proy=proyeccionSemestre(S.ramos),exige=loQueFaltaPorRamo(S.ramos)[0];
  const estadisticas={avance:avanceEvaluaciones(S.ramos).pct,
    rango:proy&&{piso:nfDato(proy.piso),techo:nfDato(proy.techo),nivelPiso:nivelNota(proy.piso),nivelTecho:nivelNota(proy.techo)},
    exigente:exige?{ramoId:exige.ramo.id,ramo:exige.ramo.nombre,color:exige.ramo.color||null,
      necesitas:necesitaEnEscala(exige.necesita)}:null};
  const notaMinima=nfNecesariaDato(escalaNotas().min);
  // Lo de hoy que ya empezó va en `pendientes` («Falta la nota»): si también
  // fuera acá, el widget Pendientes lo mostraba dos veces.
  const agenda=agendaEvents().filter(e=>e.pending&&e.fecha>=hoy&&estadoEventoAgenda(e,undefined,ahora)==='por_venir').slice(0,8).map(e=>{
    const meta=notaParaIrConCuatro(e)||{};
    return {ramoId:e.ramo.id,ramo:e.ramo.nombre,sigla:sigla(e.ramo),color:e.ramo.color||null,
      evaluacion:nombreEventoAgenda(e)||e.cat.nombre,fecha:e.fecha,hora:e.hora||null,sala:salaVisible(e)||null,
      // El widget y Siri reciben la mínima de la cuenta cuando ya basta para aprobar.
      necesitas:meta.nota??(meta.margen?notaMinima:null),margen:!!meta.margen,inalcanzable:!!meta.inalcanzable,
      // Cuánto del ramo define, igual que en la Agenda. Si no es fijo (se descarta
      // una nota, no se sabe cuántas habrá), no va: no se inventa un porcentaje.
      parte:(p=>typeof p==='number'&&Number.isFinite(p)&&p>0?Math.round(p*10)/10:null)(pesoEventoAgenda(e))};
  });
  // Quien ya cerró el semestre no tiene próxima clase, aunque no haya archivado
  // (agenda-semana: clasesTerminadasHorario). `clasesTerminadas` le dice al
  // widget por qué está vacío, para no decir «Sin horario todavía».
  const terminadas=typeof clasesTerminadasHorario==='function'&&clasesTerminadasHorario(ahora);
  const clases=resumenHorarioClases(esCuentaProfesor()||terminadas?[]:S.ramos,ahora,r=>periodoDeRamo(r));
  // La lista trae solo ocho días: vacía en un receso no significa «sin horario».
  const conHorario=S.ramos.some(r=>copiarHorario(r.horario).length>0);
  // La escala va aparte para que los widgets dibujen barras y decimales como la
  // app (0 a 100 sin decimales en la USM). Aditivo: la versión sigue en 1.
  const esc=escalaNotas();
  return {...clases,...(terminadas?{clasesTerminadas:true}:{}),conHorario,version:WIDGETS_VERSION,actualizado:ahora.toISOString(),tenant:S.tenant||null,
    escala:{min:esc.min,max:esc.max,aprueba:esc.aprueba,paso:esc.paso},
    promedio:g===null?null:{oficial:notaFinalOficial(g),nivel:nivelNota(g)},ramos,agenda,pendientes:tareas,estadisticas,
    hoy:frasesHoyWidget(ahora,clases.clasesProximas,agenda)};
}
// Widget «Hoy»: la misma frase que sale bajo el saludo de Inicio, ya escrita para
// los días que vienen. La app no corre cuando el widget cambia de día, así que
// cada frase lleva desde cuándo vale: cada medianoche de Chile y, los próximos
// ocho días, cuando empieza o termina una clase y cuando empieza una evaluación.
// Pasado `hasta`, el widget pide abrir la app en vez de repetir algo viejo.
const HOY_WIDGET_DIAS=14,HOY_WIDGET_DIAS_SIN_RAMOS=45;
function frasesHoyWidget(ahora,clases,agenda){
  const hoy=fechaHorarioChile(ahora),ini=ahora.getTime();
  const medianoche=n=>instanteHorarioChile(sumarDiasAgenda(hoy,n),'00:00')||instanteHorarioChile(sumarDiasAgenda(hoy,n),'01:00');
  const dias=S.ramos.length?HOY_WIDGET_DIAS:HOY_WIDGET_DIAS_SIN_RAMOS,hasta=medianoche(dias);
  const cambios=[...Array.from({length:dias-1},(_,i)=>medianoche(i+1)),...(clases||[]).flatMap(c=>[c.inicioAt,c.finAt]),
    ...(agenda||[]).map(e=>e.hora&&instanteHorarioChile(e.fecha,e.hora))].filter(Boolean).map(t=>Date.parse(t)).filter(t=>t>ini&&t<Date.parse(hasta));
  const frases=[],pais=t=>globalThis.GH_TEXTO_PAIS?.(t)??t;let anterior=null;
  _hoyMetas=new Map();
  try{
    for(const t of [ini,...[...new Set(cambios)].sort((a,b)=>a-b)]){
      let x=null;try{x=lineaHoyInicio(new Date(t));}catch(e){}
      const f=x?{tipo:x.tipo,titulo:pais(x.titulo),detalle:pais(x.detalle)||null,
        enlace:'cl.gradehub.app://'+(x.ramoId?'ramo/'+x.ramoId:x.pestana==='agenda'?'agenda':x.pestana==='stats'?'estadisticas':x.hacer?'carrera':'inicio')}:{};
      const clave=JSON.stringify(f);
      if(clave!==anterior)frases.push({desde:new Date(t).toISOString(),...f});
      anterior=clave;
    }
  }finally{_hoyMetas=null;}
  return {hasta,frases};
}
let _pluginWidgets,_widgetsTimer=null,_widgetsPublicadoAt=0;
// Los widgets no se anunciaban en ninguna parte: iOS no deja ponerlos desde la
// app, así que Perfil › Widgets dice cuáles hay y cómo agregarlos.
const WIDGETS_LISTA=[['Hoy','Una prueba, tu próxima clase o cómo vas.'],['Promedio general','Tu promedio y cómo va cada ramo.'],
  ['Próxima evaluación','Qué viene y qué nota necesitas.'],['Próxima clase','A qué hora y en qué sala.'],
  ['Pendientes','Lo que tienes que hacer.'],['Hoy en la u','Qué amigos están libres ahora.']];
function abrirWidgets(){
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title" id="modal-titulo">Widgets</div>
    <p class="modal-desc">Tus notas, clases y evaluaciones en la pantalla de inicio, sin abrir la app.</p>
    <ol class="widgets-pasos">
      <li>En la pantalla de inicio, mantén el dedo en un espacio vacío hasta que los íconos se muevan.</li>
      <li>Toca <b>Editar</b>, arriba, y después <b>Agregar widget</b>. En versiones anteriores de iOS, toca el signo +.</li>
      <li>Busca <b>GradeHub</b> y elige el que quieras.</li>
    </ol>
    <p class="modal-label">Los que puedes poner</p>
    <ul class="widgets-lista">${WIDGETS_LISTA.map(([n,d])=>`<li><b>${n}</b><span>${d}</span></li>`).join('')}</ul>
    <div class="modal-btns"><button type="button" class="btn-confirm" onclick="closeModal()">Listo</button></div>`;
  openModal();track('widgets_guia');
}
function pluginWidgets(){
  if(_pluginWidgets!==undefined)return _pluginWidgets;
  const cap=typeof window!=='undefined'?window.Capacitor:null;
  // Solo el iPhone tiene widgets: en Android registerPlugin daría un objeto
  // que falla en cada llamada.
  const nativa=typeof enAppIOS==='function'?enAppIOS():!!(cap&&typeof cap.isNativePlatform==='function'&&cap.isNativePlatform());
  // La app no carga @capacitor/core (no hay build), así que no hay registerPlugin:
  // el puente nativo deja cada plugin registrado en Capacitor.Plugins.
  try{_pluginWidgets=!nativa?null:(cap.Plugins&&cap.Plugins.GradeHubWidgets)
    ||(typeof cap.registerPlugin==='function'?cap.registerPlugin('GradeHubWidgets'):null);}
  catch(e){_pluginWidgets=null;}
  return _pluginWidgets;
}
// Se agrupan los guardados seguidos (escribir varias notas) en un solo envío.
function publicarResumenWidgets(){
  // Una cuenta convertida puede dejar widgets antiguos en este iPhone.
  if(esCuentaProfesor()){borrarResumenWidgets();return;}
  // Android no tiene widgets, pero sí avisos de evaluación.
  const p=pluginWidgets();if(!p&&!pluginNotificaciones())return;
  clearTimeout(_widgetsTimer);
  _widgetsPublicadoAt=Date.now();
  _widgetsTimer=setTimeout(()=>{
    if(p)try{
      const pedido=S.onboardingDone?p.guardarResumen({json:JSON.stringify(resumenParaWidgets())}):p.borrarResumen();
      if(pedido&&typeof pedido.catch==='function')pedido.catch(()=>{});
    }catch(e){}
    // Después del aviso de "nota agregada", no encima.
    const reveladas=S.onboardingDone?revisarOlfato():[];
    if(reveladas.length)setTimeout(()=>showToast(textoRevelacion(reveladas[reveladas.length-1])),2200);
    programarAvisosPruebas();
    sincronizarActividadesPrueba();
  },400);
}
// La app queda días en segundo plano y volver a ella no guarda nada: el horario
// del widget (ocho días) se vencía y «Abre GradeHub» no lo arreglaba aunque la
// abrieras. Al volver se manda otra vez, con un mínimo de diez minutos.
const WIDGETS_REFRESCO_MS=10*6e4;
function refrescarWidgetsAlVolver(){
  if(document.visibilityState==='hidden'||!S.onboardingDone||Date.now()-_widgetsPublicadoAt<WIDGETS_REFRESCO_MS)return;
  publicarResumenWidgets();
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',refrescarWidgetsAlVolver);
// Al cerrar sesión no pueden quedar notas de esa cuenta en la pantalla de inicio.
function borrarResumenWidgets(){
  const p=pluginWidgets();
  clearTimeout(_widgetsTimer);
  if(p){
    try{const pedido=p.borrarResumen();if(pedido&&typeof pedido.catch==='function')pedido.catch(()=>{});}catch(e){}
    // Ni avisos ni tarjetas de la cuenta que salió.
    try{const r=p.sincronizarActividades({actividades:[]});if(r&&typeof r.catch==='function')r.catch(()=>{});}catch(e){}
  }
  // En Android no hay widgets, pero los avisos de la cuenta que salió igual se van.
  cancelarAvisosCuenta();
}
// Tocar un widget abre la pantalla exacta: cl.gradehub.app://ramo/<id>,
// ://agenda, ://estadisticas o ://inicio. Un ramo que ya no existe deja en Inicio.
function abrirEnlaceWidget(url){
  const m=/^cl\.gradehub\.app:\/\/(ramo|simular|agenda|estadisticas|carrera|inicio|amigos|amigo)(?:\/([A-Za-z0-9_-]{1,64}))?\/?$/.exec(String(url||''));
  // Una cuenta de profesor no tiene ramos ni widgets de estudiante.
  if(!m||!S.onboardingDone||esCuentaProfesor())return false;
  if(m[1]==='agenda'){showTab('agenda');return true;}
  // «Hoy en la u»: la pestaña Amigos, o la ficha del amigo que se tocó.
  if(m[1]==='amigos'||m[1]==='amigo'){
    if(typeof amigosVisible!=='function'||!amigosVisible()){showTab('home');return false;}
    showTab('amigos');
    if(m[1]==='amigo'&&m[2])Promise.resolve(amigosListaCache||refrescarAmigos()).then(()=>abrirAmigo(m[2]));
    return true;
  }
  if(m[1]==='estadisticas'){showTab(typeof ramosProfesActivo==='function'&&ramosProfesActivo()?'home':'stats');return true;}
  if(m[1]==='carrera'){showTab('home');if(typeof abrirPlanCarrera==='function'&&planCarreraDisponible())abrirPlanCarrera();return true;}
  if((m[1]==='ramo'||m[1]==='simular')&&S.ramos.some(r=>r.id===m[2])){
    openRamo(m[2]);
    // "¿Cómo crees que te fue?" abre el simulador del ramo.
    if(m[1]==='simular'){
      setTimeout(()=>{if(typeof openSimuladorModal==='function')openSimuladorModal();},320);
      // Si la respuesta de la Actividad llega después de abrir el simulador, se precarga igual.
      Promise.resolve(recogerSensaciones()).then(n=>{
        if(n&&currentRamoId===m[2]&&document.getElementById('sim-cats')&&!Object.values(simState).some(a=>a&&a.length))
          precargarSensacion(S.ramos.find(r=>r.id===m[2]));
      });
    }
    return true;
  }
  showTab('home');return m[1]==='inicio';
}
