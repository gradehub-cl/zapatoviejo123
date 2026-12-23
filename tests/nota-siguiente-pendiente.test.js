// Al llenar varias notas seguidas con Tab o Enter, la casilla siguiente puede
// ser una evaluación pendiente, que en la ficha es un botón. El foco quedaba en
// ese botón: la nota siguiente se tecleaba sin campo que la recibiera y se
// perdía sin aviso (auditoría #1376, cuentas 1 y 3). Ahora se abre su campo.
const fs=require('fs'),vm=require('vm'),path=require('path');
const fuente=fs.readFileSync(path.join(__dirname,'..','src','app','hojas-modales.js'),'utf8');

let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function ficha(){
  const oyentes=[],otros=[];
  const ctx={console,setTimeout,clearTimeout,casillas:[],
    document:{activeElement:null,addEventListener:(t,f)=>{if(t==='keydown')oyentes.push(f);else otros.push([t,f]);},
      querySelectorAll:()=>ctx.casillas,
      getElementById:()=>({classList:{contains:()=>false}})},
    window:{addEventListener(){}}};
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  const campo=(value,defaultValue='')=>({tipo:'campo',value,defaultValue,soltado:0,enfocado:0,seleccionado:0,
    matches:s=>/input\.eval-row-input/.test(s),
    blur(){this.soltado++;},focus(){this.enfocado++;},select(){this.seleccionado++;}});
  const pendiente=()=>({tipo:'pendiente',abierto:0,enfocado:0,
    matches:s=>/button\.nota-en-fila/.test(s),
    click(){this.abierto++;},focus(){this.enfocado++;}});
  const tecla=(target,key,shiftKey=false)=>{
    const e={target,key,shiftKey,prevenido:false,preventDefault(){this.prevenido=true;}};
    oyentes.forEach(f=>f(e));return e;
  };
  const suceso=(tipo,target,extra={})=>{
    const e={type:tipo,target,prevenido:false,cortado:false,preventDefault(){this.prevenido=true;},stopImmediatePropagation(){this.cortado=true;},...extra};
    for(const [t,f] of otros){if(t===tipo&&!e.cortado)f(e);}
    return e;
  };
  return {ctx,campo,pendiente,tecla,suceso};
}

{
  const f=ficha(),a=f.campo('5,5'),b=f.pendiente(),c=f.pendiente();
  f.ctx.casillas=[a,b,c];
  const e=f.tecla(a,'Tab');
  chk('Tab con una nota escrita la guarda (suelta el campo)',e.prevenido&&a.soltado===1);
  chk('y abre el campo de la evaluación pendiente siguiente',b.abierto===1&&b.enfocado===0);
  chk('sin tocar las demás',c.abierto===0);
}
{
  const f=ficha(),a=f.campo('5,5'),b=f.pendiente();
  f.ctx.casillas=[a,b];
  f.tecla(a,'Enter');
  chk('Enter hace lo mismo: no deja el foco en un botón',a.soltado===1&&b.abierto===1);
}
{
  const f=ficha(),a=f.pendiente(),b=f.campo('6,0');
  f.ctx.casillas=[a,b];
  f.tecla(b,'Tab',true);
  chk('Shift+Tab abre la pendiente anterior',a.abierto===1);
}
{
  const f=ficha(),a=f.campo('5,5'),b=f.campo('4,0','4,0');
  f.ctx.casillas=[a,b];
  f.tecla(a,'Tab');
  chk('si la siguiente ya tiene nota, se enfoca y se selecciona como antes',b.enfocado===1&&b.seleccionado===1);
}
{
  const f=ficha(),a=f.campo('4,0','4,0'),b=f.pendiente();
  f.ctx.casillas=[a,b];
  const e=f.tecla(a,'Tab');
  chk('Tab sin cambios sigue el orden nativo y no abre nada',!e.prevenido&&a.soltado===0&&b.abierto===0);
}
{
  const f=ficha(),a=f.campo('5,5');
  f.ctx.casillas=[a];
  f.tecla(a,'Enter');
  chk('en la última casilla solo guarda',a.soltado===1);
}

// Con el dedo o el mouse: soltar el campo repintaba la ficha antes del clic y la
// casilla tocada ya no existía. Había que tocar dos veces por nota (2026-12-23).
{
  const f=ficha(),a=f.campo('5,5'),b=f.pendiente(),nuevoB=f.pendiente();
  const control=x=>Object.assign(x,{closest:()=>x,getAttribute:()=>null});
  control(a);control(b);a.isConnected=true;
  f.ctx.casillas=[a,b];f.ctx.document.activeElement=a;
  a.blur=function(){this.soltado++;this.isConnected=false;f.ctx.document.activeElement=null;f.ctx.casillas=[f.campo('5,5','5,5'),nuevoB];};
  const abajo=f.suceso('mousedown',b);
  chk('al apoyar en otra casilla no se suelta todavía el campo',abajo.prevenido&&a.soltado===0);
  const clic=f.suceso('click',b);
  chk('el toque guarda la nota y abre la casilla ya repintada',a.soltado===1&&nuevoB.abierto===1&&b.abierto===0&&clic.cortado);
}
{
  const f=ficha(),a=f.campo('88'),b=f.pendiente();
  const control=x=>Object.assign(x,{closest:()=>x,getAttribute:()=>null});
  control(a);control(b);a.isConnected=true;
  f.ctx.casillas=[a,b];f.ctx.document.activeElement=a;
  f.suceso('click',b);
  chk('una nota inválida se queda en su campo',a.enfocado===1&&b.abierto===0);
}
{
  const f=ficha(),a=f.campo('4,2','4,2'),b=f.pendiente();
  b.closest=()=>b;f.ctx.casillas=[a,b];f.ctx.document.activeElement=a;
  chk('sin cambios el toque sigue su curso normal',!f.suceso('mousedown',b).prevenido&&!f.suceso('click',b).cortado);
}
{
  const f=ficha(),a=f.campo('4,2','4,2');f.ctx.casillas=[a];
  a.setSelectionRange=function(i,j){this.rango=[i,j];};
  f.suceso('focusin',a);
  chk('entrar a una nota puesta la selecciona: escribir la reemplaza',a.rango&&a.rango[0]===0&&a.rango[1]===3);
}

console.log(`\n${ok} ok, ${fail} fallas`);
process.exit(fail?1:0);
