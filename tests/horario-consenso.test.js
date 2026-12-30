// Horarios por consenso en el armador a mano (Lucas 16-12): la sección de cada
// ramo y lo que otros de la misma U pusieron (horario_consenso.sql). Desde 1
// persona se sugiere, con 3 queda confirmado, y lo tomado de una sugerencia no
// cuenta como aporte propio. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},contains(){return true;},classList:{_c:new Set(),add(c){this._c.add(c);},remove(c){this._c.delete(c);},contains(c){return this._c.has(c);},toggle(c,v){v?this._c.add(c):this._c.delete(c);}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(k,v){this['_'+k]=v;},removeAttribute(){},getAttribute(k){return this['_'+k]??null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nuevoStub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},
  querySelector:()=>null,querySelectorAll:()=>[],head:{appendChild(){}},body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
run(`S.tenant='fen';S.carrera='Ingeniería Civil Industrial';S.careerSemestre=2;S.ramos=[];S.historial=[];S.horariosGuardados=[];
  esCuentaProfesor=()=>false;enAppNativa=()=>true;showToast=(m)=>{globalThis.__toast=m;};save=()=>{};openModal=()=>{};track=()=>{};`);

chk('la UChile de Beauchef arma con la tabla «uchile»',run('armadorManualTabla().clave')==='uchile');
chk('el texto de bloques se lee y descarta lo raro',JSON.stringify(run(`armadorManualBloquesDeTexto('L1,W1,V3a,X9,L123')`))===JSON.stringify([{dia:'L',modulo:1,fijo:true},{dia:'W',modulo:1,fijo:true},{dia:'V',modulo:3,fijo:false}]));

// Lo que llega de la RPC (sintético).
run(`_manualConsenso.mapa=armadorManualConsensoDeFilas([
  {ramo_key:'ma1001',seccion:1,bloques:'L1,W1,V3a',respaldos:4},
  {ramo_key:'ma1001',seccion:2,bloques:'M2,J2',respaldos:1},
  {ramo_key:'ma1001',seccion:3,bloques:'L9',respaldos:5},
  {ramo_key:'ma1001',seccion:null,bloques:'V5',respaldos:2},
  {ramo_key:'otro',seccion:1,bloques:'',respaldos:3},
  {ramo_key:'otro',seccion:1,bloques:'L1',respaldos:0}]);`);
chk('filas vacías o sin respaldo no entran',!run(`_manualConsenso.mapa.has('otro')`));
run(`_manual=armadorManualEstado(proximoDueno());armadorManualAgregar('MA1001','Cálculo Diferencial');`);
let sug=run('armadorManualSugerencias(_manual.ramos[0])');
chk('un módulo que no existe en la tabla no se sugiere',!sug.some(x=>x.seccion===3));
chk('sin sección propia, la más respaldada primero',sug[0].seccion===1&&sug.length===3);
run(`_manual.ramos[0].seccion=2;`);
sug=run('armadorManualSugerencias(_manual.ramos[0])');
chk('con sección propia, la suya va primero aunque tenga 1 respaldo',sug[0].seccion===2);
chk('los respaldos se dicen como corresponde',run('armadorManualRespaldoTexto(1)')==='Lo puso 1 estudiante'&&run('armadorManualRespaldoTexto(2)')==='Lo pusieron 2 estudiantes'&&run('armadorManualRespaldoTexto(3)')==='Confirmado por 3 estudiantes');
chk('el horario se describe con días y hora de inicio',run(`armadorManualDescribir(armadorManualBloquesDeTexto('L1,W1,V3a'))`)==='Lu y Mi 08:30 · Vi 12:00 ayud.');

run('armadorManualPintarGrilla()');
const zona=el('am-grilla-zona').innerHTML;
chk('la grilla pide la sección del ramo activo',/id="am-seccion"/.test(zona)&&/Sección<span class="am-de-ramo"> de Cálculo Diferencial/.test(zona));
chk('y muestra lo que pusieron otros',/Lo que pusieron otros de tu U/.test(zona)&&/Confirmado por 4 estudiantes/.test(zona));

// Tomar la sugerencia de la sección 1.
const i=run(`_manual.sugerencias.findIndex(x=>x.seccion===1)`);
run(`armadorManualAdoptar(${i})`);
chk('tomarla pone sus bloques, su sección y la marca como sugerida',run(`_manual.bloques.length`)===3&&run('_manual.ramos[0].seccion')===1&&run('_manual.ramos[0].sugerido')===true);
chk('la ayudantía queda no fija',run(`_manual.bloques.find(b=>b.dia==='V').fijo`)===false);
run('armadorManualGuardar()');
let g=run('S.horariosGuardados[0]');
chk('el plan guarda la tabla, la sección y que fue sugerido',g.tabla==='uchile'&&g.ramos[0].seccion===1&&g.ramos[0].sugerido===true);
run(`armadorManualTocar('J',4);armadorManualGuardar();`);
g=run('S.horariosGuardados[0]');
chk('al cambiarlo deja de ser sugerido y pasa a contar',!('sugerido' in g.ramos[0])&&g.bloques.length===4);

// Saneo: los campos nuevos solo en planes a mano.
const limpio=run(`copiarHorariosGuardados([{id:'m1',periodo:'2027-1',manual:true,tabla:'uchile',ramos:[{sigla:'MA1001',nombre:'Cálculo',seccion:2,sugerido:true}],bloques:[{sigla:'MA1001',dia:'L',modulo:1}]},
  {id:'u1',periodo:'2027-1',tabla:'uc',ramos:[{sigla:'MAT1610',nombre:'Cálculo I',seccion:1,nrc:1234,sugerido:true}],bloques:[{sigla:'MAT1610',dia:'L',modulo:1}]}])`);
chk('un plan a mano conserva tabla, sección y sugerido',limpio[0].tabla==='uchile'&&limpio[0].ramos[0].seccion===2&&limpio[0].ramos[0].sugerido===true);
chk('un plan UC no gana tabla ni sugerido',!('tabla' in limpio[1])&&!('sugerido' in limpio[1].ramos[0]));

// El SQL: sin user_id hacia afuera, sin eco y solo con sesión.
const sql=fs.readFileSync(path.join(raiz,'supabase/horario_consenso.sql'),'utf8');
chk('el SQL descarta lo sugerido (sin eco)',/coalesce\(r->>'sugerido', 'false'\) <> 'true'/.test(sql));
chk('la RPC exige sesión y no la ve anon',/auth\.uid\(\) is not null/.test(sql)&&/revoke all on function public\.horario_consenso\(text, text, text\) from public, anon;/.test(sql));
chk('la RPC no devuelve user_id',!/returns table \([^)]*user_id/.test(sql));
chk('la tabla cache tiene RLS y sin permisos',/alter table public\.horario_consenso_cache enable row level security/.test(sql)&&/revoke all on table public\.horario_consenso_cache from public, anon, authenticated/.test(sql));

console.log(`\n${ok} ok, ${fail} fail`);setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
