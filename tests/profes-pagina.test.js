// Página para profesores particulares (profes.html, Lucas 2026-12-13).
// Cuida tres cosas: que la tarifa sea la de la app, que el texto nunca
// sugiera que el profe ve notas o identidades, y que sea una página suelta.
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let fallas=0;const chk=(n,ok)=>{console.log((ok?'  ✓ ':'  ✗ ')+n);if(!ok)fallas++;};
const html=leer('profes.html');
const fuente=leer('src/marketplace/campanas-precio.js');
const tarifaApp=JSON.parse(fuente.match(/const TARIFA_CAMPANA=(\{[^}]+\})/)[1].replace(/(\w+):/g,'"$1":'));
const tarifaPagina=JSON.parse(html.match(/var TARIFA=(\{[^}]+\})/)[1].replace(/(\w+):/g,'"$1":'));
console.log('\n=== Página de profes ===');
chk('la tarifa de la página es la de la app',JSON.stringify(tarifaApp)===JSON.stringify(tarifaPagina));
const clp=n=>'$'+n.toLocaleString('es-CL').replace(/,/g,'.');
['dia','vista','apertura','contacto'].forEach(k=>chk(`muestra ${clp(tarifaApp[k])} (${k})`,html.includes('<b>'+clp(tarifaApp[k]).replace(/(\d)(?=(\d{3})+$)/g,'$1.')+'</b>')));
const texto=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').toLowerCase();
chk('nunca dice «reprobando» ni «promedio»',!/reprob|promedio/.test(texto));
chk('no habla de las notas del estudiante',!/\bnotas? (del|de los|de tus) (estudiante|alumno)/.test(texto)&&!/sus notas/.test(texto));
chk('dice que el profe no ve quién',texto.includes('nunca quiénes'));
chk('las acciones llevan a la entrada de profesor',(html.match(/href="\/\?dar-clases"/g)||[]).length>=2);
chk('no carga la app',!/<script[^>]+src="[^"]*(app|marketplace|app-session)\.js/.test(html));
chk('el canonical es la URL final',html.includes('<link rel="canonical" href="https://gradehub.cl/profes"/>'));
chk('tiene su tarjeta para compartir',html.includes('content="https://gradehub.cl/og-profes.png"')&&fs.existsSync(path.join(raiz,'og-profes.png')));
chk('solo usa la clave publicable',!/sb_secret_/.test(html)&&/sb_publishable_/.test(html));
chk('se publica',leer('.github/workflows/deploy.yml').includes('profes.html')&&leer('sitemap.xml').includes('https://gradehub.cl/profes'));
if(fallas){console.error(fallas+' fallas');process.exit(1);}
