
async function submitAuth(){
  const btn=document.getElementById('auth-btn');
  // Enter llama esta función desde el campo, aunque el botón esté deshabilitado.
  if(btn.disabled)return;
  const email=(document.getElementById('auth-user').value||'').trim().toLowerCase();
  const p=document.getElementById('auth-pass').value;
  const p2=document.getElementById('auth-pass2').value;
  authError('');
  const emailRe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!emailRe.test(email)){authError('Ingresa un correo electrónico válido.');return;}
  // El mínimo se exige SOLO al crear la cuenta. Al iniciar sesión no se valida
  // el largo: quien se registró cuando el mínimo era 6 tiene que poder entrar,
  // y validarlo acá lo dejaría fuera de su propia cuenta con un error engañoso.
  if(!p){authError('Escribe tu contraseña.');return;}
  if(authMode==='signup'){
    const policyError=passwordPolicyError(p);
    if(policyError){authError(policyError);return;}
    if(p!==p2){authError('Las contraseñas no coinciden.');return;}
    // Correos temporales y alias de reenvío no crean cuentas (Lucas,
    // 2026-12-15). El servidor también lo frena; acá se avisa antes.
    if(esCorreoBloqueado(email)){authError(mensajeCorreoBloqueado(email));return;}
    // Sin casilla (decisión de Lucas, 2026-11-03): el texto «Al continuar
    // aceptas…» está a la vista sobre este botón, y tocarlo es aceptar. La
    // constancia con fecha y versión se guarda igual, abajo, al crear la cuenta.
  }
  if(!supabaseClient){authError('Falta configurar Supabase (URL y clave) en el código.');return;}

  let orig=btn.textContent;
  btn.disabled=true;btn.textContent=authMode==='signup'?'Creando tu cuenta…':'Entrando…';
  try{
    if(authMode==='signup'){
      const registro=await supabaseClient.auth.signUp({email,password:p,options:typeof captchaActivo==='function'&&captchaActivo()?await opcionesConCaptcha():undefined});
      // Con la confirmación por correo apagada, un correo que ya tiene cuenta
      // no vuelve «sin sesión»: Supabase responde 422 «User already
      // registered» (comprobado en producción, 2026-11-23). Lanzarlo dejaba a
      // quien ya tenía cuenta atrapado en Crear cuenta aunque su contraseña
      // fuera la correcta. Se trata igual que la respuesta sin sesión.
      const yaRegistrado=correoYaRegistrado(registro.error);
      if(registro.error&&!yaRegistrado)throw registro.error;
      const data=yaRegistrado?{session:null}:registro.data;
      if(!data.session){
        // Se intenta entrar con lo mismo que se escribió: quien ya tenía
        // cuenta y puso su contraseña queda adentro, que es lo que esperaba al
        // registrarse. Si no calza, pasa a Iniciar sesión con el aviso de
        // siempre, que no dice si el correo existe.
        const {data:entrada,error:errorEntrada}=await supabaseClient.auth.signInWithPassword({email,password:p,options:typeof captchaActivo==='function'&&captchaActivo()?await opcionesConCaptcha():undefined});
        // Si lo que falló fue la conexión o el servidor, eso no dice nada de la
        // contraseña: el aviso neutro la mandaba a buscar un error que no había.
        if(falloDeRed(errorEntrada)||falloDeServidor(errorEntrada))throw errorEntrada;
        if(errorEntrada||!entrada||!entrada.session){ponerModoAuth('login');authError(MSG_VERIFICA,'info');orig=btn.textContent;return;}
        recordarMetodoLogin('correo');
        currentUser=entrada.user;
        // Volvió a aceptar los términos en este formulario: se anota, sin que
        // un fallo de esa constancia le impida entrar a su propia cuenta.
        try{await registrarAceptacionLegal();}catch(e){}
        await afterLogin();
        return;
      }
      // Crear la cuenta con correo también es «usar el correo»: sin esto, al
      // cerrar sesión la pantalla volvía en modo «Crear cuenta» (#1376).
      recordarMetodoLogin('correo');
      currentUser=data.user;
      await registrarAceptacionLegal();
      await afterSignup();
    }else{
      let {data,error}=await supabaseClient.auth.signInWithPassword({email,password:p,options:typeof captchaActivo==='function'&&captchaActivo()?await opcionesConCaptcha():undefined});
      // Hasta el 2026-11-23 este campo cortaba en 60 caracteres sin avisar, así
      // que quien se registró escribiendo más quedó con los primeros 60 como
      // contraseña. Ahora el campo deja 72 (lo mismo que Ajustes): se prueba
      // también ese corte para no dejar fuera a esas cuentas.
      if(error&&p.length>60&&/invalid login|credentials/i.test(String(error.message||''))){
        ({data,error}=await supabaseClient.auth.signInWithPassword({email,password:p.slice(0,60),options:typeof captchaActivo==='function'&&captchaActivo()?await opcionesConCaptcha():undefined}));
      }
      if(error)throw error;
      recordarMetodoLogin('correo');
      currentUser=data.user;await afterLogin();
    }
  }catch(e){
    authError(traduceAuthError(e));
  }finally{
    btn.disabled=false;btn.textContent=orig;
  }
}

// true si el correo (o un subdominio suyo) está en src/data/correos-bloqueados.js.
// Sin la lista cargada no bloquea: el servidor igual lo frena.
function esCorreoBloqueado(correo){
  const texto=String(correo||'').trim().toLowerCase();
  if(!texto.includes('@')||typeof GH_CORREOS_TEMPORALES==='undefined')return false;
  const dominio=texto.split('@').pop();
  const lista=GH_CORREOS_TEMPORALES.concat(typeof GH_CORREOS_ALIAS_BLOQUEADOS==='undefined'?[]:GH_CORREOS_ALIAS_BLOQUEADOS);
  return lista.some(d=>dominio===d||dominio.endsWith('.'+d));
}

// Por qué no se acepta: un temporal se borra solo; un alias se presta para
// cuentas falsas. Cada uno con su explicación y qué hacer.
function mensajeCorreoBloqueado(correo){
  const dominio=String(correo||'').trim().toLowerCase().split('@').pop();
  const esAlias=typeof GH_CORREOS_ALIAS_BLOQUEADOS!=='undefined'
    &&GH_CORREOS_ALIAS_BLOQUEADOS.some(d=>dominio===d||dominio.endsWith('.'+d));
  return esAlias?MSG_CORREO_ALIAS:MSG_CORREO_TEMPORAL;
}

function correoYaRegistrado(error){
  if(!error)return false;
  const codigo=String(error.code||'');
  return codigo==='user_already_exists'||codigo==='email_exists'||/already (registered|exists)/i.test(String(error.message||''));
}

// --- ULTIMO METODO USADO PARA ENTRAR ---
// Volver despues de un mes y no acordarse de si se entro con Google o con
// correo termina en un "contrasena incorrecta" que no es tal: la cuenta existe,
// pero se creo por el otro camino.
//
// Se guarda SOLO cual de los dos, nunca el correo: esta pantalla se ve en
// computadores compartidos y de un correo a la vista se deduce quien lo usa.
// Va en su propia clave y no en el estado de la app, porque tiene que seguir
// disponible despues de cerrar sesion, que es justo cuando hace falta.
var CLAVE_ULTIMO_LOGIN='gradehub_ultimo_login';
function recordarMetodoLogin(metodo){
  try{localStorage.setItem(CLAVE_ULTIMO_LOGIN,metodo);}catch(e){/* modo privado */}
}
function ultimoMetodoLogin(){
  try{return localStorage.getItem(CLAVE_ULTIMO_LOGIN);}catch(e){return null;}
}
// La marca se pinta al mostrar la pantalla de auth. Si no hay nada guardado
// -primera vez, o navegador que no deja guardar- simplemente no aparece.
function marcarUltimoLogin(){
  const metodo=ultimoMetodoLogin();
  document.querySelectorAll('.auth-ultimo').forEach(function(e){e.remove();});
  if(!metodo)return;
  // La marca va ENCIMA del metodo, no dentro. Metida en el boton de Google
  // quedaba gris sobre gris —ilegible— y ademas le partia el texto en dos
  // lineas. Arriba se lee en los dos casos y no toca el boton.
  const destino=['google','apple'].includes(metodo)
    ? document.getElementById('btn-'+metodo)
    : document.querySelector('#screen-auth .ob-card');
  if(!destino||!destino.parentNode)return;
  const marca=document.createElement('div');
  marca.className='auth-ultimo';
  marca.textContent='Lo usaste la última vez';
  destino.parentNode.insertBefore(marca,destino);
}

// Login con Google vía Supabase OAuth. Redirige fuera; al volver, boot() detecta
// la sesión y entra solo (o manda a onboarding si es cuenta nueva).
