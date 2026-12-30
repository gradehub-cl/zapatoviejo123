// Mallas curriculares UDP, una por carrera y plan. Se carga BAJO DEMANDA igual
// que las de las otras universidades: solo le sirve a quien estudia en la
// Universidad Diego Portales.
//
// Informática y Telecomunicaciones va con el plan ramo por ramo de su escuela,
// con el programa de cada uno (eit.udp.cl/asignaturas, leído el 2026-11-28),
// en sus dos planes con estudiantes: la malla 2026 y la malla 2020.
//
// Las otras 46 carreras traen la malla de su ficha de admisión 2026
// (admision.udp.cl/carrera/<carrera>/, leída el 2026-12-08), que es la del PDF
// «Descargar malla» de cada ficha: semestre y nombre, sin siglas ni créditos.
// Cuando una ficha mezcla varias menciones en los mismos semestres (Ingeniería
// Comercial desde 7°, Tecnología Médica desde 4°, Ingeniería en Administración
// de Empresas desde 6°), solo van los semestres comunes: no se adivina a qué
// mención es cada ramo. Fuera, además de lo de abajo, los optativos, electivos
// y «de Profundización N», las prácticas sueltas y los cursos de Inglés General
// sin número (casilleros que se repiten). Las prácticas con nombre propio, los
// internados y las clínicas quedan: son cursos con nota. Un ramo que la ficha
// repite (internados anuales, talleres Latitud Sur/Internacional) queda solo
// la primera vez.
//
// En Informática y Telecomunicaciones el semestre sale de la lista por semestre
// de la página de asignaturas y del folleto de cada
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

// ─── Resto de las carreras: malla de admisión 2026 ───────────────────────────
// Ver la cabecera y docs/mallas-udp.md: sin siglas, solo el semestre y el nombre.

// PEDAGOGIA-MEDIA-EN-MATEMATICA_2026-1.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-MEDIA-EN-MATEMATICA']={
  1:['Aprendizaje y Desarrollo en la Adolescencia','Curriculum en el Sistema Escolar Chileno','Didáctica de la Estadística y Probabilidades','Didáctica del Álgebra y Funciones','Políticas Educativas y Prácticas Docentes en la Enseñanza Media','Práctica y Reflexión Docente I'],
  2:['Didáctica de la Geometría','Evaluación en Matemática','Pensamiento Computacional y Programación','Práctica y Reflexión Docente II','Proyecto STEM'],
};

// PEDAGOGIA-EDUCACION-PARVULARIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-EN-EDUCACION-PARVULARIA']={
  1:['Construcción de la Identidad Profesional Docente','Creatividad y Juego','Curriculum en la Educación Parvularia','Literatura Infantil','Psicología del Desarrollo y Neurociencias'],
  2:['Evaluación para el Aprendizaje 1','Expresión y Apreciación Artística','Identidad y Autonomía para el Desarrollo Socioemocional','Psicología del Aprendizaje'],
  3:['Adquisición del Lenguaje','Estrategia de Apoyo para la Inclusión','Pensamiento Matemático en la Infancia','Psicomotricidad Infantil'],
  4:['Construcción del Conocimiento Matemático 1: Aditivos y Patrones','Derechos de la Niñez y Rol de las Familias','Desarrollo del Lenguaje','Formación Práctica 1: Nivel Sala Cuna'],
  5:['Alfabetización Emergente','Ciudadanía y Convivencia Infantil en Contextos Diversos','Construcción Conocimiento Matemático 2: Formas y Espacios','Formación Práctica 2: Niveles Medios / Transición','Políticas Públicas y Liderazgo'],
  6:['Comprensión del Mundo Sociocultural','Evaluación para el Aprendizaje 2','Exploración de la Naturaleza y el Medio Ambiente','Formación Práctica 3: Niveles Medios / Transición','Metodología de Investigación en Contexto Educativo'],
  7:['Gestión de Aulas Inclusivas e Interculturales en Educ. Parvularia','Proyecto de Investigación en Contextos Educativos'],
  8:['Seminario de Título'],
};

// PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA_2026.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA']={
  1:['Aprendizaje y Desarrollo I','Construcción de la Identidad Docente','Curriculum de la Educación Básica','Formación Ciudadana y Derechos Humanos','Literatura Infantil'],
  2:['Aprendizaje y Desarrollo II','Fundamentos de Enseñanza de las Ciencias Naturales','Fundamentos para la Enseñanza de la Lengua I','Números y su Didáctica I'],
  3:['Ciencias Naturales y su Didáctica: Tierra, Universo y Medio Ambiente','Estudios Sociales: Fundamentos de la Didáctica de la Historia y las Ciencias Sociales','Evaluación para el Aprendizaje I','Fundamentos para la Enseñanza de la Lengua II','Geometría, Medición y su Didáctica I'],
  4:['Ciencias Naturales y su Didáctica: Ciencias de la Vida','Comunicación Oral y su Didáctica','Educación Inclusiva y Diversidad','Estudios Sociales: Enseñanza de la Geografía y de Conceptos Económicos en Educación Básica','Números y su Didáctica II','Práctica Inicial en Matemática'],
  5:['Alfabetización Inicial y su Didáctica','Álgebra y su Didáctica','Ciencias Naturales y su Didáctica: Energía y Materia','Evaluación para el Aprendizaje II','Práctica Inicial en Lenguaje'],
  6:['Estudios Sociales: Enseñanza de la Historia en Educación Básica','Geometría, Medición y su Didáctica II','Investigación en el Contexto Educativo','Lectura y su Didáctica','Práctica Interdisciplinar con Foco en Ciencias Naturales y Estudios Sociales'],
  7:['Datos y Azar y su Didáctica','Escritura y su Didáctica','Práctica de Proyecto Interdisciplinar','Proyectos de Investigación en Educación'],
  8:['Gestión de Aulas Inclusivas e Interculturales','Política Educativa','Práctica en Investigación e Innovación Educativa'],
  9:['Jefatura de Curso y Trabajo con Familias'],
  10:['Orientación para el Bienestar Integral'],
};

// INGENIERIA-CIVIL-INDUSTRIAL_2026-1.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Introducción a la Ingeniería','Introducción al Álgebra','Introducción al Cálculo','Programación','Química'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Herramientas de Programación en Ingeniería Industrial','Mecánica'],
  3:['Cálculo en Varias Variables','Calor y Ondas','Ecuaciones Diferenciales','Introducción a la Economía'],
  4:['Electromagnetismo y Física Moderna','Ingeniería Económica','Optimización','Probabilidades y Estadísticas'],
  5:['Inferencia Estadística','Mecánica de Fluidos','Microeconomía','Modelos Estocásticos'],
  6:['Finanzas','Ingeniería de Datos','Producción','Termodinámica'],
  7:['Econometría','Gestión Energética','Logística','Simulación','Teoría Organizacional'],
  8:['Ciencia de Datos','Evaluación de Proyectos','Gestión de Innovación','Gestión de Procesos','Gestión Estratégica','Organización Industrial'],
  9:['Taller de Ingeniería I'],
  10:['Taller de Ingeniería II'],
};

// PEDAGOGIA-EN-EDUCACION-DIFERENCIAL_2026.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL-CON-MENCION-EN-DESARROLLO-COGNITIVO']={
  1:['Aprendizaje y Desarrollo Humano','Educación Especial y Educación Inclusiva: Dilemas y Desafíos','Fundamentos de la Práctica Docente','Identidad, Corporalidad y Movimiento','Inglés General 1','Literatura Infantil'],
  2:['Curriculum y Evaluación para la Educación Inclusiva I','Educación Artística como Herramienta para la Inclusión','Formación Práctica 1: Ambientes Activo-Modificantes en Primera Infancia','Fundamentos para la Enseñanza de la Lengua I','Inglés General 2','Números y su Didáctica I'],
  3:['Accesibilidad 1: Tecnología Asistivas y SCAA','Ciencias Naturales y su Didáctica','Formación Práctica 2: Funcionamiento Cognitivo e Interacciones Para el Aprendizaje','Fundamentos para la Enseñanza de la Lengua II','Geometría, Medición y su Didáctica I','Inglés General 3'],
  4:['Accesibilidad 2: Introducción al Sistema Braille y Lengua de Señas','Calidad de Vida y Autodeterminación','Comunicación Oral y su Didáctica','Curriculum y Evaluación para la Educación Inclusiva II','Formación Práctica 3: Funcionamiento Cognitivo e Interacciones para el Aprendizaje','Números y su Didáctica II'],
  5:['Alfabetización Inicial y su Didáctica','Álgebra y su Didáctica','Desarrollo socioemocional, Afectividad y Sexualidad','Evaluación Psicopedagógica Dinámica','Formación Práctica 4: Diseños Inclusivos e Interacciones para el Aprendizaje'],
  6:['Formación Práctica 5: Interacciones para el Aprendizaje en la Evaluación Dinámica','Geometría, Medición y su Didáctica II','Investigación en el Contexto Educativo','Lectura y su Didáctica','Perspectivas Actuales sobre Discapacidad'],
  7:['Datos y Azar y su Didáctica','Educación Intercultural e Interseccionalidad','Escritura y su Didáctica','Formación Práctica 6: Gestión de Aulas y Escuelas Inclusivas. Proyectos de Investigación','Inclusión Educativa en Enseñanza Media'],
  8:['Estudios Sociales y su Didáctica','Familias, Apoyos y Colaboración en Educación Inclusiva','Formación Práctica 7: Investigación para la Inclusión','Sistema y Políticas Educativas'],
  9:['Práctica Profesional 1: Diversificación de la Enseñanza y Adecuación Curricular'],
  10:['Práctica Profesional 2: Colaboración para la Participación y el Aprendizaje'],
};

// PEDAGOGIA-EN-INGLES_2026.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-EN-INGLES']={
  1:['Construcción de la Identidad Profesional Docente','English I','Introduction to Linguistics','Psicología del Desarrollo','Sistema Educativo y Currículum Escolar'],
  2:['English II','Language Foundations I: Lexical Development','Psicología del Aprendizaje'],
  3:['EFL Applied Linguistics','English III','Indagación en el Trabajo Docente y Acercamiento a la Escuela','Language Foundations II: Lexico Grammar I'],
  4:['English IV','Language Foundations III: Grammar II','Language Foundations IV: Phonology','TEFL Methogology: Theories and Strategies'],
  5:['English V','Práctica Inicial I','TEFL Methodolody: Lesson Planning and Formative Assessment','TEFL Methodology: Diversity and Inclusion'],
  6:['English VI','Liderazgo Pedagógico en la Escuela','Práctica Inicial II','TEFL Methodology: Secondary','TEFL Methodology: Young Learners'],
  7:['Assessment for Learning','English Speaking Countries’ Culture I','English VII','Gestión de Aula','Práctica Intermedia I'],
  8:['Curriculum and Planning','English Speaking Countries’ Culture II','English VIII','Práctica Intermedia II','Research Methodology'],
  9:['Applied Research in TEFL','Writing Academic Purposes'],
  10:['Seminario de Titulación'],
};

// ODONTOLOGIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-ODONTOLOGIA']={
  1:['Bases Biológicas y Químicas para la Odontología','Experiencia Inmersiva Odontológica','Liderazgo y Trabajo en Equipo','Morfofunción General'],
  2:['Bases Bioéticas para la Salud','Bases para la Clínica en Odontología I','Bioquímica Oral','Morfofunción de Cabeza y Cuello'],
  3:['Bases para la Clínica en Odontología II','Microbiología Oral','Morfofunción aplicada a la Clínica','Patología General'],
  4:['Bases para la Clínica en Odontología III','Clínica de Diagnóstico y Prevención en Periodoncia','Fisiopatología','Imagenología Oral I','Psicología y Comunicación para la Salud','Salud Pública y Epidemiología'],
  5:['Clínica de Cirugía Oral','Clínica de Diagnóstico y Prevención en Cariología','Clínica de Endodoncia','Clínica de Rehabilitación y Oclusión','Farmacología Sistémica y Odontológica','Patología Oral I'],
  6:['Clínica de Odontopediatría y Ortodoncia','Clínicas Integradas I','Patología Oral II','Promoción y Prevención en Salud Pública'],
  7:['Clínica Integrada de Odontopediatría y Ortodoncia I','Clínicas Integradas II','Imagenología Oral II','Profesionalismo y Bioética'],
  8:['Clínica Integrada de Odontopediatría y Ortodoncia II','Clínicas Integradas III','Odontología Legal y Forense'],
  9:['Clínica de Odontogeriatría','Clínica Integrada de Odontopediatría y Ortodoncia III','Clínicas Integradas IV','Gestión y Salud Digital'],
  10:['Clínica de Cuidados Especiales en Odontología','Internado I','Investigación e Innovación','Tecnologías Emergentes en Salud'],
  11:['Internado II','Protección Radiológica','Proyecto de Título'],
  12:['Trabajo de Título'],
};

// PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES_2026.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES']={
  1:['Aprendizaje y Desarrollo en la Adolescencia I','Currículum en el Sistema Escolar Chileno','Didáctica de la Historia, Geografía y Ciencias Sociales I','Evaluación de la Historia, Geografía y Ciencias Sociales I','Políticas Educativas y Prácticas Docentes en la Enseñanza','Práctica y Reflexión Docente I'],
  2:['Aprendizaje y Desarrollo en la Adolescencia II','Didáctica de la Historia, Geografía y Ciencias Sociales II','Evaluación de la Historia, Geografía y Ciencias Sociales II','Práctica y Reflexión Docente II','Seminario de Titulación'],
};

// PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION_2026.pdf
MALLAS_UDP_EXTRA['UDP-PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION']={
  1:['Aprendizaje y Desarrollo en la Adolescencia I','Currículum en el Sistema Escolar Chileno','Didáctica de la Escritura, Lectura y Oralidad','Evaluación de la Escritura, Lectura y Oralidad','Políticas Educativas y Prácticas Docentes en la Enseñanza Media','Práctica y Reflexión Docente I'],
  2:['Aprendizaje y Desarrollo en la Adolescencia II','Didáctica de la Literatura','Evaluación de la Literatura','Práctica y Reflexión Docente II','Seminario de Titulación'],
};

// OBSTETRICIA-Y-NEONATOLOGIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-OBSTETRICIA-Y-NEONATOLOGIA']={
  1:['Bases Científicas del Funcionamiento Humano','Cuidados en Salud Mental','Fundamentos de la Matronería','Salud con Perspectiva de Género'],
  2:['Clínica de PAM','Morfofunción I','Salud Sexual Integral'],
  3:['Atención en Salud Reproductiva','Cuidado Integral de la/el RN Sano','Cuidado Integral en el Periodo Grávido Puerperal','Morfofunción II'],
  4:['Abordaje Integral de Patologías Frecuentes','Cuidado del Alto Riesgo Obstétrico','Cuidado Integral de la/el RN con Patologías','Salud Familiar'],
  5:['Clínica Integrada en Matronería Fisiológica','Gestión en Salud'],
  6:['Atención Ginecológica y Gineco-oncológica','Bioética y Aspectos Legales de la Profesión','Cuidados Perinatales de Alto Riesgo'],
  7:['Calidad y Seguridad en Salud','Fundamentos de la Investigación','Integrado Disciplinar Basado en Simulación'],
  8:['Clínica Integrada en Matronería Patológica','Innovación en Salud','Investigación Aplicada'],
  9:['Internado de APS','Internado de Ginecología','Internado de Neonatología','Internado de Obstetricia'],
  10:['Internado APS'],
};

// INGENIERIA-CIVIL-EN-OBRAS-CIVILES_2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-CIVIL-EN-OBRAS-CIVILES']={
  1:['Introducción a la Ingeniería','Introducción al Álgebra','Introducción al Cálculo','Programación','Química'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Ingeniería de Materiales','Mecánica'],
  3:['Cálculo en Varias Variables','Calor y Ondas','Ecuaciones Diferenciales','Estática'],
  4:['Edificación','Electromagnetismo y Física Moderna','Mecánica de Fluidos','Mecánica de Sólidos','Probabilidades y Estadísticas'],
  5:['Análisis Estructural','Hidráulica','Taller de Ingeniería I','Topografía'],
  6:['Diseño Estructural','Hidrología','Ingeniería Ambiental','Tecnología de los Materiales'],
  7:['Administración de Proyectos','Diseño en Acero','Diseño en Hormigón','Hidráulica Urbana','Mecánica de Suelos'],
  8:['Diseño Hidráulico','Fundaciones','Ingeniería Sísmica','Planificación de Proyectos','Taller de Ingeniería II'],
  9:['Economía y Costos','Tecnologías de la Información'],
  10:['Diseño de Caminos','Taller de Ingeniería III'],
};

// PERIODISMO_2026.pdf
MALLAS_UDP_EXTRA['UDP-PERIODISMO']={
  1:['Actualidad I','Chile Contemporáneo','Comunicación y Realidad','Digital I: Narración Digital','Historia del Periodismo Chileno','Redacción General','Taller de Noticias y Medios'],
  2:['Actualidad II','Digital II: Multimedia y Redes','Instituciones y Democracia','Lenguaje Audiovisual y Guion','Paradigmas de la Comunicación','Redacción Periodística'],
  3:['Actualidad III','Caja de Herramientas Periodísticas','Ética y Legislación Periodística','Investigación en Comunicación Social I','Pensamiento Crítico y Argumentación','Periodismo Radial y Podcast'],
  4:['Actualidad IV','Audiovisual I: Taller de Creación de Contenidos','Investigación en Comunicación Social II','Laboratorio de Medios I','Periodismo Político'],
  5:['Actualidad V','Audiencias y Opinión Pública','Audiovisual II: Programas y Noticieros','Comunicación Organizacional','Digital III: Periodismo de Datos','Taller de Entrevistas y Perfiles'],
  6:['Actualidad VI','Audiovisual III: Realización y Producción','Comunicación Estratégica','Emprendimiento y Gestión','Periodismo Económico','Taller de Crónicas y Reportajes'],
  7:['Actualidad VII','Audiovisual IV: Documental Periodístico','Comunicación y Asuntos Públicos','Creación de Productos Periodísticos','Taller de Periodismo de Investigación'],
  8:['Actualidad VIII','Laboratorio de Medios II','Periodismo Internacional'],
  9:['Medios, Innovación y Futuro','Proyecto de Título'],
};

// LITERATURA-CREATIVA_2026-1.pdf
MALLAS_UDP_EXTRA['UDP-LITERATURA-CREATIVA']={
  1:['Análisis de Textos Literarios','Gramática I','Latín I','Metodología de la Investigación Literaria','Seminario Shakespeare','Taller de Escritura'],
  2:['Gramática II','Latín II','Literatura Española I','Literatura Occidental I','Taller de Introducción a la Narrativa','Teoría Literaria I'],
  3:['Lingüística I','Literatura Occidental II','Seminario del Quijote','Taller de Ensayo','Teoría Literaria II'],
  4:['Lingüística II','Literatura Española II','Literatura Hispanoamericana I','Literatura Occidental III','Taller de Introducción a la Poesía'],
  5:['Literatura Hispanoamericana II','Literatura Occidental IV','Narrativa Chilena','Taller de Guion Audiovisual'],
  6:['Edición de Textos','Escritura Avanzada','Estética General','Literatura Hispanoamericana III','Taller de Revistas'],
  7:['Literaturas Asiáticas','Poesía Chilena','Producción Editorial','Taller de Titulación I','Traducción Literaria'],
  8:['Taller de Crítica Literaria','Taller de Titulación II'],
};

// PUBLICIDAD_2026.pdf
MALLAS_UDP_EXTRA['UDP-PUBLICIDAD']={
  1:['Ética y Legislación','Imagen y Cultura','Laboratorio de Publicidad','Marketing Estratégico','Taller de Imagen y Retoque Digital'],
  2:['Creación y Narrativa','Laboratorio de Narrativa de Marca','Marketing Metrics','Taller de Video y Animación Digital','Teoría e Investigación en Comunicación'],
  3:['Economía de la Empresa','Laboratorio de Metodologías Creativas','Narrativa Publicitaria','Taller de Integración Gráfica y Audiovisual','Técnicas Cualitativas y Análisis de la Comunicación Publicitaria'],
  4:['Análisis y Estrategia de Branding','Etnografía del Consumo','Gestión de Emprendimientos Publicitarios','Laboratorio de Branding','Storytelling y Guion','Taller de Análisis y Gestión de Contenido Digital'],
  5:['Comunicación Electoral y Gubernamental','Comunicación Estratégica Interna','Estrategia y Creatividad en Medios','Laboratorio Transmedia','Técnicas Cuantitativas y Audiencias'],
  6:['Analítica y Audiencia Digitales','Laboratorio de Comunicación Integrada','Seminario de Investigación Publicitaria','Sostenibilidad y Comunicación Estratégica Externa','Taller de Diseño y Plataformas Digitales I'],
  7:['Clínica Profesional','Portafolio y Marca Personal','Taller de Diseño y Plataformas Digitales II'],
};

// DERECHO_2026.pdf
MALLAS_UDP_EXTRA['UDP-DERECHO']={
  1:['Comunicación Oral','Fundamentos Histórico-Sociales del Derecho Privado','Instituciones Políticas y Derechos Humanos','Introducción al Sistema de Justicia','Taller de Investigación y Escritura Legal','Taller de Razonamiento Jurídico'],
  2:['Derecho Constitucional Orgánico','Instituciones Fundamentales de todo Procedimiento','Introducción al Derecho I','Persona y Acto Jurídico'],
  3:['Derechos Fundamentales','Derechos Reales y Derecho Inmobiliario','Introducción al Derecho II','Procedimientos Civiles Contenciosos'],
  4:['Derecho de las Obligaciones','Derecho Penal Parte General I','Economía y Derecho','Taller Destrezas Litigación Oral'],
  5:['Derecho Comercial','Derecho de Daños','Derecho Internacional Público','Derecho Penal Parte General II','Derecho Regulatorio'],
  6:['Contratos','Derecho Administrativo','Derecho Penal Parte Especial','Derecho Societario'],
  7:['Derecho de Familia y Sucesorio','Derecho del Trabajo','Derecho Tributario','Derecho y Medio Ambiente','Proceso Penal','Taller de Negociación en Procesos Colaborativos'],
  8:['Clínicas Jurídicas (o Pasantía Supervisada)'],
  9:['Filosofía del Derecho','Seminario de Investigación y Escritura Jurídica Avanzada'],
  10:['Ética y Responsabilidad Profesional en la Abogacía','Programa de Integración y Preparación de Licenciatura','Taller de Inserción y Emprendimiento Profesional'],
};

// CONTADOR-AUDITOR-CONTADOR-PUBLICO-2026.pdf
MALLAS_UDP_EXTRA['UDP-CONTADOR-AUDITOR-CONTADOR-PUBLICO']={
  1:['Expresión y Comunicación','Matemáticas I: Administración y Negocios','Sistemas de Información y Comunicación I','Sociedad y Entorno Legal de la Empresa','Sociedad, Organización, Empresas y Personas'],
  2:['Administración de Empresas','Ética Profesional y Responsabilidad Social Empresarial','Matemáticas II Administración y Negocios','Principios de Contabilidad IFRS','Sistemas de Información y Comunicación II'],
  3:['Derecho del Trabajo y Seguridad Social','Matemáticas III Administración y Negocios','Procesos Contabilidad Básica IFRS','Sociedad y Entorno Microeconómico'],
  4:['Contabilidad y Procesos de Costos','Derecho Tributario','Finanzas de la Empresas Corto Plazo','Inducción Laboral Profesional','Procesos Contabilidad Intermedia IFRS','Sociedad y Entorno Macroeconómico'],
  5:['Comportamiento Organizacional','Derecho Tributario Empresas','Estadísticas: Auditoría y Negocios','Gestión y Control Presupuestario','Inglés Específico','Procesos Contabilidad Superior IFRS'],
  6:['Derecho Tributario Personas','Finanzas de la Empresa Largo Plazo','Gestión en Auditoría I','Procesos Contabilidad Avanzada IFRS','Sistemas de Información y Comunicación III'],
  7:['Auditoría y Seguridad Sistemas de Información (TI)','Auditorías Tributaria','Dirección Estratégica de Empresas','Finanzas Corporativas','Gestión en Auditoria II'],
  8:['Auditoría Forense, Fraude y Delitos Económicos','Auditorias Especiales','Control de Gestión Estratégico y Operacional','Gestión de Riesgos'],
  9:['Metodología de la Investigación'],
  10:['Juego de Auditoría Basado en Riesgos','Seminario de Título'],
};

// INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL_2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL']={
  1:['Introducción a la Ingeniería','Introducción al Álgebra','Introducción al Cálculo','Programación','Química'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Mecánica','Programación Avanzada'],
  3:['Cálculo en Varias Variables','Calor y Ondas','Data Science: Datos y Visualización','Ecuaciones Diferenciales','Estructuras de Datos y Algoritmos'],
  4:['Bases de Datos','Electromagnetismo y Física Moderna','Fundamentos de Computación','Probabilidades y Estadísticas','Redes de Datos'],
  5:['Big Data','Modelos Estocásticos y Simulación','Optimización','Proyecto de Integración I'],
  6:['Algoritmos e Integración de Sistemas','Computación Científica','Gestión de Proyectos','Gestión Organizacional','Introducción a la Economía'],
  7:['Fundamentos de Ingeniería y Arquitectura de Software','Inferencia Estadística','Inteligencia Artificial','Seguridad y Gobernanza de Datos'],
  8:['Arquitecturas para IN','Evaluación de Proyectos','Inteligencia Artificial Avanzada','Métodos Econométricos'],
  9:['DS en Sector Industrial I','DS en Sector Industrial II','Retos en Inteligencia Artificial'],
  10:['Proyecto de Integración II'],
};

// ENFERMERIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-ENFERMERIA']={
  1:['Bases Teóricas de la Enfermería I','Biología','Primeros Auxilios','Psicología Evolutiva','Química'],
  2:['Bases Teóricas de la Enfermería II','Bioquímica','Comunicación y Educación en Salud','Morfofunción I'],
  3:['Competencias Genéricas para el Desarrollo Profesional','Cuidados de Enfermería I','Microbiología Integrada','Morfofunción II'],
  4:['Bioestadística','Cuidados de Enfermería II','Enfermería en Salud Mental','Farmacología en Enfermería','Fisiopatología en Enfermería'],
  5:['Bioética y Legislación en Enfermería','Enfermería en Psiquiatría','Gestión del Cuidado en la Persona Adulta en el Área Hospitalaria','Salud Pública'],
  6:['Enfermería Basada en Evidencia','Enfermería del Adulto Mayor y Psicogeriatría','Gestión del Cuidado en la Comunidad I','Gestión y Liderazgo en Enfermería'],
  7:['Calidad, Seguridad y Gestión de Proyectos en Enfermería','Gestión del Cuidado en la Comunidad II','Metodología de la Investigación I'],
  8:['Cuidados de Enfermería a Personas en Unidades Críticas y de Urgencia','Enfermería y Medicina Integrativa','Gestión del Cuidado Infanto-Juvenil Intrahospitalaria','Metodología de la Investigación II'],
  9:['Internado Comunitario','Internado en Unidades Críticas y de Urgencias'],
  10:['Internado Intrahospitalario'],
};

// llll.pdf
MALLAS_UDP_EXTRA['UDP-DISENO']={
  1:['Comunicación Visual','Dibujo y Observación','Experimentación Material','Laboratorio FAAD','Taller I Exploración Creativa','Visualidad y Cultura'],
  2:['Cultura del Diseño','Geometría Aplicada','Medios de Expresión Digital','Procesos Productivos','Taller II Exploración Creativa'],
  3:['Análisis Crítico del Diseño','Fabricación Digital','Pensamiento Computacional','Taller III Problema y Concepto','Tipografía y Diagramación'],
  4:['Discusiones Contemporáneas','Diseño Informado','Experimentación Audiovisual','Taller IV Problema y Concepto'],
  5:['Gestión y Emprendimiento','Laboratorio Interdisciplinar I','Taller Internacional / Latitud Sur'],
  6:['Diseño Crítico y Estratégico','Investigación en Diseño','Laboratorio Interdisciplinar II'],
  7:['Herramientas de Investigación','Innovación y Escenarios Futuros','Laboratorio Interdisciplinar III'],
  8:['Formulación de Proyectos','Laboratorio Interdisciplinario IV'],
  9:['Seminario de Título'],
  10:['Proyecto de Título'],
};

// CINE-DE-ANIMACION-2026.pdf
MALLAS_UDP_EXTRA['UDP-CINE-DE-ANIMACION']={
  1:['Dibujo','Edición Digital de Imagen y Sonido','Historia y Estética del Cine','Introducción a la Narrativa','Lenguaje Audiovisual','Taller de Introducción al Stop-Motion'],
  2:['Arte y Práctica Digital','Dibujo de Anatomía Dinámica','Principios de la Animación Aplicados al 2D','Storyboard y Animatic','Taller Animación Stop-Motion'],
  3:['Dirección de Animación y Layout','Diseño de Personajes y Fondos','Historia y Estética de la Animación','Pipeline y Producción de Proyectos Animados','Taller de Animación 2D I'],
  4:['Guion de Series','Modelado y Texturización 3D','Principios de la Animación Aplicados al 3D','Taller de Animación 2D II'],
  5:['Cinematografía, Color y Render 3D','Esqueletos y control de personajes 3D (Rigging)','Guion de Cine de Ficción','Producción Ejecutiva','Taller de Animación 3D I'],
  6:['Actuación para Personajes Animados (Acting)','Composición Digital y VFX','Dirección de Arte y Desarrollo Visual (Look Dev)','Guion de Videojuegos','Taller de Animación 3D II'],
  7:['Investigación para la Creación Audiovisual','Taller de Hibridación Stop-Motion, 2D y 3D'],
  8:['Laboratorio de Animación Experimental','Seminario de Título'],
  9:['Proyecto de Título'],
};

// MEDICINA_2026-1-1.pdf
MALLAS_UDP_EXTRA['UDP-MEDICINA']={
  1:['Bases Científicas de la Medicina','Mecanismos Celulares en Salud y Enfermedad','Pensamiento Crítico','Técnicas Avanzadas de Aprendizaje','Vivencias de la Medicina 1'],
  2:['Bases Estructurales y Funcionales 1','Psicología Médica','Vivencias de la Medicina 2'],
  3:['Bases Estructurales y Funcionales 2','Bioestadística','Bioética','Introducción a la Práctica Clínica'],
  4:['Bases Estructurales y Funcionales 3','Epidemiología','Introducción al Razonamiento Clínico','Morfofisiopatología 1'],
  5:['Metodología de la Investigación Clínica 1','Morfofisiopatología 2','Salud Pública','Semiología'],
  6:['Integrado Médico Quirúrgico 1','Metodología de la Investigación Clínica 2','Microbiología Clínica','Salud Digital'],
  7:['Integrado Médico Quirúrgico 2','Morfofisiopatología 3'],
  8:['Administración y Gestión en Salud 1','Integrado Médico Quirúrgico 3','Salud Sexual y Reproductiva'],
  9:['Administración y Gestión en Salud 2','Ginecología y Obstetricia','Órganos de los Sentidos 1','Pediatría','Salud Mental y Psiquiatría 1'],
  10:['Medicina Legal','Órganos de los Sentidos 2','Salud Mental y Psiquiatría 2'],
  11:['Integrado Médico Quirúrgico 4.a','Internado de Cirugía','Internado de Salud Mental y Psiquiatría','Internado Electivo','Internado Integral de Salud Comunitaria','Internado Medicina Interna y Geriatría'],
  12:['Integrado Médico Quirúrgico 4.b'],
  13:['Integrado Médico Quirúrgico 5.a','Internado de Urgencias','Internado Ginecología/Obstetricia','Internado Pediatría'],
  14:['Integrado Médico Quirúrgico 5.b'],
};

// INGENIERIA-COMERCIAL-2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-COMERCIAL']={
  1:['Fundamentos de Administración y Negocios I','Matemática I','Programación','Taller de Comunicación I'],
  2:['Contabilidad I','Fundamentos de Administración y Negocios II','Matemáticas II','Microeconomía I'],
  3:['Estadística I','Macroeconomía I','Matemáticas III','Taller de Comunicación II','Tecnología y Empresas'],
  4:['Contabilidad II','Estadística II','Microeconomía II','Personas y Equipos','Taller de Liderazgo y Trabajo en Equipo'],
  5:['Econometría I','Estrategia','Finanzas I','Macroeconomía II','Taller de Ética en la Toma de Decisiones'],
  6:['Ciencia de Datos','Gestión de Operaciones','Globalización y Sustentabilidad','Marketing'],
};

// INGENIERIA-CIVIL-PLAN-COMUN_2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-CIVIL-PLAN-COMUN']={
  1:['Introducción a la Ingeniería','Introducción al Álgebra','Introducción al Cálculo','Programación','Química'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Mecánica'],
};

// LICENCIATURA-EN-HISTORIA_2026-1.pdf
MALLAS_UDP_EXTRA['UDP-LICENCIATURA-EN-HISTORIA']={
  1:['Curso de Inglés General I','Escritura Histórica I','Historia Antigua y Medieval de Europa','Historia del Pensamiento Político','Introducción a la Historia','Pueblos Originarios de América y Chile'],
  2:['América Colonial','Chile Colonial','Curso de Inglés General II','Escritura Histórica II','Historia Moderna de Europa','Historiografía y Filosofía'],
  3:['América S. XIX','Chile S. XIX','Curso de Inglés General III','Geografía','Métodos de Investigación Histórica I','Teoría Social'],
  4:['Economía y Ciudadanía','Historia de América Siglo XX','Historia de Chile Siglo XX','Historia de Europa Siglo XIX','Métodos de Investigación Histórica II'],
  5:['Historia Europa Siglo XX','Historia Reciente de Chile y América','Seminario de Investigación América I','Seminario de Investigación Chile I'],
  6:['Antropología Sociocultural','Diseño de Investigación Histórica','Seminario de Investigación América II','Seminario de Investigación Chile II'],
  7:['Historia Global I','Museografía y Narrativas de Patrimonio','Seminario de Grado I'],
  8:['Historia Global II','Narrativas Visuales y Sonoras: Historias y Medios','Seminario de Grado II'],
};

// INGENIERIA-EN-INFORMATICA-Y-GESTION_2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-EN-INFORMATICA-Y-GESTION']={
  1:['Álgebra Aplicada','Arquitectura y Sistemas Operativos','Principios de Gestión Estratégica','Programación'],
  2:['Cálculo Diferencial','Habilidades Comunicacionales','Programación y Estructura de Datos','Redes y Ciberseguridad'],
  3:['Arquitectura de Sistemas Informáticos','Lenguaje de Programación','Matemática para Ingeniería'],
  4:['Ingeniería de Software','Innovación y Emprendimiento','Inteligencia Artificial','Introducción al Análisis de Datos','Pensamiento Estratégico'],
  5:['Análisis de Datos','Costo y Preparación de Proyectos','Seguridad de la Información','Sistemas de Información'],
  6:['Base de Datos','Liderazgo y Trabajo en Equipo','Planificación, Desarrollo y Control de Proyectos','Simulación para la Toma de Decisiones'],
  7:['Inteligencia de Negocios','Metodologías Ágiles para el Desarrollo de Proyectos'],
  8:['Proyecto de Título y Grado Académico'],
};

// KINESIOLOGIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-KINESIOLOGIA']={
  1:['Bases Matemáticas y Biofísicas','Biología Celular y Molecular','Fundamentos de la Kinesiología','Morfofunción I'],
  2:['Bases del Movimiento Humano','Bioética','Morfofunción II','Química y Bioquímica'],
  3:['Desempeño Sensoriomotor en Kinesiología','Funcionamiento Humano y Salud'],
  4:['Análisis Bioinstrumental del Movimiento Humano','Análisis de Datos','Fisiología de la Actividad Física'],
  5:['Aplicación Clínica de la Actividad Física','Evaluaciones en Kinesiología Cardiorrespiratoria','Evaluaciones en Kinesiología Musculoesquelética','Evaluaciones en Neurokinesiología','Salud Pública y Epidemiología'],
  6:['Agentes Físicos en Kinesiología','Intervenciones en Kinesiología Cardiorrespiratoria','Intervenciones en Kinesiología Musculoesquelética','Intervenciones en Neurokinesiología','Proyecto de Investigación I'],
  7:['APS y Salud Familiar y Comunitaria','Gestión y Administración en Salud','Proyectos de Investigación II'],
  8:['Innovación y Emprendimiento en Salud','Integración de Acciones en Kinesiología','Salud Mental'],
  9:['Internado Profesional I','Internado Profesional II'],
  10:['Internado Profesional III','Internado Profesional IV'],
};

// INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA_2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA']={
  1:['Álgebra Aplicada','Informática para la Logística','Introducción a la Cadena de Suministros','Principios de Gestión Estratégica'],
  2:['Cálculo Diferencial','Gestión de Aprovisionamiento','Gestión y Organización de Centros de Distribución','Habilidades Comunicacionales'],
  3:['Gestión de Stock','Logística Inversa y Medioambiente','Matemática para Ingeniería'],
  4:['Gestión de Transporte','Innovación y Emprendimiento','Introducción al Análisis de Datos','Pensamiento Estratégico','Sistemas de Información en Logística'],
  5:['Análisis de Datos','Gestión de Comercio Exterior','Métodos de Optimización en Logística','Sistema Integrado de Gestión de la Cadena de Suministros'],
  6:['Gestión de la Producción','Liderazgo y Trabajo en Equipo','Simulación para la Toma de Decisiones'],
  7:['Diseño de Centros de Distribución en Realidad Virtual','Innovación en Logística','Planificación Estratégica de la Cadena de Suministros'],
  8:['Proyecto de Título y Grado Académico'],
};

// INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS_2026.pdf
MALLAS_UDP_EXTRA['UDP-ING-ADMINISTRACION-EMPRESAS']={
  1:['Administración de Empresas','Álgebra Aplicada','Contabilidad Financiera','Tecnologías de Información'],
  2:['Cálculo','Contabilidad Gerencial','Habilidades Comunicacionales','Microeconomía'],
  3:['Gestión de Marketing','Gestión de Operaciones','Macroeconomía'],
  4:['Derecho Empresarial','Dirección de Personas','Estadística Descriptiva y Probabilidades','Gestión Financiera','Liderazgo y Trabajo en Equipo'],
  5:['Aplicaciones Informáticas para la Gestión','Econometría','Ética y Responsabilidad Social Corporativa','Finanzas Corporativas'],
};

// INGENIERIA-EN-CONTROL-DE-GESTION-2026.pdf
MALLAS_UDP_EXTRA['UDP-INGENIERIA-EN-CONTROL-DE-GESTION']={
  1:['Fundamentos de Administración','Matemáticas I','Principios de Economía','Taller de Comunicación I','TI para los Negocios I'],
  2:['Contabilidad I','Introducción a la Microeconomía','Matemáticas II','Planificación y Diseño Organizacional','TI para los Negocios II'],
  3:['Contabilidad II','Introducción a la Macroeconomía','Matemáticas III','TI para los Negocios III'],
  4:['Economía de la Empresa y la Información','Estadística Descriptiva','Estrategia Empresarial (ACI)','Fundamentos de Costos','Matemáticas IV'],
  5:['Análisis de Estados Financieros','Costos y Presupuestos','Inferencia Estadística','Modelamiento de Datos','Sistemas de Información'],
  6:['Control de Gestión I','Desarrollo de Sistemas','Gestión Financiera','Investigación Operativa'],
  7:['Control de Gestión II','Control Interno y Compliance','Finanzas Corporativas','Gestión de Procesos','Minería de Datos'],
  8:['Control de Gestión III (ACI)','Evaluación de Proyectos','Gestión de Riesgos','Gobierno de SI','Inteligencia de Negocios'],
  10:['Taller de Titulación (ACI)'],
};

// CONTADOR-AUDITOR_2026.pdf
MALLAS_UDP_EXTRA['UDP-CONTADOR-AUDITOR-VESPERTINO']={
  1:['Administración','Derecho Laboral y Sociedades','Fundamentos de Contabilidad','Matemática para los Negocios'],
  2:['Contabilidad Intermedia','Estadística Aplicada','Habilidades Comunicacionales','Tecnología de Información de Negocios'],
  3:['Código Tributario','Contabilidad Superior','Entorno Económico','Procesos de Costos'],
  4:['Contabilidad Avanzada','Estrategia y Gestión Empresarial','Finanzas I','Impuesto a la Venta y Servicios','Juego de Integración Técnico'],
  5:['Auditoría I','Costo para la Toma de Decisiones','Finanzas II','Tributaria Empresas'],
  6:['Auditoría II','Liderazgo y Trabajo en Equipo','Preparación y Evaluación de Proyectos','Tributaria Personas'],
  7:['Auditoría Tributaria'],
  8:['Innovación y Emprendimiento','Juego de Integración Profesional','Sistemas Tecnológicos Contables'],
};

// TECNOLOGIA-MEDICA_2026.pdf
MALLAS_UDP_EXTRA['UDP-TECNOLOGIA-MEDICA']={
  1:['Biología Celular y Genética','Comunicación y Uso de Herramientas Tecnológicas','Matemáticas y Biofísica Aplicadas','Morfofunción I','Orientación y Ética Profesional'],
  2:['Morfofunción II','Química General y Orgánica'],
  3:['Bioquímica','Fisiopatología y Farmacología'],
};

// SOCIOLOGIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-SOCIOLOGIA']={
  1:['Introducción a la Sociología','Matemáticas para Sociología','Problemas Sociales','Sociedades Modernas','Taller de Escritura Sociológica'],
  2:['Cultura y Sociedad en América Latina y Chile','Descripción y Visualización de Datos','Introducción a la Economía','Lógica de la Investigación','Teoría Sociológica Clásica'],
  3:['Análisis Bivariado de Datos','Estructura y Sistemas Sociales','Métodos Cualitativos I','Políticas Públicas'],
  4:['Acción e Interacción Social','Análisis Multivariado I','Diseño y Evaluación de Proyectos','Métodos Cualitativos II','Sociología de las Desigualdades'],
  5:['Culturas y Prácticas','Diseño de Investigación Cuantitativa','Sociología Aplicada','Taller de Metodologías Digitales'],
  7:['Análisis Multivariado II','Seminario de Grado I'],
  8:['Seminario de Grado II'],
};

// PSICOLOGIA_2026-2.pdf
MALLAS_UDP_EXTRA['UDP-PSICOLOGIA']={
  1:['Filosofía y Psicología','Fundamentos Biológicos del Comportamiento','Historia de la Psicología','Psicología General','Sociedad, Sexualidades y Géneros'],
  2:['Introducción a la Ciencia de Datos','Procesos Psicológicos','Sociedad, Políticas Públicas y Salud Mental','Transformaciones Socioculturales'],
  3:['Ciclo Vital I: Infancia, Adolescencia y Juventud','Desarrollo de Carrera I','Investigación I','Neurociencia y Neuropsicología','Psicología de la Comunicación','Psicología Social I'],
  4:['Ciclo Vital II: Adultez y Vejez','Corrientes Principales de la Psicología: Cognitivo','Corrientes Principales de la Psicología: Psicoanálisis','Desarrollo de Carrera II','Investigación II','Psicología de la Personalidad','Psicología Social II'],
  5:['Corrientes Principales de la Psicología: Humanismo','Corrientes Principales de la Psicología: Sistémica','Desarrollo de Carrera III','Investigación III','Psicodiagnóstico Infantojuvenil','Psicología de la Salud','Psicopatología y Psiquiatría: Infancia y Adolescencia'],
  6:['Desarrollo de Carrera IV','Investigación IV','Psicodiagnóstico en Adultez y Vejez','Psicología del Trabajo','Psicología Social Comunitaria','Psicopatología y Psiquiatría: Adultez y Vejez'],
  7:['Desarrollo de Carrera V','Diseño y Evaluación de Proyectos','Psicología Clínica','Psicología de las Organizaciones y Recursos Humanos','Psicología Educacional','Psicología Jurídica'],
  8:['Estrategias de Trabajo Grupal','Taller de Intervención Campos Psicosociales I','Taller de Intervención Clínica I'],
  9:['Taller de Intervención Campos Psicosociales II','Taller de Intervención Clínica II'],
};

// CINE-Y-REALIZACION-AUDIOVISUAL_2026.pdf
MALLAS_UDP_EXTRA['UDP-CINE-Y-REALIZACION-AUDIOVISUAL']={
  1:['Edición Digital de Imagen y Sonido','Historia y Estética del Cine I','Introducción al Guion','Lenguaje Audiovisual','Taller de Introducción al Audiovisual','Teoría de la Comunicación y la Imagen'],
  2:['Dirección de Fotografía','Historia y Estética del Cine II','Producción Audiovisual','Taller de Microrrelato Audiovisual','Tecnologías para la Creación y Redes Sociales'],
  3:['Dirección de Arte','Guion de Cine Ficción','Taller de Animación','Taller de Dirección Actoral','Teoría del Montaje'],
  4:['Guion de Series','Historia y Estética del Documental','Taller de Cine Ficción I','Taller de Montaje'],
  5:['Formulación y Desarrollo de Proyectos Audiovisuales I','Investigación y Guion Documental','Postproducción de Imagen','Taller de Series'],
  6:['Formulación y Desarrollo de Proyectos Audiovisuales II','Taller de Cine Documental','Teoría y Práctica del Sonido'],
  7:['Investigación y Análisis de Audiencias','Taller de Cine Ficción II'],
  8:['Laboratorio de Cine Experimental','Seminario de Título','Taller de Proyectos Transmedia'],
  9:['Proyecto de Título'],
};

// CIENCIA-POLITICA_2026.pdf
MALLAS_UDP_EXTRA['UDP-CIENCIA-POLITICA']={
  1:['Introducción a Métodos','Taller de Recursos y Redacción en Ciencia Política','Teorías y Conceptos de Política Comparada','Teorías y Conceptos de Políticas Públicas','Teorías y Conceptos de Relaciones Internacionales'],
  2:['Análisis de Datos Cuantitativos','Políticas Sociales','Sistema e Instituciones Internacionales','Sistema Político e Instituciones Comparadas','Teoría Política Clásica'],
  3:['Análisis de Regresión y Modelos Lineales Generalizados','Desarrollo Político y Económico de América Latina','Gestión Pública y Presupuestaria','Relaciones Internacionales en América Latina','Teoría Política Moderna'],
  4:['Chile y el Sistema Internacional','Diseño y Evaluación de Proyectos','Métodos de Inferencia Causal','Proceso Político y Legislativo Chileno','Teoría Política Contemporánea'],
  5:['Fundamentos de la Economía'],
  6:['Economía Política','Métodos Cualitativos','Taller de Análisis en Política Comparada','Taller de Análisis en Políticas Públicas','Taller de Análisis en Relaciones Internacionales','Taller de Debate Teórico Contemporáneo'],
  7:['Ciencias Sociales Computacionales','Diseño de Investigación'],
  8:['Taller de Tesina o Taller de Policy Paper'],
};

// BACHILLERATO-EN-CIENCIAS-SOCIALES-Y-HUMANIDADES-2026.pdf
MALLAS_UDP_EXTRA['UDP-BACHILLERATO-EN-CIENCIAS-SOCIALES-Y-HUMANIDADES']={
  1:['Fundamentos de la Sociología','Política, Democracia y Sociedad','Procesos Históricos'],
  2:['Debates sobre la Modernidad','Perspectivas Antropológicas'],
};

// BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA-2026.pdf
MALLAS_UDP_EXTRA['UDP-BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA']={
  1:['Introducción a la Economía','Introducción a la Matemática','Introducción a las Tecnologías de Información','Taller de Habilidades de Gestión'],
};

// ARTES-VISUALES_2026.pdf
MALLAS_UDP_EXTRA['UDP-ARTES-VISUALES']={
  1:['Circuitos Artísticos','Dibujo y Observación I','Introducción a las Vanguardias Artísticas','Laboratorio FAAD','Medios Gráficos','Taller de Operaciones y Procedimientos Visuales'],
  2:['Dibujo y Observación II','Introducción al Arte Contemporáneo','Medios Digitales','Técnicas Escultóricas'],
  3:['Arte Contemporáneo en Chile y Latinoamérica','Imagen Fija','Lenguajes Escultóricos','Taller de Prácticas Artísticas I','Taller Latitud Sur','Técnicas Pictóricas'],
  4:['Imagen en Movimiento','Lenguajes Pictóricos','Taller de Prácticas Artísticas II Módulo Territorial','Taller Internacional','Teoría de la Imagen y Visualidad'],
  5:['Cultura Visual e Investigación I','Gestión de Proyectos Colaborativos','Taller de Prácticas Artísticas III'],
  6:['Cultura Visual e Investigación II','Gestión de Proyectos Artísticos','Taller de Prácticas Artísticas IV'],
  7:['Seminario Escritura y Visualidad','Taller de Proyecto de Grado'],
  8:['Taller de Grado'],
};

// ARQUITECTURA_2026.pdf
MALLAS_UDP_EXTRA['UDP-ARQUITECTURA']={
  1:['Fundamentos de la arquitectura','Laboratorio FAAD','Principios mecánicos y termodinámicos','Sistemas Materiales','Taller de Experimentación Arquitectónica – Materia'],
  2:['Arquitectura Moderna I','Asentamientos y Paisaje','Diseño Informado'],
  3:['Arquitectura Moderna II','Naturaleza y Ciudad','Sistemas Constructivos','Taller de Experimentación Programa','Taller Latitud Sur'],
  4:['Arquitectura en Latinoamérica y Chile','Paradigmas Urbanos y Territoriales','Sistemas Estructurales','Taller de Experimentación Contexto'],
  5:['Diseño Computacional','Ecología Urbana','Metodologías de la Investigación','Taller de Investigación'],
  6:['Debates Contemporáneos','Sistemas Infraestructurales','Taller de Estrategias Proyectuales','Taller Internacional'],
  7:['Diseño y Construcción Avanzada','Formulación y Gestión de Proyectos','Gestión y Planificación Territorial','Taller de Diseño Arquitectónico I'],
  8:['Laboratorio de Aplicación Tecnológica','Marcos Éticos y Legales para el Ejercicio Profesional','Taller de Diseño Arquitectónico II','Transformaciones Territoriales'],
  9:['Anteproyecto de Título'],
  10:['Proyecto de Título'],
};

// ANTROPOLOGIA_2026.pdf
MALLAS_UDP_EXTRA['UDP-ANTROPOLOGIA']={
  1:['Antropología de Chile y América Latina','Inglés I','Introducción a la Antropología','Pueblos Originarios en América','Taller de Escritura Antropológica','Taller Etnográfico I: Introducción'],
  2:['Inglés II','Lógica de la Investigación','Procesos Sociales Latinoamericanos','Taller Etnográfico II: Trabajo de Campo','Teoría Antropológica I: Problemas Antropológicos'],
  3:['Antropología Histórica de los Pueblos en Chile','Inglés','Métodos Cualitativos','Taller Etnográfico III: Técnicas y Escritura Antropológica','Teoría Antropológica II: Sociedad y Desigualdades','Teoría y Conceptos de Políticas Públicas'],
  4:['Antropología Biológica y Arqueología','Métodos Cuantitativos','Taller Etnográfico IV: Audiovisual y Multimodal','Teoría Antropológica III: Cultura y Diversidad'],
  6:['Antropología de los Territorios','Debates Antropológicos Contemporáneos','Diseño y Evaluación de Proyectos','Métodos Participativos e Investigación-Acción','Taller Etnográfico V: Documental Etnográfico'],
  7:['Antropología Aplicada','Mediación Intercultural','Taller de Diseño de Investigación y Escritura Etnográfica'],
  8:['Seminario de Titulación I'],
  9:['Seminario de Titulación II'],
};

// ADMINISTRACION-PUBLICA_2026.pdf
MALLAS_UDP_EXTRA['UDP-ADMINISTRACION-PUBLICA']={
  1:['Fundamentos de la Gestión Pública','Introducción a la Ciencia Política','Introducción al Derecho','Matemáticas I','Teoría Organizacional'],
  2:['Contabilidad Gubernamental','Matemáticas II','Microeconomía','Sistema Político','Teoría y Conceptos de Políticas Públicas'],
  3:['Auditoría del Sector Público','Derecho Constitucional','Estadística I','Macroeconomía','Proceso Político y Legislativo'],
  4:['Control de Gestión en la Administración Pública','Derecho Administrativo','Estadística II','Taller de Políticas Públicas'],
  5:['Bases Jurídicas para la Administración del Estado','Diseño y Evaluación de Proyectos','Economía del Sector Público','Gestión de Personas en el Sector Público','Taller de Tecnologías de Información'],
  6:['Gestión Directiva y Liderazgo en el Sector Público','Gobierno Regional y Local','Presupuesto y Finanzas Públicas','Taller de Ciencia de Datos'],
  7:['Ética, Probidad y Transparencia','Evaluación de Impacto','Innovación Pública','Negociación y Toma de Decisiones en el Sector Público','Transformación Digital en el Sector Público'],
  8:['Comunicación Estratégica en el Sector Público','Laboratorio de Gobierno','Planificación Estratégica de Organizaciones Públicas','Taller Sustentabilidad y Gestión de Proyectos Públicos'],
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
// Ciencia de Datos e IA: de la página de descriptores eit.udp.cl/asignaturas-2
// (leída el 23-12-2026, SHA-256 7d9d46ed6bde071b; la página cambia de hash en
// cada visita por los tokens de Cloudflare, no por la lista), confirmada con los
// 42 PDFs, que imprimen el mismo código que la página. Solo entran los nombres
// que calzan tal cual (tildes y mayúsculas aparte): 35 de los 40 casilleros.
// Quedan SIN sigla porque el nombre difiere: Estructuras de Datos y Algoritmos
// («Estructura de datos…», CDI-1100), Arquitecturas para IN («…para la
// inteligencia de negocios», CDI-2013), Retos en Inteligencia Artificial
// («Retos en IA», CDI-3003) y DS en Sector Industrial I y II (un solo
// descriptor «I/II» con CDI-3001/CDI-3002, sin decir cuál es cuál).
SIGLAS_UDP_EXTRA['UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL']={
  'Introducción a la Ingeniería':'FIC1100', 'Introducción al Álgebra':'CBM1100', 'Introducción al Cálculo':'CBM1101',
  'Programación':'CIT1100', 'Química':'CBQ1100', 'Álgebra Lineal':'CBM1102',
  'Cálculo Diferencial e Integral':'CBM1103', 'Mecánica':'CBF1100', 'Programación Avanzada':'CIT1110',
  'Cálculo en Varias Variables':'CBM1106', 'Calor y Ondas':'CBF1101', 'Data Science: Datos y Visualización':'CDI1101',
  'Ecuaciones Diferenciales':'CBM1105', 'Bases de Datos':'CDI1104', 'Electromagnetismo y Física Moderna':'CBF1102',
  'Fundamentos de Computación':'CDI1103', 'Probabilidades y Estadísticas':'CDI1102', 'Redes de Datos':'CDI1105',
  'Big Data':'CDI2003', 'Modelos Estocásticos y Simulación':'CDI2001', 'Optimización':'CDI2000',
  'Proyecto de Integración I':'CDI2002', 'Algoritmos e Integración de Sistemas':'CDI2005', 'Computación Científica':'CDI2007',
  'Gestión de Proyectos':'CDI2006', 'Gestión Organizacional':'CDI2004', 'Introducción a la Economía':'CDI2012',
  'Fundamentos de Ingeniería y Arquitectura de Software':'CDI2009', 'Inferencia Estadística':'CDI2010', 'Inteligencia Artificial':'CDI2011',
  'Seguridad y Gobernanza de Datos':'CDI2008', 'Evaluación de Proyectos':'CDI2016', 'Inteligencia Artificial Avanzada':'CDI2015',
  'Métodos Econométricos':'CDI2014', 'Proyecto de Integración II':'CDI3004',
};
