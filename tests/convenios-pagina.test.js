// Página de convenios para estudiantes (convenios.html, Lucas 2026-12-14),
// hermana de /profes y /centros. Cuida que la lista no publique un código o un
// descuento a medias, que lo +18 lo diga, que no prometa datos y que se publique.
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let fallas=0;const chk=(n,ok)=>{console.log((ok?'  ✓ ':'  ✗ ')+n);if(!ok)fallas++;};
const html=leer('convenios.html');
const texto=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').toLowerCase();
console.log('\n=== Página de convenios ===');
let lista=null;
try{lista=JSON.parse((html.match(/<script type="application\/json" id="convenios-datos">([\s\S]*?)<\/script>/)||[])[1]);}catch(e){}
chk('la lista de convenios es JSON válido',Array.isArray(lista));
lista=lista||[];
chk('cada convenio tiene id único y marca',lista.every(c=>/^[a-z0-9-]+$/.test(c.id)&&c.marca)&&new Set(lista.map(c=>c.id)).size===lista.length);
chk('estado es «activo» o «pronto»',lista.every(c=>c.estado==='activo'||c.estado==='pronto'));
chk('un convenio activo tiene beneficio y código',lista.filter(c=>c.estado==='activo').every(c=>c.beneficio&&c.codigo));
chk('uno «pronto» no publica código ni descuento',lista.filter(c=>c.estado==='pronto').every(c=>!c.codigo&&!c.beneficio));
chk('la tienda va por https',lista.every(c=>!c.url||/^https:\/\//.test(c.url)));
chk('Deep lleva el aviso +18 por la cafeína',lista.filter(c=>c.id==='deep').every(c=>/cafeína/i.test(c.mayores18||'')));
chk('la página explica el +18',/\+18/.test(texto)&&/mayores de 18/.test(texto));
chk('promete que ninguna marca recibe tus datos',/ninguna marca recibe/.test(texto));
chk('las marcas tienen cómo escribir',/href="mailto:gradehub\.app@gmail\.com\?subject=Convenio/.test(html));
chk('el código se pinta como texto, no como HTML',!/innerHTML\s*=\s*[^;]*\bc\./.test(html));
chk('no carga la app',!/<script[^>]+src="[^"]*(app|marketplace|app-session)\.js/.test(html));
chk('el canonical es la URL final',html.includes('<link rel="canonical" href="https://gradehub.cl/convenios"/>'));
chk('tiene su tarjeta para compartir',html.includes('content="https://gradehub.cl/og-convenios.png"')&&fs.existsSync(path.join(raiz,'og-convenios.png')));
chk('solo usa la clave publicable',!/sb_secret_/.test(html));
chk('curvas con nombre, no cubic-bezier sueltos',(html.match(/cubic-bezier\(/g)||[]).length===(html.match(/--ease-[\w-]+:cubic-bezier\(/g)||[]).length);
chk('todo :hover detrás de @media(hover:hover)',html.split('\n').filter(l=>/:hover[^{]*\{/.test(l)).every(l=>/hover:hover/.test(l)));
chk('respeta reducir movimiento',/prefers-reduced-motion: reduce/.test(html));
chk('se publica',leer('.github/workflows/deploy.yml').includes('convenios.html')&&leer('.github/workflows/deploy.yml').includes('og-convenios.png')&&leer('sitemap.xml').includes('https://gradehub.cl/convenios'));
chk('la portada enlaza a la página',leer('index.html').includes('href="/convenios"'));
if(fallas){console.error(fallas+' fallas');process.exit(1);}
