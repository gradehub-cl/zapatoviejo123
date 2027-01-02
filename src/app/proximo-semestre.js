// ─── ARMA TU PRÓXIMO SEMESTRE (solo app, UC y UAndes FCEE) ──────────────────
// Pantalla del armador (2/4, motor en armador-horario.js) con el aviso de
// requisitos (3/3, motor en requisitos-uc.js). El estudiante elige los ramos
// que quiere tomar el próximo período; por cada uno le decimos si cumple los
// prerrequisitos según su historial y, si BuscaCursos ya publicó la oferta, le
// proponemos horarios sin topes.
//
// La oferta (catalogo_uc_secciones_publicas) y los requisitos
// (catalogo_uc_requisitos) son públicos y solo se leen. Lo que se está
// eligiendo vive en memoria y se olvida al cambiar de cuenta. Lo único que se
// escribe es `horariosGuardados` (Lucas, 2026-12-15): una lista aparte en
// `gradehub_v1`, con id por horario, que viaja con el sync como el resto y no
// toca los ramos de este semestre. El aviso nunca bloquea: la UC decide al
// inscribir y hay convalidaciones que no vemos.
//
// En computador (≥1200 px) el armador ocupa la pantalla completa y junta los
// dos pasos: ramos a la izquierda, grilla al centro y detalle con los
// horarios guardados a la derecha. En el celular siguen los dos pasos.
//
// Horarios propuestos en la UC (oferta y requisitos de BuscaCursos y del
// catálogo UC) y donde una facultad publica sus NRC (oferta-secciones.js:
// UAndes FCEE, sin requisitos del catálogo). En las demás el armador es a
// mano: se eligen ramos del catálogo y se ubican en la grilla con los bloques
// de la U (armador-manual.js, Lucas 2026-12-16).
const PROXIMO_UNIVERSIDADES=new Set(['uc']);
// Argumentos para un onclick en línea (esta rama no tiene acciones.js): JSON
// escapado para ir entre comillas dobles. '$this', '$valor' y '$evento' se
// escriben tal cual, como en la web.
function pxArgs(...v){
  const especial={'$this':'this','$valor':'this.value','$evento':'event','$marcado':'this.checked'};
  return v.map(x=>especial[x]||JSON.stringify(x)).join(',').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
// Fuera de la UC, donde una facultad publica sus secciones con NRC
// (oferta-secciones.js; UAndes FCEE desde el 2026-12-16), el armador propone
// horarios igual que en la UC, sin requisitos del catálogo.
function proximoOferta(){return typeof ofertaSeccionesDe==='function'?ofertaSeccionesDe(S):null;}
function proximoFuente(){const o=proximoOferta();return o?o.fuente:'BuscaCursos';}
// En computador (`corto`) no va la explicación larga (Lucas 19-12): en la UC
// nada; donde hay oferta de una facultad, solo la fuente citada.
function proximoLimiteTexto(corto=false){
  const o=proximoOferta();
  if(!o)return corto?'':'Es una guía con los datos del catálogo UC: la UC decide al inscribir y puede haber convalidaciones que no vemos.';
  const d=o.datos();
  return `Secciones de ${o.fuente}${d&&d.actualizada?` al ${d.actualizada.split('-').reverse().slice(0,2).join('-')}`:''}.${corto?'':' La facultad puede cambiarlas: revisa '+(o.revisar||'en Banner')+' al inscribir.'}${d&&/^https:\/\//.test(d.fuente)?` <a class="px-enlace" href="${esc(d.fuente)}" target="_blank" rel="noopener">Ver la página original</a>`:''}`;
}
const PROXIMO_ESPERA_MS=8000;
const PROXIMO_OTRA_VEZ_MS=700;
const PROXIMO_MAX_RAMOS=8,PROXIMO_MAX_OPCIONES=12;
// También las poco comunes de la UC: ESM02MA, VRI00T1, VRI0T13 y UC_0001.
const PROXIMO_SIGLA_RE=/^(?:[A-Z]{2,4}[0-9]{3,4}[A-Z]?|(?=.{7}$)[A-Z]{2,3}(?:[0-9]{1,2}[A-Z]{1,2}[0-9]{0,2}|_[0-9]{4}))$/;
const ICONO_PROXIMO='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/><path d="M12 14v4M10 16h4"/>';
let _proximo=proximoEstadoInicial();

// `nuevo`: en blanco, sin retomar lo que quedó a medio armar.
function proximoEstadoInicial(dueno=null,nuevo=false){
  const plan={dueno,ramos:[],areas:[],requisitos:new Map(),secciones:new Map(),diasLibres:new Set(),
    seccionesHora:new Map(),estadoReq:'listo',estadoHorarios:'listo',paso:'ramos',opcion:0,guardado:null,pedido:0,
    vista:'ramos',desde:null,hasta:null,campus:new Set(),formato:new Set(),bloqueos:new Set(),fijas:{},topes:0,traslado:false,aMano:false,auto:false,deVuelta:false,
    // Tomar solo `cuantos` de los ramos (null: todos), con los `seguros` sí o sí.
    cuantos:null,seguros:new Set(),
    // Qué ramo con opciones se está llenando (proximoUnidades).
    armando:0,
    // Ramos a los que puede faltar si topan, y qué opción va primero.
    acepta:{},prioridad:'',
    // Ver secciones-pegadas.js.
    pegadas:new Map(),llenas:new Map(),rearme:null,
    // El plan que se está cambiando y cómo estaba todo la última vez que se guardó
    // (proximoAutoguardar). `previo`: ese plan antes de los cambios.
    edita:null,base:null,previo:null};
  if(!dueno)return plan;
  if(nuevo)Object.assign(plan,{tenant:S.tenant,periodo:proximoPeriodo()});else armadorRetomar(plan);
  return proximoLocalLeer(plan);
}
// Cuántos se toman, si son menos que los elegidos. Al rearmar una opción manda la suya.
function proximoCuantos(p=_proximo){return p.cuantos&&p.cuantos<proximoUnidades(p).length&&!p.rearme?.toma?p.cuantos:null;}
// Los ramos que comparten `o` son opciones de un mismo lugar: se toma uno solo, el
// que mejor calce (Lucas, 2026-12-31). [['MAT1630'],['FIL188','MUC100']]
function proximoUnidades(p=_proximo){
  const u=[],de={};
  for(const r of p.ramos)if(r.o&&de[r.o])de[r.o].push(r.sigla);else{const l=[r.sigla];u.push(l);if(r.o)de[r.o]=l;}
  // Un OFG por área es un lugar más (src/optimizador/area.js).
  return p.areas?.length&&proximoOptimiza()?u.concat(optAreaUnidades(p)):u;
}
function proximoGrupos(p=_proximo){return proximoUnidades(p).filter(u=>u.length>1&&!u.area);}
// Cabe otro ramo, o si se están eligiendo opciones, otra opción.
function proximoCabe(p=_proximo){
  const opcion=p.armando&&p.ramos.some(r=>r.o===p.armando),si=p.ramos.length<PROXIMO_MAX_OPCIONES&&(opcion||proximoUnidades(p).length<PROXIMO_MAX_RAMOS);
  if(!si)showToast(p.ramos.length<PROXIMO_MAX_OPCIONES?`Hasta ${PROXIMO_MAX_RAMOS} ramos por semestre`:`Hasta ${PROXIMO_MAX_OPCIONES} ramos, contando las opciones`);
  return si;
}
function proximoSemestreDisponible(){
  return typeof enAppNativa==='function'&&enAppNativa()&&!esCuentaProfesor()&&(PROXIMO_UNIVERSIDADES.has(S.tenant)||(typeof armadorManualDisponible==='function'&&armadorManualDisponible()));
}
// La U no tiene oferta que leer: el armador es siempre a mano.
function proximoSoloManual(){return typeof armadorManualDisponible==='function'&&armadorManualDisponible()&&!proximoOferta();}
// `deVuelta`: volvió de armarlo a mano a mirar la oferta; si regresa, sigue donde iba.
// `aMano`: con oferta (la UC), la persona eligió ubicar sus ramos ella misma
// porque la oferta todavía no nos llega (22-12, BuscaCursos bloqueó la lectura).
function proximoEsManual(){return proximoSoloManual()||!!_proximo.aMano;}
// '2026-2' → '2027-1'; '2027-1' → '2027-2'. Fuera de forma, null.
function periodoSiguiente(periodo){
  const m=/^(\d{4})-([12])$/.exec(String(periodo||''));
  if(!m)return null;
  return m[2]==='2'?`${Number(m[1])+1}-1`:`${m[1]}-2`;
}
// El período que se arma. Normalmente el siguiente; pero al empezar un
// semestre (marzo-abril, agosto-septiembre) quien todavía no tiene ramos
// arma el que empieza: un novato que llega el 2 de marzo, o quien archivó
// 2026-2 y aún no carga 2027-1, armaba 2027-2 (revisión 20-12). Lo mismo quien
// llega a marzo con 2026-2 sin archivar: esos ramos no son los de ahora.
function proximoPeriodo(fecha=new Date()){
  const m=fecha.getMonth();
  if([2,3,7,8].includes(m)&&typeof S!=='undefined'&&S&&typeof periodoActual==='function'){
    const actual=periodoActual(fecha);
    if(/^\d{4}-[12]$/.test(actual||'')&&(!(S.ramos||[]).length||semestreDeRamosTerminado(S,fecha)))return actual;
  }
  return periodoSiguiente(semester());
}
function proximoLista(xs){
  const l=[...xs];
  const fin=l[l.length-1];
  return l.length>1?l.slice(0,-1).join(', ')+(/^h?[ií](?![aeou])/i.test(fin)?' e ':' y ')+fin:(l[0]||'');
}
// El nombre del catálogo a veces trae la sigla para desambiguar: «Álgebra (MAT1289)».
function proximoNombreLimpio(nombre){return String(nombre||'').replace(/ \(([A-Z0-9_]+)\)$/,(m,s)=>PROXIMO_SIGLA_RE.test(s)?'':m).trim();}

// ── Requisitos ──────────────────────────────────────────────────────────────
// Qué decirle por cada ramo. Función pura sobre lo que devuelve
// evaluarRequisitosUC. tono: 'ok' | 'borde' | 'falta' | 'neutro' (semáforo:
// cumple / depende / no cumple; lo demás no se tiñe).
function proximoAvisoRequisito(ev){
  const r=ev&&ev.restriccion;
  const restriccion=r?(r.relacion==='o'?`O bien cumplir esta restricción: ${r.texto}`:r.relacion==='y'?`Además pide: ${r.texto}`:`Restricción: ${r.texto}`):'';
  switch(ev&&ev.estado){
    case 'cumple':return {tono:'ok',titulo:'Cumples los prerrequisitos',restriccion};
    case 'si_apruebas':return {tono:'borde',titulo:`Cumples si apruebas ${proximoLista(ev.cursando)}`,restriccion};
    case 'falta':{
      // Con semestres sin cargar no sabemos si le falta: se dice qué no vemos, sin acusar.
      if(ev.incompleto)return {tono:'neutro',titulo:`No vemos ${proximoLista(ev.faltan.map(f=>f.sigla))} en tus semestres cargados`,accion:'ficha',restriccion};
      const faltan=ev.faltan.map(f=>f.co?`${f.sigla} (puede ser en paralelo)`:f.sigla);
      // Con relación «o», la restricción reemplaza a los prerrequisitos: puede
      // que la cumpla y no lo sabemos. No se marca en rojo.
      return {tono:r&&r.relacion==='o'?'borde':'falta',titulo:`Te falta ${proximoLista(faltan)}`,
        detalle:ev.otrasOpciones?'Hay otras combinaciones que también sirven.':'',restriccion};
    }
    case 'sin_requisitos':return {tono:'neutro',titulo:'Sin prerrequisitos',restriccion};
    case 'sin_historial':return {tono:'neutro',titulo:'Para revisar si cumples, carga tus semestres pasados',accion:'ficha',restriccion};
    case 'ilegible':return {tono:'neutro',titulo:'No pudimos leer los prerrequisitos',restriccion};
    default:return {tono:'neutro',titulo:'El catálogo UC no tiene datos de este ramo',restriccion};
  }
}
function proximoContexto(estado,siglasPlan,filas){
  const base=requisitosDesdeEstado(estado);
  return {aprobadas:base.aprobadas,cursando:base.cursando,enPlan:new Set(siglasPlan),
    equivalencias:requisitosEquivalencias([...filas,...UC_EQUIVALENCIAS_2027]),conHistorial:base.conHistorial};
}
function proximoEvaluar(sigla){
  const filas=[..._proximo.requisitos.values()].filter(Boolean);
  const fila=_proximo.requisitos.get(sigla);
  if(!fila)return {sigla,estado:'sin_datos',faltan:[],cursando:[],otrasOpciones:false,restriccion:null,texto:''};
  const ev=evaluarRequisitosUC(fila,proximoContexto(S,_proximo.ramos.map(r=>r.sigla),filas));
  return ev.estado==='falta'&&proximoHistorialIncompleto(S)?{...ev,incompleto:true}:ev;
}
// ¿Le quedan semestres pasados sin cargar? Con 1 de 4 cargados, casi todo
// «faltaba». Lo que trajo de Mi UC sí es la lista completa.
function proximoHistorialIncompleto(e){
  if(e.registroUC&&Array.isArray(e.registroUC.aprobadas)&&e.registroUC.aprobadas.length)return false;
  const cargados=new Set((e.historial||[]).filter(h=>h&&(h.ramos||[]).length&&!/-v$/.test(codigoPeriodo(h.label)||'')).map(h=>codigoPeriodo(h.label)||h.label)).size;
  return cargados+((e.ramos||[]).length?1:0)<(proximoSemestreObjetivo(e)||1)-1;
}
function proximoConEspera(promesa){
  let espera;
  return Promise.race([Promise.resolve(promesa),new Promise(r=>{espera=setTimeout(()=>r({error:{code:'espera'}}),PROXIMO_ESPERA_MS);})])
    .finally(()=>clearTimeout(espera));
}
function proximoCliente(){
  const c=typeof supabaseClient!=='undefined'?supabaseClient:null;
  return c&&typeof c.from==='function'&&typeof c.rpc==='function'?c:null;
}
// Trae las filas que faltan, y también las de las siglas citadas en sus
// prerrequisitos: sus equivalencias cuentan (MAT1512 aprobado vale MAT1620).
async function proximoCargarRequisitos(plan,siglas){
  const cliente=proximoCliente();
  if(!cliente)return false;
  const requisitos=new Map(plan.requisitos),periodo=proximoPeriodo();
  const pedir=async lista=>{
    const faltan=[...new Set(lista)].filter(s=>PROXIMO_SIGLA_RE.test(s)&&!requisitos.has(s)).slice(0,200);
    if(!faltan.length)return true;
    const {data,error}=await proximoConEspera(cliente.from('catalogo_uc_requisitos')
      .select('sigla,prerrequisitos,relacion,restricciones,equivalencias').in('sigla',faltan));
    if(error)return false;
    const porSigla=new Map((Array.isArray(data)?data:[]).map(f=>[f.sigla,f]));
    faltan.forEach(s=>requisitos.set(s,requisitosVigentesUC(porSigla.get(s),s,periodo)));
    return true;
  };
  try{
    if(!await pedir(siglas))return false;
    const citadas=siglas.flatMap(s=>requisitosSiglasDe(requisitos.get(s)?.prerrequisitos));
    if(!await pedir(citadas))return false;
    plan.requisitos=requisitos;
    return true;
  }catch(e){return false;}
}

// ── Elegir ramos ────────────────────────────────────────────────────────────
// Los ramos del semestre siguiente de su malla que tienen sigla y que no
// aprobó ni está cursando. Una sugerencia, no una lista obligatoria.
// El semestre que viene. Si ya archivó y subió de semestre al cerrar (el
// archivo guarda el semestre en que se archivó), el que viene es el actual.
function proximoSemestreObjetivo(estado){
  const e=estado||S,sem=Number(e.careerSemestre);
  if(!sem)return null;
  // La TAV o el verano no son un semestre de la carrera: ni sus ramos ni su
  // carpeta cuentan para saber en cuál va.
  const ramos=typeof periodoDeRamosActuales==='function'?periodoDeRamosActuales(e):null;
  if((e.ramos||[]).length&&!/-v$/.test(ramos||''))
    return ordenPeriodo(ramos)!==null&&ordenPeriodo(ramos)>=ordenPeriodo(proximoPeriodo())?sem:sem+1; // ya cargó los del que viene
  const ultimo=(e.historial||[]).find(h=>h&&!/-v$/.test(codigoPeriodo(h.label)||''));
  // Sin ramos, el semestre guardado ya es el que viene si recién archivó el
  // anterior, o si es novato: 1.° sin historial no tiene un semestre cursado
  // del cual avanzar (antes al novato se le armaba 2.°).
  return (ultimo?Number(ultimo.careerSemestre)===sem-1:sem===1)?sem:sem+1;
}
function proximoSugeridos(estado,elegidas=[],semestre=null){
  const e=estado||S;
  const objetivo=semestre||proximoSemestreObjetivo(e);
  if(!e.carrera||!objetivo)return [];
  const oferta=e===S?proximoOferta():null;
  if(oferta){
    const malla=(typeof mallaDeCarrera==='function'?mallaDeCarrera(e.tenant,e.carrera):null)||{};
    const tomados=new Set([...(e.ramos||[]),...(e.historial||[]).flatMap(h=>h.ramos||[])].map(r=>ofertaNormal(r&&r.nombre)));
    const nombres=(malla[objetivo]||[]).filter(n=>!tomados.has(ofertaNormal(n)));
    return ofertaSeccionesDeMalla(oferta.datos(),oferta,nombres,elegidas);
  }
  const nombres=(mallaDeCarrera(e.tenant,e.carrera)||{})[objetivo]||[];
  const listos=new Set([...(e.ramos||[]),...(e.historial||[]).flatMap(h=>h.ramos||[]),...(e===S?_proximo.ramos:[])].map(r=>proximoMismoNombre(r.nombre)));
  const {aprobadas,cursando}=requisitosDesdeEstado(e);
  const fuera=new Set([...aprobadas,...cursando,...elegidas]);
  const out=[],periodo=proximoPeriodo();
  for(const nombre of nombres){
    const sigla=proximoSiglaDeMalla(nombre,e.carrera),limpio=proximoNombreLimpio(nombre);
    if(sigla?ramoSeDictaUC(sigla,periodo)&&!fuera.has(sigla)&&!out.some(x=>x.sigla===sigla)
      :!listos.has(proximoMismoNombre(nombre))&&!out.some(x=>x.nombre===limpio))out.push({sigla:sigla||'',nombre:limpio});
  }
  return out;
}
// Solo las mallas base y las de Ingeniería se cargaron con las siglas del
// catálogo de la app. En las demás el nombre puede ser de varias escuelas
// («Derecho Romano I» es DEF331, que ya no se dicta, y DER001F): va sin sigla y
// al tocarlo se busca cuál tiene secciones (optPorNombre).
function proximoSiglaDeMalla(nombre,carrera){
  const propia=/ \(([A-Z0-9_]+)\)$/.exec(nombre)?.[1];
  if(propia&&PROXIMO_SIGLA_RE.test(propia))return propia;
  return MALLA_UC[carrera]||/^UC-ING-/.test(carrera)?siglaCatalogoUC(nombre):null;
}
function proximoMismoNombre(nombre){return normBusqueda(normName(proximoNombreLimpio(nombre)));}
// La malla para elegir: primero los ramos del semestre que viene y, plegados, los
// que le quedan de los demás (Lucas 26-12: «los ramos de mi malla y todo lo que
// podía elegir»). `de(semestre)`: qué ramos; `attr(r)`: cómo se agregan.
function armadorMallaHTML(caja,de,attr){
  const viene=proximoSemestreObjetivo(S),malla=S.carrera&&viene?mallaDeCarrera(S.tenant,S.carrera)||{}:{};
  const fila=r=>`<button type="button" class="px-resultado px-de-malla" ${attr(r)} aria-label="Agregar ${esc(r.nombre)}${r.sigla?` (${esc(r.sigla)})`:''}">
    <span class="px-nombre">${esc(r.nombre)}</span>${r.sigla?`<span class="px-malla-sigla px-num">${esc(r.sigla)}</span>`:''}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`;
  const grupo=(titulo,l)=>l.length?`<p class="px-label">${titulo}</p><div class="px-resultados">${l.map(fila).join('')}</div>`:'';
  const primero=viene?de(viene):[],resto=Object.keys(malla).map(Number).filter(n=>n&&n!==viene).sort((a,b)=>a-b).map(n=>[n,de(n)]).filter(([,l])=>l.length);
  const total=resto.reduce((a,[,l])=>a+l.length,0),abierto=caja.querySelector?.('.px-malla')?.open??!(malla[viene]||[]).length;
  const html=grupo(`De tu malla (${viene}° semestre)`,primero)
    +(total?`<details class="px-malla"${abierto?' open':''}><summary>${primero.length?'Más ramos':'Ramos'} de tu malla <span class="px-malla-n px-num">${total}</span></summary>${resto.map(([n,l])=>grupo(`${n}° semestre`,l)).join('')}</details>`:'');
  if(caja._html!==html)caja.innerHTML=caja._html=html;
}
// Resultados del buscador de la universidad con sigla. Si escribió una sigla
// que el catálogo de la app no tiene (un electivo, un OFG), se ofrece igual:
// los requisitos y la oferta la conocen.
// Qué ramos del buscador se dictan en el período (supabase/ramos_uc_periodos.sql).
// Solo `false` los manda al final; sin sesión, sin red o sin la oferta completa no se sabe nada.
const _proximoDicta=new Map();
async function proximoVerDictados(siglas,repintar){
  const cliente=proximoCliente(),periodo=proximoPeriodo(),faltan=siglas.filter(s=>s&&!_proximoDicta.has(periodo+s)).slice(0,200);
  if(!faltan.length||!cliente||S.tenant!=='uc'||proximoDueno()==='local')return;
  faltan.forEach(s=>_proximoDicta.set(periodo+s,null));
  try{
    const {data,error}=await proximoConEspera(cliente.rpc('ramos_uc_periodos',{p_siglas:faltan}));
    if(error)throw 0;
    if(!(data?.leidos?.[periodo]>=1000))return;
    // La función no mira las siglas raras (UC_0001): de esas no se concluye nada.
    faltan.forEach(s=>{if(/^[A-Z]{2,4}\d{3,4}[A-Z]?$/.test(s))_proximoDicta.set(periodo+s,!!data.siglas?.[s]?.includes(periodo));});
    repintar();
  }catch(e){faltan.forEach(s=>_proximoDicta.delete(periodo+s));}
}
function proximoResultados(q,estado,elegidas=[],max=30){
  const texto=String(q||'').trim();
  if(!texto)return [];
  const e=estado||S,yaEsta=new Set(elegidas),out=[];
  const oferta=e===S?proximoOferta():null;
  if(oferta)return ofertaSeccionesBuscar(oferta.datos(),oferta,texto,elegidas);
  // Buscando por nombre, los que se llaman igual van en una sola fila sin sigla
  // (el catálogo ya los junta y se queda con cualquiera de sus siglas).
  const unicos=indiceUcSinPuntuacion(cursosUcDisponibles());
  const porSigla=/^[a-z]{2,4}[\s.\-]?\d|_/i.test(texto),listos=new Set(e===S?_proximo.ramos.map(r=>proximoMismoNombre(r.nombre)):[]);
  for(const r of searchCatalog(texto,e.tenant,e.carrera,e.careerSemestre)){
    const nombre=proximoNombreLimpio(r.nombre),mismo=proximoMismoNombre(nombre),segura=!!r.propio&&proximoSiglaDeMalla(r.nombre,e.carrera);
    const sigla=segura||(!porSigla&&(r.propio||unicos.get(sinPuntuacion(nombre))===null)?'':r.sigla||'');
    if(sigla?yaEsta.has(sigla)||out.some(x=>x.sigla===sigla):listos.has(mismo))continue;
    const igual=!porSigla&&out.find(x=>x.mismo===mismo);
    if(igual&&!igual.segura){igual.sigla='';continue;}
    out.push({sigla,nombre,mismo,segura});
    if(out.length>=100)break;
  }
  const alFinal=x=>!porSigla&&_proximoDicta.get(proximoPeriodo()+x.sigla)===false;
  out.sort((a,b)=>alFinal(a)-alFinal(b));
  const sigla=texto.toUpperCase().replace(/\s+/g,'');
  if(PROXIMO_SIGLA_RE.test(sigla)&&!yaEsta.has(sigla)&&!out.some(x=>x.sigla===sigla))out.unshift({sigla,nombre:''});
  return out.slice(0,max).map(x=>({sigla:x.sigla,nombre:x.nombre}));
}

function proximoDueno(){return (typeof currentUser!=='undefined'&&currentUser?.id)||'local';}
function abrirProximoSemestre(volviendo=false){
  if(!proximoSemestreDisponible())return;
  const dueno=proximoDueno();
  if(_proximo.dueno!==dueno)_proximo=proximoEstadoInicial(dueno);
  // Con ramos ya cargados va en una ventana: lo que quedó pintado en la pestaña
  // tiene los mismos ids y se llevaría los ramos.
  if(typeof armaHorarioActivo==='function'&&!armaHorarioActivo()){
    if(document.getElementById('arma-horario')?.innerHTML)pintarArmaHorario();
    if(_proximo.auto||proximoEsAncho())proximoElegirArmador();
  }
  if(proximoEsManual()){proximoRevisarOferta();if(_proximo.auto)proximoVigilarAncho();armadorManualAbrir(volviendo);return;}
  if(!volviendo&&typeof track==='function')track('proximo_semestre_abierto',{ancho:proximoEsAncho()});
  proximoVigilarAncho();
  if(proximoEsAncho()){
    // Entre semestres el armador vive en la pestaña «Arma tu horario»: no se
    // abre otra vez encima como ventana (Lucas 16-12).
    if(typeof armaHorarioActivo==='function'&&armaHorarioActivo()&&typeof showTab==='function'){if(typeof closeModal==='function')closeModal();showTab('agenda');return;}
    proximoAbrirEscritorio();return;
  }
  _proximo.paso='ramos';
  const periodo=proximoPeriodo();
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Arma tu próximo semestre</div>
    <p class="modal-desc" id="px-intro">${proximoOferta()?`Elige los ramos que quieres tomar en ${esc(periodo)} y te armamos horarios sin topes con ${esc(proximoFuente())}.`:esc(proximoIntroUC(periodo))}</p>
    <div id="px-guardados-zona"></div>
    ${proximoBuscadorHTML('<ul id="px-ramos" class="px-ramos" aria-live="polite"></ul>')}
    <div id="px-cuantos"></div>
    <div id="px-ajustes"></div>
    <div id="px-pegar"></div>
    <p id="px-limite" class="px-nota">${proximoLimiteTexto()}</p>
    <div class="modal-btns">
      <button type="button" class="btn-cancel" onclick="closeModal()">Cerrar</button>
      <button type="button" class="btn-confirm" id="px-ver-horarios" onclick="proximoVerHorarios()">Ver horarios</button>
    </div>`;
  openModal();
  proximoPintarRamos();
  proximoPintarGuardados();
  proximoTraerOferta();
}
function proximoIntroUC(periodo){
  return proximoSinOferta(periodo)
    ?`Todavía no tenemos la oferta de ${periodo} de BuscaCursos. Elige tus ramos, te decimos si cumples los prerrequisitos y los ubicas tú en la grilla.`
    :`Elige los ramos que quieres tomar en ${periodo}. Te decimos si cumples los prerrequisitos y te armamos horarios sin topes con la oferta de BuscaCursos.`;
}
// La oferta de otra U (y la malla, para sugerir) llegan en archivos
// diferidos: al llegar, se repintan sugeridos, buscador y la nota con la fecha.
function proximoTraerOferta(){
  const o=proximoOferta();
  proximoRevisarOferta();
  if(!o&&S.carrera&&!mallaDeCarrera(S.tenant,S.carrera))repintarAlCargarMallas(S.tenant,proximoPintarRamos);
  const sinMalla=typeof mallasExtraDe==='function'&&!mallasExtraDe(o&&o.tenant)&&typeof cargarMallasUC==='function';
  if(!o||(o.datos()&&!sinMalla))return;
  Promise.all([ofertaSeccionesCargar(o),sinMalla?cargarMallasUC(o.tenant).catch(()=>false):true]).then(([d])=>{
    if(!d||proximoOferta()?.tenant!==o.tenant)return;
    proximoPintarRamos();
    const q=document.getElementById('px-buscar');if(q&&q.value)proximoBuscar(q.value);
    const nota=document.getElementById('px-limite');if(nota)nota.innerHTML=proximoLimiteTexto(_proximo.paso==='todo');
  });
}
// `ramos`: en el teléfono los elegidos van antes de la malla; al final no se
// veía que el ramo había quedado agregado.
function proximoBuscadorHTML(ramos=''){
  return `<label class="px-label" for="px-buscar">Agregar ramo</label>
    <input type="search" id="px-buscar" class="px-buscar" maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false"
      placeholder="${proximoOferta()?'Ej.: Macroeconomía':'MAT1620 o Cálculo'}" oninput="proximoBuscar(this.value)"/>
    <div id="px-resultados" class="px-resultados"></div>${ramos}
    <div id="px-sugeridos"></div>`;
}
function proximoDiasHTML(){
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  return `<div class="px-dias" role="group" aria-labelledby="px-dias-titulo">
      <span id="px-dias-titulo" class="px-label">Día libre</span>
      ${PROXIMO_DIAS_SEMANA.map(d=>`<button type="button" class="px-dia" aria-pressed="${_proximo.diasLibres.has(d)}" aria-label="${nombreDia[d]} libre" data-dia="${d}" onclick="proximoAlternarDia(${pxArgs(String(d),'$this')})">${d==='W'?'Mi':nombreDia[d].slice(0,2)}</button>`).join('')}
    </div>`;
}

// ── Pantalla completa en computador ─────────────────────────────────────────
// Desde 1200 px de ancho (un notebook) hay espacio para todo a la vez: elegir ramos y ver
// los horarios en la misma pantalla, sin ir y volver entre dos hojas. Al
// cruzar ese ancho con la hoja abierta (ventana que se angosta) se vuelve a
// dibujar con la forma que corresponde, sin perder lo elegido.
const PROXIMO_ANCHO_MQ='(min-width:1200px)';
function proximoEsAncho(){
  try{return typeof matchMedia==='function'&&!!matchMedia(PROXIMO_ANCHO_MQ).matches;}catch(e){return false;}
}
let _proximoMq=null;
function proximoVigilarAncho(){
  if(_proximoMq||typeof matchMedia!=='function')return;
  try{_proximoMq=matchMedia(PROXIMO_ANCHO_MQ);}catch(e){return;}
  const alCambiar=()=>{
    if(typeof document==='undefined')return;
    if(typeof pintarArmaHorario==='function'&&document.getElementById('screen-agenda')?.classList?.contains('arma-horario')){
      if(document.querySelector('#modal.open #px-buscar,#modal.open #px-horarios,#modal.open #am-buscar')&&typeof closeModal==='function')closeModal();
      pintarArmaHorario();return;
    }
    if(!document.querySelector('#modal.open #px-buscar,#modal.open #px-horarios,#modal.open #am-buscar'))return;
    if(proximoEsAncho()||_proximo.paso==='todo'||document.querySelector('#modal.open .am-incrustado'))abrirProximoSemestre(true);
  };
  if(typeof _proximoMq.addEventListener==='function')_proximoMq.addEventListener('change',alCambiar);
  else if(typeof _proximoMq.addListener==='function')_proximoMq.addListener(alCambiar);
}
const ARMADOR_SIN_RAMOS='<li class="am-vacio">Agrega ramos con el buscador de la izquierda y quedan acá.</li>';
// Las tres columnas del armador. `incrustado`: dentro de la pestaña «Arma tu
// horario», sin cabecera ni botón de cerrar (no es una ventana).
// La columna izquierda, igual con oferta o a mano: buscar ramos o configurar el
// horario, con las dos siempre a un toque (Lucas, 2026-12-26). HIG: Segmented controls.
function armadorIzquierdaHTML(buscador){
  return `<section class="px-col px-col-buscar" data-vista="${_proximo.vista}" aria-label="Ramos y configuración">
          <div class="px-seg" role="group" aria-label="Qué ver en esta columna"><button type="button" data-seg="ramos">Buscar ramos</button><button type="button" data-seg="ajustes">Configurar</button></div>
          <div class="px-v-ramos">${buscador}</div>
          <div class="px-v-ajustes" id="px-ajustes"></div>
        </section>`;
}
// Los planes sobre la grilla del computador, con el que se está armando aunque
// todavía no se guarde. `attr` y `nuevo`: cómo escucha cada armador.
function armadorPlanesHTML(g,attr,nuevo){
  const lista=proximoGuardados(),cabe=lista.length<PROXIMO_MAX_GUARDADOS;
  return `<div class="ah-planes" role="group" aria-label="Planes">${lista.map(x=>`<button type="button" class="ah-plan" ${attr(esc(x.id))} aria-pressed="${x===g}">${esc(x.nombre)}</button>`).join('')}
    ${!g?`<button type="button" class="ah-plan" aria-pressed="true">${cabe?esc(proximoNombreLibre()):'Borrador'} <span class="ah-borrador">sin guardar</span></button>`:cabe?`<button type="button" class="ah-plan ah-nuevo" ${nuevo} aria-pressed="false">+ Nuevo</button>`:''}</div>`;
}
// La cabecera cuando el armador va en una ventana, con o sin oferta.
function armadorCabeceraHTML(){
  return `<header class="px-cab"><h2 class="modal-title">Arma tu horario <span class="am-periodo">${esc(proximoPeriodo())}</span></h2>
    <button type="button" class="px-cerrar" aria-label="Cerrar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></header>`;
}
// Cambió con qué se arma (llegó la oferta, o no la hay): se rehace donde esté.
function proximoRehacer(){
  if(typeof armaHorarioActivo==='function'&&armaHorarioActivo())pintarArmaHorario();
  else if(document.querySelector('#modal.open .px-pantalla'))abrirProximoSemestre(true);
}
function proximoEscritorioHTML(incrustado=false){
  const periodo=proximoPeriodo();
  return `
    <div class="px-pantalla px-incrustado">
      ${incrustado?'':armadorCabeceraHTML()}
      <div class="px-cuerpo">
        ${armadorIzquierdaHTML(`${proximoBuscadorHTML()}
          ${proximoOferta()?`<p id="px-limite" class="px-nota">${proximoLimiteTexto(true)}</p>`:'<p id="px-limite" class="px-nota" hidden></p>'}`)}
        <section class="px-col px-col-grilla" id="px-horarios" aria-live="polite" aria-label="Horarios ${esc(periodo)}"></section>
        <section class="px-col px-col-ramos px-col-detalle" aria-labelledby="px-ramos-titulo">
          <h3 class="px-col-titulo" id="px-ramos-titulo">Tus ramos</h3>
          <ul id="px-ramos" class="px-ramos" aria-live="polite"></ul>
          <div id="px-cuantos"></div>
          <div id="px-detalle"></div>
          <div id="px-guardados-zona"></div>
          <div id="px-pie" class="px-pie"></div>
        </section>
      </div>
    </div>`;
}
function proximoAbrirEscritorio(){
  _proximo.paso='todo';
  const caja=document.getElementById('modal-content'),escrito=document.querySelector('#modal.open #am-buscar')?.value||'';
  caja.innerHTML=proximoEscritorioHTML();
  caja.querySelector('.px-cerrar')?.addEventListener('click',()=>closeModal());
  openModal();
  if(escrito){const q=document.getElementById('px-buscar');q.value=escrito;proximoBuscar(escrito);}
  proximoVolverAlVisto();
  proximoPintarRamos();
  proximoRecargarHorarios();
  proximoTraerOferta();
}
// El mismo armador dentro de la pestaña. Si ya está pintado no se rehace: se
// perdería lo que la persona tiene escrito en el buscador.
function proximoIncrustar(caja){
  const dueno=proximoDueno();
  if(_proximo.dueno!==dueno)_proximo=proximoEstadoInicial(dueno);
  proximoVigilarAncho();
  proximoElegirArmador();
  if(proximoEsManual()){
    proximoRevisarOferta();
    armadorManualIncrustar(caja);return;
  }
  if(_proximo.paso==='todo'&&caja.querySelector('.px-incrustado')){proximoRefrescarSiViejo();return;}
  _proximo.paso='todo';
  const antes=caja.querySelector('#am-buscar'),escrito=antes?.value||'',enfocado=!!antes&&document.activeElement===antes;
  caja.innerHTML=proximoEscritorioHTML(true);
  if(antes){const q=document.getElementById('px-buscar');if(escrito){q.value=escrito;proximoBuscar(escrito);}if(enfocado)q.focus();}
  proximoTraerOferta();
  // Con planes guardados y nada a medio armar, parte mostrando el último en vez de la pantalla vacía.
  const guardados=_proximo.ramos.length?[]:proximoGuardados();
  if(guardados.length){proximoAbrirGuardado(guardados[guardados.length-1].id);return;}
  proximoVolverAlVisto();
  proximoPintarRamos();
  proximoRecargarHorarios();
}
// En computador, sin la oferta del período, la grilla está desde el principio:
// se arma a mano sin tener que pedirlo (`auto`). Cuando llegan las secciones se
// pasa solo a los horarios sin topes, salvo que ya haya clases ubicadas a mano:
// eso no se le quita a nadie, queda el enlace para cambiar.
function proximoElegirArmador(nuevo=false){
  const p=_proximo;
  if(proximoSoloManual())return;
  if(!proximoSinOferta()){
    if(p.aMano&&p.auto&&!_manual.bloques.length)Object.assign(p,{aMano:false,auto:false,paso:'ramos'});
    return;
  }
  if(p.aMano){p.auto=true;return;}
  if(p.guardado&&!nuevo)return;
  armadorManualPreparar();
  armadorManualTraer(p.ramos,!nuevo);
  _manual.nuevo=nuevo;
  Object.assign(p,{aMano:true,auto:true,deVuelta:false,guardado:null,paso:'ramos'});
}
// Lo que se sabe de cada ramo aunque no haya secciones: requisitos, cómo cerró
// el semestre pasado, amigos y opiniones. En `auto` los ramos son los de la grilla.
function proximoSeguirManual(){
  const p=_proximo;
  if(!p.aMano||!p.auto)return;
  p.ramos=_manual.ramos.filter(r=>PROXIMO_SIGLA_RE.test(r.sigla)).map(r=>p.ramos.find(x=>x.sigla===r.sigla)||{sigla:r.sigla,nombre:r.nombre===r.sigla?'':r.nombre});
  for(const s of Object.keys(p.acepta))if(s!=='*'&&!p.ramos.some(r=>r.sigla===s))delete p.acepta[s];
  proximoTraerDatos();
}
// Al agregar o quitar un ramo en computador, los horarios se rehacen solos.
// Solo se piden a BuscaCursos las siglas que faltan; una respuesta que llega
// tarde, después de otro cambio, no pisa la más nueva.
function proximoRecargarHorarios(){
  const plan=_proximo;
  if(plan.paso!=='todo')return;
  const periodo=proximoPeriodo(),siglas=plan.ramos.map(r=>r.sigla);
  const pedido=++plan.pedido;
  plan.recarga=Date.now();
  const tiene=siglas.every(s=>proximoTieneSecciones(plan,periodo,s));
  if(!siglas.length||tiene){
    plan.estadoHorarios='listo';
    proximoPintarHorarios();
    // Con todo a la vista, las viejas se refrescan por detrás.
    if(!siglas.length||siglas.every(s=>proximoSeccionesFrescas(plan,periodo,s)))return;
  }else{
    plan.estadoHorarios='cargando';
    proximoPintarHorarios();
  }
  proximoCargarSecciones(plan,periodo,siglas).then(ok=>{
    if(plan!==_proximo||plan.dueno!==proximoDueno()||plan.paso!=='todo'||plan.pedido!==pedido)return;
    plan.estadoHorarios=ok?'listo':'error';
    proximoPintarHorarios();
  });
}
// Al volver a la pestaña con el armador ya pintado: refresca si hay secciones viejas.
// Pintar repinta la pestaña, que vuelve a pasar por acá: con secciones viejas (o
// recién pegadas) se llamaban una a la otra sin parar. Un intento por minuto.
function proximoRefrescarSiViejo(){
  const plan=_proximo,periodo=proximoPeriodo();
  if(plan.recarga&&Date.now()-plan.recarga<60e3)return;
  if(plan.paso==='todo'&&plan.ramos.some(r=>proximoTieneSecciones(plan,periodo,r.sigla)&&!proximoSeccionesFrescas(plan,periodo,r.sigla)))proximoRecargarHorarios();
}
function proximoBuscar(q){
  const caja=document.getElementById('px-resultados');
  if(!caja)return;
  proximoBuscarEnUC(q,'px-buscar',proximoBuscar);
  const todos=proximoResultados(q,S,_proximo.ramos.map(r=>r.sigla),100),lista=todos.slice(0,30);
  if(!proximoOferta())proximoVerDictados(todos.map(r=>r.sigla),()=>{if(document.getElementById('px-buscar')?.value===q)proximoBuscar(q);});
  const html=lista.map(r=>`<button type="button" class="px-resultado" onclick="proximoAgregar(${pxArgs(String(r.sigla),String(r.nombre))})" data-nombre="${esc(r.nombre)}">
    ${r.sigla?`<span class="px-sigla">${esc(r.sigla)}</span>`:''}<span class="px-nombre">${r.nombre?esc(r.nombre):'Agregar esta sigla'}${r.nota?` · ${esc(r.nota)}`:''}</span></button>`).join('')
    ||(String(q||'').trim().length>1?`<p class="px-sin" role="status">${!proximoOferta()&&catalogoUcEnCamino(S.tenant)?'Buscando en el catálogo de la UC…':'No encontramos ese ramo. Prueba con otra palabra o con su sigla.'}</p>`:'');
  // Lo que llega del servidor no repinta lo mismo: se perdería el foco.
  if(caja._html!==html||!html)caja.innerHTML=caja._html=html;
}
// El catálogo completo de la UC vive en el servidor: se le pregunta mientras escribe.
function proximoBuscarEnUC(q,id,pintar){
  if(proximoOferta()||!String(q||'').trim())return;
  const repintar=()=>{if(document.getElementById(id)?.value===q)pintar(q);};
  repintarAlCargarMallas(S.tenant,repintar);
  repintarAlCargarCursosUC(S.tenant,repintar,q,S.carrera);
}
function cargarSemestresDesdeProximo(){closeModal();openAvanceCurricular();}
function proximoAgregar(sigla,nombre){
  if(proximoEsManual()){armadorManualAgregar(sigla,nombre);return;}
  sigla=String(sigla||'').toUpperCase();
  if(!sigla&&nombre){optPorNombre(nombre);return;}
  if(!PROXIMO_SIGLA_RE.test(sigla)||_proximo.ramos.some(r=>r.sigla===sigla))return;
  if(!proximoCabe())return;
  const deOferta=proximoOferta()&&ofertaSeccionesRamos(proximoOferta().datos(),proximoOferta()).find(x=>x.sigla===sigla);
  const o=_proximo.armando;
  _proximo.ramos.push({...(deOferta?{sigla,nombre:deOferta.nombre,nota:deOferta.nota,requisitos:deOferta.requisitos}:{sigla,nombre:proximoNombreLimpio(nombre)}),...(o?{o}:{})});
  _proximo.guardado=null;_proximo.opcion=0;_proximo.rearme=null;
  const entrada=document.getElementById('px-buscar');
  // En el teléfono, tocar un ramo de la malla no abre el teclado: avisa que quedó,
  // porque la lista está más arriba.
  const buscaba=proximoEsAncho()||!!entrada?.value;
  if(entrada){entrada.value='';if(buscaba)entrada.focus();}
  proximoBuscar('');
  proximoPintarRamos();
  proximoRecargarHorarios();
  if(!buscaba)showToast(`${proximoNombreLimpio(nombre)||sigla} quedó ${o?'como opción':'en tus ramos'}`);
}
// ── Deshacer lo que se está armando ─────────────────────────────────────────
// Quitar un ramo, soltar los ajustes o cambiar de plan se hace de un toque: el
// aviso trae cómo volver (HIG: Undo and redo). `claves`: qué guardar de _proximo.
// Devuelve cómo avisarlo, para llamarlo después del cambio.
const PROXIMO_AJUSTES=['diasLibres','desde','hasta','campus','formato','bloqueos','fijas','topes','traslado','acepta','prioridad'];
const PROXIMO_BORRADOR=['ramos','areas','cuantos','seguros',...PROXIMO_AJUSTES,'guardado','opcion','rearme','edita'];
function proximoVuelta(claves){
  const p=_proximo,copia=x=>x instanceof Set?new Set(x):Array.isArray(x)?x.slice():x&&typeof x==='object'?{...x}:x;
  const antes=Object.fromEntries(claves.map(k=>[k,copia(p[k])]));
  return (texto,etiqueta='Deshacer')=>showToast(texto,false,{etiqueta,alTocar:()=>{
    const ahora=_proximo,rehacer=etiqueta==='Recuperar';
    if(p.dueno!==proximoDueno()||p.tenant!==S.tenant||p.periodo!==proximoPeriodo()||(!rehacer&&ahora!==p))return;
    // Lo que agregó mientras tanto se queda.
    if(!rehacer&&antes.ramos)antes.ramos.push(...p.ramos.filter(r=>!antes.ramos.some(x=>x.sigla===r.sigla)).slice(0,PROXIMO_MAX_OPCIONES-antes.ramos.length));
    _proximo=Object.assign(p,antes,{paso:ahora.paso,llenas:ahora.llenas,pegadas:ahora.pegadas});
    if(rehacer&&(ahora.paso!=='todo'||proximoEsManual()!==!!document.getElementById('am-ramos')))abrirProximoSemestre(true);
    else{proximoPintarRamos();if(p.paso==='todo')proximoRecargarHorarios();else proximoTrasAjuste();}
  }});
}
// Al dejar un horario sin guardar por otro plan. Null si no se pierde nada.
function proximoVueltaBorrador(){
  const p=_proximo;
  if(p.dueno!==proximoDueno()||!p.ramos.length||p.guardado||p.aMano||(p.paso==='todo'&&_armadorBarra.plan)||p.recien?.firma===JSON.stringify(proximoBorrador(p)))return null;
  const volver=proximoVuelta([...PROXIMO_BORRADOR,'aMano','auto','deVuelta']);
  return ()=>volver('Dejaste un horario sin guardar','Recuperar');
}
function proximoQuitar(sigla){
  if(/^OFG:/.test(sigla))return optAreaQuitar(sigla);
  const i=_proximo.ramos.findIndex(r=>r.sigla===sigla),volver=proximoVuelta(PROXIMO_BORRADOR),nombre=_proximo.ramos[i]?.nombre,otra=proximoUnidades().find(u=>u.includes(sigla))?.find(s=>s!==sigla);
  if(otra&&_proximo.seguros.has(sigla))_proximo.seguros.add(otra);
  _proximo.ramos=_proximo.ramos.filter(r=>r.sigla!==sigla);
  _proximo.seguros.delete(sigla);delete _proximo.acepta[sigla];
  _proximo.guardado=null;_proximo.opcion=0;_proximo.rearme=null;
  proximoPintarRamos();
  proximoRecargarHorarios();
  if(i>=0)volver(`Sacaste ${nombre||sigla}`);
  // En el teléfono el buscador abriría el teclado encima de la lista.
  const quedan=proximoEsAncho()?[]:document.querySelectorAll('#px-ramos .px-quitar');
  (quedan[Math.min(i,quedan.length-1)]||document.getElementById('px-buscar'))?.focus();
}
// «Ya lo aprobé» (Lucas, 2026-12-30): exámenes como el VRA100C no tienen nota ni
// créditos y nadie los carga como ramo. Un botón por cada requisito que falta.
function proximoYaAprobadoHTML(sigla,ev){
  if(ev.estado!=='falta')return '';
  const faltan=[...new Set(ev.faltan.map(f=>f.sigla))];
  return `<div class="px-ya">${faltan.map(f=>`<button type="button" class="px-enlace" onclick="proximoYaAprobado(${pxArgs(f,String(sigla))})">${faltan.length===1?`Ya lo aprobé<span class="px-oculto">: ${esc(f)}</span>`:`Ya aprobé ${esc(f)}`}</button>`).join('')}</div>`;
}
function proximoYaAprobado(requisito,sigla){
  if(S.tenant!=='uc'||!PROXIMO_SIGLA_RE.test(requisito))return;
  cambiarAprobadoSinNota(requisito,fechaHorarioChile(new Date()));
  if(typeof track==='function')track('requisito_marcado',{desde:'armador'});
  proximoPintarRamos();
  document.querySelector(`.px-ramo-abrir[onclick*="${sigla}"],.am-ramo-elegir[onclick*="${sigla}"],.am-ramo-elegir[data-clave="${sigla}"]`)?.focus?.({preventScroll:true});
  showToast(`${requisito} quedó como aprobado`,false,{etiqueta:'Deshacer',alTocar:()=>{cambiarAprobadoSinNota(requisito,null);proximoPintarRamos();}});
}
function proximoRequisitoHTML(r){
  let req;
  if(proximoOferta()){
    // Sin catálogo de requisitos: lo que la facultad anota en su programación.
    const fila=(_proximo.secciones.get(proximoPeriodo()+'|'+r.sigla)||[])[0];
    const reqs=fila?fila.requisitos:(r.requisitos||[]);
    req=(r.nota?`<p class="px-req-detalle">${esc(r.nota)}</p>`:'')
      +(reqs&&reqs.length?`<p class="px-req-detalle">Requisitos según la facultad: ${esc(proximoLista(reqs))}</p>`:'')
      +(fila&&fila.examen?`<p class="px-req-detalle">Examen: <span class="px-num">${esc(fila.examen.split('-').reverse().join('-'))}</span></p>`:'')
      +(fila&&fila.solemne?`<p class="px-req-detalle">Solemne: <span class="px-num">${esc(`${fila.solemne.fecha.split('-').reverse().join('-')}, ${fila.solemne.inicio} a ${fila.solemne.fin}`)}</span></p>`:'');
  }else if(_proximo.estadoReq==='cargando'&&!_proximo.requisitos.has(r.sigla))req='<p class="px-req px-neutro">Revisando prerrequisitos…</p>';
  else if(_proximo.estadoReq==='error'&&!_proximo.requisitos.has(r.sigla))
    req='<p class="px-req px-neutro">No pudimos revisar los prerrequisitos. <button type="button" class="px-enlace" onclick="proximoActualizarRequisitos()">Reintentar</button></p>';
  else{
    const ev=proximoEvaluar(r.sigla),a=proximoAvisoRequisito(ev);
    // «Carga tus semestres» va una sola vez, bajo la lista (proximoCargarPasadosHTML);
    // la letra chica del catálogo queda plegada.
    const chica=[a.detalle,a.restriccion,ev.texto&&ev.estado!=='sin_requisitos'?ev.texto:''].filter(Boolean),abierto=document.querySelector?.(`.px-catalogo[data-de="${r.sigla}"]`)?.open;
    req=proximoAnunciosUC(r.sigla)+(ev.estado==='sin_historial'?'':`<p class="px-req px-${a.tono}"><span class="px-punto" aria-hidden="true"></span>${esc(a.titulo)}</p>`)+proximoYaAprobadoHTML(r.sigla,ev)
      +(chica.length?`<details class="px-catalogo" data-de="${esc(r.sigla)}"${abierto?' open':''}><summary>Requisitos en el catálogo UC</summary>${chica.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:'');
  }
  return req;
}
// Una vez por lista: sin sus semestres pasados no podemos revisar requisitos.
function proximoCargarPasadosHTML(){
  if(proximoOferta()||!(typeof avanceCurricularDisponible==='function'&&avanceCurricularDisponible()))return '';
  return _proximo.ramos.some(r=>_proximo.requisitos.get(r.sigla)&&proximoAvisoRequisito(proximoEvaluar(r.sigla)).accion==='ficha')
    ?'<li class="px-pasados"><p>Carga tus semestres pasados y te decimos si cumples los prerrequisitos.</p><button type="button" class="px-enlace" onclick="cargarSemestresDesdeProximo()">Cargar semestres pasados</button></li>':'';
}
// Lo que va debajo del nombre, en cualquiera de los dos armadores.
function proximoRamoDatosHTML(r){
  // Qué opinan del ramo y de cada profe, sin salir del armador (Lucas, 2026-12-14),
  // y cómo les fue de verdad: promedio final y cuántos aprueban (2026-12-15).
  const conOpiniones=typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles();
  const breve=conOpiniones&&typeof dificultadBreveDe==='function'?dificultadBreveTexto(dificultadBreveDe(S.tenant,claveCalificarRamo({sigla:r.sigla}))):'';
  const opiniones=conOpiniones&&breve?`<p class="px-req-detalle px-notas">${esc(breve)}</p>`:'';
  return `${proximoRequisitoHTML(r)}${proximoOptimiza()?optCierreHTML(r.sigla):''}${opiniones}${proximoAmigosHTML(r.sigla)}`;
}
function proximoRamoHTML(r){
  const conOpiniones=typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles();
  // Tocar el ramo elegido abre sus notas y opiniones (Lucas 19-12): todo el título es el botón.
  const titulo=`<span class="px-sigla">${esc(r.sigla)}</span><span class="px-nombre">${esc(r.nombre)}</span>`;
  return `<li class="px-ramo">
    <div class="px-ramo-cab">${_proximo.paso==='todo'?`<span class="px-color ${proximoClaseColor(r.sigla)}" aria-hidden="true"></span>`:''}${conOpiniones
      ?`<button type="button" class="px-ramo-abrir" onclick="proximoVerOpiniones(${pxArgs(String(r.sigla))})" aria-label="${esc(r.sigla)} ${esc(r.nombre)}: ver notas y opiniones">${titulo}<span class="px-ramo-ver">Ver notas y opiniones<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span></button>`
      :titulo}
      <button type="button" class="px-quitar" onclick="proximoQuitar(${pxArgs(String(r.sigla))})" aria-label="Quitar ${esc(r.sigla)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
    ${proximoRamoDatosHTML(r)}${proximoOptimiza()?optSeguroHTML(r.sigla):''}</li>`;
}
// Lo que la UC anunció para el período: si no se dicta ese semestre, si es
// interárea y si no se puede retirar. Con secciones publicadas manda la oferta,
// no el anuncio.
function proximoAnunciosUC(sigla){
  const periodo=proximoPeriodo(),no=proximoTieneSecciones(_proximo,periodo,sigla)?'':avisoDictacionUC(sigla,periodo);
  return (no?`<p class="px-req px-borde"><span class="px-punto" aria-hidden="true"></span>${esc(no)}</p>`:'')
    +(UC_INTERAREA.has(sigla)?'<p class="px-req-detalle">Cuenta para un área de Formación General, salvo Filosofía y Teología.</p>':'')
    +(UC_NO_RETIRABLES.has(sigla)?'<p class="px-req-detalle">No se puede retirar después de inscribirlo.</p>':'');
}
// Las secciones que la UC anunció en inglés, solo en su período y solo sin una
// oferta de otra facultad (la lista es de la UC).
function proximoSeccionEnInglesUC(sigla,seccion,periodo=proximoPeriodo()){
  return !proximoOferta()&&periodo===UC_EN_INGLES_2027.periodo
    &&Object.hasOwn(UC_EN_INGLES_2027.secciones,`${sigla}-${seccion}`);
}
// En Ingeniería UC dos ramos sin tope de clases pueden tener pruebas el mismo
// día (DiPre, desde 2025-2). Se recuerda mirarlas hasta que las trae a pedido
// «Ver fechas de pruebas» (src/optimizador/pruebas.js).
const PROXIMO_INGENIERIA_UC_RE=/^(I(BM|CC|CE|CH|CM|CS|CT|DI|EE|IC|IQ|MM|MT|RB)|ING)\d/;
function proximoAvisosHorario(c){
  const avisos=(c.avisos||[]).map(proximoAvisoHorario).filter(Boolean);
  if(!proximoOferta()&&(c.ramos||[]).filter(r=>PROXIMO_INGENIERIA_UC_RE.test(r.sigla)).length>1&&!(proximoOptimiza()&&optPruebasVistas(c)))
    avisos.push('En Ingeniería, ramos sin tope de clases pueden tener pruebas el mismo día. Revisa las fechas antes de inscribir.');
  if(proximoOferta()){
    const filas=(c.ramos||[]).flatMap(r=>(_proximo.secciones.get(proximoPeriodo()+'|'+r.sigla)||[]).slice(0,1));
    for(const x of ofertaSolemnesCruzadas(filas))avisos.push(`${proximoLista(x.siglas)} tienen la solemne el ${x.fecha.split('-').reverse().join('-')} en horas que se cruzan. Pregunta antes de inscribir.`);
  }
  return avisos;
}
// ── Amigos en el mismo ramo (Lucas, 2026-12-20) ────────────────────────────
// Qué amigos tienen el ramo en un plan guardado del mismo período, y en qué
// sección. Sale de amigos_proximo (supabase/amigos_proximo.sql): solo amigos
// aceptados de la misma U que comparten su horario (el mismo interruptor de
// Amigos), y de cada plan solo sigla y sección. Sin la función, sin sesión o
// sin red no se muestra nada.
let _proximoAmigos={clave:null,estado:'nada',porSigla:new Map()};
function proximoAmigosCargar(){
  if(typeof supabaseClient==='undefined'||!supabaseClient||typeof currentUser==='undefined'||!currentUser)return;
  const periodo=proximoPeriodo(),clave=currentUser.id+'|'+periodo;
  if(_proximoAmigos.clave===clave)return;
  _proximoAmigos={clave,estado:'cargando',porSigla:new Map()};
  Promise.resolve(supabaseClient.rpc('amigos_proximo',{p_periodo:periodo})).then(({data,error})=>{
    if(_proximoAmigos.clave!==clave)return;
    if(error||!Array.isArray(data)){_proximoAmigos.estado='error';return;}
    const porSigla=new Map();
    for(const a of data){
      const nombre=String(a&&(a.nombre||'').trim()||(a&&a.username?'@'+a.username:'')).split(' ')[0];
      if(!nombre)continue;
      for(const r of Array.isArray(a.ramos)?a.ramos:[]){
        const sigla=String(r&&r.sigla||'').toUpperCase();
        if(!sigla)continue;
        if(!porSigla.has(sigla))porSigla.set(sigla,new Map());
        const m=porSigla.get(sigla),ya=m.get(a.username)||{nombre,secciones:new Set()};
        if(Number.isInteger(r.seccion))ya.secciones.add(r.seccion);
        m.set(a.username,ya);
      }
    }
    _proximoAmigos.porSigla=new Map([...porSigla].map(([k,m])=>[k,[...m.values()].sort((x,y)=>x.nombre.replace(/^@/,'').localeCompare(y.nombre.replace(/^@/,''),'es'))]));
    _proximoAmigos.estado='listo';
    if(porSigla.size&&typeof track==='function')track('proximo_amigos_vistos',{ramos:porSigla.size});
    proximoPintarRamos();
    if(document.getElementById('px-horarios'))proximoPintarHorarios();
  }).catch(()=>{if(_proximoAmigos.clave===clave)_proximoAmigos.estado='error';});
}
function proximoAmigosDe(sigla){return _proximoAmigos.porSigla.get(String(sigla||'').toUpperCase())||[];}
function proximoNombresTexto(nombres,max=2){
  if(nombres.length<=max+1)return proximoLista(nombres);
  return `${nombres.slice(0,max).join(', ')} y ${nombres.length-max} más`;
}
function proximoAmigosHTML(sigla){
  const a=proximoAmigosDe(sigla);
  if(!a.length)return '';
  return `<p class="px-req-detalle px-amigos"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/></svg>${esc(proximoNombresTexto(a.map(x=>x.nombre)))} ${a.length>1?'lo tienen':'lo tiene'} en su plan</p>`;
}
function proximoAmigosSeccionTexto(sigla,seccion){
  const a=proximoAmigosDe(sigla).filter(x=>x.secciones.has(Number(seccion))).map(x=>x.nombre);
  return a.length?`${proximoNombresTexto(a)} ${a.length>1?'van':'va'} en esta sección`:'';
}
function proximoVerOpiniones(sigla){
  const r=_proximo.ramos.find(x=>x.sigla===sigla)||_proximoMira.c?.ramos.find(x=>x.sigla===sigla);
  if(!r||typeof abrirResumenRamo!=='function')return;
  if(typeof track==='function')track('opiniones_ramo_abierto',{desde:'armador'});
  abrirResumenRamo({nombre:r.nombre||r.sigla,sigla:r.sigla,origen:{tenant:S.tenant,carrera:S.carrera,ramoKey:r.sigla}},
    {tenant:S.tenant,alVolver:()=>abrirProximoSemestre(true)});
}
// Los ramos en su lista, con las opciones de un mismo lugar juntas.
function proximoListaHTML(fila){return proximoOptimiza()&&!_proximo.guardado?optListaHTML(fila):_proximo.ramos.map(fila).join('');}
function proximoPintarRamos(){
  const lista=document.getElementById('px-ramos');
  if(!lista){if(_proximo.aMano&&_proximo.auto&&document.getElementById('am-ramos')){if(proximoSinOferta()||_manual.bloques.length)armadorManualPintar();else proximoRehacer();}return;}
  const elegidas=_proximo.ramos.map(r=>r.sigla);
  lista.innerHTML=proximoListaHTML(proximoRamoHTML)+proximoCargarPasadosHTML()||(_proximo.paso==='todo'?ARMADOR_SIN_RAMOS:'');
  const cuantos=document.getElementById('px-cuantos');
  if(cuantos)cuantos.innerHTML=proximoOptimiza()?optCuantosHTML()+optOpcionesHTML():'';
  armadorRecordar();
  proximoTraerDatos();
  const sug=document.getElementById('px-sugeridos');
  if(sug){
    armadorMallaHTML(sug,n=>proximoSugeridos(S,elegidas,n),r=>`onclick="proximoAgregar(${pxArgs(String(r.sigla),String(r.nombre))})" data-nombre="${esc(r.nombre)}"`);
  }
  const ver=document.getElementById('px-ver-horarios');
  if(ver){ver.disabled=!_proximo.ramos.length;ver.textContent=proximoSinOferta()?'Ubicar en la grilla':'Ver horarios';}
  const pegar=document.getElementById('px-pegar');
  if(pegar)pegar.innerHTML=_proximoHayOferta.falta?proximoPegarHTML():'';
  proximoVista(_proximo.vista);
}
function proximoTraerDatos(){
  const siglas=_proximo.ramos.map(r=>r.sigla);
  if(proximoOptimiza())optTraerCierre(siglas);
  proximoAmigosCargar();
  proximoPreguntarCompartidas();
  if(typeof asegurarDificultadBreve==='function'&&typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles())
    asegurarDificultadBreve(S.tenant,siglas.map(sigla=>claveCalificarRamo({sigla})),proximoPintarRamos);
  if(!proximoOferta()&&siglas.some(s=>!_proximo.requisitos.has(s))&&_proximo.estadoReq==='listo')proximoActualizarRequisitos();
}
async function proximoActualizarRequisitos(){
  const plan=_proximo;
  if(plan.estadoReq==='cargando')return;
  const siglas=plan.ramos.map(r=>r.sigla);
  plan.estadoReq='cargando';
  proximoPintarRamos();
  const ok=await proximoCargarRequisitos(plan,siglas);
  plan.estadoReq=ok?'listo':'error';
  if(plan===_proximo&&plan.dueno===proximoDueno()&&(plan.paso==='ramos'||plan.paso==='todo'))proximoPintarRamos();
}

// ── Horarios ────────────────────────────────────────────────────────────────
// En la toma de ramos BuscaCursos se vuelve a leer tras cada bloque (cada ~70
// min) y la app queda abierta días: las secciones ya traídas se vuelven a
// pedir si tienen más de 5 minutos. Mientras llegan se sigue mostrando lo que
// había, sin esqueleto (revisión de la toma 2027-1, 21-12).
const PROXIMO_VIGENCIA_MS=5*60e3;
function proximoTieneSecciones(plan,periodo,sigla){return !!plan.secciones.get(periodo+'|'+sigla)?.length;}
function proximoSeccionesFrescas(plan,periodo,sigla,ahora=Date.now()){
  const t=plan.seccionesHora&&plan.seccionesHora.get(periodo+'|'+sigla);
  return proximoTieneSecciones(plan,periodo,sigla)&&Number.isFinite(t)&&ahora-t<PROXIMO_VIGENCIA_MS;
}
async function proximoCargarSecciones(plan,periodo,siglas){
  const oferta=proximoOferta();
  if(!plan.seccionesHora)plan.seccionesHora=new Map();
  if(oferta){
    const datos=await ofertaSeccionesCargar(oferta);
    if(!datos)return false;
    for(const s of siglas){plan.secciones.set(periodo+'|'+s,ofertaSeccionesFilas(datos,oferta,periodo,s));plan.seccionesHora.set(periodo+'|'+s,Date.now());}
    return true;
  }
  const cliente=proximoCliente();
  if(!cliente)return siglas.every(s=>proximoTieneSecciones(plan,periodo,s));
  try{
    const resultados=await Promise.all(siglas.filter(s=>!proximoSeccionesFrescas(plan,periodo,s)).map(async s=>{
      const pedir=()=>proximoConEspera(cliente.rpc('catalogo_uc_secciones_publicas',{p_periodo:periodo,p_sigla:s})).catch(error=>({error}));
      let {data,error}=await pedir();
      // Un corte de un segundo (despertar el computador, cambiar de wifi) no llega a la
      // pantalla: se pide de nuevo una vez antes de decir que no se pudo.
      if(error&&!proximoTieneSecciones(plan,periodo,s)&&navigator.onLine!==false){await new Promise(r=>setTimeout(r,PROXIMO_OTRA_VEZ_MS));({data,error}=await pedir());}
      // Si falla al refrescar, queda lo que ya había (con su hora a la vista).
      if(error)return proximoTieneSecciones(plan,periodo,s);
      const filas=Array.isArray(data)&&data.length?data:await proximoTraerCompartidas(cliente,periodo,s);
      if(!filas)return proximoTieneSecciones(plan,periodo,s);
      plan.secciones.set(periodo+'|'+s,proximoFilasVigentes(plan,periodo,s,filas));
      if(Array.isArray(data)&&data.length&&_proximoHayOferta.periodo===periodo)_proximoHayOferta.falta=false;
      plan.seccionesHora.set(periodo+'|'+s,Date.now());
      return true;
    }));
    return resultados.every(Boolean);
  }catch(e){return false;}
}
const PROXIMO_DIAS_SEMANA=['L','M','W','J','V'];
function proximoVerHorarios(){
  const plan=_proximo;
  if(!plan.ramos.length&&!plan.guardado)return;
  plan.armando=0;
  if(proximoEsAncho()){abrirProximoSemestre(true);return;}
  // Sin oferta no hay horarios que proponer: directo a ubicarlos a mano.
  if(!plan.guardado&&proximoSinOferta()){proximoArmarAMano();return;}
  plan.paso='horarios';
  // Sin cambios desde que se guardó, se vuelve a ese plan y no a la primera opción.
  if(!plan.guardado&&!plan.rearme&&plan.recien?.firma===JSON.stringify(proximoBorrador(plan))&&plan.recien.id===proximoEditado()?.id)plan.guardado=plan.recien.id;
  if(!plan.guardado)plan.opcion=0;
  const periodo=proximoPeriodo();
  plan.estadoHorarios=plan.ramos.length&&plan.ramos.every(r=>proximoTieneSecciones(plan,periodo,r.sigla))?'listo':'cargando';
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Horarios ${esc(periodo)}</div>
    <div class="px-armador">
    <div id="px-ajustes"></div>
    <div id="px-horarios" aria-live="polite"></div>
    </div>
    <div class="modal-btns">
      <button type="button" class="btn-cancel" onclick="abrirProximoSemestre(true)">Atrás</button><span id="px-guardar-pie"></span>
    </div>`;
  if(typeof track==='function')track('proximo_horarios_vistos',{ramos:_proximo.ramos.length});
  const caja=document.getElementById('px-horarios');
  // Es otro paso: parte arriba, no donde iba quien bajó hasta «Ver horarios».
  const hoja=caja?.closest?.('.modal-sheet');if(hoja)hoja.scrollTop=0;
  proximoPintarHorarios();
  proximoCargarSecciones(plan,periodo,plan.ramos.map(r=>r.sigla)).then(ok=>{
    if(plan!==_proximo||plan.dueno!==proximoDueno()||plan.paso!=='horarios'||caja!==document.getElementById('px-horarios'))return;
    plan.estadoHorarios=ok?'listo':'error';
    proximoPintarHorarios();
  });
}
function proximoAlternarDia(d,boton){
  if(_proximo.diasLibres.has(d))_proximo.diasLibres.delete(d);else _proximo.diasLibres.add(d);
  if(boton)boton.setAttribute('aria-pressed',String(_proximo.diasLibres.has(d)));
  _proximo.opcion=0;_proximo.guardado=null;
  proximoTrasAjuste();
}
// Un ajuste se cambia mirando los horarios, eligiendo ramos o armándolo a mano.
function proximoTrasAjuste(){
  if(document.getElementById('px-horarios')){proximoPintarHorarios();return;}
  proximoPintarAjustes();
  if(document.getElementById('am-grilla-zona'))armadorManualPintarGrilla();else armadorRecordar();
}
// El motor que busca el mejor horario y dice por qué (src/optimizador/) va al final
// de render-main.js: en la app todo viaja junto, sin carga diferida como en main.
// Cuando llegan las opiniones se repinta solo si la persona sigue en la primera
// opción: no se le cambia lo que está mirando.
function proximoOptimiza(){return typeof optimizarHorarios==='function';}
function proximoRepintarOptimo(){
  if(!_proximo.opcion&&(_proximo.guardado||_proximo.ramos.length)&&_proximo.estadoHorarios!=='cargando'&&document.getElementById('px-horarios'))proximoPintarHorarios();
}
function proximoEntradaMotor(){
  const periodo=proximoPeriodo();let siglas=_proximo.rearme?.toma||_proximo.ramos.map(r=>r.sigla);
  let filas=siglas.flatMap(s=>_proximo.secciones.get(periodo+'|'+s)||[]);
  const p=_proximo;let conserva=p.rearme?.conserva||{};
  if(proximoOptimiza()){
    siglas=optConSecciones(siglas,filas);
    if(p.areas.length){({siglas,filas}=optSumarAreas(siglas,filas));conserva=optPorArea(conserva);}
  }
  const pasa=f=>!p.llenas.has(Number(f.nrc))&&(!p.campus.size||p.campus.has(f.campus))&&(!p.formato.size||p.formato.has(f.formato));
  const filtradas=filas.filter(pasa);
  const usar=filtradas.filter(f=>!conserva[f.ofgDe||f.sigla]||conserva[f.ofgDe||f.sigla].includes(Number(f.nrc)));
  return {periodo,siglas,filas,filtradas,usar};
}
function proximoResultadoActual(){
  const {periodo,siglas,filas,filtradas,usar}=proximoEntradaMotor(),p=_proximo;
  if(proximoOptimiza())optTraerOpiniones(siglas,proximoRepintarOptimo);
  const resultado=proximoOptimiza()?optimizarParaArmador(usar,siglas):armarHorarios(usar,proximoPrimeros(siglas,usar),{...proximoPreferencias(),maximo:5});
  // Un ramo que el campus o la modalidad dejó sin secciones no es «sin oferta»: es un ajuste que soltar.
  const tiene=new Set(filas.map(f=>String(f.ofgDe||f.sigla||'').toUpperCase()));
  const toda=sigla=>filas.every(f=>String(f.ofgDe||f.sigla||'').toUpperCase()!==sigla||p.llenas.has(Number(f.nrc)));
  resultado.sinOpciones.push(...resultado.sinSecciones.filter(x=>tiene.has(x)).map(sigla=>({sigla,motivo:toda(sigla)?'llena':'filtro'})));
  resultado.sinSecciones=resultado.sinSecciones.filter(x=>!tiene.has(x));
  return {periodo,siglas,filas,resultado,filtradas};
}
// Mientras no llega el motor, con menos ramos que candidatos: los seguros y los
// primeros con secciones.
function proximoPrimeros(siglas,filas,p=_proximo){
  const n=proximoCuantos(p),peso=s=>p.seguros.has(s)?0:filas.some(f=>f.sigla===s)?1:2;
  const van=siglas.slice().sort((a,b)=>peso(a)-peso(b)),uno=proximoUnidades(p).map(u=>van.find(s=>u.includes(s)));
  return n?van.filter(s=>uno.includes(s)).slice(0,n):siglas.filter(s=>uno.includes(s));
}
function proximoPreferencias(p=_proximo){
  return {diasLibres:[...p.diasLibres],moduloDesde:p.desde,moduloHasta:p.hasta,bloqueos:[...p.bloqueos],fijas:p.fijas,...(p.traslado?{traslado:true}:{})};
}
// ── Ajustes del horario ─────────────────────────────────────────────────────
// El tablero para afinar el horario (Lucas 16-12): día libre, jornada,
// hora de llegada y de salida, campus y modalidad. Campus y modalidad salen de
// la oferta cargada y solo aparecen si hay más de uno. Quedan en el equipo
// (armadorRecordar), no en la cuenta.
function proximoHayAjustes(p=_proximo){return !!(p.diasLibres.size||p.desde||p.hasta||p.campus.size||p.formato.size||p.bloqueos.size||p.topes||p.traslado||Object.keys(p.acepta).length||p.prioridad||Object.keys(p.fijas).length);}
// A qué va a ir: `acepta` guarda solo lo que cambió, por ramo o en '*' (todos, también
// los que agregue después). false: va; true: va si no topa; 'no': no va (2-1-2027).
// De partida va a todo, y a las ayudantías si no topan.
function proximoAcepta(sigla,tipo,p=_proximo){return p.acepta[sigla]?.[tipo]??p.acepta['*']?.[tipo]??tipo==='ayu';}
function proximoNoVa(b,p=_proximo){return proximoAcepta(b.sigla,armadorTipoTope(b),p)==='no';}
// Un plan guardado trae marcado en sus bloques a qué no va.
function proximoAceptaDe(g,p={acepta:{}}){
  for(const b of g.bloques||[])if(b.noVoy)p={...p,acepta:proximoAceptaCon(p,b.sigla,armadorTipoTope(b),'no')};
  return p.acepta;
}
function proximoAceptaCon(p,sigla,tipo,si){
  const a=JSON.parse(JSON.stringify(p.acepta));
  // Marcar «Todos» manda sobre lo que tenía cada ramo.
  if(sigla==='*')for(const s of Object.keys(a))delete a[s][tipo];
  if(si!==(sigla==='*'?tipo==='ayu':a['*']?.[tipo]??tipo==='ayu'))(a[sigla]=a[sigla]||{})[tipo]=si;
  else if(a[sigla])delete a[sigla][tipo];
  // Siempre en el mismo orden: el borrador se compara como texto.
  return Object.fromEntries(Object.keys(a).sort().filter(s=>Object.keys(a[s]).length).map(s=>[s,Object.fromEntries(['ayu','lab','cat'].filter(t=>t in a[s]).map(t=>[t,a[s][t]]))]));
}
// Cuántas cosas hay configuradas, para verlo sin abrir la configuración.
function proximoAjustesPuestos(p=_proximo){return [p.diasLibres.size,p.desde,p.hasta,p.campus.size,p.formato.size,p.bloqueos.size,p.topes,p.traslado,Object.keys(p.acepta).length,p.prioridad,Object.keys(p.fijas).length].filter(Boolean).length;}
// Qué muestra la columna izquierda del computador: 'ramos' o 'ajustes'.
function proximoVista(v){
  _proximo.vista=v;
  proximoPintarVista();
  proximoPintarAjustes();
}
function proximoPintarVista(){
  const col=document.querySelector('.px-col-buscar');
  if(!col||typeof col.querySelectorAll!=='function')return;
  const v=_proximo.vista,n=proximoAjustesPuestos();
  col.dataset.vista=v;
  col.querySelectorAll('[data-seg]').forEach(b=>{
    b.setAttribute('aria-pressed',String(b.dataset.seg===v));
    b.onclick=()=>proximoVista(b.dataset.seg);
    if(b.dataset.seg==='ajustes')b.innerHTML=`Configurar${n?` <span class="px-seg-n px-num">${n}<span class="px-oculto"> ${n>1?'activas':'activa'}</span></span>`:''}`;
  });
}
function proximoCambiarAjuste(tipo,valor){
  const p=_proximo,tras=armadorModuloTrasAlmuerzo(),n=Number(valor)||null;
  const volver=tipo==='limpiar'||tipo==='sinbloqueos'?proximoVuelta([...PROXIMO_AJUSTES,'guardado','opcion','rearme']):null;
  const alterna=(set,x)=>{if(set.has(x))set.delete(x);else set.add(x);};
  if(tipo==='dia'){proximoAlternarDia(valor);return;}
  if(tipo==='desde'){p.desde=n;if(n&&p.hasta&&p.hasta<n)p.hasta=null;}
  else if(tipo==='hasta'){p.hasta=n;if(n&&p.desde&&p.desde>n)p.desde=null;}
  else if(tipo==='manana'){p.hasta=p.hasta===tras-1?null:tras-1;if(p.desde>=tras)p.desde=null;}
  else if(tipo==='tarde'){p.desde=p.desde===tras?null:tras;if(p.hasta&&p.hasta<tras)p.hasta=null;}
  else if(tipo==='campus')alterna(p.campus,valor);
  else if(tipo==='formato')alterna(p.formato,valor);
  else if(tipo==='fija'){
    if(p.areas.length&&proximoOptimiza())optAreaFijar(String(valor).split('|')[0]);
    // valor: «SIGLA|» (da igual), «SIGLA|nrc:123» o «SIGLA|profe:Nombre».
    const [sigla,...resto]=String(valor||'').split('|'),v=resto.join('|');
    const fijas={...p.fijas};delete fijas[sigla];
    if(v.startsWith('nrc:'))fijas[sigla]={nrc:Number(v.slice(4))};
    else if(v.startsWith('profe:'))fijas[sigla]={profe:v.slice(6)};
    else if(v.startsWith('evita:'))fijas[sigla]={evita:v.slice(6)};
    p.fijas=fijas;
  }
  else if(tipo==='sinbloqueos')p.bloqueos=new Set();
  else if(tipo==='todocampus')p.campus=new Set();
  else if(tipo==='todoformato')p.formato=new Set();
  else if(tipo==='topes')p.topes=valor?1:0;
  else if(tipo==='traslado')p.traslado=!!valor;
  else if(tipo==='topa'){
    const [s,t,v]=String(valor).split('|');
    p.acepta=proximoAceptaCon(p,s,t,v==='no'?v:v==='topa');
    if(proximoEsManual())_manual.vista=null;
  }
  else if(tipo==='prioridad')p.prioridad=valor||'';
  else if(tipo==='cuantos')p.cuantos=n;
  else if(tipo==='seguro'){
    // El candado de un ramo con opciones es de todas.
    valor=proximoUnidades(p).find(u=>u.includes(valor))?.find(s=>p.seguros.has(s))||valor;
    if(!p.seguros.has(valor)&&p.seguros.size>=proximoCuantos(p)){showToast(`Ya tienes ${p.seguros.size} con candado. Quita uno o sube cuántos vas a tomar.`);return;}
    alterna(p.seguros,valor);
  }
  else if(tipo==='limpiar')Object.assign(p,{diasLibres:new Set(),desde:null,hasta:null,campus:new Set(),formato:new Set(),bloqueos:new Set(),fijas:{},topes:0,traslado:false,acepta:{},prioridad:''});
  p.opcion=0;p.guardado=null;
  const eleccion=tipo==='cuantos'||tipo==='seguro';
  if(tipo==='fija'||tipo==='limpiar'||eleccion)p.rearme=null;
  if(typeof track==='function')track('proximo_ajuste',{tipo});
  if(eleccion)proximoPintarRamos();
  proximoTrasAjuste();
  volver?.(tipo==='limpiar'?'Quitaste los ajustes':'Quitaste las horas bloqueadas');
}
function proximoPintarAjustes(){
  const caja=document.getElementById('px-ajustes');
  if(!caja)return;
  // `manual`: dentro del armador a mano. `columna`: la izquierda del computador,
  // con su título en el control de arriba. `antes`: todavía no hay horarios al lado.
  const p=_proximo,periodo=proximoPeriodo(),manual=!!caja.closest?.('.am-hoja'),columna=!!caja.closest?.('.px-col-buscar');
  const antes=manual||p.paso==='ramos',motor=(!manual||p.auto)&&proximoOptimiza();
  const masPuestos=proximoAjustesPuestos(p)-(p.diasLibres.size?1:0);
  const filas=p.ramos.flatMap(r=>p.secciones.get(periodo+'|'+r.sigla)||[]);
  // Mirando horarios sin secciones, en el teléfono taparían el mensaje.
  if(!columna&&!antes&&!filas.length&&p.estadoHorarios!=='cargando'&&!proximoHayAjustes(p)){caja.innerHTML=caja._html='';return;}
  const distintos=k=>[...new Set(filas.map(f=>f[k]).filter(Boolean))].sort();
  const mods=Object.entries(armadorModulosValidos()).map(([m,h])=>[Number(m),h]).sort((a,b)=>a[0]-b[0]),tras=armadorModuloTrasAlmuerzo();
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  const op=(tipo,valor,texto,activo,aria)=>`<button type="button" class="px-aj-op" data-aj="${tipo}" data-valor="${esc(valor)}" aria-pressed="${!!activo}"${aria?` aria-label="${esc(aria)}"`:''}>${esc(texto)}</button>`;
  const grupo=(titulo,cuerpo,clase='')=>`<div class="px-aj-grupo" role="group" aria-label="${titulo}"><span class="px-label">${titulo}</span><div class="px-aj-ops${clase}">${cuerpo}</div></div>`;
  const elegir=(tipo,titulo,actual,i)=>`<label class="px-aj-hora"><span class="px-label">${titulo}</span><select class="px-aj-sel px-num" data-aj="${tipo}"><option value="">Da igual</option>${mods.map(([m,h])=>`<option value="${m}"${m===actual?' selected':''}>${esc(h[i])}</option>`).join('')}</select></label>`;
  const varios=(tipo,titulo,set)=>{const v=distintos(tipo);return v.length>1?grupo(titulo,v.map(x=>op(tipo,x,x,set.has(x))).join('')):'';};
  const nota=manual?'En la grilla te marcamos las horas que no quieres.'+(motor?' Lo demás queda guardado para cuando salgan las secciones.':'')
    :proximoSinOferta()?`Queda guardado en este equipo. Cuando lleguen las secciones de ${periodo}, tus horarios salen así.`:'Tus horarios van a salir así.';
  proximoPintarVista();
  const html=(columna?`<p class="px-nota">${esc(nota)}</p>`:antes?`<h3 class="px-col-titulo px-aj-titulo">Configura tu horario</h3><p class="px-nota">${esc(nota)}</p>`:'')
    +grupo('Día libre',PROXIMO_DIAS_SEMANA.map(d=>op('dia',d,d==='W'?'Mi':nombreDia[d].slice(0,2),p.diasLibres.has(d),nombreDia[d]+' libre')).join(''),' px-aj-dias')
    // En el teléfono el resto va plegado para que la grilla no quede lejos: al
    // mirar horarios parte cerrado aunque haya ajustes, y dice cuántos son.
    +(columna?'':`<details class="px-aj-mas"${caja.querySelector('details')?.open||(antes&&masPuestos)?' open':''}><summary><span class="px-num">Más ajustes${masPuestos?` · ${masPuestos}`:''}</span></summary>`)
    +(motor?optPrioridadHTML(p,op,grupo):'')
    +(motor||(manual&&proximoOptimiza()&&!proximoSoloManual())?optTopesHTML(manual?{...p,ramos:_manual.ramos.filter(r=>PROXIMO_SIGLA_RE.test(r.sigla))}:p):'')
    // Solo si ya lo tenía puesto o lo aceptó para destrabar un horario.
    +(motor&&p.topes?`<label class="opt-topes"><span>Aceptar un módulo con tope de clases</span><input type="checkbox" role="switch" data-aj="topes"${p.topes?' checked':''}/></label>`:'')
    +(motor&&p.traslado?'<label class="opt-topes"><span>Aceptar clases seguidas en campus distintos</span><input type="checkbox" role="switch" data-aj="traslado" checked/></label>':'')
    +(tras?grupo('Jornada',op('manana','','Mañana',p.hasta===tras-1,'Solo en la mañana')+op('tarde','','Tarde',p.desde===tras,'Solo en la tarde')):'')
    +`<div class="px-aj-horas">${elegir('desde','Llegar desde',p.desde,0)}${elegir('hasta','Irme hasta',p.hasta,1)}</div>`
    +varios('campus','Campus',p.campus)+varios('formato','Modalidad',p.formato)
    +proximoFijarHTML(p,periodo)
    +proximoBloqueosHTML(p)
    +(proximoHayAjustes()?'<button type="button" class="px-enlace px-aj-limpiar" data-aj="limpiar">Quitar ajustes</button>':'')+(columna?'':'</details>');
  if(caja._html===html&&caja.firstChild)return;
  // Al repintar, el foco vuelve al mismo control para no perder el teclado.
  const a=document.activeElement,foco=a&&caja.contains(a)?[a.dataset.aj,a.dataset.valor||'']:null;
  caja.innerHTML=html;caja._html=html;
  if(typeof caja.querySelectorAll!=='function')return;
  caja.querySelectorAll('button[data-aj]').forEach(b=>b.addEventListener('click',()=>proximoCambiarAjuste(b.dataset.aj,b.dataset.valor)));
  caja.querySelectorAll('select[data-aj]').forEach(x=>x.addEventListener('change',()=>proximoCambiarAjuste(x.dataset.aj,x.value)));
  caja.querySelectorAll('input[data-aj]').forEach(x=>x.addEventListener('change',()=>proximoCambiarAjuste(x.dataset.aj,x.checked)));
  proximoBloqueosVivos(caja.querySelector('.px-bq-grilla'));
  if(foco)[...caja.querySelectorAll('[data-aj]')].find(x=>x.dataset.aj===foco[0]&&(x.dataset.valor||'')===foco[1])?.focus();
}
// Fijar profe o sección (Lucas, 2026-12-20): un selector por ramo con los
// profes y las secciones de la oferta cargada. «Da igual» suelta el ramo.
function proximoFijarHTML(p,periodo){
  const filas=r=>p.secciones.get(periodo+'|'+r.sigla)||[];
  const conOferta=p.ramos.filter(r=>filas(r).length>1);
  if(!conOferta.length)return '';
  const profeReal=x=>x&&!/^sin informar$/i.test(x);
  const fila=r=>{
    const f=p.fijas[r.sigla]||null,secs=filas(r).slice().sort((a,b)=>a.seccion-b.seccion);
    const profes=[...new Set(secs.flatMap(s=>(s.profesores||[]).filter(profeReal)))].sort((a,b)=>a.localeCompare(b,'es'));
    const opt=(v,t,sel)=>`<option value="${esc(r.sigla+'|'+v)}"${sel?' selected':''}>${esc(t)}</option>`;
    return `<label class="px-aj-fija"><span class="px-aj-fija-sigla px-num"><span class="px-color ${proximoClaseColor(r.sigla)}" aria-hidden="true"></span>${esc(r.sigla)}</span>
      <select class="px-aj-sel" data-aj="fija" aria-label="Profe o sección de ${esc(r.sigla)}">${opt('','Da igual',!f)}
        ${profes.length>1?`<optgroup label="Profe">${profes.map(x=>opt('profe:'+x,'Con '+x,f&&f.profe===x)).join('')}</optgroup>
        <optgroup label="Evitar">${profes.map(x=>opt('evita:'+x,'Sin '+x,f&&f.evita===x)).join('')}</optgroup>`:''}
        <optgroup label="Sección">${secs.map(s=>opt('nrc:'+s.nrc,`Secc. ${s.seccion}${(s.profesores||[]).filter(profeReal).length?' · '+s.profesores.filter(profeReal)[0]:''}`,f&&f.nrc===Number(s.nrc))).join('')}</optgroup>
      </select></label>`;
  };
  return `<div class="px-aj-grupo" role="group" aria-label="Fijar profe o sección, o evitar un profe"><span class="px-label">Fijar profe o sección, o evitar un profe</span><div class="px-aj-fijas">${conOferta.map(fila).join('')}</div></div>`;
}
// Horas bloqueadas (Lucas, 2026-12-20): se pintan arrastrando el dedo o el
// mouse sobre la grilla; el primer bloque tocado decide si se pinta o se
// borra. Con teclado, Enter o Espacio alterna uno. Las clases fijas no caen
// ahí; una ayudantía sí, con aviso. Vive en memoria, como los demás ajustes.
function proximoBloqueosHTML(p){
  const mods=Object.entries(armadorModulosValidos()).map(([m,h])=>[Number(m),h]).sort((a,b)=>a[0]-b[0]);
  if(!mods.length)return '';
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  const filas=mods.map(([m,h])=>`<tr><th scope="row" class="px-num">${esc(h[0])}</th>${PROXIMO_DIAS_SEMANA.map(d=>{
    const k=d+m,on=p.bloqueos.has(k);
    return `<td><button type="button" class="px-bq" data-bq="${k}" aria-pressed="${on}" aria-label="${esc(nombreDia[d]+' '+h[0]+'–'+h[1])}"></button></td>`;
  }).join('')}</tr>`).join('');
  return `<div class="px-aj-grupo px-aj-bloqueos" role="group" aria-labelledby="px-bq-titulo">
    <span class="px-label" id="px-bq-titulo">Bloquear horas</span>
    <p class="px-nota px-bq-ayuda">Pinta las horas en que no puedes tener clases.${p.bloqueos.size?` <button type="button" class="px-enlace" data-aj="sinbloqueos">Quitar las ${p.bloqueos.size}</button>`:''}</p>
    <table class="px-bq-grilla"><thead><tr><th scope="col"><span class="px-oculto">Hora</span></th>${PROXIMO_DIAS_SEMANA.map(d=>`<th scope="col" abbr="${nombreDia[d]}">${d==='W'?'Mi':nombreDia[d].slice(0,2)}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>
  </div>`;
}
function proximoBloqueosVivos(tabla){
  if(!tabla||typeof tabla.addEventListener!=='function')return;
  let modo=null,cambio=false;
  const poner=b=>{
    if(!b||!b.dataset||!b.dataset.bq)return;
    const on=b.getAttribute('aria-pressed')==='true';
    if(on===modo)return;
    b.setAttribute('aria-pressed',String(modo));
    if(modo)_proximo.bloqueos.add(b.dataset.bq);else _proximo.bloqueos.delete(b.dataset.bq);
    cambio=true;
  };
  const terminar=()=>{
    if(modo===null)return;
    modo=null;
    if(!cambio)return;
    cambio=false;
    _proximo.opcion=0;_proximo.guardado=null;
    if(typeof track==='function')track('proximo_ajuste',{tipo:'bloqueo',horas:_proximo.bloqueos.size});
    proximoTrasAjuste();
  };
  tabla.addEventListener('pointerdown',e=>{
    const b=e.target&&e.target.closest?e.target.closest('.px-bq'):null;
    if(!b)return;
    e.preventDefault();
    modo=b.getAttribute('aria-pressed')!=='true';
    poner(b);
    try{tabla.setPointerCapture(e.pointerId);}catch(x){}
  });
  tabla.addEventListener('pointermove',e=>{
    if(modo===null)return;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    poner(el&&el.closest?el.closest('.px-bq'):null);
  });
  tabla.addEventListener('pointerup',terminar);
  tabla.addEventListener('pointercancel',terminar);
  // Teclado (detail 0): un bloque a la vez. El clic del mouse ya pasó por pointerdown.
  tabla.addEventListener('click',e=>{
    const b=e.target&&e.target.closest?e.target.closest('.px-bq'):null;
    if(!b||e.detail!==0)return;
    modo=b.getAttribute('aria-pressed')!=='true';
    poner(b);terminar();
  });
}
// Un color por ramo, en el orden en que se eligieron, para seguirlo en la
// grilla grande. Tonos fríos, lejos del verde, ámbar y rojo del semáforo,
// que acá significarían otra cosa.
// Cuándo se leyó BuscaCursos por última vez (vista_por_ultima_vez de las
// secciones). En toma de ramos los cupos cambian rápido: que nadie confíe en
// un número viejo sin saberlo.
function proximoCuposFrescura(filas,ahora=Date.now()){
  const t=proximoCuposHora(filas);
  if(!t)return '';
  if(proximoSonCompartidas(filas))return `Secciones que pegaron otros estudiantes, ${proximoCuando(t,ahora)}. Confírmalas en BuscaCursos.`;
  if(proximoSonPegadas(filas))return `Cupos de cuando los pegaste, ${proximoCuando(t,ahora)}.`;
  const min=Math.max(0,Math.floor((ahora-t)/60000));
  if(min<1)return 'Cupos de BuscaCursos actualizados recién.';
  if(min<60)return `Cupos de BuscaCursos actualizados hace ${min} min.`;
  if(min<24*60)return `Cupos de BuscaCursos actualizados hace ${Math.floor(min/60)} h.`;
  return `Cupos de BuscaCursos del ${proximoFechaChile(t)}: pueden haber cambiado.`;
}
function proximoFechaChile(t){return new Intl.DateTimeFormat('es-CL',{timeZone:'America/Santiago',day:'numeric',month:'long'}).format(new Date(t));}
// La hora de la sigla leída hace más tiempo: con varios ramos a la vista manda
// el dato más viejo. 0 si la oferta no trae hora (la de una facultad).
function proximoCuposHora(filas){
  const porSigla=new Map();
  for(const f of filas||[]){
    const t=Date.parse(f&&f.vista_por_ultima_vez);
    if(Number.isFinite(t))porSigla.set(f.sigla,Math.max(t,porSigla.get(f.sigla)||0));
  }
  return porSigla.size?Math.min(...porSigla.values()):0;
}
// ¿Tan vieja que un cupo ya no se puede decir en presente? Un día, porque la
// lectura normal es diaria; tres horas en enero y julio de día, cuando hay toma
// y se lee tras cada bloque (22-12: BuscaCursos bloqueó la lectura dos días).
const PROXIMO_CUPOS_VIEJOS_MS=24*3600e3,PROXIMO_CUPOS_VIEJOS_TOMA_MS=3*3600e3;
function proximoCuposViejos(t,ahora=Date.now()){
  if(!t)return false;
  const edad=ahora-t;
  if(edad>=PROXIMO_CUPOS_VIEJOS_MS)return true;
  if(edad<PROXIMO_CUPOS_VIEJOS_TOMA_MS)return false;
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Santiago',month:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date(ahora)).map(x=>[x.type,Number(x.value)]));
  return [1,7].includes(p.month)&&p.hour>=10&&p.hour<20;
}
// «el 20 de diciembre» o «a las 10:05» si se leyó hoy; '' si los cupos de la
// sigla están al día o no sabemos de cuándo son.
function proximoCuando(t,ahora=Date.now()){
  const dia=proximoFechaChile(t);
  return dia===proximoFechaChile(ahora)?'a las '+new Intl.DateTimeFormat('es-CL',{timeZone:'America/Santiago',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(t)):'el '+dia;
}
function proximoCuposDel(sigla){
  const t=proximoCuposHora(sigla?_proximo.secciones.get(proximoPeriodo()+'|'+sigla):null);
  return proximoCuposViejos(t)?proximoCuando(t):'';
}
// Los cupos de una sección de la oferta traída, con sus reservas (armadorCupos).
function proximoCuposDe(sigla,nrc){
  const f=nrc?(_proximo.secciones.get(proximoPeriodo()+'|'+sigla)||[]).find(x=>Number(x.nrc)===Number(nrc)):null;
  return f?armadorCupos(f):null;
}
// « · 12 cupos», o « · tenía 12 cupos» cuando la lectura es vieja. Con cupos
// reservados por escuela: « · 63 libres · 42 reservados».
function proximoCuposTexto(n,sigla='',nrc=null){
  if(!Number.isInteger(n))return '';
  const antes=!!proximoCuposDel(sigla),c=proximoCuposDe(sigla,nrc),reservados=c&&c.alDia&&c.libres===n?c.reservas.reduce((a,x)=>a+x.disponibles,0):0;
  if(reservados)return ` · ${n?`${antes?'tenía ':''}${n} libre${n===1?'':'s'}`:antes?'estaba sin cupos libres':'sin cupos libres'} · ${reservados} reservado${reservados===1?'':'s'}`;
  if(n===0)return antes?' · estaba sin cupos':' · sin cupos';
  return ` · ${antes?'tenía ':''}${n===1?'1 cupo':n+' cupos'}`;
}
// La página pública de BuscaCursos con las secciones del ramo: la abre la
// persona en su navegador. Solo UC.
function proximoBuscaCursosURL(sigla,periodo=proximoPeriodo()){
  if(!PROXIMO_UNIVERSIDADES.has(S.tenant)||!PROXIMO_SIGLA_RE.test(sigla||'')||!/^\d{4}-[12]$/.test(periodo||''))return '';
  return `https://buscacursos.uc.cl/?cxml_semestre=${periodo}&cxml_sigla=${sigla}`;
}
function proximoBuscaCursosHTML(siglas){
  const enlaces=[...new Set(siglas)].map(s=>[s,proximoBuscaCursosURL(s)]).filter(([,u])=>u);
  return enlaces.length?`<p class="px-bc"><span>Ver en BuscaCursos:</span>${enlaces.map(([s,u])=>`<a class="px-enlace px-num" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Ver ${s} en BuscaCursos">${s}</a>`).join('')}</p>`:'';
}
// Para quién son los reservados. Leídos otro día no se restan: se dice de cuándo son.
function proximoReservasHTML(sigla,nrc){
  const c=proximoCuposDe(sigla,nrc);
  if(!c||!c.reservas.length)return '';
  const orden=c.reservas.slice().sort((a,b)=>b.disponibles-a.disponibles),resto=orden.slice(3).reduce((a,x)=>a+x.disponibles,0);
  const lista=proximoLista([...orden.slice(0,3).map(x=>`${x.disponibles} para ${x.detalle}`),...(resto?[`${resto} para otras escuelas`]:[])]);
  return `<span class="px-sec-texto px-num">${esc(c.alDia?`Reservados: ${lista}`:`El total incluye reservados. ${proximoCuando(c.leidas).replace(/^./,x=>x.toUpperCase())} eran ${lista}`)}</span>`;
}
function proximoCuposHTML(filas){
  const t=proximoCuposHora(filas);
  if(!t)return '';
  if(!proximoCuposViejos(t))return `<p class="px-nota px-cupos-hora">${esc(proximoCuposFrescura(filas))}${proximoSonPegadas(filas)?' <button type="button" class="px-enlace" data-pb="abrir">Actualizar</button>':''}</p>`;
  const cuando=proximoCuando(t);
  return `<div class="px-viejos" role="note"><p class="px-viejos-titulo px-num">Cupos ${esc(cuando.startsWith('el ')?'del '+cuando.slice(3):'de '+cuando.slice(2))}</p>
    <p>No tenemos una lectura más nueva. Úsalos para armar tu horario y confirma los cupos en BuscaCursos antes de inscribir.</p>${proximoBuscaCursosHTML(filas.map(f=>f.sigla))}${proximoPuedePegar()?'<button type="button" class="px-enlace pb-actualizar" data-pb="abrir">Pegar los cupos de ahora</button>':''}</div>`;
}
// Sin secciones del período, ¿es que la UC no las publica o que no hemos podido
// leer? La oferta del semestre anterior dice cuándo leímos por última vez. Se
// pregunta por uno de los ramos elegidos o, si no se dictó, por MAT1610, que
// está todos los semestres. Una vez cada 10 minutos.
let _proximoLectura={hora:0,hasta:0};
function proximoPeriodoAnterior(periodo){
  const m=/^(\d{4})-([12])$/.exec(periodo||'');
  return m?(m[2]==='2'?m[1]+'-1':`${Number(m[1])-1}-2`):null;
}
function proximoTraerLectura(periodo,siglas){
  const cliente=proximoCliente(),anterior=proximoPeriodoAnterior(periodo);
  if(proximoOferta()||!cliente||!anterior||Date.now()<_proximoLectura.hasta)return;
  _proximoLectura.hasta=Date.now()+10*60e3;
  (async()=>{
    for(const sigla of [siglas[0],'MAT1610']){
      const {data,error}=await proximoConEspera(cliente.rpc('catalogo_uc_secciones_publicas',{p_periodo:anterior,p_sigla:sigla}));
      if(error){_proximoLectura.hasta=Date.now()+60e3;return;}
      const t=proximoCuposHora(data);
      if(!t)continue;
      _proximoLectura.hora=t;
      if(document.getElementById('px-horarios'))proximoPintarHorarios();
      return;
    }
  })().catch(()=>{_proximoLectura.hasta=Date.now()+60e3;});
}
// ¿Ya nos llegó alguna sección del período? Se pregunta por MAT1610 al abrir el
// armador UC, para ofrecer de entrada armarlo a mano. Si la consulta falla no
// sabemos, y todo sigue como si hubiera oferta. Una vez cada 10 minutos.
let _proximoHayOferta={periodo:'',falta:false,hasta:0};
function proximoSinOferta(periodo=proximoPeriodo()){
  return PROXIMO_UNIVERSIDADES.has(S.tenant)&&!proximoOferta()&&_proximoHayOferta.falta&&_proximoHayOferta.periodo===periodo&&!proximoTienePegadas(_proximo,periodo);
}
async function proximoRevisarOferta(){
  const cliente=proximoCliente(),periodo=proximoPeriodo(),h=_proximoHayOferta;
  if(!PROXIMO_UNIVERSIDADES.has(S.tenant)||proximoOferta()||!cliente||!periodo||(h.periodo===periodo&&Date.now()<h.hasta))return;
  const nuevo=_proximoHayOferta={periodo,falta:h.periodo===periodo&&h.falta,hasta:Date.now()+10*60e3};
  try{
    const {data,error}=await proximoConEspera(cliente.rpc('catalogo_uc_secciones_publicas',{p_periodo:periodo,p_sigla:'MAT1610'}));
    if(error||!Array.isArray(data)){nuevo.hasta=Date.now()+60e3;return;}
    const antes=nuevo.falta;
    nuevo.falta=!data.length;
    if(nuevo!==_proximoHayOferta||antes===nuevo.falta||proximoPeriodo()!==periodo)return;
    const intro=document.getElementById('px-intro');
    if(intro&&PROXIMO_UNIVERSIDADES.has(S.tenant))intro.textContent=proximoIntroUC(periodo);
    // Sin oferta, la ventana del computador también parte con la grilla.
    if(nuevo.falta&&_proximo.paso==='todo'&&!_proximo.aMano&&!_proximo.guardado&&document.querySelector('#modal.open .px-pantalla')){proximoRehacer();return;}
    // Volvió a su grilla a mano antes de saber que no hay oferta.
    if(_proximo.aMano&&!_proximo.auto){if(nuevo.falta&&proximoEsAncho())_proximo.auto=true;if(document.getElementById('am-ramos'))armadorManualPintar();return;}
    proximoPintarRamos();
    if(_proximo.paso==='todo'&&_proximo.estadoHorarios!=='cargando')proximoPintarHorarios();
  }catch(e){nuevo.hasta=Date.now()+60e3;}
}
function proximoSinOfertaHTML(periodo,siglas){
  const oferta=proximoOferta(),t=oferta?0:_proximoLectura.hora;
  if(!oferta)proximoTraerLectura(periodo,siglas);
  const texto=oferta?`${proximoFuente().replace(/^./,c=>c.toUpperCase())} todavía no publica la oferta de ${periodo}. Cuando esté, aquí verás tus horarios sin topes.`
    :!t?`Todavía no tenemos la oferta de ${periodo} de BuscaCursos. Cuando llegue, aquí verás tus horarios sin topes.`
    :proximoCuposViejos(t)?`Todavía no tenemos la oferta de ${periodo}. La última vez que pudimos leer BuscaCursos fue ${proximoCuando(t)} y no estaba publicada; puede que ya lo esté.`
    :`BuscaCursos todavía no publicaba la oferta de ${periodo} cuando lo revisamos, ${proximoCuando(t)}. Cuando esté, aquí verás tus horarios sin topes.`;
  return `${proximoAManoHTML(true)}${proximoPegarHTML()}<p class="px-vacio">${esc(texto)}</p>${oferta?'':proximoBuscaCursosHTML(siglas)}`;
}
// `principal`: sin oferta, armarlo a mano es lo primero que se ofrece. Con la
// oferta a medias o sin conexión es la salida, no el camino.
function proximoAManoHTML(principal=false){
  return principal
    ?`<div class="px-a-mano px-a-mano-principal"><p class="px-vacio-titulo">Arma tu horario a mano</p><p>Pon tus ramos en la grilla con el horario de cada sección. Te avisamos si topan y puedes guardar hasta ${PROXIMO_MAX_GUARDADOS} planes.</p><button type="button" class="ah-principal" onclick="proximoArmarAMano()">Ubicar en la grilla</button></div>`
    :`<div class="px-a-mano"><p>Si ya sabes los horarios, ubícalos tú en la grilla y guarda tu plan.</p><button type="button" class="btn-cancel" onclick="proximoArmarAMano()">Armarlo a mano</button></div>`;
}
// Del armador con oferta al de a mano, con los mismos ramos ya elegidos.
function proximoArmarAMano(){
  armadorManualTraer(_proximo.ramos,_proximo.deVuelta);
  const g=armadorManualGuardadoVisto();if(g)_proximo.acepta=proximoAceptaDe(g,_proximo);
  Object.assign(_proximo,{aMano:true,deVuelta:false,guardado:null,paso:'ramos'});
  if(typeof track==='function')track('proximo_a_mano',{ramos:_proximo.ramos.length});
  abrirProximoSemestre(true);
}
// Y de vuelta: los que se agregaron a mano y tienen sigla también pasan.
function proximoVolverAOferta(){
  Object.assign(_proximo,{aMano:false,auto:false,deVuelta:true});
  for(const r of _manual.ramos)if(PROXIMO_SIGLA_RE.test(r.sigla)&&_proximo.ramos.length<PROXIMO_MAX_RAMOS&&!_proximo.ramos.some(x=>x.sigla===r.sigla))_proximo.ramos.push({sigla:r.sigla,nombre:r.nombre===r.sigla?'':r.nombre});
  abrirProximoSemestre(true);
}
const PROXIMO_COLORES=8;
// Las opciones de un mismo lugar comparten color: solo una va al horario.
function proximoClaseColor(sigla,orden){
  const i=(orden||proximoUnidades()).findIndex(x=>x===sigla||Array.isArray(x)&&x.includes(sigla));
  return 'px-c'+((i<0?0:i)%PROXIMO_COLORES);
}
const PROXIMO_TIPOS={CLAS:'Cátedra',AYU:'Ayudantía',AYUD:'Ayudantía',LAB:'Laboratorio',TAL:'Taller',PRA:'Práctica',TER:'Terreno',TES:'Tesis',SUP:'Supervisión'};
// Grilla semanal de una combinación: días con columna, módulos con fila.
// Muestra L a V siempre y sábado solo si hay clases ese día. `grande` es la
// de computador: hora de inicio y término, el tipo de clase, un color por
// ramo y la pausa de almuerzo donde la U la tiene (en la UC, entre el 4 y el 5).
// `etiqueta`: qué escribir en cada bloque (un plan a mano usa el nombre corto).
function proximoGrillaHTML(combinacion,{grande=false,orden=null,etiqueta=null,bloqueos=null}={}){
  const bloq=bloqueos&&bloqueos.size?bloqueos:null;
  // En una columna angosta la sigla se parte entre letras y números, nunca se corta.
  const rotulo=b=>esc(etiqueta?etiqueta(b):b.sigla).replace(/^([A-Z]{3})(?=\d)/,'$1<wbr>');
  // Con dos ramos en el bloque el nombre entero no cabe: «Cát.», «Ayu.», «Lab.».
  const tipo=(b,corto)=>{const t=PROXIMO_TIPOS[String(b.tipo||'').toUpperCase()]||(b.fijo?'Clase':'Ayudantía');return corto?`<span aria-hidden="true">${t.slice(0,3)}.</span><span class="px-oculto">${t}</span>`:esc(t);};
  const modulos=armadorModulosValidos(),trasAlmuerzo=armadorModuloTrasAlmuerzo();
  const bloques=combinacion.bloques||[];
  if(!bloques.length)return '';
  const dias=PROXIMO_DIAS_SEMANA.concat(bloques.some(b=>b.dia==='S')?['S']:[]);
  const mods=bloques.map(b=>b.modulo);
  const desde=grande?Math.min(1,...mods):Math.min(...mods),hasta=grande?Math.max(5,...mods):Math.max(...mods);
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  let filas='';
  for(let m=desde;m<=hasta;m++){
    if(grande&&m===trasAlmuerzo&&desde<m)filas+=`<tr class="px-almuerzo"><th scope="row"><span class="px-oculto">Almuerzo</span></th><td colspan="${dias.length}"><span>Almuerzo</span></td></tr>`;
    const hora=modulos[m]?(grande?`<span class="px-num px-h-ini">${modulos[m][0]}</span><span class="px-num px-h-fin">${modulos[m][1]}</span>`:`<span class="px-num">${modulos[m][0]}</span>`):`<span class="px-num">${m}</span>`;
    filas+=`<tr><th scope="row">${hora}</th>`;
    for(const d of dias){
      const aca=bloques.filter(b=>b.dia===d&&b.modulo===m);
      if(!aca.length){filas+=bloq&&bloq.has(d+m)?'<td class="px-bloqueada"><span class="px-oculto">Hora bloqueada</span></td>':'<td></td>';continue;}
      const clase=`${aca.some(b=>b.fijo&&!b.noVoy)?'px-fija':'px-ayu'}${aca.length>1?' px-tope':''}`;
      if(!grande&&orden){filas+=`<td class="${clase} px-con-color">${aca.map(b=>`<span class="px-m ${proximoClaseColor(b.sigla,orden)}${b.fijo?'':' px-m-ayu'}${b.noVoy?' px-no-voy':''}">${rotulo(b)}${b.noVoy?'<span class="px-oculto">, no vas</span>':''}</span>`).join('')}</td>`;continue;}
      if(!grande){filas+=`<td class="${clase}">${aca.map(b=>b.noVoy?`<span class="px-m px-no-voy">${rotulo(b)}<span class="px-oculto">, no vas</span></span>`:rotulo(b)).join('<br>')}</td>`;continue;}
      filas+=`<td class="${clase}">${aca.map(b=>`<span class="px-bloque ${proximoClaseColor(b.sigla,orden)}${b.noVoy?' px-no-voy':''}"><span class="px-b-sigla">${rotulo(b)}</span><span class="px-b-tipo">${tipo(b,aca.length>1||b.noVoy)}${b.noVoy?' · No vas':''}</span></span>`).join('')}${aca.length>1?'<span class="px-oculto">Tope</span>':''}</td>`;
    }
    filas+='</tr>';
  }
  return `<table class="px-grilla${grande?' px-grilla-grande':''}"><thead><tr><th scope="col"><span class="px-oculto">Hora</span></th>${dias.map(d=>`<th scope="col" abbr="${nombreDia[d]}">${grande?nombreDia[d]:(d==='W'?'Mi':nombreDia[d].slice(0,2))}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>
    <p class="px-leyenda"><span><i class="px-fija" aria-hidden="true"></i>Cátedra, laboratorio o taller</span>${bloques.some(b=>!b.fijo)?'<span><i class="px-ayu" aria-hidden="true"></i>Ayudantía</span>':''}${filas.includes(' px-no-voy')?'<span><i class="px-no-voy" aria-hidden="true"></i>No vas</span>':''}${filas.includes(' px-tope')?'<span><i class="px-tope" aria-hidden="true"></i>Tope</span>':''}</p>`;
}
function proximoAvisoHorario(a){
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  const cuando=a.dia?` el ${(nombreDia[a.dia]||a.dia).toLowerCase()} a las ${(armadorModulosValidos()[a.modulo]||[])[0]||''}`:'';
  if(a.tipo==='tope_clase')return `Topan las clases de ${proximoLista(a.siglas)}${cuando}. Confirma antes que te dejen inscribirlos así`;
  if(a.tipo==='traslado')return `No hay tiempo para llegar de ${a.campus[0]} (${a.siglas[0]}) a ${a.campus[1]} (${a.siglas[1]})${cuando}`;
  if(a.tipo==='tope')return `Topa la ayudantía de ${proximoLista(a.siglas)}${cuando}`;
  if(a.tipo==='dia_libre')return `La ayudantía de ${a.siglas[0]} cae en tu día libre,${cuando}`;
  if(a.tipo==='hora')return `La ayudantía de ${a.siglas[0]} cae fuera del horario que pediste,${cuando}`;
  if(a.tipo==='bloqueo')return `La ayudantía de ${a.siglas[0]} cae en una hora que bloqueaste,${cuando}`;
  if(a.tipo==='horario_incompleto'&&a.falta)return `Falta el horario de ${a.siglas[0]} en ${proximoFuente()}: los días y las ventanas no lo cuentan`;
  if(a.tipo==='horario_incompleto')return `${proximoFuente().replace(/^./,c=>c.toUpperCase())} no tiene el horario completo de ${a.siglas[0]}`;
  if(a.llena)return `Marcaste llena la sección de ${a.siglas[0]}${a.planB?': prueba con su plan B':''}`;
  const antes=a.tipo==='sin_cupos'?proximoCuposDel(a.siglas[0]):'';
  if(antes)return `${a.siglas[0]} no tenía cupos libres en este horario ${antes}, según ${proximoFuente()}${a.planB?': ten a mano su plan B':''}`;
  if(a.tipo==='sin_cupos')return `${a.siglas[0]} no tiene cupos libres en este horario según ${proximoFuente()}${a.planB?': prueba con su plan B':''}`;
  if(a.tipo==='no_esta')return `La sección ${a.seccion} de ${a.siglas[0]} ya no está en ${proximoFuente()}${a.otra?': usa otra de las de abajo':': arma de nuevo este ramo'}`;
  return '';
}
function proximoSeccionTexto(s,sigla=''){
  if(proximoEstaLlena(s.nrc))return `Secc. ${s.seccion} · la marcaste llena`;
  if(s.noEsta)return `Secc. ${s.seccion} · ya no está en ${proximoFuente()}`;
  const profes=(s.profesores||[]).filter(p=>p&&!/^sin informar$/i.test(p));
  const cupos=proximoCuposTexto(s.cupos,sigla,s.nrc);
  return `Secc. ${s.seccion}${profes.length?' · '+profes.join(', '):''}${cupos}`;
}
const proximoResumen=x=>`${x.diasFijos} día${x.diasFijos!==1?'s':''} · ${x.ventanas} ventana${x.ventanas!==1?'s':''}`;
// Lo que se dice en vez de horarios: error, oferta sin publicar, ramos sin
// secciones o sin forma de juntarlos. '' si hay combinaciones.
function proximoMensajeHorarios(datos,estadoRed){
  // Con parte de la oferta igual hay horarios: lo que falta se dice arriba (optFaltaHTML).
  const falta=datos.filas.length&&!_proximo.rearme&&proximoOptimiza()?optFaltaHTML():null;
  if(falta!==null)estadoRed='listo';
  const msg=proximoMensajeSin(datos,estadoRed);
  return msg&&(falta||'')+msg;
}
function proximoMensajeSin(datos,estadoRed){
  const html=proximoMensajeSinHTML(datos,estadoRed);
  return _proximo.areas.length&&proximoOptimiza()?optAreaTexto(html):html;
}
function proximoMensajeSinHTML({periodo,siglas,filas,resultado},estadoRed){
  if(estadoRed==='error')return `<div class="fallo-carga" role="alert"><p><b>No pudimos traer la oferta.</b> Tus ramos siguen acá. Revisa tu conexión o intenta en un rato.</p><button type="button" class="clase-accion" onclick="${_proximo.paso==='todo'?'proximoReintentarHorarios':'proximoVerHorarios'}()">Reintentar</button></div>${proximoAManoHTML()}`;
  if(!filas.length)return proximoSinOfertaHTML(periodo,siglas);
  const partes=[];
  // Con lo que va pegando la persona, al ramo que falta no le falta oferta: falta pegarlo.
  if(resultado.sinSecciones.length&&proximoTienePegadas(_proximo,periodo))partes.push(`<p class="px-vacio">Falta pegar las secciones de ${esc(proximoLista(resultado.sinSecciones))} para ver horarios con todos tus ramos.</p>${proximoPegarHTML('')}${proximoAManoHTML()}`);
  // En la UC la lectura puede venir incompleta: que falte acá no prueba que no se dicte.
  else if(resultado.sinSecciones.length)partes.push(`<p class="px-vacio">${proximoOferta()?`${esc(proximoLista(resultado.sinSecciones))} no ${resultado.sinSecciones.length>1?'tienen':'tiene'} secciones`:`No tenemos secciones de ${esc(proximoLista(resultado.sinSecciones))}`} en ${esc(periodo)}${proximoCuposViejos(proximoCuposHora(filas))?` en nuestra última lectura de BuscaCursos, ${esc(proximoCuando(proximoCuposHora(filas)))}`:''}. ${resultado.sinSecciones.length>1?'Quítalos':'Quítalo'} para ver horarios.</p>${proximoBuscaCursosHTML(resultado.sinSecciones)}${proximoPegarHTML()}${proximoAManoHTML()}`);
  const soloDia=!(_proximo.desde||_proximo.hasta||_proximo.campus.size||_proximo.formato.size||_proximo.bloqueos.size||_proximo.topes||_proximo.traslado||Object.keys(_proximo.fijas).length);
  const evitados=resultado.sinOpciones.filter(x=>x.motivo==='evita').map(x=>x.sigla);
  if(evitados.length){
    partes.push(`<p class="px-vacio">Sin el profe que evitas, ${esc(proximoLista(evitados))} ${evitados.length>1?'se quedan':'se queda'} sin secciones.</p>`);
    resultado={...resultado,sinOpciones:resultado.sinOpciones.filter(x=>x.motivo!=='evita')};
  }
  const fijadas=resultado.sinOpciones.filter(x=>x.motivo==='fija');
  if(fijadas.length){
    partes.push(`<p class="px-vacio">Lo que fijaste en ${esc(proximoLista(fijadas.map(x=>x.sigla)))} ya no está en la oferta. Elige «Da igual» o fija otra sección.</p>`);
    resultado={...resultado,sinOpciones:resultado.sinOpciones.filter(x=>x.motivo!=='fija')};
  }
  const llenas=resultado.sinOpciones.filter(x=>x.motivo==='llena').map(x=>x.sigla);
  if(llenas.length){
    partes.push(`<p class="px-vacio">Marcaste llenas todas las secciones de ${esc(proximoLista(llenas))}. Quita ${llenas.length>1?'esos ramos':'ese ramo'} o deshaz una marca.</p>`);
    resultado={...resultado,sinOpciones:resultado.sinOpciones.filter(x=>x.motivo!=='llena')};
  }
  if(resultado.sinOpciones.length)partes.push(`<p class="px-vacio">${!soloDia?'Con esos ajustes':_proximo.diasLibres.size>1?'Con esos días libres':'Con ese día libre'}, ${esc(proximoLista(resultado.sinOpciones.map(x=>x.sigla)))} ${resultado.sinOpciones.length>1?'se quedan':'se queda'} sin secciones. ${soloDia?'Prueba con otro día.':'Prueba soltando alguno.'}</p>`);
  const marcas=resultado.combinaciones.length?'':proximoLlenasHTML(false);
  // Qué soltar para que calce, si no es que falte oferta.
  const salidas=!resultado.combinaciones.length&&!resultado.sinSecciones.length&&proximoOptimiza()?optDestrabarHTML(filas,siglas):'';
  if(partes.length)return marcas+partes.join('')+salidas;
  if(!resultado.combinaciones.length)return `${marcas}<p class="px-vacio">No hay forma de tomar ${proximoCuantos()?`${proximoCuantos()} de estos ramos`:proximoGrupos().length?'estos ramos, con ninguna de tus opciones,':siglas.length>2?'todos estos ramos':'estos ramos'} ${proximoHayAjustes()?'con esos ajustes':'sin topes de cátedra o laboratorio'}.${salidas?'':' Prueba quitando uno.'}</p>${salidas}`;
  return '';
}
function proximoTituloOpcion(c,i){return proximoOptimiza()?optTitulo(c,i):`Opción ${i+1}`;}
function proximoPorQueHTML(c,i,resultado){return proximoOptimiza()&&c&&c.rol?optPorQueHTML(c,i,resultado):'';}
// Lo que se consulta sobre el horario que se mira: sus pruebas y, si todavía no
// es un plan guardado, los OFG que caben en él.
function proximoConsultasHTML(c,g=null){return proximoOptimiza()&&c&&!g?.manual?optPruebasHTML(c,g?g.periodo:proximoPeriodo())+(g?'':optOfgHTML(c)):'';}
function proximoSelectorHTML(combinaciones,i){
  return `<div class="px-selector" role="group" aria-label="Opciones de horario">${combinaciones.map((x,j)=>
    `<button type="button" class="px-sel" aria-pressed="${j===i}" aria-controls="px-op-activa" onclick="proximoElegirOpcion(${pxArgs(j)})"><span class="px-sel-titulo">${esc(proximoTituloOpcion(x,j))}</span><span class="px-resumen px-num">${proximoResumen(x)}</span>${proximoOptimiza()?optSinHTML(x):''}${x.avisos.length?`<span class="px-sel-aviso">${x.avisos.length} aviso${x.avisos.length!==1?'s':''}</span>`:''}${proximoGuardadoDe(x,proximoPeriodo())?'<span class="px-sel-guardado">Guardado</span>':''}</button>`).join('')}</div>`;
}
// Secciones con NRC, avisos y acciones de lo que se está mirando: una opción
// (i es su número) o un horario guardado (i = 'guardado').
// Lo que se usa el día de la toma de ramos: por ramo, su NRC listo para
// copiar de a uno (el portal pide uno por casilla), los NRC de las otras
// secciones con el mismo horario por si esa se llena, y, en un horario
// guardado, una casilla para ir marcando lo ya inscrito.
function proximoNrcBoton(nrc,sigla,seccion){
  if(ofertaSinNrc())return '';
  return `<button type="button" class="px-nrc-btn px-num" onclick="proximoCopiarUno(${pxArgs(String(nrc),String(sigla),'$this')})" aria-label="Copiar NRC ${esc(nrc)} de ${esc(sigla)}, sección ${esc(seccion)}"><span class="px-nrc-texto">NRC ${esc(nrc)}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button>`;
}
// «Mi y J 10:00 · V 14:00»: cuándo son las clases fijas de una sección.
function proximoCuandoTexto(bloques){
  const modulos=armadorModulosValidos(),nombreDia=Object.fromEntries(DIAS_HORARIO),porHora=new Map();
  for(const b of (bloques||[]).filter(x=>x.fijo)){
    const h=(modulos[b.modulo]||[])[0]||String(b.modulo);
    if(!porHora.has(h))porHora.set(h,[]);
    if(!porHora.get(h).includes(b.dia))porHora.get(h).push(b.dia);
  }
  const corto=d=>d==='W'?'Mi':(nombreDia[d]||d).slice(0,2),porDias=new Map();
  // Dos bloques seguidos el mismo día: «Mi 11:00 y 12:20», sin repetir el día.
  for(const [h,ds] of porHora){const k=ds.map(corto).join(ds.length===2?' y ':', ');porDias.set(k,[...(porDias.get(k)||[]),h]);}
  return [...porDias].map(([k,hs])=>k+' '+proximoLista(hs)).join(' · ');
}
// Plan B de cada ramo para lo que se está mirando: en una opción se calcula
// con la oferta; en un horario guardado viene guardado (r.planB).
// Un respaldo sirve si no topa con nada más del horario, tampoco con una ayudantía
// (Lucas, 2027-01-02). Los bloques que la sección elegida ya ocupa no cuentan.
function proximoCalza(c,sigla,nrc,periodo=proximoPeriodo()){
  const f=(_proximo.secciones.get(periodo+'|'+sigla)||[]).find(x=>Number(x.nrc)===Number(nrc)),en=(b,suyo)=>c.bloques.some(x=>(x.sigla===sigla)===suyo&&!x.noVoy&&x.dia===b.dia&&x.modulo===b.modulo);
  // A lo que marcó que no va, tampoco iría en la otra sección.
  const no=new Set(c.bloques.filter(b=>b.noVoy&&b.sigla===sigla).map(armadorTipoTope));
  return !f||armadorBloquesSeccion(f,armadorPreferencias({})).bloques.every(b=>no.has(armadorTipoTope(b))||en(b,true)||!en(b,false));
}
function proximoPlanBDe(c,datos){
  if(!datos||typeof armadorAlternativas!=='function')return {};
  const alts=armadorAlternativas(datos.filtradas||datos.filas||[],c,proximoPreferencias(),9);
  const out={};
  for(const [sigla,lista] of Object.entries(alts))out[sigla]=lista.map(a=>({seccion:a.secciones[0].seccion,nrc:a.secciones[0].nrc,cuando:proximoCuandoTexto(a.bloques),cupos:a.secciones[0].cupos}));
  if(proximoOptimiza())for(const r of c.ramos)if(out[r.sigla])out[r.sigla]=optOrdenarPlanB(c,r.sigla,out[r.sigla]);
  for(const s in out){out[s]=out[s].filter(o=>proximoCalza(c,s,o.nrc)).slice(0,2);if(!out[s].length)delete out[s];}
  return out;
}
// « · sin cupos» o « · ya no está» al lado de una sección alternativa.
function proximoEstadoCorto(o,sigla=''){return o&&proximoEstaLlena(o.nrc)?' · llena':o&&o.noEsta?' · ya no está':o&&o.cupos===0?proximoCuposTexto(0,sigla,o.nrc):'';}
// Qué inscribir si la sección elegida se llena. `boton`: cómo se copia cada NRC
// (la pestaña del teléfono conecta los suyos).
function proximoRespaldoHTML(sigla,otras,planB,boton=proximoNrcBoton){
  // Las que marcó llenas no respaldan nada: van abajo, con su «Deshacer».
  [otras,planB]=[otras,planB].map(l=>l.filter(o=>!proximoEstaLlena(o.nrc)));
  // Sin horario publicado no se sabe si es el mismo.
  const f=otras.length&&(_proximo.secciones.get(proximoPeriodo()+'|'+sigla)||[]).find(x=>Number(x.nrc)===Number(otras[0].nrc));
  return (otras.length?`<div class="px-otras"><span>${f&&!f.horario?.length?'Otras secciones, también sin horario publicado:':'Si se llena, mismo horario:'}</span>${otras.map(o=>`<span class="px-otra">Secc. ${esc(o.seccion)}${proximoEstadoCorto(o,sigla)} ${boton(o.nrc,sigla,o.seccion)}</span>`).join('')}</div>`:'')
    +(planB.length?`<div class="px-otras px-planb"><span>Plan B, otro horario que no topa:</span>${planB.map(o=>`<span class="px-otra"><span>Secc. ${esc(o.seccion)}${o.cuando?` · <span class="px-num">${esc(o.cuando)}</span>`:''}${proximoEstadoCorto(o,sigla)}</span> ${boton(o.nrc,sigla,o.seccion)}</span>`).join('')}</div>`:'');
}
function proximoNombreRamoHTML(r){
  const n=r.nombre||_proximo.ramos.find(x=>x.sigla===r.sigla)?.nombre;
  return n?`<span class="px-sec-nombre">${esc(n)}</span>`:'';
}
function proximoSeccionesHTML(c,orden,g=null,planB=null){
  const inscritos=new Set(g&&Array.isArray(g.inscritos)?g.inscritos:[]);
  const filas=c.ramos.map(r=>{
    const s=r.secciones[0],hecho=inscritos.has(r.sigla);
    const b=g?(r.planB||[]):((planB&&planB[r.sigla])||[]);
    const fija=!g&&_proximo.fijas[r.sigla];
    const fijada=!!(fija&&(fija.nrc?Number(fija.nrc)===Number(s.nrc):true));
    const textoFija=fija&&fija.profe?`Fijado con ${fija.profe} · soltar`:fijada?'Sección fijada · soltar':'Fijar esta sección';
    const casilla=g?`<input type="checkbox" class="px-inscrito" id="px-ins-${esc(r.sigla)}" ${hecho?'checked':''} onchange="proximoMarcarInscrito(${pxArgs(g.id,String(r.sigla),'$marcado')})"/>`:'';
    const titulo=g?`<label class="px-sec-titulo" for="px-ins-${esc(r.sigla)}">`:'<span class="px-sec-titulo">';
    const otras=r.secciones.slice(1);
    return `<li class="px-sec${hecho?' px-sec-hecho':''}">
      ${casilla}
      <div class="px-sec-cuerpo">
        ${titulo}${orden?`<span class="px-color ${proximoClaseColor(r.sigla,orden)}" aria-hidden="true"></span>`:''}<span class="px-sigla">${esc(r.sigla)}</span>${proximoNombreRamoHTML(r)}${hecho?'<span class="px-sec-estado">Inscrito</span>':''}${g?'</label>':'</span>'}
        <span class="px-sec-texto">${esc(proximoSeccionTexto(s,r.sigla))}</span>
        ${proximoSeccionEnInglesUC(r.sigla,s.seccion)?'<span class="px-sec-texto">Esta sección se dicta en inglés</span>':''}
        ${proximoReservasHTML(r.sigla,s.nrc)}
        ${proximoAmigosSeccionTexto(r.sigla,s.seccion)?`<span class="px-sec-amigos">${esc(proximoAmigosSeccionTexto(r.sigla,s.seccion))}</span>`:''}
        ${proximoNrcBoton(s.nrc,r.sigla,s.seccion)}
        ${proximoRespaldoHTML(r.sigla,otras,b)}
        ${!g&&!b.length&&proximoOptimiza()&&optRespaldoTexto(c,r.sigla)?`<p class="opt-mueve px-num">${esc(optRespaldoTexto(c,r.sigla))}</p>`:''}
        <div class="px-sec-acciones">${g?'':`<button type="button" class="px-enlace px-fijar" onclick="proximoFijarSeccion(${pxArgs(String(r.sigla),Number(s.nrc))})" aria-pressed="${fijada}">${esc(textoFija)}</button>`}
        ${hecho||(g&&g.manual)?'':proximoLlenaBotonHTML(r.sigla,s)}</div>
      </div></li>`;
  }).join('');
  const nInscritos=c.ramos.filter(r=>inscritos.has(r.sigla)).length;
  const progreso=g?`<p class="px-progreso px-num" id="px-progreso">${nInscritos?(nInscritos===c.ramos.length?'Listo: ':'')+nInscritos+' de '+c.ramos.length+' inscritos':'Marca cada ramo a medida que lo inscribes'}</p>`:'';
  return `${progreso}<ul class="px-secciones">${filas}</ul>`;
}
// Fija (o suelta) la sección que se está mirando: las demás opciones se
// arman alrededor de ella. Lo mismo que elegirla en «Fijar profe o sección».
function proximoFijarSeccion(sigla,nrc){
  const f=_proximo.fijas[sigla];
  // Fijado por profe o en esta misma sección: el botón suelta.
  const ya=!!(f&&(f.profe||(f.nrc&&Number(f.nrc)===Number(nrc))));
  proximoCambiarAjuste('fija',sigla+'|'+(ya?'':'nrc:'+Number(nrc)));
  showToast(ya?`${sigla} ya no está fijado`:`${sigla} fijado en esta sección`);
}
async function proximoCopiarUno(nrc,sigla,boton){
  nrc=String(nrc||'').replace(/\D/g,'');
  if(!nrc)return;
  let ok=true;
  try{await navigator.clipboard.writeText(nrc);}catch(e){ok=false;}
  if(typeof track==='function')track('proximo_nrc_copiado',{uno:true});
  if(!ok){showToast('No se pudo copiar');return;}
  if(typeof vibrar==='function')vibrar('suave');
  showToast(`NRC ${nrc} copiado (${sigla})`);
  const texto=boton&&boton.querySelector?boton.querySelector('.px-nrc-texto'):null;
  if(!texto)return;
  boton.classList.add('px-copiado');texto.textContent='Copiado';
  clearTimeout(boton._pxCopia);
  boton._pxCopia=setTimeout(()=>{boton.classList.remove('px-copiado');texto.textContent='NRC '+nrc;},1600);
}
function proximoMarcarInscrito(id,sigla,marcado){
  const g=proximoGuardados().find(x=>x.id===id);
  if(!g)return;
  const set=new Set(g.inscritos||[]);
  if(marcado)set.add(sigla);else set.delete(sigla);
  const inscritos=g.ramos.map(r=>r.sigla).filter(x=>set.has(x));
  S.horariosGuardados=proximoGuardados().map(x=>x.id===id?{...x,inscritos}:x);
  save();
  // El aviso de la próxima toma nombra lo que falta.
  if(typeof programarAvisosTomas==='function')void programarAvisosTomas();
  if(typeof track==='function')track('proximo_inscrito_marcado',{marcado:!!marcado,listos:inscritos.length,total:g.ramos.length});
  // Solo esta fila y el contador: repintar todo movería el foco del teclado.
  const casilla=document.getElementById('px-ins-'+sigla),fila=casilla&&typeof casilla.closest==='function'?casilla.closest('.px-sec'):null;
  if(fila){
    fila.classList.toggle('px-sec-hecho',!!marcado);
    const titulo=fila.querySelector('.px-sec-titulo');
    const estado=titulo&&titulo.querySelector('.px-sec-estado');
    if(marcado&&titulo&&!estado)titulo.insertAdjacentHTML('beforeend','<span class="px-sec-estado">Inscrito</span>');
    if(!marcado&&estado)estado.remove();
  }
  const prog=document.getElementById('px-progreso');
  if(prog)prog.textContent=inscritos.length?(inscritos.length===g.ramos.length?`Listo: ${inscritos.length} de ${g.ramos.length} inscritos`:`${inscritos.length} de ${g.ramos.length} inscritos`):'Marca cada ramo a medida que lo inscribes';
}
function proximoAccionesHTML(c,i,periodo){
  const ya=i==='guardado'?proximoGuardadoVisto():proximoGuardadoDe(c,periodo);
  const mas=ya&&i!=='guardado'&&_proximo.previo?.id===ya.id?'<button type="button" class="px-enlace" onclick="proximoVolverAlPrevio()">Deshacer cambios</button>':'';
  const guardar=ya
    ?`<p class="px-guardado-ok"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Guardado como «${esc(ya.nombre)}»${mas}</p>`
    :_proximo.paso!=='todo'&&!proximoRearmePlan()?'':(_proximo.paso==='todo'?proximoRearmeGuardarHTML(i):'')+`<button type="button" class="${proximoRearmePlan()?'btn-cancel':'btn-confirm'} px-guardar" onclick="proximoGuardarHorario(${pxArgs(i)})">${proximoRearmePlan()?'Guardar como otro plan':'Guardar horario'}</button>`;
  return `<div class="px-acciones">
        ${guardar}
        <div class="px-acciones-fila">
          ${ofertaSinNrc()?'':`<button type="button" class="btn-cancel px-copiar" onclick="proximoCopiarNRC(${pxArgs(i)})">Copiar NRC</button>`}
          <button type="button" class="${ya?'btn-confirm':'btn-cancel'} px-compartir" onclick="proximoCompartirHorario(${pxArgs(i)})">Compartir</button>
        </div>
      </div>`;
}
// En el teléfono «Guardar horario» quedaba tres pantallas más abajo: va en la fila
// fija del pie, para la opción que se mira. Ya guardada, ahí se termina.
function proximoPintarPie(){
  // En la app el pie pasa a la barra de arriba (armarBarraDeHoja).
  const abajo=document.getElementById('px-guardar-pie'),pie=abajo||document.querySelector('#modal-content>.hoja-barra .hoja-barra-der');
  if(!pie)return;
  const datos=proximoResultadoActual(),combos=datos.resultado?.combinaciones||[],i=Math.min(Math.max(0,Number(_proximo.opcion)||0),combos.length-1),c=combos[i];
  const nada=_proximo.guardado||!c||_proximo.estadoHorarios==='cargando'||proximoMensajeHorarios(datos,_proximo.estadoHorarios);
  const foco=pie.contains?.(document.activeElement);
  pie.innerHTML=nada?'':proximoGuardadoDe(c,datos.periodo)?'<button type="button" class="btn-confirm" onclick="closeModal()">Listo</button>'
    :proximoRearmePlan()?proximoRearmeGuardarHTML(i):`<button type="button" class="btn-confirm" onclick="proximoGuardarHorario(${pxArgs(i)})">Guardar horario</button>`;
  if(!abajo)pie.querySelector('button')?.classList.add('hoja-confirmar');
  if(foco)pie.querySelector('button')?.focus({preventScroll:true});
}
function proximoHorariosHTML(datos,estadoRed,opcion=0){
  const g=proximoGuardadoVisto();
  const msg=g?'':proximoMensajeHorarios(datos,estadoRed);
  if(msg)return msg;
  const {resultado}=datos;
  const llenas=(!g&&proximoOptimiza()?optFaltaHTML():'')+proximoLlenasHTML(true);
  // Una opción a la vez. En el celular se cambia con las flechas o deslizando
  // sobre la opción; en pantalla ancha la lista de opciones queda al lado de
  // la grilla (CSS, .px-resultados-horario).
  const combinaciones=g?[]:resultado.combinaciones;
  const total=combinaciones.length;
  const i=g?-1:Math.min(Math.max(0,Number(opcion)||0),total-1),c=g?proximoComboDeGuardado(g):combinaciones[i];
  // El mismo color por ramo que en computador y en la grilla a mano.
  const orden=g?g.ramos.map(r=>r.sigla):proximoUnidades(),avisos=proximoAvisosHorario(c);
  const nav=total>1?`<div class="px-nav">
      <button type="button" class="px-flecha" onclick="proximoElegirOpcion(${pxArgs(i-1)})" ${i===0?'disabled':''} aria-label="Opción anterior"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
      <span class="px-nav-texto px-num">Opción ${i+1} de ${total}</span>
      <button type="button" class="px-flecha" onclick="proximoElegirOpcion(${pxArgs(i+1)})" ${i===total-1?'disabled':''} aria-label="Opción siguiente"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
    </div>`:'';
  const titulo=g?`${esc(g.nombre)}<span class="px-resumen px-num">${esc(g.periodo)} · ${proximoResumen(c)}</span>`:`${esc(proximoTituloOpcion(c,i))}<span class="px-resumen px-num">${proximoResumen(c)}</span>`;
  const idTitulo=g?'px-op-guardado':`px-op-${i}`;
  const activa=`<section class="px-opcion" id="px-op-activa" aria-labelledby="${idTitulo}" ontouchstart="proximoToqueInicio(event)" ontouchend="proximoToqueFin(event)">
      <h3 id="${idTitulo}" class="px-opcion-titulo">${titulo}</h3>
      ${proximoGrillaHTML(c,{orden,bloqueos:g?null:_proximo.bloqueos})}
      ${g?(proximoOptimiza()?optOrdenGuardadoHTML(g):''):proximoPorQueHTML(c,i,resultado)}
      ${proximoCuposHTML(g?proximoFilasDeGuardado(g):datos.filas)}
      ${proximoSeccionesHTML(c,orden,g,g?null:proximoPlanBDe(c,datos))}
      ${avisos.length?`<ul class="px-avisos">${avisos.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:''}
      ${proximoConsultasHTML(c,g)}
      ${proximoAccionesHTML(c,g?'guardado':i,g?g.periodo:datos.periodo)}
    </section>`;
  const volver=g&&_proximo.ramos.length?`<button type="button" class="px-enlace px-ver-opciones" onclick="proximoVerOpciones()">Ver opciones con estos ramos</button>`:'';
  return `<div class="px-resultados-horario${total>1?' px-varias':''}">${total>1?proximoSelectorHTML(combinaciones,i):''}<div class="px-detalle">${llenas}${nav}${activa}${volver}</div></div>`
    +(!g&&resultado.incompleto?'<p class="px-nota">Hay demasiadas combinaciones: estas son las mejores que encontramos. Elige un día libre para afinar.</p>':'');
}
function proximoElegirOpcion(i){
  const total=proximoResultadoActual().resultado.combinaciones.length;
  if(!total||i<0||i>=total||(i===_proximo.opcion&&!_proximo.guardado))return;
  _proximo.opcion=i;_proximo.guardado=null;
  proximoPintarHorarios();
}
// Mirar las opciones no cambia el plan: recién al elegir una.
function proximoVerOpciones(){Object.assign(_proximo,{guardado:null,rearme:null,opcion:0});_proximo.base=proximoFirmaArmado();proximoPintarHorarios();}
function proximoReintentarHorarios(){_proximo.secciones.forEach((v,k)=>{if(!v.length)_proximo.secciones.delete(k);});proximoRecargarHorarios();}
// Volvió internet con el aviso a la vista: se pide solo, sin tocar «Reintentar».
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('online',()=>{
  if(_proximo.estadoHorarios!=='error'||!document.getElementById('px-horarios'))return;
  if(_proximo.paso==='todo')proximoReintentarHorarios();else if(_proximo.paso==='horarios')proximoVerHorarios();
});
// Deslizar sobre la opción cambia a la siguiente o la anterior. Solo un gesto
// claramente horizontal, para no robarle el scroll vertical a la hoja.
let _proximoToque=null;
function proximoToqueInicio(e){
  const t=e&&e.changedTouches&&e.changedTouches[0];
  _proximoToque=t?{x:t.clientX,y:t.clientY}:null;
}
function proximoToqueFin(e){
  const t=e&&e.changedTouches&&e.changedTouches[0],ini=_proximoToque;
  _proximoToque=null;
  if(!t||!ini||_proximo.guardado)return;
  const dx=t.clientX-ini.x,dy=t.clientY-ini.y;
  if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;
  proximoElegirOpcion(_proximo.opcion+(dx<0?1:-1));
}
// Mientras se buscan las secciones, la forma de lo que viene, en la web y en la
// app por igual: una barra donde va el título de la opción (en computador, la fila de opciones)
// y un bloque del alto de la grilla semanal, para que nada salte al llegar.
// Las medidas están en styles.css (.px-esqueleto). El párrafo de texto queda solo
// de respaldo si esqueletoHTML no está cargada.
function proximoEsqueletoHorarios(grande=false){
  return esqueletoHTML('Buscando secciones en '+proximoFuente(),'<span class="esq esq-barra"></span><span class="esq esq-bloque"></span>','px-esqueleto'+(grande?' px-esqueleto-grande':''));
}
function proximoBuscandoHTML(grande=false){
  return typeof esqueletoHTML==='function'?proximoEsqueletoHorarios(grande)+'<p class="px-nota px-demora">Está demorando más de lo normal. Seguimos intentando.</p>':`<p class="px-nota">Buscando secciones en ${esc(proximoFuente())}…</p>`;
}
function proximoPintarHorarios(){
  const caja=document.getElementById('px-horarios');
  if(!caja)return;
  proximoSoltarReloj();
  proximoPintarAjustes();
  armadorRecordar();
  if(proximoOptimiza()&&optPiensa())return;
  proximoAutoguardar();
  if(_proximo.paso==='todo'){proximoPintarEscritorio(caja);return;}
  const estado=_proximo.estadoHorarios;
  caja.innerHTML=estado==='cargando'&&!_proximo.guardado
    ?proximoBuscandoHTML()
    :proximoHorariosHTML(proximoResultadoActual(),estado,_proximo.opcion);
  proximoPintarPie();
}
// Computador: opciones arriba de la grilla grande; secciones, NRC, avisos y
// acciones a la derecha, sobre los horarios guardados.
function proximoPintarEscritorio(caja){
  const det=document.getElementById('px-detalle');
  const p=_proximo,g=proximoGuardadoVisto();
  let centro='',detalle='',acciones='',plan=g;
  const pie=(c,periodo,i,orden,datos=null)=>{
    const avisos=proximoAvisosHorario(c);
    // Guardar queda siempre a la vista, al pie de la columna.
    acciones=proximoAccionesHTML(c,i,periodo);
    return proximoSeccionesHTML(c,orden,i==='guardado'?proximoGuardadoVisto():null,i==='guardado'?null:proximoPlanBDe(c,datos))
      +(avisos.length?`<ul class="px-avisos">${avisos.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:'')+proximoConsultasHTML(c,i==='guardado'?proximoGuardadoVisto():null);
  };
  if(g){
    const c=proximoComboDeGuardado(g),orden=g.ramos.map(r=>r.sigla);
    centro=`<div class="px-centro-cab"><h3 class="px-opcion-titulo${caja.closest?.('.px-incrustado')?' ah-titulo':''}" id="px-op-guardado">${esc(g.nombre)}<span class="px-resumen px-num">${esc(g.periodo)} · ${proximoResumen(c)}</span></h3>
        ${p.ramos.length?'<button type="button" class="btn-cancel px-ver-opciones" onclick="proximoVerOpciones()">Ver opciones</button>':''}</div>
      <div class="px-opcion" id="px-op-activa" aria-labelledby="px-op-guardado">${proximoGrillaHTML(c,{grande:true,orden})}</div>`;
    detalle=`<h3 class="px-col-titulo">Para la toma de ramos</h3>${proximoOptimiza()?optOrdenGuardadoHTML(g):''}${proximoLlenasHTML(true)}${proximoCuposHTML(proximoFilasDeGuardado(g))}${pie(c,g.periodo,'guardado',orden)}`;
  }else if(!p.ramos.length){
    centro=proximoSinOferta()?`<div class="px-centro-vacio">${proximoAManoHTML(true)}${proximoPegarHTML()}<p class="px-vacio">Todavía no tenemos la oferta de ${esc(proximoPeriodo())} de BuscaCursos. Cuando llegue, aquí verás horarios sin topes.</p></div>`
      :`<div class="px-centro-vacio"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PROXIMO}</svg><p class="px-vacio-titulo">Tu semana aparece acá</p><p class="px-vacio">Agrega los ramos que quieres tomar y te mostramos los mejores horarios, por qué conviene cada uno y qué hacer si se llena una sección.</p></div>`;
  }else if(p.estadoHorarios==='cargando'){
    centro=`<p class="px-nota">Buscando secciones en ${esc(proximoFuente())}…</p>`;
  }else{
    const datos=proximoResultadoActual();
    const msg=proximoMensajeHorarios(datos,p.estadoHorarios);
    if(msg)centro=msg;
    else{
      const combos=datos.resultado.combinaciones,i=Math.min(Math.max(0,Number(p.opcion)||0),combos.length-1),c=combos[i];
      // Una opción ya guardada es ese plan, no uno nuevo.
      plan=proximoGuardadoDe(c,datos.periodo)||null;
      centro=`${proximoOptimiza()?optFaltaHTML():''}${proximoLlenasHTML(true)}${proximoSelectorHTML(combos,i)}
        <div class="px-opcion" id="px-op-activa" aria-labelledby="px-op-${i}"><h3 class="px-oculto" id="px-op-${i}">${esc(proximoTituloOpcion(c,i))}</h3>${proximoGrillaHTML(c,{grande:true,bloqueos:_proximo.bloqueos})}</div>
        ${datos.resultado.incompleto?'<p class="px-nota">Hay demasiadas combinaciones: estas son las mejores que encontramos. Elige un día libre para afinar.</p>':''}`;
      detalle=`<h3 class="px-col-titulo">${esc(proximoTituloOpcion(c,i))} <span class="px-resumen px-num">${proximoResumen(c)}</span></h3>${proximoPorQueHTML(c,i,datos.resultado)}${proximoCuposHTML(datos.filas)}${pie(c,datos.periodo,i,null,datos)}`;
    }
  }
  // Dentro de la pestaña, las mismas pestañas Plan A-D del teléfono (Lucas 16-12).
  const dentro=!!caja.closest?.('.px-incrustado');
  const planes=dentro?armadorPlanesHTML(plan,id=>`data-px-plan="${id}"`,'data-px-nuevo'):'';
  caja.innerHTML=planes+centro;
  if(planes){
    caja.querySelectorAll('[data-px-plan]').forEach(b=>b.addEventListener('click',()=>proximoAbrirGuardado(b.dataset.pxPlan)));
    caja.querySelector('[data-px-nuevo]')?.addEventListener('click',proximoPlanNuevo);
  }
  if(det)det.innerHTML=detalle;
  const pieCaja=document.getElementById('px-pie');
  if(pieCaja)pieCaja.innerHTML=acciones;
  proximoPintarGuardados();
}
function proximoPlanNuevo(){
  proximoGuardarPendiente();
  const volver=proximoVueltaBorrador();
  Object.assign(_proximo,{guardado:null,deVuelta:false,ramos:[],areas:[],diasLibres:new Set(),opcion:0,vista:'ramos',desde:null,hasta:null,campus:new Set(),formato:new Set(),fijas:{},topes:0,traslado:false,acepta:{},prioridad:'',rearme:null,cuantos:null,seguros:new Set(),armando:0,edita:null,base:null,previo:null});
  if(proximoSinOferta()&&document.querySelector('.px-incrustado')){proximoElegirArmador(true);proximoRehacer();return;}
  document.querySelectorAll('.px-pantalla .px-dia').forEach(b=>b.setAttribute('aria-pressed','false'));
  proximoPintarRamos();
  proximoRecargarHorarios();
  volver?.();
}

// ── Horarios guardados ──────────────────────────────────────────────────────
// Una foto de la opción: ramos con su sección y NRC, los bloques de la
// grilla y el día libre con que se armó. Se ve igual aunque BuscaCursos cambie
// la oferta después, y se sincroniza con la cuenta (S.horariosGuardados, ver
// copiarHorariosGuardados en persistencia-y-normalizacion.js).
// Plan A a D (Lucas, 2026-12-15). Quien ya tenía más no pierde ninguno:
// solo no puede guardar otro hasta borrar.
const PROXIMO_MAX_GUARDADOS=4;
const PROXIMO_LETRAS_PLAN=['A','B','C','D'];
function proximoGuardados(){
  if(!Array.isArray(S.horariosGuardados))return [];
  // Planes a mano armados con otra tabla de bloques: al día con la de ahora
  // (armadorManualPlanAlDia). Se guarda con el próximo save().
  if(typeof armadorManualPlanAlDia==='function'&&S.horariosGuardados.some(g=>armadorManualPlanAlDia(g)!==g))
    S.horariosGuardados=S.horariosGuardados.map(g=>armadorManualPlanAlDia(g));
  return S.horariosGuardados=proximoEnOrden(S.horariosGuardados);
}
// ── El nombre sale del lugar ────────────────────────────────────────────────
// El primero es el Plan A, el segundo el B (Lucas, 2027-01-02): al moverlos o borrar
// uno se renombran solos. Un nombre que puso la persona no se toca.
function proximoLetra(nombre){const m=/^Plan (?:([A-D])|(\d{1,2}))$/.exec(nombre||'');return !m?0:m[1]?PROXIMO_LETRAS_PLAN.indexOf(m[1])+1:Number(m[2]);}
function proximoRenombrados(lista){
  return lista.map((g,i)=>{const n='Plan '+(PROXIMO_LETRAS_PLAN[i]||i+1);return !proximoLetra(g.nombre)||g.nombre===n?g:{...g,nombre:n};});
}
// El orden de la lista no viaja entre equipos, las letras sí: mandan ellas. Dos
// equipos sin señal pueden dejar dos «Plan B»: ahí se reparten de nuevo.
function proximoEnOrden(lista){
  const con=lista.filter(g=>proximoLetra(g?.nombre)),letras=con.map(g=>proximoLetra(g.nombre));
  if(letras.every((x,i)=>!i||x>letras[i-1]))return lista;
  const orden=con.slice().sort((a,b)=>proximoLetra(a.nombre)-proximoLetra(b.nombre)),salida=lista.map(g=>proximoLetra(g?.nombre)?orden.shift():g);
  return new Set(letras).size<letras.length?proximoRenombrados(salida):salida;
}
function proximoPonerPlanes(lista){
  S.horariosGuardados=lista;save();
  // El aviso de la toma nombra el plan.
  if(typeof programarAvisosTomas==='function')void programarAvisosTomas();
}
function proximoRepintarTodo(){
  if(proximoEsManual()&&document.getElementById('am-grilla-zona')){armadorManualPintar();armadorManualRefrescarPestana();}
  else proximoRepintarPlanes();
}
// Borra un plan, renombra los que quedan y ofrece volver.
function proximoSacarPlan(g){
  const antes=proximoGuardados(),lugar=antes.findIndex(x=>x.id===g.id),quedan=proximoRenombrados(antes.filter(x=>x.id!==g.id));
  proximoPonerPlanes(quedan);
  showToast(`Borraste «${g.nombre}»${quedan.some(x=>!antes.includes(x))?'. Los demás se renombraron':''}`,false,{etiqueta:'Deshacer',alTocar:()=>{
    const l=proximoGuardados().slice();
    if(l.some(x=>x.id===g.id)||l.length>=PROXIMO_MAX_GUARDADOS)return;
    l.splice(lugar,0,g);proximoPonerPlanes(proximoRenombrados(l));proximoRepintarTodo();
  }});
}
function proximoFirma(c){return (c.ramos||[]).map(r=>r.sigla+':'+(r.secciones?.[0]?.nrc??r.nrc)).sort().join('|');}
function proximoGuardadoDe(c,periodo){
  if(!c)return null;
  // Mismas secciones, pero yendo a otras clases, es otro horario.
  const de=x=>proximoFirma(x)+(x.bloques||[]).filter(b=>b.noVoy).map(b=>b.sigla+b.dia+b.modulo).sort(),firma=de(c),e=proximoEditado();
  // Cambiando un plan, lo que se mira es ese plan o sus cambios, no otro igual.
  if(e)return de(e)===firma?e:null;
  return proximoGuardados().find(g=>g.periodo===periodo&&de(g)===firma)||null;
}
function proximoGuardadoVisto(){
  return _proximo.guardado?proximoGuardados().find(g=>g.id===_proximo.guardado)||null:null;
}
// El plan guardado es una foto, pero el día de la toma importa si esa
// sección sigue con cupos (revisión de la toma 2027-1, 21-12). Con la oferta
// del mismo período ya traída, cada sección del plan (y sus «si se llena» y
// plan B) lleva sus cupos de ahora o `noEsta` si BuscaCursos ya no la tiene.
// Sin oferta traída queda como antes: sin cupos y sin avisos.
function proximoSeccionViva(periodo,sigla,nrc){
  if(proximoEstaLlena(nrc))return {cupos:0,noEsta:false};
  const filas=_proximo.secciones.get(periodo+'|'+sigla);
  if(!Array.isArray(filas)||!filas.length)return null;
  const f=filas.find(x=>Number(x.nrc)===Number(nrc));
  if(!f)return {cupos:null,noEsta:true};
  return {cupos:armadorCupos(f).libres,noEsta:false};
}
function proximoComboDeGuardado(g,vivo=true){
  const ver=(sigla,nrc)=>(vivo&&!g.manual&&proximoSeccionViva(g.periodo,sigla,nrc))||{cupos:null,noEsta:false};
  const avisos=[],sirve=(r,l)=>(l||[]).filter(o=>!vivo||g.manual||proximoCalza(g,r.sigla,o.nrc,g.periodo));
  const ramos=g.ramos.map(r=>{
    const secciones=[{seccion:r.seccion,nrc:r.nrc,profesores:r.profesores||[],...ver(r.sigla,r.nrc)},...sirve(r,r.otras).map(o=>({seccion:o.seccion,nrc:o.nrc,profesores:[],...ver(r.sigla,o.nrc)}))];
    const planB=sirve(r,r.planB).map(o=>({...o,...ver(r.sigla,o.nrc)}));
    const principal=secciones[0],libre=x=>!x.noEsta&&x.cupos!==0;
    if(principal.noEsta)avisos.push({tipo:'no_esta',siglas:[r.sigla],seccion:r.seccion,otra:secciones.slice(1).some(libre)||planB.some(libre)});
    else if(principal.cupos===0&&!secciones.slice(1).some(x=>libre(x)&&x.cupos!==null))avisos.push({tipo:'sin_cupos',siglas:[r.sigla],llena:proximoEstaLlena(principal.nrc),planB:planB.some(x=>libre(x)&&x.cupos!==null)});
    return {sigla:r.sigla,nombre:r.nombre,planB,secciones};
  });
  return {ramos,bloques:g.bloques.map(b=>({...b})),diasFijos:g.diasFijos,ventanas:g.ventanas,avisos};
}
// Las secciones del plan que se están mirando en la oferta traída: para decir hace cuánto se leyeron los cupos.
function proximoFilasDeGuardado(g){
  if(!g||g.manual)return [];
  return g.ramos.flatMap(r=>(_proximo.secciones.get(g.periodo+'|'+r.sigla)||[]).filter(f=>[r.nrc,...(r.otras||[]).map(o=>o.nrc),...(r.planB||[]).map(o=>o.nrc)].some(n=>Number(n)===Number(f.nrc))));
}
function proximoNombreLibre(){
  const usados=new Set(proximoGuardados().map(g=>g.nombre)),suya=PROXIMO_LETRAS_PLAN[usados.size];
  const letra=[suya,...PROXIMO_LETRAS_PLAN].find(l=>l&&!usados.has('Plan '+l));
  if(letra)return 'Plan '+letra;
  let n=proximoGuardados().length+1;
  while(usados.has('Plan '+n))n++;
  return 'Plan '+n;
}
// ── Guardado automático (Lucas, 2027-01-02) ─────────────────────────────────
// Cambiar algo de un plan cambia ese plan: «Guardar» se prende y, si no se toca, al
// rato se guarda solo. Solo por algo que hizo la persona: que lleguen cupos nuevos y
// cambie la primera opción no le mueve el plan a nadie.
const PROXIMO_AUTO_MS=1500;
function proximoFirmaArmado(p=_proximo){return JSON.stringify(proximoBorrador(p))+p.opcion;}
function proximoEditado(){
  const id=_proximo.edita;
  return id?proximoGuardados().find(g=>g.id===id&&!g.manual&&g.periodo===proximoPeriodo())||null:null;
}
function proximoSoltarReloj(){clearTimeout(_proximo.reloj);_proximo.reloj=null;}
function proximoAutoguardar(){
  const p=_proximo;
  // Una sección que se llenó se rearma y se guarda con su botón: ahí hay que mirar.
  if(p.guardado||p.aMano||p.rearme||!p.ramos.length||p.estadoHorarios!=='listo'||!proximoOptimiza()||p.base===proximoFirmaArmado(p)||p.areas?.length&&!optAreasCompletas(p))return;
  p.reloj=setTimeout(()=>{if(p===_proximo)proximoGuardarPendiente();},PROXIMO_AUTO_MS);
}
// Lo que esperaba su turno se guarda ya: se cumplió el plazo o se va a otra parte.
function proximoGuardarPendiente(){
  const p=_proximo;
  if(!p.reloj)return;
  proximoSoltarReloj();
  if(p.dueno!==proximoDueno()||p.tenant!==S.tenant||p.periodo!==proximoPeriodo())return;
  const {resultado,periodo}=proximoResultadoActual(),i=Math.min(p.opcion,resultado.combinaciones.length-1),c=resultado.combinaciones[i],g=proximoEditado();
  if(!c||p.areas?.length&&!optAreasCompletas(p))return;
  const ya=proximoGuardadoDe(c,periodo);
  if(ya){
    // Mismo horario con otro ajuste: se anota en su plan, para que vuelva con él.
    const n=ya.id===g?.id&&copiarHorariosGuardados([{...g,diasLibres:[...p.diasLibres],ajustes:proximoBorrador()}])[0];
    if(n&&JSON.stringify(n)!==JSON.stringify(g)){S.horariosGuardados=proximoGuardados().map(x=>x.id===n.id?n:x);save();}
    p.base=proximoFirmaArmado(p);armadorRecordar();return;
  }
  if(!g){if(proximoGuardados().length<PROXIMO_MAX_GUARDADOS)proximoGuardarHorario(i,null,true);return;}
  const nrc=new Map(c.ramos.map(r=>[r.sigla,Number(r.secciones[0].nrc)]));
  // Lo ya inscrito no cambia solo, ni se cae un ramo que hoy no tiene secciones.
  if(proximoInscritosEn(g,nrc).length<(g.inscritos||[]).length){showToast('Este horario cambia algo que ya inscribiste. Si así quedó, toca Guardar.');return;}
  if(!proximoCuantos()&&!proximoGrupos().length&&g.ramos.some(r=>!nrc.has(r.sigla)&&p.ramos.some(x=>x.sigla===r.sigla)))return;
  proximoGuardarHorario(i,g.id,true);
}
// Los inscritos del plan que siguen en la misma sección. `nrc`: Map sigla → NRC.
function proximoInscritosEn(g,nrc){return (g.inscritos||[]).filter(s=>nrc.get(s)===Number(g.ramos.find(r=>r.sigla===s)?.nrc));}
// El estado de guardado cambió y nada más: no se repinta la semana que se mira.
function proximoPintarEstado(g){
  if(_proximo.paso==='todo')proximoPintarEscritorio(document.getElementById('px-horarios'));
  else{
    const caja=document.querySelector('#px-horarios .px-acciones'),c=proximoResultadoActual();
    if(caja)caja.outerHTML=proximoAccionesHTML(c.resultado.combinaciones[_proximo.opcion],_proximo.opcion,c.periodo);
    proximoPintarPie();
  }
  proximoPintarGuardados();
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(document.hidden){proximoGuardarPendiente();armadorManualGuardarPendiente();}});
// `enPlan`: el plan que se está cambiando, para actualizarlo ahí mismo. `solo`: se
// guardó sin que lo pidiera, así que no interrumpe.
function proximoGuardarHorario(i,enPlan=null,solo=false){
  proximoSoltarReloj();
  const {periodo,resultado}=proximoResultadoActual(),c=resultado.combinaciones[i];
  if(!c)return;
  const ya=proximoGuardadoDe(c,periodo);
  if(ya){showToast(`Ya está guardado como «${ya.nombre}»`);return;}
  const viejo=enPlan?proximoGuardados().find(g=>g.id===enPlan&&g.periodo===periodo):null;
  if(!viejo&&proximoGuardados().length>=PROXIMO_MAX_GUARDADOS){showToast(`Puedes guardar hasta ${PROXIMO_MAX_GUARDADOS} planes, del A al D. Borra uno para guardar otro.`);return;}
  const nombres=new Map(_proximo.ramos.map(r=>[r.sigla,r.nombre]));
  const planB=proximoPlanBDe(c,proximoResultadoActual()),lugares=proximoUnidades(),lugar=r=>lugares.findIndex(u=>u.includes(r.sigla));
  const nuevo={
    id:viejo?viejo.id:uid(),nombre:viejo?viejo.nombre:proximoNombreLibre(),periodo,creado:new Date().toISOString(),
    diasLibres:[..._proximo.diasLibres].filter(d=>PROXIMO_DIAS_SEMANA.includes(d)),
    // En el orden en que se eligieron: así cada ramo conserva su color.
    ramos:c.ramos.slice().sort((a,b)=>lugar(a)-lugar(b)).map(r=>({sigla:r.sigla,nombre:String(nombres.get(r.sigla)||r.nombre||'').slice(0,80),
      seccion:r.secciones[0].seccion,nrc:r.secciones[0].nrc,profesores:(r.secciones[0].profesores||[]).slice(0,3),
      otras:r.secciones.slice(1,6).map(o=>({seccion:o.seccion,nrc:o.nrc})),
      ...(planB[r.sigla]?{planB:planB[r.sigla].map(o=>({seccion:o.seccion,nrc:o.nrc,cuando:o.cuando}))}:{})})),
    bloques:c.bloques.map(b=>({sigla:b.sigla,dia:b.dia,modulo:b.modulo,tipo:String(b.tipo||''),fijo:!!b.fijo,...(b.noVoy?{noVoy:true}:{})})),
    diasFijos:c.diasFijos,ventanas:c.ventanas,ajustes:proximoBorrador(),
    // Rearmado tras llenarse una sección: lo ya inscrito sigue marcado.
    ...(_proximo.rearme?.inscritos.length?{inscritos:_proximo.rearme.inscritos.slice()}:viejo?{inscritos:proximoInscritosEn(viejo,new Map(c.ramos.map(r=>[r.sigla,Number(r.secciones[0].nrc)])))}:{}),
  };
  const limpio=copiarHorariosGuardados([nuevo])[0];
  if(!limpio){showToast('No se pudo guardar este horario',true);return;}
  S.horariosGuardados=viejo?proximoGuardados().map(g=>g.id===viejo.id?limpio:g):[...proximoGuardados(),limpio];
  const p=_proximo,rearme=p.rearme;
  if(viejo&&rearme)Object.assign(p,{guardado:viejo.id,rearme:null});
  if(!viejo||p.previo?.id!==viejo.id)p.previo=viejo;
  p.edita=armaHorarioSel=limpio.id;p.base=proximoFirmaArmado(p);
  _proximo.recien={id:limpio.id,firma:JSON.stringify(proximoBorrador())};
  save();
  if(typeof track==='function')track('proximo_horario_guardado',{ramos:limpio.ramos.length,total:S.horariosGuardados.length,actualiza:!!viejo,rol:c.rol||null,...(solo?{solo}:{})});
  armadorRecordar();
  if(solo){proximoPintarEstado(limpio);anunciar(`Guardado en ${limpio.nombre}`);return;}
  // Actualizar pisa el plan de antes: se puede volver a él.
  showToast(viejo?`«${limpio.nombre}» actualizado`:`Guardado como «${limpio.nombre}»`,false,viejo&&{etiqueta:'Deshacer',alTocar:()=>{
    if(!proximoGuardados().some(g=>g.id===viejo.id))return;
    S.horariosGuardados=proximoGuardados().map(g=>g.id===viejo.id?viejo:g);
    if(p===_proximo&&p.guardado===viejo.id&&rearme)Object.assign(p,{guardado:null,rearme,opcion:i});
    save();proximoRepintarPlanes();
  }});
  if(!viejo&&window.horarioGuardado)horarioGuardado(limpio.id);
  proximoPintarHorarios();
  proximoPintarGuardados();
}
// Abrir uno trae de vuelta sus ramos y su día libre, para seguir moviéndolo.
function proximoAbrirGuardado(id){
  proximoGuardarPendiente();armadorManualGuardarPendiente();
  const g=proximoGuardados().find(x=>x.id===id);
  if(!g)return;
  const volver=proximoVueltaBorrador();
  // Con oferta conviven planes de BuscaCursos y a mano: cada uno en su armador.
  const veniaAMano=!!_proximo.aMano;
  if(!proximoSoloManual())Object.assign(_proximo,{aMano:!!g.manual,auto:false,deVuelta:false});
  if(proximoEsManual()){_proximo.guardado=null;armadorManualAbrirGuardado(id);volver?.();return;}
  _proximo.guardado=g.id;
  // Un plan que salió de los candidatos de ahora no borra los demás.
  if(!((proximoCuantos()||proximoGrupos().length)&&g.ramos.every(r=>_proximo.ramos.some(x=>x.sigla===r.sigla))))
    Object.assign(_proximo,{ramos:g.ramos.map(r=>({sigla:r.sigla,nombre:r.nombre||''})),areas:[],cuantos:null,seguros:new Set()});
  Object.assign(_proximo,{armando:0,rearme:null});
  // Con sus ajustes: sin ellos, cambiar cualquier cosa volvía a armar el plan a
  // una hora que la persona no quería, y se guardaba solo.
  armadorPonerAjustes(_proximo,{...g.ajustes,dias:g.diasLibres});
  _proximo.acepta=proximoAceptaDe(g,_proximo);
  _proximo.opcion=0;_proximo.recien={id:g.id,firma:JSON.stringify(proximoBorrador())};
  Object.assign(_proximo,{edita:g.id,previo:null,base:proximoFirmaArmado()});
  if(veniaAMano)abrirProximoSemestre(true);
  if(typeof track==='function')track('proximo_horario_abierto',{ancho:_proximo.paso==='todo'});
  if(_proximo.paso==='todo'){
    document.querySelectorAll('.px-pantalla .px-dia').forEach(b=>b.setAttribute('aria-pressed',String(_proximo.diasLibres.has(b.dataset.dia))));
    proximoPintarRamos();
    proximoRecargarHorarios();
  }else proximoVerHorarios();
  volver?.();
}
function proximoRenombrarGuardado(id){
  const fila=document.querySelector(`#px-guardados [data-guardado="${idSeguro(id)}"]`);
  const g=proximoGuardados().find(x=>x.id===id);
  if(!fila||!g)return;
  fila.innerHTML=`<label class="px-oculto" for="px-renombrar">Nombre del horario</label>
    <input type="text" id="px-renombrar" class="px-buscar px-renombrar" maxlength="60" value="${esc(g.nombre)}" autocomplete="off"
      onkeydown="if(event.key==='Enter')proximoRenombrarListo(${pxArgs(id,'$valor','$evento')})" onblur="proximoRenombrarListo(${pxArgs(id,'$valor')})"/>`;
  const campo=document.getElementById('px-renombrar');
  if(!campo)return;
  // Cancela solo el nombre: sin frenarlo, el Escape global cierra la hoja.
  campo.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    e.preventDefault();e.stopPropagation();
    proximoRenombrarCerrar(id,true);
  });
  campo.focus();campo.select?.();
}
// `enter`: el evento si se terminó con Enter; al salir del campo no viene.
function proximoRenombrarListo(id,valor,enter){
  // Sin esto, el mismo Enter aprieta el botón que recibe el foco.
  enter?.preventDefault?.();
  const nombre=String(valor||'').replace(/\s+/g,' ').trim().slice(0,60);
  const g=proximoGuardados().find(x=>x.id===id);
  if(g&&nombre&&nombre!==g.nombre){
    S.horariosGuardados=proximoGuardados().map(x=>x.id===id?{...x,nombre}:x);
    save();
  }
  proximoRenombrarCerrar(id,!!enter);
}
function proximoRenombrarCerrar(id,volver){
  const campo=document.getElementById('px-renombrar');
  if(!campo)return;
  // Repintar saca el campo y eso dispara su blur, que volvería a guardar.
  campo.onblur=null;
  proximoPintarGuardados();proximoPintarHorarios();
  if(volver)document.querySelector(`#px-guardados [data-guardado="${idSeguro(id)}"] [onclick^="proximoRenombrarGuardado("]`)?.focus();
}
function proximoBorrarGuardado(id){
  const g=proximoGuardados().find(x=>x.id===id);
  if(!g)return;
  showConfirm(`¿Borrar «${g.nombre}»?`,'Se borra de todos tus dispositivos. Tus ramos y notas no cambian.',()=>{
    const lugar=proximoGuardados().findIndex(x=>x.id===id);
    if(_proximo.edita===id)Object.assign(_proximo,{edita:null,base:proximoFirmaArmado()});
    if(_proximo.guardado===id)_proximo.guardado=null;
    proximoSoltarReloj();proximoSacarPlan(g);
    proximoPintarGuardados();
    proximoPintarHorarios();
    // El botón que abrió la pregunta ya no existe: sigue el plan que quedó en su lugar.
    const planes=document.querySelectorAll('#px-guardados .px-gd-abrir');
    let destino=planes[Math.min(Math.max(lugar,0),planes.length-1)];
    if(!destino){
      destino=document.querySelector('#px-guardados-zona .px-col-titulo')||document.querySelector('.px-col-ramos .px-col-titulo')||document.querySelector('#modal-content .modal-title');
      if(destino)destino.tabIndex=-1;
    }
    destino?.focus();
  },{label:'Borrar',focusCancel:true});
}
function proximoPintarGuardados(){
  // La pestaña «Arma tu horario» muestra los mismos planes: se repinta con ellos.
  if(typeof pintarArmaHorario==='function'&&document.getElementById('screen-agenda')?.classList?.contains('arma-horario'))pintarArmaHorario();
  const zona=document.getElementById('px-guardados-zona');
  if(!zona)return;
  const lista=proximoGuardados();
  if(!lista.length){
    zona.innerHTML='';
    return;
  }
  const ramosTxt=n=>`${n} ramo${n!==1?'s':''}`;
  zona.innerHTML=`<h3 class="px-col-titulo" id="px-guardados-titulo">Guardados</h3>
    <ul id="px-guardados" class="px-guardados" aria-labelledby="px-guardados-titulo">${lista.map(g=>`<li class="px-gd" data-guardado="${esc(g.id)}">
      <button type="button" class="px-gd-abrir" aria-current="${_proximo.guardado===g.id?'true':'false'}" onclick="proximoAbrirGuardado(${pxArgs(g.id)})">
        <span class="px-gd-nombre">${esc(g.nombre)}</span>
        <span class="px-gd-meta px-num">${esc(g.periodo)} · ${ramosTxt(g.ramos.length)} · ${g.diasFijos} día${g.diasFijos!==1?'s':''}</span>
      </button>
      <button type="button" class="px-gd-icono" onclick="proximoRenombrarGuardado(${pxArgs(g.id)})" aria-label="Renombrar ${esc(g.nombre)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>
      <button type="button" class="px-gd-icono" onclick="proximoBorrarGuardado(${pxArgs(g.id)})" aria-label="Borrar ${esc(g.nombre)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg></button>
    </li>`).join('')}</ul>`;
}

function proximoCombinacionDe(i){
  if(i==='guardado'){const g=proximoGuardadoVisto();return g?{c:proximoComboDeGuardado(g),periodo:g.periodo}:{};}
  const {periodo,resultado}=proximoResultadoActual();
  return {c:resultado.combinaciones[i],periodo};
}
async function proximoCopiarNRC(i){
  const {c}=proximoCombinacionDe(i);
  if(!c)return;
  const texto=c.ramos.map(r=>`${r.sigla} NRC ${r.secciones[0].nrc}`).join('\n');
  try{await navigator.clipboard.writeText(texto);showToast('NRC copiados');}
  catch(e){showToast('No se pudo copiar');}
}
// ── Compartir el horario ────────────────────────────────────────────────────
// La hoja, el link y lo que ve quien lo recibe: compartir-horario.js. Acá, la
// imagen de la grilla.
// Imagen clara y fija (no sigue el tema): se comparte a otras personas.
async function proximoImagenHorario(c,periodo){
  if(typeof document==='undefined'||typeof document.createElement!=='function')return null;
  const cv=document.createElement('canvas');
  const g=cv&&typeof cv.getContext==='function'&&cv.getContext('2d');
  if(!g||typeof cv.toBlob!=='function')return null;
  const modulos=armadorModulosValidos(),bloques=c.bloques||[];
  if(!bloques.length)return null;
  const dias=PROXIMO_DIAS_SEMANA.concat(bloques.some(b=>b.dia==='S')?['S']:[]);
  const mods=bloques.map(b=>b.modulo),desde=Math.min(...mods),hasta=Math.max(...mods);
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  const fuente='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
  const W=1080,M=64,colHora=120,alto=96,cab=56,top=200;
  const filasGrilla=hasta-desde+1,listaY=top+cab+filasGrilla*alto+56;
  const H=listaY+c.ramos.length*52+120;
  cv.width=W;cv.height=H;
  g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  g.fillStyle='#14201e';g.font=`700 52px ${fuente}`;g.textBaseline='alphabetic';
  g.fillText(`Mi horario ${periodo}`,M,M+52);
  g.fillStyle='#4b5a57';g.font=`500 30px ${fuente}`;
  g.fillText(`${c.diasFijos} día${c.diasFijos!==1?'s':''} con clases · ${c.ventanas} ventana${c.ventanas!==1?'s':''}`,M,M+104);
  const ancho=(W-2*M-colHora)/dias.length;
  g.textAlign='center';g.font=`600 28px ${fuente}`;g.fillStyle='#4b5a57';
  dias.forEach((d,j)=>g.fillText((nombreDia[d]||d).slice(0,3),M+colHora+ancho*j+ancho/2,top+36));
  const caja=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  for(let m=desde;m<=hasta;m++){
    const y=top+cab+(m-desde)*alto;
    g.textAlign='right';g.fillStyle='#4b5a57';g.font=`500 26px ${fuente}`;
    g.fillText((modulos[m]||[])[0]||String(m),M+colHora-16,y+alto/2+9);
    dias.forEach((d,j)=>{
      const x=M+colHora+ancho*j+3,aca=bloques.filter(b=>b.dia===d&&b.modulo===m);
      caja(x,y+3,ancho-6,alto-6,14);
      if(!aca.length){g.fillStyle='#f2f4f3';g.fill();return;}
      const fija=aca.some(b=>b.fijo);
      g.fillStyle=fija?'#cfe9e4':'#ffffff';g.fill();
      if(!fija){g.lineWidth=3;g.strokeStyle='#0d7a6b';g.stroke();}
      g.textAlign='center';g.fillStyle='#14201e';g.font=`700 ${aca.length>1?22:26}px ${fuente}`;
      aca.forEach((b,k)=>g.fillText(b.sigla,x+(ancho-6)/2,y+alto/2+9+(k-(aca.length-1)/2)*28));
    });
  }
  g.textAlign='left';
  c.ramos.forEach((r,k)=>{
    const y=listaY+k*52,s=r.secciones[0];
    g.fillStyle='#14201e';g.font=`700 30px ${fuente}`;g.fillText(r.sigla,M,y);
    g.fillStyle='#4b5a57';g.font=`500 30px ${fuente}`;g.fillText(`Secc. ${s.seccion}${ofertaSinNrc()?'':` · NRC ${s.nrc}`}`,M+200,y);
  });
  g.fillStyle='#0d7a6b';g.font=`600 28px ${fuente}`;g.fillText('Armado con GradeHub · gradehub.cl',M,H-56);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  if(!blob||typeof File!=='function')return null;
  return new File([blob],`horario-${periodo}.png`,{type:'image/png'});
}
function proximoCompartirHorario(i){
  if(i==='guardado'){compartirPlanGuardado(proximoGuardadoVisto(),'armador');return;}
  const {c,periodo}=proximoCombinacionDe(i);
  if(!c)return;
  const nombres=new Map(_proximo.ramos.map(r=>[r.sigla,r.nombre]));
  abrirCompartirHorario({tenant:S.tenant,periodo,bloques:c.bloques,ramos:c.ramos.map(r=>({sigla:r.sigla,nombre:nombres.get(r.sigla)||r.nombre||'',seccion:r.secciones[0].seccion,nrc:r.secciones[0].nrc}))},
    {imagen:()=>proximoImagenHorario(c,periodo)});
}

// ── Cargar el horario guardado al empezar el semestre (solo app) ────────────
// Con la lista de ramos vacía (recién archivado) y cuando el semestre que viene
// es el del horario (el mismo período que tendrían ramos agregados hoy, así
// quedan sellados bien y en verano no se ofrece), se ofrece cargar el horario
// guardado como ramos. Cuál: el que tiene ramos marcados como inscritos (el
// que de verdad se tomó; con varios, el de más inscritos), y de él solo los
// inscritos. Sin ninguno marcado, solo si hay un único horario guardado: con
// varios no se adivina. El horario guardado no se toca.
function horarioGuardadoParaCargar(){
  if(typeof enAppNativa!=='function'||!enAppNativa()||!proximoSemestreDisponible()||(S.ramos||[]).length)return null;
  const periodo=periodoParaRamosNuevos(S);
  const delPeriodo=proximoGuardados().filter(g=>g.periodo===periodo&&Array.isArray(g.ramos)&&g.ramos.length);
  const conInscritos=delPeriodo.filter(g=>(g.inscritos||[]).length).sort((a,b)=>b.inscritos.length-a.inscritos.length);
  const g=conInscritos[0]||(delPeriodo.length===1?delPeriodo[0]:null);
  if(!g)return null;
  const inscritos=new Set(g.inscritos||[]);
  const ramos=inscritos.size?g.ramos.filter(r=>inscritos.has(r.sigla)):g.ramos;
  return ramos.length?{id:g.id,nombre:g.nombre,periodo,ramos,bloques:g.bloques||[],manual:!!g.manual}:null;
}
// Los ramos entran por el camino del catálogo (agregarRamosPropuestos): programa,
// créditos y sección. El horario, con salas desde BuscaCursos; sin red, con los
// bloques guardados (sin sala). Si mientras se esperaba la red cambió la cuenta,
// aparecieron ramos o cambió el horario, no hace nada: nunca encima de otros.
let _cargandoHorarioGuardado=false;
async function cargarHorarioGuardado(){
  const plan=horarioGuardadoParaCargar();
  if(!plan||_cargandoHorarioGuardado)return false;
  _cargandoHorarioGuardado=true;
  const estado=S,cuenta=proximoDueno(),firma=JSON.stringify(plan);
  if(_proximo.dueno!==cuenta)_proximo=proximoEstadoInicial(cuenta);
  try{
    showToast('Cargando tu horario…');
    // Un plan hecho a mano no viene de BuscaCursos: sus bloques son el horario.
    const deCatalogo=plan.manual?plan.ramos.map(()=>null):await Promise.all(plan.ramos.map(r=>
      proponerHorarioDesdeCatalogo({tenant:S.tenant,sigla:r.sigla,seccion:r.seccion,periodo:plan.periodo}).catch(()=>null)));
    const ahora=horarioGuardadoParaCargar();
    if(S!==estado||proximoDueno()!==cuenta||!ahora||JSON.stringify(ahora)!==firma)return false;
    const lista=plan.ramos.map((r,i)=>{
      // Fuera de la UC (oferta de una facultad) los módulos son los de esa U.
      if(!plan.manual&&S.tenant!=='uc')return {nombre:r.nombre||r.sigla,sigla:r.sigla,seccion:r.seccion,horario:armadorManualHorarioRamo(plan.bloques.filter(b=>b.sigla===r.sigla))};
      if(plan.manual){
        const sigla=r.sigla!==armadorManualClave('',r.nombre)?r.sigla:'';
        return {nombre:r.nombre||r.sigla,sigla,seccion:Number.isInteger(r.seccion)&&r.seccion>0?r.seccion:null,horario:armadorManualHorarioRamo(plan.bloques.filter(b=>b.sigla===r.sigla))};
      }
      // Sin catálogo, lo que la persona pegó de BuscaCursos también trae las salas.
      const pegada=(_proximo.pegadas.get(plan.periodo+'|'+r.sigla)||[]).find(f=>Number(f.nrc)===Number(r.nrc)),suyas=pegada?celdasDeSeccionUC(pegada):[];
      const celdas=deCatalogo[i]&&deCatalogo[i].celdas.length?deCatalogo[i].celdas:suyas.length?suyas
        :plan.bloques.filter(b=>b.sigla===r.sigla).map(b=>({dia:b.dia,mod:b.modulo,tipo:TIPOS_BUSCACURSOS[b.tipo]||'',sala:''}));
      return {nombre:r.nombre||r.sigla,sigla:r.sigla,seccion:r.seccion,horario:bloquesDeCeldasHorario(S.tenant,celdas)};
    });
    // A lo que marcó «No voy» queda igual en su semana.
    plan.ramos.forEach((r,i)=>{
      const no=new Set(plan.bloques.filter(b=>b.noVoy&&b.sigla===r.sigla).map(armadorTipoTope));
      if(no.size)for(const b of lista[i].horario||[])if(no.has(esAyudantiaHorario(b)?'ayu':/^(lab|tal|pr[aá]|ter)/i.test(b.tipo||'')?'lab':'cat'))b.noVoy=true;
    });
    const puestos=agregarRamosPropuestos(lista);
    save();
    if(typeof track==='function')track('horario_guardado_cargado',{ramos:puestos,inscritos:plan.ramos.length,salas:deCatalogo.filter(Boolean).length});
    renderHome();
    showToast(puestos===1?'Cargamos 1 ramo de tu horario':`Cargamos ${puestos} ramos de tu horario`);
    return true;
  }finally{_cargandoHorarioGuardado=false;}
}
