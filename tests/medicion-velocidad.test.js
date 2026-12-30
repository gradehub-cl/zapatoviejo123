// Web Vitals propios: un evento por visita, al esconderse la página, solo con
// números y la plataforma, y respetando el permiso de analítica.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const fuente=fs.readFileSync(path.join(__dirname,'..','src/app/medicion-velocidad.js'),'utf8');
function montar({permitido=true,tipos=['largest-contentful-paint','event','layout-shift'],visible=true}={}){
  const obs={},oyentes={},enviados=[];
  function PerformanceObserver(cb){this.cb=cb;}
  PerformanceObserver.supportedEntryTypes=tipos;
  PerformanceObserver.prototype.observe=function(o){obs[o.type]=this.cb;};
  const document={visibilityState:visible?'visible':'hidden',getElementById:()=>null,addEventListener:(t,f)=>{(oyentes[t]=oyentes[t]||[]).push(f);}};
  const window={addEventListener:(t,f)=>{(oyentes['w:'+t]=oyentes['w:'+t]||[]).push(f);},matchMedia:()=>({matches:true})};
  const ctx={window,document,navigator:{deviceMemory:4},PerformanceObserver,Map,Math,performance:{getEntriesByType:()=>[{responseStart:3.4}],now:()=>5000},currentTab:'home',
    enAppNativa:()=>false,analiticaPermitida:()=>permitido,
    conAnaliticaPropia:f=>f({capture:(ev,props,opts)=>enviados.push({ev,props,opts})})};
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  const entradas=(t,lista)=>obs[t]&&obs[t]({getEntries:()=>lista});
  const esconder=()=>{document.visibilityState='hidden';(oyentes.visibilitychange||[]).forEach(f=>f());};
  return {entradas,esconder,enviados,oyentes};
}

{
  const m=montar();
  m.entradas('largest-contentful-paint',[{startTime:900,renderTime:1200},{startTime:1500,renderTime:1700}]);
  m.entradas('event',[
    {interactionId:1,duration:40},{interactionId:1,duration:120}, // un toque, dos eventos
    {interactionId:2,duration:310,target:{closest:()=>({getAttribute:()=>'openRamo',textContent:'Nombre de un ramo',id:'ramo-secreto'})}},{interactionId:0,duration:999}, // sin interactionId no cuenta
  ]);
  m.entradas('layout-shift',[{startTime:100,value:0.05,hadRecentInput:false},{startTime:400,value:0.03,hadRecentInput:false},{startTime:500,value:0.5,hadRecentInput:true}]);
  m.esconder();m.esconder();
  assert.equal(m.enviados.length,1,'un solo evento por visita');
  const {ev,props,opts}=m.enviados[0];
  assert.equal(ev,'web_vitals');
  assert.equal(props.lcp_ms,1700,'LCP es el último candidato');
  assert.equal(props.inp_ms,310,'INP es la interacción más lenta');
  assert.equal(props.interacciones,2,'cuenta interacciones, no eventos');
  assert.equal(props.cls,0.08,'CLS suma la ventana e ignora lo provocado por un toque');
  assert.equal(props.plataforma,'web-movil');
  assert.equal(props.inp_en,'home/openRamo','dónde fue el toque más lento: solo pestaña y función, nunca el texto ni el id');
  assert.equal(props.html_ms,3,'espera del HTML');
  assert.equal(opts.transport,'sendBeacon');
  const claves=Object.keys(props).sort().join(',');
  assert.equal(claves,'cls,html_ms,inp_en,inp_espera,inp_ms,inp_trabajo,interacciones,lcp_ms,memoria_gb,plataforma','números, la plataforma y el botón');
}
{
  // El toque redibujó la pantalla: el navegador ya no sabe qué botón era.
  const m=montar(),nodo=(accion,clase)=>{const n={getAttribute:()=>accion,classList:[clase],textContent:'Nombre de un ramo',id:'ramo-secreto'};return {closest:s=>s==='[data-accion]'?accion&&n:n};};
  const tocar=(t,n)=>m.oyentes.pointerdown.forEach(f=>f({timeStamp:t,target:n}));
  tocar(100,nodo('openRamo'));tocar(900,nodo(null,'eval-row'));tocar(2000,nodo('goHome'));
  m.entradas('event',[{interactionId:1,startTime:980,processingStart:1180,processingEnd:1230,duration:400,target:null}]);
  m.esconder();
  const {props}=m.enviados[0];
  assert.equal(props.inp_en,'home/.eval-row','el último toque antes de la interacción; sin data-accion, su clase');
  assert.deepEqual([props.inp_espera,props.inp_trabajo],[200,50],'cuánto esperó y cuánto trabajó');
  assert.ok(!JSON.stringify(props).includes('secreto')&&!JSON.stringify(props).includes('Nombre'),'ni el id ni el texto');
}
{
  const m=montar({permitido:false});
  m.entradas('largest-contentful-paint',[{startTime:900}]);
  m.esconder();
  assert.equal(m.enviados.length,0,'sin permiso de analítica no sale nada');
}
{
  const m=montar({tipos:['largest-contentful-paint','event']}); // Safari: sin layout-shift
  m.entradas('largest-contentful-paint',[{startTime:800}]);
  m.esconder();
  assert.equal(m.enviados[0].props.cls,undefined,'sin soporte no se inventa CLS');
}
{
  const m=montar();m.esconder();
  assert.equal(m.enviados.length,0,'sin medidas no se manda un evento vacío');
}
{
  // Abierta en una pestaña de fondo: lo que se pinta al mirarla no es demora.
  const m=montar({visible:false});
  m.entradas('largest-contentful-paint',[{startTime:640000}]);
  m.esconder();
  assert.equal(m.enviados.length,0,'una pestaña de fondo no cuenta como carga lenta');
}
console.log('OK: Web Vitals propios, un evento por visita y solo números');
