// Calendario académico oficial en la Agenda (src/data/calendarios-academicos.js
// y src/render-agenda/calendario-academico.js). Sin datos de personas.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const ctx={console,S:{tenant:'uc'},TENANTS:{uc:{name:'UC',short:'UC'},udd:{name:'UDD',short:'UDD'},uandes:{name:'U. de los Andes',short:'UAndes'}},
  enAppNativa:()=>true,esCuentaProfesor:()=>false,esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
vm.createContext(ctx);
vm.runInContext(leer('src/data/calendarios-academicos.js')+'\nthis.CALENDARIOS_ACADEMICOS=CALENDARIOS_ACADEMICOS;',ctx);
// «Hoy» sale de fechaHorarioChile (src/app/horario-clases.js): se carga la de verdad, no una copia.
const horario=leer('src/app/horario-clases.js');
const trozo=(re,que)=>{const m=horario.match(re);assert.ok(m,'horario-clases.js trae '+que);return m[0];};
vm.runInContext([trozo(/^const ZONA_HORARIO=.*$/m,'ZONA_HORARIO'),trozo(/^const FORMATO_HORARIO_CHILE=[\s\S]*?\);$/m,'FORMATO_HORARIO_CHILE'),
  trozo(/^function partesHorarioChile\([\s\S]*?^\}$/m,'partesHorarioChile'),trozo(/^function fechaHorarioChile\([\s\S]*?^\}$/m,'fechaHorarioChile')].join('\n'),ctx);
vm.runInContext(leer('src/render-agenda/calendario-academico.js'),ctx);
const run=s=>vm.runInContext(s,ctx);
let ok=0;const chk=(n,a,b)=>{assert.deepEqual(a,b,n);ok++;console.log('  OK   '+n);};
const fecha=iso=>`new Date(${JSON.stringify(iso)})`;

console.log('\n=== Datos de calendarios ===');
const cals=run('CALENDARIOS_ACADEMICOS');
for(const [t,c] of Object.entries(cals)){
  assert.ok(/^https:\/\//.test(c.fuente.url),t+' cita una fuente https');
  for(const h of c.hitos){
    assert.match(h.desde,/^\d{4}-\d{2}-\d{2}$/,t+' desde válido');
    assert.ok(!isNaN(new Date(h.desde+'T12:00:00')),t+' fecha real '+h.desde);
    if(h.hasta)assert.ok(h.hasta>=h.desde,t+' hasta después de desde: '+h.texto);
    assert.ok(!/pauta/i.test(h.texto),'sin «pauta» en '+h.texto);
  }
}
chk('solo U con calendario 2027 publicado',Object.keys(cals).sort(),['uandes','uc','udd']);

console.log('\n=== Qué se muestra ===');
const uc=run(`hitosCalendarioAcademico('uc',${fecha('2027-03-02T10:00:00-03:00')})`);
chk('el 2 de marzo la bienvenida UC está en curso',uc.hitos[0].texto,'Bienvenida a estudiantes nuevos');
chk('y se marca como ahora',uc.hitos[0].ahora,true);
chk('lo siguiente es el inicio de clases',uc.hitos[1].texto,'Empiezan las clases del primer semestre');
chk('cuatro como máximo',uc.hitos.length,4);
const ucDic=run(`hitosCalendarioAcademico('uc',${fecha('2026-12-14T10:00:00-03:00')})`);
chk('en diciembre parte por el TAV',ucDic.hitos[0].texto,'Empieza el TAV');
chk('un hito pasado no se muestra',run(`hitosCalendarioAcademico('uandes',${fecha('2027-03-05T10:00:00-03:00')}).hitos[0].texto`),'Terminan las clases del primer semestre');
chk('sin calendario (FEN aún no publica) no hay sección',run(`hitosCalendarioAcademico('fen',${fecha('2027-03-02T10:00:00-03:00')})`),null);
chk('después del último hito no hay sección',run(`hitosCalendarioAcademico('uc',${fecha('2028-01-10T10:00:00-03:00')})`),null);

console.log('\n=== «Hoy» es la fecha de Chile, no la del dispositivo ===');
run(`CALENDARIOS_ACADEMICOS.sintetica={anio:2026,fuente:{nombre:'Sintética',url:'https://example.com'},hitos:[
  {desde:'2026-12-10',hasta:'2026-12-14',texto:'Hito que termina el 14'},{desde:'2026-12-15',texto:'Hito que empieza el 15'}]}`);
// 01:00 UTC del 15-dic = 22:00 del 14 en Chile (y 02:00 del 15 en Madrid).
const noche14=run(`hitosCalendarioAcademico('sintetica',${fecha('2026-12-15T01:00:00Z')})`);
chk('a las 22:00 del 14 en Chile el hito que termina el 14 sigue listado',[...noche14.hitos].map(h=>h.texto),['Hito que termina el 14','Hito que empieza el 15']);
chk('y el que empieza el 15 todavía no está «ahora»',[...noche14.hitos].map(h=>h.ahora),[true,false]);
// 04:00 UTC del 15-dic = 01:00 del 15 en Chile.
const madrugada15=run(`hitosCalendarioAcademico('sintetica',${fecha('2026-12-15T04:00:00Z')})`);
chk('a la 01:00 del 15 en Chile el del 14 ya no sale',[...madrugada15.hitos].map(h=>h.texto),['Hito que empieza el 15']);
chk('y el del 15 está «ahora»',madrugada15.hitos[0].ahora,true);
run(`delete CALENDARIOS_ACADEMICOS.sintetica`);

console.log('\n=== HTML ===');
const html=run(`calendarioAcademicoHTML(${fecha('2027-03-02T10:00:00-03:00')})`);
chk('título con la U y el año',/Calendario UC 2027/.test(html),true);
chk('cita la fuente',/registrosacademicos\.uc\.cl/.test(html),true);
chk('rango entre meses lleva ambos meses',run(`rangoCalAcademico({desde:'2027-06-29',hasta:'2027-07-09'})`),'29 jun – 9 jul');
chk('rango dentro del mes',run(`rangoCalAcademico({desde:'2027-05-17',hasta:'2027-05-22'})`),'17–22 may');
run(`S.tenant='udd'`);
chk('UDD dice la sede',/Calendario UDD Santiago 2027/.test(run(`calendarioAcademicoHTML(${fecha('2027-02-20T10:00:00-03:00')})`)),true);
run(`enAppNativa=()=>false`);
// Regla cambiada el 2026-12-19: por defecto todo va también a la web (Lucas, 16-12).
chk('en la web también sale',/Calendario UDD Santiago 2027/.test(run(`calendarioAcademicoHTML(${fecha('2027-02-20T10:00:00-03:00')})`)),true);
run(`enAppNativa=()=>true;esCuentaProfesor=()=>true`);
chk('una cuenta de profe no lo ve',run(`calendarioAcademicoHTML(${fecha('2027-03-02T10:00:00-03:00')})`),'');
console.log(`\n${ok} OK`);
