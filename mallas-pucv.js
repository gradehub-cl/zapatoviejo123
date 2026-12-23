// Mallas curriculares PUCV, una por carrera. Se carga BAJO DEMANDA igual que las
// de la UC, la UAI, la UAndes, la UDD y la UCN: solo le sirve a quien estudia en
// la Pontificia Universidad Católica de Valparaíso.
//
// Ingeniería Civil sale de la página «Plan de estudios» de su escuela
// (eic.pucv.cl, plan 2021, leído el 2026-11-27) y queda como estaba. Las demás
// salen del PDF «Plan de Estudio» que enlaza la ficha de cada carrera en
// pucv.cl/pucv/pregrado (leídos el 2026-12-14 y el 2026-12-22), con el decreto (DRA) vigente que
// trae cada PDF. Solo SUGIERE los ramos del semestre: el estudiante confirma y
// edita.
//
// Mismo criterio que las otras universidades: fuera los casilleros que no
// nombran un curso (Formación Fundamental N, Optativo N, Electivo) y las
// prácticas sueltas (Práctica Profesional, Práctica 1 Laboral). Quedan las
// prácticas con nombre (Práctica Docente Inicial, Práctica Integrada 1,
// Pasantía Clínica 1), los talleres y seminarios de título, Inglés 1 a 4,
// Antropología Cristiana y Ética Cristiana. Un ramo repetido va solo la primera
// vez.
//
// Lo que NO es transcripción literal: los PDF escriben todo en MAYÚSCULAS; acá
// van con mayúscula inicial y artículos y preposiciones en minúscula.
//
// Fuentes, SHA-256 y lo pendiente: docs/mallas-pucv.md.
var MALLAS_PUCV_EXTRA={};

// ─── Escuela de Ingeniería Civil ─────────────────────────────────────────────
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL']={
  1:['Desafíos en Ingeniería Civil','Introducción a la Geometría','Introducción a la Física','Fundamentos de Matemáticas para Ingeniería','Comunicación Efectiva y Desarrollo Profesional e Integral'],
  2:['Programación Aplicada','Álgebra Lineal','Física para Ingeniería','Cálculo Diferencial e Integral','Antropología Cristiana'],
  3:['Mecánica Estática','Materiales de Ingeniería','Física General Termodinámica y Ondas','Cálculo en Varias Variables','Herramientas de Modelado y Topografía'],
  4:['Mecánica Dinámica','Fundamentos de Química','Física General Electromagnetismo','Ecuaciones Diferenciales','Procesos y Técnicas de Construcción'],
  5:['Probabilidad y Estadística','Mecánica de Sólidos','Mecánica de Fluidos','Economía','Inglés 1','Ética Cristiana'],
  6:['Geomecánica','Análisis Estructural','Hidráulica','Métodos Numéricos','Inglés 2'],
  7:['Mecánica de Suelos','Diseño en Acero','Hidrología','Preparación y Evaluación de Proyectos','Inglés 3'],
  8:['Diseño de Caminos','Hormigón Armado','Ingeniería Sísmica','Planificación y Control de Proyectos','Inglés 4'],
  9:['Mecánica de Suelos Aplicada','Ingeniería Sanitaria','Legislación Aplicada'],
  10:['Seminario de Ingeniería Civil 1','Proyecto Integrador','Comunicación, Liderazgo y Equipos'],
  11:['Seminario de Ingeniería Civil 2','Innovación y Emprendimiento'],
};

// Arquitectura · https://www.pucv.cl/pucv/site/docs/20150608/20150608153026/arquitectura_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-ARQUITECTURA']={
  1:['Taller 1 Ciclo del Oficio; Acceder a la Observación','Taller de Amereida 1','Cultura del Cuerpo 1','Geometría del Espacio','Antropología Cristiana'],
  2:['Taller 2 Ciclo del Oficio','Taller de Amereida 2','Cultura del Cuerpo 2','Lenguaje y Representación','Ética Cristiana'],
  3:['Taller 3 Ciclo del Oficio','Taller de Amereida 3','Cultura del Cuerpo 3','Medioambiente y Habitabilidad','Estructura 1'],
  4:['Taller 4 Ciclo del Oficio','Taller de Amereida 4','Cultura del Cuerpo 4','Lenguaje y Representación Arquitectónica 1'],
  5:['Taller 1 Ciclo Disciplinar','Taller de Amereida 5','Cultura del Cuerpo 5','Espacio Geométrico','Estructura 2'],
  6:['Taller 2 Ciclo Disciplinar','Taller de Amereida 6','Cultura del Cuerpo 6','Lenguaje y Representación Arquitectónica 2','Inglés 1'],
  7:['Taller 3 Ciclo Disciplinar','Taller de Amereida 7','Cultura del Cuerpo 7','Habitabilidad y Acondicionamiento','Estructura 3','Inglés 2'],
  8:['Taller 4 Ciclo Disciplinar','Lenguaje y Representación Arquitectónica 3','Inglés 3'],
  9:['Inglés 4'],
  10:['Titulación 1'],
  11:['Titulación 2'],
};

// Diseño · https://www.pucv.cl/pucv/site/docs/20150608/20150608161054/diseno_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-DISENO']={
  1:['Taller de Observación, Fundamento y Forma','Taller de Amereida 1','Cultura del Cuerpo 1','Geometría del Espacio','Antropología Cristiana'],
  2:['Taller del Oficio 1','Taller de Amereida 2','Cultura del Cuerpo 2','Ética Cristiana'],
  3:['Taller del Oficio 2','Taller de Amereida 3','Cultura del Cuerpo 3'],
  4:['Taller del Oficio 3','Taller de Amereida 4','Cultura del Cuerpo 4'],
  5:['Taller Disciplinar 1','Taller de Amereida 5','Cultura del Cuerpo 5','Espacio Geométrico','Inglés 1'],
  6:['Taller Disciplinar 2','Taller de Amereida 6','Cultura del Cuerpo 6','Inglés 2'],
  7:['Taller Disciplinar 3','Taller de Amereida 7','Cultura del Cuerpo 7','Inglés 3'],
  8:['Taller Disciplinar 4','Inglés 4'],
  9:['Taller de Titulación'],
  10:['Proyecto de Título'],
};

// Licenciatura en Arte · https://www.pucv.cl/pucv/site/docs/20150608/20150608163933/licenciatura_en_arte_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-ARTE']={
  1:['El Conocimiento del Arte 1','Historia de las Formas 1','Dibujo 1','Escultura 1','Pintura 1','Tecnologías de la Imagen 1','Lecturas de Poetas 1'],
  2:['El Conocimiento del Arte 2','Historia de las Formas 2','Dibujo 2','Escultura 2','Pintura 2','Tecnologías de la Imagen 2','Lecturas de Poetas 2'],
  3:['Fundamentos de la Modernidad Artística 1','Arte Latinoamericano','Grabado 1','Lenguajes Pictóricos 1','Taller de Escritura Creativa 1','Introducción a las Artes Mediales','Inglés 1'],
  4:['Fundamentos de la Modernidad Artística 2','Arte Chileno','Grabado 2','Lenguajes Pictóricos 2','Taller de Escritura Creativa 2','Herramientas Digitales','Inglés 2'],
  5:['Taller de Fotografía Digital 1','Taller de Artes Visuales 1','Taller de Video Creación 1','Seminario Temático 1','Seminario Temático 2','Antropología Cristiana','Inglés 3'],
  6:['Taller de Fotografía Digital 2','Taller de Artes Visuales 2','Taller de Video Creación 2','Seminario Temático 3','Seminario Temático 4','Ética Cristiana','Inglés 4'],
  7:['Seminario de Grado','Taller Especial 1'],
  8:['Taller de Grado','Taller Especial 2'],
};

// Bachillerato en Ciencias · https://www.pucv.cl/pucv/site/docs/20150609/20150609231856/bachillerato_en_ciencias_act.pdf
MALLAS_PUCV_EXTRA['PUCV-BACHILLERATO-EN-CIENCIAS']={
  1:['Introducción a la Ciencia','Taller de Ciencias','Matemáticas','Química General'],
  2:['Física General Mecánica','Introducción a la Estadística y las Probabilidades'],
};

// Pedagogía en Matemáticas · https://www.pucv.cl/pucv/site/docs/20150608/20150608174905/pedagogia_en_matematicas_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-MATEMATICAS']={
  1:['Cálculo 1','Álgebra','Geometría Analítica y Vectorial','Antropología Cristiana'],
  2:['Cálculo 2','Álgebra Lineal 1','Programación','Ética Cristiana'],
  3:['Cálculo 3','Teoría de Números','Métodos Numéricos y Ecuaciones Diferenciales','Estrategias Discursivas para Acceder al Conocimiento Disciplinar'],
  4:['Análisis Real','Estructuras Algebraicas 1','Práctica Docente Inicial','Taller de Aprendizaje y Desarrollo Adolescente','Educar en y para la Diversidad'],
  5:['Didáctica del Cálculo','Didáctica de los Sistemas Numéricos','Geometría Euclidiana Plana','Estadística 1'],
  6:['Didáctica de la Estadística','Geometría 3D y Geometría No Euclidiana','Práctica Comunitaria','Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Inglés 1'],
  7:['Didáctica de la Geometría','Estadística 2','Teoría y Planificación Curricular','Políticas Públicas Educativas y Gestión Escolar','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Inglés 2'],
  8:['Didáctica de la Probabilidad e Inferencia','Uso de Tecnologías para la Enseñanza y Aprendizaje de la Matemática','Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Inglés 3'],
  9:['Historia y Epistemología de la Matemática','Taller de Investigación en Didáctica de la Matemática','Identidad Profesional Docente','Trabajo de Título','Inglés 4'],
  10:['Práctica Docente Final'],
};

// Licenciatura en Matemáticas · https://www.pucv.cl/pucv/site/docs/20150709/20150709172149/licenciatura_en_matematicas_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-MATEMATICAS']={
  1:['Cálculo 1','Álgebra','Geometría Analítica y Vectorial','Antropología Cristiana'],
  2:['Cálculo 2','Álgebra Lineal 1','Programación','TIC y Quehacer Matemático','Ética Cristiana'],
  3:['Cálculo 3','Teoría de Números','Métodos Numéricos y Ecuaciones Diferenciales','Álgebra Lineal 2'],
  4:['Análisis Real','Estructuras Algebraicas 1','Cálculo 4','Probabilidades'],
  5:['Espacios Métricos','Métodos Numéricos','Estructuras Algebraicas 2','Inglés 1','Mecánica Clásica','Inferencia Estadística','Procesos Estocásticos Aplicados'],
  6:['Medida e Integración','Geometría Diferencial','Inglés 2','Física Moderna','Modelos Lineales','Series de Tiempo'],
  7:['Inglés 3'],
  8:['Trabajo de Tesis','Inglés 4'],
};

// Pedagogía en Física y Ciencias Naturales · https://www.pucv.cl/pucv/site/docs/20150609/20150609215532/pedagogia_en_fisica_y_ciencias_naturales_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-FISICA-Y-CIENCIAS-NATURALES']={
  1:['Introducción a la Educación Científica','Matemática 1','Biología 1','Química 1','Física 1','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Didáctica de las Ciencias','Matemática 2','Biología 2','Química 2','Física 2','Ética Cristiana'],
  3:['Habilidades Científicas','Matemática 3','Biología 3','Química 3','Física 3','Física Mecánica'],
  4:['Práctica Docente Inicial','Educar en y para la Diversidad','Taller de Aprendizaje y Desarrollo Adolescente','Elementos de Astronomía 1','Métodos Matemáticos de la Física 1','Inglés 1'],
  5:['Física Electromagnetismo','Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada en la Escuela y su Comunidad','Física Experimental 1','Métodos Matemáticos de la Física 2','Inglés 2','Historia de las Ciencias'],
  6:['Física Termodinámica','Epistemología de las Ciencias','Estadística Educativa','Teoría y Planificación Curricular','Inglés 3'],
  7:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Didáctica de la Física 1','Física Fluidos','Tecnología Educativa en Ciencias','Inglés 4'],
  8:['Física Ondas y Óptica','Ciencias Integradas','Didáctica de la Física 2','Física Experimental 2','Programación','Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar'],
  9:['Física Contemporánea','Investigación de la Práctica Educativa en Ciencias','Física Experimental 3','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Formulación Proyectos Científicos Escolares'],
  10:['Práctica Docente Final','Actividad de Titulación'],
};

// Licenciatura en Física · https://www.pucv.cl/pucv/site/docs/20150609/20150609221514/licenciatura_en_fisica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-FISICA']={
  1:['Cálculo 1','Álgebra','Introducción a la Física','Historia de la Física 1','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Cálculo 2','Álgebra Lineal y Ecuaciones Diferenciales','Física General Mecánica','Física Experimental Mecánica','Ética Cristiana'],
  3:['Cálculo 3','Ecuaciones Diferenciales','Física Experimental Termodinámica','Física General Termodinámica','Inglés 1'],
  4:['Cálculo 4','Programación','Mecánica','Física Experimental Electromagnetismo','Física General Electromagnetismo'],
  5:['Métodos Matemáticos de la Física','Mecánica Clásica','Física Experimental Ondas y Óptica','Ondas y Óptica','Inglés 2'],
  6:['Métodos Numéricos y Probabilidades','Física Moderna','Técnicas Experimentales','Inglés 3'],
  7:['Mecánica Cuántica 1','Electrodinámica','Inglés 4'],
  8:['Física Estadística','Mecánica Cuántica 2','Seminario Investigación'],
};

// Licenciatura en Física mención Astronomía · https://www.pucv.cl/pucv/site/docs/20150609/20150609221514/licenciatura_en_fisica___mencion_astronomia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-FISICA-MENCION-ASTRONOMIA']={
  1:['Cálculo 1','Álgebra','Introducción a la Física','Historia de la Física 1','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Cálculo 2','Álgebra Lineal y Ecuaciones Diferenciales','Física General Mecánica','Física Experimental Mecánica','Ética Cristiana'],
  3:['Cálculo 3','Ecuaciones Diferenciales','Física Experimental Termodinámica','Física General Termodinámica','Inglés 1'],
  4:['Cálculo 4','Programación','Mecánica','Física Experimental Electromagnetismo','Física General Electromagnetismo'],
  5:['Métodos Matemáticos de la Física','Mecánica Clásica','Física Experimental Ondas y Óptica','Ondas y Óptica','Introducción a la Astronomía','Inglés 2'],
  6:['Métodos Numéricos y Probabilidades','Física Moderna','Instrumentación Astronómica','Astronomía Estelar','Inglés 3'],
  7:['Mecánica Cuántica 1','Electrodinámica','Astronomía Galáctica','Inglés 4'],
  8:['Física Estadística','Seminario Investigación','Cosmología'],
};

// Pedagogía en Biología y Ciencias Naturales · https://www.pucv.cl/pucv/site/docs/20150608/20150608172458/pedagogia_en_biologia_y_ciencias_naturales_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-BIOLOGIA-Y-CIENCIAS-NATURALES']={
  1:['Biología 1','Física 1','Química 1','Matemática 1','Introducción a la Educación Científica','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Biología 2','Física 2','Química 2','Matemática 2','Didáctica de las Ciencias','Ética Cristiana'],
  3:['Biología 3','Física 3','Química 3','Matemática 3','Biología Celular y Molecular','Habilidades Científicas'],
  4:['Práctica Docente Inicial','Educar en y para la Diversidad','Taller de Aprendizaje y Desarrollo Adolescente','Biología Animal','Biología Vegetal','Inglés 1'],
  5:['Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada en la Escuela y su Comunidad','Historia de las Ciencias','Anatomía Humana y Salud','Genética','Inglés 2'],
  6:['Teoría y Planificación Curricular','Estadística Educativa','Epistemología de las Ciencias','Fisiología Humana y Salud','Neurobiología','Inglés 3'],
  7:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Tecnología Educativa en Ciencias','Didáctica de la Biología 1','Microbiología','Inglés 4'],
  8:['Políticas Públicas Educativas y Gestión Escolar','Ciencias Integradas','Ecología','Reproducción Desarrollo y Sexualidad','Biología Evolutiva','Inmunología'],
  9:['Identidad Profesional Docente','Formulación de Proyectos Científicos Escolares','Investigación de la Práctica Educativa en Ciencias','Unidad de Investigación','Didáctica de la Biología 2','Educación Ambiental y Cambio Climático','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar'],
  10:['Práctica Docente Final','Trabajo de Título'],
};

// Licenciatura en Biología · https://www.pucv.cl/pucv/site/docs/20150608/20150608173605/licenciatura_en_biologia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-BIOLOGIA']={
  1:['Principios de Biología: Desde las Moléculas a los Ecosistemas','Matemática 1: Álgebra y Geometría','Física 1: Mecánica','Química General','Antropología Cristiana','Estrategias Discursivas para Acceder al Conocimiento Disciplinar'],
  2:['Biología Celular','Diversidad de Plantas','Matemática 2: Principios de Cálculo','Física 2: Ondas y Electromagnetismo','Química Orgánica'],
  3:['Biología y Genética Molecular','Ecofisiología de Plantas','Diversidad Animal','Bioquímica','Ética Cristiana','Inglés 1'],
  4:['Microbiología','Ecología','Anatomía Comparada','Bioestadística','Inglés 2'],
  5:['Inmunología','Genética de Poblaciones y Evolución','Fisiología Comparada','Principios de Bioinformática','Inglés 3'],
  6:['Aplicaciones e Innovaciones Biológicas','Elaboración de Proyectos de Investigación','Biología del Desarrollo y Reproducción Animal','Métodos de Investigación en Biología','Inglés 4'],
  7:['Unidad de Investigación 1'],
  8:['Unidad de Investigación 2','Epistemología, Bioética y Comunicación de las Ciencias'],
};

// Pedagogía en Química y Ciencias Naturales · https://www.pucv.cl/pucv/site/docs/20150609/20150609223127/pedagogia_en_quimica_y_ciencias_naturales_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-QUIMICA-Y-CIENCIAS-NATURALES']={
  1:['Biología 1','Física 1','Química 1','Matemática 1','Introducción a la Educación Científica','Antropología Cristiana','Estrategias Discursivas para Acceder al Conocimiento Disciplinar'],
  2:['Biología 2','Física 2','Química 2','Matemática 2','Didáctica de las Ciencias','Ética Cristiana'],
  3:['Biología 3','Física 3','Química 3','Matemática 3','Habilidades Científicas'],
  4:['Educar en y para la Diversidad','Práctica Docente Inicial','Taller de Aprendizaje y Desarrollo Adolescente','Química Física 1','Didáctica de la Química 1','Inglés 1'],
  5:['Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada en la Escuela y su Comunidad','Historia de las Ciencias','Química Orgánica 1','Química Inorgánica','Inglés 2'],
  6:['Teoría y Planificación Curricular','Estadística Educativa','Epistemología de las Ciencias','Tecnología Educativa en Ciencias','Química Orgánica 2','Inglés 3'],
  7:['Evaluación del y para el Aprendizaje','Práctica Docente Intermedia','Química Física 2','Didáctica de la Química 2','Inglés 4'],
  8:['Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar','Ciencias Integradas','Química Analítica','Química de los Seres Vivos','Medio Ambiente y Sostenibilidad'],
  9:['Formulación de Proyectos Científicos Escolares','Investigación de la Práctica Educativa en Ciencias','Química y Ciudadanía','Diseño de Materiales Didácticos en Ciencias','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar'],
  10:['Práctica Docente Final','Trabajo de Título'],
};

// Bioquímica · https://www.pucv.cl/pucv/site/docs/20150609/20150609225712/bioquimica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-BIOQUIMICA']={
  1:['Química General 1','Bioquímica Celular','Precálculo','Antropología Cristiana'],
  2:['Química General 2','Taller de Bioquímica 1','Cálculo 1','Física 1','Ética Cristiana'],
  3:['Química Física','Química Orgánica 1','Biología de Procesos Celulares','Física 2','Inglés 1'],
  4:['Química Analítica General','Estructura de Macromoléculas','Química Orgánica 2','Inglés 2'],
  5:['Química Analítica Instrumental','Métodos de Caracterización de Macromoléculas','Cinética Bioenergética y Transporte','Genética Molecular','Inglés 3'],
  6:['Bioquímica Analítica Experimental','Microbiología','Taller de Bioquímica 2','Inglés 4'],
  7:['Biología Molecular Experimental','Metabolismo','Fisiología Celular','Estadística'],
  8:['Proyecto Experimental de Bioquímica','Bioinformática','Fisiología de Sistemas','Inmunología'],
  9:['Memoria de Título 1','Farmacología','Bioquímica Fisiológica y Patología'],
  10:['Memoria de Título 2','Bioquímica Clínica'],
};

// Química Industrial · https://www.pucv.cl/pucv/site/docs/20150609/20150609224530/quimica_industrial_act.pdf
MALLAS_PUCV_EXTRA['PUCV-QUIMICA-INDUSTRIAL']={
  1:['Precálculo','Química General 1','Taller Experimental','Taller de Química Industrial','Antropología Cristiana'],
  2:['Cálculo 1','Física 1','Química General 2','Ética Cristiana'],
  3:['Cálculo 2','Química Física 1','Química Orgánica 1','Prevención e Higiene Industrial'],
  4:['Física 2','Química Física 2','Química Orgánica 2','Química Inorgánica 1'],
  5:['Química Analítica General','Química Orgánica 3','Química Inorgánica 2','Taller de Práctica 1','Inglés 1'],
  6:['Estadística Aplicada','Química Analítica Instrumental','Gestión y Mejoramiento Continuo','Inglés 2'],
  7:['Introducción a la Química Cuántica','Medio Ambiente y Sustentabilidad Industrial','Taller de Práctica 2','Inglés 3'],
  8:['Métodos de Separación','Química de Materiales','Diseño y Evaluación de Proyectos','Inglés 4'],
  9:['Planificación de Proyecto de Título','Química Sustentable','Química Aplicada 1','Taller de Práctica 3'],
  10:['Proyecto de Título','Química Aplicada 2'],
};

// Química y Farmacia · https://www.pucv.cl/pucv/site/docs/20250819/20250819211350/quimica_y_farmacia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-QUIMICA-Y-FARMACIA']={
  1:['Química General 1','Estructura y Procesos Celulares','Precálculo','Introducción a la Química y Farmacia 1','Antropología Cristiana'],
  2:['Química General 2','Morfofisiología','Cálculo 1','Humanización de la Salud','Ética Cristiana'],
  3:['Química Física','Química Orgánica 1','Física 1'],
  4:['Química Analítica General','Química Orgánica 2','Bioquímica General','Física 2','Introducción a la Química y Farmacia 2'],
  5:['Química Analítica Instrumental','Microbiología','Fisiología de Sistemas','Farmacognosia','Inglés 1'],
  6:['Farmacoquímica 1','Farmacología','Biofarmacia y Farmacocinética','Práctica 1','Inglés 2'],
  7:['Bioestadística','Farmacoquímica 2','Farmacología 2','Tecnología Farmacéutica General','Inglés 3'],
  8:['Bioquímica Fisiológica y Patológica','Tecnología Farmacéutica y Cosmética','Economía','Inglés 4'],
  9:['Bioquímica Clínica','Seminario de Investigación','Salud Pública y Epidemiología','Gestión y Liderazgo','Legislación Farmacéutica'],
  10:['Toxicología','Farmacia Asistencial','Farmacia para la Comunidad','Farmacia Clínica','Práctica 2'],
  11:['Actividad de Finalización'],
};

// Tecnología Médica mención Bioanálisis Clínico · https://www.pucv.cl/pucv/site/docs/20150615/20150615183242/malla_bioanalisis_2025__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-TECNOLOGIA-MEDICA-MENCION-BIOANALISIS-CLINICO']={
  1:['Anatomía Humana','Biología Celular y Molecular','Bioseguridad','Fundamentos de Matemática','Introducción a la Tecnología Médica','Antropología Cristiana'],
  2:['Fisiología Humana','Fundamentos de Histología, Embriología y Genética','Química General y Orgánica','Física 1','Humanización de la Salud','Ciencia de Datos e Inteligencia Artificial en Salud','Ética Cristiana'],
  3:['Fisiopatología','Fundamentos de Microbiología, Parasitología e Inmunología','Bioquímica','Física 2','Habilidades Clínicas'],
  4:['Bioquímica Aplicada','Fundamentos de Diagnóstico Molecular','Farmacología','Métodos Analíticos e Instrumentación de Laboratorio Clínico','Iniciación Científica y Medicina Basada en Evidencia','Inglés 1'],
  5:['Bioquímica Clínica','Inmunología Clínica','Agentes Infecciosos de Importancia Clínica','Bioestadística y Estadística en Salud','Inglés 2'],
  6:['Hematología Básica','Diagnóstico Microbiológico','Diagnóstico Parasitológico','Salud Pública y Epidemiología','Inglés 3'],
  7:['Diagnóstico Hematológico','Inmunohematología','Pasantía Clínica 1','Metodología de la Investigación','Inglés 4'],
  8:['Aplicaciones en el Diagnóstico Molecular','Medicina Transfusional','Pasantía Clínica 2','Calidad y Gestión en Laboratorio Clínico y Servicios de Sangre','Investigación en Salud y Bioética','Gestión y Aseguramiento de la Calidad en Salud'],
  9:['Trabajo de Título'],
};

// Tecnología Médica mención Imagenología · https://www.pucv.cl/pucv/site/docs/20150615/20150615183242/malla_imagenologia_2025__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-TECNOLOGIA-MEDICA-MENCION-IMAGENOLOGIA']={
  1:['Anatomía Humana','Biología Celular y Molecular','Bioseguridad','Fundamentos de Matemática','Introducción a la Tecnología Médica','Antropología Cristiana'],
  2:['Fisiología Humana','Fundamentos de Histología, Embriología y Genética','Química General y Orgánica','Física 1','Humanización de la Salud','Ciencia de Datos e Inteligencia Artificial en Salud','Ética Cristiana'],
  3:['Fisiopatología','Fundamentos de Microbiología, Parasitología e Inmunología','Bioquímica','Física 2','Habilidades Clínicas'],
  4:['Anatomía por Imágenes','Protección Radiológica y Dosimetría','Farmacología','Aplicaciones Médicas de las Radiaciones 1','Iniciación Científica y Medicina Basada en Evidencia','Inglés 1'],
  5:['Métodos de Radiodiagnóstico 1','Radiobiología','Aplicaciones Médicas de las Radiaciones 2','Bioestadística y Estadística en Salud','Inglés 2'],
  6:['Métodos de Radiodiagnóstico 2','Ecografía General','Garantía y Control de Calidad en Radiodiagnóstico','Salud Pública y Epidemiología','Inglés 3'],
  7:['Tomografía Computada','Medicina Nuclear y Radiofarmacia','Imagenología Mamaria','Imagenología Clínica 1','Metodología de la Investigación','Inglés 4'],
  8:['Resonancia Magnética','Radioterapia','Procedimientos Endovasculares Guiados por Imagen','Imagenología Clínica 2','Investigación en Salud y Bioética','Gestión y Aseguramiento de la Calidad en Salud'],
  9:['Trabajo de Título'],
};

// Tecnología Médica mención Oftalmología · https://www.pucv.cl/pucv/site/docs/20150615/20150615183242/malla_oftalmologia_2025__2_.pdf
MALLAS_PUCV_EXTRA['PUCV-TECNOLOGIA-MEDICA-MENCION-OFTALMOLOGIA']={
  1:['Anatomía Humana','Biología Celular y Molecular','Bioseguridad','Fundamentos de Matemática','Introducción a la Tecnología Médica','Antropología Cristiana'],
  2:['Fisiología Humana','Fundamentos de Histología, Embriología y Genética','Química General y Orgánica','Física 1','Humanización de la Salud','Ciencia de Datos e Inteligencia Artificial en Salud','Ética Cristiana'],
  3:['Fisiopatología','Fundamentos de Microbiología, Parasitología e Inmunología','Bioquímica','Física 2','Habilidades Clínicas'],
  4:['Morfofisiología y Métodos de Exploración Ocular','Farmacología','Óptica Clínica','Iniciación Científica y Medicina Basada en Evidencia','Inglés 1'],
  5:['Semiología Ocular','Glaucoma','Optometría 1','Estrabismo 1','Bioestadística y Estadística en Salud','Inglés 2'],
  6:['Neuroftalmología y Técnicas Campimétricas','Exámenes Refractivos y Procedimientos de Apoyo 1','Optometría 2','Estrabismo 2','Salud Pública y Epidemiología','Inglés 3'],
  7:['Imagenología Ocular','Clínica Oftalmológica 1','Exámenes Refractivos y Procedimientos de Apoyo 2','Gestión de Unidades Oftalmológicas','Metodología de la Investigación','Inglés 4'],
  8:['Clínica Oftalmológica 2','Contactología','Rehabilitación Visual','Investigación en Salud y Bioética','Gestión y Aseguramiento de la Calidad en Salud'],
  9:['Trabajo de Título'],
};

// Kinesiología · https://www.pucv.cl/pucv/site/docs/20150608/20150608171004/kinesiologia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-KINESIOLOGIA']={
  1:['Biología General e Histología','Física','Anatomía Humana 1','Bioquímica','Introducción a la Kinesiología','Antropología Cristiana'],
  2:['Biología Celular','Biofísica','Anatomía Humana 2','Promoción y Autocuidado de la Salud'],
  3:['Traumatología y Ortopedia Adultos','Fisiología de Sistemas','Biomecánica 1','Neurofisiología','Salud Pública','Inglés 1'],
  4:['Traumatología y Ortopedia Infanto Juvenil','Fisiopatología 1','Biomecánica 2','Neuropsicología','Enfermería y Primeros Auxilios','Inglés 2'],
  5:['Metodología Evaluativa 1','Fisiopatología 2','Fisiología del Ejercicio','Neurología Clínica','Farmacología General','Bioestadística','Inglés 3'],
  6:['Metodología Evaluativa 2','Fisioterapia','Rehabilitación Músculo-esquelética 1','Neuro-rehabilitación Infanto-juvenil','Kinesiterapia Cardiorespiratoria 1','Inglés 4'],
  7:['Integración Clínica 1','Rehabilitación Músculo-esquelética','Neuro-rehabilitación Adulto','Kinesiterapia Cardiorespiratoria 2','Metodología de la Investigación'],
  8:['Integración Clínica 2','Gestión en Salud','Seminario','Ética Cristiana'],
};

// Agronomía especialización Fruticultura · https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_fruticultura_act.pdf
MALLAS_PUCV_EXTRA['PUCV-AGRONOMIA-ESPECIALIZACION-FRUTICULTURA']={
  1:['Introducción a la Agronomía','Morfología y Sistemática Vegetal','Seminario de Comunicación 1','Álgebra 1','Química General','Antropología Cristiana'],
  2:['Sistemas Productivos','Anatomía Vegetal','Seminario de Comunicación 2','Álgebra 2','Química Orgánica','Zoología','Ética Cristiana'],
  3:['Operaciones Agrícolas 1','Física General','Cálculo','Bioquímica','Ganadería General','Inglés 1'],
  4:['Edafología','Biología Celular','Introducción a la Economía Agropecuaria','Bioestadística','Fisiología Vegetal','Inglés 2'],
  5:['Operaciones Agrícolas 2','Microbiología','Economía Agraria','Ecología','Inglés 3'],
  6:['Nutrición Vegetal','Genética','Administración','Fundamentos de Postcosecha e Industrialización','Fisiología Especies Herbáceas','Fisiología Especies Leñosas','Inglés 4'],
  7:['Fitopatología','Dirección de Empresas','Manejo de Malezas','Conservación de Recursos Naturales Renovables','Entomología Agrícola'],
  8:['Formulación y Evaluación de Proyectos Agropecuarios','Fitomejoramiento','Desarrollo Rural','Fitotecnia','Diseño de Métodos de Riego'],
  9:['Frutales de Hoja Caduca 1','Frutales de Hoja Persistente 1','Viticultura','Taller de Título 1','Operaciones Agrícolas 3'],
  10:['Frutales de Hoja Caduca 2','Frutales de Hoja Persistente 2','Propagación de Frutales','Taller de Título 2'],
};

// Agronomía especialización Gestión Ambiental · https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_gestion_ambiental_act.pdf
MALLAS_PUCV_EXTRA['PUCV-AGRONOMIA-ESPECIALIZACION-GESTION-AMBIENTAL']={
  1:['Introducción a la Agronomía','Morfología y Sistemática Vegetal','Seminario de Comunicación 1','Álgebra 1','Química General','Antropología Cristiana'],
  2:['Sistemas Productivos','Anatomía Vegetal','Seminario de Comunicación 2','Álgebra 2','Química Orgánica','Zoología','Ética Cristiana'],
  3:['Operaciones Agrícolas 1','Física General','Cálculo','Bioquímica','Ganadería General','Inglés 1'],
  4:['Edafología','Biología Celular','Introducción a la Economía Agropecuaria','Bioestadística','Fisiología Vegetal','Inglés 2'],
  5:['Operaciones Agrícolas 2','Microbiología','Economía Agraria','Ecología','Inglés 3'],
  6:['Nutrición Vegetal','Genética','Administración','Fundamentos de Postcosecha e Industrialización','Fisiología Especies Herbáceas','Fisiología Especies Leñosas','Inglés 4'],
  7:['Fitopatología','Dirección de Empresas','Manejo de Malezas','Conservación de Recursos Naturales Renovables','Entomología Agrícola'],
  8:['Formulación y Evaluación de Proyectos Agropecuarios','Fitomejoramiento','Desarrollo Rural','Fitotecnia','Diseño de Métodos de Riego'],
  9:['Desarrollo Humano y Medio Ambiente','Agroecología y Ecosistemas Silvestres','Manejo de Cuencas','Taller de Título 1','Operaciones Agrícolas 3'],
  10:['Ordenamiento Territorial y Sistemas de Información Geográfica','Evaluación de Impacto Ambiental','Recuperación de Ecosistemas Degradados','Taller de Título 2'],
};

// Agronomía especialización Hortalizas y Flores · https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_hortalizas_y_flores_act.pdf
MALLAS_PUCV_EXTRA['PUCV-AGRONOMIA-ESPECIALIZACION-HORTALIZAS-Y-FLORES']={
  1:['Introducción a la Agronomía','Morfología y Sistemática Vegetal','Seminario de Comunicación 1','Álgebra 1','Química General','Antropología Cristiana'],
  2:['Sistemas Productivos','Anatomía Vegetal','Seminario de Comunicación 2','Álgebra 2','Química Orgánica','Zoología','Ética Cristiana'],
  3:['Operaciones Agrícolas 1','Física General','Cálculo','Bioquímica','Ganadería General','Inglés 1'],
  4:['Edafología','Biología Celular','Introducción a la Economía Agropecuaria','Bioestadística','Fisiología Vegetal','Inglés 2'],
  5:['Operaciones Agrícolas 2','Microbiología','Economía Agraria','Ecología','Inglés 3'],
  6:['Nutrición Vegetal','Genética','Administración','Fundamentos de Postcosecha e Industrialización','Fisiología Especies Herbáceas','Fisiología Especies Leñosas','Inglés 4'],
  7:['Fitopatología','Dirección de Empresas','Manejo de Malezas','Conservación de Recursos Naturales Renovables','Entomología Agrícola'],
  8:['Formulación y Evaluación de Proyectos Agropecuarios','Fitomejoramiento','Desarrollo Rural','Fitotecnia','Diseño de Métodos de Riego'],
  9:['Diseño de Invernaderos','Hortalizas de Invierno','Floricultura','Taller de Título 1','Operaciones Agrícolas 3'],
  10:['Cultivos Forzados','Hortalizas de Verano','Producción de Semillas','Taller de Título 2'],
};

// Agronomía especialización Viticultura y Enología · https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_viticultura_y_enologia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-AGRONOMIA-ESPECIALIZACION-VITICULTURA-Y-ENOLOGIA']={
  1:['Introducción a la Agronomía','Morfología y Sistemática Vegetal','Seminario de Comunicación 1','Álgebra 1','Química General','Antropología Cristiana'],
  2:['Sistemas Productivos','Anatomía Vegetal','Seminario de Comunicación 2','Álgebra 2','Química Orgánica','Zoología','Ética Cristiana'],
  3:['Operaciones Agrícolas 1','Física General','Cálculo','Bioquímica','Ganadería General','Inglés 1'],
  4:['Edafología','Biología Celular','Introducción a la Economía Agropecuaria','Bioestadística','Fisiología Vegetal','Inglés 2'],
  5:['Operaciones Agrícolas 2','Microbiología','Economía Agraria','Ecología','Inglés 3'],
  6:['Nutrición Vegetal','Genética','Administración','Fundamentos de Postcosecha e Industrialización','Fisiología Especies Herbáceas','Fisiología Especies Leñosas','Inglés 4'],
  7:['Fitopatología','Dirección de Empresas','Manejo de Malezas','Conservación de Recursos Naturales Renovables','Entomología Agrícola'],
  8:['Formulación y Evaluación de Proyectos Agropecuarios','Fitomejoramiento','Desarrollo Rural','Fitotecnia','Diseño de Métodos de Riego'],
  9:['Vitivinicultura 1','Vinificación','Química Enología','Taller de Título 1','Operaciones Agrícolas 3'],
  10:['Vitivinicultura 2','Análisis Sensorial de Vinos','Enotecnia','Taller de Título 2'],
};

// Geografía · https://www.pucv.cl/pucv/site/docs/20150610/20150610180920/geografia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-GEOGRAFIA']={
  1:['Sistemas de Información','Geografía Física','Geografía Oceánica y Litoral','Construcción del Pensamiento Geográfico','Geografía Humana','Métodos Cuantitativos en Geografía 1'],
  2:['Cartografía Convencional','Climatología 1','Geomorfología 1','Geografía de la Población','Geografía Económica','Métodos Cualitativos en Geografía 1'],
  3:['Sistemas de Información Geográfica 1','Climatología 2','Geomorfología 2','Geografía Regional','Métodos Cuantitativos en Geografía 2','Inglés 1','Antropología Cristiana'],
  4:['Teledetección','Hidrografía','Geografía Política','Geografía Social','Métodos Cualitativos en Geografía 2','Inglés 2','Ética Cristiana'],
  5:['Sistemas de Información Geográfica 2','Biogeografía','Geografía Urbana y Metropolitana','Práctica Inicial','Inglés 3'],
  6:['Sistemas de Información Geográfica 3','Sistemas Geográficos Físicos','Geografía Rural','Sistemas Geográficos Humanos','Inglés 4'],
  7:['Planificación y Gestión de Proyectos','Geografía Ambiental','Métodos Integrados Gobernanza'],
  8:['Sistemas de Información Geográfica 4','Evaluación de Recursos Territoriales','Taller 1: Trabajo Profesional','Seminario de Grado'],
  9:['Evaluación Ambiental','Taller 2: Trabajo Profesional'],
  10:['Taller 3 Trabajo Profesional','Trabajo de Titulación'],
};

// Oceanografía · https://www.pucv.cl/pucv/site/docs/20150610/20150610182037/oceanografia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-OCEANOGRAFIA']={
  1:['Células y el Origen de la Vida en los Océanos','Fundamentos de Física para Ciencias del Mar','Herramientas de Computación','Introducción a las Ciencias del Mar','Matemáticas Iniciales','Antropología Cristiana'],
  2:['Ecología y Evolución de Organismos y Poblaciones Marinas','Química General y Bioquímica','Fundamentos de Matemáticas','Sistema Tierra: Procesos Endógenos','Inglés 1'],
  3:['Ecología de Comunidades Marinas','Física General Mecánica','Cálculo Diferencial e Integral','Meteorología y Cambio Climático','Inglés 2'],
  4:['Métodos Estadísticos','Química Analítica','Álgebra Lineal','Instrumental para Ciencias del Mar','Inglés 3','Ética Cristiana'],
  5:['Metodología de la Investigación','Oceanografía Biológica','Oceanografía Química','Ondas y Oscilaciones en el Océano','Sistema Tierra: Procesos Exógenos','Inglés 4'],
  6:['Desarrollo Sostenible','Programación','Ciclos Biogeoquímicos','Dinámica de Fluidos en el Océano','Geología y Geofísica Marina','Percepción Remota y SIG'],
  7:['Contaminación Marina e Impacto Ambiental','Formulación de Proyectos de Investigación','Procesamiento y Análisis de Datos','Sistemas y Procesos en Columna de Agua'],
  8:['Manejo y Conservación de Zonas Costeras','Modelación Numérica y Estadística','Diseño y Ejecución de Campañas Oceanográficas','Hidrografía'],
  9:['Seminario de Titulación 1'],
  10:['Seminario de Titulación 2'],
};

// Biología Marina · https://www.pucv.cl/pucv/site/docs/20150610/20150610182037/biologia_marina_act.pdf
MALLAS_PUCV_EXTRA['PUCV-BIOLOGIA-MARINA']={
  1:['Células y el Origen de la Vida en los Océanos','Fundamentos de Física para Ciencias del Mar','Herramientas de Computación','Introducción a las Ciencias del Mar','Matemáticas Iniciales','Antropología Cristiana'],
  2:['Ecología y Evolución de Organismos y Poblaciones Marinas','Química General y Bioquímica','Fundamentos de Matemáticas','Sistema Tierra: Procesos Endógenos','Inglés 1'],
  3:['Ecología de Comunidades Marinas','Cálculo Diferencial e Integral','Meteorología y Cambio Climático','Física General Mecánica','Inglés 2'],
  4:['Álgebra Lineal','Instrumental para Ciencias del Mar','Métodos Estadísticos','Química Analítica','Inglés 3','Ética Cristiana'],
  5:['Metodología de la Investigación','Oceanografía Biológica','Bioquímica Avanzada','Microbiología Marina','Zoología de Invertebrados Marinos','Inglés 4'],
  6:['Desarrollo Sostenible','Manejo y Conservación de Zonas Costeras','Programación','Ficología Marina','Zoología de Vertebrados Marinos'],
  7:['Contaminación Marina e Impacto Ambiental','Formulación de Proyectos de Investigación','Bioestadística Avanzada','Biología Pesquera','Ecofisiología Marina'],
  8:['Gestión de Sistemas Socioecológicos Marinos','Producción Sostenible en Acuicultura','Genética y Biotecnología Marina','Innovación y Emprendimiento Social'],
  9:['Seminario de Titulación 1'],
  10:['Seminario de Titulación 2'],
};

// Contador Auditor · https://www.pucv.cl/pucv/site/docs/20150610/20150610184130/contador_auditor_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-CONTADOR-AUDITOR']={
  1:['Fundamentos del Sistema de Información Contable','Fundamentos de Economía','Legislación Empresarial','Introducción a las Matemáticas','Desarrollo Integral y Comunicación en las Organizaciones','Antropología Cristiana'],
  2:['Contabilidad para PYMES','Microeconomía','Fundamentos de Matemáticas','Modelos Administrativos y de Gestión en las Organizaciones','Inglés 1','Ética Cristiana'],
  3:['Contabilidad para Sociedades Cotizadas','Mercados Financieros','Teoría y Código Tributario','Modelos de Gestión Basados en Sistemas y Sostenibilidad','Alfabetización Digital','Inglés 2'],
  4:['Contabilidad de Instrumentos Financieros y Arrendamientos','Ingeniería Financiera Aplicada','Fundamentos de Economía Financiera y Finanzas Corporativas','Fundamentos de Estadística para Análisis de Datos Empresariales','Impuestos Indirectos','Inglés 3'],
  5:['Contabilidad para Grupos de Empresas','Fundamentos de Costos','Reporte de Práctica 1','Métodos Cuantitativos','Legislación Social','Metodología de la Investigación'],
  6:['Herramientas para el Control de Gestión','Organización Industrial y Teoría de la Firma','Administración de Capital de Trabajo y Presupuesto','Gestión de Personas y Comportamiento Organizacional','Análisis de Datos','Taller de Integración Profesional','Inglés 4'],
  7:['Evaluación y Respuesta al Riesgo en Auditoría de EEFF','Negocios Internacionales y Gestión de Cartera','Tributación Empresarial','Estrategias Organizacionales','Investigación Comercial y Marketing','Innovación Digital'],
  8:['Ejecución y Conclusiones de Auditoría','Modelos de Valoración y Análisis de Empresas','Tributación de las Personas','Control de Gestión','Análisis de Mercados','Ciberseguridad Empresarial','Ética Profesional'],
  9:['Auditoría de Sistemas','Evaluación de Proyectos y Estrategia Financiera','Taller Profesional Contabilidad, Tributación y Ética','Taller Profesional Contabilidad, Gestión y Ética','Taller Profesional Contabilidad, Finanzas y Ética','Reporte de Práctica 2'],
  10:['Seminario de Titulación'],
};

// Ingeniería Comercial · https://www.pucv.cl/pucv/site/docs/20150610/20150610184940/ingenieria_comercial_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-COMERCIAL']={
  1:['Administración de Empresas','Entorno Legal de los Negocios 1','Introducción a la Economía','Taller de Expresión Oral y Escrita 1','Taller Técnicas de Estudio 1','Matemáticas para Dirección de Empresas 1'],
  2:['Dirección de Empresas','Microeconomía 1','Taller Habilidades Sociales','Análisis Cuantitativo 1','Matemáticas para Dirección de Empresas 2'],
  3:['Matemáticas Financieras','Macroeconomía 1','Tecnologías 1','Análisis Cuantitativo 2','Antropología Cristiana','Inglés 1'],
  4:['Administración de Negocios','Contabilidad Financiera','Econometría','Tecnologías 2','Taller Expresión Oral y Escrita 2','Taller Pensamiento Crítico y Toma de Decisiones','Inglés 2'],
  5:['Gestión de Creatividad e Innovación','Contabilidad Administrativa','Microeconomía 2','Introducción a la Investigación de Operaciones','Introducción a la Investigación de Mercados','Metodología de Investigación en Organizaciones'],
  6:['Dirección de Personas 1','Finanzas 1','Macroeconomía 2','Producción y Operaciones 1','Marketing 1'],
  7:['Dirección de Personas 2','Finanzas 2','Economía Internacional','Producción y Operaciones 2','Marketing 2'],
  8:['Entorno Legal de los Negocios 2','Control de Gestión','Planeación y Creación de Negocios','Iniciativa Empresarial','Intrapreneurship','Ética Cristiana','Inglés 3'],
  9:['Taller de Negociación para Dirección de Empresas','Taller Expresión Oral y Escrita 3','Inglés 4'],
  10:['Alta Dirección','Taller de Titulación Simulación Empresarial','Taller de Empleabilidad Ingeniería Comercial'],
};

// Ingeniería en Administración de Negocios · https://www.pucv.cl/pucv/site/docs/20200922/20200922155442/ingenieria_en_administracion_de_negocios_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-EN-ADMINISTRACION-DE-NEGOCIOS']={
  1:['Administración General 1','Análisis Matemático en Administración 1','Comunicación Efectiva y Herramientas de Negociación','Habilidades Digitales','Herramientas en la Toma de Decisiones','Antropología Cristiana'],
  2:['Administración General 2','Análisis Matemático en Administración 2','Casos Empresariales 1','Compensaciones','Herramientas en Gestión de Ventas','Ética Cristiana'],
  3:['Análisis Cuantitativo en Negocios','Contabilidad','Elementos Legales en Administración de Negocios','Innovación','Formación Práctica: Inducción a las Organizaciones','Inglés 1'],
  4:['Administración de Áreas Funcionales','Costos y Presupuestos','Tecnologías de Información','Inglés 2'],
  5:['Innovación y Emprendimiento en Negocios','Micro Economía Aplicada','Operaciones en Administración de Negocios','Personas'],
  6:['Finanzas Corporativas','Macro Economía Aplicada','Marketing','Casos Empresariales 2'],
  7:['Formulación y Evaluación de Proyectos','Gestión de Calidad','Marketing Digital'],
  8:['Compliance','Ética Profesional en los Negocios','Simulación en Administración de Negocios','Formación Práctica: Desempeño Profesional'],
};

// Periodismo · https://www.pucv.cl/pucv/site/docs/20150610/20150610185743/periodismo_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PERIODISMO']={
  1:['Redacción General','Comunicación Digital','Actualidad y Ejercicio Profesional','Introducción al Periodismo','Teoría del Lenguaje','Antropología Cristiana'],
  2:['Redacción Periodística','Comunicación Interpersonal y Liderazgo Prosocial','Semiótica de la Imagen','Historia de Chile y Medios','Fundamentos de Economía','Ética Cristiana','Inglés 1'],
  3:['Taller de Escritura Periodística 1','Audiencias e Industrias de Medios','Comunicación 1','Introducción a la Investigación Social','Pensamiento Político Contemporáneo','Inglés 2'],
  4:['Taller de Escritura Periodística 2','Arquitectura de la Información','Radio','Comunicación 2','Periodismo y Globalización','Inglés 3'],
  5:['Taller de Escritura Periodística 3','Taller de Escritura Digital','Periodismo Audiovisual 1','Comunicación Estratégica 1','Comunicación Política','Inglés 4'],
  6:['Narrativa Visual','Comunicación en Redes Sociales','Periodismo Audiovisual 2','Comunicación Estratégica 2','Metodología de la Investigación de Medios'],
  7:['Visualización de Datos','Periodismo Transmedia','Marketing de la Comunicación','Proyectos y Emprendimientos Comunicacionales'],
  8:['Taller de Campo Profesional Multimedial','Taller de Campo Profesional Audiovisual','Taller de Campo Profesional en Comunicación Estratégica','Taller de Campo Profesional en Investigación','Ética y Legislación Periodística'],
  9:['Seminario de Título'],
};

// Trabajo Social · https://www.pucv.cl/pucv/site/docs/20150610/20150610190544/trabajo_social_act.pdf
MALLAS_PUCV_EXTRA['PUCV-TRABAJO-SOCIAL']={
  1:['Antropología Cultural','Fundamentos del Trabajo Social 1','Historia Social Contemporánea','Sociología General','Economía','Antropología Cristiana'],
  2:['Psicología General','Fundamentos del Trabajo Social 2','Geografía General','Estadística 1','Introducción al Pensamiento Filosófico','Inglés 1'],
  3:['Psicología Social','Análisis de Instituciones Culturales','Epistemología y Trabajo Social','Estadística 2','Sociología del Desarrollo','Desarrollo Económico','Ética Cristiana'],
  4:['Enfoques Teóricos y Estrategias de Intervención Social 1','Métodos y Técnicas de Investigación Cualitativa','Métodos y Técnicas de Investigación Cuantitativa','Modernidad y Problemas Sociales','Teoría Política','Inglés 2'],
  5:['Práctica Integrada 1','Métodos de Análisis Cualitativo en Investigación Social','Métodos de Análisis Cuantitativo en Investigación Social','Planificación Social y Políticas Públicas','Derecho de Familia'],
  6:['Salud Mental','Práctica Integrada 2','Enfoques Teóricos y Estrategias de Intervención Social 2','Ética','Inglés 3'],
  7:['Práctica Integrada 3','Derecho del Trabajo','Teorías Administrativas','Gestión y Evaluación de Proyectos Sociales','Inglés 4'],
  8:['Práctica Integrada 4','Seguridad Social','Comportamiento Humano en el Trabajo','Análisis de Políticas Sociales','Ética del Trabajo Social'],
  9:['Taller de Tesis 1','Tesis 1'],
  10:['Taller de Tesis 2','Tesis 2'],
};

// Derecho · https://www.pucv.cl/pucv/site/docs/20150610/20150610191112/derecho_act.pdf
MALLAS_PUCV_EXTRA['PUCV-DERECHO']={
  1:['Historia del Pensamiento Político y Teoría del Estado','Fuentes, Proceso y Bienes en el Derecho Romano','Historia del Derecho Antiguo y Medieval','Fundamentos de Filosofía Práctica','Introducción al Estudio del Derecho Positivo Chileno','Taller de Memoria 1','Inglés 1','Antropología Cristiana'],
  2:['Teoría de la Constitución e Historia Política y Constitucional de Chile','Familia y Patrimonio en el Derecho Romano','Historia del Derecho Moderno y Contemporáneo','Teoría de la Normatividad','Judicatura','Inglés 2','Ética Cristiana'],
  3:['Derecho Constitucional Orgánico','Derecho Internacional Público','Estrategias de Producción del Discurso Oral','Negocio Jurídico','Tutela Judicial Efectiva y Debido Proceso','Taller de Memoria 2','Inglés 3'],
  4:['Derechos Fundamentales','Teoría del Delito','Bienes','Disposiciones Comunes a Todo Procedimiento','Inglés 4'],
  5:['Bases del Derecho Administrativo','Derecho Individual del Trabajo','Derecho y Orden Económico','Responsabilidad Penal','Obligaciones y Contratos','Juicio Declarativo y Prueba','Taller de Memoria 3'],
  6:['Actuación de la Administración del Estado','Derecho Colectivo del Trabajo','Regulación Económica y Derecho de la Libre Competencia','Delito Contra Intereses Individuales','Responsabilidad Civil','Recursos Procesales','Enseñanza Clínica del Derecho: Negociación y Formas Autocompositivas de Resolución de Conflictos'],
  7:['Control y Responsabilidad de la Administración del Estado','Introducción al Derecho Comercial y Organización Jurídica de la Empresa','Derecho de los Mercados Financieros','Contratos en Particular','Ejecución y Tutela Cautelar','Taller de Memoria 4'],
  8:['Derecho Tributario','Sociedades de Capital','Teoría del Ordenamiento Jurídico','Familia','Enseñanza Clínica: Litigación Oral','Derecho Procesal Penal'],
  9:['Enseñanza Clínica: Pasantía Profesional','Derecho Concursal y de Seguros','Ética Profesional','Filosofía del Derecho y Teorías de la Justicia','Sucesiones','Memoria'],
};

// Bachiller Canónico en Teología · https://www.pucv.cl/pucv/site/docs/20150612/20150612171924/bachillerato_canonico_en_teologia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-BACHILLER-CANONICO-EN-TEOLOGIA']={
  1:['Historia de la Filosofía Antigua y Medieval','Lógica','Antropología Filosófica','Introducción a la Filosofía','Latín 1','Iniciación a la Metodología de la Investigación','Introducción a la Teología'],
  2:['Historia de la Filosofía Moderna y Contemporánea','Filosofía del Conocimiento','Ética','Arqueología','Latín 2','Hebreo 1'],
  3:['Filosofía de la Naturaleza','Metafísica','Historia de las Religiones','Introducción a la Biblia','Griego 1','Hebreo 2','Inglés 1'],
  4:['Filosofía Política','Filosofía de la Religión','Historia y Filosofía de la Ciencia','Pentateuco','Griego 2','Fundamentos de las Ciencias Sociales','Inglés 2'],
  5:['Salmos y Sapienciales','Teología Fundamental','Profetas','Exégesis','Historia de la Iglesia Antigua y Medieval','Patrología','Inglés 3'],
  6:['Sinópticos y Hechos','Antropología Teológica','Liturgia','Creación','Historia de la Iglesia Moderna y Contemporánea','Introducción al Derecho Canónico','Inglés 4'],
  7:['San Juan','Eclesiología','Teología de los Sacramentos 1','Trinidad y Cristología 1','Introducción a la Teología Práctica','Teología Moral','Teología Natural'],
  8:['San Pablo','Teología Espiritual','Teología de los Sacramentos 2','Trinidad y Cristología 2','Teología Práctica Fundamental','Doctrina Social de la Iglesia','Derecho del Pueblo de Dios'],
  9:['Apocalipsis','Sacramento del Matrimonio y Derecho Matrimonial','Sacramento del Orden','Escatología','Teología Práctica Especial','Bioética','Temas Selectos del Magisterio Latinoamericano'],
  10:['Síntesis Teológica'],
};

// Licenciatura en Ciencias Religiosas y Estudios Pastorales · https://www.pucv.cl/pucv/site/docs/20150612/20150612173351/licenciatura_en_ciencias_religiosas_y_estudios_pastorales_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-CIENCIAS-RELIGIOSAS-Y-ESTUDIOS-PASTORALES']={
  1:['Introducción a la Biblia','Introducción a las Ciencias de la Religión','Historia de la Filosofía Antigua y Medieval','Iniciación a la Metodología de la Investigación','Taller de Lectura y Escritura Académicas'],
  2:['Antiguo Testamento 1','Ética','Historia de la Filosofía Moderna y Contemporánea','Sociología de la Religión','Inglés 1'],
  3:['Antiguo Testamento 2','Historia de la Iglesia Antigua y Medieval','Teología Fundamental','Teología Natural','Historia de las Religiones','Inglés 2'],
  4:['Nuevo Testamento 1','Historia de la Iglesia Moderna y Contemporánea','Liturgia','Trinidad y Cristología','Filosofía de la Religión','Inglés 3'],
  5:['Nuevo Testamento 2','Teología Moral','Teología de los Sacramentos 1','Eclesiología','Espiritualidad','Introducción a la Teología Práctica','Inglés 4'],
  6:['Introducción al Derecho Canónico','Teología de los Sacramentos 2','Fenomenología de la Religión','Antropología Teológica','Creación','Teología Práctica Fundamental'],
  7:['Catequética Fundamental','Valores y Ciudadanía','Temas Selectos del Magisterio Latinoamericano','Taller de Celebraciones Litúrgicas','Bioética','Escatología'],
  8:['Taller de Educación Religiosa Escolar','Pastoral y Catequesis en la Escuela','Ecumenismo y Diálogo Interreligioso','Doctrina Social de la Iglesia','Psicología de la Religión','Taller de Animación Bíblica de la Pastoral','Religión en el Espacio Público'],
};

// Educación Parvularia · https://www.pucv.cl/pucv/site/docs/20150610/20150610210524/educacion_parvularia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-EDUCACION-PARVULARIA']={
  1:['Introducción a la Educación Parvularia','Desarrollo Infantil y Neurociencias','Creatividad y Sensibilidad Estética del Educador de Párvulos','Juego en Educación Parvularia','Taller de Integración Curricular 1: Saber Profesional de la Educadora de Párvulos','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Perspectivas Críticas sobre Infancia','Ambientes Saludables en Educación Parvularia','Fundamentos de la Psicología del Aprendizaje y Desarrollo en Educación Parvularia','Bases y Desarrollo de la Formación Social y Personal en Educación Parvularia','Currículum en Educación Parvularia','Taller de Integración Curricular 2: Construcción Sociales sobre Infancia','Inglés 1'],
  3:['Taller de la Psicología del Desarrollo y Aprendizaje en Niñez de 0 a 3 Años','Bases y Desarrollo de la Corporalidad y la Motricidad en el Párvulo','Bases y Desarrollo de los Lenguajes Artísticos en Educación Parvularia','Educación Parvularia y Familia','Didáctica del Desarrollo Personal y Social en Educación Parvularia','Taller de Integración Curricular 3: Ambientes para el Aprendizaje','Ética Cristiana'],
  4:['Taller de la Psicología del Desarrollo y Aprendizaje en Niñez de 3 a 6 Años','Educar en y para la Diversidad','Simbolización en el Párvulo','Didáctica de Lenguajes Artísticos Integrados','Educación de la Motricidad en el Párvulo','Práctica Docente Inicial','Inglés 2'],
  5:['Fundamentos Filosóficos y Sociales de la Educación','Adquisición y Desarrollo de la Lengua','Construcción Comunidades en Educación Parvularia','Psicología Social Aplicada a la Escuela y la Comunidad','Taller de Integración Curricular 4: Currículum Cultural','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar'],
  6:['Desarrollo del Pensamiento Matemático','Teoría y Planificación Curricular','Didáctica en Educación Parvularia de 0 a 3 Años','Didáctica del Lenguaje Verbal','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Taller de Integración Curricular 5: Desarrollo, Enseñanza y Aprendizaje','Inglés 3'],
  7:['Construcción del Conocimiento de las Ciencias Naturales en Educación Parvularia','Construcción del Conocimiento de las Ciencias Sociales en Educación Parvularia','Evaluación del y para el Aprendizaje','Didáctica en Educación Parvularia de 3 a 6 Años','Didáctica Iniciación Matemática','Práctica Docente Intermedia'],
  8:['Identidad Profesional Docente','Investigación Educativa y Pedagógica','Didáctica de Iniciación a las Ciencias de la Naturaleza','Didáctica de Iniciación a las Ciencias Sociales','Contextos Lúdicos en Educación Parvularia','Políticas Públicas y Educativas y Gestión Escolar','Taller de Integración Curricular 6: Transiciones Educativas desde la Lúdica','Inglés 4'],
  9:['Trabajo Titulación','Práctica Docente Final 1'],
  10:['Práctica Docente Final 2'],
};

// Pedagogía en Educación Básica mención Ciencias Naturales · https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_ciencias_naturales_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-CIENCIAS-NATURALES']={
  1:['Experiencia Pedagógica Integrada 1: Saber Pedagógico del Profesor de Educación Básica y de la Cultura Escolar','Construcción del Conocimiento Matemático','Construcción del Conocimiento Científico','Construcción del Conocimiento Histórico, Geográfico y de las Ciencias Sociales','Construcción del Conocimiento Lingüístico','Psicología de la Niñez y de la Adolescencia','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Neurociencias y Educación','Experiencia Pedagógica Integrada 2: Juego y Aprendizaje en la Educación Básica','Construcción del Pensamiento Infantil: Matematización Inicial 1','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 1','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 1','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 1','Experiencia Pedagógica Integrada 3: Jefatura de Curso y Vinculación con la Familia'],
  3:['Educar en y para la Diversidad','Taller de Psicología del Aprendizaje','Construcción del Pensamiento Infantil: Matematización Inicial 2','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 2','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 2','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 2','Práctica Docente Inicial','Inglés 1'],
  4:['Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Construcción del Pensamiento Infantil: Espacialidad y Medición','Construcción del Pensamiento Infantil: Indagación Científica 1','Construcción del Pensamiento Infantil: Habilidades Geográficas Iniciales','Construcción del Pensamiento Infantil: Literacidad Inicial 1','Experiencia Pedagógica Integrada 4: Integración Curricular','Experiencia Pedagógica Integrada 5: Conocimiento e Inserción a la Realidad Escolar en Matemática Inicial'],
  5:['Construcción del Pensamiento Infantil: Numeracidad y Organización de Datos','Construcción del Pensamiento Infantil: Indagación Científica 2','Construcción del Pensamiento Infantil: Competencias Ciudadanas','Construcción del Pensamiento Infantil: Literacidad Inicial 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Experiencia Pedagógica Integrada 6: Conocimiento e Inserción a la Realidad Escolar en Literacidad Inicial','Inglés 2'],
  6:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Construcción del Conocimiento Matemático: Álgebra','Construcción de Conocimiento Científico Infantil: Física, Química y Biología','Construcción del Conocimiento Histórico: Historia Universal e Historia de Chile','Construcción del Conocimiento Literario: Literatura Infantil y Juvenil'],
  7:['Principios de la Química','Física: La Naturaleza de las Cosas','Construcción del Pensamiento Infantil: Lenguajes Artísticos Integrados','Experiencias Pedagógica Integrada 7: Convivencia Escolar y Aprendizaje Socioemocional','Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar','Inglés 3'],
  8:['Organismos y Ambiente','Didáctica de las Ciencias Naturales para la Integración Curricular en Educación Básica','Experiencia Pedagógica Integrada 8: Innovación y Tecnologías Emergentes para el Diseño de Experiencias de Aprendizaje y Desarrollo de Habilidades','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Ética Cristiana','Inglés 4'],
  9:['Experiencia Pedagógica en Mención Ciencias Naturales','Trabajo de Titulación','Investigación Educativa y Pedagógica'],
  10:['Práctica Docente Final'],
};

// Pedagogía en Educación Básica mención Historia y Ciencias Sociales · https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_historia_y_cs_sociales_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-HISTORIA-Y-CIENCIAS-SOCIALES']={
  1:['Experiencia Pedagógica Integrada 1: Saber Pedagógico del Profesor de Educación Básica y de la Cultura Escolar','Construcción del Conocimiento Matemático','Construcción del Conocimiento Científico','Construcción del Conocimiento Histórico, Geográfico y de las Ciencias Sociales','Construcción del Conocimiento Lingüístico','Psicología de la Niñez y de la Adolescencia','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Neurociencias y Educación','Experiencia Pedagógica Integrada 2: Juego y Aprendizaje en la Educación Básica','Construcción del Pensamiento Infantil: Matematización Inicial 1','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 1','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 1','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 1','Experiencia Pedagógica Integrada 3: Jefatura de Curso y Vinculación con la Familia'],
  3:['Educar en y para la Diversidad','Taller de Psicología del Aprendizaje','Construcción del Pensamiento Infantil: Matematización Inicial 2','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 2','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 2','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 2','Práctica Docente Inicial','Inglés 1'],
  4:['Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Construcción del Pensamiento Infantil: Espacialidad y Medición','Construcción del Pensamiento Infantil: Indagación Científica 1','Construcción del Pensamiento Infantil: Habilidades Geográficas Iniciales','Construcción del Pensamiento Infantil: Literacidad Inicial 1','Experiencia Pedagógica Integrada 4: Integración Curricular','Experiencia Pedagógica Integrada 5: Conocimiento e Inserción a la Realidad Escolar en Matemática Inicial'],
  5:['Construcción del Pensamiento Infantil: Numeracidad y Organización de Datos','Construcción del Pensamiento Infantil: Indagación Científica 2','Construcción del Pensamiento Infantil: Competencias Ciudadanas','Construcción del Pensamiento Infantil: Literacidad Inicial 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Experiencia Pedagógica Integrada 6: Conocimiento e Inserción a la Realidad Escolar en Literacidad Inicial','Inglés 2'],
  6:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Construcción del Conocimiento Matemático: Álgebra','Construcción de Conocimiento Científico Infantil: Física, Química y Biología','Construcción del Conocimiento Histórico: Historia Universal e Historia de Chile','Construcción del Conocimiento Literario: Literatura Infantil y Juvenil'],
  7:['Historia de Chile Siglos XIX - XXI','Geografía de Chile y del Mundo y su Aprendizaje y Enseñanza','Construcción del Pensamiento Infantil: Lenguajes Artísticos Integrados','Experiencias Pedagógica Integrada 7: Convivencia Escolar y Aprendizaje Socioemocional','Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar','Inglés 3'],
  8:['Formación Ciudadana y Económica','Didáctica de las Ciencias Sociales para la Integración Curricular en Educación Básica','Experiencia Pedagógica Integrada 8: Innovación y Tecnologías Emergentes para el Diseño de Experiencias de Aprendizaje y Desarrollo de Habilidades','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Ética Cristiana','Inglés 4'],
  9:['Experiencia Pedagógica en Mención Historia y Ciencias Sociales','Trabajo de Titulación','Investigación Educativa y Pedagógica'],
  10:['Práctica Docente Final'],
};

// Pedagogía en Educación Básica mención Lenguaje y Comunicación · https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_lenguaje_y_comunicacion_act_1.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-LENGUAJE-Y-COMUNICACION']={
  1:['Experiencia Pedagógica Integrada 1: Saber Pedagógico del Profesor de Educación Básica y de la Cultura Escolar','Construcción del Conocimiento Matemático','Construcción del Conocimiento Científico','Construcción del Conocimiento Histórico, Geográfico y de las Ciencias Sociales','Construcción del Conocimiento Lingüístico','Psicología de la Niñez y de la Adolescencia','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Neurociencias y Educación','Experiencia Pedagógica Integrada 2: Juego y Aprendizaje en la Educación Básica','Construcción del Pensamiento Infantil: Matematización Inicial 1','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 1','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 1','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 1','Experiencia Pedagógica Integrada 3: Jefatura de Curso y Vinculación con la Familia'],
  3:['Educar en y para la Diversidad','Taller de Psicología del Aprendizaje','Construcción del Pensamiento Infantil: Matematización Inicial 2','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 2','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 2','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 2','Práctica Docente Inicial','Inglés 1'],
  4:['Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Construcción del Pensamiento Infantil: Espacialidad y Medición','Construcción del Pensamiento Infantil: Indagación Científica 1','Construcción del Pensamiento Infantil: Habilidades Geográficas Iniciales','Construcción del Pensamiento Infantil: Literacidad Inicial 1','Experiencia Pedagógica Integrada 4: Integración Curricular','Experiencia Pedagógica Integrada 5: Conocimiento e Inserción a la Realidad Escolar en Matemática Inicial'],
  5:['Construcción del Pensamiento Infantil: Numeracidad y Organización de Datos','Construcción del Pensamiento Infantil: Indagación Científica 2','Construcción del Pensamiento Infantil: Competencias Ciudadanas','Construcción del Pensamiento Infantil: Literacidad Inicial 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Experiencia Pedagógica Integrada 6: Conocimiento e Inserción a la Realidad Escolar en Literacidad Inicial','Inglés 2'],
  6:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Construcción del Conocimiento Matemático: Álgebra','Construcción de Conocimiento Científico Infantil: Física, Química y Biología','Construcción del Conocimiento Histórico: Historia Universal e Historia de Chile','Construcción del Conocimiento Literario: Literatura Infantil y Juvenil'],
  7:['Didáctica de la Escritura Creativa','Estrategias para el Análisis Textual','Construcción del Pensamiento Infantil: Lenguajes Artísticos Integrados','Experiencias Pedagógica Integrada 7: Convivencia Escolar y Aprendizaje Socioemocional','Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar','Inglés 3'],
  8:['Evaluación del y para el Aprendizaje de la Lectura, Escritura y Oralidad Infantil','Didáctica del Lenguaje para la Integración Curricular en Educación Básica','Experiencia Pedagógica Integrada 8: Innovación y Tecnologías Emergentes para el Diseño de Experiencias de Aprendizaje y Desarrollo de Habilidades','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Ética Cristiana','Inglés 4'],
  9:['Experiencia Pedagógica en Mención Lenguaje y Comunicación','Trabajo de Titulación','Investigación Educativa y Pedagógica'],
  10:['Práctica Docente Final'],
};

// Pedagogía en Educación Básica mención Matemáticas · https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_matematicas_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-MATEMATICAS']={
  1:['Experiencia Pedagógica Integrada 1: Saber Pedagógico del Profesor de Educación Básica y de la Cultura Escolar','Construcción del Conocimiento Matemático','Construcción del Conocimiento Científico','Construcción del Conocimiento Histórico, Geográfico y de las Ciencias Sociales','Construcción del Conocimiento Lingüístico','Psicología de la Niñez y de la Adolescencia','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Neurociencias y Educación','Experiencia Pedagógica Integrada 2: Juego y Aprendizaje en la Educación Básica','Construcción del Pensamiento Infantil: Matematización Inicial 1','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 1','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 1','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 1','Experiencia Pedagógica Integrada 3: Jefatura de Curso y Vinculación con la Familia'],
  3:['Educar en y para la Diversidad','Taller de Psicología del Aprendizaje','Construcción del Pensamiento Infantil: Matematización Inicial 2','Construcción del Pensamiento Infantil: Habilidades Científicas Iniciales 2','Construcción del Pensamiento Infantil: Habilidades Históricas Iniciales 2','Construcción del Pensamiento Infantil: Comprensión y Producción de Textos 2','Práctica Docente Inicial','Inglés 1'],
  4:['Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Construcción del Pensamiento Infantil: Espacialidad y Medición','Construcción del Pensamiento Infantil: Indagación Científica 1','Construcción del Pensamiento Infantil: Habilidades Geográficas Iniciales','Construcción del Pensamiento Infantil: Literacidad Inicial 1','Experiencia Pedagógica Integrada 4: Integración Curricular','Experiencia Pedagógica Integrada 5: Conocimiento e Inserción a la Realidad Escolar en Matemática Inicial'],
  5:['Construcción del Pensamiento Infantil: Numeracidad y Organización de Datos','Construcción del Pensamiento Infantil: Indagación Científica 2','Construcción del Pensamiento Infantil: Competencias Ciudadanas','Construcción del Pensamiento Infantil: Literacidad Inicial 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Experiencia Pedagógica Integrada 6: Conocimiento e Inserción a la Realidad Escolar en Literacidad Inicial','Inglés 2'],
  6:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Construcción del Conocimiento Matemático: Álgebra','Construcción de Conocimiento Científico Infantil: Física, Química y Biología','Construcción del Conocimiento Histórico: Historia Universal e Historia de Chile','Construcción del Conocimiento Literario: Literatura Infantil y Juvenil'],
  7:['Desarrollo y Análisis de Clases de Matemáticas Educación Básica','Álgebra y Funciones','Construcción del Pensamiento Infantil: Lenguajes Artísticos Integrados','Experiencias Pedagógica Integrada 7: Convivencia Escolar y Aprendizaje Socioemocional','Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar','Inglés 3'],
  8:['Evaluación de Habilidades Matemáticas','Didáctica de las Matemáticas para la Integración Curricular en Educación Básica','Experiencia Pedagógica Integrada 8: Innovación y Tecnologías Emergentes para el Diseño de Experiencias de Aprendizaje y Desarrollo de Habilidades','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Ética Cristiana','Inglés 4'],
  9:['Experiencia Pedagógica en Mención Matemáticas','Trabajo de Titulación','Investigación Educativa y Pedagógica'],
  10:['Práctica Docente Final'],
};

// Pedagogía en Educación Especial mención Dificultades del Aprendizaje · https://www.pucv.cl/pucv/site/docs/20150610/20150610191901/pedagogia_en_educacion_especial___m_dificultades_del_aprendizaje_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-ESPECIAL-MENCION-DIFICULTADES-DEL-APRENDIZAJE']={
  1:['Paradigmas y Políticas en Educación Especial','Desarrollo Neurobiológico','Ámbitos, Saberes e Intereses de la Educación Especial','Vivencia Vocacional y Profesional en Educación Especial','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Taller de Psicología del Aprendizaje','Antropología Cristiana'],
  2:['Diversidad y Necesidades de Apoyo','Neurociencias y Aprendizaje en Educación Especial','Vivencia de la Educación Especial en Contextos Educativos','Aprendices en Contextos Familiares y Educativos','Psicología de la Niñez y Adolescencia','Inglés 1'],
  3:['Vivencia de la Educación Especial en Contextos de Aulas','Bases del Aprendizaje y Desarrollo Cognitivo en Educación Especial','Desarrollo Profesional en Educación Especial 1','Evaluación y Apoyos a la Comunicación y el Lenguaje en Educación Especial','Evaluación y Apoyos de los Lenguajes Artísticos','Inglés 2'],
  4:['Mediación en Educación Especial 1','Bases Psicopedagógicas y Mediación para Personas con Necesidades de Apoyo Derivadas de Discapacidad Intelectual o Dificultades del Aprendizaje','Práctica Docente Inicial','Taller de Aprendizaje y Desarrollo Adolescente','Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada a la Escuela y su Comunidad'],
  5:['Evaluación y Apoyos al Pensamiento Matemático y Científico (CN - CS)','Diversidad y Necesidades de Apoyo Psicoeducativo','Mediación en Educación Especial 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y Desarrollo Profesional Docente','Inglés 3'],
  6:['Evaluación e Intervención en Dificultades de Aprendizaje: Lectura y Escritura','Evaluación e Intervención en Dificultades de Aprendizaje: Cálculo, Lenguaje y Pensamiento Matemático','Evaluación e Intervención en Dificultades de Aprendizaje: Funciones Ejecutivas, Atención y Memoria','Mediación en Educación Especial 3: Dificultades de Aprendizaje','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar'],
  7:['Desarrollo de Habilidades Académicas en Jóvenes y Adultos con Necesidades de Apoyo Derivadas de Dificultades de Aprendizaje','Práctica Docente Intermedia','Familia, Escuela y Comunidad en Educación Especial','Evaluación en y para el Aprendizaje','Psicología del Adulto','Inglés 4'],
  8:['Desarrollo Profesional en Educación Especial 2','Mediación en Educación Especial 4: Socio Educativa','Políticas Públicas, Educativas y Gestión Escolar','Identidad Profesional Docente','Perfiles Excepcionales'],
  9:['Trabajo de Titulación','Investigación Educativa y Pedagógica','Desarrollo Profesional en Educación Especial 3','Educación Especial en la Sociedad','Ética Cristiana'],
  10:['Práctica Docente Final'],
};

// Pedagogía en Educación Especial mención Discapacidad Intelectual · https://www.pucv.cl/pucv/site/docs/20150610/20150610191901/pedagogia_en_educacion_especial___m_discapacidad_intelectual_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-ESPECIAL-MENCION-DISCAPACIDAD-INTELECTUAL']={
  1:['Paradigmas y Políticas en Educación Especial','Desarrollo Neurobiológico','Ámbitos, Saberes e Intereses de la Educación Especial','Vivencia Vocacional y Profesional en Educación Especial','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Taller de Psicología del Aprendizaje','Antropología Cristiana'],
  2:['Diversidad y Necesidades de Apoyo','Neurociencias y Aprendizaje en Educación Especial','Vivencia de la Educación Especial en Contextos Educativos','Aprendices en Contextos Familiares y Educativos','Psicología de la Niñez y Adolescencia','Inglés 1'],
  3:['Vivencia de la Educación Especial en Contextos de Aulas','Bases del Aprendizaje y Desarrollo Cognitivo en Educación Especial','Desarrollo Profesional en Educación Especial 1','Evaluación y Apoyos a la Comunicación y el Lenguaje en Educación Especial','Evaluación y Apoyos de los Lenguajes Artísticos','Inglés 2'],
  4:['Mediación en Educación Especial 1','Bases Psicopedagógicas y Mediación para Personas con Necesidades de Apoyo Derivadas de Discapacidad Intelectual o Dificultades del Aprendizaje','Práctica Docente Inicial','Taller de Aprendizaje y Desarrollo Adolescente','Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada a la Escuela y su Comunidad'],
  5:['Evaluación y Apoyos al Pensamiento Matemático y Científico (CN - CS)','Diversidad y Necesidades de Apoyo Psicoeducativo','Mediación en Educación Especial 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y Desarrollo Profesional Docente','Inglés 3'],
  6:['Evaluación y Apoyos en Discapacidad Intelectual: Primera Infancia','Evaluación y Apoyos en Discapacidad Intelectual: Etapa Escolar','Evaluación y Apoyos en Discapacidad Intelectual: Etapa Adulta','Mediación en Educación Especial 3: Discapacidad Intelectual','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar'],
  7:['Educación para la Vida de Personas con Necesidades de Apoyo Derivadas de Discapacidad Intelectual','Práctica Docente Intermedia','Familia, Escuela y Comunidad en Educación Especial','Evaluación en y para el Aprendizaje','Psicología del Adulto','Inglés 4'],
  8:['Desarrollo Profesional en Educación Especial 2','Mediación en Educación Especial 4: Socio Educativa','Políticas Públicas, Educativas y Gestión Escolar','Identidad Profesional Docente','Perfiles Excepcionales'],
  9:['Trabajo de Titulación','Investigación Educativa y Pedagógica','Desarrollo Profesional en Educación Especial 3','Educación Especial en la Sociedad','Ética Cristiana'],
  10:['Práctica Docente Final'],
};

// Pedagogía en Inglés · https://www.pucv.cl/pucv/site/docs/20150611/20150611164106/pedagogia_en_ingles_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-INGLES']={
  1:['Pronunciación en Inglés','Taller de Comunicación Escrita en Castellano','Introducción a la Diversidad Cultural en el Mundo Angloparlante','Inglés Nivel Principiante','Antropología Cristiana'],
  2:['Prácticas de Lectura y Literatura Juvenil','Lenguaje, Cognición y Sociedad','Gramática Inglesa 1','Inglés Nivel Pre-intermedio','Ética Cristiana'],
  3:['Introducción a la Didáctica del Inglés','Composición Escrita en Inglés 1','Modelos de Adquisición de Una Lengua Extranjera','Gramática Inglesa 2','Inglés Nivel Intermedio'],
  4:['Taller de Aprendizaje y Desarrollo Adolescente','Práctica Docente Inicial','Inglés Nivel Intermedio Avanzado','Educar en y para la Diversidad'],
  5:['Psicología Social Aplicada en la Escuela y su Comunidad','Inglés Nivel Avanzado 1','Composición Escrita en Inglés 2','Literaturas en Contacto en Lengua Inglesa','Gramática Inglesa 3','Fundamentos Filosóficos y Sociales de la Educación'],
  6:['Inglés Nivel Avanzado 2','Fonética y Fonología Inglesa','Planificación de Secuencias Didácticas en Inglés','Teorías y Modelos de Comprensión y Producción','Teoría y Planificación Curricular'],
  7:['Práctica Docente Intermedia','Inglés para la Comunicación en el Aula','Didáctica del Manejo del Aula Diversa en Inglés','Géneros del Discurso','Evaluación del y para el Aprendizaje'],
  8:['Inglés Oral con Propósitos Profesionales','Literatura Inglesa Clásica','Didáctica de la Evaluación del Aprendizaje del Inglés como Lengua Extranjera','Políticas Públicas Educativas y Gestión Escolar','Investigación Educativa y Pedagógica','Identidad Profesional Docente'],
  9:['Inglés Escrito con Propósitos Profesionales','Proyecto de Título','Diseño de Materiales Didácticos del Inglés para Aulas Diversas','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente'],
  10:['Práctica Docente Final'],
};

// Interpretación Inglés-Español · https://www.pucv.cl/pucv/site/docs/20150611/20150611165234/interpretacion_ingles_espanol_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-INTERPRETACION-INGLES-ESPANOL']={
  1:['Lengua Inglesa 1','Lengua Española 1','Fonética Inglesa 1','Introducción a los Estudios de Traducción e Interpretación','Antropología Cristiana'],
  2:['Lengua Inglesa 2','Lengua Española 2','Fonética Inglesa 2','Aspectos Profesionales de la Traducción y la Interpretación','Ética Cristiana'],
  3:['Lengua Inglesa 3','Lengua Española 3','Desarrollo de Habilidades para la Interpretación 1','Documentación Aplicada a la Traducción y la Interpretación'],
  4:['Lengua Inglesa 4','Lengua Española 4','Lingüística Aplicada a la Traducción','Desarrollo de Habilidades para la Interpretación 2','Tecnologías de la Traducción y la Interpretación'],
  5:['Lengua Inglesa 5','Lexicología y Lexicografía','Interpretación en las Ciencias Sociales 1','Interculturalidad y Mediación Lingüística','Oratoria'],
  6:['Lengua Inglesa 6','Terminología 1','Interpretación en las Ciencias Sociales 2','Interpretación Técnico-científica 1'],
  7:['Interpretación Técnico-científica 2','Interpretación Inversa General','Terminología 2','Interpretación en los Medios de Comunicación','Metodología de la Investigación en Traducción e Interpretación','Inglés con Propósitos Específicos para Traducción e Interpretación'],
  8:['Interpretación Inversa Especializada','Interpretación en las Humanidades','Seminario de Graduación','Ética y Gestión Profesional'],
  9:['Taller de Titulación'],
};

// Traducción Inglés-Español · https://www.pucv.cl/pucv/site/docs/20150611/20150611165754/traduccion_ingles___espanol_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-TRADUCCION-INGLES-ESPANOL']={
  1:['Lengua Inglesa 1','Lengua Española 1','Fonética Inglesa 1','Introducción a los Estudios de Traducción e Interpretación','Antropología Cristiana'],
  2:['Lengua Inglesa 2','Lengua Española 2','Fonética Inglesa 2','Aspectos Profesionales de la Traducción y la Interpretación','Ética Cristiana'],
  3:['Lengua Inglesa 3','Lengua Española 3','Traducción General 1','Documentación Aplicada a la Traducción y la Interpretación'],
  4:['Lengua Inglesa 4','Lengua Española 4','Lingüística Aplicada a la Traducción','Traducción General 2','Tecnologías de la Traducción y la Interpretación'],
  5:['Lengua Inglesa 5','Lexicología y Lexicografía','Traducción y Medios de Comunicación','Interculturalidad y Mediación Lingüística'],
  6:['Lengua Inglesa 6','Terminología 1','Traducción Técnico-científica 1','Traducción Multimedia y Localización'],
  7:['Traducción Técnico-científica 2','Traducción Inversa General','Terminología 2','Revisión y Corrección de Traducciones','Metodología de la Investigación en Traducción e Interpretación','Inglés con Propósitos Específicos para Traducción e Interpretación'],
  8:['Traducción Inversa Especializada','Traducción Jurídica-económica','Edición en Inglés','Seminario de Graduación','Ética y Gestión Profesional'],
  9:['Taller de Titulación'],
};

// Pedagogía en Música · https://www.pucv.cl/pucv/site/docs/20150610/20150610211153/pedagogia_en_musica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-MUSICA']={
  1:['Escritura Musical 1','Historia de la Música 1','Lectura Musical 1','Música Tradicional en Chile 1','Piano 1','Práctica Coral 1','Estrategias Discursivas para Acceder al Conocimiento Disciplinar'],
  2:['Escritura Musical 2','Historia de la Música 2','Lectura Musical 2','Música Tradicional en Chile 2','Piano 2','Práctica Coral 2','Antropología Cristiana'],
  3:['Armonía y Análisis 1','Historia de la Música 3','Lectura Musical 3','Formación Vocal 1','Piano 3','Práctica Coral 3','Informática Musical'],
  4:['Armonía y Análisis 2','Historia de la Música 4','Lectura Musical 4','Formación Vocal 2','Piano 4','Práctica Docente Inicial','Taller de Aprendizaje y Desarrollo Adolescente','Educar en y para la Diversidad'],
  5:['Armonía y Análisis 3','Guitarra 1','Lectura Musical 5','Formación Vocal 3','Piano 5','Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada en la Escuela y su Comunidad','Inglés 1'],
  6:['Armonía y Análisis 4','Guitarra 2','Lectura Musical 6','Didáctica de la Educación Musical 1','Psicología de la Niñez y de la Adolescencia','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Teoría y Planificación Curricular','Inglés 2'],
  7:['Dirección de Conjuntos 1','Guitarra 3','Evaluación del y para el Aprendizaje','Didáctica de la Educación Musical 2','Flauta Dulce 1','Práctica Docente Intermedia','Inglés 3'],
  8:['Dirección de Conjuntos 2','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Taller de Percusión','Identidad Profesional Docente','Flauta Dulce 2','Metodología de la Investigación','Políticas Públicas Educativas y Gestión Escolar','Inglés 4'],
  9:['Conjunto Instrumental','Danzas y Juegos Tradicionales en Chile','Instrumento Electivo','Investigación Educativa y Pedagógica','Trabajo de Titulación','Ética Cristiana'],
  10:['Práctica Docente Final'],
};

// Licenciatura en Ciencias y Artes Musicales · https://www.pucv.cl/pucv/site/docs/20170609/20170609093546/licenciatura_en_ciencias_y_artes_musicales_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-CIENCIAS-Y-ARTES-MUSICALES']={
  1:['Lectura Musical 1','Piano 1','Historia de la Música 1','Taller Lenguaje Musical','Escritura Musical 1','Música Tradicional en Chile 1','Práctica Coral 1'],
  2:['Lectura Musical 2','Piano 2','Historia de la Música 2','Coloquio Musical','Escritura Musical 2','Música Tradicional en Chile 2','Práctica Coral 2','Antropología Cristiana'],
  3:['Lectura Musical 3','Piano 3','Historia de la Música 3','Acústica y Organología','Armonía Clásica 1','Práctica Coral 3','Informática Musical','Inglés 1'],
  4:['Lectura Musical 4','Piano 4','Historia de la Música 4','Metodología de la Investigación','Armonía Clásica 2','Elaboración de Proyectos','Introducción a la Mención','Inglés 2'],
  5:['Lectura Musical 5','Piano 5','Historia de la Música 5','Métodos de Análisis Musical 1','Inglés 3'],
  6:['Lectura Musical 6','Piano 6','Historia de la Música 6','Métodos de Análisis Musical 2','Armonía Popular','Inglés 4'],
  7:['Tópicos de la Música Latinoamericana','Producción Musical','Análisis de Música Popular','Métodos de Análisis Musical 3','Contrapunto 1','Proyecto de Investigación 1','Ética Cristiana'],
  8:['Tópicos de la Música Chilena','Taller de Investigación Grupal','Estéticas Musicales','Contrapunto 2','Proyecto de Investigación 2'],
};

// Licenciatura en Ciencias y Artes Musicales mención Composición · https://www.pucv.cl/pucv/site/docs/20170609/20170609093546/licenciatura_en_ciencias_y_artes_musicales___mencion_composicion_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-CIENCIAS-Y-ARTES-MUSICALES-MENCION-COMPOSICION']={
  1:['Lectura Musical 1','Piano 1','Historia de la Música 1','Taller Lenguaje Musical','Escritura Musical 1','Música Tradicional en Chile 1','Práctica Coral 1'],
  2:['Lectura Musical 2','Piano 2','Historia de la Música 2','Coloquio Musical','Escritura Musical 2','Música Tradicional en Chile 2','Práctica Coral 2','Antropología Cristiana'],
  3:['Lectura Musical 3','Piano 3','Historia de la Música 3','Acústica y Organología','Armonía Clásica 1','Práctica Coral 3','Informática Musical','Inglés 1'],
  4:['Lectura Musical 4','Piano 4','Historia de la Música 4','Metodología de la Investigación','Armonía Clásica 2','Elaboración de Proyectos','Introducción a la Mención','Inglés 2'],
  5:['Lectura Musical 5','Piano 5','Historia de la Música 5','Métodos de Análisis Musical 1','Instrumentación 1','Creación Integrada 1','Inglés 3'],
  6:['Lectura Musical 6','Piano 6','Historia de la Música 6','Métodos de Análisis Musical 2','Armonía Popular','Instrumentación 2','Creación Integrada 2','Inglés 4'],
  7:['Tópicos de la Música Latinoamericana','Producción Musical','Orquestación 1','Métodos de Análisis Musical 3','Contrapunto 1','Electroacústica 1','Música e Interdisciplina','Creación Integrada 3','Ética Cristiana'],
  8:['Tópicos de la Música Chilena','Taller de Investigación Grupal','Orquestación 2','Tesina Final de Grado','Contrapunto 2','Electroacústica 2','Estéticas Musicales'],
};

// Interpretación Musical mención Instrumento Principal · https://www.pucv.cl/pucv/site/docs/20150610/20150610211857/interpretacion_musical___mencion_instrumento_principal_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INTERPRETACION-MUSICAL-MENCION-INSTRUMENTO-PRINCIPAL']={
  1:['Instrumento Principal 1','Práctica de Conjunto 1','Seminario 1: Música Barroca','Lectura Avanzada 1','Análisis Estilístico 1','Piano 1'],
  2:['Instrumento Principal 2','Práctica de Conjunto 2','Seminario 2: Música Clásica','Lectura Avanzada 2','Análisis Estilístico 2','Piano 2'],
  3:['Instrumento Principal 3','Práctica de Conjunto 3','Seminario 3: Música Romántica','Lectura Avanzada 3','Análisis Estilístico 3','Piano 3','Antropología Cristiana'],
  4:['Instrumento Principal 4','Práctica de Conjunto 4','Seminario 4: Música del Siglo XX y XXI','Lectura Avanzada 4','Análisis Estilístico 4','Piano 4'],
  5:['Instrumento Principal 5','Música de Cámara 1','Tópicos de la Música Latinoamericana','Lectura Avanzada 5','Análisis Estilístico 5','Inglés 1'],
  6:['Instrumento Principal 6','Música de Cámara 2','Tópicos de la Música Chilena','Metodología de la Investigación','Análisis Estilístico 6','Inglés 2'],
  7:['Instrumento Principal 7','Música de Cámara 3','Ética Cristiana','Inglés 3'],
  8:['Instrumento Principal 8','Música de Cámara 4','Inglés 4'],
  9:['Titulación','Didáctica Instrumental','Elaboración de Proyectos'],
};

// Pedagogía en Filosofía · https://www.pucv.cl/pucv/site/docs/20150611/20150611140207/pedagogia_en_filosofia_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-FILOSOFIA']={
  1:['Historia de la Filosofía Antigua 1','Introducción a la Filosofía','Lógica 1','Análisis de Textos','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Historia de la Filosofía Antigua 2','Filosofía de la Naturaleza','Lógica 2','Fundamentos de las Lenguas Clásicas','Didáctica de la Filosofía 1','Taller de Psicología del Aprendizaje'],
  3:['Historia de la Filosofía Medieval 1','Antropología 1','Latín 1 o Griego 1','Práctica Docente Inicial','Educar en y para la Diversidad','Taller de Aprendizaje y Desarrollo Adolescente','Ética Cristiana'],
  4:['Historia de la Filosofía Medieval 2','Antropología 2','Latín 2 o Griego 2','Fundamentos Filosóficos y Sociales de la Educación','Filosofía del Lenguaje','Psicología Social Aplicada en la Escuela y su Comunidad','Inglés 1'],
  5:['Historia de la Filosofía Moderna 1','Epistemología','Metafísica 1','Autores Griegos o Autores Latinos','Inglés 2'],
  6:['Historia de la Filosofía Moderna 2','Filosofía Política','Metafísica 2','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Inglés 3','Seminario'],
  7:['Historia de la Filosofía Contemporánea 1','Ética 1','Didáctica de la Filosofía 2','Práctica Docente Intermedia','Evaluación del y para el Aprendizaje'],
  8:['Historia de la Filosofía Contemporánea 2','Ética 2','Estética','Teología Natural','Didáctica de la Filosofía 3','Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar'],
  9:['Trabajo de Titulación','Investigación Educativa y Pedagógica','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar','Inglés 4'],
  10:['Práctica Docente Final'],
};

// Licenciatura en Filosofía · https://www.pucv.cl/pucv/site/docs/20150611/20150611141119/licenciatura_en_filosofia_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-FILOSOFIA']={
  1:['Historia de la Filosofía Antigua 1','Introducción a la Filosofía','Lógica 1','Análisis de Textos','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Historia de la Filosofía Antigua 2','Filosofía de la Naturaleza','Lógica 2','Fundamentos de las Lenguas Clásicas'],
  3:['Historia de la Filosofía Medieval 1','Antropología 1','Griego 1','Ética Cristiana','Inglés 1'],
  4:['Historia de la Filosofía Medieval 2','Antropología 2','Filosofía del Lenguaje','Griego 2','Inglés 2'],
  5:['Historia de la Filosofía Moderna 1','Epistemología','Metafísica 1','Autores Griegos','Latín 1','Inglés 3'],
  6:['Historia de la Filosofía Moderna 2','Filosofía Política','Metafísica 2','Latín 2','Inglés 4'],
  7:['Historia de la Filosofía Contemporánea 1','Ética 1','Autores Latinos','Proyecto de Tesis'],
  8:['Historia de la Filosofía Contemporánea 2','Ética 2','Estética','Teología Natural','Tesis'],
};

// Pedagogía en Historia, Geografía y Ciencias Sociales · https://www.pucv.cl/pucv/site/docs/20150611/20150611142531/pedagogia_en_historia__geografia_y_ciencias_sociales_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-HISTORIA-GEOGRAFIA-Y-CIENCIAS-SOCIALES']={
  1:['Problemas y Métodos de la Historia','Teoría y Pensamiento de la Historia','Artes y Conocimientos en la Historia de la Cultura','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Teoría y Pensamiento de la Geografía','Antropología Cristiana'],
  2:['Historia Antigua','Corrientes y Problemas de la Historiografía','Primeras Culturas de América y Chile','Problemas y Métodos de las Ciencias Sociales','Principios y Fundamentos de Geografía Física','Inglés 1'],
  3:['Historia Medieval','Historia de América Colonial','Historia de Chile Colonial','Práctica Docente Inicial','Educar en y para la Diversidad','Taller de Aprendizaje y Desarrollo Adolescente'],
  4:['Historia Moderna','Historia de América Latina Siglo XIX','Historia de Chile Siglo XIX','Historia del Arte Universal','Principios y Fundamentos de Geografía Humana','Inglés 2'],
  5:['Historia Contemporánea Universal','Historia de América Contemporánea','Historia de Chile Contemporánea','Problemas y Métodos de la Economía (B-learning)','Métodos y Herramientas Geográficas','Inglés 3'],
  6:['Seminario de Especialización 1','Análisis Geográfico','Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Teoría y Planificación Curricular','Inglés 4'],
  7:['Didáctica de la Geografía','Didáctica de la Historia','Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Ética Cristiana'],
  8:['Formación Ciudadana 1','Políticas Públicas Educativas y Gestión Escolar (B-learning)','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional','Seminario de Especialización 2','Seminario de Especialización 3'],
  9:['Formación Ciudadana 2','Investigación Educativa y Pedagógica','Seminario Historia (B-learning)','Seminario Geografía (B-learning)','Estrategias Discursivas para Comunicar y Enseñar el Conocimiento Disciplinar'],
  10:['Práctica Docente Final','Seminario de Titulación'],
};

// Licenciatura en Historia · https://www.pucv.cl/pucv/site/docs/20210830/20210830153636/licenciatura_en_historia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-HISTORIA']={
  1:['Problemas y Métodos de la Historia','Teoría y Pensamiento de la Historia','Artes y Conocimientos en la Historia de la Cultura','Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Antropología Cristiana'],
  2:['Historia Antigua','Corrientes y Problemas de la Historiografía','Primeras Culturas de América y Chile','Problemas y Métodos de las Ciencias Sociales','Inglés 1'],
  3:['Historia Medieval','Historia de América Colonial','Historia de Chile Colonial','Metodología de la Investigación Histórica'],
  4:['Historia Moderna','Historia de América Latina Siglo XIX','Historia de Chile Siglo XIX','Historia del Arte Universal','Inglés 2'],
  5:['Historia Contemporánea Universal','Historia de América Contemporánea','Historia de Chile Contemporánea','Seminario de Investigación 1','Inglés 3'],
  6:['Seminario de Especialización 1','Seminario de Especialización 2','Seminario de Investigación 2 (B-learning)','Inglés 4'],
  7:['Seminario de Especialización 3','Seminario de Especialización 4','Seminario Historia (B-learning)','Tesis 1 (B-learning)','Ética Cristiana'],
  8:['Pasantía de Investigación','Tesis 2 (B-learning)'],
};

// Pedagogía en Castellano y Comunicación · https://www.pucv.cl/pucv/site/docs/20150611/20150611143721/pedagogia_en_castellano_y_comunicacion_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-CASTELLANO-Y-COMUNICACION']={
  1:['Taller de Comprensión Oral y Escrita','Lenguaje, Cognición y Sociedad','Introducción a los Estudios Gramaticales','Introducción a los Estudios Literarios','Literatura y Mundo Antiguo','Antropología Cristiana'],
  2:['Taller de Producción Oral y Escrita','Introducción al Estudio del Texto','Gramática Descriptiva 1','Introducción a la Didáctica de la Lengua y la Literatura','Literatura y Cultura Moderna','Ética Cristiana'],
  3:['Gramática Descriptiva 2','Teorías de la Comprensión del Discurso','Práctica Docente Inicial','Educar en y para la Diversidad','Taller de Aprendizaje y Desarrollo Adolescente','Conformación de la Literatura y la Cultura Hispana'],
  4:['Genealogías Poéticas','Gramática del Texto','Conformación de las Literaturas Hispanoamericanas','Psicología Social Aplicada en la Escuela y su Comunidad','Fundamentos Filosóficos y Sociales de la Educación','Inglés 1'],
  5:['Géneros Discursivos','Lexicología y Semántica','Teorías de la Producción del Discurso','Literatura, Sociedad e Ideología','Didáctica de la Comunicación Escrita','Inglés 2'],
  6:['Literaturas Nacionales Hispanoamericanas','Didáctica de la Comunicación Oral','Didáctica de la Literatura','Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y el Desarrollo Profesional Docente','Inglés 3'],
  7:['Comunicación Multimedial','Literaturas de las Vanguardias Hispanoamericanas','Didáctica Integrada de la Lengua','Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Inglés 4'],
  8:['Análisis del Discurso','Literaturas y Estéticas Contemporáneas','Literatura Hispanoamericana Contemporánea','Investigación Educativa y Pedagógica','Políticas Públicas Educativas y Gestión Escolar'],
  9:['Temas de la Literatura Chilena','Trabajo de Titulación','Taller de Uso Estratégico de la Voz y del Espacio en Contextos Escolares','Identidad Profesional Docente'],
  10:['Práctica Docente Final'],
};

// Licenciatura en Lingüística y Literatura Hispanoamericana · https://www.pucv.cl/pucv/site/docs/20150611/20150611144523/licenciatura_en_linguistica_y_literatura_hispanoamericana_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-LINGUISTICA-Y-LITERATURA-HISPANOAMERICANA']={
  1:['Taller de Comprensión: Oral y Escrita','Lenguaje, Cognición y Sociedad','Introducción a los Estudios Gramaticales','Introducción a los Estudios Literarios','Literatura y Mundo Antiguo','Antropología Cristiana'],
  2:['Taller de Producción Oral y Escrita','Gramática Descriptiva 1','Introducción al Estudio del Texto','Literatura y Cultura Moderna','Ética Cristiana'],
  3:['Teorías de la Comprensión del Discurso','Teorías de la Producción del Discurso','Gramática Descriptiva 2','Conformación de la Literatura y la Cultura Hispana','Inglés 1'],
  4:['Literaturas de las Américas 1','Gramática del Texto','Genealogías Poéticas','Conformación de las Literaturas Hispanoamericanas','Literaturas Nacionales Hispanoamericanas','Inglés 2'],
  5:['Literaturas de las Américas 2','Géneros Discursivos','Lexicología y Semántica','Temas de la Literatura Chilena','Literatura de las Vanguardias Hispanoamericanas','Literatura, Sociedad e Ideología','Inglés 3'],
  6:['Metodología de la Investigación en Literatura','Análisis del Discurso','Literaturas y Estéticas Contemporáneas','Literaturas Hispanoamericanas Contemporáneas','Inglés 4'],
  7:['Crítica, Cultura y Literatura Hispanoamericana','Seminario de Especialidad en Literatura','Comunicación Multimedial'],
  8:['Seminario de Graduación'],
};

// Licenciatura en Lingüística Aplicada · https://www.pucv.cl/pucv/site/docs/20150611/20150611144523/licenciatura_en_linguistica_aplicada_act.pdf
MALLAS_PUCV_EXTRA['PUCV-LICENCIATURA-EN-LINGUISTICA-APLICADA']={
  1:['Taller de Comprensión: Oral y Escrita','Lenguaje, Cognición y Sociedad','Introducción a los Estudios Gramaticales','Introducción a los Estudios Literarios','Literatura y Mundo Antiguo','Antropología Cristiana'],
  2:['Taller de Producción Oral y Escrita','Gramática Descriptiva 1','Introducción al Estudio del Texto','Literatura y Cultura Moderna','Ética Cristiana'],
  3:['Teorías de la Comprensión del Discurso','Teorías de la Producción del Discurso','Gramática Descriptiva 2','Conformación de la Literatura y la Cultura Hispana','Inglés 1'],
  4:['Introducción a la Lingüística Aplicada','Gramática del Texto','Genealogías Poéticas','Conformación de las Literaturas Hispanoamericanas','Literaturas Nacionales Hispanoamericanas','Inglés 2'],
  5:['Estudios del Lenguaje en Uso','Géneros Discursivos','Lexicología y Semántica','Temas de la Literatura Chilena','Literatura de las Vanguardias Hispanoamericanas','Literatura, Sociedad e Ideología','Inglés 3'],
  6:['Metodología de la Investigación en Lingüística','Análisis del Discurso','Literaturas y Estéticas Contemporáneas','Literaturas Hispanoamericanas Contemporáneas','Inglés 4'],
  7:['Seminario de Especialidad en Lingüística Aplicada','Lingüística Computacional','Comunicación Multimedial'],
  8:['Seminario de Graduación'],
};

// Pedagogía en Educación Física · https://www.pucv.cl/pucv/site/docs/20150611/20150611163450/pedagogia_en_educacion_fisica_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-PEDAGOGIA-EN-EDUCACION-FISICA']={
  1:['Estrategias Discursivas para Acceder al Conocimiento Disciplinar','Fundamentos Antropológicos y Epistemológicos de la Educación Física','Desarrollo y Aprendizaje Motriz','Bionergética del Ejercicio','Anatomía del Aparato Locomotor','Actividades Motrices en Contacto con la Naturaleza','Antropología Cristiana'],
  2:['Motricidad Expresión y Creatividad','Biomecánica del Ejercicio','Fisiología del Ejercicio','Vida Saludable','Juegos y Danzas Cultura Tradicional','Iniciación al Aprendizaje Deportivo','Ética Cristiana'],
  3:['Prevención de Lesiones y Primeros Auxilios','Nutrición Humana','Deportes Individuales 1','Taller de Experiencia Disciplinar','Psicología de la Niñez y Adolescencia','Inglés 1'],
  4:['Práctica Docente Inicial','Educar en y para la Diversidad','Taller de Aprendizaje y Desarrollo Adolescente','Deportes Individuales 2','Teoría y Metodología del Entrenamiento','Enseñanza de los Deportes Acuáticos'],
  5:['Fundamentos Filosóficos y Sociales de la Educación','Psicología Social Aplicada en la Escuela y su Comunidad','Deportes Colectivos 1','Actividad Física para la Salud','Inglés 2'],
  6:['Teoría y Planificación Curricular','Tecnologías Digitales para el Aprendizaje y Desarrollo Profesional Docente','Didáctica de la Educación Física 1','Deportes Colectivos 2','Recreación para el Ocio','Actividad Física en Adulto Mayor','Inglés 3'],
  7:['Práctica Docente Intermedia','Evaluación del y para el Aprendizaje','Didáctica de la Educación Física 2','Deportes Colectivos 3','Fundamentos Epistemológicos y Enfoques de Investigación en Educación Física'],
  8:['Identidad Profesional Docente','Políticas Públicas Educativas y Gestión Escolar','Metodología de la Investigación en Educación Física','Inclusión y Deporte Adaptado','Práctica Docente Extra Escolar','Gestión de la Educación Física y el Deporte','Inglés 4'],
  9:['Trabajo de Título','Investigación Educativa y Pedagógica','Educación Física Adaptada','Emprendimiento y Marketing de la Actividad Física y el Deporte','Educación Física para la Infancia'],
  10:['Práctica Docente Final'],
};

// Psicología · https://www.pucv.cl/pucv/site/docs/20150611/20150611170334/psicologia_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PSICOLOGIA']={
  1:['Historia de la Psicología','Teoría Social y Mundo Contemporáneo','Antropología Cultural','Introducción a la Investigación en Ciencias Sociales','Filosofía','Antropología Cristiana'],
  2:['Procesos Psicológicos','Psicología Social 1','Epistemología Psicológica','Metodología de la Investigación Cualitativa','Neuropsicología 1','Ética Cristiana','Inglés 1'],
  3:['Psicología del Desarrollo 1','Psicología Social 2','Psicometría 1','Neuropsicología 2','Psicopatología 1','Metodología de la Investigación Cuantitativa','Inglés 2'],
  4:['Psicología del Desarrollo 2','Psicología del Aprendizaje','Psicología del Trabajo y de las Organizaciones','Psicometría 2','Psicopatología 2','Inglés 3'],
  5:['Psicología Educacional 1','Comportamiento Humano en las Organizaciones','Fundamentos Conceptuales de la Clínica Psicoanalítica','Fundamentos Conceptuales de la Clínica Cognitiva','Análisis de Problemas Psicosociales','Inglés 4'],
  6:['Psicología Educacional 2','Gestión de Recursos Humanos','Fundamentos Conceptuales de la Clínica Sistémica','Fundamentos Conceptuales de la Clínica Infanto Juvenil','Taller de Investigación'],
  7:['Taller Educacional 1','Taller de Análisis de las Organizaciones','Taller Clínico 1'],
  8:['Taller Educacional 2','Taller de Cambio en las Organizaciones','Taller Clínico 2'],
  9:['Seminario de Tesis'],
  10:['Tesis'],
};

// Prosecución de Estudios Profesor en Educación Media · https://www.pucv.cl/pucv/site/docs/20241113/20241113161432/prosecucion_de_pedagogia_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-PROSECUCION-DE-ESTUDIOS-PROFESOR-EN-EDUCACION-MEDIA']={
  1:['Identidades Juveniles y Ecosistemas de Aprendizaje Ubicuos','Educación Socioemocional','Cultura Escolar y su Influencia en los Aprendizajes de los Estudiantes','Vinculación Pedagógica con Familias y Comunidad','Didáctica de la Especialidad 1: Interacciones en el Aula','Rol Docente en el Siglo XXI','Práctica 1 de la Especialidad','Antropología Cristiana','Inglés 2'],
  2:['Didáctica de la Especialidad 2: Teorías de Aprendizaje','Creatividad en el Aula y Aprendizaje','Neurociencias Aplicadas a la Educación','Evaluación del y para el Aprendizaje','Práctica 2 de la Especialidad','Ética Cristiana','Inglés 3'],
  3:['Evaluación del y para el Aprendizaje en la Especialidad','Trabajo Titulación','Ética de la Profesión Docente','Práctica 3 de la Especialidad','Inglés 4'],
};

// Bachillerato en Ingeniería · https://www.pucv.cl/pucv/site/docs/20230817/20230817092646/bachillerato_en_ingenieria_act.pdf
MALLAS_PUCV_EXTRA['PUCV-BACHILLERATO-EN-INGENIERIA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Desarrollo Integral y Comunicación para Ingeniería','Introducción a la Ingeniería','Fundamentos de Ingeniería','Antropología Cristiana'],
  2:['Cálculo Diferencial e Integral','Taller de Orientación Vocacional','Química para Ingeniería','Física para Ingeniería'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Programación','Inglés 1','Ética Cristiana'],
  4:['Ecuaciones Diferenciales','Innovación y Emprendimiento en Ingeniería','Física Electromagnetismo','Inglés 2'],
};

// Ingeniería Civil Bioquímica · https://www.pucv.cl/pucv/site/docs/20150611/20150611171709/ingenieria_civil_bioquimica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-BIOQUIMICA']={
  1:['Introducción a la Formación Profesional','Elementos de Física para Ingeniería','Fundamentos de Matemáticas para Ingeniería','Desarrollo Integral y Comunicación para Ingeniería','Antropología Cristiana'],
  2:['Química para Ingeniería','Balance de Masa','Física para Ingeniería','Cálculo Diferencial e Integral'],
  3:['Química Orgánica','Elementos de Físico - Química','Cálculo en Varias Variables','Comunicación en Ingeniería','Inglés 1'],
  4:['Bioquímica Microbiana','Mecánica de Fluidos','Termodinámica de Procesos','Ecuaciones Diferenciales','Economía'],
  5:['Ciencia de los Alimentos','Microbiología','Termodinámica de Equilibrio','Programación y Métodos Numéricos','Innovación y Emprendimiento','Seguridad Industrial'],
  6:['Ingeniería Genética','Transferencia de Masa','Transferencia de Calor','Equipos de Procesos','Taller de Innovación y Emprendimiento','Inglés 2','Ética Cristiana'],
  7:['Diseño de Reactores y Aplicaciones a Bioprocesos','Operaciones de Procesos Alimentarios','Separaciones en Bioprocesos','Estadística para Ingeniería','Inglés 3'],
  8:['Ingeniería de Fermentaciones','Biocatálisis Enzimática','Laboratorio de Operaciones Unitarias','Energía Eléctrica en la Industria','Control y Aseguramiento de Calidad','Inglés 4'],
  9:['Ingeniería Ambiental','Modelación y Control de Procesos','Formulación y Evaluación de Proyectos','Análisis de Procesos','Taller de Proyección Laboral'],
  10:['Taller de Ingeniería de Bioprocesos','Proyecto de Ingeniería 1','Administración y Organización Industrial'],
  11:['Seminario de Ingeniería Civil 2'],
};

// Ingeniería Civil de Minas · https://www.pucv.cl/pucv/site/docs/20150611/20150611172344/ingenieria_civil_de_minas_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-DE-MINAS']={
  1:['Fundamentos de Minería','Fundamentos de Matemáticas para Ingeniería','Desarrollo Integral y Comunicación para Ingeniería','Química para Ingeniería','Antropología Cristiana'],
  2:['Fundamentos de Ingeniería','Geología General','Cálculo Diferencial e Integral','Química Inorgánica','Ética Cristiana'],
  3:['Minerología y Petrografía','Cálculo en Varias Variables','Física para Ingeniería','Principios de Físico-química'],
  4:['Perforación y Tronadura','Geología Estructural y Económica','Ecuaciones Diferenciales','Dibujo de Ingeniería','Termodinámica General'],
  5:['Mecánica de Fluidos','Sistemas Eléctricos en Procesos','Resistencia de Materiales','Geología de Minas','Carguío y Transporte','Inglés 1'],
  6:['Métodos Estadísticos en Ingeniería','Métodos Numéricos en Ingeniería','Economía','Topografía Minera','Métodos de Explotación Minera','Inglés 2'],
  7:['Ventilación y Drenaje de Minas','Evaluación de Recursos y Reservas','Mecánica de Rocas','Administración de la Producción','Inglés 3'],
  8:['Diseño de Minas Subterráneas','Control y Automatización en Minería','Mecánicas de Rocas Aplicada','Evaluación de Proyectos Mineros','Procesos de Conminución de Minerales','Inglés 4'],
  9:['Métodos por Hundimiento (Caving)','Diseño y Proyectos Open Pit','Sustentabilidad Minera','Investigación y Gestión de Operaciones','Procesamiento de Minerales'],
  10:['Proyecto de Título 1','Economía de Minerales','Gestión de Proyectos y Contratos Mineros','Derecho, Legislación Laboral y Seguridad Minera'],
  11:['Proyecto de Título 2'],
};

// Ingeniería Civil Eléctrica · https://www.pucv.cl/pucv/site/docs/20150611/20150611173022/ingenieria_civil_electrica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-ELECTRICA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Ingeniería Eléctrica y Electrónica','Introducción a la Física','Desarrollo Integral y Comunicación para Ingeniería','Antropología Cristiana'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Física Mecánica','Fundamentos de Química'],
  3:['Ecuaciones Diferenciales','Cálculo en Varias Variables','Física General: Ondas y Termodinámica','Tecno Mecánica de Materiales','Programación','Ética Cristiana'],
  4:['Señales y Sistemas','Laboratorio de Mediciones','Electromagnetismo','Teoría de Circuitos 1','Estadística y Probabilidades para Ingeniería'],
  5:['Control Automático','Termofluidos','Campos y Ondas Electromagnéticas','Teoría de Circuitos 2','Programación Numérica','Inglés 1'],
  6:['Ingeniería Económica y Formulación de Proyectos','Conversión Electromecánica de la Energía','Circuitos Electrónicos','Métodos de Optimización','Inglés 2'],
  7:['Sistemas Eléctricos de Potencia','Máquinas Eléctricas','Electrónica de Potencia','Sistemas de Comunicaciones','Innovación y Emprendimiento','Inglés 3'],
  8:['Protecciones de Sistemas Eléctricos','Laboratorio Eléctrico','Accionamiento de Máquinas','Gestión y Administración','Inglés 4'],
  9:['Distribución Eléctrica','Mercado Eléctrico','Legislación, Normativa Social, Laboral y Ambiental'],
  10:['Seminario de Proyectos','Producción y Almacenamiento de Energía'],
  11:['Proyecto de Titulación'],
};

// Ingeniería Civil Electrónica · https://www.pucv.cl/pucv/site/docs/20150611/20150611173524/ingenieria_civil_electronica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-ELECTRONICA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Ingeniería Eléctrica y Electrónica','Introducción a la Física','Desarrollo Integral y Comunicación para Ingeniería','Antropología Cristiana'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Física Mecánica','Fundamentos de Química'],
  3:['Ecuaciones Diferenciales','Cálculo en Varias Variables','Física General: Ondas y Termodinámica','Estadística y Probabilidades para Ingeniería','Programación'],
  4:['Señales y Sistemas','Laboratorio de Mediciones','Electromagnetismo','Teoría de Circuitos 1','Programación Numérica'],
  5:['Análisis y Procesamiento de Señales','Sistemas Digitales','Modelado y Simulación de Sistemas Dinámicos','Teoría de Circuitos 2','Inglés 1'],
  6:['Control Automático','Estructura de Computadores','Circuitos Electrónicos','Fundamentos de Máquinas Eléctricas','Inglés 2','Ética Cristiana'],
  7:['Laboratorio de Control','Programación 2','Circuitos Electrónicos 2','Electrónica de Potencia','Inglés 3'],
  8:['Automatización Industrial','Telecomunicaciones y Protocolos','Laboratorio de Sistemas Electrónicos','Aplicaciones de Conversión Electrónica','Innovación y Emprendimiento','Inglés 4'],
  9:['Redes de Computadores','Ingeniería Económica y Formulación de Proyectos','Gestión y Administración'],
  10:['Seminario de Proyectos','Legislación, Normativa Social, Laboral y Ambiental'],
  11:['Proyecto de Titulación'],
};

// Ingeniería Civil en Ciencia de Datos · https://www.pucv.cl/pucv/site/docs/20200811/20200811161102/ingenieria_civil_en_ciencia_de_datos_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Ingeniería en Ciencia de Datos','Fundamentos de Algoritmos','Bienestar y Aprendizaje Universitario'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Fundamentos de Programación','Desarrollo Integral y Comunicación para Ingeniería'],
  3:['Física para Ingeniería','Cálculo en Varias Variables','Introducción al Análisis de Datos','Estructura de Datos','Antropología Cristiana'],
  4:['Física Electromagnetismo','Ecuaciones Diferenciales','Ciencia y Tecnología','Paradigmas de Programación','Análisis y Diseño de Algoritmos','Inglés 1'],
  5:['Física Moderna','Estadística Computacional','Teoría de Sistemas','Base de Datos','Inglés 2','Ética Cristiana'],
  6:['Métodos Numéricos','Estadística Avanzada','Inteligencia Artificial','Hardware y Sistemas Operativos','Análisis Inteligente de Datos','Inglés 3'],
  7:['Optimización I','Administración de Empresas','Análisis de Series de Tiempo','Aprendizaje Automático I','Almacenamiento y Recuperación de Datos','Inglés 4'],
  8:['Optimización II','Metodologías de Desarrollo de Software','Aprendizaje Automático II','Redes de Computadores'],
  9:['Economía y Finanzas','Visualización de Datos','Computación Paralela y Distribuida','Ciencia de Redes','Taller de Liderazgo y Trabajo en Equipo'],
  10:['Big Data','Seminario de Título','Negocios, Innovación y Emprendimiento'],
  11:['Privacidad, Ética y Seguridad','Proyecto de Título'],
};

// Ingeniería Civil en Construcción · https://www.pucv.cl/pucv/site/docs/20200811/20200811162900/ingenieria_civil_en_construccion_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-EN-CONSTRUCCION']={
  1:['Fundamentos de Matemáticas para Ingeniería','Desarrollo Integral y Comunicación para Ingeniería','Introducción a la Física','Introducción a la Ingeniería Civil en Construcción','Antropología Cristiana'],
  2:['Cálculo Integral y Diferencial','Álgebra Lineal','Física para Ingeniería','Fundamentos de Química','Dibujo de Ingeniería'],
  3:['Cálculo en Varias Variables','Física General Termodinámica y Ondas','Ciencia de los Materiales','BIM','Geomensura','Inglés 1'],
  4:['Ecuaciones Diferenciales','Física General Electromagnetismo','Mecánica de Sólidos','Estadística y Probabilidades','Inglés 2'],
  5:['Programación y Métodos Numéricos','Mecánica de Fluidos','Geotecnia 1','Diseño, Innovación y Emprendimiento','Inglés 3'],
  6:['Tecnología de Materiales','Ingeniería Hidráulica e Hidrología','Geotecnia 2','Ingeniería Estructural','Inglés 4'],
  7:['Ingeniería Económica','Ingeniería Ambiental y Sanitaria','Maquinarias y Movimientos de Tierra','Dinámica de Estructuras','Sistema Integrado de Gestión','Diseño de Sistemas y Procesos Constructivos'],
  8:['Investigación de Operaciones','Diseño de Obras Lineales','Diseño y Construcción en Acero','Diseño y Construcción en Hormigón Armado','Proyectos de Infraestructura de Transporte','Diseño de Instalaciones y Equipamientos','Ética Cristiana'],
  9:['Finanzas','Project Management 1','Análisis de Sistemas y Transporte','Diseño Sísmico de Estructuras','Diseño de Obras de Infraestructuras','Planificación y Control de Proyectos'],
  10:['Legislación Aplicada','Construcciones Marítimas y Fluviales','Proyecto de Obras Civiles','Evaluación de Proyectos','Project Management 2'],
  11:['Proyecto de Título'],
};

// Ingeniería Civil en Telecomunicaciones · https://www.pucv.cl/pucv/site/docs/20200811/20200811154402/ingenieria_civil_en_telecomunicaciones_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-EN-TELECOMUNICACIONES']={
  1:['Fundamentos de Matemática para Ingeniería','Introducción a la Ingeniería en Telecomunicaciones','Desarrollo Integral y Comunicación para Ingeniería','Introducción a la Física','Antropología Cristiana'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Física Mecánica','Programación'],
  3:['Cálculo en Varias Variables','Ecuaciones Diferenciales','Física General: Ondas y Termodinámica','Programación Numérica','Estadística y Probabilidades para Ingeniería'],
  4:['Señales y Sistemas','Electromagnetismo','Teoría de Circuitos 1','Sistemas Digitales','Laboratorio de Mediciones'],
  5:['Análisis y Procesamiento de Señales','Propagación de Ondas Electromagnéticas','Fundamentos de Electrónica','Estructura de Computadores','Inglés 1'],
  6:['Telecomunicaciones y Protocolos','Antenas','Laboratorio de Sistemas Electrónicos','Programación 2','Innovación y Emprendimiento','Inglés 2'],
  7:['Procesamiento Digital Multimedia','Comunicaciones Digitales','Optoelectrónica','Sistemas Operativos','Inglés 3'],
  8:['Comunicaciones Ópticas','Comunicaciones Inalámbricas','Laboratorio de Telecomunicaciones','Redes de Computadores','Ética Cristiana','Inglés 4'],
  9:['Ingeniería Económica y Formulación de Proyectos','Laboratorio de Redes de Computadores','Gestión y Administración en Telecomunicaciones'],
  10:['Seminario de Proyecto','Legislación, Normativa Social, Laboral y Ambiental'],
  11:['Proyecto de Titulación'],
};

// Ingeniería Civil Industrial · https://www.pucv.cl/pucv/site/docs/20150611/20150611174752/ingenieria_civil_industrial_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Ingeniería Industrial','Perspectivas de Desarrollo Profesional del Ingeniero Industrial','Comunicación 1: Comprensión del Discurso Escrito','Antropología Cristiana'],
  2:['Cálculo Diferencial e Integral','Introducción al Modelamiento Discreto','Introducción a las Tecnologías de la Información','Ética Cristiana'],
  3:['Cálculo en Varias Variables','Física para Ingeniería','Métodos de Investigación','Arquitectura de Sistemas de Software','Taller de Trabajo en Equipo'],
  4:['Electromagnetismo','Introducción a la Termodinámica','Álgebra Lineal','Fundamentos de Modelos Probabilísticos','Comunicación 2: Estrategias de Redacción Profesional','Inglés 1'],
  5:['Modelos para Sistemas Dinámicos','Termodinámica Aplicada','Pensamiento Sistémico','Inferencia Estadística','Inglés 2'],
  6:['Sistemas de Generación, Transporte y Distribución de Energía Eléctrica','Optimización Lineal','Análisis Económico I','Teoría de la Organización y del Comportamiento Humano','Inglés 3'],
  7:['Investigación de Operaciones','Análisis Económico 2','Formulación y Evaluación de Proyectos','Dirección y Control Estratégico','Industria y Organizaciones','Inglés 4'],
  8:['Gestión Contable y Presupuestaria','Introducción a Data Science','Marketing','Modelamiento de Procesos y Sistemas','Taller de Creatividad e Innovación'],
  9:['Planificación de Operaciones','Simulación','Dirección de Proyectos','Gestión de Servicios','Gestión de la Información y del Conocimiento','Taller de Comunicación Ejecutiva'],
  10:['Ingeniería Financiera','Logística','Proyecto de Ingeniería Industrial 1'],
  11:['Derecho Empresarial y Ambiental','Proyecto de Ingeniería Industrial 2'],
};

// Ingeniería Civil Informática · https://www.pucv.cl/pucv/site/docs/20150611/20150611175606/ingenieria_civil_informatica_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Introducción a la Matemáticas para Ingeniería','Introducción a la Ingeniería Informática','Fundamentos de Algoritmos','Bienestar y Aprendizaje Universitario'],
  2:['Cálculo Diferencial e Integral','Álgebra Lineal','Fundamentos de Programación','Desarrollo Integral y Comunicación para Ingeniería'],
  3:['Física para Ingeniería','Cálculo en Varias Variables','Análisis Inteligente de Datos','Estructura de Datos','Antropología Cristiana'],
  4:['Física Electromagnetismo','Métodos Numéricos','Análisis y Diseño de Algoritmos','Programación Avanzada','Ética Cristiana','Inglés 1'],
  5:['Física Moderna','Autómatas y Compiladores','Base de Datos','Inteligencia Artificial','Hardware y Sistemas Operativos','Inglés 2'],
  6:['Ciencia y Tecnología','Estadística Computacional','Administración de Empresas','Modelamiento de Software','Redes de Computadores','Inglés 3'],
  7:['Robótica y Sistemas Autónomos','Optimización','Ingeniería de Software','Ingeniería Web y Móvil','Computación Paralela y Distribuida','Inglés 4'],
  8:['Economía y Finanzas','Ingeniería de Requerimientos','Taller de Base de Datos','Ciberseguridad'],
  9:['Administración de Proyectos Informáticos','Taller Ingeniería de Software','Tecnologías Emergentes','Experiencia del Usuario','Negocios, Innovación y Emprendimiento'],
  10:['Taller de Formulación de Proyectos Informáticos','Seminario de Título','Legislación, Ética y Tecnológica','Taller de Liderazgo y Trabajo en Equipo'],
  11:['Proyecto de Título'],
};

// Ingeniería Civil Mecánica · https://www.pucv.cl/pucv/site/docs/20150612/20150612150640/ingenieria_civil_mecanica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-MECANICA']={
  1:['Introducción a la Ingeniería Mecánica','Fundamentos de Matemáticas para Ingeniería','Introducción a la Física','Fundamentos de Química','Comunicación Efectiva y Desarrollo Profesional e Integral'],
  2:['Dibujo para Mecánica','Cálculo Diferencial e Integral','Física para Ingeniería','Laboratorio Física Mecánica','Antropología Cristiana'],
  3:['Estadística Aplicada','Cálculo en Varias Variables','Álgebra Lineal','Ciencia de los Materiales'],
  4:['Mediciones y Metrología','Ecuaciones Diferenciales','Estática','Materiales para Ingeniería'],
  5:['Ecuaciones Diferenciales Parciales','Dinámica','Termodinámica 1','Inglés 1'],
  6:['Procesos de Fabricación 1','Lenguaje de Programación y Métodos Numéricos','Mecánica de los Fluidos','Inglés 2'],
  7:['Procesos de Fabricación 2','Mecánica de Materiales','Termodinámica 2','Inglés 3','Ética Cristiana'],
  8:['Vibraciones Mecánicas','Electrotecnia','Elementos de Máquinas','Transferencia de Calor','Inglés 4'],
  9:['Evaluación de Proyectos','Análisis de Fallas y Monitoreo de Condiciones','Automatización y Control','Modelación Mecánica','Urbomáquinas'],
  10:['Herramientas de Gestión de la Producción','Optimización e Ingeniería de Plantas','Diseño Mecánico','Proyecto de Titulación 1'],
  11:['Administración de Rr.hh.','Gestión de Activos y Confiabilidad','Proyecto de Ingeniería','Proyecto de Titulación 2'],
};

// Ingeniería Civil Química · https://www.pucv.cl/pucv/site/docs/20150612/20150612151745/ingenieria_civil_quimica_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-QUIMICA']={
  1:['Fundamentos de Procesos Químicos','Fundamentos de Matemáticas para Ingeniería','Desarrollo Integral y Comunicación para Ingeniería','Química para Ingeniería','Antropología Cristiana'],
  2:['Fundamentos de Ingeniería','Cálculo Diferencial e Integral','Química Inorgánica'],
  3:['Balance de Materia','Física para Ingeniería','Cálculo en Varias Variables','Economía','Inglés 1'],
  4:['Elementos de Físico Química','Ecuaciones Diferenciales','Métodos Estadísticos en Ingeniería','Química Orgánica Industrial','Inglés 2'],
  5:['Termodinámica de Procesos','Interpretación de Planos','Ciencia de Materiales','Administración de la Producción','Inglés 3'],
  6:['Termodinámica del Equilibrio','Mecánica de Fluidos','Métodos Numéricos en Ingeniería','Sistemas Eléctricos en Procesos','Inglés 4'],
  7:['Cálculo de Procesos Químicos','Transferencia de Calor','Laboratorio de Química Aplicada','Prevención de Riesgos Industriales'],
  8:['Reactores Químicos 1','Ingeniería Económica','Electroquímica','Transferencia de Masa','Ética Cristiana'],
  9:['Reactores Químicos 2','Diseño de Equipos','Simulación de Procesos Químicos','Procesos de Separación','Ingeniería Ambiental'],
  10:['Diseño de Plantas de Procesos','Laboratorio de Operaciones Unitarias','Control de Procesos Químicos','Proyecto de Título 1'],
  11:['Proyecto de Título 2'],
};

// Ingeniería Eléctrica · https://www.pucv.cl/pucv/site/docs/20150612/20150612163515/ingenieria_electrica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-ELECTRICA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Ingeniería Eléctrica y Electrónica','Introducción a la Física','Programación','Antropología Cristiana'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Física para Ingeniería','Desarrollo Integral y Comunicación para Ingeniería'],
  3:['Ecuaciones Diferenciales','Cálculo en Varias Variables','Estadística y Probabilidades para Ingeniería','Métodos de Optimización','Inglés 1','Ética Cristiana'],
  4:['Señales y Sistemas','Laboratorio de Mediciones','Electromagnetismo','Teoría de Circuitos 1','Inglés 2'],
  5:['Control Automático','Circuitos Electrónicos','Ingeniería Económica y Formulación de Proyectos','Teoría de Circuitos 2','Inglés 3'],
  6:['Gestión de Proyectos Eléctricos y Electrónicos','Automatización Industrial','Conversión Electromecánica de la Energía','Electrónica de Potencia','Proyectos de Iluminación','Inglés 4'],
  7:['Proyectos de Energías Renovables y Eficiencia Energética','Sistemas Eléctricos de Potencia','Máquinas Eléctricas','Accionamientos de Máquinas','Laboratorio Eléctrico'],
  8:['Distribución Eléctrica','Protecciones de Sistemas Eléctricos','Proyectos en Media y Baja Tensión','Proyecto de Titulación'],
};

// Ingeniería Electrónica · https://www.pucv.cl/pucv/site/docs/20150612/20150612164228/ingenieria_electronica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-ELECTRONICA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Ingeniería Eléctrica y Electrónica','Introducción a la Física','Desarrollo Integral y Comunicación para Ingeniería','Antropología Cristiana'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Física para Ingeniería','Ética Cristiana'],
  3:['Ecuaciones Diferenciales','Cálculo en Varias Variables','Física General: Ondas y Termodinámica','Estadística y Probabilidades para Ingeniería','Programación','Inglés 1'],
  4:['Señales y Sistemas','Laboratorio de Mediciones','Electromagnetismo','Teoría de Circuitos 1','Programación Numérica','Inglés 2'],
  5:['Control Automático','Sistemas Digitales','Análisis y Procesamiento de Señales','Teoría de Circuitos 2','Inglés 3'],
  6:['Laboratorio de Control','Circuitos Electrónicos','Telecomunicaciones y Protocolos','Fundamentos de Máquinas Eléctricas','Programación 2','Inglés 4'],
  7:['Automatización Industrial','Robótica e Inteligencia Artificial','Redes de Computadores','Electrónica de Potencia','Ingeniería Económica y Formulación de Proyectos'],
  8:['Proyecto de Titulación','Sensores y Sistemas Embebidos','Gestión de Proyectos Eléctricos y Electrónicos','Innovación y Emprendimiento'],
};

// Ingeniería en Construcción · https://www.pucv.cl/pucv/site/docs/20150612/20150612162210/ingenieria_en_construccion_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-EN-CONSTRUCCION']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Física','Introducción a la Ingeniería en Construcción','Desarrollo Integral y Comunicación para Ingeniería','Antropología Cristiana'],
  2:['Cálculo Diferencial e Integral','Física para Ingeniería','Química de los Materiales y Aplicación Ambiental','Dibujo de Ingeniería 1'],
  3:['Álgebra Lineal','Materiales de Construcción','Dibujo de Ingeniería 2','Práctica 1','Ética Cristiana','Inglés 1'],
  4:['Hidráulica','Estadística y Probabilidad','Tecnología del Hormigón','Topografía','Inglés 2'],
  5:['Medio Ambiente y Sustentabilidad','Hidrología','Contratos y Administración de Empresas','Estructuras 1','Edificación 1','Inglés 3'],
  6:['Obras Sanitarias','Aseguramiento de la Calidad','Mecánica de Suelos 1','Estructuras 2','Edificación 2','Inglés 4'],
  7:['Investigación de Operaciones','Gestión Financiera en la Construcción','Mecánica de Suelos 2','Estructuras 3','Equipamiento de Edificios','Práctica 2'],
  8:['Evaluación de Proyectos','Caminos 1','Obras de Infraestructura','Programación y Gestión de Proyectos'],
  9:['Taller de Título','Caminos 2','Práctica 3'],
};

// Ingeniería en Informática · https://www.pucv.cl/pucv/site/docs/20210830/20210830165011/ingenieria_informatica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-EN-INFORMATICA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Fundamentos de Algoritmos','Introducción a la Ingeniería Informática','Bienestar y Aprendizaje Universitario','Antropología Cristiana'],
  2:['Álgebra Lineal','Cálculo Diferencial e Integral','Fundamentos de Programación','Desarrollo Integral y Comunicación para Ingeniería','Ética Cristiana'],
  3:['Física para Ingeniería','Estadística Computacional','Hardware y Sistemas Operativos','Estructura de Datos'],
  4:['Redes de Computadores','Base de Datos','Programación Avanzada','Ingeniería de Software','Inglés 1'],
  5:['Economía y Finanzas','Inteligencia Artificial','Modelamiento de Software','Ingeniería de Requerimientos','Inglés 2'],
  6:['Optimización','Taller de Base de Datos','Ingeniería Web y Móvil','Experiencia del Usuario','Inglés 3'],
  7:['Taller de Ingeniería de Software','Ciberseguridad','Seminario de Título','Tecnologías Emergentes','Inglés 4'],
  8:['Negocios, Innovación y Emprendimiento','Proyecto de Título','Legislación, Ética y Tecnología'],
};

// Ingeniería Mecánica · https://www.pucv.cl/pucv/site/docs/20150612/20150612170922/ingenieria_mecanica_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-MECANICA']={
  1:['Fundamentos de Matemáticas para Ingeniería','Introducción a la Física','Introducción a la Ingeniería Mecánica','Desarrollo Integral y Comunicación para Ingeniería','Antropología Cristiana'],
  2:['Cálculo Diferencial e Integral','Física para Ingeniería','Dibujo para Mecánica','Programación Algorítmica'],
  3:['Cálculo en Varias Variables','Álgebra Lineal','Mediciones y Metrología','Ciencia de los Materiales','Ética Cristiana'],
  4:['Ecuaciones Diferenciales','Mecánica 1 (Estática)','Materiales para Ingeniería','Estadística Aplicada','Inglés 1'],
  5:['Electrotecnia y Máquinas Eléctricas','Mecánica 2 (Dinámica)','Máquinas Herramientas','Termodinámica Aplicada','Inglés 2'],
  6:['Procesos de Fabricación','Control Automático de Sistemas Mecánicos','Resistencia de Materiales','Mecánica de Fluidos Aplicada','Inglés 3'],
  7:['Administración de la Producción y Control de Pérdidas','Administración de Recursos Humanos','Elementos de Máquinas','Transferencia de Calor Aplicada','Inglés 4'],
  8:['Mantenimiento y Confiabilidad','Evaluación de Proyectos','Mecatrónica','Motores de Combustión Interna','Máquinas de Fluidos','Tecnologías Energéticas'],
  9:['Administración del Mantenimiento','Proyecto Integral de Ingeniería'],
};

// Ingeniería Civil en Construcción Plan Complementario · https://www.pucv.cl/pucv/site/docs/20221115/20221115150412/ingenieria_civil_en_construccion___plan_complementario_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL-EN-CONSTRUCCION-PLAN-COMPLEMENTARIO']={
  1:['Dinámica de Estructuras','Construcción de Acero','Construcción de Hormigón Armado','Obras de Infraestructuras'],
  2:['Construcción Sismo Resistente','Administración y Aspectos Legales de la Construcción','Proyecto de Obras de Infraestructuras','Project Management 2'],
};

// Ingeniería en Bioprocesos Plan Complementario · https://www.pucv.cl/pucv/site/docs/20240816/20240816102142/ingenieria_en_bioprocesos___plan_complementario_act.pdf
MALLAS_PUCV_EXTRA['PUCV-INGENIERIA-EN-BIOPROCESOS-PLAN-COMPLEMENTARIO']={
  1:['Seguridad Industrial','Tópicos de Dirección de Proyectos','Seguridad Alimentaria','Industria Sostenible'],
  2:['Trabajo de Titulación'],
};

// Administración Pública · https://www.pucv.cl/pucv/site/docs/20240816/20240816105538/administracion_publica_act.pdf
MALLAS_PUCV_EXTRA['PUCV-ADMINISTRACION-PUBLICA']={
  1:['Administración General','Comunicación Efectiva en las Organizaciones','Fundamentos del Marco Jurídico de la Administración Pública','Realidades Sociopolíticas y Democracia','Matemáticas 1','TIC en la Administración Pública'],
  2:['Fundamentos de la Administración Pública','Desarrollo del Talento Humano en las Organizaciones','Derecho Constitucional e Internacional','Análisis de la Realidad Social y Política en Chile','Matemáticas 2','Gestión de Datos'],
  3:['Ciencias Políticas','Políticas de Igualdad, Inclusión y Perspectiva de Género','Derecho Administrativo 1','Estadística 1','Planificación y Control en la Administración Pública','Fundamentos Económicos y Economía Social'],
  4:['Gestión Pública','Derecho Administrativo 2','Estatuto Administrativo','Metodología de la Investigación Cualitativa','Estadística 2','Sistemas de Información de la Administración Pública','Taller de Formación Práctica Inicial'],
  5:['Estructuras Gubernamentales y Descentralización','Procesos y Procedimientos en el Ámbito Público','Metodología de la Investigación Cuantitativa','Contabilidad Gubernamental','Gestión de Riesgos en la Administración Pública','Inglés 1','Antropología Cristiana'],
  6:['Innovación y Modernización de la Administración del Estado','Normativa Ambiental','Análisis Global de Problemas Públicos','Gestión Financiera y Presupuestaria del Estado','Big Data y Análisis Predictivo en la Administración Pública','Inglés 2','Ética Cristiana'],
  7:['Desarrollo y Gestión Territorial','Derechos Humanos para la Administración Pública','Ética, Probidad y Transparencia en la Administración Pública','Gestión de Políticas Públicas','Formulación y Evaluación de Proyectos Sociales','Inglés 3'],
  8:['Planificación Estratégica de las Organizaciones Públicas','Habilidades Directivas en la Administración Pública','Fiscalización y Auditorias','Contratos, Licitaciones y Compras Públicas','Gestión de Proyectos','Taller de Formación Práctica Final','Inglés 4'],
};

// Administración Pública Vespertina · https://www.pucv.cl/pucv/site/docs/20250826/20250826142745/administracion_publica_vespertina_act.pdf
MALLAS_PUCV_EXTRA['PUCV-ADMINISTRACION-PUBLICA-VESPERTINA']={
  1:['Administración General','Comunicación Efectiva en las Organizaciones','Fundamentos del Marco Jurídico de la Administración Pública','Realidades Sociopolíticas y Democracia','Matemáticas 1','TIC en la Administración Pública'],
  2:['Fundamentos de la Administración Pública','Desarrollo del Talento Humano en las Organizaciones','Derecho Constitucional e Internacional','Análisis de la Realidad Social y Política en Chile','Matemáticas 2','Gestión de Datos'],
  3:['Ciencias Políticas','Políticas de Igualdad, Inclusión y Perspectiva de Género','Derecho Administrativo 1','Estadística 1','Planificación y Control en la Administración Pública','Fundamentos Económicos y Economía Social'],
  4:['Gestión Pública','Derecho Administrativo 2','Estatuto Administrativo','Metodología de la Investigación Cualitativa','Estadística 2','Sistemas de Información de la Administración Pública','Taller de Formación Práctica Inicial'],
  5:['Estructuras Gubernamentales y Descentralización','Procesos y Procedimientos en el Ámbito Público','Metodología de la Investigación Cuantitativa','Contabilidad Gubernamental','Gestión de Riesgos en la Administración Pública','Inglés 1','Antropología Cristiana'],
  6:['Innovación y Modernización de la Administración del Estado','Normativa Ambiental','Análisis Global de Problemas Públicos','Gestión Financiera y Presupuestaria del Estado','Big Data y Análisis Predictivo en la Administración Pública','Inglés 2','Ética Cristiana'],
  7:['Desarrollo y Gestión Territorial','Derechos Humanos para la Administración Pública','Ética, Probidad y Transparencia en la Administración Pública','Gestión de Políticas Públicas','Formulación y Evaluación de Proyectos Sociales','Inglés 3'],
  8:['Planificación Estratégica de las Organizaciones Públicas','Habilidades Directivas en la Administración Pública','Fiscalización y Auditorias','Contratos, Licitaciones y Compras Públicas','Gestión de Proyectos','Taller de Formación Práctica Final','Inglés 4'],
};

// Animación Digital · https://www.pucv.cl/pucv/site/docs/20240816/20240816104634/animacion_digital_act.pdf
MALLAS_PUCV_EXTRA['PUCV-ANIMACION-DIGITAL']={
  1:['Dibujo','Herramientas del Arte Digital','Fundamentos de la Animación','Storyboard y Animatic','Pensamiento Visual','Matemática Aplicada'],
  2:['Bocetaje','Dibujo Digital','Animación Cut Out','Diseño de Personajes y Entorno','Storytelling y Lenguaje Audiovisual','Habilidades Comunicativas'],
  3:['Figura Humana','Concept Art','Animación Cuadro a Cuadro','Actuación','Estilos Sonoros','Narrativa Creativa y Desarrollo de Guión 1','Comunicación Creativa'],
  4:['Acting y Lip Sync','Diseño Sonoro 1','Narrativa Creativa y Desarrollo de Guión 2','Fundamentos de la Innovación y Nuevos Medios','Innovación y Emprendimiento','Taller de Formación Práctica Inicial'],
  5:['Animación 3D 1','Modelado','Diseño Sonoro 2','Ética y Aspectos Legales','Inglés 1','Antropología Cristiana'],
  6:['Animación 3D 2','Rigging 3D','Herramientas de Producción','Taller de Materiales y Stop Motion','Costos, Presupuestos y Distribución','Inglés 2','Ética Cristiana'],
  7:['Animación 3D 3','Iluminación y Texturizado','Posproducción, Montaje y Vfx','Taller de Animación Experimental','Marketing para Medios Audiovisuales','Inglés 3'],
  8:['Dirección de Arte','Liderazgo y Habilidades Directivas','Proyecto Final Integrado en Animación Digital','Inglés 4'],
};

// Desarrollo de Videojuegos y Simulación Virtual · https://www.pucv.cl/pucv/site/docs/20261111/20261111100958/desarrollo_de_videojuegos_y_simulacion_virtual_act.pdf
MALLAS_PUCV_EXTRA['PUCV-DESARROLLO-DE-VIDEOJUEGOS-Y-SIMULACION-VIRTUAL']={
  1:['Fundamentos de la Programación','Gestión de Hardware y Sistema Operativo','Prototipado de Software Interactivo','Base de Datos','Matemáticas para el Razonamiento Lógico'],
  2:['Desarrollo Web','Programación Orientada a Objetos','Modelamiento de Software','Sistemas Operativos','Álgebra Lineal'],
  3:['Ética y Seguridad en Sistemas Informáticos','Fundamentos del Desarrollo de Videojuegos','Ética y Diseño Narrativo en Videojuegos','Design Thinking','Administración Organizacional Sustentable'],
  4:['Aplicaciones para Plataformas Portátiles','Audio y Música para Productos Interactivos','Diseño de Interfaz 2D','Economía para los Negocios','Taller de Formación Práctica'],
  5:['Testing de Aplicaciones de Software','Metodología de Desarrollo de Software','Programación de Videojuegos','Producción Digital 2D','Costos y Presupuestos','Procesos de Contextualización Social','Inglés 1'],
  6:['Simulación 2D','Algoritmos y Complejidad Computacional','Taller de Videojuegos','Diseño de Interfaz para Productos 3D','Ética y Negocios en Productos Interactivos','Inglés 2','Antropología Cristiana'],
  7:['Simulación 3D','Realidad Virtual','Inteligencia Artificial para Videojuegos','Animación 2D y 3D','Innovación y Emprendimiento','Inglés 3'],
  8:['Ética y Calidad en Videojuegos','Proyecto Final de Innovación y Emprendimiento en Desarrollo de Productos Interactivos','Ética Cristiana','Inglés 4'],
};

// Fotografía Profesional · https://www.pucv.cl/pucv/site/docs/20241111/20241111133458/fotografia_profesional_act.pdf
MALLAS_PUCV_EXTRA['PUCV-FOTOGRAFIA-PROFESIONAL']={
  1:['Taller Inicial de la Imagen','Técnicas de la Fotografía','Técnica Análoga 1','Revelado Digital Fotográfico','Historia de la Fotografía','Aspectos Legales de la Fotografía','Antropología Cristiana'],
  2:['Taller Fotográfico: Luz Natural - Autoral','Técnicas de Iluminación Natural','Técnica Análoga 2','Posproducción Digital Fotográfica','Historia de la Fotografía Latinoamericana y Chilena','Matemáticas para el Razonamiento Lógico','Ética Cristiana'],
  3:['Taller Fotográfico: Luz Natural - Comercial','Técnicas de Iluminación Estudio','Técnicas Audiovisuales','Posproducción Digital Audiovisual','Teoría y Estética Fotográfica','Administración Organizacional Sustentable','Inglés 1'],
  4:['Taller Fotográfico: Uso Flash de Estudio','Taller de Proyecto Audiovisual Inicial','Técnica Fotográfica Publicitaria','Laboratorio de Impresión','Historia Audiovisual','Economía para los Negocios','Inglés 2'],
  5:['Proyecto Fotográfico Comercial','Taller de Proyecto Audiovisual Final','Técnica Fotográfica Documental','Posproducción Digital Avanzada','Cultura y Comunicación Visual','Costos y Presupuestos','Inglés 3'],
  6:['Proyecto Fotográfico Documental','Técnicas Fotográficas Avanzadas','Técnicas Experimentales Gran Formato','Transmedialidad de la Imagen','Innovación y Emprendimiento','Inglés 4'],
  7:['Taller de Proyecto Autoral Fotolibro','Técnicas Experimentales Emulsiones','Inteligencia Artificial','Medios de Comunicación','Ética y Modelo de Negocios'],
  8:['Taller de Proyecto Autoral Exposición','Portafolio Profesional','Nuevas Tecnologías','Formulación de Proyectos y Mercado'],
};

// Ilustración · https://www.pucv.cl/pucv/site/docs/20241111/20241111131145/ilustracion_act__1_.pdf
MALLAS_PUCV_EXTRA['PUCV-ILUSTRACION']={
  1:['Taller de Ilustración y Composición Visual 1','Historia del Arte','Imagen y Color Digital','Técnicas Gráficas 1','Forma, Composición y Espacio','Croquis y Dibujo','Aspectos Legales de la Ilustración','Antropología Cristiana'],
  2:['Taller de Ilustración y Composición Visual 2','Diseño e Ilustración','Maquetación Digital','Técnicas Gráficas 2','Teoría del Color','Dibujo y Representación Espacial','Matemáticas para el Razonamiento Lógico','Ética Cristiana'],
  3:['Taller de Ilustración y Narración Visual','Guión y Cómic','Vanguardias y Estéticas Contemporáneas','Imagen y Color Digital Aplicado','Técnicas de Estampado e Impresión','Dibujo y Representación de Figura Humana 1','Administración Organizacional Sustentable','Inglés 1'],
  4:['Taller de Ilustración Publicitaria y Medios','Storyboard','Tendencias y Estilos de la Ilustración','Pintura Digital','Dibujo y Representación de Figura Humana 2','Economía para los Negocios','Inglés 2'],
  5:['Taller de Ilustración Artística','Cómic y Narrativa Gráfica 1','Fotorretoque y Edición Digital','Tipografía','Dibujo Anatómico y Científico','Costos y Presupuestos','Inglés 3'],
  6:['Taller de Ilustración y Lenguajes Combinados','Cómic y Narrativa Gráfica 2','Diseño Editorial 1','Lettering','Innovación y Emprendimiento','Proyecto de Vinculación con el Medio','Inglés 4'],
  7:['Diseño Editorial 2','Sistemas y Tecnologías de Impresión','Ética y Modelo Negocios','Taller de Anteproyecto Final'],
  8:['Identidad Profesional y Autogestión','Proyecto de Ilustración Final'],
};

// Producción Musical · https://www.pucv.cl/pucv/site/docs/20241111/20241111132639/produccion_musical_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PRODUCCION-MUSICAL']={
  1:['Fundamentos de la Producción Musical','Teoría Musical 1','Cultura Musical 1','Piano Funcional 1','Fundamentos de Sistemas de Sonido','Aspectos Legales de la Producción Musical','Antropología Cristiana'],
  2:['Fundamentos de la Producción Ejecutiva','Teoría Musical 2','Edición Digital de Partituras','Cultura Musical 2','Piano Funcional 2','Audio Digital y Midi','Matemáticas para el Razonamiento Lógico','Inglés 1'],
  3:['Producción Musical 1','Teoría Musical 3','Armonía 1','Música Popular 1','Piano Funcional 3','Estación de Trabajo de Audio Digital','Administración Organizacional Sustentable','Inglés 2'],
  4:['Producción Musical 2','Producción Ejecutiva','Armonía 2','Música Popular 2','Estudio de Grabación 1','Economía para los Negocios','Inglés 3'],
  5:['Producción Musical 3','Producción y Gestión Cultural','Composición y Análisis Musical 1','Instrumentación y Orquestación','Estudio de Grabación 2','Costos y Presupuestos','Inglés 4'],
  6:['Producción Musical 4','Investigación de Industrias Musicales','Composición y Análisis Musical 2','Ensamble Instrumental','Fundamentos de Mezcla','Innovación y Emprendimientos'],
  7:['Composición y Análisis Musical 3','Ética y Modelo de Negocios','Management Artístico','Proyecto de Producción Musical Inicial','Ética Cristiana'],
  8:['Dirección Coral e Instrumental','Formulación de Proyectos','Proyecto de Producción Musical Final'],
};

// Publicidad · https://www.pucv.cl/pucv/site/docs/20240816/20240816111630/publicidad_act.pdf
MALLAS_PUCV_EXTRA['PUCV-PUBLICIDAD']={
  1:['Creatividad Visual','Fundamentos de la Comunicación','Fundamentos del Marketing','Matemáticas Aplicadas a la Publicidad','Herramientas Tecnológicas','Antropología Cristiana'],
  2:['Producción Gráfica','Semiología','Fundamentos de la Publicidad','Estadística','Diseño y Edición Digital'],
  3:['Dirección de Arte','Comunicación Social','Psicología del Consumidor','Fundamentos de la Investigación de Mercado','Fotografía Digital Publicitaria','Ética Cristiana'],
  4:['Redacción Creativa / Storytelling','Audiencias y Segmentación','Ética y Responsabilidad Social','Gestión de Datos para Estrategias Publicitarias','Lenguaje Audiovisual'],
  5:['Plataforma y Medios Digitales','Branding','Producción Audiovisual','Nuevas Tecnologías y Publicidad','Taller de Formación Práctica','Inglés 1'],
  6:['Dirección Creativa','Publicidad Digital','Marketing Digital','Ética y Derecho Digital','Metodologías de la Innovación','Inglés 2'],
  7:['Campaña Creativa','Publicidad e Inteligencia Artificial','Comunicaciones Integradas de Marketing','Producción Digital en Vivo','Innovación y Emprendimiento','Inglés 3'],
  8:['Publicidad Sostenible','Gestión y Reputación Corporativa','Gestión de Proyectos Publicitarios','Proyecto Publicitario Final de Innovación y Emprendimiento','Inglés 4'],
};

// Siglas de los programas de asignatura que publica la escuela (eic.pucv.cl),
// una tabla por malla. Solo siglas: los créditos cambiarían el promedio general
// y van aparte. Detalle: docs/mallas-pucv.md.
var SIGLAS_PUCV_EXTRA={};
SIGLAS_PUCV_EXTRA['PUCV-INGENIERIA-CIVIL']={
  'Desafíos en Ingeniería Civil':'CIV1001', 'Introducción a la Geometría':'CIV1002', 'Introducción a la Física':'FIS1035',
  'Fundamentos de Matemáticas para Ingeniería':'MAT1001', 'Comunicación Efectiva y Desarrollo Profesional e Integral':'FIN100296', 'Programación Aplicada':'CIV1006',
  'Álgebra Lineal':'MAT1004', 'Física para Ingeniería':'FIS1002', 'Cálculo Diferencial e Integral':'MAT1002',
  'Mecánica Estática':'CIV2012', 'Materiales de Ingeniería':'CIV2013', 'Física General Termodinámica y Ondas':'FIS1037',
  'Cálculo en Varias Variables':'MAT1003', 'Herramientas de Modelado y Topografía':'CIV2010', 'Mecánica Dinámica':'CIV2017',
  'Física General Electromagnetismo':'FIS1038', 'Ecuaciones Diferenciales':'MAT1005', 'Procesos y Técnicas de Construcción':'CIV2021',
  'Probabilidad y Estadística':'CIV3025', 'Mecánica de Sólidos':'CIV3022', 'Mecánica de Fluidos':'CIV3023',
  'Economía':'CIV3024', 'Geomecánica':'CIV3028', 'Análisis Estructural':'CIV3029',
  'Hidráulica':'CIV3030', 'Métodos Numéricos':'CIV3031', 'Mecánica de Suelos':'CIV4034',
  'Diseño en Acero':'CIV4035', 'Hidrología':'CIV4036', 'Preparación y Evaluación de Proyectos':'CIV4037',
  'Diseño de Caminos':'CIV4042', 'Hormigón Armado':'CIV4040', 'Ingeniería Sísmica':'CIV4041',
  'Planificación y Control de Proyectos':'CIV4043', 'Mecánica de Suelos Aplicada':'CIV5046', 'Ingeniería Sanitaria':'CIV5047',
  'Legislación Aplicada':'CIV5050', 'Seminario de Ingeniería Civil 1':'CIV5051', 'Proyecto Integrador':'CIV5052',
  'Seminario de Ingeniería Civil 2':'CIV6055',
};
