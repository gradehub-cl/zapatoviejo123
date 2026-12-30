// Ficha de ramo: consulta, calificación, contexto y respuestas tardías. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function elemento(){return {innerHTML:'',textContent:'',hidden:false,isConnected:true,children:new Map(),attrs:{},
  querySelector(s){if(s==='button'&&!this.innerHTML.includes('<button'))return null;if(!this.children.has(s))this.children.set(s,elemento());return this.children.get(s);},
  setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},focus(){}};}
const elements=Object.fromEntries(['ramo-profe','calif-accion','editar-profe'].map(k=>[k,elemento()]));
const raiz=elements['ramo-profe'],boton=elements['calif-accion'];
const r={id:'local-1',seccion:2,nombre:'Ramo sintético',color:'#123456',categorias:[{notas:[{valor:4.7}]}]};
let llamadas=[],respuestas={},toasts=[],ediciones=0;
const ctx={S:{tenant:'uc',ramos:[r]},currentUser:{id:'cuenta-1'},currentRamoId:r.id,
  esCuentaProfesor:()=>ctx.S.tipoCuenta==='profesor',
  semester:()=>'2026-2',showToast:t=>toasts.push(t),openEditRamoModal:()=>ediciones++,modalColor:r.color,
  esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  document:{getElementById:id=>elements[id]||null,querySelectorAll:()=>[]},
  supabaseClient:{rpc:async(nombre,args)=>{llamadas.push({nombre,args});return {data:[respuestas[nombre]||{}]};}}};
vm.createContext(ctx);vm.runInContext(read('data.js')+'\n'+read('render-main.js'),ctx);
const plano=x=>JSON.parse(JSON.stringify(x)),base=JSON.stringify(ctx.S);
// Calificar se abre con la mitad del ramo evaluada (por peso). Este test parte
// con el ramo abierto; el umbral se prueba al final.
let avance={pct:60,pending:40,total:100},completo=false;
ctx.ramoProgress=()=>avance;ctx.ramoCompletamenteEvaluado=()=>completo;
(async()=>{
  respuestas={profesor_docente_estado:{nombre_publico:null,mi_nombre:null},profesor_calificacion_estado:{total:0,puede_calificar:true}};
  await ctx.renderDocenteRamo(r);
  assert.equal(raiz.innerHTML,'');assert.equal(boton.hidden,false);assert.match(boton.innerHTML,/Calificar profesor/);
  assert.deepEqual(plano(llamadas.filter(x=>x.nombre!=='ramo_calificacion_estado').map(x=>x.args)),[{p_ramo_id:'local-1',p_seccion:2,p_periodo:'2026-2'},{p_ramo_id:'local-1',p_seccion:2,p_periodo:'2026-2'}]);
  assert.equal(llamadas.filter(x=>x.nombre==='ramo_calificacion_estado').length,1);
  assert.equal(JSON.stringify(ctx.S),base,'no toca notas ni datos académicos');
  assert.equal(ctx.nombreCorto('Pamela Andrea Mena'),'Pamela A. Mena','segundo nombre sigue abreviado en ficha');
  respuestas.profesor_docente_estado={nombre_publico:'Lucas José Irarrázaval Bulnes',mi_nombre:'Lucas José Irarrázaval Bulnes'};
  respuestas.profesor_calificacion_estado={total:12,promedio:4.3,mi_estrellas:4,mi_otro:'Amable',puede_calificar:true};
  await ctx.renderDocenteRamo(r);
  assert.match(raiz.innerHTML,/Lucas J\. Irarrázaval/);assert.match(raiz.innerHTML,/4,3<\/strong>/);
  assert.match(raiz.innerHTML,/aria-label="Profesor Lucas José Irarrázaval Bulnes\. Promedio 4,3 de 5\. Ver su ficha"/,'rediseño 2026-12: la línea del profe abre su ficha');
  assert.doesNotMatch(raiz.innerHTML,/Profesor:|12 calificaciones|Amable/);assert.equal(boton.hidden,true,'desaparece después de calificar');
  await ctx.pintarProfesorEditarRamo(r);
  assert.match(elements['editar-profe'].innerHTML,/Lucas J\. Irarrázaval[\s\S]*Tu calificación: 4 de 5/);
  respuestas.profesor_calificacion_estado={total:2,promedio:4.5,puede_calificar:true};
  await ctx.renderDocenteRamo(r);assert.doesNotMatch(raiz.innerHTML,/4\.5/);assert.equal(boton.hidden,false);
  respuestas.profesor_calificacion_estado.puede_calificar=false;
  await ctx.renderDocenteRamo(r);assert.equal(boton.hidden,true);assert.doesNotMatch(raiz.innerHTML,/Calificar profesor|Editar tu calificación/,"sin permiso no abre calificar; la ficha del profe sí se ve");
  // Sin nombre publicado en la sección, igual muestra las estrellas del que informaste.
  respuestas.profesor_docente_estado={nombre_publico:null,mi_nombre:'Pamela Mena'};
  respuestas.profesor_calificacion_estado={docente:'Pamela Mena',total:3,promedio:4,mi_estrellas:5,puede_calificar:true};
  await ctx.renderDocenteRamo(r);assert.match(raiz.innerHTML,/Pamela Mena[\s\S]*4,0<\/strong>/);
  assert.match(raiz.innerHTML,/aria-label="Profesor Pamela Mena\. Promedio 4,0 de 5\./);
  ctx.supabaseClient.rpc=async()=>({error:{message:'red caída'}});
  await ctx.renderDocenteRamo(r);assert.equal(boton.hidden,false);assert.equal(boton.textContent,'Reintentar');assert(toasts.length);
  // Sin señal no se interrumpe por el profe: queda la línea que ya se sabía y ningún aviso.
  const avisosAntes=toasts.length;ctx.navigator={onLine:false};
  await ctx.renderDocenteRamo(r);assert.equal(toasts.length,avisosAntes);assert.equal(boton.hidden,true);assert.match(raiz.innerHTML,/Pamela Mena/);
  ctx.navigator={onLine:true};
  ctx.supabaseClient.rpc=async n=>({data:[n==='profesor_docente_estado'?{nombre_publico:'<img src=x onerror=alert(1)>',mi_nombre:null}:{total:0,puede_calificar:true}]});
  await ctx.renderDocenteRamo(r);assert.doesNotMatch(raiz.innerHTML,/<img/);assert(!boton.attrs['aria-label'],'el reintento no deja un nombre accesible obsoleto');
  const resolvers=[];ctx.supabaseClient.rpc=()=>new Promise(resolve=>resolvers.push(resolve));
  const pendiente=ctx.renderDocenteRamo(r);ctx.currentUser={id:'otra-cuenta'};
  resolvers.forEach(resolve=>resolve({data:[{nombre_publico:'No debe aparecer',mi_nombre:'Privado',puede_calificar:true}]}));await pendiente;
  assert.doesNotMatch(raiz.innerHTML,/No debe aparecer|Privado/);
  let consultas=0;ctx.supabaseClient.rpc=async()=>{consultas++;return {data:[]};};
  ctx.currentUser=null;await ctx.renderDocenteRamo(r);assert.equal(raiz.innerHTML,'');assert.equal(boton.hidden,true);
  let secciones=0;ctx.abrirSeccionParaCalificar=()=>secciones++;
  ctx.currentUser={id:'cuenta-1'};r.seccion=null;await ctx.renderDocenteRamo(r);assert.equal(consultas,0);assert.equal(boton.hidden,false);boton.onclick();assert.equal(secciones,1);assert.equal(ediciones,0,'no abre el editor completo');
  // Umbral: 49,9% no abre, 50% sí; cerrar el ramo abre aunque la pauta sea rara; sin pauta no.
  for(const [a,c,esperado] of [[{pct:50,pending:50.1,total:100},false,false],[{pct:50,pending:50,total:100},false,true],[{pct:0,pending:0,total:0},false,false],[{pct:0,pending:0,total:0},true,true]]){
    avance=a;completo=c;assert.equal(ctx.calificacionAbiertaRamo(r),esperado,JSON.stringify(a)+' '+c);
  }
  ctx.ramoProgress=()=>{throw Error('sin pauta');};completo=false;assert.equal(ctx.calificacionAbiertaRamo(r),false,'un error no abre calificar');
  ctx.ramoProgress=()=>({pct:30,pending:70,total:100});
  r.seccion=2;ctx.supabaseClient.rpc=async(nombre)=>({data:[{profesor_docente_estado:{nombre_publico:'Ana Ejemplo'},profesor_calificacion_estado:{total:0,puede_calificar:true},ramo_calificacion_estado:{puede_calificar:true,mia:null}}[nombre]]});
  await ctx.renderDocenteRamo(r);assert.equal(boton.hidden,true,'bajo la mitad no hay botón Calificar');assert.doesNotMatch(raiz.innerHTML,/Calificar profesor|Editar tu calificación/,'ni el nombre del profe abre la hoja de calificar');assert.match(raiz.innerHTML,/Ana Ejemplo/);
  ctx.supabaseClient.rpc=async(nombre)=>({data:[{profesor_docente_estado:{nombre_publico:'Ana Ejemplo'},profesor_calificacion_estado:{total:0,mi_estrellas:4,puede_calificar:true},ramo_calificacion_estado:{puede_calificar:true,mia:null}}[nombre]]});
  await ctx.renderDocenteRamo(r);assert.match(raiz.innerHTML,/Ver su ficha/,'el nombre abre la ficha del profe; editar lo calificado queda en Editar ramo');
  r.seccion=null;await ctx.renderDocenteRamo(r);assert.equal(boton.hidden,true,'sin sección tampoco ofrece Calificar bajo la mitad');
  ctx.ramoProgress=()=>({pct:50,pending:50,total:100});await ctx.renderDocenteRamo(r);assert.equal(boton.hidden,false,'desde la mitad sí');
  ctx.S.ramos=[];assert.equal(ctx.contextoDocente(r),null);
  console.log('OK ficha de profesor: nombre corto, promedio desde 3, sin etiquetas públicas, editar, reintentar, XSS y cambio de cuenta');
})().then(()=>terminado=true,e=>{console.error(e);process.exitCode=1;});
let terminado=false;process.on('exit',()=>{if(!terminado&&!process.exitCode){console.error('el test no terminó');process.exitCode=1;}});
