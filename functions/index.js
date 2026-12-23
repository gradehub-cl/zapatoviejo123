// Vista previa del link para agregar un amigo (gradehub.cl/?amigo=usuario).
//
// WhatsApp, iMessage e Instagram leen las <meta og:…> del HTML sin ejecutar
// JavaScript, así que index.html siempre mostraba la tarjeta general («Mejor
// que un Excel»). Cuando el link trae ?amigo=, esta función cambia en el borde
// el título, la descripción y la imagen por los de la invitación (Lucas,
// 2026-12-10). Sin ?amigo= devuelve la página tal cual.
//
// Se hace acá y no con un link nuevo (/amigo/usuario) para que sirvan también
// los links que ya mandó la app 1.0.0, y porque /?amigo= es la ruta que abre la
// app por Universal Link (.well-known/apple-app-site-association).
//
// Solo usa el username que ya viene en el link: no consulta la base ni revela
// el nombre de nadie. Si algo falla, sale la página de siempre.

export const IMAGEN_AMIGOS='https://gradehub.cl/og-amigos.png';

// Las mismas cabeceras de seguridad que _headers pone en «/*». Cloudflare dice
// que _headers no se aplica a lo que genera una Function; por si eso incluye lo
// que pasa por acá, se agregan las que falten (tests/og-amigos.test.js revisa
// que sean idénticas a las de _headers).
export const CABECERAS_SEGURIDAD={
  'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com; connect-src 'self' https://lsulsnswzesyekpsvlql.supabase.co wss://lsulsnswzesyekpsvlql.supabase.co https://www.google-analytics.com https://region1.google-analytics.com https://cloudflareinsights.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; media-src 'self' https://lsulsnswzesyekpsvlql.supabase.co; img-src 'self' data: https://lsulsnswzesyekpsvlql.supabase.co https://www.google-analytics.com https://www.googletagmanager.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'Permissions-Policy':'geolocation=(), microphone=(), camera=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy':'same-origin',
  'Strict-Transport-Security':'max-age=31536000; includeSubDomains',
};

// El mismo formato que acepta recibirLinkAmigo (src/app/amigos-pantalla.js).
export function usernameInvitacion(url){
  let u;try{u=new URL(url);}catch(e){return null;}
  if(u.pathname!=='/')return null;
  const n=u.searchParams.get('amigo');
  if(!n||!/^@?[A-Za-z0-9._]{3,20}$/.test(n))return null;
  return n.replace(/^@/,'').toLowerCase();
}

// Contenido de cada meta, por su property o name.
export function metasInvitacion(username){
  const titulo=`@${username} te invita a GradeHub`;
  const descripcion='Súmate a sus amigos en GradeHub y vean cuándo tienen ventanas libres en común. Gratis.';
  return {
    'og:title':titulo,'twitter:title':titulo,
    'og:description':descripcion,'twitter:description':descripcion,
    'og:image':IMAGEN_AMIGOS,'og:image:secure_url':IMAGEN_AMIGOS,'twitter:image':IMAGEN_AMIGOS,
    'og:image:alt':'GradeHub: agrégame de amigo.',
    'og:url':`https://gradehub.cl/?amigo=${encodeURIComponent(username)}`,
  };
}

// Un ramo compartido (?curso=, src/app/ramo-compartir.js): la tarjeta lo nombra.
// El nombre viene en el enlace y cualquiera puede armar uno, así que solo pasan
// letras, números y puntuación simple, y va siempre entre comillas.
export function ramoCompartido(url){
  try{
    const u=new URL(url),codigo=u.pathname==='/'&&u.searchParams.get('curso');
    if(!codigo||codigo.length>6000||!/^[\w-]+$/.test(codigo))return null;
    const bytes=Uint8Array.from(atob(codigo.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(!Array.isArray(d)||d[0]!==1||typeof d[3]!=='string')return null;
    const nombre=d[3].trim();
    const enlace=`https://gradehub.cl/?curso=${codigo}`;
    return /^[\p{L}\p{N}][\p{L}\p{N} ,:;()&'’¿?¡!+\-]{0,79}$/u.test(nombre)?{nombre,enlace}:{nombre:null,enlace};
  }catch(e){return null;}
}
export function metasRamo({nombre,enlace}){
  const titulo=nombre?`Agrega «${nombre}» a GradeHub`:'Agrega este ramo a GradeHub';
  const descripcion='Queda en tus ramos para anotar tus notas y saber cuánto necesitas. Gratis.';
  return {
    'og:title':titulo,'twitter:title':titulo,
    'og:description':descripcion,'twitter:description':descripcion,
    'og:url':enlace,
  };
}

function conSeguridad(res){
  const r=new Response(res.body,res);
  for(const [k,v] of Object.entries(CABECERAS_SEGURIDAD))if(!r.headers.has(k))r.headers.set(k,v);
  return r;
}

export async function onRequest(context){
  const res=await context.next();
  try{
    const metodo=context.request.method;
    if(metodo!=='GET'&&metodo!=='HEAD')return res;
    if(!/text\/html/i.test(res.headers.get('content-type')||''))return res;
    const username=usernameInvitacion(context.request.url);
    const ramo=username?null:ramoCompartido(context.request.url);
    if((!username&&!ramo)||res.status!==200||typeof HTMLRewriter==='undefined')return conSeguridad(res);
    const metas=username?metasInvitacion(username):metasRamo(ramo);
    const cambiar={element(el){const k=el.getAttribute('property')||el.getAttribute('name');if(k&&Object.prototype.hasOwnProperty.call(metas,k))el.setAttribute('content',metas[k]);}};
    const r=conSeguridad(new HTMLRewriter().on('meta[property^="og:"]',cambiar).on('meta[name^="twitter:"]',cambiar).transform(res));
    // Personalizada por link: que ningún caché la sirva a otro.
    r.headers.set('Cache-Control','no-cache');
    r.headers.delete('ETag');
    return r;
  }catch(e){return res;}
}
