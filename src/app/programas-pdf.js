// Programas privados: ningún PDF cambia una pauta ni publica datos por sí solo.
const PROGRAMA_PDF_MAX=10*1024*1024,MIN_MOTIVO_PROGRAMA=3,SIGLA_PROGRAMA_MAX=40;
// El selector de archivos de Android no ofrece la cámara, como sí el del iPhone.
const detalleElegirPrograma=()=>enAppNativa()&&!enAppIOS()?'El PDF o las fotos de cada página':'Saca fotos de cada página o elige el PDF';
function programaUuid(){
  if(typeof crypto.randomUUID==='function')return crypto.randomUUID();
  const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
}
async function validarProgramaPdf(archivo,pdfjs=null,informar=()=>{}){
  if(!archivo||!Number.isFinite(archivo.size)||archivo.size<5)throw Error('Elige un PDF válido.');
  if(archivo.size>PROGRAMA_PDF_MAX)throw Error('El PDF debe pesar 10 MB o menos.');
  const cabecera=new Uint8Array(await archivo.slice(0,5).arrayBuffer());
  if(String.fromCharCode(...cabecera)!=='%PDF-')throw Error('Ese archivo no es un PDF.');
  informar('leyendo');
  pdfjs=pdfjs||await cargarPdfJs();if(!pdfjs)throw Error('No pudimos cargar el lector de PDF. Revisa tu conexión.');
  let lectura;
  try{lectura=await lineasDePdf(archivo,pdfjs,{metadatos:true,maxPaginas:Infinity,pararConTexto:true});}
  catch{throw Error('No pudimos leer ese PDF. Si tiene contraseña, manda una copia sin contraseña.');}
  if(!Number.isInteger(lectura.paginas)||lectura.paginas<1)throw Error('No pudimos leer las páginas del PDF.');
  informar('comprobando');
  const sha256=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await archivo.arrayBuffer()))].map(n=>n.toString(16).padStart(2,'0')).join('');
  return {bytes:archivo.size,sha256,paginas:lectura.paginas,con_texto:lectura.lineas.some(l=>String(l).trim().length>0)};
}
// Fotos del programa (#1382): se juntan en un PDF en el teléfono, una página
// por foto. Desde ahí sigue el mismo camino que un PDF: el cupo de 5 al mes, la
// comprobación de que el ramo no tiene programa ni sugerencia, la medición antes
// de pagar y la lectura que solo dispara un Admin. El servidor no cambia.
const PROGRAMA_FOTOS_MAX=10,PROGRAMA_FOTO_LADO=1800,PROGRAMA_FOTO_CALIDAD=.82;
const esFotoPrograma=f=>/^image\//.test(f?.type||'')||/\.(jpe?g|png|heic|heif|webp)$/i.test(f?.name||'');
const esPdfPrograma=f=>f?.type==='application/pdf'||/\.pdf$/i.test(f?.name||'');
// PDF mínimo con una imagen JPEG a lo ancho de una hoja A4 por página.
function armarPdfDeJpegs(paginas){
  if(!paginas.length||paginas.length>PROGRAMA_FOTOS_MAX)throw Error('Elige entre 1 y '+PROGRAMA_FOTOS_MAX+' fotos.');
  const cod=new TextEncoder(),partes=[],offsets=[];let largo=0;
  const poner=x=>{const b=typeof x==='string'?cod.encode(x):x;partes.push(b);largo+=b.length;};
  const objeto=(n,cuerpo,flujo)=>{offsets[n]=largo;poner(n+' 0 obj\n'+cuerpo);if(flujo){poner('\nstream\n');poner(flujo);poner('\nendstream');}poner('\nendobj\n');};
  poner('%PDF-1.4\n');poner(new Uint8Array([37,226,227,207,211,10]));
  const kids=paginas.map((_,i)=>(3+i*3)+' 0 R').join(' ');
  objeto(1,'<< /Type /Catalog /Pages 2 0 R >>');
  objeto(2,'<< /Type /Pages /Kids ['+kids+'] /Count '+paginas.length+' >>');
  paginas.forEach((p,i)=>{
    const n=3+i*3,ancho=595,alto=Math.max(1,Math.round(595*p.alto/p.ancho));
    const dibujo='q '+ancho+' 0 0 '+alto+' 0 0 cm /F0 Do Q';
    objeto(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+ancho+' '+alto+'] /Resources << /XObject << /F0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
    objeto(n+1,'<< /Type /XObject /Subtype /Image /Width '+p.ancho+' /Height '+p.alto+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.bytes.length+' >>',p.bytes);
    objeto(n+2,'<< /Length '+dibujo.length+' >>',cod.encode(dibujo));
  });
  const total=3+paginas.length*3,xref=largo;
  poner('xref\n0 '+total+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join(''));
  poner('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  const pdf=new Uint8Array(largo);let i=0;for(const b of partes){pdf.set(b,i);i+=b.length;}
  return pdf;
}
// Cada foto se endereza según su orientación, se achica a un lado máximo
// legible y se vuelve JPEG. Se guarda por foto para no repetirlo al agregar o quitar.
const jpegsFotosPrograma=new WeakMap();
async function fotoProgramaJpeg(foto){
  if(jpegsFotosPrograma.has(foto))return jpegsFotosPrograma.get(foto);
  if(!esFotoPrograma(foto))throw Error('Elige fotos o un PDF.');
  let fuente,cerrar=()=>{};
  try{
    if(typeof createImageBitmap==='function'){
      try{fuente=await createImageBitmap(foto,{imageOrientation:'from-image'});cerrar=()=>fuente.close?.();}catch{}
    }
    // La CSP no permite blob: en imágenes; data: sí.
    if(!fuente)fuente=await new Promise((ok,mal)=>{
      const lector=new FileReader();
      lector.onerror=()=>mal(Error('foto'));
      lector.onload=()=>{const img=new Image();img.onload=()=>ok(img);img.onerror=()=>mal(Error('foto'));img.src=lector.result;};
      lector.readAsDataURL(foto);
    });
  }catch{throw Error('No pudimos abrir una de las fotos. Prueba sacándola de nuevo.');}
  const w0=fuente.width||fuente.naturalWidth,h0=fuente.height||fuente.naturalHeight;
  if(!w0||!h0){cerrar();throw Error('No pudimos abrir una de las fotos. Prueba sacándola de nuevo.');}
  const escala=Math.min(1,PROGRAMA_FOTO_LADO/Math.max(w0,h0)),ancho=Math.max(1,Math.round(w0*escala)),alto=Math.max(1,Math.round(h0*escala));
  const lienzo=document.createElement('canvas');lienzo.width=ancho;lienzo.height=alto;
  const c=lienzo.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,ancho,alto);c.drawImage(fuente,0,0,ancho,alto);cerrar();
  const blob=await new Promise(ok=>lienzo.toBlob(ok,'image/jpeg',PROGRAMA_FOTO_CALIDAD));
  // Miniatura para revisar el orden de las páginas antes de subir.
  const ma=Math.max(1,Math.round(ancho*Math.min(1,240/alto))),mh=Math.max(1,Math.round(alto*Math.min(1,240/alto)));
  const mini=document.createElement('canvas');mini.width=ma;mini.height=mh;mini.getContext('2d').drawImage(lienzo,0,0,ma,mh);
  const miniatura=mini.toDataURL('image/jpeg',.7);
  lienzo.width=lienzo.height=mini.width=mini.height=0;
  if(!blob)throw Error('No pudimos preparar una de las fotos. Intenta de nuevo.');
  const pagina={bytes:new Uint8Array(await blob.arrayBuffer()),ancho,alto,miniatura};
  jpegsFotosPrograma.set(foto,pagina);
  return pagina;
}
// Una foto que no se pudo abrir se deja fuera sin perder las demás.
async function pdfDeFotosPrograma(fotos){
  if(fotos.length>PROGRAMA_FOTOS_MAX)throw Error('Puedes subir hasta '+PROGRAMA_FOTOS_MAX+' fotos por programa.');
  const paginas=[],usadas=[];let fallidas=0;
  for(const f of fotos){try{paginas.push(await fotoProgramaJpeg(f));usadas.push(f);}catch{fallidas++;}}
  if(!paginas.length)throw Error(fallidas>1?'No pudimos abrir esas fotos. Prueba sacándolas de nuevo.':'No pudimos abrir esa foto. Prueba sacándola de nuevo.');
  const pdf=armarPdfDeJpegs(paginas);
  if(pdf.length>PROGRAMA_PDF_MAX)throw Error('Las fotos pesan demasiado. Prueba con menos fotos.');
  return {archivo:new File([pdf],'programa-fotos.pdf',{type:'application/pdf'}),paginas,usadas,fallidas};
}
function estadoProgramaTexto(p){
  if(!p)return '';
  return (p.estado==='publicado'?'Programa enviado · Publicado':p.estado==='descartado'?'Programa enviado · No sirvió':'Programa enviado · en revisión')+(p.motivo?' · '+p.motivo:'');
}
let versionProgramaFicha=0;const programasFichaCache=new Map();
// Lectura automática (Lucas, 11-12-2026): si la persona autorizó a Anthropic,
// su PDF se lee apenas sube, sin esperar a un Admin. Los topes los pone el
// servidor (functions/programa-sugerir.js y supabase/programas_ia.sql). Cada
// envío se pide una vez por sesión; si el teléfono se cortó, la ficha lo retoma.
const lecturasProgramaPedidas=new Set();
async function pedirLecturaProgramaPropio(id){
  if(!id||lecturasProgramaPedidas.has(id)||!supabaseClient)return null;
  lecturasProgramaPedidas.add(id);
  try{
    const sesion=await supabaseClient.auth.getSession(),token=sesion.data?.session?.access_token;
    if(!token)return null;
    const r=await fetchConPlazo(paginaPublica('/programa-sugerir'),{method:'POST',
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({id})},200000);
    const datos=await r.json().catch(()=>null);
    if(datos&&r.status<500)return datos;
  }catch(e){
    // Cortada por tiempo: el servidor puede seguir leyendo, y eso se consulta.
    if(e?.name==='AbortError')return null;
  }
  // No se alcanzó a pedir: se puede volver a pedir.
  lecturasProgramaPedidas.delete(id);
  return null;
}
// Qué hace la persona con la propuesta (abrirla, llevarla al editor, guardarla
// y si la cambió). Sin contenido: solo momentos y un sí o no.
let programaPdfEnEditor=null;
function registrarUsoProgramaPdf(id,evento,editada=null){
  if(!id||!supabaseClient)return;
  try{track('programa_pdf_'+evento,editada===null?{}:{editada});}catch{}
  supabaseClient.rpc('programa_ia_uso',{p_id:id,p_evento:evento,p_editada:editada}).then(()=>{},()=>{});
}
function firmaPonderacionesPdf(filas){
  return (filas||[]).map(f=>normName(f.nombre||'')+':'+Math.round((Number(f.peso)||0)*100)).sort().join('|');
}
function registrarGuardadoProgramaPdf(r){
  const uso=programaPdfEnEditor;programaPdfEnEditor=null;
  if(!uso||uso.ramoId!==r.id)return;
  registrarUsoProgramaPdf(uso.id,'guardada',firmaPonderacionesPdf(r.categorias)!==uso.firma);
  if(typeof seguirLoteProgramas==='function')seguirLoteProgramas(r.id);
}
// Subir el PDF solo tiene sentido cuando no hay otra forma de tener las
// ponderaciones (Lucas, 07-12-2026): ni programa cargado, ni una sugerencia o
// consenso de otros estudiantes, aceptada o a la vista en la ficha. Un ramo
// con programa nunca muestra el botón, aunque la pauta esté editada o tenga notas.
function ramoTieneProgramaCargado(r){
  return !!(r?.pautaSugerida?.aceptada||definicionPresetDelRamo(r)&&!programaSemestreParaVerano(r)||
    (typeof ramosConSugerenciaVista!=='undefined'&&ramosConSugerenciaVista.has(r?.id)));
}
const ICONO_PROGRAMA_FOTO='<svg class="ic" viewBox="0 0 24 24"><path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const ICONO_PROGRAMA_PDF='<svg class="ic" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>';
// Qué dice la tarjeta según el envío propio: una pregunta cuando no hay nada,
// y el estado en palabras cuando ya mandó su PDF.
function tarjetaProgramaPdf(p){
  if(p?.estado==='publicado')return ['Programa publicado',p.motivo||'Ya está disponible para este ramo.'];
  if(p?.estado==='descartado')return ['No pudimos usar tu programa',p.motivo?'Motivo: '+p.motivo:'Lo revisamos y no nos sirvió para armar las ponderaciones.'];
  if(p?.estado==='pendiente')return ['Leyendo tu programa','Recibimos tu programa y lo estamos leyendo.'];
  return ['¿Tienes el programa del curso?','Súbelo en PDF o sácale fotos y te proponemos las ponderaciones para que las revises.'];
}
function ponerTarjetaProgramaPdf(caja,titulo,texto){
  caja.querySelector('.programa-pdf-titulo').textContent=titulo;
  caja.querySelector('.programa-pdf-estado').textContent=texto;
}
function pintarProgramaPdfRamo(r,conFoco=false){
  // La tarjeta va justo antes de las evaluaciones, que es lo que el programa
  // llena: arriba competía con el promedio, que es lo primero que se mira.
  const lista=document.getElementById('cat-list'),origen=lista||document.getElementById('pauta-periodo');
  if(!origen||typeof origen.insertAdjacentElement!=='function')return;
  let caja=document.getElementById('ramo-programa-pdf');
  if(!caja){caja=document.createElement('section');caja.id='ramo-programa-pdf';caja.className='programa-pdf-ficha';caja.setAttribute('aria-labelledby','programa-pdf-titulo');}
  if(caja.nextElementSibling!==origen||!lista)origen.insertAdjacentElement(lista?'beforebegin':'afterend',caja);
  ++versionProgramaFicha;
  if(!enAppNativa()||esCuentaProfesor()||ramoTieneProgramaCargado(r)||!supabaseClient||!currentUser?.id){caja.hidden=true;caja.innerHTML='';return;}
  const version=versionProgramaFicha,usuario=currentUser.id;
  caja.hidden=true;
  caja.innerHTML=`<span class="programa-pdf-icono" aria-hidden="true">${ICONO_PROGRAMA_PDF}</span><div class="programa-pdf-texto"><h3 class="programa-pdf-titulo" id="programa-pdf-titulo"></h3><p class="programa-pdf-estado" role="status"></p></div><button type="button" class="programa-pdf-boton programa-pdf-destacado" hidden>Subir programa</button><div data-programa-vista></div>`;
  caja.querySelector('button').addEventListener('click',()=>abrirProgramaPdf(r.id));
  const tenant=r.origen?.tenant||S.tenant,datosCurso={tenant,sigla:siglaDeRamo(r,tenant)||null,periodo:periodoReporte(r),seccion:seccionReporte(r)??null};
  const clave=usuario+':'+r.id,alcance=[datosCurso.sigla||'',datosCurso.periodo,datosCurso.seccion??''].join(':'),cached=programasFichaCache.get(clave);
  const vigente=()=>version===versionProgramaFicha&&currentUser?.id===usuario&&currentRamoId===r.id&&caja.isConnected;
  const consultarEnvio=async()=>{
    try{
      // El curso se consulta en el servidor: si ya hay programa publicado o en
      // revisión para el ramo o la sección, no se ofrece subir otro.
      const [envio,curso]=await Promise.all([
        supabaseClient.rpc('mis_programas_enviados',{p_ramo_id:r.id}),
        supabaseClient.rpc('estado_programa_curso',datosProgramaCurso(datosCurso)).catch(()=>({error:true}))
      ]);
      if(envio.error||!vigente())return null;
      const entrada={fecha:Date.now(),alcance,programa:Array.isArray(envio.data)?envio.data[0]:null,curso:curso?.error?null:curso?.data};
      programasFichaCache.set(clave,entrada);
      return entrada;
    }catch{return null;}
  };
  const actualizar=async boton=>{
    boton.disabled=true;
    const entrada=await consultarEnvio();
    boton.disabled=false;
    if(!vigente())return;
    // Al apagarse, el botón suelta el foco: se devuelve solo si la persona sigue
    // en la ficha y no lo llevó a otra parte mientras esperaba.
    const enFicha=!!caja.closest('.screen.active'),foco=document.activeElement;
    const devolver=enFicha&&(!foco||foco===document.body||foco===boton);
    if(entrada){pintarProgramaPdfRamo(r,devolver);return;}
    if(enFicha)showToast('No pudimos actualizar el estado. Revisa tu conexión e intenta de nuevo.',true);
    if(devolver)boton.focus({preventScroll:true});
  };
  const mostrar=entrada=>{
    const programa=entrada?.programa,actual=programa?.periodo&&programa.periodo!==periodoReporte(r)?null:programa;
    const disponible=entrada?.curso==='disponible';
    if(!actual&&!disponible){caja.hidden=true;return;}
    const [titulo,texto]=tarjetaProgramaPdf(actual);
    ponerTarjetaProgramaPdf(caja,titulo,texto);
    // Sin respuesta clara del servidor el botón queda oculto: es preferible no
    // ofrecerlo a ofrecerlo en un ramo que ya tiene programa.
    const boton=caja.querySelector('.programa-pdf-boton');
    // Sin evaluaciones el botón vive en el aviso vacío de la ficha.
    boton.hidden=!disponible||actual?.estado==='publicado'||r.categorias.length===0;
    if(boton.hidden&&!actual){caja.hidden=true;return;}
    boton.textContent=actual?.estado==='descartado'?'Subir otro programa':'Subir programa';
    caja.hidden=false;
    cargarVistaProgramaPdf(caja,r,actual,vigente,actualizar,conFoco);
  };
  // Lo último conocido se muestra al tiro, así la tarjeta no parpadea al
  // repintar la ficha; pasado medio minuto se vuelve a consultar.
  if(cached?.alcance===alcance){mostrar(cached);if(Date.now()-cached.fecha<30000)return;}
  consultarEnvio().then(entrada=>{if(vigente())mostrar(entrada);});
}
function datosProgramaCurso(datos){
  return {p_tenant:datos.tenant,p_sigla:datos.sigla||null,p_periodo:datos.periodo,p_seccion:datos.seccion??null};
}
function avisoProgramaCurso(estado){
  if(estado==='publicado')return 'Ya tenemos el programa para este ramo, en este período.';
  if(estado==='pendiente')return 'Ya recibimos el programa. Está en revisión.';
  if(estado==='falta_seccion')return 'Indica tu sección para revisar si ya tenemos su programa.';
  if(estado==='sugerencia')return 'Otros estudiantes ya compartieron las ponderaciones de este ramo. Revísalas en la ficha.';
  return '';
}
async function consultarProgramaCurso(cliente,datos){
  const {data,error}=await cliente.rpc('estado_programa_curso',datosProgramaCurso(datos));
  if(error||!['disponible','publicado','pendiente','falta_seccion','sugerencia'].includes(data))
    throw Error('No pudimos comprobar si ya tenemos el programa. Intenta de nuevo.');
  return data;
}
async function mandarProgramaPdf(archivo,datos,meta,estadoCarga={},informar=()=>{}){
  const cliente=supabaseClient,usuario=currentUser?.id;if(!cliente||!usuario)throw Error('Inicia sesión para subir el programa.');
  const args={...datosProgramaCurso(datos),p_carrera:datos.carrera||null,p_ramo:datos.ramo,...(datos.autorizaIA?{p_autoriza_ia:true}:{}),p_ramo_id:datos.ramoId,p_bytes:meta.bytes,p_sha256:meta.sha256,p_paginas:meta.paginas,p_con_texto:meta.con_texto};
  if(!estadoCarga.ruta){
    informar('buscando');
    const previo=await consultarProgramaCurso(cliente,datos);
    if(currentUser?.id!==usuario)throw Error('La sesión cambió. Vuelve a abrir el envío.');
    if(previo==='falta_seccion')throw Error(avisoProgramaCurso(previo));
    if(previo!=='disponible')return {duplicado:true};
    estadoCarga.ruta=usuario+'/'+programaUuid()+'.pdf';
  }
  const almacen=cliente.storage.from('programas');
  if(!estadoCarga.subido){
    informar('subiendo');
    const sube=await almacen.upload(estadoCarga.ruta,archivo,{contentType:'application/pdf',upsert:false});
    // Si la respuesta se perdió, un reintento puede encontrar su mismo objeto.
    if(sube.error&&!['409','Duplicate','23505'].includes(String(sube.error.statusCode||sube.error.code)))throw Error('No pudimos subir el PDF. Revisa tu conexión e intenta de nuevo.');
    estadoCarga.subido=true;
  }
  if(currentUser?.id!==usuario)throw Error('La sesión cambió. Vuelve a abrir el envío.');
  informar('confirmando');
  const envio=await cliente.rpc('enviar_programa',{...args,p_ruta:estadoCarga.ruta});
  if(envio.error)throw Error(envio.error.code==='P0001'?'Puedes mandar hasta 5 programas al mes.':'No pudimos confirmar el envío. Intenta de nuevo.');
  if(envio.data?.duplicado){
    // Otra persona lo envió en paralelo: no deja una segunda copia privada.
    const borrado=await almacen.remove([estadoCarga.ruta]);
    if(borrado.error)throw Error('No pudimos terminar el envío. Intenta de nuevo para completarlo.');
    return {duplicado:true};
  }
  if(!envio.data?.id)throw Error('No pudimos confirmar el envío. Intenta de nuevo.');
  // Mismo PDF que ya habías mandado sin permiso: el servidor le sumó el permiso
  // a ese envío y la copia recién subida sobra.
  if(envio.data.reusado)await almacen.remove([estadoCarga.ruta]).catch(()=>{});
  return envio.data;
}
// Los hitos mueven la barra. Los bytes y el tiempo restante son desconocidos.
const PASOS_SUBIR_PROGRAMA={
  buscando:['Comprobando si ya tenemos el programa…',.23],
  canvas:['Buscando el programa en Canvas…',.28],
  descargando:['Trayendo el PDF desde Canvas…',.42],
  abriendo:['Preparando el PDF…',.28],
  leyendo:['Leyendo el PDF…',.52],
  comprobando:['Comprobando el archivo…',.65],
  fotos:['Preparando las fotos…',.4],
  subiendo:['Subiendo el programa…',.79],
  confirmando:['Confirmando el envío…',.92],
};
// Una hoja cuyos renglones se van leyendo (Lucas, 1-1-2027: «que se note que se
// está cargando», sin el radar de antes). Al subir, además, una barra de avance.
function indicadorProgramaPdf(activo=false){
  return `<div class="programa-pdf-indicador${activo?' programa-pdf-indicador-activo':''}" aria-hidden="true">
    <span class="programa-pdf-hoja"><i></i><i></i><i></i><i></i></span>${activo?'':'<span class="programa-pdf-barra"></span>'}
  </div>`;
}
function mostrarRecepcionProgramaPdf(duplicado,conIA=true){
  const caja=document.getElementById('modal-content');
  caja.innerHTML=`<div class="programa-pdf-recibo">
    <div class="programa-pdf-recibo-cuerpo">
      <span class="programa-pdf-listo" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
      <h2 class="modal-title" tabindex="-1">${duplicado?'Ya recibimos este programa':'Programa recibido'}</h2>
      <p class="modal-desc">${duplicado?'En la ficha del ramo puedes consultar el estado o ver las ponderaciones disponibles.':
        conIA?'Lo estamos leyendo para proponerte las ponderaciones. Verás el avance en la ficha del ramo.':
        'Verás el avance en la ficha del ramo.'}</p>
    </div>
    <div class="modal-btns"><button type="button" class="btn-confirm" data-programa-volver>Volver al ramo</button></div>
  </div>`;
  caja.querySelector('[data-programa-volver]').addEventListener('click',()=>{
    closeModal();
    document.querySelector('#ramo-programa-pdf [data-programa-vista] button')?.focus({preventScroll:true});
  });
  openModal();
  caja.querySelector('h2').focus({preventScroll:true});
}
// Permiso para que Anthropic lea los programas. La web y Android lo avisan junto
// a «Subir programa»; en iPhone Apple exige pedirlo (norma 5.1.2(i)): se pide una
// vez y queda recordado para esa cuenta hasta que lo apague (Lucas, 1-1-2027).
const CLAVE_PERMISO_IA='gradehub_permiso_ia';
function permisoIARecordado(uid){try{return !!uid&&localStorage.getItem(CLAVE_PERMISO_IA)===uid;}catch(e){return false;}}
function recordarPermisoIA(uid,si){
  try{if(si)localStorage.setItem(CLAVE_PERMISO_IA,uid);else localStorage.removeItem(CLAVE_PERMISO_IA);}catch(e){}
}
// `inicial` ({archivo}): un PDF que ya trajo la app (Docencia Web FEN,
// fen-docencia.js). Se usa solo si el servidor dice que falta el programa.
function abrirProgramaPdf(ramoId,inicial=null){
  const r=S.ramos.find(x=>x.id===ramoId);if(!r||!enAppNativa()||esCuentaProfesor())return;
  if(!supabaseClient||!currentUser){showToast('Inicia sesión para subir el programa.',true);return;}
  const usuario=currentUser.id,cliente=supabaseClient,caja=document.getElementById('modal-content');
  const tenant=r.origen?.tenant||S.tenant,sigla=siglaDeRamo(r,tenant)||'',periodo=periodoReporte(r),seccion=seccionReporte(r);
  const pidePermiso=enAppIOS();
  let archivo=null,meta=null,versionArchivo=0,intentoCanvas=0,estadoCarga={},fotos=[];
  caja.innerHTML=`<form class="programa-pdf-form">
    <h2 class="modal-title">Subir programa</h2>
    <p class="programa-pdf-ramo" data-programa-ramo></p>
    <label class="programa-pdf-elegir" hidden>
      <span class="programa-pdf-sello" aria-hidden="true"></span>
      <span class="programa-pdf-eleccion"><strong data-programa-archivo>Elegir PDF o fotos</strong><small data-programa-archivo-detalle>${detalleElegirPrograma()}</small></span>
      <span class="programa-pdf-cambiar" hidden>Cambiar</span>
      <input type="file" accept="application/pdf,.pdf,image/*" multiple aria-label="Elegir PDF o fotos" disabled>
    </label>
    ${camaraAndroid()?`<label class="btn-cancel programa-pdf-camara" data-programa-camara hidden>Sacar foto de una página<input type="file" accept="image/*" capture="environment"></label>`:''}
    <ul class="programa-fotos" data-programa-fotos aria-label="Páginas del programa" hidden></ul>
    <div class="programa-pdf-progreso" data-programa-progreso>
      ${indicadorProgramaPdf()}
      <p class="programa-pdf-archivo" role="status" aria-live="polite" aria-atomic="true"></p>
    </div>
    <button type="button" class="programa-pdf-boton" data-programa-reintentar hidden>Volver a comprobar</button>
    <div class="programa-pdf-campos" data-programa-opciones-canvas hidden></div>
    <details data-programa-datos><summary>Editar datos del ramo</summary><div class="programa-pdf-campos">
      <label>Universidad<select name="tenant">${Object.entries(TENANTS).filter(([k,t])=>k===tenant||!t.oculto).map(([k,t])=>`<option value="${k}"${k===tenant?' selected':''}>${esc(t.label||t.name)}</option>`).join('')}</select></label>
      <label>Carrera <small>(opcional)</small><input name="carrera" type="text" maxlength="100" value="${esc(r.origen?.carrera||S.carrera||'')}"></label>
      <label>Sigla <small>(si aparece en el programa)</small><input name="sigla" type="text" maxlength="${SIGLA_PROGRAMA_MAX}" value="${esc(sigla)}"></label>
      <label>Ramo<input name="ramo" type="text" maxlength="160" required value="${esc(r.nombre)}"></label>
      <label>Período<input name="periodo" type="text" pattern="[0-9]{4}-[12v]" maxlength="6" required value="${esc(periodo)}" placeholder="Ej. 2026-2"></label>
      <label>Sección <small>(si la sabes)</small><input name="seccion" type="number" min="1" max="999" step="1" value="${seccion??''}"></label>
    </div></details>
    <p class="programa-pdf-error" role="alert"></p>
    <div class="programa-pdf-pie">
      <div class="programa-pdf-privacidad" hidden>
        ${pidePermiso?`<label class="toggle-row">
          <span class="toggle-label">Permitir que Anthropic lea mis programas</span>
          <span class="toggle"><input type="checkbox" name="autorizarIA" role="switch" aria-describedby="programa-pdf-aviso"/></span>
        </label>`:''}
        <p id="programa-pdf-aviso">${pidePermiso?
          'Para proponerte las ponderaciones, el archivo completo se envía a Anthropic (Claude). Nadie del equipo lo revisa. Tu permiso queda guardado para los próximos programas y puedes apagarlo aquí. Si prefieres no compartirlo, puedes armar las ponderaciones a mano.':
          'Al subirlo, el archivo completo se envía a Anthropic (Claude) para proponerte las ponderaciones. Nadie del equipo lo revisa. Si prefieres no compartirlo, puedes armar las ponderaciones a mano.'}</p>
      </div>
      <div class="modal-btns"><button type="button" class="btn-cancel" data-programa-cancelar>Cerrar</button><button type="submit" class="btn-confirm" aria-describedby="programa-pdf-aviso" hidden disabled>Subir programa</button></div>
    </div>
  </form>`;
  const form=caja.querySelector('form'),estado=form.querySelector('.programa-pdf-archivo'),error=form.querySelector('.programa-pdf-error');
  const progreso=form.querySelector('[data-programa-progreso]'),enviar=botonEnvioDe(form);
  const vigente=()=>currentUser?.id===usuario&&form.isConnected&&document.getElementById('modal')?.classList.contains('open');
  const cerrar=form.querySelector('[data-programa-cancelar]');
  cerrar.addEventListener('click',closeModal);
  const input=form.querySelector('.programa-pdf-elegir input'),elegir=input.closest('label'),reintentar=form.querySelector('[data-programa-reintentar]');
  const detalles=form.querySelector('[data-programa-datos]');
  const privacidad=form.querySelector('.programa-pdf-privacidad'),resumen=form.querySelector('[data-programa-ramo]');
  const autorizarIA=form.elements.autorizarIA;
  const permiteIA=()=>!pidePermiso||autorizarIA.checked;
  const restablecerPermisoIA=()=>{
    if(pidePermiso)autorizarIA.checked=permisoIARecordado(usuario);
    privacidad.hidden=true;
  };
  // Sin lectura no hay a quién mandarlo: el equipo no revisa PDFs (Lucas,
  // 14-12-2026). En iPhone subir exige el permiso; sin él se arma a mano.
  autorizarIA?.addEventListener('change',()=>{
    recordarPermisoIA(usuario,autorizarIA.checked);
    if(!form.dataset.enviando&&archivo&&meta&&!enviar.hidden)enviar.disabled=!autorizarIA.checked;
  });
  const nombreArchivo=form.querySelector('[data-programa-archivo]'),detalleArchivo=form.querySelector('[data-programa-archivo-detalle]');
  const cambiar=form.querySelector('.programa-pdf-cambiar'),opcionesCanvas=form.querySelector('[data-programa-opciones-canvas]');
  const sello=form.querySelector('.programa-pdf-sello'),tiraFotos=form.querySelector('[data-programa-fotos]');
  const mostrarArchivo=(nombre,detalle,tipo='')=>{
    nombreArchivo.textContent=nombre||'Elegir PDF o fotos';
    detalleArchivo.textContent=detalle||detalleElegirPrograma();
    cambiar.hidden=!nombre;
    sello.dataset.tipo=tipo;
    if(tipo==='pdf')sello.textContent='PDF';else sello.innerHTML=tipo==='fotos'?ICONO_PROGRAMA_FOTO:ICONO_PROGRAMA_PDF;
    input.setAttribute('aria-label',nombre?'Cambiar PDF o fotos':'Elegir PDF o fotos');
  };
  mostrarArchivo();
  const camara=form.querySelector('[data-programa-camara]');
  camara?.querySelector('input').addEventListener('change',e=>{
    const nuevas=[...(e.target.files||[])];e.target.value='';
    if(nuevas.length&&habilitado)void agregarFotos(nuevas);
  });
  const cuentaFotos=n=>n+' '+(n===1?'foto':'fotos');
  // Una tira con cada página en el orden en que se subirá; se puede quitar una
  // o agregar otra con la cámara sin empezar de nuevo.
  const pintarFotos=paginas=>{
    tiraFotos.hidden=!paginas.length;
    tiraFotos.innerHTML=paginas.map((p,i)=>`<li class="programa-fotos-pagina"><img src="${p.miniatura}" alt="Página ${i+1}"><span class="programa-fotos-numero" aria-hidden="true">${i+1}</span><button type="button" class="programa-fotos-quitar" data-quitar="${i}" aria-label="Quitar página ${i+1}"><svg class="ic" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button></li>`).join('')+
      (paginas.length<PROGRAMA_FOTOS_MAX?`<li class="programa-fotos-agregar"><label><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Agregar página</span><input type="file" accept="image/*" multiple aria-label="Agregar página"></label></li>`:'');
    tiraFotos.querySelectorAll('[data-quitar]').forEach(b=>b.addEventListener('click',()=>{
      fotos.splice(Number(b.dataset.quitar),1);
      if(fotos.length)void prepararArchivo(null,'fotos');else limpiarArchivo();
    }));
    tiraFotos.querySelector('.programa-fotos-agregar input')?.addEventListener('change',e=>{
      const nuevas=[...(e.target.files||[])];if(nuevas.length&&habilitado)void agregarFotos(nuevas);
    });
  };
  const limpiarArchivo=()=>{
    ++versionArchivo;archivo=null;meta=null;fotos=[];input.value='';pintarFotos([]);mostrarArchivo();
    restablecerPermisoIA();
    enviar.hidden=true;enviar.disabled=true;mostrarPaso('aviso');
  };
  const agregarFotos=async nuevas=>{
    const lugar=PROGRAMA_FOTOS_MAX-fotos.length;
    fotos=[...fotos,...nuevas.slice(0,lugar)];
    await prepararArchivo(null,'fotos',nuevas.length>lugar?'Puedes subir hasta '+PROGRAMA_FOTOS_MAX+' fotos por programa.':'');
  };
  const datosFormulario=()=>{
    const datos={ramoId:r.id,...Object.fromEntries(['tenant','carrera','sigla','ramo','periodo'].map(k=>[k,form.elements[k].value.trim()]))};
    datos.sigla=datos.sigla.toUpperCase().replace(/\s/g,'');
    datos.seccion=form.elements.seccion.value===''?null:Number(form.elements.seccion.value);
    return datos;
  };
  const mostrarPaso=(paso,especial='')=>{
    const datos=PASOS_SUBIR_PROGRAMA[paso];
    progreso.dataset.paso=paso;
    progreso.style.setProperty('--programa-avance',datos?.[1]||0);
    estado.textContent=especial||datos?.[0]||'';
  };
  let consulta=0,habilitado=false;
  const camposIdentidad='[name=tenant],[name=sigla],[name=periodo],[name=seccion]';
  const actualizarResumen=()=>{
    const d=datosFormulario();
    resumen.textContent=[d.ramo,d.sigla,d.periodo,d.seccion?'sección '+d.seccion:null].filter(Boolean).join(' · ');
  };
  const mostrarDisponibilidad=previo=>{
    habilitado=previo==='disponible';elegir.hidden=!habilitado;input.disabled=!habilitado;if(camara)camara.hidden=!habilitado;
    if(previo==='falta_seccion')detalles.open=true;
    mostrarPaso('aviso',avisoProgramaCurso(previo));
  };
  const comprobar=async()=>{
    const version=++consulta,datos=datosFormulario();
    ++intentoCanvas;
    opcionesCanvas.hidden=true;opcionesCanvas.replaceChildren();
    archivo=null;meta=null;habilitado=false;input.value='';elegir.hidden=true;input.disabled=true;if(camara)camara.hidden=true;fotos=[];pintarFotos([]);
    restablecerPermisoIA();enviar.hidden=true;enviar.disabled=true;
    mostrarArchivo();actualizarResumen();
    error.textContent='';reintentar.hidden=true;
    if(!/^\d{4}-[12v]$/.test(datos.periodo)||!form.elements.seccion.validity.valid||
      (datos.sigla&&!/^[A-Z0-9_-]{1,40}$/.test(datos.sigla))){
      detalles.open=true;mostrarPaso('aviso','Revisa la sigla, el período y la sección.');return;
    }
    mostrarPaso('buscando');
    try{
      const previo=await consultarProgramaCurso(cliente,datos);
      if(!vigente()||version!==consulta)return;
      mostrarDisponibilidad(previo);
      const traido=inicial&&inicial.archivo;inicial=null;
      if(traido&&previo==='disponible'){void prepararArchivo(traido);return;}
      if(previo==='disponible'||previo==='falta_seccion')void buscarProgramaEnCanvas(datos,previo,version);
    }catch(e){
      if(!vigente()||version!==consulta)return;
      mostrarPaso('aviso',e.message);reintentar.hidden=false;
    }
  };
  form.querySelectorAll(camposIdentidad).forEach(n=>n.addEventListener('change',comprobar));
  form.elements.ramo.addEventListener('change',actualizarResumen);
  reintentar.addEventListener('click',comprobar);
  // origen: '' (PDF del teléfono), 'canvas' o 'fotos' (se arma el PDF con `fotos`).
  const prepararArchivo=async(elegido,origen='',avisoFotos='')=>{
    const version=consulta,revision=++versionArchivo,desdeCanvas=origen==='canvas',deFotos=origen==='fotos';
    const lecturaVigente=()=>vigente()&&version===consulta&&revision===versionArchivo;
    archivo=null;meta=null;enviar.disabled=true;error.textContent='';
    restablecerPermisoIA();
    form.querySelectorAll(camposIdentidad).forEach(n=>n.disabled=true);
    input.disabled=true;
    if(deFotos){mostrarArchivo(cuentaFotos(fotos.length),'Preparando las páginas','fotos');mostrarPaso('fotos');}
    else{
      fotos=[];pintarFotos([]);
      mostrarArchivo(elegido.name,desdeCanvas?'Desde Canvas':'Revisando el archivo','pdf');
      if(!desdeCanvas)mostrarPaso('abriendo');
    }
    try{
      let fallidas=0;
      if(deFotos){
        const hecho=await pdfDeFotosPrograma(fotos);
        if(!lecturaVigente())return;
        fotos=hecho.usadas;fallidas=hecho.fallidas;elegido=hecho.archivo;pintarFotos(hecho.paginas);
      }
      const leido=await validarProgramaPdf(elegido,null,paso=>{if(lecturaVigente()&&!deFotos)mostrarPaso(paso);});
      if(!lecturaVigente())return;
      archivo=elegido;meta=leido;estadoCarga={};
      const paginas=`${meta.paginas} ${meta.paginas===1?'página':'páginas'}`;
      if(deFotos){
        mostrarArchivo(cuentaFotos(fotos.length),'Revisa que cada página se lea bien','fotos');
        mostrarPaso('aviso','');
        error.textContent=avisoFotos||(fallidas?(fallidas===1?'Una foto no se pudo abrir y quedó fuera.':fallidas+' fotos no se pudieron abrir y quedaron fuera.'):'');
      }else{
        mostrarArchivo(elegido.name,desdeCanvas?'Canvas · '+paginas:paginas,'pdf');
        mostrarPaso('aviso',meta.con_texto?'':'Es un escaneo. La lectura puede tardar un poco más.');
      }
      privacidad.hidden=false;
      enviar.hidden=false;enviar.disabled=!permiteIA();enviar.textContent='Subir programa';
    }catch(e){
      if(lecturaVigente()){
        input.value='';fotos=[];pintarFotos([]);mostrarArchivo();mostrarPaso('aviso');
        enviar.hidden=true;
        error.textContent=desdeCanvas?'No pudimos leer ese PDF de Canvas. Elige otro archivo.':e.message;
      }
    }finally{
      if(revision===versionArchivo){
        form.querySelectorAll(camposIdentidad).forEach(n=>n.disabled=false);
        if(version===consulta)input.disabled=!habilitado;
      }
    }
  };
  const buscarProgramaEnCanvas=async(datos,previo,version)=>{
    if(datos.tenant!=='uc'||!datos.sigla||!canvasDisponible())return;
    const plug=pluginCanvas(),intento=++intentoCanvas;
    if(!plug)return;
    const actual=()=>vigente()&&version===consulta&&intento===intentoCanvas;
    const seguirManual=mensaje=>{
      if(actual())mostrarPaso('aviso',habilitado?mensaje:avisoProgramaCurso(previo));
    };
    try{
      const conexion=await plug.estado();
      if(!actual()||!conexion?.conectado||conexion.pdfOriginal!==true)return;
      mostrarPaso('canvas');
      const lista=await plug.get({path:'courses',params:{enrollment_state:'active','include[]':['term'],per_page:50}});
      if(!actual())return;
      const curso=cursoParaPdfProgramaCanvas(lista?.data,datos);
      if(!curso){seguirManual('No encontramos ese ramo en Canvas para este período y sección.');return;}
      if(datos.seccion===null){
        // La sección viene de la matrícula. Vuelve a comprobar la existencia
        // antes de pedir archivos al curso con esta identidad más precisa.
        const resultado=await consultarProgramaCurso(cliente,{...datos,seccion:curso.seccion});
        if(!actual())return;
        form.elements.seccion.value=String(curso.seccion);
        actualizarResumen();
        mostrarDisponibilidad(resultado);
        if(resultado!=='disponible')return;
        if(previo==='falta_seccion')detalles.open=false;
        mostrarPaso('canvas');
      }
      const respuesta=await plug.archivosCurso({curso:curso.id});
      if(!actual())return;
      const candidatos=pdfsProgramaCanvas(respuesta?.data,PROGRAMA_PDF_MAX);
      if(!candidatos.length){seguirManual('No encontramos un PDF del programa en Canvas.');return;}
      let descargando=false;
      const adjuntar=async candidato=>{
        if(!actual()||descargando)return;
        descargando=true;opcionesCanvas.hidden=true;mostrarPaso('descargando');
        try{
          const pdf=await descargarPdfProgramaCanvas(plug,curso,candidato,PROGRAMA_PDF_MAX);
          if(actual())await prepararArchivo(pdf,'canvas');
        }catch{
          seguirManual('No pudimos traer ese PDF de Canvas. Elige otro archivo.');
          if(actual()&&candidatos.length>1){opcionesCanvas.querySelector('select').value='';opcionesCanvas.hidden=false;}
        }finally{descargando=false;}
      };
      if(candidatos.length===1){await adjuntar(candidatos[0]);return;}
      mostrarPaso('aviso','Encontramos varios programas en Canvas. Elige el que corresponde a tu ramo.');
      opcionesCanvas.innerHTML=`<label>Archivos de Canvas<select><option value="">Elige un archivo</option>${
        candidatos.map((a,i)=>`<option value="${i}">${esc(String(a.nombre||'Programa del curso'))}</option>`).join('')}</select></label>`;
      opcionesCanvas.hidden=false;
      opcionesCanvas.querySelector('select').addEventListener('change',e=>{
        const indice=e.target.value;
        if(indice!=='')void adjuntar(candidatos[Number(indice)]);
      });
    }catch{
      seguirManual('No pudimos consultar Canvas. Puedes elegir el PDF desde tu teléfono.');
    }
  };
  input.addEventListener('change',()=>{
    const elegidos=[...(input.files||[])];if(!elegidos.length||!habilitado)return;
    ++intentoCanvas;
    opcionesCanvas.hidden=true;opcionesCanvas.replaceChildren();
    const pdfs=elegidos.filter(esPdfPrograma);
    if(pdfs.length&&elegidos.length>1){limpiarArchivo();error.textContent='Elige un PDF o fotos, no los dos.';return;}
    if(pdfs.length){void prepararArchivo(pdfs[0]);return;}
    if(!elegidos.every(esFotoPrograma)){limpiarArchivo();error.textContent='Elige un PDF o fotos del programa.';return;}
    fotos=[];void agregarFotos(elegidos);
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(enviar.disabled||!archivo||!meta||!permiteIA()||!vigente())return;
    const datos={...datosFormulario(),autorizaIA:permiteIA()};
    ++intentoCanvas;
    form.querySelectorAll('input,select').forEach(n=>n.disabled=true);
    form.dataset.enviando='true';
    enviar.disabled=true;enviar.textContent='Enviando…';error.textContent='';
    try{
      const resultado=await mandarProgramaPdf(archivo,datos,meta,estadoCarga,paso=>{if(vigente())mostrarPaso(paso);});
      if(currentUser?.id!==usuario)return;
      const clave=usuario+':'+r.id;
      programasFichaCache.delete(clave);
      if(currentRamoId===r.id)pintarProgramaPdfRamo(r);
      const conIA=datos.autorizaIA&&!resultado.duplicado&&!!resultado.id;
      if(conIA)void pedirLecturaProgramaPropio(resultado.id).then(()=>{
        programasFichaCache.delete(clave);
        if(currentUser?.id===usuario&&currentRamoId===r.id)pintarProgramaPdfRamo(r);
      });
      if(vigente())mostrarRecepcionProgramaPdf(resultado.duplicado,conIA);
    }catch(e){
      if(vigente()){mostrarPaso('aviso');error.textContent=e.message;enviar.textContent='Reintentar envío';}
    }finally{
      if(!estadoCarga.ruta){
        delete form.dataset.enviando;
        form.querySelectorAll('input,select').forEach(n=>n.disabled=false);
      }
      enviar.disabled=false;
    }
  });
  openModal();void comprobar();
}
// La revisión vive dentro de la bandeja existente, sin alterar los reportes de texto.
// La propuesta vive en el servidor. Aceptarla solo rellena el borrador del editor.
function htmlSugerenciaProgramaPdf(p){
  const evals=(p.evaluaciones||[]).map(e=>`<li>${esc(e.nombre)} · ${esc(String(e.peso))}% (pág. ${esc(String(e.pagina))})</li>`);
  const reglas=(p.reglas||[]).map(e=>`<li>${esc(e.texto)} (pág. ${esc(String(e.pagina))})</li>`);
  const avisos=[...(p.faltantes||[]),...(p.dudas||[])].map(t=>`<li>${esc(t)}</li>`);
  const detalles=(p.detalles||[]).map(t=>`<li>${esc(t)}</li>`);
  return (avisos.length?'<h4>Datos por confirmar</h4><ul>'+avisos.join('')+'</ul>':'')
    +(evals.length?'<h4>Evaluaciones del programa</h4><ul>'+evals.join('')+'</ul>':'')
    +(reglas.length?'<h4>Reglas para revisar</h4><ul>'+reglas.join('')+'</ul>':'')
    +(detalles.length?'<h4>Detalles que no cambian los porcentajes</h4><ul>'+detalles.join('')+'</ul>':'');
}
function cargarVistaProgramaPdf(caja,r,programa,vigente,actualizar,conFoco=false){
  const tenant=r.origen?.tenant||S.tenant,sigla=siglaDeRamo(r,tenant)||programa?.sigla,periodo=periodoReporte(r);
  const seccion=seccionReporte(r)??(programa?.periodo===periodo?programa.seccion:null);
  const datos={tenant,sigla,periodo,seccion};
  const botonSubir=caja.querySelector('.programa-pdf-boton'),estado=caja.querySelector('.programa-pdf-estado');
  const vista=caja.querySelector('[data-programa-vista]');
  let timer=null,consultando=false,enfocado=null,sinPedir=false;
  // La acción principal va primero en la vista; sin ella queda «Actualizar estado».
  const enfocar=()=>{enfocado=vista.querySelector('button')||botonSubir;enfocado.focus({preventScroll:true});};

  // Un ramo sin sigla (U sin catálogo) se consulta por el propio envío.
  const pedirVista=()=>sigla?supabaseClient.rpc('programa_ia_vista',datosProgramaCurso(datos)):
    supabaseClient.rpc('programa_ia_vista_envio',{p_id:programa.id});
  const consultar=async(turnos=10)=>{
    clearTimeout(timer);
    if(!vigente()||(!sigla&&!programa?.id)||consultando)return;
    consultando=true;
    try{
      const {data,error}=await pedirVista();
      if(!vigente())return;
      if(error){mostrarFallo();return;}
      // Envío propio sin lectura: se pide una vez (sin autorización, el
      // servidor responde sin leer y la persona lo arma a mano).
      if(!data?.estado&&programa?.estado==='pendiente'&&programa.id&&!lecturasProgramaPedidas.has(programa.id)){
        if(sinPedir){mostrarFallo();return;}
        mostrar({estado:'procesando'});
        consultando=false;
        await pedirLecturaProgramaPropio(programa.id);
        sinPedir=!lecturasProgramaPedidas.has(programa.id);
        if(vigente())void consultar(turnos);
        return;
      }
      // Tras «Actualizar estado», la primera lectura puede cambiar el botón: el
      // foco pasa al nuevo si seguía ahí. Las consultas automáticas no lo mueven.
      const seguia=enfocado&&document.activeElement===enfocado;
      mostrar(data);
      if(seguia)enfocar();
      enfocado=null;
      if(data?.estado==='procesando'&&turnos>0&&document.visibilityState!=='hidden'&&caja.closest('.screen.active')){
        timer=setTimeout(()=>{if(document.visibilityState!=='hidden'&&caja.closest('.screen.active'))void consultar(turnos-1);},6000);
      }else if(data?.estado==='procesando'&&turnos<=0)
        caja.querySelector('.programa-pdf-estado').textContent='Está tardando más de lo normal. Puedes seguir usando la app y tocar «Actualizar estado» en unos minutos.';
    }catch{if(vigente())mostrarFallo();}
    finally{consultando=false;}
  };

  // Antes la tarjeta seguía diciendo «Leyendo tu programa» aunque la consulta
  // hubiera fallado. Con algo ya mostrado (las ponderaciones, un motivo) no se toca.
  const mostrarFallo=()=>{
    if(vista.dataset.fasePrograma!=='leyendo')return;
    ponerTarjetaProgramaPdf(caja,'No pudimos ver cómo va la lectura','Tu programa está guardado. Revisa tu conexión y toca «Actualizar estado».');
    const icono=caja.querySelector('.programa-pdf-icono');
    if(icono)icono.innerHTML=ICONO_PROGRAMA_PDF;
  };
  const mostrar=data=>{
    const fase=data?.estado;
    if(data?.propuesta){
      ponerTarjetaProgramaPdf(caja,'Ponderaciones listas','Revísalas antes de usarlas en tu ramo.');
      botonSubir.hidden=true;delete vista.dataset.fasePrograma;
      vista.innerHTML='<button type="button" class="programa-pdf-boton programa-pdf-principal">Revisar ponderaciones</button>';
      vista.querySelector('button').addEventListener('click',()=>abrirSugerenciaProgramaPdf(r,data.propuesta,vigente,programa?.id));
      return;
    }
    if(!fase&&programa?.estado!=='pendiente')return;
    botonSubir.hidden=true;
    // Una extracción sin propuesta puede seguir en revisión tras el descarte.
    // La ficha conserva el resultado y el motivo de la revisión manual.
    if(['publicado','descartado'].includes(programa?.estado))return;
    // Nadie del equipo revisa PDFs (Lucas, 14-12-2026): si la lectura no
    // resultó, la persona arma las ponderaciones con el programa a la vista.
    const manual=fase==='revision'||(!fase&&!!programa?.id&&lecturasProgramaPedidas.has(programa.id));
    const leyendo=fase==='procesando'||(!fase&&!manual);
    if(leyendo)ponerTarjetaProgramaPdf(caja,'Leyendo tu programa','Buscando las ponderaciones. Suele tardar menos de un minuto.');
    else if(fase==='pendiente')ponerTarjetaProgramaPdf(caja,'Otra persona ya subió este programa','Cuando guarde sus ponderaciones te aparecerán como sugerencia. También puedes armarlas tú.');
    else ponerTarjetaProgramaPdf(caja,'No pudimos leerlo solo','Arma las ponderaciones con el programa a la vista. Son un par de minutos.');
    const vistaActual=manual?'manual':leyendo?'leyendo':fase;
    if(vista.dataset.fasePrograma===vistaActual)return;
    vista.dataset.fasePrograma=vistaActual;
    // Mientras se lee, la hoja animada ocupa el lugar del ícono: así el estado y su
    // título quedan juntos y el botón conserva todo el ancho.
    const icono=caja.querySelector('.programa-pdf-icono');
    if(icono)icono.innerHTML=leyendo?indicadorProgramaPdf(true):ICONO_PROGRAMA_PDF;
    if(manual||fase==='pendiente'){
      vista.innerHTML='<button type="button" class="programa-pdf-boton programa-pdf-principal">Armar ponderaciones</button>';
      vista.querySelector('button').addEventListener('click',()=>{if(vigente())openPautaManualModal();});
      vista.insertAdjacentHTML('beforeend','<button type="button" class="programa-pdf-boton programa-pdf-actualizar">Actualizar estado</button>');
    }else vista.innerHTML='<button type="button" class="programa-pdf-boton programa-pdf-actualizar">Actualizar estado</button>';
    const botonActualizar=vista.querySelector('.programa-pdf-actualizar');
    botonActualizar.addEventListener('click',()=>actualizar(botonActualizar));
  };

  mostrar(null);
  if(conFoco)enfocar();
  void consultar();
}
function abrirSugerenciaProgramaPdf(r,propuesta,vigente,envio=null){
  if(!vigente()||currentRamoId!==r.id)return;
  registrarUsoProgramaPdf(envio,'vista');
  const caja=document.getElementById('modal-content');
  // Los pesos por IA siempre son una propuesta. Las reglas citadas se revisan en el programa.
  caja.innerHTML=`<div class="modal-title">Ponderaciones del programa</div>
    <p class="modal-desc">${(propuesta.dudas?.length||propuesta.faltantes?.length)?'La lectura dejó datos por confirmar. Compáralos con tu programa antes de guardar.':'Revisa la sugerencia y sus páginas antes de usarla.'}</p>
    <div class="programa-pdf-propuesta">${htmlSugerenciaProgramaPdf(propuesta)}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pdf-cerrar>Cerrar</button>
    ${propuesta.evaluaciones?.length?'<button type="button" class="btn-confirm" data-pdf-usar>Revisar en el editor</button>':''}</div>`;
  caja.querySelector('[data-pdf-cerrar]').addEventListener('click',closeModal);
  caja.querySelector('[data-pdf-usar]')?.addEventListener('click',()=>{
    if(!vigente()||currentRamoId!==r.id)return;
    openPautaManualModal();
    pautaDraft=filasProgramaParaEditor(propuesta.evaluaciones,pautaDraft,r);
    if(envio){
      registrarUsoProgramaPdf(envio,'editor');
      programaPdfEnEditor={id:envio,ramoId:r.id,firma:firmaPonderacionesPdf(propuesta.evaluaciones)};
    }
    renderPautaManualModal();
  });
  openModal();
}
// Sin PDFs (incluido SQL todavía ausente), conserva la RPC de borrado anterior.
async function borrarProgramasAntesDeCuenta(){
  const previo=await supabaseClient.rpc('programas_cuenta_tiene_archivos');
  if(previo.error){
    if(['42883','PGRST202'].includes(previo.error.code))return false;
    throw Object.assign(Error('No pudimos revisar tus programas'),{cause:previo.error});
  }
  if(previo.data!==true)return false;
  const sesion=await supabaseClient.auth.getSession(),token=sesion.data?.session?.access_token;
  if(!token)throw Error('Sin sesión');
  const origen=typeof enAppNativa==='function'&&enAppNativa()?'https://gradehub.cl':'';
  const r=await fetchConPlazo(origen+'/cuenta-programas',{method:'POST',headers:{Authorization:'Bearer '+token}},60000);
  if(!r.ok)throw Error('No se completó el borrado de programas');
  return true;
}
