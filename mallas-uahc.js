// Mallas curriculares UAHC, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Academia de Humanismo Cristiano.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-uahc.md.
var MALLAS_UAHC_EXTRA={};

// Medicina Veterinaria: https://admision2027.academia.cl/wp-content/uploads/2026/11/Medicina-Veterinaria.pdf
MALLAS_UAHC_EXTRA['UAHC-MEDICINA-VETERINARIA']={
  1:['Introducción a la Medicina Veterinaria','Biología General','Química General','Matemáticas para la Salud','Antropología de la Salud','Estrategias para la Vida Académica I'],
  2:['Zoología','Anatomía Veterinaria I','Histología y Embriología Veterinaria','Bioquímica','Salud Pública y Epidemiología','Inglés I','Estrategias para la Vida Académica II'],
  3:['Ecología y Manejo de Fauna Silvestre','Anatomía Veterinaria II','Microbiología y Virología Veterinaria','Introducción a la Producción Animal','Salud Colectiva para la Vida Sustentable','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Conservación de Fauna Silvestre y Gestión Ambiental','Fisiología Animal','Inmunología Veterinaria','Introducción al Quehacer Veterinario','Liderazgo y Gestión para la Sustentabilidad','Ética y Debates Contemporáneos','Inglés III'],
  5:['Anatomía Veterinaria Patológica','Fisiopatología Animal','Enfermedades Parasitarias','Genética Animal','Nutrición y Alimentación Animal','Reproducción Animal','Bioestadística para la Investigación en Veterinaria'],
  6:['Etología y Bienestar Animal','Semiología Veterinaria','Enfermedades Infecciosas','Ginecología, Obstetricia y Neonatología Veterinaria','Economía Circular y Sostenibilidad','Metodología de la Investigación'],
  7:['Medicina Interna Veterinaria','Patología Clínica Veterinaria','Farmacología Veterinaria','Producción Sostenible de Monogástricos','Evaluación y Formulación de Proyectos Veterinarios','Seminario de Grado I'],
  8:['Tecnología e Inocuidad de los Alimentos','Principios de Cirugía y Anestesiología Veterinaria','Imagenología Veterinaria','Producción Animal Sostenible de Rumiantes','Seminario de Grado II'],
  9:['Ética y Legislación Veterinaria','Clínica de Animales Menores, Silvestres y Exóticos','Clínica de Animales Mayores','Medicina Veterinaria Social'],
  10:['Salud Pública y Epidemiología Veterinaria','Internado de Pequeños Animales','Internado de Animales Mayores','Cirugía y Anestesiología Veterinaria'],
};

// Obstetricia: https://admision2027.academia.cl/wp-content/uploads/2026/11/Obstetricia.pdf
MALLAS_UAHC_EXTRA['UAHC-OBSTETRICIA']={
  1:['Introducción a la Matronería y la Atención Humanizada','Anatomía','Biología Celular y Genética','Química General','Antropología de la Salud','Estrategias para la Vida Académica I'],
  2:['Anatomía Específica Gineco-Obstétrica y Neonatal','Microbiología Aplicada y Parasitología','Embriología Humana e Histología','Psicología General en el Curso de la Vida','Bioquímica','Salud Pública y Epidemiología','Inglés I','Estrategias para la Vida Académica II'],
  3:['Fundamentos de Enfermería Básica en Gineco Obstetricia','Obstetricia en Salud Familiar y Comunitaria','Psicología de la Mujer','Fisiología','Primeros Auxilios y Prevención de Riesgos','Salud Colectiva para la Vida Sustentable','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Técnicas de Enfermería Médico Quirúrgicas en Gineco-Obstetricia','Obstetricia Fisiológica','Ginecología y Planificación Familiar','Fisiopatología','Farmacología General y Fundamentos de Administración Segura','Liderazgo y Gestión para la Sustentabilidad','Ética y Debates Contemporáneos','Inglés III'],
  5:['Trabajo en Equipo para la Humanización en Salud','Ginecología Infanto Juvenil','Obstetricia Patológica','Neonatología Fisiológica','Salud Sexual y Reproductiva con Enfoque de Género I','Bioestadística para la Investigación','Práctica de Técnicas Aplicadas en Matronería'],
  6:['Gerontología de la Mujer','Ginecología Patológica y Oncología','Práctica Integrada de Ginecología y Obstetricia','Neonatología Patológica','Salud Sexual y Reproductiva con Enfoque de Género II','Metodología de la Investigación'],
  7:['Gestión y Liderazgo en Matronería','Climaterio y Bases para el Manejo de Piso Pélvico','Práctica Integrada de Matronería en APS y Comunidad','Práctica de Neonatología y Puericultura','Sexología Clínica','Seminario de Grado I'],
  8:['Bases de Ultrasonografía en Obstetricia y Ginecología','Práctica Gineco-Obstétrica de Especialidades en Nivel Secundario','Práctica de Obstetricia en Nivel Terciario','Práctica de Salud Sexual Ambulatoria','Seminario de Grado II'],
  9:['Internado Hospitalario Gineco-Obstétrico I','Internado de Matronería en APS I','Internado Electivo de Matronería I'],
  10:['Internado Hospitalario Gineco-Obstétrico II','Internado de Matronería en APS II','Internado Electivo de Matronería II'],
};

// Química y Farmacia: https://admision2027.academia.cl/wp-content/uploads/2026/11/Quimica-y-Farmacia.pdf
MALLAS_UAHC_EXTRA['UAHC-QUIMICA-FARMACIA']={
  1:['Introducción a las Ciencias Farmacéuticas','Biología General','Química Inorgánica','Matemáticas y Cálculo para la Salud','Antropología de la Salud','Estrategias para la Vida Académica I'],
  2:['Química Orgánica','Fisiología y Fisiopatología I','Educación para la Salud Comunitaria','Bioestadística','Salud Pública y Epidemiología','Inglés I','Estrategias para la Vida Académica II'],
  3:['Biofarmacia y Farmacocinética','Fisiología y Fisiopatología II','Bioquímica','Análisis de Datos y Uso de IA','Salud Colectiva para la Vida Sustentable','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Introducción a la Producción Farmacéutica y Cosmética','Farmacología I','Química Analítica','Farmacia Comunitaria y APS I','Liderazgo y Gestión para la Sustentabilidad','Ética y Debates Contemporáneos','Inglés III'],
  5:['Farmacia Magistral y Tecnología Farmacéutica','Farmacología II','Bioquímica Clínica','Economía de Salud y Marketing','Primeros Auxilios y Prevención de Riesgos','Práctica en Farmacia Comunitaria'],
  6:['Gestión de Calidad','Farmacia Clínico Asistencial I','Ética, Deontología y Legislación Farmacéutica','Farmacia Comunitaria y APS II','Metodología de la Investigación'],
  7:['Farmacognosia','Políticas Farmacéuticas','Implementación de Proyectos Comunitarios','Seminario de Grado I','Práctica Integrada de APS y Comunidad'],
  8:['Farmacia Clínico Asistencial II','Farmacoeconomía y Evaluación de Tecnologías Sanitarias','Administración y Gestión Farmacéutica','Seminario de Grado II'],
  9:['Práctica Profesional I','Práctica Profesional II'],
  10:['Práctica Profesional III','Práctica Profesional IV'],
};

// Terapia Ocupacional: https://admision2027.academia.cl/wp-content/uploads/2026/11/Terapia-Ocupacional.pdf
MALLAS_UAHC_EXTRA['UAHC-TERAPIA-OCUPACIONAL']={
  1:['Psicología General I','Biología Celular','Posicionamiento Crítico','Historiografía de la Terapia Ocupacional','Herramientas para la Práctica de Terapia Ocupacional','Antropología para la Salud','Estrategias para la Vida Académica I'],
  2:['Psicología General II','Fisiología','Anatomía','Teorías y Modelos en Terapia Ocupacional','Práctica I: Aproximación a las Prácticas de Terapia Ocupacional','Salud Pública y Epidemiología','Estrategias para la Vida Académica II','Inglés I'],
  3:['Terapia Ocupacional y Curso de Vida','Fisiopatología','Anatomía Funcional y Biomecánica','Terapias Ocupacionales Latinoamericanas','Salud Colectiva y Vida Saludable','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Salud Mental Niñeces y Juventudes','Diversidad y Derecho a la Diferencia','Salud Física, Niñeces y Juventudes','Vida Cotidiana e Institucionalidad (Teórico-Práctico)','Liderazgo y Gestión para la Sustentabilidad','Ética y Debates Contemporáneos','Inglés III'],
  5:['Salud Mental, Adultez y Personas Mayores','Salud Física, Adultez y Personas Mayores','Terapia Ocupacional, Comunidades y Territorios','Razonamiento Profesional para la Terapia Ocupacional Crítica','Práctica II: Taller de Gestión y Proyectos en Terapia Ocupacional'],
  6:['Procesos de Evaluación en Adultez y Personas Mayores','Procesos de Evaluación en Niñeces y Juventudes','Accesibilidad y Ayudas Técnicas','Metodología de la Investigación','Práctica III: Terapia Ocupacional Comunitaria'],
  7:['Procesos de Intervención en Niñeces y Juventudes','Ortótica','Procesos de Intervención en Educación, Trabajo y Colectivos','Seminario de Grado I'],
  8:['Procesos de Intervención en Adultez y Personas Mayores','Seminario de Grado II','Práctica IV: Abordaje de la Salud en Contextos Clínicos'],
  9:['Práctica Profesional I','Práctica Profesional II'],
  10:['Práctica Profesional III: Comunidad y Derechos Humanos'],
};

// Arquitectura: https://admision2027.academia.cl/wp-content/uploads/2026/11/UAcademia-malla-2025-Arquitectura-1.pdf
MALLAS_UAHC_EXTRA['UAHC-ARQUITECTURA']={
  1:['Taller I. Diseño del Espacio y Lugar','Dibujo y Observación','Matemáticas','Urbanismo I. Historia del Urbanismo','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Taller II. Diseño del Espacio y Comunidad','Geometría Descriptiva','Física','Urbanismo II. Teorías del Urbanismo','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Taller III. Arquitectura Residencial Sostenible','Dibujo Arquitectónico','Sistemas Constructivos I. Tradicionales','Urbanismo III. Políticas Urbanas en Chile','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Taller IV. Arquitectura Pública y Equipamiento','Diseño Digital I. Gráfica 2D','Sistemas Constructivos II. Bioconstrucción','Urbanismo IV. Política Habitacional en Chile','Ética y Debates Contemporáneos','Inglés III'],
  5:['Taller V. Producción Social del Hábitat Saludable','Diseño Digital II. Modelación 3D','Estructuras I. Modelos Estructurales','Urbanismo V. Urbanismo de Proximidad','Práctica Temprana Territorial y Comunitaria'],
  6:['Taller VI. Arquitectura, Identidad y Patrimonio','Diseño Digital III. Sistemas de Información','Estructuras II. Estructuras Sismo-Resistentes','Urbanismo VI. Gestión y Conservación del Patrimonio','Metodología de la Investigación','Historia de la Arquitectura'],
  7:['Taller VII. Proyectos y Programas Emergentes','Legislación y Normas Constructivas','Seminario de Grado I','Teoría de la Arquitectura'],
  8:['Taller VIII. Proyectos Urbanos y Territoriales','Laboratorio de Materiales','Ética Profesional','Seminario de Grado II'],
  9:['Taller de Título ante Proyecto','Práctica Profesional'],
  10:['Taller de Título Proyecto Final'],
};

// Ingeniería Civil Industrial: https://admision2027.academia.cl/wp-content/uploads/2026/11/Ingenieria-Civil-Industrial.pdf
MALLAS_UAHC_EXTRA['UAHC-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Matemáticas para la Ingeniería I','Física I','Estadística I','Álgebra I','Introducción a la Ingeniería Civil Industrial','Fundamentos de Ciencias de Datos','Estrategias para la Vida Académica I'],
  2:['Matemáticas para la Ingeniería II','Física II','Estadística II','Álgebra II','Fundamentos de Programación en Python','Metodología de la Investigación para Ingeniería','Inglés I','Estrategias para la Vida Académica II'],
  3:['Matemáticas para la Ingeniería III','Física III','Estadística III','Métodos y Modelación de Datos','Políticas Públicas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Gestión y Comportamiento Organizacional en un Mundo Global','Economía Global Geopolítica','Ingeniería de Procesos y Lean 5.0','Machine Learning Aplicado','Laboratorio de Ciencias de Datos para Problemas Sociales','Ética y Debates Contemporáneos','Inglés III'],
  5:['Ingeniería Económica y Modelos Financieros','Contabilidad y Gestión Financiera','Excelencia Operacional','Investigación de Operaciones','Machine Learning Analítica Avanzada','Metodologías de la Investigación para Ingeniería'],
  6:['Finanzas Corporativas','Logística Global y Supply Chain','Automatización Inteligente','Simulación y Digital Twins','Gestión de Proyectos Ágiles'],
  7:['Marketing y Estrategias de Mercado','Formulación y Gestión de Proyectos','Investigación Operativa Avanzada Lean 5.0','Prospectiva y Estrategia Global','Seminario de Grado I'],
  8:['Gestión Estratégica Global','Innovación y Emprendimiento','Evaluación y Gestión de Proyectos','Sostenibilidad, IA y Robótica','Seminario de Grado II'],
  9:['Industria 5.0','Dirección de Equipos Globales','Ingeniería Económica, Financiamiento e Innovación','Innovación y Diseño de Soluciones Tecnológicas','Práctica Inicial'],
  10:['Práctica Profesional','Seminario de Integración Tecnológica','Innovación Aplicada'],
};

// Ingeniería en Informática y Ciencia de Datos: https://admision2027.academia.cl/wp-content/uploads/2026/11/Ingenieria-en-Informatica.pdf
MALLAS_UAHC_EXTRA['UAHC-INGENIERIA-INFORMATICA-CIENCIA-DATOS']={
  1:['Introducción a la Programación (R y Python)','Introducción a las TIC','Teoría de la Computación','Matemáticas para la Ingeniería','Fundamentos de Ciencias de Datos','Estrategias para la Vida Académica I'],
  2:['Lenguaje de Programación (Front End y Back End)','Estructura y Organización de Computadores','Probabilidades','Estructura de Datos y Algoritmos','Metodología de la Investigación','Inglés I','Estrategias para la Vida Académica II'],
  3:['Programación Orientada al Objeto','Sistemas Operativos','Diseño de Algoritmos','Estadísticas (Descriptiva e Inferencial)','Bases de Datos (Datos Estructurado y No Estructurado)','Políticas Públicas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Programación de Aprendizaje Automático (Machine Learning)','Técnicas de Optimización','Laboratorio de Robótica','Compiladores','Minería de Datos (y Big Data)','Laboratorio en Ciencias de Datos para Problemas Sociales','Ética y Debates Contemporáneos','Inglés III'],
  5:['Programación de Aprendizaje Profundo (Deep Learning)','Diseño Funcional de Programas','Ingeniería de Software','Programación Paralela y Distribuida','Ingeniería de Interacción','Inteligencia Artificial'],
  6:['Juegos Electrónicos','Desarrollo de Aplicaciones Móviles','Software para Aplicaciones Web','Entornos de Comunicación Virtual','Sistemas Distribuidos a Gran Escala','Criptografía y Seguridad'],
  7:['Sistemas de Información','Formulación y Evaluación de Proyectos','Gestión de Proyectos Ágiles y Tradicionales','Transparencia, Responsabilidad y Ética en el Procesamiento de Datos','Proyecto de Investigación Aplicada I'],
  8:['Práctica Profesional','Sistemas Interactivos','Políticas Públicas de TIC','Proyecto de Investigación Aplicada II'],
};

// Animación Digital: https://admision2027.academia.cl/wp-content/uploads/2026/11/Animacion-Digital.pdf
MALLAS_UAHC_EXTRA['UAHC-ANIMACION-DIGITAL']={
  1:['Dibujo I','Imagen Digital','Historia de la Animación','Principios de la Animación','Lenguaje Audiovisual','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Dibujo II (Personaje en Movimiento)','Ilustración Digital','Animación 2D','Narrativa y Storyboard','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Dibujo III (Actuación de Personaje)','Guión','Animatic','Edición','Modelado 3D','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Producción Ejecutiva y Pipeline','Animación de Personajes','Texturizado','Rigging 2D y 3D','Ética y Debates Contemporáneos','Inglés III'],
  5:['Producción de Arte','Taller por Encargo de Animación','Formulación de Proyectos','Iluminación','Estéticas e Investigación en Artes'],
  6:['Distribución y Comercialización','Post Producción','Taller Técnicas Mixtas','Diseño Sonoro','Gestión y Mediación Sociocultural','Prácticas Interdisciplinarias desde las Artes'],
  7:['Anteproyecto de Título','Efectos Especiales','Lipsync','Gestión de Patrimonios','Seminario de Grado I'],
  8:['Proyecto de Título','Diseño y Producción de Proyectos Socioculturales','Seminario de Grado II'],
};

// Artes y Oficios: https://admision2027.academia.cl/wp-content/uploads/2026/11/Artes-y-Oficios.pdf
MALLAS_UAHC_EXTRA['UAHC-ARTES-OFICIOS']={
  1:['Arte de los Pueblos Originarios','Introducción al Dibujo','Forma y Color','Forma y Espacio','Arte y Comunidad','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Arte Latinoamericano','Imaginarios Culturales','Dibujo Analítico','Introducción al Textil','Introducción a la Cerámica','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Estrategias para la Vida Académica II','Inglés I'],
  3:['Arte Chileno','Culturas Originarias','Laboratorio I: Técnicas de Impresión','Laboratorio II: Técnicas Textiles','Laboratorio III: Técnicas de la Cerámica','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Arte Popular y Oficios','Gestión y Conservación del Patrimonio','Taller I: Orfebrería','Taller II: Textiles de Culturas Originarias','Taller III: Cerámica Tradicional','Taller IV: Desplazamiento de Obras','Ética y Debates Contemporáneos','Inglés III'],
  5:['Laboratorio IV: Tecnología de los Materiales','Artesanía en Madera','Narrativa Gráfica Latinoamericana','Cerámica Contemporánea','Estéticas e Investigación en Artes','Residencia I. Circuitos Artísticos'],
  6:['Herramientas Digitales','Escultura en Madera','Orfebrería Contemporánea','Gestión y Mediación Sociocultural','Prácticas Interdisciplinarias desde las Artes','Residencia II. Desarrollo Sustentable y Sostenible'],
  7:['Gráficas Mixtas','Proyecto Integrado de Título I','Gestión de los Patrimonios','Seminario de Grado I'],
  8:['Artes, Oficios y Nuevos Medios','Proyecto Integrado de Título II','Diseño y Producción de Proyectos Socioculturales','Seminario de Grado II'],
};

// Cine y Artes Audiovisuales: https://admision2027.academia.cl/wp-content/uploads/2026/11/Cine-y-Artes-Audiovisuales.pdf
MALLAS_UAHC_EXTRA['UAHC-CINE-ARTES-AUDIOVISUALES']={
  1:['Introducción a las Estéticas del Cine','Escritura Creativa','Fotografía y Cámara I','Herramientas para la Edición I','Realización I','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Cine Moderno','Escritura Dramática','Fotografía y Cámara II','Herramientas para la Edición II','Realización II','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Cine Contemporáneo','Guión','Laboratorio de Cámara e Iluminación','Sonido','Residencia I: Ficciones Situadas','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Cine Latinoamericano','Postproducción I: Sonido','Dirección de Arte','Residencia II: Creación en Ficción','Maquillaje para Artes Escénicas y Audiovisuales','Ética y Debates Contemporáneos','Inglés III'],
  5:['Cine Documental','Cine y Activismos','Producción Documental','Postproducción II: Color y VFX','Laboratorio: Experimental y No Ficción','Taller de Creación en Documental I','Estéticas e Investigación en Artes'],
  6:['Cine Político y de Memorias en Chile y Latinoamérica','Producción Técnica','Gestión y Mediación Sociocultural','Taller de Creación en Documental II','Dirección y Actuación ante Cámara','Prácticas Interdisciplinarias desde las Artes'],
  7:['Desarrollo de Proyectos','Producción Ejecutiva','Laboratorio de Producción de Nuevos Medios y Web','Taller de Nuevos Medios Creativos y Artísticos','Gestión de los Patrimonios','Seminario de Grado I'],
  8:['Proyecto de Título','Diseño y Producción de Proyectos Socioculturales','Seminario de Grado II'],
};

// Composición Musical: https://admision2027.academia.cl/wp-content/uploads/2026/11/Composicion-Musical.pdf
MALLAS_UAHC_EXTRA['UAHC-COMPOSICION-MUSICAL']={
  1:['Taller de Composición I: Experimentación Sonora','Música y Tecnología I','Contrapunto','Piano I','Educación Ritmo-Auditiva I','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Taller de Composición II: Creación de Obras','Música y Tecnología II','Piano II','Educación Ritmo-Auditiva II','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Armonía Clásica I: Tonalidad y Conducción de Voces','Música y Tecnología III','Piano III','Educación Ritmo-Auditiva III','Historia de la Música I','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Armonía Clásica II: Funciones Secundarias y Modulación','Composición I: Formas Básicas. Fraseología','Piano IV','Educación Ritmo-Auditiva IV','Historia de la Música II','Ética y Debates Contemporáneos','Inglés III'],
  5:['Armonía Popular I: Clave Americana','Práctica Instrumental: Estilos de Música Popular','Piano V','Composición II: Estrategias Composicionales S. XX y XXI','Orquestación I. La Big Band','Educación Ritmo-Auditiva V','Historia de la Música III'],
  6:['Armonía Popular II: Intercambio Modal, Elaboración Melódica y Estilos','Piano VI','Composición III: La Voz y Relaciones Música y Texto','Orquestación II: Orquesta Sinfónica y Banda Sinfónica','Educación Ritmo-Auditiva VI','Historia de la Música IV','Metodología de la Investigación'],
  7:['Armonía Popular III: Acordes No Diatónicos, Dominantes Sustitutos, Armonía Modal','Laboratorio de Creación e Investigación I: Culturas Andinas','Análisis I','Composición IV: El Coro y el Cuarteto de Cuerdas','Música y Medios Audiovisuales I','Seminario de Grado I'],
  8:['Laboratorio de Creación e Investigación II: Culturas Afroamericanas','Análisis II','Composición V: La Orquesta Sinfónica','Arreglos y Creación: Ensambles Mixtos','Música y Medios Audiovisuales II','Seminario de Grado II'],
  9:['Práctica Profesional I','Especialidad Técnica','Composición VI: Música y Danza, Música y Teatro','Proyecto de Título I'],
  10:['Práctica Profesional II','Proyecto de Título II'],
};

// Danza: https://admision2027.academia.cl/wp-content/uploads/2026/11/Danza.pdf
MALLAS_UAHC_EXTRA['UAHC-DANZA']={
  1:['Práctica y Teoría de la Danza Moderna I','Práctica y Teoría de la Danza Contemporánea','Técnica Académica I','Procesos Escénicos','Anatomía Aplicada','Acondicionamiento Físico para la Danza','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Práctica y Teoría de la Danza Moderna II','Danza Contemporánea e Improvisación','Técnica Académica II','Rítmica del Movimiento','Danza y Cultura Local','Biomecánica para la Danza','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Práctica y Creación en la Danza Moderna I','Danza Contemporánea y Creación I','Técnica Académica III','Música y Movimiento','Introducción a las Prácticas Somáticas','Lenguajes Escénicos Interdisciplinarios','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Práctica y Creación en la Danza Moderna II','Danza Contemporánea e Improvisación Contacto','Técnica Académica IV','Acrobacia','Estéticas e Investigación en Artes','Ética y Debates Contemporáneos','Inglés III'],
  5:['Análisis del Movimiento desde la Danza Moderna I','Danza Contemporánea y Creación II','Técnica Académica V','Composición Coreográfica','Danzas y Culturas Urbanas','Historia de las Danzas','Danzas en Latinoamérica'],
  6:['Análisis del Movimiento desde la Danza Moderna II','Danza Contemporánea y Creación III','Técnica Académica VI','Danzas y Nuevos Medios','Danza Espectáculo','Maquillaje para Artes Escénicas y Audiovisuales','Prácticas Interdisciplinares desde las Artes'],
  7:['Laboratorio de Danza Moderna I','Laboratorio de Danza Contemporánea I','Taller de Montaje Coreográfico','Apreciación y Análisis Crítico de Obras','Fundamentos Pedagógicos y Curriculares','Seminario de Grado I'],
  8:['Laboratorio de Danza Moderna II','Laboratorio de Danza Contemporánea II','Repertorios Coreográficos','Gestión y Mediación Sociocultural','Laboratorio de Creación','Artes e Inclusión','Seminario de Grado II'],
  9:['Especialidad Técnica I','Proyecto de Título I','Gestión de los Patrimonios','Diseño y Técnicas Escénicas','Didácticas en Artes Escénicas'],
  10:['Especialidad Técnica II','Proyecto de Título II','Diseño y Producción de Proyectos Socioculturales','Dirección Escénica','Evaluación para las Artes'],
};

// Diseño en Artes Escénicas: https://admision2027.academia.cl/wp-content/uploads/2026/11/Diseno-en-Artes-Escenicas.pdf
MALLAS_UAHC_EXTRA['UAHC-DISENO-ARTES-ESCENICAS']={
  1:['Taller I: Percepción y Diseño','Introducción al Dibujo','Teoría e Historia del Diseño Escénico','Arte de los Pueblos Originarios','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Taller II: Diseño Escénico','Dibujo Analítico','Debates del Diseño Contemporáneo','Electricidad e Iluminación','Artes en Latinoamérica','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Taller III: Diseño Lumínico','Técnicas de Programación e Iluminación','Circuitos Artísticos','Técnicas Gráficas','Teatro Chileno','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Taller IV: Diseño Audiovisual','Laboratorio I: Textil','Dirección de Arte','Rito y Teatralidades','Maquillaje para Artes Escénicas y Audiovisuales','Ética y Debates Contemporáneos','Inglés III'],
  5:['Taller V: Diseño Escénico Integral','Laboratorio II: Aproximaciones al Vestuario','Laboratorio III: Artes Escénicas y Performance','Introducción al Sonido','Historia de las Danzas','Estéticas e Investigación en Artes'],
  6:['Taller VI: Diseño y Desplazamiento de Obra','Laboratorio IV: Intervención Espacial','Laboratorio V: Diseño de Vestuario','Refuerzo Sonoro','Artes y Nuevos Medios','Gestión y Mediación Sociocultural','Prácticas Interdisciplinarias desde las Artes'],
  7:['Proyecto de Título I','Laboratorio de Materiales I','Gestión de los Patrimonios','Seminario de Grado I'],
  8:['Proyecto de Título II','Laboratorio de Materiales II','Diseño y Producción de Proyectos Socioculturales','Seminario de Grado II'],
};

// Interpretación Musical: https://admision2027.academia.cl/wp-content/uploads/2026/11/Interpretacion-Musical.pdf
MALLAS_UAHC_EXTRA['UAHC-INTERPRETACION-MUSICAL']={
  1:['Instrumento de Especialización I','Piano I','Educación Ritmo-Auditiva I','Historia de la Música I','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Instrumento de Especialización II','Piano II','Educación Ritmo-Auditiva II','Historia de la Música II','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Práctica de Conjunto I','Instrumento de Especialización III','Piano III','Educación Ritmo-Auditiva III','Historia de la Música III','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Práctica de Conjunto II','Instrumento de Especialización IV','Piano IV','Educación Ritmo-Auditiva IV','Historia de la Música IV','Ética y Debates Contemporáneos','Inglés III'],
  5:['Armonía para la Interpretación Musical I','Práctica de Conjunto III','Música y Tecnología I','Instrumento de Especialización V','Educación Ritmo-Auditiva V','Gestión de Proyectos Artísticos'],
  6:['Armonía para la Interpretación Musical II','Práctica de Conjunto IV','Música y Tecnología II','Instrumento de Especialización VI','Educación Ritmo-Auditiva VI','Metodología de la Investigación'],
  7:['Práctica de Conjunto V','Música y Tecnología III','Instrumento de Especialización VII','Improvisación','Seminario de Grado I'],
  8:['Práctica de Conjunto VI','Didáctica Aplicada a Intérpretes Musicales','Instrumento de Especialización VIII','Seminario de Grado II'],
  9:['Práctica de Conjunto VII','Práctica Profesional I','Instrumento de Especialización IX. Proyecto de Título'],
  10:['Práctica de Conjunto VIII','Práctica Profesional II','Instrumento de Especialización X. Proyecto de Título'],
};

// Producción Musical: https://admision2027.academia.cl/wp-content/uploads/2026/11/Produccion-Musical.pdf
MALLAS_UAHC_EXTRA['UAHC-PRODUCCION-MUSICAL']={
  1:['Música y Tecnología I','Introducción a la Producción Musical I','Aspectos Teóricos del Sonido I','Piano I','Educación Ritmo-Auditiva I','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Música y Tecnología II','Introducción a la Producción Musical II','Aspectos Teóricos del Sonido II','Piano II','Educación Ritmo-Auditiva II','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Música y Tecnología III','Armonía I','Piano III','Educación Ritmo-Auditiva III','Historia de la Música I','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Música y Tecnología IV: Home Studio','Armonía II','Piano IV','Educación Ritmo-Auditiva IV','Historia de la Música II','Ética y Debates Contemporáneos','Inglés III'],
  5:['Música y Tecnología V: Audiovisual','Refuerzo Sonoro I','Composición y Arreglos I','Diseño Sonoro I','Educación Ritmo-Auditiva V','Historia de la Música III'],
  6:['Refuerzo Sonoro II','Composición y Arreglos II','Diseño Sonoro II','Educación Ritmo-Auditiva VI','Historia de la Música IV','Metodología de la Investigación'],
  7:['Estudio de Grabación I','Composición y Arreglos III','Gestión de Proyectos Sonoros I','Songwriting','Seminario de Grado I'],
  8:['Estudio de Grabación II','Composición y Arreglos IV','Gestión de Proyectos Sonoros II','Seminario de Grado II'],
  9:['Práctica Profesional I','Estudio de Grabación III','Mastering','Composición y Arreglos para Medios Audiovisuales','Proyecto de Título I'],
  10:['Práctica Profesional II','Estudio de Grabación IV','Proyecto de Título II'],
};

// Teatro: https://admision2027.academia.cl/wp-content/uploads/2026/11/Teatro.pdf
MALLAS_UAHC_EXTRA['UAHC-TEATRO']={
  1:['Actuación: Escena y Juego','Técnicas Vocales I','Creación y Movimiento I','Residencia: Circuitos Artísticos','Espacios y Territorios desde las Artes y la Arquitectura','Estrategias para la Vida Académica I'],
  2:['Actuación: Escena Realista','Técnicas Vocales II','Creación y Movimiento II','Rito y Teatralidades','Artes y Arquitectura en Latinoamérica: Archivos y Memorias','Inglés I','Estrategias para la Vida Académica II'],
  3:['Actuación: Escena Clásica','Interpretación Vocal','Lenguajes Escénicos Interdisciplinares','Teatro Chileno','Laboratorio de Metodologías y/o Prácticas Espaciales y Artísticas','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Actuación: Escena Política','Técnica Vocal: Canto','Teatro Físico','Teatro Latinoamericano','Maquillaje para Artes Escénicas y Audiovisuales','Prácticas Situadas','Ética y Debates Contemporáneos','Inglés III'],
  5:['Actuación: Escena Performativa','Taller de Voz','Danza Contemporánea','Teatro Contemporáneo','Apreciación y Análisis Crítico de Obras','Fundamentos Pedagógicos y Curriculares','Estética e Investigación en Artes'],
  6:['Actuación: Escena Callejera','Laboratorio de Voz en el Teatro Callejero','Artes Circenses','Gestión y Mediación Sociocultural','Laboratorio de Creación','Artes e Inclusión','Prácticas Interdisciplinares desde las Artes'],
  7:['Actuación: Creación Escénica','Escritura Dramática','Gestión de los Patrimonios','Diseño y Técnicas Escénicas','Didácticas en Artes Escénicas','Seminario de Grado I','Actuación y Dirección ante Cámara'],
  8:['Proyecto de Título','Diseño Escénico','Diseño y Producción de Proyectos Socioculturales','Dirección Escénica','Evaluación para las Artes','Seminario de Grado II'],
};

// Antropología: https://admision2027.academia.cl/wp-content/uploads/2026/11/Antropologia.pdf
MALLAS_UAHC_EXTRA['UAHC-ANTROPOLOGIA']={
  1:['Antropología General','Historia Social de Chile y América Latina','Origen y Evolución Humana','Introducción al Trabajo de Campo Etnográfico','Problemas Sociales y Debates Contemporáneos','Estrategias para la Vida Académica I'],
  2:['Teorías Antropológicas I','Culturas Originarias de América','Metodología de la Investigación','Trabajo de Campo I','Gobernanza y Políticas Territoriales','Inglés I','Estrategias para la Vida Académica II'],
  3:['Teorías Antropológicas II','Antropología, Organización Social y Parentesco','Culturas Originarias de Chile','Metodologías Antropológicas I: Introducción al Método Cualitativo','Espacio Público. Participación y Comunidades','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Teorías Antropológicas III','Estadística y Ciencia de Datos Aplicada a la Investigación','Metodologías Antropológicas II: Historia Oral y Memoria','Trabajo de Campo II','Diagnóstico y Análisis Territorial','Ética y Debates Contemporáneos','Inglés III'],
  5:['Teorías Antropológicas IV','Antropología Económica','Etnohistoria','Teorías Feministas, Género, Disidencias','Metodologías Antropológicas III: Etnografía Visual','Trabajo de Campo III'],
  6:['Teorías Antropológicas Latinoamericanas','Antropología Política','Etnicidades y Pueblos Indígenas en Latinoamérica','Metodologías Antropológicas IV: Análisis de Datos Cualitativos','Metodologías Antropológicas V: Métodos Participativos','Trabajo de Campo IV'],
  7:['Antropología de la Naturaleza','Antropología de las Creencias','Etnicidades Actuales en Chile','Antropología Aplicada','Seminario de Grado I'],
  8:['Antropología Urbana','Antropología Rural','Formulación y Evaluación de Proyectos Sociales','Seminario de Grado II'],
  9:['Antropología y Gestión Patrimonial y Cultural','Políticas Públicas','Evaluación de Impacto Ambiental y Territorial','Metodologías Antropológicas VI: Análisis de Datos Cuantitativos'],
  10:['Práctica Profesional'],
};

// Ciencia Política y Relaciones Internacionales: https://admision2027.academia.cl/wp-content/uploads/2026/11/Ciencia-Politica.pdf
MALLAS_UAHC_EXTRA['UAHC-CIENCIA-POLITICA-RELACIONES-INTERNACIONALES']={
  1:['Introducción a la Ciencia Política','Introducción a la Administración Pública','Historia Social de Chile y América Latina','Economía para las Ciencias Sociales','Problemas Sociales y Debates Contemporáneos','Estrategias para la Vida Académica I'],
  2:['Teoría Política I: Clásica','Teorías de Sistemas Políticos','Estadística y Ciencia de Datos Aplicadas a la Investigación','Metodología de la Investigación','Gobernanza y Políticas Territoriales','Inglés I','Estrategias para la Vida Académica II'],
  3:['Teoría Política II: Moderna','Sistema Político Chileno','Taller de Análisis de Actualidad Política','Metodologías de la Investigación Cuantitativa','Espacio Público. Participación y Comunidades','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Teoría Política III: Contemporánea','Teoría de la Democracia y Partidos Políticos','Teoría del Estado y del Gobierno','Metodologías de la Investigación Cualitativa','Diagnóstico y Análisis Territorial','Ética y Debates Contemporáneos','Inglés III'],
  5:['Derecho Político Constitucional','Teoría de las Relaciones Internacionales','Micro Economía para las Ciencias Sociales','Comunicación Política','Métodos Comparados'],
  6:['Participación Política y Nuevas Actorías','Evolución de las Relaciones Internacionales Contemporáneas','Macro Economía para las Ciencias Sociales','Formulación y Evaluación de Proyectos Sociales','Sistemas Políticos Comparados'],
  7:['Conflictos y Seguridad Internacional Contemporánea','Políticas Públicas','Estrategias Políticas Comunicacionales','Seminario de Grado I'],
  8:['Estructuras Económicas Internacionales','Economía Pública','Marketing Político y Campaña Electoral','Seminario de Grado II'],
  9:['Ética y Política','Derecho Humanitario Internacional','Política Exterior de Chile en América Latina y el Mundo','Diseño, Implementación y Evaluación de Políticas Públicas','Redes Sociales y Estrategia Política'],
  10:['Práctica Profesional','Laboratorio de Análisis de Política Exterior','Laboratorio de Análisis Electoral'],
};

// Derecho: https://admision2027.academia.cl/wp-content/uploads/2026/11/Derecho.pdf
MALLAS_UAHC_EXTRA['UAHC-DERECHO']={
  1:['Introducción al Derecho','Derecho Político','Historia del Derecho','Filosofía del Derecho','Problemas Sociales y Debates Contemporáneos','Estrategias para la Vida Académica I'],
  2:['Principios del Derecho Civil y Personas','Teoría de la Constitución','Interpretación y Argumentación Jurídica','Derecho Procesal Orgánico','Gobernanza y Políticas Territoriales','Inglés I','Estrategias para la Vida Académica II'],
  3:['Acto Jurídico y Contratos. Parte General','Derecho Constitucional: Parte Orgánica','Introducción a los Derechos Humanos','Disposiciones Comunes y Juicio Ordinario','Espacio Público. Participación y Comunidades','Derechos Humanos, Género e Interculturalidad','Inglés II'],
  4:['Teoría de las Obligaciones','Derechos y Garantías Constitucionales','Derecho Internacional Público','Procedimientos Ejecutivo y Sumario','Diagnóstico y Análisis Territorial','Ética y Debates Contemporáneos','Inglés III'],
  5:['Responsabilidad Contractual y Extracontractual','Derecho Administrativo General','Sistema Universal de los Derechos Humanos','Teoría del Delito','Derecho Individual del Trabajo','Actos de Comercio y Títulos de Crédito','Recursos Procesales'],
  6:['Derechos Reales','Responsabilidad del Estado','Sistema Interamericano de los Derechos Humanos','Derecho, Sistema Penal y Teoría de la Pena','Derecho Colectivo del Trabajo','Derecho Societario','Derecho Procesal Penal'],
  7:['Contratos. Parte Especial','Derechos Humanos, Igualdad y No Discriminación','Derecho Penal. Parte Especial (Delitos)','Seguridad Social','Insolvencia y Reemprendimiento','Juicios Especiales'],
  8:['Derecho de las Familias','Derecho Medioambiental y Recursos Naturales','Derecho Penal de los Derechos Humanos','Teoría General del Impuesto y Delitos Tributarios','Litigación'],
  9:['Derecho Sucesorio','Seminario de Grado I','IVA y Renta','Clínica Jurídica I'],
  10:['Seminario de Grado II','Ética Profesional','Clínica Jurídica II'],
};
