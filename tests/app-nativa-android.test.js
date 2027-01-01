// La app de Android (Capacitor) comparte todo lo de la app iOS menos lo que
// solo existe en el iPhone: widgets, Actividad en Vivo, Apple nativo y el gesto
// de volver desde el borde. Los avisos de evaluación y Canvas por calendario sí
// corren. Sin getPlatform (los tests viejos) sigue contando como iPhone.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function contexto(plataforma,{canvas=false,protocolo='https:'}={}){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  if(plataforma){
    window.Capacitor={isNativePlatform:()=>true,registerPlugin:()=>({guardarResumen:()=>Promise.reject(new Error('not implemented'))}),
      Plugins:{LocalNotifications:{getPending:async()=>({notifications:[{id:7,extra:{gradehub:'prueba'}},{id:8,extra:{}}]}),
        cancel:async o=>{(window.__cancelados=window.__cancelados||[]).push(...o.notifications.map(n=>n.id));}},...(canvas?{GradeHubCanvas:{desconectar:async o=>{window.__canvasDesconectado=o.cuenta;return {conectado:false}}}}:{})}};
    if(plataforma!=='sin-plataforma')window.Capacitor.getPlatform=()=>plataforma;
  }
  const ctx={window,document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',hash:'',protocol:protocolo},
    setTimeout:f=>{f();return 1;},clearTimeout(){},console,URL,currentUser:{id:'00000000-0000-0000-0000-000000000001'}};
  vm.createContext(ctx);
  vm.runInContext(['data.js','engine.js','app.js','herramientas.js'].map(leer).join('\n'),ctx);
  vm.runInContext(`S.tenant='uc';esCuentaProfesor=()=>false;`,ctx);
  return c=>vm.runInContext(c,ctx);
}

console.log('\n=== Quién es iPhone y quién Android ===');
const android=contexto('android'),ios=contexto('ios'),viejo=contexto('sin-plataforma'),web=contexto(null);
chk('Android es app nativa',android('enAppNativa()')===true);
chk('Android no es iPhone',android('enAppIOS()')===false);
chk('iOS es iPhone',ios('enAppIOS()')===true);
chk('sin getPlatform cuenta como iPhone (tests y binarios viejos)',viejo('enAppIOS()')===true);
chk('la web no es ninguna',web('enAppNativa()')===false&&web('enAppIOS()')===false);
chk('la analítica distingue Android de iOS',android('propsAnaliticaCuenta().plataforma')==='android'&&ios('propsAnaliticaCuenta().plataforma')==='ios'&&web('propsAnaliticaCuenta().plataforma')==='web');
chk('los avisos push de amigos (APNs) no aparecen en Android',android('pluginAvisosAmigos()')===null);

console.log('\n=== Lo que es solo del iPhone ===');
chk('Android no arma un plugin de widgets que falla en cada llamada',android('pluginWidgets()')===null);
chk('el iPhone sí tiene widgets',!!ios('pluginWidgets()'));

console.log('\n=== Lo que Android sí tiene ===');
chk('avisos de evaluación en Android (notificaciones locales)',android('avisosPruebasDisponibles()')===true);
chk('avisos de evaluación siguen en el iPhone',ios('avisosPruebasDisponibles()')===true);
chk('avisos no aparecen en la web',web('avisosPruebasDisponibles()')===false);
chk('Android sin Canvas nativo usa el calendario .ics',android('canvasIcsDisponible()')===true);
const androidCanvas=contexto('android',{canvas:true});
chk('Android con plugin usa Canvas nativo',androidCanvas('canvasDisponible()')===true);
chk('Android con plugin omite el calendario .ics',androidCanvas('canvasIcsDisponible()')===false);
chk('el iPhone con Canvas nativo no muestra el .ics',contexto('ios',{canvas:true})('canvasIcsDisponible()')===false);
// La web adentro (capacitor://) llama a gradehub.cl: la FEN ve el .ics y la UC su token.
const iphone=t=>{const r=contexto('ios',{canvas:true,protocolo:'capacitor:'});r(`S.tenant='${t}'`);return r;};
chk('el iPhone (capacitor://) muestra el .ics a la FEN, que no tiene Canvas nativo',iphone('fen')('canvasIcsDisponible()')===true);
chk('y a la UC no: ahí está su token',iphone('uc')('canvasIcsDisponible()')===false);
chk('la web sigue mostrando el .ics',web('canvasIcsDisponible()')===true);
const olfato=r=>r(`SECCIONES_STATS.find(x=>x.id==='olfato').disponible()`);
chk('«Tu olfato» (sale de la Actividad en Vivo) no aparece en Android',olfato(android)===false&&olfato(ios)===true);
const ajustes=(leer('app.js')+leer('herramientas.js'));
chk('el texto de los avisos en Android no promete pantalla de bloqueo ni dice iPhone',
  /:'La noche anterior y, si anotaste la hora, 15 minutos antes, para caminar a la sala\. Al terminar, te preguntamos cómo te fue\. Las tareas y entregas, la noche anterior y 3 horas antes\. Solo en este teléfono\.'/.test(ajustes));

(async()=>{
await androidCanvas('olvidarCanvasCuenta()');
chk('la limpieza de cuenta llama al plugin Android con su dueño',
  androidCanvas('window.__canvasDesconectado')===androidCanvas('currentUser.id'));
const puente='android/app/src/main/java/cl/gradehub/app/';
chk('MainActivity registra GradeHubCanvas',leer(puente+'MainActivity.java').includes('registerPlugin(GradeHubCanvas.class)'));
chk('Capacitor Android protege los argumentos del puente también en debug',JSON.parse(leer('capacitor.config.json')).android.loggingBehavior==='none');
const xml='android/app/src/main/res/xml/';
chk('las credenciales quedan fuera del respaldo y la transferencia',[
  'backup_rules.xml','data_extraction_rules.xml'
].every(f=>leer(xml+f).includes('gradehub_canvas_tokens.xml'))&&leer(xml+'data_extraction_rules.xml').includes('device-transfer'));

console.log('\n=== Avisos en Android, sin widgets ===');
android(`S.onboardingDone=true;var __programados=0;programarAvisosPruebas=()=>{__programados++};publicarResumenWidgets()`);
chk('guardar notas programa los avisos aunque no haya widgets',android('__programados')===1);
android('borrarResumenWidgets()');await new Promise(r=>setImmediate(r));
chk('cerrar sesión cancela los avisos de esa cuenta (y solo los nuestros)',JSON.stringify(android('window.__cancelados'))==='[7]');

console.log('\n=== Barras, enlaces y archivos ===');
{
  const barras=(plataforma,conSistema)=>{const r=contexto(plataforma);
    r(`var __b=[];window.Capacitor.Plugins.StatusBar={setStyle:async o=>{__b.push('estado:'+o.style)}};
      ${conSistema?"window.Capacitor.Plugins.SystemBars={setStyle:async o=>{__b.push('todas:'+o.style)}};":''}
      prefersDark=()=>true;_aparienciaNativa=null;sincronizarAparienciaNativa();`);return r('__b.join()');};
  chk('Android pinta también los botones de abajo',barras('android',true)==='todas:DARK');
  chk('un binario sin SystemBars sigue como antes',barras('android',false)==='estado:DARK');
  chk('el iPhone no cambia',barras('ios',true)==='estado:DARK');
  const enlace=(plataforma,url)=>{const r=contexto(plataforma);
    r(`var __e=[];location.assign=u=>__e.push('sistema:'+u);window.Capacitor.Plugins.Browser={open:async o=>{__e.push('hoja:'+o.url)}}`);
    r(`abrirFuera(${JSON.stringify(url)})`);return r('__e.join()');};
  chk('WhatsApp e Instagram abren su app en Android',enlace('android','https://wa.me/56900000000')==='sistema:https://wa.me/56900000000'&&enlace('android','https://www.instagram.com/x/').startsWith('sistema:'));
  chk('un sitio parecido o cualquier otro sigue en la hoja',enlace('android','https://nowa.me/x').startsWith('hoja:')&&enlace('android','/terminos.html')==='hoja:https://gradehub.cl/terminos.html');
  chk('en el iPhone WhatsApp sigue en la hoja',enlace('ios','https://wa.me/56900000000').startsWith('hoja:'));
  const acepta=ua=>{const r=contexto(null);r(`navigator.userAgent=${JSON.stringify(ua)}`);return r(`aceptaIcs('.ics')`);};
  chk('Android deja elegir un .ics que llega sin tipo; el resto, igual',acepta('Linux; Android 14')==='.ics,application/octet-stream'&&acepta('iPhone')==='.ics');
  chk('la cámara está declarada en el manifiesto y «Sacar foto» sale desde esa versión',/<queries>[\s\S]*IMAGE_CAPTURE/.test(leer('android/app/src/main/AndroidManifest.xml'))
    &&android('camaraAndroid()')===false&&android('_compilacionAndroid=3;camaraAndroid()')===true);
}

console.log('\n=== Botón atrás de Android ===');
const atras=contexto('android');
atras(`var __pasos=[];KeyboardEvent=function(t,o){this.type=t;this.key=o.key};
  window.Capacitor.Plugins.App={minimizeApp(){__pasos.push('fondo')}};
  history={back(){__pasos.push('historial')}};showTab=t=>__pasos.push('tab:'+t);
  document.activeElement={dispatchEvent(e){__pasos.push(e.type+':'+e.key)}};
  var __abierto=null,__enRamo=false;
  document.querySelector=s=>__abierto&&s.includes(__abierto)?{contains:()=>true}:null;NAV_TABS=['home','agenda','stats','amigos'];
  document.getElementById=id=>id==='screen-ramo'?{classList:{contains:()=>__enRamo}}:null;`);
chk('con una hoja abierta, atrás la cierra como Escape',atras(`__abierto='#modal.open';atrasAndroid(true)`)==='capa'&&atras('__pasos.pop()')==='keydown:Escape');
chk('con una confirmación abierta, también',atras(`__abierto='.confirm-overlay.open';atrasAndroid(false)`)==='capa');
chk('en un ramo, vuelve a la pestaña',atras(`__abierto=null;__enRamo=true;currentTab='agenda';atrasAndroid(true)`)==='ramo'&&atras('__pasos.pop()')==='tab:agenda');
chk('en un panel con vistas, recorre su historial',atras(`__enRamo=false;currentTab='admin';history.state={nav:'admin',vista:'hoy'};atrasAndroid(true)`)==='historial');
chk('desde otra pestaña vuelve a Inicio, no saca de la app',atras(`currentTab='stats';atrasAndroid(true)`)==='inicio'&&atras('__pasos.pop()')==='tab:home');
atras(`currentTab='home'`);
chk('con el tutorial encima, lo cierra',atras(`__abierto='.tuto';atrasAndroid(false)`)==='capa'&&atras('__pasos.pop()')==='keydown:Escape');
atras(`__abierto=null`);
chk('un QR abierto se cierra solo él',atras(`var __todos=document.querySelectorAll,__cerrado=0;document.querySelectorAll=s=>s==='dialog[open]'?[{close(){__cerrado++}}]:[];atrasAndroid(true)`)==='dialogo'&&atras('__cerrado')===1);
atras(`document.querySelectorAll=s=>s.startsWith('#modal.open')?[{textContent:'Volver a comprobar',matches:()=>false,getClientRects:()=>[1],click(){__pasos.push('mal')}},{textContent:'← Volver',matches:()=>false,getClientRects:()=>[1],click(){__pasos.push('volver')}}]:[]`);
chk('una hoja con pasos vuelve al anterior en vez de cerrarse',atras(`atrasAndroid(false)`)==='paso'&&atras('__pasos.pop()')==='volver');
atras(`document.querySelectorAll=s=>s.startsWith('#modal.open')?[{textContent:'Cancelar',matches:s=>s.includes('[data-rc-cancelar]'),getClientRects:()=>[1],click(){__pasos.push('lista')}}]:[]`);
chk('al opinar de un ramo hace lo mismo que Cancelar, que vuelve a la lista',atras(`atrasAndroid(false)`)==='paso'&&atras('__pasos.pop()')==='lista');
atras(`document.querySelectorAll=s=>s.startsWith('#modal.open')?[{textContent:'',matches:s=>s.split(',').includes('.hoja-volver'),getClientRects:()=>[1],click(){__pasos.push('tablero')}}]:[]`);
chk('en un ramo del planificador, el ‹ sin texto de la barra vuelve al tablero en vez de cerrarlo entero',atras(`atrasAndroid(false)`)==='paso'&&atras('__pasos.pop()')==='tablero');
atras(`document.querySelectorAll=__todos;__pantalla='';__id=document.getElementById;document.getElementById=id=>id===__pantalla?{classList:{contains:()=>true}}:null;obBack=()=>__pasos.push('obBack');obPasos=()=>[1,2,3]`);
chk('el onboarding vuelve un paso',atras(`__pantalla='screen-onboard';obStep=2;atrasAndroid(false)`)==='paso'&&atras('__pasos.pop()')==='obBack');
chk('y en el primero no cierra la sesión: la app se va al fondo',atras(`obStep=1;atrasAndroid(false)`)==='fondo'&&atras('__pasos.pop()')==='fondo');
atras(`document.getElementById=__id`);
chk('al final la app se va al fondo, no se cierra',atras(`atrasAndroid(false)`)==='fondo'&&atras('__pasos.pop()')==='fondo');
const exacta=async(permiso,plataforma='android')=>{const r=contexto(plataforma);
  return r('alarmaExactaPermitida')({checkExactNotificationSetting:async()=>({exact_alarm:permiso})});};
chk('Android programa exacta solo si la persona permitió «Alarmas y recordatorios»',await exacta('granted')===true&&await exacta('denied')===false);
chk('en el iPhone no se pregunta',await exacta('denied','ios')===true);
chk('cada aviso dice si va exacto y despierta al teléfono',/schedule:\{at:a\.at,allowWhileIdle:true\},isExactNotification:exacta/.test((leer('app.js')+leer('herramientas.js'))));
chk('«Alarmas y recordatorios» se pide solo al activar los avisos, no al reprogramar',
  ((leer('app.js')+leer('herramientas.js')).match(/changeExactNotificationSetting\(\)/g)||[]).length===1&&/async function alternarAvisosPruebas[\s\S]*changeExactNotificationSetting\(\)/.test((leer('app.js')+leer('herramientas.js'))));
chk('preparar no termina en error en Android (la última línea no es un && que falla)',!/\[ "\$PLATAFORMA" = ios \] &&/.test(leer('bin/preparar-ios.sh')));
chk('solo Android escucha el botón atrás',/if\(App&&!APP_IOS&&typeof atrasAndroid==='function'\)App\.addListener\('backButton'/.test(leer('app-session.js')));

console.log('\n=== Compartir y guardar archivos ===');
{
  const armar=(plataforma,conPlugin)=>{const r=contexto(plataforma);
    r(`var __env=[],__toast=[],__clics=0;showToast=(m,e)=>__toast.push([m,!!e]);
      File=class{constructor(p,n,o){this.name=n;this.type=o.type}};
      FileReader=class{readAsDataURL(){this.result='data:x;base64,QUJD';this.onload()}};
      URL.createObjectURL=()=>'blob:x';URL.revokeObjectURL=()=>{};
      document.body.appendChild=a=>{a.click=()=>__clics++;a.remove=()=>{}};
      ${conPlugin?'window.Capacitor.Plugins.GradeHubCompartir={compartir:async d=>{__env.push(d)}};':''}`);
    return r;};
  const nuevo=armar('android',true),anterior=armar('android',false),navegador=armar(null,false);
  chk('Android guarda por la hoja del sistema, con el tipo sin charset',nuevo(`guardarArchivo({type:'text/calendar;charset=utf-8'},'a.ics')`)===true);
  await new Promise(r=>setImmediate(r));
  chk('y manda nombre, tipo y contenido al plugin',nuevo('JSON.stringify(__env[0])')==='{"titulo":"","texto":"","nombre":"a.ics","tipo":"text/calendar","base64":"QUJD"}'&&nuevo('__clics')===0);
  await nuevo(`compartirAndroid({text:'Hola',url:'https://gradehub.cl/'})`);
  chk('un link se comparte junto a su texto',nuevo('__env[1].texto')==='Hola https://gradehub.cl/');
  chk('una imagen sin guardarImagen (versionCode 3) sale por la hoja del sistema',nuevo(`guardarArchivo({type:'image/png'},'a.png')`)===true);
  await new Promise(r=>setImmediate(r));
  chk('con su nombre y sin decir que quedó guardada',nuevo('__env[2].nombre')==='a.png'&&nuevo('__toast.length')===0);
  const galeria=armar('android',true),sinPermiso=armar('android',true);
  galeria(`var __gal=[];window.Capacitor.Plugins.GradeHubCompartir.guardarImagen=async d=>{__gal.push(d)}`);
  galeria(`guardarArchivo({type:'image/png'},'a.png')`);galeria(`guardarArchivo({type:'text/calendar'},'a.ics')`);
  sinPermiso(`window.Capacitor.Plugins.GradeHubCompartir.guardarImagen=async()=>{throw new Error('Android 9')}`);
  sinPermiso(`guardarArchivo({type:'image/png'},'a.png')`);
  await new Promise(r=>setImmediate(r));
  chk('una imagen queda en la galería y se avisa; un .ics sigue por la hoja',galeria('JSON.stringify(__gal)')==='[{"titulo":"","texto":"","nombre":"a.png","tipo":"image/png","base64":"QUJD"}]'
    &&galeria('__toast.length')===1&&/galería/.test(galeria('__toast[0][0]'))&&galeria('__env.map(e=>e.nombre).join()')==='a.ics');
  chk('si el teléfono no la deja guardar, se abre la hoja y no se promete nada',sinPermiso('__env[0].nombre')==='a.png'&&sinPermiso('__toast.length')===0);
  anterior(`showToast=(m,e,a)=>__toast.push([m,!!e,a]);var __fuera=[];abrirFuera=u=>__fuera.push(u);var WRAPPED_TIENDA_ANDROID='https://play.google.com/x'`);
  chk('un binario sin el plugin avisa en vez de no hacer nada',anterior(`guardarArchivo({type:'image/png'},'a.png')`)===false&&anterior('__toast[0][1]')===true);
  anterior('__toast[0][2].alTocar()');
  chk('y ofrece actualizar en Google Play',anterior('__fuera[0]')==='https://play.google.com/x');
  chk('la web sigue descargando',navegador(`guardarArchivo({type:'image/png'},'a.png')`)===true&&navegador('__clics')===1);
  chk('MainActivity registra GradeHubCompartir',leer(puente+'MainActivity.java').includes('registerPlugin(GradeHubCompartir.class)'));
}
const manifiesto=leer('android/app/src/main/AndroidManifest.xml'),verificado=(manifiesto.match(/<intent-filter android:autoVerify="true">[\s\S]*?<\/intent-filter>/g)||[]);
chk('gradehub.cl solo abre la app en /unirse: la raíz recibe el login y la recuperación web',verificado.length===1&&
  (verificado[0].match(/android:path\w*="[^"]*"/g)||[]).join()==='android:path="/unirse"');
chk('sin red hay una página propia, no el error de Chrome',/errorPath="sin-conexion\.html"/.test(leer('bin/preparar-ios.sh'))&&fs.existsSync(path.join(raiz,'android/sin-conexion.html')));

console.log('\n=== El .aab de Play ===');
const play=leer('bin/android-play.sh'),gradle=leer('android/app/build.gradle');
chk('ninguna contraseña ni clave en el repo: jarsigner la pide',!/storepass|keypass|storePassword|keyPassword/.test(play+gradle)&&/jarsigner" -keystore "\$KEYSTORE"/.test(play));
chk('la de Play carga gradehub.cl, nunca la versión de prueba',/unset GRADEHUB_SERVIDOR/.test(play)&&/c\.server\.url!=="https:\/\/gradehub\.cl"/.test(play));
chk('sin firma se detiene (jarsigner -verify no sirve de control)',/if \[ -z "\$HUELLA" \]/.test(play)&&!/jarsigner" -verify/.test(play));
chk('la firma tiene que ser la clave de subida de assetlinks.json',/grep -qF "\$HUELLA" \.well-known\/assetlinks\.json/.test(play));
const lectura=play.match(/VERSION="\$\((awk .*)\)"/)[1];
chk('el script muestra el número de versionCode, no el comentario',/^\d+$/.test(require('child_process').execSync(lectura,{cwd:raiz,encoding:'utf8'}).trim()));
chk('versionCode mayor que el del TWA (1)',+(gradle.match(/versionCode (\d+)/)||[])[1]>1);
chk('R8 optimiza la versión de Play y conserva Capacitor, que lee sus anotaciones en ejecución',/minifyEnabled true/.test(gradle)&&/^-keep class com\.getcapacitor\.\*\* \{ \*; \}$/m.test(leer('android/app/proguard-rules.pro')));

console.log('\n=== Apple y el gesto de volver ===');
const app=(leer('app.js')+leer('herramientas.js')),sesion=leer('app-session.js');
chk('Apple nativo solo en el iPhone',/provider==='apple'&&APP_IOS\)\{await entrarConAppleNativo/.test(sesion));
chk('revocar Apple al borrar la cuenta solo en el iPhone',/cuentaConApple\(currentUser\)&&typeof enAppIOS==='function'&&enAppIOS\(\)/.test(app));
chk('volver desde el borde solo en el iPhone',/if\(animando\|\|g\|\|!enAppIOS\(\)/.test(app));
const constantes=sesion.match(/const APP_NATIVA=.*\n(?:\/\/.*\n)*const APP_IOS=.*/)[0];
const appIos=plataforma=>vm.runInContext(constantes+';APP_IOS',vm.createContext({window:{Capacitor:{isNativePlatform:()=>true,...(plataforma?{getPlatform:()=>plataforma}:{})}}}));
chk('APP_IOS: Android no, iPhone sí, sin getPlatform sí',appIos('android')===false&&appIos('ios')===true&&appIos(null)===true);

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
})();
