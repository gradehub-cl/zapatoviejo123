// Mallas curriculares USM, una por carrera. Se carga BAJO DEMANDA igual que
// las de las otras universidades: solo le sirve a quien estudia en la
// Universidad Técnica Federico Santa María.
//
// Trae 71 mallas: 69 de las fichas de admisión (usm.cl/admision/carreras y
// /carreras-vespertinas, leídas el 2026-12-14 y vueltas a comparar el
// 2026-12-22) y los planes antiguos de Arquitectura y Civil, que publica su
// departamento. De la ficha: la tabla «Plan de Estudios» de
// la ficha y, para los planes rediseñados de 2025 y 2026 (código terminado en
// -2025 o -2026), el PDF «Descarga la malla académica» (Minas plan 2025: la
// imagen de la malla, porque su PDF no abre). Sin créditos; las siglas
// que hay van en SIGLAS_USM_EXTRA, al final.
// El resto de la oferta se declara por su nombre y los ramos se agregan a
// mano; cuáles y por qué: docs/mallas-usm.md.
//
// El semestre y el nombre son los de la ficha. Solo SUGIEREN los ramos del
// semestre: el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no
// nombran un curso (electivos, optativos, Humanístico N, Deportes, Libre N,
// «Asignatura de la Mención», «Inglés o Humanista», prácticas sueltas). Educación Física I y II, los
// talleres, seminarios y trabajos de título con nombre sí quedan. Un ramo
// repetido queda solo la primera vez. Erratas corregidas: docs/mallas-usm.md.
var MALLAS_USM_EXTRA={};

// Arquitectura, ingreso hasta 2025 (plan 1311) · arquitectura.usm.cl/admision-pregrado/plan-de-estudios-1311/
MALLAS_USM_EXTRA['USM-ARQUITECTURA']={
  1:['Taller de Introducción a la Arquitectura','Matemáticas I','Introducción a la Física','Educación Física I'],
  2:['Matemáticas II','Física Básica para Arquitectos','Educación Física II'],
  3:['Taller Espacio Urbano','Teoría e Historia de la Ciudad','Matemáticas III','Conceptos de Estructuras','Geometría Arquitectónica'],
  4:['Taller Espacio Intermedio y Clima','Teoría e Historia de la Arquitectura Vernácula','Cultura Urbana Contemporánea','Métodos Computacionales en Arquitectura','Análisis Aproximado','Tecnologías Sustentables'],
  5:['Taller Modelación del Espacio','Teoría e Historia de la Representación en Arquitectura','Estrategias de Intervención Territorial','Taller de Métodos Computacionales en Arquitectura','Suelo y Fundaciones','Sistemas Constructivos Básicos'],
  6:['Taller Espacio y Tectónica','Teoría e Historia de la Construcción','Economía IA','Estructuras Sismorresistentes','Pre-Práctica, Administración y Programación de Obra'],
  7:['Taller Avanzado I','Marketing e Investigación de Mercados','Instalaciones Sanitarias, Eléctricas y de Clima'],
  8:['Taller Avanzado II','Evaluación de Proyectos Inmobiliarios','Hormigón Armado'],
  9:['Taller Avanzado III','Gestión Territorial','Estructuras de Acero','Sistemas Constructivos Complejos'],
  10:['Proyecto de Titulación'],
};

// Arquitectura (plan 2026) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/arquitectura/
MALLAS_USM_EXTRA['USM-ARQUITECTURA-2026']={
  1:['Fundamentos de Proyecto','Conceptos y Análisis de Arquitectura y Ciudad','Geometría y Pensamiento Espacial','Fundamentos de la Física','Introducción al Cálculo para Arquitectura','Educación Física I'],
  2:['Contexto e Ideación de Proyecto','Introducción a la T&H de la Arquitectura','Geometría Descriptiva','Física del Entorno','Aplicaciones de Cálculo para Arquitectura','Educación Física II'],
  3:['Métodos de Proyecto','Teoría del Habitar','Lenguajes de Representación','Fundamentos de las Estructuras','Computación Arquitectónica','Expresión Oral y Escrita'],
  4:['Tectónica del Proyecto','Programa, Tipología y Organización','Expresión Gráfica','Sistemas Estructurales','Prototipado y Fabricación Digital','Comunicación Efectiva en Español / Inglés I'],
  5:['Proyecto y Tecnología Arquitectónica','Paradigmas Urbano-Territoriales','Lógicas Constructivas Básicas','Diseño Pasivo y Confort Ambiental','Comunicación Efectiva en Español / Inglés II'],
  6:['Proyecto Urbano','Intervenciones Urbano-Territoriales','Sistemas Sismorresistentes','Sostenibilidad y Certificación de Edificaciones','Comunicación Efectiva en Español / Inglés III'],
  7:['Proyecto Sostenible','Sistemas Constructivos Aplicados','Eficiencia Energética en Instalaciones y Tecnologías','Introducción a la Investigación'],
  8:['Desarrollo Territorial','Estructuras y Materiales','Investigación Básica y Aplicada'],
  9:['Anteproyecto de Titulación','Introducción a la Metodología BIM','Proyecto de Investigación'],
  10:['Actividad de Titulación','Gestión Profesional'],
};

// Construcción Civil · tabla «Plan de Estudios» de usm.cl/admision/carreras/construccion-civil/
MALLAS_USM_EXTRA['USM-CONSTRUCCION-CIVIL']={
  1:['Introducción a la Ingeniería','Programación','Introducción a la Física','Matemática I','Educación Física I'],
  2:['Física Básica I','Matemática II','Educación Física II','Química y Sociedad'],
  3:['Física Básica II','Geometría Descriptiva','Matemática III','Estructuras I'],
  4:['Física Básica III','Estructuras II','Matemática IV','Materiales de Construcción I','Dibujo de Construcción','Inglés Científico Tecnológico I'],
  5:['Estadística','Tecnología de la Madera y Laboratorio','Equipos de Construcción','Topografía y Taller','Tecnología del Hormigón y Laboratorio'],
  6:['Economía I','Hormigón Armado','Estructuras Madera y Acero','Materiales de Construcción II','Hidráulica','Inglés Científico Tecnológico II'],
  7:['Construcción I','Mecánica de Suelos I y Laboratorio','Construcciones Sismorresistentes','Ingeniería Hidráulica','Economía II'],
  8:['Construcción II','Obras Sanitarias','Construcciones Industriales','Seminario de Seguridad Industrial','Mecánica de Suelos II y Laboratorio','Vialidad I y Laboratorio'],
  9:['Administración en Construcción','Instalaciones en Edificaciones','Construcción Obras Civiles','Propuestas y Licitaciones','Historia de la Construcción','Vialidad II y Laboratorio'],
  10:['Administración de Obras','Legislación de la Construcción','Construcción y Medio Ambiente','Proyectos Inmobiliarios','Gestión Financiera de Obras','Seminario de Tasaciones'],
};

// Ingeniería Civil, ingreso hasta 2025 · imagen de la malla en obrasciviles.usm.cl
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL']={
  1:['Introducción a la Ingeniería','Introducción a la Física','Matemática I','Programación','Educación Física I'],
  2:['Física General I','Matemática II','Química y Sociedad','Educación Física II'],
  3:['Estática de Estructuras','Física General II','Matemática III','Dibujo en Ingeniería Civil'],
  4:['Mecánica de Materiales','Física General III','Matemática IV','Topografía'],
  5:['Mecánica Racional','Geología','Análisis Numérico','Tecnología de Materiales'],
  6:['Fundamentos de Análisis Estructural','Probabilidad y Estadística para Ingeniería Civil','Mecánica de Fluidos','Fundamentos de Ingeniería de Construcción'],
  7:['Análisis Estructural','Fundamentos de Investigación de Operaciones','Hidráulica Teórica','Economía I-A'],
  8:['Dinámica de Estructuras','Ingeniería de Transportes','Mecánica de Suelos I','Hidrología','Planificación y Control de Proyectos'],
  9:['Hormigón Armado','Diseño Geométrico y Capacidad Vial','Mecánica de Suelos II','Hidráulica Aplicada','Gestión de la Calidad Total'],
  10:['Diseño en Acero','Diseño Estructural de Pavimentos','Ingeniería Sanitaria','Máquinas y Sistemas Hidráulicos'],
  11:['Ingeniería Sísmica','Ingeniería del Medio Ambiente','Taller de Titulación I','Evaluación de Proyectos'],
  12:['Taller de Titulación II','Proyecto de Ingeniería Civil'],
};

// Ingeniería Civil (plan 2026) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-2026']={
  1:['Comunicación Efectiva en Español / Inglés I','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría','Educación Física I','Introducción a la Programación'],
  2:['Comunicación Efectiva en Español / Inglés II','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal','Educación Física II','Proyecto Inicial'],
  3:['Análisis Crítico de Texto','Física para Ingeniería Civil','Cálculo en Varias Variables','Ecuaciones Diferenciales (EDO&EDP)','Estática para Ingeniería Civil','Tecnología de Materiales'],
  4:['Comunicación Efectiva en Español / Inglés III','Mecánica Vectorial y Analítica','Probabilidad y Estadística','Representación y Análisis Geoespacial para Ingeniería Civil','Mecánica de Materiales para Ingeniería Civil','Mecánica de Fluidos para Ingeniería Civil'],
  5:['Comunicación Efectiva en Español / Inglés IV','Administración y Sostenibilidad Organizacional','Análisis Numérico','Geotecnia I','Análisis Estructural','Hidrología','Ética y Responsabilidad en la Profesión'],
  6:['Ingeniería Económica','Ingeniería y Gestión de la Construcción','Ingeniería Vial','Geotecnia II','Dinámica de Estructuras','Hidráulica Fluvial y de Canales'],
  7:['Inglés Disciplinar','Evaluación de Proyectos de Ingeniería Civil','Diseño Estructural de Pavimentos','Diseño en Ingeniería','Diseño Sísmico','Hidráulica de Tuberías'],
  8:['Proyecto de Ingeniería','Planificación y Control de Proyectos','Gestión de Infraestructura Vial','Diseño en Acero','Diseño en Hormigón Armado','Diseño en Ingeniería Hidráulica'],
  9:['Gestión Integrada de Proyectos de Construcción','Sostenibilidad en Ingeniería y Construcción'],
  10:['Gestión de Innovación y Emprendimiento en Ingeniería Civil','Proyecto Integrado'],
};

// Ingeniería Civil Ambiental · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-ambiental/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-AMBIENTAL']={
  1:['Matemática I','Introducción a la Física','Química y Sociedad','Introducción a la Ingeniería Ambiental','Educación Física I'],
  2:['Matemática II','Física General I','Programación','Educación Física II','Inglés I'],
  3:['Matemática III','Física General II','Ecosistemas y Biodiversidad','Química Básica','Taller de Ingeniería Ambiental I','Inglés II'],
  4:['Física General III','Balance de Materia','Química Orgánica Ingeniería Ambiental','Inglés III'],
  5:['Mecánica de Sistemas de Fluidos','Microbiología Ambiental','Termodinámica de Procesos','Dibujo de Ingeniería de Procesos','Inglés IV'],
  6:['Transferencia de Calor','Análisis y Diseño de Experimentos Industriales','Termodinámica para la Ingeniería Ambiental','Legislación Ambiental','Taller de Ingeniería Ambiental II','Inglés V'],
  7:['Transferencia de Materia','Fenómenos de Transportes','Maquinaria Industrial Auxiliar','Gestión Ambiental','Inglés Ambiental'],
  8:['Tratamiento de Residuos Sólidos (Inglés)','Fundamento de Control Industrial','Ingeniería de Reactores','Energía y Sustentabilidad (Inglés)','Taller de Ingeniería Ambiental III'],
  9:['Tratamiento de Gases (Inglés)','Remediación de Suelos y Aguas (Inglés)','Economía I-A','Seguridad Industrial','Análisis Instrumental','Introducción a las Ciencias de la Tierra'],
  10:['Tratamiento de Riles (Inglés)','Modelamiento Ambiental (Inglés)','Economía Ambiental','Ingeniería Geográfica'],
  11:['Evaluación de Impacto Ambiental','Proyecto de Titulación I','Evaluación de Proyectos (Inglés)','Personas y la Organización','Ética y Responsabilidad Social','Proyecto de Innovación en Ingeniería Ambiental I'],
  12:['Proyecto de Titulación II','Proyecto de Innovación en Ingeniería Ambiental II'],
};

// Ingeniería Civil Ambiental (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-ambiental/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-AMBIENTAL-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Ecosistemas y Biodiversidad','Ecuaciones Diferenciales Elementales','Calor y Ondas','Química para Ingeniería','Cálculo en Varias Variables'],
  4:['Comunicación Efectiva en Español / Inglés III','Introducción a las Ciencias de la Tierra','Balance de Materia y Energía','Electricidad y Magnetismo','Mecánica de Fluidos','Química Inorgánica'],
  5:['Comunicación Efectiva en Español / Inglés IV','Microbiología Ambiental','Termodinámica de Procesos','Química Orgánica','Estadística y Diseño Experimentos para Ingeniería de Procesos'],
  6:['Inglés Ambiental','Administración y Sostenibilidad Organizacional','Legislación Ambiental','Termodinámica Ing. Ambiental','Sistemas de Información Geográfica','Transferencia de Calor'],
  7:['Laboratorio de Operaciones Unitarias','Ingeniería Económica','Gestión Ambiental','Diseño de Reactores y Biorreactores','Transferencia de Materia','Tratamiento Residuos Sólidos y Suelos Contaminados'],
  8:['Evaluación de Impacto Ambiental','Tratamiento Residuos Líquidos y Aguas Subterráneas','Tratamiento de Gases','Modelación Ambiental'],
  9:['Energía y Sustentabilidad','Evaluación y Gestión de Proyectos','Monitoreo y Control Ambiental','Innovación y Emprendimiento en Ing. Ambiental','Economía Ambiental'],
  10:['Titulación','Taller de Habilitación Profesional','Personas, Ética y Responsabilidad Social'],
};

// Ingeniería Civil de Minas · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-de-minas/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-DE-MINAS']={
  1:['Introducción a la Ingeniería de Minas','Química y Sociedad','Introducción a la Física','Educación Física I','Matemática I'],
  2:['Física General I','Trabajo en Equipo','Matemática II','Educación Física II','Programación'],
  3:['Física General III','Industria Minera','Matemática III','Química Básica','Ciencia Ambiental'],
  4:['Física General II','Materiales para la Industria Minera','Matemática IV','Gráfica en Ingeniería','Geología'],
  5:['Física General IV','Geología Estructural y Geotecnia','Geomática','Inglés para la Ingeniería I','Procesamiento de Minerales I','Resistencia de Materiales'],
  6:['Geoestadística y Análisis Espacial','Procesamientos de Minerales II','Perforación y Tronadura','Fluidodinámica en Minería','Mecánica de Rocas','Inglés para la Ingeniería II'],
  7:['Ingeniería de Rocas','Economía 1-A','Minería de Superficie','Ingeniería de Medios Granulares','Procesamiento de Minerales III'],
  8:['Administración General','Minería Subterránea','Geología Económica','Procesamientos de Minerales IV'],
  9:['Información y Control Financiero','Automatización y Robótica','Simulación y Modelación','Evaluación de Yacimientos y Planificación Minera'],
  10:['Legislación Minera y Laboral','Negocio Minero Sustentable','Taller de Gestión de Proyectos','Trabajo de Titulación I','Seguridad Industrial & Ventilación'],
  11:['Trabajo de Titulación II'],
};

// Ingeniería Civil de Minas (plan 2025) · imagen web 2026 de la ficha (usm.cl/wp-content/uploads/2026/08/INGENIERIA-CIVIL-DE-MINAS2026.webp); el PDF no abre
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-DE-MINAS-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Introducción a la Minería','Cálculo en Varias Variables','Calor y Ondas','Química para Ingeniería','Ecuaciones Diferenciales'],
  4:['Comunicación Efectiva en Español / Inglés III','Métodos de Explotación','Geología para Ingenieros','Electricidad y Magnetismo','Probabilidad y Estadística','Optimización'],
  5:['Responsabilidad Social y Ética mediante Aprendizaje + Servicio','Operaciones Unitarias en Minería','Mecánica de Rocas','Geomática','Ciencia de Datos','Administración y Sostenibilidad Organizacional'],
  6:['Comunicación Efectiva en Español / Inglés IV','Fluidodinámica en Minería','Ingeniería de Rocas','Procesamiento de Minerales','Evaluación de Yacimientos','Ingeniería Económica'],
  7:['Inglés Disciplinar','Ingeniería de Medios Granulares','Ventilación y Servicios Mineros','Procesos Metalúrgicos','Modelamiento Numérico en Mecánica de Rocas','Planificación y Diseño de Minas a Cielo Abierto'],
  8:['Planificación y Diseño de Minas Subterráneas','Modelación y Simulación en Minería','Procesos Alternativos en Metalurgia','Gestión de Residuos, Aguas y Energía en Minería','Sustentabilidad, Comunidades y Medio Ambiente'],
  9:['Taller de Proyecto Minero a Cielo Abierto','Economía de Minerales','Actividad de Titulación I','Innovación y Emprendimiento en Minería','Gestión de Operaciones y Proyectos Mineros'],
  10:['Taller de Proyecto Minero Subterráneo','Legislación y Seguridad Minera','Actividad de Titulación II','Innovaciones Tecnológicas en la Minería'],
};

// Ingeniería Civil Eléctrica · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-electrica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Introducción a la Ingeniería','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría','Programación','Educación Física I'],
  2:['Física General I','Álgebra Lineal','Cálculo en una variable','Química y Sociedad','Educación Física II'],
  3:['Física General II','Matemática III','Materiales para la Ingeniería','Inglés I'],
  4:['Física General III','Crecimiento y Desarrollo Personal','Matemática IV','Mecánica General','Introducción a la Electrotecnia'],
  5:['Análisis Numérico','Redes Eléctricas I','Formación y Liderazgo Empresarial','Resistencia de Materiales','Estadística','Inglés II'],
  6:['Campos Electromagnéticos','Redes Eléctricas II','Electrónica General I','Metrología Eléctrica'],
  7:['Control Automático I','Termodinámica General y Laboratorio','Conversión Electromecánica de Energía','Electrónica General II'],
  8:['Física General IV','Laboratorio de Conversión Electromecánica de Energía','Análisis de Sistemas de Potencia I','Mecánica de Fluidos I','Economía I'],
  9:['Análisis de Sistemas de Potencia II','Máquinas Eléctricas I','Electrónica de Potencia','Técnicas de Alta Tensión I','Economía II'],
  10:['Análisis de Sistemas de Potencia III','Laboratorio Máquinas Eléctricas','Accionamientos Eléctricos','Laboratorio Alta Tensión I','Información y Control Financiero'],
  11:['Administración General','Laboratorio de Accionamientos Eléctricos','Evaluación de Proyectos','Operación de Sistemas Eléctricos de Potencia','Fundamentos de Investigación de Operaciones','Seminario de Titulación'],
  12:['Planificación Eléctrica','Memoria de Titulación','Proyectos Eléctricos','Recursos Humanos'],
};

// Ingeniería Civil Eléctrica (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-electrica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-ELECTRICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Elementos de Mecánica y Resistencia de Materiales','Circuitos Eléctricos I','Electricidad y Magnetismo','Cálculo en Varias Variables','Ecuaciones Diferenciales Elementales'],
  4:['Comunicación Efectiva en Español / Inglés III','Estadística Computacional','Circuitos Eléctricos II','Teoría Electromagnética','Sistemas Dinámicos','Calor y Ondas'],
  5:['Práctica en Acción Comunitaria','Administración y Sostenibilidad Organizacional','Fundamentos de Calor y Fluidos','Control Automático de Sistemas Eléctricos','Electrónica General','Modelación de Equipamiento Eléctrico'],
  6:['Comunicación Efectiva en Español / Inglés IV','Economía I-A','Laboratorio de Circuitos Eléctricos','Electrónica de Potencia','Fundamentos de Máquinas Eléctricas','Simulación Computacional'],
  7:['Inglés Disciplinar','Ingeniería Económica','Investigación de Operaciones','Alta Tensión','Máquinas y Accionamientos Eléctricos','Sistemas de Energía y Potencia'],
  8:['Taller de Ingeniería','Gestión de Proyectos','Ingeniería de Plantas Industriales','Laboratorio de Alta Tensión','Laboratorio de Máquinas y Accionamientos Eléctricos','Sistemas de Distribución de Energía Eléctrica'],
  9:['Gestión de la Innovación y Emprendimiento','Proyectos Eléctricos','Integración de Energías Renovables','Regulación y Mercado del Sector Eléctrico','Operación y Control de Sistemas Eléctricos'],
  10:['Proyecto de Título'],
};

// Ingeniería Civil Electrónica · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-electronica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-ELECTRONICA']={
  1:['Educación Física I','Introducción a la Física','Introducción a la Ingeniería','Matemática I','Química y Sociedad'],
  2:['Educación Física II','Física General I','Matemática II','Programación'],
  3:['Física General II','Matemática III','Teoría de Redes Eléctricas I'],
  4:['Análisis de Sistemas Lineales','Electrónica A','Física General III','Laboratorio de Electrónica A','Teoría de Redes Eléctricas II'],
  5:['Electrónica B','Inglés I','Laboratorio de Sistemas Digitales','Laboratorio de Electrónica B','Matemática IV','Sistemas Digitales'],
  6:['Control Automático I','Estructuras de Computadores','Laboratorio de Control Automático','Laboratorio de Estructuras de Computadores','Sistemas Electromecánicos'],
  7:['Campos Electromagnéticos','Inglés II','Laboratorio de Comunicaciones','Probabilidad y Procesos Aleatorios','Teoría de Comunicaciones'],
  8:['Administración General','Física General IV','Gestión de Investigación de Operaciones'],
  9:['Análisis Numérico','Economía I-A'],
  10:['Información y Control Financiero'],
  11:['Ingeniería Económica','Proyecto de Titulación'],
  12:['Administración de la Producción','Memoria de Titulación','Proyectos Electrónicos'],
};

// Ingeniería Civil Electrónica (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-electronica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-ELECTRONICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Introducción a la Programación','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Proyecto Inicial','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Teoría de Redes Eléctricas','Programación Procedural y Orientada a Objetos','Electricidad y Magnetismo','Cálculo en Varias Variables','Ecuaciones Diferenciales'],
  4:['Comunicación Efectiva en Español / Inglés III','Diseño Electrónico con Circuitos Discretos','Señales y Sistemas Dinámicos de Tiempo Continuo','Calor y Ondas','Probabilidad y Estadística','Análisis Numérico'],
  5:['Comunicación Efectiva en Español / Inglés IV','Diseño Electrónico con Circuitos Integrados','Análisis de Sistemas Lineales de Tiempo Discreto','Laboratorio de Circuitos Electrónicos','Diseño de Sistemas Digitales','Electromagnetismo Aplicado'],
  6:['Procesamiento Digital de Señales con Aplicaciones','Diseño de Circuitos de Electrónica de Potencia','Control Automático','Arquitectura de Computadores','Laboratorio de Sistemas Digitales','Principios de Comunicaciones'],
  7:['Ingeniería Económica','Administración y Sostenibilidad Organizacional','Laboratorio de Control Automático','Laboratorio de Microcontroladores','Análisis de sistemas de Conversión de Energía','Laboratorio de Comunicaciones','Práctica en Acción Comunitaria'],
  8:['Gestión de Proyectos','Laboratorio de Electrónica de Potencia','Diseño de Equipos Electrónicos','Investigación de Operaciones'],
  9:['Gestión de la Innovación','Pre-proyecto de Titulación'],
  10:['Gestión del Emprendimiento','Actividad de Titulación'],
};

// Ingeniería Civil en Biotecnología · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-en-biotecnologia/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-EN-BIOTECNOLOGIA']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Introducción para la Biotecnología','Biología Celular','Ecuaciones Diferenciales Elementales','Química para la Ingeniería','Calor y Ondas'],
  4:['Comunicación Efectiva en Español / Inglés III','Taller Aplicado en Biotecnología','Balance de Materia y Energía','Química Orgánica','Cálculo en Varias Variables','Electricidad y Magnetismo'],
  5:['Termodinámica para Procesos Biotecnológicos','Operaciones Unitarias I','Bioquímica','Química Analítica y Análisis Instrumental','Administración y Sostenibilidad Organizacional'],
  6:['Comunicación Efectiva en Español / Inglés IV','Biología Molecular','Operaciones Unitarias II','Práctica en Acción Comunitaria','Estadística y Diseño de Experimentos para Ingeniería de Procesos','Ingeniería Económica'],
  7:['Inglés Disciplinar','Bioinformática','Microbiología','Biocatálisis y Biorreactores','Evaluación de Proyectos'],
  8:['Gestión de la Innovación para Bionegocios','Microbiología Industrial','Seminario de Biotecnología','Bioinformática y Métodos Computacionales','Proyecto Biotecnología'],
  9:['Gestión del Emprendimiento para Bionegocios','Gestión Integral de la Producción','Biología Computacional'],
  10:['Actividad de Titulación'],
};

// Ingeniería Civil Física · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-fisica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-FISICA']={
  1:['Álgebra y Geometría','Introducción al Cálculo','Introducción a la Física','Introducción a la Ingeniería','Programación','Educación Física I','Inglés I'],
  2:['Álgebra Lineal','Cálculo de una variable','Física General I','Química y Sociedad','Educación Física II','Inglés II'],
  3:['Matemática III','Física General III','Instrumentación Científica','Química Básica'],
  4:['Matemática IV','Física General II','Física Experimental','Mecánica Intermedia I'],
  5:['Análisis Numérico','Física General IV','Fundamentos de Electrónica','Programación Avanzada para Ciencias','Administración de Empresas'],
  6:['Física Cuántica I','Campos Electromagnéticos I','Fundamentos de Termodinámica Aplicada','Métodos de la Física Matemática'],
  7:['Termodinámica y Mecánica Estadística','Espectroscopía Moderna y Óptica','Mecánica de Fluidos','Física Computacional','Información y Matemática Financiera'],
  8:['Instrumentación en Astroingeniería','Procesos de Transferencia de Materia y Energía','Taller de Modelamiento y Simulación de Sistemas Complejos','Evaluación de Proyectos'],
  9:['Introducción a la Materia Condensada','Fundamentos de Energías Renovables','Gestión de la Innovación Tecnológica','Fundamentos de Tecnologías Cuánticas','Optimización'],
  10:['Seminario de Título','Emprendimiento'],
  11:['Memoria de Título'],
};

// Ingeniería Civil Física (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-fisica/
// (los ramos vienen como imagen: leídos a la vista, casillero por casillero, el 2026-12-20)
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-FISICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Introducción a la Programación','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Proyecto Inicial','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Física Experimental para Ingeniería','Calor y Ondas','Cálculo en Varias Variables','Química para Ingeniería'],
  4:['Comunicación Efectiva en Español / Inglés III','Programación Avanzada para Ciencias','Mecánica Intermedia I','Laboratorio de Mecánica','Electricidad y Magnetismo','Ecuaciones Diferenciales'],
  5:['Práctica en Acción Comunitaria','Administración y Sostenibilidad Empresarial','Física Moderna','Métodos de la Física Matemática','Termodinámica'],
  6:['Comunicación Efectiva en Español / Inglés IV','Ingeniería Económica','Campos Electromagnéticos I','Física Cuántica I','Fundamentos de Electrónica'],
  7:['Inglés Disciplinar','Física Computacional','Física Estadística','Fundamentos de Energías Renovables','Mecánica de Fluidos'],
  8:['Gestión de Proyectos','Taller de Modelamiento y Simulación de Sistemas Complejos','Introducción a la Ciencia de Materiales','Espectroscopia Moderna y Óptica','Fundamentos de Tecnologías Cuánticas'],
  9:['Gestión de la Innovación Tecnológica','Instrumentación en Astroingeniería','Seminario de Título'],
  10:['Gestión del Emprendimiento','Optimización','Memoria de Título'],
};

// Ingeniería Civil Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-industrial/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Introducción a la Física','Programación','Matemática I','Educación Física I','Introducción a la Ingeniería'],
  2:['Física General I','Matemática II','Educación Física II','Química y Sociedad'],
  3:['Física General II','Taller de Ingeniería Industrial I','Matemática III','Química de Procesos','Elementos de Mecánica y Resistencia de Materiales'],
  4:['Física General III','Matemática IV','Taller de Ingeniería Industrial II','Electrotecnia Básica','Inglés I'],
  5:['Administración de Empresas','Taller de Ingeniería Industrial III','Laboratorio de Procesos Industriales','Termodinámica','Microeconomía I'],
  6:['Información y Control Financiero','Legislación Empresarial','Gestión Energética I','Macroeconomía I','Gráfica en Ingeniería','Inglés II'],
  7:['Física General IV','Probabilidad y Estadística Industrial','Gestión Energética II','Recursos Humanos','Ingeniería Económica'],
  8:['Econometría','Organización Industrial','Gestión de Investigación de Operaciones','Sistemas de Información para la Gestión','Ingeniería de Plantas Industriales'],
  9:['Finanzas','Marketing','Gestión de Calidad Total','Gestión de Operaciones'],
  10:['Evaluación de Proyectos Generales','Gestión Estratégica','Gestión de Operaciones II','Taller de Título I'],
  11:['Desarrollo y Control de Proyectos','Taller de Título II'],
};

// Ingeniería Civil Industrial (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-industrial/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-INDUSTRIAL-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Administración y Sostenibilidad Organizacional','Taller de Ingeniería Industrial I','Calor y Ondas','Química Industrial','Cálculo en Varias Variables'],
  4:['Comunicación Efectiva en Español / Inglés III','Ingeniería Económica','Información y Control Financiero','Electricidad y Magnetismo','Probabilidad y Estadística','Ecuaciones Diferenciales'],
  5:['Comunicación Efectiva en Español / Inglés IV','Investigación de Operaciones','Taller de Ingeniería Industrial II','Gestión de Personas','Procesos Industriales','Termodinámica'],
  6:['Taller de Responsabilidad Social y Ética','Sistemas de Información','Microeconomía','Ingeniería de Plantas Industriales','Finanzas','Electrotecnia Básica'],
  7:['Inglés Disciplinar','Evaluación de Proyectos Generales','Marketing','Gestión Energética','Macroeconomía','Econometría'],
  8:['Gestión de la Innovación','Proyecto de Ingeniería Industrial','Inteligencia de Negocios','Organización Industrial','Gestión de Operaciones I','Gestión Energética y Sustentabilidad'],
  9:['Gestión de Calidad Total','Gestión de Operaciones II','Análisis de Negocios','Taller de Título I'],
  10:['Gestión del Emprendimiento','Desarrollo y Control de Proyectos','Gestión Estratégica','Taller de Título II'],
};

// Ingeniería Civil Informática · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-informatica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Programación','Matemática I','Introducción a la Física','Educación Física I'],
  2:['Introducción a la Ingeniería','Matemática II','Física General I','Química y Sociedad','Educación Física II'],
  3:['Estructuras de Datos','Matemática III','Física General III','Estructuras Discretas','Teoría de Sistemas'],
  4:['Lenguajes de Programación','Matemática IV','Física General II','Informática Teórica','Economía I-A'],
  5:['Bases de Datos','Estadística Computacional','Arquitectura y Organización de Computadores','Física General IV','Organizaciones y Sistemas de Información'],
  6:['Análisis y Diseño de Software','Optimización','Sistemas Operativos','Algoritmos y Complejidad','Ingeniería, Informática y Sociedad'],
  7:['Ingeniería de Software','Investigación de Operaciones','Redes de Computadores','Computación Científica','Información y Matemática Financiera'],
  8:['Diseño de Interfaces Usuarias','Inteligencia Artificial','Sistemas Distribuidos','Sistemas de Gestión'],
  9:['Gestión de Proyectos de Informática (1)'],
  10:['Taller Desarrollo de Proyecto de Informática (1)','Trabajo de Título I'],
  11:['Trabajo de Título II'],
};

// Ingeniería Civil Informática (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-informatica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-INFORMATICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Introducción a la Programación','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Proyecto Inicial','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Administración y Sostenibilidad Organizacional','Calor y Ondas','Cálculo en Varias Variables','Programación Avanzada','Matemática Discreta'],
  4:['Comunicación Efectiva en Español / Inglés III','Ingeniería Económica','Electricidad y Magnetismo','Ecuaciones Diferenciales Elementales','Estructura de Datos','Estadística Computacional'],
  5:['Ingeniería, Informática y Sociedad','Teoría de Autómatas y Lenguajes Formales','Arquitectura y Organización de Computadores','Paradigmas de Programación','Bases de Datos','Optimización'],
  6:['Comunicación Efectiva en Español / Inglés IV','Algoritmos y Complejidad','Sistemas Operativos','Análisis y Diseño de Software','Computación Científica','Investigación de Operaciones'],
  7:['Inglés Disciplinar','Teoría de Sistemas','Redes y Ciberseguridad','Ingeniería de Software','Fundamentos de Ciencia de Datos','Inteligencia Artificial I'],
  8:['Proyecto de Ingeniería','Sistemas Distribuidos','Diseño de Experiencia Usuaria','Sistemas para la Gestión Organizacional','Inteligencia Artificial II'],
  9:['Gestión de Proyectos de Informática'],
  10:['Taller de Desarrollo de Proyectos de Informática','Taller Complementario de Titulación'],
};

// Ingeniería Civil Matemática · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-matematica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-MATEMATICA']={
  1:['Introducción a la Ingeniería','Programación','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría','Educación Física I'],
  2:['Física General I','Álgebra Lineal','Cálculo en una variable','Educación Física II','Química y Sociedad','Inglés I'],
  3:['Física General II','Estructura de Datos y Algoritmos','Matemática III','Inglés II'],
  4:['Física General III','Probabilidad y Estadística','Matemática IV','Inglés III','Introducción a la Matemática avanzada'],
  5:['Física General IV','Estructuras Algebraicas','Análisis I','Inglés IV','Análisis Numérico I'],
  6:['Análisis II','Fundamentos de Investigación de Operaciones','Ecuaciones Diferenciales Ordinarias','Laboratorio de Modelación I','Variable Compleja'],
  7:['Análisis Numérico II','Teoría de Probabilidades y Procesos Estocásticos','Análisis III'],
  8:['Aplicaciones de la Matemática en Ingeniería','Ecuaciones Diferenciales Parciales','Inferencia Estadística','Optimización No Lineal'],
  9:['Matemática Discreta','Optimización y Control','Análisis Numérico de Ecuaciones Diferenciales Parciales'],
  11:['Laboratorio Modelación II','Proyecto de Memoria de Título'],
  12:['Memoria de Título'],
};

// Ingeniería Civil Matemática (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-matematica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-MATEMATICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Introducción a la Matemática Avanzada','Cálculo en Varias Variables','Calor y Ondas','Programación Avanzada para Ciencias','Ecuaciones Diferenciales Elementales'],
  4:['Comunicación Efectiva en Español / Inglés III','Análisis Real','Álgebra Lineal Avanzada','Electricidad y Magnetismo','Probabilidad Estadística','Cálculo Avanzado para Ingeniería'],
  5:['Práctica en Acción Comunitaria','Administración y Sostenibilidad Organizacional','Análisis','Ecuaciones Diferenciales y Sistemas Dinámicos','Álgebra y Matemática Discreta','Optimización Lineal'],
  6:['Comunicación Efectiva en Español / Inglés IV','Ingeniería Económica','Análisis Numérico','Modelamiento Estadístico','Teoría de la Medida','Optimización No Lineal'],
  7:['Inglés Disciplinar','Gestión de Proyectos','Análisis Numérico II','Análisis Funcional','Laboratorio de Modelación I','Análisis y Ciencia de Datos'],
  8:['Ecuaciones Diferenciales Parciales','Análisis Numérico de EDP','Inferencia Estadística','Optimización y Control','Laboratorio de Modelación II'],
  9:['Gestión de la Innovación','Proyecto de Titulación I'],
  10:['Gestión del Emprendimiento','Proyecto de Titulación II'],
};

// Ingeniería Civil Mecánica (plan 2026) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-mecanica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-MECANICA-2026']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial de Ingeniería Mecánica','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Comunicación Efectiva en Español / Inglés III','Análisis Crítico de Texto','Estática','Elementos de Sistemas Mecánicos','Cálculo en Varias Variables','Química para Ingeniería'],
  4:['Comunicación Efectiva en Español / Inglés IV','Gráfica de Sistemas Mecánicos','Dinámica','Materiales para Ingeniería','Electricidad y Magnetismo','Ecuaciones Diferenciales'],
  5:['Inglés Disciplinar','Probabilidades y Estadística','Termodinámica I','Mecánica de Materiales','Tecnologías de Fabricación','Electrotecnia Básica'],
  6:['Análisis Numérico','Mecánica de Fluidos I','Termodinámica II','Elementos de Máquinas I','Mecánica de Máquinas','Administración y Sostenibilidad Organizacional'],
  7:['Computación en Ingeniería Mecánica','Mecánica de Fluidos II','Procesos de Manufactura','Elementos de Máquinas II','Ingeniería Ambiental','Ingeniería Económica'],
  8:['Diseño Mecánico','Transferencia de Calor para Ingeniería','Automatización y Control','Turbomáquinas','Tecnologías Energéticas'],
  9:['Proyectos de Ingeniería Mecánica','Taller de Innovación y Emprendimiento en Ingeniería Mecánica','Sistemas Autónomos y Mecatrónica','Mantenimiento y Gestión de Activos','Ingeniería Térmica'],
  10:['Actividad de Titulación'],
};

// Ingeniería Civil Metalúrgica · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-metalurgica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-METALURGICA']={
  1:['Introducción a la Ingeniería Metalúrgica','Química y Sociedad','Introducción a la Física','Educación Física I','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Física General I','Educación Física II','Álgebra Lineal','Cálculo en una variable','Programación'],
  3:['Física General III','Matemática III','Laboratorio de Materiales y Procesos','Química Básica','Inglés para Ingeniería I'],
  4:['Física General II','Laboratorio de Metalurgia Extractiva','Matemática IV','Laboratorio de Química Básica','Cálculo de Procesos'],
  5:['Física General IV','Termodinámica Metalúrgica I','Gráfica en Ingeniería','Química de Materiales','Ciencia de Materiales','Inglés para Ingeniería II'],
  6:['Geología y Mineralogía','Metalurgia Física I','Mecánica de Fluidos','Termodinámica Metalúrgica II','Mecánica de Sólidos'],
  7:['Beneficio de Minerales','Metalurgia Física II','Cinética Metalúrgica y Diseño de Reactores','Transferencia de Calor','Análisis y Diseño de Experimentos Industriales'],
  8:['Comportamiento Mecánico de Materiales','Hidrometalurgia','Fundición','Laboratorio de Ingeniería Química I','Economía I-A'],
  9:['Electrotecnia Básica','Pirometalurgia','Flotación','Soldadura','Gestión de Investigación de Operaciones'],
  10:['Fundamentos de Control Industrial','Información y Control Financiero','Laboratorio de Ingeniería Metalúrgica','Simulación de Procesos Metalúrgicos'],
  11:['Administración General','Proyecto Metalúrgico I','Taller de Titulación'],
  12:['Administración de la Producción','Memoria','Proyecto Metalúrgico II'],
};

// Ingeniería Civil Metalúrgica (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-metalurgica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-METALURGICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Introducción a la Programación','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Proyecto Inicial','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Geología y Mineralogía','Procesos Metalúrgicos Sustentables','Calor y Ondas','Química para Ingeniería','Cálculo en Varias Variables'],
  4:['Comunicación Efectiva en Español / Inglés III','Análisis de Procesos Metalúrgicos','Ecuaciones Diferenciales','Electricidad y Magnetismo','Química Inorgánica','Probabilidad y Estadística'],
  5:['Práctica en Acción Comunitaria','Administración y Sostenibilidad Organizacional','Ciencia e Ingeniería de los Materiales','Cinética y Diseño de Reactores Metalúrgicos','Mecánica de Fluidos','Ciencia de Datos'],
  6:['Comunicación Efectiva en Español / Inglés IV','Ingeniería Económica','Termodinámica Metalúrgica','Reducción de Tamaño y Clasificación de Minerales','Metalurgia de Minerales Industriales','Transferencia de Calor'],
  7:['Inglés Disciplinar','Gestión de Proyectos','Hidrometalurgia','Concentración de Minerales','Termodinámica de Materiales','Mecánica de Sólidos'],
  8:['Electrometalurgia y Corrosión','Taller de Ingeniería','Procesos Metalúrgicos de Alta Temperatura','Metalurgia Física','Seguridad y Legislación Minero-Metalúrgica','Comportamiento Mecánico de Materiales'],
  9:['Taller de Diseño de Procesos Metalúrgicos','Gestión y Optimización de Operaciones','Aleaciones de Ingeniería','Fundición y Manufactura','Instrumentación y Control de Procesos'],
  10:['Actividad de Titulación','Proyecto de Ingeniería Metalúrgica'],
};

// Ingeniería Civil Plan Común (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-plan-comun/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-PLAN-COMUN-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Cálculo en Varias Variables'],
  4:['Comunicación Efectiva en Español / Inglés III'],
};

// Ingeniería Civil Química · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-quimica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-QUIMICA']={
  1:['Introducción a la Ingeniería de Procesos','Matemática I','Introducción a la Física','Química y Sociedad','Educación Física I'],
  2:['Matemática II','Física General I','Programación','Educación Física II'],
  3:['Matemática III','Física General II','Química Básica','Taller de Ingeniería Química I','Inglés I'],
  4:['Matemática IV','Economía I-A','Química Inorgánica','Balance de Materia','Inglés II'],
  5:['Ingeniería Ambiental','Mecánica de Sistemas Fluidos','Química Orgánica','Termodinámica de Procesos','Taller de Ingeniería Química II','Inglés III'],
  6:['Fenómenos de Transporte','Transferencia de Calor','Dibujo de Ingeniería de Procesos','Termodinámica para Ingeniería Química','Inglés IV'],
  7:['Información y Control Financiero','Transferencia de Materia','Análisis y Diseño de Experimentos Industriales','Metalurgia y Materiales','Taller de Ingeniería Química III','Maquinaria Industrial Auxiliar'],
  8:['Física General IV','Ingeniería de Reactores','Fundamentos de Control Industrial','Taller de Ingeniería Química IV','Elementos del Diseño Mecánico'],
  9:['Análisis de Procesos Químicos','Laboratorio de Procesos','Taller de Ingeniería Química V'],
  10:['Diseño de Procesos','Proyectos','Administración de la Producción y de la Calidad'],
  11:['Titulación I','Proyectos Específicos','Personas y Organización en la Industria de Procesos'],
  12:['Titulación II'],
};

// Ingeniería Civil Química (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-quimica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-QUIMICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Resolución de Problemas en Ingeniería de Procesos','Ecuaciones Diferenciales Elementales','Calor y Ondas','Química para Ingeniería','Cálculo en Varias Variables'],
  4:['Comunicación Efectiva en Español / Inglés III','Balance de Materia y Energía','Laboratorio de Fluidos','Electricidad y Magnetismo','Mecánica de Fluidos','Química Inorgánica'],
  5:['Práctica en Acción Comunitaria','Administración y Sostenibilidad Organizacional','Termodinámica de Procesos','Ingeniería Ambiental','Química Orgánica','Estadística y Diseño de Experimentos para Ingeniería de Procesos'],
  6:['Comunicación Efectiva en Español / Inglés IV','Ingeniería Económica','Termodinámica para Ingeniería Química','Laboratorio de Transferencia de Calor','Fenómenos de Transporte','Transferencia de Calor'],
  7:['Gestión de Proyectos','Inglés Disciplinar','Laboratorio de Transferencia de Materia','Diseño de Reactores y Biorreactores','Transferencia de Materia'],
  8:['Taller de Ingeniería Química','Análisis de Procesos Químicos','Fundamentos de Control Industrial'],
  9:['Gestión de la Innovación en Ingeniería de Procesos','Laboratorio de Procesos','Diseño de Procesos','Evaluación de Proyectos para Ingeniería Química'],
  10:['Gestión del Emprendimiento en Ingeniería de Procesos','Taller de Habilitación Profesional','Titulación'],
};

// Ingeniería Civil Telemática · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-civil-telematica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-TELEMATICA']={
  1:['Introducción al Cálculo','Álgebra y Geometría','Introducción a la Física','Iniciación a la Programación','Introducción a la Ingeniería','Educación Física I'],
  2:['Álgebra Lineal','Cálculo en una variable','Física General I','Seminario de Programación','Educación Física II','Expresión Oral y Escrita'],
  3:['Matemática III','Física General II','Estructura de Datos y Algoritmos','Redes de Computadores','Inglés Nivel I'],
  4:['Probabilidades y Procesos Aleatorios','Electrónica Digital','Laboratorio de Electrónica Digital','Bases de Datos','Química y Sociedad','Inglés Nivel II'],
  5:['Física General III','Fundamentos de Transmisión de Señales','Diseño y Programación Orientada a Objetos','Análisis y Diseño de Software','Laboratorio de Redes de Computadores','Inglés Nivel III'],
  6:['Matemática IV','Sistemas de Telecomunicaciones','Laboratorio de Comunicaciones','Ingeniería de Software','Teoría de Sistemas Operativos','Inglés Nivel IV'],
  7:['Análisis Numérico','Sistemas Digitales','Laboratorio de Sistemas Digitales','Pensamiento de Diseño en Ingeniería','Disponibilidad y Rendimiento de Sistemas TIC','Inglés Nivel V'],
  8:['Física General IV','Teoría de Comunicaciones Digitales','Criptografía y Seguridad de la Información','Administración de Servicios y Redes de Computadores','Diseño de Aplicaciones Web y Móviles','Inglés Nivel VI'],
  9:['Redes de Acceso y Comunicaciones Ópticas','Minería de Datos','Gestión de Investigación de Operaciones','Simulación de Redes','Seguridad en Redes de Computadores','Redes Inalámbricas'],
  10:['Redes de Sensores','Planificación y Dimensionamiento de Redes de Computadores','Procesamiento Digital de Imágenes','Redes Ópticas WDM','Economía I-A'],
  11:['Memoria Multidisciplinaria: Transversal I','Memoria Multidisciplinaria: Innovación','Proyecto de Titulación'],
  12:['Memoria Multidisciplinaria: Transversal II','Legislación Empresarial','Memoria Multidisciplinaria: Emprendimiento','Memoria de Titulación'],
};

// Ingeniería Civil Telemática (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-civil-telematica/
MALLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-TELEMATICA-2025']={
  1:['Comunicación Efectiva en Español / Inglés I','Educación Física I','Proyecto Inicial','Introducción a la Física','Introducción al Cálculo','Álgebra y Geometría'],
  2:['Comunicación Efectiva en Español / Inglés II','Educación Física II','Introducción a la Programación','Física General Mecánica','Cálculo en una Variable','Álgebra Lineal'],
  3:['Análisis Crítico de Texto','Redes de Computadores','Seminario de Programación','Electricidad y Magnetismo','Cálculo en Varias Variables','Ecuaciones Diferenciales Elementales'],
  4:['Comunicación Efectiva en Español / Inglés III','Electrónica Digital','Algorítmica y Complejidad','Laboratorio de Redes de Computadores','Laboratorio de Electrónica Digital','Calor y Ondas'],
  5:['Práctica en Acción Comunitaria','Administración y Sostenibilidad Organizacional','Administración de Redes','Sistemas Digitales y Estructura de Computadores','Bases de Datos','Fundamentos de Transmisión de Señales'],
  6:['Comunicación Efectiva en Español / Inglés IV','Ingeniería Económica','Análisis y Diseño de Software','Sistemas Operativos para la Infraestructura Telemática','Estadística Computacional','Principios de Comunicaciones'],
  7:['Inglés Disciplinar','Disponibilidad y Rendimiento de Sistemas TIC','Ingeniería de Software','Laboratorio de Comunicaciones','Optimización','Ciencia de Datos'],
  8:['Pensamiento de Diseño en Ingeniería','Ingeniería en Ciberseguridad','Planificación de Infraestructura Telemática','Aplicaciones Web y Móviles','Procesamiento Digital de Imágenes'],
  9:['Gestión de la Innovación','Taller de Memoria I'],
  10:['Gestión del Emprendimiento','Taller de Memoria II'],
};

// Ingeniería Comercial (plan 2025) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-comercial/
MALLAS_USM_EXTRA['USM-INGENIERIA-COMERCIAL-2025']={
  1:['Administración de Empresas','Programación y Tratamiento de Datos para la Gestión','Introducción a la Economía','Comunicación Escrita Textos Clásicos','Álgebra y Geometría','Educación Física I'],
  2:['Bases de Datos para la Gestión','Contabilidad I','Comunicación Oral Obras Clásicas','Pre-Cálculo','Álgebra Lineal','Educación Física II'],
  3:['Taller de Creatividad para el Emprendimiento','Legislación Empresarial','Programación para la Analítica de Gestión','Contabilidad II','Cálculo Diferencial'],
  4:['Taller de Pensamiento de Diseño para el Emprendimiento','Ingeniería Económica','Microeconomía I','Introducción a la Ingeniería Sostenible','Cálculo Integral'],
  5:['Marketing I','Personas y Organizaciones I','Macroeconomía I','Historia Económica','Dirección Tributaria','Probabilidad y Estadística'],
  6:['Personas y Organizaciones II','Econometría','Optimización para la Gestión','Macroeconomía II','Microeconomía II'],
  7:['Evaluación Privada y Social de Proyectos','Entorno Legal de la Empresa','Dirección Estratégica I','Análisis de Datos para los Negocios I','Organización Industrial','Finanzas I'],
  8:['Preparación y Presentación de Proyectos','Marketing II','Dirección Estratégica II','Análisis de Datos para los Negocios II','Gestión de Operaciones','Finanzas II'],
  10:['Seminario de Título'],
};

// Ingeniería de Ejecución en Control e Instrumentación Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ing-ejec-control-instrumentacion/
MALLAS_USM_EXTRA['USM-INGENIERIA-DE-EJECUCION-EN-CONTROL-E-INSTRUMENTACION-INDUSTRIAL']={
  1:['Matemática','Estadística Aplicada','Computación Aplicada'],
  2:['Análisis de Redes Eléctricas','Física','Estructura de Computadores'],
  3:['Electrónica Análogo Digital','Instrumentación y Automatización','Análisis de Sistemas Lineales'],
  4:['Electro Hidroneumática','Control de Procesos','Microprocesadores y Microcontroladores'],
  5:['Comunicación de Datos','Gestión y Control de Calidad','Control Programado','Evaluación de Proyectos'],
  6:['Administración de Empresas','Redes Computacionales','Proyecto y Titulación'],
};

// Ingeniería de Ejecución en Gestión de la Calidad · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ingenieria-de-ejecucion-en-gestion-de-la-calidad/
MALLAS_USM_EXTRA['USM-INGENIERIA-DE-EJECUCION-EN-GESTION-DE-LA-CALIDAD']={
  1:['Administración de Empresas','Computación','Matemática'],
  2:['Comportamiento Organizacional','Procesos y Normas de Calidad','Física','Procesos Industriales'],
  3:['Calidad Total','Logística y Operaciones','Métodos Estadísticos I','Gestión Medio Ambiental'],
  4:['Costos de Calidad','Métodos Estadísticos II','Evaluación de Proyectos'],
  5:['Sistemas de Gestión de Calidad ISO 9000','Auditorías de Calidad','Control Estadístico de Calidad'],
  6:['Mejoramiento Continuo','Liderazgo y Trabajo en Equipo','Proyecto Titulación','Planificación Estratégica'],
};

// Ingeniería de Ejecución en Gestión Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ingenieria-de-ejecucion-en-gestion-industrial/
MALLAS_USM_EXTRA['USM-INGENIERIA-DE-EJECUCION-EN-GESTION-INDUSTRIAL']={
  1:['Administración de Empresas','Computación','Matemática'],
  2:['Matemáticas Financieras','Física','Gestión de Recursos Humanos'],
  3:['Economía','Procesos Industriales I','Estadística Aplicada','Costos Industriales'],
  4:['Procesos Industriales II','Administración de la Producción','Marketing y Comercialización'],
  5:['Finanzas','Gestión y Control de Calidad','Aplicaciones de Informática','Evaluación de Proyectos'],
  6:['Proyecto y Titulación','Legislación Industrial','Planificación Estratégica'],
};

// Ingeniería de Ejecución en Química Mención Control · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ingenieria-de-ejecucion-en-quimica-mencion-control/
MALLAS_USM_EXTRA['USM-INGENIERIA-DE-EJECUCION-EN-QUIMICA-MENCION-CONTROL']={
  1:['Administración de Empresas','Computación','Matemática'],
  2:['Estadística Aplicada','Física','Gestión y Control de la Calidad'],
  3:['Maquinaria Química','Interpretación de Técnicas Analíticas','Termodinámica'],
  4:['Balance de Materia y Energía','Operaciones Unitarias I','Aspectos Ambientales'],
  5:['Operaciones Unitarias II','Laboratorio de Operaciones Unitarias','Evaluación de Proyectos'],
  6:['Proyecto y Titulación','Electrónica','Procesos Industriales'],
};

// Ingeniería de Ejecución en Software · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ingenieria-de-ejecucion-en-software/
MALLAS_USM_EXTRA['USM-INGENIERIA-DE-EJECUCION-EN-SOFTWARE']={
  1:['Administración de Empresas','Fundamentos de Ingeniería de Software','Matemáticas'],
  2:['Física','Metodologías de Análisis','Gestión de Recursos Humanos'],
  3:['Base de Datos','Estadística Aplicada','Metodologías de Diseño e Implementación'],
  4:['Herramientas de Desarrollo','Taller de Análisis de Diseño','Evaluación de Proyectos'],
  5:['Gestión y Control de Calidad','Taller de Herramientas de Desarrollo','Gestión de Proyectos de Software'],
  6:['Proyecto y Titulación','Seminario de Desarrollo de Software','Métodos Ingenieriles para el Desarrollo de Software'],
};

// Ingeniería en Aviación Comercial · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-en-aviacion-comercial/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-AVIACION-COMERCIAL']={
  1:['Álgebra y Geometría','Introducción al Cálculo','Introducción a la Física','Programación','Introducción a la Aeronáutica','Inglés Técnico Aeronáutico','Educación Física I'],
  2:['Álgebra Lineal','Cálculo en una Variable','Física Básica I','Química y Sociedad','Manejo de Tecnologías de la Información y Comunicación','Educación Física II'],
  3:['Matemáticas III','Física Básica II','Administración de Empresas','Inglés Básico Aeronáutico'],
  4:['Probabilidad y Estadística Comercial','Física Básica III','Contabilidad I','Inglés Medio Aeronáutico I','Taller de Integración de Competencias I'],
  5:['Ingeniería Económica','Gestión de Investigación de Operaciones','Economía y Finanzas en Aeronáutica','Ciencias Aeronáuticas I','Inglés Medio Aeronáutico II','Ética Profesional y R.S.E.'],
  6:['Econometría','Recursos Humanos','Empresas Aeronáuticas I','Inglés Avanzado Aeronáutico I','Taller de Integración de Competencias II'],
  7:['Marketing Aeronáutico','Legislación Aeronáutica','Infraestructura y Servicios Aeronáuticos','Ciencias Aeronáuticas II','Inglés Avanzado Aeronáutico II'],
  8:['Liderazgo y Negociación','Seguridad Operacional y SMS','Empresas Aeronáuticas II','Operaciones y Logística Aeronáutica','Inglés Conversacional Aeronáutico','Taller de Integración de Competencias III'],
  9:['Sistemas de Gestión de Calidad','Evaluación de Proyectos Aeronáuticos','Gestión Estratégica','Decisiones Financieras Aeronáuticas','Modern Commercial Aviation (Inglés)','Trabajo de Titulación I'],
  10:['Sistemas Integrados de Gestión en la Industria Aeronáutica','Aeronáutica y Espacio','Casos en la Aviación Comercial','International Aviation Features (Inglés)','Trabajo de Titulación II'],
};

// Ingeniería en Biotecnología · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-en-biotecnologia/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-BIOTECNOLOGIA']={
  1:['Fundamento de la Matemática','Computación Aplicada','Laboratorio de Química General','Química General','Educación Física I','Inglés I'],
  2:['Introducción al Cálculo','Química Cuantitativa','Laboratorio de Química Cuantitativa','Biología Celular','Inglés II','Introducción a la Ingeniería'],
  3:['Matemática de Ingeniería','Introducción a la Física','Análisis Instrumental','Elementos de Fisicoquímica','Bioquímica','Inglés III'],
  4:['Administración de Empresas','Física Mecánica','Introducción a las Operaciones Unitarias en Bioprocesos','Biología Molecular','Ciencias de la Ingeniería I: Termodinámica','Tecnología de la Información y Comunicaciones'],
  5:['Introducción a las Finanzas','Gestión de la Innovación','Estadística','Ciencias de la Ingeniería II: Balance de Materia y Energía','Bioinformática','Microbiología y Virología','Laboratorio de Microbiología'],
  6:['Responsabilidad Social Empresarial y Ética Laboral','Gestión del Emprendimiento','Sistemas Integrados de Gestión','Ciencias de la Ingeniería III: Procesos de Transporte','Técnicas Inmunológicas y Moleculares','Técnicas Biomédicas y Farmacéuticas','Buenas Prácticas de Laboratorio de Ensayo'],
  7:['Gestión de Proyectos','Taller de Ideación y Creatividad (Humanidades I)','Buenas Prácticas de Manufactura y HACCP','Instrumentación en Bioprocesos','Laboratorio de PCR I','Seminario de Título','Educación Física II'],
  8:['Taller Integrado de Ingeniería','Taller de Biorreactores','Laboratorio de PCR II','Proyecto de Título','Liderazgo y Trabajo en Equipo (Humanidades II)'],
};

// Ingeniería en Construcción, con Licenciatura en Ingeniería · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ingenieria-en-construccion-con-licenciatura-en-ingenieria/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-CONSTRUCCION-CON-LICENCIATURA-EN-INGENIERIA']={
  1:['Física I','Matemática I','Computación Aplicada','Química Aplicada'],
  2:['Topografía Avanzada','Matemática II','Física II','Análisis Estructural'],
  3:['Estadística','Hormigón Armado y Pretensado','Mecánica de Suelos y Fundaciones','Ingeniería Hidráulica'],
  4:['Economía','Legislación de la Construcción','Obras Viales','Propuestas y Licitaciones','Estructura en Madera y Acero'],
  5:['Ingeniería Económica','Construcciones Sismorresistentes','Construcciones Industriales','Administración de Obras','Tecnología del Asfalto'],
  6:['Trabajo de Título','Preparación y Evaluación de Proyectos Inmobiliarios','Tasaciones y Expropiaciones','Ingeniería Ambiental'],
};

// Ingeniería en Diseño de Productos (plan 2026) · PDF «Descarga la malla académica» 2026 de usm.cl/admision/carreras/ingenieria-en-diseno-de-productos/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-DISENO-DE-PRODUCTOS-2026']={
  1:['Fundamentos de Programación','Educación Física I','Herramientas de Autogestión para Vida Universitaria','Elementos de Álgebra y Cálculo','Introducción a la Física','Taller I: Ideación'],
  2:['Introducción a la Ingeniería Sostenible','Educación Física II','Álgebra Vectorial y Cálculo Integral','Física Básica: Mecánica','Taller II: Prototipado y Validación','Fundamentos y Evolución del Diseño de Productos'],
  3:['Elementos de Cálculo en Varias Variables','Física Básica: Oscilaciones, Ondas y Termodinámica','Diseño en Ingeniería','Taller III: Diseño de Servicios','Gráfica y Comunicación Digital'],
  4:['Elementos de Mecánica y Resistencia de Materiales','Cálculo Vectorial y Elementos de Ecuaciones Diferenciales','Física Básica: Electromagnetismo y Óptica','Taller IV: Diseño para la Sostenibilidad','Estadística para Investigación de Usuarios'],
  5:['Procesos de Manufactura sin Arranque de Viruta','Economía IA','Modelación Digital 3D','Gestión de Calidad en Productos y Servicios','Taller V: Diseño Centrado en Usuarios'],
  6:['Procesos de Taller y Manufactura','Fundamentos de Calor y Fluidos','Administración y Sostenibilidad Organizacional','Animación Digital 3D','Taller VI: Diseño Basado en Datos'],
  7:['Métodos Avanzados de Manufacturas','Gestión de Proyectos','Marketing I','Laboratorio de Experiencia Usuaria y Ergonomía','Seminario I: Diseño de Sistema Producto-Servicio'],
  8:['Fundamentos de Finanzas','Gestión y Visualización de Información','Estrategias en Ingeniería en Diseño','Emprendimiento y Organizaciones Innovativas','Seminario II: Diseño de Futuros'],
  9:['Seminario III: Investigación en Diseño','Taller de Título I: Investigación y Propuesta Inicial'],
  10:['Seminario IV: Portafolio Profesional','Taller de Título II: Desarrollo y Validación'],
};

// Ingeniería en Fabricación y Diseño Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-en-fabricacion-y-diseno-industrial/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-FABRICACION-Y-DISENO-INDUSTRIAL']={
  1:['Matemática I','Física I','Materiales de Ingeniería','Normalización y Dibujo de Ingeniería I','Historia y Evolución de la Tecnología','Introducción a la Ingeniería en Diseño y Manufactura','Tecnología de la Información'],
  2:['Matemática II','Física II','Resistencia de Materiales','Normalización y Dibujo de Ingeniería II','Sistemas Tecnológicos','Dibujo Asistido por Computación I'],
  3:['Matemática de Ingeniería','Termodinámica','Análisis de Esfuerzos I CAE','Procesos y Equipos Industriales I','Taller de Procesos I','Prevención de Riesgos','Dibujo Asistido por Computación II'],
  4:['Estadística','Mecánica de Fluidos','Análisis de Esfuerzos II CAE','Procesos y Equipos Industriales II','Taller de Procesos II','Ergonomía','Taller de Diseño de Productos I','Administración de la Producción','Inglés I'],
  5:['Software de Especialización','Diseño de Plantas Industriales (Ing. Básica)','Taller de Procesos III','Innovación y Emprendimiento','Taller de Diseño de Productos II','Gestión de Calidad','Inglés II'],
  6:['Gestión del Conocimiento','Diseño de Equipos Industriales (Ing. Detalles)','Taller de Procesos IV','Economía y Finanzas','Taller de Diseño de Productos III','Metodología de la Investigación','Inglés III'],
  7:['Innovación Acelerada','Seminario de Título','Electricidad Aplicada','Evaluación de Proyectos','Taller de Diseño de Productos Ecológicos','Gestión del Medio Ambiente','Inglés IV'],
  8:['Desarrollo de Nuevos Productos','Administración y Control de Proyectos','Instrumentación y Control','Proyecto de Título','Gestión Estratégica','Gestión del Capital Humano'],
};

// Ingeniería en Informática · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-en-informatica/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-INFORMATICA']={
  1:['Fundamento de la Matemática','Introducción a la Ingeniería','Computación Aplicada','Educación Física I','Humanidades I: Competencias Clave para el Desarrollo Personal','Inglés I'],
  2:['Introducción al Cálculo','Química y Sociedad','Ciencias de la Ingeniería I: Estructura de Datos','Educación Física II','Humanidades II: Competencias para el Desarrollo Profesional','Inglés II'],
  3:['Matemática de Ingeniería','Introducción a la Física','Ciencias de la Ingeniería II: Lenguaje de Programación','Arquitectura y Organización de Computadores','Bases de Datos','Inglés III'],
  4:['Administración de Empresas','Física Mecánica','Ciencias de la Ingeniería III: Análisis y Diseño de Software','Sistemas Operativos','Taller Lenguaje de Programación','Estadística'],
  5:['Introducción a las Finanzas','Gestión de la Innovación','Sistemas Integrados de Gestión','Redes de Computadores','Ingeniería de Software','Ciencias de Datos'],
  6:['Responsabilidad Social Empresarial y Ética Laboral','Gestión del Emprendimiento','Gestión de Proyectos','Taller de Administración de Sistemas','Inteligencia de Negocios','Visualización'],
  7:['Proyecto de Software I','Seminario de Título'],
  8:['Proyecto de Software II','Proyecto de Título'],
};

// Ingeniería en Mantenimiento Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-en-mantenimiento-industrial/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL']={
  1:['Fundamento de la Matemática','Introducción a la Física','Prevención de Riesgos','Introducción a la Ingeniería','Educación Física I','Gráficas en Ingeniería'],
  2:['Introducción al Cálculo','Física Mecánica','Computación Aplicada','Inglés I','Educación Física II','Mediciones Mecánicas'],
  3:['Matemática de Ingeniería','Estática','Taller de Mantenimiento Industrial','Inglés II','Química y Sociedad','Termodinámica y Transferencia de Calor'],
  4:['Estadística','Mecánica de Materiales','Inglés III','Administración General','Taller de Mantenimiento Neumático y Oleohidráulicos'],
  5:['Tecnología de la Información y Comunicación','Elementos de Máquina','Introducción a Finanzas','Gestión de Proyectos','Mecánica de Fluidos'],
  6:['Gestión de Activos','Ingeniería de Mantenimiento','Mantenimiento a Equipos Estáticos','Orientación al Servicio de Mantenimiento','Sistemas Integrados de Gestión'],
  7:['Ingeniería de Confiabilidad I','Gestión de la Cadena de Suministros','Gestión de la Innovación','Seminario de Título'],
  8:['Ingeniería de Confiabilidad II','Gestión de Operaciones','Responsabilidad Social Empresarial y Ética Laboral','Gestión de Emprendimiento','Proyecto de Título'],
};

// Ingeniería en Mantenimiento Industrial, con Licenciatura en Ingeniería · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ingenieria-en-mantenimiento-industrial-con-licenciatura-en-ingenieria/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL-CON-LICENCIATURA-EN-INGENIERIA']={
  1:['Computación Aplicada','Matemática de Ingeniería','Química y Sociedad','Gestión de Proyectos'],
  2:['Estadística','Termodinámica y Transferencia de calor','Introducción a Finanzas','Gestión de la Innovación'],
  3:['Mecánica de Materiales','Mecánica de Fluidos','Responsabilidad Social Empresarial y Ética Laboral','Gestión de la Cadena de Suministros'],
  4:['Gestión de Activos','Elementos de Máquina'],
  5:['Ingeniería de Confiabilidad I','Ingeniería de Mantenimiento','Mantenimiento a Equipos Estáticos'],
  6:['Ingeniería de Confiabilidad II','Gestión de Operaciones','Gestión del Emprendimiento','Proyecto de Título'],
};

// Ingeniería en Prevención de Riesgos Laborales y Ambientales · tabla «Plan de Estudios» de usm.cl/admision/carreras/ingenieria-en-prevencion-de-riesgos-laborales-y-ambientales/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-PREVENCION-DE-RIESGOS-LABORALES-Y-AMBIENTALES']={
  1:['Fundamentos de Prevención de Riesgos','Matemática I','Física I','Introducción a la Ingeniería','Inglés','Fundamentos de Medio Ambiente','Tecnologías de la Información'],
  2:['Riesgos Industriales','Matemática II','Física II','Administración de la Producción','Química General','Biología Humana','Competencias Laborales'],
  3:['Psicología','Administración de Riesgos','Estadística','Mantención de Sistemas Productivos','Control y Combate de Incendios','Toxicología','Dibujo Industrial'],
  4:['Ergonomía','Riesgos Eléctricos','Gestión de Calidad','Transporte de Sustancias Peligrosas','Ciencias del Peligro','Higiene Industrial I','Generadores de Vapor'],
  5:['Legislación Laboral','Matemática de Ingeniería I','Expresión Oral y Escrita','Procesos Productivos','Medicina Ocupacional','Laboratorio de Higiene Industrial'],
  6:['Legislación Ambiental','Termodinámica y Fuentes de Energía','Matemática de Ingeniería II','Química Ambiental','Gestión de Capital Humano','Metodología de la Investigación','Prevención de Riesgos en Faenas Mineras','Química Industrial'],
  7:['Gestión del Medio Ambiente','Laboratorio de Ergonomía','Laboratorio de Higiene Ambiental','Introducción a la Economía y Finanzas','Manejo y Tratamiento de Emisiones y Residuos','Mecánica de Fluidos','Higiene Industrial II','Taller de la Especialidad'],
  8:['Proyecto de Título','Sistemas Integrados de Gestión','Innovación y Emprendimiento','Evaluación de Proyectos','Gestión Estratégica','Ventilación Industrial','Seguros y Riesgos Patrimoniales'],
};

// Ingeniería en Proyectos de Ingeniería, con Licenciatura en Ingeniería de Proyectos · tabla «Plan de Estudios» de usm.cl/admision/carreras-vespertinas/ing-proy-ing/
MALLAS_USM_EXTRA['USM-INGENIERIA-EN-PROYECTOS-DE-INGENIERIA']={
  1:['Introducción al Cálculo','Química de Sociedad','Computación Aplicada'],
  2:['Administración de Empresas','Responsabilidad Social Empresarial y Ética Laboral','Física Mecánica','Matemática de Ingeniería'],
  3:['Introducción a las Finanzas','Resistencia de Materiales Aplicada al Diseño','Gestión de Proyectos','Gestión de la Innovación'],
  4:['Estadística','Termodinámica','Evaluación de Proyectos'],
  5:['Seminario de Título','Mecánica de Fluidos','Dirección Estratégica de Proyectos','Sistemas Integrados de Gestión'],
  6:['Proyecto de Título','Modelación y Administración de información Industrial Gráfica','Liderazgo y Trabajo en Equipo','Gestión del Emprendimiento'],
};

// Licenciatura en Astrofísica · tabla «Plan de Estudios» de usm.cl/admision/carreras/licenciatura-en-astrofisica/
MALLAS_USM_EXTRA['USM-LICENCIATURA-EN-ASTROFISICA']={
  1:['Física General I','Matemática I','Química y Sociedad','Introducción a la Astrofísica','Educación Física I'],
  2:['Física General II','Matemática II','Programación','Instrumentación Científica','Educación Física II','Visión Trascendente del Quehacer Humano'],
  3:['Física General III','Matemática III','Física Experimental','Visión Inmanente del Quehacer Humano','Inglés I'],
  4:['Física General IV','Matemática IV','Probabilidad y Estadística','Mecánica Intermedia I','Inglés II'],
  5:['Campos Electromagnéticos I','Termodinámica y Mecánica Estadística','Métodos de la Física Matemática','Medio Circumestelar y Sistemas Planetarios','Inglés III'],
  6:['Campos Electromagnéticos II','Estructura Atómica y Nuclear I','Análisis Numérico','Estructura y Evolución Estelar','Inglés IV'],
  7:['Astropartículas','Astronomía Computacional I','Astrofísica Extragaláctica','El método científico'],
  8:['Cosmología','Astronomía Computacional II','Seminario de Grado'],
};

// Licenciatura en Ciencias, mención Química · tabla «Plan de Estudios» de usm.cl/admision/carreras/licenciatura-en-ciencias-mencion-quimica/
MALLAS_USM_EXTRA['USM-LICENCIATURA-EN-CIENCIAS-MENCION-QUIMICA']={
  1:['Introducción a la Ingeniería','Introducción a la Física','Matemática I','Educación Física I','Química y Sociedad'],
  2:['Física General I','Matemática II','Educación Física II','Programación'],
  3:['Física General II','Química General I','Matemática III','Inglés Científico Tecnológico I','Química General II'],
  4:['Física General III','Laboratorio Química General','Matemática IV','Química Inorgánica I','Fisicoquímica I','Inglés Científico Tecnológico II'],
  5:['Física General IV','Química Analítica Cuantitativa I','Fisicoquímica II','Química Orgánica I','Laboratorio Química Inorgánica I'],
  6:['Fisicoquímica III','Química Orgánica II','Laboratorio Química Orgánica I','Química Analítica Cuantitativa II'],
  7:['Análisis Químico Instrumental I','Probabilidades y Estadística','Laboratorio Química Inorgánica II','Química Inorgánica II'],
  8:['Análisis Químico Instrumental II','Laboratorio Fisicoquímica','Laboratorio Química Orgánica II'],
  9:['Unidades de Investigación'],
};

// Licenciatura en Física · tabla «Plan de Estudios» de usm.cl/admision/carreras/licenciatura-en-fisica/
MALLAS_USM_EXTRA['USM-LICENCIATURA-EN-FISICA']={
  1:['Física General I','Matemática I','Química y Sociedad','Introducción a la Física Contemporánea','Educación Física I'],
  2:['Física General III','Matemática II','Programación','Instrumentación Científica','Educación Física II'],
  3:['Física General II','Matemática III','Física Experimental','Inglés I'],
  4:['Física General IV','Matemática IV','Probabilidad y Estadística','Mecánica Intermedia I','Inglés II'],
  5:['Campos Electromagnéticos I','Termodinámica y Mecánica Estadística','Métodos de la Física Matemática','Mecánica Intermedia II','Inglés III'],
  6:['Campos Electromagnéticos II','Física Cuántica I','Física Experimental Avanzada','Análisis Numérico','Inglés IV'],
  7:['Física Cuántica II','Introducción a la Física de Alta Energía','Física Computacional','El Método Científico'],
  8:['Introducción a la Física de la Materia Condensada','Seminario de Grado'],
};

// Químico · tabla «Plan de Estudios» de usm.cl/admision/carreras/quimico/
MALLAS_USM_EXTRA['USM-QUIMICO']={
  1:['Introducción a la Ingeniería','Química y Sociedad','Introducción a la Física','Matemática I','Educación Física I'],
  2:['Física Básica I','Matemática II','Educación Física II','Programación'],
  3:['Física Básica II','Química General I','Química General II','Matemática III','Inglés Científico Tecnológico I','Laboratorio de Química General'],
  4:['Física Básica III','Química Orgánica I','Matemática IV','Química de Procesos','Química Inorgánica I'],
  5:['Fisicoquímica I','Química Analítica Cuantitativa I','Laboratorio de Química Inorgánica I','Química Orgánica II','Mecánica de Fluidos','Inglés Científico Tecnológico II'],
  6:['Fisicoquímica II','Química Analítica Cuantitativa II','Laboratorio de Química Orgánica I','Química Inorgánica II','Transferencia de Calor'],
  7:['Fisicoquímica III','Transferencia de Materia','Instrumentación Químico Analítica','Síntesis Orgánica'],
  8:['Análisis Químico Instrumental I','Laboratorio de Procesos','Economía','Laboratorio de Química Orgánica II','Laboratorio de Fisicoquímica'],
  9:['Administración General','Análisis y Diseño de Experimentos Industriales','Análisis Químico Instrumental II','Laboratorio de Química Inorgánica III'],
};

// Técnico Universitario Dibujante Proyectista · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-dibujante-proyectista/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-DIBUJANTE-PROYECTISTA']={
  1:['Elementos de la Matemática','Introducción a la Física','TIC’s Aplicadas a la Planificación de Proyectos','Dibujo Técnico','Dibujo Asistido por Computador','Tecnología de los Materiales'],
  2:['Matemática Aplicada','Inglés I','Dibujo de Ingeniería','Mecánica Técnica','Gestión de Calidad','Dibujo de Construcción y Estructuras','Educación Física'],
  3:['Obras Civiles','Diseño Asistido por Computador','Resistencia de Materiales','Creatividad y Diseño Industrial','Proyecto de Instalaciones Domiciliarias','Mecánica de Fluidos e Hidráulica','Administración y Gestión de RRHH'],
  4:['Ingeniería Asistida por Computador','Diseño de Hormigón Armado','Proyectos Industriales','Proyectos de Ingeniería Eléctrica','Diseño de partes y Equipos','Topografía'],
};

// Técnico Universitario en Administración de Empresas · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-administracion-de-empresas/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-ADMINISTRACION-DE-EMPRESAS']={
  1:['Educación Física','Administración y Organizaciones','Introducción a la Programación','Comunicación Efectiva en Español e Inglés I','Elementos de la Matemática','Comunicación Escrita para la Administración'],
  2:['Economía I','Gestión de Personas','Contabilidad Financiera','Comunicación Efectiva enEspañol e Inglés II','Matemática Aplicada','Comunicación Oral para la Gestión'],
  3:['Economía II','Análisis Financiero','Procesamiento de Datosy Sistemas','Costos y Presupuestos','Gestión de Ventas y Clientes','Procesos y Logística'],
  4:['Derecho y Tributación','Control de Gestión','Ética y Sostenibilidad','Taller de Innovación y Emprendimiento','Marketing Digital'],
};

// Técnico Universitario en Alimentos · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-alimentos/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-ALIMENTOS']={
  1:['Elementos de la Matemática','Educación Física','Química General','Laboratorio Química General','Operaciones en Industrias de Alimentos I','Biología'],
  2:['Matemática Aplicada','Introducción a la Física','Química de los Alimentos','Normativa de Alimentos','Operaciones en Industrias de Alimentos II','Microbiología General'],
  3:['Química Cuantitativa','Inglés','Laboratorio de Química Cuantitativa','Microbiología de Alimentos','Laboratorio Preparación de Alimentos I','Gestión y Control de Calidad'],
  4:['Laboratorio de Análisis de Alimentos','HACCP e Inocuidad de Alimentos','Bioprocesos y Desinfección Industrial','Laboratorio Preparación de Alimentos II','Laboratorio de Control de Alimentos'],
};

// Técnico Universitario en Automatización y Control · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-automatizacion-y-control/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-AUTOMATIZACION-Y-CONTROL']={
  1:['Elementos de la Matemática','Educación Física','Laboratorio de Redes Eléctricas','Redes Eléctricas I','Electrónica Industrial I','Algoritmos y Programación'],
  2:['Matemática Aplicada','Introducción a la Física','Inglés I','Redes Eléctricas II','Electrónica Industrial II','Instrumentación y Normas'],
  3:['Procesos Industriales','Controladores Industriales','Inglés II','Máquinas Eléctricas','Sistemas de Comunicación','Instalaciones Eléctricas Inteligentes'],
  4:['Mantenimiento de Equipos de Automatización','Proyectos de Automatización','Accionamientos Electrohidroneumáticos','ERNC y Eficiencia Energética','Automatización Industrial'],
};

// Técnico Universitario en Biotecnología · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-biotecnologia/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-BIOTECNOLOGIA']={
  1:['Elementos de las Matemáticas','Educación Física','Química General','Laboratorio de Química General','Biotecnología y Bioética','Biología celular'],
  2:['Matemática Aplicada','Introducción a la Física','Química Cuantitativa','Laboratorio de Química Cuantitativa','Microbiología y Virología','Biología Molecular'],
  3:['Biotecnología Industrial y Biorreactores','Operaciones Unitarias','Análisis Instrumental','Biotecnología Vegetal y Agrícola','Inglés I','Técnicas Inmunológicas y Moleculares'],
  4:['Laboratorio de Biorreactores','Procesos Biotecnológicos en Alimentos y Medio Ambiente','Control de la Calidad de Procesos y Productos','Laboratorio Cultivo Vegetal','Técnicas Biomédicas y Farmacéuticas','Laboratorio de PCR'],
};

// Técnico Universitario en Ciencia de Datos · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-ciencia-de-datos/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-CIENCIA-DE-DATOS']={
  1:['Elementos de la Matemática','Educación Física I','Comunicación Efectiva y Liderazgo','Inglés I','Introducción a la Ciencia de Datos','Pensamiento Computacional'],
  2:['Matemática Aplicada','Educación Física II','Estadística Descriptiva','Inglés II','Preprocesamiento de Datos','Estructura de Datos'],
  3:['Base de Datos','Administración y Sostenibilidad Organizacional','Visualización de Datos e Información','Estadística Aplicada','Minería de Datos','Taller de Herramientas para el Procesamiento de Datos'],
  4:['Base de Datos Avanzadas','Taller de Big Data','Inteligencia de Negocios','Seguridad de los Datos e Información','Machine Learning','Taller de Ciencia de Datos'],
};

// Técnico Universitario en Construcción · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-construccion/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-CONSTRUCCION']={
  1:['Elementos de la Matemática','Inglés I','Introducción a la Física','Dibujo de Construcción','Materiales de Construcción','Tecnología del Hormigón'],
  2:['Matemática Aplicada','Topografía I','Edificación I','Tecnología de la Madera','Mecánica de Suelos','Aplicación de Metodología BIM'],
  3:['Resistencia de Materiales','Topografía II','Edificación II','Cubicación y Presupuesto','Hidráulica','Instalaciones Domiciliarias I','Educación Física'],
  4:['Planificación y Control de Obra','Instalaciones Domiciliarias II','Obras Civiles y Viales','Estructuras Metálicas','Construcción Sustentable','Hormigón Armado'],
};

// Técnico Universitario en Electricidad · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-electricidad/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-ELECTRICIDAD']={
  1:['Elementos de la Matemática','Introducción a la Física','Redes Eléctricas I','Laboratorio de Redes Eléctricas','Educación Física','Inglés I'],
  2:['Matemática Aplicada','Máquinas Eléctricas I','Redes Eléctricas II','Instalaciones Eléctricas I','Electrónica Industrial I','Inglés II'],
  3:['Protecciones Eléctricas I','Máquinas Eléctricas II','Control de Accionamientos Eléctricos I','Instalaciones Eléctricas II','Electrónica Industrial II','Seguridad Eléctrica'],
  4:['Protecciones Eléctricas II','Mantenimiento Eléctrico','Control de Accionamientos Eléctricos II','Proyecto de Instalaciones Eléctricas','Energías Renovables y Eficiencia Energética'],
};

// Técnico Universitario en Electrónica · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-electronica/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-ELECTRONICA']={
  1:['Elementos de la Matemática','Inglés I','Programación','Circuito de Corriente Continua','Laboratorio de Circuitos Eléctricos I','Sistemas Digitales'],
  2:['Matemática Aplicada','Introducción a la Física','Electrónica I','Circuitos de Corriente Alterna','Laboratorio de Circuitos Eléctricos II','Microcontroladores'],
  3:['Educación Física','Comunicación Efectiva y Liderazgo','Electrónica II','Instrumentación Industrial','Electrónica Industrial','Controladores Lógicos Programables'],
  4:['Preparación de Proyectos','Redes Computacionales e Industriales','Electrónica No Lineal','Sistemas de Telecomunicaciones','Control de Máquinas Eléctricas','Automatización y Control'],
};

// Técnico Universitario en Energías Renovables · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-energias-renovables/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-ENERGIAS-RENOVABLES']={
  1:['Elementos de la Matemática','Inglés I','Riesgos Eléctricos y Mecánicos','Dibujo Técnico para Energías Renovables','Fundamentos de Electricidad','Fundamentos de Energías Renovables'],
  2:['Matemática Aplicada','Introducción a la Física','Educación Física','Automatización en Energías Renovables','Electricidad Aplicada I','Instalación de Equipos y Sistemas de Energía Solar Fotovoltaica'],
  3:['Mecánica Técnica','Fundamentos de la Mecánica de Fluidos y Termodinámica','Preparación de Proyectos de Especialidad','Alternativas Energéticas','Electricidad Aplicada II','Instalación de Equipos y Sistemas de Energía Solar Térmica'],
  4:['Introducción a los Sistemas de Gestión','Administración y Control de Plantas de Energías Renovables','Proyectos Energéticos','Instalación de Equipos y Sistemas de Energía Eólica','Eficiencia Energética','Mantención de Equipos y Sistemas de Energía Renovables'],
};

// Técnico Universitario en Informática · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-informatica/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-INFORMATICA']={
  1:['Elementos de la Matemática','Inglés I','Educación Física','Análisis de Sistemas de Información','Programación','Introducción a la Informática y Computación'],
  2:['Matemática Aplicada','Inglés II','Análisis y Diseño Orientado a Objeto','Diseño de Sistemas de Información','Estructuras de Datos','Programación Orientada a Evento'],
  3:['Taller de Sistemas de Información I','Inglés III','Programación Orientada a Objeto','Diseño y Programación Orientada a la Web','Bases de Datos','Arquitectura y Organización de Computadores'],
  4:['Taller de Sistemas de Información II','Humanidades','Desarrollo de Aplicaciones Móviles','Taller de Desarrollo de Software','Sistemas Operativos'],
};

// Técnico Universitario en Mantenimiento Aeronáutico · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-mantenimiento-aeronautico/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-MANTENIMIENTO-AERONAUTICO']={
  1:['Elementos de la Matemática','Introducción a la Física','Tecnologías de los Materiales Aeronáuticos','Dibujo Técnico','Educación Física','Inglés Técnico I'],
  2:['Matemática Aplicada','Gestión del Mantenimiento Aeronáutico','Aerodinámica','Sistemas Eléctricos','Estructuras y Sistemas','Inglés Técnico II'],
  3:['Sistemas Digitales','Seguridad Operacional y SMS','Hidroneumática','Motores recíprocos y Hélices','Sistemas Electrónicos','Inglés Técnico III'],
  4:['Microprocesadores','Ala Rotatoria','Aviónica','Motores a Turbina','Inglés Conversacional'],
};

// Técnico Universitario en Mantenimiento Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-mantenimiento-industrial/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-MANTENIMIENTO-INDUSTRIAL']={
  1:['Elementos de la Matemática','Mediciones Mecánicas','Procesos Industriales','Taller de Reparaciones Mecánicas','Fundamentos de la Electrotecnia','Dibujo Técnico'],
  2:['Matemática Aplicada','Introducción a la Física','Educación Física','Tecnologías de los Materiales','Soldadura','Taller de Mantenimiento'],
  3:['Logística','Mecánica Técnica','Inglés I','Fundamentos de la Mecánica de Fluidos y Termodinámica','Mantenimiento Predictivo','Gestión del Mantenimiento','Introducción a los Sistemas de Gestión'],
  4:['Preparación de Proyectos de Especialidad','Componentes de Máquinas','Inglés II','Mantenimiento de Máquinas Térmicas','Mantenimiento Neumático y Oleohidráulico','Mantenimiento a Equipos Móviles'],
};

// Técnico Universitario en Mecánica Automotriz · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-mecanica-automotriz/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-MECANICA-AUTOMOTRIZ']={
  1:['Elementos de la Matemática','Introducción a la Física','Mediciones Mecánicas','Inglés I','Principios de la Electrotécnica Automotriz','Introducción a la Mecánica Automotriz'],
  2:['Matemática Aplicada','Fundamentos de la Mecánica de Fluidos y Termodinámica','Tecnología de los Materiales','Control Electrónico Automotriz','Electricidad Aplicada','Motores de Combustión Interna','Combustibles y Lubricantes'],
  3:['Mecánica Técnica','Sistemas Hidroneumáticos','Educación Física','Sistema y Diagnóstico OTTO','Sistema y Diagnóstico Diésel','Chasis','Sistema de Frenos'],
  4:['Laboratorio de Máquinas','Preparación de Proyectos de Especialidad','Gestión del Mantenimiento','Electromovilidad','Taller Mantenimiento Automotriz','Transmisiones'],
};

// Técnico Universitario en Mecánica Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-mecanica-industrial/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-MECANICA-INDUSTRIAL']={
  1:['Elementos de la Matemática','Introducción a la Física','Inglés I','Mediciones Mecánicas','Tecnologías de los Materiales','Dibujo Técnico'],
  2:['Matemática Aplicada','Fundamentos de la Electrotecnia','Educación Física','Taller de Mantenimiento','Taller Máquinas Herramientas','Introducción a los Sistemas de Gestión'],
  3:['Fundamentos de la Mecánica de Fluidos Y Termodinámica','Mecánica Técnica','Inglés II','Electro Oleoneumática','Mantenimiento Predictivo','Dibujo Asistido por Computador'],
  4:['Preparación de Proyectos de Especialidad','Componentes de Máquinas','Procesos Industriales','Fundamento de Automatismo y Control','Soldadura','CNC – CAD – CAM'],
};

// Técnico Universitario en Minería y Metalurgia · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-mineria-y-metalurgia/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-MINERIA-Y-METALURGIA']={
  1:['Elementos de la Matemática','Introducción a la Física','Seguridad e Higiene Industrial','Dibujo Técnico','Introducción a la Minería y Metalurgia','Mediciones Mecánicas'],
  2:['Matemática Aplicada','Inglés I','Tecnologías de los Materiales','Fundamentos de la Mecánica de Fluidos y Termodinámica','Geología General','Preparación Mecánica'],
  3:['Perforación y Tronadura','Mecánica Técnica','Fundamentos de la Electrotecnia','Carguío y Transporte','Introducción a los Sistemas de Gestión','Concentración de Minerales','Educación Física'],
  4:['Preparación de Proyectos de Especialidad','Instrumentación y Control','Procesos Industriales Mineros','Métodos de Explotación','Laboratorio Hidrometalúrgico','Procesos Metalúrgicos'],
};

// Técnico Universitario en Proyectos de Ingeniería · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-proyectos-de-ingenieria/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-PROYECTOS-DE-INGENIERIA']={
  1:['Elementos de la Matemática','Tecnología de los Materiales','Normalización y Dibujo de Ingeniería Asistida por Computador','Inglés I','Taller de Maquetas Tridimensional','Educación Física'],
  2:['Matemática Aplicada','Introducción a la Física','Modelado Tridimensional','Plantas y Montaje Industrial','Dibujo de Ingeniería de Plantas','Inglés II'],
  3:['Mecánica Aplicada','Proyectos de Tuberías','Modelación y Administración de Información Industrial','Obras Civiles y Topografía','Planificación y Control de Proyecto I','Dibujo Eléctrico'],
  4:['Costo y Presupuesto','Proyectos Estructurales','Modelación y Análisis de Esfuerzos','Procesos y Equipos Industriales','Planificación y Control de Proyectos II'],
};

// Técnico Universitario en Química, mención Química Analítica · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-quimica-mencion-quimica-analitica/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-QUIMICA-MENCION-QUIMICA-ANALITICA']={
  1:['Elementos de la Matemática','Educación Física','Química General','Laboratorio de Química General','Introducción a la Química Analítica','Biología General'],
  2:['Matemática Aplicada','Introducción a la Física','Química Analítica Cuantitativa','Laboratorio de Química Analítica Cuantitativa','Química Orgánica'],
  3:['Análisis Instrumental I','Inglés I','Laboratorio de Análisis Instrumental I','Laboratorio de Análisis Industrial I','Biotecnología','Operaciones Unitarias'],
  4:['Análisis Instrumental II','Contaminación y Normativa','Laboratorio de Análisis Instrumental II','Laboratorio de Análisis Industrial II','Tratamiento de Residuos Industriales','Química Industrial'],
};

// Técnico Universitario en Química, mención Química Industrial · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-quimica-mencion-quimica-industrial/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-QUIMICA-MENCION-QUIMICA-INDUSTRIAL']={
  1:['Elementos de la Matemática','Educación Física','Introducción a la Física','Inglés I','Química General','Laboratorio de Química General'],
  2:['Matemática Aplicada','Biología General','Introdución a la Metrología','Química Orgánica e Inorgánica','Introducción a la Química Analítica','Operaciones Unitarias'],
  3:['Control Estadístico de Procesos','Biotecnología','Química Analítica Cuantitativa Aplicada','Laboratorio de Química Analítica Cuantitativa Aplicada','Laboratorio de Industrias Químicas I','Procesos Industriales'],
  4:['Control de la Calidad','Logística y Operaciones','Laboratorio de Industrias Químicas II','Análisis Instrumental','Laboratorio de Análisis Instrumental','Control del Medio Ambiente'],
};

// Técnico Universitario en Robótica y Mecatrónica · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-robotica-y-mecatronica/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-ROBOTICA-Y-MECATRONICA']={
  1:['Elementos de la Matemática','Circuitos de Corriente Continua','Introducción a la Mecatrónica','Metrología','Introducción a la Física','Programación','Educación Física'],
  2:['Matemática Aplicada','Circuitos de Corriente Alterna','Microcontroladores','Dibujo Asistido por Computador','Mecánica de los Materiales','Electrónica Análogo Digital'],
  3:['Inglés I','Electrónica de Potencia','Control Programable','Robótica I','Sistema Óleo-Neumáticos','Comunicación Industrial'],
  4:['Inglés II','Control de Procesos Industriales','Manufactura Flexible','Robótica II','Mecanizado CNC'],
};

// Técnico Universitario en Telecomunicaciones y Redes · tabla «Plan de Estudios» de usm.cl/admision/carreras/tecnico-universitario-en-telecomunicaciones-y-redes/
MALLAS_USM_EXTRA['USM-TECNICO-UNIVERSITARIO-EN-TELECOMUNICACIONES-Y-REDES']={
  1:['Elementos de la Matemática','Comunicación Efectiva y Liderazgo','Redes Computacionales I','Hardware y Sistemas Operativos','Teoría de Redes Eléctricas','Sistemas Digitales'],
  2:['Matemática Aplicada','Laboratorio de Sistemas Operativos','Redes Computacionales II','Introducción a la Física','Electrónica General','Programación'],
  3:['Inglés I','Sistemas de Telecomunicaciones','Redes Computacionales III','Sistemas Embebidos','Sistemas de Telefonía','Educación Física'],
  4:['Preparación de Proyectos','Redes Inalámbricas','Redes Computacionales IV','Administración de Redes','Ciberseguridad','Administración de Sistemas'],
};

// Siglas por malla: el mismo ramo tiene otra sigla en otro plan. Solo las mallas
// cuyo departamento publica un plan con código (docs/mallas-usm.md, «Siglas»).
// Solo siglas: los créditos cambiarían el promedio general y van aparte.
var SIGLAS_USM_EXTRA={};
SIGLAS_USM_EXTRA['USM-ARQUITECTURA']={
  'Taller de Introducción a la Arquitectura':'ARQ101', 'Matemáticas I':'MAT050', 'Introducción a la Física':'FIS100',
  'Educación Física I':'EFI100', 'Matemáticas II':'MAT051', 'Física Básica para Arquitectos':'FIS103',
  'Educación Física II':'EFI101', 'Taller Espacio Urbano':'ARQ251', 'Teoría e Historia de la Ciudad':'ARQ211',
  'Matemáticas III':'MAT052', 'Conceptos de Estructuras':'IAO261', 'Geometría Arquitectónica':'ARQ241',
  'Taller Espacio Intermedio y Clima':'ARQ252', 'Teoría e Historia de la Arquitectura Vernácula':'ARQ212', 'Cultura Urbana Contemporánea':'ARQ222',
  'Métodos Computacionales en Arquitectura':'ARQ232', 'Análisis Aproximado':'IAO262', 'Tecnologías Sustentables':'ARQ242',
  'Taller Modelación del Espacio':'ARQ351', 'Teoría e Historia de la Representación en Arquitectura':'ARQ311', 'Estrategias de Intervención Territorial':'ARQ321',
  'Taller de Métodos Computacionales en Arquitectura':'ARQ331', 'Suelo y Fundaciones':'IAO361', 'Sistemas Constructivos Básicos':'ARQ341',
  'Taller Espacio y Tectónica':'ARQ352', 'Teoría e Historia de la Construcción':'ARQ312', 'Economía IA':'ICS733',
  'Estructuras Sismorresistentes':'IAO362', 'Pre-Práctica, Administración y Programación de Obra':'ARQ342', 'Taller Avanzado I':'ARQ451',
  'Marketing e Investigación de Mercados':'ILN321', 'Instalaciones Sanitarias, Eléctricas y de Clima':'ARQ441', 'Taller Avanzado II':'ARQ452',
  'Evaluación de Proyectos Inmobiliarios':'ILN272', 'Hormigón Armado':'IAO462', 'Taller Avanzado III':'ARQ551',
  'Gestión Territorial':'ARQ521', 'Estructuras de Acero':'IAO561', 'Sistemas Constructivos Complejos':'ARQ541',
  'Proyecto de Titulación':'ARQ650',
};
SIGLAS_USM_EXTRA['USM-ARQUITECTURA-2026']={
  'Fundamentos de Proyecto':'ARQ10225', 'Conceptos y Análisis de Arquitectura y Ciudad':'ARQ10125', 'Geometría y Pensamiento Espacial':'MAT73425',
  'Fundamentos de la Física':'FIS72525', 'Introducción al Cálculo para Arquitectura':'MAT73525', 'Educación Física I':'EFI200',
  'Contexto e Ideación de Proyecto':'ARQ1032', 'Introducción a la T&H de la Arquitectura':'ARQ10625', 'Geometría Descriptiva':'ARQ10525',
  'Física del Entorno':'FIS72625', 'Aplicaciones de Cálculo para Arquitectura':'MAT73825', 'Educación Física II':'EFI201',
  'Métodos de Proyecto':'ARQ2102', 'Teoría del Habitar':'ARQ21125', 'Lenguajes de Representación':'ARQ20925',
  'Fundamentos de las Estructuras':'ARQ20825', 'Computación Arquitectónica':'ARQ20725', 'Expresión Oral y Escrita':'HXW144',
  'Tectónica del Proyecto':'ARQ21625', 'Programa, Tipología y Organización':'ARQ21325', 'Expresión Gráfica':'ARQ21225',
  'Sistemas Estructurales':'ARQ21525', 'Prototipado y Fabricación Digital':'ARQ21425', 'Comunicación Efectiva en Español / Inglés I':'HXW006',
  'Proyecto y Tecnología Arquitectónica':'ARQ32025', 'Paradigmas Urbano-Territoriales':'ARQ31925', 'Lógicas Constructivas Básicas':'ARQ31825',
  'Diseño Pasivo y Confort Ambiental':'ARQ31725', 'Comunicación Efectiva en Español / Inglés II':'HXW007', 'Proyecto Urbano':'ARQ32225',
  'Intervenciones Urbano-Territoriales':'ARQ32125', 'Sistemas Sismorresistentes':'ARQ32325', 'Sostenibilidad y Certificación de Edificaciones':'ARQ32425',
  'Comunicación Efectiva en Español / Inglés III':'HMN70725', 'Proyecto Sostenible':'ARQ42725', 'Sistemas Constructivos Aplicados':'ARQ42825',
  'Eficiencia Energética en Instalaciones y Tecnologías':'ARQ42525', 'Introducción a la Investigación':'ARQ42625', 'Desarrollo Territorial':'ARQ42925',
  'Estructuras y Materiales':'ARQ43025', 'Investigación Básica y Aplicada':'ARQ43125', 'Anteproyecto de Titulación':'ARQ53225',
  'Introducción a la Metodología BIM':'ARQ53325', 'Proyecto de Investigación':'ARQ53425', 'Actividad de Titulación':'ARQ53525',
  'Gestión Profesional':'ARQ53625',
};
SIGLAS_USM_EXTRA['USM-INGENIERIA-CIVIL']={
  'Introducción a la Ingeniería':'IWG101', 'Introducción a la Física':'FIS100', 'Matemática I':'MAT021',
  'Programación':'IWI131', 'Educación Física I':'DEW100', 'Física General I':'FIS110',
  'Matemática II':'MAT022', 'Química y Sociedad':'QUI010', 'Educación Física II':'DEW101',
  'Estática de Estructuras':'CIV131', 'Física General II':'FIS120', 'Matemática III':'MAT023',
  'Dibujo en Ingeniería Civil':'CIV103', 'Mecánica de Materiales':'CIV133', 'Física General III':'FIS130',
  'Matemática IV':'MAT024', 'Topografía':'CIV206', 'Mecánica Racional':'CIV202',
  'Geología':'CIV205', 'Análisis Numérico':'MAT270', 'Tecnología de Materiales':'CIV251',
  'Fundamentos de Análisis Estructural':'CIV233', 'Probabilidad y Estadística para Ingeniería Civil':'MAT044', 'Mecánica de Fluidos':'CIV244',
  'Fundamentos de Ingeniería de Construcción':'CIV222', 'Análisis Estructural':'CIV234', 'Fundamentos de Investigación de Operaciones':'ILI281',
  'Hidráulica Teórica':'CIV242', 'Economía I-A':'ICS733', 'Dinámica de Estructuras':'CIV235',
  'Ingeniería de Transportes':'CIV386', 'Mecánica de Suelos I':'CIV261', 'Hidrología':'CIV243',
  'Planificación y Control de Proyectos':'CIV380', 'Hormigón Armado':'CIV331', 'Diseño Geométrico y Capacidad Vial':'CIV370',
  'Mecánica de Suelos II':'CIV366', 'Hidráulica Aplicada':'CIV346', 'Gestión de la Calidad Total':'CIV381',
  'Diseño en Acero':'CIV336', 'Diseño Estructural de Pavimentos':'CIV371', 'Ingeniería Sanitaria':'CIV377',
  'Máquinas y Sistemas Hidráulicos':'CIV347', 'Ingeniería Sísmica':'CIV338', 'Ingeniería del Medio Ambiente':'CIV378',
  'Taller de Titulación I':'CIV397', 'Evaluación de Proyectos':'CIV390', 'Taller de Titulación II':'CIV398',
};
SIGLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-INFORMATICA']={
  'Programación':'IWI131', 'Matemática I':'MAT021', 'Introducción a la Física':'FIS100',
  'Educación Física I':'DEW100', 'Introducción a la Ingeniería':'IWG101', 'Matemática II':'MAT022',
  'Física General I':'FIS110', 'Química y Sociedad':'QUI010', 'Educación Física II':'DEW101',
  'Estructuras de Datos':'INF134', 'Matemática III':'MAT023', 'Física General III':'FIS130',
  'Estructuras Discretas':'INF152', 'Teoría de Sistemas':'INF260', 'Lenguajes de Programación':'INF253',
  'Matemática IV':'MAT024', 'Física General II':'FIS120', 'Informática Teórica':'INF155',
  'Economía I-A':'IWN170', 'Bases de Datos':'INF239', 'Estadística Computacional':'INF280',
  'Arquitectura y Organización de Computadores':'INF245', 'Física General IV':'FIS140', 'Organizaciones y Sistemas de Información':'INF270',
  'Análisis y Diseño de Software':'INF236', 'Optimización':'INF292', 'Sistemas Operativos':'INF246',
  'Algoritmos y Complejidad':'INF221', 'Ingeniería, Informática y Sociedad':'INF276', 'Ingeniería de Software':'INF225',
  'Investigación de Operaciones':'INF293', 'Redes de Computadores':'INF256', 'Computación Científica':'INF285',
  'Información y Matemática Financiera':'ICN270', 'Diseño de Interfaces Usuarias':'INF322', 'Inteligencia Artificial':'INF295',
  'Sistemas Distribuidos':'INF343', 'Sistemas de Gestión':'INF266', 'Gestión de Proyectos de Informática (1)':'INF360',
  'Taller Desarrollo de Proyecto de Informática (1)':'INF228', 'Trabajo de Título I':'INF309', 'Trabajo de Título II':'INF310',
};
SIGLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-TELEMATICA']={
  'Introducción a la Física':'FIS100', 'Iniciación a la Programación':'TEL101', 'Introducción a la Ingeniería':'IWG101',
  'Educación Física I':'DEW100', 'Física General I':'FIS110', 'Seminario de Programación':'TEL102',
  'Educación Física II':'DEW101', 'Expresión Oral y Escrita':'HFW144', 'Matemática III':'MAT023',
  'Física General II':'FIS120', 'Estructura de Datos y Algoritmos':'ELO320', 'Redes de Computadores':'ELO322',
  'Probabilidades y Procesos Aleatorios':'ELO204', 'Electrónica Digital':'TEL131', 'Laboratorio de Electrónica Digital':'TEL132',
  'Bases de Datos':'INF239', 'Química y Sociedad':'QUI010', 'Física General III':'FIS130',
  'Fundamentos de Transmisión de Señales':'TEL222', 'Diseño y Programación Orientada a Objetos':'ELO329', 'Análisis y Diseño de Software':'INF236',
  'Laboratorio de Redes de Computadores':'TEL241', 'Matemática IV':'MAT024', 'Sistemas de Telecomunicaciones':'TEL231',
  'Laboratorio de Comunicaciones':'ELO241', 'Ingeniería de Software':'INF225', 'Teoría de Sistemas Operativos':'ELO321',
  'Análisis Numérico':'MAT270', 'Sistemas Digitales':'ELO211', 'Laboratorio de Sistemas Digitales':'ELO212',
  'Pensamiento de Diseño en Ingeniería':'TEL360', 'Disponibilidad y Rendimiento de Sistemas TIC':'TEL211', 'Física General IV':'FIS140',
  'Teoría de Comunicaciones Digitales':'ELO341', 'Criptografía y Seguridad de la Información':'TEL252', 'Diseño de Aplicaciones Web y Móviles':'TEL335',
  'Redes de Acceso y Comunicaciones Ópticas':'TEL236', 'Minería de Datos':'TEL354', 'Gestión de Investigación de Operaciones':'ILN250',
  'Simulación de Redes':'TEL341', 'Seguridad en Redes de Computadores':'TEL312', 'Redes Inalámbricas':'TEL315',
  'Redes de Sensores':'TEL329', 'Planificación y Dimensionamiento de Redes de Computadores':'TEL343', 'Procesamiento Digital de Imágenes':'ELO328',
  'Redes Ópticas WDM':'TEL317', 'Economía I-A':'ICS733', 'Memoria Multidisciplinaria: Transversal I':'IWG396',
  'Memoria Multidisciplinaria: Innovación':'IWG397', 'Memoria Multidisciplinaria: Transversal II':'IWG398', 'Memoria Multidisciplinaria: Emprendimiento':'IWG399',
};
SIGLAS_USM_EXTRA['USM-INGENIERIA-CIVIL-ELECTRONICA']={
  'Teoría de Redes Eléctricas I':'ELO102', 'Teoría de Redes Eléctricas II':'ELO103', 'Análisis de Sistemas Lineales':'ELO104',
  'Electrónica A':'ELO106', 'Electrónica B':'ELO108', 'Sistemas Digitales':'ELO211',
  'Campos Electromagnéticos':'ELO250', 'Laboratorio de Comunicaciones':'ELO241', 'Control Automático I':'ELO270',
  'Laboratorio de Control Automático':'ELO271', 'Sistemas Electromecánicos':'ELO281', 'Proyectos Electrónicos':'ELO302',
};
