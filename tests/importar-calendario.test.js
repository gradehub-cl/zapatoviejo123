// Importar un calendario no puede convertirse en "adivinar y cambiar cosas".
//
// El archivo llega de fuera, por lo que primero se valida como texto; después se
// propone una asociación por prefijo y ramo, y solo al confirmar se toca el
// estado. Estas fixtures son sintéticas: no contienen calendarios ni nombres de
// estudiantes reales.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js','engine.js','app.js','render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');

const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '/', search: '', hash: '' }, history: { replaceState() {} }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx);vm.runInContext(src,ctx);
const val = n => vm.runInContext(n,ctx);

let ok=0,fail=0;
const chk=(n,cond)=>{if(cond){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const falla=(fn)=>{try{fn();return false;}catch(e){return true;}};

const ics = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'BEGIN:VEVENT',
  'SUMMARY:I1 Cálculo II',
  'DTSTART;VALUE=DATE:20260908',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'SUMMARY:C2 Cálculo II',
  'DTSTART:20260915T090000',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'SUMMARY:I3 Cálculo II',
  'DTSTART;VALUE=DATE:20260922',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'SUMMARY:C3 Cálculo II',
  'DTSTART;VALUE=DATE:20260924',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'SUMMARY:EX Física I',
  'DTSTART;VALUE=DATE:20260930',
  'END:VEVENT',
  'END:VCALENDAR'
].join('\r\n');

val('S='+JSON.stringify({ramos:[{
  id:'r-calculo',nombre:'Cálculo II',categorias:[
    {id:'cat-i1',nombre:'Interrogación 1',peso:30,fecha:null,notas:[]},
    {id:'cat-casos',nombre:'Casos',peso:30,fecha:'2026-10-01',notas:[{id:'nota-c2',nombre:'Control 2',valor:null,peso:1,fecha:null}]},
    {id:'cat-i3',nombre:'Interrogación 3',peso:40,fecha:null,fechaQuitada:true,notas:[]},
    {id:'cat-quitada-nota',nombre:'Taller',peso:0,fecha:'2026-10-02',notas:[{id:'nota-c3',nombre:'Control 3',valor:null,peso:1,fecha:null,fechaQuitada:true}]},
  ]
}]}));

const preparar=val('prepararImportacionIcs');
const aplicar=val('aplicarPropuestasIcs');
const parsear=val('parseIcsCalendario');
const draft=preparar(ics);

console.log('\n=== El archivo se lee como calendario, no como texto confiable ===');
chk('parsea cinco eventos sintéticos', draft.length===5);
chk('rechaza un archivo basura antes de tocar el estado', falla(()=>parsear('esto no es un calendario')));
chk('rechaza eventos sin fecha', falla(()=>parsear('BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:I1 Cálculo II\nEND:VEVENT\nEND:VCALENDAR')));
const muchos=['BEGIN:VCALENDAR'];
for(let i=0;i<251;i++)muchos.push('BEGIN:VEVENT','SUMMARY:I1 Cálculo II','DTSTART:20260908','END:VEVENT');
muchos.push('END:VCALENDAR');
chk('limita la cantidad de eventos', falla(()=>parsear(muchos.join('\n'))));

console.log('\n=== El prefijo y el ramo proponen, no inventan ===');
chk('I1 Cálculo II encuentra Interrogación 1', draft[0].target==='r-calculo|cat-i1|');
chk('C2 Cálculo II encuentra una nota con fecha propia', draft[1].target==='r-calculo|cat-casos|nota-c2');
chk('una fecha quitada a propósito no se vuelve a ofrecer', draft[2].target===null);
chk('una fecha propia quitada tampoco se vuelve a ofrecer', draft[3].target===null);
chk('un ramo que no calza queda sin asignar', draft[4].target===null);

console.log('\n=== Solo lo elegido llega al estado ===');
const aplicadas=aplicar(draft);
chk('aplica solo las dos coincidencias revisables', aplicadas===2);
chk('la categoría recibe su fecha', val('S.ramos[0].categorias[0].fecha')==='2026-09-08');
chk('la nota recibe su fecha propia', val('S.ramos[0].categorias[1].notas[0].fecha')==='2026-09-15');
chk('la fecha quitada sigue ausente', val('S.ramos[0].categorias[2].fecha')===null&&val('S.ramos[0].categorias[2].fechaQuitada')===true);
chk('lo que no calza no se aplica solo', val('S.ramos[0].categorias[3].notas[0].fecha')===null);

const antes=val('JSON.stringify(S)');
chk('ni un destino forzado puede saltarse fechaQuitada',
  falla(()=>aplicar([{titulo:'I3 Cálculo II',fecha:'2026-09-22',target:'r-calculo|cat-i3|'}]))&&val('JSON.stringify(S)')===antes);

console.log('\n=== Webcursos UAI (Moodle) ===');
// Sintético, con la forma de calendar/export_execute.php de Moodle 4.5: horas en
// UTC, el curso en CATEGORIES y el título sin el nombre del ramo.
const evento=(titulo,inicio,curso)=>['BEGIN:VEVENT','SUMMARY:'+titulo,'DESCRIPTION:Texto largo\\, con','\t coma','CLASS:PUBLIC','DTSTART:'+inicio,'DTEND:'+inicio,...(curso?['CATEGORIES:'+curso]:[]),'END:VEVENT'];
const archivo=(prodid,...eventos)=>['BEGIN:VCALENDAR','METHOD:PUBLISH','PRODID:'+prodid,'VERSION:2.0',...eventos.flat(),'END:VCALENDAR',''].join('\r\n');
const MOODLE='-//Moodle Pty Ltd//NONSGML Moodle Version 2024100716//EN';
const moodle=archivo(MOODLE,
  evento('Vencimiento de Control 1','20261202T025900Z','CURSO\\, A-1'),
  evento('Vencimiento de Control 2','20261203T180000Z','CURSO\\, A-1'),
  evento('Vencimiento de Ensayo','20260601T035900Z','CURSO B-2'),
  evento('Feriado','20261208T030000Z'));
val('S='+JSON.stringify({tenant:'uai',ramos:[
  {id:'a',nombre:'Ramo A',categorias:[{id:'c1',nombre:'Control 1',peso:50,fecha:null,notas:[]},{id:'c2',nombre:'Control 2',peso:50,fecha:null,notas:[]}]},
  {id:'b',nombre:'Ramo B',categorias:[{id:'e',nombre:'Ensayo',peso:100,fecha:'2026-06-02',notas:[]}]}]}));
ctx.__moodle=moodle;val('icsImportDraft=prepararImportacionIcs(__moodle)');
const fila=i=>val('icsImportDraft['+i+']');
chk('las 23:59 de Chile en verano quedan en su día', fila(0).fecha==='2026-12-01');
chk('las 23:59 de Chile en invierno también', fila(2).fecha==='2026-05-31');
chk('una hora lejos de la medianoche no se mueve', fila(1).fecha==='2026-12-03');
chk('lee el curso y lo desescapa', fila(0).curso==='CURSO, A-1'&&fila(2).curso==='CURSO B-2');
chk('un evento sin curso no inventa uno', !('curso' in fila(3)));
chk('el título solo no asigna ramo', [0,1,2,3].every(i=>fila(i).ramoId===null&&fila(i).target===null));
val("asignarRamoIcs(0,'a')");
chk('elegir el ramo vale para los otros eventos del curso', fila(1).ramoId==='a');
// Con el ramo elegido, el mismo nombre se propone (la persona lo ve y lo
// confirma), igual que las coincidencias de cualquier otro calendario.
chk('y propone la evaluación del mismo nombre', fila(0).target==='a|c1|'&&fila(1).target==='a|c2|');
chk('y no para los de otro curso ni los que no traen', fila(2).ramoId===null&&fila(3).ramoId===null);
val("asignarRamoIcs(1,'b')");
chk('cambiar uno después no arrastra al que ya tenía ramo', fila(0).ramoId==='a');
val("asignarRamoIcs(1,'')");
chk('quitar el ramo tampoco arrastra', fila(0).ramoId==='a'&&fila(1).ramoId===null);
chk('nada llega al estado sin confirmar', val('S.ramos[0].categorias[0].fecha')===null);
val("asignarDestinoIcs(0,'a|c1|')");
chk('lo elegido guarda la fecha de Chile', val('aplicarPropuestasIcs(icsImportDraft)')===1&&val('S.ramos[0].categorias[0].fecha')==='2026-12-01');
chk('y una fecha que ya existía sigue igual', val('S.ramos[1].categorias[0].fecha')==='2026-06-02');
chk('la categoría de otro calendario no es un curso', !('curso' in parsear(archivo('-//Outlook//ES',evento('Reunión','20261202T120000Z','Personal')))[0]));
chk('un día inexistente en UTC se sigue rechazando', falla(()=>parsear(archivo(MOODLE,evento('X','20261399T025900Z')))));
const horaDe=(linea)=>parsear(['BEGIN:VCALENDAR','BEGIN:VEVENT','SUMMARY:X',linea,'END:VEVENT','END:VCALENDAR'].join('\r\n'))[0].hora;
chk('trae la hora: UTC pasa a la de Chile, en verano y en invierno',horaDe('DTSTART:20261203T180000Z')==='15:00'&&horaDe('DTSTART:20260601T180000Z')==='14:00');
chk('sin huso o con el de Santiago vale la escrita',horaDe('DTSTART:20261203T083000')==='08:30'&&horaDe('DTSTART;TZID=America/Santiago:20261203T083000')==='08:30'&&horaDe('DTSTART;TZID="Pacific SA Standard Time":20261203T083000')==='08:30');
chk('de otro huso, de día completo o a las 00:00 no se inventa una hora',[horaDe('DTSTART;TZID=Europe/Madrid:20261203T083000'),horaDe('DTSTART;VALUE=DATE:20261203'),horaDe('DTSTART:20261203T000000')].every(h=>h===undefined));
chk('lo elegido guarda también la hora',val('S.ramos[0].categorias[0].hora')==='23:59');
chk('una fecha de día completo no se mueve', parsear(archivo(MOODLE,evento('X','20261202')))[0].fecha==='2026-12-02');

console.log('\n=== Los pasos salen donde hay portal ===');
const modal=t=>{val("S.tenant='"+t+"'");val('abrirImportarCalendario()');return stub.innerHTML;};
chk('la UAI ve cómo exportar desde Webcursos', /webc\.uai\.cl\/calendar\/export\.php" target="_blank" rel="noopener"/.test(modal('uai')));
chk('la USM ve cómo exportar desde Aula USM', /aula\.usm\.cl\/calendar\/export\.php" target="_blank" rel="noopener"/.test(modal('usm'))&&/Exportar calendario en Aula USM/.test(modal('usm')));
chk('las demás no', ['uc','fen','uandes','udd'].every(t=>!/Webcursos|Aula USM|avance-pasos/.test(modal(t))));

// Archivos reales traen BOM, marcas en minúscula o con espacios, alarmas
// dentro del evento y clases canceladas. Datos sintéticos.
const cal=(...l)=>['BEGIN:VCALENDAR'].concat(l,['END:VCALENDAR']).join('\r\n');
chk('acepta el BOM de Outlook',parsear('\uFEFF'+cal('BEGIN:VEVENT','SUMMARY:I1 Ramo','DTSTART;VALUE=DATE:20270410','END:VEVENT')).length===1);
chk('marcas con espacio al final y en minúscula',parsear(cal('begin:vevent ','SUMMARY:I1 Ramo','DTSTART:20270410','end:vevent').replace('BEGIN:VCALENDAR','BEGIN:VCALENDAR ')).length===1);
const conAlarma=parsear(cal('BEGIN:VEVENT','DTSTART:20270410','BEGIN:VALARM','ACTION:EMAIL','SUMMARY:Recordatorio','END:VALARM','SUMMARY:I2 Ramo','END:VEVENT'));
chk('el SUMMARY de una alarma no tapa el título',conAlarma.length===1&&conAlarma[0].titulo==='I2 Ramo');
const cancel=parsear(cal('BEGIN:VEVENT','SUMMARY:I1 Ramo','DTSTART:20270410','STATUS:CANCELLED','END:VEVENT','BEGIN:VEVENT','SUMMARY:I3 Ramo','DTSTART:20270412','END:VEVENT'));
chk('una evaluación cancelada no se propone',cancel.length===1&&cancel[0].titulo==='I3 Ramo');
chk('solo canceladas: avisa que no hay eventos',falla(()=>parsear(cal('BEGIN:VEVENT','SUMMARY:I1 Ramo','DTSTART:20270410','STATUS:CANCELLED','END:VEVENT'))));
chk('«\\\\n» es una barra y una n, no un salto',parsear(cal('BEGIN:VEVENT','SUMMARY:a\\\\nb\\, c','DTSTART:20270410','END:VEVENT'))[0].titulo==='a\\nb, c');

console.log('\n=== Botón propio para elegir el archivo (#1376) ===');
(async()=>{
  const html=modal('uc');
  chk('el botón en español apunta al campo',/<label class="btn-confirm horario-foto-btn" for="ics-file">Elegir archivo \.ics<\/label>/.test(html));
  chk('el campo del navegador queda oculto tras el botón',/<input type="file" id="ics-file" class="horario-foto-input"[^>]*aria-describedby="ics-file-help"/.test(html));
  chk('una sola etiqueta para el campo',(html.match(/for="ics-file"/g)||[]).length===1);
  chk('hay una línea de estado que se anuncia',/<p id="ics-file-estado"[^>]*role="status"[^>]*aria-live="polite"/.test(html));
  const leer=val('leerArchivoIcs');
  const campo={value:'C:\\fakepath\\clases.ics',files:[{name:'clases.ics',size:100,text:async()=>'BEGIN:VCALENDAR\nEND:VCALENDAR'}]};
  stub.textContent='';
  await leer({target:campo});
  chk('el estado nombra el archivo elegido',/clases\.ics/.test(stub.textContent));
  chk('y dice por qué no sirvió, sin toast',/no trae|eventos|calendario/i.test(stub.textContent));
  chk('limpia el campo para poder elegir el mismo archivo otra vez',campo.value==='');
  const grande={value:'x',files:[{name:'enorme.ics',size:600*1024,text:async()=>''}]};
  await leer({target:grande});
  chk('un archivo muy pesado se avisa en el estado',/enorme\.ics: supera el límite de 500 KB/.test(stub.textContent)&&grande.value==='');
  console.log('\nPASS: '+ok+'   FAIL: '+fail);
  process.exit(fail?1:0);
})();
