// Compartir y guardar el Wrapped en la app de iPhone pasan por el plugin nativo
// (GradeHubCompartir): WKWebView no comparte archivos ni descarga. En la web y
// en Android sigue el camino de siempre. Imagen y datos sintéticos.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const codigo=fs.readFileSync(path.join(__dirname,'../src/wrapped/compartir.js'),'utf8');

function probar({ios,plugin,share}){
  const r={toasts:[],eventos:[],descargas:0,nativo:[]};
  const Plugins=plugin?{GradeHubCompartir:{
    async compartirImagen(o){r.nativo.push(['compartir',o]);if(plugin.falla)throw new Error('x');return plugin.compartir;},
    async guardarImagen(o){r.nativo.push(['guardar',o]);return plugin.guardar;}}}:{};
  const ctx={window:{Capacitor:{Plugins}},enAppIOS:()=>ios,navigator:share||{},console,FileReader:undefined,
    showToast:(t,e)=>r.toasts.push([t,!!e]),track:(e,p)=>r.eventos.push([e,p]),registrarWrapped(){},pausarWrapped(){},
    guardarArchivo:()=>{r.descargas++;},wrappedDisponible:()=>true,contextoWrappedVigente:()=>true,
    _wrapped:{archivo:{name:'wrapped.png'},vista:'data:image/png;base64,QUJD',slides:[{tipo:'final'}],i:0,pausa:true}};
  vm.createContext(ctx);vm.runInContext(codigo,ctx);
  return {ctx,r,run:s=>vm.runInContext(s,ctx)};
}
(async()=>{
  let p=probar({ios:true,plugin:{compartir:{completado:true,destino:'com.sintetica.app'}}});
  await p.run('compartirWrapped()');
  assert.deepEqual(JSON.parse(JSON.stringify(p.r.nativo)),[['compartir',{base64:'data:image/png;base64,QUJD',nombre:'wrapped.png'}]]);
  assert.ok(p.r.eventos.some(([e,x])=>e==='wrapped_compartido'&&x.destino==='com.sintetica.app'));
  assert.equal(p.r.descargas,0);

  p=probar({ios:true,plugin:{compartir:{completado:false}}});
  await p.run('compartirWrapped()');
  assert.ok(!p.r.eventos.some(([e])=>e==='wrapped_compartido'),'cancelar no cuenta como compartido');

  p=probar({ios:true,plugin:{falla:true,guardar:{guardada:true}}});
  await p.run('compartirWrapped()');
  assert.deepEqual(p.r.nativo.map(x=>x[0]),['compartir','guardar'],'si no se puede compartir, queda en Fotos');

  for(const [guardar,texto,error] of [[{guardada:true},/guardada en Fotos/,false],[{permiso:false},/permite agregar a Fotos/,true],[{},/No se pudo/,true]]){
    p=probar({ios:true,plugin:{guardar}});await p.run('descargarWrapped()');
    assert.match(p.r.toasts[0][0],texto);assert.equal(p.r.toasts[0][1],error);assert.equal(p.r.descargas,0);
  }

  // Web, Android y un build de iPhone sin el plugin: igual que antes.
  for(const caso of [{ios:false,plugin:{guardar:{guardada:true}}},{ios:true,plugin:null}]){
    p=probar(caso);await p.run('descargarWrapped()');
    assert.equal(p.r.descargas,1);assert.equal(p.r.nativo.length,0);
  }
  let compartidos=0;
  p=probar({ios:false,plugin:null,share:{canShare:()=>true,share:async()=>{compartidos++;}}});
  await p.run('compartirWrapped()');assert.equal(compartidos,1);assert.equal(p.r.descargas,0);
  console.log('PASS: compartir y guardar el Wrapped en iPhone, web y Android');
})().catch(e=>{console.error(e);process.exit(1);});
