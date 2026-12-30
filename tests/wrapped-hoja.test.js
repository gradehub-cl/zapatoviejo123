// Wrapped 2026-2 («la hoja de respuestas»): las historias nuevas salen solo
// cuando hay datos, con el motor de siempre. Datos sintéticos, pauta adentro.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
process.env.TZ='America/Santiago';
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','wrapped.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
function el(){const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;}},dataset:{},innerHTML:'',
  addEventListener(){},appendChild(h){return h;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return el();},querySelectorAll(){return [];},focus(){},remove(){}};return n;}
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>el(),createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),querySelector(){return el();},querySelectorAll(){return [];},body:el()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
const nota=(id,valor,fecha)=>({id,nombre:id,valor,fecha});
const ramo=(nombre,notas)=>({id:nombre,nombre,color:'#000',gates:[],categorias:[{id:nombre+'c',nombre:'Pruebas',peso:100,notas}]});
const datos=(ramos,historial=[])=>{ctx.__r=ramos;run(`S={...freshState(),tenant:'uc',userName:'Ana Sintética Pérez',historial:${JSON.stringify(historial)},ramos:__r}`);
  return run('extrasWrapped(datosWrapped(S.ramos),S.ramos,true)');};
const check=(n,f)=>{f();console.log('  OK   '+n);};

check('la semana pesada sale desde tres evaluaciones en la misma semana',()=>{
  const d=datos([ramo('A',[nota('a1',5,'2026-09-14'),nota('a2',5,'2026-09-15'),nota('a3',6,'2026-09-18'),nota('a4',6,'2026-10-20')])]);
  assert.equal(d.semana.k,3);assert.equal(d.semana.lunes,'2026-09-14');
  assert.equal(datos([ramo('A',[nota('a1',5,'2026-09-14'),nota('a2',5,'2026-09-25')])]).semana,null);
});
check('la semana usa el calendario y el cierre reúne las acciones',()=>{
  datos([ramo('A',[nota('a1',6,'2026-09-14'),nota('a2',6.4,'2026-09-15'),nota('a3',6.8,'2026-09-18')]),
    ramo('B',[nota('b1',4.4,'2026-09-16'),nota('b2',4.9,'2026-10-02'),nota('b3',4.6,'2026-11-18')])]);
  const s=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos),null,"2026-2")');
  const semana=s.find(x=>x.forma==='objeto');
  assert.ok(semana&&!semana.big&&/<b>4<\/b> evaluaciones/.test(semana.titulo));
  assert.equal(s.at(-1).tipo,'final');assert.doesNotMatch(JSON.stringify(s),/El ramo que más costó/);
});
check('sin fechas no hay semana, comienzo, nota que movió ni remontada, y no revienta',()=>{
  const d=datos([ramo('A',[nota('a1',5),nota('a2',6)]),ramo('B',[nota('b1',4)])]);
  assert.equal(d.semana,null);assert.equal(d.remontada,null);
  assert.doesNotMatch(JSON.stringify(run('slidesWrapped(datosWrapped(S.ramos),null,"2026-2")')),/NaN|undefined/);
});
check('la remontada exige estar bajo 4,0 a mitad de camino y terminar aprobado',()=>{
  const d=datos([ramo('Cálculo',[nota('c1',3.0,'2026-08-20'),nota('c2',3.4,'2026-09-15'),nota('c3',6.8,'2026-10-20'),nota('c4',6.5,'2026-11-20')])]);
  assert.equal(d.remontada.r.nombre,'Cálculo');assert.equal(d.remontada.mes,'septiembre');
  assert.equal(d.personalidad.id,'remontada');
  const reprobado=datos([ramo('Cálculo',[nota('c1',3.0,'2026-08-20'),nota('c2',3.1,'2026-09-15'),nota('c3',3.2,'2026-10-20')])]);
  assert.equal(reprobado.remontada,null,'no celebra una remontada que no aprobó');
});
check('la personalidad sigue el orden de la tabla y la elegida va entre las cinco alternativas',()=>{
  const siete=datos([ramo('A',[nota('a1',7,'2026-08-20'),nota('a2',7,'2026-09-20'),nota('a3',6,'2026-10-20')])]);
  assert.equal(siete.personalidad.id,'siete');
  const parejo=datos([ramo('A',[nota('a1',5.0,'2026-08-20'),nota('a2',5.2,'2026-09-20'),nota('a3',5.1,'2026-10-20')])]);
  assert.equal(parejo.personalidad.id,'parejo');
  for(const p of [siete.personalidad,parejo.personalidad]){
    assert.equal(p.opciones.length,5);assert.ok(p.opciones.some(o=>o.id===p.id));assert.equal(p.opciones['ABCDE'.indexOf(p.letra)].id,p.id);
  }
});
check('las revelaciones dibujan datos reales: días de la semana, antes y después, curva y semestre anterior',()=>{
  const sem=datos([ramo('A',[nota('a1',5,'2026-09-14'),nota('a2',5,'2026-09-16'),nota('a3',6,'2026-09-16'),nota('a4',6,'2026-10-20')])]).semana;
  assert.deepEqual(Array.from(sem.dias),[1,0,2,0,0,0,0]);
  assert.match(run(`semanaWrapped(${JSON.stringify(sem.dias)})`),/dia tope/,'el miércoles, con dos, va resaltado');
  assert.doesNotMatch(run('semanaWrapped([1,1,1,0,0,0,0])'),/tope/,'con una por día no se resalta ninguno');
  const rem=datos([ramo('Cálculo',[nota('c1',3.0,'2026-08-20'),nota('c2',3.4,'2026-09-15'),nota('c3',6.8,'2026-10-20'),nota('c4',6.5,'2026-11-20')])]).remontada;
  assert.equal(rem.serie.length,4);assert.equal(rem.serie[rem.iMinimo],rem.minimo);assert.ok(rem.iMinimo>=1,'la curva parte desde la segunda nota');
  assert.doesNotMatch(run(`curvaWrapped(${JSON.stringify(rem.serie.slice(1))},${rem.iMinimo-1},${rem.final})`),/NaN/);
});
check('con pocos datos no repite ni inventa: primera=mejor, un solo ramo',()=>{
  const uno=datos([ramo('A',[nota('a1',5.5,'2026-09-01')])]);
  const s=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos,true),null,"2026-2",null)');
  assert.ok(!s.some(x=>x.k==='Tu primera nota fue un'),'la primera nota es la mejor: la cuenta la goma');
  assert.deepEqual(Array.from(s,x=>x.tipo),['umbral','ramos','final']);
  assert.ok(!JSON.stringify(s).includes('ramo estrella')&&!JSON.stringify(s).includes('Ramo estrella'),'con un ramo no hay estrella');
  assert.ok(uno);
});
check('la goma borra donde está el dedo aunque la hoja haya cambiado de tamaño',()=>{
  // Se arma con la hoja a medio entrar (achicada) y se frota ya asentada.
  let caja={left:0,top:60,width:374,height:346};const oye={},trazos=[],pedidas=[];
  const c={scale(){},fillRect(){},beginPath(){},stroke(){},moveTo(...p){trazos.push(p);},lineTo(...p){trazos.push(p);},
    getImageData(...z){pedidas.push(z);return {data:new Uint8ClampedArray(4*200).fill(255)};}};
  const lienzo={offsetWidth:390,offsetHeight:720,isConnected:true,closest:s=>s==='.pantalla'?{}:null,getContext:()=>c,getBoundingClientRect:()=>caja,
    addEventListener:(ev,fn)=>{oye[ev]=fn;},parentElement:{querySelector:()=>({getBoundingClientRect:()=>({left:200,top:caja.top+caja.height/2,width:60,height:50})})}};
  Object.assign(ctx,{__lienzo:lienzo,__antes:{raf:ctx.requestAnimationFrame,gcs:ctx.getComputedStyle},requestAnimationFrame:fn=>fn(),getComputedStyle:()=>({color:'#000'})});
  try{
    run("_wrapped={i:0,slides:[{tipo:'goma'}]};armarGomaWrapped(__lienzo)");
    const alto=lienzo.height/720;
    for(const [r,nombre] of [[{left:0,top:60,width:390,height:720},'asentada'],[{left:0,top:60,width:390,height:600},'más baja']]){
      caja=r;trazos.length=0;
      oye.pointerdown({clientX:39,clientY:r.top+r.height*.8});oye.pointermove({clientX:78,clientY:r.top+r.height*.8});
      assert.deepEqual(trazos.map(p=>p.map(Math.round)),[[39,576],[78,576]],nombre+': el trazo cae bajo el dedo');
      oye.pointerup();
      assert.equal(pedidas.at(-1)[1],Math.round(360*alto),nombre+': la nota se busca donde se ve');
    }
  }finally{run('_wrapped=null');ctx.requestAnimationFrame=ctx.__antes.raf;ctx.getComputedStyle=ctx.__antes.gcs;}
  const css=require('fs').readFileSync(require('path').join(__dirname,'..','styles.css'),'utf8');
  assert.doesNotMatch(css,/\.wrapped-slide\[data-tipo="goma"\]\{[^}]*position/,'la copia que se despide no ocupa lugar en la columna');
});
check('pulido tras la revisión en el iPhone: desempate, goma, empuje y útiles',()=>{
  const html=run('rankingWrapped([{nombre:"A",avg:6.42},{nombre:"B",avg:6.38},{nombre:"C",avg:4.9}])');
  assert.match(html,/6,42[\s\S]*6,38[\s\S]*4,9</,'los empatados con un decimal llevan el segundo; el resto, uno');
  const goma=run('gomaWrapped("7,0",false)');
  assert.match(goma,/hoja-goma pantalla/);assert.match(goma,/hoja-goma-btn/,'Borrar de una sigue para VoiceOver');
  assert.equal(run('gomaWrapped("7,0",false)'),goma,'el escondite es el mismo en cada apertura');
  assert.doesNotMatch(run('gomaWrapped("7,0",true)'),/canvas/);
  const emp=run('empujeWrapped("7,0",5.1,5.4)');
  assert.doesNotMatch(emp,/NaN/);assert.match(emp,/--desde:[\d.]+%;--hasta:[\d.]+%/);assert.match(emp,/>5,1<[\s\S]*>5,4</);
  for(const k of ['sacapuntas','gastado','regla','avion'])assert.match(run(`hojaObjeto("${k}")`),new RegExp(`data-obj="${k}"`));
});
check('la tarjeta lleva solo el primer nombre; las cifras van con coma',()=>{
  datos([ramo('A',[nota('a1',5.5,'2026-09-01'),nota('a2',6.5,'2026-10-01')])]);
  const slides=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos,true),null,"2026-2")');
  const final=slides.at(-1);assert.equal(final.nombre,undefined);assert.doesNotMatch(JSON.stringify(slides),/Sintética|Pérez/);
  assert.doesNotMatch(JSON.stringify(slides.map(s=>String(s.big||'').replace(/<[^>]*>/g,''))),/\d\.\d/);
});
// Lucas, 2026-11-07: cada historia se prepara, hay preguntas y un semestre
// malo se cuenta con cuidado.
check('las alternativas numéricas son cuatro, distintas y con una sola correcta',()=>{
  for(const n of [1,2,3,7,13,40]){
    const o=run(`alternativasWrapped(${n})`);
    assert.equal(o.length,4,n);assert.equal(new Set(o.map(x=>x.texto)).size,4,n);
    assert.equal(JSON.stringify(o.filter(x=>x.correcta).map(x=>x.texto)),JSON.stringify([String(n)]));assert.ok(o.every(x=>Number(x.texto)>=1));
  }
  assert.notEqual(run('alternativasWrapped(12)').findIndex(x=>x.correcta),run('alternativasWrapped(13)').findIndex(x=>x.correcta));
});
check('las preguntas tienen la correcta entre sus alternativas y casi todo se prepara',()=>{
  datos([ramo('A',[nota('a1',5.5,'2026-09-01'),nota('a2',6.5,'2026-10-01')]),ramo('B',[nota('b1',4.8,'2026-09-08'),nota('b2',5.1,'2026-10-08')])]);
  const slides=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos,true),null,"2026-2")');
  const preguntas=slides.filter(x=>x.tipo==='pregunta');
  assert.equal(preguntas.length,1);
  preguntas.forEach(q=>assert.equal(q.pregunta.opciones.filter(o=>o.correcta).length,1,q.titulo));
  assert.ok(slides.find(x=>x.tipo==='goma'));
  assert.ok(slides.filter(x=>x.prep).length>=2);
});
check('un semestre con un ramo reprobado trae ánimo y no compara hacia abajo',()=>{
  datos([ramo('A',[nota('a1',6.5,'2026-09-01'),nota('a2',6.0,'2026-10-01')]),ramo('B',[nota('b1',2.5,'2026-09-08'),nota('b2',3.0,'2026-10-08')])]);
  const d=run('extrasWrapped(datosWrapped(S.ramos),S.ramos,true)');assert.equal(d.reprobados,1);
  const slides=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos,true),{curso:{ramo:"B",mejorQue:12,total:30},uni:{mejorQue:30,total:90}},"2026-2")');
  const animo=slides.find(x=>x.tipo==='animo');assert.ok(animo);assert.match(animo.viz,/Sacaste adelante <b>1<\/b> ramo\./);
  assert.ok(!slides.some(x=>/wrapped-regla/.test(x.viz||'')),'sin percentiles bajo el 50');
  assert.match(slides.find(x=>x.tipo==='promedio').prep.texto,/no cuenta toda la historia/);
  const bueno=run('slidesWrapped(extrasWrapped(datosWrapped([S.ramos[0]]),[S.ramos[0]],true),{curso:{ramo:"A",mejorQue:80,total:30}},"2026-2")');
  assert.ok(!bueno.some(x=>x.tipo==='animo'));assert.ok(!bueno.some(x=>/wrapped-regla/.test(x.viz||'')));
});
check('el recado: video de un profe bien calificado y nada más; sin video no se habla del recado',()=>{
  datos([ramo('A',[nota('a1',5.5,'2026-09-01')])]);
  run("S.ramos[0].seccion=3");
  const armar=r=>{ctx.__rec=r;return run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos,true),null,"2026-2",__rec)');};
  for(const r of [null,undefined,{calificaciones:2,video:null}])assert.ok(!armar(r).some(x=>x.tipo==='video'),JSON.stringify(r));
  const con=armar({calificaciones:1,video:{src:'https://ejemplo.invalid/v.mp4',quien:'Profe <b>',ramo:'Ramo A'}});
  const v=con.find(x=>x.tipo==='video');assert.equal(v.k,'Un recado de Profe &lt;b&gt;');assert.ok(!v.sinCalificar);
  assert.ok(con.at(-2).accion,'quien ya calificó igual puede calificar a otro profe');
  assert.equal(con.at(-1).accion,undefined,'la tarjeta final tiene una sola acción principal');
  const sin=armar({calificaciones:0,video:null});
  assert.ok(!sin.some(x=>x.tipo==='video'),'son pocos videos: a quien no calificó no se le promete uno');
  assert.equal(sin.filter(x=>x.accion).length,1,'la invitación a calificar sale una vez');
  assert.match(run('videoWrapped({src:null,quien:"tu profe"})'),/Aquí va el video del profe/);
  assert.match(run('videoWrapped({src:null,fallo:true,quien:"P"})'),/No pudimos cargar el video/);
  assert.match(run('videoWrapped({src:"https://ejemplo.invalid/p.mp4",quien:"P"})'),/p\.mp4#t=0\.1/,'sin póster, iPhone pinta el primer cuadro');
  assert.doesNotMatch(run('videoWrapped({src:"https://ejemplo.invalid/p.mp4",poster:"https://ejemplo.invalid/p.jpg",quien:"P"})'),/#t=/);
  assert.match(run('programarWrapped.toString()'),/s\.tipo==='video'\|\|s\.tipo==='laminas'\);\n  if\(quieta\|\|espera\)\{/,'el recado nunca avanza solo');
  assert.match(run('videoWrapped({src:"https://ejemplo.invalid/p.mp4",subtitulos:"https://ejemplo.invalid/p.vtt",quien:"Profe <b>"})'),/<track kind="captions"[^>]*>.*Profe &lt;b&gt;/s);
  assert.doesNotMatch(run('videoWrapped({src:"https://ejemplo.invalid/p.mp4",quien:"P"})'),/autoplay/);
  assert.match(fs.readFileSync(raiz+'_headers','utf8'),/media-src 'self' https:\/\/lsulsnswzesyekpsvlql\.supabase\.co;/);
});
check('cifraWrapped escribe con coma y conserva el signo',()=>{
  assert.match(run('cifraWrapped("+0.3")'),/>\+0,3<\/span>/);
});
check('volver por Anterior, flecha, toque o índice repite la introducción y la revelación',()=>{
  const nodos=new Map(),eventos=new Map(),ov=el();
  ov.addEventListener=(tipo,fn)=>eventos.set(tipo,fn);
  ov.querySelector=selector=>{
    if(!nodos.has(selector))nodos.set(selector,{...el(),hidden:true,getBoundingClientRect:()=>({left:0,width:300})});
    return nodos.get(selector);
  };
  ctx.document.createElement=()=>ov;
  ctx.document.body.children=[];
  ctx.DOMParser=class{
    parseFromString(html){return {body:{textContent:html.replace(/<[^>]*>/g,'')}};}
  };
  ctx.document.visibilityState='hidden'; // El reloj no avanza durante la prueba.
  const click=(selector,dataset={},clientX=0)=>eventos.get('click')({
    target:{closest:s=>s===selector?{dataset}:null},clientX
  });
  const boton=paso=>click('[data-paso]',{paso:String(paso)});
  const caja=ov.querySelector('.wrapped-slide');
  run(`montarWrapped([
    {prep:{texto:'La introducción de prueba'},titulo:'El dato de prueba',big:'6,3'},
    {titulo:'Otra historia'}
  ],{vistaPrevia:true})`);
  try{
    const comprobarHistoria=()=>{
      assert.equal(caja.dataset.fase,'prep');
      assert.match(caja.innerHTML,/La introducción de prueba/);
      assert.doesNotMatch(caja.innerHTML,/El dato de prueba/);
      boton(1);
      assert.equal(caja.dataset.fase,'revela');
      assert.match(caja.innerHTML,/El dato de prueba/);
      assert.match(caja.innerHTML,/6,3/);
    };
    comprobarHistoria();
    for(const volver of [
      ()=>boton(-1),
      ()=>run('teclaWrapped({key:"ArrowLeft"})'),
      ()=>click('.wrapped-slide',{},15),
      ()=>{click('.wrapped-indice-btn');click('[data-ir]',{ir:'0'});}
    ]){
      boton(1);
      assert.match(caja.innerHTML,/Otra historia/);
      volver();
      comprobarHistoria();
    }
  }finally{
    run('cerrarWrapped(true)');
    ctx.document.createElement=el;
    delete ctx.document.visibilityState;
    delete ctx.document.body.children;
    delete ctx.DOMParser;
  }
});

check('dos ramos con pocas notas tienen una hoja de nombres y un cierre sin cifras',()=>{
  datos([ramo('A',[nota('a',5)]),ramo('B',[nota('b',4)])]);
  for(const valor of ['normal','inválida']){
    if(valor==='inválida')run('S.ramos[0].categorias[0].notas[0].valor=NaN;S.ramos[0].notaOficial=5');
    const s=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos),null,"2026-2")');
    assert.deepEqual(Array.from(s,x=>x.tipo),['umbral','ramos','final']);
    assert.equal(s.at(-1).big,null);
    assert.doesNotMatch(JSON.stringify(s),/NaN|undefined|\b0 notas\b/);
  }
});
check('la personalidad sigue en la hoja y solo cuatro historias ofrecen compartir',()=>{
  const d=datos(run('ramosVistaPreviaWrapped()'));
  const slides=ctx.slidesWrapped(d,{curso:{ramo:'Ramo de prueba',mejorQue:82,total:39}},'2026-2');
  const apodo=slides.find(s=>s.pregunta?.opciones.some(o=>o.texto===d.personalidad.nombre&&o.correcta));
  assert.ok(apodo);assert.equal(apodo.compartible,undefined);
  assert.ok(slides.indexOf(apodo)>slides.findIndex(s=>s.tipo==='promedio'));
  assert.deepEqual(Array.from(slides.filter(s=>s.compartible),s=>s.compartible[0]),
    ['La vuelta del semestre','Mi mejor nota','Mi marca en la regla','Mi semestre']);
  assert.equal(slides.at(-1).compartible[1],'Entregué mi hoja.');
  const reprobado=run('ramosVistaPreviaWrapped()');
  reprobado[3].categorias[0].notas.forEach(n=>n.valor=3.3);
  const dificil=ctx.slidesWrapped(datos(reprobado),null,'2026-2');
  assert.ok(dificil.some(s=>s.tipo==='animo'));
  assert.deepEqual(Array.from(dificil.filter(s=>s.compartible),s=>s.compartible[0]),['La vuelta del semestre','Mi mejor nota','Mi semestre']);
});
check('la tarjeta compartida es neutra, el ánimo cuenta lo bueno y calificar va en su propia página',()=>{
  const reprobado=run('ramosVistaPreviaWrapped()');
  reprobado[3].categorias[0].notas.forEach(n=>n.valor=3.3);
  const d=datos(reprobado);
  const dificil=ctx.slidesWrapped(d,null,'2026-2',null,{tenant:'uc',ramos:[]});
  const final=dificil.at(-1);
  assert.match(final.sub,/Lo que te llevas/);
  assert.equal(final.compartible[2],'Ahora sí, guarda el lápiz.');
  assert.doesNotMatch(final.compartible.join(' '),/Lo que te llevas/);
  assert.equal(final.accion,undefined);
  const animo=dificil.find(s=>s.tipo==='animo');
  assert.match(animo.viz,new RegExp(`Anotaste <b>${d.nNotas}</b> notas`));
  assert.ok(animo.viz.includes(`<b>${ctx.fmt(d.mejor.valor)}</b>`));
  const ramo=reprobado.find(r=>r.nombre===d.ranking[0].nombre);
  const conSeccion=ctx.slidesWrapped(d,null,'2026-2',null,{tenant:'uc',ramos:[{...ramo,seccion:'1'}]});
  const postit=conSeccion.at(-2);
  assert.equal(postit.forma,'postit');assert.equal(postit.accion.texto,'Calificar profesor');
  assert.equal(postit.compartible,undefined);assert.equal(conSeccion.at(-1).accion,undefined);
});
check('el cierre con dos notas distingue una reprobación real de tener pocos datos',()=>{
  const rs=run('ramosVistaPreviaWrapped()').slice(0,2);
  rs.forEach(r=>r.categorias[0].notas.splice(1));
  const original=datos(rs);
  assert.equal(original.reprobados,1);assert.ok(original.gpa>=4);
  assert.match(ctx.slidesWrapped(original,null,'2026-2').at(-1).sub,/Lo que te llevas/);
  rs[0].categorias[0].notas[0].valor=5;
  const aprobado=datos(rs);
  assert.equal(aprobado.reprobados,0);
  assert.equal(ctx.slidesWrapped(aprobado,null,'2026-2').at(-1).sub,'Ahora sí, guarda el lápiz.');
});
check('avance puro: malla con créditos completos, mínimo dos ramos identificados y sin duplicados',()=>{
  const m={1:['Uno','Lab'],2:['Dos','Uno'],3:['Tres']};
  const c={Uno:[10,'A'],Lab:[0,'L'],Dos:[5,'B'],Tres:[10,'C']};
  const avanzar=(m,c,ids)=>ctx.avanceCreditosWrapped(m,c,new Set(ids));
  assert.equal(avanzar(null,c,['A','B']),null);
  assert.equal(avanzar(m,{Uno:c.Uno},['A','B']),null);
  assert.equal(avanzar(m,c,['A','L','ajeno']),null);
  assert.deepEqual({...avanzar(m,c,['A','B','ajeno'])},{total:25,aprobados:15});
  assert.equal(avanzar(m,c,['A','B','C']).aprobados,25);
});
check('el cálculo conserva los créditos del plan pero el avance no sale en 2026-2',()=>{
  run('S=freshState();S.tenant="uc"');
  const uno={...ramo('Cálculo I',[nota('i',5)]),sigla:'MAT1610',creditos:999};
  const dos={...ramo('Cálculo II',[nota('ii',6)]),sigla:'MAT1620',creditos:999};
  const otro={...ramo('Álgebra Lineal',[nota('al',6)]),sigla:'MAT1203',origen:{tenant:'fen'}};
  const archivo={label:'2026-1',ramos:[uno,otro]};
  const avance=(rs,hs,t='uc',c='ING-PC')=>ctx.avanceMallaWrapped(rs,hs,t,c);
  assert.equal(avance([uno],[archivo]),null,'recursado una sola vez');
  assert.equal(avance([uno,dos],[archivo],'uai','COM'),null,'carrera sin tabla autorizada');
  const a=avance([dos],[archivo]);assert.equal(a.aprobados,20);
  datos([uno,dos]);ctx.__avance=a;
  assert.equal(run('slidesWrapped({...datosWrapped(S.ramos),avance:__avance},null,"2026-2").some(s=>s.tipo==="avance")'),false);
  dos.categorias[0].peso=50;assert.equal(avance([dos],[archivo]),null,'pauta a medio cerrar');
  dos.notaOficial=3;assert.equal(avance([dos],[archivo]),null,'reprobación oficial');
});

check('las fechas imposibles no generan una semana ni un relato de remontada',()=>{
  const d=datos([ramo('A',[nota('a',3,'2026-09-31'),nota('b',3,'2026-09-31'),nota('c',7,'2026-09-31')])]);
  assert.equal(d.semana,null);assert.equal(d.remontada,null);
});
check('la entrada anticipada de vista previa exige el permiso de administración',()=>{
  ctx.esAdministrador=()=>false;run('abrirWrappedVistaPrevia()');assert.equal(run('_wrapped'),null);
});
// El recado nombra el ramo con la misma clave que se usó al calificar (#1409).
// ─── Lo nuevo va solo a la app (iOS y Android) hasta el lanzamiento ───
// El sobre de láminas y la primera nota quedan detrás de `enAppNativa()`. Cómo
// se pasan las historias (como en Instagram) es igual en la app y en la web.
const enApp=f=>{ctx.window.Capacitor={isNativePlatform:()=>true};try{return f();}finally{delete ctx.window.Capacitor;}};
const historias=()=>run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos,true),null,"2026-2")');
const css=fs.readFileSync(raiz+'styles.css','utf8');
check('en la web no cambia nada: sin sobre ni primera nota, con la pregunta y la semana',()=>{
  datos([ramo('Cálculo',[nota('c1',3.0,'2026-09-14'),nota('c2',3.4,'2026-09-15'),nota('c3',6.8,'2026-09-18'),nota('c4',6.5,'2026-11-20')]),ramo('B',[nota('b1',5,'2026-09-16')])]);
  const web=historias();
  assert.ok(!web.some(x=>x.tipo==='laminas'||x.k==='Tu primera nota fue un'));
  assert.equal(web.filter(x=>x.tipo==='pregunta').length,1);
  assert.ok(web.some(x=>x.forma==='objeto')&&web.some(x=>/Remontada/.test(JSON.stringify(x.compartible||''))),'la semana y la remontada salen las dos');
  assert.match(css,/@keyframes wrappedEntra\{from\{opacity:0;[^}]*translate\(calc\(var\(--entra-x,24px\) \* 1\.6\),var\(--entra-y,0px\)\)/,'entra desde el lado');
  assert.doesNotMatch(css,/app-nativa \.wrapped\{[^}]*--entra-y/,'tampoco en la app entra desde abajo');
  // Y en la app, con los mismos datos, la remontada deja fuera a la semana.
  const app=enApp(historias);
  assert.ok(!app.some(x=>x.forma==='objeto')&&app.some(x=>/Remontada/.test(JSON.stringify(x.compartible||''))));
});
check('en la app la primera nota cuenta cuántas vinieron después y reemplaza a la pregunta',()=>{
  datos([ramo('A',[nota('a1',5.5,'2026-09-01'),nota('a2',6.5,'2026-10-01')]),ramo('B',[nota('b1',4.8,'2026-09-08'),nota('b2',5.1,'2026-10-08')])]);
  const s=enApp(historias),primera=s.find(x=>x.k==='Tu primera nota fue un');
  assert.match(primera.heroe,/hoja-prueba[\s\S]*a1[\s\S]*>5,5</);assert.equal(primera.sub,'Fue el 1 de septiembre. Después anotaste 3 más.');
  assert.equal(s.filter(x=>x.tipo==='pregunta').length,0);
  // Sin fechas no hay primera nota que contar: vuelve la pregunta.
  datos([ramo('A',[nota('a1',5.5),nota('a2',6.5)]),ramo('B',[nota('b1',4.8),nota('b2',5.1)])]);
  assert.equal(enApp(historias).filter(x=>x.tipo==='pregunta').length,1);
  // Si la primera es también la mejor, la cuenta la goma.
  datos([ramo('A',[nota('a1',6.9,'2026-09-01'),nota('a2',6.5,'2026-10-01')]),ramo('B',[nota('b1',4.8,'2026-09-08'),nota('b2',5.1,'2026-10-08')])]);
  assert.ok(!enApp(historias).some(x=>x.k==='Tu primera nota fue un'));
});
check('en la app el sobre trae una lámina por ramo, sin puesto y sin celebrar un ramo reprobado',()=>{
  datos([ramo('Zoología <b>',[nota('z1',6.8,'2026-09-01'),nota('z2',6.4,'2026-10-01')]),ramo('Álgebra',[nota('a1',3.0,'2026-09-08'),nota('a2',3.4,'2026-10-08')])]);
  const s=enApp(historias).find(x=>x.tipo==='laminas');
  assert.deepEqual(Array.from(s.laminas,l=>l.nombre),['Álgebra','Zoología &lt;b&gt;'],'orden de álbum: alfabético, y el nombre va escapado');
  assert.deepEqual(Array.from(s.laminas,l=>[l.aprobado,l.estrella,l.notas]),[[false,false,2],[true,true,2]]);
  ctx.__l=s.laminas;const [reprobada,estrella]=run('laminasWrapped(__l)').split('</li>');
  assert.doesNotMatch(reprobada,/class="nota"|brillante|Ramo estrella/,'sin cifra grande ni brillo');
  assert.match(reprobada,/reverso[\s\S]*Nota final<\/span><b>3,2</,'su nota va al reverso, como un dato más');
  assert.match(estrella,/brillante[\s\S]*Nº 2 de 2[\s\S]*Ramo estrella[\s\S]*class="nota">6,6</);
  assert.equal((estrella.match(/Nota final/g)||[]).length,1,'cada dato va una sola vez');
  assert.match(estrella,/<b>6,8<\/b><small>la mejor</);
  assert.match(estrella,/renglon mejor"><span>z1<\/span><i><\/i><b>6,8</,'al reverso la mejor se marca en su renglón, sin repetir la cifra aparte');
  assert.doesNotMatch(run('laminasWrapped([{...__l[0],color:"red;background:url(x)"}])'),/url\(/,'un color que no es hexadecimal no llega al estilo');
  assert.match(run('sobreWrapped(2,"2026-2")'),/<button[^>]*aria-label="Abrir el sobre con tus 2 láminas"/);
  assert.ok(!s.compartible,'los nombres de ramos no salen en una imagen para compartir');
  assert.doesNotMatch(css.slice(css.indexOf('.hoja-sobre{'),css.indexOf('/* Reducir movimiento: estado final inmediato')),/gradient|var\(--(green|yellow|red)/,'sin degradados ni colores del semáforo');
  // Con un solo ramo no hay sobre.
  datos([ramo('A',[nota('a1',5,'2026-09-01'),nota('a2',6,'2026-10-01'),nota('a3',6,'2026-10-05'),nota('a4',6,'2026-10-09')])]);
  assert.ok(!enApp(historias).some(x=>x.tipo==='laminas'));
});
check('tu semestre en números cuenta solo lo propio y sale desde cuatro casillas',()=>{
  const d=datos([ramo('Cálculo',[nota('c1',5.2,'2026-09-02'),nota('c2',5.8,'2026-09-09'),nota('c3',7,'2026-09-16'),nota('c4',3.9,'2026-10-20'),nota('c5',6.1,'2026-11-20')]),
    ramo('Inglés',[nota('i1',5.5,'2026-09-23'),nota('i2',7,'2026-10-07')])]);
  assert.equal(run('rachaWrapped(notasFechadasWrapped(S.ramos))'),5,'la racha se corta con el 3,9');
  assert.deepEqual(Array.from(d.numeros,x=>x.cifra||x.palabra),['7','2','2','5','septiembre','Cálculo']);
  assert.match(d.numeros[4].texto,/4 evaluaciones/);
  // Con muy poco que decir no sale la historia.
  assert.equal(datos([ramo('A',[nota('a1',5),nota('a2',5.5)]),ramo('B',[nota('b1',4.5),nota('b2',5)])]).numeros,null);
  // Un mes empatado con otro no se nombra.
  assert.equal(run('mesIntensoWrapped(notasFechadasWrapped(S.ramos))'),null);
  datos([ramo('Cálculo',[nota('c1',5.2,'2026-09-02'),nota('c2',5.8,'2026-09-09'),nota('c3',7,'2026-09-16'),nota('c4',3.9,'2026-10-20')]),ramo('B',[nota('b1',6,'2026-10-02'),nota('b2',6.2,'2026-10-09'),nota('b3',5,'2026-11-05')])]);
  assert.equal(run('mesIntensoWrapped(notasFechadasWrapped(S.ramos))'),null,'septiembre y octubre empatan');
  const s=enApp(historias).find(x=>x.tipo==='numeros');
  assert.ok(s&&/hoja-libreta/.test(s.viz));
  assert.ok(!historias().some(x=>x.tipo==='numeros'),'en la web no sale');
});
check('la tabla ordena los ramos solo si el semestre salió bien, y las láminas dibujan cada nota',()=>{
  datos([ramo('Álgebra',[nota('a1',6.2,'2026-09-01'),nota('a2',6.6,'2026-10-01')]),ramo('Biología',[nota('b1',4.4,'2026-09-08'),nota('b2',4.8,'2026-10-08')]),
    ramo('Cálculo',[nota('c1',5.5,'2026-09-03'),nota('c2',5.1,'2026-10-03')])]);
  const s=enApp(historias),tabla=s.find(x=>x.tipo==='tabla');
  assert.match(tabla.titulo,/Álgebra/);assert.match(tabla.sub,/Biología<\/b>\. Igual lo sacaste adelante/);
  assert.deepEqual(tabla.viz.match(/class="pos" aria-hidden="true">\d<\/b>[^<]+/g).map(x=>x.replace(/.*>/,'')),['Álgebra','Cálculo','Biología']);
  const l=s.find(x=>x.tipo==='laminas').laminas[2];
  assert.deepEqual(Array.from(l.serie,n=>n.texto),['5,5','5,1'],'las notas del ramo, en orden de fecha');
  ctx.__l=[l];const html=run('laminasWrapped(__l)');
  assert.equal((html.match(/class="b"/g)||[]).length,2);assert.match(html,/class="mono" aria-hidden="true">C</);
  assert.match(html,/renglon mejor"><span>c1<\/span><i><\/i><b>5,5<\/b><\/span><span class="renglon"><span>c2</);
  datos([ramo('Álgebra',[nota('a1',6.2,'2026-09-01'),nota('a2',6.6,'2026-10-01')]),ramo('Biología',[nota('b1',3.0,'2026-09-08'),nota('b2',3.2,'2026-10-08')]),
    ramo('Cálculo',[nota('c1',5.5,'2026-09-03'),nota('c2',5.1,'2026-10-03')])]);
  assert.ok(!enApp(historias).some(x=>x.tipo==='tabla'),'con un ramo reprobado no hay tabla');
  assert.equal(run('inicialesLaminaWrapped("Cálculo III")'),'CIII');assert.equal(run('inicialesLaminaWrapped("Historia de la Música")'),'HM');
});
check('el reverso de la lámina resalta la mejor nota del ramo aunque no esté entre las 8 primeras',()=>{
  const dia=k=>'2026-09-'+String(k+1).padStart(2,'0');
  const laminaDe=valores=>{
    datos([ramo('Álgebra',valores.map((v,k)=>nota('a'+(k+1),v,dia(k)))),ramo('Biología',[nota('b1',5,'2026-09-08'),nota('b2',5.2,'2026-10-08')])]);
    const l=enApp(historias).find(x=>x.tipo==='laminas').laminas[0];
    ctx.__l=[l];return {l,html:run('laminasWrapped(__l)')};
  };
  const renglones=html=>(html.match(/class="renglon( mejor)?"><span>[^<]*<\/span><i><\/i><b>[^<]*</g)||[]).map(x=>x.replace(/^class="renglon( mejor)?"><span>([^<]*)<\/span><i><\/i><b>([^<]*)<$/,'$2 $3$1'));
  // La más alta es la décima: toma el último renglón visible.
  let {l,html}=laminaDe([4.0,4.2,4.4,4.6,4.8,5.0,5.2,5.5,4.1,6.8]);
  assert.equal(l.serie.length,10);assert.equal(l.mejor.valor,'6,8');
  assert.match(html,/<b>6,8<\/b><small>la mejor</);
  assert.deepEqual(renglones(html),['a1 4,0','a2 4,2','a3 4,4','a4 4,6','a5 4,8','a6 5,0','a7 5,2','a10 6,8 mejor'],'8 renglones en orden de fecha y la mejor resaltada');
  assert.match(html,/<span>y 2 más</);
  assert.equal((html.match(/class="b"/g)||[]).length,10,'las barras del frente siguen con la serie completa');
  // La más alta entre las 8 primeras: queda donde está.
  ({l,html}=laminaDe([4.0,4.2,6.8,4.6,4.8,5.0,5.2,5.5,4.1,6.0]));
  assert.equal(l.mejor.valor,'6,8');
  assert.deepEqual(renglones(html),['a1 4,0','a2 4,2','a3 6,8 mejor','a4 4,6','a5 4,8','a6 5,0','a7 5,2','a8 5,5']);
  assert.match(html,/<span>y 2 más</);
  // Empate: se marca la primera más alta, también si la otra queda fuera.
  ({html}=laminaDe([4.0,6.8,4.4,4.6,4.8,5.0,5.2,5.5,4.1,6.8]));
  assert.deepEqual(renglones(html).filter(x=>/mejor/.test(x)),['a2 6,8 mejor']);
  // Con pocas notas nada cambia.
  ({html}=laminaDe([5.0,6.1,4.3,5.9]));
  assert.deepEqual(renglones(html),['a1 5,0','a2 6,1 mejor','a3 4,3','a4 5,9']);
  assert.doesNotMatch(html,/renglon mas/);
});
check('en la app las historias se pasan como en Instagram: toque a los lados, barras que corren y mantener para pausar',()=>enApp(()=>{
  const nodos=new Map(),eventos=new Map(),ov=el();
  ov.addEventListener=(tipo,fn)=>eventos.set(tipo,fn);
  ov.classList={add(){},remove(){}};
  ov.querySelector=selector=>{
    if(!nodos.has(selector))nodos.set(selector,{...el(),hidden:true,getBoundingClientRect:()=>({left:0,width:300})});
    return nodos.get(selector);
  };
  ctx.document.createElement=()=>ov;ctx.document.body.children=[];
  ctx.DOMParser=class{parseFromString(html){return {body:{textContent:html.replace(/<[^>]*>/g,'')}};}};
  const fuera=()=>({closest:()=>null});
  const tocar=x=>eventos.get('click')({target:fuera(),clientX:x});
  const boton=paso=>eventos.get('click')({target:{closest:s=>s==='[data-paso]'?{dataset:{paso:String(paso)}}:null},clientX:290});
  const caja=ov.querySelector('.wrapped-slide');
  // Un reloj falso: cada setTimeout queda anotado con su espera.
  const reloj=ctx.setTimeout,borrar=ctx.clearTimeout,relojes=new Map();let n=0;
  ctx.setTimeout=(fn,ms)=>{relojes.set(++n,{fn,ms});return n;};ctx.clearTimeout=id=>relojes.delete(id);
  const ultimo=()=>[...relojes.values()].pop();
  run(`montarWrapped([
    {prep:{texto:'La introducción de prueba'},titulo:'El dato de prueba',big:'6,3'},
    {titulo:'Otra historia'},
    {tipo:'final',titulo:'Hoja entregada.',k:'2026-2'}
  ],{vistaPrevia:true})`);
  try{
    assert.match(ov.innerHTML,/wrapped-pausa/,'como avanza solo, se puede pausar');
    assert.equal(caja.dataset.fase,'prep');
    assert.equal(ultimo().ms,run('WRAPPED_PREP'),'la preparación corre sola');
    // Tocar a la derecha adelanta: primero revela, después pasa de historia.
    tocar(250);assert.equal(caja.dataset.fase,'revela');assert.match(caja.innerHTML,/El dato de prueba/);
    assert.equal(ultimo().ms,run('WRAPPED_DURACION'),'revelada, corre su tiempo');
    // Mantener apretado detiene el reloj y al soltar sigue con lo que quedaba.
    eventos.get('pointerdown')({target:{closest:s=>s==='.wrapped-slide'?{}:null}});
    assert.equal(run('_wrapped.sosteniendo'),true);assert.equal([...relojes.values()].filter(r=>r.ms===run('WRAPPED_DURACION')).length,0,'apretado no avanza');
    eventos.get('pointerup')();assert.equal(run('_wrapped.sosteniendo'),false);
    assert.ok(ultimo().ms<=run('WRAPPED_DURACION'));
    // Al cumplirse el tiempo pasa sola a la siguiente.
    ultimo().fn();assert.match(caja.innerHTML,/Otra historia/);
    // Tocar a la izquierda vuelve, y la anterior repite su introducción.
    tocar(40);assert.equal(caja.dataset.fase,'prep');assert.match(caja.innerHTML,/La introducción de prueba/);
    tocar(250);tocar(250);tocar(250);assert.match(caja.innerHTML,/Hoja entregada/);
    // En la tarjeta final un toque de más no cierra; «Terminar» sí.
    tocar(250);assert.ok(run('_wrapped')&&!run('_wrapped.saliendo'));assert.match(caja.innerHTML,/Hoja entregada/);
    boton(1);assert.equal(run('_wrapped.saliendo'),true);
  }finally{
    ctx.setTimeout=reloj;ctx.clearTimeout=borrar;
    run('cerrarWrapped(true)');
    ctx.document.createElement=el;delete ctx.document.body.children;delete ctx.DOMParser;
  }
}));

(async()=>{
  const recado=async(clave,ramos,claves)=>{
    ctx.__r=ramos;ctx.__cliente={rpc:async()=>({data:[{hay_videos:true,calificaciones:1,profesor:'Profe Sintético',ramo_clave:clave,ramos:claves,archivo:'uc/x.mp4'}]}),
      storage:{from:()=>({createSignedUrl:async r=>({data:{signedUrl:'https://ejemplo.invalid/'+r}})})}};
    run(`S={...freshState(),tenant:'uc',ramos:__r};currentUser={id:'u-sintetico'};supabaseClient=__cliente`);
    return (await run('recadoWrapped()')).video;
  };
  const conSigla=await recado('ttf012',[{...ramo('Teología Sintética',[]),sigla:'TTF012'}]);
  assert.equal(conSigla.quien,'Profe Sintético');assert.equal(conSigla.ramo,'TTF012 · Teología Sintética');
  assert.equal((await recado('teologia sintetica',[ramo('Teología Sintética',[])])).ramo,'Teología Sintética');
  // Con el SQL nuevo vienen todos los ramos de la persona con ese profe.
  const dos=[{...ramo('Teología Sintética',[]),sigla:'TTF012'},{...ramo('Moral Sintética',[]),sigla:'TTF036'}];
  assert.equal((await recado('ttf012',dos,['ttf012','ttf036'])).ramo,'TTF012 / TTF036');
  assert.equal((await recado('ttf012',dos,['ttf012'])).ramo,'TTF012 · Teología Sintética');
  run('currentUser=null;supabaseClient=null');
  console.log('  OK   el recado del profe encuentra sus ramos con o sin sigla');
})().catch(e=>{console.error(e);process.exit(1);});

check('la tabla muestra un empate real sin coronar a uno solo',()=>{
  const r=(nombre,avg)=>({nombre,avg,color:'#000'});
  // 6,40 y 6,40 siguen iguales con dos decimales: un decimal, mismo puesto, los dos arriba.
  const empate=[r('Cálculo III',6.4),r('Inglés IV',6.4),r('Cálculo II',4.9)];
  ctx.__t=empate;
  assert.deepEqual(run('promediosTablaWrapped(__t)'),['6,4','6,4','4,9']);
  assert.equal(run('listaYWrapped(puntaTablaWrapped(__t).map(x=>x.nombre))'),'Cálculo III e Inglés IV');
  assert.equal((run('tablaWrapped(__t)').match(/class="punta"/g)||[]).length,2);
  assert.match(run('tablaWrapped(__t)'),/<b class="pos" aria-hidden="true">3<\/b>Cálculo II/);
  // 6,43 y 6,38 se ven iguales con uno: el segundo decimal desempata y hay uno arriba.
  ctx.__t=[r('A',6.43),r('B',6.38),r('C',5)];
  assert.deepEqual(run('promediosTablaWrapped(__t)'),['6,43','6,38','5,0']);
  assert.equal(run('puntaTablaWrapped(__t).length'),1);
  assert.equal(run('listaYWrapped(["A","B"])'),'A y B');
});

check('con empate arriba la hoja compartible no corona un ramo estrella',()=>{
  // Deja S como estaba: la prueba del recado, que es asíncrona, lo está usando.
  ctx.__antes=run('S');
  const d=datos([ramo('A',[nota('a1',6.4,'2026-09-01'),nota('a2',6.4,'2026-10-01')]),ramo('B',[nota('b1',6.4,'2026-09-02'),nota('b2',6.4,'2026-10-02')]),
    ramo('C',[nota('c1',5,'2026-09-03'),nota('c2',5,'2026-10-03')])]);
  ctx.__d=d;
  const hoja=run('slidesWrapped(__d,null,"2026-2").at(-1).hoja');
  run('S=__antes');
  assert.ok(!hoja||!hoja.estrella);
});

check('la hoja compartida dibuja una burbuja por nota, o por ramo si hay pocas, sin decir ninguna nota',()=>{
  ctx.__antes=run('S');
  const hoja=(...rs)=>{ctx.__d=datos(rs);return run('slidesWrapped(__d,null,"2026-2").at(-1)');};
  const llena=hoja(ramo('A',[nota('a1',2.1),nota('a2',5.3),nota('a3',6.2)]),ramo('B',[nota('b1',4.4)]));
  const poca=hoja(ramo('A',[nota('a1',2.1)]),ramo('B',[nota('b1',4.4)])),una=hoja(ramo('A',[nota('a1',5)]));
  run('S=__antes');
  assert.equal(llena.puntos.length,4);assert.equal(llena.conteo,'4 notas en 2 ramos');
  assert.equal(poca.puntos.length,2);assert.equal(poca.conteo,'2 ramos');assert.equal(una.conteo,'1 ramo');
  for(const s of [llena,poca,una])assert.ok(s.puntos.every(c=>/^#[0-9a-f]{3,8}$/i.test(c)),'cada burbuja es solo un color');
  assert.doesNotMatch(JSON.stringify([llena.puntos,llena.conteo]),/2[.,]1|5[.,]3/);
});

check('la imagen compartible dice «1 nota anotada» en singular (#1429)',()=>{
  assert.equal(run('textoNotasWrapped(1)'),'1 nota anotada');
  assert.equal(run('textoNotasWrapped(1,true)'),'1 nota');
  assert.equal(run('textoNotasWrapped(12)'),'12 notas anotadas');
  assert.equal(run('textoNotasWrapped(12,true)'),'12 notas');
});
