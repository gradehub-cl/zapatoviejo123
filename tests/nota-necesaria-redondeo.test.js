// La nota que necesitas se redondea HACIA ARRIBA, nunca al más cercano.
//
// Lo pilló Lucas en Dinámica: la ficha decía 3,7, simuló 3,7 en todo lo
// pendiente y sacó 3,9. El motor estaba bien — poniendo la nota necesaria real
// en todas las casillas da exactamente 3,95, que redondea a 4,0— pero la
// PANTALLA la redondeaba al más cercano, así que podía mostrar un número menor
// al que de verdad hace falta.
//
// Es el peor error posible en la pregunta que la app existe para responder: no
// se equivoca avisando de más, se equivoca dejándote reprobar mientras te dice
// que vas bien. Media décima de más nunca hace daño; media décima de menos sí.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js'].forEach(f=>vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const nfN=g('nfNecesaria');
// Se muestra con coma; para comparar como número se lee igual que un campo.
const num=t=>Number(String(t).replace(',','.'));

console.log('\n=== Lo que se muestra nunca es menor que lo que hace falta ===');
[3.803571,3.74999,3.7501,3.6501,3.449,3.9401,3.0001,6.99].forEach(v=>{
  chk(`necesita ${String(v).slice(0,7)} → muestra ${nfN(v)}`, num(nfN(v))>=v);
});

console.log('\n=== Pero no infla por ruido de punto flotante ===');
chk('3,7 exacto se muestra 3,7', nfN(3.7)==='3,7');
chk('3,7000000001 también', nfN(3.7000000001)==='3,7');
chk('4,0 exacto se muestra 4,0', nfN(4.0)==='4,0');

console.log('\n=== El caso de Dinámica, de punta a punta ===');
// Interrogación 1 y 2 de 25%, Controles 20% en 3 casillas, Examen 30%.
const S=g('S');
const ramo={id:'r',nombre:'Dinámica',color:'#3aa',creditos:10,origen:null,gates:[],categorias:[
  {id:'i1',nombre:'Interrogación 1',peso:25,notas:[]},
  {id:'i2',nombre:'Interrogación 2',peso:25,notas:[]},
  {id:'co',nombre:'Controles',peso:20,slots:3,notas:[{id:'a',slot:0,valor:6.0,peso:1}]},
  {id:'ex',nombre:'Examen',peso:30,notas:[]}]};
S.ramos=[ramo];
const nec=g('notaNecesaria')(ramo);
const mostrada=num(nfN(nec));
chk(`el motor pide ${String(nec).slice(0,7)} y la pantalla dice ${mostrada}`, mostrada>=nec);
// Y lo decisivo: seguir lo que dice la pantalla tiene que alcanzar.
const conNota=v=>{
  const c=JSON.parse(JSON.stringify(ramo));
  c.categorias.forEach(cat=>{
    const n=cat.slots||1;
    for(let i=0;i<n;i++){
      const hay=(cat.notas||[]).find(x=>cat.slots?x.slot===i:true);
      if(!hay)(cat.notas=cat.notas||[]).push(cat.slots?{id:'f'+cat.id+i,slot:i,valor:v,peso:1}:{id:'f'+cat.id,valor:v,peso:1});
    }
  });
  S.ramos=[c];return g('notaFinalOficial')(g('ramoAvg')(c));
};
chk(`poniendo ${mostrada} en todo lo pendiente, aprueba (${conNota(mostrada)})`, conNota(mostrada)>=4.0);
// Y una décima menos NO alcanza: la mostrada es el mínimo, no está inflada.
const menos=Math.round((mostrada-0.1)*10)/10;
chk(`con ${menos} no alcanza (${conNota(menos)}), o sea el número no está inflado`, conNota(menos)<4.0);

console.log('\n=== Necesitar justo 7,0 no es «ya no alcanza» ===');
// Con todo lo pendiente en 7,0 la final da 3,95 exacto → 4,0. El solver lo
// devolvía como 7,000000000000002 y la ficha (needed > 7) decía que no había nota.
{
  S.tenant='fen';
  const siete={id:'s7',nombre:'Siete',color:'#3aa',creditos:10,origen:null,gates:[],categorias:[
    {id:'a',nombre:'Controles',peso:25,slots:2,notas:[]},
    {id:'b',nombre:'Prueba 1',peso:42,notas:[{id:'b1',valor:1.9,peso:1}]},
    {id:'c',nombre:'Prueba 2',peso:17,notas:[{id:'c1',valor:5.8,peso:1}]},
    {id:'d',nombre:'Prueba 3',peso:16,notas:[{id:'d1',valor:2.6,peso:1}]}]};
  S.ramos=[siete];
  const n=g('notaNecesaria')(siete);
  chk(`pide ${n} y cabe en la escala`, n<=7);
  chk(`y se muestra 7,0 (${nfN(n)})`, nfN(n)==='7,0');
  S.tenant=null;
}

console.log('\n=== La décima que se muestra aprueba, aunque un reemplazo cree una isla ===');
// UAndes redondea 3,946 → 3,95 → 4,0, pero el mínimo de la compuerta se mira a
// la décima: un grupo en 3,946 no lo cumple, la final pasa a ser ese 3,946 y
// aprueba. Una décima más arriba el grupo cumple y la final vuelve al
// promedio normal (3,94). La ficha pedía 3,9 y con 3,9 se reprobaba.
{
  S.tenant='uandes';
  const isla={id:'is',nombre:'Isla',color:'#3aa',creditos:10,origen:null,
    gates:[{type:'min_grade_required',catId:'c3',min:4,cap:3.9},{type:'group_min',catIds:['c0','c3','c4'],min:4,cap:'self',efecto:'reemplazar',origen:'editor'}],
    categorias:[
      {id:'c0',nombre:'Controles',peso:21,slots:3,notas:[]},
      {id:'c1',nombre:'Tarea',peso:15,notas:[]},
      {id:'c2',nombre:'Laboratorios',peso:18,slots:2,notas:[]},
      {id:'c3',nombre:'Pruebas',peso:24,slots:3,notas:[{id:'p0',slot:0,valor:6.6,peso:1},{id:'p1',slot:1,valor:1.7,peso:1}]},
      {id:'c4',nombre:'Examen',peso:22,notas:[]}],
    eximicionPropia:{examenId:'c4',segun:['c0','c1','c2','c3'],min:5}};
  const conTodo=v=>{
    const c=JSON.parse(JSON.stringify(isla));
    c.categorias.forEach(cat=>{const n=cat.slots||1;for(let i=0;i<n;i++){
      const hay=cat.slots?cat.notas.find(x=>x.slot===i):cat.notas.length;
      if(!hay)cat.notas.push(cat.slots?{id:'f'+cat.id+i,slot:i,valor:v,peso:1}:{id:'f'+cat.id,valor:v,peso:1});}});
    S.ramos=[c];return g('notaFinalOficial')(g('ramoAvg')(c));
  };
  S.ramos=[isla];
  const m=num(nfN(g('notaNecesaria')(isla)));
  chk(`se muestra ${m} y con ${m} en todo aprueba (${conTodo(m)})`, conTodo(m)>=4);
  chk('3,9 no alcanza: la final queda en 3,9', conTodo(3.9)<4);
  S.tenant=null;
}

console.log('\n=== Con laboratorio y mínimo, el lab también tiene que llegar ===');
// La misma nota va en lo pendiente de la cátedra y del lab. Si el lab queda
// bajo el mínimo, la final es la suya: el número tiene que cubrir eso.
{
  const llenarAmbos=(a,b,v)=>[a,b].map(r=>{const c=JSON.parse(JSON.stringify(r));c.categorias.forEach(cat=>{const n=cat.slots||1;for(let i=0;i<n;i++){
    const hay=cat.slots?cat.notas.find(x=>x.slot===i):cat.notas.length;
    if(!hay)cat.notas.push(cat.slots?{id:'f'+cat.id+i,slot:i,valor:v,peso:1}:{id:'f'+cat.id,valor:v,peso:1});}});return c;});
  const finalCon=(a,b,v)=>{const [x,y]=llenarAmbos(a,b,v);S.ramos=[x,y];return g('notaFinalOficial')(g('ramoAvg')(x));};
  const lab={id:'lb',nombre:'Laboratorio',color:'#3aa',creditos:0,origen:null,gates:[],categorias:[
    {id:'l0',nombre:'Informes',peso:75,notas:[]},
    {id:'l1',nombre:'Quices',peso:25,slots:2,notas:[{id:'q0',slot:0,valor:1.5,peso:1}]}]};
  const cat={id:'ct',nombre:'Cátedra',color:'#3aa',creditos:10,origen:null,gates:[],aporta:{ramo:'Laboratorio',peso:40,min:4},categorias:[
    {id:'a0',nombre:'I1',peso:45,notas:[]},
    {id:'a1',nombre:'Control',peso:10,notas:[{id:'c0',valor:5,peso:1}]},
    {id:'a2',nombre:'Examen',peso:45,notas:[]}]};
  S.ramos=[cat,lab];
  const m=num(nfN(g('notaNecesaria')(cat)));
  chk(`se muestra ${m} y con ${m} en todo aprueba (${finalCon(cat,lab,m)})`, finalCon(cat,lab,m)>=4);
  const menos=Math.round((m-0.1)*10)/10;
  chk(`con ${menos} no alcanza (${finalCon(cat,lab,menos)})`, finalCon(cat,lab,menos)<4);
  // Cátedra cerrada bajo el mínimo: ninguna nota del lab la salva.
  const cerrada={...cat,categorias:cat.categorias.map(c=>({...c,notas:c.notas.length?c.notas:[{id:'z'+c.id,valor:2.5,peso:1}]}))};
  const labAbierto={...lab,categorias:[{id:'l0',nombre:'Informes',peso:100,notas:[]}]};
  S.ramos=[cerrada,labAbierto];
  chk('cátedra cerrada en 2,8 con mínimo 4,0: ya no alcanza (> 7)', g('notaNecesaria')(cerrada)>7);
}

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
