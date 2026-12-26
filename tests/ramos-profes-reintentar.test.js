// Ramos y profes: si falla la búsqueda de profes sale «Reintentar», que repite
// la misma consulta sin tener que editar el texto. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(k,v){this['_'+k]=v;},removeAttribute(){},getAttribute(k){return this['_'+k]??null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nuevoStub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{activeElement:null,getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},querySelector:()=>null,querySelectorAll:()=>[],body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx),doc=ctx.document;

// La lista crea botones nuevos en cada pintada, como el DOM: los anteriores
// salen del documento y se llevan el foco.
const caja=el('rp-lista'),campo=el('rp-buscar');
let html='',botones=[];
Object.defineProperty(caja,'innerHTML',{get:()=>html,set:v=>{
  html=v;if(botones.includes(doc.activeElement))doc.activeElement=null;
  botones=[...v.matchAll(/<button[^>]*? data-(rp-[a-z-]+)(?:="([^"]*)")?/g)].map(m=>{
    const b={dataset:{[m[1].replace(/-(.)/g,(_,c)=>c.toUpperCase())]:m[2]||''},closest:()=>b,focus(){doc.activeElement=b;}};return b;});}});
caja.contains=x=>botones.includes(x);
caja.querySelectorAll=()=>botones;
doc.querySelector=s=>s==='#rp-lista [data-rp-reintentar]'?reintentar()||null:null;
campo.focus=()=>{doc.activeElement=campo;};
const reintentar=()=>botones.find(b=>'rpReintentar' in b.dataset);
const tocar=b=>{ctx.__b=b;run('tocarListaRamosProfes({target:__b})');};
const ramosALaVista=()=>botones.filter(b=>'rpRamo' in b.dataset).length;
const espera=()=>new Promise(r=>setTimeout(r,350));// la búsqueda parte a los 300 ms
const ERROR=/No pudimos buscar profes/;

// Cliente falso: cada llamada saca la respuesta siguiente ('falla' o las filas).
const FILAS=[{ramo_clave:'ficticio101',docente:'Rosa Ficticia'}];
const llamadas=[],respuestas=[];
ctx.__cliente={rpc:async(nombre,args)=>{assert.equal(nombre,'profesor_buscar_ramos');llamadas.push(args);
  const r=respuestas.shift();return r==='falla'?{data:null,error:new Error('red')}:{data:r,error:null};}};
run(`S.tenant='uc';currentUser={id:'x'};supabaseClient=__cliente;
  rpAsegurar=()=>{};pedirCatalogoOpiniones=()=>{};catalogoOpinionesEnCamino=()=>false;nombrarClavesRamos=async()=>{};
  var __ramos=60;opinionesRamosDeBusqueda=(q,s,n)=>Array.from({length:Math.min(n,__ramos)},(_,i)=>({nombre:'Ramo Sintético '+i}));`);
const buscar=t=>{ctx.__t=t;run('rpConsulta=__t;pintarListaRamosProfes()');};

(async()=>{
  // Sin falla no hay botón.
  respuestas.push(FILAS);buscar('sin falla');await espera();
  assert.match(html,/Rosa Ficticia/);assert.doesNotMatch(html,ERROR);assert(!reintentar(),'sin falla no hay botón');

  // Falla con el límite ya ampliado.
  respuestas.push('falla');buscar('ficticia');
  assert(!reintentar(),'mientras busca no hay botón');
  const pagina=ramosALaVista();
  tocar(botones.find(b=>'rpMasRamos' in b.dataset));
  const ampliados=ramosALaVista();assert(ampliados>pagina);
  await espera();
  assert.match(html,ERROR);assert(reintentar(),'con la falla sale «Reintentar»');
  assert.match(html,/<button type="button" class="docente-link" data-rp-reintentar>Reintentar<\/button>/);

  // Un repintado cualquiera no le quita el foco al botón.
  reintentar().focus();run('rpHtmlPintado=null;pintarListaRamosProfes()');
  assert.equal(doc.activeElement,reintentar());

  // Vuelve a fallar: mismo texto, los ramos siguen y el botón también.
  let antes=llamadas.length;respuestas.push('falla');tocar(reintentar());
  assert(!reintentar());assert.doesNotMatch(html,ERROR);
  assert.equal(doc.activeElement,campo,'el foco pasa al campo');
  assert.equal(ramosALaVista(),ampliados,'conserva el límite ampliado');
  await espera();
  assert.equal(llamadas.length,antes+1);assert.equal(llamadas.at(-1).p_q,'ficticia');
  assert.match(html,ERROR);assert(reintentar(),'si vuelve a fallar, el botón sigue');

  // Ahora responde. Sin el foco en el botón no se mueve: abriría el teclado.
  doc.activeElement=null;antes=llamadas.length;respuestas.push(FILAS);tocar(reintentar());
  assert.equal(doc.activeElement,null);
  await espera();
  assert.equal(llamadas.length,antes+1);
  assert.match(html,/Rosa Ficticia/);assert.doesNotMatch(html,ERROR);assert(!reintentar());
  assert.equal(ramosALaVista(),ampliados);

  // Otra búsqueda sí parte de la primera página.
  respuestas.push(FILAS);buscar('otra cosa');assert.equal(ramosALaVista(),pagina);await espera();

  // Sin cliente falla al tiro: el botón no desaparece y conserva el foco.
  run('supabaseClient=null');buscar('desconectada');assert(reintentar());
  reintentar().focus();tocar(reintentar());
  assert(reintentar());assert.equal(doc.activeElement,reintentar());
  console.log('PASS: Ramos y profes, reintentar la búsqueda de profes');
})().catch(e=>{console.error(e);process.exit(1);});
