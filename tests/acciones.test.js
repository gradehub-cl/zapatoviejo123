// Acciones declarativas (data-accion y compañía): reemplazan onclick="…" para
// poder cerrar la CSP más adelante. Prueba el despachador y que index.html no
// tenga manejadores en línea ni acciones que apunten a funciones inexistentes.
const fs=require('fs'),path=require('path'),vm=require('vm'),acorn=require('acorn');
const raiz=path.join(__dirname,'..');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK  ',n);}else{fail++;console.log('  FAIL',n);}};

// DOM mínimo: elementos con atributos, padre y closest por atributo.
function el(attrs={},padre=null){
  return {attrs,parentElement:padre,value:attrs.value||'',
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
    hasAttribute(k){return k in this.attrs;},
    closest(sel){const ks=sel.split(',').map(x=>x.slice(1,-1));let n=this;while(n){if(ks.some(k=>n.hasAttribute(k)))return n;n=n.parentElement;}return null;}};
}
const oyentes={};
const fondoIos={tagName:'DIV',clics:0,addEventListener(t){if(t==='click')this.clics++;}};
const botonIos={tagName:'BUTTON',clics:0,addEventListener(t){if(t==='click')this.clics++;}};
const marcables=[fondoIos,botonIos];
const llamadas=[];
const ctx={console:{warn(){llamadas.push(['warn']);},log(){}},
  document:{readyState:'complete',addEventListener(t,f){oyentes[t]=f;},getElementById(){return null;},querySelectorAll(){return marcables;}},
  location:{reload(){llamadas.push(['reload']);}},
  JSON,Array,Object,Function,
};
ctx.globalThis=ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'src/app/acciones.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'src/app/estado-y-notas.js'),'utf8').match(/^function argsAccion[\s\S]*?\n}\n/m)[0],ctx);
vm.runInContext(`
  function showTab(t){llamadas.push(['showTab',t,this]);}
  function umGo(fn){llamadas.push(['umGo',typeof fn,fn&&fn.name]);}
  function signOut(){}
  function marcar(el,v,e){llamadas.push(['marcar',el,v,e&&e.type]);}
  function checkOb(){llamadas.push(['checkOb']);}
  function submitAuth(){llamadas.push(['submitAuth']);}
  var evalCopia=eval;
`,ctx);
ctx.llamadas=llamadas;
const disparar=(type,target,extra={})=>{const ev={type,target,detenido:false,stopPropagation(){this.detenido=true;},...extra};oyentes[type](ev);return ev;};
const reset=()=>llamadas.splice(0);

console.log('=== Despachador ===');
chk('un div con data-accion recibe su propio oyente (Safari iOS) y un botón no lo necesita',fondoIos.clics===1&&botonIos.clics===0);
chk('escucha click, input, change y keydown',['click','input','change','keydown'].every(t=>typeof oyentes[t]==='function'));

let boton=el({'data-accion':'showTab','data-args':'["home"]'});
let icono=el({},boton);
reset();disparar('click',icono);
chk('un clic en el ícono de adentro llama a la acción del botón',llamadas.length===1&&llamadas[0][1]==='home'&&llamadas[0][2]===boton);

boton=el({'data-accion':'umGo','data-args':'["$fn:signOut"]'});
reset();disparar('click',boton);
chk('"$fn:nombre" pasa la función, no el texto',llamadas[0]&&llamadas[0][1]==='function'&&llamadas[0][2]==='signOut');

const campo=el({'data-al-escribir':'marcar','data-args':'["$this","$valor","$evento"]',value:'7'});
campo.value='6,5';
reset();disparar('input',campo);
chk('"$this", "$valor" y "$evento" llegan como en el onclick',llamadas[0]&&llamadas[0][1]===campo&&llamadas[0][2]==='6,5'&&llamadas[0][3]==='input');

const casilla=el({'data-al-cambiar':'checkOb'});
reset();disparar('change',casilla);disparar('click',casilla);
chk('data-al-cambiar responde a change y no al clic',llamadas.length===1&&llamadas[0][0]==='checkOb');

const clave=el({'data-al-enter':'submitAuth'});
reset();
disparar('keydown',clave,{key:'a'});
disparar('keydown',clave,{key:'Enter',isComposing:true});
disparar('keydown',clave,{key:'Enter'});
chk('data-al-enter solo con Enter y fuera de una composición',llamadas.length===1&&llamadas[0][0]==='submitAuth');

const fondo=el({'data-accion':'checkOb','data-solo-fondo':''});
const hoja=el({},fondo);
reset();disparar('click',hoja);disparar('click',fondo);
chk('data-solo-fondo ignora clics dentro de la hoja',llamadas.length===1);

const filaConAccion=el({'data-accion':'checkOb'});
const menuDetenido=el({'data-detener':''},filaConAccion);
const dentroMenu=el({},menuDetenido);
reset();const evDetenido=disparar('click',dentroMenu);
chk('data-detener corta el clic: el ancestro con acción no corre y se detiene la propagación',llamadas.length===0&&evDetenido.detenido);
const botonEnMenu=el({'data-accion':'checkOb','data-detener':''},filaConAccion);
reset();const evBoton=disparar('click',botonEnMenu);
chk('un botón con data-detener corre su acción y corta la propagación',llamadas.length===1&&evBoton.detenido);
reset();disparar('input',el({'data-al-escribir':'checkOb'},menuDetenido));
chk('data-detener solo corta clics',llamadas.length===1);
chk('escucha también focusin, focusout, submit, toggle (captura) y toques pasivos',['focusin','focusout','submit','toggle','touchstart','touchend'].every(t=>typeof oyentes[t]==='function'));
const enviar=el({'data-al-enviar':'marcar','data-args':'["$this",1,"$evento"]'});
reset();disparar('submit',enviar);
chk('data-al-enviar pasa el formulario y el evento',llamadas[0]&&llamadas[0][1]===enviar&&llamadas[0][3]==='submit');
const doble=el({'data-al-escribir':'marcar','data-args-al-escribir':'["$this",1]','data-al-enter':'submitAuth','data-args-al-enter':'[]','data-args':'["no"]'});
reset();disparar('input',doble);disparar('keydown',doble,{key:'Enter'});
chk('con dos eventos, cada uno usa sus data-args-<evento>',llamadas.length===2&&llamadas[0][0]==='marcar'&&llamadas[0][1]===doble&&llamadas[0][2]===1&&llamadas[1][0]==='submitAuth');
chk('argsAccion escapa para un atributo entre comillas dobles',ctx.argsAccion('a"b',"<c>",3,"d'e")==='[&quot;a\\&quot;b&quot;,&quot;&lt;c&gt;&quot;,3,&quot;d&#39;e&quot;]');
chk('argsAccion vuelve a dar los mismos valores al leerlo',JSON.stringify(JSON.parse(ctx.argsAccion('x"y',{a:1},null).replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')))==='["x\\"y",{"a":1},null]');

console.log('\n=== No se deja usar para otra cosa ===');
reset();
disparar('click',el({'data-accion':'evalCopia','data-args':'["1"]'}));
disparar('click',el({'data-accion':'fetch'}));
disparar('click',el({'data-accion':'showTab()'}));
disparar('click',el({'data-accion':'umGo','data-args':'["$fn:evalCopia"]'}));
chk('nunca llama funciones nativas ni nombres raros',llamadas.every(l=>l[0]==='warn')&&llamadas.length===4);
reset();disparar('click',el({'data-accion':'showTab','data-args':'{roto'}));
chk('data-args inválido no rompe ni llama',llamadas.length===1&&llamadas[0][0]==='warn');
reset();disparar('click',el({'data-accion':'noExiste'}));
chk('una función que no existe solo deja un aviso',llamadas.length===1&&llamadas[0][0]==='warn');
reset();disparar('click',el({}));
chk('un clic fuera de toda acción no hace nada',llamadas.length===0);

console.log('\n=== index.html ===');
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8');
chk('no quedan onclick, oninput, onchange, onkeydown ni onsubmit en línea',!/\son[a-z]+=["']/i.test(html));
const orden=JSON.parse(fs.readFileSync(path.join(raiz,'src/orden.json'),'utf8'));
chk('acciones.js va primero en app.js (corre antes que los demás oyentes de document)',orden['app.js'][0]==='src/app/acciones.js');
const declaradas=new Set();
for(const lista of Object.values(orden))for(const f of lista){
  const ast=acorn.parse(fs.readFileSync(path.join(raiz,f),'utf8'),{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});
  for(const n of ast.body)if(n.type==='FunctionDeclaration')declaradas.add(n.id.name);
  // También valen las que se publican a mano: window.saveSettings=function(){…}
  for(const m of fs.readFileSync(path.join(raiz,f),'utf8').matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g))declaradas.add(m[1]);
}
const usadas=[];
html.replace(/data-(?:accion|al-escribir|al-cambiar|al-enter|al-enfocar|al-salir|al-enviar|al-abrir|al-tocar|al-soltar)="([^"]*)"(?:\s+data-args='([^']*)')?/g,(m,fn,args)=>{
  usadas.push(fn);
  if(args){try{JSON.parse(args).forEach(a=>{if(typeof a==='string'&&a.startsWith('$fn:'))usadas.push(a.slice(4));});}catch(e){usadas.push('(data-args inválido) '+args);}}
});
const faltan=[...new Set(usadas)].filter(n=>!declaradas.has(n));
chk('cada acción de index.html es una función global declarada en src/ ('+usadas.length+' usos)'+(faltan.length?' — faltan: '+faltan.join(', '):''),usadas.length>50&&faltan.length===0);

console.log('\n=== Todo src/ sin manejadores en línea ===');
// Ningún archivo de src/ puede volver a tener onclick="…" y compañía: la CSP
// sin 'unsafe-inline' los bloquearía. También pegado a una comilla o a un
// backtick (`${x?'disabled':`onclick="…"`}`), que el espacio no alcanzaba. Sus data-args van con &quot; porque viven
// dentro de strings de JS, o con ${argsAccion(…)} cuando llevan valores.
const ATRIBUTOS='accion|al-escribir|al-cambiar|al-enter|al-enfocar|al-salir|al-enviar|al-abrir|al-tocar|al-soltar';
const fuentes=[...new Set(Object.values(orden).flat())].filter(f=>f!=='src/app/acciones.js');
const conManejador=fuentes.filter(f=>/(?:^|[\s`'"])on[a-z]+=["'\\]/m.test(fs.readFileSync(path.join(raiz,f),'utf8')));
chk('ningún archivo de src/ tiene onclick/oninput/onchange/onblur/… en línea'+(conManejador.length?' — '+conManejador.join(', '):''),conManejador.length===0);
const nombres=[],argsMalos=[];
for(const f of fuentes){
  const src=fs.readFileSync(path.join(raiz,f),'utf8');
  src.replace(new RegExp('data-(?:'+ATRIBUTOS+')="([^"$\'+]*)"(?:\\s+data-args(?:-[a-z-]+)?="([^"]*)")?','g'),(m,fn,args)=>{
    nombres.push(fn);
    if(args&&!/^(\$\{|'\+)/.test(args)){
      try{JSON.parse(args.replace(/&quot;/g,'"')).forEach(a=>{if(typeof a==='string'&&a.startsWith('$fn:'))nombres.push(a.slice(4));});}
      catch(e){argsMalos.push(f+': '+args);}
    }
  });
}
// Un mismo elemento con dos eventos no puede compartir un data-args: el
// navegador se queda con el primero y el otro evento recibiría argumentos ajenos.
const compartidos=[];
for(const f of fuentes){
  const src=fs.readFileSync(path.join(raiz,f),'utf8');
  for(const m of src.matchAll(/<[a-z]+\b(?:[^<>$]|\$(?!\{)|\$\{(?:[^{}]|\{[^{}]*\})*\})*>/g)){
    const eventos=(m[0].match(new RegExp('data-(?:'+ATRIBUTOS+')="','g'))||[]).length;
    if(eventos>1&&/\sdata-args="/.test(m[0]))compartidos.push(f+': '+m[0].slice(0,80));
  }
}
const conDos=fuentes.reduce((n,f)=>n+[...fs.readFileSync(path.join(raiz,f),'utf8').matchAll(/<[a-z]+\b(?:[^<>$]|\$(?!\{)|\$\{(?:[^{}]|\{[^{}]*\})*\})*>/g)].filter(m=>(m[0].match(new RegExp('data-(?:'+ATRIBUTOS+')="','g'))||[]).length>1).length,0);
chk('ningún elemento con dos eventos comparte data-args ('+conDos+' con dos o más)'+(compartidos.length?' — '+compartidos.join(' | '):''),compartidos.length===0);
const faltanSrc=[...new Set(nombres)].filter(n=>!declaradas.has(n));
chk('cada acción fija de src/ es una función global ('+nombres.length+' usos)'+(faltanSrc.length?' — faltan: '+faltanSrc.join(', '):''),nombres.length>300&&faltanSrc.length===0);
chk('cada data-args fijo de src/ es JSON válido'+(argsMalos.length?' — '+argsMalos.join(' | '):''),argsMalos.length===0);

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
