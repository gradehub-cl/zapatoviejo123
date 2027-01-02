// Mallas curriculares UCSC, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Católica de la Santísima Concepción.
//
// Salen de la «Malla curricular» de cada ficha de ucsc.cl/carreras (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-ucsc.md.
var MALLAS_UCSC_EXTRA={};

// Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias Sociales; Profesor de Educación Básica mención Educación Matemática y Ciencias Naturales: https://www.ucsc.cl/carreras/
// Semestres comunes a las menciones; la mención se elige como otra opción.
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-BASICA']={
  1:['Educación y Sociedad','Comunicación en Español','Educación Física y Salud','Fundamentos Lingüísticos','Artes Visuales y su Didáctica','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Kimeltuwün: Enseñanza de la Lengua y Cultura Mapuche','TIC y sus Aplicaciones Didácticas','Alfabetización Inicial','Desde la Célula a la Biósfera y su Didáctica','Números y Operaciones y su Didáctica'],
  3:['Perspectivas Curriculares en Educación','Datos y Azar y su Didáctica','Artes Escénicas y su Didáctica','Artes Musicales y su Didáctica','Formación Ciudadana y su Didáctica','Integración del Saber'],
  4:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Energía y sus Transformaciones y su Didáctica','Historia, Geografía y Ciencias Sociales y su Didáctica I','Fundamentos Teológicos'],
  5:['Inclusión en Contextos Educativos','Didáctica Integrada del Lenguaje y la Comunicación','Geometría y Medición y su Didáctica','Literatura Infantil y su Didáctica','Comunicación en Inglés','Práctica Pedagógica I'],
};

// Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias Sociales: https://www.ucsc.cl/carreras/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-BASICA-LENGUAJE-COMUNICACION-CIENCIAS-SOCIALES']={
  1:['Educación y Sociedad','Comunicación en Español','Educación Física y Salud','Fundamentos Lingüísticos','Artes Visuales y su Didáctica','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Kimeltuwün: Enseñanza de la Lengua y Cultura Mapuche','TIC y sus Aplicaciones Didácticas','Alfabetización Inicial','Desde la Célula a la Biósfera y su Didáctica','Números y Operaciones y su Didáctica'],
  3:['Perspectivas Curriculares en Educación','Datos y Azar y su Didáctica','Artes Escénicas y su Didáctica','Artes Musicales y su Didáctica','Formación Ciudadana y su Didáctica','Integración del Saber'],
  4:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Energía y sus Transformaciones y su Didáctica','Historia, Geografía y Ciencias Sociales y su Didáctica I','Fundamentos Teológicos'],
  5:['Inclusión en Contextos Educativos','Didáctica Integrada del Lenguaje y la Comunicación','Geometría y Medición y su Didáctica','Literatura Infantil y su Didáctica','Comunicación en Inglés','Práctica Pedagógica I'],
  6:['Planificación del Currículum y la Evaluación de los Aprendizajes','Álgebra y su Didáctica','Historia, Geografía y Ciencias Sociales y su Didáctica II','Del Átomo a Sistemas Químicos y su Didáctica','Práctica Pedagógica II'],
  7:['Política y Gestión Educativa','Historia de Chile y su Didáctica I','Didáctica de la Geografía','Didáctica de la Producción Escrita','Medios de Comunicación y su Didáctica','Práctica Pedagógica III'],
  8:['Diseño de la Investigación Educativa','Historia de Chile y su Didáctica II','Didáctica de la Comprensión de Textos','Didáctica de la Comunicación Oral','Historia Universal y su Didáctica I','Práctica Pedagógica IV'],
  9:['Investigación en la Práctica Educativa','Mediación y Fomento de la Lectura','Evaluación de Competencias Lingüísticas','Historia Universal y su Didáctica II','Ética Profesional','Práctica Pedagógica V'],
  10:['Práctica Profesional'],
};

// Pedagogía en Educación Básica mención Matemática y Ciencias Naturales: https://www.ucsc.cl/carreras/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-BASICA-MATEMATICA-CIENCIAS-NATURALES']={
  1:['Educación y Sociedad','Comunicación en Español','Educación Física y Salud','Fundamentos Lingüísticos','Artes Visuales y su Didáctica','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Kimeltuwün: Enseñanza de la Lengua y Cultura Mapuche','TIC y sus Aplicaciones Didácticas','Alfabetización Inicial','Desde la Célula a la Biosfera y su Didáctica','Números y Operaciones y su Didáctica'],
  3:['Perspectivas Curriculares en Educación','Datos y Azar y su Didáctica','Artes Escénicas y su Didáctica','Artes Musicales y su Didáctica','Formación Ciudadana y su Didáctica','Integración del Saber'],
  4:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Energía y sus Transformaciones y su Didáctica','Historia, Geografía y Ciencias Sociales y su Didáctica I','Fundamentos Teológicos'],
  5:['Inclusión en Contextos Educativos','Didáctica Integrada del Lenguaje y la Comunicación','Geometría y Medición y su Didáctica','Literatura Infantil y su Didáctica','Comunicación en Inglés','Práctica Pedagógica I'],
  6:['Planificación del Currículum y Evaluación de los Aprendizajes','Álgebra y su Didáctica','Historia, Geografía y Ciencias Sociales y su Didáctica II','Del Átomo a Sistemas Químicos y su Didáctica','Práctica Pedagógica II'],
  7:['Política y Gestión Educativa','Didáctica de las Ciencias','Tecnología y Enseñanza de las Matemáticas y su Didáctica','Nutrición de los Alimentos y su Química y su Didáctica','El Razonamiento en Matemática','Práctica Pedagógica III'],
  8:['Diseño de la Investigación Educativa','Tierra y Universo y su Didáctica','Errores y Obstáculos del Aprendizaje de las Matemáticas','Ciencias Ambientales y su Didáctica','Matemática Recreativa','Práctica Pedagógica IV'],
  9:['Investigación en la Práctica Educativa','Sistemas Físicos y su Didáctica','Historia de las Matemáticas','Evolución y su Didáctica','Ética Profesional','Práctica Pedagógica V'],
  10:['Práctica Profesional'],
};

// Arquitectura: https://www.ucsc.cl/carreras/arquitectura/
MALLAS_UCSC_EXTRA['UCSC-ARQUITECTURA']={
  1:['Taller de Arquitectura Forma y Espacio I','Fundamentos Matemáticos I','Herramientas Digitales I','Comunicación en Español'],
  2:['Taller de Arquitectura Forma y Espacio II','Fundamentos Matemáticos II','Herramientas Digitales II','Historia y Teoría de la Arquitectura I'],
  3:['Taller de Arquitectura y el Individuo I','Física de la Construcción','Historia y Teoría de la Arquitectura II','Fundamentos Filosóficos','Comunicación en Inglés'],
  4:['Taller de Arquitectura y el Individuo II','Urbanismo','Construcción General','Fundamentos de Mecánica','Geomática'],
  5:['Taller de Arquitectura y Entorno I','Introducción a la Normativa de Edificación','Fundamentos del Análisis Estructural','Fundamentos Teológicos','Integración del Saber'],
  6:['Taller de Arquitectura y Entorno II','Instalaciones y Especialidades','Normativa Aplicada para la Edificación','Fundamentos de Gestión Financiera'],
  7:['Taller de Arquitectura y sus Variables I','Coordinación Digital de Proyectos I','Taller de Innovación','Ética Profesional'],
  8:['Taller de Arquitectura y sus Variables II','Coordinación Digital de Proyectos II','Evaluación de Proyectos','Metodología de la Investigación'],
  9:['Taller Integrador de Arquitectura','Construcción Sustentable','Práctica Profesional','Taller de Diseño Estructural'],
  10:['Taller Anteproyecto de Título','Planificación y Gestión de Proyectos','Emprendimiento Tecnológico'],
  11:['Taller de Título'],
};

// Bachillerato en Ciencias y Humanidades: https://www.ucsc.cl/carreras/bachillerato-en-ciencias-y-humanidades/
MALLAS_UCSC_EXTRA['UCSC-BACHILLERATO-CIENCIAS-HUMANIDADES']={
  1:['Lenguaje y Expresión Académica I','Fundamentos de Matemática','Formación del Pensamiento Crítico','Exploración Vocacional y Trayectorias Formativas','Fundamentos Filosóficos'],
  2:['Lenguaje y Expresión Académica II','Matemática para las Ciencias / Matemática para las Ciencias Sociales y Humanidades','Comunicación del Pensamiento Crítico','Comunicación en Inglés'],
  3:['Integración del Saber'],
  4:['Fundamentos Teológicos'],
};

// Biología Marina: https://www.ucsc.cl/carreras/biologia-marina/
MALLAS_UCSC_EXTRA['UCSC-BIOLOGIA-MARINA']={
  1:['Introducción a la Biología Marina','Biología General','Comunicación en Español','Comunicación en Inglés','Introducción al Álgebra'],
  2:['Fundamentos en Ciencias del Mar','Zoología de Invertebrados','Biología Vegetal','Química General','Álgebra y Trigonometría'],
  3:['Biología de Algas','Zoología de Vertebrados','Oceanografía','Química Orgánica','Introducción al Cálculo'],
  4:['Ecología General','Antropoceno y Ciencias del Mar','Bioquímica','Fundamentos Filosóficos','Física'],
  5:['Ecología Marina','Lectura de Textos Académicos en Inglés','Oceanografía Biológica','Biología Molecular','Bioestadística','Integración del Saber'],
  6:['Acuicultura','Fundamentos Teológicos','Ecofisiología Animal','Genética y Evolución','Diseño de Muestreos y Experimentos'],
  7:['Manejo y Conservación (con Metodología A+S)','Seminario Bibliográfico','Biología Pesquera'],
  8:['Evaluación de Impacto Ambiental','Seminario de Investigación'],
  9:['Emprendimiento e Innovación en Biología Marina','Actividad Práctica Complementaria','Ética Profesional'],
  10:['Habilitación Profesional'],
};

// Contador Auditor: https://www.ucsc.cl/carreras/contador-auditor/
MALLAS_UCSC_EXTRA['UCSC-CONTADOR-AUDITOR']={
  1:['Introducción a la Carrera de Contador Auditor','Iniciación a la Contabilidad','Comunicación en Español','Lógica y Programación para Negocios','Matemática para Negocios I','Comunicación en Inglés'],
  2:['Gestión de Empresas y Liderazgo','Contabilidad Financiera','Introducción a la Economía','Sistemas de Información para la Gestión','Matemática para Negocios II','Comunicación en Inglés II'],
  3:['Gestión de Personas y Equipos','Gestión de Costos','Microeconomía','Fundamentos Filosóficos','Estadística y Probabilidad','Contabilidad Financiera Avanzada'],
  4:['Legislación para los Negocios','Gestión Financiera de Corto Plazo','Macroeconomía','Análisis de Datos I','Contabilidad Específica','Inglés para los Negocios','Vida Universitaria (Acreditar Realización entre 1er y 4to Semestre)'],
  5:['Práctica Inicial','Gestión de Costos Avanzada','Finanzas e Inversiones','Contabilidad Superior','Integración del Saber','Fundamentos Teológicos'],
  6:['Control Interno','Finanzas Corporativas','Renta de las Empresas','Análisis de Iva','Gestión y Sostenibilidad'],
  7:['Estrategia Empresarial','Auditoría de Estados Financieros','Gestión y Optimización Tributaria','Renta de las Personas'],
  8:['Control de Gestión','Auditoría de Sistemas de Información','Consultoría de Empresas','Ética Profesional','Vida Universitaria (Acreditar Realización entre el 5to y el 8vo Semestre)'],
  9:['Práctica Profesional'],
};

// Derecho: https://www.ucsc.cl/carreras/derecho/
MALLAS_UCSC_EXTRA['UCSC-DERECHO']={
  1:['Derecho Romano I','Teoría del Derecho I','Derecho Político I','Derecho Económico I','Historia del Derecho','Fundamentos Filosóficos'],
  2:['Derecho Romano II','Teoría del Derecho II','Derecho Político II','Derecho Económico II','Comunicación en Español','Integración del Saber'],
  3:['Derecho Civil I','Derecho Procesal I','Derecho Constitucional I','Derecho Internacional Público','Seminario Jurídico','Comunicación en Inglés'],
  4:['Derecho Civil II','Derecho Procesal II','Derecho Constitucional II','Derecho Internacional de los Derechos Humanos','Derecho Administrativo I','Fundamentos Teológicos'],
  5:['Derecho Civil III','Derecho Procesal III','Derecho Comercial I','Derecho Penal Parte General I','Derecho Administrativo II','Derecho del Trabajo I'],
  6:['Derecho Civil IV','Derecho Procesal IV','Derecho Comercial II','Derecho Penal Parte General II','Seminario Jurídico II','Derecho del Trabajo II'],
  7:['Derecho Civil V','Derecho Procesal V','Derecho Comercial III','Derecho Penal Parte Especial','Derecho Tributario I','Ética Profesional'],
  8:['Derecho Civil VI','Derecho Procesal VI','Derecho Comercial IV','Litigación','Derecho Tributario II','Seminario Jurídico III'],
  9:['Derecho Civil VII','Derecho Procesal VII','Anteproyecto de Investigación','Práctica Profesional (Anual)'],
  10:['Derecho Civil VIII','Derecho Internacional Privado','Tesina'],
};

// Dirección Audiovisual y Multimedia: https://www.ucsc.cl/carreras/direccion-audiovisual-y-multimedia/
MALLAS_UCSC_EXTRA['UCSC-DIRECCION-AUDIOVISUAL-MULTIMEDIA']={
  1:['Lenguaje Audiovisual','Comunicación y Estructuras Narrativas','Fotografía','Alfabetización Mediática','Historia del Cine y los Medios','Comunicación en Español'],
  2:['Dirección de Fotografía','Introducción al Sonido','Edición de Imagen y Sonido','Tecnología y Lenguaje Multimedia','Teorías de la Imagen y el Sonido','Integración del Saber'],
  3:['Taller de Creación Audiovisual','Narrativa Audiovisual','Diseño Sonoro','Semiótica Audiovisual','Comunicación en Inglés','Fundamentos Filosóficos'],
  4:['Taller de Realización en Televisión','Taller de Guion de Ficción','Arquitectura de la Información Digital','Diseño de Entornos Web','Estética Audiovisual','Inglés para Comunicación Audiovisual'],
  5:['Taller de Realización en Ficción','Taller de Guion Documental','Montaje Audiovisual','Modelado 3D','Fundamentos de la Innovación en Audiovisual y Multimedia','Fundamentos Teológicos'],
  6:['Taller de Realización Documental','Taller de Diseño de Proyectos','Innovación y Emprendimiento Audiovisual','Postproducción y Efectos Digitales','Práctica Inicial','Seminario de Innovación I'],
  7:['Taller de Formulación de Proyectos','Producción Ejecutiva','Seminario de Innovación II'],
  8:['Trabajo de Grado','Distribución Audiovisual','Ética Audiovisual y Multimedia'],
  9:['Práctica Profesional'],
};

// Educación de Párvulos: https://www.ucsc.cl/carreras/educacion-de-parvulos/
MALLAS_UCSC_EXTRA['UCSC-EDUCACION-PARVULOS']={
  1:['Comunicación en Español','Educación y Sociedad','Historia de la Educación Parvularia Latinoamericana','Comunidades Educativas en Educación Parvularia','Comunicación en Inglés','Fundamentos Filosóficos'],
  2:['Perspectivas Curriculares en Educación','Aprendizaje y Desarrollo Humano','Mirada a las Infancias en la Educación Parvularia Nacional','Bases para el Desarrollo y Aprendizaje de los Párvulos','Comunicación en Inglés II','Integración del Saber'],
  3:['Fundamentos de la Investigación Educativa','Currículo y Programas de Educación Parvularia en Chile','Desarrollo Personal y Aprendizaje Social en el Párvulo','Comunicación en Inglés III','Fundamentos Teológicos'],
  4:['Inclusión en Contextos Educativos','Planificación Curricular en Nivel Sala Cuna','Expresión Corporal en el Párvulo','Psicomotricidad en el Párvulo','Práctica Pedagógica I'],
  5:['Evaluación para el Aprendizaje','Planificación Curricular en Nivel Medio y Transición','Desarrollo del Pensamiento Espacial en el Párvulo','Lenguaje y Producción Oral','Práctica Pedagógica II'],
  6:['Diseño de la Investigación Educativa','Adquisición de Nociones Aritméticas y la Numeración en el Párvulo','Expresión Plástica en el Párvulo','Inmersión del Párvulo en la Lectura y Escritura','Práctica Pedagógica III'],
  7:['Política y Gestión Educativa','Planificación del Currículum y Evaluación de los Aprendizajes','Exploración del Entorno y Desarrollo de Pensamiento Científico en el Párvulo','Generación de Redes y Proyectos para una Educación Parvularia de Calidad','Expresión Musical en el Párvulo','Práctica Pedagógica IV'],
  8:['Investigación en la Práctica Educativa','Gestión de Establecimientos de Educación Parvularia','La Interacción del Párvulo con su Medio Social y Cultural','Trabajo con Familia desde la Diversidad','Ética Profesional','Práctica Pedagógica V'],
  9:['Práctica Profesional'],
};

// Educación de Párvulos mención en Inglés: https://www.ucsc.cl/carreras/educacion-de-parvulos/
MALLAS_UCSC_EXTRA['UCSC-EDUCACION-PARVULOS-INGLES']={
  1:['Comunicación en Español','Educación y Sociedad','Historia de la Educación Parvularia Latinoamericana','Comunidades Educativas en Educación Parvularia','Comunicación en Inglés','Fundamentos Filosóficos'],
  2:['Perspectivas Curriculares en Educación','Aprendizaje y Desarrollo Humano','Mirada a las Infancias en la Educación Parvularia Nacional','Bases para el Desarrollo y Aprendizaje de Párvulos','Comunicación en Inglés II','Integración del Saber'],
  3:['Fundamentos de la Investigación Educativa','Currículo y Programas de Educación Parvularia en Chile','Desarrollo Personal y Aprendizaje Social en el Párvulo','Comunicación en Inglés III','Fundamentos Teológicos'],
  4:['Inclusión en Contextos Educativos','Planificación Curricular en Nivel Sala Cuna','Expresión Corporal en el Párvulo','Psicomotricidad en el Párvulo','Competencia Comunicativa en Inglés: Nivel Pre-Intermedio','Práctica Pedagógica I'],
  5:['Evaluación para el Aprendizaje','Planificación Curricular en Nivel Medio y Transición','Desarrollo del Pensamiento Espacial en el Párvulo','Lenguaje y Producción Oral','Competencia Comunicativa en Inglés: Nivel B1','Práctica Pedagógica II'],
  6:['Diseño de la Investigación Educativa','Adquisición de Nociones Aritméticas y la Numeración en el Párvulo','Expresión Plástica en el Párvulo','Inmersión del Párvulo en la Lectura y Escritura','Comprensión y Producción Oral en Inglés: Nivel B1','Práctica Pedagógica III'],
  7:['Política y Gestión Educativa','Planificación del Currículum y Evaluación de los Aprendizajes','Exploración del Entorno y Desarrollo del Pensamiento Científico en el Párvulo','Generación de Redes y Proyectos para una Educación Parvularia de Calidad','Expresión Musical en el Párvulo','Taller de Metodología de la Enseñanza del Inglés a Párvulos','Práctica Pedagógica IV'],
  8:['Investigación en la Práctica Educativa','Gestión de Establecimientos de Educación Parvularia','La Interacción del Párvulo con su Medio Social y Cultural','Trabajo con Familia desde la Diversidad','Ética Profesional','Práctica Pedagógica V'],
  9:['Práctica Profesional'],
};

// Enfermería: https://www.ucsc.cl/carreras/enfermeria/
MALLAS_UCSC_EXTRA['UCSC-ENFERMERIA']={
  1:['Fundamentos Filosóficos','Introducción al Estudio Disciplinar','Ciencias Básicas para Enfermería','Ciencias Preclínicas para el Proceso Enfermero I','Bases del Cuidado Integral','Comunicación en Inglés'],
  2:['Fundamentos Teológicos','Integración I','Bases del Cuidado desde la Salud Pública','Ciencias Preclínicas para el Proceso Enfermero II','Enfermería Psicosocial I','Comunicación en Inglés II','Integración del Saber'],
  3:['Antropología y Enfermería','Proceso Enfermero en la Comunidad I','Educación para el Cuidado de Enfermería','Ciencias Preclínicas para el Proceso Enfermero III','Enfermería Psicosocial II','Inglés para Enfermería'],
  4:['Fundamento de la Acción de Enfermería','Integración II','Proceso Enfermero en la Comunidad II','Bioestadística para Enfermería Basada en la Evidencia','Ciencias Preclínicas para el Proceso Enfermero IV','Enfermería Psicosocial III'],
  5:['Bioética General para Enfermería','Gestión y Gerencia en Enfermería I','Investigación Cuantitativa para Enfermería Basada en la Evidencia','Gestión del Cuidado de la Persona Adulta y Mayor I','Gestión del Cuidado en Enfermería Psicosocial'],
  6:['Bioética Especial para Enfermería','Gestión del Cuidado de la Familia y Comunidad I','Gestión y Gerencia en Enfermería II','Investigación Cualitativa para Enfermería Basada en la Evidencia','Gestión del Cuidado de la Persona Adulta y Mayor II','Gestión del Cuidado en Urgencias y Desastres I'],
  7:['Bioética Clínica para Enfermería','Integración III','Gestión del Cuidado de la Familia y Comunidad II','Gestión y Gerencia en Enfermería III','Diseño del Proyecto de Investigación en Enfermería','Gestión del Cuidado del Infante y Adolescente I','Gestión del Cuidado en Urgencias y Desastres II'],
  8:['Integración IV','Gestión del Cuidado de la Familia y Comunidad III','Implementación del Proyecto de Investigación en Enfermería','Gestión del Cuidado del Infante y el Adolescente II'],
  9:['Internado Intra Hospitalario'],
  10:['Internado Extra Hospitalario'],
};

// Ingeniería Civil Eléctrica: https://www.ucsc.cl/carreras/ingenieria-civil-electrica/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Cálculo I','Álgebra','Introducción a la Ingeniería Eléctrica','Herramientas de Programación','Comunicación en Español'],
  2:['Cálculo II','Álgebra Lineal','Fundamentos de Mecánica','Fundamentos Filosóficos','Comunicación en Inglés'],
  3:['Cálculo en Varias Variables','Química','Electromagnetismo','Programación Aplicada en Ingeniería','Optimización'],
  4:['Ecuaciones Diferenciales','Laboratorio Instrumentos de Medición','Circuitos DC','Termodinámica','Fundamentos Teológicos'],
  5:['Estadística Descriptiva e Inferencial','Circuitos AC','Modelación y Análisis de Sistemas','Taller de Innovación','Economía y Desarrollo Sostenible','Integración del Saber'],
  6:['Electrónica','Electrónica Digital','Control Automático','Modelación y Análisis de Sistemas Eléctricos de Potencia','Formulación y Evaluación de Proyectos e Ingeniería Económica'],
  7:['Máquinas Eléctricas','Electrónica de Potencia en Energía Renovable','Procesamiento de Señales e Imágenes','Laboratorio en Transición Energética'],
  8:['Accionamientos Eléctricos Industriales y de Electromovilidad','Energía Renovable No Convencional en Sistemas Eléctricos de Potencia','Sistemas de las Telecomunicaciones','Ingeniería Ambiental','Ética Profesional'],
  9:['Tópicos Avanzados de Telecomunicaciones','Laboratorio de Control y Robótica Industrial','Sistemas de Puesta a Tierra y Protecciones','Práctica'],
  10:['Normativa y Proyectos Eléctricos','Emprendimiento Tecnológico','Taller de Habilitación Profesional','Inteligencia Artificial en Ingeniería'],
  11:['Habilitación Profesional'],
};

// Ingeniería Civil Geológica: https://www.ucsc.cl/carreras/ingenieria-civil-geologica/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-CIVIL-GEOLOGICA']={
  1:['Cálculo I','Álgebra','Introducción a la Ingeniería Geológica','Química','Comunicación en Español'],
  2:['Cálculo II','Álgebra Lineal','Introducción a la Geología','Fundamentos de Mecánica'],
  3:['Cálculo en Varias Variables','Mecánica Aplicada a la Ingeniería','Mineralogía','Ciencia de los Materiales','Comunicación en Inglés','Fundamentos Filosóficos'],
  4:['Ecuaciones Diferenciales','Estadística Descriptiva e Inferencial','Fundamentos de Geofísica','Topografía y Geomática','Petrología'],
  5:['Prospección Geofísica','Mecánica de Sólidos','Recursos Geológicos','Economía y Desarrollo Sostenible','Taller de Innovación','Fundamentos Teológicos'],
  6:['Geomorfología y Fotogeología','Mecánica de Suelos','Mecánica de Fluidos','Construcción General','Gestión y Estrategia Empresarial','Integración del Saber'],
  7:['Geotectónica y Geología Estructural','Análisis de Estructuras','Geotecnia','Hidrología Superficial y Subterránea','Formulación y Evaluación de Proyectos e Ingeniería Económica'],
  8:['Fundaciones','Mecánica de Rocas','Ingeniería Antisísmica','Proyecto Integrado de Ingeniería Geológica','Ética Profesional'],
  9:['Riesgos Geológicos','Excavaciones Subterráneas','Geoquímica','Práctica Profesional'],
  10:['Ingeniería Geoambiental','Emprendimiento Tecnológico'],
  11:['Habilitación Profesional'],
};

// Ingeniería Civil Industrial: https://www.ucsc.cl/carreras/ingenieria-civil-industrial/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Cálculo I','Álgebra','Introducción a la Ingeniería Industrial','Herramientas de Programación','Comunicación en Español'],
  2:['Cálculo II','Álgebra Lineal','Química','Programación Avanzada','Comunicación en Inglés'],
  3:['Cálculo en Varias Variables','Estadística Descriptiva e Inferencial','Fundamentos de Mecánica','Modelado y Bases de Datos','Fundamentos Filosóficos'],
  4:['Ecuaciones Diferenciales','Estadística para la Toma de Decisiones','Termodinámica','Optimización','Administración','Procesos Mecánicos'],
  5:['Electromagnetismo','Análisis Multivariado y Pronósticos','Procesos Químicos y Térmicos','Fundamentos Teológicos','Investigación de Operaciones','Integración del Saber'],
  6:['Procesos Sustentables y Producción Limpia','Contabilidad y Finanzas','Electrónica Industrial y Automatización','Simulación','Economía y Desarrollo Sostenible'],
  7:['Práctica I','Excelencia Operacional I','Planificación Estratégica','Formulación y Evaluación de Proyectos e Ingeniería Económica','Taller de Innovación'],
  8:['Inteligencia de Negocios','Excelencia Operacional II','Gestión de Recursos Humanos','Gestión de Energía y Medioambiente','Ética Profesional'],
  9:['Legislación Laboral y Ambiental','Sistemas de Control de Gestión','Práctica II'],
  10:['Marketing','Gestión de la Cadena de Suministros','Emprendimiento Tecnológico'],
  11:['Habilitación Profesional'],
};

// Ingeniería Civil Informática: https://www.ucsc.cl/carreras/ingenieria-civil-informatica/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Cálculo I','Álgebra','Introducción a la Ingeniería Informática','Fundamentos de Programación','Comunicación en Español'],
  2:['Cálculo II','Álgebra Lineal','Lógica y Estructuras Discretas','Taller de Programación I','Fundamentos Filosóficos'],
  3:['Cálculo en Varias Variables','Fundamentos de Mecánica','Química','Estructuras de Datos','Comunicación en Inglés'],
  4:['Ecuaciones Diferenciales','Estadística Descriptiva e Inferencial','Sistemas Digitales','Taller de Programación II','Fundamentos Teológicos','Integración del Saber'],
  5:['Optimización','Inteligencia Artificial','Sistemas Operativos','Bases de Datos','Teoría de la Computación'],
  6:['Economía y Desarrollo Sostenible','Algoritmos Evolutivos y Metaheurísticas','Comunicación de Datos','Taller de Bases de Datos'],
  7:['Ciencia de Datos','Redes de Computadores','Ingeniería de Software','Taller de Innovación','Práctica'],
  8:['Gestión y Estrategia Empresarial','Reconocimiento de Patrones','Sistemas Distribuidos','Taller de Ingeniería de Software I','Formulación y Evaluación de Proyectos e Ingeniería Económica'],
  9:['Taller de Ingeniería de Software II'],
  10:['Seminario de Investigación','Taller de Inserción Laboral','Emprendimiento Tecnológico','Ética Profesional'],
  11:['Habilitación Profesional'],
};

// Ingeniería Civil: https://www.ucsc.cl/carreras/ingenieria-civil/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-CIVIL']={
  1:['Cálculo I','Álgebra','Introducción a la Ingeniería Civil','Comunicación en Español','Fundamentos Filosóficos'],
  2:['Cálculo II','Álgebra Lineal','Química','Fundamentos de Estática','Herramientas de Programación'],
  3:['Cálculo en Varias Variables','Fundamentos de Mecánica','Estática Aplicada','Termodinámica','Comunicación en Inglés'],
  4:['Ecuaciones Diferenciales','Ciencias y Tecnología de Materiales','Geología','Resistencia de Materiales','Dibujo en Ingeniería','Fundamentos Teológicos'],
  5:['Estadística Descriptiva e Inferencial','Mecánica de Fluidos','Circuitos Eléctricos','Topografía y Geomática','Economía y Desarrollo Sostenible','Taller de Innovación'],
  6:['Integración del Saber','Hidráulica','Mecánica de Suelos I','Análisis de Estructuras','Formulación y Evaluación de Proyectos e Ingeniería Económica','Gestión y Estrategia Empresarial'],
  7:['Hidrología','Mecánica de Suelos II','Construcción','Práctica I','Ética Profesional'],
  8:['Impacto Ambiental','Fundaciones','Construcción Sustentable','Dinámica de Estructuras','Ingeniería en Transporte'],
  9:['Hormigón Armado','Estructuras Metálicas','Práctica II'],
  10:['Planificación y Control de Obras','Infraestructura Vial','Emprendimiento Tecnológico'],
  11:['Habilitación Profesional'],
};

// Ingeniería Comercial: https://www.ucsc.cl/carreras/ingenieria-comercial/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-COMERCIAL']={
  1:['Introducción a la Ingeniería Comercial','Iniciación a la Contabilidad','Comunicación en Español','Lógica y Programación para los Negocios','Matemática para Negocios I','Comunicación en Inglés'],
  2:['Gestión de Empresas y Liderazgo','Contabilidad Financiera','Introducción a la Economía','Sistemas de Información para la Gestión','Matemática para Negocios II','Comunicación en Inglés II'],
  3:['Gestión de Personas y Equipos','Gestión de Costos','Microeconomía','Fundamentos Filosóficos','Estadística y Probabilidad','Integración del Saber'],
  4:['Legislación para los Negocios','Gestión Financiera de Corto Plazo','Macroeconomía','Análisis de Datos I','Gestión Directiva','Inglés para Negocios','Vida Universitaria (Acreditar Realización entre el 1er y el 4to Semestre)'],
  5:['Práctica Inicial','Finanzas e Inversiones','Análisis Microeconómico Avanzado','Econometría','Dirección Estratégica de Marketing','Fundamentos Teológicos'],
  6:['Tributación para los Negocios','Finanzas Corporativas','Economía de Empresa','Metodología de Investigación','Marketing y Creación de Valor','Gestión y Sostenibilidad'],
  7:['Estrategia Empresarial','Evaluación de Proyectos','Gestión de Operaciones','Investigación de Mercado','Ética Profesional'],
  8:['Control de Gestión','Gestión de la Innovación','Proyecto Integrador','Vida Universitaria (Acreditar Realización entre el 5to y el 8vo Semestre)'],
  9:['Innovación en Productos y Servicios','Negocios Internacionales'],
  10:['Práctica Profesional'],
};

// Ingeniería en Información y Control de Gestión: https://www.ucsc.cl/carreras/ingenieria-en-informacion-y-control-de-gestion/
MALLAS_UCSC_EXTRA['UCSC-INGENIERIA-INFORMACION-CONTROL-GESTION']={
  1:['Introducción a la Carrera de Ingeniería en Información y Control de Gestión','Iniciación a la Contabilidad','Comunicación en Español','Lógica y Programación para Negocios','Matemática para Negocios I','Comunicación en Inglés'],
  2:['Gestión de Empresas y Liderazgo','Contabilidad Financiera','Introducción a la Economía','Sistemas de Información para la Gestión','Matemática para Negocios II','Comunicación en Inglés II'],
  3:['Gestión de Personas y Equipos','Gestión de Costos','Microeconomía','Fundamentos Filosóficos','Estadística y Probabilidad','Integración del Saber'],
  4:['Legislación para los Negocios','Gestión Financiera de Corto Plazo','Macroeconomía','Análisis de Datos I','Inferencia Estadística','Inglés para Negocios','Vida Universitaria (Acreditar Realización entre el 1er y 4to Semestre)'],
  5:['Práctica Inicial','Gestión de Costos Avanzada','Finanzas e Inversiones','Base de Datos','Econometría','Fundamentos Teológicos'],
  6:['Planificación y Diseño Organizacional','Dirección Estratégica de Marketing','Finanzas Corporativas','Análisis de Datos II','Modelamiento de Procesos de Negocios','Gestión y Sostenibilidad'],
  7:['Estrategia Empresarial','Evaluación de Proyectos','Gestión de Operaciones','Metodología de Investigación','Ética Profesional'],
  8:['Control de Gestión','Inteligencia de Negocios','Control Interno','Investigación Aplicada','Vida Universitaria (Acreditar Realización entre el 5to y 8vo Semestre)'],
  9:['Control de Gestión II','Auditoría de Sistemas de Información','Gestión y Gobierno de Datos','Sector Público y Control de Gestión'],
  10:['Práctica Profesional'],
};

// Kinesiología: https://www.ucsc.cl/carreras/kinesiologia/
MALLAS_UCSC_EXTRA['UCSC-KINESIOLOGIA']={
  1:['Anatomía Humana I','Biología Humana','Biofísica I','Introducción a la Kinesiología','Integración I','Comunicación en Español','Fundamentos Filosóficos'],
  2:['Anatomía Humana II','Bioquímica','Biofísica II','Psicología','Integración II','Integración del Saber','Comunicación en Inglés'],
  3:['Neuroanatomía','Fundamentos del Movimiento Humano','Fisiología','Epidemiología','Integración III','Ejercicio y Deporte Inclusivo','Fundamentos Teológicos'],
  4:['Anatomía de Superficie','Análisis de Movimiento','Fisiopatología','Salud Pública','Neurofisiología','Práctica Clínica I'],
  5:['Ética Profesional','Kinesiología Cardiorrespiratoria','Kinesiología Neurológica','Kinesiología Musculoesquelética','Kinesiología Comunitaria','Fisiología del Ejercicio','Integración IV'],
  6:['Farmacología','Agentes Físicos','Geriatría y Cuidados Paliativos','Imagenología','Prescripción del Ejercicio','Actividad Física y Estilos de Vida Saludable','Práctica Clínica II','Metodología de la Investigación'],
  7:['Técnicas Kinésicas en Cardiorrespiratorio I','Técnicas Kinésicas Neurología I','Técnicas Kinésicas en Musculoesquelético I','Ejercicio Terapéutico','Integración V','Formulación de Proyecto','Bioética'],
  8:['Técnicas Kinésicas en Cardiorrespiratorio II','Técnicas Kinésicas Neurología II','Técnicas Kinésicas en Musculoesquelético II','Práctica Clínica III','Proyecto de Investigación'],
  9:['Internado Clínico I','10°','Internado Clínico II'],
};

// Licenciatura en Ciencias Religiosas y Estudios Teológicos: https://www.ucsc.cl/carreras/licenciatura-en-ciencias-religiosas-y-estudios-teologicos/
MALLAS_UCSC_EXTRA['UCSC-LICENCIATURA-CIENCIAS-RELIGIOSAS-ESTUDIOS-TEOLOGICOS']={
  1:['Introducción a la Filosofía','Lógica','Introducción a la Teología','Comunicación en Español','Lengua Griega I','Filosofía Antigua'],
  2:['Gnoseología','Filosofía de la Naturaleza','Filosofía Medieval','Comunicación en Inglés','Lengua Griega II','Lengua Latina I'],
  3:['Ética','Metafísica','Integración del Saber','Antropología Filosófica','Filosofía Moderna','Lengua Latina II'],
  4:['Introducción General a la Sagrada Escritura','Filosofía Contemporánea','Teología Fundamental','Filosofía Política','Teología Natural','Filosofía de la Religión'],
  5:['Pentateuco','Sinópticos y Hechos de los Apóstoles','Cristología y Trinidad I','Antropología Teológica I','Patrología','Metodología de la Investigación Teológica'],
  6:['Libros Proféticos','Sacramentos en General y Liturgia','Cristología y Trinidad II','Antropología Teológica II','Teología Moral Fundamental','Historia de la Iglesia Antigua y Medieval'],
  7:['Libros Poéticos y Sapienciales','Eucaristía','Eclesiología','Bautismo y Confirmación','Teología Moral de la Persona','Historia de la Iglesia Moderna y Contemporánea'],
  8:['Escritos de San Pablo','Matrimonio y Orden','Ecumenismo e Historia y Teología de las Religiones','Teología Moral Social','Escatología'],
  9:['Escritos de San Juan','Penitencia y Unción de los Enfermos','Derecho Canónico Fundamental','Seminario de Investigación','Pastoral y Evangelización'],
  10:['Cartas Católicas','Tesis de Grado','Derecho Canónico Especial','Gestión y Planificación Pastoral'],
};

// Licenciatura en Filosofía: https://www.ucsc.cl/carreras/licenciatura-en-filosofia/
MALLAS_UCSC_EXTRA['UCSC-LICENCIATURA-FILOSOFIA']={
  1:['Filosofía Antigua','Introducción a la Filosofía','Lengua Griega I','Lógica','Comunicación en Español','Introducción a la Teología'],
  2:['Filosofía Medieval','Seminario de Filosofía Antigua','Lengua Griega II','Lógica Simbólica','Lengua Latina I','Comunicación en Inglés'],
  3:['Filosofía Moderna','Seminario de Tomás de Aquino','Lengua Latina II','Antropología I','Metafísica I','Ética'],
  4:['Filosofía Contemporánea','Seminario de Filosofía Moderna','Teología Natural','Filosofía en Lengua Castellana','Gnoseología','Filosofía del Lenguaje'],
  5:['Ética Aplicada','Seminario de Filosofía Contemporánea','Metafísica II','Estética','Antropología II'],
  6:['Filosofía de la Cultura','Filosofía de las Ciencias','Filosofía Política','Metodología de la Investigación','Lectura de Textos en Idioma Moderno I'],
  7:['Tesis I','Lectura de Textos en Idioma Moderno II','Integración del Saber'],
  8:['Tesis II'],
};

// Licenciatura en Historia: https://www.ucsc.cl/carreras/licenciatura-en-historia/
MALLAS_UCSC_EXTRA['UCSC-LICENCIATURA-HISTORIA']={
  1:['Historia Antigua','Historia de América Hispánica','Historia de Chile Hispánico','Introducción a la Historia','Introducción a la Geografía','Comunicación en Español'],
  2:['Historia Medieval','América Siglo XIX','Chile Republicano Siglo XIX','Historia y Escritura','Geografía Física','Comunicación en Inglés','Historia de la Iglesia'],
  3:['Historia Moderna','América Contemporánea I','Chile Contemporáneo I','Metodología de la Historia','Geografía Urbana y de la Población','Ideas Políticas y Económicas','Fundamentos Filosóficos'],
  4:['Historia Contemporánea I','América Contemporánea II','Chile Contemporáneo II','Técnicas Aplicadas de Investigación Histórica','Geografía de Chile','Teoría de la Historia','Fundamentos Teológicos'],
  5:['Historia Contemporánea II','Historia Regional','Historia del Arte y la Cultura','Monografía de Investigación I','Integración del Saber'],
  6:['Gestión Cultural','Monografía de Investigación II'],
  7:['Formulación de Proyectos','Seminario I'],
  8:['Ética Profesional','Seminario II'],
};

// Medicina: https://www.ucsc.cl/carreras/medicina/
// Los internados de 11.°-12.° y de 13.°-14.° van en el primer semestre de cada año.
MALLAS_UCSC_EXTRA['UCSC-MEDICINA']={
  1:['Introducción a la Medicina','Bases Morfológicas de la Medicina I','Bases Funcionales de la Medicina I','Autorregulación y Autocuidado','Integración I','Comunicación en Español'],
  2:['Bioestadística','Bases Morfológicas de la Medicina II','Bases Funcionales de la Medicina II','Integración II','Integración del Saber','Comunicación en Inglés'],
  3:['Metodología de la Investigación','Bases Morfológicas de la Medicina III','Bases Funcionales de la Medicina III','Microbiología e Inmunología I','Integración III','Fundamentos Filosóficos'],
  4:['Epidemiología','Bases Funcionales de la Medicina IV','Microbiología e Inmunología II','Integración IV','Fundamentos Teológicos'],
  5:['Semiología','Salud Pública','Atención Primaria en Salud','Bases y Mecanismos de la Enfermedad I','Integración V'],
  6:['Medicina Interna I','Legislación, Gestión e Innovación en Salud','Urgencias Prehospitalarias','Bases y Mecanismos de la Enfermedad II','Integración VI','Ética Profesional y Bioética'],
  7:['Medicina Interna II','Cirugía y Patología Quirúrgica I','Medicina Familiar','Bioética Especial','Integración VII'],
  8:['Proyecto de Investigación','Medicina Interna III','Cirugía y Patología Quirúrgica II','Geriatría y Cuidados Especiales','Integración VIII'],
  9:['Obstetricia y Ginecología I','Pediatría y Cirugía Infantil I','Medicina de Urgencia I','Neuro-Psiquiatría I','Especialidades Médico-Quirúrgicas I','Integración IX'],
  10:['Obstetricia y Ginecología II','Pediatría y Cirugía Infantil II','Medicina de Urgencia II','Neuro-Psiquiatría II','Especialidades Médico-Quirúrgicas II','Integración X'],
  11:['Internado de Pediatría','Internado de Salud Familiar del Niño','Internado de Neurología Adulto e Infantil','Internado de Ginecología y Obstetricia','Internado de Psiquiatría Adulto e Infantil','Integración XI','Integración XII'],
  13:['Internado de Medicina Interna','Internado de Salud Familiar del Adulto','Internado de Urgencia','Internado de Cirugía','Integración XIII','Integración XIV'],
};

// Nutrición y Dietética: https://www.ucsc.cl/carreras/nutricion-y-dietetica/
MALLAS_UCSC_EXTRA['UCSC-NUTRICION-DIETETICA']={
  1:['Química','Ciencia de los Alimentos','Anatomía Humana','Introducción a la Nutrición y Dietética','Fundamentos Filosóficos','Comunicación en Inglés'],
  2:['Biología Celular','Bromatología','Epidemiología','Integración I','Fundamentos Teológicos','Salud Pública','Integración del Saber'],
  3:['Bioquímica Nutricional','Técnicas Dietéticas','Multiculturalidad y Sostenibilidad Alimentaria','Nutrición I','Fisología y Fisiopatología I','Gestión en Salud y Servicios de Alimentación'],
  4:['Microbiología y Parasitología','Dietética I','Evaluación del Estado Nutricional I','Integración II','Nutrición II','Fisología y Fisiopatología II'],
  5:['Calidad e Inocuidad Alimentaria','Dietética II','Evaluación del Estado Nutricional II','Educación y Marketing Socioalimentario I','Nutrición Clínica I','Ética Profesional'],
  6:['Tecnología Alimentaria','Salud Familiar y Comunitaria I','Alimentación Institucional I','Educación y Marketing Socioalimentario II','Nutrición Deportiva','Nutrición Clínica II'],
  7:['Salud Familiar y Comunitaria II','Alimentación Institucional II','Integración III','Fundamentos de la Investigación','Nutrición Clínica III'],
  8:['Proyectos de Innovación y Emprendimiento en Nutrición y Dietética','Integración en Salud Pública','Integración en Gestión Alimentaria','Taller de Grado','Integración en Nutrición Clínica','Psicología y Bioética Alimentaria'],
  9:['Internado I'],
  10:['Internado II'],
};

// Odontología: https://www.ucsc.cl/carreras/odontologia/
MALLAS_UCSC_EXTRA['UCSC-ODONTOLOGIA']={
  1:['Introducción a la Odontología','Biología Celular y Molecular','Morfología Humana','Bases Científicas de la Odontología','Comunicación en Español','Comunicación en Inglés'],
  2:['Microbiología e Inmunología','Histología General','Morfología Cabeza y Cuello','Autoregulación y Autocuidado','Bioestadística','Integración del Saber'],
  3:['Microbiología Oral y Cariología','Histología Oral','Fisiología','Bioquímica','Fundamentos Filosóficos'],
  4:['Epidemiología','Fisiopatología y Patología General','Bioquímica y Fisiología Oral','Biomateriales y Preclínico I','Fundamentos Teológicos'],
  5:['Imagenología I','Semiología','Cirugía Bucal I','Biomateriales y Preclínico II','Farmacología I','Educación y Promoción de la Salud'],
  6:['Imagenología II','Oclusión y Ortodoncia','Cirugía Bucal II','Biomateriales y Preclínico III','Farmacología II','Ética Profesional y Bioética'],
  7:['Salud Pública','Patología Dentomaxilar I','Cirugía Dentomaxiar I','Clínica General Adultos','Periodoncia','Endodoncia'],
  8:['Gestión en Salud','Patología Dentomaxilar II','Cirugía Dentomaxilar II'],
  9:['Metodología de la Investigación','Patología Maxilofacial I','Cirugía y Traumatología Maxilofacial I','Clínica Integrada Persona Joven y Persona Mayor','Odontología Pediátrica'],
  10:['Proyecto de Investigación','Patología Maxilofacial II','Cirugía y Traumatología Maxilofacial II'],
  11:['Internado en Salud Familiar y Comunitaria','Internado Clínico Asistencial'],
};

// Pedagogía en Educación Diferencial: https://www.ucsc.cl/carreras/pedagogia-en-educacion-diferencial/
// Semestres comunes a las menciones; la mención se elige como otra opción.
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-DIFERENCIAL']={
  1:['Comunicación en Español','Comunicación en Inglés','Educación y Sociedad','Bases y Perspectivas de la Educación Especial','Necesidades Educativas Especiales I','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Perspectivas Curriculares en Educación','Neurociencia Cognitiva de la Educación','Necesidades Educativas Especiales II','Apoyos Específicos Inclusivos a las NEE I','Fundamentos Teológicos'],
  3:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Desarrollo Psicológico para el Aprendizaje','Apoyos Específicos Inclusivos a las NEE II','Psicopedagogía de las Matemáticas','Psicolingüística','Psicopedagogía de la Lectura y Escritura'],
  4:['Política y Gestión Educativa','Salud Mental','Dificultades Específicas de Aprendizaje','Trastornos del Lenguaje y la Comunicación','Evaluación Psicopedagógica I','Práctica Pedagógica I'],
};

// Pedagogía en Educación Diferencial mención Trastornos del Aprendizaje: https://www.ucsc.cl/carreras/pedagogia-en-educacion-diferencial/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-DIFERENCIAL-TRASTORNOS-APRENDIZAJE']={
  1:['Comunicación en Español','Comunicación en Inglés','Educación y Sociedad','Bases y Perspectivas de la Educación Especial','Necesidades Educativas Especiales I','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Perspectivas Curriculares en Educación','Neurociencia Cognitiva de la Educación','Necesidades Educativas Especiales II','Apoyos Específicos Inclusivos a las NEE I','Fundamentos Teológicos'],
  3:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Desarrollo Psicológico para el Aprendizaje','Apoyos Específicos Inclusivos a las NEE II','Psicopedagogía de las Matemáticas','Psicolingüística','Psicopedagogía de la Lectura y Escritura'],
  4:['Política y Gestión Educativa','Salud Mental','Dificultades Específicas de Aprendizaje','Trastornos del Lenguaje y la Comunicación','Evaluación Psicopedagógica I','Práctica Pedagógica I'],
  5:['Planificación del Currículum y Evaluación de los Aprendizajes','Psicomotricidad y Respuesta Educativa','Intervención Psicopedagógica en Trastornos del Aprendizaje I','Evaluación Psicopedagógica en Trastornos del Aprendizaje II','Integración del Saber','Práctica Pedagógica II'],
  6:['Autorregulación y TDAH','Convivencia Escolar e Inclusión Educativa','Intervención Psicopedagógica en Trastornos del Aprendizaje II','Evaluación Psicopedagógica en Trastornos del Aprendizaje III','Práctica Pedagógica III'],
  7:['Diseño de la Investigación Educativa','Modelos Preventivos e Indicadores Tempranos de las DEA','Intervención Psicopedagógica en Trastornos del Aprendizaje III','Talentos Académicos','Práctica Pedagógica IV'],
  8:['Investigación en la Práctica Educativa','Redes de Apoyo','Liderazgo para la Educación Inclusiva','Ética Profesional','Práctica Pedagógica V'],
  9:['Práctica Profesional'],
};

// Pedagogía en Educación Diferencial mención Trastornos del Lenguaje: https://www.ucsc.cl/carreras/pedagogia-en-educacion-diferencial/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-DIFERENCIAL-TRASTORNOS-LENGUAJE']={
  1:['Comunicación en Español','Comunicación en Inglés','Educación y Sociedad','Bases y Perspectivas de la Educación Especial','Necesidades Educativas Especiales I','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Perspectivas Curriculares en Educación','Neurociencia Cognitiva de la Educación','Necesidades Educativas Especiales II','Apoyos Específicos Inclusivos a las NEE I','Fundamentos Teológicos'],
  3:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Desarrollo Psicológico para el Aprendizaje','Apoyos Específicos Inclusivos a las NEE II','Psicopedagogía de las Matemáticas','Psicolingüística','Psicopedagogía de la Lectura y Escritura'],
  4:['Política y Gestión Educativa','Salud Mental','Dificultades Específicas de Aprendizaje','Trastornos del Lenguaje y la Comunicación','Evaluación Psicopedagógica I','Práctica Pedagógica I'],
  5:['Planificación del Currículum y Evaluación de los Aprendizajes','Psicomotricidad y Respuesta Educativa','Intervención Psicopedagógica en Trastornos del Lenguaje I','Evaluación Psicopedagógica en Trastornos del Lenguaje II','Integración del Saber','Práctica Pedagógica II'],
  6:['Autorregulación y TDAH','Convivencia Escolar e Inclusión Educativa','Intervención Psicopedagógica en Trastornos del Lenguaje II','Evaluación Psicopedagógica en Trastornos del Lenguaje III','Práctica Pedagógica III'],
  7:['Diseño de la Investigación Educativa','Modelos Preventivos e Indicadores Tempranos en Lenguaje','Intervención Psicopedagógica en Trastornos del Lenguaje III','Comunicación Aumentativa y/o Alternativa','Práctica Pedagógica IV'],
  8:['Investigación en la Práctica Educativa','Redes de Apoyo','Liderazgo para la Educación Inclusiva','Ética Profesional','Práctica Pedagógica V','IX Semestre','Práctica Profesional'],
};

// Pedagogía en Educación Física: https://www.ucsc.cl/carreras/pedagogia-en-educacion-fisica/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-FISICA']={
  1:['Educación y Sociedad','Comunicación en Español','Bioenergética del Movimiento Humano','Acondicionamiento Físico','Motricidad Humana y Juego','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Comunicación en Inglés','Perspectivas Curriculares en Educación','Aparato Locomotor','Didáctica de la Educación Física I','Aptitud Física y Estilos de Vida Activa','Fundamentos Teológicos'],
  3:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Biomecánica y Análisis del Movimiento','Principios Fisiológicos del Movimiento Humano','Didáctica de la Educación Física II','Actividades en Contacto con la Naturaleza'],
  4:['Inclusión en Contextos Educativos','Bases del Entrenamiento Deportivo','Folclore, Juegos y Danzas Tradicionales','Fisiología del Ejercicio','Deportes Colectivos I','Práctica Pedagógica I','Integración del Saber'],
  5:['Planificación del Currículum y Evaluación de los Aprendizajes','Deportes Colectivos II','Deportes Colectivos III','Educación Física y Deporte en Poblaciones Especiales','Práctica Pedagógica II'],
  6:['Política y Gestión Educativa','Deportes Colectivos IV','Deportes Individuales I','Actualización Disciplinar','Práctica Pedagógica III'],
  7:['Diseño de la Investigación Educativa','Bases Epistemológicas de la Educación Física','Deportes Individuales II','Expresión Corporal','Práctica Pedagógica IV','Ética Profesional'],
  8:['Investigación en la Práctica Educativa','Manifestaciones Motrices Emergentes','Deporte e Higiene','Deportes Individuales III','Práctica Pedagógica V'],
  9:['Práctica Profesional'],
};

// Pedagogía en Educación Media en Biología y Ciencias Naturales: https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-biologia-y-ciencias-naturales/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-MEDIA-BIOLOGIA-CIENCIAS-NATURALES']={
  1:['Educación y Sociedad','Biología','Fundamentos de Química','Matemática Elemental I','Comunicación en Español','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Biología Animal','Biología Vegetal','Química Orgánica','Matemática Elemental II','Comunicación en Inglés'],
  3:['Perspectivas Curriculares en Educación','Biología Molecular y Genética','Bioestadística','Física General I','Bioquímica','Integración del Saber'],
  4:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Microbiología','Física General II','Fundamentos de Anatomía Humana','Fundamentos Teológicos'],
  5:['Inclusión en Contextos Educativos','Fisiología General','Ecología General','Evolución','Historia y Epistemología de las Ciencias','Práctica Pedagógica I'],
  6:['Planificación del Currículum y Evaluación de los Aprendizajes','Biología del Desarrollo','Fisiología Vegetal','Didáctica de las Ciencias Naturales','Práctica Pedagógica II'],
  7:['Política y Gestión Educativa','Cuidado y Promoción Ambiental','Fisiología Humana','Didáctica de la Biología I','Tecnología de la Información y la Comunicación para la Enseñanza de las Ciencias','Práctica Pedagógica III'],
  8:['Diseño de la Investigación Educativa','Seminario de Investigación en Ciencias','Didáctica de la Biología II','Ética Profesional','Práctica Pedagógica IV'],
  9:['Investigación en la Práctica Educativa','Proyecto de Salud Humana y Ambiente','Práctica Pedagógica V'],
  10:['Práctica Profesional'],
};

// Pedagogía en Educación Media en Inglés: https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-ingles/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-MEDIA-INGLES']={
  1:['Lectura y Escritura en Inglés Pre-Intermedio','Comprensión y Producción Oral en Inglés Pre-Intermedio','Alfabetización Académica I','Educación y Sociedad','Fundamentos Filosóficos'],
  2:['Lectura y Escritura en Inglés Intermedio','Comprensión y Producción Oral en Inglés Intermedio','Alfabetización Académica II','Aprendizaje y Desarrollo Humano','Fundamentos Teológicos'],
  3:['Lectura y Escritura en Inglés Intermedio Avanzado I','Comprensión y Producción Oral en Inglés Intermedio Avanzado I','Fonética y Fonología del Inglés I','Morfosintaxis de la Lengua Inglesa','Perspectivas Curriculares en Educación','Integración del Saber'],
  4:['Competencia Comunicativa en Inglés Intermedio Avanzado II','Análisis Sintáctico del Inglés','Fonética y Fonología del Inglés II','Lingüística General','Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa'],
  5:['Competencia Comunicativa en Inglés Intermedio Avanzado III','Análisis del Discurso','Lingüística Aplicada','Historia y Cultura de los Pueblos Angloparlantes','Inclusión en Contextos Educativos','Práctica Pedagógica I'],
  6:['Competencia Comunicativa en Inglés Avanzado I','Argumentación y Debate en Inglés','Literatura y Cultura de los Pueblos Angloparlantes','Adquisición y Bilingüismo','Planificación del Currículum y Evaluación de los Aprendizajes','Práctica Pedagógica II'],
  7:['Competencia Comunicativa en Inglés Avanzado II','Lectura y Escritura del Discurso Académico','Metodología de la Enseñanza del Inglés','Política y Gestión Educativa','Práctica Pedagógica III'],
  8:['Comprensión y Producción Oral del Discurso Especializado','Escritura Académica en Lengua Inglesa','Evaluación del Aprendizaje del Inglés con Apoyo de TIC','Metodología y Práctica de la Enseñanza del Inglés con Apoyo de TIC','Diseño de la Investigación Educativa','Práctica Pedagógica IV'],
  9:['Habilidades Integradas en Inglés Avanzado','Investigación en la Práctica Educativa','Ética Profesional','Práctica Pedagógica V'],
  10:['Práctica Profesional'],
};

// Pedagogía en Educación Media en Lenguaje y Comunicación: https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-lenguaje-y-comunicacion/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-MEDIA-LENGUAJE-COMUNICACION']={
  1:['Educación y Sociedad','Literatura Universal Antigua y Medieval','Taller de Lectura y Escritura I','Lingüística General','Teoría de la Comunicación','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Literatura Universal Moderna y Contemporánea','Taller de Lectura y Escritura II','Gramática Comunicativa I','Medios de Comunicación y Cultura Digital','Comunicación en Inglés'],
  3:['Perspectivas Curriculares en Educación','Género Narrativo','Género Dramático','Gramática Comunicativa II','Taller de Oralidad','Comunicación Teatral'],
  4:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Género Lírico','Taller de Escritura Creativa','Fonética y Fonología','Fundamentos Teológicos'],
  5:['Inclusión en Contextos Educativos','Literatura Hispanoamericana Colonial y Moderna','Clásicos de la Literatura Española','Lingüística del Texto','Integración del Saber','Práctica Pedagógica I'],
  6:['Planificación del Currículum y Evaluación de los Aprendizajes','Literatura Hispanoamericana Contemporánea','Teoría y Crítica Literaria','Lengua y Sociedad','Modelos de Comprensión y Producción de Textos','Práctica Pedagógica II'],
  7:['Política y Gestión Educativa','Clásicos de la Narrativa Chilena','Análisis del Discurso','Semántica y Pragmática','Práctica Pedagógica III'],
  8:['Diseño de la Investigación Educativa','Clásicos de la Lírica Chilena','Didáctica de la Comprensión y la Producción I','Ética Profesional','Práctica Pedagógica IV'],
  9:['Investigación en la Práctica Educativa','Didáctica de la Literatura','Redacción del Discurso Científico','Didáctica de la Comprensión y la Producción II','Práctica Pedagógica V'],
  10:['Práctica Profesional'],
};

// Pedagogía en Educación Media en Matemática: https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-matematica/
MALLAS_UCSC_EXTRA['UCSC-PEDAGOGIA-EDUCACION-MEDIA-MATEMATICA']={
  1:['Educación y Sociedad','Aritmética','Introducción al Álgebra','Comunicación en Español','Informática Educativa','Fundamentos Filosóficos'],
  2:['Aprendizaje y Desarrollo Humano','Perspectivas Curriculares en Educación','Geometría Plana','Introducción al Análisis','Comunicación en Inglés','Fundamentos Teológicos'],
  3:['Evaluación para el Aprendizaje','Fundamentos de la Investigación Educativa','Geometría del Espacio','Didáctica de la Aritmética','Elementos de Análisis Real I','Integración del Saber'],
  4:['Inclusión en Contextos Educativos','Didáctica de la Geometría','Álgebra Lineal y Matrices','Elementos de Análisis Real II','Práctica Pedagógica I'],
  5:['Planificación del Currículum y Evaluación de los Aprendizajes','Azar y Probabilidades','Análisis Continuo en Dos y Tres Dimensiones','Ecuaciones Diferenciales Ordinarias','Práctica Pedagógica II'],
  6:['Política y Gestión Educativa','Probabilidades y Estadística Inferencial','Estructuras Algebraicas','Didáctica del Cálculo','Práctica Pedagógica III'],
  7:['Diseño de la Investigación Educativa','Didáctica de la Probabilidad y de la Estadística','Didáctica del Álgebra','Práctica Pedagógica IV','Ética Profesional'],
  8:['Investigación en la Práctica Educativa','Historia de la Matemática','Práctica Pedagógica V'],
  9:['Práctica Profesional'],
};

// Periodismo: https://www.ucsc.cl/carreras/periodismo/
MALLAS_UCSC_EXTRA['UCSC-PERIODISMO']={
  1:['Fundamentos de la Comunicación','Comunicación en Español','Tecnologías de Información y Comunicación','Taller de Análisis del Presente','Taller de Trabajo Académico I','Imagen y Visualidad Aplicada','Comunicación en Inglés'],
  2:['Géneros y Tendencias Periodísticas','Periodismo y Sociedad','Arquitectura de la Información Digital','Contextos Histórico-Culturales Contemporáneos','Taller de Trabajo Académico II','Teorías y Enfoques de la Comunicación','Comunicación en Inglés II'],
  3:['Pensamiento y Criterio Periodístico','Comunicación y Estrategia en Organizaciones I','Contextos Histórico-Culturales de América Latina','Teoría Social Clásica','Fundamentos Filosóficos','Comunicación en Inglés III','Integración del Saber'],
  4:['Producción de Contenidos Escritos I','Producción de Contenidos Sonoros I','Producción de Contenidos Audiovisuales I','Contextos Histórico-Culturales de Chile','Comunicación y Estrategia en Organizaciones II','Fundamentos Teológicos','Comunicación en Inglés IV'],
  5:['Producción de Contenidos Escritos II','Producción de Contenidos Sonoros II','Producción de Contenidos Audiovisuales II','Fundamentos de la Investigación Social I','Derecho de la Información','Producción de Contenidos Multimedia I'],
  6:['Producción de Contenidos Escritos III','Producción de Contenidos Sonoros III','Producción de Contenidos Audiovisuales III','Ética y Comunicación Social','Fundamentos de la Investigación Social II','Producción de Contenidos Multimedia II','Comunicación y Estrategia en Organizaciones III'],
  7:['Fundamentos de la Investigación Social III','Pre-Práctica'],
  8:['Proyecto de Investigación','Deontología'],
  9:['Práctica Profesional'],
};

// Psicología: https://www.ucsc.cl/carreras/psicologia/
MALLAS_UCSC_EXTRA['UCSC-PSICOLOGIA']={
  1:['Historia y Fundamentos de la Psicología','Sociología','Fundamentos Filosóficos','Psicobiología','Antropología Cultural','Comunicación en Español','Comunicación en Inglés'],
  2:['Procesos Psicológicos','Epistemología de las Ciencias Sociales','Fundamentos Teológicos','Psicofisiología','Psicología del Desarrollo I','Taller Desarrollo Personal I','Enfoques Culturales en Salud y Cuidado'],
  3:['Enfoques Teóricos I','Bases para la Investigación Psicológica','Psicología del Aprendizaje','Neuropsicología','Psicología del Desarrollo II','Integración del Saber'],
  4:['Enfoques Teóricos II','Metodología Cuantitativa','Psicología Social I','Psicología de la Personalidad','Taller Desarrollo Personal II'],
  5:['Modelos Teóricos Contemporáneos en Psicología','Metodología Cualitativa','Psicología Social II','Psicopatología I','Psicodiagnóstico I'],
  6:['Procesos Psicoterapeúticos','Herramientas para la Intervención con Grupos','Psicodiagnóstico II','Psicopatología II','Liderazgo y Comunicación Efectiva'],
  7:['Clínica Infanto Juvenil','Psicología Comunitaria','Psicología Educacional I','Psicología Organizacional I','Competencias Laborales','Ética Profesional'],
  8:['Clínica Adultos','Psicología Jurídica y Forense','Psicología Educacional II','Psicología Organizacional II','Proyecto de Tesis'],
  9:['Tesis','Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Química Ambiental: https://www.ucsc.cl/carreras/quimica-ambiental/
MALLAS_UCSC_EXTRA['UCSC-QUIMICA-AMBIENTAL']={
  1:['Biología General','Introducción a las Matemáticas','Introducción a la Química Ambiental','Química General I','Comunicación en Español','Fundamentos Filosóficos'],
  2:['Biodiversidad','Álgebra','Química General II','Fundamentos Teológicos','Física I','Comunicación en Inglés'],
  3:['Ecología General','Cálculo','Química Inorgánica','Física II','Química Orgánica I','Integración de Saberes'],
  4:['Físico Química I','Bioestadística','Química Analítica','Química Orgánica II','Integración'],
  5:['Físico Química II','Bioquímica','Fundamentos de Limnología y Oceanografía','Análisis Instrumental I','Quimiometría'],
  6:['Microbiología','Química de Suelo','Análisis Instrumental II','Inglés Científico','Química de Aguas'],
  7:['Contaminación Ambiental','Química de Atmósfera','Operaciones Unitarias','Química de Sistemas Acuáticos','Legislación Ambiental','Práctica de Vinculación Laboral'],
  8:['Ecotoxicología','Procesos Industriales','Unidad de Investigación'],
  9:['Evaluación de Impacto Ambiental','Ética Profesional','Gestión Ambiental','Economía de Recursos Naturales y Medioambiente','Prevención de Riesgos y Manejo de Residuos'],
  10:['Trabajo de Titulación'],
};

// Química y Farmacia: https://www.ucsc.cl/carreras/quimica-y-farmacia/
MALLAS_UCSC_EXTRA['UCSC-QUIMICA-FARMACIA']={
  1:['Biología Celular','Física Farmacéutica','Matemáticas','Química General I','Introducción a la Química y Farmacia'],
  2:['Histología y Embriología Humana','Bioestadística','Cálculo','Química General II','Comunicación en Español','Fundamentos Filosóficos'],
  3:['Anatomía Humana','Fisicoquímica','Química Analítica','Química Orgánica','Fisiología General','Comunicación en Inglés'],
  4:['Taller Integrador de Fundamentos en Química y Farmacia','Análisis Instrumental','Biología Molecular y Fundamentos de Bioquímica','Química Orgánica Farmacéutica','Integración del Saber'],
  5:['Farmacología I','Epidemiología y Salud Pública','Farmacoquímica I','Administración Farmacéutica','Fisiopatología','Fundamentos Teológicos'],
  6:['Farmacología II','Bioquímica Clínica','Farmacoquímica II','Metodología de la Investigación','Bioética Ambiental'],
  7:['Práctica en Farmacia Comunitaria','Microbiología Clínica','Toxicología y Ecotoxicología','Tecnología Farmacéutica I','Innovación Farmacéutica y Emprendimiento en Salud'],
  8:['Ecofarmacovigilancia Ambiental y Sostenibilidad','Farmacia Clínica I','Farmacognosia y Fitoterapia','Tecnología Farmacéutica II'],
  9:['Práctica en Atención Primaria de Salud','Farmacia Clínica II','Farmacocinética Clínica','Biofarmacia'],
  10:['Farmacovigilancia y Tecnovigilancia','Atención Farmacéutica','Legislación Farmacéutica','Control y Aseguramiento de Calidad'],
  11:['Internado Farmacéutico'],
};

// Tecnología Médica: https://www.ucsc.cl/carreras/tecnologia-medica/
// Semestres comunes a las menciones; la mención se elige como otra opción.
MALLAS_UCSC_EXTRA['UCSC-TECNOLOGIA-MEDICA']={
  1:['Matemáticas','Química General y Orgánica','Biología Celular','Introducción a la Tecnología Médica','Comunicación en Inglés','Fundamentos Filosóficos'],
  2:['Bioestadística','Anatomía Humana','Bioquímica General','Introducción a la Administración','Comunicación en Inglés II','Biofísica'],
  3:['Epidemiología y Salud Pública','Histología Humana','Fisiología Humana','Introducción a la Inmunología','Psicología Aplicada','Fundamentos Teológicos'],
  4:['Fundamentos de la Enfermería','Farmacología General','Fisiopatología Humana','Infectología General','Integración','Bioética','Integración del Saber'],
};

// Tecnología Médica mención Bioanálisis Clínico, Hematología y Medicina Transfusional: https://www.ucsc.cl/carreras/tecnologia-medica/
MALLAS_UCSC_EXTRA['UCSC-TECNOLOGIA-MEDICA-BIOANALISIS-CLINICO-HEMATOLOGIA-MEDICINA-TRANSFUSIONAL']={
  1:['Matemáticas','Química General y Orgánica','Biología Celular','Introducción a la Tecnología Médica','Comunicación en Inglés','Fundamentos Filosóficos'],
  2:['Bioestadística','Anatomía Humana','Bioquímica General','Introducción a la Administración','Comunicación en Inglés II','Biofísica'],
  3:['Epidemiología y Salud Pública','Histología Humana','Fisiología Humana','Introducción a la Inmunología','Psicología Aplicada','Fundamentos Teológicos'],
  4:['Fundamentos de la Enfermería','Farmacología General','Fisiopatología Humana','Infectología General','Integración','Bioética','Integración del Saber'],
  5:['Química Clínica I','Microbiología Médica I','Gestión de Calidad y Bioseguridad en Laboratorio Clínico','Biología Molecular'],
  6:['Química Clínica II','Microbiología Médica II','Inmunología Aplicada','Técnicas Diagnósticas Moleculares'],
  7:['Hematología I','Parasitología Médica','Inmunohematología','Introducción a la Investigación','Gestión Estratégica en Salud'],
  8:['Hematología II','Integración Pre-Internado para Laboratorio','Medicina Transfusional','Metodología de la Investigación'],
  9:['Infección Asociada a Atención en Salud','Gestión y Administración en Salud','Proyecto de Investigación Aplicada'],
  10:['Internado Mención Bioanálisis Clínico, Hematología y Medicina Transfusional'],
};

// Tecnología Médica mención Imagenología y Física Médica: https://www.ucsc.cl/carreras/tecnologia-medica/
MALLAS_UCSC_EXTRA['UCSC-TECNOLOGIA-MEDICA-IMAGENOLOGIA-FISICA-MEDICA']={
  1:['Matemáticas','Química General y Orgánica','Biología Celular','Introducción a la Tecnología Médica','Comunicación en Inglés','Fundamentos Filosóficos'],
  2:['Bioestadística','Anatomía Humana','Bioquímica General','Introducción a la Administración','Comunicación en Inglés II','Biofísica'],
  3:['Epidemiología y Salud Pública','Histología Humana','Fisiología Humana','Introducción a la Inmunología','Psicología Aplicada','Fundamentos Teológicos'],
  4:['Fundamentos de la Enfermería','Farmacología General','Fisiopatología Humana','Infectología General','Integración','Bioética','Integración del Saber'],
  5:['Exploración Diagnóstica por Imágenes I','Anatomía Radiológica','Radiobiología y Protección Radiológica','Fundamentos Físicos y Control de Calidad en Equipos Imagenológicos'],
  6:['Exploración Diagnóstica por Imágenes II','Patología Radiológica','Física de las Radiaciones y Dosimetría','Técnicas Imagenológicas Específicas'],
  7:['Medicina Nuclear y Radiofármacos','Radioterapia','Fundamentos Físicos y Control de Calidad en Equipos de Radioterapia y Medicina Nuclear','Introducción a la Investigación','Gestión Estratégica en Salud'],
  8:['Tomografía Computada','Resonancia Magnética','Integración Pre-Internado para Imagenología','Ecografía','Metodología de la Investigación'],
  9:['Infección Asociada a la Atención en Salud','Gestión y Administración en Salud','Proyecto de Investigación Aplicada'],
  10:['Internado Mención Imagenología y Física Médica'],
};

// Tecnología Médica mención Oftalmología y Optometría: https://www.ucsc.cl/carreras/tecnologia-medica/
MALLAS_UCSC_EXTRA['UCSC-TECNOLOGIA-MEDICA-OFTALMOLOGIA-OPTOMETRIA']={
  1:['Matemáticas','Química General y Orgánica','Biología Celular','Introducción a la Tecnología Médica','Comunicación en Inglés','Fundamentos Filosóficos'],
  2:['Bioestadística','Anatomía Humana','Bioquímica General','Introducción a la Administración','Comunicación en Inglés II','Biofísica'],
  3:['Epidemiología y Salud Pública','Histología Humana','Fisiología Humana','Introducción a la Inmunología','Psicología Aplicada','Fundamentos Teológicos'],
  4:['Fundamentos de la Enfermería','Farmacología General','Fisiopatología Humana','Infectología General','Integración','Bioética','Integración del Saber'],
  5:['Anatomía y Morfofisiología del Globo Ocular','Óptica Oftalmológica','Estrabismo I','Fisiología y Estudio del Glaucoma I','Gestión de Calidad en Oftalmología'],
  6:['Fisiopatología del Polo Anterior','Aplicaciones Clínicas Optométricas I','Estrabismo II','Estudio del Glaucoma II'],
  7:['Retina e Imagenología Ocular','Aplicaciones Clínicas Optométricas II','Estudio y Tratamiento Ortóptico y Pleóptico','Gestión Estratégica en Salud','Introducción a la Investigación'],
  8:['Técnicas de Apoyo en Cirugía Refractiva','Atención Primaria en Oftalmología','Neuroftalmología','Integración Pre-Internado para Oftalmología','Metodología de la Investigación'],
  9:['Infección Asociada a Atención en Salud','Gestión y Administración en Salud','Proyecto de Investigación Aplicada'],
  10:['Internado Mención Oftalmología y Optometría'],
};

// Trabajo Social: https://www.ucsc.cl/carreras/trabajo-social/
MALLAS_UCSC_EXTRA['UCSC-TRABAJO-SOCIAL']={
  1:['Introducción al Trabajo Social','Habilidades para el Trabajo Académico','Psicología General','Antropología Cultural','Comunicación en Español','Nociones de Derecho','Comunicación en Inglés'],
  2:['Enfoques Transversales para la Intervención Social','Fundamentos Filosóficos','Psicología del Desarrollo','Sociología','Problemática Social Contemporánea','Derechos Humanos','Comunicación en Inglés II'],
  3:['Intervención Social I','Fundamentos Teológicos','Psicología Social','Teoría Social Clásica','Desigualdad Social y Pobreza','Legislación Familiar, Infancia y Adolescencia'],
  4:['Intervención Social II','Ética para el Trabajo Social','Planificación y Gestión Social','Teoría Social Contemporánea','Estado y Política Pública','Legislación Laboral y Seguridad Social'],
  5:['Intervención Social III','Trabajo Social y Salud Mental','Formulación y Desarrollo de Proyectos Sociales','Investigación Social Cuantitativa','Política Social I'],
  6:['Evaluación de la Intervención Social','Análisis Cuantitativo de Datos Sociales','Manejo de Fuentes para el Trabajo Social','Investigación Social Cualitativa','Política Social II'],
  7:['Práctica Intermedia I','Sistematización de Experiencias','Análisis Cualitativo de Datos Sociales','Integración del Saber'],
  8:['Práctica Intermedia II','Proyecto de Tesis','9° Semetre','Práctica Profesional I','Tesis'],
  10:['Práctica Profesional II'],
};
