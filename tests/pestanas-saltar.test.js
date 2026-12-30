// De una pestaña a otra lejana solo se mueven la que sale y la que entra: las del
// medio cruzaban la pantalla a toda velocidad.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const fn=app.match(/function saltarPestanas\([\s\S]*?\n\}/)[0];
const TABS=['home','agenda','amigos','stats','perfil'];
function armar(actual){
  const pantallas={},ancho=400;
  TABS.forEach((t,i)=>{
    const pasos=[];let x=(i-actual)*ancho;
    const style={transition:'',set transform(v){x=parseFloat(v.match(/\(([-\d.]+)%/)[1])/100*ancho;pasos.push({x,animado:style.transition!=='none'});},get transform(){return x;}};
    pantallas['screen-'+t]={style,pasos,getBoundingClientRect:()=>({left:x}),mover:v=>{x=v;}};
  });
  const ctx={NAV_TABS:TABS,window:{innerWidth:ancho},document:{getElementById:id=>pantallas[id]||null},pantallasFueraInertes(){}};
  vm.createContext(ctx);vm.runInContext(fn,ctx);
  return {p:t=>pantallas['screen-'+t],ir:(de,a)=>vm.runInContext(`saltarPestanas(${de},${a})`,ctx)};
}
{
  const c=armar(0);c.ir(0,4);
  assert.deepEqual(c.p('perfil').pasos,[{x:400,animado:false},{x:0,animado:true}],'la que entra parte justo al lado');
  assert.deepEqual(c.p('home').pasos,[{x:-400,animado:true}],'la que sale recorre un solo ancho');
  for(const t of ['agenda','amigos','stats']){assert.ok(c.p(t).pasos.every(x=>!x.animado),t+' no se anima');assert.equal(c.p(t).style.transition,'',t+' recupera su transición');}
}
{
  const c=armar(4);c.ir(4,0);
  assert.deepEqual(c.p('home').pasos,[{x:-400,animado:false},{x:0,animado:true}]);
  assert.deepEqual(c.p('perfil').pasos,[{x:400,animado:true}]);
}
{
  // Se arrepiente a mitad: Inicio todavía se ve y vuelve desde donde está.
  const c=armar(4);c.p('home').mover(-150);c.ir(4,0);
  assert.deepEqual(c.p('home').pasos,[{x:0,animado:true}]);
}
console.log('OK: pestañas lejanas sin pasar por las del medio');
