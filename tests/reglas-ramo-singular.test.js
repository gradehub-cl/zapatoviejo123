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

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
