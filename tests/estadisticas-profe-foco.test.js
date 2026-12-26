// Estadísticas del profe se repinta entera con cada toque. El foco vuelve al
// control tocado, no a otro que filtra lo mismo más arriba, y si el control ya
// no está queda al lado de lo que cambió. Datos sintéticos, con el bundle real.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const c={console,Intl,URL,setTimeout,clearTimeout,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:nodo,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',hash:''}};
vm.createContext(c);for(const f of ['data.js','engine.js','app.js','marketplace.js','profesor.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),c);
const run=s=>vm.runInContext(s,c);
run(`var currentUser=null,supabaseClient=null;S.tenant='uc';S.ramos=[];
 const fechas=['2026-09-01','2026-09-10','2026-09-20','2026-10-01'];
 globalThis.ramo=(id,sigla,notas)=>({id,nombre:'Ramo '+sigla,sigla,creditos:10,gates:[],categorias:notas.map((n,i)=>({id:'c'+id+i,nombre:'Prueba '+i,peso:25,directNota:true,notas:[{id:'n'+id+i,nombre:'Prueba '+i,valor:n,fecha:fechas[i],peso:1}]}))});
 globalThis.alumno=(id,nombre,ramos)=>({id,tenant:'uc',nombre_visible:nombre,desde:'2026-09-15',ramos});
 globalThis.comp=(_al,r)=>({ramo:{promedio:4,personas:23},evaluaciones:r.categorias.map(k=>({clave:claveEvaluacionPanel(k.notas[0].nombre),promedio:4,personas:23})),categorias:[]});`);

// Lo justo de DOM: los controles del HTML pintado, en orden y con sus ancestros.
function controles(html){
  const pila=[],lista=[];
  for(const [,cierra,tag,resto] of html.matchAll(/<(\/?)([a-z]\w*)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>/g)){
    if(cierra){while(pila.length&&pila.pop().tag!==tag);continue;}
    const at=Object.fromEntries([...resto.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(m=>[m[1],m[2]||'']));
    const el={tag,at,padres:[...pila],getAttributeNames:()=>Object.keys(at),getAttribute:a=>a in at?at[a]:null,
      dataset:Object.fromEntries(Object.keys(at).filter(a=>a.startsWith('data-')).map(a=>[a.slice(5).replace(/-(.)/g,(_,l)=>l.toUpperCase()),at[a]])),
      closest:s=>[el,...[...el.padres].reverse()].find(x=>calza(x,s))||null,focus(o){c.document.activeElement=el;focos.push(o);}};
    if(tag!=='input')pila.push(el);
    lista.push(el);
  }
  return lista;
}
const calza=(el,s)=>{
  if(s[0]==='.')return (el.at.class||'').split(' ').includes(s.slice(1));
  if(s[0]==='#')return el.at.id===s.slice(1);
  const m=s.match(/^\[([\w-]+)(?:="(.*)")?\]$/);assert(m,'selector sin soporte: '+s);
  return m[1] in el.at&&(m[2]===undefined||el.at[m[1]]===m[2]);
};
let focos=[];
function pantalla(alumnos,cambios={}){
  let els=[];
  const raiz={set innerHTML(h){if(els.includes(c.document.activeElement))c.document.activeElement=c.document.body;els=controles(h);},contains:el=>els.includes(el),
    querySelectorAll(s){const [,padre,propio]=s.match(/^(?:([.#][\w-]+) )?(\[.*\])$/)||assert.fail('selector sin soporte: '+s);return els.filter(e=>calza(e,propio)&&(!padre||e.padres.some(p=>calza(p,padre))));},
    querySelector(s){return this.querySelectorAll(s)[0]||null;}};
  c.__raiz=raiz;c.__alumnos=alumnos;c.__cambios=cambios;c.document.activeElement=c.document.body;
  run('var __e=Object.assign(estadoEstadisticasPanel(),__cambios);__e.datos=datosEstadisticasPanel(__alumnos,comp);pintarEstadisticasPanel(__raiz,__e,{})');
  focos=[];
  return {raiz,todos:s=>raiz.querySelectorAll(s),
    tocar(el){assert(el,'existe el control');c.document.activeElement=el;focos=[];c.__ev={target:el};assert.equal(run('tocarEstadisticasPanel(__ev,__e)'),'pintar');run('pintarEstadisticasPanel(__raiz,__e,{})');return c.document.activeElement;}};
}
const sinSalto=()=>assert.deepEqual(JSON.parse(JSON.stringify(focos)),[{preventScroll:true}],'un solo foco y sin mover la página');
const varios=()=>run(`[alumno('a','Sube',[ramo('r','TST100',[3,3,5,5])]),alumno('b','Baja',[ramo('s','TST200',[5,5,3,3])]),alumno('c','Falta',[ramo('t','TST100',[4,4])])]`);
const muchos=n=>{c.__n=n;return run(`Array.from({length:__n},(_,i)=>alumno('a'+i,'Alumno '+String(i).padStart(3,'0'),[ramo('r'+i,'TST100',[4,4,4,4])]))`);};

test('tocar una pestaña de la lista deja el foco en esa pestaña',()=>{
  for(const id of ['peor','igual','mejor','sin','todos']){
    const p=pantalla(varios()),f=p.tocar(p.todos(`.est-tabs [data-est-tab="${id}"]`)[0]);
    assert(p.raiz.contains(f)&&f.closest('.est-tabs'),id+' sigue en las pestañas');assert.equal(f.dataset.estTab,id);assert.equal(f.at['aria-pressed'],'true');sinSalto();
  }
});
test('tocar el gráfico deja el foco en la misma zona o barra, también al soltarla',()=>{
  for(const caja of ['.est-zonas','.est-barras']){
    const p=pantalla(varios()),i=caja==='.est-barras'?3:0,elegir=()=>p.todos(`${caja} [data-est-tab="peor"]`)[i];
    for(let vez=0;vez<2;vez++){const f=p.tocar(elegir());assert.equal(f,elegir(),caja);sinSalto();}
    assert.equal(run('__e.tab'),'todos');
  }
});
test('elegir y quitar un ramo deja el foco en el botón de ese ramo',()=>{
  const p=pantalla(varios()),botones=()=>p.todos('.est-ramos-lista [data-est-ramo]');
  for(const i of [0,1]){
    assert.equal(p.tocar(botones()[i]),botones()[i],'al elegir no salta a la etiqueta nueva');sinSalto();
    assert.equal(p.tocar(p.todos('.est-etiquetas [data-est-ramo]')[0]),botones()[i],'al quitar la etiqueta');sinSalto();
    p.tocar(botones()[i]);assert.equal(p.tocar(botones()[i]),botones()[i],'al soltarlo desde el botón');
  }
});
test('«Ver todos» deja el foco en la pestaña elegida',()=>{
  const p=pantalla(varios(),{tab:'igual'}),f=p.tocar(p.todos('[data-est-limpiar]')[0]);
  assert(p.raiz.contains(f)&&f.closest('.est-tabs'));assert.equal(f.dataset.estTab,'todos');sinSalto();
});
test('«Ver más» conserva el foco y el último lo pasa a la primera fila nueva',()=>{
  const p=pantalla(muchos(70)),filas=()=>p.todos('#est-filas [data-ver-alumno]'),mas=()=>p.todos('[data-est-mas]')[0];
  assert.equal(filas().length,30);
  assert.equal(p.tocar(mas()),mas(),'mientras queden, sigue en el botón');sinSalto();
  const f=p.tocar(mas());assert.equal(mas(),undefined);assert.equal(filas().length,70);
  assert.equal(f,filas()[60]);sinSalto();
});
test('sin foco dentro del panel no se mueve nada',()=>{
  const p=pantalla(varios()),afuera={getAttributeNames:()=>['data-est-tab'],getAttribute:()=>'peor'};
  c.document.activeElement=afuera;run(`__e.tab='peor';pintarEstadisticasPanel(__raiz,__e,{})`);
  assert.equal(c.document.activeElement,afuera);assert.equal(focos.length,0);
  assert(p.todos('[data-est-tab="peor"]').length>1);
});
