// Mallas curriculares IPChile, una por carrera presencial. Se carga BAJO
// DEMANDA: solo le sirve a quien estudia en el Instituto Profesional de Chile.
//
// Salen de la ficha de cada carrera en ipchile.cl, que muestra los ramos por
// semestre (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera la práctica profesional suelta, los títulos de salida
// intermedia y los ramos repetidos, que van solo la primera vez. Sin siglas ni
// créditos, porque la ficha no los trae.
//
// Fuente y decisiones por carrera: docs/mallas-ipchile.md.

var MALLAS_IPCHILE_EXTRA={};

// Administración Gastronómica: https://www.ipchile.cl/carreras/administracion-gastronomica/
MALLAS_IPCHILE_EXTRA['IPCHILE-ADMINISTRACION-GASTRONOMICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Taller de Cocina Básica','Taller de Pastelería Básica','Taller de Pastelería y Bollería','Normas de Almacenamiento y Bodegaje'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Herramientas Computacionales','Taller de Cocina Chilena Influencias y Evolución','Taller de Pastelería Chilena','Diseño y Equipamiento','Comunicación Efectiva'],
  3:['Pensamiento Innovador','Inglés I','Taller de Cocina Avanzada','Taller de Pastelería Avanzada','Fundamentos de la Administración','Atención al Cliente'],
  4:['Innovación y Emprendimiento','Inglés II','Taller de Cocina y Pastelería de Vanguardia Saludable / Inclusiva','Servicio al Cliente','Proyecto Gastronómico','Análisis de Costos Gastronómicos'],
  5:['Legislación Laboral','Inglés III','Taller de Armonización de Vino y Gastronomía','Introducción a Nuevas Tendencias','Planificación Estratégica de Empresas Gastronómicas','Taller de Liderazgo y Trabajo en Equipo'],
  6:['Sustentabilidad Organizacional e Innovación','Gestión de Recursos Humanos','Finanzas Aplicadas a la Gastronomía','Investigación de Mercados Gastronómicos','Dirección de Empresas Gastronómicas','Taller de Marketing Gastronómico'],
  7:['Turismo Gastronómico','Planificación, Diseño y Evaluación de Carta/Menú','Ética','Habilidades Directivas','Evaluación Proyecto de Negocio Gastronómico','Gestión de Calidad en Servicios Gastronómicos'],
  8:['Taller de Integración Profesional'],
};

// Comunicación Audiovisual: https://www.ipchile.cl/carreras/comunicacion-audiovisual/
MALLAS_IPCHILE_EXTRA['IPCHILE-COMUNICACION-AUDIOVISUAL']={
  1:['Taller de Nivelación de Matemáticas','Taller de Habilidades Comunicacionales','Taller de Fotografía','Introducción a la Edición','Análisis del Cine','Equipamiento y Producción Audiovisual'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Introducción al Guion','Tecnologías Audiovisuales e Inteligencia Artificial','Edición Audiovisual','Análisis de la Televisión','Realización Inicial'],
  3:['Pensamiento Innovador','Libretos Televisivos','Cámara e Iluminación para Televisión','Edición Avanzada con Integración de Inteligencia Artificial','Producción Televisiva','Realización Televisiva'],
  4:['Inglés Técnico','Libreto y Redacción Creativa','Técnicas de Iluminación y Grip','Post-Producción Audiovisual','Gestión y Producción para el Emprendimiento Audiovisual','Realización de Formatos Televisivos'],
  5:['Entrenamiento Creativo','Guion de No Ficción','Post-Producción y Motion Graphic','Análisis e Investigación para Mercado Audiovisual','Producción y Distribución','Taller de Realización de No Ficción'],
  6:['Sustentabilidad Organizacional e Innovación','Libretos Dramáticos y Nuevos Medios','Gestión de Contenidos para Medios Digitales','Estilística de los Medios Audiovisuales','Producción Dramática y Nuevos Formatos','Taller de Anteproyecto de Título','Ética de los Medios Audiovisuales'],
  7:['Creatividad y Medios','Guion de Proyecto','Dirección de Arte','Dirección de Actores','Producción Ejecutiva y Distribución Audiovisual','Realización de Proyecto de Título'],
  8:['Taller de Integración Profesional'],
};

// Construcción Civil: https://www.ipchile.cl/carreras/construccion-civil/
MALLAS_IPCHILE_EXTRA['IPCHILE-CONSTRUCCION-CIVIL']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Obra Gruesa','Materiales de Construcción','Dibujo e Interpretación de Planos','Leyes y Normativas de Construcción','Prevención de Riesgos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Herramientas Tecnológicas para el Trabajo','Terminaciones','Cubicación','Obras Civiles','Instalaciones Domiciliarias'],
  3:['Pensamiento Innovador','Inglés Básico I','Tecnología del Hormigón','Construcción en Altura','Topografía','Introducción a BIM','Instalaciones Energías Renovables y Sustentables'],
  4:['Herramientas para la Administración','Inglés Básico II','Análisis de Hormigón','Programación y Presupuesto de Obras','Fundamentos del Análisis Estructural','Modelamiento BIM','Instalaciones Especiales','Obras Viales'],
  5:['Inglés Intermedio I','Taller de Matemática III','Economía Circular y Sustentabilidad','Administración de Obras','Plan de Aseguramiento de la Calidad I','Coordinación BIM','Inspección Técnica de Obras'],
  6:['Sustentabilidad Organizacional e Innovación','Inglés Intermedio II','Obras Hidráulicas','Comportamiento Estructural','Plan de Aseguramiento de la Calidad II','Mecánica de Suelos','Licitaciones y Propuestas'],
  7:['Evaluación de Proyectos','Construcción Sustentable','Impacto Ambiental','Construcción Sismorresistente','Ética y Responsabilidad Civil','Construcción Industrial','Tasación'],
  8:['Taller de Integración Profesional'],
};

// Fonoaudiología: https://www.ipchile.cl/carreras/fonoaudiologia/
MALLAS_IPCHILE_EXTRA['IPCHILE-FONOAUDIOLOGIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Anatomía General','Bases Neurobiológicas','Psicología General y Evolutiva','Lingüística General','Introducción a la Fonoaudiología'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Neurociencias y Neurodiversidad','Fisiología General','Sistema Odontoestomatognático','Salud Mental y Psicopatología','Fonética y Fonología'],
  3:['Pensamiento Innovador','Neuropatología','Fisiopatología General','Salud Pública y Epidemiología','Asistencia Integral','Morfosintaxis','Bioética'],
  4:['Innovación y Tecnología en Fonoaudiología','Fundamentos Fisiológicos de la Voz','Fisiología de la Audición','Lengua de Señas','Intervención Comunitaria','Semántica y Pragmática','Farmacología Aplicada a la Fonoaudiología'],
  5:['Sistema Vestibular','Salud Vocal','Audiología Clínica I','Geriatría y Gerontología','Taller Integrado para Fonoaudiólogos','Fonoaudiología en Contexto Educativo'],
  6:['Sustentabilidad Organizacional e Innovación','Abordaje Integral de la Voz Humana','Audiología Clínica II','Deglución y Motricidad Orofacial','Abordaje de la Comunicación Infanto-Juvenil','Abordaje de la Comunicación en Adultos','Autogestión y Emprendimiento en Fonoaudiología'],
  7:['Metodología de la Investigación','Práctica en Voz I','Práctica Audiovestibular I','Abordaje de la Deglución Pediátrica','Práctica Infanto-Juvenil I','Práctica en Comunicación Adultos I'],
  8:['Evaluación y Gestión de Proyectos','Práctica en Voz II','Práctica Audiovestibular II','Abordaje de la Deglución en Adultos y Persona Mayor','Práctica Infanto-Juvenil II','Práctica en Comunicación Adultos II'],
  9:['Proyecto de Título','Internado Profesional'],
};

// Ingeniería en Administración de Empresas: https://www.ipchile.cl/carreras/ingenieria-en-administracion-de-empresas/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-ADMINISTRACION-EMPRESAS']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Herramientas Digitales y Tecnologías Emergentes para los Negocios','Contabilidad de Empresas y ERP','Derecho para los Negocios','Taller de Procesos Administrativos'],
  2:['Bases Teóricas para la Diversidad e Inclusión','Marketing','Análisis de Costos','Taller de Remuneraciones en ERP','Economía General','Administración de Personas'],
  3:['Pensamiento Innovador','Marketing Digital','Taller de Análisis Finaciero Cuantitativo','Lengua Extranjera para los Negocios I','Ética, Probidad y Compliance','Gestión Comercial y Omnicanalidad'],
  4:['Taller Juego de Negocios','Branding y Experiencia del Cliente','Informática para el Análisis Estadístico de Negocios','Lengua Extranjera para los Negocios II','Administración de Procesos','Finanzas Corporativas','Inteligencia de Negocios y Power BI'],
  5:['Entorno Económico','Estrategia de Mercado y Diferenciación','Taller Inteligencia Artificial y Automatización Empresarial','Lengua Extranjera III','Gestión de Calidad','Planificación Estratégica','Finanzas Internacionales y Comercio Digital'],
  6:['Sustentabilidad Organizacional e Innovación','Investigación de Mercado y Comportamiento del Consumidor','Taller de Inversiones y Fintech','Licitaciones, Compras y Abastecimiento','Formulación de Proyectos','Control de Gestión y Analítica Empresarial','Operaciones de Comercio Internacional y Blockchain'],
  7:['Simulación de Negocios','Metodología Aplicada','Dirección y Planificación Financiera','Gestión de Operaciones','Evaluación de Proyectos','Dirección Estratégica de Personas','Taller de Gestión del Cambio y Liderazgo Ágil'],
  8:['Taller de Integración Profesional'],
};

// Ingeniería en Administración Pública: https://www.ipchile.cl/carreras/ingenieria-en-administracion-publica/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-ADMINISTRACION-PUBLICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Administración para la Gestión Pública','Estado y Gobierno','Introducción al Derecho','Sistemas Informáticos y Herramientas Digitales'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Etnias y Culturas Originarias','Política Económica','Estadísticas para la Gestión','Derecho Constitucional','Emprendimiento y Herramientas de Fomento Productivo','Estatuto Administrativo'],
  3:['Pensamiento Innovador','Comportamiento Humano y Organizacional','Contabilidad General','Gestión Territorial','Calidad de Atención y Trato al Usuario','Derecho Administrativo'],
  4:['Marketing Público','Gestión de RR. HH. en la Administración Pública','Probidad, Transparencia y Ética Profesional','Gobierno Regional, Local y Participación Ciudadana','Adquisición y Sistema de Compras Públicas','Lengua Extranjera I','Contabilidad Gubernamental'],
  5:['Modernización y Calidad en el Sector Público','Administración Financiera y Presupuesto Público','Políticas Públicas','Metodología de la Investigación','Análisis de Datos Aplicado a la Gestión Pública','Lengua Extranjera II'],
  6:['Sustentabilidad Organizacional e Innovación','Planificación Estratégica y Control de la Gestión Pública','Políticas de Género, Inclusión y Medioambiente','Formulación y Evaluación de Proyectos','Liderazgo y Gestión de Equipos','Régimen Laboral de la Administración Pública','Gobierno Digital'],
  7:['Data Science para la Administración Pública','Dirección Estratégica','Evaluación y Optimización de Políticas Públicas','Gestión de Proyectos Sociales','Desarrollo de Personas en el Sector Público','Habilidades Directivas en el Ámbito Público','Estrategias de Negociación para la Mediación y Resolución de Conflictos'],
  8:['Taller de Integración Profesional'],
};

// Ingeniería en Electricidad y Electrónica: https://www.ipchile.cl/carreras/ingenieria-en-electricidad-y-electronica/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-ELECTRICIDAD-ELECTRONICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Análisis de Circuitos en CC','Diseño Gráfico para Ingeniería','Instrumentación Industrial','Normativa y Regulación'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Herramientas Tecnológicas para el Trabajo','Análisis de Circuitos en CA','Instalaciones Eléctricas','Electrónica Analógica y Digital'],
  3:['Pensamiento Innovador','Inglés Básico I','Análisis de Máquinas Eléctricas','Mantenimiento y Seguridad Industrial','Control Industrial con PLC','Accionamientos Industriales'],
  4:['Inglés Básico II','Herramientas para la Administración','Proyecto Eléctrico en BT','Sistemas de Puesta a Tierra y Protecciones','Electrónica de Potencia'],
  5:['Inglés Intermedio I','Taller de Matemática III','Sistemas de Iluminación','Protecciones Eléctricas','Neumática e Hidráulica','Física Aplicada a la Ingeniería'],
  6:['Sustentabilidad Organizacional e Innovación','Inglés Intermedio II','Gestión de Proyectos','Proyecto Eléctrico en MT y AT','Control Automático','Electromagnetismo'],
  7:['Laboratorio de Cálculo','Formulación y Evaluación de Proyectos','Proyecto de Energías Renovables','Sistemas de Control Industrial','Redes Eléctricas'],
  8:['Taller de Integración Profesional'],
};

// Ingeniería en Informática: https://www.ipchile.cl/carreras/ingenieria-en-informatica/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-INFORMATICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Diseño de Sistemas Informáticos','Pensamiento Algorítmico','Fundamentos de las Bases de Datos','Fundamentos de Hardware y Software'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Herramientas Tecnológicas para el Trabajo','Taller de Redes Computacionales','Programación Orientada a Objetos','Desarrollo de Bases de Datos'],
  3:['Pensamiento Innovador','Inglés Básico I','Programación Front End','Desarrollo Back End','Desarrollo de Bases de Datos I','Sistemas Operativos'],
  4:['Inglés Básico II','Herramientas para la Administración','Desarrollo Fullstack','Administración de Bases de Datos','Fundamentos de la Ciberseguridad','Programación para Análisis de Datos'],
  5:['Inglés Intermedio I','Taller de Matemática III','Programación de Aplicaciones Móviles I','Computación en la Nube','Big Data','Diseño y Experiencia de Usuario'],
  6:['Sustentabilidad Organizacional e Innovación','Inglés Intermedio II','Programación de Aplicaciones Móviles II','Teoría y Aplicaciones de la Inteligencia Artificial','Taller de Programación de Videojuegos','Metodologías Ágiles'],
  7:['Laboratorio de Cálculo','Transformación Digital','Internet de las Cosas (IoT)','Leyes y Regulaciones en Tecnología','Administración y Gestión de Proyectos de Ingeniería','Anteproyecto','Hacking Ético'],
  8:['Taller de Integración Profesional'],
};

// Ingeniería en Mecánica Automotriz y Autotrónica: https://www.ipchile.cl/carreras/ingenieria-en-mecanica-automotriz-y-autotronica/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-MECANICA-AUTOMOTRIZ-AUTOTRONICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Electricidad Automotriz','Funcionamiento de Motores y Sistemas de Propulsión Alternativos','Metrología','Prevención de Riesgos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Diagnóstico Mecánico de Motores','Sistemas Eléctricos y Electrónicos de Automóvil','Sistemas de Dirección, Suspensión y Frenos','Herramientas Tecnológicas para el Trabajo'],
  3:['Pensamiento Innovador','Inglés Básico I','Sensores y Actuadores','Sistemas de Inyección a Gasolina','Electromovilidad I','Mecánica de Motos'],
  4:['Inglés Básico II','Herramientas para la Administración','Sistemas de Inyección Diésel','Sistemas de Transmisión Automotriz','Diagnóstico Automotriz','Electromovilidad II'],
  5:['Inglés Intermedio I','Taller de Matemática III','Normas Medioambientales y Legislación','Electrónica Digital','Calefacción y Aire Acondicionado','Administración de Empresas Automotrices','Lubricantes'],
  6:['Sustentabilidad Organizacional e Innovación','Inglés Intermedio II','Matemáticas Financieras','Comunicación y Datos Multiplexados','Sistema de Seguridad y Confort','Asesoría en Servicios Automotrices'],
  7:['Logística del Mantenimiento','Inglés Técnico Automotriz','Formulación y Evaluación de Proyectos','Diagnóstico en Sistemas Electrónicos','Gestión en Desabolladura y Pintura','Ética Profesional','Mejora Continua y Control de Calidad'],
  8:['Taller de Integración Profesional'],
};

// Ingeniería en Minas: https://www.ipchile.cl/carreras/ingenieria-en-minas/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-MINAS']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Química Minera','Geología y Minerología','Leyes y Normativa Aplicada a la Minería','Métodos de Explotación'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Exploración y Sondajes','Procesos y Operaciones de Conminución','Interpretación y Cubicación de Planos','Perforación','Herramientas Tecnológicas para el Trabajo'],
  3:['Pensamiento Innovador','Tronadura','Proceso y Operación de Planta Minera','Operación y Mantenimiento de Equipos Mineros','Inglés Básico I','Prevención de Riesgos en Minería','Trigonometría Aplicada a la Minería'],
  4:['Carguío y Transporte','Herramientas para la Administración','Taller de Apresto Laboral','Gestión de Procesos Mineros','Inglés Básico II','Gestión de Riesgos en Minería','Topografía'],
  5:['Resistencia de Materiales','Economía','Taller de Matemática III','Álgebra','Física','Inglés Intermedio I','Administración de Equipos y Maquinarias'],
  6:['Sustentabilidad Organizacional e Innovación','Geología Estructural','Contabilidad, Costos y Presupuestos','Geomecánica','Estadística Aplicada','Mecánica de Fluidos','Inglés Intermedio II'],
  7:['Evaluación de Proyectos','Fortificación de Minas','Minería Sustentable','Ventilación de Minas','Drenaje de Minas','Evaluación de Yacimientos'],
  8:['Taller de Integración Profesional'],
};

// Ingeniería en Redes y Comunicaciones: https://www.ipchile.cl/carreras/ingenieria-en-redes-y-comunicaciones/
MALLAS_IPCHILE_EXTRA['IPCHILE-INGENIERIA-REDES-COMUNICACIONES']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Cableado Estructurado y Fibra Óptica','Tecnologías IoT','Tecnologías Emergentes','Introducción a la Programación y Lógica'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemáticas II','Herramientas Tecnológicas para el Trabajo','Introducción a la Arquitectura de Red','Administración de Sistemas Operativo I','Programación'],
  3:['Pensamiento Innovador','Inglés Básico I','Redes Inalámbricas','Tecnologías de Switching','Administración de Sistema Operativo II','Introducción a la Ciberseguridad'],
  4:['Inglés Básico II','Herramientas para la Administración','Redes Convergentes','Tecnologías WAN','Monitoreo y Gestión de Red','Herramientas de Ciberseguridad'],
  5:['Inglés Intermedio I','Taller de Matemáticas III','Cloud Computing','Core Network','Network Security','Técnicas Avanzadas en Seguridad'],
  6:['Sustentabilidad Organizacional e Innovación','Inglés Intermedio II','Cloud Advanced','Advanced Routing','Administración y Almacenamiento de Datos','Introducción a la Inteligencia Artificial'],
  7:['Inglés de Especialidad','Troubleshooting','Gestión Avanzada de Proyectos','Redes Virtualizadas','Diseño de Arquitectura de Datos','Implementación de Servicios en Redes Corporativas'],
  8:['Taller de Integración Profesional'],
};

// Kinesiología: https://www.ipchile.cl/carreras/kinesiologia/
MALLAS_IPCHILE_EXTRA['IPCHILE-KINESIOLOGIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Integrado de Ciencias Básicas','Anatomía General','Introducción a la Kinesiología','Inglés Básico'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Fisiología de Sistemas','Bioquímica','Anatomía Aplicada al Movimiento','Atención Básica de Urgencias','Inglés Aplicado a la Kinesiología'],
  3:['Pensamiento Innovador','Fisiopatología','Salud y Actividad Física','Neuroanatomía y Neurociencia','Biofísica','Bioestadística'],
  4:['Examen Kinésico General','Farmacología','Fisiología del Ejercicio','Biomecánica y Patomecánica','Intervención Comunitaria','Bioética'],
  5:['TICs y Herramientas Digitales para la Empleabilidad','Fisioterapia','Prescripción del Ejercicio','Ergonomía y Salud Ocupacional','Razonamiento Clínico Basado en la Evidencia','Salud Pública y APS'],
  6:['Sustentabilidad Organizacional e Innovación','Evaluación Cardiorespiratoria','Kinesiología Deportiva','Evaluación Músculoesquelética','Evaluación en Neurorrehabilitación','Práctico Integrado'],
  7:['Gestión para Instituciones de Salud','Intervención Cardiorespiratoria I','Kinesiología Dermatofuncional','Intervención Musculoesquelética I','Intervención en Neurorrehabilitación I','Preclínica I'],
  8:['Gestión de Proyectos','Intervención Cardiorrespiratoria II','Telerrehabilitación','Intervención Musculoesquelética II','Intervención en Neurorrehabilitación II','Preclínica II','Intervención Kinésica en Persona Mayor'],
  9:['Internado Profesional','Proyecto de Título'],
};

// Nutrición y Dietética: https://www.ipchile.cl/carreras/nutricion-y-dietetica/
MALLAS_IPCHILE_EXTRA['IPCHILE-NUTRICION-DIETETICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Anatomía','Química','Introducción a la Nutrición y Dietética','Biología Celular y Molecular'],
  2:['Bases Teóricas para la Diversidad e Inclusión','Ciencia de los Alimentos','Fisiología en el Ciclo Vital','Bioquímica General y de los Alimentos','Psicología General y Evolutiva','Microbiología, Parasitología e Higiene de los Alimentos'],
  3:['Pensamiento Innovador','Atención Primaria y Salud Familiar','Fisiopatología en el Ciclo Vital','Nutrición Básica I','Psiconutrición','Inocuidad, Calidad y Seguridad Alimentaria'],
  4:['Informática y Software Nutricionales','Intervención Comunitaria','Farmacología Clínica','Nutrición Básica II','Evaluación del Estado Nutricional del Adulto y Persona Mayor','Técnicas Dietéticas Descriptivas y Aplicadas'],
  5:['Bioética Profesional','Salud Pública y Programas Ministeriales','Dietética en el Ciclo Vital','Planificación Alimentaria I','Evaluación del Estado Nutricional Infanto Juvenil','Bromatología y Análisis Sensorial de los Alimentos'],
  6:['Sustentabilidad Organizacional e Innovación','Marketing y Emprendimiento','Dietoterapia del Adulto y Persona Mayor I','Planificación Alimentaria II','Cineantropometría','Producción, Formulación y Tecnología de los Alimentos'],
  7:['Evaluación de Proyectos I','Dietoterapia Infanto Juvenil I','Dietoterapia del Adulto y Persona Mayor II','Módulo Integrativo I','Nutrición Deportiva','Sistemas de Aseguramiento de la Calidad e Inocuidad Alimentaria'],
  8:['Evaluación de Proyectos II','Dietoterapia Infanto Juvenil II','Geriatría y Gerontología','Módulo Integrativo II','Suplementación Deportiva','Administración y Gestión de Servicios de Alimentación'],
  9:['Internado Profesional','Proyecto de Título'],
};

// Psicopedagogía: https://www.ipchile.cl/carreras/psicopedagogia/
MALLAS_IPCHILE_EXTRA['IPCHILE-PSICOPEDAGOGIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Fundamentos Biológicos para el Aprendizaje','Psicología General','Fundamentos de la Educación','Introducción a la Psicopedagogía'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Bases Biológicas y Ciclo Vital','Bases Teóricas del Aprendizaje','Competencias Cognitivas y Socioemocionales','Currículum e Inclusión','Normativa Vigente y Políticas Públicas'],
  3:['Pensamiento Innovador','Psicología del Desarrollo','Neurociencias','Herramientas Tecnológicas y Ambientes Virtuales','Taller Práctica de Observación','Evaluación del Aprendizaje'],
  4:['Neurociencias en Psicopedagogía','Neurofisiología I','Estadística Psicopedagógica','Tecnología y Recursos Informáticos para el Aprendizaje','Taller Práctica Curricular Aplicada a las Neurociencias','Planificación de los Aprendizajes'],
  5:['Neurofisiología II','Evaluación de los Procesos Socioafectivos','Evaluación de Procesos Cognitivos','Herramientas de Inteligencia Artificial Aplicadas a la Educación','Taller Práctica de Diagnóstico Parcial','Desarrollo de Procesos Cognitivos y Ejecutivos'],
  6:['Sustentabilidad Organizacional e Innovación','Evaluación de la Lectoescritura','Evaluación de las Matemáticas','Elaboración de Proyectos Educativos','Taller Práctica de Diagnóstico Integral','Intervención de Procesos Cognitivos y Socioafectivos'],
  7:['Ética Profesional','Intervención de la Lectoescritura','Intervención de las Matemáticas','Emprendimiento y Proyectos Educativos Psicopedagógicos','Taller Práctica Estudio de Caso','Psicopedagogía en Diferentes Contextos'],
  8:['Taller de Integración Profesional'],
};

// Técnico Analista Programador: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-analista-programador-computacional/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ANALISTA-PROGRAMADOR']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Diseño de Sistemas Informáticos','Pensamiento Algorítmico','Fundamentos de las Bases de Datos','Fundamentos de Hardware y Software'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Herramientas Tecnológicas para el Trabajo','Taller de Redes Computacionales','Programación Orientada a Objetos','Desarrollo de Bases de Datos'],
  3:['Pensamiento Innovador','Inglés Básico I','Programación Front End','Desarrollo Back End','Desarrollo de Bases de Datos I','Sistemas Operativos'],
  4:['Herramientas para la Administración','Inglés Básico II','Desarrollo Fullstack','Administración de Bases de Datos','Fundamentos de la Ciberseguridad','Programación para Análisis de Datos'],
  5:['Taller de Integración'],
};

// Técnico Asistente de Párvulos: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-asistente-en-educacion-de-parvulos/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ASISTENTE-PARVULOS']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Competencias Cognitivas y Socioemocionales','Articulación en Educación Parvularia','Fundamentos de la Inclusión y Diversidad en la Primera Infancia','Neuroeducación y Competencias Socioemocionales en la Primera Infancia'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Análisis del Rol Técnico en el Contexto Educativo','Competencias Digitales y Profesionalización Técnica Inicial','Planificación de Experiencias para la Articulación con Nivel Básico I','Diseño Universal para el Aprendizaje en Educación Parvularia','Regulación Emocional y Bienestar Infantil'],
  3:['Pensamiento Innovador','Taller de Implementación de Experiencias de Aprendizaje','Innovación Digital e Inteligencia Artificial Aplicada a la Educación Parvularia','Evaluación Auténtica de los Aprendizajes en Educación Parvularia','Estrategias Inclusivas y Trabajo Colaborativo en la Transición Educativa','Estrategias Socioemocionales y Neurociencias'],
  4:['Redes de Apoyo en Primera Infancia','Taller de Integración Pedagógica y Estrategias Colaborativas','Ética Profesional y Toma de Decisiones en Contextos Educativos en Primera Infancia','Diseño de Propuestas Pedagógicas Articuladas desde Educación Parvularia a NB1','Evaluación y Ajustes Pedagógicos Inclusivos Basados en DUA para Educación Parvularia y NB1','Vinculación Socioemocional con la Familia y la Comunidad Educativa'],
  5:['Taller de Integración'],
};

// Técnico en Administración de Empresas mención Finanzas: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-administracion-de-empresas-mencion-finanzas/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ADMINISTRACION-EMPRESAS-FINANZAS']={
  1:['Taller de Habilidades Comunicacionales','Taller de Nivelación Matemáticas','Administración Contemporánea','Contabilidad de Empresa','Derecho de Empresa I','Herramientas de Ofimática I para los Negocios'],
  2:['Marketing','Costos y Presupuestos','Administración de Personas','Razonamiento Matemático y Estadístico','Economía General','Herramientas de Ofimática II para los Negocios'],
  3:['Innovación y Emprendimiento','Finanzas para la Gestión','Productos Financieros y Mercados Capitales','Cálculo de IVA y Renta','Derecho de Empresa II','Lengua Extranjera I'],
  4:['Marketing Digital','Planificación Tributaria','Administración Financiera','Excel Avanzado - Power BI','Software ERP','Lengua Extranjera II'],
  5:['Taller Integrado de Finanzas'],
};

// Técnico en Administración de Empresas mención Gestión de Salud: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-administracion-de-empresas-mencion-gestion-de-salud/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ADMINISTRACION-EMPRESAS-GESTION-SALUD']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Herramientas Digitales y Tecnologías Emergentes para los Negocios','Contabilidad de Empresas y ERP','Derecho para los Negocios','Taller de Procesos Administrativos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Marketing','Análisis de Costos','Taller de Remuneraciones en ERP','Economía General','Administración de Personas'],
  3:['Pensamiento Innovador','Marketing Digital','Regulación y Legislación Sanitaria','Lengua Extranjera para los Negocios I','Ética, Probidad y Compliance','Gestión Administrativa en Salud'],
  4:['Taller Juego de Negocios','Protocolos y Procesos en Redes Asistenciales','Informática para el Análisis Estadístico de Negocios','Lengua Extranjera para los Negocios II','Salud Pública y Planificación Sanitaria','Administración de Procesos','Inteligencia de Negocios y Power BI'],
  5:['Taller de Integración Profesional'],
};

// Técnico en Administración de Empresas mención Marketing: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-administracion-de-empresas-mencion-marketing/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ADMINISTRACION-EMPRESAS-MARKETING']={
  1:['Taller de Habilidades Comunicacionales','Taller de Nivelación Matemáticas','Administración Contemporánea','Contabilidad de Empresa','Derecho de Empresa I','Herramientas de Ofimática I para los Negocios'],
  2:['Marketing','Administración de Personas','Costos y Presupuestos','Razonamiento Matemático y Estadístico','Economía General','Herramientas de Ofimática II para los Negocios'],
  3:['Innovación y Emprendimiento','Marketing Digital','Finanzas para la Gestión','Investigación de Mercados','Técnicas de Ventas','Lengua Extranjera I'],
  4:['Software ERP','Excel Avanzado - Power BI','Gestión Comercial','Comportamiento Online','Marketing Relacional','Lengua Extranjera II'],
  5:['Taller Integrado de Marketing'],
};

// Técnico en Administración de Empresas mención Procesos Administrativos: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-administracion-de-empresas-mencion-procesos-administrativos/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ADMINISTRACION-EMPRESAS-PROCESOS-ADMINISTRATIVOS']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Herramientas Digitales y Tecnologías Emergentes para los Negocios','Contabilidad de Empresas y ERP','Derecho para los Negocios','Taller de Procesos Administrativos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Marketing','Análisis de Costos','Taller de Remuneraciones en ERP','Economía General','Administración de Personas'],
  3:['Pensamiento Innovador','Marketing Digital','Taller de Análisis Financiero Cuantitativo','Lengua Extranjera para los Negocios I','Ética, Probidad y Compliance','Gestión Comercial y Omnicanalidad'],
  4:['Taller Juego de Negocios','Branding y Experiencia del Cliente','Informática para el Análisis Estadístico de Negocios','Lengua Extranjera para los Negocios II','Administración de Procesos','Finanzas Corporativas','Inteligencia de Negocios y Power BI'],
  5:['Taller de Integración Profesional'],
};

// Técnico en Alimentación y Nutrición: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-alimentacion-y-nutricion/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ALIMENTACION-NUTRICION']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Anatomofisiología','Bioquímica de los Alimentos','Bioética y Salud Pública','Orientación Profesional'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Técnicas de Evaluación Nutricional para el Ciclo Vital','Nutrición en el Ciclo Vital','Control de Calidad e Higiene de los Alimentos','Microbiología de los Alimentos','Planificación Alimentaria'],
  3:['Pensamiento Innovador','Regímenes Alimentarios Fundamentales','Dietética Básica para el Ciclo Vital','Sistemas de Aseguramiento de la Calidad e Inocuidad Alimentaria','Producción y Tecnología de los Alimentos','Técnicas Culinarias I'],
  4:['Preparación de Fórmulas Enterales y Lácteas','Dietoterapia Básica para el Ciclo Vital','Administración y Abastecimiento de Bodegas de Alimentación e Insumos','Gestión y Administración en Servicios de Alimentación y Nutrición','Técnicas Culinarias II','Emprendimiento y Marketing de Productos y Servicios Alimentarios'],
  5:['Taller de Integración'],
};

// Técnico en Comunicación Audiovisual: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-comunicacion-audiovisual/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-COMUNICACION-AUDIOVISUAL']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Taller de Fotografía','Introducción a la Edición','Análisis del Cine','Equipamiento y Producción Audiovisual'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Introducción al Guion','Tecnologías Audiovisuales e Inteligencia Artificial','Edición Audiovisual','Análisis de la Televisión','Realización Inicial'],
  3:['Pensamiento Innovador','Libretos Televisivos','Cámara e Iluminación para Televisión','Edición Avanzada con Integración de Inteligencia Artificial','Producción Televisiva','Realización Televisiva'],
  4:['Inglés Técnico','Libreto y Redacción Creativa','Técnicas de Iluminación y Grip','Post-Producción Audiovisual','Gestión y Producción para el Emprendimiento Audiovisual','Realización de Formatos Televisivos'],
  5:['Taller de Integración'],
};

// Técnico en Construcción: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-construccion/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-CONSTRUCCION']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Obra Gruesa','Materiales de Construcción','Dibujo e Interpretación de Planos','Leyes y Normativas en Construcción','Prevención de Riesgos'],
  2:['Taller de Matemática II','Bases Teóricas para la Diversidad y la Inclusión','Herramientas Tecnológicas para el Trabajo','Terminaciones','Cubicación','Obras Civiles','Instalaciones Domiciliarias'],
  3:['Pensamiento Innovador','Inglés Básico I','Tecnología del Hormigón','Construcción en Altura','Topografía','Introducción a BIM','Instalaciones Energías Renovables y Sustentables'],
  4:['Herramientas para la Administración','Inglés Básico II','Análisis de Hormigón','Programación y Presupuesto de Obras','Fundamentos del Análisis Estructural','Modelamiento BIM','Instalaciones Especiales','Obras Viales'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Diseño Gráfico: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-diseno-grafico/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-DISENO-GRAFICO']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Taller de Diseño I: Fundamentos del Diseño','Computación Gráfica I: Vectores','Cultura del Diseño I: Historia del Arte','Principios de Diagramación','Boceto e Ilustración'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Percepción y Color','Taller de Diseño II: Semiótica y Abstracción','Computación Gráfica II: Diagramación','Cultura del Diseño II: Estilos y Tendencias','Tipografía','Dibujo Técnico y Maquetación'],
  3:['Pensamiento Innovador','Sistemas y Materiales de Impresión','Taller de Diseño III: Metodología del Diseño','Computación Gráfica III: Retoque Digital','Cultura del Diseño III: Campañas y Publicidad','Diseño Editorial'],
  4:['Diseño de Packaging','Diseño Publicitario e Información','Taller de Diseño IV: Branding','Computación Gráfica IV: Motion Graphics','Cultura del Diseño IV: Dirección de Arte','Taller de Juego de Negocios','Taller de Competencias Empleabilidad'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Educación Diferencial e Inclusión: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-educacion-diferencial-e-inclusion/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-EDUCACION-DIFERENCIAL-INCLUSION']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Introducción a la Educación Inclusiva','Desarrollo Humano y Ciclo Vital','Psicomotricidad e Integración Sensorial','Familia y Comunidad','Primeros Auxilios y Seguridad'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Desarrollo del Lenguaje','Psicología del Aprendizaje y Neurociencias','Currículum para el Aprendizaje y la Inclusión','Práctica de Observación','Taller de Desarrollo Personal','Herramientas Tecnológicas'],
  3:['Pensamiento Innovador','Taller de Sistema de Comunicación Alternativa y Aumentativa','Estrategias de Abordaje a la Diversidad','Evaluación para el Aprendizaje y la Inclusión','Procesos Cognitivos e Inclusión','Ética Profesional','Taller de Recursos Concretos y Tecnológicos para la Diversidad'],
  4:['Taller de Braile','Taller de Lengua de Señas Chilenas (Lsch)','Taller de Expresión Artístico Integral','Diseño Universal de Aprendizaje (DUA)','Práctica de Intervención','Gestión de Recursos','Taller de Proyectos de Innovación Tecnológica para la Inclusión'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Electricidad y Electrónica: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-electricidad-y-electronica/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-ELECTRICIDAD-ELECTRONICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Análisis de Circuitos en CC','Diseño Gráfico para Ingeniería','Instrumentación Industrial','Normativa y Regulación'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Herramientas Tecnológicas para el Trabajo','Análisis de Circuitos en CA','Instalaciones Eléctricas','Electrónica Analógica y Digital'],
  3:['Pensamiento Innovador','Inglés Básico I','Análisis de Máquinas Eléctricas','Mantenimiento y Seguridad Industrial','Control Industrial con PLC','Accionamientos Industriales'],
  4:['Herramientas para la Administración','Inglés Básico II','Proyecto Eléctrico en BT','Sistemas de Puesta a Tierra y Protecciones','Electrónica de Potencia'],
  5:['Taller de Integración'],
};

// Técnico en Enfermería mención en Instrumentación Quirúrgica: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-enfermeria-mencion-en-instrumentacion-quirurgica/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ENFERMERIA-INSTRUMENTACION-QUIRURGICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Anatomofisiología','Farmacología Clínica y Administración de Medicamentos','Técnicas Básicas de Enfermería','Bioética y Rol Laboral'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Cuidados de Enfermería en el Ciclo Vital','Procesos de Esterilización y Autoclave','Humanización en Salud y Cuidados Paliativos','Primeros Auxilios en Situaciones de Urgencia y Emergencia','Preclínica I'],
  3:['Pensamiento Innovador','Infecciones Asociadas a la Atención de Salud y Reas','Calidad y Seguridad en Pabellón Quirúrgico','Taller de Instrumentación I','Cuidados de Enfermería Médico Quirúrgico','Preclínica II'],
  4:['Prevención y Control IAAS en Procesos Quirúrgicos','Recuperación Anestésica','Taller de Instrumentación II','Urgencia Hospitalaria y Manejo de Emergencias','Preclínica III'],
  5:['Taller de Integración','Internado Profesional'],
};

// Técnico de Nivel Superior en Gastronomía: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-gastronomia/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-GASTRONOMIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Taller de Cocina Básica','Taller de Pastelería Básica','Taller de Panadería y Bollería','Normas de Almacenamiento y Bodegaje'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Herramientas Computacionales','Taller de Cocina Chilena Influencias y Evolución','Taller de Pastelería Chilena','Diseño y Equipamiento','Comunicación Efectiva'],
  3:['Pensamiento Innovador','Inglés I','Taller de Cocina Avanzada','Taller de Pastelería Avanzada','Fundamentos de la Administración','Atención al Cliente'],
  4:['Innovación y Emprendimiento','Inglés II','Taller de Cocina y Pastelería de Vanguardia Saludable / Inclusiva','Servicio al Cliente','Proyecto Gastronómico','Análisis de Costos Gastronómicos'],
  5:['Taller de Integración'],
};

// Técnico en Masoterapia: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-masoterapia/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-MASOTERAPIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Anatomofisiología I','Introducción a la Masoterapia','Actividad Física y Salud','Asepsia y Bioseguridad'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Masoterapia de Relajación','Anatomofisiología II','Bioética','Primeros Auxilios','Evaluación y Técnica de Masoterapia','TICs y Herramientas Digitales para la Empleabilidad'],
  3:['Pensamiento Innovador','Masaje y Salud Laboral','Taller de Drenaje Linfático Manual','Química Cosmética','Razonamiento Clínico en Masoterapia','Masaje Deportivo','Taller de Administración y Emprendimiento'],
  4:['Pre Clínica','Masoterapia Estética','Taller de Masoterapia Avanzada','Terapias Complementarias','Quiromasaje','Evaluación y Formulación de Proyectos Masoterapeúticos'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Mecánica Automotriz y Autotrónica: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-mecanica-automotriz-y-autotronica/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-MECANICA-AUTOMOTRIZ-AUTOTRONICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Electricidad Automotriz','Funcionamiento de Motores y Sistemas de Propulsión Alternativos','Metrología','Prevención de Riesgos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Diagnóstico Mecánico de Motores','Sistemas Eléctricos y Electrónicos de Automóvil','Sistemas de Dirección, Suspensión y Frenos','Herramientas Tecnológicas para el Trabajo'],
  3:['Pensamiento Innovador','Inglés Básico I','Sistemas de Inyección a Gasolina','Electromovilidad I','Mecánica de Motos','Sensores y Actuadores'],
  4:['Herramientas para la Administración','Inglés Básico II','Sistemas de Inyección Diésel','Electromovilidad II','Sistemas de Transmisión Automotriz','Diagnóstico Automotriz'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Minería: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-mineria/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-MINERIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Química Minera','Geología y Minerología','Leyes y Normativa Aplicada a la Minería','Métodos de Explotación'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Taller de Matemática II','Exploración y Sondajes','Procesos y Operaciones de Conminución','Interpretación y Cubicación de Planos','Perforación','Herramientas Tecnológicas para el Trabajo'],
  3:['Pensamiento Innovador','Tronadura','Proceso y Operación de Planta Minera','Operación y Mantenimiento de Equipos Mineros','Inglés Básico I','Prevención de Riesgos en Minería','Trigonometría Aplicada a la Minería'],
  4:['Carguío y Transporte','Herramientas para la Administración','Taller de Apresto Laboral','Gestión de Procesos Mineros','Inglés Básico II','Gestión del Riesgo en la Minería','Topografía'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Preparación Física: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-preparacion-fisica/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-PREPARACION-FISICA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Fundamentos y Evaluación de la Condición Física en el Ciclo Vital','Sistemas Energéticos Aplicados al Ejercicio','Bases Anatómicas y Funcionales para el Movimiento Humano','Competencias Cognitivas y Socioemocionales'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Competencias Digitales para la Preparación Física','Preparación Físico-Deportiva en Infancia y Adolescencia','Respuestas y Adaptaciones Fisiológicas al Ejercicio','Análisis del Movimiento Humano','Taller de Práctica en Evaluación y Programación Inicial del Ejercicio Físico'],
  3:['Pensamiento Innovador','Herramientas Tecnológicas e Inteligencia Artificial Aplicadas al Entrenamiento','Preparación Físico-Deportiva en Adultez y Adulto Mayor','Promoción de Hábitos Saludables para la Vida Activa','Diseño e Implementación del Entrenamiento Grupal y Personalizado en Gimnasio','Taller de Práctica en Planificación e Implementación del Ejercicio Físico'],
  4:['Ética y Desempeño Profesional en Preparación Física','Gestión, Diseño e Innovación de Servicios en Preparación Física','Preparación Física Aplicada a Deportes Individuales, Colectivos y Adaptados','Ejercicio Físico y Salud Metabólica','Diseño e Implementación de Programas de Wellness Corporativo','Taller de Práctica Integradora en Preparación Física y Bienestar'],
  5:['Taller de Integración'],
};

// Técnico en Salud Natural y Terapias Complementarias: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-salud-natural-y-terapias-complementarias/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-SALUD-NATURAL-TERAPIAS-COMPLEMENTARIAS']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Orientación en Medicinas Complementarias','Biología y Botánica','Anatomofisiología','Medicina Nativa'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Psicología General y del Ciclo de Vida','Antropología Ecológica de la Salud','Patologías Aplicada a las Terapias Complementarias','Bioética','Plantas Medicinales'],
  3:['Pensamiento Innovador','Psicología del Proceso Terapéutico','Vida y Alimentación Saludable','Técnicas de Medicinas Orientales','Terapias del Naturismo I','Fitoterapia'],
  4:['Primeros Auxilios','Terapia Floral','Salud Pública y Comunitaria','Taller de Administración y Emprendimiento','Terapias del Naturismo II','Terapias de Zonas Reflejas'],
  5:['Taller de Integración en Terapias Complementarias'],
};

// Técnico de Nivel Superior en Sonido: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-sonido/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-SONIDO']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Laboratorio de Audio','Teoría Musical','Sistemas DAW y Señales','Auditiva y Rítmica I'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Refuerzo Sonoro I','Herramientas Tecnológicas para el Trabajo','Taller de Acústica','Post Producción y Audio','Auditiva y Rítmica II','Taller de Matemática II'],
  3:['Pensamiento Innovador','Inglés Básico I','Refuerzo Sonoro II','Estudio de Grabación','Taller de Percusión','Post Producción de Audio para Cine y TV'],
  4:['Herramientas para la Administración','Inglés Básico II','Taller de Mezcla y Masterización','Sonido en Vivo y Microfonía','Radiofrecuencias y Sistemas Inalámbricos','Taller de Mantención de Equipos de Audio','Técnicas de Iluminación'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Trabajo Social: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-trabajo-social/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-TRABAJO-SOCIAL']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Claves del Trabajo Social Contemporáneo','Competencias Cognitivas y Socioemocionales','Sociedad, Cultura y Transformaciones Sociales','Psicología Social Aplicada'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Enfoques y Modelos del Trabajo Social','Taller de Exploración del Rol del Trabajo Social','Desigualdades Sociales y Justicia Social','Intervención Social en Salud Mental','Principios Éticos para la Práctica Profesional'],
  3:['Pensamiento Innovador','Diseño de Intervenciones Sociales Efectivas','Taller de Análisis Estratégico de Problemas Sociales','Diseño y Gestión de Políticas Sociales','Sistemas de Protección Social, Apoyos y Cuidados','Tecnologías Digitales para la Intervención Social'],
  4:['Técnicas y Herramientas de Intervención Social','Taller de Análisis de Intervenciones Sociales','Participación y Empowerment Ciudadano','Gestión de Conflictos y Mediación Social','Diseño y Gestión de Proyectos Sociales','Inteligencia Artificial para la Intervención Social'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Turismo: https://www.ipchile.cl/carreras/tecnico-de-nivel-superior-en-turismo/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-TURISMO']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Inglés Básico','Geografía Turística Mundial','Fundamento y Normativa de la Industria Turística','Destinos Turísticos Nacionales e Internacionales'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Historia, Cultura y Patrimonio','Inglés Intermedio I','Geografía Turística Nacional','Contabilidad Aplicada al Turismo','Desarrollo Productos Turísticos Sostenibles','Comunicación Efectiva'],
  3:['Pensamiento Innovador','Portugués Técnico I','Inglés Intermedio II','Técnicas de Guiado y Prevención de Riesgos','Costos y Presupuestos Aplicado al Turismo','Tecnologías y Sistemas de Información en Turismo','Atención y Servicio al Cliente'],
  4:['Producción de Eventos','Portugués Técnico II','Inglés Avanzado','Interpretación del Patrimonio','Taller de Finanzas y Proyectos Turísticos','Software Turístico','Coordinación de Servicios Turísticos'],
  5:['Taller de Integración Profesional'],
};

// Técnico en Cosmetología: https://www.ipchile.cl/carreras/tecnico-en-cosmetologia/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-COSMETOLOGIA']={
  1:['Taller de Nivelación de Matemáticas','Taller de Habilidades Comunicacionales','Teoría Cosmetológica','Fundamentos Biológicos e Histológicos de la Cosmetología','Anatomía y Anexos Cutáneos','Química y Principios Activos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Biofísica Aplicada a la Cosmetología','Evaluación y Técnicas Cosmetológicas','Esterilización y Bioseguridad','Taller de Patología Cutánea','Farmacología Dermatológica','TICs y Herramientas Digitales para la Empleabilidad'],
  3:['Pensamiento Innovador','Aparatología Cosmetológica','Tratamiento Cosmetológico','Primeros Auxilios','Maquillaje Social','Calidad y Seguridad de Usuarios','Taller de Administración y Emprendimiento'],
  4:['Pre-Práctica','Bioética','Masoterapia Estética Corporal','Masoterapia Estética Facial','Razonamiento Clínico y Estética','Evaluación y Formulación de Proyectos'],
  5:['Taller de Integración'],
};

// Técnico de Nivel Superior en Empresas Agroalimentarias: https://www.ipchile.cl/carreras/tecnico-en-empresas-agroalimentarias-2/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-NIVEL-SUPERIOR-EMPRESAS-AGROALIMENTARIAS']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Herramientas Digitales y Tecnologías Emergentes','Sistema Agroalimentario Sostenible','Economía Agroalimentaria','Taller de Procesos Administrativos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Administración de Personas','Contexto Contable Financiero','Principios de la Producción Agrícola','Lengua Extranjera para los Negocios I','Negocios Agroalimentarios'],
  3:['Pensamiento Innovador','Estadística para Agronegocios','Sistemas Agrícolas Territoriales','Taller de Análisis Financiero','Práctica Intermedia Técnico','Comercialización Agroalimentaria'],
  4:['Innovación Empresarial','Planeamiento y Control de Operaciones','Automatización de Sistemas Agroalimentarios','Análisis de Costos','Políticas y Gobernanza Agroalimentaria','Calidad: Inocuidad y Trazabilidad'],
  5:['Taller de Integración Profesional'],
};

// Técnico en Enfermería: https://www.ipchile.cl/carreras/tecnico-en-enfermeria/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ENFERMERIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Anatomo Fisiopatología','Desarrollo de Habilidades para la Salud Mental y Contención','Rol Laboral y Emprendimiento en Salud','Técnicas Básicas de Cuidado al Usuario'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Farmacología Clínica','Primeros Auxilios en Situaciones de Urgencia y Emergencia','Prevención y Control de Infecciones','Preclínica I','Intervención en Salud Familiar y Comunitaria'],
  3:['Pensamiento Innovador','Educación para la Salud y Autocuidado','Cuidados Gerontológicos y Sociosanitarios','Calidad y Seguridad del Paciente','Preclínica II','Cuidados Clínicos Intrahospitalarios'],
  4:['Herramientas Digitales en la Atención de Salud','Ética y Resolución de Conflictos en Salud','Cuidados en RN, Infancia y Adolescencia','Vigilancia y Control de IAAS','Preclínica III','Cuidados en Urgencias y Soporte Vital'],
  5:['Taller de Integración','Internado Profesional'],
};

// Técnico en Odontología: https://www.ipchile.cl/carreras/tecnico-en-odontologia/
MALLAS_IPCHILE_EXTRA['IPCHILE-TECNICO-ODONTOLOGIA']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Microbiología e Infecciones Asociadas a Salud','Anatomofisiología Humana y Bucodental','Primeros Auxilios','Materiales Odontológicos'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Radiología y Patología Oral','Esterilización y Bioseguridad','Modelos de Salud y Bioética','Odontología Digital e Inteligencia Artificial','Cariología y Operatoria Dental'],
  3:['Pensamiento Innovador','Preclínica I','Endodoncia','Cirugía Bucomaxilofacial','Promoción y Prevención en Salud Bucodental','Periodoncia'],
  4:['Preclínica II','Calidad y Acreditación en Salud','Implantología Oral y Trastornos Temporomandibulares','Odontopediatría y Naneas','Ortodoncia y Ortopedia','Rehabilitación Oral y Gerodontología'],
  5:['Taller de Integración','Internado Profesional'],
};

// Terapia Ocupacional: https://www.ipchile.cl/carreras/terapia-ocupacional/
MALLAS_IPCHILE_EXTRA['IPCHILE-TERAPIA-OCUPACIONAL']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Introducción a la Ocupación Humana','Psicología General y del Desarrollo','Anatomía General','Morfología'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Ciencia de la Ocupación Humana','Estimulación Temprana y Desarrollo Psicomotor','Bases del Movimiento Humano','Fisiología','Neurociencias Aplicada a la T.O.'],
  3:['Pensamiento Innovador','Marco de Trabajo para la T.O.','Creatividad, Juego y Deporte Adaptado','Traumatología y Reumatología','T.O. en Diversidad e Inclusión Social','Psicopatología','Psicología Social'],
  4:['Intervención Comunitaria','T.O. en la Primera Infancia, Niñez y Adolescencia','T.O. en el Envejecimiento Activo','Comunicación en Lengua de Señas','Terapias Complementarias','Gestión y Administración en Salud','Procesos de Intervención en T.O.'],
  5:['Terapia Ocupacional Basada en la Evidencia','Actividades y Herramientas Terapéuticas','Intervención en Crisis Psicosociales y Física','Órtesis I','Ergonomía y Salud Ocupacional','Estrategias de Intervención en Salud Física','Derechos Humanos e Interculturalidad'],
  6:['Sustentabilidad Organizacional e Innovación','Accesibilidad y Nuevas Tecnologías','Humanización de la Salud','Órtesis II','Desarrollo de Habilidades Pre-Laborales','Estrategias de Intervención en Salud Mental'],
  7:['Gestión y Evaluación de Proyectos en T.O.','Preclínica I','Intervención en Pediatría y Desarrollo Infantil','Intervención en Transición a la Vida Adulta','Intervención con el Adulto','Intervención con la Persona Mayor'],
  8:['Emprendimiento en Terapia Ocupacional','Preclínica II','Abordaje en Inclusión Educativa','Abordaje en Apresto Laboral','Abordaje en Contexto Sociosanitario','Abordaje en Contextos Emergentes'],
  9:['Internado Profesional','Proyecto de Título'],
};

// Trabajo Social con mención en Intervención Social: https://www.ipchile.cl/carreras/trabajo-social/
MALLAS_IPCHILE_EXTRA['IPCHILE-TRABAJO-SOCIAL-INTERVENCION-SOCIAL']={
  1:['Taller de Nivelación Matemáticas','Taller de Habilidades Comunicacionales','Claves del Trabajo Social Contemporáneo','Competencias Cognitivas y Socioemocionales','Sociedad, Cultura y Transformaciones Sociales','Psicología Social Aplicada'],
  2:['Bases Teóricas para la Diversidad y la Inclusión','Enfoques y Modelos del Trabajo Social','Taller de Exploración del Rol del Trabajo Social','Desigualdades Sociales y Justicia Social','Intervención Social en Salud Mental','Principios Éticos para la Práctica Profesional'],
  3:['Pensamiento Innovador','Diseño de Intervenciones Sociales Efectivas','Taller de Análisis Estratégico de Problemas Sociales','Diseño y Gestión de Políticas Sociales','Sistemas de Protección Social, Apoyos y Cuidados','Tecnologías Digitales para la Intervención Social'],
  4:['Técnicas y Herramientas de Intervención Social','Taller de Análisis de Intervenciones Sociales','Participación y Empowerment Ciudadano','Gestión de Conflictos y Mediación Social','Diseño y Gestión de Proyectos Sociales','Inteligencia Artificial para la Intervención Social'],
  5:['Intervención Social con Personas y Familias','Taller de Propuestas Técnicas de Intervención Social','Evaluación y Análisis de Políticas Sociales','Interculturalidad y Diversidad en la Intervención Social','Evaluación de Impacto Social','Técnicas Cualitativas para la Intervención Social'],
  6:['Sustentabilidad Organizacional e Innovación','Intervención Grupal y Dinámicas Colectivas','Taller de Intervención Social con Personas y Familia','Enfoque de Derechos Humanos y Justicia Social','Sistematización y Aprendizaje de la Intervención','Técnicas Cuantitativas para la Intervención Social'],
  7:['Intervención Comunitaria','Taller de Intervención Social con Grupos','Tendencias y Desafíos del Trabajo Social Actual','Gestión de Desarrollo Local y Territorial','Gestión y Administración Pública','Gestión e Innovación Social'],
  8:['Taller de Integración Profesional'],
};
