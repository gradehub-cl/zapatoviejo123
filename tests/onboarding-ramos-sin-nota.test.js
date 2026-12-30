// Al terminar el onboarding, un ramo que se aprueba por asistencia (Deporte
// UAI) no se cuenta entre los que faltan por llenar: no tiene evaluaciones.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const modal={innerHTML:''};
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},querySelector(){return null},value:'',innerHTML:'',textContent:'',dataset:{}};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>id==='modal-content'?modal:stub,createElement:()=>stub,addEventListener(){},documentElement:stub,body:stub,querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// Con el horario por subir, el resumen habla del horario (horario-primer-dia.test.js).
// Acá se prueba el conteo, con el horario ya puesto.
run(`openModal=()=>{};abrirLinkAmigoAlCerrar=()=>{};S.tenant='uai';horarioPorSubir=()=>false;`);
const ver=(...a)=>{run(`mostrarRamosCargados(${a.join(',')})`);return modal.innerHTML.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');};
assert.match(ver(6,1,1),/1 ramo con programa Ya tiene sus porcentajes\. A los otros 4 agrégales sus evaluaciones\. 6 ramos agregados/);
assert.match(ver(6,5,1),/Tu semestre está listo 5 ramos con programa Ya tienen/,'solo falta Deporte: no queda nada por llenar');
assert.match(ver(4,4),/Tu semestre está listo 4 ramos con programa/);
assert.match(ver(3,0),/Ahora, las evaluaciones 3 ramos agregados/);
assert.match(ver(1,0,1),/1 ramo agregado Se aprueba por asistencia/);
assert.equal(run(`ramoSinNota({nombre:'Deporte I',categorias:[],origen:{tenant:'uai'}})`),true);
console.log('PASS onboarding: los ramos sin nota no quedan pendientes');
