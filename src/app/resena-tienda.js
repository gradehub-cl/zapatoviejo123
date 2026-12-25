// ─── PEDIR LA RESEÑA EN LA TIENDA (solo app; Lucas, 2026-12-23) ──────────────
// Una reseña se pide con la tarjeta del sistema (StoreKit en iPhone, In-App
// Review en Android) y nada más: sin preguntar antes «¿te gusta la app?», sin
// premio y sin mirar si las notas son buenas o malas, porque Apple y Google
// prohíben elegir a quién se le pide según lo contento que esté.
//
// El momento (Lucas, 2026-12-23): al cerrar el Wrapped después de verlo entero,
// que es cuando el semestre ya terminó. El resto del año, después de anotar una
// nota; y siempre al archivar. En los tres casos, recién cuando la persona está
// de vuelta en Inicio, sin hojas abiertas y sin tocar nada por unos segundos (HIG
// Ratings and reviews: en una pausa, nunca al abrir ni en medio de una tarea).
//
// Mientras el Wrapped esté abierto y no lo haya visto, anotar una nota no gasta
// el turno: se guarda para ese momento, que llega apenas complete sus notas.
//
// Ninguna tienda dice si la tarjeta salió ni qué se respondió. El tope de cada
// una puede cambiar, así que va además uno propio en este teléfono.
const RESENA_KEY='gradehub_resena_pedida';
const RESENA_DIAS_ENTRE=122; // a lo más 3 en 365 días, lo mismo que permite Apple
const RESENA_DIAS_DE_USO=7,RESENA_NOTAS_MIN=5,RESENA_ESPERA_MS=10*60*1000;
// Tras una nota, 1 de cada 3 vuelve a tocar algo antes de 4 s (sigue anotando).
// Tras el Wrapped no queda tarea que cortar: basta que termine de cerrarse.
const RESENA_CALMA_MS=4000,RESENA_CALMA_WRAPPED_MS=2000;
let _resena=null,_resenaUltimoToque=0;

// Los binarios anteriores no traen el plugin: ahí no pasa nada.
function pluginResena(){return enAppNativa()&&window.Capacitor?.Plugins?.GradeHubResena||null;}
function notasAnotadas(estado){
  return [...(estado.ramos||[]),...(estado.historial||[]).flatMap(h=>h&&h.ramos||[])]
    .reduce((t,r)=>t+(r.categorias||[]).reduce((s,c)=>s+(c.notas||[]).filter(n=>n&&Number.isFinite(n.valor)).length,0),0);
}
// Función pura: `primerDia` y `ultima` son fechas ISO locales, o null.
function correspondePedirResena({notas,primerDia,ultima,hoy}){
  const dias=desde=>{const a=fechaLocalDesdeISO(desde),b=fechaLocalDesdeISO(hoy);return a&&b?Math.round((b-a)/864e5):null;};
  const deUso=dias(primerDia),desdeUltima=dias(ultima);
  return notas>=RESENA_NOTAS_MIN&&deUso!==null&&deUso>=RESENA_DIAS_DE_USO
    &&(!ultima||(desdeUltima!==null&&desdeUltima>=RESENA_DIAS_ENTRE));
}
function leTocaResena(){
  return !!pluginResena()&&!!S.onboardingDone&&!esCuentaProfesor()&&correspondePedirResena({
    notas:notasAnotadas(S),primerDia:lsLeer(claveVisitaInstalar()),ultima:lsLeer(RESENA_KEY),hoy:isoFechaLocal(new Date())});
}
function guardadaParaElWrapped(){
  return wrappedEnEsteDispositivo()&&wrappedDisponible()&&!!ramosWrapped()&&!cierreVisto(WRAPPED_PERIODO);
}
function pausaEnInicio(ahora=Date.now(),calma=RESENA_CALMA_MS){
  return document.visibilityState==='visible'&&currentTab==='home'
    // Las pestañas no llevan .active: solo estas pantallas, que tapan a Inicio.
    &&!document.querySelector('#screen-ramo.active,#screen-auth.active,#screen-reset.active,#screen-onboard.active')
    &&!capaAbiertaNativa()&&!document.querySelector('dialog[open],#bienvenida')
    &&!document.documentElement.classList.contains('nativa-teclado')
    &&ahora-_resenaUltimoToque>=calma;
}
// `momento`: 'nota', 'archivo' o 'wrapped'. Se llama al terminar la acción.
function momentoResena(momento){
  if(_resena||!leTocaResena()||(momento==='nota'&&guardadaParaElWrapped()))return;
  const calma=momento==='wrapped'?RESENA_CALMA_WRAPPED_MS:RESENA_CALMA_MS;
  _resenaUltimoToque=Date.now();
  const limite=_resenaUltimoToque+RESENA_ESPERA_MS;
  _resena=setInterval(()=>{
    const ahora=Date.now();
    if(ahora<=limite&&!pausaEnInicio(ahora,calma))return;
    clearInterval(_resena);_resena=null;
    // Se revisa de nuevo: en la espera pudo cambiar la cuenta.
    if(ahora>limite||!leTocaResena())return;
    // Se anota antes de pedirla: si el teléfono falla, no se insiste.
    lsEscribir(RESENA_KEY,isoFechaLocal(new Date()));
    track('resena_pedida',{momento});
    try{Promise.resolve(pluginResena().pedir()).catch(()=>{});}catch(e){}
  },1000);
}
// Volver a la app también cuenta como toque: la tarjeta no sale apenas se abre.
if(typeof document!=='undefined'&&document.addEventListener&&enAppNativa())
  ['pointerdown','scroll','visibilitychange'].forEach(t=>document.addEventListener(t,()=>{_resenaUltimoToque=Date.now();},{capture:true,passive:true}));
