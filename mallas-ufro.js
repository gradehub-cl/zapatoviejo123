// Mallas curriculares UFRO, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad de La Frontera.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-ufro.md.
var MALLAS_UFRO_EXTRA={};

// Pedagogía en Castellano y Comunicación: https://admision.ufro.cl/wp-content/uploads/2025/12/PEDAGOGIA-EN-CASTELLANO-Y-COMUNICACION.pdf
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-CASTELLANO-COMUNICACION']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Introducción a la Lingüística','Nociones de Interculturalidad','Literatura Universal','Lectura y Escritura Académica'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Comunicación Oral y Habilidades Discursivas','Fonética y Fonología','Literatura Comparada','Teoría Literaria I'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Gramática de la Oración','Lingüística Mapuche','Teoría Literaria II','Literatura Española'],
  4:['Teorías de la Educación','Práctica Inicial I','Semántica','Literatura Indoamericana','Literatura Colonial','Teoría de la Comunicación Humana'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Estructura y Funciones de Texto','Literatura Latinoamericana I','Literatura Chilena I','Comunicación Pública','Tipología de la Lengua Española'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Didáctica de la Especialidad I','Comunicación Multimodal y Digital','Literatura Latinoamericana II','Literatura Chilena II','Pragmática y Estudio del Lenguaje en Uso'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Didáctica de la Especialidad II','Tópicos de Sociolingüística','Seminario de Investigación Disciplinaria','Texto Dramático y Teatral','Comunicación e Interculturalidad'],
  8:['Seminario de Grado','Práctica Intermedia II','Psicolingüística','Lingüística Antropológica','Literatura Emergente','Comunicación Escénica y Espectacular'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Bachillerato en Ciencias Sociales: https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Bachillerato-en-Ciencias-Sociales.pdf
MALLAS_UFRO_EXTRA['UFRO-BACHILLERATO-CIENCIAS-SOCIALES']={
  1:['Saber Filosófico','Antropología Sociocultural','Fundamentos Psicológicos','Desarrollo de la Sociedad Moderna','Comunicación, Individuo y Sociedad','Taller Vocacional y Habilidades Académicas I'],
  2:['Epistemología de las Ciencias Sociales','Historia Latinoamericana y Regional','Psicología del Ciclo Vital','Análisis Sociológico y Sociedad Contemporánea','Economía y Sociedad','Taller Vocacional y Habilidades Académicas II'],
  3:['Introducción a la Investigación Social','Taller Habilidades Académicas III'],
  4:['Metodología de la Investigación Social','Taller Habilidades Académicas IV'],
};

// Pedagogía en Inglés: https://admision.ufro.cl/wp-content/uploads/2025/12/PEDAGOGIA-EN-INGLES-2026.pdf
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-INGLES']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Comunicación en Inglés Nivel Inicial','Introducción a la Lingüística','Taller de Pronunciación en Inglés'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Cultura de las Sociedades Angloparlantes','Comunicación en Inglés Nivel Pre Intermedio','Fonética y Fonología Inglesa Aplicada I'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Comunicación en Inglés Nivel Intermedio I','Lingüística Aplicada','Fonética y Fonología Inglesa Aplicada II'],
  4:['Teorías de la Educación','Práctica Inicial I','Comunicación en Inglés Nivel Intermedio II','Didáctica de la Especialidad I','Texto y Discurso'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Competencia Comunicativa en Inglés Nivel Post Intermedio I','Didáctica de la Especialidad II: Enseñanza de los Componentes Lingüísticos del Idioma Inglés','Gramática Aplicada'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Competencia Comunicativa en Inglés Nivel Post Intermedio II','Didáctica de la Especialidad III: Desarrollo de las Habilidades Comunicacionales en Inglés','Morfosintaxis del Inglés I'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Competencia Comunicativa en Inglés Nivel Avanzado I','Didáctica de la Especialidad IV: Evaluación del Aprendizaje del Inglés','Morfosintaxis del Inglés II'],
  8:['Seminario de Grado','Práctica Intermedia II','Competencia Comunicativa en Inglés Nivel Avanzado II','Literatura en Lengua Inglesa'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Trabajo Social: https://admision.ufro.cl/trabajo-social/
MALLAS_UFRO_EXTRA['UFRO-TRABAJO-SOCIAL']={
  1:['Historia Latinoamericana','Sociología General','Psicología del Desarrollo','Teorías Económicas Contemporáneas','Antropología Sociocultural'],
  2:['Análisis Histórico del Trabajo Social','Teorías Sociológicas Contemporáneas','Psicología Social','Introducción a la Ciencia Política','Filosofía'],
  3:['Sujetos y Procesos Sociales','Investigación Social Cuantitativa','Estadística Social','Políticas Públicas y Sociales','Epistemología de las Ciencias Sociales'],
  4:['Metodología General de Trabajo Social','Ética Profesional','Investigación Social Cualitativa','Comunicación Humana','Planificación Social'],
  5:['Metodología del Trabajo Social con Familias','Sistematización','Derecho de Familia','Trabajo Social y Pueblos Originarios'],
  6:['Taller de Trabajo Social con Familias','Recursos Humanos y Seguridad Social','Formulación de Proyectos Sociales'],
  7:['Metodología de Trabajo Social con Comunidades','Metodología de Trabajo Social con Grupos','Evaluación Social de Proyectos','Desarrollo en Espacios Rurales'],
  8:['Taller de Trabajo Social con Colectivos'],
  9:['Práctica Profesional'],
};

// Periodismo: https://admision.ufro.cl/wp-content/uploads/2025/07/Malla-Periodismo-Universidad-de-La-Frontera-UFRO.pdf
MALLAS_UFRO_EXTRA['UFRO-PERIODISMO']={
  1:['Teoría de la Comunicación Humana','Oratoria y Expresión Corporal','Fundamentos del Periodismo','Redacción Periodística','Periodismo Multimedial'],
  2:['Teorías de la Comunicación de Masas','Historia de las Ideas','Historia de Chile Contemporáneo','Reporteo y Redacción','Taller de Periodismo Multimedial'],
  3:['Semiótica','Ética y Legislación Periodística','Géneros Periodísticos I','Fotografía','Teoría de las Organizaciones'],
  4:['Teoría y Análisis del Discurso','Periodismo Radial','Géneros Periodísticos II','Comunicación Organizacional','Redes Sociales','Pasantía I'],
  5:['Teoría y Análisis de la Imagen','Introducción a la Economía','Fundamentos de la Investigación en Comunicación','Comunicación Estratégica','Introducción a la Producción Audiovisual'],
  6:['Metodología de la Investigación en Comunicación','Comunicación Intercultural','Análisis de la Producción Periodística','Periodismo para Televisión','Diseño de Proyectos de Comunicación','Pasantía II'],
  7:['Perspectivas Críticas de los Medios','Comunicación y Género','Proyecto de Investigación','Taller de Gestión e Innovación'],
  8:['Espacio Público y Política','Seminario de Investigación','Comunicación y Sociedad Global','Medios Digitales'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Pedagogía en Educación Física, Deportes y Recreación: https://admision.ufro.cl/wp-content/uploads/2026/04/PEDAGOGIA-EN-EDUCACION-FISICA-DEPORTES-Y-RECREACION.pdf
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-EDUCACION-FISICA-DEPORTES-RECREACION']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Teoría de la Motricidad y el Juego','Vida Activa y Saludable','Expresión Motriz y Creatividad','Bioenergética y Nutrición'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Desarrollo y Aprendizaje de la Motricidad','Metodología del Atletismo','Metodología del Fútbol','Anatomía para el Movimiento'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Educación Física en el Desarrollo Humano','Metodología del Handbol','Metodología de la Gimnasia Rítmica','Fisiología'],
  4:['Teorías de la Educación','Práctica Inicial I','Metodología de los Deportes de Raqueta','Evaluación de la Educación Física','Ocio y Tiempo Libre en el Medio Natural y Urbano','Biomecánica'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Didáctica de la Educación Física I','Metodología de la Gimnasia Artística','Metodología del Voleibol','Fisiología del Ejercicio Físico'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Didáctica de la Educación Física II','Metodología de la Natación','Metodología del Basquetbol','Evaluación Postural y Biotipología'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Actividades Recreativas Intra y Extra Muro','Educación Física para la Inclusión','Gestión Deportiva'],
  8:['Seminario de Grado','Práctica Intermedia II','Actividad Física para la Comunidad','Metodología de la Investigación en Educación Física','Danzas, Folklore y Cultura Chilena'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Pedagogía en Educación Diferencial: https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Pedagogia-en-Educacion-Diferencial-Universidad-de-La-Frontera.pdf
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-EDUCACION-DIFERENCIAL']={
  1:['Fundamentos del Aprendizaje','Educación y Desarrollo Profesional Docente','Diversidad y Desarrollo Evolutivo','Desarrollo Personal y de Habilidades Comunicativas I','Formación Ciudadana'],
  2:['Teorías de la Educación','Rol Educador/a Diferencial en Contextos Diversos','Neurociencias y Aprendizaje','Políticas Públicas y Escenarios Educativos Diversos','Desarrollo Personal y de Habilidades Comunicativas II','TICs para la Labor Docente'],
  3:['Bases para la Educación Inclusiva','Aprendizaje: Evaluación y Retroalimentación','Mediación y Funciones Cognitivas','Derechos Humanos y Desarrollo Sostenible'],
  4:['Currículum y Respuesta a la Diversidad','Aprendizaje, Desarrollo y Discapacidad','Accesibilidad y Didáctica','Diversidad y Convergencias','Práctica Inicial I'],
  5:['Estrategias Diversificadas de la Enseñanza','Evaluación Multidimensional I','Desarrollo de Habilidades Comunicativas y Didáctica','Desarrollo del Pensamiento Matemático y Didáctica','Estrategias para la Gestión de la Diversidad e Inclusión'],
  6:['Familia, Contexto y Participación','Evaluación Multidimensional II','Tecnología para el Aprendizaje y la Participación','Trabajo Colaborativo y Coenseñanza','Práctica Inicial II'],
  7:['Metodología de la Investigación','Diseño y Gestión de Proyectos con Enfoque Inclusivo','Tecnologías para la Accesibilidad','Práctica Intermedia I'],
  8:['Seminario de Investigación Aplicada','Evaluación de Proyectos para la Inclusión','Práctica Intermedia II'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Derecho: https://admision.ufro.cl/wp-content/uploads/2026/12/DERECHO.pdf
MALLAS_UFRO_EXTRA['UFRO-DERECHO']={
  1:['Introducción al Derecho','Introducción al Derecho Público','Introducción al Derecho Privado y Derecho de las Personas','Fundamentos Éticos Políticos del Derecho','Aspectos Económicos del Derecho','Introducción a la Argumentación'],
  2:['Fundamentos Teóricos del Derecho','Teoría Política y Constitucional','Introducción al Derecho Procesal','Derecho Económico','Teoría del Negocio Jurídico','Inglés Principiante'],
  3:['Fundamentos de Derecho Comercial','Normas Comunes a Todo Procedimiento','Teoría de los Derechos Fundamentales','Regulación Jurídica de los Bienes','Teoría del Delito','Inglés Básico'],
  4:['Títulos de Crédito y Contratos Mercantiles','Procedimiento Ordinario','Derechos Fundamentales','Derecho de las Obligaciones','Teoría de la Pena','Inglés Preintermedio'],
  5:['Derecho Societario','Procedimientos Especiales','Derecho Constitucional Orgánico','Derecho de los Contratos','Delito en Particular','Enseñanza Clínica del Derecho I'],
  6:['Derecho Concursal','Recursos Procesales','Administración, Estado y Derecho','Responsabilidad Civil','Derecho Procesal Penal','Derecho Individual del Trabajo'],
  7:['Filosofía del Derecho','Derecho Colectivo del Trabajo','Control y Responsabilidad Administrativa','Derecho de las Familias','Sistema Tributario Chileno','Enseñanza Clínica del Derecho II','Inglés Intermedio'],
  8:['Seguridad Social','Investigación Jurídica con Perspectiva Ética','Derecho Internacional','Derecho Sucesorio','Procedimientos y Planificación Tributaria','Enseñanza Clínica del Derecho III'],
  9:['Derecho Procesal Laboral','Derecho y Tecnología','Derecho de los Pueblos Indígenas y Medioambiente','Compliance'],
  10:['Taller Integrado de Licenciatura','Taller Integrado de Derecho Civil','Taller Integrado de Derecho Constitucional','Taller Integrado de Derecho Procesal'],
};

// Sociología: https://admision.ufro.cl/wp-content/uploads/2025/08/Malla-Carrera-Sociologia-Universidad-de-La-Frontera-2025.pdf
MALLAS_UFRO_EXTRA['UFRO-SOCIOLOGIA']={
  1:['Introducción a la Sociología','Introducción a la Investigación','Psicología Social','Filosofía Social','Sociología Política y Sociología de Género','Desarrollo de Habilidades Académicas'],
  2:['Teoría Sociológica Clásica I','Construcción de Problemas de Investigación','Historia Social de América Latina y Chile','Antropología Social','Sociología Económica y Sociología Ambiental'],
  3:['Teoría Sociológica Clásica II','Técnicas Cuantitativas de Recolección de Datos','Técnicas Cualitativas de Producción de Información','Sociología de la Población y Territorio','Sociología de la Ciencia y Sociología Digital'],
  4:['Teoría Sociológica Contemporánea I','Manejo y Análisis de Base de Datos','Análisis Cualitativo de Información','Metodologías Participativas para el Cambio Social'],
  5:['Práctica Intermedia','Análisis Multivariado I','Sociología de las Organizaciones'],
  6:['Teoría Sociológica Contemporánea II','Análisis Multivariado II','Análisis de las Organizaciones'],
  7:['Teoría Sociológica Contemporánea III','Investigación Aplicada I','Análisis y Evaluación de las Políticas Públicas','Formulación de Proyectos'],
  8:['Teoría Sociológica en América Latina','Investigación Aplicada II','Evaluación y Monitoreo de Proyectos'],
};

// Contador Público y Auditor: https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Contador-Publico-y-Auditor-Universidad-de-La-Frontera.pdf
MALLAS_UFRO_EXTRA['UFRO-CONTADOR-PUBLICO-AUDITOR']={
  1:['Fundamentos de Matemáticas','Sistemas de Información y ERP','Gestión y Emprendimiento I','Contabilidad I','Taller Habilidades para el Entorno Organizacional I','Taller de Análisis del Entorno Profesional'],
  2:['Cálculo I','Gestión y Emprendimiento II','Derecho y Empresa','Contabilidad II','Taller Habilidades para el Entorno Organizacional II'],
  3:['Cálculo II','Estadística I','Gestión de Personas y Comportamiento Organizacional','Introducción a la Economía','Contabilidad III'],
  4:['Estadística II','Microeconomía','Contabilidad IV','Gestión Pública','Taller Integrado de Bachillerato en Gestión y Contabilidad'],
  5:['Sistemas de Gestión de Base de Datos','Fundamentos de Auditoría','Costos I','Tributaria I: Impuestos a las Ventas y Servicios','Macroeconomía'],
  6:['Auditoría Interna','Finanzas I','Costos II','Tributaria II: Renta Empresa','Inglés de Negocios I','Práctica I'],
  7:['Métodos de Investigación','Finanzas II','Auditoría de Gestión','Contabilidad V','Tributaria III: Renta Personal'],
  8:['Planificación y Gestión Estratégica','Inglés de Negocios II','Auditoría de Estados Financieros','Finanzas Corporativas','Tributaria IV: Código Tributario','Taller Integrado de Contabilidad y Aplicación de Análisis de Datos de Auditoría','Práctica II','Visita Profesional'],
  9:['Control de Gestión','Gestión de Riesgos'],
  10:['Actividad de Titulación'],
};

// Desde acá, las mallas salen de las resoluciones de plan de estudios que la UFRO
// publica en Transparencia (leídas el 2027-01-02). Traen nivel y requisitos.

// Ingeniería Civil: Resolución Exenta 3701/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432051&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Geomensura','Ecuaciones Diferenciales','Física III','Programación Aplicada'],
  5:['Economía y Finanzas Empresariales','Resolución Numérica de Problemas de Ingeniería','Mecánica de Sólidos','Tecnología de los Materiales en Ingeniería Civil','Probabilidad y Estadística para Ingeniería'],
  6:['Formulación y Evaluación de Proyectos','Mecánica de Fluidos','Mecánica Estructural','Geociencias','Optimización'],
  7:['Diseño de Negocios Innovadores','Hidráulica','Análisis Estructural','Geotecnia','Ingeniería de Transporte'],
  8:['Taller de Empresas Tecnológicas','Hidrología','Hormigón Armado','Geomecánica Aplicada','Ingeniería Vial'],
  9:['Diseño Proyecto de Ingeniería','Ingeniería Sísmica','Impacto Ambiental en Proyectos de Ingeniería Civil'],
  10:['Capstone Multidisciplinario','Proyecto de Recursos Hídricos e Hidráulica','Proyecto de Transporte','Proyecto de Estructuras y Geotecnia','Planificación y Control de Obras'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Industrial: Resolución Exenta 3724/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432787&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Probabilidad y Estadística para Ingeniería','Ecuaciones Diferenciales','Física III','Gestión Ambiental'],
  5:['Economía y Finanzas Empresariales','Taller de Análisis de Datos','Mecánica Industrial','Termodinámica','Organizaciones y Gestión del Talento Humano'],
  6:['Formulación y Evaluación de Proyectos','Investigación de Operaciones','Ingeniería Industrial','Automatización Industrial','Sistemas de Información y Gestión Empresarial'],
  7:['Diseño de Negocios Innovadores','Modelos Estocásticos y Modelación','Gestión de Operaciones','Estrategia y Sostenibilidad','Macroeconomía'],
  8:['Taller de Empresas Tecnológicas','Tecnología de Manufactura','Logística y Cadenas de Suministro','Inglés para Gestión'],
  9:['Inteligencia de Negocios','Gestión de la Calidad','Taller de Marketing Digital','Diseño de Proyectos de Procesos Industriales'],
  10:['Capstone Multidisciplinario','Taller de Modelado y Toma de Decisiones','Taller de Emprendimiento','Gestión de Proyectos'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Mecánica: Resolución Exenta 3704/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432055&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-MECANICA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Ciencia y Tecnología de los Materiales','Ecuaciones Diferenciales','Física III','Comunicación Gráfica'],
  5:['Economía y Finanzas Empresariales','Mecánica de Fluidos','Termodinámica','Resolución Numérica de Problemas de Ingeniería','Estática'],
  6:['Formulación y Evaluación de Proyectos','Transferencia de Calor','Máquinas Eléctricas','Probabilidad y Estadística para Ingeniería','Dinámica'],
  7:['Diseño de Negocios Innovadores','Procesos Térmicos','Procesos de Fabricación I','Análisis de Sistemas Dinámicos','Mecánica de Sólidos'],
  8:['Taller de Empresas Tecnológicas','Máquinas Hidráulicas','Procesos de Fabricación II','Sistemas de Control','Elementos Finitos'],
  9:['Diseño Proyecto de Ingeniería Mecánica','Plantas de Fuerza','Teoría de Máquinas'],
  10:['Capstone Multidisciplinario','Automatización de la Producción','Planificación y Control de Proyectos','Ética Profesional'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil en Biotecnología: Resolución Exenta 3696/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432037&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-BIOTECNOLOGIA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Termodinámica General','Química Orgánica','Ecuaciones Diferenciales','Física III'],
  5:['Economía y Finanzas Empresariales','Biología y Bioquímica General','Balance de Materia y Energía','Mecánica de Sistemas Fluidos','Probabilidades y Estadística para Ingeniería'],
  6:['Formulación y Evaluación de Proyectos','Microbiología General','Biología Molecular','Transferencia de Calor y Masa','Bioinformática'],
  7:['Diseño de Negocios Innovadores','Operaciones Unitarias','Ingeniería Genética','Enzimas y Estructura de Proteínas','Microbiología Aplicada','Sistemas de Gestión'],
  8:['Taller de Empresas Tecnológicas','Tópicos en Inmunología y Biomédica','Ingeniería Metabólica','Diseño de Biorreactores','Modelación y Simulación de Procesos'],
  9:['Taller de Diseño de Procesos Biotecnológicos','Purificación y Separación de Proteínas','Control e Instrumentación de Procesos'],
  10:['Capstone Multidisciplinario','Recursos Humanos y Legislación Laboral','Servicios y Seguridad Industrial','Industria de Procesos Biotecnológicos'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Electrónica: Resolución Exenta 3697/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432038&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-ELECTRONICA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Probabilidades y Estadísticas para Ingeniería','Ecuaciones Diferenciales','Física III','Estructura de Datos y Algoritmos'],
  5:['Economía y Finanzas Empresariales','Ingeniería Electromagnética','Herramientas de Análisis de Señales','Dispositivos Semiconductores','Protocolos de Comunicación y Sistemas Embebidos'],
  6:['Formulación y Evaluación de Proyectos','Electrónica Digital','Procesamiento Digital de Señales','Redes Eléctricas','Sistemas de Comunicaciones'],
  7:['Diseño de Negocios Innovadores','Sistemas Digitales','Circuitos Electrónicos I','Máquinas Eléctricas','Comunicaciones Digitales'],
  8:['Taller de Empresas Tecnológicas','Estructura de Microprocesadores','Circuitos Electrónicos II','Electrónica de Potencia','Control Automático'],
  9:['Diseño de Proyectos Electrónicos','Redes de Datos','Automatización Industrial','Control Avanzado'],
  10:['Capstone Multidisciplinario','Laboratorio de Control','Ética Profesional'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Física: Resolución Exenta 3699/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432041&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-FISICA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra y Geometría Analítica','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Probabilidad y Estadística para Ingeniería','Ecuaciones Diferenciales','Física III','Mecánica Vectorial'],
  5:['Economía y Finanzas Empresariales','Resolución Numérica de Problemas en Ingeniería','Métodos Matemáticos I','Teoría Electromagnética','Laboratorio de Física General'],
  6:['Formulación y Evaluación de Proyectos','Introducción a la Mecánica Clásica','Métodos Matemáticos II','Ondas','Termodinámica'],
  7:['Diseño de Negocios Innovadores','Física Moderna','Física Computacional I','Introducción a la Electrodinámica','Laboratorio I'],
  8:['Taller de Empresas Tecnológicas','Mecánica Cuántica I','Mecánica Estadística','Laboratorio II'],
  9:['Diseño de Proyectos de Ingeniería con Física Aplicada','Mecánica Cuántica II','Gestión Ambiental y Social de Proyectos','Física de Materiales I','Laboratorio III'],
  10:['Capstone Multidisciplinario','Física Computacional II','Taller Integrado','Física de Materiales II'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Matemática: Resolución Exenta 3703/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432054&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-MATEMATICA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Ecuaciones Diferenciales','Física III','Introducción a la Matemática Superior','Programación Avanzada'],
  5:['Economía y Finanzas Empresariales','Complementos de Álgebra Lineal','Teoría Moderna de la Medida','Métodos Matemáticos en la Ingeniería','Computación Científica de Alto Rendimiento'],
  6:['Formulación y Evaluación de Proyectos','Probabilidades','Teoría de Operadores','Sistemas Dinámicos','Resolución Numérica de Problemas de Ingeniería'],
  7:['Diseño de Negocios Innovadores','Inferencia Estadística','Ecuaciones en Derivadas Parciales','Estructuras Algebraicas y Criptografía','Optimización Lineal'],
  8:['Taller de Empresas Tecnológicas','Laboratorio de Sistemas Estocásticos','Laboratorio de Computación de Alto Rendimiento','Grafos y Aplicaciones','Optimización No Lineal'],
  9:['Diseño de Proyectos de Ingeniería Matemática','Análisis de Datos','Laboratorio de Optimización Dinámica'],
  10:['Capstone Multidisciplinario','Laboratorio de Ecuaciones Diferenciales','Laboratorio de Deep Learning','Ética Profesional'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Química: Resolución Exenta 3705/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432061&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-QUIMICA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Termodinámica General','Ecuaciones Diferenciales','Física III','Química Orgánica'],
  5:['Economía y Finanzas Empresariales','Química Inorgánica','Balance de Materia y Energía','Mecánica de Sistemas Fluidos','Probabilidades y Estadística para Ingeniería'],
  6:['Formulación y Evaluación de Proyectos','Ciencia y Resistencia de Materiales','Termodinámica para Ingeniería Química','Transferencia de Masa','Química Instrumental para Ingeniería'],
  7:['Diseño de Negocios Innovadores','Transferencia de Calor','Operaciones Unitarias I','Diseño de Reactores Homogéneos','Sistemas de Gestión'],
  8:['Taller de Empresas Tecnológicas','Operaciones Unitarias II','Diseño de Reactores Heterogéneos','Modelación y Simulación de Procesos'],
  9:['Diseño de Proyectos de Ingeniería Química','Ingeniería de Procesos Químicos','Laboratorio de Ingeniería de Procesos Químicos','Control e Instrumentación de Procesos'],
  10:['Capstone Multidisciplinario','Servicios y Seguridad Industrial','Recursos Humanos y Legislación Laboral'],
  11:['Actividad de Titulación'],
};

// Ingeniería Civil Telemática: Resolución Exenta 3706/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432065&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-TELEMATICA']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
  3:['Fundamentos de Ecodiseño','Cálculo Multivariable','Álgebra Lineal','Física II','Taller de Programación'],
  4:['Taller de Diseño de Ingeniería','Probabilidad y Estadística para Ingeniería','Ecuaciones Diferenciales','Física III','Estructura de Datos y Algoritmos'],
  5:['Economía y Finanzas Empresariales','Herramientas de Análisis de Señales','Ingeniería Electromagnética','Internet y Sistemas Operativos','Protocolos de Comunicación y Sistemas Embebidos'],
  6:['Formulación y Evaluación de Proyectos','Bases de Datos','Teoría de Información','Electrónica I','Programación Avanzada y Aplicaciones Móviles'],
  7:['Diseño de Negocios Innovadores','Procesamiento Digital de Señales','Sistemas de Comunicaciones','Electrónica II','Redes de Datos'],
  8:['Taller de Empresas Tecnológicas','Comunicaciones Digitales','Sistemas Digitales','Tecnología y Servicios de Internet','Tópicos de Ingeniería de Software y Desarrollo Web'],
  9:['Diseño de Proyectos de Ingeniería Telemática','Comunicaciones Inalámbricas','Computación en la Nube y Ciberseguridad','Internet de las Cosas y Computación en el Borde'],
  10:['Capstone Multidisciplinario','Comunicaciones Ópticas','Gestión de Proyectos TI','Ética Profesional'],
  11:['Actividad de Titulación'],
};

// Plan Común Ingeniería Civil: Resolución Exenta 3707/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=432069&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PLAN-COMUN-INGENIERIA-CIVIL']={
  1:['Ingeniería y Sociedad','Fundamentos de Cálculo','Álgebra','Introducción a la Química','Habilidades Comunicativas en Ingeniería'],
  2:['Introducción al Diseño de Ingeniería','Cálculo en una Variable','Matemática para la Computación','Física I','Laboratorio de Ciencias'],
};

// Ingeniería Comercial: Resolución Exenta 3477/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=430892&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-COMERCIAL']={
  1:['Fundamentos de Matemáticas','Álgebra','Gestión de Negocios y Emprendimiento I','Desarrollo Habilidades Personales','Aplicaciones Computacionales'],
  2:['Cálculo I','Aspectos Jurídicos de la Empresa','Gestión de Negocios y Emprendimiento II','Contabilidad I','Comportamiento Organizacional'],
  3:['Cálculo II','Introducción a la Microeconomía','Tributación Empresarial','Contabilidad II','Liderazgo y Trabajo en Equipo'],
  4:['Análisis de Datos y Probabilidades','Microeconomía','Dirección de Recursos Humanos I','Gestión de Costos','Ética Profesional y Responsabilidad Social'],
  5:['Inferencia Estadística','Macroeconomía','Dirección de Recursos Humanos II','Administración Financiera','Administración Pública','Inglés de Negocios I'],
  6:['Econometría','Política Económica','Marketing I','Finanzas e Inversiones','Sistemas de Información para la Gestión'],
  7:['Economía Internacional','Marketing II','Finanzas Corporativas','Administración de Operaciones','Inglés de Negocios II'],
  8:['Ciencia de Datos para Negocios','Crecimiento y Desarrollo Económico','Marketing Digital','Finanzas Avanzadas','Emprendimiento y Desarrollo Empresarial'],
  9:['Preparación y Evaluación de Proyectos','Negocios Internacionales','Gestión Estratégica'],
  10:['Actividad de Titulación'],
};

// Terapia Ocupacional: Resolución Exenta 2120/2024, https://www2.ufro.cl/transparencia/ver_doc.php?id=385527&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-TERAPIA-OCUPACIONAL']={
  1:['Terapia Ocupacional y Ciencia de la Ocupación I','Biología','Taller de Destrezas en Terapia Ocupacional I','Psicología I','Gestión e Investigación en Salud I'],
  2:['Terapia Ocupacional y Ciencia de la Ocupación II','Anatomía','Taller de Destrezas en Terapia Ocupacional II','Psicología II','Gestión e Investigación en Salud II'],
  3:['Terapia Ocupacional y Ciencia de la Ocupación III','Fisiología','Socioantropología','Gestión e Investigación en Salud III'],
  4:['Terapia Ocupacional y Ciencia de la Ocupación IV','Semiología y Psicopatología','Terapia Ocupacional y Neurociencias','Terapia Ocupacional en Inclusión Sociocomunitaria I','Gestión e Investigación en Salud IV'],
  5:['Proceso de Intervención en Terapia Ocupacional','Terapia Ocupacional y Biomecánica','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto I','Terapia Ocupacional en Inclusión Sociocomunitaria II','Taller de Destrezas en Terapia Ocupacional III'],
  6:['Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Física Adulto I','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto II','Terapia Ocupacional en Inclusión Sociocomunitaria III','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Infancia y Adolescencia I','Taller de Ortesis y Tecnologías de Asistencia I'],
  7:['Terapia Ocupacional y Ciencia de la Ocupación Basada en la Evidencia I','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Física Adulto II','Terapia Ocupacional en Gestión e Inclusión Laboral I','Destrezas Profesionales Aplicadas I','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Infancia y Adolescencia II','Taller de Ortesis y Tecnologías de Asistencia II'],
  8:['Terapia Ocupacional y Ciencia de la Ocupación Basada en la Evidencia II','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Personas Mayores','Terapia Ocupacional en Gestión e Inclusión Laboral II','Destrezas Profesionales Aplicadas II','Terapia Ocupacional y Estrategias de Intervención Aplicadas en Contexto Educativo'],
  9:['Práctica Profesional Controlada I','Práctica Profesional Controlada II'],
  10:['Práctica Profesional Controlada III','Práctica Profesional Controlada IV'],
};

// Pedagogía en Matemática: Resolución Exenta 3005/2023, https://www2.ufro.cl/transparencia/ver_doc.php?id=360547&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-MATEMATICA']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Geometría Plana I','Trigonometría y Geometría Analítica','Aritmética'],
  2:['Psicología Evolutiva del Adolescente','Informática Educativa I','Precálculo','Álgebra','Geometría Plana II'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Cálculo I','Teoría de Números','Geometría del Espacio'],
  4:['Teorías de la Educación','Práctica Inicial I','Álgebra Lineal','Cálculo II','Análisis Exploratorio de Datos'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Didáctica de la Matemática I','Conjuntos Numéricos','Informática Educativa II'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Didáctica de la Matemática II','Estructuras Algebraicas I','Cálculo III','Probabilidades'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Didáctica de la Matemática III','Estructuras Algebraicas II','Programación','Inferencia Estadística'],
  8:['Seminario de Grado','Práctica Intermedia II','Historia de la Matemática','Ecuaciones Diferenciales'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Agronomía: Resolución Exenta 2657/2022, https://www2.ufro.cl/transparencia/ver_doc.php?id=335250&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-AGRONOMIA']={
  1:['Bases Matemáticas','Biología General','Fundamentos de la Química','Recursos Naturales y Desarrollo Sustentable','Introducción a la Agronomía'],
  2:['Álgebra y Trigonometría','Botánica Agrícola','Química Orgánica','Práctica Integrada Agropecuaria'],
  3:['Cálculo','Bioquímica','Economía','Zootecnia','Microbiología Agrícola'],
  4:['Fisiología Vegetal','Bioestadística','Biofísica','Edafología y Conservación de Suelos','Práctica Integrada de Cultivos y Ganadería'],
  5:['Genética','Malherbología','Agroecología','Praderas y Pasturas','Metodología de la Investigación'],
  6:['Fitopatología Agrícola','Entomología Agrícola','Riego, Drenaje y Topografía','Administración de Empresas Agropecuarias','Gestión Comercial Agropecuaria','Práctica Integrada de Hortalizas y Frutales'],
  7:['Manejo Integrado Fitosanitario','Nutrición y Alimentación Animal','Nutrición Vegetal','Transferencia Tecnológica Agropecuaria','Formulación y Evaluación de Proyectos','SIG y Ordenación Predial'],
  8:['Producción de Cultivos','Producción de Frutales','Producción de Hortalizas','Producción de Leche','Producción de Carne'],
  9:['Módulo Integrado de Análisis de Casos Agropecuarios','Innovación y Desarrollo Agropecuario','Seminario de Investigación'],
  10:['Actividad de Titulación'],
};

// Química y Farmacia: Resolución Exenta 367/2022, https://www2.ufro.cl/transparencia/ver_doc.php?id=316795&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-QUIMICA-FARMACIA']={
  1:['Química General I','Biología Celular','Matemática I','Anatomía y Embriología Humana'],
  2:['Química General II','Física General','Matemática II','Histología','Introducción a la Química y Farmacia'],
  3:['Química Orgánica I','Química Inorgánica','Fisicoquímica I','Biomedicina I','Química Analítica'],
  4:['Química Orgánica II','Fisicoquímica II','Biomedicina II','Laboratorio de Química Orgánica','Análisis Instrumental'],
  5:['Bioquímica General','Fisiopatología I','Microbiología','Operaciones Unitarias','Bromatología','Ética'],
  6:['Fisiopatología II','Bioquímica Clínica','Farmacología I','Farmacoquímica I','Salud Pública'],
  7:['Biología Molecular','Farmacología II','Tecnología Farmacéutica I','Farmacoquímica II','Administración y Gestión Farmacéutica'],
  8:['Farmacia Clínica I','Tecnología Farmacéutica II','Epidemiología Estadística','Desarrollo Comunicacional y Educativo','Toxicología'],
  9:['Farmacia Clínica II','Nutrición Clínica','Metodología de Investigación','Legislación Farmacéutica'],
  10:['Farmacia Clínica III'],
  11:['Práctica Profesional Controlada'],
};

// Medicina Veterinaria: Resolución Exenta 992/2022, https://www2.ufro.cl/transparencia/ver_doc.php?id=321473&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-MEDICINA-VETERINARIA']={
  1:['Historia de la Medicina Veterinaria','Biología Celular y Molecular','Bases Matemáticas','Química General y Orgánica','Zoología y Ecología'],
  2:['Anatomía Veterinaria','Histoembriología','Bioquímica','Genética','Introducción Práctica a la Medicina Veterinaria'],
  3:['Bienestar y Comportamiento Animal','Anatomía Veterinaria Aplicada','Inmunología','Microbiología Veterinaria','Fisiología'],
  4:['Fisiopatología Veterinaria','Enfermedades Infecciosas en Animales','Parasitología Veterinaria','Fisiología Reproductiva','Nutrición y Alimentación Animal'],
  5:['Semiología Veterinaria','Bioestadística','Enfermedades Transmitidas por Animales','Reproducción Animal','Sistemas de Conservación de Fauna Silvestre'],
  6:['Medicina Interna','Epidemiología','Seguridad e Inocuidad de los Alimentos','Genética y Mejoramiento Animal','Manejo de Fauna Silvestre y Animales Exóticos'],
  7:['Farmacología y Toxicología','Salud Pública Veterinaria','Producción de Rumiantes','Patología Clínica'],
  8:['Clínica de Animales Mayores','Cirugía y Anestesiología','Clínica de Animales Menores','Producción de No Rumiantes','Manejo Sustentable de Residuos Animales'],
  9:['Legislación y Ética Profesional','Administración y Gestión Veterinaria','Internado en Clínica Animal'],
  10:['Actividad de Titulación'],
};

// Pedagogía en Ciencias Mención Biología, Química o Física: Resolución Exenta 179/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Matemática I','Introducción a la Biología','Estructura y Función de la Materia','Fundamentos de las Ciencias Naturales'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Matemática II','Biología de la Reproducción','Interacciones y Reactividad Química de la Materia','Física I'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Matemática III','Bases Estructurales I','Cinética y Equilibrio Químico','Física II'],
  4:['Teorías de la Educación','Práctica Inicial I','Ecología y Evolución','Funciones Orgánicas I','Introducción a la Química Orgánica','Física III'],
};

// Pedagogía en Ciencias mención Biología: Resolución Exenta 179/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS-BIOLOGIA']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Matemática I','Introducción a la Biología','Estructura y Función de la Materia','Fundamentos de las Ciencias Naturales'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Matemática II','Biología de la Reproducción','Interacciones y Reactividad Química de la Materia','Física I'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Matemática III','Bases Estructurales I','Cinética y Equilibrio Químico','Física II'],
  4:['Teorías de la Educación','Práctica Inicial I','Ecología y Evolución','Funciones Orgánicas I','Introducción a la Química Orgánica','Física III'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Didáctica de las Ciencias Naturales','Bioquímica','Ultraestructura y Función Celular'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Genética General','Bases Estructurales II','Funciones Orgánicas II','Inmunología General'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Didáctica de la Biología','Botánica y Evolución Vegetal','Funciones Orgánicas III'],
  8:['Seminario de Grado','Práctica Intermedia II','Biología Molecular','Neurociencias','Fisiología Vegetal','Zoología'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Pedagogía en Ciencias mención Química: Resolución Exenta 179/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS-QUIMICA']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Matemática I','Introducción a la Biología','Estructura y Función de la Materia','Fundamentos de las Ciencias Naturales'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Matemática II','Biología de la Reproducción','Interacciones y Reactividad Química de la Materia','Física I'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Matemática III','Bases Estructurales I','Cinética y Equilibrio Químico','Física II'],
  4:['Teorías de la Educación','Práctica Inicial I','Ecología y Evolución','Funciones Orgánicas I','Introducción a la Química Orgánica','Física III'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Didáctica de las Ciencias Naturales','Química Inorgánica','Química Orgánica I','Laboratorio Química Orgánica I'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Físico-Química I','Laboratorio de Química Inorgánica','Química Orgánica II','Laboratorio Química Orgánica II'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Didáctica de la Química','Química Analítica','Físico-Química II'],
  8:['Seminario de Grado','Práctica Intermedia II','Química Inorgánica Avanzada','Bioquímica','Unidad de Investigación en Química'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Pedagogía en Ciencias mención Física: Resolución Exenta 179/2025, https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS-FISICA']={
  1:['Educación y Desarrollo Profesional Docente','Formación Ciudadana','Matemática I','Introducción a la Biología','Estructura y Función de la Materia','Fundamentos de las Ciencias Naturales'],
  2:['Psicología Evolutiva del Adolescente','TICs para la Labor Docente','Matemática II','Biología de la Reproducción','Interacciones y Reactividad Química de la Materia','Física I'],
  3:['Fundamentos del Aprendizaje','Inclusión y Diversidad','Matemática III','Bases Estructurales I','Cinética y Equilibrio Químico','Física II'],
  4:['Teorías de la Educación','Práctica Inicial I','Ecología y Evolución','Funciones Orgánicas I','Introducción a la Química Orgánica','Física III'],
  5:['Diseño del Currículum','Gestión Educativa y Comunidad Escolar','Didáctica de las Ciencias Naturales','Métodos Matemáticos de la Física I','Mecánica'],
  6:['Evaluación para el Aprendizaje','Práctica Inicial II','Métodos Matemáticos de la Física II','Electromagnetismo','Termodinámica','Laboratorio de Física I'],
  7:['Metodología de la Investigación','Práctica Intermedia I','Didáctica de la Física','Ondas y Óptica','Laboratorio de Física II','Física Moderna'],
  8:['Seminario de Grado','Práctica Intermedia II','Mecánica Analítica','Física Contemporánea'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Medicina (plan 2026): Resolución Exenta 510/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=436627&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-MEDICINA-2026']={
  1:['Biología Celular','Anatomía I','Fundamentos y Métodos de Investigación en Salud I','Desarrollo Personal e Interpersonal I','Introducción a los Estudios Médicos','Salud, Cultura y Sociedad I'],
  2:['Introducción a la Bioquímica y Biología Molecular','Anatomía II','Embriología Humana','Histología I','Desarrollo Personal e Interpersonal II','Salud, Cultura y Sociedad II'],
  3:['Bioquímica y Genética Médica','Neuroanatomía','Fisiología Integrada I','Histología II','Inmunología General'],
  4:['Fisiología Integrada II','Bioética I','Fundamentos y Métodos de Investigación en Salud II','Psicología Médica','Microbiología General'],
  5:['Patología General','Semiología','Fisiopatología Integrada I','Fundamentos y Métodos de Investigación en Salud Pública y Colectiva','Farmacología General'],
  6:['Anatomía Patológica','Medicina Interna I','Fisiopatología Integrada II','Gestión y Administración en Salud I'],
  7:['Medicina Interna II','Bioética II','Gestión y Administración en Salud II','Fisiopatología Integrada III'],
  8:['Patología Quirúrgica','Neurología','Medicina Legal','Gestión y Administración en Salud III','Dermatología'],
  9:['Obstetricia, Ginecología y Salud Pública','Psicopatología','Oftalmología','Urología'],
  10:['Pediatría, Cirugía Pediátrica y Salud Pública','Otorrinolaringología','Psiquiatría','Medicina de Urgencia Adultos','Una Salud'],
};

// Nutrición y Dietética (plan 2026): Resolución Exenta 2207/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=448291&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-NUTRICION-DIETETICA-2026']={
  1:['Alimentos y Técnicas Dietéticas I','Biología Celular','Anatomía','Química General y Orgánica','Introducción a la Profesión'],
  2:['Alimentos y Técnicas Dietéticas II','Fisiología','Bioquímica Nutricional','Histología','Nutrición Basada en la Evidencia'],
  3:['Nutrición del Adulto','Fisiopatología','Salud Pública y Nutrición','Educación Alimentaria Nutricional'],
  4:['Evaluación del Estado Nutricional de Adulto','Planificación Alimentaria','Práctica de Educación Alimentaria Nutricional','Nutrición, Ejercicio y Salud'],
  5:['Nutrición Clínica del Adulto I','Psicología en Salud','Nutrición Comunitaria','Práctica de Nutrición, Ejercicio y Salud'],
  6:['Nutrición Clínica del Adulto II','Gestión Estratégica de Servicios de Alimentación y Nutrición','Sistemas Agroalimentarios y Salud','Microbiología y Tecnología de los Alimentos'],
  7:['Nutrición Materno Infantil I','Dirección y Gestión del Talento Humano','Práctica Atención Primaria en Salud','Metodología de la Investigación'],
  8:['Nutrición Materno Infantil II','Aseguramiento de la Calidad Alimentaria','Diseño Proyecto de Investigación'],
};

// Psicología (plan 2027): Resolución Exenta 3227/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=455155&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-PSICOLOGIA-2027']={
  1:['Psicología, Disciplina y Profesión','Fundamentos Biológicos de la Conducta','Fundamentos Epistemológicos y Teóricos de la Psicología','Fundamentos de las Ciencias Sociales','Desarrollo de Competencias para la Inserción Universitaria','DD.HH., Género, Interculturalidad e Inclusión'],
  2:['Desarrollo Humano en la Primera Infancia','Procesos Cognitivos y Afectivos','Políticas Públicas y Proyectos Sociales','Psicología Social de Procesos Intra e Interpersonales','Desarrollo de Competencias Socioemocionales'],
  3:['Desarrollo Humano en la Niñez Intermedia y Adolescencia','Neuropsicología','Psicología de la Personalidad','Psicología Social de Procesos Intra e Intergrupales','Desarrollo de Competencias Interpersonales'],
  4:['Desarrollo Humano en la Adultez','Psicopatología Infanto Juvenil','Fundamentos Teóricos y Enfoques Prácticos en Evaluación Psicológica','Contextos Adversos e Inclusión Social','Desarrollo de Competencias de Interacción en Psicología'],
  5:['Evaluación Psicológica en la Infancia','Psicopatología Adulto','Métodos Cualitativos de Investigación','Métodos Cuantitativos de Investigación','Desarrollo de Competencias para la Prevención y Promoción Psicosocial'],
  6:['Evaluación Psicológica en la Adolescencia','Desarrollo de Competencias para la Gestión y Liderazgo de Grupos','Análisis de Datos Cualitativos','Análisis de Datos Cuantitativos'],
  7:['Escenarios de Intervención Clínica','Escenarios de Intervención Educacional','Escenarios de Intervención Comunitaria','Escenarios de Intervención Organizacional','Investigación en Psicología I','Evaluación Psicológica en la Adultez'],
  8:['Intervención Psicológica Individual y Grupal','Intervención Psicológica en Comunidades y Organizaciones','Investigación en Psicología II'],
  9:['Práctica Profesional Integrada I','Práctica Profesional de Habilidades Clínicas I'],
  10:['Práctica Profesional Integrada II','Práctica Profesional de Habilidades Clínicas II'],
};

// Ingeniería Informática (plan 2027): Resolución Exenta 3489/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=456318&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-INFORMATICA-2027']={
  1:['Fundamentos de Programación','Fundamentos de Ingeniería y Computación','Fundamentos de Matemática','Fundamentos de Física','Desarrollo de Habilidades Comunicacionales'],
  2:['Programación Orientada a Objetos','Fundamentos de Inteligencia Artificial','Matemática para la Computación','Física para la Informática'],
  3:['Análisis de Algoritmos y Estructuras de Datos','Aprendizaje Automático','Estadística para la Computación','Bases de Datos I','Competencias Profesionales'],
  4:['Desarrollo de Aplicaciones','Calidad y Seguridad','Aprendizaje Profundo','Bases de Datos II','Infraestructura TI y Ciberseguridad','Práctica Inicial'],
  5:['Ingeniería de Sistemas','Ética y Regulación','Procesamiento de Lenguaje Natural','Modelado de Procesos de Datos','Computación en la Nube'],
  6:['Arquitectura de Sistemas','Requerimientos y Pruebas','Desarrollo de Sistemas Multiagentes','Ingeniería de Datos','Competencias Profesionales Globales','Práctica Intermedia'],
  7:['Dirección de Proyectos TI','Diseño de Experiencia de Usuario','Ciencia de Datos'],
  8:['Innovación de Proyectos TI','Visión por Computador y Robótica','Proyecto de Analítica Avanzada','Seminario de Licenciatura y Titulación'],
  9:['Actividad de Titulación'],
};

// Bioquímica (plan 2027): Resolución Exenta 3554/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=456784&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-BIOQUIMICA-2027']={
  1:['Biología Celular','Química General I','Matemática I','Fundamentos y Evolución de la Bioquímica','Comunicación Formal y Científica'],
  2:['Introducción a la Genética','Química General II','Matemática II','Aplicación del Método Científico','Física General'],
  3:['Morfología Humana','Química Analítica','Química Orgánica I','Física Aplicada'],
  4:['Microbiología General','Bioseguridad y Bioética','Análisis Instrumental','Química Orgánica II','Biología Molecular'],
  5:['Fisicoquímica I','Microbiología Diagnóstica','Laboratorio de Química Orgánica','Bioquímica I','Fisiología Humana y Fisiopatología'],
  6:['Fisiología Vegetal','Principios de Farmacología','Fisicoquímica II','Bioquímica II','Bioestadística'],
  7:['Inmunología','Genómica','Proteómica y Metabolómica','Fundamentos de Economía y Finanzas Aplicados','Compuestos Bioactivos y Bioproductos','Práctica de Estudios I'],
  8:['Bioquímica Clínica','Bioinformática Aplicada','Formulación de Proyectos','Gestión de Laboratorios y Control de Calidad','Bromatología'],
  9:['Innovación y Emprendimiento','Unidad de Investigación','Práctica de Estudios II'],
  10:['Actividad de Titulación'],
};

// Odontología (plan 2027): Resolución Exenta 1817/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=446027&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-ODONTOLOGIA-2027']={
  1:['Anatomía General Básica','Física Aplicada','Ciencias Químicas para la Salud','Biología Celular','Bioética','Introducción a la Odontología'],
  2:['Anatomía Topográfica de Cabeza y Cuello','Histología','Embriología','Bioquímica','Odontología Basada en la Evidencia','Fundamentos de Salud Pública'],
  3:['Fisiología General','Fisiología Oral y Maxilofacial','Preclínico I','Imagenología Oral y Maxilofacial','Promoción de Salud y Prevención de la Enfermedad'],
  4:['Fisiopatología','Microbiología Oral','Preclínico II','Epidemiología y Bioestadística'],
  5:['Patología General','Farmacología','Preclínico III','Gestión y Administración en Salud I'],
  6:['Psicología Aplicada a la Odontología','Patología Oral y Maxilofacial','Clínica Odontológica','Gestión y Administración en Salud II'],
  7:['Clínica Odontológica del Adulto I','Clínica Odontológica Pediátrica I','Gestión de Calidad en Salud'],
  8:['Clínica Odontológica del Adulto II','Clínica Odontológica Pediátrica II','Medicina Oral'],
  9:['Clínica Odontológica del Adulto III','Clínica Odontológica Pediátrica III','Intervención Intersectorial en Promoción y Prevención I'],
  10:['Clínica Odontológica del Adulto IV','Clínica Odontológica Pediátrica IV','Intervención Intersectorial en Promoción y Prevención II'],
  11:['Práctica Profesional Controlada I'],
  12:['Práctica Profesional Controlada II'],
};

// Ingeniería en Recursos Naturales (plan 2027): Resolución Exenta 3250/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=455314&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-INGENIERIA-RECURSOS-NATURALES-2027']={
  1:['Bases Matemáticas','Biología General','Química General','Introducción a la Ingeniería en Recursos Naturales','Desarrollo de Habilidades Comunicacionales'],
  2:['Precálculo','Química Ambiental','Geología y Geomorfología','Biodiversidad','Botánica'],
  3:['Cálculo Aplicado','Edafología y Conservación de Suelos','Zoología','Ciencia de Datos para Recursos Naturales','Ecología'],
  4:['Economía Ambiental y de Recursos Naturales','Estadística','Fauna Silvestre','Flora, Vegetación y Funga','Climatología','Reconocimiento del Entorno Natural'],
  5:['Sistemas Agropecuarios Sostenibles','Biometría','Limnología y Recursos Hidrobiológicos','Metodologías de la Investigación','Cartografía y SIG'],
  6:['Modelación Ecológica','Inventario y Monitoreo de Flora y Fauna','Recursos Hídricos','Geomática y Sensores Remotos','Legislación Ambiental','Práctica I'],
  7:['Gestión y Valorización de Residuos','Inventario y Monitoreo de Suelo, Agua y Aire','Gobernanza Ambiental','Manejo de Recursos Naturales en Sistemas Silvícolas','Formulación y Gestión de Proyectos Ambientales'],
  8:['Adaptación y Mitigación al Cambio Climático','Evaluación de Impacto Ambiental','Restauración de Ambientes Degradados','Educación y Divulgación Ambiental','Práctica II'],
  9:['Gestión de Cuencas Hidrográficas','Gestión de Áreas Protegidas','Planificación y Gestión Territorial','Seminario de Vinculación Profesional','Energías Renovables'],
  10:['Actividad de Titulación'],
};

// Tecnología Médica mención Bioanálisis Clínico, Hematología y Medicina Transfusional (plan 2027): Resolución Exenta 2867/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=453142&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-TECNOLOGIA-MEDICA-BIOANALISIS-2027']={
  1:['Anatomía','Biología Celular','Química','Matemáticas','Tecnología Médica y Sociedad'],
  2:['Salud Pública y Comunitaria','Histología','Fisiología','Bioquímica General','Física General'],
  3:['Fisiopatología y Farmacología','Bioquímica Clínica I','Bioseguridad y Procedimientos Clínicos','Práctica Inicial en Centro de Salud Bioanálisis Clínico'],
  4:['Inmunología','Bioquímica Clínica II','Hematología I','Ética Profesional y Formación Humanista'],
  5:['Parasitología I','Inmunología Clínica','Diagnóstico Molecular','Hematología II'],
  6:['Parasitología II','Inmunohematología','Microbiología I'],
  7:['Investigación I','Gestión y Administración en Unidades de Apoyo Diagnóstico','Medicina Transfusional','Microbiología II'],
  8:['Investigación II','Gestión de Calidad en Unidades de Apoyo Diagnóstico','Diagnóstico Integrado Bioanálisis','Informática Biomédica Aplicada al Laboratorio','Práctica Integrada en Centro de Salud Bioanálisis Clínico'],
};

// Tecnología Médica mención Imagenología y Física Médica (plan 2027): Resolución Exenta 2867/2026, https://www2.ufro.cl/transparencia/ver_doc.php?id=453142&m=15&i=1&c=1
MALLAS_UFRO_EXTRA['UFRO-TECNOLOGIA-MEDICA-IMAGENOLOGIA-2027']={
  1:['Anatomía','Biología Celular','Química','Matemáticas','Tecnología Médica y Sociedad'],
  2:['Salud Pública y Comunitaria','Histología','Fisiología','Bioquímica General','Física General'],
  3:['Fisiopatología y Farmacología','Fundamentos de Imagenología','Anatomía Radiológica I','Matemáticas Aplicada','Bioseguridad y Procedimientos Clínicos'],
  4:['Técnicas Radiológicas I','Anatomía Radiológica II','Física Aplicada I','Ética Profesional y Formación Humanista'],
  5:['Técnicas Radiológicas II','Física Aplicada II','Mamografía','Ecografía'],
  6:['Técnicas Radiológicas III','Tomografía Computarizada','Dosimetría y Protección Radiológica','Práctica Inicial en Centro de Salud Imagenología'],
  7:['Investigación I','Gestión y Administración de Unidades de Apoyo Diagnóstico','Resonancia Nuclear Magnética','Informática Biomédica Aplicada a Imagenología','Práctica Integrada en Centro de Salud Imagenología'],
  8:['Investigación II','Gestión de Calidad en Unidades de Apoyo Diagnóstico','Diagnóstico Integrado','Medicina Nuclear','Radioterapia'],
};

// Prerrequisitos de esas mismas resoluciones.
var REQUISITOS_UFRO_EXTRA={};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Programación Aplicada":"Taller de Programación","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Resolución Numérica de Problemas de Ingeniería":"Ecuaciones Diferenciales","Mecánica de Sólidos":"Álgebra Lineal;Física II","Probabilidad y Estadística para Ingeniería":"Cálculo Multivariable","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Mecánica de Fluidos":"Física III","Mecánica Estructural":"Mecánica de Sólidos","Geociencias":"Física III","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Hidráulica":"Resolución Numérica de Problemas de Ingeniería;Mecánica de Fluidos","Análisis Estructural":"Resolución Numérica de Problemas de Ingeniería;Mecánica Estructural","Geotecnia":"Geociencias","Ingeniería de Transporte":"Probabilidad y Estadística para Ingeniería;Optimización","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Hidrología":"Hidráulica","Hormigón Armado":"Análisis Estructural","Geomecánica Aplicada":"Geotecnia","Ingeniería Vial":"Geotecnia;Ingeniería de Transporte","Diseño Proyecto de Ingeniería":"Hidrología;Hormigón Armado","Ingeniería Sísmica":"Hormigón Armado","Proyecto de Recursos Hídricos e Hidráulica":"Diseño Proyecto de Ingeniería","Proyecto de Transporte":"Ingeniería Vial","Proyecto de Estructuras y Geotecnia":"Diseño Proyecto de Ingeniería;Ingeniería Sísmica"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-INDUSTRIAL']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Probabilidad y Estadística para Ingeniería":"Cálculo Multivariable","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Taller de Análisis de Datos":"Probabilidad y Estadística para Ingeniería","Mecánica Industrial":"Ecuaciones Diferenciales;Física II","Termodinámica":"Física III","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Investigación de Operaciones":"Probabilidad y Estadística para Ingeniería","Automatización Industrial":"Física III","Sistemas de Información y Gestión Empresarial":"Taller de Programación","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Modelos Estocásticos y Modelación":"Investigación de Operaciones","Gestión de Operaciones":"Ingeniería Industrial","Estrategia y Sostenibilidad":"Organizaciones y Gestión del Talento Humano","Macroeconomía":"Economía y Finanzas Empresariales","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Tecnología de Manufactura":"Mecánica Industrial;Ingeniería Industrial","Logística y Cadenas de Suministro":"Modelos Estocásticos y Modelación","Inteligencia de Negocios":"Sistemas de Información y Gestión Empresarial","Gestión de la Calidad":"Gestión de Operaciones","Taller de Marketing Digital":"Estrategia y Sostenibilidad","Diseño de Proyectos de Procesos Industriales":"Gestión de Operaciones","Taller de Modelado y Toma de Decisiones":"Inteligencia de Negocios","Taller de Emprendimiento":"Macroeconomía","Gestión de Proyectos":"Macroeconomía"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-MECANICA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Mecánica de Fluidos":"Ecuaciones Diferenciales","Termodinámica":"Física III","Resolución Numérica de Problemas de Ingeniería":"Ecuaciones Diferenciales","Estática":"Ciencia y Tecnología de los Materiales","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Transferencia de Calor":"Termodinámica","Máquinas Eléctricas":"Física III","Probabilidad y Estadística para Ingeniería":"Cálculo Multivariable","Dinámica":"Estática","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Procesos Térmicos":"Transferencia de Calor","Procesos de Fabricación I":"Dinámica","Análisis de Sistemas Dinámicos":"Dinámica","Mecánica de Sólidos":"Estática","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Máquinas Hidráulicas":"Mecánica de Fluidos","Procesos de Fabricación II":"Procesos de Fabricación I","Sistemas de Control":"Análisis de Sistemas Dinámicos","Elementos Finitos":"Mecánica de Sólidos","Diseño Proyecto de Ingeniería Mecánica":"Elementos Finitos","Plantas de Fuerza":"Procesos Térmicos","Teoría de Máquinas":"Análisis de Sistemas Dinámicos","Automatización de la Producción":"Sistemas de Control","Planificación y Control de Proyectos":"Diseño Proyecto de Ingeniería Mecánica"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-BIOTECNOLOGIA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Química Orgánica":"Introducción a la Química","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Biología y Bioquímica General":"Química Orgánica","Balance de Materia y Energía":"Termodinámica General","Mecánica de Sistemas Fluidos":"Física II","Probabilidades y Estadística para Ingeniería":"Cálculo Multivariable","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Microbiología General":"Biología y Bioquímica General","Biología Molecular":"Biología y Bioquímica General","Transferencia de Calor y Masa":"Balance de Materia y Energía","Bioinformática":"Probabilidades y Estadística para Ingeniería","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Operaciones Unitarias":"Transferencia de Calor y Masa","Ingeniería Genética":"Biología Molecular","Enzimas y Estructura de Proteínas":"Biología Molecular","Microbiología Aplicada":"Microbiología General","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Tópicos en Inmunología y Biomédica":"Ingeniería Genética","Ingeniería Metabólica":"Ingeniería Genética","Diseño de Biorreactores":"Balance de Materia y Energía;Microbiología General","Modelación y Simulación de Procesos":"Operaciones Unitarias","Taller de Diseño de Procesos Biotecnológicos":"Diseño de Biorreactores;Modelación y Simulación de Procesos","Purificación y Separación de Proteínas":"Enzimas y Estructura de Proteínas","Control e Instrumentación de Procesos":"Modelación y Simulación de Procesos","Servicios y Seguridad Industrial":"Control e Instrumentación de Procesos","Industria de Procesos Biotecnológicos":"Taller de Empresas Tecnológicas"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-ELECTRONICA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Probabilidades y Estadísticas para Ingeniería":"Cálculo Multivariable","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Estructura de Datos y Algoritmos":"Taller de Programación","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Ingeniería Electromagnética":"Física III","Herramientas de Análisis de Señales":"Ecuaciones Diferenciales","Dispositivos Semiconductores":"Física III","Protocolos de Comunicación y Sistemas Embebidos":"Estructura de Datos y Algoritmos","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Electrónica Digital":"Dispositivos Semiconductores","Procesamiento Digital de Señales":"Herramientas de Análisis de Señales","Redes Eléctricas":"Dispositivos Semiconductores","Sistemas de Comunicaciones":"Probabilidades y Estadísticas para Ingeniería;Ecuaciones Diferenciales","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Sistemas Digitales":"Electrónica Digital","Circuitos Electrónicos I":"Redes Eléctricas","Máquinas Eléctricas":"Redes Eléctricas","Comunicaciones Digitales":"Sistemas de Comunicaciones","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Estructura de Microprocesadores":"Sistemas Digitales","Circuitos Electrónicos II":"Circuitos Electrónicos I","Electrónica de Potencia":"Máquinas Eléctricas","Control Automático":"Procesamiento Digital de Señales","Diseño de Proyectos Electrónicos":"Estructura de Microprocesadores","Redes de Datos":"Comunicaciones Digitales","Automatización Industrial":"Control Automático","Control Avanzado":"Control Automático","Laboratorio de Control":"Automatización Industrial"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-FISICA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra y Geometría Analítica","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra y Geometría Analítica","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Probabilidad y Estadística para Ingeniería":"Cálculo Multivariable","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Mecánica Vectorial":"Álgebra Lineal;Física II","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Resolución Numérica de Problemas en Ingeniería":"Ecuaciones Diferenciales","Métodos Matemáticos I":"Ecuaciones Diferenciales;Física III","Teoría Electromagnética":"Física III","Laboratorio de Física General":"Laboratorio de Ciencias;Taller de Diseño de Ingeniería","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Introducción a la Mecánica Clásica":"Mecánica Vectorial;Métodos Matemáticos I","Métodos Matemáticos II":"Métodos Matemáticos I","Ondas":"Teoría Electromagnética","Termodinámica":"Mecánica Vectorial","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Física Moderna":"Introducción a la Mecánica Clásica;Termodinámica","Física Computacional I":"Métodos Matemáticos II","Introducción a la Electrodinámica":"Teoría Electromagnética","Laboratorio I":"Laboratorio de Física General;Ondas","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Mecánica Cuántica I":"Física Moderna;Introducción a la Electrodinámica","Mecánica Estadística":"Termodinámica","Laboratorio II":"Laboratorio I","Mecánica Cuántica II":"Mecánica Cuántica I","Gestión Ambiental y Social de Proyectos":"Economía y Finanzas Empresariales","Física de Materiales I":"Mecánica Cuántica I;Mecánica Estadística","Laboratorio III":"Laboratorio II","Física Computacional II":"Física Computacional I","Taller Integrado":"Laboratorio III","Física de Materiales II":"Mecánica Estadística;Física de Materiales I"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-MATEMATICA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Complementos de Álgebra Lineal":"Álgebra Lineal","Teoría Moderna de la Medida":"Introducción a la Matemática Superior","Métodos Matemáticos en la Ingeniería":"Cálculo Multivariable","Computación Científica de Alto Rendimiento":"Programación Avanzada","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Probabilidades":"Teoría Moderna de la Medida","Teoría de Operadores":"Teoría Moderna de la Medida","Sistemas Dinámicos":"Ecuaciones Diferenciales","Resolución Numérica de Problemas de Ingeniería":"Programación Avanzada","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Inferencia Estadística":"Probabilidades","Ecuaciones en Derivadas Parciales":"Teoría de Operadores","Estructuras Algebraicas y Criptografía":"Complementos de Álgebra Lineal","Optimización Lineal":"Complementos de Álgebra Lineal","Taller de Empresas Tecnológicas":"Diseño de Negocios Innovadores","Laboratorio de Sistemas Estocásticos":"Probabilidades","Laboratorio de Computación de Alto Rendimiento":"Computación Científica de Alto Rendimiento","Grafos y Aplicaciones":"Estructuras Algebraicas y Criptografía","Optimización No Lineal":"Optimización Lineal","Diseño de Proyectos de Ingeniería Matemática":"Economía y Finanzas Empresariales;Computación Científica de Alto Rendimiento","Análisis de Datos":"Inferencia Estadística","Laboratorio de Optimización Dinámica":"Sistemas Dinámicos","Capstone Multidisciplinario":"Taller de Empresas Tecnológicas","Laboratorio de Ecuaciones Diferenciales":"Sistemas Dinámicos;Ecuaciones en Derivadas Parciales","Laboratorio de Deep Learning":"Laboratorio de Computación de Alto Rendimiento"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-QUIMICA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Química Orgánica":"Introducción a la Química","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Química Inorgánica":"Laboratorio de Ciencias","Balance de Materia y Energía":"Termodinámica General","Mecánica de Sistemas Fluidos":"Física II","Probabilidades y Estadística para Ingeniería":"Cálculo Multivariable","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Ciencia y Resistencia de Materiales":"Química Orgánica","Termodinámica para Ingeniería Química":"Termodinámica General","Transferencia de Masa":"Balance de Materia y Energía;Mecánica de Sistemas Fluidos","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Transferencia de Calor":"Balance de Materia y Energía;Mecánica de Sistemas Fluidos","Operaciones Unitarias I":"Transferencia de Masa","Diseño de Reactores Homogéneos":"Termodinámica para Ingeniería Química","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Operaciones Unitarias II":"Termodinámica para Ingeniería Química;Transferencia de Masa","Diseño de Reactores Heterogéneos":"Diseño de Reactores Homogéneos","Modelación y Simulación de Procesos":"Transferencia de Calor;Diseño de Reactores Homogéneos","Ingeniería de Procesos Químicos":"Operaciones Unitarias I;Operaciones Unitarias II","Laboratorio de Ingeniería de Procesos Químicos":"Modelación y Simulación de Procesos","Control e Instrumentación de Procesos":"Modelación y Simulación de Procesos","Servicios y Seguridad Industrial":"Control e Instrumentación de Procesos"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-CIVIL-TELEMATICA']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química","Cálculo Multivariable":"Cálculo en una Variable","Álgebra Lineal":"Álgebra","Física II":"Cálculo en una Variable;Física I","Taller de Programación":"Laboratorio de Ciencias","Taller de Diseño de Ingeniería":"Introducción al Diseño de Ingeniería;Fundamentos de Ecodiseño","Probabilidad y Estadística para Ingeniería":"Cálculo Multivariable","Ecuaciones Diferenciales":"Álgebra Lineal","Física III":"Cálculo Multivariable;Física II","Estructura de Datos y Algoritmos":"Taller de Programación","Economía y Finanzas Empresariales":"Introducción al Diseño de Ingeniería","Herramientas de Análisis de Señales":"Ecuaciones Diferenciales","Ingeniería Electromagnética":"Física III","Internet y Sistemas Operativos":"Taller de Programación","Protocolos de Comunicación y Sistemas Embebidos":"Estructura de Datos y Algoritmos","Formulación y Evaluación de Proyectos":"Taller de Diseño de Ingeniería","Bases de Datos":"Internet y Sistemas Operativos","Teoría de Información":"Probabilidad y Estadística para Ingeniería","Electrónica I":"Ingeniería Electromagnética","Programación Avanzada y Aplicaciones Móviles":"Estructura de Datos y Algoritmos","Diseño de Negocios Innovadores":"Economía y Finanzas Empresariales","Procesamiento Digital de Señales":"Herramientas de Análisis de Señales","Sistemas de Comunicaciones":"Teoría de Información","Electrónica II":"Electrónica I","Redes de Datos":"Protocolos de Comunicación y Sistemas Embebidos","Taller de Empresas Tecnológicas":"Formulación y Evaluación de Proyectos","Comunicaciones Digitales":"Sistemas de Comunicaciones","Sistemas Digitales":"Electrónica II","Tecnología y Servicios de Internet":"Redes de Datos","Tópicos de Ingeniería de Software y Desarrollo Web":"Bases de Datos;Programación Avanzada y Aplicaciones Móviles","Diseño de Proyectos de Ingeniería Telemática":"Sistemas Digitales;Tópicos de Ingeniería de Software y Desarrollo Web","Comunicaciones Inalámbricas":"Tecnología y Servicios de Internet","Computación en la Nube y Ciberseguridad":"Tecnología y Servicios de Internet","Internet de las Cosas y Computación en el Borde":"Sistemas Digitales;Tópicos de Ingeniería de Software y Desarrollo Web","Comunicaciones Ópticas":"Comunicaciones Digitales","Gestión de Proyectos TI":"Diseño de Proyectos de Ingeniería Telemática","Ética Profesional":"Diseño de Proyectos de Ingeniería Telemática"};
REQUISITOS_UFRO_EXTRA['UFRO-PLAN-COMUN-INGENIERIA-CIVIL']={"Cálculo en una Variable":"Fundamentos de Cálculo","Matemática para la Computación":"Álgebra","Física I":"Fundamentos de Cálculo","Laboratorio de Ciencias":"Introducción a la Química"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-COMERCIAL']={"Cálculo I":"Fundamentos de Matemáticas","Gestión de Negocios y Emprendimiento II":"Gestión de Negocios y Emprendimiento I","Contabilidad I":"Aplicaciones Computacionales","Cálculo II":"Cálculo I","Introducción a la Microeconomía":"Cálculo I","Tributación Empresarial":"Cálculo I","Contabilidad II":"Contabilidad I","Microeconomía":"Introducción a la Microeconomía;Tributación Empresarial","Dirección de Recursos Humanos I":"Comportamiento Organizacional","Gestión de Costos":"Contabilidad I","Inferencia Estadística":"Análisis de Datos y Probabilidades","Macroeconomía":"Introducción a la Microeconomía","Dirección de Recursos Humanos II":"Dirección de Recursos Humanos I","Administración Financiera":"Tributación Empresarial;Contabilidad II","Econometría":"Inferencia Estadística","Política Económica":"Macroeconomía","Finanzas e Inversiones":"Administración Financiera","Sistemas de Información para la Gestión":"Gestión de Costos","Economía Internacional":"Política Económica","Administración de Operaciones":"Sistemas de Información para la Gestión","Ciencia de Datos para Negocios":"Econometría","Crecimiento y Desarrollo Económico":"Política Económica","Marketing Digital":"Marketing II","Finanzas Avanzadas":"Finanzas e Inversiones","Emprendimiento y Desarrollo Empresarial":"Marketing I;Finanzas Corporativas","Negocios Internacionales":"Marketing II;Inglés de Negocios II"};
REQUISITOS_UFRO_EXTRA['UFRO-TERAPIA-OCUPACIONAL']={"Psicología II":"Psicología I","Gestión e Investigación en Salud II":"Gestión e Investigación en Salud I","Terapia Ocupacional y Ciencia de la Ocupación III":"Terapia Ocupacional y Ciencia de la Ocupación II","Gestión e Investigación en Salud III":"Gestión e Investigación en Salud II","Terapia Ocupacional y Ciencia de la Ocupación IV":"Terapia Ocupacional y Ciencia de la Ocupación III","Terapia Ocupacional y Neurociencias":"Fisiología","Terapia Ocupacional en Inclusión Sociocomunitaria I":"Socioantropología","Gestión e Investigación en Salud IV":"Gestión e Investigación en Salud III","Terapia Ocupacional y Biomecánica":"Anatomía","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto I":"Semiología y Psicopatología","Terapia Ocupacional en Inclusión Sociocomunitaria II":"Terapia Ocupacional en Inclusión Sociocomunitaria I","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Física Adulto I":"Terapia Ocupacional y Neurociencias","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto II":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto I","Terapia Ocupacional en Inclusión Sociocomunitaria III":"Terapia Ocupacional en Inclusión Sociocomunitaria II","Taller de Ortesis y Tecnologías de Asistencia I":"Terapia Ocupacional y Biomecánica","Terapia Ocupacional y Ciencia de la Ocupación Basada en la Evidencia I":"Proceso de Intervención en Terapia Ocupacional","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Física Adulto II":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Física Adulto I","Destrezas Profesionales Aplicadas I":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto II","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Infancia y Adolescencia II":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Infancia y Adolescencia I","Taller de Ortesis y Tecnologías de Asistencia II":"Taller de Ortesis y Tecnologías de Asistencia I","Terapia Ocupacional y Ciencia de la Ocupación Basada en la Evidencia II":"Terapia Ocupacional y Ciencia de la Ocupación Basada en la Evidencia I","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Personas Mayores":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Física Adulto II","Destrezas Profesionales Aplicadas II":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Salud Mental Adulto II","Terapia Ocupacional y Estrategias de Intervención Aplicadas en Contexto Educativo":"Terapia Ocupacional y Estrategias de Intervención Aplicadas en Infancia y Adolescencia II"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-MATEMATICA']={"Precálculo":"Trigonometría y Geometría Analítica","Geometría Plana II":"Geometría Plana I","Cálculo I":"Precálculo","Teoría de Números":"Aritmética","Geometría del Espacio":"Geometría Plana II","Teorías de la Educación":"Fundamentos del Aprendizaje","Álgebra Lineal":"Álgebra","Cálculo II":"Cálculo I","Análisis Exploratorio de Datos":"Cálculo I","Didáctica de la Matemática I":"Teoría de Números","Conjuntos Numéricos":"Álgebra Lineal","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Didáctica de la Matemática II":"Didáctica de la Matemática I","Estructuras Algebraicas I":"Conjuntos Numéricos","Cálculo III":"Cálculo II","Probabilidades":"Cálculo II","Práctica Intermedia I":"Práctica Inicial II","Estructuras Algebraicas II":"Estructuras Algebraicas I","Programación":"Informática Educativa II","Inferencia Estadística":"Probabilidades","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Historia de la Matemática":"Estructuras Algebraicas I","Ecuaciones Diferenciales":"Cálculo III","Práctica Profesional II":"Práctica Profesional I"};
REQUISITOS_UFRO_EXTRA['UFRO-AGRONOMIA']={"Álgebra y Trigonometría":"Bases Matemáticas","Botánica Agrícola":"Biología General","Química Orgánica":"Fundamentos de la Química","Cálculo":"Álgebra y Trigonometría","Bioquímica":"Química Orgánica","Zootecnia":"Práctica Integrada Agropecuaria","Microbiología Agrícola":"Biología General","Fisiología Vegetal":"Bioquímica","Bioestadística":"Cálculo","Biofísica":"Cálculo","Práctica Integrada de Cultivos y Ganadería":"Práctica Integrada Agropecuaria","Genética":"Bioquímica","Praderas y Pasturas":"Fisiología Vegetal","Fitopatología Agrícola":"Microbiología Agrícola","Entomología Agrícola":"Bioestadística","Práctica Integrada de Hortalizas y Frutales":"Práctica Integrada de Cultivos y Ganadería","Manejo Integrado Fitosanitario":"Fitopatología Agrícola;Entomología Agrícola","Nutrición y Alimentación Animal":"Economía;Praderas y Pasturas","Nutrición Vegetal":"Fisiología Vegetal","Formulación y Evaluación de Proyectos":"Gestión Comercial Agropecuaria","Producción de Cultivos":"Manejo Integrado Fitosanitario;Nutrición Vegetal","Producción de Frutales":"Manejo Integrado Fitosanitario;Nutrición Vegetal","Producción de Leche":"Nutrición y Alimentación Animal","Producción de Carne":"Nutrición y Alimentación Animal"};
REQUISITOS_UFRO_EXTRA['UFRO-QUIMICA-FARMACIA']={"Química General II":"Química General I","Física General":"Matemática I","Matemática II":"Matemática I","Histología":"Biología Celular;Anatomía y Embriología Humana","Química Orgánica I":"Química General II","Química Inorgánica":"Química General I","Fisicoquímica I":"Física General;Matemática II","Biomedicina I":"Histología","Química Analítica":"Química General II","Química Orgánica II":"Química Orgánica I","Fisicoquímica II":"Fisicoquímica I","Biomedicina II":"Biomedicina I","Laboratorio de Química Orgánica":"Química Orgánica I","Análisis Instrumental":"Química Analítica","Bioquímica General":"Química Orgánica II;Análisis Instrumental","Fisiopatología I":"Biomedicina II","Microbiología":"Biomedicina II","Operaciones Unitarias":"Fisicoquímica II","Bromatología":"Análisis Instrumental","Fisiopatología II":"Fisiopatología I","Bioquímica Clínica":"Bioquímica General","Farmacología I":"Bioquímica General;Fisiopatología I","Farmacoquímica I":"Química Orgánica II","Salud Pública":"Ética","Biología Molecular":"Bioquímica Clínica","Farmacología II":"Fisiopatología II;Farmacología I","Tecnología Farmacéutica I":"Operaciones Unitarias","Farmacoquímica II":"Farmacoquímica I","Administración y Gestión Farmacéutica":"Ética","Farmacia Clínica I":"Farmacología II","Tecnología Farmacéutica II":"Tecnología Farmacéutica I","Epidemiología Estadística":"Salud Pública","Desarrollo Comunicacional y Educativo":"Administración y Gestión Farmacéutica","Toxicología":"Farmacología II","Farmacia Clínica II":"Farmacia Clínica I","Nutrición Clínica":"Farmacia Clínica I;Tecnología Farmacéutica II","Metodología de Investigación":"Epidemiología Estadística","Legislación Farmacéutica":"Tecnología Farmacéutica II","Farmacia Clínica III":"Farmacia Clínica II"};
REQUISITOS_UFRO_EXTRA['UFRO-MEDICINA-VETERINARIA']={"Histoembriología":"Biología Celular y Molecular","Bioquímica":"Química General y Orgánica","Genética":"Biología Celular y Molecular","Anatomía Veterinaria Aplicada":"Anatomía Veterinaria","Inmunología":"Genética","Microbiología Veterinaria":"Bioquímica","Fisiología":"Bioquímica","Fisiopatología Veterinaria":"Histoembriología;Fisiología","Enfermedades Infecciosas en Animales":"Inmunología;Microbiología Veterinaria","Parasitología Veterinaria":"Inmunología;Microbiología Veterinaria","Fisiología Reproductiva":"Anatomía Veterinaria Aplicada;Fisiología","Semiología Veterinaria":"Anatomía Veterinaria Aplicada","Enfermedades Transmitidas por Animales":"Enfermedades Infecciosas en Animales;Parasitología Veterinaria","Reproducción Animal":"Fisiología Reproductiva","Medicina Interna":"Semiología Veterinaria","Epidemiología":"Bioestadística;Enfermedades Transmitidas por Animales","Seguridad e Inocuidad de los Alimentos":"Enfermedades Transmitidas por Animales","Genética y Mejoramiento Animal":"Bioestadística;Reproducción Animal","Manejo de Fauna Silvestre y Animales Exóticos":"Sistemas de Conservación de Fauna Silvestre","Farmacología y Toxicología":"Medicina Interna;Seguridad e Inocuidad de los Alimentos","Salud Pública Veterinaria":"Epidemiología;Seguridad e Inocuidad de los Alimentos","Producción de Rumiantes":"Genética y Mejoramiento Animal","Patología Clínica":"Medicina Interna","Clínica de Animales Mayores":"Patología Clínica","Cirugía y Anestesiología":"Farmacología y Toxicología","Clínica de Animales Menores":"Patología Clínica","Producción de No Rumiantes":"Genética y Mejoramiento Animal","Manejo Sustentable de Residuos Animales":"Salud Pública Veterinaria","Administración y Gestión Veterinaria":"Producción de Rumiantes;Producción de No Rumiantes"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS']={"Matemática II":"Matemática I","Biología de la Reproducción":"Introducción a la Biología","Interacciones y Reactividad Química de la Materia":"Estructura y Función de la Materia","Matemática III":"Matemática II","Bases Estructurales I":"Biología de la Reproducción","Cinética y Equilibrio Químico":"Interacciones y Reactividad Química de la Materia","Física II":"Física I","Teorías de la Educación":"Fundamentos del Aprendizaje","Ecología y Evolución":"Biología de la Reproducción","Funciones Orgánicas I":"Bases Estructurales I","Introducción a la Química Orgánica":"Cinética y Equilibrio Químico","Física III":"Física II"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS-BIOLOGIA']={"Matemática II":"Matemática I","Biología de la Reproducción":"Introducción a la Biología","Interacciones y Reactividad Química de la Materia":"Estructura y Función de la Materia","Matemática III":"Matemática II","Bases Estructurales I":"Biología de la Reproducción","Cinética y Equilibrio Químico":"Interacciones y Reactividad Química de la Materia","Física II":"Física I","Teorías de la Educación":"Fundamentos del Aprendizaje","Ecología y Evolución":"Biología de la Reproducción","Funciones Orgánicas I":"Bases Estructurales I","Introducción a la Química Orgánica":"Cinética y Equilibrio Químico","Física III":"Física II","Didáctica de las Ciencias Naturales":"Teorías de la Educación","Ultraestructura y Función Celular":"Bases Estructurales I","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Genética General":"Ultraestructura y Función Celular","Bases Estructurales II":"Ultraestructura y Función Celular","Funciones Orgánicas II":"Funciones Orgánicas I","Inmunología General":"Funciones Orgánicas I","Práctica Intermedia I":"Práctica Inicial II","Didáctica de la Biología":"Didáctica de las Ciencias Naturales","Funciones Orgánicas III":"Funciones Orgánicas II","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Biología Molecular":"Funciones Orgánicas III","Neurociencias":"Bases Estructurales II","Práctica Profesional II":"Práctica Profesional I"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS-QUIMICA']={"Matemática II":"Matemática I","Biología de la Reproducción":"Introducción a la Biología","Interacciones y Reactividad Química de la Materia":"Estructura y Función de la Materia","Matemática III":"Matemática II","Bases Estructurales I":"Biología de la Reproducción","Cinética y Equilibrio Químico":"Interacciones y Reactividad Química de la Materia","Física II":"Física I","Teorías de la Educación":"Fundamentos del Aprendizaje","Ecología y Evolución":"Biología de la Reproducción","Funciones Orgánicas I":"Bases Estructurales I","Introducción a la Química Orgánica":"Cinética y Equilibrio Químico","Física III":"Física II","Didáctica de las Ciencias Naturales":"Teorías de la Educación","Química Inorgánica":"Cinética y Equilibrio Químico","Química Orgánica I":"Introducción a la Química Orgánica","Laboratorio Química Orgánica I":"Introducción a la Química Orgánica","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Físico-Química I":"Química Inorgánica","Laboratorio de Química Inorgánica":"Química Inorgánica","Química Orgánica II":"Química Orgánica I","Práctica Intermedia I":"Práctica Inicial II","Didáctica de la Química":"Didáctica de las Ciencias Naturales","Química Analítica":"Laboratorio de Química Inorgánica","Físico-Química II":"Físico-Química I","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Química Inorgánica Avanzada":"Química Analítica;Físico-Química II","Bioquímica":"Química Orgánica II","Unidad de Investigación en Química":"Laboratorio Química Orgánica II;Química Analítica","Práctica Profesional II":"Práctica Profesional I"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-CIENCIAS-FISICA']={"Matemática II":"Matemática I","Biología de la Reproducción":"Introducción a la Biología","Interacciones y Reactividad Química de la Materia":"Estructura y Función de la Materia","Matemática III":"Matemática II","Bases Estructurales I":"Biología de la Reproducción","Cinética y Equilibrio Químico":"Interacciones y Reactividad Química de la Materia","Física II":"Física I","Teorías de la Educación":"Fundamentos del Aprendizaje","Ecología y Evolución":"Biología de la Reproducción","Funciones Orgánicas I":"Bases Estructurales I","Introducción a la Química Orgánica":"Cinética y Equilibrio Químico","Física III":"Física II","Didáctica de las Ciencias Naturales":"Teorías de la Educación","Métodos Matemáticos de la Física I":"Matemática III","Mecánica":"Física III","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Métodos Matemáticos de la Física II":"Métodos Matemáticos de la Física I","Electromagnetismo":"Física III;Métodos Matemáticos de la Física I","Termodinámica":"Mecánica","Laboratorio de Física I":"Didáctica de las Ciencias Naturales;Mecánica","Práctica Intermedia I":"Práctica Inicial II","Didáctica de la Física":"Didáctica de las Ciencias Naturales","Ondas y Óptica":"Electromagnetismo","Laboratorio de Física II":"Laboratorio de Física I","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Mecánica Analítica":"Métodos Matemáticos de la Física II;Termodinámica","Física Contemporánea":"Física Moderna","Práctica Profesional II":"Práctica Profesional I"};
REQUISITOS_UFRO_EXTRA['UFRO-MEDICINA-2026']={"Introducción a la Bioquímica y Biología Molecular":"Biología Celular","Anatomía II":"Anatomía I","Embriología Humana":"Anatomía I","Histología I":"Biología Celular","Desarrollo Personal e Interpersonal II":"Desarrollo Personal e Interpersonal I","Salud, Cultura y Sociedad II":"Salud, Cultura y Sociedad I","Bioquímica y Genética Médica":"Introducción a la Bioquímica y Biología Molecular","Neuroanatomía":"Anatomía II","Fisiología Integrada I":"Histología I","Histología II":"Anatomía II;Histología I","Inmunología General":"Introducción a la Bioquímica y Biología Molecular","Fisiología Integrada II":"Fisiología Integrada I","Fundamentos y Métodos de Investigación en Salud II":"Fundamentos y Métodos de Investigación en Salud I","Psicología Médica":"Desarrollo Personal e Interpersonal II","Microbiología General":"Fisiología Integrada I","Patología General":"Neuroanatomía","Semiología":"Fisiología Integrada II;Psicología Médica","Fisiopatología Integrada I":"Fisiología Integrada II","Fundamentos y Métodos de Investigación en Salud Pública y Colectiva":"Fundamentos y Métodos de Investigación en Salud II","Farmacología General":"Microbiología General","Anatomía Patológica":"Patología General","Medicina Interna I":"Semiología;Farmacología General","Fisiopatología Integrada II":"Fisiopatología Integrada I","Gestión y Administración en Salud I":"Fundamentos y Métodos de Investigación en Salud Pública y Colectiva","Medicina Interna II":"Medicina Interna I","Bioética II":"Bioética I","Gestión y Administración en Salud II":"Gestión y Administración en Salud I","Fisiopatología Integrada III":"Fisiopatología Integrada II","Patología Quirúrgica":"Medicina Interna II","Neurología":"Medicina Interna II;Fisiopatología Integrada III","Medicina Legal":"Anatomía Patológica","Gestión y Administración en Salud III":"Gestión y Administración en Salud II","Dermatología":"Medicina Interna II","Obstetricia, Ginecología y Salud Pública":"Patología Quirúrgica","Psicopatología":"Neurología","Oftalmología":"Medicina Interna II","Urología":"Patología Quirúrgica","Pediatría, Cirugía Pediátrica y Salud Pública":"Patología Quirúrgica","Otorrinolaringología":"Medicina Interna II","Psiquiatría":"Psicopatología","Medicina de Urgencia Adultos":"Patología Quirúrgica","Una Salud":"Gestión y Administración en Salud III"};
REQUISITOS_UFRO_EXTRA['UFRO-NUTRICION-DIETETICA-2026']={"Alimentos y Técnicas Dietéticas II":"Alimentos y Técnicas Dietéticas I","Fisiología":"Biología Celular","Bioquímica Nutricional":"Química General y Orgánica","Histología":"Biología Celular","Nutrición del Adulto":"Alimentos y Técnicas Dietéticas II","Fisiopatología":"Fisiología","Evaluación del Estado Nutricional de Adulto":"Nutrición del Adulto","Planificación Alimentaria":"Nutrición del Adulto","Práctica de Educación Alimentaria Nutricional":"Educación Alimentaria Nutricional","Nutrición Clínica del Adulto I":"Fisiopatología;Evaluación del Estado Nutricional de Adulto","Nutrición Comunitaria":"Salud Pública y Nutrición","Práctica de Nutrición, Ejercicio y Salud":"Nutrición, Ejercicio y Salud","Nutrición Clínica del Adulto II":"Nutrición Clínica del Adulto I","Dirección y Gestión del Talento Humano":"Gestión Estratégica de Servicios de Alimentación y Nutrición","Práctica Atención Primaria en Salud":"Nutrición Clínica del Adulto II","Nutrición Materno Infantil II":"Nutrición Materno Infantil I","Aseguramiento de la Calidad Alimentaria":"Microbiología y Tecnología de los Alimentos","Diseño Proyecto de Investigación":"Metodología de la Investigación"};
REQUISITOS_UFRO_EXTRA['UFRO-PSICOLOGIA-2027']={"Evaluación Psicológica en la Infancia":"Desarrollo Humano en la Primera Infancia;Psicopatología Infanto Juvenil","Desarrollo de Competencias para la Prevención y Promoción Psicosocial":"Desarrollo de Competencias Interpersonales;Desarrollo de Competencias de Interacción en Psicología","Evaluación Psicológica en la Adolescencia":"Desarrollo Humano en la Niñez Intermedia y Adolescencia;Psicopatología Infanto Juvenil","Análisis de Datos Cualitativos":"Métodos Cualitativos de Investigación","Análisis de Datos Cuantitativos":"Métodos Cuantitativos de Investigación","Investigación en Psicología I":"Análisis de Datos Cualitativos;Análisis de Datos Cuantitativos","Evaluación Psicológica en la Adultez":"Desarrollo Humano en la Adultez;Psicopatología Adulto","Intervención Psicológica Individual y Grupal":"Escenarios de Intervención Clínica;Escenarios de Intervención Educacional","Intervención Psicológica en Comunidades y Organizaciones":"Escenarios de Intervención Comunitaria;Escenarios de Intervención Organizacional","Investigación en Psicología II":"Investigación en Psicología I","Práctica Profesional Integrada II":"Práctica Profesional Integrada I","Práctica Profesional de Habilidades Clínicas II":"Práctica Profesional de Habilidades Clínicas I"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-INFORMATICA-2027']={"Programación Orientada a Objetos":"Fundamentos de Programación","Fundamentos de Inteligencia Artificial":"Fundamentos de Ingeniería y Computación","Matemática para la Computación":"Fundamentos de Matemática","Física para la Informática":"Fundamentos de Física","Análisis de Algoritmos y Estructuras de Datos":"Programación Orientada a Objetos","Aprendizaje Automático":"Fundamentos de Inteligencia Artificial","Estadística para la Computación":"Matemática para la Computación","Desarrollo de Aplicaciones":"Análisis de Algoritmos y Estructuras de Datos","Aprendizaje Profundo":"Aprendizaje Automático","Bases de Datos II":"Bases de Datos I","Ingeniería de Sistemas":"Desarrollo de Aplicaciones","Procesamiento de Lenguaje Natural":"Aprendizaje Profundo","Modelado de Procesos de Datos":"Bases de Datos II","Computación en la Nube":"Infraestructura TI y Ciberseguridad","Arquitectura de Sistemas":"Ingeniería de Sistemas","Requerimientos y Pruebas":"Ingeniería de Sistemas","Desarrollo de Sistemas Multiagentes":"Procesamiento de Lenguaje Natural","Ingeniería de Datos":"Modelado de Procesos de Datos","Ciencia de Datos":"Ingeniería de Datos","Innovación de Proyectos TI":"Dirección de Proyectos TI","Visión por Computador y Robótica":"Ingeniería de Datos","Proyecto de Analítica Avanzada":"Ciencia de Datos","Seminario de Licenciatura y Titulación":"Ciencia de Datos"};
REQUISITOS_UFRO_EXTRA['UFRO-BIOQUIMICA-2027']={"Introducción a la Genética":"Biología Celular","Química General II":"Química General I","Matemática II":"Matemática I","Aplicación del Método Científico":"Fundamentos y Evolución de la Bioquímica","Física General":"Matemática I","Morfología Humana":"Introducción a la Genética","Química Analítica":"Química General II","Química Orgánica I":"Química General I","Física Aplicada":"Física General","Microbiología General":"Introducción a la Genética","Bioseguridad y Bioética":"Aplicación del Método Científico","Análisis Instrumental":"Química Analítica","Química Orgánica II":"Química Orgánica I","Biología Molecular":"Morfología Humana","Fisicoquímica I":"Química Analítica","Microbiología Diagnóstica":"Microbiología General","Laboratorio de Química Orgánica":"Química Orgánica II","Bioquímica I":"Análisis Instrumental","Fisiología Humana y Fisiopatología":"Morfología Humana","Fisiología Vegetal":"Biología Molecular","Principios de Farmacología":"Fisiología Humana y Fisiopatología","Fisicoquímica II":"Fisicoquímica I","Bioquímica II":"Bioquímica I","Inmunología":"Fisiología Humana y Fisiopatología","Genómica":"Bioestadística","Proteómica y Metabolómica":"Bioquímica II","Fundamentos de Economía y Finanzas Aplicados":"Bioestadística","Compuestos Bioactivos y Bioproductos":"Principios de Farmacología","Bioquímica Clínica":"Inmunología;Práctica de Estudios I","Bioinformática Aplicada":"Genómica;Práctica de Estudios I","Formulación de Proyectos":"Proteómica y Metabolómica;Práctica de Estudios I","Gestión de Laboratorios y Control de Calidad":"Fundamentos de Economía y Finanzas Aplicados;Práctica de Estudios I","Bromatología":"Compuestos Bioactivos y Bioproductos;Práctica de Estudios I","Innovación y Emprendimiento":"Formulación de Proyectos","Unidad de Investigación":"Formulación de Proyectos"};
REQUISITOS_UFRO_EXTRA['UFRO-ODONTOLOGIA-2027']={"Anatomía Topográfica de Cabeza y Cuello":"Anatomía General Básica","Histología":"Biología Celular","Bioquímica":"Ciencias Químicas para la Salud","Fisiología General":"Histología","Fisiología Oral y Maxilofacial":"Anatomía Topográfica de Cabeza y Cuello","Preclínico I":"Bioética","Imagenología Oral y Maxilofacial":"Anatomía Topográfica de Cabeza y Cuello","Fisiopatología":"Fisiología General","Preclínico II":"Preclínico I;Imagenología Oral y Maxilofacial","Patología General":"Fisiopatología","Farmacología":"Microbiología Oral","Preclínico III":"Preclínico II","Patología Oral y Maxilofacial":"Patología General","Clínica Odontológica":"Preclínico III","Gestión y Administración en Salud II":"Gestión y Administración en Salud I","Clínica Odontológica del Adulto I":"Clínica Odontológica;Farmacología","Clínica Odontológica Pediátrica I":"Clínica Odontológica;Farmacología","Gestión de Calidad en Salud":"Gestión y Administración en Salud II","Clínica Odontológica del Adulto II":"Clínica Odontológica del Adulto I","Clínica Odontológica Pediátrica II":"Clínica Odontológica Pediátrica I","Medicina Oral":"Patología Oral y Maxilofacial","Clínica Odontológica del Adulto III":"Clínica Odontológica del Adulto II","Clínica Odontológica Pediátrica III":"Clínica Odontológica Pediátrica II","Intervención Intersectorial en Promoción y Prevención I":"Gestión de Calidad en Salud","Clínica Odontológica del Adulto IV":"Clínica Odontológica del Adulto III","Clínica Odontológica Pediátrica IV":"Clínica Odontológica Pediátrica III","Intervención Intersectorial en Promoción y Prevención II":"Intervención Intersectorial en Promoción y Prevención I","Práctica Profesional Controlada II":"Práctica Profesional Controlada I"};
REQUISITOS_UFRO_EXTRA['UFRO-INGENIERIA-RECURSOS-NATURALES-2027']={"Precálculo":"Bases Matemáticas","Química Ambiental":"Química General","Botánica":"Biología General","Cálculo Aplicado":"Precálculo","Edafología y Conservación de Suelos":"Geología y Geomorfología","Zoología":"Biodiversidad","Ciencia de Datos para Recursos Naturales":"Bases Matemáticas","Ecología":"Botánica","Economía Ambiental y de Recursos Naturales":"Cálculo Aplicado","Estadística":"Ciencia de Datos para Recursos Naturales","Fauna Silvestre":"Zoología","Flora, Vegetación y Funga":"Ecología","Climatología":"Geología y Geomorfología","Reconocimiento del Entorno Natural":"Zoología;Ecología","Sistemas Agropecuarios Sostenibles":"Economía Ambiental y de Recursos Naturales","Biometría":"Estadística","Limnología y Recursos Hidrobiológicos":"Fauna Silvestre","Cartografía y SIG":"Climatología","Modelación Ecológica":"Biometría","Inventario y Monitoreo de Flora y Fauna":"Biometría","Recursos Hídricos":"Limnología y Recursos Hidrobiológicos","Geomática y Sensores Remotos":"Cartografía y SIG","Legislación Ambiental":"Sistemas Agropecuarios Sostenibles","Práctica I":"Reconocimiento del Entorno Natural;Flora, Vegetación y Funga","Inventario y Monitoreo de Suelo, Agua y Aire":"Recursos Hídricos","Gobernanza Ambiental":"Legislación Ambiental","Manejo de Recursos Naturales en Sistemas Silvícolas":"Sistemas Agropecuarios Sostenibles","Formulación y Gestión de Proyectos Ambientales":"Modelación Ecológica","Adaptación y Mitigación al Cambio Climático":"Gestión y Valorización de Residuos","Evaluación de Impacto Ambiental":"Gobernanza Ambiental","Restauración de Ambientes Degradados":"Manejo de Recursos Naturales en Sistemas Silvícolas","Educación y Divulgación Ambiental":"Formulación y Gestión de Proyectos Ambientales","Práctica II":"Práctica I;Gobernanza Ambiental","Gestión de Cuencas Hidrográficas":"Práctica II","Gestión de Áreas Protegidas":"Restauración de Ambientes Degradados","Planificación y Gestión Territorial":"Práctica II","Seminario de Vinculación Profesional":"Evaluación de Impacto Ambiental;Restauración de Ambientes Degradados","Energías Renovables":"Adaptación y Mitigación al Cambio Climático"};
REQUISITOS_UFRO_EXTRA['UFRO-TECNOLOGIA-MEDICA-BIOANALISIS-2027']={"Histología":"Anatomía","Bioquímica General":"Biología Celular","Fisiopatología y Farmacología":"Fisiología","Bioquímica Clínica I":"Bioquímica General","Inmunología":"Fisiopatología y Farmacología","Bioquímica Clínica II":"Bioquímica Clínica I","Hematología I":"Bioquímica Clínica I","Parasitología I":"Fisiopatología y Farmacología","Inmunología Clínica":"Inmunología","Diagnóstico Molecular":"Bioquímica Clínica II","Hematología II":"Hematología I","Parasitología II":"Parasitología I","Inmunohematología":"Hematología II","Microbiología I":"Inmunología Clínica","Medicina Transfusional":"Inmunohematología","Microbiología II":"Microbiología I","Investigación II":"Investigación I","Gestión de Calidad en Unidades de Apoyo Diagnóstico":"Gestión y Administración en Unidades de Apoyo Diagnóstico","Diagnóstico Integrado Bioanálisis":"Medicina Transfusional;Microbiología II"};
REQUISITOS_UFRO_EXTRA['UFRO-TECNOLOGIA-MEDICA-IMAGENOLOGIA-2027']={"Histología":"Anatomía","Bioquímica General":"Biología Celular","Fisiopatología y Farmacología":"Fisiología","Fundamentos de Imagenología":"Física General","Anatomía Radiológica I":"Anatomía","Matemáticas Aplicada":"Matemáticas","Técnicas Radiológicas I":"Fundamentos de Imagenología","Anatomía Radiológica II":"Anatomía Radiológica I","Física Aplicada I":"Matemáticas Aplicada","Técnicas Radiológicas II":"Técnicas Radiológicas I","Física Aplicada II":"Física Aplicada I","Mamografía":"Técnicas Radiológicas I","Técnicas Radiológicas III":"Técnicas Radiológicas II","Tomografía Computarizada":"Física Aplicada II","Dosimetría y Protección Radiológica":"Física Aplicada II","Práctica Inicial en Centro de Salud Imagenología":"Técnicas Radiológicas II","Resonancia Nuclear Magnética":"Técnicas Radiológicas III","Práctica Integrada en Centro de Salud Imagenología":"Tomografía Computarizada","Investigación II":"Investigación I","Gestión de Calidad en Unidades de Apoyo Diagnóstico":"Gestión y Administración de Unidades de Apoyo Diagnóstico"};
// Carreras cuya malla salió del PDF de admisión y calza con su resolución.
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-CASTELLANO-COMUNICACION']={"Teorías de la Educación":"Fundamentos del Aprendizaje","Estructura y Funciones de Texto":"Gramática de la Oración","Comunicación Pública":"Teoría de la Comunicación Humana","Tipología de la Lengua Española":"Gramática de la Oración","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Didáctica de la Especialidad I":"Práctica Inicial I","Literatura Latinoamericana II":"Literatura Latinoamericana I","Literatura Chilena II":"Literatura Chilena I","Práctica Intermedia I":"Práctica Inicial II","Didáctica de la Especialidad II":"Didáctica de la Especialidad I","Tópicos de Sociolingüística":"Tipología de la Lengua Española","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Comunicación Escénica y Espectacular":"Texto Dramático y Teatral","Práctica Profesional II":"Práctica Profesional I"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-EDUCACION-DIFERENCIAL']={"Desarrollo Personal y de Habilidades Comunicativas II":"Desarrollo Personal y de Habilidades Comunicativas I","Evaluación Multidimensional II":"Evaluación Multidimensional I","Práctica Inicial II":"Práctica Inicial I","Práctica Intermedia I":"Práctica Inicial II","Seminario de Investigación Aplicada":"Metodología de la Investigación","Evaluación de Proyectos para la Inclusión":"Diseño y Gestión de Proyectos con Enfoque Inclusivo","Práctica Intermedia II":"Práctica Intermedia I","Práctica Profesional I":"Práctica Intermedia II"};
REQUISITOS_UFRO_EXTRA['UFRO-SOCIOLOGIA']={"Manejo y Análisis de Base de Datos":"Técnicas Cuantitativas de Recolección de Datos","Análisis Cualitativo de Información":"Técnicas Cualitativas de Producción de Información","Práctica Intermedia":"Manejo y Análisis de Base de Datos;Análisis Cualitativo de Información","Análisis Multivariado I":"Manejo y Análisis de Base de Datos","Análisis Multivariado II":"Manejo y Análisis de Base de Datos","Investigación Aplicada I":"Análisis Multivariado I;Análisis Multivariado II","Investigación Aplicada II":"Investigación Aplicada I"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-INGLES']={"Comunicación en Inglés Nivel Pre Intermedio":"Comunicación en Inglés Nivel Inicial","Fonética y Fonología Inglesa Aplicada I":"Taller de Pronunciación en Inglés","Comunicación en Inglés Nivel Intermedio I":"Comunicación en Inglés Nivel Pre Intermedio","Lingüística Aplicada":"Introducción a la Lingüística","Fonética y Fonología Inglesa Aplicada II":"Fonética y Fonología Inglesa Aplicada I","Teorías de la Educación":"Fundamentos del Aprendizaje","Comunicación en Inglés Nivel Intermedio II":"Comunicación en Inglés Nivel Intermedio I","Didáctica de la Especialidad I":"Lingüística Aplicada","Texto y Discurso":"Introducción a la Lingüística","Competencia Comunicativa en Inglés Nivel Post Intermedio I":"Comunicación en Inglés Nivel Intermedio II","Didáctica de la Especialidad II: Enseñanza de los Componentes Lingüísticos del Idioma Inglés":"Didáctica de la Especialidad I","Gramática Aplicada":"Introducción a la Lingüística","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Competencia Comunicativa en Inglés Nivel Post Intermedio II":"Competencia Comunicativa en Inglés Nivel Post Intermedio I","Didáctica de la Especialidad III: Desarrollo de las Habilidades Comunicacionales en Inglés":"Didáctica de la Especialidad I","Morfosintaxis del Inglés I":"Gramática Aplicada","Práctica Intermedia I":"Práctica Inicial II","Competencia Comunicativa en Inglés Nivel Avanzado I":"Competencia Comunicativa en Inglés Nivel Post Intermedio II","Morfosintaxis del Inglés II":"Morfosintaxis del Inglés I","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Competencia Comunicativa en Inglés Nivel Avanzado II":"Competencia Comunicativa en Inglés Nivel Avanzado I","Literatura en Lengua Inglesa":"Competencia Comunicativa en Inglés Nivel Post Intermedio II","Práctica Profesional II":"Práctica Profesional I"};
REQUISITOS_UFRO_EXTRA['UFRO-PEDAGOGIA-EDUCACION-FISICA-DEPORTES-RECREACION']={"Desarrollo y Aprendizaje de la Motricidad":"Teoría de la Motricidad y el Juego","Teorías de la Educación":"Fundamentos del Aprendizaje","Fisiología del Ejercicio Físico":"Fisiología","Evaluación para el Aprendizaje":"Diseño del Currículum","Práctica Inicial II":"Práctica Inicial I","Didáctica de la Educación Física II":"Didáctica de la Educación Física I","Evaluación Postural y Biotipología":"Biomecánica","Práctica Intermedia I":"Práctica Inicial II","Seminario de Grado":"Metodología de la Investigación","Práctica Intermedia II":"Práctica Intermedia I","Práctica Profesional II":"Práctica Profesional I"};
