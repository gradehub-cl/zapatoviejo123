// CAPTCHA invisible (Cloudflare Turnstile) para crear cuenta, entrar con correo
// y recuperar la clave. LISTO PERO APAGADO (Lucas, 2026-12-15): mientras
// GH_TURNSTILE_SITEKEY esté vacía no se carga nada y todo funciona igual que
// antes.
//
// Va en un iframe a https://gradehub.cl/captcha.html y no directo en la
// página: la app iOS corre desde capacitor://localhost y Turnstile solo acepta
// dominios reales. Así la web, Android e iOS usan el mismo camino.
//
// PARA ACTIVARLO, en este orden (detalle en el PR):
//  1. Crear el widget en Cloudflare › Turnstile (modo «Invisible» o
//     «Managed», dominio gradehub.cl) y pegar acá la site key.
//  2. Publicar web + un build de iOS con la key, y esperar que casi todos
//     actualicen: la app 1.0.x no manda token.
//  3. Recién ahí: Supabase › Authentication › Attack Protection › Captcha,
//     proveedor Turnstile, con la secret key.
// Con el CAPTCHA activo en Supabase y la key vacía acá, NADIE entra con correo.
const GH_TURNSTILE_SITEKEY='';
const GH_CAPTCHA_ORIGEN='https://gradehub.cl';

let captchaMarco=null,captchaToken=null,captchaTokenEn=0,captchaEsperas=[];

function captchaActivo(){
  return /^[0-9A-Za-z_-]{10,64}$/.test(GH_TURNSTILE_SITEKEY);
}

// Se llama al mostrar la pantalla de acceso: el token se va resolviendo
// mientras la persona escribe, y al tocar el botón ya está.
function prepararCaptcha(){
  if(!captchaActivo()||captchaMarco)return;
  const boton=document.getElementById('auth-btn');
  if(!boton||!boton.parentNode)return;
  captchaMarco=document.createElement('iframe');
  captchaMarco.id='auth-captcha';
  captchaMarco.title='Verificación de seguridad';
  captchaMarco.className='auth-captcha';
  captchaMarco.hidden=true;
  captchaMarco.src=GH_CAPTCHA_ORIGEN+'/captcha.html?k='+encodeURIComponent(GH_TURNSTILE_SITEKEY);
  boton.parentNode.insertBefore(captchaMarco,boton);
}

function recibirMensajeCaptcha(e){
  if(!captchaMarco||e.origin!==GH_CAPTCHA_ORIGEN||e.source!==captchaMarco.contentWindow)return;
  const d=e.data||{};
  if(d.gh!=='captcha')return;
  // Turnstile pide tocar algo solo cuando duda: ahí el marco se muestra.
  if(d.tipo==='interactivo'){captchaMarco.hidden=false;return;}
  if(d.tipo==='token'&&typeof d.token==='string'){
    captchaMarco.hidden=true;
    captchaToken=d.token;captchaTokenEn=Date.now();
    captchaEsperas.splice(0).forEach(r=>r(tomarTokenCaptcha()));
  }
  if(d.tipo==='error'||d.tipo==='vencido'){captchaToken=null;}
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('message',recibirMensajeCaptcha);

// Cada token sirve una sola vez y vence a los 5 minutos.
function tomarTokenCaptcha(){
  const token=captchaToken&&Date.now()-captchaTokenEn<270000?captchaToken:null;
  captchaToken=null;
  if(captchaMarco&&captchaMarco.contentWindow)captchaMarco.contentWindow.postMessage({gh:'captcha',tipo:'otro'},GH_CAPTCHA_ORIGEN);
  return token;
}

// undefined si el CAPTCHA está apagado o no llegó a tiempo: Supabase decide.
async function obtenerCaptcha(){
  if(!captchaActivo())return undefined;
  prepararCaptcha();
  if(captchaToken)return tomarTokenCaptcha()||undefined;
  const token=await new Promise(resolve=>{
    captchaEsperas.push(resolve);
    setTimeout(()=>{const i=captchaEsperas.indexOf(resolve);if(i>=0){captchaEsperas.splice(i,1);resolve(null);}},12000);
  });
  return token||undefined;
}

// Suma captchaToken a las opciones de Supabase solo si hay uno.
async function opcionesConCaptcha(opciones){
  const token=await obtenerCaptcha();
  return token?{...(opciones||{}),captchaToken:token}:(opciones||{});
}
