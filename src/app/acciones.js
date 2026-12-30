// Object.hasOwn llegó en Safari 15.4 / Chrome 93. Un WebView más viejo lanza
// «Object.hasOwn is not a function» (errores_app, 22-12-2026). Va al inicio de
// app.js porque todo lo que la usa corre después.
if(typeof Object.hasOwn!=='function'){
  Object.defineProperty(Object,'hasOwn',{value:(o,k)=>Object.prototype.hasOwnProperty.call(Object(o),k),configurable:true,writable:true});
}
// Acciones declarativas: reemplazan onclick="…" y compañía para que algún día
// la CSP pueda quitar 'unsafe-inline' de script-src (mejora 24 del informe web).
//
//   <button data-accion="showTab" data-args='["home"]'>
//   <input data-al-escribir="checkOb">            (evento input)
//   <input data-al-cambiar="checkOb">             (evento change)
//   <input data-al-enter="submitAuth">            (tecla Enter)
//   <div data-accion="closeConfirm" data-solo-fondo>  (solo si el clic cae en el propio div)
//   <input data-al-enfocar="…"> / data-al-salir      (focusin / focusout)
//   <form data-al-enviar="…">                       (submit; la función decide si llama preventDefault)
//   <details data-al-abrir="…">                     (toggle, al abrir o cerrar)
//   <div data-al-tocar="…"> / data-al-soltar         (touchstart / touchend, pasivos)
//   <div data-detener>                              (corta el clic: ni sus ancestros ni otros oyentes de document)
//   <input data-al-escribir="a" data-args-al-escribir='[1]' data-al-enter="b" data-args-al-enter='["$evento"]'>
//                                                   (dos eventos en un elemento: argumentos de cada uno aparte)
//
// En strings de JS con valores que cambian, argsAccion (junto a esc, en
// estado-y-notas.js) arma el atributo ya escapado:
//   `<button data-accion="openRamo" data-args="${argsAccion(r.id)}">`
//
// data-args es un arreglo JSON. Valores especiales: "$this" (el elemento),
// "$valor" (su value), "$marcado" (su checked), "$evento" y "$fn:nombre" (una función global por nombre).
// Solo se llaman funciones globales escritas en GradeHub: nunca una nativa como
// eval, fetch o alert, aunque alguien logre inyectar un atributo.
//
// Escucha en document durante el burbujeo y se registra primero en app.js, así
// corre en el mismo orden que un onclick: después de quien corte la propagación
// en captura (p. ej. el clic que sigue a un arrastre en la barra de pestañas) y
// antes que los demás oyentes de document.
const GH_ACCIONES_EVENTOS={click:'accion',input:'alEscribir',change:'alCambiar',keydown:'alEnter',
  focusin:'alEnfocar',focusout:'alSalir',submit:'alEnviar',toggle:'alAbrir',touchstart:'alTocar',touchend:'alSoltar'};
// toggle no burbujea: se escucha en captura. Los toques, pasivos, para no frenar el scroll.
const GH_ACCIONES_OPCIONES={toggle:true,touchstart:{passive:true},touchend:{passive:true}};


function funcionDeAccion(nombre){
  if(typeof nombre!=='string'||!/^[A-Za-z_$][\w$]*$/.test(nombre))return null;
  const fn=typeof globalThis!=='undefined'?globalThis[nombre]:undefined;
  if(typeof fn!=='function')return null;
  try{if(/\[native code\]/.test(Function.prototype.toString.call(fn)))return null;}catch(e){return null;}
  return fn;
}

// Un elemento con dos eventos (escribir y Enter, por ejemplo) lleva los
// argumentos de cada uno aparte: data-args-al-enter="…". Si no, data-args.
function argumentosDeAccion(el,evento,atributo){
  const propio=atributo?el.getAttribute(atributo.replace(/^data-/,'data-args-')):null;
  const crudo=propio!=null?propio:el.getAttribute('data-args');
  if(!crudo)return [];
  let lista;
  try{lista=JSON.parse(crudo);}catch(e){return null;}
  if(!Array.isArray(lista))return null;
  const args=[];
  for(const v of lista){
    if(v==='$this')args.push(el);
    else if(v==='$valor')args.push(el.value);
    else if(v==='$marcado')args.push(!!el.checked);
    else if(v==='$evento')args.push(evento);
    else if(typeof v==='string'&&v.startsWith('$fn:')){
      const fn=funcionDeAccion(v.slice(4));
      if(!fn)return null;
      args.push(fn);
    }else args.push(v);
  }
  return args;
}

function ejecutarAccionDeclarada(evento){
  const clave=GH_ACCIONES_EVENTOS[evento.type];
  if(!clave)return;
  if(evento.type==='keydown'&&(evento.key!=='Enter'||evento.isComposing))return;
  const objetivo=evento.target;
  if(!objetivo||typeof objetivo.closest!=='function')return;
  const atributo='data-'+clave.replace(/[A-Z]/g,m=>'-'+m.toLowerCase());
  const corte=evento.type==='click'?',[data-detener]':'';
  const el=objetivo.closest('['+atributo+']'+corte);
  if(!el)return;
  if(corte&&el.hasAttribute('data-detener'))evento.stopPropagation();
  if(!el.hasAttribute(atributo))return;
  if(el.hasAttribute('data-solo-fondo')&&objetivo!==el)return;
  const fn=funcionDeAccion(el.getAttribute(atributo));
  const args=fn&&argumentosDeAccion(el,evento,atributo);
  if(!fn||!args){
    if(typeof console!=='undefined')console.warn('[acciones] no se pudo ejecutar',el.getAttribute(atributo));
    return;
  }
  fn.apply(el,args);
}

// Pequeñas ayudas para lo que antes era código suelto dentro del atributo.
function enfocarCampo(id){
  const el=document.getElementById(id);
  if(el&&typeof el.focus==='function')el.focus();
}
function habilitarSiHayTexto(id,campo){
  const el=document.getElementById(id);
  if(el)el.disabled=!(campo&&String(campo.value||'').trim());
}
function mostrarSiMarcado(id,casilla){
  const el=document.getElementById(id);
  if(el)el.hidden=!(casilla&&casilla.checked);
}
function copiarValorACampo(id,valor){
  const el=document.getElementById(id);
  if(el)el.value=valor;
}
function recargarPagina(){location.reload();}
function seleccionarTexto(el){if(el&&typeof el.select==='function')el.select();}

// Safari de iOS solo dispara click en un div (un fondo, un overlay) si él o un
// ancestro bajo body tiene su propio oyente de click; uno en document no basta.
// Por eso los elementos con data-accion que no son botones ni enlaces reciben
// un oyente vacío, como antes lo hacía el onclick en línea.
function marcarAccionClicable(el){
  if(el._ghClicable||/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL)$/.test(el.tagName))return;
  el._ghClicable=true;
  el.addEventListener('click',()=>{});
}
function marcarAccionesClicables(raiz){
  if(!raiz||typeof raiz.querySelectorAll!=='function')return;
  if(typeof raiz.matches==='function'&&raiz.matches('[data-accion]'))marcarAccionClicable(raiz);
  raiz.querySelectorAll('[data-accion]').forEach(marcarAccionClicable);
}

if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  Object.keys(GH_ACCIONES_EVENTOS).forEach(tipo=>document.addEventListener(tipo,ejecutarAccionDeclarada,GH_ACCIONES_OPCIONES[tipo]||false));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>marcarAccionesClicables(document));
  else marcarAccionesClicables(document);
  // Las pantallas que se pintan después (innerHTML) también necesitan su oyente.
  if(typeof MutationObserver==='function'&&document.documentElement){
    new MutationObserver(cambios=>{
      for(const c of cambios)for(const n of c.addedNodes)if(n.nodeType===1)marcarAccionesClicables(n);
    }).observe(document.documentElement,{childList:true,subtree:true});
  }
}
