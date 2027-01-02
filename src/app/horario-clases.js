// Clases recurrentes del semestre. No son evaluaciones ni eventos de Canvas.
const ZONA_HORARIO='America/Santiago';
const FORMATO_HORARIO_CHILE=new Intl.DateTimeFormat('en-CA',{timeZone:ZONA_HORARIO,
  year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const horaHorarioValida=h=>typeof h==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(h);
function bloqueHorarioValido(b){
  return !!b&&typeof b==='object'&&Array.isArray(b.dias)&&b.dias.length>0&&
    b.dias.every(d=>DIAS_HORARIO.some(([k])=>k===d))&&horaHorarioValida(b.inicio)&&horaHorarioValida(b.fin)&&b.fin>b.inicio&&
    (b.sala===undefined||typeof b.sala==='string')&&(b.tipo===undefined||typeof b.tipo==='string');
}
// Fecha civil AAAA-MM-DD que existe (2026-02-30 no) y su día en DIAS_HORARIO.
function fechaHorarioValida(f){
  if(typeof f!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(f))return false;
  const d=new Date(f+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===f;
}
const diaDeFechaHorario=f=>['D','L','M','W','J','V','S'][new Date(f+'T12:00:00Z').getUTCDay()];
// `cambios` (Martín, 2026-12-03): lo que cambia UN día, como «Solo este evento»
// de Calendario. La llave es la fecha en que tocaba la clase; el valor es
// {noVoy:true} (ese día no va) o {inicio,fin} con `fecha` (se movió a otro día)
// y `sala` opcionales. Opcional: sin el campo, la clase es la de todas las
// semanas. Un cambio de un día que ya no es de la clase se bota al copiar.
const CAMBIOS_HORARIO_MAX=40;
function copiarCambiosHorario(cambios,dias){
  if(!cambios||typeof cambios!=='object'||Array.isArray(cambios))return null;
  const out={};
  // ponytail: tope de 40 fechas por clase, quedan las más nuevas; si algún día
  // hace falta el historial completo, se poda por fecha en vez de por cantidad.
  Object.keys(cambios).filter(f=>fechaHorarioValida(f)&&dias.includes(diaDeFechaHorario(f))).sort().slice(-CAMBIOS_HORARIO_MAX).forEach(f=>{
    const c=cambios[f];if(!c||typeof c!=='object')return;
    if(c.noVoy===true){out[f]={noVoy:true};return;}
    if(!horaHorarioValida(c.inicio)||!horaHorarioValida(c.fin)||c.fin<=c.inicio)return;
    out[f]={inicio:c.inicio,fin:c.fin,...(fechaHorarioValida(c.fecha)&&c.fecha!==f?{fecha:c.fecha}:{}),...(typeof c.sala==='string'?{sala:c.sala.trim().slice(0,100)}:{})};
  });
  return Object.keys(out).length?out:null;
}
function copiarHorario(horario){
  if(!Array.isArray(horario))return [];
  const usados=new Set();
  return horario.filter(bloqueHorarioValido).map((b,i)=>{
    const dias=DIAS_HORARIO.map(([k])=>k).filter(k=>b.dias.includes(k));
    const sala=(b.sala||'').trim().slice(0,100),tipo=(b.tipo||'').trim().slice(0,NOMBRE_MAX);
    // IDs para la fusión existente por elemento. Un respaldo sin id recibe uno
    // determinista: dos dispositivos no inventan dos clases de la misma fila.
    let hash=2166136261;
    for(const c of JSON.stringify([dias,b.inicio,b.fin,sala,tipo]))hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
    let id=typeof b.id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(b.id)?b.id:'horario-'+hash.toString(36);
    if(usados.has(id))id='horario-'+hash.toString(36)+'-'+i;
    // `noVoy` (Lucas, 2026-11-17): la persona marcó que no va a esta clase, por
    // ejemplo a la ayudantía. Opcional: sin el campo, va. Solo se guarda cuando
    // es true y no entra al id, así marcarlo no cambia la identidad del bloque.
    const cambios=copiarCambiosHorario(b.cambios,dias);
    usados.add(id);return {...camposNuevos(b,CAMPOS_BLOQUE_HORARIO),id,dias,inicio:b.inicio,fin:b.fin,sala,tipo,...(b.noVoy===true?{noVoy:true}:{}),...(cambios?{cambios}:{})};
  });
}
// Traduce SOLO los módulos con fuente. Cada módulo sigue siendo un bloque:
// no se inventa una clase durante el descanso entre dos módulos.
function horarioDesdeModulos(tenant,dias,modulos,{sala='',tipo=''}={}){
  const tabla=MODULOS_HORARIO_POR_TENANT[tenant];
  if(!tabla||!Array.isArray(modulos)||!modulos.length||modulos.some(m=>!tabla[m]))return [];
  return copiarHorario([...new Set(modulos)].map(m=>({dias,inicio:tabla[m][0],fin:tabla[m][1],sala,tipo})));
}
// BuscaCursos (#986): la RPC pública catalogo_uc_secciones_publicas devuelve
// las secciones del período con `horario` [{dias, modulo, tipo, sala}] y los
// profesores. Solo LEE y devuelve una propuesta para la revisión: nunca escribe.
// Si la RPC todavía no existe (falta aplicar el SQL), no hay conexión o tarda,
// devuelve null y la foto sigue sola, sin sala. Nunca se inventa una sala.
const TIPOS_BUSCACURSOS={CLAS:'Cátedra',AYU:'Ayudantía',AYUD:'Ayudantía',LAB:'Laboratorio',TAL:'Taller',
  PRA:'Práctica',TES:'Tesis',TER:'Terreno'};
const BUSCACURSOS_ESPERA_MS=6000;
let _buscacursosNoDisponible=false;
// BuscaCursos llama «YYYY-3» al TAV que se dicta en enero de YYYY+1 (2026-3 =
// TAV de enero 2027), y la app lo guarda como «2027-v» (año de enero). Los
// semestres son iguales en los dos. Otro código: null.
function periodoBuscacursosUc(codigo){
  const m=/^(\d{4})-([123v])$/.exec(String(codigo||''));
  if(!m)return null;
  return m[2]==='v'?`${Number(m[1])-1}-3`:codigo;
}
// Los bloques de una sección de BuscaCursos, venga del catálogo o pegada.
function celdasDeSeccionUC(fila){
  const celdas=[];
  (Array.isArray(fila.horario)?fila.horario:[]).forEach(b=>{
    const mod=Number(b&&b.modulo);
    if(!b||!Array.isArray(b.dias)||!MODULOS_HORARIO_POR_TENANT.uc[mod])return;
    const tipo=TIPOS_BUSCACURSOS[String(b.tipo||'').toUpperCase()]||'';
    // BuscaCursos escribe «SIN SALA» cuando todavía no hay sala asignada (la
    // mitad de los bloques de 2026-2): eso no es una sala.
    const sala=typeof b.sala==='string'&&!/^(sin sala|por asignar|sin asignar|por definir|-+)$/i.test(b.sala.trim())?b.sala.trim().slice(0,100):'';
    b.dias.filter(d=>DIAS_HORARIO.some(([k])=>k===d)).forEach(dia=>celdas.push({dia,mod,tipo,sala}));
  });
  return celdas;
}
async function proponerHorarioDesdeCatalogo({tenant,sigla,seccion,periodo}={}){
  if(tenant!=='uc'||!sigla||seccion==null||_buscacursosNoDisponible)return null;
  const cliente=typeof supabaseClient!=='undefined'?supabaseClient:null;
  if(!cliente||typeof cliente.rpc!=='function')return null;
  try{
    const consulta=Promise.resolve(cliente.rpc('catalogo_uc_secciones_publicas',{p_periodo:periodoBuscacursosUc(periodo)||semester(),p_sigla:String(sigla).toUpperCase()}));
    const {data,error}=await Promise.race([consulta,new Promise(r=>setTimeout(()=>r({error:{code:'espera'}}),BUSCACURSOS_ESPERA_MS))]);
    if(error){
      // Función inexistente: no se vuelve a preguntar en esta visita.
      if(error.code==='PGRST202'||error.code==='42883'||error.status===404)_buscacursosNoDisponible=true;
      return null;
    }
    const fila=(Array.isArray(data)?data:[]).find(f=>f&&String(f.sigla||'').toUpperCase()===String(sigla).toUpperCase()&&Number(f.seccion)===Number(seccion));
    if(!fila)return null;
    const celdas=celdasDeSeccionUC(fila);
    const profesores=(Array.isArray(fila.profesores)?fila.profesores:[]).filter(x=>typeof x==='string'&&x.trim()&&!/^sin informar$/i.test(x.trim())).map(x=>x.trim().slice(0,100));
    return {celdas,profesores};
  }catch(e){return null;}
}
// Con una universidad peruana, peru.js deja acá la hora de Lima.
function partesHorarioChile(instante){
  return Object.fromEntries((globalThis.GH_HORA_PAIS?.formato||FORMATO_HORARIO_CHILE).formatToParts(new Date(instante)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
}
function fechaHorarioChile(instante){
  const p=partesHorarioChile(instante);return p.year+'-'+p.month+'-'+p.day;
}
function instanteHorarioChile(fecha,hora){
  const [a,m,d]=fecha.split('-').map(Number),[h,min]=hora.split(':').map(Number);
  const civil=Date.UTC(a,m-1,d,h,min);let instante=civil;
  for(let i=0;i<4;i++){
    const p=partesHorarioChile(instante),leido=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
    if(leido===civil)return new Date(instante).toISOString();
    instante+=civil-leido;
  }
  // La hora inexistente del salto de verano no se mueve a otra clase.
  return null;
}
// Las clases de UNA fecha: lo de todas las semanas con los cambios de ese día
// aplicados. Una clase movida a otra fecha sale en la nueva y no en la suya.
// `original` es la fecha en que tocaba (la llave del cambio). Sin S ni red.
// Nombre del feriado nacional de esa fecha, o null (FERIADOS_CHILE en data).
function feriadoHorario(fecha){
  if(typeof FERIADOS_CHILE==='undefined')return null;
  const lista=paisDeTenant(S.tenant)!=='pe'?FERIADOS_CHILE:typeof FERIADOS_PERU==='undefined'?{}:FERIADOS_PERU;
  return Object.prototype.hasOwnProperty.call(lista,fecha)?lista[fecha]:null;
}
function clasesDeFechaHorario(ramos,fecha){
  const dia=diaDeFechaHorario(fecha),out=[],feriado=!!feriadoHorario(fecha);
  for(const r of ramos||[])for(const b of copiarHorario(r.horario)){
    const cambios=b.cambios||{};
    const poner=(original,c)=>out.push({ramo:r,bloque:b,fecha,original,inicio:c&&c.inicio||b.inicio,fin:c&&c.fin||b.fin,
      sala:c&&c.sala!==undefined?c.sala:b.sala,noVoy:!!(b.noVoy||c&&c.noVoy),cambio:c||null});
    // Un feriado no tiene la clase de siempre. Si la persona la cambió solo ese
    // día (otra hora o sala, sin moverla), es que igual la tiene: esa sí sale.
    if(b.dias.includes(dia)){const c=cambios[fecha];if((!c||!c.fecha)&&(!feriado||c&&!c.noVoy))poner(fecha,c);}
    for(const original of Object.keys(cambios))if(cambios[original].fecha===fecha)poner(original,cambios[original]);
  }
  return out;
}
// Los ramos de 2026-2 sin archivar volvían a mostrar sus clases en marzo, y los
// de 2027-1 cargados en enero las mostraban en pleno verano. Una clase existe
// solo dentro de su semestre: marzo a julio, agosto a diciembre, o el verano.
// Son bordes anchos para todas las universidades, no el calendario de cada una.
// Sin período conocido, como siempre.
function fechaEnPeriodoClases(fecha,periodo){
  const m=/^(\d{4})-([12v])$/.exec(periodo||'');
  if(!m)return true;
  const [desde,hasta]=m[2]==='1'?['02-22','07-31']:m[2]==='2'?['07-20','12-31']:['01-01','02-28'];
  return fecha>=`${m[1]}-${desde}`&&fecha<=`${m[1]}-${hasta}`;
}
// Función única para Inicio y el payload nativo. Sin S, notas, red ni guardados.
// `periodo` puede ser uno para todos o una función por ramo: en enero conviven
// los de 2026-2 sin archivar y el de TAV, y las clases del TAV no salían.
function ramosConClasesEn(ramos,fecha,periodo){
  return (ramos||[]).filter(r=>fechaEnPeriodoClases(fecha,typeof periodo==='function'?periodo(r):periodo));
}
// `soloHoy`: para la frase de Inicio, sin la semana ni las siglas, que se buscan
// en el catálogo y son lo lento. Con la semana, cada ramo la busca una sola vez.
function resumenHorarioClases(ramos,ahora=new Date(),periodo=null,soloHoy=false){
  const ms=new Date(ahora).getTime(),fechaHoy=fechaHorarioChile(ms),clases=[],siglas=new Map();
  const sigla=r=>{
    if(soloHoy)return null;
    if(!siglas.has(r))siglas.set(r,(typeof siglaDeRamo==='function'?siglaDeRamo(r):r.sigla)||null);
    return siglas.get(r);
  };
  const [a,m,d]=fechaHoy.split('-').map(Number);
  for(let offset=0;offset<=(soloHoy?0:7);offset++){
    const civil=new Date(Date.UTC(a,m-1,d+offset,12)),fecha=civil.toISOString().slice(0,10);
    for(const c of clasesDeFechaHorario(ramosConClasesEn(ramos,fecha,periodo),fecha)){
      // Una clase a la que no va (siempre o ese día) no sale en el widget ni en los avisos.
      if(c.noVoy)continue;
      const r=c.ramo,inicioAt=instanteHorarioChile(fecha,c.inicio),finAt=instanteHorarioChile(fecha,c.fin);
      if(!inicioAt||!finAt)continue;
      clases.push({id:String(r.id)+':'+c.bloque.id+':'+fecha+(c.original!==fecha?':'+c.original:''),ramoId:r.id,ramo:r.nombre,
        sigla:sigla(r),
        fecha,inicio:c.inicio,fin:c.fin,inicioAt,finAt,sala:c.sala||null,tipo:c.bloque.tipo||null,
        enlace:'cl.gradehub.app://ramo/'+encodeURIComponent(r.id)});
    }
  }
  clases.sort((x,y)=>x.inicioAt.localeCompare(y.inicioAt)||x.finAt.localeCompare(y.finAt)||String(x.ramoId).localeCompare(String(y.ramoId))||x.id.localeCompare(y.id));
  const clasesHoy=clases.filter(c=>c.fecha===fechaHoy);
  const clasesProximas=clases.filter(c=>Date.parse(c.finAt)>ms);
  const enCurso=clasesProximas.find(c=>Date.parse(c.inicioAt)<=ms);
  return {zonaHoraria:globalThis.GH_HORA_PAIS?.zona||ZONA_HORARIO,fechaHoy,clasesHoy,proximaClase:enCurso||clasesProximas[0]||null,clasesProximas};
}
const diasBloqueHorario=b=>DIAS_HORARIO.filter(([k])=>b.dias.includes(k)).map(([,nombre])=>nombre.slice(0,3).toLowerCase()).join(', ');
// Rediseño 2026-12: el horario es una fila de «Sobre el ramo». La sección ya
// viene en el HTML; si falta (otra pantalla vieja), se crea tras las evaluaciones.
function pintarHorarioRamo(r){
  const lista=document.getElementById('cat-list');if(!lista||typeof lista.insertAdjacentElement!=='function')return;
  let caja=document.getElementById('ramo-horario');
  if(!caja){caja=document.createElement('section');caja.id='ramo-horario';caja.className='horario-ficha';lista.insertAdjacentElement('afterend',caja);}
  const bloques=copiarHorario(r.horario);
  const linea=b=>`${diasBloqueHorario(b)} ${b.inicio}–${b.fin}${b.noVoy?' (no vas)':''}`;
  const resumen=!bloques.length?'Agrega tus clases':linea(bloques[0])+(bloques.length>1?` y ${bloques.length-1} más`:'');
  caja.innerHTML=`<button type="button" class="ficha-fila" data-editar-horario aria-label="${esc(`Horario: ${resumen}. ${bloques.length?'Editar':'Agregar bloque'}`)}"><span class="ficha-fila-ico" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span><span class="ficha-fila-txt">Horario<small>${esc(resumen)}</small></span><svg class="ic ficha-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`;
  caja.querySelector('[data-editar-horario]').addEventListener('click',()=>abrirHorarioRamo(r.id));
}
// La hoja de edición sirve para un ramo guardado y para la revisión de la foto
// (bloques que todavía no se guardan). `alGuardar(bloques)` decide qué hacer
// con lo validado y devuelve un texto de error si no pudo guardarlo.
// Los bloques de una U (y carrera) o null. Devuelve copias: quien la llama no
// puede cambiar la tabla.
function bloquesHorarioDe(tenant,carrera){
  const regla=BLOQUES_HORARIO_POR_TENANT[tenant];
  let clave=typeof regla==='string'?regla:null;
  if(regla&&Array.isArray(regla.porCarrera)){
    const fila=regla.porCarrera.find(([re])=>re.test(String(carrera||'')));
    clave=fila?fila[1]:null;
  }
  const t=clave&&BLOQUES_HORARIO[clave];
  if(!t)return null;
  return {clave,nombre:t.nombre,bloques:t.bloques.map(b=>({...b})),almuerzo:t.almuerzo?[...t.almuerzo]:null,porConfirmar:!!t.porConfirmar,fuente:t.fuente};
}
// Bloques de la U para elegir en el editor (Lucas, 2026-12-16): cada módulo y
// los pares seguidos (clases de dos módulos, comunes en la UAndes y la
// UChile), sin cruzar el almuerzo. Sin tabla para la U o la carrera, null y el
// editor queda con la hora escrita, como siempre. Función pura.
function opcionesBloquesEditor(tenant,carrera){
  const t=typeof bloquesHorarioDe==='function'?bloquesHorarioDe(tenant,carrera):null;
  if(!t||!t.bloques.length)return null;
  const min=h=>{const [a,b]=String(h).split(':').map(Number);return a*60+b;};
  const solos=t.bloques.map(b=>({valor:b.inicio+'|'+b.fin,texto:`${b.rotulo||b.etiqueta} · ${b.inicio}–${b.fin}`}));
  const pares=[];
  for(let i=0;i+1<t.bloques.length;i++){
    const a=t.bloques[i],b=t.bloques[i+1];
    if(t.almuerzo&&a.fin===t.almuerzo[0])continue;
    if(min(b.inicio)-min(a.fin)>20)continue;
    pares.push({valor:a.inicio+'|'+b.fin,texto:`${a.rotulo||a.etiqueta} y ${b.rotulo||b.etiqueta} · ${a.inicio}–${b.fin}`});
  }
  return {nombre:t.nombre,solos,pares};
}
function selectBloquesEditor(opciones,b,i){
  if(!opciones)return '';
  const actual=(b.inicio||'')+'|'+(b.fin||'');
  const op=o=>`<option value="${esc(o.valor)}"${o.valor===actual?' selected':''}>${esc(o.texto)}</option>`;
  const elegido=opciones.solos.concat(opciones.pares).some(o=>o.valor===actual);
  return `<label class="horario-modulo">${esc(opciones.nombre)}<select name="modulo" data-modulo="${i}">
    <option value=""${elegido?'':' selected'}>${b.inicio?'Otra hora':'Elige el módulo'}</option>
    <optgroup label="Un módulo">${opciones.solos.map(op).join('')}</optgroup>
    ${opciones.pares.length?`<optgroup label="Dos seguidos">${opciones.pares.map(op).join('')}</optgroup>`:''}</select></label>`;
}
// Cancelar, Escape y el atrás de la app cerraban el editor y botaban los
// bloques escritos sin preguntar (#1376), igual que pasaba en ponderaciones.
// Si el formulario cambió desde que se abrió, se pregunta antes de descartarlo;
// recién ahí corre el `alCancelar` de quien abrió el editor.
let _cancelarEditorHorario=null;
// Qué le falta a un bloque que no pasó `bloqueHorarioValido`: el texto y los
// campos por marcar, en el orden en que están en el formulario.
function errorBloqueHorario(b,n){
  const faltan=[[b.dias.length>0,'dia','el día'],[horaHorarioValida(b.inicio),'inicio','la hora de inicio'],[horaHorarioValida(b.fin),'fin','la hora de fin']].filter(([ok])=>!ok);
  if(!faltan.length)return {texto:`Bloque ${n}: la hora de fin tiene que ser posterior a la de inicio.`,campos:['fin']};
  const nombres=faltan.map(f=>f[2]),ultimo=nombres.pop();
  return {texto:`Bloque ${n}: ${nombres.length?`faltan ${nombres.join(', ')} y`:'falta'} ${ultimo}.`,campos:faltan.map(f=>f[1])};
}
function editorHorarioAbierto(){
  return !!_cancelarEditorHorario&&document.getElementById('modal').classList.contains('open')&&!!document.querySelector('#modal-content .horario-editor');
}
function cancelarEditorHorario(){
  if(editorHorarioAbierto())_cancelarEditorHorario();else closeModal();
}
function abrirEditorHorario({titulo,bloques:iniciales,agregar=false,alGuardar,alCancelar=closeModal,textoGuardar='Guardar horario'}){
  let bloques=copiarHorario(iniciales);
  // Solo en la app por ahora (lo nuevo va a la app hasta el lanzamiento).
  const opcionesModulo=typeof enAppNativa==='function'&&enAppNativa()?opcionesBloquesEditor(S.tenant,S.carrera):null;
  const nuevo=()=>({id:uid(),dias:[],inicio:'',fin:'',sala:'',tipo:''});
  if(!bloques.length||agregar)bloques.push(nuevo());
  const caja=document.getElementById('modal-content');
  // «Voy a esta clase» viene del interruptor del bloque. Si un formulario no lo
  // trae, se conserva la marca del bloque con el mismo id: editar la sala no
  // borra lo que se marcó.
  const leer=()=>{const noVoy=new Set(bloques.filter(b=>b.noVoy).map(b=>b.id)),cambios=new Map(bloques.filter(b=>b.cambios).map(b=>[b.id,b.cambios]));
    bloques=[...caja.querySelectorAll('[data-horario-bloque]')].map(row=>{const voy=row.querySelector('[name=voy]');
    return {id:row.dataset.horarioBloque,
    dias:[...row.querySelectorAll('[name=dia]:checked')].map(n=>n.value),
    ...Object.fromEntries(['inicio','fin','sala','tipo'].map(k=>[k,row.querySelector('[name='+k+']').value])),
    ...((voy?!voy.checked:noVoy.has(row.dataset.horarioBloque))?{noVoy:true}:{}),
    ...(cambios.has(row.dataset.horarioBloque)?{cambios:cambios.get(row.dataset.horarioBloque)}:{})};});};
  const pintar=()=>{
    caja.innerHTML=`<form class="horario-editor" novalidate><h2 class="modal-title">${esc(titulo)}</h2>
      <p class="modal-desc">Se repite cada semana. Horas de Chile.</p><div class="horario-bloques">${bloques.map((b,i)=>`
      <fieldset data-horario-bloque="${esc(b.id)}"><legend>Bloque ${i+1}</legend>
        <div class="horario-dias" role="group" aria-label="Días del bloque ${i+1}">${DIAS_HORARIO.map(([k,n])=>`<label><input type="checkbox" name="dia" value="${k}"${b.dias.includes(k)?' checked':''}><span aria-hidden="true">${esc(n.slice(0,3))}</span><span class="horario-sr">${esc(n)}</span></label>`).join('')}</div>
        <div class="horario-campos">${selectBloquesEditor(opcionesModulo,b,i)}<label>Inicio<input type="time" name="inicio" step="60" required value="${esc(b.inicio)}"></label><label>Fin<input type="time" name="fin" step="60" required value="${esc(b.fin)}"></label>
        <label><span>Sala <small>(opcional)</small></span><input type="text" name="sala" maxlength="100" value="${esc(b.sala)}" placeholder="Ej.: K201"></label>
        <label><span>Tipo <small>(opcional)</small></span><input type="text" name="tipo" maxlength="${NOMBRE_MAX}" value="${esc(b.tipo)}" placeholder="Cátedra, ayudantía…"${listaSugerencias('horario-tipos')}></label></div>
        <label class="horario-voy"><span>Voy a esta clase</span><input type="checkbox" role="switch" name="voy"${b.noVoy?'':' checked'}></label>
        <div class="horario-bloque-acciones"><button type="button" data-copiar="${i}" class="horario-accion">Copiar bloque</button><button type="button" data-quitar="${i}" class="horario-accion">Quitar</button></div>
      </fieldset>`).join('')}</div>
      <datalist id="horario-tipos">${['Cátedra','Ayudantía','Laboratorio','Taller'].map(t=>`<option value="${t}">`).join('')}</datalist>
      <button type="button" class="horario-accion" data-agregar-bloque>+ Agregar bloque</button>
      <p class="horario-error" id="horario-editor-error" role="alert" tabindex="-1"></p><div class="modal-btns"><button type="button" class="btn-cancel" data-cancelar-horario>Cancelar</button><button type="submit" class="btn-confirm">${esc(textoGuardar)}</button></div></form>`;
    caja.querySelector('[data-cancelar-horario]').addEventListener('click',cancelar);
    // Elegir un módulo llena inicio y fin; escribir la hora a mano deja el
    // selector en «Otra hora» si ya no calza con ningún módulo.
    caja.querySelectorAll('[data-horario-bloque]').forEach(row=>{
      const sel=row.querySelector('[name=modulo]');if(!sel)return;
      const ini=row.querySelector('[name=inicio]'),fin=row.querySelector('[name=fin]');
      sel.addEventListener('change',()=>{if(!sel.value)return;const [a,b]=sel.value.split('|');ini.value=a;fin.value=b;});
      const sincronizar=()=>{const v=ini.value+'|'+fin.value;sel.value=[...sel.options].some(o=>o.value===v)?v:'';if(!sel.value&&sel.options[0])sel.options[0].textContent='Otra hora';};
      ini.addEventListener('input',sincronizar);fin.addEventListener('input',sincronizar);
    });
    const enfocarUltimo=()=>caja.querySelectorAll('[data-horario-bloque]')[bloques.length-1]?.querySelector('input')?.focus();
    caja.querySelector('[data-agregar-bloque]').addEventListener('click',()=>{leer();bloques.push(nuevo());pintar();enfocarUltimo();});
    caja.querySelectorAll('[data-copiar]').forEach(b=>b.addEventListener('click',()=>{leer();bloques.push({...bloques[+b.dataset.copiar],id:uid(),dias:[...bloques[+b.dataset.copiar].dias],cambios:undefined});pintar();enfocarUltimo();}));
    caja.querySelectorAll('[data-quitar]').forEach(b=>b.addEventListener('click',()=>{leer();bloques.splice(+b.dataset.quitar,1);pintar();caja.querySelector('[data-agregar-bloque]').focus();}));
    const form=caja.querySelector('form'),error=caja.querySelector('.horario-error');
    const limpiarError=()=>{error.textContent='';caja.querySelectorAll('[aria-invalid]').forEach(c=>{c.removeAttribute('aria-invalid');c.removeAttribute('aria-describedby');});};
    // `change` cubre el selector de módulo, que escribe las horas por código.
    form.addEventListener('input',limpiarError);form.addEventListener('change',limpiarError);
    form.addEventListener('submit',e=>{
      e.preventDefault();leer();limpiarError();
      const indice=bloques.findIndex(b=>!bloqueHorarioValido(b));
      if(indice!==-1){
        const {texto,campos}=errorBloqueHorario(bloques[indice],indice+1),fila=caja.querySelectorAll('[data-horario-bloque]')[indice];
        error.textContent=texto;
        campos.forEach(k=>{const c=fila.querySelector(k==='dia'?'.horario-dias':`[name=${k}]`);c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby','horario-editor-error');});
        fila.querySelector(`[name=${campos[0]}]`).focus();return;
      }
      const problema=alGuardar(copiarHorario(bloques));
      if(problema){error.textContent=problema;error.focus();}
    });
  };
  const firma=()=>{leer();return JSON.stringify(bloques);};
  const salir=()=>{if(_cancelarEditorHorario===cancelar)_cancelarEditorHorario=null;alCancelar();};
  const cancelar=()=>{
    if(firma()===firmaInicial){salir();return;}
    showConfirm('¿Descartar los cambios?','Lo que cambiaste en este horario no se ha guardado.',salir,{label:'Descartar',focusCancel:true});
  };
  pintar();openModal();
  // La firma se toma del formulario ya pintado, con el bloque vacío de
  // `agregar` incluido: abrir y cerrar sin tocar nada no pregunta.
  const firmaInicial=firma();
  _cancelarEditorHorario=cancelar;
}
// `agregar` abre con un bloque nuevo al final (Agregar clase, en la Agenda).
// `alGuardado` reemplaza el repintado de la ficha: desde la Agenda no hay ramo
// abierto y renderRamo mandaría a Inicio.
function abrirHorarioRamo(ramoId,{agregar=false,alGuardado=null}={}){
  const ramo=S.ramos.find(r=>r.id===ramoId);if(!ramo||esCuentaProfesor())return;
  const inicial=JSON.stringify(ramo.horario),tenant=S.tenant,cuenta=typeof currentUser==='undefined'?null:currentUser?.id;
  abrirEditorHorario({titulo:`Horario de ${ramo.nombre}`,bloques:ramo.horario,agregar,alGuardar:bloques=>{
    const actual=S.ramos.find(r=>r.id===ramoId);
    if(!actual||tenant!==S.tenant||cuenta!==(typeof currentUser==='undefined'?null:currentUser?.id)||JSON.stringify(actual.horario)!==inicial)
      return 'El ramo o su horario cambió. Cierra y vuelve a abrir para revisarlo.';
    actual.horario=bloques;save();closeModal();
    if(alGuardado)alGuardado();else{renderRamo();renderHome();}
    showToast('Horario guardado');
  }});
}

// ─── «NO VOY» (Lucas, 2026-11-17) ───────────────────────────────────────────
// Marcar las clases a las que no va, por ejemplo las ayudantías. La clase se
// sigue viendo en la semana, apagada, pero no sale en Hoy, en el widget ni en
// los avisos (resumenHorarioClases). Solo escribe `noVoy` en el bloque.
const esAyudantiaHorario=b=>/^ayu/.test(normName(b&&b.tipo||''));
function marcarNoVoyHorario(ramoId,bloqueId,noVoy){
  const ramo=(S.ramos||[]).find(r=>r.id===ramoId);
  if(!ramo||esCuentaProfesor()||!copiarHorario(ramo.horario).some(b=>b.id===bloqueId))return false;
  ramo.horario=copiarHorario(ramo.horario.map(b=>b&&b.id===bloqueId?{...b,noVoy:!!noVoy}:b));
  save();return true;
}
// Todas las ayudantías de todos los ramos de una vez. Devuelve cuántas cambió.
function marcarAyudantiasHorario(noVoy){
  if(esCuentaProfesor())return 0;
  let cambiadas=0;
  (S.ramos||[]).forEach(r=>{
    if(!Array.isArray(r.horario)||!r.horario.some(b=>esAyudantiaHorario(b)&&!!b.noVoy!==!!noVoy))return;
    r.horario=copiarHorario(r.horario.map(b=>{if(!esAyudantiaHorario(b)||!!b.noVoy===!!noVoy)return b;cambiadas++;return {...b,noVoy:!!noVoy};}));
  });
  if(cambiadas)save();
  return cambiadas;
}
// Al reemplazar un horario (foto, BuscaCursos), la marca y los cambios de un
// día siguen en el bloque que es la misma clase: mismos días, horas y tipo.
function conservarNoVoyHorario(antes,nuevos){
  const clave=b=>[b.dias.join(''),b.inicio,b.fin,normName(b.tipo||'')].join('|');
  const previas=new Map(copiarHorario(antes).filter(b=>b.noVoy||b.cambios).map(b=>[clave(b),b]));
  return copiarHorario(nuevos).map(b=>{const p=previas.get(clave(b));
    return p?{...b,...(p.noVoy?{noVoy:true}:{}),...(p.cambios?{cambios:p.cambios}:{})}:b;});
}
// ─── SOLO ESTE DÍA (Martín, 2026-12-03) ─────────────────────────────────────
// `fecha` es el día en que tocaba la clase. `cambio`: {noVoy:true}, o
// {inicio,fin,fecha?,sala?}; null vuelve ese día al horario de siempre. Un
// cambio igual a la clase de siempre no se guarda. Solo escribe `cambios`.
function cambiarDiaHorario(ramoId,bloqueId,fecha,cambio){
  const ramo=(S.ramos||[]).find(r=>r.id===ramoId);
  if(!ramo||esCuentaProfesor()||!fechaHorarioValida(fecha))return false;
  const bloques=copiarHorario(ramo.horario),b=bloques.find(x=>x.id===bloqueId);
  if(!b||!b.dias.includes(diaDeFechaHorario(fecha)))return false;
  let nuevo=cambio||null;
  if(nuevo&&!nuevo.noVoy){
    if(!horaHorarioValida(nuevo.inicio)||!horaHorarioValida(nuevo.fin)||nuevo.fin<=nuevo.inicio||(nuevo.fecha!==undefined&&!fechaHorarioValida(nuevo.fecha)))return false;
    const sala=typeof nuevo.sala==='string'?nuevo.sala.trim().slice(0,100):b.sala;
    const igual=(!nuevo.fecha||nuevo.fecha===fecha)&&nuevo.inicio===b.inicio&&nuevo.fin===b.fin&&sala===b.sala;
    nuevo=igual?null:{inicio:nuevo.inicio,fin:nuevo.fin,...(nuevo.fecha&&nuevo.fecha!==fecha?{fecha:nuevo.fecha}:{}),...(sala!==b.sala?{sala}:{})};
  }
  const cambios={...(b.cambios||{})};
  if(nuevo)cambios[fecha]=nuevo;else delete cambios[fecha];
  ramo.horario=copiarHorario(bloques.map(x=>x.id===bloqueId?{...x,cambios}:x));
  save();return true;
}
