// Mallas curriculares USACH, una por carrera. Se carga BAJO DEMANDA igual que
// las de las otras universidades: solo le sirve a quien estudia en la
// Universidad de Santiago de Chile.
//
// Trae las 55 carreras cuya malla oficial se pudo leer completa. Sale del PDF
// «Descargar Malla» de cada ficha de admisión
// (admision.usach.cl/busca-tu-carreras, leído el 2026-12-13; Terapia
// Ocupacional, el 2026-12-17; Ingeniería Estadística, el 2026-12-18; Gestión
// de Personas, el 2026-12-21; Medicina, el 2026-12-21; Pedagogía en Educación
// General Básica, el 2026-12-22; Pedagogía en Educación Física, el
// 2026-12-23), que viene sin siglas ni créditos. El resto de la oferta se declara por su
// nombre y los ramos se agregan a mano; cuáles y por qué: docs/mallas-usach.md.
//
// El semestre y el nombre son los del PDF. Solo SUGIEREN los ramos del
// semestre: el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no
// nombran un curso (electivos, prácticas sueltas, titulación). Los internados,
// seminarios y talleres con nombre sí quedan: son cursos con nota.
//
// Se corrigieron solo erratas evidentes del PDF (p. ej. «Programacióm»,
// «Estatégica», «Ling ü ística»); la lista completa está en el doc.
var MALLAS_USACH_EXTRA={};


// Administración Pública · 16034_ADMINISTRACIÓN PÚBLICA.pdf
MALLAS_USACH_EXTRA['USACH-ADMINISTRACION-PUBLICA']={
  1:['Introducción a la Administración Pública','Introducción al Derecho','Introducción a las Ciencias Sociales','Contabilidad Pública I','Matemática I','Taller de Habilidades I'],
  2:['Teoría Administrativa','Derecho Constitucional','Sociología','Contabilidad Pública II','Matemática II','Taller de Habilidades II'],
  3:['Teoría de la Organización','Derecho Administrativo I','Ciencia Política I','Microeconomía','Estadísticas I','Inglés I'],
  4:['Comportamiento Organizacional','Derecho Administrativo II','Ciencia Política II','Macroeconomía','Estadísticas II','Inglés II'],
  5:['Planificación Estratégica','Administración Local','Políticas Públicas I','Microeconomía Intermedia','Metodología de la Investigación','Inglés III'],
  6:['Diseño Organizacional','Planificación y Desarrollo Regional','Políticas Públicas II','Economía del Sector Público','Técnicas de Investigación I','Inglés IV'],
  7:['Control de gestión','Gestión de Personas en el Sector Público I','Finanzas Públicas','Evaluación de Proyectos','Técnicas de Investigación II','Inglés V'],
  8:['Gestión Directiva','Gestión de Personas en el Sector Público II','Economía del Desarrollo','Administración Presupuestaria','Inglés VI'],
  10:['Taller de Habilidades III'],
};

// Analista en Computación Científica · 16046_ANALISTA EN COMPUTACIÓN CIENTIFICA.pdf
MALLAS_USACH_EXTRA['USACH-ANALISTA-EN-COMPUTACION-CIENTIFICA']={
  1:['Álgebra I','Cálculo I','Computación I','Introducción a la Ingeniería en Ciencia de la Computación','Inglés I'],
  2:['Álgebra II','Cálculo II','Estructuras de Datos','Español I','Inglés II'],
  3:['Álgebra Lineal','Cálculo III','Introducción a la Física','Paradigmas de Programación','Inglés III'],
  4:['Arquitectura de Computadores','Probabilidad y Estadística','Programación Avanzada','Matemática Discreta','Inglés IV'],
  5:['Fundamentos de Ciencia de la Computación I','Sistemas Operativos','Modelamiento de Bases de Datos','Estadística II','Lógica Computacional'],
  6:['Fundamentos de Ciencia de la Computación II','Modelamiento de Bases de Datos Científicas','Comunicación de Computadores','Algoritmos Distribuidos','Ingeniería de Software I'],
  7:['Metodología de la Investigación I','Simulación Computacional','Ingeniería de Software II'],
  8:['Metodología de la Investigación II','Ética en Ciencia de la Computación','Ingeniería de Software III'],
  9:['Seminario de Título I','Evaluación de Proyectos Informáticos'],
  10:['Seminario de Título II','Innovación y Emprendimiento','Gestión de la Tecnología'],
};

// Arquitectura · 16070_ARQUITECTURA.pdf
MALLAS_USACH_EXTRA['USACH-ARQUITECTURA']={
  1:['Taller de Diseño I','Teoría del Diseño I','Geometría y dibujo análogo','Pensamiento lógico matemático','Gestión del conocimiento I','Inglés I'],
  2:['Taller de Diseño II','Teoría del Diseño II','Medios digitales I','Física ambiental','Gestión del conocimiento II','Inglés II'],
  3:['Taller de Diseño Arquitectónico I','Teoría del Diseño Arquitectónico I','Medios digitales II','Tecnologías constructivas I','Inglés III'],
  4:['Taller de Diseño Arquitectónico II','Teoría del Diseño Arquitectónico II','Medios digitales III','Tecnologías constructivas II','Inglés IV'],
  5:['Taller de Diseño Arquitectónico III','Metodología de la investigación I','Coordinación de sistemas I'],
  6:['Taller de Diseño Arquitectónico IV','Metodología de la investigación II','Coordinación de sistemas II'],
  7:['Taller de Diseño Arquitectónico V','Diseño y gestión urbanos I','Coordinación de sistemas III'],
  8:['Taller de Diseño Arquitectónico VI','Diseño y gestión urbanos II','Coordinación de sistemas IV'],
  9:['Taller de Diseño Arquitectónico VII'],
  10:['Anteproyecto de Título','Taller de Diseño Arquitectónico VIII'],
  11:['Taller de Diseño Arquitectónico IX'],
};

// Astrofísica con Mención en Ciencia de Datos · 16108_ASTROFÍSICA CON MENCIÓN EN CIENCIA DE DATOS.pdf
MALLAS_USACH_EXTRA['USACH-ASTROFISICA-CON-MENCION-EN-CIENCIA-DE-DATOS']={
  1:['Introducción a la Física I','Bases Matemáticas para la Física I','Bases Matemáticas para la Ciencia de Datos I','Física Computacional I','Introducción a la Astrofísica','Inglés I','Gestión Personal'],
  2:['Introducción a la Física II','Bases Matemáticas para la Física II','Bases Matemáticas para la Ciencia de Datos II','Física Computacional II','Introducción a la Ciencia de Datos','Inglés II','Comunicación Científica'],
  3:['Mecánica Newtoniana','Cálculo Vectorial','Ecuaciones Diferenciales','Física Computacional III','Desarrollo de Software','Inglés III'],
  4:['Electromagnetismo','Termodinámica','Introducción a la Estadística Moderna','Física Computacional IV','Proyecto de Especialidad','Inglés IV'],
  5:['Física de Medios Continuos','Física Moderna','Métodos Matemáticos para la Física I','Inferencia y Modelos Estadísticos','Astrofísica Observacional','Instrumentación Astronómica y Espacial'],
  6:['Mecánica Clásica','Electrodinámica','Métodos Matemáticos para la Física II','Estructura y Base de Datos','Astrofísica Estelar'],
  7:['Mecánica Cuántica','Mecánica Estadística','Astrofísica y Big Data','Modelamiento en Astrofísica'],
  8:['Procesos Radiativos y Difusivos','Astrofísica Galáctica y Cosmología'],
};

// Bioquímica · 16041_BIOQUIMICA.pdf
MALLAS_USACH_EXTRA['USACH-BIOQUIMICA']={
  1:['Química General I','Biología Celular I','Matemáticas I','Introducción a la Bioquímica','Inglés I'],
  2:['Química General II','Biología Celular II','Matemáticas II','Física','Inglés II'],
  3:['Química Orgánica I','Fisicoquímica I','Química Inorgánica','Biofísica','Bioestadística','Inglés III'],
  4:['Química Orgánica II','Fisicoquímica II','Química Analítica','Unidad de Investigación I','Inglés IV'],
  5:['Fisiología Animal','Bioquímica I','Análisis Instrumental','Genética'],
  6:['Química Fisiológica','Bioquímica II','Biología Molecular','Microbiología'],
  7:['Técnicas de Biología Molecular','Bioquímica Vegetal','Inmunología'],
  8:['Unidad de Investigación II','Formulación y Gestión de Proyectos Científicos','Bioquímica Clínica','Laboratorio Clínico'],
  9:['Gestión de Calidad en Laboratorios','Tesis I'],
  10:['Tesis II'],
};

// Contador Público y Auditor (Diurno) · 16063_CONTADOR PUBLICO Y AUDITOR.pdf
MALLAS_USACH_EXTRA['USACH-CONTADOR-PUBLICO-Y-AUDITOR-DIURNO']={
  1:['Herramientas Computacionales','Matemáticas I','Introducción a la Administración','Derecho de Empresas I','Introducción a la Economía','Introducción al Medio Profesional','Inglés Básico I'],
  2:['Fundamentos de Contabilidad','Matemáticas II','Administración y Modelo de Gestión','Derecho de Empresas II','Introducción a la Microeconomía','Inglés Básico II'],
  3:['Procesos Contables I','Matemáticas III','Planificación y Dirección Estratégica','Derecho Tributario I','Introducción a la Macroeconomía','Fundamentos de Programación','Inglés Básico III'],
  4:['Procesos Contables II','Probabilidad y Estadística','Fundamentos de Costos','Derecho Tributario II','Base de Datos','Inglés Básico IV'],
  5:['Procesos Contables III','Estadística Inferencial','Costos para la toma de decisiones','Derecho Tributario III','Técnicas informáticas de extracción y análisis de datos','Control Interno, Gobernanza y Riesgo'],
  6:['Formulación y Preparación de Estados Contables','Introducción a las Finanzas','Presupuestos','Derecho Tributario IV','Modelamiento de Procesos de Negocios','Fundamentos de Auditoría y Ética'],
  7:['Contabilidad Especial','Auditoría Financiera','Control de Gestión','Aplicación de sistemas de información contable','Modelos de regresión','Formulación, evaluación y valorización de empresas'],
  8:['Contabilidad Gubernamental','Finanzas Corporativas','Auditoría Interna','Investigación contable','Gestión y auditoría de sistemas información','Inglés Técnico I'],
  9:['Seminario de Titulación I','Juego de Empresas'],
  10:['Seminario de Titulación II','Inglés Técnico II'],
};

// Derecho · 16100_DERECHO.pdf
MALLAS_USACH_EXTRA['USACH-DERECHO']={
  1:['Introducción al Derecho I','Instituciones del Derecho Romano','Introducción a la Microeconomía','Historia del Derecho I','Derecho Político','Expresión Oral y Escrita'],
  2:['Introducción al Derecho II','Derecho Constitucional I','Introducción a la Macroeconomía','Historia del Derecho II','Fundamentos Filosóficos del Derecho','Inglés I'],
  3:['Derecho Civil I','Derecho Procesal I','Derecho Constitucional II','Derecho Económico I','Derecho Internacional Público','Inglés II'],
  4:['Derecho Civil II','Derecho Procesal II','Derecho Penal I','Derecho Económico II','Derecho del Trabajo I','Argumentación Jurídica','Inglés III'],
  5:['Derecho Civil III','Derecho Procesal III','Derecho Penal II','Derecho Comercial I','Derecho del Trabajo II','Derecho Administrativo I','Inglés IV'],
  6:['Derecho Civil IV','Derecho Procesal IV','Derecho Penal III','Derecho Comercial II','Integrador I: Clínica Jurídica I','Derecho Administrativo II','Inglés Jurídico'],
  7:['Derecho Civil V','Derecho Procesal V','Derecho Penal IV','Derecho Comercial III','Contabilidad'],
  8:['Derecho Civil VI','Derecho Procesal VI','Derecho Tributario I','Integrador II: Clínica Jurídica II'],
  9:['Derecho Civil VII','Seminario de Investigación Jurídica','Derecho Minero I','Derecho del Medioambiente y Recursos Naturales','Derecho de la Seguridad Social','Propiedad Intelectual e Industrial'],
  10:['Derecho Internacional Privado y Solución de Controversias Internacionales','Ética Profesional','Integrador III: Seminario Examen de Grado'],
};

// Diseño en Comunicación Visual · 16106_DISENO EN COMUNICACION VISUAL_0.pdf
MALLAS_USACH_EXTRA['USACH-DISENO-EN-COMUNICACION-VISUAL']={
  1:['Fundamentos del Arte','Geometría Descriptiva','Taller Formativo Universitario','Expresión Visual','Sintaxis de la Imagen','Teoría de la Comunicación','Laboratorio de Introducción a la Comunicación Visual'],
  2:['Historia del Diseño','Estructura y Perspectiva','Inglés I','Gráfica de la Representación','Gráfica Digital','Metodología de la Creatividad','Laboratorio de Comunicación Visual'],
  3:['Fotografía','Inglés II','Tipografía','Metodología de la Investigación','Gestión de la Creatividad','Semiótica de la Imagen','Laboratorio de Diseño Integrado'],
  4:['Inglés III','Diseño y Producción Editorial','Marketing','Creación y Desarrollo de Productos','Comunicación Estratégica','Laboratorio de Diseño de Sistemas Gráficos'],
  5:['Sociología Crítica de Diseño','Inglés IV','Diseño de Información','Branding','Diseño y Usabilidad','Laboratorio de Diseño Social Centrado en el Usuario'],
  6:['Diseño, Imaginario Social y Patrimonio','Diseño de Interacción Digital','Realización Audiovisual y Medial','Evaluación y Gestión de Proyectos','Diseño e Innovación','Laboratorio de Diseño Digital Educativo'],
  7:['Deconstrucción y Diseño','Diseño Inclusivo','Arquigrafía y Espacio Antropométrico','Discurso y Argumentación','Seminario I Disciplinar'],
  8:['Proyecto de Investigación Social','Planificación y Gestión de Negocios','Ética y Derecho de Propiedad Intelectual e Industrial','Liderazgo y Emprendimiento','Comunicación y Nuevas Tendencias','Seminario II Proyecto Profesional'],
};

// Enfermería · 16092_ENFERMERIA.pdf
MALLAS_USACH_EXTRA['USACH-ENFERMERIA']={
  1:['Química General','Biología','Anatomía','Introducción a la Enfermería I','Taller de Desarrollo Integral','Sociología','Inglés I'],
  2:['Bioquímica','Agentes Biológicos en Salud-Enfermedad','Fisiología','Introducción a la Enfermería II','Histología','Taller de Relaciones Humanas','Inglés II'],
  3:['Farmacología','Fisiopatología','Proceso de Atención y Cuidados Básicos de Enfermería I','Metodología de la Investigación I','Educación para la Salud','Inglés III'],
  4:['Introducción a la Enfermería en Salud Mental','Salud Pública','Proceso de Atención y Cuidados Básicos de Enfermería II','Introducción a la Enfermería Comunitaria y Salud Familiar','Administración en Enfermería','Metodología de la Investigación II'],
  5:['Gestión del Cuidado del Adulto y Adulto Mayor I','Enfermería Comunitaria y Salud Familiar I','Gestión en Enfermería','Investigación en Enfermería I'],
  6:['Gestión del Cuidado del Adulto y Adulto Mayor II','Enfermería Comunitaria y Salud Familiar II','Gestión del Cuidado en Salud Mental','Género, Cultura y Sexualidad','Investigación en Enfermería II'],
  7:['Gestión del Cuidado del Adulto y Adulto Mayor III','Enfermería Comunitaria y Salud Familiar III','Gestión del Cuidado en Niños y Adolescentes I','Gerencia en Enfermería','Proyecto de Seminario de Grado'],
  8:['Enfermería en Urgencias','Gestión del Cuidado en Niños y Adolescentes II','Formulación de Proyectos en Gestión y Gerencia','Seminario de Grado'],
  9:['Internado Enfermería del Adulto','Internado Enfermería del Niño y Adolescente','Internado Enfermería Comunitaria'],
};

// Ingeniería Civil Biomédica · 16101_ING CIVIL BIOMEDICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-BIOMEDICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Biomédica','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Química y Biología Celular','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Análisis Estadístico para Ingeniería','Electricidad y Magnetismo para Ingeniería','Biología Molecular','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Ecuaciones Diferenciales y Métodos Numéricos para Biomédica','Métodos de Programación Interdisciplinaria','Ingeniería Económica Interdisciplinaria','Fisiología I','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Bioestadística','Bioética','Redes Eléctricas Interdisciplinaria','Fisiología II','Análisis de Algoritmos y Estructuras de Datos Interdisciplinaria','Inglés III'],
  6:['Procesamiento de Señales Biológicas','Biomateriales','Sistemas Electrónicos Interdisciplinaria','Control de Sistemas','Ingeniería de Software Interdisciplinaria','Inglés IV'],
  7:['Electromedicina','Imagenología Médica','Sistemas Digitales y Microcontroladores','Mediciones Fisiológicas y Bioseguridad','Evaluación de Proyectos'],
  8:['Ingeniería Clínica','Biomecánica','Informática en Salud','Bioinformática','Análisis de Sistemas de Salud'],
  9:['Gestión de Operaciones en Salud'],
  10:['Desarrollos e Innovación en Ingeniería Biomédica'],
};

// Ingeniería Civil en Ambiente · 16105_ING CIVIL EN AMBIENTE.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-AMBIENTE']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a Ingeniería Ambiental','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Introducción a la Ecología','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Ecuaciones Diferenciales para Ingeniería','Electricidad y Magnetismo para Ingeniería','Química General para Ingeniería Ambiental','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Análisis Estadístico para Ingeniería','Teledetección Ambiental','Termodinámica Ambiental','Química Inorgánica y Orgánica','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Balance de Materia y Energía','Física Atmosférica','Química Ambiental','Economía Ambiental','Teoría de Sistemas','Inglés III'],
  6:['Hidráulica Ambiental','Geología y Geomorfología','Contaminación Acústica','Fenómenos de Transporte en la Naturaleza','Sistemas de Información Geográfica','Inglés IV'],
  7:['Degradación y Control de Suelos','Legislación y Regulación Ambiental','Hidrología','Monitoreo Ambiental','Sustentabilidad y Cambio Climático'],
  8:['Simulación de Procesos Ambientales','Tratamiento de RRSS y Peligrosos','Tratamiento de Residuos Líquidos','Tratamiento de Emisiones Gaseosas y Particuladas','Evaluación de Proyectos'],
  9:['Energías Renovables no Convencionales','Dirección y Gestión de Empresas','Asentamientos Humanos'],
  10:['Sistema Integrado de Gestión','Evaluación de Impacto Ambiental','Planificación Territorial Ambiental'],
};

// Ingeniería Civil en Biotecnología · 16104_ING CIVIL EN BIOTECNOLOGIA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-BIOTECNOLOGIA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Química General para Ingeniería','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Fundamentos de Ingeniería en Biotecnología','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo Avanzado para Ingeniería de Procesos','Electricidad y Magnetismo para Ingeniería','Análisis Estadístico para Ingeniería','Fisicoquímica I para Ingeniería','Fundamentos de Economía para Ingeniería','Técnicas de Laboratorio Químico'],
  4:['Ecuaciones Diferenciales para Ingeniería','Balance de Materia y Energía','Química Orgánica I','Fisicoquímica II para Ingeniería','Taller de Diseño en Ingeniería','Inglés I'],
  5:['Termodinámica de Ingeniería de Procesos','Bioquímica','Química Orgánica II','Finanzas para Ingeniería','Métodos de Cálculo en Ingeniería','Inglés II'],
  6:['Fenómenos de Transporte','Biología Celular','Microbiología','Administración de Empresas para Ingeniería','Taller de Innovación y Emprendimiento','Inglés III'],
  7:['Mecánica de Fluidos','Transferencia de Calor','Biología Molecular','Ingeniería Económica','Inglés IV'],
  8:['Transferencia de Masa','Diseño de Reactores','Ingeniería Genética'],
  9:['Procesos de Bioseparación','Diseño de Biorreactores','Ingeniería Metabólica y Bioinformática','Simulación de Procesos','Evaluación de Proyectos','Diseño Experimental'],
  10:['Proyectos','Planta Piloto de Bioprocesos','Dinámica y Control de Procesos'],
};

// Ingeniería Civil en Electricidad · 16001_ING CIVIL EN ELECTRICIDAD.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-ELECTRICIDAD']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Química','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Introducción a la Ingeniería Eléctrica','Fundamentos de Programación para Ingeniería','Inglés I'],
  3:['Cálculo para Ingeniería Eléctrica','Ecuaciones Diferenciales para Ingeniería Eléctrica','Física para Ingeniería Eléctrica','Fundamentos de Economía para Ingeniería','Inglés II'],
  4:['Ingeniería Termodinámica y Fluidos','Redes Eléctricas I','Ingeniería Electromagnética','Programación Aplicada en Ingeniería Eléctrica','Taller de Diseño en Ingeniería','Inglés III'],
  5:['Fundamentos de Probabilidad y Procesos Aleatorios','Redes Eléctricas II','Sostenibilidad en la Ingeniería Eléctrica','Sistemas Electrónicos','Análisis de Señales','Inglés IV'],
  6:['Métodos Numéricos y Optimización','Conversión Electromecánica de la Energía','Regulación y Seguridad Eléctrica','Sistemas Dinámicos','Sistemas Digitales y Microcontroladores','Inglés Comunicativo I'],
  7:['Electrónica de Potencia','Sistemas de Comunicaciones','Sistemas de Control','Sistemas de Energía Eléctrica','Inglés Comunicativo II'],
  8:['Finanzas','Evaluación de Proyectos','Inglés Comunicativo III'],
  9:['Inglés Comunicativo IV'],
  10:['Proyecto de Especialidad'],
};

// Ingeniería Civil en Geomensura y Geomática · 16107_ING CIVIL GEOMENSURA Y GEOMATICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-GEOMENSURA-Y-GEOMATICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Diseño Asistido por Computador','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Geología y Morfología','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Ondas, Óptica y Física Moderna','Hidrología e Hidráulica','Análisis Estadístico para Ingeniería','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Ecuaciones Diferenciales para Ingeniería','Electricidad y Magnetismo para Ingeniería','Cartografía','Topografía I','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Urbanismo y Catastro','Fotogrametría I','Geofísica y Gravimetría','Topografía II','Construcción General','Inglés III'],
  6:['Legislación General','Fotogrametría II','Geodesia','Diseño de Obras Viales','Mecánica de Suelos','Inglés IV'],
  7:['Legislación y Propiedad Minera','Percepción Remota','Geodesia Física','Ajuste de Redes','Programación Aplicada'],
  8:['Administración y Dirección de Empresas','Planificación Territorial','Geodesia Espacial','Topografía de Minas','Evaluación de Proyectos'],
  9:['Sismología y Vulcanismo','Gestión y Análisis Geoespacial','Prevención de Riesgos Laborales'],
  10:['Proyectos Geomáticos','Infraestructura de Datos Espaciales','Proyectos BIM'],
};

// Ingeniería Civil Industrial · 16003_ING CIVIL INDUSTRIAL.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Industrial','Introducción al Diseño en la Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Química General y Termodinámica','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Ecuaciones Diferenciales para Ingeniería','Física Moderna','Programación','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Análisis Estadístico para Ingeniería','Métodos Numéricos para Ingeniería','Ingeniería de Sistemas','Diseño Digital Computacional','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Estadística Aplicada','Operaciones y Procesos Industriales','Administración','Microeconomía','Taller de Gestión y Liderazgo','Inglés III'],
  6:['Macroeconomía','Contabilidad y Costos','Investigación de Operaciones','Tecnologías para la Gestión','Introducción a la Innovación','Inglés IV'],
  7:['Diseño de Productos y Sistemas Productivos','Marketing Estratégico','Modelos Estocásticos','Finanzas','Gestión del Emprendimiento'],
  8:['Sistemas de Información','Análisis de Decisiones','Modelamiento de Sistemas Complejos','Inteligencia de Negocios','Evaluación de Proyectos'],
  9:['Gestión de Personas','Gestión de Producción de Bienes y Servicios','Gestión Estratégica'],
  10:['Proyecto de Ingeniería','Gestión de Cadena de Suministro'],
};

// Ingeniería Civil en Mecánica · 16005_ING CIVIL EN MECANICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-MECANICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Mecánica','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Dibujo de Ingeniería','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Ecuaciones Diferenciales para Ingeniería','Electricidad y Magnetismo para Ingeniería','Ingeniería de Materiales','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Análisis Estadístico para Ingeniería','Métodos Numéricos para Ingeniería','Procesos de Manufactura I','Estática','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Electrotecnia y Electrónica','Mecánica de Fluidos','Procesos de Manufactura II','Resistencia de Materiales','Proyecto Multidisciplinario I','Inglés III'],
  6:['Dinámica y Vibraciones','Termodinámica','Dinámica de Fluidos y sus aplicaciones','Diseño Mecánico','Taller integrado de Mecánica','Inglés IV'],
  7:['Sistemas de Control de Procesos','Transferencia de Calor y Masa','Finanzas y Administración de Empresas','Diseño Computarizado','Proyecto Multidisciplinario II'],
  8:['Gestión de Operaciones','Energía y Medioambiente','Investigación de Operaciones','Automatización e Instrumentación','Evaluación de Proyectos'],
  9:['Gestión de Activos','Diseño en Termofluidos'],
  10:['Seminario de Título'],
};

// Ingeniería Civil en Metalurgia · 16006_ING CIVIL EN METALURGIA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-METALURGIA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Metalurgia','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Química General para Ingeniería','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Electricidad y Magnetismo para Ingeniería','Ecuaciones Diferenciales para Ingeniería','Complementos de Química I','Fundamentos de Economía para Ingeniería'],
  4:['Análisis Estadístico para Ingeniería','Métodos Numéricos para Ingeniería','Termodinámica Metalúrgica I','Complementos de Química II','Taller de Diseño en Ingeniería','Métodos Gráficos Computacionales'],
  5:['Técnicas Experimentales en Ingeniería','Ciencia e Ingeniería de Materiales I','Termodinámica Metalúrgica II','Resistencia de Materiales','Administración','Inglés I'],
  6:['Recursos de la Tierra','Ciencia e Ingeniería de Materiales II','Cinética Metalúrgica','Comportamiento Mecánico de Sólidos','Finanzas','Inglés II','Balance de Procesos Metalúrgicos'],
  7:['Metalurgia Mecánica','Metalurgia Física','Fluidodinámica','Procesamiento de Minerales','Gestión Ambiental en Metalurgia','Inglés III'],
  8:['Transformaciones de Fases','Transferencia de Calor y Masa','Hidrometalurgia','Concentración de Minerales','Evaluación de Proyectos','Inglés IV'],
  9:['Ingeniería de Materiales','Fundición y Manufactura','Pirometalurgia','Electrometalurgia'],
  10:['Diseño y Selección de Materiales','Metalurgia de las Fundiciones','Optimización y Control de Procesos','Laboratorio Integrado de Metalurgia'],
};

// Ingeniería Civil en Minas · 16007_ING CIVIL EN MINAS.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-MINAS']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Química General para Ingeniería','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Análisis Estadístico para Ingeniería en Minas','Fundamentos de Programación para Ingeniería','Métodos Gráficos para Ingeniería en Minas'],
  3:['Cálculo III para Ingeniería','Termodinámica y Físico Química','Electricidad y Electrotecnia','Geología General y Estructural','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Métodos de Explotación','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Mineralogía y Petrografía','Mecánica de Fluidos','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Voladura de Rocas','Geomensura de Minas','Geología Económica y de Minas','Resistencia de Materiales','Ingeniería Económica y Evaluación de Proyectos','Inglés III'],
  6:['Carguío y Transporte','Modelación y Simulación','Procesos Mineralúrgicos','Mecánica de Rocas I','Administración de Empresas','Inglés IV'],
  7:['Estimación de Recursos Mineros','Optimización','Servicios Generales Mina','Mecánica de Rocas II','Seguridad Minera y Salud Ocupacional','Concentración de Minerales'],
  8:['Ventilación de Minas','Procesos Metalúrgicos','Economía Minera','Gestión en las Operaciones Unitarias','Liderazgo','Tecnologías Avanzadas para Minería'],
  9:['Administración y Gestión de Proyectos Mineros','Sustentabilidad Minera','Diseño y Planificación Mina Cielo Abierto','Diseño y Planificación Mina Subterránea'],
  10:['Legislación Laboral y Minera','Taller de Evaluación de Proyectos Metalúrgicos','Taller de Proyecto Mina Cielo Abierto','Taller de Proyecto Mina Subterránea'],
};

// Ingeniería Civil en Obras Civiles · 16008_ING CIVIL EN OBRAS CIVILES.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-OBRAS-CIVILES']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Inglés I','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Análisis Estadístico para Obras Civiles','Fundamentos de Programación para Ingeniería','Inglés II'],
  3:['Cálculo III para Ingeniería','Estática Aplicada','Herramientas Computacionales para Ingeniería I','Ecuaciones Diferenciales para Ingeniería','Fundamentos de Economía para Ingeniería','Inglés III'],
  4:['Análisis Estructural','Materiales de Ingeniería','Topografía','Ciencias Ambientales','Taller de Diseño en Ingeniería','Inglés IV'],
  5:['Mecánica de Fluidos','Tecnología del Hormigón','Mecánica de Sólidos','Edificación','Taller de Integración I'],
  6:['Hidráulica','Ingeniería Sísmica','Investigación de Operaciones','Mecánica de Suelos I','Herramientas Computacionales para Ingeniería II','Inglés Profesional I'],
  7:['Hidrología Aplicada','Diseño en Hormigón Armado I','Diseño de Estructuras de Acero','Mecánica de Suelos II','Taller de Integración II'],
  8:['Redes de Agua Potable y Alcantarillado','Diseño en Hormigón Armado II','Diseño de Caminos','Evaluación de Proyectos','Inglés Profesional II'],
  9:['Administración de Obras','Ingeniería Vial','Planificación de Proyectos'],
  10:['Seminario de Titulación','Dirección de Empresas','Taller de Integración III','Gestión Ambiental y Ocupacional'],
};

// Ingeniería Civil en Química · 16009_ING CIVIL EN QUIMICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-QUIMICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Química General para Ingeniería','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Fundamentos de Ingeniería Química','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo Avanzado para Ingeniería de Procesos','Electricidad y Magnetismo para Ingeniería','Análisis Estadístico para Ingeniería','Fisicoquímica I para Ingeniería','Fundamentos de Economía para Ingeniería','Técnicas de Laboratorio Químico'],
  4:['Ecuaciones Diferenciales para Ingeniería','Balance de Materia y Energía','Química Orgánica I','Fisicoquímica II para Ingeniería','Taller de Diseño en Ingeniería','Inglés I'],
  5:['Termodinámica de Ingeniería de Procesos','Teoría de Sistemas','Química Orgánica II','Finanzas para Ingeniería','Métodos de Cálculo en Ingeniería','Inglés II'],
  6:['Fenómenos de Transporte','Química Inorgánica','Legislación Laboral y Seguridad Industrial','Administración de Empresas para Ingeniería','Fundamentos de Ingeniería Ambiental','Inglés III'],
  7:['Mecánica de Fluidos','Transferencia de Calor','Ingeniería Económica','Inglés IV'],
  8:['Transferencia de Masa I','Diseño de Reactores I','Dirección y Gestión de Empresas'],
  9:['Transferencia de Masa II','Diseño de Reactores II','Tecnología de Materiales con Aplicaciones de Diseño','Simulación de Procesos','Evaluación de Proyectos'],
  10:['Proyectos','Tecnología y Gestión Energética','Dinámica y Control de Procesos','Diseño Experimental'],
};

// Ingeniería Civil en Telemática · 16102_ING CIVIL EN TELEMATICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-TELEMATICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Química General y Termodinámica','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Fundamentos de Programación para Ingeniería','Inglés I'],
  3:['Cálculo III para Ingeniería','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Física para Ingeniería Eléctrica','Introducción a la Ingeniería Telemática','Fundamentos de Economía para Ingeniería','Inglés II'],
  4:['Economía y Sostenibilidad','Redes Eléctricas','Ingeniería Electromagnética','Métodos de Programación','Taller de Diseño en Ingeniería','Inglés III'],
  5:['Fundamentos de Probabilidad y Procesos Aleatorios','Optimización','Análisis de Señales','Sistemas Electrónicos','Ingeniería de Software','Inglés IV'],
  6:['Teoría de la Información y Código','Análisis de Algoritmos y Estructura de Datos','Sistemas Dinámicos','Sistemas de Comunicaciones','Sistemas Digitales y Microcomputadores','Inglés Comunicativo I'],
  7:['Sistemas de Control','Sistemas Operativos','Estructura de Computadores','Redes de Computadores I','Inglés Comunicativo II'],
  8:['Sistemas Distribuidos','Redes de Computadores II','Criptografía y Seguridad de la Información','Evaluación de Proyectos','Inglés Comunicativo III'],
  9:['Modelamiento y Simulación de Redes','Inglés Comunicativo IV'],
  10:['Técnicas de Emprendimiento y Plan de Negocio Empresarial','Seminario de Titulación'],
};

// Ingeniería Civil en Territorio y Medioambiente · 16111_ING CIVIL TERRITORIO Y MEDIOAMBIENTE.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-TERRITORIO-Y-MEDIOAMBIENTE']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Territorio, Medioambiente y Sostenibilidad','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Geotecnologías','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Ecuaciones Diferenciales para Ingeniería','Fundamentos de Química','Diseño de Bases de Geodatos','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Análisis Estadístico para Ingeniería','Fenómenos de Transporte en la Naturaleza','Geología y Geomorfología','Teledetección','Taller de Diseño en Ingeniería','Inglés II'],
  5:['GeoBigData','Optimización Matemática','Modelación Atmosférica','Infraestructura de Datos Geoespaciales','Análisis Financiero','Inglés III'],
  6:['Optimización y Simulación de Sistemas Territoriales','Economía Urbana y Regional','Modelación Hídrica e Hidrogeológica','Modelación y Simulación de Contaminantes Atmosféricos','Desarrollo de Aplicaciones Geoespaciales','Inglés IV'],
  7:['Métodos Estadísticos en Inteligencia Artificial','Transporte y Movilidad Sostenible','Economía Ambiental','Modelación y Simulación de Contaminantes en Sistemas Hídricos','Evaluación de Proyectos'],
  8:['Planeación y Desarrollo Territorial','Planificación Urbana y Desarrollo Local Sostenible','Uso y Gestión de Suelo','Dirección y Gestión de Empresas','Innovación y Emprendimiento'],
  9:['Modelamiento Estadístico Geoespacial','Ordenamiento Territorial','Riesgos Territoriales'],
  10:['Aplicaciones de Inteligencia Territorial','Taller de Ingeniería de Proyectos Territoriales','Evaluación Ambiental Territorial'],
};

// Ingeniería Civil Mecatrónica · 16103_ING CIVIL MECATRONICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-MECATRONICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Mecatrónica','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Química General para Ingeniería','Fundamentos de Programación para Ingeniería'],
  3:['Cálculo III para Ingeniería','Análisis Estadístico para Ingeniería','Electricidad y Magnetismo para Ingeniería','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Redes Eléctricas Interdisciplinaria','Materiales para Ingeniería Mecatrónica','Mecánica de Fluidos','Métodos de Programación Interdisciplinaria','Taller de Diseño en Ingeniería','Inglés II'],
  5:['Administración de Empresas','Estática y Dinámica de Máquinas','Termodinámica y Transferencia de Calor','Análisis de Algoritmos y Estructura de Datos Interdisciplinaria','Sistemas Electrónicos Interdisciplinaria','Inglés III'],
  6:['Ingeniería Económica Interdisciplinaria','Conversión de Energía para Mecatrónica','Resistencia y Elasticidad de Materiales','Fundamentos de Procesos Industriales','Ingeniería de Software Interdisciplinaria','Inglés IV'],
  7:['Fundamentos de Robótica','Manufactura','Procesos de Transporte Industrial','Estructura de Computadores y Sistemas Distribuidos','Seguridad Industrial','Control Automático Industrial'],
  8:['Laboratorio de Robótica Industrial','Instrumentación Industrial','Evaluación de Proyectos','Modelación y Simulación de Sistemas Mecatrónicos'],
  9:['Laboratorio de Automatización Industrial','Análisis de Datos','Energía y Medioambiente','Gestión de Calidad y Trabajo en Equipo'],
  10:['Seminario de Titulación','Proyecto de Ingeniería Mecatrónica','Gestión Industrial','Innovación, Emprendimiento y Plan de Negocios'],
};

// Ingeniería de Ejecución en Climatización · 16021_ING EJECUCION EN CLIMATIZACION.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-EN-CLIMATIZACION']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería en Climatización','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Dibujo para Climatización','Fundamentos de Programación para Ingeniería'],
  3:['Análisis Estadístico para Ingeniería','Electricidad y Máquinas Eléctricas','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Modelamiento Digital en Construcción y Edificación','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Mecánica de Fluidos','Prevención de Riesgos y Seguridad Industrial','Microcontroladores y Electrónica','Mecánica Técnica','Administración y Gestión de Empresas','Inglés II'],
  5:['Termodinámica','Resistencia de Materiales','Sistemas de Control Automático','Ventilación','Formulación y Evaluación de Proyectos','Inglés III'],
  6:['Transferencia de Calor','Comunicaciones Industriales','Refrigeración','Energías Renovables','Inglés IV'],
  7:['Calefacción','Aplicaciones Computacionales para HVAC-R','Aire Acondicionado','Seminario de Titulación','Proyecto HVAC-R'],
};

// Ingeniería de Ejecución en Computación e Informática · 16014_ING EJECUCION EN COMPUTACION E INFORMATICA_0.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-EN-COMPUTACION-E-INFORMATICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Informática','Métodos de Estudio','Taller de Desarrollo Personal e Integral'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Fundamentos de Computación y Programación','Química General'],
  3:['Electricidad y Magnetismo para Ingeniería','Comunicación Efectiva','Inglés I','Análisis Estadístico para Ingeniería','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Métodos de Programación'],
  4:['Fundamentos de Economía','Inglés II','Ingeniería de Sistemas','Estructura de Computadores','Paradigmas de Programación','Análisis de Algoritmos y Estructura de Datos'],
  5:['Evaluación de Proyectos Informáticos','Diseño de Bases de Datos','Organización de Computadores','Fundamentos de Ingeniería de Software','Informática y Sociedad','Sistemas de Información','Inglés III'],
  6:['Administración de Proyectos Informáticos','Taller de Bases de Datos','Sistemas Operativos','Técnicas de Ingeniería de Software','Redes Computacionales','Inglés IV'],
  7:['Proyecto de Ingeniería de Software','Seminario de Computación e Informática'],
};

// Ingeniería de Ejecución en Electricidad · 16011_ING EJECUCION EN ELECTRICIDAD.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-EN-ELECTRICIDAD']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Química','Comunicación Efectiva e Inteligencia Emocional','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Probabilidades para Ingeniería Eléctrica','Fundamentos de Programación para Ingeniería','Introducción a la Ingeniería Eléctrica'],
  3:['Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Fundamentos de Economía para Ingeniería','Electromagnetismo','Circuitos Eléctricos I','Métodos Gráficos para Ingeniería Eléctrica','Inglés I'],
  4:['Señales y Sistemas','Circuitos Eléctricos II','Conversión de Energía Eléctrica','Taller de Liderazgo, Negociación y Ética','Técnicas para el Emprendimiento en Ingeniería','Inglés II'],
  5:['Sistemas Lógicos y Computadores','Electrónica','Prevención de Riesgos Electricidad','Sistemas de Energía Eléctrica','Computación y Simulación para Ingeniería Eléctrica','Inglés III'],
  6:['Control Automático','Electrónica Industrial','Inglés IV'],
  7:['Seminario de Titulación','Gestión de Proyectos','Inglés Comunicativo I'],
  8:['Sostenibilidad Social y Ambiental','Innovación y Plan de Negocios','Inglés Comunicativo II'],
};

// Ingeniería de Ejecución Industrial · 16013_ING EJECUCION INDUSTRIAL.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-INDUSTRIAL']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Industrial','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Química General y Termodinámica','Fundamentos de Programación para Ingeniería'],
  3:['Ecuaciones Diferenciales para Ingeniería','Electricidad y Magnetismo para Ingeniería','Análisis Estadístico para Ingeniería','Programación','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Administración','Estadística Aplicada','Taller de Ingeniería Industrial','Materiales, Maquinarias y Equipos Industriales','Innovación y Emprendimiento','Inglés II'],
  5:['Ingeniería de Métodos y Ergonomía','Contabilidad y Costos','Operaciones y Procesos Industriales','Investigación de Operaciones','Desarrollo de Productos','Inglés III'],
  6:['Ingeniería Económica','Sistemas de Información','Gestión de Operaciones','Gestión de Servicios','Inglés IV'],
  7:['Taller de Gestión de Operaciones'],
};

// Ingeniería de Ejecución en Mecánica · 16015_ING EJECUCION EN MECANICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-EN-MECANICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Introducción a la Ingeniería Mecánica','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Dibujo de Ingeniería','Fundamentos de Programación para Ingeniería'],
  3:['Análisis Estadístico para Ingeniería','Electricidad y Máquinas Eléctricas','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Ingeniería de Materiales','Fundamentos de Economía para Ingeniería','Inglés I'],
  4:['Mecánica Técnica','Mecánica de Fluidos','Microcontroladores y Electrónica','Prevención de Riesgos y Seguridad Industrial','Administración y Gestión de Empresas','Inglés II'],
  5:['Procesos de Manufactura','Termodinámica','Sistemas de Control Automático','Resistencia de Materiales','Formulación y Evaluación de Proyectos','Inglés III'],
  6:['Máquinas y Herramientas con Control Numérico Computarizado','Transferencia de Calor','Diseño Mecánico','Sistemas Hidráulicos','Inglés IV'],
  7:['Planificación y Control de la Producción','Aplicaciones Computacionales en Ingeniería Mecánica','Seminario de Titulación','Sistemas Térmicos','Ingeniería de Mantenimiento'],
};

// Ingeniería de Ejecución en Minas · 16017_ING EJECUCION EN MINAS.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-EN-MINAS']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Química General','Introducción a la Ingeniería','Métodos de Estudio'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Fundamentos de Computación y Programación','Taller de Desarrollo Personal e Integral','Métodos Gráficos para Ingeniería en Minas'],
  3:['Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Análisis Estadístico para Ingeniería','Electricidad y Magnetismo para Ingeniería','Introducción a la Geología','Comunicación Efectiva','Química Aplicada','Inglés I'],
  4:['Mineralogía y Petrografía','Topografía de Minas','Métodos de Explotación','Termodinámica y Fisicoquímica','Fundamentos de Economía','Inglés II'],
  5:['Mecánica de Fluidos','Procesos Mineralúrgicos','Voladuras de Rocas','Geología Estructural','Resistencia de Materiales','Inglés III'],
  6:['Carguío y Transporte','Concentración de Minerales','Servicios Generales Mina','Fundamentos de Mecánica de Rocas','Geología Económica','Administración de Empresas','Inglés IV'],
  7:['Evaluación de Proyectos','Evaluación de Yacimientos','Procesos Metalúrgicos','Seguridad y Salud Ocupacional','Ventilación de Minas','Impacto Ambiental Minero'],
  8:['Legislación Laboral y Minera','Taller Proyecto Mina','Taller Proyecto Planta','Taller Expresión Oral y Corporal'],
};

// Ingeniería de Ejecución en Química · 16019_ING EJECUCION EN QUIMICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-EJECUCION-EN-QUIMICA']={
  1:['Cálculo I para Ingeniería','Álgebra I para Ingeniería','Física I para Ingeniería','Química General para Ingeniería','Introducción al Diseño en Ingeniería'],
  2:['Cálculo II para Ingeniería','Álgebra II para Ingeniería','Física II para Ingeniería','Técnicas de Laboratorio Químico','Fundamentos de Ingeniería Química','Fundamentos de Programación para Ingeniería'],
  3:['Análisis Estadístico para Ingeniería','Electricidad y Magnetismo para Ingeniería','Ecuaciones Diferenciales y Métodos Numéricos para Ingeniería','Fisicoquímica I para Ingeniería','Inglés I','Fundamentos de Economía para Ingeniería'],
  4:['Balances de Materia y Energía','Química Inorgánica','Análisis Químico','Fisicoquímica II para Ingeniería','Inglés II','Técnicas para el Emprendimiento en Ingeniería'],
  5:['Operaciones Unitarias I','Fundamentos de Ingeniería Ambiental','Análisis Instrumental','Química Orgánica','Inglés III','Elementos de Ingeniería Económica'],
  6:['Operaciones Unitarias II','Sustentabilidad Energética y Ambiental en la Industria de Procesos','Legislación Laboral y Seguridad Industrial','Cinética y Reactores Químicos','Inglés IV','Administración de Operaciones'],
  7:['Integración Industrial','Materiales y Diseño en la Industria de Procesos','Instrumentación y Control de Procesos','Gestión de Procesos'],
};

// Ingeniería Física · 16042_INGENIERÍA FISICA_100.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-FISICA']={
  1:['Física I','Cálculo I','Álgebra I','Física Experimental I','Introducción a la Ingeniería Física','Gestión Personal','Inglés I'],
  2:['Física II','Cálculo II','Álgebra II','Física Experimental II','Teoría Económica','Comunicación Científica','Inglés II'],
  3:['Mecánica y Ondas','Termodinámica','Cálculo Vectorial','Ecuaciones Diferenciales','Física Experimental III','Inglés III'],
  4:['Electromagnetismo I','Métodos Matemáticos para la Física I','Física Experimental IV','Introducción a la Programación','Administración de Empresas','Química para Ingeniería Física','Inglés IV'],
  5:['Electromagnetismo II','Óptica','Métodos Matemáticos para la Física II','Física Experimental V','Métodos Numéricos','Electrónica para Ingeniería Física'],
  6:['Mecánica Clásica','Física Moderna','Física Experimental VI','Física Computacional I','Teoría de Sistemas'],
  7:['Mecánica de Fluidos','Mecánica Cuántica','Técnicas Experimentales','Física Computacional II','Formulación de Proyectos'],
  8:['Física del Sólido','Mecánica Estadística','Seminario de Grado','Gestión y Evaluación de Proyectos'],
  9:['Sensores','Análisis de Señales','Proyectos I+D+i'],
  10:['Seminario de Título'],
};

// Ingeniería Matemática · 16047_INGENIERÍA MATEMATICA.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-MATEMATICA']={
  1:['Cálculo I','Álgebra I','Física I','Introducción a la Matemática Universitaria'],
  2:['Cálculo II','Álgebra II','Física II','Computación I','Inglés I'],
  3:['Cálculo III','Cálculo de Ecuaciones Diferenciales','Química','Introducción a la Ingeniería','Inglés II'],
  4:['Cálculo IV','Análisis Numérico','Mecánica','Computación II','Inglés III'],
  5:['Espacios Métricos','Álgebra Abstracta','Optimización','Electricidad y Magnetismo','Inglés IV'],
  6:['Teoría de la Medida','Probabilidades','Termodinámica','Computación III','Seminario I'],
  7:['Análisis Funcional','Procesos Estadísticos','Inferencia Estadística','Fenómenos del Transporte','Seminario II'],
  8:['Ecuaciones Diferenciales','Geometría Diferencial','Álgebra Aplicada','Ondas y Física Moderna','Economía','Seminario III'],
  9:['Modelación Matemática','Liderazgo de Empresas','Administración de Empresas'],
  10:['Proyecto de Título','Diseño y Evaluación de Proyectos'],
  11:['Seminario de Título'],
};

// Kinesiología · 16098_KINESIOLOGIA.pdf
MALLAS_USACH_EXTRA['USACH-KINESIOLOGIA']={
  1:['Morfología General','Biología Celular y Molecular','Química General','Bases Matemáticas del Movimiento Humano','Comunicación Oral y Escrita','Fundamentos de la Kinesiología'],
  2:['Morfología Funcional','Bioquímica','Bases Biofísicas del Movimiento Humano','Fundamentos Filosóficos y Epistemológicos en Salud','Fundamentos de Administración en Salud'],
  3:['Fisiología Celular y de Sistemas','Neurofisiología y Control Motor','Biomecánica','Análisis Crítico de la Literatura Científica','Salud Pública y Epidemiología','Inglés I'],
  4:['Disfunción del Movimiento','Ética y Derechos Humanos','Metodología de la Investigación','Fundamentos de Educación Sanitaria y Gestión en Salud','Análisis del Movimiento Humano','Inglés II'],
  5:['Evaluación de la Función y Disfunción','Salud Comunitaria Prevención y Promoción en Salud','Fisiología del Ejercicio','Bioestadística','Inglés III'],
  6:['Fisiología Clínica del Ejercicio','Estrategias de Intervención en Función y Disfunción','Proyecto de Investigación','Diseño de Proyecto de Prevención y Promoción','Inglés IV'],
  7:['Intervención Cardiorespiratoria y Pulmonar I','Salud Ocupacional','Intervención Músculoesquelética I','Intervención Neurorehabilitación I','Investigación en Kinesiología I','Intervención Comunitaria en Prevención y Promoción en Salud'],
  8:['Intervención Cardiorespiratoria y Pulmonar II','Intervención en Ergonomía','Intervención Músculoesquelética II','Intervención Neurorehabilitación II','Investigación en Kinesiología II','Liderazgo y Gestión del Cambio'],
  9:['Internado Clínico I','Tutoría Clínica I','Examen Internado I'],
  10:['Internado Clínico II','Tutoría Clínica II','Examen Internado II'],
};

// Licenciatura en Ciencias de la Actividad Física / Entrenador Deportivo · 16097_LIC EN CIENCIAS DE LA ACTIVIDAD FISICA_ENTRENADOR DEPORTIVO.pdf
MALLAS_USACH_EXTRA['USACH-LCAF-ENTRENADOR-DEPORTIVO']={
  1:['Teoría y Práctica del Juego','Acondicionamiento Físico','Bases de la Motricidad','Introducción al Entrenamiento Deportivo','Bases Biológicas de la Actividad Física','Anatomía General','Inglés I'],
  2:['Iniciación Deportiva','Desarrollo y Aprendizaje Motor','Historia del Deporte y Olimpismo','Bases Bioquímicas de la Actividad Física','Anatomía Aplicada','Recursos Tecnológicos para el Entrenador','Inglés II'],
  3:['Halterofilia','Atletismo','Natación','Sociología del Deporte','Bases Neurológicas y Control Motor','Fisiología General','Inglés III'],
  4:['Básquetbol','Fútbol','Psicología del Deporte','Biomecánica General','Fisiología del Ciclo Vital','Inglés IV'],
  5:['Teoría del Entrenamiento','Gimnasia Artística','Vóleibol','Proceso del Deporte Infanto Juvenil','Biomecánica Deportiva I','Fisiología del Ejercicio I','Política Deportiva','Bioestadística'],
  6:['Planificación del Entrenamiento','Deportes de Combate','Deportes en Contacto con la Naturaleza','Entrenamiento de la Técnica y la Táctica','Biomecánica Deportiva II','Fisiología del Ejercicio II','Gestión Deportiva','Metodología de la Investigación Aplicada'],
  7:['Entrenamiento en Deportes de Fuerza','Entrenamiento en Deportes de Resistencia','Entrenamiento Personal','Nutrición Deportiva','Medicina del Deporte I','Diseño de Proyectos Deportivos','Proyecto de Investigación'],
  8:['Entrenamiento en Deportes de Combate','Entrenamiento en Deportes de Equipo','Deporte Adaptado','Medicina del Deporte II','Emprendimiento e Innovación','Seminario de Investigación'],
  9:['Proceso del Deporte de Alto Rendimiento','Reintegro Deportivo','Ética de la Profesión'],
};

// Licenciatura en Ciencias de la Actividad Física / Terapeuta en Actividad Física y Salud · 16096_LIC EN CIENCIA DE LA ACTIVIDAD FISICA_TERAPEUTA EN ACTIVIDAD FISICA Y SALUD.pdf
MALLAS_USACH_EXTRA['USACH-LCAF-TERAPEUTA-AF-Y-SALUD']={
  1:['Desarrollo y Aprendizaje Motor I','Bases Biológicas de la AF I','Anatomía General','Actividad Física y Deporte I','Comunicación Oral y Escrita I','Introducción a la TAFS','Inglés I'],
  2:['Desarrollo y Aprendizaje Motor II','Bases Biológicas de la AF II','Anatomía Aplicada','Actividad Física y Deporte II','Búsqueda y Análisis de la Literatura Científica II','Inglés II'],
  3:['Fisiología de Sistemas I','Medicina del Deporte y Primeros Auxilios','Biomecánica Aplicada a la AF I','Actividad Física y Deporte III','Desarrollo de la Condición Física I','Ética y Desempeño Profesional','Inglés III'],
  4:['Fisiología de Sistemas II','Neurofisiología y Control Motor','Biomecánica Aplicada a la AF II','Actividad Física y Deporte IV','Desarrollo de la Condición Física II','Psicología Aplicada a la AF','Inglés IV'],
  5:['Fisiopatología y Farmacología de ECNT I','Fisiología del Ejercicio I','Análisis de Movimiento','Evaluación y Planificación del entrenamiento y la AF I','Desarrollo de la Condición Física III','Políticas y Programas de AF y Salud','Metodología de la Investigación'],
  6:['Fisiopatología y Farmacología de ECNT II','Fisiología del Ejercicio II','Metodología y Didáctica del Entrenamiento y la AF','Evaluación y Planificación del Entrenamiento y la AF II','Desarrollo de la Condición Física IV','Nutrición Aplicada a la AF','Metodología de la Investigación Aplicada'],
  7:['Fisiología Clínica Ejercicio','Metodología y Evaluación del Entrenamiento Adaptado I','AF en el Curso de la Vida: (Adultez y Envejecimiento) I','AF en Personas con Discapacidad','Salud Pública','Bioestadística'],
  8:['Readaptación a la AF y el Deporte','Metodología y Evaluación del Entrenamiento Adaptado II','AF en el Curso de la Vida: (Adultez y Envejecimiento) II','Deporte Adaptado en Personas con Discapacidad','Promoción de la Salud','Diseño y Gestión de los Proyectos en AF','Tecnologías para la AF y Entrenamiento en Salud'],
  9:['Seminario de Título I'],
  10:['Seminario de Título II'],
};

// Licenciatura en Estudios Internacionales · 16057_LICENCIATURA EN ESTD INTERNACIONALES.pdf
MALLAS_USACH_EXTRA['USACH-LICENCIATURA-EN-ESTUDIOS-INTERNACIONALES']={
  1:['Introducción a los Estudios Internacionales','Expresión Escrita para el Análisis de los Estudios Internacionales','Fundamentos Epistemológicos para las Ciencias Sociales','Teoría Política','Introducción al Derecho','Inglés I'],
  2:['Historia Mundial Contemporánea','Metodología de la Investigación en Ciencias Sociales','Ciencia Política','Derecho Internacional','Inglés II'],
  3:['Estudios de Área: Europa','Microeconomía','Razonamiento Lógico - Matemático','Sistema Político Chileno','Teoría Organizacional y de la Decisión','Inglés III'],
  4:['Estudios de Área: América del Norte','Macroeconomía','Probabilidades','Relaciones Internacionales I','Administración Pública','Inglés IV'],
  5:['Estudios de Área: América Latina','Economía Política Internacional I','Estadística','Relaciones Internacionales II','Políticas Públicas','Inglés V'],
  6:['Estudios de Área: Asia','Economía Política Internacional II','Estudio de Casos y Métodos Comparados','Análisis Político Latinoamericano','Estudios de Seguridad','Inglés VI'],
  7:['Estudios de Área: África','Desarrollo Económico Internacional','Taller de Diseño de Investigación','Organizaciones Internacionales','Análisis de Conflictos Internacionales','Inglés VII'],
  8:['Estudios de Área: Medio Oriente','Seminario de Grado','Política Exterior y Diplomacia','Políticas de Derechos Humanos','Inglés VIII'],
  9:['Seminario de Título I'],
  10:['Seminario de Título II'],
};

// Obstetricia y Puericultura · 16093_OBSTETRICIA Y PUERICULTURA.pdf
MALLAS_USACH_EXTRA['USACH-OBSTETRICIA-Y-PUERICULTURA']={
  1:['Anatomía General','Biología Celular y Genética','Fundamentos Matemáticos y Físicos Biomédicos','Química General y Orgánica','Salud Mental y Autocuidado','Humanización en Salud y Fundamentos de la Matronería','Introducción a las Tecnologías de la Información y Comunicación','Inglés I'],
  2:['Anatomía Aplicada a la Matronería','Fisiología Clínica','Histología','Bioquímica','Psicología Aplicada al Curso de Vida','Introducción a los Cuidados Clínicos de Matronería','Microbiología','Inglés II'],
  3:['Embriología','Cuidados Clínicos de Matronería Médico Quirúrgico','Fisiopatología','Farmacología','Obstetricia Fisiológica Integral I','Neonatología I: Adaptación del Neonato a la vida Extrauterina','Inglés III'],
  4:['Parasitología','Educación para la Salud','Atención en Anticoncepción','Obstetricia Fisiológica Integral II','Neonatología II: Patología Neonatal Básica','Salud Pública y Epidemiología','Inglés IV'],
  5:['Sexualidad y Curso de Vida','Metodología de la Investigación en Salud','Salud Familiar y Comunitaria','Atención En Salud Sexual y Ginecológica En el Curso de Vida','Obstetricia Patológica','Neonatología III: Patología Neonatal Avanzada','Matronería Clínica Comunitaria I','Matronería Clínica Hospitalaria I'],
  6:['Perspectiva de Género y Diversidad en Matronería','Bioestadística e Investigación Aplicada en Salud','Gestión de las Tecnologías Aplicadas en Salud'],
  7:['Seminario de Grado Académico','Gestión y Liderazgo','Ecografía e Imageneología en Matronería','Matronería Oncológica','Matronería Clínica Comunitaria II','Matronería Clínica Hospitalaria II'],
  8:['Habilidades para el Desempeño Profesional','Medicina Legal en Matronería','Ética del Ejercicio Profesional'],
  9:['Internado de Obstetricia','Internado de Atención Primaria','Internado de Neonatología','Internado de Ginecología'],
};

// Pedagogía en Castellano · 160510_PEDAGOGÍA EN CASTELLANO.pdf
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-CASTELLANO']={
  1:['Morfosintaxis del Castellano I','Fonética y Fonología del Castellano I','Introducción a la Lectura Literaria','Literatura Narrativa','Teoría de la Educación','Producción y Comprensión de Textos Orales y Escritos I','Inglés I'],
  2:['Morfosintaxis del Castellano II','Fonética y Fonología del Castellano II','Literatura Lírica I','Literatura Dramática','Sociología de la Educación','Producción y Comprensión de Textos Orales y Escritos II','Inglés II'],
  3:['Semántica y Pragmática','Latín I','Literatura Lírica II','Literatura General I','Psicología del Niño y del Adolescente','Producción y Comprensión de Textos Orales y Escritos III','Inglés III'],
  4:['Gramática del Texto','Latín II','Etnoliteraturas de América','Literatura General II','Sistema Educativo y Gestión Educacional','Habilidades de Expresión Vocal, Corporal y Escénica','Inglés IV'],
  5:['Análisis del Texto','Lingüística Diacrónica Española','Literatura Española I','Letras Coloniales','Teoría y Diseño Curricular de Lenguaje y Comunicación'],
  6:['Análisis del Discurso','Semiótica y Multimodalidad','Literatura Española II','Literatura Latinoamericana S. XIX','Didáctica de la Lengua I','Evaluación y Diseño de Instrumentos'],
  7:['Teorías y Metodologías de Análisis del Lenguaje','Teoría de la Comunicación','Literatura Chilena del S. XIX','Literatura Latinoamericana S. XX y XXI','Didáctica de la Lengua II','Ética General y Profesional'],
  8:['Taller de Teorías Literarias y Estudios Culturales','Literatura Chilena del S. XX y XXI','Proyecto de Innovación','Didáctica de la Literatura','Metodología de la Investigación Educacional'],
};

// Pedagogía en Filosofía · 16053_PEDAGOGÍA EN FILOSOFÍA.pdf
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-FILOSOFIA']={
  1:['Problemas Fundamentales de Filosofía Griega','Análisis de Textos de Filosofía Griega','Griego','Fundamentos de la Lógica Elemental','Fundamentos de la Epistemología','Estética','Antropología Filosófica','Filosofía Política I'],
  2:['Problemas Fundamentales de Filosofía Medieval','Análisis de Textos de la Filosofía Medieval','Latín','Historia de las Ideas Científicas','Lenguaje y Mundo','Ética','Filosofía Política II','Inglés I'],
  3:['Problemas Fundamentales de Filosofía Moderna','Análisis de Textos de la Filosofía Moderna','Análisis Lógico del Razonamiento Natural y Científico','Lenguaje y Conocimiento','Filosofía de la Educación','Pensamiento Filosófico Iberoamericano I','Inglés II'],
  4:['Problemas Fundamentales de Filosofía Contemporánea','Análisis de Textos de la Filosofía Contemporánea','Introducción a la Filosofía de las Ciencias','Lenguaje y Sujeto','Teoría de los Valores','Pensamiento Filosófico Iberoamericano II','Políticas Educativas y Análisis Comparado de los Sistemas Educativos','Inglés III'],
  5:['Filosofía de la Historia','Seminario en Lógica Filosófica','Debates Contemporáneos en Filosofía Política','Ciencia, Técnica y Sociedad','Taller de Desarrollo Curricular de Aula','Análisis del Desarrollo y el Aprendizaje Juvenil','Taller de Observación de la Realidad Educativa','Inglés IV'],
  6:['Seminario en Problemas de la Metafísica','Seminario en Filosofía de las Ciencias','Debates Contemporáneos en Filosofía de la Psicología y Cognición','TIC para el Aula','Evaluación para el Aprendizaje','Investigación Educativa','Taller de Observación de la Realidad del Aula'],
  7:['Métodos Filosóficos Contemporáneos','Análisis Comparado de los Sistemas Escolares','Seminario de Filosofía Política','Taller de Discurso Efectivo en el Aula','Taller de Evaluación para el Aprendizaje de la Filosofía','Proyecto de Innovación Educativa'],
  8:['Técnicas Avanzadas en Argumentación Filosófica','Seminario en Problemas Éticos y Antropológicos Contemporáneos','Taller de Inclusión Escolar','Introducción a la Didáctica de la Filosofía','Taller de Proyecto de Seminario de Tesis'],
  9:['Taller de Jefatura de Curso y Orientación','Taller en Didáctica de la Filosofía Aplicada al Aula I','Seminario de Tesis I'],
  10:['Ética Profesional Docente','Taller en Didáctica de la Filosofía Aplicada al Aula II','Seminario de Tesis II'],
};

// Pedagogía en Historia y Ciencias Sociales · 16051_PEDAGOGÍA EN HISTORIA Y CIENCIAS SOCIALES.pdf
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES']={
  1:['Introducción al Saber Histográfico','Introducción al Saber Geográfico','Introducción al Saber Cs. Sociales','Introducción al Saber Pedagógico','Mundo Indígena en Chile y América','Mundo Clásico y Formación de Occidente','Configuración Territorial de Chile y América'],
  2:['Epistemología de la Historia','Epistemología de la Geografía','Epistemología de las Cs. Sociales','Epistemología del Saber Pedagógico','Mundo Colonial en Chile y América','Medioevo y Modernidad Temprana','Representación Cartográfica de la Información Social','Alfabetización Digital'],
  3:['Metodología de la Investigación en Historia','Metodología de la Investigación en Cs Sociales','Sociología de la educación','Chile y América en el Siglo XIX','Mundo Moderno y Procesos Revolucionarios','Geografía del medioambiente y Desarrollo Social'],
  4:['Análisis del Sistema Educativo en Chile','Economía, Política y Sociedad','Chile y América en el Siglo XX','Globalización y Construcción del mundo contemporáneo','Geografía del Mundo Globalizado','Planificación territorial y desarrollo sustentable'],
  5:['Análisis de procesos sociales y culturales en perspectiva histórica','Epistemología y metodos de las didácticas en las CCSS','Fundamentos del currículo en Ciencias Sociales','Evaluación para el aprendizaje','Aprendizaje en la Historia, la Geografía y las Cs. Sociales','Inglés I'],
  6:['Análisis de procesos políticos en perspectiva histórica','Didáctica e Innovación en Historia','Didáctica e innovación en Geografía','Elaboración de instrumentos evaluativos aplicados a las Cs. Sociales','Diversidades en el aula','Diseño y planificación curricular de situaciones de enseñanza y aprendizaje','Inglés II'],
  7:['Didáctica e Innovación en la enseñanza de la economía y la ciudadanía','Creación de Ambientes de Aprendizaje para las Cs.Sociales con TIC','Evaluación para el aprendizaje de Historia, Geografía y las Cs.Sociales','Clima de aula para una ciudadanía democrática','Inglés III'],
  8:['Investigación Educativa en la E-A de la Historia, Geografía y Cs. Sociales','Innovación en educación para la mejora escolar','Desarrollo profesional docente','Liderazgos pedagógicos en la comunidad escolar','Inglés IV'],
  9:['Seminario de Título I'],
  10:['Seminario de Título II'],
};

// Pedagogía en Inglés · 16052_PEDAGOGÍA EN INGLÉS.pdf
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-INGLES']={
  1:['Fonética Aplicada I','Sistemas y Usos Lingüísticos del Inglés I','Lengua inglesa I','Abordajes Interseccionales de la Niñez y Adolescencia','Filosofía y Ética de la Educación'],
  2:['Fonética Aplicada II','Sistemas y Usos Lingüísticos del Inglés II','Lengua inglesa II','Enfoques de Aprendizaje para la Niñez y Adolescencia','Fundamentos de la Educación para la Justicia Social'],
  3:['Fonética Aplicada III','Sistemas y Usos Lingüísticos del Inglés III','Lengua inglesa III','Corrientes del Saber Pedagógico','Sistema Escolar Chileno','Introducción a la Didáctica: Perspectivas Críticas'],
  4:['Fonética Aplicada IV','Fundamentos de Lingüística General','Lengua inglesa IV','Fundamentos del Diseño y Desarrollo Curricular','Interculturalidad y Educación Inclusiva','Didáctica de la Especialidad I: Modelos Iniciales de Enseñanza','Introducción a la Literatura'],
  5:['Fonética y Fonología Inglesa I','Lingüística Aplicada I: Bases y Desarrollos Interdisciplinares','Lengua inglesa V','Evaluación para el Aprendizaje','Niñez, Adolescencia y Formación Ciudadana','Didáctica de la Especialidad II: Habilidades Integradas y léxico-gramática','Introducción a los Géneros Literarios'],
  6:['Fonética y Fonología Inglesa II','Lingüística Aplicada II: Paradigmas y Modelos en SLA','Lengua inglesa VI','Investigación Educativa','Liderazgo Pedagógico y Clima de Aula','Didáctica de la Especialidad III: Evaluación para el Aprendizaje','Fundamentos Socioculturales de la Literatura Inglesa'],
  7:['Metodología de la Investigación en Lingüística Aplicada','Lengua inglesa VII','Innovación Educativa','Competencia Digital Docente','Didáctica de la Especialidad IV: Perspectivas Socioculturales','Análisis e Interpretación Literaria Aplicada'],
  8:['Lengua inglesa VIII','Profesor/a Jefe y Comunidad Educativa','Didáctica de la Especialidad V: Perspectivas Lúdicas','Metodología de la Investigación en Literatura'],
  9:['Seminario de Título I'],
  10:['Seminario de Título II'],
};

// Pedagogía en Matemática y Computación · 16045_PEDAGOGÍA EN MATEMATICA Y COMPUTACIÓN (1).pdf
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-MATEMATICA-Y-COMPUTACION']={
  1:['Álgebra y Trigonometría','Geometría en el Plano y el Espacio','Introducción a la Pedagogía en Matemática y Computación','Comunicación Oral y Escrita','Inglés I'],
  2:['Cálculo','Álgebra Lineal','Programación de Computadores','Didáctica de la Matemática','Sociología y Antropología de la Educación','Inglés II'],
  3:['Cálculo diferencial e integral en una variable','Geometría Vectorial','Programación Avanzada con Estructuras de datos','Psicología del Aprendizaje'],
  4:['Cálculo diferencial e integral en varias variables','Estructuras Algebraicas','Sistemas Operativos','Didáctica de la Geometría','Desarrollo Curricular','Inglés III'],
  5:['Matemática General','Estadística descriptiva y probabilidades','Redes de Computadoras y Aplicaciones Móviles','Didáctica del Álgebra','Inglés IV'],
  6:['Modelamiento y Ecuaciones Diferenciales','Estadística Inferencial','Organización, Diseño y Gestión de Base de Datos Educativos','Didáctica del Cálculo','Evaluación de los Aprendizajes'],
  7:['Fundamentos de la Matemática','Didáctica de la Computación','Historia y Epistemología de la Matemática','Inclusión Educativa y Formación Ciudadana','Diseño de Investigaciones en Educación Matemática y Computación'],
  8:['Matemática Financiera','Enseñanza y Aprendizaje en Espacios Virtuales','Didáctica de la Estadística','Gestión Educativa y Convivencia Escolar','Metodología de la Investigación Educativa'],
  9:['Taller de Educación Matemática y Computación','Seminario de Título I'],
  10:['Seminario de Título II'],
};

// Periodismo · 16055_PERIODISMO.pdf
MALLAS_USACH_EXTRA['USACH-PERIODISMO']={
  1:['Reporteo y Ética Periodística','Taller Transmedial de Reporteo','Introducción a las Humanidades y Ciencias Sociales','Filosofía','Epistemología de la Investigación en Comunicación','Inglés I'],
  2:['Fuentes y Ética Periodística','Taller Transmedial de Fuentes Periodísticas','Sociología de las Organizaciones','Historia de las Comunicaciones I','Análisis Político Económico','Teoría del Lenguaje','Metodología de la Investigación en Comunicación I','Inglés II'],
  3:['Entrevistas','Taller Transmedial de Producción Noticiosa','Psicología Social y Comunicación','Historia de las Comunicaciones II','Introducción al Estudio de la Comunicación','Estudios de Semiología y Narrativas','Metodología de la Investigación en Comunicación II','Inglés III'],
  4:['Escrituras de no Ficción','Taller Transmedial de Periodismo Intercultural','Comunicación Organizacional','Economía del Sistema de Medios y las Comunicaciones','Comunicación de Masa y Opinión Pública','Análisis de Imagen','Metodología de la Investigación en Comunicación III','Inglés IV'],
  5:['Reportaje','Taller Transmedial de Reportaje','Comunicación Comunitaria','Estudios de Audiencias, Consumo y Comunidades','Teoría Crítica de la Cultura de las Comunicaciones','Análisis de Contenidos y Discursos'],
  6:['Periodismo de Investigación','Taller Transmedial de Periodismo de Largo Formato','Comunicación Política','Estrategias Digitales, Inteligencia Artificial y Métricas','Sociología del Periodismo y Mediatización','Proyecto de Grado'],
  7:['Verificación de Información','Comunicación Corporativa','Modelos de Negocio y Sostenibilidad de las Comunicaciones','Ética Periodística, Libertad de Expresión y Derecho a la Comunicación','Comunicación Pública de la Ciencia y la Tecnología','Seminario de Grado I'],
  8:['Postproducción Periodística','Taller Transmedial de Postproducción Periodística','Gestión de Estrategias de Comunicación Pública','Taller de Creación de Medios Sostenibles','Políticas de Comunicación','Seminario de Grado II'],
  9:['Diseño de Proyecto Final de Titulación'],
};

// Psicología · 16060_PSICOLOGÍA.pdf
MALLAS_USACH_EXTRA['USACH-PSICOLOGIA']={
  1:['Fundamentos de Investigación en Psicología','Introducción a la Disciplina Psicológica','Bases Biológicas de Psicología','Fundamentos Teórico-Sociales en Psicología','Inglés I','Fundamentos Filosóficos de la Psicología'],
  2:['Metodología Cuantitativa I','Teorías y Perspectivas Psicológicas I','Aprendizaje, Memoria y Cognición','Afectividad y Motivación','Inglés II'],
  3:['Metodología Cuantitativa II','Teorías y Perspectivas Psicológicas II','Psicología del Ciclo Vital I','Psicología Social I','Inglés III'],
  4:['Metodología Cualitativa I','Teorías de la Personalidad I','Psicología del Ciclo Vital II','Psicología Social II','Inglés IV'],
  5:['Metodología Cualitativa II','Teorías de la Personalidad II','Psicopatología Infanto-Juvenil','Psiquiatría Infanto-Juvenil','Construcción de Test y pruebas Psicológicas'],
  6:['Psicología del Trabajo y las Organizaciones','Psicología Clínica','Psicopatología Adultos','Psiquiatría Adultos','Psicología Educacional'],
  7:['Trabajo de Grado','Evaluación Psicológica Psicométrica','Evaluación Psicológica Proyectiva','Psicología Comunitaria','Psicofarmacología','Diseño y Evaluación de Proyectos de Intervención Psicosocial'],
  8:['Diagnóstico Psicológico'],
  9:['Intervención Psicosocial'],
};

// Publicidad · 16066_PUBLICIDAD.pdf
MALLAS_USACH_EXTRA['USACH-PUBLICIDAD']={
  1:['Pensamiento Histórico Contemporáneo','Inglés Instrumental','Taller Formativo de Iniciación Universitaria','Creación y Producción Imagen Visual','Teoría de la Argumentación','Marketing','Laboratorio de Iniciación en Comunicación Publicitaria'],
  2:['Estadística Aplicada','Inglés Disciplinario','Sujeto, Individuo y Sociedad','Creación y Producción Visual Aplicada','Marketing Digital','Fundamentos del Arte','Laboratorio de Proyectos Publicitarios'],
  3:['Inglés Relacional','Creación y Producción Fotografía Publicitaria','Comunicación y Sociedad','Marketing Estratégico','Semiótica General','Metodología de la Creatividad','Laboratorio de Campañas de Publicidad'],
  4:['Inglés Disciplinario Avanzado','Creación y Producción Musical Publicitaria','Comunicación Persuasiva','Investigación de Mercado','Diseño y Comunicación Visual','Gestión de la Creatividad','Laboratorio de Imagen y Comunicación de Marca'],
  5:['Creación y Producción de Radio y Sonido','Comunicación y Ideología','Estrategia de Medios Publicitarios','Planificación y Gestión de Negocios','Semiótica de la Imagen','Lenguaje Narrativo','Laboratorio Interdisciplinario de Comunicación Publicitaria'],
  6:['Introducción a la Investigación','Creación y Producción Audiovisual','Comunicación Política','Gestión de Medios','Evaluación de Proyectos','Branding','Comunicación Corporativa'],
  7:['Metodología de Investigación','Creación y Producción Multimedia','Laboratorio Comunicación Corporativa','Gestión de Cuentas','Dirección de Medios','Comunicación Estratégica'],
  8:['Ética Profesional','Seminario de Investigación','Laboratorio de Comunicación Estratégica','Dirección de Cuentas','Dirección Creativa','Laboratorio de Consultoría Profesional'],
  9:['Laboratorio de Título'],
};

// Química · 16044_QUIMICA.pdf
MALLAS_USACH_EXTRA['USACH-QUIMICA']={
  1:['Química General I','Biología General','Matemáticas I','Inglés I'],
  2:['Química General II','Biología Celular I','Matemáticas II','Física I','Inglés II'],
  3:['Físico Química I','Química Orgánica I','Matemáticas III','Física II','Inglés III'],
  4:['Físico Química II','Química Orgánica II','Introducción a la Mecánica Cuántica y Espectroscopía Molecular','Química Inorgánica I','Inglés IV'],
  5:['Físico Química III','Química Orgánica III','Estadística','Química Inorgánica II','Química Analítica'],
  6:['Control de Calidad','Bioquímica','Administración de Empresas y Marketing','Química Inorgánica III','Análisis Instrumental I'],
  7:['Operaciones Unitarias I','Quimiometría','Química Ambiental','Unidad de Investigación','Análisis Instrumental II'],
  8:['Operaciones Unitarias II','Biotecnología','Procesos Químicos'],
  9:['Innovación y Emprendimiento','Sistemas Integrados de Gestión','Tesis I'],
  10:['Tesis II'],
};

// Química y Farmacia · 16039_QUIMICA Y FARMACIA.pdf
MALLAS_USACH_EXTRA['USACH-QUIMICA-Y-FARMACIA']={
  1:['Biología Celular','Matemáticas I','Química General I','Introducción a la Farmacia','Inglés I'],
  2:['Morfología','Matemáticas II','Química General II','Física','Inglés II'],
  3:['Fisiología','Bioestadística','Fisico Química I','Química Orgánica I','Inglés III'],
  4:['Fisiopatología','Química Analítica','Fisico Química II','Química Orgánica II','Inglés IV'],
  5:['Bioquímica','Botánica y Fitoterapia','Farmacodinamia','Análisis Instrumental','Economía'],
  6:['Microbiología e Inmunología','Farmaco Química I','Farmacología I','Bioquímica Clínica','Legislación Farmacéutica','Gestión Farmacéutica'],
  7:['Biofarmacia y Farmacocinética','Farmaco Química II','Farmacología II','Toxicología','Salud Pública','Ética'],
  8:['Química de Alimentos','Farmacia Asistencial','Tecnología Farmacéutica I','Nutrición'],
  9:['Tecnología Cosmética','Farmacia Clínica','Tecnología Farmacéutica II','Unidad de Investigación'],
  10:['Internado en Farmacia Clínica','Seminario de Título'],
};

// Técnico Universitario en Análisis Químico y Físico · 16040_TECNICO UNIVERSITARIO EN ANALISIS QUIMICO Y FISICO .pdf
MALLAS_USACH_EXTRA['USACH-TECNICO-UNIVERSITARIO-EN-ANALISIS-QUIMICO-Y-FISICO']={
  1:['Química General','Matemáticas','Biología Celular','Expresión Oral y Escrita','Inglés I'],
  2:['Equilibrios Químicos','Física Aplicada a la Instrumentación','Química Orgánica','Cinética y Termodinámica','Inglés II'],
  3:['Química Analítica','Laboratorio de Física','Bioquímica','Prevención de Riesgos','Estadística'],
  4:['Análisis Instrumental Electroquímico y Espectroscópico','Control de Calidad I','Microbiología','Análisis Físico','Informática Aplicada'],
  5:['Análisis Instrumental Cromatográfico','Control de Calidad II','Contaminación Ambiental','Habilidades Laborales'],
};

// Terapia Ocupacional · 16099_TERAPIA OCUPACIONAL_600.pdf (leído el 2026-12-17,
// mirando las páginas: el PDF no trae texto). Las tres Prácticas Profesionales
// ocupan los semestres 9 y 10 juntos: quedan en 9, donde empiezan.
MALLAS_USACH_EXTRA['USACH-TERAPIA-OCUPACIONAL']={
  1:['Concepto Histórico de las Terapias Ocupacionales','Pensamiento Crítico','Práctica I: Reflexividad y Creatividad','Vida Cotidiana y Subjetivación','Salud Colectiva','Teoría Social y Problemas Contemporáneos'],
  2:['Reconocimiento y Diferencia','Pensamiento Crítico Sur','Perspectivas y Sistemas Teóricos en Terapia Ocupacional','Biología General','Anatomía General','Inglés I'],
  3:['Terapias Ocupacionales Desde el Sur','Vida Cotidiana I','Movimiento y Corporalidades Humanas','Fisiología','Práctica II: Perspectivas Críticas en Campos del Hacer en Terapia Ocupacional','Inglés II'],
  4:['Procesos de Salud Enfermedad en el Campo de la Salud Mental','Vida Cotidiana II','Procesos de Salud Enfermedad en el Campo de la Salud Física','Derechos Humanos y Ética del Buen Vivir','Políticas Públicas','Inglés III'],
  5:['Fundamentos y Procesos de Investigación','Proceso de Evaluación en Niñeces','Procesos de Evaluación en Juventudes','Gestión Pública y Proyectos Sociales','Práctica III: Estrategias Transversales de Evaluación en Terapia Ocupacional','Inglés IV'],
  6:['Investigación Participativa','Procesos de Evaluación en el Trabajo','Procesos de Evaluación en Adulteces','Procesos de Evaluación en Personas Mayores','Procesos de Evaluación en Comunidades y Territorios'],
  7:['Proyecto Seminario de Grado','Práctica IV: Estrategias Transversales de Intervención en Terapia Ocupacional','Terapia Ocupacional en Salud Niñeces','Terapia Ocupacional en Salud Juventudes','Accesibilidad y Asistencias Tecnológicas','Terapia Ocupacional en Comunidades y Territorio','Terapia Ocupacional y Justicia'],
  8:['Seminario de Grado','Terapia Ocupacional en Salud Adulteces','Terapia Ocupacional en Salud Personas Mayores','Asistencias Tecnológicas y Ortesis','Terapia Ocupacional y Trabajo','Terapia Ocupacional en Educación'],
  9:['Práctica Profesional Salud','Práctica Profesional Educación/Trabajo','Práctica Profesional Comunidad y Territorio/Justicia'],
};

// Ingeniería Estadística · 2026-09/16048_INGENIERÍA ESTADISTICA_100.pdf
// (Plan de estudios Resolución N° 4125 año 2025). Leído mirando la página.
// Fuera: Electivo I–IV.
MALLAS_USACH_EXTRA['USACH-INGENIERIA-ESTADISTICA']={
  1:['Introducción a la Probabilidad y Estadística','Cálculo I','Álgebra I','Taller de Desarrollo de Habilidades'],
  2:['Cálculo de Probabilidades','Cálculo II','Álgebra II','Computación I','Inglés I','Técnicas de la Expresión Oral y Escrita'],
  3:['Teoría de Probabilidad','Cálculo III','Introducción a las Ciencias de la Ingeniería','Computación II','Inglés II'],
  4:['Inferencia Estadística','Estadística Bayesiana','Métodos Numéricos','Computación III','Inglés III'],
  5:['Muestreo','Modelos Lineales','Estadística No Paramétrica','Simulación Estadística','Inglés IV'],
  6:['Procesos Estocásticos','Métodos Multivariantes','Ética Estadística','Modelos Lineales Generalizados','Métodos Computacionales Estadísticos'],
  7:['Series de Tiempo','Psicometría','Aprendizaje Estadístico','Comunicación Integral y Liderazgo'],
  8:['Taller I','Geoestadística','Inducción Laboral','Evaluación de Proyectos'],
  9:['Taller II','Seminario de Tesis I'],
  10:['Seminario de Tesis II'],
};

// Ingeniería de Alimentos · 2025-11/16067_INGENIERIA DE ALIMENTOS_0.pdf
// (Plan de estudios Resolución N° 9388 año 2016). Leído mirando la página y
// cotejado con la capa de texto del PDF.
// Fuera: Electivo de Especialización I–II y Práctica Profesional.
MALLAS_USACH_EXTRA['USACH-INGENIERIA-DE-ALIMENTOS']={
  1:['Introducción a la Ingeniería de Alimentos','Fundamentos de Matemáticas','Estadística Descriptiva y Probabilidades','Química General','Desarrollo de Habilidades para Ingenieros','Inglés I'],
  2:['Tópicos en Ingeniería de Alimentos','Cálculo','Álgebra Lineal','Física I','Biología','Inglés II'],
  3:['Propiedades Físicas de los Alimentos','Cálculo Avanzado','Física II','Análisis Químico e Instrumental','Química Orgánica','Inglés III'],
  4:['Termodinámica','Bioquímica de Alimentos I','Ecuaciones Diferenciales','Computación Aplicada para Ingeniería','Introducción a la Economía','Inglés IV'],
  5:['Ingeniería de Alimentos I','Bioquímica de Alimentos II','Microbiología de Alimentos I','Química y Análisis de Alimentos','Investigación de Operaciones','Control de Calidad'],
  6:['Ingeniería de Alimentos II','Análisis Sensorial de Alimentos','Microbiología de Alimentos II','Liderazgo y Capital Humano','Logística de Procesos y Productos','Inducción Laboral (Práctica Inicial)'],
  7:['Fundamentos de Procesamiento de Alimentos I','Procesamiento de Productos Hortofrutícolas','Procesamiento de Productos Pecuarios','Envases de Alimentos','Contabilidad y Costos','Toxicología Alimentaria'],
  8:['Fundamentos de Procesamiento de Alimentos II','Ingeniería Bioprocesos','Desarrollo de Productos Alimentarios','Gestión de Retail Alimentario','Gestión de la Producción y la Organización','Sistemas de Gestión de Calidad e Inocuidad Alimentaria'],
  9:['Evaluación y Formulación de Proyectos','Trabajo de Titulación I','Innovación y Emprendimiento','Aseguramiento de la Calidad Alimentaria','Nutrición'],
  10:['Trabajo de Titulación II'],
};

// Gestión de Personas · 2026-06/GESTION-DE-PERSONAS_MALLA-CURRICULAR.pdf
// (Plan de estudios 7186 año 2024). Leído mirando la página.
// Fuera: Práctica Profesional y Electivo (9.°).
MALLAS_USACH_EXTRA['USACH-GESTION-DE-PERSONAS']={
  1:['Introducción a la Gestión de Personas','Administración','Psicología General','Matemáticas I','Uso de Recursos de Información','Inglés I'],
  2:['Formación Ciudadana','Economía de Negocios','Procesos Cognitivos y Afectivos','Matemáticas II','Ofimática Aplicada a la Gestión de Personas','Inglés II'],
  3:['Gestión I: Bienestar Organizacional y Calidad de Vida','Estrategia Organizacional','Neurociencia','Métodos Cuantitativos I','Introducción a la Programación Aplicada','Inglés III'],
  4:['Gestión II Capacitación','Responsabilidad Social y Sustentabilidad','Taller de Integración Gestión de Personas','Métodos Cuantitativos II','Procesamiento y Bases de Datos','Inglés IV'],
  5:['Gestión III Reclutamiento y Selección','Contabilidad','Antropología del Trabajo','Metodología de Investigación Cuantitativa','Visualización y Minería de Datos','Legislación Laboral I'],
  6:['Gestión IV Compensaciones y Desempeño','Finanzas y Presupuestos','Psicología Laboral','Metodología de Investigación Cualitativa','Machine Learning','Legislación Laboral II'],
  7:['Remuneraciones','Formulación y Evaluación de Proyectos','Sociología del Trabajo','Cambio Organizacional','Machine Learning Avanzado','Relaciones Laborales'],
  8:['Proyecto de Titulación','Control de Gestión','Comunicación y Negociación','Transformación Digital','Proyecto de Analítica de Personas','Gestión de la Innovación'],
  9:['Seminario de Titulación'],
};

// Medicina · 2026-09/16091_MEDICINA_.pdf («PROGRAMA DE ESTUDIOS Resolución en
// tramitación. El plan de estudio sujeto a confirmación.»). Leído mirando la
// página: el PDF no trae texto. «Clínica de Especialidades» ocupa los
// semestres 9 y 10 juntos: queda en 9, donde empieza.
// Fuera: Formación Integral I–III (electivos de formación integral).
MALLAS_USACH_EXTRA['USACH-MEDICINA']={
  1:['Ética y Filosofía de la Medicina','Historia de la Medicina y Salud Pública Chilena','Anatomía Humana I','Estructura y Procesos Celulares','Fundamentos Químicos para la Medicina','Matemática y Física','Inglés I'],
  2:['Herramientas Digitales en Medicina','Bioestadística para Medicina','Anatomía Humana II','Histología General','Fundamentos Bioquímicos de la medicina','Inglés II'],
  3:['Fisiología I','Histología de Sistemas','Medicina, Sociedad y Cultura','Técnicas de Enfermería','Metodología de la Investigación','Inglés III'],
  4:['Fisiología II','Embriología','Comunicación Efectiva en Salud','Neurociencias','Inglés IV'],
  5:['Semiología','Fundamentos Microbiológicos de las Enfermedades Infecciosas','Fisiopatología Clínica I','Semiología Neurológica','Farmacología Clínica I','Anatomía Patológica I'],
  6:['Medicina Interna I','Bases Clínicas de las Enfermedades Infecciosas','Fisiopatología Clínica II','Imagenología','Farmacología Clínica II','Anatomía Patológica II','Semiología Quirúrgica'],
  7:['Medicina Interna II','Salud Pública','Medicina Basada en Evidencia','Neurología','Fisiatría'],
  8:['Cirugía','Geriatría','Ética de la Investigación','Epidemiología','Seminario de Integración Básico - Clínica','Nutrición y Estilo de Vida'],
  9:['Ginecología y Obstetricia','Clínica de Especialidades','Medicina Legal','Psiquiatría Infanto-juvenil','Ética Clínica','Salud Comunitaria'],
  10:['Pediatría','Medicina Familiar','Psiquiatría Adulto','Administración en Salud','Alivio del Dolor y Cuidados Paliativos','Medicina de Urgencias'],
  11:['Internado de Medicina Interna'],
  12:['Internado de Pediatría'],
  13:['Internado Cirugía','Internado Salud Comunitaria'],
  14:['Internado Ginecología y Obstetricia'],
};

// Pedagogía en Educación General Básica · 2026-09/16056_PEDAGOGÍA GRAL. BÁSICA_500.pdf
// («PROGRAMA DE ESTUDIOS Resolución en tramitación. El plan de estudio sujeto a
// confirmación.»). Leído el 2026-12-22 mirando la página 2: el PDF no trae texto.
// Solo lo común: fuera los casilleros de mención (Mención I, II y III. A y B,
// Proyecto de Integración A y B), que se parten entre «Lenguaje y
// Comunicación/Historia y Ciencias Sociales» y «Matemáticas/Ciencias Naturales».
// Fuera también: Electivo I–IV, Formación Integral II y Curso Cultural de
// Formación Integral (electivos de formación integral) y la línea de prácticas
// sin nombre de curso (Práctica Inicial, Intermedia I–II, Avanzada I–II,
// Profesional I–II). El 1.er semestre repite «Filosofía y Ética de la Educación
// y las Infancias» en dos casilleros: va una vez.
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA']={
  1:['Abordajes Interseccionales de las Infancias','Fundamentos de la Educación para la Justicia Social','Fundamentos de la Enseñanza de la Matemática en la Escuela básica','Fundamentos de la Enseñanza de la Lengua en la Escuela básica','Filosofía y Ética de la Educación y las Infancias','Inglés I'],
  2:['Enfoques Sociocognitivos y Socioconstructivistas del Aprendizaje en la Infancia','Sistema Educativo Chileno','Números, Operaciones y su Enseñanza','Lectura y Escritura Inicial y su Enseñanza','Fundamentos de la Enseñanza de la Historia, la Geografía y las Ciencias Sociales en la Escuela básica','Ciencia y Sociedad: Enfoques para la Enseñanza de las Ciencias Naturales en la Escuela básica','Inglés II'],
  3:['Teorías y Perspectivas en Pedagogía','Fundamentos de la Educación Intercultural e Inclusiva','Álgebra y Funciones y su Enseñanza','Lectura Comprensiva y Literatura y su Enseñanza','Tiempo Histórico, Procesos Sociales y su Enseñanza','Fenómenos Biológicos y su Enseñanza','Inglés III'],
  4:['Fundamentos del Diseño y Desarrollo Curricular','Geometría y su Enseñanza','La Escritura y su Enseñanza','Espacio Geográfico, Problemas Socioambientales y su Enseñanza','Fenómenos Químicos y su Enseñanza','Sexualidad, Género y Afectividad en Educación','Inglés IV'],
  5:['Evaluación para el Aprendizaje','Probabilidades y Estadística y su Enseñanza','La oralidad y su Enseñanza','Infancia y formación para la Ciudadanía en Escuela básica','Fenómenos Físicos de la Tierra y el Universo y su Enseñanza','Liderazgo Pedagógico y Clima de Aula'],
  6:['Investigación Educativa','Diseño Didáctico y Evaluación para el Aprendizaje de las Matemáticas','Diseño Didáctico y Evaluación para el Aprendizaje de la Lengua','Diseño Didáctico y Evaluación para el Aprendizaje de la Historia, la Geografía y las Cs. Sociales','Diseño Didáctico y Evaluación para el Aprendizaje de las Cs. Experimentales'],
  7:['Innovación Educativa','Pedagogías Inclusivas e Interculturales','Competencia Digital Docente','Educación Física, Salud y su Enseñanza'],
  8:['Seminario de Grado','Las Artes Visuales y su Enseñanza','Profesor Jefe y Comunidad Educativa'],
  9:['Seminario de Título I','Las Artes Musicales, Escénicas y su Enseñanza','Educación Tecnológica y su Enseñanza'],
  10:['Seminario de Título II'],
};

// Pedagogía en Educación Física · 2026-09/16095_PEDAGOGÍA EN EDUCACIÓN FÍSICA_500.pdf
// («PROGRAMA DE ESTUDIOS Resolución N° 538 año 2024»). Leído el 2026-12-23
// mirando la página 2: el PDF no trae texto. Fuera Electivo I–VI y la línea de
// prácticas sin nombre de curso (Práctica Inicial I–II, Intermedia I–II,
// Avanzada I–II, Profesional I–II). Errata corregida: «Danzas Folcloricas» →
// «Danzas Folclóricas».
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-EDUCACION-FISICA']={
  1:['Anatomía I','Fundamentos Químicos y Biológicos de la Actividad Física','Fundamentos de la Motricidad Humana','Bases y Principios del Juego','Fundamentos de Educación y de la Educación Física','Alfabetización de la Escritura y la Oralidad','Expresión Corporal','Inglés I'],
  2:['Anatomía II','Bases de la Bioenergética y Metabolismo para la Actividad Física','Bases Neurobiológicas del Movimiento','Recreación Escolar','Formación Ciudadana en la Educación Física','Alfabetización Académica','Iniciación Deportiva','Inglés II'],
  3:['Introducción a la Biomecánica','Fisiología General y de Sistemas','Aprendizaje y Desarrollo Motriz I','Metodología para una Gimnasia Formativa','Psicología Aplicada a la Actividad Física','Desarrollo de la Actividad Física Infantil y Juvenil','Deportes Atléticos I','Inglés III'],
  4:['Biomecánica Aplicada a la Técnica en la Actividad Física','Fisiología del Ejercicio I','Aprendizaje y Desarrollo Motriz II','Actividades Gimnásticas para el Contexto Escolar','Psicología del Aprendizaje','Metodología de la Investigación','Deportes Atléticos II','Inglés IV'],
  5:['Nutrición Humana','Fisiología del Ejercicio II','Ambientación e Iniciación a Deportes Acuáticos','Actividad Física en la Naturaleza I','Diseño, Planificación y Evaluación de la Educación Física para la Educación Básica','Metodología de la Investigación Cualitativa para la Educación'],
  6:['Nutrición en el Ciclo Vital','Bases del Entrenamiento Humano','Metodología para los Deportes Acuáticos','Actividad Física en la Naturaleza II','Diseño, Planificación y Evaluación de la Educación Física para la Educación Media','Actividad Física Adaptada para la Diversidad Escolar','Metodología de la Investigación Cuantitativa para la Educación'],
  7:['Danzas Folclóricas y Educativas','Metodología de la Enseñanza del Fútbol','Didáctica General y de la Educación Física','Políticas Públicas Asociadas a la Actividad Física','Promoción de la Salud en el Ámbito Escolar','Enfoque de Género en Educación Física','Diseño de Proyecto de Investigación de Grado'],
  8:['Procesos de Inclusión Escolar y Social','Metodología de la Enseñanza del Voleibol','Didáctica de la Educación Física','Política y Normativas Educativas','Tecnología Aplicada a la Actividad Física','Seminario de Proyecto de Investigación de Grado'],
  9:['Metodología de la Enseñanza del Básquetbol','Evaluación en Educación Física','Liderazgo y Gestión Educativa','Mediación y Convivencia Escolar','Diseño y Gestión de Proyectos de Investigación Pedagógica'],
  10:['Creatividad y Manifestaciones Artístico-Culturales en la Educación Física','Ética y Desempeño Profesional Docente','Proyectos de Innovación Pedagógica'],
};

// Licenciatura en Historia · 2026-07/16058_LICENCIATURA EN HISTORIA.pdf
// («PROGRAMA DE ESTUDIOS Resolución N° 6851 año 2019»). Leído el 2026-12-25
// mirando la página 2: la capa de texto sale mezclada entre columnas. Fuera
// Electivo de Profundización I–III, Electivo América I–II, Electivo Chile I–II,
// «Electivo de Gestión Cultural: Gestión Cultural Comunitaria/Sector
// Público/Patrimonio» y Curso de Formación Integral I–III. El 8.° es casi todo
// electivos: queda solo el Seminario. Erratas corregidas: «Histográfica/
// Histográfico» → «Historiográfica/Historiográfico» y «del capitalismo» →
// «del Capitalismo».
MALLAS_USACH_EXTRA['USACH-LICENCIATURA-EN-HISTORIA']={
  1:['Introducción a la Comprensión Sociocultural de la Humanidad','Pueblos y Culturas Originarias de América','Epistemología de la Historia','Epistemología de las Ciencias Sociales','Inglés I','Estudios de la Cultura'],
  2:['Mundo Clásico y Formación de Occidente','Pueblos y Culturas Originarias de Chile','Métodos para la Producción Historiográfica','Introducción al Pensamiento Histórico Decolonial','Historia, Cultura y Territorio','Inglés II','Historia y Teoría del Arte'],
  3:['Ruralidad y relaciones de Poder: Occidente y Ultramar','Sistemas de Colonización en América y Chile','Escritura Académica I','Método de los Estudios Socioculturales en la Construcción de Conocimiento','Inglés III','Teoría y Práctica de la Gestión Cultural'],
  4:['La Modernidad y los Orígenes Europeos del Capitalismo','Crisis Colonial en Chile y Proceso de Independencia','Escritura Académica II','Métodos Políticos y Económicos en la Construcción del Conocimiento Historiográfico','Inglés IV','Patrimonio'],
  5:['Expansión Mundial del Capitalismo','Chile: Dilemas de la Elite y Surgimiento de Alternativas (1850 - 1930)','Constitución de Estados Nacionales en América y Movimientos de Resistencia','Teoría de la Historia e Historia de la Historiografía','Taller de Investigación I','Políticas Culturales'],
  6:['Relaciones y Movimientos de Liberación','Chile: Desarrollismos, Proyectos Populares y Dictadura','Revoluciones, Nuevas Formas de Estado y Sistemas Económicos en América','Otras Epistemologías: Territorios y Subalternidades','Taller de Investigación II','Planificación y Desarrollo de la Gestión Cultural'],
  7:['Globalización y Emancipaciones Contemporáneas','Neoliberalismo y Movimientos Sociales en Chile','Seminario de Construcción Historiográfica I','Diseño y Evaluación de la Gestión Cultural'],
  8:['Seminario de Construcción Historiográfica II'],
};

// Pedagogía en Química y Biología · 2026-09/16043_PEDAGOGIA EN QUIMICA Y BIOLOGIA.pdf
// («PLAN DE ESTUDIOS Resolución N° 6467 año 2024»). Leído el 2026-12-25
// mirando la página 2: la capa de texto cruza columnas. Fuera Electivo I y II.
// Quedan las prácticas con nombre (Inicial, intermedia, Integrada I–II,
// Profesional I–III), los dos «Formación Integral:» con nombre, «Proyecto
// Integrado de Investigación» y «Trabajo de Titulación». Erratas corregidas:
// «Físicoquímica» → «Fisicoquímica», «Curriculum» → «Currículum»,
// «ciencia,tecnología» → «ciencia, tecnología».
MALLAS_USACH_EXTRA['USACH-PEDAGOGIA-EN-QUIMICA-Y-BIOLOGIA']={
  1:['Química General I','Matemáticas I','Biología General','Aprendizaje Autónomo: Lectura y escritura científica','Inglés I'],
  2:['Química General II','Matemáticas II','Biología Celular','Historia, sociedad y filosofía de la ciencia','Inglés II'],
  3:['Química Inorgánica','Física','Biología Vegetal','Formación Integral: Pensamiento científico y pensamiento científico escolar','Inglés III'],
  4:['Química Orgánica I','Fisicoquímica I','Biología Animal','Práctica Inicial: Reflexión y Construcción de la Identidad Docente en el Aula','Psicología del Aprendizaje de las Ciencias','Inglés IV'],
  5:['Química Orgánica II','Fisicoquímica II','Biología humana y salud','Didáctica de las Ciencias: indagación e investigación científica escolar','Práctica intermedia: Gestión pedagógica y responsabilidad profesional del profesorado'],
  6:['Bioquímica','Genética y Herencia','Didáctica de la Biología','Práctica Integrada I: Diseño y planeación Didáctica en Ciencias','Currículum para la enseñanza de las Ciencias','Formación Integral: Inclusión, Género y Diversidad en las Enseñanzas de las Ciencias'],
  7:['Perspectivas sobre ciencia, tecnología e innovación','Ecología','Didáctica de la Química','Práctica Integrada II: Interdisciplinaria en Ciencias Naturales','Evaluación para el Aprendizaje de las Ciencias','Entornos Digitales para el aprendizaje de las Ciencias'],
  8:['Educación Científica global y ciudadana','Procesos de diversificación Biológica','Práctica Profesional I: Intervención interdisciplinaria en el aula de Ciencias','Metodología de la Investigación Educacional','Desarrollo profesional docente, liderazgo educativo y convivencia escolar'],
  9:['Práctica Profesional II: Enseñanza de la Biología','Proyecto Integrado de Investigación'],
  10:['Práctica Profesional III: Enseñanza de la Química','Trabajo de Titulación'],
};

// Diseño Industrial · Resolución N° 4911 año 2021 (rige desde 2022; la ficha de
// admisión de 2025-11 cita la misma). Fuera Electivo Profesional y la inducción
// laboral. Nombres corregidos con la ficha donde la resolución trae erratas.
MALLAS_USACH_EXTRA['USACH-DISENO-INDUSTRIAL']={
  1:['Introducción a la Especialidad','Composición en Diseño','Dibujo y Expresión','Física General','Desarrollo de Habilidades Laborales','Administración','Inglés I'],
  2:['Taller de Diseño Conceptual','Modelado Conceptual de Productos','Geometría Descriptiva','Estadística Descriptiva','Formulación y Evaluación de Proyectos','Álgebra','Inglés II'],
  3:['Taller de Diseño Industrial I','Responsabilidad Social y Sustentabilidad','Representación 3D','Procesos y Operaciones','Desarrollo Tecnológico e Innovación','Cálculo','Inglés III'],
  4:['Taller de Diseño Industrial II','Aplicaciones Computacionales de la Especialidad','Expresión Gráfica CAD','Química General','Gestión de Empresa con Base Tecnológica','Sistemas Integrados de Gestión','Inglés IV'],
  5:['Taller de Diseño de Productos I','Ética y Cultura del Diseño','Post Producción 3D','Ergonomía','Sistemas Paramétricos CAD CAM','Proceso de Fabricación y Manufactura I','Emprendimiento en Industrias Creativas'],
  6:['Taller de Diseño de Productos II','Teoría y Movimientos del Diseño','Ergonomía del Diseño','Diseño de Experiencia de Usuario','Fabricación Digital','Proceso de Fabricación y Manufactura II','Patentes y Propiedad Intelectual'],
  7:['Taller de Diseño de Servicio I','Metodología de la Investigación','Semiología en el Diseño','Diseño de Interfaz de Usuario','Análisis y Simulación Digital','Sistemas de Producción Automatizados','Ecosistema de Innovación'],
  8:['Taller de Diseño de Servicio II','Seminario de Investigación','Metodologías Ágiles','Comunicación y Portafolios de Proyectos','Modelos de Industrias'],
  9:['Proyecto de Titulación'],
};

// Análisis y Gestión de Procesos Productivos · Resolución N° 7093 año 2022 (rige
// desde 2023). Fuera Electivo Profesional y la inducción laboral.
MALLAS_USACH_EXTRA['USACH-ANALISIS-Y-GESTION-DE-PROCESOS-PRODUCTIVOS']={
  1:['Introducción a la Especialidad Tecnológica','Desarrollo de Habilidades Laborales','Administración','Estadística Descriptiva','Álgebra I','Química','Inglés I'],
  2:['Responsabilidad Social y Sustentabilidad','Probabilidades e Inferencia Estadística','Desarrollo Tecnológico e Innovación','Introducción a la Programación Aplicada','Cálculo I','Álgebra II','Inglés II'],
  3:['Formulación y Evaluación de Proyectos','Procesos y Operaciones','Gestión de Producción I: Sistemas Productivos','Gestión de Calidad I: Control Estadístico y Metrología','Aplicaciones Computacionales de la Especialidad','Cálculo II','Inglés III'],
  4:['Sistemas Integrados de Gestión','Gestión de Producción II: Planificación y Control','Gestión de Calidad II: Normativas de Sistemas de Gestión','Gestión Logística I: Abastecimiento','Gestión de Empresa con Base Tecnológica','Física I','Inglés IV'],
  5:['Gestión y Modelamiento de Procesos','Gestión de Producción III: Optimización','Gestión de Calidad III: Auditorías de Gestión','Gestión Logística II: Almacenamiento y Control de Inventario','Metodología de Investigación','Gestión de Bases de Datos Aplicada a los Procesos','Física II'],
  6:['Taller de Modelamiento de Procesos','Simulación de Procesos','Taller de Procesos Industriales','Estudio de Métodos','Gestión Logística III: Distribución y Transporte','Visualización y Análisis de Datos Aplicada a los Procesos','Comunicación Efectiva'],
  7:['Taller de Simulación de Procesos','Reingeniería y Mejora de Procesos','Economía de la Empresa','Gestión de Producción IV: Indicadores y Control de Gestión','Gestión de Calidad IV: Indicadores y Control de Gestión','Gestión Logística IV: Indicadores y Control de Gestión','Inteligencia para la Mejora de Procesos de Negocio'],
  8:['Taller de Reingeniería y Mejora de Procesos','Gestión de Continuidad del Negocio','Estrategia de Operaciones','Seminario de Investigación','Taller de Inteligencia de Negocios','Liderazgo y Emprendimiento'],
  9:['Proyecto de Titulación'],
};

// Prerrequisitos y siglas: resoluciones públicas de transparenciaactiva.usach.cl,
// solo donde el plan calza con la malla de arriba. Detalle en docs/mallas-usach.md.
var REQUISITOS_USACH_EXTRA={};
REQUISITOS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-ELECTRICIDAD']={"Cálculo II para Ingeniería":"Cálculo I para Ingeniería","Álgebra II para Ingeniería":"Álgebra I para Ingeniería","Física II para Ingeniería":"Física I para Ingeniería","Fundamentos de Programación para Ingeniería":"Introducción al Diseño en Ingeniería","Fundamentos de Economía para Ingeniería":"Cálculo I para Ingeniería","Taller de Diseño en Ingeniería":"Fundamentos de Economía para Ingeniería","Inglés II":"Inglés I","Inglés III":"Inglés II","Inglés IV":"Inglés III","Introducción a la Ingeniería Eléctrica":"Introducción al Diseño en Ingeniería","Cálculo para Ingeniería Eléctrica":"Cálculo II para Ingeniería","Ecuaciones Diferenciales para Ingeniería Eléctrica":"Física I para Ingeniería;Cálculo II para Ingeniería","Física para Ingeniería Eléctrica":"Física II para Ingeniería","Ingeniería Termodinámica y Fluidos":"Ecuaciones Diferenciales para Ingeniería Eléctrica","Redes Eléctricas I":"Álgebra II para Ingeniería;Cálculo II para Ingeniería","Ingeniería Electromagnética":"Cálculo para Ingeniería Eléctrica;Física para Ingeniería Eléctrica","Programación Aplicada en Ingeniería Eléctrica":"Fundamentos de Programación para Ingeniería","Fundamentos de Probabilidad y Procesos Aleatorios":"Álgebra II para Ingeniería","Redes Eléctricas II":"Redes Eléctricas I;Ecuaciones Diferenciales para Ingeniería Eléctrica","Sostenibilidad en la Ingeniería Eléctrica":"Introducción a la Ingeniería Eléctrica","Sistemas Electrónicos":"Redes Eléctricas I","Análisis de Señales":"Ecuaciones Diferenciales para Ingeniería Eléctrica","Métodos Numéricos y Optimización":"Ecuaciones Diferenciales para Ingeniería Eléctrica;Programación Aplicada en Ingeniería Eléctrica","Conversión Electromecánica de la Energía":"Redes Eléctricas II;Ingeniería Electromagnética","Regulación y Seguridad Eléctrica":"Sostenibilidad en la Ingeniería Eléctrica","Sistemas Dinámicos":"Análisis de Señales","Sistemas Digitales y Microcontroladores":"Programación Aplicada en Ingeniería Eléctrica","Inglés Comunicativo I":"Inglés IV","Electrónica de Potencia":"Sistemas Electrónicos;Análisis de Señales","Sistemas de Comunicaciones":"Fundamentos de Probabilidad y Procesos Aleatorios;Análisis de Señales","Sistemas de Control":"Sistemas Dinámicos","Sistemas de Energía Eléctrica":"Conversión Electromecánica de la Energía","Inglés Comunicativo II":"Inglés Comunicativo I","Finanzas":"Fundamentos de Economía para Ingeniería","Evaluación de Proyectos":"Regulación y Seguridad Eléctrica","Inglés Comunicativo III":"Inglés Comunicativo II","Inglés Comunicativo IV":"Inglés Comunicativo III"};
REQUISITOS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-METALURGIA']={"Cálculo II para Ingeniería":"Cálculo I para Ingeniería","Álgebra II para Ingeniería":"Álgebra I para Ingeniería","Física II para Ingeniería":"Física I para Ingeniería","Fundamentos de Programación para Ingeniería":"Introducción al Diseño en Ingeniería","Fundamentos de Economía para Ingeniería":"Cálculo I para Ingeniería","Taller de Diseño en Ingeniería":"Fundamentos de Economía para Ingeniería","Inglés II":"Inglés I","Inglés III":"Inglés II","Inglés IV":"Inglés III","Cálculo III para Ingeniería":"Cálculo II para Ingeniería","Ecuaciones Diferenciales para Ingeniería":"Álgebra II para Ingeniería;Cálculo II para Ingeniería","Electricidad y Magnetismo para Ingeniería":"Cálculo II para Ingeniería;Física II para Ingeniería","Complementos de Química I":"Química General para Ingeniería","Análisis Estadístico para Ingeniería":"Cálculo II para Ingeniería","Métodos Numéricos para Ingeniería":"Ecuaciones Diferenciales para Ingeniería","Métodos Gráficos Computacionales":"Fundamentos de Programación para Ingeniería","Termodinámica Metalúrgica I":"Ecuaciones Diferenciales para Ingeniería;Complementos de Química I","Complementos de Química II":"Complementos de Química I","Técnicas Experimentales en Ingeniería":"Análisis Estadístico para Ingeniería","Termodinámica Metalúrgica II":"Termodinámica Metalúrgica I","Administración":"Taller de Diseño en Ingeniería","Ciencia e Ingeniería de Materiales II":"Ciencia e Ingeniería de Materiales I","Comportamiento Mecánico de Sólidos":"Ciencia e Ingeniería de Materiales I;Resistencia de Materiales","Balance de Procesos Metalúrgicos":"Técnicas Experimentales en Ingeniería","Cinética Metalúrgica":"Termodinámica Metalúrgica I","Finanzas":"Administración","Metalurgia Física":"Termodinámica Metalúrgica II;Ciencia e Ingeniería de Materiales II","Metalurgia Mecánica":"Comportamiento Mecánico de Sólidos","Procesamiento de Minerales":"Balance de Procesos Metalúrgicos;Recursos de la Tierra","Gestión Ambiental en Metalurgia":"Recursos de la Tierra","Transformaciones de Fases":"Metalurgia Física","Transferencia de Calor y Masa":"Cinética Metalúrgica;Fluidodinámica","Concentración de Minerales":"Procesamiento de Minerales","Hidrometalurgia":"Cinética Metalúrgica;Balance de Procesos Metalúrgicos","Evaluación de Proyectos":"Finanzas;Gestión Ambiental en Metalurgia","Ingeniería de Materiales":"Metalurgia Mecánica;Transformaciones de Fases","Fundición y Manufactura":"Transformaciones de Fases;Transferencia de Calor y Masa","Pirometalurgia":"Transferencia de Calor y Masa;Concentración de Minerales","Electrometalurgia":"Hidrometalurgia","Diseño y Selección de Materiales":"Ingeniería de Materiales","Metalurgia de las Fundiciones":"Ingeniería de Materiales;Fundición y Manufactura","Optimización y Control de Procesos":"Hidrometalurgia;Pirometalurgia","Laboratorio Integrado de Metalurgia":"Ingeniería de Materiales;Fundición y Manufactura;Pirometalurgia;Electrometalurgia"};
REQUISITOS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-GEOMENSURA-Y-GEOMATICA']={"Cálculo II para Ingeniería":"Cálculo I para Ingeniería","Álgebra II para Ingeniería":"Álgebra I para Ingeniería","Física II para Ingeniería":"Física I para Ingeniería","Fundamentos de Programación para Ingeniería":"Introducción al Diseño en Ingeniería","Fundamentos de Economía para Ingeniería":"Cálculo I para Ingeniería","Taller de Diseño en Ingeniería":"Fundamentos de Economía para Ingeniería","Inglés II":"Inglés I","Inglés III":"Inglés II","Inglés IV":"Inglés III","Cálculo III para Ingeniería":"Cálculo II para Ingeniería","Geología y Morfología":"Diseño Asistido por Computador","Ondas, Óptica y Física Moderna":"Física II para Ingeniería","Hidrología e Hidráulica":"Física II para Ingeniería;Geología y Morfología","Análisis Estadístico para Ingeniería":"Cálculo II para Ingeniería","Ecuaciones Diferenciales para Ingeniería":"Cálculo II para Ingeniería;Álgebra II para Ingeniería","Electricidad y Magnetismo para Ingeniería":"Cálculo II para Ingeniería;Física II para Ingeniería","Cartografía":"Cálculo III para Ingeniería;Hidrología e Hidráulica","Topografía I":"Geología y Morfología;Análisis Estadístico para Ingeniería","Urbanismo y Catastro":"Cartografía","Fotogrametría I":"Ondas, Óptica y Física Moderna;Cartografía","Geofísica y Gravimetría":"Electricidad y Magnetismo para Ingeniería;Ecuaciones Diferenciales para Ingeniería","Topografía II":"Topografía I","Construcción General":"Taller de Diseño en Ingeniería;Topografía I","Legislación General":"Urbanismo y Catastro","Fotogrametría II":"Fotogrametría I","Geodesia":"Geofísica y Gravimetría","Diseño de Obras Viales":"Topografía II;Construcción General","Mecánica de Suelos":"Construcción General","Legislación y Propiedad Minera":"Legislación General","Percepción Remota":"Fotogrametría II","Geodesia Física":"Geodesia","Ajuste de Redes":"Geodesia","Programación Aplicada":"Mecánica de Suelos","Administración y Dirección de Empresas":"Legislación y Propiedad Minera","Planificación Territorial":"Legislación y Propiedad Minera;Percepción Remota","Geodesia Espacial":"Geodesia Física;Ajuste de Redes","Topografía de Minas":"Diseño de Obras Viales;Legislación y Propiedad Minera","Evaluación de Proyectos":"Programación Aplicada","Sismología y Vulcanismo":"Geodesia Espacial","Gestión y Análisis Geoespacial":"Planificación Territorial;Geodesia Espacial","Prevención de Riesgos Laborales":"Topografía de Minas","Infraestructura de Datos Espaciales":"Gestión y Análisis Geoespacial","Proyectos BIM":"Evaluación de Proyectos;Gestión y Análisis Geoespacial"};
REQUISITOS_USACH_EXTRA['USACH-CONTADOR-PUBLICO-Y-AUDITOR-DIURNO']={"Fundamentos de Contabilidad":"Introducción al Medio Profesional","Matemáticas II":"Matemáticas I","Administración y Modelo de Gestión":"Introducción a la Administración","Derecho de Empresas II":"Derecho de Empresas I","Introducción a la Microeconomía":"Introducción a la Economía","Inglés Básico II":"Inglés Básico I","Procesos Contables I":"Fundamentos de Contabilidad","Matemáticas III":"Matemáticas II","Planificación y Dirección Estratégica":"Introducción a la Administración","Derecho Tributario I":"Derecho de Empresas II","Introducción a la Macroeconomía":"Introducción a la Microeconomía","Inglés Básico III":"Inglés Básico II","Fundamentos de Programación":"Matemáticas I","Procesos Contables II":"Procesos Contables I","Probabilidad y Estadística":"Matemáticas II","Fundamentos de Costos":"Fundamentos de Contabilidad","Derecho Tributario II":"Derecho Tributario I","Base de Datos":"Fundamentos de Programación","Inglés Básico IV":"Inglés Básico III","Procesos Contables III":"Procesos Contables II","Control Interno, Gobernanza y Riesgo":"Procesos Contables I","Estadística Inferencial":"Probabilidad y Estadística","Costos para la toma de decisiones":"Fundamentos de Costos","Derecho Tributario III":"Derecho Tributario II","Técnicas informáticas de extracción y análisis de datos":"Base de Datos","Introducción a las Finanzas":"Procesos Contables II","Fundamentos de Auditoría y Ética":"Control Interno, Gobernanza y Riesgo","Presupuestos":"Costos para la toma de decisiones","Derecho Tributario IV":"Derecho Tributario III","Formulación y Preparación de Estados Contables":"Procesos Contables III","Modelamiento de Procesos de Negocios":"Técnicas informáticas de extracción y análisis de datos","Contabilidad Especial":"Procesos Contables III","Control de Gestión":"Costos para la toma de decisiones","Auditoría Financiera":"Formulación y Preparación de Estados Contables","Aplicación de sistemas de información contable":"Formulación y Preparación de Estados Contables","Modelos de regresión":"Introducción a la Macroeconomía","Formulación, evaluación y valorización de empresas":"Introducción a las Finanzas","Contabilidad Gubernamental":"Procesos Contables III","Investigación contable":"Procesos Contables III","Finanzas Corporativas":"Formulación, evaluación y valorización de empresas","Auditoría Interna":"Control de Gestión","Inglés Técnico I":"Inglés Básico IV","Gestión y auditoría de sistemas información":"Modelamiento de Procesos de Negocios","Seminario de Titulación II":"Seminario de Titulación I","Inglés Técnico II":"Inglés Técnico I"};
REQUISITOS_USACH_EXTRA['USACH-PEDAGOGIA-EN-MATEMATICA-Y-COMPUTACION']={"Cálculo":"Álgebra y Trigonometría","Álgebra Lineal":"Álgebra y Trigonometría;Geometría en el Plano y el Espacio","Programación de Computadores":"Introducción a la Pedagogía en Matemática y Computación","Sociología y Antropología de la Educación":"Introducción a la Pedagogía en Matemática y Computación","Inglés II":"Inglés I","Cálculo diferencial e integral en una variable":"Cálculo","Geometría Vectorial":"Álgebra Lineal","Programación Avanzada con Estructuras de datos":"Programación de Computadores","Psicología del Aprendizaje":"Sociología y Antropología de la Educación","Cálculo diferencial e integral en varias variables":"Cálculo diferencial e integral en una variable","Estructuras Algebraicas":"Álgebra Lineal","Sistemas Operativos":"Programación Avanzada con Estructuras de datos","Didáctica de la Geometría":"Didáctica de la Matemática;Geometría en el Plano y el Espacio","Desarrollo Curricular":"Psicología del Aprendizaje","Inglés III":"Inglés II","Estadística descriptiva y probabilidades":"Cálculo diferencial e integral en varias variables","Redes de Computadoras y Aplicaciones Móviles":"Sistemas Operativos","Didáctica del Álgebra":"Álgebra Lineal;Didáctica de la Matemática","Inglés IV":"Inglés III","Modelamiento y Ecuaciones Diferenciales":"Cálculo diferencial e integral en varias variables","Estadística Inferencial":"Estadística descriptiva y probabilidades","Organización, Diseño y Gestión de Base de Datos Educativos":"Sistemas Operativos","Didáctica del Cálculo":"Cálculo diferencial e integral en varias variables;Didáctica de la Matemática","Evaluación de los Aprendizajes":"Desarrollo Curricular","Didáctica de la Computación":"Redes de Computadoras y Aplicaciones Móviles","Historia y Epistemología de la Matemática":"Didáctica del Álgebra;Didáctica del Cálculo","Diseño de Investigaciones en Educación Matemática y Computación":"Evaluación de los Aprendizajes","Matemática Financiera":"Estadística descriptiva y probabilidades","Enseñanza y Aprendizaje en Espacios Virtuales":"Didáctica de la Computación","Didáctica de la Estadística":"Estadística Inferencial","Gestión Educativa y Convivencia Escolar":"Inclusión Educativa y Formación Ciudadana","Metodología de la Investigación Educativa":"Diseño de Investigaciones en Educación Matemática y Computación","Seminario de Título I":"Metodología de la Investigación Educativa","Seminario de Título II":"Seminario de Título I"};
REQUISITOS_USACH_EXTRA['USACH-LCAF-TERAPEUTA-AF-Y-SALUD']={"Desarrollo y Aprendizaje Motor II":"Desarrollo y Aprendizaje Motor I","Bases Biológicas de la AF II":"Bases Biológicas de la AF I","Anatomía Aplicada":"Anatomía General","Actividad Física y Deporte II":"Actividad Física y Deporte I","Búsqueda y Análisis de la Literatura Científica II":"Comunicación Oral y Escrita I","Inglés II":"Inglés I","Fisiología de Sistemas I":"Bases Biológicas de la AF II","Biomecánica Aplicada a la AF I":"Anatomía Aplicada","Actividad Física y Deporte III":"Actividad Física y Deporte I","Desarrollo de la Condición Física I":"Desarrollo y Aprendizaje Motor I","Medicina del Deporte y Primeros Auxilios":"Anatomía Aplicada","Inglés III":"Inglés II","Fisiología de Sistemas II":"Fisiología de Sistemas I","Neurofisiología y Control Motor":"Fisiología de Sistemas I","Biomecánica Aplicada a la AF II":"Biomecánica Aplicada a la AF I","Actividad Física y Deporte IV":"Actividad Física y Deporte II","Desarrollo de la Condición Física II":"Desarrollo y Aprendizaje Motor II","Inglés IV":"Inglés III","Fisiopatología y Farmacología de ECNT I":"Fisiología de Sistemas II","Fisiología del Ejercicio I":"Fisiología de Sistemas II","Evaluación y Planificación del entrenamiento y la AF I":"Actividad Física y Deporte III","Desarrollo de la Condición Física III":"Desarrollo de la Condición Física I","Metodología de la Investigación":"Búsqueda y Análisis de la Literatura Científica II","Fisiopatología y Farmacología de ECNT II":"Fisiopatología y Farmacología de ECNT I","Fisiología del Ejercicio II":"Fisiología del Ejercicio I","Evaluación y Planificación del Entrenamiento y la AF II":"Evaluación y Planificación del entrenamiento y la AF I","Desarrollo de la Condición Física IV":"Desarrollo de la Condición Física II","Nutrición Aplicada a la AF":"Fisiología de Sistemas II","Metodología de la Investigación Aplicada":"Metodología de la Investigación","Fisiología Clínica Ejercicio":"Fisiología del Ejercicio II;Fisiopatología y Farmacología de ECNT II","Metodología y Evaluación del Entrenamiento Adaptado I":"Evaluación y Planificación del Entrenamiento y la AF II","AF en el Curso de la Vida: (Adultez y Envejecimiento) I":"Fisiología del Ejercicio II","AF en Personas con Discapacidad":"Metodología y Didáctica del Entrenamiento y la AF","Salud Pública":"Políticas y Programas de AF y Salud","Bioestadística":"Metodología de la Investigación","Readaptación a la AF y el Deporte":"Biomecánica Aplicada a la AF II","Metodología y Evaluación del Entrenamiento Adaptado II":"Metodología y Evaluación del Entrenamiento Adaptado I","Deporte Adaptado en Personas con Discapacidad":"AF en Personas con Discapacidad","Promoción de la Salud":"Salud Pública","Diseño y Gestión de los Proyectos en AF":"Metodología de la Investigación","Seminario de Título I":"Metodología de la Investigación Aplicada","Seminario de Título II":"Seminario de Título I"};
REQUISITOS_USACH_EXTRA['USACH-DISENO-INDUSTRIAL']={"Taller de Diseño Conceptual":"Introducción a la Especialidad","Modelado Conceptual de Productos":"Composición en Diseño","Geometría Descriptiva":"Dibujo y Expresión","Estadística Descriptiva":"Física General","Formulación y Evaluación de Proyectos":"Desarrollo de Habilidades Laborales;Administración","Álgebra":"Física General","Inglés II":"Inglés I","Taller de Diseño Industrial I":"Taller de Diseño Conceptual","Responsabilidad Social y Sustentabilidad":"Formulación y Evaluación de Proyectos","Representación 3D":"Modelado Conceptual de Productos","Procesos y Operaciones":"Estadística Descriptiva","Desarrollo Tecnológico e Innovación":"Formulación y Evaluación de Proyectos","Cálculo":"Álgebra","Inglés III":"Inglés II","Taller de Diseño Industrial II":"Taller de Diseño Industrial I","Aplicaciones Computacionales de la Especialidad":"Representación 3D","Expresión Gráfica CAD":"Geometría Descriptiva","Química General":"Procesos y Operaciones","Gestión de Empresa con Base Tecnológica":"Desarrollo Tecnológico e Innovación","Sistemas Integrados de Gestión":"Cálculo","Inglés IV":"Inglés III","Taller de Diseño de Productos I":"Taller de Diseño Industrial II","Post Producción 3D":"Aplicaciones Computacionales de la Especialidad","Ergonomía":"Responsabilidad Social y Sustentabilidad","Sistemas Paramétricos CAD CAM":"Expresión Gráfica CAD","Proceso de Fabricación y Manufactura I":"Química General","Emprendimiento en Industrias Creativas":"Gestión de Empresa con Base Tecnológica","Taller de Diseño de Productos II":"Taller de Diseño de Productos I","Teoría y Movimientos del Diseño":"Ética y Cultura del Diseño;Post Producción 3D","Ergonomía del Diseño":"Ergonomía","Fabricación Digital":"Sistemas Paramétricos CAD CAM","Proceso de Fabricación y Manufactura II":"Proceso de Fabricación y Manufactura I","Patentes y Propiedad Intelectual":"Emprendimiento en Industrias Creativas","Metodología de la Investigación":"Teoría y Movimientos del Diseño","Diseño de Interfaz de Usuario":"Ergonomía del Diseño;Diseño de Experiencia de Usuario","Análisis y Simulación Digital":"Fabricación Digital","Sistemas de Producción Automatizados":"Proceso de Fabricación y Manufactura II","Ecosistema de Innovación":"Patentes y Propiedad Intelectual","Taller de Diseño de Servicio II":"Taller de Diseño de Servicio I","Seminario de Investigación":"Metodología de la Investigación","Metodologías Ágiles":"Diseño de Interfaz de Usuario","Comunicación y Portafolios de Proyectos":"Diseño de Experiencia de Usuario","Modelos de Industrias":"Sistemas de Producción Automatizados","Proyecto de Titulación":"Taller de Diseño de Servicio II"};
REQUISITOS_USACH_EXTRA['USACH-ANALISIS-Y-GESTION-DE-PROCESOS-PRODUCTIVOS']={"Responsabilidad Social y Sustentabilidad":"Desarrollo de Habilidades Laborales","Probabilidades e Inferencia Estadística":"Estadística Descriptiva","Desarrollo Tecnológico e Innovación":"Administración","Introducción a la Programación Aplicada":"Introducción a la Especialidad Tecnológica","Cálculo I":"Álgebra I","Álgebra II":"Álgebra I","Inglés II":"Inglés I","Formulación y Evaluación de Proyectos":"Desarrollo Tecnológico e Innovación","Procesos y Operaciones":"Responsabilidad Social y Sustentabilidad","Gestión de Producción I: Sistemas Productivos":"Administración","Gestión de Calidad I: Control Estadístico y Metrología":"Probabilidades e Inferencia Estadística","Aplicaciones Computacionales de la Especialidad":"Introducción a la Programación Aplicada","Cálculo II":"Cálculo I","Inglés III":"Inglés II","Sistemas Integrados de Gestión":"Procesos y Operaciones","Gestión de Producción II: Planificación y Control":"Gestión de Producción I: Sistemas Productivos","Gestión de Calidad II: Normativas de Sistemas de Gestión":"Gestión de Calidad I: Control Estadístico y Metrología","Gestión Logística I: Abastecimiento":"Procesos y Operaciones","Gestión de Empresa con Base Tecnológica":"Formulación y Evaluación de Proyectos","Física I":"Álgebra I;Cálculo I","Inglés IV":"Inglés III","Gestión y Modelamiento de Procesos":"Procesos y Operaciones","Gestión de Producción III: Optimización":"Gestión de Producción II: Planificación y Control","Gestión de Calidad III: Auditorías de Gestión":"Gestión de Calidad II: Normativas de Sistemas de Gestión","Gestión Logística II: Almacenamiento y Control de Inventario":"Gestión Logística I: Abastecimiento","Metodología de Investigación":"Gestión de Empresa con Base Tecnológica","Gestión de Bases de Datos Aplicada a los Procesos":"Aplicaciones Computacionales de la Especialidad","Física II":"Física I","Taller de Modelamiento de Procesos":"Gestión y Modelamiento de Procesos","Simulación de Procesos":"Gestión y Modelamiento de Procesos","Taller de Procesos Industriales":"Sistemas Integrados de Gestión","Estudio de Métodos":"Gestión de Producción II: Planificación y Control","Gestión Logística III: Distribución y Transporte":"Gestión Logística II: Almacenamiento y Control de Inventario","Visualización y Análisis de Datos Aplicada a los Procesos":"Gestión de Bases de Datos Aplicada a los Procesos","Comunicación Efectiva":"Desarrollo de Habilidades Laborales","Taller de Simulación de Procesos":"Simulación de Procesos","Reingeniería y Mejora de Procesos":"Simulación de Procesos","Economía de la Empresa":"Formulación y Evaluación de Proyectos","Gestión de Producción IV: Indicadores y Control de Gestión":"Gestión de Producción III: Optimización","Gestión de Calidad IV: Indicadores y Control de Gestión":"Gestión de Calidad III: Auditorías de Gestión","Gestión Logística IV: Indicadores y Control de Gestión":"Gestión Logística III: Distribución y Transporte","Inteligencia para la Mejora de Procesos de Negocio":"Visualización y Análisis de Datos Aplicada a los Procesos","Taller de Reingeniería y Mejora de Procesos":"Reingeniería y Mejora de Procesos","Gestión de Continuidad del Negocio":"Economía de la Empresa","Estrategia de Operaciones":"Economía de la Empresa","Seminario de Investigación":"Metodología de Investigación","Taller de Inteligencia de Negocios":"Inteligencia para la Mejora de Procesos de Negocio","Proyecto de Titulación":"Seminario de Investigación"};
var SIGLAS_USACH_EXTRA={};
SIGLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-ELECTRICIDAD']={"Cálculo I para Ingeniería":"10138","Álgebra I para Ingeniería":"10139","Física I para Ingeniería":"10140","Introducción a la Química":"11150","Introducción al Diseño en Ingeniería":"10141","Cálculo II para Ingeniería":"10142","Álgebra II para Ingeniería":"10143","Física II para Ingeniería":"10144","Introducción a la Ingeniería Eléctrica":"11151","Fundamentos de Programación para Ingeniería":"10145","Inglés I":"10130","Cálculo para Ingeniería Eléctrica":"11152","Ecuaciones Diferenciales para Ingeniería Eléctrica":"11153","Física para Ingeniería Eléctrica":"11154","Fundamentos de Economía para Ingeniería":"10147","Inglés II":"10131","Ingeniería Termodinámica y Fluidos":"11156","Redes Eléctricas I":"11157","Ingeniería Electromagnética":"11158","Programación Aplicada en Ingeniería Eléctrica":"11159","Taller de Diseño en Ingeniería":"10148","Inglés III":"10132","Fundamentos de Probabilidad y Procesos Aleatorios":"11160","Redes Eléctricas II":"11161","Sostenibilidad en la Ingeniería Eléctrica":"11162","Sistemas Electrónicos":"11163","Análisis de Señales":"11164","Inglés IV":"10133","Métodos Numéricos y Optimización":"11165","Conversión Electromecánica de la Energía":"11166","Regulación y Seguridad Eléctrica":"11167","Sistemas Dinámicos":"11168","Sistemas Digitales y Microcontroladores":"11169","Inglés Comunicativo I":"11170","Electrónica de Potencia":"11171","Sistemas de Comunicaciones":"11172","Sistemas de Control":"11174","Sistemas de Energía Eléctrica":"11175","Inglés Comunicativo II":"11176","Finanzas":"11180","Evaluación de Proyectos":"11181","Inglés Comunicativo III":"11182","Inglés Comunicativo IV":"11188","Proyecto de Especialidad":"11192"};
SIGLAS_USACH_EXTRA['USACH-INGENIERIA-CIVIL-EN-METALURGIA']={"Cálculo I para Ingeniería":"10138","Álgebra I para Ingeniería":"10139","Física I para Ingeniería":"10140","Introducción a la Metalurgia":"16111","Introducción al Diseño en Ingeniería":"10141","Cálculo II para Ingeniería":"10142","Álgebra II para Ingeniería":"10143","Física II para Ingeniería":"10144","Fundamentos de Programación para Ingeniería":"10145","Cálculo III para Ingeniería":"10146","Complementos de Química I":"16115","Fundamentos de Economía para Ingeniería":"10147","Termodinámica Metalúrgica I":"16119","Complementos de Química II":"16120","Taller de Diseño en Ingeniería":"10148","Ciencia e Ingeniería de Materiales I":"16121","Resistencia de Materiales":"16122","Técnicas Experimentales en Ingeniería":"16117","Termodinámica Metalúrgica II":"16124","Inglés I":"10130","Administración":"16125","Ciencia e Ingeniería de Materiales II":"16126","Comportamiento Mecánico de Sólidos":"16127","Balance de Procesos Metalúrgicos":"16128","Cinética Metalúrgica":"16129","Recursos de la Tierra":"16130","Inglés II":"10131","Finanzas":"16131","Metalurgia Física":"16132","Metalurgia Mecánica":"16133","Fluidodinámica":"16134","Procesamiento de Minerales":"16135","Inglés III":"10132","Gestión Ambiental en Metalurgia":"16136","Transformaciones de Fases":"16137","Transferencia de Calor y Masa":"16138","Concentración de Minerales":"16139","Hidrometalurgia":"16140","Inglés IV":"10133","Evaluación de Proyectos":"16141","Ingeniería de Materiales":"16142","Fundición y Manufactura":"16143","Pirometalurgia":"16144","Electrometalurgia":"16145","Diseño y Selección de Materiales":"16147","Metalurgia de las Fundiciones":"16148","Optimización y Control de Procesos":"16150","Laboratorio Integrado de Metalurgia":"16152"};
SIGLAS_USACH_EXTRA['USACH-CONTADOR-PUBLICO-Y-AUDITOR-DIURNO']={"Matemáticas I":"361402","Introducción a la Administración":"361403","Derecho de Empresas I":"361404","Introducción a la Economía":"361405","Introducción al Medio Profesional":"361406","Inglés Básico I":"361407","Fundamentos de Contabilidad":"361401","Matemáticas II":"361410","Administración y Modelo de Gestión":"361411","Derecho de Empresas II":"361412","Introducción a la Microeconomía":"361413","Inglés Básico II":"361414","Procesos Contables I":"361408","Matemáticas III":"361416","Planificación y Dirección Estratégica":"361446","Derecho Tributario I":"361418","Introducción a la Macroeconomía":"361419","Inglés Básico III":"361421","Fundamentos de Programación":"361426","Procesos Contables II":"361415","Fundamentos de Costos":"361424","Derecho Tributario II":"361425","Base de Datos":"361435","Inglés Básico IV":"361428","Procesos Contables III":"361422","Control Interno, Gobernanza y Riesgo":"361431","Costos para la toma de decisiones":"361432","Derecho Tributario III":"361433","Técnicas informáticas de extracción y análisis de datos":"361441","Introducción a las Finanzas":"361437","Fundamentos de Auditoría y Ética":"361438","Presupuestos":"361439","Derecho Tributario IV":"361440","Formulación y Preparación de Estados Contables":"361429","Modelamiento de Procesos de Negocios":"361447","Contabilidad Especial":"361436","Auditoría Financiera":"361445","Aplicación de sistemas de información contable":"361454","Modelos de regresión":"361434","Contabilidad Gubernamental":"361443","Investigación contable":"361450","Finanzas Corporativas":"361451","Auditoría Interna":"361453","Inglés Técnico I":"361442","Gestión y auditoría de sistemas información":"361455","Juego de Empresas":"361449","Seminario de Titulación I":"361461","Seminario de Titulación II":"361465","Inglés Técnico II":"361456"};

// Ingeniería Comercial en Administración de Empresas (plan 2024):
// https://fae.usach.cl/fae/docs/administracion/plan-estudios-ing-com-en-adm-empresas.pdf
MALLAS_USACH_EXTRA['USACH-INGENIERIA-COMERCIAL-ADMINISTRACION-2024']={
  1:['Matemáticas para la Administración y Economía I','Taller de Computación','Introducción a la Economía','Introducción a la Administración','Ética y RSE','Contabilidad General','Taller de Comunicaciones I'],
  2:['Matemáticas para la Administración y Economía II','Álgebra Lineal','Principios de Microeconomía','Teoría Administrativa','Taller de Comunicaciones II','Inglés para la Administración y Economía I'],
  3:['Matemáticas para la Administración y Economía III','Estadísticas para Administración y Economía I','Principios de Macroeconomía','Derecho y Empresa','Contabilidad Financiera y Toma de Decisiones','Inglés para la Administración y Economía II'],
  4:['Inferencia Estadística para Administración','Organización Industrial','Derecho y Empresa II','Sistema de Costos y Toma de Decisiones','Investigación de Operaciones','Habilidades para la Organización I'],
  5:['Comportamiento Organizacional','Finanzas I','Marketing I','Gestión de Operaciones','Habilidades para la Organización II','Inglés para la Administración y Economía III'],
  6:['Transformación Digital I','Gestión de Personas I','Finanzas II','Marketing II','Comportamiento Social y Toma de Decisiones','Práctica I: Apresto Organizacional'],
  7:['Transformación Digital II','Negocios y Sostenibilidad','Acción y Sostenibilidad','Gestión de Personas II','Finanzas III','Marketing III','Inglés para la Administración y Economía IV'],
  8:['Transformación Digital III','Implementación y Control Estratégico','Capacidad Emprendedora','Estrategia de Negocios','Habilidades para la Organización III'],
};
// Ingeniería Comercial en Economía (ingresos desde 2023): https://fae.usach.cl/cice/
MALLAS_USACH_EXTRA['USACH-INGENIERIA-COMERCIAL-ECONOMIA-2023']={
  1:['Matemáticas para la Administración y Economía I','Taller de Computación','Introducción a la Economía','Introducción a la Administración','Contabilidad General','Taller de Comunicaciones I','Ética y Responsabilidad Social Empresarial'],
  2:['Matemáticas para la Administración y Economía II','Álgebra Lineal','Principios de Microeconomía','Teoría Administrativa','Taller de Comunicaciones II','Inglés para la Administración y Economía I'],
  3:['Matemáticas para la Administración y Economía III','Estadística para la Administración y Economía I','Principios de Macroeconomía','Derecho y Empresa','Contabilidad Financiera y Toma de Decisiones','Inglés para la Administración y Economía II'],
  4:['Métodos Cuantitativos','Estadística para la Economía II','Microeconomía I','Comunicación Efectiva','Economía Financiera I','Inglés para la Economía III'],
  5:['Lenguajes de Programación para Economistas','Econometría I','Microeconomía II','Macroeconomía I','Economía Financiera II','Inglés para la Economía IV'],
  6:['Econometría II','Historia Económica','Macroeconomía II','Taller de Comunicación para Economistas'],
  7:['Taller de Habilidades I'],
  8:['Taller Laboral'],
  9:['Proyecto de Título','Inglés para la Economía V'],
  10:['Trabajo de Titulación','Taller de Habilidades II','Inglés para la Economía VI'],
};
REQUISITOS_USACH_EXTRA['USACH-INGENIERIA-COMERCIAL-ADMINISTRACION-2024']={"Matemáticas para la Administración y Economía II":"Matemáticas para la Administración y Economía I","Álgebra Lineal":"Matemáticas para la Administración y Economía I","Principios de Microeconomía":"Introducción a la Economía","Teoría Administrativa":"Introducción a la Administración","Taller de Comunicaciones II":"Taller de Comunicaciones I","Matemáticas para la Administración y Economía III":"Matemáticas para la Administración y Economía II;Álgebra Lineal","Estadísticas para Administración y Economía I":"Matemáticas para la Administración y Economía II","Principios de Macroeconomía":"Introducción a la Economía","Derecho y Empresa":"Ética y RSE","Contabilidad Financiera y Toma de Decisiones":"Contabilidad General","Inglés para la Administración y Economía II":"Inglés para la Administración y Economía I","Inferencia Estadística para Administración":"Estadísticas para Administración y Economía I","Organización Industrial":"Principios de Microeconomía;Principios de Macroeconomía","Derecho y Empresa II":"Derecho y Empresa","Sistema de Costos y Toma de Decisiones":"Contabilidad Financiera y Toma de Decisiones","Investigación de Operaciones":"Matemáticas para la Administración y Economía III;Estadísticas para Administración y Economía I","Habilidades para la Organización I":"Taller de Comunicaciones II","Comportamiento Organizacional":"Teoría Administrativa","Finanzas I":"Sistema de Costos y Toma de Decisiones;Derecho y Empresa II","Marketing I":"Teoría Administrativa;Principios de Microeconomía","Gestión de Operaciones":"Investigación de Operaciones;Estadísticas para Administración y Economía I","Habilidades para la Organización II":"Habilidades para la Organización I","Inglés para la Administración y Economía III":"Inglés para la Administración y Economía II","Transformación Digital I":"Inferencia Estadística para Administración","Gestión de Personas I":"Comportamiento Organizacional","Finanzas II":"Finanzas I","Marketing II":"Marketing I","Comportamiento Social y Toma de Decisiones":"Gestión de Operaciones;Organización Industrial","Práctica I: Apresto Organizacional":"Comportamiento Organizacional;Finanzas I;Marketing I;Gestión de Operaciones","Transformación Digital II":"Transformación Digital I","Negocios y Sostenibilidad":"Práctica I: Apresto Organizacional","Acción y Sostenibilidad":"Práctica I: Apresto Organizacional","Gestión de Personas II":"Gestión de Personas I","Finanzas III":"Finanzas II","Marketing III":"Marketing II","Inglés para la Administración y Economía IV":"Inglés para la Administración y Economía III","Transformación Digital III":"Transformación Digital II","Implementación y Control Estratégico":"Gestión de Personas II;Finanzas III;Marketing III","Capacidad Emprendedora":"Negocios y Sostenibilidad;Acción y Sostenibilidad","Estrategia de Negocios":"Gestión de Personas II;Finanzas III;Marketing III","Habilidades para la Organización III":"Habilidades para la Organización II"};
REQUISITOS_USACH_EXTRA['USACH-PERIODISMO']={"Fuentes y Ética Periodística":"Reporteo y Ética Periodística","Taller Transmedial de Fuentes Periodísticas":"Taller Transmedial de Reporteo","Análisis Político Económico":"Introducción a las Humanidades y Ciencias Sociales","Metodología de la Investigación en Comunicación I":"Epistemología de la Investigación en Comunicación","Inglés II":"Inglés I","Taller Transmedial de Producción Noticiosa":"Taller Transmedial de Fuentes Periodísticas","Psicología Social y Comunicación":"Sociología de las Organizaciones","Historia de las Comunicaciones II":"Historia de las Comunicaciones I","Estudios de Semiología y Narrativas":"Teoría del Lenguaje","Metodología de la Investigación en Comunicación II":"Metodología de la Investigación en Comunicación I","Inglés III":"Inglés II","Escrituras de no Ficción":"Entrevistas","Taller Transmedial de Periodismo Intercultural":"Taller Transmedial de Producción Noticiosa","Comunicación Organizacional":"Psicología Social y Comunicación","Comunicación de Masa y Opinión Pública":"Introducción al Estudio de la Comunicación","Análisis de Imagen":"Estudios de Semiología y Narrativas","Metodología de la Investigación en Comunicación III":"Metodología de la Investigación en Comunicación II","Inglés IV":"Inglés III","Reportaje":"Escrituras de no Ficción","Taller Transmedial de Reportaje":"Taller Transmedial de Periodismo Intercultural","Estudios de Audiencias, Consumo y Comunidades":"Economía del Sistema de Medios y las Comunicaciones","Teoría Crítica de la Cultura de las Comunicaciones":"Comunicación de Masa y Opinión Pública","Periodismo de Investigación":"Reportaje","Taller Transmedial de Periodismo de Largo Formato":"Taller Transmedial de Reportaje","Sociología del Periodismo y Mediatización":"Teoría Crítica de la Cultura de las Comunicaciones","Proyecto de Grado":"Metodología de la Investigación en Comunicación III","Verificación de Información":"Periodismo de Investigación","Modelos de Negocio y Sostenibilidad de las Comunicaciones":"Estrategias Digitales, Inteligencia Artificial y Métricas","Seminario de Grado I":"Proyecto de Grado","Postproducción Periodística":"Verificación de Información","Taller Transmedial de Postproducción Periodística":"Taller Transmedial de Periodismo de Largo Formato","Gestión de Estrategias de Comunicación Pública":"Comunicación Corporativa","Taller de Creación de Medios Sostenibles":"Modelos de Negocio y Sostenibilidad de las Comunicaciones","Seminario de Grado II":"Seminario de Grado I","Diseño de Proyecto Final de Titulación":"Postproducción Periodística"};
SIGLAS_USACH_EXTRA['USACH-INGENIERIA-COMERCIAL-ECONOMIA-2023']={"Matemáticas para la Administración y Economía I":"351401","Taller de Computación":"351406","Introducción a la Economía":"351403","Introducción a la Administración":"351402","Contabilidad General":"351404","Taller de Comunicaciones I":"351407","Ética y Responsabilidad Social Empresarial":"351405","Matemáticas para la Administración y Economía II":"351408","Álgebra Lineal":"351409","Principios de Microeconomía":"351411","Teoría Administrativa":"351410","Taller de Comunicaciones II":"351412","Inglés para la Administración y Economía I":"351413","Matemáticas para la Administración y Economía III":"351414","Estadística para la Administración y Economía I":"351415","Principios de Macroeconomía":"351416","Derecho y Empresa":"351418","Contabilidad Financiera y Toma de Decisiones":"351417","Inglés para la Administración y Economía II":"351419"};
SIGLAS_USACH_EXTRA['USACH-PERIODISMO']={"Reporteo y Ética Periodística":"47400","Taller Transmedial de Reporteo":"47401","Introducción a las Humanidades y Ciencias Sociales":"47403","Filosofía":"47404","Epistemología de la Investigación en Comunicación":"47405","Inglés I":"47406","Fuentes y Ética Periodística":"47407","Taller Transmedial de Fuentes Periodísticas":"47408","Sociología de las Organizaciones":"47409","Historia de las Comunicaciones I":"47410","Análisis Político Económico":"47411","Teoría del Lenguaje":"47412","Metodología de la Investigación en Comunicación I":"47413","Inglés II":"47414","Entrevistas":"47415","Taller Transmedial de Producción Noticiosa":"47416","Psicología Social y Comunicación":"47417","Historia de las Comunicaciones II":"47418","Introducción al Estudio de la Comunicación":"47419","Estudios de Semiología y Narrativas":"47420","Metodología de la Investigación en Comunicación II":"47421","Inglés III":"47422","Escrituras de no Ficción":"47423","Taller Transmedial de Periodismo Intercultural":"47424","Comunicación Organizacional":"47425","Economía del Sistema de Medios y las Comunicaciones":"47426","Comunicación de Masa y Opinión Pública":"47427","Análisis de Imagen":"47428","Metodología de la Investigación en Comunicación III":"47429","Inglés IV":"47430","Reportaje":"47431","Taller Transmedial de Reportaje":"47432","Comunicación Comunitaria":"47433","Estudios de Audiencias, Consumo y Comunidades":"47434","Teoría Crítica de la Cultura de las Comunicaciones":"47435","Análisis de Contenidos y Discursos":"47436","Periodismo de Investigación":"47438","Taller Transmedial de Periodismo de Largo Formato":"47439","Comunicación Política":"47440","Estrategias Digitales, Inteligencia Artificial y Métricas":"47441","Sociología del Periodismo y Mediatización":"47442","Proyecto de Grado":"47443","Verificación de Información":"47445","Comunicación Corporativa":"47446","Modelos de Negocio y Sostenibilidad de las Comunicaciones":"47447","Ética Periodística, Libertad de Expresión y Derecho a la Comunicación":"47448","Comunicación Pública de la Ciencia y la Tecnología":"47449","Seminario de Grado I":"47450","Postproducción Periodística":"47452","Taller Transmedial de Postproducción Periodística":"47453","Gestión de Estrategias de Comunicación Pública":"47454","Taller de Creación de Medios Sostenibles":"47455","Políticas de Comunicación":"47456","Seminario de Grado II":"47457","Diseño de Proyecto Final de Titulación":"47459"};
