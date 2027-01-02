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
