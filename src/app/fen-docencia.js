// ─── TRAER TODO DESDE LA FEN (solo app) ─────────────────────────────────────
// Como «Traer todo desde Mi UC» (portal-uc.js), para la FEN de la UChile
// (Lucas, 16-12-2026). La persona entra en Docencia Web dentro de la app
// (plugin GradeHubFEN) y el teléfono lee, con esa misma sesión:
//   · Docencia Web › Mis Cursos: ramos del semestre con sección y horario.
//   · Docencia Web › Mis Solemnes / Exámenes: sus fechas.
//   · Docencia Web › Programa de cada sección, cuando el profe subió un PDF.
//   · Registro Curricular › Notas: semestres pasados con nota final y créditos.
// El plugin devuelve celdas de tablas y el texto de cada curso; aquí se leen y
// pasan por las mismas revisiones del horario, las fechas, los semestres
// pasados y el programa en PDF. Nada se guarda sin confirmar, y de lo leído
// solo se usan siglas, secciones, notas, créditos, fechas y salas (nunca el
// nombre, el RUT ni la matrícula). Docencia Web no tiene notas parciales:
// esas siguen llegando por Canvas.
function pluginFEN(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return (typeof enAppNativa==='function'&&enAppNativa()&&cap?.Plugins?.GradeHubFEN)||null;
}
// Docencia Web es de la FEN: el resto de la UChile (carreras UCH-) usa U-Campus.
function fenDocenciaDisponible(){
  return !esCuentaProfesor()&&S.tenant==='fen'&&!(typeof usaMallaUchile==='function'&&usaMallaUchile(S.tenant,S.carrera))&&!!pluginFEN();
}

// ─── Lectores (funciones puras) ─────────────────────────────────────────────
const FEN_TEXTO=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
// "Otoño 2026" → 2026-1, "Primavera 2026" → 2026-2, "Verano 2027" → TAV 2027.
function periodoFen(texto){
  const m=/\b(oto[ñn]o|primavera|verano)\s+(20\d{2})\b/i.exec(String(texto||''));
  if(!m)return null;
  const p=/^oto/i.test(m[1])?'1':/^prim/i.test(m[1])?'2':'v';
  return etiquetaSemestre(Number(m[2]),p);
}
// La FEN escribe la sigla con EN adelante en Docencia Web (ENCON1005) y sin
// él en Registro Curricular (CON1005). GradeHub guarda la de la tabla: CON1005.
function siglaFen(texto){
  const m=/\b(?:EN)?([A-Z]{3}[0-9]{4}[A-Z]?)\s*\/\s*(\d{1,3})\b/.exec(String(texto||'').toUpperCase());
  return m?{sigla:m[1],seccion:Number(m[2])}:null;
}
const NOTA_FEN_RE=/^[1-7][.,][0-9]$/;
// Registro Curricular › Notas: una fila por ramo (Cátedra, Nombre, Situación,
// Nota, UD, Categoría, Tipo, Extrac., Profesor) bajo una fila con el semestre.
// Lo reconocido, convalidado o sin nota numérica no va al promedio: se cuenta
// como omitido, igual que en la ficha UC.
function leerNotasFen(filas){
  const out=[],vistos=new Set();
  let periodo=null,omitidos=0;
  for(const f of Array.isArray(filas)?filas:[]){
    const celdas=(Array.isArray(f)?f:[]).map(FEN_TEXTO);
    const llenas=celdas.filter(Boolean);
    if(!llenas.length)continue;
    const p=llenas.length<=2?periodoFen(llenas.join(' ')):null;
    if(p){periodo=p;continue;}
    const id=siglaFen(celdas[0]);
    if(!id||celdas.length<=4)continue;
    const nota=celdas[3],situacion=celdas[2]||'',categoria=celdas[5]||'';
    if(!NOTA_FEN_RE.test(nota)||Number(nota.replace(',','.'))>7||/reconoc|convalid|homolog|retir|anulad|pendiente|inscrit/i.test(situacion+' '+categoria)){omitidos++;continue;}
    const clave=id.sigla+'|'+periodo;
    if(vistos.has(clave))continue;
    vistos.add(clave);
    const ud=Number(celdas[4]);
    out.push({sigla:id.sigla,nombre:nombreFen(celdas[1])||id.sigla,nota:Number(nota.replace(',','.')),
      creditos:Number.isInteger(ud)&&ud>0&&ud<=30?ud:null,periodo});
  }
  return {filas:out,omitidos};
}
// "CONTABILIDAD" → "Contabilidad"; las siglas cortas (II, IV) se quedan.
function nombreFen(texto){
  const t=FEN_TEXTO(texto).slice(0,NOMBRE_MAX);
  if(!t||t!==t.toUpperCase())return t;
  const menores=new Set(['de','del','la','las','los','el','y','e','en','a','para','con','por']);
  return t.toLowerCase().split(' ').map((w,i)=>/^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/.test(w)?w.toUpperCase()
    :i>0&&menores.has(w)?w:w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
}
const DIA_FEN={lun:'L',mar:'M',mie:'W',mié:'W',jue:'J',vie:'V',sab:'S',sáb:'S',dom:'D'};
const TIPO_FEN={CAT:'Cátedra',AYU:'Ayudantía',LAB:'Laboratorio',TAL:'Taller'};
const CLASE_FEN_RE=/\b(CAT|AYU|LAB|TAL)\s*:\s*((?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom)(?:\s*,\s*(?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom))*)\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})(?:\s+([A-Za-zÁÉÍÓÚáéíóúÑñ.]{1,12}-?\s?[0-9]{0,4}[A-Za-z]?))?/gi;
const hora2=h=>{const [a,b]=h.split(':');return String(Number(a)).padStart(2,'0')+':'+b;};
// Docencia Web › Mis Cursos: cada curso trae "ENCON1005/05 - Primavera 2026",
// el nombre y sus clases ("CAT: Mar, Jue 08:00 - 09:20 P-307"). Devuelve los
// ramos como el lector de cualquier horario (reconocerHorarioGenerico).
function leerCursosFen(cursos){
  const ramos=new Map();
  for(const c of Array.isArray(cursos)?cursos:[]){
    const texto=FEN_TEXTO(c&&c.texto);
    const id=siglaFen(texto)||(c&&siglaFen(`${c.catedra||''}/${c.seccion||''}`));
    if(!id)continue;
    const tras=texto.replace(/^.*?\b(?:oto[ñn]o|primavera|verano)\s+20\d{2}\s*/i,'');
    const nombre=nombreFen(tras.split(/\b(?:CAT|AYU|LAB|TAL)\s*:/)[0].replace(/\b(pregrado|postgrado|alumno|vigente)\b.*$/i,''));
    const r=ramos.get(id.sigla)||{nombre:nombre||id.sigla,codigo:id.sigla,codigoVeces:2,seccion:id.seccion,horario:[]};
    for(const m of texto.matchAll(CLASE_FEN_RE)){
      const dias=[...new Set(m[2].split(',').map(d=>DIA_FEN[normName(d).slice(0,3)]||DIA_FEN[d.trim().toLowerCase().slice(0,3)]).filter(Boolean))];
      const sala=m[5]&&!/^(pregrado|postgrado|alumno)/i.test(m[5])?m[5].replace(/\s+/g,'').slice(0,40):'';
      const b={dias,inicio:hora2(m[3]),fin:hora2(m[4]),tipo:TIPO_FEN[m[1].toUpperCase()],sala};
      if(!dias.length||b.fin<=b.inicio)continue;
      const k=[b.inicio,b.fin,b.tipo,b.sala].join('|'),igual=r.horario.find(x=>[x.inicio,x.fin,x.tipo,x.sala].join('|')===k);
      if(igual)b.dias.forEach(d=>{if(!igual.dias.includes(d))igual.dias.push(d);});else r.horario.push(b);
    }
    ramos.set(id.sigla,r);
  }
  return [...ramos.values()].map(r=>({...r,horario:copiarHorario(r.horario)}));
}
const MES_FEN={ene:1,feb:2,mar:3,abr:4,may:5,jun:6,jul:7,ago:8,sep:9,set:9,oct:10,nov:11,dic:12};
// Docencia Web › Mis Solemnes / Exámenes: dos tablas cuya primera celda dice
// «Solemnes» o «Exámenes»; cada fila: fecha ("LUNES 21 SEP 2026"), hora
// ("12:00 - 15:00 HRS."), código (ENCON1005/05), cátedra, profesor y sala.
// Las solemnes de un ramo se numeran por fecha: Solemne 1, Solemne 2…
function leerSolemnesFen(tablas){
  const leidas=[];
  for(const t of Array.isArray(tablas)?tablas:[]){
    let tipo=null;
    for(const f of Array.isArray(t)?t:[]){
      const celdas=(Array.isArray(f)?f:[]).map(FEN_TEXTO);
      if(/^solemne/i.test(celdas[0]||''))tipo='Solemne';
      else if(/^ex[aá]men/i.test(celdas[0]||''))tipo='Examen';
      if(!tipo)continue;
      const fecha=/\b(\d{1,2})\s+([a-zé]{3})[a-z]*\s+(20\d{2})\b/i.exec(celdas[0]||'');
      const id=siglaFen(celdas[2]);
      if(!fecha||!id)continue;
      const mes=MES_FEN[fecha[2].toLowerCase()];
      // «31 SEP» no existe: aplicar rechazaría todas las fechas por esa.
      const dia=Number(fecha[1]),anio=Number(fecha[3]);
      if(!mes||new Date(Date.UTC(anio,mes-1,dia)).getUTCDate()!==dia)continue;
      const hora=/\b(\d{1,2}:\d{2})/.exec(celdas[1]||'');
      const sala=celdas[5]&&!/inform|pendiente|coordinaci/i.test(celdas[5])?celdas[5].slice(0,40):'';
      leidas.push({tipo,sigla:id.sigla,seccion:id.seccion,fecha:`${fecha[3]}-${String(mes).padStart(2,'0')}-${String(fecha[1]).padStart(2,'0')}`,
        hora:hora?hora2(hora[1]):null,sala});
    }
  }
  leidas.sort((a,b)=>(a.fecha+(a.hora||'')).localeCompare(b.fecha+(b.hora||'')));
  // La misma evaluación repetida (otra fila de la tabla, o en las dos tablas)
  // no corre la numeración: la Solemne 2 seguiría llamándose Solemne 3.
  const vistas=new Set();
  const unicas=leidas.filter(e=>{const k=e.tipo+'|'+e.sigla+'|'+e.fecha;if(vistas.has(k))return false;vistas.add(k);return true;});
  const cuenta=new Map();
  return unicas.map(e=>{
    if(e.tipo!=='Solemne')return {...e,nombre:'Examen'};
    const n=(cuenta.get(e.sigla)||0)+1;cuenta.set(e.sigla,n);
    return {...e,nombre:'Solemne '+n};
  });
}
// Fechas propuestas para las evaluaciones del semestre, con el mismo puntaje
// que las de Canvas: «Solemne 2» cae en la Solemne 2 del programa y un
// «Examen» en el examen. Lo pasado y lo que no tiene dónde caer se omite.
function propuestasFechasFen(evaluaciones,hoy=fechaChileCanvas(new Date())){
  const destinos=destinosIcs({incluirOcupados:true}),usados=new Set(),propuestas=[];
  for(const e of evaluaciones||[]){
    if(!e||!e.fecha||e.fecha<hoy)continue;
    const ramo=ramoConSigla(e.sigla);
    if(!ramo)continue;
    const nombresDe=t=>t.nota?[t.nota.nombre,nombreNotaCasilla(t.ramo,t.cat,t.nota)]:[t.cat.nombre];
    const candidatos=destinos.filter(t=>t.ramo.id===ramo.id&&(t.nota||!(t.cat.notas||[]).length))
      .map(t=>({t,p:puntajeCanvas(nombresDe(t),e.nombre,'')})).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
    const mejor=candidatos[0]?.p;
    const libre=candidatos.find(({t,p})=>p===mejor&&fechaDisponibleIcs(t.nota||t.cat)&&!usados.has(claveDestinoIcs(t)));
    if(!libre)continue;
    const target=claveDestinoIcs(libre.t);
    usados.add(target);
    propuestas.push({titulo:e.nombre+' · '+ramo.nombre,fecha:e.fecha,...(e.hora?{hora:e.hora}:{}),
      curso:e.sala?'Sala '+e.sala:'',ramoId:ramo.id,target,origen:'fen'});
  }
  return propuestas;
}
// Los programas en PDF que trajo el plugin, para ramos de este semestre que
// todavía no tienen ponderaciones. El servidor decide después si hace falta
// (abrirProgramaPdf pregunta si ya hay programa o consenso).
function programasFen(programas){
  const vistos=new Set(),out=[];
  for(const p of Array.isArray(programas)?programas:[]){
    const id=p&&siglaFen(`${p.catedra||''}/${p.seccion||''}`);
    if(!id||typeof p.base64!=='string'||!p.base64||vistos.has(id.sigla))continue;
    const ramo=ramoConSigla(id.sigla);
    if(!ramo||!Array.isArray(ramo.categorias)||ramo.categorias.length)continue;
    if(typeof ramoTieneProgramaCargado==='function'&&ramoTieneProgramaCargado(ramo))continue;
    vistos.add(id.sigla);
    out.push({ramoId:ramo.id,nombre:ramo.nombre,sigla:id.sigla,base64:p.base64});
  }
  return out;
}

// ─── Abrir Docencia Web ─────────────────────────────────────────────────────
let _fenAbierto=false;
async function traerDeFEN(){
  const plugin=pluginFEN();
  if(!plugin||_fenAbierto)return null;
  _fenAbierto=true;
  const cuenta=currentUser?.id,tenant=S.tenant,estado=S;
  try{
    const r=await plugin.abrir({});
    if(currentUser?.id!==cuenta||S.tenant!==tenant||S!==estado)return null;
    if(!r||r.cancelado||r.tipo!=='fen')return null;
    const lista=v=>Array.isArray(v)?v:[];
    const t={cursos:lista(r.cursos),solemnes:lista(r.solemnes),notas:lista(r.notas),programas:lista(r.programas)};
    return t.cursos.length||t.solemnes.length||t.notas.length?t:null;
  }catch(e){return null;}
  finally{_fenAbierto=false;}
}

// ─── Traer todo: resumen y revisión paso a paso ─────────────────────────────
// Orden: ramos y horario → fechas de solemnes y exámenes → semestres pasados →
// programas. Cada paso es la revisión de siempre; «Saltar este paso» sigue.
let _fenTodo=null;
function htmlTraerTodoFEN(estadoTexto,reintentar=false){
  return `<div class="modal-title">Traer todo desde la FEN</div>
    <p class="modal-desc">Entras tú, en Docencia Web, una sola vez. Traemos tus ramos con sección y horario, las fechas de solemnes y exámenes, tus semestres pasados con sus notas y el programa que haya subido tu profe. Revisas todo antes de guardar.</p>
    <p class="settings-help portal-uc-nota">Tu clave la recibe la FEN: GradeHub no la ve ni la guarda.</p>
    <p id="m-fen-estado" class="horario-importar-estado" role="status" aria-live="polite">${esc(estadoTexto)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>${reintentar?'<button type="button" class="btn-confirm" data-accion="traerTodoDeFEN">Intentar de nuevo</button>':''}</div>`;
}
async function traerTodoDeFEN(){
  if(!fenDocenciaDisponible())return;
  _fenTodo=null;
  const modal=document.getElementById('modal-content');
  modal.innerHTML=htmlTraerTodoFEN('Abriendo Docencia Web…');
  openModal();
  const estado=document.getElementById('m-fen-estado');
  const vigente=()=>document.getElementById('m-fen-estado')===estado;
  const r=await traerDeFEN();
  if(!vigente())return;
  if(!r){modal.innerHTML=htmlTraerTodoFEN('No trajimos nada. Puedes volver a intentarlo.',true);return;}
  const ramos=leerCursosFen(r.cursos),evaluaciones=leerSolemnesFen(r.solemnes);
  const {filas,omitidos}=leerNotasFen(r.notas);
  const semestres=new Set(filas.map(f=>f.periodo)).size;
  track('fen_docencia_traido',{actuales:ramos.length,fechas:evaluaciones.length,pasados:filas.length,programas:r.programas.length});
  _fenTodo={ramos,evaluaciones,filas,omitidos,programas:r.programas,pasos:[]};
  const plural=(n,a,b)=>n+' '+(n===1?a:b);
  const lineas=[
    ramos.length?`<li><b>Este semestre:</b> ${plural(ramos.length,'ramo','ramos')} con sección y horario</li>`:'<li><b>Este semestre:</b> no encontramos ramos inscritos</li>',
    evaluaciones.length?`<li><b>Fechas:</b> ${plural(evaluaciones.length,'solemne o examen','solemnes y exámenes')}</li>`:'',
    filas.length?`<li><b>Semestres pasados:</b> ${plural(filas.length,'ramo','ramos')} con nota en ${plural(semestres,'semestre','semestres')}</li>`:'<li><b>Semestres pasados:</b> no encontramos ramos con nota</li>',
    r.programas.length?`<li><b>Programas:</b> ${plural(r.programas.length,'programa en PDF','programas en PDF')}</li>`:''
  ].filter(Boolean);
  const hay=ramos.length||filas.length||evaluaciones.length;
  modal.innerHTML=`<div class="modal-title">${hay?'Esto encontramos en la FEN':'No encontramos ramos'}</div>
    <ul class="miuc-resumen">${lineas.join('')}</ul>
    <p class="modal-desc">${hay?'Ahora los revisas por partes. <b>Todavía no guardamos nada.</b>':'Puede que todavía no tengas ramos inscritos este semestre. Puedes intentarlo de nuevo.'}</p>
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>
      ${hay?'<button type="button" class="btn-confirm" data-accion="revisarTodoFEN">Revisar y guardar</button>':'<button type="button" class="btn-confirm" data-accion="traerTodoDeFEN">Intentar de nuevo</button>'}
    </div>`;
}
function revisarTodoFEN(){
  const t=_fenTodo;if(!t)return;
  t.pasos=[];
  if(t.ramos.length)t.pasos.push(revisarRamosFEN);
  if(t.evaluaciones.length)t.pasos.push(revisarFechasFEN);
  if(t.filas.length)t.pasos.push(revisarPasadosFEN);
  if(t.programas.length)t.pasos.push(revisarProgramasFEN);
  seguirImportacionFen();
}
// Lo llaman el horario, las fechas y los semestres pasados al guardar (o al
// saltar el paso). Sin importación en curso no hace nada.
function seguirImportacionFen(){
  const t=_fenTodo;
  if(!t||!t.pasos||!t.pasos.length){_fenTodo=null;return false;}
  const paso=t.pasos.shift();
  // Un paso sin nada que mostrar (fechas ya puestas, programas que ya hay)
  // pasa al siguiente.
  if(paso()===false)return seguirImportacionFen();
  return true;
}
function botonSaltarFEN(){
  const fila=document.querySelector('#modal-content .modal-btns');
  if(!fila||fila.querySelector('[data-fen-saltar]'))return;
  const b=document.createElement('button');
  b.type='button';b.className='btn-cancel';b.textContent='Saltar este paso';b.dataset.fenSaltar='1';
  b.addEventListener('click',seguirImportacionFen);
  fila.insertBefore(b,fila.lastElementChild);
}
function revisarRamosFEN(){
  const t=_fenTodo;
  // Mi UC dejó esta vía: el horario llama a seguirTrasHorarioMiUC al guardar
  // y muestra «Saltar este paso» mientras haya algo después.
  _despuesHorarioMiUC=seguirImportacionFen;
  abrirImportarHorarioBuscacursos();
  if(!document.getElementById('m-horario-estado'))return false;
  reconocerHorarioBuscacursos({leidos:t.ramos,origen:'fen'});
  return true;
}
function revisarFechasFEN(){
  const propuestas=propuestasFechasFen(_fenTodo.evaluaciones);
  if(!propuestas.length)return false;
  icsImportDraft=propuestas;contextoFechasCanvas=null;avisoAnunciosCanvas='';
  openModal();
  renderRevisionIcs();
  botonSaltarFEN();
  return true;
}
function revisarPasadosFEN(){
  const t=_fenTodo,caja=document.getElementById('modal-content');
  openModal();
  revisarFilasAvance(t.filas,t.omitidos,()=>document.getElementById('modal-content')===caja)
    .then(()=>botonSaltarFEN()).catch(()=>{});
  return true;
}
function revisarProgramasFEN(){
  const lista=programasFen(_fenTodo.programas);
  if(!lista.length||typeof abrirProgramaPdf!=='function')return false;
  _fenTodo.programasListos=lista;
  document.getElementById('modal-content').innerHTML=`<div class="modal-title">Programas de tus ramos</div>
    <p class="modal-desc">Tu profe subió el programa de ${lista.length===1?'este ramo':'estos ramos'} a Docencia Web. Si lo lees, te proponemos las ponderaciones; revisas antes de guardar.</p>
    <div class="agent-ramo-list">${lista.map((p,i)=>`<div class="agent-ramo-row"><span><b>${esc(p.nombre)}</b><small>${esc(p.sigla)}</small></span>
      <button type="button" class="horario-accion" data-accion="abrirProgramaFEN" data-args="${argsAccion(i)}" aria-label="Leer el programa de ${esc(p.nombre)}">Leer</button></div>`).join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Listo</button></div>`;
  openModal();
  return true;
}
function abrirProgramaFEN(i){
  const p=(_fenTodo?.programasListos||[])[i];
  if(!p)return;
  let archivo;
  try{archivo=new File([blobDeBase64Pdf(p.base64)],`programa-${p.sigla}.pdf`,{type:'application/pdf'});}
  catch(e){showToast('No pudimos abrir ese programa',true);return;}
  track('fen_programa_abierto',{});
  abrirProgramaPdf(p.ramoId,{archivo,origen:'fen'});
}
