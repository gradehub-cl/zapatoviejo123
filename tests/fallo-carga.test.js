// Cuando algo no carga, toda la app lo dice igual y deja reintentar ahí mismo:
// nunca un «Vuelve a abrir esta sección» ni un vacío que parezca respuesta.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const raiz=__dirname+'/../';
const src=fs.readFileSync(raiz+'src/app/estado-y-notas.js','utf8');
const a=src.indexOf('function falloCargaHTML'),b=src.indexOf('\n}\n',src.indexOf('function pintarFalloCarga'))+3;
assert(a>0&&b>a);
const ctx={navigator:{onLine:true},String,esc:s=>String(s).replace(/</g,'&lt;')};
vm.createContext(ctx);vm.runInContext(src.slice(a,b),ctx);

let html=ctx.falloCargaHTML('tus <b>');
assert.match(html,/role="alert"/);assert.match(html,/No pudimos cargar tus &lt;b>\./);
assert.match(html,/Revisa tu conexión o intenta en un rato\./);assert.match(html,/>Reintentar</);
ctx.navigator.onLine=false;
assert.match(ctx.falloCargaHTML('x'),/Estás sin conexión\./,'sin señal se dice eso y no «revisa»');

const boton={disabled:false,textContent:'Reintentar'},caja={querySelector:()=>boton};let veces=0;
ctx.pintarFalloCarga(caja,'x',()=>veces++);
boton.onclick();
assert.equal(veces,1);assert.equal(boton.disabled,true,'un segundo toque no pide dos veces');assert.equal(boton.textContent,'Cargando…');
ctx.pintarFalloCarga(null,'x',()=>{});

// Ninguna pantalla vuelve a mandar a cerrar y abrir para reintentar.
const archivos=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.isDirectory()?archivos(path.join(d,f.name)):f.name.endsWith('.js')?[path.join(d,f.name)]:[]);
const malos=archivos(raiz+'src').filter(f=>/No pudimos[^'"`<]*\. (Vuelve a abrir esta|Cierra esta pantalla)/.test(fs.readFileSync(f,'utf8')));
assert.deepEqual(malos,[]);
console.log('PASS fallo-carga');
