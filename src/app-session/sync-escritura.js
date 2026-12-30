
// Un estado recién creado (sin ramos, sin historial y sin onboarding) nunca
// pisa una nube con datos. Es la forma más común de perder datos de verdad:
// el almacenamiento local se vacía (el navegador lo borró, un error al leerlo)
// y la app sube los valores por defecto encima del respaldo. Borrar todos los
// ramos a propósito no calza acá, porque esa cuenta ya terminó el onboarding.
function estadoVacioSync(d){
  return !!d&&!(d.ramos&&d.ramos.length)&&!(d.historial&&d.historial.length)&&!d.onboardingDone;
}
// ¿S es de esta cuenta? Entre que la sesión cambia y afterLogin() termina de
// leer la nube, S todavía es de quien usó antes este dispositivo (una sesión que
// venció, o la app usada sin cuenta). Volver a la app o recuperar la red en ese
// rato gatillaba una subida, y esos ramos quedaban en la cuenta que recién entraba.
let _entrandoSinCopia=null;
function copiaEsDe(uid){
  const dueno=getCacheOwner();
  return dueno===uid||(!dueno&&_entrandoSinCopia!==uid);
}
async function subirConVersion(uid){
  if(!copiaEsDe(uid))return false;
  // Salir y volver a entrar con la misma cuenta mientras esta subida viaja: el
  // uid es el mismo, pero la base ya es la que leyó la nueva entrada.
  const visita=_visitaSesion,otraSesion=()=>!currentUser||currentUser.id!==uid||visita!==_visitaSesion;
  try{
    for(let intento=0;intento<3;intento++){
      const base=leerBaseSync(uid);
      if(base&&estadoVacioSync(S)&&!estadoVacioSync(base)){
        console.warn('Subida omitida: la copia local está vacía y la nube tiene datos');
        return false;
      }
      // Copia aparte: las ediciones durante el envío siguen pendientes frente a ella.
      const enviado=prepararEnvio(uid,base);
      let escrito;
      // Queda anotado hasta saber qué pasó con él (reconocerEnvioPropio).
      anotarEnvioIncierto(uid,enviado);
      if(!base){
        // Sin base, solo podemos crear el respaldo. Si otro dispositivo ya
        // creó la fila, el conflicto abre la misma fusión que un cambio de rev.
        const {error}=await supabaseClient.from('user_ramos').insert({user_id:uid,data:enviado});
        if(error&&error.code!=='23505')throw error;
        escrito=!error;
      }else{
        // Solo si la nube sigue en la versión que este dispositivo conoce. Una
        // copia de antes de este cambio no tiene `_rev`: se compara con null.
        let consulta=supabaseClient.from('user_ramos').update({data:enviado}).eq('user_id',uid);
        consulta=revSync(base)===null?consulta.is('data->>_rev',null):consulta.eq('data->>_rev',String(revSync(base)));
        const {data:filas,error}=await consulta.select('user_id');
        if(error)throw error;
        escrito=Array.isArray(filas)&&filas.length>0;
      }
      // Si no entró, puede ser porque un intento anterior del mismo envío ya había
      // llegado: se resuelve al leer la nube.
      if(escrito)_enviosInciertos=[];
      if(escrito){
        // Si entretanto se cambió de cuenta, S y el disco ya son de la otra:
        // la subida quedó hecha, pero no se le anota esta base ni este dueño.
        if(otraSesion())return true;
        if(typeof subidaLograda==='function')subidaLograda();
        S._rev=enviado._rev;
        guardarBaseSync(uid,enviado);
        if(typeof enviarDiscrepanciasCierre==='function')enviarDiscrepanciasCierre().catch(()=>{});
        // Si comparte sus promedios con amigos, se actualizan con lo recién subido.
        if(typeof programarPublicarNotasAmigos==='function')programarPublicarNotasAmigos();
        setCacheOwner(uid); // la caché local quedó alineada con esta cuenta
        return true;
      }
      // Otro dispositivo escribió desde la última vez: se fusiona y se reintenta.
      // Nunca sobre la cuenta que entró después: loadFromCloud lee la sesión actual.
      if(otraSesion())return false;
      const antes=leerBaseSync(uid),cloud=nubeNoAtrasada(uid,antes,await loadFromCloud());
      if(otraSesion())return false;
      if(cloud===null){guardarBaseSync(uid,null);continue;}
      if(reconocerEnvioPropio(uid,cloud))continue;
      if(!fusionarConNube(uid,leerBaseSync(uid),cloud))return false;
    }
    return false;
  }catch(e){
    console.warn('No se pudo respaldar la copia local:',(e&&e.code)||'error');
    // localStorage conserva la copia. Antes esto quedaba solo en la consola:
    // ahora se avisa una vez y se reintenta con espera creciente.
    if(typeof subidaFallida==='function')subidaFallida();
    return false;
  }
}
// Con un modal abierto no se reemplaza S: el formulario quedaría editando
// objetos que ya no están en el estado y esa edición se perdería al guardar.
// Se reintenta en un rato; la base no cambia, así que el choque se repite y se
// resuelve cuando el modal se cierre.
function modalAbiertoSync(){
  const modal=typeof document!=='undefined'&&document.getElementById&&document.getElementById('modal');
  return !!(modal&&modal.classList&&modal.classList.contains('open'));
}
// Al juntar un ramo repetido, el de acá toma los ids del de la nube. Si se está
// escribiendo una nota, se espera como con un modal: el campo la guarda buscando
// la evaluación por el id con que se dibujó.
function cambiaRamoEnUsoSync(base,cloud){
  return typeof escribiendoAhora==='function'&&escribiendoAhora()&&emparejarNuevosSync(base,S,cloud).ids.size>0;
}
// La ficha abierta sigue en su ramo aunque el id haya cambiado.
function seguirRamoAbiertoSync(ids){
  if(typeof currentRamoId!=='undefined'&&ids.has(currentRamoId))currentRamoId=ids.get(currentRamoId);
}
function fusionarConNube(uid,base,cloud){
  if(modalAbiertoSync()||cambiaRamoEnUsoSync(base,cloud)){setTimeout(syncToCloud,1500);return false;}
  cloud=pestanasAntesDeNube(uid,cloud);base=leerBaseSync(uid);
  const nube=normalize({...freshState(),...clonarSync(cloud)});
  const anterior=S;
  seguirRamoAbiertoSync(emparejarNuevosSync(base,S,nube).ids);
  S=normalize({...freshState(),...fusionarSync(baseNormalizadaSync(base),localNormalizadoSync(S),nube)});
  if(typeof continuarPestana==='function')continuarPestana(anterior);
  try{if(typeof escribirEstadoEnDisco==='function')escribirEstadoEnDisco();else localStorage.setItem(STORAGE_KEY,JSON.stringify(S));}catch(e){}
  guardarBaseSync(uid,nube);
  repintarTrasFusion();
  showToast('Sumamos lo que anotaste en otro dispositivo');
  return true;
}
function repintarTrasFusion(){
  try{
    const activa=typeof document!=='undefined'&&document.querySelector&&document.querySelector('.screen.active');
    const id=activa&&activa.id;
    if(typeof renderHome==='function')renderHome();
    // Las notas de la ficha se escriben en campos que guardan al soltarlos
    // (onchange): repintar ahora borraría lo que se está tecleando. Se repinta
    // al salir del campo; el dato no corre riesgo, porque se guarda buscando la
    // categoría por id en la S nueva.
    const foco=id==='screen-ramo'&&document.activeElement;
    if(foco&&activa.contains&&activa.contains(foco)&&/^(INPUT|TEXTAREA|SELECT)$/.test(foco.tagName||'')){
      foco.addEventListener('focusout',()=>setTimeout(repintarTrasFusion,0),{once:true});
    }else if(id==='screen-ramo'){
      if(S.ramos.some(r=>r.id===currentRamoId)&&typeof renderRamo==='function')renderRamo();
      else if(typeof goHome==='function')goHome();
    }
    if(id==='screen-stats'&&typeof renderStats==='function')renderStats();
    if(id==='screen-agenda'&&typeof renderAgenda==='function')renderAgenda();
  }catch(e){}
}
