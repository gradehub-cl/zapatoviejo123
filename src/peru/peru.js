// Lo propio de Perú: palabras, feriados, hora de Lima y nombres de evaluación.
// Se prende solo con una universidad peruana (ajustarPais, src/app/identidad.js).
// En la web va en su propio archivo; acá viene dentro de app.js.
//
// Las palabras se cambian al pintar, no en cada pantalla: la app dice «ramo»
// miles de veces y un texto nuevo no tendría que acordarse de Perú. Nada de lo
// que se guarda, se calcula ni se manda a la nube cambia.

// Feriados nacionales 2027 (D. Leg. 713 y sus modificaciones; El Comercio y El
// Peruano, dic-2026). Hay un proyecto de ley del 17-12-2026 que movería seis al
// lunes: si se aprueba, se corrige acá
// y en functions/mcp/[[ruta]].js.
const FERIADOS_PERU={
  '2027-01-01':'Año Nuevo',
  '2027-03-25':'Jueves Santo',
  '2027-03-26':'Viernes Santo',
  '2027-05-01':'Día del Trabajo',
  '2027-06-07':'Batalla de Arica y Día de la Bandera',
  '2027-06-29':'San Pedro y San Pablo',
  '2027-07-23':'Día de la Fuerza Aérea del Perú',
  '2027-07-28':'Fiestas Patrias',
  '2027-07-29':'Fiestas Patrias',
  '2027-08-06':'Batalla de Junín',
  '2027-08-30':'Santa Rosa de Lima',
  '2027-10-08':'Combate de Angamos',
  '2027-11-01':'Día de Todos los Santos',
  '2027-12-08':'Inmaculada Concepción',
  '2027-12-09':'Batalla de Ayacucho',
  '2027-12-25':'Navidad'
};
const HORA_PERU={zona:'America/Lima',formato:new Intl.DateTimeFormat('en-CA',{...FORMATO_HORARIO_CHILE.resolvedOptions(),timeZone:'America/Lima'})};
// «Práctica calificada», «Examen parcial» y «Examen final» son los nombres de
// los reglamentos de PUCP, UPC y UTP.
const EVALUACIONES_PERU={ejemplo:'Práctica calificada',nombres:['Práctica calificada 1','Práctica calificada 2','Práctica calificada 3','Examen parcial','Examen final','Trabajo final','Control de lectura','Participación']};
Object.entries(TENANTS).forEach(([id,t])=>{if(t.pais==='pe')VOCABULARIO_EVALUACION_POR_TENANT[id]??=EVALUACIONES_PERU;});

// Mismo género en los dos lados, para no tener que tocar artículos ni
// adjetivos. «Malla» se queda: en Perú también se dice malla curricular.
const PALABRAS_PERU={'toma de ramos':'matrícula','tomas de ramos':'matrículas',ramo:'curso',ramos:'cursos',programa:'sílabo',programas:'sílabos',semestre:'ciclo',semestres:'ciclos'};
const PATRON_PERU=/(^|[^\p{L}\p{N}_])(tomas? de ramos|ramos?|programas?|semestres?)(?![\p{L}\p{N}_])/giu;
// Lo que escribió la persona no se toca: «Semestre en el extranjero» es el
// nombre de su curso.
function textosPropiosPeru(){
  const textos=new Set(),suma=t=>{if(typeof t==='string'&&t.trim().length>3&&(PATRON_PERU.lastIndex=0,PATRON_PERU.test(t)))textos.add(t.trim());};
  const deRamo=r=>{if(!r)return;suma(r.nombre);(r.categorias||[]).forEach(c=>{suma(c&&c.nombre);(c&&c.notas||[]).forEach(n=>suma(n&&(n.nombre||n.label)));});};
  (S.ramos||[]).forEach(deRamo);(S.historial||[]).forEach(h=>(h&&h.ramos||[]).forEach(deRamo));
  [S.userName,S.apellido,S.carrera].forEach(suma);
  return [...textos].sort((a,b)=>b.length-a.length);
}
function palabrasPeru(texto,propios=[]){
  const original=String(texto);
  if(!/ramo|programa|semestre|Sem\. |\d,\d|^,\d/i.test(original))return original;
  const guardados=[];
  let t=original;
  for(const p of propios)if(t.includes(p))t=t.split(p).join('\u0001'+(guardados.push(p)-1)+'\u0002');
  t=t.replace(PATRON_PERU,(todo,antes,palabra,pos)=>{
    // «Ramos» también es apellido: con otro nombre al lado, es una persona.
    if(palabra==='Ramos'){
      const previo=t.slice(0,pos+antes.length),sigue=t.slice(pos+todo.length);
      if(/\p{Lu}(?:\p{L}+|\.) $/u.test(previo)||/^(?:,)? \p{Lu}/u.test(sigue))return todo;
    }
    const nueva=PALABRAS_PERU[palabra.toLowerCase()];
    return antes+(palabra===palabra.toUpperCase()?nueva.toUpperCase():/^\p{Lu}/u.test(palabra)?nueva[0].toUpperCase()+nueva.slice(1):nueva);
  }).replace(/(^|[^\p{L}])Sem\. (?=\d)/gu,'$1Ciclo ');
  // En Perú el decimal va con punto: 14.33.
  t=t.replace(/(^|[^\d,.\u0001])(\d{1,3}),(\d{1,2})(?!\d|,\d)/g,'$1$2.$3').replace(/^,(\d{1,2})$/,'.$1');
  return t.replace(/\u0001(\d+)\u0002/g,(_,i)=>guardados[i]);
}

// Lo que no pasa por la pantalla: avisos del teléfono, widgets, imágenes y lo
// que se comparte o copia. Un enlace o un código de una palabra va tal cual.
function textoPeru(texto){
  if(typeof texto!=='string'||!/\s/.test(texto.trim())&&!/^[\d.,]+%?$/.test(texto)&&!/^(ramos?|programas?|semestres?)$/i.test(texto))return texto;
  const propios=textosPropiosPeru();
  return texto.split(/(\S+:\/\/\S+)/).map((t,i)=>i%2?t:palabrasPeru(t,propios)).join('');
}
// Cada salida se envuelve una vez y vuelve a como estaba al dejar Perú.
let _salidasPeru=[];
function _envolverPeru(objeto,metodo,cambiar){
  if(!objeto||typeof objeto[metodo]!=='function')return;
  const antes=objeto[metodo],propio=Object.prototype.hasOwnProperty.call(objeto,metodo);
  try{objeto[metodo]=function(...a){a[0]=cambiar(a[0]);return antes.apply(this,a);};}catch(e){return;}
  _salidasPeru.push(()=>{if(propio)objeto[metodo]=antes;else delete objeto[metodo];});
}
function _salidasDePeru(si){
  _salidasPeru.splice(0).forEach(f=>f());
  globalThis.GH_TEXTO_PAIS=si?textoPeru:null;
  if(si){
    const lienzo=typeof CanvasRenderingContext2D!=='undefined'&&CanvasRenderingContext2D.prototype;
    ['fillText','strokeText','measureText'].forEach(m=>_envolverPeru(lienzo,m,textoPeru));
    if(typeof navigator!=='undefined'){
      _envolverPeru(navigator,'share',d=>d&&{...d,...(d.title&&{title:textoPeru(d.title)}),...(d.text&&{text:textoPeru(d.text)})});
      _envolverPeru(navigator.clipboard,'writeText',textoPeru);
    }
  }
  // Los avisos y widgets que ya estaban puestos se rehacen con las palabras nuevas.
  if(S.onboardingDone){
    if(typeof publicarResumenWidgets==='function')publicarResumenWidgets();
    if(typeof programarAvisosTomas==='function')void programarAvisosTomas();
  }
}

const ATRIBUTOS_PERU=['aria-label','placeholder','title','alt','aria-valuetext','aria-roledescription'];
let _observadorPeru=null;
const _cambiadosPeru=new Map();
function _anotarPeru(nodo,clave,antes,despues){
  const m=_cambiadosPeru.get(nodo)||{};m[clave]={antes,despues};_cambiadosPeru.set(nodo,m);
}
function _textoPeru(nodo,propios){
  const padre=nodo.parentElement;
  if(padre&&padre.closest('script,style,textarea,[contenteditable="true"],[data-texto-propio]'))return;
  const antes=nodo.nodeValue,despues=palabrasPeru(antes,propios);
  if(antes!==despues){nodo.nodeValue=despues;_anotarPeru(nodo,'',antes,despues);}
}
function _atributosPeru(el,propios){
  for(const a of ATRIBUTOS_PERU){
    const antes=el.getAttribute&&el.getAttribute(a);if(!antes)continue;
    const despues=palabrasPeru(antes,propios);
    if(antes!==despues){el.setAttribute(a,despues);_anotarPeru(el,a,antes,despues);}
  }
}
function _recorrerPeru(raiz,propios){
  if(raiz.nodeType===3){_textoPeru(raiz,propios);return;}
  if(raiz.nodeType!==1)return;
  _atributosPeru(raiz,propios);
  const paso=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  while(paso.nextNode()){const n=paso.currentNode;n.nodeType===3?_textoPeru(n,propios):_atributosPeru(n,propios);}
}
function activarPeru(si){
  globalThis.GH_HORA_PAIS=si?HORA_PERU:null;
  if(!si){
    if(!_observadorPeru)return;
    _observadorPeru.disconnect();_observadorPeru=null;
    // Los textos fijos del HTML no se vuelven a pintar: se devuelven.
    _cambiadosPeru.forEach((m,nodo)=>Object.entries(m).forEach(([a,{antes,despues}])=>{
      if(!a){if(nodo.nodeValue===despues)nodo.nodeValue=antes;}
      else if(nodo.getAttribute(a)===despues)nodo.setAttribute(a,antes);
    }));
    _cambiadosPeru.clear();_salidasDePeru(false);return;
  }
  if(_observadorPeru)return;
  _salidasDePeru(true);
  _recorrerPeru(document.body,textosPropiosPeru());
  _observadorPeru=new MutationObserver(cambios=>{
    const propios=textosPropiosPeru();
    for(const c of cambios){
      if(c.type==='childList')c.addedNodes.forEach(n=>{if(n.isConnected)_recorrerPeru(n,propios);});
      else if(c.type==='characterData')_textoPeru(c.target,propios);
      else _atributosPeru(c.target,propios);
    }
    // Lo que ya salió de la pantalla no se guarda.
    if(_cambiadosPeru.size>3000)for(const n of _cambiadosPeru.keys())if(!n.isConnected)_cambiadosPeru.delete(n);
  });
  _observadorPeru.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATRIBUTOS_PERU});
}
