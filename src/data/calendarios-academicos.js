// Calendarios académicos oficiales que ya publicó cada universidad. Solo se
// copian fechas de la fuente citada: si una U no ha publicado su año, no va.
// Fechas en AAAA-MM-DD (hora de Chile). `hasta` es inclusivo.
// UChile/FEN y UAI aún no publican el primer semestre 2027 (revisado 14-12-2026).
const CALENDARIOS_ACADEMICOS={
  uc:{
    anio:2027,
    fuente:{nombre:'Calendario académico UC 2027',url:'https://registrosacademicos.uc.cl/wp-content/uploads/2025/12/Calendario-de-Actividades-Academicas-y-Estudiantiles-2027.pdf'},
    hitos:[
      {desde:'2027-01-04',texto:'Empieza el TAV'},
      {desde:'2027-03-01',hasta:'2027-03-02',texto:'Bienvenida a estudiantes nuevos'},
      {desde:'2027-03-03',texto:'Empiezan las clases del primer semestre'},
      {desde:'2027-03-25',texto:'Jueves Santo: actividades suspendidas'},
      {desde:'2027-05-17',hasta:'2027-05-22',texto:'Receso de docencia (sin evaluaciones hasta el 24)'},
      {desde:'2027-06-04',texto:'Día de la Universidad: suspendido desde las 13:30'},
      {desde:'2027-06-29',hasta:'2027-07-09',texto:'Período de evaluaciones finales'},
      {desde:'2027-07-13',texto:'Termina el primer semestre'},
      {desde:'2027-07-21',hasta:'2027-07-31',texto:'Inscripción de cursos del segundo semestre'},
      {desde:'2027-08-04',texto:'Empiezan las clases del segundo semestre'},
      {desde:'2027-09-13',hasta:'2027-09-19',texto:'Receso de docencia (sin evaluaciones hasta el 20)'},
      {desde:'2027-11-29',hasta:'2027-12-13',texto:'Período de evaluaciones finales'},
      {desde:'2027-12-15',texto:'Termina el segundo semestre'}
    ]
  },
  uandes:{
    anio:2027,
    fuente:{nombre:'Calendario académico UAndes',url:'https://www.uandes.cl/estudiantes/informacion-academica/calendario-academico/'},
    hitos:[
      {desde:'2027-03-02',texto:'Bienvenida y clases para alumnos nuevos'},
      {desde:'2027-03-04',texto:'Empiezan las clases de alumnos antiguos'},
      {desde:'2027-06-25',texto:'Terminan las clases del primer semestre'},
      {desde:'2027-06-29',hasta:'2027-07-09',texto:'Exámenes del primer semestre'},
      {desde:'2027-07-12',hasta:'2027-07-30',texto:'Vacaciones de invierno'},
      {desde:'2027-07-19',texto:'Toma de ramos del segundo semestre'},
      {desde:'2027-08-02',texto:'Empiezan las clases del segundo semestre'},
      {desde:'2027-11-19',texto:'Terminan las clases del segundo semestre'},
      {desde:'2027-11-22',hasta:'2027-12-03',texto:'Exámenes del segundo semestre'}
    ]
  },
  udd:{
    anio:2027,
    sede:'Santiago',
    fuente:{nombre:'Calendario UDD Santiago 2027',url:'https://alumnos-scl.udd.cl/files/2026/11/calendario-2027-scl.pdf'},
    hitos:[
      {desde:'2027-01-04',hasta:'2027-01-28',texto:'Semestre de verano'},
      {desde:'2027-02-25',hasta:'2027-02-26',texto:'Inicio de actividades para alumnos nuevos'},
      {desde:'2027-03-01',texto:'Empiezan las clases de alumnos antiguos'},
      {desde:'2027-03-08',texto:'Empiezan tracks, extradisciplinarios e inglés'},
      {desde:'2027-03-15',hasta:'2027-03-20',texto:'Semana UDD (algunas clases suspendidas)'},
      {desde:'2027-06-26',texto:'Terminan las clases del primer semestre'},
      {desde:'2027-06-29',hasta:'2027-07-10',texto:'Exámenes del primer semestre'},
      {desde:'2027-07-12',hasta:'2027-07-31',texto:'Receso de invierno'},
      {desde:'2027-08-02',texto:'Empiezan las clases del segundo semestre'},
      {desde:'2027-09-11',hasta:'2027-09-16',texto:'Fiestas Patrias: clases suspendidas'},
      {desde:'2027-11-27',texto:'Terminan las clases del segundo semestre'},
      {desde:'2027-11-29',hasta:'2027-12-11',texto:'Exámenes del segundo semestre'}
    ]
  }
};
