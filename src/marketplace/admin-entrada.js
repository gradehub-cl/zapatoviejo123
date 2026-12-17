
// ─── ADMINISTRACIÓN DE CLASES ───────────────────────────────────────────────
//
// Una pestaña que aparece solo en cuentas de admin.administradores (pedido de
// Lucas del 2026-09-25). Que aparezca o no es cosmético: cada dato y cada
// acción pasa por funciones del servidor que exigen estar en la lista Y haber
// entrado con el segundo factor (supabase/administradores.sql). Por eso la
// página parte por renderPuertaDosPasos.
let soyAdministradorCache=false,sesionMarketplaceVersion=0;
async function cargarSoyAdministrador(){
  if(!supabaseClient||!currentUser)return false;
  const cuenta=sesionProfesorClase(),version=sesionMarketplaceVersion;
  try{
    const {data,error}=await supabaseClient.rpc('soy_administrador');
    if(cuenta!==sesionProfesorClase()||version!==sesionMarketplaceVersion)return false;
    soyAdministradorCache=!error&&data===true;
  }catch(e){if(cuenta===sesionProfesorClase()&&version===sesionMarketplaceVersion)soyAdministradorCache=false;}
  return soyAdministradorCache;
}
function esAdministrador(){return soyAdministradorCache;}
// Al cerrar sesión, lo que se sabía de la cuenta anterior se olvida: si no, quien
// entra después en el mismo navegador sin recargar hereda sus pestañas de
// profesor y de administración y su ficha de profesor en pantalla (reportado
// el 2026-09-30 al crear una cuenta nueva tras usar la de admin).
function olvidarSesionMarketplace(){
  sesionMarketplaceVersion++;
  olvidarEncuestas();
  soyAdministradorCache=false;
  // El estado del panel de admin vive en profesor.js: solo existe si se abrió.
  if(typeof olvidarPanelAdmin==='function')olvidarPanelAdmin();
  olvidarPerfilProfesor();
  anunciosRecomendacion={tenant:null,lista:null,pidiendo:false};
}

async function renderAdmin(){
  const raiz=document.getElementById('admin-body');
  if(!raiz)return;
  // El admin usa los gráficos y paneles de profesor.js.
  if(typeof cargarPanelProfesor==='function'&&!await cargarPanelProfesor())return pintarPanelProfesorFallido(raiz,'admin');
  if(typeof renderPuertaDosPasos!=='function'){raiz.innerHTML='<p class="profesor-info">No disponible.</p>';return;}
  await renderPuertaDosPasos(raiz,{titulo:'Entra con tu segundo factor',alPasar:()=>pintarPanelAdmin(raiz)});
}
