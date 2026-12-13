// Tamaño del texto del iPhone (informe web, mejora 20): la raíz escala con la
// preferencia de Dynamic Type, con tope, y fuera del iPhone no cambia nada.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const fuente=leer('src/app/tamano-texto.js');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
function correr({ios=true,soporta=true,px=17}={}){
  const estilo={removeProperty(k){delete this[k==='font-size'?'fontSize':k];}};
  const oyentes={};
  const doc={readyState:'complete',documentElement:{style:estilo},body:{appendChild(){}},visibilityState:'visible',
    createElement:()=>({style:{},setAttribute(){},remove(){}}),addEventListener:(t,f)=>{oyentes[t]=f;}};
  const ctx={document:doc,CSS:{supports:(p,v)=>soporta&&p==='font'&&v==='-apple-system-body'},getComputedStyle:()=>({fontSize:px+'px'}),
    enAppIOS:()=>ios,Math,parseFloat};
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  return {estilo,ctx,oyentes,cambiar:v=>{ctx.getComputedStyle=()=>({fontSize:v+'px'});}};
}
let r=correr({px:17});chk('con el tamaño por defecto la app queda igual',r.estilo.fontSize===undefined);
r=correr({px:21});chk('más grande en el iPhone: la raíz crece en esa proporción',/^calc\(1\.24 \* clamp\(/.test(r.estilo.fontSize||''));
r=correr({px:40});chk('con tope en 1,35×',/^calc\(1\.35 \*/.test(r.estilo.fontSize||''));
r=correr({px:12});chk('y nunca bajo 14 pt',/^calc\(0\.82 \*/.test(r.estilo.fontSize||''));
r=correr({ios:false,px:23});chk('fuera del iPhone no cambia nada',r.estilo.fontSize===undefined);
r=correr({soporta:false,px:23});chk('sin -apple-system-body (Android, la web) tampoco',r.estilo.fontSize===undefined);
r=correr({px:17});r.cambiar(21);r.oyentes.visibilitychange();chk('si se cambia en Ajustes, se aplica al volver',/^calc\(1\.24/.test(r.estilo.fontSize||''));
r.cambiar(17);r.oyentes.visibilitychange();chk('y vuelve al tamaño normal',r.estilo.fontSize===undefined);
const raizCss=(leer('styles.css').match(/^html\{font-size:(clamp\([^;]+\));\}/m)||[])[1];
chk('usa la misma raíz que styles.css',!!raizCss&&fuente.includes('* '+raizCss+')`'));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);if(fail)process.exit(1);
