// Mallas curriculares UNAB, una por carrera. Se carga BAJO DEMANDA igual que
// las de las otras universidades: solo le sirve a quien estudia en la
// Universidad Andrés Bello.
//
// Trae las 55 carreras diurnas que publican su malla en la ficha de
// admisión (admision.unab.cl/carreras/<carrera>/, sección «Malla curricular
// de …», leída el 2026-12-08). Esa malla HTML es la misma del PDF «Descargar
// malla» de cada ficha (www.unab.cl/carreras/mallas/<archivo>.pdf), que viene
// sin siglas ni créditos. Las cuatro carreras del International College
// (Global Management, International Business, Computer Science Engineering,
// Engineering and Technology Management) no publican malla: se declaran por
// su nombre y los ramos se agregan a mano.
//
// El semestre y el nombre son los de la ficha, tal cual. Solo SUGIEREN los
// ramos del semestre: el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no
// nombran un curso (Electivo…, Tópicos de Especialidad, Curso de
// Especialización, Bloque de Conocimientos, Formación General, Eje de
// Formación Interdisciplinaria, Tópicos de Negocios) y las prácticas sueltas
// (Práctica I/II, Práctica Profesional, Pre-profesional, Temprana, Permanencia
// en Obra). Las prácticas con nombre propio de las pedagogías y los
// integradores sí quedan: son cursos con nota.
//
// Ramos anuales: la ficha los repite en los dos semestres del año (internados
// de Medicina, clínicas de Odontología). Van solo en el primero, para no
// duplicarlos en el historial; por eso algunas carreras declaran su duración
// en CARRERAS_DECLARABLES.
//
// Tecnología Médica y Marina Mercante tienen una malla por mención, y la ficha
// web solo dejaba leer una. Las demás menciones y el plan nuevo de
// Administración de Empresas salen del PDF (2026-12-22): 61 mallas en total.
//
// Fuentes y lo pendiente: docs/mallas-unab.md.
var MALLAS_UNAB_EXTRA={};


// Terapia Ocupacional · terapia_ocupacional.pdf
MALLAS_UNAB_EXTRA['UNAB-TERAPIA-OCUPACIONAL']={
  1:['Introducción a Terapia Ocupacional','Ética y Derechos','Anatomía General','Creatividad e Innovación','Sujeto y Sociedad'],
  2:['Fundamentos Teóricos Disciplinares','Neuroanatomía','Neurobiología','Tecnología y Sociedad','Salud y Bienestar'],
  3:['Políticas Públicas y Terapia Ocupacional','Anatomía Funcional y Biomecánica','Fisiología','Tecnologías para la Inclusión','Desarrollo Humano'],
  4:['Gestión y Terapia Ocupacional','Investigación en Terapia Ocupacional','Salud Mental','Procesos de Evaluación','Rehabilitación Inclusiva'],
  5:['Gestión y Proyectos Sociales en Terapia Ocupacional I','Comunidad, Diversidad e Interculturalidad','Salud Física','Evaluación en Terapia Ocupacional','Integrador I'],
  6:['Gestión y Proyectos Sociales en Terapia Ocupacional II','Intervención en Salud en Niñeces y Juventudes I','Intervención en Educación y Trabajo','Innovación y Emprendimiento en Terapia Ocupacional','Intervención Social y Comunitaria'],
  7:['Taller de Investigación I','Intervención en Salud en Niñeces y Juventudes II','Intervención en Salud Adultos I','Futuro y Bienestar','Intervención Interprofesional Inclusiva'],
  8:['Taller de Investigación II','Intervención en Salud en Personas Mayores','Intervención en Salud Adultos II','Órtesis','Integrador II'],
  9:['Integrador III: Práctica Profesional','Desafíos Globales y Sostenibilidad'],
};

// Kinesiología · kinesiologia.pdf
MALLAS_UNAB_EXTRA['UNAB-KINESIOLOGIA']={
  1:['Tecnología y Sociedad','Anatomía Músculo Esquelético','Bases Químicas y Biológicas','Bases Biofísicas del Movimiento Humano','Fundamentos de la Kinesiología y la Corporalidad'],
  2:['Futuro y Bienestar','Anatomía de Sistemas','Fisiología General y Neurofisiología','Movimiento Humano I','Bienestar y Equidad en Salud Poblacional'],
  3:['Práctica Basada en la Evidencia','Longevidad, Envejecimiento y Cognición','Fisiología de Sistemas','Movimiento Humano II','Gestión y Liderazgo'],
  4:['Rehabilitación Inclusiva','Principios Psicomotrices del Movimiento Humano en el Curso de Vida','Fisiopatología y Bases de la Farmacología','Bases del Funcionamiento y Exploración Kinesiológica I','Innovación, Creatividad y Emprendimiento'],
  5:['Investigación y Práctica Basada en la Evidencia I','Integrador I','Fisiología del Ejercicio','Bases del Funcionamiento y Exploración Kinesiológica II','Diseño de Proyectos de Innovación y Emprendimiento'],
  6:['Investigación y Práctica Basada en la Evidencia II','Evaluación e Intervención en Neurokinesiología I','Evaluación e Intervención en Kinesiología Cardiorrespiratoria I','Evaluación e Intervención en Kinesiología Musculoesquelética y Práctica Integrada I','Desarrollo de Proyectos de Innovación y Emprendimiento'],
  7:['Proceso Investigativo I','Evaluación e Intervención en Neurokinesiología II','Evaluación e Intervención en Kinesiología Cardiorrespiratoria II','Evaluación e Intervención en Kinesiología Musculoesquelética y Práctica Integrada II','Intervención Interprofesional Inclusiva'],
  8:['Proceso Investigativo II','Integrador II','Prescripción del Ejercicio para la Salud','Agentes Electrofísicos','Evaluación e Intervención Kinesiológica en Personas Mayores y en Oncología'],
  9:['Desafíos Globales y Sostenibilidad'],
  10:['Integrador III'],
};

// Fonoaudiología · fonoaudiologia.pdf
MALLAS_UNAB_EXTRA['UNAB-FONOAUDIOLOGIA']={
  1:['Fundamentos de la Fonoaudiología, Perspectivas Disciplinares y Contextos de Acción','Anatomía General con Enfoque en Cabeza y Cuello','Lingüística General','Física Acústica','Tecnología y Sociedad'],
  2:['Psicología del Desarrollo y Cognición Humana','Bases Neuroanatómicas de los Procesos Fonoaudiológicos','Lingüística Aplicada','Neurobiología','Gestión y Emprendimiento'],
  3:['Evaluación de la Motricidad Orofacial','Neuropsiquiatría en el Ciclo de Vida','Neuropsicología y Procesamiento Cognitivo-Lingüístico en el Ciclo de Vida','Fisiología y Fisiopatología de la Comunicación','Metodología de la Investigación'],
  4:['Evaluación de las Funciones Orofaciales I: Habla, Voz y Deglución en Infancia y Adolescencia','Evaluación de la Comunicación en el Adulto y Persona Mayor','Evaluación de la Comunicación en Infancia y Adolescencia','Evaluación Audiológica Subjetiva','Rehabilitación Inclusiva'],
  5:['Evaluación de las Funciones Orofaciales II: Habla, Voz y Deglución en el Adulto y Persona Mayor','Intervención en Trastornos de la Comunicación en el Adulto y Persona Mayor','Intervención en Trastornos de la Comunicación en Infancia y Adolescencia','Evaluación e Intervención del Equilibrio','Integrador I'],
  6:['Intervención de los Trastornos Orofaciales I: Habla, Voz y Deglución en Infancia y Adolescencia','Comunicación y Envejecimiento: Intervención en el Adulto y Persona Mayor','Neurodesarrollo y Neurodiversidad: Intervención en Infancia y Adolescencia','Evaluación Objetiva y Rehabilitación Audiológica','Futuro y Bienestar'],
  7:['Intervención de los Trastornos Orofaciales II: Habla, Voz y Deglución en el Adulto y Persona Mayor','Diseño de Proyecto de Investigación','Taller de Innovación y Emprendimiento I','Tecnologías para la Rehabilitación Fonoaudiológica','Intervención Interprofesional Inclusiva'],
  8:['Intervención Fonoaudiológica en Salud Pública e Inclusión Educativa','Proyecto de Investigación','Taller de Innovación y Emprendimiento II','Desafíos Globales y Sostenibilidad','Integrador II'],
  10:['Integrador III'],
};

// Biología Marina · biologia_marina.pdf
MALLAS_UNAB_EXTRA['UNAB-BIOLOGIA-MARINA']={
  1:['Química General y Orgánica','Biología Celular','Razonamiento Matemático','Introducción a la Biología Marina','English for Communication I'],
  2:['Bioquímica General','Tratamiento y Análisis de Datos','Invertebrados Marinos','Buceo','English for Communication II'],
  3:['Física Aplicada a las Biociencias','Botánica Marina','Métodos Cuantitativos en Recursos Naturales','Tecnología y Sociedad','English for Communication III'],
  4:['Ecología General','Microbiología General','Métodos Cuantitativos Multivariados','Oceanografía Física y Química','Ictiología'],
  5:['Biología del Desarrollo','Microbiología Marina','Plancton','Genética y Evolución','Ecología Marina'],
  6:['Formulación y Evaluación de Proyectos','Limnología','Biología de la Conservación','Ficología Aplicada','Integrador I: Técnicas de Muestreo Biológico'],
  7:['Aves y Mamíferos Marinos','Contaminación y Ecotoxicología Acuática','Acuicultura','Legislación y Gestión Sustentable','Futuro y Bienestar'],
  8:['Manejo y Uso del Borde Costero','Elaboración y Análisis de Líneas Bases Acuáticas','Biotecnología Marina','Biología Pesquera','Integrador II: Estudio de Casos'],
  9:['Trabajo de Título I','Desafíos Globales y Sostenibilidad'],
  10:['Integrador III: Trabajo de Título II'],
};

// Tecnología Médica mención Otorrinolaringología · tecnologia-medica.pdf, página 29.
// Fue la malla de toda la carrera hasta el 2026-12-22: conserva su código.
MALLAS_UNAB_EXTRA['UNAB-TECNOLOGIA-MEDICA']={
  1:['Anatomía Humana','Biología Celular','Laboratorio de Biología Celular','Química General','Introducción a la Tecnología Médica','Elementos de Álgebra y Cálculo'],
  2:['Histoembriología','Física General','Química Orgánica','Inglés I','Habilidades Comunicativas'],
  3:['Fisiología Humana','Bioética','Bioquímica','Infectología','Inglés II','Razonamiento Científico y TICS'],
  4:['Fisiopatología','Farmacología General','Psicoacústica y Fonología','Neuroanatomía Otorrinolaringológica','Lengua de Señas','Inglés III'],
  5:['Procedimientos de Tecnología Médica y Bioseguridad','Salud Pública I','Morfofisiopatología ORL','Neurofisiología Aplicada a la ORL','Función Nasal','Inglés IV'],
  6:['Salud Pública II','Audiología Básica','Otoneurología I','Pensamiento Crítico'],
  7:['Educación en Salud','Administración y Gestión en Salud','Audiología Avanzada y Electrofisiología','Otoneurología II','Integrador I: Caso Clínico OTO'],
  8:['Metodología de la Investigación','Gestión y Aseguramiento de la Calidad','Salud Ocupacional','Prótesis y Órtesis Auditivas','Rehabilitación Vestibular Auditiva'],
  9:['Responsabilidad Social','Seminario de Investigación OTO'],
  10:['Integrador II: Internado Clínico OTO'],
};

// Tecnología Médica mención Bioanálisis Clínico, Inmunohematología y Medicina Transfusional · tecnologia-medica.pdf, página 1
MALLAS_UNAB_EXTRA['UNAB-TECNOLOGIA-MEDICA-BIOANALISIS']={
  1:['Anatomía Humana','Biología Celular','Laboratorio de Biología Celular','Química General','Introducción a la Tecnología Médica','Elementos de Álgebra y Cálculo'],
  2:['Histoembriología','Física General','Química Orgánica','Inglés I','Habilidades Comunicativas'],
  3:['Fisiología Humana','Bioética','Bioquímica','Infectología','Inglés II','Razonamiento Científico y TICS'],
  4:['Fisiopatología','Farmacología General','Parasitología','Inmunología Diagnóstica','Inglés III'],
  5:['Procedimientos de Tecnología Médica y Bioseguridad','Salud Pública I','Microbiología I','Hematología I','Inglés IV'],
  6:['Salud Pública II','Microbiología II','Hematología II','Bioquímica Clínica I'],
  7:['Educación en Salud','Administración y Gestión en Salud','Biología Molecular','Inmunohematología','Bioquímica Clínica II','Integrador I: Caso Clínico BACIMET'],
  8:['Metodología de la Investigación','Gestión y Aseguramiento de la Calidad','Medicina Transfusional','Diagnóstico Molecular Clínico','Pensamiento Crítico'],
  9:['Responsabilidad Social','Seminario de Investigación BACIMET'],
  10:['Integrador II: Internado Clínico BACIMET'],
};

// Tecnología Médica mención Oftalmología y Optometría · tecnologia-medica.pdf, página 8
MALLAS_UNAB_EXTRA['UNAB-TECNOLOGIA-MEDICA-OFTALMOLOGIA']={
  1:['Anatomía Humana','Biología Celular','Laboratorio de Biología Celular','Química General','Introducción a la Tecnología Médica','Elementos de Álgebra y Cálculo'],
  2:['Histoembriología','Física General','Química Orgánica','Inglés I','Habilidades Comunicativas'],
  3:['Fisiología Humana','Bioética','Bioquímica','Infectología','Inglés II','Razonamiento Científico y TICS'],
  4:['Fisiopatología','Farmacología General','Morfofisiología Ocular','Oftalmología General','Biofísica Óptica','Inglés III'],
  5:['Procedimientos de Tecnología Médica y Bioseguridad','Salud Pública I','Morfofisiopatología Ocular','Exploración del Sistema Visual','Oftalmofarmacología','Inglés IV'],
  6:['Salud Pública II','Estudio del Campo Visual','Estrabismo y Ortóptica','Optometría I'],
  7:['Educación en Salud','Administración y Gestión en Salud','Neurooftalmología','Optometría II','Procedimientos de Apoyo en Cirugía Refractiva','Pensamiento Crítico','Integrador I: Atención Primaria en Oftalmología'],
  8:['Metodología de la Investigación','Gestión y Aseguramiento de la Calidad','Formulación y Evaluación de Proyecto en Oftalmología','Exámenes Funcionales del Sistema Visual','Imagenología Ocular'],
  9:['Responsabilidad Social','Seminario de Investigación OFTA'],
  10:['Integrador II: Internado Clínico OFTA'],
};

// Tecnología Médica mención Imagenología y Física Médica · tecnologia-medica.pdf, página 15
MALLAS_UNAB_EXTRA['UNAB-TECNOLOGIA-MEDICA-IMAGENOLOGIA']={
  1:['Anatomía Humana','Biología Celular','Laboratorio de Biología Celular','Química General','Introducción a la Tecnología Médica','Elementos de Álgebra y Cálculo'],
  2:['Histoembriología','Física General','Química Orgánica','Inglés I','Habilidades Comunicativas'],
  3:['Fisiología Humana','Bioética','Bioquímica','Infectología','Inglés II','Razonamiento Científico y TICS'],
  4:['Fisiopatología','Farmacología General','Protección Radiológica','Física Electromagnética','Radiodiagnóstico I','Inglés III'],
  5:['Procedimientos de Tecnología Médica y Bioseguridad','Salud Pública I','Anatomía Imagenológica','Física Moderna','Radiodiagnóstico II','Inglés IV'],
  6:['Salud Pública II','Patología Imagenológica','Sistema Informático en Radiología','Física Nuclear','Tomografía Computada'],
  7:['Educación en Salud','Administración y Gestión en Salud','Intervencionismo Endovascular','Ultrasonido','Medicina Nuclear','Integrador I: Caso Clínico IFIME'],
  8:['Metodología de la Investigación','Gestión y Aseguramiento de la Calidad','Resonancia Magnética','Radioterapia','Pensamiento Crítico'],
  9:['Responsabilidad Social','Seminario de Investigación IFIME'],
  10:['Integrador II: Internado Clínico IFIME'],
};

// Tecnología Médica mención Morfofisiopatología y Citodiagnóstico · tecnologia-medica.pdf, página 22
MALLAS_UNAB_EXTRA['UNAB-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA']={
  1:['Anatomía Humana','Biología Celular','Laboratorio de Biología Celular','Química General','Introducción a la Tecnología Médica','Elementos de Álgebra y Cálculo'],
  2:['Histoembriología','Física General','Química Orgánica','Inglés I','Habilidades Comunicativas'],
  3:['Fisiología Humana','Bioética','Bioquímica','Infectología','Inglés II','Razonamiento Científico y TICS'],
  4:['Fisiopatología','Farmacología General','Técnicas Histológicas y Citológicas I','Histología Clínica','Inglés III'],
  5:['Procedimientos de Tecnología Médica y Bioseguridad','Salud Pública I','Técnicas Histológicas y Citológicas II','Anatomía Patológica I','Inglés IV'],
  6:['Salud Pública II','Biología Molecular y Genética','Diagnóstico Histoquímico','Anatomía Patológica II','Pensamiento Crítico'],
  7:['Educación en Salud','Administración y Gestión en Salud','Fundamentos de Citogenética','Diagnóstico Inmunohistoquímico','Citopatología I','Integrador I: Caso Clínico MORFO'],
  8:['Metodología de la Investigación','Gestión y Aseguramiento de la Calidad','Diagnóstico Citogenético','Diagnóstico Molecular','Citopatología II'],
  9:['Responsabilidad Social','Seminario de Investigación MORFO'],
  10:['Integrador II: Internado Clínico MORFO'],
};

// Química y Farmacia · quimica_farmacia.pdf
MALLAS_UNAB_EXTRA['UNAB-QUIMICA-Y-FARMACIA']={
  1:['Química General I','Biología Celular','Razonamiento Matemático','Introducción a las Ciencias Farmacéuticas','Tecnología y Sociedad'],
  2:['Química General II','Química Orgánica I','Morfología','Física Aplicada a las Ciencias Farmacéuticas','Fundamentos de la Profesión Farmacéutica'],
  3:['Fisicoquímica Farmacéutica','Química Orgánica II','Fisiología Humana','Química Analítica','Bioestadística y Métodos de Investigación Farmacéutica'],
  4:['Bioquímica General','Fisiopatología y Semiología','Análisis Instrumental Farmacéutico','Farmacocinética y Biofarmacia','Psicología y Educación en Salud'],
  5:['Microbiología Clínica','Integrador I: Ciencias Fundamentales','Farmacología Humana I','Farmacoquímica I','Salud Pública'],
  6:['Fundamentos de Biología Molecular y Biotecnología','Tecnología Farmacéutica I','Farmacología Humana II','Farmacoquímica II','Futuro y Bienestar'],
  7:['Farmacovigilancia','Tecnología Farmacéutica II','Farmacología Humana III','Bioquímica Clínica','Botánica y Farmacognosia'],
  8:['Tecnología Cosmética','Farmacia Clínica y Atención Farmacéutica I','Farmacoeconomía y Marketing','Farmacia Asistencial y Hospitalaria','Ética y Legislación Farmacéutica','Integrador II: Práctica Profesional y Comunitaria'],
  9:['Gestión de Recursos y Evaluación de Proyectos','Farmacia Clínica y Atención Farmacéutica II','Aseguramiento y Gestión de la Calidad','Toxicología Clínica y Forense','Desafíos Globales y Sostenibilidad'],
  10:['Integrador III: Internado'],
};

// Obstetricia · obstetricia.pdf
MALLAS_UNAB_EXTRA['UNAB-OBSTETRICIA']={
  1:['Biología Celular','Introducción a la Matronería','Química General y Orgánica','Habilidades Comunicativas','Inglés I'],
  2:['Morfología General','Salud Pública','Cuidados Médico - Quirúrgicos de Matronería I','Microbiología y Parasitología','Inglés II'],
  3:['Bases Perinatales y Ginecológicas en Matronería','Cuidados Médico - Quirúrgicos de Matronería II','Políticas en Salud Sexual y Salud Reproductiva','Pensamiento Crítico','Inglés III'],
  4:['Matronería y Bases Fisiopatológicas de la Salud','Salud Sexual, Salud Reproductiva y Gestión I','Administración y Gestión en Salud','Integrador I: Cuidados Médico - Quirúrgicos de Matronería','Inglés IV'],
  5:['Farmacología General y Aplicada','Neonatología, Lactancia y Gestión','Salud Sexual, Salud Reproductiva y Gestión II','Psicología Integral y Técnicas de Entrevista Clínica'],
  6:['Educación con Enfoque Curso de Vida','Matronería Patológica Integrada y Gestión','Bioestadística','Salud Familiar y Comunitaria'],
  7:['Metodología de la Investigación','Sexología, Género y Derecho','Intervención en Contextos Sociales y Comunitarios','Matronería Legal y Bioética'],
  8:['Integrador II: Práctica de Matronería en la Comunidad','Imagenología en Matronería','Matronería Oncológica y Reproducción Asistida','Proyecto de Matronería'],
  9:['Habilitación Profesional I','Habilitación Profesional II'],
};

// Nutrición y Dietética · nutricion.pdf
MALLAS_UNAB_EXTRA['UNAB-NUTRICION-Y-DIETETICA']={
  1:['Fundamentos de Alimentación y Nutrición','Alimentos','Biología Celular','Química General y Orgánica','Matemática Elemental','Habilidades Comunicativas'],
  2:['Química de los Alimentos','Microbiología','Bioquímica Nutricional','Morfología','Inglés I'],
  3:['Técnicas Dietéticas','Fisiopatología General y de Sistemas I','Higiene y Control de los Alimentos','Psicología y Educación en Salud','Salud Pública I','Inglés II'],
  4:['Bromatología y Tecnología de los Alimentos','Fisiopatología General y de Sistemas II','Nutrición Humana','Salud Pública II','Inglés III','Razonamiento Científico y TICS'],
  5:['Educación en Alimentación y Nutrición','Evaluación Nutricional en el Ciclo Vital','Nutrición y Alimentación en el Ciclo Vital','Metodología de la Investigación','Administración y Gestión en Salud','Inglés IV'],
  6:['Dietoterapia del Adulto y Adulto Mayor','Proyectos de Intervención Alimentario Nutricional','Farmacología en Nutrición','Alimentación Institucional I','Gestión y Calidad I','Integrador de Nutrición y Alimentación I'],
  7:['Dietoterapia Materno Infantil','Nutrición Comunitaria I','Alimentación Institucional II','Gestión y Calidad II','Pensamiento Crítico'],
  8:['Bioética','Nutrición, Actividad Física y Deporte','Nutrición Comunitaria II','Innovación Alimentaria','Responsabilidad Social','Integrador de Nutrición y Alimentación II'],
  9:['Internado I: Clínica Adulto e Infantil','Internado II: Alimentación Institucional e Innovación','Internado III: Nutrición Comunitaria'],
};

// Medicina · medicina.pdf
MALLAS_UNAB_EXTRA['UNAB-MEDICINA']={
  1:['Fundamentos de la Medicina I','Fundamentos Morfoestructurales I','Biología Celular','Química General y Orgánica','Tecnología y Sociedad'],
  2:['Fundamentos de la Medicina II','Fundamentos Morfoestructurales II','Genética y Biología Molecular','Psicología Médica'],
  3:['Ética Médica','Bases Funcionales I','Microbiología y Respuesta Inmune','Métodos de Investigación I','Oral Scientific Communication'],
  4:['Medicina Familiar y Comunitaria','Bases Funcionales II','Medicina Basada en la Evidencia','Métodos de Investigación II','Futuro y Bienestar','Integrador I'],
  5:['Semiología','Psiquiatría','Salud Pública','Farmacología'],
  6:['Clínica Médico Quirúrgica I','Traumatología y Ortopedia','Neurología','Medicina Legal y Forense'],
  7:['Clínica Médico Quirúrgica II','Dermatología','Otorrinolaringología','Pediatría y Cirugía Infantil'],
  8:['Clínica Médico Quirúrgica III','Obstetricia y Ginecología','Oftalmología','Urología','Gestión en Salud','Integrador II'],
  9:['Internado de Obstetricia y Ginecología','Internado de Cirugía','Internado de Pediatría','Internado de Traumatología y Ortopedia','Internado de Neurología'],
  11:['Internado de Medicina Interna','Internado de Medicina de Urgencia','Internado de Medicina Familiar y Comunitaria','Internado Electivo','Internado de Psiquiatría'],
  12:['Integrador III'],
};

// Enfermería · enfermeria.pdf
MALLAS_UNAB_EXTRA['UNAB-ENFERMERIA']={
  1:['Morfología Integral','Química General y Orgánica','Biología Celular','Razonamiento Matemático','Bases Teóricas de la Enfermería'],
  2:['Microbiología','Bioquímica','Psicología Evolutiva','Socioantropología','Bases del Cuidado de Enfermería','Habilidades Comunicativas'],
  3:['Fisiología','Salud Pública I','Enfermería en la Promoción y Prevención en Salud','Cuidado de Enfermería en el Ciclo Vital','Inglés I'],
  4:['Fisiopatología','Farmacología General','Salud Pública II','Bases de Enfermería en Salud Familiar y Comunitaria','Cuidado de Enfermería en Adulto y Adulto Mayor','Inglés II'],
  5:['Farmacología Clínica y Farmacovigilancia','Cuidados de Enfermería en Salud Familiar','Cuidado de Enfermería en el Niño y Adulto','Fundamentos de Gestión y Liderazgo en Enfermería','Integrador I: Cuidados de Enfermería I','Inglés III'],
  6:['Cuidado de Enfermería en Salud Mental y Comunidad','Cuidado de Enfermería en el Adulto y Adulto Mayor con Alteraciones de Salud','Métodos de Análisis en Enfermería','Administración en Unidades de Enfermería','Razonamiento Científico y TICS','Inglés IV'],
  7:['Ética y Legislación en Enfermería','Cuidados de Enfermería en Salud Familiar y Comunitaria','Cuidado de Enfermería en el Niño y Adolescente con Alteraciones de la Salud','Desarrollo de Proyectos en Enfermería','Pensamiento Crítico'],
  8:['Cuidado Integral del Niño y Adulto','Seminario de Investigación en Enfermería','Integrador II: Cuidado de Enfermería II','Responsabilidad Social'],
  9:['Integrador III: Gestión del Cuidado en Unidades de Enfermería'],
  10:['Integrador IV: Gestión del Cuidado en Salud Familiar y Comunitaria'],
};

// Ingeniería Civil Industrial · ing_civil_industrial.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Física General','Introducción a las Matemáticas','Introducción a la Programación','Introducción a la Ingeniería'],
  2:['Física Experimental','Cálculo Diferencial','Química y Ambiente','Base de Datos','Habilidades Comunicativas'],
  3:['Mecánica','Cálculo Integral','Compliance & Accountability','Taller de Innovación y Emprendimiento I','Procesos Industriales'],
  4:['Electricidad y Magnetismo','Sistemas y Ecuaciones Diferenciales Lineales','Taller de Innovación y Emprendimiento II','Inglés I'],
  5:['Métodos Cuantitativos','Economía','Investigación de Operaciones','Economía Circular','Inglés II'],
  6:['Minería de Datos','Taller de Innovación y Emprendimiento III','Costos y Presupuestos','Redes y Sistemas Estocásticos en Ingeniería','Gestión de la Cadena de Suministro','Inglés III'],
  7:['Gestión de la Transformación Digital','Ingeniería Económica','Toma de Decisiones Bajo Incertidumbre','Toma de Decisiones en la Cadena de Suministro','Responsabilidad Social','Inglés IV'],
  8:['Evaluación de Proyectos','Simulación de Sistemas','Estrategia y Sustentabilidad en Cadena de Suministro','Analítica','Seminario de Licenciatura en Ciencias de la Ingeniería'],
  9:['Finanzas Corporativas','Inteligencia de Negocios','Marketing','Gestión Estratégica','Portafolio de Proyectos'],
  10:['Proyecto de Título'],
};

// Derecho · derecho.pdf
MALLAS_UNAB_EXTRA['UNAB-DERECHO']={
  1:['Instituciones Políticas y Derecho Constitucional Orgánico','Derecho Romano','Introducción al Derecho','Historia del Derecho','Habilidades Comunicativas'],
  2:['Teoría de los Derechos y Acciones Constitucionales','Fundamentos del Derecho Privado','Interpretación y Argumentación','Nociones de Economía','Inglés I'],
  3:['Derechos Fundamentales','Negocio Jurídico y Teoría General de las Obligaciones','Derecho Procesal Parte General','Pensamiento Crítico','Inglés II'],
  4:['Derecho Internacional Público','Derecho de los Bienes','Normas Comunes a Todo Procedimiento','Fundamentos del Derecho Comercial y Títulos de Crédito','Inglés III'],
  5:['Derecho Administrativo I','Cumplimiento e Incumplimiento de las Obligaciones Contractuales','Procedimientos Declarativos','Principios Fundamentales del Derecho Penal y de la Pena','Seminario de Integración','Inglés IV'],
  6:['Derecho Administrativo II','Responsabilidad Extracontractual','Ejecución y Recursos','Parte General del Derecho Penal','Derecho Societario','Derecho Laboral'],
  7:['Derecho Tributario','Contratos','Derecho Procesal Penal','Parte Especial del Derecho Penal','Derecho, Innovación y Tecnología','Destrezas de Asesoría Legal'],
  8:['Ética Profesional','Derecho de Familia','Redacción Forense','Negociación y Mediación','Litigación Oral','Seminario de Doctrina y Jurisprudencia'],
  9:['Derecho Sucesorio','Seminario de Investigación','Derecho, Género e Inclusión','Consultorio Jurídico I'],
  10:['Consultorio Jurídico II','Actividad Final de Graduación'],
};

// Bioquímica · bioquimica.pdf
MALLAS_UNAB_EXTRA['UNAB-BIOQUIMICA']={
  1:['Biología General','Álgebra y Cálculo Elemental','Química General','Introducción a la Bioquímica: Ciencia y Profesión'],
  2:['Biología Celular','Cálculo Avanzado','Química Analítica','Tecnología y Sociedad'],
  3:['Fisiología','Física aplicada a la Bioquímica','Química Analítica Instrumental','Química Orgánica','English for Communication I'],
  4:['Fisiopatología','Fisicoquímica','Análisis Orgánico','Bioestadística y Principios de Programación','English for Communication II'],
  5:['Mecanismos de Señalización Celular','Bioquímica','Genética y Biología Molecular','Integrador I: Taller Investigación Básica, Aplicada y Clínica','English for Communication III'],
  6:['Inmunología','Microbiología Aplicada y Clínica','Biología Molecular Avanzada','Ingeniería de Proteínas y Bioinformática','Bioética en Investigación Científica'],
  7:['Fisiopatología Molecular','Bioquímica y Biotecnología Vegetal','Ingeniería Genética y Biotecnología','Bioestadística Avanzada y Programación','Futuro y Bienestar'],
  8:['Bioquímica Clínica y Diagnóstico Molecular','Propiedad Intelectual y Patentes','Ciencia de Datos Biológicos','Integrador II: Proyecto Investigación Básica, Aplicada y Clínica','Oral Scientific Communication'],
  9:['Experiencia Profesional y Empleabilidad I','Taller de Innovación y Emprendimiento I','Memoria de Título I: Investigación Básica, Aplicada y Clínica'],
  10:['Experiencia Profesional y Empleabilidad II','Written Scientific Communication','Integrador III: Memoria de Título II: Investigación Básica, Aplicada y Clínica','Desafíos Globales y Sostenibilidad'],
};

// Ingeniería Industrial · ing_industrial.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-INDUSTRIAL']={
  1:['Introducción a la Programación','Introducción a la Ingeniería','Física General','Introducción a las Matemáticas'],
  2:['Base de Datos','Química y Ambiente','Física Experimental','Cálculo Diferencial','Habilidades Comunicativas'],
  3:['Mecánica','Cálculo Integral','Compliance & Accountability','Taller de Innovación y Emprendimiento I','Inglés I'],
  4:['Procesos de la Industria','Métodos Cuantitativos','Taller de Innovación y Emprendimiento II','Inglés II'],
  5:['Modelamiento y Diseño de Procesos','Investigación Operativa','Procesos Industriales y Electrotecnia','Costos y Presupuesto','Minería de Datos','Inglés III'],
  6:['Planificación y Mejora de Procesos','Sistemas Productivos','Ingeniería Económica','Taller de Innovación y Emprendimiento III','Gestión de la Transformación Digital','Inglés IV'],
  7:['Logística y Sistemas Productivos','Evaluación de Proyectos','Portafolio de Proyectos','Responsabilidad Social'],
  8:['Proyecto de Título','Seminario de Licenciatura en Ingeniería'],
};

// Ingeniería en Negocios Internacionales · ingenieria-en-negocios-internacionales.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-NEGOCIOS-INTERNACIONALES']={
  1:['Principios de Gestión Global','Aplicaciones en Computación y Tecnología de la Información','Precálculo','Tecnología y Sociedad','Inglés I'],
  2:['Marketing para Mercados Globales','Principios de Microeconomía','Cálculo Abreviado','Oratoria','Inglés II'],
  3:['Contabilidad para Negocios Internacionales','Principios de Macroeconomía','Matemáticas para el Análisis Empresarial','Ética para los Negocios','Inglés III'],
  4:['Operaciones para Negocios Internacionales','Economía Internacional','Estadística','Integrador de Perfil de Egreso (Aprendizaje Basado en Proyecto)','Business English'],
  5:['Finanzas para Negocios Internacionales','Negocios y Sostenibilidad I','Big Data para Negocios Internacionales','Análisis de la Economía Regional','Futuro y Bienestar'],
  6:['Gestión de Riesgo en Negocios Internacionales','Habilidades Profesionales para Organizaciones Globales','Competencias para Negociación en Contextos Interculturales','Relaciones Comerciales y Acuerdos Económicos Internacionales','Negocios y Sostenibilidad II','Economía y Sustentabilidad'],
  7:['Liderazgo en Organizaciones Multinacionales','Estado y Mercado en la Economía Global','Emprendimiento Global'],
  8:['Actividad Práctica Aplicada al Contexto Laboral','Capstone'],
};

// Sociología · sociologia.pdf
MALLAS_UNAB_EXTRA['UNAB-SOCIOLOGIA']={
  1:['Teoría Sociológica I: Clásica','Introducción a la Sociología','Lógica de la Investigación Social','Matemáticas','Habilidades Comunicativas'],
  2:['Teoría Sociológica II: Funcionalista','Procesos Sociales I: América Latina','Metodologías Cuantitativas de Investigación','Métodos Estadísticos para las Ciencias Sociales I','Razonamiento Científico y Tics'],
  3:['Teoría Sociológica III: Crítica','Procesos Sociales II: Chile','Métodos Estadísticos para las Ciencias Sociales II','Inglés I'],
  4:['Teoría Sociológica IV: Interaccionista','Metodologías Cualitativas de Investigación','Métodos Estadísticos para las Ciencias Sociales III','Inglés II'],
  5:['Introducción a la Economía','Análisis de Datos Cualitativos','Integrador I: Preseminario de Investigación','Inglés III'],
  6:['Sociología Económica','Etnografía','Sociología Política','Inglés IV'],
  7:['Sociología del Trabajo','Estado y Políticas Públicas','Estudios Culturales','Estudios Urbanos','Población y Desarrollo'],
  8:['Estudios de Consumo y de Mercado','Formulación de Proyectos Sociales','Integrador II: Seminario de Investigación I'],
  9:['Desarrollo Organizacional','Gestión de Proyectos Sociales','Estudios de Opinión y Medios','Integrador III: Seminario de Investigación II'],
  10:['Taller de Memoria de Título'],
};

// Arquitectura · arquitectura.pdf
MALLAS_UNAB_EXTRA['UNAB-ARQUITECTURA']={
  1:['Taller de Proyectos I','Fundamentos de la Arquitectura','Comunicación Gráfica','Medios de Representación','Seminario Cultura I','Habilidades Comunicativas'],
  2:['Taller de Proyectos II','Historia y Teorías de la Arquitectura I','Pensamiento Matemático','Dibujo Técnico','Seminario Cultura II','Pensamiento Crítico'],
  3:['Taller de Proyectos III','Historia y Teorías de la Arquitectura II','Física de la Construcción','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller de Proyectos IV','Estructuración','Construcción I: Materialización','Mercado y Entorno','Inglés II'],
  5:['Taller de Proyectos V: Integrador I','Geografía y Territorio','Creatividad y Emprendimiento','Inglés III'],
  6:['Taller de Proyecto Interdisciplinar','Construcción II: Tecnologías','Inglés IV'],
  7:['Taller de Proyecto VI: Investigación','Taller de Verano','Construcción III: Sistemas'],
  8:['Taller de Proyectos VII: Integrador II','Gestión y Normas de Proyectos','Arquitectura y Crítica'],
  9:['Taller de Proyectos VIII: Profesional'],
  10:['Proyecto de Título I'],
  11:['Proyecto de Título II: Integrador III'],
};

// Ingeniería Civil Informática · ing_civil_informatica.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Introducción a la Programación','Introducción a la Ingeniería','Introducción a las Matemáticas','Física General'],
  2:['Base de Datos','Cálculo Diferencial','Física Experimental','Química y Ambiente','Habilidades Comunicativas'],
  3:['Compliance & Accountability','Algoritmos y Estructuras de Datos','Cálculo Integral','Mecánica','Taller de Innovación y Emprendimiento I'],
  4:['Sistemas y Ecuaciones Diferenciales Lineales','Electricidad y Magnetismo','Taller de Innovación y Emprendimiento II','Inglés I'],
  5:['Métodos Cuantitativos','Paradigmas de Programación','Fundamentos de Computación de Alto Desempeño','Análisis y Diseño de Algoritmos','Inglés II'],
  6:['Minería de Datos','Desarrollo Web y Móvil','Infraestructura TI','Fundamentos de Inteligencia Artificial','Inglés III'],
  7:['Ingeniería de Software I','Aprendizaje de Máquina','Optimización','Taller de Innovación y Emprendimiento III','Inglés IV'],
  8:['Gestión de la Transformación Digital','Ingeniería de Software II','Ciberseguridad','Seminario de Licenciatura en Ingeniería','Responsabilidad Social'],
  9:['Portafolio de Proyectos','Administración Financiera de Proyectos I+D+i','Ciencia de Datos'],
  10:['Proyecto de Título','Taller de Transferencia Tecnológica'],
};

// Medicina Veterinaria · medicina_veterinaria.pdf
MALLAS_UNAB_EXTRA['UNAB-MEDICINA-VETERINARIA']={
  1:['Zoología','Biología Celular','Laboratorio Biología Celular','Química General y Orgánica','Matemáticas General','Introducción a la Medicina Veterinaria'],
  2:['Bioquímica','Agresión y Defensa Orgánica I','Cuerpo Animal I','Habilidades Comunicativas','Inglés I'],
  3:['Función y Disfunción Orgánica I','Agresión y Defensa Orgánica II','Cuerpo Animal II','Métodos Cuantitativos RRNN','Inglés II'],
  4:['Función y Disfunción Orgánica II','Genética','Ecología General','Anatomía Clínica','Inglés III'],
  5:['Biología de la Conservación','Anatomía Patológica','Enfermedades de Organismos Acuáticos','Farmacología','Nutrición y Alimentación Animal','Inglés IV'],
  6:['Epidemiología y Salud Pública','Imagenología','Patología Clínica','Reproducción','Razonamiento Científico y TICS'],
  7:['Inocuidad de los Alimentos','Manejo de Fauna Silvestre','Legislación y Evaluación de Impacto Ambiental','Medicina','Sistema de Producción Animal'],
  8:['Zoonosis y Enfermedades Emergentes','Patología Molecular','Cirugía','Formulación y Evaluación de Proyectos de RRNN','Integrador I: Práctica Profesional'],
  9:['Ética y Bienestar Animal','Innovación y Transferencia Tecnológica','Clínica','Pensamiento Crítico','Proyecto de Título'],
  10:['Responsabilidad Social','Integrador II: Internado'],
};

// Administración en Ecoturismo · ecoturismo.pdf
MALLAS_UNAB_EXTRA['UNAB-ADMINISTRACION-EN-ECOTURISMO']={
  1:['Antropología y Comunidades','Geografía Física','Introducción al Turismo Sustentable y Ecoturismo','Vida al Aire Libre y Planificación de Excursiones','Razonamiento Matemático'],
  2:['Principios de la Ecología','Técnicas de Montañismo y Orientación','Administración de Empresas Ecoturísticas','Inglés I','Habilidades Comunicativas'],
  3:['Patrimonio Cultural e Identidad','Ecosistemas Terrestres','Experiencias Ecoturísticas de Montaña','Plan de Negocios para el Ecoturismo','Inglés II'],
  4:['Métodos Cuantitativos RRNN','Ecosistemas Acuáticos','Hospitalidad y Calidad de Servicio Turístico','Principios de Contabilidad y Finanzas','Inglés III','Taller Integrador de Experiencias Ecoturísticas'],
  5:['Biogeografía','Evaluación Territorial para el Ecoturismo','Experiencias Ecoturísticas en Ambientes Acuáticos','Pensamiento Crítico','Inglés IV'],
  6:['Planificación y Gestión Turística','Desarrollo e Innovación de Productos Turísticos','Travesías y Expediciones Turísticas','Marketing de Productos Turísticos','Inglés V'],
  7:['Educación Ambiental','Destinos Turísticos en un Mundo Globalizado','Formulación y Evaluación de Proyectos de RRNN','Seminario de Investigación en Ecoturismo','Inglés VI'],
  8:['Interpretación del Patrimonio','Liderazgo Estratégico y Manejo de Conflicto','Proyecto de Título'],
};

// Diseño de Juegos Digitales · diseno-de-juegos-digitales.pdf
MALLAS_UNAB_EXTRA['UNAB-DISENO-DE-JUEGOS-DIGITALES']={
  1:['Taller de Lenguaje Lúdico','Arte Conceptual y Desarrollo Visual','Diseño de Juegos','Programación I','Seminario Cultura','Habilidades Comunicativas'],
  2:['Taller de Prototipos de Juegos','Diseño de Personajes y Principios de la Animación','Historia de los Medios de Interacción','Programación II','Seminario Cultura II','Pensamiento Crítico'],
  3:['Taller de Producción Autoral','Modelado y Desarrollo 3D','Storytelling','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller de Narrativas Locales','Animación 3D y Captura de Performance','Juegos, Sociedad y Cultura','Mercado y Entorno','Inglés II'],
  5:['Taller de Producción Profesional','Integración 3D','Creatividad y Emprendimiento','Inglés III'],
  6:['Taller de Proyecto Interdisciplinar','Herramientas Integradas 3D y Flujo de Trabajo','Inglés IV'],
  7:['Taller de XR y Producción Experimental','Taller de Verano','Metodología'],
  8:['Proyecto de Título'],
};

// Diseño de Vestuario y Textil · diseno-de-vestuario-y-textil.pdf
MALLAS_UNAB_EXTRA['UNAB-DISENO-DE-VESTUARIO-Y-TEXTIL']={
  1:['Taller I: Materia y Forma','Ilustración para la Moda','Sistemas Digitales I','Historia del Vestuario I','Seminario Cultura I','Habilidades Comunicativas'],
  2:['Taller II: Vestuario y Representación','Procesos Constructivos I','Mercado y Tendencias','Historia del Vestuario II','Seminario Cultura II','Pensamiento Crítico'],
  3:['Taller III: Usuario, Contexto y Responsabilidad Social','Procesos Constructivos II','Tecnologías Aplicadas','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller IV: Accesorios y Sustentabilidad','Estructuras Textiles','Sostenibilidad y Biomateriales','Mercado y Entorno','Inglés II'],
  5:['Taller V: Proyecto Integrador I','Moda y Debates Contemporáneos','Creatividad y Emprendimiento','Inglés III'],
  6:['Taller de Proyecto Interdisciplinar','Sistemas Digitales II','Inglés IV'],
  7:['Taller VI: Branding y Moda','Taller de Verano','Seminario de Título'],
  8:['Taller de Proyecto de Título Integrador II'],
};

// Diseño Gráfico · diseno-grafico.pdf
MALLAS_UNAB_EXTRA['UNAB-DISENO-GRAFICO']={
  1:['Taller de Comunicación Visual I','Color','Lenguaje Visual','Historia del Diseño I','Seminario de Cultura I','Habilidades Comunicativas'],
  2:['Taller de Comunicación Visual II','Tipografía I','Representación','Historia del Diseño II','Seminario de Cultura II','Pensamiento Crítico'],
  3:['Taller de Comunicación Visual III','Tipografía II','Ilustración','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller de Comunicación Visual IV','Web','Fotografía','Mercado y Entorno','Inglés II'],
  5:['Taller de Comunicación Visual V: Integrador I','Gráfica en Movimiento','Creatividad y Emprendimiento','Inglés III'],
  6:['Portafolio','Taller de Proyecto Interdisciplinar','Inglés IV'],
  7:['Taller de Comunicación Visual VI','Metodología','Taller de Verano'],
  8:['Proyecto de Título: Integrador II'],
};

// Ingeniería en Marina Mercante mención Máquina · ing-marina-mercante.pdf, página 7.
// Fue la malla de toda la carrera hasta el 2026-12-22: conserva su código.
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-MARINA-MERCANTE']={
  1:['Introducción a las Matemáticas','Física General','Introducción a la Ingeniería en Marina Mercante','Habilidades Comunicativas','Inglés I'],
  2:['Cálculo Diferencial','Procesos de Ingeniería en Marina Mercante','Física Experimental','Reglamentación y Legislación','Inglés II'],
  3:['Interpretación de Planos y Dibujo Técnico','Electricidad','Mecánica Técnica Naval','Incendio y Abandono (OMI 1.19-1.23-1.20-2.03)','Inglés III'],
  4:['Elasticidad y Resistencia de Materiales','Electrotecnia','Termodinámica Aplicada','Construcción Naval y Flotabilidad','Inglés IV'],
  5:['Taller de Máquinas y Herramientas','Máquinas Eléctricas I','Combustión Interna I','Engine Room Management','Cuidado del Medio Ambiente (OMI 1.01)','Pensamiento Crítico'],
  6:['Mantención de Motores I','Electrónica','Combustión Interna II','Plantas a Vapor','Primeros Auxilios y Cuidados Médicos a Bordo (OMI 1.13-1.14)','Costos y Finanzas'],
  7:['Mantención de Motores II','Control Automático','Máquinas Marinas','Seguridad de las Personas y Medio Ambiente (OMI 1.21, 3.26, 1.39, 1.38)','Evaluación de Inversiones Marítimo Portuario','Portafolio de Proyecto'],
  8:['Inglés Técnico Marítimo','Máquinas Eléctricas II','Engine Room Resource Management (ERM - OMI 2.07)','Sistemas de Gestión Integrado','Seminario de Licenciatura en Ingeniería','Proyecto de Título'],
};

// Ingeniería en Marina Mercante mención Cubierta · ing-marina-mercante.pdf, página 1
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-MARINA-MERCANTE-CUBIERTA']={
  1:['Introducción a las Matemáticas','Física General','Introducción a la Ingeniería en Marina Mercante','Habilidades Comunicativas','Inglés I'],
  2:['Cálculo Diferencial','Procesos de Ingeniería en Marina Mercante','Física Experimental','Reglamentación y Legislación','Inglés II'],
  3:['Interpretación de Planos y Dibujo Técnico','Electricidad','Mecánica Técnica Naval','Incendio y Abandono (OMI 1.19-1.23-1.20-2.03)','Inglés III'],
  4:['Meteorología y Oceanografía','Fundamentos de Navegación','Planificación y Estiba de la Carga','Construcción Naval y Flotabilidad','Inglés IV'],
  5:['Posicionamiento y Pilotaje','Comunicaciones I','Estiba de los Pesos a Bordo','Navegación Electrónica (OMI 1.07-1.27)','Cuidado del Medio Ambiente (OMI 1.01)','Pensamiento Crítico'],
  6:['Navegación Ortodrómica y Loxodrómica','Comunicaciones II','Esfuerzos y Averías Estructurales','Maniobrabilidad de la Nave','Primeros Auxilios y Cuidados Médicos a Bordo (OMI 1.13-1.14)','Costos y Finanzas'],
  7:['Navegación Astronómica','Búsqueda y Salvamento (OMI 1.08)','Seguros del Transporte Marítimo','Seguridad de las Personas y Medio Ambiente (OMI 1.21, 3.26, 1.39, 1.38)','Evaluación de Inversiones Marítimo Portuario','Portafolio de Proyecto'],
  8:['Inglés Marítimo Portuario','Bridge Resource Management (OMI 1.22-BRM)','Gestión del Transporte Marítimo','Sistemas de Gestión Integrado','Seminario de Licenciatura en Ingeniería','Proyecto de Título'],
};

// Ingeniería en Administración de Empresas · ing_adm_emp.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS']={
  1:['Matemáticas para Administración','Taller de Informática','Fundamentos de Administración','Fundamentos de Contabilidad'],
  2:['Aplicaciones Matemáticas para Administración','Aplicaciones Informáticas para Administración','Administración de Empresas','Contabilidad y Control de Gestión','Inglés I'],
  3:['Aplicaciones Estadísticas para Administración','Administración Financiera','Economía de Empresas','Inglés II'],
  4:['Administración de Personas','Marketing','Pronósticos para Administración','Inglés III'],
  5:['Dirección de Personas','Finanzas Corporativas','Técnicas de Comunicaciones en Marketing','Investigación de Mercado','Inglés IV'],
  6:['Derecho Comercial y Laboral','Costos y Control de Gestión','Marketing de Servicios','Marketing Estratégico','Integrador I: Casos en Administración'],
  7:['Macroeconomía','Administración de Ventas','Marketing de Producto y Marca','Formulación de Proyectos'],
  8:['Evaluación de Proyectos','Proyectos de Comercio Exterior','Marketing Internacional','Comunicación Estratégica','Integrador II: Casos en Marketing'],
};

// Ingeniería en Administración de Empresas (plan 2027) · ing_adm_emp.pdf, publicado el 2026-12-04
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS-2027']={
  1:['Fundamentos de Administración','Herramientas Digitales de Gestión','Pensamiento Crítico para los Negocios','Matemáticas para Negocios','Tecnología y Sociedad'],
  2:['Fundamentos de Contabilidad','Economía para Todos','Fundamentos de la Gestión del Talento','Matemáticas Aplicada a los Negocios','English for Communication I'],
  3:['Fundamentos de Finanzas','Fundamentos de Marketing','Marca Personal','Estadística para los Negocios','English for Communication II'],
  4:['Diagnóstico de Estados Financieros','Mercados Globales Competitivos','Macroeconomía y Geopolítica','Casos en Administración (Integrador I)','English for Communication III'],
  5:['Finanzas Globales','Planificación, Costeo y Presupuestos','Comunicación y Colaboración Ejecutiva','Formulación de Proyectos','Tributación'],
  6:['Control de Gestión','Casos de Negocios','Análisis de Datos y Machine Learning','Evaluación de Proyectos en Industrias Estratégicas'],
  7:['Anticipación y Simulación de Escenarios','Gestión Lean de Equipos','Modelamiento y Simulación de Negocios','Emprendimiento e Innovación para el Futuro','Futuro y Bienestar'],
  8:['Actividad Final de Titulación (Integrador II)'],
};

// Trabajo Social · trabajo_social.pdf
MALLAS_UNAB_EXTRA['UNAB-TRABAJO-SOCIAL']={
  1:['Historia Social y Política','Fundamentos Clásicos del Trabajo Social','Psicología y Comportamiento Humano','Antropología Cultural','Habilidades Comunicativas'],
  2:['Economía Política','Trabajo Social Contemporáneo','Sociología','Inglés I','Razonamiento Científico y TICS'],
  3:['Estado e Institucionalidad','Enfoques de la Intervención Social','Epistemología','Inglés II'],
  4:['Perspectivas del Desarrollo y Bienestar Social','Políticas Sociales','Ética','Investigación Social','Inglés III'],
  5:['Formulación de Proyectos Sociales','Intervención Social con Territorios','Estadística Social','Inglés IV'],
  6:['Evaluación de Proyectos Sociales','Intervención Social con Organizaciones','Práctica de Intervención Social I','Integrador I: Metodología de Investigación Cuantitativa','Metodología de Investigación Cualitativa'],
  7:['Intervención Social con Familias','Práctica de Intervención Social II','Marco Legal para la Intervención I','Análisis de Datos Cuantitativo','Análisis de Datos Cualitativo'],
  8:['Desigualdad y Exclusión Social','Análisis de Políticas Sociales','Práctica de Intervención Social III','Marco Legal para la Intervención II'],
  9:['Taller de Profundización I','Seminario de Título I','Integrador I: Práctica Profesional I: Práctica Progresiva'],
  10:['Taller de Profundización II','Seminario de Título II','Integrador II: Práctica Profesional II'],
};

// Publicidad · publicidad.pdf
MALLAS_UNAB_EXTRA['UNAB-PUBLICIDAD']={
  1:['Taller de Creatividad y Empresa','Ética y Normativa Empresarial','Antropología del Consumo','Redacción Creativa','Seminario Cultura I','Habilidades Comunicativas'],
  2:['Taller de Herramientas Creativas Digitales','Industrias Creativas','Herramientas de Investigación Cualitativa','Dirección de Arte','Seminario Cultura II','Pensamiento Crítico'],
  3:['Taller de Producción Transmedia','Marketing','Herramientas de Investigación Cuantitativa','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller de Estrategia de Marca','Branding y Comunicación Estratégica','Audiencia y Storytelling','Mercado y Entorno','Inglés II'],
  5:['Taller de Integración Creativa Estratégica','Innovación para la Creación de Propuestas de Valor','Creatividad y Emprendimiento','Inglés III'],
  6:['Taller de Proyecto Interdisciplinar','Planificación de Medios Omnicanal','Inglés IV'],
  7:['Taller de Proyectos Publicitarios y de Negocios','Taller de Verano','Métricas y Planificación'],
  8:['Proyecto de Titulación'],
};

// Psicopedagogía · psicopedagogia.pdf
MALLAS_UNAB_EXTRA['UNAB-PSICOPEDAGOGIA']={
  1:['Neuroeducación','Procesos Socio Afectivos y Aprendizaje','Fundamentos y Ámbitos de la Psicopedagogía','Taller Pedagógico I: Sistema Educativo Estructura y Complejidades','Habilidades Comunicativas'],
  2:['Aprendizaje y Desarrollo','Pedagogía y Aprendizaje','Procesos Cognitivos y Aprendizaje','Taller de Aprendizaje Digital','Taller Pedagógico II: Psicopedagogía e Identidad Profesional'],
  3:['Cultura y Educación','Diversidad y Dificultades de Aprendizaje','Procesos Cognitivos y Psicopedagogía','Pensamiento Crítico','Taller Pedagógico III: Ideas Filosóficas y Psicopedagogía','Inglés I'],
  4:['Diversidad y Potenciación de Aprendizajes','Teoría y Evaluación de Los Procesos Lectores y Escritores','Teoría y Evaluación del Razonamiento Matemático','Integrador I Práctica I: Experiencias de Aprendizaje','Inglés II'],
  5:['Creatividad y Metodologías Alternativas','Planificación Psicopedagógica Potenciadora','Estudio de Caso en Evaluación Psicopedagógica','Práctica II: Evaluación Psicopedagógica','Inglés III'],
  6:['Políticas y Proyectos Psicopedagógicos','Potenciación de los Procesos Lectores y Escritores','Potenciación del Razonamiento Matemático','Práctica III: Acción Psicopedagógica','Inglés IV'],
  7:['Taller de Investigación en Psicopedagogía','Contextos Digitales de la Lectura, Escritura y Razonamiento Matemático','Innovación Psicopedagógica','Estudio de Caso en Potenciación Psicopedagógica'],
  8:['Seminario de Grado','Integrador II: Práctica Profesional II'],
};

// Periodismo · periodismo.pdf
MALLAS_UNAB_EXTRA['UNAB-PERIODISMO']={
  1:['Taller de Creatividad y Medios','Redacción Periodística I','Sociedad y Política del Chile Contemporáneo','Actualidad Nacional','Seminario Cultura I','Habilidades Comunicativas'],
  2:['Taller de Prensa Escrita y Digital','Redacción Periodística II','Fundamentos de la Comunicación','Actualidad Internacional','Seminario Cultura II','Pensamiento Crítico'],
  3:['Taller de Radio y Podcast','Crónica y Escritura de No Ficción','Formación de Audiencias','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller de Audiovisual y Streaming','Escritura Creativa','Técnicas Narrativas Multimediales','Mercado y Entorno','Inglés II'],
  5:['Integrador I: Taller Laboratorio de Medios','Responsabilidad Social Editorial','Creatividad y Emprendimiento','Inglés III'],
  6:['Taller de Proyecto Interdisciplinar','Periodismo de Investigación','Inglés IV'],
  7:['Taller de Comunicación Estratégica','Taller de Verano','Periodismo de Opinión'],
  8:['Taller de Proyectos Periodísticos','Métodos de Investigación'],
  9:['Integrador II: Proyecto de Título'],
};

// Pedagogía en Inglés para la Enseñanza Básica y Media · ped_ingles.pdf
MALLAS_UNAB_EXTRA['UNAB-PEDAGOGIA-EN-INGLES-PARA-LA-ENSENANZA-BASICA-Y-MEDIA']={
  1:['Neuroeducación','English Language I','Taller Pedagógico I: Sistema Educativo, Estructura y Complejidades','Habilidades Comunicativas'],
  2:['Aprendizaje y Desarrollo','Pedagogía y Aprendizaje','English Language II','Taller Pedagógico II: Construcción de Identidad Profesional'],
  3:['Cultura y Educación','Curriculum y Planificación de la Enseñanza','English Language III','General Linguistics','Taller Pedagógico III: Ideas Filosóficas y Educación'],
  4:['Diversidad y Potenciación de Aprendizajes','Methodology of EFL for Elementary Education','English Language IV','Assessment in English as a Foreign Language','Taller Pedagógico IV: Aprendizaje Digital'],
  5:['Creatividad y Metodologías Alternativas','Methodology of EFL for High School Education','English Language V','Práctica Docente Inicial I Integrador I (Enseñanza Básica)'],
  6:['Academic Writing','Pedagogical Resources for the EFL Elementary Classroom','English Language VI','Applied Linguistics','Práctica Docente Inicial II (Enseñanza Básica)'],
  7:['Educational Research Workshop','Pedagogical Resources for the EFL Secondary Classroom','English Language VII','Culture, Literature and Civilization of English Speaking Countries','Práctica Docente Intermedia I (Enseñanza Media)'],
  8:['Research Project','English Language VIII','American and British Culture, Literature and Civilization','Práctica Docente Intermedia II Integrador II (Enseñanza Media)','Pensamiento Crítico'],
  9:['Professional Ethics','Taller de Integración Pedagógica Disciplinaria','English Language IX','Práctica Docente Final I (Enseñanza Básica y Media)'],
  10:['English Proficiency Workshop','Práctica Docente Final II Integrador III (Enseñanza Básica y Media)'],
};

// Pedagogía en Educación Física · edu_fisica.pdf
MALLAS_UNAB_EXTRA['UNAB-PEDAGOGIA-EN-EDUCACION-FISICA']={
  1:['Neuroeducación','Deportes I: Gimnasia, Natación, Atletismo','Motricidad y Juego','Taller Pedagógico I: Sistema Educativo, Estructura y Complejidades','Habilidades Comunicativas'],
  2:['Aprendizaje y Desarrollo','Pedagogía y Aprendizaje','Anatomía','Deportes II: Gimnasia, Natación, Atletismo','Taller Pedagógico II: Construcción de Identidad Profesional'],
  3:['Cultura y Educación','Fundamentos y Currículum de la Educación Física','Deportes III: Gimnasia, Natación, Atletismo','Taller Pedagógico III: Ideas Filosóficas y Educación','Inglés I'],
  4:['Diversidad y Potenciación de Aprendizajes','Didáctica y Evaluación para la Educación Física I','Bioenergética y Nutrición del Ejercicio','Deportes IV: Handbol','Taller Pedagógico IV: Aprendizaje Digital','Inglés II'],
  5:['Creatividad y Metodologías Alternativas','Fisiología del Ejercicio','Deportes V: Tenis','Integrador I: Práctica Progresiva I','Inglés III'],
  6:['Prevención y Primeros Auxilios','Didáctica y Evaluación para la Educación Física II','Manifestaciones Motrices en Contacto con la Naturaleza','Práctica Progresiva II','Inglés IV'],
  7:['Investigación en Educación Física','Educación Física, Deporte y Psicología','Planificación y Evaluación del Entrenamiento','Deportes VI: Fútbol, Hockey','Integrador II: Práctica Progresiva III'],
  8:['Seminario de Grado','Educación Física y Salud','Deportes VII: Básquetbol, Vóleibol','Práctica Progresiva IV: Gestión, Deporte y Valores'],
  9:['Proyectos de Inclusión en Educación Física','Folclore e Interculturalidad','Taller de Integración Pedagógica Disciplinaria','Práctica Profesional I: (Básica y Media)'],
  10:['Ética Profesional','Integrador III: Práctica Profesional II (Básica y Media)','Pensamiento Crítico'],
};

// Odontología · odontologia.pdf
MALLAS_UNAB_EXTRA['UNAB-ODONTOLOGIA']={
  1:['Bases Morfológicas y Estructurales I','Biología Celular','Física Aplicada a la Odontología','Introducción a la Odontología I','Habilidades Comunicativas','Inglés I'],
  2:['Bases Morfológicas y Estructurales II','Genética Molecular Humana','Química General e Inorgánica','Introducción a la Odontología II','Inglés II'],
  3:['Fisiología','Bioquímica General','Microbiología Oral','Patología General I','Biomateriales Dentales','Inglés III'],
  4:['Bioquímica Oral','Promoción y Educación en Salud','Farmacología','Patología General II','Inglés IV'],
  5:['Imagenología Dentomaxilar','Cirugía Bucal','Patología Dentomaxilofacial','Fisiología Oral y Oclusión','Integrador I: Preclínico Integrado'],
  6:['Cariología Clínica'],
  7:['Ética y Psicología Orientada a la Práctica Clínica','Rehabilitación Oral','Cirugía Dentomaxilar','Endodoncia','Periodoncia'],
  8:['Salud Pública Odontológica','Medicina Oral'],
  9:['Cirugía y Traumatología Maxilofacial','Ortodoncia y Ortopedia Dentomaxilar','Odontopediatría','Integrador II: Clínica Integral del Adulto y Odontogeriatría','Pensamiento Crítico'],
  10:['Odontología Basada en la Evidencia','Administración y Gestión en Odontología'],
  11:['Integrador III: Internado Clínico','Proyecto de Investigación'],
};

// Licenciatura en Física · lic_fisica.pdf
MALLAS_UNAB_EXTRA['UNAB-LICENCIATURA-EN-FISICA']={
  1:['Álgebra','Cálculo I','Introducción a la Mecánica','Ideas Fundamentales de la Física I'],
  2:['Álgebra Lineal','Cálculo II','Introducción a las Ciencias de la Computación','Mecánica','Ideas Fundamentales de la Física II'],
  3:['Cálculo III','Series y Ecuaciones Diferenciales','Simulación y Programación para la Física I','Introducción a la Física de los Medios Continuos','Tecnología y Sociedad'],
  4:['Probabilidad y Estadística','Métodos Matemáticos I','Integrador I: Simulación y Programación para la Física II','Electricidad y Magnetismo','Inglés para Ciencias'],
  5:['Métodos Matemáticos II','Mecánica Clásica I','Física Moderna','Electrodinámica I'],
  6:['Laboratorio de Física Moderna','Mecánica Cuántica I','Electrodinámica II','Mecánica Clásica II','Termodinámica'],
  7:['Mecánica Estadística','Mecánica Cuántica II','Tesis I','Métodos Matemáticos III'],
  8:['Integrador II: Actividades de Graduación Tesis II','Desafíos Globales y Sostenibilidad'],
};

// Licenciatura en Astronomía · astronomia.pdf
MALLAS_UNAB_EXTRA['UNAB-LICENCIATURA-EN-ASTRONOMIA']={
  1:['Álgebra','Cálculo I','Introducción a la Mecánica','Introducción a la Astronomía I'],
  2:['Álgebra Lineal','Cálculo II','Introducción a las Ciencias de la Computación','Mecánica','Introducción a la Astronomía II'],
  3:['Series y Ecuaciones Diferenciales','Cálculo III','Astrofísica General','Introducción a la Física de los Medios Continuos','Tecnología y Sociedad'],
  4:['Laboratorio Astronomía I','Métodos Matemáticos I','Integrador I: Proyectos de Astronomía','Electricidad y Magnetismo','Inglés para Ciencias'],
  5:['Métodos Matemáticos II','Física Contemporánea','Laboratorio de Astronomía II','Electrodinámica I','Astrofísica Estelar'],
  6:['Astrofísica de Galaxias','Vía Láctea y Medio Interestelar','Laboratorio de Astronomía III','Tópicos de Astrofísica y Comunicación de la Ciencia','Termodinámica'],
  7:['Física Cuántica','Desafíos Globales y Sostenibilidad','Introducción a la Cosmología','Tesis I'],
  8:['Integrador II: Actividad de Graduación Tesis II'],
};

// Ingeniería Física · ing_fisica.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-FISICA']={
  1:['Álgebra','Cálculo I','Introducción a la Mecánica','Introducción a la Ingeniería Física'],
  2:['Álgebra Lineal','Cálculo II','Introducción a las Ciencias de la Computación','Mecánica','Desafíos de la Ingeniería Física'],
  3:['Cálculo III','Series y Ecuaciones Diferenciales','Simulación y Programación para la Física I','Introducción a la Física de los Medios Continuos','Tecnología y Sociedad'],
  4:['Probabilidad y Estadística','Métodos Matemáticos I','Integrador I: Simulación y Programación para la Física II','Electricidad y Magnetismo','Inglés para Ciencias'],
  5:['Métodos Matemáticos II','Mecánica Clásica I','Física Moderna','Laboratorio de Sistemas Eléctricos','Análisis de Circuitos Eléctricos'],
  6:['Laboratorio de Física Moderna','Mecánica Cuántica I','Métodos Computacionales','Futuro y Bienestar','Laboratorio de Metrología'],
  7:['Electrodinámica I','Ingeniería Económica','Laboratorio de Electrónica','Introducción a la Termodinámica y Transferencia de Calor','Minería de Datos'],
  8:['Instrumentación','Óptica','Evaluación y Gestión de proyectos Tecnológicos','Integrador II: Taller de Diseño en Ingeniería','Taller de Estrategias de Inserción en el Mercado Laboral'],
  9:['Taller de Título I','Introducción a la resistencia de Materiales y Mecánica de Fluidos'],
  10:['Integrador III: Actividad de Titulación','Desafíos Globales y Sostenibilidad','Taller de Innovación y Emprendimiento'],
};

// Ingeniería en Turismo y Hotelería · ing_turismo.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-TURISMO-Y-HOTELERIA']={
  1:['Álgebra','Geografía Turística','Procesos Tecnológicos','Introducción al Turismo y Hospitalidad','Inglés I'],
  2:['Cálculo','Productos y Destinos Turísticos','Administración de Empresas Turísticas y Hoteleras','Inglés II','Pensamiento Crítico'],
  3:['Estadística Aplicada','Planificación y Desarrollo del Turismo Sustentable','Operación Hotelera','Gestión de Alimentos y Bebidas','Inglés III'],
  4:['Fundamentos de Economía','Intermediación y Comercialización Turística','Contabilidad para la Gestión','Gestión de Eventos y Congresos','English for Tourism and Hospitality I'],
  5:['Economía Avanzada','Investigación e Inteligencia del Mercado Turístico','Finanzas','Informática Aplicada al Turismo y Estadística Hotelera','English for Tourism and Hospitality II','Integrador I: Práctica Profesional Operativa (verano)'],
  6:['Economía Aplicada al Turismo','Marketing Turístico','Liderazgo y Gestión de Personas','English for Tourism and Hospitality III','Responsabilidad Social'],
  7:['Evaluación de Proyectos Turísticos','Comercio Electrónico','Gestión de Emprendedores','Gestión de la Innovación Turística','English for Tourism and Hospitality IV'],
  8:['Estrategia de Negocios Turísticos','Taller de Marketing Turístico','Revenue Management','Transformación Digital y Modelos de Negocios','Integrador II: Seminario de Grado','Integrador III: Práctica Profesional Administrativa (verano)'],
};

// Ingeniería en Construcción · ing_construccion.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-CONSTRUCCION']={
  1:['Introducción a las Matemáticas','Física General','Química y Ambiente','Introducción a la Ingeniería en Construcción','Habilidades Comunicativas'],
  2:['Cálculo Diferencial','Representación Gráfica de la Ingeniería','Materiales de Ingeniería','Inglés I','Razonamiento Científico y TICS'],
  3:['Cálculo Integral','Introducción a la Mecánica','Topografía','Taller de Cubicación Geométrica','Inglés II'],
  4:['Economía','Procesos de Edificación I','Estática Aplicada','Tecnología del Hormigón','Inglés III'],
  5:['Procesos de Edificación II','Análisis Estructural','Fundamentos de Hidráulica','Inglés IV','Pensamiento Crítico'],
  6:['Análisis de Precios Unitarios','Instalaciones Sanitarias','Mecánica de Suelos y Fundaciones','Control Estadístico y Calidad en la Construcción','Taller de Procesos Constructivos'],
  7:['Administración de Obras y Recursos Humanos','Construcciones Sismorresistentes','Construcción en Madera y Acero','Productividad en la Construcción','Instalaciones en la Edificación'],
  8:['Programación y Control de Obra','Construcción en Hormigón Armado','Desarrollo de Proyectos Inmobiliarios','Responsabilidad Social'],
  9:['Gestión de Proyectos de Construcción','Infraestructura Vial','Construcción Sustentable y Habitabilidad','Legislación en la Construcción'],
  10:['Obras Civiles','Taller de Portafolio de Título'],
};

// Ingeniería en Computación e Informática · ing_computacion.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-COMPUTACION-E-INFORMATICA']={
  1:['Introducción a la Ingeniería','Introducción a la Programación','Física General','Introducción a las Matemáticas'],
  2:['Base de Datos','Física Experimental','Cálculo Diferencial','Taller de Innovación y Emprendimiento I','Habilidades Comunicativas'],
  3:['Cálculo Integral','Mecánica','Compliance & Accountability','Taller de Innovación y Emprendimiento II','Inglés I'],
  4:['Métodos Cuantitativos','Tecnologías Disruptivas','Algoritmos y Estructura de Datos','Inglés II'],
  5:['Minería de Datos','Disrupción Empresarial','Conectividad y Soluciones Móviles','Paradigmas de Programación','Inglés III'],
  6:['Gestión de la Transformación Digital','Desafío Tecnológico','Ingeniería de Software I','Desarrollo Web y Móvil','Taller de Innovación y Emprendimiento III','Inglés IV'],
  7:['Portafolio de Proyectos','Ingeniería de Software II','Infraestructura TI','Responsabilidad Social'],
  8:['Seminario de Licenciatura en Ingeniería','Proyecto de Título','Ciberseguridad'],
};

// Ingeniería en Biotecnología · ing_biotecnologia.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-BIOTECNOLOGIA']={
  1:['Biología Celular','Álgebra y Cálculo Elemental','Química General','Introducción a la Biotecnología'],
  2:['Cálculo Avanzado','Química Orgánica','Genética','Tecnología y Sociedad','English for Communication I'],
  3:['Física Aplicada a las Biociencias','Química Analítica','Fisiología General','Bioseguridad y Bioética','English for Communication II'],
  4:['Fisicoquímica','Bioestadística','Fisiología Vegetal','Principios de Gestión y Finanzas','English for Communication III'],
  5:['Bioquímica General','Química Analítica Instrumental','Evaluación de Proyectos','Gestión Tecnológica','Integrador I: Práctica de Laboratorio'],
  6:['Microbiología General','Biología Molecular','Bioinformática y Ciencia de Datos','Inmunología','Futuro y Bienestar'],
  7:['Biotecnología Acuícola y Marina','Operaciones Unitarias','Biología Molecular Avanzada','Biotecnología Ambiental y Vegetal'],
  8:['Biotecnología Biomédica','Bioprocesos','Emprendimiento e Innovación','Biotecnología Industrial','Integrador II: Práctica Profesional'],
  9:['Proyecto de Título o Proyecto de Emprendimiento','Desafíos Globales y Sostenibilidad'],
  10:['Integrador III: Memoria de Título o Memoria de Emprendimiento'],
};

// Ingeniería en Automatización y Robótica · ing_aut_robot.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-AUTOMATIZACION-Y-ROBOTICA']={
  1:['Introducción a las Matemáticas','Física General','Introducción a la Programación','Introducción a la Ingeniería'],
  2:['Habilidades Comunicativas','Cálculo Diferencial','Electrónica Análoga y Digital','Base de Datos','Taller de Innovación y Emprendimiento I'],
  3:['Mecánica','Cálculo Integral','Planos y Normas','Taller de Innovación y Emprendimiento II','Inglés I'],
  4:['Electricidad y Magnetismo','Controladores Lógico Programables','Microcontroladores','Taller de Innovación y Emprendimiento III','Integrador I: Práctica 1','Inglés II'],
  5:['Métodos Cuantitativos','Instrumentación Industrial','PLC Avanzado','Teoría de Control','Monitoreo y Supervisión de Datos','Inglés III'],
  6:['Redes de Datos Industriales','Compliance & Accountability','Neumática e Hidráulica','Robótica Industrial','Redes Eléctricas y Sistemas Trifásicos','Inglés IV'],
  7:['Responsabilidad Social','Gestión de la Transformación Digital','Técnicas Avanzadas de Control','Portafolio de Proyectos','Electrónica de Potencia','Minería de Datos'],
  8:['Integrador II: Proyecto de Título','Seminario de Licenciatura en Ingeniería'],
};

// Ingeniería en Administración Hotelera Internacional · ing_adm_hotel_inter.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-EN-ADMINISTRACION-HOTELERA-INTERNACIONAL']={
  1:['Empresas Hoteleras y Gastronómicas','Procesos Tecnológicos','Matemáticas','Principios de Turismo y Viajes','Inglés I'],
  2:['Fundamentos de Gastronomía y Servicios','Administración de Habitaciones','Estadísticas','Administración de Empresas','Inglés II'],
  3:['Técnicas Gastronómicas','Gestión de Reservas y Recepción','Contabilidad Hotelera','Liderazgo y Trabajo en Equipos','Inglés III'],
  4:['Integrador I: Práctica Operativa','English for Tourism and Hospitality I','Responsabilidad Social'],
  5:['Economía','Informática Aplicada al Turismo y Estadísticas Hoteleras','Investigación e Inteligencia del Mercado Turístico','Gestión y Finanzas Hoteleras','English for Tourism and Hospitality II'],
  6:['Food and Beverage Management','Revenue Management','Marketing','Human Resources in Hospitality','English for Tourism and Hospitality III'],
  7:['Gestión de Congresos y Eventos','Emprendimiento y Evaluación de Proyectos','Comercio Electrónico','English for Tourism and Hospitality IV','Pensamiento Crítico'],
  8:['Gestión de Servicios al Cliente','Transformación Digital y Modelos de Negocios','Taller de Marketing Turístico','Gestión de Ingresos y Ventas','Integrador II: Seminario de Título','Integrador III: Práctica Profesional Administrativa'],
};

// Ingeniería Comercial · ing_comercial_plan_comun.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-COMERCIAL']={
  1:['Fundamentos de Economía','Juego de Negocios','Gestión de Organizaciones','Matemática I','Habilidades Comunicativas'],
  2:['Microeconomía I','Aplicaciones Informáticas para los Negocios','Contabilidad','Matemática II','Inglés I'],
  3:['Macroeconomía I','Taller de Emprendimiento y Creatividad I','Contabilidad Gerencial','Matemática III','Inglés II'],
  4:['Macroeconomía II','Dirección Financiera','Estadística I','Inglés III','Práctica I (Integrador I)'],
  5:['Microeconomía II','Taller de Emprendimiento y Creatividad II','Dirección de Marketing','Estadística II','Business English'],
  6:['Econometría','Gestión de Operaciones','Dirección de Empresas','Derecho y Empresa','Gestión de Personas'],
  7:['Transformación Digital','Marketing para la Toma de Decisiones','Finanzas Corporativas','Pensamiento Crítico','Taller de Negocios (Integrador II)'],
  8:['Ciencia de Datos','Taller de Emprendimiento y Creatividad III','Dirección Estratégica','Negocios Sostenibles'],
  9:['Control de Gestión','Inteligencia de Negocios'],
  10:['Taller de Titulación (Integrador III)'],
};

// Ingeniería Civil en Minas · ing_civil_minas.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-CIVIL-EN-MINAS']={
  1:['Introducción a las Matemáticas','Física General','Introducción a la Ingeniería','Introducción a la Programación'],
  2:['Cálculo Diferencial','Física Experimental','Base de Datos','Geología I','Habilidades Comunicativas'],
  3:['Mecánica','Cálculo Integral','Compliance & Accountability','Química y Ambiente','Geología II'],
  4:['Minería y Energía para Rajo Abierto y Subterránea','Métodos Cuantitativos','Integrador I: Práctica I','Evaluación de Yacimientos','Inglés I'],
  5:['Sistemas y Ecuaciones Diferenciales Lineales','Mecánica de Rocas','Conminución','Operaciones Unitarias I: Perforación y Tronadura','Inglés II'],
  6:['Minería de Datos','Taller de Innovación y Emprendimiento I','Concentración de Minerales','Operaciones Unitarias II: Carguío y Transporte','Inglés III'],
  7:['Gestión de la Transformación Digital','Taller de Innovación y Emprendimiento II','Pirometalurgia','Métodos de Explotación y Diseño Minero','Inglés IV'],
  8:['Integrador II: Seminario de Licenciatura en Ciencias de la Ingeniería','Taller de Innovación y Emprendimiento III','Hidrometalurgia','Planificación Minera','Responsabilidad Social'],
  9:['Ventilación','Portafolio de Proyectos','Economía, Dirección y Comercialización','Medio Ambiente y Legislación Minera'],
  10:['Integrador III: Proyecto de Título','Seguridad y Salud Ocupacional'],
};

// Ingeniería Civil Eléctrica · ing_civil_electrica.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Introducción a la Ingeniería','Introducción a la Programación','Física General','Introducción a las Matemáticas'],
  2:['Base de Datos','Física Experimental','Cálculo Diferencial','Química y Ambiente','Habilidades Comunicativas'],
  3:['Programación de Microcontroladores','Mecánica','Cálculo Integral','Taller de Innovación y Emprendimiento I','Introducción a las Fuentes Renovables'],
  4:['Sistemas y Ecuaciones Diferenciales Lineales','Electricidad y Magnetismo','Integrador Práctica I','Taller de Innovación y Emprendimiento II','Inglés I'],
  5:['Métodos Cuantitativos','Circuitos Eléctricos','Sistemas Electrónicos Análogos y Digitales','Taller de Innovación y Emprendimiento III','Inglés II'],
  6:['Procesamiento de Señales','Electrónica de Potencia I','Redes Eléctricas I','Control I','Inglés III'],
  7:['Fuentes de Energía I','Electrónica de Potencia II','Redes Eléctricas II','Máquinas Eléctricas','Inglés IV'],
  8:['Diseño de Filtros Digitales','Accionamientos Eléctricos','Control II','Integrador II: Seminario de Lic. en Cs. de la Ingeniería','Responsabilidad Social'],
  9:['Portafolio en Proyectos de Ingeniería','Electrónica de Potencia III','Fuentes de Energía II','Microredes y Redes Inteligentes'],
  10:['Integrador III: Proyecto de Título','Control Avanzado','Sistema de Almacenamiento de Energía','Internet de la Energía'],
};

// Ingeniería Civil · ing_civil.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-CIVIL']={
  1:['Introducción a la Ingeniería Civil','Introducción a las Matemáticas','Química General','Física General','Habilidades Comunicativas'],
  2:['Modelamiento y Programación de Sistemas','Cálculo Diferencial','Representación Gráfica de la Ingeniería','Raz. Científico y Tecnologías de la Información','Inglés I'],
  3:['Cálculo Integral','Introducción a la Mecánica','Topografía','Pensamiento Crítico','Inglés II'],
  4:['Sistema y Ecuaciones Diferenciales Lineales','Probabilidades y Estadísticas','Electricidad y Magnetismo','Materiales de Ingeniería','Inglés III'],
  5:['Física Experimental','Matemáticas Avanzadas I','Estática','Tecnología del Hormigón','Inglés IV'],
  6:['Matemáticas Avanzadas II','Economía','Investigación de Operaciones','Mecánica de Sólidos','Ingeniería de Construcción'],
  7:['Análisis Estructural','Mecánica de Suelos I','Gestión de Operaciones de Construcción','Mecánica de Fluidos','Integrador I: Desafíos de la Ingeniería'],
  8:['Dinámica de Estructuras','Mecánica de Suelos II','Ingeniería Hidráulica','Planificación y Control de Proyectos','Costos y Presupuestos de Obras'],
  9:['Desarrollo de Proyectos Inmobiliarios','Diseño de Elementos de Acero','Fundaciones','Hormigón Armado','Hidrología'],
  10:['Ingeniería Sísmica','Construcción Sustentable','Taller de Título I','Responsabilidad Social'],
  11:['Innovación en Ingeniería Civil','Integrador II: Taller de Diseño/Construcción','Taller de Título II'],
};

// Ingeniería Ambiental · ing_ambiental.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-AMBIENTAL']={
  1:['Álgebra','Química General','Cálculo I','Habilidades Comunicativas','Introducción a la Ingeniería Ambiental'],
  2:['Física I','Química Orgánica','Cálculo II','Métodos Cuantitativos para Ciencias de la Vida','Biología General'],
  3:['Físico-química','Bioquímica General','Introducción a las Ecuaciones Diferenciales','Ecología General','Inglés I'],
  4:['Fenómenos de Transporte','Microbiología Ambiental','Electricidad, Magnetismo y Onda','Integrador I: Ciencias Aplicadas a la Ingeniería Ambiental','Inglés II'],
  5:['Balance de Materia y Energía','Economía Ambiental','Geología y Suelo','Climatología, Manejo de Cuencas y Cambio Climático','Inglés III'],
  6:['Operaciones Unitarias','Reactores Biológicos','Legislación Ambiental y Políticas Públicas','Química Ambiental','Inglés IV'],
  7:['Modelación de Impactos Ambientales','Contaminación y Control de Calidad del Aire','Evaluación de Proyectos para el Desarrollo Sustentable','Planificación Territorial','Tratamiento de Aguas y Aguas Residuales'],
  8:['Sistemas de Gestión Ambiental','Herramientas de Evaluación Ambiental: Estratégica de Impacto','Gestión Integral de Residuos Sólidos','Integrador II: Proyecto de Ingeniería Ambiental','Producción Limpia'],
  9:['Análisis de Ciclo de Vida','Energías Renovables','Pensamiento Crítico'],
  10:['Ecología Industrial','Integrador III: Proyecto de Título','Innovación y Emprendimiento Circular'],
};

// Geología · geologia.pdf
MALLAS_UNAB_EXTRA['UNAB-GEOLOGIA']={
  1:['Física General','Introducción a las Matemáticas','Sistema Tierra','Química y Ambiente','Habilidades Comunicativas'],
  2:['Física Experimental','Cálculo Diferencial','Mineralogía y Cristalografía','Paleontología y Evolución','Fundamentos de Geología'],
  3:['Mecánica','Cálculo Integral','Geoquímica Endógena','Taller de Innovación y Emprendimiento I','Métodos Analíticos I: Microscopía Óptica'],
  4:['Electricidad y Magnetismo','Sistemas y Ecuaciones Diferenciales Lineales','Taller de Innovación y Emprendimiento II','Integrador I: Práctica I','Inglés I'],
  5:['Petrología Endógena','Sedimentología y Estratigrafía','Métodos Analíticos II: SIG y Teledetección','Geoquímica Exógena y Ambiental','Bases de Geología de Campo','Inglés II'],
  6:['Fundamentos de Programación y Análisis Numérico','Deformación de la Corteza','Taller de Innovación y Emprendimiento III','Geología de Campo I','Inglés III'],
  7:['Geomorfología','Depósitos Minerales y Metalogénesis Andina','Paleoclima y Ambiente','Geología de Campo II','Responsabilidad Social','Inglés IV'],
  8:['Recursos Energéticos','Geología de Chile','Hidrogeología','Métodos de Exploración Geofísica','Integrador II: Seminario Licenciatura en Ciencias Geológicas'],
  9:['Geología de Minas','Geoestadística y Modelamiento Geológico','Geología de Campo III','Peligros Geológicos y Planificación Territorial','Portafolio de Proyectos'],
  10:['Economía y Evaluación de proyectos Geológicos','Geoética y Geopatrimonio','Integrador III: Proyecto de Título','Geología Andina e Interpretación Avanzada'],
};

// Entrenador Deportivo · entrenador_deportivo.pdf
MALLAS_UNAB_EXTRA['UNAB-ENTRENADOR-DEPORTIVO']={
  1:['Teoría y Fundamentos del Deporte','Entrenamiento Deportes Individuales I','Neurociencias y Deporte','Desarrollo y Motricidad Humana','Habilidades Comunicativas'],
  2:['Anatomía','Entrenamiento Deportes Colectivos I','Bioenergética y Nutrición del Ejercicio','Rendimiento y Práctica Deportiva I','Inglés I'],
  3:['Fisiología del Ejercicio','Entrenamiento Deportes Individuales II','Biomecánica del Deporte','Prevención de Lesiones y Primeros Auxilios','Inglés II'],
  4:['Tendencias del Entrenamiento','Entrenamiento Deportes Colectivos II','Estadística Aplicada al Deporte','Rendimiento y Práctica Deportiva II','Inglés III'],
  5:['Planificación y Evaluación del Entrenamiento','Condición Física y Salud','Actividad Física y Poblaciones Especiales','Rendimiento y Práctica Deportiva III','Inglés IV'],
  6:['Tecnología para el Entrenamiento','Psicología del Deporte','Prescripción del Ejercicio para la Salud','Integrador I: Práctica I','Pensamiento Crítico'],
  7:['Investigación en Ciencias del Deporte','Deporte Adaptado y Paralímpico','Liderazgo y Coaching Deportivo','Ética y Deporte','Deportes Emergentes'],
  8:['Seminario de Grado','Gestión Proyectos Deportivos','Integrador II: Práctica Profesional'],
};

// Educación Parvularia · edu_parvularia.pdf
MALLAS_UNAB_EXTRA['UNAB-EDUCACION-PARVULARIA']={
  1:['Neuroeducación','Saberes Profesionales de la EPA','Formación Ética y Ciudadanía','Taller Pedagógico I: Sistema Educativo, Estructura y Complejidades','Habilidades Comunicativas'],
  2:['Aprendizaje y Desarrollo','Pedagogía y Aprendizaje','Lenguaje y Pensamiento en EPA','Taller Pedagógico II: Construcción de Identidad Profesional: Práctica Inicial','Inglés I'],
  3:['Cultura y Educación','Ambientes Saludables y Bienestar Integral','Contexto Socio Político y Multiculturales de la Familia','Taller Pedagógico III: Ideas Filosóficas y Educación','Inglés II'],
  4:['Diversidad y Potenciación de Aprendizajes','Didáctica y evaluación de la EPA 0-3 años','Taller de Juego, Movimiento y Sensorialidad 0-3 Años','Práctica Progresiva I: Visión Pedagógica para Niveles de 0-3 Años: Integrador I','Taller Pedagógico IV: Aprendizaje Digital','Inglés III'],
  5:['Creatividad y Metodologías Alternativas','Taller de Expresión Plástica y Literaria para la Educación Infantil','Taller de Música y Danza Infantil','Práctica Progresiva II: Lenguajes Artísticos Integrados','Inglés IV'],
  6:['Taller de Investigación','Didáctica de la Relación con el Entorno Natural y Social','Didáctica de las Matemáticas','Didáctica del Lenguaje Oral y Escrito','Práctica Progresiva III: Visión Pedagógica para Niveles de 3 a 6 años: Integrador II'],
  7:['Seminario de Grado I','Estrategias Metodológicas Innovadoras para Aulas de 3-6 años','Diseño de Ambientes para Aprendizajes Inclusivos','Gestión y Liderazgo Pedagógico en el Centro Educativo','Práctica Progresiva IV: Liderazgo y Gestión de Ambientes Inclusivos'],
  8:['Seminario de Grado II','Taller de Integración Pedagógica Disciplinaria','Trabajo Colaborativo y Redes de Apoyo','Práctica Profesional I: Familia y Comunidad como Agentes Educativos'],
  9:['Práctica Profesional II: Integrador III','Pensamiento Crítico'],
};

// Contador Auditor · cont_audit.pdf
MALLAS_UNAB_EXTRA['UNAB-CONTADOR-AUDITOR']={
  1:['Fundamentos de Administración','Pensamiento Crítico para los Negocios','Herramientas Digitales de Gestión','Matemática para Negocios','Tecnología y Sociedad'],
  2:['Fundamentos de Contabilidad','Economía para Todos','Procesos Digitales de Gestión','Matemática Aplicada a los Negocios','Fundamentos Laborales y Comerciales'],
  3:['Contabilidad Aplicada I','Fundamentos Tributarios','Procesos de Costeo','Estadística para los Negocios','English for Communication I'],
  4:['Contabilidad Aplicada II','Auditoría y sus Fundamentos','Control Presupuestario','English for Communication II'],
  5:['Contabilidad Integral','Casos Tributarios en Impuestos Indirectos','Análisis de Datos para Auditoría y Machine Learning','Casos de Análisis Profesional (Integrador I)','English for Communication III'],
  6:['Opciones Financieras','Auditoría Financiera','Auditoría de Gestión y Riesgos','Casos de Tributación en Empresas'],
  7:['Finanzas Globales','Modelamiento de Procesos de Negocios','Consultoría en Negocios','Casos de Tributación en Personas Naturales','Futuro y Bienestar'],
  8:['Auditoría Forense','Auditoría y Gobernanza','Actividad Final de Titulación (Integrador II)'],
};

// Psicología · psicologia.pdf
MALLAS_UNAB_EXTRA['UNAB-PSICOLOGIA']={
  1:['Taller de Rol, Ejercicio y Ética Profesional I','Fundamentos de la Psicología: Orígenes y Paradigmas','Neurobiología del Comportamiento','Psicología, Ciencia y Conocimiento','Cultura y Diversidad'],
  2:['Psicoanálisis y Constitución Subjetiva','Perspectivas Contemporáneas en Psicología','Psicología y Neurociencias','Procesos Psicológicos Básicos','Tecnología y Sociedad'],
  3:['Psicología del Lazo Social','Infancia, Niñez y Adolescencia','Salud Mental y Psicopatología','Estrategias de Investigación Cuantitativa','Integrador I: Taller de Rol, Ejercicio y Ética Profesional II'],
  4:['Psicología de la Adultez y El Envejecimiento','Salud Mental y Psiquiatría','Estrategias de Investigación Cualitativa','Psicología Social','Futuro y Bienestar'],
  5:['Psicología y Organización de La Personalidad','Psicología Educacional','Psicología Jurídica','Estrategias de Intervención Social Comunitaria','Psicología del Trabajo y las Organizaciones'],
  6:['Intervenciones Psicológicas en Contextos Educativos','Neuropsicología y Evaluación Neurocognitiva','Técnicas Proyectivas y Evaluación Psicológica','Familias, Cultura y Subjetividad','Psicología Organizacional y Gestión de Personas'],
  7:['Intervención Psicológica y Encuadre Terapéutico','Modelos Psicoterapéuticos Contemporáneos y Evidencia Empírica','Salud Mental y Psicopatología Infanto-Juvenil','Estrategias Terapéuticas con Familias','Desafíos Globales y Sostenibilidad'],
  8:['Observación y Construcción de Casos Clínicos','Psicoterapia Infanto-Juvenil','Psicología y Salud','Seminario de Investigación','Integrador II: Laboratorio de Innovación, Diseño y Evaluación de Proyectos'],
  9:['Taller de Práctica Clínica','Taller de Práctica Psicosocial'],
  10:['Integrador III Práctica Profesional'],
};

// Biología · biologia.pdf
MALLAS_UNAB_EXTRA['UNAB-BIOLOGIA']={
  1:['Química General','Álgebra y Cálculo Elemental','Introducción a la Biología','Tecnología y Sociedad'],
  2:['Cálculo Avanzado','Química Orgánica','Biología Celular','English for Communication I'],
  3:['Física Aplicada a las Biociencias','Bioquímica General','Genética','English for Communication II'],
  4:['Botánica','Biología Molecular','Métodos Cuantitativos para Ciencias de la Vida','Taller de Innovación y Emprendimiento I','English for Communication III'],
  5:['Fisiología General','Fisiología Vegetal','Zoología','Bioestadística Multivariada','Integrador I: Introducción a la Investigación en Biología'],
  6:['Ecología General','Microbiología General','Métodos de Estudios de Campo','Bioinformática y Análisis de Datos','Taller de Investigación Científica'],
  7:['Herramientas Genómicas','Evolución','Biología del Desarrollo','Proyecto de Investigación','Futuro y Bienestar'],
  8:['Bioética y Bioseguridad','Historia y Filosofía de la Ciencia','Formulación y Evaluación de Proyectos','Integrador II: Tesis'],
  9:['Legislación y Evaluación de Impacto Ambiental','Desafíos Globales y Sostenibilidad'],
  10:['Biodiversidad de Chile','Integrador III: Práctica Profesional'],
};

// Bachillerato en Ciencias de la Salud · bachillerato-en-ciencias-de-la-salud-unab.pdf
MALLAS_UNAB_EXTRA['UNAB-BACHILLERATO-EN-CIENCIAS-DE-LA-SALUD']={
  1:['Fundamentos de Biología','Fundamentos de Matemáticas','Fundamentos de Química','Orientación Vocacional en Salud','Habilidades Comunicativas'],
  2:['Biología Celular','Principios de Psicología y Ética','Principios de Morfología','Introducción a las Carreras de la Salud','Pensamiento Crítico'],
  3:['Inglés I'],
};

// Artes Visuales · artes-visuales.pdf
MALLAS_UNAB_EXTRA['UNAB-ARTES-VISUALES']={
  1:['Taller de Lenguajes de la Visualidad','Historia de las Imágenes','Herramientas Digitales 2D','Gráfica','Seminario de Cultura I','Habilidades Comunicativas'],
  2:['Taller de Artes Visuales 2D: Plano y Espacio','Artes Visuales y Modernidad','Herramientas Digitales 3D','Materia y Objeto','Seminario de Cultura II','Pensamiento Crítico'],
  3:['Taller de Artes Visuales 3D: Volumen y Espacio','Artes Visuales y Contemporaneidad','Herramientas Digitales','Liderazgo y Trabajo en Equipo','Cultura Contemporánea','Inglés I'],
  4:['Taller de Artes Visuales 4D: Volumen, Espacio y Tiempo','Artes Visuales en Chile','Cultura Digital y Artes Visuales','Mercado y Entorno','Inglés II'],
  5:['Taller de Proyecto Integrador I','Semiótica y Cultura Visual','Creatividad y Emprendimiento','Inglés III'],
  6:['Taller de Proyecto Interdisciplinar','Escritura: Arte y Género','Inglés IV'],
  7:['Taller de Proyectos Avanzado','Taller de Verano','Seminario de Investigación Artístico'],
  8:['Taller de Proyecto de Título Integrador II'],
};

// Ingeniería Civil Biomédica · ingenieria-civil-biomedica.pdf
MALLAS_UNAB_EXTRA['UNAB-INGENIERIA-CIVIL-BIOMEDICA']={
  1:['Introducción a la Matemática','Taller de Exploración Tecnológica','Introducción a la Ingeniería Biomédica','Introducción a la Programación','Tecnología y Sociedad'],
  2:['Química General','Cálculo Diferencial','Taller de Salud Digital e Interoperabilidad','Anatomía y Fisiología para Bioingenieros','Métodos Matemáticos y Computacionales en Biología Celular y Molecular'],
  3:['Sistemas y Ecuaciones Diferenciales Lineales','Cálculo Integral','Mecánica','English for Communication I'],
  4:['Electricidad y Magnetismo','Electrónica Analógica','Integrador I: Taller I+D','Estadística','English for Communication II'],
  5:['Ciencia de Datos','Mecánica Aplicada','Electrónica Digital','Ciencia e Ingeniería de Biomateriales','English for Communication III'],
  6:['Machine Learning','Instrumentación y Robótica Biomédica','Sistemas Biomédicos y Prototipado','Biomecánica','Sistemas y Señales para Entornos Biomédicos'],
  7:['Taller de Dispositivos Biomédicos','Modelado, Procesado y Marcos de Simulación Humana','Análisis y Procesado de Imágenes Biomédicas','Seguridad Hospitalaria','Gestión Hospitalaria'],
  8:['Regulaciones en el Sector Sociosanitario','Integrador II: Inteligencia Artificial para la Salud','Administración de Empresas en Salud','Futuro y Bienestar'],
  9:['Campo Clínico / Empresa A I','Campo Clínico / Empresa B I','Desafíos Globales y Sostenibilidad'],
  10:['Integrador: Campo Clínico / Empresa A II','Capstone: Profundización de Conocimientos','Capstone: Innovación y Emprendimiento','Integrador: Campo Clínico-Empresa B II'],
};
