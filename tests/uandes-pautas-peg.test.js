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
const note=(id,valor,slot)=>({id,nombre:id,valor,peso:1,...(slot===undefined?{}:{slot})});
const cat=(id,peso,notas=[],extra={})=>({id,nombre:id,peso,notas,directNota:true,...extra});
const course=(id,categorias,extra={})=>({id,nombre:id,categorias,creditos:10,origen:null,gates:[],...extra});

// Pautas PEG UAndes 2026-2: integridad de los datos y que la compuerta del
// art. 27 llegue al ramo. Se busca por nombre, no por índice (AGENTS.md).
const app=sandbox();
// Reloj fijo: desde el 1-ene manda la versión `siguiente` de cada curso.
app.run(`const _DateReal=Date;var _ahoraQA=new _DateReal('2026-12-14T12:00:00-03:00').getTime();
  Date=class extends _DateReal{constructor(...a){super(...(a.length?a:[_ahoraQA]));}static now(){return _ahoraQA;}};`);
app.run("S.tenant='uandes'");
const P=app.run('PRESETS_UANDES');
const nombres=Object.keys(P);
assert.ok(nombres.length>=45,'las pautas PEG están');
const versiones=[...nombres.map(n=>[n,P[n]]),...nombres.filter(n=>P[n].siguiente).map(n=>[n+' (2027-1)',P[n].siguiente])];
for(const [n,def] of versiones){
  const ev=def.evals;
  assert.equal(Math.round(ev.reduce((s,e)=>s+e[1],0)*1e6)/1e6,100,n+' suma 100');
  const examen=ev.map(e=>e[0]).find(x=>/^examen/i.test(x));
  const g=(def.grupos||[])[0];
  if(examen){
    assert.ok(g&&g.exacto===true&&g.min===3&&g.cap==='self',n+': compuerta del art. 27');
    assert.deepEqual(g.evals,ev.map(e=>e[0]).filter(x=>x!==examen),n+': la presentación es todo menos el examen');
  }else assert.equal(g,undefined,n+': sin examen no hay compuerta');
}
// Las que dejan la mitad o más en grupos sin cantidad no se ofrecen.
const sinCargar=nombres.filter(n=>app.run(`presetRamo(${JSON.stringify(n)},'uandes',null)`)===null).sort();
assert.deepEqual(sinCargar,['Arte y Política','Mundo, Trabajo y Redención','Sismología y Vulcanología','Textos de Grandes Científicos'].sort());
// Los cursos nuevos del 1° semestre 2027 se suman sin tocar los de 2026-2.
assert.deepEqual(nombres.filter(n=>P[n].periodo==='2027-1').length,8,'ocho cursos nuevos 2027-1');
assert.equal(P['Grandes Libros: Interioridad (PSI)'].reglasDelCurso[1],'Se exige al menos 75% de asistencia');
assert.ok(app.run("presetsFueraDeMalla('uandes',null)").includes('Los Vicios Capitales'),'se ofrecen en el buscador');

// De punta a punta: ensayos 2,9 y 3,0 (presentación 2,95) y un 7 en el examen.
app.run(`(()=>{const p=presetRamo('Los Vicios Capitales','uandes',null);
  const [ens,ex]=p.categorias;
  ens.notas=[{id:'a',nombre:'Ensayo 1',valor:2.9,peso:1,slot:0},{id:'b',nombre:'Ensayo 2',valor:3.0,peso:1,slot:1}];
  ex.notas=[{id:'c',nombre:'Examen',valor:7,peso:1}];
  globalThis.r={id:'r',nombre:'Los Vicios Capitales',categorias:p.categorias,gates:p.gates,origen:{tenant:'uandes'}};
  S.ramos=[r];})()`);
assert.equal(app.run('r.gates[0].exacto'),true,'la marca llega al ramo');
assert.equal(app.run('notaFinalOficial(ramoAvg(r))'),3.0,'reprueba con la nota de presentación');
assert.equal(app.run('notaAprobadaRamo(r,ramoAvg(r))'),false);

// Los que cambian en 2027-1 traen su versión nueva, que manda desde el 1-ene.
const conSiguiente=nombres.filter(n=>P[n].siguiente).sort();
assert.deepEqual(conSiguiente,['Apreciación de la Arquitectura','Apreciación de la Pintura Occidental','El Impresionismo','Grandes Batallas de la Humanidad','La Iglesia','Los Vicios Capitales'].sort());
for(const n of conSiguiente)assert.equal(P[n].siguiente.periodo,'2027-1',n);
const nombresCats=()=>app.run(`presetRamo('Los Vicios Capitales','uandes',null).categorias.map(c=>c.nombre).join('|')`);
assert.equal(nombresCats(),'Ensayos|Examen','en diciembre sigue la pauta de 2026-2');
const huella=app.run("r.pautaHuella=huellaPauta(r.categorias);r.categorias.forEach(c=>c.notas=[]);S.periodoRamos='2026-2';r.pautaHuella");
app.run("_ahoraQA=new _DateReal('2027-03-02T10:00:00-03:00').getTime();");
assert.equal(nombresCats(),'Prueba|Presentación|Examen','en marzo un ramo nuevo trae la de 2027-1');
assert.equal(app.run(`presetRamo('Los Vicios Capitales','uandes',null).periodo`),'2027-1');
assert.equal(app.run('cambioDePauta(r)'),null,'a un ramo de 2026-2 no se le ofrece la pauta de 2027-1');
app.run("S.periodoRamos='2027-1'");
assert.ok(app.run('cambioDePauta(r)'),'a uno de 2027-1 con la pauta vieja sí se le ofrece');
console.log('OK: pautas PEG UAndes íntegras y con la compuerta del art. 27');
