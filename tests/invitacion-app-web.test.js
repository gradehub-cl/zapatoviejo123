// Invitación a la app desde la web (Lucas, 9-dic-2026; cada mes desde 15-dic): la primera vez que una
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
const horario=fs.readFileSync(path.join(__dirname,'../src/app/horario-clases.js'),'utf8');
const zona=horario.match(/const ZONA_HORARIO=[^\n]*/)[0];
const formato=horario.match(/const FORMATO_HORARIO_CHILE=new Intl[\s\S]*?\}\);/)[0];
const partes=horario.match(/function partesHorarioChile\(instante\)\{[\s\S]*?\n\}/)[0];
const fechaChile=horario.match(/function fechaHorarioChile\(instante\)\{[\s\S]*?\n\}/)[0];
// Reloj falso: fija «ahora» sin depender de la zona de la máquina.
function relojFalso(iso){const t=Date.parse(iso);return class extends Date{constructor(...a){a.length?super(...a):super(t);}static now(){return t;}};}
function contexto(o={}){
  const caja={innerHTML:'',querySelector(){return {dataset:{},addEventListener(){}};}};
  const ctx={console,navigator:UA[o.ua||'iphone'],
    S:{onboardingDone:true,ramos:[],...(o.S||{})},currentUser:o.sinSesion?null:{id:'00000000-0000-4000-8000-000000000001'},
    currentTab:o.tab||'home',NAV_TABS:['home','agenda','stats','perfil'],guardados:0,eventos:[],
    enAppNativa:()=>!!o.nativa,esCuentaProfesor:()=>!!o.profesor,wrappedDisponible:()=>false,
    esc:s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
    document:{getElementById:id=>id==='amigos-body'?caja:{classList:{contains:()=>false}},querySelector:()=>null},
    caja};
  if(o.ahora)ctx.Date=relojFalso(o.ahora);
  ctx.save=()=>{ctx.guardados++;};
  ctx.track=(e,p)=>ctx.eventos.push([e,p]);
  ctx.recalcularNavTabs=()=>{ctx.NAV_TABS=ctx.invitacionAppWebVisible()?['home','agenda','amigos','stats','perfil']:['home','agenda','stats','perfil'];if(!ctx.NAV_TABS.includes(ctx.currentTab))ctx.currentTab='home';};
  ctx.showTab=t=>{ctx.currentTab=t;if(t!=='amigos'&&ctx.invitacionAppWebVisible())ctx.cerrarInvitacionAppWeb();};
  vm.createContext(ctx);vm.runInContext(zona+'\n'+formato+'\n'+partes+'\n'+fechaChile+'\n'+tiendas+'\n'+plataforma+'\n'+src.replace(/^let invitacionAppWebActiva/m,'var invitacionAppWebActiva'),ctx);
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
  chk(`${ua}: no vuelve a salir el mismo mes`,c.mostrarInvitacionAppWeb()===false);
}
for(const ua of ['mac','windows']){
  const c=contexto({ua});
  chk(`${ua}: en computador no sale ni se marca vista`,c.mostrarInvitacionAppWeb()===false&&!c.S.invitacionAppWeb&&c.guardados===0);
}
chk('app nativa (Android carga gradehub.cl): nunca',contexto({ua:'android',nativa:true}).mostrarInvitacionAppWeb()===false);
chk('app nativa iOS: nunca',contexto({nativa:true}).mostrarInvitacionAppWeb()===false);
const ctxChile=vm.createContext({Intl,Date});vm.runInContext(zona+'\n'+formato+'\n'+partes+'\n'+fechaChile,ctxChile);
const haceDias=n=>ctxChile.fechaHorarioChile(Date.now()-n*86400000);
chk('vista hace poco en otro dispositivo (llegó con la sync): no sale',contexto({S:{invitacionAppWeb:haceDias(5)}}).mostrarInvitacionAppWeb()===false);
chk('vista hace 29 días: todavía no vuelve',contexto({S:{invitacionAppWeb:haceDias(29)}}).mostrarInvitacionAppWeb()===false);
{const c=contexto({S:{invitacionAppWeb:haceDias(31)}});
 chk('vista hace más de un mes y sin la app: vuelve a salir',c.mostrarInvitacionAppWeb()===true&&c.S.invitacionAppWeb===haceDias(0));}
chk('la cuenta usó la app este mes: no sale',contexto({S:{appNativaUsada:haceDias(3)}}).mostrarInvitacionAppWeb()===false);
chk('usó la app este mes y la vio hace meses: no sale',contexto({S:{appNativaUsada:haceDias(10),invitacionAppWeb:haceDias(90)}}).mostrarInvitacionAppWeb()===false);
chk('no abre la app hace más de un mes: vuelve a ofrecerla',contexto({S:{appNativaUsada:haceDias(45)}}).mostrarInvitacionAppWeb()===true);
{const c=contexto({nativa:true});
 chk('en la app nativa se anota que la cuenta la usa',c.marcarAppNativaUsada()===true&&c.S.appNativaUsada===haceDias(0)&&c.guardados===1);
 chk('y no vuelve a guardar el mismo día',c.marcarAppNativaUsada()===false&&c.guardados===1);}
{const c=contexto({nativa:true,S:{appNativaUsada:haceDias(8)}});chk('la app reanota la fecha pasada una semana',c.marcarAppNativaUsada()===true&&c.S.appNativaUsada===haceDias(0));}
{const c=contexto();chk('en la web no se anota uso de la app',c.marcarAppNativaUsada()===false&&!c.S.appNativaUsada&&c.guardados===0);}
{const c=contexto({nativa:true,sinSesion:true});chk('sin sesión no se anota uso de la app',c.marcarAppNativaUsada()===false&&!c.S.appNativaUsada);}
chk('sin sesión: no sale',contexto({sinSesion:true}).mostrarInvitacionAppWeb()===false);
chk('cuenta de profesor: no sale',contexto({profesor:true}).mostrarInvitacionAppWeb()===false);
chk('sin onboarding: no sale',contexto({S:{onboardingDone:false}}).mostrarInvitacionAppWeb()===false);
{const c=contexto({tab:'agenda'});chk('fuera de Inicio no interrumpe ni se marca',c.mostrarInvitacionAppWeb()===false&&!c.S.invitacionAppWeb);}
{const c=contexto();c.mostrarInvitacionAppWeb();c.seguirEnWebInvitacion();chk('«Seguir en la web» vuelve a Inicio y quita la pestaña',c.currentTab==='home'&&!c.NAV_TABS.includes('amigos'));}
// «Hoy» es el día de Chile: 22:30 del lunes 21-12 en Chile ya es martes en UTC.
{const noche='2026-12-22T01:30:00Z';
 const c=contexto({ahora:noche,S:{invitacionAppWeb:'2026-11-22'}});
 chk('de noche en Chile «hoy» es el día de Chile, no el de UTC',c.fechaHoyInvitacion()==='2026-12-21');
 chk('de noche: 29 días desde el 22-11, todavía no corresponde',c.diasDesdeInvitacion('2026-11-22')===29&&c.invitacionAppWebCorresponde()===false);
 const n=contexto({ahora:noche,nativa:true});
 chk('de noche la app anota el día de Chile',n.marcarAppNativaUsada()===true&&n.S.appNativaUsada==='2026-12-21');
 const d=contexto({ahora:'2026-12-22T12:00:00Z',S:{invitacionAppWeb:'2026-11-22'}});
 chk('de día: hoy es 22-12 y a los 30 días sí corresponde',d.fechaHoyInvitacion()==='2026-12-22'&&d.invitacionAppWebCorresponde()===true);}
// La marca es un campo nuevo de S: la fusión de la sync lo conserva.
const app=fs.readFileSync(path.join(__dirname,'../app-session.js'),'utf8');
const nav=fs.readFileSync(path.join(__dirname,'../src/app/navegacion.js'),'utf8');
chk('Amigos aparece en la barra con la invitación',/invitacionAppWebVisible\(\)/.test(nav)&&/cerrarInvitacionAppWeb\(\)/.test(nav));
chk('se ofrece con la nube ya conciliada (tareasConEstadoAlEntrar)',/function tareasConEstadoAlEntrar\(\)\{[\s\S]{0,500}mostrarInvitacionAppWeb\(\)/.test(app));
chk('la app anota su uso al entrar, antes de ofrecer la invitación',/function tareasConEstadoAlEntrar\(\)\{[\s\S]{0,500}marcarAppNativaUsada\(\)[\s\S]{0,120}mostrarInvitacionAppWeb\(\)/.test(app));
console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
