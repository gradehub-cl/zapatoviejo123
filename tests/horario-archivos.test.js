// Horario desde un PDF o un calendario .ics (#1443, solo app). Todo sintético:
// ramos, siglas, salas y horas inventados. El PDF se arma como los trozos de
// texto que entrega pdf.js (transform con x, y desde abajo, ancho y alto).
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
function elemento(){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,hidden:true,dataset:{},files:[],style:{setProperty(){}},
  classList:{add(){},remove(){},contains(){return true}},addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const elementos={},get=id=>elementos[id]||(elementos[id]=elemento());
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:get,querySelector:()=>elemento(),querySelectorAll:()=>[],createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',href:'https://gradehub.cl/',pathname:'/',search:'',hash:''},
  history:{replaceState(){}},setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){},URL};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','lector-horario.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const bloques=r=>(r?r.horario:[]).map(b=>b.dias.join('')+' '+b.inicio+'-'+b.fin+(b.tipo?' '+b.tipo:'')+(b.sala?' '+b.sala:''));
const clave=n=>run(`claveNombreHorario(${JSON.stringify(n)})`);
const buscar=(ramos,n)=>ramos.find(r=>clave(r.nombre)===clave(n));
// Un trozo de texto de pdf.js: x, y (desde arriba, para escribir cómodo) y tamaño.
const ALTO=595;
const item=(str,x,yArriba,tam=9)=>({str,transform:[tam,0,0,tam,x,ALTO-yArriba],width:str.length*tam*0.5,height:tam});
const leerPdf=paginas=>{ctx.__p=paginas;return JSON.parse(run('JSON.stringify((l=>l?ramosDeFotoGenerico([l]):null)(lecturaDePdfHorario(__p)))'));};

(async()=>{
console.log('\n=== PDF con texto: grilla por horas (tipo UDD/U-Campus) ===');
// Columnas de 130 puntos desde x=100; el día centrado arriba y el texto de la
// celda desde el borde izquierdo de su columna, como lo imprime un portal.
const COL={LUNES:100,MARTES:230,'MIÉRCOLES':360,JUEVES:490,VIERNES:620};
const cols=Object.fromEntries(Object.entries(COL).map(([d,x])=>[d,x+6]));
const grilla=[item('Horario 2027-1',30,30,14)];
Object.entries(COL).forEach(([d,x])=>grilla.push(item(d,x+65-d.length*2.25,70)));
const filas=[['08:30 - 09:50',100],['10:00 - 11:20',150],['11:30 - 12:50',200]];
filas.forEach(([t,y])=>grilla.push(item(t,30,y,8)));
grilla.push(item('Cálculo Sintético I',cols.LUNES,96),item('Cátedra · Sala 101',cols.LUNES,108));
grilla.push(item('Cálculo Sintético I',cols['MIÉRCOLES'],96),item('Cátedra · Sala 101',cols['MIÉRCOLES'],108));
grilla.push(item('Química Inventada',cols.MARTES,146),item('Sala 204',cols.MARTES,158));
grilla.push(item('Cálculo Sintético I',cols.VIERNES,196),item('Ayudantía · Sala 7',cols.VIERNES,208));
let r=leerPdf([{alto:ALTO,items:grilla}]);
chk('lee dos ramos',r&&r.length===2);
chk('Cálculo: cátedra lunes y miércoles, ayudantía viernes, con salas',JSON.stringify(bloques(buscar(r,'Cálculo Sintético I')))===JSON.stringify(['LW 08:30-09:50 Cátedra 101','V 11:30-12:50 Ayudantía 7']));
chk('Química el martes de 10:00 a 11:20 en la 204',JSON.stringify(bloques(buscar(r,'Química Inventada')))===JSON.stringify(['M 10:00-11:20 204']));
chk('las tildes del PDF se conservan (no hay OCR)',!!r.find(x=>x.nombre==='Química Inventada'));

console.log('\n=== PDF con texto: lista en dos páginas (tipo Banner) ===');
const p1=[item('Horario detallado',40,30,14),item('Taller Sintético - SYN1001 - 3',40,70),item('Tipo',40,90),item('Hora',120,90),item('Días',240,90),item('Lugar',320,90),
  item('Cátedra',40,110),item('08:30 - 09:50',120,110),item('LU MI',240,110),item('Sala A-12',320,110)];
const p2=[item('Física Ficticia - FIS1002 - 1',40,40),item('Cátedra',40,60),item('14:30 - 15:50',120,60),item('MA JU',240,60),item('Sala B-3',320,60),
  item('Laboratorio',40,80),item('16:00 - 17:20',120,80),item('VI',240,80),item('Lab. 4',320,80)];
r=leerPdf([{alto:ALTO,items:p1},{alto:ALTO,items:p2}]);
chk('lee los ramos de las dos páginas',r&&r.length===2);
chk('SYN1001 sección 3, lunes y miércoles',(x=>x&&x.seccion===3&&JSON.stringify(bloques(x))===JSON.stringify(['LW 08:30-09:50 Cátedra A-12']))(r.find(x=>x.codigo==='SYN1001')));
chk('FIS1002 con cátedra y laboratorio (en la segunda página)',(x=>x&&JSON.stringify(bloques(x))===JSON.stringify(['MJ 14:30-15:50 Cátedra B-3','V 16:00-17:20 Laboratorio Lab. 4']))(r.find(x=>x.codigo==='FIS1002')));

console.log('\n=== PDF escaneado ===');
chk('un PDF sin texto pide OCR (null)',run('lecturaDePdfHorario([{alto:842,items:[]}])')===null);
chk('el texto girado (marca de agua) no cuenta',run(`palabrasDePaginasPdf([{alto:842,items:[{str:'COPIA',transform:[0,9,-9,0,100,100],width:30,height:9}]}]).length`)===0);

console.log('\n=== Calendario .ics ===');
const HOY=Date.UTC(2027,2,15,12);
const ics=[
  'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sintético//ES',
  // Cada semana, lunes y miércoles, hora de Chile.
  'BEGIN:VEVENT','SUMMARY:Cálculo Sintético I (Cátedra)','LOCATION:Sala 101\\, Edificio Inventado',
  'DTSTART;TZID=America/Santiago:20270308T083000','DTEND;TZID=America/Santiago:20270308T095000','RRULE:FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20270630T235959Z','END:VEVENT',
  // En UTC (Z): 13:00Z de marzo es 10:00 en Chile (horario de verano, UTC-3).
  'BEGIN:VEVENT','SUMMARY:SYN1001-2 Economía Sintética','LOCATION:Sala A-12','DTSTART:20270309T130000Z','DTEND:20270309T142000Z','RRULE:FREQ=WEEKLY','END:VEVENT',
  // Repetido fecha a fecha, sin regla: una ayudantía.
  'BEGIN:VEVENT','SUMMARY:Ayudantía Química Inventada','DTSTART;TZID=America/Santiago:20270312T150000','DTEND;TZID=America/Santiago:20270312T162000','END:VEVENT',
  'BEGIN:VEVENT','SUMMARY:Ayudantía Química Inventada','DTSTART;TZID=America/Santiago:20270319T150000','DTEND;TZID=America/Santiago:20270319T162000','END:VEVENT',
  // Una sola vez: una prueba. No es horario.
  'BEGIN:VEVENT','SUMMARY:Prueba 1 Física Ficticia','DTSTART;TZID=America/Santiago:20270410T100000','DTEND;TZID=America/Santiago:20270410T120000','END:VEVENT',
  // Todo el día: no es una clase.
  'BEGIN:VEVENT','SUMMARY:Semana de receso','DTSTART;VALUE=DATE:20270419','DTEND;VALUE=DATE:20270424','RRULE:FREQ=WEEKLY','END:VEVENT',
  // De hace dos años: fuera.
  'BEGIN:VEVENT','SUMMARY:Ramo Antiguo','DTSTART;TZID=America/Santiago:20250303T083000','DTEND;TZID=America/Santiago:20250303T095000','RRULE:FREQ=WEEKLY;UNTIL=20250630T000000Z','END:VEVENT',
  // Cancelada: fuera.
  'BEGIN:VEVENT','SUMMARY:Electivo Cancelado','STATUS:CANCELLED','DTSTART;TZID=America/Santiago:20270308T180000','DTEND;TZID=America/Santiago:20270308T190000','RRULE:FREQ=WEEKLY','END:VEVENT',
  // Línea plegada (RFC 5545): el título sigue en la línea de abajo.
  'BEGIN:VEVENT','SUMMARY:Historia Invent',' ada del Arte','DTSTART;TZID=America/Santiago:20270311T113000','DTEND;TZID=America/Santiago:20270311T125000','RRULE:FREQ=WEEKLY;BYDAY=TH','END:VEVENT',
  'END:VCALENDAR'].join('\r\n');
ctx.__ics=ics;
r=JSON.parse(run(`JSON.stringify(ramosDeCalendarioIcs(__ics,${HOY}))`));
chk('cuatro ramos: sin la prueba, el receso, lo antiguo ni lo cancelado',r.length===4&&!r.some(x=>/prueba|receso|antiguo|cancelado/i.test(x.nombre)));
chk('Cálculo: lunes y miércoles 08:30-09:50, cátedra, sala sin el edificio',JSON.stringify(bloques(buscar(r,'Cálculo Sintético I')))===JSON.stringify(['LW 08:30-09:50 Cátedra 101']));
chk('una hora en UTC pasa a la hora de Chile, con código y sección',(x=>x&&x.seccion===2&&JSON.stringify(bloques(x))===JSON.stringify(['M 10:00-11:20 A-12']))(r.find(x=>x.codigo==='SYN1001')));
chk('la ayudantía repetida sin regla cuenta, con su tipo',JSON.stringify(bloques(buscar(r,'Química Inventada')))===JSON.stringify(['V 15:00-16:20 Ayudantía']));
chk('la línea plegada se junta',!!buscar(r,'Historia Inventada del Arte'));
// Una zona distinta de la de Chile se convierte.
ctx.__ics2=['BEGIN:VEVENT','SUMMARY:Ramo Zona','DTSTART;TZID=America/New_York:20270308T083000','DTEND;TZID=America/New_York:20270308T093000','RRULE:FREQ=WEEKLY','END:VEVENT'].join('\n');
chk('hora de otra zona (Nueva York, UTC-5 antes del 14-mar) pasa a Chile (UTC-3): 10:30',JSON.stringify(bloques(JSON.parse(run(`JSON.stringify(ramosDeCalendarioIcs(__ics2,${HOY}))`))[0]))===JSON.stringify(['L 10:30-11:30']));

// Outlook: zona con nombre de Windows, DURATION en vez de DTEND y una alarma
// con su propio SUMMARY dentro del evento. Antes no salía ninguna clase.
ctx.__ics4=['\uFEFFBEGIN:VCALENDAR','PRODID:-//Microsoft Corporation//Outlook 16.0 MIMEDIR//EN',
  'BEGIN:VEVENT','SUMMARY:Microeconomía Sintética','DTSTART;TZID=Pacific SA Standard Time:20270308T083000','DTEND;TZID=Pacific SA Standard Time:20270308T095000','RRULE:FREQ=WEEKLY;BYDAY=MO','BEGIN:VALARM','ACTION:DISPLAY','SUMMARY:Recordatorio','TRIGGER:-PT15M','END:VALARM','END:VEVENT',
  'BEGIN:VEVENT','SUMMARY:Estadística Inventada','DTSTART;TZID="America/Santiago":20270310T143000','DURATION:PT1H20M','RRULE:FREQ=WEEKLY','END:VEVENT',
  'BEGIN:VEVENT','SUMMARY:Ramo Zona Rara','DTSTART;TZID=Zona Inventada:20270311T100000','DTEND;TZID=Zona Inventada:20270311T112000','RRULE:FREQ=WEEKLY','END:VEVENT',
  'END:VCALENDAR'].join('\r\n');
r=JSON.parse(run(`JSON.stringify(ramosDeCalendarioIcs(__ics4,${HOY}))`));
chk('Outlook: «Pacific SA Standard Time» es Chile, 08:30-09:50',JSON.stringify(bloques(buscar(r,'Microeconomía Sintética')))===JSON.stringify(['L 08:30-09:50']));
chk('la alarma no le cambia el nombre a la clase',!r.some(x=>/recordatorio/i.test(x.nombre)));
chk('DURATION: 14:30 + 1 h 20 min termina 15:50',JSON.stringify(bloques(buscar(r,'Estadística Inventada')))===JSON.stringify(['W 14:30-15:50']));
chk('una zona que no se reconoce se lee como hora escrita',JSON.stringify(bloques(buscar(r,'Ramo Zona Rara')))===JSON.stringify(['J 10:00-11:20']));
chk('una duración que cruza la medianoche no es clase',run(`finIcs({DURATION:{valor:'PT2H'}},fechaIcs('20270308T230000',''))`)===null);

console.log('\n=== El semestre anterior no se mezcla con el actual ===');
{
  const ev=(nombre,desde,regla)=>['BEGIN:VEVENT',`SUMMARY:${nombre}`,`DTSTART;TZID=America/Santiago:${desde}T083000`,`DTEND;TZID=America/Santiago:${desde}T095000`,`RRULE:FREQ=WEEKLY${regla}`,'END:VEVENT'];
  const viejas=[...ev('Ramo Pasado Uno','20260803',';UNTIL=20261204T235959Z'),...ev('Ramo Pasado Dos','20260804',';COUNT=18')];
  const nombres=(lineas,hoy)=>{ctx.__sem=lineas.join('\n');return JSON.parse(run(`JSON.stringify(ramosDeCalendarioIcs(__sem,${hoy}))`)).map(x=>x.nombre).sort().join();};
  const marzo=Date.UTC(2027,2,8,15),diciembre=Date.UTC(2026,11,10,15);
  chk('en marzo solo salen los ramos de este semestre',nombres([...viejas,...ev('Ramo Nuevo','20270308',';UNTIL=20270702T235959Z')],marzo)==='Ramo Nuevo');
  chk('a fin de semestre las clases recién terminadas salen igual, aunque haya algo sin término',nombres([...viejas,...ev('Gimnasio','20260301','')],diciembre)==='Gimnasio,Ramo Pasado Dos,Ramo Pasado Uno');
  chk('una regla con cantidad de clases de hace un año no sale',nombres([...ev('Ramo Antiguo','20260310',';COUNT=16;BYDAY=TU,TH')],marzo)==='');
}

console.log('\n=== Revisión del calendario: solo se marcan los que parecen ramos ===');
run(`S.tenant='udd';S.carrera=null;S.ramos=[];enAppNativa=()=>true;abrirImportarHorarioBuscacursos();`);
ctx.__ics3=['BEGIN:VEVENT','SUMMARY:Gimnasio','DTSTART;TZID=America/Santiago:20270308T070000','DTEND;TZID=America/Santiago:20270308T080000','RRULE:FREQ=WEEKLY','END:VEVENT',
  'BEGIN:VEVENT','SUMMARY:Cátedra Ramo Inventado','DTSTART;TZID=America/Santiago:20270309T083000','DTEND;TZID=America/Santiago:20270309T095000','RRULE:FREQ=WEEKLY','END:VEVENT'].join('\n');
await run(`reconocerHorarioGenerico({leidos:ramosDeCalendarioIcs(__ics3,${HOY}),origen:'calendario'})`);
const prop=JSON.parse(run('JSON.stringify(_horarioUCReconocido)'));
chk('el gimnasio se propone sin marcar',(x=>x&&x.marcado===false)(buscar(prop,'Gimnasio')));
chk('la cátedra se propone marcada',(x=>x&&x.marcado===true)(buscar(prop,'Ramo Inventado')));
chk('avisa que hay que marcar solo los ramos',run('_horarioAvisosUC.some(t=>/Marca solo/.test(t))'));
await run(`reconocerHorarioGenerico({leidos:[],origen:'calendario'})`);
chk('un calendario sin clases semanales ofrece escribirlos a mano',/cada semana/.test(get('m-horario-estado').textContent)&&get('m-horario-a-mano').hidden===false);

console.log('\n=== Web y app: foto, PDF o calendario (Lucas, 14-12: herramientas también en la web) ===');
run(`enAppNativa=()=>false;S.tenant='uc';abrirImportarHorarioBuscacursos();`);
const html=get('modal-content').innerHTML;
chk('la web también acepta foto, PDF o calendario',/application\/pdf/.test(html)&&/\.ics/.test(html)&&/leerArchivoHorario/.test(html)&&/image\//.test(html));
run(`enAppNativa=()=>true;abrirImportarHorarioBuscacursos();`);
chk('la app acepta foto, PDF o calendario',/application\/pdf/.test(get('modal-content').innerHTML)&&/\.ics/.test(get('modal-content').innerHTML)&&/leerArchivoHorario/.test(get('modal-content').innerHTML));
chk('tipos de archivo',run(`[tipoArchivoHorario({name:'h.PDF',type:''}),tipoArchivoHorario({name:'c.ics',type:''}),tipoArchivoHorario({name:'x.png',type:'image/png'}),tipoArchivoHorario({name:'x.txt',type:'text/plain'})].join()`)==='pdf,calendario,foto,');

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
