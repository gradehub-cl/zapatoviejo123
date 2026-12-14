// Informes de la CSP estricta en modo «solo informar» (bin/csp-estricta.js).
//
// El navegador manda acá lo que la política sin 'unsafe-inline' habría
// bloqueado. Se deja en PostHog como evento `csp_violacion` para decidir si ya
// se puede exigir. No se guarda nada de la persona: ni IP, ni cookies, ni la
// URL completa (solo la ruta de la página, sin ?consulta ni #fragmento), y la
// muestra de código que algunos navegadores adjuntan se descarta.
const API='https://eu.i.posthog.com/batch/';
const POSTHOG_KEY='phc_ra6Ep8uC7H76FrnScWUnuj3jiJYThtW3sZKuLDoqbZpF';
const MAX_CUERPO=16*1024;
const TIPOS=['application/csp-report','application/reports+json','application/json'];

const vacia=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});

// Solo esquema + host + ruta; para 'inline', 'eval' y similares, la palabra.
export function sinDatos(valor){
  if(typeof valor!=='string'||!valor)return '';
  if(/^[a-z-]+$/i.test(valor))return valor.slice(0,40);
  try{const u=new URL(valor);return (u.origin+u.pathname).slice(0,200);}catch(e){return '';}
}

// Un informe viene en el formato viejo ({"csp-report":{…}}) o en el de
// Reporting API ([{type:"csp-violation",body:{…}}]). Se normalizan los dos.
export function informes(datos){
  const lista=Array.isArray(datos)?datos.filter(r=>r&&r.type==='csp-violation').map(r=>r.body):[datos&&datos['csp-report']];
  return lista.filter(r=>r&&typeof r==='object').slice(0,5).map(r=>({
    directiva:String(r.effectiveDirective||r['effective-directive']||r['violated-directive']||'').split(' ')[0].slice(0,40),
    bloqueado:sinDatos(r.blockedURL||r['blocked-uri']),
    pagina:(()=>{try{return new URL(r.documentURL||r['document-uri']).pathname.slice(0,100);}catch(e){return '';}})(),
    archivo:sinDatos(r.sourceFile||r['source-file']),
    linea:Number.isInteger(r.lineNumber??r['line-number'])?(r.lineNumber??r['line-number']):null,
    soloInforme:(r.disposition||'report')==='report',
  }));
}

export async function recibirInforme(request,pedir=fetch){
  if(request.method!=='POST')return vacia(405);
  const tipo=(request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
  if(!TIPOS.includes(tipo))return vacia(415);
  const largo=Number(request.headers.get('content-length')||0);
  if(largo>MAX_CUERPO)return vacia(413);
  let datos;
  try{
    const texto=await request.text();
    if(texto.length>MAX_CUERPO)return vacia(413);
    datos=JSON.parse(texto);
  }catch(e){return vacia(400);}
  const lista=informes(datos);
  if(!lista.length)return vacia(204);
  const agente=(request.headers.get('user-agent')||'');
  const plataforma=/Android/.test(agente)?(/; wv\)/.test(agente)?'android-app':'android'):/iPhone|iPad/.test(agente)?'ios':'escritorio';
  const batch=lista.map(p=>({event:'csp_violacion',distinct_id:'csp-informe',properties:{...p,plataforma,$process_person_profile:false}}));
  try{
    await pedir(API,{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({api_key:POSTHOG_KEY,batch}),signal:AbortSignal.timeout(5000)});
  }catch(e){}
  return vacia(204);
}

export async function onRequest({request}){
  try{return await recibirInforme(request);}catch(e){return vacia(204);}
}
