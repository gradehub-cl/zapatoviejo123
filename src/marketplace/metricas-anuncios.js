
// ─── ALCANCE ÚNICO ──────────────────────────────────────────────────────────
//
// Lo que se cobra es cuántas CUENTAS DISTINTAS vieron un aviso. La llamada solo
// manda el id del aviso: la cuenta la pone el servidor con auth.uid() y la
// campaña ya la conoce. No viajan notas, ramos ni el criterio con que se eligió
// el aviso, así que la fila no dice nada de cómo le va a quien lo vio.
//
// El Set evita repetir la llamada dentro de la misma visita. No es la
// deduplicación: esa la hace la llave primaria en el servidor, que es la que
// cuenta para facturar. Acá solo se ahorra red.
// El canal dice por qué camino llegó la cuenta —recomendación, búsqueda o
// lista— porque cada uno se cobra distinto. Es una palabra: lo que la persona
// escribió en el buscador no viaja. El servidor guarda el camino más caro y
// nunca lo baja, así que mandar uno más barato después no descuenta nada.
const CANALES_ALCANCE=new Set(['recomendacion','busqueda','lista']);
const ALCANCE_REGISTRADO=new Set();
const ALCANCE_EN_CURSO=new Map();
async function registrarAlcanceAnuncio(anuncioId,canal='recomendacion'){
  const clave=claveMedicionClase(anuncioId)+':'+canal;
  if(!supabaseClient||!currentUser||!anuncioId||!CANALES_ALCANCE.has(canal)||ALCANCE_REGISTRADO.has(clave))return false;
  if(ALCANCE_EN_CURSO.has(clave))return ALCANCE_EN_CURSO.get(clave);
  const pendiente=(async()=>{
    try{
      const {data,error}=await supabaseClient.rpc('registrar_alcance_anuncio',{p_anuncio_id:anuncioId,p_canal:canal});
      if(error)throw error;
      // `false` es una exclusión o deduplicación real del servidor; también
      // queda resuelta. Solo un error de transporte se reintenta.
      ALCANCE_REGISTRADO.add(clave);
      return data===true;
    }catch(error){
      console.warn('No se pudo registrar el alcance del anuncio:',error.message||error);
      return null;
    }finally{ALCANCE_EN_CURSO.delete(clave);}
  })();
  ALCANCE_EN_CURSO.set(clave,pendiente);
  return pendiente;
}

// Espacio separado de las notas. El SQL es manual: si todavía no existe,
// esta puerta explica el fallo y no interviene en el arranque de GradeHub.
// El espacio de profesor vive en su propia PESTAÑA desde el 2026-09-21: armar un
// anuncio con su público y su cotización es una tarea de varios pasos y no cabe
// en una ventana. El cuerpo se separa del modal para que las dos entradas —la
// pestaña y el menú, mientras exista— pinten exactamente lo mismo.
async function renderProfesor(){
  const raiz=document.getElementById('profesor-body');
  if(!raiz)return;
  if(typeof cargarPanelProfesor==='function'&&!await cargarPanelProfesor())return pintarPanelProfesorFallido(raiz,'profesor');
  // Ir a Alumnos y volver no borra un anuncio a medias: si se pidió una vista,
  // el formulario pregunta antes de cerrarse; si no, sigue donde quedó.
  if(raiz.querySelector('#profesor-borrador')){
    const vista=typeof tomarVistaNav==='function'&&tomarVistaNav('profesor');
    if(vista&&typeof vistasPanelNav!=='undefined'&&typeof vistasPanelNav.profesor==='function')vistasPanelNav.profesor(vista);
    return;
  }
  await renderEspacioProfesor(raiz,{titulo:false});
}
async function openEspacioProfesor(){
  const raiz=document.getElementById('modal-content');
  raiz.innerHTML='<div class="modal-title" id="modal-titulo">Espacio de profesor</div><p class="profesor-info" role="status">Revisando tu acceso…</p>';
  openModal();
  // renderEspacioProfesor llega con profesor.js (diferido). Si no baja, no se
  // deja la ventana abierta sin salida: se cierra y se avisa.
  if(!await cargarPanelProfesor()){closeModal();showToast('No se pudo abrir el panel. Revisa tu conexión e intenta de nuevo.');return;}
  await renderEspacioProfesor(raiz,{titulo:true});
}

// La puerta desde Ajustes: solo la postulación, sin el espacio completo. Quien
// todavía no postula no tiene anuncios que mostrarle.
function postularComoProfesor(){
  const raiz=document.getElementById('modal-content');
  if(!raiz)return;
  renderPostulacionProfesor(raiz);
  openModal();
}
function renderPostulacionProfesor(raiz){
  raiz.innerHTML=`<div class="modal-title" id="modal-titulo">Postula para ofrecer clases</div>
    <p class="profesor-info">Tu cuenta de estudiante sigue igual. Un miembro de nuestro equipo revisará tu postulación. Mientras esperas, podrás preparar un borrador de anuncio.</p>
    <form class="profesor-form" id="profesor-postular" novalidate>
      <label class="modal-label" for="profesor-nombre">Nombre público</label><input id="profesor-nombre" type="text" maxlength="100" minlength="2" required autocomplete="name">
      <label class="modal-label" for="profesor-presentacion">Qué ramos enseñas y qué experiencia tienes</label><textarea id="profesor-presentacion" minlength="20" maxlength="1500" required></textarea>
      <p class="profesor-info">Nadie verá tus notas. Cada anuncio que prepares necesitará otra aprobación.</p>
      <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button class="btn-confirm" type="submit">Enviar postulación</button></div>
      <p class="profesor-estado" id="profesor-estado" role="status" aria-live="polite"></p>
    </form>`;
  const form=raiz.querySelector('#profesor-postular'),estado=form.querySelector('.profesor-estado');
  let enviando=false;
  const campos=['#profesor-nombre','#profesor-presentacion'].map(q=>form.querySelector(q));
  const limpiarMarca=c=>{c.removeAttribute('aria-invalid');c.removeAttribute('aria-describedby');};
  campos.forEach(c=>c.addEventListener('input',()=>limpiarMarca(c)));
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(enviando)return;
    campos.forEach(limpiarMarca);
    enviando=true;
    const boton=botonEnvioDe(form);boton.disabled=true;estado.textContent='Enviando postulación…';
    const resultado=await postularProfesor(form.querySelector('#profesor-nombre').value,form.querySelector('#profesor-presentacion').value);
    if(resultado.ok){
      // El estado en memoria quedó viejo: sin esto Ajustes seguiría ofreciendo
      // postular a alguien que acaba de hacerlo.
      olvidarPerfilProfesor();
      if(typeof cargarPerfilProfesor==='function')cargarPerfilProfesor().then(()=>{
        if(typeof renderSettingsSiAbierto==='function')renderSettingsSiAbierto();
      }).catch(()=>{});
      raiz.innerHTML='<div class="modal-title" id="modal-titulo">Postulación enviada</div><p class="profesor-info" role="status">Quedó pendiente de revisión. Aún no puedes publicar clases. En Ajustes · Apoyo puedes ver en qué va.</p><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button></div>';
      return;
    }
    estado.textContent=resultado.error;boton.disabled=false;enviando=false;
    if(resultado.campo){
      const campo=form.querySelector(resultado.campo==='nombre'?'#profesor-nombre':'#profesor-presentacion');
      campo.setAttribute('aria-invalid','true');campo.setAttribute('aria-describedby','profesor-estado');campo.focus();
    }
  });
}

// Compatibilidad mientras se aplica el SQL nuevo: la RLS deja leer propios y
// publicados, pero autor_id no es una columna pública. No usar este camino
// cuando ya existe la RPC paginada del profesor.
async function misAnunciosClaseLegado(){
    const {data,error}=await consultaCamposClase(campos=>supabaseClient.from('tutor_anuncios')
      .select(campos).order('created_at',{ascending:false}),CAMPOS_PUBLICOS_ANUNCIO);
    if(error)throw error;
    const todos=Array.isArray(data)?data:[];
    // Si no se puede confirmar un publicado, se falla entero en vez de
    // adivinar: mostrar uno ajeno o esconder uno propio serían los dos malos.
    const propio=await Promise.all(todos.map(async a=>{
      if(a.estado!=='publicado')return true;
      const r=await supabaseClient.rpc('anuncio_propio',{p_anuncio_id:a.id,p_editable:false});
      if(r.error)throw r.error;
      return r.data===true;
    }));
    return todos.filter((_,i)=>propio[i]);
}

// La RLS deja que el profesor lleve su aviso a borrador, a revisión o a pausa.
// NO lo deja publicar ni expirar: eso lo marca el equipo. O sea pausar es una
// puerta de una sola dirección para él, y hay que decírselo ANTES de que la
// cruce: para volver a mostrarse, el aviso pasa por revisión otra vez.
async function cambiarEstadoAnuncio(id,estado){
  const uid=sesionProfesorClase();
  if(!uid)return {ok:false,error:'Inicia sesión para administrar tus clases.'};
  if(!['borrador','en_revision','pausado'].includes(estado))return {ok:false,error:'Ese cambio no te corresponde a ti.'};
  try{
    const {data,error}=await consultaCamposClase(campos=>supabaseClient.from('tutor_anuncios')
      .update({estado}).eq('id',id).select(campos).single(),CAMPOS_PUBLICOS_ANUNCIO);
    if(error||!data)return {ok:false,error:'No pudimos cambiar el estado. Intenta de nuevo.'};
    return {ok:true,anuncio:data};
  }catch(e){return {ok:false,error:'No pudimos cambiar el estado. Intenta de nuevo.'};}
}
