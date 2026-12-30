// La app abre con la copia guardada en el teléfono (sw.js, 2026-12-22): ni un
// deploy nuevo ni una red que no responde pueden hacer esperar a quien ya la
// tiene. Corre el sw.js real con un caché y una red de mentira.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {webcrypto}=require('node:crypto');
const codigo=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').replace("'gradehub-dev'","'gradehub-aaaaaaa'");
const ORIGEN='https://ejemplo.invalid',DIA=864e5;
const html=v=>`<meta name="gh-version" content="${v}"/>app ${v}`;
const espera=ms=>new Promise(r=>setTimeout(r,ms));

function entorno({red,plazoCorto=false}){
  const eventos={},almacenes=new Map(),pedidos=[];
  const clave=r=>new URL(typeof r==='string'?r:r.url,ORIGEN).href;
  const almacen=n=>{if(!almacenes.has(n))almacenes.set(n,new Map());const m=almacenes.get(n);
    return {match:async r=>m.get(clave(r))?.clone(),put:async(r,x)=>{m.set(clave(r),x);}};};
  const caches={open:async n=>almacen(n),keys:async()=>[...almacenes.keys()],delete:async n=>almacenes.delete(n),
    match:async(r,{cacheName}={})=>{for(const [n,m] of almacenes){if(cacheName&&n!==cacheName)continue;const x=m.get(clave(r));if(x)return x.clone();}}};
  vm.runInNewContext(codigo,{self:{addEventListener:(t,f)=>{eventos[t]=f;},skipWaiting(){},clients:{claim(){}}},caches,location:{origin:ORIGEN},
    URL,Response,Date,Promise,Set,Uint8Array,Array,crypto:webcrypto,clearTimeout,
    setTimeout:(f,ms)=>setTimeout(f,plazoCorto?20:ms),
    fetch:async(r,o)=>{const u=clave(r);pedidos.push(u);return red(u,o);}});
  const navegar=async(ruta,cache='default')=>{
    let respuesta;const pendientes=[];
    eventos.fetch({request:{method:'GET',mode:'navigate',url:ORIGEN+ruta,cache,headers:new Headers()},respondWith:p=>{respuesta=p;},waitUntil:p=>pendientes.push(p)});
    const r=await respuesta;await espera(5);await Promise.all(pendientes);return r&&r.text();
  };
  const guardar=(ruta,texto,edad=0,fecha=true)=>almacen('gradehub-aaaaaaa').put(ruta,new Response(texto,{headers:fecha?{Date:new Date(Date.now()-edad).toUTCString()}:{}}));
  const instalar=()=>{let p;eventos.install({waitUntil:x=>{p=x;}});return p;};
  return {navegar,guardar,instalar,pedidos,leer:async r=>(await almacen('gradehub-aaaaaaa').match(r))?.text()};
}
const nueva=async()=>new Response(html('bbbbbbb'));
const colgada=()=>new Promise(()=>{});
const caida=async()=>{throw new TypeError('Failed to fetch');};

(async()=>{
  let e=entorno({red:nueva});await e.guardar('/',html('aaaaaaa'));
  assert.equal(await e.navegar('/'),html('aaaaaaa'),'abre con la copia aunque haya un deploy nuevo');
  assert.deepEqual(e.pedidos,[],'sin esperar ni pedir el HTML');

  e=entorno({red:colgada});await e.guardar('/',html('aaaaaaa'));
  assert.equal(await e.navegar('/'),html('aaaaaaa'),'abre aunque la red no responda nunca');

  e=entorno({red:nueva});await e.guardar('/',html('aaaaaaa'),4*DIA);
  assert.equal(await e.navegar('/'),html('bbbbbbb'),'una copia de más de 3 días espera la red');
  assert.equal(await e.leer('/'),html('aaaaaaa'),'y el HTML de otro deploy no se guarda junto a los assets de este');
  e=entorno({red:colgada,plazoCorto:true});await e.guardar('/',html('aaaaaaa'),4*DIA);
  assert.equal(await e.navegar('/'),html('aaaaaaa'),'si la red no llega a tiempo, la copia vieja igual abre');
  e=entorno({red:nueva});await e.guardar('/',html('aaaaaaa'),0,false);
  assert.equal(await e.navegar('/'),html('bbbbbbb'),'sin fecha no se da por vigente');

  for(const modo of ['reload','no-cache']){
    e=entorno({red:nueva});await e.guardar('/',html('aaaaaaa'));
    assert.equal(await e.navegar('/',modo),html('bbbbbbb'),'recargar a propósito va a la red');
  }
  for(const ruta of ['/?amigo=alguien','/?code=abc','/preguntas']){
    e=entorno({red:nueva});await e.guardar('/',html('aaaaaaa'));
    assert.equal(await e.navegar(ruta),html('bbbbbbb'),ruta+' va primero a la red');
    e=entorno({red:caida});await e.guardar('/',html('aaaaaaa'));
    assert.equal(await e.navegar(ruta),html('aaaaaaa'),ruta+' sin red muestra la copia');
  }
  e=entorno({red:async()=>new Response(html('aaaaaaa'))});
  assert.equal(await e.navegar('/'),html('aaaaaaa'),'sin copia, la red');
  assert.equal(await e.leer('/'),html('aaaaaaa'),'y esa, del mismo deploy, queda guardada para sin conexión');

  // El conjunto se instala entero o no se instala.
  const sirve=v=>async u=>new Response(new URL(u).pathname==='/'||u.endsWith('/index.html')?html(v):'x');
  e=entorno({red:sirve('aaaaaaa')});await e.instalar();assert.equal(await e.leer('/'),html('aaaaaaa'));
  e=entorno({red:sirve('bbbbbbb')});await assert.rejects(e.instalar(),/precache/,'un HTML de otro deploy no se instala con estos assets');
  console.log('OK la app abre con la copia guardada: deploy nuevo, red colgada, sin red, copia vieja, recarga, enlaces e instalación completa');
})().catch(x=>{console.error(x);process.exitCode=1;});
