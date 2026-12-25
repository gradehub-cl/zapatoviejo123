// La presentación del Wrapped (wrapped.js) no va en el arranque: en la web
// solo la abre la vista previa de administración, y en la app se baja al ver
// la tarjeta en Inicio. Mismo cargador que profesor.js (catalogo-carga.js).
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const orden=JSON.parse(leer('src/orden.json'));

chk('wrapped.js es un bundle que termina marcándose como cargado',Array.isArray(orden['wrapped.js'])
  &&orden['wrapped.js'].at(-1)==='src/wrapped/fin-de-archivo.js'&&/GH_CARGADO[\s\S]*'wrapped\.js'\]=true/.test(leer('src/wrapped/fin-de-archivo.js')));
chk('el HTML no lo pide al abrir',!/wrapped\.js/.test(leer('index.html')));
chk('el service worker guarda la copia versionada',/RECURSOS_ADICIONALES = [^\n]*wrapped\\\.js/.test(leer('sw.js')));
chk('el deploy lo publica y lo declara',/ profesor\.js wrapped\.js /.test(leer('.github/workflows/deploy.yml'))&&/^\/wrapped\.js$/m.test(leer('_headers')));

// Fuera de wrapped.js solo se nombran sus dos entradas; la tarjeta además
// cierra una presentación abierta, que solo existe si wrapped.js ya llegó.
const nombres=new Set();
for(const f of orden['wrapped.js'])for(const m of leer(f).matchAll(/^(?:async\s+)?function\s*([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm))nombres.add(m[1]||m[2]);
const ENTRADAS=['abrirWrapped','abrirWrappedVistaPrevia'];
const PERMITIDOS={'src/render-main/wrapped-inicio.js':[...ENTRADAS,'contextoWrappedVigente','cerrarWrapped']};
const fuera=[];
for(const [bundle,fuentes] of Object.entries(orden)){
  if(bundle==='wrapped.js')continue;
  for(const f of fuentes){
    const s=leer(f).replace(/\/\/[^\n]*/g,'');
    for(const n of nombres){
      if(!new RegExp('(?<![\\w$.-])'+n.replace(/\$/g,'\\$')+'(?![\\w$])').test(s))continue;
      if(!(PERMITIDOS[f]||ENTRADAS).includes(n))fuera.push(f+' → '+n);
    }
  }
}
chk('fuera de wrapped.js solo se nombran sus entradas'+(fuera.length?': '+fuera.join(', '):''),!fuera.length);
const inicio=leer('src/render-main/wrapped-inicio.js');
chk('cada entrada pasa por llamarDiferido',ENTRADAS.every(n=>new RegExp(`function ${n}\\(\\.\\.\\.a\\)\\{return llamarDiferido\\('wrapped\\.js',${n},a\\);\\}`).test(inicio)));
chk('la tarjeta solo cierra la presentación si está abierta',
  [...inicio.matchAll(/(contextoWrappedVigente|cerrarWrapped)\(/g)].every(m=>/_wrapped&&[^;]*$/.test(inicio.slice(inicio.lastIndexOf('if(',m.index),m.index))));

// La entrada llama a la función de verdad cuando llega, y si no, avisa.
const fuente=leer('src/app/catalogo-carga.js');
const cargador=fuente.slice(fuente.indexOf('function versionCargaDiferida'),fuente.indexOf('function cargarMallasUC'))
  +fuente.slice(fuente.indexOf('const _diferidosPendientes'),fuente.indexOf('function panelProfesorCargado'));
async function probar(){
  let responder='ok';
  const ctx={toasts:[],setTimeout,clearTimeout,showToast(t){ctx.toasts.push(t);},
    document:{querySelector:()=>({content:'abc1234'}),createElement:()=>({remove(){}}),
      head:{appendChild(s){setTimeout(()=>{
        if(responder==='ok'){vm.runInContext('function abrirWrapped(x){return "real:"+x;}',ctx);ctx.GH_CARGADO={'wrapped.js':true};}
        responder==='error'?s.onerror():s.onload();},0);}}}};
  ctx.globalThis=ctx;vm.createContext(ctx);
  vm.runInContext(cargador+"\nfunction abrirWrapped(...a){return llamarDiferido('wrapped.js',abrirWrapped,a);}",ctx);
  responder='error';
  chk('sin red: avisa y no se llama a sí misma',await ctx.abrirWrapped(1)===undefined&&ctx.toasts.length===1);
  responder='corto';
  chk('un archivo cortado tampoco',await ctx.abrirWrapped(1)===undefined&&ctx.toasts.length===2);
  responder='ok';
  chk('al llegar, llama a la de verdad con los mismos argumentos',await ctx.abrirWrapped('hoja')==='real:hoja');
  chk('después ya es la de verdad',ctx.abrirWrapped('x')==='real:x');
}
probar().then(()=>{console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);},e=>{console.error(e);process.exit(1);});
