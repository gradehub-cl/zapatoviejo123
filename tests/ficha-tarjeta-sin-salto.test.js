// La tarjeta de la sección no espera a la red: si llegaba con la ficha ya
// abierta, corría todas las evaluaciones de un salto.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('fs'),path=require('path'),vm=require('vm');
const fuente=fs.readFileSync(path.join(__dirname,'../src/app/consenso-adoptar.js'),'utf8');
const pintar=fuente.slice(fuente.indexOf('async function pintarConsensoDisponible'),fuente.indexOf('// Se la muestra ENTERA'));

function armar({momento='temprano',hit=null,html=''}={}){
  const el={innerHTML:html,style:{},className:'',paraRamo:html?'r1':undefined};
  const r={id:'r1',nombre:'Ramo de prueba',categorias:[{}]};
  const ctx={el,r,momento,mostradas:0,deslizadas:0,soltar:null,
    document:{getElementById:()=>el},currentRamoId:'r1',S:{ramos:[r]},consultaPautaSugerida:0,
    momentoPedirSeccion:()=>ctx.momento,argsAccion:String,jsStr:String,
    mostrarPedirSeccion:e=>{ctx.mostradas++;e.innerHTML='seccion';},
    deslizarCambio:(e,f)=>{ctx.deslizadas++;return f();},
    consensoParaRamo:()=>new Promise(ok=>{ctx.soltar=()=>ok(hit);})};
  vm.createContext(ctx);vm.runInContext(pintar,ctx);
  return ctx;
}

test('la sección se pregunta antes de que conteste la red, y una sola vez',async()=>{
  const c=armar(),fin=c.pintarConsensoDisponible(c.r);
  assert.equal(c.el.innerHTML,'seccion');
  c.el.innerHTML='seccion con texto a medias';
  c.soltar();await fin;
  assert.equal(c.el.innerHTML,'seccion con texto a medias');
  assert.equal(c.mostradas,1);assert.equal(c.deslizadas,0);
});
test('las ponderaciones de los compañeros reemplazan la pregunta deslizando',async()=>{
  const c=armar({hit:{respaldos:5}}),fin=c.pintarConsensoDisponible(c.r);
  c.soltar();await fin;
  assert.match(c.el.innerHTML,/5 estudiantes/);assert.equal(c.deslizadas,1);
});
test('sin nada que mostrar no se toca la ficha',async()=>{
  const c=armar({momento:null}),fin=c.pintarConsensoDisponible(c.r);
  c.soltar();await fin;
  assert.equal(c.deslizadas,0);assert.equal(c.el.innerHTML,'');
});
test('repintar el mismo ramo no vuelve a deslizar',async()=>{
  const c=armar({html:'seccion'}),fin=c.pintarConsensoDisponible(c.r);
  c.soltar();await fin;
  assert.equal(c.deslizadas,0);
});
