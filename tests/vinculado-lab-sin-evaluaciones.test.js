const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js'].forEach(f=>vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const S=g('S');

// Electricidad y Magnetismo (FIS1533) aporta 70/30 con su laboratorio, pero el
// laboratorio suele quedar «Sin evaluaciones»: su programa no detalla la pauta.
// Con I1 3,0 y Examen 3,5 la ficha pedía 5,5 en cátedra (bien) y Estadísticas,
// la Agenda y el aviso al guardar decían «ya no alcanza · sin salida» (11,1):
// el laboratorio sin evaluaciones pesaba 30% sin nota posible. No se sabe su
// nota, así que cuenta como pendiente, igual que si el ramo no existiera.
const escena=(labCats,i2)=>{
  const din={id:'d',nombre:'Electricidad',color:'#3aa',creditos:10,origen:null,gates:[],
    aporta:{ramo:'Laboratorio de Electricidad',peso:30,min:4.0},categorias:[
    {id:'i1',nombre:'Interrogación 1',peso:30,notas:[{id:'a',valor:3.0,peso:1}]},
    {id:'i2',nombre:'Interrogación 2',peso:30,notas:i2===undefined?[]:[{id:'z',valor:i2,peso:1}]},
    {id:'ex',nombre:'Examen',peso:40,notas:[{id:'e',valor:3.5,peso:1}]}]};
  const lab={id:'l',nombre:'Laboratorio de Electricidad',color:'#a73',creditos:0,origen:null,gates:[],categorias:labCats};
  S.ramos=[din,lab];return din;
};
const sinEvaluaciones=g('notaNecesaria')(escena([]));
const conEvaluacionVacia=g('notaNecesaria')(escena([{id:'x',nombre:'Nota',peso:100,notas:[]}]));
const sinLab=(()=>{const d=escena([]);S.ramos=[d];return g('notaNecesaria')(d);})();
console.log('\n=== Laboratorio vinculado sin evaluaciones ===');
chk(`sin evaluaciones pide lo mismo que con una evaluación vacía (${sinEvaluaciones} vs ${conEvaluacionVacia})`,Math.abs(sinEvaluaciones-conEvaluacionVacia)<1e-6);
chk(`y lo mismo que sin el ramo del laboratorio (${sinLab})`,Math.abs(sinEvaluaciones-sinLab)<1e-6);
chk(`es alcanzable: ${sinEvaluaciones.toFixed(2)} ≤ 7`,sinEvaluaciones<=7);
// Nunca menos que la parte propia por su cuenta: la cátedra tiene que llegar al 4,0.
const catedra=g('notaNecesaria')(escena([]),undefined,{soloPropio:true});
chk(`no pide menos que la cátedra sola (${sinEvaluaciones.toFixed(2)} ≥ ${catedra.toFixed(2)})`,sinEvaluaciones>=catedra-1e-9);
// Seguir el consejo aprueba la cátedra (la parte que se sabe calcular).
const v=Math.ceil((sinEvaluaciones-1e-9)*10)/10;
const propio=g('notaFinalOficial')(g('calculoRamoConCompuertas')(escena([],v)).valor);
chk(`con ${v} en la I2 la cátedra queda en ${propio}`,propio>=4.0);
// Un laboratorio ya cerrado bajo el mínimo sigue sin salida.
chk('laboratorio cerrado en 3,0 → sin salida',g('notaNecesaria')(escena([{id:'x',nombre:'Nota',peso:100,notas:[{id:'n',valor:3.0,peso:1}]}]))>7);

// Con la cátedra ya cerrada solo queda el laboratorio, y tiene que llegar al
// mínimo por su cuenta: si cualquiera de las dos partes queda bajo 4,0 manda
// la menor. Pedía 1,0 (el 70/30 ya pasaba con la cátedra en 5,8).
const cerrada=labCats=>{const d=escena(labCats);d.categorias=d.categorias.map((c,i)=>({...c,notas:[{id:'k'+i,valor:[5.5,6.0,5.8][i],peso:1}]}));return d;};
const soloLab=g('notaNecesaria')(cerrada([]));
chk(`cátedra cerrada en 5,8 y laboratorio sin evaluaciones: pide ${soloLab} (≥ 4,0)`,soloLab>=4.0-1e-9);
const soloLabSinRamo=(()=>{const d=cerrada([]);S.ramos=[d];return g('notaNecesaria')(d);})();
chk(`y sin el ramo del laboratorio en la lista: pide ${soloLabSinRamo} (≥ 4,0)`,soloLabSinRamo>=4.0-1e-9);
const soloLabVacio=g('notaNecesaria')(cerrada([{id:'x',nombre:'Nota',peso:100,notas:[]}]));
chk(`igual que con una evaluación vacía (${soloLabVacio})`,Math.abs(soloLab-soloLabVacio)<0.05);

console.log(`\n${ok} OK · ${fail} FAIL`);
process.exit(fail?1:0);
