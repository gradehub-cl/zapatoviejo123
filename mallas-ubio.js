// Mallas curriculares UBB, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad del Bío-Bío.
//
// Salen de «Asignaturas» en cada ficha de ubiobio.cl/admision (2027-01-02).
// Ingeniería Civil no está acá: sus dos planes van en src/data/carreras.js.
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-ubio.md.
var MALLAS_UBIO_EXTRA={};

// Pedagogía en Educación Especial con mención en Dificultades Específicas del Aprendizaje: https://www.ubiobio.cl/admision/Todas_las_Carreras/46/Pedagogia_en_Educacion_Especial_con_mencion_en_Dificultades_Especificas_del_Aprendizaje/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-EDUCACION-ESPECIAL-DIFICULTADES-ESPECIFICAS-APRENDIZAJE']={
  1:['Sociología Educacional con Enfoque de Género','Filosofía Educacional','Psicología Educacional','Políticas de Inclusión y Enfoque de Derecho','Competencias Comunicativas','Inglés Comunicacional I','Práctica I: Exploración del Sistema Educativo'],
  2:['Sociedad, Cultura y Educación','Tecnologías para el Aprendizaje','Bases Neurobiológicas y Neurociencias','Diversidad Educativa I','Inglés Comunicacional II','Práctica II: Diversidad y Contextos Educativos'],
  3:['Currículum Educacional','Cognición y Lenguaje','Diversidad Educativa II','Atención Temprana y Psicomotricidad','Inglés Comunicacional III','Práctica III: Diversidad y Educación Especial'],
  4:['Didáctica General','Tecnologías para la Inclusión','Trayectorias Evolutivas Diversas','Diversificación Curricular','Psicología del Desarrollo Socioemocional','Inglés Comunicacional IV','Práctica IV: Diversidad y Desarrollo Socioemocional'],
  5:['Evaluación para el Aprendizaje','Bases Curriculares de Ciencias Naturales','Bases Curriculares de Historia, Geografía y Ciencias Sociales','Bases Curriculares de la Matemática','Bases Curriculares de Lenguaje y Comunicación','Práctica V: Diseño y Apoyos Curriculares Inclusivos'],
  6:['Gestión del Trabajo Colaborativo Interdisciplinario','Familia y Comunidad','Evaluación de las Funciones Cognitivas','Evaluación de las Habilidades Matemáticas','Evaluación de las Habilidades de Lectura y Escritura'],
  7:['Investigación Educacional','Gestión Educacional y Liderazgo Escolar','Intervención Psicopedagógica para el Desarrollo de Funciones Cognitivas','Intervención Psicopedagógica para el Aprendizaje Matemático','Intervención Psicopedagógica para el Aprendizaje de la Lectura y Escritura','Práctica VI: Evaluación Psicopedagógica'],
  8:['Proyecto de Grado','Orientación Educación y Convivencia Escolar','Ética y Autocuidado Profesional','Intervención Psicopedagógica para las Dificultades Atencionales y Conductuales','Intervención Psicopedagógica para las Dificultades del Espectro Autista','Práctica VII: Intervención Psicopedagógica'],
  9:['Actividad de Titulación I','Práctica Profesional I'],
  10:['Actividad de Titulación II','Práctica Profesional II'],
};

// Pedagogía en Educación General Básica: https://www.ubiobio.cl/admision/Todas_las_Carreras/30/Pedagogia_en_Educacion_General_Basica_con_mencion_en_Lenguaje_y_Comunicacion_o_Educacion_Matematica/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-EDUCACION-GENERAL-BASICA']={
  1:['Currículum Educacional','Filosofía Educacional','Sociología Educacional con Enfoque de Género','Ideas Fundamentales de las Ciencias I: Ciencias de la Vida','Procesos Históricos de Chile y el Mundo','Psicología Educacional','Competencias Comunicativas'],
  2:['Didáctica General','Sociedad Cultura y Educación','Ideas Fundamentales de las Ciencias II: Ciencias de la Tierra','Nociones del Conocimiento Geográfico','Neurociencia y Aprendizaje','Taller Familia, Escuela y Comunidad'],
  3:['Evaluación para el Aprendizaje','Lectura y Escritura Inicial','Sistemas Numéricos y Álgebra Escolar','Ideas Fundamentales de las Ciencias III: Físicas y Químicas','Ciudadanía, Diversidad e Interculturalidad','Expresiones Artísticas y su Didáctica'],
  4:['Tecnologías para el Aprendizaje','Competencia Gramatical y Textual','Medición y Geometría Escolar','Didáctica de las Ciencias Naturales en Educación Básica','Didáctica de las Ciencias Sociales en Educación Básica','Taller de Práctica en Educación Básica I'],
  5:['Recursos Multimedia en Educación','Literatura Infantil y Juvenil','Estadística Escolar','Educación Tecnológica y su Didáctica','Educación Física, Salud y su Didáctica','Inglés Comunicacional I'],
  6:['Gestión Educacional y Liderazgo Escolar','Didáctica del Lenguaje y Comunicación','Didáctica de la Matemática','Educación en Contextos Multiculturales','Taller de Práctica en Educación Básica II','Inglés Comunicacional II'],
  7:['Inclusión y Necesidades Educativas Especiales','Investigación Educacional','Profesión Docente','Inglés Comunicacional III'],
  8:['Orientación Educacional y Convivencia Escolar','Proyecto de Grado','Taller de Práctica en Educación Básica III','Inglés Comunicacional IV'],
  9:['Actividad de Titulación I','Práctica de Mención'],
  10:['Actividad de Titulación II','Práctica Profesional'],
};

// Pedagogía en Ciencias Naturales: https://www.ubiobio.cl/admision/Todas_las_Carreras/28/Pedagogia_en_Ciencias_Naturales_mencion_Biologia_o_Fisica_o_Quimica/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-CIENCIAS-NATURALES']={
  1:['Matemática I','Estructura Química de la Materia','Origen y Evolución Celular','Tecnologías para el Aprendizaje','Competencias Comunicativas','Inglés Comunicacional I'],
  2:['Matemática II','Reactividad Química de la Materia','Sistemas Corporales','Sociología Educacional con Enfoque de Género','Filosofía Educacional','Inglés Comunicacional II'],
  3:['Mecánica Newtoniana','Química del Carbono y sus Derivados','Ecología, Medio Ambiente y Sustentabilidad','Sociedad, Cultura y Educación','Psicología Educacional','Inglés Comunicacional III'],
  4:['Mecánica y Electromagnetismo','Energía Biomolecular','Epistemología de las Ciencias','Currículum Educacional','Inglés Comunicacional IV','Práctica: Aproximación y Ambientes de Aprendizaje'],
  5:['Fenómenos Ondulatorios y Ópticos','Genética y Evolución','Entorno Físico y Cosmología','Didáctica de las Ciencias Naturales I','Didáctica General','Práctica: Cuerpo Humano y Salud para la Educación'],
  6:['Termodinámica','Reproducción y Sexualidad','Gestión Educacional y Liderazgo Escolar','Evaluación para el Aprendizaje','Orientación Educacional y Convivencia Escolar','Práctica: Indagación Científica en Contextos Naturales'],
  7:['Didáctica de las Ciencias Naturales II','Investigación Educacional','Inclusión y Necesidades Educativas Especiales','Práctica: Trabajo Colaborativo en el Aula'],
  8:['Didáctica: Educación Científica de las Ciencias Naturales','Recursos Didácticos y Evaluativos','Proyecto de Grado','Práctica de Mención'],
  9:['Actividad de Titulación I','Práctica Profesional'],
  10:['Actividad de Titulación II'],
};

// Ingeniería Civil Industrial: https://www.ubiobio.cl/admision/Todas_las_Carreras/10/Ingenieria_Civil_Industrial/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Álgebra y Trigonometría','Cálculo Diferencial','Química General','Introducción a la Ingeniería Industrial'],
  2:['Álgebra Lineal','Cálculo Integral','Física Mecánica','Software para Ingeniería Industrial','Taller de Emprendimiento'],
  3:['Cálculo Multivariable','Estadística','Electromagnetismo','Algoritmo y Programación para Ingeniería Industrial','Inglés Básico'],
  4:['Ecuaciones Diferenciales','Teoría de Sistemas','Contabilidad y Costos','Electrotecnia','Termodinámica','Inglés Intermedio','Taller de Ciencias Básicas'],
  5:['Métodos de Producción','Gestión Estratégica','Microeconomía','Mecánica de Sólidos y Fluidos','Inferencia Estadística','Inglés Avanzado'],
  6:['Modelamiento de Sistemas Informáticos','Comportamiento Organizacional','Optimización Lineal','Finanzas','Taller de Ciencias de la Ingeniería'],
  7:['Gestión de Operaciones','Gestión de Servicios','Optimización No Lineal','Evaluación de Proyectos','Gestión de Calidad','Práctica Profesional I'],
  8:['Ecometría','Gestión de la Innovación','Marketing','Taller de Sistemas Productivos'],
  9:['Legislación Laboral y Ambiental','Logística Integral','Simulación de Procesos','Formulación y Preparación de Proyectos','Taller de Proyecto de Emprendimiento','Práctica Profesional II'],
  10:['Seminario de Titulación','Inclusión al Ambiente Laboral desde la Ingeniería Industrial'],
};

// Ingeniería Civil Mecánica: https://www.ubiobio.cl/admision/Todas_las_Carreras/11/Ingenieria_Civil_Mecanica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-MECANICA']={
  1:['Fundamentos de Cálculo para Ingeniería','Álgebra para Ingeniería','Química','Introducción a la Ingeniería','Fundamentos de Programación'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Física Mecánica','Ingeniería y Sostenibilidad','Modelación Geométrica y Prototipado'],
  3:['Cálculo Multivariable','Ecuaciones Diferenciales','Electromagnetismo Aplicado','Estática','Estadística y Probabilidades','Inglés Comunicacional I'],
  4:['Termodinámica','Cálculo Numérico','Dinámica','Materiales para Ingeniería','Electrotecnia','Inglés Comunicacional II'],
  5:['Termodinámica Aplicada','Mecánica de Fluidos','Mecánica de Sólidos','Programación Aplicada','Inglés Comunicacional III'],
  6:['Transferencia de Calor','Economía','Diseño de Elementos de Máquina','Control Estadístico de Procesos','Dinámica de Sistemas Lineales','Inglés Comunicacional IV','Práctica de Inserción'],
  7:['Máquinas de Termofluidos','Sistemas de Control','Proyectos Mecánicos','Procesos de Manufactura','Gestión Industrial','Evaluación de Proyectos'],
  8:['Métodos de Optimización','Proyecto de Ingeniería','Manufactura Avanzada','Gestión del Mantenimiento','Práctica Profesional'],
  9:['Centrales de Energía','Innovación y Transferencia Tecnológica','Aprendizaje Automático'],
  10:['Habilitación Profesional'],
};

// Contador Público y Auditor – Concepción: https://www.ubiobio.cl/admision/Todas_las_Carreras/15/Contador_Publico_y_Auditor_Concepcion/
MALLAS_UBIO_EXTRA['UBIO-CONTADOR-PUBLICO-AUDITOR-CONCEPCION']={
  1:['Álgebra','Fundamentos Contables','Ofimática','Derecho Civil y Comercial','Administración General','Inglés Comunicacional I'],
  2:['Cálculo I','Procesos Contables','Herramientas para Análisis de Datos','Derecho Laboral','Ética Profesional','Inglés Comunicacional II','Taller de Producción Oral y Escrita'],
  3:['Cálculo II','Contabilidad Avanzada','Sistemas y Tecnologías para la Gestión','Código Tributario','Gestión de Recursos Humanos','Inglés Comunicacional III'],
  4:['Estadística','Microeconomía','Contabilidades Específicas','Fundamentos de Costos','Impuestos a las Ventas y Servicios','Administración Estratégica','Inglés Comunicacional IV'],
  5:['Macroeconomía','Presentación de Estados Financieros','Costos para la Toma de Decisiones','Introducción al Impuesto a la Renta','Marketing','Práctica Profesional I'],
  6:['Comercio Internacional','Finanzas de Corto Plazo','Formulación y Evaluación de Proyectos','Control Interno','Renta Avanzada','Fundamentos de Auditoría','Taller Profesional I'],
  7:['Finanzas Largo Plazo','Proyecto de Grado','Auditoría Financiera','Control de Gestión','Taller Profesional II'],
  8:['Actividad de Graduación','Práctica Profesional II'],
};

// Contador Público y Auditor – Chillán: https://www.ubiobio.cl/admision/Todas_las_Carreras/16/Contador_Publico_y_Auditor_Chillan/
MALLAS_UBIO_EXTRA['UBIO-CONTADOR-PUBLICO-AUDITOR-CHILLAN']={
  1:['Álgebra','Fundamentos Contables','Ofimática','Derecho Civil y Comercial','Administración General','Inglés Comunicacional I'],
  2:['Cálculo I','Procesos Contables','Herramientas para Análisis de Datos','Derecho Laboral','Ética Profesional','Inglés Comunicacional II','Taller de Producción Oral y Escrita'],
  3:['Cálculo II','Contabilidad Avanzada','Sistemas y Tecnologías para la Gestión','Código Tributario','Gestión de Recursos Humanos','Inglés Comunicacional III'],
  4:['Estadística','Microeconomía','Contabilidades Específicas','Fundamentos de Costos','Impuestos a las Ventas y Servicios','Administración Estratégica','Inglés Comunicacional IV'],
  5:['Macroeconomía','Presentación de Estados Financieros','Costos para la Toma de Decisiones','Introducción al Impuesto a la Renta','Marketing','Práctica Profesional I'],
  6:['Comercio Internacional','Finanzas de Corto Plazo','Formulación y Evaluación de Proyectos','Control Interno','Renta Avanzada','Fundamentos de Auditoría','Taller Profesional I'],
  7:['Finanzas Largo Plazo','Proyecto de Grado','Auditoría Financiera','Control de Gestión','Taller Profesional II'],
  8:['Actividad de Graduación','Práctica Profesional II'],
};

// Ingeniería Civil en Informática – Concepción: https://www.ubiobio.cl/admision/Todas_las_Carreras/17/Ingenieria_Civil_en_Informatica_Concepcion/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-INFORMATICA-CONCEPCION']={
  1:['Álgebra y Trigonometría','Introducción a la Ingeniería','Comunicación Oral y Escrita','Introducción a la Programación'],
  2:['Cálculo Diferencial','Química General','Estructuras Discretas para Cs. De la Comp','Programación Orientada a Objeto'],
  3:['Cálculo Integral','Álgebra Lineal','Física Newtoniana','Estructuras de Datos','Inglés I','Administración General'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales','Electromagnetismo','Modelamiento de Procesos e Información','Inglés II'],
  5:['Ondas, Óptica y Física Moderna','Sistemas Digitales','Fundamentos de Ciencias de la Computación','Teoría de Sistemas','Inglés III','Gestión Contable'],
  6:['Estadística y Probabilidades','Economía','Análisis y Diseño de Algoritmos','Base de Datos','Inglés IV','Práctica Profesional I'],
  7:['Investigación de Operaciones','Arquitectura de Computadores','Administración y Prog. De Base de Datos','Sistemas de Información','Gestión Estratégica','Gestión Presupuestaria y Financiera'],
  8:['Legislación','Sistemas Operativos','Inteligencia Artificial','Ingeniería de Software','Formulación y Evaluación de Proyectos','Práctica Profesional II'],
  9:['Anteproyecto de Título','Comunicación de Datos y Redes','Gestión de Proyectos de Software','Gestión de Recursos Humanos'],
  10:['Proyecto de Título','Seguridad Informática'],
};

// Ingeniería Civil en Informática – Chillán: https://www.ubiobio.cl/admision/Todas_las_Carreras/18/Ingenieria_Civil_en_Informatica_Chillan/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-INFORMATICA-CHILLAN']={
  1:['Álgebra y Trigonometría','Introducción a la Ingeniería','Comunicación Oral y Escrita','Introducción a la Programación'],
  2:['Cálculo Diferencial','Química General','Estructuras Discretas para Cs. De la Comp','Programación Orientada a Objeto'],
  3:['Cálculo Integral','Álgebra Lineal','Física Newtoniana','Estructuras de Datos','Inglés I','Administración General'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales','Electromagnetismo','Modelamiento de Procesos e Información','Inglés II'],
  5:['Ondas, Óptica y Física Moderna','Sistemas Digitales','Fundamentos de Ciencias de la Computación','Teoría de Sistemas','Inglés III','Gestión Contable'],
  6:['Estadística y Probabilidades','Economía','Análisis y Diseño de Algoritmos','Base de Datos','Inglés IV','Práctica Profesional I'],
  7:['Investigación de Operaciones','Arquitectura de Computadores','Administración y Prog. De Base de Datos','Sistemas de Información','Gestión Estratégica','Gestión Presupuestaria y Financiera'],
  8:['Legislación','Sistemas Operativos','Inteligencia Artificial','Ingeniería de Software','Formulación y Evaluación de Proyectos','Práctica Profesional II'],
  9:['Anteproyecto de Título','Comunicación de Datos y Redes','Gestión de Proyectos de Software','Gestión de Recursos Humanos'],
  10:['Proyecto de Título','Seguridad Informática'],
};

// Ingeniería Comercial – Concepción: https://www.ubiobio.cl/admision/Todas_las_Carreras/19/Ingenieria_Comercial_Concepcion/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-COMERCIAL-CONCEPCION']={
  1:['Administración General','Derecho Empresarial','Álgebra I','Habilidades Sociales','Contabilidad I'],
  2:['Administración Estratégica','Álgebra II','Cálculo I','Introducción a la Economía','Contabilidad II','Inglés I'],
  3:['Marketing I','Cálculo II','Microeconomía I','Costos','Inglés II'],
  4:['Marketing II','Estadística I','Macroeconomía I','Microeconomía II','Inglés para Negocios I','Inglés III'],
  5:['Gestión de Recursos Humanos I','Sistemas de Información','Estadísticas II','Macroeconomía II','Gestión Financiera de Corto Plazo','Inglés para Negocios II'],
  6:['Comportamiento Organizacional','Econometría','Economía Internacional','Mercados de Capitales','Inglés para Negocios III','Práctica Profesional I'],
  7:['Comercio Exterior','Gestión de Recursos Humanos II','Administración de la Producción','Control de Gestión','Formulación y Evaluación de Proyectos'],
  8:['Emprendimiento','Desarrollo Organizacional','Responsabilidad Social','Dirección Estratégica I','Gestión Financiera de Largo Plazo'],
  9:['Dirección Estratégica II','Práctica Profesional II'],
  10:['Habilitación Profesional','Taller Integrado'],
};

// Arquitectura: https://www.ubiobio.cl/admision/Todas_las_Carreras/1/Arquitectura/
MALLAS_UBIO_EXTRA['UBIO-ARQUITECTURA']={
  1:['Taller de Proyecto I','Representación Arquitectónica I','Edificación I','Matemáticas','Historia de la Arquitectura','Inglés Comunicacional I'],
  2:['Taller de Proyecto II','Representación Arquitectónica II','Edificación II','Estructuras I','Urbanismo I','Fundamentos de Arquitectura I','Inglés Comunicacional II'],
  3:['Taller de Proyecto III','Representación Arquitectónica III','Diseño Bioclimático I','Estructuras II','Historia de la Arquitectura II','Inglés Comunicacional III'],
  4:['Taller de Proyecto IV','Representación Arquitectónica IV','Edificación III','Estructuras III','Urbanismo II','Fundamentos de Arquitectura II','Inglés Comunicacional IV'],
  5:['Taller de Proyecto V','Representación Arquitectónica V','Edificación IV','Diseño en Madera','Historia de la Arquitectura III'],
  6:['Taller de Proyecto VI','Representación Arquitectónica VI','Gestión de Proyectos','Diseño Bioclimático II','Urbanismo III','Fundamentos de Arquitectura III'],
  7:['Taller de Proyecto VII','Patrimonio Arquitectónico y Urbano','Metodologías de la Investigación'],
  8:['Taller de Proyecto VIII','Práctica Profesional','Seminario'],
  9:['Taller de Fundamentos P.F.C'],
  10:['Proyecto Final de Carrera (PFC)'],
};

// Ingeniería Comercial – Chillán: https://www.ubiobio.cl/admision/Todas_las_Carreras/20/Ingenieria_Comercial_Chillan/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-COMERCIAL-CHILLAN']={
  1:['Administración General','Derecho Empresarial','Álgebra I','Habilidades Sociales','Contabilidad I'],
  2:['Administración Estratégica','Álgebra II','Cálculo I','Introducción a la Economía','Contabilidad II','Inglés I'],
  3:['Marketing I','Cálculo II','Microeconomía I','Costos','Inglés II'],
  4:['Marketing II','Estadística I','Macroeconomía I','Microeconomía II','Inglés para Negocios I','Inglés III'],
  5:['Gestión de Recursos Humanos I','Sistemas de Información','Estadísticas II','Macroeconomía II','Gestión Financiera de Corto Plazo','Inglés para Negocios II'],
  6:['Comportamiento Organizacional','Econometría','Economía Internacional','Mercados de Capitales','Inglés para Negocios III','Práctica Profesional I'],
  7:['Comercio Exterior','Gestión de Recursos Humanos II','Administración de la Producción','Control de Gestión','Formulación y Evaluación de Proyectos'],
  8:['Emprendimiento','Desarrollo Organizacional','Responsabilidad Social','Dirección Estratégica I','Gestión Financiera de Largo Plazo'],
  9:['Dirección Estratégica II','Práctica Profesional II'],
  10:['Habilitación Profesional','Taller Integrado'],
};

// Ingeniería de Ejecución en Computación e Informática: https://www.ubiobio.cl/admision/Todas_las_Carreras/21/Ingenieria_de_Ejecucion_en_Computacion_e_Informatica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-EJECUCION-COMPUTACION-INFORMATICA']={
  1:['Álgebra I','Nociones de Computación e Informática','Algoritmos y Bases de la Programación','Introducción a la Ingeniería','Comunicación y Argumentación'],
  2:['Álgebra II','Cálculo I','Algoritmos y Programación','Est. Discretas para Cs. De la Computación'],
  3:['Estadística y Probabilidades','Cálculo II','Estructura de Datos','Administración General','Economía'],
  4:['Arquitectura de Computadores','Paradigmas de la Programación','Análisis de Algoritmo y Teoría de Autómatas','Inglés I','Práctica Profesional I'],
  5:['Metodología de Desarrollo','Base de Datos','Sistemas de Información','Sistemas Financieros y Contables','Inglés II'],
  6:['Inteligencia Artificial','Sistemas Operativos','Ingeniería de Software','Formulación y Evaluación de Proyectos','Inglés III'],
  7:['Comunicación de Datos y Redes','Taller de Desarrollo','Gestión Empresarial','Inglés IV','Práctica Profesional II'],
  8:['Proyecto Final de Carrera'],
};

// Enfermería: https://www.ubiobio.cl/admision/Todas_las_Carreras/22/Enfermeria/
MALLAS_UBIO_EXTRA['UBIO-ENFERMERIA']={
  1:['Introducción a la Enfermería y Salud Pública','Primeros Auxilios Básicos','Bases Bioquímicas para el Cuidado en Enfermería','Bases Biológicas para el Cuidado en Enfermería','Bases Anatómicas para el Cuidado en Enfermería'],
  2:['Fundamentos Teóricos para el Cuidado en Enfermería I','Cuidado Terapéutico en Enfermería','Fisiología para el Cuidado en Enfermería','Fundamentos Psicosociales en Enfermería I','Microbiología y Parasitología para el Cuidado en Enfermería'],
  3:['Fundamentos Teóricos para el Cuidado en Enfermería II','Enfermería Gerontológica','Fisiopatología para el Cuidado en Enfermería','Fundamentos Psicosociales en Enfermería II','Farmacología para el Cuidado en Enfermería','Inglés I'],
  4:['Salud Familiar y Comunitaria en Enfermería','Cuidados de Enfermería del Adulto en Comunidad','Bioética y Aspectos Legales en Enfermería','Educación para la Salud en Enfermería I','Inglés II'],
  5:['Cuidados de Enfermería del Adulto Hospitalizado','Epidemiología en Salud y Enfermería','Inducción a la Gestión en Enfermería','Metodología de la Investigación en Enfermería I','Inglés III'],
  6:['Cuidados de Enfermería en Infancia y Adolescencia I','Educación para la Salud en Enfermería II','Gestión de Recursos Humanos en Enfermería','Metodología de la Investigación en Enfermería II'],
  7:['Cuidados de Enfermería en Infancia y Adolescencia II','Estudio de Situaciones de Salud','Educación Permanente en Salud','Gestión por Procesos en Enfermería','Diseño de Proyectos de Investigación en Enfermería'],
  8:['Cuidados de Enfermería en Personas con Dependencia','Cuidados de Enfermería en Urgencia y Emergencia','Planificación en Organizaciones de Salud','Investigación Aplicada a la Ciencia de Enfermería'],
  9:['Práctica Integrada de Competencias Profesionales I'],
  10:['Práctica Integrada de Competencias Profesionales II'],
};

// Fonoaudiología: https://www.ubiobio.cl/admision/Todas_las_Carreras/23/Fonoaudiologia/
MALLAS_UBIO_EXTRA['UBIO-FONOAUDIOLOGIA']={
  1:['Fonoaudiología Integral y Bioética L','Bases Fisiológicas para Fonoaudiología','Bases Anatómicas para Fonoaudiología','Bases Biológicas para Fonoaudiología','Inglés Comunicacional I'],
  2:['Fonoaudiología Integral y Bioética Ll','Fisiopatología Aplicada','Lingüística Aplicada','Psicología del Desarrollo','Física Acústica Aplicada','Inglés Comunicacional II'],
  3:['Gestión y Administración en Fonoaudiología','Neurología Clínica','Niveles del Lenguaje I','Neuropsicología','Inglés Comunicacional III'],
  4:['Salud Pública','Fonoestomatología','Niveles del Lenguaje II','Neuropsicología Cognitiva del Lenguaje','Sistemas y Trastornos Audiovestibulares','Bases Musicales','Inglés Comunicacional IV'],
  5:['Epidemiología','Evaluación y Trastornos del Habla y Deglución I','Evaluación y Trastornos del Lenguaje y Cognición I','Evaluación y Trastornos de la Voz I','Evaluación y Trastornos Auditivos'],
  6:['Metodología de la Investigación en Fonoaudiología','Evaluación y Trastornos del Habla y Deglución II','Evaluación y Trastornos del Lenguaje y Cognición II','Evaluación y Trastornos de la Voz II','Evaluación y Trastornos Neurootológicos','Práctica de Evaluación y Diagnóstico'],
  7:['Diseño de Proyecto de Investigación en Fonoaudiología','Intervención en Habla y Deglución I','Intervención en Lenguaje y Cognición I','Intervención en Trastornos de la Voz','Intervención Auditiva I'],
  8:['Actividad de Graduación','Intervención en Habla y Deglución II','Intervención en Lenguaje y Cognición II','Intervención en Voz Profesional','Intervención Auditiva II','Práctica de Intervención Fonoaudiológica'],
  9:['Internado Profesional I'],
  10:['Internado Profesional Ll','Asignaturas Integradoras'],
};

// Ingeniería en Alimentos: https://www.ubiobio.cl/admision/Todas_las_Carreras/24/Ingenieria_en_Alimentos/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-ALIMENTOS']={
  1:['Introducción a la Matemática','Química General','Introducción a la Ingeniería en Alimentos','Habilidades de Comunicación Oral y Escrita'],
  2:['Álgebra y Conceptos de Álgebra Lineal','Biología Celular','Química de los Alimentos','Cálculo I','Inglés Comunicacional I'],
  3:['Física I','Química Analítica e Instrumental','Bioquímica de Alimentos','Cálculo II','Inglés Comunicacional II'],
  4:['Física II','Microbiología de Alimentos I','Análisis Físico Químico de Alimentos','Ecuaciones Diferenciales','Termodinámica','Inglés Comunicacionall III','Herramientas Computacionales para la Industria Alimenticia'],
  5:['Administración General','Microbiología de Alimentos II','Fenómenos de Transporte I','Termodinámica de Alimentos','Inglés Comunicacionall IV','Análisis de Datos para Ingeniería en Alimentos'],
  6:['Legislación y Ética Profesional','Economía y Empresa','Taller Integrado de Análisis de Alimentos','Fenómenos de Transporte II','Operaciones Unitarias I','Práctica Profesional I','Evaluación Sensorial'],
  7:['Gestión de la Industria Alimentaria','Ingeniería en Bioprocesos','Simulación y Optimización de Procesos','Operaciones Unitarias II','Operaciones Unitarias III','Gestión de Calidad'],
  8:['Taller Integrador de Innovación en la Industria Alimentaria','Gestión de Residuos','Envases','Dinámica y Control de Procesos','Ingeniería de Procesos de Cereales y Granos','Práctica Profesional II'],
  9:['Introducción al Proyecto de Título','Ingeniería de Procesos de Productos Marinos','Ingeniería de Procesos de Productos Pecuarios','Ingeniería de Procesos de Frutas y Hortalizas'],
  10:['Proyecto de Título','Taller de Emprendimiento'],
};

// Nutrición y Dietética: https://www.ubiobio.cl/admision/Todas_las_Carreras/25/Nutricion_y_Dietetica/
MALLAS_UBIO_EXTRA['UBIO-NUTRICION-DIETETICA']={
  1:['Biología','Química General y Orgánica','Morfología','Los Alimentos en la Nutrición Humana','Inglés Comunicacional I'],
  2:['Matemática','Bioquímica Nutricional','Fisiología Humana','Técnicas Dietéticas','Inglés Comunicacional II','Taller Integrador de Alimentación Saludable'],
  3:['Microbiología y Parasitología','Metabolismo y Nutrición','Salud Pública','Evaluación Estado Nutricional','Inglés Comunicacional III'],
  4:['Higiene Ambiental y Control Sanitario de Alimentos','Bioestadística en Nutrición y Salud','Psicología en Salud y Alimentación','Dietética','Inglés Comunicacional IV','Taller Integrador de Intervención Alimentario Nutricional en el Ciclo Vital'],
  5:['Nutrición en el Procesamiento Tecnológico de Alimentos','Administración en Salud y Alimentación','Fisiopatología y Farmacología en la Nutrición','Alimentación y Nutrición en la Actividad Física','Inglés Técnico'],
  6:['Gestión de Servicios de Alimentación y Nutrición','Bioética en Nutrición y Salud Pública','Dietoterapia Adulto y Adulto Mayor','Comunicación y Educación en Alimentación y Nutrición','Taller Integrador de Alimentación Colectiva'],
  7:['Epidemiología Nutricional','Metodología de la Investigación en Alimentación y Nutrición','Dietoterapia Materno Infantil','Alimentación y Nutrición Comunitaria'],
  8:['Alimentación Colectiva y Gastronomía','Investigación Aplicada a la Ciencia de la Nutrición','Avances en Alimentación y Nutrición','Taller Integrador de Nutrición Clínica'],
  9:['Práctica Profesional de Alimentación Colectiva','Formulación y Evaluación de Proyectos'],
  10:['Práctica Profesional de Nutrición Comunitaria','Práctica Profesional de Nutrición Clínica'],
};

// Pedagogía en Educación Matemática: https://www.ubiobio.cl/admision/Todas_las_Carreras/26/Pedagogia_en_Educacion_Matematica/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-EDUCACION-MATEMATICA']={
  1:['Geometría Plana','Álgebra Elemental','Taller de Integración en Resolución de Problemas','Psicología Educacional','Tecnologías para el Aprendizaje','Competencias Comunicativas','Inglés Comunicacional I'],
  2:['Geometría del Espacio','Álgebra y Trigonometría','Didáctica Fundamental de la Matemática','Sociología Educacional con Enfoque de Género','Filosofía Educacional','Inglés Comunicacional II'],
  3:['Geometría Analítica','Cálculo Diferencial','Aritmética','Didáctica de los Sistemas Numéricos','Sociedad, Cultura y Educación','Inglés Comunicacional III'],
  4:['Didáctica de la Geometría','Cálculo Integral','Álgebra Lineal','Curiculum Educacional','Inglés Comunicacional IV','Aproximación al Sistema Escolar'],
  5:['Estadísticas y Probabilidades','Cálculo en Varias Variables','Razonamiento en Matemática','Errores y Obstáculos del Aprendizaje en Matemática','Didáctica General','Ambientes de Aprendizaje'],
  6:['Inferencia Estadística','Estructuras Algebraicas','Didáctica del Álgebra y de las Funciones','Evaluación para el Aprendizaje','Gestión Educacional y Liderazgo Escolar','Trabajo Colaborativo en Aula'],
  7:['Didáctica de la Estadística','Ecuaciones Diferenciales','Historia y Epistemología de la Matemática','Tecnología y Enseñanza de la Matemática','Investigación Educacional','Investigación en Aula'],
  8:['Laboratorio de la Didáctica Matemática','Proyecto de Grado','Orientación Educacional y Convivencia Escolar','Inclusión Educacional y Necesidades Especiales','Práctica Pedagógica'],
  9:['Actividad de Titulación I','Práctica Profesional'],
  10:['Actividad de Titulación II'],
};

// Pedagogía en Castellano y Comunicación: https://www.ubiobio.cl/admision/Todas_las_Carreras/27/Pedagogia_en_Castellano_y_Comunicacion/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-CASTELLANO-COMUNICACION']={
  1:['Sociología Educacional con Enfoque de Género','Filosofía Educacional','Lenguaje y Oralidad','Clásicos de la Literatura Universal','Comentario del Texto Literario','Comunicación y Educación','Competencias Comunicativas'],
  2:['Sociedad, Cultura y Educación','Psicología Educacional','Morfología del Español','Clásicos de la Literatura Española','Literatura Europea Contemporánea','Medios y Tecnologías de Comunicación','Tecnologías para el Aprendizaje'],
  3:['Currículum Educacional','Sintaxis del Español','Español de América','Procesos de la Literatura Colonial','Técnicas de Comunicación Social','Inglés Comunicacional I'],
  4:['Didáctica General','Morfosintaxis y Aprendizaje','Lengua, Cultura y Sociedad','Teoría Literaria Crítica','Comunicación Multimodal','Aproximación al Sistema Escolar en Lengua Materna','Inglés Comunicacional II'],
  5:['Evaluación para el Aprendizaje','Lingüística Textual','Literatura Española Contemporánea','Lírica Hispanoamericana','Semiótica de la Comunicación','Ambientes de Aprendizaje en Lengua Materna','Inglés Comunicacional III'],
  6:['Tipologías Discursivas','Teatro Chileno: Textos y Contextos','Narrativa Hispanoamericana Contemporánea','Comunicación y Aprendizaje','Teatro, Aula y Aprendizaje','Práctica Colaborativa en Lengua Materna','Inglés Comunicacional IV'],
  7:['Investigación Educacional','Comprensión y Producción Textual','Literatura y Aprendizaje','Literatura Infantil y Juvenil','Gestión Educacional y Liderazgo Escolar','Orientación Educacional y Convivencia Escolar','Práctica de Investigación/Acción en Lengua Materna'],
  8:['Proyecto de Grado','Inclusión y Necesidades Educativas Especiales','Narrativa Chilena Contemporánea','Comprensión, Producción de Textos y Aprendizaje','Literatura Infantil, Juvenil y Aprendizaje','Didáctica y Evaluación de la Lengua Materna','Práctica de Lengua Materna'],
  9:['Actividad de Titulación I','Práctica Profesional'],
  10:['Actividad de Titulación II','Taller de Lengua Materna'],
};

// Pedagogía en Educación Física: https://www.ubiobio.cl/admision/Todas_las_Carreras/29/Pedagogia_en_Educacion_Fisica/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-EDUCACION-FISICA']={
  1:['Desarrollo y Aprendizaje Motor','Pedagogía del Juego y la Creatividad','Anatomía Aplicada a la Educación Física','Filosofía Educacional','Sociología Educacional con Enfoque de Género','Tecnologías para el Aprendizaje','Competencias Comunicativas'],
  2:['Gimnasia Formativa y su Didáctica','Fundamentos Metodológicos del Ejercicio Físico','Procesos Adaptativos del Ejercicio Físico-Deportivo','Iniciación Científica en Educación Física','Sociedad, Cultura y Educación','Psicología Educacional'],
  3:['Aptitud Física y Salud','Currículum de la Educación Física','Biomecánica del Ejercicio Físico y Deportivo','Inclusión y Necesidades Educativas Especiales','Currículum Educacional','Aproximación al Contexto Escolar en Educación Física'],
  4:['Didáctica de la Educación Física','Actividades Acuáticas y su Didáctica','Análisis Funcional del Ejercicio Físico','Primeros Auxilios','Didáctica General','Inglés Comunicacional I','Aproximación Ambientes de Aprendizaje en Educación Física'],
  5:['Teoría y Metodología del Entrenamiento Deportivo','Básquetbol y su Didáctica','Actividad Física y Envejecimiento','Gestión Educacional y Liderazgo Escolar','Evaluación para el Aprendizaje','Inglés Comunicacional II','Práctica Educació Pre-Escolar y Básica'],
  6:['Cineantropometría','Artes Marciales y Deporte de Combate','Atletismo y su Didáctica','Gestión y Proyectos Deportivos','Voleibol y su Didáctica','Inglés Comunicacional III','Práctica en Actividad Física y Deporte'],
  7:['Gimnasia Artística, Rítmica y su Didáctica','Atividad Física Adaptada','Animación Sociocultural','Investigación Educacional','Orientación Educacional y Convivencia Escolar','Inglés Comunicacional IV','Práctica en Actividad Física Comunitaria'],
  8:['Educación Física, Cultura y Sociedad','Actividad Física y Calidad de Vida','Fútbol y su Didáctica','Folclore y su Didáctica','Proyecto de Grado','Aprendizaje en el Medio Natural','Práctica en Actividad Física y Salud'],
  9:['Actividad de Titulación I','Práctica Pedagógica'],
  10:['Actividad de Titulación II','Práctica Profesional'],
};

// Ingeniería en Construcción: https://www.ubiobio.cl/admision/Todas_las_Carreras/2/Ingenieria_en_Construccion/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CONSTRUCCION']={
  1:['Taller de Ingeniería en Construcción','Taller Comunicacional y TIC','Álgebra y Trigonometría','Cálculo Diferencial','Química de los Materiales','Taller de Dibujo Técnico'],
  2:['Taller de Construcción I','Inglés I para Ingenieros Constructores','Física I','Cálculo Integral','Materiales de Construcción','Economía'],
  3:['Taller de Construcción II','Inglés II para Ingenieros Constructores','Física II','Estadística','Mecánica de Suelos','Topografía I','Formación Práctica: Marco Normativo de la Construcción'],
  4:['Taller Integrador de Sistemas Constructivos','Máquinas y Equipos','Termofísica y Acústica','Mecánica de Fluidos','Estática','Contabilidad y Costos','Topografía II'],
  5:['Taller Integrador de Cubicaciones y APU','Tecnología del Hormigón y Morteros','Física de la Construcción','Instalaciones Sanitarias y Gas','Resistencia de los Materiales','Suelos y Fundaciones','Formación Práctica: Personas y Equipo de Trabajo'],
  6:['Taller Integrador de Programación de Proyectos','Legislación y Normativas de la Construcción','Estructuras y Sistemas de Construcción en Madera','Estructuras en Hormigón Armado y Albañilería Confinada','Estructuras y Sistemas Constructivos en Acero','Obras Viales'],
  7:['Taller Integrador de Estudio de Propuesta y Análisis del Entorno','Instalaciones Eléctricas','Pavimentos y Obras de Infraestructura Vial','Instalaciones de Acondicionamiento Ambiental','Construcción Sismo Resistente','Proyecto de Investigación','Formación Práctica: Análisis Crítico en Innovación'],
  8:['Taller Integrador de Administración de Proyectos','Decisiones Empresariales','Gestión Ambiental','Gestión de Calidad','Gestión de Seguridad','Seminario Aplicado'],
  9:['Taller Integrador de Empresas','Ética y Responsabilidad Social','TIC Aplicadas a la Construcción'],
  10:['Habilitación Profesional'],
};

// Pedagogía en Historia y Geografía: https://www.ubiobio.cl/admision/Todas_las_Carreras/32/Pedagogia_en_Historia_y_Geografia/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-HISTORIA-GEOGRAFIA']={
  1:['Introducción a la Geografía','Historiografía','Técnicas en Geografía','Primeras Civilizaciones','Filosofía Educacional','Sociología de la Educación con Enfoque de Género','Competencias Comunicativas'],
  2:['Geografía Humana','Pueblos Originarios de América y Chile','Geosistemas Naturales I','Historia Clásica','Tecnologías para el Aprendizaje','Sociedad, Cultura y Educación','Psicología Educacional'],
  3:['Economía y Desarrollo Sustentable','Historia de América Colonial','Geosistemas Naturales II','Historia Medieval','Currículum Educacional','Inglés Comunicacional I'],
  4:['Riesgos y Desastres Naturales','Historia de Chile Colonial','Geografía Regional','Historia Moderna','Didáctica General','Aproximación al Sistema Escolar','Inglés Comunicacional II'],
  5:['Historia de Chile del Siglo XIX','Historia de América del Siglo XIX','Geografía Regional de Amércia','Historia Mundial Siglo XIX','Evaluación para el Aprendizaje','Ambientes de Aprendizaje','Inglés Comunicacional III'],
  6:['Historia de Chile Actual','Historia de América Contemporánea','Sistema Natural Chileno','Historia Mundial Contemporánea','Gestión Educacional y Liderazgo Escolar','Trabajo Colaborativo en Aula','Inglés Comunicacional IV'],
  7:['Memoria Histórica y Ciudadanía','Problemáticas Sociales de América y Chile Contemporáneo','Sistema Humano Chileno','Historia Regional','Investigación Educacional','Orientación Educacional y Convivencia Escolar','Práctica de Investigación en Aula'],
  8:['Didáctica de la Historia','Metodología de la Investigación Disciplinar','Didáctica de la Geografía','Ciudadanía y su Enseñanza','Proyecto del Grado','Inclusión y Necesidades Educativas Especiales','Práctica Pedagógica'],
  9:['Actividad de Titulación I','Práctica Profesional'],
  10:['Actividad de Titulación II'],
};

// Pedagogía en Inglés: https://www.ubiobio.cl/admision/Todas_las_Carreras/33/Pedagogia_en_Ingles/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-INGLES']={
  1:['Sociología Educacional con Enfoque de Género','Filosofía Educacional','Introducción a la Fonética','Idioma Inglés Pre-Intermedio I','Gramática Descriptiva I','Competencias Comunicativas'],
  2:['Psicología Educacional','Sociedad, Cultura y Educación','Fonética y Procesos Fonológicos','Idioma Inglés Pre-Intermedio II','Gramática Descriptiva II','Tecnologías para el Aprendizaje'],
  3:['Gestión Educacional y Liderazgo Escolar','Cultura y Civilización Anglosajona I','Fonética y Fonología Funcional I','Idioma Inglés Intermedio I','Gramática Sistémico-Funcional I','Aproximación a la Didáctica de la Especialidad','Aproximación al Sistema Escolar'],
  4:['Currículum Educacional','Cultura y Civilización Anglosajona II','Fonética y Fonología Funcional II','Idioma Inglés Intermedio II','Gramática Sistémico-Funcional II','Didáctica Inicial de Habilidades Receptivas','Ambiente de Aprendizaje del Idioma Inglés'],
  5:['Didáctica General','Progresión de Habilidades Integrales','Lingüística General','Idioma Inglés Post-Intermedio I','Escritura Académica','Didáctica Intermedia de Habilidades Productivas','Práctica de Reflexión Acción en el Aula'],
  6:['Lingüística Aplicada','Idioma Inglés Post-Intermedio II','Literatura e Interpretación Literaria I','Metodología de la Enseñanza de Habilidades Integradas I','Práctica de Trabajo Colaborativo en Aula'],
  7:['Investigación Educacional','Evaluación para el Aprendizaje','Inclusión y Necesidades Educativas Especiales','Idioma Inglés Avanzado I','Literatura e Interpretación Literaria II','Metodología de la Enseñanza de Habilidades Integradas II','Práctica de Investigación en Aula'],
  8:['Proyecto de Grado','Orientación Educacional y Convivencia Escolar','Idioma Inglés Avanzado II','Práctica Pedagógica'],
  9:['Actividad de Titulación I','Práctica Profesional'],
  10:['Actividad de Titulación II'],
};

// Psicología: https://www.ubiobio.cl/admision/Todas_las_Carreras/34/Psicologia/
MALLAS_UBIO_EXTRA['UBIO-PSICOLOGIA']={
  1:['Historia y Fundamentos de la Psicología','Psicobiología','Taller de Desarrollo Personal I','Psicología del Desarrollo I','Socioantropología','Procesos Psicológicos'],
  2:['Epistemología','Neuropsicología','Taller de Desarrollo Personal II','Teorías y Sistemas Psicológicos'],
  3:['Ética Profesional','Psicoestadística','Psicología de la Personalidad','Psicología Social I','Psicología del Desarrollo II','Inglés Comunicacional'],
  4:['Evaluación de Procesos Socioafectivos','Evaluación de Procesos Cognitivos','Psicología de la Familia','Psicología Social II','Psicología Clínica','Inglés Comunicacional II'],
  5:['Metodología de la Investigación Cualitativa','Psicología Educacional I','Psicología Organizacional I','Fundamentos de la Intervención Psicosocial','Psicopatología I','Inglés Comunicacional III'],
  6:['Metodología de la Investigación Cuantitativa','Psicología Educacional II Prepráctica','Psicología Organizacional II Prepráctica','Psicología Comunitaria I','Psicopatología II','Inglés Comunicacional IV'],
  7:['Actividad de Investigación I','Psicología Educacional III','Psicología Organizacional III','Psicología Comunitaria II Prepráctica','Psicoterapia'],
  8:['Actividad de Investigación II','Integración Clínica Prepráctica','Psicoterapia de Grupo'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Ingeniería en Recursos Naturales: https://www.ubiobio.cl/admision/Todas_las_Carreras/37/Ingenieria_en_Recursos_Naturales/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-RECURSOS-NATURALES']={
  1:['Introducción al Cálculo y Álgebra','Economía General','Introducción a la Ingeniería en Recursos Naturales','Química General I','Biología General','Derechos Humanos'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Innovación y Emprendimiento en la Gestión de Recursos Naturales','Química General II','Aplicaciones Biológicas a los Recursos Naturales','Inglés Comunicacional I'],
  3:['Cálculo Multivariable','Ecuaciones Diferenciales','Física I','Bío-Orgánica','Reconocimiento y Uso de Recursos Faunísticos','Programación Computacional'],
  4:['Estadística I','Simulación y Optimización Aplicada a los Recursos Naturales','Física II','Química Ambiental','Reconocimiento y Uso de Recursos Vegetales','Fundamentos de los Procesos Industriales'],
  5:['Estadística II','Economía Ambiental','Climatología Aplicada a la Ingeniería y Medioambiente','Hidrología','Introducción a Sistemas de Información Geográfica','Microbiología Ambiental y Tratamiento de Residuos Industriales','Inglés Comunicacional II'],
  6:['Administración de los Recursos Naturales','Ecología y Manejo Sustentable de los Recursos Naturales','Geomorfología y Suelos','Evaluación de Impacto Ambiental','Producción Sustentable I','Taller Integrado','Inglés Comunicacional III'],
  7:['Planificación Estratégica de los Recursos Naturales','Ordenamiento y Gestión Territorial','Métodos Multicriterios para la Toma de Decisiones','Energías Renovables I','Producción Sustentable II','Inglés Comunicacional IV'],
  8:['Metodología de la Investigación','Planificación Integrada de los Recursos Naturales','Modelamiento Espacial de Información Ambiental','Energías Renovables II','Análisis de Ciclo de Vida de Productos y Servicios','Práctica Profesional'],
  9:['Actividad de Titulación I'],
  10:['Actividad de Titulación II'],
};

// Ingeniería Estadística: https://www.ubiobio.cl/admision/Todas_las_Carreras/38/Ingenieria_Estadistica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-ESTADISTICA']={
  1:['Cálculo Diferencial','Álgebra y Trigonometría','Introducción a la Ingeniería Estadística','Computación Estadística I'],
  2:['Cálculo Integral','Álgebra Lineal','Cálculo de Probabilidades','Computación Estadística II','Expresión Oral y Escrita'],
  3:['Cálculo Multivariable','Física','Variables Aleatorias y Modelos de Probabilidad','Inferencia Estadística I','Análisis Exploratorio de Datos','Inglés Comunicacional I'],
  4:['Métodos Numéricos','Ecuaciones Diferenciales Ordinarias','Modelos Lineales','Inferencia Estadística II','Computación Estadística III','Inglés Comunicacional II'],
  5:['Cálculo Vectorial','Análisis de Regresión','Probabilidades a Nivel Intermedio','Métodos No Paramétricos','Inglés Comunicacional III'],
  6:['Optimización Lineal','Técnicas de Muestreo','Métodos Multivariados','Simulación Estadística','Base de Datos','Inglés Comunicacional IV'],
  7:['Economía General I','Diseño de Experimentos','Series de Tiempo','Procesos Estocásticos','Minería de Datos','Derechos Humanos (Fioi)'],
  8:['Economía General II','Métodos Estadísticos para Economía y Ciencias Sociales','Estadística Bayesiana','Metodología de la Investigación'],
  9:['Ingeniería Económica','Práctica Profesional','Anteproyecto de Título'],
  10:['Evaluación de Proyectos','Proyecto de Título'],
};

// Bachillerato en Ciencias – Concepción: https://www.ubiobio.cl/admision/Todas_las_Carreras/39/Bachillerato_en_Ciencias_Concepcion/
MALLAS_UBIO_EXTRA['UBIO-BACHILLERATO-CIENCIAS-CONCEPCION']={
  1:['Introducción a la Matemática','Introducción a la Química','Introducción a la Física','Introducción a la Biología'],
  2:['Álgebra y Trigonometría','Química'],
  4:['Monografía'],
};

// Diseño Gráfico: https://www.ubiobio.cl/admision/Todas_las_Carreras/3/Diseno_Grafico/
MALLAS_UBIO_EXTRA['UBIO-DISENO-GRAFICO']={
  1:['Gráfica de Observación y Construcción','Taller de Sintaxis Visual','Percepción Visual','Historia del Diseño, Cultura y Sociedad','Argumentación Verbal y Escrita','Edición y Composición Vectorial'],
  2:['Gráfica de Objetos y Modelos','Taller de Síntesis Visual','Gestión Empresarial','Semiótica Visual','Metodología Proyectual','Edición y Composición de Imagen'],
  3:['Gráfica de Figura Humana y Entorno','Taller de Codificación Visual','Innovación y Emprendimiento','Introducción a la Comunicación Visual','Diseño de Interfaz','Inglés Comunicacional I'],
  4:['Gráfica Compositiva','Taller de Sistemas de Comunicación Visual','Comunicación Persuasiva','Sistemas de Impresión y Producción','Diseño Web','Práctica de Producción Gráfica','Inglés Comunicacional II'],
  5:['Ilustración Digital','Taller Branding','Comunicación Estratégica','Composición Editorial','Diseño Interactivo','Inglés Comunicacional III'],
  6:['Fotografía Aplicada','Taller Editorial','Comunicación Educativa','Ética de la Comunicación Visual','Edición Audiovisual','Inglés Comunicacional IV'],
  7:['Animación 3D','Taller de Diseño en Comunicación Interactiva','Metodología de la Investigación','Producción Audiovisual','Práctica de Diseño, Medios y Gestión'],
  8:['Seminario de Comunicación Visual','Taller de Proyecto Profesional'],
  9:['Práctica Profesional'],
};

// Bachillerato en Ciencias – Chillán: https://www.ubiobio.cl/admision/Todas_las_Carreras/40/Bachillerato_en_Ciencias_Chillan/
MALLAS_UBIO_EXTRA['UBIO-BACHILLERATO-CIENCIAS-CHILLAN']={
  1:['Introducción a la Matemática','Introducción a la Química','Introducción a la Física','Introducción a la Biología'],
  2:['Álgebra y Trigonometría','Química'],
  4:['Monografía'],
};

// Química y Farmacia: https://www.ubiobio.cl/admision/Todas_las_Carreras/45/Quimica_y_Farmacia/
MALLAS_UBIO_EXTRA['UBIO-QUIMICA-FARMACIA']={
  1:['Introducción a la Farmacia','Álgebra y Trigonometría','Química General I','Biología General','Física Aplicada'],
  2:['Ética Farmacéutica','Cálculo Diferencial e Integral','Química General II','Bioquímica','Físico- Química'],
  3:['Farmacia y Sociedad','Química Analítica','Química Orgánica I','Biología Molecular','Histología','Inglés Comunicacional I'],
  4:['Análisis Instrumental','Estadística','Química Orgánica II','Fisiología I','Inglés Comunicacional II'],
  5:['Farmacología Básica: Fitoterapia','Control de Calidad y Análisis Farmacéutico','Salud Pública','Fisiología II','Inglés Comunicacional III'],
  6:['Farmacología Molecular I','Farmacoquímica I','Investigación Farmacéutica','Fisiopatología','Microbiología','Inglés Comunicacional IV','Práctica Farmacia Comunitaria'],
  7:['Farmacología Molecular II','Farmacoquímica II','Bioquímica Clínica','Tecnología Farmacéutica I','Inmunología Aplicada'],
  8:['Farmacología Clínica y Terapéutica de Sistemas II','Toxicología','Biofarmacia y Farmacocinética','Tecnología Farmacéutica II','Práctica Farmacia Comunitaria Intermedia'],
  9:['Bromatología','Farmacia Asistencial','Legislación Farmacéutica','Administración y Gestión en Farmacia','Terapia Celular y Terapia Génica','Farmacoterapia de Precisión y Farmacogenómica'],
  10:['Práctica Farmacia Comunitaria Final'],
  11:['Actividad de Titulación'],
};

// Medicina: https://www.ubiobio.cl/admision/Todas_las_Carreras/47/Medicina/
MALLAS_UBIO_EXTRA['UBIO-MEDICINA']={
  1:['Morfología Funcional','Biología Celular y Molecular','Introducción a la Medicina','Biomatemáticas'],
  2:['Morfología Funcional II','Bioquímica','Fundamentos de Atención en Salud','Biofísica Médica','Inglés Comunicacional I'],
  3:['Farmacología I','Bioquímica Clínica','Genética e Inmunología','Integrado Biomédico I','Bioestadística','Inglés Comunicacional II'],
  4:['Farmacología II','Ética Médica I','Microbiología Médica','Integrado Biomédico II','Metodología de la Investigación I','Inglés Comunicacional III'],
  5:['Fundamentos de Apoyo Diagnóstico y Terapéutico','Ética Médica II','Semiología I','Integrado Biomédico III','Metodología de la Investigación II','Inglés Comunicacional IV'],
  6:['Anatomía Patológica','Semiología II','Neurociencias Aplicada a Medicina','Epidemiología y Salud Pública'],
  7:['Médico Quirúrgico I','Psicología Médica'],
  8:['Médico Quirúrgico II','Psiquiatría','Introducción a Atención Primaria y Salud Familiar'],
  9:['Geriatría','Pediatría','Ginecología y Obstetricia','Especialidades I','Proyecto en Salud I'],
  10:['Medicina Urgencia','Medicina Familiar','Medicina Legal','Especialidades II','Gestión en Salud','Proyecto en Salud II'],
  11:['Internado Médico Quirúrgico'],
  12:['Internado Pediatría','Internado Salud Mental'],
  13:['Internado Ginecología y Obstetricia','Internado Especialidad'],
  14:['Internado Medicina Familiar','Internado Urgencias'],
};

// Derecho: https://www.ubiobio.cl/admision/Todas_las_Carreras/49/Derecho/
MALLAS_UBIO_EXTRA['UBIO-DERECHO']={
  1:['Derecho Romano','Introducción al Derecho','Instituciones Políticas','Microeconomía'],
  2:['Derecho y Sociedad','Derecho Internacional Público y de los Derechos Humanos','Habilidades Jurídicas Básicas','Macroeconomía','Inglés Comunicacional I'],
  3:['Persona y Teoría del Acto Jurídico','Administración y Contabilidad','Bases y Órganos Constitucionales','Derecho Procesal Orgánico','Inglés Comunicacional II'],
  4:['Derechos Reales y Obligaciones','Taller de Integración Jurídica','Derechos y Garantías Constitucionales','Normas Comunes a Todo Procedimiento y Prueba','Teoría General del Derecho Laboral y Contrato Individual de Trabajo','Inglés Comunicacional III'],
  5:['Efectos de las Obligaciones y Responsabilidad Civil','Teoría del Delito y Derecho Penal Parte General','Actos y Procedimiento Administrativo','Procedimiento Ordinario y Recursos Procesales','Derecho Laboral Colectivo y Procedimiento Laboral','Inglés Comunicacional IV'],
  6:['Contratos','Derecho Penal Parte Especial','Contratación Administrativa y Función Pública','Procedimiento Ejecutivo y Especiales','Práctica Jurídica'],
  7:['Derecho de Familia','Estructura de la Obligación Tributaria','Acto de Comercio y Derecho Societario','Derecho Procesal Penal','Informática Jurídica','Negociación'],
  8:['Derecho Sucesorio','Parte Especial: IVA y Renta','Sociedad Anónima y Títulos de Crédito','Derecho Informático','Litigación'],
  9:['Derecho Internacional Privado','Clínica Jurídica','Litigación Especializada'],
  10:['Seminario de Licenciatura'],
};

// Diseño Industrial: https://www.ubiobio.cl/admision/Todas_las_Carreras/4/Diseno_Industrial/
MALLAS_UBIO_EXTRA['UBIO-DISENO-INDUSTRIAL']={
  1:['Taller I','Comunicación y Gestión Creativa','Geometría y Dibujo Técnico Análogo','Prevención de Riesgos','Historia y Cultura del Diseño','Expresión y Representación Gráfica','Inglés Comunicacional I'],
  2:['Taller II','Trabajo en Equipo y Liderazgo','Dibujo Bidimensional CAD','Propiedades Físico Mecánica de los Materiales','Metodología Proyectual del Diseño','Comunicación Gráfica','Inglés Comunicacional II'],
  3:['Taller III','Administración para el Emprendimiento','Modelado Tridimensional Conceptual','Introducción al Análisis Estructural','Ergonomía','Infografía del Producto','Inglés Comunicacional III'],
  4:['Taller IV','Gestión Emprendedora','Modelado Tridimensional Paramétrico','Modelo Operativo y Prototipado','Teoría y Semiótica del Diseño','Comunicación Multimedial del Producto','Inglés Comunicacional IV'],
  5:['Taller V','Innovación y Negocio','Simulación Digital de Procesos y Productos','Procesos Productivos Industriales','Metodología de la Investigación','Presentación del Proyecto'],
  6:['Taller VI','Evaluación de Proyectos de Negocios','Prototipado CAD/CAM','Procesos de Elaboración de la Madera','Análisis del Comportamiento Humano','Marketing del Diseño'],
  7:['Taller VII','Seminario de Emprendimiento e Innovación en Negocios','Crítica y Legislación del Diseño','Comunicación e Imagen Global'],
  8:['Seminario','Práctica Profesional'],
  9:['Taller de Título'],
};

// Ingeniería Eléctrica: https://www.ubiobio.cl/admision/Todas_las_Carreras/50/Ingenieria_Electrica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-ELECTRICA']={
  1:['Cálculo Diferencial','Álgebra y Trigonometría','Introducción a la Ingeniería','Química'],
  2:['Cálculo Integral','Física Mecánica','Álgebra Lineal','Programación en Ingeniería','Inglés Comunicacional I'],
  3:['Ecuaciones Diferenciales','Electromagnetismo Aplicado','Estadística','Teoría de Circuitos I','Ingeniería y Medio Ambiente','Inglés Comunicacional II'],
  4:['Gestión y Seguridad Industrial','Análisis de Sistemas','Electrónica','Teoría de Circuitos II','Integración de Conocimientos en Ingeniería','Inglés Comunicacional III'],
  5:['Máquinas Eléctricas','Teoría de Control Automático','Sistemas Eléctricos de Potencia','Laboratorio de Mediciones','Fundamentos de Ingeniería Mecánica','Inglés Comunicacional IV'],
  6:['Laboratorio de Máquinas Eléctricas','Laboratorio de Instrumentación y Control','Distribución de la Energía Eléctrica','Protecciones Eléctricas','Electrónica de Potencia','Práctica Profesional'],
  7:['Proyectos de Innovación y Transferencia Tecnológica','Accionamientos Eléctricos','Laboratorio de Protecciones Eléctricas','Proyectos Eléctricos en Baja Tensión'],
  8:['Laboratorio de Accionamientos Eléctricos','Proyectos Eléctricos en Media y Alta Tensión','Seminario de Grado'],
};

// Ingeniería Mecánica: https://www.ubiobio.cl/admision/Todas_las_Carreras/51/Ingenieria_Mecanica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-MECANICA']={
  1:['Cálculo Diferencial','Álgebra y Trigonometría','Introducción a la Ingeniería','Química'],
  2:['Cálculo Integral','Física Mecánica','Álgebra Lineal','Programación en Ingeniería','Inglés Comunicacional I'],
  3:['Ecuaciones Diferenciales','Electromagnetismo Aplicado','Estadística','Ingeniería y Medio Ambiente','Estática','Inglés Comunicacional II'],
  4:['Control Estadístico de Procesos','Dinámica','Termodinámica Aplicada','Gráficas de Ingeniería','Integración de Conocimientos en Ingeniería','Inglés Comunicacional III'],
  5:['Ciencias de los Materiales','Mecánica de Fluidos','Gestión y Seguridad Industrial','Resistencia de Materiales','Máquinas Eléctricas','Inglés Comunicacional IV'],
  6:['Procesos de Manufactura','Máquinas de Termofluidos','Cálculo de Elementos de Máquinas','Gestión Industrial','Mantenimiento','Práctica Profesional'],
  7:['Procesos de Manufactura Avanzada','Proyecto de Diseño Mecánico','Transferencia de Calor','Proyectos de Innovación y Transferencia Tecnológica'],
  8:['Modelación de Sistemas Térmicos','Administración de la Producción','Seminario de Grado'],
};

// Ingeniería Electrónica: https://www.ubiobio.cl/admision/Todas_las_Carreras/52/Ingenieria_Electronica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-ELECTRONICA']={
  1:['Cálculo Diferencial','Álgebra y Trigonometría','Química','Introducción a la Ingeniería'],
  2:['Cálculo Integral','Álgebra Lineal','Física Mecánica','Programación en Ingeniería','Inglés Comunicacional I'],
  3:['Ecuaciones Diferenciales','Teoría de Circuitos I','Electromagnetismo Aplicado','Estadística','Ingeniería y Medio Ambiente','Inglés Comunicacional II'],
  4:['Análisis de Sistemas','Teoría de Circuitos II','Electrónica','Integración de Conocimientos en Ingeniería','Gestión y Seguridad Industrial','Inglés Comunicacional III'],
  5:['Teoría de Control Automático','Sistemas Digitales','Aplicaciones Electrónicas','Laboratorio de Mediciones','Procesamiento Digital de Señales','Inglés Comunicacional IV'],
  6:['Laboratorio de Instrumentación y Control','Microprocesadores y Sistemas Embebidos','Laboratorio de Electrónica','Fundamentos de Sistemas Eléctricos','Comunicaciones y Redes Industriales','Práctica Profesional'],
  7:['Proyectos de Innovación y Transferencia Tecnológica','Laboratorio de Sistemas Embebidos','Electrónica de Potencia','Laboratorio de Comunicaciones Industriales'],
  8:['Robótica Industrial','Laboratorio de Accionamientos y Máquinas Eléctricas','Seminario de Grado'],
};

// Ingeniería Civil Química: https://www.ubiobio.cl/admision/Todas_las_Carreras/5/Ingenieria_Civil_Quimica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-QUIMICA']={
  1:['Fundamentos de Cálculo para Ingeniería','Álgebra para Ingeniería','Química General','Física Mecánica','Introducción a la Ingeniería'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Química de Reacciones','Electromagnetismo Aplicado','Ingeniería y Sostenibilidad','Fundamentos de Ingeniería Química'],
  3:['Cálculo Multivariable','Ecuaciones Diferenciales','Química Analítica','Balances de Materia y Energía','Herramientas Computacionales para Ingeniería','Inglés Comunicacional I'],
  4:['Termodinámica de Procesos Químicos','Sistemas Energéticos Sostenibles','Química Orgánica','Mecánica de Fluidos para Procesos Químicos','Estadística y Diseño de Experimentos','Inglés Comunicacional II'],
  5:['Termodinámica de Separaciones','Taller de Comunicación para Ingeniería','Ingeniería de Datos para Procesos Químicos','Transferencia de Calor para Procesos Químicos','Ciencia de Materiales Aplicada a Procesos','Inglés Comunicacional III'],
  6:['Operaciones Unitarias','Transferencia de Materia','Bioprocesos','Sistemas de Tratamientos y Legislación Ambiental','Formulación y Evaluación de Proyectos','Inglés Técnico para Ingeniería','Práctica de Inserción'],
  7:['Laboratorio de Operaciones Unitarias','Reactores Químicos','Diseño de Equipos','Dinámica y Control de Procesos Químicos','Análisis de Riesgos y Seguridad de Procesos'],
  8:['Investigación en Ingeniería Química','Herramientas para Proyecto de Ingeniería','Diseño de Plantas Químicas','Simulación y Optimización de Procesos Químicos','Innovación y Transferencia Tecnológica','Práctica Profesional'],
  9:['Taller de Habilidades Profesionales','Proyecto de Ingeniería Química','Gestión de Plantas Químicas y Responsabilidad Social'],
  10:['Habilitación Profesional'],
};

// Ingeniería Civil Eléctrica: https://www.ubiobio.cl/admision/Todas_las_Carreras/6/Ingenieria_Civil_Electrica/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Fundamentos de Cálculo para Ingeniería','Álgebra para Ingeniería','Química','Introducción a la Ingeniería','Comunicación Oral y Escrita para Ingeniería'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Física Mecánica','Ingeniería y Sostenibilidad','Programación para Ingeniería'],
  3:['Cálculo Multivariable','Ecuaciones Diferenciales y de Diferencias','Electromagnetismo Aplicado','Análisis de Circuitos Eléctricos I','Termodinámica','Inglés Comunicacional I'],
  4:['Cálculo Avanzado','Métodos Numéricos','Sistemas Electrónicos','Análisis de Circuitos Eléctricos II','Economía','Inglés Comunicacional II'],
  5:['Estadística y Probabilidades','Análisis de Sistemas Lineales Dinámicos','Electrónica de Potencia','Máquinas Eléctricas','Gestión y Administración','Inglés Comunicacional III'],
  6:['Ciencia de Datos','Teoría de Control Monovariable','Accionamientos Eléctricos','Sistemas Eléctricos de Potencia','Formulación y Evaluación de Proyectos','Inglés Técnico para Ingeniería','Práctica de Inserción'],
  7:['Redes de Comunicaciones Industriales','Laboratorio de Control e Instrumentación','Distribución de la Energía Eléctrica','Protecciones Eléctricas','Innovación y Transferencia Tecnológica','Gráficas de Ingeniería'],
  8:['Seguridad Eléctrica','Transmisión de la Energía Eléctrica','Mercado Eléctrico','Proyectos Eléctricos','Práctica Profesional'],
  9:['Energías Renovables y Eficiencia Energética','Almacenamiento de Energía y Electromovilidad','Redes Inteligentes y Microrredes','Anteproyecto de Título'],
  10:['Proyecto de Título'],
};

// Ingeniería Civil en Automatización: https://www.ubiobio.cl/admision/Todas_las_Carreras/9/Ingenieria_Civil_en_Automatizacion/
MALLAS_UBIO_EXTRA['UBIO-INGENIERIA-CIVIL-AUTOMATIZACION']={
  1:['Cálculo Diferencial','Álgebra y Trigonometría','Química General','Introducción a la Ingeniería en Automatización'],
  2:['Cálculo Integral','Álgebra Lineal','Física Mecánica','Teoría de Circuitos I'],
  3:['Cálculo Multivariable','Ecuaciones Diferenciales y de Diferencias','Electromagnetismo','Algoritmos y Programación','Teoría de Circuitos II'],
  4:['Cálculo Complejo y Ecuaciones Diferenciales Parciales','Estadística','Señales y Sistemas','Mod. Y Simulación de Procesos y Mecanismos','Dispositivos y Sistemas Electrónicos'],
  5:['Teoría de Control I','Termodinámica','Introducción a la Ciencia Ambiental','Sistemas Electrónicos Digitales','Lab. De Medidas Eléctricas','Inglés Comunicacional I'],
  6:['Procesamiento Digital de Señales','Teoría de Control II','Electrónica Industrial','Lab. De Sistemas Electrónicos','Inglés Comunicacional II'],
  7:['Control de Movimiento','Laboratorio de Control','Instrumentación Industrial','Comunicaciones y Redes de Computadores','Inglés Comunicacional III'],
  8:['Economía','Robótica','Identificación de Sistemas','Redes de Datos Industriales','Administración','Inglés Comunicacional IV'],
  9:['Formulación y Evaluación de Proyectos','Proyectos de Ingeniería en Automatización'],
  10:['Anteproyecto de Título','Práctica Profesional'],
  11:['Proyecto de Título'],
};

// Pedagogía en Educación Parvularia mención Didáctica en Primera Infancia: https://www.ubiobio.cl/admision/Todas_las_Carreras/31/Pedagogia_en_Educacion_Parvularia_Mencion_Didactica_en_Primera_Infancia/
MALLAS_UBIO_EXTRA['UBIO-PEDAGOGIA-EDUCACION-PARVULARIA-DIDACTICA-PRIMERA-INFANCIA']={
  1:['Filosofía Educacional','Tecnologías para el Aprendizaje','Introducción a la Educación Parvularia','Expresión Musical en el Párvulo','Neurociencias y Aprendizajes','Competencias Comunicativas'],
  2:['Sociología Educacional con Enfoque de Género','Psicología Educacional','Orientación Educacional y Convivencia Escolar','Expresión Plástica en el Párvulo','Introducción al Juego y Didáctica Infantil','Práctica Pedagógica Contextos Educativos','Primeros Auxilios (Fioi)'],
  3:['Sociedad, Cultura y Educación','Currículum Educacional','TIC en Educación Infantil','Didáctica de Formación Personal y Social','Práctica Pedagógica Conocimiento del Párvulo','Inglés Comunicacional I'],
  4:['Inclusión y Necesidades Educativas','Didáctica General','Formación Valórica en el Párvulo','Estilos de Vida Saludable','Didáctica de la Psicomotricidad Infantil','Práctica Pedagógica Inclusión Educativa','Inglés Comunicacional II'],
  5:['Evaluación para el Aprendizaje','Modalidades Curriculares en Educación Parvularia','Didáctica de las Expresiones Artísticas','Práctica Pedagógica Expresiones Artísticas','Inglés Comunicacional III'],
  6:['Currículum y Evaluación de la Educación Parvularia I','Didáctica del Lenguaje I','Didáctica en Matemática I','Didáctica Infantil en Ciencias Naturales','Práctica Pedagógica I','Inglés Comunicacional IV'],
  7:['Investigación Educacional','Currículum y Evaluación de la Educación Parvularia II','Didáctica del Lenguaje II','Didáctica en Matemática II','Didáctica Infantil en Ciencias Sociales','Práctica Pedagógica II'],
  8:['Proyecto de Grado','Gestión Educacional y Liderazgo Escolar','Articulación entre Niveles Educacionales','Familia y Comunidad','Profesionalización Docente y Saberes Pedagógicos','Práctica Pedagógica Didácticas Integradas'],
  9:['Actividad Titulación I','Práctica Profesional I'],
  10:['Actividad Titulación II','Práctica Profesional II'],
};
