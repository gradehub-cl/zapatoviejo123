// UAndes, Reglamento del Alumno de Pregrado (ed. marzo 2026), art. 27: solo da
// examen quien tiene 3,0 de presentación "sin aproximación"; si no, reprueba
// con esa nota. Pautas sintéticas escritas acá, sin presetRamo() ni datos reales.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
function el(){
  let html='';
  const node={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
    hidden:false,value:'',textContent:'',dataset:{},children:[],clientWidth:390,
    addEventListener(){},appendChild(x){this.children.push(x);return x},setAttribute(){},removeAttribute(){},getAttribute(){return null},
    querySelector(){return node},querySelectorAll(){return []},focus(){},select(){},click(){},remove(){},insertAdjacentHTML(){}};
  Object.defineProperty(node,'innerHTML',{get(){return html},set(v){html=String(v);this.children=[]}});
  return node;
}
const elements=new Map(),byId=id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id)};
const ctx={console,setTimeout:()=>1,clearTimeout(){},requestAnimationFrame(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:byId,createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>el(),querySelectorAll:()=>[]},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}}};
vm.createContext(ctx);
for(const file of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const run=s=>vm.runInContext(s,ctx),S=run('S');
const n=(id,valor)=>({id,nombre:id,valor,peso:1});
const c=(id,nombre,peso,notas=[])=>({id,nombre,peso,notas:notas.length?notas:[n('pendiente-'+id,null)],directNota:true});
const ramo=(categorias,extra={})=>({id:'r1',nombre:'Ramo sintético',color:'#456',creditos:10,origen:null,gates:[],categorias,...extra});
function con(tenant,r,fn){S.tenant=tenant;S.ramos=[r];ctx.__r=r;try{return fn();}finally{delete ctx.__r;}}
const final=(tenant,r)=>con(tenant,r,()=>run('notaFinalOficial(ramoAvg(__r))'));
const necesaria=(tenant,r)=>con(tenant,r,()=>run('notaNecesaria(__r,4)'));
const compuertas=(tenant,r)=>con(tenant,r,()=>run('calculoRamo.compuertasEfectivas(__r)'));
const pruebasExamen=(pruebas,examen,extra)=>ramo([c('pruebas','Pruebas',60,pruebas===null?[]:[n('np',pruebas)]),c('examen','Examen',40,examen===null?[]:[n('ne',examen)])],extra);

console.log('=== La regla sale del reglamento de la UAndes y de nadie más ===');
const reglas=run("gh_reglasNota('uandes')");
assert.deepEqual(JSON.parse(JSON.stringify(reglas.examenFinal)),{nombres:['examen','examen final'],min:3,sobre:'presentacion',exacto:true});
assert.deepEqual(JSON.parse(JSON.stringify(reglas.rounding)),{decimals:1,previo:2},'el redondeo en dos pasos sigue igual');
assert.equal(run("gh_reglasNota('uc')").examenFinal,undefined);

console.log('=== Presentación bajo 3,0 sin aproximación: reprueba con su presentación ===');
// 2,96 aproximaría a 3,0, pero el art. 27 dice "sin aproximación".
assert.equal(final('uandes',pruebasExamen(2.96,7)),3.0,'final = presentación 2,96 → 3,0, no 4,6');
assert.equal(final('uc',pruebasExamen(2.96,7)),4.6,'en la UC no rige');
assert.equal(final('uandes',pruebasExamen(2.9,null)),2.9);
// Justo 3,0 da examen y se pondera normal.
assert.equal(final('uandes',pruebasExamen(3,5)),3.8);
assert.equal(final('uandes',pruebasExamen(6,2)),4.4,'el examen no tiene mínimo propio en la UAndes');
// El redondeo del art. 22 se mantiene: 3,946 → 3,95 → 4,0.
assert.equal(final('uandes',ramo([c('pruebas','Pruebas',60,[n('np',3.91)]),c('examen','Examen final',40,[n('ne',4)])])),4.0);

console.log('=== La nota necesaria nunca queda bajo lo que de verdad hace falta ===');
// Prueba 1,0 (50%), Control pendiente (10%), Examen pendiente (40%). Sin la
// regla bastaría 6,9; con ella la presentación no llega a 3,0 ni con un 7.
const imposible=()=>ramo([c('prueba','Prueba',50,[n('p1',1)]),c('control','Control',10),c('examen','Examen',40)]);
assert.ok(necesaria('uc',imposible())<=7,'sin la regla parece posible');
assert.ok(necesaria('uandes',imposible())>7,'con la regla ya no alcanza');
// Si la presentación todavía puede llegar, la exigencia no baja.
// «Evaluación final» no es «examen» para el reglamento: sirve de pauta igual
// pero sin la regla, con el mismo redondeo de la UAndes.
const posible=(examen='Examen')=>ramo([c('prueba','Prueba',30,[n('p1',2.5)]),c('control','Control',30),c('examen',examen,40)]);
assert.ok(necesaria('uandes',posible())>=necesaria('uandes',posible('Evaluación final'))-1e-9);
// Lo mismo con una prueba baja, donde la presentación queda cerca del borde.
const exigente=(examen='Examen')=>ramo([c('prueba','Prueba',30,[n('p1',1)]),c('control','Control',30),c('examen',examen,40)]);
assert.ok(necesaria('uandes',exigente())>=necesaria('uandes',exigente('Evaluación final'))-1e-9);

console.log('=== Cuándo no se agrega ===');
assert.equal(compuertas('uandes',ramo([c('a','Pruebas',60),c('b','Ensayo final',40)])).length,0,'sin examen no hay regla');
assert.equal(compuertas('uandes',ramo([c('a','Pruebas',40),c('b','Examen',30),c('d','Examen final',30)])).length,0,'con dos exámenes no se adivina');
const propia={type:'group_min',catIds:['pruebas'],nombre:'Presentación',min:4,cap:'self',origen:'editor'};
assert.deepEqual(JSON.parse(JSON.stringify(compuertas('uandes',pruebasExamen(3.5,6,{gates:[propia]})))),[propia],'la presentación propia (Medicina pide 4,0) manda');
assert.equal(final('uandes',pruebasExamen(3.5,6,{gates:[propia]})),3.5);
const delPrograma={type:'group_min',catIds:['pruebas'],min:3,cap:'self',exacto:true};
assert.equal(compuertas('uandes',pruebasExamen(3.5,6,{gates:[delPrograma]})).length,1,'un programa cargado no se duplica');
const otraRegla={type:'min_grade_required',catId:'examen',min:3.5,cap:3.9,origen:'editor'};
const sumadas=compuertas('uandes',pruebasExamen(4,3,{gates:[otraRegla]}));
assert.equal(sumadas.length,2,'otra regla personal se suma al reglamento');
assert.equal(sumadas[0].nombre,'Presentación a examen');
assert.equal(final('uandes',pruebasExamen(4,3,{gates:[otraRegla]})),3.6,'la regla personal sigue rigiendo: 3,6 bajo su tope');

console.log('=== Notas sombra: solo se apagan donde el reglamento agrega la regla ===');
assert.equal(compuertas('uandes',ramo([c('a','Controles',50),c('b','Proyecto',50)])).length,0);
console.log('OK uandes-presentacion-examen');
