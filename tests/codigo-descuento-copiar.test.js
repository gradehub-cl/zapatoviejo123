// Si «Copiar» el código de descuento falla (portapapeles negado), se avisa con
// el código para anotarlo. Si falla la conexión al pedirlo, se avisa y se puede
// reintentar; el foco no se pierde ni se le quita a otro control. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const toasts=[],navigator={clipboard:{}};
let click;
const caja={querySelector:()=>({addEventListener:(_,f)=>{click=f;},focus(){}})};
const ctx={console,URL,navigator,esc:String,showToast:(...a)=>toasts.push(a),
  supabaseClient:{rpc:async()=>({data:'PRUEBA10',error:null})}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8'),ctx);
ctx.document={createElement:()=>caja};
const boton={dataset:{pedirCodigo:'primera'},getAttribute:()=>null,setAttribute(){},closest:()=>null,replaceWith(){}};
(async()=>{
  await ctx.pedirCodigoClase('a1',boton);
  navigator.clipboard.writeText=async()=>{throw new Error('negado');};
  await click();
  assert.deepEqual(toasts.pop(),['No pudimos copiarlo. Anota el código: PRUEBA10',true]);
  navigator.clipboard.writeText=async()=>{};
  await click();
  assert.deepEqual(toasts.pop(),['Código copiado']);

  // Pide un código con un botón enfocado; al deshabilitarlo el foco cae en body,
  // como en el navegador. `mientras` corre con la RPC en curso.
  async function pedir({rpc,mientras=()=>{}}){
    const body={},doc={body,createElement:()=>nueva},attrs={};
    const enfocable=o=>Object.assign(o,{focus(){doc.activeElement=o;}});
    const copiar=enfocable({addEventListener(){}}),nueva={querySelector:()=>copiar};
    let apagado=false,llamadas=0;
    const b=enfocable({dataset:{pedirCodigo:'primera'},closest:()=>null,reemplazos:0,
      getAttribute:k=>attrs[k]??null,setAttribute(k,v){attrs[k]=v;},removeAttribute(k){delete attrs[k];},
      replaceWith(){b.reemplazos++;if(doc.activeElement===b)doc.activeElement=body;}});
    Object.defineProperty(b,'disabled',{get:()=>apagado,set(v){apagado=v;if(v&&doc.activeElement===b)doc.activeElement=body;}});
    ctx.document=doc;b.focus();toasts.length=0;
    ctx.supabaseClient.rpc=async()=>{llamadas++;mientras(doc);return rpc();};
    await ctx.pedirCodigoClase('a1',b);
    return {b,doc,copiar,attrs,llamadas};
  }
  const aviso=[['No pudimos mostrar el código. Intenta de nuevo.',true]];
  const bien=()=>({data:'PRUEBA10',error:null}),lanza=()=>{throw new Error('sin red');};
  for(const rpc of [lanza,()=>({data:null,error:{message:'x'}})]){
    const r=await pedir({rpc});
    assert.deepEqual(toasts,aviso,'un solo aviso de error');
    assert.equal(r.b.disabled,false);
    assert.ok(!('aria-busy' in r.attrs),'sin aria-busy');
    assert.equal(r.doc.activeElement,r.b,'el foco vuelve a «Ver código»');
    assert.equal(r.llamadas,1,'no se reintenta solo: el servidor cuenta cada pedido');
  }
  const ok=await pedir({rpc:bien});
  assert.equal(ok.doc.activeElement,ok.copiar,'el foco pasa a «Copiar»');
  assert.equal(ok.b.reemplazos,1);assert.equal(ok.llamadas,1);assert.equal(toasts.length,0);
  const otro={};
  for(const rpc of [bien,lanza]){
    const r=await pedir({rpc,mientras:d=>{d.activeElement=otro;}});
    assert.equal(r.doc.activeElement,otro,'no le quita el foco a otro control');
  }
  console.log('OK código de descuento: avisa si falla, confirma si resulta y conserva el foco');
})().catch(e=>{console.error(e);process.exit(1);});
