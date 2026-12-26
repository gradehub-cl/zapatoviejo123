// Mallas curriculares UCN, una por carrera. Se carga BAJO DEMANDA igual que
// mallas-uc.js, mallas-uai.js, mallas-uandes.js y mallas-udd.js: solo le sirve a
// quien estudia en la Universidad Católica del Norte.
//
// Hoy trae las tres carreras de la Escuela de Ingeniería en Coquimbo, que es la
// única unidad de la UCN que publica sus mallas y los programas de cada ramo en
// un listado abierto (losvilos.ucn.cl/InstructivosEscuelaIngenieria, carpeta
// «E. Mallas y programas de estudios», leído el 2026-11-27). Las demás carreras
// de la UCN se declaran escribiendo el nombre y agregando los ramos a mano.
//
// De dónde sale cada cosa:
//   · EL SEMESTRE, del folleto «Malla … 2024» de cada carrera. La malla viene
//     como imagen: se dibujó la página y se leyó casillero por casillero.
//   · EL NOMBRE, del título del programa de cada ramo, que el folleto abrevia
//     («Admin. de la Producción I», «Proyecto Form. y Ev. de Proyecto de
//     Inversión»). Los 154 programas se leyeron y se contrastaron con el folleto.
// Solo SUGIEREN los ramos del semestre: el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no
// nombran un curso —Electivo Profesional, Electivo Ciencias de la Ingeniería,
// Formación General Electiva— y la Práctica Profesional, que el folleto dibuja
// fuera de los semestres. Por eso Ingeniería Civil Industrial no tiene 9°: ese
// semestre son seis electivos.
//
// Lo que NO es transcripción literal, y por qué:
//   · Los ramos de formación general son los mismos en las tres carreras, pero
//     cada documento los escribe distinto («Diálogo, Fe - Cultura», «Diálogo,
//     fe, y cultura», «Inglés 1», «Inglés I»). Van con un solo nombre.
//   · Los PDF de programas de Computación e Informática traen los nombres sin
//     espacios («ÁlgebraI»); se usó el nombre del archivo, que sí los trae.
//   · «Ingeniería y Desarrollo Sustentable» (Computación) e «Ingeniería y
//     Desarrollo Sostenible» (Industrial) quedan como los escribe cada carrera.
//
// Donde el folleto y el programa no coinciden en el semestre, manda el folleto.
// Son cinco casos, todos de formación general, y están en docs/mallas-ucn.md
// junto con las fuentes.
var MALLAS_UCN_EXTRA={};

// ─── Escuela de Ingeniería, Coquimbo ─────────────────────────────────────────
MALLAS_UCN_EXTRA['UCN-COQ-ICCI']={
  1:['Introducción a la Física','Cálculo I','Álgebra I','Identidad, Universidad, Equidad y Género','Inglés I','Comunicación Efectiva I','Proyecto Introducción a la Ingeniería'],
  2:['Mecánica','Cálculo II','Álgebra II','Programación','Diálogo, Fe y Cultura','Inglés II'],
  3:['Ecuaciones Diferenciales','Cálculo III','Química General','Programación Orientada a Objetos','Técnicas y Metodologías de Programación Avanzada','Comunicación Efectiva II'],
  4:['Electromagnetismo','Estadística','Ingeniería y Desarrollo Sustentable','Emprendimiento','Estructuras de Datos','Proyecto Diseño e Innovación'],
  5:['Electrotecnia','Introducción a Data Science','Diseño de Sistemas Digitales','Bases de Datos','Proyecto Integrador Programación Avanzada'],
  6:['Arquitectura y Organización de Computadores','Fundamentos de la Computación','Introducción al Desarrollo Web/Móvil','Ingeniería de Software','Proyecto Integrador Software'],
  7:['Sistemas de Información I','Lenguajes de Programación','Diseño y Análisis de Algoritmos','Sistemas Operativos','Diálogo, Fe y Ciencia','Proyecto Integrador Plataformas'],
  8:['Sistemas de Información II','Gestión de Proyectos TI','Arquitectura de Sistemas','Redes de Computadores','Ética y Moral Profesional','Proyecto Integrador Gestión TI'],
  9:['Evaluación de Proyectos TI'],
  10:['Capstone Project'],
};
MALLAS_UCN_EXTRA['UCN-COQ-ICI']={
  1:['Introducción a la Física','Cálculo I','Álgebra I','Identidad, Universidad, Equidad y Género','Inglés I','Comunicación Efectiva I','Proyecto Introducción a la Ingeniería'],
  2:['Mecánica','Cálculo II','Álgebra II','Química General','Diálogo, Fe y Cultura','Inglés II'],
  3:['Ecuaciones Diferenciales','Cálculo III','Estadística','Programación','Proyecto Diseño e Innovación'],
  4:['Electromagnetismo','Administración de la Producción I','Estadística Aplicada','Termodinámica','Economía','Comunicación Efectiva II'],
  5:['Investigación Operativa I','Ciencia de Datos','Contabilidad de Dirección','Proyecto Sistemas Productivos'],
  6:['Emprendimiento','Investigación Operativa II','Administración de la Producción II','Ingeniería Económica','Diálogo, Fe y Ciencia','Proyecto Calidad'],
  7:['Ingeniería y Desarrollo Sostenible','Simulación','Tecnologías de Información','Cadena de Suministro','Ética y Moral Profesional','Proyecto Formulación y Evaluación de Proyectos'],
  8:['Planificación Estratégica','Gestión de Capital Humano','Organización Digital','Gestión de Activos','Proyecto Cadena de Suministro'],
  10:['Capstone Project Ingeniería Industrial'],
};
MALLAS_UCN_EXTRA['UCN-COQ-ITI']={
  1:['Cálculo I','Física I','Álgebra I','Identidad, Universidad, Equidad y Género','Inglés I','Proyecto Introducción a la Ingeniería'],
  2:['Cálculo II','Física II','Álgebra II','Programación','Comunicación Efectiva I','Inglés II'],
  3:['Estadística','Química General','Electrotecnia','Programación Orientada a Objetos','Diálogo, Fe y Cultura','Proyecto Programación Avanzada'],
  4:['Ciencia de Datos','Arquitectura y Organización de Computadores','Estructuras de Datos','Comunicación Efectiva II','Diálogo, Fe y Ciencia','Proyecto Sistemas Digitales'],
  5:['Fundamentos de Ciencias de la Computación','Sistemas Operativos','Ingeniería de Software','Bases de Datos','Proyecto IoT'],
  6:['Sistemas de Información','Redes de Computadores I','Desarrollo Soluciones Web/Móvil','Creatividad e Innovación Digital','Proyecto Desarrollo Ágil'],
  7:['Ingeniería de Datos y Big Data','Redes de Computadores II','Gestión de Proyectos TI','Emprendimiento','Ética y Moral Profesional','Proyecto Desarrollo Ágil Escalado'],
  8:['Capstone Project'],
};

// ─── Siglas, por carrera ─────────────────────────────────────────────────────
// Salen del campo «Código» del encabezado de cada programa, en la carpeta de
// ESA carrera (losvilos.ucn.cl/InstructivosEscuelaIngenieria, «E. Mallas y
// programas de estudios / Programas»), vueltos a bajar y leídos el 2026-12-25.
// Van por malla y no en una tabla de toda la UCN para no tomar el código de la
// carpeta de otra carrera: «Diálogo, Fe y Cultura» es DCTE-00002 en Computación
// y UNFV-02002 en Industrial. La sigla se escribe con el guion del programa.
//
// Quedan SIN sigla, en vez de adivinar (detalle en docs/mallas-ucn.md):
//   · Industrial: Mecánica (sin programa en su carpeta); Inglés I, Inglés II,
//     Proyecto Diseño e Innovación y Ciencia de Datos (el programa no trae el
//     código completo); Estadística Aplicada y Economía (las dos dicen ECIN-00500),
//     Proyecto Formulación y Evaluación de Proyectos y Gestión de Capital Humano
//     (las dos dicen ECIN-00903).
//   · Tecnologías de Información: Inglés II (dice «SSED-002184», seis dígitos).
// Solo siglas: los créditos (SCT) cambiarían el promedio general y van aparte.
var SIGLAS_UCN_EXTRA={};
SIGLAS_UCN_EXTRA['UCN-COQ-ICCI']={
  'Introducción a la Física':'DCCB-00119', 'Cálculo I':'DCCB-00106', 'Álgebra I':'DCCB-00107',
  'Identidad, Universidad, Equidad y Género':'DCTE-00000', 'Inglés I':'SSED-01184', 'Comunicación Efectiva I':'SSED-00102',
  'Proyecto Introducción a la Ingeniería':'ECIN-00100', 'Mecánica':'DCCB-00216', 'Cálculo II':'DCCB-00265',
  'Álgebra II':'DCCB-00266', 'Programación':'ECIN-00201', 'Diálogo, Fe y Cultura':'DCTE-00002',
  'Inglés II':'SSED-02184', 'Ecuaciones Diferenciales':'DCCB-00301', 'Cálculo III':'DCCB-00401',
  'Química General':'DCCB-00264', 'Programación Orientada a Objetos':'ECIN-00307', 'Técnicas y Metodologías de Programación Avanzada':'ECIN-00308',
  'Comunicación Efectiva II':'SSED-02020', 'Electromagnetismo':'DCCB-00505', 'Estadística':'ECIN-00336',
  'Ingeniería y Desarrollo Sustentable':'ECIN-00800', 'Emprendimiento':'UNFE-03000', 'Estructuras de Datos':'ECIN-00407',
  'Proyecto Diseño e Innovación':'ECIN-00408', 'Electrotecnia':'ECIN-00701', 'Introducción a Data Science':'ECIN-00512',
  'Diseño de Sistemas Digitales':'ECIN-00404', 'Bases de Datos':'ECIN-00507', 'Proyecto Integrador Programación Avanzada':'ECIN-00513',
  'Arquitectura y Organización de Computadores':'ECIN-00508', 'Fundamentos de la Computación':'ECIN-00506', 'Introducción al Desarrollo Web/Móvil':'ECIN-00618',
  'Ingeniería de Software':'ECIN-00610', 'Proyecto Integrador Software':'ECIN-00619', 'Sistemas de Información I':'ECIN-00805',
  'Lenguajes de Programación':'ECIN-00609', 'Diseño y Análisis de Algoritmos':'ECIN-00608', 'Sistemas Operativos':'ECIN-00706',
  'Diálogo, Fe y Ciencia':'DCTE-00004', 'Proyecto Integrador Plataformas':'ECIN-00708', 'Sistemas de Información II':'ECIN-00907',
  'Gestión de Proyectos TI':'ECIN-00705', 'Arquitectura de Sistemas':'ECIN-00808', 'Redes de Computadores':'ECIN-00806',
  'Ética y Moral Profesional':'DCTE-00005', 'Proyecto Integrador Gestión TI':'ECIN-00809', 'Evaluación de Proyectos TI':'ECIN-00910',
  'Capstone Project':'ECIN-01000',
};
SIGLAS_UCN_EXTRA['UCN-COQ-ICI']={
  'Introducción a la Física':'DCCB-00105', 'Cálculo I':'DCCB-00106', 'Álgebra I':'DCCB-00107',
  'Identidad, Universidad, Equidad y Género':'UNFV-01001', 'Comunicación Efectiva I':'UNFC-01001', 'Proyecto Introducción a la Ingeniería':'ECIN-00100',
  'Cálculo II':'DCCB-00207', 'Álgebra II':'DCCB-00208', 'Química General':'DCCB-00209',
  'Diálogo, Fe y Cultura':'UNFV-02002', 'Ecuaciones Diferenciales':'DCCB-00301', 'Cálculo III':'DCCB-00401',
  'Estadística':'ECIN-00300', 'Programación':'ECIN-00200', 'Electromagnetismo':'DCCB-00500',
  'Administración de la Producción I':'ECIN-00504', 'Termodinámica':'ECIN-00600', 'Comunicación Efectiva II':'UNFC-02002',
  'Investigación Operativa I':'ECIN-00505', 'Contabilidad de Dirección':'ECIN-00605', 'Proyecto Sistemas Productivos':'ECIN-00704',
  'Emprendimiento':'UNFE-07002', 'Investigación Operativa II':'ECIN-00604', 'Administración de la Producción II':'ECIN-00802',
  'Ingeniería Económica':'ECIN-00603', 'Diálogo, Fe y Ciencia':'UNFV-03003', 'Proyecto Calidad':'ECIN-00403',
  'Ingeniería y Desarrollo Sostenible':'ECIN-00800', 'Simulación':'ECIN-00700', 'Tecnologías de Información':'ECIN-00301',
  'Cadena de Suministro':'ECIN-00703', 'Ética y Moral Profesional':'DATE-01204', 'Planificación Estratégica':'ECIN-00803',
  'Organización Digital':'ECIN-00905', 'Gestión de Activos':'ECIN-00901', 'Proyecto Cadena de Suministro':'ECIN-00804',
  'Capstone Project Ingeniería Industrial':'ECIN-01000',
};
SIGLAS_UCN_EXTRA['UCN-COQ-ITI']={
  'Cálculo I':'DCCB-00141', 'Física I':'DCCB-00144', 'Álgebra I':'DCCB-00142',
  'Identidad, Universidad, Equidad y Género':'DCTE-00000', 'Inglés I':'SSED-01184', 'Proyecto Introducción a la Ingeniería':'ECIN-00115',
  'Cálculo II':'DCCB-00245', 'Física II':'DCCB-00244', 'Álgebra II':'DCCB-00246',
  'Programación':'ECIN-00261', 'Comunicación Efectiva I':'SSED-00102', 'Estadística':'ECIN-00362',
  'Química General':'DCCB-00341', 'Electrotecnia':'ECIN-00415', 'Programación Orientada a Objetos':'ECIN-00361',
  'Diálogo, Fe y Cultura':'DCTE-00002', 'Proyecto Programación Avanzada':'ECIN-00360', 'Ciencia de Datos':'ECIN-00462',
  'Arquitectura y Organización de Computadores':'ECIN-00464', 'Estructuras de Datos':'ECIN-00416', 'Comunicación Efectiva II':'SSED-02020',
  'Diálogo, Fe y Ciencia':'DCTE-00004', 'Proyecto Sistemas Digitales':'ECIN-00460', 'Fundamentos de Ciencias de la Computación':'ECIN-00563',
  'Sistemas Operativos':'ECIN-00564', 'Ingeniería de Software':'ECIN-00610', 'Bases de Datos':'ECIN-00418',
  'Proyecto IoT':'ECIN-00560', 'Sistemas de Información':'ECIN-00661', 'Redes de Computadores I':'ECIN-00664',
  'Desarrollo Soluciones Web/Móvil':'ECIN-00662', 'Creatividad e Innovación Digital':'ECIN-00663', 'Proyecto Desarrollo Ágil':'ECIN-00660',
  'Ingeniería de Datos y Big Data':'ECIN-00762', 'Redes de Computadores II':'ECIN-00764', 'Gestión de Proyectos TI':'ECIN-00705',
  'Emprendimiento':'ECIN-00761', 'Ética y Moral Profesional':'DCTE-00005', 'Proyecto Desarrollo Ágil Escalado':'ECIN-00760',
  'Capstone Project':'ECIN-01000',
};
