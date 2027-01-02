// Mallas curriculares UAH, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Alberto Hurtado.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-uah.md.
var MALLAS_UAH_EXTRA={};

// Bachillerato en Humanidades: https://admision.uahurtado.cl/wp-content/uploads/2023/03/04112024_BACH_humanidades-2025.pdf
MALLAS_UAH_EXTRA['UAH-BACHILLERATO-HUMANIDADES']={
  1:['Filosofía Antigua','Historia Antigua','Cultura e Identidad Latinoamericana','Sociedad y Modernidad','Análisis y Comprensión de Textos','Pensamiento Matemático'],
  2:['Filosofía Medieval','Historia Medieval','Política y Democracia','Seminario Problemas del Ser Humano','Escritura Académica','Inglés'],
  3:['Filosofía Moderna','Historia Moderna'],
  4:['Filosofía Contemporánea','Historia Contemporánea'],
};

// Contador Público Auditor: https://admision.uahurtado.cl/wp-content/uploads/2023/03/UAH_Contador_Publico_Auditor_AD24_2.pdf
MALLAS_UAH_EXTRA['UAH-CONTADOR-PUBLICO-AUDITOR']={
  1:['Fundamentos de Contabilidad','Fundamentos de Matemáticas','Fundamentos de Economía','Tecnología Informática I','Empresas y Sistemas de Información','Expresión Oral y Escrita'],
  2:['Procesos Contables','Derecho Comercial, Laboral e Informático','Álgebra','Micro Economía','Matemáticas Financieras','Tecnología Informática II'],
  3:['Contabilidad Intermedia','Derecho Tributario I','Cálculo','Finanzas I','Gestión de Personas','Inglés Técnico I'],
  4:['Contabilidad Superior','Derecho Tributario II','Estadística','Gestión de Costos','Análisis y Diseño de Procesos de Negocios BPM'],
  5:['Contabilidad Sectorial','Fundamentos de Auditoría y Control Interno','Planificación Tributaria y Reorganización Empresarial','Macro Economía','Finanzas II','Bases de Datos'],
  6:['Contabilidad Integrada y Presupuesto','Auditoría de Estados Financieros I','Computación Estadística para Auditoría I','Planificación Estratégica y Control de Gestión','Inglés Técnico II','Ética General y Empresarial'],
  7:['Gobierno Corporativo, Compliance y RSE','Auditoría de Estados Financieros II','Auditoría Tributaria','Formulación y Evaluación de Proyectos','Computación Estadística para Auditoría II'],
  8:['Taller de Titulación y Examen de Título','Reportes Integrados de Desarrollo Sostenible','Finanzas Corporativas','Métodos de Investigación para Auditoría Analítica Predictiva','Auditoría de Procesos Tecnológicos'],
};

// Antropología: https://admision.uahurtado.cl/wp-content/uploads/2023/03/06-antropologia.pdf
MALLAS_UAH_EXTRA['UAH-ANTROPOLOGIA']={
  1:['Cultura e Identidad en América Latina','Culturas Originarias','Pensamiento Filosófico y Epistemológico','Sociología','Historia Social y Política de América Latina','Escritura y Comunicación Académica'],
  2:['Teoría Antropológica I','Etnohistoria','Antropología Lingüística','Laboratorio de Etnografía I: Introducción al Trabajo de Campo','Inglés I'],
  3:['Teoría Antropológica II','Antropología y Pueblos Indígenas','Métodos Cualitativos I','Laboratorio de Etnografía II: Observación Participante','Inglés II'],
  4:['Teoría Antropológica III','Ciencias Sociales en la Sociedad Digital: Desafíos Interdisciplinarios','Métodos Cualitativos II','Laboratorio de Etnografía III: Problema Etnográfico','Estadística Aplicada a las Ciencias Sociales'],
  5:['Teoría Antropológica IV','Antropología Aplicada','Métodos Cualitativos III','Laboratorio de Etnografía IV: Investigación Colaborativa','Métodos Cuantitativos I','Ética y Antropología'],
  6:['Teoría Antropológica V','Antropología del Estado','Métodos Cualitativos IV','Laboratorio de Etnografía V: Investigación Aplicada','Métodos Cuantitativos II'],
  7:['Antropología Temática: Género','Antropología Temática: Territorio','Antropología y Políticas Sectoriales','Taller de Tesis I: Diseño Investigativo'],
  8:['Antropología Temática: Patrimonio y Memoria','Antropología Temática: Medioambiente','Antropología y Campos Laborales','Taller de Tesis II: Investigación y Escritura'],
  9:['Seminario de Grado'],
  10:['Práctica Profesional'],
};

// Trabajo Social: https://admision.uahurtado.cl/wp-content/uploads/2023/03/12-trabajo-social.pdf
MALLAS_UAH_EXTRA['UAH-TRABAJO-SOCIAL']={
  1:['Pensamiento Filosófico y Epistemológico','Sociología','Historia Social y Política de América Latina','Introducción al Trabajo Social','Sistemas Jurídicos de la Intervención Social','Escritura y Comunicación Académica'],
  2:['Psicología','Teoría de la Acción Social','Pobrezas e Intervención Social','Habilidades Psicosociales para la Intervención Social','Inglés I'],
  3:['Introducción a la Ciencia Política','Fundamentos de la Economía','Políticas Sociales','Sujetos de la Acción Social','Lógicas de la Investigación e Intervención Social','Inglés II'],
  4:['Antropología Sociocultural','Economía Social','Diseño de Proyectos Sociales','Estrategias de Intervención Social','Introducción a las Metodologías de Investigación Social'],
  5:['Intervención Social IA','Trabajo Social y Desarrollo Territorial','Evaluación de Proyectos Sociales','Metodologías de Investigación Cuantitativa'],
  6:['Intervención Social IB','Trabajo Social y Salud Mental','Políticas Sociales y Familia','Análisis de Datos Cuantitativos'],
  7:['Intervención Social IIA','Epistemología','Metodologías de Investigación Cualitativa'],
  8:['Intervención Social IIB','Ética de la Intervención Social','Análisis de Datos Cualitativos'],
  9:['Intervención Social IIIA','Seminario de Investigación I'],
  10:['Intervención Social IIIB','Seminario de Investigación II'],
};

// Psicología: https://admision.uahurtado.cl/wp-content/uploads/2023/03/UAH_psicologia_AD24_2.pdf
MALLAS_UAH_EXTRA['UAH-PSICOLOGIA']={
  1:['Bases Socioculturales de la Psicología','Introducción Histórica a la Psicología','Neurobiología','Filosofía de la Psicología','Comunicación Académica y Pensamiento Científico','Inglés I'],
  2:['Psicología Social I','Teoría Psicológica I','Neurociencia Cognitiva y Afectiva','Desarrollo Humano en la Infancia','Taller de Ética y Convivencia Democrática'],
  3:['Psicología Social II','Teoría Psicológica II','Neurociencia Clínica','Desarrollo Humano en la Adolescencia y la Juventud','Taller de Relaciones Humanas y Desarrollo Personal','Inglés II'],
  4:['Análisis Psicosocial','Teoría Psicológica III','Psicología de la Personalidad','Desarrollo Humano en la Adultez Media y Mayor','Epistemología y Metodología'],
  5:['Teoría Psicológica IV','Psicopatología y Psiquiatría I','Introducción a la Evaluación Psicológica','Metodología Cuantitativa','Taller de Desarrollo Profesional y Trabajo en Equipo'],
  6:['Psicología Laboral-Organizacional','Psicología Social-Comunitaria','Psicopatología y Psiquiatría II','Evaluación Psicológica I','Metodología Cualitativa'],
  7:['Psicología Educacional','Psicología Clínica','Psicopatología Infanto-Juvenil','Evaluación Psicológica II','Taller de Investigación'],
  8:['Seminario de Grado','Políticas Públicas y Psicología','Diseño y Evaluación de Proyectos de Intervención','Ética y Rol Profesional','Estrategias de Acompañamiento en Crisis'],
  9:['Prepráctica Profesional'],
  10:['Práctica Profesional','Seminario de Título'],
};

// Interpretación Superior en Dirección Coral: https://admision.uahurtado.cl/wp-content/uploads/2023/03/UAH_Interpretacion-Superior-en-Direccion-Coral_ad24.pdf
MALLAS_UAH_EXTRA['UAH-INTERPRETACION-SUPERIOR-DIRECCION-CORAL']={
  1:['Teoría y Solfeo I','Dirección Coral I','Educación de la Voz Cantada I','Práctica Coral I','Piano Funcional I','Expresión Oral y Escrita I'],
  2:['Teoría y Solfeo II','Dirección Coral II','Educación de la Voz Cantada II','Práctica Coral II','Piano Funcional II','Expresión Oral y Escrita II'],
  3:['Teoría y Solfeo III','Dirección Coral III','Educación de la Voz Cantada III','Música y Cultura Occidental I','Práctica Coral III','Instrumento Principal I'],
  4:['Teoría y Solfeo IV','Dirección Coral IV','Educación de la Voz Cantada IV','Música y Cultura Occidental II','Práctica Coral IV','Instrumento Principal II'],
  5:['Dirección Coral V','Fonética para Cantantes I','Música y Cultura Latinoamericana I','Taller Coral I','Instrumento Principal III','Oficio Musical I'],
  6:['Dirección Coral VI','Fonética para Cantantes II','Música y Cultura Latinoamericana II','Taller Coral II','Instrumento Principal IV','Oficio Musical II'],
  7:['Solfeo Superior I','Dirección Coral VII','Fonética para Cantantes III','Seminario de Investigación','Oficio Musical III','Inglés I'],
  8:['Dirección Coral VIII','Fonética para Cantantes IV','Seminario de Grado','Oficio Musical IV','Inglés II'],
  9:['Dirección Coral IX: Proyecto de Título','Taller de Manejo Grupal','Gestión Cultural'],
  10:['Dirección Coral X: Proyecto de Título','Ética Profesional'],
};

// Derecho: https://admision.uahurtado.cl/wp-content/uploads/2023/03/uah_Derecho_ad24_2.pdf
MALLAS_UAH_EXTRA['UAH-DERECHO']={
  1:['Introducción al Derecho','Teoría Política y Constitucional','Expresión Oral','Escritura Académica e Investigación Jurídica','Historia de la Cultura Moderna','Inglés I'],
  2:['Introducción al Derecho Privado','Derecho Constitucional I: Derechos Fundamentales','Introducción a la Abogacía','Teoría General del Derecho','Historia de las Ideologías en Chile','Inglés II'],
  3:['Derecho Civil I: Personas y Bienes','Derecho Constitucional II: Recursos','Derecho Procesal I: Instituciones Procesales','Teoría de la Justicia','Sociología'],
  4:['Derecho Civil II: Acto Jurídico','Derecho Constitucional III: Orgánico','Derecho Procesal II: Procedimiento Ordinario','Derecho y Justicia Social','Economía Política'],
  5:['Derecho Civil III: Obligaciones','Derecho Administrativo I: Parte General','Derecho Procesal III: Jurisdicción Cautelar y Juicio Ejecutivo','Derecho Laboral I: Derecho Individual del Trabajo','Derecho Económico','Derecho Penal I: Parte General I'],
  6:['Derecho Civil IV: Responsabilidad','Derecho Administrativo II: Parte Especial','Derecho Procesal IV: Recursos','Derecho Laboral II: Derecho Colectivo del Trabajo','Derecho Comercial I: Regulación del Comercio','Derecho Penal II: Parte General y Especial'],
  7:['Derecho Civil V: Actos Jurídicos Parte Especial','Derecho Internacional Público','Derecho Procesal V: Proceso Penal','Derecho Tributario','Derecho Comercial II: Derecho Societario','Derecho Penal III: Parte Especial'],
  8:['Derecho Civil VI: Derecho de Familia y Derecho Sucesorio','Derecho Comparado','Derecho Probatorio','Ética y Profesiones Jurídicas','Derecho Concursal','Derecho Internacional Privado'],
  9:['Clínica Jurídica I','Método de Análisis de Casos I: Problemas Jurídicos','Litigación Estratégica I: Teoría del Caso y Litigación Penal','Investigación Jurídica Aplicada'],
  10:['Clínica Jurídica II','Método de Análisis de Casos II: Análisis de Sentencias','Litigación Estratégica II: Litigación Aplicada y Negociación'],
};

// Pedagogía en Lengua Castellana y Comunicación: https://admision.uahurtado.cl/wp-content/uploads/2023/03/20-pedagogia-en-lengua-castellana-y-comunicacion.pdf
MALLAS_UAH_EXTRA['UAH-PEDAGOGIA-LENGUA-CASTELLANA-COMUNICACION']={
  1:['Literatura General I: Clásica y Medieval','Introducción a los Estudios Literarios','Introducción a los Estudios del Lenguaje','Leer y Escribir para Aprender','Inglés I','Enfoques y Teorías Pedagógicas'],
  2:['Literatura General II: Moderna','Lingüística General','Leer y Escribir en la Era de la IA','Inglés II','Desarrollo y Aprendizaje de las Juventudes'],
  3:['Literatura General III: Contemporánea','Teoría Literaria y Cultural','Teoría de la Oralidad','Inglés III','Política Educativa'],
  4:['Teatro y Teoría Teatral Contemporánea','Gramática','Teoría de la Lectura','Currículum y Evaluación','Taller de Integración y Práctica Temprana I','Convivencia e Inclusión Educativa'],
  5:['Literatura Latinoamericana I: Prehispánica y Colonial','Poesía Chilena','Lingüística del Texto','Teoría de la Producción Textual','Didáctica y Evaluación de la Lectura','Didáctica y Evaluación de la Oralidad'],
  6:['Literatura Latinoamericana II: Siglo XIX','Narrativa Chilena','Psicolingüística','Didáctica y Evaluación de la Producción Textual','Taller de Integración y Práctica Temprana II'],
  7:['Literatura Latinoamericana III: Siglo XX','Sociolingüística','Didáctica de la Literatura','Ética Profesional Docente','ELAB I: Taller de Reflexión y Práctica'],
  8:['Ensayo, Crónica, Diario, Carta','Didáctica de la Escritura Creativa','ELAB II: Taller de Reflexión y Práctica'],
  9:['Seminario de Grado: Investigación Educativa','Tecnologías para el Aprendizaje','ELAB III: Taller de Reflexión y Práctica'],
  10:['Taller de Titulación','ELAB IV: Taller de Reflexión y Práctica Profesional'],
};

// Ciencia Política y Relaciones Internacionales: https://admision.uahurtado.cl/wp-content/uploads/2023/03/09-ciencia-politica-y-relaciones-internacionales.pdf
MALLAS_UAH_EXTRA['UAH-CIENCIA-POLITICA-RELACIONES-INTERNACIONALES']={
  1:['Introducción a las Relaciones Internacionales','Introducción a la Ciencia Política','Razonamiento Matemático','Escritura y Comunicación Académica','Inglés I'],
  2:['Teoría Política Clásica y Medieval','Teoría de las Relaciones Internacionales','Estadística','Historia Social y Política de Chile','Inglés II'],
  3:['Teoría Política Moderna','Sistema Internacional','Gobierno e Instituciones Políticas','Métodos Cualitativos','Fundamentos de la Economía'],
  4:['Teoría Política Contemporánea','Política Comparada','Métodos Cuantitativos Básicos','Ciencias Sociales en la Sociedad Digital: Desafíos Interdisciplinarios','Historia Contemporánea de América Latina'],
  5:['Derecho Internacional','Estado: Transformaciones y Roles','Métodos Cuantitativos Avanzados','Taller de Primera Práctica Profesional','Inglés para Politólogos I'],
  6:['Teoría de la Democracia','Economía Política Internacional','Partidos Políticos y Sistemas Electorales','Taller de Herramientas para el Análisis de Datos','Inglés para Politólogos II'],
  7:['Análisis de Política Exterior','Políticas Públicas','Métodos Mixtos'],
  8:['Comunicación Política','Taller de Diseño de Investigación'],
  9:['Ética Política','Taller de Memoria de Grado'],
  10:['Prospectiva de Especialización','Práctica Profesional'],
};

// Licenciatura en Teoría e Historia del Arte: https://admision.uahurtado.cl/wp-content/uploads/2023/03/01-licenciatura-en-teoria-e-historia-del-arte.pdf
MALLAS_UAH_EXTRA['UAH-LICENCIATURA-TEORIA-HISTORIA-ARTE']={
  1:['Arte Antiguo','Arte Prehispánico','Introducción a la Teoría del Arte','Pensamiento y Cultura Antigua','Taller de Lectura y Escritura para Humanidades','Taller de Metodología de Investigación en Humanidades'],
  2:['Arte Medieval','Arte Colonial','Teoría del Arte','Pensamiento y Cultura Medieval','Taller de Lectura y Escritura para la Ciudadanía Digital','Inglés para Humanidades I'],
  3:['Arte Moderno I','Arte Latinoamericano I','Teoría del Arte y la Visualidad','Pensamiento y Cultura Moderna','Taller de Fuentes I','Inglés para Humanidades II'],
  4:['Arte Moderno II','Arte Latinoamericano II','Teoría de la Imagen Técnica','Pensamiento y Cultura Contemporánea','Taller de Fuentes II'],
  5:['Arte Contemporáneo','Arte Chileno I','Arte y Nuevos Medios','Museología','Historiografía de la Historia del Arte'],
  6:['Arte Chileno II','Crítica de Arte','Taller Museográfico','Metodología de Investigación en Historia del Arte','Pasantía'],
  7:['Taller de Escritura Crítica','Curatoría','Seminario de Investigación','Taller de Formulación de Proyectos'],
  8:['Taller de Prácticas de Exhibición','Seminario de Grado','Ética Profesional'],
};

// Ingeniería Comercial: https://admision.uahurtado.cl/wp-content/uploads/2023/03/Ingenieria-Comercial-mencion-Economia-y-Administracion.pdf
// solo los semestres comunes; desde 5.° cambia según la mención
MALLAS_UAH_EXTRA['UAH-INGENIERIA-COMERCIAL']={
  1:['Introducción a la Microeconomía','Matemática I','Introducción a la Administración I','Habilidades de Aprendizaje I','Ética General','Habilidades de Aprendizaje II'],
  2:['Introducción a la Macroeconomía','Matemática II','Introducción a la Administración II','Contabilidad I','Habilidades de Aprendizaje III','Inglés I'],
  3:['Microeconomía I','Matemática III','Pensamiento Estratégico','Contabilidad II','Tecnologías de la Información','Inglés II'],
  4:['Macroeconomía I','Matemática IV','Estadística I','Personas y Organizaciones','Marketing I'],
};

// Ingeniería Comercial mención Administración: https://admision.uahurtado.cl/wp-content/uploads/2023/03/Ingenieria-Comercial-mencion-Economia-y-Administracion.pdf
MALLAS_UAH_EXTRA['UAH-INGENIERIA-COMERCIAL-ADM']={
  1:['Introducción a la Microeconomía','Matemática I','Introducción a la Administración I','Habilidades de Aprendizaje I','Ética General','Habilidades de Aprendizaje II'],
  2:['Introducción a la Macroeconomía','Matemática II','Introducción a la Administración II','Contabilidad I','Habilidades de Aprendizaje III','Inglés I'],
  3:['Microeconomía I','Matemática III','Pensamiento Estratégico','Contabilidad II','Tecnologías de la Información','Inglés II'],
  4:['Macroeconomía I','Matemática IV','Estadística I','Personas y Organizaciones','Marketing I'],
  5:['Microeconomía II','Estadística II','Gestión de Personas I','Finanzas I','Habilidades de Aprendizaje IV','Inglés III'],
  6:['Macroeconomía II','Econometría para la Gestión','Contabilidad para la Gestión','Marketing II','Habilidades Profesionales I','Habilidades Profesionales II'],
  7:['Organización Industrial','Gestión de la Innovación','Gestión de Personas II','Finanzas II','Habilidades Profesionales III'],
  8:['Gestión de Operaciones','Estrategia','Gestión de Personas III','Evaluación de Proyectos'],
  9:['Emprendimiento','Juego de Negocios','Consultoría','Ética en los Negocios y en la Economía'],
  10:['Taller de Titulación','Habilidades Profesionales IV'],
};

// Ingeniería Comercial mención Economía: https://admision.uahurtado.cl/wp-content/uploads/2023/03/Ingenieria-Comercial-mencion-Economia-y-Administracion.pdf
MALLAS_UAH_EXTRA['UAH-INGENIERIA-COMERCIAL-ECO']={
  1:['Introducción a la Microeconomía','Matemática I','Introducción a la Administración I','Habilidades de Aprendizaje I','Ética General','Habilidades de Aprendizaje II'],
  2:['Introducción a la Macroeconomía','Matemática II','Introducción a la Administración II','Contabilidad I','Habilidades de Aprendizaje III','Inglés I'],
  3:['Microeconomía I','Matemática III','Pensamiento Estratégico','Contabilidad II','Tecnologías de la Información','Inglés II'],
  4:['Macroeconomía I','Matemática IV','Estadística I','Personas y Organizaciones','Marketing I'],
  5:['Microeconomía II','Matemáticas para la Economía','Estadística II','Finanzas I','Habilidades de Aprendizaje IV','Inglés III'],
  6:['Macroeconomía II','Microeconomía III','Econometría','Finanzas Públicas','Habilidades Profesionales I','Habilidades Profesionales II'],
  7:['Organización Industrial','Macroeconomía III','Microeconometría','Finanzas II','Habilidades Profesionales III'],
  8:['Teoría de Juegos','Macroeconometría','Economía Internacional','Evaluación de Proyectos'],
  9:['Regulación y Competencia','Política Económica','Desarrollo Económico','Ética en los Negocios y en la Economía'],
  10:['Taller de Titulación','Habilidades Profesionales IV'],
};
