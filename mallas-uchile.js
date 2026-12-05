// U. de Chile, cursos por semestre. FCFM: plan de formación implementado en 2019.
// https://ingenieria.uchile.cl/carreras/que-se-estudia-en-la-fcfm
// Derecho: plan del D.U. 0035735 publicado por la Facultad.
// https://derecho.uchile.cl/pregrado/derecho
// Cada fila contiene nombre, código oficial si está publicado y SCT.
// Los bloques de alternativas y electivos se inscriben según el horario real.
const CURSOS_PLAN_COMUN_FCFM={
  1:[
    ["Introducción al cálculo","MA1001",6],
    ["Introducción al álgebra","MA1101",6],
    ["Introducción a la física clásica","FI1000",6],
    ["Herramientas computacionales para ingeniería y ciencias","CC1000",3],
    ["Desafíos de innovación en ingeniería y ciencias","CD1100",6],
    ["Aplicaciones de la biología a la ingeniería y ciencias","BT1211",3],
  ],
  2:[
    ["Cálculo diferencial e integral","MA1002",6],
    ["Álgebra lineal","MA1102",6],
    ["Introducción a la física moderna","FI1100",6],
    ["Introducción a la programación","CC1002",6],
    ["Proyecto de innovación en ingeniería y ciencias","CD1201",3],
  ],
  3:[
    ["Cálculo en varias variables","MA2001",6],
    ["Ecuaciones diferenciales ordinarias","MA2601",6],
    ["Métodos experimentales","FI2003",6],
    ["Mecánica","FI2001",6],
    ["Química","IQ2211",6],
  ],
  4:[
    ["Economía","IN2201",6],
    ["Cálculo avanzado y aplicaciones","MA2002",6],
    ["Electromagnetismo","FI2002",6],
    ["Módulo interdisciplinario","CD2201",3],
  ],
};

const CURSOS_MALLA_UCHILE={
  'UCH-PLAN-COMUN':CURSOS_PLAN_COMUN_FCFM,
  // https://ingenieria.uchile.cl/carreras/4970
  'UCH-BIOTECNOLOGIA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Biología y metabolismo celular","BT3111",6],
      ["Química orgánica","BT3210",6],
      ["Análisis de procesos","IQ3311",6],
      ["Termodinámica aplicada","IQ3211",6],
    ],
    6:[
      ["Modelamiento y optimización para ingeniería de procesos","IQ3111",6],
      ["Biología y metabolismo de microorganismos","BT3112",6],
      ["Biología molecular","BT3113",6],
      ["Fenómenos de transporte","IQ3312",6],
      ["Bioética, legislación e innovación","BT3711",3],
    ],
    7:[
      ["Métodos matemáticos para procesos","IQ4112",6],
      ["Gestión de operaciones","IN4273",6],
      ["Biotecnología molecular","BT4114",6],
      ["Evaluación de proyectos en ingeniería","ME4262",6],
      ["Práctica profesional I","BT4911",7],
    ],
    8:[
      ["Operaciones de transferencia de masa y separación","BT4315",6],
      ["Diseño de reactores","IQ4314",6],
      ["Biotecnología en agricultura, salud, ambiente e industria","BT4712",6],
      ["Taller de diseño e innovación en proyectos","BT4713",6],
    ],
    9:[
      ["Ingeniería de enzimas y proteínas","BT5311",6],
      ["Ingeniería metabólica y biorreactores","BT5312",6],
      ["Taller de implementación de proyectos","BT5714",6],
      ["Práctica profesional II","BT5912",14],
    ],
    10:[
      ["Dinámica y control de procesos","IQ5113",6],
      ["Procesos de separación en biotecnología","BT5316",6],
      ["Taller de proyectos en ingeniería o ciencias","BT5715",9],
      ["Introducción al trabajo de título","BT6906",3],
    ],
    11:[
      ["Trabajo de título","BT6920",24],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4971
  'UCH-COMPUTACION':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Modelación y computación gráfica para ingenieros","CC3501",6],
      ["Algoritmos y estructuras de datos","CC3001",6],
      ["Matemáticas discretas para la computación","CC3101",6],
    ],
    6:[
      ["Bases de datos","CC3201",6],
      ["Metodologías de diseño y programación","CC3002",6],
      ["Teoría de la computación","CC3102",6],
      ["Programación de software de sistemas","CC3301",6],
    ],
    7:[
      ["Minería de datos","CC5205",6],
      ["Ingeniería de software","CC4401",6],
      ["Diseño y análisis de algoritmos","CC4102",6],
      ["Sistemas operativos","CC4302",6],
      ["Práctica profesional I","CC4901",7],
    ],
    8:[
      ["Formulación, evaluación y gestión de proyectos","CC4402",6],
      ["Lenguajes de programación","CC4101",6],
      ["Redes","CC4303",6],
    ],
    9:[
      ["Práctica profesional II","CC5901",7],
    ],
    10:[
      ["Proyecto de software","CC5402",12],
      ["Introducción al trabajo de título","CC6907",6],
    ],
    11:[
      ["Trabajo de título","CC6919",24],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4972
  'UCH-ELECTRICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Análisis y diseño de circuitos eléctricos","EL3101",6],
      ["Sistemas digitales","EL3102",6],
      ["Electromagnetismo aplicado","EL3103",6],
      ["Probabilidad y procesos estocásticos","EL3104",6],
      ["Seminario de ing. eléctrica e innovación tecnológica","EL3105",6],
    ],
    6:[
      ["Laboratorio de ingeniería eléctrica","EL3201",6],
      ["Circuitos eléctricos analógicos","EL3202",6],
      ["Análisis de señales","EL3203",6],
      ["Análisis de sistemas dinámicos y estimación","EL3204",6],
    ],
    7:[
      ["Conversión de la energía y sistemas eléctricos","EL4111",6],
      ["Principios de comunicaciones","EL4112",6],
      ["Fundamentos de control de sistemas","EL4113",6],
      ["Optimización","EL4114",6],
      ["Práctica profesional I","EL4115",7],
    ],
    8:[
      ["Programación avanzada","EL4203",6],
      ["Formulación y evaluación de proyectos","EL4204",6],
    ],
    9:[
      ["Taller de proyectos tecnológicos","EL6101",12],
      ["Práctica profesional II","EL5115",14],
    ],
    10:[
      ["Taller de emprendimiento e innovación","EL6201",6],
      ["Introducción al trabajo de título","EL6908",6],
    ],
    11:[
      ["Taller de desempeño profesional","EL6301",3],
      ["Trabajo de título","EL6919",27],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4973
  'UCH-INDUSTRIAL':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Modelamiento y optimización","IN3171",6],
      ["Taller de liderazgo e innovación social","IN3101",6],
      ["Probabilidades","IN3141",6],
    ],
    6:[
      ["Decisiones bajo incertidumbre","IN3272",6],
      ["Teoría de juegos y estrategia","IN3221",6],
      ["Estadística","IN3242",6],
      ["Evaluación de proyectos","IN3301",6],
    ],
    7:[
      ["Taller de concepción y diseño de proyectos","IN4102",6],
      ["Macroeconomía","IN4123",6],
      ["Análisis de datos e inferencia causal","IN4143",6],
      ["Ingeniería de la información","IN4151",6],
      ["Práctica profesional","IN4191",7],
    ],
    8:[
      ["Gestión de operaciones","IN4273",6],
      ["Marketing","IN4261",6],
      ["Finanzas","IN4232",6],
    ],
    9:[
      ["Dirección estratégica","IN5112",6],
      ["Comportamiento organizacional","IN5111",6],
    ],
    11:[
      ["Proyecto de título","IN6193",15],
      ["Práctica profesional extendida","IN6192",15],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4974
  'UCH-MATEMATICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades","MA3401",6],
      ["Análisis","MA3801",9],
      ["Optimización matemática","MA3711",6],
    ],
    6:[
      ["Estadística","MA3402",6],
      ["Teoría de la medida","MA3802",9],
      ["Algoritmos combinatoriales","MA3705",6],
    ],
    7:[
      ["Procesos de markov","MA4401",6],
      ["Análisis funcional","MA4801",6],
      ["Programación lineal mixta: teoría y laboratorio","MA4702",6],
      ["Práctica profesional I","MA4902",7],
    ],
    8:[
      ["Simulación estocástica: teoría y laboratorio","MA4402",6],
      ["Ecuaciones en derivadas parciales","MA4802",9],
      ["Control óptimo: teoría y laboratorio","MA4703",9],
    ],
    9:[
      ["Análisis numérico de edp´s: teoría y laboratorio","MA5307",9],
      ["Práctica profesional II","MA5902",7],
    ],
    10:[
      ["Introducción al trabajo de título","MA6906",6],
    ],
    11:[
      ["Trabajo de título","MA6909",21],
      ["Práctica profesional III","MA5903",7],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4976
  'UCH-MECANICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Ciencia de los materiales","ME3110",6],
      ["Mecánica de fluidos","ME3140",6],
      ["Dibujo mecánico","ME3120",3],
      ["Mecánica estática","ME3130",3],
    ],
    6:[
      ["Cinemática y dinámica de mecanismos","ME3250",6],
      ["Materiales para la ingeniería","ME3210",6],
      ["Termotecnia","ME3240",6],
      ["Mecánica de sólidos","ME3230",6],
      ["Taller mecánico","ME3220",3],
    ],
    7:[
      ["Gestión de activos físicos","ME4160",6],
      ["Procesos de manufactura","ME4110",6],
      ["Transferencia de calor","ME4140",6],
      ["Automatización y control","ME4150",6],
      ["Vibraciones mecánicas","ME4130",6],
    ],
    8:[
      ["Evaluación de proyectos","IN3301",6],
      ["Mecatrónica","ME4250",3],
      ["Máquinas","ME4240",6],
      ["Elementos de máquinas","ME4230",6],
      ["Planos de ingeniería","ME4220",3],
    ],
    9:[
      ["Gestión de operaciones","IN4273",6],
      ["Práctica profesional I","ME4901",7],
      ["Proyecto en materiales y manufactura","ME5110",6],
      ["Ingeniería en termofluidos","ME5140",6],
      ["Robótica","ME5150",6],
      ["Diseño de sistemas mecánicos","ME5120",6],
    ],
    10:[
      ["Manufactura avanzada","ME5210",6],
      ["Proyecto en ingeniería mecánica","ME5220",6],
      ["Laboratorio de energía","ME5240",3],
      ["Introducción al trabajo de título","ME6908",3],
    ],
    11:[
      ["Práctica profesional II","ME5902",14],
      ["Trabajo de título","ME6909",21],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4977
  'UCH-MINAS':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Química mineralógica","MI3100",6],
      ["Geología para ingenieros","MI3105",6],
      ["Minería y sustentabilidad","MI3110",6],
      ["Mecánica de rocas I","MI3115",6],
    ],
    6:[
      ["Fisicoquímica metalúrgica","MI3230",6],
      ["Introducción a yacimientos minerales","MI3210",6],
      ["Fenómenos de transporte","MI3235",6],
      ["Mecánica de rocas II","MI3215",6],
    ],
    7:[
      ["Evaluación de proyectos","IN3301",6],
      ["Metalurgia extractiva","MI4135",6],
      ["Análisis estadístico y geoestadístico de datos","MI4040",6],
      ["Fundamentos de tecnología minera","MI4070",6],
      ["Procesamiento de minerales I","MI4150",6],
      ["Práctica profesional I","MI4901",7],
    ],
    8:[
      ["Economía de minerales","MI4260",3],
      ["Evaluación de yacimientos","MI4240",6],
      ["Legislación minera","MI4265",3],
      ["Procesamiento de minerales II","MI4250",6],
      ["Medio ambiente y comunidades","MI5160",6],
    ],
    9:[
      ["Diseño y planificación de minas subterráneas","MI5120",6],
      ["Diseño y planificación de minas a cielo abierto","MI5115",6],
      ["Gestión de operaciones mineras","MI5110",3],
      ["Agua y relaves","MI5170",3],
      ["Práctica profesional II","MI5902",14],
      ["Seguridad minera","MI5260",3],
    ],
    10:[
      ["Taller de proyecto minero","MI5210",6],
      ["Evaluación y gestión de proyectos mineros","MI5265",6],
      ["Introducción al trabajo de título","MI6907",6],
    ],
    11:[
      ["Trabajo de título","MI6919",30],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4978
  'UCH-QUIMICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Química inorgánica","IQ3214",6],
      ["Química orgánica","IQ3213",6],
      ["Análisis de procesos","IQ3311",6],
      ["Termodinámica aplicada","IQ3211",6],
    ],
    6:[
      ["Modelamiento y optimización para ingeniería de procesos","IQ3111",6],
      ["Ciencia de los materiales","IQ3215",6],
      ["Fisicoquímica","IQ3212",6],
      ["Fenómenos de transporte","IQ3312",6],
      ["Sustentabilidad en ingeniería","IQ3711",6],
    ],
    7:[
      ["Métodos matemáticos para procesos","IQ4112",6],
      ["Operaciones de transferencia de calor","IQ4313",6],
      ["Innovación en ingeniería y ciencias","IQ4712",3],
      ["Evaluación de proyectos en ingeniería","ME4262",6],
      ["Práctica profesional I","IQ4911",7],
    ],
    8:[
      ["Operaciones mecánicas","IQ4316",6],
      ["Taller de diseño e innovación en proyectos","IQ4713",6],
      ["Examen de suficiencia en inglés I","EI1090",null],
    ],
    9:[
      ["Reactores avanzados","IQ5317",6],
      ["Laboratorio de ingeniería de procesos","IQ5811",6],
      ["Taller de implementación de proyectos","IQ5714",6],
      ["Práctica profesional II","IQ5912",14],
    ],
    10:[
      ["Dinámica y control de procesos","IQ5113",6],
      ["Gestión de operaciones","IN4273",6],
      ["Taller de proyectos en ingeniería o ciencias","IQ5715",9],
      ["Introducción al trabajo de título","IQ6906",3],
    ],
    11:[
      ["Trabajo de título","IQ6919",24],
      ["Examen de suficiencia en inglés II","EI2090",null],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4979
  'UCH-GEOLOGIA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Ciencia de los minerales I","GL3103",6],
      ["Probabilidades y estadística","MA3403",6],
      ["Geología general","GL3101",6],
      ["Geofísica general","GF3001",6],
    ],
    6:[
      ["Evaluación de proyectos","IN3301",6],
      ["Ciencia de los minerales II","GL3203",6],
      ["Energía de procesos geológicos","GL3204",6],
      ["Sistemas de información geográfica para geología","GL3205",3],
      ["Sedimentología","GL3201",6],
    ],
    7:[
      ["Geología estructural","GL4101",6],
      ["Petrología ígnea","GL4202",6],
      ["Geoquímica","GL4205",6],
      ["Geomorfología dinámica","GL4203",6],
      ["Estratigrafía","GL4204",3],
      ["Paleontología","GL4206",3],
    ],
    8:[
      ["Geología de campo I","GL4402",6],
      ["Petrología metamórfica","GL4403",6],
      ["Introducción a yacimientos minerales","GL4401",6],
      ["Volcanología física","GL4212",6],
      ["Práctica profesional I","GL4901",7],
    ],
    9:[
      ["Geología aplicada a la ingeniería","GL5321",6],
      ["Hidrogeología","GL5213",6],
      ["Metalogénesis","GL5311",6],
      ["Geología andina","GL5314",6],
      ["Geotectónica","GL5301",3],
    ],
    10:[
      ["Geología económica","GL6301",6],
      ["Geología de campo II","GL6101",9],
      ["Geología ambiental","GL6302",3],
      ["Práctica profesional II","GL5902",14],
      ["Introducción al trabajo de título","GL6908",3],
    ],
    11:[
      ["Trabajo de título","GL6919",24],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4980
  'UCH-ASTRONOMIA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Vibraciones y ondas","FI3001",6],
      ["Probabilidades y estadística","MA3403",6],
      ["Métodos matemáticos de la física","FI3002",6],
      ["Astronomía experimental","AS3201",6],
      ["Métodos numéricos para ciencias e ingeniería","FI3104",6],
    ],
    6:[
      ["Mecánica clásica","FI3111",6],
      ["Física moderna","FI3102",6],
      ["Electrodinámica","FI3106",6],
      ["Astrofísica de estrellas","AS3101",6],
    ],
    7:[
      ["Mecánica cuántica","FI4001",9],
      ["Astroinformática","AS4501",6],
      ["Astrofísica de galaxias","AS4101",6],
      ["Trabajo tutorial básico","AS4901",7],
    ],
    8:[
      ["Mecánica estadística","FI4104",9],
      ["Proyecto astronómico de investigación","AS4103",12],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/4982
  'UCH-GEOFISICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Vibraciones y ondas","FI3001",6],
      ["Geología general","GL3101",6],
      ["Introducción a la meteorología","GF3103",6],
      ["Geofísica general","GF3001",6],
    ],
    6:[
      ["Métodos numéricos para las ciencias e ingeniería","FI3104",6],
      ["Matemáticas aplicadas a la geociencia","GF4005",6],
      ["Sistema climático","GF3004",6],
      ["Sismología","GF4001",6],
    ],
    7:[
      ["Análisis de señales","GF4029",6],
      ["Geodinámica","GF4004",6],
      ["Mecánica de fluidos aplicada a la geociencia","GF4022",6],
      ["Sistemas de observación","GF4024",3],
      ["Métodos de exploración geofísica","GF4006",6],
      ["Práctica profesional I","GF4901",7],
    ],
    8:[
      ["Métodos inversos aplicados a la geofísica","GF5013",6],
      ["Peligros naturales","GF3024",3],
      ["Evaluación de proyectos","IN3301",6],
      ["Contaminación atmosférica","GF3005",6],
    ],
    9:[
      ["Trabajo de habilitación profesional I","GF5909",6],
      ["Exploración por métodos sísmicos","GF5009",6],
      ["Exploración por métodos de potencial","GF5015",6],
      ["Exploración por métodos electromagnéticos","GF5016",6],
      ["Práctica profesional II","GF5901",14],
      ["Radiación y percepción remota","GF5019",6],
      ["Dinámica de la atmósfera","GF5022",6],
      ["Termodinámica atmosférica","GF5023",6],
    ],
    10:[
      ["Trabajo de habilitación profesional II","GF6909",12],
      ["Geofísica de campo","GF5021",6],
      ["Química atmosférica y clima","GF5030",6],
    ],
  },
  // https://ingenieria.uchile.cl/carreras/8450
  'UCH-FISICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Vibraciones y ondas","FI3001",6],
      ["Probabilidades y estadística","MA3403",6],
      ["Métodos matemáticos de la física","FI3002",6],
      ["Física experimental I","FI3003",6],
      ["Métodos numéricos para ciencias e ingeniería","FI3104",6],
    ],
    6:[
      ["Mecánica clásica","FI3111",6],
      ["Física moderna","FI3102",6],
      ["Electrodinámica","FI3106",6],
      ["Física experimental II","FI3105",6],
    ],
    7:[
      ["Mecánica cuántica","FI4001",9],
      ["Introducción a la investigación I","FI4012",6],
      ["Métodos numéricos para la física","FI4005",6],
    ],
    8:[
      ["Mecánica estadística","FI4104",9],
      ["Introducción a la física del sólido","FI4101",6],
      ["Introducción a la investigación II","FI4112",6],
    ],
  },
  'UCH-CIVIL':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Mecánica estructural","CI3111",6],
      ["Análisis de sistemas de transporte","CI3141",6],
      ["Mecánica de fluidos","CI3162",6],
    ],
    6:[
      ["Ingeniería hidráulica","CI3262",6],
      ["Ingeniería estructural","CI3211",6],
      ["Ingeniería ambiental","CI3261",6],
      ["Topografía","CI3252",6],
    ],
    7:[
      ["Evaluación de proyectos","CI4152",6],
      ["Ingeniería geotécnica","CI4121",6],
      ["Práctica I topografía","CI4151",7],
    ],
    8:[
      ["Construcción","CI4231",6],
      ["Planificación y gestión de proyectos","CI4251",6],
    ],
    11:[
      ["Trabajo de habilitación profesional II",null,27],
    ],
  },
  'UCH-CIVIL-ESTRUCTURAS':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Mecánica estructural","CI3111",6],
      ["Análisis de sistemas de transporte","CI3141",6],
      ["Mecánica de fluidos","CI3162",6],
    ],
    6:[
      ["Cálculo numérico para ingeniería civil","CI3251",6],
      ["Ingeniería hidráulica","CI3262",6],
      ["Ingeniería estructural","CI3211",6],
      ["Ingeniería ambiental","CI3261",6],
      ["Topografía","CI3252",6],
    ],
    7:[
      ["Evaluación de proyectos","CI4152",6],
      ["Ingeniería geotécnica","CI4121",6],
      ["Dinámica de estructuras","CI4111",6],
      ["Ingeniería de materiales","CI4112",6],
      ["Práctica I topografía","CI4151",7],
    ],
    8:[
      ["Construcción","CI4231",6],
      ["Planificación y gestión de proyectos","CI4251",6],
      ["Diseño sísmico de estructuras","CI4211",6],
      ["Diseño hormigón armado","CI4212",6],
    ],
    9:[
      ["Diseño geotécnico","CI5121",6],
      ["Diseño de estructuras de acero","CI5122",6],
      ["Proyecto de hormigón armado","CI5123",6],
      ["Proyectos de construcción","CI5131",6],
      ["Práctica II","CI5151",14],
    ],
    10:[
      ["Mecánica de suelos avanzada","CI5321",6],
      ["Proyectos de estructuras de acero","CI5322",6],
      ["Ingeniería estructural avanzada","CI5323",6],
      ["Trabajo de habilitación profesional I",null,3],
    ],
    11:[
      ["Trabajo de habilitación profesional II",null,27],
    ],
  },
  'UCH-CIVIL-HIDRAULICA':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Mecánica estructural","CI3111",6],
      ["Análisis de sistemas de transporte","CI3141",6],
      ["Mecánica de fluidos","CI3162",6],
    ],
    6:[
      ["Ingeniería hidráulica","CI3262",6],
      ["Ingeniería estructural","CI3211",6],
      ["Ingeniería ambiental","CI3261",6],
      ["Topografía","CI3252",6],
    ],
    7:[
      ["Evaluación de proyectos","CI4152",6],
      ["Ingeniería geotécnica","CI4121",6],
      ["Hidráulica","CI4164",6],
      ["Calidad de agua","CI4165",6],
      ["Práctica I topografía","CI4151",7],
    ],
    8:[
      ["Construcción","CI4231",6],
      ["Planificación y gestión de proyectos","CI4251",6],
      ["Hidrología","CI4261",6],
      ["Hidráulica de aguas subterráneas y aprovechamiento","CI4262",6],
    ],
    9:[
      ["Hidráulica aplicada al diseño de obras","CI5161",6],
      ["Diseño de sistemas de tratamiento de aguas","CI5162",6],
      ["Análisis de sistemas ambientales","CI5163",6],
      ["Procesos de transporte en sistemas acuáticos","CI5164",6],
      ["Práctica profesional II","CI5151",14],
    ],
    10:[
      ["Proyecto de sistemas hidráulicos sanitarios y ambientales","CI5261",6],
      ["Proyecto integrado de recursos hídricos","CI5262",6],
      ["Diseño hidroambiental","CI5165",6],
      ["Trabajo de habilitación profesional I","CI6907",3],
    ],
    11:[
      ["Trabajo de habilitación profesional II",null,27],
      ["Práctica profesional III","CI6161",14],
    ],
  },
  'UCH-CIVIL-TRANSPORTE':{
    ...CURSOS_PLAN_COMUN_FCFM,
    5:[
      ["Probabilidades y estadística","MA3403",6],
      ["Mecánica estructural","CI3111",6],
      ["Análisis de sistemas de transporte","CI3141",6],
      ["Mecánica de fluidos","CI3162",6],
    ],
    6:[
      ["Análisis de datos para ingeniería","CI3242",6],
      ["Ingeniería hidráulica","CI3262",6],
      ["Ingeniería estructural","CI3211",6],
      ["Ingeniería ambiental","CI3261",6],
      ["Topografía","CI3252",6],
    ],
    7:[
      ["Evaluación de proyectos","CI4152",6],
      ["Ingeniería geotécnica","CI4121",6],
      ["Economía de transporte","CI4146",6],
      ["Teoría de flujos vehiculares","CI4144",6],
      ["Práctica I topografía","CI4151",7],
    ],
    8:[
      ["Construcción","CI4231",6],
      ["Planificación y gestión de proyectos","CI4251",6],
      ["Diseño de sistemas de transporte","CI4242",6],
      ["Ingeniería de tránsito","CI4246",6],
    ],
    9:[
      ["Redes de transporte","CI5146",6],
      ["Demanda de transporte","CI5144",6],
      ["Diseño vial","CI5142",6],
      ["Logística y producción","CI5143",6],
      ["Práctica II","CI5151",14],
    ],
    10:[
      ["Competencia y regulación en transporte","CI5244",6],
      ["Economía urbana","CI5247",6],
      ["Trabajo de habilitación profesional I",null,3],
      ["Proyecto de diseño tecnológico","CI5243",6],
    ],
    11:[
      ["Trabajo de habilitación profesional II",null,27],
    ],
  },
  'UCH-DERECHO':{
    1:[
      ["Introducción al Derecho I",null,5],
      ["Historia del Derecho I",null,5],
      ["Filosofía de la Moral",null,5],
      ["Introducción a la Economía",null,5],
    ],
    2:[
      ["Introducción al Derecho II",null,5],
      ["Historia del Derecho II",null,5],
      ["Derecho Civil I",null,5],
      ["Derecho Constitucional I",null,5],
    ],
    3:[
      ["Derecho Procesal I",null,5],
      ["Derecho Civil II",null,5],
      ["Derecho Internacional Público",null,5],
      ["Derecho Constitucional II",null,5],
      ["Inglés nivel I",null,3],
    ],
    4:[
      ["Derecho Procesal II",null,5],
      ["Derecho Civil III",null,5],
      ["Derecho Penal I",null,5],
      ["Derecho Constitucional III",null,5],
      ["Regulación de Mercados",null,5],
      ["Inglés nivel II",null,2],
    ],
    5:[
      ["Derecho Procesal III",null,5],
      ["Derecho Civil IV",null,5],
      ["Derecho Penal II",null,5],
      ["Derecho Ambiental, de los Recursos Naturales y de la Sustentabilidad",null,5],
      ["Derecho del Trabajo I",null,5],
      ["Inglés nivel III",null,2],
    ],
    6:[
      ["Derecho Procesal IV",null,5],
      ["Derecho Civil V",null,5],
      ["Derecho Penal III",null,5],
      ["Derecho Administrativo I",null,5],
      ["Derecho del Trabajo II",null,5],
      ["Inglés nivel IV",null,2],
    ],
    7:[
      ["Derecho Civil VI",null,5],
      ["Derecho Administrativo II",null,5],
      ["Derecho Comercial I",null,5],
      ["Derecho de la Seguridad Social",null,5],
      ["Inglés nivel V",null,2],
    ],
    8:[
      ["Taller de Memoria I",null,8],
      ["Derecho Civil VII",null,5],
      ["Derecho Comercial II",null,5],
    ],
    9:[
      ["Taller de Memoria II",null,8],
      ["Clínicas Jurídicas",null,7],
      ["Derecho Tributario",null,5],
      ["Derecho Comercial III",null,5],
    ],
    10:[
      ["Taller Integrado de Resolución de Casos",null,8],
      ["Derecho Internacional Privado",null,5],
      ["Profesión Jurídica",null,5],
    ],
  },
  // https://mallas2026.fen.uchile.cl/contador-auditor/ (módulo 1D)
  // Programación y Tecnología se alternan en el primer año. Para sugerir los
  // semestres se usa el orden de la tabla de equivalencias de la FEN.
  'UCH-CA-2026':{
    1:[['Gestión y Empresa','ENNEG1005',6],['Contabilidad','ENCON1005',6],
      ['Métodos Matemáticos I','ENMEM1005',6],['Programación para Analítica de Datos','ENGIN1005',6]],
    2:[['Introducción a la Economía','ENECO1005',6],['Tecnología y Sistemas de Información','ENGIN1505',6],
      ['Fundamentos de Costos','ENCON1510',6],['Métodos Matemáticos II','ENMEM1505',6],
      ['Ética y Negocios','ENNEG1505',4],['Comunicación','ENCOM1005',2],['Inglés I',null,2]],
    3:[['Introducción a la Microeconomía','ENMIC1505',6],['Gestión de Riesgos y Control Interno','ENAUD2005',6],
      ['Métodos Matemáticos III','ENMEM2005',6],['Estadística I','ENMES2005',6],
      ['Introducción al Pensamiento Económico y Político','ENCSH2005',4],['Inglés II',null,2]],
    4:[['Introducción a la Macroeconomía','ENMAC2005',6],['Finanzas','ENFIN2505',6],
      ['Razonamiento Basado en Datos','ENGIN2505',6],['Contabilidad Financiera','ENCON2505',6],
      ['Estadística II','ENMES2505',6],['Inglés III',null,2]],
    5:[['Sistemas de Tributación en la Renta','ENIMP3050',6],['Taller de Integración','ENTAL3010',2],
      ['Métodos Cuantitativos','ENMEC3015',6],['Análisis Contable','ENCON3505',6],
      ['Fundamentos de Auditoría','ENAUD3005',6],['Inglés IV',null,2]],
    6:[['Sistemas de Tributación Tipo Consumo','ENIMP3505',6],['Análisis Financiero e Inversiones','ENFIN4005',6],
      ['Sistemas de Aplicaciones','ENGIN3510',6],['Estrategia y Presupuesto','ENCGE3005',6],
      ['Desarrollo de Auditoría','ENAUD3505',6],['Inglés V',null,2]],
    7:[['Economía de los Impuestos','ENIMP4005',6],['Gestión Financiera Corporativa','ENFIN4505',6],
      ['Investigación Operativa',null,6],['Auditoría de Tecnología de la Información','ENGIN4015',6],
      ['Derecho y Empresa','ENCSH3505',2]],
    8:[['Gestión Legal Tributaria','ENIMP4505',6],['Machine Learning',null,6],
      ['Gestión de Procesos de Negocios','ENGIN4505',6],['Contabilidad Avanzada','ENCON4505',6],['Control Financiero','ENCGE4510',6]],
    9:[['Curso de Integración Profesional','ENTAL5010',8]],
    10:[['Práctica Profesional',null,16]],
  },
};

var MALLAS_UCHILE_EXTRA=Object.fromEntries(Object.entries(CURSOS_MALLA_UCHILE).map(([carrera,semestres])=>
  [carrera,Object.fromEntries(Object.entries(semestres).map(([semestre,cursos])=>[semestre,cursos.map(([nombre])=>nombre)]))]));
