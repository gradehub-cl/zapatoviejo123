// Sin señal no se puede perder la app: el token dura una hora, así que quien la
// abre al día siguiente en una sala sin internet llega siempre con uno vencido.
// Hasta el 2026-12-23 eso eran ~25 s de carga y después el login. Además, una
// consulta colgada (ni responde ni falla) dejaba «Cargando…» para siempre.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const raiz=__dirname+'/../';
const lee=f=>fs.readFileSync(raiz+'src/app-session/'+f,'utf8');
const trozo=(src,desde,hasta)=>{const a=src.indexOf(desde),b=src.indexOf(hasta,a);assert(a>=0&&b>a,'no se encontró '+desde);return src.slice(a,b);};

let fallas=0;
const prueba=async(nombre,f)=>{try{await f();console.log('  OK   '+nombre);}catch(e){fallas++;console.log('  FAIL '+nombre+' · '+e.message);}};
const nunca=()=>new Promise(()=>{});

function abrir({guardada={refresh_token:'r',user:{id:'a'}},duena='a',base=true,onboardingDone=true,onLine=true,code=null,recuperando=false,getSession}){
  const ctx={
    navigator:{onLine},setTimeout:(f,ms)=>setTimeout(f,ms/50),clearTimeout,Promise,JSON,Error,
    enRecuperacion:recuperando,VUELTA_AUTH:{code},S:{onboardingDone},
    localStorage:{getItem:k=>k==='llave'?JSON.stringify(guardada):null},
    getCacheOwner:()=>duena,leerBaseSync:uid=>base&&uid===duena?{ramos:[]}:null,
    supabaseClient:{auth:{storageKey:'llave',getSession}},
  };
  vm.createContext(ctx);
  vm.runInContext(trozo(lee('arranque.js'),'const ESPERA_RENOVAR_MS','async function boot()'),ctx);
  return vm.runInContext('sesionAlAbrir()',ctx);
}
const sinRed=()=>Promise.resolve({data:{session:null},error:Object.assign(new Error('fetch'),{name:'AuthRetryableFetchError'})});
const rechazada=()=>Promise.resolve({data:{session:null},error:Object.assign(new Error('x'),{name:'AuthApiError'})});

(async()=>{
  console.log('=== Abrir con la sesión vencida ===');
  await prueba('si la renovación no responde, entra con la sesión y la copia guardadas',async()=>assert.equal((await abrir({getSession:nunca})).user.id,'a'));
  await prueba('sin señal declarada tampoco espera',async()=>assert.equal((await abrir({getSession:nunca,onLine:false})).user.id,'a'));
  await prueba('si la renovación falla por red, también entra',async()=>assert.equal((await abrir({getSession:sinRed})).user.id,'a'));
  await prueba('si alcanza a renovarse, usa la sesión nueva',async()=>assert.equal((await abrir({getSession:async()=>({data:{session:{nueva:true}},error:null})})).nueva,true));
  await prueba('si el servidor la rechaza, no hay sesión (login)',async()=>assert.equal(await abrir({getSession:rechazada}),null));
  await prueba('sin sesión guardada no se inventa una',async()=>assert.equal(await abrir({guardada:null,getSession:async()=>({data:{session:null},error:null})}),null));

  console.log('=== Copias que no sirven para entrar ===');
  for(const [nombre,caso] of Object.entries({
    'la copia es de otra cuenta':{duena:'b'},'no hay base sincronizada':{base:false},
    'no terminó el registro':{onboardingDone:false},'viene de un enlace de acceso':{code:'c'},
    'está recuperando la clave':{recuperando:true}}))
    await prueba(nombre+': avisa que no pudo comprobar la sesión, sin mandar al login',()=>assert.rejects(abrir({...caso,getSession:sinRed}),{name:'AuthRetryableFetchError'}));

  console.log('=== Plazo de las consultas ===');
  const ctx={AbortController,Response,String,setTimeout:(f,ms)=>{ctx.plazo=ms;return setTimeout(f,ctx.prisa?5:ms);},clearTimeout,fetch:null};
  vm.createContext(ctx);
  vm.runInContext(trozo(lee('cliente-y-politicas.js'),'const PLAZO_RED_MS','try{\n  if(window.supabase'),ctx);
  const pedir=(url,o)=>{ctx.__u=url;ctx.__o=o;return vm.runInContext('fetchConPlazo(__u,__o)',ctx);};
  const colgado=(u,o)=>new Promise((_,mal)=>{const f=()=>mal(Object.assign(new Error('cortada'),{name:'AbortError'}));if(o.signal.aborted)f();o.signal.addEventListener('abort',f);});
  await prueba('una consulta colgada termina en AbortError (supabase-js no la repite)',async()=>{ctx.fetch=colgado;ctx.prisa=true;await assert.rejects(pedir('https://x/rest/v1/rpc/algo'),{name:'AbortError'});});
  await prueba('respeta la cancelación de quien llama',async()=>{ctx.prisa=false;const c=new AbortController();const p=pedir('https://x/rest/v1/t',{signal:c.signal});c.abort();await assert.rejects(p,{name:'AbortError'});});
  await prueba('la respuesta llega intacta',async()=>{ctx.fetch=async()=>new Response('{"ñ":1}',{status:206,headers:{'content-range':'0-1/2'}});const r=await pedir('https://x/rest/v1/t');assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'0-1/2');assert.deepEqual(await r.json(),{'ñ':1});});
  await prueba('una respuesta sin cuerpo (204) no falla',async()=>{ctx.fetch=async()=>new Response(null,{status:204});assert.equal((await pedir('https://x/rest/v1/t')).status,204);});
  await prueba('los ramos y los archivos tienen más tiempo',async()=>{
    const plazos=[];for(const u of ['rest/v1/rpc/a','rest/v1/user_ramos?select=data','storage/v1/object/x']){await pedir('https://x/'+u);plazos.push(ctx.plazo);}
    assert(plazos[0]<plazos[1]&&plazos[1]<plazos[2],plazos.join());
  });
  if(fallas){console.log(fallas+' fallas');process.exit(1);}
  process.exit(0);
})();
