// Calendarios académicos oficiales que ya publicó cada universidad. Solo se
// copian fechas de la fuente citada: si una U no ha publicado su año, no va.
// Fechas en AAAA-MM-DD (hora de Chile). `hasta` es inclusivo.
// UChile/FEN y UAI aún no publican el primer semestre 2027 (revisado 14-12-2026).
// Feriados nacionales de Chile (2026-12-21): ese día no hay clases, así que el
// horario semanal no las muestra ni las avisa (widget, avisos, «quién está
// libre» en grupos). Una clase que la persona movió a ese día sí sale. Solo
// los nacionales: los regionales (7-jun Arica, 20-ago Chillán) no aplican a
// todos. Fuente: calendario 2027 publicado por 24horas.cl (18-11-2026) y
// pauta.cl (18-12-2026), que citan la Ley 20.983 para el 17-sep. Agregar el
// año siguiente cuando se publique; un año sin datos se comporta como antes.
const FERIADOS_CHILE={
  '2026-12-25':'Navidad',
  '2027-01-01':'Año Nuevo',
  '2027-03-26':'Viernes Santo',
  '2027-03-27':'Sábado Santo',
  '2027-05-01':'Día del Trabajo',
  '2027-05-21':'Día de las Glorias Navales',
  '2027-06-21':'Día de los Pueblos Indígenas',
  '2027-06-28':'San Pedro y San Pablo',
  '2027-07-16':'Virgen del Carmen',
  '2027-08-15':'Asunción de la Virgen',
  '2027-09-17':'Feriado de Fiestas Patrias',
  '2027-09-18':'Fiestas Patrias',
  '2027-09-19':'Día de las Glorias del Ejército',
  '2027-10-11':'Encuentro de Dos Mundos',
  '2027-10-31':'Día de las Iglesias Evangélicas',
  '2027-11-01':'Día de Todos los Santos',
  '2027-12-08':'Inmaculada Concepción',
  '2027-12-25':'Navidad'
};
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
// Cuándo termina de verdad cada semestre, la inscripción de ramos y el verano
// (2026-12-26). Los usa momento-semestre.js. `clases` es el último día de clases y
// `fin` el último del período, con exámenes incluidos. Solo fechas publicadas:
// - UC: calendarios 2026 (act. 24-08-2026) y 2027 de registrosacademicos.uc.cl.
// - UAndes: uandes.cl/estudiantes/informacion-academica/calendario-academico.
//   Publica cuándo parte la toma, no cuándo cierra: sin `tomas`.
// - UDD: calendarios 2026 de Santiago y Concepción (mismas fechas) y 2027 de Santiago.
// La U. de Chile cambia por facultad y el de la UAI no se lee con certeza: quedan
// con la regla general.
const PERIODOS_OFICIALES={
  uc:{
    semestres:{'2026-2':{clases:'2026-11-27',fin:'2026-12-16'},'2027-1':{fin:'2027-07-13'},'2027-2':{fin:'2027-12-15'}},
    // Etapas de pregrado (Registros Académicos, «Grupos y fechas de inscripción»):
    // cada estudiante tiene una ventana en cada una. Son dos tomas y tres reajustes.
    tomas:[{desde:'2027-01-04',hasta:'2027-01-18',etapas:[
      {nombre:'Primera toma',desde:'2027-01-04',hasta:'2027-01-05'},{nombre:'Segunda toma',desde:'2027-01-06',hasta:'2027-01-07'},
      {nombre:'Primer reajuste',desde:'2027-01-12',hasta:'2027-01-13'},{nombre:'Segundo reajuste',desde:'2027-01-15',hasta:'2027-01-15'},
      {nombre:'Último reajuste',desde:'2027-01-18',hasta:'2027-01-18'}]},{desde:'2027-07-21',hasta:'2027-07-31'}],
    verano:{desde:'2026-12-21',hasta:'2027-01-29'}
  },
  uandes:{
    semestres:{'2026-2':{fin:'2026-12-04'},'2027-1':{clases:'2027-06-25',fin:'2027-07-09'},'2027-2':{clases:'2027-11-19',fin:'2027-12-03'}}
  },
  udd:{
    semestres:{'2026-2':{clases:'2026-11-24',fin:'2026-12-07'},'2027-1':{clases:'2027-06-26',fin:'2027-07-10'},'2027-2':{clases:'2027-11-27',fin:'2027-12-11'}},
    verano:{desde:'2026-12-28',hasta:'2027-01-28'}
  }
};
