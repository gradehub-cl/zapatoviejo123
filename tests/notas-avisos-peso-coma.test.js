// Los avisos al eliminar una evaluación y al agregar una nota muestran el
// peso con coma decimal («12,5%», «87,5%»), como el resto de la app.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const path=require('path');
const root=process.env.GRADEHUB_ROOT||(process.env.GRADEHUB_APP?path.dirname(process.env.GRADEHUB_APP):path.join(__dirname,'..'));
function sandbox(){
  const store=new Map(),elements=new Map();
  const element=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return null},focus(){},select(){},value:'',innerHTML:'',textContent:'',dataset:{},clientWidth:375});
  const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,addEventListener(){},documentElement:element(),body:element(),querySelector(){return null},querySelectorAll(){return []}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
  vm.createContext(ctx);
  for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx,{filename:f});
  ctx.run=s=>vm.runInContext(s,ctx);return ctx;
}
const cat=(id,peso,notas=[])=>({id,nombre:id,peso,notas,directNota:true});
const course=(id,categorias)=>({id,nombre:id,categorias,creditos:10,origen:null,gates:[]});
const sinPunto=/\d\.\d+%/;

// Eliminar la evaluación de 12,5% en un ramo que suma 100%.
{
  const c=sandbox();
  c.r=course('Ramo sintético',[cat('Control',12.5),cat('Examen',87.5)]);
  c.run('S.ramos=[r];currentRamoId=r.id');
  let aviso=null;
  c.run('showConfirm=(t,d)=>{globalThis.__aviso={t,d}}');
  const antes=JSON.stringify(c.r);
  c.confirmDeleteCat('Control');
  aviso=c.run('__aviso');
  assert.ok(aviso,'debe pedir confirmación');
  assert.match(aviso.d,/Su 12,5% se reparte entre las demás\./);
  assert.doesNotMatch(aviso.d,sinPunto);
  assert.equal(JSON.stringify(c.r),antes,'pedir confirmación no cambia el ramo');
}

// Agregar una nota en un ramo cuyas ponderaciones suman 87,5%.
{
  const c=sandbox();
  c.r=course('Ramo sintético',[cat('Control',12.5),cat('Examen',75)]);
  c.run('S.ramos=[r];currentRamoId=r.id;openModal=()=>{};enfocarEnHoja=()=>{}');
  c.openAddNotaModal('Control');
  const html=c.document.getElementById('modal-content').innerHTML;
  assert.match(html,/suman 87,5%\./);
  assert.doesNotMatch(html,sinPunto);
}
console.log('OK: avisos de peso con coma (12,5% y 87,5%)');
