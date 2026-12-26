// Panel de Alumnos: el foco no se pierde al mostrar más filas, cambiar la
// comparación ni exportar, y no se le quita a quien ya pasó a otro control.
// Bundle real, DOM mínimo y alumnos sintéticos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const FILTRO='[data-est-comparar], [data-est-solo]',GRUPO='[data-pe-grupo], [data-pe-comparar]';

async function panel(cantidad){
  const doc={activeElement:null,addEventListener(){},createElement:()=>nodo(),querySelector:()=>null,querySelectorAll:()=>[]};
  // Nodo con lo justo: deshabilitar o esconder el que tiene el foco lo manda al
  // body, como en el navegador. Cada selector devuelve siempre el mismo nodo.
  function nodo(dataset={}){
    const hijos={};let disabled=false,hidden=false;
    const soltar=()=>{if(doc.activeElement===n)doc.activeElement=doc.body;};
    const n={dataset,handlers:{},listas:{},innerHTML:'',textContent:'',value:'',isConnected:true,style:{setProperty(){},removeProperty(){}},
      classList:{add(){},remove(){},contains:()=>false,toggle(){}},
      get disabled(){return disabled;},set disabled(v){disabled=v;if(v)soltar();},
      get hidden(){return hidden;},set hidden(v){hidden=v;if(v)soltar();},
      addEventListener(tipo,fn){this.handlers[tipo]=fn;},setAttribute(){},removeAttribute(){},getAttribute:()=>null,appendChild(){},
      closest:()=>null,contains:()=>false,
      querySelector:s=>hijos[s]||(hijos[s]=nodo()),querySelectorAll:s=>n.listas[s]||[],
      focus(){if(!disabled&&!hidden)doc.activeElement=n;}};
    return n;
  }
  doc.body=nodo();doc.documentElement=nodo();doc.activeElement=doc.body;
  const ids={};doc.getElementById=id=>ids[id]||(ids[id]=nodo());
  const c={console,Intl,URL,setTimeout,clearTimeout,document:doc,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}}};
  vm.createContext(c);
  for(const f of ['data.js','engine.js','app.js','marketplace.js','profesor.js','render-main.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),c);
  const run=s=>vm.runInContext(s,c),raiz=nodo(),en=s=>raiz.querySelector(s),pendientes=[];
  // La lista entrega una fila enfocable por cada una que se pintó.
  const lista=en('#alumnos-lista');let html='',filas=[];
  Object.defineProperty(lista,'innerHTML',{get:()=>html,set(h){html=h;filas=[...h.matchAll(/data-ver-alumno="([^"]+)"/g)].map(m=>nodo({verAlumno:m[1]}));}});
  lista.querySelectorAll=()=>filas;
  // El botón de comparar de la ficha; al repintar se encuentra el mismo.
  const grupo=nodo({peGrupo:'seccion'}),ficha=en('#alumnos-ficha-contenido'),buscarEnFicha=ficha.querySelector;
  ficha.querySelector=s=>s==='[data-pe-grupo="seccion"]'?grupo:buscarEnFicha(s);
  ficha.listas[GRUPO]=[grupo];ficha.querySelector('[data-pe-ramo-contenido]').listas[GRUPO]=[grupo];
  // El mismo control en los filtros de Ramos.
  const ramos=en('#alumnos-vista-ramos'),filtro=ramos.querySelector('[data-est-comparar="seccion"]');
  filtro.dataset.estComparar='seccion';filtro.closest=s=>s===FILTRO?filtro:null;ramos.listas[FILTRO]=[filtro];
  Object.assign(c,{__raiz:raiz,__pendientes:pendientes,__n:cantidad,__dialogos:[]});
  run(`var currentUser={id:'profe'},supabaseClient;S.tenant='uc';S.ramos=[];track=()=>{};perfilProfesorActual=async()=>null;showToast=()=>{};
    elegirArchivoAlumnosPanel=()=>{__dialogos.push(document.activeElement);};
    globalThis.__alumnos=Array.from({length:__n},(_,i)=>({id:'p'+i,nombre_visible:'Persona '+String(i).padStart(3,'0'),tenant:'uc',
      ramos:[{id:'r'+i,nombre:'Ramo sintético',sigla:'TST100',seccion:1,creditos:10,gates:[],categorias:[]}]}));
    supabaseClient={rpc:async(f,a)=>f==='codigo_alumnos_profesor'?{data:'AB3CDEFG',error:null}:f==='mis_alumnos'?{data:__alumnos,error:null}
      :f==='mis_alumnos_ejemplo'?{data:false,error:null}
      :f==='comparacion_ramo_profesor'?(a.p_seccion?new Promise(r=>__pendientes.push(()=>r({data:{evaluaciones:[],categorias:[]},error:null}))):{data:{evaluaciones:[],categorias:[]},error:null})
      :{data:null,error:{code:'PGRST202'}}};`);
  await run("renderAlumnosProfesor(__raiz,{vistaInicial:'lista'})");
  const otro=nodo();
  return {c,doc,run,en,otro,grupo,filtro,ramos,filas:()=>filas,
    tocar(b,evento='click',duenio=b){b.focus();assert.equal(doc.activeElement,b,'el control se puede enfocar');return duenio.handlers[evento]({target:b});},
    async bajarSecciones(espera){assert.equal(pendientes.length,1,'queda una sección por bajar');pendientes.pop()();await espera;}};
}

test('«Mostrar 50 más» lleva el foco a la primera fila nueva, siga o no el botón',async()=>{
  const p=await panel(120),mas=p.en('#alumnos-mas');
  p.tocar(mas);
  assert.equal(mas.hidden,false);assert.equal(p.filas().length,100);
  assert.equal(p.doc.activeElement,p.filas()[50]);
  p.tocar(mas);
  assert.equal(mas.hidden,true);assert.equal(p.filas().length,120);
  assert.equal(p.doc.activeElement,p.filas()[100]);
});

const comparaciones={
  ficha:p=>{p.en('#alumnos-lista').handlers.click({target:{closest:()=>({dataset:{verAlumno:'p0'},focus(){}})}});return [p.grupo,p.grupo];},
  Ramos:p=>{p.run("vistasPanelNav.alumnos('ramos')");return [p.filtro,p.ramos];},
};
for(const [vista,abrir] of Object.entries(comparaciones)){
  test(`comparar con la sección en ${vista} devuelve el foco al botón tocado`,async()=>{
    const p=await panel(3),[boton,duenio]=abrir(p),espera=p.tocar(boton,'click',duenio);
    assert.equal(boton.disabled,true);assert.equal(p.doc.activeElement,p.doc.body);
    // En el navegador la ficha se repinta con un botón nuevo, ya habilitado.
    if(vista==='ficha')boton.disabled=false;
    await p.bajarSecciones(espera);
    assert.equal(p.doc.activeElement,boton);
  });
  test(`comparar con la sección en ${vista} no le quita el foco a otro control`,async()=>{
    const p=await panel(3),[boton,duenio]=abrir(p),espera=p.tocar(boton,'click',duenio);
    p.otro.focus();if(vista==='ficha')boton.disabled=false;
    await p.bajarSecciones(espera);
    assert.equal(p.doc.activeElement,p.otro);
  });
}

test('«Exportar a Excel» dice que prepara y abre el diálogo con el foco en el botón',async()=>{
  const p=await panel(3),b=p.en('#alumnos-exportar');b.textContent='Exportar a Excel';
  const espera=p.tocar(b);
  assert.equal(b.textContent,'Preparando…');assert.equal(b.disabled,true);
  assert.equal(p.c.__dialogos.length,0,'el diálogo espera a las secciones');
  await p.bajarSecciones(espera);
  assert.equal(b.textContent,'Exportar a Excel');assert.equal(b.disabled,false);
  // openModal() anota quién tiene el foco al abrir y se lo devuelve al cerrar.
  assert.equal(p.c.__dialogos.length,1);assert.equal(p.c.__dialogos[0],b);
});
test('exportar respeta a quien pasó a otro control mientras esperaba',async()=>{
  const p=await panel(3),espera=p.tocar(p.en('#alumnos-exportar'));
  p.otro.focus();await p.bajarSecciones(espera);
  assert.equal(p.c.__dialogos[0],p.otro);
});
test('si cambia la cuenta mientras espera, exportar no abre nada ni mueve el foco',async()=>{
  const p=await panel(3),espera=p.tocar(p.en('#alumnos-exportar'));
  p.run("currentUser={id:'otra'}");await p.bajarSecciones(espera);
  assert.equal(p.c.__dialogos.length,0);assert.equal(p.doc.activeElement,p.doc.body);
});
