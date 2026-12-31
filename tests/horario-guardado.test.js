// Al guardar un horario nuevo, la semana viaja a su pestaña o al aviso. Es una copia: nunca
// toca el horario de verdad, siempre se limpia, y sin movimiento no aparece.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),fuente=JSON.stringify(require('../src/orden.json')).match(/src\/[\w-]+\/horario-guardado\.js/)[0];
const codigo=fs.readFileSync(path.join(raiz,fuente),'utf8');
function correr({reducido=false,pestana=true,top=200}={}){
  const puestos=[],viajes=[];let copias=0;
  const nodo=rect=>({offsetParent:{},isConnected:true,dataset:{},style:{},parentElement:null,getBoundingClientRect:()=>rect,querySelectorAll:()=>[],removeAttribute(){},setAttribute(){},
    animate(k,o){const a={k,o};viajes.push(a);return a;},remove(){puestos.splice(puestos.indexOf(this),1);}});
  const grilla=nodo({left:20,top,bottom:top+240,width:300,height:240});grilla.cloneNode=()=>{copias++;return nodo({});};
  const tab=nodo({left:100,top:10,width:60,height:40});tab.dataset.id='p1';
  const toast=nodo({left:90,top:740,width:200,height:40});
  const ctx=vm.createContext({innerHeight:844,String,Math,movimientoReducido:()=>reducido,curvaMovimiento:()=>({duration:200,easing:'ease-out'}),requestAnimationFrame:f=>f(),getComputedStyle:()=>({backgroundColor:'rgb(255, 255, 255)'}),
    document:{querySelectorAll:s=>s==='.px-grilla'?[grilla]:pestana?[tab]:[],getElementById:()=>toast,body:{append:x=>puestos.push(x)}}});
  vm.runInContext(codigo,ctx);ctx.horarioGuardado('p1');
  return {puestos,viajes,copias,grilla};
}
// Dónde termina el centro de la copia.
const centro=v=>{const [,x,y,k]=v.k.at(-1).transform.match(/translate\((.+)px,(.+)px\) scale\((.+)\)/).map(Number);return [20+x+300*k/2,200+y+240*k/2].map(Math.round);};
let r=correr();
assert.deepStrictEqual(centro(r.viajes[0]),[130,30],'en el computador llega a la pestaña de su plan');
assert.strictEqual(r.puestos.length,1);r.viajes[0].onfinish();
assert.strictEqual(r.puestos.length,0,'al llegar se limpia');
r=correr({pestana:false});
assert.deepStrictEqual(centro(r.viajes[0]),[190,760],'en el teléfono llega al aviso');
r.viajes[0].oncancel();assert.strictEqual(r.puestos.length,0,'si se corta, también se limpia');
assert.deepStrictEqual(r.grilla.style,{},'el horario de verdad no cambia');
assert.strictEqual(correr({reducido:true}).copias,0,'sin movimiento, nada');
assert.strictEqual(correr({top:-400}).copias,0,'si la semana no se ve, nada');
for(const f of ['proximo-semestre','armador-manual']){const s=fs.readFileSync(path.join(raiz,'src/app',f+'.js'),'utf8'),i=s.indexOf('horarioGuardado(limpio.id)');assert(i>0&&s.lastIndexOf('save();',i)>s.lastIndexOf('const limpio=',i),f+': primero se guarda');}
console.log('PASS: 9   FAIL: 0');
