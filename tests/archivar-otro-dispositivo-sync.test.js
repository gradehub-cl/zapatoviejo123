// Archivar un semestre en un dispositivo y anotar una nota en otro que todavía
// no veía el archivo (revisión de bugs, 13-12-2026). Archivar copia los ramos al
// historial con el mismo id y vacía `ramos`; la fusión guardaba el ramo editado
// en los dos lados y volvía a Inicio como activo. Datos inventados.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js','app-session.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const clon=x=>JSON.parse(JSON.stringify(x));
const normalizar=d=>g('normalize')({...g('freshState')(),...clon(d)});
const fusionar=(b,l,n)=>normalizar(g('fusionarSync')(b&&normalizar(b),normalizar(l),normalizar(n)));
g("S.tenant='uc'");

// Pauta propia: dos pruebas de 50% cada una.
function ramo(id,nombre,notas){
  return {id,nombre,color:'#a73',creditos:10,categorias:[
    {id:id+'-p1',nombre:'Prueba 1',peso:50,directNota:true,notas:notas[0]==null?[]:[{id:id+'-n1',nombre:'Prueba 1',valor:notas[0],peso:1}]},
    {id:id+'-p2',nombre:'Prueba 2',peso:50,directNota:true,notas:notas[1]==null?[]:[{id:id+'-n2',nombre:'Prueba 2',valor:notas[1],peso:1}]},
  ]};
}
function base(){return {...g('freshState')(),tenant:'uc',carrera:'ING-PC',ramos:[ramo('calc','Cálculo I',[5,null]),ramo('fis','Física I',[6,6])],historial:[]};}
// Lo que hace guardarArchivoRevisado(): copia los ramos al historial y vacía.
function archivar(d,label='2026-2'){
  const c=clon(d),copias=clon(c.ramos);
  c.historial.unshift({id:'h-'+label,label,archivedAt:1,ramos:copias,gpa:g('gpa')(copias)});
  c.ramos=[];return c;
}
function anotar(d,ramoId,catId,valor){
  const c=clon(d),r=c.ramos.find(x=>x.id===ramoId),cat=r.categorias.find(x=>x.id===catId);
  cat.notas.push({id:catId+'-nueva',nombre:cat.nombre,valor,peso:1});return c;
}
const ramoArchivado=(d,id)=>d.historial.flatMap(h=>h.ramos).find(r=>r.id===id);

console.log('\n=== El otro dispositivo archivó (nube) y acá se anotó (local) ===');
{
  const b=base(),nube=archivar(b),local=anotar(b,'calc','calc-p2',4);
  const f=fusionar(b,local,nube);
  chk('ningún ramo vuelve a Inicio como activo',f.ramos.length===0);
  const calc=ramoArchivado(f,'calc');
  chk('la nota anotada acá queda en el ramo archivado',!!calc&&calc.categorias.find(c=>c.id==='calc-p2').notas.some(n=>n.valor===4));
  chk('la nota de antes sigue',calc.categorias.find(c=>c.id==='calc-p1').notas.map(n=>n.valor).join()==='5');
  chk('el ramo no se duplica en el historial',f.historial[0].ramos.filter(r=>r.id==='calc').length===1);
  chk('el promedio del semestre archivado se recalcula con la nota nueva',Math.abs(f.historial[0].gpa-g('gpa')(f.historial[0].ramos))<1e-9&&f.historial[0].gpa!==nube.historial[0].gpa);
}

console.log('\n=== Acá se archivó (local) y el otro dispositivo anotó (nube) ===');
{
  const b=base(),local=archivar(b),nube=anotar(b,'calc','calc-p2',3.5);
  const f=fusionar(b,local,nube);
  chk('ningún ramo vuelve a Inicio como activo',f.ramos.length===0);
  chk('la nota del otro dispositivo queda en el archivado',ramoArchivado(f,'calc').categorias.find(c=>c.id==='calc-p2').notas.some(n=>n.valor===3.5));
}

console.log('\n=== Lo que trae el archivo (nota oficial) no se pierde ===');
{
  const b=base(),nube=archivar(b);
  nube.historial[0].ramos.find(r=>r.id==='fis').notaOficial=6.1;
  const local=anotar(b,'calc','calc-p2',4);
  const f=fusionar(b,local,nube);
  chk('la nota oficial del archivo se conserva',ramoArchivado(f,'fis').notaOficial===6.1);
  chk('Física no aparece activa',!f.ramos.some(r=>r.id==='fis'));
}

console.log('\n=== Sin base (primera vez con este código) igual se lleva ===');
{
  const b=base(),nube=archivar(b),local=anotar(b,'calc','calc-p2',4);
  const f=fusionar(null,local,nube);
  chk('ningún ramo activo',f.ramos.length===0);
  chk('la nota local queda archivada',ramoArchivado(f,'calc').categorias.find(c=>c.id==='calc-p2').notas.some(n=>n.valor===4));
}

console.log('\n=== Un ramo nuevo de otro semestre no se toca ===');
{
  const b=base(),nube=archivar(b);
  const local=clon(b);local.ramos.push(ramo('nuevo','Álgebra',[null,null]));
  const f=fusionar(b,local,nube);
  chk('el ramo nuevo sigue activo y solo él',f.ramos.map(r=>r.id).join()==='nuevo');
  chk('el historial queda con los dos archivados',f.historial[0].ramos.map(r=>r.id).sort().join()==='calc,fis');
}

console.log('\n=== Sin archivo de por medio la fusión no cambia ===');
{
  const b=base(),local=anotar(b,'calc','calc-p2',4),nube=anotar(b,'fis','fis-p1',7);
  const f=fusionar(b,local,nube);
  chk('los dos ramos siguen activos',f.ramos.map(r=>r.id).join()==='calc,fis');
  chk('historial vacío',f.historial.length===0);
}

console.log('\n=== El mismo semestre archivado en los dos dispositivos ===');
{
  const b=base(),local=archivar(b),nube=archivar(b);
  local.historial[0].id='h-zz';nube.historial[0].id='h-aa';
  nube.historial[0].ramos.find(r=>r.id==='fis').notaOficial=6.2;
  local.historial[0].ramos.find(r=>r.id==='calc').notaOficial=5.4;
  const f=fusionar(b,local,nube),otra=fusionar(b,nube,local);
  chk('queda una sola carpeta, sin ramos repetidos',f.historial.length===1&&f.historial[0].ramos.map(r=>r.id).sort().join()==='calc,fis');
  chk('con la nota oficial que se puso en cada uno',ramoArchivado(f,'fis').notaOficial===6.2&&ramoArchivado(f,'calc').notaOficial===5.4);
  chk('y su promedio recalculado',Math.abs(f.historial[0].gpa-g('gpa')(f.historial[0].ramos))<1e-9);
  chk('los dos dispositivos eligen la misma carpeta',f.historial[0].id==='h-aa'&&otra.historial[0].id==='h-aa');
  const tercero=fusionar(nube,local,f);
  chk('volver a fusionar no la duplica',tercero.historial.length===1&&tercero.historial[0].ramos.length===2);
  const manual=clon(local);manual.historial[0].manual=true;manual.historial[0].ramos=[ramo('m','A mano',[5,5])];
  chk('un semestre cargado a mano no se junta solo',fusionar(b,manual,nube).historial.length===2);
}

console.log('\n=== El historial queda ordenado y con su promedio al día ===');
{
  const viejo={id:'h-viejo',label:'2026-1',archivedAt:1,gpa:5,ramos:[ramo('v1','Uno',[5,5]),ramo('v2','Dos',[5,5])]};
  const b={...base(),historial:[viejo],periodoRamos:'2026-2'},nube=archivar(b),local=clon(b);
  local.historial[0].ramos[0].avgOverride=7;
  const f=fusionar(b,local,nube);
  chk('2026-2 llega de la nube y queda primero',f.historial.map(h=>h.label).join()==='2026-2,2026-1');
  chk('sin ramos no queda un sello viejo',f.periodoRamos===null);
  const n2=clon(b);n2.historial[0].ramos[1].avgOverride=3;
  chk('corregido en los dos lados, el promedio es el de las dos notas',fusionar(b,local,n2).historial[0].gpa===5);
  const raro=clon(nube);raro.historial.push({id:'h-raro',label:'segundo de 2025',archivedAt:1,ramos:[]});
  chk('un nombre escrito a mano se conserva',fusionar(b,local,raro).historial.length===3);
}

console.log('\n=== Pauta completada en cada copia con ids distintos ===');
{
  const conPauta=(d,x)=>{const c=clon(d),r=c.ramos.find(r=>r.id==='calc');r.origen={tenant:'uc',nombre:'Cálculo I'};
    r.categorias=[1,2].map(i=>({id:`c${x}${i}`,nombre:'Prueba '+i,peso:50,directNota:true,notas:x==='a'?[{id:'na'+i,nombre:'Prueba '+i,valor:5,peso:1}]:[]}));return c;};
  const b=base();b.ramos[0].categorias=[];
  const f=fusionar(b,conPauta(b,'b'),archivar(conPauta(b,'a'))),calc=ramoArchivado(f,'calc');
  chk('el ramo archivado no queda con 200%',calc.categorias.reduce((s,c)=>s+c.peso,0)===100);
  chk('y conserva sus notas',calc.categorias.flatMap(c=>c.notas).map(n=>n.valor).join()==='5,5');
}

console.log(`\n${ok} OK, ${fail} FAIL`);
if(fail)process.exit(1);
