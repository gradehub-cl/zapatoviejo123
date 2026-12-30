// ─── POR DÓNDE LLEGÓ: feria o anuncio ───────────────────────────────────────
// Lucas (2026-12-30): saber cuántas cuentas trae cada anuncio y cada feria.
//   Anuncio: gradehub.cl/?utm_source=instagram&utm_campaign=<canal>
//   Feria:   gradehub.cl/?stand=<feria>, el QR del pendón → canal «feria-<feria>»
// Se recuerda 30 días en este equipo, aparte de gradehub_v1, y viaja con signup y
// login. Es el nombre de la campaña, nunca un dato de la persona. Manda el último
// enlace abierto. Quien baja la app desde la tienda parte sin canal: de ahí solo se
// sabe el toque en la tienda (canal_tienda).
const CLAVE_CANAL='gradehub_canal',CANAL_VIGENCIA=30*24*60*60*1000;
function canalEntrada(ahora=Date.now()){
  try{
    const v=JSON.parse(localStorage.getItem(CLAVE_CANAL));
    if(/^[a-z0-9-]{1,46}$/.test(v.canal)&&ahora-v.t<CANAL_VIGENCIA)return {canal:v.canal};
  }catch(e){}
}
// Lo que acompaña a signup y login. Sin canal, igual que siempre.
function conCanalEntrada(origen){
  const c=canalEntrada();
  return c?{...origen,...c}:origen;
}
function guardarCanalEntrada(valor){
  const canal=String(valor||'').trim().toLowerCase().replace(/[_\s]+/g,'-');
  if(!/^[a-z0-9-]{1,46}$/.test(canal))return;
  const nuevo=canalEntrada()?.canal!==canal;
  try{localStorage.setItem(CLAVE_CANAL,JSON.stringify({canal,t:Date.now()}));}catch(e){return;}
  // Recargar la misma página no cuenta otra llegada.
  if(nuevo&&typeof track==='function')track('canal_llegada',{canal});
}
try{
  const p=new URLSearchParams(location.search);
  if(p.has('stand'))guardarCanalEntrada('feria-'+p.get('stand'));
  else if(p.has('utm_campaign'))guardarCanalEntrada(p.get('utm_campaign'));
}catch(e){}
// Los botones de las tiendas están en varias pantallas: se miran todos acá. Google
// Play acepta el canal en «referrer»; el App Store pide un código que da Apple.
document.addEventListener('click',e=>{
  const a=e.target?.closest?.('a[href*="//apps.apple.com/"],a[href*="//play.google.com/store/"]'),c=a&&canalEntrada();
  if(!c)return;
  const tienda=a.href.includes('play.google')?'android':'ios';
  if(tienda==='android'&&!a.href.includes('referrer='))a.href+='&referrer='+encodeURIComponent('utm_source=gradehub.cl&utm_campaign='+c.canal);
  track('canal_tienda',{tienda,...c});
},true);
