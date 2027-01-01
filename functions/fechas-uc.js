// Fechas de interrogaciones y exámenes que la UC publica por sección (Lucas,
// 2026-12-23). Las lee del buscador público de secciones, sin sesión de la UC.
// BuscaCursos ya nos bloqueó una vez por leer de más, así que acá:
//  · solo se lee cuando una persona toca el botón, y solo sus secciones;
//  · cada sección se lee a lo más una vez al día por centro de datos, sirva
//    para una persona o para doscientas;
//  · hay un tope por hora para todos y otro por persona, y se pide de a una con
//    una pausa;
//  · si la UC responde un bloqueo, se deja de leer 12 horas. No se reintenta
//    ni se evade.
// A la UC solo le llegan el período y el NRC: nunca quién pregunta.
const SUPABASE_URL='https://lsulsnswzesyekpsvlql.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_JwBMAOR7iHW-gcRdLMGrYw_eCOISwqA';
const FUENTE='https://registration9.uc.cl/StudentRegistrationSsb/ssb/searchResults/getFacultyMeetingTimes';
const UA='GradeHubBot/1.0 (+https://gradehub.cl)';
const MAX_NRC=10,MAX_CUERPO=500,MAX_BYTES=256*1024,ESPERA_MS=6000,PLAZO_MS=20000,PAUSA_MS=400;
const TOPE_HORA=150,TOPE_PERSONA=30,DIA=86400,BLOQUEO=12*3600;
const LLAVE='https://gradehub.cl/_fechas-uc/v2/';
// La cuenta de la hora vive en el caché del centro de datos y también acá: el
// caché es lento y dos pedidos a la vez leerían el mismo número.
const cuentas=new Map();let horaCuentas='';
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
// La UC escribe la misma fecha según el idioma de quien pide (visto el
// 2026-12-23): 05-Oct-2026 a «es-CL», 05/10/2026 a otro español y 10/05/2026 a
// este servidor si no dice idioma. Se pide «es-CL», que trae el mes con letras y
// no se presta a confusión. Si igual llegan números, el orden se decide con todas
// las fechas de la respuesta: las clases terminan un día mayor que 12. Si no se
// puede saber, null: mejor sin fecha que con una equivocada.
const MESES={ene:1,jan:1,feb:2,mar:3,abr:4,apr:4,may:5,jun:6,jul:7,ago:8,aug:8,sep:9,set:9,oct:10,nov:11,dic:12,dec:12};
const NUMEROS=/^(\d{2})\/(\d{2})\/(\d{4})$/,LETRAS=/^(\d{1,2})[-\/ ]([a-z]{3,4})\.?[-\/ ](\d{4})$/i;
function lectorDeFechas(fmt){
  const todas=fmt.flatMap(x=>[x?.meetingTime?.startDate,x?.meetingTime?.endDate]).filter(Boolean);
  const pares=todas.map(s=>NUMEROS.exec(s)).filter(Boolean);
  const dia=pares.some(p=>+p[1]>12),mes=pares.some(p=>+p[2]>12);
  if(pares.length?dia===mes:!todas.some(s=>LETRAS.test(s)))return null;
  return s=>{
    const n=NUMEROS.exec(s),l=n?null:LETRAS.exec(s);
    const [a,m,d]=n?(dia?[n[3],n[2],n[1]]:[n[3],n[1],n[2]]):l?[l[3],MESES[l[2].slice(0,3).toLowerCase()],l[1]]:[];
    if(!m)return null;
    const fecha=`${a}-${String(m).padStart(2,'0')}-${d.padStart(2,'0')}`,real=new Date(fecha+'T12:00:00Z');
    return Number.isNaN(real.getTime())||real.toISOString().slice(0,10)!==fecha?null:fecha;
  };
}
// Una prueba es una reunión de un solo día; las clases duran todo el semestre.
// null: la respuesta no tiene la forma esperada. Función pura.
export function fechasDeSeccion(datos){
  if(!datos||!Array.isArray(datos.fmt))return null;
  if(!datos.fmt.length)return [];
  const leerFecha=lectorDeFechas(datos.fmt);if(!leerFecha)return null;
  const out=[];
  for(const x of datos.fmt){
    const t=x&&x.meetingTime;if(!t||!t.startDate||t.startDate!==t.endDate)continue;
    const fecha=leerFecha(t.startDate),h=/^([01]\d|2[0-3])([0-5]\d)$/.exec(t.beginTime||'');
    const nombre=texto(t.meetingTypeDescription);
    if(!fecha||!nombre)continue;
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
  if(sesion.status!==200){if(sesion.body)await sesion.body.cancel();return error('Inicia sesión en GradeHub.',401);}
  let persona;try{persona=(await sesion.json()).id;}catch{persona=null;}
  if(!/^[0-9a-f-]{36}$/i.test(persona||''))return error('Inicia sesión en GradeHub.',401);
  if(Number(request.headers.get('Content-Length'))>MAX_CUERPO)return error('Pedido inválido.',400);
  let pedido;try{const crudo=await request.text();pedido=crudo.length<=MAX_CUERPO?JSON.parse(crudo):null;}catch{pedido=null;}
  const termino=terminoUC(pedido&&pedido.periodo),nrcs=pedido&&Array.isArray(pedido.nrcs)?[...new Set(pedido.nrcs)]:[];
  if(!termino||!nrcs.length||nrcs.length>MAX_NRC||nrcs.some(n=>!Number.isInteger(n)||n<1000||n>99999))return error('Pedido inválido.',400);

  const {fechas,faltan,topado,bloqueado}=await leerFechasUC({termino,nrcs,persona},{pedir,cache,pausa,ahora});
  if(!Object.keys(fechas).length&&topado)return error('Ya se pidieron muchas fechas en esta hora. Prueba más tarde.',429);
  if(!Object.keys(fechas).length)return error(bloqueado?'La UC no nos deja leer las fechas por ahora. Prueba mañana.':'La UC no respondió. Intenta más tarde.',503);
  return respuesta({fechas,faltan},200);
}
// La lectura con sus topes, para la app y para el conector de agentes
// (functions/mcp/toma.js): los dos gastan de la misma cuenta. `persona` solo
// separa los topes por persona; nunca viaja a la UC.
export async function leerFechasUC({termino,nrcs,persona},{pedir=fetch,cache=caches.default,pausa=ms=>new Promise(r=>setTimeout(r,ms)),ahora=Date.now}={}){
  const leerGuardado=async k=>{const g=await cache.match(LLAVE+k);return g?g.json():null;};
  const guardar=(k,v,segundos)=>cache.put(LLAVE+k,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age='+segundos}}));
  const inicio=ahora(),fechas={},faltan=[];
  let bloqueado=false,topado=false,primera=true;
  // Se pregunta antes de cada lectura, no una vez por pedido: otro pedido puede
  // haber llegado al tope o encontrado el bloqueo mientras tanto.
  const reservar=async()=>{
    const hora='hora/'+Math.floor(ahora()/36e5),suya=hora+'/'+persona;
    const [freno,total,propias]=await Promise.all([leerGuardado('bloqueo'),leerGuardado(hora),leerGuardado(suya)]);
    // Desde acá y hasta anotar no hay esperas: nadie se cuela entremedio.
    if(freno){bloqueado=true;return false;}
    if(horaCuentas!==hora){cuentas.clear();horaCuentas=hora;}
    const n=Math.max(Number(total)||0,cuentas.get(hora)||0),m=Math.max(Number(propias)||0,cuentas.get(suya)||0);
    if(n>=TOPE_HORA||m>=TOPE_PERSONA){topado=true;return false;}
    cuentas.set(hora,n+1);cuentas.set(suya,m+1);
    await Promise.all([guardar(hora,n+1,3600),guardar(suya,m+1,3600)]);
    return true;
  };
  for(const nrc of nrcs){
    const guardado=await leerGuardado(termino+'/'+nrc);
    if(guardado){fechas[nrc]=guardado;continue;}
    if(bloqueado||topado||ahora()-inicio>PLAZO_MS){faltan.push(nrc);continue;}
    if(!primera)await pausa(PAUSA_MS);
    if(!await reservar()){faltan.push(nrc);continue;}
    primera=false;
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
  return {fechas,faltan,topado,bloqueado};
}
export async function onRequest({request}){return traerFechasUC(request);}
