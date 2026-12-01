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

// ─── Siglas, por plan ────────────────────────────────────────────────────────
// Van por malla y no en una tabla de toda la UDP porque los dos planes
// comparten nombres con códigos distintos: «Química» es CBQ1100 en 2026 y
// CBQ1000 en 2020. Una tabla por nombre le pondría a la mitad de los ramos la
// sigla del otro plan, y esa sigla queda guardada en el ramo.
//
// Salen de programas.tsv (docs/investigacion/programas-universidades/udp/):
// el código que la página de asignaturas da a cada programa, escrito sin guion,
// cuando el PDF del programa dice lo mismo o no imprime código. Donde los dos
// no coinciden el ramo queda SIN sigla, en vez de elegir uno: en 2020, Redes de
// Datos, Electricidad y Magnetismo, Inglés I y II, Introducción a la Economía y
// Proyecto en TICs II. Inglés General I, II y III (2026) no tienen programa
// publicado. Solo siglas: los créditos (SCT) cambiarían el promedio general y
// van aparte.
var SIGLAS_UDP_EXTRA={};
SIGLAS_UDP_EXTRA['UDP-EIT-2026']={
  'Introducción al Álgebra':'CBM1100', 'Introducción al Cálculo':'CBM1101', 'Química':'CBQ1100',
  'Programación':'CIT1100', 'Introducción a la Ingeniería':'FIC1100', 'Álgebra Lineal':'CBM1102',
  'Cálculo Diferencial e Integral':'CBM1103', 'Mecánica':'CBF1100', 'Programación Avanzada':'CIT1110',
  'Ecuaciones Diferenciales':'CBM1105', 'Cálculo en Varias Variables':'CBM1106', 'Calor y Ondas':'CBF1101',
  'Estructuras de Datos y Algoritmos':'CIT2306', 'Redes de Datos':'CIT2414', 'Probabilidades y Estadísticas':'CIT2504',
  'Electrónica y Electrotecnia':'CIT2407', 'Electromagnetismo y Física Moderna':'CBF1102', 'Bases de Datos':'CIT2307',
  'Desarrollo Web y Móvil':'CIT2308', 'Optimización':'CIT1410', 'Taller de Redes y Servicios':'CIT2408',
  'Proyecto en TICs I':'CIT2505', 'Big Data':'CIT2309', 'Gestión Organizacional':'CIT2506',
  'Arquitectura y Organización de Computadores':'CIT2409', 'Señales y Sistemas':'CIT2410', 'Sistemas Operativos':'CIT2310',
  'Introducción a la Economía':'EII1300', 'Inteligencia Artificial':'CIT2313', 'Fundamentos de Ingeniería y Arquitectura de Software':'CIT2312',
  'Comunicaciones Digitales':'CIT2411', 'Sistemas Distribuidos':'CIT2311', 'Inteligencia Artificial Avanzada':'CIT2314',
  'Tecnologías Inalámbricas':'CIT2412', 'Criptografía y Seguridad en Redes':'CIT2413', 'Evaluación de Proyectos TICs':'CIT2507',
  'Redes Avanzadas y Seguridad de la Información':'CIT3600', 'Desarrollo Ágil y QA':'CIT3610', 'Data Science':'CIT3620',
  'Proyecto en TICs II':'CIT3621',
};
SIGLAS_UDP_EXTRA['UDP-EIT-2020']={
  'Álgebra y Geometría':'CBM1000', 'Cálculo I':'CBM1001', 'Química':'CBQ1000',
  'Programación':'CIT1000', 'Comunicación para la Ingeniería':'FIC1000', 'Álgebra Lineal':'CBM1002',
  'Cálculo II':'CBM1003', 'Mecánica':'CBF1000', 'Programación Avanzada':'CIT1010',
  'Ecuaciones Diferenciales':'CBM1005', 'Cálculo III':'CBM1006', 'Calor y Ondas':'CBF1001',
  'Estructuras de Datos y Algoritmos':'CIT2006', 'Probabilidades y Estadísticas':'CIT2204', 'Electrónica y Electrotecnia':'CIT2107',
  'Bases de Datos':'CIT2007', 'Desarrollo Web y Móvil':'CIT2008', 'Optimización':'CII2750',
  'Taller de Redes y Servicios':'CIT2108', 'Proyecto en TICs I':'CIT2205', 'Bases de Datos Avanzadas':'CIT2009',
  'Contabilidad y Costos':'CII1000', 'Arquitectura y Organización de Computadores':'CIT2109', 'Señales y Sistemas':'CIT2110',
  'Sistemas Operativos':'CIT2010', 'Inglés III':'CIG1014', 'Gestión Organizacional':'CIT2206',
  'Sistemas Distribuidos':'CIT2011', 'Comunicaciones Digitales':'CIT2111', 'Ingeniería de Software':'CIT2012',
  'Tecnologías Inalámbricas':'CIT2112', 'Criptografía y Seguridad en Redes':'CIT2113', 'Inteligencia Artificial':'CIT2013',
  'Evaluación de Proyectos TIC':'CIT2207', 'Arquitecturas Emergentes':'CIT3100', 'Arquitectura de Software':'CIT3000',
  'Data Science':'CIT3202',
};
