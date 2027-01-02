// Registros Académicos UC: modulación vigente desde 2023-2, página 1.
// https://registrosacademicos.uc.cl/wp-content/uploads/2023/05/Estructura-de-modulacion-horaria-desde-2023-22.pdf
// No se extrapolan módulos para universidades sin fuente verificada.
const MODULOS_HORARIO_POR_TENANT={uc:{
  1:['08:20','09:30'],2:['09:40','10:50'],3:['11:00','12:10'],
  4:['12:20','13:30'],5:['14:50','16:00'],6:['16:10','17:20'],
  7:['17:30','18:40'],8:['18:50','20:00'],9:['20:10','21:20']
}};
const DIAS_HORARIO=[['L','Lunes'],['M','Martes'],['W','Miércoles'],['J','Jueves'],['V','Viernes'],['S','Sábado'],['D','Domingo']];

// ─── BLOQUES HORARIOS DE CADA UNIVERSIDAD (Lucas, 2026-12-16) ───────────────
// Un solo lugar para los bloques (módulos) de clases de cada U, con su fuente.
// Lo usan el editor del horario y el armador (bloquesHorarioDe, en
// horario-clases.js). Aparte de MODULOS_HORARIO_POR_TENANT a propósito:
// esa prende el lector de fotos de la UC y no debe activarse en otras U.
// Solo entra lo que tiene fuente. Lo que falta confirmar lleva `porConfirmar`
// y no se muestra como oficial. La UAI, la UNAB y otras no están: su tabla
// vigente no se encontró (la UAI de 2022 cambió en 2023). Detalle y fuentes en
// docs/bloques-horarios.md.
const BLOQUES_HORARIO={
  uc:{
    nombre:'Módulo UC',
    // Las horas salen de la tabla UC de arriba: no se repiten acá.
    bloques:Object.entries(MODULOS_HORARIO_POR_TENANT.uc).map(([n,[inicio,fin]])=>({etiqueta:n,inicio,fin})),
    almuerzo:['13:30','14:50'],
    fuente:'https://registrosacademicos.uc.cl/wp-content/uploads/2023/05/Estructura-de-modulacion-horaria-desde-2023-22.pdf'
  },
  'uchile-fen':{
    nombre:'Bloque FEN',
    // Desde 2027-1 son 10 de 70 minutos (hasta 2026-2 eran 8 de 80).
    bloques:[['08:00','09:10'],['09:20','10:30'],['10:40','11:50'],['12:00','13:10'],['13:25','14:35'],
      ['14:50','16:00'],['16:15','17:25'],['17:40','18:50'],['19:05','20:15'],['20:30','21:40']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    fuente:'https://mihurario.fen.uchile.cl/'
  },
  // Beauchef, Ciencias, Ciencias Sociales, Filosofía, Arquitectura y
  // Bachillerato: bloques de 90 minutos en el catálogo de U-Campus (2026).
  uchile:{
    nombre:'Bloque U. de Chile',
    bloques:[['08:30','10:00'],['10:15','11:45'],['12:00','13:30'],['14:30','16:00'],
      ['16:15','17:45'],['18:00','19:30'],['19:45','21:15']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:['13:30','14:30'],
    fuente:'https://ucampus.uchile.cl/m/fcfm_catalogo/?semestre=20261&depto=5'
  },
  udd:{
    nombre:'Módulo UDD',
    bloques:[['08:30','09:40'],['09:50','11:00'],['11:10','12:20'],['12:30','13:40'],['13:50','15:00'],
      ['15:10','16:20'],['16:30','17:40'],['17:50','19:00'],['19:10','20:20']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    fuente:'https://ingenieria.udd.cl/files/2026/01/horarios-alumnos-nuevos-scl-2026.pdf'
  },
  // El manual oficial dice «módulos de 50 minutos»; las horas a la media salen
  // de datos de Banner que publicaron estudiantes. Falta un pantallazo de
  // miUANDES para darlas por oficiales.
  uandes:{
    nombre:'Módulo UAndes',
    bloques:Array.from({length:13},(_,i)=>{const h=8+i,dos=n=>String(n).padStart(2,'0');return {etiqueta:String(i+1),inicio:`${dos(h)}:30`,fin:`${dos(h+1)}:20`};}),
    almuerzo:null,
    porConfirmar:true,
    fuente:'https://www.uandes.cl/wp-content/uploads/2026/02/%E2%AD%90-Manual-Insercion-Academica-Universitaria.pdf'
  },
  // Guía del Estudiante UDP 2026, «Módulos de horarios de clases» (p. 59):
  // 10 módulos de 1 hora 20 minutos. Derecho y Medicina tienen calendario
  // propio, pero la guía no les da otros módulos.
  udp:{
    nombre:'Módulo UDP',
    bloques:[['08:30','09:50'],['10:00','11:20'],['11:30','12:50'],['13:00','14:20'],['14:30','15:50'],
      ['16:00','17:20'],['17:25','18:45'],['18:50','20:10'],['20:15','21:35'],['21:40','23:00']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    fuente:'https://estudiantes.udp.cl/cms/wp-content/uploads/2026/03/GUIA-DEL-ESTUDIANTE-UDP-2026.pdf.pdf'
  },
  // Resolución USACH 6414 de 2022 (vigente desde 2022-2): 9 módulos de 80
  // minutos, almuerzo entre el 3 y el 4. Los horarios 2024 de Derecho y
  // Periodismo usan los mismos.
  usach:{
    nombre:'Módulo USACH',
    bloques:[['08:15','09:35'],['09:50','11:10'],['11:25','12:45'],['13:45','15:05'],['15:20','16:40'],
      ['16:55','18:15'],['18:45','20:05'],['20:05','21:25'],['21:25','22:45']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:['12:45','13:45'],
    fuente:'https://www.transparenciaactiva.usach.cl/sites/default/files/paginas/6414-2022.pdf'
  },
  // USM: bloques dobles «1-2», «3-4»… de 70 minutos, almuerzo 13:40–14:40
  // (programa PINVU 2026 en usm.cl: 1-2 08:15–09:25, 3-4 09:40, 5-6 11:05,
  // 7-8 hasta 13:40, 9-12 14:40–17:15). 13-14 y 15-16 siguen el mismo paso de
  // 15 minutos; el programa los nombra (11-16) sin dar sus horas: por confirmar.
  usm:{
    nombre:'Bloque USM',
    bloques:[['08:15','09:25'],['09:40','10:50'],['11:05','12:15'],['12:30','13:40'],['14:40','15:50'],
      ['16:05','17:15'],['17:30','18:40'],['18:55','20:05']].map(([inicio,fin],i)=>({etiqueta:String(i+1),rotulo:`${2*i+1}-${2*i+2}`,inicio,fin})),
    almuerzo:['13:40','14:40'],
    porConfirmar:true,
    fuente:'https://usm.cl/pinvu/'
  },
  // UCSC, Reglas de programación de la docencia 2026-2: módulos de 50 minutos
  // con 10 de recreo, del 1 (08:10) al 15 (22:10–23:00). La colación es un
  // módulo libre que cada carrera elige: no hay almuerzo fijo.
  ucsc:{
    nombre:'Módulo UCSC',
    bloques:Array.from({length:15},(_,i)=>{const h=8+i,dos=n=>String(n).padStart(2,'0');return {etiqueta:String(i+1),inicio:`${dos(h)}:10`,fin:`${dos(h+1)}:00`};}),
    almuerzo:null,
    fuente:'https://direcciones.ucsc.cl/content/uploads/sites/11/2026/05/05_Reglas_de_programacion_docencia_2026-2.pdf'
  },
  // PUCV 2027-1, distribución nueva por las obras de avenida España: bloques
  // de 70 minutos con 10 de recreo, de 08:50 a 22:50, pausa 14:00–15:00. La
  // nota de prensa no trae la tabla: las horas salen de esas reglas (cuadran
  // justo). Por confirmar con la PUCV, y revisar en 2027-2.
  pucv:{
    nombre:'Bloque PUCV',
    bloques:[['08:50','10:00'],['10:10','11:20'],['11:30','12:40'],['12:50','14:00'],['15:00','16:10'],
      ['16:20','17:30'],['17:40','18:50'],['19:00','20:10'],['20:20','21:30'],['21:40','22:50']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:['14:00','15:00'],
    porConfirmar:true,
    fuente:'https://g5noticias.cl/2026/12/04/pucv-establece-nueva-distribucion-horaria-para-primer-semestre-de-2027-ante-arreglos-en-avenida-espana/'
  },
  // UdeC: 13 bloques de 45 minutos que parten a los 15 de cada hora. Derecho
  // 1-2026 da inicio y término del 1 al 11, y la grilla de Docencia (Enfermería
  // y Tecnología Médica) los inicios del I al XIII. La agenda 2026 confirma que
  // la hora docente dura 45 minutos.
  udec:{
    nombre:'Bloque UdeC',
    bloques:Array.from({length:13},(_,i)=>{const h=8+i,dos=n=>String(n).padStart(2,'0');return {etiqueta:String(i+1),inicio:`${dos(h)}:15`,fin:`${dos(h+1)}:00`};}),
    almuerzo:null,
    fuente:'https://jur.udec.cl/sites/default/files/(13.03.2026)%20Horario%20de%20clases%201-2026.pdf'
  },
  // U. Alberto Hurtado: 8 módulos de 80 minutos. Iguales en Psicología (2.º sem.
  // 2025), Contador Auditor (2024) y Derecho (2.º sem. 2026).
  uah:{
    nombre:'Módulo UAH',
    bloques:[['08:30','09:50'],['10:00','11:20'],['11:30','12:50'],['13:00','14:20'],['14:30','15:50'],['16:00','17:20'],['17:30','18:50'],['19:00','20:20']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    fuente:'https://psicologia.uahurtado.cl/wp-content/uploads/2025/07/Horario-2o-sem-2025-V.-L28.07.pdf'
  },
  // U. de Los Lagos: el sistema de horarios de salas muestra los mismos 17
  // bloques en Osorno y en Puerto Montt (visto el 2027-01-02). El 6 dura una
  // hora; los demás, 45 minutos.
  ulagos:{
    nombre:'Bloque ULagos',
    bloques:[['08:30','09:15'],['09:30','10:15'],['10:30','11:15'],['11:30','12:15'],['12:30','13:15'],['13:15','14:15'],['14:15','15:00'],['15:15','16:00'],['16:15','17:00'],['17:15','18:00'],['18:15','19:00'],['19:00','19:45'],['19:45','20:30'],['20:40','21:25'],['21:25','22:10'],['22:15','23:00'],['23:00','23:45']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    fuente:'https://horarios.ulagos.cl/Global/recurso.php?recurso=01027%3AF105&sede=1027'
  },
  // UCM: 12 módulos de una hora. Son de las escuelas de Ingeniería Civil
  // Informática (otoño 2025) y Electrónica (2026): por confirmar en las demás.
  ucm:{
    nombre:'Módulo UCM',
    bloques:[['08:30','09:30'],['09:35','10:35'],['10:50','11:50'],['11:55','12:55'],['13:10','14:10'],['14:30','15:30'],['15:35','16:35'],['16:50','17:50'],['17:55','18:55'],['19:10','20:10'],['20:15','21:15'],['21:20','22:20']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    porConfirmar:true,
    fuente:'https://www.eice.ucm.cl/wp-content/uploads/2025/12/5.pdf'
  },
  // UFRO: 10 períodos de una hora. Salen de los horarios de electivos (2024-2) y
  // de inglés (2025-2), que mezclan todas las carreras; entre 13:00 y 14:30 no
  // hay clases en ninguno de los dos.
  ufro:{
    nombre:'Período UFRO',
    bloques:[['08:30','09:30'],['09:40','10:40'],['10:50','11:50'],['12:00','13:00'],['14:30','15:30'],['15:40','16:40'],['16:50','17:50'],['18:00','19:00'],['19:10','20:10'],['20:20','21:20']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:['13:00','14:30'],
    fuente:'https://extranet.ufro.cl/infoinscripcion/horarios/efg20242.pdf'
  },
  // U. Autónoma, horarios del tercer trimestre 2026 (Talca, Temuco y
  // Providencia): 7 bloques de 80 minutos en el día y 4 de 40 en la tarde, que
  // son los de las carreras vespertinas. Por confirmar en el semestre diurno.
  uautonoma:{
    nombre:'Bloque U. Autónoma',
    bloques:[['08:00','09:20'],['09:30','10:50'],['11:00','12:20'],['12:30','13:50'],['14:00','15:20'],['15:30','16:50'],['17:00','18:20'],['19:05','19:45'],['19:50','20:30'],['20:35','21:15'],['21:20','22:00']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    porConfirmar:true,
    fuente:'https://www.uautonoma.cl/content/uploads/2026/09/HORARIOS-202633-TA.pdf'
  },
  // U. de Valparaíso, Escuela de Ingeniería Informática (2025 y 2026): 6
  // bloques de 90 minutos. Solo esa carrera: no hay muestra de las otras.
  'uv-informatica':{
    nombre:'Bloque UV',
    bloques:[['08:30','10:00'],['10:15','11:45'],['12:00','13:30'],['14:30','16:00'],['16:15','17:45'],['18:00','19:30']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:['13:30','14:30'],
    fuente:'https://informatica.uv.cl/images/contenido/pregrado/mallas_actuales/2026/Horario-Malla-5125_2026_1-Plan-Comun.pdf'
  }
};
// Qué tabla usa cada universidad. En la U. de Chile (tenant `fen`, todas las
// facultades) depende de la carrera; una carrera sin fuente queda sin tabla y
// el editor sigue con la hora escrita, como siempre.
const BLOQUES_HORARIO_POR_TENANT={
  uc:'uc',udd:'udd',uandes:'uandes',udp:'udp',usach:'usach',usm:'usm',ucsc:'ucsc',pucv:'pucv',
  udec:'udec',uah:'uah',ula:'ulagos',ucm:'ucm',ufro:'ufro',uautonoma:'uautonoma',
  uv:{porCarrera:[[/^UV-INGENIERIA-(CIVIL-)?INFORMATICA$|^Ingeniería (Civil |en )Informática/,'uv-informatica']]},
  fen:{porCarrera:[
    // `carrera` guarda la clave de la malla (IC, UCH-CA-2026); el nombre queda por si acaso.
    [/^(IC|IICG|CA|UCH-CA-\d{4})$|^(Ingeniería Comercial|Ingeniería en Información y Control de Gestión|Contador Auditor)/,'uchile-fen'],
    [/FCFM|^Ingeniería Civil|^Geolog|^Geofísica|^Astronom|^Programa Académico de Bachillerato|^(Biología|Química Ambiental|Ingeniería en Biotecnología Molecular|Licenciatura en Ciencias|Pedagogía en Educación Media en (Biología|Matemáticas))|^(Antropología|Psicología|Sociología|Trabajo Social|Pedagogía en Educación (Parvularia|Especial|Física))|^(Licenciatura en (Filosofía|Historia|Lingüística)|Pedagogía en Educación (Básica|Media en Asignaturas)|Estudios Internacionales)|^(Arquitectura|Diseño|Geografía)$/,'uchile']
  ]}
};
