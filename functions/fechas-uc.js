// Fechas de interrogaciones y exámenes que la UC publica por sección (Lucas,
// 2026-12-23). Las lee del buscador público de secciones, sin sesión de la UC.
// BuscaCursos ya nos bloqueó una vez por leer de más, así que acá:
//  · solo se lee cuando una persona toca el botón, y solo sus secciones;
//  · cada sección se lee a lo más una vez al día por centro de datos, sirva
//    para una persona o para doscientas;
//  · hay un tope por hora, y se pide de a una con una pausa;
//  · si la UC responde un bloqueo, se deja de leer 12 horas. No se reintenta
//    ni se evade.
// A la UC solo le llegan el período y el NRC: nunca quién pregunta.
const SUPABASE_URL='https://lsulsnswzesyekpsvlql.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_JwBMAOR7iHW-gcRdLMGrYw_eCOISwqA';
const FUENTE='https://registration9.uc.cl/StudentRegistrationSsb/ssb/searchResults/getFacultyMeetingTimes';
const UA='GradeHubBot/1.0 (+https://gradehub.cl)';
const MAX_NRC=10,MAX_CUERPO=500,MAX_BYTES=256*1024,ESPERA_MS=6000,PLAZO_MS=20000,PAUSA_MS=400;
const TOPE_HORA=150,DIA=86400,BLOQUEO=12*3600;
const LLAVE='https://gradehub.cl/_fechas-uc/v2/';
const respuesta=(body,status)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const error=(mensaje,status)=>respuesta({error:mensaje},status);
// «2026-2» → 202622. La UC numera 20 el primer semestre, 22 el segundo y 24 el
// TAV, que se dicta en enero del año siguiente («2026-3» en BuscaCursos).
export function terminoUC(periodo){
  const m=/^(20\d{2})-([123])$/.exec(typeof periodo==='string'?periodo:'');
  return m?m[1]+{1:'20',2:'22',3:'24'}[m[2]]:null;
}
const ENTIDADES={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',ntilde:'ñ',uuml:'ü',
  Aacute:'Á',Eacute:'É',Iacute:'Í',Oacute:'Ó',Uacute:'Ú',Ntilde:'Ñ'};
const texto=s=>String(s||'').replace(/&(#\d{1,5}|\w{2,8});/g,(m,k)=>k[0]==='#'?String.fromCharCode(+k.slice(1)):ENTIDADES[k]??m)
  .replace(/[<>\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,80);
// La UC escribe 05/10/2026 o 10/05/2026 según el idioma de quien pide (visto el
// 2026-12-23: a un navegador en español le da el día primero y a este servidor,
// el mes). Se pide en español y además se comprueba con todas las fechas de la
// respuesta: las clases terminan un día mayor que 12, y eso lo decide. Si no se
// puede saber, null: mejor sin fecha que con una equivocada.
function diaPrimero(fmt){
  const pares=fmt.flatMap(x=>[x?.meetingTime?.startDate,x?.meetingTime?.endDate]).map(s=>/^(\d{2})\/(\d{2})\/\d{4}$/.exec(s||'')).filter(Boolean);
  const dia=pares.some(p=>+p[1]>12),mes=pares.some(p=>+p[2]>12);
  return dia===mes?null:dia;
}
// Una prueba es una reunión de un solo día; las clases duran todo el semestre.
// null: la respuesta no tiene la forma esperada. Función pura.
export function fechasDeSeccion(datos){
  if(!datos||!Array.isArray(datos.fmt))return null;
  if(!datos.fmt.length)return [];
  const primero=diaPrimero(datos.fmt);if(primero===null)return null;
  const out=[];
  for(const x of datos.fmt){
    const t=x&&x.meetingTime;if(!t||!t.startDate||t.startDate!==t.endDate)continue;
    const f=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t.startDate),h=/^([01]\d|2[0-3])([0-5]\d)$/.exec(t.beginTime||'');
    const nombre=texto(t.meetingTypeDescription);
    if(!f||!nombre)continue;
    const fecha=`${f[3]}-${primero?f[2]:f[1]}-${primero?f[1]:f[2]}`,d=new Date(fecha+'T12:00:00Z');
    if(Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==fecha)continue;
    if(out.some(o=>o.nombre===nombre&&o.fecha===fecha))continue;
    out.push({nombre,fecha,hora:h?h[1]+':'+h[2]:null});
  }
  return out.sort((a,b)=>a.fecha.localeCompare(b.fecha)).slice(0,30);
}
const ORIGEN_APP='capacitor://localhost';
const CORS={'Access-Control-Allow-Origin':ORIGEN_APP,'Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'};
export async function traerFechasUC(request,{pedir=fetch,cache=caches.default,pausa=ms=>new Promise(r=>setTimeout(r,ms)),ahora=Date.now}={}){
  const r=request.method==='OPTIONS'?new Response(null,{status:204,headers:{'Cache-Control':'no-store'}}):await leer(request,{pedir,cache,pausa,ahora});
  if(request.headers.get('Origin')===ORIGEN_APP)for(const k in CORS)r.headers.set(k,CORS[k]);
  return r;
}
async function leer(request,{pedir,cache,pausa,ahora}){
  if(request.method!=='POST')return error('Método no permitido.',405);
  const auth=/^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(request.headers.get('Authorization')||'');
  if(!auth)return error('Inicia sesión en GradeHub.',401);
  let sesion;
  try{sesion=await pedir(SUPABASE_URL+'/auth/v1/user',{redirect:'manual',signal:AbortSignal.timeout(ESPERA_MS),headers:{apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+auth[1]}});}
  catch{return error('No pudimos comprobar tu sesión. Intenta de nuevo.',504);}
  if(sesion.body)await sesion.body.cancel();
  if(sesion.status!==200)return error('Inicia sesión en GradeHub.',401);
  let pedido;try{const crudo=await request.text();pedido=crudo.length<=MAX_CUERPO?JSON.parse(crudo):null;}catch{pedido=null;}
  const termino=terminoUC(pedido&&pedido.periodo),nrcs=pedido&&Array.isArray(pedido.nrcs)?[...new Set(pedido.nrcs)]:[];
  if(!termino||!nrcs.length||nrcs.length>MAX_NRC||nrcs.some(n=>!Number.isInteger(n)||n<1000||n>99999))return error('Pedido inválido.',400);

  const leerGuardado=async k=>{const g=await cache.match(LLAVE+k);return g?g.json():null;};
  const guardar=(k,v,segundos)=>cache.put(LLAVE+k,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age='+segundos}}));
  const inicio=ahora(),fechas={},faltan=[];
  const hora='hora/'+Math.floor(inicio/36e5);
  let bloqueado=!!(await leerGuardado('bloqueo')),leidas=bloqueado?0:Number(await leerGuardado(hora))||0,primera=true;
  for(const nrc of nrcs){
    const guardado=await leerGuardado(termino+'/'+nrc);
    if(guardado){fechas[nrc]=guardado;continue;}
    if(bloqueado||leidas>=TOPE_HORA||ahora()-inicio>PLAZO_MS){faltan.push(nrc);continue;}
    if(!primera)await pausa(PAUSA_MS);
    primera=false;leidas++;await guardar(hora,leidas,3600);
    let lista=null;
    try{
      const r=await pedir(`${FUENTE}?term=${termino}&courseReferenceNumber=${nrc}`,{redirect:'manual',signal:AbortSignal.timeout(ESPERA_MS),headers:{Accept:'application/json','Accept-Language':'es-CL,es;q=0.9','User-Agent':UA}});
      const cuerpo=r.status===200?await r.text():'';
      if(r.status!==200&&r.body)await r.body.cancel();
      // Un 403, un 429 o una página en vez de los datos: nos están frenando.
      if(r.status===403||r.status===429||/^\s*</.test(cuerpo)){bloqueado=true;await guardar('bloqueo',true,BLOQUEO);}
      else if(cuerpo&&cuerpo.length<=MAX_BYTES)lista=fechasDeSeccion(JSON.parse(cuerpo));
    }catch{lista=null;}
    if(lista){fechas[nrc]=lista;await guardar(termino+'/'+nrc,lista,DIA);}
    else faltan.push(nrc);
  }
  if(!Object.keys(fechas).length)return error(bloqueado?'La UC no nos deja leer las fechas por ahora. Prueba mañana.':'La UC no respondió. Intenta más tarde.',503);
  return respuesta({fechas,faltan},200);
}
export async function onRequest({request}){return traerFechasUC(request);}
