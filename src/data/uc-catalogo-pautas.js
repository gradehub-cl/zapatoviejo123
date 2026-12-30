// ─── PROGRAMAS DEL CATÁLOGO UC (catalogo.uc.cl) PARA RAMOS DE MALLA ─────────
// Ponderaciones de la sección «Evaluación» del programa institucional que
// publica la UC en catalogo.uc.cl, para los ramos de las mallas UC que no tenían
// programa. Generado con el inventario de docs/catalogo-uc-inventory.json
// (parser uc-catalogo-3, clasificación auto_importable: pesos que suman 100,
// cada nombre y porcentaje está en el texto y no hay reglas sin leer).
// Revisado uno a uno contra el texto fuente y vuelto a comparar con
// catalogo.uc.cl el 2026-12-11; el registro de cada ramo (URL, hash
// del texto y cambios de nombre) está en docs/programas-uc-catalogo-2026.json.
//
// CRITERIO DE LUCAS (2026-12-10): solo programas que detallan cada evaluación.
// Uno que dice «Pruebas 70%, Controles 30%» sin decir cuántas no entra: no le
// ahorra trabajo a nadie y puede parecer más preciso de lo que es. Una
// categoría en plural entra solo si el programa dice cuántas son (`slots`).
// Los que quedaron fuera, con su motivo, están en el registro (`fuera`).
//
// Qué NO hace:
//  · No trae fechas ni período: es el programa del curso, no el de una sección
//    o semestre, así que nunca precarga una fecha.
//  · No divide categorías: «Pruebas 60%» queda como una categoría de 60%. Solo
//    se reparten casillas (`slots`) cuando el programa dice cuántas son.
//  · No pisa nada: solo entra donde no había programa (ni por nombre ni por
//    sigla), y cada entrada declara su `sigla`, así que en carreras distintas
//    de Ingeniería se ofrece solo al ramo que tiene ESA sigla.
// Los nombres van con tildes y sin viñetas; la sigla y el peso, tal cual.
const PRESETS_UC_CATALOGO={
  'Ética Profesional':{sigla:'ADP304G',evals:[['Exposición grupal',30],['Informe escrito',30],['Examen final escrito',40]]},
  'Entorno y Relación con el Medio':{sigla:'ADP305G',evals:[['Control de lectura',10],['Análisis de casos',20],['Informe parcial',20],['Presentación oral',20],['Proyecto final',30]]},
  'Teoría Antropológica II':{sigla:'ANT150',evals:[['Pruebas escritas',60,{slots:3}],['Examen oral',40]]},
  'Teoría Antropológica III':{sigla:'ANT160',evals:[['Pruebas escritas',60,{slots:3}],['Examen oral',40]]},
  'Introducción a la Etnografía':{sigla:'ANT170',evals:[['Pruebas escritas',60,{slots:2}],['Trabajo individual',40]]},
  'Etnografía I':{sigla:'ANT180',evals:[['Informe 1',25],['Informe 2',35],['Examen oral',40]]},
  'Etnografía II':{sigla:'ANT190',evals:[['Ensayo breve inicial',15],['Ensayo final',70],['Asistencia, participación y avances en taller de escritura',15]]},
  'Antropología de la Religión':{sigla:'ANT240',evals:[['Pruebas escritas',60,{slots:2}],['Ensayos individuales',40,{slots:2}]]},
  'Mediación e Interculturalidad':{sigla:'ANT310',evals:[['Prueba',30],['Presentación oral o trabajo audiovisual',30],['Informe final sobre una propuesta de mediación',40]]},
  'Introducción a las Políticas Públicas':{sigla:'AQF3204',evals:[['Prueba parcial',30],['Examen final',30],['Ensayo: 1ª entrega (borrador)',10],['Ensayo: 2ª entrega (versión final)',30]]},
  'Fisiología del Ejercicio':{sigla:'BIO321F',evals:[['Prueba escrita',50],['Ensayo',20],['Examen final escrito',30]]},
  'Seminario de Investigación en Biología I':{sigla:'BIO415C',evals:[['Propuesta de investigación escrita',70],['Exposición oral',30]]},
  'Seminario de Investigación en Biología II':{sigla:'BIO416C',evals:[['Informe escrito',30],['Exposición oral',70]]},
  'Historia de la Comunicación Social':{sigla:'COM109',evals:[['Controles de lectura',60,{slots:2}],['Examen oral final',40]]},
  'Comunicación y Persuasión':{sigla:'COM403',evals:[['Trabajo de investigación con exposición en clases y trabajo escrito',20],['Controles de lectura',40,{slots:2}],['Trabajos en clases/grupales e individuales',15,{slots:3}],['Examen final',25]]},
  'Dirección y Conceptualización Visual Publicitaria':{sigla:'COM416',evals:[['Ensayos',40,{slots:2}],['Ejercicios',30,{slots:3}],['Trabajo final en grupo',30]]},
  'Percepción y Composición':{sigla:'DNO1022',evals:[['Bitácora de aprendizaje (informes)',35],['Proyecto final',50],['Fundamentación del proyecto',15]]},
  'Taller de Diseño Estrategico':{sigla:'DNO1051',evals:[['Reflexión individual',15],['Evaluación de pares',10],['Exposición y presentación oral',45],['Exposición final y presentación oral del proyecto',30]]},
  'Formulación de Proyectos de Diseño':{sigla:'DNO1052',evals:[['Exposición grupal',30],['Informe escrito',30],['Examen final escrito',40]]},
  'Taller de Diseño Para la Innovación':{sigla:'DNO1061',evals:[['Ensayo',15],['Evaluación de pares',10],['Exposición y presentación oral',45],['Exposición final y presentación oral del proyecto',30]]},
  'Ética del Diseño':{sigla:'DNO1082',evals:[['Ficha de lectura',20],['Ensayo',20],['Exposición grupal',15],['Análisis de casos',15],['Proyecto final',30]]},
  'Internado de Enfermería Electivo':{sigla:'ENF2530',evals:[['Informe de ejecución internado',20],['Rúbrica de evaluación de desempeños clínicos',70],['Autoevaluación',10]]},
  'Estética Americana':{sigla:'EST214A',evals:[['Informes de lectura',50,{slots:2}],['Trabajo de investigación',30],['Presentación expositiva',20]]},
  'Geografías Culturales':{sigla:'GEO3121',evals:[['Prueba',60],['Ensayo',40]]},
  'Gestión Territorial y Ambiental':{sigla:'GEO3514',evals:[['Prueba',40],['Control bibliográfico',30],['Trabajo final',30]]},
  'Corrientes de Pensamiento Político Contemporáneo':{sigla:'ICP0206',evals:[['Control de lectura 1',10],['Control de lectura 2',10],['Control de lectura 3',10],['Ensayo 1',20],['Ensayo 2',20],['Presentación',20],['Participación y asistencia',10]]},
  'Redacción en Ciencia Política':{sigla:'ICP0601',evals:[['Controles parciales de redacción',80,{slots:10}],['Examen final',20]]},
  'Historia de América Contemporánea':{sigla:'IHI0224',evals:[['Ensayos',40,{slots:2}],['Control',25],['Examen final',35]]},
  'Investigación Histórica I':{sigla:'IHI0301',evals:[['Búsqueda de problemas históricos en artículos de investigación',10],['Revisión de literatura y formulación de problema histórico',15],['Formulación de hipótesis, objetivos y metodología',15],['Integración de la evidencia y análisis',15],['Coevaluación entre grupos',7.5],['Exposición',7.5],['Trabajo de integración final y conclusiones',30]]},
  'Investigación Histórica II':{sigla:'IHI0302',evals:[['Trabajo individual, parte 1',35],['Trabajo individual, parte 2',35],['Trabajo grupal, parte 1',15],['Trabajo grupal, parte 2',15]]},
  'Práctica de Ciencia de la Computación':{sigla:'IIC2002',evals:[['Evaluación de la institución de práctica',30],['Informe escrito',70]]},
  'Investigación en Kinesiología II':{sigla:'KIN409A',evals:[['Informe estadística descriptiva',20],['Informe artículo científico',30],['Nota de tutor',10],['Coevaluación',10],['Defensa oral (examen)',30]]},
  'Introducción a la Nutrición':{sigla:'NUT101',evals:[['Informe bibliográfico',30],['Desarrollo del rol nutricionista',25],['Test de entrada a cátedras',10],['Trabajo A+S',35]]},
  'Ética para Nutrición':{sigla:'NUT309A',evals:[['Mini test',10],['Ensayo',15],['Prueba',20],['Caso ético clínica',15],['Debate',10],['Apreciación del tutor',10],['Examen',20]]},
  'Unidad de Investigación en Nutrición II':{sigla:'NUT413A',evals:[['Avance escrito evaluado por docentes',15],['Avance escrito coevaluado por pares',5],['Avance oral evaluado por profesor jefe',10],['Avance oral coevaluado por pares',5],['Reporte escrito evaluado por docentes',25],['Presentación oral evaluada por docentes',25],['Evaluación de docente tutor',10],['Autoevaluación',5]]},
  'Desarrollo Creativo y Destrezas Terapéuticas':{sigla:'OCU101A',evals:[['Trabajo individual',30],['Trabajo grupal',30],['Portafolio',40]]},
  'Investigación Aplicada en Ciencia de la Ocupación':{sigla:'OCU704A',evals:[['Prueba teórica',20],['Propuesta de investigación',80]]},
  'Salud Mental':{sigla:'PSI2503',evals:[['Evaluación individual presencial 1',25],['Evaluación individual presencial 2',25],['Trabajo grupal',30],['Reflexión',20]]},
  'Internado Clínico':{sigla:'QIF112',evals:[['Desempeño en el Hospital Clínico UC',20],['Desempeño en hospital geriátrico',20],['Desempeño en Hospital El Salvador',20],['Atención farmacéutica en farmacia privada',10],['Presentación del caso clínico',10],['Prueba I-1',20]]},
  'Taller de Práctica':{sigla:'REN290',evals:[['Informe de práctica',60],['Informe de supervisor de práctica a través de rúbrica',40]]},
  'Introducción a la Teología':{sigla:'TBD010',evals:[['Estudio de autores',20],['Ensayo teológico',30],['Participación en clases',10],['Examen final oral',40]]},
  'Mariología':{sigla:'TBD020',evals:[['Prueba escrita/oral',60],['Trabajo de investigación',40]]},
  'Sacramentos de Iniciación Cristiana':{sigla:'TBD021',evals:[['Controles escritos',40,{slots:2}],['Lectura de una serie de textos mínimos',25],['Examen final oral',35]]},
  'Historia de la Iglesia en Chile':{sigla:'TBH041',evals:[['Pruebas',60,{slots:3}],['Examen final',40]]},
  'Memoria del Trabajo Social':{sigla:'TSL171',evals:[['Presentación oral de lectura',15],['Prueba escrita individual',25],['Prueba oral',25],['Trabajo final escrito individual',35]]},
  'Epistemología para el Trabajo Social':{sigla:'TSL174',evals:[['Control de lectura',20],['Análisis grupal de lectura',30],['Portafolio de análisis de casos',50]]},
  'Estrategias de Producción y Análisis de Datos Cualitativos (A+S)':{sigla:'TSL271',evals:[['Prueba de análisis crítico',25],['Trabajo de investigación cualitativa',45],['Análisis crítico de investigaciones reales terminadas o en curso',30]]},
  'Estrategias de Análisis Organizacional':{sigla:'TSL335',evals:[['Control de lectura',15],['Análisis de práctica',40],['Informe escrito',45]]},
  'Gestión y Liderazgo de Intervenciones':{sigla:'TSL490',evals:[['Ensayo individual',20],['Prueba individual escrita',35],['Trabajo grupal',45]]},
  'Políticas Públicas y Ciudadanía':{sigla:'TSL496',evals:[['Ensayo',35],['Propuesta implementación de política pública',65]]},
  // 2026-12-14: teológicos que se dictan en 2026-2 (Buscacursos) y que estudiantes
  // UC ya tienen en la app sin ponderaciones. Fuera de malla, pero todo
  // estudiante UC toma teológicos; mismo criterio de Lucas (cada evaluación con
  // su peso y cantidad). Registro en docs/programas-uc-catalogo-2026.json.
  // Como los demás teológicos (uc-pautas.js), no son coordinados: cada profesor
  // arma sus ponderaciones. Se ofrecen como las del catálogo, no se cargan solas.
  'Fin de los Tiempos. Mitos y Realidad':{sigla:'TTF073',coordinado:false,evalsReferencia:[['Informe de película',15],['Control de lectura',25],['Prueba escrita',30],['Examen final oral',30]]},
  'Cristianismo y Disidencia: Una Mirada Histórica':{sigla:'TTF081',coordinado:false,evalsReferencia:[['Pruebas parciales',60,{slots:3}],['Examen final',40]],reglasDelCurso:['Programa del catálogo UC (TTF081). Se exige al menos 75% de asistencia; la app no registra asistencia']},
  'Arte y Revelación':{sigla:'TTF100',coordinado:false,evalsReferencia:[['Pruebas',60,{slots:2}],['Ensayo',40]]},
};
// Se suman a PRESETS_UC sin reemplazar ninguna clave que ya exista.
for(const [k,v] of Object.entries(PRESETS_UC_CATALOGO))if(!(k in PRESETS_UC))PRESETS_UC[k]=v;
