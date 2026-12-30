// PostHog mide retención con el id de la cuenta. Eso solo vale si nunca se
// lleva notas, nombres ni lo que escribe la persona: este test fija las
// perillas que lo garantizan y el proxy que lo sirve desde nuestro dominio.
const fs=require('fs'),path=require('path'),vm=require('vm');
const {gzipSync}=require('node:zlib');
const {buildSync}=require('esbuild');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const fuente=leer('src/app/analitica.js');
const ctx={location:{hostname:'gradehub.cl',protocol:'https:'},console,setTimeout};
vm.createContext(ctx);vm.runInContext(fuente,ctx);
const cfg=vm.runInContext('configAnaliticaPropia()',ctx);

console.log('\n=== Nada automático ni grabaciones ===');
chk('sin captura automática de clics',cfg.autocapture===false&&cfg.rageclick===false&&cfg.capture_dead_clicks===false&&cfg.capture_heatmaps===false);
chk('sin vistas de página automáticas',cfg.capture_pageview===false&&cfg.capture_pageleave===false);
chk('sin grabación de sesiones ni encuestas',cfg.disable_session_recording===true&&cfg.disable_surveys===true);
chk('no carga código extra de PostHog',cfg.disable_external_dependency_loading===true);
chk('texto enmascarado por si algo se activa',cfg.mask_all_text===true&&cfg.mask_all_element_attributes===true);
chk('perfil solo para cuentas',cfg.person_profiles==='identified_only');
chk('va por nuestro dominio (/ds), no directo a PostHog',cfg.api_host==='/ds'&&!/posthog\.com/.test(cfg.api_host));
chk('en la app con la web adentro apunta a gradehub.cl',
  (()=>{const c2={location:{hostname:'localhost',protocol:'capacitor:'},console,setTimeout};vm.createContext(c2);vm.runInContext(fuente,c2);return vm.runInContext('configAnaliticaPropia()',c2).api_host==='https://gradehub.cl/ds';})());

console.log('\n=== Lo que sale en cada evento ===');
const limpio=vm.runInContext(`limpiarEventoAnalitica({event:'x',properties:{
  $current_url:'https://gradehub.cl/?amigo=pepe#access_token=abc',$referrer:'https://x.cl/a?q=1',$ip:'1.2.3.4',
  $set_once:{$initial_current_url:'https://gradehub.cl/?amigo=pepe'}}})`,ctx);
chk('la URL va sin query ni hash',limpio.properties.$current_url==='https://gradehub.cl/'&&limpio.properties.$referrer==='https://x.cl/a');
chk('las URL iniciales también',limpio.properties.$set_once.$initial_current_url==='https://gradehub.cl/');
chk('sin IP',!('$ip' in limpio.properties));
const ident=(fuente.match(/function identificarAnalitica\(\)\{[\s\S]*?\n\}/)||[''])[0];
chk('identificar manda solo el id y datos agregados',!!ident&&/currentUser\.id/.test(ident)
  &&!/email|correo|nombre|apellido|userName|userApellido|ramos|notas/.test(ident));
chk('cerrar sesión borra la identidad',/function olvidarAnalitica\(\)\{[\s\S]*?ph\.reset\(\)/.test(fuente)
  &&/olvidarAnalitica\(\)/.test(leer('src/app-session/salida-cuenta.js')));
chk('sin clave, PostHog queda apagado',(()=>{const c3={location:{hostname:'gradehub.cl',protocol:'https:'},console,setTimeout};vm.createContext(c3);vm.runInContext(fuente.replace(/const POSTHOG_KEY='[^']*'/,"const POSTHOG_KEY=''"),c3);return vm.runInContext('analiticaPropiaActiva()',c3)===false;})());
chk('localhost y vistas previas no mandan datos',(()=>{const c4={location:{hostname:'localhost',protocol:'http:'},console,setTimeout};vm.createContext(c4);vm.runInContext(fuente.replace(/const POSTHOG_KEY='[^']*'/,"const POSTHOG_KEY='phc_prueba123456'"),c4);return vm.runInContext('analiticaPropiaActiva()',c4)===false;})());
chk('la clave nunca es secreta',!/POSTHOG_KEY='(?!phc_|')/.test(fuente)&&!/phx_/.test(fuente));

console.log('\n=== login y signup: primero identify, después el evento ===');
{
  const c5={location:{hostname:'gradehub.cl',protocol:'https:'},console,setTimeout,
    currentUser:{id:'00000000-0000-4000-8000-000000000001'},S:{tenant:'uc',onboardingDone:true},
    esCuentaProfesor:()=>false,enAppNativa:()=>true};
  vm.createContext(c5);vm.runInContext(fuente,c5);
  const llamadas=[];
  const ph={identify:(id,p)=>llamadas.push(['identify',id,p]),register:p=>llamadas.push(['register',p]),
    capture:(ev,p)=>llamadas.push(['capture',ev,p])};
  // PostHog todavía no carga: todo queda en la cola.
  vm.runInContext(`registrarEntradaAnalitica('login',{origen:'calculadora'})`,c5);
  // identify, el evento y el pedido de flags de las pruebas A/B (desde 19-12-2026).
  chk('sin PostHog cargado, nada se pierde: queda en la cola',llamadas.length===0&&vm.runInContext('_analiticaPropiaCola.length',c5)===3);
  c5.__ph=ph;vm.runInContext('_analiticaPropia=__ph;_analiticaPropiaEstado="lista";_analiticaPropiaCola.splice(0).forEach(f=>f(__ph));',c5);
  const orden=llamadas.map(l=>l[0]==='capture'?l[1]:l[0]).join(',');
  chk('la cola respeta el orden identify → register → login',orden==='identify,register,login');
  const ev=llamadas.find(l=>l[0]==='capture');
  chk('login lleva tenant, tipo de cuenta y plataforma',ev&&ev[2].tenant==='uc'&&ev[2].tipo_cuenta==='estudiante'&&ev[2].plataforma==='ios');
  chk('login conserva el origen de la entrada',ev&&ev[2].origen==='calculadora');
  // Con PostHog ya cargado, el mismo orden y las mismas propiedades.
  llamadas.length=0;c5.S.tenant='uandes';
  vm.runInContext(`registrarEntradaAnalitica('signup')`,c5);
  chk('con PostHog cargado: identify → register → signup',llamadas.map(l=>l[0]==='capture'?l[1]:l[0]).join(',')==='identify,register,signup');
  const sg=llamadas.find(l=>l[0]==='capture');
  chk('signup lleva los datos de la cuenta que entra',sg&&sg[2].tenant==='uandes'&&sg[2].plataforma==='ios'&&!('origen' in sg[2]));
  const reg=llamadas.find(l=>l[0]==='register');
  chk('el evento y register llevan los mismos datos',reg&&JSON.stringify(reg[1])===JSON.stringify({tenant:sg[2].tenant,tipo_cuenta:sg[2].tipo_cuenta,plataforma:sg[2].plataforma}));
  chk('la universidad queda también en el perfil',llamadas[0][2]&&JSON.stringify(llamadas[0][2])==='{"tenant":"uandes"}');
  // S.tenant parte en 'fen' antes de elegir: eso contaba como FEN a toda cuenta nueva.
  llamadas.length=0;c5.S={tenant:'fen',onboardingDone:false};
  vm.runInContext(`registrarEntradaAnalitica('signup')`,c5);
  chk('antes de elegir universidad va null, no FEN',llamadas.length===3&&llamadas[0][2]===undefined&&llamadas[1][1].tenant===null&&llamadas[2][2].tenant===null);
  llamadas.length=0;c5.S={tenant:'uai',onboardingDone:true};
  vm.runInContext('registrarCuentaAnalitica()',c5);
  chk('al elegirla se vuelve a registrar',llamadas.length===2&&llamadas[0][2].tenant==='uai'&&llamadas[1][1].tenant==='uai');
  llamadas.length=0;c5.S={tenant:'fen',onboardingDone:true};
  vm.runInContext('registrarCuentaAnalitica()',c5);
  chk('quien sí es de la FEN queda como FEN',llamadas[1][1].tenant==='fen');
  c5.esCuentaProfesor=()=>true;llamadas.length=0;
  vm.runInContext('registrarCuentaAnalitica()',c5);
  chk('un profesor no cuenta como FEN',llamadas[1][1].tenant===null&&llamadas[1][1].tipo_cuenta==='profesor');
  c5.esCuentaProfesor=()=>false;
  const flujo=leer('src/app/onboarding-flujo.js'),ajustes=leer('src/app/ajustes.js');
  chk('terminar el onboarding y guardar Ajustes registran antes del evento',
    (flujo.match(/registrarCuentaAnalitica\(\);\s*track\('onboarding_complete'/g)||[]).length===2
    &&/registrarCuentaAnalitica\(\);\s*track\('settings_saved'/.test(ajustes));
  const entrada=leer('src/app-session/entrada-cuenta.js');
  const login=(entrada.match(/async function afterLogin\(\)\{[\s\S]*?\n\}/)||[''])[0];
  const signup=(entrada.match(/async function afterSignup\(\)\{[\s\S]*?\n\}/)||[''])[0];
  chk('afterLogin no manda login antes de cargar la cuenta',!!login&&!/track\('login'/.test(login)&&/cargasAlEntrar\(origen\)/.test(login)
    &&/function cargasAlEntrar\(origen\)\{[\s\S]*?registrarEntradaAnalitica\(evento,origen\)[\s\S]*?cargasDeCuenta\(\)/.test(entrada));
  chk('afterSignup identifica y manda signup solo con la caché ya aislada',!!signup
    &&signup.indexOf("registrarEntradaAnalitica('signup'")>signup.indexOf('aislarCacheEnRegistro(uid)')
    &&signup.indexOf("registrarEntradaAnalitica('signup'")>signup.indexOf('if(!aislamiento)'));
}

console.log('\n=== El proxy /ds ===');
const fn={URL,URLSearchParams,Headers,Response,AbortSignal,DecompressionStream,TextDecoder,atob,console};
vm.createContext(fn);
const compilado=buildSync({entryPoints:[path.join(raiz,'functions/ds/[[ruta]].js')],bundle:true,write:false,
  format:'iife',globalName:'posthogProxy',logLevel:'silent'}).outputFiles[0].text;
vm.runInContext(compilado,fn);
const {rutaPermitida:permitida,reenviarAnalitica:reenviar}=fn.posthogProxy;
const clave=vm.runInContext('POSTHOG_KEY',ctx),rutaConfig=`array/${clave}/config`;
chk('acepta las rutas y la configuración del mismo proyecto que el cliente',['e/','e','i/v0/e/','batch/','flags/',rutaConfig].every(permitida));
chk('rechaza configuraciones ajenas y rutas fuera de la lista',
  !['api/surveys/','s/','decide/','../e','array/phc_abcdefghij12/config','array/phc_x/config.js','project/x/person/y',''].some(permitida));
const scripts=[];
const nativo={location:{hostname:'localhost',protocol:'capacitor:'},console,setTimeout,
  enAppNativa:()=>true,currentUser:{id:'cuenta-sintetica'},document:{createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}}};
vm.createContext(nativo);vm.runInContext(fuente,nativo);vm.runInContext('iniciarAnaliticaPropia()',nativo);
const [script]=scripts,version=/\/ds\/lib-(\d+\.\d+\.\d+)\.js$/.exec(script?.src)?.[1];
chk('el cliente pide una versión concreta con integridad y CORS anónimo',scripts.length===1&&!!version&&
  script.src.startsWith('https://gradehub.cl/ds/')&&/^sha384-[A-Za-z0-9+/]{64}$/.test(script.integrity)&&
  script.crossOrigin==='anonymous'&&script.referrerPolicy==='no-referrer');
script?.onerror();
chk('si falla la carga descarta los eventos pendientes sin intentar una copia alternativa',
  scripts.length===1&&vm.runInContext("_analiticaPropiaEstado==='falló'&&_analiticaPropiaCola.length===0",nativo));
(async()=>{
  let pedido=null;
  const pedir=async(url,op)=>{pedido={url,op};return new Response('{}',{status:200,headers:{'set-cookie':'a=b','content-type':'application/json'}});};
  const lib=new Request(script.src),cdn=`https://cdn.jsdelivr.net/npm/posthog-js@${version}/dist/array.no-external.js`;
  const sdk=await reenviar(lib,`lib-${version}.js`,pedir);
  chk('el proxy entrega esa misma versión y permite verificarla desde la app nativa',
    sdk.status===200&&pedido?.url===cdn&&sdk.headers.get('access-control-allow-origin')==='*');
  const anterior=await reenviar(new Request('https://gradehub.cl/ds/lib.js'),'lib.js',pedir);
  chk('las apps publicadas conservan el acceso en la ruta anterior',anterior.status===200&&pedido?.url===cdn);
  const cacheSdk=sdk.headers.get('cache-control')||'',cacheAnterior=anterior.headers.get('cache-control')||'';
  chk('la librería con versión se guarda un año sin revalidar',
    cacheSdk.includes('max-age=31536000')&&cacheSdk.includes('immutable'));
  chk('lib.js sin versión sigue con un día y sin immutable',
    cacheAnterior.includes('max-age=86400')&&!cacheAnterior.includes('immutable'));
  const fallo=await reenviar(new Request(script.src),`lib-${version}.js`,async()=>new Response('error',{status:500}));
  chk('si la CDN falla responde 502 sin guardar en caché',
    fallo.status===502&&fallo.headers.get('cache-control')==='no-store');
  const url='https://gradehub.cl/ds/e/';
  const evento={event:'evento_sintetico',properties:{token:clave,distinct_id:'cuenta-sintetica'}};
  const lote=JSON.stringify({api_key:clave,batch:[evento],sent_at:'2026-12-13T18:00:00Z'});
  const post=(body=lote,query='')=>new Request(url+query,{method:'POST',body});
  const req=new Request(`${url}?v=2`,{method:'POST',body:gzipSync(lote),headers:{
    'content-type':'text/plain','cookie':'sb=1','cf-connecting-ip':'1.2.3.4','x-forwarded-for':'1.2.3.4','authorization':'Bearer t'}});
  const r=await reenviar(req,'e/',pedir);
  chk('reenvía los lotes comprimidos de la app como JSON validado',r.status===200&&pedido?.url==='https://eu.i.posthog.com/e/?v=2'&&pedido.op.body===lote);
  const h=pedido.op.headers;
  chk('no reenvía cookies, IP ni sesión',!h.get('cookie')&&!h.get('cf-connecting-ip')&&!h.get('x-forwarded-for')&&!h.get('authorization'));
  chk('devuelve JSON de PostHog sin sus cookies',r.headers.get('content-type')==='application/json'&&!r.headers.get('set-cookie')&&await r.text()==='{}');
  const formulario=new URLSearchParams({data:Buffer.from(lote).toString('base64')});
  chk('conserva el formato de respaldo del SDK',
    (await reenviar(post(formulario,'?compression=base64'),'e/',pedir)).status===200&&pedido.op.body===lote);
  chk('conserva la captura de un evento mediante el formato anterior',
    (await reenviar(post(JSON.stringify(evento)),'e/',pedir)).status===200&&JSON.parse(pedido.op.body).event===evento.event);
  chk('los parámetros de proyecto en la URL no se reenvían',
    (await reenviar(post(lote,'?token=proyecto-sintetico&v=2'),'e/',pedir)).status===200&&pedido.url==='https://eu.i.posthog.com/e/?v=2');
  const mezclado=JSON.stringify({api_key:clave,batch:[evento,{...evento,properties:{token:'proyecto-sintetico'}}]});
  pedido=null;
  chk('si un lote trae un evento de otro proyecto se rechaza completo',
    (await reenviar(post(gzipSync(mezclado)),'e/',pedir)).status===400&&pedido===null);
  chk('si falta el proyecto se rechaza',
    (await reenviar(post(JSON.stringify({event:'evento_sintetico'})),'e/',pedir)).status===400&&pedido===null);
  chk('los eventos son solo POST',
    (await reenviar(new Request(url),'e/',pedir)).status===405&&pedido===null);
  chk('un lote que supera el límite al descomprimirse queda fuera',
    (await reenviar(post(gzipSync(JSON.stringify({api_key:clave,batch:[evento],relleno:'a'.repeat(1024*1024)}))),'e/',pedir)).status===413&&pedido===null);
  const grande=new Request('https://gradehub.cl/ds/e/',{method:'POST',body:'x',headers:{'content-length':String(2*1024*1024)}});
  chk('rechaza cuerpos grandes',(await reenviar(grande,'e/',pedir)).status===413);
  let cancelado=false,lecturas=0;
  const cuerpo=new ReadableStream({pull(c){lecturas++;c.enqueue(new Uint8Array(600*1024));},cancel(){cancelado=true;}});
  const sinLargo=new Request('https://gradehub.cl/ds/e/',{method:'POST',body:cuerpo,duplex:'half'});
  pedido=null;
  chk('corta la lectura sin Content-Length antes de llamar a PostHog',
    (await reenviar(sinLargo,'e/',pedir)).status===413&&cancelado&&lecturas<=3&&pedido===null);
  const html=await reenviar(post(),'e/',async()=>new Response('<p>Respuesta</p>',{headers:{
    'content-type':'text/html',refresh:'0;url=/otra-ruta','access-control-allow-origin':'capacitor://localhost',vary:'Origin',
  }}));
  chk('entrega contenido ajeno como texto con protección contra interpretación y conserva CORS',
    html.headers.get('content-type')==='text/plain; charset=utf-8'&&html.headers.get('x-content-type-options')==='nosniff'&&
    html.headers.get('content-security-policy').includes('sandbox')&&!html.headers.has('refresh')&&
    html.headers.get('access-control-allow-origin')==='capacitor://localhost'&&await html.text()==='<p>Respuesta</p>');
  const redir=await reenviar(post(),'e/',async()=>Response.redirect('https://example.invalid'));
  chk('las redirecciones de analítica no salen del proxy',redir.status===502&&!redir.headers.has('location'));
  const preflight=await reenviar(new Request('https://gradehub.cl/ds/batch/',{method:'OPTIONS'}),'batch/',async()=>new Response(null,{status:204,headers:{
    'access-control-allow-origin':'capacitor://localhost','access-control-allow-methods':'POST','access-control-allow-headers':'content-type',
    'access-control-allow-credentials':'true',
  }}));
  chk('el preflight nativo conserva los permisos necesarios',preflight.status===204&&
    preflight.headers.get('access-control-allow-methods')==='POST'&&preflight.headers.get('access-control-allow-credentials')==='true');
  chk('rechaza métodos raros',(await reenviar(new Request('https://gradehub.cl/ds/e/',{method:'DELETE'}),'e/',pedir)).status===405);
  chk('ruta desconocida: 404 sin pedir nada',(pedido=null,(await reenviar(new Request('https://gradehub.cl/ds/api/x'),'api/x',pedir)).status===404&&pedido===null));
  console.log('\n=== Registros con Google o Apple cuentan como signup ===');
  {
    const almacen={};
    const ls={getItem:k=>k in almacen?almacen[k]:null,setItem:(k,v)=>{almacen[k]=String(v);}};
    const c6={location:{hostname:'gradehub.cl',protocol:'https:'},console,setTimeout,localStorage:ls};
    vm.createContext(c6);vm.runInContext(fuente,c6);
    const ahora=Date.parse('2026-12-11T03:00:00Z');
    const nueva={id:'00000000-0000-4000-8000-0000000000a1',created_at:'2026-12-11T02:59:58Z',last_sign_in_at:'2026-12-11T02:59:59Z'};
    const antigua={id:'00000000-0000-4000-8000-0000000000a2',created_at:'2026-11-01T10:00:00Z',last_sign_in_at:'2026-12-11T02:59:59Z'};
    c6.__n=nueva;c6.__a=antigua;c6.__t=ahora;
    chk('cuenta recién creada con Google/Apple: es registro',vm.runInContext('esRegistroNuevo(__n,__t)',c6)===true);
    chk('cuenta antigua que entra en otro dispositivo: login',vm.runInContext('esRegistroNuevo(__a,__t)',c6)===false);
    chk('sin fechas no se infiere registro',vm.runInContext("esRegistroNuevo({id:'x'},__t)",c6)===false);
    chk('creada hace más de un día: login',vm.runInContext('esRegistroNuevo(__n,__t+2*864e5)',c6)===false);
    vm.runInContext('marcarSignupContado(__n.id)',c6);
    chk('al recargar no se cuenta dos veces',vm.runInContext('esRegistroNuevo(__n,__t)',c6)===false);
    const entrada=leer('src/app-session/entrada-cuenta.js');
    chk('cargasAlEntrar decide signup o login',/function cargasAlEntrar[\s\S]*?eventoEntradaAnalitica\(currentUser\)/.test(entrada));
    chk('afterSignup marca el registro para no repetirlo',(entrada.match(/marcarSignupContado\(uid\)/g)||[]).length===2);
  }
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
})();
