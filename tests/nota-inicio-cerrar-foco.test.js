// Cerrar la pregunta de la nota o las notas de Canvas en Inicio no puede dejar el
// foco en un botón que ya no está. Fuente real, DOM mínimo y datos sintéticos.
// En ios estas tarjetas son solo de la app: el contexto declara enAppNativa.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const fuente=fs.readFileSync(path.join(__dirname,'../src/render-main/recordatorio-notas.js'),'utf8');
function escena(){
  const pasos=[],store=new Map(),body={},doc={body,activeElement:body,addEventListener(){}};
  const boton=nombre=>({nombre,isConnected:true,focus(op){pasos.push('foco');this.opciones=op;doc.activeElement=this;}});
  const ramo=boton('primer ramo');let botones={},html='';
  const caja={hidden:true,dataset:{},querySelector:s=>s==='form'?{}:s.startsWith('[')&&html.includes(s.slice(1,-1))?(botones[s]??=boton(s)):null,
    get innerHTML(){return html;},
    // Como el navegador: al borrar el botón enfocado, el foco cae al body.
    set innerHTML(v){for(const b of Object.values(botones)){b.isConnected=false;if(doc.activeElement===b)doc.activeElement=body;}botones={};html=v;}};
  doc.getElementById=id=>id==='home-nota-pendiente'?caja:null;
  doc.querySelector=s=>s==='#home-ramos .ramo-name'?ramo:null;
  const ctx={document:doc,enAppNativa:()=>true,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},esc:String,showToast(){},
    S:{tenant:'uc',ramos:[{id:'r',nombre:'Ramo sintético'}]},
    deslizarCambio:(ancla,cambio)=>{cambio();pasos.push('cambio');}};
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  vm.runInContext(`fechaChileCanvas=()=>'2026-11-24';semester=()=>'2026-2';consultarCanvasNotasInicio=async()=>{};
    propuestaCanvasNotaInicio=()=>null;nombreNotaInicio=()=>'Control 3';
    var item={clave:'k',ambito:'local',ramo:S.ramos[0],cat:{id:'c'}},novedades=[];
    notasRecientesInicio=()=>[item];
    novedadesCanvasInicio=()=>novedades;marcarNotasVistasCanvas=()=>{novedades=[];};`,ctx);
  const run=s=>vm.runInContext(s,ctx);
  return {run,caja,doc,ramo,pasos,cerrar(detail=0){const x=caja.querySelector('[data-nota-inicio-ahora]');x.focus();pasos.length=0;x.onclick({detail});}};
}
function comprobar(e,caso){
  assert.equal(e.caja.hidden,true,caso+': la tarjeta queda oculta');
  assert.equal(e.doc.activeElement,e.ramo,caso+': el foco sigue en el primer ramo');
  assert.equal(e.doc.activeElement.isConnected,true);
  assert.equal(e.ramo.opciones.preventScroll,true,caso+': sin desplazar la pantalla');
}
let e=escena();e.run('renderNotaPendienteInicio()');assert.match(e.caja.innerHTML,/¿Cómo te fue en Control 3\?/);
e.cerrar();comprobar(e,'pregunta');assert.deepEqual(e.pasos,['cambio','foco'],'el foco se mueve después del cambio');

e=escena();e.run("novedades=[{canvasId:'1',titulo:'Control 3',ramoId:'r'}];renderNotaPendienteInicio()");assert.match(e.caja.innerHTML,/nota en Canvas sin anotar/);
e.cerrar();comprobar(e,'Canvas');

// Con un toque el foco se mueve igual, pero sin dibujar el anillo; con teclado se ve.
assert.equal('focusVisible' in e.ramo.opciones,false);
for(const novedades of ['[]',"[{canvasId:'1',titulo:'Control 3',ramoId:'r'}]"]){
  e=escena();e.run('novedades='+novedades+';renderNotaPendienteInicio()');e.cerrar(1);comprobar(e,'toque');assert.equal(e.ramo.opciones.focusVisible,false);
}

// Canvas respondió mientras se escribía: al cerrar la pregunta aparece su tarjeta.
e=escena();e.run("renderNotaPendienteInicio();novedades=[{canvasId:'1',titulo:'Control 3',ramoId:'r'}]");e.cerrar();
assert.equal(e.caja.hidden,false);assert.equal(e.doc.activeElement,e.caja.querySelector('[data-nota-inicio-canvas]'),'el foco va a «Revisar» de la tarjeta nueva');
console.log('PASS cerrar la nota de Inicio: el foco pasa al primer ramo sin desplazar la pantalla');
