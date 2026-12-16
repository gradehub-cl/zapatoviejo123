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
// y no se muestra como oficial. La UAI no está: su tabla vigente no se
// encontró (la de 2022 cambió en 2023). Detalle y fuentes en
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
    bloques:[['08:00','09:20'],['09:30','10:50'],['11:00','12:20'],['12:30','13:50'],
      ['14:00','15:20'],['15:30','16:50'],['17:00','18:20'],['18:30','19:50']].map(([inicio,fin],i)=>({etiqueta:String(i+1),inicio,fin})),
    almuerzo:null,
    fuente:'https://nexointernacional.fen.uchile.cl/wp-content/uploads/2026/05/Course-Catalog-Summary-1.pdf'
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
  }
};
// Qué tabla usa cada universidad. En la U. de Chile (tenant `fen`, todas las
// facultades) depende de la carrera; una carrera sin fuente queda sin tabla y
// el editor sigue con la hora escrita, como siempre.
const BLOQUES_HORARIO_POR_TENANT={
  uc:'uc',udd:'udd',uandes:'uandes',
  fen:{porCarrera:[
    [/^(Ingeniería Comercial|Ingeniería en Información y Control de Gestión|Contador Auditor)/,'uchile-fen'],
    [/FCFM|^Ingeniería Civil|^Geolog|^Geofísica|^Astronom|^Programa Académico de Bachillerato|^(Biología|Química Ambiental|Ingeniería en Biotecnología Molecular|Licenciatura en Ciencias|Pedagogía en Educación Media en (Biología|Matemáticas))|^(Antropología|Psicología|Sociología|Trabajo Social|Pedagogía en Educación (Parvularia|Especial|Física))|^(Licenciatura en (Filosofía|Historia|Lingüística)|Pedagogía en Educación (Básica|Media en Asignaturas)|Estudios Internacionales)|^(Arquitectura|Diseño|Geografía)$/,'uchile']
  ]}
};
