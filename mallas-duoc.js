// Mallas curriculares Duoc UC, una por carrera. Se carga BAJO DEMANDA igual que
// las de las otras universidades: solo le sirve a quien estudia en Duoc UC.
//
// Salen del índice oficial de mallas de Duoc (malla.duoc.cl, 91 carreras en 9
// escuelas, leído el 2026-12-14): cada malla es una página con el código, el
// nombre y el semestre de cada asignatura. Solo SUGIEREN los ramos del semestre:
// el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no nombran
// un curso (Formación Cristiana, Optativos y Electivos de competencias globales o
// disciplinares, «Asignatura N° de especialización», «Vacante») y las prácticas
// sueltas (Práctica Profesional, Práctica Laboral, Proceso de Titulación y
// Práctica Profesional). Quedan las prácticas con nombre (Práctica Clínica I,
// Práctica Intermedia), los portafolios y talleres de título, Fundamentos de
// Antropología y Ética para el Trabajo. Lo que abarca varios semestres en la
// malla es siempre uno de esos casilleros y queda fuera.
//
// Las carreras online (FOL) van por bimestres, no por semestres: se declaran sin
// malla. Lo que NO es transcripción literal: las páginas escriben en MAYÚSCULAS;
// acá van con mayúscula inicial y siglas en mayúscula (ERP, IA, IoT, UX/UI).
//
// Fuentes, SHA-256 y lo pendiente: docs/mallas-duoc.md.
var MALLAS_DUOC_EXTRA={};

// Ingeniería en Administración, mención Innovación y Emprendimiento · https://malla.duoc.cl/mallas/administracion-negocios/001-ing-administracion-m-innovacion-emprendimiento.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-INNOVACION-Y-EMPRENDIMIENTO']={
  1:['Fundamentos de Contabilidad','Normas y Procedimientos','Fundamentos de Economía','Herramientas Tecnológicas I','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Marketing','Taller de Administración de Personal','Herramientas Tecnológicas II','Fundamentos de Antropología','Habilidades Comunicacionales para el Trabajo','Herramientas de Análisis para la Gestión'],
  3:['Taller de Finanzas Aplicadas','Gestión de Personas','Introducción al Emprendimiento','Herramientas Tecnológicas III'],
  4:['Costos y Presupuestos I','Ventas','Taller Integrado de Negocios','Ética para el Trabajo'],
  5:['Costos y Presupuestos II','Administración Estratégica','Estrategias Comerciales','Ideación y Prototipado','Gestión de Sistemas ERP','Aplicaciones de la Estadística'],
  6:['Taller de Financiamiento','Control de Gestión','Sostenibilidad','Metodologías Ágiles','Modelo y Plan de Negocios','Storytelling para Emprendimientos'],
  7:['Formulación, Preparación y Evaluación de Proyecto','Taller de Desafío de Empresas','Social Media Marketing','Big Data e Inteligencia de Negocios','Ética Profesional'],
  8:['Negociación y Liderazgo','Taller Aplicado de Creación de Empresa'],
};

// Técnico en Gestión Logística · https://malla.duoc.cl/mallas/administracion-negocios/002-tec-gestion-logistica.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-GESTION-LOGISTICA']={
  1:['Introducción al Comercio Exterior','Introducción a la Logística','Herramientas Tecnológicas I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Operaciones de Transporte','Operaciones de Almacenamiento','Administración en Organizaciones','Fundamentos de Antropología','Herramientas de Álgebra y Cálculo'],
  3:['Operaciones de Compra y Abastecimiento','Administración de Presupuestos','Gestión de Personas en Logística','Herramientas Tecnológicas II'],
  4:['Administración de Transporte y Distribución','Administración del Almacenamiento e Inventario','Sistemas Integrados de Calidad Logística','Ética para el Trabajo'],
  5:['Taller Aplicado Supervisión de Operaciones Logísticas'],
};

// Técnico en Administración · https://malla.duoc.cl/mallas/administracion-negocios/003-tec-administracion.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-ADMINISTRACION']={
  1:['Fundamentos de Contabilidad','Normas y Procedimientos','Fundamentos de Economía','Herramientas Tecnológicas I','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Marketing','Taller de Administración de Personal','Herramientas Tecnológicas II','Fundamentos de Antropología','Habilidades Comunicacionales para el Trabajo','Herramientas de Análisis para la Gestión'],
  3:['Taller de Finanzas Aplicadas','Gestión de Personas','Herramientas Tecnológicas III','Introducción al Emprendimiento'],
  4:['Costos y Presupuestos I','Ventas','Taller Integrado de Negocios','Ética para el Trabajo'],
};

// Auditoría · https://malla.duoc.cl/mallas/administracion-negocios/004-auditoria.html
MALLAS_DUOC_EXTRA['DUOC-AUDITORIA']={
  1:['Legislación Tributaria','Contabilidad I','Administración y Economía','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Impuesto a las Ventas y Servicios','Contabilidad II','Fundamentos de Costos','Herramientas Tecnológicas I para la Contabilidad','Fundamentos de Antropología'],
  3:['Taller de Renta I','Contabilidad III','Presupuesto','Taller Procedimientos Laborales, de Contratación y Remuneraciones','Introducción a las Finanzas','Herramientas Tecnológicas II para la Contabilidad'],
  4:['Taller de Renta II','Contabilidad IV','Taller de Presupuesto y Contabilidad Gubernamental','Taller ERP Contable','Ética para el Trabajo','Herramientas de Análisis para la Gestión'],
  5:['Taller Tributario Contable','Costo para la Toma de Decisiones','Fundamentos de Auditoría','Aplicaciones de la Estadística'],
  6:['Auditoría Interna','Auditoría Tributaría','Gobierno Corporativo y Compliance','Finanzas','Big Data e Inteligencia de Negocios'],
  7:['Taller de Reorganización Empresarial','Auditoría Externa','Gestión de Riesgo','Formulación, Preparación y Evaluación de Proyectos','Ética Profesional'],
  8:['Taller de Tributación Internacional','Taller de Auditoría Forense','Planificación Estrategica y Control de Gestión','Taller Aplicado: Auditoría , Control Interno y Riesgo','Habilidades Comunicacionales para el Trabajo'],
};

// Contabilidad General, mención Legislación Tributaria · https://malla.duoc.cl/mallas/administracion-negocios/005-contabilidad-general-m-legislacion-tributaria.html
MALLAS_DUOC_EXTRA['DUOC-CONTABILIDAD-GENERAL-MENCION-LEGISLACION-TRIBUTARIA']={
  1:['Legislación Tributaria','Contabilidad I','Administración y Economía','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Impuesto a las Ventas y Servicios','Contabilidad II','Fundamentos de Costos','Herramientas Tecnológicas I para la Contabilidad','Fundamentos de Antropología'],
  3:['Taller de Renta I','Contabilidad III','Presupuesto','Taller Procedimientos Laborales, de Contratación y Remuneraciones','Introducción a las Finanzas','Herramientas Tecnológicas II para la Contabilidad'],
  4:['Taller de Renta II','Contabilidad IV','Taller de Presupuesto y Contabilidad Gubernamental','Taller ERP Contable','Ética para el Trabajo','Herramientas de Análisis para la Gestión'],
  5:['Taller Aplicado: Contabilidad y Tributaria'],
};

// Ingeniería en Administración, mención Gestión de Personas · https://malla.duoc.cl/mallas/administracion-negocios/006-ing-administracion-m-gestion-personas.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-GESTION-DE-PERSONAS']={
  1:['Fundamentos de Contabilidad','Normas y Procedimientos','Fundamentos de Economía','Herramientas Tecnológicas I','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Marketing','Taller de Administración de Personal','Herramientas Tecnológicas II','Fundamentos de Antropología','Habilidades Comunicacionales para el Trabajo','Herramientas de Análisis para la Gestión'],
  3:['Taller de Finanzas Aplicadas','Gestión de Personas','Introducción al Emprendimiento','Herramientas Tecnológicas III'],
  4:['Costos y Presupuestos I','Ventas','Taller Integrado de Negocios','Ética para el Trabajo'],
  5:['Administración Estratégica','Relación Laboral Individual','Descripción de Cargos','Gestión del Cambio','Aplicaciones de la Estadística'],
  6:['Control de Gestión','Negociación y Liderazgo','Reclutamiento y Selección','Proyectos de Innovación','Diversidad e Inclusión','Big Data e Inteligencia de Negocios'],
  7:['Formulación, Preparación y Evaluación de Proyecto','Compensación Integral','Gestión del Desempeño','Capacitación y Desarrollo de Personas','Gestión de la Cultura y Clima'],
  8:['Sostenibilidad','Gestión de Sistemas ERP','Taller Aplicado: Taller Estratégico de Gestión de Personas','Ética Profesional'],
};

// Ingeniería en Administración, mención Finanzas · https://malla.duoc.cl/mallas/administracion-negocios/007-ing-administracion-m-finanzas.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-FINANZAS']={
  1:['Fundamentos de Contabilidad','Normas y Procedimientos','Fundamentos de Economía','Herramientas Tecnológicas I','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Marketing','Taller de Administración de Personal','Herramientas Tecnológicas II','Fundamentos de Antropología','Habilidades Comunicacionales para el Trabajo','Herramientas de Análisis para la Gestión'],
  3:['Taller de Finanzas Aplicadas','Introducción al Emprendimiento','Gestión de Personas','Herramientas Tecnológicas III'],
  4:['Costos y Presupuestos I','Ventas','Taller Integrado de Negocios','Ética para el Trabajo'],
  5:['Finanzas','Costos y Presupuestos II','Taller de Financiamiento','Administración Estratégica','Aplicaciones de la Estadística'],
  6:['Finanzas Corporativas','Taller de Tesorería','Control de Gestión','Proyectos de Innovación','Big Data e Inteligencia de Negocios','Ética Profesional'],
  7:['Mercado de Capitales','Formulación, Preparación y Evaluación de Proyecto','Estrategias Comerciales','Sostenibilidad','Gestión de Sistemas ERP'],
  8:['Taller de Inversiones','Negociación y Liderazgo','Taller Aplicado: Finanzas'],
};

// Ingeniería en Gestión Logística · https://malla.duoc.cl/mallas/administracion-negocios/008-ing-gestion-logistica.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-GESTION-LOGISTICA']={
  1:['Introducción al Comercio Exterior','Introducción a la Logística','Herramientas Tecnológicas I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Operaciones de Transporte','Operaciones de Almacenamiento','Administración en Organizaciones','Fundamentos de Antropología','Herramientas de Álgebra y Cálculo'],
  3:['Operaciones de Compra y Abastecimiento','Administración de Presupuestos','Gestión de Personas en Logística','Herramientas Tecnológicas II','Herramientas de Estadística'],
  4:['Administración de Transporte y Distribución','Administración del Almacenamiento e Inventario','Sistemas Integrados de Calidad Logística','Ética para el Trabajo'],
  5:['Cadena de Suministros','Optimización','Taller Aplicado Supervisión de Operaciones Logísticas','Herramientas Tecnológicas III'],
  6:['Evaluación de Proyectos para Cadena de Suministros','Taller Aplicado Optimización en la Operación Logística','Big Data e Inteligencia de Negocios','Ética Profesional'],
  7:['Gestión de la Distribución y Última Milla','Gestión de Instalaciones Logísticas','Gestión de Abastecimiento','Gestión de Cadena de Suministros Verde (GSCM)','Habilidades Comunicacionales para el Trabajo'],
  8:['Taller Aplicado Planificación Estratégica de la Logística'],
};

// Ingeniería en Marketing Digital · https://malla.duoc.cl/mallas/administracion-negocios/009-ing-marketing-digital.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-MARKETING-DIGITAL']={
  1:['Introducción al Marketing','Fundamentos de Ventas','Fundamentos de Economía','Herramientas Tecnológicas I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Plan de Marketing','Sitios Web y Landing Pages','Fundamentos de Gestión de Personas','Fundamentos de Finanzas y Presupuestos','Herramientas Tecnológicas II','Álgebra'],
  3:['Branding','Storytelling','Herramientas de Marketing Digital','Herramientas Tecnológicas III','Propuesta de Valor y Precios','Fundamentos de Antropología','Estadística Descriptiva'],
  4:['Investigación de Mercados','Social Media Marketing','Negociación','Taller Aplicado I de Marketing','Ética para el Trabajo'],
  5:['Medios & Audiencias','Inbound Marketing I','Comunicaciones Integradas de Marketing','Key Account Management'],
  6:['Diseño UX/UI','Inbound Marketing II','Taller Aplicado II de Marketing','Big Data e Inteligencia de Negocios','Cadena de Suministros'],
  7:['Productos y Servicios','Inbound Marketing III','Canales de Distribución & E-commerce','Gestión de Equipos de Venta','Ética Profesional'],
  8:['Taller Aplicado Final','Habilidades Comunicacionales para el Trabajo'],
};

// Ingeniería en Comercio Exterior · https://malla.duoc.cl/mallas/administracion-negocios/011-ing-comercio-exterior.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-COMERCIO-EXTERIOR']={
  1:['Introducción al Comercio Exterior','Introducción a la Logística','Herramientas Tecnológicas I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Importaciones','Transporte Internacional','Administración en Organizaciones','Herramientas de Álgebra y Cálculo','Inglés Básico Comex'],
  3:['Exportaciones','Costos de la Distribución Física Internacional','Herramientas Tecnológicas II','Fundamentos de Antropología','Inglés Elemental Comex','Herramientas de Estadística'],
  4:['Operaciones de Compra y Abastecimiento','Geografía Política, Económica y Cultural','Administración de Presupuestos','Ética para el Trabajo','Inglés Intermedio Comex'],
  5:['Taller Aplicado Administración de Operaciones de Comercio Exterior','Cadena de Suministros','Herramientas Tecnológicas III','Inglés Intermedio Alto Comex'],
  6:['Gestión de la Distribución Física Internacional','Finanzas Internacionales','Optimización','Big Data e Inteligencia de Negocios','ESP Commerce'],
  7:['Gestión de Abastecimiento','Negocios Internacionales','Evaluación de Proyectos para Cadena de Suministros','Gestión de Cadena de Suministros Verde (GSCM)','Ética Profesional','Habilidades Comunicacionales para el Trabajo'],
  8:['Taller Aplicado Planificación Estratégica del Comercio Exterior'],
};

// Comercio Exterior · https://malla.duoc.cl/mallas/administracion-negocios/016-comercio-exterior.html
MALLAS_DUOC_EXTRA['DUOC-COMERCIO-EXTERIOR']={
  1:['Introducción al Comercio Exterior','Introducción a la Logística','Herramientas Tecnológicas I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Importaciones','Transporte Internacional','Administración en Organizaciones','Herramientas de Álgebra y Cálculo','Inglés Básico Comex'],
  3:['Exportaciones','Costos de la Distribución Física Internacional','Herramientas Tecnológicas II','Fundamentos de Antropología','Inglés Elemental Comex'],
  4:['Operaciones de Compra y Abastecimiento','Geografía Política, Económica y Cultural','Administración de Presupuestos','Ética para el Trabajo','Inglés Intermedio Comex'],
  5:['Taller Aplicado Administración de Operaciones de Comercio Exterior'],
};

// Publicidad · https://malla.duoc.cl/mallas/comunicacion/021-publicidad.html
MALLAS_DUOC_EXTRA['DUOC-PUBLICIDAD']={
  1:['Fundamentos de la Publicidad','Herramientas de Marketing','Taller Creatividad Publicitaria','Comunicación y el Marketing Digital','Gráfica Digital','Habilidades Numéricas'],
  2:['Comunicación y Consumidor I','Taller Comunicación Publicitaria','Medios y Plataformas Publicitarias','Estudio del Ecosistema Digital','Investigación y Segmentación de Mercado','Proyectos de Innovación y Emprendimiento de Comunicación'],
  3:['Comunicación y Consumidor II','Evaluación de Campañas Digitales','Taller Creación de Contenidos Digitales','Comunicación Estratégica','Fundamentos de Antropología','Inglés Elemental I'],
  4:['Taller de Estrategia y Planificación Digital','Community Manager y Marketing de Influencers','Innovación Digital','Estrategias de Medios Aplicada','Ética para el Trabajo','Inglés Elemental II'],
};

// Relaciones Públicas y Comunicación Organizacional · https://malla.duoc.cl/mallas/comunicacion/022-relaciones-publicas-comunicacion-organizacional.html
MALLAS_DUOC_EXTRA['DUOC-RELACIONES-PUBLICAS-Y-COMUNICACION-ORGANIZACIONAL']={
  1:['Fundamentos de la Comunicación Corporativa','Planes de Comunicación y Relaciones Públicas','Gestión de Públicos y Audiencias Digitales','Comunicación Estratégica','Habilidades Numéricas'],
  2:['Identidad e Imagen','Comunicación Organizacional','Redacción Corporativa','Relaciones Públicas y Comunicación Digital','Investigación y Segmentación de Mercado'],
  3:['Reputación Corporativa','Cultura y Comunicación Interna','Marketing Digital','Estrategias de Medios Aplicada','Fundamentos de Antropología','Inglés Elemental I'],
  4:['Gestión Comunicacional de Crisis','Taller de Planificación Digital','Innovación en Contenidos Digitales','Análisis y Evaluación de Planes de Comunicación Digital','Inglés Elemental II'],
  5:['Marketing Estratégico','Sostenibilidad Corporativa','Análisis e Interpretación de Datos','Ética para el Trabajo','Inglés Intermedio I'],
  6:['Formulación de Proyectos','Planificación y Producción Estratégica','Gestión y Desarrollo de Agencia','Ingles Intermedio II','Proyectos de Innovación y Emprendimiento de Comunicación'],
  7:['Endomarketing','Desarrollo y Gestión de Canales','Fidelización y Gestión de Clientes','Ética Profesional'],
  8:['Taller Integrado'],
};

// Comunicación Audiovisual · https://malla.duoc.cl/mallas/comunicacion/024-comunicacion-audiovisual.html
MALLAS_DUOC_EXTRA['DUOC-COMUNICACION-AUDIOVISUAL']={
  1:['Introducción a la Realización Audiovisual','Registro de Sonido para Medios Digitales','Composición y Estética de la Imagen','Edición','Inglés Elemental I','Estrategias de Comunicación para Industrias Creativas'],
  2:['Innovación e IA en Proyectos Audiovisuales','Teoría de la Comunicación Audiovisual','Taller de Redacción Audiovisual','Cámara y Grip','Herramientas de Gestión','Inglés Elemental II'],
  3:['Producción General','Social Media y Gestión de Contenidos Corporativos','Transmedia Storytelling','Iluminación','Edición de Imagen y Propuesta Narrativa','Inglés Intermedio I'],
  4:['Realización Broadcast','Dirección de Personas en Escena','Iluminación Escenográfica y Espectáculos','Edición y Diseño Sonoro para Medios Audiovisuales','Comunicación Estratégica','Ingles Intermedio II'],
  5:['Realización para Documentales','Inteligencia Artificial y Narrativa','Dirección de Arte','Flujo de Trabajo e Integración de Imagen','Investigación y Segmentación de Mercado','ESP Audiovisual'],
  6:['Producción Ejecutiva','Realización Cinematográfica','Desarrollo de Contenidos Audiovisuales','Dirección de Fotografía','Estrategia de Medios Aplicada','Fundamentos de Antropología'],
  7:['Postproducción y Corrección de Color','Taller Integrado de Título','Ética para el Trabajo','Proyectos de Innovación y Emprendimiento de Comunicación'],
  8:['Ética Profesional'],
};

// Ingeniería en Sonido · https://malla.duoc.cl/mallas/comunicacion/025-ing-sonido.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-SONIDO']={
  1:['Producción Técnica','Herramientas Musicales','Equipos de Audio','Fundamentos de Antropología','Estrategias de Comunicación para Industrias Creativas','Nivelación Matemática'],
  2:['Fundamentos de Acústica','Contexto Histórico Musical','Audio Digital','Técnicas de Grabación','Matemática para Sonido y Acústica'],
  3:['Edición de Audio Digital','Acústica de Recintos','Producción Musical con Instrumentos Virtuales','Estaciones de Audio','Fundamentos de Procesamiento de Audio Digital','Ética para el Trabajo','Inglés Elemental I'],
  4:['Lenguaje Audiovisual','Estudio de Grabación','Refuerzo Sonoro Teórico','Cálculo Acústico','Inglés Elemental II','Proyectos de Innovación y Emprendimiento de Comunicación'],
  5:['Sonido Transmedia','Mezcla','Diseño de Sistemas de Refuerzo Sonoro','Diseño Acústico','Acústica y Normativa para el Entretenimiento','Inglés Intermedio I'],
  6:['Postproducción','Masterización','Sistemas de Refuerzo Sonoro','Gestión de Radiofrecuencia para Audio Profesional','Acústica Ambiental','Tecnología y Gestión del Sonido en Eventos en Vivo','Ingles Intermedio II'],
  7:['Sonido para Multiplataformas y Videojuegos','Producción y Distribución Discográfica','Refuerzo Sonoro','Diseño y Arte Sonoro','Ética Profesional','Investigación Aplicada al Sonido'],
  8:['Taller Integrado de Titulación'],
};

// Animación Digital · https://malla.duoc.cl/mallas/comunicacion/026-animacion-digital.html
MALLAS_DUOC_EXTRA['DUOC-ANIMACION-DIGITAL']={
  1:['Dibujo de Objetos y Espacios','Fondos y Color en Animación','Guion y Narrativa','Arte Digital para Animación','La Aventura de Ser Humano','Fundamentos Geométricos para la Animación'],
  2:['Representación de la Figura Humana','Diseño de Personajes 2D','Storyboard y Animatic','Principios de la Animación 2D','Ética para el Trabajo','Comunicación Oral para la Industria Creativa'],
  3:['Modelado Hard Surface y Texturizado','Proyecto de Dirección de Arte','Dibujo Sólido para Animación 2D','Principios de la Animación 3D','Inglés Elemental I para la Animación Digital'],
  4:['Modelado Orgánico','Introducción al Rigging 3D','Body Mechanics 2D','Body Mechanics 3D','Acting para Animación','Inglés Elemental II para la Animación Digital'],
  5:['Iluminación 3D y Composición Digital','Pipeline','Animación y Acting de Personajes 2D','Cut Out y Rigging 2D','Inglés Intermedio I para la Animación Digital'],
  6:['Compositing','Taller de Realización','Preproducción de Proyectos 2D','Animación Tradicional Avanzada','Inglés Intermedio II para la Animación Digital'],
  7:['Preproducción de Proyecto de Título en Animación Digital','Distribución e Industria Creativa','Proyecto 2D','Animación FX 2D','Ética Profesional','Gestión de Emprendimientos Creativos'],
  8:['Proyecto de Título en Animación Digital'],
};

// Tecnología en Sonido e Iluminación · https://malla.duoc.cl/mallas/comunicacion/027-tecnologia-sonido-iluminacion.html
MALLAS_DUOC_EXTRA['DUOC-TECNOLOGIA-EN-SONIDO-E-ILUMINACION']={
  1:['Herramientas Musicales','Sonido y Electroacústica','Electricidad Aplicada y Mantención','Imagen y Lenguaje Audiovisual','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Software de Edición de Audio','Estaciones de Audio Digital','Equipos de Iluminación y Proyección de Visuales','Sonido Directo para Audiovisual','Fundamentos de Antropología','Inglés Elemental I'],
  3:['Estudio de Grabación','Sistema de Refuerzo Sonoro','Sistemas de Control de Iluminación','Postproducción de Sonido','Ética para el Trabajo','Inglés Elemental II'],
  4:['Edición y Mezcla','Software de Producción Musical','Refuerzo Sonoro en Espectáculos','Sistema de Control de Visuales'],
  5:['Taller Integrado de Titulación'],
};

// Técnico Audiovisual · https://malla.duoc.cl/mallas/comunicacion/028-tec-audiovisual.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-AUDIOVISUAL']={
  1:['Registro Sonoro','Fotografía e Iluminación','Edición de Imagen','Introducción a la Realización Audiovisual','Inglés Elemental I','Estrategias de Comunicación para Industrias Creativas'],
  2:['Diseño Sonoro','Realización Audiovisual Broadcast','Producción General','Cámara y Grip','Inglés Elemental II','Herramientas de Gestión'],
  3:['RRSS y Plataformas Emergentes','Fundamentos de Transmisión de Señales','Producción Técnica','Edición de Sonido','Iluminación Escenográfica y Espectáculos','ESP Audiovisual'],
  4:['Realización Audiovisual Cinematográfica','Protocolos y Arquitectura de Transmisión','Dirección de Fotografía','Postproducción y Correción de Color','Fundamentos de Antropología','Proyectos de Innovación y Emprendimiento de Comunicación'],
  5:['Taller Integrado de Título','Ética para el Trabajo'],
};

// Técnico en Construcción · https://malla.duoc.cl/mallas/construccion/031-tec-construccion.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-CONSTRUCCION']={
  1:['Fundamentos Topográficos','Taller de Obras de Construcción','Construcción y Sociedad','Habilidades de Comunicación','Habilidades Numéricas'],
  2:['Taller de Instalaciones','IA en Obras de Construcción','Cubicaciones','IA en Herramientas Digitales','Matemáticas para el Análisis Técnico'],
  3:['Obras Civiles','Taller de Hormigón','Costos y Presupuestos','Gestión de Riesgos en la Construcción','Fundamentos de Antropología'],
  4:['Comportamiento Estructural','Sostenibilidad y Economía Circular','Diagnóstico y Recuperación de Edificaciones','Planificación y Programación de Proyectos','Ética para el Trabajo','Gestión de la Microempresa'],
  5:['Taller Integrado'],
};

// Restauración de Bienes Patrimoniales · https://malla.duoc.cl/mallas/construccion/032-restauracion-bienes-patrimoniales.html
MALLAS_DUOC_EXTRA['DUOC-RESTAURACION-DE-BIENES-PATRIMONIALES']={
  1:['Criterios y Acciones de Restauración','Materialidad y Diagnóstico en Sistemas Constructivos en Tierra','Materialidad y Diagnóstico en Bienes Patrimoniales de Madera','Fundamentos Topográficos','La Aventura de Ser Humano','Habilidades Numéricas'],
  2:['Captura Digital de Infraestructura Patrimonial','Materialidad y Diagnóstico en Bienes Patrimoniales Pétreos','Intervención en Sistemas Constructivos en Tierra','Taller de Carpintería y Ebanistería','IA en Herramientas Digitales','Habilidades de Comunicación'],
  3:['Planificación de Intervenciones en Bienes Patrimoniales','Intervención en Bienes Patrimoniales Pétreos','Materialidad y Diagnóstico en Bienes Patrimoniales Metálicos','Intervención en Bienes Muebles e Inmuebles en Madera'],
  4:['Embalaje de Bienes Patrimoniales','Intervención en Bienes Patrimoniales Metálicos','Taller de Matricería, Ornamentos y Decoración','Ética para el Trabajo','Gestión de la Microempresa'],
  5:['Taller Integrado'],
};

// Dibujo y Modelamiento Arquitectónico y Estructural · https://malla.duoc.cl/mallas/construccion/033-dibujo-modelamiento-arquitectonico-estructural.html
MALLAS_DUOC_EXTRA['DUOC-DIBUJO-Y-MODELAMIENTO-ARQUITECTONICO-Y-ESTRUCTURAL']={
  1:['Captura Digital para Modelado de Proyectos','Representación Digital de Proyectos','Modelado de Edificación','La Aventura de Ser Humano','IA en Herramientas Digitales','Habilidades Numéricas'],
  2:['Captura Digital de Infraestructura Patrimonial','Modelado de Sistemas Estructurales','Modelado de Especialidades','Gestión Documental BIM','Tramitación y Estudio de Proyectos','Habilidades de Comunicación'],
  3:['Integración Bim-gis para Obras Civiles','Detallamiento Constructivo Digital','Coordinación de Proyectos','Gestión de la Microempresa'],
  4:['Modelado de Estructuras de Acero','Revisión Avanzada de Procesos BIM','Modelado de Sistemas Industrializados','Ética para el Trabajo'],
  5:['Taller Integrado'],
};

// Ingeniería en Prevención de Riesgos · https://malla.duoc.cl/mallas/construccion/034-ing-prevencion-riesgos.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-PREVENCION-DE-RIESGOS']={
  1:['Fundamentos de la Prevención de Riesgos','Sectores Económicos y Procesos Productivos','IA en Herramientas Digitales','Fundamentos de Antropología','Habilidades Numéricas','Habilidades de Comunicación'],
  2:['Riesgos Psicosociales','Riesgos Físicos','Riesgos Biológicos','Legislación Laboral y Prevención de Riesgos','Matemáticas para el Análisis Técnico'],
  3:['Riesgos Químicos','Riesgos Ergonómicos','Materiales, Residuos Peligrosos y Control de Incendios','Formación para la Gestión Preventiva'],
  4:['Administración de la Prevención','Sistemas de Gestión en Seguridad y Salud en el Trabajo','Procedimientos ante Incidentes','Ética para el Trabajo'],
  5:['Sistemas de Gestión Medioambiental','Sistemas de Gestión de Calidad','Gestión ante Desastres','Cultura Organizacional y Prevención de Riesgos','Gestión de la Microempresa','Análisis de Datos'],
  6:['Gestión de Riesgos en Seguridad y Salud en el Trabajo','Sistemas de Gestión Integrados','Diseño de Planes de Formación y Gestión de Personas','Finanzas para la Gestión Preventiva','Ética Profesional'],
  7:['Auditoría en Sistemas de Gestión','Continuidad Operacional','Visualización y Comunicación de Datos','Evaluación de Proyectos de SST'],
  8:['Taller Integrado'],
};

// Ingeniería en Construcción · https://malla.duoc.cl/mallas/construccion/036-ing-construccion.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-CONSTRUCCION']={
  1:['Fundamentos Topográficos','Taller de Obras de Construcción','Construcción y Sociedad','Habilidades Numéricas','Habilidades de Comunicación'],
  2:['Taller de Instalaciones','IA en Obras de Construcción','Cubicaciones','IA en Herramientas Digitales','Matemáticas para el Análisis Técnico'],
  3:['Obras Civiles','Taller de Hormigón','Costos y Presupuestos','Gestión de Riesgos en la Construcción','Fundamentos de Antropología'],
  4:['Comportamiento Estructural','Sostenibilidad y Economía Circular','Diagnóstico y Recuperación de Edificaciones','Planificación y Programación de Proyectos','Ética para el Trabajo','Gestión de la Microempresa'],
  5:['Mecánica de Suelos','Análisis Estructural y Comportamiento Sísmico','Instalaciones Especiales','Gestión de Calidad','Coordinación BIM','Análisis de Datos'],
  6:['Tecnología del Hormigón','Obras de Infraestructura','Gestión del Agua en la Construcción','Gestión Avanzada de Proyectos','Gestión de Negocios y Evaluación de Proyectos'],
  7:['Estudio de Propuestas','Edificación en Altura','Optimización y Productividad','Liderazgo y Gestión de Personas','Ética Profesional'],
  8:['Taller Integrado'],
};

// Técnico en Prevención de Riesgos · https://malla.duoc.cl/mallas/construccion/037-tec-prevencion-riesgos.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-PREVENCION-DE-RIESGOS']={
  1:['Fundamentos de la Prevención de Riesgos','Sectores Económicos y Procesos Productivos','IA en Herramientas Digitales','Fundamentos de Antropología','Habilidades Numéricas','Habilidades de Comunicación'],
  2:['Riesgos Psicosociales','Riesgos Físicos','Riesgos Biológicos','Legislación Laboral y Prevención de Riesgos','Matemáticas para el Análisis Técnico'],
  3:['Riesgos Químicos','Riesgos Ergonómicos','Materiales, Residuos Peligrosos y Control de Incendios','Formación para la Gestión Preventiva'],
  4:['Administración de la Prevención','Sistemas de Gestión en Seguridad y Salud en el Trabajo','Procedimientos ante Incidentes','Ética para el Trabajo'],
  5:['Taller Integrado'],
};

// Diseño Industrial e Innovación de Productos · https://malla.duoc.cl/mallas/diseno/039-diseno-industrial-innovacion-productos.html
MALLAS_DUOC_EXTRA['DUOC-DISENO-INDUSTRIAL-E-INNOVACION-DE-PRODUCTOS']={
  1:['Contexto Histórico del Diseño','Comunicación Visual','Herramientas Colaborativas para Procesos Creativos','Forma y Materialidad','Sketching','Matemáticas para Creativos'],
  2:['Visualización de Ideas y Procesos Creativos','Diseño Sustentable','Conceptualización de Productos','Modelado 3D y Representación de Productos','Fundamentos de Antropología','Habilidades de Comunicación'],
  3:['Herramientas IA para Procesos Creativos','Ecodiseño y Productos Sustentables','Referentes del Diseño de Productos','Fabricación Digital'],
  4:['Branding y Estrategias de Difusión','Diseño de Productos para las Personas','Representación Fotorealista de Productos','Ética para el Trabajo','Inglés Elemental I'],
  5:['Diseño de Familias de Productos','Tecnologias y Materiales para el Diseño de Productos','Inglés Elemental II'],
  6:['Innovacion Aplicada a Productos','Portafolio Profesional I','Documentación y Optimización de Productos','Inglés Intermedio I'],
  7:['Gestión de Proyectos Creativos','Ingles Intermedio II'],
  8:['Portafolio Profesional II','Ética Profesional'],
};

// Diseño Gráfico · https://malla.duoc.cl/mallas/diseno/040-diseno-grafico.html
MALLAS_DUOC_EXTRA['DUOC-DISENO-GRAFICO']={
  1:['Contexto Histórico del Diseño','Comunicación Visual','Herramientas Colaborativas para Procesos Creativos','Representación Gráfica','Aplicación de Elementos del Diseño Gráfico','Matemáticas para Creativos'],
  2:['Visualización de Ideas y Procesos Creativos','Diseño Sustentable','Referentes del Diseño Gráfico','Diseño de Piezas Gráficas','Fundamentos de Antropología','Habilidades de Comunicación'],
  3:['Desarrollo Web Básico','Producción Gráfica Digital','Materiales y Procesos Productivos','Diseño de Publicaciones'],
  4:['Branding y Estrategias de Difusión','Diagramación con CSS','Construcción de Sistemas Gráficos','Diseño de Sistemas de Identidad Visual','Inglés Elemental I'],
  5:['Herramientas IA para Procesos Creativos','Motion Graphics','Diseño de Interfaces e Interacciones','Inglés Elemental II'],
  6:['Portafolio Profesional I','Representación 3D','Proyecto de Diseño Gráfico','Ética para el Trabajo','Inglés Intermedio I'],
  7:['Gestión de Proyectos Creativos','Ingles Intermedio II'],
  8:['Portafolio Profesional II','Ética Profesional'],
};

// Desarrollo y Diseño Web · https://malla.duoc.cl/mallas/diseno/041-desarrollo-diseno-web.html
MALLAS_DUOC_EXTRA['DUOC-DESARROLLO-Y-DISENO-WEB']={
  1:['Arquitectura y Diseño de Interfaces','Habilidades Numéricas','Habilidades Básicas de Comunicación','Inglés Básico I'],
  2:['Lenguaje Semántico y de Hojas de Estilo','Habilidades del Lenguaje Matemático','Habilidades de Comunicación Efectiva','Inglés Basico II'],
  3:['Lenguajes de Programación','Administración de Contenidos','Fundamentos de Antropología','ESP Desarrollo y Diseño Web'],
  4:['Emprendimiento y Servicios Web','Ética para el Trabajo'],
  5:['Portafolio de Título'],
};

// Diseño de Ambientes · https://malla.duoc.cl/mallas/diseno/042-diseno-ambientes.html
MALLAS_DUOC_EXTRA['DUOC-DISENO-DE-AMBIENTES']={
  1:['Contexto Histórico del Diseño','Comunicación Visual','Herramientas Colaborativas para Procesos Creativos','Configuración y Ambientación Espacial','Modelos de Representación Conceptual','Matemáticas para Creativos'],
  2:['Visualización de Ideas y Procesos Creativos','Ambientación de Eventos','Referentes para el Diseño de Ambientes','Normativa y Estándares para el Diseño de Espacios','Fundamentos de Antropología','Habilidades de Comunicación'],
  3:['Herramientas IA para Procesos Creativos','Diseño para Espacios Residenciales','Planimetría Técnica de Proyectos','Proveedores y Productos para el Diseño de Ambientes','Ética para el Trabajo'],
  4:['Diseño Sustentable','Branding y Estrategias de Difusión','Diseño de Espacios Corporativos','Representación 3D Fotorrealista','Inglés Elemental I'],
  5:['Diseño de Espacios para Uso Público','Documentación Técnica','Paisajismo','Inglés Elemental II'],
  6:['Portafolio Profesional I','Proyecto de Diseño de Ambientes','Iluminación de Espacios','Inglés Intermedio I'],
  7:['Gestión de Proyectos Creativos','Ingles Intermedio II'],
  8:['Portafolio Profesional II','Ética Profesional'],
};

// Diseño de Vestuario · https://malla.duoc.cl/mallas/diseno/043-diseno-vestuario.html
MALLAS_DUOC_EXTRA['DUOC-DISENO-DE-VESTUARIO']={
  1:['Contexto Histórico del Diseño','Comunicación Visual','Herramientas Colaborativas para Procesos Creativos','Forma, Color y Textil','Técnicas de Patronaje y Confección','Representación Análoga de Vestuario'],
  2:['Visualización de Ideas y Procesos Creativos','Exploración Textil para Diseño de Vestuario','Referentes del Diseño de Vestuario','Textiles y Técnicas de Patronaje y Confección','Fundamentos de Antropología','Matemáticas para Creativos'],
  3:['Líneas de Producto de Vestuario','Patronaje y Transformación Experimental','Fichas Técnicas Inglés-español','Habilidades de Comunicación'],
  4:['Diseño Sustentable','Branding y Estrategias de Difusión','Vestuario Centrado en el Usuario','Soluciones Digitales para la Producción de Vestuario','Inglés Elemental I'],
  5:['Herramientas IA para Procesos Creativos','Diseño de Colecciones de Vestuario','Gestion y Negociación de Moda','Critica y Medios de Moda','Inglés Elemental II'],
  6:['Portafolio Profesional I','Colecciones de Vestuario para Mercado Masivo','Moda y Sostenibilidad','Ética para el Trabajo','Inglés Intermedio I'],
  7:['Gestión de Proyectos Creativos','Ingles Intermedio II'],
  8:['Portafolio Profesional II','Ética Profesional'],
};

// Ilustración en Contextos Globales · https://malla.duoc.cl/mallas/diseno/044-ilustracion-contextos-globales.html
MALLAS_DUOC_EXTRA['DUOC-ILUSTRACION-EN-CONTEXTOS-GLOBALES']={
  1:['Contexto Histórico del Diseño','Comunicación Visual','Herramientas Colaborativas para Procesos Creativos','Técnicas de Representación Visual','Figura Humana y Representación','Habilidades de Comunicación'],
  2:['Visualización de Ideas y Procesos Creativos','Figura Humana y Movimiento','Referentes de la Ilustración','Ilustración Aplicada a Productos','Fundamentos de Antropología','Matemáticas para Creativos'],
  3:['Herramientas IA para Procesos Creativos','Pintura Digital','Figura Humana y Experimentación','Proyecto de Ilustración Publicitaria'],
  4:['Diseño Sustentable','Branding y Estrategias de Difusión','Esculpido Digital','Proyecto de Ilustración Editorial','Inglés Elemental I'],
  5:['Ilustración Botánica','Storyboard y Animatic','Proyecto de Ilustración para Concept Art','Inglés Elemental II'],
  6:['Portafolio Profesional I','Ilustración Científica','Proyecto de Ilustración para Mercados Globales','Ética para el Trabajo','Inglés Intermedio I'],
  7:['Gestión de Proyectos Creativos','Ingles Intermedio II'],
  8:['Portafolio Profesional II','Ética Profesional'],
};

// Gastronomía Internacional · https://malla.duoc.cl/mallas/gastronomia/045-gastronomia-internacional.html
MALLAS_DUOC_EXTRA['DUOC-GASTRONOMIA-INTERNACIONAL']={
  1:['Cocina Básica','Panadería Chilena','Higiene y Prevención de Riesgos','Habilidades Numéricas','Habilidades de Comunicación'],
  2:['Cocina del Mundo','Pastelería y Repostería I','Nutrición y Control de Calidad de los Alimentos','Vinos, Cerveza y Mixología','Taller Habilidades para la Gastronomía I','Herramientas de Gestión'],
  3:['Cocina Chilena y Servicio de Comedores Básico','Pastelería y Repostería II','Gastronomía Científica I','Administración de Operaciones Gastronómicas','Práctica Inicial','La Aventura de Ser Humano'],
  4:['Cocina Internacional y Servicio de Comedores Avanzado','Bollería y Masas Dulces','Gastronomía Científica II','Gestion en Micro Empresas Gastronómicas y Emprendimiento','Taller Habilidades para la Gastronomía II','Ética para el Trabajo'],
  5:['Cocina Criolla Chilena','Pastelería y Reposteria Criolla','Vinos','Gastronomía Científica III','Practica Intermedia Profesional'],
  6:['Cocina de Alta Gama I','Alta Pastelería y Repostería I','Taller Habilidades para la Gastronomía III','Gastronomía Consciente'],
  7:['Cocina de Alta Gama II','Alta Pastelería y Repostería II','Taller Habilidades para la Gastronomía IV','Gestión de Empresas Gastronómicas','Ética Profesional'],
};

// Gastronomía · https://malla.duoc.cl/mallas/gastronomia/046-gastronomia.html
MALLAS_DUOC_EXTRA['DUOC-GASTRONOMIA']={
  1:['Cocina Básica','Panadería Chilena','Higiene y Prevención de Riesgos','Habilidades Numéricas','Habilidades de Comunicación'],
  2:['Cocina del Mundo','Pastelería y Repostería I','Nutrición y Control de Calidad de los Alimentos','Vinos, Cerveza y Mixología','Taller Habilidades para la Gastronomía I','Herramientas de Gestión'],
  3:['Cocina Chilena y Servicio de Comedores Básico','Pastelería y Repostería II','Gastronomía Científica I','Administración de Operaciones Gastronómicas','Práctica Inicial','La Aventura de Ser Humano'],
  4:['Cocina Internacional y Servicio de Comedores Avanzado','Bollería y Masas Dulces','Gastronomía Científica II','Gestion en Micro Empresas Gastronómicas y Emprendimiento','Taller Habilidades para la Gastronomía II','Ética para el Trabajo'],
};

// Analista Programador · https://malla.duoc.cl/mallas/informatica-telecomunicaciones/047-analista-programador.html
MALLAS_DUOC_EXTRA['DUOC-ANALISTA-PROGRAMADOR']={
  1:['Fundamentos de Programación','Bases de Innovación','Introducción a Cloud Computing','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Desarrollo Orientado a Objetos','Base de Datos Aplicada I','Ingeniería de Requisitos','Fundamentos de Antropología','Matemática Aplicada','Inglés Elemental I'],
  3:['Desarrollo Full Stack I','Base de Datos Aplicada II','Ingeniería de Software','Inglés Elemental II'],
  4:['Desarrollo Full Stack II','Desarrollo de Aplicaciones Móviles','Taller de Base de Datos','Ética para el Trabajo','Estadística Descriptiva','Inglés Intermedio I'],
  5:['Taller Aplicado de Programación'],
};

// Técnico en Redes y Telecomunicaciones · https://malla.duoc.cl/mallas/informatica-telecomunicaciones/048-tec-redes-telecomunicaciones.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-REDES-Y-TELECOMUNICACIONES']={
  1:['Introducción a las Telecomunicaciones','Soporte Computacional IT Essentials','Transformación Digital','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Conectividad de Redes','Instalaciones y Soporte de Telecomunicaciones','Instalación de Redes de Fibra Óptica','Programación para Algoritmos para IoT','Fundamentos de Antropología','Matemática Aplicada'],
  3:['Introducción a Redes Corporativas','Técnicas y Administración en Monitoreo de Redes','Sistemas Operativos Corporativos','Introducción a Ciberseguridad','Inglés Elemental I'],
  4:['Administración y Monitoreo de Redes de Datos','Sistemas Operativos Corporativos en Cloud','Cyberops','Bases de Innovación','Ética para el Trabajo','Inglés Elemental II'],
  5:['Taller Aplicado de Soporte y Redes'],
};

// Ingeniería en Redes y Telecomunicaciones · https://malla.duoc.cl/mallas/informatica-telecomunicaciones/049-ing-redes-telecomunicaciones.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-REDES-Y-TELECOMUNICACIONES']={
  1:['Introducción a las Telecomunicaciones','Soporte Computacional IT Essentials','Transformación Digital','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Conectividad de Redes','Instalaciones y Soporte de Telecomunicaciones','Instalación de Redes de Fibra Óptica','Programación para Algoritmos para IoT','Fundamentos de Antropología','Matemática Aplicada'],
  3:['Introducción a Redes Corporativas','Técnicas y Administración en Monitoreo de Redes','Sistemas Operativos Corporativos','Introducción a Ciberseguridad','Inglés Elemental I'],
  4:['Administración y Monitoreo de Redes de Datos','Sistemas Operativos Corporativos en Cloud','Cyberops','Bases de Innovación','Ética para el Trabajo','Inglés Elemental II'],
  5:['Networking Avanzado I','Comunicaciones Corporativas','Ciberseguridad Avanzada I','Estadística Descriptiva','Inglés Intermedio I'],
  6:['Networking Avanzado II','Programación de Redes Inteligentes','Soluciones de Colaboración y Telepresencia','Ciberseguridad Avanzada II','Prototipado de Soluciones en IoT'],
  7:['Diseño de Redes Corporativas','Inteligencia Artificial Aplicada a Redes','Gestión de Proyectos de Tecnología','Ética Profesional'],
  8:['Taller Aplicado en Conectividad y Redes','Habilidades Comunicacionales para el Trabajo'],
};

// Ingeniería en Informática · https://malla.duoc.cl/mallas/informatica-telecomunicaciones/050-ing-informatica.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-INFORMATICA']={
  1:['Fundamentos de Programación','Bases de Innovación','Introducción a Cloud Computing','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Desarrollo Orientado a Objetos','Base de Datos Aplicada I','Ingeniería de Requisitos','Fundamentos de Antropología','Inglés Elemental I','Matemática Aplicada'],
  3:['Desarrollo Full Stack I','Base de Datos Aplicada II','Ingeniería de Software','Inglés Elemental II'],
  4:['Desarrollo de Aplicaciones Móviles','Desarrollo Full Stack II','Taller de Base de Datos','Ética para el Trabajo','Estadística Descriptiva','Inglés Intermedio I'],
  5:['Evaluación de Proyectos de Software','Desarrollo Full Stack III','Introducción a Herramientas Devops'],
  6:['Gestion de Proyectos de Software','Desarrollo Cloud Native I','Seguridad y Calidad en el Desarrollo de Software'],
  7:['Arquitecturas TI Contemporáneas','Desarrollo Cloud Native II','BPM Aplicado','Ética Profesional'],
  8:['Taller Aplicado de Software','Taller de Tecnologias de Vanguardia'],
};

// Ingeniería en Infraestructura Tecnológica · https://malla.duoc.cl/mallas/informatica-telecomunicaciones/051-ing-infraestructura-tecnologica.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-INFRAESTRUCTURA-TECNOLOGICA']={
  1:['Fundamentos Cloud I','Bases de Innovación','Sistemas Operativos I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Fundamentos Cloud II','Sistemas Operativos II','Seguridad de la Información','Fundamentos de Antropología','Matemática Aplicada','Inglés Elemental I'],
  3:['Infraestructura Cloud I','Infraestructura de Aplicaciones I','Fundamentos de Programación','Inglés Elemental II'],
  4:['Infraestructura de Aplicaciones II','Ciclo de Vida del Software I','Infraestructura como Código I','Administración de Plataformas de Ciberseguridad','Ética para el Trabajo','Inglés Intermedio I'],
  5:['Ciclo de Vida del Software II','Infraestructura como Código II','Infraestructura Cloud II'],
  6:['Ciberseguridad Empresarial','Arquitectura Cloud','Monitoreo y Observabilidad'],
  7:['Gestión de Servicios TI','Gestión de Proyectos Tecnológicos','Arquitectura de Ciberseguridad','Ética Profesional'],
  8:['Taller Aplicado de Arquitectura'],
};

// Técnico en Mantenimiento Industrial · https://malla.duoc.cl/mallas/ingenieria-rrnn/057-tec-mantenimiento-industrial.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-MANTENIMIENTO-INDUSTRIAL']={
  1:['Metrología','Física Aplicada','Sistemas Hidráulicos y Neumáticos','Tecnología de los Materiales','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Interpretación de Planos y Manuales Industriales','Montaje Mecánico','Procesos de Mantenimiento','Electrotecnia Aplicada','Seguridad Ocupacional','Álgebra'],
  3:['Mantenimiento de Sistemas Hidráulicos y Neumáticos','Mantenimiento de Sistemas Mecánicos','Mecatrónica Industrial','Desarrollo Sostenible','Fundamentos de Antropología','Inglés Elemental I'],
  4:['Mantenimiento de Sistemas Industriales','Diagnóstico de Sistemas Electromecánicos','Administración del Mantenimiento','Ética para el Trabajo','Inglés Elemental II','Proyectos de Innovación y Emprendimiento'],
  5:['Taller de Título'],
};

// Técnico en Mantenimiento Industrial (Dual) · https://malla.duoc.cl/mallas/ingenieria-rrnn/058-tec-mantenimiento-industrial-dual.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-MANTENIMIENTO-INDUSTRIAL-DUAL']={
  1:['Metrología','Física Aplicada','Sistemas Hidráulicos y Neumáticos','Tecnología de los Materiales','Taller Excelencia Operacional y Prevención de Riesgos','Nivelación Matemática','Habilidades Comunicacionales para el Ambiente Laboral I'],
  2:['Interpretación de Planos y Manuales Industriales','Montaje Mecánico','Procesos de Mantenimiento','Electrotecnia Aplicada','Seguridad Ocupacional','Taller Dual 1','Álgebra'],
  3:['Mantenimiento de Sistemas Hidráulicos y Neumáticos','Mantenimiento de Sistemas Mecánicos','Mecatrónica Industrial','Desarrollo Sostenible','Taller Dual 2','Fundamentos de Antropología','Habilidades Comunicacionales para el Ambiente Laboral II','Inglés Elemental I'],
  4:['Mantenimiento de Sistemas Industriales','Diagnóstico de Sistemas Electromecánicos','Administración del Mantenimiento','Taller Dual 3','Ética para el Trabajo','Inglés Elemental II','Proyectos de Innovación y Emprendimiento'],
  5:['Taller Integrado TMI con la Industria'],
};

// Ingeniería en Maquinaria y Vehículos Pesados · https://malla.duoc.cl/mallas/ingenieria-rrnn/059-ing-maquinaria-vehiculos-pesados.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-MAQUINARIA-Y-VEHICULOS-PESADOS']={
  1:['Herramientas y Metrología para Mantenimiento','Técnicas Aplicadas de Mantenimiento','Electrotecnia Aplicada I','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Dirección, Suspensión y Frenos','Electrotecnia Aplicada II','Diagnóstico y Reparación de Motores de Combustión Interna','Seguridad Ocupacional','Fundamentos de Antropología','Álgebra'],
  3:['Mantenimiento de Hidráulica y Neumática','Electricidad MVP','Electromovilidad de MVP','Actuadores y Sensores','Ética para el Trabajo','Inglés Elemental I'],
  4:['Sistemas de Inyección Diésel','Sistemas de Transmisión','Diagnóstico de Hidráulica y Neumática','Electrónica MVP y Multiplexado','Desarrollo Sostenible','Inglés Elemental II'],
  5:['Administración de Talleres de Maquinaria Pesada','Rendimiento del Motor y Dinamómetro','Monitoreo, Seguridad y Control de MVP','Inglés Intermedio I','Proyectos de Innovación y Emprendimiento'],
  6:['Formulación y Evaluación de Proyectos de Maquinaria Pesada','Mantenimiento, Logística y Distribución de Repuestos de Maquinaria Pesada','Control de Calidad y Garantías de Maquinaria Pesada','Diagnostico Avanzado de Maquinaria Pesada','Ética Profesional','Ingles Intermedio II'],
  7:['Seguridad y Medio Ambiente de Maquinaria Pesada','Soluciones Electrónicas Avanzadas de MVP','Lubricantes y Combustibles','Gestión de Proyectos II','ESP MVP'],
  8:['Taller de Título'],
};

// Técnico en Electricidad y Energías Renovables · https://malla.duoc.cl/mallas/ingenieria-rrnn/060-tec-electricidad-energias-renovables.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-ELECTRICIDAD-Y-ENERGIAS-RENOVABLES']={
  1:['Electrotecnia I','Dibujo de Planos Eléctricos','Fundamentos de Energías Renovables','Seguridad Ocupacional','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Electrotecnia II','Instalaciones Eléctricas / Iluminación','Instalación de Sistemas de Energías Renovables','Fundamentos de Antropología','Herramientas Matemáticas para la Electricidad','Inglés Elemental I'],
  3:['Máquinas Eléctricas','Diseño de Mallas y Protecciones Eléctricas','Normativa Eléctrica y de Energías Renovables','Diseño de Instalaciones de Energías Renovables','Desarrollo Sostenible','Etica para el Trabajo','Inglés Elemental II'],
  4:['Gestión de Mantenimiento de Instalaciones Eléctricas y Renovables','Diseño de Proyectos de Instalaciones Eléctricas en Baja Tensión','Inspección Técnica de Obras de Proyectos Eléctricos y EERR','Diseño de Proyectos de Energías Renovables','Herramientas de Análisis para la Gestión'],
  5:['Taller de Título','Proyectos de Innovación'],
};

// Técnico en Geología · https://malla.duoc.cl/mallas/ingenieria-rrnn/061-tec-geologia.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-GEOLOGIA']={
  1:['Técnicas de Muestreo y Calidad','Desarrollo Sostenible','Topografía e Instrumental Geológico','Geología','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Perforación Aplicada','Seguridad Ocupacional','Petrología y Mineralogía','Técnicas de Mapeo Geológico','Fundamentos de Antropología','Inglés Elemental I'],
  3:['Geotecnia: Mecánica de Suelos','Preparación de Muestras Petrográficas','Hidrogeología','Sistema de Información Geográfico GRT','Inglés Elemental II','Herramientas de Análisis para la Gestión'],
  4:['Geomecánica: Mecánica de Rocas','Exploración de Yacimientos Minerales','Muestreo de Pozos de Agua','Habilitación de Pozos de Agua','Planificación de Campañas Geológicas y Prevención de Riesgos','Ética para el Trabajo'],
  5:['Taller de Título: Geología','Proyectos de Innovación'],
};

// Técnico en Electricidad y Automatización Industrial · https://malla.duoc.cl/mallas/ingenieria-rrnn/062-tec-electricidad-automatizacion-industrial.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL']={
  1:['Electrotecnia I','Dibujo de Planos Eléctricos','Física Aplicada a Procesos Industriales','Seguridad Ocupacional','Herramientas Digitales para la Comunicación en Electricidad','Herramientas Matemáticas para la Electricidad'],
  2:['Electrotecnia II','Instalaciones Eléctricas / Iluminación','Bases de Electrónica y Programación','Sistemas Electroneumáticos Industriales','Fundamentos de Antropología','Álgebra y Trigonometría'],
  3:['Máquinas Eléctricas','Diseño de Mallas y Protecciones Eléctricas','Programación de PLC','Instrumentación Industrial','Ética para el Trabajo'],
  4:['Diseño de Proyectos de Instalaciones Eléctricas de Baja Tensión','Redes de Comunicación Industrial','Programas de Sistemas IIoT','Gestión del Mantenimiento','Innovación y Desarrollo Sostenible','Manual Reading Skills','Cálculo Diferencial'],
  5:['Taller de Título'],
};

// Técnico en Electricidad y Automatización Industrial (Dual) · https://malla.duoc.cl/mallas/ingenieria-rrnn/063-tec-electricidad-automatizacion-industrial-dual.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL-DUAL']={
  1:['Electrotecnia I','Dibujo de Planos Eléctricos','Física Aplicada a Procesos Industriales','Seguridad Ocupacional','Herramientas Digitales para la Comunicación en Electricidad','Herramientas Matemáticas para la Electricidad'],
  2:['Electrotecnia II','Instalaciones Eléctricas / Iluminación','Bases de Electrónica y Programación','Sistemas Electroneumáticos Industriales','Taller Dual 1','Fundamentos de Antropología','Álgebra y Trigonometría'],
  3:['Máquinas Eléctricas','Diseño de Mallas y Protecciones Eléctricas','Programación de PLC','Instrumentación Industrial','Taller Dual 2','Ética para el Trabajo'],
  4:['Diseño de Proyectos de Instalaciones Eléctricas de Baja Tensión','Redes de Comunicación Industrial','Programas de Sistemas IIoT','Gestión del Mantenimiento','Taller Dual 3','Innovación y Desarrollo Sostenible','Manual Reading Skills','Cálculo Diferencial'],
  5:['Taller Integrado TEAI'],
};

// Técnico en Maquinaria y Vehículos Pesados · https://malla.duoc.cl/mallas/ingenieria-rrnn/064-tec-maquinaria-vehiculos-pesados.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-MAQUINARIA-Y-VEHICULOS-PESADOS']={
  1:['Electrotecnia Aplicada I','Herramientas y Metrología para Mantenimiento','Técnicas Aplicadas de Mantenimiento','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Electrotecnia Aplicada II','Diagnóstico y Reparación de Motores de Combustión Interna','Dirección, Suspensión y Frenos','Seguridad Ocupacional','Fundamentos de Antropología','Álgebra'],
  3:['Electricidad MVP','Actuadores y Sensores','Mantenimiento de Hidráulica y Neumática','Electromovilidad de MVP','Ética para el Trabajo','Inglés Elemental I'],
  4:['Sistemas de Inyección Diésel','Diagnóstico de Hidráulica y Neumática','Sistemas de Transmisión','Electrónica MVP y Multiplexado','Desarrollo Sostenible','Inglés Elemental II'],
  5:['Taller de Título','Proyectos de Innovación y Emprendimiento'],
};

// Ingeniería en Mecánica Automotriz y Autotrónica · https://malla.duoc.cl/mallas/ingenieria-rrnn/065-ing-mecanica-automotriz-autotronica.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA']={
  1:['Herramientas y Técnicas para el Mantenimiento','Mantenimiento Automotriz','Autotrónica I Fundamentos Electrónicos','Seguridad Ocupacional','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Mecánica de Motores','Dirección, Suspensión y Frenos','Sistemas de Transmisión Automotriz','Electricidad Automotriz','Autotrónica II Electrónica Aplicada','Fundamentos de Antropología'],
  3:['Sistemas de Inyección de Gasolina','Sistemas de Inyección Diesel','Mecánica de Motos','Autotrónica III Electrónica del Automóvil','Sistemas de Seguridad Confort y Climatización'],
  4:['Líneas de Inspección Técnica','Electromovilidad','Autotrónica IV Sistemas Multiplexado','Diagnóstico Electrónico','Emprendimiento y Sostenibilidad en la Industria Automotriz','Ética para el Trabajo'],
  5:['Laboratorio Dinamómetro','Práctica Intermedia','Administración de Empresas y Gestión de Clientes'],
  6:['Control de Operaciones Automotrices','Gestión de Personas en Empresas Automotrices','Logística y Distribución de Repuestos','Innovación en el Sector Automotriz'],
  7:['Administración y Gestión de Procesos D&P','Gestión de Flotas y Talleres Automotrices','Gestión Comercial y Ventas','Ética Profesional'],
  8:['Taller Integrado Mecánica y Autotrónica'],
};

// Ingeniería en Electricidad y Automatización Industrial · https://malla.duoc.cl/mallas/ingenieria-rrnn/066-ing-electricidad-automatizacion-industrial.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL']={
  1:['Electrotecnia I','Dibujo de Planos Eléctricos','Física Aplicada a Procesos Industriales','Seguridad Ocupacional','Herramientas Digitales para la Comunicación en Electricidad','Herramientas Matemáticas para la Electricidad'],
  2:['Electrotecnia II','Instalaciones Eléctricas / Iluminación','Bases de Electrónica y Programación','Sistemas Electroneumáticos Industriales','Fundamentos de Antropología','Álgebra y Trigonometría'],
  3:['Máquinas Eléctricas','Diseño de Mallas y Protecciones Eléctricas','Programación de PLC','Instrumentación Industrial','Ética para el Trabajo'],
  4:['Diseño de Proyectos de Instalaciones Eléctricas de Baja Tensión','Redes de Comunicación Industrial','Programas de Sistemas IIoT','Gestión del Mantenimiento','Innovación y Desarrollo Sostenible','Manual Reading Skills','Cálculo Diferencial'],
  5:['Redes y Subestaciones Eléctricas','Sistemas de Control y Supervisión','Robótica Industrial','Cálculo Integral'],
  6:['Sistemas de Energía y Potencia','Control Automático','Control de Procesos Industriales','Mantenimiento de Sistemas Ciberfísicos','Inglés Elemental I'],
  7:['Diseño de Proyectos de Instalaciones Eléctricas de Media y Alta Tensión','Energías Renovables','Soluciones de Automatización y Control Industrial','Gestión de Proyectos Industriales','Ética Profesional','Inglés Elemental II'],
  8:['Taller de Título'],
};

// Ingeniería en Mantenimiento Industrial · https://malla.duoc.cl/mallas/ingenieria-rrnn/067-ing-mantenimiento-industrial.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL']={
  1:['Metrología','Física Aplicada','Sistemas Hidráulicos y Neumáticos','Tecnología de los Materiales','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Interpretación de Planos y Manuales Industriales','Montaje Mecánico','Procesos de Mantenimiento','Electrotecnia Aplicada','Seguridad Ocupacional','Álgebra'],
  3:['Mantenimiento de Sistemas Hidráulicos y Neumáticos','Mantenimiento de Sistemas Mecánicos','Mecatrónica Industrial','Desarrollo Sostenible','Fundamentos de Antropología','Inglés Elemental I'],
  4:['Mantenimiento de Sistemas Industriales','Diagnóstico de Sistemas Electromecánicos','Administración del Mantenimiento','Ética para el Trabajo','Inglés Elemental II','Proyectos de Innovación y Emprendimiento'],
  5:['Aplicación de Materiales en la Industria','Procesos Industriales','Herramientas de Gestión','Normas de Control y de Calidad y Medio Ambiente','Inglés Intermedio I','Estadística Descriptiva'],
  6:['Análisis No Destructivo I (Vibraciones/ Ultrasonido)','Operación y Logística de Suministro','Eficiencia Energética','Coordinación y Supervisión en Terreno','Ingles Intermedio II'],
  7:['Análisis No Destructivo II (Termografía/ Tribología)','Evaluación de Proyectos','Gestión del Mantenimiento','Industria 4.0','Ética Profesional'],
  8:['Taller de Título'],
};

// Ingeniería en Medio Ambiente · https://malla.duoc.cl/mallas/ingenieria-rrnn/068-ing-medio-ambiente.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-MEDIO-AMBIENTE']={
  1:['Ecología y Biodiversidad','Biología para la Industria','Parametros Ambientales desde la Quimica','Ciencias Ambientales','Nivelación Matemática','Habilidades Básicas de Comunicación'],
  2:['Ecología y Sustentabilidad','Física Ambiental','Taller de Química Orgánica','Técnicas de Muestreo','Álgebra','Habilidades de Comunicación Efectiva','Inglés Básico I'],
  3:['Parámetros Ambientales desde la Física','Climatología e Hidrología','Residuos','Fundamentos de Antropología','Estadística Descriptiva','Inglés Basico II'],
  4:['Reportería Ambiental','Monitoreo de Variables Ambientales','Tecnología Aplicada al Monitoreo','Operaciones Ambientales y sus Normativas','Ética para el Trabajo','Cálculo Diferencial','Mentalidad Emprendedora','Inglés Elemental I'],
  5:['Impacto Ambiental','Prevención de Riesgos e Higiene','Economía Ambiental','Procesos Industriales','Estadística Inferencial','Inglés Elemental II'],
  6:['Legislación Ambiental Aplicada','Sistema de Gestión Integrado y Auditoría','Sistema de Gestión Sustentable','Inglés Intermedio'],
  7:['Fiscalización Ambiental','Sistemas de Información Geográfica','Ética Profesional','Innovación en Productos y Servicios'],
  8:['Portafolio de Título'],
};

// Técnico en Mecánica Automotriz y Autotrónica · https://malla.duoc.cl/mallas/ingenieria-rrnn/069-tec-mecanica-automotriz-autotronica.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA']={
  1:['Herramientas y Técnicas para el Mantenimiento','Mantenimiento Automotriz','Autotrónica I Fundamentos Electrónicos','Seguridad Ocupacional','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Mecánica de Motores','Dirección, Suspensión y Frenos','Sistemas de Transmisión Automotriz','Electricidad Automotriz','Autotrónica II Electrónica Aplicada','Fundamentos de Antropología'],
  3:['Sistemas de Inyección de Gasolina','Sistemas de Inyección Diesel','Mecánica de Motos','Autotrónica III Electrónica del Automóvil','Sistemas de Seguridad Confort y Climatización'],
  4:['Líneas de Inspección Técnica','Electromovilidad','Autotrónica IV Sistemas Multiplexado','Diagnóstico Electrónico','Emprendimiento y Sostenibilidad en la Industria Automotriz','Ética para el Trabajo'],
  5:['Taller Integrado Mecánica y Autotrónica'],
};

// Técnico en Mecánica Automotriz y Autotrónica (Dual) · https://malla.duoc.cl/mallas/ingenieria-rrnn/070-tec-mecanica-automotriz-autotronica-dual.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA-DUAL']={
  1:['Herramientas y Técnicas para el Mantenimiento','Mantenimiento Automotriz','Autotrónica I Fundamentos Electrónicos','Seguridad Ocupacional','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Sistemas de Transmisión Automotriz','Autotrónica II Electrónica Aplicada','Mecánica de Motores','Dirección, Suspensión y Frenos','Electricidad Automotriz','Taller Dual 1','Fundamentos de Antropología'],
  3:['Mecánica de Motos','Autotrónica III Electrónica del Automóvil','Sistemas de Inyección de Gasolina','Sistemas de Inyección Diesel','Sistemas de Seguridad, Confort y Climatización','Taller Dual 2'],
  4:['Autotrónica IV Sistemas Multiplexado','Diagnóstico Electrónico','Emprendimiento y Sostenibilidad en la Industria Automotriz','Líneas de Inspección Técnica','Electromovilidad','Taller Dual 3','Ética para el Trabajo'],
  5:['Taller Integrado de Mecánica y Autotrónica'],
};

// Técnico Veterinario Pecuario · https://malla.duoc.cl/mallas/ingenieria-rrnn/071-tec-veterinario-pecuario.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-VETERINARIO-PECUARIO']={
  1:['Nutrición Animal','Anatomía Animal','Fisiopatología Animal','Enfermedades Infecciosas en Animales','Seguridad Ocupacional','Matemáticas para la Gestión de la Salud Animal'],
  2:['Reproducción y Obstetricia Animal','Asistencia Quirúrgica','Imagenología','Innovación y Desarrollo Sostenible','La Aventura de Ser Humano','Comunicación Efectiva en Entornos de Salud Animal'],
  3:['Enfermería Veterinaria y Manejo de Urgencias','Conducta Animal y Adiestramiento Canino','Producción de Aves Comerciales','Producción de Rumiantes','Laboratorio Clínico'],
  4:['Producción de Cerdos','Inocuidad y Control Sanitario de Alimentos de Origen Aninal','Estética Canina','Mascotas Exóticas y Fauna Silvestre','Etica para el Trabajo','Desarrollo de Emprendimientos Veterinarios'],
  5:['Taller Integrado TVP'],
};

// Ingeniería Agrícola · https://malla.duoc.cl/mallas/ingenieria-rrnn/073-ing-agricola.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-AGRICOLA']={
  1:['Fundamentos de Edafología','Morfofisiología General','Maquinaria Agrícola','Seguridad Ocupacional','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Fundamentos de Riego','Agrometeorología','Fundamentos de Fertilización Agrícola','Técnicas Agroecológicas','Educación Financiera','Fundamentos de Antropología'],
  3:['Técnicas de Riego','Cultivo de Hortalizas en Sistema Forzado','Enfermedades y Malezas en Cultivos Agrícolas','Manejo y Administración Agrícola','Manejo de Frutales Caducos y Persistentes','Desarrollo Sostenible'],
  4:['Manejo Integrado de Plagas','Cultivo de Hortalizas al Aire Libre','Producción de Vides','Manejo Productivo y Económico de Huertos Frutícolas','Implementación de Protocolos de Certificación y BPA','Ética para el Trabajo'],
  5:['Producción Vitivinífera','Sistemas de Fertirrigación','Manejo de Tecnologías Agrícolas','Gestión Predial','Herramientas de Análisis para la Gestión','Proyectos de Innovación'],
  6:['Gestión de la Producción Agrícola','Gestión Integral de Cultivos','Desarrollo Sostenible en la Agricultura','Flores en la Agricultura','Producción de Semillas','Inglés Elemental I'],
  7:['Agricultura de Precisión','Poscosecha de Productos Hortofrutícolas','Comercialización','Manejo de Agroindustria','Ética Profesional','Inglés Elemental II'],
  8:['Taller de Título: Ingeniería Agrícola'],
};

// Técnico en Control de Calidad de Alimentos · https://malla.duoc.cl/mallas/ingenieria-rrnn/074-tec-calidad-alimentos.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-CONTROL-DE-CALIDAD-DE-ALIMENTOS']={
  1:['Normativa y Protocolos Sanitarios','Análisis y Equipamiento para el Control de Alimentos','Sistemas de Gestión de Inocuidad Alimentaria','Nivelación Matemática','Habilidades de Comunicación'],
  2:['Extracción de Muestras Pecuarias y Agrícolas','Monitoreo y Mejora Continua para la Industria de Alimentos','Bioestadística Aplicada a la Industria Alimentaria','Seguridad Ocupacional','Fundamentos de Antropología','Herramientas de Análisis para la Gestión'],
  3:['Parámetros de Calidad en Productos Pecuarios y Acuícolas','Trazabilidad en la Industria Alimentaria','Innovación y Desarrollo Sostenible'],
  4:['Parámetros de Calidad en Productos Agrícolas','Tecnologías para la Trazabilidad Alimentaria','Gestión Sustentable en la Industria Alimentaria','Ética para el Trabajo'],
  5:['Taller Integrado TCA'],
};

// Técnico Agrícola · https://malla.duoc.cl/mallas/ingenieria-rrnn/075-tec-agricola.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-AGRICOLA']={
  1:['Fundamentos de Edafología','Morfofisiología General','Maquinaria Agrícola','Seguridad Ocupacional','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Fundamentos de Riego','Educación Financiera','Técnicas Agroecológicas','Fundamentos de Fertilización Agrícola','Agrometeorología','Fundamentos de Antropología'],
  3:['Técnicas de Riego','Manejo de Frutales Caducos y Persistentes','Cultivo de Hortalizas en Sistema Forzado','Enfermedades y Malezas en Cultivos Agrícolas','Manejo y Administración Agrícola','Desarrollo Sostenible'],
  4:['Cultivo de Hortalizas al Aire Libre','Producción de Vides','Manejo Integrado de Plagas','Manejo Productivo y Económico de Huertos Frutícolas','Implementación de Protocolos de Certificación y BPA','Ética para el Trabajo'],
  5:['Taller de Título: Técnico Agrícola','Proyectos de Innovación'],
};

// Técnico en Operación y Supervisión de Procesos Mineros · https://malla.duoc.cl/mallas/ingenieria-rrnn/076-tec-operacion-supervision-procesos-mineros.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-OPERACION-Y-SUPERVISION-DE-PROCESOS-MINEROS']={
  1:['Introducción a la Industria Minera','Interpretación de Planos','Geología','Seguridad y Salud Ocupacional','Mat 1111 - Nivelación Matemática','Habilidades de Comunicación'],
  2:['Química Aplicada','Física Aplicada','Procesos de Minas Subterráneas','Procesos de Minas de Rajo Abierto','Conminución de Minerales','Álgebra'],
  3:['Concentración de Minerales','Procesos Hidrometalúrgicos','Liderazgo y Trabajo en Equipo en la Minería','Fundamentos de Antropología','Inglés Técnico para la Minería I','Estadística Descriptiva'],
  4:['Desarrollo Sostenible','Sostenibilidad y Economía Circular en Minería','Procesos Pirometalúrgicos','Excelencia Operacional','Ear 7860 - Ética para el Trabajo','Inglés Técnico para la Minería II'],
  5:['Taller de Título','Proyectos de Innovación'],
};

// Técnico en Desabolladura y Pintura Automotriz · https://malla.duoc.cl/mallas/ingenieria-rrnn/079-tec-desabolladura-pintura-automotriz.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-DESABOLLADURA-Y-PINTURA-AUTOMOTRIZ']={
  1:['Herramientas y Equipos de Taller','Tecnología Automotriz','Seguridad y Salud Ocupacional en Talleres','La Aventura de Ser Humano','Matemática para Procesos de Desabolladura y Pintura Automotriz'],
  2:['Desabolladura de Elementos Desmontables','Desarmado y Armado de Carrocerías','Preparación de Superficies','Medición y Fichas Técnicas','Comunicación Efectiva para la Industria Automotriz'],
  3:['Desabolladura Estructural','Desabolladura en Frío','Colorimetría','Emprendimiento y Sostenibilidad en la Industria Automotriz'],
  4:['Evaluación de Daños y Control de Calidad en D&P','Gestión de Procesos en Talleres','Procesos de Pintura Automotriz','Ética para el Trabajo'],
  5:['Taller Integrado DYP'],
};

// Ingeniería en Recursos Naturales y Sostenibilidad · https://malla.duoc.cl/mallas/ingenieria-rrnn/080-ing-recursos-naturales-sostenibilidad.html
MALLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-RECURSOS-NATURALES-Y-SOSTENIBILIDAD']={
  1:['Ciencias Ambientales','Fundamentos de Ecología','Fundamentos de la Sostenibilidad I','Fundamentos de Ingeniería','La Aventura de Ser Humano','Matemáticas y Medio Ambiente'],
  2:['Geología e Hidrología','Biodiversidad y Servicios Ecosistémicos','Fundamentos de la Sostenibilidad II','Seguridad Ocupacional','Química Inorgánica','Álgebra Aplicada al Medio Ambiente','Habilidades de Comunicación para Contextos Medioambientales'],
  3:['Ciencias del Clima','Aspectos Sociales de la Sostenibilidad','Evaluación de Impacto Ambiental I','Química Orgánica','Mecánica Aplicada al Medio Ambiente'],
  4:['Procesos Industriales','Planificación y Ordenamiento Territorial','Gestión del Agua y Eficiencia Hídrica','Estadística Descriptiva para Análisis Medioambientales','Análisis de Fenómenos Físicos en Sistemas Naturales'],
  5:['Gestión de Emisiones','Evaluación de Impacto Ambiental II','Modelación de Sistemas Ambientales','Interpretación de Planos y Uso de SIG','Inglés Básico para Recursos Naturales y Sostenibilidad','Estadística Inferencial para la Toma de Decisiones'],
  6:['Economía y Finanzas para el Desarrollo Sostenible','Formulación y Gestión de Proyectos','Gestión de Residuos Sólidos','Auditoría y Sistemas de Gestión Integrados','Gestión Sustentable','Inglés Elemental para Recursos Naturales y Sostenibilidad'],
  7:['Modelos de Negocios, Innovación, Financiamiento','Instrumentos Financieros','Evaluación Ambiental Estratégica','Reportes de Sostenibilidad','Etica para el Trabajo','Estrategias de Comunicación para el Ámbito del Medioambiente y la Sostenibilidad'],
  8:['Trabajo de Título','Ética Profesional'],
};

// Informática Biomédica · https://malla.duoc.cl/mallas/salud/082-informatica-biomedica.html
MALLAS_DUOC_EXTRA['DUOC-INFORMATICA-BIOMEDICA']={
  1:['Ecosistema Sanitario y Bienestar','Terminología Sanitaria','Fundamentos de Programación','Nivelación Matemática','Comunicación Efectiva para Informática Biomédica'],
  2:['Innovación y Gestión de Requisitos','Base de Datos Aplicada I','Sistemas de Información en Salud','Fundamentos de Antropología','Herramientas de Álgebra y Probabilidad','Inglés Elemental I para IBME'],
  3:['Base de Datos Aplicada II','Ingeniería de Requisitos','Bioestadística','Bases de Cloud Computing y Telemedicina','Inglés Elemental II para IBME'],
  4:['Administración en Salud','Gestión de Procesos en Salud','Ingeniería de Software','Programación y Procesamiento de Datos','Ética para el Trabajo','ESP Biomédica'],
  5:['Taller Integrado en Salud I','Inteligencia de Negocios y Big Data en Salud','Epidemiología','Evaluación de Proyectos de Salud','Estándares de Interoperabilidad','Machine Learning en Salud I'],
  6:['Modelamiento de Interoprabilidad','Gestión de Proyectos en Salud I','Machine Learning en Salud II','Gobernanza y Humanización en Salud'],
  7:['Implementación de Interoperabilidad','Finanzas en Salud','Gestión de Proyectos en Salud II','Deep Learning','Ética Profesional'],
  8:['Taller Integrado en Salud II'],
};

// Técnico en Enfermería · https://malla.duoc.cl/mallas/salud/083-tec-enfermeria.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-ENFERMERIA']={
  1:['Primeros Auxilios','Rol del Técnico en Enfermería y Cuidados Básicos','Infecciones Asociadas a la Atencion de Salud, Calidad y Seguridad','Anatomofisiología','Matemáticas para la Salud','Habilidades de Comunicación'],
  2:['Administración Segura de Fármacos','Promoción de la Salud y Prevención de la Enfermedad','Atención a Personas con Alteraciones de Salud Médicas y Quirúrgicas','Humanización y Bioética','Práctica Clínica I','Fundamentos de Antropología'],
  3:['Salud Integrativa y Bienestar','Atención de Enfermería en Salud Mental','Atención de Enfermería de Urgencias y en Prehospitalaria','Atención de la Mujer y Recién Nacido','Salud Familiar y Comunitaria','Práctica Clínica II','Herramientas de Emprendimiento para la Salud'],
  4:['Cuidados Paliativos y Hospitalización Domiciliaria','Salud Digital','Cuidados de Niños, Niñas y Adolescentes','Atención Integral de la Persona Mayor','Práctica Clínica III','Ética para el Trabajo'],
  5:['Internado','Taller Integrado de Salud'],
};

// Técnico en Odontología · https://malla.duoc.cl/mallas/salud/084-tec-odontologia.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-ODONTOLOGIA']={
  1:['Anátomo Fisiopatología Estomatognática','Técnicas de Primeros Auxilios y Procedimientos Básicos','Servicios de Salud Generales y Odontológicos','Manejo de Equipos e Instrumental Odontológico','Humanización, Bioética y Bienestar','Habilidades de Comunicación','Nivelación Matemática'],
  2:['Manejo de Materiales y Biomateriales Odontológicos','Rol del Tons y Administración de Clínicas Dentales','IAAS, Bioseguridad, Esterilización y Calidad','Odontología Digital','Promoción y Prevención en Salud Bucal','Fundamentos de Antropología'],
  3:['Asistencia Odontológica en el Curso de Vida','Asistencia en Cirugía Maxilofacial e Implantología','Asistencia en Endodoncia','Protección Radiológica','Asistencia Integral e Inclusiva en el Usuario Odontológico','Práctica Clínica 1'],
  4:['Asistencia en Rehabilitación Oral','Asistencia en Periodoncia','Asistencia en Ortodoncia y Ortopedia','Imagenología Oral y Maxilofacial','Práctica Clínica 2','Ética para el Trabajo','Herramientas de Emprendimiento para la Salud'],
  5:['Proyecto Taller Integrado de Salud','Internado'],
};

// Técnico en Laboratorio Clínico y Banco de Sangre · https://malla.duoc.cl/mallas/salud/085-tec-laboratorio-clinico-banco-sangre.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-LABORATORIO-CLINICO-Y-BANCO-DE-SANGRE']={
  1:['Anatomofisiopatología','Mecanismos de Prevención y Control de IAAS y Bioseguridad','Fundamentos de Imagenología','Primeros Auxilios en Procesos Diagnósticos','Rol del Técnico, Bioética y Trato Humanizado','Nivelación Matemática'],
  2:['Preparación de Personas Usuarias para la Toma de Muestra y Procedimientos Diagnósticos','Técnicas de Bioanálisis Clínico','Equipos e Insumos de Imagenología','Seguridad Radiológica','Banco de Sangre y Procesos de Donación','Herramientas Digitales para Salud','Habilidades de Comunicación'],
  3:['Procedimientos de Imagenología','Medicina Nuclear y Radioterapia','Microbiología y Parasitología','Práctica Clínica 1','Inmunohematología y Proceso Transfusional','La Aventura de Ser Humano'],
  4:['Atención Integral en el Curso de Vida y Bienestar','Acreditación, Gestión de Calidad y Seguridad en Salud','Técnicas de Laboratorio para Diagnóstico Especial','Taller de Simulación de Bioanálisis Clínico','Práctica Clínica 2','Ética para el Trabajo'],
  5:['Internado','Taller Integrado de Salud'],
};

// Técnico en Química y Farmacia · https://malla.duoc.cl/mallas/salud/086-tec-quimica-farmacia.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-QUIMICA-Y-FARMACIA']={
  1:['Anatomofisiopatología','Introducción a la Farmacia y Salud Pública','Bioseguridad y Normativas Sanitarias','Química General y Analítica','La Aventura de Ser Humano','Matemáticas para la Salud','Habilidades de Comunicación'],
  2:['Farmacología Básica','Humanización y Bioética en Química y Farmacia','Primeros Auxilios y Procedimientos Básicos','Microbiología y Control de Calidad','Producción de Líquidos Farmacéuticos y Productos Estériles','Aseguramiento de la Calidad','Gestión y Logística Farmacéutica'],
  3:['Farmacología Avanzada','Servicios Farmacéuticos en Atención Primaria y Hospitales','Fitoterapia, Nutrición, Suplementos y Productos Afines','Atención Farmacéutica en Farmacias Comunitarias','Producción de Semisólidos y Sólidos Farmacéuticos','Herramientas de Emprendimiento para la Salud','Inglés Elemental I'],
  4:['Toxicología y Farmacovigilancia','Salud Integrativa y Bienestar','Producción de Cosméticos','Herramientas Tecnológicas y Salud Digital en Química y Farmacia','Práctica de Atención Farmacéutica','Ética para el Trabajo'],
  5:['Taller Integrado de Salud','Internado'],
};

// Preparador Físico · https://malla.duoc.cl/mallas/salud/087-preparador-fisico.html
MALLAS_DUOC_EXTRA['DUOC-PREPARADOR-FISICO']={
  1:['Anatomía Funcional del Aparato Locomotor','Aprendizaje y Control Motor','Introducción a la Preparación Física y la Teoría del Entrenamiento','Habilidades de Comunicación','Habilidades Numéricas'],
  2:['Fundamentos Biológicos y Fisiología del Ejercicio','Biomecánica Aplicada al Entrenamiento Físico','Fitness','Evaluación para la Condición Física','Práctica de Área','Fundamentos de Antropología'],
  3:['Nutrición y Alimentación para la Salud, la Actividad Física y el Deporte','Fitness para la Salud y Bienestar','Didáctica del Entrenamiento Físico','Entrenamiento de Resistencia','Ética para el Trabajo','Inglés Elemental I'],
  4:['Readaptación Deportiva','Actividad Física para las Personas con Discapacidad','Planificación y Periodización de Programas para el Entrenamiento','Entrenamiento de Fuerza y Velocidad','Inglés Elemental II','Proyectos de Innovación y Emprendimiento en Actividad Física y Deportes'],
  5:['Taller Integrado'],
};

// Técnico en Radiodiagnóstico y Radioterapia · https://malla.duoc.cl/mallas/salud/088-tec-radiodiagnostico-radioterapia.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-RADIODIAGNOSTICO-Y-RADIOTERAPIA']={
  1:['Equipos, Materiales e Insumos para el Examen Imagenológico','Bioseguridad y Radioproteción en Imagenología','Preparación del Paciente Imagenológico','Anatomía Imagenológica','Habilidades Básicas de Comunicación','Habilidades Numéricas'],
  2:['Ejecucón del Posicionamiento del Equipo y Paciente Imagenológico','Medicina Nuclear','Técnicas de Primeros Auxilios','Fundamentos de Antropología','Habilidades de Comunicación Efectiva','Habilidades del Lenguaje Matemático','Inglés Básico I'],
  3:['Acreditación y Gestión de Calidad en Salud','Radioterapia','Informática en la Atención del Paciente','Práctica Clínica I','Ética para el Trabajo','Mentalidad Emprendedora','Inglés Basico II'],
  4:['Portafolio de Título','Internado'],
};

// Técnico en Bioanálisis Clínico, Medicina Transfusional e Imagenología · https://malla.duoc.cl/mallas/salud/089-tec-bioanalisis-clinico-medicina-transfusional-imagenologia.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-BIOANALISIS-CLINICO-MEDICINA-TRANSFUSIONAL-E-IMAGENOLOGIA']={
  1:['Preparación de Laboratorio Clínico','Administración de Toma de Muestra','Toma de Muestra','Bioseguridad','Anatomía y Fisiología en Toma de Muestra y Flebotomía','Preparación del Paciente para Toma de Muestra y Flebotomía','Habilidades Numéricas','Habilidades Básicas de Comunicación'],
  2:['Técnicas en Laboratorio Clínico','Preparación de Banco de Sangre','Técnicas de Primeros Auxilios','Práctica Clínica I','Fundamentos de Antropología','Habilidades del Lenguaje Matemático','Habilidades de Comunicación Efectiva','Inglés Básico I'],
  3:['Microbiología para Laboratorio Clínico','Técnicas en Banco de Sangre','Acreditación y Gestión de Calidad en Salud para Laboratorio Clínico','Informática en la Atención del Paciente','Práctica Clínica II','Ética para el Trabajo','Mentalidad Emprendedora','Inglés Basico II'],
  4:['Portafolio de Título','Internado'],
};

// Administración en Turismo y Hospitalidad · https://malla.duoc.cl/mallas/turismo-hospitalidad/090-administracion-turismo-hospitalidad.html
MALLAS_DUOC_EXTRA['DUOC-ADMINISTRACION-EN-TURISMO-Y-HOSPITALIDAD']={
  1:['Ecosistema de la Industria Turística','Mindset Turismo y Hospitalidad','Técnicas de Guiado e Interpretación de Experiencias','Nivelación Matemática','Habilidades de Comunicación','Inglés Elemental I para Turismo'],
  2:['Análisis para el Diseño de Experiencias','Marketing y Comercialización para Turismo y Hotelería','Administración Sustentable de Empresas Turísticas y Hoteleras','Práctica de Inicio','Escalada Deportiva','Fundamentos de Antropología','Herramientas de Análisis para la Gestión','Inglés Elemental II para Turismo'],
  3:['Diseño de Experiencias Turísticas','Marketing Digital para Empresas y Destinos Turísticos','Procesos Operativos de Empresas de Turismo y Hotelería','Montañismo Básico y Técnicas Invernales','Inglés Intermedio I para Turismo'],
  4:['Prototipado e Implementación de Experiencias','Canal de Comercialización para Turismo y Hoteleria','Supervisión Operaciones en Turismo y Hotelería','Práctica de Turismo y Hospitalidad','Primeros Auxilios','Ética para el Trabajo','Ingles Intermedio II para Turismo'],
  5:['Estrategias de Customer Experience (Cx)','Marketing Estratégico','Análisis y Gestión de Empresas Turísticas y Hoteleras','Diagnóstico y Planificación de Destinos Turísticos Inteligentes','Inglés Intermedio Alto I para Turismo'],
  6:['Customer Experience Management','Revenue Management','Emprendimiento y Desarrollo Sostenible de Negocios Turísticos','Gobernanza y Política Pública de Destinos Inteligentes','Inglés Intermedio Alto II para Turismo'],
  7:['Practica de Especialidad'],
  8:['Desarrollo del Ecoturismo','Desarrollo Sostenible del Modelo de Negocios Ecoturísticos','Diseño de Planes Maestros en Áreas Naturales Públicas y Privadas','Ética Profesional','Proyectos de Innovación y Emprendimiento de Turismo'],
};

// Técnico en Turismo y Hospitalidad · https://malla.duoc.cl/mallas/turismo-hospitalidad/091-tec-turismo-hospitalidad.html
MALLAS_DUOC_EXTRA['DUOC-TECNICO-EN-TURISMO-Y-HOSPITALIDAD']={
  1:['Ecosistema de la Industria Turística','Mindset Turismo y Hospitalidad','Nivelación Matemática','Habilidades de Comunicación','Inglés Elemental I para Turismo'],
  2:['Análisis para el Diseño de Experiencias','Marketing y Comercialización para Turismo y Hotelería','Administración Sustentable de Empresas Turísticas y Hoteleras','Práctica de Inicio','Fundamentos de Antropología','Herramientas de Análisis para la Gestión','Inglés Elemental II para Turismo'],
  3:['Diseño de Experiencias Turísticas','Marketing Digital para Empresas y Destinos Turísticos','Procesos Operativos de Empresas de Turismo y Hotelería','Inglés Intermedio I para Turismo'],
  4:['Prototipado e Implementación de Experiencias','Canal de Comercialización para Turismo y Hoteleria','Supervisión Operaciones en Turismo y Hotelería','Práctica de Turismo y Hospitalidad','Eat 6680 - Etica para el Trabajo','Ingles Intermedio II para Turismo'],
};

// ─── Siglas, por carrera ─────────────────────────────────────────────────────
// Salen del `data-code` de cada asignatura en la misma página de la malla
// (malla.duoc.cl), bajada de nuevo el 2026-12-26 con el mismo SHA-256 que
// docs/mallas-duoc.md. Se emparejan por nombre exacto de la página: el nombre de
// la malla en MAYÚSCULAS tiene que ser idéntico al de la tarjeta; lo que no
// calce queda sin sigla (lista en el doc). Van por malla, como en la UCN, porque
// el mismo nombre puede tener otro código en otra carrera.
// Por ahora Auditoría e Ingeniería en Informática; las otras 66 van de a una.
// Solo siglas: los créditos (data-sct) cambiarían el promedio general de simple
// a ponderado, y esa es otra decisión. Tampoco prerrequisitos (data-prereq).
var SIGLAS_DUOC_EXTRA={};
SIGLAS_DUOC_EXTRA['DUOC-AUDITORIA']={
  'Legislación Tributaria':'TRA1100', 'Contabilidad I':'CCA1101', 'Administración y Economía':'FNA1101',
  'Habilidades de Comunicación':'PLC1110', 'Nivelación Matemática':'MAT1111', 'Impuesto a las Ventas y Servicios':'TRA1102',
  'Contabilidad II':'CCA1102', 'Fundamentos de Costos':'CCA1103', 'Herramientas Tecnológicas I para la Contabilidad':'TCA1101',
  'Fundamentos de Antropología':'FCE1100', 'Taller de Renta I':'TRA1103', 'Contabilidad III':'CCA1104',
  'Presupuesto':'CCA1105', 'Taller Procedimientos Laborales, de Contratación y Remuneraciones':'CCA1106', 'Introducción a las Finanzas':'FNA1102',
  'Herramientas Tecnológicas II para la Contabilidad':'TCA1102', 'Taller de Renta II':'TRA1104', 'Contabilidad IV':'CCA1107',
  'Taller de Presupuesto y Contabilidad Gubernamental':'CCA1108', 'Taller ERP Contable':'CCA1109', 'Ética para el Trabajo':'EAA1290',
  'Herramientas de Análisis para la Gestión':'MAT4121', 'Taller Tributario Contable':'TRA1105', 'Costo para la Toma de Decisiones':'CCA1110',
  'Fundamentos de Auditoría':'AUA1101', 'Aplicaciones de la Estadística':'MAT4131', 'Auditoría Interna':'AUA1102',
  'Auditoría Tributaría':'AUA1103', 'Gobierno Corporativo y Compliance':'AUA1104', 'Finanzas':'FNA1103',
  'Big Data e Inteligencia de Negocios':'GAA1106', 'Taller de Reorganización Empresarial':'TRA1106', 'Auditoría Externa':'AUA1105',
  'Gestión de Riesgo':'AUA1106', 'Formulación, Preparación y Evaluación de Proyectos':'FNA1104', 'Ética Profesional':'EAA1685',
  'Taller de Tributación Internacional':'TRA1107', 'Taller de Auditoría Forense':'AUA1107', 'Planificación Estrategica y Control de Gestión':'FNA1105',
  'Taller Aplicado: Auditoría , Control Interno y Riesgo':'TIA1102', 'Habilidades Comunicacionales para el Trabajo':'PLC2110',
};
SIGLAS_DUOC_EXTRA['DUOC-INGENIERIA-EN-INFORMATICA']={
  'Fundamentos de Programación':'FPY1101', 'Bases de Innovación':'BIY1101', 'Introducción a Cloud Computing':'DSY1101',
  'Nivelación Matemática':'MAT1111', 'Habilidades de Comunicación':'PLC1110', 'Desarrollo Orientado a Objetos':'DSY1102',
  'Base de Datos Aplicada I':'BDY1101', 'Ingeniería de Requisitos':'RQY1101', 'Fundamentos de Antropología':'FCE1100',
  'Inglés Elemental I':'INU3100', 'Matemática Aplicada':'MAT2121', 'Desarrollo Full Stack I':'DSY1103',
  'Base de Datos Aplicada II':'BDY1102', 'Ingeniería de Software':'RQY1102', 'Inglés Elemental II':'INU4100',
  'Desarrollo de Aplicaciones Móviles':'DSY1105', 'Desarrollo Full Stack II':'DSY1104', 'Taller de Base de Datos':'BDY1103',
  'Ética para el Trabajo':'EAY4470', 'Estadística Descriptiva':'MAT4141', 'Inglés Intermedio I':'INU5100',
  'Evaluación de Proyectos de Software':'GPY1101', 'Desarrollo Full Stack III':'DSY1106', 'Introducción a Herramientas Devops':'ISY1101',
  'Gestion de Proyectos de Software':'GPY1102', 'Desarrollo Cloud Native I':'DSY1107', 'Seguridad y Calidad en el Desarrollo de Software':'ISY1102',
  'Arquitecturas TI Contemporáneas':'ISY1103', 'Desarrollo Cloud Native II':'DSY1108', 'BPM Aplicado':'ISY1104',
  'Ética Profesional':'EAY4615', 'Taller Aplicado de Software':'TSY1101', 'Taller de Tecnologias de Vanguardia':'TTY4617',
};
