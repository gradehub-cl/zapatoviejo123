// Mallas curriculares UBO, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Bernardo O’Higgins.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-ubo.md.
var MALLAS_UBO_EXTRA={};

// Derecho: https://admision.ubo.cl/wp-content/uploads/Malla_DERECHO_UBO-5.pdf
MALLAS_UBO_EXTRA['UBO-DERECHO']={
  1:['Introducción al Derecho','Historia del Derecho','Derecho Romano','Identidad Universitaria I','Lengua Extranjera I'],
  2:['Fundamentos Filosóficos del Derecho','Derecho Civil I','Derecho Procesal I','Identidad Universitaria II','Lengua Extranjera II','Práctica Jurídica I'],
  3:['Derecho Civil II','Derecho Procesal II','Derecho Constitucional I','Formación Ética para el Desarrollo Sostenible','Lengua Extranjera III'],
  4:['Derecho Civil III','Derecho Procesal III','Derecho Constitucional II','Responsabilidad Social y Universitaria','Lengua Extranjera IV','Práctica Jurídica II'],
  5:['Derecho Civil IV','Derecho Procesal IV','Derecho Comercial I','Derecho Penal I','Derecho Administrativo I','Derecho Laboral','Derecho Económico'],
  6:['Derecho Civil V','Derecho Procesal V','Derecho Comercial II','Derecho Penal II','Derecho Administrativo II','Práctica Jurídica III'],
  7:['Derecho Civil VI','Derecho Procesal VI','Métodos Alternativos de Resolución de Conflictos','Derecho Penal III','Derecho Internacional Público','Derecho Tributario I'],
  8:['Metodología de Investigación Cuantitativa','Derecho Civil VII','Derecho Internacional Privado','Derecho Penal IV','Derecho Tributario II','Clínica Jurídica I'],
  9:['Metodología de Investigación Cualitativa','Derecho Civil VIII','Ética','Clínica Jurídica II'],
  10:['Trabajo de Grado'],
};

// Trabajo Social: https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Trabajo-Social.pdf
MALLAS_UBO_EXTRA['UBO-TRABAJO-SOCIAL']={
  1:['Sociología para la Intervención Social','Taller la Persona del Trabajador Social','Introducción al Trabajo Social','Psicología para la Intervención Social','Identidad Universitaria I','Lenguas Extranjeras I'],
  2:['Antropología Social Situada','Metodología para Intervención Social','Psicología Social Contemporánea','Identidad Universitaria II','Lenguas Extranjeras II','Práctica I: Observación'],
  3:['Metodología para la Intervención: Individuo y Familia','Encuadre Sociopolítico y Determinantes Sociales de la Salud','Deontología del Trabajo Social','Formación Ética para el Desarrollo','Lenguas Extranjeras III'],
  4:['Epistemología e Investigación Social','Metodología para la Intervención en Grupos y Redes','Psicopatología y Salud Mental','Responsabilidad Social Universitaria','Lenguas Extranjeras IV','Práctica II: Individuo y Familia'],
  5:['Estadística y Análisis para la Investigación Social','Metodología para la Intervención en Comunidad y Ciudadanía','Planificación Social','Modelos y Teorías Familiares','Fundamentos Sociojurídicos del Estado y las Políticas Públicas','Fundamentos Sociojurídicos del Individuo y Familia'],
  6:['Metodología de Investigación Cuantitativa','Derechos Humanos, Perspectivas de Género e Interculturalidad','Diseño de Programas y Proyectos Sociales','Trabajo Social Clínico y Salud Mental','Teoría Política','Práctica III: Grupos y Redes'],
  7:['Metodología de Investigación Cualitativa','Gerontología Social','Intervención en Crisis','Introducción a la Gestión Económica','Seguridad Social','Legislación y Protección Laboral'],
  8:['Estrategias de Afrontamiento en Crisis No Normativas','Gestión del Conflicto y Mediación','Peritaje Sociofamiliar','Trabajo Social Organizacional','Emprendimiento e Innovación','Seminario de Grado','Práctica Integrada: Comunidad y Ciudadanía'],
  9:['Evaluación de Programas y Proyectos Sociales','Práctica Profesional'],
};

// Psicología: https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Psicologia.pdf
MALLAS_UBO_EXTRA['UBO-PSICOLOGIA']={
  1:['Biología de la Conducta y la Emoción','Taller de Desarrollo Personal y Grupal','Epistemología de las Ciencias Sociales','Objeto de la Psicología','Identidad Universitaria I','Lengua Extranjera I'],
  2:['Neuroanatomía y Neurofisiología','Interseccionalidad y Perspectiva del Otro','Paradigmas Históricos de la Psicología','Identidad Universitaria II','Lengua Extranjera II','Práctica Observacional I'],
  3:['Neurociencia Cognitiva y Conductual','Elaboración de Proyectos Sociales','Psicología del Desarrollo I','Dinámicas de Multiculturalidad','Formación Ética para el Desarrollo Sostenible','Lengua Extranjera III'],
  4:['Introducción a la Metodología de la Investigación','Psicología de la Personalidad','Psicología del Desarrollo II','Responsabilidad Social Universitaria','Lengua Extranjera IV','Práctica Observacional II'],
  5:['Metodología de la Investigación Cuantitativa','Psicopatología','Teoría y Clínica Psicoanalítica I','Teoría y Clínica Sistémica I','Teoría y Clínica Cognitiva y Conductual I','Teoría y Clínica Humanista Existencial I'],
  6:['Metodología de la Investigación Cualitativa','Psiquiatría','Teoría y Clínica Psicoanalítica II','Teoría y Clínica Sistémica II','Teoría y Clínica Cognitiva y Conductual II','Teoría y Clínica Humanista Existencial II'],
  7:['Pruebas Psicodiagnósticas I','Taller Proyecto de Grado','Psicología Jurídica','Psicología Educacional I','Psicología Laboral y Organizacional I','Psicología Social Crítica'],
  8:['Pruebas Psicodiagnósticas II','Seminario de Grado','Clínica Infanto Juvenil','Psicología Educacional II','Psicología Laboral y Organizacional II','Psicología Comunitaria'],
  9:['Psicología del Deporte','Práctica y Proyecto de Acción Profesional I'],
  10:['Práctica y Proyecto de Acción Profesional II'],
};

// Pedagogía en Educación Diferencial con Mención: https://admision.ubo.cl/wp-content/uploads/Malla_EducDIFERENCIAL_UBO-1.pdf
MALLAS_UBO_EXTRA['UBO-PEDAGOGIA-EDUCACION-DIFERENCIAL']={
  1:['Fundamentos Filosóficos de la Educación','Alfabetización Digital','Bases Neurobiológicas del Aprendizaje','Educación Especial: Historia y Nuevas Perspectivas','Identidad Profesional para la Educación Especial','Inglés I','Habilidades Académicas I'],
  2:['Psicología del Aprendizaje y del Desarrollo','Neurociencia y Aprendizaje','Contexto Familiar y Comunitario para el Aprendizaje y la Inclusión','Psicomotricidad para la Diversidad I','Inglés II','Habilidades Académicas II','Práctica I Inicial'],
  3:['Currículum Escolar y Diversidad','Evaluación para el Aprendizaje','Atención Temprana','Psicomotricidad para la Diversidad II','Inglés III','Ética y Ciudadanía','Práctica II Inicial'],
  4:['Diversificación de la Enseñanza para el Aprendizaje','Diversidad y Apoyo Psicoeducativo','Alfabetización, Debates Actuales y Prácticas','Estrategias de Expresión Artística y Creatividad para la Diversidad','Inglés IV','Responsabilidad Social Universitaria','Práctica III Intermedia'],
  5:['Gestión Pedagógica para Instituciones Inclusivas','Evaluación Multidimensional de las Necesidades Educativas Especiales en el Contexto Educativo y Sociofamiliar','Teorías de las Dificultades Específicas del Aprendizaje','Educación en Derechos Humanos: Diversidad y Justicia Social','Práctica IV Intermedia'],
  6:['Didáctica del Lenguaje y la Comunicación','Didáctica de las Matemáticas','Evaluación en DEA: Lectura-Escritura','Evaluación en DEA: Cálculo y Razonamiento Lógico Matemático','Tecnologías para la Diversidad I','Práctica V Avanzada'],
  7:['Intervención en Lectura-Escritura','Intervención en Cálculo y Razonamiento Lógico Matemático','Tecnologías para la Diversidad II','Práctica VI Avanzada'],
  8:['Investigación Educativa','Compromiso Ético Profesional para la Educación Especial','Lenguaje y Comunicación y su Didáctica en Educación Especial','Matemáticas y su Didáctica en Educación Especial','Apoyos Tecnológicos para Personas en Situación de Discapacidad','Práctica VII Avanzada'],
  9:['Proyecto de Grado','Práctica Profesional'],
};

// Pedagogía en Educación Física, Deporte y Recreación para Enseñanza Básica y Media: https://admision.ubo.cl/wp-content/uploads/Malla_EducFISICAyDEPORTE_UBO2021.pdf
MALLAS_UBO_EXTRA['UBO-PEDAGOGIA-EDUCACION-FISICA-DEPORTE-RECREACION-PARA-ENSENANZA-BASICA-MEDIA']={
  1:['Identidad Profesional Docente','Alfabetización Digital','Fútbol','Condición Física General','Inglés I','Habilidades Académicas I'],
  2:['Fundamentos Anatomofisiológico del Movimiento','Currículum en la Educación Física y Salud','Diversidad y Políticas Educativas','Condición Física Específica','Inglés II','Habilidades Académicas II'],
  3:['Evaluación Educacional','Básquetbol','Natación','Inglés III','Ética y Ciudadanía','Práctica Inicial I'],
  4:['Psicología del Aprendizaje y del Desarrollo','Evaluación de la Educación Física y del Deporte','Rescate Acuático y Primeros Auxilios','Inglés IV','Responsabilidad Social Universitaria','Práctica Inicial II'],
  5:['Antropometría en la Actividad Física','Gestión de la Educación Física y el Deporte','Vóleibol','Desarrollo Motor','Danzas Latinoamericanas','Práctica Inicial III'],
  6:['Planificación Diversificada del Aprendizaje','Didáctica de la Educación Física para Enseñanza Básica','Proyectos Deportivos Escolares','Hándbol','Gimnasia Rítmica y Artística','Práctica Intermedia I'],
  7:['Estadística','Actividad Física del Ciclo Vital','Didáctica de la Educación Física para Enseñanza Media','Entrenamiento Físico Deportivo','Fundamentos Psicológicos de la Actividad Física','Práctica Intermedia II'],
  8:['Investigación Educativa','Programas de Entrenamiento Deportivo','Deportes en Ambientes Naturales','Deporte y Movimiento','Atletismo','Práctica Intermedia III'],
  9:['Proyecto de Grado','Promoción de la Actividad Física Saludable','Deporte Inclusivo','Deportes Individuales (Tenis y Deportes de Combate)','Educación Física en la Comunidad Escolar','Práctica Intermedia IV'],
  10:['Práctica Profesional'],
};

// Ingeniería Civil Industrial: https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Ingenieria-Civil-Industrial.pdf
MALLAS_UBO_EXTRA['UBO-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Álgebra I','Cálculo I','Introducción a la Ingeniería','Programación I','Identidad Universitaria I','Lengua Extranjera I'],
  2:['Álgebra II','Cálculo II','Física General','Programación II','Identidad Universitaria II','Lengua Extranjera II'],
  3:['Estadística I','Cálculo III','Termodinámica','Química Industrial','Formación Ética para el Desarrollo Sostenible','Lengua Extranjera III'],
  4:['Estadística II','Ecuaciones Diferenciales','Electricidad y Magnetismo','Ingeniería de Materiales','Responsabilidad Social Universitaria','Lengua Extranjera IV'],
  5:['Calor y Ondas','Contabilidad y Costos','Gestión Logística','Investigación de Operaciones I','Economía'],
  6:['Mecánica de Fluidos','Gestión de Sistemas Ambiental','Gestión de Operaciones','Investigación de Operaciones II','Finanzas'],
  7:['Transformación Digital','Sistemas de Información para la Gestión','Ingeniería Económica','Metodología de la Investigación','Marketing','Innovación, Tecnología y Analítica de Datos'],
  8:['Teoría de Decisiones en Sistemas Complejos','Automatización Industrial y Robótica','Procesos Industriales','Preparación y Evaluación de Proyectos','Ciencia de Datos','Gestión Estratégica'],
  9:['Eficiencia Energética','Liderazgo, Negociación y Gestión del Capital Humano','Sistemas de Gestión y Control Estratégico','Simulación','Gestión de Proyectos','Actividad de Titulación I'],
  10:['Actividad de Titulación II','Práctica Profesional'],
};

// Medicina: https://admision.ubo.cl/wp-content/uploads/malla_pre-Medicina-1.pdf
MALLAS_UBO_EXTRA['UBO-MEDICINA']={
  1:['Bases Químicas de la Medicina','Física Médica','Biomatemáticas','Introducción a la Medicina e Intervención Básica en Emergencias','Inglés I','Habilidades Académicas I'],
  2:['Biología Celular y Molecular Médica','Morfología Integrada I','Salud Pública y Estadística Aplicada a la Medicina','Elementos Clínicos Básicos','Inglés II','Habilidades Académicas II'],
  3:['Bioquímica Médica y Genética Clínica','Morfología Integrada II','Sistema Nacional de Salud I','Inglés III','Integración Clínica I'],
  4:['Morfología Integrada III','Sistema Nacional de Salud II','Metodología Investigación y Medicina Basada en la Evidencia','Bases y Mecanismos de la Salud y la Enfermedad I','Inglés IV','Integración Clínica II'],
  5:['Farmacología General','Sistema Nacional de Salud III','Diagnóstico Clínico I','Bases y Mecanismos de la Salud y la Enfermedad II','Ética y Ciudadanía','Práctica Integrada en Medicina I'],
  6:['Farmacología Clínica','Sistema Nacional de Salud IV','Diagnóstico Clínico II','Bases y Mecanismos de la Salud y Enfermedad III','Medicina Interna I','Práctica Integrada en Medicina II'],
  7:['Bioética Clínica y Antropología Médica','Sistema Nacional de Salud V','Métodos Diagnósticos','Medicina Legal','Medicina Interna II','Práctica Integrada en Medicina III'],
  8:['Oncología','Nutrición','Psicología','Neurología','Responsabilidad Social Universitaria','Práctica Integrada en Medicina IV'],
  9:['Gestión','Ginecología Obstetricia','Ortopedia y Traumatología','Fisiatría','Cirugía','Práctica Integrada en Medicina V'],
  10:['Pediatría','Oftalmología / Otorrinolaringología / Dermatología','Medicina de Urgencia','Psiquiatría','Práctica Integrada en Medicina VI'],
  11:['Internado'],
};

// Obstetricia y Puericultura: https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Obstetricia-y-Puericultura.pdf
MALLAS_UBO_EXTRA['UBO-OBSTETRICIA-PUERICULTURA']={
  1:['Fundamentos de Biología y Genética Humana','Bases Químicas y Bioquímicas de la Vida','Introducción a la Matronería y Promoción en Salud','Salud Pública, Familiar y Comunitaria','Identidad Universitaria I','Lengua Extranjera I'],
  2:['Fisiología y Fisiopatología de Sistemas I','Morfología Micro y Macroscópica','Microbiología y Agentes Infecciosos','Antropología y Ciencias Psicosociales de la Salud Sexual y Reproductiva','Fundamentos de Morfología Perinatal','Identidad Universitaria II','Lengua Extranjera II'],
  3:['Fisiología y Fisiopatología de Sistemas II','Semiología General Aplicada a la Matronería','Matronería Médico-Quirúrgica','Formación Ética para el Desarrollo Sostenible','Lengua Extranjera III','Práctica Integrada en Matronería I'],
  4:['Farmacología Clínica y Fundamental','Ginecología y Planificación Familiar','Obstetricia I','Neonatología I','Responsabilidad Social Universitaria','Lengua Extranjera IV','Práctica Integrada en Matronería II'],
  5:['Gestión Clínica, Liderazgo y Políticas Públicas','Sexualidad Humana y Enfoque de Género','Ginecología Patológica','Obstetricia II','Neonatología II','Práctica Integrada en Matronería III'],
  6:['Matemáticas y Fundamentos de Bioestadísticas','Climaterio, Piso Pélvico y Oncología','Obstetricia III','Neonatología III','Práctica Integrada en Matronería IV'],
  7:['Integrado en Ginecoobstetricia','Metodología de la Investigación Científica','Humanización de la Atención en Salud y Multiculturalidad','Imagenología Aplicada en Matronería','Bioética Aplicada a la Matronería','Práctica Integrada en Matronería V'],
  8:['Integrado en Perinatología y Sexualidad Humana','Seminario de Grado Académico','Medicina Reproductiva','Tecnologías y Emprendimiento Aplicados a la Matronería','Práctica Integrada en Matronería VI'],
  9:['Práctica Profesional Intrahospitalaria I','Práctica Profesional Comunitaria I'],
  10:['Práctica Profesional Intrahospitalaria II','Práctica Profesional Comunitaria II'],
};

// Kinesiología: https://admision.ubo.cl/wp-content/uploads/Malla_KINESIOLOGIA_UBO-5-1.pdf
MALLAS_UBO_EXTRA['UBO-KINESIOLOGIA']={
  1:['Fundamentos de Biología y Genética Humana','Bases Químicas y Bioquímicas de la Vida','Anatomía Aplicada a la Kinesiología','Introducción a la Kinesiología','Identidad Universitaria I','Lengua Extranjera I'],
  2:['Fisiología y Fisiopatología de Sistemas I','Biofísica','Anatomía Funcional y Palpatoria','Kinesiología Basada en la Evidencia Científica','Identidad Universitaria II','Lengua Extranjera II'],
  3:['Fisiología y Fisiopatología de Sistemas II','Farmacología Clínica Fundamental','Movimiento Humano Funcional','Neurofisiología','Salud Pública Comunitaria y Familiar','Formación Ética para el Desarrollo Sostenible','Lengua Extranjera III'],
  4:['Fisiología del Ejercicio','Movimiento Humano Disfuncional','Liderazgo y Gestión','Responsabilidad Social Universitaria','Lengua Extranjera IV','Práctica Integrada en Kinesiología I'],
  5:['Imagenología','Patología Clínica Aplicada en el Curso de Vida','Psicología de Salud y Bienestar','Emprendimiento e Innovación para la Salud Sostenible','Práctica Integrada en Kinesiología II'],
  6:['Evaluación Neurokinésica en el Curso de Vida','Evaluación Cardiorrespiratoria en el Curso de Vida','Evaluación Musculoesquelética en el Curso de Vida','Modelo de Negocios','Metodología de la Investigación','Práctica Integrada en Kinesiología III'],
  7:['Intervención Neurokinésica en el Curso de Vida','Intervención Cardiorrespiratoria en el Curso de Vida','Intervención Musculoesquelética en el Curso de Vida','Innovación Digital en Kinesiología','Agentes Físicos y Nuevas Tecnologías','Práctica Integrada en Kinesiología IV'],
  8:['Intervención Profesional Neurokinésica','Intervención Profesional Cardiorrespiratoria','Intervención Profesional Musculoesquelética','Gestión y Ejecución de Proyectos de Investigación o Emprendimiento','Práctica Integrada en Kinesiología V'],
  9:['Práctica Profesional en Kinesiología I','Práctica Profesional en Kinesiología II'],
  10:['Práctica Profesional en Kinesiología III','Práctica Profesional en Kinesiología IV'],
};

var REQUISITOS_UBO_EXTRA={};
REQUISITOS_UBO_EXTRA['UBO-TRABAJO-SOCIAL']={"Lenguas Extranjeras II":"Lenguas Extranjeras I","Identidad Universitaria II":"Identidad Universitaria I","Práctica I: Observación":"Taller la Persona del Trabajador Social","Lenguas Extranjeras III":"Lenguas Extranjeras II","Práctica II: Individuo y Familia":"Deontología del Trabajo Social;Práctica I: Observación;Metodología para la Intervención: Individuo y Familia","Lenguas Extranjeras IV":"Lenguas Extranjeras III","Responsabilidad Social Universitaria":"Formación Ética para el Desarrollo","Metodología de Investigación Cuantitativa":"Estadística y Análisis para la Investigación Social","Práctica III: Grupos y Redes":"Práctica II: Individuo y Familia;Metodología para la Intervención en Grupos y Redes","Metodología de Investigación Cualitativa":"Epistemología e Investigación Social","Intervención en Crisis":"Psicopatología y Salud Mental","Estrategias de Afrontamiento en Crisis No Normativas":"Intervención en Crisis","Seminario de Grado":"Metodología de Investigación Cuantitativa;Metodología de Investigación Cualitativa","Práctica Integrada: Comunidad y Ciudadanía":"Práctica III: Grupos y Redes;Metodología para la Intervención en Comunidad y Ciudadanía","Peritaje Sociofamiliar":"Fundamentos Sociojurídicos del Individuo y Familia","Evaluación de Programas y Proyectos Sociales":"Planificación Social;Diseño de Programas y Proyectos Sociales","Práctica Profesional":"*Todos los ramos hasta 8.° semestre aprobados"};
REQUISITOS_UBO_EXTRA['UBO-PSICOLOGIA']={"Lengua Extranjera II":"Lengua Extranjera I","Identidad Universitaria II":"Identidad Universitaria I","Neuroanatomía y Neurofisiología":"Biología de la Conducta y la Emoción","Lengua Extranjera III":"Lengua Extranjera II","Psicología del Desarrollo II":"Psicología del Desarrollo I","Lengua Extranjera IV":"Lengua Extranjera III","Práctica Observacional II":"Práctica Observacional I","Metodología de la Investigación Cuantitativa":"Introducción a la Metodología de la Investigación","Metodología de la Investigación Cualitativa":"Introducción a la Metodología de la Investigación","Psiquiatría":"Psicopatología","Teoría y Clínica Psicoanalítica II":"Teoría y Clínica Psicoanalítica I","Teoría y Clínica Sistémica II":"Teoría y Clínica Sistémica I","Teoría y Clínica Cognitiva y Conductual II":"Teoría y Clínica Cognitiva y Conductual I","Teoría y Clínica Humanista Existencial II":"Teoría y Clínica Humanista Existencial I","Taller Proyecto de Grado":"Metodología de la Investigación Cuantitativa;Metodología de la Investigación Cualitativa","Seminario de Grado":"Taller Proyecto de Grado","Pruebas Psicodiagnósticas II":"Pruebas Psicodiagnósticas I","Psicología Educacional II":"Psicología Educacional I","Psicología Laboral y Organizacional II":"Psicología Laboral y Organizacional I","Práctica y Proyecto de Acción Profesional I":"Práctica Observacional I;Práctica Observacional II;Seminario de Grado","Práctica y Proyecto de Acción Profesional II":"Práctica y Proyecto de Acción Profesional I"};
REQUISITOS_UBO_EXTRA['UBO-INGENIERIA-CIVIL-INDUSTRIAL']={"Lengua Extranjera II":"Lengua Extranjera I","Identidad Universitaria II":"Identidad Universitaria I","Álgebra II":"Álgebra I","Cálculo II":"Cálculo I","Programación II":"Programación I","Lengua Extranjera III":"Lengua Extranjera II","Estadística I":"Cálculo II","Cálculo III":"Cálculo II","Ecuaciones Diferenciales":"Cálculo II","Lengua Extranjera IV":"Lengua Extranjera III","Responsabilidad Social Universitaria":"Formación Ética para el Desarrollo Sostenible","Estadística II":"Estadística I","Ingeniería de Materiales":"Química Industrial","Calor y Ondas":"Termodinámica","Mecánica de Fluidos":"Ecuaciones Diferenciales","Gestión de Operaciones":"Gestión Logística","Finanzas":"Contabilidad y Costos","Investigación de Operaciones II":"Investigación de Operaciones I","Ingeniería Económica":"Economía","Metodología de la Investigación":"Estadística II","Automatización Industrial y Robótica":"Transformación Digital","Procesos Industriales":"Gestión de Operaciones","Preparación y Evaluación de Proyectos":"Ingeniería Económica","Gestión Estratégica":"Transformación Digital;Marketing","Eficiencia Energética":"Gestión de Sistemas Ambiental","Sistemas de Gestión y Control Estratégico":"Gestión Estratégica","Simulación":"Procesos Industriales","Gestión de Proyectos":"Preparación y Evaluación de Proyectos","Actividad de Titulación II":"Actividad de Titulación I"};
REQUISITOS_UBO_EXTRA['UBO-OBSTETRICIA-PUERICULTURA']={"Lengua Extranjera II":"Lengua Extranjera I","Identidad Universitaria II":"Identidad Universitaria I","Antropología y Ciencias Psicosociales de la Salud Sexual y Reproductiva":"Introducción a la Matronería y Promoción en Salud","Matronería Médico-Quirúrgica":"Fundamentos de Morfología Perinatal","Lengua Extranjera III":"Lengua Extranjera II","Práctica Integrada en Matronería II":"Práctica Integrada en Matronería I","Ginecología y Planificación Familiar":"Matronería Médico-Quirúrgica","Obstetricia I":"Matronería Médico-Quirúrgica","Neonatología I":"Matronería Médico-Quirúrgica","Responsabilidad Social Universitaria":"Formación Ética para el Desarrollo Sostenible","Lengua Extranjera IV":"Lengua Extranjera III","Práctica Integrada en Matronería III":"Práctica Integrada en Matronería II","Ginecología Patológica":"Ginecología y Planificación Familiar","Obstetricia II":"Obstetricia I","Neonatología II":"Neonatología I","Práctica Integrada en Matronería IV":"Práctica Integrada en Matronería III","Climaterio, Piso Pélvico y Oncología":"Ginecología Patológica","Obstetricia III":"Obstetricia II","Neonatología III":"Neonatología II","Metodología de la Investigación Científica":"Matemáticas y Fundamentos de Bioestadísticas","Práctica Integrada en Matronería V":"Práctica Integrada en Matronería IV","Práctica Integrada en Matronería VI":"Práctica Integrada en Matronería V","Seminario de Grado Académico":"Metodología de la Investigación Científica","Tecnologías y Emprendimiento Aplicados a la Matronería":"Imagenología Aplicada en Matronería","Práctica Profesional Intrahospitalaria I":"*Todos los ramos hasta 8.° semestre aprobados","Práctica Profesional Comunitaria I":"*Todos los ramos hasta 8.° semestre aprobados","Práctica Profesional Intrahospitalaria II":"*Todos los ramos hasta 8.° semestre aprobados","Práctica Profesional Comunitaria II":"*Todos los ramos hasta 8.° semestre aprobados"};
