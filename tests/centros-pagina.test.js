// Página para centros de alumnos (centros.html, Lucas 2026-12-13), hermana de
// profes.html. Cuida que el texto nunca prometa ver a una persona, que el
// botón lleve a la postulación de la cuenta de CA y que sea una página suelta.
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let fallas=0;const chk=(n,ok)=>{console.log((ok?'  ✓ ':'  ✗ ')+n);if(!ok)fallas++;};
const html=leer('centros.html');
const texto=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').toLowerCase();
console.log('\n=== Página de centros de alumnos ===');
chk('dice que el CA no ve quién',texto.includes('nunca quiénes'));
chk('promete el mínimo de 30 cuentas',/30 cuentas o más/.test(texto));
chk('nunca la nota de una persona',/nunca[^.]{0,40}(la nota de nadie|notas de una persona)/.test(texto));
chk('el estudiante puede silenciar los avisos',/silenciar/.test(texto));
chk('las acciones llevan a la postulación de CA',(html.match(/href="\/\?centro"/g)||[]).length>=3);
chk('usa los nombres del espacio en la app',['Avisos a tu carrera','Choques de evaluaciones','Ramos críticos','Ayudantías del CA','QR de bienvenida','Verificado por el CA','Encuestas','Alcance','Traspasar el mando'].every(n=>html.includes(n)));
chk('no carga la app',!/<script[^>]+src="[^"]*(app|marketplace|app-session)\.js/.test(html));
chk('el canonical es la URL final',html.includes('<link rel="canonical" href="https://gradehub.cl/centros"/>'));
chk('tiene su tarjeta para compartir',html.includes('content="https://gradehub.cl/og-centros.png"')&&fs.existsSync(path.join(raiz,'og-centros.png')));
chk('solo usa la clave publicable',!/sb_secret_/.test(html)&&/sb_publishable_/.test(html));
chk('curvas con nombre, no cubic-bezier sueltos',(html.match(/cubic-bezier\(/g)||[]).length===(html.match(/--ease-[\w-]+:cubic-bezier\(/g)||[]).length);
chk('todo :hover detrás de @media(hover:hover)',html.split('\n').filter(l=>/:hover[^{]*\{/.test(l)).every(l=>/hover:hover/.test(l)));
chk('se publica',leer('.github/workflows/deploy.yml').includes('centros.html')&&leer('.github/workflows/deploy.yml').includes('og-centros.png')&&leer('sitemap.xml').includes('https://gradehub.cl/centros'));
chk('la portada enlaza a la página',leer('index.html').includes('href="/centros"'));
if(fallas){console.error(fallas+' fallas');process.exit(1);}
