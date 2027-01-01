
// ─── CRÉDITOS SCT DE INGENIERÍA UC ───────────────────────────────────────────
// nombre del ramo → [créditos, sigla]
//
// POR QUÉ EXISTE ESTA TABLA APARTE. Los créditos son el dato más estable del
// currículum: un ramo cambia de ponderaciones todos los semestres y de SCT casi
// nunca. Atarlos a los presets sería desperdiciarlos — hay 10 presets UC y 146
// ramos acá. Un estudiante que carga su malla obtiene su PPA ponderado sin que
// exista una sola pauta oficial de sus ramos.
//
// DE DÓNDE SALEN. Ingeniería sale del catálogo oficial C2022 vía la API de
// mallas.ing.uc.cl: se recorrieron los 34 majors generando su plan completo y
// se pidió el detalle de cada sigla. Comercial sale de su malla oficial 2025
// (economiayadministracion.uc.cl/assets/uploads/2025/07/malla-2025-1.pdf), con
// las siglas contrastadas contra la Resolución VRA N°080/2019, Anexo III
// (registrosacademicos.uc.cl/wp-content/uploads/2024/06/m_050014_2025.pdf).
// Ninguno se escribió a mano.
//
// La sigla va al lado del crédito y no se usa para calcular: sirve para
// verificar el dato contra catalogo.uc.cl sin tener que adivinar de qué ramo se
// está hablando cuando dos se llaman parecido.
//
// LOS DE 0 CRÉDITOS SON REALES, no un dato faltante. Los tres laboratorios de
// Física y Práctica I valen 0 SCT en el plan y aun así llevan nota. Hoy
// `gpaMode` exige créditos > 0 en TODOS los ramos con nota, así que uno de estos
// tumba la ponderación de todo el semestre. Está pendiente decidir cómo tratarlos
// —Lucas está consiguiendo el programa del laboratorio— y por eso acá se
// registran tal cual: el dato oficial es 0 y falsearlo para que el promedio
// funcione sería exactamente lo que este proyecto no hace.
const CREDITOS_UC={
  ...Object.fromEntries(Object.values(RAMOS_MALLA_UC_MEDICINA).flat()
    .map(([nombre,sigla,creditos])=>[nombre,[creditos,sigla]])),
  'Introducción a la Arquitectura':[10,'AQH0000'],
  'Taller de Formación y Representación I':[20,'AQT0000'],
  'Ciudad y Paisaje I: Introducción a la Forma Urbana y Territorial':[10,'AQU0000'],
  'Fisiología':[10,'BIO135C'],
  'Biología de Microorganismos':[10,'BIO151E'],
  'Bases Fisicas de los Procesos Biologicos':[10,'BIO152C'],
  'Bioquímica y Genética Molecular':[10,'BIO228C'],
  'Probabilidades y Estadística':[10,'EYP1113'],
  // Comercial la llama igual, pero usa EAA1520. Como ambos planes le dan 10
  // SCT, esta tabla por nombre conserva el crédito; SIGLAS_UC guarda la sigla
  // correcta según carrera para no mezclarlos en el catálogo.
  'Inferencia Estadística':[10,'EYP2114'],
  'Metodos Bayesianos':[10,'EYP280I'],
  'Filosofía: ¿Para Qué?':[10,'FIL2001'],
  'Laboratorio de Termodinámica':[0,'FIS0152'],
  'Laboratorio de Electricidad y Magnetismo':[0,'FIS0153'],
  'Laboratorio de Dinámica':[0,'FIS0154'],
  'Dinámica':[10,'FIS1514'],
  // No es un duplicado: el plan común admite FIS1514 o ICE1514. Como ambos
  // se llaman oficialmente Dinámica, el código va en la etiqueta para que el
  // estudiante pueda elegir el que aparece en su horario. No entra a la malla
  // sugerida porque es una alternativa, no un ramo adicional.
  'Dinámica (ICE1514)':[10,'ICE1514'],
  'Termodinámica':[10,'FIS1523'],
  // La misma situación que Dinámica, pero la otra sigla es IIQ1003 (no existe
  // una ICE): catalogo.uc.cl las declara equivalentes y las dos piden FIS0152.
  // Sin pauta propia: su programa registrado no trae ponderaciones y las de
  // Física no se copian.
  'Termodinámica (IIQ1003)':[10,'IIQ1003'],
  'Electricidad y Magnetismo':[10,'FIS1533'],
  'Diseño en Ingeniería Biomédica I (Capstone)':[10,'IBM2122'],
  'Diseño en Ingeniería Biomédica II (Capstone)':[10,'IBM2123'],
  'Diseño en Ingeniería Biológica (Capstone)':[10,'IBM2222'],
  'Materiales de Ingeniería Civil':[10,'ICC2105'],
  'Planificación y Control de Proyectos':[10,'ICC2204'],
  'Ingeniería de Construcción':[10,'ICC2304'],
  'Instalaciones en Edificios':[10,'ICC2312'],
  'Topografía y Geoinformación Aplicada':[10,'ICC2414'],
  'Construcción de Obras Civiles':[10,'ICC2424'],
  'Ingeniería Vial':[10,'ICC2514'],
  'Taller de Mejoramiento en Ingeniería de Construcción':[10,'ICC2904'],
  'Tecnologias de Informacion en Construccion':[10,'ICC2913'],
  'Estática':[10,'ICE2006'],
  'Estratigrafía y Procesos Sedimentarios y Volcánicos':[10,'ICE2022'],
  'Geología y Geodinámica Andina':[10,'ICE2024'],
  'Geoquímica y Petrogénesis':[10,'ICE2025'],
  'Geología de Campo I (Capstone)':[5,'ICE2026'],
  'Geologia de Campo II (Capstone)':[5,'ICE2027'],
  'Mineralogía y Petrología':[10,'ICE2028'],
  'Procesos Superficiales y Peligros Geológicos':[10,'ICE2029'],
  'Análisis Estructural I':[10,'ICE2114'],
  'Mecánica de Sólidos':[10,'ICE2313'],
  'Diseño Estructural':[10,'ICE2403'],
  'Hormigón Armado':[10,'ICE2413'],
  'Estructuras de Acero':[10,'ICE2533'],
  'Fundamentos de Geotecnia':[10,'ICE2604'],
  'Mecánica de Suelos':[10,'ICE2614'],
  'Introducción a la Geología Física':[10,'ICE2623'],
  'Geofisica General':[10,'ICE2630'],
  'Geología Estructural y Tectónica':[10,'ICE2633'],
  'Recursos y Exploración Geológica':[10,'ICE2640'],
  'Métodos Geofísicos para Ingeniería':[10,'ICE2643'],
  'Ingeniería Antisísmica':[10,'ICE2703'],
  'Proyecto de Diseño Estructural y Geotécnico':[10,'ICE2880'],
  'Mecánica de Fluidos':[10,'ICH1104'],
  'Evaluación Ambiental de Proyectos (Capstone)':[10,'ICH2103'],
  'Ingeniería Hidráulica':[10,'ICH2114'],
  'Análisis y Diseño Hidráulico':[10,'ICH2124'],
  'Hidrología':[10,'ICH2204'],
  'Ingeniería Ambiental':[10,'ICH2304'],
  'Calidad del Agua':[10,'ICH2314'],
  'Taller de Obras Hidráulicas':[10,'ICH2574'],
  'Principios de Tratamiento de Agua':[10,'ICH2604'],
  'Diseño Mecánico':[10,'ICM2022'],
  'Proyecto de Diseño Mecánico (Capstone)':[10,'ICM2026'],
  'Conversión de Energía':[10,'ICM2213'],
  'Transferencia de Calor':[10,'ICM2223'],
  'Ciencia de los Materiales':[10,'ICM2403'],
  'Procesos de Manufactura':[10,'ICM2503'],
  'Dinámica de Sistemas Mecánicos':[10,'ICM2803'],
  'Control de Sistemas Mecánicos':[10,'ICM2813'],
  'Optimización':[10,'ICS1113'],
  'Optimización-Honors':[10,'ICS113H'],
  'Introducción a la Economía':[10,'ICS1513'],
  'Métodos de Optimización':[10,'ICS2121'],
  'Taller de Investigación Operativa (Capstone)':[10,'ICS2122'],
  'Modelos Estocásticos':[10,'ICS2123'],
  'Microeconomía':[10,'ICS2523'],
  'Contabilidad y Control de Gestión':[10,'ICS2613'],
  'Organización y Comportamiento en la Empresa':[10,'ICS2813'],
  'Taller de Ingeniería de Transporte (Capstone)':[10,'ICT2154'],
  'Modelos de Demanda de Transporte':[10,'ICT2213'],
  'Modelos de Tráfico':[10,'ICT2223'],
  'Flujo en Redes':[10,'ICT2233'],
  'Ingeniería de Sistemas de Transporte':[10,'ICT2904'],
  'Señales y Sistemas':[10,'IEE2103'],
  'Teoría Electromagnética':[10,'IEE2113'],
  'Circuitos Eléctricos':[10,'IEE2123'],
  'Laboratorio de Mediciones Eléctricas':[5,'IEE2183'],
  'Máquinas Eléctricas':[10,'IEE2213'],
  'Electrónica':[10,'IEE2413'],
  'Laboratorio de Electrónica Analógica y Digital':[5,'IEE2473'],
  'Comunicaciones':[10,'IEE2513'],
  'Control Automático':[10,'IEE2613'],
  'Sistemas Digitales':[10,'IEE2713'],
  'Diseño Eléctrico (Capstone)':[10,'IEE2913'],
  'Introducción a la Programación':[10,'IIC1103'],
  'Matemáticas Discretas':[10,'IIC1253'],
  'Diseño Detallado de Software':[10,'IIC2113'],
  'Estructuras de Datos y Algoritmos':[10,'IIC2133'],
  'Ingeniería de Software':[10,'IIC2143'],
  'Proyecto de Especialidad':[10,'IIC2154'],
  'Arquitectura de Sistemas de Software':[10,'IIC2173'],
  'Programación Avanzada':[10,'IIC2233'],
  'Sistemas Operativos y Redes':[10,'IIC2333'],
  'Arquitectura de Computadores':[10,'IIC2343'],
  'Bases de Datos':[10,'IIC2413'],
  'Tecnologías y Aplicaciones Web':[10,'IIC2513'],
  'Inteligencia Artificial':[10,'IIC2613'],
  'Sistemas de Información':[10,'IIC2713'],
  'Modelos de Procesos':[10,'IIC2733'],
  'Conocimiento, Cultura y Tecnología':[10,'IIC2764'],
  'Fenómenos de Transporte':[10,'IIQ2003'],
  'Operaciones Unitarias I':[10,'IIQ2013'],
  'Operaciones Unitarias II':[10,'IIQ2023'],
  'Fisicoquímica':[10,'IIQ2043'],
  'Diseño de Reactores':[10,'IIQ2113'],
  'Procesos Químicos':[10,'IIQ2133'],
  'Diseño de Procesos Químicos (Capstone)':[10,'IIQ2243'],
  'Dinámica y Control de Procesos':[10,'IIQ2313'],
  'Residuos Sólidos y Peligrosos':[10,'IIQ2363'],
  'Bioseparaciones':[10,'IIQ2673'],
  'Minería a Cielo Abierto':[10,'IMM2013'],
  'Procesos Mineralúrgicos':[10,'IMM2023'],
  'Geoestadística':[10,'IMM2033'],
  'Minería Subterránea':[10,'IMM2043'],
  'Procesos Metalúrgicos':[10,'IMM2053'],
  'Minería Sustentable':[10,'IMM2073'],
  'Mecánica de Rocas para Minería':[10,'IMM2083'],
  'Taller de Planificación Minera (Capstone)':[10,'IMM2583'],
  'Álgebra Lineal Numérica':[10,'IMT2111'],
  'Taller de Matemáticas Aplicadas (Capstone)':[10,'IMT2116'],
  'Práctica I':[0,'ING1001'],
  'Desafíos de la Ingeniería':[10,'ING1004'],
  'Investigación, Innovación y Emprendimiento':[10,'ING2030'],
  'Diseño Colaborativo en Aic (Arquitectura, Ingeniería y Construcción) (Capstone)':[10,'ING2983'],
  'Fundamentos de Robótica':[10,'IRB2001'],
  'Diseño de Sistemas Robóticos (Capstone)':[10,'IRB2002'],
  'Álgebra Lineal':[10,'MAT1203'],
  'Cálculo I':[10,'MAT1610'],
  'Cálculo II':[10,'MAT1620'],
  'Cálculo III':[10,'MAT1630'],
  'Ecuaciones Diferenciales':[10,'MAT1640'],
  'Análisis Real':[10,'MAT251I'],
  'Teoría de Integración':[10,'MAT253I'],
  'Cálculo Científico I':[10,'MAT2605'],
  'Química para Ingeniería':[10,'QIM100E'],
  'Bioquímica':[10,'QIM117B'],
  'Química Orgánica Fundamental':[10,'QIM200'],

  // Ingeniería Comercial UC · malla oficial 2025. Los cuatro nombres que
  // coincide con Ingeniería (Cálculo I y II, Programación y Filosofía) ya
  // están arriba con el mismo crédito; acá van los 26 propios de Comercial.
  'Introducción a la Microeconomía':[10,'EAE1110'],
  'Contabilidad':[10,'EAA1210'],
  'Comportamiento Organizacional':[10,'EAA1110'],
  'Probabilidad y Estadística':[10,'EAA1510'],
  'Introducción al Álgebra Lineal':[10,'MAT1279'],
  'Introducción a la Macroeconomía':[10,'EAE1210'],
  'Aplicaciones Matemáticas para Economía y Negocios':[10,'EAF2010'],
  'Análisis Económico: La Experiencia Chilena':[10,'EAE1220'],
  'Fundamentos de Finanzas':[10,'EAA1220'],
  'Econometría':[10,'EAE2510'],
  'Microeconomía I':[10,'EAE2110'],
  'Estrategia de la Organización':[10,'EAA2410'],
  'Fundamentos de Marketing':[10,'EAA2310'],
  'Microeconomía II':[10,'EAE2120'],
  'Macroeconomía I':[10,'EAE2210'],
  'Teoría Financiera':[10,'EAA2210'],
  'Estrategia Competitiva':[10,'EAA2420'],
  'Competencia y Mercado':[10,'EAE2130'],
  'Contabilidad de Costos':[10,'EAA2220'],
  'Ética, Economía y Empresa':[10,'ETI209'],
  'Marketing Analytics':[10,'EAA2320'],
  'Empresas y Legislación':[5,'EAA2230'],
  'Macroeconomía II':[10,'EAE2220'],
  'Contabilidad Gerencial':[10,'EAA2240'],
  'Dirección de Personas':[10,'EAA2110'],
  'Práctica Social':[10,'EAF2500'],
  // Los teológicos con pauta (arriba, en PRESETS_UC). Van también acá porque
  // esta tabla es de dónde salen la sigla y los créditos de un ramo fuera de
  // malla: sin su fila, el buscador los mostraba sin sigla —el reporte del
  // 2026-09-11— y sin créditos, que además arrastra el promedio ponderado del
  // semestre entero a promedio simple. Los 10 SCT son los del catálogo UC.
  'La Biblia de Jesús':[10,'TTF036'],
  'La Belleza de la Fragilidad Humana':[10,'TTF109'],
  'Virgen María y Feminismo: ¿Diálogo o Confrontación?':[10,'TTF115'],
  'Arquitectura Sacra':[10,'TTF116'],
  'Esperanza Cristiana, Muerte y Más Allá':[10,'TTF118'],
  'Búsquedas Religiosas y Cristianismo':[10,'TTF202'],
  '¿Quién Es Jesús de Nazareth?':[10,'TTF205'],
  'El Padrenuestro: la Oración de Jesús':[10,'TTF206'],
  'Doctrina Social de la Iglesia':[10,'TTF207'],
  'Fe y Razón: Una Perspectiva Histórica':[10,'TTF208'],
  'Experiencia Creyente y Secularismo':[10,'TTF210'],
  'Para Pensar la Muerte':[10,'TTF211'],
  'Espiritualidad Laical y Cultura Moderna':[10,'TTF213'],
  'Teología y Ecología':[10,'TTF215'],
  '¿Creer o No Creer?':[10,'TTF216'],
  '¿Es Necesaria la Iglesia?':[10,'TTF217'],
  'Lectura Contemporánea de la Biblia':[10,'TTF218'],
  'Existencia Humana y la Búsqueda de Sentido':[10,'TTF219'],
  'Teología del Cuerpo Humano':[10,'TTF220'],
  'Cristianismo y Crisis Ecológica':[10,'TTF222'],
  'Fe y Ciencia':[10,'TTF225'],
  'Religión y Política':[10,'TTF226'],
  'Teología Feminista: Un Signo de los Tiempos':[10,'TTF232'],
  'Teología y Literatura':[10,'TTF233'],
};

// Ramos que la malla oficial de la UC abrevia o escribe distinto que
// catalogo.uc.cl («Fund. Filosóficos del Derecho» es DEF313, «Fundamentos
// Filosóficos del Derecho»): por nombre no calzaban y quedaban sin sigla ni
// créditos. El nombre de la malla no se toca, porque es el que ya está guardado.
// Solo van los de calce evidente y único; los dudosos siguen sin dato. No van en
// CREDITOS_UC porque ahí cada sigla aparece una sola vez. Los usa
// `cursoUcCompleto` y tests/malla-creditos-puntuacion.test.js los compara con
// cursos-uc.js. Forma: [créditos, sigla].
const NOMBRES_MALLA_UC={
  'Act. Curricular Titulación':[20,'ICP1002'],
  'Análisis Comparado de Periodismo':[10,'COM212'],
  'Análisis de Datos Aplicados a la Construcción':[10,'CCL2433'],
  'Arquitectura Antigua y la Tradición Clásica':[10,'AQH0200'],
  'Arte y Medios de Comunicación Masiva (A)':[10,'EST232C'],
  'Biomatemática: Modelación de Sistemas Biológicos (Major)':[10,'BIO310C'],
  'Básquetbol y Vóleibol':[5,'EFS1515'],
  'Ciudad y Paisaje I: Intro. a la Form. Urb. y Territorial':[10,'AQU0000'],
  'Clínica Práctica Avanzada':[40,'ODO621'],
  'Currículum y Mod. Curriculares en Ed. Parvularia':[10,'EDU0420'],
  'Desafíos de Aprendizajes en el Estudio de la Biología Escolar':[10,'ECM275B'],
  'Desafíos de la Ingeniería de RR.NN.':[5,'REN101'],
  'Desarrollo del Pensamiento Científico (Cs. Naturales y Matemáticas)':[5,'ECM010'],
  'Desarrollo del Pensamiento Científico (Cs. Sociales)*':[5,'FCS030'],
  'Diseño de Laboratorios de Ciencias Biológicas en el Aula':[10,'ECM245B'],
  'Diálogos: Práctica Artística II':[10,'ART0605'],
  'Ecoinformática (Major)':[10,'BIO408C'],
  'El Comerciante y Bases Cont. Mercantil':[10,'DER008C'],
  'Epistemología y Diseño Investigación en Ciencia Política':[10,'ICP0501'],
  'Estrategias de Producción y Análisis Descriptivo de Datos':[10,'TSL274'],
  'Evaluación Apoyo Psicopedagógico I':[10,'EES2100'],
  'Evaluación Apoyo Psicopedagógico II':[10,'EES2101'],
  'Evaluación e Intervención Psico-Social y Comunitaria':[5,'OCU703A'],
  'Experiencia Estética y Cultura Tradicional (A)':[10,'EST230C'],
  'Fisiología Animal Comparada (Major)':[10,'BIO372C'],
  'Forma Sismo-Resistente':[10,'AQC0210'],
  'Formulación y Eval. de Proyectos en Med. Veterinaria':[10,'VET2000'],
  'Fund. Filosóficos del Derecho':[10,'DEF313'],
  'Fundamentos Motricidad Humana y la Educación Física':[10,'EFS1010'],
  'Fundamentos de Estética':[10,'EST210A'],
  'Fundamentos de la Ecología y Evolución':[10,'BIO108A'],
  'Física General para Educ. Básica':[10,'FIS119E'],
  'Grammar & Text':[10,'LET1334'],
  'Historia de la Música: Del Romanticismo a la Música Docta del S. XX':[10,'MUC706A'],
  'Imperios y Enc. del Mundo Atlántico s. XV y s. XVI':[10,'IHI0221'],
  'Instalaciones, Sist. y Proyecto Arquitectónico':[10,'AQC0300'],
  'Institucionalidad y Legislación Urbana y Territorial':[10,'IEU2060'],
  'Internado en Salud Física':[20,'OCU901A'],
  'Internado en Salud Mental':[20,'OCU902A'],
  'Internado: Kinesiología Cardiorrespiratorio Adulto':[15,'KIN502B'],
  'Internado: Kinesiología Cardiorrespiratorio Infantil':[20,'KIN504B'],
  'Internado: Kinesiología Musculo-Esquelética Aplicada':[15,'KIN503B'],
  'Internado: Kinesiología Musculoesquelética':[15,'KIN501B'],
  'Internado: Neurokinesiología Adulto':[15,'KIN505B'],
  'Internado: Neurokinesiología Infantil':[20,'KIN506A'],
  'Introducción a Ciencia de Datos':[10,'IMT2200'],
  'Introducción a Programación':[10,'IIC1103'],
  'Introducción a la Economía Ambiental y de los RR.NN.':[10,'AGE206'],
  'Introducción a la Lectura y la Escritura Académica II':[10,'LET020'],
  'Introducción a la Lectura y la Escritura Académica':[5,'LET174E'],
  'Introducción a la Álgebra y Geometría':[10,'MAT1207'],
  'Laboratorio Física para Ciencias':[0,'FIS0109'],
  'Laboratorio Química Orgánica':[10,'QIM104'],
  'Laboratorio en Ingeniería Biomédica':[10,'IBM2011'],
  'Libros y Literatura para las Infancias':[10,'EDU0712'],
  'M. E. para el Manejo de Grandes Volúmenes de Datos':[10,'EYP3707'],
  'Manejo de Vida Silvestre y Med. de Animales Exóticos':[10,'VET1410'],
  'Microbiología e Infect. Clínica':[10,'BIO146E'],
  'Método Bayesiano':[10,'EYP280I'],
  'Métodos Aplicados a Gestión Pública':[10,'ADP004G'],
  'Neurociencias Aplicadas a las Ciencias de la Salud':[5,'CSS302A'],
  'Patologías del Sistema Músculo-Esquelético':[10,'CSS401A'],
  'Procedimientos del Manejo Animal':[10,'VET0510'],
  'Práctica Educación Parvularia II':[10,'EDU0701'],
  'Práctica Educación Parvularia III':[15,'EDU0702'],
  'Práctica Educación Parvularia IV':[15,'EDU0703'],
  'Práctica Profesional I Pedagogía en Religión Católica (Ed. Básica)':[20,'EDU0046'],
  'Práctica Profesional en Educación Física y Salud (Ed. Básica)':[20,'EDU558'],
  'Research in Linguistics / Literature':[10,'LET1367'],
  'Salud Mental en Adulto y Persona Mayor':[10,'MET601A'],
  'Seminario de Investigación en Biología Marina I (Major)':[10,'BIO415M'],
  'Seminario de Investigación en Biología Marina II (Major)':[25,'BIO416M'],
  'Seminario de Investigación en Bioquímica':[30,'BIO296F'],
  'Taller Metodología de la Investigación':[0,'DER100H'],
  'Taller Optativo de Proyecto I':[15,'AQT007A'],
  'Taller Optativo de Proyecto II':[15,'AQT008A'],
  'Taller Proyecto de Título I':[20,'AQT010T'],
  'Taller Proyecto de Título II':[30,'AQT020T'],
  'Test Actualidad IA':[0,'COM101'],
  'Test Actualidad IB':[0,'COM102'],
  'Test Actualidad IIA':[0,'COM103'],
  'Test Actualidad IIB':[0,'COM104'],
  'Test Actualidad IIIA':[0,'COM105'],
  'Test Actualidad IIIB':[0,'COM106'],
  'Trabajo Experimental en Ecología Marina (Major)':[5,'BIO298M'],
  'Unidad de Investigación en Nutrición I':[5,'NUT411A'],
};

// Créditos SCT de la FEN. Misma forma que CREDITOS_UC: [créditos, sigla].
//
// Los 32 primeros salen de la planilla oficial de oferta de secciones de
// Primavera 2026, con su sigla. Como es la oferta y no la malla, trae varias
// filas por ramo —una por sección— y las versiones "(DICTADO EN INGLÉS)" del
// mismo curso: se deduplicaron por nombre, y en todos los casos las secciones
// de un mismo ramo declaraban los mismos créditos.
//
// Los 7 del final los aportó Martín: son ramos que ya cursó, así que no
// aparecen en la oferta de este semestre. Van sin sigla porque la planilla no
// los trae, y `creditosDe` solo lee el primer elemento.
//
// 39 de los 88 ramos de la malla. El promedio general se pondera por créditos
// SOLO si todos los ramos con nota los tienen, así que hasta completarla esto
// no cambia ningún número: prepara el terreno.
const CREDITOS_FEN={
  'Comunicación':[2,'COM1005'],
  // La planilla lo lista como "COMUNICACIÓN I" (prerrequisito COM1005) y la
  // malla lo llama "Comunicación II". Martín confirmó que son el mismo ramo.
  'Comunicación II':[2,'COM3005'],
  'Contabilidad':[6,'CON1005'],
  'Contabilidad Empresarial I':[6,'CON3005'],
  'Contabilidad Empresarial II':[6,'CON3505'],
  'Economía Aplicada':[6,'MIC2505'],
  'Economía para los Negocios':[6,'NEG3005'],
  'Estadística I':[6,'MES2005'],
  'Estadística II':[6,'MES2505'],
  'Finanzas':[6,'FIN2505'],
  'Finanzas I':[6,'FIN3505'],
  'Finanzas II':[6,'FIN4505'],
  'Gestión de Personas':[6,'GEP1505'],
  'Gestión de Personas I':[6,'GEP3005'],
  'Gestión de Personas II':[6,'GEP4505'],
  'Inglés IV':[4,'IDI3506'],
  'Introducción a la Macroeconomía':[6,'MAC2005'],
  'Introducción a la Microeconomía':[6,'MIC1505'],
  'Introducción al Pensamiento Económico y Político':[4,'CSH2005'],
  'Marketing':[6,'MKT2005'],
  'Marketing I':[6,'MKT3505'],
  'Marketing II':[6,'MKT4505'],
  'Métodos Cuantitativos I':[6,'MEC3005'],
  // IICG y CA lo cursan sin número: es el mismo MEC3005 de IC. Ver SINONIMOS.
  'Métodos Cuantitativos':[6,'MEC3005'],
  // Confirmado por Martín el 2026-09-04. Va sin código porque todavía no lo
  // tenemos y no se inventa: siete entradas más de esta tabla están igual, y
  // en FEN el código no participa de ningún cálculo ni del consenso.
  'Métodos Cuantitativos II':[6],
  // Los seis ramos troncales de 5º y 6º. Confirmados por Martín el 2026-09-04
  // de memoria, no contra el catálogo oficial: van sin código y con esta nota
  // para que se sepa de dónde salieron. La tabla no es uniforme —los talleres
  // valen 2 y los idiomas 2 o 4— así que el 6 no es un default, es el dato.
  'Microeconomía I':[6],
  'Microeconomía II':[6],
  'Macroeconomía I':[6],
  'Macroeconomía II':[6],
  'Historia Económica':[6],
  'Métodos Matemáticos II':[6,'MEM1505'],
  'Métodos Matemáticos III':[6,'MEM2005'],
  'Métodos Matemáticos IV':[6,'MEM2505'],
  'Negocios I':[6,'NEG3510'],
  'Negocios II':[6,'NEG4005'],
  'Negocios III':[6,'NEG4505'],
  'Razonamiento Basado en Datos':[6,'GIN2505'],
  'Taller de Negocios':[2,'NEG3505'],
  'Tecnología y Sistemas de Información':[6,'GIN1505'],
  // Sin sigla: no están en la oferta de este semestre.
  'Gestión y Empresas':[6,null],
  'Inglés I':[2,null],
  'Inglés II':[2,null],
  'Inglés III':[2,null],
  'Introducción a la Economía':[6,null],
  // Sigla de Docencia Web FEN (Catedra=ENMEM1005), sin el prefijo EN como el
  // resto de CREDITOS_FEN. Verificada el 2026-10-02 contra ENMEM1505 →
  // Métodos Matemáticos II = MEM1505.
  'Métodos Matemáticos I':[6,'MEM1005'],
  'Programación para Analítica de Datos':[6,null],

  // ─── Por la regla de créditos de la FEN, no ramo por ramo ───────────────
  // Martín la fijó el 2026-09-04: los ramos troncales valen 6, los talleres y
  // electivos 2, Inglés I a III 2 e Inglés IV 4. La tabla de arriba ya la
  // cumplía en sus 46 entradas, así que acá se aplica al resto de las mallas.
  //
  // Es la primera vez que este archivo se llena con una regla en vez de con un
  // dato por ramo. Va anotado para que se sepa: si aparece el catálogo oficial
  // y alguno no calza, el catálogo manda y esto se corrige sin discusión.
  'Microeconomía III':[6,null],
  'Microeconomía IV':[6,null],
  'Macroeconomía III':[6,null],
  'Macroeconomía IV':[6,null],
  'Fundamentos de Costos':[6,null],
  'Ética y Negocios':[6,null],
  'Gestión de Riesgos y Control Interno':[6,null],
  'Contabilidad Financiera':[6,null],
  'Sistemas Tributación en la Renta':[6,null],
  'Análisis Contable':[6,null],
  'Fundamentos de Auditoría':[6,null],
  'Sistemas de Tributación Tipo Consumo':[6,null],
  'Análisis Financiero e Inversiones':[6,null],
  'Sistemas de Aplicaciones':[6,null],
  'Estrategia y Presupuesto':[6,null],
  'Estrategia y Presupuestos':[6,null],
  'Desarrollo de Auditoría':[6,null],
  'Economía de los Impuestos':[6,null],
  'Gestión Financiera Corporativa':[6,null],
  'Investigación Operativa':[6,null],
  'Auditoría de Tecnología de la Información':[6,null],
  'Derecho y Empresa':[6,null],
  'Gestión Legal Tributaria':[6,null],
  'Machine Learning':[6,null],
  'Gestión de Procesos de Negocios':[6,null],
  'Contabilidad Avanzada':[6,null],
  'Control Financiero':[6,null],
  'Sistemas de Administración de Bases de Datos':[6,null],
  'Planificación y Diseño Organizacional':[6,null],
  'Control de Gestión I':[6,null],
  'Control de Gestión II':[6,null],
  'Transformación Digital':[6,null],
  'Toma de Decisiones Bajo Incertidumbre':[6,null],
  'Juegos y Estrategias':[6,null],

  // Talleres de semestre, como Taller de Negocios que ya estaba en 2.
  'Taller de Política Pública':[2,null],
  'Taller Práctico Profesional/Social I':[2,null],
  'Taller Práctico Profesional/Social II':[2,null],
  // Volvió a la malla oficial de Control de Gestión y Contador Auditor (6º,
  // malla_iicg2026C.pdf y malla_ca2026C.pdf). Los 2 son los del plan 2026 de CA.
  'Inglés V':[2,null],

  // Quedan fuera a propósito, porque la regla no los alcanza:
  //   Práctica Profesional, Taller de Práctica Profesional, Taller de
  //   Integración Profesional y AFE (Trabajo de Cierre) son el ÚNICO ramo de
  //   su semestre, así que cargan el semestre entero y 2 sería absurdo.
};

// Lo que el horario oficial le antepone a la sigla de la tabla de créditos,
// para leer la sección desde una foto. El de la FEN dice "ENMEM1505/02":
// MEM1505 (Métodos Matemáticos II), sección 2; es el mismo EN que se le saca
// a las siglas de Docencia Web arriba. Sin entrada no se ofrece la foto.
const PREFIJO_SIGLA_HORARIO={uc:'',fen:'EN'};
// "Subir foto de tu horario": dónde lo ve cada universidad y un código como lo
// escribe ahí. Sin entrada no se ofrece. `horas`: la grilla trae los días
// arriba y la hora de cada fila a la izquierda ("08:00 - 09:20"), así que de
// la foto sale también cuándo es cada clase. Así se ve el horario de Docencia
// Web FEN (Primavera 2026); en la UC la fila dice el módulo y no la hora.
//
// `generico` (#1443): la universidad no tiene un lector propio y se usa el de
// cualquier horario (horario-generico.js): lee nombres, códigos si los hay,
// días, horas, tipo y sala de una grilla semanal o de una lista de cursos. Lo
// que no está en el catálogo se propone como ramo escrito a mano. `soloApp`:
// lo nuevo va solo a la app hasta su lanzamiento. No se nombra un portal que
// no hayamos visto: se dice «tu portal de alumnos». `fueraDeFen`: lo mismo
// para las carreras UChile que no son de la FEN (U-Campus, no Docencia Web).
const HORARIO_FOTO_GENERICO={generico:true,soloApp:true,ejemplo:'Cálculo I · Lunes 08:30 - 09:50 · Sala 304'};
const HORARIO_FOTO_POR_TENANT={
  uc:{donde:'Mi UC o BuscaCursos',ejemplo:'MAT1610-1'},
  fen:{donde:'Docencia Web',url:'https://docenciaweb.fen.uchile.cl/',ejemplo:'ENMEM1505/02',horas:true,
    fueraDeFen:{...HORARIO_FOTO_GENERICO,donde:'U-Campus o tu portal de alumnos'}},
  uai:{...HORARIO_FOTO_GENERICO,donde:'tu portal de alumnos'},
  uandes:{...HORARIO_FOTO_GENERICO,donde:'tu portal de alumnos'},
  udd:{...HORARIO_FOTO_GENERICO,donde:'tu portal de alumnos'},
  udp:{...HORARIO_FOTO_GENERICO,donde:'tu portal de alumnos'},
  unab:{...HORARIO_FOTO_GENERICO,donde:'tu portal de alumnos'},
};
// Calendario de Canvas fuera de la app (la "Fuente de calendario", .ics): el
// Canvas de cada universidad y cómo se llama. Sin entrada no se ofrece.
// functions/canvas-calendario.js repite estos hosts en su lista cerrada; un
// test comprueba que coincidan. La FEN usa canvas.fen.uchile.cl en pregrado
// (Martín, 2026-11-26).
const CANVAS_ICS_POR_TENANT={
  uc:{host:'cursos.canvas.uc.cl',nombre:'Canvas UC',universidad:'la UC'},
  fen:{host:'canvas.fen.uchile.cl',nombre:'Canvas FEN',universidad:'la FEN'},
  // canvas.uandes.cl es solo la portada: el Canvas de la UAndes (y su
  // "Fuente de calendario") vive en uandes.instructure.com (revisado 2026-12-11).
  uandes:{host:'uandes.instructure.com',nombre:'Canvas UAndes',universidad:'la U. de los Andes'},
};
// Canvas que tu agente puede leer (#1063, 2026-12-10). La lista que manda es
// HOSTS_CANVAS de functions/canvas-conexion.js y el SQL; esto es solo el nombre.
const CANVAS_AGENTE_POR_TENANT={
  uc:{nombre:'Canvas UC'},
  uandes:{nombre:'Canvas de la UAndes'},
  udd:{nombre:'Canvas de la UDD'},
};

// Siglas de TODOS los ramos UC que hoy se pueden cargar desde una malla.
//
// La sigla es la identidad académica de un ramo: los nombres pueden repetirse
// entre facultades ("Probabilidad y Estadística" es EYP1113 en Ingeniería y
// EAA1510 en Comercial), pero las siglas no. Por eso el consenso de cambios de
// pauta usa esta tabla y no junta por accidente dos ramos que solo se llaman
// parecido.
//
// Ingeniería · Plan Común: catálogo C2022 de la Escuela de Ingeniería.
// Comercial: Resolución VRA N°262/2024, Anexo III, plan vigente 2025
// (registrosacademicos.uc.cl/m_050014_2025.pdf). No son ponderaciones ni
// créditos nuevos: solo el identificador oficial del curso.
