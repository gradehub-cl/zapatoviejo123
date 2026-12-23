// Reglas del ramo con valores 0 y 1: «hasta 1 falta», «sin faltas»,
// «hasta 1 décima» y «con un decimal». Ramo sintético con pauta propia.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return stub},querySelectorAll(){return []},closest(){return stub},firstElementChild:{style:{}},clientWidth:400,dataset:{},click(){}};
const ctx={getComputedStyle:()=>({transitionDuration:"0s"}),window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
run('syncToCloud=function(){};track=function(){};renderRamo=function(){};showToast=function(){};');
let ok=0,fail=0;const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);if(c)ok++;else fail++;};
run(`S={tenant:'uc',ramos:[{id:'q',nombre:'Química Sintética',categorias:[
  {id:'i1',nombre:'Interrogación 1',peso:35,directNota:true,notas:[]},{id:'i2',nombre:'Interrogación 2',peso:35,directNota:true,notas:[]},
  {id:'ex',nombre:'Examen',peso:30,directNota:true,notas:[]}],gates:[]}]};currentRamoId='q';`);
const exim=n=>run(`textoEximicionRegla({regla:{evaluacion:'Examen',min:5.5,maxInasistencias:${n}},pendiente:true})`);
const bonus=b=>run(`textoBonusRegla(${JSON.stringify(b)},S.ramos[0])`);
const malos=/\b1 faltas|\b0 faltas|\b1 décimas|\b1 decimales/;

console.log('\n=== Eximición ===');
chk('con 1: «hasta 1 falta»',/y hasta 1 falta\./.test(exim(1))&&!malos.test(exim(1)));
chk('con 0: «sin faltas»',/5,5 de presentación y sin faltas\./.test(exim(0))&&!malos.test(exim(0)));
chk('con 6 sigue «hasta 6 faltas»',/y hasta 6 faltas\./.test(exim(6)));

console.log('\n=== Bonus ===');
const b1=bonus({entrada:'faltas',hasta:1,suma:0.5,destino:'final'});
chk('«Con hasta 1 falta, sumas»',/^Con hasta 1 falta, sumas 0,5 a tu nota final\./.test(b1)&&!malos.test(b1));
const b0=bonus({entrada:'faltas',hasta:0,suma:0.5,destino:'final'});
chk('«Sin faltas, sumas»',/^Sin faltas, sumas 0,5/.test(b0)&&!malos.test(b0));
chk('con 3 sigue «Con hasta 3 faltas»',/^Con hasta 3 faltas, sumas/.test(bonus({entrada:'faltas',hasta:3,suma:0.5,destino:'final'})));
const d1=bonus({entrada:'decimas',max:1,destino:'final'});
chk('«hasta 1 décima»',/, hasta 1 décima\.$/.test(d1)&&!malos.test(d1));
chk('con 5 sigue «hasta 5 décimas»',/, hasta 5 décimas\.$/.test(bonus({entrada:'decimas',max:5,destino:'final'})));

console.log('\n=== Redondeo ===');
const redondeo=d=>{run(`S.ramos[0].gates=[{type:'redondeo_parcial',decimales:${d}}]`);return run(`modeloReglasRamo(S.ramos[0]).reglas.find(x=>x.titulo==='Redondeo')?.simple`)||'';};
chk('con 1: «con un decimal»',/se calculan con un decimal;/.test(redondeo(1))&&!malos.test(redondeo(1)));
chk('con 2: «con dos decimales»',/se calculan con dos decimales;/.test(redondeo(2)));
chk('con 3: «con 3 decimales»',/se calculan con 3 decimales;/.test(redondeo(3)));

console.log('\n=== Descarte ===');
const filaDe=(r,nombre)=>run(`modeloReglasRamo(${r}).reglas.find(x=>x.titulo===${JSON.stringify(nombre)})?.simple`)||'';
const conDescarte=(drop,tenant='uc')=>{run(`S.tenant=${JSON.stringify(tenant)};globalThis.desc={id:'d',nombre:'Física Sintética',origen:null,categorias:[
  {id:'co',nombre:'Controles',peso:40,slots:5,directNota:true,notas:[],dropLowest:${JSON.stringify(drop)}},{id:'ex',nombre:'Examen',peso:60,directNota:true,notas:[]}],gates:[]};`);
  const t=filaDe('desc','Controles');run(`S.tenant='uc'`);return t;};
const d1u=conDescarte({count:1});
chk('count 1: «no cuenta la nota más baja»',/Controles: no cuenta la nota más baja; siempre queda al menos una\./.test(d1u)&&!/las 1 nota|1 nota más bajas/.test(d1u));
chk('count 2: «no cuentan las 2 notas más bajas»',/no cuentan las 2 notas más bajas;/.test(conDescarte({count:2})));
chk('fracción: «el 25 % de las notas»',/no cuenta el 25 % de las notas más bajas;/.test(conDescarte({fraction:0.25})));
chk('manual con 1: «tú eliges cuál.»',/puedes borrar 1 nota; tú eliges cuál\.$/.test(conDescarte({count:1},'fen')));
chk('manual con 2: «tú eliges cuáles.»',/puedes borrar 2 notas; tú eliges cuáles\.$/.test(conDescarte({count:2},'fen')));
run(`desc=JSON.parse(JSON.stringify(desc));desc.categorias[0].dropLowest={count:1};desc.categorias[0].descarteOrigen='canvas';
  desc.programaCanvas=crearProgramaCanvas('Programa sintético.docx',['Se elimina la nota más baja de Controles.'],desc);`);
const filasCanvas=JSON.parse(run(`JSON.stringify(modeloReglasRamo(desc).reglas)`));
chk('Canvas con descarte de 1 no se duplica',!filasCanvas.some(f=>f.titulo==='Regla del programa')&&filasCanvas.find(f=>f.titulo==='Controles')?.fuente.includes('Canvas'));

console.log('\n=== Notas con el paso de la escala ===');
const conGate=(g,tenant='uc')=>{run(`S.tenant=${JSON.stringify(tenant)};globalThis.req={id:'g',nombre:'Cálculo Sintético',origen:null,categorias:[
  {id:'p',nombre:'Pruebas',peso:60,directNota:true,notas:[]},{id:'ex',nombre:'Examen',peso:40,directNota:true,notas:[]}],gates:[${JSON.stringify(g)}]};`);
  const t=filaDe('req','Examen');run(`S.tenant='uc'`);return t;};
chk('mínimo 4 → «bajo 4,0, … topada en 3,9»',/bajo 4,0, la final queda topada en 3,9\./.test(conGate({type:'min_grade_required',catId:'ex',min:4,cap:3.9})));
chk('escala 0–100: «bajo 55»',/bajo 55, la final queda topada en 54\./.test(conGate({type:'min_grade_required',catId:'ex',min:55,cap:54},'usm')));
chk('eximición con 5 → «5,0 de presentación»',/con 5,0 de presentación/.test(run(`textoEximicionRegla({regla:{evaluacion:'Examen',min:5},pendiente:true})`)));
chk('eximición con 5,95 queda «5,95»',/con 5,95 de presentación/.test(run(`textoEximicionRegla({regla:{evaluacion:'Examen',min:5.95},pendiente:true})`)));

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
