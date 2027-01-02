// Mallas curriculares UTEM, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Tecnológica Metropolitana.
//
// Salen de la «Malla curricular» de cada ficha de utem.cl/carreras (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-utem.md.
var MALLAS_UTEM_EXTRA={};

// Administración Pública: https://www.utem.cl/carreras/administracion-publica/
MALLAS_UTEM_EXTRA['UTEM-ADMINISTRACION-PUBLICA']={
  1:['Gestión','Fundamentos de Economía','Álgebra Básica','Introducción a la Gestión Pública','Habilidades de Razonamiento Lógico'],
  2:['Gestión de Personal','Microeconomía','Matemáticas','Derecho Constitucional','Sociología','Habilidades de Trabajo Académico','Taller de Ciencia y Tecnología'],
  3:['Contabilidad General','Comportamiento Organizacional','Macroeconomía','Estadística I','Derecho Administrativo','Gestión Pública I'],
  4:['Contabilidad Gubernamental','Gestión Directiva','Economía Chilena','Estadística II','Gestión Pública II','Inglés I'],
  5:['Análisis de Costos y Presupuestos','Ciencia Política I','Diseño y Evaluación de Políticas Públicas','Inglés II','Práctica Inductiva'],
  6:['Finanzas y Presupuesto Público','Formulación y Evaluación de Proyectos','Economía y Desarrollo Territorial','Análisis y Optimización de Procesos','Ciencia Política II','Inglés III'],
  7:['Auditoría y Control de Gestión','Política Económica y Hacienda Pública','Ética de la Gestión Pública','Relaciones Internacionales','Prospectiva Política','Inglés IV'],
  8:['Gestión de Gobiernos Regionales y Locales','Taller de Principios de Sustentabilidad','Práctica Profesional'],
  9:['Título I','Taller de Innovación y Emprendimiento'],
  10:['Título II'],
};

// Arquitectura: https://www.utem.cl/carreras/arquitectura/
MALLAS_UTEM_EXTRA['UTEM-ARQUITECTURA']={
  1:['Taller de Arquitectura I','Composición I','Expresión Arquitectónica I','Habilidades de Razonamiento Lógico','Sistemas Ambientales y Habitabilidad I','Arquitectura y Matemática I'],
  2:['Taller de Arquitectura II','Composición II','Expresión Arquitectónica II','Sociología I','Habilidades de Trabajo Académico','Arquitectura y Matemática II','Construcción I'],
  3:['Taller de Arquitectura III','Expresión Arquitectónica III','Territorio y Urbanismo I','Sistemas Ambientales y Habitabilidad II','Estructura I','Construcción II'],
  4:['Taller de Arquitectura IV','Teoría e Historia de la Arquitectura I','Estructura II','Construcción III','Expresión Arquitectónica IV','Territorio y Urbanismo II','Acondicionamiento Ambiental'],
  5:['Taller de Arquitectura V','Teoría e Historia de la Arquitectura II','Estructura III','Construcción IV','Territorio y Urbanismo III','Taller de Ciencia y Tecnología'],
  6:['Taller de Arquitectura VI','Teoría e Historia de la Arquitectura III','Estructura IV','Construcción V','Eficiencia Energética','Territorio y Urbanismo IV','Taller de Innovación y Emprendimiento'],
  7:['Taller de Arquitectura VII','Metodología para Investigación en Arquitectura','Estructura V','Formulación y Gestión de Proyectos de Arquitectura I','Territorio y Urbanismo V','Práctica en Obras I'],
  8:['Taller de Arquitectura VIII','Seminario I','Estructura VI','Formulación y Gestión de Proyectos de Arquitectura II','Políticas Habitacionales I','Práctica en Obras II'],
  9:['Taller de Arquitectura IX','Formulación y Gestión de Proyectos de Arquitectura III','Seminario II','Práctica en Oficina I','Área Temática Especializada I'],
  10:['Taller de Arquitectura X','Seminario de Título','Práctica en Oficina II','Área Temática Especializada II','Políticas Habitacionales II'],
  11:['Taller de Anteproyecto de Título','Área Temática Especializada III'],
  12:['Taller de Proyecto de Título'],
};

// Bachillerato en Ciencias de la Ingeniería: https://www.utem.cl/carreras/bachillerato-en-ciencias-de-la-ingenieria/
MALLAS_UTEM_EXTRA['UTEM-BACHILLERATO-CIENCIAS-INGENIERIA']={
  1:['Química General','Taller de Matemática','Introducción a la Ingeniería','Computación Aplicada','Habilidades de Razonamiento Lógico'],
  2:['Ciencias de los Materiales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Habilidades de Trabajo Académico'],
  3:['Teoría de Sistemas','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Administración'],
  4:['Introducción a la Economía','Ingeniería Ambiental','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades'],
};

// Bibliotecología y Documentación: https://www.utem.cl/carreras/bibliotecologia-y-documentacion/
MALLAS_UTEM_EXTRA['UTEM-BIBLIOTECOLOGIA-DOCUMENTACION']={
  1:['Fuentes, Recursos y Servicios de Información','Matemática','Tecnologías de la Información y Sociedad del Conocimiento','Introducción a la Bibliotecología y Documentación','Habilidades para el Razonamiento Lógico','Inglés I'],
  2:['Lógica Computacional y Programación','Historia del Patrimonio Documental','Literatura Universal','Investigación Documental y Comunicación Científica','Fomento de la Lectura','Habilidades de Trabajo Académico','Vida y Bienestar'],
  3:['Inglés II','Fundamentos de la Gestión','Representación de la Información Documental','Estadística','Descripción Documental I','Métodos de Investigación en Bibliotecología'],
  4:['Descripción Documental II','Sistemas de Organización del Conocimiento','Recursos de Información para la Investigación','Bibliotecas Escolares CRA','Bases de Datos','Sello Institucional-Módulo I'],
  5:['Gestión de Unidades de Información','Análisis de Información Documental','Recuperación de Información','Archivística','Práctica Inicial','Sellos Institucional – Módulo II'],
  6:['Planificación Estratégica en Unidades de Información','Desarrollo de Competencias Informacionales','Desarrollo de Colecciones','Semántica Documental y Metadatos','Automatización, de Unidades de Información','Sellos Institucional – Módulo III'],
  7:['Desarrollo Organizacional','Gestión de Servicios de Información','Inteligencia Competitiva','Gestión de Datos','Arquitectura de la Información','Ciudadanía – Módulo I'],
  8:['Formulación de Proyectos de Información','Bibliotecas y Repositorios Digitales','Gestión de Información Documental','Bibliometría','Ciudadanía – Módulo II'],
  9:['Tecnologías Web y Diseño Multimedia','Sistemas de Gestión Documental','Proyecto de Título','Empleabilidad'],
  10:['Trabajo de Título','Práctica Profesional','Ciudadanía – Módulo III'],
};

// Contador Público y Auditor: https://www.utem.cl/carreras/contador-publico-y-auditor/
MALLAS_UTEM_EXTRA['UTEM-CONTADOR-PUBLICO-AUDITOR']={
  1:['Gestión I','Matemática 0','Contabilidad I','Derecho Civil y Comercial','Habilidades de Razonamiento Lógico'],
  2:['Gestión II','Matemática I','Economía General','Contabilidad II','Habilidades de Trabajo Académico'],
  3:['Matemática II','Microeconomía','Inglés I','Contabilidad III','Costos I','Taller de Principios de Sustentabilidad'],
  4:['Estadística I','Macroeconomía','Inglés II','Contabilidad Gubernamental','Costos II','Taller de Innovación y Emprendimiento'],
  5:['Taller Aplicado a la Gestión','Estadística II','Inglés III','Sistemas de Información Contable I','Presupuesto y Gestión de Costos'],
  6:['Finanzas I','Derecho Tributario','Taller de Inglés','Sistema de Información Contable II','Auditoría I','Taller de Ciencia y Tecnología'],
  7:['Finanzas II','Iva','Renta','Taller Contable','Auditoría II','Auditoría Interna I'],
  8:['Preparación y Evaluación de Proyectos','Auditoría Tributaria','Auditoría III','Auditoría Interna II'],
  9:['Trabajo de Título I','Gestión Tributaria','Taller de Auditoría'],
  10:['Práctica Profesional','Trabajo de Título II','Taller Tributario'],
};

// Derecho: https://www.utem.cl/carreras/derecho/
MALLAS_UTEM_EXTRA['UTEM-DERECHO']={
  1:['Introducción al Derecho','Historia del Derecho','Instituciones Políticas','Nociones de Economía','Habilidades para el Razonamiento Lógico'],
  2:['Derecho Civil I: Introducción y Personas','Derecho Procesal I: Parte General','Derecho Constitucional I: Parte General','Derecho Económico','Habilidades de Trabajo Académico'],
  3:['Derecho Civil II: Acto Jurídico','Derecho Procesal II: Normas Comunes a Todo','Derecho Constitucional II: Derechos Fundamentales','Derecho Penal I: Parte General','Género y Derecho'],
  4:['Derecho Civil III: Bienes','Derecho Procesal III: Procedimientos Declarativos','Derecho Constitucional III: Orgánico','Derecho Penal II: Parte General','Derecho Comercial I: Introducción'],
  5:['Derecho Civil IV: Obligaciones','Derecho Procesal IV: Derecho Probatorio y Procedimiento','Derecho Administrativo I','Derecho Penal III: Parte Especial','Derecho Comercial II: Derecho Societario','Seminario de Integración'],
  6:['Derecho Civil V: Responsabilidad Civil','Derecho Procesal V: Recursos','Derecho Administrativo II','Derecho Individual del Trabajo','Derecho Comercial III: Derecho Concursal','Derecho Internacional Público'],
  7:['Derecho Civil VI: Contratos','Derecho Procesal VI: Procesal Penal','Derecho Colectivo del Trabajo','Derecho Tributario','Trabajo de Investigación I'],
  8:['Derecho Civil VII: Familia y Sucesorio','Derecho Procesal VII: Litigios','Clínica Jurídica I','Trabajo de Investigación II'],
  9:['Profesión Jurídica y Ética','Medios Alternativos de Solución de Conflictos','Clínica Jurídica II','Seminario de Grado I'],
  10:['Empleabilidad','Seminario de Grado II'],
};

// Diseño en Comunicación Visual: https://www.utem.cl/carreras/diseno-en-comunicacion-visual/
MALLAS_UTEM_EXTRA['UTEM-DISENO-COMUNICACION-VISUAL']={
  1:['Desarrollo Humano y Comunicación','Historia del Arte Universal','Taller de Diseño en Comunicación Visual I','Dibujo I','Proyectiva I','Forma, Color y Espacio I','Habilidades de Razonamiento Lógico'],
  2:['Historia del Arte Contemporáneo','Taller de Diseño en Comunicación Visual II','Fotografía I','Dibujo II','Proyectiva II','Forma, Color y Espacio II','Habilidades de Trabajo Académico'],
  3:['Teoría de la Comunicación','Historia del Diseño','Taller de Diseño en Comunicación Visual III','Fotografía II','Expresión Gráfica I','Tipografía I','Grafimática I'],
  4:['Semiología','Taller de Diseño en Comunicación Visual IV','Sistemas de Producción','Expresión Gráfica II','Tipografía II','Grafimática II','Taller de Ciencia y Tecnología'],
  5:['Percepción','Teoría del Relato','Historia de los Medios Audiovisuales','Taller de Diseño en Comunicación Visual V','Expresión Animada I','Expresión Audiovisual I','Sonido','Práctica Técnica (Sólo Cuando Es Conducente al Título de Técnico)'],
  6:['Psicología del Aprendizaje','Metodología de Investigación','Teorías y Métodos en Diseño','Taller de Diseño en Comunicación Visual VI','Expresión Animada II','Expresión Audiovisual II','Taller de Innovación y Emprendimiento'],
  7:['Ergonomía Cognitiva y Sensorial','Taller de Investigación I','Estética','Taller de Diseño en Comunicación Visual VII','Expresión Multimedial','Sistemas de Interfaz Gráfica para Redes I','Inglés I'],
  8:['Gestión de Negocios y Emprendimiento','Taller de Investigación II','Antropología Cultural y Diseño','Taller de Diseño en Comunicación Visual VIII','Sistemas de Interfaz Gráfica para Redes II','Inglés II','Taller de Principios de Sustentabilidad'],
  9:['Marketing Estratégico','Comunicación Estratégica','Taller de Título I','Seminario de Expresión'],
  10:['Taller de Título II','Práctica Profesional'],
};

// Diseño Industrial: https://www.utem.cl/carreras/diseno-industrial/
MALLAS_UTEM_EXTRA['UTEM-DISENO-INDUSTRIAL']={
  1:['Diseño y Cultura','Diseño Industrial I','Lab. De Expresión y Creatividad','Tecnología de los Materiales I','Presentación Técnica Digital I','Dibujo I','Habilidades de Trabajo Académico'],
  2:['Historia del Arte','Diseño Industrial II','Tecnología de los Materiales II','Representación Técnica Digital II','Dibujo II','Ergonomía I','Habilidades del Razonamiento Lógico'],
  3:['Movimiento del Diseño Industrial','Diseño Industrial III','Sistemas de Producción I','Producción Asistida por Computador','Dibujo III','Estudio de Usuario y Consumidor','Taller de Principios de Sustentabilidad'],
  4:['Estética Aplicada al Diseño','Diseño Industrial IV','Sistemas de Producción II','Lab. De Producción Asistida','Fotografía','Ergonomía II','Taller de Ciencia y Tecnología'],
  5:['Teoría del Diseño','Práctica Técnico Profesional, Taller de Vinculación Laboral','Fotorrealismo','Factores Humanos Aplicaos al Diseño','Taller de Innovación y Emprendimiento'],
  6:['Sociología del Diseño','Semiología del Objeto','Diseño Industrial VI','Sistemas Inteligentes I','Producción y Entorno','Gestión de Negocios Guiado por Diseño'],
  7:['Diseño y Objetos de Uso Público','Seminario de Diseño Industrial I','Diseño Industrial VII','Sistemas Inteligentes II','Lab. De Experimentación de Materiales','Formulación de Proyectos Guiados por el Diseño','Inglés I'],
  8:['Lab. De Investigación en Diseño Industrial II','Seminario de Diseño Industrial II','Diseño Industrial VIII','Portafolio','Lab. De Proyectos Guiados por el Diseño','Inglés II'],
  9:['Taller de Título I','Lab. De Proyectos de Diseño Industrial','Diseño de Interacción','Diseño de Experiencia de Usuario y Usabilidad'],
  10:['Taller de Título II','Práctica Profesional'],
};

// Ingeniería Civil Biomédica: https://www.utem.cl/carreras/ingenieria-civil-biomedica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-BIOMEDICA']={
  1:['Computación Aplicada','Química General','Taller de Matemáticas','Introducción a la Ingeniería Civil Biomédica','Habilidades de Razonamiento Lógico'],
  2:['Ciencias de los Materiales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Habilidades de Trabajo Académico'],
  3:['Teoría de Sistemas','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Biología para Biomédica'],
  4:['Estadística y Probabilidades','Ondas y Óptica','Cálculo en Varias Variables','Ecuaciones Diferenciales','Fisiología y Anatomía Humana'],
  5:['Administración','Termodinámica','Circuitos Eléctricos','Fundamentos Ciencia de Datos Biomédicos','Análisis de Patología Médica'],
  6:['Introducción a la Economía','Investigación de Operaciones','Análisis de Señales Biomédica','Ingeniería Ambiental','Programación Entorno Biomédico'],
  7:['Sistemas Digitales','Estadística para Biomédica','Inteligencia Artificial I para Biomédica','Fundamentos de Biomecánica','Fundamentos de Equipamiento para Biomédica'],
  8:['Sistemas de Telecomunicación y Codificación','Procesamiento de Señales Biomédicas','Práctica Intermedia','Biomecánica','Metodología de la Investigación'],
  9:['Sistemas de Diagnóstico Médico a Distancia','Procesamiento de Imágenes Biomédicas','Inteligencia Artificial II para Biomédica','Bioinformática para Biomédica','Ingeniería Clínica'],
  10:['Soluciones de Salud Inteligente y Telemedicina','Gestión de Proyectos Biomédicos','Soluciones Biomédicas'],
  11:['Actividad Integradora de Titulación','Taller de Empleabilidad','Práctica Profesional'],
};

// Ingeniería Civil Electrónica: https://www.utem.cl/carreras/ingenieria-civil-electronica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-ELECTRONICA']={
  1:['Química General','Dibujo Técnico para Ingeniería','Taller de Matemática','Introducción a la Ingeniería','Computación Aplicada','Habilidades para el Razonamiento Lógico','Formación Integral (Vida y Bienestar)'],
  2:['Ciencias de los Materiales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Pensamiento Crítico','Habilidades de Trabajo Académico'],
  3:['Programación de Computadores','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Taller de Elctrotecnia','Formación Sello 1 Sustentabilidad'],
  4:['Teoría de Sistemas','Óptica y Ondas','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Inglés I'],
  5:['Administración','Termodinámica','Análisis de Redes I','Análisis de Señales','Física Atómica','Inglés'],
  6:['Gestión y Evaluación de Proyectos y Legislación Laboral','Introducción a la Economía','Análisis de Redes II','Electrónica I','Ingeniería Ambiental','Inglés III'],
  7:['Conversión de la Energía Electromagnética','Investigación de Operaciones','Electrónica II','Análisis de Sistemas','Redes de Comunicación','Taller Metodología de la Investigación'],
  8:['Automatización Industrial','Microondas y Líneas de Transmisión','Sistemas Digitales','Fundamentos de Control de Sistemas','Práctica Intermedia'],
  9:['Microprocesadores','Procesamiento Digital de Señales','Sistemas de Telecomunicaciones','Formación Sello 2 Tecnología'],
  10:['Electrónica de Potencia','Diseño de Circuitos de Radiofrecuencia','Antenas y Radiopropagación','Formación Integral Ciudadanía'],
  11:['Trabajo de Título','Formación Integral Ética Profesional','Práctica Profesional','Formación Integral Empleabilidad'],
};

// Ingeniería Civil en Ciencia de Datos: https://www.utem.cl/carreras/ingenieria-civil-en-ciencia-de-datos/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-CIENCIA-DATOS']={
  1:['Computación Aplicada','Química General','Taller de Matemáticas','Introducción a la Ingeniería de Datos','Vida y Bienestar','Habilidades de Razonamiento Lógico','Habilidades de Trabajo Académico'],
  2:['Ciencias de los Materiales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Algoritmos y Programación'],
  3:['Teoría de Sistemas','Electromagnetismo','Cálculo Integral','Álgebra y Matricial','Pensamiento Crítico','Estructuras de Datos'],
  4:['Administración','Ondas y Óptica','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Funcionamientos de Ciencia de Datos'],
  5:['Introducción a la Economía','Termodinámica','Inglés I','Procesamiento Digital de la Información','Ciudadanía','Lenguajes de Programación'],
  6:['Ingeniería Ambiental','Investigación de Operaciones','Inglés II','Herramientas para Ciencia de Datos','Sistemas de Bases de Datos','Grafos y Lenguaje Formales'],
  7:['Visualización de Datos','Infraestructura para Ciencia de Datos','Ingeniería de Software','Machine Learning','Ética Profesional','Análisis de Algoritmos'],
  8:['Redes y Comunicación de Datos','Metodología de Investigación en Ciencia de Datos','Inglés III','Optimación Heurística','Sustentabilidad','Práctica Intermedia'],
  9:['Computación Paralela y Distribuida','Evaluación de Proyectos Informáticos','Deep Learning','Procesamiento de Lenguaje Natural'],
  10:['Trabajo de Título I','Gestión de Proyectos en Ciencia de Datos','Analítica','Tecnología','Aplicaciones de Inteligencia Artificial'],
  11:['Trabajo de Título II','Formación Integral 7 (Empleabilidad)','Práctica Profesional'],
};

// Ingeniería Civil en Computación mención Informática: https://www.utem.cl/carreras/ingenieria-civil-en-computacion-mencion-informatica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-COMPUTACION-INFORMATICA']={
  1:['Computación Aplicada','Química General','Taller de Matemáticas','Introducción a la Ingeniería en Computación','Vida y Bienestar','Habilidades de Razonamiento Lógico','Habilidades de Trabajo Académico'],
  2:['Ciencia de los Materiales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Algoritmos y Programación'],
  3:['Teoría de Sistemas','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Estructuras de Datos','Formación Integral (Pensamiento Crítico)'],
  4:['Ondas y Óptica','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Lenguajes de Programación','Formación Integral (Ciudadanía)'],
  5:['Termodinámica','Administración','Grafos y Lenguajes Formales','Bases de Datos','Tecnología de Computadores','Formación Integral (Ética Profesional)'],
  6:['Introducción a la Economía','Investigación de Operaciones','Ingeniería Ambiental','Sistemas de Información','Arquitectura de Computadores','Inglés I'],
  7:['Análisis de Algoritmos','Ingeniería de Software','Desarrollo Ágil','Sistemas Operativos','Inglés II','Formación Sello 1 (Sustentabilidad)'],
  8:['Evaluación de Proyectos Informáticos','Taller de Sistemas de Información','Redes y Comunicación de Datos','Metodología de la Investigación en Computación','Práctica Intermedia','Inglés III'],
  9:['Gestión de Recursos Informáticos','Auditoría y Seguridad Informática','Simulación de Sistemas','Desempeño de Sistemas Computacionales','Computación Paralela y Distribuida','Formación Sello 2 (Tecnología)'],
  10:['Gestión de Proyectos Informáticos','Optimización de Sistemas','Minería de Datos','Trabajo de Título I'],
  11:['Trabajo de Título II','Práctica Profesional','Formación Integral (Empleabilidad)'],
};

// Ingeniería Civil en Mecánica: https://www.utem.cl/carreras/ingenieria-civil-en-mecanica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-MECANICA']={
  1:['Computación Aplicada','Taller de Matemática','Introducción al Dibujo Mecánico','Química General','Introducción a la Ingeniería Mecánica','Habilidades de Razonamiento Lógico','Vida y Bienestar'],
  2:['Ciencia de los Materiales','Cálculo Diferencial','Dibujo Mecánico Computacional','Mecánica Clásica','Álgebra y Geometría','Habilidades de Trabajo Académico'],
  3:['Teoría de Sistemas','Cálculo Integral','Procesos de Fabricación','Electromagnetismo','Álgebra Matricial','Pensamiento Crítico'],
  4:['Estadística y Probalidades','Cálculo en Varias Variables','Estática','Herramientas de Programación para Ingeniería Mecánica','Ecuaciones Diferenciales','Ciudadanía'],
  5:['Administración','Modelos Matemáticos para Ingeniería Mecánica','Dinámica','Termodinámica','Computación Numérica en Ingeniería Mecánica','Inglés I'],
  6:['Introducción a la Economía','Ingeniería Ambiental','Mecánica de Sólidos I','Fundamentos de Mecánica de Fluidos','Electricidad y Electrónica','Inglés II'],
  7:['Investigación de Operaciones','Termodinámica Aplicada','Mecánica de Sólidos II','Redes Hidráulicas y Turbomáquinas','Mecanismos y Vibraciones','Inglés III'],
  8:['Taller de Metodología de la Investigación','Transferencia de Calor','Manufactura Moderna','Evaluación de Proyectos Mecánicos','Conversión de Energía Eléctrica','Práctica Intermedia'],
  9:['Gestión de la Mantención','Centrales de Energía','Diseño de Elementos y Sistemas Mecánicos','Automatización y Control Industrial','Sustentabilidad'],
  10:['Gestión de la Producción y Calidad','Gestión Energética Sustentable','Innovación de Productos y Procesos','Tecnología'],
  11:['Trabajo de Título','Práctica Profesional','Ética Profesional','Empleabilidad'],
};

// Ingeniería Civil en Minas: https://www.utem.cl/carreras/ingenieria-civil-en-minas/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-MINAS']={
  1:['Química General','Taller de Matemáticas','Dibujo de Ingeniería para Minería','Computación Aplicada a la Minería','Introducción a la Ingeniería Civil en Minas y Desarrollo Sostenible – Actividad Práctica','Habilidades de Razonamiento Lógico'],
  2:['Ingeniería de Procesos de Minerales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Fundamentos de la Geología, Mineralogía y los Recursos Minerales','Habilidades de Trabajo Académico'],
  3:['Ciencia de los Materiales','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Geología Estructural','Vida y Bienestar'],
  4:['Teoría de Sistemas','Física de Fluidos y Calor','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Inglés I'],
  5:['Administración','Mecánica de Materiales','Termodinámica para Minería','Operaciones Unitarias y Sistemas Productivos Mineros','Geomecánica e Ingeniería de Rocas','Inglés II'],
  6:['Introducción a la Economía','Investigación de Operaciones','Ingeniería Ambiental','Mecánica de Fluidos en Procesos Mineros','Modelamiento Geomecánico y Riesgo Operacional','Ciudadanía y Derechos Humanos I','Sustentabilidad y Tecnología con Responsabilidad Social I'],
  7:['Procesamiento de Minerales y Optimización de Plantas','Ventilación, Seguridad Operacional y Control Ambiental en Minas','Carguío, Transporte y Gestión de la Flota Minera','Perforación, Tronadura y Control de Fragmentación','Práctica Intermedia A+S/ABP Empresa Sustentabilidad y Tecnología con Responsabilidad Social II'],
  8:['Gestión Hídrica, Energética y Sostenibilidad Minera','Estimación de Recursos y Modelamiento Geológico-Minero','Simulación, Analítica y Gemelos Digitales para Minería','Investigación Aplicada en la Ingeniería de Minas – Actividad Integradora de Certificación de Grado','Sustentabilidad y Tecnología con Responsabilidad Social III','Ciudadanía y Derechos Humanos II'],
  9:['Evaluación Ambiental, Permisología y Licencia Social Minera','Diseño y Planificación de Minas Subterráneas','Diseño y Planificación de Minas a Cielo Abierto','Evaluación Técnico-Económica de Proyectos Mineros','Equidad de Género'],
  10:['Actividad Integradora de Titulación','Práctica Profesional','Taller de Empleabilidad'],
};

// Ingeniería Civil en Obras Civiles: https://www.utem.cl/carreras/ingenieria-civil-en-obras-civiles/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-OBRAS-CIVILES']={
  1:['Dibujo de Ingeniería ICOC','Introducción a la Ingeniería ICOC','Taller de Matemáticas','Química General','Computación Aplicada','Habilidades de Razonamiento Lógico','Formación Sello Vida y Bienestar'],
  2:['Ciencias de los Materiales','Materiales de Construcción y Maquinaria Pesada','Cálculo Diferencial','Álgebra y Geometría','Mecánica Clásica','Habilidades de Trabajo Académico'],
  3:['Resistencia de Materiales','Construcción en Hormigón, Acero, Albañilería y Madera','Cálculo Integral','Álgebra Matricial','Física de Fluidos y Calor','Formación Sello Sustentabilidad'],
  4:['Topografía','Teoría de Sistemas','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Formación Integral (Pensamiento Crítico)'],
  5:['Investigación de Operaciones','Administración','Termodinámica','Estructura I','Geología Geotecnia y Mecánica de Suelos','Formación Sello Tecnología'],
  6:['Edificación','Introducción a la Economía','Ingeniería Ambiental','Estructura II','Ingeniería Sismo Resistente','Mecánica de Fluidos'],
  7:['Programación y Control de Proyectos ICOC','Hidráulica General y Aplicada','Diseño en Hormigón Armado','Diseño en Aceros','Formación Sello Ciudadanía','Inglés I'],
  8:['Metodología de la Investigación','Práctica Intermedia','Mecánica de Rocas y Obras Subterráneas','Instalaciones Domiciliaria','Obras Hidráulicas','Inglés II'],
  9:['Análisis de Costos ICOC','Redes y Plantas Sanitaria','Diseño de Estructuras','Diseño de Caminos Geométricos y Pavimentos','Construcción de Obras Portuarias Aeropuertos y Ferrocarriles','Inglés III'],
  10:['Evaluación de Proyectos ICOC','Taller de Diseño de Obras Hidráulicas','Taller de Diseño de Estructuras','Taller de Diseño de Caminos'],
  11:['Trabajo de Titulación','Práctica Profesional','Formación Integral Empleabilidad','Formación Integral Ética'],
};

// Ingeniería Civil en Prevención de Riesgos y Medioambiente: https://www.utem.cl/carreras/ingenieria-civil-en-prevencion-de-riesgos-y-medioambiente/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-PREVENCION-RIESGOS-MEDIOAMBIENTE']={
  1:['Química General','Taller de Matemáticas','Dibujo de Ingeniería','Computación Aplicada','Introducción a la Ingeniería','Habilidades de Razonamiento Lógico'],
  2:['Biología','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Salud Ocupacional','Habilidades de Trabajo Académico'],
  3:['Ciencia de los Materiales','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Seguridad Industrial','Formación Integral 2 (Sustentabilidad)'],
  4:['Teoría de Sistemas','Física de Fluidos y Calor','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Inglés I'],
  5:['Administración','Mecánica de Materiales','Termodinámica','Higiene Industrial','Cambio Climático','Inglés II'],
  6:['Introducción a la Economía','Investigación de Operaciones','Ingeniería Ambiental','Mecánica de Fluidos','Protección Control de Incendios','Inglés III'],
  7:['Tratamiento de Residuos Industriales Líquidos','Tratamiento de Residuos Solidos','Riegos de Desastres','Transferencia de Calor','Geoinformación','Formación Integral 3 (Pensamiento Crítico)'],
  8:['Tratamiento de Gases y Partículas','Planificación Estratégica','Emergencias Industriales','Metodología de la Investigación','Práctica Intermedia','Formación Integral 4 (Tecnología)'],
  9:['Modelamiento de Sistemas Ambientales','Gestión Ambiental de Procesos','Sistemas de Administración de Emergencias','Gestión de Proyectos','Ventilación Industrial','Formación Integral 5 (Ciudadanía)'],
  10:['Evaluación Ambiental de Proyectos','Ingeniería Ecoeficiente','Proyectos de Ingeniería','Formulación y Evaluación de Proyectos'],
  11:['Trabajo de Titulación','Práctica Profesional','Formación Integral 6 (Ética Profesional)','Formación Integral 7 (Empleabilidad)'],
};

// Ingeniería Civil Industrial: https://www.utem.cl/carreras/ingenieria-civil-industrial/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Química General','Dibujo Técnico para Ingeniería','Taller de Matemática','Introducción a la Ingeniería Industrial','Computación Aplicada','Habilidades para el Razonamiento Lógico','Formación Integral (Vida Saludable)'],
  2:['Ciencia de los Materiales','Mecánica Clásica','Cálculo Diferencial','Álgebra y Geometría','Fundamentos de Programación en la Industria','Habilidades de Trabajo Académico'],
  3:['Mecánica de Materiales','Electromagnetismo','Cálculo Integral','Álgebra Matricial','Sistemas de Información para la Gestión Industrial','Formación Integral (Pensamiento Crítico)'],
  4:['Teoría de Sistemas','Física de Fluidos y Calor','Cálculo en Varias Variables','Ecuaciones Diferenciales','Estadística y Probabilidades','Inglés I'],
  5:['Administración','Circuitos Eléctricos','Inferencia Estadística','Contabilidad Gerencial','Termodinámica','Inglés II'],
  6:['Introducción a la Economía','Investigación de Operaciones','Procesos Industriales y Control de Calidad','Costos Industriales','Ingeniería Ambiental','Inglés III'],
  7:['Sistemas Microeconómicos','Investigación de Operaciones II','Gestión de Operaciones','Finanzas','Taller de Metodología de la Investigación','Formación Sello I Sustentabilidad'],
  8:['Sistemas Macroeconómicos','Métodos Cuantitativos','Gestión Logística','Ingeniería Económica','Práctica Intermedia','Formación Sello 2 Tecnología'],
  9:['Marketing','Gestión de Personas','Gestión de Calidad','Formación y Evaluación de Proyectos','Sistemas de Gestión de Datos en la Industria','Formación Integral (Ciudanía)'],
  10:['Gestión Estratégica','Simulación de Procesos','Taller de Evaluación de Proyectos','Inteligencia de Negocios'],
  11:['Trabajo de Título','Formación Integral (Ética)','Formación Integral (Empleabilidad)','Práctica Profesional'],
};

// Ingeniería Civil Química: https://www.utem.cl/carreras/ingenieria-civil-quimica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CIVIL-QUIMICA']={
  1:['Química General','Introducción a la Ingeniería Civil Química','Taller de Matemáticas','Computación Aplicada','Habilidades de Razonamiento Lógico'],
  2:['Cálculo Diferencial','Álgebra y Geometría','Química Inorgánica','Mecánica Clásica','Habilidades de Trabajo Académico'],
  3:['Cálculo Integral','Materiales Avanzados para Ingeniería Química','Teoría de Sistemas','Química Orgánica','Álgebra Matricial'],
  4:['Estadísticas y Probabilidades','Cálculo en Varias Variables','Ondas y Óptica','Ecuaciones Diferenciales','Fisicoquímica'],
  5:['Análisis Instrumental','Investigación de Operaciones','Termodinámica Química','Balance de Masa','Administración'],
  6:['Balance de Energía','Flujo de Fluidos','Métodos Numéricos','Bioquímica y Microbiología','Introducción a la Economía'],
  7:['Ingeniería Química Ambiental','Diseño y Análisis de Experimentos','Instrumentos de Procesos Industriales','Bioenergía y Procesos Sustentables','Operaciones de Transferencia de Calor'],
  8:['Operaciones de Transferencia de Masas','Control y Gestión de Calidad en la Industria Química','Reactores I','Nanotecnologías Aplicadas a la Industria Química','Práctica Intermedia'],
  9:['Proyecto de Industria Química','Reactores II','Simulación de Procesos Químicos','Operaciones de Separación'],
  10:['Proyecto de Industria Química II','Dinámica y Control de Procesos','Trabajo de Título I','Práctica Profesional'],
  11:['Empleabilidad','Trabajo de Título II'],
};

// Ingeniería Comercial: https://www.utem.cl/carreras/ingenieria-comercial/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-COMERCIAL']={
  1:['Álgebra Básica','Tecnología de la Información','Gestión I','Contabilidad I','Habilidades de Trabajo Académico','Habilidades de Razonamiento Lógico'],
  2:['Matemáticas I','Fundamentos de Economía','Gestión II','Contabilidad II','Inglés I','Taller de Comunicación Efectiva'],
  3:['Matemáticas II','Macroeconomía I','Gestión de Personal I','Costos I','Taller de Ciencias y Tecnología','Inglés II'],
  4:['Matemáticas III','Microeconomía I','Gestión de Personal II','Costos II','Derecho Laboral','Inglés III'],
  5:['Estadística I','Macroeconomía II','Comportamiento Organizacional','Finanzas I','Gestión de Calidad','Inglés IV','Práctica Inductiva'],
  6:['Estadística II','Microeconomía II','Marketing','Finanzas II','Sistema de Información','Taller de Principios de la Sustentabilidad'],
  7:['Econometría','Economía Internacional','Investigación de Mercado','Preparación y Evaluación de Proyectos','Derecho Comercial y Tributario','Economía Ambiental'],
  8:['Métodos Cuantitativos','Economía Monetaria y Fiscal','Econometría Aplicada','Mercado de Capitales'],
  9:['Dirección de Operaciones','Política Económica','Planificación Estratégica','Trabajo de Título I'],
  10:['Accounting Standards','Control Estratégico','Trabajo de Título II','Práctica Profesional'],
};

// Ingeniería en Biotecnología: https://www.utem.cl/carreras/ingenieria-en-biotecnologia/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-BIOTECNOLOGIA']={
  1:['Álgebra','Cálculo I','Química General','Introducción a la Ingeniería en Biotecnología','Biología General','Habilidades de Razonamiento Lógico'],
  2:['Cálculo II','Mecánica Clásica','Química Orgánica','Anatomía y Fisiología Animal','Química Analítica','Habilidades de Trabajo Académico'],
  3:['Cálculo III','Campos y Ondas','Bioquímica','Fundamentos de Termodinámica para Ingeniería','Economía','Inglés I'],
  4:['Ecuaciones Diferenciales','Biología Molecular de la Célula','Microbiología','Anatomía y Fisiología Vegetal','Inglés II','Epps1','Epps2'],
  5:['Balance de Masa y Energía','Fisicoquímica de Macromoléculas','Microbiología Aplicada','Ingeniería Genética','Inglés III','Epps3'],
  6:['Fundamentos de Mecánica de Fluidos y Transferencia de Calor','Inmunología','Probabilidades y Estadísticas','Bioinformática','Ingeniería Económica y de Costos','Inglés IV','Taller de Ciencia y Tecnología'],
  7:['Operaciones Unitarias en Biotecnología','Diseño de Experimentos Biotecnológicos','Ingeniería Metabólica y Fermentaciones','Biotecnología Ambiental','Biotecnología Vegetal'],
  8:['Recursos Naturales y Desarrollo Sustentable','Modelación de Procesos Biotecnológicos','Formulación y Evaluación de Proyectos Biotecnológicos','Unidad de Investigación','Taller de Principios de Sustentabilidad','Taller de Innovación y Emprendimiento','Práctica Profesional (Mínimo 365 Horas)'],
  9:['Gestión Procesos Biotecnológicos','Control y Aseguramiento de Calidad en Procesos Biotecnológicos','Biotecnología Alimentaria y Nutrición','Bioprocesos','Innovación y Emprendimiento en Bionegocios','Patentamiento y Legislación en Biotecnología','Tópicos de Innovación en Biotecnología Médica'],
  10:['Bioética y Bioseguridad','Trabajo de Titulación'],
};

// Ingeniería en Comercio Internacional: https://www.utem.cl/carreras/ingenieria-en-comercio-internacional/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-COMERCIO-INTERNACIONAL']={
  1:['Matemáticas I','Habilidades de Razonamiento Lógico','Comercio Internacional I','Gestión I','Habilidades de Trabajo Académico','Inglés I'],
  2:['Matemática II','Fundamentos de Economía','Comercio Internacional II','Gestión II','Taller de Principios de Sustentabilidad','Inglés II'],
  3:['Matemática III','Microeconomía I','Gestión Aduanera','Administración de Personal','Contabilidad I','Inglés para el Comercio Internacional I'],
  4:['Estadística I','Macroeconomía I','Taller Integral de Comercio Exterior','Contabilidad II','Inglés para el Comercio Internacional II','Práctica Inductiva'],
  5:['Estadística II','Fundamentos del Derecho','Valoración Aduanera','Logística y Distribución Física Internacional','Análisis, Costos y Presupuestos','Marketing I'],
  6:['Efe','Derecho Comercial y Tributario','Regímenes Aduaneros y Acuerdos Internacionales','Supply Chain Management','Finanzas I','Marketing II'],
  7:['Economía Internacional','Derecho Internacional','Seguros Internacionales','Merciología','Preparación y Evaluación de Proyectos','Investigación de Mercado'],
  8:['Política Económica','Taller Integral de Comercio Exterior Avanzado','Marketing Internacional','Finanzas Corporativas','Inglés para el Comercio Internacional III'],
  9:['Relaciones Económicas Internacionales','Trabajo de Título I','Taller de Innovación y Emprendimiento','Sistemas Integrados de Gestión','Finanzas Internacionales','Inglés para el Comercio Internacional IV'],
  10:['Planificación Estratégica','Trabajo de Título II','Ética y la Gestión Organizacional','Práctica Profesional'],
};

// Ingeniería en Construcción: https://www.utem.cl/carreras/ingenieria-en-construccion/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-CONSTRUCCION']={
  1:['Taller de Matemáticas','Ciencia de los Materiales I','Dibujo Interpretación de Planos','Introducción a la Ingeniería en Construcción','Inglés I','Habilidades de Razonamiento Lógico'],
  2:['Álgebra e Introducción al Cálculo','Ciencia de los Materiales II','Inglés II','Habilidades de Trabajo Académico','Desarrollo Sustentable en Construcción'],
  3:['Cálculo','Física I','Taller de Ciencia y Tecnología','Ciencias de la Ingeniería en Construcción'],
  4:['Física II','Resistencia de Materiales','Inglés III','Taller Innovación y Emprendimiento','Ecuaciones Diferenciales y Cálculo Numérico'],
  5:['Análisis Estructural','Modelos Aplicados a la Ingeniería','Geoinformación','Termodinámica'],
  6:['Ciencia y Tecnología del Hormigón','Edificación','Sismicidad','Fluidos e Hidráulica','Geotecnia y Fundaciones'],
  7:['Diseño y Construcción de Obras Viales','Programación de Proyectos','Costos en Proyectos','Diseño y Construcción en Hormigón Armado','Gestión de Proyectos'],
  8:['Ciclo de Especialidad','Actividad de Titulación','Práctica Profesional'],
};

// Ingeniería en Geomensura: https://www.utem.cl/carreras/ingenieria-en-geomensura/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-GEOMENSURA']={
  1:['Dibujo Aplicado en Geomensura','Introducción a la Matemática para Ingeniería','Habilidades de Razonamiento Lógico','Introducción a la Geomensura','Computación para Ingeniería'],
  2:['Física General','Cálculo I','Álgebra I','Topografía General','Habilidades de Trabajo Académico'],
  3:['Electromagnetismo','Cálculo II','Álgebra II','Aplicaciones Tecnológicas y Sistemas de Control','Prevención de Riesgos'],
  4:['Electrotecnia','Estadística y Probabilidades','Cartografía Aplicada','Aplicaciones de la Geomensura en Proyectos Viales','Mecánica de Suelos'],
  5:['Ingeniería y Medio Ambiente','Fundamentos de Administración','Geología Aplicada','Aplicaciones de la Geomensura en la Minería','Fundamentos de Geodesia','Investigación Formativa en Ingeniería del Territorio'],
  6:['Fotogrametría I','Fundamentos de Economía','Geomorfología Dinámica','Gestión y Evaluación de Proyectos de Geomensura','Geodesia Satelital'],
  7:['Fotogrametría II','Sistemas de Información Geográfica','Geomática','Legislación Aplicada en Gestión Territorial'],
  8:['Actividad Integradora de Certificación de Grado y Título Profesional','Práctica Profesional','Empleabilidad'],
};

// Ingeniería en Gestión Turística: https://www.utem.cl/carreras/ingenieria-en-gestion-turistica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-GESTION-TURISTICA']={
  1:['Taller de Principios de Sustentabilidad','Recursos Turísticos I','Álgebra Básica','Computación Aplicada','Administración I','Habilidades de Razonamiento Lógico'],
  2:['Recursos Turísticos II','Legislación y Ética Turística','Habilidades de Trabajo Académico','Administración II','Inglés I','Taller de Ciencia y Tecnología'],
  3:['Geografía Turística','Matemáticas I','Contabilidad I','Economía I','Inglés II'],
  4:['Geo Información Turística','Estadística Descriptiva','Contabilidad II','Recursos Humanos','Inglés III','Práctica I'],
  5:['Factores Ecosistémicos','Plataformas Tecnológicas para la Gestión Turística','Matemáticas II','Costos para la Toma de Decisiones','Economía II','Inglés IV'],
  6:['Evaluación de Impacto Ambiental','Fundamentos para el Desarrollo Turístico a Nivel Local','Estadística Inferencial','Comportamiento Organizacional','Marketing','Inglés V'],
  7:['Planificación Turística','Taller de Innovación y Emprendimiento','Finanzas Empresariales','Calidad Turística','Inglés VI'],
  8:['Productos Turísticos Sustentables','Preparación y Evaluación de Proyectos','Trabajo de Título (Solo para Salida Intermedia de Ingeniería en Turismo)','Análisis de Mercado Turístico Nacional e Internacional','Práctica II'],
  9:['Políticas Públicas para la Innovación en Turismo','Gestión de Proyectos','Planificación Estratégica','Prospección en Mercados Turísticos Nacionales e Internacionales','Trabajo de Título I'],
  10:['Control de Gestión','Trabajo de Título II','Práctica Profesional'],
};

// Ingeniería en Información y Control de Gestión: https://www.utem.cl/carreras/ingenieria-en-informacion-y-control-de-gestion/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-INFORMACION-CONTROL-GESTION']={
  1:['Gestión Empresarial – Actividad Práctica de Motivación','Tecnología para la Gestión','Contabilidad I','Matemática 0','Vida y Bienestar','Habilidades de Razonamiento Lógico'],
  2:['Matemática I','Contabilidad II','Gestión y Sustentabilidad Empresarial','Elementos y Principios de Economía','Inglés I','Habilidades de Trabajo Académico'],
  3:['Matemática II','Estadística para Administración y Economía','Costos I','Economía para Negocios','Programación para Análisis de Datos','Fundamentos de Sistemas de Información','Inglés II'],
  4:['Inferencia Estadística','Organización de Mercados','Costos II','Matemáticas III','Bases de Datos y SQL','Modelamiento de Procesos de Negocio','Inglés III'],
  5:['Gestión Financiera','Modelos de Proyección','Business Intelligence y Visualización de Datos','Comportamiento Organizacional','Arquitectura de Sistemas de Información','Inglés IV','Práctica Intermedia (A+S)'],
  6:['Auditoría de Sistemas de Información','Control de Gestión','Innovación y Modelos de Negocios Digitales','Taller de Sistemas de Información Empresarial','Sustentabilidad y Tecnología con Responsabilidad Social I','Equidad de Género'],
  7:['Machine Learning Aplicado a los Negocios','Inteligencia Artificial para los Negocios','Contabilidad y Costos para la Toma de Decisiones','Planificación Estratégica','Sustentabilidad y Tecnología con Responsabilidad Social II'],
  8:['Ética y Regulación en IA y Datos','Administración Estratégica de Sistemas','Control de Gestión Estratégico','Analítica de Negocios y Datos – Storytelling','Taller Integrador de Analítica y Gestión','Actividad Integradora de Certificación de Grado'],
  9:['Trabajo de Título I','Gestión de Proyectos Tecnológicos','Seminario de Consultoría Analítica','Sustentabilidad y Tecnología con Responsabilidad Social III','Ciudadanía y Derechos Humanos I'],
  10:['Trabajo de Título II – Actividad Integradora de Titulación','Práctica Profesional','Taller de Empleabilidad','Ciudadanía y Derechos Humanos II'],
};

// Ingeniería en Informática: https://www.utem.cl/carreras/ingenieria-en-informatica/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-INFORMATICA']={
  1:['Desing Trinking','Introducción a la Matemática para Ingeniería','Introducción a la Ingeniería en Informática Actividad Práctica de Motivación','Algoritmos y Programación','Habilidades de Razonamiento Lógico'],
  2:['Física General','Cálculo I','Álgebra I','Estructura de Datos','Habilidades de Trabajo Académico'],
  3:['Electromagnetismo','Cálculo II','Álgebra II','Lenguaje de Programación','Bases de Datos'],
  4:['Electrotecnia','Fundamentos de Administración','Estadística y Probabilidades','Grafos y Lenguajes Formales','Desarrollo Ágil'],
  5:['Ingeniería y Medio Ambiente','Fundamentos de Economía','Arquitectura de Computadores','Ingeniería de Software (Práctica Intermedia A+S)','Introducción a la Computación en la Nube'],
  6:['Evaluación de Proyectos de Software','Fundamentos de Data Science','Redes y Comunicación de Datos','Computación Web y Móvil'],
  7:['Computación en la Nube','Gestión de Proyectos Informáticos','Cyberseguridad'],
  8:['Actividad Integradora de Certificación de Grado y Título Profesional','Práctica Profesional','Taller de Empleabilidad'],
};

// Ingeniería Industrial: https://www.utem.cl/carreras/ingenieria-industrial/
MALLAS_UTEM_EXTRA['UTEM-INGENIERIA-INDUSTRIAL']={
  1:['Dibujo de Ingeniería','Introducción a la Matemática para Ingeniería','Introducción a la Ingeniería','Computación para Ingeniería','Tecnología en la Industria','Habilidades de Razonamiento Lógico'],
  2:['Física General','Cálculo I','Álgebra I','Programación en la Industria','Habilidades de Trabajo Académico'],
  3:['Electromagnetismo','Cálculo II','Álgebra II','Contabilidad General','Ingeniería de Sistema'],
  4:['Electrotecnia','Fundamentos de Administración','Estadística y Probabilidades','Costos y Presupuestos','Termofluidos'],
  5:['Ingeniería y Medio Ambiente','Fundamentos de Economía','Calidad y Control de Procesos (A+S)','Sistemas de Información en la Industria','Investigación de Operaciones'],
  6:['Evaluación de Proyectos','Gestión de Personas','Gestión de la Producción y Operaciones','Gestión de Procesos','Innovación y Emprendimiento'],
  7:['Simulación','Planificación Estratégica','Logística y Distribución Física'],
  8:['Trabajo de Titulación','Práctica Profesional','Taller Empleabilidad'],
};

// Psicología: https://www.utem.cl/carreras/psicologia/
MALLAS_UTEM_EXTRA['UTEM-PSICOLOGIA']={
  1:['Bases Biológicas de la Conducta','Introducción a la Psicología','Fundamentos Filosóficos de la Psicología','Fundamentos de la Investigación en Psicología','Habilidades para el Razonamiento Lógico','Taller de Habilidades Profesionales I'],
  2:['Neurociencias','Teorías Psicológicas','Fundamentos Socioculturales de la Psicología','Metodología Cuantitativa I','Habilidades de Trabajo Académico','Taller de Habilidades Profesionales II'],
  3:['Aprendizaje, Memoria y Cognición','Psicología del Desarrollo','Género y Psicología','Metodología Cuantitativa','Taller de Habilidades Profesionales III'],
  4:['Afectividad y Motivación','Psicología del Desarrollo II','Psicología Social I','Metodología Cualitativa I','Taller de Habilidades Profesionales IV'],
  5:['Evaluación Psicológica Psicométrica','Psicología de la Personalidad','Psicología Social II','Metodología Cualitativa II','Inglés Instrumental para Psicología','Seminario de Integración I'],
  6:['Evaluación Psicológica Proyectiva','Psicopatología y Psiquiatría I','Problemas Psicosociales y Políticas Públicas','Psicología Educacional','Psicología Jurídica','Psicometría'],
  7:['Psicología Clínica','Psicopatología y Psiquiatría II','Psicología Comunitaria','Psicología del Trabajo y las Organizaciones','Ética para Psicología'],
  8:['Diagnóstico en Psicología Clínica','Diagnóstico en Psicología Educacional','Diagnóstico en Psicología Comunitaria','Diagnóstico en Psicología Organizacional','Seminario de Integración II'],
  9:['Diseño y Evaluación de Proyectos','Práctica I','Líneas Transversales de Intervención','Trabajo de Título I'],
  10:['Práctica II','Trabajo de Título II','Empleabilidad'],
};

// Química Industrial: https://www.utem.cl/carreras/quimica-industrial/
MALLAS_UTEM_EXTRA['UTEM-QUIMICA-INDUSTRIAL']={
  1:['Química General I','Introducción a la Industrial Química','Álgebra','Cálculo I','Habilidades de Trabajo Académico','Habilidades de Razonamiento Lógico'],
  2:['Química General e Inorgánica','Cálculo II','Mecánica Clásica','Inglés I','Taller de Ciencia y Tecnología','Taller de Principios de Sustentabilidad'],
  3:['Química Inorgánica','Química Orgánica I','Cálculo III','Electromagnetismo','Inglés II'],
  4:['Metrología Química','Química Analítica','Química Orgánica II','Ecuaciones Diferenciales','Inglés III'],
  5:['Óptica y Ondas','Química Analítica II','Química Orgánica III','Inglés IV'],
  6:['Fisicoquímica I','Química Industrial I','Ciencia de los Materiales','Análisis Instrumental','Bioquímica'],
  7:['Fisicoquímica II','Química Industrial II','Química Ambiental I','Análisis Espectroscópico Clásico','Electroquímica Industrial','Taller de Innovación y Emprendimiento'],
  8:['Análisis Fisicoquímico de Materiales','Química Ambiental II','Química Cuántica y Espectroscopía','Formulación de Proyectos de Investigación / Innovación','Prevención de Riesgos'],
  9:['Microbiología Industrial','Radioquímica','Unidad de Investigación'],
  10:['Trabajo de Título','Práctica Profesional'],
};

// Química y Farmacia: https://www.utem.cl/carreras/quimica-y-farmacia/
MALLAS_UTEM_EXTRA['UTEM-QUIMICA-FARMACIA']={
  1:['Química General I','Introducción a las Ciencias Farmacéuticas','Álgebra y Precálculo','Computación Aplicada','Habilidades para el Razonamiento Lógico'],
  2:['Cálculo','Biología Celular','Química General II','Física','Habilidades de Trabajo Académico'],
  3:['Transformación Digital','Anatomofisiología','Fisicoquímica','Química Orgánica I','Bioestadística'],
  4:['Farmacognosia y Fitoterapia','Química Orgánica II','Química Analítica','Bioquímica','Fisiopatología'],
  5:['Farmacoquímica I','Farmacología I','Microbiología','Análisis Instrumental','Operaciones Unitarias'],
  6:['Farmacoquímica II','Farmacología II','Salud Pública y Epidemiología','Bioquímica Clínica','Práctica A+S'],
  7:['Nutrición y Alimentos','Toxicología','Ética y Legislación Farmacéutica','Administración y Gestión Estratégica','Farmacotecnia I'],
  8:['Biotecnología Farmacéutica','Tecnología Cosmética','Farmacia Asistencial','Farmacotecnia II'],
  9:['Farmacia Clínica','Farmacia Veterinaria','Trabajo de Título I','Práctica Profesional'],
  10:['Empleabilidad','Trabajo de Título II'],
};

// Trabajo Social: https://www.utem.cl/carreras/trabajo-social/
MALLAS_UTEM_EXTRA['UTEM-TRABAJO-SOCIAL']={
  1:['Filosofía y Epistemología','Modernidad, Estado y Sociedad','Paradigmas Sociales','Taller de Acercamiento a la Realidad I','Trabajo Social Contemporáneo y Complejidad I','Habilidades para el Razonamiento Lógico'],
  2:['Habilidades Personales e Interpersonales','Trabajo Social y Psicología','Procesos de Intervención Social','Taller de Acercamiento a la Realidad II','Trabajo Social Contemporáneo y Complejidad II','Habilidades de Trabajo Académico'],
  3:['Proyectos Sociales','Políticas Sociales y Desarrollo','Intervención con Familias I','Intervención en el Territorio y Sustentabilidad','Trabajo Social y Salud Mental'],
  4:['Investigación Social I','Legislación de Familia','Intervención con Familias II','Actores Sociales y Procesos Colectivos','Práctica Integrada I'],
  5:['Investigación Social II','Legislación Laboral','Sistema Político, Poder y Gestión Pública','Intervención con Comunidades y Colectivos','Práctica Integrada II A+S'],
  6:['Sistematización','Sistemas de Protección Social','Política Pública, Participación y Liderazgo Estratégico','Innovación Social','Taller de Grado'],
  7:['Trabajo de Grado','Evaluación de Proyectos Sociales','TIC e IA Aplicadas al Trabajo Social'],
  8:['Actividad Integradora Certificación de Grado','Ética Profesional','Trabajo Social, Agencia y Complejidad'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II','Actividad Integradora de Titulación','Taller de Empleabilidad'],
};

// Prerrequisitos de Química y Farmacia: Resolución Exenta 2558/2024,
// https://transparencia.utem.cl/wp-content/uploads/2024/08/RES2558DE2024.pdf
var REQUISITOS_UTEM_EXTRA={};
REQUISITOS_UTEM_EXTRA['UTEM-QUIMICA-FARMACIA']={"Química General II":"Química General I","Cálculo":"Álgebra y Precálculo","Transformación Digital":"Computación Aplicada","Química Orgánica I":"Química General II","Anatomofisiología":"Biología Celular","Fisicoquímica":"Física","Bioestadística":"Álgebra y Precálculo","Farmacognosia y Fitoterapia":"Química Orgánica I","Química Orgánica II":"Química Orgánica I","Química Analítica":"Química General II","Bioquímica":"Biología Celular","Fisiopatología":"Anatomofisiología","Farmacoquímica I":"Farmacognosia y Fitoterapia","Farmacología I":"Farmacognosia y Fitoterapia","Microbiología":"Bioquímica","Análisis Instrumental":"Química Analítica","Operaciones Unitarias":"Fisicoquímica","Farmacoquímica II":"Farmacoquímica I","Farmacología II":"Farmacología I","Salud Pública y Epidemiología":"Bioestadística","Bioquímica Clínica":"Bioquímica","Nutrición y Alimentos":"Microbiología","Toxicología":"Farmacología II","Farmacotecnia I":"Farmacoquímica II","Biotecnología Farmacéutica":"Bioquímica Clínica","Tecnología Cosmética":"Farmacotecnia I","Farmacia Asistencial":"Toxicología","Farmacotecnia II":"Farmacotecnia I","Farmacia Clínica":"Farmacia Asistencial","Farmacia Veterinaria":"Farmacia Asistencial"};
