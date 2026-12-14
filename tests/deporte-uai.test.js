// Deporte UAI (decisión de Lucas, 2026-12-14): sin nota, fuera del promedio
// (Reglamento Académico art. 28) y sellado una sola vez. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const elements=new Map(),store=new Map();
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return[]},focus(){},select(){}});
const stub=el(),ctx={console,setTimeout(){},clearTimeout(){},window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},document:{getElementById:id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,documentElement:stub,body:stub,addEventListener(){},querySelector(){return null},querySelectorAll(){return[]}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
let fallas=0;const chk=(n,f)=>{try{f();console.log('  OK   '+n);}catch(e){fallas++;console.log('  FAIL '+n+'\n       '+e.message);}};
const ramo=(id,nombre,extra={})=>({id,nombre,creditos:6,categorias:[],origen:{tenant:'uai',carrera:'UAI-INGENIERIA-COMERCIAL'},...extra});
run("S.tenant='uai'");

chk('Deporte I a VI no llevan nota ni pauta',()=>{
  for(const n of ['I','II','III','IV','V','VI']){
    ctx.r=ramo('d'+n,'Deporte '+n);
    assert.equal(run('ramoSinNota(r)'),true,n);
    assert.equal(run("presetRamo(r.nombre,'uai',r.origen.carrera)"),null,n);
    assert.ok(run("reglasDelCurso(r).some(t=>/26 asistencias/.test(t))"),n);
  }
  ctx.r=ramo('x','Álgebra Lineal');assert.equal(run('ramoSinNota(r)'),false);
});
chk('se sella fuera del promedio una vez y el promedio lo ignora',()=>{
  ctx.d=ramo('d','Deporte II',{avgOverride:2});ctx.o=ramo('o','Ramo sintético',{avgOverride:6});
  run('S.ramos=[d,o];sellarDatosCatalogo(d)');
  assert.equal(run('d.exclusionPromedio'),'educacion_fisica');
  assert.equal(run('d.exclusionPromedioSellada'),true);
  assert.equal(run('ramosDelPromedio(S.ramos).length'),1);
  assert.equal(run('gpa(S.ramos)'),6);
});
chk('si la persona lo vuelve a incluir, no se vuelve a sacar',()=>{
  ctx.d=ramo('d','Deporte III');run('sellarDatosCatalogo(d)');
  run('delete d.exclusionPromedio;sellarDatosCatalogo(d);d=normalize(JSON.parse(JSON.stringify({ramos:[d]}))).ramos[0]');
  assert.equal(run("'exclusionPromedio' in d"),false);
});
chk('una exclusión propia distinta se respeta',()=>{
  ctx.d=ramo('d','Deporte IV',{exclusionPromedio:'convalidada'});run('sellarDatosCatalogo(d)');
  assert.equal(run('d.exclusionPromedio'),'convalidada');
});
chk('un ramo manual del mismo nombre no recibe nada',()=>{
  ctx.d={id:'m',nombre:'Deporte II',categorias:[]};run('sellarDatosCatalogo(d)');
  assert.equal(run("'exclusionPromedio' in d"),false);assert.equal(run('ramoSinNota(d)'),false);
});
chk('otra universidad no recibe la regla',()=>{
  ctx.d=ramo('d','Deporte II',{origen:{tenant:'udd'}});run('sellarDatosCatalogo(d)');
  assert.equal(run("'exclusionPromedio' in d"),false);
});
if(fallas){console.log(fallas+' fallas');process.exit(1);}
