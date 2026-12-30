// ─── PAUTAS U. DE CHILE · FACULTAD DE MEDICINA, 1.ER SEMESTRE ────────────────
// Salen de los programas validados que la Facultad publica sin iniciar sesión en
// http://dpi.med.uchile.cl/programa/programas_validados.php, período 2026.1,
// leídos el 2026-12-23. Cada pauta lleva su código y la dirección del programa;
// los SHA-256 y lo que quedó fuera están en docs/mallas-uchile.md.
//
// Los planes UCH- comparten universidad con la FEN pero no sus cursos, y un
// mismo nombre es otro programa según la carrera: hay cinco «Química general y
// orgánica». Por eso no van en PRESETS_FEN sino en PRESETS_UCHILE, por carrera
// y con el nombre exacto de mallas-uchile.js.
//
// Los pesos van sobre la nota final: donde hay examen, el peso publicado se
// multiplica por el 70% de la presentación. Solo cinco programas dicen que el
// examen es reprobatorio y esos piden 4,0; en los demás se avisa que no lo dice.
// Donde el programa pide 4,00 con dos decimales, el mínimo es sin aproximar.
const programaUchMed=codigo=>`Programa ${codigo} de la Facultad de Medicina U. de Chile, primer semestre 2026. Revisa que corresponda a tu curso`;
const EXAMEN_REPROBATORIO_UCHMED='El examen es reprobatorio: con menos de 4,0 en el examen repruebas. El programa no dice con qué nota, la app la deja en 3,9';
const EXAMEN_SIN_MINIMO_UCHMED='El programa no dice si el examen es reprobatorio. La app solo cuenta su 30%: confírmalo con el curso';
const PRESENTACION_UCHMED='Con menos de 3,5 de presentación no hay examen y esa es tu nota final. Entre 3,50 y 3,94 tienes una sola oportunidad de examen';
const presentacionUchMed=evals=>({nombre:'Presentación a examen',evals,min:3.5,cap:'self',efecto:'reemplazar'});
// ── Cursos comunes a varias carreras (CBA) ──
// CBA0102 · presentación 70% × (30 + 30 + 20 + 10 + 10) + examen 30%. Matemáticas: Enfermería, Nutrición y Obstetricia.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=CBA0102&periodof=2026.1
const CBA0102_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Talleres grupales','Portafolio','Trabajo práctico'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Talleres grupales'],min:4},{evaluaciones:['Portafolio'],min:4},{evaluaciones:['Trabajo práctico'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',21],
    ['Certamen 2',21],
    ['Talleres grupales',14,{lista:true}],
    ['Portafolio',7],
    ['Trabajo práctico',7],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('CBA0102'),
  ],
};
// CBA0103 · presentación 70% × (30 + 30 + 10 + 10 + 10 + 10) + examen 30%. Matemáticas y estadística: Fonoaudiología, Kinesiología y Terapia Ocupacional.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=CBA0103&periodof=2026.1
const CBA0103_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Talleres grupales','Portafolio','Trabajo práctico','Informe estadístico'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Talleres grupales'],min:4},{evaluaciones:['Portafolio'],min:4},{evaluaciones:['Trabajo práctico'],min:4},{evaluaciones:['Informe estadístico'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',21],
    ['Certamen 2',21],
    ['Talleres grupales',7,{lista:true}],
    ['Portafolio',7],
    ['Trabajo práctico',7],
    ['Informe estadístico',7],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('CBA0103'),
  ],
};
// CBA0104 · sin examen: los pesos son de la nota final. Química: Enfermería y Obstetricia.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=CBA0104&periodof=2026.1
const CBA0104_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',20],
    ['Certamen 2',25],
    ['Certamen 3',25],
    ['Controles de seminarios, talleres y trabajo práctico',30,{slots:12,slotLabel:'Control'}],
  ],
  grupos:[
    {nombre:'Promedio de certámenes',evals:['Certamen 1','Certamen 2','Certamen 3'],min:4,cap:3.9,exacto:true},
    {nombre:'Promedio de controles',evals:['Controles de seminarios, talleres y trabajo práctico'],min:4,cap:3.9,exacto:true},
  ],
  reglasDelCurso:[
    programaUchMed('CBA0104'),
    'Son 12 controles y no se borra ninguno',
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// CBA0105 · presentación 70% × (30 + 20 + 20 + 20 + 10) + examen 30%. Química: Kinesiología y Nutrición.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=CBA0105&periodof=2026.1
const CBA0105_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Controles de seminarios y trabajos prácticos','Certamen 1','Certamen 2','Certamen 3','Presentación oral en grupo'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Controles de seminarios y trabajos prácticos'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Controles de seminarios y trabajos prácticos',21,{slots:13,slotLabel:'Control'}],
    ['Certamen 1',14],
    ['Certamen 2',14],
    ['Certamen 3',14],
    ['Presentación oral en grupo',7],
    ['Examen',30,{min:4,cap:3.9}],
  ],
  grupos:[
    presentacionUchMed(['Controles de seminarios y trabajos prácticos','Certamen 1','Certamen 2','Certamen 3','Presentación oral en grupo']),
  ],
  reglasDelCurso:[
    programaUchMed('CBA0105'),
    EXAMEN_REPROBATORIO_UCHMED,
    PRESENTACION_UCHMED,
  ],
};
// CBA0106 · sin examen: los pesos son de la nota final. Química: Fonoaudiología y Terapia Ocupacional.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=CBA0106&periodof=2026.1
const CBA0106_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',23],
    ['Certamen 2',23],
    ['Certamen 3',23],
    ['Controles de seminarios, laboratorio y talleres',31,{lista:true}],
  ],
  grupos:[
    {nombre:'Promedio de certámenes',evals:['Certamen 1','Certamen 2','Certamen 3'],min:4,cap:3.9,exacto:true},
    {nombre:'Promedio de controles',evals:['Controles de seminarios, laboratorio y talleres'],min:4,cap:3.9,exacto:true},
  ],
  reglasDelCurso:[
    programaUchMed('CBA0106'),
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// ── Enfermería ──
// ENA0102 · presentación 70% × (17 + 17 + 17 + 17 + 17 + 15) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=ENA0102&periodof=2026.1
const ENA0102_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Certamen 3','Certamen 4','Certamen 5','Controles de trabajos prácticos y seminarios'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Certamen 4'],min:4},{evaluaciones:['Certamen 5'],min:4},{evaluaciones:['Controles de trabajos prácticos y seminarios'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',11.9],
    ['Certamen 2',11.9],
    ['Certamen 3',11.9],
    ['Certamen 4',11.9],
    ['Certamen 5',11.9],
    ['Controles de trabajos prácticos y seminarios',10.5,{lista:true}],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('ENA0102'),
  ],
};
// ENA0104 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=ENA0104&periodof=2026.1
const ENA0104_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Portafolio I',30],
    ['Portafolio II',25],
    ['Salud y comunicaciones',30],
    ['Coevaluación de pares',15],
  ],
  reglasDelCurso:[
    programaUchMed('ENA0104'),
  ],
};
// ENA0105 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=ENA0105&periodof=2026.1
const ENA0105_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Prueba',50],
    ['Análisis de un diagnóstico educativo',40],
    ['Paradigmas y modelos de educación',10],
  ],
  reglasDelCurso:[
    programaUchMed('ENA0105'),
    'Con una evaluación bajo 4,0 se rinde una evaluación remedial',
  ],
};
// ENA0106 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=ENA0106&periodof=2026.1
const ENA0106_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Prueba Unidad 1',20],
    ['Trabajo de historia de la enfermería',20],
    ['Trabajo integrador: rol profesional y fundamentos disciplinares',10],
    ['Talleres de autoconocimiento (Unidad 2)',30,{lista:true}],
    ['Prueba Unidad 3',15],
    ['Bioseguridad y lavado de manos',5],
  ],
  noCalcula:[
    'No hacer las actividades evaluadas de la Unidad 2 reprueba el ramo',
  ],
  reglasDelCurso:[
    programaUchMed('ENA0106'),
  ],
};
// ── Fonoaudiología ──
// FOA0102 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=FOA0102&periodof=2026.1
const FOA0102_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',22],
    ['Certamen 2',22],
    ['Certamen 3',24],
    ['Controles de trabajos prácticos',25,{lista:true}],
    ['Seminario de casos clínicos',7],
  ],
  reglasDelCurso:[
    programaUchMed('FOA0102'),
    'Cada certamen es 60% teórico y 40% práctico: ingresa la nota ya ponderada',
    'Se acepta como máximo una inasistencia (10%). La app no registra asistencia',
  ],
};
// FOA0103 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=FOA0103&periodof=2026.1
const FOA0103_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',20],
    ['Certamen 2',20],
    ['Certamen 3',20],
    ['Pasos clínicos',10],
    ['Trabajo AVM',10],
    ['ECOE',10],
    ['Controles de lectura',10,{lista:true}],
  ],
  reglasDelCurso:[
    programaUchMed('FOA0103'),
  ],
};
// FOA0104 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=FOA0104&periodof=2026.1
const FOA0104_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Prueba 1: palabras funcionales y de contenido',20,{min:4,cap:3.9}],
    ['Prueba 2: análisis TEGE',20,{min:4,cap:3.9}],
    ['Prueba 3: análisis funcional de oraciones',20,{min:4,cap:3.9}],
    ['Prueba 4: sintaxis compleja',20,{min:4,cap:3.9}],
    ['Prueba 5: análisis morfológico y sintáctico',20,{min:4,cap:3.9}],
  ],
  reglasDelCurso:[
    programaUchMed('FOA0104'),
    'Cada unidad reprobada tiene una prueba recuperativa. Si la recuperativa queda bajo 4,0, repruebas el ramo: ingresa la nota con que quedó la unidad',
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// FOA0105 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=FOA0105&periodof=2026.1
const FOA0105_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen Unidad 1',20,{min:4,cap:3.9}],
    ['Controles Unidad 1',10,{lista:true}],
    ['Certamen Unidad 2',20,{min:4,cap:3.9}],
    ['Taller 1',5],
    ['Taller 2',10],
    ['Taller 3',15],
    ['Trabajo de indagación',20],
  ],
  reglasDelCurso:[
    programaUchMed('FOA0105'),
    'Para aprobar necesitas 4,0 en los dos certámenes. Si rindes la recuperativa, vale la mayor de las dos notas',
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// ── Kinesiología ──
// KIA0102 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=KIA0102&periodof=2026.1
const KIA0102_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Búsqueda bibliográfica y sistematización',10],
    ['Kinesiología: del pasado al presente',15],
    ['Kinesiología: del presente al futuro',15],
    ['Pitch: ¿qué es la kinesiología?',20],
    ['Seminario de especialidades',10],
    ['Aporte a la salud de la población',30],
  ],
  reglasDelCurso:[
    programaUchMed('KIA0102'),
  ],
};
// KIA0103 · presentación 70% × (25 + 25 + 25 + 25) + examen 30%. La condición de los controles para eximirse está mal redactada: se lee promedio 4,0.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=KIA0103&periodof=2026.1
const KIA0103_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Certamen 3','Controles'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Controles'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',17.5],
    ['Certamen 2',17.5],
    ['Certamen 3',17.5],
    ['Controles',17.5,{lista:true}],
    ['Examen',30],
  ],
  noCalcula:[
    'Con presentación de 3,95 a 3,99 el programa da dos oportunidades de examen y con 3,45 a 3,49, una. No dice qué pasa entre medio: confírmalo con el curso',
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('KIA0103'),
  ],
};
// KIA0104 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=KIA0104&periodof=2026.1
const KIA0104_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen teórico-práctico 1',25,{min:3.5,cap:3.9,exacto:true}],
    ['Certamen teórico-práctico 2',25,{min:3.5,cap:3.9,exacto:true}],
    ['Certamen teórico-práctico 3',25,{min:3.5,cap:3.9,exacto:true}],
    ['Controles de trabajos prácticos',20,{lista:true}],
    ['Guía de trabajos prácticos',5],
  ],
  grupos:[
    {nombre:'Promedio de certámenes',evals:['Certamen teórico-práctico 1','Certamen teórico-práctico 2','Certamen teórico-práctico 3'],min:4,cap:3.9,exacto:true},
    {nombre:'Promedio de controles',evals:['Controles de trabajos prácticos'],min:4,cap:3.9,exacto:true},
  ],
  reprobarPorCantidad:[
    {nombre:'Certámenes bajo 4,0',evals:['Certamen teórico-práctico 1','Certamen teórico-práctico 2','Certamen teórico-práctico 3'],cantidad:2,min:4,cap:3.9,exacto:true},
  ],
  reglasDelCurso:[
    programaUchMed('KIA0104'),
    'Solo un certamen puede quedar entre 3,50 y 3,99',
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// KIA0106 · presentación 70% × (23 + 23 + 23 + 31) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=KIA0106&periodof=2026.1
const KIA0106_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Certamen 3','Certámenes de talleres y seminarios'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Certámenes de talleres y seminarios'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',16.1],
    ['Certamen 2',16.1],
    ['Certamen 3',16.1],
    ['Certámenes de talleres y seminarios',21.7,{slots:3}],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('KIA0106'),
    'Para eximirte el 5,0 es sin aproximar: 4,99 no alcanza',
  ],
};
// ── Medicina ──
// MED0101 · presentación 70% × (10 + 25 + 25 + 25 + 15) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=MED0101&periodof=2026.1
const MED0101_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Trabajo práctico','Certamen 1','Certamen 2','Certamen 3','Controles'],min:5,
    minimos:[{evaluaciones:['Trabajo práctico'],min:4},{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Controles'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Trabajo práctico',7],
    ['Certamen 1',17.5],
    ['Certamen 2',17.5],
    ['Certamen 3',17.5],
    ['Controles',10.5,{lista:true}],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('MED0101'),
  ],
};
// MED0102 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=MED0102&periodof=2026.1
const MED0102_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Primer certamen teórico-práctico',20],
    ['Segundo certamen teórico-práctico',20],
    ['Tercer certamen teórico-práctico',20],
    ['Controles de trabajos prácticos',20,{lista:true}],
    ['Control de seminario',15,{lista:true}],
    ['Presentación de casos clínicos',5],
  ],
  grupos:[
    {nombre:'Promedio de certámenes',evals:['Primer certamen teórico-práctico','Segundo certamen teórico-práctico','Tercer certamen teórico-práctico'],min:4,cap:3.9},
  ],
  noCalcula:[
    'Si no cumples el mínimo de certámenes o pasas el 20% de inasistencias, la final es el promedio entre 1,0 y tu ponderado. La app solo la deja en 3,9',
  ],
  reglasDelCurso:[
    programaUchMed('MED0102'),
  ],
};
// MED0103 · presentación 70% × (30 + 30 + 40) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=MED0103&periodof=2026.1
const MED0103_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Pruebas de seminario'],min:5.5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Pruebas de seminario'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',21],
    ['Certamen 2',21],
    ['Pruebas de seminario',28,{lista:true}],
    ['Examen',30],
  ],
  grupos:[
    presentacionUchMed(['Certamen 1','Certamen 2','Pruebas de seminario']),
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('MED0103'),
    PRESENTACION_UCHMED,
  ],
};
// MED0104 · presentación 70% × (30 + 20 + 20 + 15 + 15) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=MED0104&periodof=2026.1
const MED0104_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen curso de vida y comunicación efectiva','Certamen primeros auxilios y signos vitales','Certamen ser médica/o en la Universidad de Chile','Trabajo grupal ser médica/o','Evaluación práctica de primeros auxilios'],min:5,
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen curso de vida y comunicación efectiva',21],
    ['Certamen primeros auxilios y signos vitales',14],
    ['Certamen ser médica/o en la Universidad de Chile',14],
    ['Trabajo grupal ser médica/o',10.5],
    ['Evaluación práctica de primeros auxilios',10.5],
    ['Examen',30],
  ],
  grupos:[
    presentacionUchMed(['Certamen curso de vida y comunicación efectiva','Certamen primeros auxilios y signos vitales','Certamen ser médica/o en la Universidad de Chile','Trabajo grupal ser médica/o','Evaluación práctica de primeros auxilios']),
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('MED0104'),
    PRESENTACION_UCHMED,
  ],
};
// MED0105 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=MED0105&periodof=2026.1
const MED0105_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',20],
    ['Certamen 2',30],
    ['Trabajo 1: trayectorias de salud familiar',15],
    ['Trabajo 2: itinerarios terapéuticos',15],
    ['Controles de lectura y trabajos prácticos',20,{lista:true}],
  ],
  grupos:[
    {nombre:'Promedio de certámenes',evals:['Certamen 1','Certamen 2'],min:4,cap:3.9,exacto:true},
    {nombre:'Nota final sin aproximar',evals:['Certamen 1','Certamen 2','Trabajo 1: trayectorias de salud familiar','Trabajo 2: itinerarios terapéuticos','Controles de lectura y trabajos prácticos'],min:4,cap:3.9,exacto:true},
  ],
  reglasDelCurso:[
    programaUchMed('MED0105'),
    'Se aprueba con 4,0 sin aproximar: un 3,95 no alcanza',
    'Hay que rendir todas las evaluaciones y se justifican como máximo dos inasistencias a seminarios. La app no registra asistencia',
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// ── Nutrición y Dietética ──
// NUA0103 · presentación 70% × (15 + 15 + 15 + 15 + 20 + 20) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=NUA0103&periodof=2026.1
const NUA0103_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1 (Unidad 1)','Certamen 2 práctico (Unidad 1)','Certamen 3 (Unidad 2)','Certamen 4 práctico (Unidad 2)','Seminarios','Controles de trabajos prácticos'],min:5,
    minimos:[{evaluaciones:['Certamen 1 (Unidad 1)'],min:4},{evaluaciones:['Certamen 2 práctico (Unidad 1)'],min:4},{evaluaciones:['Certamen 3 (Unidad 2)'],min:4},{evaluaciones:['Certamen 4 práctico (Unidad 2)'],min:4},{evaluaciones:['Seminarios','Controles de trabajos prácticos'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1 (Unidad 1)',10.5],
    ['Certamen 2 práctico (Unidad 1)',10.5],
    ['Certamen 3 (Unidad 2)',10.5],
    ['Certamen 4 práctico (Unidad 2)',10.5],
    ['Seminarios',14,{lista:true}],
    ['Controles de trabajos prácticos',14,{lista:true}],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('NUA0103'),
  ],
};
// NUA0104 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=NUA0104&periodof=2026.1
const NUA0104_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen teórico 1',15],
    ['Certamen práctico 1',10],
    ['Certamen teórico 2',20],
    ['Certamen práctico 2',10],
    ['Certamen teórico 3',20],
    ['Certamen práctico 3',10],
    ['Bitácora anatómica',15],
  ],
  reglasDelCurso:[
    programaUchMed('NUA0104'),
  ],
};
// NUA0105 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=NUA0105&periodof=2026.1
const NUA0105_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Presentación de búsqueda bibliográfica',15],
    ['Informe de búsqueda bibliográfica',15],
    ['Antropometría en la FacMed',15],
    ['Visitas en terreno',15],
    ['Presentación de la experiencia en terreno',15],
    ['Evaluación de pares de las visitas',5],
    ['Portafolio',20],
  ],
  reglasDelCurso:[
    programaUchMed('NUA0105'),
  ],
};
// NUA0106 · presentación 70% × (10 + 60 + 20 + 10) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=NUA0106&periodof=2026.1
const NUA0106_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Presentación de seminario','Certámenes','Controles de unidad y laboratorios','Visita a terreno'],min:5,
    minimos:[{evaluaciones:['Certámenes'],min:4,cadaNota:true},{evaluaciones:['Controles de unidad y laboratorios'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Presentación de seminario',7],
    ['Certámenes',42,{slots:3}],
    ['Controles de unidad y laboratorios',14,{lista:true}],
    ['Visita a terreno',7],
    ['Examen',30,{min:4,cap:3.9}],
  ],
  reglasDelCurso:[
    programaUchMed('NUA0106'),
    EXAMEN_REPROBATORIO_UCHMED,
  ],
};
// ── Obstetricia y Puericultura ──
// OBA0102 · presentación 70% × (16 + 16 + 32 + 10 + 5 + 5 + 16) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=OBA0102&periodof=2026.1
const OBA0102_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',11.2],
    ['Certamen 2',11.2],
    ['Certamen 3',22.4],
    ['ABP',7],
    ['Informe ABP biología',3.5],
    ['Informe ABP genética',3.5],
    ['Controles de seminarios y trabajos prácticos',11.2,{lista:true}],
    ['Examen',30,{min:4,cap:3.9}],
  ],
  grupos:[
    presentacionUchMed(['Certamen 1','Certamen 2','Certamen 3','ABP','Informe ABP biología','Informe ABP genética','Controles de seminarios y trabajos prácticos']),
  ],
  noCalcula:[
    'El programa se contradice en la eximición: dice que no hay y a la vez pide 5,0 de presentación. La app cuenta el examen; confírmalo con el curso',
  ],
  reglasDelCurso:[
    programaUchMed('OBA0102'),
    EXAMEN_REPROBATORIO_UCHMED,
    PRESENTACION_UCHMED,
  ],
};
// OBA0104 · presentación 70% × (25 + 25 + 25 + 25) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=OBA0104&periodof=2026.1
const OBA0104_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Taller TBL','Estudio de caso (seminario)','Presentación oral','Informe reflexivo'],min:5.25,
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Taller TBL',17.5],
    ['Estudio de caso (seminario)',17.5],
    ['Presentación oral',17.5],
    ['Informe reflexivo',17.5],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('OBA0104'),
  ],
};
// OBA0105 · presentación 70% × (20 + 20 + 20 + 20 + 20) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=OBA0105&periodof=2026.1
const OBA0105_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen de demografía','Certamen de epidemiología','Debate','Trabajo grupal integrado','Controles de lectura dirigida'],min:5.3,
    minimos:[{evaluaciones:['Certamen de demografía'],min:4},{evaluaciones:['Certamen de epidemiología'],min:4},{evaluaciones:['Debate'],min:4},{evaluaciones:['Trabajo grupal integrado'],min:4},{evaluaciones:['Controles de lectura dirigida'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true,requiereConfirmacion:true,confirmar:'tus inasistencias están justificadas'},
  evals:[
    ['Certamen de demografía',14],
    ['Certamen de epidemiología',14],
    ['Debate',14],
    ['Trabajo grupal integrado',14],
    ['Controles de lectura dirigida',14,{lista:true}],
    ['Examen',30,{min:4,cap:3.9}],
  ],
  grupos:[
    presentacionUchMed(['Certamen de demografía','Certamen de epidemiología','Debate','Trabajo grupal integrado','Controles de lectura dirigida']),
  ],
  reglasDelCurso:[
    programaUchMed('OBA0105'),
    EXAMEN_REPROBATORIO_UCHMED,
    PRESENTACION_UCHMED,
  ],
};
// ── Tecnología Médica (común a sus cinco menciones) ──
// TMA01001 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TMA01001&periodof=2026.1
const TMA01001_UCHMED={
  periodo:'2026-1',
  evals:[
    ['POGIL: guía',10],
    ['Taller integrativo ABP',20],
    ['POGIL: presentación',20],
    ['Bitácora de autoconocimiento y emociones',20],
    ['Póster educativo a la comunidad',30],
  ],
  reglasDelCurso:[
    programaUchMed('TMA01001'),
  ],
};
// TMA01002 · sin examen: los pesos son de la nota final. Tres unidades de un tercio, cada una 70% certamen, 20% controles y 10% trabajo práctico; el centésimo que sobra va a la primera.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TMA01002&periodof=2026.1
const TMA01002_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen Unidad 1',23.34],
    ['Controles de seminario Unidad 1',6.67,{lista:true}],
    ['Trabajo práctico Unidad 1',3.33],
    ['Certamen Unidad 2',23.33],
    ['Controles de seminario Unidad 2',6.67,{lista:true}],
    ['Trabajo práctico Unidad 2',3.33],
    ['Certamen Unidad 3',23.33],
    ['Controles de seminario Unidad 3',6.67,{lista:true}],
    ['Trabajo práctico Unidad 3',3.33],
  ],
  grupos:[
    {nombre:'Unidad 1',evals:['Certamen Unidad 1','Controles de seminario Unidad 1','Trabajo práctico Unidad 1'],min:3.9,cap:3.9},
    {nombre:'Unidad 2',evals:['Certamen Unidad 2','Controles de seminario Unidad 2','Trabajo práctico Unidad 2'],min:3.9,cap:3.9},
    {nombre:'Unidad 3',evals:['Certamen Unidad 3','Controles de seminario Unidad 3','Trabajo práctico Unidad 3'],min:3.9,cap:3.9},
  ],
  // «Si existen dos o más Unidades con nota inferior a 3,95, la Nota Final
  // corresponderá a la nota de la Unidad con menor calificación.» El programa
  // habla a la centésima (3,94 / 3,95), y así un 3,95 justo no se pierde por el
  // centésimo que sobra en los pesos.
  reprobarPorCantidad:[
    {nombre:'Unidades bajo 3,95',etiqueta:'unidades',grupos:['Unidad 1','Unidad 2','Unidad 3'],cantidad:2,min:3.95,decimales:2,cap:'self'},
  ],
  noCalcula:[
    'Una sola unidad entre 3,85 y 3,94 se compensa con las otras; el programa no dice qué pasa bajo 3,85, así que la app la da por reprobada',
  ],
  reglasDelCurso:[
    programaUchMed('TMA01002'),
  ],
};
// TMA01003 · presentación 70% × (15 + 20 + 25 + 40) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TMA01003&periodof=2026.1
const TMA01003_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Certamen 3','Seminarios, trabajos prácticos e informes'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Seminarios, trabajos prácticos e informes'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',10.5],
    ['Certamen 2',14],
    ['Certamen 3',17.5],
    ['Seminarios, trabajos prácticos e informes',28,{lista:true}],
    ['Examen',30,{min:4,cap:3.9}],
  ],
  grupos:[
    presentacionUchMed(['Certamen 1','Certamen 2','Certamen 3','Seminarios, trabajos prácticos e informes']),
  ],
  reglasDelCurso:[
    programaUchMed('TMA01003'),
    EXAMEN_REPROBATORIO_UCHMED,
    PRESENTACION_UCHMED,
  ],
};
// TMA01004 · presentación 70% × (23 + 23 + 23 + 20 + 11) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TMA01004&periodof=2026.1
const TMA01004_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Certamen 3','Controles de trabajos prácticos','Presentación de artículo científico'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Controles de trabajos prácticos'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true,requiereConfirmacion:true,confirmar:'asististe a la presentación del artículo científico'},
  evals:[
    ['Certamen 1',16.1],
    ['Certamen 2',16.1],
    ['Certamen 3',16.1],
    ['Controles de trabajos prácticos',14,{lista:true}],
    ['Presentación de artículo científico',7.7],
    ['Examen',30],
  ],
  grupos:[
    presentacionUchMed(['Certamen 1','Certamen 2','Certamen 3','Controles de trabajos prácticos','Presentación de artículo científico']),
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('TMA01004'),
    'Con menos de 4,0 en el examen 1 se rinde el examen 2',
    'Para eximirte el 5,0 es sin aproximar',
    PRESENTACION_UCHMED,
  ],
};
// TMA01005 · presentación 70% × (25 + 25 + 25 + 10 + 15) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TMA01005&periodof=2026.1
const TMA01005_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Certamen 1','Certamen 2','Certamen 3','Trabajo práctico','Controles'],min:5,
    minimos:[{evaluaciones:['Certamen 1'],min:4},{evaluaciones:['Certamen 2'],min:4},{evaluaciones:['Certamen 3'],min:4},{evaluaciones:['Trabajo práctico'],min:4},{evaluaciones:['Controles'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Certamen 1',17.5],
    ['Certamen 2',17.5],
    ['Certamen 3',17.5],
    ['Trabajo práctico',7],
    ['Controles',10.5,{lista:true}],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('TMA01005'),
  ],
};
// ── Terapia Ocupacional ──
// TOA0103 · presentación 70% × (35 + 20 + 20 + 25) + examen 30%.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TOA0103&periodof=2026.1
const TOA0103_UCHMED={
  periodo:'2026-1',
  eximicion:{evaluacion:'Examen',segun:['Controles breves en tríos','Certamen oral 1','Certamen oral 2','Guías educativas en DD.HH. y terapia ocupacional'],min:5.5,
    minimos:[{evaluaciones:['Controles breves en tríos'],min:4},{evaluaciones:['Certamen oral 1'],min:4},{evaluaciones:['Certamen oral 2'],min:4},{evaluaciones:['Guías educativas en DD.HH. y terapia ocupacional'],min:4}],
    ignoraDescartes:false,requierePautaOriginal:true},
  evals:[
    ['Controles breves en tríos',24.5,{lista:true,dropLowest:{count:1}}],
    ['Certamen oral 1',14],
    ['Certamen oral 2',14],
    ['Guías educativas en DD.HH. y terapia ocupacional',17.5,{lista:true}],
    ['Examen',30],
  ],
  noCalcula:[
    EXAMEN_SIN_MINIMO_UCHMED,
  ],
  reglasDelCurso:[
    programaUchMed('TOA0103'),
    'Se borra la nota más baja de los controles breves',
  ],
};
// TOA0104 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TOA0104&periodof=2026.1
const TOA0104_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Microensayo',20],
    ['Presentación oral grupal',40],
    ['Evaluaciones individuales',40,{lista:true}],
  ],
  reglasDelCurso:[
    programaUchMed('TOA0104'),
  ],
};
// TOA0105 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TOA0105&periodof=2026.1
const TOA0105_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Evaluación Unidad 1',10],
    ['Evaluación Unidad 2',10],
    ['Evaluación Unidad 3',10],
    ['Cuestionarios de integración con uso de IA',30,{lista:true}],
    ['Bitácora de las unidades 1, 2 y 3',30],
    ['Bitácora global del desempeño',10],
  ],
  reglasDelCurso:[
    programaUchMed('TOA0105'),
  ],
};
// TOA0106 · sin examen: los pesos son de la nota final.
// http://dpi.med.uchile.cl/programa/api/nm_web.php?curso=TOA0106&periodof=2026.1
const TOA0106_UCHMED={
  periodo:'2026-1',
  evals:[
    ['Certamen 1',20],
    ['Certamen 2',25],
    ['Certamen 3',30],
    ['Controles de trabajos prácticos',15,{slots:9,slotLabel:'Control'}],
    ['Presentaciones orales',5,{lista:true}],
    ['Actividad integrativa (body paint)',5],
  ],
  grupos:[
    {nombre:'Promedio de certámenes',evals:['Certamen 1','Certamen 2','Certamen 3'],min:4,cap:3.9},
  ],
  reglasDelCurso:[
    programaUchMed('TOA0106'),
    'Con más de 15% de inasistencias repruebas. La app no registra asistencia',
    'El programa no dice con qué nota queda quien no cumple un mínimo: la app la deja en 3,9',
  ],
};
// Las cinco menciones comparten el primer semestre con la opción general.
const PRESETS_UCH_TECMED={
  'Tecnología médica y salud':TMA01001_UCHMED,
  'Física I':TMA01002_UCHMED,
  'Química general y orgánica':TMA01003_UCHMED,
  'Biología celular y molecular':TMA01004_UCHMED,
  'Matemáticas I':TMA01005_UCHMED,
};
const PRESETS_UCHILE={
  'UCH-MEDICINA':{
    'Química general y orgánica':MED0103_UCHMED,
    'Matemáticas':MED0101_UCHMED,
    'Anatomía I':MED0102_UCHMED,
    'Introducción a la profesión médica':MED0104_UCHMED,
    'Medicina, persona y sociedad':MED0105_UCHMED,
  },
  'UCH-ENFERMERIA':{
    'Biología y genética':ENA0102_UCHMED,
    'Química general y orgánica':CBA0104_UCHMED,
    'Matemáticas':CBA0102_UCHMED,
    'Disciplina y profesión de enfermería':ENA0106_UCHMED,
    'Salud y sociedad':ENA0104_UCHMED,
    'Educación y enfermería':ENA0105_UCHMED,
  },
  'UCH-FONOAUDIOLOGIA':{
    'Química general y orgánica':CBA0106_UCHMED,
    'Anatomía':FOA0102_UCHMED,
    'Matemáticas y estadística':CBA0103_UCHMED,
    'Introducción a la fonoaudiología':FOA0103_UCHMED,
    'Morfosintaxis española':FOA0104_UCHMED,
    'Fonética y fonología españolas':FOA0105_UCHMED,
  },
  'UCH-KINESIOLOGIA':{
    'Química general y orgánica':CBA0105_UCHMED,
    'Biología celular y molecular':KIA0106_UCHMED,
    'Matemáticas y estadística':CBA0103_UCHMED,
    'Anatomía estructural I':KIA0103_UCHMED,
    'Histología y embriología':KIA0104_UCHMED,
    'Fundamentos de la kinesiología':KIA0102_UCHMED,
  },
  'UCH-NUTRICION':{
    'Química general y orgánica':CBA0105_UCHMED,
    'Matemáticas':CBA0102_UCHMED,
    'Histología':NUA0103_UCHMED,
    'Anatomía':NUA0104_UCHMED,
    'Bases disciplinares y ética':NUA0105_UCHMED,
    'Alimentos I':NUA0106_UCHMED,
  },
  'UCH-OBSTETRICIA':{
    'Química general y orgánica':CBA0104_UCHMED,
    'Biología y genética':OBA0102_UCHMED,
    'Matemáticas':CBA0102_UCHMED,
    'Fundamentos humanistas para la atención en salud sexual y reproductiva':OBA0104_UCHMED,
    'Demografía y epidemiología':OBA0105_UCHMED,
  },
  'UCH-TERAPIA-OCUPACIONAL':{
    'Química general y orgánica':CBA0106_UCHMED,
    'Matemáticas y estadística':CBA0103_UCHMED,
    'Anatomía':TOA0106_UCHMED,
    'Bases psicosociales de la ocupación':TOA0103_UCHMED,
    'Fundamentos de la terapia ocupacional':TOA0104_UCHMED,
    'Procesos creativos y autoconocimiento':TOA0105_UCHMED,
  },
  'UCH-TECMED':PRESETS_UCH_TECMED,
  'UCH-TECMED-BIOANALISIS':PRESETS_UCH_TECMED,
  'UCH-TECMED-IMAGENOLOGIA':PRESETS_UCH_TECMED,
  'UCH-TECMED-MORFO':PRESETS_UCH_TECMED,
  'UCH-TECMED-OFTALMOLOGIA':PRESETS_UCH_TECMED,
  'UCH-TECMED-OTORRINO':PRESETS_UCH_TECMED,
};
