// Admin › Descuento GradeHub: si falla la comprobación inicial, «Reintentar» la
// repite una vez para todos los anuncios. DOM y datos sintéticos, handlers reales.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const doc={activeElement:null,body:{}};
const SELECTORES=['h4','[data-descuento-reintentar]','[data-descuento-pct]','[data-descuento-codigo]','[data-descuento-error]','[data-descuento-guardar]','[data-descuento-quitar]'];
function nodo(){
  return {attrs:{},listeners:{},value:'',textContent:'',
    setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
    addEventListener(k,f){(this.listeners[k]||=[]).push(f);},focus(){doc.activeElement=this;},
    tocar(){return Promise.all((this.listeners.click||[]).map(f=>f()));}};
}
function bloque(id){
  let hijos={},html='';
  return {dataset:{adminDescuento:id},isConnected:true,
    get innerHTML(){return html;},
    set innerHTML(v){
      if(Object.values(hijos).includes(doc.activeElement))doc.activeElement=doc.body;
      html=v;hijos={};
      for(const s of SELECTORES)if(s==='h4'?v.includes('<h4'):new RegExp(s.slice(1,-1)+'[ >]').test(v))hijos[s]=nodo();
    },
    querySelector:s=>hijos[s]||null,contains:n=>Object.values(hijos).includes(n)};
}
const pausa=()=>new Promise(r=>setImmediate(r));
const RED=()=>{throw new TypeError('Failed to fetch');},ERROR=()=>({error:{message:'sintético'}}),OK=()=>({data:false}),SIN_SQL=()=>({error:{code:'PGRST202',message:'function missing'}});
async function armar(respuesta){
  const e={respuesta,consultas:[],guardados:[],bloques:[bloque('a1'),bloque('a2')]};
  const anuncios=new Map([['a1',{id:'a1',estado:'borrador',descuento_gradehub_pct:10}],['a2',{id:'a2',estado:'borrador',descuento_gradehub_pct:null}]]);
  const ctx={console,Intl,document:doc,esc:s=>String(s??''),showConfirm(){},
    sqlClasesDesactualizado:x=>x.code==='PGRST202',codigoDescuentoClase:()=>null,
    supabaseClient:{rpc:async(n,p)=>{
      assert.equal(p.p_anuncio_id,null,'la comprobación nunca usa un anuncio real');
      if(n==='admin_descuento_codigo_anuncio')return SIN_SQL();
      e.consultas.push(n);return e.respuesta();
    }}};
  vm.createContext(ctx);vm.runInContext(leer('src/marketplace/admin-clases.js'),ctx);
  doc.activeElement=doc.body;
  await ctx.enlazarDescuentosAdmin({querySelectorAll:()=>e.bloques},anuncios,async(n,p)=>{e.guardados.push(p);});
  e.q=(i,s)=>e.bloques[i].querySelector(`[data-descuento-${s}]`);
  return e;
}
(async()=>{
  for(const falla of [RED,ERROR]){
    const e=await armar(falla);
    assert.equal(e.consultas.length,1);
    assert.match(e.bloques[0].innerHTML,/Actual: <b>10%/,'el descuento actual se lee aunque falle');
    assert.equal(e.q(0,'pct'),null);
    for(const i of [0,1])assert(e.q(i,'reintentar'),'cada anuncio ofrece Reintentar');
    assert.equal(doc.activeElement,doc.body,'abrir el panel no mueve el foco');

    // Vuelve a fallar: queda el botón, con el foco.
    e.q(1,'reintentar').focus();await e.q(1,'reintentar').tocar();
    assert.equal(e.consultas.length,2);
    assert.equal(doc.activeElement,e.q(1,'reintentar'));

    // Dos toques en un bloque y uno en el otro, mientras espera: una consulta.
    let responder;e.respuesta=()=>new Promise(r=>{responder=()=>r(OK());});
    const boton=e.q(1,'reintentar'),espera=boton.tocar();boton.tocar();e.q(0,'reintentar').tocar();
    assert.equal(e.consultas.length,3);
    for(const i of [0,1]){assert.equal(e.q(i,'reintentar').textContent,'Comprobando…');assert.equal(e.q(i,'reintentar').attrs['aria-disabled'],'true');}
    assert.equal(doc.activeElement,boton,'no pierde el foco mientras espera');
    responder();await espera;await pausa();
    assert.equal(e.consultas.length,3);
    for(const i of [0,1]){assert(e.q(i,'pct'),'el editor aparece en todos los anuncios');assert.equal(e.q(i,'reintentar'),null);}
    assert.equal(doc.activeElement,e.bloques[1].querySelector('h4'),'el foco sigue en el bloque tocado');
    assert.equal(doc.activeElement.attrs.tabindex,'-1');

    // Los eventos no se duplicaron al reintentar.
    e.q(1,'pct').value='15';await e.q(1,'guardar').tocar();
    assert.deepEqual(JSON.parse(JSON.stringify(e.guardados)),[{p_anuncio_id:'a2',p_pct:15}]);
  }
  // Si mientras espera se fue a otro control, no se le quita el foco.
  {
    const e=await armar(RED),otro=nodo();
    e.q(0,'reintentar').focus();e.respuesta=async()=>{otro.focus();return OK();};
    await e.q(0,'reintentar').tocar();
    assert(e.q(0,'pct'));assert.equal(doc.activeElement,otro);
  }
  // Sin el SQL no hay botón, ni al abrir ni después de reintentar.
  {
    const e=await armar(SIN_SQL);
    assert.match(e.bloques[0].innerHTML,/Aplica administradores.sql/);assert.equal(e.q(0,'reintentar'),null);
    const f=await armar(RED);f.respuesta=SIN_SQL;await f.q(0,'reintentar').tocar();
    assert.match(f.bloques[0].innerHTML,/Aplica administradores.sql/);assert.equal(f.q(0,'reintentar'),null);
    assert.equal(doc.activeElement,f.bloques[0].querySelector('h4'));
  }
  console.log('OK descuento admin: reintentar comprueba una vez, muestra el editor en todos y conserva el foco');
})().catch(e=>{console.error(e);process.exitCode=1;});
