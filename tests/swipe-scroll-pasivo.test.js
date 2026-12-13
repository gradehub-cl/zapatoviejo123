// El touchmove no pasivo del swipe entre pestañas solo existe mientras el gesto
// se decide o arrastra en horizontal. Un scroll vertical lo suelta apenas se
// decide, y un toque que parte en un botón ni lo registra: el navegador
// desplaza sin esperar al JS. El arrastre horizontal sigue frenando el scroll.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');
const i=app.indexOf('(function initSwipeNav(){');
assert.ok(i>0,'existe initSwipeNav');
const fuente=app.slice(i,app.indexOf('\n})();',i)+6);
const oyentes={};
const clases=new Set();
const appEl={clientWidth:390,classList:{add:c=>clases.add(c),remove:c=>clases.delete(c)}};
const document={
  addEventListener(t,f,o){(oyentes[t]=oyentes[t]||[]).push({f,o});},
  removeEventListener(t,f){oyentes[t]=(oyentes[t]||[]).filter(x=>x.f!==f);},
  querySelector:()=>appEl,getElementById:()=>null,
};
let pestana=null,transform=null;
const ctx={document,window:{innerWidth:390},Date,NAV_TABS:['home','stats','agenda'],currentTab:'home',currentTabIdx:0,
  setTabTransforms:(i,dx)=>{transform=dx;},showTab:t=>{pestana=t;}};
vm.createContext(ctx);vm.runInContext(fuente,ctx);
const mov=()=>(oyentes.touchmove||[]);
const toque=(x,y,target={closest:()=>null})=>({touches:[{clientX:x,clientY:y}],changedTouches:[{clientX:x,clientY:y}],target,cancelable:true,
  prevenido:false,preventDefault(){this.prevenido=true;}});
const disparar=(t,e)=>(oyentes[t]||[]).slice().forEach(x=>x.f(e));

assert.equal(mov().length,0,'sin gesto no hay touchmove registrado');

// Un toque que parte sobre un botón no registra nada.
disparar('touchstart',toque(100,100,{closest:()=>({})}));
assert.equal(mov().length,0,'un toque en un botón no frena el scroll');
disparar('touchend',toque(100,100));

// Scroll vertical: se registra al tocar y se suelta al decidirse vertical.
disparar('touchstart',toque(100,100));
assert.equal(mov().length,1,'mientras se decide hay un touchmove');
assert.equal(mov()[0].o.passive,false);
const vertical=toque(102,140);disparar('touchmove',vertical);
assert.equal(vertical.prevenido,false,'el scroll vertical no se frena');
assert.equal(mov().length,0,'decidido vertical, se suelta el listener');
disparar('touchend',toque(102,160));
assert.equal(pestana,null,'un scroll vertical no cambia de pestaña');

// Arrastre horizontal: sigue frenando el scroll y cambia de pestaña.
disparar('touchstart',toque(300,100));
const h1=toque(280,102);disparar('touchmove',h1);
const h2=toque(150,104);disparar('touchmove',h2);
assert.equal(h2.prevenido,true,'el arrastre horizontal frena el scroll vertical');
assert.equal(transform,-150);
disparar('touchend',toque(150,104));
assert.equal(pestana,'stats','soltar lejos pasa a la pestaña siguiente');
assert.equal(mov().length,0,'al soltar se quita el listener');
console.log('OK: touchmove no pasivo solo durante el swipe horizontal');
