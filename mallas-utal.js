// Mallas curriculares UTalca, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad de Talca.
//
// Salen de la tabla de cada ficha de admision.utalca.cl/carreras (2027-01-02).
// Los años por trimestres van así: el primero en el semestre impar y los otros
// dos en el par. Los módulos anuales van en el primer semestre del año.
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-utal.md.
var MALLAS_UTAL_EXTRA={};

// Administración Pública: https://admision.utalca.cl/carreras/administracion-publica/
MALLAS_UTAL_EXTRA['UTAL-ADMINISTRACION-PUBLICA']={
  1:['Introducción a la Administración Pública','Introducción al Derecho','Introducción a la Ciencia Política','Matemáticas','Formación Inicial Transversal'],
  2:['Teoría Organizacional','Derecho Administrativo I','Teoría del Estado','Estadística','Formación Cultural y Ciudadana'],
  3:['Microeconomía','Derecho Administrativo II','Sistemas e Instituciones Políticas','Métodos Cuantitativos','Lengua Extranjera Principiante I'],
  4:['Macroeconomía y Economía Regional','Derecho Municipal y Regional','Política Comparada','Métodos Cualitativos y Mixtos','Lengua Extranjera Principiante II'],
  5:['Gestión de Personas','Ética Pública y Rendición de Cuentas','Relaciones Internacionales','Análisis de Datos I','Lengua Extranjera Intermedio I','Módulo de Integración'],
  6:['Administración Financiera y Presupuestaria del Estado','Planificación Estratégica Territorial','Teorías y Conceptos de Políticas Públicas','Análisis de Datos II'],
  7:['Contabilidad Gubernamental','Políticas Públicas y Sociedad Civil','Innovación Pública y Ciencia de Datos','Gestión de Operaciones y Procesos'],
  8:['Gerencia Pública','Políticas Públicas y Sectores','Seminario de Grado','Formación Colaborativa y Social'],
  9:['Formulación y Evaluación de Proyectos','Políticas Sociales','Control de Gestión'],
  10:['Práctica Profesional'],
};

// Agronomía: https://admision.utalca.cl/carreras/agronomia/
MALLAS_UTAL_EXTRA['UTAL-AGRONOMIA']={
  1:['Matemáticas Básicas','Biología Celular Vegetal','Introducción a la Química','Sistemas Agropecuarios y Agroalimentarios','Formación Inicial Transversal'],
  2:['Matemática I','Morfoanatomía y Sistemática Vegetal','Química','Física para la Producción Agrícola','Formación Cultural y Ciudadana'],
  3:['Matemática II','Fitomejoramiento','Bioquímica Vegetal','Lengua Extranjera Principiante I'],
  4:['Ciencias del Suelo','Cambio Climático','Fisiología Vegetal','Teoría Económica y Políticas Agrarias','Lengua Extranjera Principiante II'],
  5:['Fertilidad del Suelo y Nutrición Vegetal','Gestión de Agronegocios','Ecofisiología Vegetal','Sanidad Vegetal I','Lengua Extranjera Intermedio I'],
  6:['Fundamentos de Riego','Sanidad Vegetal II','Agroecología','Cultivos','Práctica I'],
  7:['Innovación y AgTech: Optimización de Recursos Productivos','Bioestadística y Análisis de Datos','Hortalizas','Postcosecha y Agroindustria','Formulación y Evaluación de Proyectos I&E'],
  8:['Sistemas de Riego y Fertirriego','Aplicación de Estrategias AgTech','Vitivinicultura','Frutales','Formación Colaborativa y Social','Práctica II'],
  10:['Seminario de Titulación'],
};

// Arquitectura: https://admision.utalca.cl/carreras/arquitectura/
// Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-ARQUITECTURA']={
  1:['Taller 1: Espacio, Materia y Lugar','Tecnología 1: Representación y Proyectación','Medio: Historia, Arte y Arquitectura','Taller de Obras 1','Matemáticas','Formación Inicial Transversal'],
  2:['Formación Cultural y Ciudadana'],
  3:['Taller 2: Habitabilidad','Tecnología 2: Sistemas Constructivos','Medio 2: Teoría y Representación Arquitectónica','Taller de Obras 2','Física'],
  5:['Taller 3: Asentamientos Humanos','Tecnología 3: Estructuras','Medio 3: Ciudad y Paisaje','Taller de Obras 3','Lengua Extranjera Principiante I'],
  6:['Lengua Extranjera Principiante II','Práctica 1'],
  7:['Taller 4: Edificio','Tecnología 4: Proyecto Constructivo','Medio 4: Arquitectura y Territorio','Taller de Obras 4','Lengua Extranjera Intermedio I'],
  8:['Formación Colaborativa y Social'],
  9:['Taller 5: Proyecto Complejo','Tecnología 5: Tecnologías Locales','Medio 5: Investigación y Gestión','Taller de Obras 5'],
  10:['Práctica 2'],
  11:['Taller de Titulación'],
};

// Auditoría e Ingeniería en Control de Gestión: https://admision.utalca.cl/carreras/auditoria-e-ingenieria-en-control-de-gestion/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-AUDITORIA-INGENIERIA-CONTROL-GESTION']={
  1:['Matemáticas I','Fundamentos de Contabilidad','Introducción a la Profesión: Contabilidad y Gestión','Aplicaciones de Informática para los Negocios','Formación Inicial Transversal'],
  2:['Matemáticas II','Metodologías Contables Específicas I','Introducción al Derecho de las Organizaciones','Administración','Fundamentos de Economía','Matemáticas III','Metodologías Contables Específicas II','Economía para la Gestión','Planificación Estratégica','Formación Cultural y Ciudadana'],
  3:['Estadística','Estados Financieros para Decisiones Estratégicas','Derecho Laboral','Sistemas Tecnológicos de Información Contable','Lengua Extranjera Principiante I'],
  4:['Fundamentos Normativos de Impuestos','Módulo Integración I','Fundamentos de Auditoría','Fundamentos de Programación','Lengua Extranjera Principiante II','Aplicación de Impuestos Mensuales','Data Analytics','Auditoría y Control Interno','Fundamentos de Costos','Lengua Extranjera Intermedio I'],
  5:['Impuesto a la Renta Corporativo','Diagnóstico Financiero','Auditoría Financiera','Costos para Decisiones Estratégicas','Business English'],
  6:['Sistemas de Integración y Renta Personal','Finanzas Corporativas','Auditoría de Sistemas de Información','Fundamentos de Control de Gestión','Fundamentos de Machine Learning y Automatización','Comercio Exterior','Inversiones','Liderazgo y Gestión de Equipos','Práctica I'],
  7:['Management Reporting English','ESG y Reportabilidad Financiera','Contabilidad Sector Público'],
  8:['Formación Colaborativa y Social','Metodología para la Investigación','Módulo de Integración II','Auditoría del Sector Público','Práctica II'],
  9:['Memoria','Ingeniería en Control de Gestión I','Ingeniería en Procesos de Negocios','Evaluación y Control de Proyectos','Gestión de la Transformación Digital'],
  10:['Simulación de Negocios','Ingeniería en Control de Gestión II','Habilidades Directivas para un Mundo Global','Gobernanza Pública y Privada','Ingeniería en Sistemas de Información'],
};

// Bioquímica: https://admision.utalca.cl/carreras/bioquimica/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-BIOQUIMICA']={
  1:['Introducción a la Bioquímica Como Profesión','Biología General','Matemáticas Básicas','Introducción a la Química','Formación Inicial Transversal'],
  2:['Fundamentos de Física I','Biología Celular I','Matemáticas Integradas I','Química General I','Formación Cultural y Ciudadana','Fundamentos de Física II','Biología Celular II','Matemáticas Integradas II','Química General II','Química Orgánica'],
  3:['Biomoléculas y Metabolismo','Biología Molecular y Regulación de la Expresión Génica','Química Orgánica Avanzada','Lengua Extranjera Principiante I'],
  4:['Interacción Célula-Entorno','Bioinformática Aplicada','Fisicoquímica','Química Analítica e Instrumental','Lengua Extranjera Principiante II','Módulo de Integración'],
  5:['Instrumentación Bioquímica','Biología de los Microorganismos','Morfofisiología Animal','Lengua Extranjera Intermedio I'],
  6:['Análisis Funcional de Proteínas','Fisiología y Bioquímica Vegetal','Metodología de la Investigación y Estadística'],
  7:['Gestión de la Innovación y de las Organizaciones','Biotecnología de Recursos Naturales','Genética y Evolución','Unidad de Investigación I'],
  8:['Formulación de Proyectos de Investigación e Innovación','Bioquímica de Bioproductos','Bioquímica Integrativa','Unidad de Investigación II','Formación Colaborativa y Social','Práctica Profesional'],
  9:['Proyecto de Título'],
  10:['Trabajo de Título I','Trabajo de Título II'],
};

// Contador Público y Auditor: https://admision.utalca.cl/carreras/contador-publico-y-auditor/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-CONTADOR-PUBLICO-AUDITOR']={
  1:['Matemáticas I','Fundamentos de Contabilidad','Introducción a la Profesión: Contabilidad y Gestión','Aplicaciones de Informática para los Negocios','Formación Inicial Transversal'],
  2:['Matemáticas II','Metodologías Contables Específicas I','Introducción al Derecho de las Organizaciones','Administración','Fundamentos de Economía','Matemáticas III','Metodologías Contables Específicas II','Economía para la Gestión','Planificación Estratégica','Formación Cultural y Ciudadana'],
  3:['Estadística','Estados Financieros para Decisiones Estratégicas','Derecho Laboral','Sistemas Tecnológicos de Información Contable','Lengua Extranjera Principiante I'],
  4:['Fundamentos Normativos de Impuestos','Módulo de Integración I','Fundamentos de Auditoría','Fundamentos de Programación','Lengua Extranjera Principiante II','Aplicación de Impuestos Mensuales','Data Analytics','Auditoría y Control Interno','Fundamentos de Costos','Lengua Extranjera Intermedio I'],
  5:['Impuesto a la Renta Corporativo','Diagnóstico Financiero','Auditoría Financiera','Costos para Decisiones Estratégicas','Business English'],
  6:['Sistemas de Integración y Renta Personal','Finanzas Corporativas','Auditoría de Sistemas de Información','Fundamentos de Control de Gestión','Fundamentos de Machine Learning y Automatización','Comercio Exterior','Inversiones','Liderazgo y Gestión de Equipos','Práctica I'],
  7:['Management Reporting English','ESG y Reportabilidad Financiera','Contabilidad Sector Público'],
  8:['Formación Colaborativa y Social','Metodología para la Investigación','Módulo de Integración II','Auditoría del Sector Público'],
};

// Derecho: https://admision.utalca.cl/carreras/derecho/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-DERECHO']={
  1:['Derecho Político','Introducción al Derecho I','Fundamentos de la Argumentación','Formación Inicial Transversal','Lengua Extranjera Principiante I'],
  2:['Lengua Extranjera Principiante II','Introducción a la Redacción e Investigación Jurídica','Derecho Constitucional Orgánico','Instroducción al Derecho II','Derecho Internacional Público','Lengua Extranjera Intermedio I','Formación Cultural y Ciudadana'],
  3:['Derecho Constitucional Dogmático','Derecho Procesal Orgánico','Derecho Civil. Parte General y Personas'],
  4:['Derecho Administrativo I','Derecho Procesal Civil. Disposiciones Comunes y Juicio Ordinario','Teoría del Negocio Jurídico','Derecho Penal I','Ética Profesional del Abogado'],
  5:['Derecho Administrativo II','Derecho Procesal Civil. Recursos','Derecho de las Obligaciones y Responsabilidad Civil','Derecho Penal II'],
  6:['Contratación Civil','Derecho Procesal Civil. Ejecución y Procedimientos Especiales','Derechos Reales','Derecho Penal III'],
  7:['Derecho del Trabajo I','Derecho Procesal Penal','Derecho de Familia','Filosofía del Derecho','Taller de Litigación I'],
  8:['Derecho del Trabajo II','Derecho Comercial I','Taller de Litigación II','Formación Colaborativa y Social'],
  9:['Seguridad Social','Derecho Comercial II','Derecho Internacional Privado','Clínica Jurídica Formativa','Derecho Sucesorio'],
  10:['Integración y Evaluación de Aprendizajes en Derecho Civil','Integración y Evaluación de Aprendizajes en Derecho Procesal'],
};

// Diseño: https://admision.utalca.cl/carreras/diseno/
MALLAS_UTAL_EXTRA['UTAL-DISENO']={
  1:['Proyectos 1','Evolución del Diseño','Representación 1','Exploración de Materiales','Formación Inicial Transversal'],
  2:['Proyectos 2','Pensamiento Visual','Representación 2','Materiales Emergentes','Formación Cultural y Ciudadana'],
  3:['Proyectos 3','Código y Contexto','Medios 1','Fabricación Sostenible','Lengua Extranjera Principiante I'],
  4:['Proyectos 4','Pensamiento Crítico y Creativo','Medios 2','Procesos Tecnológicos Avanzados','Lengua Extranjera Principiante II'],
  5:['Proyectos 5','Factores Humanos','Comunicación de Proyectos','Mercado y Emprendimiento','Lengua Extranjera Intermedio I'],
  6:['Proyectos 6','Pensamiento Sistémico','Comunicación Estratégica','Producción y Comercialización','Tendencias del Futuro'],
  8:['Proyectos 7','Metodología de Investigación','Práctica Local','Formación Colaborativa y Social'],
  9:['Proyecto de Título 1','Práctica Profesional'],
  10:['Proyecto de Título 2'],
};

// Enfermería: https://admision.utalca.cl/carreras/enfermeria/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-ENFERMERIA']={
  1:['Fundamentos de la Ciencia y Práctica de la Enfermería I','Biología General','Matemáticas I','Química General','Formación Inicial Transversal'],
  2:['Fundamentos de la Ciencia y Práctica de la Enfermería II','Biología Celular','Bioestadística','Anatomía General','Ciencia y Principios Éticos de Enfermería','Fundamentos de la Ciencia y Práctica de la Enfermería III','Bioquímica','Salud Pública y Epidemiología','Morfología','Formación Cultural y Ciudadana'],
  3:['Bases del Cuidado en Enfermería','Microbiología','Fisiología Humana','Lengua Extranjera Principiante I'],
  4:['Principios del Cuidado en la Salud Familiar y Comunitaria','Fisiopatología','Lengua Extranjera Principiante II'],
  5:['Gestión del Cuidado en la Persona Adulta y Mayor','Gestión del Cuidado en Salud Mental y Salud Familiar','Cuidado de Enfermería en Farmacoterapia','Lengua Extranjera Intermedio I'],
  6:['Bioética y Legislación en Enfermería','Investigación en Enfermería'],
  7:['Gestión del Cuidado en Emergencia y Salud Comunitaria','Gestión del Cuidado Infantojuvenil','Gestión del Cuidado en Gerontología','Investigación en Enfermería II'],
  8:['Práctica Basada en la Evidencia','Formación Colaborativa y Social'],
  9:['Gestión del Cuidado Intra y Extrahospitalario'],
};

// Fonoaudiología: https://admision.utalca.cl/carreras/fonoaudiologia/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-FONOAUDIOLOGIA']={
  1:['Bases Lingüísticas de la Comunicación I','Fundamentos de Fonoaudiología','Anatomía General','Biología General','Formación Inicial Transversal'],
  2:['Bases Lingüísticas de la Comunicación II','Salud Pública y Epidemiología','Anatomía de Cabeza y Cuello','Biología Celular','Socioantropología','Psicolingüística','Promoción de la Salud','Física Acústica','Desarrollo Psicológico en el Curso de Vida','Formación Cultural y Ciudadana'],
  3:['Bases de la Cognición Humana','Principios de Evaluación e Intervención','Fisiología Humana','Lengua Extranjera Principiante I'],
  4:['Bases de Neuropsicología y Neuropsiquiatría','Audición y Equilibrio en el Curso de Vida I','Voz en el Curso de Vida I','Lengua Extranjera Principiante II'],
  5:['Audición y Equilibrio en el Curso de Vida II','Voz en el Curso de Vida II','Motricidad Orofacial','Lengua Extranjera Intermedio I'],
  6:['Habla y Deglutología en el Curso de Vida','Comunicación en la Infancia y Adolescencia I','Comunicación en la Adultez y Vejez I','Módulo Integrador'],
  7:['Investigación en Fonoaudiología I','Comunicación en la Infancia y Adolescencia II','Comunicación en la Adultez y Vejez II','Gestión e Innovación en Salud y Educación'],
  8:['Investigación en Fonoaudiología II','Prácticas Integradoras en el Curso de Vida','Comunicación Efectiva','Educación y Práctica Interprofesional','Formación Colaborativa y Social'],
  9:['Internado I','Gestión en Clínica I'],
  10:['Internado II','Gestión en Clínica II','Internado III','Gestión en Clínica III'],
};

// Ingeniería Civil de Minas: https://admision.utalca.cl/carreras/ingenieria-civil-de-minas/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-MINAS']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería de Minas','Soluciones Algorítmicas de Problemas','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Química para Minería','Lengua Extranjera Principiante I','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Física General','Lengua Extranjera Principiante II','Geología para Ingenieros'],
  4:['Ecuaciones Diferenciales','Probabilidad y Estadística','Física Aplicada','Lengua Extranjera Intermedio I','Mineralogía y Petrología','Práctica 1'],
  5:['Fundamentos para la Gestión Organizacional','Operaciones Mineras','Fenómenos de Transporte y Mecánica de Fluidos','Fundamentos de Metalurgia'],
  6:['Innovación y Emprendimiento','Mecánica de Rocas y Suelos','Geoestadística y Evaluación de Yacimientos','Procesamiento de Minerales 1','Práctica 2'],
  7:['Formulación y Evaluación de Proyectos','Legislación y Seguridad Minera','Servicios Mineros y Ventilación','Procesamiento de Minerales 2'],
  8:['Gestión Colaborativa de Proyectos','Sustentabilidad y Medio Ambiente','Diseño y Planificación Minería Subterránea','Diseño y Planificación Minería Cielo Abierto','Formación Colaborativa y Social'],
  9:['Proyecto Integrador Diseño Minero','Optimización Minera','Proyecto de Memoria'],
  10:['Memoria'],
};

// Ingeniería Civil Eléctrica: https://admision.utalca.cl/carreras/ingenieria-civil-electrica/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería Eléctrica','Métodos y Herramientas Tecnológicas para Ingeniería','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Solución Algorítmica de Problemas','Tendencias Energéticas','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Física General','Programación Computacional para Ingeniería Eléctrica','Lengua Extranjera Principiante I'],
  4:['Ecuaciones Diferenciales','Fundamentos de Termodinámica y Electromagnetismo','Probabilidad y Estadística','Fundamentos de Sistemas Eléctricos','Lengua Extranjera Intermedio II'],
  5:['Fundamentos para la Gestión Organizacional','Programación Numérica para Ingeniería Eléctrica','Circuitos Eléctricos','Campos Electromagnéticos','Lengua Extranjera Intermedio I'],
  6:['Innovación y Emprendimiento','Electrónica General Aplicada','Máquinas y Accionamientos Eléctricos','Sistemas Dinámicos','Generación y Almacenamiento de Energía'],
  7:['Formulación y Evaluación de Proyectos','Electrónica de Potencia','Sistemas Eléctricos de Potencia','Sistemas de Control y Automatización','Taller de Máquinas y Accionamientos Eléctricos'],
  8:['Control de Accionamientos Eléctricos','Sistemas Eléctricos de Distribución','Formación Colaborativa y Social','Práctica Profesional'],
  9:['Proyecto de Integración','Regulación y Mercado Eléctrico','Diseño de Instalaciones Eléctricas'],
  10:['Proyecto de Titulación'],
};

// Ingeniería Civil en Bioinformática: https://admision.utalca.cl/carreras/ingenieria-civil-en-bioinformatica/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-BIOINFORMATICA']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería en Bioinformática','Estructura y Función Molecular','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Soluciones Algorítmicas de Problemas','Bases Biológicas para la Bioinformática','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Programación Fundamental','Lengua Extranjera Principiante I','Física I'],
  4:['Ecuaciones Diferenciales','Biología Molecular y Genética Evolutiva','Algoritmos y Modelos de Programación','Lengua Extranjera Principiante II','Física II y Biofísica'],
  5:['Fundamentos para la Gestión Organizacional','Análisis de Secuencias Biológicas','Bases de Datos','Lengua Extranjera Intermedio I','Probabilidad y Estadística'],
  6:['Innovación y Emprendimiento','Modelo Estructural','Taller de Ingeniería del Software','Biotecnología'],
  7:['Formulación y Evaluación de Proyectos','Simulación Molecular','Modelos Matemáticos en Sistemas Biológicos','Ciencia e Ingeniería de Datos'],
  8:['Taller de Proyectos Biotecnológicos','Secuenciación, Ensamble y Anotación de Genomas','Inteligencia Artificial Aplicada en Bioinformática','Formación Colaborativa y Social','Práctica Profesional'],
  9:['Metodología de Trabajo para Memoria de Título','Tópicos en Bioinformática'],
  10:['Memoria de Título'],
};

// Ingeniería Civil en Computación: https://admision.utalca.cl/carreras/ingenieria-civil-en-computacion/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-COMPUTACION']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería en Computación','Programación','Formación Inicial Transversal'],
  2:['Álgebra','Cálculo en una Variable','Lenguajes y Paradigmas de Programación','Programación Avanzada','Formación Cultural y Ciudadana'],
  3:['Álgebra Lineal','Cálculo en Varias Variables','Algoritmos y Estructuras de Datos','Diseño de Bases de Datos','Lengua Extranjera Principiante I'],
  4:['Probabilidad y Estadística','Física General','Arquitectura de Computadores','Matemáticas Discretas y Máquinas Abstractas','Lengua Extranjera Principiante II'],
  5:['Sistemas Operativos y Distribuidos','Fundamentos de Ingeniería de Software','Ecuaciones Diferenciales','Proyecto de Programación','Lengua Extranjera Intermedio I'],
  6:['Redes de Computadores','Diseño de Software','Fundamentos de Inteligencia Artificial','Fundamentos para la Gestión Organizacional','Práctica I'],
  7:['Administración de Sistemas Computacionales','Construcción de Software','Gestión de Bases de Datos','Innovación y Emprendimiento'],
  8:['Seguridad Informática','Desarrollos Multiplataforma','Formulación y Evaluación de Proyectos','Formación Colaborativa y Social','Práctica II'],
  9:['Sistemas Informáticos','Proyecto de Desarrollo de Software','Formulación de Proyecto de Titulación','Gestión de Proyectos Tecnológicos'],
  10:['Proyecto de Titulación'],
};

// Ingeniería Civil en Obras Civiles: https://admision.utalca.cl/carreras/ingenieria-civil-en-obras-civiles/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-OBRAS-CIVILES']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería en Obras Civiles','Herramientas Digitales para la Ingeniería Civil','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Taller de Edificación','Programación Aplicada','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Física General','Materiales de Ingeniería Civil','Lengua Extranjera Principiante I'],
  4:['Fundamentos para la Gestión Organizacional','Ecuaciones Diferenciales','Física Aplicada','Fundamentos de Estructuras','Lengua Extranjera Principiante II'],
  5:['Exploración Profesional y Liderazgo Vinculado','Probabilidad y Estadística','Mecánica de Sólidos','Mecánica de Fluidos','Lengua Extranjera Intermedio I'],
  6:['Innovación y Emprendimiento','Geomensura','Mecánica de Suelos','Hidráulica','Análisis de Estructuras','Práctica Profesional I'],
  7:['Formulación y Evaluación de Proyectos','Diseño de Fundaciones','Ingeniería Sísmica','Tecnologías Digitales Aplicadas','Planificación y Control de Obras'],
  8:['Gestión Colaborativa de Proyectos','Diseño en Hormigón Armado','Diseño en Acero','Formación Colaborativa y Social','Práctica Profesional II'],
  9:['Gestión de Proyectos de Infraestructura','Proyecto Integrador de Estructuras','Impacto Ambiental en la Ingeniería Civil'],
  10:['Proyecto de Titulación'],
};

// Ingeniería Civil en Sistemas Inteligentes y Videojuegos: https://admision.utalca.cl/carreras/ingenieria-civil-en-sistemas-inteligentes-y-videojuegos/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-SISTEMAS-INTELIGENTES-VIDEOJUEGOS']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería en Sistemas Inteligentes y Videojuegos','Programación Estructurada','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Programación Orientada a Objetos','Diseño de Videojuegos','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Física General','Diseño de Experiencia de Usuario','Algoritmos y Estructuras de Datos'],
  4:['Ecuaciones Diferenciales','Física y Simulación para Videojuegos','Programación de Videojuegos','Inteligencia Artificial y Generación Procedural de Contenidos para Videojuegos','Sistemas Operativos'],
  5:['Base de Datos','Probabilidad y Estadística','Lengua Extranjera Principiante I','Agentes Inteligentes','Producción Gráfica'],
  6:['Lengua Extranjera Principiante II','Taller de Sistemas Inteligentes y Videojuegos I','Animación Digital','Aprendizaje Automático y Reforzado','Fundamentos para la Gestión Organizacional','Práctica I'],
  7:['Planificación y Requisitos de Software','Interacción Humano-Computador','Aprendizaje Profundo Aplicado','Lengua Extranjera Intermedio I','Innovación y Emprendimiento'],
  8:['Diseño y Calidad de Software','Formulación y Evaluación de Proyectos','Simulación Virtual','Formación Colaborativa y Social','Práctica II'],
  9:['Taller de Sistemas Inteligentes y Videojuegos II','Dispositivos y Aplicaciones Móviles','Desarrollo Web'],
  10:['Memoria de Título'],
};

// Ingeniería Civil Industrial: https://admision.utalca.cl/carreras/ingenieria-civil-industrial/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería Industrial','Lengua Extranjera Principiante I','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Solución Algorítmica de Problemas','Lengua Extranjera Principiante II','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Física General','Lengua Extranjera Intermedio I','Fundamentos para la Gestión Organizacional'],
  4:['Ecuaciones Diferenciales','Termodinámica','Probabilidad y Estadística','Análisis Económico','Gestión de Datos y Procesamiento de Información'],
  5:['Innovación y Emprendimiento','Gestión de Sistemas de Operaciones','Investigación de Operaciones I','Estadística y Aprendizaje Automático','Procesos Térmicos Industriales'],
  6:['Ingeniería Financiera','Investigación de Operaciones II','Modelos Estocásticos y Simulación','Ciencia de Datos','Procesos y Operaciones Industriales','Práctica 1'],
  7:['Formulación y Evaluación de Proyectos','Marketing','Planificación y Logística','Gestión Inteligente de Procesos de Negocios','Ingeniería Ambiental'],
  8:['Gestión de Proyectos','Diseño de Sistemas de Operaciones','Ingeniería de Planta','Formación Colaborativa y Social','Práctica 2'],
  9:['Proyecto de Diseño de Sistemas de Operaciones','Mejoramiento Continuo','Estrategia y Control de Gestión'],
  10:['Proyecto de Título'],
};

// Ingeniería Civil Mecánica: https://admision.utalca.cl/carreras/ingenieria-civil-mecanica/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-MECANICA']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Procesos de Manufactura con Arranque de Viruta','Introducción a la Ingeniería Mecánica','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Procesos de Manufactura sin Arranque de Viruta','Lengua Extranjera Principiante I','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Física General','Lengua Extranjera Principiante II','Ciencia de los Materiales'],
  4:['Fundamentos para la Gestión Organizacional','Ecuaciones Diferenciales','Mecánica General','Lengua Extranjera Intermedio I','Modelado y Manufactura Asistida por Computador'],
  5:['Innovación y Emprendimiento','Probabilidad y Estadística','Termodinámica','Mecánica de Fluidos','Resistencia de Materiales'],
  6:['Formulación y Evaluación de Proyectos','Transferencia de Calor y Masa','Electrotecnia y Electromecánica','Proyecto Integrador','Modelamiento para el Mantenimiento','Práctica Profesional I'],
  7:['Dinámica de Máquinas','Máquinas Industriales','Herramientas Computacionales para Ingeniería','Sistemas Hidroneumáticos','Gestión de Operaciones'],
  8:['Tecnologías de Mantenimiento Industrial','Automatización Industrial','Diseño de Máquinas','Formación Colaborativa y Social','Práctica Profesional II'],
  9:['Gestión y Evaluación del Mantenimiento','Ingeniería de Sistemas Térmicos y de Fluidos','Diseño y Prototipado de Sistemas Mecánicos'],
  10:['Memoria de Título'],
};

// Ingeniería Civil Mecatrónica: https://admision.utalca.cl/carreras/ingenieria-civil-mecatronica/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-MECATRONICA']={
  1:['Introducción a las Matemáticas','Introducción a la Ingeniería Mecatrónica','Introducción a la Programación','Introducción a las Ciencias para Ingeniería','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Programación','Ciencia e Ingeniería de Materiales','Formación Cultural y Ciudadana'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Procesos de Fabricación','Física General','Lengua Extranjera Principiante I'],
  4:['Ecuaciones Diferenciales','Métodos Matemáticos para Ingeniería','Mecánica General','Electromagnetismo y Ondas','Lengua Extranjera Principiante II'],
  5:['Fundamentos para la Gestión Organizacional','Mecánica de Fluidos','Mecánica de Materiales','Electrotecnia','Lengua Extranjera Intermedio I'],
  6:['Innovación y Emprendimiento','Transferencia de Calor y Masa','Sistemas Dinámicos','Electrónica','Gestión del Mantenimiento'],
  7:['Formulación y Evaluación de Proyectos','Elementos de Máquina','Teoría de Control','Sistemas Embebidos','Sistemas de Comunicación y Señales'],
  8:['Proyecto de Ingeniería Aplicado','Robótica','Instrumentación y Control de Procesos','Formación Colaborativa y Social','Práctica Profesional'],
  9:['Gestión de Proyectos de Ingeniería','Inteligencia Artificial en Robótica','Electrónica de Potencia'],
  10:['Proyecto de Titulación'],
};

// Ingeniería Civil Plan Común: https://admision.utalca.cl/carreras/ingenieria-civil-plan-comun/
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-CIVIL-PLAN-COMUN']={
  1:['Introducción a las Matemáticas','Introducción a las Ciencias para Ingeniería','Introducción a la Ingeniería','Lengua Extranjera Principiante I','Formación Inicial Transversal'],
  2:['Cálculo en una Variable','Álgebra','Lengua Extranjera Principiante II','Fundamentos para la Gestión Organizacional','Formación Cultural y Ciudadana'],
};

// Ingeniería Comercial: https://admision.utalca.cl/carreras/ingenieria-comercial/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-COMERCIAL']={
  1:['Matemáticas I','Fundamentos de Economía','Fundamentos de Administración','Contabilidad I','Formación Inicial Transversal'],
  2:['Matemáticas II','Introducción a la Microeconomía','Gestión de Negocios','Contabilidad II','Taller de Ofimática','Matemáticas III','Introducción a la Macroeconomía','Innovación y Emprendimiento','Habilidades Transversales de Gestión I','Formación Cultural y Ciudadana'],
  3:['Cálculo','Macroeconomía I','Gestión de la Producción','Costos','Lengua Extranjera Principiante I'],
  4:['Álgebra Lineal','Microeconomía I','Gestión de Personas','Matemáticas Financieras','Lengua Extranjera Principiante II','Métodos Matemáticos','Programación','Marketing','Finanzas I','Lengua Extranjera Intermedio I','Práctica I'],
  5:['Estadística I','Macroeconomía II','Derecho Laboral y Comercial','Comportamiento Organizacional','Business English'],
  6:['Estadística II','Microeconomía II','Derecho Tributario','Finanzas II','Habilidades Transversales de Gestión II','Analítica de Datos','Negocios Internacionales','Módulo Integrador I','Formulación de Proyectos','Habilidades Transversales de Gestión III'],
  7:['Econometría','Organización Industrial','Dirección Estratégica','Investigación de Mercados','Ética, Sostenibilidad y Responsabilidad Social'],
  8:['Evaluación de Proyectos','Marketing Estratégico','Módulo Integrador II','Formación Colaborativa y Social','Práctica II'],
  10:['Simulación de Negocios','Módulo Integrador III'],
};

// Ingeniería en Informática Empresarial: https://admision.utalca.cl/carreras/ingenieria-en-informatica-empresarial/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-INGENIERIA-INFORMATICA-EMPRESARIAL']={
  1:['Tecnologías de Información I','Matemáticas I','Administración I','Lengua Extranjera Principiante I','Formación Inicial Transversal'],
  2:['Tecnologías de Información II','Matemáticas II','Administración II','Lengua Extranjera Principiante II','Fundamentos de Economía','Introducción a la Programación','Matemáticas III','Práctica I','Lengua Extranjera Intermedio I','Formación Cultural y Ciudadana'],
  3:['Programación I','Matemáticas IV','Estadística','Costos y Análisis Financiero','Business English'],
  4:['Programación II','Introducción a la Inteligencia Artificial','Personas y Organizaciones','Formulación de Proyectos Tecnológicos','Ética Empresarial','Programación III','Aplicaciones de la Inteligencia Artificial','Decisiones de Negocios','Evaluación de Proyectos Tecnológicos','Módulo Integrador I'],
  5:['Bases de Datos I','Análisis de Datos I','Análisis de Procesos de Negocio','Estrategia','Marketing'],
  6:['Bases de Datos II','Análisis de Datos II','Modelado y Rediseño de Procesos de Negocios','Implementación Estratégica','Marketing Analítico','Ingeniería de Software','Visualización de Datos','Gestión de Operaciones','Transformación Digital','Práctica II'],
  8:['Emprendimiento e Innovación Tecnológica','Sistemas de Información Territorial','Formación Colaborativa y Social','Módulo Integrador II','Práctica III'],
  9:['Pre-Proyecto de Titulación','Metodología de la Investigación'],
  10:['Sistemas de Información Avanzado','Proyecto de Titulación'],
};

// Kinesiología: https://admision.utalca.cl/carreras/kinesiologia/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-KINESIOLOGIA']={
  1:['Anatomía General','Biología General','Matemáticas Básicas','Introducción a la Kinesiología','Formación Inicial Transversal'],
  2:['Anatomía Macroscópica I','Biología Celular','Matemáticas I','Salud Pública y Epidemiología','Evidencia para Kinesiología','Anatomía Macroscópica II','Bioquímica','Kinesiología Preventiva y Comunitaria','Bases Físicas en Kinesiología','Formación Cultural y Ciudadana'],
  3:['Bases Clínicas del Movimiento Humano I','Clínica Kinesiológica I','Biomecánica','Lengua Extranjera Principiante I'],
  4:['Bases Clínicas del Movimiento Humano II','Fisiología y Prescripción del Movimiento Humano','Control Motor y Análisis del Movimiento Humano','Lengua Extranjera Principiante II'],
  5:['Clínica Kinesiológica II','Evaluación y Diagnóstico Kinesiológico en Cardiorrespiratorio I','Evaluación y Diagnóstico Kinesiológico en Musculoesquelético I','Evaluación y Diagnóstico Kinesiológico en Neurología I','Lengua Extranjera Intermedio I'],
  6:['Evaluación y Diagnóstico Kinesiológico en Cardiorrespiratorio II','Evaluación y Diagnóstico Kinesiológico en Musculoesquelético II','Evaluación y Diagnóstico Kinesiológico en Neurología II'],
  7:['Clínica Kinesiológica III','Intervención Kinesiológica en Cardiorrespiratorio','Intervención Kinesiológica en Musculoesquelético','Intervención Kinesiológica en Neurología','Proyecto de Grado'],
  8:['Agentes Físicos en Rehabilitación','Administración y Gestión en Salud','Trabajo de Grado','Formación Colaborativa y Social'],
  9:['Clínica Kinesiológica Integral'],
  10:['Práctica Profesional'],
};

// Medicina: https://admision.utalca.cl/carreras/medicina/
// Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-MEDICINA']={
  1:['Matemática','Química General y Orgánica','Biología Celular y Molecular','Morfología I','Formación Inicial Transversal'],
  2:['Física Aplicada a la Medicina','Introducción a la Profesión Médica','Bioquímica Médica','Morfología II','Formación Cultural y Ciudadana'],
  3:['Bioética, Profesionalismo y Autocuidado','Bioestadística e Investigación I','Fisiología Médica I','Microbiología y Parasitología Médica','Procedimientos Clínicos Básicos','Lengua Extranjera Principiante I'],
  4:['Salud Pública y Epidemiología I','Investigación II','Fisiología Médica II','Virología e Inmunología','Genética Médica','Lengua Extranjera Principiante II'],
  5:['Farmacología Clínica I','Preclínicos Integrados','Fisiopatología Integrada I','Ética Médica','Lengua Extranjera Intermedio I'],
  6:['Farmacología Clínica II','Medicina Interna I','Fisiopatología Integrada II','Módulo Integrador de Competencias I'],
  7:['Medicina Familiar','Medicina Interna II','Geriatría'],
  8:['Psicología Médica y Psicopatología','Cirugía','Salud Digital','Medicina Física y Rehabilitación','Formación Colaborativa y Social'],
  9:['Psiquiatría','Salud Pública y Epidemiología II','Ginecología y Obstetricia','Especialidades Médico-Quirúrgicas'],
  10:['Medicina Legal','Administración y Gestión en Salud','Pediatría y Cirugía Infantil','Módulo Integrador de Competencias II'],
  11:['Internado de Medicina Interna','Internado de Pediatría','Internado de Ginecología y Obstetricia','Internado de Cirugía','Internado de Rural','Internado de Medicina Familiar y Comunitaria','Internado de Psiquiatría','Internado de Urgencias','Internado Electivo Clínico','Integrado de Título'],
};

// Nutrición y Dietética: https://admision.utalca.cl/carreras/nutricion-y-dietetica/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-NUTRICION-DIETETICA']={
  1:['Biología General','Matemáticas I','Química General','Introducción a la Nutrición y a la Dietética','Formación Inicial Transversal'],
  2:['Biología Celular','Bioestadística','Química Orgánica','Ciencias de los Alimentos','Microbiología de los Alimentos','Anatomía e Histología','Salud Pública y Epidemiología','Bromatología y Análisis Sensorial de los Alimentos','Inocuidad e Higiene de los Alimentos','Formación Cultural Ciudadana'],
  3:['Fisiología Humana','Nutrición Comunitaria y Programas Alimentarios','Bioquímica Nutricional','Técnicas Dietéticas','Evaluación Nutricional I'],
  4:['Fisiopatología y Fármacos','Planificación Alimentaria','Alimentación en el Ciclo Vital','Lengua Extranjera Principiante I','Evaluación Nutricional II'],
  5:['Dietoterapia Aplicada del Adulto I','Integración Profesional I','Nutrición Actividad Física y Deporte','Lengua Extranjera Principiante II'],
  6:['Dietoterapia Aplicada en el Adulto II','Promoción y Educación Alimentaria Nutricional','Nutrición y Envejecimiento','Lengua Extranjera Intermedio I'],
  7:['Dietoterapia Materno Infantil y del Adolescente I','Gestión en Servicios de Alimentación','Metodología y Proyectos de Investigación','Integración Profesional II'],
  8:['Dietoterapia Materno Infantil y del Adolescente II','Innovación en Alimentos y Nutrición','Investigación en Alimentos y Nutrición','Integración Profesional III','Formación Colaborativa y Social'],
  9:['Internado Profesional'],
};

// Obstetricia y Puericultura: https://admision.utalca.cl/carreras/obstetricia-y-puericultura/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-OBSTETRICIA-PUERICULTURA']={
  1:['Biología General','Anatomía e Histología','Lengua Extranjera Principiante I','Rol de Matronería en la Sociedad','Formación Inicial Transversal'],
  2:['Biología Celular','Morfología Gineco-Obstétrica','Lengua Extranjera Principiante','Salud Familiar y Comunitaria','Bioestadística Descriptiva','Bioquímica','Fisiología Humana','Lengua Extranjera Intermedio I','Fundamentos del Cuidado de Matronería','Formación Cultural y Ciudadana'],
  3:['Embriología','Fisiopatología','Microbiología','Clínica Médico Quirúrgica'],
  4:['Neonatología I','Ginecología I','Obstetricia I','Farmacología Aplicada'],
  5:['Clínica Integrada de Matronería I','Neonatalogía II','Ginecología II','Obstetricia II','Salud Pública y Epidermiología'],
  6:['Cuidados Integrados de Matronería','Ecografía Gineco-Obstétrica e Imágenes','Educación en Salud Sexual y Reproductiva'],
  7:['Clínica Integrada de Matronería II','Metodología de la Investigación','Gestión, Calidad y Seguridad en Sistemas de Salud','Bioética y Aspectos Legales de la Profesión'],
  8:['Investigación e Innovación','Gestión Estratégica del Emprendimiento en Salud','Formación Colaborativa y Social'],
  9:['Internado Profesional'],
};

// Odontología: https://admision.utalca.cl/carreras/odontologia/
// Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-ODONTOLOGIA']={
  1:['Química Aplicada a la Clínica Odontológica','Promoción y Prevención en Salud Bucal I','Conductas y Estilos de Vida Saludables','Morfología General','Formación Inicial Transversal'],
  2:['Biología Aplicada a la Clínica Odontológica','Promoción y Prevención en Salud Bucal II','Simulación Integral y Mínima Intervención en Odontología I','Morfología de Cabeza y Cuello','Formación Cultural y Ciudadana'],
  3:['Fundamentos de Enfermedades Sistémicas','Fisiología Aplicada a la Odontología','Simulación Integral y Mínima Intervención en Odontología II','Lengua Extranjera Principiante I'],
  4:['Fundamentos de Enfermedades Bucales','Clínica Odontológica Integral','Simulación Integral y Mínima Intervención en Odontología III','Lengua Extranjera Principiante II'],
  5:['Clínica Integral de la Infancia y Adolescencia I','Clínica Odontológica Integral del Adulto y Persona Mayor I','Simulación Integral y Mínima Intervención en Odontología IV','Lengua Extranjera Intermedio I'],
  6:['Epidemiología Odontológica','Gestión y Calidad Asistencial'],
  7:['Clínica Integral de la Infancia y Adolescencia II','Clínica Odontológica Integral del Adulto y Persona Mayor II','Proyecto Científico de Grado','Liderazgo y Salud Profesional'],
  8:['Odontología Comunitaria y Global','Formación Colaborativa y Social'],
  10:['Internado Asistencial'],
};

// Pedagogía en Educación General Básica con mención en Alemán: https://admision.utalca.cl/carreras/pedagogia-en-educacion-general-basica-con-mencion-en-aleman/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-GENERAL-BASICA-ALEMAN']={
  1:['Alemán 1','Introducción a la Didáctica y Metodología de la EGB','Instrumentos Curriculares','Técnicas de Teatro, de Movimiento y de la Voz','Introducción a la Observación en Aula','Formación Inicial Transversal'],
  2:['Alemán 2','Neurociencias y Psicología del Desarrollo','Teorías de Evaluación','Proyectos Pedagógicos Artísticos','Observación en Aula de la Transición EP-EGB','Formación Cultural y Ciudadana'],
  3:['Alemán 3','Educación en CCSS','Currículum y Planificación','Educación en CCNN','Fundamento del Desarrollo del Pensamiento Lógico Matemático'],
  4:['Alemán 4','Educación en Lenguaje y Comunicación','Rol del Educador/A','Indagación Bibliográfica en Teorías Pedagógicas','Práctica, Didáctica y Metodología en Español'],
  5:['Alemán 5','Educación en Música I','Metodología de la Enseñanza del Alemán Como Lengua Extranjera','Literatura y Filosofía Infantil y Juvenil','Educación en Arte'],
  6:['Alemán 6','Educación en Música II','Metodología de la Enseñanza Bilingüe y del Alemán Como Lengua Extranjera','Didáctica y Metodología EGB','Práctica, Didáctica y Metodología de la Enseñanza Bilingüe'],
  7:['Alemán 7','Estrategias de la Atención a la Diversidad e Inclusión','Educación en Matemática I','Metodología de la Investigación','Práctica, Didáctica y Metodología de la Enseñanza del Idioma Alemán'],
  8:['Alemán 8','Educación en Matemática II','Proyecto de Indagación Educativa','Formación Colaborativa y Social'],
  9:['Diálogo Pedagógico Reflexivo en Alemán','Taller Práctico I','Práctica Laboral en un Colegio DSD'],
  10:['Actualización Pedagógica','Taller Práctico II','Práctica Laboral en un Colegio DAS'],
};

// Pedagogía en Educación General Básica, mención Inglés: https://admision.utalca.cl/carreras/pedagogia-en-educacion-general-basica-mencion-ingles/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-GENERAL-BASICA-INGLES']={
  1:['Fundamentos de la Educación','Lenguaje 1: Conocimiento Disciplinar de la Lengua y Literatura en Educación Básica','Matemática 1: Conocimiento Disciplinar de Números, Patrones y Álgebra en Educación Básica','Herramientas Tecnológicas y Espacios Pedagógicos Innovadores en Educación Básica','Formación Inicial Transversal'],
  2:['Competencia Comunicativa: Aprendizaje del Inglés a Través de las Artes','Piscología del Desarrollo y Aprendizaje Escolar','Lenguaje 2: Conocimiento Disciplinar del Proceso de Lectura y Escritura Inicial en Educación Básica','Matemática 2: Conocimiento Disciplinar de Datos, Geometría y Medición en Educación Básica','Formación Cultural y Ciudadana'],
  3:['Competencia Comunicativa: Aprendizaje del Inglés a Través de las Ciencias Básicas 1','Currículo y Planificación en Educación Básica','Lenguaje 3: Conocimiento Didáctico de las Competencias Comunicativas en Educación Básica','Matemática 3: Conocimiento Didáctico de Matemática en Educación Básica'],
  4:['Competencia Comunicativa: Aprendizaje del Inglés a Través de las Ciencias Básicas 2','Práctica Inicial','Fundamentos de la Evaluación en Educación Básica','Ciencias Sociales 1: Conocimiento Disciplinar y Didáctico de Historia y Formación Ciudadana en Educación Básica'],
  5:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Estudios Culturales 1','Evaluación en Educación Básica','Ciencias Sociales 2: Conocimiento Disciplinar y Didáctico de Geografía en Educación Básica','Ciencias Naturales 1: Conocimiento Disciplinar y Didáctico de Ciencias Físicas, Químicas y de la Tierra y el Universo en Educación Básica'],
  6:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Estudios Culturales 2','Práctica Intermedia 1','Inclusión Educativa','Ciencias Naturales 2: Conocimiento Disciplinar y Didáctico de Ciencias de la Vida en Educación Básica'],
  7:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Eventos Mundiales 1','Práctica Intermedia 2','Introducción a la Metodología de la Investigación','Conocimiento Disciplinar y Didáctico de las Artes Visuales'],
  8:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Eventos Mundiales 2','Conocimiento Disciplinar y Didáctico de la Música','Orientación en Educación Básica','Proyecto de Indagación Situada','Formación Colaborativa y Social'],
  9:['Estructuras y Subsistemas Lingüísticos del Inglés','Práctica Profesional 1','Gestión Educacional','Conocimiento Disciplinar y Didáctico de Educación Física y Salud en Educación Básica','Conocimiento Disciplinar y Didáctico de la Tecnología en Educación Básica'],
  10:['Implementación del Proceso de Enseñanza y Aprendizaje del Inglés en el Ciclo Básico','Práctica Profesional 2','Desarrollo Socioemocional y Desafíos Profesionales'],
};

// Pedagogía en Educación Media en Alemán: https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-aleman/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-MEDIA-ALEMAN']={
  1:['Alemán 1','Teorías Didácticas','Introducción a la Observación en Aula','Técnicas de Teatro, de Movimiento, de la Voz','Formación Inicial Transversal'],
  2:['Alemán 2','Neurociencias y Psicología del Desarrollo','Teorías de Evaluación','Proyectos Pedagógicos Artísticos','Formación Cultural y Ciudadana'],
  3:['Alemán 3','Enseñanza del Alemán a Través de Temas Juveniles','Recursos y Tecnologías para el Aprendizaje del Alemán','Adquisición de la Primera y Segunda Lengua'],
  4:['Alemán 4','Rol del Educador/A','Indagación Bibliográfica en Teorías Pedagógicas','Práctica Inicial, Didáctica y Metodológica de la EM'],
  5:['Alemán 5','Metodología de la Enseñanza del Alemán Como Lengua Extranjera','Gestión de Proyectos en el Contexto de Idiomas Extranjeros','Planificación y Currículum Alemán'],
  6:['Alemán 6','Didáctica y Metodología del Alemán Como Lengua Extranjera en la EM','Práctica Intermedia I, Didáctica y Metodología','Teorías Lingüísticas'],
  7:['Alemán 7','Estrategias de la Atención a la Diversidad e Inclusión','Metodología de la Investigación','Práctica Intermedia II, Didáctica y Metodología'],
  8:['Alemán 8','Textos Literarios, Literatura, Cultura Alemana, "Landeskunde"','Proyecto de Indagación Educativa','Formación Colaborativa y Social'],
  9:['Formación de Examinadores DSD I Gold I','Diálogo Pedagógico Reflexivo en Alemán','Taller Práctico I','Práctica Laboral en un Colegio DSD'],
  10:['Formación de Examinadores DSD I GOLD II','Actualización Pedagógica','Taller Práctico II','Práctica Laboral en un Colegio DAS'],
};

// Pedagogía en Educación Media en Biología y Química: https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-biologia-y-quimica/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-MEDIA-BIOLOGIA-QUIMICA']={
  1:['Identidad Profesional Docente','Fundamentos Químicos I','Fundamentos Biológicos I','Fundamentos de la Matemática I','Fundamentos de la Física I','Formación Inicial Transversal'],
  2:['Bases Psicológicas del Aprendizaje','Fundamentos Químicos II','Fundamentos Biológicos II','Fundamentos de la Matemática II','Fundamentos de la Física II','Formación Cultural y Ciudadana'],
  3:['Diversidad e Inclusión en el Contexto Escolar','Química Inorgánica','Morfofisiología y Sistemática Animal y Vegetal','Lengua Extranjera Principiante I','Epistemología y Aprendizaje de las Ciencias'],
  4:['Práctica Inicial','Química Orgánica I','Sistemas Microbiológicos','Lengua Extranjera Principiante II','Enfoques Didácticos Aplicados al Aula','Competencia Digital y Nuevas Tecnologías'],
  5:['Diseño, Desarrollo y Evaluación del Currículum de Ciencias','Química Orgánica II','Bioquímica','Lengua Extranjera Intermedio I','Didáctica de las Ciencias'],
  6:['Evaluación para y del Aprendizaje','Fisicoquímica I','Biología Molecular','Estadística y Probabilidades para la Formación Docente','Didáctica de la Biología','Práctica Intermedia de la Biología'],
  7:['Metodología de la Investigación Educativa','Fisicoquímica II','Ecología y Biodiversidad','Práctica Intermedia de la Química','Didáctica de la Química'],
  8:['Trabajo de Grado','Análisis Químico Instrumental','Genética y Evolución','Práctica de Investigación e Innovación','Formación Colaborativa y Social'],
  9:['Desarrollo Personal y Social del Estudiantado','Ciencia Ciudadana: Química','Ciencia Ciudadana: Biología','Práctica Profesional I'],
  10:['Profundización de Competencias Profesionales','Práctica Profesional II'],
};

// Pedagogía en Educación Media en Inglés: https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-ingles/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-MEDIA-INGLES']={
  1:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Estudios Culturales I','Profesión Docente en el Contexto Chileno','Análisis Funcional de la Lengua Inglesa I: Fonética y Fonología','Competencias Digitales','Formación Inicial Transversal'],
  2:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Estudios Culturales II','Psicología y Neurociencia del Desarrollo','Análisis Funcional de la Lengua Inglesa II: Gramática','Teatro y Literatura Juvenil para la Enseñanza-Aprendizaje del Inglés','Formación Cultural y Ciudadana'],
  3:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Eventos Mundiales I','Psicología y Neurociencia en la Adolescencia','Análisis Funcional de la Lengua Inglesa III: Semántica y Pragmática','Adquisición de Segundas Lenguas'],
  4:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Eventos Mundiales II','Currículum y Planificación de la Enseñanza del Inglés','Práctica Inicial','Enfoques y Metodologías de Enseñanza-Aprendizaje del Inglés'],
  5:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Literatura y Sociedad I','Evaluación del Aprendizaje','Implementación de Experiencias de Aprendizaje en el Aula de Inglés','Análisis y Uso de Recursos Didácticos para la Enseñanza del Inglés'],
  6:['Competencia Comunicativa: Aprendizaje del Inglés a Través de Literatura y Sociedad II','Métodos y Técnicas de Investigación Cualitativa y Cuantitativa','Práctica Intermedia I','Ambientes de Aprendizaje'],
  7:['Competencia Comunicativa: Inglés Como Lengua Internacional','Metodología de la Indagación Situada','Práctica Intermedia II','Inclusión Educativa'],
  8:['Competencia Comunicativa: Tópicos en Inglés Como Lengua Extranjera','Proyecto de Grado','Evaluación del Aprendizaje en Inglés Como Lengua Extranjera','Orientación del Adolescente','Formación Colaborativa y Social'],
  9:['Competencia Comunicativa: Tendencias Educativas del Siglo XX y XXI','Consejo de Curso y Práctica Profesional I'],
  10:['Práctica Profesional II','Desarrollo Profesional Docente'],
};

// Pedagogía en Educación Media en Matemática y Física: https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-matematica-y-fisica/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-MEDIA-MATEMATICA-FISICA']={
  1:['Identidad Profesional Docente','Geometría I','Fundamentos de la Matemática','Física General I','Métodos Experimentales para la Física','Formación Inicial Transversal'],
  2:['Bases Psicológicas del Aprendizaje','Epistemología y Aprendizaje de la Matemática y Física','Geometría II','Cálculo Diferencial','Física General II','Formación Cultural y Ciudadana'],
  3:['Diversidad e Inclusión en el Contexto Escolar','Currículum Escolar de Matemática y Física','Álgebra Lineal','Cálculo Integral','Física General III','Lengua Extranjera Principiante I'],
  4:['Taller Simulado de Prácticas Docentes en Matemática y Física','Geometría III','Cálculo en Varias Variables','Mecánica Clásica','Lengua Extranjera Principiante II'],
  5:['Desarrollo de Ambientes Propicios para el Aprendizaje','Didáctica de la Matemática','Álgebra Abstracta I','Métodos Matemáticos para la Física','Electricidad y Magnetismo','Lengua Extranjera Intermedio I'],
  6:['Evaluación del Aprendizaje','Práctica Inicial de la Matemática y su Didáctica','Didáctica de la Física','Probabilidad','Ondas y Óptica'],
  7:['Metodología de la Investigación Educativa','Práctica Inicial de la Física y su Didáctica','Álgebra Abstracta II','Estadística','Fluidos y Termodinámica'],
  8:['Trabajo de Grado','Práctica de Investigación en el Aula','Didáctica de la Matemática y de la Física','Física Moderna I','Formación Colaborativa y Social'],
  9:['Desarrollo Personal y Social del Estudiantado','Práctica Intensiva de la Matemática y de la Física','Algoritmos y Programación','Física Moderna II','Elementos de Geofísica y Astronomía'],
  10:['Taller de Aplicaciones Matemática y Física en el Aula','Práctica Profesional'],
};

// Pedagogía en Educación Parvularia con mención en Alemán: https://admision.utalca.cl/carreras/pedagogia-en-educacion-parvularia-con-mencion-en-aleman/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-PARVULARIA-ALEMAN']={
  1:['Alemán 1','Introducción a la Didáctica y Metodología de la Educación Parvularia','Técnicas de Teatro, de Movimiento y de la Voz','Introducción a la Observación en Aula','Formación Inicial Transversal'],
  2:['Alemán 2','Neurociencias y Psicología del Desarrollo','Expresión Plástica y Creatividad','Proyectos Pedagógicos Artísticos','Observación en Aula de la Transición EP-EGB','Formación Cultural y Ciudadana'],
  3:['Alemán 3','Lenguaje y Comunicación para la Educación Parvularia','Comprensión del Entorno Sociocultural','Exploración del Entorno Natural','Fundamento del Desarrollo del Pensamiento Lógico Matemático'],
  4:['Alemán 4','Rol del Educador/A','Psicología de la Primera Infancia','Indagación Bibliográfica en Teorías Pedagógicas','Práctica en Nivel Sala Cuna y Nivel Medio'],
  5:['Alemán 5','Educación en Música I','Metodología de la Enseñanza del Alemán Como Lengua Extranjera','Literatura y Filosofía para la Educación Parvularia','Didáctica y Metodología'],
  6:['Alemán 6','Educación en Música II','Evaluación','Desarrollo del Pensamiento Matemático','Práctica Nivel de Transición'],
  7:['Alemán 7','Desarrollo Personal y Social','Metodología de la Investigación','Práctica en Nivel Transición Alemán'],
  8:['Alemán 8','Inclusión y Diversidad','Proyecto de Indagación Educativa','Formación Colaborativa y Social'],
  9:['Diálogo Pedagógico Reflexivo en Alemán','Taller Práctico I','Práctica Laboral en un Jardín Infantil de un Colegio DSD'],
  10:['Actualización Pedagógica','Taller Práctico II','Práctica Laboral en un Jardín Infantil de un Colegio DAS'],
};

// Pedagogía en Educación Parvularia mención en Inglés: https://admision.utalca.cl/carreras/pedagogia-en-educacion-parvularia-mencion-en-ingles/
MALLAS_UTAL_EXTRA['UTAL-PEDAGOGIA-EDUCACION-PARVULARIA-INGLES']={
  1:['Salud y Respuestas a Emergencias en Educación Parvularia','Fundamentos de la Educación Parvularia','Psicología del Desarrollo Infantil','Alfabetización Digital','Formación Inicial Transversal'],
  2:['Aprendizaje del Inglés a Través de las Artes en la Primera Infancia','Currículum en Educación Parvularia','Teorías del Aprendizaje en la Primera Infancia','Inclusión en Educación Parvularia','Formación Cultural y Ciudadana'],
  3:['Aprendizaje del Inglés a Través de Estudios Culturales en la Primera Infancia','Interacciones y Ambiente para el Aprendizaje en Educación Parvularia','Planificación en Educación Parvularia','Evaluación en Educación Parvularia'],
  4:['Aprendizaje del Inglés a Través de las Ciencias Naturales en la Primera Infancia','Práctica Inicial','Teoría y Didáctica del Desarrollo Personal y Social en Educación Parvularia','Teoría y Didáctica del Lenguaje y la Comunicación en Educación Parvularia'],
  5:['Aprendizaje del Inglés a Través de las Ciencias Sociales en la Primera Infancia','Teoría y Didáctica de la Matemática en Educación Parvularia','Teoría y Didáctica de la Comprensión del Entorno Sociocultural en Educación Parvularia','Introducción a la Investigación Educativa'],
  6:['Aprendizaje del Inglés a Través de la Historia Universal en la Primera Infancia','Práctica Intermedia I','Teoría y Didáctica de la Comprensión del Entorno Natural y la Sustentabilidad','Metodologías de la Investigación'],
  7:['Aprendizaje del Inglés a Través de Temas Contemporáneos en la Primera Infancia','Práctica Intermedia II','Familia y Comunidades Educativas y Territoriales','Articulación y Transición en Educación Parvularia','Indagación Situada'],
  8:['Metodologías de Enseñanza del Inglés para la Primera Infancia','Gestión y Liderazgo en Contextos Diversos en Educación Parvularia','Teoría y Didáctica del Lenguaje Artístico en Educación Parvularia','Proyecto de Grado','Formación Colaborativa y Social'],
  9:['Diseño de Experiencias Pedagógicas en Inglés para la Primera Infancia','Atención a la Diversidad en Educación Parvularia','Práctica Profesional I'],
  10:['Implementación del Proceso Enseñanza-Aprendizaje del Inglés en la Primera Infancia','Práctica Profesional II','Gestión de Ámbitos Tecnológicos en Educación Parvularia'],
};

// Psicología: https://admision.utalca.cl/carreras/psicologia/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-PSICOLOGIA']={
  1:['Introducción a la Práctica de la Psicología','Biología del Sistema Nervioso','Matemáticas Básicas','Psicología del Desarrollo Humano I','Formación Inicial Transversal'],
  2:['Identidad y Rol Profesional en Psicología','Procesos Psicológicos Fundamentales I','Fundamentos de Investigación en Psicología','Psicología del Desarrollo Humano II','Matemáticas I','Competencias Profesionales para el Rol Social en Psicología','Procesos Psicológicos Fundamentales II','Métodos de Investigación en Psicología I','Psicología del Desarrollo Humano III','Formación Cultural y Ciudadana'],
  3:['Desafíos Éticos para la Práctica Psicológica I','Procesos Psicológicos Integrativos','Métodos de Investigación en Psicología II','Psicología Social','Lengua Extranjera Principiante I'],
  4:['Desafíos Éticos para la Práctica Psicológica II','Neuropsicología','Métodos de Investigación en Psicología III','Psicología de la Personalidad','Lengua Extranjera Principiante II'],
  5:['Perspectivas Aplicadas de la Psicología','Psicopatología','Psicometría','Procesos Grupales','Lengua Extranjera Intermedio I'],
  6:['Diseño y Evaluación de Intervenciones en Psicología','Evaluación de Diferencias Individuales','Módulo de Integración de Competencias en Investigación','Fundamentos y Modelos del Diagnóstico Psicológico'],
  7:['Formación Profesional Clínica I','Formación Profesional Educacional I','Formación Profesional Socio-Comunitaria I','Formación Profesional Organizacional I'],
  8:['Formación Profesional Clínica II','Formación Profesional Educacional II','Formación Profesional Socio-Comunitaria II','Formación Profesional Organizacional II','Formación Colaborativa y Social'],
  9:['Desempeño Integrado de Competencias: Promoción y Prevención'],
  10:['Desempeño Integrado de Competencias: Práctica Profesional','Módulo de Integración de Competencias Profesionales para la Psicología'],
};

// Química y Farmacia: https://admision.utalca.cl/carreras/quimica-y-farmacia/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero.
MALLAS_UTAL_EXTRA['UTAL-QUIMICA-FARMACIA']={
  1:['Introducción a la Química y Farmacia','Introducción a la Química','Matemáticas Básicas','Biología General','Formación Inicial Transversal'],
  2:['Fundamentos de la Física I','Química General I','Matemáticas I','Biología Celular I','Salud Pública','Fundamentos de la Física II','Química General II','Matemáticas II','Biología Celular II','Formación Cultural y Ciudadana'],
  3:['Química Orgánica','Química Analítica','Bioestadística','Morfofisiología','Lengua Extranjera Principiante I'],
  4:['Química Orgánica Avanzada','Análisis Instrumental','Fisicoquímica para Farmacia','Bioquímica','Lengua Extranjera Principiante II'],
  5:['Botánica y Farmacognosia','Farmacología I','Tecnología Farmacéutica','Fisiopatología','Lengua Extranjera Intermedio I'],
  6:['Química Medicinal I','Farmacología II','Tecnología Farmacéutica y Cosmética'],
  7:['Química Medicinal II','Bromatología y Nutrición','Biofarmacia y Farmacocinética'],
  8:['Toxicología','Biotecnología Farmacéutica','Farmacia Clínica','Formación Colaborativa y Social'],
  9:['Farmacia Comunitaria y Práctica Profesional','Gestión de Calidad','Innovación y Proyectos','Farmacia Asistencial','Legislación Farmacéutica'],
  10:['Trabajo de Título I','Trabajo de Título II'],
};

// Técnico Superior en Administración: https://admision.utalca.cl/carreras/tecnico-superior-en-administracion/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-TECNICO-SUPERIOR-ADMINISTRACION']={
  1:['Matemáticas Básicas Aplicadas','Estructura y Dinámica de la Empresa y Estrategia Aplicada','Fundamentos de Economía en la Empresa','Herramientas Tecnológicas para la Gestión de Datos','Formación Inicial Transverlsa I'],
  2:['Formación Dual I Centro de Aprendizajes','Matemática Financiera','Operaciones Contables para Estados Financieros','Herramientas Tecnológicas de Software para la Gestión y ERP','Formación Inicial Transversal II','Formación Dual II Centro de Aprendizajes','Análisis Estadístico de Datos','Estados Financieros para la Toma de Decisiones','Herramientas Tecnológicas Aplicaciones I.A','Lengua Extranjera A1'],
  3:['Formación Dual III','Gestión de Personas','Marketing Digital y CRM','Lengua Extranjera A2-I','Habilidades para las Relaciones Interpersonales'],
  4:['Formación Dual IV Centro de Aprendizajes','Presupuestos Operacionales','Gestión de Costos','Lengua Extranjera A2-II','Innovación y Emprendimiento','Legislación Tributaria','Protocolos de Control de Gestión','Responsabilidad Social'],
  5:['Práctica Profesional'],
};

// Técnico Superior en Turismo Enológico: https://admision.utalca.cl/carreras/tecnico-superior-en-turismo-enologico/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-TECNICO-SUPERIOR-TURISMO-ENOLOGICO']={
  1:['Matemáticas Básicas Aplicadas','Geografía Vitivinícola de Chile y del Mundo','Herramientas Tecnológicas para la Gestión de Datos','Producción de Vinos Blancos y Tintos','Formación Inicial Transversal I'],
  2:['Formación Dual I Centro de Aprendizaje','Crianza y Evolución del Vino','Herramientas Tecnológicas Aplicaciones ERP e IA','Lengua Extranjera A1','Formación Inicial Transversal II','Formación Dual II Centros de Aprendizaje','Viticultura y Zonificación Vitivinícola','Diseño de Experiencias Enoturísticas Sostenibles','Cata de Vino I','Lengua Extranjera A2-I'],
  3:['Formación Dual III Centros de Aprendizaje','Cata de Vino II y Maridaje','Gestión de Experiencias Enoturísticas Sostenibles','Lengua Extranjera A2-II','Habilidades para las Relaciones Interpersonales'],
  4:['Formación Dual IV Centros de Aprendizaje','Normativa Laboral, Sanitaria y Prevención de Riesgos','Plan de Negocios Enoturísticos Sostenibles','Lengua Extranjera para el Enoturismo I','Lengua Extranjera para el Enoturismo II','Innovación y Emprendimiento','Marketing Digital y Comercialización Enoturística','Responsabilidad Social'],
  5:['Práctica Profesional'],
};

// Técnico Superior en Vinificación y Enología: https://admision.utalca.cl/carreras/tecnico-superior-en-vinificacion-y-enologia/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-TECNICO-SUPERIOR-VINIFICACION-ENOLOGIA']={
  1:['Sistema de Producción y Cadena de Producción Vitivinícola','Fundamentos de Bioquímica Enológica','Matemáticas Básicas Aplicadas','Producción de Vinos Blancos y Tintos','Formación Inicial Transversal I'],
  2:['Operaciones y Equipamiento de Bodega','Crianza y Evolución del Vino','Herramientas Tecnológicas para la Gestión de Datos','Formación Dual I: Centros de Aprendizaje','Formación Inicial Transversal II','Tratamiento y Acondicionamiento del Vino','Laboratorio Enológico','Envasado y Embotellado del Vino','Gestión Digital de Procesos Vitivinícolas','Formación Dual II: Centros de Aprendizaje'],
  3:['Habilidades para las Relaciones Interpersonales','Lengua Extranjera A1','Análisis Sensorial y Cata Enológica','Normativa Vitivinícola y Sostenibilidad','Práctica Integrada I: Tutores de Vendimia'],
  4:['Lengua Extranjera A2-I','Gestión Operacional y Seguridad Vitivinícola','Vitivinicultura Sostenible y Patrimonio Territorial','Práctica Integrada II: Proyecto Vitivinícola','Responsabilidad Social','Lengua Extranjera A2-II','Innovación y Emprendimiento','Producción de Vinos Especiales y Destilados'],
  5:['Práctica Profesional'],
};

// Técnico Superior en Viticultura: https://admision.utalca.cl/carreras/tecnico-superior-en-viticultura/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-TECNICO-SUPERIOR-VITICULTURA']={
  1:['Sistemas de Producción y Cadena de Producción Vitivinícola','Botánica y Fisiología de la Vid','Matemáticas Básicas Aplicadas','Cosecha y Manejo de la Uva','Formación Inicial Transversal I'],
  2:['Manejo de Suelo, Nutrición y Riego del Viñedo','Poda y Estructura de Formación del Viñedo','Herramientas Tecnológicas para la Gestión de Datos','Formación Dual I: Centros de Aprendizaje','Formación Inicial Transversal II','Control Fitosanitario del Viñedo','Manejo de Canopia y Monitoreo Vitícola','Establecimiento y Reconversión Varietal del Viñedo','Gestión Digital de Procesos Vitivinícolas','Formación Dual II: Centros de Aprendizaje'],
  3:['Lengua Extranjera A1','Calidad y Análisis de la Uva','Normativa Vitivinícola y Sostenibilidad','Práctica Integrada I: Tutores de Vendimia','Habilidades para las Relaciones Interpersonales'],
  4:['Lengua Extranjera A2-I','Gestión Operacional y Seguridad Vitivinícola','Vitivinicultura Sostenible y Patrimonio Territorial','Práctica Integrada II: Proyecto Vitivinícola','Lengua Extranjera A2-II','Innovación y Emprendimiento','Cambio Climático y Adaptación del Viñedo','Responsabilidad Social'],
  5:['Práctica Profesional'],
};

// Tecnología Médica: https://admision.utalca.cl/carreras/tecnologia-medica/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-TECNOLOGIA-MEDICA']={
  1:['Química General','Biología General','Anatomía General','Bases para el Laboratorio Clínico','Formación Inicial Transversal'],
  2:['Química Orgánica','Biología Celular','Fisiología I','Matemáticas I','Química Analítica e Instrumental','Bioquímica','Fisiología II','Matemáticas II','Formación Cultural y Ciudadana'],
  3:['Salud Pública','Bases para el Diagnóstico Clínico Molecular','Fisiopatología','Lengua Extranjera Principiante I'],
  4:['Fundamentos Preanalíticos para el Laboratorio Clínico','Diagnóstico Clínico Molecular','Inmunología Clínica','Lengua Extranjera Principiante II'],
  5:['Bioquímica Aplicada','Farmacología','Epidemiología y Bioestadística','Lengua Extranjera Intermedio I'],
  6:['Química Clínica','Hematología I','Control de Calidad en el Laboratorio Clínico'],
  7:['Microbiología','Hematología II','Parasitología Clínica','Memoria de Grado I'],
  8:['Microbiología Clínica I','Inmunohematología','Administración en Salud','Memoria de Grado II','Formación Colaborativa y Social'],
  9:['Microbiología Clínica II','Medicina Transfusional','Gestión de Laboratorio','Módulo Integrador Profesional'],
  10:['Internado Clínico'],
};

// Terapia Ocupacional: https://admision.utalca.cl/carreras/terapia-ocupacional/
// Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par.
MALLAS_UTAL_EXTRA['UTAL-TERAPIA-OCUPACIONAL']={
  1:['Introducción a la Terapia Ocupacional','Biología I','Bases Antropológicas','Creatividad y Experiencias Terapéuticas','Formación Inicial Transversal'],
  2:['Bases Epistemológicas de la Terapia Ocupacional','Anatomía General','Psicología General','Salud Pública y Epidemiología','Biología II','Modelos de Intervención I','Anatomía Aplicada','Curso de Vida I','Terapia Ocupacional Basada en la Evidencia','Formación Cultural y Ciudadana'],
  3:['Modelos de Intervención II','Fisiología Humana','Curso de Vida II','Lengua Extranjera Principiante I'],
  4:['Evaluación y Diagnóstico Ocupacional','Biomecánica y Movimiento Humano','Grupos y Organizaciones','Lengua Extranjera Principiante II'],
  5:['Proceso de Intervención Ocupacional','Neurociencias y Neurología en Terapia Ocupacional','Salud Mental y Psiquiatría en Terapia Ocupacional','Lengua Extranjera Intermedio I'],
  6:['Terapia Ocupacional en Niñeces y Juventudes','Traumatología y Reumatología en Terapia Ocupacional','Acción Comunitaria en Terapia Ocupacional','Módulo Integrador de Competencias'],
  7:['Terapia Ocupacional en Adulteces','Tecnologías Asistivas para la Ocupación','Métodos de Investigación en Terapia Ocupacional I','Políticas Públicas'],
  8:['Terapia Ocupacional en Personas Mayores','Terapia Ocupacional Aplicada a Contextos Clínicos, Educativos y Organizacionales','Métodos de Investigación en Terapia Ocupacional II','Innovación para la Transformación Social','Formación Colaborativa y Social'],
  9:['Práctica Profesional I','Trabajo de Título I'],
  10:['Práctica Profesional II','Trabajo de Título II','Práctica Profesional III','Trabajo de Título III'],
};
