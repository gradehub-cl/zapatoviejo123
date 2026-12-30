// Entrar, salir y volver a la cuenta (revisión del 22-12-2026): lo que fallaba
// sin decir nada. Cuentas sintéticas; el cliente de Supabase es un doble.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const fuente=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(leer).join('\n');
const LLAVE='sb-sintetico-auth-token';
function arnes({hash='',search='',guardado={},signOut=async()=>({error:null}),rpc=async()=>({data:null,error:null})}={}){
  const ids={},toasts=[],scopes=[],almacen=new Map(Object.entries(guardado));
  const el=()=>{const c=new Set();return {style:{setProperty(){},removeProperty(){}},value:'',textContent:'',innerHTML:'',dataset:{},disabled:false,children:[],
    classList:{add:(...x)=>x.forEach(v=>c.add(v)),remove:(...x)=>x.forEach(v=>c.delete(v)),contains:v=>c.has(v),toggle(){}},
    addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},remove(){}};};
  const location={origin:'https://gradehub.cl',pathname:'/',hash,search,href:'https://gradehub.cl/'+search+hash,reload(){}};
  const cliente={auth:{storageKey:LLAVE,onAuthStateChange(){},getSession:async()=>({data:{session:null}}),
    signOut:async o=>{scopes.push(o&&o.scope);return signOut(o);}},rpc,from(){throw Error('sin red');}};
  const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}}),supabase:{createClient:()=>cliente}},
    document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
    navigator:{onLine:true},location,history:{state:null,replaceState(a,b,u){location.href='https://gradehub.cl'+u;}},performance:{now:()=>0},
    setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){return 1;},console:{...console,warn(){},error(){}},URL,URLSearchParams};
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  ctx.__toasts=toasts;vm.runInContext(`showToast=(t,e)=>__toasts.push(t);track=()=>{};`,ctx);
  return {ids,almacen,toasts,scopes,location,run:c=>vm.runInContext(c,ctx)};
}
const aviso=h=>h.ids['auth-error']?h.ids['auth-error'].textContent:'';
const copia=JSON.stringify({ramos:[],userName:'Ana',tenant:'uc',onboardingDone:true});

(async()=>{
  // Cerrar sesión.
  let h=arnes({guardado:{[LLAVE]:'{}'}});
  h.run(`currentUser={id:'u-1'}`);await h.run('cerrarSesion()');
  assert.deepEqual(h.scopes,['local'],'salir en un equipo no cierra los demás');
  h=arnes({guardado:{[LLAVE]:'{"refresh_token":"sintetico"}'},signOut:async()=>({error:{message:'Failed to fetch'}})});
  h.run(`currentUser={id:'u-1'}`);await h.run('cerrarSesion()');
  assert.equal(h.almacen.has(LLAVE),false,'aunque Supabase falle, la sesión no queda guardada en el equipo');

  h=arnes();h.run(`currentUser={id:'u-1'}`);
  assert.equal(await h.run('cerrarOtrasSesiones()'),true);
  assert.deepEqual(h.scopes,['others']);
  assert.equal(h.run('currentUser.id'),'u-1','y en este se sigue adentro');
  h=arnes({signOut:async()=>({error:{message:'x'}})});h.run(`currentUser={id:'u-1'}`);
  assert.equal(await h.run('cerrarOtrasSesiones()'),false);
  assert.match(h.toasts[0],/No pudimos cerrar/,'un fallo no se anuncia como hecho');

  // Volver desde un enlace o con la sesión vencida.
  h=arnes({hash:'#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid'});await h.run('boot()');
  assert.match(aviso(h),/enlace venció o ya se usó/);
  assert.equal(h.run('authMode'),'login','con «¿Olvidaste tu contraseña?» a la vista');
  assert.equal(h.location.href,'https://gradehub.cl/','el error no queda en la dirección');
  h=arnes({search:'?error=access_denied&utm_source=x'});await h.run('boot()');
  assert.match(aviso(h),/No terminaste de entrar/);
  assert.equal(h.location.href,'https://gradehub.cl/?utm_source=x','lo demás se conserva');
  h=arnes({hash:'#error=server_error&error_description=Database+error+saving+new+user'});await h.run('boot()');
  assert.match(aviso(h),/correos temporales/,'un correo bloqueado que entró con Google también se explica');
  h=arnes({search:'?code=sintetico'});await h.run('boot()');
  assert.match(aviso(h),/cambiar tu contraseña/,'un enlace pedido desde una app antigua dice cómo seguir');
  h=arnes({guardado:{gradehub_v1:copia,gradehub_cache_owner:'u-1'}});await h.run('boot()');
  assert.match(aviso(h),/Tu sesión se cerró/);
  assert.ok(h.almacen.has('gradehub_v1'),'y la copia sigue ahí');
  h=arnes();await h.run('boot()');
  assert.equal(aviso(h),'','una visita normal no ve ningún aviso');

  // Borrar la cuenta.
  let borrados=0,soltar;
  h=arnes({rpc:async n=>{if(n==='eliminar_mi_cuenta'){borrados++;await new Promise(r=>{soltar=r;});}return {data:null,error:null};}});
  h.run(`currentUser={id:'u-1'};localStorage.setItem(CLAVE_ULTIMO_LOGIN,'correo')`);
  const uno=h.run('eliminarCuenta()'),dos=h.run('eliminarCuenta()');
  await new Promise(r=>setImmediate(r));soltar();await uno;await dos;
  assert.equal(borrados,1,'tocar dos veces borra una');
  assert.equal(h.almacen.has('gradehub_ultimo_login'),false,'no recuerda cómo entraba una cuenta que ya no existe');
  h=arnes({rpc:async()=>({data:null,error:{message:'TypeError: Failed to fetch'}})});h.run(`currentUser={id:'u-1'}`);
  await h.run('eliminarCuenta()');
  assert.match(h.toasts.at(-1),/Revisa tu conexión/);

  // Correo pendiente y de quién es la entrada.
  assert.match(h.run(`textoCorreoPendiente({new_email:'nuevo@ejemplo.test'})`),/Falta confirmar nuevo@ejemplo\.test/);
  assert.equal(h.run(`textoCorreoPendiente({})`),'');
  assert.match(h.run(`ayudaCorreoCuenta({app_metadata:{provider:'google'}})`),/Entras con Google, y eso no cambia/);
  assert.match(h.run(`ayudaCorreoCuenta({app_metadata:{provider:'email'}})`),/con ella entras/);
  console.log('OK: entrar, salir, enlaces vencidos, borrar la cuenta y correo pendiente');
})().catch(e=>{console.error(e);process.exitCode=1;});
