// Acciones declarativas: reemplazan onclick="…" y compañía para que algún día
// la CSP pueda quitar 'unsafe-inline' de script-src (mejora 24 del informe web).
//
//   <button data-accion="showTab" data-args='["home"]'>
//   <input data-al-escribir="checkOb">            (evento input)
//   <input data-al-cambiar="checkOb">             (evento change)
//   <input data-al-enter="submitAuth">            (tecla Enter)
//   <div data-accion="closeConfirm" data-solo-fondo>  (solo si el clic cae en el propio div)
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
const GH_ACCIONES_EVENTOS={click:'accion',input:'alEscribir',change:'alCambiar',keydown:'alEnter'};

function funcionDeAccion(nombre){
  if(typeof nombre!=='string'||!/^[A-Za-z_$][\w$]*$/.test(nombre))return null;
  const fn=typeof globalThis!=='undefined'?globalThis[nombre]:undefined;
  if(typeof fn!=='function')return null;
  try{if(/\[native code\]/.test(Function.prototype.toString.call(fn)))return null;}catch(e){return null;}
  return fn;
}

function argumentosDeAccion(el,evento){
  const crudo=el.getAttribute('data-args');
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
  const el=objetivo.closest('['+atributo+']');
  if(!el)return;
  if(el.hasAttribute('data-solo-fondo')&&objetivo!==el)return;
  const fn=funcionDeAccion(el.getAttribute(atributo));
  const args=fn&&argumentosDeAccion(el,evento);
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
function recargarPagina(){location.reload();}
function seleccionarTexto(el){if(el&&typeof el.select==='function')el.select();}

// Safari de iOS solo dispara click en un div (un fondo, un overlay) si él o un
// ancestro bajo body tiene su propio oyente de click; uno en document no basta.
// Por eso los elementos con data-accion que no son botones ni enlaces reciben
// un oyente vacío, como antes lo hacía el onclick en línea.
function marcarAccionesClicables(raiz){
  if(!raiz||typeof raiz.querySelectorAll!=='function')return;
  raiz.querySelectorAll('[data-accion]').forEach(el=>{
    if(el._ghClicable||/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL)$/.test(el.tagName))return;
    el._ghClicable=true;
    el.addEventListener('click',()=>{});
  });
}

if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  Object.keys(GH_ACCIONES_EVENTOS).forEach(tipo=>document.addEventListener(tipo,ejecutarAccionDeclarada));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>marcarAccionesClicables(document));
  else marcarAccionesClicables(document);
}
