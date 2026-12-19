import { CuerpoDemasiadoGrande, leerBytes } from '../canvas-conexion.js';

// Analítica propia: PostHog (nube de la Unión Europea) servido desde nuestro dominio.
//
// Por qué pasa por acá y no directo a PostHog:
//  - La CSP de _headers ya permite 'self'; no hay que abrir dominios nuevos.
//  - Los bloqueadores cortan los dominios de analítica conocidos y medir
//    retención con la mitad de los computadores fuera no sirve.
//
// Qué NO hace, a propósito:
//  - No reenvía la IP de la persona ni sus cookies: PostHog ve la IP de
//    Cloudflare. El país sale de ahí o no sale; no necesitamos más.
//  - Solo se reenvían las rutas y los eventos del proyecto de GradeHub.
//  - La librería va fijada a una versión: no corre código que cambie solo.
const VERSION_LIB='1.446.0';
const LIB=`https://cdn.jsdelivr.net/npm/posthog-js@${VERSION_LIB}/dist/array.no-external.js`;
const API='https://eu.i.posthog.com';
const POSTHOG_KEY='phc_ra6Ep8uC7H76FrnScWUnuj3jiJYThtW3sZKuLDoqbZpF';
const RUTA_CONFIG=`array/${POSTHOG_KEY}/config`;
const MAX_CUERPO=1024*1024;
const RUTAS_API=[/^e\/?$/,/^i\/v0\/e\/?$/,/^batch\/?$/,/^flags\/?$/];
const PARAMETROS_API=['v','ver','_','sent_at'];
const CABECERAS_QUE_PASAN=['accept','accept-encoding','user-agent','origin'];
const CABECERAS_RESPUESTA=['access-control-allow-origin','access-control-allow-methods',
  'access-control-allow-headers','access-control-allow-credentials','access-control-expose-headers',
  'access-control-max-age','vary','content-encoding','retry-after'];

export function rutaPermitida(ruta){return ruta===RUTA_CONFIG||RUTAS_API.some(re=>re.test(ruta));}

const vacia=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});

const esObjeto=valor=>valor!==null&&typeof valor==='object'&&!Array.isArray(valor);
function identificadores(datos){
  return esObjeto(datos)?['api_key','token'].filter(k=>Object.hasOwn(datos,k)).map(k=>datos[k]):[];
}

function eventoDelProyecto(evento,heredaProyecto=false){
  if(!esObjeto(evento)||typeof evento.event!=='string'||!evento.event)return false;
  const ids=[...identificadores(evento),...identificadores(evento.properties)];
  return (heredaProyecto||ids.length>0)&&ids.every(id=>id===POSTHOG_KEY);
}

function cargaDelProyecto(datos,ruta){
  const ids=identificadores(datos);
  if(!ids.every(id=>id===POSTHOG_KEY))return false;
  if(/^flags\/?$/.test(ruta))return ids.length>0;
  if(Array.isArray(datos))return datos.length>0&&datos.every(evento=>eventoDelProyecto(evento));
  if(Array.isArray(datos?.batch))return datos.batch.length>0&&datos.batch.every(evento=>eventoDelProyecto(evento,ids.length>0));
  return eventoDelProyecto(datos);
}

async function leerCarga(request,consulta,signal){
  let bytes=await leerBytes(request,MAX_CUERPO,signal);
  const formato=consulta.get('compression');
  const gzip=bytes[0]===0x1f&&bytes[1]===0x8b;
  if(gzip||formato==='gzip-js'){
    const flujo=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
    bytes=await leerBytes(new Response(flujo),MAX_CUERPO,signal);
  }else if(formato==='base64'){
    const datos=new URLSearchParams(new TextDecoder().decode(bytes)).getAll('data');
    if(datos.length!==1)throw new Error('Formato');
    bytes=Uint8Array.from(atob(datos[0]),c=>c.charCodeAt(0));
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}

export async function reenviarAnalitica(request,ruta,pedir=fetch){
  const metodo=request.method;
  const signal=AbortSignal.timeout(10000);
  // lib.js sigue disponible para las versiones de la app publicadas antes de SRI.
  if(ruta===`lib-${VERSION_LIB}.js`||ruta==='lib.js'){
    if(metodo!=='GET')return vacia(405);
    // Con la versión en el nombre el contenido no cambia nunca (SRI en el
    // cliente): el teléfono la guarda un año. lib.js sí cambia al subir versión.
    const r=await pedir(LIB,{redirect:'manual',signal,cf:{cacheTtl:86400,cacheEverything:true}});
    if(!r.ok)return vacia(502);
    return new Response(r.body,{status:200,headers:{
      'Content-Type':'application/javascript; charset=utf-8',
      'Cache-Control':ruta==='lib.js'?'public, max-age=86400':'public, max-age=31536000, immutable',
      'X-Content-Type-Options':'nosniff',
      'Access-Control-Allow-Origin':'*',
    }});
  }
  if(!rutaPermitida(ruta))return vacia(404);
  if(metodo!=='OPTIONS'&&metodo!==(ruta===RUTA_CONFIG?'GET':'POST'))return vacia(405);
  const consulta=new URL(request.url).searchParams;
  const destino=new URL(API+'/'+ruta);
  for(const p of PARAMETROS_API){const valor=consulta.get(p);if(valor!==null)destino.searchParams.set(p,valor);}
  const cabeceras=new Headers();
  for(const c of CABECERAS_QUE_PASAN){const v=request.headers.get(c);if(v)cabeceras.set(c,v);}
  // OPTIONS (preflight de la app iOS) también se reenvía: PostHog contesta los
  // permisos CORS para el origen de la app.
  for(const c of ['access-control-request-method','access-control-request-headers']){const v=request.headers.get(c);if(v)cabeceras.set(c,v);}
  let cuerpo;
  if(metodo==='POST'){
    const codificacion=(request.headers.get('content-encoding')||'identity').toLowerCase();
    const formatos=consulta.getAll('compression');
    if(!['identity','gzip'].includes(codificacion)||formatos.length>1||
      (formatos.length&&!['gzip-js','base64'].includes(formatos[0])))return vacia(415);
    let datos;
    try{datos=await leerCarga(request,consulta,signal);}
    catch(e){
      if(e instanceof CuerpoDemasiadoGrande)return vacia(413);
      if(signal.aborted)return vacia(408);
      return vacia(400);
    }
    if(!cargaDelProyecto(datos,ruta))return vacia(400);
    // Reenviar el JSON validado evita que una segunda interpretación del
    // cuerpo o del identificador elija un proyecto distinto.
    cuerpo=JSON.stringify(datos);
    cabeceras.set('content-type','application/json');
  }
  const r=await pedir(destino.toString(),{method:metodo,headers:cabeceras,body:cuerpo,redirect:'manual',signal});
  if(r.status>=300&&r.status<400){if(r.body)void r.body.cancel().catch(()=>{});return vacia(502);}
  // Solo las rutas de la librería sirven código ejecutable desde gradehub.cl.
  const tipo=(r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
  const salida=new Headers({
    'Cache-Control':'no-store',
    'Content-Type':tipo==='application/json'?'application/json':'text/plain; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; sandbox",
    'X-Content-Type-Options':'nosniff',
  });
  for(const c of CABECERAS_RESPUESTA){const v=r.headers.get(c);if(v)salida.set(c,v);}
  return new Response(r.body,{status:r.status,headers:salida});
}

export async function onRequest({request,params}){
  const ruta=[].concat(params.ruta||[]).join('/');
  try{return await reenviarAnalitica(request,ruta);}
  catch(e){return vacia(502);}
}
