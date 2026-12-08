// Pantallas sintéticas de horarios (#1443), con el estilo general de cada
// portal: grilla por módulos con horas (UDD), grilla con rango por fila y
// código-sección (U-Campus), lista de cursos (UAI), calendario semanal con
// horas en punto (UAndes), horario detallado tipo Banner (UNAB) y grilla con
// la hora dentro de la celda (UDP). Ramos, siglas, salas y horas inventados:
// no son datos de ninguna persona. Los formatos son supuestos hasta tener un
// pantallazo de cada portal (ver docs/horarios-portales.md).
//
//   node tests/horarios-sinteticos/pantallas.js   → escribe los HTML en /tmp/horarios-sinteticos/html
//   node tests/horarios-sinteticos/leer.js udd:1100:1 uai:400:3 …   → los lee con el Tesseract de la app
const fs=require('fs'),path=require('path');
const DIR='/tmp/horarios-sinteticos/html';
fs.mkdirSync(DIR,{recursive:true});
const css=`body{margin:0;font-family:-apple-system,Helvetica,Arial,sans-serif;}`;
const page=(body,extra='')=>`<!doctype html><meta charset=utf-8><style>${css}${extra}</style>${body}`;
const DIAS=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES'];
// A. UDD: módulo + horario + nombres; fondo azul y celdas blancas.
{
  const mods=[['01','08:30 - 09:40'],['02','09:50 - 11:00'],['03','11:10 - 12:20'],['04','12:30 - 13:40'],['05','13:50 - 15:00'],['06','15:10 - 16:20'],['07','16:30 - 17:40']];
  const c={ '01':['','Introducción al Cálculo','Álgebra','Introducción al Cálculo','Álgebra'],
    '02':['','Introducción al Cálculo','Álgebra','Introducción al Cálculo','Álgebra'],
    '03':['','Introducción a la Minería','Comunicación Oral y Escrita','','Comunicación Oral y Escrita'],
    '04':['Ayudantía Álgebra','Introducción a la Minería','','',''],
    '06':['Ayudantía Introducción al Cálculo','','','','']};
  let h='<div class=w><h1>Ingeniería Civil en Minería · Grupo 1</h1><table><tr><th>MÓDULO</th><th>HORARIO</th>'+DIAS.map(d=>`<th>${d}</th>`).join('')+'</tr>';
  mods.forEach(([m,t])=>{h+=`<tr><td class=m>${m}</td><td class=t>${t}</td>`+(c[m]||['','','','','']).map(x=>`<td class="${x?'c':'v'}">${x}</td>`).join('')+'</tr>';});
  fs.writeFileSync(DIR+'/udd.html',page(h+'</table></div>',`.w{background:#1d2a7a;color:#fff;padding:30px}h1{font-size:26px}table{border-spacing:10px}th{background:#3b4cf0;padding:14px;font-size:15px;width:140px}td{height:54px;text-align:center;font-size:14px}.m,.t{background:#232f8f;font-weight:700}.c{background:#fff;color:#1d2a7a;width:140px}.v{background:#6f78b8}`));
}
// B. UChile (estilo U-Campus): tabla blanca, filas con rango de horas, celdas con código-sección, nombre y tipo.
{
  const filas=['08:30 - 10:00','10:15 - 11:45','12:00 - 13:30','14:30 - 16:00','16:15 - 17:45'];
  const cel={'0,0':['MA1101-3','Introducción al Álgebra','Cátedra','Sala B01'],'0,2':['MA1101-3','Introducción al Álgebra','Cátedra','Sala B01'],
    '1,1':['FI1000-2','Introducción a la Física Clásica','Cátedra','Sala G102'],'1,3':['FI1000-2','Introducción a la Física Clásica','Cátedra','Sala G102'],
    '3,4':['MA1101-3','Introducción al Álgebra','Auxiliar','Sala B03'],'2,1':['CC1000-1','Herramientas Computacionales','Laboratorio','Lab. 5']};
  let h='<div class=w><div class=tit>Horario · Semestre Otoño</div><table><tr><th></th>'+['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d=>`<th>${d}</th>`).join('')+'</tr>';
  filas.forEach((f,i)=>{h+=`<tr><td class=h>${f}</td>`+[0,1,2,3,4,5].map(j=>{const x=cel[i+','+j];return `<td>${x?`<div class=b><b>${x[0]}</b><br>${x[1]}<br><i>${x[2]}</i><br>${x[3]}</div>`:''}</td>`;}).join('')+'</tr>';});
  fs.writeFileSync(DIR+'/uchile.html',page(h+'</table></div>',`.w{padding:20px;background:#fff;color:#222}.tit{font-size:20px;margin-bottom:12px}table{border-collapse:collapse}th{font-size:13px;padding:8px;border-bottom:2px solid #ccc;width:150px}td{border:1px solid #e5e5e5;height:92px;vertical-align:top;font-size:12px;padding:4px}.h{width:90px;color:#555;vertical-align:middle;text-align:center}.b{background:#dce9f7;padding:4px;border-radius:3px}i{font-style:normal;color:#336}`));
}
// C. UAI: lista de cursos con nombre, sección y horario por línea.
{
  const ramos=[['Cálculo I','Sección 2',[['Lunes','08:30','09:50','Cátedra','Sala 304'],['Miércoles','08:30','09:50','Cátedra','Sala 304'],['Viernes','10:00','11:20','Ayudantía','Sala 210']]],
    ['Microeconomía','Sección 1',[['Martes','11:30','12:50','Cátedra','Sala 101'],['Jueves','11:30','12:50','Cátedra','Sala 101']]],
    ['Programación','Sección 4',[['Martes','14:30','15:50','Laboratorio','Lab B'],['Jueves','14:30','15:50','Cátedra','Sala 402']]]];
  let h='<div class=w><h2>Mis cursos 2026-2</h2>';
  ramos.forEach(([n,s,cl])=>{h+=`<div class=card><div class=n>${n}</div><div class=s>${s}</div>`+cl.map(c=>`<div class=l>${c[0]} ${c[1]} - ${c[2]} · ${c[3]} · ${c[4]}</div>`).join('')+'</div>';});
  fs.writeFileSync(DIR+'/uai.html',page(h+'</div>',`.w{padding:18px;background:#f4f4f6;width:360px}h2{font-size:20px}.card{background:#fff;border-radius:12px;padding:12px 14px;margin-bottom:12px}.n{font-weight:700;font-size:17px}.s{color:#666;font-size:13px;margin:2px 0 6px}.l{font-size:14px;margin:4px 0}`));
}
// D. UAndes (estilo calendario semanal tipo Banner): horas en punto a la izquierda, bloques con nombre, sigla y horas.
{
  const H0=8,PX=60,top=60;
  const bl=[[0,'08:30','10:20','Cálculo I','MAT1101-1','Clase'],[2,'08:30','10:20','Cálculo I','MAT1101-1','Clase'],
    [1,'10:30','12:20','Fundamentos de Economía','ECO1001-2','Clase'],[3,'14:30','16:20','Fundamentos de Economía','ECO1001-2','Ayudantía'],
    [4,'11:30','13:20','Antropología','FIL1201-1','Clase']];
  const m=t=>{const [a,b]=t.split(':').map(Number);return a*60+b;};
  let h=`<div class=w><div class=hd><span></span>${['Lunes','Martes','Miércoles','Jueves','Viernes'].map(d=>`<span>${d}</span>`).join('')}</div>`;
  for(let i=0;i<=10;i++)h+=`<div class=hr style="top:${top+i*PX}px"><span>${String(H0+i).padStart(2,'0')}:00</span></div>`;
  bl.forEach(([d,a,b,n,s,t])=>{h+=`<div class=ev style="left:${90+d*170}px;top:${top+(m(a)-H0*60)}px;height:${m(b)-m(a)-2}px"><b>${n}</b><br>${s}<br>${a} - ${b}<br>${t}</div>`;});
  fs.writeFileSync(DIR+'/uandes.html',page(h+'</div>',`.w{position:relative;height:740px;width:960px;background:#fff}.hd{display:flex;padding-left:90px;height:40px;align-items:center}.hd span{width:170px;text-align:center;font-weight:600;font-size:14px}.hd span:first-child{display:none}.hr{position:absolute;left:0;right:0;border-top:1px solid #ddd;font-size:12px;color:#666}.hr span{position:relative;top:-8px;left:20px;background:#fff;padding:0 4px}.ev{position:absolute;width:160px;background:#fde3e6;border-left:4px solid #e00034;font-size:12px;padding:4px 6px;box-sizing:border-box;overflow:hidden}`));
}
// E. UNAB: lista tipo Banner "horario detallado" con tablas por curso.
{
  const cursos=[['Química General - QUIM100 - 5',[['Cátedra','08:30 - 09:50','LU MI','Sala A-203'],['Laboratorio','14:00 - 15:20','JU','Lab. C-11']]],
    ['Biología Celular - BIOL110 - 2',[['Cátedra','10:00 - 11:20','MA JU','Sala B-105']]],
    ['Matemática I - FMMP001 - 7',[['Cátedra','11:30 - 12:50','LU MI VI','Sala A-310'],['Ayudantía','16:00 - 17:20','MA','Sala A-112']]]];
  let h='<div class=w><h2>Horario detallado del estudiante</h2>';
  cursos.forEach(([n,cl])=>{h+=`<table><caption>${n}</caption><tr><th>Tipo</th><th>Hora</th><th>Días</th><th>Lugar</th></tr>`+cl.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')+'</table>';});
  fs.writeFileSync(DIR+'/unab.html',page(h+'</div>',`.w{padding:20px;width:760px}h2{font-size:20px}table{border-collapse:collapse;width:100%;margin-bottom:18px;font-size:13px}caption{text-align:left;font-weight:700;padding:6px 0;font-size:15px}th{background:#e6e6e6;text-align:left;padding:5px}td{border-bottom:1px solid #ddd;padding:5px}`));
}
// F. UDP: grilla con abreviaturas de días, horas de inicio a la izquierda y la hora dentro de cada clase.
{
  const filas=['08:30','10:00','11:30','13:00','14:30','16:00'];
  const cel={'0,0':['CIT1000','Programación','08:30-09:50','Sala 201'],'0,2':['CIT1000','Programación','08:30-09:50','Sala 201'],
    '1,1':['CBM1000','Álgebra','10:00-11:20','Sala 305'],'1,3':['CBM1000','Álgebra','10:00-11:20','Sala 305'],'4,4':['CBM1000','Ayudantía Álgebra','14:30-15:50','Sala 101'],
    '2,1':['FIC1001','Taller de Comunicación','11:30-12:50','Sala 110']};
  let h='<div class=w><table><tr><th></th>'+['LUN','MAR','MIE','JUE','VIE'].map(d=>`<th>${d}</th>`).join('')+'</tr>';
  filas.forEach((f,i)=>{h+=`<tr><td class=h>${f}</td>`+[0,1,2,3,4].map(j=>{const x=cel[i+','+j];return `<td>${x?`<div class=b><b>${x[0]}</b><br>${x[1]}<br>${x[2]}<br>${x[3]}</div>`:''}</td>`;}).join('')+'</tr>';});
  fs.writeFileSync(DIR+'/udp.html',page(h+'</table></div>',`.w{padding:16px;background:#fafafa}table{border-collapse:collapse}th{font-size:13px;padding:6px;width:150px;background:#222;color:#fff}td{border:1px solid #ddd;height:84px;vertical-align:top;padding:3px;font-size:12px;background:#fff}.h{width:60px;text-align:center;vertical-align:top;color:#444}.b{background:#fff3c4;padding:4px}`));
}
// G. UDD celular: la misma grilla del A pero en una pantalla de 390 px (lo que suele llegar).
fs.writeFileSync(DIR+'/udd-cel.html',fs.readFileSync(DIR+'/udd.html','utf8').replace('width:140px}','width:58px}').replace(/font-size:14px/,'font-size:10px').replace('.c{background:#fff;color:#1d2a7a;width:140px}','.c{background:#fff;color:#1d2a7a;width:58px}').replace('padding:30px','padding:6px').replace(/border-spacing:10px/,'border-spacing:3px').replace('th{background:#3b4cf0;padding:14px;font-size:15px;','th{background:#3b4cf0;padding:4px;font-size:9px;'));
