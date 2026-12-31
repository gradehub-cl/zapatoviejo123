function enterOnboarding(){
  ocultarCargaInicial();
  document.getElementById('screen-auth').classList.remove('active');
  document.getElementById('screen-onboard').classList.add('active');
  if(typeof mostrarContextoInvitacionProfesor==='function')mostrarContextoInvitacionProfesor();
  // Primero se limpia el borrador de cualquier cuenta anterior y recién
  // después se prellena con lo de esta: al revés, obIniciar borraba el nombre.
  const borrador=typeof leerBorradorOnboarding==='function'?leerBorradorOnboarding():null;
  obIniciar();
  // Si entró con Google o Apple, ya sabemos su nombre: no se lo preguntamos en blanco
  const nameInput=document.getElementById('ob-name');
  if(nameInput && !nameInput.value.trim() && currentUser && currentUser.user_metadata){
    const m=currentUser.user_metadata;
    const n=(m.full_name||m.name||'').trim();
    if(n)nameInput.value=n.split(' ')[0];
  }
  // El apellido también, si el proveedor lo trae: el que separa Google
  // (family_name) o lo que sigue al primer nombre.
  const apellidoInput=document.getElementById('ob-apellido');
  if(apellidoInput&&!apellidoInput.value.trim()&&currentUser&&currentUser.user_metadata){
    const m=currentUser.user_metadata,completo=String(m.full_name||m.name||'').trim().split(/\s+/);
    const a=String(m.family_name||'').trim()||(completo.length>1?completo.slice(1).join(' '):'');
    if(a)apellidoInput.value=a.slice(0,60);
  }
  checkOb();
  // Con el correo institucional ya sabemos su universidad: llega marcada en el
  // paso 2, sin saltarlo, para que pueda corregirla. Solo en el onboarding:
  // una cuenta que ya existe nunca cambia de universidad por su correo.
  const porCorreo=tenantPorCorreo(currentUser&&currentUser.email);
  if(porCorreo){selectedTenant=porCorreo;applyTheme();renderTenantPick();checkOb();}
  if(borrador)recuperarBorradorOnboarding(borrador);
}
// La universidad que corresponde al dominio del correo, o null. Compara el
// dominio completo, no un sufijo: "x@noesmiuandes.cl" no es de la UAndes.
function tenantPorCorreo(correo){
  const texto=String(correo||'').trim().toLowerCase(),arroba=texto.lastIndexOf('@');
  const dominio=arroba>0?texto.slice(arroba+1):'';
  if(!dominio)return null;
  const t=Object.keys(DOMINIOS_CORREO_POR_TENANT).find(k=>DOMINIOS_CORREO_POR_TENANT[k].includes(dominio));
  return t&&TENANTS[t]&&!TENANTS[t].oculto?t:null;
}
function enterApp(){
  ocultarCargaInicial();
  // Si entró por «Soy profesor particular» con una cuenta que ya existía, la
  // intención no se usó: no puede quedar esperando a la próxima cuenta.
  if(typeof guardarEntradaProfesor==='function')guardarEntradaProfesor(false);
  document.getElementById('screen-auth').classList.remove('active');
  document.getElementById('screen-onboard').classList.remove('active');
  showMainApp();
  if(typeof consultarEncuestaAlEntrar==='function')consultarEncuestaAlEntrar().catch(()=>{});
  if(typeof alEntrarCentros==='function')alEntrarCentros().catch(()=>{});
}

// Lo ve quien intenta crear cuenta con un correo temporal o un alias de
// reenvío (src/data/correos-bloqueados.js).
var MSG_CORREO_BLOQUEADO='No aceptamos correos temporales ni alias que reenvían el correo (como Proton Pass o SimpleLogin), para evitar cuentas falsas. Usa el correo que revisas, o entra con Apple o Google.';
// Con el correo a mano se explica el motivo exacto (Lucas, 2026-12-15).
var MSG_CORREO_TEMPORAL='Ese es un correo temporal: se borra solo y no podrías recuperar tu cuenta si olvidas la clave. Usa el correo que revisas, o entra con Apple o Google.';
var MSG_CORREO_ALIAS='No aceptamos alias que reenvían el correo (como Proton Pass, SimpleLogin o addy.io), para evitar cuentas falsas. Usa tu correo directo, o entra con Apple o Google.';
function traduceAuthError(e,contexto){
  if(e&&e.code==='CACHE_LOCAL_NO_AISLADA')return 'No pudimos proteger los ramos guardados en este dispositivo. La cuenta se creó, pero no se copiaron. Libera espacio o entra desde otro navegador.';
  if(e?.code==='APPLE_CACHE_NO_AISLADA')return 'No pudimos proteger los ramos guardados en este dispositivo. No se mezclaron con Apple. Libera espacio o entra desde otro navegador.';
  if(e?.code==='APPLE_PLUGIN_NO_DISPONIBLE')return 'Actualiza GradeHub para entrar con Apple desde la app.';
  if(e?.code==='APPLE_CONFIGURACION')return 'No pudimos comprobar si Apple está disponible. Intenta de nuevo o entra con Google o con tu correo.';
  if(e?.code==='APPLE_SESION_INVALIDA'||e?.code==='APPLE_TOKEN_INVALIDO')return 'No pudimos completar el acceso con Apple. Intenta de nuevo.';
  if(e?.code==='APPLE_NO_DISPONIBLE')return 'No pudimos abrir el acceso con Apple. Puedes entrar con Google o con tu correo.';
  const m=((e&&e.message)||'').toLowerCase();
  const code=String((e&&e.code)||'');
  // El trigger de supabase/correos_bloqueados.sql frena el registro; Auth lo
  // devuelve como error de base de datos al guardar la cuenta.
  // CAPTCHA activo en Supabase sin token válido (src/app-session/captcha.js).
  if(code==='captcha_failed'||m.includes('captcha'))return 'No pudimos comprobar que eres tú. Recarga la página e intenta de nuevo.';
  if(m.includes('correo_bloqueado')||m.includes('database error saving new user'))return MSG_CORREO_BLOQUEADO;
  if(code==='provider_disabled'||code==='unsupported_provider'||m.includes('provider is not enabled')||m.includes('unsupported provider'))return 'Ese método de acceso todavía no está disponible. Entra con Google o con tu correo.';
  if(m.includes('nonce')||m.includes('identity token'))return 'No pudimos verificar el acceso con Apple. Intenta de nuevo.';
  if(code==='current_password_required')return 'Escribe tu contraseña actual para poder cambiarla.';
  if(code==='current_password_mismatch')return 'La contraseña actual no es correcta.';
  // No confirmar si un correo ya tiene cuenta: esa diferencia permite enumerar
  // usuarios y preparar phishing o credential stuffing. Registro existente y
  // registro aceptado tienen que verse iguales hacia afuera.
  if(m.includes('already')||m.includes('exists'))return contexto==='cambio_correo'
    ?'Ese correo ya está asociado a otra cuenta.'
    :MSG_VERIFICA;
  // Lo más común detrás de este error es una cuenta creada con Google o Apple:
  // se dice a todos, así que no revela nada sobre el correo (2026-11-23).
  if(m.includes('invalid login')||m.includes('credentials'))return 'Correo o contraseña incorrectos. Si creaste tu cuenta con Google o Apple, entra con ese botón.';
  // Sin esto caían en "revisa tu internet": el correo de recuperación tiene un
  // límite por hora y quien lo pedía dos veces creía que no tenía conexión.
  if((e&&e.status===429)||code.includes('rate_limit')||m.includes('rate limit')||m.includes('security purposes'))
    return 'Hiciste varios intentos seguidos. Espera unos minutos e intenta de nuevo.';
  if(code==='same_password'||m.includes('different from the old'))return 'La nueva contraseña tiene que ser distinta de la anterior.';
  // Con "Secure password change" encendido en Supabase, una sesión antigua no
  // puede cambiarla. Va antes del caso genérico de 'password', que diría que
  // la contraseña es corta.
  if(code==='reauthentication_needed'||m.includes('reauthentication'))return 'Por seguridad, cierra sesión, vuelve a entrar y cámbiala apenas entres.';
  if(code==='email_address_invalid'||(m.includes('email')&&m.includes('invalid')))return 'Ese correo no es válido. Revísalo e intenta de nuevo.';
  if(m.includes('password'))return 'La contraseña debe tener al menos '+PASS_MIN+' caracteres e incluir letras y números.';
  if(falloDeServidor(e))return 'GradeHub no está respondiendo. No es tu internet ni tu contraseña: intenta de nuevo en unos minutos.';
  return 'No se pudo conectar. Revisa tu internet e intenta de nuevo.';
}
