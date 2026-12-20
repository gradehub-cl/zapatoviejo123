// ─── BOLETA DEL STAND (ferias novatas, marzo 2027) ──────────────────────────
//
// Lucas (2026-12-20): en el stand, quien crea su cuenta se lleva impresa una
// boleta con los ramos de su semestre y, por ramo, la meta para llegar al
// examen necesitando solo un 1,0. El QR del pendón abre gradehub.cl/?stand=<feria>;
// desde ahí, y por 12 horas, Inicio muestra un número de 4 cifras que la
// persona le dice a quien atiende. El stand (Admin › Stand, profesor.js) busca
// ese número e imprime.
//
// Lo que viaja al servidor es lo justo para imprimir: nombre de pila con la
// inicial del apellido, universidad, carrera y los ramos con sus créditos y
// metas. Nada de correo ni de notas. Si hay premio lo decide el servidor, y la
// persona se entera al ver su boleta.
//
// La meta se calcula con el motor de siempre (ramoAvg y notaAprobadaRamo,
// con compuertas y reglas del programa) sobre una copia del ramo: el examen
// en la nota mínima y todo lo pendiente en una misma nota, de décima en
// décima desde abajo. Se queda la primera que aprueba, así que nunca muestra
// una nota menor de la que hace falta (regla de Lucas, 2026-12-03).
const CLAVE_STAND='gh_stand_feria';
const RE_FERIA_STAND=/^[a-z0-9-]{1,40}$/;
const feriaStandValida=v=>(String(v||'feria').trim().toLowerCase().match(RE_FERIA_STAND)||[null])[0];
function guardarFeriaStand(valor,ahora=Date.now()){
  const feria=feriaStandValida(valor);if(!feria)return null;
  try{localStorage.setItem(CLAVE_STAND,JSON.stringify({feria,t:ahora}));}catch(e){}
  return feria;
}
// Desde la web: ?stand=bienvenida-uc. En la app, el enlace universal lo entrega
// a contextoEnlaceUniversal (enlaces-universales.js), que llama a guardarFeriaStand.
(function capturarStandDelLink(){
  try{
    if(typeof location==='undefined'||!location.search)return;
    const p=new URLSearchParams(location.search);
    if(p.has('stand'))guardarFeriaStand(p.get('stand'));
  }catch(e){}
})();
const feriaStandGuardada=()=>{try{return JSON.parse(localStorage.getItem(CLAVE_STAND));}catch(e){return null;}};
// La tarjeta y el cálculo de las metas viven en hojas.js (src/hojas/boleta-stand.js).
// Inicio los pide solo si la persona llegó por el QR del stand.
