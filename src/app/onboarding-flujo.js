function obTrackPaso(){
  if(obPasosVistos.has(obStep))return;
  obPasosVistos.add(obStep);
  // Con la universidad marcada hasta ahora: S.tenant recién cambia al terminar.
  track('onboarding_step',{paso:obStep,etapa:OB_ETAPAS[obStep],...(selectedTenant&&obTipo!=='profesor'?{tenant:selectedTenant}:{})});
}
// Entrar al onboarding reinicia el embudo: si alguien cierra sesión y entra con
// otra cuenta sin recargar, su paso 1 tiene que volver a contarse.
// El paso 2 pregunta dónde estudias, así que empieza sin respuesta. `selectedTenant`
// nace en 'fen' porque la app tiene que pintarse de algo antes de saber quién eres,
// pero heredar ese default como si el estudiante lo hubiera elegido dejaba
// "Continuar" habilitado sin decidir nada: quien no se fijaba avanzaba a las
// carreras de FEN, donde la primera opción es "Ingeniería Comercial", y se llevaba
// la malla de otra universidad. `obStepValid(2)` ya exige un tenant; lo que faltaba
// era no dárselo puesto.
function obIniciar(){
  obOrdenUniversidadPrimero=false;
  obStep=1;obPasosVistos.clear();selectedTenant=null;obPais=null;obAprueba=null;obEnviandoProfesor=false;
  // Solo el borrador del onboarding: no modifica el semestre de S.
  obGeneracion=null;selectedSem=1;obSemManual=false;obVerano=false;obSemInvalido=false;
  const semestreEditar=document.getElementById('ob-sem-editar');if(semestreEditar)semestreEditar.hidden=true;
  ['ob-prof-nombre','ob-prof-presentacion'].forEach(id=>{const c=document.getElementById(id);if(c)c.value='';});
  const mayor=document.getElementById('ob-prof-mayor');if(mayor)mayor.checked=false;
  const error=document.getElementById('ob-prof-error');if(error)error.textContent='';
  // Y el resto del borrador: nombre, carrera y ramos. Cerrar sesión no recarga,
  // así que la cuenta que entraba después en el mismo dispositivo veía el nombre
  // y la carrera de la anterior, y podía heredar sus ramos agregados a mano.
  // El nombre que trae Google o Apple lo pone enterOnboarding DESPUÉS de esto,
  // con la cuenta que entra. No toca S ni nada guardado.
  ['ob-name','ob-apellido','ob-tenant-buscar'].forEach(id=>{const c=document.getElementById(id);if(c)c.value='';});
  resetCarreraOnboarding();
  obRamos=[];obRamosKey='';obManualOpen=false;obManualError='';obVarianteElegida={};obMallaPedida='';obRamosPropios=false;
  if(typeof initCarreraGrid==='function')initCarreraGrid();
  elegirTipoCuenta(typeof consumirEntradaProfesor==='function'&&consumirEntradaProfesor()?'profesor':'estudiante');
  montarRuletasOnboarding();renderTenantPick();obRender();checkOb();
  // QR de bienvenida de un centro: deja la universidad elegida si nadie eligió.
  if(typeof aplicarBienvenidaCentro==='function')aplicarBienvenidaCentro().catch(()=>{});
  decidirOrdenOnboarding();
}
// La prueba A/B se decide antes de que se vea el primer paso: la pantalla
// espera a lo más OB_ESPERA_PRUEBA_MS sin mostrarse (los flags se piden al
// entrar con la cuenta, así que casi siempre ya están). Si no llegan, va el
// orden de siempre y esa persona no cuenta en la prueba.
const OB_ESPERA_PRUEBA_MS=1200;
let obPruebaGeneracion=0;
function decidirOrdenOnboarding(){
  const screen=typeof document!=='undefined'&&document.getElementById('screen-onboard');
  const gen=++obPruebaGeneracion;
  if(obTipo==='profesor'||typeof esperarVarianteExperimento!=='function'){if(screen)screen.classList.remove('ob-decidiendo');return;}
  if(screen)screen.classList.add('ob-decidiendo');
  esperarVarianteExperimento('onboarding-universidad-primero',OB_ESPERA_PRUEBA_MS).then(v=>{
    if(gen!==obPruebaGeneracion)return;
    if(screen)screen.classList.remove('ob-decidiendo');
    if(v!=='universidad-primero'||obTipo==='profesor'||obStep!==1)return;
    obOrdenUniversidadPrimero=true;obStep=obPasos()[0];obRender();
  });
}

function obRender(){
  // Cuántos semestres ofrecer depende de la malla, que puede venir en un
  // archivo diferido: se pide acá y el selector se repinta cuando llega.
  // La generación y el semestre están en el paso 1; el profesor no los ve.
  const estudio=document.getElementById('ob-estudio');
  if(estudio)estudio.hidden=obTipo==='profesor';
  if(obStep===1&&obTipo!=='profesor'&&typeof actualizarSemestreCalculado==='function'){actualizarSemestreCalculado();initSemGrid();}
  const alPintar=f=>typeof requestAnimationFrame==='function'?requestAnimationFrame(f):f();
  if(obStep===1&&typeof ruletaGeneracion!=='undefined'&&ruletaGeneracion)alPintar(ruletaGeneracion.sincronizar);
  // Con la carrera ya elegida, el semestre se ajusta a los que tenga antes de
  // sugerir ramos. Si la malla llega después, prepararObRamos repinta y vuelve acá.
  if(obStep===5){if(typeof ajustarSemestreACarrera==='function')ajustarSemestreACarrera();prepararObRamos();}
  // El nombre público parte en el nombre que ya escribió; lo puede cambiar.
  if(obStep===OB_PASO_PROFESOR){
    const publico=document.getElementById('ob-prof-nombre'),nombre=document.getElementById('ob-name');
    if(publico&&nombre&&!publico.value.trim())publico.value=nombre.value.trim();
  }
  // Recién dijo su nombre: el paso siguiente lo usa, para que se entienda para
  // qué lo pedimos y que la app es suya (Lucas, 2026-11-18).
  const tituloUniversidad=document.getElementById('ob-titulo-universidad');
  if(tituloUniversidad&&typeof tituloUniversidadOnboarding==='function')tituloUniversidad.textContent=tituloUniversidadOnboarding((document.getElementById('ob-name')||{}).value);
  obTrackPaso();
  document.querySelectorAll('.ob-step').forEach(el=>{
    el.style.display=(Number(el.dataset.step)===obStep)?'block':'none';
  });
  const bar=document.getElementById('ob-progress-bar');
  if(bar)bar.style.transform='scaleX('+(obProgressPct(obStep)/100)+')';
  const {n,total}=obPosicion(obStep);
  const num=document.querySelector('.ob-step[data-step="'+obStep+'"] .ob-step-num');
  if(num)num.textContent=`Paso ${n} de ${total}`;
  const back=document.getElementById('ob-back');
  // En el primer paso no hay a dónde volver: el mismo botón ofrece salir, para
  // quien entró con la cuenta equivocada o solo estaba mirando (2026-11-03).
  if(back){back.hidden=false;back.textContent=obPasos().indexOf(obStep)>0?'Atrás':'Cerrar sesión';}
  // "tus datos y ramos" es del estudiante: el profesor no carga ramos.
  const nota=document.getElementById('ob-note');
  if(nota)nota.hidden=obTipo==='profesor';
  const next=document.getElementById('ob-next');
  if(next){
    next.textContent=obStep===OB_PASO_PROFESOR?'Enviar postulación':obStep===OB_TOTAL?(obEsperaMalla()?'Buscando ramos…':obRamos.length?`Continuar con ${obRamos.length} ramo${obRamos.length!==1?'s':''}`:'Continuar sin ramos'):'Continuar';
    next.disabled=obEnviandoProfesor||!obStepValid(obStep)||obEsperaMalla();
  }
  // Solo al cambiar de paso: marcar ramos también llama obRender y debe
  // conservar el foco y la posición. El título orienta sin abrir el teclado.
  const screen=document.getElementById('screen-onboard');
  if(screen&&screen.dataset.activeStep!==String(obStep)){
    screen.dataset.activeStep=String(obStep);
    screen.scrollTop=0;
    const wrap=screen.querySelector('.ob-wrap');
    if(wrap)wrap.scrollTop=0;
    const title=screen.querySelector('.ob-step[data-step="'+obStep+'"] .ob-title');
    if(title)title.focus({preventScroll:true});
  }
  // Con la universidad ya elegida, su malla viaja mientras busca la carrera.
  if(obStep===3&&selectedTenant&&typeof cargarMallasUC==='function'){
    const t=selectedTenant,faltaba=!carrerasDeUniversidad(t);
    // En Perú la lista de carreras llega con la malla: se pinta al llegar.
    cargarMallasUC(t).then(ok=>{if(ok&&faltaba&&obStep===3&&selectedTenant===t&&carrerasDeUniversidad(t))initCarreraGrid();});
  }
}

// Avanza y retrocede por los pasos del camino elegido, no de a uno: el
// profesor va del 1 a su paso propio.
// Enter con el paso a medias: del nombre pasa al apellido; en cualquier otro
// campo baja el teclado, que tapaba lo que falta por responder.
function obEnterIncompleto(){
  const campo=document.activeElement,apellido=document.getElementById('ob-apellido');
  if(campo&&campo.id==='ob-name'&&apellido)apellido.focus();
  else if(campo&&campo.tagName==='INPUT')campo.blur();
}
function obNext(){
  if(obEsperaMalla())return;
  obMallaPedida='';
  if(!obStepValid(obStep)){obEnterIncompleto();return;}
  const pasos=obPasos(),i=pasos.indexOf(obStep);
  if(i>=0&&i<pasos.length-1){obStep=pasos[i+1];obRender();}
  else completeOnboarding();
}
function obBack(){
  if(obEnviandoProfesor)return;
  const pasos=obPasos(),i=pasos.indexOf(obStep);
  if(i>0){obStep=pasos[i-1];obRender();}
  else signOut();
}

// checkOb se llama desde los grids y el input: solo refresca el estado del botón
function checkOb(){
  const next=document.getElementById('ob-next');
  if(next)next.disabled=obEnviandoProfesor||!obStepValid(obStep)||obEsperaMalla();
}

// Devuelve el PRIMER paso obligatorio que quedó sin responder, o 0 si están
// todos. Es `obStepValid` recorrido entero: lo que habilita cada botón es lo
// mismo que exige el final, por construcción y no por acuerdo.
// Se recorren los pasos del camino elegido; ninguno es el 0, así que 0 sigue
// significando "están todos".
function obPasoIncompleto(){
  for(const paso of obPasos())if(!obStepValid(paso))return paso;
  return 0;
}

function tituloUniversidadOnboarding(nombre){
  const primero=String(nombre||'').trim().split(/\s+/)[0]||'';
  return primero?`${primero}, ¿cuál es tu universidad?`:'¿Cuál es tu universidad?';
}
function completeOnboarding({conFoto=false,miUC=false,yaLeido=false}={}){
  const name=document.getElementById('ob-name').value.trim();
  // UNA sola fuente de verdad para "¿se puede seguir?": la misma función que
  // decide si el botón va habilitado. Antes esta guarda derivaba su propia
  // condición y exigía `selectedCarrera` —el código de la malla— mientras el
  // paso 3 se conformaba con la carrera declarada por nombre. Las dos se
  // desincronizaron y dejaron encerradas a 69 de las 71 carreras de la UC: el
  // botón decía "Continuar con N ramos", se apretaba y no pasaba nada.
  //
  // Mientras se pregunte acá lo mismo que se preguntó para habilitar el botón,
  // ese desacuerdo no puede volver a existir. Y si algún día pasa igual, se
  // dice: un paso obligatorio sin responder devuelve a su pantalla en vez de
  // dejar al estudiante apretando un botón muerto.
  const pasoIncompleto=obPasoIncompleto();
  if(pasoIncompleto){
    obStep=pasoIncompleto;obRender();
    showToast('Falta un dato para crear tu cuenta',true);
    return;
  }
  S.userApellido=apellidoLimpio((document.getElementById('ob-apellido')||{}).value);
  if(obTipo==='profesor'){completarOnboardingProfesor(name);return;}
  // Con la foto, los ramos salen del horario y no de lo marcado en el paso 5:
  // ahí venían premarcados los sugeridos de la malla, que son una suposición.
  const ramosOb=conFoto?[]:obRamos;
  if(typeof contarBienvenidaCentro==='function')contarBienvenidaCentro();
  S.userName=name;S.careerSemestre=selectedSem;S.generacion=obGeneracion;S.verano=obVerano?{hasta:finDeVerano()}:null;S.carrera=selectedCarrera;S.carreraNombre=selectedCarreraNombre;S.tenant=selectedTenant;
  if(apruebaDePartida(S.tenant)!==null)S.notaAprueba=obAprueba??apruebaDePartida(S.tenant);else delete S.notaAprueba;
  // En enero y febrero el semestre de arriba es el que empieza en marzo, y los
  // ramos sugeridos son de ese: quedan como 2027-1 y no como 2026-2. Lo mismo
  // para el novato que en noviembre o diciembre declara que entra el año
  // siguiente. Con verano, o con ramos que ya tenía, lo decide
  // sellarPeriodoRamos al guardar.
  const hoyOb=new Date(),novatoSiguiente=Number.isInteger(obGeneracion)&&obGeneracion>hoyOb.getFullYear();
  if(!obVerano&&!S.ramos.length&&(hoyOb.getMonth()<2||novatoSiguiente))S.periodoRamos=`${hoyOb.getFullYear()+(novatoSiguiente?1:0)}-1`;
  // Pautas por sección (#1004): un ramo no coordinado entra con la sección
  // elegida en el paso de ramos y, si esa sección tiene programa, con sus
  // evaluaciones. Sin sección elegida todo queda como antes.
  const seccionDe=item=>item.manual?null:seccionElegidaNoCoordinado(item.nombre,selectedTenant,selectedCarrera,item.sigla||null);
  // Con la sigla que trae el ramo (buscado en el catálogo) o la que le pondrá
  // el catálogo al guardarlo: sin ella, fuera de Ingeniería y Comercial el
  // ramo entraba vacío aunque su programa estuviera cargado.
  const siglaDe=item=>siglaParaCrearRamo(item.nombre,item.sigla,selectedTenant,selectedCarrera);
  const presetDe=(item,seccion)=>item.manual?null
    :seccion!=null?presetRamo(item.nombre,selectedTenant,selectedCarrera,undefined,siglaDe(item),seccion)
    :presetRamo(item.nombre,selectedTenant,selectedCarrera,undefined,siglaDe(item));
  ramosOb.forEach(item=>{
    if(S.ramos.some(r=>normName(r.nombre)===normName(item.nombre)))return;
    const seccion=seccionDe(item),programa=presetDe(item,seccion),preset=programaAlAgregar(programa);
    const mallaUchile=usaMallaUchile(selectedTenant,selectedCarrera);
    const creditos=typeof item.creditos==='number'?item.creditos:mallaUchile&&item.manual?null
      :creditosDe(item.nombre,selectedTenant,programa,item.sigla,selectedCarrera);
    const sigla=mallaUchile&&!item.manual?siglaDe(item):null;
    S.ramos.push({id:uid(),nombre:item.nombre,color:nextRamoColor(item.nombre),origen:item.manual?null:origenActual(item.nombre,item.sigla),creditos,...(sigla?{sigla}:{}),...(seccion!=null?{seccion}:{}),categorias:preset?preset.categorias:[],gates:preset?preset.gates:[],aporta:preset?preset.aporta:null,promedioParcial:preset?preset.promedioParcial:null,recuperativo:preset?preset.recuperativo:null,reglasAusenciaJustificada:preset?preset.reglasAusenciaJustificada:null,bonus:preset?preset.bonus:null,reemplazosOptativos:preset?preset.reemplazosOptativos:null,pautaHuella:preset?huellaPauta(preset.categorias):null});
    consensoAlAgregar(S.ramos[S.ramos.length-1]);
  });
  S.onboardingDone=true;save();
  olvidarBorradorOnboarding();
  syncProfile();
  // La declaración de edad (los 14 años del aviso de la entrada) queda anotada
  // con su fecha. Va acá y no en el formulario de correo porque por el
  // onboarding pasan también las cuentas de Google, que nunca vieron ese
  // formulario — y con ellas, la aceptación de los términos.
  registrarDeclaracionEdad({generacion:obGeneracion});
  // `carrera` es un código de una lista cerrada y puede viajar. El nombre
  // declarado NO: es texto escrito por el estudiante y la analítica no recibe
  // texto suyo — lo prohíbe tests/analitica.test.js y lo promete la política.
  // La bandera dice lo único que la analítica necesita: si le pudimos cargar la
  // malla o no. Quién estudia qué se cuenta en la base, no acá.
  if(typeof registrarCuentaAnalitica==='function')registrarCuentaAnalitica();
  track('onboarding_complete',{semestre:selectedSem,carrera:selectedCarrera,con_malla:!!selectedCarrera,ramos:ramosOb.length,con_foto:conFoto,...(miUC?{mi_uc:true}:{})});
  if(typeof marcarCuentaNuevaCurso==='function'){marcarCuentaNuevaCurso(ramosOb.length);setTimeout(abrirCursoPendiente,1200);}
  enterApp();
  if(conFoto){if(!yaLeido)abrirFotoHorarioOnboarding(miUC);return;}
  const oficiales=ramosOb.filter(item=>!!programaAlAgregar(presetDe(item,seccionDe(item)))).length;
  mostrarRamosCargados(ramosOb.length,oficiales,(S.ramos||[]).filter(ramoSinNota).length);
}
// La cuenta de profesor queda creada solo si la postulación llegó: sin su
// `tutor_perfiles` sería una cuenta sin nada adentro. Si ya existía (un reintento
// después de un corte), cuenta como enviada.
async function completarOnboardingProfesor(name){
  if(obEnviandoProfesor)return;
  const error=document.getElementById('ob-prof-error'),next=document.getElementById('ob-next');
  const {nombrePublico,presentacion}=datosProfesorOnboarding();
  obEnviandoProfesor=true;
  if(error)error.textContent='';
  if(next){next.disabled=true;next.textContent='Enviando…';}
  let resultado={ok:false,error:'No pudimos enviar tu postulación. Intenta de nuevo.'};
  try{
    resultado=await postularProfesor(nombrePublico,presentacion);
    if(!resultado.ok){
      const previo=await perfilProfesorActual();
      if(previo&&previo.ok&&previo.perfil)resultado={ok:true,perfil:previo.perfil};
    }
  }catch(e){}
  obEnviandoProfesor=false;
  if(!resultado.ok){
    if(error)error.textContent=resultado.error||'No pudimos enviar tu postulación. Intenta de nuevo.';
    obRender();
    return;
  }
  S.userName=name;S.tipoCuenta='profesor';
  S.onboardingDone=true;save();
  syncProfile();
  registrarDeclaracionEdad();
  if(typeof olvidarPerfilProfesor==='function')olvidarPerfilProfesor();
  if(typeof registrarCuentaAnalitica==='function')registrarCuentaAnalitica();
  track('onboarding_complete',{tipo:'profesor'});
  enterApp();
  // Si se recuperó una postulación previa, Clases ya muestra su estado exacto.
  // No se le anuncia como recién recibida si fue rechazada o suspendida.
  if(resultado.perfil?.estado!=='pendiente')return;
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">Recibimos tu postulación</div>
    <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0;">Puedes preparar tu anuncio en Clases mientras revisamos tu postulación. Podrás publicarlo cuando quede aprobada.</p>
    <div class="modal-btns"><button class="btn-confirm" data-accion="closeModal">Entendido</button></div>`;
  openModal();
}
// Desde el paso de ramos se abre la misma importación por foto de Inicio. Al
// terminar se muestra el resumen de siempre, contando lo que quedó en el
// semestre. Al cancelar se sigue en el paso de ramos (obSubirFotoHorario).
function abrirFotoHorarioOnboarding(miUC=false){
  // Eligió Mi UC: trae todo (semestre y semestres pasados) con un login.
  if(miUC&&typeof portalUCDisponible==='function'&&portalUCDisponible()){traerTodoDePortalUC();return;}
  abrirImportarHorarioBuscacursos();
  alAgregarRamo=()=>{
    const ramos=S.ramos||[];
    mostrarRamosCargados(ramos.length,ramos.filter(r=>!!presetRamo(r.nombre,S.tenant,S.carrera,undefined,siglaParaPrograma(r))&&!programaSemestreParaVerano(r)).length,ramos.filter(ramoSinNota).length);
  };
  alCancelarAgregarRamo=()=>mostrarRamosCargados(0,0,0,true);
}
// Quien ya pasó su primer semestre tiene notas anteriores: se le ofrece cargarlas
// todas de una con la ficha académica (Lucas, 2026-11-11). Es opcional; si no
// la sube, el historial sigue disponible desde el menú del perfil y Ajustes.
// Encendida para todo estudiante UC desde su 2.º semestre (Lucas, 2026-11-11).
function ofertaFichaOnboardingHTML(){
  if(!(Number(S.careerSemestre)>1)||!avanceCurricularDisponible()||(S.historial||[]).length)return '';
  if(typeof portalUCDisponible==='function'&&portalUCDisponible())return `<button type="button" class="ob-ficha-oferta" data-accion="abrirFichaDesdeMiUC">
      <strong>Carga todos tus semestres pasados de una</strong>
      <span>Entras tú a la UC y traemos tu ficha académica para armar tu historial y tu PPA. Revisas todo antes de guardarlo.</span>
    </button>`;
  return `<button type="button" class="ob-ficha-oferta" data-accion="openAvanceCurricular">
      <strong>Carga todos tus semestres pasados de una</strong>
      <span>Sube tu ficha académica en PDF y armamos tu historial y tu PPA.</span>
    </button>`;
}
// Abre la hoja de semestres anteriores y, de una, la página de la UC.
function abrirFichaDesdeMiUC(){
  if(typeof portalUCDisponible==='function'&&portalUCDisponible()){traerTodoDePortalUC();return;}
  openAvanceCurricular();
}
function subirHorarioDesdeResumen(){
  track('horario_paso',{lugar:'resumen',accion:'subir'});
  abrirImportarHorarioBuscacursos();
}
// sinNota: ramos que se aprueban por asistencia (Deporte UAI). No tienen
// evaluaciones que agregar, así que no cuentan como pendientes.
function mostrarRamosCargados(cantidad,oficiales,sinNota=0,trasHorario=false){
  const modal=document.getElementById('modal-content');
  const horario=!trasHorario&&horarioPorSubir()&&empujaHorario();
  if(horario)track('horario_paso',{lugar:'resumen',accion:'ver',ramos:cantidad});
  if(!cantidad){
    // Sin ramos no hay nada que mirar en la app: el paso siguiente es
    // cargarlos. Si recién canceló la lectura del horario, se ofrecen a mano.
    modal.innerHTML=`
      <div class="modal-title">Faltan tus ramos</div>
      <div class="courses-loaded">
        <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0;">${horario
          ?'Sube tu horario y los agregamos con sus clases. También puedes elegirlos desde Inicio.'
          :'Agrega los que tomas este semestre. Puedes partir por uno.'}</p>
      </div>
      ${ofertaFichaOnboardingHTML()}
      <div class="modal-btns"><button class="btn-cancel" data-accion="closeModal">Ahora no</button>${horario
        ?'<button class="btn-confirm" data-accion="subirHorarioDesdeResumen">Subir mi horario</button>'
        :'<button class="btn-confirm" data-accion="openAddRamoModal">Agregar ramo</button>'}</div>`;
    openModal();abrirLinkAmigoAlCerrar();return;
  }

  const ramosTxt=`${cantidad} ramo${cantidad!==1?'s':''} agregado${cantidad!==1?'s':''}`;
  const oficialesTxt=`${oficiales} ramo${oficiales!==1?'s':''} con programa`;
  const pendientes=Math.max(0,cantidad-oficiales-sinNota);
  // «4 ramos agregados» solo suma algo cuando no todos traen programa; si no,
  // repetía el «4 ramos con programa» de arriba.
  let titulo,principal,detalle;
  if(!pendientes){
    titulo='Tu semestre está listo';
    principal=oficiales?oficialesTxt:ramosTxt;
    detalle=!oficiales?'Se aprueba por asistencia, sin nota.':`${oficiales===1?'Ya tiene':'Ya tienen'} sus porcentajes. Cuando tengas una nota, anótala en su ramo.`;
  }else if(oficiales>0){
    titulo='Tus ramos están listos';
    principal=oficialesTxt;
    detalle=`${oficiales===1?'Ya tiene':'Ya tienen'} sus porcentajes. ${pendientes===1?'Al otro agrégale':`A los otros ${pendientes} agrégales`} sus evaluaciones.`;
  }else{
    titulo='Ahora, las evaluaciones';
    principal=ramosTxt;
    detalle='Agrega las evaluaciones y sus porcentajes en cada ramo.';
  }
  // Un solo paso siguiente: con el horario pendiente, es ese. Con uno o dos
  // ramos, el horario además trae los que faltan.
  if(horario){
    titulo='Ahora, tu horario';principal=ramosTxt;
    detalle=`Sube tu horario y tus clases quedan en la Agenda.${cantidad<3?' Si te falta algún ramo, también lo agregamos.':''}`;
  }
  modal.innerHTML=`
    <div class="modal-title">${titulo}</div>
    <div class="courses-loaded">
      <div class="courses-loaded-count">${principal}</div>
      <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin:0;">${detalle}</p>
      ${oficiales&&(oficiales<cantidad||horario)?`<p style="font-size:0.75rem;color:var(--fg3);margin:2px 0 0;">${horario?oficialesTxt:ramosTxt}</p>`:''}
    </div>
    ${ofertaFichaOnboardingHTML()}
    ${excelOfertaOnboardingHTML()}
    <div class="modal-btns">${horario
      ?'<button class="btn-cancel" data-accion="closeModal">Ahora no</button><button class="btn-confirm" data-accion="subirHorarioDesdeResumen">Subir mi horario</button>'
      :'<button class="btn-confirm" data-accion="closeModal">Ver mis ramos</button>'}</div>`;
  openModal();abrirLinkAmigoAlCerrar();
}
// Llegó por el link de un amigo o de un grupo: durante el onboarding el link
// espera (abrirAmigoPendiente no saca a nadie de ahí) y se abre al cerrar esta
// hoja. closeModal llama alCancelarAgregarRamo al cerrar, sea como sea.
function abrirLinkAmigoAlCerrar(){
  if(typeof hayLinkAmigoPendiente!=='function'||!hayLinkAmigoPendiente())return;
  alCancelarAgregarRamo=()=>{if(typeof abrirAmigoPendiente==='function')abrirAmigoPendiente();};
}
