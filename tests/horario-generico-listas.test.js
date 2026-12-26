// Listas de horario de Duoc, USM, PUCV y Banner en el lector genérico (#1443).
// Texto OCR sintético: ramos, siglas, salas y horas son inventados.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,hidden:true,dataset:{},files:[],style:{setProperty(){}},
  classList:{add(){},remove(){},contains(){return true}},addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const get=id=>elementos[id]||(elementos[id]=elemento());
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:get,querySelector:()=>elemento(),querySelectorAll:()=>[],createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',href:'https://gradehub.cl/',pathname:'/',search:'',hash:''},
  history:{replaceState(){}},setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){},URL};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','lector-horario.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const partes=t=>JSON.parse(run(`JSON.stringify(partesDeTextoHorario(${JSON.stringify(t)}))`));
const leerLista=(...lineas)=>{ctx.__l=[{texto:lineas.join('\n'),palabras:[]}];return JSON.parse(run('JSON.stringify(ramosDeFotoGenerico(__l))'));};
const dias=t=>partes(t).dias.join('');
const bloques=r=>(r?r.horario:[]).map(b=>b.dias.join('')+' '+b.inicio+'-'+b.fin+(b.tipo?' '+b.tipo:'')+(b.sala?' '+b.sala:''));
const igual=(n,a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);chk(n+(x===y?'':' → '+x),x===y);};

console.log('\n=== Días cortos con mayúscula inicial ===');
let p=partes('Mié 10:15-11:45');
igual('«Mié 10:15-11:45» es el miércoles, sin nombre',[p.dias,p.nombre,p.inicio,p.fin],[['W'],'','10:15','11:45']);
igual('Lun, Jue, Vie, Sáb',['Lun','Jue','Vie','Sáb'].map(d=>dias(d+' 10:15-11:45')),['L','J','V','S']);
igual('«Mar» con rango es el martes',dias('Mar 10:15-11:45'),'M');
igual('«Ma-Ju» y «Ma/Ju»',[dias('Ma-Ju 10:00 - 11:20'),dias('Ma/Ju 10:00 - 11:20')],['MJ','MJ']);
igual('«Lun-Mié» y «LU-MI»',[dias('Lun-Mié 10:00 - 11:20'),dias('LU-MI 10:00 - 11:20')],['LW','LW']);
p=partes('Lu Mi 08:30-09:50 Sala 304');
igual('«Lu Mi» pegado a un rango, con su sala',[p.dias,p.nombre,p.sala],[['L','W'],'','304']);
igual('los días después de la hora',[dias('08:30-09:50 Lu Mi Vi'),dias('2:00 PM - 3:20 PM Lu y Mi')],['LWV','LW']);

console.log('\n=== Nombres que no cambian ===');
p=partes('Biología del Mar');
igual('«Biología del Mar» es un nombre',[p.nombre,p.dias],['Biología del Mar',[]]);
p=partes('Biología del Mar Jue 10:15-11:45');
igual('también con un rango en la línea',[p.nombre,p.dias],['Biología del Mar',['J']]);
p=partes('Biología del Mar Ma Ju 10:15-11:45');
igual('y con dos días cortos al lado',[p.nombre,p.dias],['Biología del Mar',['M','J']]);
p=partes('Mi Proyecto');
igual('«Mi Proyecto» es un nombre',[p.nombre,p.dias],['Mi Proyecto',[]]);
p=partes('Mi Proyecto 10:15-11:45');
igual('también con un rango',[p.nombre,p.dias],['Mi Proyecto',[]]);
igual('«Calculo |» sigue siendo «Calculo I»',partes('Calculo |').nombre,'Calculo I');

console.log('\n=== «hrs.» pegado a la hora ===');
for(const t of ['08:30 hrs. a 09:50 hrs.','08:30 hrs a 09:50 hrs','08:30 hs - 09:50 hs','08:30h - 09:50h']){
  p=partes(t);igual(t,[p.nombre,p.inicio,p.fin],['','08:30','09:50']);
}
igual('una palabra que empieza con h queda en el nombre',partes('08:30 - 09:50 Historia').nombre,'Historia');

console.log('\n=== Paralelo, NRC y sección con jornada ===');
p=partes('Paralelo 3 FIS110 Física General I');
igual('«Paralelo 3» es la sección 3',[p.seccion,p.codigo,p.nombre],[3,'FIS110','Física General I']);
for(const t of ['NRC 12345 Cálculo I','CRN: 12345 Cálculo I']){p=partes(t);igual(t,[p.codigo,p.nombre],[null,'Cálculo I']);}
p=partes('NRC 12345 MAT1101-2 Cálculo I');
igual('el código de verdad, después del NRC, se conserva',[p.codigo,p.seccion,p.nombre],['MAT1101',2,'Cálculo I']);
p=partes('PGY1121-003D Programación de Algoritmos Lunes 08:31 - 09:50 Sala L-201');
igual('«-003D» es la sección 3',[p.codigo,p.seccion,p.nombre,p.dias,p.inicio,p.fin,p.sala],['PGY1121',3,'Programación de Algoritmos',['L'],'08:31','09:50','L-201']);
igual('«-002V» y «Sección 002V» son la 2',[partes('PGY1121-002V Redes').seccion,partes('Redes Sección 002V').seccion,partes('Redes Sección 002V').nombre],[2,2,'Redes']);
p=partes('DIS1101 - 3D Animado');
igual('«3D» es parte del nombre, no una sección',[p.seccion,p.nombre],[null,'3D Animado']);

console.log('\n=== Listas completas ===');
let r=leerLista('PGY1121-003D Programación de Algoritmos Lunes 08:31 - 09:50 Sala L-201',
  'PGY1121-003D Programación de Algoritmos Jue 10:01 - 11:20 Sala L-201',
  'MDY2131-002V Modelos de Datos Mar 19:01 - 20:20 Sala L-105');
igual('Duoc',r.map(x=>[x.codigo,x.seccion,x.nombre,bloques(x)]),[
  ['PGY1121',3,'Programación de Algoritmos',['L 08:31-09:50 L-201','J 10:01-11:20 L-201']],
  ['MDY2131',2,'Modelos de Datos',['M 19:01-20:20 L-105']]]);
r=leerLista('Paralelo 3 FIS110 Física General I','Ma-Ju 10:00 - 11:20 Cátedra Sala P-201','Vie 14:30 - 15:50 Ayudantía Sala P-105',
  'MAT021 Matemática I','Paralelo 12','Lu Mi 08:30-09:50 Cátedra Sala P-304');
igual('USM',r.map(x=>[x.codigo,x.seccion,x.nombre,bloques(x)]),[
  ['FIS110',3,'Física General I',['MJ 10:00-11:20 Cátedra P-201','V 14:30-15:50 Ayudantía P-105']],
  ['MAT021',12,'Matemática I',['LW 08:30-09:50 Cátedra P-304']]]);
r=leerLista('Historia de Chile','Paralelo 2','Mié 08:30 hrs. a 09:50 hrs. Sala 12','Taller de Lectura','Paralelo 1','Vie 10:00 hrs.');
igual('PUCV; con una sola hora no se inventa el término',r.map(x=>[x.seccion,x.nombre,bloques(x)]),[[2,'Historia de Chile',['W 08:30-09:50 12']]]);
r=leerLista('NRC 12345 Cálculo I','Lun 08:30 - 09:50 Cátedra Sala 304','Biología Celular','NRC 23456','LU MI 10:00 - 11:20 Cátedra Sala 210');
igual('Banner: el NRC no es código ni ramo',r.map(x=>[x.codigo,x.nombre,bloques(x)]),[
  [null,'Cálculo I',['L 08:30-09:50 Cátedra 304']],[null,'Biología Celular',['LW 10:00-11:20 Cátedra 210']]]);

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
