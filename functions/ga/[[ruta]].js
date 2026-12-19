import { CuerpoDemasiadoGrande, leerBytes } from '../canvas-conexion.js';

// Google Analytics 4 servido desde nuestro dominio (informe web, mejora 21).
//
// Por qué: la CSP tenía que permitir www.googletagmanager.com en script-src y
// google-analytics.com en connect-src e img-src. Ante un XSS, esos permisos
// son una salida para mandar datos afuera (cualquiera puede crear su propia
// propiedad de GA y recibir ahí lo que robó). Pasando por /ga, la CSP vuelve a
// 'self' y esa salida se cierra. Mismo patrón que PostHog (functions/ds).
//
// Qué NO hace, a propósito:
//  - No reenvía la IP de la persona ni sus cookies: GA ve la IP de Cloudflare
//    (el país sale del borde de Cloudflare, Santiago para casi todos).
//  - No es un proxy abierto: solo gtag.js de NUESTRO id y /g/collect.
const ID_GA='G-TS791S6PDM';
const GTAG='https://www.googletagmanager.com/gtag/js?id='+ID_GA;
const COLLECT='https://region1.google-analytics.com/g/collect';
const MAX_CUERPO=64*1024;
const PLAZO_MS=8000;
const CABECERAS_QUE_PASAN=['content-type','user-agent','accept-language'];
const PARAMETROS_CAMPANA=/^(utm_(source|medium|campaign|term|content|id)|gclid|gbraid|wbraid|fbclid|ttclid|igshid)$/;
const CAMPOS_URL=new Set(['dl','dr','page_location','page_referrer','ep.page_location','ep.page_referrer']);

const vacia=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});

function urlSinDatosPrivados(valor){
  try{
    const url=new URL(valor);
    if(!['http:','https:'].includes(url.protocol)&&!(url.protocol==='capacitor:'&&url.host==='localhost'))return '';
    const ruta=url.pathname.replace(/^\/(cal|mcp)\/.*$/,'/$1');
    // Solo sobreviven los parámetros de campaña: sin ellos GA no sabe que
    // alguien llegó desde Instagram o TikTok. Todo lo demás (code, amigo,
    // tokens) se descarta.
    const campana=new URLSearchParams();
    for(const [k,v] of url.searchParams)if(PARAMETROS_CAMPANA.test(k))campana.append(k,v.slice(0,200));
    const resto=campana.toString();
    return url.protocol+'//'+url.host+ruta+(resto?'?'+resto:'');
  }catch{return '';}
}

function limpiarConsulta(consulta){
  const resultado=new URLSearchParams();
  for(const [clave,valor] of consulta)resultado.append(clave,CAMPOS_URL.has(clave)?urlSinDatosPrivados(valor):valor);
  return resultado;
}

function limpiarLote(texto){
  const lineas=texto.split(/(\r\n|\r|\n)/);
  for(let i=0;i<lineas.length;i+=2){
    if(!lineas[i])continue;
    const evento=new URLSearchParams(lineas[i]);
    const ids=evento.getAll('tid');
    if(ids.length&&(ids.length!==1||ids[0]!==ID_GA))return null;
    if([...CAMPOS_URL].some(campo=>evento.has(campo)))lineas[i]=limpiarConsulta(evento).toString();
  }
  return lineas.join('');
}

async function etagDe(cuerpo){
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',cuerpo));
  return '"'+[...hash.slice(0,16)].map(b=>b.toString(16).padStart(2,'0')).join('')+'"';
}

// If-None-Match puede traer una lista, ETag débiles (W/, Cloudflare debilita
// al comprimir) o *. La comparación débil basta para un GET (RFC 9110 13.1.2).
function coincideEtag(cabecera,etag){
  if(!cabecera)return false;
  return cabecera.split(',').some(v=>{v=v.trim();return v==='*'||v.replace(/^W\//,'')===etag;});
}

export async function reenviarGA(request,ruta,pedir=fetch){
  const metodo=request.method;
  const signal=AbortSignal.timeout(PLAZO_MS);
  if(ruta==='gtag.js'){
    if(metodo!=='GET')return vacia(405);
    const r=await pedir(GTAG,{redirect:'manual',signal,cf:{cacheTtl:3600,cacheEverything:true}});
    if(!r.ok)return vacia(502);
    // ETag por contenido: el borde renueva su copia cada hora y con ella el
    // Last-Modified, así que sin esto cada revalidación bajaba ~190 KB aunque
    // Google no hubiera cambiado nada. Con el ETag es un 304 sin cuerpo.
    const cuerpo=await r.arrayBuffer();
    const etag=await etagDe(cuerpo);
    const comunes={'ETag':etag,'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'};
    if(coincideEtag(request.headers.get('If-None-Match'),etag))return new Response(null,{status:304,headers:comunes});
    return new Response(cuerpo,{status:200,headers:{'Content-Type':'application/javascript; charset=utf-8',...comunes}});
  }
  if(ruta!=='g/collect')return vacia(404);
  if(metodo!=='GET'&&metodo!=='POST')return vacia(405);
  const consulta=new URL(request.url).searchParams;
  const ids=consulta.getAll('tid');
  if(ids.length!==1||ids[0]!==ID_GA)return vacia(400);
  let cuerpo;
  if(metodo==='POST'&&request.body){
    const codificacion=(request.headers.get('content-encoding')||'identity').toLowerCase();
    const tipo=(request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
    if(codificacion!=='identity'||(tipo&&tipo!=='text/plain'&&tipo!=='application/x-www-form-urlencoded'))return vacia(415);
    try{cuerpo=await leerBytes(request,MAX_CUERPO,signal);}
    catch(e){
      if(e instanceof CuerpoDemasiadoGrande)return vacia(413);
      if(signal.aborted)return vacia(408);
      throw e;
    }
    let texto;
    try{texto=new TextDecoder('utf-8',{fatal:true}).decode(cuerpo);}
    catch{return vacia(400);}
    const limpio=limpiarLote(texto);
    if(limpio===null)return vacia(400);
    if(limpio!==texto)cuerpo=new TextEncoder().encode(limpio);
  }
  const destino=new URL(COLLECT);
  destino.search=limpiarConsulta(consulta).toString();
  const cabeceras=new Headers();
  for(const c of CABECERAS_QUE_PASAN){const v=request.headers.get(c);if(v)cabeceras.set(c,v);}
  const r=await pedir(destino.toString(),{method:metodo,headers:cabeceras,body:cuerpo,redirect:'manual',signal});
  if(r.body)void r.body.cancel().catch(()=>{});
  // Lo que conteste GA no le sirve al navegador: 204 sin cuerpo ni cookies.
  return vacia(r.ok?204:502);
}

export async function onRequest({request,params}){
  const ruta=[].concat(params.ruta||[]).join('/');
  try{return await reenviarGA(request,ruta);}
  catch(e){return vacia(502);}
}
