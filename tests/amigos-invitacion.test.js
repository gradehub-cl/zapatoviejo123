// Llegar por el link de un amigo o de un grupo (src/app/amigos-invitacion.js):
// el acceso nombra la invitación y, en la web, se responde sin la app.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(leer).join('\n');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const UID='00000000-0000-4000-8000-000000000001',TOKEN='10000000-0000-4000-8000-000000000001';
const pausa=()=>new Promise(r=>setImmediate(r));

function navegador({search='',ua='',nativa=false,guardado={}}={}){
  const ids={},timers=[],eventos=[],reemplazos=[],focos=[];
  const nuevo=()=>{const cl=new Set();return {style:{setProperty(){},removeProperty(){}},hidden:false,dataset:{},disabled:false,value:'',innerHTML:'',textContent:'',className:'',_o:{},
    addEventListener(n,f){this._o[n]=f;},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},focus(){},select(){},
    classList:{add:(...a)=>a.forEach(x=>cl.add(x)),remove:(...a)=>a.forEach(x=>cl.delete(x)),toggle(){},contains:x=>cl.has(x)},querySelector(){return null;},querySelectorAll(){return [];},insertAdjacentHTML(){}};};
  const almacen=()=>{return {getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}};};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android'};
  const ctx={window,document:{getElementById:id=>ids[id]=ids[id]||nuevo(),createElement:nuevo,addEventListener(){},querySelector:q=>q==='.modal-sheet'||q==='#invitacion-web .modal-title'?(ids[q]=ids[q]||Object.assign(nuevo(),{focus(){focos.push([q,this.textContent,this.tabIndex]);}})):null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
    localStorage:almacen(),sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{userAgent:ua},URL,URLSearchParams,
    location:{origin:'https://gradehub.cl',hostname:'localhost',pathname:'/',search,hash:'',href:'https://gradehub.cl/'+search},history:{state:null,replaceState:(a,b,u)=>reemplazos.push(u)},
    setTimeout:f=>{timers.push(f);return timers.length;},clearTimeout(){},console,gtag:(t,n,d)=>eventos.push([n,d]),requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:window.matchMedia};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx);
  run(`renderHome=()=>{};renderStats=()=>{};renderAgenda=()=>{};renderPerfil=()=>{};globalThis.__rpc=[];globalThis.__tabs=[];showTab=t=>__tabs.push(t);`);
  const entrar=(username,respuestas='{}',onboarding=true)=>run(`S=normalize(Object.assign(freshState(),{tenant:'uc',onboardingDone:${onboarding}}));currentUser={id:'${UID}'};amigosDisponibleCache=true;amigosEstadoCache={username:${JSON.stringify(username)}};
    supabaseClient={rpc:async(n,a)=>{__rpc.push([n,a]);const r=(${respuestas})[n];const v=typeof r==='function'?r(a):r;return v&&v.error?v:{data:v===undefined?null:v,error:null};},auth:{}};`);
  const enviar=async()=>{ids['invitacion-web']._o.submit({preventDefault(){}});for(let i=0;i<8;i++)await pausa();};
  const el=id=>ctx.document.getElementById(id);
  return {run,el,ids,guardado,eventos,reemplazos,focos,timers,entrar,enviar,rpc:()=>JSON.parse(run('JSON.stringify(__rpc)')),hoja:()=>ids['modal-content']?.innerHTML||'',abierta:()=>!!ids.modal?.classList.contains('open')};
}
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',ANDROID='Mozilla/5.0 (Linux; Android 15)';

(async()=>{
  console.log('\n=== El acceso dice quién invita ===');
  let n=navegador({search:'?amigo=Cata.R',ua:IPHONE});
  n.run("ponerModoAuth('signup')");
  chk('nombra a quien invita y qué pasa al crear la cuenta',/@cata\.r<\/span> te invitó/.test(n.ids['auth-titulo'].innerHTML)&&/^Crea tu cuenta gratis/.test(n.ids['auth-sub'].textContent));
  chk('en el iPhone ofrece el App Store y avisa que hay que volver al link',n.ids['auth-invitacion-app'].hidden===false&&/apps\.apple\.com/.test(n.ids['auth-invitacion-app'].innerHTML)&&/vuelve a tocar el link/.test(n.ids['auth-invitacion-app'].innerHTML));
  n.run("ponerModoAuth('login')");chk('al cambiar a iniciar sesión sigue la invitación',/^Inicia sesión/.test(n.ids['auth-sub'].textContent));
  n.run("ponerModoAuth('signup');guardarEntradaProfesor(true);pintarSubtituloAuth()");chk('la entrada de profesor no la muestra',/Tu semestre, /.test(n.ids['auth-titulo'].innerHTML)&&n.ids['auth-invitacion-app'].hidden===true);
  n=navegador();n.run("ponerModoAuth('signup')");chk('sin invitación, el acceso de siempre',/Tu semestre, /.test(n.ids['auth-titulo'].innerHTML)&&n.ids['auth-invitacion-app'].hidden===true);
  chk('el título del HTML y el del código son el mismo',leer('index.html').includes('id="auth-titulo">'+n.run('TITULO_ACCESO')+'</h1>'));
  n=navegador({search:'?amigo=cata',ua:ANDROID});n.run("ponerModoAuth('signup')");
  const link=n.run("linkAbrirAppAndroid('cata')");
  chk('en Android abre la app por /unirse y, si no está, va a Google Play',link.startsWith('intent://gradehub.cl/unirse?amigo=cata#Intent;scheme=https;package=cl.gradehub.app;')&&link.includes(encodeURIComponent('https://play.google.com/store/apps/details?id=cl.gradehub.app'))&&/intent:/.test(n.ids['auth-invitacion-app'].innerHTML));

  console.log('\n=== Con sesión en la web ===');
  n=navegador({search:'?amigo=cata'});
  n.entrar(null,"{amigos_username_disponible:'disponible',fijar_username:a=>a.p_username,solicitar_amistad:'enviada'}",false);
  n.run('abrirAmigoPendiente()');chk('en el onboarding espera',!n.abierta()&&n.guardado.gradehub_amigo_pendiente==='cata');
  n.run('S.onboardingDone=true;abrirAmigoPendiente()');
  chk('después abre una sola hoja, con el username incluido',n.abierta()&&/Agrega a @cata/.test(n.hoja())&&/id="amigos-username"/.test(n.hoja())&&n.run('__tabs.length')===0);
  chk('se consume y sale de la dirección',!('gradehub_amigo_pendiente' in n.guardado)&&n.reemplazos.at(-1)==='/');
  n.el('amigos-username').value='ana.s';await n.enviar();
  chk('fija el username y manda la solicitud',n.rpc().some(r=>r[0]==='fijar_username'&&r[1].p_username==='ana.s')&&n.rpc().some(r=>r[0]==='solicitar_amistad'&&r[1].p_username==='cata')&&/Solicitud enviada/.test(n.hoja()));
  chk('en computador no ofrece tiendas y lleva a Amigos',!/app-store-es|google-play-es/.test(n.hoja())&&/Ir a Amigos/.test(n.hoja()));
  chk('la invitación de amigo no pasa por la confirmación ni mueve el foco a ella',n.focos.length===0);
  n.ids['invitacion-ir']._o.click();await pausa();
  chk('«Ir a Amigos» cierra la hoja y abre la pestaña en Tus amigos',!n.abierta()&&n.run('__tabs.at(-1)')==='amigos'&&n.run('pestanaAmigosActual()')==='amigos');
  chk('ningún evento lleva el username',n.eventos.some(e=>e[0]==='invitacion_amigos'&&e[1].accion==='conectada')&&!/cata|ana\.s/.test(JSON.stringify(n.eventos)));

  n=navegador({search:'?amigo=cata'});n.entrar('ana.s',"{solicitar_amistad:{data:null,error:{code:'P0001',message:'no encontramos a esa persona'}}}");
  n.run('abrirAmigoPendiente()');await n.enviar();
  chk('de otra U: lo explica y no dice que se envió',/misma U/.test(n.ids['amigos-username-estado'].textContent)&&!/Solicitud enviada/.test(n.hoja()));
  n=navegador({search:'?amigo=cata',ua:IPHONE});n.entrar('ana.s',"{solicitar_amistad:'enviada'}");n.run('abrirAmigoPendiente()');await n.enviar();
  chk('en el iPhone ofrece también el App Store, y solo ese',/app-store-es/.test(n.hoja())&&!/google-play-es/.test(n.hoja())&&/Ir a Amigos/.test(n.hoja()));
  n=navegador({search:'?amigo=ana.s'});n.entrar('ana.s');n.run('abrirAmigoPendiente()');chk('mi propio link no abre nada',!n.abierta());
  n=navegador({search:'?amigo=cata'});n.entrar('ana.s');n.run("document.getElementById('modal').classList.add('open');abrirAmigoPendiente()");
  chk('no reemplaza una hoja abierta: espera',n.hoja()===''&&n.guardado.gradehub_amigo_pendiente==='cata');
  n.run("document.getElementById('modal').classList.remove('open')");n.timers.at(-1)();chk('y la abre cuando se cierra',/Agrega a @cata/.test(n.hoja()));

  console.log('\n=== Un grupo ===');
  n=navegador({search:'?grupo=1',guardado:{gradehub_enlace_grupo:TOKEN,gradehub_invitacion_fecha:String(Date.now())}});
  n.entrar('ana.s',"{abrir_enlace_grupo:a=>({nombre:'Estudio <b>',id:a.p_unirse?'g1':null})}");n.run('abrirAmigoPendiente()');
  chk('al abrir la hoja el foco no se mueve',n.abierta()&&n.focos.length===0);
  await n.enviar();chk('primero mira el grupo, sin unirse',n.rpc().length===1&&n.rpc()[0][1].p_unirse===false);
  chk('el foco pasa al título, que ya pregunta si unirse',JSON.stringify(n.focos)===JSON.stringify([['#invitacion-web .modal-title','¿Unirte a Estudio <b>?',-1]])&&n.el('amigos-username-ok').textContent==='Unirme');
  // El DOM de prueba reutiliza el botón; en el navegador, repintar trae uno nuevo y activo.
  n.el('amigos-username-ok').disabled=false;
  await n.enviar();chk('el segundo toque confirma y une',n.rpc()[1][1].p_unirse===true&&/Ya estás en Estudio &lt;b&gt;/.test(n.hoja()));
  n.run("currentTab='amigos';pintarAmigos=()=>{};globalThis.__grupo=null;abrirGrupo=id=>{__grupo=id;}");
  n.ids['invitacion-ir']._o.click();for(let i=0;i<12;i++)await pausa();
  chk('«Ver el grupo» abre ese grupo en la web',!n.abierta()&&n.run('__tabs.at(-1)')==='amigos'&&n.run('__grupo')==='g1');
  const pagina=leer('unirse.js'),html=leer('unirse.html');
  chk('la página del grupo deja el token con las claves que lee la app',pagina.includes("'gradehub_enlace_grupo'")&&pagina.includes("'gradehub_invitacion_fecha'")&&/href="\/\?grupo=1"/.test(html));
  chk('y lleva a las mismas tiendas',html.includes(n.run('WRAPPED_TIENDA_IOS'))&&html.includes(n.run('WRAPPED_TIENDA_ANDROID')));
  chk('tiene tarjeta para WhatsApp',/og:title" content="Te invitaron a un grupo/.test(html)&&/og:image" content="https:\/\/gradehub\.cl\/og-amigos\.png"/.test(html));

  console.log('\n=== La invitación dura una semana ===');
  n=navegador({guardado:{gradehub_amigo_pendiente:'cata',gradehub_invitacion_fecha:String(Date.now()-8*864e5)}});
  chk('vencida se olvida',n.run('hayLinkAmigoPendiente()')===false&&!('gradehub_amigo_pendiente' in n.guardado));

  console.log('\n=== En la app ===');
  n=navegador({nativa:true,ua:ANDROID});n.entrar(null);
  chk('el router no convierte /unirse?amigo= en Inicio',n.run("destinoEnlaceUniversal('https://gradehub.cl/unirse?amigo=cata')")===null);
  chk('lo recibe Amigos',n.run("recibirLinkAmigo('https://gradehub.cl/unirse?amigo=Cata')")===true&&n.guardado.gradehub_amigo_pendiente==='cata');
  chk('y sigue en la pestaña Amigos, sin la hoja de la web',n.run('__tabs.join()')==='amigos'&&!n.abierta());
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);});
