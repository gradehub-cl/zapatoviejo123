// `body:has(…)` con algo después (`body:has(#modal.open) .screen`) obliga al
// navegador a revisar los estilos de TODA la página cada vez que cambia algo:
// en la app, cada cambio de pestaña, cada repintado y cada cuadro de una
// animación. En un Android modesto eran ~280 ms al abrir Estadísticas. Lo que
// hay encima de la app se refleja como clase de <body> (reflejarCapas).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const raiz=__dirname+'/../';
const css=fs.readFileSync(raiz+'styles.css','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('✓ '+n);};

const malos=(css.match(/[^{};]*\{/g)||[]).flatMap(s=>s.slice(0,-1).split(/,(?![^(]*\))/)).map(s=>s.trim())
  .filter(s=>/(^|[\s>])(html|body|:root|\.app-nativa)[\w.:()#-]*:has\((?:[^()]|\([^()]*\))*\)\s*[\s>+~]\s*\S/.test(s)&&/app-nativa/.test(s));
assert.deepEqual(malos,[],'reglas de la app que cuelgan de body:has(…)');
chk('ninguna regla de la app cuelga de body:has(…)',true);
for(const c of ['con-hoja','con-confirmacion','con-calculadora'])chk('el CSS usa .'+c,css.includes('.'+c));

const src=fs.readFileSync(raiz+'src/app/hojas-modales.js','utf8');
const desde=src.indexOf('function reflejarCapas()');
const abiertos=new Set(),clases=new Set();let calculadora=false;
const ctx={document:{
  getElementById:id=>({classList:{contains:c=>c==='open'&&abiertos.has(id)}}),
  querySelector:()=>calculadora?{}:null,
  body:{classList:{toggle:(c,v)=>v?clases.add(c):clases.delete(c)}},
}};
vm.createContext(ctx);vm.runInContext(src.slice(desde,src.indexOf('\n}',desde)+2),ctx);
const ver=()=>{ctx.reflejarCapas();return [...clases].sort().join(' ');};
chk('sin nada encima no hay clases',ver()==='');
abiertos.add('modal');chk('una hoja abierta',ver()==='con-hoja');
calculadora=true;chk('la calculadora',ver()==='con-calculadora con-hoja');
abiertos.add('confirm-overlay');chk('una confirmación sobre la hoja',ver()==='con-calculadora con-confirmacion con-hoja');
abiertos.clear();chk('al cerrar todo se limpian, aunque el contenido siga en la hoja',ver()==='');
console.log(`\nEstilos sin body:has: ${ok} comprobaciones OK`);
