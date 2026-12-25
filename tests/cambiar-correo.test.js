// Cambiar el correo es el camino que evita que una cuenta quede atrapada por un
// error al registrarse. Se prueba aislado: no necesita hablar con Supabase real
// ni usar correos de personas.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const sesion=fs.readFileSync(raiz+'app-session.js','utf8');
const app=(fs.readFileSync(raiz+'app.js','utf8')+fs.readFileSync(raiz+'herramientas.js','utf8'));
let ok=0,fail=0;
const chk=(nombre,condicion)=>{console.log(`  ${condicion?'OK  ':'FAIL'} ${nombre}`);if(condicion)ok++;else fail++;};

function elemento(valor=''){
  const atributos={};
  return {value:valor,textContent:'',hidden:true,disabled:false,style:{},focused:false,
    setAttribute(k,v){atributos[k]=String(v);},getAttribute(k){return atributos[k]||null;},removeAttribute(k){delete atributos[k];},focus(){this.focused=true;}};
}
function arnes(resultado){
  const ids={
    's-account-email':elemento(''),
    's-account-email-status':elemento(),
    's-account-email-save':elemento('Cambiar correo')
  };
  let llamadas=0;
  const ctx={
    document:{getElementById:id=>ids[id]||null},
    currentUser:{email:'cuenta@ejemplo.test'},
    supabaseClient:{auth:{updateUser:async()=>{llamadas++;return resultado;}}},
    MSG_VERIFICA:'Ya puedes entrar con ese correo y tu contraseña.'
  };
  vm.createContext(ctx);
  const inicio=sesion.indexOf('function traduceAuthError');
  const fin=sesion.indexOf('// Recuperar contraseña',inicio);
  vm.runInContext(sesion.slice(inicio,fin),ctx);
  return {ctx,ids,llamadas:()=>llamadas};
}

console.log('\n=== Cambiar el correo de la cuenta ===');
let kit=arnes({data:{user:{email:'cuenta@ejemplo.test'}},error:null});
kit.ids['s-account-email'].value='correo-mal-escrito';
const cambiar=kit.ctx.cambiarCorreoCuenta;
if(typeof cambiar!=='function'){
  chk('existe el control para corregir el correo de acceso',false);
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(1);
}
Promise.resolve(cambiar()).then(resultado=>{
  chk('valida el formato antes de mandarlo a Supabase',resultado===false&&kit.llamadas()===0&&/correo electrónico válido/i.test(kit.ids['s-account-email-status'].textContent)&&kit.ids['s-account-email'].focused);

  kit=arnes({data:null,error:{message:'Email already registered'}});
  kit.ids['s-account-email'].value='otra@ejemplo.test';
  return kit.ctx.cambiarCorreoCuenta();
}).then(resultado=>{
  chk('traduce un correo ya tomado sin usar el mensaje de registro',resultado===false&&/ya está asociado a otra cuenta/i.test(kit.ids['s-account-email-status'].textContent));

  kit=arnes({data:{user:{email:'nuevo@ejemplo.test'}},error:null});
  kit.ids['s-account-email'].value='nuevo@ejemplo.test';
  return kit.ctx.cambiarCorreoCuenta();
}).then(resultado=>{
  chk('el éxito confirma el cambio inmediato sin pedir correos',resultado===true&&/correo actualizado/i.test(kit.ids['s-account-email-status'].textContent)&&!/confirm/i.test(kit.ids['s-account-email-status'].textContent)&&kit.ctx.currentUser.email==='nuevo@ejemplo.test');

  // Producción (2026-11-23): el cambio queda pendiente en new_email y Supabase
  // manda un enlace. Eso no es un error: se dice que llegó el enlace.
  kit=arnes({data:{user:{email:'cuenta@ejemplo.test',new_email:'nuevo@ejemplo.test'}},error:null});
  kit.ids['s-account-email'].value='nuevo@ejemplo.test';
  return kit.ctx.cambiarCorreoCuenta();
}).then(resultado=>{
  const aviso=kit.ids['s-account-email-status'].textContent;
  chk('un cambio pendiente avisa del enlace, no de un error',resultado===true&&/enlace a nuevo@ejemplo\.test/.test(aviso)&&/sigues entrando con tu correo actual/.test(aviso)&&!/más tarde/.test(aviso)&&kit.ctx.currentUser.new_email==='nuevo@ejemplo.test');

  kit=arnes({data:{user:{email:'cuenta@ejemplo.test',new_email:null}},error:null});
  kit.ids['s-account-email'].value='nuevo@ejemplo.test';
  return kit.ctx.cambiarCorreoCuenta();
}).then(resultado=>{
  chk('sin cambio ni pendiente, sigue siendo un fallo',resultado===false&&/más tarde/.test(kit.ids['s-account-email-status'].textContent));
  chk('Ajustes avisa que el cambio se confirma por enlace',/ayudaCorreoCuenta\(currentUser\)/.test(app)&&/enlace a la dirección nueva para confirmarla/.test(sesion)&&!/Se cambia al tiro/.test(app));
  chk('Ajustes expone el correo de acceso solo para una sesión iniciada',/id="s-account-email"/.test(app)&&/data-accion="cambiarCorreoCuenta"/.test(app)&&/currentUser\?`[\s\S]{0,1400}s-account-email/.test(app));
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
}).catch(e=>{console.error(e);process.exit(1);});
