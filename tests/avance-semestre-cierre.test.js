// El avance agregado del semestre no dice 100% mientras quede algo pendiente.
// Todo sintético, con pauta propia y búsqueda por nombre.
const fs=require('fs'),vm=require('vm');
const leer=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const stub={style:{setProperty(){},removeProperty(){}},checked:true,addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console,
  requestAnimationFrame:fn=>setTimeout(()=>fn(0),0),cancelAnimationFrame:clearTimeout,performance:{now:()=>0}};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','herramientas.js','render-agenda.js'].map(leer).join('\n'),ctx);
let ok=0,fail=0;
const eq=(n,got,exp)=>{if(got===exp){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n+' → '+got+' (esperado '+exp+')');}};
const completo=nombre=>({id:nombre,nombre,categorias:[{id:'e',nombre:'Examen',peso:100,notas:[{id:'n',valor:5.5,peso:1}]}]});
const vacio=nombre=>({id:nombre,nombre,categorias:[{id:'e',nombre:'Examen',peso:100,notas:[]}]});
const casiCompleto=nombre=>({id:nombre,nombre,categorias:[
  {id:'a',nombre:'Controles',peso:99,notas:[{id:'n',valor:5.5,peso:1}]},
  {id:'b',nombre:'Tarea',peso:1,notas:[]}]});

console.log('\n=== Avance del semestre · cierre ===');
const casi=ctx.avanceEvaluaciones([completo('Uno'),completo('Dos'),casiCompleto('Tres')]);
eq('una evaluación de 1% pendiente no redondea a 100',casi.pct,99);
eq('total no cambia',casi.total,300);
eq('evaluado no cambia',casi.evaluado,299);
eq('todo completo da 100',ctx.avanceEvaluaciones([completo('Uno'),completo('Dos')]).pct,100);
eq('nada evaluado da 0',ctx.avanceEvaluaciones([vacio('Uno'),vacio('Dos')]).pct,0);
eq('sin ramos da 0',ctx.avanceEvaluaciones([]).pct,0);
eq('la mitad da 50',ctx.avanceEvaluaciones([completo('Uno'),vacio('Dos')]).pct,50);
console.log(`\n${ok} ok, ${fail} fallos`);
process.exit(fail?1:0);
