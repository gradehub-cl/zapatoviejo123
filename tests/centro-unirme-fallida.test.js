// Sumarse a la directiva sin señal (o con el servidor caído) decía «La
// invitación no sirve», aunque siguiera vigente. Solo una regla del servidor
// (P0001) puede decir eso; lo demás se reintenta con el mismo código.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../src/marketplace/centros.js','utf8');
const notas=fs.readFileSync(__dirname+'/../src/app/estado-y-notas.js','utf8');
const a=src.indexOf('async function unirmeACentro'),b=src.indexOf('function entrarAlCentroDesdeModal');
assert(a>0&&b>a);
let respuesta,boton=null,aperturas=0,recargas=0;const pedidos=[];
const hoja={innerHTML:'',dataset:{},querySelector:()=>boton};
const ctx={document:{getElementById:()=>hoja},openModal:()=>{aperturas++;},
  supabaseClient:{rpc:(n,args)=>{pedidos.push([n,args.p_codigo]);return respuesta();}},
  cargarCentros:async()=>{recargas++;},centrosPropios:()=>[{id:'c1'},{id:'c2'}]};
vm.createContext(ctx);
vm.runInContext(/function argsAccion\([\s\S]*?\n\}/.exec(notas)[0]+'\n'+src.slice(a,b),ctx);
const unirme=async r=>{respuesta=r;hoja.innerHTML='';await ctx.unirmeACentro('ABCDEFGHIJ');return hoja.innerHTML;};
(async()=>{
  const fallas=[async()=>{throw new TypeError('Load failed');},
    async()=>({data:null,error:{code:'',message:'TypeError: Load failed'}}),
    async()=>({data:null,error:{message:'Internal Server Error'}})];
  for(const falla of fallas){
    const html=await unirme(falla);
    assert.match(html,/No pudimos sumarte/);
    assert.match(html,/Tu invitación sigue sirviendo/);
    assert.match(html,/data-accion="unirmeACentro" data-args="\[&quot;ABCDEFGHIJ&quot;\]">Reintentar/);
    assert.match(html,/data-accion="closeModal">Cerrar/);
    assert.doesNotMatch(html,/no sirve|Load failed|Internal/);
  }
  let html=await unirme(async()=>({data:null,error:{code:'P0001',message:'la invitación no sirve'}}));
  assert.match(html,/La invitación no sirve/);assert.match(html,/Ya se usó o venció/);assert.doesNotMatch(html,/Reintentar/);
  html=await unirme(async()=>({data:null,error:{code:'P0001',message:'la directiva tiene el máximo de 15 personas'}}));
  assert.match(html,/La directiva ya tiene sus 15 personas\. Pídele a la presidencia que libere un cupo\./);
  assert.doesNotMatch(html,/Ya se usó o venció|no sirve|Reintentar/);
  assert.equal(recargas,0,'si falla no recarga los centros');
  // Reintentar y que ahora sí funcione: el botón queda apagado mientras va.
  boton={disabled:false,textContent:'Reintentar'};
  html=await unirme(async()=>{assert(boton.disabled);return {data:{centro:'c1'},error:null};});
  assert.match(html,/Ya eres parte de la directiva/);
  assert.equal(hoja.dataset.centro,'c1');assert.equal(recargas,1);
  assert.equal(aperturas,pedidos.length);
  assert(pedidos.every(p=>p.join()==='centro_unirme,ABCDEFGHIJ'));
  // El tope que reconoce la app es el que lanza el SQL.
  assert.match(fs.readFileSync(__dirname+'/../supabase/centros_alumnos.sql','utf8'),/raise exception 'la directiva tiene el máximo de 15 personas'/);
  console.log('PASS centro-unirme-fallida');
})().catch(e=>{console.error(e);process.exit(1);});
