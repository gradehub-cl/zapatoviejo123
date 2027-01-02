
// ─── MULTI-TENANT (universidad → identidad visual) ───────────────────────────
// `mono` es la sigla que se dibuja en el monograma (ver tenantBadge). No es el
// logo ni el escudo de la universidad: es una etiqueta con iniciales en la
// tipografía de GradeHub. Nunca reproducir marcas registradas acá.
// `colores`: fondo y letra de la sigla, tomados de los manuales de marca de
// cada universidad (Lucas, 2026-11-18). Solo color con iniciales, sin logos.
// Contraste de la sigla sobre su fondo ≥ 4,5:1. `nombreCompleto` se usa al
// elegir universidad (sin «de Chile» en la UC para que quepa en una línea a
// 375 pt); `name` sigue siendo la forma corta del resto de la app.
// `verano`: cómo llama la universidad a su período de enero y febrero, cuando
// tiene un nombre propio (UC: Temporada Académica de Verano, «TAV»). Sin el
// campo se dice «Verano»: la UDD, la UAndes y la FEN lo llaman «semestre de
// verano» en sus reglamentos (revisado 13-12-2026).
const TENANTS={
  fen:{name:'U. de Chile', nombreCompleto:'Universidad de Chile', colores:{fondo:'#004B93',texto:'#FFFFFF'}, short:'UChile', conArticulo:'la U. de Chile', mono:'UCH', sub:'Todas las carreras', alias:['Facultad de Economía y Negocios','FCFM','Beauchef']},
  // profiles guarda el código estable del tenant; name/label son solo visibles.
  uc :{name:'U. Católica', label:'U. Católica', nombreCompleto:'Pontificia Universidad Católica', colores:{fondo:'#173F8A',texto:'#FEC60D'}, short:'UC', conArticulo:'la UC', mono:'UC', sub:'Ingeniería, Comercial y más carreras', verano:'TAV', alias:['PUC']},
  // oculto:true → no se ofrece al elegir universidad, pero sigue funcionando
  // completo (tema, carreras, presets) para quien ya lo tenga seleccionado.
  // Quitar la marca cuando se quiera lanzar.
  uai:{name:'U. Adolfo Ibáñez', nombreCompleto:'Universidad Adolfo Ibáñez', colores:{fondo:'#1D1E20',texto:'#FFFFFF'}, short:'UAI', conArticulo:'la UAI', mono:'UAI', sub:'Todas las carreras'},
  // Las mallas de la UAndes viven en mallas-uandes.js. Pautas todavía no hay:
  // no se inventan ponderaciones.
  uandes:{name:'U. de los Andes', nombreCompleto:'Universidad de los Andes', colores:{fondo:'#E00034',texto:'#FFFFFF'}, short:'UANDES', conArticulo:'la U. de los Andes', mono:'UANDES', sub:'Todas las carreras'},
  // Las mallas de la UDD viven en mallas-udd.js; sus pautas, en udd-pautas.js,
  // solo de los programas que publican ponderaciones.
  udd:{name:'U. del Desarrollo', nombreCompleto:'Universidad del Desarrollo', colores:{fondo:'#005293',texto:'#FFFFFF'}, short:'UDD', conArticulo:'la UDD', mono:'UDD', sub:'Todas las carreras'},
  // Sin `colores` a propósito: la UDP no publica un manual de marca y no se
  // inventan. La sigla toma el acento de la app hasta tenerlo (tenantBadge).
  // Carreras, reglamento y fuentes: docs/mallas-udp.md.
  udp:{name:'U. Diego Portales', nombreCompleto:'Universidad Diego Portales', short:'UDP', conArticulo:'la UDP', mono:'UDP', sub:'Todas las carreras'},
  // Fondo: Pantone 296 del manual de marca UNAB (enero 2026,
  // institucional.unab.cl), en su equivalente sRGB. Carreras, reglamento y
  // fuentes: docs/mallas-unab.md.
  unab:{name:'U. Andrés Bello', nombreCompleto:'Universidad Andrés Bello', colores:{fondo:'#051C2C',texto:'#FFFFFF'}, short:'UNAB', conArticulo:'la UNAB', mono:'UNAB', sub:'Todas las carreras'},
};

// El dominio del correo institucional de los estudiantes, por universidad. Al
// entrar por primera vez con uno de estos correos (Google o correo), el paso 2
// del onboarding llega con esa universidad ya marcada; se puede cambiar. Solo
// dominios de ESTUDIANTES y verificados: miuandes.cl es el dominio de Google
// Workspace de los alumnos UAndes (su acceso al correo usa hd=miuandes.cl).
const DOMINIOS_CORREO_POR_TENANT={
  uandes:['miuandes.cl'],
  // U. de Chile (tenant `fen`, todas las facultades): el correo de estudiantes
  // es @ug.uchile.cl según uchile.cl/presentacion/servicios-ayuda/webmail.
  // Los de facultad (@fen.uchile.cl, @ing.uchile.cl…) mezclan personal: fuera.
  fen:['ug.uchile.cl'],
  // estudiantes.udp.cl/servicios-academicos/webmail: cuenta Gmail @mail.udp.cl
  // que se crea al matricularse.
  udp:['mail.udp.cl'],
  // Infografía oficial de la Intranet UNAB (servicioestudiante, abril 2026).
  unab:['uandresbello.edu'],
  // Correos de alumnos: Duoc UC (@duocuc.cl; el personal usa @duoc.cl) e
  // INACAP (@inacapmail.cl). Llegaron así con el viral del 25-11-2026.
  duoc:['duocuc.cl'],
  inacap:['inacapmail.cl'],
};

// Equivalencias institucionales para calificaciones que sí participan del
// promedio. Son dato por universidad: no se aplican a otro tenant por parecido.
// La "C" UC queda fuera a propósito: no tiene equivalencia numérica y el modelo
// todavía no sabe representar un ramo aprobado que no entra al promedio.
const CALIFICACIONES_CONCEPTUALES_POR_TENANT={
  uc:{D:7.0,A:5.0,R:3.0},
  // Reglamento del Estudiante de Pregrado UDP (Res. 16/2026), art. 27.
  udp:{AD:7.0,AP:5.0,RP:3.0},
};

// ─── CÓMO SE LLAMAN LAS EVALUACIONES EN CADA UNIVERSIDAD ─────────────────────
// Atajos del campo de nombre al armar ponderaciones (sugerenciasEvaluacion) y
// el ejemplo del placeholder. Solo palabras que salen de documentos de esa
// universidad: un nombre ajeno («Solemne» en la UC, «Interrogación» fuera de
// ella) es la señal más rápida de que la app no es para ti. Las comunes
// (Laboratorio, Informe, Examen…) las agrega la función. FEN, UC, UAI y UAndes
// siguen en editor-pauta.js; acá van las que se suman.
const VOCABULARIO_EVALUACION_POR_TENANT={
  // Los programas oficiales UDD cargados en udd-pautas.js dicen «Certamen» 37
  // veces y ninguna «Solemne» ni «Prueba»; también «Controles de lectura»,
  // «Trabajo grupal», «Ejercicios de aplicación», «Análisis de caso», «Bitácora».
  udd:{ejemplo:'Certamen',nombres:['Certamen 1','Certamen 2','Certamen 3','Control de lectura','Trabajo grupal','Ejercicios de aplicación','Análisis de caso','Bitácora']},
  // Syllabus CIT-1100 Programación 2026 (Facultad de Ingeniería y Ciencias UDP):
  // «Solemne 1», «Solemne 2», «Controles», «Laboratorios» y «Examen final».
  udp:{ejemplo:'Solemne',nombres:['Solemne 1','Solemne 2','Solemne 3','Control 1','Control 2','Control 3']},
  // Programa MAT022 (Departamento de Matemática USM): tres certámenes, seis
  // controles y un «Certamen Global» que hace de examen (escala 0 a 100).
  usm:{ejemplo:'Certamen',nombres:['Certamen 1','Certamen 2','Certamen 3','Certamen Global','Control 1','Control 2','Control 3']},
  // Programa 3703 de la FAE USACH: «PEP» (prueba escrita parcial) y nota de
  // ayudantía. Sistema de evaluación del Depto. de Física: «controles, pruebas
  // parciales programadas, exámenes», y «Examen de Suficiencia» si se reprueba
  // el examen.
  usach:{ejemplo:'PEP',nombres:['PEP 1','PEP 2','PEP 3','Prueba parcial','Control 1','Control 2','Control 3','Ayudantía','Examen de suficiencia']},
  // Programas UACh cargados en uach-pautas.js: «Prueba», «Control parcial»,
  // «Control de lectura», «Evaluación parcial».
  uach:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Control parcial','Control de lectura','Evaluación parcial']},
  // Reglamento de Docencia de Pregrado UdeC 2023: «certámenes», «test» y
  // «evaluación de recuperación» (documentos.udec.cl).
  udec:{ejemplo:'Certamen',nombres:['Certamen 1','Certamen 2','Certamen 3','Test 1','Test 2','Test 3','Evaluación de recuperación']},
  // Reglamento Académico UST 2020: al menos dos «pruebas solemnes» por semestre,
  // «prueba recuperativa» y «examen de repetición» (santotomas.cl).
  ust:{ejemplo:'Prueba solemne',nombres:['Prueba solemne 1','Prueba solemne 2','Prueba solemne 3','Prueba recuperativa','Examen de repetición']},
  // Reglamento de Docencia de Pregrado USS 2017, art. 23: al menos dos «pruebas
  // solemnes» y una «prueba solemne recuperativa» (repo.uss.cl).
  uss:{ejemplo:'Prueba solemne',nombres:['Prueba solemne 1','Prueba solemne 2','Prueba solemne 3','Prueba solemne recuperativa']},
  // Reglamento de Estudios UBO: «evaluación solemne» y «evaluación parcial»
  // (dae.ubo.cl).
  ubo:{ejemplo:'Evaluación solemne',nombres:['Evaluación solemne 1','Evaluación solemne 2','Evaluación parcial 1','Evaluación parcial 2']},
  // Programas PUCV ICC458 y MAT173, y los de Agronomía: «prueba de cátedra»,
  // «control», «quiz», «tarea» y «tutoría» (pucv.cl).
  pucv:{ejemplo:'Prueba de cátedra',nombres:['Prueba de cátedra 1','Prueba de cátedra 2','Prueba de cátedra 3','Control 1','Control 2','Control 3','Quiz','Tutoría']},
  // Programa de Física III de la UBB («Certamen» y «Test») y Régimen de
  // Estudios, art. 19 («evaluación integradora»).
  ubio:{ejemplo:'Certamen',nombres:['Certamen 1','Certamen 2','Certamen 3','Test 1','Test 2','Test 3','Evaluación integradora']},
  // Catálogo de Asignaturas UCSC, programas DE1005C y LEE097: «certamen»,
  // «informe de lectura» y «examen final» (catalogoasignatura.ucsc.cl).
  ucsc:{ejemplo:'Certamen',nombres:['Certamen 1','Certamen 2','Certamen 3','Informe de lectura']},
  // Reglamento de Régimen de Estudios UTalca (RU 378/2024): «evaluación
  // parcial», «evaluación opcional acumulativa» y «evaluación recuperativa».
  utal:{ejemplo:'Evaluación parcial',nombres:['Evaluación parcial 1','Evaluación parcial 2','Evaluación parcial 3','Evaluación opcional acumulativa','Evaluación recuperativa']},
  // Calendario Académico 2026 de la U. Autónoma: «1.ª, 2.ª y 3.ª Evaluación
  // Regular» y «Examen de Repetición».
  uautonoma:{ejemplo:'Evaluación regular',nombres:['Evaluación regular 1','Evaluación regular 2','Evaluación regular 3','Examen de repetición']},
  // Reglamento Académico AIEP 2024: «evaluación parcial», «examen final» y
  // «examen de segunda oportunidad».
  aiep:{ejemplo:'Evaluación parcial',nombres:['Evaluación parcial 1','Evaluación parcial 2','Evaluación parcial 3','Examen de segunda oportunidad']},
  // Reglamento General de Estudiantes UTEM: «prueba» y «prueba recuperativa
  // acumulativa».
  utem:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Control 1','Control 2','Prueba recuperativa acumulativa']},
  // Reglamentos de la UCM (portalalumnos.ucm.cl): «prueba escrita» y «control
  // bibliográfico».
  ucm:{ejemplo:'Prueba escrita',nombres:['Prueba escrita 1','Prueba escrita 2','Prueba escrita 3','Control bibliográfico']},
  // Syllabus de Cálculo II del Depto. de Matemáticas UNAB (2020-2): «pruebas
  // solemnes» y «controles».
  unab:{ejemplo:'Solemne',nombres:['Solemne 1','Solemne 2','Solemne 3','Control 1','Control 2','Control 3']},
  // Reglamento de Docencia de Pregrado UCN, arts. 31, 34 y 42: «pruebas
  // escritas» y «Examen de Recuperación» (dgpre.ucn.cl).
  ucn:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Examen de recuperación']},
  // Reglamento de Régimen de Estudios UFRO 2019, arts. 31 y 32: «pruebas
  // escritas», «evaluaciones parciales» e «informes de laboratorio».
  ufro:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Evaluación parcial','Informe de laboratorio']},
  // Reglamentos académicos UAH 2023 y 2026, art. 10: «pruebas», «controles» y
  // «controles de lecturas».
  uah:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Control 1','Control 2','Control de lectura']},
  // Reglamento del Alumno UFT, arts. 13 y 15: «pruebas», «evaluación parcial» y
  // «controles bibliográficos».
  uft:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Evaluación parcial','Control bibliográfico']},
  // Reglamento de Docencia de Pregrado UTA, arts. 22, 28 y 31: «pruebas»,
  // «controles» y «prueba optativa».
  uta:{ejemplo:'Prueba',nombres:['Prueba 1','Prueba 2','Prueba 3','Control 1','Control 2','Prueba optativa']},
  // Reglamento Académico Duoc UC 2026, arts. 25 a 32: «evaluaciones parciales»,
  // «entregas de encargo», «ejecuciones prácticas» y «Examen Transversal».
  duoc:{ejemplo:'Evaluación parcial',nombres:['Evaluación parcial 1','Evaluación parcial 2','Evaluación parcial 3','Entrega de encargo','Ejecución práctica','Examen transversal']},
  // Reglamento UMCE refundido 2025, art. 14: tres evaluaciones por semestre y
  // «Prueba Recuperativa Optativa».
  umce:{ejemplo:'Evaluación',nombres:['Evaluación 1','Evaluación 2','Evaluación 3','Prueba recuperativa optativa']},
  // Reglamento General de Estudios UDA 2025, arts. 5 y 28: «prueba parcial» y
  // «prueba recuperativa».
  uda:{ejemplo:'Prueba parcial',nombres:['Prueba parcial 1','Prueba parcial 2','Prueba parcial 3','Prueba recuperativa']},
  // Reglamento Académico IPChile 2024, art. 28: «evaluación parcial» y
  // «evaluación acumulativa» («instancia breve»), además del examen final.
  ipchile:{ejemplo:'Evaluación parcial',nombres:['Evaluación parcial 1','Evaluación parcial 2','Evaluación parcial 3','Evaluación acumulativa']},
};

// ─── GLIFOS DE UNIVERSIDAD ───────────────────────────────────────────────────
// Marcas de línea, sin texto, en el mismo lenguaje de trazo que el resto de los
// íconos de la app. Cada escudo se reduce a su elemento dominante: a 26px un
// escudo de 4 cuadrantes es una mancha, el motivo principal sí se reconoce.
//
// Para reemplazar uno: cambia su entrada acá por el <path> del SVG nuevo.
// Requisitos: viewBox 0 0 48 48, sin fill, trazo heredado (stroke:currentColor).
// Vacío a propósito. Mientras no haya un SVG real de la marca se usa la sigla,
// que el estudiante reconoce al instante. Un símbolo genérico inventado —una
// estrella, una cruz— no identifica a ninguna universidad.
//
// Para activar el logo de una: registra su SVG acá.
//   viewBox="0 0 48 48" · solo trazos · sin fill ni color propio (heredan el tema)
//   máximo ~5 trazos, o no se lee a 20px.
const TENANT_GLYPHS={
  // fen: '<path d="…"/>',
  // uc:  '<path d="…"/>',
};

// Plazo del recordatorio de notas en Inicio (app). Martín, 27-11-2026: pregunta
// una semana después de la evaluación y deja de preguntar a los 14 días. Antes
// la UC no vencía y seguía preguntando por pruebas de hace dos meses.
const RECORDATORIO_NOTAS_POR_TENANT={
  defecto:{desde:7,hasta:14},
};

// Mineduc, Directorio IES vigentes (mayo de 2026). Universidades en funcionamiento.
// https://ayudamineduc.cl/ficha/instituciones-vigentes-reconocidas-por-el-mineduc
// Las definiciones con catálogo propio conservan su código y tienen prioridad.
const UNIVERSIDADES_CHILE=[
  ['uach','UACh','Universidad Austral de Chile'],
  ['uac','UAC','Universidad de Aconcagua'],
  ['uah','UAH','Universidad Alberto Hurtado'],
  ['uahc','UAHC','Universidad Academia de Humanismo Cristiano',['La Academia']],
  ['uda','UDA','Universidad de Atacama'],
  ['uay','UAY','Universidad de Aysén'],
  // Monograma «UAut»: «UA» ya es el de la U. de los Andes y en el onboarding
  // salían dos cuadros iguales uno debajo del otro.
  ['uautonoma','UA','Universidad Autónoma de Chile',['UAutónoma'],'UAut'],
  ['ubo','UBO',"Universidad Bernardo O’Higgins"],
  ['ubio','UBB','Universidad del Bío-Bío',['Biobío','Bio Bio']],
  ['ubolivariana','UB','Universidad Bolivariana'],
  ['ucen','UCEN','Universidad Central de Chile',['UCentral']],
  ['ucm','UCM','Universidad Católica del Maule'],
  ['ucn','UCN','Universidad Católica del Norte'],
  ['ucsc','UCSC','Universidad Católica de la Santísima Concepción'],
  ['ucsh','UCSH','Universidad Católica Cardenal Raúl Silva Henríquez',['Silva Henríquez']],
  ['uct','UCT','Universidad Católica de Temuco'],
  ['udec','UdeC','Universidad de Concepción'],
  ['udalba','UDALBA','Universidad del Alba'],
  ['udla','UDLA','Universidad de Las Américas'],
  ['udp','UDP','Universidad Diego Portales'],
  ['uft','UFT','Universidad Finis Terrae',['Finis']],
  ['ufro','UFRO','Universidad de La Frontera'],
  ['ugm','UGM','Universidad Gabriela Mistral'],
  ['ula','ULagos','Universidad de Los Lagos',['ULA']],
  ['ulaleones','UL','Universidad Los Leones'],
  ['ulrep','ULR','Universidad La República',['ULARE']],
  ['umag','UMAG','Universidad de Magallanes'],
  ['umayor','UM','Universidad Mayor',['UMayor']],
  ['umc','UMC','Universidad Miguel de Cervantes'],
  ['umce','UMCE','Universidad Metropolitana de Ciencias de la Educación',['Pedagógico']],
  ['unab','UNAB','Universidad Andrés Bello'],
  ['unach','UNACH','Universidad Adventista de Chile'],
  ['uniacc','UNIACC','Universidad de Artes, Ciencias y Comunicación'],
  ['unap','UNAP','Universidad Arturo Prat'],
  ['uoh','UOH',"Universidad de O’Higgins"],
  ['upla','UPLA','Universidad de Playa Ancha de Ciencias de la Educación'],
  ['pucv','PUCV','Pontificia Universidad Católica de Valparaíso',['UCV']],
  ['usach','USACH','Universidad de Santiago de Chile',['Santiago','USaCh','UTE']],
  ['usek','USEK','Universidad SEK'],
  ['userena','ULS','Universidad de La Serena',['ULaSerena']],
  ['usm','USM','Universidad Técnica Federico Santa María',['UTFSM','Sansana','Santa María']],
  ['uss','USS','Universidad San Sebastián'],
  ['ust','UST','Universidad Santo Tomás'],
  ['uta','UTA','Universidad de Tarapacá'],
  ['utal','UTalca','Universidad de Talca'],
  ['utem','UTEM','Universidad Tecnológica Metropolitana'],
  // «UA» ya es la Autónoma; Antofagasta va con la sigla de su dominio.
  ['uantof','UANTOF','Universidad de Antofagasta',['UA','UAntofagasta']],
  ['uv','UV','Universidad de Valparaíso'],
  ['uvm','UVM','Universidad de Viña del Mar'],
];
// Color institucional de las universidades del directorio, para la sigla. Solo
// las que publican manual de marca con el valor exacto; el resto usa el acento
// de la app. Fondo = color principal del manual, sigla en blanco (≥ 4,5:1, lo
// verifica tests/universidades-colores.test.js). Revisado el 2026-12-08:
//   usach: sin entrada; su manual 2024 no deja claro cuál es el principal y el
//          naranjo Pantone 716 no da 4,5:1 con blanco.
//   ucn: el manual da solo Pantone 652/471 sin HEX.
// Revisado el 2026-12-13: entran ufro (su manual de agosto 2026 ya trae RGB y
// HEX que calzan), ubio, uautonoma, uah y uft. Siguen fuera:
//   usach: el manual 2024 2S lista 7 colores sin decir cuál es el principal.
//   umayor: el HEX del manual (#FEDA3F) no calza con su RGB (255,194,13).
//   unap: solo Pantone 307 C, sin RGB ni HEX.
// Un valor es el fondo con sigla blanca, o [fondo, sigla] cuando el blanco no
// llega a 4,5:1 y el manual da otro color para el texto.
const COLORES_UNIVERSIDAD={
  // usm.cl/wp-content/uploads/2023/11/Manual-de-Normas-USM.pdf, p. 8: DS 224-2
  usm:'#004B85',
  // uv.cl manualdenormasUV2025.pdf, 2.4: «Azul UV Institucional», Pantone 3025
  uv:'#003C58',
  // Manual de normas gráficas UdeC (bibliotecas.udec.cl, 2025): Pantone 541C
  udec:'#223C6A',
  // direcciones.ucsc.cl Manual_Normas_Graficas_2023.pdf, 4.1: Pantone 2145
  ucsc:'#004EAA',
  // utem.cl Manual_IVisual_UTEM_07_25.pdf: rojo Pantone 1795C
  utem:'#D12421',
  // diario.uach.cl MANUAL-CORPORATIVO-UACh-23.pdf, p. 13: «Rojo UACh», Pantone 200
  uach:'#C20430',
  // ucentral.cl Brandbook-UCENTRAL-2026.pdf, p. 23: «Azul clásico», Pantone 2154 C
  ucen:'#004680',
  // ufro.cl Manual-Normas-Graficas-Version-Agosto-2026.pdf, p. 22: «azul
  // institucional», Pantone 541 C, RGB 0 80 146
  ufro:'#005092',
  // dgce.ubiobio.cl Manual_de_Normas_Graficas_UBB2025.pdf, p. 24: Pantone 293;
  // p. 15: «se privilegiará el uso del azul, el gris y los espacios en blanco»
  ubio:'#014898',
  // uautonoma.cl Manual de imagen de marca (ene 2025), p. 20: Rojo 485 C
  uautonoma:'#DA291C',
  // uahurtado.cl Kit-Digital-Manual-Marca-general_V.1.pdf, p. 17: el color
  // oficial es el negro (Process Black); el naranjo es de admisión y facultades
  uah:'#000000',
  // finis.cl normativa-de-uso-imagen-institucional.pdf, «Paleta cromática
  // institucional»: cian principal (#0099BB); con blanco da 3,3:1, así que la
  // sigla va en el negro de la misma paleta (6,3:1)
  uft:['#0099BB','#000000'],
};
for(const [id,short,nombreCompleto,alias,mono] of UNIVERSIDADES_CHILE){
  const name=nombreCompleto.replace(/^Universidad /,'U. ');
  const color=COLORES_UNIVERSIDAD[id];
  const [fondo,texto='#FFFFFF']=Array.isArray(color)?color:[color];
  TENANTS[id]??={name,nombreCompleto,short,conArticulo:'la '+name,alias,...(mono?{mono}:{}),registroBasico:true,...(fondo?{colores:{fondo,texto}}:{})};
}

// Institutos profesionales y CFT con más matrícula (Mineduc, mismo directorio).
// Con el video viral del 25-11-2026 llegaron cuentas @duocuc.cl e
// @inacapmail.cl que no encontraban dónde estudiaban y no podían seguir. Sin
// artículo: se dice «en Duoc UC», «en INACAP».
const INSTITUTOS_CHILE=[
  ['duoc','Duoc UC','Duoc UC',['Duoc','DuocUC'],'DUOC'],
  ['inacap','INACAP','INACAP',['Instituto Profesional INACAP','CFT INACAP'],'INACAP'],
  ['aiep','AIEP','Instituto Profesional AIEP'],
  ['ipst','Santo Tomás','Instituto Profesional Santo Tomás',['CFT Santo Tomás','IP Santo Tomás'],'IPST'],
  ['ipchile','IPChile','Instituto Profesional de Chile',['IP Chile'],'IPCH'],
  ['iacc','IACC','Instituto Profesional IACC'],
];
// El quinto valor es la sigla del monograma, cuando el nombre corto no cabe.
for(const [id,short,nombreCompleto,alias,mono] of INSTITUTOS_CHILE){
  const name=nombreCompleto.replace(/^Instituto Profesional (de )?/,'IP ');
  TENANTS[id]??={name,nombreCompleto,short,conArticulo:short,sinArticulo:true,alias,...(mono?{mono}:{}),registroBasico:true};
}

// Países que se pueden elegir al entrar. Con `oculto`, ni el país ni sus
// universidades se ofrecen: Perú espera que un abogado vea su ley de datos
// (Lucas, 2-1-2027). Para abrirlo basta con quitarlo acá, después del SQL.
const PAISES={cl:{nombre:'Chile'},pe:{nombre:'Perú',oculto:true}};
// Perú (Lucas, 2-1-2027: abrir el país completo en marzo). Van con `oculto`
// hasta que un abogado revise la ley peruana de datos: nadie las ve al elegir,
// pero funcionan para probar. Las reglas de nota están en
// GH_REGLAS_NOTA_POR_TENANT. El código parte con `pe` para no chocar con
// siglas chilenas (UCV, UPLA); solo letras, como exigen las tablas.
const UNIVERSIDADES_PERU=[
  ['utp','UTP','Universidad Tecnológica del Perú'],
  ['ulima','U. de Lima','Universidad de Lima',['ULima'],'ULIMA'],
  ['up','Pacífico','Universidad del Pacífico',['UP'],'UP'],
  ['upc','UPC','Universidad Peruana de Ciencias Aplicadas'],
  ['pucp','PUCP','Pontificia Universidad Católica del Perú',['Católica','Católica del Perú']],
  ['uni','UNI','Universidad Nacional de Ingeniería'],
  ['upn','UPN','Universidad Privada del Norte'],
  ['usil','USIL','Universidad San Ignacio de Loyola',['San Ignacio']],
  ['utec','UTEC','Universidad de Ingeniería y Tecnología'],
  ['ucss','UCSS','Universidad Católica Sedes Sapientiae',['Sedes Sapientiae']],
  ['umch','UMCH','Universidad Marcelino Champagnat',['Champagnat']],
  ['unife','UNIFÉ','Universidad Femenina del Sagrado Corazón',['UNIFE']],
  ['urp','URP','Universidad Ricardo Palma'],
  ['upao','UPAO','Universidad Privada Antenor Orrego',['Antenor Orrego']],
  ['usmp','USMP','Universidad de San Martín de Porres',['San Martín']],
  ['unfv','UNFV','Universidad Nacional Federico Villarreal',['Villarreal']],
  ['uc','Continental','Universidad Continental',['UC'],'UC'],
  ['unmsm','UNMSM','Universidad Nacional Mayor de San Marcos',['San Marcos']],
  ['ucsur','UCSUR','Universidad Científica del Sur',['Científica']],
  ['esan','ESAN','Universidad ESAN',['UE']],
  ['unalm','UNALM','Universidad Nacional Agraria La Molina',['La Molina','Agraria']],
  ['uwiener','UPNW','Universidad Privada Norbert Wiener',['Wiener','Norbert Wiener']],
  ['ucsm','UCSM','Universidad Católica de Santa María',['Santa María']],
  ['unt','UNT','Universidad Nacional de Trujillo',['La Nacional de Trujillo']],
  ['unsaac','UNSAAC','Universidad Nacional de San Antonio Abad del Cusco',['San Antonio Abad']],
  ['unac','UNAC','Universidad Nacional del Callao',['Callao']],
  ['unap','UNA Puno','Universidad Nacional del Altiplano',['UNAP','Altiplano','Puno']],
  ['uncp','UNCP','Universidad Nacional del Centro del Perú',['Centro del Perú']],
  ['upt','UPT','Universidad Privada de Tacna'],
  ['upeu','UPeU','Universidad Peruana Unión',['Unión']],
  ['upla','UPLA','Universidad Peruana Los Andes',['Los Andes de Huancayo']],
  ['uarm','UARM','Universidad Antonio Ruiz de Montoya',['Ruiz de Montoya']],
  ['upsjb','UPSJB','Universidad Privada San Juan Bautista',['San Juan Bautista']],
  ['ujcm','UJCM','Universidad José Carlos Mariátegui',['José Carlos Mariátegui']],
  ['unm','UNM','Universidad Nacional de Música'],
  ['undar','UNDAR','Universidad Nacional Daniel Alomía Robles'],
  ['uladech','ULADECH','Universidad Católica Los Ángeles de Chimbote'],
  ['upp','UPP','Universidad Politécnica del Perú'],
  ['uprit','UPRIT','Universidad Privada de Trujillo'],
  ['upecen','UPeCEN','Universidad Peruana del Centro'],
  ['unca','UNCA','Universidad Nacional Ciro Alegría'],
  ['unprg','UNPRG','Universidad Nacional Pedro Ruiz Gallo'],
  ['unica','UNICA','Universidad Nacional San Luis Gonzaga',['San Luis Gonzaga']],
  ['uai','UAI','Universidad Autónoma de Ica'],
  ['ftpcl','FTPCL','Facultad de Teología Pontificia y Civil de Lima'],
  ['utea','UTEA','Universidad Tecnológica de los Andes',['Tecnológica de los Andes']],
  ['unamba','UNAMBA','Universidad Nacional Micaela Bastidas de Apurímac'],
  ['unjfsc','UNJFSC','Universidad Nacional José Faustino Sánchez Carrión'],
  ['uss','USS','Universidad Señor de Sipán'],
  ['une','UNE','Universidad Nacional de Educación Enrique Guzmán y Valle'],
  ['untumbes','UNTumbes','Universidad Nacional de Tumbes'],
  ['unamad','UNAMAD','Universidad Nacional Amazónica de Madre de Dios'],
  ['unas','UNAS','Universidad Nacional Agraria de la Selva'],
  ['undac','UNDAC','Universidad Nacional Daniel Alcides Carrión'],
  ['unheval','UNHEVAL','Universidad Nacional Hermilio Valdizán'],
  ['unh','UNH','Universidad Nacional de Huancavelica',['Huancavelica']],
  ['uniq','UNIQ','Universidad Nacional Intercultural de Quillabamba'],
  ['uroosevelt','UPHFR','Universidad Privada de Huancayo Franklin Roosevelt'],
  ['ucv','UCV','Universidad César Vallejo'],
  ['udh','UDH','Universidad de Huánuco'],
  ['unp','UNP','Universidad Nacional de Piura',['Nacional de Piura']],
  ['unsm','UNSM','Universidad Nacional de San Martín'],
  ['unf','UNF','Universidad Nacional de Frontera'],
  ['uns','UNS','Universidad Nacional del Santa'],
  ['uct','UCT','Universidad Católica de Trujillo Benedicto XVI'],
  ['unat','UNAT','Universidad Nacional Autónoma de Tayacaja'],
  ['unapiq','UNAP','Universidad Nacional de la Amazonía Peruana'],
  ['unasam','UNASAM','Universidad Nacional Santiago Antúnez de Mayolo'],
  ['unach','UNACH','Universidad Nacional Autónoma de Chota'],
  ['ulcb','ULCB','Universidad Le Cordon Bleu',['Le Cordon Bleu']],
  ['unu','UNU','Universidad Nacional de Ucayali',['Nacional de Ucayali']],
  ['uma','UMA','Universidad María Auxiliadora',['María Auxiliadora']],
  ['unaat','UNAAT','Universidad Nacional Autónoma Altoandina de Tarma'],
  ['unia','UNIA','Universidad Nacional Intercultural de la Amazonía'],
  ['undc','UNDC','Universidad Nacional de Cañete'],
  ['unsa','UNSA','Universidad Nacional de San Agustín'],
  ['unaj','UNAJ','Universidad Nacional de Juliaca'],
  ['unifsl','UNIFSL-B','Universidad Nacional Intercultural Fabiola Salazar Leguía de Bagua'],
  ['ua','UA','Universidad Autónoma del Perú'],
  ['unc','UNC','Universidad Nacional de Cajamarca'],
  ['unaaa','UNAAA','Universidad Nacional Autónoma de Alto Amazonas'],
  ['untels','UNTELS','Universidad Nacional Tecnológica de Lima Sur',['Villa El Salvador']],
  ['ujbm','UJBM','Universidad Jaime Bausate y Meza',['Bausate']],
  ['unjbg','UNJBG','Universidad Nacional Jorge Basadre Grohmann'],
  ['unsch','UNSCH','Universidad Nacional de San Cristóbal de Huamanga',['Huamanga']],
  ['unab','UNAB','Universidad Nacional de Barranca'],
  ['uniscjsa','UNISCJSA','Universidad Nacional Intercultural de la Selva Central Juan Santos Atahualpa'],
  ['usat','USAT','Universidad Católica Santo Toribio de Mogrovejo'],
  ['ulasalle','ULASALLE','Universidad La Salle',['La Salle Arequipa']],
  ['unj','UNJ','Universidad Nacional de Jaén',['Nacional de Jaén']],
  ['unam','UNAM','Universidad Nacional de Moquegua'],
  ['uac','UAC','Universidad Andina del Cusco'],
  ['uch','UCH','Universidad de Ciencias y Humanidades'],
  ['ucsp','UCSP','Universidad Católica San Pablo'],
  ['unajma','UNAJMA','Universidad Nacional José María Arguedas'],
  ['untrm','UNTRM','Universidad Nacional Toribio Rodríguez de Mendoza de Amazonas'],
  ['unah','UNAH','Universidad Nacional Autónoma de Huanta'],
  ['udep','UDEP','Universidad de Piura'],
  ['ucal','UCAL','Universidad de Ciencias y Artes de América Latina'],
  ['udea','UDEA','Universidad para el Desarrollo Andino'],
  ['upch','UPCH','Universidad Peruana Cayetano Heredia',['Cayetano','Cayetano Heredia']],
];
for(const [id,short,nombreCompleto,alias,mono] of UNIVERSIDADES_PERU){
  const name=nombreCompleto.replace(/^Universidad /,'U. ');
  TENANTS['pe'+id]??={name,nombreCompleto,short,conArticulo:'la '+name,...(alias?{alias}:{}),...(mono?{mono}:{}),registroBasico:true,pais:'pe',oculto:!!PAISES.pe.oculto};
}

// Salida para quien no encuentra su institución (de otro país, un CFT chico):
// sin esto el paso 2 del onboarding no dejaba seguir. Va siempre al final de la
// lista, también al buscar (tenantsVisibles). Sin malla ni programas: la
// carrera y los ramos se escriben a mano, como en cualquier registro básico.
// Mezcla instituciones, así que no se compara contra «su universidad» (Wrapped).
TENANTS.otra??={name:'Otra institución',nombreCompleto:'Otra institución',short:'Otra',conArticulo:'tu institución',sinArticulo:true,
  alias:['otra','no aparece','extranjera'],registroBasico:true,alFinal:true};
// La misma salida para un instituto peruano, con notas de 0 a 20.
TENANTS.peotra??={...TENANTS.otra,name:'Otra institución de Perú',pais:'pe',oculto:!!PAISES.pe.oculto};
