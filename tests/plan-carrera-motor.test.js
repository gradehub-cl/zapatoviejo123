// Motor del plan de la carrera: requisitos, correquisitos, tope de créditos,
// ramos de un solo semestre, semestres en pausa. Se compara con la búsqueda
// exhaustiva en casos chicos. Ramos ficticios.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/plan-carrera/motor.js'),'utf8'),ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const T=(req=true,extra={})=>({clave:'x',nombre:'x',creditos:10,desde:0,dicta:null,ideal:0,req,...extra});
const dep=(d,co=false)=>({dep:d,co});
const O=(extra={})=>({tope:50,inicio:1,pausas:new Set(),...extra});
const calc=(t,o=O())=>ctx.planCalcular(t,o);

let r=calc([T(),T(dep(0)),T(dep(1))]);
chk('una cadena de tres ocupa tres semestres en orden',r.semestres===3&&r.pos.join()==='0,1,2');
r=calc([T(dep(1,true)),T()]);
chk('un correquisito puede ir el mismo semestre',r.semestres===1);
r=calc([T(dep(1,true)),T(dep(0,true))]);
chk('dos correquisitos mutuos van juntos y no se marcan como círculo',r.semestres===1&&!r.tareas.some(t=>t.circular));
r=calc([T(dep(1)),T(dep(0))]);
chk('un requisito circular no deja ramos fuera y se marca',r.semestres===2&&r.tareas.filter(t=>t.circular).length===1);
r=calc([T(),T(),T({tipo:'o',partes:[dep(0),dep(1)]},{desde:0})],O({tope:10}));
chk('con «o» basta una de las dos opciones',r.semestres===3&&r.pos[2]>Math.min(r.pos[0],r.pos[1]));
r=calc([T(true,{dicta:1}),T(dep(0),{dicta:1})]);
chk('dos seguidos que se dictan solo el primer semestre dejan un año entremedio',r.pos.join()==='0,2');
r=calc([T(true,{dicta:2})]);
chk('uno del segundo semestre no parte en el primero',r.pos[0]===1);
r=calc([T(),T(dep(0))],O({pausas:new Set([0,1])}));
chk('los semestres en pausa quedan vacíos',r.pos.join()==='2,3');
r=calc([T(),T(true,{creditos:60}),T()]);
chk('un ramo más pesado que el tope va solo',r.semestres===2&&r.pos.filter(p=>p===r.pos[1]).length===1);
r=calc([T(true,{dificil:true}),T(true,{dificil:true}),T(),T(dep(2))]);
chk('separa dos ramos difíciles si no alarga la carrera',r.semestres===2&&r.pos[0]!==r.pos[1]);
chk('sin ramos no hay semestres',calc([]).semestres===0);

// Árbol de siglas → tareas.
const res=s=>({A:true,B:0,C:1}[s]??null),cu=(sigla,co)=>({tipo:'curso',sigla,co});
let q=ctx.planRequisito({tipo:'y',partes:[cu('A'),cu('B'),cu('Z')]},res);
chk('«y»: lo aprobado sale, lo pendiente queda y lo ajeno se avisa',q.req.dep===0&&q.externos.join()==='Z');
q=ctx.planRequisito({tipo:'o',partes:[cu('Z'),cu('C',true)]},res);
chk('«o»: manda la opción que está en el plan',q.req.dep===1&&q.req.co&&!q.externos.length);
q=ctx.planRequisito({tipo:'o',partes:[cu('B'),cu('A')]},res);
chk('«o»: con una opción aprobada no pide nada',q.req===true);

// Contra la búsqueda exhaustiva: 400 carreras chicas al azar.
const azar=ctx.planAzar(20261222),ent=(a,b)=>a+Math.floor(azar()*(b-a+1));
function optimo(t,o,max){
  const n=t.length,pos=new Array(n).fill(-1);
  for(let L=1;L<=max;L++){
    const carga=new Array(L).fill(0);
    const ir=i=>{
      if(i===n)return ctx.planValido(t,o,pos);
      for(let s=0;s<L;s++){
        if(carga[s]+t[i].creditos>o.tope)continue;
        pos[i]=s;carga[s]+=t[i].creditos;
        if(ir(i+1))return true;
        carga[s]-=t[i].creditos;pos[i]=-1;
      }
      return false;
    };
    if(ir(0))return L;
  }
  return null;
}
let casos=0,validos=0,iguales=0,peor=0,cotaMal=0;
for(let k=0;k<400;k++){
  const n=ent(3,6),t=[];
  for(let i=0;i<n;i++){
    const partes=[];for(let j=0;j<i;j++)if(azar()<0.35)partes.push(dep(j,azar()<0.2));
    t.push(T(!partes.length?true:partes.length===1?partes[0]:{tipo:azar()<0.7?'y':'o',partes},
      {creditos:[5,10,15][ent(0,2)],dicta:azar()<0.25?ent(1,2):null,desde:azar()<0.2?1:0,ideal:ent(0,3)}));
  }
  const o=O({tope:[15,20,30][ent(0,2)],inicio:ent(1,2),pausas:new Set(azar()<0.2?[1]:[])});
  const mejor=optimo(t,o,8);if(mejor===null)continue;
  const s=calc(t,o);casos++;
  if(ctx.planValido(t,o,s.pos))validos++;
  if(s.semestres===mejor)iguales++;peor=Math.max(peor,s.semestres-mejor);
  if(s.cota>mejor)cotaMal++;
}
chk(`todos los planes al azar respetan las reglas (${validos} de ${casos})`,casos>300&&validos===casos);
chk('la cota inferior nunca pasa del óptimo',cotaMal===0);
chk(`termina en el mínimo posible en ${iguales} de ${casos}`,iguales===casos&&peor===0);

// Emparejar la carga no puede dejar lo reprobado para el final.
r=calc([T(true,{reprobado:true}),...Array.from({length:4},()=>T()),T(dep(1),{ideal:1}),T(dep(5),{ideal:2}),T(dep(6),{ideal:3})]);
chk('un ramo reprobado se repite en el próximo semestre si se puede',r.pos[0]===0);

// planRepartir descarta con planAporte sin recalcular el plan entero: el reparto
// tiene que ser el mismo que si probara cada semestre con planIncomodidad.
{
  const sinAtajo=vm.runInContext('('+ctx.planRepartir.toString().replace(/\|\|!\(aporte\(t\)<[^)]*\)/,'')+')',ctx);
  chk('la comparación de verdad quita el atajo',ctx.planRepartir.toString().includes('!(aporte(t)<')&&!sinAtajo.toString().includes('!(aporte(t)<'));
  let iguales=0,movidos=0;const n=400;
  for(let k=0;k<n;k++){
    const t=Array.from({length:ent(4,30)},(_,i)=>T(i&&azar()<0.5?dep(ent(0,i-1),azar()<0.2):true,{creditos:[0,3,5,7.5,10,0.1][ent(0,5)],
      ideal:azar()<0.1?undefined:ent(0,8),dificil:azar()<0.3,reprobado:azar()<0.1,atrasado:azar()<0.1,...(azar()<0.15?{dura:ent(2,3)}:{})}));
    const o=O({tope:[15,24,30.5][ent(0,2)]}),antes=ctx.planCalcular(t,o,{repartir:false});
    const con=ctx.planRepartir(antes.tareas,o,antes.pos).join(),sin=sinAtajo(antes.tareas,o,antes.pos).join();
    if(con===sin)iguales++;if(sin!==antes.pos.join())movidos++;
  }
  chk(`el reparto es idéntico sin el atajo en ${iguales} de ${n} (${movidos} con cambios)`,iguales===n&&movidos>n/2);
}

// Una carrera entera en el teléfono: que no se note.
const grande=[];for(let i=0;i<60;i++)grande.push(T(i>=6?dep(i-6):true,{ideal:Math.floor(i/6),dicta:i%7===0?1:null}));
const ini=Date.now();r=calc(grande);
chk(`60 ramos en menos de 1,5 s (${Date.now()-ini} ms)`,Date.now()-ini<1500&&ctx.planValido(r.tareas,O(),r.pos));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
