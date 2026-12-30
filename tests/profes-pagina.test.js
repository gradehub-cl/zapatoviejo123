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
// La comparación con Instagram cobra todo lo que paga el profe, no solo las vistas.
{
  const REAL=JSON.parse(html.match(/var REAL=(\{[^}]+\})/)[1].replace(/(\w+):/g,'"$1":'));
  const n=500,abren=Math.round(n*REAL.abrieron/REAL.vieron),escriben=Math.round(n*REAL.escribieron/REAL.vieron);
  const total=7*tarifaApp.dia+n*tarifaApp.vista+abren*tarifaApp.apertura+escriben*tarifaApp.contacto;
  chk('la comparación incluye aperturas y contactos',/return DIAS\*TARIFA\.dia\+n\*TARIFA\.vista\+abren\(n\)\*TARIFA\.apertura\+escriben\(n\)\*TARIFA\.contacto/.test(html));
  chk('la cifra inicial es la de la fórmula',html.includes('id="v-gh" class="num">$'+(total/1000).toFixed(3)+'<'));
  const miles=x=>String(x).replace(/(\d)(?=(\d{3})+$)/g,'$1.');
  chk('la cuenta usa las campañas que se muestran',html.includes('<b>'+miles(REAL.vieron)+'</b>')&&html.includes('<b>'+REAL.abrieron+'</b>')&&html.includes('<b>'+REAL.escribieron+'</b>'));
  // El ejemplo del panel tiene que cuadrar con la tarifa: 7 días, 412, 61 y 6.
  const ejemplo=7*tarifaApp.dia+412*tarifaApp.vista+61*tarifaApp.apertura+6*tarifaApp.contacto;
  chk('el gasto del panel de ejemplo cuadra con la tarifa',html.includes('$'+(ejemplo/1000).toFixed(3)+' de $15.000'));
}
chk('el precio se dice «desde», porque abrir y escribir se cobran aparte',!/pagas \$10 por/.test(texto)&&texto.includes('desde $10 por estudiante'));
{
  // Si se prende Android en Inicio, esta respuesta deja de ser cierta.
  const android=/const RECOMENDACIONES_INICIO_ANDROID=true;/.test(leer('src/marketplace/recomendacion-inicio.js'));
  chk('dice dónde aparece, y calza con lo que hace la app',texto.includes('en la app del celular aparece solo en apoyo')===!android&&texto.includes('¿dónde aparece mi anuncio?'));
}
chk('sin JavaScript se lee todo',!/^  \.rev\{opacity:0/m.test(html));
if(fallas){console.error(fallas+' fallas');process.exit(1);}
