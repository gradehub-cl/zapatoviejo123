// «Cómo podrías terminar» (Lucas, 2026-12-22): la estimación se hace en el
// teléfono con el motor de siempre, solo con agregados de 10 personas o más, y
// nunca contradice a la nota necesaria ni inventa cuando faltan datos.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../',leer=f=>fs.readFileSync(raiz+f,'utf8');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx);
vm.runInContext(leer('src/render-main/profesor-calificar.js').match(/function nombreProfesorNormal[\s\S]*?\n\}/)[0]+leer('src/render-main/pronostico-ramo.js'),ctx);
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const S=g('S'),calcular=g('calcularPronostico'),html=g('pronosticoHTML'),frase=g('frasePronostico'),notaNecesaria=g('notaNecesaria');
S.tenant='uc';S.carrera=null;
const cat=(id,nombre,peso,notas=[],extra={})=>({id,nombre,peso,notas:notas.map((v,i)=>({id:id+i,valor:v,peso:1,...(extra.slots>1?{slot:i}:{})})),...extra});
const ramo=(categorias,extra={})=>({id:'r',nombre:'Ramo sintético',color:'#3aa',creditos:10,origen:null,gates:[],categorias,...extra});
const ev=(clave,media,desv=0.8,personas=40)=>({clave,media,desv,personas});
const datos=(...evaluaciones)=>({disponible:true,evaluaciones});
const base=datos(ev('interrogacion 1',4.6),ev('interrogacion 2',4.4),ev('examen',4.2));
const curso=(i1,i2=[],extra)=>ramo([cat('a','Interrogación 1',30,i1),cat('b','Interrogación 2',30,i2),cat('c','Examen',40)],extra);
const con=(r,d=base)=>{S.ramos=[r];return calcular(r,d);};

console.log('\n=== El modelo ===');
const medio=con(curso([4.6])),alto=con(curso([6.6])),bajo=con(curso([2.0]));
chk(`en el promedio del curso termina cerca del promedio (${medio.piso}–${medio.techo})`,medio.piso<4.4&&medio.techo>4.4&&medio.techo-medio.piso<1.8);
chk('mejor nota, mejor rango y más chance; peor nota, al revés',alto.piso>medio.piso&&alto.techo>medio.techo&&alto.aprueba>medio.aprueba&&bajo.techo<medio.techo&&bajo.aprueba<medio.aprueba);
// Forma cerrada: 0,3·6,6 + pendiente (30 a 4,4 y 40 a 4,2) corregida por ro·z = 0,3·2,5.
const centro=0.3*6.6+0.3*4.4+0.4*4.2+0.7*0.8*0.3*2.5;
chk(`el centro calza con la cuenta a mano (${centro.toFixed(2)})`,Math.abs((alto.piso+alto.techo)/2-centro)<0.2);
const dos=con(curso([4.6],[4.4]));
chk('con más notas el rango se achica',dos.techo-dos.piso<medio.techo-medio.piso);
chk('las mismas notas dan siempre el mismo rango',JSON.stringify(con(curso([4.6])))===JSON.stringify(medio));
chk('un ramo más difícil baja el rango',con(curso([4.6]),datos(ev('interrogacion 1',4.6),ev('interrogacion 2',3.6),ev('examen',3.3))).techo<medio.techo);
const antes=JSON.stringify(S.ramos);con(S.ramos[0]);chk('no toca el ramo guardado',JSON.stringify(S.ramos)===antes);

console.log('\n=== Usa el motor, no una fórmula aparte ===');
const compuerta=[{type:'min_grade_required',catId:'c',min:6.9,cap:3.9}];
const topado=con(curso([6],[6],{gates:compuerta}));
chk(`una compuerta del examen topa la nota (hasta ${topado.techo}) y baja la chance`,topado.piso<=3.9&&topado.techo<=3.9&&topado.aprueba<0.1);
// Lo que ya no alcanza según la app, el pronóstico nunca lo da por posible.
const perdido=curso([1],[1.2]);S.ramos=[perdido];
const imposible=ramo([cat('a','Interrogación 1',50,[1]),cat('b','Interrogación 2',30,[1]),cat('c','Examen',20)]);S.ramos=[imposible];
chk('si la nota necesaria dice «ya no alcanzas», la chance es 0',notaNecesaria(imposible)>7&&calcular(imposible,base).aprueba===0);
const seguro=ramo([cat('a','Interrogación 1',50,[7]),cat('b','Interrogación 2',30,[7]),cat('c','Examen',20)]);S.ramos=[seguro];
chk('si apruebas aunque saques 1,0, la chance es 1',notaNecesaria(seguro)<=1&&calcular(seguro,base).aprueba===1);
const casillas=ramo([cat('a','Interrogación 1',40,[5]),cat('k','Controles',20,[5,6],{slots:5}),cat('c','Examen',40)]);
const kc=con(casillas,datos(ev('interrogacion 1',4.6),ev('controles',5.5),ev('examen',4.2)));
chk('con casillas a medias también estima',!!kc&&kc.piso>=1&&kc.techo<=7);

console.log('\n=== Cuándo se calla ===');
chk('sin datos del servidor',con(curso([5]),null)===null&&con(curso([5]),{disponible:false})===null);
chk('una evaluación con menos de 10 personas se descarta aunque llegue',con(curso([5]),datos(ev('interrogacion 1',4.6,0.8,9),ev('interrogacion 2',4.4,0.8,9),ev('examen',4.2,0.8,9)))===null);
chk('sin ninguna nota propia',con(curso([]))===null);
chk('si no sabe cómo es el examen, no lo inventa',con(curso([5]),datos(ev('interrogacion 1',4.6),ev('interrogacion 2',4.4)))===null);
chk('ramo cerrado',con(ramo([cat('a','Interrogación 1',50,[5]),cat('c','Examen',50,[5])]))===null);
chk('nota oficial anotada',con(curso([5],[],{notaOficial:5.2}))===null);
chk('ponderaciones que no suman 100',con(ramo([cat('a','Interrogación 1',30,[5]),cat('c','Examen',40)]))===null);
chk('datos rotos del servidor',con(curso([5]),{disponible:true,evaluaciones:[null,{},{clave:'examen',media:'x',desv:0,personas:50}]})===null);

console.log('\n=== Lo que se lee ===');
const h=html(alto);
chk('dice el rango en una décima, con coma',/Entre \d,\d y \d,\d/.test(h));
chk('dice de cuánta gente sale y qué tan firme es',/40 personas o más/.test(h)&&/Estimación (firme|aproximada)|Primera estimación/.test(h));
chk('nunca un porcentaje de aprobar ni «pauta»',!/%/.test(h.replace(/style="[^"]*"/g,''))&&!/pauta/i.test(h));
chk('ninguna frase promete ni da por perdido',[0,0.1,0.3,0.7,0.95,1].map(p=>frase({aprueba:p})).every(t=>!/segur[oa] que|reprobaste|garantiz/i.test(t)));
const largo=con(ramo([cat('a','Interrogación 1',20,[4.6]),cat('b','Interrogación 2',10),cat('c','Examen',70)]));
chk('nombra la evaluación que define y su promedio',largo.define?.nombre==='Examen'&&/Lo que más pesa es Examen: en semestres anteriores promedió 4,2/.test(html(largo)));
chk('con una sola pendiente no dice cuál define',dos.define===null);
chk('escapa el nombre de la evaluación',!/<img/.test(html({...largo,define:{nombre:'<img src=x>',media:4}})));
chk('poca gente es «primera estimación»',con(curso([5]),datos(ev('interrogacion 1',4.6,0.8,10),ev('interrogacion 2',4.4,0.8,10),ev('examen',4.2,0.8,10))).confianza==='inicial');
const t=Date.now();for(let i=0;i<10;i++)con(curso([4+i/10]));
console.log(`  (${((Date.now()-t)/10).toFixed(0)} ms por ramo)`);
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
