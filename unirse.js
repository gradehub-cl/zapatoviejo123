// La página del link de un grupo cuando la app no está instalada. «Unirme»
// sigue en la web: el token queda en este navegador (nunca en la dirección que
// llega al servidor) y la app web lo toma después de entrar o crear la cuenta
// (leerInvitacionPendiente en src/app/amigos-pantalla.js, mismas claves).
const tokenGrupo=location.hash.slice(1),el=id=>document.getElementById(id);
if(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(tokenGrupo)){
  const ua=navigator.userAgent||'';
  const plataforma=/Android/i.test(ua)?'android':/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'ios':'';
  el('web').hidden=false;
  el('web').addEventListener('click',()=>{
    try{localStorage.setItem('gradehub_invitacion_fecha',String(Date.now()));localStorage.setItem('gradehub_enlace_grupo',tokenGrupo);}catch(e){}
  });
  if(plataforma){
    el('abrir').href='cl.gradehub.app://grupo#'+tokenGrupo;
    el('abrir').hidden=false;
    document.querySelectorAll('[data-tienda]').forEach(a=>{a.hidden=a.dataset.tienda!==plataforma;});
    el('tiendas').hidden=false;
  }
}else{
  el('titulo').textContent='El link está incompleto';
  el('detalle').textContent='Pídele a quien te invitó que lo comparta de nuevo.';
}
