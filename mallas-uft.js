// Mallas curriculares UFT, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Finis Terrae.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-uft.md.
var MALLAS_UFT_EXTRA={};

// Derecho: https://admision.finis.cl/wp-content/uploads/2026/05/malla-derecho-diurno.pdf
MALLAS_UFT_EXTRA['UFT-DERECHO']={
  1:['Introducción al Derecho','Historia del Derecho I','Derecho Romano I','Derecho Económico I'],
  2:['Historia del Derecho II','Derecho Romano II','Derecho Político','Derecho Económico II','Identidad Personal y Proyecto de Vida'],
  3:['Derecho Natural I','Derecho Civil I','Derecho Constitucional I','Derecho Laboral I','Derecho Procesal I','Inglés I'],
  4:['Derecho Natural II','Derecho Civil II','Derecho Constitucional II','Derecho Laboral II','Derecho Procesal II','Inglés II'],
  5:['Derecho Civil III','Derecho Administrativo I','Derecho Económico III','Derecho Procesal III','Derecho Penal I'],
  6:['Derecho Civil IV','Derecho Administrativo II','Derecho Comercial I','Derecho Procesal IV','Derecho Penal II'],
  7:['Derecho Civil V','Derecho Internacional Público','Derecho Comercial II','Derecho Procesal V','Derecho Penal III'],
  8:['Derecho Civil VI','Derecho Comercial III','Derecho Procesal VI','Metodología de la Investigación','Introducción a la Práctica Forense'],
  9:['Filosofía del Derecho','Derecho Civil VII','Derecho Tributario I','Seminario de Investigación Jurídica','Clínica Jurídica I'],
  10:['Cátedra San Alberto Hurtado','Derecho Internacional Privado','Derecho Tributario II','Clínica Jurídica II'],
};

// Bachillerato en Artes, Arquitectura y Diseño: https://admision.finis.cl/wp-content/uploads/2026/05/malla-bachillerato-artes-aquitectura-diseno.pdf
MALLAS_UFT_EXTRA['UFT-BACHILLERATO-ARTES-ARQUITECTURA-DISENO']={
  1:['Laboratorio de Lenguajes Creativos','Ciclo de Charlas y Seminarios','Nuevos Medios y Tecnologías','Observación y Performatividad','Escrituras Expandidas','Identidad Personal y Proyecto de Vida'],
  2:['Cultura Visual y Contemporaneidad','Territorio y Comunidades','Taller de Proyectos Interdisciplinarios','Antropología'],
  3:['Ética','Inglés I'],
  4:['Persona y Trascendencia','Inglés II'],
};

// Ingeniería en Información y Control de Gestión: https://admision.finis.cl/wp-content/uploads/2026/05/malla-ingenieria-control-gestion.pdf
MALLAS_UFT_EXTRA['UFT-INGENIERIA-INFORMACION-CONTROL-GESTION']={
  1:['Matemáticas Aplicadas I','Fundamentos de Contabilidad','Administración','Economía','Tecnología y Sistemas de Información','Antropología'],
  2:['Matemáticas Aplicadas II','Contabilidad','Estrategias Empresariales','Microeconomía','Bases de Datos','Identidad Personal y Proyecto de Vida'],
  3:['Álgebra Lineal','Cálculo para Modelos Empresariales','Contabilidad y Estados Financieros','Macroeconomía','Programación','Ética','Inglés I'],
  4:['Estadística I','Costeo Estratégico','Estrategias Digitales','Legislación Empresarial','Fundamentos de Auditoría','Persona y Trascendencia','Inglés II'],
  5:['Estadística II','Costos para la Gestión','Dirección Estratégica','Derecho Tributario','Desarrollo de Aplicaciones','Control Interno y Auditoría Operativa'],
  6:['Métodos Cuantitativos','Administración Financiera','Control de Gestión','Business Intelligence','Sistemas de Control','Taller de Análisis de Datos'],
  7:['Modelos de Optimización','Finanzas Corporativas','Gestión de Riesgo','Métricas para el Management','Herramientas Avanzadas de Control','Auditoría de Sistemas y Ciberseguridad'],
  8:['Formulación y Evaluación de Proyectos','Data Mining','Metodología de Investigación','Modelación y Mejora de Procesos','Taller de Integración Profesional'],
  9:['Machine Learning','Big Data','Enterprise Resource Planning','Taller Empresarial'],
};

// Bachillerato en Ciencias Sociales: https://admision.finis.cl/wp-content/uploads/2026/05/malla-bachillerato-en-ciencias-sociales.pdf
MALLAS_UFT_EXTRA['UFT-BACHILLERATO-CIENCIAS-SOCIALES']={
  1:['Introducción a la Filosofía','Historia de la Sociedad Moderna','Introducción a Ciencia Política','Introducción a la Sociología','Fundamentos de la Investigación Social: Cualitativa y Cuantitativa','Identidad Personal y Proyecto de Vida'],
  2:['Introducción a la Psicología Social','Historia Social y Política de Chile','Teoría Política Clásica y Moderna','Teoría Sociológica Clásica','Diseño de Investigación Social Cualitativa y Cuantitativa','Antropología'],
  3:['Introducción a la Economía','Historia Social y Política Latinoamericana','Introducción a la Política Comparada','Teoría Sociológica Moderna I','Estadística Social I: Descriptiva, Tendencia Central','Ética','Inglés I'],
  4:['Taller de Integración','Chile Contemporáneo','Teoría Sociológica Moderna II','Estadística Social II: Inferencia y Regresiones','Instrumentos de la Investigación Cualitativa','Persona y Trascendencia','Inglés II'],
};

// Ciencia Política: https://admision.finis.cl/wp-content/uploads/2026/05/malla-ciencia-politica.pdf
MALLAS_UFT_EXTRA['UFT-CIENCIA-POLITICA']={
  1:['Introducción a la Filosofía','Historia de la Sociedad Moderna','Introducción a Ciencia Política','Introducción a la Sociología','Fundamentos de la Investigación Social: Cualitativa y Cuantitativa','Identidad Personal y Proyecto de Vida'],
  2:['Introducción a la Psicología Social','Historia Social y Política de Chile','Teoría Política Clásica y Moderna','Teoría Sociológica Clásica','Diseño de Investigación Social Cualitativa y Cuantitativa','Antropología'],
  3:['Introducción a la Economía','Historia Social y Política Latinoamericana','Introducción a la Política Comparada','Teoría Sociológica Moderna I','Estadística Social I: Descriptiva, Tendencia Central','Ética','Inglés I'],
  4:['Taller de Integración','Uso Práctico y Ético de la Inteligencia Artificial para las Ciencias Sociales','Chile Contemporáneo','Teoría Sociológica Moderna II','Estadística Social II: Inferencia y Regresiones','Instrumentos de la Investigación Cualitativa','Persona y Trascendencia','Inglés II'],
  5:['Políticas Públicas','Fundamentos Contemporáneos de Teoría Política y Democracia','Diseño y Análisis de Encuestas Políticas','Análisis Cualitativo Aplicado','United States and Latin America'],
  6:['Formulación de Proyectos Sociales','Instituciones Políticas','Ciencia de Datos Políticos','Métodos Mixtos en Investigación Política','Europe and Africa'],
  7:['Evaluación de Proyectos Sociales','Comportamiento Político y Opinión Pública','Big Data','Asia and Middle East'],
  8:['Ética de la Investigación Social','Gestión y Visualización de Datos','Proyecto de Licenciatura'],
  9:['Taller de Titulación'],
  10:['Práctica Profesional'],
};

// Contador Auditor: https://admision.finis.cl/wp-content/uploads/2026/05/malla-contador-auditor.pdf
MALLAS_UFT_EXTRA['UFT-CONTADOR-AUDITOR']={
  1:['Matemáticas Aplicadas','Fundamentos de Contabilidad','Administración','Economía','Tecnología y Sistemas de Información','Antropología'],
  2:['Álgebra Lineal','Procesos de Contabilidad','Estrategias Empresariales','Microeconomía','Bases de Datos','Identidad Personal y Proyecto de Vida'],
  3:['Cálculo','Contabilidad para Inversiones','Macroeconomía','Programación','Legislación Empresarial','Ética','Inglés I'],
  4:['Contabilidad de Financiamiento y Derivados','Business Intelligence','Costeo Estratégico','Fundamentos de Auditoría','Derecho Laboral','Persona y Trascendencia','Inglés II'],
  5:['Estadística','Contabilidad de Estados Financieros','Dirección Estratégica','Costos para la Gestión','Control Interno y Auditoría Operativa','Sistema Tributario Chileno I'],
  6:['Estrategias Digitales','Administración Financiera','Control de Gestión','Presupuestos y Evaluación del Desempeño','Auditoría de Sistemas y Ciberseguridad','Sistema Tributario Chileno II'],
  7:['Taller de Integración Profesional','Finanzas Corporativas','Gestión de Riesgo','Auditoría Forense y Detección de Fraudes','Impuesto a la Renta'],
  8:['Formulación y Evaluación de Proyectos','Operación Renta','Metodología de Investigación','Auditoría de Estados Financieros','Auditoría Tributaria'],
  9:['Tributación Instrumentos Financieros','Valoración de Inversiones','Contabilidad Profesional y Normas Internacionales','Taller Empresarial'],
};

// Actuación y Creación Teatral: https://admision.finis.cl/wp-content/uploads/2026/05/malla-actuacion.pdf
MALLAS_UFT_EXTRA['UFT-ACTUACION-CREACION-TEATRAL']={
  1:['Taller Integrado I: Percepción','Estudios Teatrales I: Percepción','Historia del Teatro','Identidad Personal y Proyecto de Vida'],
  2:['Taller Integrado II: Realismo','Estudios Teatrales II: Realismo','Dramaturgia','Antropología'],
  3:['Taller Integrado III: Teatralidad','Estudios Teatrales III: Teatralidad','Diseño Escénico','Ética','Inglés I'],
  4:['Taller Integrado IV: Epicidad','Estudios Teatrales IV: Epicidad','Dirección Escénica','Persona y Trascendencia','Inglés II'],
  5:['Laboratorio Integrado I: Giro Performativo','Investigación Artística I: Giro Performativo','Musical Theatre'],
  6:['Laboratorio Integrado II: Autoría','Investigación Artística II: Autoría','Teatro Aplicado'],
  7:['Proyecto Escénico de Título I','Proyecto Teórico de Grado I','Taller de Actuación Audiovisual: Micrófono'],
  8:['Proyecto Escénico de Título II','Proyecto Teórico de Grado II','Taller de Actuación Audiovisual: Cámara'],
};

// Dirección y Gestión de Artes Culinarias: https://admision.finis.cl/wp-content/uploads/2026/05/malla-artes-culinarias.pdf
MALLAS_UFT_EXTRA['UFT-DIRECCION-GESTION-ARTES-CULINARIAS']={
  1:['Fundamentos de Artes Culinarias e Historia de la Cocina','Introducción al Sector de la Hotelería y Restauración','Higiene, Sanidad y Riesgo','Organización y Administración de Empresas','Economía para los Negocios','Fundamentos Matemáticos','Antropología'],
  2:['Aplicaciones Culinarias I','Fisioquímica de los Alimentos','Servicio de Alimentos y Bebidas','Fundamentos de Marketing','Tecnologías para los Negocios','Identidad Personal y Proyecto de Vida'],
  3:['Aplicaciones Culinarias II','Fundamentos de Nutrición y Dietética','Taller Lenguajes Visuales I','Política de Producto y Marca','Fundamentos y Cultura del Vino','Contabilidad para los Negocios','Práctica I','Ética','Inglés I'],
  4:['Culinary Techniques','Pastelería','Modelos de Conducta del Consumidor','Evaluación Sensorial de Alimentos y Bebidas / Taller de Maridaje','Contabilidad de Costos','Persona y Trascendencia','Inglés II'],
  5:['Pastelería Avanzada','Taller de Bar y Restaurante','Estrategia de Comunicación Integral','Dirección de Recursos Humanos','Dirección Comercial y Ventas','Responsabilidad Social y Ética Empresarial','Práctica II','Inglés III'],
  6:['Cocina Intermedia LCB I-III','Taller Lenguajes Visuales II','Relaciones Públicas y Protocolo','Higiene y Calidad de Alimentos','Administración Financiera'],
  7:['Catering y Banquetes','Gastronomía Saludable y Nutrición Inteligente','Producción y Comercialización de Vinos y Bebidas Espirituosas','Normativa Derecho Laboral','Evaluación de Proyectos','Creación y Metodología de la Investigación','Práctica III'],
  8:['Cocina Modernista','Proyecto Fin de Grado'],
};

// Diseño de Moda & Management: https://admision.finis.cl/wp-content/uploads/2026/05/malla-diseno-moda-management.pdf
MALLAS_UFT_EXTRA['UFT-DISENO-MODA-MANAGEMENT']={
  1:['Taller de Introducción a la Indumentaria I','Volumen y Geometría','Oficio Digital y Comunicación de la Moda','Materia Prima y Oficio','Historia del Diseño y la Indumentaria','Identidad Personal y Proyecto de Vida'],
  2:['Taller de Introducción a la Indumentaria II','Estrategias de la Representación de la Moda','Moda y Color','Técnica y Prototipado Textil','Estética y Teoría de las Artes','Antropología'],
  3:['Taller Diseño de Indumentaria I','Introducción a los Negocios','Representación de Indumentaria','Laboratorio de Prototipado Textil I','Ética','Inglés I'],
  4:['Taller Diseño de Indumentaria II','Marketing Estratégico y Comunicación en el Mercado de la Moda','Edición de Moda','Laboratorio de Prototipado Textil II','Diseño Contemporáneo','Persona y Trascendencia','Inglés II'],
  5:['Taller Diseño de Indumentaria III','Exploración y Tendencias en el Mercado de la Moda','Representación Digital de la Indumentaria','Laboratorio de Prototipado Textil III','Laboratorio Textil Sostenible','Technical Skills for Fashion Design','Teoría e Investigación en Diseño'],
  6:['Taller Diseño de Indumentaria y Sostenibilidad','Gestión de Operaciones en la Comercialización de la Moda','Lenguaje Audiovisual Moda','Laboratorio de Accesorios y Complementos','Sistemas Integrados Prototipado','Diseño de Experiencias y Entorno'],
  7:['Taller de Exploración Aplicada','Administration and Financial Management of Fashion Business','Creación y Lenguaje Contemporáneo','Seminario de Exploración Investigativa','Sociología de la Moda'],
  8:['Taller de Anteproyecto','Evaluación y Gestión de Proyectos en la Industria de la Moda','Práctica Profesional en la Industria de la Moda'],
  9:['Taller de Proyecto de Título','Laboratorio de Exploración Tecnológica'],
};
