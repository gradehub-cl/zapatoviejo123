// ─── VELOCIDAD REAL (Web Vitals propios) ─────────────────────────────────────
// CrUX (los datos públicos de Chrome) no ve iPhones ni la app, que son la
// mayoría de quienes usan GradeHub. Esto mide en el teléfono de cada persona
// cuánto tarda en aparecer lo principal (LCP), cuánto tarda la app en responder
// a un toque (INP, la peor interacción de la visita) y cuánto salta la página
// (CLS, solo Chrome/Android). Safari mide LCP e INP desde la 26.2.
//
// Se manda UN evento por visita, al esconderse la página, por el mismo camino
// y con el mismo permiso que el resto de la analítica (track/PostHog). Solo
// números, la plataforma y qué botón fue el más lento: nada del usuario. Sin librería externa.
// Metas: LCP ≤ 2500 ms, INP ≤ 200 ms, CLS ≤ 0,1 (web.dev).
const _velocidad={lcp:null,inp:0,interacciones:0,cls:0,enviado:false};
function plataformaVelocidad(){
  try{
    if(typeof enAppNativa==='function'&&enAppNativa())
      return window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==='android'?'app-android':'app-ios';
    const tactil=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches;
    return tactil?'web-movil':'web-escritorio';
  }catch(e){return 'desconocida';}
}
function observarVelocidad(tipo,f,extra){
  try{
    if(typeof PerformanceObserver==='undefined')return false;
    const tipos=PerformanceObserver.supportedEntryTypes||[];
    if(!tipos.includes(tipo))return false;
    new PerformanceObserver(lista=>{try{lista.getEntries().forEach(f);}catch(e){}})
      .observe(Object.assign({type:tipo,buffered:true},extra||{}));
    return true;
  }catch(e){return false;}
}
// Qué se tocó en la interacción más lenta: la pestaña y el nombre de la función
// que atiende el botón (data-accion), que están escritos en el código. Nunca el
// texto, el id ni los argumentos, que pueden nombrar un ramo. Si el botón no lleva
// data-accion, la primera clase de su CSS, que también está escrita en el código.
function dondeFueElToque(nodo){
  try{
    const accion=nodo&&nodo.closest&&nodo.closest('[data-accion]');
    const boton=accion||nodo&&nodo.closest&&nodo.closest('button,a,input,select,summary,[class]');
    const n=accion?String(accion.getAttribute('data-accion')||''):boton&&boton.classList&&boton.classList[0]?'.'+boton.classList[0]:'';
    const pantalla=document.getElementById('screen-ramo')?.classList.contains('active')?'ramo':typeof currentTab==='string'?currentTab:'';
    return pantalla+'/'+(/^\.?[\w$-]{1,60}$/.test(n)?n:'otro');
  }catch(e){return null;}
}
function resumenVelocidad(){
  const r={plataforma:plataformaVelocidad()};
  if(_velocidad.lcp!=null)r.lcp_ms=Math.round(_velocidad.lcp);
  if(_velocidad.interacciones)r.inp_ms=Math.round(_velocidad.inp);
  if(_velocidad.inpEn)r.inp_en=_velocidad.inpEn;
  // En qué se fue: esperando a que el teléfono se desocupara, o trabajando.
  if(_velocidad.inpPartes)[r.inp_espera,r.inp_trabajo]=_velocidad.inpPartes;
  if(_velocidad.soportaCls)r.cls=Math.round(_velocidad.cls*1000)/1000;
  r.interacciones=_velocidad.interacciones;
  // Cuánto esperó el HTML: casi cero si abrió con la copia guardada (sw.js).
  try{r.html_ms=Math.round(performance.getEntriesByType('navigation')[0].responseStart);}catch(e){}
  try{r.memoria_gb=navigator.deviceMemory||null;}catch(e){}
  return r;
}
function enviarVelocidad(){
  if(_velocidad.enviado)return;
  const r=resumenVelocidad();
  if(r.lcp_ms==null&&r.inp_ms==null)return;
  _velocidad.enviado=true;
  try{
    if(typeof analiticaPermitida==='function'&&!analiticaPermitida())return;
    // sendBeacon: la página se está escondiendo y un fetch normal se corta.
    if(typeof conAnaliticaPropia==='function')
      conAnaliticaPropia(ph=>ph.capture('web_vitals',r,{transport:'sendBeacon'}));
  }catch(e){}
}
(function iniciarMedicionVelocidad(){
  if(typeof window==='undefined'||typeof document==='undefined'||typeof document.addEventListener!=='function')return;
  // LCP: el último candidato antes del primer toque o de que se esconda. Una
  // pestaña abierta de fondo pinta recién cuando la miran: hasta el 2026-12-22
  // eso contaba como minutos de carga (uno de cada seis en computador).
  let visibleHasta=document.visibilityState==='hidden'?0:Infinity;
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden')try{visibleHasta=Math.min(visibleHasta,performance.now());}catch(e){}
  },true);
  observarVelocidad('largest-contentful-paint',e=>{const t=e.renderTime||e.startTime;if(t<visibleHasta)_velocidad.lcp=t;});
  // INP aproximado: la interacción más lenta (duración del evento con
  // interactionId, que agrupa tap = pointerdown+pointerup+click).
  const porInteraccion=new Map();
  // Casi todo toque redibuja, y si el botón ya no existe el navegador no dice cuál
  // era (dos de cada tres visitas llegaban como «otro»): se anota al tocarlo.
  let toques=[];
  ['pointerdown','keydown'].forEach(t=>document.addEventListener(t,e=>{toques=[...toques.slice(-4),[e.timeStamp,dondeFueElToque(e.target)]];},{capture:true,passive:true}));
  observarVelocidad('event',e=>{
    if(!e.interactionId)return;
    const antes=porInteraccion.get(e.interactionId)||0;
    if(e.duration>antes){
      if(!antes)_velocidad.interacciones++;
      porInteraccion.set(e.interactionId,e.duration);
      if(e.duration>_velocidad.inp){
        _velocidad.inp=e.duration;
        // El click llega después del pointerdown del mismo toque: vale el último.
        _velocidad.inpEn=(toques.filter(t=>t[0]<=e.startTime+1).pop()||[])[1]||dondeFueElToque(e.target);
        _velocidad.inpPartes=[e.processingStart-e.startTime,e.processingEnd-e.processingStart].map(Math.round);
      }
    }
  },{durationThreshold:16});
  // CLS con ventanas de sesión (máx. 5 s, cortes de 1 s), como web.dev.
  let ventana=0,primero=0,ultimo=0;
  _velocidad.soportaCls=observarVelocidad('layout-shift',e=>{
    if(e.hadRecentInput)return;
    if(ventana&&e.startTime-ultimo<1000&&e.startTime-primero<5000)ventana+=e.value;
    else{ventana=e.value;primero=e.startTime;}
    ultimo=e.startTime;
    if(ventana>_velocidad.cls)_velocidad.cls=ventana;
  });
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')enviarVelocidad();});
  window.addEventListener('pagehide',enviarVelocidad);
})();
