// El aviso bajo el campo de ponderación usa coma decimal, igual que el campo
// de al lado («33,33»): «Faltan 33,67% para completar 100%», no «33.67%».
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const appPath=process.env.GRADEHUB_APP||raiz+'app.js';
const src=[raiz+'data.js',raiz+'engine.js',appPath,raiz+'app-session.js',raiz+'render-main.js',raiz+'render-agenda.js']
  .map(f=>fs.readFileSync(f,'utf8')).join('\n');

function elemento(){
  const oyentes={};
  return {style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
    addEventListener(t,fn){(oyentes[t]=oyentes[t]||[]).push(fn);},disparar(t){(oyentes[t]||[]).forEach(fn=>fn({target:this}));},
    appendChild(){},remove(){},focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
    querySelector(){return null},querySelectorAll(){return []},value:'',innerHTML:'',textContent:'',className:'',hidden:false,dataset:{},children:[]};
}
let ids={};
const ctx={
  window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>ids[id]||(ids[id]=elemento()),createElement:elemento,addEventListener(){},querySelector(){return elemento()},querySelectorAll(){return []},documentElement:elemento(),body:elemento()},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  getComputedStyle:()=>({getPropertyValue:()=>''}),setTimeout(fn){fn();return 0},clearTimeout(){},requestAnimationFrame(){return 0},cancelAnimationFrame(){},console,gtag(){}
};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;
function chk(nombre,cond,extra){if(cond){ok++;console.log('  OK   '+nombre);}else{fail++;console.log('  FAIL '+nombre+(extra?' → '+extra:''));}}

function control(libre){
  ids={'m-cat-peso-num':elemento(),'m-cat-peso':elemento(),'m-peso-hint':elemento(),'m-peso-libre':elemento()};
  ids['m-peso-libre'].value=libre;
  vm.runInContext('wirePesoControl()',ctx);
  return ids;
}
function escribir(d,texto){d['m-cat-peso-num'].value=texto;d['m-cat-peso-num'].disparar('input');return d['m-peso-hint'].textContent;}

console.log('\n=== Aviso de ponderación con coma decimal ===');
let d=control('66.67');
let t=escribir(d,'33');
chk('falta con coma',t==='Faltan 33,67% para completar 100%',t);
chk('sin punto decimal al faltar',!/\d\.\d/.test(t),t);

d=control('66.67');
t=escribir(d,'67,17');
chk('pasarse con coma',t==='Te pasas por 0,5%',t);
chk('sin punto decimal al pasarse',!/\d\.\d/.test(t),t);
chk('clase de exceso',d['m-peso-hint'].className==='peso-hint over');

d=control('100');
chk('entero queda igual',escribir(d,'70')==='Faltan 30% para completar 100%');
chk('justo 100',escribir(d,'100')==='Las evaluaciones suman 100%');

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
