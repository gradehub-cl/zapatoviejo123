// Mallas curriculares UDP, una por carrera y plan. Se carga BAJO DEMANDA igual
// que las de las otras universidades: solo le sirve a quien estudia en la
// Universidad Diego Portales.
//
// Hoy trae una carrera, Ingeniería Civil en Informática y Telecomunicaciones,
// que es la única cuya escuela publica el plan ramo por ramo con el programa de
// cada uno (eit.udp.cl/asignaturas, leído el 2026-11-28). Va en sus dos planes
// con estudiantes: la malla 2026 y la malla 2020. Las demás carreras de la UDP
// se declaran por su nombre y los ramos se agregan a mano.
//
// El semestre sale de la lista por semestre de esa página y del folleto de cada
// malla (2026: «información actualizada en noviembre 2025»; 2020: «actualizada a
// octubre del 2021»). Coinciden casillero por casillero. El nombre es el del
// programa de cada ramo. Solo SUGIERE los ramos del semestre: el estudiante
// confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no
// nombran un curso —Curso de Formación General y Electivo Profesional— y los
// hitos que no llevan nota: las pasantías laborales (se califican «Aprobada» o
// «Rechazada»), las prácticas profesionales y la actividad de titulación. Por
// eso no hay 11° semestre.
//
// Lo que NO es transcripción literal: los nombres van con mayúsculas como en
// el folleto (los programas escriben «Bases de datos»). «Inglés General I, II y
// III» de la malla 2026 salen solo del folleto: la página no enlaza su programa.
//
// Fuentes, SHA-256 y lo pendiente: docs/mallas-udp.md.
var MALLAS_UDP_EXTRA={};

// ─── Escuela de Informática y Telecomunicaciones ─────────────────────────────
MALLAS_UDP_EXTRA['UDP-EIT-2026']={
  1:['Introducción al Álgebra','Introducción al Cálculo','Química','Programación','Introducción a la Ingeniería'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Mecánica','Programación Avanzada'],
  3:['Ecuaciones Diferenciales','Cálculo en Varias Variables','Calor y Ondas','Estructuras de Datos y Algoritmos','Redes de Datos'],
  4:['Probabilidades y Estadísticas','Electrónica y Electrotecnia','Electromagnetismo y Física Moderna','Bases de Datos','Desarrollo Web y Móvil','Inglés General I'],
  5:['Optimización','Taller de Redes y Servicios','Proyecto en TICs I','Big Data','Inglés General II'],
  6:['Gestión Organizacional','Arquitectura y Organización de Computadores','Señales y Sistemas','Sistemas Operativos','Introducción a la Economía','Inglés General III'],
  7:['Inteligencia Artificial','Fundamentos de Ingeniería y Arquitectura de Software','Comunicaciones Digitales','Sistemas Distribuidos'],
  8:['Inteligencia Artificial Avanzada','Tecnologías Inalámbricas','Criptografía y Seguridad en Redes','Evaluación de Proyectos TICs'],
  9:['Redes Avanzadas y Seguridad de la Información','Desarrollo Ágil y QA','Data Science'],
  10:['Proyecto en TICs II'],
};
MALLAS_UDP_EXTRA['UDP-EIT-2020']={
  1:['Álgebra y Geometría','Cálculo I','Química','Programación','Comunicación para la Ingeniería'],
  2:['Álgebra Lineal','Cálculo II','Mecánica','Programación Avanzada'],
  3:['Ecuaciones Diferenciales','Cálculo III','Calor y Ondas','Estructuras de Datos y Algoritmos','Redes de Datos'],
  4:['Probabilidades y Estadísticas','Electrónica y Electrotecnia','Electricidad y Magnetismo','Bases de Datos','Desarrollo Web y Móvil','Inglés I'],
  5:['Optimización','Taller de Redes y Servicios','Proyecto en TICs I','Bases de Datos Avanzadas','Inglés II'],
  6:['Contabilidad y Costos','Arquitectura y Organización de Computadores','Señales y Sistemas','Sistemas Operativos','Inglés III'],
  7:['Gestión Organizacional','Sistemas Distribuidos','Comunicaciones Digitales','Ingeniería de Software'],
  8:['Introducción a la Economía','Tecnologías Inalámbricas','Criptografía y Seguridad en Redes','Inteligencia Artificial','Evaluación de Proyectos TIC'],
  9:['Arquitecturas Emergentes','Arquitectura de Software','Data Science'],
  10:['Proyecto en TICs II'],
};
