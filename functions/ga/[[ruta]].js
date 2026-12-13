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
const CABECERAS_QUE_PASAN=['content-type','user-agent','accept-language'];

const vacia=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});

export async function reenviarGA(request,ruta,pedir=fetch){
  const metodo=request.method;
  if(ruta==='gtag.js'){
    if(metodo!=='GET')return vacia(405);
    const r=await pedir(GTAG,{cf:{cacheTtl:3600,cacheEverything:true}});
    if(!r.ok)return vacia(502);
    return new Response(r.body,{status:200,headers:{
      'Content-Type':'application/javascript; charset=utf-8',
      'Cache-Control':'public, max-age=3600',
      'X-Content-Type-Options':'nosniff',
    }});
  }
  if(ruta!=='g/collect')return vacia(404);
  if(metodo!=='GET'&&metodo!=='POST')return vacia(405);
  const consulta=new URL(request.url).searchParams;
  // Solo nuestra propiedad: nadie puede usar este proxy para otra.
  if(consulta.get('tid')!==ID_GA)return vacia(400);
  if(Number(request.headers.get('content-length')||0)>MAX_CUERPO)return vacia(413);
  let cuerpo;
  if(metodo==='POST'){
    cuerpo=await request.arrayBuffer();
    if(cuerpo.byteLength>MAX_CUERPO)return vacia(413);
  }
  const destino=new URL(COLLECT);
  destino.search=consulta.toString();
  const cabeceras=new Headers();
  for(const c of CABECERAS_QUE_PASAN){const v=request.headers.get(c);if(v)cabeceras.set(c,v);}
  const r=await pedir(destino.toString(),{method:metodo,headers:cabeceras,body:cuerpo,redirect:'manual'});
  // Lo que conteste GA no le sirve al navegador: 204 sin cuerpo ni cookies.
  return vacia(r.ok?204:502);
}

export async function onRequest({request,params}){
  const ruta=[].concat(params.ruta||[]).join('/');
  try{return await reenviarGA(request,ruta);}
  catch(e){return vacia(502);}
}
