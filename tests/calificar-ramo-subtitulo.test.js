// «Calificar ramo»: semestre y sección siempre; el profesor solo si el ramo no
// es coordinado (Lucas, 2026-11-18). Solo datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function nodo(){return {hidden:false,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',isConnected:true,value:'',setAttribute(){},removeAttribute(){},appendChild(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},focus(){}};}
const elementos=new Map();
const doc={getElementById:id=>{if(!elementos.has(id))elementos.set(id,nodo());return elementos.get(id);},createElement:nodo,documentElement:nodo(),body:nodo(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};
const ctx={console,setTimeout,clearTimeout,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addListener(){},addEventListener(){}})},document:doc,navigator:{},location:{origin:'http://prueba.test',pathname:'/',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','marketplace.js','render-main.js','render-agenda.js','hojas.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run(`var currentUser={id:'cuenta-sintetica'};S=normalize({tenant:'uc',tipoCuenta:'estudiante',ramos:[{id:'r',nombre:'Ramo sintético',sigla:'TST100',seccion:1,gates:[],categorias:[{id:'p',nombre:'Prueba',peso:100,directNota:true,notas:[]}]}],historial:[]});globalThis.r=S.ramos[0];`);
let llamadas=0,respuesta={data:{nombre_publico:'María José Pérez Soto'}};
ctx.supabaseClient={rpc:async(n)=>{if(n==='profesor_docente_estado'){llamadas++;return respuesta;}return {data:null};}};
(async()=>{
  const c=run('contextoCalificarRamo(r)'),periodo=run('semester()');ctx.__c=c;
  run('var __coord=false;coordinacionResumenRamo=async()=>__coord');
  assert.equal(await run('subtituloCalificarRamo(r,__c)'),`${periodo} · Sección 1 · con María J. Pérez`,'no coordinado: con el profesor, en nombre corto');
  run('__coord=null');
  assert.equal(await run('subtituloCalificarRamo(r,__c)'),`${periodo} · Sección 1 · con María J. Pérez`,'sin dato de coordinación también');
  run('__coord=true');llamadas=0;
  assert.equal(await run('subtituloCalificarRamo(r,__c)'),`${periodo} · Sección 1`,'coordinado: sin profesor');
  assert.equal(llamadas,0,'coordinado no consulta al profesor');
  run('__coord=false');respuesta={error:{message:'sin red'}};
  assert.equal(await run('subtituloCalificarRamo(r,__c)'),`${periodo} · Sección 1`,'si falla, sin profesor');
  respuesta={data:{nombre_publico:null,mi_nombre:'Ana Rojas'}};
  assert.equal(await run('subtituloCalificarRamo(r,__c)'),`${periodo} · Sección 1 · con Ana Rojas`,'el nombre que informó el propio estudiante');
  respuesta={data:{}};
  assert.equal(await run('subtituloCalificarRamo(r,__c)'),`${periodo} · Sección 1`,'sin profesor registrado, sin «con»');
  // Un semestre anterior: la sección es de ese semestre y el registro de
  // docentes es del vigente, así que no se adivina el profesor.
  ctx.__h={...c,p_periodo:'2025-1'};llamadas=0;respuesta={data:{nombre_publico:'No debe verse'}};
  assert.equal(await run('subtituloCalificarRamo(r,__h)'),'2025-1 · Sección 1');assert.equal(llamadas,0);
  // Mientras llega la opinión: el esqueleto con la forma del formulario,
  // en la web y en la app (regla del 2026-12-22); el texto de siempre solo es
  // respaldo si falta esqueletoHTML. «Volver» sigue en todos.
  const caja=doc.getElementById('modal-content'),volver={onclick:null},estadoHoja={querySelector:()=>null};
  caja.querySelector=q=>q==='[data-rc-cerrar]'&&caja.innerHTML.includes('data-rc-cerrar')?volver:q==='[role=status]'?estadoHoja:null;
  let cierres=0;const soltar=[];ctx.__cerrar=()=>cierres++;run('closeModal=__cerrar;openModal=()=>{}');
  doc.getElementById('modal').classList.contains=()=>true;
  ctx.supabaseClient={rpc:n=>n==='ramo_calificacion_estado'?new Promise(r=>soltar.push(r)):Promise.resolve({data:null})};
  const abrir=()=>{volver.onclick=null;return run('abrirCalificarRamo(r)');};
  const web=abrir(),htmlWeb=caja.innerHTML;
  assert.match(htmlWeb,/<div class="esqueleto rc-esqueleto" role="status" aria-label="Cargando tu opinión"><div aria-hidden="true">/,'web: el mismo esqueleto que la app');
  assert.ok(!htmlWeb.includes('Cargando tu opinión…'),'web: sin el párrafo de texto');
  volver.onclick();assert.equal(cierres,1,'web: Volver cierra');
  // Respaldo: sin esqueletoHTML queda el texto de siempre, byte a byte.
  run('var __esq=esqueletoHTML;esqueletoHTML=undefined');
  const resp=abrir();
  assert.equal(caja.innerHTML,'<div class="modal-title">Calificar ramo</div><p class="rc-nombre">Ramo sintético</p><p role="status">Cargando tu opinión…</p><button type="button" class="btn-cancel" data-rc-cerrar>Volver</button>','respaldo: la hoja de carga de siempre');
  volver.onclick();assert.equal(cierres,2,'respaldo: Volver cierra');
  run('esqueletoHTML=__esq');
  ctx.window.Capacitor={isNativePlatform:()=>true};
  const app=abrir(),html=caja.innerHTML;
  assert.match(html,/<div class="esqueleto rc-esqueleto" role="status" aria-label="Cargando tu opinión"><div aria-hidden="true">/,'app: esqueleto con etiqueta para el lector de pantalla y formas ocultas');
  assert.ok(!html.includes('Cargando tu opinión…'),'app: sin el párrafo de texto');
  assert.ok(html.includes(`<small>${periodo} · Sección 1</small>`),'app: semestre y sección desde el inicio');
  for(const [clase,n] of [['rc-escala',5],['rc-asistencia',3],['rc-recomienda rc-recomienda-3',3],['rc-etiquetas',9]]){
    const grupo=html.split(`<div class="${clase}">`)[1]?.split('</div>')[0]||'';
    assert.equal(grupo.split('class="esq ').length-1,n,`app: ${clase} con ${n} piezas`);
  }
  assert.equal(html.split('rc-esq-leyenda').length-1,4,'app: cuatro grupos con leyenda');
  assert.ok(!/<svg|<img|style=/.test(html),'app: sin SVG, imágenes ni estilos en línea');
  assert.match(html,/<div class="modal-btns"><button type="button" class="btn-cancel" data-rc-cerrar>Volver<\/button><\/div>$/,'app: Volver real, en la fila que la app sube a la barra');
  volver.onclick();assert.equal(cierres,3,'app: Volver cierra');
  // Si la carga falla, el aviso reemplaza al esqueleto y pierde su etiqueta.
  const quitados=[];estadoHoja.removeAttribute=a=>quitados.push(a);estadoHoja.className='esqueleto rc-esqueleto';
  soltar[2]({error:{message:'sin red'}});assert.equal(await app,false);
  assert.deepEqual(quitados,['aria-label']);assert.equal(estadoHoja.className,'rc-aviso-carga');
  assert.match(estadoHoja.innerHTML,/No pudimos cargar tu opinión\..*data-fallo-reintentar>Reintentar</,'dice qué faltó y deja reintentar');
  soltar[0]({data:{puede_calificar:true,version:2}});assert.equal(await web,false,'la apertura anterior ya no está vigente');soltar[1]({data:{puede_calificar:true,version:2}});assert.equal(await resp,false,'el respaldo tampoco');
  const css=fs.readFileSync(__dirname+'/../styles.css','utf8');
  assert.ok(css.indexOf('.rc-esqueleto ')>css.indexOf('.rc-nombre{')&&css.indexOf('.rc-esqueleto ')<css.indexOf('.rc-cerrados{'),'el CSS del esqueleto va junto al del formulario');
  assert.ok(!/\.rc-esq[^{}]*\{[^}]*(!important|#[0-9a-f]{3,8}\b|rgb)/i.test(css),'sin !important ni colores fijos: el gris lo da .esq');
  delete ctx.window.Capacitor;
  console.log('OK calificar ramo: semestre, sección y profesor solo si no es coordinado; esqueleto de carga en la web y en la app');
})().catch(e=>{console.error(e);process.exit(1);});
