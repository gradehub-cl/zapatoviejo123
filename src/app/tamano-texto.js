// ─── TAMAÑO DEL TEXTO DEL IPHONE (Dynamic Type) ──────────────────────────────
// En Ajustes → Pantalla y brillo → Tamaño del texto (y en Accesibilidad) cada
// persona elige qué tan grande lee. Las apps nativas lo respetan; la nuestra,
// con la raíz en px, lo ignoraba (informe web, mejora 20; HIG «Typography» y
// «Accessibility → Text size»: «support Dynamic Type»).
//
// Cómo: Safari expone esa preferencia en la fuente `-apple-system-body`
// (17 pt con el tamaño por defecto). Se mide una vez y se escala la raíz en esa
// proporción. Con el tamaño por defecto la proporción es 1: la app se ve
// exactamente igual que hoy. Todo lo que mide en rem crece con ella.
//
// Topes: hasta 1,35× (el tamaño más grande sin «Tamaños más grandes» de
// Accesibilidad). Más allá, las pantallas con números y casillas lado a lado
// se rompen; queda como decisión de diseño para Lucas (ver la PR). Y no baja de
// 14 pt, para que nada quede ilegible.
//
// Solo en la app del iPhone. Fuera de Safari `-apple-system-body` no existe y
// la proporción queda en 1 (Android, la web).
//
// Conflicto con la regla «usa --font-ui»: no cambia la familia, solo el tamaño.
const TEXTO_IOS_PT=17,TEXTO_ESCALA_MAX=1.35,TEXTO_ESCALA_MIN=14/17;
function escalaTextoSistema(){
  try{
    if(typeof CSS==='undefined'||!CSS.supports||!CSS.supports('font','-apple-system-body'))return 1;
    const m=document.createElement('span');
    m.setAttribute('aria-hidden','true');
    m.style.cssText='position:absolute;visibility:hidden;pointer-events:none;font:-apple-system-body';
    m.textContent='x';
    document.body.appendChild(m);
    const px=parseFloat(getComputedStyle(m).fontSize)||0;
    m.remove();
    if(!(px>0))return 1;
    return Math.round(Math.min(TEXTO_ESCALA_MAX,Math.max(TEXTO_ESCALA_MIN,px/TEXTO_IOS_PT))*100)/100;
  }catch(e){return 1;}
}
let _escalaTextoAplicada=1;
function aplicarTamanoTexto(){
  if(!enAppIOS())return;
  const e=escalaTextoSistema();
  if(e===_escalaTextoAplicada)return;
  _escalaTextoAplicada=e;
  const raiz=document.documentElement;
  // La misma raíz de styles.css (html{font-size:clamp(...)}), multiplicada.
  if(e===1)raiz.style.removeProperty('font-size');
  else raiz.style.fontSize=`calc(${e} * clamp(16px, 12.57px + 0.4464vw, 19px))`;
}
if(typeof document!=='undefined'&&document.addEventListener){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',aplicarTamanoTexto,{once:true});
  else aplicarTamanoTexto();
  // Se cambia en Ajustes con la app en segundo plano: se revisa al volver.
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')aplicarTamanoTexto();});
}
