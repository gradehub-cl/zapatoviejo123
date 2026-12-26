// «Calificar ramo»: el formulario y su envío. Va en hojas.js, que se baja al
// abrirlo. Cuándo se ofrece y la entrada siguen en src/render-main/ramo-calificar.js.
const RAMO_CHIPS_MAX=8;
let versionCalificarRamo=0;
// «TAV 2027» en la hoja; al servidor va «2027-v».
function periodoOpinionTexto(c){return (typeof etiquetaDeCodigo==='function'&&etiquetaDeCodigo(c.p_periodo,c.tenant))||c.p_periodo;}
// asistencia: true, false o null («No sé»); undefined es no haber respondido.
function payloadCalificarRamo(c,{carga,facilidad,asistencia,recomienda,etiquetas=[]}={}){
 const ids=new Set(RAMO_ETIQUETAS.map(e=>e.id)),escala=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max;
 if(!escala(carga,4)||!escala(facilidad,5)||!(asistencia===null||typeof asistencia==='boolean')||typeof recomienda!=='boolean')throw Error('Responde todas las preguntas.');
 if(!Array.isArray(etiquetas)||etiquetas.length>3||etiquetas.some(e=>!ids.has(e)))throw Error('Elige hasta 3 etiquetas de la lista.');
 return {...argumentosCalificarRamo(c),p_carga:carga,p_facilidad:facilidad,p_asistencia:asistencia,p_recomienda:recomienda,p_etiquetas:[...new Set(etiquetas)]};
}
// Formulario nuevo (servidor con `version: 2`): sin horas a la semana (las
// guardadas no se tocan) y con etiquetas escritas. Mismas reglas que
// ramo_opinar en SQL (Lucas, 2026-11-18).
// recomienda: 3 = Sí, 2 = Más o menos, 1 = No.
// sinRecomendar: ramo de malla coordinado, donde no se pregunta; se conserva
// el nivel que ya tenía la opinión (o queda vacío).
function payloadOpinarRamo(c,{facilidad,asistencia,recomienda,etiquetas=[],otros=[],sinRecomendar=false}={}){
 const ids=new Set(RAMO_ETIQUETAS.map(e=>e.id)),escala=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max;
 if(!escala(facilidad,5)||!(asistencia===null||typeof asistencia==='boolean')||!(sinRecomendar?recomienda==null||escala(recomienda,3):escala(recomienda,3)))throw Error('Responde todas las preguntas.');
 const lista=[...new Set(Array.isArray(etiquetas)?etiquetas:[])];
 if(lista.some(e=>!ids.has(e)))throw Error('Elige hasta 3 etiquetas de la lista.');
 const escritas=[];
 for(const t of Array.isArray(otros)?otros:[]){
  const limpio=String(t||'').replace(/\s+/g,' ').trim();
  if([...limpio].length<3||[...limpio].length>40)throw Error('Escribe etiquetas de 3 a 40 caracteres.');
  if(!escritas.some(x=>normalEtiquetaEscrita(x)===normalEtiquetaEscrita(limpio)))escritas.push(limpio);
 }
 if(lista.length+escritas.length>3)throw Error('Elige hasta 3 etiquetas.');
 return {...argumentosCalificarRamo(c),p_facilidad:facilidad,p_asistencia:asistencia,p_recomienda_nivel:recomienda??null,p_etiquetas:lista,p_otros:escritas};
}
// Las etiquetas que se ofrecen salen de lo que más se elige en el ramo. Sin
// datos (o sin la RPC) queda la lista fija. Las propias siempre se ven.
//  sug: {disponible, orden:[ids], sin_uso:[ids], propias:[textos]}
// Devuelve [{id}] para las de la lista y [{texto}] para las escritas.
function etiquetasSugeridasRamo(sug,mias=[],escritas=[]){
 const base=RAMO_ETIQUETAS.map(e=>e.id),valida=id=>base.includes(id);
 const propias=escritas.map(texto=>({texto}));
 if(!sug||sug.disponible!==true)return [...base.map(id=>({id})),...propias];
 const orden=[...new Set((Array.isArray(sug.orden)?sug.orden:[]).filter(valida))];
 const sinUso=new Set((Array.isArray(sug.sin_uso)?sug.sin_uso:[]).filter(valida));
 const vistos=new Set(escritas.map(normalEtiquetaEscrita));
 const textos=[];
 for(const t of Array.isArray(sug.propias)?sug.propias:[]){
  const n=normalEtiquetaEscrita(t);if(typeof t!=='string'||!n||vistos.has(n))continue;vistos.add(n);textos.push({texto:t.trim(),sugerida:true});
 }
 // Prioridad: las más elegidas, después las escritas que repiten tres o más,
 // y al final el resto de la lista que alguien usa. Hasta ocho.
 const candidatas=[...orden.map(id=>({id})),...textos,...base.filter(id=>!orden.includes(id)&&!sinUso.has(id)).map(id=>({id}))];
 const visibles=candidatas.slice(0,RAMO_CHIPS_MAX);
 // Lo que la persona ya eligió nunca desaparece.
 for(const id of mias)if(valida(id)&&!visibles.some(x=>x.id===id))visibles.push({id});
 return [...visibles,...propias];
}
// Nivel guardado (3, 2 o 1) o, en una opinión antigua, su Sí o No.
function nivelRecomiendaRamo(mia){
 const n=Number(mia?.recomienda_nivel);
 if(n>=1&&n<=3&&Number.isInteger(n))return n;
 return mia?.recomienda===true?3:mia?.recomienda===false?1:null;
}
// «¿Lo recomendarías?» no sirve en un ramo obligatorio: igual hay que tomarlo
// (Lucas, 2026-11-18). Solo en uno de malla coordinado no se pregunta. En uno
// no coordinado se mantiene: el encabezado ya dice la sección y el profe, así
// que recomendar el ramo es recomendarlo con ese profe. Devuelve 'ramo' o null.
function ramoEnMallaPropia(r,tenant){
 try{
  const nombres=[r?.origen?.ramoKey,r?.nombre].filter(x=>typeof x==='string'&&x.trim()).map(normName);
  if(!nombres.length)return false;
  const malla=tenant===S.tenant&&typeof mallaDeCarrera==='function'?mallaDeCarrera(tenant,S.carrera):null;
  if(malla)return Object.values(malla).some(sem=>Array.isArray(sem)&&sem.some(n=>nombres.includes(normName(n))));
  return typeof ramoDeLaMalla==='function'&&nombres.some(n=>ramoDeLaMalla(n,tenant));
 }catch(e){return false;}
}
async function preguntaRecomendarRamo(r,tenant){
 if(!ramoEnMallaPropia(r,tenant))return 'ramo';
 try{return await coordinacionResumenRamo(r,tenant)===false?'ramo':null;}catch(e){return null;}
}
function errorCalificarRamo(e,accion='guardar'){
 if(/PGRST202|42883/.test(String(e?.code)))return 'Las calificaciones de ramos aún no están disponibles.';
 if(/profesor no califica/.test(String(e?.message)))return 'Las cuentas de profesor no califican ramos.';
 if(/no sincronizados/.test(String(e?.message)))return 'Este ramo o sección aún no está sincronizado. Intenta de nuevo en un momento.';
 if(/texto no permitido/.test(String(e?.message)))return 'Esa etiqueta no se puede usar.';
 if(/etiquetas/.test(String(e?.message)))return 'Elige hasta 3 etiquetas.';
 return `No pudimos ${accion} tu opinión. Revisa tu conexión e intenta de nuevo.`;
}
// «2026-2 · Sección 1» y, si el ramo no es coordinado, «· con <profesor>»:
// cada profesor arma sus pruebas, así que la opinión es de esa sección con ese
// profesor (Lucas, 2026-11-18). El nombre sale de la ficha ya abierta o del
// registro de docentes del semestre vigente; si no se sabe, no se pone.
async function subtituloCalificarRamo(r,c){
 const base=`${periodoOpinionTexto(c)} · Sección ${c.p_seccion}`;
 try{
  const coordinado=typeof coordinacionResumenRamo==='function'?await coordinacionResumenRamo(r,c.tenant):null;
  if(coordinado===true||c.p_periodo!==periodoOpinionDe(r))return base;
  let d=typeof docenteFichaDeRamo==='function'?docenteFichaDeRamo(r):null,nombre=d&&(d.nombre||d.mio);
  if(!nombre&&typeof contextoDocente==='function'&&contextoDocente(r)){
   const {data,error}=await supabaseClient.rpc('profesor_docente_estado',contextoDocente(r));
   const fila=(Array.isArray(data)?data[0]:data)||{};
   if(!error)nombre=limpiarTextoProfesor(fila.nombre_publico||fila.mi_nombre,100);
  }
  return nombre?`${base} · con ${nombreCorto(nombre)}`:base;
 }catch(e){return base;}
}
async function abrirCalificarRamo(r,{periodo=periodoOpinionDe(r),alVolver=null,desde='ficha'}={}){
 const c=contextoCalificarRamo(r,periodo);if(!c||typeof supabaseClient==='undefined'||!supabaseClient)return false;
 const cuenta=currentUser.id,cliente=supabaseClient,caja=document.getElementById('modal-content'),version=++versionCalificarRamo;if(!caja)return false;
 const vigente=()=>version===versionCalificarRamo&&currentUser?.id===cuenta&&supabaseClient===cliente&&caja.isConnected!==false&&document.getElementById('modal')?.classList.contains('open')
  &&JSON.stringify(contextoCalificarRamo(r,periodo))===JSON.stringify(c);
 const cerrar=(guardado=false)=>alVolver?alVolver(guardado):closeModal();
 // Mientras llega la opinión se pinta la forma del formulario de hoy (ayuda,
 // escala, asistencia, recomendar, etiquetas y botones) para que la hoja no
 // salte al cargar, en la web y en la app por igual. Semestre y sección ya se
 // saben; el profesor llega después. El texto de siempre es solo respaldo si
 // no existe esqueletoHTML.
 const esqueleto=typeof esqueletoHTML==='function';
 const piezas=(n,clase)=>`<span class="esq ${clase}"></span>`.repeat(n);
 const grupoEsq=(control,nota='')=>`<div class="rc-esq-grupo"><div class="rc-esq-leyenda"><span class="esq esq-barra"></span>${nota}</div>${control}</div>`;
 caja.innerHTML=esqueleto
  ?`<div class="modal-title">Calificar ramo</div><p class="rc-nombre">${esc(r.nombre)} <small>${esc(`${periodoOpinionTexto(c)} · Sección ${c.p_seccion}`)}</small></p>${esqueletoHTML('Cargando tu opinión',
    `<div class="rc-ayuda">${piezas(2,'esq-barra')}</div>`
    +grupoEsq(`<div class="rc-escala">${piezas(5,'rc-esq-opcion')}</div><div class="rc-extremos">${piezas(2,'esq-barra')}</div>`)
    +grupoEsq(`<div class="rc-asistencia">${piezas(3,'rc-esq-opcion')}</div>`)
    +grupoEsq(`<div class="rc-recomienda rc-recomienda-3">${piezas(3,'rc-esq-opcion')}</div>`)
    +grupoEsq(`<div class="rc-etiquetas">${piezas(9,'rc-esq-opcion rc-esq-chip')}</div>`,'<span class="esq esq-barra rc-esq-nota"></span>'),'rc-esqueleto')}<div class="modal-btns"><button type="button" class="btn-cancel" data-rc-cerrar>Volver</button></div>`
  :`<div class="modal-title">Calificar ramo</div><p class="rc-nombre">${esc(r.nombre)}</p><p role="status">Cargando tu opinión…</p><button type="button" class="btn-cancel" data-rc-cerrar>Volver</button>`;
 caja.querySelector('[data-rc-cerrar]').onclick=()=>cerrar();openModal();
 try{
  const [{data:estado,error},subtitulo,recomendar]=await Promise.all([cliente.rpc('ramo_calificacion_estado',argumentosCalificarRamo(c)),subtituloCalificarRamo(r,c),preguntaRecomendarRamo(r,c.tenant)]);if(error)throw error;if(!vigente()||!caja.querySelector('[data-rc-cerrar]'))return false;
  if(!estado?.puede_calificar)throw Error('no disponible');
  const mia=estado.mia||{},seleccion=new Set(mia.etiquetas||[]);
  const radios=(nombre,opciones,valor)=>opciones.map(([v,t])=>`<label class="rc-opcion"><input type="radio" name="${nombre}" value="${v}"${String(valor)===String(v)?' checked':''}><span>${esc(t)}</span></label>`).join('');
  // Con `version: 2` el servidor acepta el formulario nuevo; sin ella (SQL aún
  // no aplicado) sigue el anterior, para no perder respuestas.
  const v2=estado.version===2;
  let sugeridas=null;
  if(v2){
   try{const {data,error:e2}=await cliente.rpc('ramo_etiquetas_sugeridas',argumentosCalificarRamo(c));if(!e2)sugeridas=data;}catch(e){}
   if(!vigente()||!caja.querySelector('[data-rc-cerrar]'))return false;
  }
  const escritasMias=v2&&Array.isArray(mia.otros)?mia.otros.filter(t=>typeof t==='string'&&t.trim()):[];
  const chipEscrita=(texto,marcada)=>`<label class="rc-etiqueta rc-escrita"><input type="checkbox" name="escrita" value="${esc(texto)}"${marcada?' checked':' data-rc-sugerida'}><span>${esc(texto)}</span></label>`;
  const chips=v2?etiquetasSugeridasRamo(sugeridas,[...seleccion],escritasMias):RAMO_ETIQUETAS.map(e=>({id:e.id}));
  const etiquetasHTML=`<fieldset><legend>¿Cómo era? <small>Hasta 3 · opcional</small></legend><div class="rc-etiquetas">${chips.map(x=>x.id
    ?`<label class="rc-etiqueta"><input type="checkbox" name="etiqueta" value="${esc(x.id)}"${seleccion.has(x.id)?' checked':''}><span>${esc(RAMO_ETIQUETAS.find(e=>e.id===x.id).texto)}</span></label>`
    :chipEscrita(x.texto,!x.sugerida)).join('')}${v2?'<label class="rc-etiqueta rc-otro"><input type="checkbox" name="otro" data-rc-otro><span>Otro</span></label>':''}</div>
    ${v2?'<div class="rc-otro-campo" hidden><input type="text" class="rc-otro-texto" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Tu etiqueta" aria-label="Escribe tu etiqueta" aria-describedby="rc-otro-cuenta"><span id="rc-otro-cuenta" class="rc-otro-cuenta">0/40</span><button type="button" class="docente-link" data-rc-agregar>Agregar</button></div>':''}</fieldset>`;
  const preguntas={
   facilidad:`<fieldset aria-describedby="rc-facilidad-extremos"><legend>¿Qué tan fácil era sacarse buena nota?</legend><div class="rc-escala">${radios('facilidad',[1,2,3,4,5].map(n=>[n,String(n)]),mia.facilidad)}</div><div class="rc-extremos" id="rc-facilidad-extremos"><span>Muy difícil</span><span>Muy fácil</span></div></fieldset>`,
   carga:`<fieldset><legend>¿Cuántas horas a la semana le dedicaste fuera de clases?</legend><div class="rc-cargas">${radios('carga',RAMO_CARGAS.map((t,i)=>[i+1,t]),mia.carga)}</div></fieldset>`,
   asistencia:`<fieldset><legend>¿Se tomaba asistencia?</legend><div class="rc-asistencia">${radios('asistencia',[['si','Sí'],['no','No'],['nose','No sé']],mia.asistencia===true?'si':mia.asistencia===false?'no':estado.mia?'nose':null)}</div></fieldset>`,
   recomienda:v2
    // Sí / Más o menos / No. Una opinión antigua (solo Sí o No) se lee igual.
    ?recomendar===null?'':`<fieldset><legend>¿Lo recomendarías?</legend><div class="rc-recomienda rc-recomienda-3">${radios('recomienda',[[3,'Sí'],[2,'Más o menos'],[1,'No']],nivelRecomiendaRamo(mia))}</div></fieldset>`
    :`<fieldset><legend>¿Lo recomendarías?</legend><div class="rc-recomienda">${radios('recomienda',[[1,'Sí'],[0,'No']],mia.recomienda===true?1:mia.recomienda===false?0:null)}</div></fieldset>`,
  };
  // Formulario nuevo: sin horas y recomendar antes de las etiquetas (Lucas, 2026-11-18).
  const orden=v2?[preguntas.facilidad,preguntas.asistencia,preguntas.recomienda,etiquetasHTML]
   :[preguntas.facilidad,preguntas.carga,preguntas.asistencia,preguntas.recomienda,etiquetasHTML];
  caja.innerHTML=`<div class="modal-title">${estado.mia?'Tu opinión del ramo':'Calificar ramo'}</div><p class="rc-nombre">${esc(r.nombre)} <small>${esc(subtitulo)}</small></p><p class="rc-ayuda">Responde por tu sección: si cada profesor evalúa distinto, lo mostramos por separado.</p>
   <form class="rc-form" novalidate>${orden.join('')}
   <p id="rc-error" class="rc-error" role="alert"></p>${estado.mia?'<button type="button" class="docente-link rc-borrar" data-rc-borrar>Borrar mi opinión</button>':''}
   <div class="modal-btns"><button type="button" class="btn-cancel" data-rc-cancelar>Cancelar</button><button type="submit" class="btn-confirm">Guardar</button></div></form>`;
  const form=caja.querySelector('form'),mensaje=form.querySelector('[role=alert]');
  const otroChip=form.querySelector('[data-rc-otro]'),campoOtro=form.querySelector('.rc-otro-campo'),textoOtro=form.querySelector('.rc-otro-texto');
  // Hasta tres entre las de la lista y las escritas; «Otro» abierto ocupa un lugar.
  const limitar=()=>{
   const checks=[...form.querySelectorAll('[name=etiqueta],[name=escrita],[name=otro]')],n=checks.filter(x=>x.checked).length;
   checks.forEach(x=>x.disabled=!x.checked&&n>=3);
   if(otroChip&&campoOtro.hidden===otroChip.checked){campoOtro.hidden=!otroChip.checked;if(otroChip.checked)enfocarEnHoja(textoOtro);}
  };
  form.addEventListener('change',e=>{
   // Desmarcar una escrita propia la quita; una sugerida queda como opción.
   const quitada=e.target.matches('[name=escrita]:not([data-rc-sugerida])')&&!e.target.checked;
   if(quitada)e.target.closest('label').remove();
   if(e.target===otroChip)marcarErrorOtro(textoOtro,mensaje);
   // El foco pasa a «Otro» después de limitar(), que lo habilita si estaba en el máximo.
   limitar();if(quitada)otroChip.focus();
  });limitar();form.querySelector('[data-rc-cancelar]').onclick=()=>cerrar();
  const contarOtro=()=>{form.querySelector('.rc-otro-cuenta').textContent=[...textoOtro.value].length+'/40';};
  // Lo escrito pasa a ser una etiqueta marcada y «Otro» vuelve a quedar libre.
  // Devuelve la casilla que quedó marcada, nueva o repetida, para llevarle el foco.
  const agregarEscrita=()=>{
   const t=textoOtro.value.replace(/\s+/g,' ').trim();
   if([...t].length<3){marcarErrorOtro(textoOtro,mensaje,'Escribe tu etiqueta.');textoOtro.focus();return null;}
   if([...t].length>40){marcarErrorOtro(textoOtro,mensaje,'La etiqueta puede tener hasta 40 caracteres.');textoOtro.focus();return null;}
   marcarErrorOtro(textoOtro,mensaje);mensaje.textContent='';
   const igual=[...form.querySelectorAll('[name=escrita]')].find(x=>normalEtiquetaEscrita(x.value)===normalEtiquetaEscrita(t));
   otroChip.checked=false;
   if(igual)igual.checked=true;else otroChip.closest('label').insertAdjacentHTML('beforebegin',chipEscrita(t,true));
   textoOtro.value='';contarOtro();limitar();
   return igual||otroChip.closest('label').previousElementSibling.querySelector('input');
  };
  if(otroChip){
   textoOtro.addEventListener('input',()=>{contarOtro();marcarErrorOtro(textoOtro,mensaje);});
   textoOtro.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();agregarEscrita()?.focus();}});
   form.querySelector('[data-rc-agregar]').onclick=()=>agregarEscrita()?.focus();
  }
  let enviando=false;
  const guardar=async(rpc,args)=>{
   if(enviando||!vigente()||!form.isConnected)return;enviando=true;const botones=[...form.querySelectorAll('button')];botones.forEach(b=>b.disabled=true);mensaje.textContent='';
   try{
    const {error}=await cliente.rpc(rpc,args);if(error)throw error;
    // Solo desde dónde y si es nueva: nunca el ramo ni lo que respondió.
    if(rpc!=='ramo_calificacion_borrar'&&typeof track==='function')track('opinion_ramo',{desde,nueva:!estado.mia});
    if(!vigente()||!form.isConnected)return;
    marcarAvisoCalificarRamo(c);invalidarResumenRamo(c.tenant,c.clave);const dicho=cerrar(true)===true;if(!dicho)showToast(rpc==='ramo_calificacion_borrar'?'Borramos tu opinión':'Tu opinión quedó guardada');
    if(S.ramos.includes(r)&&currentRamoId===r.id){const opinion=consultarCalificacionRamoFicha(r);renderDocenteRamo(r,opinion);pintarResumenRamoFicha(r,opinion);}
   }catch(e){if(vigente()&&form.isConnected){mensaje.textContent=errorCalificarRamo(e);botones.forEach(b=>b.disabled=false);enviando=false;}}
  };
  form.onsubmit=e=>{
   e.preventDefault();if(otroChip)marcarErrorOtro(textoOtro,mensaje);
   // Dice cuál falta y lleva ahí: con cuatro preguntas, «Responde todas» obligaba a buscarla.
   const falta=[...form.querySelectorAll('fieldset')].find(f=>f.querySelector('input[type=radio]')&&!f.querySelector('input[type=radio]:checked'));
   if(falta){mensaje.textContent=`Falta responder: ${falta.querySelector('legend').textContent.trim()}`;enfocarEnHoja(falta.querySelector('input'));return;}
   try{
    const valor=n=>form.querySelector(`[name=${n}]:checked`)?.value;
    const rec=valor('recomienda'),asis=valor('asistencia');
    const comunes={facilidad:Number(valor('facilidad')),
     asistencia:asis==='si'?true:asis==='no'?false:asis==='nose'?null:undefined,
     etiquetas:[...form.querySelectorAll('[name=etiqueta]:checked')].map(x=>x.value)};
    if(!v2){guardar('ramo_calificar',payloadCalificarRamo(c,{...comunes,recomienda:rec==='1'?true:rec==='0'?false:null,carga:Number(valor('carga'))}));return;}
    comunes.recomienda=v2&&recomendar===null?nivelRecomiendaRamo(estado.mia):Number(rec)||null;
    if(otroChip.checked&&textoOtro.value.trim()&&!agregarEscrita())return;
    guardar('ramo_opinar',payloadOpinarRamo(c,{...comunes,sinRecomendar:recomendar===null,
     otros:[...form.querySelectorAll('[name=escrita]:checked')].map(x=>x.value)}));
   }catch(e){mensaje.textContent=e.message;enfocarEnHoja(form.querySelector('input:not(:checked)'));}
  };
  const borrar=form.querySelector('[data-rc-borrar]');if(borrar)borrar.onclick=()=>showConfirm('¿Borrar tu opinión del ramo?','Se quitarán tus respuestas y etiquetas.',()=>guardar('ramo_calificacion_borrar',argumentosCalificarRamo(c)),{label:'Borrar',danger:true,focusCancel:true});
  enfocarEnHoja(form.querySelector('input'));return true;
 }catch(e){if(vigente()&&caja.querySelector('[data-rc-cerrar]')){
  // El aviso reemplaza al esqueleto: sin su etiqueta ni sus medidas, para que
  // el lector de pantalla lea el mensaje y no «Cargando tu opinión».
  const aviso=caja.querySelector('[role=status]');if(esqueleto){aviso.removeAttribute('aria-label');aviso.className='rc-aviso-carga';}
  // Lo que no se arregla insistiendo se explica; lo demás se puede repetir ahí mismo.
  const texto=errorCalificarRamo(e,'cargar');
  if(texto.startsWith('No pudimos'))pintarFalloCarga(aviso,'tu opinión',()=>abrirCalificarRamo(r,{periodo,alVolver,desde}));
  else aviso.textContent=texto;}return false;}
}
async function ofrecerCalificarRamoTrasProfesor(r){
 const c=contextoCalificarRamo(r);if(!c)return;
 const cuenta=currentUser.id,cliente=supabaseClient,caja=document.getElementById('modal-content');
 try{
  const {data,error}=await cliente.rpc('ramo_calificacion_estado',argumentosCalificarRamo(c));
  if(error||!data?.puede_calificar||data.mia||currentUser?.id!==cuenta||!S.ramos.includes(r)||document.getElementById('modal').classList.contains('open'))return;
  caja.innerHTML=`<div class="modal-title">¿Y el ramo?</div><p class="rc-nombre">${esc(r.nombre)}</p><p>La calificación del profesor quedó guardada.</p><div class="modal-btns"><button type="button" class="btn-cancel" data-rc-no>Ahora no</button><button type="button" class="btn-confirm" data-rc-si>Calificar ramo</button></div>`;
  caja.querySelector('[data-rc-no]').onclick=closeModal;caja.querySelector('[data-rc-si]').onclick=()=>abrirCalificarRamo(r,{desde:'tras_profe'});marcarAvisoCalificarRamo(avisoSegunAvanceRamo(r,c));openModal();enfocarEnHoja(caja.querySelector('[data-rc-si]'));return true;
 }catch(e){return false;}
}
