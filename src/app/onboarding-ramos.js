function obRamosActuales(){if(typeof obVerano!=='undefined'&&obVerano)return [];return ((mallaDeCarrera(selectedTenant,selectedCarrera)||{})[selectedSem]||[]);}
function claveObRamos(){return [selectedTenant,selectedCarrera,selectedSem].join(':');}
// La malla de esta carrera vive en un archivo aparte que todavía no llega.
function obMallaPorTraer(){return !!selectedCarrera&&!!ARCHIVO_MALLAS[selectedTenant]&&!(mallaFor(selectedTenant)||{})[selectedCarrera]&&!mallasExtraDe(selectedTenant);}
const OB_ESPERA_MALLA_MS=6000;
let obMallaPedida='',obMallaEstado='';
// Lo elegido viene de antes (borrador): al llegar la malla no se vuelve a sugerir.
let obRamosPropios=false;
function obEsperaMalla(){return obStep===5&&!obVerano&&!obRamosPropios&&obMallaEstado==='espera'&&obMallaPedida===claveObRamos()&&obMallaPorTraer();}
function obMallaRespondio(key,estado){
  if(obMallaPedida!==key)return;
  obMallaEstado=estado;
  if(claveObRamos()!==key)return;
  // Los sugeridos se suman a lo que alcanzó a agregar mientras esperaba.
  if(estado==='lista'&&obRamosKey===key&&!obRamosPropios){
    const mios=obRamos;
    obRamos=obRamosActuales().map(nombre=>({nombre,manual:false}));
    mios.forEach(r=>{if(!obTieneRamo(r.nombre,r.sigla))obRamos.push(r);});
  }
  if(obStep!==5)return;
  const antes=document.activeElement,id=antes&&antes.id,texto=antes&&antes.value;
  renderObCoursePicker();
  // Quien ya estaba buscando sigue escribiendo donde iba.
  const campo=/^ob-(course-search|manual-name)$/.test(id||'')&&document.getElementById(id);
  if(campo){campo.value=texto;campo.focus({preventScroll:true});campo.dispatchEvent(new Event('input'));}
  obRender();
}
function prepararObRamos(){
  const key=claveObRamos();
  // Traer la malla antes de decidir qué sugerir. Si no llega, el paso 5 muestra
  // el buscador sin sugerencias, que es como funcionan hoy estas carreras.
  // Mientras viaja, el paso lo dice y el botón espera (obEsperaMalla): ofrecía
  // "Continuar sin ramos" con la malla en camino, y quien iba rápido terminaba
  // sin ninguno.
  if(obMallaPorTraer()&&obMallaPedida!==key){
    obMallaPedida=key;obMallaEstado='espera';
    const reloj=setTimeout(()=>{if(obMallaPedida===key&&obMallaEstado==='espera')obMallaRespondio(key,'lenta');},OB_ESPERA_MALLA_MS);
    cargarMallasUC(selectedTenant).then(ok=>{clearTimeout(reloj);obMallaRespondio(key,ok?'lista':'fallo');});
  }
  // Lo mismo con las pautas del consenso: el buscador las ofrece en cuanto llegan.
  if(!consensoCargado(selectedTenant)){
    const t=selectedTenant;
    cargarConsenso(t).then(filas=>{if(filas&&filas.length&&obStep===5&&selectedTenant===t)obRender();});
  }
  if(!ramosDeUniversidad(selectedTenant)){
    const t=selectedTenant;
    cargarRamosDeUniversidad(t).then(hay=>{
      // Quien ya está escribiendo un ramo a mano no pierde lo que lleva.
      if(hay&&obStep===5&&selectedTenant===t&&!obManualOpen){renderObCoursePicker();obRender();}
    });
  }
  if(key===obRamosKey)return;
  obRamosKey=key;obManualOpen=false;obRamosPropios=false;
  obRamos=obRamosActuales().map(nombre=>({nombre,manual:false}));
  renderObCoursePicker();
}
function obTieneRamo(nombre,sigla){
  return obRamos.some(r=>{
    if(sigla&&r.sigla)return normName(r.sigla)===normName(sigla);
    return normName(r.nombre)===normName(nombre);
  });
}
// encodeURIComponent deja el apóstrofo intacto. Como el valor entra en un
// literal JS delimitado por comillas simples dentro del atributo, se codifica
// también para que un nombre manual no pueda cerrar el handler.
function obCodificarNombre(nombre){return encodeURIComponent(nombre).replace(/'/g,'%27');}
function obToggleRamo(nombre,checked){
  if(checked&&!obTieneRamo(nombre))obRamos.push({nombre,manual:false});
  if(!checked)obRamos=obRamos.filter(r=>normName(r.nombre)!==normName(nombre));
  // El checkbox ya refleja el cambio. Reconstruir el selector completo en cada
  // clic hace saltar su scroll y recalcula todas las filas, justo cuando la
  // persona está marcando varios ramos de su horario.
  obRender();
}
function obToggleRamoCodificado(nombre,checked){obToggleRamo(decodeURIComponent(nombre),checked);}

// Un mismo ramo puede tener dos códigos. El plan común de Ingeniería UC admite
// FIS1514 o ICE1514 y los dos se llaman oficialmente "Dinámica", así que la
// malla sugiere un nombre que no alcanza para saber cuál está tomando: eso lo
// distingue la sigla de su horario. El catálogo guarda la alternativa como
// "Dinámica (ICE1514)", y de ahí salen las variantes.
//
// El paréntesis tiene que contener una SIGLA, no cualquier texto: hay ramos
// como "Diseño en Ingeniería Biomédica I (Capstone)" que son otro ramo, no otra
// versión del mismo, y tratarlos como variante ofrecería una elección falsa.
function variantesDeRamo(nombre,tenant){
  const tabla=CREDITOS_POR_TENANT[tenant||selectedTenant];
  if(!tabla||!nombre)return [];
  const base=String(nombre);
  const siglaDe=k=>{const f=tabla[k];return f&&typeof f[1]==='string'?f[1]:null;};
  const out=tabla[base]?[{nombre:base,sigla:siglaDe(base)}]:[];
  Object.keys(tabla).forEach(k=>{
    const m=k.match(/^(.*) \(([A-Z]{2,4}\d{3,4}[A-Z]?)\)$/);
    if(m&&normName(m[1])===normName(base))out.push({nombre:k,sigla:m[2]});
  });
  return out.length>1?out:[];
}
// Qué variante eligió, por nombre base. Sin elección, la primera: la que la
// malla sugiere.
function variantesSiglaDe(nombre,variantes){const v=variantes.find(x=>x.nombre===nombre);return (v&&v.sigla)||nombre;}
let obVarianteElegida={};
// "Dinámica (ICE1514)" → "Dinámica"; null si el nombre no es la otra versión de
// un ramo del catálogo.
function baseDeVariante(nombre,tenant){
  const m=String(nombre||'').match(/^(.*) \([A-Z]{2,4}\d{3,4}[A-Z]?\)$/);
  return m&&variantesDeRamo(m[1],tenant).some(v=>v.nombre===nombre)?m[1]:null;
}
function obVarianteDe(base,variantes){
  // Lo marcado manda: pudo llegar del buscador o de un borrador retomado.
  const marcada=variantes.find(v=>obRamos.some(r=>normName(r.nombre)===normName(v.nombre)));
  if(marcada)return marcada.nombre;
  const guardada=obVarianteElegida[normName(base)];
  if(guardada&&variantes.some(v=>v.nombre===guardada))return guardada;
  return variantes[0].nombre;
}
function obElegirVariante(baseCod,nombreCod){
  const base=decodeURIComponent(baseCod),elegido=decodeURIComponent(nombreCod);
  const variantes=variantesDeRamo(base);
  if(!variantes.length)return;
  const anterior=obVarianteDe(base,variantes);
  if(anterior===elegido)return;
  obVarianteElegida[normName(base)]=elegido;
  // Cambiar de código no puede dejar las dos versiones marcadas ni perder la
  // marca: si tenía una elegida, la elección se traslada a la nueva.
  if(obTieneRamo(anterior)){
    obRamos=obRamos.filter(r=>normName(r.nombre)!==normName(anterior));
    if(!obTieneRamo(elegido))obRamos.push({nombre:elegido,manual:false});
  }
  renderObCoursePicker();obRender();
}
function obAgregarCatalogo(nombre,sigla){
  const fila=selectedTenant==='uc'?cursoUcCompleto(nombre,sigla):null;
  // Elegir en el buscador la otra versión de un ramo reemplaza a la marcada.
  const hermanas=variantesDeRamo(baseDeVariante(nombre)||nombre).filter(v=>v.nombre!==nombre);
  if(hermanas.length)obRamos=obRamos.filter(r=>!hermanas.some(v=>normName(v.nombre)===normName(r.nombre)));
  if(!obTieneRamo(nombre,sigla))obRamos.push({nombre,manual:false,sigla:sigla||null,
    creditos:fila&&typeof fila[2]==='number'?fila[2]:null});
  renderObCoursePicker();obRender();
}
function obAgregarCatalogoCodificado(nombre,sigla){
  obAgregarCatalogo(decodeURIComponent(nombre),sigla?decodeURIComponent(sigla):null);
}
function obToggleManual(){obManualOpen=!obManualOpen;obManualError='';renderObCoursePicker();}
function obAgregarManual(){
  const input=document.getElementById('ob-manual-name');
  const nombre=(input&&input.value||'').trim();
  if(!nombre){
    obManualError='Escribe el nombre del ramo para agregarlo.';
    const error=document.getElementById('ob-manual-error');
    if(error){error.textContent=obManualError;error.hidden=false;}
    if(input){input.setAttribute('aria-invalid','true');input.focus();}
    return false;
  }
  if(!obTieneRamo(nombre))obRamos.push({nombre,manual:true});
  obManualError='';obManualOpen=false;renderObCoursePicker();obRender();
  return true;
}
function obRamosVisibles(sugeridos,elegidos){
  const visibles=[...(sugeridos||[])];
  (elegidos||[]).forEach(r=>{
    const propio=typeof r==='string'?r:(r&&r.nombre);
    // Una versión se muestra en la fila de su ramo, no como un ramo más.
    const nombre=baseDeVariante(propio)||propio;
    if(nombre&&!visibles.some(n=>normName(n)===normName(nombre)))visibles.push(nombre);
  });
  return visibles;
}
// Ingeniería UC se separa por majors después del plan común. La app conoce
// muchos de esos ramos por su tabla de SCT, pero no puede asumir un major por
// semestre: sería cargarle cursos que quizá nunca toma.
// Sin nada donde buscar: ni malla base de la universidad ni malla propia de la
// carrera. Mirar solo `mallaFor` dejaba a la UAI sin buscador y diciendo que no
// había malla, cuando sus 23 mallas viven aparte en `mallas-uai.js`.
function obSinCatalogo(){
  // El buscador también ofrece ramos de otras carreras. No tener malla propia
  // no elimina las mallas diferidas de la universidad (por ejemplo UAI/Otra).
  // Los ramos que ya armaron otros también se buscan (catalogo-remoto.js).
  return !(ramosDeUniversidad(selectedTenant)||[]).length&&Object.keys(mallaFor(selectedTenant)||{}).length===0&&!mallaDeCarrera(selectedTenant,selectedCarrera)&&!ARCHIVO_MALLAS[selectedTenant];
}
function obCoursePickerIntro(sugeridos){
  if(obEsperaMalla())return 'Buscando los ramos de tu carrera…';
  if(!sugeridos.length&&!obVerano&&obMallaPorTraer()&&/lenta|fallo/.test(obMallaEstado))return 'No alcanzamos a traer los ramos de tu carrera. Busca los de tu horario o agrégalos a mano.';
  const corte={'ING-PC':[5,'Ingeniería UC','major'],'UAI-INGENIERIA-COMERCIAL-PLAN-COMUN':[4,'Comercial','licenciatura']}[selectedCarrera];
  if(corte&&selectedSem>=corte[0]){
    return `Desde ${corte[0]}° ${corte[1]} se separa por ${corte[2]}. Busca cada ramo por nombre o sigla de tu horario.`;
  }
  // Hay universidades con carreras declarables pero sin malla ni catálogo
  // verificados. Un buscador sin datos ofrece una salida que no existe: acá se
  // parte directo por el único camino honesto, los ramos del horario.
  if(obSinCatalogo()&&selectedCarreraNombre){
    return `Aún no tenemos una malla verificada para ${esc(selectedCarreraNombre)}. Agrega los ramos de tu horario a mano.`;
  }
  if(!selectedCarrera&&selectedCarreraNombre){
    return `Aún no tenemos una malla verificada para ${esc(selectedCarreraNombre)}. Busca tus ramos o agrégalos a mano.`;
  }
  return sugeridos.length
    ? 'Marca los que tomas este semestre. Puedes buscar y sumar otros ramos.'
    : 'No tenemos ramos sugeridos para este semestre. Busca los de tu horario o agrégalos a mano.';
}
function obCourseSearchLabel(){return selectedTenant==='uc'?'Buscar por nombre o sigla':'Buscar otro ramo';}
function obCourseSearchPlaceholder(){return selectedTenant==='uc'?'Ej.: IIC2333, Termodinámica':'Ej.: Inglés IV, Cálculo II';}
function obCatalogMeta(r){
  const lugar=r.semestre>0?`${r.semestre}° semestre`
    :r.fuente==='catalogo-ingenieria'?'catálogo de Ingeniería UC'
      :r.fuente==='curso-uc'?'curso UC fuera de malla'
        :r.fuente==='companeros'?esc(r.lugar):'fuera de malla';
  const detalles=[r.sigla?esc(r.sigla):'',lugar];
  if(typeof r.creditos==='number')detalles.push(`${r.creditos} créditos`);
  if(r.escuela)detalles.push(esc(r.escuela));
  // Sin «con programa» ni «ponderaciones según N estudiantes»: marcar solo a
  // algunos hacía ver peor a los que no lo tienen y desmotivaba a elegirlos
  // (Lucas, 2026-12-16). La ficha igual dice de dónde vienen al agregarlo.
  return detalles.filter(Boolean).join(' · ');
}
// El horario como primera opción para cargar ramos (#1054), en la app y en la
// web (2026-12-23): sin malla cargada, casi la mitad terminaba sin ningún ramo.
// Elegirlo termina el onboarding sin los ramos
// sugeridos de la malla y abre la misma importación de Inicio: ahí se revisa
// todo antes de agregar, y un ramo que ya existe solo recibe su sección.
function obOfreceFotoHorario(){
  return obTipo!=='profesor'&&!!selectedTenant&&!!fuenteHorarioFoto(selectedTenant,selectedCarrera);
}
// En la UC, con la app que trae Mi UC, la primera opción es entrar a la UC y
// traer la carga académica (portal-uc.js): sin pantallazos ni clave en GradeHub.
function obOfreceMiUC(){
  return obOfreceFotoHorario()&&selectedTenant==='uc'&&typeof pluginPortalUC==='function'&&!!pluginPortalUC();
}
function obFotoHorarioHTML(){
  if(!obOfreceFotoHorario())return '';
  const fuente=fuenteHorarioFoto(selectedTenant,selectedCarrera);
  if(obOfreceMiUC())return `<button type="button" class="ob-ficha-oferta ob-horario-oferta" style="margin:0 0 14px;" onclick="obSubirFotoHorario(true)">
      <strong>Trae tus ramos desde Mi UC</strong>
      <span>Entras con tu cuenta UC y traemos tus ramos con su sección y horario. Los revisas antes de agregarlos. Tu clave va solo a la UC, desde tu teléfono: no llega a GradeHub ni se guarda.</span>
    </button>
    <p class="course-picker-reassurance" style="margin:0 0 6px;">O elígelos tú:</p>`;
  return `<div class="ob-ficha-oferta ob-horario-oferta">
      <strong>Sube tu horario</strong>
      <span>Un pantallazo de ${esc(fuente.donde)}, su PDF o tu calendario: leemos tus ramos y ${fuente.generico?'sus horarios':'su sección'}, y los revisas antes de agregarlos. Nada sale de tu teléfono.</span>
      <button type="button" class="btn-contorno" onclick="obSubirFotoHorario()">Subir mi horario</button>
    </div>
    <p class="course-picker-reassurance" style="margin:0 0 6px;">O elígelos tú:</p>`;
}
function obSubirFotoHorario(miUC=false){
  if(!obOfreceFotoHorario())return;
  if(miUC&&obOfreceMiUC()){completeOnboarding({conFoto:true,miUC:true});return;}
  // La cuenta se crea recién al agregar lo leído (terminarOnboardingConHorario).
  // Antes se creaba al abrir la hoja, y «Cancelar» dejaba a la persona en Inicio
  // sin ramos en vez de devolverla a este paso (Lucas, 2026-12-25).
  // El lector mira la universidad en S: se presta la elegida, sin guardar.
  if(!obHorario)obHorario={tenant:S.tenant,carrera:S.carrera};
  S.tenant=selectedTenant;S.carrera=selectedCarrera;
  abrirFotoHorarioOnboarding();
  alCancelarAgregarRamo=soltarHorarioOnboarding;
}
let obHorario=null;
function soltarHorarioOnboarding(){
  if(!obHorario)return;
  S.tenant=obHorario.tenant;S.carrera=obHorario.carrera;obHorario=null;
}
// aplicarHorarioBuscacursos la llama con algo ya marcado para agregar.
function terminarOnboardingConHorario(){
  if(!obHorario)return true;
  soltarHorarioOnboarding();
  completeOnboarding({conFoto:true,yaLeido:true});
  return !!S.onboardingDone;
}
// «Escribir mis ramos a mano», desde la hoja: el campo de este mismo paso.
function obHorarioAMano(){
  closeModal();
  obManualOpen=true;obManualError='';renderObCoursePicker();
  const campo=document.getElementById('ob-manual-name');if(campo)campo.focus();
}
function renderObCoursePicker(){
  const box=document.getElementById('ob-course-picker');if(!box)return;
  const sugeridos=obRamosActuales();
  const visibles=obRamosVisibles(sugeridos,obRamos);
  const sinCatalogoVerificado=obSinCatalogo();
  const rows=visibles.length?visibles.map((nombre,i)=>{
    // Si el ramo tiene dos códigos, la fila marca uno y ofrece cambiarlo. No se
    // pintan como dos ramos distintos: es el mismo, y marcar los dos sería
    // cargar dos veces el mismo curso.
    const variantes=variantesDeRamo(nombre);
    const elegido=variantes.length?obVarianteDe(nombre,variantes):nombre;
    const sig=variantes.length
      ? `<span class="course-picker-variantes" role="group" aria-label="Código de ${esc(nombre)}">${variantes.map(v=>`
          <button type="button" class="course-picker-sigla${v.nombre===elegido?' sel':''}" aria-pressed="${v.nombre===elegido?'true':'false'}" onclick="obElegirVariante('${obCodificarNombre(nombre)}','${obCodificarNombre(v.nombre)}')">${esc(v.sigla||v.nombre)}</button>`).join('')}</span>`
      : (siglaDeRamo({nombre},selectedTenant)?`<span class="course-picker-sigla-fija">${esc(siglaDeRamo({nombre},selectedTenant))}</span>`:'');
    // Los dos códigos no traen lo mismo. De FIS1514 tenemos la pauta oficial y
    // la regla que junta su nota con la del laboratorio; de ICE1514 no tenemos
    // ninguna de las dos, y no se las copiamos porque son cursos distintos y
    // ese dato no lo tenemos. Elegir el código que aparece en su horario es lo
    // correcto igual, pero tiene que saber qué se lleva y qué no.
    const sinPauta=variantes.length&&!presetRamo(elegido,selectedTenant,selectedCarrera)
      &&variantes.some(v=>presetRamo(v.nombre,selectedTenant,selectedCarrera));
    const aviso=sinPauta
      ? `<p class="course-picker-nota">De ${esc(variantesSiglaDe(elegido,variantes))} todavía no tenemos el programa: sus evaluaciones las armas tú.</p>`
      : '';
    // Pautas por sección (#1004): en un ramo no coordinado se pregunta la
    // sección acá mismo, para que entre con las evaluaciones de SU sección.
    // Solo en la app (lo decide selectorSeccionRamoHTML).
    const seccion=selectorSeccionRamoHTML(elegido,selectedTenant,selectedCarrera,obSiglaElegida(elegido),'ob-seccion-'+i);
    return `
    <label style="display:flex;align-items:center;gap:11px;min-height:44px;padding:10px 2px;border-bottom:1px solid var(--border);cursor:pointer;">
      <input type="checkbox" ${obTieneRamo(elegido)?'checked':''} onchange="obToggleRamoCodificado('${obCodificarNombre(elegido)}',this.checked)" style="width:18px;height:18px;flex-shrink:0;accent-color:var(--primary);"/>
      <span class="course-picker-selected-name">${esc(nombre)}</span>
      ${sig}
    </label>${aviso}${seccion}`;}).join(''):
    '';
  box.innerHTML=`
    <div class="course-picker">
      ${obFotoHorarioHTML()}
      <p class="course-picker-intro" role="status">${obCoursePickerIntro(sugeridos)}</p>
      ${!visibles.length?(obEsperaMalla()?'<div class="ob-ramos-espera" aria-hidden="true">'+'<i></i>'.repeat(5)+'</div>':''):`
      <div class="course-picker-section">
        <label class="modal-label">${sugeridos.length?`Sugeridos para ${selectedSem}°`:'Tu semestre'}</label>
        ${rows}
      </div>`}
      ${sinCatalogoVerificado?'':`<div class="course-picker-section">
        <label class="modal-label" for="ob-course-search">${obCourseSearchLabel()}</label>
        <div class="course-picker-search"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg><input id="ob-course-search" type="text" placeholder="${obCourseSearchPlaceholder()}" maxlength="${NOMBRE_MAX}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"/></div>
        <div id="ob-course-results"></div>
      </div>`}
      <button class="course-picker-manual" type="button" onclick="obToggleManual()">${sinCatalogoVerificado?'Agregar un ramo de mi horario':'¿No aparece? Agregar un ramo a mano'}</button>
      ${obManualOpen?`<div class="course-picker-search" style="margin-top:8px;"><input id="ob-manual-name" type="text" placeholder="Ej.: Electivo de cine" maxlength="${NOMBRE_MAX}" autocomplete="off" aria-describedby="ob-manual-error"/><button type="button" onclick="obAgregarManual()" style="border:0;background:none;color:var(--primary);font:inherit;font-weight:700;">Agregar</button></div><p id="ob-manual-error" role="alert"${obManualError?'':' hidden'} style="margin:6px 0 0;font-size:0.8125rem;color:var(--red);">${esc(obManualError)}</p>`:''}
    </div>`;
  const search=document.getElementById('ob-course-search');
  if(search){const pintar=()=>renderObCourseResults(search.value);search.addEventListener('input',pintar);pintar();}
  const manual=document.getElementById('ob-manual-name');
  if(manual){
    manual.addEventListener('keydown',e=>{if(e.key==='Enter')obAgregarManual();});
    manual.addEventListener('input',()=>{
      if(!obManualError)return;
      obManualError='';manual.removeAttribute('aria-invalid');
      const error=document.getElementById('ob-manual-error');
      if(error){error.textContent='';error.hidden=true;}
    });
  }
}
function renderObCourseResults(q){
  const box=document.getElementById('ob-course-results');if(!box)return;
  const term=(q||'').trim();if(!term){box.innerHTML='';return;}
  const repintar=()=>{
    const input=document.getElementById('ob-course-search');
    if(input&&input.value===q)renderObCourseResults(q);
  };
  repintarAlCargarMallas(selectedTenant,repintar,selectedCarrera);
  repintarAlCargarCursosUC(selectedTenant,repintar,term,selectedCarrera);
  const res=searchCatalog(term,selectedTenant,selectedCarrera,selectedSem).slice(0,6);
  if(!res.length){
    box.innerHTML=`<p class="course-picker-reassurance">${catalogoUcEnCamino(selectedTenant)
      ?'Buscando en el catálogo de la UC…'
      :mallaDeCarrera(selectedTenant,selectedCarrera)?'No aparece en tu malla. Puedes agregarlo a mano.':'No aparece todavía. Puedes agregarlo a mano.'}</p>`;
    return;
  }
  box.innerHTML=res.map(r=>{
    const tengo=obTieneRamo(r.nombre,r.sigla),otro=r.semestre>0&&r.semestre!==selectedSem;
    return `<button class="course-picker-result" type="button" ${tengo?'disabled':`onclick="obAgregarCatalogoCodificado('${obCodificarNombre(r.nombre)}','${obCodificarNombre(r.sigla||'')}')"`}>
      <span class="course-picker-result-info"><span class="course-picker-result-name">${esc(r.nombre)}</span><span class="course-picker-result-meta">${obCatalogMeta(r)}</span></span>
      <span class="chevron-r">${tengo?'✓':'+'}</span>
    </button>${otro?'<p class="course-picker-reassurance">Que sea de otro semestre está bien.</p>':''}`;
  }).join('');
}

// Un evento por paso ALCANZADO. Sin esto solo se sabe cuántos terminaron, no
// dónde se fue el que no terminó — y "se aburrió eligiendo carrera" y "no
// encontró sus ramos" se arreglan distinto.

// Compartido por Agregar ramo y el selector de secciones. La elección vive
// solo durante el formulario; la sección aceptada se guarda en el ramo.
const seccionesElegidasRamo=new Map();
function claveEleccionSeccion(nombre,tenant,carrera,sigla){
  // `carrera||''`: el selector la manda como texto en el handler, y una carrera
  // sin código (null) llegaba de vuelta como 'null' y la elección no se hallaba.
  return [typeof currentUser!=='undefined'&&currentUser?.id||'',tenant,carrera||'',sigla||nombre].join('|');
}
// La sigla con que el onboarding guardó un ramo ya elegido, o null. Es la
// misma con que después se lee su sección: selector y alta usan una sola clave.
function obSiglaElegida(nombre){
  const item=obRamos.find(r=>normName(r.nombre)===normName(nombre));
  return item&&item.sigla||null;
}
// La sección elegida para un ramo no coordinado, o null. Un ramo coordinado o
// uno con otra sigla nunca recibe sección por este camino.
function seccionElegidaNoCoordinado(nombre,tenant,carrera,sigla){
  return pautasPorSeccionEnUso()&&datosRamoNoCoordinado(nombre,sigla,tenant)?seccionValida(seccionElegidaRamo(nombre,tenant,carrera,sigla)):null;
}
function seccionElegidaRamo(nombre,tenant,carrera,sigla){
  const clave=claveEleccionSeccion(nombre,tenant,carrera,sigla);
  if(seccionesElegidasRamo.has(clave))return seccionesElegidasRamo.get(clave);
  const guardado=(S.ramos||[]).find(r=>(r.origen?.tenant||S.tenant)===tenant&&(sigla?String(r.sigla||siglaDeRamo(r,tenant))===sigla:normName(r.nombre)===normName(nombre)));
  return seccionValida(guardado?.seccion);
}
// Solo en la app, como el selector: en la web la ficha vacía y el aviso al
// agregar dicen lo mismo que antes. Con sigla, solo si es la del programa: un
// homónimo de otra sigla (TEB110 frente a TTF012) no recibe el aviso del otro.
function avisoSinPautaSeccion(nombre,tenant,carrera,seccion,sigla){
  if(!pautasPorSeccionEnUso()||!datosRamoNoCoordinado(nombre,sigla||null,tenant))return '';
  if(pautaPresetSuficiente(evalsDePreset(definicionPresetDeSeccion(nombre,tenant,carrera,sigla||null,seccion??null))))return '';
  // «Programa», no «pauta»: lo oficial se llama programa (issue #1070). Sin
  // sección se avisa que se puede poner después: no se exige al agregar.
  return seccion!=null?`Todavía no tenemos el programa de la sección ${seccion}: sus evaluaciones las armas tú.`
    :'Sin tu sección no sabemos qué programa te toca. Puedes agregarla después.';
}
// Solo en la app: lo visible nuevo no sale en la web (regla del 2026-11-13).
// Vale para Agregar ramo y para el onboarding, que pintan el mismo selector.
function selectorSeccionRamoHTML(nombre,tenant,carrera,sigla,id){
  if(!pautasPorSeccionEnUso())return '';
  const def=pautaOficialDelRamo(nombre,tenant);
  if(def?.coordinado!==false||sigla&&def.sigla&&normName(sigla)!==normName(def.sigla))return '';
  const periodo=def.periodo||semester();
  const docentes=PROFESORES_PROPUESTOS[tenant]?.[periodo]?.[def.sigla||sigla]||{};
  const seleccion=seccionElegidaRamo(nombre,tenant,carrera,sigla);
  const numeros=Object.keys(docentes).map(Number).filter(n=>seccionValida(n)!=null);
  if(seleccion!=null&&!numeros.includes(seleccion))numeros.push(seleccion);
  numeros.sort((a,b)=>a-b);
  const args=[nombre,tenant,carrera||'',sigla||''].map(v=>`'${obCodificarNombre(v)}'`).join(',');
  const opciones=numeros.map(n=>`<option value="${n}"${n===seleccion?' selected':''}>${n}${docentes[n]?' · '+esc(docentes[n]):''}</option>`).join('');
  const aviso=avisoSinPautaSeccion(nombre,tenant,carrera,seleccion,sigla);
  return `<div class="ramo-seccion-selector"><label for="${id}">Sección</label><select id="${id}" aria-describedby="${id}-aviso" onchange="elegirSeccionRamo(${args},this)">${opciones}<option value=""${seleccion==null?' selected':''}>Otra / no sé</option></select><p id="${id}-aviso"${aviso?'':' hidden'}>${esc(aviso)}</p></div>`;
}
function elegirSeccionRamo(nombre,tenant,carrera,sigla,campo){
  [nombre,tenant,carrera,sigla]=[nombre,tenant,carrera,sigla].map(decodeURIComponent);
  const seccion=parseSeccion(campo.value)??null;
  seccionesElegidasRamo.set(claveEleccionSeccion(nombre,tenant,carrera,sigla),seccion);
  const aviso=document.getElementById(campo.id+'-aviso');
  if(aviso){aviso.textContent=avisoSinPautaSeccion(nombre,tenant,carrera,seccion,sigla);aviso.hidden=!aviso.textContent;}
}
