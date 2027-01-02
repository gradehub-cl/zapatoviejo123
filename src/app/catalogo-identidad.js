function renderModalColors(){
  const c=document.getElementById('m-colors');if(!c)return;c.innerHTML='';
  chartColors().forEach(col=>{
    const d=document.createElement('div');d.className='color-dot'+(col===modalColor?' sel':'');d.style.background=col;
    d.onclick=()=>{modalColor=col;renderModalColors();};c.appendChild(d);
  });
}
// Matching tolerante: ignora tildes y mayúsculas para encontrar el preset.
// Se memoriza: el buscador de "Agregar ramo" compara ~10.000 cursos UC contra
// los presets y normalizaba los mismos nombres millones de veces. En un iPhone
// eso congelaba la pantalla varios segundos al abrir el modal (2026-09-26). La
// función es pura, así que guardar el resultado no cambia nada más.
const _normNameCache=new Map();
function normName(s){
  if(typeof s!=='string')return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  let v=_normNameCache.get(s);
  if(v===undefined){
    v=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    if(_normNameCache.size>50000)_normNameCache.clear();
    _normNameCache.set(s,v);
  }
  return v;
}

// La clave con que se AGRUPA un ramo: «Contabilidad 1», «Contabilidad I» y
// «contabilidad  i» (doble espacio) son el mismo y daban tres claves, así que
// sus reportes de pauta no se juntaban nunca (2026-11-28). Se colapsan los
// espacios y el número FINAL 1–10 pasa a romano, que es como lo escriben casi
// todas las mallas: sus claves quedan iguales. Solo el final: una letra o un
// número en medio («Plan V de…», «Taller 2 de…») no se toca. No junta «X I» con
// «X» ni con «X II».
//
// `numeroFinalRomano` es la misma regla sobre un texto YA normalizado. Sirve
// para leer claves guardadas (`origen.ramoKey`, `ramo_key` del servidor) sin
// reescribirlas; una sigla no tiene espacios y sale intacta. Su gemela para los
// reportes ya guardados está en supabase/huella_romanos.sql.
function numeroFinalRomano(t){
  if(typeof t!=='string')return t;
  return t.trim().replace(/\s+/g,' ').replace(/ (10|[1-9])$/,(m,d)=>' '+Object.keys(ROMANOS_BUSQUEDA).find(r=>ROMANOS_BUSQUEDA[r]===d));
}
const _normRamoCache=new Map();
function normRamo(s){
  let v=_normRamoCache.get(s);
  if(v===undefined){
    v=numeroFinalRomano(normName(s));
    if(_normRamoCache.size>50000)_normRamoCache.clear();
    _normRamoCache.set(s,v);
  }
  return v;
}

// El mismo ramo escrito con y sin número. Hay programas que numeran el primero
// de una serie que en la malla va sin número: "Contabilidad I" es la
// "Contabilidad" del catálogo. Ese estudiante se quedaba sin pauta oficial, sin
// créditos y sin sigla, teniendo el ramo correcto y escribiéndolo distinto.
//
// Dos límites, y ninguno es cosmético. Solo el PRIMERO: "Contabilidad II" es
// otro ramo. Y solo si "X I" no es un ramo de verdad de esa universidad —en FEN
// conviven "Gestión de Personas" (2º) con "Gestión de Personas I" (5º), y pasa
// igual con Marketing, Finanzas y Métodos Cuantitativos. Darle a esos la pauta
// del otro sería calcular el promedio con las ponderaciones equivocadas.
//
// La malla es la que manda sobre qué nombres existen de verdad. Es un literal
// que no cambia en ejecución, así que se recorre una vez por universidad.
const _nombresMalla={};
function ramoDeLaMalla(nombre,tenant){
  if(!_nombresMalla[tenant]){
    const set=new Set(),mallas=mallaFor(tenant)||{};
    for(const c in mallas)for(const s in mallas[c])(mallas[c][s]||[]).forEach(n=>set.add(normName(n)));
    _nombresMalla[tenant]=set;
  }
  return _nombresMalla[tenant].has(normName(nombre));
}

// El nombre canónico de un ramo que se llama de dos formas, o null. La tabla
// vive en data.js y son pares confirmados uno por uno contra el código del
// ramo: acá no se deduce nada.
function sinonimoDe(nombre,tenant){
  const tabla=(typeof SINONIMOS!=='undefined'&&SINONIMOS[tenant])||{};
  const n=normRamo(nombre);
  const k=Object.keys(tabla).find(x=>normRamo(x)===n);
  return k?tabla[k]:null;
}

// La misma clave sin puntuación. Las mallas salen de PDFs de admisión y el
// catálogo de otra fuente: «Filosofía ¿Para qué?» contra «Filosofía: ¿Para
// Qué?», «Geomorfología I Tectonismo…» contra «Geomorfología I: Tectonismo…»,
// «Natación/ Gimnasia» contra «Natación/Gimnasia». Por un signo, el ramo se
// quedaba sin créditos ni sigla y salía del PPA ponderado (21-12-2026).
// Solo signos de escritura comunes: un nombre con otros caracteres (como
// «Cálculo <II>») no se toma por el ramo oficial.
// Se guarda el resultado, como en normName: armar el catálogo compara cada ramo
// con cada pauta y esto trababa la hoja de «Agregar ramo» justo al subir.
const _sinPuntuacionCache=new Map();
function sinPuntuacion(s){
  const n=normName(s);
  let v=_sinPuntuacionCache.get(n);
  if(v===undefined){
    v=n.replace(/[\s.,:;\/()*'"-]+/g,' ').trim();
    if(_sinPuntuacionCache.size>50000)_sinPuntuacionCache.clear();
    _sinPuntuacionCache.set(n,v);
  }
  return v;
}
// Solo si hay UNA clave que calce: con dos, elegir sería adivinar.
function unicaSinPuntuacion(nombre,claves){
  const p=sinPuntuacion(nombre);
  if(!p)return null;
  const hallados=claves.filter(k=>sinPuntuacion(k)===p);
  return hallados.length===1?hallados[0]:null;
}

// Busca `nombre` entre `claves` por nombre normalizado. Los rescates son
// intentos POSTERIORES: una coincidencia exacta siempre manda. El del número
// («Métodos Matemáticos 2» es «Métodos Matemáticos II») va antes que el de
// «X I» → «X» y no cambia sus límites.
function claveCatalogo(nombre,claves,tenant){
  const n=normName(nombre);
  const exacta=claves.find(k=>normName(k)===n);
  if(exacta)return exacta;
  const otro=sinonimoDe(nombre,tenant);
  if(otro){
    const porSinonimo=claves.find(k=>normName(k)===normName(otro));
    if(porSinonimo)return porSinonimo;
  }
  const nr=normRamo(nombre),porNumero=claves.find(k=>normRamo(k)===nr);
  if(porNumero)return porNumero;
  const porPuntuacion=unicaSinPuntuacion(nombre,claves);
  if(porPuntuacion)return porPuntuacion;
  if(!/\s+i$/.test(n)||ramoDeLaMalla(nombre,tenant))return null;
  const base=n.replace(/\s+i$/,'');
  return claves.find(k=>normName(k)===base)||null;
}

// Créditos SCT de un ramo. Primero el preset —si existe, es el dato de su
// programa oficial— y si no, la tabla de créditos de la universidad.
//
// Existe porque los dos datos tienen vidas distintas: las ponderaciones cambian
// cada semestre y hay 10 pautas para 88 ramos FEN, pero los créditos casi no
// cambian y de Ingeniería UC están los 146. Atar el crédito al preset dejaba sin
// PPA ponderado a todo el que cargara su malla, que es casi todo el mundo.
//
// Devuelve null cuando no se sabe. OJO: 0 no es null. Un laboratorio de 0 SCT es
// un dato conocido y exacto; null es "no lo tenemos". Confundirlos es lo que
// haría que un ramo sin dato se colara al promedio con peso cero.
const CREDITOS_POR_TENANT={uc:CREDITOS_UC,fen:CREDITOS_FEN};
function creditosDe(nombre,tenant,preset,sigla,carrera){
  if(preset&&typeof preset.creditos==='number')return preset.creditos;
  if(usaMallaUchile(tenant,carrera)){
    const curso=cursoMallaUchile(nombre,tenant,carrera);
    if(!curso||(sigla&&curso[1]&&normName(sigla)!==normName(curso[1])))return null;
    return curso[2];
  }
  const tabla=CREDITOS_POR_TENANT[tenant];
  if(tabla){
    const clave=claveCatalogo(nombre,Object.keys(tabla),tenant);
    if(clave)return tabla[clave][0];
  }
  if(tenant==='uc'){
    const fila=cursoUcCompleto(nombre,sigla);
    if(fila&&typeof fila[2]==='number')return fila[2];
  }
  // Perú: los créditos vienen con la malla de cada carrera.
  const propios=(datosExtraPeru('CREDITOS',tenant)||{})[carrera||(tenant===S.tenant?S.carrera:'')];
  const clave=propios&&claveCatalogo(nombre,Object.keys(propios),tenant);
  return clave?propios[clave]:null;
}

// La sigla de un ramo YA CARGADO, para mostrarla junto al nombre. Sale de la
// misma tabla que los créditos, así que sirve para las dos universidades y no
// necesita saber la carrera. Importa donde el nombre no basta: en el plan común
// hay dos ramos llamados "Dinámica" con códigos distintos, y el estudiante
// reconoce el suyo por la sigla de su horario, no por el nombre.
// ¿La pauta encontrada por nombre es de ESTE curso? Si la pauta declara sigla,
// tiene que coincidir: un homónimo con otra sigla no la recibe (ver
// crearRamoDesdeCatalogo, que tampoco se la adjunta).
function pautaCalzaConSigla(nombrePauta,sigla){
  if(!nombrePauta)return false;
  const propia=siglaDePreset(nombrePauta);
  return !propia||!sigla||normName(propia)===normName(sigla);
}
function siglaDePreset(nombre){
  if(typeof PRESETS_UC==='undefined'||!nombre)return null;
  const clave=claveCatalogo(nombre,Object.keys(PRESETS_UC),'uc');
  const def=clave?PRESETS_UC[clave]:null;
  return def&&typeof def.sigla==='string'&&def.sigla?def.sigla:null;
}
// La sigla y los créditos dejan de vivir SOLO en las tablas del navegador y se
// guardan en el ramo. Dos motivos, los dos vistos en producción:
//
// - El catálogo completo de la UC se baja aparte, solo al buscar un ramo. En la
//   pantalla de inicio no está, así que la sigla salía vacía aunque la
//   supiéramos, y los créditos con ella. Guardarla la vuelve independiente de
//   qué archivos alcanzó a cargar esta visita.
// - El servidor MCP no tiene `data.js`. Con la sigla solo en las tablas, la app
//   mostraba "BIO143M" y el agente decía `sigla: null` para el mismo ramo.
//
// Solo sella ramos que vinieron del catálogo. Un ramo escrito a mano no recibe
// nada: si alguien tecleó "Dinámica", afirmar que es FIS1514 y no ICE1514 es
// justo el tipo de dato que no se inventa. Es la misma regla que ya regía para
// los créditos y que `creditos-pendientes.test.js` exige.
function sellarDatosCatalogo(r,tenant){
  if(!r||!r.origen||!r.origen.tenant)return false;
  const t=tenant||r.origen.tenant;
  let cambio=false;
  if(!r.sigla){
    const s=siglaDeRamo(r,t);
    if(s){r.sigla=s;cambio=true;}
  }
  if(r.creditos===null||r.creditos===undefined){
    // Con la pauta del ramo, si es de ESTE curso: TTF012 no está en cursos-uc.js
    // y su crédito vive solo en PRESETS_UC.
    // Un ramo no coordinado tiene créditos aunque su pauta dependa de la sección.
    const def=pautaCalzaConSigla(r.nombre,r.sigla)?(definicionPresetDelRamo(r)||datosRamoNoCoordinado(r.nombre,r.sigla,t)):null;
    // La sigla, no el ramoKey: en cuentas antiguas el ramoKey es el nombre
    // normalizado y cursoUcCompleto lo tomaba como sigla sin calzar nada.
    const cr=creditosDe(r.nombre,t,def,r.sigla||r.origen.ramoKey,r.origen.carrera);
    if(typeof cr==='number'){r.creditos=cr;cambio=true;}
  }
  // Un ramo que el reglamento deja fuera del promedio (Deporte UAI) se marca
  // una sola vez. `exclusionPromedioSellada` evita volver a marcarlo si la
  // persona eligió «Incluido» en Editar ramo: su elección manda.
  if(r.exclusionPromedioSellada!==true){
    const def=definicionPresetDelRamo(r),excl=def&&!Array.isArray(def)?def.exclusionPromedio:null;
    if(excl&&gh_reglasNota(r.origen.tenant).promedioAcademico?.exclusiones.includes(excl)){
      if(r.exclusionPromedio===undefined)r.exclusionPromedio=excl;
      r.exclusionPromedioSellada=true;cambio=true;
    }
  }
  return cambio;
}
function siglaDeRamo(r,tenant){
  if(!r||!r.nombre)return null;
  // La sigla elegida explícitamente en el catálogo o leída del horario
  // identifica el curso mejor que su nombre (hay homónimos oficiales).
  if(typeof r.sigla==='string'&&r.sigla)return r.sigla;
  // En el onboarding la universidad todavía no está en `S`: se está eligiendo,
  // y vive en `selectedTenant`. Por eso se puede pasar explícita.
  tenant=tenant||(r.origen&&r.origen.tenant)||S.tenant;
  if(usaMallaUchile(tenant,r.origen?.carrera))return cursoMallaUchile(r.nombre,tenant,r.origen.carrera)?.[1]||null;
  const tabla=CREDITOS_POR_TENANT[tenant];
  if(tabla){
    const clave=claveCatalogo(r.nombre,Object.keys(tabla),tenant);
    const fila=clave?tabla[clave]:null;
    if(fila&&typeof fila[1]==='string')return fila[1];
  }
  // Universidades con sigla por plan: solo con la carrera con que se cargó el
  // ramo. Sin ella no se adivina, porque el mismo nombre tiene otra sigla en
  // el otro plan.
  const carrera=r.origen&&r.origen.carrera,porMalla=carrera&&siglasExtraDe(tenant),deMalla=porMalla&&porMalla[carrera];
  if(deMalla){
    const clave=claveCatalogo(r.nombre,Object.keys(deMalla),tenant);
    if(clave)return deMalla[clave];
  }
  // La sigla de un ramo que solo existe como preset. Los OFG y electivos no
  // están en ninguna malla, así que `CREDITOS_UC` no los tiene, y el catálogo
  // completo se baja aparte —solo al buscar un ramo— así que en la pantalla de
  // inicio todavía no llegó: ahí la sigla salía vacía aunque la supiéramos.
  //
  // Va ANTES del catálogo a propósito. Cuando las dos fuentes no coinciden
  // manda la del preset, porque es la del curso cuya pauta estamos prometiendo.
  // "Revelación y Fe" es el caso: el horario oficial la da como TTF012 y el
  // catálogo de programas publica un homónimo, TEB110, que es otro curso.
  // Resolver por nombre contra el catálogo le mostraría al estudiante la sigla
  // de un ramo que no está tomando.
  if(tenant==='uc'){
    const dePreset=siglaDePreset(r.nombre);
    if(dePreset)return dePreset;
  }
  const origenKey=r.origen&&r.origen.ramoKey;
  // Los ramos UC antiguos sin sigla guardaron el nombre normalizado como
  // ramoKey. Solo se muestra la clave si tiene forma de código oficial.
  if(tenant==='uc'&&typeof origenKey==='string'&&/^[A-Z]{2,5}\d{3,4}[A-Z]?$/i.test(origenKey))return origenKey.toUpperCase();
  const completa=tenant==='uc'?cursoUcCompleto(r.nombre,null):null;
  return completa&&typeof completa[0]==='string'?completa[0]:null;
}

// Identificador oficial de un ramo UC. La carrera solo sirve para resolver un
// nombre ambiguo al momento de encontrar su sigla; una vez resuelto, el
// consenso se agrupa por universidad + sigla, nunca por carrera ni semestre.
function siglaUC(nombre,carrera){
  const tabla=SIGLAS_UC[carreraBaseUc(carrera)];
  if(!tabla)return null;
  const clave=claveCatalogo(nombre,Object.keys(tabla),'uc');
  return clave?tabla[clave]:null;
}

// \u2500\u2500\u2500 CAT\u00c1LOGO DE RAMOS \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Capa de consulta sobre MALLA/PRESETS. Todo ramo del cat\u00e1logo pertenece a un
// par (universidad, carrera): nunca se le ofrece a un alumno de la UC un ramo
// que solo existe en la malla de la UANDES.
function catalogKey(tenant,carrera){return (tenant||'')+':'+(carrera||'');}
function siglaCatalogoUC(nombre){
  const fila=typeof CREDITOS_UC!=='undefined'&&CREDITOS_UC[nombre];
  return fila&&typeof fila[1]==='string'?fila[1]:null;
}
