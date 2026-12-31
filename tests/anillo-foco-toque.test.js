// El anillo turquesa de foco es para el teclado. Al tocar, las hojas mueven el
// foco solas y quedaba dibujado en botones que nadie había elegido (Lucas, 31-12-2026).
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK  ',n);}else{fail++;console.log('  FAIL',n);}};
const fuente=fs.readFileSync(path.join(raiz,'src/app/hojas-modales.js'),'utf8').match(/^function seguirEntrada\(\)\{[\s\S]*?\n\}\n/m)[0];
const montar=telefono=>{
  const oyentes={},html={dataset:{}};
  const ctx={document:{documentElement:html,addEventListener(t,f){oyentes[t]=f;}},matchMedia:()=>({matches:telefono})};
  vm.createContext(ctx);vm.runInContext(fuente+'seguirEntrada();',ctx);
  return {toque:()=>html.dataset.entrada==='toque',tocar:()=>oyentes.pointerdown({}),tecla:(key,tagName='BUTTON',extra={})=>oyentes.keydown({key,target:{tagName,type:extra.type},...extra})};
};
let p=montar(true);
chk('un teléfono parte sin anillo, antes del primer toque',p.toque());
p.tecla('Tab');chk('con Tab vuelve el anillo',!p.toque());
p.tocar();chk('al tocar se va',p.toque());
p.tecla('a','INPUT',{type:'text'});p.tecla('Enter','INPUT',{type:'text'});p.tecla('b','TEXTAREA');
chk('escribir en un campo no lo trae de vuelta',p.toque());
p.tecla('Shift');p.tecla('c','BUTTON',{metaKey:true});chk('ni un atajo como ⌘C',p.toque());
p.tecla('ArrowRight','INPUT',{type:'radio'});chk('las flechas en una opción sí',!p.toque());
p.tocar();p.tecla('Tab','INPUT',{type:'text'});chk('Tab desde un campo sí',!p.toque());
p=montar(false);
chk('un computador parte con el anillo disponible',!p.toque());
p.tocar();chk('y un clic lo esconde',p.toque());

const css=fs.readFileSync(path.join(raiz,'styles.css'),'utf8');
chk('el anillo general sigue existiendo',/^:focus-visible\{outline:2px solid var\(--primary\)/m.test(css));
const regla=css.match(/html\[data-entrada="toque"\] :focus-visible:not\(([^\n]*)/);
chk('solo se apaga al tocar y nunca en los campos de texto',!!regla&&/^textarea,select,\[contenteditable\],input:not\(/.test(regla[1]));
chk('ninguna otra regla apaga el anillo de todo',!/^\*?:focus(-visible)?\{outline:(none|0)/m.test(css));
console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
