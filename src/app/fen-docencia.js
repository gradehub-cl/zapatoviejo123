// ─── TRAER TODO DESDE LA FEN (solo app) ─────────────────────────────────────
// Como «Traer todo desde Mi UC» (portal-uc.js), para la FEN de la UChile
// (Lucas, 16-12-2026; mismo diseño y pasos desde el 26-12-2026). La persona
// entra con su cuenta FEN dentro de la app (plugin GradeHubFEN; en iPhone, en
// un formulario propio) y el teléfono lee, con esa misma sesión:
//   · Docencia Web › Mis Cursos: ramos del semestre con sección y horario.
//   · Docencia Web › Mis Solemnes / Exámenes: sus fechas.
//   · Docencia Web › Programa de cada sección, cuando el profe subió un PDF.
//   · Registro Curricular › Notas: semestres pasados con nota final y créditos.
// El plugin devuelve celdas de tablas y el texto de cada curso; aquí se leen y
// pasan por las mismas revisiones del horario, las fechas, los semestres
// pasados y el programa en PDF. Nada se guarda sin un toque, y de lo leído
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
// Ramos que no esperan nota: los que la FEN da por aprobados sin ella
// (reconocidos, convalidados) y los retirados en el semestre `label`.
function sinNotaPorVenirFen(notas,label){
  const siglas=new Set();let periodo=null;
  for(const f of Array.isArray(notas)?notas:[]){
    const c=(Array.isArray(f)?f:[]).map(FEN_TEXTO),llenas=c.filter(Boolean),p=llenas.length<=2?periodoFen(llenas.join(' ')):null;
    if(p){periodo=p;continue;}
    const id=siglaFen(c[0]),dice=(c[2]||'')+' '+(c[5]||'');
    if(!id||NOTA_FEN_RE.test(c[3]||''))continue;
    if(/(^|[^a-z])aprob|reconoc|convalid|homolog/i.test(dice)||(periodo===label&&/retir|anulad|elimin/i.test(dice)))siglas.add(id.sigla);
  }
  return siglas;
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
    const crudo=/^(20\d{2})-?([12])$/.exec(FEN_TEXTO(c&&c.periodo));
    const periodo=periodoFen(texto)||(crudo?crudo[1]+'-'+crudo[2]:null);
    // El mismo ramo en dos semestres (lo repite): vale el más nuevo.
    const previo=ramos.get(id.sigla),orden=p=>p?ordenSemestre(p):0;
    if(previo&&orden(previo.periodo)>orden(periodo))continue;
    const r=previo&&orden(previo.periodo)===orden(periodo)?previo
      :{nombre:nombre||id.sigla,codigo:id.sigla,codigoVeces:2,seccion:id.seccion,horario:[],periodo};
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
    const r=await plugin.abrir(tonoBotonPrincipal());
    if(currentUser?.id!==cuenta||S.tenant!==tenant||S!==estado)return null;
    if(!r||r.cancelado||r.tipo!=='fen')return null;
    const lista=v=>Array.isArray(v)?v:[];
    return {cursos:lista(r.cursos),solemnes:lista(r.solemnes),notas:lista(r.notas),programas:lista(r.programas),
      // Por qué estados pasó la app, sin datos de la persona.
      pasos:typeof r.pasos==='string'?r.pasos.slice(0,600):''};
  }catch(e){return null;}
  finally{_fenAbierto=false;}
}

// ─── Traer todo: resumen, «Guardar todo» y detalle ──────────────────────────
// Igual que Mi UC (portal-uc.js): un solo resumen y «Guardar todo», con el
// detalle paso a paso a un toque. Orden: ramos y horario → fechas de solemnes
// y exámenes → semestres pasados → programas.
// Si Registro Curricular no contestó, las notas no se leyeron: no es lo mismo
// que no tener semestres pasados, y se dice así.
const leyoNotasFen=pasos=>!pasos||/registro:(ok|vacio)(?!-)/.test(pasos);
const SIN_NOTAS_FEN='La página de notas de la FEN no respondió, así que no pudimos leer tus semestres pasados. Lo demás sí llegó.';
let _fenTodo=null,_fenFlujo=null,_fenGuardando=false;
const NOMBRES_PASOS_FEN={semestre:'Este semestre',fechas:'Fechas de solemnes y exámenes',pasados:'Semestres pasados',programas:'Programas de tus ramos'};
const pluralFen=(n,uno,varios)=>n+' '+(n===1?uno:varios);
function htmlTraerTodoFEN(estadoTexto,reintentar=false){
  return `<div class="modal-title">Traer todo desde la FEN</div>
    <p class="modal-desc">Entras con tu cuenta FEN una sola vez. Traemos tus ramos con su sección y horario, las fechas de solemnes y exámenes, tus semestres pasados con sus notas y los programas que haya subido tu profe. Te mostramos un resumen antes de guardar.</p>
    <p class="settings-help portal-uc-nota">Tu clave va solo a la FEN, desde tu teléfono: no llega a GradeHub ni se guarda.</p>
    <p id="m-fen-estado" class="horario-importar-estado" role="status" aria-live="polite">${esc(estadoTexto)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button>${reintentar?'<button type="button" class="btn-confirm" onclick="traerTodoDeFEN()">Intentar de nuevo</button>':''}</div>`;
}
async function traerTodoDeFEN(){
  if(!fenDocenciaDisponible()||_fenGuardando)return;
  _fenTodo=null;_fenFlujo=null;_despuesHorarioMiUC=null;
  const modal=document.getElementById('modal-content');
  modal.innerHTML=htmlTraerTodoFEN('Abriendo Docencia Web…');
  openModal();
  const estado=document.getElementById('m-fen-estado');
  const vigente=()=>document.getElementById('m-fen-estado')===estado;
  const r=await traerDeFEN();
  if(!vigente())return;
  if(!r){modal.innerHTML=htmlTraerTodoFEN('No trajimos nada. Puedes volver a intentarlo.',true);return;}
  _fenTodo=leerTodoFEN(r);
  pintarResumenFEN();
}
// Ordena lo que trajo la FEN, sin guardar nada. Los ramos van a Inicio salvo
// que sean de un semestre que ya cerró: ahí van a los pasados, igual que en
// Mi UC. Con un examen por delante el semestre todavía no termina.
function leerTodoFEN(r){
  const todos=leerCursosFen(r.cursos),evaluaciones=leerSolemnesFen(r.solemnes),{filas,omitidos}=leerNotasFen(r.notas);
  const hoy=fechaChileCanvas(new Date()),futuras=evaluaciones.filter(e=>e.fecha>=hoy);
  const orden=p=>ordenSemestre(etiquetaDeCodigo(p,S.tenant))||0;
  const codigo=x=>codigoPeriodo(x.periodo);
  const periodos=[...new Set(todos.map(codigo).filter(Boolean))].sort((a,b)=>orden(b)-orden(a));
  // Con ramos en Inicio manda su semestre: el que viene no se mezcla con ellos.
  const enInicio=(S.ramos||[]).length?periodoDeRamosActuales():null;
  const periodo=!todos.length?null:periodos.includes(enInicio)?enInicio:periodos[0]||periodoDeFecha(new Date());
  const ramos=todos.filter(x=>!codigo(x)||codigo(x)===periodo),siglas=ramos.map(x=>x.codigo);
  const otros=todos.filter(x=>!ramos.includes(x)&&!filas.some(f=>f.sigla===x.codigo));
  const label=periodo&&etiquetaDeCodigo(periodo,S.tenant);
  const cerrado=!!periodo&&!futuras.some(e=>siglas.includes(e.sigla))&&cargaDeSemestreCerrado(periodo,filas,new Date(),siglas);
  const nombres=new Map(ramos.map(x=>[x.codigo,x.nombre]));
  const sinNota=cerrado?ramosSinNotaDeCarga(ramos.map(x=>({sigla:x.codigo,seccion:x.seccion})),filas,label,{aprobadas:[...sinNotaPorVenirFen(r.notas,label)]})
    .map(f=>({...f,nombre:nombres.get(f.sigla)||f.nombre})):[];
  const delCerrado=cerrado?filas.filter(f=>f.periodo&&ordenSemestre(f.periodo)===ordenSemestre(label)).length:0;
  const semestres=new Set(filas.map(f=>f.periodo)).size;
  track('fen_docencia_traido',{actuales:ramos.length,fechas:futuras.length,pasados:filas.length,programas:r.programas.length,pasos:r.pasos});
  return {ramos:cerrado?[]:ramos,siglas,periodo,cerrado,evaluaciones:futuras,sinLeer:!leyoNotasFen(r.pasos),filas:filas.concat(sinNota),omitidos,programas:r.programas,
    resumen:{actuales:ramos.length,pasados:filas.length-delCerrado,semestres:semestres-(delCerrado?1:0),otros:otros.length,pasos:r.pasos,
      cerrado:cerrado?{label,ramos:delCerrado+sinNota.length,conNota:delCerrado}:null}};
}
// Los pasos que traen algo. Los programas se leen aparte: cada uno pide permiso.
function pasosDeFEN(t){
  return [t.ramos.length&&'semestre',t.evaluaciones.length&&'fechas',t.filas.length&&'pasados'].filter(Boolean);
}
function pintarResumenFEN(){
  const t=_fenTodo,modal=document.getElementById('modal-content');if(!t||!modal)return;
  const {actuales,pasados,semestres,otros,pasos,cerrado}=t.resumen,hay=pasosDeFEN(t).length;
  const lineas=[
    cerrado?`<li><b>${esc(cerrado.label)}, que ya terminó:</b> ${pluralFen(cerrado.ramos,'ramo','ramos')}, ${cerrado.conNota===cerrado.ramos?'con su nota final':`${cerrado.conNota} con nota final`}</li>`
      :actuales?`<li><b>Este semestre:</b> ${pluralFen(actuales,'ramo','ramos')} con sección y horario</li>`:'<li><b>Este semestre:</b> no encontramos ramos inscritos</li>',
    t.evaluaciones.length?`<li><b>Fechas:</b> ${pluralFen(t.evaluaciones.length,'solemne o examen por venir','solemnes y exámenes por venir')}</li>`:'',
    pasados?`<li><b>${cerrado?'Semestres anteriores':'Semestres pasados'}:</b> ${pluralFen(pasados,'ramo','ramos')} con nota en ${pluralFen(semestres,'semestre','semestres')}</li>`
      :cerrado?'':`<li><b>Semestres pasados:</b> ${t.sinLeer?'no los pudimos leer, la página de notas de la FEN no respondió':'no encontramos ramos con nota'}</li>`,
    otros?`<li><b>Otros semestres:</b> ${pluralFen(otros,'ramo queda','ramos quedan')} fuera por ahora</li>`:'',
    t.programas.length?`<li><b>Programas:</b> ${pluralFen(t.programas.length,'programa en PDF','programas en PDF')}</li>`:''
  ].filter(Boolean);
  const detalle=!pasados&&!cerrado&&pasos?`<p class="settings-help miuc-detalle">Detalle para soporte: ${esc(pasos)}</p>`:'';
  modal.innerHTML=`<div class="modal-title">${hay?'Esto encontramos en la FEN':'No encontramos ramos'}</div>
    <ul class="miuc-resumen">${lineas.join('')}</ul>
    <p class="modal-desc">${hay?'<b>Todavía no guardamos nada.</b> Las notas que ya tienes no cambian.':'Entramos a la FEN, pero no pudimos leer ramos ni notas. Puedes intentarlo de nuevo más tarde.'}</p>
    ${detalle}
    <div class="modal-btns">
      <button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button>
      ${hay?'<button type="button" class="btn-cancel" onclick="revisarTodoFEN()">Revisar el detalle</button><button type="button" class="btn-confirm" onclick="guardarTodoFEN()">Guardar todo</button>':'<button type="button" class="btn-confirm" onclick="traerTodoDeFEN()">Intentar de nuevo</button>'}
    </div>`;
}

// ─── Guardar todo ───────────────────────────────────────────────────────────
// Usa las mismas revisiones que el detalle y guarda lo que traen marcado. Lo
// que reemplazaría algo tuyo (otra sección) viene desmarcado: queda igual y se
// avisa al final. Si una parte falla, las otras se guardan de todos modos.
async function guardarTodoFEN(){
  const t=_fenTodo,modal=document.getElementById('modal-content');
  if(!t||!modal||_fenGuardando)return;
  const pasos=pasosDeFEN(t);if(!pasos.length)return;
  _fenGuardando=true;_fenFlujo=null;_despuesHorarioMiUC=null;
  const cuenta=currentUser?.id,estado=S,hoja=document.getElementById('modal');
  t.hecho={};t.distintos=0;t.sinLugar=0;t.finales=null;t.ingresoCorregido=false;
  let sigue=()=>true;
  try{
    for(const clave of pasos){
      modal.innerHTML=`<div class="modal-title">Guardando lo de la FEN</div>
        <p id="m-horario-estado" class="horario-importar-estado" role="status" aria-live="polite">Guardando ${esc(NOMBRES_PASOS_FEN[clave].toLowerCase())}…</p>`;
      openModal();
      const nodo=document.getElementById('m-horario-estado');
      sigue=()=>S===estado&&currentUser?.id===cuenta&&hoja.classList.contains('open')&&document.getElementById('m-horario-estado')===nodo;
      try{
        const resultado=await GUARDAR_PASO_FEN[clave](t,sigue);
        // Cerró la hoja o cambió de cuenta a mitad de camino: no se sigue.
        if(!resultado){_fenTodo=null;return;}
        t.hecho[clave]=resultado;
      }catch(e){
        console.error('FEN, guardar '+clave,e);
        t.hecho[clave]='fallo';
      }
    }
  }finally{_fenGuardando=false;}
  pintarFinFEN();
}
const GUARDAR_PASO_FEN={
  async semestre(t,sigue){
    if(!await reconocerHorarioBuscacursos({leidos:t.ramos,origen:'fen'}))return sigue()?'fallo':null;
    const nuevos=_horarioUCReconocido||[],otros=_horarioSeccionesUC||[];
    t.distintos=otros.filter(r=>!r.marcado).length;
    const hay=nuevos.concat(otros).some(r=>r.marcado),listo=hay&&aplicarHorarioBuscacursos();
    sellarPeriodoDeMiUC(t);
    return listo?'guardado':hay?'fallo':'aldia';
  },
  async fechas(t){
    const propuestas=propuestasFechasFen(t.evaluaciones);
    contextoFechasCanvas=null;
    if(propuestas.length&&aplicarPropuestasIcs(propuestas)){save();if(typeof renderAgenda==='function')renderAgenda();}
    t.sinLugar=fechasSinLugarFen(t.evaluaciones);
    return propuestas.length?'guardado':t.sinLugar?'pendiente':'aldia';
  },
  async pasados(t,sigue){
    let vivo=true;
    await revisarFilasAvance(t.filas,t.omitidos,()=>(vivo=sigue()));
    if(!vivo)return null;
    // Las finales del semestre que sigue en Inicio se revisan al archivarlo.
    t.finales=notasUCListas()?avance.finales:null;avance.finales=null;
    if(!avance.filas.length)return 'aldia';
    guardarAvanceCurricular();
    return 'guardado';
  }
};
// Las fechas por venir que no quedaron en ninguna evaluación de su ramo.
function fechasSinLugarFen(evaluaciones){
  return evaluaciones.filter(e=>{
    const ramo=ramoConSigla(e.sigla);
    return ramo&&!(ramo.categorias||[]).some(c=>c.fecha===e.fecha||(c.notas||[]).some(n=>n.fecha===e.fecha));
  }).length;
}
// Lo que se está guardando en los semestres pasados, para el año de ingreso y
// el semestre que sigue (guardarAvanceCurricular).
function traidoFEN(){return _fenTodo&&(_fenGuardando||pasoFEN()==='pasados')?_fenTodo:null;}
function pintarFinFEN(){
  const t=_fenTodo,modal=document.getElementById('modal-content');
  _fenFlujo=null;_despuesHorarioMiUC=null;
  if(!t||!modal)return;
  const pasos=Object.keys(t.hecho),es=(p,...r)=>r.includes(t.hecho[p]);
  const fallo=pasos.some(p=>es(p,'fallo')),guardados=pasos.filter(p=>es(p,'guardado')).length,alDia=pasos.every(p=>es(p,'guardado','aldia','pendiente'));
  t.programasListos=programasFen(t.programas);
  const {distintos=0,sinLugar=0,finales,ingresoCorregido:ingreso}=t,programas=t.programasListos.length;
  track('fen_docencia_pasos',{pasos:pasos.length,guardados,...(t.detalle?{}:{todo:true}),...(fallo?{fallo:true}:{})});
  // Con todas las finales, sigue la hoja que cierra el semestre. Si no, siempre
  // queda a la vista qué se guardó y dónde (Lucas, 26-12-2026: «no veo nada de
  // lo que le trajo al final»).
  if(finales&&!t.detalle&&!t.sinLeer&&!fallo&&!distintos&&!sinLugar&&!programas&&!ingreso){
    _fenTodo=null;archivarConNotasUC(finales);return;
  }
  const textos={guardado:'guardado',aldia:'ya estaba al día',pendiente:'todavía sin dónde ponerlas',fallo:'no pudimos guardarlo'};
  // Se cuenta lo que de verdad quedó en la app, no lo que venía en la lista.
  const actuales=(t.ramos||[]).length&&(S.ramos||[]).length;
  const enHistorial=(t.filas||[]).filter(f=>f.periodo&&(S.historial||[]).some(h=>ordenSemestre(h.label)===ordenSemestre(f.periodo)&&(h.ramos||[]).some(r=>r.sigla===f.sigla)));
  const total=enHistorial.length,sems=new Set(enHistorial.map(f=>f.periodo)).size;
  const cuanto={semestre:actuales&&`${pluralFen(actuales,'ramo','ramos')} en Inicio`,
    fechas:t.evaluaciones?.length&&`${pluralFen(t.evaluaciones.length-sinLugar,'fecha','fechas')} en tu Agenda`,
    pasados:total&&`${pluralFen(total,'ramo','ramos')} de ${pluralFen(sems,'semestre','semestres')} en Estadísticas`};
  const queda=p=>es(p,'guardado','aldia')&&cuanto[p]?cuanto[p]+(es(p,'aldia')?', ya estaba al día':''):textos[t.hecho[p]]||'lo saltaste';
  const boton=(accion,texto)=>`<button type="button" class="btn-cancel" onclick="${accion}()">${texto}</button>`;
  modal.innerHTML=`<div class="modal-title">${fallo?'Faltó una parte':t.sinLeer?'Faltan tus semestres pasados':guardados||alDia?'Listo':'No guardamos nada'}</div>
    <ul class="miuc-resumen">${pasos.map(p=>`<li><b>${esc(NOMBRES_PASOS_FEN[p])}:</b> ${queda(p)}</li>`).join('')}${t.sinLeer?'<li><b>Semestres pasados:</b> no los pudimos leer</li>':''}</ul>
    ${t.sinLeer?`<p class="modal-desc">${SIN_NOTAS_FEN} Vuelve a intentarlo más tarde desde Perfil.</p><p class="settings-help miuc-detalle">Detalle para soporte: ${esc(t.resumen?.pasos||'')}</p>`:''}
    ${fallo?'<p class="modal-desc">Puede ser tu conexión. Intenta de nuevo con lo que falta.</p>':!alDia?'<p class="modal-desc">Lo que saltaste lo puedes traer cuando quieras desde Perfil › «Traer todo desde la FEN».</p>':sinLugar||t.sinLeer?'':'<p class="modal-desc">Ya quedó todo en GradeHub.</p>'}
    ${distintos?`<p class="modal-desc">${distintos===1?'Un ramo tiene':`${distintos} ramos tienen`} otra sección en la FEN. Dejamos lo que ya tenías.</p>`:''}
    ${sinLugar?`<p class="modal-desc">${sinLugar===1?'Una fecha no tiene':`${sinLugar} fechas no tienen`} dónde ir todavía: falta esa evaluación en el ramo. Agrégala y vuelve a traer todo.</p>`:''}
    ${programas?`<p class="modal-desc">Tu profe subió ${programas===1?'el programa de un ramo':`el programa de ${programas} ramos`} sin ponderaciones. Si lo lees, te las proponemos.</p>`:''}
    ${ingreso?`<p class="modal-desc">Según tus notas entraste en ${S.generacion}, así que corregimos tu año de ingreso. Quedaste en ${S.careerSemestre}° semestre; puedes cambiarlo en Ajustes.</p>`:''}
    <div class="modal-btns">${fallo?boton('guardarTodoFEN','Intentar de nuevo')
      :(finales?boton('revisarFinalesFEN','Revisar mis notas finales'):'')+(distintos?boton('revisarDistintosFEN','Ver las diferencias'):'')+(programas?boton('revisarProgramasFEN',programas===1?'Leer el programa':'Leer los programas'):'')}<button type="button" class="btn-confirm" onclick="closeModal()">Listo</button></div>`;
  openModal();
}
function revisarFinalesFEN(){
  const finales=_fenTodo&&_fenTodo.finales;
  _fenTodo=null;
  if(finales)archivarConNotasUC(finales);
}

// ─── El detalle, paso a paso ────────────────────────────────────────────────
function revisarTodoFEN(){
  const t=_fenTodo;if(!t||_fenGuardando)return;
  const pasos=pasosDeFEN(t);if(!pasos.length)return;
  t.detalle=true;t.hecho={};t.distintos=0;t.sinLugar=0;t.finales=null;
  _fenFlujo={pasos,i:0};
  abrirPasoFEN();
}
function revisarDistintosFEN(){
  const t=_fenTodo;if(!t||!t.ramos.length)return;
  t.detalle=true;t.hecho={};t.distintos=0;t.sinLugar=0;
  _fenFlujo={pasos:['semestre'],i:0};
  abrirPasoFEN();
}
function pasoFEN(){return _fenFlujo&&_fenTodo?_fenFlujo.pasos[_fenFlujo.i]||null:null;}
// Un paso sin nada que mostrar (fechas ya puestas) pasa al que sigue en la
// misma dirección, para que «Volver» no rebote.
function abrirPasoFEN(direccion=1){
  for(;;){
    const clave=pasoFEN();
    if(!clave){if(_fenFlujo&&_fenFlujo.i<0){volverAlResumenFEN();return;}pintarFinFEN();return;}
    if(ABRIR_PASO_FEN[clave](_fenTodo)!==false)return;
    if(!_fenTodo.hecho[clave])_fenTodo.hecho[clave]='aldia';
    _fenFlujo.i+=direccion;
  }
}
function volverAlResumenFEN(){_fenFlujo=null;_despuesHorarioMiUC=null;_fenTodo.detalle=false;pintarResumenFEN();openModal();}
const ABRIR_PASO_FEN={
  semestre(t){
    // El horario llama a seguirTrasHorarioMiUC al guardar: sigue por acá.
    _despuesHorarioMiUC=seguirImportacionFen;
    abrirImportarHorarioBuscacursos();
    if(!document.getElementById('m-horario-estado')){_despuesHorarioMiUC=null;return false;}
    reconocerHorarioBuscacursos({leidos:t.ramos,origen:'fen'});
    return true;
  },
  fechas(t){
    const propuestas=propuestasFechasFen(t.evaluaciones);
    if(!propuestas.length)return false;
    icsImportDraft=propuestas;contextoFechasCanvas=null;avisoAnunciosCanvas='';
    renderRevisionIcs();openModal();
    return true;
  },
  pasados(t){
    const modal=document.getElementById('modal-content');
    modal.innerHTML='<div class="modal-title">Semestres pasados</div><p class="horario-importar-estado" role="status">Preparando tus semestres…</p>';
    openModal();
    revisarFilasAvance(t.filas,t.omitidos,()=>_fenTodo===t&&pasoFEN()==='pasados');
    return true;
  }
};
// Lo llaman el horario, las fechas y los semestres pasados al guardar. Sin
// importación en curso no hace nada.
function seguirImportacionFen(){return seguirPasoFEN('guardado');}
function seguirPasoFEN(resultado='saltado'){
  const clave=pasoFEN();if(!clave)return false;
  if(clave==='semestre'){_despuesHorarioMiUC=null;if(resultado==='guardado')sellarPeriodoDeMiUC(_fenTodo);}
  // Lo ya guardado no pasa a «saltado» por volver y seguir de largo.
  if(resultado==='guardado'||!_fenTodo.hecho[clave])_fenTodo.hecho[clave]=resultado;
  _fenFlujo.i++;
  abrirPasoFEN();
  return true;
}
function volverPasoFEN(){
  if(!pasoFEN())return;
  _despuesHorarioMiUC=null;_fenFlujo.i--;
  abrirPasoFEN(-1);
}
// Cada revisión la llama al pintarse: «Paso 2 de 3» arriba, y abajo «Volver» y
// «Saltar este paso» en vez de sus botones de siempre (o «Seguir» si no hay
// nada que guardar).
function vestirPasoFEN(clave){
  if(pasoFEN()!==clave)return;
  const modal=document.getElementById('modal-content'),fila=modal.querySelector('.modal-btns');if(!fila)return;
  const paso=document.createElement('p');
  paso.className='miuc-paso';paso.setAttribute('role','status');
  paso.textContent=`Paso ${_fenFlujo.i+1} de ${_fenFlujo.pasos.length} · ${NOMBRES_PASOS_FEN[clave]}`;
  modal.prepend(paso);
  const guardar=fila.querySelector('.btn-confirm'),nada=!guardar||guardar.disabled;
  fila.querySelectorAll('.btn-cancel').forEach(b=>b.remove());
  if(nada&&guardar)guardar.remove();
  const boton=(texto,clase,accion)=>{const b=document.createElement('button');b.type='button';b.className=clase;b.textContent=texto;b.addEventListener('click',accion);return b;};
  fila.prepend(boton('Volver','btn-cancel',volverPasoFEN),boton(nada?'Seguir':'Saltar este paso',nada?'btn-confirm':'btn-cancel',()=>seguirPasoFEN(nada?'aldia':'saltado')));
}
// La persona cerró la hoja: se suelta lo traído (notas y PDF en memoria).
function soltarPasosFEN(){
  if(!_fenTodo||_fenGuardando)return;
  const hoja=document.getElementById('modal');
  if(hoja&&hoja.classList&&hoja.classList.contains('open'))return;
  if(_fenFlujo)_despuesHorarioMiUC=null;
  _fenTodo=null;_fenFlujo=null;
}

// ─── Programas en PDF ───────────────────────────────────────────────────────
function revisarProgramasFEN(){
  const lista=(_fenTodo&&_fenTodo.programasListos)||[];
  if(!lista.length||typeof abrirProgramaPdf!=='function')return false;
  document.getElementById('modal-content').innerHTML=`<div class="modal-title">Programas de tus ramos</div>
    <p class="modal-desc">Tu profe subió el programa de ${lista.length===1?'este ramo':'estos ramos'} a Docencia Web. Si lo lees, te proponemos las ponderaciones; revisas antes de guardar.</p>
    <div class="agent-ramo-list">${lista.map((p,i)=>`<div class="agent-ramo-row"><span style="flex:1"><b>${esc(p.nombre)}</b><small>${esc(p.sigla)}</small></span>
      <button type="button" class="horario-accion" onclick="abrirProgramaFEN(${i})" aria-label="Leer el programa de ${esc(p.nombre)}">Leer</button></div>`).join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" onclick="closeModal()">Listo</button></div>`;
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
