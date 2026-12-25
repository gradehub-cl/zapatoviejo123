const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={esc:s=>String(s),preparacionRamoPanel:al=>al.preparacion,percentilesPanelHTML:()=>'<div>Percentiles</div>',
  conSignoPanel:n=>(n>0?'+':'')+n,unDecimalPanel:n=>String(n),escalaNotas:()=>({min:1,max:7,aprueba:4,paso:0.1})};
ctx.fmtNota=n=>n>=10?String(n):n.toFixed(1).replace('.',',');
vm.createContext(ctx);
const src=fs.readFileSync(__dirname+'/../src/profesor/alumnos-preparacion.js','utf8');
vm.runInContext(src.slice(src.indexOf('function gruposParecidosFormularioHTML')),ctx);
const run=s=>vm.runInContext(s,ctx);
const al={id:'al',preparacion:{evaluaciones:[
  {nota_id:'n1',nota:3,fecha:'2026-09-01',nombre:'I1'},{nota_id:null,nombre:'I2'},
  {nota_id:'n2',nota:4,fecha:'2026-09-02',nombre:'Ambigua',ambigua:true},
]}};
const r={id:'r'};
const formulario=run('gruposParecidosFormularioHTML')(al,r);
assert.match(formulario,/Alumnos que partieron igual/);
assert.match(formulario,/<form novalidate>/,'los avisos son nuestros, no la burbuja del navegador');
assert.match(formulario,/value="n1"/);
assert.doesNotMatch(formulario,/>I2<|value="n2"/);
assert.match(formulario,/name="minimo" type="number" min="1" max="7" step="0.1" value="2.5"/,'en 1 a 7, el rango de siempre');
assert.match(formulario,/name="maximo" type="number" min="1" max="7" step="0.1" value="3.5"/);
// Un alumno USM elige el rango en 0 a 100; el de partida equivale a 2,5–3,5 de 7.
ctx.escalaNotas=()=>({min:0,max:100,aprueba:55,paso:1});
const usm=run('gruposParecidosFormularioHTML')(al,r);
assert.match(usm,/name="minimo" type="number" min="0" max="100" step="1" value="30"/);
assert.match(usm,/name="maximo" type="number" min="0" max="100" step="1" value="45"/);
ctx.escalaNotas=()=>({min:1,max:7,aprueba:4,paso:0.1});
const datos={disponible:true,propios:{n:6,inicial:3,posterior:5,cambio:2},
  gradehub:{n:5,inicial:3,posterior:4,cambio:1},metodos:['manual']};
const resultado=run('gruposParecidosResultadoHTML');
assert.match(resultado(datos),/No demuestra/);
const chico=resultado({...datos,gradehub:{...datos.gradehub,n:4}});
assert.match(chico,/Prueba con un rango más amplio/);
assert.doesNotMatch(chico,/4 estudiantes|Nota de partida|Percentiles/);
assert.match(resultado({...datos,propios:{...datos.propios,n:1}}),/· 1 estudiante</,'el umbral protege al grupo externo');
assert.doesNotMatch(resultado({disponible:false}),/Nota de partida/);

// Por evaluaciones marcadas: singular con 1 alumno, 1 ramo y 1 comparable.
ctx.resumenPercentilesPanel=()=>null;ctx.MIN_EVALS_COMPARACION=2;
vm.runInContext(src.slice(src.indexOf('function comparacionPreparadasHTML'),src.indexOf('async function verPreparacionCompartida')),ctx);
const marcado=(id,ramoId)=>({id,ramoId,nombre:'Alumno '+id,ramo:'Cálculo',antes:{diferencia:null,nComparadas:1},ahora:{diferencia:0.5,nComparadas:2},cambio:null});
const uno=run('grupoPreparadasHTML')({totalAlumnos:1,totalRamos:1,cambioMediana:null,percentiles:null,alumnos:[marcado('a1','r1')]});
assert.match(uno,/1 alumno en 1 ramo\./);
assert.match(uno,/1 comparable</);
assert.match(uno,/2 comparables</);
assert.doesNotMatch(uno,/1 alumnos|1 ramos|1 comparables/);
const ceros=run('comparacionPreparadasHTML')({...marcado('a1','r1'),antes:{diferencia:null,nComparadas:0}});
assert.match(ceros,/0 comparables</);
const varios=run('grupoPreparadasHTML')({totalAlumnos:3,totalRamos:2,cambioMediana:0.4,percentiles:null,alumnos:[marcado('a1','r1'),marcado('a2','r1'),marcado('a3','r2')]});
assert.match(varios,/3 alumnos en 2 ramos\./);

const controles=[{value:'n1'},{value:'2.5'},{value:'3.5'},{disabled:false}];
const listeners={};
const form={elements:{base:controles[0],minimo:controles[1],maximo:controles[2]},
  reportValidity:()=>true,querySelectorAll:()=>controles,addEventListener:(e,fn)=>{listeners[e]=fn;}};
const salida={innerHTML:'',textContent:''};
const panel={querySelector:s=>s==='form'?form:salida};
let conectada=true,editando=false,llamadas=0,responder;
const caja={querySelector:()=>panel,contains:()=>conectada};
run('enlazarGruposParecidos')(caja,al,r,(nombre,args)=>{
  llamadas++;
  assert.equal(nombre,'grupos_parecidos_profesor');
  assert.deepEqual(JSON.parse(JSON.stringify(args)),{p_id:'al',p_ramo:'r',p_nota_base:'n1',p_min:2.5,p_max:3.5});
  return new Promise(resolve=>{responder=resolve;});
},()=>!editando,()=>!editando);
const enviar=()=>listeners.submit({preventDefault(){}});
(async()=>{
  controles[1].value='';controles[1].focus=()=>{controles[1].enfocado=true;};
  await enviar();
  assert.equal(salida.textContent,'Escribe la nota desde y la nota hasta.');
  assert(controles[1].enfocado,'foco en el primer campo vacío');
  assert.equal(llamadas,0,'sin rango no consulta');
  controles[1].value='2.5';controles[2].value='8';
  await enviar();
  assert.equal(salida.textContent,'Las notas van de 1,0 a 7,0.');
  assert.equal(llamadas,0,'fuera de la escala no consulta');
  controles[2].value='3.5';
  editando=true;
  await enviar();
  assert.equal(llamadas,0,'respeta la edición de marcas');
  editando=false;
  let pendiente=enviar();
  assert(controles.every(c=>c.disabled));
  await enviar();
  assert.equal(llamadas,1,'una sola consulta en vuelo');
  responder({error:{code:'PGRST202'}});
  await pendiente;
  assert.match(salida.textContent,/no está disponible/);
  assert(controles.every(c=>!c.disabled));
  pendiente=enviar();
  responder({error:{code:'500'}});
  await pendiente;
  assert.match(salida.textContent,/Intenta de nuevo/);
  pendiente=enviar();
  conectada=false;
  responder({data:datos});
  await pendiente;
  assert.equal(salida.innerHTML,'','la respuesta no pinta un panel repintado');
  console.log('OK partida, privacidad, error, edición de marcas y respuesta obsoleta');
})().catch(e=>{console.error(e);process.exitCode=1;});
