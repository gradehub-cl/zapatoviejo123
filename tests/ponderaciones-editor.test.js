const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const contexto=vm.createContext({
  normName:nombre=>nombre.trim().toLowerCase(),
  r2:n=>Math.round(n*100)/100
});
vm.runInContext(fs.readFileSync(new URL('../src/app/editor-ponderaciones.js',`file://${__filename}`),'utf8'),contexto);
const {atajoPonderaciones,repartoPonderaciones,centesimasPonderaciones}=contexto;
const normalizar=valor=>JSON.parse(JSON.stringify(valor));
const fila=(nombre,peso,extra={})=>({nombre,peso,...extra});

function aplicar(filas,tipo,cantidad,peso,nombre,descarte){
  const resultado=atajoPonderaciones(filas,tipo,cantidad,peso,nombre,descarte);
  assert.equal(resultado.error,undefined);
  resultado.pesos.forEach(([f,p])=>{f.peso=p;});
  return [...filas,...resultado.nuevas];
}

let plan=aplicar([],'pruebas',3);
assert.deepEqual(plan.map(f=>f.peso),[33.34,33.33,33.33]);
assert.equal(centesimasPonderaciones(plan),10000);
plan=aplicar(plan,'examen',null,30);
plan=aplicar(plan,'controles',6,30,'Controles',1);
assert.deepEqual(plan.map(f=>f.peso),[13.34,13.33,13.33,30,30]);
assert.deepEqual(normalizar(plan.at(-1)),fila('Controles',30,{varias:true,cantidad:6,reglas:{descarte:'1'}}));
assert.equal(centesimasPonderaciones(plan),10000);

const yaGuardada=fila('Prueba 1',10,{id:'prueba1'});
let otro=aplicar([yaGuardada],'examen',null,27.5);
otro=aplicar(otro,'pruebas',2);
assert.deepEqual(otro.map(f=>[f.nombre,f.peso]),[
  ['Prueba 1',10],['Examen',27.5],['Prueba 2',31.25],['Prueba 3',31.25]
]);
assert.equal(otro[0],yaGuardada);
assert.deepEqual(yaGuardada,fila('Prueba 1',10,{id:'prueba1'}));
assert.equal(aplicar([],'examen',null,40)[0].peso,40);
assert.equal(aplicar([],'controles',8,25)[0].cantidad,8);
assert.equal(aplicar([],'pruebas',100).length,100);
assert.equal(atajoPonderaciones([],'controles',1,30).campo,'cantidad');
assert.equal(atajoPonderaciones([],'pruebas',101).campo,'cantidad');
assert.equal(atajoPonderaciones([],'pruebas',2.5).campo,'cantidad');
assert.equal(atajoPonderaciones([],'examen',null,30.001).campo,'peso');
assert.equal(atajoPonderaciones([],'examen',null,-1).campo,'peso');
assert.equal(atajoPonderaciones([fila('Trabajo',85)],'examen',null,30).campo,'peso');
assert.equal(atajoPonderaciones([fila('Trabajo',99.99)],'pruebas',2).campo,'cantidad');

const sinAsignar=[fila('Prueba',35),fila('Trabajo',0),fila('Control',0),fila('Examen',0),fila('',29)];
const repartir=filas=>normalizar(repartoPonderaciones(filas).map(([f,peso])=>[f.nombre,peso]));
assert.deepEqual(repartir(sinAsignar),[['Trabajo',21.67],['Control',21.67],['Examen',21.66]]);
assert.deepEqual(sinAsignar.map(f=>f.peso),[35,0,0,0,29]);
assert.deepEqual(repartir([fila('A',33.33),fila('B',33.33),fila('C',33.33)]),[['A',33.34],['B',33.33],['C',33.33]]);
assert.deepEqual(repartir([fila('A',73),fila('B',11)]),[['A',81],['B',19]]);
assert.deepEqual(repartir([fila('A',100/3),fila('B',100/3),fila('C',100/3)]),[]);
assert.deepEqual(repartir([fila('A',93.5),fila('B',10)]),[]);
assert.deepEqual(repartir([fila('',20)]),[]);
assert.deepEqual(aplicar([],'pruebas',2,null,'Solemne').map(f=>f.nombre),['Solemne 1','Solemne 2']);
assert.deepEqual(normalizar(aplicar([],'controles',3,15,'Laboratorio',0)[0]),fila('Laboratorio',15,{varias:true,cantidad:3,reglas:{descarte:''}}));
assert.equal(atajoPonderaciones([],'controles',3,15,'Tareas',3).campo,'descarte');
assert.equal(aplicar([],'examen',null,0)[0].peso,0,'sin peso no se inventa uno');
assert.deepEqual(aplicar([],'pruebas',3,20).map(f=>[f.peso,f.autoPeso]),[[20,undefined],[20,undefined],[20,undefined]],'peso de cada una');
assert.equal(atajoPonderaciones([],'pruebas',3,40).campo,'peso');
console.log('✓ Atajos, descarte, centésimas exactas y reparto de porcentajes');

// Enter en un porcentaje: baja al porcentaje siguiente, pide el nombre si falta
// y no agrega una fila vacía cuando la suma ya está completa.
{
  const codigo=fs.readFileSync(new URL('../src/app/editor-pauta.js',`file://${__filename}`),'utf8');
  const fuente=codigo.slice(codigo.indexOf('function pautaTecla('),codigo.indexOf('function informarAportePauta('));
  const probar=(draft,i)=>{
    const hecho=[],ctx=vm.createContext({pautaDraft:draft,centesimasPonderaciones,
      agregarPonderaciones:()=>hecho.push('agregar'),
      document:{getElementById:id=>({focus:()=>hecho.push(id)})}});
    vm.runInContext(fuente,ctx);
    ctx.pautaTecla({key:'Enter',preventDefault(){},target:{blur:()=>hecho.push('cerrar')}},i,'peso');
    return hecho.join();
  };
  assert.equal(probar([fila('A',50),fila('B',50)],0),'m-pauta-peso-1');
  assert.equal(probar([fila('A',50),fila('',0)],0),'m-pauta-nombre-1');
  assert.equal(probar([fila('A',50),fila('B',20)],1),'agregar');
  assert.equal(probar([fila('A',50),fila('B',50)],1),'cerrar');
}

// Error de un atajo: el aviso tiene id, cada dato apunta a él y lo borra al
// escribir, y el dato con error queda aria-invalid (#1376). Solo datos sintéticos.
{
  const leer=f=>fs.readFileSync(new URL('../src/app/'+f,`file://${__filename}`),'utf8');
  const tramo=(codigo,desde,hasta)=>codigo.slice(codigo.indexOf(desde),codigo.indexOf(hasta));
  const estado=leer('estado-y-notas.js'),pesos=leer('editor-pesos-y-categorias.js');
  const elementos=new Map();
  const el=id=>{
    if(!elementos.has(id))elementos.set(id,{id,value:'',hidden:false,textContent:'',focus(){contextoDom.enfocado=id;},
      setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];}});
    return elementos.get(id);
  };
  const contextoDom=vm.createContext({
    normName:nombre=>nombre.trim().toLowerCase(),r2:n=>Math.round(n*100)/100,NOMBRE_MAX:60,
    S:{tenant:'demo'},sugerenciasEvaluacion:()=>['Prueba 1'],pautaDraft:[],
    document:{getElementById:el},
    FormData:class{constructor(form){this.form=form;}get(k){return this.form.valores[k]??null;}}
  });
  vm.runInContext(leer('editor-ponderaciones.js'),contextoDom);
  vm.runInContext(estado.match(/^function esc\(.*$/m)[0]+tramo(estado,'function argsAccion(','// Redondea'),contextoDom);
  vm.runInContext(tramo(pesos,'function mostrarErrorCampo(','function openAddCatModal('),contextoDom);
  const html=vm.runInContext('atajosPonderacionesHTML(false)',contextoDom);
  for(const tipo of ['pruebas','controles','examen'])
    assert.match(html,new RegExp(`<p id="pond-atajo-${tipo}-error" role="alert"></p>`),'aviso con id en '+tipo);
  const inputs=html.match(/<input [^>]*>/g);
  assert.equal(inputs.length,8,"pruebas 3, controles 4, examen 1");
  for(const input of inputs){
    const [,tipo,campo]=input.match(/id="pond-atajo-(\w+)-(\w+)"/);
    assert.match(input,new RegExp(`name="${campo}"`));
    assert.match(input,new RegExp(`aria-describedby="pond-atajo-${tipo}-error"`));
    assert.match(input,new RegExp(`data-al-escribir="limpiarErrorCampo" data-args-al-escribir="\\[&quot;pond-atajo-${tipo}-${campo}&quot;,&quot;pond-atajo-${tipo}-error&quot;\\]"`));
  }
  assert.doesNotMatch(html,/oninput/);

  // «Controles» con cantidad 1: el error de hoy, en su aviso y marcando el dato.
  const campos=['nombre','cantidad','peso','descarte'].map(c=>el('pond-atajo-controles-'+c));
  const form={valores:{nombre:'Controles',cantidad:'1',peso:'30',descarte:'1'},
    elements:{namedItem:n=>campos.find(c=>c.id.endsWith('-'+n))||null},
    querySelectorAll:()=>campos,querySelector:()=>el('pond-atajo-controles-error')};
  const usar=()=>contextoDom.usarAtajoPonderaciones({preventDefault(){},target:{closest:()=>form}},'controles');
  usar();
  const aviso=el('pond-atajo-controles-error'),cantidad=el('pond-atajo-controles-cantidad');
  assert.equal(aviso.textContent,'Escribe una cantidad entre 2 y 100.');
  assert.equal(aviso.hidden,false);
  assert.equal(cantidad['aria-invalid'],'true');
  assert.equal(contextoDom.enfocado,'pond-atajo-controles-cantidad');
  assert.deepEqual(contextoDom.pautaDraft,[],'con error no se agrega nada');
  vm.runInContext("limpiarErrorCampo('pond-atajo-controles-cantidad','pond-atajo-controles-error')",contextoDom);
  assert.equal(aviso.textContent,'');
  assert.equal(cantidad['aria-invalid'],undefined);
  // Otro error en otro dato no deja marcado el anterior.
  cantidad.setAttribute('aria-invalid','true');
  form.valores={nombre:'Controles',cantidad:'3',peso:'30',descarte:'3'};
  usar();
  assert.equal(cantidad['aria-invalid'],undefined);
  assert.equal(el('pond-atajo-controles-descarte')['aria-invalid'],'true');
  assert.equal(aviso.textContent,'Deja al menos una nota que cuente.');
  // Sin campo («Elige un atajo.») va solo al aviso.
  contextoDom.usarAtajoPonderaciones({preventDefault(){},target:{closest:()=>form}},'otro');
  assert.equal(aviso.textContent,'Elige un atajo.');
  assert.equal(aviso.hidden,false);
  assert.ok(campos.every(c=>c['aria-invalid']===undefined));
  console.log('✓ Error de un atajo: marca su dato, se lee al enfocarlo y se borra al corregir');
}
