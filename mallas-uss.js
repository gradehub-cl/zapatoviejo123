// Mallas curriculares Universidad San Sebastián, una por carrera. Se carga BAJO
// DEMANDA igual que las de las otras universidades: solo le sirve a quien
// estudia en la USS.
//
// Salen de los PDF oficiales «Malla curricular» de cada carrera de admisión 2027
// (admision.uss.cl/carreras, enlazan a cdn.uss.cl/mallas/, leídos el
// 2026-12-14). Solo SUGIEREN los ramos del semestre: el estudiante confirma y
// edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no nombran
// un curso (Electivo I/II/III de Formación Integral o de Identidad, Electivo y
// Optativo de Profundización) y las prácticas sueltas y la titulación (Práctica
// Profesional, Práctica Inicial, Taller en Empresa, Proyecto/Memoria de Título,
// Vía de Titulación). Quedan las prácticas con nombre (Práctica I: 1° y 2°
// básico, Práctica Profesional Neurológica), los internados, la Clínica
// Jurídica, Antropología, Ética y Persona y Sociedad.
//
// Lo que NO es transcripción literal: erratas evidentes corregidas (Validaciaón,
// Teenangers, Incial, Etica) y, en el 10° semestre de las ingenierías civiles y
// Geología, el ramo disciplinar leído a mano porque el PDF lo imprime encima de
// la leyenda de la vía de titulación.
//
// Fuentes, SHA-256 y lo pendiente: docs/mallas-uss.md.
var MALLAS_USS_EXTRA={};

// Administración en Ecoturismo · https://cdn.uss.cl/mallas/malla-administracion-ecoturismo-uss.pdf
MALLAS_USS_EXTRA['USS-ADMINISTRACION-EN-ECOTURISMO']={
  1:['Matemáticas para la Gestión','Taller de actividades en áreas naturales I: Básico','Ecosistemas y Biodiversidad de Chile','Fundamentos del Ecoturismo','English I: Welcome to Tourism','Antropología'],
  2:['Fundamentos de Economía','Taller de actividades en áreas naturales II: Ambientes Terrestres y gestión del riesgo','Conservación y servicios ecosistémicos frente al cambio climático','Geografía, comunidades y patrimonio','English II: Diversity & Accessibility','Gestión Personal y Habilidades para la Vida'],
  3:['Probabilidades y estadística','Contabilidad y Finanzas','Taller de actividades en áreas naturales III: «Competencias Socioemocionales»','Psicología del Comportamiento e interacciones humanas','English III: Hospitality & Travel','Ética'],
  4:['Taller de actividades en áreas naturales IV: Ambientes acuáticos y Planificación','Fundamentos de la Sostenibilidad','Legislación turística y ambiental','Educación Ambiental y Bienestar','Persona y Sociedad'],
  5:['Contabilidad Gerencial','Emprendimiento y herramientas para la innovación en turismo','Gestión de áreas naturales protegidas','Diseño de experiencias para el ecoturismo','English IV: Recreation, Nature & Wellbeing','Gestión en equipos para el alto desempeño'],
  6:['Formulación y evaluación de proyectos','Taller de actividades en áreas naturales V: Seguridad, SIG y orientación avanzada','Marketing y comercialización turística','Planificación y gestión de destinos turísticos','English V: Safety & Risk Management'],
  7:['Gestión estratégica sostenible','English VI: My Business Plan','Herramientas para aseguramiento de calidad y hospitalidad','Tecnología Aplicada, SIG y datos'],
  8:['Gestión de carrera y desarrollo profesional'],
};

// Administración Pública · https://cdn.uss.cl/mallas/malla-administracion-publica-uss.pdf
MALLAS_USS_EXTRA['USS-ADMINISTRACION-PUBLICA']={
  1:['Matemática para la Gestión','Teoría de la Administración','Introducción a la Gestión Pública','Tecnología para la Gestión I','Comunicación Efectiva'],
  2:['Cálculo Aplicado a la Gestión','Administración Pública','Instituciones Políticas y Administrativas','Tecnología para la Gestión II','Antropología'],
  3:['Fundamentos de Derecho','Microeconomía','Ciencia Política','Teoría de la Organización','Gestión Personal y Habilidades para la Vida'],
  4:['Estadística','Macroeconomía','Tópicos de Gestión Gubernamental','Derecho Constitucional','Ética'],
  5:['Contabilidad General','Descentralización y Desarrollo Regional','Derecho Administrativo I','Análisis Cuantitativo','Persona y Sociedad'],
  6:['Planificación Estratégica','Derecho Administrativo II','Gestión y Desarrollo Municipal','Contabilidad Gubernamental','Análisis Cualitativo'],
  7:['Alianzas Público - Privadas','Políticas Públicas','Gestión de Personas','Administración Financiera del Estado','Gestión en Equipos para el Alto Desempeño'],
  8:['Probidad y Transparencia Pública','Control de Gestión Gubernamental','Desarrollo Organizacional y Gestión del Cambio','Formulación y Evaluación de Proyectos de Inversión Pública'],
  9:['Tópicos de Innovación y Gestión Pública','Dirección Estratégica y Negociación','Gestión de Carrera y Desarrollo Profesional'],
};

// Animación Digital · https://cdn.uss.cl/mallas/malla-animacion-digital-uss.pdf
MALLAS_USS_EXTRA['USS-ANIMACION-DIGITAL']={
  1:['Taller de Animación I','Dibujo y Figura Humana','Introducción al Modelado y Animación 3D','Procesos Creativos, Inteligencia Artificial y Ciencia de Datos I','Taller de Habilidades Lógicas para la Creatividad','Antropología'],
  2:['Taller de Animación II','Dibujo y Movimiento','Fabricación Digital, Prototipado y Validación','Procesos Creativos, Inteligencia Artificial y Ciencia de Datos II','Industrias Creativas, Tecnología y Sociedad I','Ética'],
  3:['Taller de Animación III','Animación 3D','Lenguaje y Narrativa','Industrias Creativas, Tecnología y Sociedad II','Persona y Sociedad','Gestión Personal y Habilidades para la Vida'],
  4:['Taller de Animación IV','Animación y Rigging','Desarrollo de Personajes y Entornos','Storyboard y Animatic','Taller de Sustentabilidad'],
  5:['Taller de Animación Avanzado I','Propiedad Intelectual, Industrial y Patentamiento','Iluminación y Rendering','Desarrollo de Interfaces UX y UI','Taller de Innovación'],
  6:['Taller de Animación Avanzado II','Inteligencia Aumentada para el Desarrollo de Animación y Videojuegos','Mercado y Entorno','Gestión en Equipos para el Alto Desempeño'],
  7:['Taller de Animación Avanzado III','Realidad Virtual y Realidad Aumentada para Animación y Videojuegos','Economía Circular, Alcances e Implicaciones'],
  8:['Taller de Animación Avanzado IV','Tecnologías Avanzadas para Animación y Videojuegos','Metodología de Investigación'],
  9:['Taller de Proyectos Integrados','Gestión de Carrera y Desarrollo Profesional'],
};

// Arquitectura · https://cdn.uss.cl/mallas/malla-arquitectura-uss.pdf
MALLAS_USS_EXTRA['USS-ARQUITECTURA']={
  1:['Taller de Fundación I','Representación I: Expresión y Cognición Espacial','Cultura Arquitectónica I: Observación','Introducción al Comportamiento de la Forma y los Materiales','Antropología'],
  2:['Taller de Fundación II','Representación II: Expresión Arquitectónica','Cultura Arquitectónica II: Análisis','Comportamiento de la Forma y los Materiales','Taller de Sustentabilidad'],
  3:['Taller de Arquitectura I','Representación III: Diseño y Fabricación Digital','Cultura Arquitectónica III: Investigación','Materiales y Sistemas Estructurales I','Ética'],
  4:['Taller de Arquitectura II','Representación IV: Modelado de Información de Construcción (BIM)','Cultura Arquitectónica IV: Argumentación','Materiales y Sistemas Estructurales II','Sustentabilidad de la Edificación I'],
  5:['Taller de Proyecto y Construcción I','Ciudad y Territorio I: Teoría','Análisis de Estructuras I','Taller de Innovación','Persona y Sociedad'],
  6:['Taller de Proyecto y Construcción II','Ciudad y Territorio II: Paisaje','Análisis de Estructuras II','Sustentabilidad de la Edificación II'],
  7:['Taller de Proyecto y Construcción III','Ciudad y Territorio III: Urbano','Legislación y Territorio'],
  8:['Taller de Proyecto y Construcción IV','Ciudad y Territorio IV: Políticas Públicas','Gestión de Proyectos'],
  9:['Taller de Proyectos Colaborativos','Seminario de Proyecto','Tramitación de Proyectos'],
  10:['Taller de Anteproyecto Título'],
  11:['Taller de Proyecto de Título','Gestión de carrera y desarrollo profesional'],
};

// Bioquímica · https://cdn.uss.cl/mallas/malla-bioquimica-uss.pdf
MALLAS_USS_EXTRA['USS-BIOQUIMICA']={
  1:['Química General I','Biología Celular','Matemática','Introducción a la Bioquímica','Integrado de Habilidades Científicas','Antropología'],
  2:['Química General II','Biología Molecular y Genética','Cálculo Diferencial','Física','Química Orgánica'],
  3:['Bioquímica General','Química Analítica Cualicuantitativa','Química Orgánica Avanzada','Biofísica','Ética'],
  4:['Análisis Químico Instrumental','Microbiología General','Bioestadística','Fisicoquímica','Salud Poblacional'],
  5:['Fisiología Integrada','Bioestadística Avanzada','Epidemiología','Unidad de Investigación I','Persona y Sociedad'],
  6:['Bioética','Biología Celular Avanzada','Bioquímica Avanzada','Biología Molecular Avanzada','Laboratorio Integrado de Bioquímica'],
  7:['Química Fisiopatológica y Farmacológica','Inmunología','Genética Molecular','Microbiología Molecular','Bases de las Ciencias Ómicas y Bioinformáticas'],
  8:['Patología Molecular','Bioquímica Clínica','Unidad de Investigación II'],
  9:['Control de Calidad y Gestión de Laboratorio','Formulación de Proyectos','Unidad de Investigación III','Gestión de Carrera y Desarrollo Profesional'],
};

// Derecho · https://cdn.uss.cl/mallas/malla-derecho-uss.pdf
MALLAS_USS_EXTRA['USS-DERECHO']={
  1:['Introducción al Derecho','Instituciones Políticas','Historia del Derecho','Fundamentos Filosóficos del Derecho','Estrategias Para el Aprendizaje Jurídico','Antropología'],
  2:['Persona y Acto Jurídico','Derechos Fundamentales','Fundamentos de la Economía','Pensamiento Jurídico Occidental','Ética','Gestión Personal y Habilidades para la Vida'],
  3:['Bienes','Derecho Constitucional Orgánico','Derecho Individual del Trabajo','Derecho Procesal Orgánico','Argumentación y Expresión Oral'],
  4:['Teoría General de las Obligaciones','Organización y Actividad Jurídica de la Administración','Derecho Colectivo del Trabajo y de la Seguridad Social','Reglas Comunes a Todo Procedimiento','Persona y Sociedad'],
  5:['Responsabilidad Civil','Control y Responsabilidad de la Administración','Actos de Comercio','Procedimientos Declarativos','Métodos Alternativos de Resolución de Conflictos'],
  6:['Contratos','Teoría del Delito y de la Pena','Derecho Societario','Recursos y Juicio Ejecutivo','Redacción Legal'],
  7:['Derecho de Familia','Formas de Aparición del Delito','Insolvencia y Derecho Concursal','Procedimientos Especiales','Ética y Responsabilidad Profesional'],
  8:['Derecho Sucesorio','Derecho Penal Especial','Destrezas de Litigación Oral','Derecho Procesal Penal','Clínica Jurídica I'],
  9:['Seminario de Investigación','Derecho Tributario','Clínica Jurídica II'],
  10:['Seminario de Integración Jurídica','Actividad de Licenciatura','Gestión de carrera y desarrollo profesional'],
};

// Enfermería · https://cdn.uss.cl/mallas/malla-enfermeria-uss.pdf
MALLAS_USS_EXTRA['USS-ENFERMERIA']={
  1:['Morfología Básica','Química General y Orgánica','Biología Celular','Bases de la Enfermería y su Rol en el Liderazgo','Psicología Evolutiva','Antropología'],
  2:['Integrado Fisiología- Fisiopatología I','Bioquímica General','Microbiología General','Salud Digital','Salud Intercultural','Calidad, Seguridad y Prevención de Infecciones Asociadas a la Atención en Salud (IAAS)'],
  3:['Integrado Fisiología- Fisiopatología II','Farmacología General','Salud Poblacional','Enfermería en el Curso de Vida','Educación para la Salud','Comunicación Interdisciplinar'],
  4:['Administración para la Gestión del Cuidado','Gestión del Cuidado del Adulto I','Bases de Práctica Basada en Evidencia','Ética'],
  5:['Epidemiología','Bioestadística y Salud','Gestión de Proyectos en Salud','Gestión del Cuidado del Adulto II','Medio Ambiente, Salud y Enfermería','Persona y Sociedad'],
  6:['Metodología de la Investigación','Liderazgo y Toma de Decisiones en Salud','Gestión del Cuidado en la Persona Mayor','Enfermería en Salud Mental y Psiquiatría'],
  7:['Bioética','Gerencia y Gobernanza para la Gestión en Salud','Gestión del Cuidado en la Niñez y Adolescencia','Enfermería en Salud Familiar y Comunitaria','Proyecto de Investigación'],
  8:['Liderazgo para la Gestión del Cambio en Equipos de Salud','Enfermería en Oncología y Cuidados Paliativos','Enfermería de Urgencia','Práctica Basada en la Evidencia'],
  9:['Internado Clínico Asistencial','Gestión de Carrera y Desarrollo Profesional'],
  10:['Internado en Salud Familiar y Comunitaria','Internado en Gestión en Salud'],
};

// Fonoaudiología · https://cdn.uss.cl/mallas/malla-fonoaudiologia-uss.pdf
MALLAS_USS_EXTRA['USS-FONOAUDIOLOGIA']={
  1:['Bases de la Comunicación Humana','Fonoaudiología e Identidad Profesional','Psicología Aplicada a la Salud','Habilidades Comunicativas','Antropología'],
  2:['Biología Celular','Morfología Aplicada a Fonoaudiología','Fonética, Fonología y Morfosintaxis','Fonoaudiología en Salud, Educación y Comunidad','Desarrollo Psicológico y Social en el Curso de la Vida','Ética'],
  3:['Integrado Fisiología- Fisiopatología I','Neurociencias y Neurodesarrollo','Salud Digital','Semántica y Pragmática','Acústica para la Voz, el Habla y la Audición','Persona y Sociedad'],
  4:['Salud Poblacional','Psicolingüística','Bases del Diagnóstico e Intervención Comunitaria','Fonoestomatología','Fonoaudiología y Práctica Basada en la Evidencia'],
  5:['Epidemiología','Neurología y Neurolingüística','Producción Vocal y Eufonía','Audiología y Equilibrio I'],
  6:['Bioética','Alteraciones del Neurodesarrollo','Envejecimiento y Fonoaudiología','Motricidad Orofacial y Alimentación','Alteraciones de la Voz','Audiología y Equilibrio II'],
  7:['Metodología de la Investigación','Abordaje de la Comunicación Infantojuvenil','Comunicación y Deglución en el Adulto y la Persona Mayor','Intervención Miofuncional Orofacial','Intervención Vocal','Rehabilitación Auditiva y del Equilibrio'],
  8:['Fonoaudiología en la Comunidad Educativa','Abordaje Fonoaudiológico en el Adulto y la Persona Mayor','Proyectos en Ciencias de la Fonoaudiología','Gestión de Carrera y Desarrollo Profesional'],
  9:['Práctica Profesional en Educación y Comunidad','Práctica Profesional en Áreas de Especialidad'],
  10:['Práctica Profesional Infantojuvenil','Práctica Profesional en el Adulto y Persona Mayor'],
};

// Geología · https://cdn.uss.cl/mallas/malla-geologia-uss.pdf
MALLAS_USS_EXTRA['USS-GEOLOGIA']={
  1:['Álgebra','Introducción al Cálculo','Taller de Aptitudes Lógicas y Matemáticas','Introducción a la Geología','Taller de Programación I'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Química General','Cartografía Geológica y Sistemas de Información Geográfica','Taller de Programación II','Antropología'],
  3:['Física','Cristalografía y Mineralogía','Estratigrafía y Geología Histórica','Taller de Tecnologías Digitales','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Taller de Sustentabilidad','Modelación Matemática en Geociencias','Termodinámica Aplicada a la Geología','Análisis de Datos Geológicos','Geología Estructural'],
  5:['Geoquímica','Geomorfología','Caracterización de Minerales','Geofísica','Taller de Innovación','Persona y Sociedad'],
  6:['Petrología Ígnea','Hidrogeología','Paleontología','Taller de Emprendimiento','Gestión en Equipos para el Alto Desempeño'],
  7:['Petrología Metamórfica','Petrología Sedimentaria','Metalogénesis','Geología de Campo I'],
  8:['Formulación y Evaluación de Proyectos','Ingeniería Geológica y Geotecnia','Gestión Sostenible en Geología'],
  9:['Exploración Geológica y Geología de Minas','Geología de Campo II','Gestión del riesgo Geológico'],
  10:['Geología Andina y Geopatrimonio','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Civil · https://cdn.uss.cl/mallas/malla-ingenieria-civil-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-CIVIL']={
  1:['Introducción al Cálculo','Álgebra','Taller de Aptitudes Lógicas y Matemáticas','Taller de Programación I','Introducción a la Ingeniería Civil'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Química General','Taller de Programación II','Antropología'],
  3:['Cálculo Multivariable','Física','Taller de Tecnologías Digitales','Ciencia de Materiales de Construcción','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Ecuaciones Diferenciales','Electricidad y Magnetismo','Probabilidades y Estadísticas','Taller de Sustentabilidad','Estática'],
  5:['Fenómenos de Transporte','Mecánica de Sólidos','Métodos Numéricos','Taller de Innovación','Gestión de Operaciones en la Construcción','Persona y Sociedad'],
  6:['Análisis de Estructuras','Mecánica de Suelos','Mecánica de Fluidos','Taller de Emprendimiento','Gestión en Equipos para el Alto Desempeño'],
  7:['Estructuras Metálicas','Hormigón Armado','Análisis Sísmico','Hidráulica','Administración de Proyectos'],
  8:['Ingeniería Ambiental','Tópicos Avanzados de la Construcción','Fundaciones Superficiales y Sistemas de Contención','Formulación y Evaluación de Proyectos'],
  9:['Diseño de Caminos y Pavimentos','Análisis y Estimación de Costos','Hidrología'],
  10:['Planificación y Control de la Construcción','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Civil Eléctrica · https://cdn.uss.cl/mallas/malla-ingenieria-civil-electrica-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Álgebra','Introducción al Cálculo','Taller de Aptitudes Lógicas y Matemáticas','Taller de Programación I','Introducción a la Ingeniería Civil Eléctrica'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Química General','Taller de Programación II','Antropología'],
  3:['Cálculo Multivariable','Física','Taller de Programación III','Taller de Tecnologías Digitales','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Probabilidades y Estadística','Ecuaciones Diferenciales','Electricidad y Magnetismo','Taller de Sustentabilidad','Fundamentos de Circuitos Eléctricos','Persona y Sociedad'],
  5:['Fenómenos de Transporte','Taller de Innovación','Ingeniería Electromagnética','Señales y Sistemas','Circuitos Eléctricos Avanzados'],
  6:['Taller de Emprendimiento','Máquinas Eléctricas','Teoría del Control','Sistemas Digitales y Analógicos','Gestión en Equipos para el Alto Desempeño'],
  7:['Electrónica de Potencia','Energía para el Desarrollo Sostenible','Control Digital','Modelación de Sistemas Eléctricos de Potencia','Sistemas de Almacenamiento'],
  8:['Accionamientos Eléctricos','Regulación y Mercado Eléctrico','Sistemas Eléctricos de Potencia Avanzado','Formulación y Evaluación de Proyectos'],
  9:['Laboratorio de Aplicaciones y Accionamientos Eléctricos','Microredes y Redes Inteligentes'],
  10:['Proyectos Eléctricos','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Civil en Minas · https://cdn.uss.cl/mallas/malla-ingenieria-civil-minas-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-CIVIL-EN-MINAS']={
  1:['Introducción al Cálculo','Álgebra','Taller de Aptitudes Lógicas y Matemáticas','Taller de Programación I','Introducción a la Industria Minera y sus Recursos'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Química General','Taller de Programación II','Antropología'],
  3:['Cálculo Multivariable','Física','Geología General','Taller de Tecnologías Digitales','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Ecuaciones Diferenciales','Probabilidades y Estadísticas','Fenómenos de Transporte','Topografía y Sistemas de Información Geográfica','Taller de Sustentabilidad'],
  5:['Optimización','Ciencia y Resistencia de Materiales','Fisicoquímica','Taller de Innovación','Gestión del Riesgo y Legislación Minera','Persona y Sociedad'],
  6:['Taller de Emprendimiento','Geología Estructural y Económica','Carguío, Transporte y Manejo de Materiales','Procesamiento de Minerales','Gestión en Equipos para el Alto Desempeño'],
  7:['Geotecnia Minera y Mecánica de Rocas','Metalurgia Extractiva','Minería de Recursos No Metálicos','Perforación y Tronadura','Data Mining y Modelación de Procesos Mineros'],
  8:['Formulación y Evaluación de Proyectos','Métodos de Explotación de Yacimientos','Taller de Automatización y Simulación de Procesos Mineros','Gestión Sostenible en Minería'],
  9:['Geoestadística y Evaluación de Yacimientos','Minería a Cielo Abierto','Servicios de Minería Subterránea'],
  10:['Gestión de Proyectos y Contratos en Minería','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Civil Industrial · https://cdn.uss.cl/mallas/malla-ingenieria-civil-industrial-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Introducción al Cálculo','Álgebra','Taller de Aptitudes Lógicas y Matemáticas','Taller de Programación I','Introducción a la Ingeniería Industrial'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Química General','Taller de Programación II','Antropología'],
  3:['Cálculo Multivariable','Física','Bases de Datos','Taller de Tecnologías Digitales','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Ecuaciones Diferenciales','Electricidad y Magnetismo','Probabilidades y Estadísticas','Taller de Sustentabilidad','Economía'],
  5:['Estadística Avanzada','Fenómenos de Transporte','Taller de Innovación','Contabilidad y Costos','Optimización','Persona y Sociedad'],
  6:['Optimización Aplicada','Modelos Estocásticos','Gestión Estratégica','Taller de Emprendimiento','Gestión en Equipos para el Alto Desempeño'],
  7:['Taller de Simulación','Analítica y Ciencia de Datos','Taller ERP','Marketing Analytics','Finanzas'],
  8:['Gestión de Operaciones','Inteligencia de Negocios','Formulación y Evaluación de Proyectos','Gestión para el Desarrollo Sostenible'],
  9:['Gestión Logística','Gestión de la Calidad'],
  10:['Gestión de Talento Humano','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Civil Informática · https://cdn.uss.cl/mallas/malla-ingenieria-civil-informatica-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Introducción al Cálculo','Álgebra','Taller de Aptitudes Lógicas y Matemáticas','Taller de Programación I','Introducción a la Ingeniería Informática'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Química General','Taller de Programación II','Antropología'],
  3:['Cálculo Multivariable','Física','Taller de Tecnologías Digitales','Paradigmas de Programación','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Ecuaciones Diferenciales','Electricidad y Magnetismo','Probabilidades y Estadísticas','Matemática Discreta','Taller de Sustentabilidad'],
  5:['Estadística Avanzada','Optimización','Algoritmos y Estructura de Datos','Taller de Innovación','Infraestructura TI','Persona y Sociedad'],
  6:['Taller de Emprendimiento','Sistemas Operativos','Bases de Datos','Introducción a la Ciencia de Datos','Gestión en Equipos para el Alto Desempeño'],
  7:['Inteligencia Artificial','Big Data','Aplicaciones y Tecnologías de la Web','Programación Avanzada'],
  8:['Taller de Interfaces y Diseño de Software','Ingeniería de Software y Aseguramiento de la Calidad','Formulación y Evaluación de Proyectos','Gestión para el Desarrollo Sostenible'],
  9:['Ciberseguridad','Taller de Integración de Software','Gestión de Proyectos TI'],
  10:['Transformación Digital y Gobierno TI','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Civil Mecánica · https://cdn.uss.cl/mallas/malla-ingenieria-civil-mecanica-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-CIVIL-MECANICA']={
  1:['Álgebra','Introducción al Cálculo','Taller de Aptitudes Lógicas y Matemáticas','Taller de Programación I','Introducción a la Ingeniería Civil Mecánica'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Química General','Taller de Programación II','Antropología'],
  3:['Cálculo Multivariable','Física','Taller de Tecnologías Digitales','Dibujo Asistido por Computador','Ética','Gestión Personal y Habilidades para la Vida'],
  4:['Probabilidades y Estadística','Ecuaciones Diferenciales','Electricidad y Magnetismo','Taller de Sustentabilidad','Estática'],
  5:['Fenómenos de Transporte','Taller de Innovación','Ciencia y Resistencia de Materiales','Instrumentación y Adquisición de Datos para Sistemas Mecánicos','Mecánica de Sólidos','Persona y Sociedad'],
  6:['Mecánica de Fluidos','Taller de Emprendimiento','Diseño Mecánico','Dinámica de Sistemas Mecánicos','Gestión en Equipos para el Alto Desempeño'],
  7:['Taller de Monitoreo en Línea e Instrumentación para Procesos','Análisis Estructural y Método de Elementos Finitos','Máquinas Térmicas y Sistemas Energéticos','Gestión de Activos, Mantenimiento y Confiabilidad','Seguridad Industrial y Gestión del Riesgo'],
  8:['Automatización y Control de Sistemas Mecánicos','Formulación y Evaluación de Proyectos','Instrumentación y Sensores Industriales','Analítica de Datos Industriales y Gemelos Digitales'],
  9:['Laboratorio Integrado de Validación y Confiabilidad','Gestión de Operaciones y Calidad en Sistemas Industriales'],
  10:['Sistemas Ciberfísicos e Internet Industrial de las Cosas','Gestión de Carrera y Desarrollo Profesional'],
};

// Ingeniería Comercial · https://cdn.uss.cl/mallas/malla-ingenieria-comercial-uss.pdf
MALLAS_USS_EXTRA['USS-INGENIERIA-COMERCIAL']={
  1:['Fundamentos de Economía','Matemática para la Gestión','Sostenibilidad Empresarial','Tecnología para los Negocios I','Antropología'],
  2:['Álgebra','Fundamentos de Marketing','Fundamentos de Contabilidad','Tecnología para los Negocios II','Gestión Estratégica'],
  3:['Microeconomía I','Cálculo Aplicado a la Gestión','Marketing Digital','Contabilidad Gerencial','Business Analytics','Ética'],
  4:['Macroeconomía','Probabilidades y Estadísticas','Mercado Laboral y Gestión de Personas','Finanzas','Gestión Personal y Habilidades para la Vida'],
  5:['Microeconomía II','Estadística Avanzada','Finanzas Gerenciales','Big Data y Analytics','Inteligencia de Mercado','Persona y Sociedad'],
  6:['Política Macroeconómica','Taller de Liderazgo y Trabajo en Equipo','Econometría','Gerencia Estratégica y Sostenibilidad','Legislación para el Emprendimiento'],
  7:['Taller de Innovación','Alianzas Público- Privadas','Data Science','Formulación y Evaluación de Proyectos','Gestión en Equipos para el Alto Desempeño'],
  8:['Taller de Emprendimiento','Desarrollo Organizacional y Gestión del Cambio','Compliance y Ética para los Negocios','Taller de ERP'],
  9:['Plan de Negocios','Transformación Digital','Gestión de Carrera y Desarrollo Profesional'],
};

// Kinesiología · https://cdn.uss.cl/mallas/malla-kinesiologia-uss.pdf
MALLAS_USS_EXTRA['USS-KINESIOLOGIA']={
  1:['Morfología Básica','Biología Celular','Matemática Básica','Fundamentos del Movimiento Humano','Orientación a la Kinesiología','Antropología'],
  2:['Morfología Aplicada al Movimiento Humano','Integrado Fisiología - Fisiopatología I','Física Kinesiológica','Psicología Aplicada a la Salud','Bioenergética y Metabolismo'],
  3:['Salud Digital','Integrado Fisiología - Fisiopatología II','Análisis del Movimiento Humano I','Innovación y Tecnología en Salud','Motricidad Humana','Ética'],
  4:['Salud Poblacional','Análisis del Movimiento Humano II','Primeros Auxilios y Atención Prehospitalaria','Fisiología del Ejercicio Aplicada al Rendimiento Humano','Persona y Sociedad'],
  5:['Epidemiología','Deficiencias y Disfunciones Kinesiológicas','Recursos Clínicos para la Kinesiología','Fisiología Clínica y Prescripción del Ejercicio','Gerontología','Gestión en Equipos para el Alto Desempeño'],
  6:['Metodología de la Investigación','Intervención Kinesiológica Neurológica I','Intervención Kinesiológica Musculoesquelética I','Intervención Kinesiológica Cardiorrespiratoria I','Gestión en Salud, Emprendimiento e Innovación'],
  7:['Bioética','Intervención Kinesiológica Neurológica II','Intervención Kinesiológica Musculoesquelética II','Intervención Kinesiológica Cardiorrespiratoria II','Investigación en Ciencias del Movimiento'],
  8:['Integrado de Kinesiología','Kinesiología Deportiva','Proyecto en Ciencias del Movimiento','Gestión de Carrera y Desarrollo Profesional'],
  9:['Práctica Profesional Musculoesquelética','Práctica Profesional Cardiorrespiratoria'],
  10:['Práctica Profesional Neurológica','Práctica Profesional Atención Primaria u Hospitalaria'],
};

// Licenciatura en Arte y Conservación del Patrimonio · https://cdn.uss.cl/mallas/malla-licenciatura-arte-y-conservacion-uss.pdf
MALLAS_USS_EXTRA['USS-LICENCIATURA-EN-ARTE-Y-CONSERVACION-DEL-PATRIMONIO']={
  1:['Representación I: Expresión y Cognición Espacial','Cultura Arquitectónica I: Observación','Introducción al Comportamiento de la Forma y los Materiales','Fundamentos de la Conservación Patrimonial: Teoría y Ciencias de la Conservación','Antropología'],
  2:['Representación II: Expresión Arquitectónica','Cultura Arquitectónica II: Análisis','Comportamiento de la Forma y los Materiales','Taller de Conservación Patrimonial: Manejo de Colecciones','Ética'],
  3:['Representación III: Diseño y Fabricación Digital','Cultura Arquitectónica III: Investigación','Taller de Conservación Patrimonial: Materiales Inorgánicos','Taller de Fundamentos Artísticos','Persona y Sociedad'],
  4:['Taller de Conservación Patrimonial: Materiales Orgánicos','Arte Antiguo','Laboratorio de Patrimonio Cultural','Taller de Representación Gráfica'],
  5:['Taller de Conservación Patrimonial: Objetos Policromados','Arte Medieval','Laboratorio de Entorno Documental','Taller de Representación Plástica','Gestión Cultural','Gestión Personal y Habilidades para la Vida'],
  6:['Taller de Archivos Patrimoniales','Arte Americano','Laboratorio de Ciudad y Patrimonio Construido','Taller de Fotografía y Medios Audiovisuales','Economía Creativa'],
  7:['Patrimonio y Nuevas Tecnologías','Arte Moderno','Laboratorio de Levantamientos Críticos','Taller de Museos y Mediación','Instituciones Culturales','Gestión en equipos para el alto desempeño'],
  8:['Fomento Patrimonial','Arte Contemporáneo','Seminario de Investigación Patrimonial','Taller de Grado','Gestión de Carrera y Desarrollo Profesional'],
};

// Licenciatura en Ciencias de la Actividad Física · https://cdn.uss.cl/mallas/malla-licenciatura-ciencias-de-la-actividad-fisica-uss.pdf
MALLAS_USS_EXTRA['USS-LICENCIATURA-EN-CIENCIAS-DE-LA-ACTIVIDAD-FISICA']={
  1:['Biología Celular','Condición Física y Salud','Manifestaciones de la Motricidad','Introducción a las Ciencias de la Actividad Física','Antropología'],
  2:['Morfología Básica','Fisiología Humana','Teoría del Entrenamiento y de la Actividad Física','Principios Didácticos de la Actividad Física y la Salud','Actividad Física y Deportes Individuales','Epidemiología de la Actividad Física'],
  3:['Programación y Evaluación de la Actividad Física','Actividad Física y Deportes Colectivos','Psicología de la Actividad Física y del Deporte','Biomecánica del Movimiento','Fisiología del Ejercicio','Ética'],
  4:['Actividad Física y Deportes de Combate','Nutrición para la Actividad Física y el Deporte','Fisiología Clínica del Ejercicio','Lesiones Deportivas y Primeros Auxilios','Gestión Personal y Habilidades para la Vida'],
  5:['Bioestadística y Salud','Bases y Principios del Entrenamiento de la Fuerza, Velocidad y Resistencia','Actividad Física en el Medio Acuático','Actividades Motrices en Ambientes Naturales','Políticas Públicas en Actividad Física','Persona y Sociedad'],
  6:['Metodología de la Investigación','Deporte Adaptado','Diseño de Proyectos de Investigación en Vinculación con el Medio','Gestión de Carrera y Desarrollo Profesional'],
  7:['Implementación de Proyecto Investigativo en Actividad Física y Salud','Tecnologías para la Actividad Física y Salud','Actividad Física en la Infancia y Adolescencia','Actividad Física y Enfermedades Crónicas','Actividad Física y Envejecimiento Activo'],
  8:['Seminario de Especialidad en Actividad Física y Salud','Actividad Física y Salud en Discapacidad','Evaluación Física y Readaptación Funcional en Salud'],
};

// Medicina · https://cdn.uss.cl/mallas/malla-medicina-uss.pdf
// Leída a mano el 2026-12-21, columna por columna bajo «SEMESTRE n»: la maqueta
// va por años y ciclos y el lector automático no la calzó. Fuera los cuatro
// «Electivo de Formación Integral», las barras de grado y título, los rótulos
// de ciclo y la nota del semestre alterno. «Internado Electivo I/II» quedan
// (casilleros de internado; decisión abierta en docs/mallas-uss.md).
MALLAS_USS_EXTRA['USS-MEDICINA']={
  1:['Biología Celular','Química General y Orgánica','Bases Físico - Matemáticas de la Medicina','Bases y Fundamentos de la Medicina','Integración ABP I','Estrategias para el Aprendizaje'],
  2:['Biología Molecular y Genética','Bioquímica General','Soporte Básico Vital, Primeros Auxilios y Principios de Enfermería','Historia de la Medicina Universal y Chilena','Morfología Integrada y Orientada a la Práctica Médica I','Integración ABP II','Antropología'],
  3:['Bioestadística y Principios de Medicina Basada en la Evidencia','Microbiología Médica','Fisiología Médica','Psicología Aplicada a la Medicina General y al Médico','Morfología Integrada y Orientada a la Práctica Médica II','Ética'],
  4:['Fisiopatología Médica','Salud Poblacional','Morfología Integrada y Orientada a la Práctica Médica III','Razonamiento Médico - Clínico I'],
  5:['Semiología I','Patología Médica','Epidemiología','Bioética'],
  6:['Semiología II','Farmacología General','Metodología de la Investigación','Salud Digital','Razonamiento Médico - Clínico II'],
  7:['Medicina Interna I','Cirugía I','Psiquiatría I','Salud Pueblos Originarios y Migrantes'],
  8:['Medicina Interna II','Cirugía II','Psiquiatría II','Medicina Legal, Responsabilidad Médica y Obligaciones Profesionales'],
  9:['Pediatría I','Ginecología-Obstetricia I','Especialidades I','Medicina Familiar y Comunitaria','Cuidados Paliativos y del Fin de la Vida','Salud Poblacional Aplicada a la Medicina'],
  10:['Pediatría II','Ginecología-Obstetricia II','Especialidades II','Medicina de Urgencia y Trauma','Razonamiento Médico - Clínico III'],
  11:['Internado de Medicina Interna','Internado de Pediatría'],
  12:['Internado de Salud Mental','Internado de Medicina Familiar','Internado Electivo I'],
  13:['Internado de Especialidades de la Medicina Interna','Internado de Cirugía y Urología','Internado Electivo II'],
  14:['Internado de Ginecología y Obstetricia','Internado de Medicina de Urgencia y Traumatología','Razonamiento Médico - Clínico IV'],
};

// Medicina Veterinaria · https://cdn.uss.cl/mallas/malla-medicina-veterinaria-uss.pdf
MALLAS_USS_EXTRA['USS-MEDICINA-VETERINARIA']={
  1:['Biología Celular','Química General y Orgánica','Introducción a la Medicina Veterinaria','Conservación de la Vida Silvestre','Zoología Veterinaria','Antropología'],
  2:['Física Médica','Una Salud','Embrio-Histología Veterinaria','Bioquímica Veterinaria','Anatomía Veterinaria General','Ética'],
  3:['Inmunología Veterinaria','Fisiología Veterinaria','Anatomía Veterinaria Comparada','Microbiología y Virología','Reproducción y Mejoramiento Genético','Gestión Personal y Habilidades para la Vida'],
  4:['Ecología y Evolución Animal','Fisiopatología Veterinaria','Enfermedades Infecciosas','Enfermedades Parasitarias','Gineco-Obstetricia y Andrología Veterinaria'],
  5:['Patología General','Farmacología Veterinaria','Nutrición y Alimentación Animal','Metodología de la Investigación y Estadística','Emprendimiento y Formación en Negocios','Persona y Sociedad'],
  6:['Patología Especial de Sistemas','Exploración Clínica','Bienestar Animal','Patología Clínica'],
  7:['Ganadería de Rumiantes','Producción de Monogástricos','Acuicultura','Cirugía General','Medicina Interna'],
  8:['Diagnóstico por Imágenes','Fundamentos de la Ciencia de Datos','Cirugía Especial','Salud Pública y Epidemiología','Práctica Intermedia'],
  9:['Clínica de Animales Mayores','Clínica de Animales Menores','Inocuidad de los Alimentos','Clínica de Animales Silvestres y Exóticos','Internado Integrador'],
  10:['Gestión de Carrera y Desarrollo Profesional'],
};

// Nutrición y Dietética · https://cdn.uss.cl/mallas/malla-nutricion-dietetica-uss.pdf
MALLAS_USS_EXTRA['USS-NUTRICION-Y-DIETETICA']={
  1:['Biología Celular','Morfología Aplicada a la Nutrición','Química General y Orgánica','Introducción a la Nutrición y la Dietética','Ciencia de los Alimentos I','Antropología'],
  2:['Bioquímica General','Salud Digital','Evaluación del Estado Nutricional del Adulto y Persona Mayor','Ciencia de los Alimentos II','Ética'],
  3:['Integrado Fisiología- Fisiopatología- Farmacología I','Bioestadística y Salud','Evaluación del Estado Nutricional Materno Infantil','Nutrición, Metabolismo y Salud','Planificación Alimentaria','Persona y Sociedad'],
  4:['Integrado Fisiología- Fisiopatología- Farmacología II','Salud Poblacional','Nutrición en el Ciclo Vital','Microbiología y Parasitología de los Alimentos','Salud Basada en la Evidencia'],
  5:['Epidemiología','Gestión de la Calidad e Inocuidad Alimentaria','Intervención Educativa en Alimentación y Nutrición','Dietoterapia del Adulto y Persona Mayor I','Herramientas Digitales de Intervención en Nutrición'],
  6:['Bioética','Bromatología, Tecnología e Innovación Alimentaria','Nutrición Deportiva','Dietoterapia del Adulto y Persona Mayor II','Desarrollo Social y Comunitario en Salud'],
  7:['Metodología de la Investigación','Gestión Organizacional en Industria Alimentaria','Seguridad Alimentaria y Sostenibilidad','Dietoterapia Materno Infantil I','Gestión en Equipos para el Alto Desempeño'],
  8:['Gestión en Servicios de Alimentación','Formulación de Proyectos con Enfoque en Vinculación con el Medio','Dietoterapia Materno Infantil II','Intervención Nutricional en Salud Comunitaria','Proyecto de Investigación Interdisciplinaria'],
  9:['Internado en Gestión Alimentaria','Internado en Nutrición Clínica','Gestión de Carrera y Desarrollo Profesional'],
  10:['Internado en Contexto Innovado','Internado en Nutrición Comunitaria'],
};

// Obstetricia · https://cdn.uss.cl/mallas/malla-obstetricia-uss.pdf
MALLAS_USS_EXTRA['USS-OBSTETRICIA']={
  1:['Biología Celular','Morfología Básica','Química General y Orgánica','Fundamentos de la Matronería','Salud Mental en el Curso de la Vida','Antropología'],
  2:['Integrado de Fisiología - Fisiopatología I','Histoembriología','Bioquímica General','Salud Digital','Anatomía Aplicada a la Gineco - Obstetricia','Educación, Salud y Medio Ambiente'],
  3:['Integrado de Fisiología - Fisiopatología II','Embriología y Genética','Microbiología Médica','Bioestadística y Salud','Proceso de Atención en Matronería'],
  4:['Farmacología General','Salud Poblacional','Fisiología Ginecológica y Sexual en el Curso de la Vida','Fisiología Obstétrica y Neonatal','Ética'],
  5:['Epidemiología','Proceso de Atención en Matronería Médico Quirúrgico','Patología Obstétrica y Neonatal','Patología Ginecológica en el Curso de la Vida','Persona y Sociedad'],
  6:['Metodología de la Investigación','Salud Familiar y Comunitaria','Gestión y Calidad en Salud','Consejería en Salud Sexual y Reproductiva','Salud Reproductiva y Gerontológica'],
  7:['Bioética','Matronería en Atención Primaria','Integrado Perinatal y Ginecológico','Medicina Legal y Matronería','Salud Basada en la Evidencia'],
  8:['Gestión Clínica y Atención Comunitaria','Gestión Clínica Obstétrica y Neonatal','Gestión Clínica Perinatal y Ginecológica','Proyecto de Investigación Interdisciplinaria'],
  9:['Internado de Especialidades en Matronería','Internado de Salud Familiar y Comunitaria','Gestión de Carrera y Desarrollo Profesional'],
  10:['Internado Intrahospitalario'],
};

// Odontología · https://cdn.uss.cl/mallas/malla-odontologia-uss.pdf
// Leída a mano el 2026-12-20, columna por columna: la maqueta va por años y
// ciclos y el lector automático no la calzó. Fuera los Electivos (Formación
// Integral y Formación Continua) y los dos «Hito evaluativo integrativo».
MALLAS_USS_EXTRA['USS-ODONTOLOGIA']={
  1:['Biología Celular','Química General y Orgánica','Morfología Básica','Matemática Básica','Introducción a la Odontología','Antropología'],
  2:['Biología Molecular y Genética','Bioquímica General','Histoembriología','Morfología Aplicada a la Odontología','Promoción y Prevención en Salud','Ética'],
  3:['Microbiología General','Fisiología Humana','Salud Digital','Preclínico y Materiales Dentales I','Histología Oral','Gestión Personal y Habilidades para la Vida'],
  4:['Patología General','Preclínico y Materiales Dentales II','Simulación Clínica Integral I','Cariología y Microbiología Oral','Fisiología Oral'],
  5:['Salud Poblacional','Preclínico y Rehabilitación Oral I','Simulación Clínica Integral II','Inicio a la Clínica Integral I','Patología Oral e Imagenología I','Persona y Sociedad'],
  6:['Farmacología General','Preclínico y Rehabilitación Oral II','Simulación Clínica Integral III','Inicio a la Clínica Integral II','Patología Oral e Imagenología II','Introducción a la Clínica'],
  7:['Bioestadística y Salud','Operatoria y Rehabilitación Oral I','Estomatología I','Clínica Integrada del Adulto I','Clínica Integrada del Niño y Adolescente I'],
  8:['Epidemiología','Operatoria y Rehabilitación Oral II','Estomatología II','Clínica Integrada del Adulto II','Clínica Integrada del Niño y Adolescente II','Gestión en Equipos para el Alto Desempeño'],
  9:['Bioética','Integración Clínica Odontológica I','Clínica Integrada del Adulto y Gerodontología I','Clínica Integrada del Niño y Adolescente III'],
  10:['Metodología de la Investigación','Integración Clínica Odontológica II','Clínica Integrada del Adulto y Gerodontología II','Clínica Integrada del Niño y Adolescente IV'],
  11:['Proyecto de Investigación Aplicada','Proyecto de Salud Comunitaria','Gestión de Carrera y Desarrollo Profesional'],
  12:['Internado Clínico Asistencial'],
};

// Pedagogía en Educación Básica · https://cdn.uss.cl/mallas/malla-educacion-basica-uss.pdf
MALLAS_USS_EXTRA['USS-PEDAGOGIA-EN-EDUCACION-BASICA']={
  1:['Bases para la Enseñanza de la Historia, Geografía y Ciencias Sociales','Bases para la Enseñanza de las Ciencias Naturales','Bases para la Enseñanza de la Matemática','Bases para la Enseñanza del Lenguaje','Autoconocimiento para liderar procesos educativos','Ciencia del aprendizaje'],
  2:['Taller de Identidad Docente','Estrategias didácticas para la enseñanza de la Matemática I','Estrategias didácticas para la enseñanza del Lenguaje I','Educación para aulas heterogéneas','Desarrollo socioemocional','Antropología'],
  3:['Práctica inicial en Educación Básica','Contexto educativo en Educación Básica','Estrategias didácticas para la enseñanza del Lenguaje II','Planificación para el aprendizaje','Liderazgo para la gestión de aula','Ética'],
  4:['Práctica I: 1° y 2° básico','Estrategias didácticas para la enseñanza de la Matemática II','Estrategias de transición educativa','Evaluación y retroalimentación para el Aprendizaje','Persona y Sociedad','Gestión Personal y Habilidades para la Vida'],
  5:['Práctica II: 3° y 4° básico','Estrategias didácticas para la enseñanza del Lenguaje III','Estrategias didácticas para la enseñanza de las Ciencias Naturales I','Estrategias didácticas para la enseñanza de la Historia, Geografía y Ciencias Sociales I','Convivencia escolar y comunidad educativa','Participación e involucramiento de los estudiantes'],
  6:['Práctica III: 5° y 6° básico','Estrategias didácticas para la enseñanza de la Matemática III','Estrategias didácticas para la enseñanza de las Ciencias Naturales II','Estrategias didácticas para la enseñanza de la Historia, Geografía y Ciencias Sociales II','Gestión en Equipos para el Alto Desempeño'],
  7:['1° Práctica mención Lenguaje y Comunicación','Didáctica: lectura y escritura','Mediación Lectora','Pensamiento de calidad','Metodología de la Investigación en Educación'],
  8:['2° Práctica mención Lenguaje y Comunicación','Didáctica: Comprensión y Producción de Textos Literarios','Estrategias para Fomentar las Habilidades Investigativas en Estudiantes de Ed. Básica','Taller de Grado','Prácticas pedagógicas para la diversidad cultural'],
  9:['Afianzamiento de saberes profesionales I','Gestión de carrera y desarrollo profesional'],
  10:['Afianzamiento de saberes profesionales II'],
};

// Pedagogía en Educación Diferencial · https://cdn.uss.cl/mallas/malla-educacion-diferencial-uss.pdf
MALLAS_USS_EXTRA['USS-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL']={
  1:['Fundamentos de la Accesibilidad e Inclusión Social','Neurobiología para la Educación especial','Lectura y Escritura Académica','Psicolingüística','Ciencia del aprendizaje','Autoconocimiento para liderar procesos educativos'],
  2:['Evaluación Psicopedagógica desde el Modelo Multidimensional','Desarrollo Comunicativo','Taller de Habilidades Matemáticas','Desarrollo socioemocional','Taller de Identidad Docente','Antropología'],
  3:['Diversificación de la Enseñanza','Intervención del Lenguaje y Habla','Planificación para el aprendizaje','Aproximación al aula: Escuela Especial','Liderazgo para la gestión de aula','Ética'],
  4:['Intervención Psicopedagógica de los Trastornos del Neurodesarrollo','Accesibilidad Curricular para la Enseñanza de Educación Inicial','Atención temprana','Evaluación y retroalimentación para el aprendizaje','Aproximación al aula: Educación Inicial','Gestión Personal y Habilidades para la Vida'],
  5:['Evaluación Psicopedagógica de los Aprendizajes Instrumentales','Accesibilidad Curricular para la Enseñanza de Educación Básica','Neurociencias Cognitivas','Convivencia escolar y comunidad educativa','Práctica de Intervención Focalizada: Programa de Integración Escolar en Educación Básica','Persona y Sociedad'],
  6:['Intervención Psicopedagógica para las Necesidades Educativas Especiales Transitorias','Lengua de Señas y Braille','Motivación y autorregulación','Práctica de Intervención Focalizada: Programa de Integración Escolar','Gestión en Equipos para el Alto Desempeño'],
  7:['Tecnologías para la enseñanza','Accesibilidad Curricular para la Enseñanza de Educación Media','Transición a la Vida Adulta','Metodología de la Investigación en Educación','Práctica de Intervención Focalizada: Programa de Integración Escolar en Educación Media'],
  8:['Intervención Psicopedagógica en Discapacidad Sensorial y Múltiple','Actividad Física Inclusiva','Psicología de la Adultez','Taller de Grado','Práctica de Intervención Focalizada en Escuela Especial'],
  9:['Accesibilidad Curricular y Andragogia','Inclusión Laboral','Gestión de carrera y desarrollo profesional'],
  10:['Afianzamiento de saberes profesionales'],
};

// Pedagogía en Inglés · https://cdn.uss.cl/mallas/malla-educacion-ingles-uss.pdf
MALLAS_USS_EXTRA['USS-PEDAGOGIA-EN-INGLES']={
  1:['Beginner Communication','Fundamental Grammar','Articulatory Phonetics','Autoconocimiento para Liderar Procesos Educativos','Ciencia del Aprendizaje'],
  2:['Elementary Communication','Intermediate Grammar','Suprasegmental Phonetics','Desarrollo Socioemocional','Taller de Identidad Docente','Antropología'],
  3:['ELT Didactics','Pre-Intermediate Communication','Comunicación Profesional','Planificación para el Aprendizaje','Liderazgo para la Gestión de Aula','Ética'],
  4:['Lesson Design and Resources','Intermediate Communication','Advanced Grammar','Applied Phonetics for ELT','Evaluación y Retroalimentación para el Aprendizaje','Gestión Personal y Habilidades para la Vida'],
  5:['ELT for Primary Education','Upper-Intermediate Communication','Anglophone Literature and Culture','Convivencia Escolar y Comunidad Educativa','Participación e Involucramiento de los Estudiantes','Persona y Sociedad'],
  6:['ELT for Secondary Education','Pre-Advanced Communication','Applied Linguistics for ELT','Gestión en equipos para el alto desempeño'],
  7:['Integrated Skills for ELT','Advanced Communication','English Literature for Young Learners','Developmental Linguistics','Metodología de la Investigación en Educación','Pensamiento de Calidad'],
  8:['Assessment in the English Classroom','Effective Communication','English Literature for Teenagers','Action Research in the EFL Classroom'],
  9:['Practicum: English for Primary','C1 Proficiency Skills','Gestión de carrera y desarrollo profesional'],
  10:['Practicum: English for Secondary','Afianzamiento de Saberes Profesionales'],
};

// Psicología · https://cdn.uss.cl/mallas/malla-psicologia-uss.pdf
MALLAS_USS_EXTRA['USS-PSICOLOGIA']={
  1:['Fundamentos Biológicos del Comportamiento','Introducción a la Psicología','Fundamentos Socioantropológicos de la Psicología','Taller Lectura Comprensiva para el desarrollo del pensamiento disciplinar','Antropología'],
  2:['Neurociencia','Psicología del desarrollo: Primera Infancia','Filosofía y Epistemología','Psicología Social I','Taller Escritura Académica','Ética'],
  3:['Aprendizaje, Pensamiento y Lenguaje','Psicología del Desarrollo: Niñez y adolescencia','Teorías Psicológicas I','Psicología Social II','Taller Integrativo de habilidades Comunicativas','Persona y Sociedad'],
  4:['Introducción a la Metodología de la Investigación','Psicología del Desarrollo: Adultez y el Envejecimiento','Teorías Psicológicas II','Discusiones Psicosociales Actuales'],
  5:['Investigación Cuantitativa','Rol del Psicólogo y Ética Profesional','Psicopatología','Salud Mental, Bienestar Psicosocial y Política Pública','Teoría de Sistemas'],
  6:['Investigación Cualitativa','Psicodiagnóstico Adulto','Psicología Educacional y Transformación Educativa','Psicología Comunitaria','Taller de Entrevista','Psicología del Trabajo y las Organizaciones'],
  7:['Psicodiagnóstico Infanto-Juvenil','Cambios y Desafíos Psicosociales en el Sistema Educativo','Desarrollo Organizacional','Diagnóstico Comunitario y Psicosocial','Proyecto de Investigación'],
  8:['Diseño y Evaluación de Proyectos de Intervención Psicosocial','Seminario de Investigación','Taller de Técnicas de trabajo Grupal','Psicología Emergente','Diseño de Intervención Clínico'],
  9:['Gestión de carrera y desarrollo profesional'],
};

// Química y Farmacia · https://cdn.uss.cl/mallas/malla-quimica-farmacia-uss.pdf
MALLAS_USS_EXTRA['USS-QUIMICA-Y-FARMACIA']={
  1:['Química General I','Biología Celular','Matemática','Introducción a las Ciencias Farmacéuticas','Integrado de Habilidades Científicas para el Químico Farmacéutico','Antropología'],
  2:['Química General II','Cálculo Diferencial','Física','Bioestadística','Fundamentos del Quehacer Farmacéutico','Ética'],
  3:['Química Analítica Cualicuantitativa','Química Orgánica','Fisicoquímica','Fisiología Integrada','Salud Poblacional','Gestión Personal y Habilidades para la Vida'],
  4:['Análisis Químico Instrumental','Química Orgánica Avanzada','Bioquímica General','Fisiopatología','Epidemiología'],
  5:['Farmacología I','Salud Digital','Microbiología General','Tecnología Farmacéutica I','Química Farmacéutica I','Persona y Sociedad'],
  6:['Farmacología II','Bioética','Tecnología Farmacéutica II','Química Farmacéutica II','Práctica I: Rol del Químico Farmacéutico'],
  7:['Metodología de la Investigación','Farmacia Clínica y Atención Farmacéutica I','Farmacognosia y Fitoterapia','Control y Aseguramiento de la Calidad Farmacéutica','Legislación Farmacéutica'],
  8:['Farmacia Clínica y Atención Farmacéutica II','Biofarmacia','Toxicología','Farmacia Asistencial','Práctica II: Farmacia Comunitaria'],
  9:['Gestión y Marketing Farmacéutico','Farmacovigilancia y Tecnovigilancia'],
  10:['Internado'],
};

// Tecnología Médica, mención Imagenología y Física Médica · https://cdn.uss.cl/mallas/malla-tecnologia-medica-uss.pdf
MALLAS_USS_EXTRA['USS-TECNOLOGIA-MEDICA-MENCION-IMAGENOLOGIA-Y-FISICA-MEDICA']={
  1:['Química General y Orgánica','Biología Celular','Matemática Básica','Introducción a la Tecnología Médica','Integrado de Habilidades Científicas para la Tecnología Médica','Antropología'],
  2:['Bioquímica General','Morfología Básica','Tecnología Médica en el Equipo de Salud','Bioseguridad y Procedimientos de Apoyo Diagnóstico','Psicología de Atención al Paciente','Ética'],
  3:['Integrado Fisiología - Fisiopatología - Farmacología I','Salud Poblacional','Infectología Básica','Fundamentos de Física Médica','Matemática Integrada a la Imagenología Médica'],
  4:['Integrado Fisiología - Fisiopatología - Farmacología II','Bioética','Epidemiología','Física Médica I','Anatomía Imagenológica'],
  5:['Bioestadística','Física Médica II','Anatomía Imagenológica Integrada','Informática Médica Aplicada a Imagenología y Física Médica','Técnicas Radiológicas I','Persona y Sociedad'],
  6:['Radiobiología y Protección Radiológica','Imagenología Patológica','Gestión de Calidad en Imagenología y Física Médica','Técnicas Radiológicas II','Gestión en Equipos para el Alto Desempeño'],
  7:['Metodología de la Investigación','Medicina Nuclear','Ultrasonido','Tomografía Computada I'],
  8:['Salud Digital','Radioterapia','Resonancia Magnética','Tomografía Computada II'],
  9:['Análisis Clínico Integrado','Taller de Investigación Aplicado en Tecnología Médica en Imagenología y Física Médica','Sistemas de Acreditación en Imagenología y Física Médica','Gestión de Carrera y Desarrollo Profesional'],
  10:['Internado'],
};

// Terapia Ocupacional · https://cdn.uss.cl/mallas/malla-terapia-ocupacional-uss.pdf
MALLAS_USS_EXTRA['USS-TERAPIA-OCUPACIONAL']={
  1:['Morfología Básica','Biología Celular','Introducción a la Terapia Ocupacional','Destrezas y Actividades Terapéuticas I','Psicología Aplicada a la Salud','Antropología'],
  2:['Morfología Aplicada a la Terapia Ocupacional','Integrado de Fisiología - Fisiopatología I','Fundamentos de la Terapia Ocupacional','Destrezas y Actividades Terapéuticas II','Teorías de la Psicología y Curso de Vida'],
  3:['Salud Digital','Integrado de Fisiología - Fisiopatología II','Marcos de Referencia y Modelos de Intervención en Terapia Ocupacional I','Práctica Basada en la Evidencia','Ocupación y Competencias Profesionales I','Gestión e Inclusión Social I'],
  4:['Salud Poblacional','Marcos de Referencia y Modelos de Intervención en Terapia Ocupacional II','Ocupación y Competencias Profesionales II','Gestión e Inclusión Social II','Ética'],
  5:['Epidemiología','Tecnologías para la Inclusión I','Terapia Ocupacional y Práctica Basada en la Evidencia','Gestión de Proyectos en Terapia Ocupacional','Terapia Ocupacional Sociocomunitaria','Persona y Sociedad'],
  6:['Bioética','Tecnologías para la Inclusión II','Terapia Ocupacional en Comunidades I','Terapia Ocupacional en Personas Mayores I'],
  7:['Metodología de la Investigación','Terapia Ocupacional en Niñas, Niños y Adolescentes I','Terapia Ocupacional en Comunidades II','Terapia Ocupacional en Personas Mayores II','Terapia Ocupacional en Personas Adultas I'],
  8:['Terapia Ocupacional en Niñas, Niños y Adolescentes II','Proyecto de Terapia Ocupacional y Ciencia de la Ocupación','Terapia Ocupacional en Personas Adultas II','Gestión de Carrera y Desarrollo Profesional'],
  9:['Práctica Profesional en Niñas, Niños y Adolescentes','Práctica Profesional en Personas Adultas'],
  10:['Práctica Profesional en Personas Mayores','Práctica Profesional en Inclusión Social'],
};
