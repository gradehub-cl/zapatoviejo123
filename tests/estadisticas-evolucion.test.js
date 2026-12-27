// Series sintéticas: el gráfico consulta el motor real sin guardar ni inventar historia.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return[]},focus(){}});
const stub=el(),ctx={console,setTimeout,clearTimeout,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:el,addEventListener(){},documentElement:stub,body:stub,querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){throw Error('No se debe persistir al ver el gráfico')},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
const nota=(nombre,valor,extra={})=>({id:nombre,nombre,valor,peso:1,...extra});
const cat=(id,peso,notas,extra={})=>({id,nombre:id,peso,notas,...extra});
const ramo=(nombre,creditos,categorias,extra={})=>({id:nombre,nombre,creditos,categorias,gates:[],...extra});
function calcular(ramos){ctx.__ramos=ramos;run('S={tenant:"uc",ramos:__ramos,historial:[]}');const antes=run('JSON.stringify(S)');const serie=json('seriePromedioNotas(S.ramos)');assert.equal(run('JSON.stringify(S)'),antes);assert.equal(serie.at(-1)?.valor??null,run('gpa(S.ramos)'));return serie;}
let serie=calcular([ramo('Inventado',10,[cat('Controles',100,[
 nota('Con edición',6,{editadaEn:'2026-10-15T12:00:00Z'}),nota('Sin fecha A',3),nota('Fecha manda',5,{fecha:'2026-09-10',editadaEn:'2026-11-01T00:00:00Z'}),nota('Sin fecha B',4),nota('Mismo día',7,{fecha:'2026-09-10'}),nota('Pendiente',null)
])])]);
assert.deepEqual(serie.map(p=>p.nombre),['Sin fecha A','Sin fecha B','Fecha manda','Mismo día','Con edición']);
assert.equal(serie[0].valor,3,'comienza en el primer promedio real, no en 4');assert.equal(serie[0].delta,null);assert.equal(serie[1].delta,.5);assert.equal(serie[2].origen,'evaluacion');assert.equal(serie.at(-1).origen,'edicion');
assert.equal(run("fechaNotaEvolucion({valor:5,editadaEn:'2026-10-12T10:00:00Z'},{fecha:'2026-10-01'}).fecha"),'2026-10-01');
assert.equal(run("fechaNotaEvolucion({fecha:'2026-02-30'},{}).tiempo"),null);
ctx.__notas=serie;let mes=json("puntosRangoEvolucion('mes',__notas,[],[], '2026-2',new Date(2026,9,20))");assert.equal(mes.length,1);assert.equal(mes[0].nombre,'Con edición');
assert.equal(run("puntosRangoEvolucion('mes',__notas,[],[], '2026-2',new Date(2026,7,20)).length"),0,'sin fecha no se asigna a un mes');
// 20 SCT y 10 SCT: no se promedia directamente la lista de notas.
serie=calcular([ramo('Mayor',20,[cat('Prueba',100,[nota('Primera',6)])]),ramo('Menor',10,[cat('Prueba',100,[nota('Segunda',3)])])]);assert.equal(serie.at(-1).valor,5);
// Cátedra y laboratorio vinculado se evalúan en el mismo contexto de ramos.
serie=calcular([ramo('Cátedra',10,[cat('Prueba',100,[nota('Cátedra',6)])],{aporta:{ramo:'Laboratorio',peso:30,min:4}}),ramo('Laboratorio',0,[cat('Prueba',100,[nota('Laboratorio',4)])])]);assert(Math.abs(serie.at(-1).valor-5.4)<1e-8);
// Los descartes y las compuertas mandan también en cada paso intermedio.
serie=calcular([ramo('Descartes',10,[cat('Controles',100,[nota('Baja',1),nota('Alta',7),nota('Otra',5)],{dropLowest:{count:1}})])]);assert.equal(serie.at(-1).valor,6);
serie=calcular([ramo('Compuerta',10,[cat('Trabajo',80,[nota('Trabajo',7)]),cat('Requisito',20,[nota('Requisito',2)])],{gates:[{type:'min_grade_required',catId:'Requisito',min:4,cap:3.9}]})]);assert.equal(serie.at(-1).valor,3.9);
assert.deepEqual(calcular([]),[]);
// Semana calendario de Chile: lunes a domingo, sin asignar las notas sin fecha.
ctx.__semana=[['Domingo anterior','2026-11-01'],['Lunes','2026-11-02'],['Domingo','2026-11-08'],['Próximo lunes','2026-11-09']].map(([nombre,fecha])=>({nombre,...json(`fechaNotaEvolucion({fecha:'${fecha}'},{})`)})).concat({nombre:'Sin fecha',tiempo:null,fecha:null,origen:null});
assert.deepEqual(json("puntosRangoEvolucion('semana',__semana,[],[],null,new Date(2026,10,3,12))").map(p=>p.nombre),['Lunes','Domingo']);
// Semana, Mes y la fecha de una edición salen con el día de Chile, esté donde esté el teléfono.
const zonaOriginal=process.env.TZ;
try{
  for(const zona of ['America/Santiago','Europe/Madrid']){
    process.env.TZ=zona;
    assert.equal(new Date('2026-12-01T01:00:00Z').getDate(),zona==='Europe/Madrid'?1:30,'la zona de prueba quedó puesta');
    const rango=(tipo,notas,ahora)=>{
      ctx.__zona=notas.map(n=>({nombre:n.nombre,...json(`fechaNotaEvolucion(${JSON.stringify(n)},{})`)}));
      return json(`puntosRangoEvolucion('${tipo}',__zona,[],[],null,new Date('${ahora}')).map(p=>[p.nombre,textoFechaEvolucion(p).replace(/[.]/g,'').replace('-',' ')])`);
    };
    // 30-nov, 22:00 en Chile; en Madrid ya es 1 de diciembre.
    const deNoviembre=rango('mes',[{nombre:'Evaluación',fecha:'2026-11-20'},{nombre:'Edición',editadaEn:'2026-12-01T00:30:00Z'},{nombre:'Diciembre',fecha:'2026-12-01'}],'2026-12-01T01:00:00Z');
    assert.deepEqual(deNoviembre.map(p=>p[0]),['Evaluación','Edición'],'mes en '+zona);
    assert.equal(deNoviembre[1][1],'30 nov','fecha de la edición en '+zona);
    // Domingo 8-nov: la medianoche de Chile es a las 03:00Z.
    const notas=[{nombre:'Domingo anterior',fecha:'2026-11-01'},{nombre:'Lunes',fecha:'2026-11-02'},{nombre:'Domingo 23:30',editadaEn:'2026-11-09T02:30:00Z'},{nombre:'Lunes 00:30',editadaEn:'2026-11-09T03:30:00Z'}];
    assert.deepEqual(rango('semana',notas,'2026-11-09T02:45:00Z').map(p=>p[0]),['Lunes','Domingo 23:30'],'domingo en la noche en '+zona);
    assert.deepEqual(rango('semana',notas,'2026-11-09T03:45:00Z').map(p=>p[0]),['Lunes 00:30'],'lunes de madrugada en '+zona);
  }
}finally{
  if(zonaOriginal===undefined)delete process.env.TZ;
  else process.env.TZ=zonaOriginal;
}
calcular([ramo("Actual",10,[cat("Prueba",100,[nota("Actual",5)])])]);
run("rangoEvolucionStats='carrera'");assert(run('contenidoEvolucionStatsHTML()').includes('data-evolucion-rango="semestre" aria-pressed')||run("rangoEvolucionStats==='semestre'"));
assert.equal(run('rangoEvolucionStats'),'semestre','el valor anterior Carrera vuelve a Semestre sin escribir S');
run("rangoEvolucionStats='otro-valor'");run('tarjetaEvolucionStatsHTML(5)');assert.equal(run('rangoEvolucionStats'),'semestre');
// Segmentos rectos, no curvas; una sola nota es visible y explorable.
const h=run("rangoEvolucionStats='semestre';contenidoEvolucionStatsHTML()");assert(h.includes(' d="M'));assert(!/class="evolucion-linea" d="[^"]* C/.test(h));assert(h.includes('Ver línea de tiempo'));assert(h.includes('<ol'));assert(h.includes('role="slider"'));
// La línea punteada es la media del rango (Lucas, 15-12-2026), no el 4,0.
assert(h.includes('Media 5,00')&&!h.includes('4,0 · referencia'),'la clave nombra la media del rango');
calcular([ramo('<Inventado>',10,[cat('Prueba',100,[nota('<P1>',5)])])]);const unico=run('contenidoEvolucionStatsHTML()');assert(unico.includes('left:50.000%'));assert(unico.includes('&lt;P1&gt;'));assert(!unico.includes('<Inventado>'));assert(unico.includes('aria-valuemax="0"'));
assert(!run('contenidoEvolucionStatsHTML()').includes('data-evolucion-rango="carrera"'),'sin archivos no ofrece Carrera');
// Sin ninguna fecha, el eje dice qué nota es cada punta en vez de «Sin fecha» dos veces.
calcular([ramo('Sin fechas',10,[cat('Prueba',100,[nota('P1',5),nota('P2',4)])])]);
const eje=()=>run('contenidoEvolucionStatsHTML()').match(/stats-evolucion-fechas"[^>]*>(.*?)<\/div>/)[1];
assert.equal(eje(),'<span>Primera nota</span><span>Última nota</span>');
calcular([ramo('Una con fecha',10,[cat('Prueba',100,[nota('P1',5),nota('P2',4,{fecha:'2026-09-10'})])])]);
assert(/^<span>Primera nota<\/span><span>10 sep/i.test(eje()),eje());
// La línea de tiempo parte por cinco hitos recientes y conserva todo el detalle.
ctx.__hitos=Array.from({length:14},(_,i)=>({nombre:'Evaluación '+i,ramo:'Ramo propio',nota:4+i/10,valor:5,delta:i%2?-.1:.1,fecha:'2026-11-03',tiempo:new Date(2026,10,3).getTime(),origen:'evaluacion'}));
const linea=run('lineaTiempoEvolucionHTML(__hitos)');assert.equal((linea.match(/<li>/g)||[]).length,5);assert(linea.indexOf('Evaluación 13')<linea.indexOf('Evaluación 12'));assert(linea.includes('↑ +0,10'));assert(linea.includes('↓ −0,10'));assert(linea.includes('Ver más'));
// Lucas, 2026-11-03: la nota lleva el semáforo; promedio y variación conservan su color.
ctx.__colores=[3,4.5,6].map(nota=>({nombre:'Prueba',ramo:'Sintético',nota,valor:5,delta:.1}));
const colores=run('hitosEvolucionHTML(__colores,5)');
assert(colores.includes('<strong class="bad" style="color:'+run('getColor(3)')+'">3,00</strong>'));
assert(colores.includes('<strong class="warn" style="color:'+run('getColor(4.5)')+'">4,50</strong>'));
assert(colores.includes('<strong class="good" style="color:'+run('getColor(6)')+'">6,00</strong>'));
assert(colores.includes('Promedio 5,0 <span class="es-sube">↑ +0,10 puntos</span>'));
// El detalle del punto tocado no agrega «puntos» a «Sin cambio» ni a «Primer promedio».
ctx.__detalle=[null,0,.1].map((delta,i)=>({nombre:'Control '+i,ramo:'Sintético',nota:5,valor:5+i/10,delta,fecha:'2026-10-2'+i,tiempo:new Date(2026,9,20+i).getTime(),origen:'evaluacion'}));
const detalles=[...run("rangoEvolucionStats='semestre';cacheEvolucionStats={clave:JSON.stringify([S.tenant,S.ramos]),puntos:__detalle};contenidoEvolucionStatsHTML()").matchAll(/data-detalle="([^"]*)"/g)].map(m=>m[1]);
assert.equal(detalles.length,3);
assert(detalles[0].endsWith(' · Primer promedio'),detalles[0]);
assert(detalles[1].endsWith(' · Nota 5,00 · Sin cambio'),detalles[1]);
assert(detalles[2].endsWith(' · +0,10 puntos'),detalles[2]);
assert(!detalles.join('|').includes('Sin cambio puntos'));
const barra=run('avanceSemestreHTML(36)');assert(barra.includes('width:36%')&&barra.includes('aria-valuenow="36"')&&barra.includes('36% del semestre evaluado'));
// El rango no vuelve a pedir datos ni repinta otros bloques ni mueve el scroll.
// La tarjeta vive en Inicio y en Estadísticas: el rango repinta las dos (antes
// un id repetido hacía que Estadísticas cambiara la de Inicio) y el foco vuelve
// solo a la que se tocó.
const scroll={scrollTop:411},focos=[];
const zonaFalsa=nombre=>({innerHTML:'',closest:sel=>sel==='.scroll'?scroll:null,querySelector:()=>({focus(o){assert.equal(o.preventScroll,true);focos.push(nombre);}})});
const zonaInicio=zonaFalsa('inicio'),zona=zonaFalsa('stats');
ctx.document.querySelectorAll=sel=>{assert.equal(sel,'[data-evolucion-contenido]');return [zonaInicio,zona];};
const botonStats={closest:sel=>{assert.equal(sel,'[data-evolucion-contenido]');return zona;}};ctx.__boton=botonStats;
run('enlazarGraficosEvolucion=()=>{}');const antes=run('JSON.stringify(S)');run("cambiarRangoEvolucionStats('mes',__boton)");assert.equal(scroll.scrollTop,411);assert.equal(run('JSON.stringify(S)'),antes);
assert(zona.innerHTML&&zona.innerHTML===zonaInicio.innerHTML,'las dos tarjetas quedan con el mismo rango');
assert.deepEqual(focos,['stats'],'el foco vuelve a la tarjeta tocada, no a la de Inicio');
assert(/data-args="\[&quot;semana&quot;,&quot;\$this&quot;\]"/.test(zona.innerHTML),'el botón se pasa a sí mismo');
assert(!/id="stats-evolucion-contenido"|id="stats-evolucion-hitos"/.test(run('tarjetaEvolucionStatsHTML(5)')),'sin id repetibles en las zonas');
assert(/id="stats-evolucion-titulo"/.test(run('tarjetaEvolucionStatsHTML(5)')),'la tarjeta se nombra con su título');
const html=zona.innerHTML;run("cambiarRangoEvolucionStats('invalido');cambiarRangoEvolucionStats('carrera')");assert.equal(zona.innerHTML,html);
// Cache de lectura: alternar rangos no vuelve a recorrer cientos de notas.
calcular([ramo('Muchos',10,[cat('Pruebas',100,Array.from({length:200},(_,i)=>nota('Nota '+i,4+i%3)))])]);run('cacheEvolucionStats=null;var gpaReal=gpa,cuentasGpa=0;gpa=r=>{cuentasGpa++;return gpaReal(r)};modeloEvolucionStats()');assert.equal(run('cuentasGpa'),200);run('modeloEvolucionStats();contenidoEvolucionStatsHTML()');assert.equal(run('cuentasGpa'),200);run('S.ramos[0].categorias[0].notas[0].valor=7;modeloEvolucionStats()');assert.equal(run('cuentasGpa'),400);
console.log('OK: evolución con motor real, fechas antiguas, SCT, vínculo, descartes, compuertas, Semana, línea de tiempo, escape, rango y caché');
// El id se quitó de la zona del gráfico y el CSS de computador lo siguió
// buscando: el gráfico quedaba en la columna de 240 px con el resto vacío.
assert(!/#stats-evolucion-(contenido|hitos)\b/.test(require('fs').readFileSync(require('path').join(__dirname,'../styles.css'),'utf8')),'el CSS no depende de id que la tarjeta ya no tiene');
