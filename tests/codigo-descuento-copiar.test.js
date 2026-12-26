// Si «Copiar» el código de descuento falla (portapapeles negado), se avisa con
// el código para anotarlo. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const toasts=[],navigator={clipboard:{}};
let click;
const caja={querySelector:()=>({addEventListener:(_,f)=>{click=f;}})};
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
  console.log('OK copiar código de descuento: avisa si falla y confirma si resulta');
})().catch(e=>{console.error(e);process.exit(1);});
