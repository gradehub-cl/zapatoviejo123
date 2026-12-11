// Invitación a la app desde la web (Lucas, 9-dic-2026): la primera vez que una
// cuenta abre gradehub.cl en un teléfono o tablet aparece la pestaña Amigos con
// el enlace directo a su tienda; al salir, la pestaña se va. Nunca en la app
// nativa ni en computador, y se recuerda por cuenta (viaja con la sync).
// Todo sintético.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../src/app/invitacion-app-web.js'),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const UA={
  iphone:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',maxTouchPoints:5},
  ipad:{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',maxTouchPoints:5},
  android:{userAgent:'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',maxTouchPoints:5},
  tablet:{userAgent:'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',maxTouchPoints:10},
  mac:{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',maxTouchPoints:0},
  windows:{userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',maxTouchPoints:0},
};
// La detección de tienda es la del Wrapped (render-main/wrapped-datos.js).
const datos=fs.readFileSync(path.join(__dirname,'../src/render-main/wrapped-datos.js'),'utf8');
const plataforma=datos.match(/function plataformaTiendaWrapped\(\)\{[\s\S]*?\n\}/)[0];
const tiendas=datos.match(/const WRAPPED_TIENDA_IOS=[^\n]*/)[0];
function contexto(o={}){
  const caja={innerHTML:'',querySelector(){return {dataset:{},addEventListener(){}};}};
  const ctx={console,navigator:UA[o.ua||'iphone'],
    S:{onboardingDone:true,ramos:[],...(o.S||{})},currentUser:o.sinSesion?null:{id:'00000000-0000-4000-8000-000000000001'},
    currentTab:o.tab||'home',NAV_TABS:['home','agenda','stats','perfil'],guardados:0,eventos:[],
    enAppNativa:()=>!!o.nativa,esCuentaProfesor:()=>!!o.profesor,wrappedDisponible:()=>false,
    esc:s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
    document:{getElementById:id=>id==='amigos-body'?caja:{classList:{contains:()=>false}},querySelector:()=>null},
    caja};
  ctx.save=()=>{ctx.guardados++;};
  ctx.track=(e,p)=>ctx.eventos.push([e,p]);
  ctx.recalcularNavTabs=()=>{ctx.NAV_TABS=ctx.invitacionAppWebVisible()?['home','agenda','amigos','stats','perfil']:['home','agenda','stats','perfil'];if(!ctx.NAV_TABS.includes(ctx.currentTab))ctx.currentTab='home';};
  ctx.showTab=t=>{ctx.currentTab=t;if(t!=='amigos'&&ctx.invitacionAppWebVisible())ctx.cerrarInvitacionAppWeb();};
  vm.createContext(ctx);vm.runInContext(tiendas+'\n'+plataforma+'\n'+src.replace(/^let invitacionAppWebActiva/m,'var invitacionAppWebActiva'),ctx);
  return ctx;
}
for(const ua of ['iphone','ipad','android','tablet']){
  const c=contexto({ua});
  chk(`${ua}: sale la primera vez`,c.mostrarInvitacionAppWeb()===true&&c.currentTab==='amigos'&&c.NAV_TABS.includes('amigos'));
  chk(`${ua}: queda marcada en la cuenta y se guarda`,/^\d{4}-\d{2}-\d{2}$/.test(c.S.invitacionAppWeb)&&c.guardados===1);
  c.pintarInvitacionAppWeb(c.caja);
  const html=c.caja.innerHTML,android=ua==='android'||ua==='tablet';
  chk(`${ua}: enlaza directo a ${android?'Google Play':'App Store'} y solo a esa tienda`,
    android?/play\.google\.com\/store\/apps\/details\?id=cl\.gradehub\.app/.test(html)&&!/apps\.apple\.com/.test(html)
           :/apps\.apple\.com\/cl\/app\/id6834207639/.test(html)&&!/play\.google\.com/.test(html));
  chk(`${ua}: badge oficial sin modificar`,/marcas\/(app-store-es\.svg|google-play-es\.png)/.test(html));
  c.showTab('agenda');
  chk(`${ua}: al salir de Amigos la pestaña desaparece`,!c.NAV_TABS.includes('amigos')&&c.currentTab==='agenda');
  c.currentTab='home';
  chk(`${ua}: no vuelve a salir`,c.mostrarInvitacionAppWeb()===false);
}
for(const ua of ['mac','windows']){
  const c=contexto({ua});
  chk(`${ua}: en computador no sale ni se marca vista`,c.mostrarInvitacionAppWeb()===false&&!c.S.invitacionAppWeb&&c.guardados===0);
}
chk('app nativa (Android carga gradehub.cl): nunca',contexto({ua:'android',nativa:true}).mostrarInvitacionAppWeb()===false);
chk('app nativa iOS: nunca',contexto({nativa:true}).mostrarInvitacionAppWeb()===false);
chk('vista en otro dispositivo (llegó con la sync): no sale',contexto({S:{invitacionAppWeb:'2026-12-10'}}).mostrarInvitacionAppWeb()===false);
chk('sin sesión: no sale',contexto({sinSesion:true}).mostrarInvitacionAppWeb()===false);
chk('cuenta de profesor: no sale',contexto({profesor:true}).mostrarInvitacionAppWeb()===false);
chk('sin onboarding: no sale',contexto({S:{onboardingDone:false}}).mostrarInvitacionAppWeb()===false);
{const c=contexto({tab:'agenda'});chk('fuera de Inicio no interrumpe ni se marca',c.mostrarInvitacionAppWeb()===false&&!c.S.invitacionAppWeb);}
{const c=contexto();c.mostrarInvitacionAppWeb();c.seguirEnWebInvitacion();chk('«Seguir en la web» vuelve a Inicio y quita la pestaña',c.currentTab==='home'&&!c.NAV_TABS.includes('amigos'));}
// La marca es un campo nuevo de S: la fusión de la sync lo conserva.
const app=fs.readFileSync(path.join(__dirname,'../app-session.js'),'utf8');
const nav=fs.readFileSync(path.join(__dirname,'../src/app/navegacion.js'),'utf8');
chk('Amigos aparece en la barra con la invitación',/invitacionAppWebVisible\(\)/.test(nav)&&/cerrarInvitacionAppWeb\(\)/.test(nav));
chk('se ofrece con la nube ya conciliada (tareasConEstadoAlEntrar)',/function tareasConEstadoAlEntrar\(\)\{[\s\S]{0,300}mostrarInvitacionAppWeb\(\)/.test(app));
console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
