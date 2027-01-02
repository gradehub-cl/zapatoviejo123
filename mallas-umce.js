// Mallas curriculares UMCE, una por carrera. Se carga BAJO DEMANDA: solo le
// sirve a quien estudia en la Universidad Metropolitana de Ciencias de la Educación.
//
// Salen del PDF de malla que enlaza la ficha de cada carrera (2027-01-02).
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
// Criterio común: fuera los casilleros que no nombran un curso (electivos,
// optativos, formación general) y los ramos repetidos, que van solo la primera
// vez. Nombres con mayúscula inicial y tildes. Sin siglas ni créditos.
//
// Fuente y decisiones por carrera: docs/mallas-umce.md.
var MALLAS_UMCE_EXTRA={};

// Pedagogía en Artes Visuales: https://www.umce.cl/files/uploads/2025/05/Malla_Artes_Visuales-1.pdf
MALLAS_UMCE_EXTRA['UMCE-PEDAGOGIA-ARTES-VISUALES']={
  1:['Didáctica de las Artes Visuales I: Indagación a la Aproximación Teórica','Educación e Identidad Profesional Pedagógica','Filosofía de la Educación','Taller de Experimentación y Producción Visual','Taller de Iniciación al Lenguaje Visual: Color, Gráfica y Espacio','Arte, Artistas y Pensamientos','Cultura Tradicional / Cultura Popular','Fortalecimiento de Habilidades de Entrada'],
  2:['Práctica I: Arte, Educación y Territorio Vital','Contexto Socio Antropológico del Proceso Educativo','Desarrollo Psicológico en Contextos Latinoamericanos','Taller de Experimentación Arte y Espacio','Taller de Representación del Espacio','Taller de Construcción Espacial','El Espacio en la Historia y Teoría del Arte','Imaginarios Latinoamericanos I'],
  3:['Didáctica de las Artes Visuales II: Desarrollos Creativos','Contexto Socio-Político del Proceso Educativo','Psicología del Aprendizaje Situado','Taller de Producción de Obra: Arte y Objeto','Taller de Representación de Objetos','Taller de Construcción de Objetos','Objetualidad Artística y Cruces Culturales','Imaginarios Latinoamericanos II','Segundo Idioma I'],
  4:['Práctica II: Arte, Educación y Comunidad','Problemáticas Socioeducativas y Propuestas Pedagógicas Innovadoras','Taller de Producción de Obra: Arte y Cuerpo','Taller de Representación Bidimensional del Cuerpo','Taller de Cuerpo y Contexto','Representaciones y Subjetividades Latinoamericanas','Del Cuerpo Clásico a su Desintegración','Segundo Idioma II'],
  5:['Didáctica de las Artes Visuales III: Contextos Culturales','Currículum Educacional','Creación I','Taller I','Taller II','Taller III','Modernidad, Revolución y Vanguardias','Arte Chileno y Latinoamericano I','Segundo Idioma III'],
  6:['Práctica III: Arte, Educación y Activación del Espacio Social','Evaluación Educacional','Innovación y Gestión Pedagógica','Creación II','Taller IV','Taller V','Taller VI','Teorías e Historias del Arte Contemporáneo','Arte Chileno y Latinoamericano II'],
  7:['Práctica IV: Arte, Educación y Transformación Social','Desarrollo Personal y Social de los Estudiantes','Creación III','Taller VII','Taller VIII','Taller IX','Itinerarios Artísticos Actuales','Proyectos y Circuitos Artísticos'],
  8:['Taller de Integración Didáctica','Investigación en la Teoría, la Práctica y la Educación Artística','Creación IV','Taller X','Taller XI','Taller XII'],
  9:['Práctica Final: Educación Artística y Territorio Escolar'],
  10:['Seminario de Título / Proyecto de Titulación','Taller de Fortalecimiento de las Competencias del Perfil de Egreso'],
};

// Dirección de Agrupaciones Musicales Instrumentales: https://www.umce.cl/files/uploads/2025/05/malla-agrupaciones-musicales-actualizada-nov-2024.pdf
MALLAS_UMCE_EXTRA['UMCE-DIRECCION-AGRUPACIONES-MUSICALES-INSTRUMENTALES']={
  1:['Cuerpo y Música I: Rítmica Corporal','Educación Lecto Auditiva I','Canto Funcional I','Piano Funcional I','TIC: Audio','Instrumento Principal I','Historia y Estética de la Música en Occidente I (Edad Media al Clasicismo)'],
  2:['Cuerpo y Música II: Expresividad y Movimiento','Educación Lecto Auditiva II','Agrupación Coral I','Canto Funcional II','Piano Funcional II','TIC: Editor de Partituras','Instrumento Principal II','Historia y Estética de la Música en Occidente II (Romanticismo al Siglo XXI)'],
  3:['Cuerpo y Música III: Comunicación del Gesto','Educación Lecto Auditiva III','Agrupación Coral II','Canto Funcional III','Piano Funcional III','Instrumento Principal III','Armonía I','Historia y Estética de la Música en Occidente III (Latinoamericana)','Segundo Idioma I'],
  4:['Práctica I: Discusión y Contexto','Cuerpo y Música IV: Expresión del Gesto','Educación Lecto Auditiva IV','Agrupación Coral III','Canto Funcional IV','Piano Funcional IV','Organología y Acústica Musical I','Instrumento Principal IV','Armonía II','Historia y Estética de la Música en Occidente IV (Chilena)','Segundo Idioma II'],
  5:['Práctica II: Observación y Problematización','Educación Lecto Auditiva V','Organología y Acústica Musical II','Análisis de la Música I','Instrumento Principal V','Armonía III','Dirección I: Análisis y Fraseo','Segundo Idioma III'],
  6:['Gestión Cultural: Diagnóstico y Problematización','Educación Lecto Auditiva VI','Taller de Agrupaciones Musicales I','Didáctica y Evaluación en Agrupaciones Musicales I: Acercamiento al Problema de Aprendizajes','Generación de Contenidos Musicales I: Orquestación','Análisis de la Música II','Instrumento Principal VI','Armonía IV','Dirección II: Análisis y Fraseo'],
  7:['Práctica III: Propuestas para el Desempeño Profesional','Gestión Cultural: Metodologías de Mediación e Intervención','Taller de Agrupaciones Musicales II','Didáctica y Evaluación en Agrupaciones Musicales II: Propuesta de Solución a Problemas Formativos','Generación de Contenidos Musicales II: Orquestación','Análisis de la Música III','Instrumento Principal VII','Armonía V','Dirección III: Problema Interpretativo'],
  8:['Gestión Cultural: Planificación y Estrategia de Gestión de Recursos (Hito de Grado)','Taller de Agrupaciones Musicales III','Didáctica y Evaluación en Agrupaciones Musicales III: Planificación para Desarrollo de Procesos Formativos','Generación de Contenidos Musicales III: Creación y Orquestación Formativa','Análisis de la Música IV','Instrumento Principal VIII','Armonía VI','Dirección IV: Problema Interpretativo'],
  9:['Práctica Profesional Final','Gestión Cultural: Proyecto Musical','Taller de Agrupaciones Musicales IV','Didáctica y Evaluación en Agrupaciones Musicales IV: Implementación de Procesos Formativos','Generación de Contenidos Musicales IV: Creación y Orquestación Formativa','Instrumento Principal IX','Dirección V: Planificación, Montaje y Evaluación'],
  10:['Proyecto Musical de Título'],
};

// Pedagogía en Química con Mención: https://www.umce.cl/files/uploads/2025/05/malla-quimica-actualizada-10-dic-2024.pdf
MALLAS_UMCE_EXTRA['UMCE-PEDAGOGIA-QUIMICA']={
  1:['Química General I','Pedagogía e Identidad Profesional Docente','Matemática I','Habilidades Comunicacionales','Introducción al Aprendizaje de las Ciencias','Fortalecimiento de Habilidades Científicas de Entrada'],
  2:['Práctica I: Interacción con el Contexto Educativo','Química General II','Contextos Socioculturales de los Procesos Educativos','Matemática II','Reflexión Crítica y Filosófica de los Procesos Educativos','Informática Aplicada','Física I'],
  3:['Psicología del Aprendizaje y Transformación Educativa','Políticas Públicas de la Educación','Matemática III','Química Orgánica I','Química Inorgánica I','Física II','Segundo Idioma I'],
  4:['Práctica II: Colaboración en la Gestión Pedagógica','Paradigmas, Teorías y Enfoques Contemporáneos en Educación','Biología','Fundamentos Epistemológico de las Ciencias','Química Orgánica II','Química Inorgánica II','Segundo Idioma II'],
  5:['Currículum Educacional','Fisicoquímica I','Química Analítica I','Fundamentos del Aprendizaje de las Ciencias','Segundo Idioma III'],
  6:['Evaluación Educacional','Fisicoquímica II','Química Analítica II','Didáctica de las Ciencias','Metodología de las Investigación I'],
  7:['Práctica III: Intervención Didáctica en el Aula','Gestión e Innovación Educativa','Teoría del Enlace Químico I','Bioquímica','Didáctica de la Química'],
  8:['Orientación y Convivencia Educacional','Teoría del Enlace Químico II','Métodos Instrumentales de Análisis','Educación en Energía','Proyecto Didáctico','Metodología de las Investigación II'],
  9:['Práctica Profesional','Comunidades de Aprendizaje','Fortalecimiento de Competencias de Egreso I'],
  10:['Trabajo de Título','Fortalecimiento de Competencias de Egreso II'],
};
