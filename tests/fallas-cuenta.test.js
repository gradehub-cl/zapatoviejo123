// Entrar, crear cuenta, cambiar o recuperar la clave y los avisos de Amigos
// cuando lo de afuera falla: la app tiene que decir qué pasó, no quedarse
// pensando ni culpar a la contraseña o al wifi. Cuentas y tokens sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','app-session.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
let ok=0,fail=0;const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);if(c)ok++;else fail++;};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function el(){
  const attrs={},clases=new Set();
  const n={style:{setProperty(){},removeProperty(){}},classList:{add:(...x)=>x.forEach(c=>clases.add(c)),remove:(...x)=>x.forEach(c=>clases.delete(c)),contains:c=>clases.has(c),toggle(){}},
    children:[],dataset:{},value:'',textContent:'',innerHTML:'',hidden:false,disabled:false,addEventListener(){},appendChild(h){return h;},setAttribute(k,v){attrs[k]=v;},removeAttribute(k){delete attrs[k];},
    getAttribute:k=>attrs[k]||null,querySelector(){return n;},querySelectorAll(){return [];},focus(){},remove(){},closest(){return null;}};
  return n;
}
// Los plazos corren en milisegundos de prueba: todo temporizador se acorta 1.000 veces.
function app({fetch,crear}={}){
  const ids={},guardado={},clientes=[],avisos=[];
  const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}}),
      supabase:{createClient:(url,llave,opciones)=>{clientes.push(opciones||{});return crear?crear(opciones||{},clientes.length):{auth:{}};}}},
    document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},documentElement:el(),querySelector:()=>el(),querySelectorAll:()=>[],body:el(),head:el()},
    localStorage:{getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}},
    navigator:{onLine:true},location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},crypto:{randomUUID:()=>'prueba'},
    setTimeout:(f,ms)=>setTimeout(f,Math.min(60,(ms||0)/1000)),clearTimeout,AbortController,Response,URL,URLSearchParams,fetch,
    requestAnimationFrame(){return 1;},performance:{now:()=>0},console:{...console,warn(){},error(){}},__avisos:avisos};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx);
  run('showToast=(m,e)=>__avisos.push(m);');
  return {ctx,ids,guardado,clientes,avisos,run};
}
// Una red que no contesta nunca: solo termina si alguien la corta.
const colgada=(_u,o)=>new Promise((_ok,mal)=>o&&o.signal&&o.signal.addEventListener('abort',()=>mal(Object.assign(new Error('The operation was aborted.'),{name:'AbortError'}))));
const SIN_RED={name:'AuthRetryableFetchError',status:0,message:'Failed to fetch'};
const CAIDO={name:'AuthRetryableFetchError',status:503,message:'{}'};
const MALA={status:400,code:'invalid_credentials',message:'Invalid login credentials'};
const conPlazo=(p,ms=1500)=>Promise.race([p,espera(ms).then(()=>'COLGADA')]);

(async()=>{
  console.log('\n=== Entrar y crear cuenta ===');
  async function enviar(modo,{signUp,signIn}){
    const t=app();t.ctx.__auth={signUp:async()=>signUp,signInWithPassword:async()=>signIn};
    t.run(`supabaseClient={auth:__auth};authMode='${modo}';afterLogin=async()=>{};afterSignup=async()=>{};`);
    t.ctx.document.getElementById('auth-user').value='ana@ejemplo.test';
    for(const id of ['auth-pass','auth-pass2'])t.ctx.document.getElementById(id).value='Clave1234';
    await t.run('submitAuth()');
    return {texto:t.ids['auth-error'].textContent,modo:t.run('authMode'),neutro:t.run('MSG_VERIFICA'),boton:t.ids['auth-btn'].disabled};
  }
  let r=await enviar('login',{signIn:{data:{},error:CAIDO}});
  chk('servidor caído: no culpa al internet ni a la contraseña',/GradeHub no está respondiendo/.test(r.texto)&&!r.boton);
  r=await enviar('login',{signIn:{data:{},error:SIN_RED}});
  chk('sin internet: lo dice',/Revisa tu internet/.test(r.texto));
  r=await enviar('login',{signIn:{data:{},error:MALA}});
  chk('clave mala: lo dice',/Correo o contraseña incorrectos/.test(r.texto));
  const EXISTE={data:{user:null,session:null},error:{status:422,code:'user_already_exists',message:'User already registered'}};
  r=await enviar('signup',{signUp:EXISTE,signIn:{data:{},error:SIN_RED}});
  chk('crear cuenta y se corta la red: dice la red, no «revisa tu clave»',/Revisa tu internet/.test(r.texto)&&r.modo==='signup');
  r=await enviar('signup',{signUp:EXISTE,signIn:{data:{},error:CAIDO}});
  chk('crear cuenta y se cae el servidor: dice el servidor',/no está respondiendo/.test(r.texto));
  r=await enviar('signup',{signUp:EXISTE,signIn:{data:{},error:MALA}});
  chk('con la clave que no calza sigue el aviso neutro',r.texto===r.neutro&&r.modo==='login');
  r=await enviar('signup',{signUp:EXISTE,signIn:{data:{},error:{status:429,message:'rate limit'}}});
  chk('el límite de intentos tampoco delata que el correo existe',r.texto===r.neutro);

  console.log('\n=== Recuperar y cambiar la clave con la red colgada ===');
  {
    const t=app({fetch:colgada});
    vm.runInContext(fs.readFileSync(path.join(raiz,'src/app-session/oauth-y-recuperacion.js'),'utf8').match(/function clienteRecuperacion\(\)\{[\s\S]+?\n\}/)[0].replace('!APP_NATIVA','false'),t.ctx);
    t.run('clienteRecuperacion()');
    const f=(t.clientes.at(-1).global||{}).fetch;
    const fin=f?await conPlazo(f('https://ejemplo.test/auth/v1/recover').then(()=>'llegó',e=>e.name)):'sin plazo';
    chk('el correo de recuperación pedido desde la app deja de esperar',fin==='AbortError');
  }
  for(const [nombre,crear,red] of [
    ['al comprobar la clave actual',o=>({auth:{signInWithPassword:async()=>{try{await o.global.fetch('https://ejemplo.test/auth/v1/token');}catch(e){return {data:{},error:SIN_RED};}},signOut:async()=>{},dispose(){}}}),colgada],
    ['al guardar la nueva',()=>({auth:{signInWithPassword:async()=>({data:{session:{},user:{id:'u1'}}}),signOut:async()=>{},dispose(){}}}),colgada],
  ]){
    const t=app({fetch:red,crear});
    const d=id=>t.ctx.document.getElementById(id);
    d('modal').classList.add('open');
    const form=d('cuenta-clave');form.querySelector=s=>d(s.slice(1));
    d('clave-actual').value='ActualDePrueba41';d('clave-nueva').value=d('clave-repetida').value='NuevaDePrueba83';d('clave-verificacion').hidden=true;
    t.ctx.__form=form;
    t.run(`currentUser={id:'u1',email:'ana@ejemplo.test',app_metadata:{provider:'email'}};
      supabaseClient={auth:{getSession:async()=>({data:{session:{user:currentUser,access_token:'x'}}})}};`);
    const fin=await conPlazo(t.run('cambiarClaveCuenta(__form)'));
    chk('cambiar la clave no queda en «Cambiando…» '+nombre,fin===false&&/Revisa tu conexión/.test(d('clave-estado').textContent)&&!d('clave-guardar').disabled);
  }

  console.log('\n=== Entrar a la app cuando no se pudo leer la cuenta ===');
  {
    const t=app();
    t.run("showAppErrorScreen('leer_nube',new TypeError('Failed to fetch'))");
    chk('sin red dice «Sin conexión»',t.ids['app-error-title'].textContent==='Sin conexión');
    t.run("showAppErrorScreen('leer_nube',{code:'57014',message:'canceling statement due to statement timeout'})");
    chk('con el servidor caído dice que es GradeHub',t.ids['app-error-title'].textContent==='GradeHub no responde'&&/no se borró nada/.test(t.ids['app-error-desc'].textContent));
    chk('la copia local avisa la causa correcta',t.run("motivoSinNube({message:'AbortError: signal is aborted'})")==='Sin conexión'&&t.run("motivoSinNube({code:'XX000',message:'boom'})")==='GradeHub no responde');
  }

  console.log('\n=== Avisos de Amigos ===');
  {
    const preparar=(plugin,rpc)=>{const t=app();t.ctx.__p=plugin;t.ctx.__rpc=rpc;t.run('pluginAvisosAmigos=()=>__p;rpcAmigos=__rpc;');return t;};
    const pedidos=[],bien=async(n,a)=>{pedidos.push(n);return true;};
    let t=preparar({activar:()=>new Promise(()=>{}),estado:async()=>({permiso:'concedido'})},bien);
    chk('si Apple no contesta, no queda prendido en falso',await conPlazo(t.run('activarAvisosAmigos()'))===false&&/Apple no respondió/.test(t.avisos.join())&&!t.guardado.gradehub_avisos_amigos);
    let responder;t=preparar({activar:()=>new Promise(f=>{responder=f;}),estado:async()=>({permiso:'sin-preguntar'})},bien);
    const pedido=t.run('activarAvisosAmigos()');await espera(80);responder({permiso:'concedido',token:'abc'});
    chk('leer con calma el permiso de iOS no cuenta como falla',await conPlazo(pedido)===true&&t.guardado.gradehub_avisos_amigos==='abc'&&!t.avisos.length);
    t=preparar({activar:async()=>({permiso:'denegado'}),estado:async()=>({permiso:'denegado'})},bien);
    chk('sin permiso manda a Ajustes del iPhone',await t.run('activarAvisosAmigos()')===null&&/Ajustes del iPhone/.test(t.avisos.join()));
    t=preparar({},async()=>{throw new TypeError('Failed to fetch');});t.guardado.gradehub_avisos_amigos='abc';
    chk('apagarlos sin red lo dice y siguen prendidos',await t.run('apagarAvisosAmigos()')===false&&/No pudimos apagar los avisos/.test(t.avisos.join())&&t.guardado.gradehub_avisos_amigos==='abc');
    t=preparar({},bien);t.guardado.gradehub_avisos_amigos='abc';
    chk('con red se apagan en el servidor y en el teléfono',await t.run('apagarAvisosAmigos()')===true&&pedidos.includes('olvidar_dispositivo')&&!t.guardado.gradehub_avisos_amigos);
  }
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
