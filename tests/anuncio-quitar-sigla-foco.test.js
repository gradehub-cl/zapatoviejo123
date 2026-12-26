// Al quitar un ramo elegido, su botón «×» desaparece: el foco pasa al buscador.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');

function montar(valor){
  const ctx={console,Intl,S:{tenant:'fen'},Event:class{},esc:s=>String(s),setTimeout(){},showToast(){}};
  vm.createContext(ctx);vm.runInContext(leer('marketplace.js'),ctx);vm.runInContext(leer('profesor.js'),ctx);
  vm.runInContext('nombresRamosParaClases=()=>({MAT1620:"Cálculo II",EAE110A:"Introducción a la Economía"})',ctx);
  let foco=null;
  const campo=(value='')=>({value,innerHTML:'',disabled:false,handlers:{},
    addEventListener(tipo,fn){this.handlers[tipo]=fn;},setAttribute(){},dispatchEvent(){},
    querySelectorAll(){return [];},querySelector(){return null;},
    focus(){if(!this.disabled)foco=this;}});
  const buscar=campo(),oculto=campo(valor),elegidas=campo(),tenant=campo('fen');
  // Los «×» salen del HTML que se acaba de pintar, con su manejador.
  let botones=[];
  elegidas.querySelectorAll=()=>botones=[...elegidas.innerHTML.matchAll(/data-quitar-sigla="([^"]+)"/g)]
    .map(m=>({dataset:{quitarSigla:m[1]},addEventListener(_,fn){this.click=fn;}}));
  const fields={'siglas-buscar':buscar,siglas:oculto,'ramos-resultados':campo(),'ramos-elegidos':elegidas,tenant};
  ctx.__form={isConnected:true};ctx.__campo=id=>fields[id];
  vm.runInContext('activarBuscadorRamosClase(__form,__campo)',ctx);
  return {buscar,oculto,tenant,foco:()=>foco,quitar:sg=>botones.find(b=>b.dataset.quitarSigla===sg).click()};
}

const dos=montar('MAT1620, EAE110A');
assert.equal(dos.foco(),null,'abrir el editor no mueve el foco');
assert.equal(dos.buscar.disabled,true);
dos.quitar('MAT1620');
assert.equal(dos.oculto.value,'EAE110A');
assert.equal(dos.buscar.disabled,false);
assert.equal(dos.foco(),dos.buscar,'quitar uno de dos enfoca el buscador');

const una=montar('MAT1620');
una.quitar('MAT1620');
assert.equal(una.oculto.value,'');
assert.equal(una.foco(),una.buscar,'quitar el único enfoca el buscador');

const cambio=montar('MAT1620');
cambio.tenant.value='uc';cambio.tenant.handlers.change();
assert.equal(cambio.foco(),null,'cambiar de universidad no mueve el foco');
console.log('OK quitar un ramo elegido deja el foco en el buscador');
