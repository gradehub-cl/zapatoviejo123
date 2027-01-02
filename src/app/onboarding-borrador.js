// ─── ONBOARDING A MEDIAS ─────────────────────────────────────────────────────
// El último paso pide un pantallazo del horario: hay que salir a buscarlo, y el
// teléfono puede cerrar la app o la pestaña mientras tanto. Al volver se partía
// otra vez del nombre. Lo respondido queda en este dispositivo, con la cuenta
// que lo escribió, hasta terminar, cerrar sesión o una semana.
const CLAVE_BORRADOR_OB='gradehub_onboarding';
const DURA_BORRADOR_OB=7*864e5;
function olvidarBorradorOnboarding(){try{localStorage.removeItem(CLAVE_BORRADOR_OB);}catch(e){}}
function guardarBorradorOnboarding(){
  const uid=typeof currentUser!=='undefined'&&currentUser?.id,campo=id=>(document.getElementById(id)||{}).value||'';
  if(!uid||obTipo==='profesor'||S.onboardingDone||!obPasos().includes(obStep))return;
  if(!document.getElementById('screen-onboard')?.classList.contains('active'))return;
  try{localStorage.setItem(CLAVE_BORRADOR_OB,JSON.stringify({uid,t:Date.now(),paso:obStep,primeroU:obOrdenUniversidadPrimero,
    nombre:campo('ob-name'),apellido:campo('ob-apellido'),generacion:obGeneracion,sem:selectedSem,semManual:obSemManual,verano:obVerano,
    tenant:selectedTenant,pais:obPais,aprueba:obAprueba,carrera:selectedCarrera,carreraNombre:selectedCarreraNombre,ramos:obRamos,ramosKey:obRamosKey,variantes:obVarianteElegida}));}catch(e){}
}
function leerBorradorOnboarding(){
  try{
    const b=JSON.parse(localStorage.getItem(CLAVE_BORRADOR_OB)||'null');
    if(!b)return null;
    if(b.uid===currentUser?.id&&Date.now()-b.t<DURA_BORRADOR_OB)return b;
  }catch(e){}
  olvidarBorradorOnboarding();
  return null;
}
// Va después de obIniciar, que deja todo en blanco. Vuelve al paso en que
// estaba o al primero que falte, si algo ya no vale (una carrera que cambió).
function recuperarBorradorOnboarding(b){
  if(!b||obTipo==='profesor')return false;
  const poner=(id,v)=>{const c=document.getElementById(id);if(c&&v)c.value=String(v);};
  poner('ob-name',b.nombre);poner('ob-apellido',b.apellido);
  obGeneracion=Number.isInteger(b.generacion)?b.generacion:null;
  obSemManual=!!b.semManual;obVerano=!!b.verano;
  if(Number.isInteger(b.sem)&&b.sem>0)selectedSem=b.sem;
  if(PAISES[b.pais]&&!PAISES[b.pais].oculto)obPais=b.pais;
  if(b.tenant&&TENANTS[b.tenant]){
    obAprueba=Number.isFinite(b.aprueba)?b.aprueba:null;
    selectedTenant=b.tenant;selectedCarrera=b.carrera||null;selectedCarreraNombre=b.carreraNombre||null;
    obVarianteElegida=b.variantes||{};
    if(Array.isArray(b.ramos)&&b.ramosKey===claveObRamos()){obRamos=b.ramos;obRamosKey=b.ramosKey;obRamosPropios=true;}
  }
  // La prueba del orden ya se decidió la primera vez: no se vuelve a esperar.
  obPruebaGeneracion++;document.getElementById('screen-onboard').classList.remove('ob-decidiendo');
  obOrdenUniversidadPrimero=!!b.primeroU;
  const pasos=obPasos(),falta=pasos.findIndex(p=>!obStepValid(p)),iba=pasos.indexOf(b.paso);
  const i=Math.max(0,falta<0?iba:Math.min(iba,falta));
  pasos.slice(0,i+1).forEach(p=>obPasosVistos.add(p));
  obStep=pasos[i];
  montarRuletasOnboarding();renderTenantPick();initCarreraGrid();
  if(obRamosPropios)renderObCoursePicker();
  obRender();checkOb();
  return true;
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')guardarBorradorOnboarding();});
if(typeof window.addEventListener==='function')window.addEventListener('pagehide',guardarBorradorOnboarding);
