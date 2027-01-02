// «Subir programa», «Calificar ramo» y «Calificar profesor» (hojas.js) no van
// en el arranque: se bajan unos segundos después de abrir la app, o al tiro si
// la persona toca antes. Las entradas de app.js y render-main.js los esperan.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const orden=JSON.parse(leer('src/orden.json')),B='hojas.js';
const ENTRADAS=['abrirCartaRamo','abrirPedirCartas','abrirProgramaPdf','abrirLoteProgramas','abrirPlanEstudio','abrirCalificarRamo','abrirCalificarProfesor','abrirPegarBuscacursos','proximoImagenHorario','abrirAnotarEscribiendo','abrirMenuPlan','proximoVolverAlPrevio',
  'esperaPoner','esperaQuitar','esperaSigue','esperaBotonHTML','pintarEsperaInicio'];

chk('es un bundle que termina marcándose como cargado',orden[B].at(-1)==='src/hojas/fin-de-archivo.js'
  &&leer('src/hojas/fin-de-archivo.js').includes("['hojas.js']=true"));
chk('el HTML no lo pide al abrir',!leer('index.html').includes(B));
chk('el service worker guarda la copia versionada',/RECURSOS_ADICIONALES = [^\n]*\|hojas\\\.js\|/.test(leer('sw.js')));
chk('el deploy lo publica, lo declara y lo sella por contenido',leer('.github/workflows/deploy.yml').includes(' '+B+' ')
  &&/^\/hojas\.js$/m.test(leer('_headers'))&&/DIFERIDO = [^\n]*\|hojas[|)]/.test(leer('bin/sellar-assets.js')));
chk('se adelanta después de abrir la app',/setTimeout\(\(\)=>\{void cargarBundleDiferido\('hojas\.js'\);\},4000\)/.test(leer('src/app/instalacion-nativa.js')));

// Desde afuera solo se nombran las entradas: cualquier otra función de hojas.js
// puede no haber llegado todavía.
// La boleta del stand no es un toque: Inicio la pinta recién cuando hojas.js llegó.
// Tampoco el sobre de la ficha: pintarCartaFicha espera a que el bundle esté.
// Ni el gesto al aceptar un amigo: si no llegó, queda el aviso de siempre.
// Ni la hora propuesta al poner una fecha: si no llegó, no se propone.
// Los planes que guardó un agente entran recién con hojas.js puesto.
// La hoja del plan se repinta sola solo si está abierta, o sea, con hojas.js puesto.
// Un programa del lote solo se guarda con la lista ya abierta (typeof en programas-pdf.js).
const TRAS_CARGAR=['seguirLoteProgramas','pintarHojaPlan','renderBoletaStandInicio','pintarCartaEnFicha','amistadNueva','horarioGuardado','sugerirHora','fechaASuLugar','acercarEvolucion','guardarPlanesAgente'];
const nombres=new Set(),fuera=[];
for(const f of orden[B])for(const m of leer(f).matchAll(/^(?:async\s+)?function\s*([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm))nombres.add(m[1]||m[2]);
for(const [bundle,fuentes] of Object.entries(orden)){
  if(bundle===B)continue;
  for(const f of fuentes){
    const s=leer(f).replace(/\/\/[^\n]*/g,'');
    for(const n of nombres)if(!ENTRADAS.includes(n)&&!TRAS_CARGAR.includes(n)&&new RegExp('(?<![\\w$.-])'+n.replace(/\$/g,'\\$')+'(?![\\w$])').test(s))fuera.push(f+' → '+n);
  }
}
chk('Inicio espera a hojas.js para pintar la boleta del stand',/cargarBundleDiferido\('hojas\.js'\)\.then\(ok=>\{if\(ok\)renderBoletaStandInicio\(\);\}\)/.test(leer('src/render-main/inicio.js')));
chk('los planes del agente esperan a hojas.js',leer('src/app/agentes-propuestas-ramos-pautas.js').includes("cargarBundleDiferido('hojas.js').then(ok=>{if(ok)guardarPlanesAgente(filas,usuarioId);})"));
chk('aceptar un amigo usa el gesto solo si hojas.js ya está',(leer('src/app/amigos-pantalla.js').match(/amistadNueva/g)||[]).length===2
  &&leer('src/app/amigos-pantalla.js').includes('if(window.amistadNueva)return amistadNueva(id,nombre);showToast('));
chk('guardar un horario mueve la semana solo si hojas.js ya está',['src/app/proximo-semestre.js','src/app/armador-manual.js']
  .every(f=>(leer(f).match(/horarioGuardado\b/g)||[]).length===2&&/&&window\.horarioGuardado\)horarioGuardado\(limpio\.id\);/.test(leer(f))));
chk('la hora se propone solo si hojas.js ya está',(leer('src/app/editor-pesos-y-categorias.js').match(/sugerirHora/g)||[]).length===1
  &&leer('src/app/editor-pesos-y-categorias.js').includes('globalThis.sugerirHora?.(idBase)'));
chk('la fecha y el gráfico se mueven solo si hojas.js ya está',(leer('src/render-agenda/estado-y-orden.js').match(/fechaASuLugar/g)||[]).length===4&&(leer('src/render-agenda/estado-y-orden.js').match(/window\.fechaASuLugar&&fechaASuLugar\(\)/g)||[]).length===2
  &&(leer('src/render-main/estadisticas-evolucion.js').match(/acercarEvolucion/g)||[]).length===2&&leer('src/render-main/estadisticas-evolucion.js').includes('if(window.acercarEvolucion)acercarEvolucion('));
chk('nadie más nombra algo de las hojas'+(fuera.length?': '+fuera.join(', '):''),nombres.size>20&&!fuera.length);

(async()=>{
  const pedidos=[],avisos=[];let responder='error',ctx;
  const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,querySelector:()=>null,querySelectorAll:()=>[],remove(){},focus(){}});
  ctx={console,setTimeout,clearTimeout,URL,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{href:'https://gradehub.cl/',search:''},addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
    document:{documentElement:nodo(),body:nodo(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],getElementById:nodo,createElement:nodo,
      head:{appendChild(s){pedidos.push(s.src);setTimeout(()=>{if(responder==='ok'){vm.runInContext(leer(B),ctx);s.onload();}else s.onerror();},0);}}}};
  ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  for(const f of ['data.js','engine.js','app.js','render-main.js','render-agenda.js'])vm.runInContext(leer(f),ctx,{filename:f});
  ctx.avisos=avisos;vm.runInContext('S={tenant:"uc",ramos:[],historial:[]};showToast=t=>avisos.push(t);',ctx);
  chk('sin hojas.js, el arranque no trae los formularios',vm.runInContext("typeof payloadOpinarRamo+typeof mandarProgramaPdf+typeof payloadCalificacion",ctx)==='undefined'.repeat(3));
  const entradas=ENTRADAS.map(n=>ctx[n]);
  chk('y las cuatro entradas están',entradas.every(f=>typeof f==='function'));
  await ctx.abrirCalificarRamo({id:'r'});
  chk('sin red: lo dice',avisos.length===1&&/conexión/.test(avisos[0]));
  responder='ok';
  const r=await ctx.abrirCalificarRamo({id:'r'});
  chk('con red, el mismo toque reintenta y llega a la función de verdad',r===false&&pedidos.length===2&&avisos.length===1);
  chk('las cuatro entradas quedaron reemplazadas',ENTRADAS.every((n,i)=>typeof ctx[n]==='function'&&ctx[n]!==entradas[i]));
  // Tocar dos veces mientras baja abre una sola vez, con lo del último toque.
  const otro=[];ctx.recibido=otro;
  vm.runInContext(`GH_CARGADO={};_diferidosPendientes['hojas.js']=null;
    function entradaPrueba(...a){return llamarDiferido('hojas.js',entradaPrueba,a);}
    document.head.appendChild=s=>{setTimeout(()=>{entradaPrueba=(...a)=>recibido.push(a);GH_CARGADO['hojas.js']=true;s.onload();},0);};`,ctx);
  await Promise.all([ctx.entradaPrueba('ramo-1',{origen:'fen'}),ctx.entradaPrueba('ramo-2')]);
  chk('dos toques seguidos abren una vez, con lo del último',JSON.stringify(otro)==='[["ramo-2"]]');
  otro.length=0;await ctx.entradaPrueba('ramo-1',{origen:'fen'});
  chk('los argumentos llegan enteros',JSON.stringify(otro)==='[["ramo-1",{"origen":"fen"}]]');
  // Una descarga colgada no deja el botón muerto: se da por fallida y se avisa.
  vm.runInContext(`GH_CARGADO={};_diferidosPendientes['hojas.js']=null;document.head.appendChild=()=>{};
    function entradaColgada(...a){return llamarDiferido('hojas.js',entradaColgada,a);}`,ctx);
  const relojReal=ctx.setTimeout,dichos=avisos.length;ctx.setTimeout=(f,ms)=>relojReal(f,ms/1000);
  await ctx.entradaColgada();ctx.setTimeout=relojReal;
  chk('si la descarga se cuelga, avisa que abre y después que no se pudo',avisos.slice(dichos).join('|')==='Abriendo…|No se pudo abrir. Revisa tu conexión e intenta de nuevo.');
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
