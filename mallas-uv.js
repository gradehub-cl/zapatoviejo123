// Mallas curriculares UV, una por carrera. Se carga BAJO DEMANDA igual que las
// de las otras universidades: solo le sirve a quien estudia en la Universidad de
// Valparaíso.
//
// Derecho sale de su PDF (leído el 2026-12-26); el resto, del «Plan de estudios»
// de cada ficha de admision.uv.cl/carreras (leídas el 2027-01-02). Administración
// Pública queda sin malla: su ficha no respondió.
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-uv.md.
var MALLAS_UV_EXTRA={};

// ─── Facultad de Derecho y Ciencias Sociales ──────────────────────────────────
MALLAS_UV_EXTRA['UV-DERECHO']={
  1:['Derecho Romano','Economía','Introducción al Derecho: Órdenes Normativos y Fuentes del Derecho','Teoría Política','Taller de Comunicación y Competencias de Autorregulación','Introducción a la Filosofía Jurídica y Moral','Taller de Inglés I'],
  2:['Historia del Derecho','Derecho Económico: Regulación Económica','Introducción al Derecho: Ordenamiento Jurídico e Interpretación','Historia Institucional de Chile','Lectura Crítica y Autorregulación','Taller de Derecho y Tecnología','Taller de Inglés II','Taller de Integración I'],
  3:['Derecho Civil: Teoría del Acto Jurídico','Derecho Económico: Orden Público Económico','Derecho Procesal Civil: Introducción al Derecho Procesal','Derecho Constitucional: Principios Constitucionales y Derechos Fundamentales','Derecho Internacional Público: La Sociedad Internacional y su Ordenamiento Jurídico','Taller de Inglés III'],
  4:['Derecho Civil: Bienes','Resolución Alternativa de Conflictos','Derecho Procesal Civil: Instituciones Básicas del Procedimiento','Derecho Constitucional Orgánico','Derecho Penal: Introducción al Derecho Penal y a la Teoría del Delito','Derecho Internacional Público: Derecho de la Cooperación Internacional','Taller de Integración II'],
  5:['Derecho Civil: Obligaciones','Derecho Individual del Trabajo','Derecho Procesal Civil: Procedimientos Declarativos','Derecho Administrativo: Organización y Actividad Administrativa','Derecho Penal: Teorías del Delito y de la Pena','Taller de Técnicas en Elaboración de Normas'],
  6:['Derecho Civil: Fuentes de las Obligaciones','Derecho Colectivo del Trabajo','Derecho Procesal Civil: Recursos y Ejecución','Derecho Administrativo: Control y Responsabilidad de la Administración','Derecho Penal: Delitos contra Bienes Jurídicos del Individuo','Sociología Jurídica'],
  7:['Derecho Civil: Derecho de Familia','Derecho Comercial: Actos Mercantiles y Organización Jurídica de la Empresa','Derecho Procesal Penal','Derecho Tributario: Los Tributos','Derecho Penal: Delitos contra Bienes Jurídicos de la Sociedad y del Estado'],
  8:['Derecho Civil: Derecho Sucesorio','Derecho Comercial: Contratos Mercantiles y Títulos de Crédito','Litigación Oral','Derecho Tributario: Impuestos a la Renta y a las Ventas y Servicios','Taller de Integración III','Taller de Integración Perfil Sello UV I'],
  9:['Seminario de Licenciatura I','Filosofía del Derecho','Clínica Jurídica','Taller de Integración Perfil Sello UV II'],
  10:['Seminario Integración','Taller de Inserción Profesional','Seminario de Licenciatura II'],
};

// Administración Hotelera y Gastronómica: https://admision.uv.cl/carreras/administracion-hotelera-y-gastronomica
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-ADMINISTRACION-HOTELERA-GASTRONOMICA']={
  1:['Administración I','Matemáticas','Introducción a la Restauración y Servicio','Higiene y Manipulación de Alimentos','Introducción a la Hotelería','Taller de Autorregulación','Inglés Inicial'],
  2:['Contabilidad Financiera','Administración II','Química de los Alimentos','Cocina Institucional','Turismo','Comunicación y Tecnologías de la Información','Inglés I'],
  3:['Contabilidad de Costos','Gestión de Personas','Economía','Cocina Chilena y Regional','Gestión de Alojamientos','Taller de Integración de Primer Ciclo','Inglés II'],
  4:['Finanzas','Marketing de la Hospitalidad','Aspectos Legales de la Industria de la Hospitalidad','Cocina Internacional','Estadística Aplicada','Gestión de Reservas y Recepción','Inglés III'],
  5:['Administración de la Producción y Operaciones','Taller de Emprendimiento','Enología, Bar y Servicio','Nutrición','Gestión de Eventos y Banquetes','Taller de Integración de Perfil de Egreso UV I','Inglés IV'],
  6:['Gestión de Alimentos y Bebidas','Gestión de Operaciones Hoteleras','Pastelería','Gestión de Calidad en Empresas de la Hospitalidad','Taller de Integración Perfil de Egreso UV II','Práctica Intermedia','Inglés V'],
};

// Administración Hotelera y Gastronómica mención Gestión de Empresas Gastronómicas: https://admision.uv.cl/carreras/administracion-hotelera-y-gastronomica
MALLAS_UV_EXTRA['UV-ADMINISTRACION-HOTELERA-GASTRONOMICA-GESTION-EMPRESAS-GASTRONOMICAS']={
  1:['Administración I','Matemáticas','Introducción a la Restauración y Servicio','Higiene y Manipulación de Alimentos','Introducción a la Hotelería','Taller de Autorregulación','Inglés Inicial'],
  2:['Contabilidad Financiera','Administración II','Química de los Alimentos','Cocina Institucional','Turismo','Comunicación y Tecnologías de la Información','Inglés I'],
  3:['Contabilidad de Costos','Gestión de Personas','Economía','Cocina Chilena y Regional','Gestión de Alojamientos','Taller de Integración de Primer Ciclo','Inglés II'],
  4:['Finanzas','Marketing de la Hospitalidad','Aspectos Legales de la Industria de la Hospitalidad','Cocina Internacional','Estadística Aplicada','Gestión de Reservas y Recepción','Inglés III'],
  5:['Administración de la Producción y Operaciones','Taller de Emprendimiento','Enología, Bar y Servicio','Nutrición','Gestión de Eventos y Banquetes','Taller de Integración de Perfil de Egreso UV I','Inglés IV'],
  6:['Gestión de Alimentos y Bebidas','Gestión de Operaciones Hoteleras','Pastelería','Gestión de Calidad en Empresas de la Hospitalidad','Taller de Integración Perfil de Egreso UV II','Práctica Intermedia','Inglés V'],
  7:['Formulación y Evaluación de Proyectos Gastronómicos','Metodología de la Investigación','Pastelería Avanzada y Panificación','Culinario Integrado','Taller de Integración Perfil de Egreso UV III','Inglés VI'],
  8:['Seminario de Tesis','Habilidades Gerenciales y Ética en los Negocios Gastronómicos','Inglés Conversacional Avanzado'],
  9:['Práctica Profesional e Introducción a la Empleabilidad'],
};

// Administración Hotelera y Gastronómica mención Gestión de Empresas Hoteleras: https://admision.uv.cl/carreras/administracion-hotelera-y-gastronomica
MALLAS_UV_EXTRA['UV-ADMINISTRACION-HOTELERA-GASTRONOMICA-GESTION-EMPRESAS-HOTELERAS']={
  1:['Administración I','Matemáticas','Introducción a la Restauración y Servicio','Higiene y Manipulación de Alimentos','Introducción a la Hotelería','Taller de Autorregulación','Inglés Inicial'],
  2:['Contabilidad Financiera','Administración II','Química de los Alimentos','Cocina Institucional','Turismo','Comunicación y Tecnologías de la Información','Inglés I'],
  3:['Contabilidad de Costos','Gestión de Personas','Economía','Cocina Chilena y Regional','Gestión de Alojamientos','Taller de Integración de Primer Ciclo','Inglés II'],
  4:['Finanzas','Marketing de la Hospitalidad','Aspectos Legales de la Industria de la Hospitalidad','Cocina Internacional','Estadística Aplicada','Gestión de Reservas y Recepción','Inglés III'],
  5:['Administración de la Producción y Operaciones','Taller de Emprendimiento','Enología, Bar y Servicio','Nutrición','Gestión de Eventos y Banquetes','Taller de Integración de Perfil de Egreso UV I','Inglés IV'],
  6:['Gestión de Alimentos y Bebidas','Gestión de Operaciones Hoteleras','Pastelería','Gestión de Calidad en Empresas de la Hospitalidad','Taller de Integración Perfil de Egreso UV II','Práctica Intermedia','Inglés V'],
  7:['Formulación y Evaluación de Proyectos Hoteleros','Metodología de la Investigación','Gestión de Servicio al Cliente','Gestión de Ingresos y Ventas Hoteleras','Taller de Integración Perfil de Egreso UV III','Inglés VI'],
  8:['Seminario de Tesis','Habilidades Gerenciales y Ética en los Negocios Hoteleros','Inglés Conversacional Avanzado'],
  9:['Práctica Profesional e Introducción a la Empleabilidad'],
};

// Arquitectura: https://admision.uv.cl/carreras/arquitectura
// Fuera las líneas que elige cada taller de 7.° a 9.°.
MALLAS_UV_EXTRA['UV-ARQUITECTURA']={
  1:['Taller Integrado 1','Taller de Autorregulación'],
  2:['Taller Integrado 2','Taller de Nivelación, Comunicación y Lenguaje'],
  3:['Taller Integrado 3','Nivelación Inglés'],
  4:['Taller Integrado 4'],
  5:['Taller Integrado 5'],
  6:['Taller Integrado 6','Práctica de Vinculación con el Medio 1'],
  7:['Taller Integrado 7','Obra y Materialidad','Asentamientos Costeros','Arquitecturas de Ciudad','Ciudad y Patrimonio','Arquitectura y Medio Ambiente','Planificación Urbana Integral','Práctica de Vinculación con el Medio 2'],
  8:['Taller Integrado 8'],
  9:['Taller Integrado 9'],
  10:['Taller Integrado Tema de Arquitectura'],
  11:['Taller Integrado de Titulación 1','Gestión Profesional','Práctica Profesional'],
  12:['Taller Integrado de Titulación 2'],
};

// Auditoría: https://admision.uv.cl/carreras/auditoria
MALLAS_UV_EXTRA['UV-AUDITORIA']={
  1:['Introducción a la Contabilidad','Normativa Empresarial I','Gestión de Organizaciones I','Lengua Materna y Autorregulación','Matemáticas I'],
  2:['Contabilidad Financiera','Normativa Empresarial II','Gestión de Organizaciones II','Introducción a la Auditoría','Economía I','Matemáticas II'],
  3:['Normativa Contable IFRS','Normativa Tributaria','TIC para los Negocios','Control Interno y Gestión de Riesgos','Economía II','Estadística'],
  4:['Normativa Contable NICSP','Impuestos I','Fundamentos de Auditoría','Costos para la Toma de Decisiones I','Estadística para los Negocios','Inglés I'],
  5:['Bases y Aplicación de Ciencias de Datos','Tributación Aplicada I','Gestión de Capital Humano','Costos para la Toma de Decisiones II','Inglés II','Taller de Integración Perfil UV I'],
  6:['Contabilidad Avanzada I','Impuestos II','Gestión Comercial','Ejecución de Proyectos de Auditoría','Introducción a las Finanzas','Inglés III','Taller de Integración Perfil UV II'],
  7:['Contabilidad Avanzada II','Tributación Aplicada II','Gestión de Operaciones','Auditoría de Sistemas','Finanzas Corporativas','Inglés IV','Proyecto de Investigación','Práctica Temprana'],
  8:['Contabilidad Avanzada III','Gestión Tributaria','Planificación y Control de Gestión','Auditoría de Estados Financieros','Gestión Financiera','Investigación Aplicada'],
  9:['Formulación y Evaluación de Proyectos de','Inversión','Dirección Gerencial','Práctica Profesional'],
  10:['Taller de Integración Profesional'],
};

// Biología Marina: https://admision.uv.cl/carreras/biologia-marina
MALLAS_UV_EXTRA['UV-BIOLOGIA-MARINA']={
  1:['Introducción a la Biología Marina','Biología Celular','Química General','Álgebra y Geometría Analítica','Herramientas Computacionales','Autorregulación'],
  2:['Inglés Instrumental','Biología del Desarrollo','Química Orgánica','Cálculo Diferencial e Integral','Física Mecánica','Comunicación en Lengua Materna'],
  3:['Zoología de Invertebrados Marinos','Botánica Marina','Creatividad, Innovación y Emprendimiento','Estadística Descriptiva y Probabilidades','Termodinámica y Ondas','Comunicación en Lengua Inglesa'],
  4:['Zoología de Vertebrados Marinos','Oceanografía Geológica','Bioquímica','Estadística Inferencial','Oceanografía Física Descriptiva'],
  5:['Fisiología Animal','Ecología General','Genética Molecular','Filosofía de las Ciencias','Oceanografía Física Dinámica','Oceanografía Química Descriptiva','Taller de Integración del Perfil UV I'],
  6:['Biología de Peces','Análisis de Sistemas Ecológicos','Microbiología Marina','Ficología','Biología de Invertebrados Bentónicos','Oceanografía Química de Procesos','Taller de Integración del Perfil UV II'],
  7:['Metodología de la Investigación','Dinámica y Gestión de Pesquerías','Oceanografía Biológica','Cultivos Marinos Experimentales','Sistemas Bentónicos','Taller de Integración del Perfil UV III'],
  8:['Seminario de Investigación','Legislación y Gestión Ambiental','Educación Ambiental','Acuicultura','Vinculación Laboral'],
  9:['Titulación I','Administración y Gestión Empresarial','Práctica Profesional'],
  10:['Titulación II'],
};

// Cine: https://admision.uv.cl/carreras/cine
MALLAS_UV_EXTRA['UV-CINE']={
  1:['Taller Integrado 1','Taller de Expresión 1','Taller de Autorregulación','Tecnología','Estética e Historia de las Artes 1','Apreciación Cinematográfica','Visionado 1'],
  2:['Taller Integrado 2','Taller de Expresión 2','Fotografía','Estética e Historia de las Artes 2','Problemática Social Contemporánea','Teoría del Relato y la Narración Cinematográfica','Visionado 2'],
  3:['Taller Documental','Taller de Guión 1','Iluminación','Cultura de la Imagen','Historia y Teoría del Cine 1','Teoría del Montaje','Visionado 3'],
  4:['Taller Ficción','Taller de Guión 2','Dirección de Fotografía','Dirección y Técnicas Interpretativas','Historia y Teoría del Cine 2','Teoría del Sonido en el Cine','Inglés'],
  5:['Taller Experimental','Dirección Cinematográfica','Dirección de Producción','Montaje de Imagen y Sonido','Historia y Teoría del Cine 3','Disciplinas de Análisis Fílmico','Práctica Curricular'],
  6:['Taller de Integración Perfil Sello UV I','Cine y Territorio','Dirección de Arte','Sonido y Posproducción Sonora','Seminario de Investigación Cinematográfica','Problemáticas del Cine Contemporáneo','Gestión de Empresas Audiovisuales'],
  7:['Taller de Realización 1','Taller de Tesis','Posproducción de Imagen y FX','Desarrollo de Proyectos Cinematográficos','Práctica Profesional','Taller de Integración Perfil Sello UV II'],
  8:['Taller de Realización 2'],
};

// Diseño: https://admision.uv.cl/carreras/diseno
// Las técnicas que la ficha lista al final son opciones de los laboratorios.
MALLAS_UV_EXTRA['UV-DISENO']={
  1:['Taller de Diseño I','Historia y Teoría de Diseño: Orígenes','Representación Bidimensional I','Composición y Color','Normas de Seguridad','Autorregulación'],
  2:['Taller de Diseño II','Historia y Teoría de Diseño: La Modernidad','Representación Bidimensional II','Materiales y Morfología','Computación','Habilidades Comunicativas'],
  3:['Taller de Diseño III','Teoría del Arte y Diseño Latinoamericano','Comunicación','Estructuras','Laboratorio','Bidimensional','Inglés'],
  4:['Taller de Diseño IV','Teoría del Arte Contemporáneo','Dibujo Técnico','Ergonomía','Laboratorio Tridimensional','Inglés Instrumental'],
  5:['Taller de Productos Diseño I','Cultura y Diseño: Campo Disciplinar','Comunicación Aplicada','Representación Computacional','Laboratorio de Imagen y la Forma','Laboratorio de Figuración del Espacio','TIPE 1'],
  6:['Taller de Productos Diseño II','Cultura y Diseño: El Territorio','Técnicas de Diseño Asistido por Computador','Práctica de Servicio','Laboratorio de Técnicas y Procesos I','Laboratorio de Técnicas y Procesos II','TIPE 2'],
  7:['Taller de Proyectos Diseño I','Formulación de Proyectos','Metodología de la Investigación','Diseño Asistido por Computador','Herramientas para el Emprendimiento','Laboratorio de Técnicas y Procesos III','Laboratorio de Técnicas y Procesos IV','TIPE 3'],
  8:['Taller de Proyectos Diseño II','Investigación en Diseño','Prototipado Digital','Gestión Proyectual','Laboratorio de Prototipos I','Laboratorio de Prototipos II'],
  9:['Taller de Título I','Portafolio','Práctica Profesional'],
  10:['Taller de Título II'],
};

// Ecología: https://admision.uv.cl/carreras/ecologia
MALLAS_UV_EXTRA['UV-ECOLOGIA']={
  1:['Fundamentos de Biología','Fundamentos de Química','Fundamentos de Física','Fundamentos de Matemáticas','Álgebra','Ciencia + Autorregulación'],
  2:['Biología Celular','Química General','Física I','Cálculo I','Lengua Materna','Inglés I'],
  3:['Química Orgánica','Química Inorgánica','Física II','Cálculo II','Biodiversidad','Inglés II'],
  4:['Bioquímica','Biología Molecular','Ecología de Individuos y Poblaciones','Biología del Desarrollo','Fundamentos de Estadística'],
  5:['Ecología de Comunidades y Ecosistemas','Genética y Evolución','Zoología de Invertebrados','Biología Vegetal','Bioestadística','Inglés III'],
  6:['Estudios Ecológicos en Terreno','Microbiología','Zoología de Vertebrados','Fisiología Vegetal','TIPE I'],
  7:['Ecofisiología Animal','Herramientas Prácticas para la Conservación','Cambio Climático','Metodología de la Investigación','TIPE II'],
  8:['Titulación I','Manejo de Recursos y Sostenibilidad','Legislación Ambiental','Ciencia de Datos','Práctica Profesional'],
  9:['Titulación II'],
};

// Educación Parvularia: https://admision.uv.cl/carreras/educacion-parvularia
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-EDUCACION-PARVULARIA']={
  1:['Bases Socioantropológicas y Filosóficas de la Educación','Infancia y Transformaciones de la Modernidad','Desarrollo Personal, Emocionalidad y Autorregulación','Lenguaje y Cognición','Fundamentos y Práctica de la Educación Parvularia','Sensibilidad, Creatividad y Lenguajes Expresivos','Biología Humana'],
  2:['Teorías de la Educación y Corrientes Pedagógicas Contemporáneas','Ética, Valores y Ciudadanía','Construcción de la Identidad Profesional','Lenguajes Artísticos','Profesionalismo y Práctica Inicial I','Bases Neurobiológicas del Ser Humano','Psicología General y del Desarrollo'],
  3:['Currículum en Educación','Psicología del Aprendizaje','Liderazgo y Gestión de Organizaciones','Didáctica de los Lenguajes Artísticos','Profesionalismo y Práctica Inicial II','Didáctica del Desarrollo Personal y Social','Salud y Desarrollo Humano','Taller de Nivelación de Inglés'],
  4:['Evaluación Educativa','Lenguaje y Comunicación','Familia y Derechos de Familia','Didáctica para la Exploración del Entorno Natural','Salud en la Primera Infancia','Motricidad Infantil','Profesionalismo y Práctica Intermedia I','Promoción de la Salud'],
  5:['Métodos de Investigación Cuantitativa','Territorio, Comunidad y Trabajo en Redes','Diversidades, Interculturalidades y Perspectiva de Género','Didáctica del Lenguaje Oral y Escrito','Didáctica para la Comprensión del Entorno Sociocultural','Didáctica de la Motricidad Infantil','Profesionalismo y Práctica Intermedia II'],
  6:['Métodos de Investigación Cualitativa','Proyectos Educativos','Tecnologías e Informática Educativa','Didáctica para el Desarrollo del Pensamiento Matemático','Profesionalismo y Práctica Intermedia III','Diversificación de la Enseñanza','Taller de Integración Perfil UV I'],
};

// Educación Parvularia mención Comunicación y Trastornos del Lenguaje: https://admision.uv.cl/carreras/educacion-parvularia
MALLAS_UV_EXTRA['UV-EDUCACION-PARVULARIA-COMUNICACION-TRASTORNOS-LENGUAJE']={
  1:['Bases Socioantropológicas y Filosóficas de la Educación','Infancia y Transformaciones de la Modernidad','Desarrollo Personal, Emocionalidad y Autorregulación','Lenguaje y Cognición','Fundamentos y Práctica de la Educación Parvularia','Sensibilidad, Creatividad y Lenguajes Expresivos','Biología Humana'],
  2:['Teorías de la Educación y Corrientes Pedagógicas Contemporáneas','Ética, Valores y Ciudadanía','Construcción de la Identidad Profesional','Lenguajes Artísticos','Profesionalismo y Práctica Inicial I','Bases Neurobiológicas del Ser Humano','Psicología General y del Desarrollo'],
  3:['Currículum en Educación','Psicología del Aprendizaje','Liderazgo y Gestión de Organizaciones','Didáctica de los Lenguajes Artísticos','Profesionalismo y Práctica Inicial II','Didáctica del Desarrollo Personal y Social','Salud y Desarrollo Humano','Taller de Nivelación de Inglés'],
  4:['Evaluación Educativa','Lenguaje y Comunicación','Familia y Derechos de Familia','Didáctica para la Exploración del Entorno Natural','Salud en la Primera Infancia','Motricidad Infantil','Profesionalismo y Práctica Intermedia I','Promoción de la Salud'],
  5:['Métodos de Investigación Cuantitativa','Territorio, Comunidad y Trabajo en Redes','Diversidades, Interculturalidades y Perspectiva de Género','Didáctica del Lenguaje Oral y Escrito','Didáctica para la Comprensión del Entorno Sociocultural','Didáctica de la Motricidad Infantil','Profesionalismo y Práctica Intermedia II'],
  6:['Métodos de Investigación Cualitativa','Proyectos Educativos','Tecnologías e Informática Educativa','Didáctica para el Desarrollo del Pensamiento Matemático','Profesionalismo y Práctica Intermedia III','Diversificación de la Enseñanza','Taller de Integración Perfil UV I'],
  7:['Bases Anatómicas del Crecimiento y Desarrollo de la Infancia','Evolución del Lenguaje Oral','Evolución del Lenguaje Escrito','Tesis I','Práctica Mención Comunicación y Trastornos del Lenguaje I'],
  8:['Trastornos del Lenguaje','Contextos Educativos Saludables y Sostenibles','Práctica Mención Comunicación y Trastornos del Lenguaje II','Tesis II','Taller de Integración Perfil UV II'],
  9:['Práctica Profesional','Taller Práctica Profesional','Taller de Integración Perfil UV III'],
};

// Educación Parvularia mención Promoción de la Salud: https://admision.uv.cl/carreras/educacion-parvularia
MALLAS_UV_EXTRA['UV-EDUCACION-PARVULARIA-PROMOCION-SALUD']={
  1:['Bases Socioantropológicas y Filosóficas de la Educación','Infancia y Transformaciones de la Modernidad','Desarrollo Personal, Emocionalidad y Autorregulación','Lenguaje y Cognición','Fundamentos y Práctica de la Educación Parvularia','Sensibilidad, Creatividad y Lenguajes Expresivos','Biología Humana'],
  2:['Teorías de la Educación y Corrientes Pedagógicas Contemporáneas','Ética, Valores y Ciudadanía','Construcción de la Identidad Profesional','Lenguajes Artísticos','Profesionalismo y Práctica Inicial I','Bases Neurobiológicas del Ser Humano','Psicología General y del Desarrollo'],
  3:['Currículum en Educación','Psicología del Aprendizaje','Liderazgo y Gestión de Organizaciones','Didáctica de los Lenguajes Artísticos','Profesionalismo y Práctica Inicial II','Didáctica del Desarrollo Personal y Social','Salud y Desarrollo Humano','Taller de Nivelación de Inglés'],
  4:['Evaluación Educativa','Lenguaje y Comunicación','Familia y Derechos de Familia','Didáctica para la Exploración del Entorno Natural','Salud en la Primera Infancia','Motricidad Infantil','Profesionalismo y Práctica Intermedia I','Promoción de la Salud'],
  5:['Métodos de Investigación Cuantitativa','Territorio, Comunidad y Trabajo en Redes','Diversidades, Interculturalidades y Perspectiva de Género','Didáctica del Lenguaje Oral y Escrito','Didáctica para la Comprensión del Entorno Sociocultural','Didáctica de la Motricidad Infantil','Profesionalismo y Práctica Intermedia II'],
  6:['Métodos de Investigación Cualitativa','Proyectos Educativos','Tecnologías e Informática Educativa','Didáctica para el Desarrollo del Pensamiento Matemático','Profesionalismo y Práctica Intermedia III','Diversificación de la Enseñanza','Taller de Integración Perfil UV I'],
  7:['Factores Protectores Psicosociales','Motricidad y Vida Saludable','Alimentación del Niño de 0 a 6 Años','Tesis I','Práctica Mención Promoción de la Salud I'],
  8:['Educación para la Salud en la Primera Infancia','Contextos Educativos Saludables y Sostenibles','Tesis II','Práctica Mención Promoción de la Salud II','Taller de Integración Perfil UV II'],
  9:['Práctica Profesional','Taller Práctica Profesional','Taller de Integración Perfil UV III'],
};

// Enfermería: https://admision.uv.cl/carreras/enfermeria
MALLAS_UV_EXTRA['UV-ENFERMERIA']={
  1:['Introducción a la Enfermería','Anatomía','Biología','Química y Bioquímica','Herramientas para la Investigación','Formación General y Profesional I'],
  2:['Enfermería en Salud Familiar y Comunitaria I','Enfermería en Salud Mental I','Histología','Fisiología','Microbiología'],
  3:['Enfermería en Niñez y Adolescencia I','Fisiopatología','Farmacología','Inglés Básico'],
  4:['Enfermería en Personas Adultas','Enfermería del Envejecimiento','Fundamentos Socioculturales para Enfermería','Introducción a la Investigación para Enfermería','Formación General y Profesional II'],
  5:['Enfermería en Personas Adultas y Mayores','Ética y Legislación','Metodología de la Investigación para Enfermería I','TIPE I'],
  6:['Enfermería en Salud Mental II','Metodología de la Investigación para Enfermería II','TIPE II'],
  7:['Enfermería en Salud Familiar y Comunitaria II','Gestión de Calidad e Innovación en Salud I','Trabajo Final de Grado I'],
  8:['Enfermería en Urgencia y Desastre','Gestión de Calidad e Innovación en Salud II','Trabajo Final de Grado II','Formación General y Profesional III'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// Fonoaudiología: https://admision.uv.cl/carreras/fonoaudiologia
MALLAS_UV_EXTRA['UV-FONOAUDIOLOGIA']={
  1:['Introducción a la Fonoaudiología en Entornos Comunitarios y de Salud','Lingüística y Psicolinguística en Fonoaudiología','Biología Aplicada a la Fonoaudiología','Anatomía Aplicada a la Fonoaudiología','Física Acústica Aplicada a la Fonoaudiología','Taller Sello UV: Inserción a la Vida Universitaria'],
  2:['Introducción a la Fonoaudiología en Contextos Educativos','Niveles de Lenguaje I: Fonética, Fonología y Morfosintaxis','Neurología Aplicada a la Fonoaudiología','Fisiología y Fisiopatología Aplicada a la Fonoaudiología','Psicología Aplicada a la Fonoaudiología','Taller Sello UV: Alfabetización Académica'],
  3:['Proceso Terapéutico en Fonoaudiología','Niveles de Lenguaje II: Semántica, Pragmática y Discurso','Neuropsicología','Salud Pública','Salud Mental y Bienestar','Ética en Fonoaudiología'],
  4:['Voz','Habla','Neurolinguística','Neurotología I','Motricidad Orofacial','Taller Sello UV: Nivelación en Inglés'],
  5:['Bioestadística y Fonoaudiología Basada en Evidencia','Lenguaje y Comunicación Infanto Juvenil','Lenguaje y Cognición en Persona Adulta y Mayor','Neurotología II','Deglución y Alimentación','Taller Sello UV: TIPE I Proyecto de Desarrollo Comunitario'],
  6:['Investigación en Fonoaudiología I','Abordaje y Acompañamiento Fonoaudiológico Infanto Juvenil I','Abordaje y Acompañamiento Fonoaudiológico en Persona Adulta y Mayor I','Fonoaudiología en Entornos Comunitarios','Módulo de Integración Práctica I','Taller Sello UV: TIPE II Proyecto de Desarrollo Comunitario'],
  7:['Investigación en Fonoaudiología II','Abordaje y Acompañamiento Fonoaudiológico Infanto Juvenil II','Abordaje y Acompañamiento Fonoaudiológico en Persona Adulta y Mayor II','Fonoaudiología en Educación','Módulo de Integración Práctica II','Taller de Lengua de Señas'],
  8:['Investigación en Fonoaudiología III','Abordaje y Acompañamiento Fonoaudiológico Infanto Juvenil III','Abordaje y Acompañamiento Fonoaudiológico en Persona Adulta y Mayor III','Competencias Digitales en Fonoaudiología','Módulo de Integración Práctica III','Taller de Primeros Auxilios'],
  9:['Módulo I Práctica Profesional','Módulo II Práctica Profesional','Liderazgo y Gestión en Salud, Educación y Entornos Comunitarios'],
  10:['Módulo III Práctica Profesional','Módulo IV Práctica Profesional','Inserción a la Vida Laboral'],
};

// Gestión en Turismo y Cultura: https://admision.uv.cl/carreras/gestion-en-turismo-y-cultura
MALLAS_UV_EXTRA['UV-GESTION-TURISMO-CULTURA']={
  1:['Introducción al Turismo','Fundamentos de la Administración y la Economía','Matemáticas Básicas','Habilidades Comunicacionales del Inglés','Taller Cultura y Sociedad','Fundamentos del Arte Contemporáneo','Autorregulación'],
  2:['Taller de Turismo','Entorno Económico','Matemáticas Aplicadas a la Gestión','Inglés para la Vida Diaria','Orígenes Culturales','Artes Audiovisuales','Lenguaje y Comunicación'],
  3:['Ecología y Medio Ambiente','Dirección y Gestión de Organizaciones','Contabilidad','Inglés Situacional','Herramientas Básicas para el Francés','Visión Sistémica','Taller de Integración Cultural'],
  4:['Operaciones de Empresas Turísticas','Legislación para el Turismo y la Cultura','Herramientas Financieras','Inglés para el Mundo Globalizado','Francés para la Vida Cotidiana','Patrimonio','Práctica I'],
  5:['Emprendimientos Turísticos','Metodología de la Investigación','Inglés Comunicacional para el Turismo y la Cultura','Francés Situacional','Artes Literarias y Escénicas','TIPE I'],
  6:['Gestión y Planificación del Territorio','Marketing','Escenarios Prospectivos Nacionales e Internacionales','Inglés para la Vida Laboral','Francés Comunicacional','Taller de Nuevas Tendencias','Taller de Integración Turismo','TIPE II'],
  7:['Modelos de Desarrollo Turístico','Formulación y Evaluación de Proyectos','Gestión Estratégica','Herramientas Básicas del Portugués','TIPE III'],
  8:['Taller de Creación e Innovación en Turismo y Cultura','Ética Profesional','Taller de Integración de Gestión','Portugués para Servicios Turísticos','Práctica II'],
  9:['Taller de Título'],
};

// Ingeniería Ambiental: https://admision.uv.cl/carreras/ingenieria-ambiental
MALLAS_UV_EXTRA['UV-INGENIERIA-AMBIENTAL']={
  1:['Fundamentos de Matemáticas','Desarrollo Personal','Desafíos de Ingeniería, Tecnología y Sociedad','Principios de Computación y Programación','Fundamentos de Física'],
  2:['Cálculo Diferencial e Integral','Química General','Ingeniería, Innovación y Emprendimiento','Biología Celular','Física I','Idioma'],
  3:['Series y Cálculo en Varias Variables','Dibujo de Ingeniería','Organismo y Medio Ambiente','Química Inorgánica y Ambiental','Física II','Ética Profesional','Práctica Vinculación con el Medio'],
  4:['Química Orgánica y Ambiental','Geomorfología','Ecuaciones Diferenciales y Álgebra Lineal','Biodiversidad','Bioestadística','Balances de Materia'],
  5:['Bioquímica','Laboratorio de Química Ambiental','Mecánica de Fluidos','Fundamentos de Ecología','Ordenamiento Territorial','Termodinámica'],
  6:['Ecotoxicología','Operaciones Unitarias','Modelación de Sistemas','Meteorología y Contaminación Atmosférica','Microbiología Ambiental','Prevención de Riesgos','Inglés Instrumental'],
  7:['Participación Ambiental Ciudadana','Impactos Ambientales','Manejo Integrado de Cuencas I','Ingeniería y Gestión de Residuos','Economía Ambiental','Legislación Ambiental','Taller Integración Perfil UV I','Práctica Inicial'],
  8:['Manejo de los Recursos Naturales','Manejo Integrado de Cuencas II','Organización y Evaluación de Proyectos','Gestión Energética','Trabajo de Título I: Formación','Taller Integración Perfil UV II'],
  9:['Sostenibilidad y Eficiencia Ambiental','Sistemas de Gestión Ambiental','Trabajo de Título II: Desarrollo','Práctica Profesional'],
};

// Ingeniería Civil Ambiental: https://admision.uv.cl/carreras/ingenieria-civil-ambiental
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-AMBIENTAL']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Muestreo y Análisis Ambiental','Principios de Ingeniería','Física Mecánica','Química Orgánica','Dibujo de Ingeniería'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Taller de Ecología y Biodiversidad','Termodinámica I','Física Calor y Ondas','Idioma I'],
  5:['Química Analítica','Ecotoxicología','Bioprocesos I','Termodinámica II','Física Electromagnetismo','Mecánica de Fluidos','Idioma II'],
  6:['Métodos Numéricos','Prevención de Riesgos','Bioprocesos II','Laboratorio de Química Ambiental y Ecotoxicología','Fenómenos de Transporte','Ordenamiento Territorial','Idioma III'],
  7:['Estadística y Diseño Experimental','Gestión de Residuos I','Manejo de Recursos Naturales','Cinética y Diseño de Reactores','Operaciones Unitarias I','Legislación Ambiental','TIPE I','Práctica Inicial'],
  8:['Taller de Investigación e Innovación','Gestión de Residuos II','Generación Energética','Principios de Modelación','Operaciones Unitarias II','Economía Ambiental','TIPE II'],
  9:['Administración de Recursos','Evaluación de Impacto y Riesgo Ambiental','Instrumentación y Control de Procesos','Gestión Energética','Legislación Laboral','Manejo Integrado de Cuencas','Práctica Profesional'],
  10:['Taller de Título I','Taller de Modelación','Sistemas de Gestión Ambiental','Evaluación de Proyectos'],
  11:['Taller de Título II','Ética Profesional','Sostenibilidad y Eficiencia Ambiental'],
};

// Ingeniería Civil Biomédica: https://admision.uv.cl/carreras/ingenieria-civil-biomedica
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-BIOMEDICA']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Física Mecánica','Gestión de Datos de Salud','Biología Celular','Taller de Integración Perfil Sello UV I'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Física Electromagnetismo','Estadística Computacional','Fisiología de Sistemas I','Inglés'],
  5:['Electrónica Analógica','Laboratorio de Electrónica Analógica','Física Calor y Ondas','Métodos Numéricos y Optimización','Fisiología de Sistemas II','Taller de Integración Perfil Sello UV II'],
  6:['Electrónica Digital','Laboratorio de Electrónica Digital','Mediciones Biomédicas','Gráfica en Ingeniería','Gestión de Organizaciones de Salud','Salud Pública y Sistemas de Salud'],
  7:['Equipos Médicos I','Ingeniería de Control Automático','Señales y Sistemas','Redes de Datos y Comunicaciones','Ingeniería y Seguridad Hospitalaria','Gestión de Operaciones y Procesos Hospitalarios','Práctica I'],
  8:['Equipos Médicos II','Laboratorio de Sistemas Embebidos','Procesamiento Digital de Imágenes Médicas','Sistemas de Información para Salud','Ingeniería Clínica y Evaluación de Tecnologías','Taller de Integración'],
  9:['Equipos Médicos III','Inteligencia Artificial para Salud','Gestión de Calidad y Tecnovigilancia','Ingeniería Clínica Aplicada y Laboratorio de Mantenimiento','Formulación y Evaluación de Proyectos'],
  10:['Equipos Médicos IV','Diseño y Desarrollo de Soluciones Biomédicas','E-Salud y Telemedicina','Estudio de Preinversión Hospitalaria'],
  11:['Proyecto de Título','Práctica II'],
};

// Ingeniería Civil Industrial: https://admision.uv.cl/carreras/ingenieria-civil-industrial
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-INDUSTRIAL']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Física Mecánica','Tópicos de Formación General para Ingeniería Industrial','Alfabetización Académica para Ingeniería I','TIPE Sello UV I','Idioma I'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Física Calor y Ondas','Administración de Empresas y Organizaciones','TIPE Sello UV II','Idioma II'],
  5:['Física Electromagnetismo','Estadística y Probabilidades','Análisis Financiero y Contable','Termodinámica','Análisis de Materiales y Diseño de Productos','Principios de Data Science','Idioma III'],
  6:['Inferencia Estadística','Gestión Presupuestaria y Costos','Pensamiento Sistémico','Alfabetización Académica para Ingeniería II','Microeconomía y Macroeconomía','Idioma IV'],
  7:['Procesos Industriales','Gestión de Talento en las Organizaciones','Modelamiento','Sistemas de Información y Administración de Datos','Economía Circular y Sostenibilidad','Gestión de la Innovación y Emprendimiento'],
  8:['Gestión de Operaciones I','Análisis y Estrategia de Negocios','Visualización de Datos e Inteligencia de Negocios','Investigación de Operaciones','Ingeniería Económica','Proyecto de Licenciatura'],
  9:['Gestión Energética','Gestión de Operaciones II','Dirección Estratégica','Formulación y Evaluación de Proyectos','Simulación de Procesos y Sistemas','Desarrollo Organizacional'],
  10:['Gestión de Riesgos','Gestión de la Cadena de Suministros','Project Management','Estrategia de Marketing','Finanzas','Taller de Comunicación Efectiva'],
  11:['Proyecto de Título','Práctica Profesional'],
};

// Ingeniería Civil Informática: https://admision.uv.cl/carreras/ingenieria-civil-informatica
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Física Mecánica','Programación Avanzada','Hardware Digital','Inglés Básico'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Física Calor y Ondas','Redes de Computadores','Matemáticas Discretas','Inglés Elemental','Práctica Profesional I'],
  5:['Física Electromagnetismo','Estructuras de Datos','Arquitectura de Computadores','Modelos de Base de Datos','Fundamentos de Ingeniería de Software','Laboratorio de Redes de Computadores','Inglés Intermedio'],
  6:['Análisis y Diseño de Algoritmos','Sistemas Operativos','Aplicaciones Web','Ingeniería de Requisitos','Experiencia del Usuario','Inglés Avanzado','Taller de Integración del Perfil Sello UV I'],
  7:['Estadística Computacional','Lenguajes y Autómatas','Arquitectura de Software','Sistemas de Información','Administración de Base de Datos','Ética','Taller de Integración del Perfil Sello UV II'],
  8:['Pruebas de Sistemas','Redes Avanzadas de Computadores','Lenguajes de Programación','Ciencia de Datos','Taller de Integración Tecnológica','Administración General','Contabilidad y Finanzas','Práctica Profesional II'],
  9:['Gestión de Proyectos Informáticos','Fundamentos de Inteligencia Artificial','Simulación','Ciberseguridad','Economía'],
  10:['Evaluación de Proyectos','Inteligencia de Negocios','Proyecto de Título'],
  11:['Seminario de Título'],
};

// Ingeniería Civil Matemática: https://admision.uv.cl/carreras/ingenieria-civil-matematica
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-MATEMATICA']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Física Mecánica','Programación para Ingeniería','Economía'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Física Calor y Ondas','Taller de Deducción Matemática','Evaluación de Proyectos','Idioma I'],
  5:['Física Electromagnetismo','Cálculo Avanzado','Métodos Numéricos','Combinatoria y Algoritmos','Estructuras Algebraicas','Idioma II'],
  6:['Análisis','Cálculo de Probabilidades','Optimización','TIPE I','Idioma III'],
  7:['Teoría de la Medida','Inferencia Estadística','Análisis Complejo','TIPE II','Idioma IV'],
  8:['Análisis Funcional','Procesos Estocásticos','Sistemas Dinámicos Continuos','TIPE ICM'],
  9:['Grafos','Modelación Estocástica','Sistemas Dinámicos Discretos','Práctica Básica'],
  10:['Optimización Combinatorial','Ecuaciones en Derivadas Parciales','Proyecto de Ingeniería Matemática'],
  11:['Taller de Título','Práctica Profesional'],
};

// Ingeniería Civil Oceánica: https://admision.uv.cl/carreras/ingenieria-civil-oceanica
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-OCEANICA']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Física Mecánica','Gráfica para Ingeniería','Geología Costera','Administración General'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Física, Calor y Ondas','Estática de Estructuras','Topografía y Batimetría','Idioma I'],
  5:['Física Electromagnetismo','Cálculo Avanzado','Estadística y Probabilidades','Resistencia de Materiales','Mecánica de Fluidos','Economía','Práctica I'],
  6:['Análisis Estructural','Análisis Numérico','Oceanografía Física','Hidráulica','Contabilidad y Finanzas','Idioma II','Taller de Integración Perfil Sello UV I'],
  7:['Dinámica de Estructuras','Mecánica de Olas','Análisis de Variables Oceánicas','Investigación de Operaciones','Idioma III','Taller de Integración Perfil Sello UV II'],
  8:['Mecánica de Suelos','Hormigón Armado','Modelación de Procesos Costeros','Diseño de Obras Marítimas','Formulación y Evaluación de Proyectos','Gestión de Recursos Humanos','Taller de Integración Perfil Sello UV III'],
  9:['Ingeniería Geotécnica','Estructuras Metálicas','Ingeniería de Costas','Construcción de Obras Marítimas','Administración de Operaciones Portuarias','Derecho Marítimo'],
  10:['Proyecto de Título I','Ingeniería Naval','Proyectos de Ingeniería Marítima','Gestión Ambiental','Logística Marítima y Portuaria','Simulación de Procesos Portuarios'],
  11:['Proyecto de Título II','Ética y Responsabilidad Social','Práctica II'],
};

// Ingeniería Civil: https://admision.uv.cl/carreras/ingenieria-civil
MALLAS_UV_EXTRA['UV-INGENIERIA-CIVIL']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
  3:['Cálculo Integral y Series','Álgebra Lineal','Física Mecánica','Dibujo en Ingeniería y Topografía','Materiales para Ingeniería Civil'],
  4:['Cálculo en Varias Variables','Ecuaciones Diferenciales Ordinarias','Física Calor y Ondas','Estática de Estructuras','Economía'],
  5:['Física Electromagnetismo','Cálculo Avanzado','Métodos Numéricos','Mecánica de Sólidos','Mecánica de Fluidos','Práctica Básica'],
  6:['Mecánica de Suelos I','Análisis Estructural','Hidráulica Teórica','Comunicación Efectiva para Liderazgo','Probabilidad y Estadística','Inglés I'],
  7:['Sistemas y Procesos Constructivos','Mecánica de Suelos II','Dinámica de Estructuras','Hidrología para Ingeniería Civil','Infraestructura y Sistemas de Transporte','TIPE I'],
  8:['Diseño en Hormigón Armado','Diseño en Acero','Sistemas de Contención y Fundaciones','Hidráulica Aplicada','Diseño de Obras Marítimas','Inglés II'],
  9:['Ingeniería Sanitaria y PTA','Máquinas y Sistemas Hidráulicos','Ingeniería Vial','Ingeniería Sísmica','Gestión y Evaluación de Proyectos','TIPE II'],
  10:['Proyecto Hidráulico','Proyecto Vial','Proyecto Estructural','Evaluación Ambiental de Proyectos','Taller de Título I','Inglés III'],
  11:['Taller de Título II','Práctica Profesional'],
};

// Ingeniería Comercial: https://admision.uv.cl/carreras/ingenieria-comercial
MALLAS_UV_EXTRA['UV-INGENIERIA-COMERCIAL']={
  1:['Fundamentos de Economía I','Matemáticas para los Negocios I','Administración I','Autorregulación','Contabilidad Financiera I'],
  2:['Fundamentos de Economía II','Matemáticas para los Negocios II','Administración II','Lengua Materna','Contabilidad Financiera II'],
  3:['Microeconomía I','Matemáticas para los Negocios III','Emprendimiento e Innovación I','Contabilidad de Gestión Empresarial I','Liderazgo y Trabajo en Equipo','Inglés de Negocios I'],
  4:['Microeconomía II','Modelos Matemáticos Aplicados I','Modelos de Gestión y Control de Negocios','Tecnología de la Información I','Aspectos Jurídicos Comerciales y Laborales','Metodología de la Investigación'],
  5:['Macroeconomía I','Gestión de Marketing I','Gestión de Operaciones I','Inglés de Negocios II','Gestión de Personas'],
  6:['Macroeconomía II','Emprendimiento e Innovación II','Gestión de Marketing II','Modelos Matemáticos Aplicados II','Tecnología de la Información II','Gestión de Operaciones II'],
  7:['Economía Internacional y Globalización','Finanzas Corporativas I','Econometría','Gestión de Marketing III','Aspectos Jurídicos Tributarios','TIPE 1'],
  8:['Análisis Económico Nacional','Finanzas Corporativas II','Dirección Estratégica','Habilidades Directivas','Ética y Responsabilidad Social','TIPE 2'],
  9:['Mercado de Capitales','Formulación y Evaluación de Proyectos','Dirección Estratégica Internacional','Métodos Empíricos de Casos de Negocios'],
  10:['Finanzas Internacionales','Sistemas de Titulación','Práctica Profesional'],
};

// Ingeniería en Construcción: https://admision.uv.cl/carreras/ingenieria-en-construccion
MALLAS_UV_EXTRA['UV-INGENIERIA-CONSTRUCCION']={
  1:['Fundamentos de Matemáticas','Desarrollo Personal','Desafíos de Ingeniería, Tecnología y Sociedad','Principios de Computación y Programación','Fundamentos de Física'],
  2:['Cálculo Diferencial e Integral','Química General','Ingeniería, Innovación y Emprendimiento','Física I','Idioma I','Fundamentos de la Construcción'],
  3:['Series y Cálculo en Varias Variables','Dibujo para Ingeniería','Física II','Ética Profesional','TIC para la Construcción','Idioma II','Estructuras I'],
  4:['Taller de Integración I','Materiales de Ingeniería','Topografía','Procesos y Sistemas Constructivos I','Idioma III','Estructuras II'],
  5:['Ingeniería Sanitaria I','Tecnología del Hormigón','Fundamentos de BIM','Procesos y Sistemas Constructivos II','Mecánica de Suelos y Fundaciones','TIPE I'],
  6:['Ingeniería Sanitaria II','Instalaciones y Equipamientos en Edificación','Programación y Costos','Construcción Industrializada I','Legislación de la Construcción','TIPE II','Economía'],
  7:['Obras Civiles I','Desarrollo de Proyectos Inmobiliarios','Gestión de Proyectos de Construcción','Construcción Industrializada II','Sustentabilidad de la Construcción','Estadística Aplicada'],
  8:['Seminario de Título I','Obras Civiles II','Administración de Obras','Inspección Técnica de Obras','Taller de Integración II'],
  9:['Seminario de Título II','Gestión de Empresas Constructoras','Gestión de Riesgos de Construcción','BIM para la Operación de Proyectos'],
};

// Ingeniería en Estadística y Ciencia de Datos: https://admision.uv.cl/carreras/ingenieria-en-estadistica-y-ciencia-de-datos
MALLAS_UV_EXTRA['UV-INGENIERIA-ESTADISTICA-CIENCIA-DATOS']={
  1:['Fundamentos de Matemática','Descripción de Datos','Computación I','Inglés I','Autorregulación'],
  2:['Álgebra I','Cálculo I','Administración de Datos','Computación II','Inglés II','Lengua Materna'],
  3:['Álgebra Lineal','Cálculo II','Métodos Estadísticos','Análisis Numérico','Inglés III'],
  4:['Administración','Tópicos de Matemática para Estadística','Probabilidad','Simulación Estadística'],
  5:['Bases de Datos','Inferencia','Evaluación de Proyectos','Diseño y Análisis de Encuestas','Distribución de Formas Cuadráticas'],
  6:['Minería de Datos','Muestreo I','Estadística Bayesiana','Modelos Lineales y Diseño de Xperimentos','TIPE I'],
  7:['Machine Learning','Muestreo II','Investigación de Operaciones','Series de Tiempo','Métodos Multivariados','TIPE II'],
  8:['Visualización de Datos','Economía','Análisis de Datos Categóricos','Estadística No Paramétrica','Modelos Lineales Generalizados','TIPE III','Seminario de Especialización I'],
  9:['Taller de Estadística I','Trabajo de Titulación I','Técnicas de Expresión','Seminario de Especialización II'],
  10:['Taller de Estadística II','Trabajo de Titulación II','Seminario de Especialización III'],
};

// Ingeniería en Finanzas: https://admision.uv.cl/carreras/ingenieria-en-finanzas
MALLAS_UV_EXTRA['UV-INGENIERIA-FINANZAS']={
  1:['Introducción a las Finanzas','Contabilidad para Empresas y Negocios I','Autorregulación y Productividad','Economía I','Matemática Aplicada a los Negocios I'],
  2:['Inversión y Planificación Financiera Personal','Contabilidad para Empresas y Negocios II','Comunicación Oral y Escrita','Economía II','Matemática Aplicada a los Negocios II'],
  3:['Análisis de Riesgo Financiero','Contabilidad Corporativa y Análisis Financiero','Inglés I (Habilidades Auditivas)','Análisis Estratégico y Gestión de Organizaciones','Programación para Finanzas'],
  4:['Gestión de Finanzas Públicas','Derecho Corporativo y Empresarial','Inglés II (Comprensión Lectora)','Liderazgo y Gestión Capital Humano','Estadística para la Toma de Decisiones'],
  5:['Finanzas Internacionales y Mercados Globales','Cumplimiento Normativo y Prevención de Fraude','Inglés III (Expresión Oral)','Gestión de la Cadena de Suministro y Logística','Big Data en Finanzas'],
  6:['Finanzas para Emprendedores','Planificación Presupuestaria y Costos','Impuestos Nacionales e Internacionales','Marketing Digital y Gestión de Marca','Econometría Aplicada a la Gestión'],
  7:['Finanzas Sostenibles y ESG','Contabilidad para Empresas Multinacionales','Planeación y Estrategia Fiscal','Inteligencia Artificial Aplicada a los Negocios','Taller Integración Perfil UV'],
  8:['Proyectos de Investigación en Finanzas','Práctica Profesional (Seminario de Título)'],
};

// Ingeniería en Gestión Logística: https://admision.uv.cl/carreras/ingenieria-en-gestion-logistica
MALLAS_UV_EXTRA['UV-INGENIERIA-GESTION-LOGISTICA']={
  1:['Fundamento de Matemáticas','Desarrollo Personal','Desafíos de Ingeniería, Tecnología y Sociedad','Principios de Programación y Computación','Fundamentos de Física'],
  2:['Cálculo Diferencial e Integral','Química General','Ingeniería, Innovación y Emprendimiento','Física 1','Idioma 1','Introducción a la Logística'],
  3:['Series y Cálculo en Varias Variables','Economía','Introducción al Comercio Exterior','Herramientas Tecnológicas 1','Administración General','Sistemas Integrados de Calidad Logística'],
  4:['Gestión de Almacenamiento e Inventario','Operaciones de Transporte','Idioma 2','Herramientas Tecnológicas 2','Optimización para Gestión Logística','Gestión del Capital Humano'],
  5:['TIPE 1','Gestión de Instalaciones Logísticas','Idioma 3','Ética y Responsabilidad Social','Administración de Transporte y Distribución','Taller Aplicado (Supervisión de Operaciones Logísticas)'],
  6:['TIPE 2','Gestión de Compras y Abastecimiento','Idioma 4','Big Data e Inteligencia de Negocios','Cadena de Suministros','Taller Aplicado (Optimización de Operaciones Logísticas)'],
  7:['Regulaciones Laborales','Habilidades de Comunicación, Negociación y Resolución de Conflictos','Transporte Multimodal','Administración de Presupuestos','Taller Aplicado (Planificación Estratégica de la Logística)','Práctica Profesional'],
  8:['Evaluación de Proyectos para Logística','Gestión de la Distribución y Última Milla'],
};

// Ingeniería en Información y Control de Gestión: https://admision.uv.cl/carreras/ingenieria-en-informacion-y-control-de-gestion
MALLAS_UV_EXTRA['UV-INGENIERIA-INFORMACION-CONTROL-GESTION']={
  1:['Gestión Organizacional','Tecnologías y Sistemas de Información','Introducción a las Matemáticas','Introducción a la Ingeniería','Comunicación y Autorregulación'],
  2:['Planificación y Diseño Organizacional','Aspectos Legales en las Organizaciones I','Fundamentos de Análisis de Datos','Matemáticas I','Fundamentos Metodológicos en Investigación','Introducción a la Contabilidad','Inglés I'],
  3:['Recursos Humanos','Aspectos Legales en las Organizaciones II','Base de Datos I','Matemáticas II','Microeconomía','Proceso Contable','Inglés II'],
  4:['Marketing','Base de Datos II','Matemáticas III','Macroeconomía','Análisis Contable y Financiero','Inglés III'],
  5:['Control de Gestión I','Herramientas de Programación','Matemáticas IV','Estadísticas I','Fundamentos de Costos','Inglés IV'],
  6:['Control de Gestión II','Análisis y Diseño de Sistemas de Información','Estadística II','Entornos Económicos Internacionales','Costos y Presupuestos','Inglés V'],
  7:['Control de Gestión III','Proyectos de Investigación I','Gestión de Procesos de Negocios','Modelos de Decisión','Econometría','Finanzas I','Inglés Ejecutivo'],
  8:['Control de Gestión IV','Proyectos de Investigación II','Aplicación de Herramientas Tecnológicas','Finanzas II','Investigación de Operaciones','Taller de Integración Perfil UV'],
  9:['Gestión de Operaciones','Sistemas de Información en Organizaciones Complejas','Analytics & Business Intelligence','Gestión Financiera Corporativa','Evaluación y Gestión de Proyectos','Práctica Profesional I'],
  10:['Habilidades Ejecutivas','Taller de Integración Profesional','Práctica Profesional II'],
};

// Ingeniería en Informática: https://admision.uv.cl/carreras/ingenieria-en-informatica
MALLAS_UV_EXTRA['UV-INGENIERIA-INFORMATICA']={
  1:['Fundamentos de Matemáticas','Desarrollo Personal','Desafíos de Ingeniería, Tecnología y Sociedad','Principios de Computación y Programación','Fundamentos de Física'],
  2:['Cálculo Diferencial e Integral','Tecnologías Emergentes','Ingeniería, Innovación y Emprendimiento','Programación','Física I (Física Mecánica)','Idioma I'],
  3:['Series y Cálculo en Varias Variables','Idioma II','Física II (Oscilación)','Programación Avanzada','Hardware Digital','Ética Profesional'],
  4:['Redes de Computadores','Matemáticas Discretas','Idioma III','Taller de Programación Avanzada','Fundamentos de Ingeniería de Software'],
  5:['Estructura de Datos','Arquitectura de Computadores','Modelos de Base de Datos','Ingeniería de Requisitos','Laboratorio de Redes de Computadores','Idioma IV'],
  6:['Análisis y Diseño de Algoritmos','Sistemas Operativos','Aplicaciones Web','Arquitectura de Software','Experiencia del Usuario','Idioma V','Contabilidad y Finanzas'],
  7:['Gestión de Proyectos Informáticos','Lenguajes de Autómatas','Sistemas de Información','Administración de Base de Datos','TIPE'],
  8:['Pruebas de Sistemas','Lenguajes de Programación','Ciencia de Datos'],
  9:['Seminario de Título','Práctica Profesional'],
};

// Ingeniería en Negocios Internacionales: https://admision.uv.cl/carreras/ingenieria-en-negocios-internacionales
MALLAS_UV_EXTRA['UV-INGENIERIA-NEGOCIOS-INTERNACIONALES']={
  1:['Introducción a los Negocios Internacionales','Gestión de Organizaciones','Informática para los Negocios','Álgebra','Política y Formación Ciudadana','Autoconocimiento','Habilidades Comunicacionales'],
  2:['Historia de las Relaciones Internacionales','Geografía Política y Económica','Psicología Social y Organizacional','Sistemas de Información I','Cálculo','Inglés I'],
  3:['Personas y Organizaciones','Marketing Estratégico','Cálculo II','Contabilidad Financiera','Derecho Empresarial','Inglés II'],
  4:['Simulación de Negocios','Marketing Operativo','Estadística para los Negocios','Contabilidad Administrativa','Microeconomía','Inglés III'],
  5:['Sistemas de Información II','Métodos Cuantitativos','Gestión Financiera','Comercio Internacional','Taller Perfil UV 1','Inglés IV','Prácticas Intermedias'],
  6:['Teoría del Conflicto y Negociación','Gestión de Operaciones','Macroeconomía','Derecho Comercial Internacional','Gestión Aduanera y Documental','Taller Perfil UV 2','Academic Communicational English'],
  7:['Negociaciones Internacionales','Finanzas Corporativas','Economía Internacional','Logística y Seguros Internacionales','Metodología de Investigación de los Negocios Internacionales','Taller Perfil UV 3','English For International Management'],
  8:['Integración Comercial Internacional','Marketing Internacional y Global','Formulación y Evaluación de Proyectos','Transporte y Distribución Internacional','Gestión Bancaria Internacional','English For Foreing Trade','Simulación de Negocios II'],
  9:['Dirección y Gestión Internacional','Finanzas Internacionales','Análisis de Entorno y Coyuntura','Formación Ciudadana Global'],
  10:['Práctica Profesional','Seminario de Título'],
};

// Ingeniería - Plan Común: https://admision.uv.cl/carreras/ingenieria-plan-comun
MALLAS_UV_EXTRA['UV-INGENIERIA-PLAN-COMUN']={
  1:['Fundamentos de Matemática','Desarrollo Personal','Desafíos de Ingeniería','Fundamentos de Programación','Química para Ingeniería'],
  2:['Cálculo Diferencial','Álgebra','Ingeniería, Innovación y Emprendimiento','Programación','Fundamentos de Física'],
};

// Kinesiología: https://admision.uv.cl/carreras/kinesiologia
// «Exploración y Valoración» y «Neuromotora y Cardiorrespiratoria» (6.°) salen en dos renglones de la ficha; se leyeron como un solo ramo.
MALLAS_UV_EXTRA['UV-KINESIOLOGIA']={
  1:['Fundamentos Físico-Matemáticos del Movimiento Humano I','Bases Práctico Profesionales de la Kinesiología','Anatomía Humana I','Biología Celular','Taller de Competencias de Autorregulación','Fundamentos Prácticos de la Actividad Física Saludable'],
  2:['Fundamentos Físico-Matemáticos del Movimiento Humano II','Taller de Interacción Psicológica Clínica','Anatomía Humana II','Histología y Microbiología','Bioquímica','Taller de Nivelación de Lenguaje'],
  3:['Fisiología Humana','Morfofunción del Sistema Nervioso','Fundamentos Biomecánicos del Movimiento Humano','Salud Pública y Gestión en Salud','Taller de Gestión I','Taller de Nivelación en Inglés'],
  4:['Fisiología del Ejercicio','Fisiopatología','Cinemática del Cuerpo Humano','Farmacología para Kinesiólogos','Taller de Gestión II','Bioética','Salud Familiar y Comunitaria','Enfermería y Primeros Auxilios'],
  5:['Exploración y Valoración del Aparato Locomotor I','Traumatología y Ortopedia','Patología Médica y Quirúrgica','Fundamentos de la Prescripción del Ejercicio en Patologías Crónicas No Transmisibles','Bioestadística','Clínica Semiológica','Imagenología Clínica','Taller Integración Perfil UV I'],
  6:['Exploración y Valoración del Aparato Locomotor II','Fundamentos y Técnicas de Fisioterapia','Exploración y Valoración Neuromotora y Cardiorrespiratoria','Pediatría','Metodología de la Investigación','Neurología Clínica','Expresión Psicomotriz Humana','Taller Integración Perfil UV II'],
  7:['Seminario de Investigación I','Fundamentos y Técnicas de Electroterapia','Kinesiterapia Cardiorrespiratoria I','Kinesiterapia del Aparato Locomotor I','Neurokinesiología I','Ejercicio Terapéutico','Taller Integración Perfil UV III'],
  8:['Seminario de Investigación II','Kinesiterapia en el Deporte','Kinesiterapia Cardiorrespiratoria II','Kinesiterapia del Aparato Locomotor II','Neurokinesiología II','Bases Ergonómicas de la Salud Ocupacional'],
  9:['Internado Clínico I'],
  10:['Internado Clínico II'],
};

// Licenciatura en Ciencias: https://admision.uv.cl/carreras/licenciatura-en-ciencias
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-LICENCIATURA-CIENCIAS']={
  1:['Fundamentos de Biología','Fundamentos de Química','Fundamentos de Física','Fundamentos de Matemática','Álgebra','Autorregulación'],
  2:['Biología Celular','Química General','Física I','Cálculo I','Inglés I','Lengua Materna'],
  3:['Química Orgánica I','Química Inorgánica I','Física II','Cálculo II','Inglés II','Biodiversidad'],
  4:['Bioquímica','Biología Molecular','Fisicoquímica I','Química Analítica','Fundamentos de Estadística'],
};

// Licenciatura en Ciencias mención Biología: https://admision.uv.cl/carreras/licenciatura-en-ciencias
MALLAS_UV_EXTRA['UV-LICENCIATURA-CIENCIAS-BIOLOGIA']={
  1:['Fundamentos de Biología','Fundamentos de Química','Fundamentos de Física','Fundamentos de Matemática','Álgebra','Autorregulación'],
  2:['Biología Celular','Química General','Física I','Cálculo I','Inglés I','Lengua Materna'],
  3:['Química Orgánica I','Química Inorgánica I','Física II','Cálculo II','Inglés II','Biodiversidad'],
  4:['Bioquímica','Biología Molecular','Fisicoquímica I','Química Analítica','Fundamentos de Estadística'],
  5:['Fisiología Celular','Genética y Evolución','Microbiología','Zoología Invertebrados','Biología Vegetal','Taller de Investigación'],
  6:['Fisiología de Sistemas','Biología del Desarrollo','Biotecnología','Zoología Vertebrados','Fisiología Vegetal','TIPE I'],
  7:['Seminario de Graduación I','Unidad de Investigación','Ecología','Inglés Científico','TIPE II'],
  8:['Seminario de Graduación II'],
};

// Licenciatura en Ciencias mención Química: https://admision.uv.cl/carreras/licenciatura-en-ciencias
MALLAS_UV_EXTRA['UV-LICENCIATURA-CIENCIAS-QUIMICA']={
  1:['Fundamentos de Biología','Fundamentos de Química','Fundamentos de Física','Fundamentos de Matemática','Álgebra','Autorregulación'],
  2:['Biología Celular','Química General','Física I','Cálculo I','Inglés I','Lengua Materna'],
  3:['Química Orgánica I','Química Inorgánica I','Física II','Cálculo II','Inglés II','Biodiversidad'],
  4:['Bioquímica','Biología Molecular','Fisicoquímica I','Química Analítica','Fundamentos de Estadística'],
  5:['Química Orgánica II','Química Inorgánica II','Fisicoquímica II','Física III','Taller de Investigación'],
  6:['Química Cuántica','Análisis Instrumental I','Electroquímica','Química y Medioambiente','TIPE I'],
  7:['Química de Materiales','Seminario de Graduación I','Unidad de Investigación','Análisis Instrumental II','Inglés Científico','TIPE II'],
  8:['Seminario de Graduación II'],
};

// Licenciatura en Física: https://admision.uv.cl/carreras/licenciatura-en-fisica
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-LICENCIATURA-FISICA']={
  1:['Introducción a la Física','Cálculo I','Álgebra','Introducción Menciones I','Física Computacional I','Autorregulación'],
  2:['Mecánica','Cálculo II','Álgebra Lineal','Introducción Menciones II','Laboratorio de Física I','Física Computacional II','Lengua Materna'],
  3:['Electromagnetismo','Cálculo III','Ecuaciones Diferenciales','Física Computacional III','Inglés I'],
  4:['Ondas y Óptica','Termodinámica','Métodos Matemáticos de la Física I','Laboratorio de Física II','Inglés II'],
  5:['Mecánica Intermedia','Física Contemporánea','Métodos Matemáticos de la Física II','Laboratorio de Física III','Inglés III'],
  6:['Electromagnetismo Intermedio','Mecánica Cuántica I','Laboratorio de Física IV','Estadística para Ciencias Físicas','Taller I'],
  7:['Mecánica Estadística','Mecánica Cuántica II','Taller II'],
  8:['Tesina','Taller III'],
};

// Licenciatura en Física mención Astronomía: https://admision.uv.cl/carreras/licenciatura-en-fisica
MALLAS_UV_EXTRA['UV-LICENCIATURA-FISICA-ASTRONOMIA']={
  1:['Introducción a la Física','Cálculo I','Álgebra','Introducción Menciones I','Física Computacional I','Autorregulación'],
  2:['Mecánica','Cálculo II','Álgebra Lineal','Introducción Menciones II','Laboratorio de Física I','Física Computacional II','Lengua Materna'],
  3:['Electromagnetismo','Cálculo III','Ecuaciones Diferenciales','Física Computacional III','Inglés I'],
  4:['Ondas y Óptica','Termodinámica','Métodos Matemáticos de la Física I','Laboratorio de Física II','Inglés II','Astronomía General'],
  5:['Mecánica Intermedia','Física Contemporánea','Métodos Matemáticos de la Física II','Laboratorio de Física III','Inglés III','Astronomía Estelar'],
  6:['Electromagnetismo Intermedio','Mecánica Cuántica I','Laboratorio de Física IV','Estadística para Ciencias Físicas','Taller I','Astronomía de Galaxias'],
  7:['Mecánica Estadística','Mecánica Cuántica II','Taller II','Astronomía Extragaláctica','Laboratorio de Astronomía'],
  8:['Tesina','Taller III','Procesos Físicos en Astrofísica'],
};

// Licenciatura en Física mención Ciencias Atmosféricas: https://admision.uv.cl/carreras/licenciatura-en-fisica
MALLAS_UV_EXTRA['UV-LICENCIATURA-FISICA-CIENCIAS-ATMOSFERICAS']={
  1:['Introducción a la Física','Cálculo I','Álgebra','Introducción Menciones I','Física Computacional I','Autorregulación'],
  2:['Mecánica','Cálculo II','Álgebra Lineal','Introducción Menciones II','Laboratorio de Física I','Física Computacional II','Lengua Materna'],
  3:['Electromagnetismo','Cálculo III','Ecuaciones Diferenciales','Física Computacional III','Inglés I'],
  4:['Ondas y Óptica','Termodinámica','Métodos Matemáticos de la Física I','Laboratorio de Física II','Inglés II','Meteorología General'],
  5:['Mecánica Intermedia','Física Contemporánea','Métodos Matemáticos de la Física II','Laboratorio de Física III','Inglés III','Meteorología Física'],
  6:['Electromagnetismo Intermedio','Mecánica Cuántica I','Laboratorio de Física IV','Estadística para Ciencias Físicas','Taller I','Meteorología Dinámica'],
  7:['Mecánica Estadística','Mecánica Cuántica II','Taller II','Climatología General','Meteorología Sinóptica'],
  8:['Tesina','Taller III','Modelación Atmosférica'],
};

// Licenciatura en Física mención Computación Científica: https://admision.uv.cl/carreras/licenciatura-en-fisica
MALLAS_UV_EXTRA['UV-LICENCIATURA-FISICA-COMPUTACION-CIENTIFICA']={
  1:['Introducción a la Física','Cálculo I','Álgebra','Introducción Menciones I','Física Computacional I','Autorregulación'],
  2:['Mecánica','Cálculo II','Álgebra Lineal','Introducción Menciones II','Laboratorio de Física I','Física Computacional II','Lengua Materna'],
  3:['Electromagnetismo','Cálculo III','Ecuaciones Diferenciales','Física Computacional III','Inglés I'],
  4:['Ondas y Óptica','Termodinámica','Métodos Matemáticos de la Física I','Laboratorio de Física II','Inglés II','Unix y Redes'],
  5:['Mecánica Intermedia','Física Contemporánea','Métodos Matemáticos de la Física II','Laboratorio de Física III','Inglés III','Programación y Métodos Numéricos'],
  6:['Electromagnetismo Intermedio','Mecánica Cuántica I','Laboratorio de Física IV','Estadística para Ciencias Físicas','Taller I','Bases de Datos y Visualización'],
  7:['Mecánica Estadística','Mecánica Cuántica II','Taller II','Programación Paralela','Inteligencia Artificial'],
  8:['Tesina','Taller III','Optimización y Programación en GPU'],
};

// Medicina Veterinaria: https://admision.uv.cl/carreras/medicina-veterinaria
MALLAS_UV_EXTRA['UV-MEDICINA-VETERINARIA']={
  1:['Introducción a Medicina Veterinaria','Zoología','Fundamentos de Matemáticas','Fundamentos de Biología','Química General y Orgánica','Autorregulación'],
  2:['Bioestadística','Biodiversidad','Biología Molecular','Histología y Embriología','Anatomía I','Comunicación Oral y Escrita'],
  3:['Genética y Evolución','Etología y Bienestar Animal','Bioquímica','Microbiología e Inmunología','Anatomía II','Inglés I'],
  4:['Práctica Ciclo Inicial','Ecología','Ética y Legislación Profesional','Enfermedades Infecciosas','Enfermedades Parasitarias','Fisiología Animal'],
  5:['Gestión y Conservación de Ecosistemas','Patología I','Farmacología y Toxicología','Bases Económicas y Administrativas en Medicina Veterinaria','Nutrición y Alimentación','Reproducción Animal'],
  6:['Formulación y Evaluación de Proyectos Sustentables','Patología II','Semiología','Imagenología','Producción Animal I','Taller Integración Perfil 1 (TIPE 1)'],
  7:['Patología Clínica','Procedimientos Médicos','Salud Pública y Epidemiología','Inocuidad de Alimentos','Producción Animal II','Taller Integración Perfil 2 (TIPE 2)'],
  8:['Práctica Ciclo Intermedio','Cirugía y Anestesiología','Medicina Clínica Animales de Compañía y Exóticos I','Medicina del Equino','Medicina de Animales de Producción'],
  9:['Internado I','Medicina Clínica Animales de Compañía y Exóticos II','Medicina de la Conservación y Vida Silvestre','Inglés II'],
  10:['Internado II','Comunicaciones Médicas en Cs. Veterinarias','Inglés Científico'],
};

// Medicina: https://admision.uv.cl/carreras/medicina
// Plan por años: los ramos anuales y semanales van en el primer semestre de cada año.
MALLAS_UV_EXTRA['UV-MEDICINA']={
  1:['Introducción a la Clínica Médica I','Autorregulación para el Profesionalismo y Práctica de la Medicina','Salud y Sociedad I','Organismo Humano I','Estructura y Función Celular I','Lengua Materna'],
  3:['Introducción a la Clínica Médica II','Salud y Sociedad II','Organismo Humano II','Patógenos y Defensa','Profesionalismo y Práctica de la Medicina'],
  5:['Metodología de la Investigación','Inglés','Integrado Introducción a la Semiología','Integrado Sistema Hematología','Integrado Sistema Aparato Locomotor','Integrado Sistema Endocrinología y Diabetes','Integrado Sistema Reproducción Humana','Integrado Sistema Dermatología','Integrado Introducción a la Cirugía'],
  7:['Medicina Basada en la Evidencia','Integrado Sistemas Enfermedades Respiratorias','Integrado Sistemas Enfermedades Cardiovasculares','Integrado Sistemas Enfermedades Neurológicas','Integrado Sistemas Enfermedades Nefrourológicas','Integrado Sistemas Enfermedades Otorrinolaringológicas','Integrado Sistemas Enfermedades Oftalmológicas','Integrado Sistemas de Enfermedades Aparato Digestivo'],
  9:['Gestión en Salud','Medicina Legal','TIPE: Clínica Salud Familiar','Clínica de la Mujer','Clínica del Niño y del Adolescente','Clínica del Adulto y Adulto Mayor','Clínica de Salud Mental','Clínica del Soporte Vital Avanzado'],
  11:['Internado de Medicina Interna','Internado de Cirugía General','Internado de Traumatología'],
  13:['Internado Obstetricia y Ginecología','Internado de Pediatría','TIPE: Internado de Atención Primaria','Internado de Salud Mental'],
};

// Nutrición y Dietética: https://admision.uv.cl/carreras/nutricion-y-dietetica
MALLAS_UV_EXTRA['UV-NUTRICION-DIETETICA']={
  1:['Principios Biológicos de la Nutrición','Química General y Orgánica','Matemáticas','Problemas Nutricionales Actuales','Comunicación Oral, Escrita y Virtual','Autorregulación'],
  2:['Funcionamiento de Estructuras y Sistemas del Organismo Humano I','Bioquímica','Bioquímica de Alimentos','Unidad de Investigación','Salud Pública y Nutrición','Inglés Instrumental I'],
  3:['Funcionamiento de Estructuras y Sistemas del Organismo Humano II','Requerimientos y Recomendaciones Nutricionales en el Ciclo de la Vida','Propiedades Nutricionales y Saludables de los Alimentos','Microbiología en Alimentos y en Salud','Fundamentos de la Conducta Alimentaria','Inglés Instrumental II','Programas Alimentarios'],
  4:['Fisiopatología','Métodos de Evaluación Nutricional','Estudio Científico y Experimental de los Alimentos','Aseguramiento de la Inocuidad Alimentaria','Administración','Inglés Instrumental III'],
  5:['Fisiopatología de Enfermedades de Índole Nutricional','Bioquímica Nutricional','Alimentación en el Ciclo de la Vida','Taller Planificación de Minutas e Indicadores de Calidad','Administración de Servicios de Alimentación y Nutrición','Nutrición Comunitaria','Inglés Instrumental IV'],
  6:['Dietoterapia de Enfermedades Crónicas No Transmisibles de Índole Nutricional','Taller de Eventos Gastronómicos Saludables','Aspectos Psicosociales en la Relación con el Usuario y su Familia','Diseño de Intervenciones Educativas en el Ciclo Vital','Taller Integración de Perfil de Egreso I'],
  7:['Dietoterapia del Adulto y Adulto Mayor','Regulación de los Alimentos y los Derechos del Consumidor','Formulación y Evaluación de Proyectos','Intervención Nutricional Comunitaria con Enfoque en Salud Familiar','Taller Integración de Perfil de Egreso II'],
  8:['Dietoterapia Infantil y Adolescente','Taller de Resolución de Casos Clínicos','Taller de Alimentos Funcionales','Taller de Gestión de un Servicio de Alimentación y Nutrición','Taller de Consulta y Consejería Nutricional','Taller Integración de Perfil de Egreso III'],
  9:['Práctica Profesional Nutrición Clínica','Práctica Profesional en Áreas No Tradicionales'],
  10:['Práctica Profesional Administración de un Servicio de Alimentación y Nutrición','Práctica Profesional Nutrición Comunitaria','Seminario de Título'],
};

// Obstetricia y Puericultura: https://admision.uv.cl/carreras/obstetricia-y-puericultura
MALLAS_UV_EXTRA['UV-OBSTETRICIA-PUERICULTURA']={
  1:['Anatomía','Química General y Orgánica','Biología','Histología','Psicología General','Introducción a la Matronería','Autorregulación','Lenguaje y Comunicación'],
  2:['Embriología','Bioquímica','Microbiología','Fisiología','Atención de Matronería I','Matemática Aplicada en Salud','Inglés','Educación en Salud e Interculturalidad'],
  3:['Fisiopatología','Salud Fetal y Neonatal I','Salud Ginecológica I','Salud Obstétrica I','Atención de Matronería II','Farmacología Aplicada','Salud Pública','Inglés II'],
  4:['Salud Familiar y Comunitaria','Salud Fetal y Neonatal II','Salud Ginecológica II','Salud Obstétrica II','Atención de Matronería III','Módulo Práctico Obstétrico','Sexualidad y Afectividad','Bioestadística para el Diseño de Investigación'],
  5:['Salud Familiar Aplicada I','Salud Neonatal Aplicada I','Salud Ginecológica Aplicada I','Salud Obstétrica Aplicada I','Módulo Práctico Integrado I','Gerontología','Metodología de la Investigación I','TIPE I'],
  6:['Salud Familiar Aplicada II','Salud Neonatal Aplicada II','Salud Ginecológica Aplicada II','Salud Obstétrica Aplicada II','Módulo Práctico Integrado II','Metodología de la Investigación II','Gerenciamiento y Liderazgo I'],
  7:['Salud Familiar Integrada I','Salud Neonatal Integrada I','Salud Gineco-Obstétrica Integrada I','Módulo Práctico Integrado III','Seminario de Tesis I','Gerenciamiento y Liderazgo II'],
  8:['Salud Familiar Integrada II','Salud Neonatal Integrada II','Salud Gineco-Obstétrica Integrada II','Módulo Práctico Integrado IV','Seminario de Tesis II','TIPE II'],
  9:['Internado Intrahospitalario I','Internado Salud Familiar y Gestión I'],
  10:['Internado Intrahospitalario II','Internado Salud Familiar y Gestión II'],
};

// Odontología: https://admision.uv.cl/carreras/odontologia
MALLAS_UV_EXTRA['UV-ODONTOLOGIA']={
  1:['Introducción a la Odontología','Morfología I','Ciencias Básicas I','Autorregulación'],
  2:['Introducción a la Metodología Científica','Morfología II','Ciencias Básicas II','Primeros Auxilios','Lengua Materna','Introducción a la Salud Comunitaria'],
  3:['Fundamentos para el Diagnóstico','Bases de la Imagenología','Metabolismo Normal y Patológico I','Biomateriales y Simulación Clínica','Psicología Aplicada a la Odontología','Morfología Estomatognática','Investigación en Ciencias de la Salud I','Inglés'],
  4:['Patología Bucal y Dentoalveolar','Oclusión','Metabolismo Normal y Patológico II','Fundamentos para la Clínica Odontológica','OBE y Manejo de Información Científica','Salud Familiar y Comunitaria I'],
  5:['Fundamentos de Diagnóstico y Terapéutica Periodontal','Fundamentos de Diagnóstico y Terapéutica Quirúrgica','Fundamentos de Diagnóstico y Terapéutica Endodóntica','Fundamentos de Diagnóstico y Terapéutica Operatoria','Programas y Estrategias Preventivas','Investigación en Ciencias de la Salud II'],
  6:['Terapéutica Periodontal I','Terapéutica Quirúrgica I','Terapéutica Endodóntica I','Fundamentos de Operatoria I','Fundamentos de Prótesis Removible I','Fundamentos de Prótesis Fija I','Fundamentos para el Diagnóstico y Tratamiento del Niño y del Adolescente','Taller de Integración UV I'],
  7:['Terapéutica Periodontal II','Terapéutica Quirúrgica II','Terapéutica Endodóntica II','Fundamentos de Operatoria II','Fundamentos de Prótesis Removible II','Fundamentos de Prótesis Fija II','Clínica Integral del Niño Adolescente y Pacientes con Necesidades Especiales I','Bioética Clínica'],
  8:['Clínica Quirúrgica Integrada','Clínica Integral del Adulto, Adulto Mayor y Pacientes con Necesidades Especiales I','Clínica Integral del Niño, Adolescentes y Pacientes con Necesidades Especiales II','Epidemiología','Medicina Estomatológica'],
  9:['Salud Familiar y Comunitaria II','Clínica Integral del Adulto, Adulto Mayor y Pacientes con Necesidades Especiales II','Clínica Integral del Niño, Adolescente y Pacientes con Necesidades Especiales III','Investigación en Ciencias de la Salud III'],
  10:['Proyecto de Investigación','Clínica Integral del Adulto, Adulto Mayor y Pacientes con Necesidades Especiales III','Clínica Integral del Niño, Adolescentes y Pacientes con Necesidades Especiales IV','Taller de Integración UV II'],
  11:['Sistematización y Comunicación Científica','Clínica Integral e Introducción a las Especialidades','Odontología Legal y Administración','Taller de Integración UV III'],
  12:['Internado'],
};

// Pedagogía en Filosofía: https://admision.uv.cl/carreras/pedagogia-en-filosofia
MALLAS_UV_EXTRA['UV-PEDAGOGIA-FILOSOFIA']={
  1:['Filosofía Antigua I','Introducción a la Filosofía','Ética I','Lógica I','Lenguas Clásicas I','Bases Antropológicas y Filosóficas de la Educación','Autorregulación'],
  2:['Filosofía Antigua II','Psicología General','Filosofía Social y Política I','Lógica II','Lenguas Clásicas II','Educación, Sociedad y Cultura en América Latina','Lenguaje y Comunicación'],
  3:['Filosofía Medieval','Taller de Lectura y Escritura Filosófica','Estética','Lógica III','Filosofía y Educación','Teorías Críticas sobre Educación','Inglés'],
  4:['Filosofía Moderna I','Epistemología','Ética II','Filosofía Social y Política II','Pensamiento Hispanoamericano','Práctica Inicial','Teoría del Aprendizaje en el Contexto de la Adolescencia y la Cultura Juvenil'],
  5:['Filosofía Moderna II','Didáctica de la Filosofía','Filosofía de la Ciencia','Filosofía Analítica','Lectura de Textos Filosóficos en Otro Idioma','Gestión Curricular para el Aprendizaje','Taller de Integración I'],
  6:['Filosofía Contemporánea I','Filosofía de la Lógica','Seminario I (Lógica y Filosofía de las Ciencias)','Seminario II (Historia de la Filosofía y Filosofía Práctica)','Métodos de Evaluación Educativa','Perspectivas de Género, Diversidad e Interculturalidad en la Educación','Taller de Integración II'],
  7:['Filosofía en América Latina','Filosofía Contemporánea II','Seminario III (Lógica y Filosofía de las Ciencias)','Seminario IV (Historia de la Filosofía y Filosofía Práctica)','Práctica Intermedia'],
  8:['Ciencia, Tecnología y Sociedad','Seminario V (Lógica y Filosofía de las Ciencias)','Seminario VI (Historia de la Filosofía y Filosofía Práctica)','Seminario de Pre-Tesis','Filosofía Contemporánea y Género','Métodos de Investigación en Educación','Diseño y Gestión de Proyectos Educativos'],
  9:['Tesis I','Seminario de Mención I','Práctica Profesional','Seminario de Investigación Educativa'],
  10:['Tesis II','Seminario de Mención II','Seminario de Mención III','Estrategias para el Ejercicio Profesional','Taller de Titulación'],
};

// Licenciatura en Historia y Patrimonio: https://admision.uv.cl/carreras/pedagogia-en-historia-y-ciencias-sociales
MALLAS_UV_EXTRA['UV-LICENCIATURA-HISTORIA-PATRIMONIO']={
  1:['Mundo Antiguo','Introducción a la Historia','Introducción a la Geografía','Historia y Filosofía de la Educación en Chile y en América Latina','Autorregulación'],
  2:['Mundo Medieval','Sociedades Indígenas de América y de Chile','Metodología de la Investigación Histórica','Pensamiento Político y Estado','Políticas Públicas y Sistema Educativo Chileno','Lenguaje y Comunicación'],
  3:['Mundo Moderno (XVI - XVIII)','América Colonial (XVI - XVIII)','Chile Colonial (XVII-XVIII)','Monográfico de Historia I','Teoría y Pensamiento Económico','Historia del Patrimonio','Inglés'],
  4:['Mundo Contemporáneo Siglo XVIII XIX','América Siglo XIX','Chile Siglo XIX','Monográfico de Historia II','Historiografía','Introducción a los Estudios Patrimoniales'],
  5:['Mundo Contemporáneo Siglo XX','América Siglo XX','Chile Siglo XX','Seminario de Historia de América Latina','Historiografía Chilena','Archivística','Taller de Integración I'],
  6:['Asia y África Contemporáneos','Historia de Estados Unidos y América Latina','Seminario de Historia de Chile','Seminario de Historia Mundial','Teoría de la Historia','Museología','Taller de Integración II'],
  7:['Chile y América Historia Reciente','Proyecto de Tesis','Historia y Género','Historia del Tiempo Presente','Historia y Ciencias Sociales','Políticas Culturales y Gestión Patrimonial'],
  8:['Patrimonio Regional','Tesis'],
};

// Pedagogía en Historia y Ciencias Sociales: https://admision.uv.cl/carreras/pedagogia-en-historia-y-ciencias-sociales
MALLAS_UV_EXTRA['UV-PEDAGOGIA-HISTORIA-CIENCIAS-SOCIALES']={
  1:['Mundo Antiguo','Introducción a la Historia','Introducción a la Geografía','Historia y Filosofía de la Educación en Chile y en América Latina','Autorregulación'],
  2:['Mundo Medieval','Sociedades Indígenas de América y de Chile','Metodología de la Investigación Histórica','Pensamiento Político y Estado','Políticas Públicas y Sistema Educativo Chileno','Lenguaje y Comunicación'],
  3:['Mundo Moderno (XVI - XVIII)','América Colonial (XVI - XVIII)','Chile Colonial (XVII - XVIII)','Teoría del Pensamiento Económico','Gestión en el Aula','Ética y Educación','Inglés'],
  4:['Mundo Contemporáneo Siglo XVIII XIX','América Siglo XIX','Chile Siglo XIX','Geografía Física y Problemáticas Medioambientales','Teoría del Aprendizaje en el Contexto de la Adolescencia y la Cultura Juvenil','Práctica Inicial'],
  5:['Mundo Contemporáneo Siglo XX','América Siglo XX','Chile Siglo XX','Ciudadanía, Democracia y Derechos Humanos','Gestión Curricular para el Aprendizaje','Métodos de Evaluación Educativa','Taller de Integración I'],
  6:['Historia de Estados Unidos y América Latina','Teoría de la Historia Geografía de la Población y de los','Asentamientos Humanos','Planificación Curricular y Evaluación para la Historia y Ciencias Sociales','Didáctica de la Historia','Taller de Integración II'],
  7:['Metodología de la Investigación en Ciencias Sociales','Historia del Tiempo Presente','Geografía de Chile y América','Didáctica de las Ciencias Sociales','Práctica Intermedia'],
  8:['Seminario de Historia Mundial','Seminario de Historia de Chile','Seminario de Geografía Regional de Valparaíso','Didáctica de la Formación Ciudadana','Métodos de Investigación en Educación','Taller de Reflexión sobre la Práctica I'],
  9:['Monográfico Historia I','Seminario de Grado I','Práctica Profesional'],
  10:['Monográfico Historia II','Elaboración de Proyectos Educativos en Formación Ciudadana','Taller de Reflexión sobre la Práctica II','Seminario de Grado II'],
};

// Pedagogía en Lengua y Literatura: https://admision.uv.cl/carreras/pedagogia-en-lengua-y-literatura
MALLAS_UV_EXTRA['UV-PEDAGOGIA-LENGUA-LITERATURA']={
  1:['Bases Antropológicas y Filosóficas de la Educación','Autorregulación','Competencias Digitales para el Aula','Introducción a los Estudios Literarios y Culturales','Introducción a los Estudios del Lenguaje y la Comunicación','Etimología e Historia de la Lengua'],
  2:['Educación, Sociedad y Cultura en América Latina','Lengua Materna','Pre Práctica: Cultura Escolar e Institucional','Clásicos de las Literaturas del Mundo: Época Antigua','Teorías Literarias I: Métodos de Análisis Literario','Gramática Descriptiva'],
  3:['Teorías Críticas sobre Educación','Inglés','Uso Estratégico de la Voz y el Cuerpo para el Aula','Clásicos de las Literaturas del Mundo: Época Moderna','Literaturas Precolombinas y Coloniales','Gramática Normativa','Fonética y Fonología'],
  4:['Teoría del Aprendizaje en el Contexto de la Adolescencia y la Cultura Juvenil','Práctica Inicial','Clásicos de las Literaturas del Mundo: Época Contemporánea','Teorías Literarias II: Tensiones e Indefiniciones','Géneros Discursivos','Semántica'],
  5:['Gestión Curricular para el Aprendizaje','Taller de Integración Perfil UV I','Didáctica de la Producción y Comprensión Escrita','Conformación de las Literaturas Latinoamericanas: Siglo XIX','Literatura Infantil y Juvenil: Sistemas de Producción y Circulación','Análisis del Discurso Multimodal'],
  6:['Métodos de Evaluación Educativa','Métodos de Investigación Educativa','Taller de Integración Perfil UV II','Didáctica de la Literatura: Escritura y Lectura','Consolidación de las Literaturas Latinoamericanas: Siglo XX y XXI','Métodos de Análisis de los Medios de Comunicación','Sociolingüística'],
  7:['Didáctica de la Comprensión y Producción Oral','Didáctica de la Investigación y Medios','Temas de Literatura Chilena','Análisis Fílmico','Lenguaje y Cognición','Análisis Crítico del Discurso'],
  8:['Seminario de Investigación Educativa','Diseño y Gestión de Proyectos Educativos','Perspectivas de Género, Diversidad e Interculturalidad para una Educación Inclusiva','Práctica Intermedia','Taller de Escritura Literaria'],
  9:['Trabajo de Titulación 1','Práctica Final'],
  10:['Estrategias Teatrales para el Aula','Taller de Complementos Pedagógicos y Disciplinares para el Ejercicio Docente','Trabajo de Título 2'],
};

// Pedagogía en Matemáticas o Licenciatura en Matemáticas: https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-PEDAGOGIA-MATEMATICAS-O-LICENCIATURA-MATEMATICAS']={
  1:['Fundamentos de la Matemática','Álgebra','Fundamento de Física','Matemática y Sociedad','Bases Antropológicas y Filosóficas de la Educación','Autorregulación'],
  2:['Geometría Euclidiana','Cálculo I','Taller de Pensamiento Lógico Matemático','Resolución de Problemas','Educación, Sociedad y Política en América Latina','Lenguaje y Comunicación'],
};

// Pedagogía en Matemáticas: https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas
MALLAS_UV_EXTRA['UV-PEDAGOGIA-MATEMATICAS']={
  1:['Fundamentos de la Matemática','Álgebra','Fundamento de Física','Matemática y Sociedad','Bases Antropológicas y Filosóficas de la Educación','Autorregulación'],
  2:['Geometría Euclidiana','Cálculo I','Taller de Pensamiento Lógico Matemático','Resolución de Problemas','Educación, Sociedad y Política en América Latina','Lenguaje y Comunicación'],
  3:['Sistemas Numéricos','Cálculo II','TIC y Algoritmos','Introducción a la Educación Matemática','Teoría Crítica sobre la Educación','Inglés I'],
  4:['Teoría de Números','Cálculo del Espacio','Didáctica de la Geometría','Práctica Inicial / Ser y Saber Docente','Teoría del Aprendizaje en el Contexto Adolescente'],
  5:['Álgebra Lineal','Probabilidad y Estadística I','Didáctica de las Funciones y del Cálculo','Gestión Curricular para el Aprendizaje','Inglés II','Taller de Integración I'],
  6:['Estructuras Algebraicas','Probabilidad y Estadística II','Didáctica de los Números y del Álgebra','Métodos de Evaluación Educativa','Métodos de Investigación Educativa','Taller de Integración II','Perspectiva de Género, Diversidad e Interculturalidad'],
  7:['Elementos de Teoría de Cuerpos','Física','Didáctica de la Probabilidad y la Estadística','Diseño y Gestión de Proyectos Educativos','Profundización en Matemática Educativa 1'],
  8:['Profundización en Matemática Educativa 2','Seminario de Investigación Educativa','Taller Evaluación de Perfil I','Práctica Intermedia / Ejercicio Docente'],
  9:['Trabajo de Título I','Práctica Profesional / Docente Transformador'],
  10:['Trabajo de Título II','Taller Evaluación de Perfil II'],
};

// Licenciatura en Matemáticas: https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas
MALLAS_UV_EXTRA['UV-LICENCIATURA-MATEMATICAS']={
  1:['Fundamentos de la Matemática','Álgebra','Fundamento de Física','Matemática y Sociedad','Bases Antropológicas y Filosóficas de la Educación','Autorregulación'],
  2:['Geometría Euclidiana','Cálculo I','Taller de Pensamiento Lógico Matemático','Resolución de Problemas','Educación, Sociedad y Política en América Latina','Lenguaje y Comunicación'],
  3:['Álgebra Lineal','Cálculo II','Sistemas Numéricos','TIC y Algoritmos','Taller de Pensamiento Lógico Matemático II','Inglés I'],
  4:['Estructuras Algebraicas','Teoría de Números','Cálculo III','Programación Científica','Ecuaciones Diferenciales'],
  5:['Estructuras Algebraicas II','Álgebra Multilineal','Análisis Real','Probabilidad y Estadística I','Física','Taller de Integración I'],
  6:['Estructuras Algebraicas III','Medida e Integración','Topología','Probabilidad y Estadística II','Taller de Integración II'],
  7:['Módulos y Álgebras de LIE','Variable Compleja','Topología Diferencial','Inglés II'],
  8:['Análisis Funcional','Topología Algebraica','Trabajo de Grado'],
};

// Pedagogía en Música: https://admision.uv.cl/carreras/pedagogia-en-musica
MALLAS_UV_EXTRA['UV-PEDAGOGIA-MUSICA']={
  1:['Lectoescritura Musical I','Polifonía y Análisis I','Música, Cultura y Sociedad I','Formación Instrumental I','Bases Antropológicas y Filosóficas de la Educación','Autorregulación'],
  2:['Lectoescritura Musical II','Polifonía y Análisis II','Música, Cultura y Sociedad II','Formación Instrumental II','Educación, Sociedad y Cultura en América Latina','Lenguaje y Comunicación'],
  3:['Lectoescritura Musical III','Polifonía y Análisis III','Música, Cultura y Sociedad III','Formación Instrumental III','Teorías Críticas sobre Educación','Inglés'],
  4:['Lectoescritura Musical IV','Polifonía y Análisis IV','Música, Cultura y Sociedad IV','Formación Instrumental IV','Teoría del Aprendizaje en el Contexto de la Adolescencia y la Cultura Juvenil','Práctica Inicial / Ser y Saber Docente'],
  5:['Práctica y Dirección Coral I','Creación y Arreglos Musicales para el Aula I','Didáctica de la Música en el Aula I','Formación Instrumental Ensamble Latinoamericano','Gestión Curricular para el Aprendizaje','Taller de Integración I'],
  6:['Práctica y Dirección Coral II','Creación y Arreglos Musicales para el Aula II','Didáctica de la Música en el Aula II','Métodos de Evaluación Educativa','Métodos de Investigación en Educación','Taller de Integración II'],
  7:['Música, Tecnología y Nuevos Medios para Contexto Escolar I','Etnografía y Prácticas Folklóricas I','Práctica y Dirección de Ensambles I','Práctica Intermedia / Ejercicio Docente'],
  8:['Música, Tecnología y Nuevos Medios para Contexto Escolar II','Etnografía y Prácticas Folklóricas II','Práctica y Dirección de Ensambles II','Seminario de Investigación Educativa','Diseño y Gestión de Proyectos Educativos','Perspectivas de Género, Diversidad e Interculturalidad en la Educación'],
  9:['Seminario de Grado: Licenciatura en Música I','Práctica Profesional / Docente Transformador','Seminario de Titulación I'],
  10:['Seminario de Grado: Licenciatura en Música II','Taller de Complementos Pedagógicos y Disciplinares para el Ejercicio Profesional Docente','Seminario de Titulación II'],
};

// Psicología: https://admision.uv.cl/carreras/psicologia
// Fuera los ramos con * (7.° y 8.°) y las prácticas con ** (9.° y 10.°): son alternativas entre líneas.
MALLAS_UV_EXTRA['UV-PSICOLOGIA']={
  1:['Introducción a las Ciencias Básicas para la Psicología','Introducción a la Psicología','Fundamentos Socioculturales','Ética, Legislación y Derechos Humanos','Taller de Desarrollo Personal I','Taller de Desarrollo Cognoscitivo I'],
  2:['Neurociencias','Psicología del Ciclo Vital y Género','Psicología Social I','Fundamentos Epistemológicos para la Psicología I','Taller de Desarrollo Personal II','Taller de Desarrollo Cognoscitivo II'],
  3:['Neuropsicología Cognitiva I','Psicología del Ciclo Vital y Etapas del Desarrollo','Psicología Social II','Fundamentos Epistemológicos para la Psicología II','Fundamentos Estadísticos para la Psicología','Inglés','Práctica Inicial I'],
  4:['Neuropsicología Cognitiva II','Psicología de la Personalidad','Psicología de la Comunicación','Psicopatología Social','Estadística Aplicada a la Psicología','Práctica Inicial II'],
  5:['Psicopatología I','Evaluación Psicológica I','Metodología Cuantitativa','Introducción a la Psicoterapia I','Psicología Social Aplicada I','Psicología Educacional I'],
  6:['Psicopatología II','Evaluación Psicológica II','Metodología Cualitativa','Introducción a la Psicoterapia II','Psicología Social Aplicada II','Psicología Educacional II'],
  7:['Seminario de Investigación I','Práctica Intermedia I','Taller de Integración UV I'],
  8:['Seminario de Investigación II','Práctica Intermedia II','Taller de Integración UV II'],
};

// Química y Farmacia: https://admision.uv.cl/carreras/quimica-y-farmacia
MALLAS_UV_EXTRA['UV-QUIMICA-FARMACIA']={
  1:['Química General I','Matemáticas','Biología Celular','Introducción al Laboratorio','Introducción a la Química y Farmacia','Anatomía','Taller Nivelación de Lengua Materna'],
  2:['Química General II','Cálculo','Fisiología I','Química Orgánica I','Introducción a la Estadística','Taller Nivelación Inglés'],
  3:['Química Orgánica II','Química Analítica','Fisiología II','Administración de Organizaciones','Bioquímica','Ética'],
  4:['Botánica','Análisis Instrumental','Fisiopatología','Fisicoquímica','Administración de Recursos Humanos','Introducción a la Química Farmacéutica'],
  5:['Farmacognosia','Biología Molecular','Operaciones Unitarias','Química Farmacéutica I','Microbiología','Legislación Farmacéutica'],
  6:['Biofarmacia','Farmacología I','Inmunología','Química Farmacéutica II','Práctica Profesional Farmacia I','Bioestadística'],
  7:['Tecnología Farmacéutica I','Farmacología II','Química Fisiológica y Patológica','Salud Pública y Epidemiología','Química de Alimentos','Metodología de la Investigación','Taller de Integración Perfil de Egreso I'],
  8:['Tecnología Farmacéutica II','Farmacia Asistencial','Nutrición','Gestión de Calidad','Bioquímica Clínica','Seminario de Licenciatura','Taller Integración Perfil de Egreso II'],
  9:['Farmacia Clínica I','Cosmética','Toxicología','Gestión Comercial','Medicamentos Complementarios','Práctica Profesional II','Taller Integración Perfil de Egreso III'],
  10:['Farmacia Clínica II','Unidad de Investigación I o Internado I','Práctica Profesional III'],
  11:['Unidad de Investigación II o Internado II'],
};

// Sociología: https://admision.uv.cl/carreras/sociologia
MALLAS_UV_EXTRA['UV-SOCIOLOGIA']={
  1:['Introducción a la Sociología','Autorregulación: Taller de Escritura Sociológica I','Pensamiento Lógico Matemático','Introducción a las Ciencias Sociales','Historia Social y Política Latinoamericana','Inglés I'],
  2:['Teoría Sociológica Clásica','Taller de Escritura Sociológica II','Introducción a los Métodos de Investigación Social','Teoría Política','Historia Social y Política de Chile Siglo XX','Inglés II'],
  3:['Teoría Sociológica Moderna','Sociología del Género','Métodos Cuantitativos I','Economía','Inglés III'],
  4:['Teoría Social y Sociología Latinoamericanas','Sociología de los Derechos Humanos','Estadística I','Políticas Públicas','Métodos Cualitativos I','Inglés IV'],
  5:['Teoría Social Contemporánea I','Práctica Temprana: TIPE I','Estadística II','Taller de Formulación de Proyectos Sociales'],
  6:['Teoría Social Contemporánea II','Práctica Temprana: TIPE II','Sociología y Ciclos de Vida','Taller de Evaluación de Proyectos Sociales','Método Cualitativos II'],
  7:['Estructura Social y Desigualdad','Práctica Temprana III: TIPE','Métodos Cuantitativos II','Acción Colectiva y Movimientos Sociales'],
  8:['Seminario Teórico','Taller de Escritura Sociológica y Comunicaciones','Seminario Metodológico','Sociología del Territorio'],
  9:['Práctica Profesional'],
  10:['Seminario de Titulación'],
};

// Teatro: https://admision.uv.cl/carreras/teatro
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-TEATRO']={
  1:['Actuación I','Voz I','Movimiento I','Orígenes del Teatro','Teoría de la Representación','Escenotecnia','Lenguaje y Cultura Universitaria'],
  2:['Actuación II','Voz II','Movimiento II','Teatro Medieval y Renacentista','Semiótica','Psicología General y Autorregulación','Inglés'],
  3:['Actuación III','Voz III','Movimiento III','Teatro Moderno Europeo','Estructuras Dramatúrgicas','Metodología de la Investigación I','Diseño Escénico I'],
  4:['Taller de Actuación I','Taller de Voz I','Taller de Movimiento I','Arte y Cultura Contemporánea','Poéticas Escénicas','Estética','Diseño Escénico II'],
  5:['Taller de Actuación II','Taller de Voz II','Taller de Movimiento II','Teatro en Latinoamérica','Artes Escénicas y Performatividad','Introducción a la Didáctica Teatral','Introducción a la Dramaturgia','TIPE I'],
  6:['Taller de Actuación III','Taller de Voz III','Taller de Movimiento III','Teatro en Chile','Introducción a la Producción Teatral','Introducción a la Dirección Teatral','TIPE II'],
};

// Teatro mención Didáctica Teatral: https://admision.uv.cl/carreras/teatro
MALLAS_UV_EXTRA['UV-TEATRO-DIDACTICA-TEATRAL']={
  1:['Actuación I','Voz I','Movimiento I','Orígenes del Teatro','Teoría de la Representación','Escenotecnia','Lenguaje y Cultura Universitaria'],
  2:['Actuación II','Voz II','Movimiento II','Teatro Medieval y Renacentista','Semiótica','Psicología General y Autorregulación','Inglés'],
  3:['Actuación III','Voz III','Movimiento III','Teatro Moderno Europeo','Estructuras Dramatúrgicas','Metodología de la Investigación I','Diseño Escénico I'],
  4:['Taller de Actuación I','Taller de Voz I','Taller de Movimiento I','Arte y Cultura Contemporánea','Poéticas Escénicas','Estética','Diseño Escénico II'],
  5:['Taller de Actuación II','Taller de Voz II','Taller de Movimiento II','Teatro en Latinoamérica','Artes Escénicas y Performatividad','Introducción a la Didáctica Teatral','Introducción a la Dramaturgia','TIPE I'],
  6:['Taller de Actuación III','Taller de Voz III','Taller de Movimiento III','Teatro en Chile','Introducción a la Producción Teatral','Introducción a la Dirección Teatral','TIPE II'],
  7:['Taller Puesta en Escena I','Metodología de la Investigación II','Arte y Educación','Psicología de Grupos','Identidad Pedagógica'],
  8:['Taller Puesta en Escena II','Tesina','Práctica Seminario de Didáctica Teatral'],
  9:['Taller de Título'],
};

// Teatro mención Dirección Teatral: https://admision.uv.cl/carreras/teatro
MALLAS_UV_EXTRA['UV-TEATRO-DIRECCION-TEATRAL']={
  1:['Actuación I','Voz I','Movimiento I','Orígenes del Teatro','Teoría de la Representación','Escenotecnia','Lenguaje y Cultura Universitaria'],
  2:['Actuación II','Voz II','Movimiento II','Teatro Medieval y Renacentista','Semiótica','Psicología General y Autorregulación','Inglés'],
  3:['Actuación III','Voz III','Movimiento III','Teatro Moderno Europeo','Estructuras Dramatúrgicas','Metodología de la Investigación I','Diseño Escénico I'],
  4:['Taller de Actuación I','Taller de Voz I','Taller de Movimiento I','Arte y Cultura Contemporánea','Poéticas Escénicas','Estética','Diseño Escénico II'],
  5:['Taller de Actuación II','Taller de Voz II','Taller de Movimiento II','Teatro en Latinoamérica','Artes Escénicas y Performatividad','Introducción a la Didáctica Teatral','Introducción a la Dramaturgia','TIPE I'],
  6:['Taller de Actuación III','Taller de Voz III','Taller de Movimiento III','Teatro en Chile','Introducción a la Producción Teatral','Introducción a la Dirección Teatral','TIPE II'],
  7:['Taller Puesta en Escena I','Metodología de la Investigación II','Técnicas en Dirección Escénica','Estéticas Escénicas','Problemáticas de la Práctica Escénica Contemporánea'],
  8:['Taller Puesta en Escena II','Tesina','Práctica Seminario de Dirección Teatral'],
  9:['Taller de Título'],
};

// Teatro mención Dramaturgia: https://admision.uv.cl/carreras/teatro
MALLAS_UV_EXTRA['UV-TEATRO-DRAMATURGIA']={
  1:['Actuación I','Voz I','Movimiento I','Orígenes del Teatro','Teoría de la Representación','Escenotecnia','Lenguaje y Cultura Universitaria'],
  2:['Actuación II','Voz II','Movimiento II','Teatro Medieval y Renacentista','Semiótica','Psicología General y Autorregulación','Inglés'],
  3:['Actuación III','Voz III','Movimiento III','Teatro Moderno Europeo','Estructuras Dramatúrgicas','Metodología de la Investigación I','Diseño Escénico I'],
  4:['Taller de Actuación I','Taller de Voz I','Taller de Movimiento I','Arte y Cultura Contemporánea','Poéticas Escénicas','Estética','Diseño Escénico II'],
  5:['Taller de Actuación II','Taller de Voz II','Taller de Movimiento II','Teatro en Latinoamérica','Artes Escénicas y Performatividad','Introducción a la Didáctica Teatral','Introducción a la Dramaturgia','TIPE I'],
  6:['Taller de Actuación III','Taller de Voz III','Taller de Movimiento III','Teatro en Chile','Introducción a la Producción Teatral','Introducción a la Dirección Teatral','TIPE II'],
  7:['Taller Puesta en Escena I','Metodología de la Investigación II','Técnica Escritural','Formatos de Escritura','Problemáticas de la Práctica Escénica Contemporánea'],
  8:['Taller Puesta en Escena II','Tesina','Práctica Seminario de Dramaturgia'],
  9:['Taller de Título'],
};

// Teatro mención Producción Teatral: https://admision.uv.cl/carreras/teatro
MALLAS_UV_EXTRA['UV-TEATRO-PRODUCCION-TEATRAL']={
  1:['Actuación I','Voz I','Movimiento I','Orígenes del Teatro','Teoría de la Representación','Escenotecnia','Lenguaje y Cultura Universitaria'],
  2:['Actuación II','Voz II','Movimiento II','Teatro Medieval y Renacentista','Semiótica','Psicología General y Autorregulación','Inglés'],
  3:['Actuación III','Voz III','Movimiento III','Teatro Moderno Europeo','Estructuras Dramatúrgicas','Metodología de la Investigación I','Diseño Escénico I'],
  4:['Taller de Actuación I','Taller de Voz I','Taller de Movimiento I','Arte y Cultura Contemporánea','Poéticas Escénicas','Estética','Diseño Escénico II'],
  5:['Taller de Actuación II','Taller de Voz II','Taller de Movimiento II','Teatro en Latinoamérica','Artes Escénicas y Performatividad','Introducción a la Didáctica Teatral','Introducción a la Dramaturgia','TIPE I'],
  6:['Taller de Actuación III','Taller de Voz III','Taller de Movimiento III','Teatro en Chile','Introducción a la Producción Teatral','Introducción a la Dirección Teatral','TIPE II'],
  7:['Taller Puesta en Escena I','Metodología de la Investigación II','Gestión Pública y Privada','Administración','Medios y Difusión'],
  8:['Taller Puesta en Escena II','Tesina','Práctica Seminario de Producción Teatral'],
  9:['Taller de Título'],
};

// Tecnología Médica: https://admision.uv.cl/carreras/tecnologia-medica
// Semestres comunes: la mención se elige como otra opción.
MALLAS_UV_EXTRA['UV-TECNOLOGIA-MEDICA']={
  1:['Anatomía General y del Sistema Locomotor','Biología Celular y Molecular','Química General y Orgánica','Matemática Aplicada','Histología General','Autorregulación'],
  2:['Anatomía del Sistema Nervioso y Esplacnología','Fisiología','Bioquímica','Física General','Lengua Materna','Inglés I'],
  3:['Fisiopatología General','Microbiología','Fundamentos de Farmacología','Psicología Aplicada','Física Integrada','Inglés II'],
  4:['Fisiopatología de Sistemas','Bioestadística','Salud Pública','Gestión y Liderazgo en Salud','Bioética y Legislación General','Técnicas Generales de Enfermería'],
};

// Tecnología Médica mención Imagenología y Física Médica: https://admision.uv.cl/carreras/tecnologia-medica
MALLAS_UV_EXTRA['UV-TECNOLOGIA-MEDICA-IMAGENOLOGIA-FISICA-MEDICA']={
  1:['Anatomía General y del Sistema Locomotor','Biología Celular y Molecular','Química General y Orgánica','Matemática Aplicada','Histología General','Autorregulación'],
  2:['Anatomía del Sistema Nervioso y Esplacnología','Fisiología','Bioquímica','Física General','Lengua Materna','Inglés I'],
  3:['Fisiopatología General','Microbiología','Fundamentos de Farmacología','Psicología Aplicada','Física Integrada','Inglés II'],
  4:['Fisiopatología de Sistemas','Bioestadística','Salud Pública','Gestión y Liderazgo en Salud','Bioética y Legislación General','Técnicas Generales de Enfermería'],
  5:['Técnicas Radiológicas I','Electromagnetismo','Protección Radiológica y Dosimetría','Anatomía Radiológica','TIPE I'],
  6:['Técnicas Radiológicas II','Física Aplicada I','Esplacnoradiología','Fundamentos de la Metodología de la Investigación','TIPE II'],
  7:['Tomografía Computarizada de Rutina','Resonancia Magnética','Angiografía y Hemodinamia','Física Nuclear Aplicada','Metodología de la Investigación Aplicada','TIPE III'],
  8:['Medicina Nuclear','Radioterapia','Ecotomografía','Imagenología Compleja','Seminario de Investigación'],
  9:['Práctica Profesional'],
  10:['Seminario de Título'],
};

// Tecnología Médica mención Morfofisiopatología y Citodiagnóstico: https://admision.uv.cl/carreras/tecnologia-medica
MALLAS_UV_EXTRA['UV-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA-CITODIAGNOSTICO']={
  1:['Anatomía General y del Sistema Locomotor','Biología Celular y Molecular','Química General y Orgánica','Matemática Aplicada','Histología General','Autorregulación'],
  2:['Anatomía del Sistema Nervioso y Esplacnología','Fisiología','Bioquímica','Física General','Lengua Materna','Inglés I'],
  3:['Fisiopatología General','Microbiología','Fundamentos de Farmacología','Psicología Aplicada','Física Integrada','Inglés II'],
  4:['Fisiopatología de Sistemas','Bioestadística','Salud Pública','Gestión y Liderazgo en Salud','Bioética y Legislación General','Técnicas Generales de Enfermería'],
  5:['Histología Aplicada','Anatomía Patológica I','Técnica Histológica','Bioquímica Aplicada','TIPE I'],
  6:['Citogenética','Anatomía Patológica II','Histoquímica','Medicina Legal','Fundamentos de la Metodología de la Investigación','TIPE II'],
  7:['Citopatología Ginecológica','Inmunohistoquímica','Metodología de la Investigación Aplicada','TIPE III'],
  8:['Citopatología de Sistemas','Biotecnología','Seminario de Investigación'],
  9:['Práctica Profesional'],
  10:['Seminario de Título'],
};

// Tecnología Médica mención Oftalmología y Optometría: https://admision.uv.cl/carreras/tecnologia-medica
MALLAS_UV_EXTRA['UV-TECNOLOGIA-MEDICA-OFTALMOLOGIA-OPTOMETRIA']={
  1:['Anatomía General y del Sistema Locomotor','Biología Celular y Molecular','Química General y Orgánica','Matemática Aplicada','Histología General','Autorregulación'],
  2:['Anatomía del Sistema Nervioso y Esplacnología','Fisiología','Bioquímica','Física General','Lengua Materna','Inglés I'],
  3:['Fisiopatología General','Microbiología','Fundamentos de Farmacología','Psicología Aplicada','Física Integrada','Inglés II'],
  4:['Fisiopatología de Sistemas','Bioestadística','Salud Pública','Gestión y Liderazgo en Salud','Bioética y Legislación General','Técnicas Generales de Enfermería'],
  5:['Morfofisiología del Sistema Ocular','Métodos de Exploración del Sistema Visual','Atención Primaria en Oftalmología','Introducción al Estrabismo','Óptica','TIPE I'],
  6:['Fisiopatología Ocular','Glaucoma','Técnicas de Estudio Campimétrico','Estrabismo y Técnicas Aplicadas','Fundamentos de la Metodología de Investigación','TIPE II'],
  7:['Imagenología Ocular de Polo Posterior','Neuro-Oftalmología','Optometría','Técnicas Ortóptricas y Pleópticas','Metodología de la Investigación Aplicada','TIPE III'],
  8:['Imagenología Ocular de Polo Anterior y Técnicas Especiales','Optometría Avanzada','Taller de Terapia Visual','Baja Visión','Seminario de Investigación'],
  9:['Práctica Profesional'],
  10:['Seminario de Título'],
};

// Trabajo Social: https://admision.uv.cl/carreras/trabajo-social
MALLAS_UV_EXTRA['UV-TRABAJO-SOCIAL']={
  1:['Epistemología de las Ciencias Sociales','Psicología General','Contextos Sociojurídicos y Trabajo Social I','Fundamentos Teóricos del Trabajo Social','Estado, Políticas Públicas y Bienestar Social','Economía','Taller de Desarrollo Profesional'],
  2:['Sociología General','Psicología del Desarrollo Humano','Antropología Social','Ética y Trabajo Social','Contextos Sociojurídicos y Trabajo Social II','Taller de Comunicación Oral y Escrita'],
  3:['Fundamentos de la Investigación Social','Psicología Social','Historia Social y Económica','Teorías y Modelos de Intervención Social','Salud Mental y Trabajo Social','Planificación Social','Inglés'],
  4:['Metodología de la Investigación Social Cuantitativa','Metodología de la Investigación Social Cualitativa','Metodología de la Intervención Social I','Teoría Organizacional','Práctica de Aproximación a la Realidad Social (TIPE I)'],
  5:['Estadística y Recursos Digitales para el Trabajo Social','Metodología de la Intervención Social II','Práctica de Intervención Social I','Taller de Políticas Públicas I','Diseño y Gestión de Proyectos Sociales y Productivos'],
  6:['Sistematización en el Trabajo Social','Metodología de la Intervención Social III','Práctica de Intervención Social II','Taller de Políticas Públicas II','Evaluación de Proyectos Sociales y Productivos'],
  7:['Seminario de Grado I','Género, Identidades y Trabajo Social','Práctica de Intervención Social III (TIPE II)','Protección Social'],
  8:['Seminario de Grado II','Interculturalidad y Trabajo Social','Gestión Financiera','Medioambiente, Territorio y Trabajo Social'],
  9:['Práctica Integrada I'],
  10:['Práctica Integrada II','Taller de Desarrollo Profesional II'],
};

// Prerrequisitos y siglas de los decretos de plan de estudios (fuentes en
// docs/mallas-uv.md). Ecología va sin siglas: el decreto las escribe de dos formas.
var REQUISITOS_UV_EXTRA={},SIGLAS_UV_EXTRA={};
REQUISITOS_UV_EXTRA['UV-INGENIERIA-CIVIL']={"Cálculo Diferencial":"Fundamentos de Matemática","Álgebra":"Fundamentos de Matemática","Ingeniería, Innovación y Emprendimiento":"Desafíos de Ingeniería","Programación":"Fundamentos de Programación","Cálculo Integral y Series":"Cálculo Diferencial","Álgebra Lineal":"Álgebra","Física Mecánica":"Fundamentos de Física;Cálculo Diferencial","Dibujo en Ingeniería y Topografía":"Fundamentos de Programación","Materiales para Ingeniería Civil":"Desafíos de Ingeniería;Química para Ingeniería","Cálculo en Varias Variables":"Cálculo Integral y Series;Álgebra Lineal","Ecuaciones Diferenciales Ordinarias":"Cálculo Integral y Series;Álgebra Lineal","Física Calor y Ondas":"Física Mecánica;Cálculo Integral y Series","Estática de Estructuras":"Cálculo Diferencial;Dibujo en Ingeniería y Topografía;Física Mecánica","Economía":"Cálculo Diferencial","Física Electromagnetismo":"Física Mecánica;Cálculo Integral y Series","Cálculo Avanzado":"Cálculo en Varias Variables;Ecuaciones Diferenciales Ordinarias","Métodos Numéricos":"Cálculo en Varias Variables;Ecuaciones Diferenciales Ordinarias","Mecánica de Sólidos":"Cálculo Integral y Series;Estática de Estructuras","Mecánica de Fluidos":"Cálculo en Varias Variables;Física Mecánica","Mecánica de Suelos I":"Mecánica de Sólidos","Análisis Estructural":"Cálculo en Varias Variables;Ecuaciones Diferenciales Ordinarias;Mecánica de Sólidos","Hidráulica Teórica":"Métodos Numéricos;Mecánica de Fluidos","Comunicación Efectiva para Liderazgo":"Desarrollo Personal;Ingeniería, Innovación y Emprendimiento;Práctica Básica","Probabilidad y Estadística":"Cálculo en Varias Variables","Sistemas y Procesos Constructivos":"Mecánica de Sólidos;Práctica Básica","Mecánica de Suelos II":"Mecánica de Suelos I","Dinámica de Estructuras":"Cálculo Avanzado;Métodos Numéricos;Análisis Estructural","Hidrología para Ingeniería Civil":"Mecánica de Fluidos;Probabilidad y Estadística","Infraestructura y Sistemas de Transporte":"Economía;Mecánica de Sólidos","Diseño en Hormigón Armado":"Análisis Estructural;Sistemas y Procesos Constructivos","Diseño en Acero":"Análisis Estructural;Sistemas y Procesos Constructivos","Sistemas de Contención y Fundaciones":"Sistemas y Procesos Constructivos;Mecánica de Suelos II","Hidráulica Aplicada":"Cálculo Avanzado;Hidráulica Teórica;Hidrología para Ingeniería Civil","Diseño de Obras Marítimas":"Mecánica de Fluidos;Mecánica de Suelos II;Dinámica de Estructuras","Inglés II":"Inglés I","Ingeniería Sanitaria y PTA":"Hidráulica Aplicada","Máquinas y Sistemas Hidráulicos":"Hidráulica Teórica;Hidrología para Ingeniería Civil","Ingeniería Vial":"Sistemas y Procesos Constructivos;Infraestructura y Sistemas de Transporte","Ingeniería Sísmica":"Dinámica de Estructuras;Diseño en Hormigón Armado;Diseño en Acero","Gestión y Evaluación de Proyectos":"Comunicación Efectiva para Liderazgo;Sistemas y Procesos Constructivos","TIPE II":"TIPE I","Proyecto Hidráulico":"Ingeniería Sanitaria y PTA;Máquinas y Sistemas Hidráulicos;Gestión y Evaluación de Proyectos","Proyecto Vial":"Ingeniería Vial;Gestión y Evaluación de Proyectos","Proyecto Estructural":"Sistemas de Contención y Fundaciones;Ingeniería Sísmica","Evaluación Ambiental de Proyectos":"Sistemas y Procesos Constructivos;Gestión y Evaluación de Proyectos","Taller de Título I":"Máquinas y Sistemas Hidráulicos;Ingeniería Vial;Ingeniería Sísmica","Inglés III":"Inglés II","Práctica Básica":"Cálculo Diferencial;Dibujo en Ingeniería y Topografía;Física Mecánica"};
SIGLAS_UV_EXTRA['UV-INGENIERIA-CIVIL']={"Fundamentos de Matemática":"MAT111","Desarrollo Personal":"CFG111","Desafíos de Ingeniería":"ING111","Fundamentos de Programación":"PRO111","Fundamentos de Física":"FIS111","Cálculo Diferencial":"MAT121","Álgebra":"MAT122","Ingeniería, Innovación y Emprendimiento":"ING121","Programación":"PRO121","Química para Ingeniería":"QUI121","Cálculo Integral y Series":"MAT211","Álgebra Lineal":"MAT212","Física Mecánica":"FIS211","Dibujo en Ingeniería y Topografía":"ICIV211","Materiales para Ingeniería Civil":"ICIV212","Cálculo en Varias Variables":"MAT221","Ecuaciones Diferenciales Ordinarias":"MAT222","Física Calor y Ondas":"FIS221","Estática de Estructuras":"ICIV221","Economía":"ICIV222","Física Electromagnetismo":"FIS311","Cálculo Avanzado":"ICIV311","Métodos Numéricos":"ICIV312","Mecánica de Sólidos":"ICIV313","Mecánica de Fluidos":"ICIV314","Mecánica de Suelos I":"ICIV321","Análisis Estructural":"ICIV322","Hidráulica Teórica":"ICIV323","Comunicación Efectiva para Liderazgo":"ICIV324","Probabilidad y Estadística":"ICIV325","Inglés I":"ICIV326","Sistemas y Procesos Constructivos":"ICIV411","Mecánica de Suelos II":"ICIV412","Dinámica de Estructuras":"ICIV413","Hidrología para Ingeniería Civil":"ICIV414","Infraestructura y Sistemas de Transporte":"ICIV415","TIPE I":"ICIV416","Diseño en Hormigón Armado":"ICIV421","Diseño en Acero":"ICIV422","Sistemas de Contención y Fundaciones":"ICIV423","Hidráulica Aplicada":"ICIV424","Diseño de Obras Marítimas":"ICIV425","Inglés II":"ICIV426","Ingeniería Sanitaria y PTA":"ICIV511","Máquinas y Sistemas Hidráulicos":"ICIV512","Ingeniería Vial":"ICIV513","Ingeniería Sísmica":"ICIV514","Gestión y Evaluación de Proyectos":"ICIV515","TIPE II":"ICIV516","Proyecto Hidráulico":"ICIV521","Proyecto Vial":"ICIV522","Proyecto Estructural":"ICIV523","Evaluación Ambiental de Proyectos":"ICIV524","Taller de Título I":"ICIV525","Inglés III":"ICIV526","Taller de Título II":"ICIV611","Práctica Básica":"ICIV315"};
REQUISITOS_UV_EXTRA['UV-INGENIERIA-CIVIL-INFORMATICA']={"Cálculo Diferencial":"Fundamentos de Matemática","Álgebra":"Fundamentos de Matemática","Ingeniería, Innovación y Emprendimiento":"Desafíos de Ingeniería","Programación":"Fundamentos de Programación","Cálculo Integral y Series":"Cálculo Diferencial","Álgebra Lineal":"Álgebra","Física Mecánica":"Fundamentos de Física;Cálculo Diferencial","Programación Avanzada":"Programación","Hardware Digital":"Fundamentos de Programación","Inglés Básico":"Desarrollo Personal","Cálculo en Varias Variables":"Cálculo Integral y Series","Ecuaciones Diferenciales Ordinarias":"Cálculo Integral y Series;Álgebra Lineal","Física Calor y Ondas":"Física Mecánica;Cálculo Integral y Series","Redes de Computadores":"Programación;Hardware Digital","Matemáticas Discretas":"Fundamentos de Matemática;Fundamentos de Programación","Inglés Elemental":"Inglés Básico","Física Electromagnetismo":"Física Mecánica;Cálculo Integral y Series","Estructuras de Datos":"Programación Avanzada;Hardware Digital","Arquitectura de Computadores":"Hardware Digital","Modelos de Base de Datos":"Programación Avanzada","Fundamentos de Ingeniería de Software":"Programación Avanzada","Laboratorio de Redes de Computadores":"Programación Avanzada","Inglés Intermedio":"Inglés Elemental","Sistemas Operativos":"Programación;Arquitectura de Computadores","Aplicaciones Web":"Programación Avanzada;Modelos de Base de Datos","Ingeniería de Requisitos":"Fundamentos de Ingeniería de Software","Experiencia del Usuario":"Modelos de Base de Datos","Inglés Avanzado":"Inglés Intermedio","Estadística Computacional":"Cálculo en Varias Variables;Análisis y Diseño de Algoritmos","Arquitectura de Software":"Ingeniería de Requisitos","Sistemas de Información":"Fundamentos de Ingeniería de Software","Administración de Base de Datos":"Aplicaciones Web","Taller de Integración del Perfil Sello UV II":"Taller de Integración del Perfil Sello UV I","Pruebas de Sistemas":"Fundamentos de Ingeniería de Software;Sistemas Operativos;Aplicaciones Web","Redes Avanzadas de Computadores":"Laboratorio de Redes de Computadores;Sistemas Operativos","Lenguajes de Programación":"Lenguajes y Autómatas","Ciencia de Datos":"Administración de Base de Datos","Contabilidad y Finanzas":"Fundamentos de Matemática;Ética","Gestión de Proyectos Informáticos":"Arquitectura de Software","Fundamentos de Inteligencia Artificial":"Análisis y Diseño de Algoritmos;Estadística Computacional","Simulación":"Programación Avanzada;Estadística Computacional","Ciberseguridad":"Fundamentos de Ingeniería de Software;Sistemas Operativos;Aplicaciones Web","Economía":"Administración General","Evaluación de Proyectos":"Administración General;Contabilidad y Finanzas","Inteligencia de Negocios":"Ciencia de Datos","Seminario de Título":"Proyecto de Título","Práctica Profesional II":"Práctica Profesional I"};
SIGLAS_UV_EXTRA['UV-INGENIERIA-CIVIL-INFORMATICA']={"Fundamentos de Matemática":"MAT111","Desarrollo Personal":"CFG111","Desafíos de Ingeniería":"ING111","Fundamentos de Programación":"PRO111","Fundamentos de Física":"FIS111","Cálculo Diferencial":"MAT121","Álgebra":"MAT122","Ingeniería, Innovación y Emprendimiento":"ING121","Programación":"PRO121","Química para Ingeniería":"QUI121","Cálculo Integral y Series":"MAT211","Álgebra Lineal":"MAT212","Física Mecánica":"FIS211","Programación Avanzada":"CIN211","Hardware Digital":"CIN212","Inglés Básico":"CIN213","Cálculo en Varias Variables":"MAT221","Ecuaciones Diferenciales Ordinarias":"MAT222","Física Calor y Ondas":"FIS221","Redes de Computadores":"CIN221","Matemáticas Discretas":"CIN222","Inglés Elemental":"CIN223","Física Electromagnetismo":"FIS311","Estructuras de Datos":"CIN311","Arquitectura de Computadores":"CIN312","Modelos de Base de Datos":"CIN313","Fundamentos de Ingeniería de Software":"CIN314","Laboratorio de Redes de Computadores":"CIN315","Inglés Intermedio":"CIN316","Análisis y Diseño de Algoritmos":"CIN321","Sistemas Operativos":"CIN322","Aplicaciones Web":"CIN323","Ingeniería de Requisitos":"CIN324","Experiencia del Usuario":"CIN325","Inglés Avanzado":"CIN326","Taller de Integración del Perfil Sello UV I":"CIN327","Estadística Computacional":"CIN411","Lenguajes y Autómatas":"CIN412","Arquitectura de Software":"CIN413","Sistemas de Información":"CIN414","Administración de Base de Datos":"CIN415","Ética":"CIN416","Taller de Integración del Perfil Sello UV II":"CIN417","Pruebas de Sistemas":"CIN421","Redes Avanzadas de Computadores":"CIN422","Lenguajes de Programación":"CIN423","Ciencia de Datos":"CIN424","Taller de Integración Tecnológica":"CIN425","Administración General":"CIN426","Contabilidad y Finanzas":"CIN427","Gestión de Proyectos Informáticos":"CIN511","Fundamentos de Inteligencia Artificial":"CIN512","Simulación":"CIN513","Ciberseguridad":"CIN514","Economía":"CIN515","Evaluación de Proyectos":"CIN521","Inteligencia de Negocios":"CIN522","Proyecto de Título":"CIN523","Seminario de Título":"CIN611","Práctica Profesional I":"CIN227","Práctica Profesional II":"CIN428"};
REQUISITOS_UV_EXTRA['UV-OBSTETRICIA-PUERICULTURA']={"Embriología":"Anatomía;Biología","Bioquímica":"Química General y Orgánica","Microbiología":"Biología;Histología","Fisiología":"Anatomía;Biología;Histología","Atención de Matronería I":"Anatomía;Biología;Introducción a la Matronería","Inglés":"Lenguaje y Comunicación","Educación en Salud e Interculturalidad":"Psicología General;Autorregulación","Fisiopatología":"Microbiología;Fisiología","Salud Fetal y Neonatal I":"Embriología;Fisiología","Salud Ginecológica I":"Embriología;Fisiología","Salud Obstétrica I":"Embriología;Fisiología","Atención de Matronería II":"Fisiología;Atención de Matronería I","Farmacología Aplicada":"Bioquímica;Fisiología","Salud Pública":"Matemática Aplicada en Salud;Educación en Salud e Interculturalidad","Inglés II":"Inglés","Salud Familiar y Comunitaria":"Salud Ginecológica I;Salud Obstétrica I","Salud Fetal y Neonatal II":"Fisiopatología;Salud Fetal y Neonatal I;Farmacología Aplicada","Salud Ginecológica II":"Fisiopatología;Salud Ginecológica I;Farmacología Aplicada","Salud Obstétrica II":"Fisiopatología;Salud Obstétrica I;Farmacología Aplicada","Atención de Matronería III":"Atención de Matronería II;Farmacología Aplicada","Módulo Práctico Obstétrico":"Salud Fetal y Neonatal I;Salud Obstétrica I;Atención de Matronería II","Sexualidad y Afectividad":"Fisiopatología;Salud Ginecológica I","Bioestadística para el Diseño de Investigación":"Salud Pública;Inglés II","Salud Familiar Aplicada I":"Salud Familiar y Comunitaria;Salud Ginecológica II;Salud Obstétrica II","Salud Neonatal Aplicada I":"Salud Fetal y Neonatal II;Atención de Matronería III","Salud Ginecológica Aplicada I":"Salud Ginecológica II;Sexualidad y Afectividad","Salud Obstétrica Aplicada I":"Salud Obstétrica II;Atención de Matronería III","Módulo Práctico Integrado I":"Salud Obstétrica II;Atención de Matronería III;Módulo Práctico Obstétrico","Gerontología":"Salud Ginecológica II;Atención de Matronería III","Metodología de la Investigación I":"Bioestadística para el Diseño de Investigación","TIPE I":"Salud Familiar y Comunitaria;Salud Ginecológica II;Sexualidad y Afectividad","Salud Familiar Aplicada II":"Salud Familiar Aplicada I","Salud Neonatal Aplicada II":"Salud Neonatal Aplicada I","Salud Ginecológica Aplicada II":"Salud Ginecológica Aplicada I","Salud Obstétrica Aplicada II":"Salud Obstétrica Aplicada I","Módulo Práctico Integrado II":"Salud Obstétrica II;Atención de Matronería III;Módulo Práctico Obstétrico","Metodología de la Investigación II":"Metodología de la Investigación I","Gerenciamiento y Liderazgo I":"Autorregulación;Inglés II","Salud Familiar Integrada I":"Salud Familiar Aplicada II;Salud Ginecológica Aplicada II","Salud Neonatal Integrada I":"Salud Neonatal Aplicada II","Salud Gineco-Obstétrica Integrada I":"Salud Ginecológica Aplicada II;Salud Obstétrica Aplicada II","Módulo Práctico Integrado III":"Salud Familiar Aplicada II;Salud Neonatal Aplicada II;Salud Ginecológica Aplicada II;Módulo Práctico Integrado II","Seminario de Tesis I":"Metodología de la Investigación II","Gerenciamiento y Liderazgo II":"Gerenciamiento y Liderazgo I","Salud Familiar Integrada II":"Salud Familiar Integrada I","Salud Neonatal Integrada II":"Salud Neonatal Integrada I","Salud Gineco-Obstétrica Integrada II":"Salud Gineco-Obstétrica Integrada I","Módulo Práctico Integrado IV":"Salud Familiar Aplicada II;Salud Neonatal Aplicada II;Salud Ginecológica Aplicada II;Módulo Práctico Integrado II","Seminario de Tesis II":"Seminario de Tesis I;Gerenciamiento y Liderazgo II","TIPE II":"TIPE I;Gerenciamiento y Liderazgo II","Internado Intrahospitalario I":"Salud Familiar Integrada II;Salud Neonatal Integrada II;Salud Gineco-Obstétrica Integrada II;Módulo Práctico Integrado IV;Seminario de Tesis II;TIPE II","Internado Salud Familiar y Gestión I":"Salud Familiar Integrada II;Salud Neonatal Integrada II;Salud Gineco-Obstétrica Integrada II;Módulo Práctico Integrado IV;Seminario de Tesis II;TIPE II","Internado Intrahospitalario II":"Salud Familiar Integrada II;Salud Neonatal Integrada II;Salud Gineco-Obstétrica Integrada II;Módulo Práctico Integrado IV;Seminario de Tesis II;TIPE II","Internado Salud Familiar y Gestión II":"Salud Familiar Integrada II;Salud Neonatal Integrada II;Salud Gineco-Obstétrica Integrada II;Módulo Práctico Integrado IV;Seminario de Tesis II;TIPE II"};
SIGLAS_UV_EXTRA['UV-OBSTETRICIA-PUERICULTURA']={"Anatomía":"MAT111","Química General y Orgánica":"MAT112","Biología":"MAT113","Histología":"MAT114","Psicología General":"MAT115","Introducción a la Matronería":"MAT116","Autorregulación":"MAT117","Lenguaje y Comunicación":"MAT118","Embriología":"MAT121","Bioquímica":"MAT122","Microbiología":"MAT123","Fisiología":"MAT124","Atención de Matronería I":"MAT125","Matemática Aplicada en Salud":"MAT126","Inglés":"MAT127","Educación en Salud e Interculturalidad":"MAT128","Fisiopatología":"MAT211","Salud Fetal y Neonatal I":"MAT212","Salud Ginecológica I":"MAT213","Salud Obstétrica I":"MAT214","Atención de Matronería II":"MAT215","Farmacología Aplicada":"MAT216","Salud Pública":"MAT217","Inglés II":"MAT218","Salud Familiar y Comunitaria":"MAT221","Salud Fetal y Neonatal II":"MAT222","Salud Ginecológica II":"MAT223","Salud Obstétrica II":"MAT224","Atención de Matronería III":"MAT225","Módulo Práctico Obstétrico":"MAT226","Sexualidad y Afectividad":"MAT227","Bioestadística para el Diseño de Investigación":"MAT228","Salud Familiar Aplicada I":"MAT311","Salud Neonatal Aplicada I":"MAT312","Salud Ginecológica Aplicada I":"MAT313","Salud Obstétrica Aplicada I":"MAT314","Módulo Práctico Integrado I":"MAT315","Gerontología":"MAT316","Metodología de la Investigación I":"MAT317","TIPE I":"MAT318","Salud Familiar Aplicada II":"MAT321","Salud Neonatal Aplicada II":"MAT322","Salud Ginecológica Aplicada II":"MAT323","Salud Obstétrica Aplicada II":"MAT324","Módulo Práctico Integrado II":"MAT325","Metodología de la Investigación II":"MAT326","Gerenciamiento y Liderazgo I":"MAT327","Salud Familiar Integrada I":"MAT411","Salud Neonatal Integrada I":"MAT412","Salud Gineco-Obstétrica Integrada I":"MAT413","Módulo Práctico Integrado III":"MAT414","Seminario de Tesis I":"MAT415","Gerenciamiento y Liderazgo II":"MAT416","Salud Familiar Integrada II":"MAT421","Salud Neonatal Integrada II":"MAT422","Salud Gineco-Obstétrica Integrada II":"MAT423","Módulo Práctico Integrado IV":"MAT424","Seminario de Tesis II":"MAT425","TIPE II":"MAT426","Internado Intrahospitalario I":"MAT511","Internado Salud Familiar y Gestión I":"MAT512","Internado Intrahospitalario II":"MAT521","Internado Salud Familiar y Gestión II":"MAT522"};
REQUISITOS_UV_EXTRA['UV-INGENIERIA-INFORMACION-CONTROL-GESTION']={"Planificación y Diseño Organizacional":"Gestión Organizacional","Matemáticas I":"Introducción a las Matemáticas","Inglés I":"Comunicación y Autorregulación","Recursos Humanos":"Planificación y Diseño Organizacional","Aspectos Legales en las Organizaciones II":"Aspectos Legales en las Organizaciones I","Base de Datos I":"Fundamentos de Análisis de Datos","Matemáticas II":"Matemáticas I","Microeconomía":"Introducción a las Matemáticas","Proceso Contable":"Introducción a la Contabilidad","Inglés II":"Inglés I","Marketing":"Planificación y Diseño Organizacional","Base de Datos II":"Base de Datos I","Matemáticas III":"Matemáticas II","Macroeconomía":"Matemáticas I;Microeconomía","Análisis Contable y Financiero":"Introducción a la Contabilidad","Inglés III":"Inglés II","Control de Gestión I":"Planificación y Diseño Organizacional;Recursos Humanos","Herramientas de Programación":"Base de Datos I","Matemáticas IV":"Matemáticas III","Estadísticas I":"Matemáticas I","Fundamentos de Costos":"Proceso Contable","Inglés IV":"Inglés III","Control de Gestión II":"Control de Gestión I","Análisis y Diseño de Sistemas de Información":"Herramientas de Programación","Estadística II":"Matemáticas II;Estadísticas I","Entornos Económicos Internacionales":"Macroeconomía;Estadísticas I","Costos y Presupuestos":"Fundamentos de Costos","Inglés V":"Inglés IV","Control de Gestión III":"Control de Gestión II","Gestión de Procesos de Negocios":"Análisis y Diseño de Sistemas de Información","Modelos de Decisión":"Estadística II","Econometría":"Estadística II","Finanzas I":"Estadísticas I;Entornos Económicos Internacionales","Inglés Ejecutivo":"Inglés V","Control de Gestión IV":"Control de Gestión III","Proyectos de Investigación II":"Proyectos de Investigación I","Aplicación de Herramientas Tecnológicas":"Análisis y Diseño de Sistemas de Información","Finanzas II":"Econometría;Finanzas I","Investigación de Operaciones":"Matemáticas III;Modelos de Decisión","Gestión de Operaciones":"Investigación de Operaciones","Sistemas de Información en Organizaciones Complejas":"Gestión de Procesos de Negocios","Analytics & Business Intelligence":"Inglés Ejecutivo;Aplicación de Herramientas Tecnológicas","Gestión Financiera Corporativa":"Finanzas II","Evaluación y Gestión de Proyectos":"Control de Gestión III;Finanzas II","Práctica Profesional II":"Práctica Profesional I"};
SIGLAS_UV_EXTRA['UV-INGENIERIA-INFORMACION-CONTROL-GESTION']={"Gestión Organizacional":"IICG111","Tecnologías y Sistemas de Información":"IICG112","Introducción a las Matemáticas":"IICG113","Introducción a la Ingeniería":"IICG114","Comunicación y Autorregulación":"IICG115","Planificación y Diseño Organizacional":"IICG121","Aspectos Legales en las Organizaciones I":"IICG122","Fundamentos de Análisis de Datos":"IICG123","Matemáticas I":"IICG124","Fundamentos Metodológicos en Investigación":"IICG125","Introducción a la Contabilidad":"IICG126","Inglés I":"IICG127","Recursos Humanos":"IICG211","Aspectos Legales en las Organizaciones II":"IICG212","Base de Datos I":"IICG213","Matemáticas II":"IICG214","Microeconomía":"IICG215","Proceso Contable":"IICG216","Inglés II":"IICG217","Marketing":"IICG221","Base de Datos II":"IICG222","Matemáticas III":"IICG223","Macroeconomía":"IICG224","Análisis Contable y Financiero":"IICG225","Inglés III":"IICG226","Control de Gestión I":"IICG311","Herramientas de Programación":"IICG312","Matemáticas IV":"IICG313","Estadísticas I":"IICG314","Fundamentos de Costos":"IICG315","Inglés IV":"IICG316","Control de Gestión II":"IICG321","Análisis y Diseño de Sistemas de Información":"IICG322","Estadística II":"IICG323","Entornos Económicos Internacionales":"IICG324","Costos y Presupuestos":"IICG325","Inglés V":"IICG326","Control de Gestión III":"IICG411","Proyectos de Investigación I":"IICG412","Gestión de Procesos de Negocios":"IICG413","Modelos de Decisión":"IICG414","Econometría":"IICG415","Finanzas I":"IICG416","Inglés Ejecutivo":"IICG417","Control de Gestión IV":"IICG421","Proyectos de Investigación II":"IICG422","Aplicación de Herramientas Tecnológicas":"IICG423","Finanzas II":"IICG424","Investigación de Operaciones":"IICG425","Taller de Integración Perfil UV":"IICG426","Gestión de Operaciones":"IICG511","Sistemas de Información en Organizaciones Complejas":"IICG512","Analytics & Business Intelligence":"IICG513","Gestión Financiera Corporativa":"IICG514","Evaluación y Gestión de Proyectos":"IICG515","Práctica Profesional I":"IICG516","Habilidades Ejecutivas":"IICG522","Taller de Integración Profesional":"IICG525","Práctica Profesional II":"IICG526"};
REQUISITOS_UV_EXTRA['UV-ECOLOGIA']={"Biología Celular":"Fundamentos de Biología","Química General":"Fundamentos de Química","Física I":"Fundamentos de Física","Cálculo I":"Fundamentos de Matemáticas;Álgebra","Química Orgánica":"Química General","Química Inorgánica":"Química General","Física II":"Física I","Cálculo II":"Cálculo I","Inglés II":"Inglés I","Biodiversidad":"Fundamentos de Biología","Bioquímica":"Biología Celular;Química Orgánica","Biología Molecular":"Biología Celular","Ecología de Individuos y Poblaciones":"Biodiversidad","Fundamentos de Estadística":"Fundamentos de Matemáticas","Ecología de Comunidades y Ecosistemas":"Ecología de Individuos y Poblaciones","Genética y Evolución":"Biología Molecular","Zoología de Invertebrados":"Biodiversidad","Biología Vegetal":"Biodiversidad","Bioestadística":"Biodiversidad;Fundamentos de Estadística","Estudios Ecológicos en Terreno":"Ecología de Individuos y Poblaciones","Zoología de Vertebrados":"Zoología de Invertebrados","Fisiología Vegetal":"Biología Vegetal","Metodología de la Investigación":"Bioestadística","Ecofisiología Animal":"Ecología de Individuos y Poblaciones","Herramientas Prácticas para la Conservación":"Estudios Ecológicos en Terreno","Cambio Climático":"Estudios Ecológicos en Terreno","TIPE II":"TIPE I","Manejo de Recursos y Sostenibilidad":"Herramientas Prácticas para la Conservación","Legislación Ambiental":"Herramientas Prácticas para la Conservación","Ciencia de Datos":"Estudios Ecológicos en Terreno"};
