// Teclado y mouse en computador (2026-12-22): la app se desplaza en el `.scroll`
// de cada pantalla, así que Av Pág, Espacio y las flechas no hacían nada hasta
// hacer clic adentro; Escape no salía de la ficha y volver perdía el foco.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'..','src/app/navegacion.js'),'utf8');
const ini=src.indexOf('// ─── TECLADO Y MOUSE EN COMPUTADOR'),fin=src.indexOf('// Drag continuo entre tabs');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function arnes({nativa=false,mouse=true}={}){
  const oyentes={cap:{},bur:{}},hechos=[];
  const clases=(...c)=>{const s=new Set(c);return {contains:x=>s.has(x),add:x=>s.add(x),remove:x=>s.delete(x)};};
  const zona=n=>({n,clientHeight:500,scrollHeight:2000,scrollTop:0,scrollBy(o){hechos.push([n,Math.round(o.top)]);}});
  const el=(id,...c)=>({id,classList:clases(...c),zona:zona(id),querySelector(){return this.zona;},focus(){hechos.push(['foco',id]);},setAttribute(k,v){this[k]=v;},getAttribute(){return id;}});
  const ids={};['modal','confirm-overlay','user-menu','screen-home','screen-agenda','screen-ramo','nav-home','nav-agenda'].forEach(i=>ids[i]=el(i));
  const app={classList:clases('tab-mode')},body={tagName:'BODY'},hoja=zona('hoja');
  const document={body,documentElement:{tagName:'HTML',classList:clases()},activeElement:body,getElementById:i=>ids[i]||null,
    querySelector:s=>s==='.app'?app:s==='#modal .modal-sheet'?hoja:null,querySelectorAll:()=>[],addEventListener(){}};
  const matchMedia=q=>({matches:/hover/.test(q)?mouse:false});
  const window={addEventListener(t,f,o){(o===true?oyentes.cap:oyentes.bur)[t]=f;}};
  const ctx=vm.createContext({document,window,matchMedia,navigator:{platform:'Win32'},NAV_TABS:['home','agenda'],currentTab:'home',enAppNativa:()=>nativa,
    showTab:t=>hechos.push(['tab',t]),goHome:()=>hechos.push(['volver'])});
  vm.runInContext(src.slice(ini,fin),ctx);
  const tecla=(key,extra={},entremedio)=>{const e={key,target:document.activeElement,defaultPrevented:false,preventDefault(){this.defaultPrevented=true;},...extra};
    oyentes.cap.keydown(e);if(entremedio)entremedio();oyentes.bur.keydown(e);return e;};
  return {ids,document,hechos,tecla,oyentes,body};
}

console.log('=== Desplazar sin hacer clic antes ===');
{const a=arnes();a.tecla('PageDown');chk('Av Pág baja la pantalla abierta',JSON.stringify(a.hechos)==='[["screen-home",440]]');}
{const a=arnes();a.ids['screen-ramo'].classList.add('active');a.tecla(' ',{shiftKey:true});chk('Mayús + Espacio sube la ficha',a.hechos[0][0]==='screen-ramo'&&a.hechos[0][1]<0);}
{const a=arnes();a.ids.modal.classList.add('open');a.tecla('ArrowDown');chk('con una hoja abierta mueve la hoja, no el fondo',a.hechos[0][0]==='hoja');}
{const a=arnes();a.document.activeElement={tagName:'INPUT'};const e=a.tecla('ArrowDown');chk('en un campo de texto no toca nada',!a.hechos.length&&!e.defaultPrevented);}
{const a=arnes();a.oyentes.bur.wheel({target:a.body,deltaY:120,deltaMode:0});chk('la rueda sobre el margen también baja',a.ids['screen-home'].zona.scrollTop===120);}

console.log('\n=== Escape y pestañas ===');
{const a=arnes();a.ids['screen-ramo'].classList.add('active');a.tecla('Escape');chk('Escape sale de la ficha',JSON.stringify(a.hechos)==='[["volver"]]');}
{const a=arnes();a.ids['screen-ramo'].classList.add('active');a.ids.modal.classList.add('open');
 a.tecla('Escape',{},()=>a.ids.modal.classList.remove('open'));chk('el Escape que cierra una hoja no saca además de la ficha',!a.hechos.length);}
{const a=arnes();a.tecla('2',{altKey:true,code:'Digit2'});chk('Alt + 2 abre la segunda pestaña',a.hechos[0][1]==='agenda');}
{const a=arnes();a.document.activeElement={tagName:'INPUT'};a.tecla('@',{altKey:true,code:'Digit2'});chk('Opción + 2 escribe @ en un campo del Mac y no cambia de pestaña',!a.hechos.length);}
{const a=arnes();a.tecla('9',{altKey:true,code:'Digit9'});a.tecla('2',{code:'Digit2'});chk('un número suelto o sin pestaña no hace nada',!a.hechos.length);}

console.log('\n=== Solo en computador ===');
{const a=arnes({nativa:true});a.ids['screen-ramo'].classList.add('active');a.tecla('Escape');a.tecla('PageDown');chk('la app nativa no cambia (su Atrás manda un Escape)',!a.hechos.length);}
{const a=arnes({mouse:false});a.tecla('PageDown');chk('sin mouse no se interviene',!a.hechos.length);}
// Todo src/ comparte ámbito global: una función con nombre repetido pisa a la
// otra sin error (pasó con appALaVista, que ya era de Amigos).
{const leer=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.isDirectory()?leer(path.join(d,f.name)):f.name.endsWith('.js')?[fs.readFileSync(path.join(d,f.name),'utf8')]:[]);
 const todo=leer(path.join(__dirname,'..','src')).join('\n'),nombres=[...src.slice(ini,fin).matchAll(/^function (\w+)/gm)].map(m=>m[1]);
 const repetidos=nombres.filter(n=>[...todo.matchAll(new RegExp('^(?:async )?function '+n+'\\b','gm'))].length!==1);
 chk('ninguna función de este bloque repite nombre en src/'+(repetidos.length?': '+repetidos:''),nombres.length>5&&!repetidos.length);}
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
