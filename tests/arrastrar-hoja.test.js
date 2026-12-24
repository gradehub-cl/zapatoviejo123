// En iPhone la hoja se cierra bajándola desde la barra de arriba, y solo desde
// ahí. Con algo escrito nunca se cierra (Lucas, 2026-12-24).
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const fuente=fs.readFileSync(__dirname+'/../src/app/hojas-modales.js','utf8');
const f=fuente.match(/function prepararArrastreDeHoja\(\)\{[\s\S]*?\n\}\n/)[0];
function arnes({ios=true,confirma=false,cerrar=true}={}){
  const doc={},hs={},cerrados=[];let observar;
  const equis={click:()=>cerrados.push('x')};
  const hoja={style:{},offsetHeight:800,addEventListener:(n,h)=>hs[n]=h,querySelector:s=>s==='.hoja-confirmar'?(confirma?{}:null):s==='.hoja-barra .hoja-cerrar'?(cerrar?equis:null):null};
  const ov={abierta:true,querySelector:()=>hoja,classList:{contains:()=>ov.abierta}};
  const conf={classList:{contains:()=>conf.abierta},abierta:false};
  const ctx={enAppIOS:()=>ios,window:{matchMedia:()=>({matches:true})},MutationObserver:class{constructor(h){observar=h}observe(){}},pedirCerrarModal:()=>cerrados.push('pedir'),
    document:{getElementById:id=>id==='modal'?ov:id==='confirm-overlay'?conf:null,addEventListener:(n,h)=>doc[n]=h,removeEventListener:n=>delete doc[n]}};
  vm.runInNewContext(f+';prepararArrastreDeHoja()',ctx);
  let t=0;
  const en=(...sel)=>({type:'text',closest:s=>sel.some(x=>s.split(',').includes(x))?{}:null});
  const arrastrar=(pasos,{desde=en('.hoja-barra'),ms=100,espera=0,fin='touchend'}={})=>{
    let frenado=0;const e=(x,y)=>({touches:[{clientX:x,clientY:y}],target:desde,timeStamp:t,cancelable:true,preventDefault(){frenado++}});
    hs.touchstart(e(200,100));let max='';
    for(const [dx,dy]of pasos){t+=ms;if(doc.touchmove)doc.touchmove(e(200+dx,100+dy));max=hoja.style.transform||max;}
    t+=espera;if(doc[fin])doc[fin]({type:fin,timeStamp:t});
    return {frenado,max};
  };
  return {hs,doc,ov,conf,hoja,cerrados,arrastrar,en,cambio:()=>observar()};
}
const largo=[[0,20],[0,150],[0,320]],corto=[[0,20],[0,60]];
let a=arnes();a.arrastrar(largo);
assert.deepEqual(a.cerrados,['x'],'bajarla más de un tercio la cierra con su misma X');
assert.deepEqual([a.hoja.style.transform,a.hoja.style.transition],['',''],'y deja la salida a la transición de siempre');
a=arnes({cerrar:false});a.arrastrar(largo);assert.deepEqual(a.cerrados,['pedir'],'con «volver» en la barra, pide cerrar como Escape');
a=arnes();a.arrastrar(corto);assert.deepEqual(a.cerrados,[],'un tirón corto y lento vuelve');assert.equal(a.hoja.style.transform,'');
a=arnes();a.arrastrar([[0,10],[0,40],[0,90]],{ms:16});assert.deepEqual(a.cerrados,['x'],'un tirón rápido cierra');
a=arnes();a.arrastrar([[0,10],[0,40],[0,90]],{ms:16,espera:300});assert.deepEqual(a.cerrados,[],'si el dedo se detuvo, la velocidad no cuenta');
a=arnes();a.arrastrar(largo,{fin:'touchcancel'});assert.deepEqual(a.cerrados,[],'una llamada que interrumpe no cierra');
a=arnes();const lista=a.arrastrar(largo,{desde:a.en('.lista')});assert.deepEqual([a.cerrados,lista.frenado],[[],0],'recorrer el contenido no la mueve');
a=arnes();a.arrastrar([[60,20],[200,300]]);assert.deepEqual(a.cerrados,[],'un gesto de lado no es bajarla');
a=arnes();const toque=a.arrastrar([[1,3]]);assert.equal(toque.frenado,0,'tocar un botón de la barra sigue siendo un toque');assert.deepEqual(a.cerrados,[]);
// Lo que no se puede romper: nada escrito se pierde por un arrastre.
for(const evento of['input','change']){
  a=arnes();a.hs[evento]({target:{type:'text'}});const r=a.arrastrar(largo);
  assert.deepEqual(a.cerrados,[],'con algo escrito no se cierra ('+evento+')');assert.equal(r.max,'translateY(28px)','cede un poco y vuelve');
  a.ov.abierta=false;a.cambio();a.ov.abierta=true;a.arrastrar(largo);assert.deepEqual(a.cerrados,['x'],'la próxima hoja parte limpia');
}
a=arnes();a.hs.input({target:{type:'search'}});a.arrastrar(largo);assert.deepEqual(a.cerrados,['x'],'buscar no es escribir algo que se guarde');
a=arnes({confirma:true});a.hs.click({target:a.en('button')});a.arrastrar(largo);assert.deepEqual(a.cerrados,[],'un «+» en una hoja que se guarda cuenta como cambio');
a=arnes();a.conf.abierta=true;a.arrastrar(largo);assert.deepEqual(a.cerrados,[],'con una pregunta encima, la hoja no se mueve');
assert.deepEqual(Object.keys(arnes({ios:false}).hs),[],'en la web y en Android no hay gesto');
console.log('PASS arrastrar la hoja desde la barra: cierra, vuelve y nunca con algo escrito.');
