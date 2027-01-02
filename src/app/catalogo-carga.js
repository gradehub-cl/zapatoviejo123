
// ─── CATÁLOGO · ACCESO ───────────────────────────────────────────────────────
// Carreras, mallas y portales viven en data.js. Acá solo se elige cuál aplica
// según el tenant.
// Las universidades de Perú traen todo lo suyo en su archivo diferido: carreras,
// mallas, siglas, créditos y prerrequisitos (data.js ya va al tope de su peso).
// Cada `mallas-pe….js` declara MALLAS_<CÓDIGO>_EXTRA, CARRERAS_…, SIGLAS_…; antes
// de que llegue, null.
function datosExtraPeru(tipo,tenant){
  return (/^pe[a-z]+$/.test(tenant||'')&&globalThis[tipo+'_'+tenant.toUpperCase()+'_EXTRA'])||null;
}
function carrerasDeUniversidad(t){
  return (typeof CARRERAS_DECLARABLES!=='undefined'&&CARRERAS_DECLARABLES[t])||datosExtraPeru('CARRERAS',t);
}
// Todas las carreras que se pueden DECLARAR, con las que tienen malla primero.
// Si no tenemos la oferta de esa universidad, cae a las que sí tienen malla:
// nunca devuelve vacío, porque un paso obligatorio sin opciones deja al
// estudiante encerrado en el onboarding.
function carrerasDeclarables(t,generacion){
  const lista=carrerasDeUniversidad(t);
  if(lista&&lista.length)return lista.filter(c=>!Number.isInteger(generacion)||
    (generacion>=(c.desdeIngreso??-Infinity)&&generacion<=(c.hastaIngreso??Infinity)))
    .sort((a,b)=>(b.malla?1:0)-(a.malla?1:0)||a.n.localeCompare(b.n,'es'));
  return Object.entries(carrerasFor(t)).filter(([c])=>c!=='OTRA').map(([malla,n])=>({n,malla}));
}
// Los sinónimos solo amplían la búsqueda: elegir una opción conserva su nombre
// y código canónicos. No crea otra carrera ni reinterpreta una cuenta existente.
// Primero el texto tal cual; si no, palabra por palabra, como el buscador de
// universidades: «ingeniería civil informática» tiene que encontrar «Ingeniería
// Civil en Informática y Computación», e «ing. comercial», «Ingeniería
// Comercial». Las palabras van todas en el MISMO nombre o alias, y los
// conectores (de, en, y…) no cuentan, porque nadie los escribe igual.
const CONECTORES_CARRERA=new Set(['a','al','con','de','del','e','el','en','la','las','los','para','y']);
function palabrasBusquedaCarrera(texto){return normName(texto||'').replace(/[^a-z0-9]+/g,' ').split(' ').filter(p=>p&&!CONECTORES_CARRERA.has(p));}
function coincideBusquedaCarrera(carrera,consulta){
  const q=normName(consulta||'');
  const nombres=[carrera.n,...(carrera.alias||[])];
  if(nombres.some(n=>normName(n).includes(q)))return true;
  const palabras=palabrasBusquedaCarrera(q);
  if(!palabras.length)return false;
  return nombres.some(n=>{const texto=' '+palabrasBusquedaCarrera(n).join(' ');return palabras.every(p=>texto.includes(' '+p));});
}
// Con búsqueda, primero la carrera que se llama así, después las que empiezan
// con lo escrito y al final el resto, cada grupo en su orden de siempre. En la
// UDD «Derecho» mostraba primero «Bachillerato en Derecho, …»: el novato
// tocaba la primera y el paso avanza solo, con otra malla.
function ordenarBusquedaCarreras(lista,consulta){
  const q=normName(consulta||'');if(!q)return lista;
  const orden=c=>{
    const nombres=[c.n,...(c.alias||[])].map(normName);
    if(nombres.includes(q))return 0;
    return nombres.some(n=>n.startsWith(q))?1:2;
  };
  return lista.map((c,i)=>({c,i,o:orden(c)})).sort((a,b)=>a.o-b.o||a.i-b.i).map(x=>x.c);
}
function carrerasFor(t){
  if(t==='uc')return CARRERAS_UC;
  if(t==='uai')return CARRERAS_UAI;
  if(t==='uandes')return CARRERAS_UANDES;
  if(t==='fen')return CARRERAS;
  if(t==='ubio')return CARRERAS_UBB;
  // Una universidad sin lista heredada no recibe las carreras de la FEN: al
  // cambiarse a ella en Ajustes, un código como 'IC' quedaba marcado.
  return {};
}
// Solo devuelve una malla si la tenemos verificada para ESA universidad. El
// default era `MALLA`, la de la FEN: cualquier universidad que no fuera UC
// recibía las mallas de Economía y Negocios de la Chile. Con dos tenants
// visibles no se notaba; al agregar el tercero, sí.
function mallaFor(t,carrera){
  if(t==='uc')return MALLA_UC;
  if(t==='fen')return MALLA;
  // En UBB los dos planes corresponden a generaciones distintas. El catálogo
  // solo recibe el plan elegido y las demás carreras siguen con sus ramos propios.
  if(t==='ubio'&&Object.prototype.hasOwnProperty.call(MALLAS_UBB,carrera))return {[carrera]:MALLAS_UBB[carrera]};
  return {};   // sin malla verificada: el estudiante arma sus ramos
}

// La malla de UNA carrera, mirando también las que se cargan aparte. Es distinta
// de `mallaFor`, que reúne las mallas base de una universidad: el buscador puede
// sumar esta malla propia sin meter también las otras 19 de la UAI ni las otras
// 68 de la UC. Así conserva el contexto del estudiante sin contaminar resultados.
function mallaDeCarrera(tenant,carrera){
  if(!carrera)return null;
  const base=(mallaFor(tenant,carrera)||{})[carrera];
  if(base)return base;
  const extra=mallasExtraDe(tenant);
  return (extra&&extra[carrera])||null;
}
// Las mallas que viven en su propio archivo, por universidad.
function mallasExtraDe(tenant){
  if(tenant==='uc'&&typeof MALLAS_UC_EXTRA!=='undefined')return MALLAS_UC_EXTRA;
  if(tenant==='fen'&&typeof MALLAS_UCHILE_EXTRA!=='undefined')return MALLAS_UCHILE_EXTRA;
  if(tenant==='uai'&&typeof MALLAS_UAI_EXTRA!=='undefined')return MALLAS_UAI_EXTRA;
  if(tenant==='uandes'&&typeof MALLAS_UANDES_EXTRA!=='undefined')return MALLAS_UANDES_EXTRA;
  if(tenant==='udd'&&typeof MALLAS_UDD_EXTRA!=='undefined')return MALLAS_UDD_EXTRA;
  if(tenant==='ucn'&&typeof MALLAS_UCN_EXTRA!=='undefined')return MALLAS_UCN_EXTRA;
  if(tenant==='pucv'&&typeof MALLAS_PUCV_EXTRA!=='undefined')return MALLAS_PUCV_EXTRA;
  if(tenant==='uach'&&typeof MALLAS_UACH_EXTRA!=='undefined')return MALLAS_UACH_EXTRA;
  if(tenant==='udp'&&typeof MALLAS_UDP_EXTRA!=='undefined')return MALLAS_UDP_EXTRA;
  if(tenant==='unab'&&typeof MALLAS_UNAB_EXTRA!=='undefined')return MALLAS_UNAB_EXTRA;
  if(tenant==='usach'&&typeof MALLAS_USACH_EXTRA!=='undefined')return MALLAS_USACH_EXTRA;
  if(tenant==='usm'&&typeof MALLAS_USM_EXTRA!=='undefined')return MALLAS_USM_EXTRA;
  if(tenant==='duoc'&&typeof MALLAS_DUOC_EXTRA!=='undefined')return MALLAS_DUOC_EXTRA;
  if(tenant==='uss'&&typeof MALLAS_USS_EXTRA!=='undefined')return MALLAS_USS_EXTRA;
  if(tenant==='udec'&&typeof MALLAS_UDEC_EXTRA!=='undefined')return MALLAS_UDEC_EXTRA;
  if(tenant==='uv'&&typeof MALLAS_UV_EXTRA!=='undefined')return MALLAS_UV_EXTRA;
  if(tenant==='utem'&&typeof MALLAS_UTEM_EXTRA!=='undefined')return MALLAS_UTEM_EXTRA;
  if(tenant==='ucsc'&&typeof MALLAS_UCSC_EXTRA!=='undefined')return MALLAS_UCSC_EXTRA;
  if(tenant==='utal'&&typeof MALLAS_UTAL_EXTRA!=='undefined')return MALLAS_UTAL_EXTRA;
  if(tenant==='ubio'&&typeof MALLAS_UBIO_EXTRA!=='undefined')return MALLAS_UBIO_EXTRA;
  if(tenant==='upla'&&typeof MALLAS_UPLA_EXTRA!=='undefined')return MALLAS_UPLA_EXTRA;
  if(tenant==='uahc'&&typeof MALLAS_UAHC_EXTRA!=='undefined')return MALLAS_UAHC_EXTRA;
  if(tenant==='ufro'&&typeof MALLAS_UFRO_EXTRA!=='undefined')return MALLAS_UFRO_EXTRA;
  if(tenant==='uta'&&typeof MALLAS_UTA_EXTRA!=='undefined')return MALLAS_UTA_EXTRA;
  if(tenant==='uah'&&typeof MALLAS_UAH_EXTRA!=='undefined')return MALLAS_UAH_EXTRA;
  if(tenant==='uft'&&typeof MALLAS_UFT_EXTRA!=='undefined')return MALLAS_UFT_EXTRA;
  if(tenant==='ubo'&&typeof MALLAS_UBO_EXTRA!=='undefined')return MALLAS_UBO_EXTRA;
  if(tenant==='umce'&&typeof MALLAS_UMCE_EXTRA!=='undefined')return MALLAS_UMCE_EXTRA;
  if(tenant==='ipchile'&&typeof MALLAS_IPCHILE_EXTRA!=='undefined')return MALLAS_IPCHILE_EXTRA;
  if(tenant==='inacap'&&typeof MALLAS_INACAP_EXTRA!=='undefined')return MALLAS_INACAP_EXTRA;
  return datosExtraPeru('MALLAS',tenant);
}
// Siglas por malla, para universidades cuyos planes comparten nombres con
// códigos distintos (UDP: «Química» es CBQ1100 en 2026 y CBQ1000 en 2020; UDD:
// Lectura Crítica es DDCP13 en Derecho y PEDCP13 en Periodismo). Viven en el
// mismo archivo diferido que la malla; antes de que llegue, no hay sigla.
function siglasExtraDe(tenant){
  if(tenant==='udp'&&typeof SIGLAS_UDP_EXTRA!=='undefined')return SIGLAS_UDP_EXTRA;
  if(tenant==='udd'&&typeof SIGLAS_UDD_EXTRA!=='undefined')return SIGLAS_UDD_EXTRA;
  if(tenant==='usm'&&typeof SIGLAS_USM_EXTRA!=='undefined')return SIGLAS_USM_EXTRA;
  if(tenant==='pucv'&&typeof SIGLAS_PUCV_EXTRA!=='undefined')return SIGLAS_PUCV_EXTRA;
  if(tenant==='uach'&&typeof SIGLAS_UACH_EXTRA!=='undefined')return SIGLAS_UACH_EXTRA;
  if(tenant==='ucsc'&&typeof SIGLAS_UCSC_EXTRA!=='undefined')return SIGLAS_UCSC_EXTRA;
  if(tenant==='inacap'&&typeof SIGLAS_INACAP_EXTRA!=='undefined')return SIGLAS_INACAP_EXTRA;
  if(tenant==='usach'&&typeof SIGLAS_USACH_EXTRA!=='undefined')return SIGLAS_USACH_EXTRA;
  if(tenant==='uv'&&typeof SIGLAS_UV_EXTRA!=='undefined')return SIGLAS_UV_EXTRA;
  return datosExtraPeru('SIGLAS',tenant);
}
// Prerrequisitos por malla y por nombre de ramo, donde la universidad los publica
// en sus programas o decretos (los de la UC vienen por sigla del catálogo). Sin
// fuente, null. Los de Comercial e IICG vienen con el planificador; los del resto
// de la U. de Chile, con sus mallas.
function requisitosExtraDe(tenant){
  if(tenant==='udd'&&typeof REQUISITOS_UDD_EXTRA!=='undefined')return REQUISITOS_UDD_EXTRA;
  if(tenant==='fen')return {...(typeof REQUISITOS_FEN!=='undefined'?REQUISITOS_FEN:{}),...(typeof REQUISITOS_UCHILE_EXTRA!=='undefined'?REQUISITOS_UCHILE_EXTRA:{})};
  if(tenant==='ubo'&&typeof REQUISITOS_UBO_EXTRA!=='undefined')return REQUISITOS_UBO_EXTRA;
  if(tenant==='inacap'&&typeof REQUISITOS_INACAP_EXTRA!=='undefined')return REQUISITOS_INACAP_EXTRA;
  if(tenant==='usach'&&typeof REQUISITOS_USACH_EXTRA!=='undefined')return REQUISITOS_USACH_EXTRA;
  if(tenant==='uv'&&typeof REQUISITOS_UV_EXTRA!=='undefined')return REQUISITOS_UV_EXTRA;
  if(tenant==='ufro'&&typeof REQUISITOS_UFRO_EXTRA!=='undefined')return REQUISITOS_UFRO_EXTRA;
  if(tenant==='utem'&&typeof REQUISITOS_UTEM_EXTRA!=='undefined')return REQUISITOS_UTEM_EXTRA;
  return datosExtraPeru('REQUISITOS',tenant);
}
// Qué archivo trae las mallas diferidas de cada universidad. Sin entrada acá,
// el tenant funciona igual: sin sugerencia automática y agregando ramos a mano.
const ARCHIVO_MALLAS={uc:'mallas-uc.js',fen:'mallas-uchile.js',uai:'mallas-uai.js',uandes:'mallas-uandes.js',udd:'mallas-udd.js',ucn:'mallas-ucn.js',pucv:'mallas-pucv.js',uach:'mallas-uach.js',udp:'mallas-udp.js',unab:'mallas-unab.js',usach:'mallas-usach.js',usm:'mallas-usm.js',duoc:'mallas-duoc.js',uss:'mallas-uss.js',udec:'mallas-udec.js',uv:'mallas-uv.js',utem:'mallas-utem.js',ucsc:'mallas-ucsc.js',utal:'mallas-utal.js',ubio:'mallas-ubio.js',upla:'mallas-upla.js',uahc:'mallas-uahc.js',ufro:'mallas-ufro.js',uta:'mallas-uta.js',uah:'mallas-uah.js',uft:'mallas-uft.js',ubo:'mallas-ubo.js',umce:'mallas-umce.js',peulima:'mallas-peulima.js',pepucp:'mallas-pepucp.js',peupc:'mallas-peupc.js',peutp:'mallas-peutp.js',peuni:'mallas-peuni.js',peunmsm:'mallas-peunmsm.js',peunalm:'mallas-peunalm.js',peucss:'mallas-peucss.js',peunica:'mallas-peunica.js',peucsm:'mallas-peucsm.js',peuc:'mallas-peuc.js',peupn:'mallas-peupn.js',peucv:'mallas-peucv.js',peurp:'mallas-peurp.js',ipchile:'mallas-ipchile.js',inacap:'mallas-inacap.js'};

// Los planes UCH- tienen su propia identidad aunque compartan tenant con FEN.
function usaMallaUchile(tenant,carrera){
  return tenant==='fen'&&typeof carrera==='string'&&carrera.startsWith('UCH-');
}
function cursoMallaUchile(nombre,tenant,carrera){
  if(!usaMallaUchile(tenant,carrera)||typeof CURSOS_MALLA_UCHILE==='undefined')return null;
  const cursos=Object.values(CURSOS_MALLA_UCHILE[carrera]||{}).flat();
  return cursos.find(([n])=>normName(n)===normName(nombre))||null;
}

// Las mallas extra de UC y UAI se traen cuando se necesitan y no en cada carga:
// meterlas en data.js habría cobrado ese peso a todo el mundo, incluida la gente
// de FEN. Del archivo completo solo entra al buscador la carrera propia.
//
// Si la descarga falla, la app conserva los presets y catálogos que ya venían
// disponibles y siempre deja agregar el ramo a mano. Un fallo acá no puede
// romper el selector completo.
const _mallasPendientes={};
// Un archivo que ni llega ni falla (señal colgada) se da por fallido a los 30 s:
// así nadie queda esperando y el próximo intento lo vuelve a pedir.
function plazoCarga(s){
  const reloj=setTimeout(()=>s.onerror(),30000),listo=s.onload,fallo=s.onerror;
  s.onload=()=>{clearTimeout(reloj);listo();};
  s.onerror=()=>{clearTimeout(reloj);fallo();};
  document.head.appendChild(s);
}
function cargarMallasUC(tenant){
  tenant=tenant||'uc';
  const archivo=ARCHIVO_MALLAS[tenant];
  if(!archivo)return Promise.resolve(false);
  if(_mallasPendientes[tenant])return _mallasPendientes[tenant];
  _mallasPendientes[tenant]=new Promise(resolve=>{
    if(mallasExtraDe(tenant))return resolve(true);
    const s=document.createElement('script');
    // Hereda el ?v=<sha> del propio app.js: el deploy sella los assets del HTML y
    // este se pide desde JS, así que sin copiar ese query quedaría sin versionar
    // y el service worker podría servir una copia vieja tras un deploy.
    const propio=document.querySelector('script[src*="app.js"]');
    const qs=propio&&propio.src.includes('?')?propio.src.slice(propio.src.indexOf('?')):'';
    s.src=archivo+qs;
    s.onload=()=>resolve(true);
    s.onerror=()=>{_mallasPendientes[tenant]=null;resolve(false);};
    plazoCarga(s);
  });
  return _mallasPendientes[tenant];
}

// El catálogo completo de la UC pesa mucho más que el arranque de la app y no
// le sirve a otros tenants. Conservamos CURSOS_UC como catálogo mínimo y
// sumamos el archivo diferido cuando llega: si la red falla, buscar sigue
// funcionando exactamente con los datos que ya venían en data.js.
function cursosUcExtra(){
  return typeof CURSOS_UC_FULL!=='undefined'&&Array.isArray(CURSOS_UC_FULL)?CURSOS_UC_FULL:null;
}
function cursosUcDisponibles(){
  const base=typeof CURSOS_UC!=='undefined'&&Array.isArray(CURSOS_UC)?CURSOS_UC:[];
  const extra=cursosUcExtra();
  // La versión completa va primero para que, al reemplazar la muestra, sus
  // créditos y escuela enriquezcan las filas que también existen en el
  // respaldo chico. Las siglas repetidas se filtran al armar el catálogo.
  // Sin el archivo, entran los cursos que ya trajo el servidor.
  return extra?extra.concat(base):_cursosUcRemotos.concat(base);
}
let _cursosUcPendiente=null;
function cargarCursosUC(){
  if(_cursosUcPendiente)return _cursosUcPendiente;
  if(cursosUcExtra())return (_cursosUcPendiente=Promise.resolve(true));
  _cursosUcPendiente=new Promise(resolve=>{
    const s=document.createElement('script');
    // Igual que las mallas, hereda la versión sellada de app.js para que un
    // HTML nuevo nunca se mezcle con una copia vieja del catálogo.
    const propio=document.querySelector('script[src*="app.js"]');
    const qs=propio&&propio.src.includes('?')?propio.src.slice(propio.src.indexOf('?')):'';
    s.src='cursos-uc.js'+qs;
    s.onload=()=>{
      const ok=!!cursosUcExtra();
      if(!ok)_cursosUcPendiente=null;
      resolve(ok);
      if(ok)completarCreditosUCTrasCarga();
    };
    s.onerror=()=>{_cursosUcPendiente=null;resolve(false);};
    plazoCarga(s);
  });
  return _cursosUcPendiente;
}
function escuelaCursoUc(indice){
  if(typeof ESCUELAS_UC==='undefined'||!Array.isArray(ESCUELAS_UC))return null;
  return Number.isInteger(indice)&&typeof ESCUELAS_UC[indice]==='string'?ESCUELAS_UC[indice]:null;
}
function cursoUcCompleto(nombre,sigla){
  // Sin el archivo completo, un curso que llegó del servidor igual aporta su
  // sigla y sus créditos al agregarlo.
  const extra=cursosUcExtra()||_cursosUcRemotos;
  const ns=normName(sigla||''),nn=normName(nombre||'');
  const fila=extra.find(f=>{
    if(!Array.isArray(f))return false;
    return (ns&&normName(f[0]||'')===ns)||(!ns&&nn&&normName(f[1]||'')===nn);
  });
  if(fila||!nn)return fila||null;
  // Los que la malla abrevia están en una tabla propia: sirven aunque el
  // catálogo completo no haya llegado, y solo si la sigla no dice otra cosa.
  const clave=Object.keys(NOMBRES_MALLA_UC).find(k=>normName(k)===nn);
  if(clave){
    const [creditos,propia]=NOMBRES_MALLA_UC[clave];
    if(!ns||ns===normName(propia))return [propia,clave,creditos];
  }
  if(ns)return null;
  // Sin calce exacto, el mismo nombre sin puntuación («Geomorfología I
  // Tectonismo…» de la malla es «Geomorfología I: Tectonismo…» del catálogo).
  // Solo si es uno: un nombre que calza con dos siglas queda sin dato.
  return indiceUcSinPuntuacion(extra).get(sinPuntuacion(nombre))||null;
}
// Índice por nombre sin puntuación, armado una vez por lista: recorrer 13.000
// filas con una expresión regular en cada consulta sí se notaría en Inicio.
// Un nombre repetido con siglas distintas queda en null (ambiguo).
let _indiceUcSinPunt={lista:null,largo:0,mapa:new Map()};
function indiceUcSinPuntuacion(lista){
  if(_indiceUcSinPunt.lista===lista&&_indiceUcSinPunt.largo===lista.length)return _indiceUcSinPunt.mapa;
  const mapa=new Map();
  for(const f of lista){
    if(!Array.isArray(f)||!f[1])continue;
    const k=sinPuntuacion(f[1]);
    if(!k)continue;
    const previa=mapa.get(k);
    if(previa===undefined)mapa.set(k,f);
    else if(previa&&previa[0]!==f[0])mapa.set(k,null);
  }
  _indiceUcSinPunt={lista,largo:lista.length,mapa};
  return mapa;
}
// Los créditos de un ramo escrito a mano que resulta ser uno del catálogo.
//
// Durante el onboarding los ~660 KB todavía no llegaron, así que buscar un
// electivo no encuentra nada y la persona termina escribiendo el nombre. Ese
// ramo queda con `origen:null`, y hasta ahora se quedaba sin créditos PARA
// SIEMPRE aunque el dato estuviera en el catálogo desde el principio: la
// función de abajo exigía procedencia y lo saltaba en cada carga posterior.
//
// Se completa SOLO el número. No se le pone sigla ni procedencia: darle origen
// de catálogo le cargaría además su pauta oficial, y eso sí sería reinterpretar
// un ramo que la persona declaró como suyo. Los créditos son un hecho del
// curso; la pauta es una decisión de quien lo cursa.
//
// Y solo cuando el nombre es inequívoco. Hoy ningún nombre del catálogo repite
// con créditos distintos, así que la guarda no se dispara nunca — está igual
// porque el catálogo se edita todo el tiempo y crece con cada semestre. El día
// que aparezcan dos siglas con el mismo nombre y distinto SCT, sin esto
// elegiríamos una al azar y nadie se enteraría.
//
// Sin el archivo completo, mira las filas que trajo `catalogo_uc`: la consulta
// por `busqueda` exacta devuelve TODAS las siglas con ese nombre, así que la
// guarda ve los mismos repetidos que veía con el archivo.
function creditosUCPorNombreUnico(nombre){
  const filas=cursosUcExtra()||_cursosUcRemotos;
  if(!filas.length||!nombre)return null;
  const n=normName(nombre);
  if(!n)return null;
  let cr=null;
  for(const f of filas){
    if(!Array.isArray(f)||normName(f[1]||'')!==n)continue;
    if(typeof f[2]!=='number')return null;
    if(cr===null)cr=f[2];
    else if(cr!==f[2])return null;
  }
  return cr;
}
// El archivo grande llega después de normalize() y también puede llegar mientras
// alguien agrega un ramo desde el catálogo mínimo. Solo completamos créditos
// ausentes; nunca corregimos un valor ya guardado.
function completarCreditosUCTrasCarga(){
  if(S.tenant!=='uc'||!S.onboardingDone||!(cursosUcExtra()||_cursosUcRemotos.length))return false;
  const modoAntes=gpaMode(S.ramos||[]);
  let agregados=0;
  (S.ramos||[]).forEach(r=>{
    if(r.creditos!==null&&r.creditos!==undefined)return;
    if(r.origen&&r.origen.tenant==='uc'){
      sellarDatosCatalogo(r,'uc');
      if(typeof r.creditos==='number')agregados++;
      return;
    }
    // Con procedencia de otra universidad no se toca: sus créditos salen de su
    // propia tabla y el catálogo UC no tiene nada que decir ahí.
    if(r.origen)return;
    const cr=creditosUCPorNombreUnico(r.nombre);
    if(typeof cr==='number'){r.creditos=cr;agregados++;}
  });
  if(!agregados)return false;
  // Una sola escritura/sync para la carga completa, no una por ramo. save()
  // mantiene intacta la clave y el camino habitual de respaldo.
  save();
  renderHome();renderStats();
  // Si con esto todos los ramos con nota tienen créditos, el promedio general
  // cambia de número: se avisa una vez para que no asuste (Lucas, 2026-11-02).
  // No se repite porque después el modo ya es 'creditos'.
  if(modoAntes==='simple'&&gpaMode(S.ramos)==='creditos')
    showToast('Completamos los créditos de tus ramos: tu promedio general ahora se pondera por créditos');
  return true;
}
// El catálogo completo de la UC son 11.853 ramos en un archivo de ~660 KB que se
// baja aparte. Mientras no llega, buscar una sigla no encuentra nada — y decirle
// a alguien "no está, lo agregamos como ramo tuyo" en ese momento le hace crear
// a mano un ramo que SÍ tenemos, perdiendo su sigla, sus créditos y su pauta.
// Con 11 mil pautas en camino ese es justo el error que más cuesta.
