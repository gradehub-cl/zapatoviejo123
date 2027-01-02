// Mallas curriculares UPLA, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad de Playa Ancha.
//
// Salen de la «Malla curricular» de cada ficha de upla.cl/admision (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-upla.md.
var MALLAS_UPLA_EXTRA={};

// Traducción e Interpretación Inglés-Español: https://www.upla.cl/admision/carreras-profesionales/facultad-de-humanidades/traduccion-e-interpretacion-ingles-espanol/
MALLAS_UPLA_EXTRA['UPLA-TRADUCCION-INTERPRETACION-INGLES-ESPANOL']={
  1:['TIC para la Vida Académica','Lengua Inglesa Nivel Usuario Básico','Lengua C I','Habilidades Comunicativas en Castellano','Autogestión, Emprendiiento y Relaciones Públicas'],
  2:['Comunicación Oral y Escrita en Español','Lengua Inglesa Nivel Usuario Preintermedio','Lengua C II','Análisis Morfosintáctico del Castellano','Fonética Inglesa'],
  3:['Lengua Inglesa Nivel Usario Básico Intermedio','Lengua C III','Análisis Semántico Redacción en Lengua Castellana','Universales del Lenguaje'],
  4:['Lengua Inglesa Nivel Usuario Intermedio','Lengua C IV','Mediación Lingüística y Protocolo','Taller de Lectura y Composición en Lengua Inglesa','Seminario de Integración de Saberes'],
  5:['Lengua Inglesa Nivel Usuario Preavanzado','Lengua C V','Análisis de Discurso y Producción de Textos en Castellano','Inteligencia Artificial y Computación','Taller de Traducción General','Taller de Interpretación de Contacto y Oratoria'],
  6:['Lengua Inlesa Nivel Usuario Avanzado','Lengua C VI','Análisis Morfosintáctico del Inglés','Control de Calidad y Posedición de Textos en Castellano','Taller de Traducción Especializado en Ciencias Naturales / IA','Taller de Interpretación Consecutiva Nivel Básico'],
  7:['Lectura Inglesa Nivel Usuario Avanzado Superior','Lengua C VII – Taller de Traducción','Análisis Semántico y Redacción en Lengua Inglesa','Gramática Contrastiva Inglés-Castellano','Taller de Traducción Especializada en Tecnología / IA','Taller de Interpretación Simultáneo Básico'],
  8:['Lengua Inglesa Nivel Usuario Avanzado Consolidado','Metodología de la Investigación','Taller de Traducción Audiovisual','Taller de Traducción Especializada en Ciencias Humanas / IA','Taller de Traducción Literaria','Taller de Interpretación Simultánea Nivel Avanzado'],
  9:['Lengua Inglesa en Contextos Profesionales','Tendencias Actuales de la Lingüística Aplicada','Taller de Traducción Inversa Asistida por IA','Taller de Posedición','Taller de Interpretación Simultánea Inversa'],
  10:['Trabajo de Título en Traducción','Trabajo de Título en Interpretación','Sellos Upla'],
};

// Pedagogía en Educación Física: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-actividad-fisica-y-del-deporte/pedagogia-en-educacion-fisica-2/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-EDUCACION-FISICA']={
  1:['Condición Física para una Vida Saludable','Expresión Corporal','Juego e Iniciación Deportiva','Fundamentos de la Educación Física y del Deporte','Introducción a la Didáctica','TIC para la Vida Académica'],
  2:['Fundamentos Anatómicos del Movimiento Humano','Desarrollo y Aprendizaje Motor','Danzas Folklóricas y Bailes Sociales','Fundamentos Sociológicos de la Educación','Psicología del Desarrollo','Comunicación Oral y Escrita en Español'],
  3:['Biomecánica del Movimiento Humano','Movimiento Humano y Neurociencias','Didáctica de los Deportes: Atletismo y Natación','Didáctica y Gestión de la Clase de Educación Física','Psicología Educacional y del Aprendizaje','Lengua Extranjera (Inglés) Oral y Escrita – Nivel Elemental'],
  4:['Bases Biológicas del Ejercicio','Práctica I','Didáctica de los Deportes: Fútbol y Básquetbol','Prevención y Autocuidado en la Práctica Físico-Deportiva','Filosofía de la Educación','Lengua Extranjera (Inglés) Oral y Escrita – Nivel Básico'],
  5:['Fisiología del Ejercicio','Práctica II','Didáctica de los Deportes de Combate y Gimnasia','Orientación Educacional para el Desarrollo de la Persona','Currículum Educacional','Lengua Extranjera (Inglés) Oral y Escrita – Nivel Básico Superior'],
  6:['Planificación y Evaluación del Entrenamiento','Práctica III','Didáctica de los Deportes: Vóleibol y Balonmano','Educación Física Inclusiva','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Investigación en Ciencias de la Actividad Física','Práctica IV','Didáctica de los Deportes: Rugby y Futsal','Investigación Educacional','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Gestión, Liderazgo e Innovación en Actividad Física','Actividad Física y Bienestar Humano en el Ciclo Vital','Práctica V','Didáctica de los Deportes de Raqueta','Hábitos Activos y Recreación desde la Educación Física','Tesis de Grado'],
  9:['Actualización y Beneficios de la Práctica de Actividad Física para el Desarrollo Humano','Evaluación de la Educación Física','Práctica VI','Actividades Motrices en la Naturaleza','Habilidades Socioemocionales en la Educación Física y el Deporte'],
  10:['Práctica Profesional','Trabajo de Titulación (Síntesis Profesional)','Sello Upla'],
};

// Arquitectura: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/arquitectura/
MALLAS_UPLA_EXTRA['UPLA-ARQUITECTURA']={
  1:['Taller I: Usos y Lugares Interiores','Gramática del Espacio','Materiales I: Madera, Tierra y Ladrillos','Historia I: Arquitectura Patrimonial Americana','Participación Ciudadana e Inteligencia Local','TIC para la Vida Académica'],
  2:['Taller II: Uso Comunitario y Barrio','Informática Aplicada al Territorio I (SIG)','Materiales II: Materiales Industriales','Geografía I: Asentamientos Patrimoniales Americanos','Matemáticas Aplicadas (Matemáticas para la Arquitectura)','Comunicación Oral y Escrita en Español'],
  3:['Taller III: Equilibrio Social y Equilibrio Territorial','Informática Aplicada a la Arquitectura (Revit- Manejo de IA)','Historia II: Arquitectura Europea y Occidental','Materiales III (Protecciones y Acabados)','Física para la Arquitectura (Mecánica)','Lengua Extranjera (Inglés), Oral y Escrita, Nivel Elemental'],
  4:['Taller IV: Ciudad y Gestión','Informática Aplicada al Territorial II (SIG)','Sistemas Constructivos','Geografía II: Asentamientos Europeos y Occidentales','Física para la Arquitectura II (Ondas: Luz, Sonido, Calor)','Lengua Extranjera (Inglés) Oral y Escrita, Nivel Básico'],
  5:['Taller V: Vivienda y Gestión','Gestión y Presentación de Proyectos (IPT-CMN-Medio Ambiente)','Estabilidad I: Resistencia de Materiales y Predimensionamiento','Historia III: Asia y África, Culturas y Clima','Acondicionamiento Ambiental (Iluminación, Ventilación, Audibilidad)','Lengua Extranjera (Inglés) Oral y Escrita, Nivel Básico Superior'],
  6:['Taller VI: Territorio y Gestión','Gestión de Proyectos BIM','Estabilidad II (Asismicidad)','Geografía III: Asia y África, Culturas y el Clima (Paisajes Culturales)','Técnicas de Participación y Evaluación Social'],
  7:['Taller VII: Rehabilitación Patrimonial de Viviendas','Gestión de Proyectos BIM II','Instalaciones I: Gas y Electricidad','Síntesis Crítica del Patrimonio Vigente','Metodología de la Investigación Aplicada','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Taller VIII: Rehabilitación Patrimonial de Barrios','Gestión de Proyectos BIM-SIG','Instalaciones II: Agua y Alcantarillado','Tesis de Licenciatura'],
  9:['Taller IX: Anteproyecto de Título','Práctica Profesional'],
  10:['Taller X: Proyecto de Titulación'],
};

// Dibujante Proyectista: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/dibujante-proyectista/
MALLAS_UPLA_EXTRA['UPLA-DIBUJANTE-PROYECTISTA']={
  1:['Dibujo y Modelación I','Geometría Descriptiva I','Gráfica Manual','Arte, Memoria y Patrimonio','Materiales I','Matemáticas Aplicadas','TIC para la Vida Académica'],
  2:['Dibujo y Modelación II','Geometría Descriptiva II','Gráfica Digital I','Registro de Patrimonio Tangible','Materiales II','Física Aplicada','Comunicación Oral y Escrita en Español'],
  3:['Introducción a Proyectos','Dibujo y Modelación III','Gráfica Digital II','Dibujo de Arquitectura I','Sistemas Constructivos','Introducción a las Estructuras','Lengua Extranjera (Inglés) Oral y Escrita, Nivel Elemental'],
  4:['Taller Interdisciplinar de Animación y Presentación de Proyectos I','Fotografía','Dibujo de Arquitectura II','Dibujo Topográfico y Cartografico','Obras Civiles','Dibujo de Estructuras I','Lengua Extranjera (Inglés) Oral y Escrita, Nivel Básico'],
  5:['Gestión de Proyectos BIM I','AID1: Inteligencia Artificial Aplicada al Diseño','Proyectos Patrimoniales','Instalaciones I','Dibujo de Elementos Mecánicos','Dibujo de Estructuras II','Lengua Extranjera (Inglés) Oral y Escrita, Nivel Superior'],
  6:['Gestión de Proyectos BIM II','AID2: Inteligencia Artificial Aplicada al Diseño','Fotogrametría I','Dibujo de Detalles Constructivos','Instalaciones II','Dibujo de Sistemas Mecánicos','Metodología de la Investigación','Práctica Empleabilidad I'],
  7:['Gestión de Proyectos BIM III','Taller RV I: Realidad Virtual','Fotogrametría II','Proyectos de Urbanización','Instalaciones III','Investigación Aplicada al Lenguaje Artístico y Tecnológico I','Práctica Empleabilidad II','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Taller RV II: Realidad Virtual','Taller Interdisciplinar de Animación y Presentación de Proyectos II','Instalaciones IV','Investigación Aplicada al Lenguaje Artístico y Tecnológico II','Práctica Empleabilidad III'],
  9:['Trabajo de Titulación','Práctica Profesional','Sello Institucional'],
};

// Diseño: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/diseno/
MALLAS_UPLA_EXTRA['UPLA-DISENO']={
  1:['Arte y Diseño I','Taller I: Fundamentos del Diseño','Laboratorio I: Fundamentos de Fotografía','Expresión Visual','Forma y Espacio','TIC para la Vida Académica'],
  2:['Arte y Diseño II','Taller II: Comunicación Visual','Laboratorio II: Gráfica Digital','Estudio de la Imagen','Producción y Postproducción Fotográfica','Comunicación Oral y Escrita en Español'],
  3:['Diseño y Sociedad','Taller III: Diseño Editorial','Laboratorio II: Sistemas de Impresión','Prototipado I: Madera','Representación Ergonómica','Lengua Extranjera Oral y Escrita (Inglés) Nivel Elemental','Enfoque de Derechos: Derechos Humanos, Género e Inclusión'],
  4:['Taller IV: Diseño de Objetos','Taller Integrador','Laboratorio IV: Modelado 3D','Prototipo II: Cerámica','Diseño e Innovación','Marketing y Publicidad','Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico'],
  5:['Taller V Espacios Interactivos','Iniciación Profesional','Laboratorio V: Narrativa Digital','Gestión de Proyectos Creativos','Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico Superior'],
  6:['Investigación para Diseñar','Taller VI: Diseño Corporativo','Laboratorio VI: Animación','Diseño Audiovisual','Diseño Sostenible y Social','Branding','Ciudadanía y Responsabilidad Social'],
  7:['Taller VII: Diseño Multimedia','Laboratorio VII: Plataformas Web','Prototipado III: Metal','Diseño de Información','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Emprendimiento en Diseño','Seminario de Investigación Aplicada','Portafolio e Inserción Laboral','Laboratorio VIII: Proyectos Digitales','Prototipado IV: Integración'],
  9:['Trabajo de Titulación','Práctica Profesional','Sello Upla'],
};

// Licenciatura en Arte: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/licenciatura-en-arte/
MALLAS_UPLA_EXTRA['UPLA-LICENCIATURA-ARTE']={
  1:['Dibujo Analítico','Introducción al Color','Tecnología de Materiales','Historia del Arte y Tradición Clásica','Textos de Arte','TIC para la Vida Académica'],
  2:['Dibujo Anatómico','Composición Pintura','Composición Escultórica','Historia del Arte Moderno','Estética y Modernidad','Comunicación Oral y Escrita en Español'],
  3:['Grabado en Relieve','Pintura: Figura Humana','Técnicas Fotográficas','Historia del Arte Contemporáneo','Taller Central: Plano y Superficie','Inglés Oral y Escrito Nivel Elemental'],
  4:['Grabado en Plano','Construcción Escultórica','Lenguajes Audiovisuales','Historia del Arte Chileno','Taller Central: Volumen y Espacio','Inglés Oral y Escrito Nivel Básico'],
  5:['Teoría del Arte Contemporáneo','Archivo de Obras y Portafolio','Taller Central: Cuerpo','Inglés Oral y Escrito Nivel Básico Superior'],
  6:['Estudios Visuales','Circulación de Obras','Taller Central: Contexto'],
  7:['Taller Central: Investigación Artística','Metodología de Escritura de Titulación','Lectura y Escritura para el Desarrollo Académico'],
  8:['Taller Central: Proyecto Avanzado','Memoria de Grado','Sello Upla'],
};

// Pedagogía en Artes Visuales: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/pedagogia-en-artes-visuales/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-ARTES-VISUALES']={
  1:['TIC para la Vida Académica','Fundamentos del Arte','Expresión Cromática: Teoría y Práctica del Color','Lenguajes Gráficos del Arte Visual','El Volumen en el Arte','Filosofía de la Educación'],
  2:['Lengua Propia Oral y Escrita','Perspectivas Históricas del Arte Visual','Teoría y Práctica de la Pintura','Experimentación Creativa en Escultura','Fundamentos Sociológicos de la Educación','Psicología del Desarrollo'],
  3:['Lengua Extranjera Oral y Escrita de Nivel Elemental','Derechos Humanos, Género e Inclusión','Trayectorias Artísticas en Latinoamérica y Chile','Contextos del Lenguaje Visual','Exploración del Arte Cerámico','Psicología Educacional y del Aprendizaje'],
  4:['Lengua Extranjera Oral y Escrita (Nivel Básico)','Historia del Arte Chileno','Nuevas Miradas Visuales en Fotografía','Bases y Manifestaciones de la Arquitectura','Técnicas Expresivas en Gráfica','Didáctica General'],
  5:['Didáctica de la Expresión Visual','Evaluación de Ciclo: Actividad de Integración','Arte y Diseño','Exploración Visual del Grabado','Práctica de Empleabilidad de Aproximación','Currículum Educacional de Aprendizajes'],
  6:['Mención: Arte y Patrimonio','Didáctica de la Expresión Visual para la Integración Escolar','Integración y Desempeño de las Artes Visuales','Perspectivas Estéticas del Arte','Impresión en Grabado','Evaluación del Aprendizaje'],
  7:['Ciudadanía y Responsabilidad Social','Mención: Transferencia Patrimonial','Desarrollo de Proyectos Artísticos','Práctica de Empleabilidad Intermedia','Investigación Educacional','Política y Gestión en Sistemas Educativos para el Logro de Aprendizajes'],
  8:['Mención: Proyectos Patrimoniales','Arte, Tecnología: Innovación Visual con IA','Práctica de Empleabilidad Intermedia de Integración','Proyecto de Tesis de Pregrado','Orientación Educacional'],
  9:['Proyecto Educativo y Patrimonio','Taller de Arte Experimental','Práctica de Empleabilidad Avanzada','Tesis de Pregrado'],
  10:['Diseño y Construcción de Maquetas','Proyectos Artísticos Multidimensionales','Práctica Profesional'],
};

// Pedagogía en Educación Musical: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/pedagogia-en-educacion-musical/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-EDUCACION-MUSICAL']={
  1:['TIC para la Vida Académica','Expresión Vocal Colectiva','Introducción al Lenguaje Musical y Sonoro','Contextos Musicales y Culturales','Patrimonios Sonoros y Culturales en Chile','Filosofía de la Educación'],
  2:['Comunicación Oral y Escrita en Español','Sonido y Tecnología en la Educación Musical','Profundización del Lenguaje Musical y Sonoro','Escuchas e Identidades Sonoras y Musicales','Instrumento Armónico y Voz','Fundamentos Sociológicos de la Educación','Psicología del Desarrollo'],
  3:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Elemental','Herramientas Digitales y Creatividad Musical','Desarrollo del Lenguaje Musical y Sonoro','Tradiciones Musicales Chilenas','Instrumentos Armónicos y Voz','Psicología Educacional y del Aprendizaje'],
  4:['Lengua Extranjera Oral y Esscrita (Injglés), Nivel Básico','Intewgración del Lenguaje Musical y Sonoro','Práctica I','Fundamentos de la Armonía Tradicional','Instrumentos Armónicos y Flauta','Introducción a la Didáctica'],
  5:['Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico Superior','Fundamentos Didácticos de la Educación Musical','Práctica II','Principios de la Armonía Moderna','Orientación Educacional para el Desarrollo de la Persona','Currículum Educacional'],
  6:['Estrategias Didácticas para la Enseñanza Musical','Práctica III','Recursos y Procedimientos en Armonía Moderna','Formación de Ensambles Musicales','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Reconstrucción de Saberes en Educación Musical','Práctica IV','Creación y Adaptación para Ensambles Musicales','Músicas de Latinoamérica','Investigación Educacional'],
  8:['Análisis del Repertorio Musical Chileno','Creatividad e Improvisación Musical','Práctica V','Dirección Instrumental y Coral','Práctica Instrumental Moderna','Tesis de Grado'],
  9:['Taller de Experimentación Musical Creativa','Mediación Musical con el Entorno','Práctica VI','Protección y Gestión de Ensambles Musicales','Creación Instrumental para el Aula','Investigación en Educación Musical'],
  10:['Práctica Profesional','Sello Upla','Trabajo de Titulación'],
};

// Teatro: https://www.upla.cl/admision/carreras-profesionales/facultad-de-arte/teatro/
MALLAS_UPLA_EXTRA['UPLA-TEATRO']={
  1:['Introducción a la Estética e Historia del Arte','Intruducción a la Actuación','Historia del Teatro Grecolatino y Medieval','Preparación Física para la Actuación','Expresión Vocal','TIC para la Vida Académico'],
  2:['Fundamentos Psicológicos para la Escena','Aproximación a lo Dramático','Historia del Teatro del Siglo de Oro y Moderno','Expresión Corporal','Fundamentos Prácticos para la Voz Profesional','Comunicación Oral y Escrita en Español'],
  3:['Improvisación y Juegos Dramáticos','Actuación Realista','Historia del Teatro Contemporáneo','Movimiento y Acción Física','Técnica Vocal','Lengua Extrajera Oral y Escrita (Inglés) Nivel Elemental'],
  4:['Estrategias Teatrales para el Aula','Realismo Internacional: Evaluación del Ciclo','Historia del Teatro Latinoamericano','Coreográfias y Partituras Corporales','Diálogo y Texto Dramático','Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico'],
  5:['Dramaturgia','Práctica Inicial o Temprana','Actuación y Comedia','Historia del Teatro Chileno','Cuerpo y Espacio','Técnica Vocal para la Comedia','Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico Superior'],
  6:['Espacio Escenografíco','Comunicación, Discurso y Teatralidades','Produción Teatral','Actuación y Tragedia','Canto','Prácticas de Acrobacia'],
  7:['Estética Escénica','Introducción a la Investigación en Artes Escénicas','Poética Escénica Contemporánea','Doblaje','Prácticas de la Danza','Técnica Vocal para la Tragedia','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Diseño Integral','Dirección Teatral','Investigación en Artes Escénicas','Performatividades del Siglo XXI','Actuación Frente a la Cámara'],
  9:['Tesina','Montaje Profesional','Sello Upla'],
};

// Enfermería: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-salud/enfermeria/
MALLAS_UPLA_EXTRA['UPLA-ENFERMERIA']={
  1:['Anatomía Humana','Biología Celular, Genética e Histología','Química General, Orgánica y Bioquímica','Socioantropología en Salud','Proceso de Enfermería','TIC para la Vida Académica'],
  2:['Fisiología','Microbiología y Parasitología','Enfermería para la Promoción y Prevención en Salud','Psicología General y del Desarrollo','Proceso de Intervención de Enfermería','Comunicación Oral y Escrita en Español'],
  3:['Fisiopatología','Enfermería del Adulto y Persona Mayor en APS','Farmacología en Enfermería','Estadística en Salud','Cuidados Iniciales de Enfermería','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Enfermería y Envejecimiento','Enfermería del Adulto y Persona Mayor Hospitalizada I','Enfermería del Niño, Niña y Adolescente Sano','Salud Pública','Cuidados del Adulto y Personas Mayores de la Comunidad','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Gestión y Liderazgo en Salud','Enfermería del Adulto y Persona Mayor Hospitalizada II','Enfermería de la Familia y la Comunidad','Metodología de la Investigación Cuantitativa en Enfermería','Cuidados del Niño, Niña y Adolescente de la Comunidad','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Enfermería en Gestión Comunitaria','Enfermería del Niño, Niña y Adolescente Enfermo','Habilidades Personales y Humanización del Cuidado','Metodología de la Investigación Cualitativa en Enfermería','Cuidados del Adulto y Persona Mayor Hospitalizada'],
  7:['Gestión en Servicios de Enfermería','Enfermería en Salud Mental y Psiquiatría','Enfermería en Urgencias','Seminario de Grado I','Cuidados de la Familia y la Comunidad','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Seminario de Grado II','Salud con Enfoque de Género e Interculturalidad','Enfermería Oncológica y Cuidados Paliativos','Bioética en Enfermería','Cuidados en Servicios Hospitalarios de Especialidad'],
  9:['Gestión del Cuidado I – Titulación Inicial'],
};

// Fonoaudiología: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-salud/fonoaudiologia/
MALLAS_UPLA_EXTRA['UPLA-FONOAUDIOLOGIA']={
  1:['Anatomía para la Fonoaudiología','Bases Biológicas para la Fonoaudiología','Habilidades de Autogestión Profesional','Fundamentos de la Comunicación Humana','Explorando el Ser y Hacer en Fonoaudiología','TIC para la Vida Académica'],
  2:['Sistema Estomatognático','Fisiología y Fisiopatología para la Fonoaudiología','Antropología para la Fonoaudiología','Bases Lingüísticas para la Fonoaudiología','Agente de Salud y Comunicación Profesional','Comunicación Oral y Escrita en Español'],
  3:['Principios Físicos para la Fonoaudiología','Neurología Aplicada','Fundamentos Psicosociales de la Interacción Fonoaudiológica','Lenguaje y Comunicación en el Curso de la Vida I','Agente de Salud en Contextos Diversos','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Procesos Evaluativos Integrales en Fonoaudiología','Neuropsicología para la Fonoaudiología','Salud para las Comunidades','Lenguaje y Comunicación en el Curso de la Vida II','Promoción de la Salud','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Evaluación y Diagnóstico de Motricidad Orofacial y Deglución','Evaluación y Diagnóstico de la Laringe y la Voz','Bienestar y Sostenibilidad en la Práctica Fonoaudiológica','Evaluación y Diagnóstico del Lenguaje y Habla I','Fonoaudiología en Acción I','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Principios Integrales para el Abordaje en Fonoaudiología','Bioética y Fonoaudiología','Evaluación y Diagnóstico en Audiología y Medicina Vestibular','Evaluación y Diagnóstico del Lenguaje y Habla II','Fonoaudiología en Acción II'],
  7:['Abordaje de Motricidad Orofacial y Deglución','Abordaje Vocológico','Abordaje en Audiología y Medicina Vestibular','Abordaje del Lenguaje y Habla I','Metodología de la Investigación','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Aplicación Clínica en Vocología y Motricidad Orofacial','Aplicación Terapéutica en Lenguaje y Habla','Aplicación Clínica en Audiología y Medicina Vestibular','Abordaje del Lenguaje y Habla II','Investigación Aplicada a la Fonoaudiología'],
  9:['Construcción de la Identidad Académica y Profesional','Práctica Profesional Integral I'],
};

// Kinesiología: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-salud/kinesiologia/
MALLAS_UPLA_EXTRA['UPLA-KINESIOLOGIA']={
  1:['Bases de las Ciencias Biológicas en Salud','Introducción a la Kinesiología','Razonamiento Físico y Matemático en Kinesiología','Anatomía del Sistema Músculo-Esquelético','Actividad Física para la Salud','TIC para la Vida Académica'],
  2:['Aproximación al Rol Kinesiológico','Anatomía Funcional y Palpatoria','Neuroanatomía y Otros Sistemas','Fundamentos del Movimiento Humano','Bases de la Bioquímica en Salud','Comunicación Oral y Escrita en Español'],
  3:['Bases de la Investigación en Salud','Salud Pública y Comunitaria','Bases Neurofisiológicas del Movimiento','Biomecánica del Movimiento Humano','Fisiología de Sistemas','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Práctica en Contexto','Bioética Clínica y de la Investigación','Neuromotricidad','Análisis Clínico del Movimiento Humano','Fisiopatología y Farmacología de Sistemas','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Examen Kinesiológico Básico','Métodos de Investigación en Ciencias de la Salud','Semiología y Fisiopatología Neurológica','Semiología y Patologías Músculo-Esqueléticas','Fisiología del Ejercicio Aplicada a la Salud','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Fisioterapia Acuática','Bioestadística','Evaluación Neurokinesiológica','Evaluación Kinesiológica Músculo-Esquelética','Evaluación Kinesiológica Cardiorrespiratoria y Metabólica'],
  7:['Práctica Clínica en Entornos Simulados','Agentes Físicos y Tecnologías en Rehabilitación','Intervención Neurokinesiológica Infantil','Intervención Kinesiológica Músculo-Esquelética','Intervención Kinesiológica Respiratoria','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Práctica Clínica en Entornos de Salud','Diseño y Gestión de Proyectos en Salud','Intervención Neurokinesiológica Adulto','Kinesiología en Áreas de Especialidad','Intervención Kinesiológica Cardiometabólica'],
  9:['Seminario de Grado Inicial','Práctica Profesional I y Titulación'],
};

// Nutrición y Dietética: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-salud/nutricion-y-dietetica/
MALLAS_UPLA_EXTRA['UPLA-NUTRICION-DIETETICA']={
  1:['Introducción a la Nutrición y Dietética','Matemática','Química','Biología Molecular y Genética','Alimentos','TIC para la Vida Académica'],
  2:['Salud Pública','Microbiología y Parasitología','Anatomía y Fisiología Funcional','Fundamentos Bioquímicos de los Nutrientes','Tecnología y Análisis de los Alimentos'],
};

// Terapia Ocupacional: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-salud/terapia-ocupacional/
MALLAS_UPLA_EXTRA['UPLA-TERAPIA-OCUPACIONAL']={
  1:['Anatomía del Aparato Locomotor','Biología Celular e Histología','Fundamentos de Terapia Ocupacional','Salud Pública','Psicología General y del Desarrollo','TIC para la Vida Académica'],
  2:['Anatomía de Sistemas','Fisiología Humana','Ocupación Humana en el Curso de Vida','Promoción de la Salud y Participación','Ética en Terapia Ocupacional','Comunicación Oral y Escrita en Español'],
  3:['Análisis del Movimiento para la Ocupación Humana','Neurociencias','Procedimientos Profesionales en Terapia Ocupacional','Patología','Enfoque Psicosocial en Terapia Ocupacional','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Práctica Integrada en Promoción de Salud','Psicopatología y Psiquiatría','Análisis Integrado de la Actividad','Neurología','Traumatología','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Abordaje Ocupacional y Salud Mental en Adultos','Introducción a la Ortótica','Accesibilidad e Innovación Tecnológica','Evaluación Neurocognitiva y Motora del Adulto','Participación Ocupacional en la Niñez','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Innovación y Gestión de Proyectos','Órtesis y Adaptaciones','Abordaje Sensoriomotor en Ocupaciones del Adulto','Inclusión Social en Terapia Ocupacional','Desafíos Ocupacionales en la Niñez'],
  7:['Práctica Integrada en Desempeño Ocupacional','Investigación para la Ocupación Humana I','Abordaje Neuromotor en Ocupaciones del Adulto','Abordaje Ocupacional y Salud Mental Infantojuvenil','Salud Comunitaria','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Práctica Integrada en Intervención','Investigación para la Ocupación Humana II','Abordaje Ocupacional en Personas Mayores','Terapia Ocupacional Centrada en la Comunidad','Abordaje Ocupacional Neuromotor en la Niñez'],
  9:['Módulo I Práctica Profesional – Título Profesional','Seminario de Grado Académico Inicial'],
};

// Educación Parvularia: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-laeducacion/educacion-parvularia/
MALLAS_UPLA_EXTRA['UPLA-EDUCACION-PARVULARIA']={
  1:['TIC para la Vida Académica','Filosofía de la Educación','Psicología para el Desarrollo','Bienestar para el Desarrollo Profesional','Ética de la Educación Parvularia','Desafíos de la Educación Parvularia','Práctica I: Persona y Vocación Pedagógica'],
  2:['Comunicación Oral y Escrita en Español','Fundamentos Sociológicos de la Educación','Psicología Educacional y del Aprendizaje','Formación Integral para la Primera Infancia','Saberes para el Desarrollo del Lenguaje','Saberes de la Motricidad Infantil','Práctica II: Acercamiento al Sistema Educativo'],
  3:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Elemental','Currículum Educacional','Introducción a la Didáctica','Psicología del Párvulo','Didáctica del Juego y Comunicación en Educación Parvularia','Expresión Musical','Práctica III: Contextos Educativos Alternativos'],
  4:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Básico','Evaluación del Aprendizaje','Desarrollo del Pesamiento Creativo en Educación Parvularia','Didáctica del Lenguaje Verbal','Trabajo Colaborativo con Familia y Comunidad','Enfoques y Modelos Curriculares en Educación Parvularia','Práctica IV: Juegos y Experiencias Lúdicas'],
  5:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Básico Superior','Orientación Educacional para el Desarrollo de la Personalidad','Educación Inclusiva','Saberes Disciplinarios de la Sala Cuna','Didáctica de la Matemática Intuitiva I','Evaluación en la Educación Parvularia','Práctica V: Trabajo Colaborativo con Familia y Comunidad'],
  6:['Política y Gestión Educativa','Neurodiversidad en Educación Parvularia','Saberes Disciplinarios de Nivel Medio y Transición','Didáctica del Pensamiento Lógico Matemático y Resolución de Problemas en Educación Parvularia','Saberes Disciplinares para las Ciencias Naturales','Expresión Artístico Visual','Práctica VI: Aprendizajes en Jardines Infantiles'],
  7:['Investigación Educacional','Procesos Cognitivos y Mediación Pedagógica en Educación Parvularia','Saberes Disciplinares para las Ciencias Sociales','Literatura Infantil','Práctica VII: Aprendizaje en Escuela y Colegio'],
};

// Bioquímica: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-naturales-y-exactas/bioquimica/
MALLAS_UPLA_EXTRA['UPLA-BIOQUIMICA']={
  1:['Química General I','Biología Celular','Matemáticas I','Introducción a la Bioquímica','Técnicas de Laboratorio','TIC para Vida Académica'],
  2:['Química General II','Bioquímica I','Matemáticas II','Física I','Química Orgánica I','Comunicación Oral y Escrita en Español'],
  3:['Química Orgánica II','Física II','Bioquímica II','Sociedad y Medio Ambiente','Anatomía y Fisiología','Lengua Extranjera Oral y Escrita (Inglés) Nivel Elemental'],
  4:['Química Analítica','Fisicoquímica','Fisiopatología','Microbiología General','Taller Integración Disciplinar I','Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico'],
  5:['Genética y Genómica','Biología Molecular','Bioquímica y Fisiología Vegetal','Bioquímica Clínica','Farmacología','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Bioestadística','Metodología de la Investigación','Ciencias Oceánicas','Vinculación Territorial y Ambiental','Biodiversidad y Recursos'],
  7:['Bioinformática','Microbiología Ambiental','Biotecnología Ambiental','Unidad de Investigación I','Bioética','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Biotecnología e Ingeniería Genética','Ecotoxicología','Unidad de Investigación II (Hito Licenciatura)','Medio Ambiente y Cambio Climático','Taller de Integración Disciplinar II'],
  9:['Seminario de Título Profesional I','Práctica Profesional'],
};

// Geografía: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-naturales-y-exactas/geografia/
MALLAS_UPLA_EXTRA['UPLA-GEOGRAFIA']={
  1:['Bases del Medio Físico','Teoría de la Geografía','Geografía Económica','Cartografía y Geodesia','Geografía Matemática','TIC para la Vida Académica'],
  2:['Climatología','Física y Química Ambiental','Geodemografía','Métodos Cuantitativos en Geografía','Cartografía Digital','Comunicación Oral y Escrita'],
  3:['Geomorfología','Métodos Cualitativos en Geografía','Estadística Espacial','Geomática','Estrategias para el Desarrollo Sustentabe','Lengua Extranjera Oral y Escrita (Inglés), Nivel Elemental'],
  4:['Cambio Climático','Geografía Urbana y Rural','Hidrología de Cuencas','Geoestadística','Actividad Curricular de Integración','Lengua Extranjera Oral y Escrita (Inglés), Nivel Básico'],
  5:['Ecología y Biodiversidad','Geografía de los Suelos','Gestión Integrada de Cuencas','Geografía Social y Política','Teledetección','Lengua Extranjera Oral y Escrita (Inglés), Nivel Básico Superior'],
  6:['Biogeografía','Planificación, Gestión y Ordenamiento Territorial','Gestión de Riesgos y Desastres Socionaturales','Modelamiento Espacial en SIG','Geografía de las Zonas Costeras'],
  7:['Evaluación de Impacto Ambiental','Logística y Planificación de Expediciones','Seminario Integrado','Formulación y Evaluación de Proyectos Territoriales','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Conservación de la Naturaleza','Métodos de Investigación Mixtos','Gestión de Conflictos Socioambientales','Tesis de Grado'],
  9:['Ciencia de Datos Geográficos','Plataformas Aéreas No Tripuladas','Trabajo de Campo','Taller de Trabajo Profesional'],
  10:['Práctica Profesional','Inforne de Práctica Profesional'],
};

// Bibliotecología: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-sociales/bibliotecologia/
MALLAS_UPLA_EXTRA['UPLA-BIBLIOTECOLOGIA']={
  1:['Introducción a la Bibliotecología','Servicios de Información y Sociedad','Historia','Competencias Informacionales','Literatura','TIC para la Vida Académica'],
  2:['Introducción a la Gestión de Unidades de Información','Introducción a la Descripción de Recursos de Información','Historia del Libro y la Lectura','Habilidades Informacionales para Profesionales de la Información','Investigación en Ciencias de la Información','Comunicación Oral y Escrita en Español'],
  3:['Gestión de Unidades de Información','Descripción de Recursos de Información','Mediación del Libro y la Lectura','Estudio del Comportamiento Informacional','Métodos de Investigación en Ciencias de la Información','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Desarrollo de Colecciones','Clasificación de los Recursos de la Información','Fundamentos de la Archivística','Diseño de Servicios y Recursos de Información Inclusivos','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Gestión del Conocimiento','Introducción a los Metadatos','Metodología Archivística','Práctica Temprana','Información Científica','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Marketing en Unidades de Información','Análisis y Representación de la Información Digital','Conservación y Restauración Documental','Arquitectura de la Información y Experiencia de Usuario','Estadísticas para el Análisis Científico de los Datos'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Ética para Profesionales de la Información','Gestión de Datos','Preservación de Recursos de la Información','Programación para Profesionales de la Información','Estudios Métricos de la Información'],
  8:['Relaciones Interpersonales y Liderazgo en Unidades de Información','Sistemas de Gestión de la Información','Formulación de Proyectos','Modelado y Diseño de Base de Datos','Vigilancia Científica y Tecnológica'],
  9:['Práctica Profesional I','Trabajo de Titulación I'],
};

// Derecho: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-sociales/derecho/
MALLAS_UPLA_EXTRA['UPLA-DERECHO']={
  1:['TIC para Vida Académica','Introducción al Derecho','Historia de la Modernidad Jurídica','Introducción a la Filosofía del Derecho','Fundamentos del Análisis Económico del Derecho','Epistemologías de las Ciencias Sociales y Jurídicas'],
  2:['Comunicación Oral y Escrita en Español','Principios e Instituciones Fundamentales del Derecho','Historia Institucional de Chile','Teoría de la Ley y la Interpretación','Teoría Política y Constitucional','Sociología Jurídica I'],
  3:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental','Teoría General del Acto Jurídico','Jurisdicción y Proceso','Teoría General del Delito y las Penas','Derecho Constitucional Orgánico y Principios','Sociología Jurídica II'],
  4:['Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico','Teoría General de los Bienes','Normas Comunes a Todo Procedimiento','Delitos en Particular I','Derechos Civiles, Políticos y Sociales','Órganos del Estado y Administración'],
  5:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior','Teoría General de las Obligaciones','Procedimientos Declarativos','Delitos en Particular II','Acciones Constitucionales y Especiales','Actividad Administrativa y de Control'],
  6:['Contratos','Ejecución y Recursos','Proceso Penal','Derecho Individual del Trabajo','Seminario de Investigación I: Metodologías en la Investigación Social y Jurídica'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Derecho de Familia','Competencias para la Resolución de Conflictos: Litigación Oral y Mediación','Derecho Internacional Público y de los DD.HH','Derecho Colectivo y Procesal del Trabajo','Seminario de Investigación II: Trabajo de Fin de Grado'],
  8:['Derecho Sucesorio','Práctica Temprana: Clínica Jurídica I','Derecho Comercial','Seguridad Social'],
  9:['Responsabilidad Civil','Práctica Temprana: Clínica Jurídica II','Derecho Tributario','Deontología de la Profesión Jurídica','Curso Avanzado en Investigación Social – Articulación con Postgrado'],
  10:['Taller de Integración: Derecho y Justicia','Sello Upla'],
};

// Periodismo: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-sociales/periodismo/
MALLAS_UPLA_EXTRA['UPLA-PERIODISMO']={
  1:['Epistemología de las Ciencias Sociales','Análisis Económico','Transformaciones Políticas en Chile y el Mundo I','Fotoperiodismo','Introducción al Periodismo','TIC para Vida Académica'],
  2:['Economía Política de los Medios','Transformaciones Políticas en Chile y el Mundo II','Taller de Lenguajes Periodísticos','Periodismo Informativo','Redacción Periodística','Comunicación Oral y Escrita en Español'],
  3:['Teoría de la Comunicación','Ideas Políticas Contemporáneas','Comunicación Digital I','Periodismo Interpretativo','Comunicación Oral para el Periodismo','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Comunicación y Estudios Culturales','Narrativas Sonoras','Periodismo Audiovisual','Comunicación Digital II','Periodismo de Opinión','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Semiótica','Estéticas Sonoras','Producción de Proyectos Audiovisuales','Análisis de la Actualidad','Periodismo de Investigación','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Introducción a la Investigación Social','Instituciones y Procesos Políticos','Comunicación Organizacional','Taller de Medios','Democracia y Derechos Humanos'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Metodologías Cuantitativa y Cualitativa','Comunicación y Marketing','Taller Narrativas Transmedia','Periodismo de Datos','Investigación Audiovisual'],
  8:['Diseño y Gestión de Proyectos','Comunicación Estratégica','Medios Sociales Digitales','Legislación y Ética Periodística','Documental'],
  9:['Trabajo de Titulación I','Práctica Profesional','Seminario de Especialización I'],
  10:['Trabajo de Titulación II'],
};

// Psicología: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-sociales/psicologia/
MALLAS_UPLA_EXTRA['UPLA-PSICOLOGIA']={
  1:['Taller de Desarrollo Personal e Interpersonal I','Fundamentos Biopsicosociales de la Experiencia Humana','Taller Observación del Contexto Psicosocial','Procesos Psicológicos Básicos','Teorías Psicológicas I','TIC para Vida Académica'],
  2:['Fundamentos Teóricos de la Psicología Social','Epistemología de las Ciencias Sociales','Práctica I: Observación de las Organizaciones Sociales','Fundamentos Neurocientíficos para la Psicología','Teorías Psicológicas II','Comunicación Oral y Escrita en Español'],
  3:['Debates Contemporáneos en Psicología','Taller de Metodología Cualitativa','Taller Educación y Sociedad I','Fundamentos Teóricos de la Psicología Educacional','Psicología del Curso de la Vida I','Ddhh, Género e Inclusión','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Fundamentos Teóricos de la Psicología Comunitaria','Taller de Metodología Cuantitativa','Práctica II: Educación y Sociedad II','Taller de Análisis Integrado / Hito Evaluativo','Psicología del Curso de la Vida II','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Fundamentos Teóricos del Psicodiagnóstico','Herramientas Grupales de Intervención','Práctica III: Diagnóstico e Intervención Comunitaria I','Salud Mental y Políticas Públicas','Psicopatología del Curso de la Vida I','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Taller de Psicodiagnóstico Psicométrico','Taller de Diseño de Proyectos Sociales','Práctica IV: Diagnóstico e Intervención Comunitaria II','Fundamentos Teóricos en Psicoterapia','Psicopatología del Curso de la Vida II','Ciudadanía y Responsabilidad Social (Certificación Sello Estudiante Upla)'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Taller de Desarrollo Personal e Interpersonal II','Práctica V: Diagnóstico e Intervención Educacional I','Práctica VI: Psicoterapia del Curso de Vida I','Psicología Cultural. Memoria y Patrimonio de Valparaíso'],
  8:['Taller de Sistematización de Experiencias de la Formación Profesional / Hito Intermedio','Práctica VII: Diagnóstico e Intervención Educacional II','Práctica VIII: Psicoterapia del Curso de la Vida II'],
  9:['Coloquio I: Rol de la Psicología en el Mundo Actual','Taller de Investigación Aplicada para las Ciencias Sociales I','Práctica Profesional I'],
};

// Sociología: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-sociales/sociologia/
MALLAS_UPLA_EXTRA['UPLA-SOCIOLOGIA']={
  1:['Introducción a la Sociología','Introducción a la Investigación Social','Fundamentos Filosóficos y Epistemológicos para la Sociología','Análisis Social del Chile Contemporáneo','Antropología Cultural','TIC para la Vida Académica'],
  2:['Pensamiento Crítico Latinoamericano','Introducción a las Metodologías Cuantitativas en Investigación','Introducción a las Metodologías Cualitativas en Investigación','Psicología General','Procesos Socioeconómicos','Comunicación Oral y Escrita en Español'],
  3:['Teorías Sociológicas Clásicas','Métodos Cuantitativos para la Investigación Sociológica','Métodos Cualitativos: Narrativos, Biográficos, Etnográficos','Sociología Ambiental','Sociología del Género','Lengua Extranjera Oral y Escrita (Inglés – Nivel Elemental)'],
  4:['Teorías Sociológicas Modernas','Métodos Cuantitativos Avanzados para la Investigación Social','Métodos Cualitativos: Técnicas Grupales y Mixtas','Sociología Política','Sociología Latinoamericana','Lengua Extranjera Oral y Escrita (Inglés – Nivel Básico)'],
  5:['Teorías Críticas','Programación y Análisis Sociológico de Base de Datos','Metodologías Participativas','Práctica Temprana para el Trabajo Socio-Territorial','Lengua Extranjera Oral y Escrita (Inglés – Nivel Básico Superior)'],
  6:['Teorías Sociológicas Contemporáneas','Sociología Urbana','Sociología de la Información y las Comunicaciones','Regionalización y Gobiernos Locales','Políticas Públicas'],
  7:['Campos Teóricos Emergentes','Sociología de las Organizaciones y del Trabajo','Sociología de la Educación','Planificación, Formulación y Evaluación de Proyectos','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Seminario de Especialidad. Economía Política y Sociedad','Seminario de Especialidad Territorios: Conflictos Tensiones y Emergencias','Seminario de Especialidad: Estudios Feministas Contemporáneos e Investigación Sociológica','Práctica Intermedia para la Investigación Social'],
  9:['Seminario de Investigación','Proyecto de Titulación'],
  10:['Trabajo de Titulación','Práctica Profesional','Sello Upla'],
};

// Pedagogía en Filosofía: https://www.upla.cl/admision/carreras-profesionales/facultad-de-humanidades/pedagogia-en-filosofia/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-FILOSOFIA']={
  1:['Preguntas Filosóficas del Mundo Griego','Lógica Clásica','Filosofía Latinoamericana','Léxico Filosófico Greco-Latino','Filosofía de la Educación','TIC para la Vida Académica'],
  2:['Comunicación Oral y Escrita en Español','Preguntas Filosóficas del Mundo Medieval','Lógica Informal y Argumentación','Filosofía Política','Fundamentos Sociológicos de la Educación','Psicología del Desarrollo','Taller de Escritura Filosófica'],
  3:['Lengua Extranjera Oral y Escrita Nivel Elemental','Preguntas Filosóficas del Mundo Moderno','Epistemología','Ética','Psicología Educacional y del Aprendizaje'],
  4:['Lengua Extranjera Oral y Escrita Nivel Básico','Preguntas Filosóficas del Mundo Contemporáneo','Práctica I','Estética','Metafísica','Introducción a la Didáctica'],
  5:['Lengua Extranjera Oral y Escrita Nivel Básico Superior','Problemas Ético-Políticos de la Filosofía Antigua y Medieval','Práctica II','Problemas Filosóficos de Ciencia y Tecnología','Orientación Educacional','Currículum Educacional','Enseñanza y Didáctica de la Filosofía'],
  6:['Problemas Epistemológicos de la Modernidad','Seminario de Metafísica','Práctica III','Didácticas Filosóficas (Pregunta, Indagación y Argumentación)','Política y Gestión Educativa','Evaluación del Aprendizaje','Filosofía de la Lógica'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Práctica IV','Problemas Estéticos Contemporáneos','Problemas Políticos de la Modernidad','Investigación Educacional','Filosofía con Niños'],
  8:['Seminario de Estética y Política','Seminario de Filosofía Latinoamericana','Práctica V','Cuestiones de Ética Aplicada','Tesis de Grado'],
  9:['Transiciones, Recepción y Problemas de la Filosofía en Chile','Problemas Filosófico-Políticos Contemporáneos','Práctica VI','Enseñanza Crítica de las Humanidades (Articulación con Postgrado)','Taller de Investigación para el Trabajo de Titulación'],
  10:['Trabajo de Titulación','Práctica Profesional'],
};

// Pedagogía en Historia y Geografía: https://www.upla.cl/admision/carreras-profesionales/facultad-de-humanidades/pedagogia-en-historia-y-geografia/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-HISTORIA-GEOGRAFIA']={
  1:['TIC para la Vida Académica','Sociedades Tradicionales y Primeras Civilizaciones','Teoría de la Historia','Fundamentos Cosmográficos y','Cartográficos de la Geografía','Teoría de la Geografía','Filosofía de la Educación'],
  2:['Comunicación Oral y Escrita en Español','Mediterráneo y Mundo Antiguo','Formación Ciudadana','Geografía Física','Fundamentos Sociológicos de la Educación','Psicología del Desarrollo'],
  3:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental','Formativo Europeo y Cultura Hispánica','Teoría de las Ciencias Sociales','Geografía de la Población y Urbano Rural','Geografía Regional y Mundial','Psicología Educacional y del Aprendizaje'],
  4:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico','Mundo Moderno','Historia de América y Chile Colonial','Geografía de Chile y de los Riesgos Socioterritoriales','Teoría Económica','Práctica I: Construcción de la Identidad Docente','Introducción a la Didáctica'],
  5:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior','Historia Contemporánea: Estado-Nación y Sociedad Burguesa','Historia de América Siglo XIX','Historia de Chile: Formación Republicana y Expansión Territorial','Práctica II: Aprendizaje y Comprensión del Contexto Educativo','Currículum Educacional','Orientación Educacional'],
  6:['Educación Ciudadana y Sociedad Contemporánea','Historia Contemporánea: Expansión y Crisis','Historia de América Siglo XX','Historia de Chile: Orden Liberal, Rol del Estado y Crisis','Práctica III: Análisis de la Práctica Pedagógica','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Historia Contemporánea: Mundo Bipolar y Mundo Globalizado','Geografía Económica y de los Riesgos Socioterritoriales','Historia de Chile Siglo XX: Dictadura y Transición Política','Práctica IV: Acompañamiento e Intervención Pedagógica Inicial','Investigación Educacional'],
  8:['Historia del Tiempo Presente','Geografía Ambiental','Didáctica de la Geografía','Didáctica de las Ciencias Sociales','Práctica V: Diseño e Implementación de la Enseñanza','Tesis de Grado'],
  9:['Teoría Política y Sociedad Contemporánea','Geografía de América Latina y los Riesgos Socioterritoriales','Didáctica de la Historia y la Formación Ciudadana','Metodología de la Investigación -Articulación Postgrado','Práctica VI: Enseñanza y Reflexión Pedagógica'],
  10:['Trabajo de Titulación','Práctica Profesional'],
};

// Pedagogía en Inglés: https://www.upla.cl/admision/carreras-profesionales/facultad-de-humanidades/pedagogia-en-ingles-valparaiso/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-INGLES']={
  1:['Inglés Integrado – Nivel A2','Taller de Fonética Correctiva I','Introducción a la Lingüística','Taller Integrado de Aprendizajes en la L2','Fundamentos Sociológicos de la Educación','TIC para la Vida Académica'],
  2:['Inglés Integrado – Nivel Inicial B1','Taller de Fonética Correctiva II','Morfosintaxis Aplicada del Inglés I','Filosofía de la Educación','Psicología del Desarrollo','Comunicación Oral y Escrita en Español'],
  3:['Inglés Integrado – Nivel B1','Morfosintaxis Aplicada del Inglés II','Taller de Expresión Escrita en Inglés','Currículum Educacional','Psicología Educacional y del Aprendizaje'],
  4:['Inglés Integrado – Nivel Inicial B2','Práctica I','Introducción a Enfoques Literarios Críticos','Taller de Desarrollo del Pensamiento Crítico','Política y Gestión Educativa','Introducción a la Didáctica'],
  5:['Inglés Integrado – Nivel Intermedio B2','Práctica II','Lingüística Aplicada a la Enseñanza del Inglés','Literatura Infantil y Juvenil','Didáctica de la Especialidad: Enseñanza del Inglés para Educación Básica','Investigación Educacional'],
  6:['Inglés Integrado – Nivel B2','Práctica III','Taller de Reflexión e Investigación en el Aula Nivel Básico','Literaturas en Lengua Inglesa','Didáctica de la Especialidad: Enseñanza del Inglés para Educación Media','Evaluación del Aprendizaje'],
  7:['Inglés Integrado – Nivel Inicial C1','Práctica IV','Taller de Reflexión e Investigación en el Aula Nivel Superior','Literatura e Interculturalidad en la Enseñanza del Inglés','Orientación Educacional para el Desarrollo de la Persona','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Inglés Integrado – Nivel C1','Práctica V','Investigación – Acción en el Aula','Taller Expresión Escrita en Inglés Académico','Evaluación de la L2','Tesis de Grado'],
  9:['Metodología de la Investigación / Articulación con Postgrado','Práctica VI','Proyecto de Titulación','Pedagogías Críticas en la Enseñanza de la L2','TIC para la Enseñanza y el Aprendizaje de la L2'],
  10:['Práctica Profesional','Trabajo de Titulación'],
};

// Pedagogía en Lengua y Literatura: https://www.upla.cl/admision/carreras-profesionales/facultad-de-humanidades/pedagogia-en-lengua-y-literatura/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-LENGUA-LITERATURA']={
  1:['TIC para la Vida Académica','Literatura Universal: Cánones y Experiencia Lectora','Fundamentos del Estudio del Lenguaje','Habilidades Docentes del Siglo XXI','Filosofía de la Educación','Psicología del Desarrollo'],
  2:['Comunicación Oral y Escrita en Español','Poesía: Teoría y Prácticas de Interpretación','Semántica','Estrategias de Enseñanza-Aprendizaje I','Fundamentos Sociológicos de la Educación','Psicología Educacional y del Aprendizaje'],
  3:['Lengua Extranjera Oral y Escrita – Nivel Elemental','Dramática: Texto, Representación y Mediación','Fundamentos de la Gramática del Español','Estrategias de Enseñanza-Aprendizaje II','Introducción a la Didáctica','Currículum Educacional'],
  4:['Lengua Extranjera Oral y Escrita – Nivel Básico','Narrativa: Fundamentos, Teoría y Lectura Crítica de la Ficción','Literaturas Emergentes y Juveniles (Mención)','Gramática Funcional del Español','Práctica I: Comunidad Educativa','Evaluación del Aprendizaje'],
  5:['Lengua Extranjera Oral y Escrita – Nivel Básico Superior','Literatura Española','Procesos y Estrategias Didácticas para la Comprensión Lectora (Mención)','Lingüística del Texto','Práctica II: Inclusión Educativa','Orientación Educacional'],
  6:['Discursos Fundacionales e Identidad en la Literatura Hispanoamericana Colonial y Moderna','Estrategias Didácticas para la Creación y la Redacción de Textos (Mención)','Lenguaje en Uso y Contexto','Práctica III: Convivencia Escolar','Política y Gestión Educativa'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Ruptura, Continuidades y Contextos de la Literatura Hispanoamericana Contemporánea','Cultura y Pensamiento Crítico Contemporáneo (Mención)','Teoría y Práctica de la Argumentación','Práctica IV: Multiculturalidad','Investigación Educacional'],
  8:['Literatura Chilena Colonial y Moderna','Estrategias Didácticas y Creativas a Través de las Artes y la Tecnología (Mención)','Discurso, Ideología y Sociedad','Práctica V: Pensamiento Reflexivo','Tesis de Grado'],
  9:['Metodología de la Investigación (Articulación con Postgrado)','Literatura Chilena Contemporánea','Proyecto de Investigación-Acción en Fomento – Mediación Lectora (Mención)','Lenguaje, Imagen y Multimodalidad','Uso de la Voz en Contextos Escolares','Práctica VI: Liderazgo Pedagógico para el Fomento – Mediación Lectora'],
  10:['Suma de SCT – Sello Upla','Trabajo de Titulación','Práctica Profesional'],
};

// Ingeniería Civil Ambiental: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ingenieria/ingenieria-civil-ambiental/
MALLAS_UPLA_EXTRA['UPLA-INGENIERIA-CIVIL-AMBIENTAL']={
  1:['Introducción a la Ingeniería','Álgebra','Taller de Álgebra','Biología y Ecología','Química','TIC para Vida Académica'],
  2:['Legislación Ambiental','Cálculo Diferencial','Taller de Cálculo Diferencial','Biodiversidad y Cambio Climático','Química Ambiental','Habilidades Comunicativas para el Desarrollo del Aprendizaje'],
  3:['Física','Cálculo Integral','Estadística','Microbiología Ambiental','Orígenes de la Contaminación','Lengua Extranjera Oral y Escrita Nivel Elemental'],
  4:['Físico Química y Balances de Materia','Ecuaciones Diferenciales y Métodos Numéricos','Cálculo Multivariable','Contaminación y Salud Humana','Monitoreo Ambiental: Cierre de Ciclo Inicial','Lengua Extranjera Oral y Escrita Nivel Básico'],
  5:['Termodinámica y Cinética','Mecánica y Resistencia de los Materiales para la Sostenibilidad Ambiental','Programación Inicial','Recursos Naturales: Suelo y Recuperación','Ingeniería Económica','Enfoque de Derechos: Derechos Humanos, Género e Inclusión'],
  6:['Fenómenos de Transporte','Formulación, Evaluación de Proyectos','Programación Avanzada','Recursos Naturales: Aire y Meteorología','Recursos Naturales: Agua y Cuencas','Ciudadanía y Responsabilidad Social'],
  7:['Modelación, Simulación y Control de Procesos','Gestión y Administración de Empresas','Generación Energética','Evalución de Impactos Ambientales','Ecotoxicología e Indicadores Biológicos'],
  8:['Modelación y Simulación Ambiental','Procesos Industriales Sostenibles','Energías Renovables y Eficiencia Energética','Cierre Ciclo de Licenciatura','Práctica Inicial'],
  9:['Trabajo de Titulación I','Gestión Integral de Residuos Líquidos','Gestión Integral de Residuos Sólidos y Gaseosos','Seguridad Industrial y Prevención de Riesgos','Comunidades Sostenibles'],
  10:['Trabajo de Titulación II','Innovación y Emprendimiento','Ética','Práctica Profesional','Curso de Carácter Autoinstruccional en Línea'],
};

// Ingeniería Civil Industrial: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ingenieria/ingenieria-civil-industrial/
MALLAS_UPLA_EXTRA['UPLA-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['TIC para Vida Académica','Medio Ambiente y Sustentabilidad','Álgebra','Introducción a la Ingeniería','Desarrollo de Organización Sistémico','Fundamentos de la Innovación y Desarrollo'],
  2:['Comunicación Oral y Escrita en Español','Programación y Resolución de Problemas','Cálculo Diferencial e Integral','Física Mecánica','Trabajo Colaborativo','Microeconomía'],
  3:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental','Álgebra Lineal','Cálculo Multivariable','Termodinámica','Gestión de la Producción','Macroeconomía'],
  4:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico','Hito Ciclo: Taller de Integración','Ecuaciones Diferenciales','Electromagnetismo','Sistemas y Organizaciones','Contabilidad'],
  5:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior','Mecánica de Fluidos','Estadística y Probabilidades','Electrotecnia','Investigación de Operaciones','Ingeniería Económica'],
  6:['Transferencia de Calor','Estadística Inferencial','Elementos de Mecánica y Resistencia de Materiales','Administración de Empresas','Marketing y Mercados'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Ingeniería de Optimización','Gestión de la Información','Formulación y Evaluación de Proyectos','Finanzas Corporativas y Bursátiles','Práctica Intermedia'],
  8:['Hito Ciclo: Proyecto de Ingeniería','Planificación Estratégica y Control de Gestión','Simulación de Procesos','Innovación y Emprendimiento','Inteligencia de Negocios y Big Data'],
  9:['Legislación Empresarial y Laboral','Anteproyecto','Gestión y Dirección de Proyectos','Ingeniería de Mantenimiento y Gestión de Activos','Práctica Profesional'],
  10:['Articulación de Postgrado','Proyecto de Título Profesional'],
};

// Ingeniería Civil Informática: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ingenieria/ingenieria-civil-informatica/
MALLAS_UPLA_EXTRA['UPLA-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Introducción a la Ingeniería','Álgebra','Taller de Tecnologías Emergentes','Programación Inicial','Medio Ambiente y Sustentabilidad','TIC para la Vida Académica'],
  2:['Física para Ingeniería','Cálculo Diferencial e Integral','Tecnología Web','Programación Avanzada','Taller Inicial de Integración','Comunicación Oral y Escrita en Español'],
  3:['Álgebra Lineal','Cálculo Multivariable','Redes de Computadores','Estructura de Datos','Programación Orientada a Objetos','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Electromagnetismo','Ecuaciones Diferenciales','Internet de las Cosas','Base de Datos I','Hito de Ciclo: Programación Web','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Probabilidades y Estadística','Ingeniería Económica','Sistemas Operativos','Ingeniería de Software I','Base de Datos II','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Innovación y Emprendimiento','Optimización / Investigación de Operaciones','Formulación y Evaluación de Proyectos','Gestión de Servicios y Continuidad Operacional','Ingeniería de Software II'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Inteligencia Artificial','Legislación Informática y Ética Profesional','Sistemas Distribuidos','Big Data y Cloud Computing','Práctica Intermedia'],
  8:['Aprendizaje Automático','Gestión de Proyectos Informáticos','Ciber Seguridad y Gestión de Riesgos','Hito de Ciclo: Taller de Desarrollo de Software'],
  9:['Literatura Científica e Innovación en Informática','Anteproyecto','Gobernanza y Arquitectura de TI','Aprendizaje Profundo','Práctica Profesional'],
  10:['Proyecto de Título','Tópicos Avanzados de Ingeniería'],
};

// Ingeniería Comercial: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ingenieria/ingenieria-comercial/
MALLAS_UPLA_EXTRA['UPLA-INGENIERIA-COMERCIAL']={
  1:['TIC para la Vida Académica','Álgebra','Introducción a la Economía','Administración de Empresas','Contabilidad Administrativa o Básica','Taller de Innovación y Pensamiento Crítico'],
  2:['Comunicación Oral y Escrita en Español','Cálculo','Microeconomía','Administración de Empresas Avanzadas','Contabilidad Financiera','Tecnología Básica'],
  3:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental','Probabilidades y Estadística','Macroeconomía','Dirección de Personas','Costos para la Toma de Decisiones','Tecnología Avanzada'],
  4:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico','Matemática Financiera','Economía y Negocios Internacionales','Gestión de Recursos Humanos','Introducción a las Finanzas','Derecho Comercial y Laboral'],
  5:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior','Inferencia Estadística','Introducción al Marketing','Desarrollo Organizacional','Finanzas Corporativas','Derecho Tributario'],
  6:['Econometría','Investigación de Mercado','Taller de Dirección de Empresas','Formulación y Evaluación de Proyectos'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Práctica Inicial/Intermedia','Administración de la Producción','Ética Profesional para los Negocios','Mercados Financieros Internacionales'],
  8:['Tecnologías Aplicadas a las Finanzas','Introducción a la Investigación de Operaciones','Marketing Internacional','Taller Alta Dirección','Planificación Estratégica'],
  9:['Gestión de la Calidad','Innovación y Emprendimiento','Proyecto de Investigación','Control de Gestión','Práctica Profesional'],
  10:['Trabajo de Titulación','Administración y Mercados'],
};

// Pedagogía en Biología y Ciencias: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-naturales-y-exactas/pedagogia-en-biologia-y-ciencias/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-BIOLOGIA-CIENCIAS']={
  1:['TIC para Vida Académica','Biología General','Química General','Matemática','Ciencias y Formación Ciudadana','Filosofía de la Educación'],
  2:['Comunicación Oral y Escrita','Biología Celular e Histología','Química Orgánica y Bioquímica','Mecánica','Fundamentos Sociológicos de la Educación','Psicología del Desarrollo'],
  3:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental','Biología Molecular','Bioestadística','Física Aplicada','Epistemología e Historia de las Ciencias','Psicología Educacional y del Aprendizaje'],
  4:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico','Genética','Práctica I','Microbiología e Inmunología','Anatomía Humana','Introducción a la Didáctica'],
  5:['Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior','Reproducción y Sexualidad','Práctica II','Fisiología Humana','Orientación Educacional para el Desarrollo de la Persona','Currículum Educacional'],
  6:['Diversidad Vegetal','Práctica III','Diversidad Animal','Didáctica de las Ciencias Naturales','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Biología Vegetal','Práctica IV','Biología Animal','Didáctica de la Biología','Investigación Educacional'],
  8:['Ecología','Evolución','Práctica V','Investigación en Ciencias Naturales','Tesis de Grado'],
  9:['Neurociencias y Aprendizaje','Cambio Global y Educación Ambiental','Práctica VI','Proyecto de Didáctica de la Especialidad','Salud y Educación'],
  10:['Trabajo de Titulación (Síntesis Profesional)'],
};

// Pedagogía en Educación Especial mención en Dificultades Específicas del Aprendizaje: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-laeducacion/pedagogia-en-educacion-especial/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-EDUCACION-ESPECIAL-DIFICULTADES-ESPECIFICAS-APRENDIZAJE']={
  1:['TIC para la Vida Académica','Fundamentos Psicopedagógicos del Aprendizaje y del Desarrollo en Contextos Educativos','Práctica I: Vocación Profesional en la Educación Especial','Bases Biológicas: Estructuras y Funciones del Sistema Nervioso','Cognición, Lenguaje y Pensamiento','Fundamentos Sociológicos de la Educación'],
  2:['Comunicación Oral y Escrita en Español','Aprendizaje y Desarrollo del Pensamiento Matemático','Práctica II: Quehacer Profesional en la Educación Especial','Aprendizaje y Desarrollo de la Lectura y la Escritura','Neurobiología del Aprendizaje en Contextos Educativos','Filosofía de la Educación','Psicología del Desarrollo'],
  3:['Accesibilidad Universal I: Contextos Educativos y Condiciones de Participación','Práctica III: Barreras para el Aprendizaje en Contextos Educativos','Pedagogía Crítica Transformadora y Educación Especial','Convivencia Cuidante en Sistemas Educativos','Fundamentos de las Experiencias de Aprendizaje Mediado','Introducción a la Didáctica','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Accesibilidad Universal II: Cognición, Emoción e Interacciones en Contextos Educativos','Práctica IV: Aprendizaje Colaborativo en el Aula','Didáctica Mediacional para el Desarrollo Cognitivo','Didáctica de la Lectura y Escritura','Didáctica de la Matemática','Psicología Educacional y del Aprendizaje','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Mediación Tecnológica en el Aula','Práctica V: Evaluación de Contextos Educativos','Procesos Evaluativos Integrales','Familia y Comunidad en Contextos Educativos','Orientación Educacional para el','Desarrollo de la Persona','Currículum Educacional','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Teoría de las DEA en Lectura y Escritura','Teoría de las DEA en Razonamiento Matemático','Práctica VI: Preparación para la Evaluación Diagnóstica Multidimensional','Currículum Aplicado en Educación Especial','Evaluación Dinámica Mediada de la Propensión del Aprendizaje','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Evaluación Psicopedagógica de la Lectura y Escritura en DEA','Práctica VII: Evaluación Diagnóstica Multidimensional y Perfiles de Apoyo en DEA','Evaluación Psicopedagógica del Razonamiento Matemático en DEA','Estrategias de Aprendizaje para Comprensión y Producción de Textos','Investigación Educacional','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Diseño de Apoyos para la Lectura y Escritura','Diseño de Apoyos en el Razonamiento Matemático','Práctica VIII: Apoyos para Personas con DEA','Trayectorias a la Vida de Jóvenes y Personas Adultas con Dificultades de Aprendizaje','Interculturalidad en Educación Especial','Tesis de Grado – Licenciatura'],
  9:['Discurso Especializado: Aplicado al Diagnóstico Psicopedagógico en DEA','Mediación del Aprendizaje y Desarrollo Cognitivo en Personas Mayores','Práctica IX: Apoyos en Contextos Educativos y Trabajo Colaborativo','Liderazgo y Formulación de Proyectos en Educación Especial','Gestión y Redes de Apoyo en Educación Especial'],
  10:['Cierre de Ciclo Profesional / Práctica Profesional','Trabajo de Titulación / Proyecto de Aplicación Pedagógica','Ciudadanía y Responsabilidad (Sello Upla)','Ddhh, Género e Inclusión (Sello Upla)'],
};

// Pedagogía en Educación Especial mención en Discapacidad Intelectual: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-laeducacion/pedagogia-en-educacion-especial/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-EDUCACION-ESPECIAL-DISCAPACIDAD-INTELECTUAL']={
  1:['Fundamentos Psicopedagógicos del Aprendizaje y del Desarrollo en Contextos Educativos','Práctica I: Vocación Profesional en la Educación Especial','Bases Biológicas: Estructuras y Funciones del Sistema Nervioso','Cognición, Lenguaje y Pensamiento','Fundamentos Sociológicos de la Educación','TIC para la Vida Académica'],
  2:['Aprendizaje y Desarrollo del Pensamiento Matemático','Práctica II: Quehacer Profesional en la Educación Especial','Aprendizaje y Desarrollo de la Lectura y la Escritura','Neurobiología del Aprendizaje en Contextos Educativos','Filosofía de la Educación','Psicología del Desarrollo','Comunicación Oral y Escrita en Español'],
  3:['Accesibilidad Universal I: Contextos Educativos y Condiciones de Participación','Práctica III: Barreras para el Aprendizaje en Contextos Educativos','Pedagogía Crítica Transformadora y Educación Especial','Convivencia Cuidante en Sistemas Educativos','Fundamentos de las Experiencias de Aprendizaje Mediado','Introducción a la Didáctica','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Accesibilidad Universal II: Cognición, Emoción e Interacciones en Contextos Educativos','Práctica IV: Aprendizaje Colaborativo en el Aula','Didáctica Mediacional para el Desarrollo Cognitivo','Didáctica de la Lectura y Escritura','Didáctica de la Matemática','Psicología Educacional y del Aprendizaje','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Mediación Tecnológica en el Aula','Práctica V: Evaluación de Contextos Educativos','Procesos Evaluativos Integrales','Familia y Comunidad en Contextos Educativos','Orientación Educacional para el Desarrollo de la Persona','Currículum Educacional','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Superior'],
  6:['Discapacidad Intelectual: Enfoques Teóricos','Procesos de Aprendizaje en Lectura y Escritura en Discapacidad Intelectual','Práctica VI: Preparación para la Evaluación Multidimensional','Procesos de Aprendizaje en Razonamiento Matemático en Discapacidad Intelectual','Currículum Aplicado en Educación Especial','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Evaluación Pedagógica Curricular en Discapacidad Intelectual','Práctica VII: Evaluación Multidimensional y Perfiles de Apoyo en Discapacidad Intelectual','Evaluación Multidimensional en Discapacidad Intelectual','Evaluación de la Calidad de Vida y Apoyos en Discapacidad Intelectual','Investigación Educacional'],
  8:['Sistemas de Apoyo en Contextos Escolares para Estudiantes con Discapacidad Intelectual','Acompañamiento Temprano en Discapacidad Intelectual','Práctica VIII: Apoyos para Personas con Discapacidad Intelectual','Trayectoria a la Vida Adulta en Personas con Discapacidad Intelectual','Interculturalidad en Educación Especial','Tesis de Grado – Licenciatura'],
  9:['Sistemas Alternativos y Aumentativos de Comunicación en Discapacidad Intelectual','Grandes Necesidades de Apoyo: Evaluación, Valoración y Sistemas de Apoyo','Práctica IX: Apoyos en Contextos Educativos y Trabajo Colaborativo','Liderazgo y Formulación de Proyectos en Educación Especial','Gestión y Redes de Apoyo en Educación Especial'],
  10:['Cierre de Ciclo Profesional / Práctica Profesional','Trabajo de Titulación / Proyecto de Aplicación Pedagógica','Ciudadanía y Responsabilidad (Sello Upla)','Derechos Humanos, Género e Inclusión (Sello Upla)'],
};

// Ingeniería Informática – San Felipe: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ingenieria/ingenieria-en-informatica-san-felipe/
MALLAS_UPLA_EXTRA['UPLA-INGENIERIA-INFORMATICA-SAN-FELIPE']={
  1:['Álgebra','Programación Inicial','Introducción a la Ingeniería','Taller de Tecnologías Emergentes','Tecnología Aplicada','TIC para la Vida Académica'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Programación Avanzada','Tecnología Web','Redes de Computadoras','Comunicación Oral y Escrita en Español'],
  3:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Elemental','Cálculo Multivariable','Física para Ingeniería','Análisis y Diseño de Software','Estructura de Datos','Sistemas Operativos'],
  4:['Lengua Oral y Escrita (Inglés), Nivel Básico','Programación Web – Práctica Intermedia','Ecuaciones Diferenciales','Electromagnetismo','Programación Orientada a Objetos','Internet de las Cosas'],
  5:['Lengua Oral y Escrita (Inglés), Nivel Básico Superior','Probabilidades y Estadística','Bases de Datos I','Ciberseguridad y Análisis de Riesgo','Ingeniería de Software I','Matemática Financiera'],
  6:['Ingeniería Económica','Bases de Datos II','Ingeniería de Software II','Experiencia de Usuario e Inclusión Digital','Infraestructura y Operaciones'],
  7:['Práctica Profesional','Taller Integrado','Calidad de Software','Trabajo de Título I','Administración de Proyectos Informáticos','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Legislación Informática y Ética Profesional','Trabajo de Título II','Big Data y Cloud Computing','Inteligencia Artificial'],
};

// Pedagogía en Física mención en Educación Astronómica: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-naturales-y-exactas/pedagogia-en-fisica/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-FISICA-EDUCACION-ASTRONOMICA']={
  1:['Matemática General','Introducción a la Física','Introducción a la Educación Científica','Introducción a la Computación Científica','Filosofía de la Educación','TIC para la Vida Académica'],
  2:['Cálculo I','Mecánica I','Laboratorio de Mecánica I','Epistemología de la Física','Fundamentos Sociológicos de la Educación','Psicología del Desarollo','Comunicación Oral y Escrita en Español'],
  3:['Cálculo II','Mecánica II','Laboratorio de Mecánica II','Álgebra Lineal y Ecuaciones Diferenciales','Psicología Educacional y del Aprendizaje','Lengua Extranjera Oral y Escrita (Inglés) Nivel Elemental'],
  4:['Física Matemática','Práctica I','Electromagnetismo','Laboratorio de Electromagnestimo','Tecnología Educativa Aplicada a la Enseñanza de la Física I','Introducción a la Didáctica','Lengua Extranjera Oral y Escrita (Inglés) Nivel Básico'],
  5:['Termodinámica y Fluidos','Práctica II','Laboratorio de Termodinámica y Fluidos','Didáctica de la Física I','Orientación Educacional para el Desarrollo de la Persona','Currículum Educacional','Lengua Extrajera Oral y Escrita (Inglés) Nivel Básico Superior'],
  6:['Física de la Tierra y el Medioambiente','Oscilaciones y Ondas','Práctica III','Laboratorio de Oscilaciones y Ondas','Astronomía para la Enseñanza Escolar (Mención)','Evaluación del Aprendizaje','Política y Gestión Educativa'],
  7:['Óptica','Práctica IV','Laboratorio de Óptica','Física y Estructura del Cosmos (Mención)','Historia de la Física','Investigación Educacional','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Didáctica de la Física II','Física Moderna','Práctica V','Laboratorio de Física Moderna','Didáctica de la Astronomía (Mención)','Tesis de Grado'],
  9:['Ciencias para la Ciudadanía','Metodología de la Investigación','Práctica de la Mención VI','Tecnología Educativa Aplicada a la Enseñanza de la Física II','Proyecto en Educación Astronómica (Mención)','Seminario de Titulación'],
  10:['Práctica Profesional','Trabajo de Titulación (Síntesis Profesional)','Sello Upla'],
};

// Administración Turística Multilingüe: https://www.upla.cl/admision/carreras-profesionales/facultad-de-humanidades/administracion-turistica-multilingue/
MALLAS_UPLA_EXTRA['UPLA-ADMINISTRACION-TURISTICA-MULTILINGUE']={
  1:['Fundamentos del Turismo','Geografía del Turismo','Derecho Aplicado al Turismo','Inglés Básico Inicial','Fundamentos de Economía','TIC para la Vida Académica'],
  2:['Turismo y Sociedad','Cultura y Patrimonio','Organización y Gestión de Empresas Turísticas','Estadística Aplicada al Turismo','Inglés Básico','Comunicación Oral y Escrita en Español'],
  3:['Patrimonio, Territorio y Recursos Turísticos','Francés, Alemán o Portugués Básico','Contabilidad para Empresas Turísticas','Legislación Contractual en Turismo','Inglés Elemental'],
  4:['Productos Turísticos','Francés, Alemán o Portugués Elemental','TIC Aplicadas al Turismo','Inglés Elemental Avanzado','Seminario de Integración de Saberes','Práctica y Empleabilidad Inicial'],
  5:['Marketing Turístico','Francés, Alemán o Portugués Elemental Avanzado','Gestión de Recursos Humanos en Empresas Turísticas','Planificación de Destinos Turísticos','Inglés Intermedio'],
  6:['Metodología de Investigación Cuantitativa Aplicada al Turismo','Formulación y Evaluación de Proyectos Turísticos','Francés, Alemán o Portugués Intermedio','Gestión Financiera de Empresas Turísticas','Inglés Intermedio Avanzado','Práctica y Empleabilidad Intermedia'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Emprendimiento e Innovación en Turismo','Francés, Alemán o Portugués Intermedio Avanzado','Metodología de Investigación Cualitativa Aplicada al Turismo','Inglés Avanzado Consolidado'],
  8:['Trabajo de Grado de Licenciado'],
  9:['Práctica Profesional','Trabajo de Titulación'],
};

// Pedagogía en Educación Básica mención en Lenguaje y Comunicación e Historia, Geografía y Ciencias Sociales: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-laeducacion/pedagogia-en-educacion-basica/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-EDUCACION-BASICA-LENGUAJE-COMUNICACION-HISTORIA-GEOGRAFIA-CIENC']={
  1:['Pensamiento Integral para la Formación Académica','Artes Visuales y Estrategias Pedagógicas','Educación Física y Estrategias Pedagógicas','Fundamentos de la Profesión Docente','Persona e Identidad Profesional','Fundamentos Sociológicos de la Educación','TIC para la Vida Académica'],
  2:['Neurociencias para el Aprendizaje Escolar','Música y Estrategias Pedagógicas','Ecosistemas Digitales para el Aprendizaje','La Persona en la Comunidad Educativa','Filosofía de la Educación','Psicología del Desarrollo','Comunicación Oral y Escrita en Español'],
  3:['Lenguaje y Enseñanza de la Lectura y Escritura','Matemáticas y Procesos de Enseñanza Inicial','Ciencias Naturales y Procesos de Enseñanza Inicial','Ciencias Sociales y Procesos de Enseñanza Inicial','Práctica y Procesos de Enseñanza Inicial','Psicología Educacional y del Aprendizaje','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Lenguaje y Desarrollo Comunicativo Integral','Desarrollo del Pensamiento Matemático','Desarrollo del Pensamiento Científico','Desarrollo del Pensamiento Histórico y Espacial','Práctica y Procesos de Enseñanza en Tercero y Cuarto Básico','Introducción a la Didáctica','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Lingüística Aplicada a la Comunicación','Procesos Históricos de Chile y América','Convivencia Educativa','Prácticas y Procesos de Enseñanza en Quinto y Sexto Básico','Currículum Educacional','Evaluación de los Aprendizajes','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Trayectorias de la Historia Universal','Accesibilidad Educativa y Atención a la Diversidad','Gestión Pedagógica Integral I','Práctica y Colaboración Educativa','Orientación Educacional para el Desarrollo de la Persona','Política y Gestión Educativa','Comunicación Oral y Prácticas Discursivas'],
  7:['Comprensión y Producción de Textos Multimodales','Geografía Física, Humana y Económica','Gestión Pedagógica Integral II','Práctica en Modalidades Educativas Diversas','Investigación Educacional','Lectura y Escritura para el Desarrollo Profesional'],
  8:['Literatura y Análisis de Mundos Textuales','Educación Ciudadana, Estado, Derecho y Participación','Planificación Diversificada para las Necesidades de Apoyo en Aula','Práctica de Articulación','Tesis de Grado'],
  9:['Educación, Territorio y Compromiso Social','Comunidades de Aprendizaje','Ecosistemas Digitales para el Aprendizaje Profesional','Transición Académica y Seminarios Integrales','Práctica de Mención'],
  10:['Actualización y Fortalecimiento Docente','Inserción Laboral y Desarrollo Profesional Docente','Práctica Profesional','Trabajo de Titulación: Sistematización de la Práctica Profesional'],
};

// Pedagogía en Educación Básica mención en Matemáticas y Ciencias Naturales: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-laeducacion/pedagogia-en-educacion-basica/
MALLAS_UPLA_EXTRA['UPLA-PEDAGOGIA-EDUCACION-BASICA-MATEMATICAS-CIENCIAS-NATURALES']={
  1:['Pensamiento Integral para la Formación Académica','Artes Visuales y Estrategias Pedagógicas','Educación Física y Estrategias Pedagógicas','Fundamentos de la Profesión Docente','Persona e Identidad Profesional','Fundamentos Sociológicos de la Educación','TIC para la Vida Académica'],
  2:['Neurociencias para el Aprendizaje Escolar','Música y Estrategias Pedagógicas','Ecosistemas Digitales para el Aprendizaje','La Persona en la Comunidad Educativa','Filosofía de la Educación','Psicología del Desarrollo','Comunicación Oral y Escrita en Español'],
  3:['Lenguaje y Enseñanza de la Lectura y Escritura','Matemática y Procesos de Enseñanza Inicial','Ciencias Naturales y Procesos de Enseñanza Inicial','Ciencias Sociales y Procesos de Enseñanza Inicial','Prácticas y Procesos de Enseñanza Inicial','Psicología Educacional y del Aprendizaje','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Elemental'],
  4:['Lenguaje y Desarrollo Comunicativo Integral','Desarrollo del Pensamiento Matemático','Desarrollo del Pensamiento Científico','Desarrollo del Pensamiento Histórico y Espacial','Práctica y Procesos de Enseñanza en Tercero y Cuarto Básico','Introducción a la Didáctica','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico'],
  5:['Número y Operaciones en la Resolución de Problemas','Epistemología y Métodos de Investigación','Convivencia Educativa','Práctica y Procesos de Enseñanza en Quinto y Sexto Básico','Currículum Educacional','Evaluación de los Aprendizajes','Lengua Extranjera Oral y Escrita (Inglés) – Nivel Básico Superior'],
  6:['Patrones, Álgebra y Modelamiento','Ciencias de la Vida','Accesibilidad Educativa y Atención a la Diversidad','Gestión Pedagógica Integral I','Práctica y Colaboración Educativa','Orientación Educacional para el Desarrollo de la Persona','Política y Gestión Educativa'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Geometría, Espacio y Medición','Ciencias Físicas y Químicas: Materia, Fuerza y Energía','Gestión Pedagógica Integral II','Práctica en Modalidades Educativas Diversas','Investigación Educacional'],
  8:['Datos y Probabilidades','Geociencias y Universo','Planificación Diversificada para las Necesidades de Apoyo en Aula','Práctica de Articulación','Tesis de Grado'],
  9:['Educación, Territorio y Compromiso Social','Comunidades de Aprendizaje','Ecosistemas Digitales para el Aprendizaje Profesional','Transición Académica y Seminarios Integrales','Práctica de Mención'],
  10:['Actualización y Fortalecimiento Docente','Inserción Laboral y Desarrollo Profesional Docente','Práctica Profesional','Trabajo de Titulación: Sistematización de la Práctica Profesional'],
};

// Tecnología en Deportes y Recreación: https://www.upla.cl/admision/carreras-profesionales/facultad-de-ciencias-de-la-actividad-fisica-y-del-deporte/tecnologia-en-deportes-y-recreacion/
MALLAS_UPLA_EXTRA['UPLA-TECNOLOGIA-DEPORTES-RECREACION']={
  1:['TIC para la Vida Académica','Neurociencia del Movimiento','Anatomía del Aparato Locomotor','Fundamento de los Deportes Individuales','Desarrollo de la Condición Física','Sociología de la Actividad Física'],
  2:['Comunicación Oral y Escrita en Español','Desarrollo Motor','Anatomía de Órganos y Sistemas','Aplicación y Didáctica de los Deportes Individuales','Bases Biológicas y Fisiológicas del Ejercicio','Teoría y Práctica de la Actividad Lúdica'],
  3:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Elemental','Aprendizaje y Control Motor','Biomecánica Aplicada al Ejercicio Físico','Fundamento de los Deportes Colectivos','Fisiología del Ejercicio','Teoría y Práctica del Juego y la Recreación'],
  4:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Básico','Primeros Auxilios Aplicados en el Deporte','Teoría del Entrenamiento','Aplicación y Didáctica de los Deportes Colectivos','Liderazgo y Animación Sociocultural','Danzas y Expresión Corporal'],
  5:['Lengua Extranjera Oral y Escrita (Inglés), Nivel Básico Superior','Fisiología del Ejercicio para Poblaciones Especiales','Práctica Inicial','Fundamentos y Didáctica de los Deportes en el Medio Acuático','Ética Profesional','Ocio y Actividad Física en Contacto con la Naturaleza'],
  6:['Psicología de la Actividad Física y del Ejercicio','Planificación y Periodización del Entrenamiento','Deportes de Combate','Tecnologías para la Evaluación del Rendimiento Físico','Planificación y Programación de Eventos Recreativos'],
  7:['Lectura y Escritura para el Desarrollo Profesional','Psicología del Rendimiento Deportivo','Práctica Intermedia','Inclusión y Deporte Adaptado','Métodos de Investigación en Ciencias del Deporte','Estadística para la Investigación'],
  8:['Bienestar y Actividad Física Adaptada','Prescripción del Ejercicio','Trabajo de Grado','Gestión y Administración de la Actividad Física','Estadística Aplicada a las Ciencias del Deporte'],
  9:['Ergonomía de la Actividad Laboral y Deportiva','Planificación de la Actividad Física Adaptada','Tecnología y Marketing en la Industria del Deporte','Tecnología para la Planificación de la Preparación Física','Gestión de Proyectos de Actividad Física','Tecnnologías para el Análisisdel Rendimiento Deportivo'],
  10:['Práctica Profesional','Trabajo de Titulación','Sello Upla'],
};
