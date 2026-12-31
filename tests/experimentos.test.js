// Pruebas A/B con PostHog (Lucas, 19-12-2026). Lo que no se puede romper:
// sin experimento lanzado todos ven lo de siempre y no se registra nada; quien
// no alcanza a recibir su variante a tiempo ve lo de siempre y no cuenta; y
// los flags no se piden al abrir ni se refrescan solos.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const fuente=leer('src/app/analitica.js');
function contexto(extra){
  const timers=[];
  const ctx={location:{hostname:'gradehub.cl',protocol:'https:'},console,Promise,Math,
    setTimeout:(f,ms)=>{const t={f,ms,vivo:true};timers.push(t);return t;},clearTimeout:t=>{if(t)t.vivo=false;},
    ...(extra||{})};
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  ctx.__timers=timers;
  return ctx;
}
// PostHog de mentira: flags que llegan cuando el test dice.
function posthogFalso(flags){
  const ph={llamadas:[],cbs:[],
    onFeatureFlags(cb){this.cbs.push(cb);},
    reloadFeatureFlags(){this.llamadas.push(['reload']);},
    getFeatureFlag(k,o){this.llamadas.push(['get',k,!!(o&&o.send_event===false)]);return flags[k];},
    llegan(){this.cbs.forEach(cb=>cb(Object.keys(flags),flags,{errorsLoading:false}));}};
  return ph;
}
function conPostHog(ctx,ph){
  ctx.__ph=ph;
  vm.runInContext('_analiticaPropia=__ph;_analiticaPropiaEstado="lista";_analiticaPropiaCola.splice(0).forEach(f=>f(__ph));',ctx);
}
const exposiciones=ph=>ph.llamadas.filter(l=>l[0]==='get'&&!l[2]);
const esperar=()=>new Promise(r=>setImmediate(r));

(async()=>{
console.log('\n=== Configuración de PostHog ===');
{
  const ctx=contexto();
  const cfg=vm.runInContext('configAnaliticaPropia()',ctx);
  chk('los flags no se piden al abrir',cfg.advanced_disable_feature_flags_on_first_load===true);
  chk('nunca se refrescan solos',cfg.remote_config_refresh_interval_ms===0);
  chk('solo se evalúan las claves de las pruebas',Array.isArray(cfg.flag_keys)&&cfg.flag_keys.length>0
    &&cfg.flag_keys.every(k=>Object.keys(vm.runInContext('EXPERIMENTOS',ctx)).includes(k)));
  chk('sin rendimiento web (traería URLs)',cfg.capture_performance===false);
  chk('sigue sin grabaciones, encuestas ni captura automática',cfg.disable_session_recording===true&&cfg.disable_surveys===true&&cfg.autocapture===false);
  const exps=vm.runInContext('EXPERIMENTOS',ctx);
  chk('cada prueba tiene control y al menos otra variante',Object.values(exps).every(v=>v[0]==='control'&&v.length>=2&&new Set(v).size===v.length));
}

console.log('\n=== Sin experimento lanzado, todos ven lo de siempre ===');
{
  const ctx=contexto();
  const ph=posthogFalso({});conPostHog(ctx,ph);
  const p=vm.runInContext("esperarVarianteExperimento('invitacion-app-avisos',1000)",ctx);
  chk('pide los flags al servidor una vez',ph.llamadas.filter(l=>l[0]==='reload').length===1);
  ph.llegan();
  chk('responde control',await p==='control');
  chk('no registra exposición',exposiciones(ph).length===0);
  chk('una clave desconocida es control',vm.runInContext("varianteExperimento('no-existe')",ctx)==='control');
}

console.log('\n=== Con experimento: variante y exposición ===');
{
  const ctx=contexto();
  const ph=posthogFalso({'invitacion-app-avisos':'avisos','landing-titulo':'raro'});conPostHog(ctx,ph);
  const p=vm.runInContext("esperarVarianteExperimento('invitacion-app-avisos',1000)",ctx);
  ph.llegan();
  chk('entrega la variante',await p==='avisos');
  chk('registra la exposición una vez',exposiciones(ph).length===1&&exposiciones(ph)[0][1]==='invitacion-app-avisos');
  chk('ya con flags, la consulta directa responde igual',vm.runInContext("varianteExperimento('invitacion-app-avisos')",ctx)==='avisos');
  const antes=exposiciones(ph).length;
  chk('una variante que no está en la lista es control',vm.runInContext("varianteExperimento('landing-titulo')",ctx)==='control');
  chk('y no registra exposición',exposiciones(ph).length===antes);
}

console.log('\n=== Lo guardado de otra visita no cuenta como respuesta ===');
{
  const ctx=contexto();
  const ph=posthogFalso({'invitacion-app-avisos':'avisos'});
  ph.onFeatureFlags=function(cb){this.cbs.push(cb);cb(['x'],{},{errorsLoading:false});};
  conPostHog(ctx,ph);
  vm.runInContext("pedirFlagsExperimentos()",ctx);
  chk('sigue esperando al servidor',vm.runInContext('_flagsEstado',ctx)==='pidiendo');
}

console.log('\n=== Tarde: lo de siempre y no cuenta ===');
{
  const ctx=contexto();
  const ph=posthogFalso({'onboarding-universidad-primero':'universidad-primero'});conPostHog(ctx,ph);
  const p=vm.runInContext("esperarVarianteExperimento('onboarding-universidad-primero',1200)",ctx);
  const t=ctx.__timers.find(x=>x.ms===1200);
  chk('espera a lo más lo pedido',!!t);
  t.f();
  chk('vencido el plazo responde control',await p==='control');
  ph.llegan();await esperar();
  chk('lo que llega después no registra exposición',exposiciones(ph).length===0);
}

console.log('\n=== Sin analítica permitida no se pide nada ===');
{
  const ctx=contexto({enAppNativa:()=>true,currentUser:null});
  const ph=posthogFalso({'onboarding-universidad-primero':'universidad-primero'});
  ctx.__ph=ph;vm.runInContext('_analiticaPropia=__ph;_analiticaPropiaEstado="lista";',ctx);
  chk('en la app sin sesión responde control al tiro',await vm.runInContext("esperarVarianteExperimento('onboarding-universidad-primero',1200)",ctx)==='control');
  chk('y no habla con PostHog',ph.llamadas.length===0);
  const local=contexto({location:{hostname:'localhost',protocol:'http:'}});
  chk('localhost tampoco',await vm.runInContext("esperarVarianteExperimento('landing-titulo',1000)",local)==='control');
}

console.log('\n=== Cerrar sesión: la cuenta siguiente pide sus variantes ===');
{
  const ctx=contexto();
  const ph=posthogFalso({});ph.reset=()=>{};conPostHog(ctx,ph);
  vm.runInContext("pedirFlagsExperimentos()",ctx);ph.llegan();
  chk('quedaron listos',vm.runInContext('_flagsEstado',ctx)==='listos');
  vm.runInContext('olvidarAnalitica()',ctx);
  chk('al salir vuelven a sin pedir',vm.runInContext('_flagsEstado',ctx)==='sin-pedir');
}

console.log('\n=== Onboarding: universidad primero ===');
{
  const estado=leer('src/app/onboarding-estado.js'),flujo=leer('src/app/onboarding-flujo.js');
  const def=(estado.match(/let obOrdenUniversidadPrimero=false;\s*function obPasos\(tipo\)\{[\s\S]*?\n\}/)||[''])[0];
  const c={OB_PASO_PROFESOR:6,obTipo:'estudiante'};vm.createContext(c);vm.runInContext(def.replace(/^let /,'var '),c);
  chk('control: el orden de siempre',JSON.stringify(vm.runInContext('obPasos()',c))==='[1,2,3,5]');
  vm.runInContext('obOrdenUniversidadPrimero=true',c);
  chk('variante: universidad, carrera, nombre y ramos',JSON.stringify(vm.runInContext('obPasos()',c))==='[2,3,1,5]');
  chk('el profesor no entra a la prueba',JSON.stringify(vm.runInContext("obPasos('profesor')",c))==='[1,6]');
  chk('cada onboarding parte en control',/function obIniciar\(\)\{\s*obOrdenUniversidadPrimero=false;/.test(flujo));
  chk('solo cambia si sigue en el primer paso',/v!=='universidad-primero'\|\|obTipo==='profesor'\|\|obStep!==1/.test(flujo));
  chk('espera a lo más 1,2 s',/OB_ESPERA_PRUEBA_MS=1200/.test(flujo));
  chk('mientras decide, el paso no se ve (el logo y el avance sí)',/#screen-onboard\.ob-decidiendo :is\(\.ob-step,\.ob-nav,\.ob-note\)\{visibility:hidden;/.test(leer('styles.css')));
}

console.log('\n=== Invitación a la app ===');
{
  const inv=leer('src/app/invitacion-app-web.js');
  chk('decide sin esperar, con la consulta directa',/varianteExperimento\('invitacion-app-avisos'\)/.test(inv)&&!/esperarVarianteExperimento/.test(inv));
  chk('la variante promete avisos que la app sí tiene',/Te avisamos antes de cada prueba/.test(inv)&&fs.existsSync(path.join(raiz,'src/app/ios-avisos-pruebas.js')));
}

console.log('\n=== Landing: apagada hasta lanzarla ===');
// La rama ios no tiene landing: la portada vive solo en la web (main).
if(fs.existsSync(path.join(raiz,'landing.js'))){
  const html=leer('index.html'),land=leer('landing.js');
  chk('el interruptor del título parte apagado',/var pruebaTitulo=false;/.test(html));
  chk('lo oculto se muestra solo a los 1,2 s aunque falle todo',/d\.classList\.add\('lp-decidiendo'\);setTimeout\(function\(\)\{d\.classList\.remove\('lp-decidiendo'\);\},1200\);/.test(html));
  chk('el título B está en el HTML',/id="lp-titulo" data-lp-b="[^"]+"/.test(html));
  chk('landing.js solo actúa si el interruptor puso la clase',/if\(raiz\.classList\.contains\('lp-decidiendo'\)\)\{/.test(land));
}

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
})();
