// Historial de Estadísticas con lector de pantalla (#1376).
//
// Cada ramo archivado es un botón cuyo `aria-label` reemplaza todo lo que se
// ve: si solo dice «Editar promedio de Álgebra», VoiceOver nunca lee la nota y
// el aprobado/reprobado queda solo en el color. Y la cabecera del semestre se
// abre y se cierra sin anunciarlo. Datos sintéticos; nada se calcula aquí: la
// nota y el estado esperados salen de las mismas funciones que pintan la fila.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const path=require('path');
const root=process.env.GRADEHUB_ROOT||(process.env.GRADEHUB_APP?path.dirname(process.env.GRADEHUB_APP):path.join(__dirname,'..'));
const store=new Map(),elements=new Map();
const element=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return null},focus(){},select(){},value:'',innerHTML:'',textContent:'',dataset:{},clientWidth:390});
const c={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,addEventListener(){},documentElement:element(),body:element(),querySelector(){return null},querySelectorAll(){return []}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(c);
for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);

const nota=(id,valor)=>({id,nombre:id,valor,peso:1});
const ramo=(id,nombre,notas,extra={})=>({id,nombre,creditos:6,origen:null,gates:[],categorias:[{id:id+'-c',nombre:'Pruebas',peso:100,notas,directNota:true}],...extra});
c.hist=[
  {id:'h1',label:'2025-2',ramos:[
    ramo('alg','Álgebra',[nota('a1',6.2)]),
    ramo('fis','Física',[nota('f1',2.8)]),
  ]},
  {id:'h2',label:'2026-1',ramos:[
    ramo('qui','Química',[],{creditos:0}),
    ramo('pro','Programación',[nota('p1',5.5),{id:'p2',nombre:'p2',valor:null,peso:1}],{cierreIncompleto:true}),
    ramo('eco','Economía',[],{notaOficial:4.3,creditos:1}),
  ]},
];
run('S.ramos=[];S.historial=hist;S.historial.forEach(h=>recomputeHistGpa(h));save=()=>{};renderStats=()=>{};Object.keys(openHist).forEach(k=>delete openHist[k])');

const pintar=()=>run('historialStatsHTML(null,"todo",{grafico:false})');
const sinEtiquetas=s=>s.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const filas=html=>[...html.matchAll(/<button class="hist-ramo-row"[^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/button>/g)].map(m=>({
  voz:m[1],dentro:m[2],visible:sinEtiquetas(m[2]),
  val:m[2].match(/<span class="hist-ramo-val" style="color:([^"]*)">([^<]*)<\/span>/),
}));
const PALABRA={good:'aprobado',warn:'al borde',bad:'reprobado'};
let ok=0;const chk=(n,cond)=>{assert.ok(cond,n);ok++;console.log('  OK   '+n);};

const html=pintar();
const f=Object.fromEntries(filas(html).map(x=>[x.voz.split(',')[0],x]));
chk('se pintan las cinco filas sintéticas',Object.keys(f).length===5);

console.log('\n=== El nombre accesible trae nombre, nota y estado ===');
for(const [h,id,nombre] of [['h1','alg','Álgebra'],['h1','fis','Física'],['h2','pro','Programación'],['h2','eco','Economía']]){
  const fila=f[nombre],r=c.hist.find(x=>x.id===h).ramos.find(x=>x.id===id);
  c.r=r;c.rs=c.hist.find(x=>x.id===h).ramos;
  const avg=run('histRamoAvg(r,rs)'),texto=fila.val[2];
  chk(`${nombre}: parte por el nombre`,fila.voz.startsWith(nombre+', '));
  chk(`${nombre}: la nota de la voz es la que se ve (${texto})`,texto===run('fmtNotaRamo(r,rs&&histRamoAvg(r,rs))')&&(texto==='—'||fila.voz.includes(', '+texto)));
  // El estado dicho y el color salen de la misma decisión: el nivel que
  // nombra la fila es el del color que getColorRamo le puso.
  c.avg=avg;
  const nivel=run('nivelColorRamo(r,avg)');
  if(PALABRA[nivel]){
    chk(`${nombre}: dice «${PALABRA[nivel]}»`,fila.voz.includes(', '+PALABRA[nivel]));
    chk(`${nombre}: no dice otro estado`,Object.values(PALABRA).filter(p=>fila.voz.includes(', '+p)).length===1);
  }
  chk(`${nombre}: termina en la acción`,fila.voz.endsWith('. Editar promedio'));
  chk(`${nombre}: el color sigue saliendo de getColorRamo`,fila.val[1]===run('getColorRamo(r,avg)'));
}
chk('Álgebra (6,2) se anuncia aprobado',/^Álgebra, 6,2, aprobado, 6 créditos\. Editar promedio$/.test(f['Álgebra'].voz));
chk('Física (2,8) se anuncia reprobado',/^Física, 2,8, reprobado, 6 créditos\. Editar promedio$/.test(f['Física'].voz));
chk('Economía (4,3 del portal) se anuncia al borde, igual que su color ámbar',/^Economía, 4,3, al borde, 1 crédito\. Editar promedio$/.test(f['Economía'].voz));

console.log('\n=== Sin nota y cierre incompleto ===');
const qui=f['Química'];
chk('Química: lo visible sigue siendo «—»',qui.val[2]==='—');
chk('Química: la voz dice «sin nota»',qui.voz==='Química, sin nota. Editar promedio');
for(const x of Object.values(f))chk(`${x.voz.split(',')[0]}: la voz no dice «—», «null» ni «undefined»`,!/—|null|undefined|NaN/.test(x.voz));
const pro=f['Programación'];
chk('Programación: se ve «Cierre incompleto»',/<small class="cierre-incompleto">Cierre incompleto<\/small>/.test(pro.dentro));
chk('Programación: y la voz lo dice antes de la acción',/Cierre incompleto.*\. Editar promedio$/.test(pro.voz));
chk('las demás no lo dicen',['Álgebra','Física','Química','Economía'].every(n=>!f[n].voz.includes('Cierre incompleto')));

// Traído de Mi UC sin su final: dice qué falta, no «Cierre incompleto» (Lucas, 26-12-2026).
c.r={id:'u',nombre:'Ramo sintético',creditos:10,cierreIncompleto:true,categorias:[],origen:{manual:true}};
chk('de la universidad y sin final: dice que falta la nota',run('textoCierreIncompleto(r)')==='Todavía sin nota en tu universidad. Toca para ponerla');
chk('y la voz también',/, sin nota, Todavía sin nota en tu universidad, 10 créditos\. Editar promedio$/.test(run('nombreVozHistRamo(r,null,true)')));

console.log('\n=== El resultado también se ve en palabras ===');
// La etiqueta visible es la misma palabra que dice la voz, con mayúscula; no se
// lee dos veces porque va aria-hidden y el aria-label ya la nombra.
const etiqueta=x=>(x.dentro.match(/<span class="hist-ramo-estado" aria-hidden="true">([^<]*)<\/span>/)||[])[1];
chk('cada fila trae su caja de etiqueta, oculta para VoiceOver',Object.values(f).every(x=>etiqueta(x)!==undefined));
chk('Álgebra: se ve «Aprobado»',etiqueta(f['Álgebra'])==='Aprobado');
chk('Física: se ve «Reprobado»',etiqueta(f['Física'])==='Reprobado');
chk('Economía: se ve «Al borde», igual que su voz y su color',etiqueta(f['Economía'])==='Al borde');
for(const n of ['Álgebra','Física','Economía'])chk(`${n}: la etiqueta concuerda con la voz`,f[n].voz.includes(', '+etiqueta(f[n]).toLowerCase()+','));
chk('Química (sin nota): no inventa un estado',etiqueta(qui)==='');
chk('Programación (cierre incompleto): no inventa un estado, queda su aviso',etiqueta(pro)==='');
chk('Álgebra: texto a la vista',f['Álgebra'].visible==='Álgebra 6 cr 6,2 Aprobado');
chk('Física: texto a la vista',f['Física'].visible==='Física 6 cr 2,8 Reprobado');
chk('Química: texto a la vista',qui.visible==='Química —');
chk('Programación: texto a la vista',pro.visible===`Programación Cierre incompleto 6 cr ${pro.val[2]}`);
chk('la etiqueta no lleva el color del semáforo',!/hist-ramo-estado[^>]*style=/.test(html));
chk('las filas siguen abriendo el mismo editor con los mismos argumentos',(html.match(/data-accion="openEditHistRamoModal"/g)||[]).length===5&&html.includes(`data-accion="openEditHistRamoModal" data-args="${run('argsAccion("h1","alg")')}"`));

console.log('\n=== La cabecera anuncia si está abierta ===');
const cabeceras=h=>[...h.matchAll(/<div class="hist-header" role="button" tabindex="0" data-accion="toggleHist" data-args="([^"]*)" aria-expanded="(true|false)" aria-controls="([^"]*)">/g)];
let cab=cabeceras(html);
chk('dos cabeceras, las dos cerradas',cab.length===2&&cab.every(m=>m[2]==='false'));
chk('aria-controls apunta al cuerpo de su semestre',cab.every(m=>html.includes(`<div class="hist-body" id="${m[3]}">`))&&new Set(cab.map(m=>m[3])).size===2);
run('toggleHist("h1")');
const abierto=pintar();cab=cabeceras(abierto);
chk('tras toggleHist la de h1 dice aria-expanded="true"',cab[0][2]==='true'&&cab[0][3]==='hist-body-h1'&&abierto.includes('<div class="hist-body open" id="hist-body-h1">'));
chk('y la otra sigue cerrada',cab[1][2]==='false');
run('toggleHist("h1")');
chk('al cerrarla vuelve a "false"',cabeceras(pintar())[0][2]==='false');

console.log(`\nOK: ${ok} comprobaciones del historial con lector de pantalla`);
