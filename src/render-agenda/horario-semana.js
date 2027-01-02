// Horario de la semana dentro de la Agenda (Lucas, 2026-11-15, como la #644).
// Lee `ramo.horario` y no escribe nada: editar abre la misma hoja de la ficha
// (abrirHorarioRamo), que valida y guarda.
//
// La Agenda responde dos preguntas distintas (Lucas, 2026-11-21): qué tengo
// que rendir (Evaluaciones: la lista, con el mes si se pide) y dónde tengo que
// estar (Horario: la semana, y abajo el día que se toque). Reemplaza a
// Día | Semana | Mes (2026-11-18): el Día vive bajo la semana y el Mes, sobre
// la lista. Va también en la web; el profesor sigue con la lista ('lista').
const AGENDA_VISTAS=[['evaluaciones','Evaluaciones'],['horario','Horario']];
const CLAVE_VISTA_AGENDA='gh_agenda_vista';
// Las vistas de antes se traducen: Día y Semana eran el horario; Mes, la lista.
const VISTA_AGENDA_ANTIGUA={dia:'horario',semana:'horario',mes:'evaluaciones'};
let agendaVista=(()=>{try{const g=localStorage.getItem(CLAVE_VISTA_AGENDA),v=VISTA_AGENDA_ANTIGUA[g]||g;return AGENDA_VISTAS.some(([k])=>k===v)?v:'evaluaciones';}catch(e){return 'evaluaciones';}})();
const HORARIO_SEMANA_PX_MIN=0.9;
function vistasAgendaDisponibles(){
  return !(typeof esCuentaProfesor==='function'&&esCuentaProfesor());
}
// Pinta las pestañas y devuelve la vista que corresponde mostrar.
function pintarVistaAgenda(){
  const caja=document.getElementById('agenda-vista');
  const disponible=vistasAgendaDisponibles();
  if(disponible&&!AGENDA_VISTAS.some(([k])=>k===agendaVista))agendaVista=VISTA_AGENDA_ANTIGUA[agendaVista]||'evaluaciones';
  const vista=disponible?agendaVista:'lista';
  if(!caja)return vista;
  caja.hidden=!disponible;
  if(!disponible){caja.innerHTML='';return vista;}
  // A la derecha, la acción secundaria de la vista («Ver mes», «Editar
  // horario»): la pinta cada vista con accionVistaAgenda.
  caja.innerHTML=`<div class="agenda-vista-fila"><div class="agenda-vista" role="group" aria-label="Qué ver en la Agenda">${AGENDA_VISTAS
    .map(([k,t])=>`<button type="button" data-agenda-vista="${k}" aria-pressed="${agendaVista===k}">${t}</button>`).join('')}</div><span id="agenda-vista-accion"></span></div>`;
  caja.querySelectorAll('[data-agenda-vista]').forEach(b=>b.addEventListener('click',()=>{
    if(agendaVista===b.dataset.agendaVista)return;
    agendaVista=b.dataset.agendaVista;
    try{localStorage.setItem(CLAVE_VISTA_AGENDA,agendaVista);}catch(e){}
    renderAgenda();
    document.querySelector(`#agenda-vista [data-agenda-vista="${agendaVista}"]`)?.focus();
  }));
  return vista;
}
// Pone (o quita) el botón de la derecha de las pestañas y lo enlaza.
function accionVistaAgenda(html,alTocar){
  const caja=document.getElementById('agenda-vista-accion');if(!caja)return;
  caja.innerHTML=html||'';
  const b=caja.querySelector&&caja.querySelector('button');
  if(b&&alTocar)b.addEventListener('click',alTocar);
}
const minutosHorario=h=>{const [a,b]=h.split(':').map(Number);return a*60+b;};
// Las clases de la semana que parte en `lunes`, por día, con su carril si se
// topan. `clase` trae lo de ESE día (clasesDeFechaHorario): hora, sala y si va,
// con los cambios de un solo día ya aplicados.
// Quien ya cerró el semestre (vio su Wrapped o archivó al cierre: la misma
// señal que apaga «quién está libre» en grupos) no tiene clases por delante,
// aunque los ramos sigan cargados hasta marzo. Desde hoy, la semana no las
// pinta; las semanas pasadas se ven como fueron.
function clasesTerminadasHorario(ahora=new Date()){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return false;
  // El cierre de 2026-2 no apaga las clases de los ramos de 2027-1 ya cargados:
  // esas parten en su fecha (fechaEnPeriodoClases). Y los de 2026-2 que siguen
  // sin archivar en marzo ya terminaron.
  const ramos=ordenPeriodo(S.periodoRamos),hoy=ordenPeriodo(codigoPeriodo(semester()));
  if(ramos!==null&&ramos!==hoy)return ramos<hoy;
  // Semestre terminado según lo que hizo o la fecha oficial de su universidad.
  if(momentoSemestre(ahora)==='terminado')return true;
  // Sin cierre propio manda el calendario, el mismo que usa Amigos: el 24 de
  // diciembre la Agenda mostraba clases «hoy» y Amigos decía que ya terminaron.
  try{return typeof sinClasesAmigos==='function'&&sinClasesAmigos(ahora);}catch(e){return false;}
}
// En una semana que ya pasó sus clases sí se ven: ahí el aviso se contradice.
function avisoSinClasesHTML(ultimo,ahora){
  return ultimo>=isoHoyAgenda(ahora)&&clasesTerminadasHorario(ahora)?'<p class="horario-terminadas">Se terminaron las clases. Tu horario vuelve el próximo semestre.</p>':'';
}
function bloquesSemanaHorario(ramos,lunes,ahora=new Date()){
  const porDia=new Map(),desde=clasesTerminadasHorario(ahora)?isoHoyAgenda(ahora):null;
  DIAS_HORARIO.forEach(([d],i)=>(desde&&sumarDiasAgenda(lunes,i)>=desde?[]:clasesDeFechaHorario(ramosConClasesEn(ramos,sumarDiasAgenda(lunes,i),r=>periodoDeRamo(r)),sumarDiasAgenda(lunes,i))).forEach(c=>{
    if(!porDia.has(d))porDia.set(d,[]);
    porDia.get(d).push({ramo:c.ramo,bloque:c.bloque,clase:c,ini:minutosHorario(c.inicio),fin:minutosHorario(c.fin)});
  }));
  porDia.forEach(lista=>{
    lista.sort((a,b)=>a.ini-b.ini||a.fin-b.fin||String(a.ramo.nombre).localeCompare(String(b.ramo.nombre)));
    asignarCarrilesSemana(lista);
  });
  return porDia;
}
// Recibe los bloques de un día ordenados por inicio y les pone `carril` y
// `carriles`. Sirve para las clases y para las evaluaciones.
function asignarCarrilesSemana(lista){
  // Grupos que se topan: cada clase toma el primer carril libre y todas las
  // del grupo dividen el ancho por igual.
  let grupo=[],finGrupo=-1;
  const cerrar=()=>{const n=Math.max(...grupo.map(x=>x.carril))+1;grupo.forEach(x=>{x.carriles=n;});grupo=[];};
  lista.forEach(x=>{
    if(grupo.length&&x.ini>=finGrupo)cerrar();
    const ocupados=new Set(grupo.filter(o=>o.fin>x.ini).map(o=>o.carril));
    let c=0;while(ocupados.has(c))c++;
    x.carril=c;grupo.push(x);finGrupo=Math.max(finGrupo,x.fin);
  });
  if(grupo.length)cerrar();
}
function etiquetaClaseSemana(x,nombreDia){
  return [x.ramo.nombre,`${nombreDia} de ${x.clase.inicio} a ${x.clase.fin}`,x.bloque.tipo,textoSalaEvaluacion(x.clase.sala),x.clase.noVoy?'no vas':'',faltoAClase(x.ramo,claveFaltaClase(x.bloque,x.clase.original))?'faltaste':'',x.clase.cambio&&!x.clase.cambio.noVoy?'cambiada solo este día':''].filter(Boolean).join(', ');
}
// La clase se reconoce por el día y la hora en que tocaba, no por su id: así la
// falta sigue siendo la misma aunque se vuelva a subir la foto del horario.
function claveFaltaClase(bloque,fecha){return `${fecha}T${bloque.inicio}`;}
// Solo se puede faltar a una clase que ya empezó.
function claseYaEmpezo(fecha,inicio,ahora=new Date()){
  const p=partesHorarioChile(ahora),hoy=isoHoyAgenda(ahora);
  return fecha<hoy||fecha===hoy&&inicio<=`${p.hour}:${p.minute}`;
}
function textoFaltaClase(r){
  if(!faltasActivas(r))return 'Empieza a contar tus faltas de este ramo.';
  const n=r.faltas.cantidad,limite=limiteFaltas(r);
  return `Llevas ${n} ${n===1?'falta':'faltas'}.${limite===null?'':' '+textoQuedanFaltas(n,limite)}`;
}
// Tocar una clase abre su hoja, como un evento de Calendario: arriba lo que
// vale solo para ese día y abajo lo de todas las semanas. Los interruptores se
// aplican al tiro (HIG Toggles, en filas de lista). `fecha` es el día en que
// tocaba la clase; sin fecha queda solo lo de siempre. Igual en la web y en la
// app: la web ya muestra los cambios de un día, así que también los deshace.
function abrirClaseHorario(ramoId,bloqueId,alCambiar,fecha=null){
  const ramo=(S.ramos||[]).find(r=>r.id===ramoId);
  const bloque=ramo&&copiarHorario(ramo.horario).find(b=>b.id===bloqueId);
  if(!bloque||esCuentaProfesor())return;
  const caja=document.getElementById('modal-content');
  const porDia=fechaHorarioValida(fecha)&&bloque.dias.includes(diaDeFechaHorario(fecha));
  const corta=f=>{const [d,...r]=nombreFechaAgenda(f).toLowerCase().split(' ');return [d.slice(0,3),...r].join(' ');};
  const pintar=()=>{
    const r=(S.ramos||[]).find(x=>x.id===ramoId),b=r&&copiarHorario(r.horario).find(x=>x.id===bloqueId);
    if(!b){closeModal();return;}
    const ayudantias=(S.ramos||[]).flatMap(x=>copiarHorario(x.horario)).filter(esAyudantiaHorario);
    const todasNoVoy=ayudantias.length>0&&ayudantias.every(x=>x.noVoy);
    const c=porDia?(b.cambios||{})[fecha]||null:null,movida=c&&!c.noVoy;
    const detalle=[b.tipo,`${diasBloqueHorario(b)} ${b.inicio}–${b.fin}`,b.sala].filter(Boolean).join(' · ');
    const esteDia=movida?[c.fecha?corta(c.fecha):'',`${c.inicio}–${c.fin}`,c.sala!==undefined?(c.sala||'sin sala'):''].filter(Boolean).join(' · '):'';
    const clave=claveFaltaClase(b,fecha),falto=porDia&&faltoAClase(r,clave);
    const puedeFaltar=porDia&&(falto||claseYaEmpezo(movida&&c.fecha||fecha,movida?c.inicio:b.inicio));
    const cabeza=`<h2 class="modal-title" id="modal-titulo">${esc(r.nombre)}</h2><p class="modal-desc">${esc(detalle)}</p>`;
    const ayuda=`<p class="horario-voy-ayuda">Si no vas, queda apagada en tu semana${enAppNativa()?' y no sale en el widget ni en los avisos':''}.</p>`;
    const textoAyudantias=todasNoVoy?'Voy a todas las ayudantías':'No voy a ninguna ayudantía',hayAyudantias=esAyudantiaHorario(b)&&ayudantias.length>1;
    // Sin fecha válida (o si la clase no toca ese día) la hoja trae solo lo de siempre.
    caja.innerHTML=porDia?`<div class="horario-clase-hoja">${cabeza}
      ${b.noVoy?'':`<h3 class="horario-clase-grupo">Solo el ${esc(corta(movida&&c.fecha||fecha))}</h3>
      <div class="horario-clase-filas">
        ${puedeFaltar?`<label class="horario-voy"><span>Falté a esta clase<small class="horario-falta" aria-live="polite">${esc(textoFaltaClase(r))}</small></span><input type="checkbox" role="switch" data-falte${falto?' checked':''}></label>`:''}
        ${falto?'':`<label class="horario-voy"><span>Voy este día</span><input type="checkbox" role="switch" data-voy-dia${c&&c.noVoy?'':' checked'}></label>`}
        ${c&&c.noVoy?'':`<button type="button" class="horario-clase-fila" data-cambiar-dia><span>Cambiar día, hora o sala</span><small>${esc(esteDia||'Como siempre')}</small></button>`}
        ${movida?`<button type="button" class="horario-clase-fila" data-normal-dia><span>Volver al horario de siempre</span><small>${esc(`${corta(fecha).split(' de ')[0]} · ${b.inicio}–${b.fin}`)}</small></button>`:''}
      </div>`}
      <h3 class="horario-clase-grupo">Todas las semanas</h3>
      <div class="horario-clase-filas">
        <label class="horario-voy"><span>Voy a esta clase</span><input type="checkbox" role="switch" data-voy${b.noVoy?'':' checked'}></label>
        <button type="button" class="horario-clase-fila" data-editar-ramo><span>Editar horario del ramo</span></button>
        ${hayAyudantias?`<button type="button" class="horario-clase-fila" data-ayudantias="${todasNoVoy?'voy':'no-voy'}"><span>${textoAyudantias}</span></button>`:''}
      </div>${ayuda}
      <div class="modal-btns"><button type="button" class="btn-confirm" data-listo>Listo</button></div></div>`
    :`<div class="horario-clase-hoja">${cabeza}
      <label class="horario-voy horario-voy-grande"><span>Voy a esta clase</span><input type="checkbox" role="switch" data-voy${b.noVoy?'':' checked'}></label>
      ${ayuda}
      ${hayAyudantias?`<button type="button" class="horario-accion" data-ayudantias="${todasNoVoy?'voy':'no-voy'}">${textoAyudantias}</button>`:''}
      <div class="modal-btns"><button type="button" class="btn-cancel" data-editar-ramo>Editar horario</button><button type="button" class="btn-confirm" data-listo>Listo</button></div></div>`;
    const cambio=(hecho,foco)=>{if(!hecho)return;if(alCambiar)alCambiar();pintar();caja.querySelector(foco)?.focus();};
    caja.querySelector('[data-voy]').addEventListener('change',e=>cambio(marcarNoVoyHorario(ramoId,bloqueId,!e.target.checked),'[data-voy]'));
    caja.querySelector('[data-voy-dia]')?.addEventListener('change',e=>cambio(cambiarDiaHorario(ramoId,bloqueId,fecha,e.target.checked?null:{noVoy:true}),'[data-voy-dia]'));
    caja.querySelector('[data-falte]')?.addEventListener('change',e=>cambio(marcarFaltaClase(ramoId,clave,e.target.checked),'[data-falte]'));
    caja.querySelector('[data-normal-dia]')?.addEventListener('click',()=>{cambio(cambiarDiaHorario(ramoId,bloqueId,fecha,null),'[data-cambiar-dia]');showToast('Ese día vuelve al horario de siempre');});
    caja.querySelector('[data-cambiar-dia]')?.addEventListener('click',()=>abrirCambioDiaHorario(ramoId,bloqueId,fecha,()=>{pintar();caja.querySelector('[data-cambiar-dia]')?.focus();},alCambiar));
    caja.querySelector('[data-ayudantias]')?.addEventListener('click',e=>{
      const noVoy=e.currentTarget.dataset.ayudantias==='no-voy',n=marcarAyudantiasHorario(noVoy);
      if(!n)return;
      if(alCambiar)alCambiar();pintar();
      showToast(noVoy?`${n} ${n===1?'ayudantía marcada':'ayudantías marcadas'}: no vas`:`Vuelves a ir a ${n} ${n===1?'ayudantía':'ayudantías'}`);
      caja.querySelector('[data-ayudantias]')?.focus();
    });
    caja.querySelector('[data-editar-ramo]').addEventListener('click',()=>abrirHorarioRamo(ramoId,{alGuardado:alCambiar}));
    caja.querySelector('[data-listo]').addEventListener('click',()=>closeModal());
  };
  pintar();openModal();
}
// Segundo paso de la misma hoja: el día, la hora y la sala de UNA fecha. Parte
// con lo que hay (HIG Entering data) y usa los selectores del sistema.
// «Volver» regresa a la clase sin guardar (HIG Sheets: en el segundo paso,
// volver reemplaza a cancelar).
function abrirCambioDiaHorario(ramoId,bloqueId,fecha,alVolver,alCambiar){
  const r=(S.ramos||[]).find(x=>x.id===ramoId),b=r&&copiarHorario(r.horario).find(x=>x.id===bloqueId);
  if(!b)return;
  const c=(b.cambios||{})[fecha],v=c&&!c.noVoy?c:{};
  const caja=document.getElementById('modal-content');
  caja.innerHTML=`<form class="horario-editor horario-cambio-dia" novalidate><h2 class="modal-title" id="modal-titulo">Cambiar solo este día</h2>
    <p class="modal-desc">${esc(r.nombre)} · ${esc(nombreFechaAgenda(fecha).toLowerCase())}. Las demás semanas no cambian.</p>
    <div class="horario-campos">
      <label class="horario-campo-ancho">Día<input type="date" name="fecha" required value="${esc(v.fecha||fecha)}"></label>
      <label>Inicio<input type="time" name="inicio" step="60" required value="${esc(v.inicio||b.inicio)}"></label><label>Fin<input type="time" name="fin" step="60" required value="${esc(v.fin||b.fin)}"></label>
      <label class="horario-campo-ancho"><span>Sala <small>(opcional)</small></span><input type="text" name="sala" maxlength="100" value="${esc(v.sala!==undefined?v.sala:b.sala)}" placeholder="Ej.: K201"></label>
    </div>
    <p class="horario-error" role="alert" tabindex="-1"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-cancelar-dia>Volver</button><button type="submit" class="btn-confirm">Guardar</button></div></form>`;
  caja.querySelector('[data-cancelar-dia]').addEventListener('click',()=>alVolver());
  caja.querySelector('form').addEventListener('submit',e=>{
    e.preventDefault();
    const dato=k=>caja.querySelector(`[name=${k}]`).value,error=caja.querySelector('.horario-error');
    if(!cambiarDiaHorario(ramoId,bloqueId,fecha,{fecha:dato('fecha'),inicio:dato('inicio'),fin:dato('fin'),sala:dato('sala')})){
      error.textContent='Revisa el día y que la hora de fin sea posterior al inicio.';error.focus();return;
    }
    if(alCambiar)alCambiar();alVolver();showToast('Cambio guardado solo para ese día');
  });
}
// `eventos`: las evaluaciones con fecha (agendaEvents). Las de la semana que se
// ve van encima del horario: con hora, como bloque sólido a su hora; sin hora,
// en la franja «Día» de arriba. `semana` corre la semana (0 = la actual).
// Lunes a viernes siempre; sábado y domingo solo si hay clases o evaluaciones.
function diasVisiblesSemana(ramos,eventos,lunes){
  const porDia=bloquesSemanaHorario(ramos,lunes),domingo=sumarDiasAgenda(lunes,6);
  // Con algo el domingo va también el sábado: no se salta de viernes a domingo.
  return DIAS_HORARIO.filter(([k],i)=>i<5||porDia.has(k)||porDia.has('D')||(eventos||[]).some(e=>e&&e.fecha>=sumarDiasAgenda(lunes,i)&&e.fecha<=domingo));
}
// La tira de días arriba del Horario: elige el día que se ve debajo.
function tiraSemanaHTML(dias,lunes,sel,hoyIso){
  return `<div class="horario-tira" role="group" aria-label="Elegir día" style="--horario-dias:${dias.length}">${dias.map(([k,n],j)=>{
    const f=sumarDiasAgenda(lunes,DIAS_HORARIO.findIndex(([x])=>x===k));
    return `<button type="button" data-semana-dia="${f}" aria-pressed="${f===sel}" aria-label="${esc(nombreFechaAgenda(f))}${f===hoyIso?', hoy':''}${feriadoHorario(f)?', feriado':''}"${f===hoyIso?' class="hoy"':''}>${esc(n.slice(0,3))}<b>${Number(f.slice(8))}</b></button>`;}).join('')}</div>`;
}
// Cada evaluación con hora ocupa una hora en la grilla.
function evaluacionesConCarril(evs){
  const lista=evs.filter(e=>horaValidaAgenda(e.hora)).map(e=>({e,ini:minutosHorario(e.hora),fin:minutosHorario(e.hora)+60})).sort((a,b)=>a.ini-b.ini);
  asignarCarrilesSemana(lista);
  return lista;
}
// `sel`: el día elegido (iso); su columna se marca suave.
function horarioSemanaHTML(ramos,ahora=new Date(),{eventos=[],semana=0,sel=null}={}){
  const hoyIso=isoHoyAgenda(ahora),lunes=sumarDiasAgenda(lunesAgenda(hoyIso),7*semana);
  const porDia=bloquesSemanaHorario(ramos,lunes,ahora);
  const todos=[...porDia.values()].flat();
  const fechaDe=k=>sumarDiasAgenda(lunes,DIAS_HORARIO.findIndex(([x])=>x===k));
  const domingo=sumarDiasAgenda(lunes,6);
  const evs=(eventos||[]).filter(e=>e&&e.fecha>=lunes&&e.fecha<=domingo);
  const conHora=evs.filter(e=>horaValidaAgenda(e.hora)),sinHora=evs.filter(e=>!horaValidaAgenda(e.hora));
  if(!todos.length&&!evs.length)return '';
  const evPorDia=k=>evs.filter(e=>e.fecha===fechaDe(k));
  // Lunes a viernes siempre; sábado y domingo solo si hay clases o evaluaciones.
  const dias=diasVisiblesSemana(ramos,evs,lunes);
  const minutos=[...todos.map(x=>[x.ini,x.fin]),...conHora.map(e=>{const m=minutosHorario(e.hora);return [m,Math.min(24*60,m+60)];})];
  const desde=minutos.length?Math.floor(Math.min(...minutos.map(x=>x[0]))/60)*60:8*60;
  const hasta=minutos.length?Math.ceil(Math.max(...minutos.map(x=>x[1]))/60)*60:18*60;
  const alto=Math.round((hasta-desde)*HORARIO_SEMANA_PX_MIN);
  const y=m=>Math.round((m-desde)*HORARIO_SEMANA_PX_MIN);
  const p=partesHorarioChile(ahora);
  const minutoAhora=Number(p.hour)*60+Number(p.minute);
  const horas=[];for(let m=desde;m<=hasta;m+=60)horas.push(m);
  const sigla=r=>(typeof siglaDeRamo==='function'?siglaDeRamo(r):r.sigla)||'';
  // En una columna de teléfono "MAT1620" no cabe: se parte entre letras y
  // números ("MAT" / "1620"), nunca a la mitad. Si dos clases se topan, cada
  // una va a medio ancho y queda solo la parte de letras; el nombre completo
  // está en la etiqueta para VoiceOver y al tocarla.
  const rotulo=(r,angosto)=>{
    const s=sigla(r),m=/^([A-Z_]+)(\d.*)$/.exec(s);
    if(!s)return `<b class="horario-semana-nombre">${esc(r.nombre)}</b>`;
    if(!m)return `<b>${esc(s)}</b>`;
    return `<b><span>${esc(m[1])}</span>${angosto?'':`<span>${esc(m[2])}</span>`}</b>`;
  };
  const esHoy=k=>fechaDe(k)===hoyIso;
  // Cada evaluación dice de qué ramo es: el color solo no basta (HIG Color).
  // La sigla se parte entre letras y números, como en las clases.
  const ramoEval=e=>{
    const sg=sigla(e.ramo),m=/^([A-Z_]+)(\d.*)$/.exec(sg||'');
    return `<span class="horario-semana-eval-ramo">${m?`<span>${esc(m[1])}</span><span>${esc(m[2])}</span>`:esc(sg||e.ramo.nombre)}</span>`;
  };
  // Dos evaluaciones que se topan van lado a lado: una encima de la otra tapaba
  // por completo a la de abajo (dos exámenes el mismo día a las 08:20).
  const evento=({e,carril,carriles})=>`<button type="button" class="horario-semana-eval" data-agenda-action="ver-ramo" data-ramo-id="${esc(e.ramo.id)}" style="top:${y(minutosHorario(e.hora))}px;height:${Math.max(44,y(Math.min(24*60,minutosHorario(e.hora)+60))-y(minutosHorario(e.hora)))}px;${carriles>1?`left:calc(${carril}*100%/${carriles});right:auto;width:calc(100%/${carriles});`:''}--ramo:${esc(e.ramo.color||'var(--fg3)')};--ramo-texto:${textoSobreColorAgenda(e.ramo.color)||'var(--fg)'}"
          aria-label="${esc(etiquetaEventoAgenda(e))}"><b>${esc(nombreEventoAgenda(e))}</b>${ramoEval(e)}<span>${esc(e.hora)}</span></button>`;
  return `<div class="horario-semana" style="--horario-alto:${alto}px;--horario-dias:${dias.length}">
    <div class="horario-semana-cabecera" aria-hidden="true"><span></span>${dias.map(([k,n])=>`<span class="${[esHoy(k)?'hoy':'',fechaDe(k)===sel?'sel':''].filter(Boolean).join(' ')}">${esc(n.slice(0,3))}<b>${Number(fechaDe(k).slice(8))}</b></span>`).join('')}</div>
    ${sinHora.length?`<div class="horario-semana-todo-dia"><span class="horario-semana-todo-dia-r" aria-hidden="true">Día</span>${dias.map(([k])=>`<div>${evPorDia(k).filter(e=>!horaValidaAgenda(e.hora)).map(e=>`<button type="button" class="horario-semana-chip" data-agenda-action="ver-ramo" data-ramo-id="${esc(e.ramo.id)}" style="--ramo:${esc(e.ramo.color||'var(--fg3)')};--ramo-texto:${textoSobreColorAgenda(e.ramo.color)||'var(--fg)'}" aria-label="${esc(etiquetaEventoAgenda(e))}"><b>${esc(nombreEventoAgenda(e))}</b>${ramoEval(e)}</button>`).join('')}</div>`).join('')}</div>`:''}
    <div class="horario-semana-cuerpo">
      <div class="horario-semana-horas" aria-hidden="true">${horas.map(m=>`<span style="top:${y(m)}px">${String(m/60).padStart(2,'0')}:00</span>`).join('')}</div>
      ${dias.map(([k,n])=>`<div class="horario-semana-dia${esHoy(k)?' hoy':''}${fechaDe(k)===sel?' sel':''}" role="group" aria-label="${esc(nombreFechaAgenda(fechaDe(k)))}${feriadoHorario(fechaDe(k))?', feriado':''}">
        ${esHoy(k)&&minutoAhora>desde&&minutoAhora<hasta?`<span class="horario-semana-ahora" style="top:${y(minutoAhora)}px" aria-hidden="true"></span>`:''}
        ${(porDia.get(k)||[]).map(x=>`<button type="button" class="horario-semana-clase${x.clase.noVoy?' no-voy':''}${x.clase.cambio&&!x.clase.cambio.noVoy?' cambiada':''}" data-horario-ramo="${esc(x.ramo.id)}" data-horario-bloque="${esc(x.bloque.id)}" data-horario-fecha="${esc(x.clase.original)}"
          style="top:${y(x.ini)}px;height:${Math.max(44,y(x.fin)-y(x.ini))}px;left:calc(${x.carril}*100%/${x.carriles});width:calc(100%/${x.carriles});--ramo:${esc(x.ramo.color||'var(--fg3)')}"
          aria-label="${esc(etiquetaClaseSemana(x,n))}">${rotulo(x.ramo,x.carriles>1)}${x.clase.sala&&x.carriles===1?`<span class="horario-semana-sala">${esc(x.clase.sala)}</span>`:''}</button>`).join('')}
        ${evaluacionesConCarril(evPorDia(k)).map(evento).join('')}
      </div>`).join('')}
    </div></div>`;
}
let agendaSemanaOffset=0;
// Sábado o domingo sin clases ni evaluaciones lo que queda del fin de semana:
// la semana actual ya pasó entera, así que se abre la que viene (0 o 1).
function semanaBaseAgenda(ahora=new Date(),ramos=S.ramos||[],eventos=agendaEvents()){
  const hoyIso=isoHoyAgenda(ahora),k=claveDiaAgenda(hoyIso);
  if(k!=='S'&&k!=='D')return 0;
  const quedan=k==='S'?['S','D']:['D'];
  const lunes=lunesAgenda(hoyIso),domingo=sumarDiasAgenda(lunes,6);
  // Las clases que de verdad quedan, las mismas que pinta la grilla: sin las de
  // un semestre terminado o un feriado, y con las que se movieron a este sábado.
  const porDia=bloquesSemanaHorario(ramos,lunes,ahora),clases=quedan.some(d=>porDia.has(d));
  const evs=(eventos||[]).some(e=>e&&e.fecha>=hoyIso&&e.fecha<=domingo);
  return clases||evs?0:1;
}
function renderHorarioSemana(body,ahora=new Date()){
  const ramos=(S.ramos||[]);
  const conHorario=ramos.filter(r=>copiarHorario(r.horario).length);
  const foto=typeof fuenteHorarioFoto==='function'?fuenteHorarioFoto():null;
  const eventos=agendaEvents();
  const base=semanaBaseAgenda(ahora,ramos,eventos),semana=base+agendaSemanaOffset;
  const lunes=sumarDiasAgenda(lunesAgenda(isoHoyAgenda(ahora)),7*semana);
  const visibles=conHorario.length?diasVisiblesSemana(conHorario,eventos,lunes).length:5;
  const nav=navAgendaHTML(rangoSemanaAgenda(lunes,visibles),'semana',agendaSemanaOffset!==0,base&&!agendaSemanaOffset?'La semana que viene':'');
  const domingo=sumarDiasAgenda(lunes,6),hoyIso=isoHoyAgenda(ahora);
  const deLaSemana=eventos.filter(e=>e.fecha>=lunes&&e.fecha<=domingo).sort((a,b)=>a.fecha.localeCompare(b.fecha)||String(a.hora||'99').localeCompare(String(b.hora||'99')));
  // Sin horario no hay grilla: la lista dice qué se rinde esa semana.
  const lista=deLaSemana.length?`<h2 class="section-hd-title agenda-dia-seccion">Evaluaciones de la semana</h2>${deLaSemana.map(e=>eventoAgendaFilaHTML(e,{conFecha:true})).join('')}`:'';
  const repintar=()=>{if(typeof currentTab==='undefined'||currentTab==='agenda')renderAgenda();};
  // Marcar «no voy» repinta la semana detrás de la hoja e Inicio.
  const alCambiarClase=()=>{repintar();if(typeof renderHome==='function')renderHome();};
  if(!conHorario.length){
    const hayRamos=ramos.length>0;
    body.innerHTML=`${nav}<div class="ag-empty">
      <div class="ag-empty-title">${hayRamos?'Arma tu horario':'Agrega tu primer ramo'}</div>
      <div class="ag-empty-desc">${hayRamos
        ?(S.tenant==='uc'?'Sube el pantallazo de «Carga Académica» de Mi UC y armamos tu semana. Antes de guardar, lo revisas.':foto?`Sube un pantallazo de ${esc(foto.donde)}, un PDF o tu calendario y armamos tu semana. Antes de guardar, lo revisas.`:'Agrega los días y las horas de tus clases.')
        :'Después podrás armar tu horario de clases.'}</div>
      <button type="button" class="ag-empty-cta" data-horario-accion="${hayRamos?(foto?'foto':'agregar'):'ramo'}">${hayRamos?(foto?'Subir mi horario':'Agregar clase'):'Agregar mi primer ramo'}</button>
      ${hayRamos&&foto?'<button type="button" class="horario-accion horario-semana-secundaria" data-horario-accion="agregar">Agregar a mano</button>':''}
    </div>${lista}`;
  }else{
    // Ver y editar van separados: la semana se lee; el horario se arma en
    // «Tu horario», a un toque, y no ocupa la pantalla del día a día.
    const sinHorario=ramos.length-conHorario.length;
    // Abajo, el día elegido en orden (lo que era la vista Día). Tocar otro día
    // en la cabecera lo cambia; la grilla sola no se lee en 375 px.
    const sel=diaElegidoSemana(lunes,hoyIso,conHorario,deLaSemana);
    accionVistaAgenda('<button type="button" class="agenda-vista-accion">Editar horario</button>',()=>abrirTuHorario(alCambiarClase));
    // Como Calendario de iOS: la tira de días, el día elegido en orden y,
    // debajo, la semana completa como vista general.
    // En vacaciones la semana no tiene nada: sin grilla, tampoco va su título.
    const completa=horarioSemanaHTML(conHorario,ahora,{eventos,semana,sel});
    const terminadas=avisoSinClasesHTML(sumarDiasAgenda(lunes,visibles-1),ahora);
    body.innerHTML=`${nav}${terminadas}
      ${tiraSemanaHTML(diasVisiblesSemana(conHorario,eventos,lunes),lunes,sel,hoyIso)}
      <section class="horario-semana-detalle" aria-label="${esc(nombreFechaAgenda(sel))}" aria-live="polite">${diaAgendaHTML(sel,ahora,{conPendientes:false})}</section>
      ${completa?`<h2 class="section-hd-title agenda-dia-seccion">Semana completa</h2>${completa}`:''}
      ${sinHorario?`<button type="button" class="horario-semana-faltan-aviso" data-horario-accion="editar">${sinHorario} ${sinHorario===1?'ramo':'ramos'} sin horario<span>Completar</span></button>`:''}`;
  }
  enlazarNavAgenda(body,paso=>{agendaSemanaOffset=paso===0?0:agendaSemanaOffset+paso;agendaSemanaSel=null;renderAgenda();});
  body.querySelectorAll('[data-semana-dia]').forEach(b=>b.addEventListener('click',()=>{
    agendaSemanaSel=b.dataset.semanaDia;renderAgenda();
    document.querySelector(`#agenda-body [data-semana-dia="${agendaSemanaSel}"]`)?.focus();
  }));
  // «Lo próximo» lleva a la semana de esa fecha, con ese día elegido.
  body.querySelectorAll('[data-agenda-ir-dia]').forEach(b=>b.addEventListener('click',()=>{
    const f=b.dataset.agendaIrDia;
    agendaSemanaOffset=Math.round(diasEntreAgenda(lunesAgenda(hoyIso),lunesAgenda(f))/7)-base;agendaSemanaSel=f;renderAgenda();
  }));
  body.querySelectorAll('[data-horario-ramo]').forEach(b=>b.addEventListener('click',()=>abrirClaseHorario(b.dataset.horarioRamo,b.dataset.horarioBloque,alCambiarClase,b.dataset.horarioFecha)));
  body.querySelectorAll('[data-horario-accion]').forEach(b=>b.addEventListener('click',()=>{
    const a=b.dataset.horarioAccion;
    if(a==='foto')abrirImportarHorarioBuscacursos();
    else if(a==='ramo')openAddRamoModal();
    else if(a==='agregar')elegirRamoParaClase(repintar);
    else if(a==='editar')abrirTuHorario(alCambiarClase);
  }));
  if(typeof activarDetallesAgenda==='function')activarDetallesAgenda(body);
}
let agendaSemanaSel=null;
// El día que se muestra bajo la semana: el elegido si es de esta semana; si
// no, hoy (si hoy está en ella y tiene columna) o el lunes.
function diaElegidoSemana(lunes,hoyIso,ramos,eventos){
  const domingo=sumarDiasAgenda(lunes,6),enSemana=f=>f&&f>=lunes&&f<=domingo;
  const tieneColumna=f=>!['S','D'].includes(claveDiaAgenda(f))||clasesDeFechaHorario(ramos,f).length>0||(eventos||[]).some(e=>e.fecha===f);
  if(enSemana(agendaSemanaSel)&&tieneColumna(agendaSemanaSel))return agendaSemanaSel;
  if(enSemana(hoyIso)&&tieneColumna(hoyIso))return hoyIso;
  return lunes;
}
function resumenClasesSemana(ramos){
  const contar=filtro=>ramos.reduce((n,r)=>n+copiarHorario(r.horario).filter(filtro).reduce((m,b)=>m+b.dias.length,0),0);
  const clases=contar(b=>!b.noVoy),noVas=contar(b=>b.noVoy);
  if(!clases&&!noVas)return 'Todavía no tienes clases en tu horario.';
  return `${clases} ${clases===1?'clase':'clases'} a la semana${noVas?` · ${noVas} no vas`:''}`;
}
// «Tu horario»: todo lo que arma o corrige el horario, en una hoja aparte.
// Guardar sigue en abrirHorarioRamo; al volver se reabre esta hoja.
function tuHorarioHTML(){
  const ramos=S.ramos||[],foto=typeof fuenteHorarioFoto==='function'?fuenteHorarioFoto():null;
  const ayudantias=ramos.flatMap(x=>copiarHorario(x.horario)).filter(esAyudantiaHorario);
  const todasNoVoy=ayudantias.length>0&&ayudantias.every(x=>x.noVoy);
  const fila=r=>{
    const bloques=copiarHorario(r.horario);
    const detalle=bloques.length?bloques.map(b=>`${b.tipo?b.tipo+' ':''}${diasBloqueHorario(b)} ${b.inicio}–${b.fin}${b.noVoy?' (no vas)':''}`).join(' · '):'Sin horario';
    return `<li><button type="button" data-tu-horario-ramo="${esc(r.id)}" style="--ramo:${esc(r.color||'var(--fg3)')}"><i aria-hidden="true"></i><span><b>${esc(r.nombre)}</b><small>${esc(detalle)}</small></span><span class="horario-semana-mas">${bloques.length?'Editar':'Agregar'}</span></button></li>`;
  };
  return `<div class="tu-horario"><h2 class="modal-title" id="modal-titulo">Tu horario</h2>
    <p class="modal-desc">${esc(resumenClasesSemana(ramos))}</p>
    <ul class="tu-horario-ramos">${ramos.map(fila).join('')}</ul>
    <div class="tu-horario-acciones">
      ${foto?'<button type="button" class="horario-accion" data-tu-horario="foto">Subir mi horario</button>':''}
      <button type="button" class="horario-accion" data-tu-horario="agregar">Agregar clase</button>
      ${ayudantias.length>1?`<button type="button" class="horario-accion" data-tu-horario="${todasNoVoy?'voy':'no-voy'}">${todasNoVoy?'Voy a todas las ayudantías':'No voy a ninguna ayudantía'}</button>`:''}
    </div>
    <div class="modal-btns"><button type="button" class="btn-confirm" data-tu-horario="listo">Listo</button></div></div>`;
}
function abrirTuHorario(alCambiar){
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return;
  const caja=document.getElementById('modal-content');if(!caja)return;
  const volver=()=>{if(alCambiar)alCambiar();abrirTuHorario(alCambiar);};
  caja.innerHTML=tuHorarioHTML();
  caja.querySelectorAll('[data-tu-horario-ramo]').forEach(b=>b.addEventListener('click',()=>{
    const r=(S.ramos||[]).find(x=>x.id===b.dataset.tuHorarioRamo);
    if(r)abrirHorarioRamo(r.id,{agregar:false,alGuardado:volver});
  }));
  caja.querySelectorAll('[data-tu-horario]').forEach(b=>b.addEventListener('click',()=>{
    const a=b.dataset.tuHorario;
    if(a==='listo')closeModal();
    else if(a==='foto')abrirImportarHorarioBuscacursos();
    else if(a==='agregar')elegirRamoParaClase(volver);
    else{
      const noVoy=a==='no-voy',n=marcarAyudantiasHorario(noVoy);
      if(!n)return;
      if(alCambiar)alCambiar();
      abrirTuHorario(alCambiar);
      showToast(noVoy?`${n} ${n===1?'ayudantía marcada':'ayudantías marcadas'}: no vas`:`Vuelves a ir a ${n} ${n===1?'ayudantía':'ayudantías'}`);
      document.querySelector(`#modal-content [data-tu-horario="${noVoy?'voy':'no-voy'}"]`)?.focus();
    }
  }));
  openModal();
}
// Agregar clase: primero el ramo, después la hoja de siempre con un bloque nuevo.
function elegirRamoParaClase(alGuardado){
  const ramos=S.ramos||[];
  if(ramos.length===1){abrirHorarioRamo(ramos[0].id,{agregar:copiarHorario(ramos[0].horario).length>0,alGuardado});return;}
  const caja=document.getElementById('modal-content');
  caja.innerHTML=`<h2 class="modal-title">¿De qué ramo es la clase?</h2>
    <div class="horario-elegir-ramo">${ramos.map(r=>`<button type="button" data-elegir-ramo="${esc(r.id)}" style="--ramo:${esc(r.color||'var(--fg3)')}"><span>${esc(r.nombre)}</span><small>${esc((typeof siglaDeRamo==='function'?siglaDeRamo(r):r.sigla)||'')}</small></button>`).join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-cancelar-elegir>Cancelar</button></div>`;
  caja.querySelector('[data-cancelar-elegir]').addEventListener('click',closeModal);
  caja.querySelectorAll('[data-elegir-ramo]').forEach(b=>b.addEventListener('click',()=>{
    const r=ramos.find(x=>x.id===b.dataset.elegirRamo);
    if(r)abrirHorarioRamo(r.id,{agregar:copiarHorario(r.horario).length>0,alGuardado});
  }));
  openModal();
}
