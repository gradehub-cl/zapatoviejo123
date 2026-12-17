// Pedir almacenamiento persistente al abrir la app: que el navegador no borre
// las notas guardadas en el dispositivo para hacer espacio.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../src/app/instalacion-nativa.js'),'utf8');
const fn=src.slice(src.indexOf('function pedirAlmacenamientoPersistente'),src.indexOf('function showMainApp'));
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK  ',n);}else{fail++;console.log('  FAIL',n);}};
async function probar(navigator){const ctx={navigator,Promise,Boolean};vm.createContext(ctx);vm.runInContext(fn,ctx);return ctx.pedirAlmacenamientoPersistente();}
(async()=>{
  let pedidos=0;
  const chrome=ya=>({userAgent:'Mozilla/5.0 Chrome/131',storage:{persisted:async()=>ya,persist:async()=>{pedidos++;return true;}}});
  chk('sin concedido: lo pide y responde true',await probar(chrome(false))===true&&pedidos===1);
  pedidos=0;chk('ya concedido: no vuelve a pedir',await probar(chrome(true))===true&&pedidos===0);
  pedidos=0;chk('Firefox (mostraría un permiso): no lo pide',await probar({userAgent:'Mozilla/5.0 Firefox/133.0',storage:chrome(false).storage})===false&&pedidos===0);
  chk('sin la API (navegadores viejos): no falla',await probar({userAgent:'x'})===false);
  chk('si el navegador lo rechaza: false, sin error',await probar({userAgent:'Safari',storage:{persisted:async()=>false,persist:async()=>{throw new Error('no');}}})===false);
  chk('se pide al mostrar la app, no en onboarding ni en la pantalla de entrada',/function showMainApp\(\)\{[\s\S]*?pedirAlmacenamientoPersistente\(\);/.test(src));
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
