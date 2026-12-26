// El aviso de abajo (toast) se vacía al irse. Antes solo quedaba transparente:
// VoiceOver seguía leyendo el texto viejo y un «Deshacer» invisible funcionaba.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const fuente=fs.readFileSync(path.join(__dirname,'../src/app/estado-y-notas.js'),'utf8');
const codigo=fuente.slice(fuente.indexOf('let _toastTimer=null;'),fuente.indexOf('// ¿Está disponible localStorage?'));
let ahora=0,n=0;const pendientes=new Map();
const avanzar=ms=>{const fin=ahora+ms;for(;;){const s=[...pendientes].filter(([,x])=>x.en<=fin).sort((a,b)=>a[1].en-b[1].en)[0];if(!s)break;ahora=s[1].en;pendientes.delete(s[0]);s[1].f();}ahora=fin;};
const clases=new Set(),toast={style:{},hijos:[],_t:'',get textContent(){return this._t;},set textContent(v){this._t=v;this.hijos=[];},
  classList:{add:c=>clases.add(c),remove:(...c)=>c.forEach(x=>clases.delete(x))},appendChild(b){this.hijos.push(b);}};
const ctx={document:{getElementById:()=>toast,createElement:()=>({addEventListener(_,f){this.tocar=f;}})},
  setTimeout:(f,ms)=>{pendientes.set(++n,{f,en:ahora+ms});return n;},clearTimeout:id=>pendientes.delete(id)};
vm.createContext(ctx);vm.runInContext(codigo,ctx);

ctx.showToast('Nota guardada');avanzar(2700);
assert.equal(toast.textContent,'Nota guardada');assert(clases.has('show'),'mientras se ve, tiene su texto');
avanzar(1000);assert(!clases.has('show'));assert.equal(toast.textContent,'','al irse queda vacío');

let deshecho=0;ctx.showToast('Nota borrada',false,{alTocar:()=>deshecho++});
assert.equal(toast.hijos.length,1);avanzar(7000);assert.equal(toast.hijos.length,0,'sin botón invisible');

// Un aviso nuevo mientras el anterior se va no se borra antes de tiempo.
ctx.showToast('Uno');avanzar(2900);ctx.showToast('Dos');avanzar(1000);
assert.equal(toast.textContent,'Dos');assert(clases.has('show'));avanzar(3000);

// Deshacer que a su vez avisa: queda el aviso nuevo.
ctx.showToast('Nota borrada',false,{alTocar:()=>{deshecho++;ctx.showToast('Nota de vuelta');}});
toast.hijos[0].tocar();avanzar(1000);assert.equal(deshecho,1);assert.equal(toast.textContent,'Nota de vuelta');
console.log('PASS aviso: se vacía al irse, sin texto ni «Deshacer» invisibles.');
