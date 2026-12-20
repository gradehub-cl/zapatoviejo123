const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const mk=fs.readFileSync(process.env.GRADEHUB_MARKETPLACE||path.join(raiz,'marketplace.js'),'utf8');
const html=fs.readFileSync(process.env.GRADEHUB_INDEX||path.join(raiz,'index.html'),'utf8');

const stub={addEventListener(){},querySelector(){return stub;},querySelectorAll(){return [];},style:{},classList:{add(){},remove(){}},dataset:{}};
const ctx={
  console,setTimeout,clearTimeout,
  document:{getElementById(){return stub;}},
  S:{tenant:'uc',carrera:'ING'},currentUser:null,supabaseClient:null,
  esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])),
};
vm.createContext(ctx);vm.runInContext(mk,ctx);
const val=exp=>vm.runInContext(exp,ctx);
let ok=0,fail=0;
const chk=(nombre,pasa)=>{console.log(`  ${pasa?'OK  ':'FAIL'} ${nombre}`);pasa?ok++:fail++;};

console.log('\n=== El estudiante tiene una puerta general, separada de sus notas ===');
chk('Inicio ofrece explorar clases aunque la persona no sea profesora',
  /id="home-clases"/.test(html)&&/data-accion="openCatalogoClases"/.test(html));
chk('existe un filtro puro que no recibe ni inspecciona ramos del estudiante',
  val("typeof prepararCatalogoClases==='function'")&&
  !/\bS\.ramos\b/.test(val('prepararCatalogoClases.toString()')));

const anuncios=[
  {id:'b',tenant:'uc',estado:'publicado',titulo:'Refuerzo semanal',descripcion:'Práctica guiada',ramos_siglas:['MAT1620'],vence_at:'2099-07-01T00:00:00Z'},
  {id:'a',tenant:'uc',estado:'publicado',titulo:'Otra clase',descripcion:'Ejercicios',ramos_siglas:['MAT1610'],vence_at:'2099-06-01T00:00:00Z'},
  {id:'viejo',tenant:'uc',estado:'publicado',titulo:'Vencido',descripcion:'No debe salir',ramos_siglas:['MAT1200'],vence_at:'2000-01-01T00:00:00Z'},
  {id:'pausa',tenant:'uc',estado:'pausado',titulo:'Pausado',descripcion:'No debe salir',ramos_siglas:['MAT1100'],vence_at:null},
];
ctx.anuncios=anuncios;ctx.nombres={MAT1620:'Cálculo II',MAT1610:'Cálculo I'};
if(val("typeof prepararCatalogoClases==='function'")){
  const porNombre=val("prepararCatalogoClases(anuncios,'calculo ii',nombres,{ahora:Date.parse('2026-09-22')})");
  chk('buscar por nombre tolera tildes y encuentra la sigla correspondiente',porNombre.length===1&&porNombre[0].id==='b');
  const todos=val("prepararCatalogoClases(anuncios,'',nombres,{ahora:Date.parse('2026-09-22')})");
  chk('solo muestra anuncios publicados y vigentes',todos.length===2&&!todos.some(a=>a.id==='viejo'||a.id==='pausa'));
  chk('sin búsqueda ordena establemente por ramo',todos.map(a=>a.id).join(',')==='a,b');
}else{
  chk('buscar por nombre tolera tildes y encuentra la sigla correspondiente',false);
  chk('solo muestra anuncios publicados y vigentes',false);
  chk('sin búsqueda ordena establemente por ramo',false);
}

console.log('\n=== El botón de contacto no acepta esquemas activos ===');
const tieneEnlace=val("typeof enlaceContactoClase==='function'");
chk('hay un constructor explícito para cada canal de contacto',tieneEnlace);
if(tieneEnlace){
  chk('WhatsApp conserva solo un teléfono plausible',val("enlaceContactoClase('whatsapp','+56 9 1234 5678')")==='https://wa.me/56912345678');
  chk('Instagram acepta usuario, no una URL arbitraria',val("enlaceContactoClase('instagram','@profe.calculo')")==='https://www.instagram.com/profe.calculo/'&&val("enlaceContactoClase('instagram','javascript:alert(1)')")==='');
  // Esta aserción esperaba `mailto:profe%40example.cl` hasta el 2026-09-23:
  // fijaba lo que el código hacía, no lo que corresponde. El `@` es el
  // separador del destinatario y el RFC 6068 no lo admite escapado — con %40
  // hay clientes que abren el mensaje sin destino o no lo abren.
  chk('correo solo genera mailto para una dirección válida',val("enlaceContactoClase('email','profe@example.cl')")==='mailto:profe@example.cl'&&val("enlaceContactoClase('email','no es correo')")==='');
}

console.log('\n=== Mientras se buscan las clases: esqueleto en la app, texto en la web ===');
{
  // esqueletoHTML vive en app.js (src/app/estado-y-notas.js); aquí solo se carga marketplace.js.
  vm.runInContext(fs.readFileSync(path.join(raiz,'src/app/estado-y-notas.js'),'utf8').match(/function esqueletoHTML[\s\S]*?\n}/)[0],ctx);
  const nodos={},nodo=id=>(nodos[id]=nodos[id]||{...stub,textContent:'',innerHTML:'',value:'',checked:false,validity:{badInput:false},setAttribute(){},
    querySelector(sel){return sel==='.catalogo-reintentar'&&this.innerHTML.includes('catalogo-reintentar')?stub:null;}});
  ctx.document.getElementById=nodo;
  const pintar=(estado,app)=>{ctx.enAppNativa=()=>app;val(`estadoCargaCatalogo='${estado}';renderCatalogoClases('')`);
    return {estado:nodo('catalogo-clases-estado').textContent,resultados:nodo('catalogo-clases-resultados').innerHTML};};
  const reintentar='<button type="button" class="catalogo-reintentar">Reintentar</button>';
  const app=pintar('cargando',true);
  chk('app: los resultados anuncian la carga con role="status" y aria-label',
    app.resultados.startsWith('<div class="esqueleto catalogo-esqueleto" role="status" aria-label="Buscando clases publicadas"><div aria-hidden="true">'));
  chk('app: tres tarjetas con la forma de la real, ocultas al lector de pantalla',
    (app.resultados.split('<div aria-hidden="true">')[1].match(/<div class="catalogo-clase-card">/g)||[]).length===3&&
    ['esq-circulo','catalogo-esq-titulo','esq-barra corta catalogo-esq-ramo','catalogo-esq-precio'].every(c=>app.resultados.split(c).length===4));
  chk('app: sin texto visible en el estado, ni SVG ni imágenes',app.estado===''&&!/<svg|<img/.test(app.resultados));
  chk('app: la cabecera ya trae el esqueleto, sin esperar a un repintado',
    /id="catalogo-clases-estado" role="status" aria-live="polite"><\/p>\s*<div class="catalogo-clases-resultados" id="catalogo-clases-resultados" aria-busy="true"><div class="esqueleto catalogo-esqueleto"/.test(val('cabeceraCatalogoClasesHTML()')));
  const web=pintar('cargando',false);
  chk('web: resultados vacíos y el texto de siempre',web.resultados===''&&web.estado==='Buscando clases publicadas…');
  chk('web: la cabecera queda igual que antes',
    val('cabeceraCatalogoClasesHTML()').includes('<p class="catalogo-clases-estado" id="catalogo-clases-estado" role="status" aria-live="polite">Buscando clases publicadas…</p>\n    <div class="catalogo-clases-resultados" id="catalogo-clases-resultados" aria-busy="true"></div>'));
  delete ctx.enAppNativa;
  chk('sin enAppNativa definida se comporta como la web',val(`estadoCargaCatalogo='cargando';cargaCatalogoClases().resultados`)==='');
  for(const [nombre,esApp] of [['app',true],['web',false]]){
    const e=pintar('error',esApp);
    chk(`${nombre}: el error conserva su mensaje y «Reintentar»`,e.resultados===reintentar&&/^No pudimos cargar las clases\./.test(e.estado));
  }
  const css=fs.readFileSync(path.join(raiz,'styles.css'),'utf8');
  chk('el alto de la tarjeta del esqueleto está junto a .catalogo-clase-card, sin !important',
    /\n\.catalogo-clase-bloque\{[^\n]*\n\/\*[^]*?\*\/\n\.catalogo-esqueleto\{/.test(css)&&/\.catalogo-esqueleto \.catalogo-clase-card\{min-height:332px;\}/.test(css)&&
    !css.split('\n').some(l=>/catalogo-esq/.test(l)&&/!important/.test(l)));
  val("estadoCargaCatalogo='listo'");ctx.document.getElementById=()=>stub;
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
