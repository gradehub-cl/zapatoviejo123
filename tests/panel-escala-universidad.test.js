// El panel de alumnos del profesor compara con la escala de la universidad de
// cada alumno, no con un 7 fijo. Una alumna USM (0 a 100, aprueba con 55) con
// 50 en un certamen del 50 % necesita 59,9: la lista decía «No alcanza», le
// daba prioridad 5 y la subía al primer lugar. Pautas propias y alumnos
// sintéticos; un alumno UC al lado confirma que la escala 1 a 7 sigue igual.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},dataset:{}});
const ctx={console,setTimeout,clearTimeout,Intl,URL,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
 document:{getElementById:nodo,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},
 navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','marketplace.js','profesor.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
ctx.__ahora=new Date(2026,10,5,12);
const cat=(id,peso,valor,fecha)=>({id,nombre:id,peso,directNota:true,fecha,notas:valor==null?[]:[{id:'n-'+id,nombre:id,valor,peso:1}]});
const ramo=(id,nombre,cats)=>({id,nombre,sigla:id.toUpperCase(),origen:null,creditos:10,gates:[],categorias:cats});
ctx.__alumnos=[
 {id:'usm',nombre_visible:'Alumna USM',tenant:'usm',ramos:[ramo('mat','Matemática',[cat('C1',50,50,'2026-10-20'),cat('C2',50,null,'2026-11-09')])]},
 {id:'usm-fuera',nombre_visible:'Alumna USM sin salida',tenant:'usm',ramos:[ramo('fis','Física',[cat('C1',50,5,'2026-10-20'),cat('C2',50,null,'2026-11-09')])]},
 {id:'uc',nombre_visible:'Alumno UC',tenant:'uc',ramos:[ramo('cal','Cálculo',[cat('I1',50,3,'2026-10-20'),cat('I2',50,null,'2026-11-10')])]}];
run('S=normalize({tenant:"uc",tipoCuenta:"profesor",ramos:[],historial:[]});globalThis.__f=filasListaPanel(__alumnos,__ahora);');
const fila=id=>JSON.parse(run(`JSON.stringify((({necesita,prioridad,nivel})=>({necesita,prioridad,nivel}))(__f.find(f=>f.al.id==='${id}')))`));
const htmlDe=(id,html)=>html.split(/(?=<button type="button" class="(?:al|ras)-fila")/).find(x=>x.includes(`data-ver-alumno="${id}"`))||'';

// Lista: la USM con 59,9 pendiente va reprobando, no «sin salida».
assert.equal(fila('usm').necesita,59.9,'el motor ya calculaba bien');
assert.equal(fila('usm').prioridad,3,'reprobando, no «No alcanza»');
assert.equal(fila('usm-fuera').prioridad,5,'sobre 100 sí ya no alcanza');
assert.equal(fila('uc').necesita,4.9);assert.equal(fila('uc').prioridad,3);
assert.deepEqual(JSON.parse(run('JSON.stringify(__f.map(f=>f.al.id))')),['usm-fuera','uc','usm'],
 'a igual prioridad ordena por exigencia en una escala común: 4,9 de 7 pide más que 60 de 100');
const lista=run('filasListaHTML(__f)');
assert.match(htmlDe('usm',lista),/al-necesita"><b>60<\/b><small>en lo pendiente/);
assert.doesNotMatch(htmlDe('usm',lista),/No alcanza/);
assert.match(htmlDe('usm-fuera',lista),/No alcanza/);
assert.match(htmlDe('uc',lista),/al-necesita"><b>4,9<\/b>/,'la escala 1 a 7 se ve igual');

// Resumen (Necesitan atención).
const resumen=run('resumenInicioAlumnosHTML(alcanceResumenAlumnosPanel(datosResumenAlumnosPanel(__alumnos,__f,__ahora)),{limite:9})');
assert.match(htmlDe('usm',resumen),/data-nivel="bad">Reprobando<\/b><small>[^<]*· 60 para aprobar/);
assert.match(htmlDe('usm-fuera',resumen),/data-nivel="bad">No alcanza/);
assert.match(htmlDe('uc',resumen),/Reprobando<\/b><small>[^<]*· 4,9 para aprobar/);

// Evolución: filas por alumno, con su próxima evaluación.
const filas=run('alumnosPanelHTML(__alumnos,()=>null,__ahora,{soloFilas:true})');
const porAlumno=id=>filas.split(/(?=<button type="button" data-ver-alumno=)/).find(x=>x.includes(`data-ver-alumno="${id}"`));
assert.match(porAlumno('usm'),/Para aprobar: 60 en lo pendiente · 60 en esta para ir con 55/);
assert.match(porAlumno('usm-fuera'),/Con lo pendiente no alcanza para aprobar/);
assert.match(porAlumno('uc'),/Para aprobar: 4,9 en lo pendiente · 4,9 en esta para ir con 4</);
assert.equal(run('alumnosOrdenadosPanel(__alumnos,__ahora).map(x=>x.al.id).join()'),'usm-fuera,uc,usm');

// Ficha del alumno.
const ficha=id=>run(`(al=>ramoAlumnoEditorialHTML(al,al.ramos[0],null,null,false,__ahora))(__alumnos.find(a=>a.id==='${id}'))`);
const usm=ficha('usm'),uc=ficha('uc');
assert.match(usm,/Necesita 60 en cada evaluación pendiente para aprobar/);
assert.match(usm,/Notas de 0 a 100\./);
assert.match(usm,/necesita <b>60<\/b> para ir con 55/);
assert.match(ficha('usm-fuera'),/Con lo pendiente ya no alcanza para aprobar/);
assert.match(uc,/Necesita 4,9 en cada evaluación pendiente para aprobar/);
assert.match(uc,/Notas de 1 a 7\./);
assert.match(uc,/necesita <b>4,9<\/b> para ir con 4</);
const barra=(t,id)=>run(`conUniversidadPanel('${t}',()=>barraUltimaPrivadaHTML(__alumnos.find(a=>a.id==='${id}').ramos[0],null))`);
assert.match(barra('usm','usm'),/<span>0<\/span><span>55<\/span><span>100<\/span>/);
assert.match(barra('usm','usm'),/width:45\.45%/,'50 de 100 queda justo bajo la marca del 55, al medio');
assert.match(barra('uc','uc'),/<span>1<\/span><span>4<\/span><span>7<\/span>/);
assert.match(barra('uc','uc'),/width:33\.33%/,'un 3 de 7 en el mismo lugar de siempre');
assert.equal(run('S.tenant'),'uc','la universidad del profesor vuelve después de cada alumno');
console.log('PASS panel con la escala de cada universidad: lista, resumen, evolución y ficha (USM 0 a 100, UC 1 a 7)');
