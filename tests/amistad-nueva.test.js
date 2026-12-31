// Aceptar a alguien: qué dice el aviso y que sin movimiento todo siga funcionando.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),orden=require('../src/orden.json');
const fuente=JSON.stringify(orden).match(/src\/[\w-]+\/amistad-nueva\.js/)[0];
const avisos=[],pasos=[];let comunes=[];
const ctx=vm.createContext({console,String,Promise,setTimeout,CSS:{escape:x=>x},document:{querySelector:()=>null},movimientoReducido:()=>true,
  amigosListaCache:[],amigosHorariosCache:new Map(),ramosEnComunAmigo:()=>comunes,
  refrescarAmigos:async()=>{pasos.push('refresca');ctx.amigosListaCache=[{id:'a5',nombre:'Fran',estado:'amigos'}];},
  showToast:(m,e,a)=>{pasos.push('avisa');avisos.push([m,a]);},abrirAmigo(){}});
vm.runInContext(fs.readFileSync(path.join(raiz,fuente),'utf8'),ctx);
(async()=>{
  await ctx.amistadNueva('a5','Fran Díaz');
  assert.deepStrictEqual(pasos,['refresca','avisa']);
  assert.strictEqual(avisos.pop()[0],'Ahora son amigos con Fran Díaz');
  const dice=n=>{comunes=['Cálculo II','Economía','Física'].slice(0,n).map(nombre=>({nombre}));return ctx.textoAmistad({id:'a5',nombre:'Fran'},'Fran Díaz');};
  assert.strictEqual(dice(1),'Fran y tú tienen Cálculo II en común');
  assert.strictEqual(dice(2),'Fran y tú tienen Cálculo II y 1 ramo más en común');
  assert.strictEqual(dice(3),'Fran y tú tienen Cálculo II y 2 ramos más en común');
  assert.strictEqual(ctx.textoAmistad(undefined,'Fran Díaz'),'Ahora son amigos con Fran Díaz');
  const app=fs.readFileSync(path.join(raiz,'src/app/amigos-pantalla.js'),'utf8');
  assert(app.indexOf("rpcAmigos('responder_amistad',{p_id:id,p_aceptar:true})")<app.indexOf('amistadNueva(id,nombre)'),'se celebra después de que el servidor acepta');
  console.log('PASS: 6   FAIL: 0');
})().catch(e=>{console.error(e);process.exit(1);});
