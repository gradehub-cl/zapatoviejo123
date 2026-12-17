// CAPTCHA (Turnstile) listo pero APAGADO (Lucas, 2026-12-15). Con la site key
// vacía no se carga nada y las llamadas a Supabase van igual que antes; con la
// key puesta, todo inicio con clave, registro y recuperación lleva el token.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);c?ok++:fail++;};

const fuente=leer('src/app-session/captcha.js');
chk('la site key viene vacía (CAPTCHA apagado)',/const GH_TURNSTILE_SITEKEY='';/.test(fuente));
chk('el origen del marco es gradehub.cl',/const GH_CAPTCHA_ORIGEN='https:\/\/gradehub\.cl';/.test(fuente));
chk('solo acepta mensajes del marco y de gradehub.cl',/e\.origin!==GH_CAPTCHA_ORIGEN\|\|e\.source!==captchaMarco\.contentWindow/.test(fuente));

(async()=>{
  const creados=[];
  const ctx={window:{addEventListener(){}},document:{getElementById(){return {parentNode:{insertBefore(x){creados.push(x);}}};},createElement(){return {};}},setTimeout,Date,encodeURIComponent,console};
  vm.createContext(ctx);
  vm.runInContext(fuente+';this.activo=captchaActivo;this.opc=opcionesConCaptcha;this.prep=prepararCaptcha;',ctx);
  chk('apagado: captchaActivo() es false',ctx.activo()===false);
  ctx.prep();
  chk('apagado: no crea el marco ni carga Turnstile',creados.length===0);
  const o=await ctx.opc({redirectTo:'x'});
  chk('apagado: las opciones quedan iguales, sin captchaToken',o.redirectTo==='x'&&!('captchaToken' in o));
  const o2=await ctx.opc();
  chk('apagado: sin opciones devuelve un objeto vacío',o2&&Object.keys(o2).length===0);

  const ctx2={window:{addEventListener(){}},document:{getElementById(){return {parentNode:{insertBefore(x){creados.push(x);}}};},createElement(){return {};}},setTimeout,Date,encodeURIComponent,console};
  vm.createContext(ctx2);
  vm.runInContext(fuente.replace("const GH_TURNSTILE_SITEKEY='';","const GH_TURNSTILE_SITEKEY='0x4AAAAAAAprueba123';")+';this.prep=prepararCaptcha;',ctx2);
  ctx2.prep();ctx2.prep();
  chk('con key: crea UN marco a gradehub.cl/captcha.html',creados.length===1&&/^https:\/\/gradehub\.cl\/captcha\.html\?k=0x4AAAAAAAprueba123$/.test(creados[0].src)&&creados[0].hidden===true);

  const todo=['login-registro.js','oauth-y-recuperacion.js','correo-y-clave.js'].map(f=>leer('src/app-session/'+f)).join('\n');
  const conClave=todo.split('\n').filter(l=>/auth\.(signInWithPassword|signUp)\(/.test(l)&&!/^\s*\/\//.test(l));
  chk('hay llamadas con clave para revisar',conClave.length>=5);
  chk('toda llamada con clave lleva opcionesConCaptcha',conClave.every(c=>/options:typeof captchaActivo==='function'&&captchaActivo\(\)\?await opcionesConCaptcha\(\):undefined\}\)/.test(c)));
  chk('recuperar la clave lleva el token',/resetPasswordForEmail\(email,typeof captchaActivo==='function'&&captchaActivo\(\)\?await opcionesConCaptcha\(/.test(todo));
  chk('la pantalla de acceso lo prepara',/prepararCaptcha\(\)/.test(leer('src/app-session/pantalla-acceso.js')));
  chk('el error de captcha se traduce',/captcha_failed/.test(leer('src/app-session/entrada-y-traducciones.js')));
  chk('captcha.js está en el bundle',JSON.parse(leer('src/orden.json'))['app-session.js'].includes('src/app-session/captcha.js'));

  const pagina=leer('captcha.html');
  chk('captcha.html solo responde a gradehub.cl y la app',/var origenes=\['https:\/\/gradehub\.cl','capacitor:\/\/localhost','https:\/\/localhost'\];/.test(pagina)&&/origenes\.indexOf\(origenPadre\)<0/.test(pagina));
  chk('captcha.html no responde a un mensaje ajeno',/e\.source!==padre\|\|e\.origin!==origenPadre/.test(pagina));
  const h=leer('_headers');
  const regla=h.slice(h.indexOf('\n/captcha.html'));
  chk('_headers quita la CSP general en /captcha.html',/! Content-Security-Policy/.test(regla));
  chk('solo gradehub.cl y la app pueden contenerla',/frame-ancestors https:\/\/gradehub\.cl capacitor:\/\/localhost;/.test(regla));
  chk('la CSP general sigue con frame-ancestors none',/\/\*\n  Content-Security-Policy:[^\n]*frame-ancestors 'none'/.test(h));
  chk('captcha.html se publica',/ captcha\.html\n/.test(leer('.github/workflows/deploy.yml')));
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
})();
