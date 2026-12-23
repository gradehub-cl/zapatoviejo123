// Buscar ramos y profes (2026-12-22): formas de escribir que no encontraban
// nada, nombres de profe incompletos, y la lista de «¿Cómo fueron tus ramos?»,
// que quedaba pegada al cancelar o guardar. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const stub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={},el=id=>ids[id]||(ids[id]=stub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},querySelector:()=>null,querySelectorAll:()=>[],body:stub(),head:stub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
run(`S.tenant='uc';S.carrera='UC-ING-COMPUTACION';S.careerSemestre=2;esCuentaProfesor=()=>false;`);
const siglas=(q,extra='')=>[...run(`opinionesRamosDeBusqueda(${JSON.stringify(q)}${extra}).map(r=>r.sigla||r.nombre)`)];

// Formas de escribir lo mismo.
for(const q of ['MAT 1620','mat-1620','calculo2','Cálculo dos','CALCULO II'])assert.equal(siglas(q)[0],'MAT1620',q);
assert.deepEqual([...run("consultaCatalogoUc('MAT 1620')")],['mat1620'],'el servidor recibe la sigla unida');
assert.deepEqual([...run("consultaCatalogoUc('calculo2')")],['calculo','2']);
assert.deepEqual([...run("consultaCatalogoUc('mat1')")],['mat1'],'una sigla a medio escribir no se parte');
// Un error de tipeo no se presenta como resultado: solo como parecido.
assert.deepEqual(siglas('algebra lienal'),[]);
assert.equal(siglas('algebra lienal',',S,4,{parecidos:true}')[0],'MAT1203');
assert.deepEqual(siglas('zzzzqq',',S,4,{parecidos:true}'),[]);
assert.equal(run("letrasDeDiferencia('lienal','lineal',1)"),1);
assert.equal(run("letrasDeDiferencia('rojas','casas',1)"),2);

(async()=>{
 // Nombre incompleto: segundo intento por la palabra más larga, con todas presentes.
 run(`var __q=[];var __cli={rpc:async(n,a)=>{__q.push(a.p_q);const t=[['ofg0001','Juan Pablo Pérez Ficticio'],['ofg0002','Rosa Pérez Ficticia']];
  return {data:t.filter(x=>nombreProfesorNormal(x[1]).includes(nombreProfesorNormal(a.p_q))).map(x=>({ramo_clave:x[0],docente:x[1],periodo:'2026-1'})),error:null};}};`);
 const buscar=(q,o='')=>run(`__q=[];buscarProfesOpiniones(${JSON.stringify(q)},{cliente:__cli${o}})`);
 assert.deepEqual([...(await buscar('juan perez'))].map(x=>x.docente),['Juan Pablo Pérez Ficticio']);
 assert.equal(run('__q.length'),2);
 assert.equal((await buscar('juan perez',',ampliar:false')).length,0);assert.equal(run('__q.length'),1,'si ya calzó un ramo no se pide dos veces');
 assert.equal((await buscar('profe Rosa')).length,1,'«profe» no es parte del nombre');
 await assert.rejects(run("buscarProfesOpiniones('ana',{cliente:{rpc:async()=>({error:{message:'red'}})}})"));

 // La lista de ramos cerrados vuelve a salir al cancelar y sin el ramo al guardar.
 run(`currentUser={id:'x'};supabaseClient={rpc:async()=>({data:{puede_calificar:true},error:null})};contextoCalificarRamo=()=>({});argumentosCalificarRamo=()=>({});
  var __abierta=false,__volver=null,__cerradas=0;openModal=()=>{__abierta=true;};closeModal=()=>{__abierta=false;__cerradas++;};abrirCalificarRamo=(r,o)=>{__volver=o.alVolver;};`);
 el('modal').classList.contains=()=>run('__abierta');
 const caja=el('modal-content');let botones=[];
 caja.querySelector=()=>({});caja.querySelectorAll=()=>(botones=[...caja.innerHTML.matchAll(/data-rc-ramo="(\d+)"/g)].map(m=>({dataset:{rcRamo:m[1]}})));
 await run("ofrecerCalificarRamosCerrados([{nombre:'Ramo Uno',seccion:1},{nombre:'Ramo Dos',seccion:1}],'2026-1')");
 assert(/Ramo Uno/.test(caja.innerHTML)&&/Ramo Dos/.test(caja.innerHTML));
 botones[0].onclick();caja.innerHTML='formulario';run('__volver(false)');
 assert(/Ramo Uno/.test(caja.innerHTML),'Cancelar vuelve a la lista completa');
 botones[0].onclick();caja.innerHTML='formulario';assert.equal(run('__volver(true)'),true);
 assert(!/Ramo Uno/.test(caja.innerHTML)&&/Ramo Dos/.test(caja.innerHTML),'Guardar vuelve sin el ramo opinado');
 botones[0].onclick();run('__volver(true)');assert.equal(run('__cerradas'),1,'con el último, la hoja se cierra');
 console.log('PASS: buscar opiniones, profes con nombre incompleto y volver desde el formulario');
})().catch(e=>{console.error(e);process.exit(1);});
