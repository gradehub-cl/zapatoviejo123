// Panel del profe › Descuentos: si falla la consulta del permiso, la caja lo dice
// y deja reintentar; solo se esconde con un «no» del servidor o sin el SQL.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/marketplace/codigos-anuncio.js'),'utf8');
// sqlClasesDesactualizado vive en perfil-pantalla.js: se trae solo esa función.
const perfil=fs.readFileSync(path.join(__dirname,'../src/marketplace/perfil-pantalla.js'),'utf8');
const sinSql=perfil.slice(perfil.indexOf('function sqlClasesDesactualizado'),perfil.indexOf('\n}\n',perfil.indexOf('function sqlClasesDesactualizado'))+3);
const estado=fs.readFileSync(path.join(__dirname,'../src/app/estado-y-notas.js'),'utf8');
const fallo=estado.slice(estado.indexOf('function falloCargaHTML'),estado.indexOf('\n}\n',estado.indexOf('function pintarFalloCarga'))+3);
const SI=()=>({data:true,error:null}),NO=()=>({data:false,error:null});
const RED=()=>({data:null,error:{message:'TypeError: Failed to fetch'}}),LANZA=()=>{throw new Error('sin red');};
const SIN_SQL=()=>({data:null,error:{code:'PGRST202'}});
function armar(permiso){
  const e={permiso,consultas:0};
  e.ctx={console,Intl,URL,navigator:{onLine:true},esc:String,currentUser:{id:'profe-1'},
    supabaseClient:{rpc(n){
      if(n==='puedo_poner_descuento'){e.consultas++;return e.permiso();}
      return Promise.resolve({data:[],error:null});
    }}};
  vm.createContext(e.ctx);vm.runInContext(src+'\n'+sinSql+'\n'+fallo,e.ctx);
  return e;
}
function nuevaCaja(id){
  const nodos={};
  return {dataset:{descuentosAnuncio:id},hidden:true,innerHTML:'',isConnected:true,addEventListener(){},
    querySelector(s){return nodos[s]||(nodos[s]={dataset:{},addEventListener(){}});}};
}
const pausa=()=>new Promise(r=>setImmediate(r));
const conFormulario=c=>{assert.equal(c.hidden,false);assert.match(c.innerHTML,/Guardar descuentos/);};
const escondida=c=>{assert.equal(c.hidden,true);assert.equal(c.innerHTML,'');};
(async()=>{
  // Falla por red, como respuesta con error o como excepción: se ve y se reintenta.
  for(const falla of [RED,LANZA]){
    const e=armar(falla),c=nuevaCaja('a1');
    await e.ctx.pintarDescuentosProfesor(c);
    assert.equal(c.hidden,false);assert.match(c.innerHTML,/No pudimos cargar tus descuentos/);assert.match(c.innerHTML,/Reintentar/);
    const reintentar=c.querySelector('[data-fallo-reintentar]');
    reintentar.onclick();await pausa();
    assert.equal(e.consultas,2);assert.match(c.innerHTML,/Reintentar/,'si vuelve a fallar, sigue el botón');
    e.permiso=SI;
    reintentar.onclick();await pausa();
    conFormulario(c);assert.equal(e.consultas,3);
  }
  // Reintentar y que el servidor diga que no: se esconde sin dejar el aviso.
  {
    const e=armar(RED),c=nuevaCaja('a1');
    await e.ctx.pintarDescuentosProfesor(c);
    e.permiso=NO;c.querySelector('[data-fallo-reintentar]').onclick();await pausa();
    escondida(c);
  }
  // «No» del servidor, o sin la función: escondida.
  for(const r of [NO,SIN_SQL]){
    const e=armar(r),c=nuevaCaja('a1');
    await e.ctx.pintarDescuentosProfesor(c);escondida(c);
  }
  // Dos anuncios, una consulta; con otra cuenta se pregunta de nuevo.
  {
    const e=armar(SI),a=nuevaCaja('a1'),b=nuevaCaja('a2');
    await Promise.all([a,b].map(c=>e.ctx.pintarDescuentosProfesor(c)));
    conFormulario(a);conFormulario(b);assert.equal(e.consultas,1);
    e.ctx.currentUser={id:'profe-2'};e.permiso=NO;
    const c=nuevaCaja('a3');await e.ctx.pintarDescuentosProfesor(c);
    escondida(c);assert.equal(e.consultas,2);
  }
  console.log('OK descuentos del profe: una falla se reintenta y el permiso es de cada cuenta');
})().catch(e=>{console.error(e);process.exit(1);});
