// ─── VARIAS PESTAÑAS ─────────────────────────────────────────────────────────
// Dos pestañas (o la web y la app instalada en el computador) comparten
// localStorage pero cada una tiene su propio S en memoria. Antes, la que tenía
// S viejo lo escribía entero al guardar y borraba del disco lo que la otra
// acababa de anotar. Con sesión la nube lo recuperaba después (escritura
// condicional, issue #579); sin sesión se perdía, y en todo caso la pestaña
// vieja seguía mostrando datos que ya no eran.
//
// Ahora: cuando otra pestaña escribe, el navegador avisa con `storage` (solo a
// las demás, nunca a la que escribió). Esta pestaña fusiona en tres vías,
// igual que con la nube: la BASE es lo que había en el disco antes de esa
// escritura (`oldValue`), lo local es S y lo ajeno es el disco. Nada que una
// pestaña agregó se pierde; lo que una borró se va solo si la otra no lo tocó.
//
// Si justo hay un modal abierto o un campo con el cursor, adoptar ahora
// cambiaría el estado debajo del formulario: se espera. Si en esa espera esta
// pestaña guarda, save() escribe la fusión en el disco (así no pisa lo ajeno)
// y S se pone al día cuando sea seguro.
//
// Solo dentro de la misma cuenta: si otra pestaña entró con otra cuenta o
// cerró sesión, el disco ya es de otro y no se mezcla (eso lo maneja el
// aislamiento de caché, como siempre).
let _ajenoPestana=null;   // {base:texto} mientras haya una escritura ajena sin integrar
let _adopcionPestana=null;
function duenoPestana(){
  try{return typeof currentUser!=='undefined'&&currentUser?currentUser.id:null;}catch(e){return null;}
}
function mismaCuentaPestana(){
  return (getCacheOwner()||null)===(duenoPestana()||null);
}
function leerJsonPestana(texto){
  try{const v=JSON.parse(texto);return v&&typeof v==='object'&&!Array.isArray(v)?v:null;}catch(e){return null;}
}
// Estado que resulta de sumar lo ajeno a S, o null si no hay nada que sumar.
function fusionPestanas(){
  if(!_ajenoPestana||typeof fusionarSync!=='function')return null;
  let disco;try{disco=localStorage.getItem(STORAGE_KEY);}catch(e){return null;}
  const ajeno=leerJsonPestana(disco);
  if(!ajeno)return null;
  const base=leerJsonPestana(_ajenoPestana.base);
  const completo=x=>normalize({...freshState(),...JSON.parse(JSON.stringify(x))});
  return completo(fusionarSync(base?completo(base):null,S,completo(ajeno)));
}
// La llama save() justo antes de escribir: lo que se escribe ya trae lo ajeno.
// S queda como está (puede haber un formulario sobre sus objetos) y pasa a ser
// la base de la próxima fusión: lo que cambie desde acá es de esta pestaña.
function estadoParaDiscoPestana(){
  if(!_ajenoPestana)return S;
  if(!mismaCuentaPestana()){_ajenoPestana=null;return S;}
  const fusion=fusionPestanas();
  if(!fusion)return S;
  _ajenoPestana={base:JSON.stringify(S)};
  programarAdopcionPestana(0);
  return fusion;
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
  _adopcionPestana=setTimeout(adoptarPestana,espera);
}
function adoptarPestana(){
  _adopcionPestana=null;
  if(!_ajenoPestana)return false;
  if(!mismaCuentaPestana()){_ajenoPestana=null;return false;}
  if(!seguroAdoptarPestana()){programarAdopcionPestana(1500);return false;}
  const fusion=fusionPestanas();
  _ajenoPestana=null;
  if(!fusion)return false;
  const antes=JSON.stringify(S);
  S=fusion;
  let disco=null;try{disco=localStorage.getItem(STORAGE_KEY);}catch(e){}
  const texto=JSON.stringify(S);
  // Si esta pestaña tenía algo que el disco no, se escribe (la otra lo suma
  // con el mismo mecanismo). Si no, no se escribe nada: así no rebotan.
  if(texto!==disco){try{localStorage.setItem(STORAGE_KEY,texto);}catch(e){}}
  if(texto!==antes&&typeof repintarTrasFusion==='function')repintarTrasFusion();
  return true;
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('storage',e=>{
    try{
      if(e.key!==STORAGE_KEY||e.newValue==null)return;
      if(e.storageArea&&typeof localStorage!=='undefined'&&e.storageArea!==localStorage)return;
      // Varias escrituras seguidas: la base es la de antes de la primera.
      if(!_ajenoPestana)_ajenoPestana={base:e.oldValue};
      programarAdopcionPestana(0);
    }catch(err){}
  });
}
