// ─── VARIAS PESTAÑAS ─────────────────────────────────────────────────────────
// Dos pestañas (o la web y la app instalada en el computador) comparten
// localStorage, pero cada una tiene su propio S en memoria. Antes, la que
// tenía S viejo lo escribía entero al guardar y borraba del disco lo que la
// otra acababa de anotar. Con sesión la nube lo recuperaba después (escritura
// condicional, issue #579); sin sesión se perdía, y la pestaña vieja seguía
// mostrando datos que ya no eran.
//
// Cómo se evita, sin arriesgar nada que antes no se perdiera:
// · Cada escritura de S que pasa por escribirEstadoEnDisco() deja al lado una
//   FIRMA (PESTANA_FIRMA_KEY, clave aparte; gradehub_v1 no cambia): la huella
//   de lo escrito, la huella de lo que había antes, las de las escrituras
//   anteriores a esa (linaje) y el dueño de la caché. La
//   firma dice «esto ya incluye lo que había en el disco».
// · Las otras pestañas reciben `storage` por cada escritura, en orden. Si toda
//   la cadena de escrituras desde lo último que esta pestaña escribió o adoptó
//   viene firmada, se fusiona en tres vías con fusionarSync, igual que con la
//   nube: lo agregado en cualquier lado se queda; lo que un lado borró se va
//   solo si el otro no lo tocó.
// · Si algún eslabón no viene firmado (una pestaña con el código anterior, un
//   cambio de cuenta, una escritura de la nube al entrar), no se adopta nada:
//   queda exactamente como antes de este cambio. Una escritura sin firma no
//   puede borrarle nada a esta pestaña.
// · Con un modal abierto o un campo con el cursor no se cambia S debajo del
//   formulario: se espera. Si en la espera esta pestaña guarda, escribe la
//   fusión (así no pisa lo ajeno) y S se pone al día cuando sea seguro.
const PESTANA_FIRMA_KEY='gradehub_v1_pestana';
let _ultimoPestana=null;  // texto del disco con el que esta pestaña está al día
let _basePestana=null;    // ancestro común de S y de ese texto
let _cadenaPestana=[];    // escrituras ajenas recibidas: {antes,despues,firmada}
let _adopcionPestana=null;
// El objeto S del que valen esa base y ese texto. Si alguien reemplaza S entero
// (cerrar sesión, entrar sin red, la nube al entrar, cambiar de cuenta), el S
// nuevo ya no sale de la base: hasta la próxima escritura propia, esta pestaña
// ni firma ni adopta. Es lo de siempre, y no le borra nada a nadie.
let _sPestana=null;
function huellaPestana(t){
  if(t==null)return null;
  let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;
  return (h>>>0).toString(36)+'.'+t.length.toString(36);
}
function leerJsonPestana(texto){
  try{const v=JSON.parse(texto);return v&&typeof v==='object'&&!Array.isArray(v)?v:null;}catch(e){return null;}
}
function completoPestana(x){return normalize({...freshState(),...JSON.parse(JSON.stringify(x))});}
// La copia con que arrancó esta pestaña (loadData).
// Una copia antigua con elementos sin id no sirve de base: normalize() les
// inventa ids distintos en cada pestaña y fusionar duplicaría ramos (igual
// que en la nube, idsCompletosSync). Copia propia: esto corre al cargar
// app.js, antes de que exista app-session.js.
function idsOkPestana(texto){
  const doc=leerJsonPestana(texto);
  const idOk=x=>x&&typeof x.id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x.id);
  const lista=v=>Array.isArray(v)?v:[];
  const ramosOk=rs=>lista(rs).every(r=>idOk(r)&&lista(r.categorias).every(c=>idOk(c)&&lista(c.notas).every(idOk)));
  return !!doc&&ramosOk(doc.ramos)&&lista(doc.historial).every(h=>idOk(h)&&ramosOk(h.ramos));
}
function notarDiscoPestana(texto){
  const ok=texto!=null&&idsOkPestana(String(texto));
  _ultimoPestana=_basePestana=ok?String(texto):null;_cadenaPestana=[];_sPestana=ok?S:null;
}
function alDiaPestana(){return _ultimoPestana!=null&&_sPestana===S;}
// Para quien reemplaza S por una fusión que SALE del S anterior (la nube
// fusionada con lo local): lo que trae de nuevo son cambios de verdad, y esta
// pestaña sigue al día. Nunca para un S que no sale del anterior.
function continuarPestana(anterior){if(_sPestana!=null&&_sPestana===anterior)_sPestana=S;}
// ¿El disco actual sale, escritura firmada tras escritura firmada, de lo que
// esta pestaña conoce? Devuelve el texto del disco si sí; null si no.
function discoConfiablePestana(){
  let disco;try{disco=localStorage.getItem(STORAGE_KEY);}catch(e){return null;}
  if(disco==null||!alDiaPestana())return null;
  if(disco===_ultimoPestana)return disco;
  let actual=_ultimoPestana;
  for(const e of _cadenaPestana){
    if(!e.firmada||e.antes!==actual){actual=null;break;}
    actual=e.despues;
  }
  if(actual===disco)return disco;
  // Los avisos pueden no haber llegado (las dos guardaron en el mismo instante, o
  // la otra se cerró): la firma del disco también dice de qué escrituras viene.
  return linajePestana(disco).includes(huellaPestana(_ultimoPestana))?disco:null;
}
// Huellas de las últimas escrituras de las que sale ese texto; vacío si el texto
// no está firmado o es de otra cuenta.
function linajePestana(texto){
  try{
    const f=leerJsonPestana(localStorage.getItem(PESTANA_FIRMA_KEY));
    if(!f||!f.padre||f.huella!==huellaPestana(texto)||(f.dueno||null)!==(getCacheOwner()||null))return [];
    return [f.padre,...(Array.isArray(f.linaje)?f.linaje:[])];
  }catch(e){return [];}
}
// Lo que hay que escribir para no borrar lo ajeno, y con qué firma.
function fusionDiscoPestana(){
  const disco=discoConfiablePestana();
  if(disco==null||typeof fusionarSync!=='function')return {estado:S,padre:null,ajeno:false};
  if(disco===_basePestana)return {estado:S,padre:huellaPestana(disco),ajeno:false};
  const base=leerJsonPestana(_basePestana),ajeno=leerJsonPestana(disco);
  if(!ajeno||!idsOkPestana(disco)||!idsOkPestana(_basePestana))return {estado:S,padre:null,ajeno:false};
  const fusion=completoPestana(fusionarSync(base?completoPestana(base):null,completoPestana(S),completoPestana(ajeno)));
  return {estado:fusion,padre:huellaPestana(disco),ajeno:true};
}
// Toda escritura de S de la misma cuenta pasa por acá. Devuelve el texto escrito.
function escribirEstadoEnDisco(){
  let estado=S,padre=null,ajeno=false;
  // Un error al fusionar nunca impide guardar: se escribe S, sin firma, como antes.
  try{({estado,padre,ajeno}=fusionDiscoPestana());}catch(e){estado=S;padre=null;ajeno=false;}
  // Lo ajeno nunca vacía lo que esta pestaña tiene ni la devuelve al onboarding.
  if(ajeno&&((typeof estadoVacioSync==='function'&&estadoVacioSync(estado)&&!estadoVacioSync(S))||(S.onboardingDone&&!estado.onboardingDone))){estado=S;padre=null;ajeno=false;}
  const texto=JSON.stringify(estado),huella=huellaPestana(texto);
  // Sin padre no hay linaje: esta escritura no incluye lo que había.
  const linaje=padre?[...new Set(linajePestana(localStorage.getItem(STORAGE_KEY)))].filter(h=>h!==padre&&h!==huella).slice(0,20):[];
  localStorage.setItem(STORAGE_KEY,texto);
  try{localStorage.setItem(PESTANA_FIRMA_KEY,JSON.stringify({huella,padre,linaje,dueno:getCacheOwner()||null}));}catch(e){}
  // Lo escrito es S tal cual o S más lo ajeno: desde ahora S sale de acá.
  _ultimoPestana=idsOkPestana(texto)?texto:null;_cadenaPestana=[];_sPestana=S;
  // S queda como está (puede haber un formulario sobre sus objetos). Si lo
  // escrito trae algo ajeno, S es la base de la próxima fusión y se adopta
  // cuando sea seguro.
  if(ajeno){
    _basePestana=JSON.stringify(S);programarAdopcionPestana(0);
    // En el disco todavía está la base de la otra: escribirBaseEnDisco la respeta.
    if(typeof recordarBaseAjena==='function')recordarBaseAjena();
  }
  else _basePestana=texto;
  return texto;
}
function seguroAdoptarPestana(){
  try{
    if(typeof modalAbiertoSync==='function'&&modalAbiertoSync())return false;
    if(typeof cambiosSinGuardarNav==='function'&&cambiosSinGuardarNav())return false;
    const a=document.activeElement;
    if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName||'')))return false;
  }catch(e){return false;}
  return true;
}
function programarAdopcionPestana(espera){
  clearTimeout(_adopcionPestana);
  _adopcionPestana=setTimeout(()=>adoptarPestana(),espera);
}
// `ya`: antes de juntar con la nube, que igual va a reemplazar S.
function adoptarPestana(ya){
  _adopcionPestana=null;
  if(_basePestana===_ultimoPestana&&!_cadenaPestana.length)return false;
  if(!alDiaPestana()){_cadenaPestana=[];return false;}
  const disco=discoConfiablePestana();
  if(disco==null){
    // La firma de la última escritura puede venir en el evento siguiente.
    const ultima=_cadenaPestana[_cadenaPestana.length-1];
    if(ultima&&!ultima.firmada&&!ultima.reintento){ultima.reintento=true;programarAdopcionPestana(300);}
    else _cadenaPestana=[];
    return false;
  }
  if(ya!==true&&!seguroAdoptarPestana()){programarAdopcionPestana(1500);return false;}
  const {estado,ajeno}=fusionDiscoPestana();
  if(!ajeno){
    // Solo se avanza si de verdad no hay nada ajeno. Si no se pudo fusionar
    // (app-session.js todavía cargando, ids incompletos), avanzar haría que la
    // próxima escritura propia firmara un S sin lo ajeno: la otra pestaña lo
    // leería como borrado.
    if(disco===_basePestana){_ultimoPestana=_basePestana=disco;_cadenaPestana=[];}
    else if(typeof fusionarSync!=='function')programarAdopcionPestana(300);
    else{_cadenaPestana=[];_ultimoPestana=null;}
    return false;
  }
  // Nunca deja vacía una pestaña con datos ni la devuelve al onboarding.
  if((typeof estadoVacioSync==='function'&&estadoVacioSync(estado)&&!estadoVacioSync(S))||(S.onboardingDone&&!estado.onboardingDone)){
    _cadenaPestana=[];return false;
  }
  const cambio=typeof igualSync==='function'?!igualSync(estado,S):JSON.stringify(estado)!==JSON.stringify(S);
  S=estado;_sPestana=S;
  if(typeof adoptarBaseAjena==='function')adoptarBaseAjena();
  const ajenoDisco=leerJsonPestana(disco);
  if(typeof igualSync==='function'&&ajenoDisco&&igualSync(completoPestana(ajenoDisco),S)){
    // Lo del disco ya es todo: no se reescribe (así no rebota entre pestañas).
    _ultimoPestana=_basePestana=disco;_cadenaPestana=[];
  }else{
    try{escribirEstadoEnDisco();}catch(e){}
  }
  if(cambio&&typeof repintarTrasFusion==='function')repintarTrasFusion();
  return true;
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('storage',e=>{
    try{
      if(e.storageArea&&typeof localStorage!=='undefined'&&e.storageArea!==localStorage)return;
      if(e.key===STORAGE_KEY){
        _cadenaPestana.push({antes:e.oldValue,despues:e.newValue,firmada:false});
        programarAdopcionPestana(0);
      }else if(e.key===PESTANA_FIRMA_KEY){
        const f=leerJsonPestana(e.newValue),ultima=_cadenaPestana[_cadenaPestana.length-1];
        if(f&&ultima&&!ultima.firmada&&f.padre&&f.huella===huellaPestana(ultima.despues)&&f.padre===huellaPestana(ultima.antes)&&(f.dueno||null)===(getCacheOwner()||null))
          ultima.firmada=true;
        programarAdopcionPestana(0);
      }else if(e.key==='gradehub_v1_base'){
        // La otra anotó una subida en camino o avanzó su versión de la nube sin
        // cambiar los datos. Si S ya trae lo que hay en el disco, también vale acá.
        if(_basePestana===_ultimoPestana&&alDiaPestana()&&localStorage.getItem(STORAGE_KEY)===_ultimoPestana&&typeof adoptarBaseAjena==='function')adoptarBaseAjena();
      }else if(e.key===CACHE_OWNER_KEY||e.key===null){
        // Cambió el dueño de la caché (o se vació todo): nada de lo anterior vale.
        _cadenaPestana=[];_ultimoPestana=null;
      }
    }catch(err){}
  });
}
