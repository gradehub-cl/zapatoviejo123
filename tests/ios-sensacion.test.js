const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const leer=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const codigo=leer('src/app/experiencia-nativa.js'),vib=leer('src/app/instalacion-nativa.js').match(/let _hapticaSeleccion=null;\nfunction vibrar\(tipo\)\{[\s\S]*?\n\}/)[0];
function arnes(nativa=true){
 const eventos={},raf=[],llamadas=[],plugins={},ids={},clases=new Set();let ahora=1000,oscuro=false;
 const d={body:{},activeElement:null,documentElement:{classList:{contains:k=>clases.has(k),toggle:(k,v)=>v?clases.add(k):clases.delete(k)}},querySelector:s=>s==='.app'?{}:null,querySelectorAll:()=>[],getElementById:id=>ids[id]||null,addEventListener:(n,f)=>eventos[n]=f,createElement:()=>({className:'',hidden:false,setAttribute(){}})};
 const w={innerHeight:800,visualViewport:{height:500,offsetTop:0,addEventListener:(n,f)=>eventos['vp-'+n]=f},Capacitor:{Plugins:plugins},addEventListener:(n,f)=>eventos['window-'+n]=f};
 plugins.StatusBar={setStyle:async x=>llamadas.push(['barra',x.style])};plugins.Keyboard={hide:async()=>llamadas.push(['ocultar-teclado']),setStyle:async x=>llamadas.push(['teclado',x.style]),addListener:async(n,f)=>eventos[n]=f};
 plugins.Haptics={notification:async x=>llamadas.push(['notification',x.type]),impact:async x=>llamadas.push(['impact',x.style]),selectionStart:async()=>llamadas.push(['start']),selectionChanged:async()=>llamadas.push(['seleccion'])};
 const ctx={window:w,document:d,navigator:{onLine:true},S:{onboardingDone:true},currentUser:{id:'sintetico'},currentTab:'home',getCacheOwner:()=> 'sintetico',Date:{now:()=>ahora},enAppNativa:()=>nativa,enAppIOS:()=>nativa,prefersDark:()=>oscuro,requestAnimationFrame:f=>raf.push(f),getComputedStyle:e=>e.css||{overflowY:'visible',fontSize:'16px'},MutationObserver:class{constructor(f){eventos.mutacion=f}observe(){}},ResizeObserver:class{constructor(f){eventos.tamano=f}observe(){}unobserve(){}},setTimeout(){},clearTimeout(){}};
 vm.createContext(ctx);vm.runInContext(vib+'\n'+codigo,ctx);
 const run=s=>vm.runInContext(s,ctx);const cuadros=()=>{for(let f;f=raf.shift();)f();};
 return {ctx,eventos,llamadas,plugins,ids,d,w,clases,run,cuadros,avanzar:n=>ahora+=n,modo:v=>oscuro=v};
}
(async()=>{
 const web=arnes(false);assert.deepEqual(Object.keys(web.eventos),[],'web no instala listeners');for(const f of ['sincronizarAparienciaNativa()','avisoErrorNativo()','actualizarConexionNativa()','vibrar("nota")'])web.run(f);assert.deepEqual(web.llamadas,[]);assert.equal(web.run('ajustarCampoNativo({})'),false);
 const anterior=arnes();delete anterior.plugins.Keyboard;assert.equal(anterior.run('ajustarCampoNativo({})'),false,'binario sin Keyboard conserva el ajuste anterior');
 const a=arnes();a.cuadros();assert.deepEqual(a.llamadas.slice(0,2),[['barra','LIGHT'],['teclado','LIGHT']]);a.modo(true);a.run('sincronizarAparienciaNativa()');assert.deepEqual(a.llamadas.slice(-2),[['barra','DARK'],['teclado','DARK']]);const n=a.llamadas.length;a.run('sincronizarAparienciaNativa()');assert.equal(a.llamadas.length,n);
 a.llamadas.length=0;a.run("vibrar('nota');vibrar('error');vibrar('borrar');vibrar('seleccion');vibrar('seleccion')");await new Promise(setImmediate);assert.deepEqual(a.llamadas,[['notification','SUCCESS'],['notification','WARNING'],['notification','WARNING'],['start'],['seleccion'],['seleccion']]);
 a.llamadas.length=0;a.run('avisoErrorNativo();avisoErrorNativo()');assert.equal(a.llamadas.length,1,'un fallo con varios campos no repite aviso');a.avanzar(600);a.run('avisoErrorNativo()');assert.equal(a.llamadas.length,2);
 const control={disabled:false,isConnected:true,classList:{contains:()=>false},valor:'false',getAttribute(k){return k==='aria-pressed'?this.valor:null}};
 a.llamadas.length=0;a.eventos.click({target:{closest:()=>control}});control.valor='true';a.cuadros();await new Promise(setImmediate);assert.equal(a.llamadas.filter(x=>x[0]==='seleccion').length,1);a.llamadas.length=0;a.eventos.click({target:{closest:()=>control}});a.cuadros();a.eventos.click({target:{closest:()=>null}});await new Promise(setImmediate);assert.deepEqual(a.llamadas,[],'ni selección repetida ni botón normal vibran');
 a.eventos.keyboardWillShow();a.cuadros();assert(a.clases.has('nativa-teclado'));a.eventos['window-keyboardDidHide']();assert(!a.clases.has('nativa-teclado'));
 a.eventos.keyboardWillShow();a.d.activeElement={matches:()=>true,getClientRects:()=>[],blur:()=>a.llamadas.push(['blur'])};a.eventos.mutacion();a.cuadros();assert(!a.clases.has('nativa-teclado'),'al volver de un campo oculto se restaura la barra');assert(a.llamadas.some(x=>x[0]==='ocultar-teclado'));a.d.activeElement=null;
 const cont={parentElement:a.d.body,css:{overflowY:'auto'},scrollHeight:1000,clientHeight:400,scrollTop:0,getBoundingClientRect:()=>({top:100,bottom:800}),querySelector:()=>({getBoundingClientRect:()=>({bottom:150})})};
 const campo={parentElement:cont,getBoundingClientRect:()=>({top:656,bottom:700}),scrollIntoView(){throw Error('No mover la página')}};a.ctx.campo=campo;assert.equal(a.run('ajustarCampoNativo(campo)'),true);assert.equal(cont.scrollTop,216,'campo por encima del teclado, con margen');campo.getBoundingClientRect=()=>({top:200,bottom:244});a.run('ajustarCampoNativo(campo)');assert.equal(cont.scrollTop,216,'campo ya visible queda quieto');
 {
  // iOS avisa el alto del teclado antes de achicar la página: el campo sube con él.
  const b=arnes();b.cuadros();b.ctx.matchMedia=()=>({matches:false});b.ctx.parseFloat=parseFloat;const pedidos=[];
  const c={parentElement:b.d.body,style:{},css:{overflowY:'auto',paddingBottom:'20px'},scrollHeight:400,clientHeight:400,scrollTop:0,getBoundingClientRect:()=>({top:100,bottom:800,height:700}),querySelector:()=>null,scrollTo:o=>pedidos.push(o)};
  b.d.activeElement={matches:()=>true,parentElement:c,getBoundingClientRect:()=>({top:656,bottom:700}),getClientRects:()=>[1]};
  const libre=b.run('Math.min(window.innerHeight,(window.visualViewport?.offsetTop||0)+(window.visualViewport?.height||window.innerHeight))');
  b.eventos.keyboardWillShow({keyboardHeight:300});b.cuadros();
  assert.equal(pedidos[0].top,700-(libre-300-16),'sube lo que el teclado va a tapar');assert.equal(pedidos[0].behavior,'smooth');assert.equal(c.style.paddingBottom,'320px','y presta ese alto al final del contenido');
  const alto=b.w.visualViewport.height;b.w.visualViewport.height=800;b.eventos.tamano();assert.equal(c.style.paddingBottom,'320px','el aviso inicial de observar la hoja no cuenta: el teclado recién parte');b.w.visualViewport.height=alto;
  b.eventos['vp-resize']();assert.equal(c.style.paddingBottom,'320px','la hoja todavía no se achica: lo prestado sigue');
  b.eventos.tamano();assert.equal(c.style.paddingBottom,'320px','se achicó la app pero la hoja no: devolverlo acá hacía saltar el campo');
  const entera=c.getBoundingClientRect;c.getBoundingClientRect=()=>({top:100,bottom:libre+30,height:libre-70});b.eventos.tamano();assert.equal(c.style.paddingBottom,'','ya achicada, lo devuelve');c.getBoundingClientRect=entera;
  b.eventos.keyboardDidHide();b.eventos.keyboardWillShow({keyboardHeight:300});b.cuadros();assert.equal(c.style.paddingBottom,'320px');
  b.eventos.keyboardDidHide();assert.equal(c.style.paddingBottom,'','al irse lo devuelve');
  // La lista termina 38 pt antes que la pantalla: el campo no queda cortado por su borde.
  c.getBoundingClientRect=()=>({top:100,bottom:libre-38});c.scrollTop=0;c.scrollHeight=900;b.run('ajustarCampoNativo(document.activeElement)');assert.equal(c.scrollTop,700-(libre-38-16));
  b.eventos.keyboardWillShow({keyboardHeight:300});b.cuadros();assert.equal(pedidos.at(-1).top,c.scrollTop+700-(libre-300-38-16),'y sube de una vez hasta ahí');b.eventos.keyboardDidHide();
  b.d.documentElement.css={getPropertyValue:k=>k==='--nativa-abajo'?'34px':''};b.eventos.keyboardWillShow({keyboardHeight:300});b.cuadros();assert.equal(pedidos.at(-1).top,c.scrollTop+700-(libre-300-4-16),'con teclado no cuenta la zona del indicador de inicio');b.eventos.keyboardDidHide();
  // La barra con «listo» solo con teclado numérico, que no tiene tecla de cierre.
  const barra=[];b.plugins.Keyboard.setAccessoryBarVisible=async o=>barra.push(o.isVisible);
  const campoDe=(modo)=>({style:{},tagName:'INPUT',type:'text',inputMode:modo,enterKeyHint:'',matches:()=>true,css:{fontSize:'16px'}});
  b.eventos.focusin({target:campoDe('decimal')});b.eventos.focusin({target:campoDe('decimal')});const texto=campoDe('');b.eventos.focusin({target:texto});
  assert.deepEqual(barra,[true,false]);b.eventos.focusin({target:{...campoDe(''),tagName:'TEXTAREA'}});assert.equal(barra.at(-1),true,'en un texto largo la tecla de abajo baja de línea: también lleva «listo»');assert.equal(texto.enterKeyHint,'done');
 }
 a.eventos.scroll({});assert(a.clases.has('nativa-desplazando'),'al moverse la lista la fila pierde el realce');a.eventos.touchstart();assert(!a.clases.has('nativa-desplazando'),'y el próximo toque vuelve a marcar');a.eventos.pointercancel();assert(a.clases.has('nativa-desplazando'));a.eventos.touchstart();
 {const b=arnes();b.cuadros();let cerrado=0;const buscar={type:'search',matches:()=>true,blur:()=>cerrado++};b.d.activeElement=buscar;b.eventos.scroll({target:{}});assert.equal(cerrado,0,'acomodar el campo no cierra el teclado');b.eventos.touchstart({touches:[1]});b.eventos.scroll({target:buscar});assert.equal(cerrado,0);b.eventos.scroll({target:{}});assert.equal(cerrado,1,'desplazar los resultados sí');b.eventos.touchend({touches:[]});b.eventos.touchstart({touches:[1]});b.d.activeElement={type:'text',blur:()=>cerrado++};b.eventos.scroll({target:{}});assert.equal(cerrado,1,'un campo de nota queda abierto');}
 const chico={style:{},matches:()=>true,css:{fontSize:'12px'}};a.eventos.focusin({target:chico});assert.equal(chico.style.fontSize,'16px');
 const caja={prepend(el){a.ids[el.id]=el;el.parentElement=this}};a.ids['screen-home']={querySelector:()=>caja};a.w.navigator=a.ctx.navigator;a.ctx.navigator.onLine=false;a.run('actualizarConexionNativa()');assert.equal(a.ids['nativa-sin-red'].hidden,false);a.ctx.getCacheOwner=()=> 'otro';a.run('actualizarConexionNativa()');assert.equal(a.ids['nativa-sin-red'].hidden,true,'no informa una copia como propia si cambia el dueño');
 a.plugins.Haptics.notification=()=>Promise.reject(Error('sin motor'));a.run("vibrar('nota')");await new Promise(setImmediate);delete a.plugins.Haptics;a.run("vibrar('nota')");
 {const f=leer('src/app/teclado-y-entrada-notas.js').match(/function soltarEspacioTeclado\(\)\{[\s\S]*?\n\}/)[0],hoja={style:{paddingBottom:'320px'}},otra={style:{paddingBottom:'9px'}};vm.runInNewContext(f+';soltarEspacioTeclado()',{_prestadoAlTeclado:hoja,document:{querySelectorAll:()=>[hoja,otra]}});assert.deepEqual([hoja.style.paddingBottom,otra.style.paddingBottom],['320px',''],'el ajuste web no le quita a la hoja lo prestado: el campo saltaba 101 pt');}
 {const f=leer('src/app/instalacion-nativa.js').match(/function listaSugerencias[^\n]*/)[0],lista=ios=>vm.runInNewContext(f+";listaSugerencias('x')",{enAppIOS:()=>ios});assert.equal(lista(true),'','en iPhone la lista tapaba las filas de abajo');assert.equal(lista(false),' list="x"');}
 assert.match(leer('ios/App/App/MainViewController.swift'),/keyboardWillShowNotification[\s\S]*view\.window\?\.backgroundColor = webView\?\.underPageBackgroundColor/,'la ventana detrás del teclado toma el fondo de la página');
 const css=leer('styles.css'),bloque=css.slice(css.indexOf('/* Interacción nativa:'));
 const reglas=(bloque.replace(/\/\*[\s\S]*?\*\//g,'').match(/[^{}]+(?=\{)/g)||[]).filter(r=>!r.trim().startsWith('@'));
 assert(reglas.length>15&&reglas.every(r=>r.split(',').every(s=>s.trim().startsWith('.app-nativa'))),'cada selector nuevo exige app-nativa');assert(!bloque.includes('!important'));assert(bloque.includes('#ramo-subtitulo'));assert(bloque.includes('prefers-reduced-motion:reduce'));
 for(const [k,v]of Object.entries({'@capacitor/keyboard':'8.0.6','@capacitor/status-bar':'8.0.4'}))assert.equal(JSON.parse(leer('package.json')).dependencies[k],v);
 console.log('PASS sensación nativa: web intacta, estilos acotados, teclado sin scroll de raíz, contraste, selección, errores y háptica con plugin simulado.');
})().catch(e=>{console.error(e);process.exitCode=1;});
