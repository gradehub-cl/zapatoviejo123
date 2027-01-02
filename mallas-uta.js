// Mallas curriculares UTA, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad de Tarapacá.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-uta.md.
var MALLAS_UTA_EXTRA={};

// Ingeniería Civil en Informática: https://admision.uta.cl/wp-content/uploads/2026/10/malla-ing-civil-informatica-iqq.pdf
MALLAS_UTA_EXTRA['UTA-INGENIERIA-CIVIL-INFORMATICA']={
  1:['Introducción al Cálculo','Introducción al Álgebra','Introducción a la Física','Programación Computacional','Ingeniería y Sociedad'],
  2:['Cálculo I','Álgebra I','Química','Programación Avanzada','Introducción a la Formulación de Proyectos'],
  3:['Cálculo II','Álgebra II','Mecánica Clásica','Técnicas de Programación','Inglés I'],
  4:['Cálculo III','Ecuaciones Diferenciales','Termodinámica','Desarrollo Orientado a Objetos','Electrónica Digital','Inglés II'],
  5:['Estadística y Probabilidad','Medio Ambiente y Sostenibilidad','Electromagnetismo','Base de Datos','Laboratorio de Redes y Comunicaciones','Inglés III'],
  6:['Estadística Computacional','Gestión de Empresas','Física Contemporánea','Tecnologías Web','Seguridad de las Tecnologías de la Información','Inglés IV'],
  7:['Inteligencia Artificial','Introducción a la Economía','Ética y Responsabilidad Social en la Empresa','Ingeniería de Software','Sistemas de Información para las Organizaciones','Investigación Operativa','Práctica Profesional I'],
  8:['Minería de Datos','Preparación y Evaluación de Proyectos','Gestión de Procesos en la Empresa','Liderazgo Efectivo','Proyecto de Innovación Tecnológica'],
  9:['Inteligencia de Negocios','Gestión de Soluciones Tecnológicas','Formulación de Proyecto de Titulación','Proyecto Emprendedor Tecnológico','Práctica Profesional II'],
  10:['Actividad de Titulación'],
};

// Enfermería (Iquique): https://admision.uta.cl/wp-content/uploads/2026/10/malla-enfermeria-iqq.pdf
MALLAS_UTA_EXTRA['UTA-ENFERMERIA-IQUIQUE']={
  1:['Química General y Orgánica','Biología Celular','Estructura y Función de Cuerpo Humano I','Enfermería, Profesión y Disciplina','Socioantropología','Comunicación Oral y Escrita','Salud y Sociedad'],
  2:['Bioquímica','Microbiología, Inmunología y Parasitología','Estructura y Función de Cuerpo Humano II','Fundamentos Metodológicos en Enfermería','Enfermería, Cultura y Educación en Salud','Psicología Evolutiva'],
  3:['Farmacología General','Semiología y Fisiopatología','Enfermería Básica','Deontología y Bioética en Enfermería','Bioestadística','Comunicación y Relación de Ayuda'],
  4:['Enfermería del Adulto','Cuidado de Enfermería en el Ciclo Vital','Epidemiología y Salud Pública','Enfermería Geriátrica','Enfermería del Escolar y Adolescente','Farmacología Aplicada','Inglés Básico'],
  5:['Cuidado de Enfermería del Adulto I','Enfermería Pediátrica','Enfermería en Neonatología','Enfermería en Salud de la Mujer','Integración Proceso de Atención de Enfermería I','Inglés Técnico'],
  6:['Cuidado de Enfermería Pediátrica','Cuidado de Enfermería del Adulto II','Enfermería Comunitaria Niño','Enfermería en Salud Familiar','Metodología de la Investigación en la Salud'],
  7:['Enfermería Comunitaria de Adulto','Enfermería del Adulto Crítico','Cuidado de Enfermería Comunitaria Niño','Enfermería Basada en Evidencia','Gestión en Salud I'],
  8:['Cuidado de Enfermería Comunitaria Adulto','Enfermería en Salud Mental y Psiquiatría','Enfermería en Urgencias','Seminario de Grado','Cuidado de Enfermería Familiar'],
  9:['Cuidado de Enfermería en Salud Mental y Psiquiatría','Cuidado en Enfermería en Urgencias','Gestión en Salud II','Integración Proceso de Atención de Enfermería II'],
  10:['Internado de Enfermería'],
};

// Ingeniería Civil Eléctrica (Iquique): https://admision.uta.cl/wp-content/uploads/2026/10/malla-ing-civil-electrica-iqq.pdf
MALLAS_UTA_EXTRA['UTA-INGENIERIA-CIVIL-ELECTRICA-IQUIQUE']={
  1:['Introducción al Cálculo','Introducción al Álgebra','Introducción a la Ingeniería','Taller de Proyectos en Ingeniería','Lectura y Pensamiento Crítico'],
  2:['Cálculo I','Álgebra I','Introducción a la Física','Química General','Comunicación Oral y Escrita'],
  3:['Cálculo II','Álgebra II','Mecánica Clásica','Herramientas de Software para la Ingeniería','Dispositivos Digitales'],
  4:['Cálculo III','Ecuaciones Diferenciales','Electromagnetismo','Análisis de Circuitos I','Microcontroladores'],
  5:['Matemática Avanzada para la Ingeniería','Estadística y Probabilidad','Campos Electromagnéticos','Análisis de Circuitos II','Tecnología de Taller y Seguridad Industrial','Inglés I'],
  6:['Máquinas Eléctricas I','Análisis de Señales','Electrónica I','Análisis de Sistemas','Fundamentos de Termodinámica','Inglés II'],
  7:['Máquinas Eléctricas II','Configuración de Redes','Electrónica II','Fundamentos de Control Automático','Métodos Numéricos','Modelos de Sistemas Eléctricos de Potencia'],
  8:['Análisis y Accionamientos de Máquinas Eléctricas I','Sistemas Eléctricos de Potencia I','Diseño Eléctrico','Optimización Identificación de Sistemas','Electrónica de Potencia','Inglés III'],
  9:['Análisis y Accionamientos de Máquinas Eléctricas II','Sistemas Eléctricos de Potencia II','Protecciones Eléctricas','Sistemas de Distribución Eléctrica','Introducción a la Economía','Práctica Profesional I'],
  10:['Proyectos Eléctricos','Operación y Mercados de Sistemas Eléctricos','Energías Renovables y Eficiencia Energética','Gestión de Empresas'],
  11:['Seminario Profesional','Taller de Inserción Laboral','Ética y Desarrollo Sustentable','Innovación y Emprendimiento','Preparación y Evaluación de Proyectos','Práctica Profesional II'],
  12:['Actividad de Titulación'],
};

// Ingeniería Civil Industrial (Iquique): https://admision.uta.cl/wp-content/uploads/2026/10/malla-ing-civil-industrial-iqq.pdf
MALLAS_UTA_EXTRA['UTA-INGENIERIA-CIVIL-INDUSTRIAL-IQUIQUE']={
  1:['Introducción al Cálculo','Introducción al Álgebra','Introducción a la Física','Taller de Comunicación y Redacción de Informes','Introducción a la Ingeniería Industrial'],
  2:['Cálculo Diferencial','Álgebra','Química Inorgánica y Orgánica','Interpretación Gráfica para Ingeniería','Taller de Ingeniería Industrial'],
  3:['Cálculo Integral','Álgebra Lineal','Mecánica Clásica','Programación y Algoritmo','Gestión de Empresas'],
  4:['Cálculo Multivariable','Ecuaciones Diferenciales Ordinarias','Ingeniería de Materiales','Termodinámica','Contabilidad y Costos'],
  5:['Electromagnetismo','Estadística','Operaciones Unitarias','Mecánica de Fluidos','Microeconomía'],
  6:['Formación Cultural','Investigación Operativa','Ingeniería Económica','Procesos Industriales y Manufactura','Macroeconomía','Taller de Integración de Conocimientos'],
  7:['Gestión de Operaciones I','Finanzas','Marketing','Comportamiento Organizacional y Capital Humano','Estadística para Ingeniería'],
  8:['Sistema de Información Administrativa','Preparación y Evaluación de Proyectos de Ingeniería Industrial','Sistema de Gestión y Aseguramiento de la Calidad','Modelos Estocásticos','Econometría','Primera Práctica Profesional'],
  9:['Inglés Comunicacional Preintermedio I','Dirección Estratégica','Gestión de Proyectos','Gestión de Operaciones II','Logística'],
  10:['Inglés Comunicacional Preintermedio II','Segunda Práctica Profesional'],
  12:['Actividad de Titulación'],
};
