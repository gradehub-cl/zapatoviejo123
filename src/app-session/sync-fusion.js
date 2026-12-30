
// ─── SINCRONIZACIÓN SIN PÉRDIDAS ─────────────────────────────────────────────
// Hasta el 2026-09-29, al abrir la app la nube pisaba la copia local, y cada
// subida reemplazaba el documento entero. Así se perdían notas en dos casos
// reales, reproducidos con las funciones de verdad:
//   1. Una nota anotada sin conexión no alcanzaba a subir. Al reabrir con red,
//      la nube —sin esa nota— reemplazaba la copia local. Abrir la app sin
//      internet ya lo provocaba: supabase-js viene de un CDN que no se cachea,
//      así que la app arranca sin sesión y nada de esa visita se sube.
//   2. Una pestaña abierta desde la mañana subía su copia vieja completa y
//      borraba lo que se había anotado en el celular entremedio.
//
// Ahora cada dispositivo recuerda la última versión de la nube que vio (la
// BASE, en SYNC_BASE_KEY) y la nube lleva un número de versión, `_rev`, DENTRO
// del mismo JSON: no hay columna nueva ni migración, y quien lea `data` (la
// agenda .ics, las estadísticas públicas, los agentes) sigue igual.
//   · Al entrar: si la nube sigue en la versión de la base, nadie más escribió:
//     manda lo local y, si difiere, se sube. Si otro dispositivo escribió, se
//     fusionan las tres copias (base, local, nube).
//   · Al subir: la escritura es condicional ("solo si la nube sigue en mi
//     versión"). Si chocó, se baja la nube, se fusiona y se reintenta.
// La fusión no borra nada que no se haya borrado a propósito: lo agregado en
// cualquiera de los dos lados se queda; lo que un lado borró se va solo si el
// otro no lo tocó; si los dos cambiaron el mismo dato, gana este dispositivo,
// que es lo que la persona tiene en pantalla.
const SYNC_BASE_KEY='gradehub_v1_base';
const clonarSync=x=>x==null?x:JSON.parse(JSON.stringify(x));
// El orden de las claves no cuenta: la copia del disco se carga con
// normalize(JSON.parse(...)) y la nube con normalize({...freshState(),...}), así
// que traen las mismas claves en otro orden. Compararlas como texto las veía
// distintas y cada apertura subía una copia idéntica. El de las listas sí
// cuenta (el orden de los ramos lo elige la persona).
const ordenSync=v=>Array.isArray(v)?v.map(ordenSync)
  :v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>(o[k]=ordenSync(v[k]),o),{}):v;
const igualSync=(a,b)=>JSON.stringify(ordenSync(a))===JSON.stringify(ordenSync(b));
// Qué evaluaciones tiene cada ramo y cuánto pesan: lo que cambia cuando
// normalize() corrige una pauta. No mira notas ni campos que normalize()
// completa por defecto, así un ramo antiguo no se sube en cada arranque.
function firmaEstructuraSync(d){
  const ramos=d&&Array.isArray(d.ramos)?d.ramos:[];
  return JSON.stringify(ramos.map(r=>[r&&r.id,(r&&Array.isArray(r.categorias)?r.categorias:[]).map(c=>[c&&c.id,c&&c.peso])]));
}
const objetoSync=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function sinRevSync(x){if(!objetoSync(x))return x;const {_rev,_envios,...resto}=x;return resto;}
function revSync(x){return objetoSync(x)&&Number.isInteger(x._rev)?x._rev:null;}

// La base se guarda con su dueño: en un navegador compartido, la versión que
// vio otra cuenta no sirve para nada y no debe mezclarse.
//
// Y es la de ESTA pestaña. Dos pestañas del mismo navegador comparten
// localStorage: cuando cada una leía la base de ahí, la que tenía S viejo en
// memoria tomaba la versión que acababa de subir la otra, la escritura
// condicional pasaba y su documento entero borraba la nota ajena, también en
// la nube (issue #579). Ahora cada pestaña recuerda en memoria la versión de
// la que salió su S, y el disco guarda S junto con SU base: el próximo arranque
// compara lo que quedó escrito contra la versión de la que salió, aunque otra
// pestaña haya subido entremedio.
// undefined = esta pestaña todavía no la conoce y la lee del disco.
let _baseSesion;
// Y la del disco se lee UNA vez, junto con S (abajo, al cargar este archivo).
// Mientras la pestaña esperaba su primera lectura de la nube se releía en cada
// uso: si otra pestaña subía entremedio, el S de antes quedaba comparado con una
// base que ya traía la nota nueva, y eso se leía como «la borré acá».
let _baseDisco;
function leerBaseDelDisco(){
  try{const b=JSON.parse(localStorage.getItem(SYNC_BASE_KEY)||'null');return b&&objetoSync(b.data)?b:null;}
  catch(e){return null;}
}
function leerBaseSync(uid){
  if(_baseSesion===undefined&&_baseDisco===undefined)cargarBaseDelDisco();
  const b=_baseSesion!==undefined?_baseSesion:_baseDisco;
  return b&&b.owner===uid?b.data:null;
}
function guardarBaseSync(uid,data){
  // Copia profunda: S suele compartir objetos con `data` (la nube recién
  // leída, o lo que se acaba de subir) y anotar una nota cambiaría la base.
  _baseSesion=data&&uid?{owner:uid,data:clonarSync(data)}:null;
  // Firmada y fusionada con lo de otra pestaña (pestanas.js): el S que se
  // acaba de subir puede no traer todavía lo que la otra anotó.
  // Si S no cabe en el disco, la base tampoco avanza: S vieja junto a una base
  // nueva se leía, al reabrir, como «lo borré en este dispositivo», y la nota ya
  // respaldada se borraba también de la nube. La pareja anterior sigue calzando.
  try{if(typeof escribirEstadoEnDisco==='function')escribirEstadoEnDisco();else localStorage.setItem(STORAGE_KEY,JSON.stringify(S));}catch(e){return;}
  escribirBaseEnDisco();
}
// La llama también save(), justo después de escribir S.
function escribirBaseEnDisco(){
  // Antes de la primera sincronización, S va con la base con que se cargó.
  let b=_baseSesion===undefined?_baseDisco:_baseSesion;
  if(_baseSesion===undefined&&!b)return;
  // Lo que se acaba de escribir trae lo de otra pestaña, que ya conocía una
  // versión más nueva de la nube: esa es la base de lo que queda en el disco.
  const deOtra=_baseAjena;_baseAjena=null;
  if(deOtra&&b&&baseMasNueva(deOtra,b)){
    try{localStorage.setItem(SYNC_BASE_KEY,JSON.stringify(deOtra));}catch(e){}
    return;
  }
  if(!b){try{localStorage.removeItem(SYNC_BASE_KEY);}catch(e){}return;}
  const {owner,data}=b;
  // Los envíos sin respuesta van en la misma clave: solo valen junto a esta S y
  // esta base. Si no caben, se va la base sola, como antes.
  const envios=puntas(enviosDeBase(b,_enviosInciertos),2);
  if(envios.length)try{localStorage.setItem(SYNC_BASE_KEY,JSON.stringify({owner,data,envios}));return;}catch(e){}
  try{localStorage.setItem(SYNC_BASE_KEY,JSON.stringify({owner,data}));}catch(e){}
}
// S y la base se escriben juntas, así que quien integra la S de otra pestaña
// (pestanas.js) integra también lo que esa pestaña ya sabía de la nube. Sin esto,
// borrar acá una nota que la otra ya había subido no servía: al sincronizar
// parecía una nota nueva de otro dispositivo y volvía.
let _baseAjena=null;
function baseMasNueva(a,b){return a.owner===b.owner&&revSync(a.data)!==null&&revSync(b.data)!==null&&revSync(a.data)>revSync(b.data);}
function recordarBaseAjena(){_baseAjena=leerBaseDelDisco();}
function adoptarBaseAjena(){
  const suya=leerBaseDelDisco(),mia=_baseSesion===undefined?_baseDisco:_baseSesion;
  if(!suya||!mia||suya.owner!==mia.owner)return;
  if(baseMasNueva(suya,mia))_baseSesion={owner:suya.owner,data:suya.data};
  else if(revSync(suya.data)!==revSync(mia.data))return;
  const propios=new Set(_enviosInciertos.map(e=>e.data._envios?.at(-1)));
  _enviosInciertos=enviosDeBase(suya,_enviosInciertos.concat((suya.envios||[]).filter(e=>!propios.has(e?.data?._envios?.at(-1)))));
}
// Si la base avanzó así mientras se leía la nube, lo leído puede ser más viejo
// que lo que ya se integró: tomarlo por actual borraría lo nuevo.
function nubeNoAtrasada(uid,antes,cloud){
  const base=leerBaseSync(uid);
  return base&&base!==antes&&cloud&&(revSync(cloud)||0)<(revSync(base)||0)?base:cloud;
}
// Lo de otra pestaña que espera en el disco se junta ANTES que lo de la nube: sale
// de una versión más vieja y, juntado después, lo ya borrado parecía nuevo.
function pestanasAntesDeNube(uid,cloud){
  const antes=leerBaseSync(uid);
  if(typeof adoptarPestana==='function')adoptarPestana(true);
  return nubeNoAtrasada(uid,antes,cloud);
}
// Quien escribe la base directo en el disco (registro, restaurar una copia
// apartada, cerrar sesión) hace que esta pestaña la vuelva a leer de ahí.
function olvidarBaseSesion(){_baseSesion=_baseDisco=undefined;_baseAjena=null;_enviosInciertos=[];}

// La base pasa por normalize() con el código de hoy, igual que la copia local y
// la nube (como completoPestana). Si no, lo que normalize rellena tras una
// actualización (créditos, reglas del catálogo) contaba como editado en este
// dispositivo y un ramo borrado o archivado en otro volvía a aparecer.
function baseNormalizadaSync(base){return base?normalize({...freshState(),...clonarSync(base)}):null;}
// Una subida cuya respuesta no llegó (se cortó la red, el teléfono suspendió o
// cerró la app) pudo quedar escrita igual. La base no avanzaba, el intento
// siguiente chocaba con la copia propia como si fuera de otro dispositivo, y una
// nota borrada entremedio volvía a aparecer.
//
// Cada subida lleva su identificador, y la copia de la nube la lista de los
// últimos (`_envios`, junto a `_rev`): quien sube agrega el suyo a los de la
// versión que conoce. Los envíos sin respuesta se recuerdan, también en el disco,
// junto a la base. Si la nube trae uno de esos identificadores, salió de ese
// envío, aunque otro dispositivo ya haya escrito encima: esa es la base.
// La app publicada conserva `_envios` sin entenderlo.
const ENVIOS_RECORDADOS=20;
let _enviosInciertos=[];
// Con la señal mala se juntan muchos; solo uno pudo llegar, y suele ser de los
// primeros o de los últimos.
function puntas(lista,n){return lista.length>2*n?lista.slice(0,n).concat(lista.slice(-n)):lista;}
// Un envío solo puede quedar escrito sobre la versión de la que salió.
function enviosDeBase(b,envios){
  const rev=(revSync(b&&b.data)||0)+1;
  return (Array.isArray(envios)?envios:[]).filter(e=>objetoSync(e)&&e.uid===(b&&b.owner)&&objetoSync(e.data)&&e.data._rev===rev);
}
function cargarBaseDelDisco(){
  _baseDisco=leerBaseDelDisco();
  _enviosInciertos=_baseDisco?enviosDeBase(_baseDisco,_baseDisco.envios):[];
}
cargarBaseDelDisco();
// Lo que se va a subir. Un reintento de lo mismo sobre la misma versión es el
// mismo envío: así una racha sin señal no desplaza al que sí pudo llegar.
function prepararEnvio(uid,base){
  const _rev=(revSync(base)||0)+1,datos=clonarSync(sinRevSync(S));
  const antes=_enviosInciertos.find(e=>e.uid===uid&&e.data._rev===_rev&&igualSync(sinRevSync(e.data),datos));
  if(antes)return antes.data;
  const previos=base&&Array.isArray(base._envios)?base._envios:[];
  return {...datos,_rev,_envios:[...previos,Date.now().toString(36)+Math.random().toString(36).slice(2,8)].slice(-ENVIOS_RECORDADOS)};
}
function anotarEnvioIncierto(uid,data){
  // Sin red no salió del teléfono.
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
  _enviosInciertos=puntas([..._enviosInciertos.filter(e=>e.uid===uid&&e.data!==data),{uid,data}],6);
  // Al disco solo si S quedó guardada tal cual: junto a una S sin esos cambios,
  // al reabrir se leería que se borraron acá.
  // Se compara el contenido: lo adoptado de otra pestaña queda normalizado acá y no en el disco.
  try{const disco=localStorage.getItem(STORAGE_KEY);if(disco===JSON.stringify(S)||igualSync(localNormalizadoSync(JSON.parse(disco)),S))escribirBaseEnDisco();}catch(e){}
}
// `true` si la nube es justo el envío propio: no hay nada ajeno que juntar.
function reconocerEnvioPropio(uid,cloud){
  const suyos=Array.isArray(cloud&&cloud._envios)?cloud._envios:[];
  const id=e=>e.data._envios?.[e.data._envios.length-1];
  const mio=_enviosInciertos.find(e=>e.uid===uid&&suyos.includes(id(e)));
  // Si la nube sigue en la versión de la que salieron, todavía pueden llegar.
  const rev=revSync(cloud)||0;
  _enviosInciertos=mio?[]:_enviosInciertos.filter(e=>e.uid===uid&&e.data._rev>rev);
  if(!mio)return false;
  guardarBaseSync(uid,mio.data);
  return mio.data._rev===cloud._rev;
}
// Lo de este dispositivo también: una nota recién anotada no trae los campos que
// normalize() completa (fecha, hora…), así que frente a la base normalizada
// parecía editada, y borrarla en otro dispositivo no servía: volvía a aparecer.
function localNormalizadoSync(local){return normalize({...freshState(),...clonarSync(local)});}
// Al entrar con la caché de la misma cuenta. `nube` ya viene normalizada;
// `crudo` es la fila tal como llegó, para revisar sus ids.
function reconciliarAlEntrar(uid,local,nube,crudo){
  const base=leerBaseSync(uid);
  const localSinRev=sinRevSync(local),nubeSinRev=sinRevSync(nube);
  if(igualSync(localSinRev,nubeSinRev))return {estado:nube,subir:false,sigue:true};
  // Se compara el CONTENIDO y no solo `_rev`: una pestaña con la versión
  // anterior de la app todavía abierta escribe sin subir el número.
  // La copia local quedó vacía (el navegador la borró o falló al leerla) pero
  // la base dice que hubo datos: manda la nube. Si no, la app abría el
  // onboarding y, al terminarlo, subía los ramos nuevos encima del respaldo.
  if(base&&estadoVacioSync(local)&&!estadoVacioSync(base)){_enviosInciertos=[];return {estado:nube,subir:false};}
  if(base&&igualSync(nubeSinRev,sinRevSync(base))){
    // Nadie escribió desde la última vez: lo distinto es de este dispositivo.
    return {estado:local,subir:true};
  }
  if(!base&&!idsCompletosSync(crudo)){
    // Primera vez con este código y una copia vieja con elementos sin id:
    // normalize() les inventa ids distintos en cada lado y fusionar duplicaría
    // notas. Se hace lo de antes: manda la nube.
    return {estado:nube,subir:false};
  }
  const fusion=normalize({...freshState(),...fusionarSync(baseNormalizadaSync(base),localNormalizadoSync(local),nube)});
  return {estado:fusion,subir:!igualSync(sinRevSync(fusion),nubeSinRev)};
}
function idsCompletosSync(doc){
  const idOk=x=>x&&typeof x.id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x.id);
  const lista=v=>Array.isArray(v)?v:[];
  const ramosOk=rs=>lista(rs).every(r=>idOk(r)&&lista(r.categorias).every(c=>idOk(c)&&lista(c.notas).every(idOk)));
  return objetoSync(doc)&&ramosOk(doc.ramos)&&lista(doc.historial).every(h=>idOk(h)&&ramosOk(h.ramos));
}

// Fusión de tres vías. Sin base (el primer arranque de un dispositivo con este
// código) no se sabe quién cambió qué: se suma lo que exista en cualquiera de
// las dos y, si un mismo dato difiere, manda la nube, como hacía la app antes.
// La calificación, su puntaje de origen y su marca viajan juntos.
function conciliarNotaEditadaSync(f,b,l,n){
  if(!objetoSync(f)||!objetoSync(l)||!objetoSync(n))return f;
  const calificacion=x=>({valor:x?.valor,concepto:x?.calificacionConceptual??null});
  const misma=(x,y)=>igualSync(calificacion(x),calificacion(y));
  const mismosPuntos=(x,y)=>igualSync(x?.puntos??null,y?.puntos??null);
  const mismaEdicion=(x,y)=>misma(x,y)&&mismosPuntos(x,y);
  const tl=fechaEdicionNotaValida(l.editadaEn),tn=fechaEdicionNotaValida(n.editadaEn);
  let elegida=null;
  const notaLocal=Number.isFinite(l.valor),notaNube=Number.isFinite(n.valor);
  // Crear una casilla para ponerle fecha deja valor null y una marca de
  // edición. Si en la base no había calificación, ese pendiente no borra la
  // nota que se anotó en el otro dispositivo.
  if(b?.valor==null&&notaLocal!==notaNube)elegida=notaLocal?l:n;
  else if(tl&&tn&&tl!==tn&&(!b||!mismaEdicion(l,b))&&(!b||!mismaEdicion(n,b)))elegida=tl>tn?l:n;
  const out={...f};
  if(elegida){
    out.valor=elegida.valor;
    if('calificacionConceptual' in elegida)out.calificacionConceptual=elegida.calificacionConceptual;
    else delete out.calificacionConceptual;
  }
  if('calificacionConceptual' in out&&![l,n,b].some(x=>x&&misma(x,out)))delete out.calificacionConceptual;
  const fuentes=[l,n,b].filter(x=>x&&misma(x,out));
  // La app hasta la 1.0.1 no conoce `canvasId` y lo bota al guardar. Nadie lo
  // quita a mano: mientras la nota sea la misma, vuelve (si no, Canvas la ofrece
  // otra vez como nueva).
  const conCanvas=Number.isFinite(out.valor)&&!out.canvasId&&fuentes.find(x=>x.canvasId);
  if(conCanvas)out.canvasId=conCanvas.canvasId;
  // La fusión por campos puede combinar el total de un lado y los puntos
  // del otro. Conserva una conversión completa de la calificación elegida.
  const fuentePuntos=elegida||fuentes.find(x=>mismosPuntos(x,out))||
    (b?fuentes[0]:fuentes.find(x=>x===n)||fuentes[0]);
  if(Number.isFinite(out.valor)&&fuentePuntos?.puntos)out.puntos=clonarSync(fuentePuntos.puntos);
  else delete out.puntos;
  // Una copia antigua puede omitir la marca de una edición que aún conocemos.
  const fechas=fuentes.filter(x=>mismaEdicion(x,out)).map(x=>fechaEdicionNotaValida(x.editadaEn)).filter(Boolean).sort();
  delete out.editadaEn;
  if(fechas.length)out.editadaEn=fechas[fechas.length-1];
  return out;
}
function conciliarEdicionesNotasSync(f,b,l,n,clave=''){
  if(clave==='nota')return conciliarNotaEditadaSync(f,b,l,n);
  if(Array.isArray(f)){
    const porId=a=>new Map((Array.isArray(a)?a:[]).filter(x=>objetoSync(x)&&typeof x.id==='string').map(x=>[x.id,x]));
    const B=porId(b),L=porId(l),N=porId(n);
    return f.map(x=>objetoSync(x)?conciliarEdicionesNotasSync(x,B.get(x.id),L.get(x.id),N.get(x.id),clave==='notas'||clave==='notasSueltas'?'nota':''):x);
  }
  if(!objetoSync(f))return f;
  const out={...f};
  // Corre después de los atajos de igualdad: una app anterior puede omitir
  // horario aun cuando la copia local sea idéntica a la base. [] sí es borrar.
  if(Array.isArray(f.categorias)&&((l?.horario!==undefined)!==(n?.horario!==undefined)))
    out.horario=clonarSync(l?.horario!==undefined?l.horario:n.horario);
  for(const k of ['ramos','categorias','notas','notasSueltas','historial'])if(k in f)out[k]=conciliarEdicionesNotasSync(f[k],b?.[k],l?.[k],n?.[k],k);
  return out;
}

// La misma evaluación anotada en dos dispositivos antes de que uno viera la
// nota del otro (issue #1446): cada cliente crea su nota con un id propio y,
// emparejando solo por id, la fusión guardaba las dos. Una evaluación de nota
// única quedaba con 2,0 y 5,5 (promedio 3,8) y una casilla fija mostraba la
// nota más antigua. Antes de fusionar, la nota local de esa evaluación o
// casilla toma el id de la nota de la nube; así se fusionan como una sola: la
// calificación se resuelve por fecha de edición (conciliarNotaEditadaSync) y
// los cambios independientes, como la fecha, se conservan.
// Solo se empareja lo que no puede ser dos notas: la única nota de una
// evaluación directa sin casillas, o la nota de la misma casilla. Las listas
// abiertas suman las notas de ambos lados, como siempre.
function emparejarNotasSync(base,local,nube){
  if(!objetoSync(local)||!objetoSync(nube))return {base,local};
  const lista=v=>Array.isArray(v)?v:[];
  const conId=a=>lista(a).filter(x=>objetoSync(x)&&typeof x.id==='string');
  const porId=a=>new Map(conId(a).map(x=>[x.id,x]));
  // Un ramo se busca por id en los activos y en el historial: si un dispositivo
  // archivó mientras el otro anotaba, el mismo ramo está en un lugar distinto en
  // cada copia y sus notas también hay que emparejarlas.
  const ramosDe=doc=>conId(doc.ramos).concat(conId(doc.historial).flatMap(h=>conId(h.ramos)));
  const cambios=[];   // [id ramo, id categoría, id local, id nube]
  const RN=new Map();
  for(const r of ramosDe(nube))if(!RN.has(r.id))RN.set(r.id,r);
  for(const r of ramosDe(local)){
    const r2=RN.get(r.id);if(!r2)continue;
    const CN=porId(r2.categorias);
    for(const c of conId(r.categorias)){
      const c2=CN.get(c.id);if(!c2)continue;
      const nl=conId(c.notas),nn=conId(c2.notas);
      const idsL=new Set(nl.map(x=>x.id)),idsN=new Set(nn.map(x=>x.id));
      const soloL=nl.filter(x=>!idsN.has(x.id)),soloN=nn.filter(x=>!idsL.has(x.id));
      if(!soloL.length||!soloN.length)continue;
      const casillas=[c,c2].some(x=>Number.isInteger(x.slots)&&x.slots>1);
      if(casillas){
        const enCasilla=(a,s)=>a.filter(x=>x.slot===s);
        for(const x of soloL){
          if(!Number.isInteger(x.slot))continue;
          const l=enCasilla(soloL,x.slot),n=enCasilla(soloN,x.slot);
          if(l.length===1&&n.length===1)cambios.push([r.id,c.id,x.id,n[0].id]);
        }
      }else if(c.directNota===true&&c2.directNota===true&&nl.length===1&&nn.length===1){
        cambios.push([r.id,c.id,nl[0].id,nn[0].id]);
      }
    }
  }
  if(!cambios.length)return {base,local};
  const renombrar=doc=>{
    if(!objetoSync(doc))return doc;
    const copia=clonarSync(doc),ramos=ramosDe(copia);
    for(const [rid,cid,de,a] of cambios)for(const r of ramos){
      if(r.id!==rid)continue;
      const cat=porId(r.categorias).get(cid);
      if(!cat)continue;
      const notas=conId(cat.notas);
      // En la base solo si el id de la nube no estaba ya: no se crean choques.
      if(notas.some(x=>x.id===a))continue;
      const nota=notas.find(x=>x.id===de);
      if(nota)nota.id=a;
    }
    return copia;
  };
  return {base:renombrar(base),local:renombrar(local)};
}

// El mismo ramo agregado en dos dispositivos antes de sincronizar (a la salida
// de la toma, o con el celular sin red) tiene un id distinto en cada uno, y la
// fusión dejaba los dos. Igual con la misma clase del horario o la misma toma.
// El de este dispositivo toma los ids del de la nube y se fusionan como uno
// solo. Nunca si hay dudas: solo ramos nuevos en ambos lados, únicos con ese
// nombre y universidad, y con las mismas evaluaciones (o ninguna en un lado).
function emparejarNuevosSync(base,local,nube){
  if(!objetoSync(local)||!objetoSync(nube))return {local,ids:new Map()};
  const conId=a=>(Array.isArray(a)?a:[]).filter(x=>objetoSync(x)&&typeof x.id==='string');
  const ids=new Map();
  // Pares de elementos nuevos en cada lado con la misma clave, sin repetidos.
  const pares=(b,l,n,clave)=>{
    const B=new Set(conId(b).map(x=>x.id)),L=conId(l),N=conId(n);
    const iL=new Set(L.map(x=>x.id)),iN=new Set(N.map(x=>x.id)),out=[];
    for(const x of L){
      if(B.has(x.id)||iN.has(x.id))continue;
      const k=clave(x);if(!k)continue;
      const y=N.filter(z=>clave(z)===k);
      if(y.length!==1||L.filter(z=>clave(z)===k).length!==1||B.has(y[0].id)||iL.has(y[0].id))continue;
      out.push([x,y[0]]);
    }
    return out;
  };
  const texto=v=>String(v??'').trim().toLowerCase();
  const claveRamo=r=>{const n=typeof normRamo==='function'?normRamo(String(r.nombre||'')):texto(r.nombre);return n&&JSON.stringify([n,r.origen?.tenant||'']);};
  const claveCat=c=>JSON.stringify([texto(c.nombre),Number(c.peso)||0,Number(c.slots)||1]);
  const claveBloque=b=>JSON.stringify([b.dias,b.inicio,b.fin,b.sala||'',b.tipo||'']);
  const claveToma=t=>t.fecha&&t.hora?t.fecha+' '+t.hora:'';
  const enBase=objetoSync(base)?base:{};
  for(const [x,y] of pares(enBase.tomasRamos,local.tomasRamos,nube.tomasRamos,claveToma))ids.set(x.id,y.id);
  for(const [x,y] of pares(enBase.ramos,local.ramos,nube.ramos,claveRamo)){
    const cx=conId(x.categorias),cy=conId(y.categorias),cats=pares([],cx,cy,claveCat);
    const comunes=cx.filter(c=>cy.some(d=>d.id===c.id)).length;
    if(cx.length&&cy.length&&(cx.length!==cy.length||cats.length+comunes!==cx.length))continue;
    ids.set(x.id,y.id);
    for(const [c,d] of cats)ids.set(c.id,d.id);
  }
  const NR=new Map(conId(nube.ramos).map(r=>[r.id,r])),BR=new Map(conId(enBase.ramos).map(r=>[r.id,r]));
  for(const r of conId(local.ramos)){
    const n=NR.get(ids.get(r.id)||r.id);
    if(n)for(const [x,y] of pares(BR.get(r.id)?.horario,r.horario,n.horario,claveBloque))ids.set(x.id,y.id);
  }
  if(!ids.size)return {local,ids};
  // Los ids también van en reglas, ausencias y llaves: se cambian donde estén.
  const cambiar=v=>typeof v==='string'?(ids.get(v)||v):Array.isArray(v)?v.map(cambiar)
    :objetoSync(v)?Object.fromEntries(Object.entries(v).map(([k,x])=>[ids.get(k)||k,cambiar(x)])):v;
  return {local:{...local,ramos:cambiar(local.ramos),...(local.tomasRamos?{tomasRamos:cambiar(local.tomasRamos)}:{})},ids};
}

function fusionarSync(base,local,nube){
  ({local}=emparejarNuevosSync(base,local,nube));
  if(typeof devolverSueltasEnChoque==='function')({local,nube}=devolverSueltasEnChoque(base,local,nube));
  ({base,local}=emparejarNotasSync(base,local,nube));
  ({base,local,nube}=basePorArchivarSync(base,local,nube));
  const gana=base?'local':'nube';
  const fusion=conciliarEdicionesNotasSync(fusionarValorSync(base||undefined,local,nube,gana),base,local,nube);
  // El tipo de cuenta lo puede corregir el servidor. Una copia vieja del
  // teléfono no debe devolver a estudiante una cuenta ya convertida.
  if(objetoSync(fusion)&&objetoSync(nube)&&nube.tipoCuenta==='profesor')fusion.tipoCuenta='profesor';
  const lista=ordenarHistorialSync(llevarRamosArchivadosSync(fusion,base),base,local,nube);
  if(objetoSync(lista)&&typeof separarSueltasJuntas==='function')
    [lista,...(Array.isArray(lista.historial)?lista.historial:[])].forEach(d=>{
      if(!d||!Array.isArray(d.ramos))return;
      let cambio=false;
      d.ramos=d.ramos.map(r=>{
        if(!Array.isArray(r?.notasSueltas))return r;
        const copia=clonarSync(r);separarSueltasJuntas(copia);
        if(igualSync(copia,r))return r;
        cambio=true;return copia;
      });
      if(cambio&&d!==lista&&typeof recomputeHistGpa==='function')recomputeHistGpa(d);
    });
  return lista;
}
// Archivar copia los ramos al historial con el mismo id y vacía `ramos`. Si en
// otro dispositivo, que aún no veía el archivo, se anotó una nota en uno de esos
// ramos, la fusión lo guardaba en los dos lados: el ramo volvía a Inicio como
// activo. No hay forma de desarchivar, así que un id que está en `ramos` y en
// el historial siempre es eso: la nota se lleva a la copia archivada (fusión de
// tres vías con la versión activa de la base) y el ramo sale de `ramos`.
function llevarRamosArchivadosSync(fusion,base){
  if(!objetoSync(fusion)||!Array.isArray(fusion.ramos)||!fusion.ramos.length||!Array.isArray(fusion.historial))return fusion;
  const archivados=new Map();
  for(const h of fusion.historial){
    if(!objetoSync(h)||!Array.isArray(h.ramos))continue;
    h.ramos.forEach((r,i)=>{if(objetoSync(r)&&typeof r.id==='string'&&!archivados.has(r.id))archivados.set(r.id,{h,i});});
  }
  if(!fusion.ramos.some(r=>objetoSync(r)&&archivados.has(r.id)))return fusion;
  const enBase=new Map((objetoSync(base)&&Array.isArray(base.ramos)?base.ramos:[]).filter(r=>objetoSync(r)&&typeof r.id==='string').map(r=>[r.id,r]));
  const tocados=new Set();
  fusion.ramos=fusion.ramos.filter(activo=>{
    const lugar=objetoSync(activo)&&archivados.get(activo.id);
    if(!lugar)return true;
    const b=enBase.get(activo.id),archivado=comoEnBaseSync(b,lugar.h.ramos[lugar.i]);
    // Lo que trae el archivo (nota oficial, cierre) gana si los dos lados
    // cambiaron el mismo campo; las notas nuevas de cualquiera se suman.
    const junto=fusionarValorSync(b,archivado,activo,'local');
    const queda=lugar.h.ramos[lugar.i]=conciliarEdicionesNotasSync(junto,b,archivado,activo);
    // Una pauta publicada después se completó en cada copia con ids distintos.
    if(typeof repararEvaluacionesRepetidas==='function')repararEvaluacionesRepetidas(queda);
    if(typeof juntarNotasSueltas==='function')juntarNotasSueltas(queda);
    tocados.add(lugar.h);
    return false;
  });
  for(const h of tocados){
    if(typeof recomputeHistGpa==='function')recomputeHistGpa(h);
    else if(typeof gpa==='function')h.gpa=gpa(h.ramos);
  }
  return fusion;
}
// normalize() completa los campos vacíos de las notas activas (fecha, hora…) y no
// los de las archivadas. Comparada con la base, una nota que nadie tocó parecía
// editada al archivar, y si en otro dispositivo la habían borrado, volvía.
function comoEnBaseSync(b,archivado){
  if(!objetoSync(b)||!objetoSync(archivado))return archivado;
  const vacio=v=>v==null||v===''||v===false;
  const lleno=x=>Object.fromEntries(Object.entries(x).filter(([,v])=>!vacio(v)));
  const iguales=(lb,lx)=>{
    if(!Array.isArray(lb)||!Array.isArray(lx))return lx;
    const B=new Map(lb.filter(objetoSync).map(x=>[x.id,x]));
    return lx.map(x=>objetoSync(x)&&B.has(x.id)&&igualSync(lleno(x),lleno(B.get(x.id)))?clonarSync(B.get(x.id)):x);
  };
  const cats=new Map((Array.isArray(b.categorias)?b.categorias:[]).filter(objetoSync).map(c=>[c.id,c]));
  const out={...archivado};
  if('notasSueltas' in out)out.notasSueltas=iguales(b.notasSueltas,out.notasSueltas);
  if(Array.isArray(out.categorias))out.categorias=out.categorias.map(c=>objetoSync(c)&&cats.has(c.id)?{...c,notas:iguales(cats.get(c.id).notas,c.notas)}:c);
  return out;
}
// El mismo ramo archivado en los dos lados dentro de una carpeta que ya existía: la
// base lo tiene activo, así que en la carpeta parecía nuevo en ambos y se sumaban
// sus notas, también las borradas. Se compara con la versión activa.
function basePorArchivarSync(base,local,nube){
  const lista=(d,k)=>objetoSync(d)&&Array.isArray(d[k])?d[k].filter(x=>objetoSync(x)&&typeof x.id==='string'):[];
  const activos=new Map(lista(base,'ramos').map(r=>[r.id,r])),nuevos=new Map(),ids=new Set();
  if(!activos.size)return {base,local,nube};
  for(const h of lista(base,'historial')){
    const en=d=>lista(lista(d,'historial').find(x=>x.id===h.id),'ramos').map(r=>r.id),suyos=new Set(lista(h,'ramos').map(r=>r.id)),alla=new Set(en(nube));
    const van=en(local).filter(id=>alla.has(id)&&activos.has(id)&&!suyos.has(id));
    if(van.length)nuevos.set(h.id,van.map(id=>{ids.add(id);return activos.get(id);}));
  }
  if(!ids.size)return {base,local,nube};
  const igualar=d=>({...d,historial:d.historial.map(h=>objetoSync(h)&&nuevos.has(h.id)?{...h,ramos:h.ramos.map(r=>objetoSync(r)&&ids.has(r.id)?comoEnBaseSync(activos.get(r.id),r):r)}:h)});
  return {local:igualar(local),nube:igualar(nube),
    base:{...base,historial:base.historial.map(h=>objetoSync(h)&&nuevos.has(h.id)?{...h,ramos:[...(h.ramos||[]),...nuevos.get(h.id)]}:h)}};
}
// Lo que la fusión por id deja a medias en el historial (ensayo de marzo,
// 22-12-2026):
//   · El mismo semestre archivado en dos dispositivos eran dos carpetas, cada
//     una con su id, y contaba dos veces en el promedio. Se juntan si comparten
//     ramos (son copias del mismo) o si las dos son nuevas, con la misma
//     etiqueta. Queda la de id menor para que todos lleguen a lo mismo.
//   · Lo que llega de otro dispositivo quedaba al final, y el primero del
//     historial es «tu semestre anterior» para Inicio, el armador y el Wrapped.
//   · El promedio guardado de una carpeta corregida en los dos lados.
function ordenarHistorialSync(fusion,base,local,nube){
  if(!objetoSync(fusion)||!Array.isArray(fusion.historial))return fusion;
  const lista=(d,k)=>objetoSync(d)&&Array.isArray(d[k])?d[k].filter(x=>objetoSync(x)&&typeof x.id==='string'):[];
  const porId=a=>new Map(a.map(x=>[x.id,x]));
  const enBase=porId(lista(base,'historial'));
  // De dónde sale cada copia: la base puede tenerlo activo o ya archivado.
  const ramosBase=porId(lista(base,'ramos').concat(...lista(base,'historial').map(h=>lista(h,'ramos'))));
  const ramosDe=h=>porId(lista(h,'ramos')),recalcular=new Set();
  const carpetas=[];
  for(const h of fusion.historial){
    const gemela=objetoSync(h)&&typeof h.id==='string'&&!h.manual&&carpetas.findIndex(c=>objetoSync(c)&&typeof c.id==='string'&&!c.manual&&c.label===h.label&&
      (lista(h,'ramos').some(r=>ramosDe(c).has(r.id))||(base&&!enBase.has(c.id)&&!enBase.has(h.id))));
    if(typeof gemela!=='number'||gemela<0){carpetas.push(h);continue;}
    const c=carpetas[gemela],otros=ramosDe(h),propios=ramosDe(c);
    const junta={...h,...c,id:c.id<h.id?c.id:h.id,
      ramos:(c.ramos||[]).map(r=>objetoSync(r)&&otros.has(r.id)?juntarArchivadosSync(ramosBase.get(r.id),r,otros.get(r.id)):r)
        .concat((h.ramos||[]).filter(r=>!objetoSync(r)||!propios.has(r.id)))};
    carpetas[gemela]=junta;recalcular.add(junta);
  }
  const deLocal=porId(lista(local,'historial')),deNube=porId(lista(nube,'historial'));
  for(const h of carpetas)if(objetoSync(h)&&deLocal.has(h.id)&&deNube.has(h.id)&&!igualSync(h,deLocal.get(h.id))&&!igualSync(h,deNube.get(h.id)))recalcular.add(h);
  if(typeof recomputeHistGpa==='function')recalcular.forEach(h=>{if((h.ramos||[]).length)recomputeHistGpa(h);});
  if(typeof ordenSemestre==='function'){
    // Un nombre escrito a mano no tiene período: se queda en su lugar.
    const orden=h=>{const o=objetoSync(h)?ordenSemestre(h.label):null;return Number.isFinite(o)?o:null;};
    const conPeriodo=carpetas.filter(h=>orden(h)!==null).sort((a,b)=>orden(b)-orden(a));
    fusion.historial=carpetas.map(h=>orden(h)===null?h:conPeriodo.shift());
  }else fusion.historial=carpetas;
  if(typeof sellarPeriodoRamos==='function'&&!(fusion.ramos||[]).length)sellarPeriodoRamos(fusion);
  return fusion;
}
function juntarArchivadosSync(b,x,y){
  x=comoEnBaseSync(b,x);y=comoEnBaseSync(b,y);
  const r=conciliarEdicionesNotasSync(fusionarValorSync(b,x,y,'local'),b,x,y);
  if(typeof repararEvaluacionesRepetidas==='function')repararEvaluacionesRepetidas(r);
  if(typeof juntarNotasSueltas==='function')juntarNotasSueltas(r);
  return r;
}
function fusionarValorSync(b,l,n,gana){
  if(igualSync(l,n))return l;
  if(b!==undefined&&igualSync(l,b))return n;     // solo cambió la nube
  if(b!==undefined&&igualSync(n,b))return l;     // solo cambió este dispositivo
  // Nuevo en los dos lados y vacío en uno: la fecha que se puso acá no la borra
  // la misma nota creada allá sin fecha.
  if(gana==='local'&&b===undefined&&(l==null)!==(n==null))return l==null?n:l;
  if(objetoSync(l)&&objetoSync(n))return fusionarObjetoSync(objetoSync(b)?b:{},l,n,gana);
  if(Array.isArray(l)&&Array.isArray(n)&&l.concat(n).some(x=>objetoSync(x)&&typeof x.id==='string'))
    return fusionarListaSync(Array.isArray(b)?b:[],l,n,gana);
  return gana==='local'?l:n;
}
// Listas de textos donde cada elemento es una marca suelta (una ausencia
// justificada, un ramo ya inscrito en la toma, una propuesta ya aplicada): marcar una en cada dispositivo
// son dos marcas, no un choque en que gana uno. Las demás listas de textos
// tienen orden o se eligen enteras y siguen como siempre.
const CONJUNTOS_SYNC=new Set(['ausenciasJustificadas','inscritos','propuestasAplicadas']);
function fusionarConjuntoSync(b,l,n){
  const B=new Set(Array.isArray(b)?b:[]),L=new Set(l),N=new Set(n);
  return [...new Set([...l,...n])].filter(x=>B.has(x)?L.has(x)&&N.has(x):true);
}
// Quitar una fecha no la saca del objeto: deja `fecha:null` y `fechaQuitada`. Para
// la fusión eran dos cambios del mismo dato y ganaba este dispositivo: la fecha
// que se acababa de mover en otro se perdía, y si ganaba, quedaba sin su hora, su
// sala ni su origen. Vale lo mismo que con una nota: quitarla sirve solo si el
// otro lado no la tocó, y lo que se conserva viaja junto.
const QUITABLES_SYNC=[
  ['fecha',['fecha','hora','sala'],['fecha','fechaOrigen','fechaQuitada','hora','horaOrigen','horaQuitada','sala']],
  ['hora',['hora'],['hora','horaOrigen','horaQuitada']],
];
function conservarFechaEditadaSync(b,l,n,out){
  for(const [campo,ediciones,juntos] of QUITABLES_SYNC){
    if(!b[campo]||!l[campo]===!n[campo])continue;
    const queda=l[campo]?l:n;
    if(!ediciones.some(k=>queda[k]&&queda[k]!==b[k]))continue;
    for(const k of juntos)if(k in queda)out[k]=queda[k];else delete out[k];
  }
}
function fusionarObjetoSync(b,l,n,gana){
  const out={};
  for(const k of new Set([...Object.keys(l),...Object.keys(n)])){
    if(k in l&&k in n)out[k]=CONJUNTOS_SYNC.has(k)&&Array.isArray(l[k])&&Array.isArray(n[k])
      ?fusionarConjuntoSync(b[k],l[k],n[k]):fusionarValorSync(b[k],l[k],n[k],gana);
    else if(k in l){if(!(k in b&&igualSync(l[k],b[k])))out[k]=l[k];}  // la nube lo quitó sin que acá se tocara: se va
    else if(!(k in b&&igualSync(n[k],b[k])))out[k]=n[k];
  }
  // La fecha cambió en los dos lados desde la última versión en común: viaja con
  // su hora y su origen. Como con las notas, ponerla le gana a quitarla.
  if('fecha' in b&&![[l,n],[l,b],[n,b]].some(([x,y])=>(x.fecha||null)===(y.fecha||null))){
    const g=!l.fecha?n:!n.fecha||gana==='local'?l:n;
    for(const k of ['fecha','fechaOrigen','fechaQuitada','hora','horaOrigen','horaQuitada'])if(k in g)out[k]=g[k];else delete out[k];
  }
  conservarFechaEditadaSync(b,l,n,out);
  if(Array.isArray(l.categorias)&&Array.isArray(n.categorias)&&(l.pautaSugerida||n.pautaSugerida||b.pautaSugerida))
    conciliarPautaSugeridaSync(b,l,n,out,gana);
  return out;
}

// Una aceptación y otra pauta agregadas sobre la misma base vacía no son
// evaluaciones independientes: unirlas daría dos pautas que suman 200%.
function conciliarPautaSugeridaSync(b,l,n,out,gana){
  const desc=Math.max(b.pautaSugerida?.descartada||0,l.pautaSugerida?.descartada||0,n.pautaSugerida?.descartada||0);
  const descAnterior=Math.max(b.pautaSugerida?.descartadaAnterior||0,l.pautaSugerida?.descartadaAnterior||0,n.pautaSugerida?.descartadaAnterior||0);
  const firma=r=>JSON.stringify([firmaPautaSugerida(r),catsDePauta(r.categorias).map(c=>c.id)]);
  const local=firma(l),nube=firma(n),base=firma(b);
  const contextoCambiado=r=>{
    const a=r.pautaSugerida?.aceptada;
    return a&&a.firma!==b.pautaSugerida?.aceptada?.firma&&
      (seccionReporte(out)!==a.seccion||(out.periodo&&out.periodo!==a.periodo));
  };
  const contextoLocal=contextoCambiado(l),contextoNube=contextoCambiado(n);
  const conflicto=local!==nube&&local!==base&&nube!==base&&
    (b.pautaSugerida?.aceptada||l.pautaSugerida?.aceptada||n.pautaSugerida?.aceptada);
  if(conflicto||contextoLocal||contextoNube){
    const sugeridaLocal=pautaSugeridaIntacta(l),sugeridaNube=pautaSugeridaIntacta(n);
    let elegida=gana==='local'?l:n;
    if(contextoLocal&&contextoNube)elegida=b;
    else if(contextoLocal)elegida=n;
    else if(contextoNube)elegida=l;
    else if(sugeridaLocal!==sugeridaNube)elegida=sugeridaLocal?n:l;
    const porId=new Map(out.categorias.map(c=>[c.id,c]));
    const usadas=new Set((elegida.categorias||[]).map(c=>c.id));
    const conservadas=(elegida.categorias||[]).map(c=>{
      const fusionada=porId.get(c.id);
      if(!fusionada)return c;
      const resultado={...c,notas:fusionada.notas};
      for(const campo of ['fecha','hora','sala','fechaOrigen','horaOrigen','fechaQuitada','horaQuitada']){
        if(campo in fusionada)resultado[campo]=fusionada[campo];
        else delete resultado[campo];
      }
      return resultado;
    });
    for(const c of out.categorias){
      if(!usadas.has(c.id)&&c.notas?.length)conservadas.push({...c,peso:0,fueraDePauta:true});
    }
    out.categorias=conservadas;
    for(const campo of ['gates','pautaHuella','consensoRespaldos','consensoAportado','seccionAportada','confirmacionAportada','pautaSugerida']){
      if(campo in elegida)out[campo]=elegida[campo];
      else delete out[campo];
    }
  }
  if(desc)out.pautaSugerida={...out.pautaSugerida,descartada:desc};
  if(descAnterior)out.pautaSugerida={...out.pautaSugerida,descartadaAnterior:descAnterior};
}
// Ramos, categorías, notas y semestres archivados se emparejan por id. El
// orden es el de este dispositivo; lo que llegó de otro va al final.
function fusionarListaSync(b,l,n,gana){
  const porId=a=>new Map(a.filter(x=>objetoSync(x)&&typeof x.id==='string').map(x=>[x.id,x]));
  const B=porId(b),N=porId(n),vistos=new Set(),out=[];
  for(const x of l){
    if(!objetoSync(x)||typeof x.id!=='string'){out.push(x);continue;}
    vistos.add(x.id);
    if(N.has(x.id))out.push(fusionarValorSync(B.get(x.id),x,N.get(x.id),gana));
    else if(!(B.has(x.id)&&igualSync(x,B.get(x.id))))out.push(x);   // nuevo acá, o editado acá aunque allá se borró
  }
  for(const y of n){
    if(!objetoSync(y)||typeof y.id!=='string'||vistos.has(y.id))continue;
    if(!(B.has(y.id)&&igualSync(y,B.get(y.id))))out.push(y);         // nuevo en otro dispositivo
  }
  return out;
}
