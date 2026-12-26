// ─── CARRERAS QUE SE PUEDEN DECLARAR ─────────────────────────────────────────
// Distinto de CARRERAS y CARRERAS_UC, que son las que tienen MALLA verificada y
// por eso se pueden cargar solas. Acá va la oferta completa de pregrado, para
// que cualquier estudiante pueda decir qué estudia aunque no tengamos su malla.
//
// POR QUÉ IMPORTA QUE ESTÉN TODAS. Sin esto, alguien de Derecho UC no tenía
// cómo declararse: elegía una carrera que no era la suya o se quedaba fuera. Y
// nosotros no teníamos manera de saber que hay cuarenta esperando esa malla,
// que es justo el dato que decide cuál construir después.
//
// `malla` aparece SOLO en las que ya tienen una cargada, y su valor es el
// código que usan MALLA / MALLA_UC. Las demás no llevan código: se declaran y
// el estudiante arma sus ramos a mano.
//
// DE DÓNDE SALEN. UC: admision.uc.cl/carreras (71 programas de pregrado).
// U. de Chile: admisionuchile.cl (75) más el Plan Común FCFM. Ninguna se escribió de memoria — un
// nombre inventado acá no falla, se queda en la base y después manda a
// construir la malla equivocada.
const CARRERAS_DECLARABLES={
  // Escuela de Ingeniería Civil UBB, campus Concepción: https://eic.ubiobio.cl/malla/
  ubio:[
    {n:'Ingeniería Civil (ingreso 2014–2025)',malla:'UBB-CIVIL-2014-2025',desdeIngreso:2014,hastaIngreso:2025,
      alias:['Malla 2023','Ingreso 2023']},
    {n:'Ingeniería Civil (ingreso desde 2026)',malla:'UBB-CIVIL-2026',desdeIngreso:2026,
      alias:['Malla 2026','Plan 3']},
  ],
  // Carreras y vías verificadas en las mallas oficiales UAI. Cada licenciatura
  // o vía distinta tiene su propia opción: no se unen planes incompatibles.
  // Los códigos existentes se conservan; solo se precisa su nombre visible.
  // Fuentes y límites de la ampliación de octubre: docs/mallas-uai.md.
  uai:[
    {n:'Ingeniería Aeroespacial',malla:'UAI-INGENIERIA-AEROESPACIAL'},
    {n:'Periodismo',malla:'UAI-PERIODISMO'},
    {n:'Comunicación Estratégica',malla:'UAI-COMUNICACION-ESTRATEGICA'},
    {n:'Ciencias del Comportamiento y Negocios',malla:'UAI-CIENCIAS-DEL-COMPORTAMIENTO-Y-NEGOCIOS'},
    {n:'Arquitectura + Ing. Civil Industrial',malla:'UAI-DOBLE-TITULO-ARQUITECTURA-INGENIERIA-CIVIL-INDUSTRIAL'},
    {n:'Psicología',malla:'UAI-PSICOLOGIA'},
    {n:'Derecho',malla:'UAI-DERECHO'},
    {n:'Doble Grado Derecho + Ingeniería Comercial',malla:'UAI-DOBLE-GRADO-DERECHO-E-INGENIERIA-COMERCIAL'},
    {n:'Doble Título Ingeniería Comercial + Sociología (Administración de Empresas)',malla:'UAI-DOBLE-TITULO-INGENIERIA-COMERCIAL-SOCIOLOGIA',hastaIngreso:2026},
    {n:'Doble Título Ingeniería Comercial + Sociología (Administración de Empresas) (plan 2027)',malla:'UAI-DOBLE-TITULO-INGENIERIA-COMERCIAL-SOCIOLOGIA-2027',desdeIngreso:2027,alias:['Doble Título Ingeniería Comercial + Sociología (Administración de Empresas)']},
    {n:'Doble Título Ingeniería Comercial + Sociología (Economía)',malla:'UAI-DOBLE-TITULO-INGENIERIA-COMERCIAL-SOCIOLOGIA-ECONOMIA',hastaIngreso:2026},
    {n:'Doble Título Ingeniería Comercial + Sociología (Economía) (plan 2027)',malla:'UAI-DOBLE-TITULO-INGENIERIA-COMERCIAL-SOCIOLOGIA-ECONOMIA-2027',desdeIngreso:2027,alias:['Doble Título Ingeniería Comercial + Sociología (Economía)']},
    {n:'Ingeniería Comercial (Economía)',malla:'UAI-INGENIERIA-COMERCIAL'},
    {n:'Ingeniería Comercial (Administración de Empresas)',malla:'UAI-INGENIERIA-COMERCIAL-ADMINISTRACION'},
    {n:'Bachillerato de Ingeniería Comercial',malla:'UAI-BACHILLERATO-DE-INGENIERIA-COMERCIAL'},
    {n:'International Management',malla:'UAI-INTERNATIONAL-MANAGEMENT'},
    {n:'Ingeniería en Negocios y Tecnología',malla:'UAI-INGENIERIA-EN-NEGOCIOS-Y-TECNOLOGIA'},
    {n:'Ingeniería en Diseño (vía Ingeniería Civil)',malla:'UAI-INGENIERIA-EN-DISENO'},
    {n:'Ingeniería en Diseño (vía Ingeniería Comercial)',malla:'UAI-INGENIERIA-EN-DISENO-VIA-COMERCIAL'},
    {n:'Ingeniería en Computer Science',malla:'UAI-INGENIERIA-EN-COMPUTER-SCIENCE'},
    {n:'Ingeniería Civil (Plan Común)',malla:'UAI-INGENIERIA-CIVIL-PLAN-COMUN',alias:['Ingreso a Ingeniería Civil']},
    {n:'Ingeniería Civil Industrial',malla:'UAI-INGENIERIA-CIVIL-INDUSTRIAL'},
    {n:'Ingeniería Civil Informática',malla:'UAI-INGENIERIA-CIVIL-INFORMATICA'},
    {n:'Ingeniería Civil en Bioingeniería',malla:'UAI-INGENIERIA-CIVIL-EN-BIOINGENIERIA'},
    {n:'Ingeniería Civil (Obras Civiles)',malla:'UAI-INGENIERIA-CIVIL-OBRAS-CIVILES'},
    {n:'Ingeniería Civil en Energía',malla:'UAI-INGENIERIA-CIVIL-EN-ENERGIA'},
    {n:'Ingeniería Civil Mecánica',malla:'UAI-INGENIERIA-CIVIL-MECANICA'},
    {n:'Ingeniería Civil en Minería',malla:'UAI-INGENIERIA-CIVIL-EN-MINERIA'},
    {n:'Bachillerato de Ingeniería Civil',malla:'UAI-BACHILLERATO-DE-INGENIERIA-CIVIL'}
  ],
  // Universidad Alberto Hurtado: una opción por ficha de carrera de pregrado de
  // admision.uahurtado.cl (portada y 50 fichas leídas el 25-12-2026), con el
  // nombre tal como sale en el <h1> de cada ficha. Quedan fuera las 14 que piden
  // un título técnico o profesional previo (continuidad de estudios, para TNS,
  // para profesionales y las 100% Online que exigen título). Todavía sin malla:
  // quien estudia una la elige y arma sus ramos a mano. Fuente: docs/mallas-uah.md.
  uah:[
    {n:'Administración Pública'},
    {n:'Antropología'},
    {n:'Geografía'},
    {n:'Periodismo'},
    {n:'Sociología'},
    {n:'Trabajo Social'},
    {n:'Arqueología'},
    {n:'Ciencia Política y Relaciones Internacionales'},
    {n:'Pedagogía en Biología y Ciencias Naturales'},
    {n:'Pedagogía en Educación Diferencial'},
    {n:'Educación Parvularia'},
    {n:'Pedagogía en Matemática'},
    {n:'Pedagogía en Educación Básica'},
    {n:'Pedagogía en Inglés'},
    {n:'Ingeniería Comercial'},
    {n:'Contador Público Auditor'},
    {n:'Gestión de Información, Bibliotecología y Archivística'},
    {n:'Licenciatura en Filosofía'},
    {n:'Licenciatura en Historia'},
    {n:'Licenciatura en Lengua y Literatura'},
    {n:'Licenciatura en Teoría e Historia del Arte'},
    {n:'Pedagogía en Artes Visuales'},
    {n:'Pedagogía en Filosofía'},
    {n:'Pedagogía en Historia y Ciencias Sociales'},
    {n:'Pedagogía en Lengua Castellana y Comunicación'},
    {n:'Pedagogía en Música'},
    {n:'Interpretación Superior en Música Antigua'},
    {n:'Interpretación Superior en Dirección Coral'},
    {n:'Interpretación Superior Mención Canto'},
    {n:'Bachillerato en Filosofía'},
    {n:'Bachillerato en Humanidades'},
    {n:'Ingeniería Civil Plan Común conducente a Ingeniería Civil en Informática e Ingeniería Civil Industrial'},
    {n:'Ingeniería Civil Industrial'},
    {n:'Ingeniería Civil en Informática'},
    {n:'Derecho'},
    {n:'Psicología'},
  ],
  // Las carreras y bachilleratos que la UAndes lista en admision.uandes.cl/carreras
  // (revisada el 2026-10-03), con los nombres tal como salen ahí. Quedó fuera
  // "Derecho e Historia": su enlace lleva a una página de respaldo, no a la de
  // admisión. Todas menos Arquitectura, que no publica malla, la tienen en
  // mallas-uandes.js.
  //
  // Los cuatro códigos `-UA` vienen de CARRERAS_UANDES, que era la lista
  // anterior, y hay cuentas que ya los tienen guardados en S.carrera y en el
  // origen de sus ramos. Se conservan —y sus mallas usan ese código— para que
  // esas personas sigan viendo su carrera marcada y reciban su malla. La quinta, "Ingeniería Civil" (ING-UA), no calza con
  // ninguna carrera oficial —la UAndes admite por especialidad— y no se ofrece
  // más; quien la tenga la sigue viendo por su nombre en Ajustes.
  uandes:[
    {n:'Administración de Servicios',malla:'UA-ADMINISTRACION-DE-SERVICIOS'},
    {n:'Arquitectura',malla:'UA-ARQUITECTURA',desdeIngreso:2027},
    {n:'Arquitectura · Mención Emprendimiento y Negocios',malla:'UA-ARQUITECTURA-NEGOCIOS',desdeIngreso:2027,soloAjustes:true},
    {n:'Arquitectura · Mención Diseño Urbano y Planificación',malla:'UA-ARQUITECTURA-URBANO',desdeIngreso:2027,soloAjustes:true},
    {n:'Ciencia Política',malla:'UA-CIENCIA-POLITICA'},
    {n:'Derecho',malla:'DER-UA'},
    {n:'Derecho y Filosofía',malla:'UA-DERECHO-Y-FILOSOFIA'},
    {n:'Educación de Párvulos con menciones',malla:'UA-EDUCACION-DE-PARVULOS'},
    {n:'Enfermería',malla:'UA-ENFERMERIA'},
    {n:'Filosofía',malla:'UA-FILOSOFIA'},
    {n:'Historia',malla:'UA-HISTORIA'},
    {n:'Ingeniería Civil Eléctrica',malla:'UA-INGENIERIA-CIVIL-ELECTRICA'},
    {n:'Ingeniería Civil en Ciencias de la Computación',malla:'UA-INGENIERIA-CIVIL-EN-CIENCIAS-DE-LA-COMPUTACION'},
    {n:'Ingeniería Civil en Obras Civiles',malla:'UA-INGENIERIA-CIVIL-EN-OBRAS-CIVILES',hastaIngreso:2026},
    {n:'Ingeniería Civil en Obras Civiles (plan 2027)',malla:'UA-INGENIERIA-CIVIL-EN-OBRAS-CIVILES-2027',desdeIngreso:2027,alias:['Ingeniería Civil en Obras Civiles']},
    {n:'Ingeniería Civil Industrial',malla:'UA-INGENIERIA-CIVIL-INDUSTRIAL',hastaIngreso:2026},
    {n:'Ingeniería Civil Industrial (plan 2027)',malla:'UA-INGENIERIA-CIVIL-INDUSTRIAL-2027',desdeIngreso:2027,alias:['Ingeniería Civil Industrial']},
    {n:'Ingeniería Civil Química',malla:'UA-INGENIERIA-CIVIL-QUIMICA'},
    {n:'Ingeniería Comercial',malla:'COM-UA'},
    {n:'International Business',malla:'UA-INTERNATIONAL-BUSINESS'},
    {n:'Kinesiología',malla:'UA-KINESIOLOGIA',hastaIngreso:2026},
    {n:'Kinesiología (plan 2027)',malla:'UA-KINESIOLOGIA-2027',desdeIngreso:2027,alias:['Kinesiología']},
    {n:'Marketing y Publicidad',malla:'UA-MARKETING-Y-PUBLICIDAD'},
    {n:'Medicina',malla:'MED-UA'},
    {n:'Obstetricia y Puericultura',malla:'UA-OBSTETRICIA-Y-PUERICULTURA'},
    {n:'Odontología',malla:'UA-ODONTOLOGIA'},
    {n:'Pedagogía Básica con menciones',malla:'UA-PEDAGOGIA-BASICA'},
    {n:'Pedagogía Básica Bilingüe Inglés Español',malla:'UA-PEDAGOGIA-BASICA-BILINGUE'},
    {n:'Periodismo y Comunicación Estratégica',malla:'UA-PERIODISMO-Y-COMUNICACION-ESTRATEGICA'},
    {n:'Psicología',malla:'PSI-UA'},
    {n:'Sociología',malla:'UA-SOCIOLOGIA'},
    {n:'Terapia Ocupacional',malla:'UA-TERAPIA-OCUPACIONAL'},
    {n:'Bachillerato de Derecho',malla:'UA-BACHILLERATO-DE-DERECHO'},
    {n:'Bachillerato de Enfermería',malla:'UA-BACHILLERATO-DE-ENFERMERIA'},
    {n:'Bachillerato de Ingeniería Civil',malla:'UA-BACHILLERATO-DE-INGENIERIA-CIVIL'},
    {n:'Bachillerato de Ingeniería Comercial',malla:'UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL'},
    {n:'Bachillerato de Medicina',malla:'UA-BACHILLERATO-DE-MEDICINA'},
    {n:'Bachillerato de Obstetricia y Puericultura',malla:'UA-BACHILLERATO-DE-OBSTETRICIA-Y-PUERICULTURA'},
    {n:'Bachillerato de Odontología',malla:'UA-BACHILLERATO-DE-ODONTOLOGIA'},
    {n:'Bachillerato de Psicología',malla:'UA-BACHILLERATO-DE-PSICOLOGIA'},
  ],
  // UDP: las 48 fichas de admision.udp.cl (carrera-sitemap.xml), con el
  // nombre de cada una (og:title), leídas el 2026-11-26. Las menciones de
  // Ingeniería Comercial, Ingeniería en Administración de Empresas y
  // Tecnología Médica tienen ficha propia y van como opciones distintas.
  // Las vespertinas (Campus Casco Histórico) llevan «(vespertino)» porque el
  // nombre oficial no lo dice y Contador Auditor existe en las dos jornadas.
  // Todas llevan malla (mallas-udp.js): Informática y Telecomunicaciones la de
  // su escuela, por plan; las demás la de su ficha de admisión 2026, sin siglas
  // ni créditos. Las menciones de una misma ficha comparten malla.
  udp:[
    // Administración y Economía
    {n:'Ingeniería Comercial mención Administración',malla:'UDP-INGENIERIA-COMERCIAL',semestres:10,alias:['Ingeniería Comercial','Comercial']},
    {n:'Ingeniería Comercial mención Economía',malla:'UDP-INGENIERIA-COMERCIAL',semestres:10,alias:['Ingeniería Comercial','Comercial']},
    {n:'Ingeniería Comercial mención Emprendimiento',malla:'UDP-INGENIERIA-COMERCIAL',semestres:10,alias:['Ingeniería Comercial','Comercial']},
    {n:'Contador Auditor – Contador Público',malla:'UDP-CONTADOR-AUDITOR-CONTADOR-PUBLICO',alias:['Contador Auditor','Auditoría']},
    {n:'Ingeniería en Control de Gestión',malla:'UDP-INGENIERIA-EN-CONTROL-DE-GESTION',alias:['Control de Gestión']},
    {n:'Administración Pública',malla:'UDP-ADMINISTRACION-PUBLICA'},
    {n:'Bachillerato en Administración y Economía',malla:'UDP-BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA',semestres:4,alias:['Bachillerato']},
    // Arquitectura, Arte y Diseño
    {n:'Arquitectura',malla:'UDP-ARQUITECTURA'},
    {n:'Artes Visuales',malla:'UDP-ARTES-VISUALES',alias:['Arte']},
    {n:'Diseño',malla:'UDP-DISENO'},
    // Ciencias Sociales e Historia
    {n:'Antropología',malla:'UDP-ANTROPOLOGIA'},
    {n:'Ciencia Política',malla:'UDP-CIENCIA-POLITICA'},
    {n:'Sociología',malla:'UDP-SOCIOLOGIA'},
    {n:'Licenciatura en Historia',malla:'UDP-LICENCIATURA-EN-HISTORIA',alias:['Historia']},
    {n:'Bachillerato en Ciencias Sociales y Humanidades',malla:'UDP-BACHILLERATO-EN-CIENCIAS-SOCIALES-Y-HUMANIDADES',semestres:4,alias:['Bachillerato']},
    // Comunicación y Letras
    {n:'Periodismo',malla:'UDP-PERIODISMO'},
    {n:'Publicidad',malla:'UDP-PUBLICIDAD'},
    {n:'Cine y Realización Audiovisual',malla:'UDP-CINE-Y-REALIZACION-AUDIOVISUAL',alias:['Cine']},
    {n:'Cine de Animación',malla:'UDP-CINE-DE-ANIMACION',alias:['Cine','Animación']},
    {n:'Literatura Creativa',malla:'UDP-LITERATURA-CREATIVA',alias:['Literatura']},
    // Derecho
    {n:'Derecho',malla:'UDP-DERECHO'},
    // Educación
    {n:'Pedagogía en Educación Parvularia',malla:'UDP-PEDAGOGIA-EN-EDUCACION-PARVULARIA',alias:['Pedagogía','Educación Parvularia']},
    {n:'Pedagogía en Educación General Básica',malla:'UDP-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA',alias:['Pedagogía','Educación Básica']},
    {n:'Pedagogía en Educación Diferencial con mención en Desarrollo Cognitivo',malla:'UDP-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL-CON-MENCION-EN-DESARROLLO-COGNITIVO',alias:['Pedagogía','Educación Diferencial']},
    {n:'Pedagogía en Inglés',malla:'UDP-PEDAGOGIA-EN-INGLES',alias:['Pedagogía','Inglés']},
    {n:'Pedagogía Media en Matemática',malla:'UDP-PEDAGOGIA-MEDIA-EN-MATEMATICA',semestres:2,alias:['Pedagogía']},
    {n:'Pedagogía Media en Historia y Ciencias Sociales',malla:'UDP-PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES',semestres:2,alias:['Pedagogía']},
    {n:'Pedagogía Media en Lengua Castellana y Comunicación',malla:'UDP-PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION',semestres:2,alias:['Pedagogía','Lenguaje']},
    // Ingeniería y Ciencias
    {n:'Ingeniería Civil Plan Común',malla:'UDP-INGENIERIA-CIVIL-PLAN-COMUN',semestres:2,alias:['Plan Común','Ingeniería','Ingeniería Civil']},
    {n:'Ingeniería Civil Industrial',malla:'UDP-INGENIERIA-CIVIL-INDUSTRIAL',alias:['Industrial']},
    // Dos planes con estudiantes, cada uno con su malla (mallas-udp.js). Quien
    // la declaró antes de que hubiera malla guardó solo el nombre: sus ramos y
    // notas no cambian, y en Ajustes elige su plan si quiere la sugerencia.
    {n:'Ingeniería Civil en Informática y Telecomunicaciones (malla 2026)',malla:'UDP-EIT-2026',alias:['Informática','EIT']},
    {n:'Ingeniería Civil en Informática y Telecomunicaciones (malla 2020)',malla:'UDP-EIT-2020',alias:['Informática','EIT']},
    {n:'Ingeniería Civil en Obras Civiles',malla:'UDP-INGENIERIA-CIVIL-EN-OBRAS-CIVILES',alias:['Obras Civiles']},
    {n:'Ingeniería Civil en Ciencia de Datos e Inteligencia Artificial',malla:'UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL',alias:['Ciencia de Datos','Inteligencia Artificial']},
    // Medicina, Psicología, Salud y Odontología
    {n:'Medicina',malla:'UDP-MEDICINA'},
    {n:'Psicología',malla:'UDP-PSICOLOGIA'},
    {n:'Enfermería',malla:'UDP-ENFERMERIA'},
    {n:'Kinesiología',malla:'UDP-KINESIOLOGIA'},
    {n:'Obstetricia y Neonatología',malla:'UDP-OBSTETRICIA-Y-NEONATOLOGIA',alias:['Obstetricia']},
    {n:'Odontología',malla:'UDP-ODONTOLOGIA',alias:['Dental']},
    {n:'Tecnología Médica mención Bioanálisis Clínico y Medicina Transfusional',malla:'UDP-TECNOLOGIA-MEDICA',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Imagenología y Física Médica',malla:'UDP-TECNOLOGIA-MEDICA',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención en Oftalmología y Optometría',malla:'UDP-TECNOLOGIA-MEDICA',semestres:10,alias:['Tecnología Médica']},
    // Vespertinas
    {n:'Contador Auditor (vespertino)',malla:'UDP-CONTADOR-AUDITOR-VESPERTINO',alias:['Auditoría']},
    {n:'Ingeniería en Administración de Empresas mención Gestión de Marketing (vespertino)',malla:'UDP-ING-ADMINISTRACION-EMPRESAS',semestres:8,alias:['Administración de Empresas']},
    {n:'Ingeniería en Administración de Empresas mención Gestión Empresarial (vespertino)',malla:'UDP-ING-ADMINISTRACION-EMPRESAS',semestres:8,alias:['Administración de Empresas']},
    {n:'Ingeniería en Administración de Empresas mención Gestión en Finanzas (vespertino)',malla:'UDP-ING-ADMINISTRACION-EMPRESAS',semestres:8,alias:['Administración de Empresas']},
    {n:'Ingeniería en Industria y Logística (vespertino)',malla:'UDP-INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA',alias:['Logística']},
    {n:'Ingeniería en Informática y Gestión (vespertino)',malla:'UDP-INGENIERIA-EN-INFORMATICA-Y-GESTION',alias:['Informática']},
  ],
  // Universidad de Talca: las 40 carreras de admision.utalca.cl/carreras-pregrado/
  // y las 4 técnicas de /carreras-tecnicas/ (cada una con ficha propia), leídas
  // el 25-12-2026, con el nombre tal como sale ahí. Las que se dictan en Campus
  // Lircay y Curicó comparten una sola ficha, así que van una vez y sin sede en
  // el nombre. Fuera: las carreras para profesionales. Todavía sin malla: quien
  // estudia una la elige y arma sus ramos a mano. Fuente: docs/mallas-utal.md.
  utal:[
    {n:'Administración Pública'},
    {n:'Agronomía'},
    {n:'Arquitectura'},
    {n:'Auditoría e Ingeniería en Control de Gestión'},
    {n:'Bioquímica'},
    {n:'Contador Público y Auditor'},
    {n:'Derecho'},
    {n:'Diseño'},
    {n:'Enfermería'},
    {n:'Fonoaudiología'},
    {n:'Ingeniería Civil en Bioinformática'},
    {n:'Ingeniería Civil de Minas'},
    {n:'Ingeniería Civil Eléctrica'},
    {n:'Ingeniería Civil en Computación'},
    {n:'Ingeniería Civil en Obras Civiles'},
    {n:'Ingeniería Civil en Sistemas Inteligentes y Videojuegos'},
    {n:'Ingeniería Civil Industrial'},
    {n:'Ingeniería Civil Mecánica'},
    {n:'Ingeniería Civil Mecatrónica'},
    {n:'Ingeniería Civil Plan Común'},
    {n:'Ingeniería Comercial'},
    {n:'Ingeniería en Informática Empresarial'},
    {n:'Interpretación y Formación Musical'},
    {n:'Kinesiología'},
    {n:'Medicina'},
    {n:'Nutrición y Dietética'},
    {n:'Obstetricia y Puericultura'},
    {n:'Odontología'},
    {n:'Pedagogía en Educación General Básica con mención en Alemán'},
    {n:'Pedagogía en Educación General Básica, mención Inglés'},
    {n:'Pedagogía en Educación Media en Alemán'},
    {n:'Pedagogía en Educación Media en Biología y Química'},
    {n:'Pedagogía en Educación Media en Inglés'},
    {n:'Pedagogía en Educación Media en Matemática y Física'},
    {n:'Pedagogía en Educación Parvularia con mención en Alemán'},
    {n:'Pedagogía en Educación Parvularia mención en Inglés'},
    {n:'Psicología'},
    {n:'Química y Farmacia'},
    {n:'Tecnología Médica'},
    {n:'Terapia Ocupacional'},
    {n:'Técnico Superior en Administración'},
    {n:'Técnico Superior en Turismo Enológico'},
    {n:'Técnico Superior en Vinificación y Enología'},
    {n:'Técnico Superior en Viticultura'},
  ],
  // UNAB: las 60 carreras diurnas del sitemap de admision.unab.cl
  // (carrera-sitemap.xml, 2026-11-26), con el nombre de su ficha, leídas el
  // 26 y el 27 de noviembre (docs/mallas-unab.md). Se dictan en Santiago,
  // Viña del Mar y/o Concepción con el mismo nombre: una opción por carrera,
  // no por sede.
  // Fuera: vespertino, Advance y online, que tienen otra oferta y calendario.
  // Llevan malla (mallas-unab.js, de la ficha y su PDF, 2026-12-22), Tecnología
  // Médica y Marina Mercante una por mención; las
  // del International College y Licenciatura en Historia no la publican.
  unab:[
    {n:'Administración en Ecoturismo',malla:'UNAB-ADMINISTRACION-EN-ECOTURISMO',alias:['Ecoturismo']},
    {n:'Arquitectura',malla:'UNAB-ARQUITECTURA'},
    {n:'Artes Visuales',malla:'UNAB-ARTES-VISUALES',alias:['Arte']},
    {n:'Bachillerato en Ciencias de la Salud',malla:'UNAB-BACHILLERATO-EN-CIENCIAS-DE-LA-SALUD',semestres:4,alias:['Bachillerato']},
    {n:'Biología',malla:'UNAB-BIOLOGIA'},
    {n:'Biología Marina',malla:'UNAB-BIOLOGIA-MARINA'},
    {n:'Bioquímica',malla:'UNAB-BIOQUIMICA'},
    {n:'Computer Science Engineering'},
    {n:'Contador Auditor',malla:'UNAB-CONTADOR-AUDITOR',alias:['Auditoría']},
    {n:'Derecho',malla:'UNAB-DERECHO'},
    {n:'Diseño de Juegos Digitales',malla:'UNAB-DISENO-DE-JUEGOS-DIGITALES',alias:['Diseño','Videojuegos']},
    {n:'Diseño de Vestuario y Textil',malla:'UNAB-DISENO-DE-VESTUARIO-Y-TEXTIL',alias:['Diseño']},
    {n:'Diseño Gráfico',malla:'UNAB-DISENO-GRAFICO',alias:['Diseño']},
    {n:'Educación Parvularia',malla:'UNAB-EDUCACION-PARVULARIA',alias:['Pedagogía','Parvularia']},
    {n:'Enfermería',malla:'UNAB-ENFERMERIA'},
    {n:'Engineering and Technology Management'},
    {n:'Entrenador Deportivo',malla:'UNAB-ENTRENADOR-DEPORTIVO'},
    {n:'Fonoaudiología',malla:'UNAB-FONOAUDIOLOGIA'},
    {n:'Geología',malla:'UNAB-GEOLOGIA'},
    {n:'Global Management'},
    {n:'Ingeniería Ambiental',malla:'UNAB-INGENIERIA-AMBIENTAL'},
    {n:'Ingeniería Civil',malla:'UNAB-INGENIERIA-CIVIL',alias:['Obras Civiles']},
    {n:'Ingeniería Civil Biomédica',malla:'UNAB-INGENIERIA-CIVIL-BIOMEDICA'},
    {n:'Ingeniería Civil Eléctrica',malla:'UNAB-INGENIERIA-CIVIL-ELECTRICA'},
    {n:'Ingeniería Civil en Minas',malla:'UNAB-INGENIERIA-CIVIL-EN-MINAS',alias:['Minería']},
    {n:'Ingeniería Civil Industrial',malla:'UNAB-INGENIERIA-CIVIL-INDUSTRIAL',alias:['Industrial']},
    {n:'Ingeniería Civil Informática',malla:'UNAB-INGENIERIA-CIVIL-INFORMATICA',alias:['Informática']},
    {n:'Ingeniería Comercial',malla:'UNAB-INGENIERIA-COMERCIAL',alias:['Comercial']},
    {n:'Ingeniería en Administración de Empresas',malla:'UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS',hastaIngreso:2026,alias:['Administración de Empresas']},
    {n:'Ingeniería en Administración de Empresas (plan 2027)',malla:'UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS-2027',desdeIngreso:2027,alias:['Administración de Empresas']},
    {n:'Ingeniería en Administración Hotelera Internacional',malla:'UNAB-INGENIERIA-EN-ADMINISTRACION-HOTELERA-INTERNACIONAL',alias:['Hotelería']},
    {n:'Ingeniería en Automatización y Robótica',malla:'UNAB-INGENIERIA-EN-AUTOMATIZACION-Y-ROBOTICA',alias:['Robótica']},
    {n:'Ingeniería en Biotecnología',malla:'UNAB-INGENIERIA-EN-BIOTECNOLOGIA',alias:['Biotecnología']},
    {n:'Ingeniería en Computación e Informática',malla:'UNAB-INGENIERIA-EN-COMPUTACION-E-INFORMATICA',alias:['Computación','Informática']},
    {n:'Ingeniería en Construcción',malla:'UNAB-INGENIERIA-EN-CONSTRUCCION',alias:['Construcción']},
    {n:'Ingeniería en Marina Mercante mención Cubierta',malla:'UNAB-INGENIERIA-EN-MARINA-MERCANTE-CUBIERTA',alias:['Marina Mercante']},
    {n:'Ingeniería en Marina Mercante mención Máquina',malla:'UNAB-INGENIERIA-EN-MARINA-MERCANTE',alias:['Marina Mercante']},
    {n:'Ingeniería en Negocios Internacionales',malla:'UNAB-INGENIERIA-EN-NEGOCIOS-INTERNACIONALES',alias:['Negocios Internacionales']},
    {n:'Ingeniería en Turismo y Hotelería',malla:'UNAB-INGENIERIA-EN-TURISMO-Y-HOTELERIA',alias:['Turismo','Hotelería']},
    {n:'Ingeniería Física',malla:'UNAB-INGENIERIA-FISICA'},
    {n:'Ingeniería Industrial',malla:'UNAB-INGENIERIA-INDUSTRIAL'},
    {n:'International Business'},
    {n:'Kinesiología',malla:'UNAB-KINESIOLOGIA'},
    {n:'Licenciatura en Astronomía',malla:'UNAB-LICENCIATURA-EN-ASTRONOMIA',alias:['Astronomía']},
    {n:'Licenciatura en Física',malla:'UNAB-LICENCIATURA-EN-FISICA',alias:['Física']},
    {n:'Licenciatura en Historia',alias:['Historia']},
    {n:'Medicina',malla:'UNAB-MEDICINA'},
    {n:'Medicina Veterinaria',malla:'UNAB-MEDICINA-VETERINARIA',alias:['Veterinaria']},
    {n:'Nutrición y Dietética',malla:'UNAB-NUTRICION-Y-DIETETICA',semestres:10,alias:['Nutrición']},
    {n:'Obstetricia',malla:'UNAB-OBSTETRICIA',semestres:10},
    {n:'Odontología',malla:'UNAB-ODONTOLOGIA',semestres:12,alias:['Dental']},
    {n:'Pedagogía en Educación Física',malla:'UNAB-PEDAGOGIA-EN-EDUCACION-FISICA',alias:['Pedagogía']},
    {n:'Pedagogía en Inglés para la Enseñanza Básica y Media',malla:'UNAB-PEDAGOGIA-EN-INGLES-PARA-LA-ENSENANZA-BASICA-Y-MEDIA',alias:['Pedagogía','Inglés']},
    {n:'Periodismo',malla:'UNAB-PERIODISMO'},
    {n:'Psicología',malla:'UNAB-PSICOLOGIA'},
    {n:'Psicopedagogía',malla:'UNAB-PSICOPEDAGOGIA'},
    {n:'Publicidad',malla:'UNAB-PUBLICIDAD'},
    {n:'Química y Farmacia',malla:'UNAB-QUIMICA-Y-FARMACIA',alias:['Farmacia']},
    {n:'Sociología',malla:'UNAB-SOCIOLOGIA'},
    {n:'Tecnología Médica mención Bioanálisis Clínico, Inmunohematología y Medicina Transfusional',malla:'UNAB-TECNOLOGIA-MEDICA-BIOANALISIS',alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Imagenología y Física Médica',malla:'UNAB-TECNOLOGIA-MEDICA-IMAGENOLOGIA',alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Morfofisiopatología y Citodiagnóstico',malla:'UNAB-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA',alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Oftalmología y Optometría',malla:'UNAB-TECNOLOGIA-MEDICA-OFTALMOLOGIA',alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Otorrinolaringología',malla:'UNAB-TECNOLOGIA-MEDICA',alias:['Tecnología Médica']},
    {n:'Terapia Ocupacional',malla:'UNAB-TERAPIA-OCUPACIONAL',semestres:10},
    {n:'Trabajo Social',malla:'UNAB-TRABAJO-SOCIAL'},
  ],
  // La oferta de pregrado que la USACH lista en admision.usach.cl/
  // busca-tu-carreras (revisada el 2026-12-13), con los nombres de la ficha.
  // El Plan Común de Informática y las dos menciones de Comercial se declaran
  // por la carrera a la que llevan. 48 llevan malla (mallas-usach.js, del PDF
  // «Descargar Malla»); las que no, y por qué, en docs/mallas-usach.md.
  // `semestres` es la duración oficial cuando no es la de 10–11 que el
  // onboarding supone (técnicos, ejecuciones, carreras de 9 semestres,
  // Astrofísica e Ingeniería Física).
  usach:[
    {n:'Administración Pública',malla:'USACH-ADMINISTRACION-PUBLICA'},
    {n:'Análisis y Gestión de Procesos Productivos'},
    {n:'Analista en Computación Científica',malla:'USACH-ANALISTA-EN-COMPUTACION-CIENTIFICA'},
    {n:'Arquitectura',malla:'USACH-ARQUITECTURA'},
    {n:'Astrofísica con Mención en Ciencia de Datos',malla:'USACH-ASTROFISICA-CON-MENCION-EN-CIENCIA-DE-DATOS',semestres:8},
    {n:'Bachillerato en Ciencias y Humanidades',alias:['Bachillerato']},
    {n:'Bioquímica',malla:'USACH-BIOQUIMICA'},
    {n:'Contador Público y Auditor (Diurno)',malla:'USACH-CONTADOR-PUBLICO-Y-AUDITOR-DIURNO',alias:['Auditoría','Contador']},
    {n:'Contador Público y Auditor (Vespertino)',alias:['Auditoría','Contador']},
    {n:'Derecho',malla:'USACH-DERECHO'},
    {n:'Diseño en Comunicación Visual',malla:'USACH-DISENO-EN-COMUNICACION-VISUAL',semestres:9},
    {n:'Diseño Industrial'},
    {n:'Enfermería',malla:'USACH-ENFERMERIA'},
    {n:'Gestión de Personas',malla:'USACH-GESTION-DE-PERSONAS',semestres:9},
    {n:'Ingeniería Civil Biomédica',malla:'USACH-INGENIERIA-CIVIL-BIOMEDICA'},
    {n:'Ingeniería Civil en Ambiente',malla:'USACH-INGENIERIA-CIVIL-EN-AMBIENTE'},
    {n:'Ingeniería Civil en Biotecnología',malla:'USACH-INGENIERIA-CIVIL-EN-BIOTECNOLOGIA'},
    {n:'Ingeniería Civil en Electricidad',malla:'USACH-INGENIERIA-CIVIL-EN-ELECTRICIDAD'},
    {n:'Ingeniería Civil en Geomensura y Geomática',malla:'USACH-INGENIERIA-CIVIL-EN-GEOMENSURA-Y-GEOMATICA'},
    {n:'Ingeniería Civil Industrial',malla:'USACH-INGENIERIA-CIVIL-INDUSTRIAL'},
    {n:'Ingeniería Civil en Informática y Computación',alias:['Informática','Plan Común']},
    {n:'Ingeniería Civil en Informática y Ciberseguridad',alias:['Informática','Plan Común']},
    {n:'Ingeniería Civil en Informática e Inteligencia Artificial',alias:['Informática','Plan Común']},
    {n:'Ingeniería Civil en Mecánica',malla:'USACH-INGENIERIA-CIVIL-EN-MECANICA'},
    {n:'Ingeniería Civil en Metalurgia',malla:'USACH-INGENIERIA-CIVIL-EN-METALURGIA'},
    {n:'Ingeniería Civil en Minas',malla:'USACH-INGENIERIA-CIVIL-EN-MINAS'},
    {n:'Ingeniería Civil en Obras Civiles',malla:'USACH-INGENIERIA-CIVIL-EN-OBRAS-CIVILES'},
    {n:'Ingeniería Civil en Química',malla:'USACH-INGENIERIA-CIVIL-EN-QUIMICA'},
    {n:'Ingeniería Civil en Telemática',malla:'USACH-INGENIERIA-CIVIL-EN-TELEMATICA'},
    {n:'Ingeniería Civil en Territorio y Medioambiente',malla:'USACH-INGENIERIA-CIVIL-EN-TERRITORIO-Y-MEDIOAMBIENTE'},
    {n:'Ingeniería Civil Mecatrónica',malla:'USACH-INGENIERIA-CIVIL-MECATRONICA'},
    {n:'Ingeniería Comercial en Administración de Empresas',alias:['Comercial']},
    {n:'Ingeniería Comercial en Economía',alias:['Comercial']},
    {n:'Ingeniería de Alimentos',malla:'USACH-INGENIERIA-DE-ALIMENTOS'},
    {n:'Ingeniería de Ejecución en Climatización',malla:'USACH-INGENIERIA-DE-EJECUCION-EN-CLIMATIZACION',semestres:8},
    {n:'Ingeniería de Ejecución en Computación e Informática',malla:'USACH-INGENIERIA-DE-EJECUCION-EN-COMPUTACION-E-INFORMATICA',semestres:8},
    {n:'Ingeniería de Ejecución en Electricidad',malla:'USACH-INGENIERIA-DE-EJECUCION-EN-ELECTRICIDAD',semestres:8},
    {n:'Ingeniería de Ejecución Industrial',malla:'USACH-INGENIERIA-DE-EJECUCION-INDUSTRIAL',semestres:8},
    {n:'Ingeniería de Ejecución en Mecánica',malla:'USACH-INGENIERIA-DE-EJECUCION-EN-MECANICA',semestres:8},
    {n:'Ingeniería de Ejecución en Metalurgia'},
    {n:'Ingeniería de Ejecución en Minas',malla:'USACH-INGENIERIA-DE-EJECUCION-EN-MINAS',semestres:8},
    {n:'Ingeniería de Ejecución en Química',malla:'USACH-INGENIERIA-DE-EJECUCION-EN-QUIMICA',semestres:8},
    {n:'Ingeniería en Agronegocios'},
    {n:'Ingeniería Estadística',malla:'USACH-INGENIERIA-ESTADISTICA'},
    {n:'Ingeniería Física',malla:'USACH-INGENIERIA-FISICA',semestres:12},
    {n:'Ingeniería Matemática',malla:'USACH-INGENIERIA-MATEMATICA'},
    {n:'Kinesiología',malla:'USACH-KINESIOLOGIA'},
    {n:'Licenciatura en Ciencias de la Actividad Física / Entrenador Deportivo',malla:'USACH-LCAF-ENTRENADOR-DEPORTIVO',alias:['Entrenador']},
    {n:'Licenciatura en Ciencias de la Actividad Física / Terapeuta en Actividad Física y Salud',malla:'USACH-LCAF-TERAPEUTA-AF-Y-SALUD',alias:['TAFS']},
    {n:'Licenciatura en Estudios Internacionales',malla:'USACH-LICENCIATURA-EN-ESTUDIOS-INTERNACIONALES'},
    {n:'Licenciatura en Historia',malla:'USACH-LICENCIATURA-EN-HISTORIA',semestres:8},
    {n:'Licenciatura en Lingüística Aplicada a la Traducción Inglés-Japonés e Inglés-Portugués'},
    {n:'Medicina',malla:'USACH-MEDICINA',semestres:14},
    {n:'Obstetricia y Puericultura',malla:'USACH-OBSTETRICIA-Y-PUERICULTURA',alias:['Matronería']},
    {n:'Pedagogía en Castellano',malla:'USACH-PEDAGOGIA-EN-CASTELLANO'},
    {n:'Pedagogía en Educación Física',malla:'USACH-PEDAGOGIA-EN-EDUCACION-FISICA'},
    {n:'Pedagogía en Educación General Básica',malla:'USACH-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA'},
    {n:'Pedagogía en Filosofía',malla:'USACH-PEDAGOGIA-EN-FILOSOFIA'},
    {n:'Pedagogía en Física y Matemática'},
    {n:'Pedagogía en Historia y Ciencias Sociales',malla:'USACH-PEDAGOGIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES'},
    {n:'Pedagogía en Inglés',malla:'USACH-PEDAGOGIA-EN-INGLES'},
    {n:'Pedagogía en Matemática y Computación',malla:'USACH-PEDAGOGIA-EN-MATEMATICA-Y-COMPUTACION'},
    {n:'Pedagogía en Química y Biología'},
    {n:'Periodismo',malla:'USACH-PERIODISMO'},
    {n:'Psicología',malla:'USACH-PSICOLOGIA'},
    {n:'Publicidad',malla:'USACH-PUBLICIDAD',semestres:9},
    {n:'Química',malla:'USACH-QUIMICA'},
    {n:'Química y Farmacia',malla:'USACH-QUIMICA-Y-FARMACIA'},
    {n:'Técnico Universitario en Análisis Químico y Físico',malla:'USACH-TECNICO-UNIVERSITARIO-EN-ANALISIS-QUIMICO-Y-FISICO',semestres:6},
    {n:'Tecnología en Alimentos'},
    {n:'Tecnología en Automatización Industrial'},
    {n:'Tecnología en Construcciones'},
    {n:'Tecnología en Mantenimiento Industrial'},
    {n:'Tecnología en Telecomunicaciones'},
    {n:'Terapia Ocupacional',malla:'USACH-TERAPIA-OCUPACIONAL',semestres:10},
  ],
  // USM: la oferta de pregrado diurna y vespertina que lista
  // usm.cl/admision/carreras (y /carreras-vespertinas), revisada el 2026-12-14,
  // con el nombre de cada ficha. Las civiles, Comercial, Arquitectura y Diseño
  // de Productos se rediseñaron (planes 2025 y 2026, según la Dirección de
  // Estudios): el plan nuevo sale del PDF 2026 de la ficha y el antiguo de su
  // tabla «Plan de Estudios», separados por año de ingreso como Contador
  // Auditor en la FEN. Arquitectura y Civil antiguas, de su departamento. Sin malla:
  // los planes antiguos sin fuente y las dos vespertinas por
  // trimestres. Detalle en docs/mallas-usm.md. `semestres` es la duración
  // cuando es menor a 10 (técnicos, ejecuciones, ingenierías de 8).
  usm:[
    {n:'Arquitectura',malla:'USM-ARQUITECTURA',semestres:11,hastaIngreso:2025},
    {n:'Arquitectura (plan 2026)',malla:'USM-ARQUITECTURA-2026',desdeIngreso:2026},
    {n:'Construcción Civil',malla:'USM-CONSTRUCCION-CIVIL'},
    {n:'Ingeniería Civil',malla:'USM-INGENIERIA-CIVIL',hastaIngreso:2025,alias:['Obras Civiles']},
    {n:'Ingeniería Civil (plan 2026)',malla:'USM-INGENIERIA-CIVIL-2026',desdeIngreso:2026,alias:['Obras Civiles']},
    {n:'Ingeniería Civil Ambiental',malla:'USM-INGENIERIA-CIVIL-AMBIENTAL',hastaIngreso:2024},
    {n:'Ingeniería Civil Ambiental (plan 2025)',malla:'USM-INGENIERIA-CIVIL-AMBIENTAL-2025',desdeIngreso:2025},
    {n:'Ingeniería Civil de Minas',malla:'USM-INGENIERIA-CIVIL-DE-MINAS',hastaIngreso:2024},
    {n:'Ingeniería Civil de Minas (plan 2025)',malla:'USM-INGENIERIA-CIVIL-DE-MINAS-2025',desdeIngreso:2025},
    {n:'Ingeniería Civil Eléctrica',malla:'USM-INGENIERIA-CIVIL-ELECTRICA',hastaIngreso:2024,alias:['Eléctrica']},
    {n:'Ingeniería Civil Eléctrica (plan 2025)',malla:'USM-INGENIERIA-CIVIL-ELECTRICA-2025',desdeIngreso:2025,alias:['Eléctrica']},
    {n:'Ingeniería Civil Electrónica',malla:'USM-INGENIERIA-CIVIL-ELECTRONICA',hastaIngreso:2024,alias:['Electrónica']},
    {n:'Ingeniería Civil Electrónica (plan 2025)',malla:'USM-INGENIERIA-CIVIL-ELECTRONICA-2025',desdeIngreso:2025,alias:['Electrónica']},
    {n:'Ingeniería Civil en Biotecnología',malla:'USM-INGENIERIA-CIVIL-EN-BIOTECNOLOGIA'},
    {n:'Ingeniería Civil Física',malla:'USM-INGENIERIA-CIVIL-FISICA',hastaIngreso:2024},
    {n:'Ingeniería Civil Física (plan 2025)',malla:'USM-INGENIERIA-CIVIL-FISICA-2025',desdeIngreso:2025},
    {n:'Ingeniería Civil Industrial',malla:'USM-INGENIERIA-CIVIL-INDUSTRIAL',hastaIngreso:2024,alias:['Industrial']},
    {n:'Ingeniería Civil Industrial (plan 2025)',malla:'USM-INGENIERIA-CIVIL-INDUSTRIAL-2025',desdeIngreso:2025,alias:['Industrial']},
    {n:'Ingeniería Civil Industrial Vespertina (ICIPEV)',alias:['Vespertino']},
    {n:'Ingeniería Civil Informática',malla:'USM-INGENIERIA-CIVIL-INFORMATICA',hastaIngreso:2024,alias:['ICI','Informática']},
    {n:'Ingeniería Civil Informática (plan 2025)',malla:'USM-INGENIERIA-CIVIL-INFORMATICA-2025',desdeIngreso:2025,alias:['ICI','Informática']},
    {n:'Ingeniería Civil Matemática',malla:'USM-INGENIERIA-CIVIL-MATEMATICA',hastaIngreso:2024,alias:['Matemática']},
    {n:'Ingeniería Civil Matemática (plan 2025)',malla:'USM-INGENIERIA-CIVIL-MATEMATICA-2025',desdeIngreso:2025,alias:['Matemática']},
    {n:'Ingeniería Civil Mecánica',hastaIngreso:2025,alias:['Mecánica']},
    {n:'Ingeniería Civil Mecánica (plan 2026)',malla:'USM-INGENIERIA-CIVIL-MECANICA-2026',desdeIngreso:2026,alias:['Mecánica']},
    {n:'Ingeniería Civil Metalúrgica',malla:'USM-INGENIERIA-CIVIL-METALURGICA',hastaIngreso:2024},
    {n:'Ingeniería Civil Metalúrgica (plan 2025)',malla:'USM-INGENIERIA-CIVIL-METALURGICA-2025',desdeIngreso:2025},
    {n:'Ingeniería Civil Plan Común',hastaIngreso:2024,alias:['Plan Común','Ingeniería Civil']},
    {n:'Ingeniería Civil Plan Común (plan 2025)',malla:'USM-INGENIERIA-CIVIL-PLAN-COMUN-2025',semestres:4,desdeIngreso:2025,alias:['Plan Común','Ingeniería Civil']},
    {n:'Ingeniería Civil Química',malla:'USM-INGENIERIA-CIVIL-QUIMICA',hastaIngreso:2024,alias:['Química']},
    {n:'Ingeniería Civil Química (plan 2025)',malla:'USM-INGENIERIA-CIVIL-QUIMICA-2025',desdeIngreso:2025,alias:['Química']},
    {n:'Ingeniería Civil Telemática',malla:'USM-INGENIERIA-CIVIL-TELEMATICA',hastaIngreso:2024,alias:['Telemática']},
    {n:'Ingeniería Civil Telemática (plan 2025)',malla:'USM-INGENIERIA-CIVIL-TELEMATICA-2025',desdeIngreso:2025,alias:['Telemática']},
    {n:'Ingeniería Comercial',hastaIngreso:2024,alias:['Comercial']},
    {n:'Ingeniería Comercial (plan 2025)',malla:'USM-INGENIERIA-COMERCIAL-2025',desdeIngreso:2025,alias:['Comercial']},
    {n:'Ingeniería Comercial Vespertina (ICV)',alias:['Vespertino']},
    {n:'Ingeniería de Ejecución en Control e Instrumentación Industrial',malla:'USM-INGENIERIA-DE-EJECUCION-EN-CONTROL-E-INSTRUMENTACION-INDUSTRIAL',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería de Ejecución en Gestión de la Calidad',malla:'USM-INGENIERIA-DE-EJECUCION-EN-GESTION-DE-LA-CALIDAD',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería de Ejecución en Gestión Industrial',malla:'USM-INGENIERIA-DE-EJECUCION-EN-GESTION-INDUSTRIAL',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería de Ejecución en Química Mención Control',malla:'USM-INGENIERIA-DE-EJECUCION-EN-QUIMICA-MENCION-CONTROL',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería de Ejecución en Software',malla:'USM-INGENIERIA-DE-EJECUCION-EN-SOFTWARE',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería en Aviación Comercial',malla:'USM-INGENIERIA-EN-AVIACION-COMERCIAL'},
    {n:'Ingeniería en Biotecnología',malla:'USM-INGENIERIA-EN-BIOTECNOLOGIA',semestres:8},
    {n:'Ingeniería en Construcción, con Licenciatura en Ingeniería',malla:'USM-INGENIERIA-EN-CONSTRUCCION-CON-LICENCIATURA-EN-INGENIERIA',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería en Diseño de Productos',hastaIngreso:2025},
    {n:'Ingeniería en Diseño de Productos (plan 2026)',malla:'USM-INGENIERIA-EN-DISENO-DE-PRODUCTOS-2026',desdeIngreso:2026},
    {n:'Ingeniería en Fabricación y Diseño Industrial',malla:'USM-INGENIERIA-EN-FABRICACION-Y-DISENO-INDUSTRIAL',semestres:8},
    {n:'Ingeniería en Informática',malla:'USM-INGENIERIA-EN-INFORMATICA',semestres:8},
    {n:'Ingeniería en Mantenimiento Industrial',malla:'USM-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL',semestres:8},
    {n:'Ingeniería en Mantenimiento Industrial, con Licenciatura en Ingeniería',malla:'USM-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL-CON-LICENCIATURA-EN-INGENIERIA',semestres:6,alias:['Vespertino']},
    {n:'Ingeniería en Prevención de Riesgos Laborales y Ambientales',malla:'USM-INGENIERIA-EN-PREVENCION-DE-RIESGOS-LABORALES-Y-AMBIENTALES',semestres:8},
    {n:'Ingeniería en Proyectos de Ingeniería, con Licenciatura en Ingeniería de Proyectos',malla:'USM-INGENIERIA-EN-PROYECTOS-DE-INGENIERIA',semestres:6,alias:['Vespertino']},
    {n:'Licenciatura en Astrofísica',malla:'USM-LICENCIATURA-EN-ASTROFISICA',semestres:8},
    {n:'Licenciatura en Ciencias, mención Química',malla:'USM-LICENCIATURA-EN-CIENCIAS-MENCION-QUIMICA',semestres:9},
    {n:'Licenciatura en Física',malla:'USM-LICENCIATURA-EN-FISICA',semestres:8},
    {n:'Químico',malla:'USM-QUIMICO',semestres:9},
    {n:'Técnico Universitario Dibujante Proyectista',malla:'USM-TECNICO-UNIVERSITARIO-DIBUJANTE-PROYECTISTA',semestres:4},
    {n:'Técnico Universitario en Administración de Empresas',malla:'USM-TECNICO-UNIVERSITARIO-EN-ADMINISTRACION-DE-EMPRESAS',semestres:4},
    {n:'Técnico Universitario en Alimentos',malla:'USM-TECNICO-UNIVERSITARIO-EN-ALIMENTOS',semestres:4},
    {n:'Técnico Universitario en Automatización y Control',malla:'USM-TECNICO-UNIVERSITARIO-EN-AUTOMATIZACION-Y-CONTROL',semestres:4},
    {n:'Técnico Universitario en Biotecnología',malla:'USM-TECNICO-UNIVERSITARIO-EN-BIOTECNOLOGIA',semestres:4},
    {n:'Técnico Universitario en Ciencia de Datos',malla:'USM-TECNICO-UNIVERSITARIO-EN-CIENCIA-DE-DATOS',semestres:4},
    {n:'Técnico Universitario en Construcción',malla:'USM-TECNICO-UNIVERSITARIO-EN-CONSTRUCCION',semestres:4},
    {n:'Técnico Universitario en Electricidad',malla:'USM-TECNICO-UNIVERSITARIO-EN-ELECTRICIDAD',semestres:4},
    {n:'Técnico Universitario en Electrónica',malla:'USM-TECNICO-UNIVERSITARIO-EN-ELECTRONICA',semestres:4},
    {n:'Técnico Universitario en Energías Renovables',malla:'USM-TECNICO-UNIVERSITARIO-EN-ENERGIAS-RENOVABLES',semestres:4},
    {n:'Técnico Universitario en Informática',malla:'USM-TECNICO-UNIVERSITARIO-EN-INFORMATICA',semestres:4},
    {n:'Técnico Universitario en Mantenimiento Aeronáutico',malla:'USM-TECNICO-UNIVERSITARIO-EN-MANTENIMIENTO-AERONAUTICO',semestres:4},
    {n:'Técnico Universitario en Mantenimiento Industrial',malla:'USM-TECNICO-UNIVERSITARIO-EN-MANTENIMIENTO-INDUSTRIAL',semestres:4},
    {n:'Técnico Universitario en Mecánica Automotriz',malla:'USM-TECNICO-UNIVERSITARIO-EN-MECANICA-AUTOMOTRIZ',semestres:4},
    {n:'Técnico Universitario en Mecánica Industrial',malla:'USM-TECNICO-UNIVERSITARIO-EN-MECANICA-INDUSTRIAL',semestres:4},
    {n:'Técnico Universitario en Minería y Metalurgia',malla:'USM-TECNICO-UNIVERSITARIO-EN-MINERIA-Y-METALURGIA',semestres:4},
    {n:'Técnico Universitario en Proyectos de Ingeniería',malla:'USM-TECNICO-UNIVERSITARIO-EN-PROYECTOS-DE-INGENIERIA',semestres:4},
    {n:'Técnico Universitario en Química, mención Química Analítica',malla:'USM-TECNICO-UNIVERSITARIO-EN-QUIMICA-MENCION-QUIMICA-ANALITICA',semestres:4},
    {n:'Técnico Universitario en Química, mención Química Industrial',malla:'USM-TECNICO-UNIVERSITARIO-EN-QUIMICA-MENCION-QUIMICA-INDUSTRIAL',semestres:4},
    {n:'Técnico Universitario en Robótica y Mecatrónica',malla:'USM-TECNICO-UNIVERSITARIO-EN-ROBOTICA-Y-MECATRONICA',semestres:4},
    {n:'Técnico Universitario en Telecomunicaciones y Redes',malla:'USM-TECNICO-UNIVERSITARIO-EN-TELECOMUNICACIONES-Y-REDES',semestres:4},
  ],
  // Duoc UC: las 91 carreras del índice oficial de mallas (malla.duoc.cl,
  // 14-12-2026). Las presenciales traen su malla; las online (FOL) van por
  // bimestres y se declaran sin malla. Menciones y versiones Dual son opciones
  // aparte, como en el índice. Fuentes: docs/mallas-duoc.md.
  duoc:[
    {n:'Ingeniería en Administración, mención Innovación y Emprendimiento',malla:'DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-INNOVACION-Y-EMPRENDIMIENTO',semestres:8},
    {n:'Técnico en Gestión Logística',malla:'DUOC-TECNICO-EN-GESTION-LOGISTICA',semestres:5},
    {n:'Técnico en Administración',malla:'DUOC-TECNICO-EN-ADMINISTRACION',semestres:4},
    {n:'Auditoría',malla:'DUOC-AUDITORIA',semestres:8},
    {n:'Contabilidad General, mención Legislación Tributaria',malla:'DUOC-CONTABILIDAD-GENERAL-MENCION-LEGISLACION-TRIBUTARIA',semestres:5},
    {n:'Ingeniería en Administración, mención Gestión de Personas',malla:'DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-GESTION-DE-PERSONAS',semestres:8},
    {n:'Ingeniería en Administración, mención Finanzas',malla:'DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-FINANZAS',semestres:8},
    {n:'Ingeniería en Gestión Logística',malla:'DUOC-INGENIERIA-EN-GESTION-LOGISTICA',semestres:8},
    {n:'Ingeniería en Marketing Digital',malla:'DUOC-INGENIERIA-EN-MARKETING-DIGITAL',semestres:8},
    {n:'Ingeniería en Marketing Digital (online)',alias:['Online']},
    {n:'Ingeniería en Comercio Exterior',malla:'DUOC-INGENIERIA-EN-COMERCIO-EXTERIOR',semestres:8},
    {n:'Técnico en Operaciones Logísticas (online)',alias:['Online']},
    {n:'Administración de Empresas (online)',alias:['Online']},
    {n:'Contabilidad Tributaria (online)',alias:['Online']},
    {n:'Administración Pública (online)',alias:['Online']},
    {n:'Comercio Exterior',malla:'DUOC-COMERCIO-EXTERIOR',semestres:5},
    {n:'Auditoría y Análisis de Negocios (online)',alias:['Online']},
    {n:'Ingeniería en Gestión de Personas (online)',alias:['Online']},
    {n:'Ingeniería en Administración de Seguridad Privada (online)',alias:['Online']},
    {n:'Ingeniería en Control de Gestión (online)',alias:['Online']},
    {n:'Publicidad',malla:'DUOC-PUBLICIDAD',semestres:8},
    {n:'Relaciones Públicas y Comunicación Organizacional',malla:'DUOC-RELACIONES-PUBLICAS-Y-COMUNICACION-ORGANIZACIONAL',semestres:8},
    {n:'Relaciones Públicas y Comunicación Organizacional (online)',alias:['Online']},
    {n:'Comunicación Audiovisual',malla:'DUOC-COMUNICACION-AUDIOVISUAL',semestres:8},
    {n:'Ingeniería en Sonido',malla:'DUOC-INGENIERIA-EN-SONIDO',semestres:8},
    {n:'Animación Digital',malla:'DUOC-ANIMACION-DIGITAL',semestres:8},
    {n:'Tecnología en Sonido e Iluminación',malla:'DUOC-TECNOLOGIA-EN-SONIDO-E-ILUMINACION',semestres:5},
    {n:'Técnico Audiovisual',malla:'DUOC-TECNICO-AUDIOVISUAL',semestres:5},
    {n:'Técnico en Trabajo Social'},
    {n:'Técnico en Construcción',malla:'DUOC-TECNICO-EN-CONSTRUCCION',semestres:5},
    {n:'Restauración de Bienes Patrimoniales',malla:'DUOC-RESTAURACION-DE-BIENES-PATRIMONIALES',semestres:5},
    {n:'Dibujo y Modelamiento Arquitectónico y Estructural',malla:'DUOC-DIBUJO-Y-MODELAMIENTO-ARQUITECTONICO-Y-ESTRUCTURAL',semestres:5},
    {n:'Ingeniería en Prevención de Riesgos',malla:'DUOC-INGENIERIA-EN-PREVENCION-DE-RIESGOS',semestres:8},
    {n:'Ingeniería en Prevención de Riesgos (online)',alias:['Online']},
    {n:'Ingeniería en Construcción',malla:'DUOC-INGENIERIA-EN-CONSTRUCCION',semestres:8},
    {n:'Técnico en Prevención de Riesgos',malla:'DUOC-TECNICO-EN-PREVENCION-DE-RIESGOS',semestres:5},
    {n:'Técnico en Prevención de Riesgos Laborales'},
    {n:'Diseño Industrial e Innovación de Productos',malla:'DUOC-DISENO-INDUSTRIAL-E-INNOVACION-DE-PRODUCTOS',semestres:8},
    {n:'Diseño Gráfico',malla:'DUOC-DISENO-GRAFICO',semestres:8},
    {n:'Desarrollo y Diseño Web',malla:'DUOC-DESARROLLO-Y-DISENO-WEB',semestres:5},
    {n:'Desarrollo y Diseño Web (online)',alias:['Online']},
    {n:'Diseño de Ambientes',malla:'DUOC-DISENO-DE-AMBIENTES',semestres:8},
    {n:'Diseño de Vestuario',malla:'DUOC-DISENO-DE-VESTUARIO',semestres:8},
    {n:'Ilustración en Contextos Globales',malla:'DUOC-ILUSTRACION-EN-CONTEXTOS-GLOBALES',semestres:8},
    {n:'Gastronomía Internacional',malla:'DUOC-GASTRONOMIA-INTERNACIONAL',semestres:8},
    {n:'Gastronomía',malla:'DUOC-GASTRONOMIA',semestres:5},
    {n:'Analista Programador',malla:'DUOC-ANALISTA-PROGRAMADOR',semestres:5},
    {n:'Técnico en Redes y Telecomunicaciones',malla:'DUOC-TECNICO-EN-REDES-Y-TELECOMUNICACIONES',semestres:5},
    {n:'Ingeniería en Redes y Telecomunicaciones',malla:'DUOC-INGENIERIA-EN-REDES-Y-TELECOMUNICACIONES',semestres:8},
    {n:'Ingeniería en Informática',malla:'DUOC-INGENIERIA-EN-INFORMATICA',semestres:8},
    {n:'Ingeniería en Infraestructura Tecnológica',malla:'DUOC-INGENIERIA-EN-INFRAESTRUCTURA-TECNOLOGICA',semestres:8},
    {n:'Desarrollo de Aplicaciones (online)',alias:['Online']},
    {n:'Analista Programador Computacional (online)',alias:['Online']},
    {n:'Ingeniería en Ciencia de Datos (online)',alias:['Online']},
    {n:'Ingeniería en Ciberseguridad (online)',alias:['Online']},
    {n:'Ingeniería en Desarrollo de Software (online)',alias:['Online']},
    {n:'Técnico en Mantenimiento Industrial',malla:'DUOC-TECNICO-EN-MANTENIMIENTO-INDUSTRIAL',semestres:5},
    {n:'Técnico en Mantenimiento Industrial (Dual)',malla:'DUOC-TECNICO-EN-MANTENIMIENTO-INDUSTRIAL-DUAL',semestres:5},
    {n:'Ingeniería en Maquinaria y Vehículos Pesados',malla:'DUOC-INGENIERIA-EN-MAQUINARIA-Y-VEHICULOS-PESADOS',semestres:8},
    {n:'Técnico en Electricidad y Energías Renovables',malla:'DUOC-TECNICO-EN-ELECTRICIDAD-Y-ENERGIAS-RENOVABLES',semestres:5},
    {n:'Técnico en Geología',malla:'DUOC-TECNICO-EN-GEOLOGIA',semestres:5},
    {n:'Técnico en Electricidad y Automatización Industrial',malla:'DUOC-TECNICO-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL',semestres:5},
    {n:'Técnico en Electricidad y Automatización Industrial (Dual)',malla:'DUOC-TECNICO-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL-DUAL',semestres:5},
    {n:'Técnico en Maquinaria y Vehículos Pesados',malla:'DUOC-TECNICO-EN-MAQUINARIA-Y-VEHICULOS-PESADOS',semestres:5},
    {n:'Ingeniería en Mecánica Automotriz y Autotrónica',malla:'DUOC-INGENIERIA-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA',semestres:8},
    {n:'Ingeniería en Electricidad y Automatización Industrial',malla:'DUOC-INGENIERIA-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL',semestres:8},
    {n:'Ingeniería en Mantenimiento Industrial',malla:'DUOC-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL',semestres:8},
    {n:'Ingeniería en Medio Ambiente',malla:'DUOC-INGENIERIA-EN-MEDIO-AMBIENTE',semestres:8},
    {n:'Técnico en Mecánica Automotriz y Autotrónica',malla:'DUOC-TECNICO-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA',semestres:5},
    {n:'Técnico en Mecánica Automotriz y Autotrónica (Dual)',malla:'DUOC-TECNICO-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA-DUAL',semestres:5},
    {n:'Técnico Veterinario Pecuario',malla:'DUOC-TECNICO-VETERINARIO-PECUARIO',semestres:5},
    {n:'Técnico en Control y Monitoreo Remoto de Procesos Mineros (online)',alias:['Online']},
    {n:'Ingeniería Agrícola',malla:'DUOC-INGENIERIA-AGRICOLA',semestres:8},
    {n:'Técnico en Control de Calidad de Alimentos',malla:'DUOC-TECNICO-EN-CONTROL-DE-CALIDAD-DE-ALIMENTOS',semestres:5},
    {n:'Técnico Agrícola',malla:'DUOC-TECNICO-AGRICOLA',semestres:5},
    {n:'Técnico en Operación y Supervisión de Procesos Mineros',malla:'DUOC-TECNICO-EN-OPERACION-Y-SUPERVISION-DE-PROCESOS-MINEROS',semestres:5},
    {n:'Ingeniería en Automatización y Control Industrial (online)',alias:['Online']},
    {n:'Ingeniería Industrial (online)',alias:['Online']},
    {n:'Técnico en Desabolladura y Pintura Automotriz',malla:'DUOC-TECNICO-EN-DESABOLLADURA-Y-PINTURA-AUTOMOTRIZ',semestres:5},
    {n:'Ingeniería en Recursos Naturales y Sostenibilidad',malla:'DUOC-INGENIERIA-EN-RECURSOS-NATURALES-Y-SOSTENIBILIDAD',semestres:8},
    {n:'Ingeniería en Minas (online)',alias:['Online']},
    {n:'Informática Biomédica',malla:'DUOC-INFORMATICA-BIOMEDICA',semestres:8},
    {n:'Técnico en Enfermería',malla:'DUOC-TECNICO-EN-ENFERMERIA',semestres:5},
    {n:'Técnico en Odontología',malla:'DUOC-TECNICO-EN-ODONTOLOGIA',semestres:5},
    {n:'Técnico en Laboratorio Clínico y Banco de Sangre',malla:'DUOC-TECNICO-EN-LABORATORIO-CLINICO-Y-BANCO-DE-SANGRE',semestres:5},
    {n:'Técnico en Química y Farmacia',malla:'DUOC-TECNICO-EN-QUIMICA-Y-FARMACIA',semestres:5},
    {n:'Preparador Físico',malla:'DUOC-PREPARADOR-FISICO',semestres:5},
    {n:'Técnico en Radiodiagnóstico y Radioterapia',malla:'DUOC-TECNICO-EN-RADIODIAGNOSTICO-Y-RADIOTERAPIA',semestres:4},
    {n:'Técnico en Bioanálisis Clínico, Medicina Transfusional e Imagenología',malla:'DUOC-TECNICO-EN-BIOANALISIS-CLINICO-MEDICINA-TRANSFUSIONAL-E-IMAGENOLOGIA',semestres:4},
    {n:'Administración en Turismo y Hospitalidad',malla:'DUOC-ADMINISTRACION-EN-TURISMO-Y-HOSPITALIDAD',semestres:8},
    {n:'Técnico en Turismo y Hospitalidad',malla:'DUOC-TECNICO-EN-TURISMO-Y-HOSPITALIDAD',semestres:4},
  ],
  // Universidad de Valparaíso: las 49 carreras de «Carreras Admisión 2027» de
  // admision.uv.cl/carreras (leída el 23-12-2026), con el nombre tal como sale
  // ahí. Las que se dictan en más de una sede (Santiago, San Felipe, Viña del
  // Mar) comparten una sola ficha, así que van una vez y sin sede en el nombre.
  // Todavía sin malla: quien estudia una la elige y arma sus ramos a mano.
  // Fuente: docs/mallas-uv.md.
  uv:[
    {n:'Arquitectura'},
    {n:'Cine'},
    {n:'Diseño'},
    {n:'Gestión en Turismo y Cultura'},
    {n:'Teatro'},
    {n:'Ecología'},
    {n:'Ingeniería en Estadística y Ciencia de Datos'},
    {n:'Licenciatura en Ciencias'},
    {n:'Licenciatura en Física'},
    {n:'Medicina Veterinaria'},
    {n:'Pedagogía en Matemáticas o Licenciatura en Matemáticas'},
    {n:'Biología Marina'},
    {n:'Administración Hotelera y Gastronómica'},
    {n:'Administración Pública'},
    {n:'Auditoría'},
    {n:'Ingeniería Comercial'},
    {n:'Ingeniería en Finanzas'},
    {n:'Ingeniería en Información y Control de Gestión'},
    {n:'Ingeniería en Negocios Internacionales'},
    {n:'Psicología'},
    {n:'Sociología'},
    {n:'Trabajo Social'},
    {n:'Derecho'},
    {n:'Nutrición y Dietética'},
    {n:'Química y Farmacia'},
    {n:'Pedagogía en Filosofía'},
    {n:'Pedagogía en Historia y Ciencias Sociales'},
    {n:'Pedagogía en Lengua y Literatura'},
    {n:'Pedagogía en Música'},
    {n:'Ingeniería - Plan Común'},
    {n:'Ingeniería Ambiental'},
    {n:'Ingeniería Civil'},
    {n:'Ingeniería Civil Ambiental'},
    {n:'Ingeniería Civil Biomédica'},
    {n:'Ingeniería Civil Industrial'},
    {n:'Ingeniería Civil Informática'},
    {n:'Ingeniería Civil Matemática'},
    {n:'Ingeniería Civil Oceánica'},
    {n:'Ingeniería en Construcción'},
    {n:'Ingeniería en Gestión Logística'},
    {n:'Ingeniería en Informática'},
    {n:'Educación Parvularia'},
    {n:'Enfermería'},
    {n:'Fonoaudiología'},
    {n:'Kinesiología'},
    {n:'Medicina'},
    {n:'Obstetricia y Puericultura'},
    {n:'Tecnología Médica'},
    {n:'Odontología'},
  ],
  // Universidad San Sebastián: las 33 carreras de admisión 2027
  // (admision.uss.cl/carreras, 14-12-2026); Tecnología Médica va por mención.
  // Malla de los PDF oficiales de cada carrera; Bachillerato
  // y Literatura sin malla legible. Fuentes: docs/mallas-uss.md.
  uss:[
    {n:'Administración en Ecoturismo',malla:'USS-ADMINISTRACION-EN-ECOTURISMO',semestres:8},
    {n:'Administración Pública',malla:'USS-ADMINISTRACION-PUBLICA',semestres:10},
    {n:'Animación Digital',malla:'USS-ANIMACION-DIGITAL',semestres:10},
    {n:'Arquitectura',malla:'USS-ARQUITECTURA',semestres:11},
    {n:'Bachillerato en Ciencias de la Salud'},
    {n:'Bioquímica',malla:'USS-BIOQUIMICA',semestres:10},
    {n:'Derecho',malla:'USS-DERECHO',semestres:10},
    {n:'Enfermería',malla:'USS-ENFERMERIA',semestres:10},
    {n:'Fonoaudiología',malla:'USS-FONOAUDIOLOGIA',semestres:10},
    {n:'Geología',malla:'USS-GEOLOGIA',semestres:10},
    {n:'Ingeniería Civil',malla:'USS-INGENIERIA-CIVIL',semestres:10},
    {n:'Ingeniería Civil Eléctrica',malla:'USS-INGENIERIA-CIVIL-ELECTRICA',semestres:10},
    {n:'Ingeniería Civil en Minas',malla:'USS-INGENIERIA-CIVIL-EN-MINAS',semestres:10},
    {n:'Ingeniería Civil Industrial',malla:'USS-INGENIERIA-CIVIL-INDUSTRIAL',semestres:10},
    {n:'Ingeniería Civil Informática',malla:'USS-INGENIERIA-CIVIL-INFORMATICA',semestres:10},
    {n:'Ingeniería Civil Mecánica',malla:'USS-INGENIERIA-CIVIL-MECANICA',semestres:10},
    {n:'Ingeniería Comercial',malla:'USS-INGENIERIA-COMERCIAL',semestres:10},
    {n:'Kinesiología',malla:'USS-KINESIOLOGIA',semestres:10},
    {n:'Licenciatura en Arte y Conservación del Patrimonio',malla:'USS-LICENCIATURA-EN-ARTE-Y-CONSERVACION-DEL-PATRIMONIO',semestres:8},
    {n:'Licenciatura en Ciencias de la Actividad Física',malla:'USS-LICENCIATURA-EN-CIENCIAS-DE-LA-ACTIVIDAD-FISICA',semestres:8},
    {n:'Licenciatura en Literatura'},
    {n:'Medicina',malla:'USS-MEDICINA',semestres:14},
    {n:'Medicina Veterinaria',malla:'USS-MEDICINA-VETERINARIA',semestres:10},
    {n:'Nutrición y Dietética',malla:'USS-NUTRICION-Y-DIETETICA',semestres:10},
    {n:'Obstetricia',malla:'USS-OBSTETRICIA',semestres:10},
    {n:'Odontología',malla:'USS-ODONTOLOGIA',semestres:12,alias:['Dental']},
    {n:'Pedagogía en Educación Básica',malla:'USS-PEDAGOGIA-EN-EDUCACION-BASICA',semestres:10,alias:['Pedagogía Básica']},
    {n:'Pedagogía en Educación Diferencial',malla:'USS-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL',semestres:10,alias:['Pedagogía Diferencial']},
    {n:'Pedagogía en Inglés',malla:'USS-PEDAGOGIA-EN-INGLES',semestres:10},
    {n:'Psicología',malla:'USS-PSICOLOGIA',semestres:10},
    {n:'Química y Farmacia',malla:'USS-QUIMICA-Y-FARMACIA',semestres:10},
    {n:'Tecnología Médica, mención Imagenología y Física Médica',malla:'USS-TECNOLOGIA-MEDICA-MENCION-IMAGENOLOGIA-Y-FISICA-MEDICA',semestres:10,alias:['Tecnólogo Médico']},
    {n:'Tecnología Médica, mención Laboratorio Clínico, Hematología y Banco de Sangre',alias:['Tecnólogo Médico']},
    {n:'Tecnología Médica, mención Morfofisiopatología y Citodiagnóstico',alias:['Tecnólogo Médico']},
    {n:'Tecnología Médica, mención Oftalmología y Optometría',alias:['Tecnólogo Médico']},
    {n:'Terapia Ocupacional',malla:'USS-TERAPIA-OCUPACIONAL',semestres:10},
  ],
  // Las 32 carreras, 6 bachilleratos y el Plan Común que la UDD lista en
  // udd.cl/admision-pregrado/carreras (revisada el 2026-10-31), con los nombres
  // tal como salen ahí. Concepción no tiene carreras propias: las doce que
  // ofrece se llaman igual que en Santiago.
  //
  // Una opción por malla, no por nombre: Diseño y Tecnología Médica publican
  // una malla por mención o especialidad, y Enfermería una por sede. Las
  // demás que se dictan en las dos sedes publican una sola malla. Sin malla
  // quedan Medicina (currículo por anillos, sin ramos por semestre), el Plan
  // Común de Ingeniería y dos programas nuevos de 2027 que no la publican.
  //
  // `semestres` es la duración oficial cuando es más corta que los 11 que el
  // onboarding ofrece: los bachilleratos UDD son una vía de ingreso de un año
  // (mallas-udd.js). Sin eso, quien quedaba en 3° o más no recibía su malla.
  // «(plan 2027)»: carreras cuya malla cambió para Admisión 2027; la anterior
  // sigue para ingresos hasta 2026 (docs/mallas-udd.md).
  udd:[
    {n:'Arquitectura',malla:'UDD-ARQUITECTURA',hastaIngreso:2026},
    {n:'Arquitectura (plan 2027)',malla:'UDD-ARQUITECTURA-2027',semestres:10,desdeIngreso:2027,alias:['Arquitectura']},
    {n:'Bachillerato en Derecho, Ciencias Sociales y Humanidades',malla:'UDD-BACHILLERATO-EN-DERECHO-CIENCIAS-SOCIALES-Y-HUMANIDADES',semestres:2,hastaIngreso:2026},
    {n:'Bachillerato en Derecho, Ciencias Sociales y Humanidades (plan 2027)',malla:'UDD-BACHILLERATO-EN-DERECHO-CIENCIAS-SOCIALES-Y-HUMANIDADES-2027',semestres:2,desdeIngreso:2027,alias:['Bachillerato en Derecho, Ciencias Sociales y Humanidades']},
    {n:'Bachillerato en Diseño',malla:'UDD-BACHILLERATO-EN-DISENO',semestres:2},
    {n:'Bachillerato en Enfermería',malla:'UDD-BACHILLERATO-EN-ENFERMERIA',semestres:2,hastaIngreso:2026},
    {n:'Bachillerato en Enfermería (plan 2027)',malla:'UDD-BACHILLERATO-EN-ENFERMERIA-2027',semestres:2,desdeIngreso:2027,alias:['Bachillerato en Enfermería']},
    {n:'Bachillerato en Ingeniería Comercial',malla:'UDD-BACHILLERATO-EN-INGENIERIA-COMERCIAL',semestres:2},
    {n:'Bachillerato en Medicina',malla:'UDD-BACHILLERATO-EN-MEDICINA',semestres:2},
    {n:'Bachillerato en Psicología',malla:'UDD-BACHILLERATO-EN-PSICOLOGIA',semestres:2},
    {n:'Ciencia Política y Políticas Públicas',malla:'UDD-CIENCIA-POLITICA-Y-POLITICAS-PUBLICAS'},
    {n:'Cine y Comunicación Audiovisual',malla:'UDD-CINE-Y-COMUNICACION-AUDIOVISUAL',hastaIngreso:2026},
    {n:'Cine y Comunicación Audiovisual (plan 2027)',malla:'UDD-CINE-Y-COMUNICACION-AUDIOVISUAL-2027',semestres:10,desdeIngreso:2027,alias:['Cine y Comunicación Audiovisual']},
    {n:'Derecho',malla:'UDD-DERECHO',hastaIngreso:2026},
    {n:'Derecho (plan 2027)',malla:'UDD-DERECHO-2027',semestres:10,desdeIngreso:2027,alias:['Derecho']},
    {n:'Diseño (Gráfico)',malla:'UDD-DISENO-GRAFICO'},
    {n:'Diseño (Espacios y Objetos)',malla:'UDD-DISENO-ESPACIOS-Y-OBJETOS'},
    {n:'Diseño (Interacción Digital)',malla:'UDD-DISENO-INTERACCION-DIGITAL'},
    {n:'Diseño (Moda y Gestión)',malla:'UDD-DISENO-MODA-Y-GESTION'},
    {n:'Doble Grado Ingeniería Comercial + Derecho',malla:'UDD-DOBLE-GRADO-INGENIERIA-COMERCIAL-DERECHO'},
    {n:'Doble Título Ingeniería Comercial + Diseño',malla:'UDD-DOBLE-TITULO-INGENIERIA-COMERCIAL-DISENO',semestres:12},
    {n:'Doble Título Ingeniería Comercial + Psicología',malla:'UDD-DOBLE-TITULO-INGENIERIA-COMERCIAL-PSICOLOGIA'},
    {n:'Enfermería (Santiago)',malla:'UDD-ENFERMERIA-SANTIAGO',hastaIngreso:2026},
    {n:'Enfermería (Concepción)',malla:'UDD-ENFERMERIA-CONCEPCION',hastaIngreso:2026},
    {n:'Enfermería (plan 2027)',malla:'UDD-ENFERMERIA-2027',semestres:10,desdeIngreso:2027,alias:['Enfermería','Enfermería (Santiago)','Enfermería (Concepción)']},
    {n:'Geología',malla:'UDD-GEOLOGIA'},
    {n:'Global Business Administration',malla:'UDD-GLOBAL-BUSINESS-ADMINISTRATION',hastaIngreso:2026},
    {n:'Global Business Administration (plan 2027)',malla:'UDD-GLOBAL-BUSINESS-ADMINISTRATION-2027',semestres:10,desdeIngreso:2027,alias:['Global Business Administration']},
    {n:'Ingeniería Civil en BioMedicina',malla:'UDD-INGENIERIA-CIVIL-EN-BIOMEDICINA'},
    {n:'Ingeniería Civil en Informática e Innovación Tecnológica',malla:'UDD-INGENIERIA-CIVIL-EN-INFORMATICA-E-INNOVACION-TECNOLOGICA'},
    {n:'Ingeniería Civil en Informática e Inteligencia Artificial',malla:'UDD-INGENIERIA-CIVIL-EN-INFORMATICA-E-INTELIGENCIA-ARTIFICIAL'},
    {n:'Ingeniería Civil en Minería',malla:'UDD-INGENIERIA-CIVIL-EN-MINERIA'},
    {n:'Ingeniería Civil en Obras Civiles',malla:'UDD-INGENIERIA-CIVIL-EN-OBRAS-CIVILES'},
    {n:'Ingeniería Civil Industrial',malla:'UDD-INGENIERIA-CIVIL-INDUSTRIAL'},
    {n:'Ingeniería Civil Plan Común',malla:'UDD-INGENIERIA-CIVIL-PLAN-COMUN',semestres:4},
    {n:'Ingeniería Comercial',malla:'UDD-INGENIERIA-COMERCIAL',hastaIngreso:2026},
    {n:'Ingeniería Comercial (plan 2027)',malla:'UDD-INGENIERIA-COMERCIAL-2027',semestres:10,desdeIngreso:2027,alias:['Ingeniería Comercial']},
    {n:'Kinesiología',malla:'UDD-KINESIOLOGIA',hastaIngreso:2026},
    {n:'Kinesiología (plan 2027)',malla:'UDD-KINESIOLOGIA-2027',semestres:10,desdeIngreso:2027,alias:['Kinesiología']},
    {n:'Medicina'},
    {n:'Negocios y Ciencia de Datos',malla:'UDD-NEGOCIOS-Y-CIENCIA-DE-DATOS',hastaIngreso:2026},
    {n:'Negocios y Ciencia de Datos (plan 2027)',malla:'UDD-NEGOCIOS-Y-CIENCIA-DE-DATOS-2027',semestres:10,desdeIngreso:2027,alias:['Negocios y Ciencia de Datos']},
    {n:'Nutrición y Dietética',malla:'UDD-NUTRICION-Y-DIETETICA'},
    {n:'Obstetricia',malla:'UDD-OBSTETRICIA',hastaIngreso:2026},
    {n:'Obstetricia (plan 2027)',malla:'UDD-OBSTETRICIA-2027',semestres:10,desdeIngreso:2027,alias:['Obstetricia']},
    {n:'Odontología',malla:'UDD-ODONTOLOGIA'},
    {n:'Pedagogía en Educación Básica con Menciones',malla:'UDD-PEDAGOGIA-EN-EDUCACION-BASICA'},
    {n:'Pedagogía en Educación de Párvulos',malla:'UDD-PEDAGOGIA-EN-EDUCACION-DE-PARVULOS'},
    {n:'Periodismo y Comunicación',malla:'UDD-PERIODISMO-Y-COMUNICACION'},
    {n:'Psicología',malla:'UDD-PSICOLOGIA'},
    {n:'Publicidad y Marketing',malla:'UDD-PUBLICIDAD-Y-MARKETING'},
    {n:'Publicidad y Marketing + Ingeniería Comercial (Santiago)',malla:'UDD-PUBLICIDAD-Y-MARKETING-INGENIERIA-COMERCIAL',desdeIngreso:2026,soloAjustes:true},
    {n:'Química y Farmacia',malla:'UDD-QUIMICA-Y-FARMACIA',hastaIngreso:2026},
    {n:'Química y Farmacia (plan 2027)',malla:'UDD-QUIMICA-Y-FARMACIA-2027',semestres:10,desdeIngreso:2027,alias:['Química y Farmacia']},
    {n:'Tecnología Médica (Bioanálisis Clínico, Hematología y Medicina Transfusional)',malla:'UDD-TECNOLOGIA-MEDICA-BIOANALISIS',hastaIngreso:2026},
    {n:'Tecnología Médica (Bioanálisis Clínico, Hematología y Medicina Transfusional) (plan 2027)',malla:'UDD-TECNOLOGIA-MEDICA-BIOANALISIS-2027',semestres:10,desdeIngreso:2027,alias:['Tecnología Médica (Bioanálisis Clínico, Hematología y Medicina Transfusional)']},
    {n:'Tecnología Médica (Imagenología y Física Médica)',malla:'UDD-TECNOLOGIA-MEDICA-IMAGENOLOGIA',hastaIngreso:2026},
    {n:'Tecnología Médica (Imagenología y Física Médica) (plan 2027)',malla:'UDD-TECNOLOGIA-MEDICA-IMAGENOLOGIA-2027',semestres:10,desdeIngreso:2027,alias:['Tecnología Médica (Imagenología y Física Médica)']},
    {n:'Tecnología Médica (Morfofisiopatología y Citodiagnóstico)',malla:'UDD-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA',hastaIngreso:2026},
    {n:'Tecnología Médica (Morfofisiopatología y Citodiagnóstico) (plan 2027)',malla:'UDD-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA-2027',semestres:10,desdeIngreso:2027,alias:['Tecnología Médica (Morfofisiopatología y Citodiagnóstico)']},
    {n:'Tecnología Médica (Oftalmología y Optometría)',malla:'UDD-TECNOLOGIA-MEDICA-OFTALMOLOGIA',hastaIngreso:2026},
    {n:'Tecnología Médica (Oftalmología y Optometría) (plan 2027)',malla:'UDD-TECNOLOGIA-MEDICA-OFTALMOLOGIA-2027',semestres:10,desdeIngreso:2027,alias:['Tecnología Médica (Oftalmología y Optometría)']},
    {n:'Terapia Ocupacional',malla:'UDD-TERAPIA-OCUPACIONAL'},
  ],
  // Universidad de La Frontera: las 45 carreras que enlaza
  // admision.ufro.cl/carreras-temuco (leída el 25-12-2026) y cuya ficha propia
  // responde, con el nombre del título de la ficha. Contador Público y Auditor
  // sale con dos direcciones y va una vez. Las técnicas del campus Pucón no
  // tienen hoy una página oficial que las liste (sus fichas dan 404), así que
  // se siguen escribiendo a mano. Todavía sin malla: quien estudia una la
  // elige y arma sus ramos a mano. Fuente: docs/mallas-ufro.md.
  ufro:[
    {n:'Agronomía'},
    {n:'Biotecnología'},
    {n:'Ingeniería en Recursos Naturales'},
    {n:'Medicina Veterinaria'},
    {n:'Contador Público y Auditor'},
    {n:'Derecho'},
    {n:'Ingeniería Comercial'},
    {n:'Bachillerato en Ciencias Sociales'},
    {n:'Pedagogía en Castellano y Comunicación'},
    {n:'Pedagogía en Ciencias Mención Biología, Química o Física'},
    {n:'Pedagogía en Educación Diferencial'},
    {n:'Pedagogía en Educación Física, Deportes y Recreación'},
    {n:'Pedagogía en Historia, Geografía y Educación Cívica'},
    {n:'Pedagogía en Inglés'},
    {n:'Pedagogía en Matemática'},
    {n:'Periodismo'},
    {n:'Psicología'},
    {n:'Sociología'},
    {n:'Trabajo Social'},
    {n:'Bioquímica'},
    {n:'Ingeniería Civil'},
    {n:'Ingeniería Civil Ambiental'},
    {n:'Ingeniería Civil Eléctrica'},
    {n:'Ingeniería Civil Electrónica'},
    {n:'Ingeniería Civil en Biotecnología'},
    {n:'Ingeniería Civil Industrial'},
    {n:'Ingeniería Civil Informática'},
    {n:'Ingeniería Civil Física'},
    {n:'Ingeniería Civil Matemática'},
    {n:'Ingeniería Civil Mecánica'},
    {n:'Ingeniería Civil Química'},
    {n:'Ingeniería Civil Telemática'},
    {n:'Ingeniería en Construcción'},
    {n:'Ingeniería Informática'},
    {n:'Plan Común Ingeniería Civil'},
    {n:'Enfermería'},
    {n:'Fonoaudiología'},
    {n:'Kinesiología'},
    {n:'Medicina'},
    {n:'Nutrición y Dietética'},
    {n:'Obstetricia y Puericultura'},
    {n:'Química y Farmacia'},
    {n:'Tecnología Médica'},
    {n:'Terapia Ocupacional'},
    {n:'Odontología'},
  ],
  // La U. de Chile completa. El código del tenant sigue siendo `fen` porque
  // así está guardado en profiles y en gradehub_v1; lo visible dice UChile.
  // UACh: por ahora solo Derecho, que es la única facultad que publica su plan
  // ramo por ramo. Valdivia y Puerto Montt comparten el plan y los programas,
  // así que es una sola opción. Fuentes: docs/mallas-uach.md.
  uach:[
    {n:'Derecho',malla:'UACH-DERECHO'},
  ],
  // Universidad de Concepción: las 92 carreras de pregrado de
  // admision.udec.cl/carreras-udec (leída el 23-12-2026), con el nombre tal
  // como sale ahí. Chillán y Los Ángeles las publican con la sede en el nombre
  // («Enfermería – Chillán»), cada una con su ficha, y se declaran así, como
  // las de Villarrica en la UC. Enfermería y Derecho (Concepción) traen malla,
  // en mallas-udec.js; en las demás quien estudia una la elige y arma sus ramos
  // a mano. Fuente: docs/mallas-udec.md.
  udec:[
    // Campus Concepción
    {n:'Administración Pública y Ciencia Política'},
    {n:'Agronomía'},
    {n:'Antropología'},
    {n:'Arquitectura'},
    {n:'Artes Visuales'},
    {n:'Astronomía'},
    {n:'Auditoría'},
    {n:'Bachillerato en Ciencias e Innovación'},
    {n:'Bachillerato en Humanidades'},
    {n:'Bioingeniería'},
    {n:'Biología'},
    {n:'Biología Marina'},
    {n:'Bioquímica'},
    {n:'Ciencias Físicas'},
    {n:'Derecho',malla:'UDEC-DERECHO'},
    {n:'Educación General Básica'},
    {n:'Educación Diferencial'},
    {n:'Educación Parvularia'},
    {n:'Enfermería',malla:'UDEC-ENFERMERIA'},
    {n:'Fonoaudiología'},
    {n:'Geofísica'},
    {n:'Geografía'},
    {n:'Geología'},
    {n:'Ingeniería Ambiental'},
    {n:'Ingeniería Civil – Primer Año Común'},
    {n:'Ingeniería Civil'},
    {n:'Ingeniería Civil Aeroespacial'},
    {n:'Ingeniería Civil Biomédica'},
    {n:'Ingeniería Civil de Materiales'},
    {n:'Ingeniería Civil de Minas'},
    {n:'Ingeniería Civil Eléctrica'},
    {n:'Ingeniería Civil Electrónica'},
    {n:'Ingeniería Civil en Telecomunicaciones'},
    {n:'Ingeniería Civil Industrial'},
    {n:'Ingeniería Civil Informática'},
    {n:'Ingeniería Civil Matemática'},
    {n:'Ingeniería Civil Mecánica'},
    {n:'Ingeniería Civil Metalúrgica'},
    {n:'Ingeniería Civil Química'},
    {n:'Ingeniería Comercial'},
    {n:'Ingeniería en Biotecnología Marina y Acuicultura'},
    {n:'Ingeniería en Biotecnología Vegetal'},
    {n:'Ingeniería en Conservación de Recursos Naturales'},
    {n:'Ingeniería Estadística'},
    {n:'Ingeniería Forestal'},
    {n:'Kinesiología'},
    {n:'Licenciatura en Historia'},
    {n:'Licenciatura en Matemática'},
    {n:'Licenciatura en Química-Químico'},
    {n:'Medicina'},
    {n:'Medicina Veterinaria'},
    {n:'Nutrición y Dietética'},
    {n:'Obstetricia y Puericultura'},
    {n:'Odontología'},
    {n:'Pedagogía en Artes Visuales'},
    {n:'Pedagogía en Ciencias Naturales y Biología'},
    {n:'Pedagogía en Ciencias Naturales y Física'},
    {n:'Pedagogía en Ciencias Naturales y Química'},
    {n:'Pedagogía en Educación Física'},
    {n:'Pedagogía en Educación Musical'},
    {n:'Pedagogía en Español'},
    {n:'Pedagogía en Filosofía'},
    {n:'Pedagogía en Historia y Geografía'},
    {n:'Pedagogía en Inglés'},
    {n:'Pedagogía en Matemáticas'},
    {n:'Periodismo'},
    {n:'Psicología'},
    {n:'Química y Farmacia'},
    {n:'Químico/a Analista'},
    {n:'Sociología'},
    {n:'Teatro'},
    {n:'Tecnología Médica'},
    {n:'Traducción / Interpretación en Idiomas Extranjeros'},
    {n:'Trabajo Social'},
    // Campus Chillán
    {n:'Agronomía – Chillán'},
    {n:'Derecho – Chillán'},
    {n:'Enfermería – Chillán'},
    {n:'Ingeniería Ambiental – Chillán'},
    {n:'Ingeniería Civil Agrícola – Chillán'},
    {n:'Ingeniería Comercial – Chillán'},
    {n:'Medicina Veterinaria – Chillán'},
    // Campus Los Ángeles
    {n:'Auditoría – Los Ángeles'},
    {n:'Educación General Básica – Los Ángeles'},
    {n:'Educación Diferencial – Los Ángeles'},
    {n:'Enfermería – Los Ángeles'},
    {n:'Ingeniería Comercial – Los Ángeles'},
    {n:'Ingeniería en Biotecnología Vegetal – Los Ángeles'},
    {n:'Ingeniería Geomática – Los Ángeles'},
    {n:'Pedagogía en Ciencias Naturales y Biología – Los Ángeles'},
    {n:'Pedagogía en Español – Los Ángeles'},
    {n:'Pedagogía en Inglés – Los Ángeles'},
    {n:'Pedagogía en Matemáticas – Los Ángeles'},
  ],
  // PUCV: la oferta de pucv.cl/pucv/pregrado (14-12-2026). Cada carrera con PDF
  // «Plan de Estudio» trae su malla; Ingeniería Civil viene de su escuela. Las
  // menciones y especializaciones con plan propio son opciones aparte. Sin malla:
  // las que ya no están en esa lista. Fuentes: docs/mallas-pucv.md.
  pucv:[
    {n:'Ingeniería Civil',malla:'PUCV-INGENIERIA-CIVIL',alias:['Obras Civiles']},
    {n:'Arquitectura',malla:'PUCV-ARQUITECTURA',semestres:11},
    {n:'Diseño',malla:'PUCV-DISENO',semestres:10},
    {n:'Licenciatura en Arte',malla:'PUCV-LICENCIATURA-EN-ARTE',semestres:8,alias:['Arte']},
    {n:'Bachillerato en Ciencias',malla:'PUCV-BACHILLERATO-EN-CIENCIAS',semestres:4},
    {n:'Pedagogía en Matemáticas',malla:'PUCV-PEDAGOGIA-EN-MATEMATICAS',semestres:10},
    {n:'Licenciatura en Matemáticas',malla:'PUCV-LICENCIATURA-EN-MATEMATICAS',semestres:8},
    {n:'Pedagogía en Física y Ciencias Naturales',malla:'PUCV-PEDAGOGIA-EN-FISICA-Y-CIENCIAS-NATURALES',semestres:10},
    {n:'Licenciatura en Física',malla:'PUCV-LICENCIATURA-EN-FISICA',semestres:8},
    {n:'Licenciatura en Física mención Astronomía',malla:'PUCV-LICENCIATURA-EN-FISICA-MENCION-ASTRONOMIA',semestres:8,alias:['Astronomía']},
    {n:'Pedagogía en Biología y Ciencias Naturales',malla:'PUCV-PEDAGOGIA-EN-BIOLOGIA-Y-CIENCIAS-NATURALES',semestres:10},
    {n:'Licenciatura en Biología',malla:'PUCV-LICENCIATURA-EN-BIOLOGIA',semestres:8},
    {n:'Pedagogía en Química y Ciencias Naturales',malla:'PUCV-PEDAGOGIA-EN-QUIMICA-Y-CIENCIAS-NATURALES',semestres:10},
    {n:'Bioquímica',malla:'PUCV-BIOQUIMICA',semestres:10},
    {n:'Química Industrial',malla:'PUCV-QUIMICA-INDUSTRIAL',semestres:10},
    {n:'Química y Farmacia',malla:'PUCV-QUIMICA-Y-FARMACIA',semestres:11},
    {n:'Tecnología Médica mención Bioanálisis Clínico',malla:'PUCV-TECNOLOGIA-MEDICA-MENCION-BIOANALISIS-CLINICO',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Imagenología',malla:'PUCV-TECNOLOGIA-MEDICA-MENCION-IMAGENOLOGIA',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica mención Oftalmología',malla:'PUCV-TECNOLOGIA-MEDICA-MENCION-OFTALMOLOGIA',semestres:10,alias:['Tecnología Médica']},
    {n:'Kinesiología',malla:'PUCV-KINESIOLOGIA',semestres:10},
    {n:'Agronomía especialización Fruticultura',malla:'PUCV-AGRONOMIA-ESPECIALIZACION-FRUTICULTURA',semestres:10,alias:['Agronomía']},
    {n:'Agronomía especialización Gestión Ambiental',malla:'PUCV-AGRONOMIA-ESPECIALIZACION-GESTION-AMBIENTAL',semestres:10,alias:['Agronomía']},
    {n:'Agronomía especialización Hortalizas y Flores',malla:'PUCV-AGRONOMIA-ESPECIALIZACION-HORTALIZAS-Y-FLORES',semestres:10,alias:['Agronomía']},
    {n:'Agronomía especialización Viticultura y Enología',malla:'PUCV-AGRONOMIA-ESPECIALIZACION-VITICULTURA-Y-ENOLOGIA',semestres:10,alias:['Agronomía']},
    {n:'Geografía',malla:'PUCV-GEOGRAFIA',semestres:10},
    {n:'Oceanografía',malla:'PUCV-OCEANOGRAFIA',semestres:10},
    {n:'Biología Marina',malla:'PUCV-BIOLOGIA-MARINA',semestres:10},
    {n:'Contador Auditor',malla:'PUCV-CONTADOR-AUDITOR',semestres:10},
    {n:'Ingeniería Comercial',malla:'PUCV-INGENIERIA-COMERCIAL',semestres:10,alias:['Comercial']},
    {n:'Ingeniería en Administración de Negocios',malla:'PUCV-INGENIERIA-EN-ADMINISTRACION-DE-NEGOCIOS',semestres:8},
    {n:'Periodismo',malla:'PUCV-PERIODISMO',semestres:9},
    {n:'Trabajo Social',malla:'PUCV-TRABAJO-SOCIAL',semestres:10},
    {n:'Derecho',malla:'PUCV-DERECHO',semestres:10},
    {n:'Bachiller Canónico en Teología',malla:'PUCV-BACHILLER-CANONICO-EN-TEOLOGIA',semestres:10,alias:['Teología']},
    {n:'Licenciatura en Ciencias Religiosas y Estudios Pastorales',malla:'PUCV-LICENCIATURA-EN-CIENCIAS-RELIGIOSAS-Y-ESTUDIOS-PASTORALES',semestres:8},
    {n:'Licenciatura en Estudios Teológicos, Bíblicos y Diálogo Ecuménico'},
    {n:'Educación Parvularia',malla:'PUCV-EDUCACION-PARVULARIA',semestres:10,alias:['Párvulos']},
    {n:'Pedagogía en Educación Básica mención Ciencias Naturales',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-CIENCIAS-NATURALES',semestres:10,alias:['Educación Básica']},
    {n:'Pedagogía en Educación Básica mención Historia y Ciencias Sociales',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-HISTORIA-Y-CIENCIAS-SOCIALES',semestres:10,alias:['Educación Básica']},
    {n:'Pedagogía en Educación Básica mención Lenguaje y Comunicación',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-LENGUAJE-Y-COMUNICACION',semestres:10,alias:['Educación Básica']},
    {n:'Pedagogía en Educación Básica mención Matemáticas',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-MATEMATICAS',semestres:10,alias:['Educación Básica']},
    {n:'Pedagogía en Educación Especial mención Dificultades del Aprendizaje',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-ESPECIAL-MENCION-DIFICULTADES-DEL-APRENDIZAJE',semestres:10,alias:['Educación Diferencial']},
    {n:'Pedagogía en Educación Especial mención Discapacidad Intelectual',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-ESPECIAL-MENCION-DISCAPACIDAD-INTELECTUAL',semestres:10,alias:['Educación Diferencial']},
    {n:'Pedagogía en Inglés',malla:'PUCV-PEDAGOGIA-EN-INGLES',semestres:10},
    {n:'Interpretación Inglés-Español',malla:'PUCV-INTERPRETACION-INGLES-ESPANOL',semestres:9},
    {n:'Traducción Inglés-Español',malla:'PUCV-TRADUCCION-INGLES-ESPANOL',semestres:9},
    {n:'Pedagogía en Música',malla:'PUCV-PEDAGOGIA-EN-MUSICA',semestres:10},
    {n:'Licenciatura en Ciencias y Artes Musicales',malla:'PUCV-LICENCIATURA-EN-CIENCIAS-Y-ARTES-MUSICALES',semestres:8},
    {n:'Licenciatura en Ciencias y Artes Musicales mención Composición',malla:'PUCV-LICENCIATURA-EN-CIENCIAS-Y-ARTES-MUSICALES-MENCION-COMPOSICION',semestres:8,alias:['Composición']},
    {n:'Interpretación Musical mención Instrumento Principal',malla:'PUCV-INTERPRETACION-MUSICAL-MENCION-INSTRUMENTO-PRINCIPAL',semestres:9},
    {n:'Pedagogía en Filosofía',malla:'PUCV-PEDAGOGIA-EN-FILOSOFIA',semestres:10},
    {n:'Licenciatura en Filosofía',malla:'PUCV-LICENCIATURA-EN-FILOSOFIA',semestres:8},
    {n:'Pedagogía en Historia, Geografía y Ciencias Sociales',malla:'PUCV-PEDAGOGIA-EN-HISTORIA-GEOGRAFIA-Y-CIENCIAS-SOCIALES',semestres:10},
    {n:'Licenciatura en Historia',malla:'PUCV-LICENCIATURA-EN-HISTORIA',semestres:8},
    {n:'Pedagogía en Castellano y Comunicación',malla:'PUCV-PEDAGOGIA-EN-CASTELLANO-Y-COMUNICACION',semestres:10},
    {n:'Licenciatura en Lingüística y Literatura Hispanoamericana',malla:'PUCV-LICENCIATURA-EN-LINGUISTICA-Y-LITERATURA-HISPANOAMERICANA',semestres:8,alias:['Licenciatura en Lingüística y Literatura']},
    {n:'Licenciatura en Lingüística Aplicada',malla:'PUCV-LICENCIATURA-EN-LINGUISTICA-APLICADA',semestres:8,alias:['Licenciatura en Lingüística y Literatura']},
    {n:'Pedagogía en Educación Física',malla:'PUCV-PEDAGOGIA-EN-EDUCACION-FISICA',semestres:10},
    {n:'Psicología',malla:'PUCV-PSICOLOGIA',semestres:10},
    {n:'Prosecución de Estudios Profesor en Educación Media',malla:'PUCV-PROSECUCION-DE-ESTUDIOS-PROFESOR-EN-EDUCACION-MEDIA',semestres:3},
    {n:'Bachillerato en Ingeniería',malla:'PUCV-BACHILLERATO-EN-INGENIERIA',semestres:4},
    {n:'Ingeniería Civil Bioquímica',malla:'PUCV-INGENIERIA-CIVIL-BIOQUIMICA',semestres:11},
    {n:'Ingeniería Civil de Minas',malla:'PUCV-INGENIERIA-CIVIL-DE-MINAS',semestres:11,alias:['Minas']},
    {n:'Ingeniería Civil Eléctrica',malla:'PUCV-INGENIERIA-CIVIL-ELECTRICA',semestres:11},
    {n:'Ingeniería Civil Electrónica',malla:'PUCV-INGENIERIA-CIVIL-ELECTRONICA',semestres:11},
    {n:'Ingeniería Civil en Ciencia de Datos',malla:'PUCV-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS',semestres:11,alias:['Ciencia de Datos']},
    {n:'Ingeniería Civil en Construcción',malla:'PUCV-INGENIERIA-CIVIL-EN-CONSTRUCCION',semestres:11},
    {n:'Ingeniería Civil en Telecomunicaciones',malla:'PUCV-INGENIERIA-CIVIL-EN-TELECOMUNICACIONES',semestres:11},
    {n:'Ingeniería Civil en Transporte'},
    {n:'Ingeniería Civil Industrial',malla:'PUCV-INGENIERIA-CIVIL-INDUSTRIAL',semestres:11,alias:['Industrial']},
    {n:'Ingeniería Civil Informática',malla:'PUCV-INGENIERIA-CIVIL-INFORMATICA',semestres:11,alias:['Informática']},
    {n:'Ingeniería Civil Metalúrgica'},
    {n:'Ingeniería Civil Mecánica',malla:'PUCV-INGENIERIA-CIVIL-MECANICA',semestres:11},
    {n:'Ingeniería Civil Química',malla:'PUCV-INGENIERIA-CIVIL-QUIMICA',semestres:11},
    {n:'Ingeniería Eléctrica',malla:'PUCV-INGENIERIA-ELECTRICA',semestres:8},
    {n:'Ingeniería Electrónica',malla:'PUCV-INGENIERIA-ELECTRONICA',semestres:8},
    {n:'Ingeniería en Construcción',malla:'PUCV-INGENIERIA-EN-CONSTRUCCION',semestres:9},
    {n:'Ingeniería en Informática',malla:'PUCV-INGENIERIA-EN-INFORMATICA',semestres:8},
    {n:'Ingeniería Mecánica',malla:'PUCV-INGENIERIA-MECANICA',semestres:9},
    {n:'Ingeniería Civil en Construcción Plan Complementario',malla:'PUCV-INGENIERIA-CIVIL-EN-CONSTRUCCION-PLAN-COMPLEMENTARIO',semestres:2},
    {n:'Ingeniería Civil Mecánica Vespertina',alias:['Vespertino']},
    {n:'Ingeniería en Bioprocesos Plan Complementario',malla:'PUCV-INGENIERIA-EN-BIOPROCESOS-PLAN-COMPLEMENTARIO',semestres:2},
    {n:'Administración Pública',malla:'PUCV-ADMINISTRACION-PUBLICA',semestres:8},
    {n:'Administración Pública Vespertina',malla:'PUCV-ADMINISTRACION-PUBLICA-VESPERTINA',semestres:8,alias:['Vespertino']},
    {n:'Animación Digital',malla:'PUCV-ANIMACION-DIGITAL',semestres:8},
    {n:'Desarrollo de Videojuegos y Simulación Virtual',malla:'PUCV-DESARROLLO-DE-VIDEOJUEGOS-Y-SIMULACION-VIRTUAL',semestres:8,alias:['Videojuegos']},
    {n:'Fotografía Profesional',malla:'PUCV-FOTOGRAFIA-PROFESIONAL',semestres:8},
    {n:'Ilustración',malla:'PUCV-ILUSTRACION',semestres:8},
    {n:'Producción Musical',malla:'PUCV-PRODUCCION-MUSICAL',semestres:8},
    {n:'Publicidad',malla:'PUCV-PUBLICIDAD',semestres:8},
  ],
  // UCN: por ahora solo las tres carreras de la Escuela de Ingeniería en
  // Coquimbo, que es la única unidad que publica malla y programas en un
  // listado abierto. Llevan la sede porque Antofagasta dicta carreras del mismo
  // nombre con otro plan. Quien estudia otra carrera de la UCN la escribe, como
  // hasta ahora. Fuentes y decisiones: docs/mallas-ucn.md.
  ucn:[
    {n:'Ingeniería Civil en Computación e Informática (Coquimbo)',malla:'UCN-COQ-ICCI',alias:['ICCI','Informática','Computación']},
    {n:'Ingeniería Civil Industrial (Coquimbo)',malla:'UCN-COQ-ICI',alias:['ICI','Industrial']},
    {n:'Ingeniería en Tecnologías de Información (Coquimbo)',malla:'UCN-COQ-ITI',alias:['ITI','Informática']},
  ],
  // Las tres de la FEN no cambian: son las que ya eligieron cientos de cuentas.
  // El resto sale de admisionuchile.cl (sitemap de carreras y nombre de cada
  // ficha, leídos el 2026-11-26), salvo el Plan Común, que admisión no lista
  // como carrera aparte y se toma de ingenieria.uchile.cl/carreras/plan-comun.
  // Fuentes, PDF de malla y lo pendiente: docs/mallas-uchile.md.
  fen:[
    // Economía y Negocios
    {n:'Ingeniería Comercial',malla:'IC'},
    {n:'Ingeniería en Información y Control de Gestión',malla:'IICG',alias:['IICG','Control de Gestión']},
    {n:'Contador Auditor (plan 2026)',malla:'UCH-CA-2026',desdeIngreso:2026,alias:['Auditoría','Mod 1D']},
    {n:'Contador Auditor',malla:'UCH-CA-2020',hastaIngreso:2025,semestres:10,alias:['Auditoría']},
    {n:'Contador Auditor (plan 2013)',malla:'UCH-CA-2013',hastaIngreso:2019,semestres:10,alias:['Contador Auditor','Auditoría']},
    // Ciencias Físicas y Matemáticas. Se entra al Plan Común y la especialidad
    // se elige después: igual que los majors UC, las especialidades no salen
    // en el onboarding y se eligen desde Ajustes (Lucas, 2026-11-23).
    {n:'Plan Común de Ingeniería y Ciencias (FCFM)',malla:'UCH-PLAN-COMUN',desdeIngreso:2019,alias:['Plan Común','Ingeniería y Ciencias','Ingeniería','FCFM','Beauchef']},
    {n:'Ingeniería Civil',malla:'UCH-CIVIL',desdeIngreso:2019,soloAjustes:true,alias:['FCFM','Obras Civiles']},
    {n:'Ingeniería Civil · Mención Estructura, Construcción y Geotecnia',malla:'UCH-CIVIL-ESTRUCTURAS',desdeIngreso:2019,soloAjustes:true,alias:['FCFM','Estructuras']},
    {n:'Ingeniería Civil · Mención Hidráulica, Sanitaria y Ambiental',malla:'UCH-CIVIL-HIDRAULICA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Ingeniería Civil · Mención Transporte',malla:'UCH-CIVIL-TRANSPORTE',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Ingeniería Civil de Minas',malla:'UCH-MINAS',desdeIngreso:2019,soloAjustes:true,alias:['FCFM','Minería']},
    {n:'Ingeniería Civil Eléctrica',malla:'UCH-ELECTRICA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Ingeniería Civil en Biotecnología',malla:'UCH-BIOTECNOLOGIA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Ingeniería Civil en Computación',malla:'UCH-COMPUTACION',desdeIngreso:2019,soloAjustes:true,alias:['FCFM','Informática','Computación']},
    {n:'Ingeniería Civil Industrial',malla:'UCH-INDUSTRIAL',desdeIngreso:2019,soloAjustes:true,alias:['FCFM','Industrial']},
    {n:'Ingeniería Civil Matemática',malla:'UCH-MATEMATICA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Ingeniería Civil Mecánica',malla:'UCH-MECANICA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Ingeniería Civil Química',malla:'UCH-QUIMICA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Geofísica',malla:'UCH-GEOFISICA',soloAjustes:true,alias:['FCFM']},
    {n:'Geología',malla:'UCH-GEOLOGIA',desdeIngreso:2019,soloAjustes:true,alias:['FCFM']},
    {n:'Licenciatura en Ciencias con mención en Astronomía',malla:'UCH-ASTRONOMIA',soloAjustes:true,alias:['FCFM','Astronomía']},
    {n:'Licenciatura en Ciencias con mención en Física (FCFM)',malla:'UCH-FISICA',soloAjustes:true,alias:['Física','Beauchef']},
    // Medicina
    {n:'Medicina',malla:'UCH-MEDICINA',semestres:14},
    {n:'Enfermería',malla:'UCH-ENFERMERIA',semestres:10},
    {n:'Fonoaudiología',malla:'UCH-FONOAUDIOLOGIA',semestres:10},
    {n:'Kinesiología',malla:'UCH-KINESIOLOGIA',semestres:10},
    {n:'Nutrición y Dietética',malla:'UCH-NUTRICION',semestres:10,alias:['Nutrición']},
    {n:'Obstetricia y Puericultura',malla:'UCH-OBSTETRICIA',semestres:10,alias:['Obstetricia']},
    {n:'Tecnología Médica',malla:'UCH-TECMED',semestres:10},
    {n:'Tecnología Médica · Mención Bioanálisis Clínico Molecular, Hematología y Medicina Transfusional',malla:'UCH-TECMED-BIOANALISIS',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica · Mención Imagenología y Física Médica',malla:'UCH-TECMED-IMAGENOLOGIA',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica · Mención Morfofisiopatología y Citodiagnóstico',malla:'UCH-TECMED-MORFO',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica · Mención Oftalmología y Optometría',malla:'UCH-TECMED-OFTALMOLOGIA',semestres:10,alias:['Tecnología Médica']},
    {n:'Tecnología Médica · Mención Otorrinolaringología',malla:'UCH-TECMED-OTORRINO',semestres:10,alias:['Tecnología Médica']},
    {n:'Terapia Ocupacional',malla:'UCH-TERAPIA-OCUPACIONAL',semestres:10},
    // Derecho
    {n:'Derecho (ingreso desde 2022)',malla:'UCH-DERECHO',desdeIngreso:2022,alias:['Derecho','Ciencias Jurídicas y Sociales']},
    {n:'Derecho',malla:'UCH-DERECHO-2002',hastaIngreso:2021,semestres:10,alias:['Ciencias Jurídicas y Sociales']},
    // Ciencias Sociales
    {n:'Antropología - Arqueología',malla:'UCH-ANTROPOLOGIA',semestres:10,alias:['Antropología','Arqueología','Antropología Social','Antropología Física']},
    {n:'Psicología',malla:'UCH-PSICOLOGIA',semestres:10},
    {n:'Sociología',malla:'UCH-SOCIOLOGIA',semestres:10},
    {n:'Trabajo Social',malla:'UCH-TRABAJO-SOCIAL',semestres:10},
    {n:'Pedagogía en Educación Parvularia',malla:'UCH-PED-PARVULARIA',semestres:10,alias:['Educación Parvularia','Pedagogía']},
    {n:'Pedagogía en Educación Especial',malla:'UCH-PED-ESPECIAL',semestres:10,alias:['Educación Diferencial','Pedagogía']},
    {n:'Pedagogía en Educación Física',malla:'UCH-PED-FISICA',semestres:10,alias:['Pedagogía']},
    // Ciencias Químicas y Farmacéuticas
    {n:'Bioquímica',malla:'UCH-BIOQUIMICA',semestres:11},
    {n:'Ingeniería en Alimentos',malla:'UCH-ALIMENTOS',semestres:11},
    {n:'Química',malla:'UCH-QUIMICA-CIENCIAS',semestres:11},
    {n:'Química y Farmacia',malla:'UCH-QYF',semestres:11,alias:['Farmacia']},
    // Ciencias
    {n:'Biología con mención en Medio Ambiente',malla:'UCH-BIOLOGIA-AMBIENTE',semestres:10,alias:['Biología Ambiental']},
    {n:'Ingeniería en Biotecnología Molecular',malla:'UCH-BIOTEC-MOLECULAR',semestres:10,alias:['Biotecnología']},
    {n:'Química Ambiental',malla:'UCH-QUIMICA-AMBIENTAL',semestres:10},
    {n:'Licenciatura en Ciencias con mención en Biología',malla:'UCH-LIC-BIOLOGIA',semestres:8,alias:['Biología']},
    {n:'Licenciatura en Ciencias con mención en Física (Facultad de Ciencias)',malla:'UCH-LIC-FISICA-CIENCIAS',semestres:8,alias:['Física']},
    {n:'Licenciatura en Ciencias con mención en Matemáticas',malla:'UCH-LIC-MATEMATICAS',semestres:8,alias:['Matemáticas']},
    {n:'Licenciatura en Ciencias con mención en Química',malla:'UCH-LIC-QUIMICA',semestres:8},
    {n:'Pedagogía en Educación Media en Biología y Química',malla:'UCH-PED-BIOLOGIA-QUIMICA',semestres:10,alias:['Pedagogía']},
    {n:'Pedagogía en Educación Media en Matemáticas y Física',malla:'UCH-PED-MATEMATICAS-FISICA',semestres:10,alias:['Pedagogía']},
    // Filosofía y Humanidades
    {n:'Licenciatura en Filosofía',malla:'UCH-FILOSOFIA',semestres:8,alias:['Filosofía']},
    {n:'Licenciatura en Historia',malla:'UCH-HISTORIA',semestres:8,alias:['Historia']},
    {n:'Licenciatura en Lingüística y Literatura',malla:'UCH-LING-LITERATURA',semestres:8,alias:['Literatura','Lingüística']},
    {n:'Licenciatura en Lingüística y Literatura Inglesas',malla:'UCH-LING-INGLESAS',semestres:8,alias:['Inglés','Literatura Inglesa']},
    {n:'Pedagogía en Educación Básica',malla:'UCH-PED-BASICA',semestres:10,alias:['Pedagogía','Educación Básica']},
    {n:'Pedagogía en Educación Media en Asignaturas Científico-Humanistas',malla:'UCH-PED-MEDIA',semestres:3,alias:['Pedagogía','PEMACH']},
    {n:'Estudios Internacionales',malla:'UCH-ESTUDIOS-INTERNACIONALES',semestres:10},
    // Gobierno
    {n:'Administración Pública',malla:'UCH-ADM-PUBLICA',semestres:10},
    {n:'Ciencia Política',malla:'UCH-CIENCIA-POLITICA',semestres:10},
    // Comunicación e Imagen
    {n:'Periodismo',malla:'UCH-PERIODISMO',semestres:10},
    {n:'Cine y Televisión',malla:'UCH-CINE',semestres:10,alias:['Cine']},
    // Arquitectura y Urbanismo
    {n:'Arquitectura',malla:'UCH-ARQUITECTURA',semestres:11},
    {n:'Diseño',malla:'UCH-DISENO',semestres:10},
    {n:'Geografía',malla:'UCH-GEOGRAFIA',semestres:10},
    // Artes
    {n:'Actuación Teatral',malla:'UCH-ACTUACION',semestres:10,alias:['Teatro','Actuación']},
    {n:'Danza',malla:'UCH-DANZA',semestres:10},
    {n:'Diseño Teatral',malla:'UCH-DISENO-TEATRAL',semestres:10},
    {n:'Ingeniería en Sonido',malla:'UCH-SONIDO',semestres:10,alias:['Sonido']},
    {n:'Interpretación Musical',malla:'UCH-INTERPRETACION-MUSICAL',semestres:14,alias:['Música']},
    {n:'Interpretación Musical · Guitarra',malla:'UCH-IM-GUITARRA',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Piano',malla:'UCH-IM-PIANO',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Canto',malla:'UCH-IM-CANTO',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Vientos',malla:'UCH-IM-VIENTOS',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Cuerdas Frotadas',malla:'UCH-IM-CUERDAS',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Arpa',malla:'UCH-IM-ARPA',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Percusión',malla:'UCH-IM-PERCUSION',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Interpretación Musical · Órgano',malla:'UCH-IM-ORGANO',semestres:14,alias:['Interpretación Musical','Música']},
    {n:'Teoría de la Música',malla:'UCH-TEORIA-MUSICA',semestres:12,alias:['Música']},
    {n:'Licenciatura en Artes con mención en Artes Visuales',malla:'UCH-ARTES-VISUALES',semestres:8,alias:['Artes Visuales','Arte']},
    {n:'Licenciatura en Artes con mención en Composición Musical',malla:'UCH-COMPOSICION',semestres:12,alias:['Composición','Música']},
    {n:'Licenciatura en Artes con mención en Teoría e Historia del Arte',malla:'UCH-TEORIA-HISTORIA-ARTE',semestres:8,alias:['Historia del Arte','Arte']},
    // Ciencias Agronómicas y Ambientales
    {n:'Ingeniería Agronómica',malla:'UCH-AGRONOMIA',semestres:10,alias:['Agronomía']},
    {n:'Ingeniería en Recursos Naturales Renovables',malla:'UCH-RNR',semestres:10,alias:['Recursos Naturales']},
    // Ciencias Forestales y de la Conservación de la Naturaleza
    {n:'Ingeniería Forestal',malla:'UCH-FORESTAL',semestres:10,alias:['Forestal']},
    {n:'Ingeniería en Recursos Hídricos',malla:'UCH-RECURSOS-HIDRICOS',semestres:10},
    // Ciencias Veterinarias y Pecuarias
    {n:'Medicina Veterinaria',malla:'UCH-VETERINARIA',semestres:10,alias:['Veterinaria']},
    // Odontología
    {n:'Odontología',malla:'UCH-ODONTOLOGIA',semestres:12,alias:['Dental']},
    // Programa Académico de Bachillerato
    {n:'Programa Académico de Bachillerato',malla:'UCH-BACHILLERATO',semestres:4,alias:['Bachillerato']},
    {n:'Programa Académico de Bachillerato · Ciencias Naturales y Exactas',malla:'UCH-BACHILLERATO-CIENCIAS',semestres:4,alias:['Bachillerato']},
    {n:'Programa Académico de Bachillerato · Humanidades y Ciencias Sociales',malla:'UCH-BACHILLERATO-HUMANIDADES',semestres:4,alias:['Bachillerato']},
  ],
  uc:[
    // Sinónimos de búsqueda: admision.uc.cl/carreras/ingenieria/ y /actuacion/.
    {n:'Ingeniería Civil',malla:'ING-PC',alias:['Ingeniería','Ingeniería Plan Común','Ingeniería Civil Plan Común','Plan Común de Ingeniería']},
    // Majors de Ingeniería con malla oficial de SIDING (mallas-uc.js). Quien ya
    // eligió «Ingeniería» (ING-PC) no cambia: puede pasarse a su major en Ajustes.
    // `soloAjustes`: no aparecen en el onboarding. Quien llega es casi siempre
    // novato, todavía no tiene major, y ver 21 opciones lo confunde (Lucas,
    // 2026-11-23). El major se elige después, desde Ajustes.
    {n:'Ingeniería Civil · Major en Computación (Track Computación)',malla:'UC-ING-COMPUTACION',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Computación (Track Sistemas de Información)',malla:'UC-ING-COMPUTACION-SI',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Geociencias',malla:'UC-ING-GEOCIENCIAS',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Biológica',malla:'UC-ING-BIOLOGICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Biomédica (General)',malla:'UC-ING-BIOMEDICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Biomédica (Premedicina)',malla:'UC-ING-BIOMEDICA-PREMEDICINA',desdeIngreso:2023,soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Civil',malla:'UC-ING-CIVIL',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Eléctrica',malla:'UC-ING-ELECTRICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Estructural',malla:'UC-ING-ESTRUCTURAL',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Geotécnica',malla:'UC-ING-GEOTECNICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Matemática',malla:'UC-ING-MATEMATICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Mecánica',malla:'UC-ING-MECANICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Minera',malla:'UC-ING-MINERA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Química',malla:'UC-ING-QUIMICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería Robótica',malla:'UC-ING-ROBOTICA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería de Construcción',malla:'UC-ING-CONSTRUCCION',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería de Sistemas de Transporte',malla:'UC-ING-TRANSPORTE',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería de Software',malla:'UC-ING-SOFTWARE',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Investigación Operativa',malla:'UC-ING-INVESTIGACION-OPERATIVA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería y Arquitectura',malla:'UC-ING-ARQUITECTURA',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería y Ciencias Ambientales',malla:'UC-ING-AMBIENTAL',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería, Diseño e Innovación (Track Diseño)',malla:'UC-ING-DISENO-TRACK-DISENO',soloAjustes:true},
    {n:'Ingeniería Civil · Major en Ingeniería, Diseño e Innovación',malla:'UC-ING-DISENO',soloAjustes:true},
    {n:'Actuación',malla:'UC-ACTUACION',alias:['Teatro']},
    {n:'Administración Pública',malla:'UC-ADMINISTRACION-PUBLICA'},
    {n:'Agronomía',malla:'UC-AGRONOMIA'},
    {n:'Antropología',malla:'UC-ANTROPOLOGIA'},
    {n:'Arqueología',malla:'UC-ARQUEOLOGIA'},
    {n:'Arquitectura',malla:'UC-ARQUITECTURA'},
    {n:'Arte',malla:'UC-ARTE'},
    {n:'Astronomía',malla:'UC-ASTRONOMIA'},
    {n:'Bachillerato Inicia en Ciencias Naturales y Matemática',malla:'UC-BACHILLERATO-EN-CIENCIAS-NATURALES-Y-MATEMATICA'},
    {n:'Bachillerato Inicia en Ciencias Naturales y Matemática - Campus Villarrica',malla:'UC-BACHILLERATO-INICIA-EN-CIENCIAS-NATURALES-Y-MATEMATICA-CAMPUS-VILLARRICA'},
    {n:'Bachillerato Inicia en Ciencias Sociales',malla:'UC-BACHILLERATO-INICIA-EN-CIENCIAS-SOCIALES'},
    {n:'Bachillerato Inicia en Ciencias Sociales - Campus Villarrica',malla:'UC-BACHILLERATO-INICIA-EN-CIENCIAS-SOCIALES-CAMPUS-VILLARRICA'},
    {n:'Biología',malla:'UC-BIOLOGIA'},
    {n:'Biología Marina',malla:'UC-BIOLOGIA-MARINA'},
    {n:'Bioquímica',malla:'UC-BIOQUIMICA'},
    {n:'Ciencia Política',malla:'UC-CIENCIA-POLITICA'},
    {n:'College Artes y Humanidades',malla:'UC-COLLEGE-ARTES-Y-HUMANIDADES'},
    {n:'College Ciencias Naturales y Matemáticas',malla:'UC-COLLEGE-CIENCIAS-NATURALES-Y-MATEMATICAS'},
    {n:'College Ciencias Sociales',malla:'UC-COLLEGE-CIENCIAS-SOCIALES'},
    {n:'Construcción Civil',malla:'UC-CONSTRUCCION-CIVIL'},
    {n:'Derecho',malla:'UC-DERECHO'},
    {n:'Dirección Audiovisual',malla:'UC-DIRECCION-AUDIOVISUAL'},
    {n:'Diseño',malla:'UC-DISENO'},
    {n:'Enfermería',malla:'UC-ENFERMERIA'},
    {n:'Estadística',malla:'UC-ESTADISTICA'},
    {n:'Estética',malla:'UC-ESTETICA'},
    {n:'Filosofía',malla:'UC-FILOSOFIA'},
    {n:'Física',malla:'UC-FISICA'},
    {n:'Fonoaudiología',malla:'UC-FONOAUDIOLOGIA'},
    {n:'Geografía',malla:'UC-GEOGRAFIA'},
    {n:'Historia',malla:'UC-HISTORIA'},
    {n:'Ingeniería Comercial',malla:'COM'},
    {n:'Ingeniería en Recursos Naturales',malla:'UC-INGENIERIA-EN-RECURSOS-NATURALES'},
    {n:'Ingeniería Forestal',malla:'UC-INGENIERIA-FORESTAL'},
    {n:'Interpretación Musical',malla:'UC-INTERPRETACION-MUSICAL'},
    {n:'Kinesiología',malla:'UC-KINESIOLOGIA'},
    {n:'Letras Hispánicas',malla:'UC-LETRAS-HISPANICAS'},
    {n:'Letras Inglesas',malla:'UC-LETRAS-INGLESAS'},
    {n:'Licenciatura en Ingeniería en Ciencia de Datos',malla:'UC-LICENCIATURA-EN-INGENIERIA-EN-CIENCIA-DE-DATOS'},
    {n:'Licenciatura en Ingeniería en Ciencia de la Computación',malla:'UC-LICENCIATURA-EN-INGENIERIA-EN-CIENCIA-DE-LA-COMPUTACION'},
    {n:'Matemática',malla:'UC-MATEMATICA'},
    {n:'Medicina',malla:'UC-MEDICINA'},
    {n:'Medicina Veterinaria',malla:'UC-MEDICINA-VETERINARIA'},
    {n:'Música',malla:'UC-MUSICA'},
    {n:'Nutrición y Dietética',malla:'UC-NUTRICION-Y-DIETETICA'},
    {n:'Odontología',malla:'UC-ODONTOLOGIA'},
    {n:'Pedagogía en Educación Especial',malla:'UC-PEDAGOGIA-EN-EDUCACION-ESPECIAL'},
    {n:'Pedagogía en Educación Física y Salud para Educación Básica y Media',malla:'UC-PEDAGOGIA-EN-EDUCACION-FISICA-Y-SALUD-PARA-EDUCACION-BASICA-Y-MEDIA'},
    {n:'Pedagogía en Educación General Básica - Santiago',malla:'UC-PEDAGOGIA-GENERAL-BASICA-SANTIAGO'},
    {n:'Pedagogía en Educación Media',malla:'UC-PEDAGOGIA-EN-EDUCACION-MEDIA'},
    {n:'Pedagogía en Educación Media en Ciencias Naturales y Biología',malla:'UC-PEDAGOGIA-EN-EDUCACION-MEDIA-EN-CIENCIAS-NATURALES-Y-BIOLOGIA'},
    {n:'Pedagogía en Educación Media en Física',malla:'UC-PEDAGOGIA-MEDIA-EN-FISICA'},
    {n:'Pedagogía en Educación Media en Matemática',malla:'UC-PEDAGOGIA-MEDIA-EN-MATEMATICA'},
    {n:'Pedagogía en Educación Media en Química',malla:'UC-PEDAGOGIA-MEDIA-EN-QUIMICA'},
    {n:'Pedagogía en Educación Parvularia - Santiago',malla:'UC-PEDAGOGIA-EN-EDUCACION-PARVULARIA-SANTIAGO'},
    {n:'Pedagogía en Educación Parvularia - Villarrica',malla:'UC-PEDAGOGIA-EN-EDUCACION-PARVULARIA-VILLARRICA'},
    {n:'Pedagogía en Inglés para Educación Básica y Media',malla:'UC-PEDAGOGIA-EN-INGLES-PARA-EDUCACION-BASICA-Y-MEDIA'},
    {n:'Pedagogía en Religión Católica',malla:'UC-PEDAGOGIA-EN-RELIGION-CATOLICA'},
    {n:'Pedagogía General Básica - Campus Villarrica',malla:'UC-PEDAGOGIA-GENERAL-BASICA-CAMPUS-VILLARRICA'},
    {n:'Periodismo',malla:'UC-PERIODISMO'},
    {n:'Planificación Urbana',malla:'UC-PLANIFICACION-URBANA'},
    {n:'Programa de Pedagogía para Profesionales',malla:'UC-PROGRAMA-DE-PEDAGOGIA-PARA-PROFESIONALES'},
    {n:'Psicología',malla:'UC-PSICOLOGIA'},
    {n:'Publicidad',malla:'UC-PUBLICIDAD'},
    {n:'Química',malla:'UC-QUIMICA'},
    {n:'Química y Farmacia',malla:'UC-QUIMICA-Y-FARMACIA'},
    {n:'Sociología',malla:'UC-SOCIOLOGIA'},
    {n:'Teología',malla:'UC-TEOLOGIA'},
    {n:'Terapia Ocupacional',malla:'UC-TERAPIA-OCUPACIONAL'},
    {n:'Trabajo Social',malla:'UC-TRABAJO-SOCIAL'},
  ],
};

const CARRERAS_UBB=Object.fromEntries(CARRERAS_DECLARABLES.ubio.map(({malla,n})=>[malla,n]));

// Escuela de Ingeniería Civil UBB, Concepción (código de admisión 29021).
// La malla histórica cubre los ingresos 2014–2025. El Plan 3 parte en 2026.
// Diagramas oficiales: https://eic.ubiobio.cl/malla/
const MALLAS_UBB={
  'UBB-CIVIL-2014-2025':{
    1:['Cálculo Diferencial','Álgebra y Trigonometría','Introducción a las Ciencias de la Ingeniería',
      'Introducción a la Ingeniería Civil','Química General','Formación Integral'],
    2:['Cálculo Integral','Álgebra Lineal','Física Mecánica','Algoritmos y Programación para Ingeniería Civil','Inglés Comunicacional I'],
    3:['Cálculo Multivariable','Electromagnetismo','Tecnología de los Materiales','Dibujo Asistido por Computador','Inglés Comunicacional II'],
    4:['Cálculo Vectorial','Ecuaciones Diferenciales','Estática','Electrotécnica','Topografía','Inglés Comunicacional III'],
    5:['Estadística','Termodinámica','Mecánica de Sólidos','Economía','Formación Integral','Inglés Comunicacional IV'],
    6:['Optimización Lineal','Mecánica de Fluidos','Métodos de Simulación en Ingeniería','Análisis de Estructuras',
      'Introducción a la Ingeniería Ambiental','Expresión Oral y Escrita','Práctica de Inserción'],
    7:['Métodos de Estadística en Ingeniería','Sistemas Hidráulicos','Geología','Fundamentos de Hormigón Armado',
      'Gestión de Empresas','Responsabilidad Social','Formación Integral'],
    8:['Planificación y Control de Proyectos de Ingeniería','Fundamentos de Ingeniería Vial','Mecánica de Suelos',
      'Análisis de Sistemas de Transporte','Técnicas y Procesos Constructivos','Liderazgo y Emprendimiento','Formación Integral'],
    9:['Ingeniería Antisísmica','Fundaciones','Hidrología','Asignatura Electiva I','Formulación y Evaluación de Proyectos','Formación Integral'],
    10:['Estructuras Metálicas','Tratamiento de Aguas','Asignatura Electiva II','Asignatura Electiva III','Práctica Profesional'],
    11:['Asignatura Electiva IV','Proyecto de Título','Formación Integral Profesional'],
  },
  'UBB-CIVIL-2026':{
    1:['Fundamentos de Cálculo para Ingeniería','Álgebra para Ingeniería','Química','Introducción a la Ingeniería',
      'Fundamentos de la Ingeniería Civil','Formación Integral Complementaria'],
    2:['Cálculo Diferencial e Integral','Álgebra Lineal','Física Mecánica','Representación Gráfica de Obras Civiles',
      'Ingeniería y Sostenibilidad','Inglés Comunicacional I'],
    3:['Cálculo Multivariable','Electromagnetismo Aplicado','Estática','Tecnología de Materiales','Algoritmos y Programación','Inglés Comunicacional II'],
    4:['Estadística y Probabilidades','Ecuaciones Diferenciales','Termodinámica','Geomática','Análisis Numérico de Datos','Inglés Comunicacional III'],
    5:['Mecánica de Fluidos','Mecánica de Sólidos','Métodos de Optimización','Geotecnia','Economía','Inglés Comunicacional IV'],
    6:['Sistemas Hidráulicos','Análisis de Estructuras','Sistemas de Transporte','Mecánica de Suelos',
      'Construcción y Planificación','Formación Integral Complementaria','Práctica de Inserción'],
    7:['Hidrología','Dinámica de Estructuras','Estructuras de Hormigón Armado','Ingeniería Vial','Evaluación de Proyectos','Gestión de la Construcción'],
    8:['Ingeniería Básica','Estructuras Metálicas','Fundaciones','Electivo I','Electivo II',
      'Seminario de Ciencias de la Ingeniería','Práctica Profesional'],
    9:['Tratamiento de Aguas','Proyecto de Ingeniería','Electivo III','Electivo IV',
      'Innovación y Transferencia Tecnológica','Formación Integral Complementaria'],
    10:['Electivo V','Habilitación Profesional'],
  },
};

// Cada major de Ingeniería UC cursa el mismo plan común: hereda de ING-PC los
// programas oficiales y las siglas, y solo cambia la malla que se sugiere.
// Un código que no está acá se representa a sí mismo.
const CARRERA_BASE_UC=Object.fromEntries(CARRERAS_DECLARABLES.uc
  .filter(c=>typeof c.malla==='string'&&c.malla.startsWith('UC-ING-'))
  .map(c=>[c.malla,'ING-PC']));
const CARRERAS_UC={'ING-PC':'Ingeniería Civil','COM':'Ingeniería Comercial','UC-MEDICINA':'Medicina','OTRA':'Otra carrera'};

// Medicina UC, resoluciones VRA 035/2019 y 098/2023. Los dos diagramas oficiales
// (admisión 2018 y 2025) coinciden para los ramos y créditos del cuadro:
// https://registrosacademicos.uc.cl/wp-content/uploads/2024/04/m_140002_2018.pdf
// https://registrosacademicos.uc.cl/wp-content/uploads/2024/06/m_140002_2025.pdf
// Nombres, siglas y créditos cotejados en BuscaCursos UC, 2026-1 y 2026-2.
// El cuadro abrevia MED612; la resolución y la oferta confirman MED612A.
// Los paréntesis distinguen homónimos conforme a la convención del catálogo.
// Los 40 créditos de electivos y Teología se eligen aparte. Los requisitos
// VRA100C, VRA2000 y (admisión 2025) VRA4000 no son ramos que precargar con nota.
const RAMOS_MALLA_UC_MEDICINA={
  1:[
    ['Bases y Fundamentos de la Medicina I','MED107A',10],
    ['Química (QIM201M)','QIM201M',10],
    ['Psicología Médica','MED109A',5],
    ['Física (FIS119M)','FIS119M',10],
    ['Razonamiento Matemático','MAT1033',10],
  ],
  2:[
    ['Bases y Fundamentos de la Medicina II','MED108A',10],
    ['Morfología I','MED111A',5],
    ['Biología Molecular de la Célula (BIO239M)','BIO239M',15],
    ['Bioestadística (MED104B)','MED104B',5],
    ['Integrado Ciencias Médicas I','MED110A',5],
  ],
  3:[
    ['Morfología II (MED212A)','MED212A',15],
    ['Inmunología y Genética','MED208A',5],
    ['Antropología y Ética','MED207A',10],
    ['Salud Pública (MED206A)','MED206A',5],
    ['Integrado Ciencias Médicas II','MED209A',5],
  ],
  4:[
    ['Morfología III','MED213A',15],
    ['Bases y Mecanismos de la Enfermedad I','MED214A',30],
    ['Integrado Ciencias Médicas III','MED210A',5],
  ],
  5:[
    ['Clínica I','MED308A',15],
    ['Microbiología Médica (MED306B)','MED306B',5],
    ['Farmacología Médica (MED307B)','MED307B',5],
    ['Bases y Mecanismos de la Enfermedad II','MED310B',15],
    ['Integrado Ciencias Médicas IV','MED311A',5],
  ],
  6:[
    ['Clínica II','MED309A',40],
    ['Integrado Ciencias Médicas V','MED312A',5],
  ],
  7:[
    ['Clínica III','MED404A',40],
    ['Integrado Ciencias Médicas VI','MED405A',5],
  ],
  8:[
    ['Integrado Quirúrgico','MED407A',15],
    ['Medicina Adulto','MED409A',15],
    ['Neurociencias (MED408A)','MED408A',15],
    ['Integrado Ciencias Médicas VII','MED406A',5],
  ],
  9:[
    ['Pediatría y Cirugía Infantil','MED504B',15],
    ['Obstetricia y Ginecología (MED505B)','MED505B',15],
    ['Bases de la Práctica Profesional','MED508A',10],
    ['Integrado Ciencias Médicas VIII','MED509A',5],
  ],
  // Distribución de referencia del diagrama. Las inscripciones de internados
  // de 10° y 11° se organizan entre ambos semestres según la resolución.
  10:[
    ['Internado de Cirugía (MED601B)','MED601B',25],
    ['Internado de Medicina Interna (MED602B)','MED602B',25],
    ['Internado de Urgencias (MED606A)','MED606A',15],
  ],
  11:[
    ['Internado de Obstetricia y Ginecología (MED603B)','MED603B',25],
    ['Internado de Pediatría (MED604B)','MED604B',25],
    ['Internado de Dermatología','MED611A',5],
    ['Internado de Otorrinolaringología','MED607A',5],
  ],
  12:[
    ['Internado Medicina Familiar','MED605A',20],
    ['Internado de Neuropsiquiatría Clínica','MED608A',20],
    ['Internado de Oftalmología','MED609A',5],
    ['Internado de Profundización','MED612A',5],
    ['Internado Electivo (MED610A)','MED610A',5],
  ],
};
// Plan común de Ingeniería UC, currículum C2022. Los nombres y los créditos
// salen del catálogo oficial vía la API de mallas.ing.uc.cl (la herramienta de
// la propia Escuela), no de una imagen ni de memoria.
//
// QUÉ ENTRA Y QUÉ NO. Son los ramos que TODO estudiante de Ingeniería cursa,
// sin importar su major. Se obtuvieron intersectando los planes generados para
// seis majors distintos (Estructural, Computación, Construcción, Ambiental,
// Transporte y Geotécnica): lo que aparece en los seis es plan común, lo que
// difiere ya es del major.
//
// Del 4° semestre en adelante los majors divergen: EYP1113 y las tres Físicas
// con su laboratorio son lo único que sigue siendo de todos. Por eso la malla
// llega hasta ahí y no más — poner ramos de un major como si fueran de todos
// sería exactamente el tipo de dato plausible e inventado que no va.
//
// Los optativos (de ciencias, de exploración de majors) y los minors tampoco
// entran: son una elección, no un ramo. Mismo criterio que en FEN, donde los
// electivos se agregan a mano.
//
// Los laboratorios van con nombre propio aunque valgan 0 créditos: llevan nota
// y el estudiante los necesita en la app.
const MALLA_UC={
  'ING-PC':{
    1:['Cálculo I','Álgebra Lineal','Química para Ingeniería','Desafíos de la Ingeniería','Filosofía: ¿Para Qué?'],
    2:['Cálculo II','Dinámica','Laboratorio de Dinámica','Introducción a la Programación'],
    3:['Cálculo III','Ecuaciones Diferenciales','Termodinámica','Laboratorio de Termodinámica','Introducción a la Economía','Práctica I'],
    4:['Probabilidades y Estadística','Electricidad y Magnetismo','Laboratorio de Electricidad y Magnetismo'],
  },
  // Ing. Comercial UC, malla 2025 oficial (economiayadministracion.uc.cl,
  // assets/uploads/2025/07/malla-2025-1.pdf). Los ocho primeros semestres son
  // comunes: la mención —Economía o Administración— recién separa la malla en
  // IX y X, así que hasta 8° todos cursan lo mismo.
  //
  // La entrada anterior tenía un solo semestre y con errores: ponía Empresas y
  // Legislación y el curso Filosófico en 1°, cuando el oficial los tiene en 7° y
  // en 2°.
  //
  // Fuera quedan los que son una ELECCIÓN, no un ramo: los OPR (optativos de
  // profundización), los electivos en otra disciplina y el curso Teológico, que
  // es un área con muchos cursos posibles. El Filosófico sí entra con nombre
  // propio porque el plan fija FIL2001, no deja elegir.
  'COM':{
    1:['Cálculo I','Introducción a la Microeconomía','Contabilidad','Comportamiento Organizacional'],
    2:['Probabilidad y Estadística','Introducción al Álgebra Lineal','Cálculo II','Introducción a la Macroeconomía','Filosofía: ¿Para Qué?'],
    3:['Inferencia Estadística','Aplicaciones Matemáticas para Economía y Negocios','Análisis Económico: La Experiencia Chilena','Fundamentos de Finanzas'],
    4:['Econometría','Microeconomía I','Estrategia de la Organización','Fundamentos de Marketing'],
    5:['Introducción a la Programación','Microeconomía II','Macroeconomía I','Teoría Financiera'],
    6:['Estrategia Competitiva','Competencia y Mercado','Contabilidad de Costos','Ética, Economía y Empresa','Marketing Analytics'],
    7:['Empresas y Legislación','Macroeconomía II','Contabilidad Gerencial','Dirección de Personas'],
    8:['Práctica Social'],
  },
  'UC-MEDICINA':Object.fromEntries(Object.entries(RAMOS_MALLA_UC_MEDICINA)
    .map(([semestre,ramos])=>[semestre,ramos.map(([nombre])=>nombre)])),
};
// Carreras UAI — sin mallas verificadas todavía, el estudiante arma sus ramos
const CARRERAS_UAI={'ING':'Ingeniería Civil','COM-UAI':'Ingeniería Comercial','DER-UAI':'Derecho','PSI':'Psicología','OTRA':'Otra carrera'};
const CARRERAS_UANDES={'ING-UA':'Ingeniería Civil','COM-UA':'Ingeniería Comercial','DER-UA':'Derecho','MED-UA':'Medicina','PSI-UA':'Psicología','OTRA':'Otra carrera'};

// Dónde sacar el texto para "Pegar mi avance curricular". Una universidad sin
// entrada acá no ofrece la opción.
// Mi UC enlaza a la portada del sistema, que inicia la sesión antes de mostrar
// el formulario de consulta. La descarga depende del programa elegido.
const AVANCE_CURRICULAR={uc:{portal:'Mi UC',ficha:'ficha académica acumulada',
  url:'https://seguimientocurricular.uc.cl/',sistema:'Avance curricular',
  pestanaFicha:'Ficha Académica Acumulada',pestanaAvance:'Seguimiento Curricular',
  alternativa:'Mi UC › Información Académica › Avance curricular y Certificados › Avance curricular'}};

// Dónde exportar a .ics las fechas de los cursos. Sin entrada, el importador solo
// habla de Apple, Google u Outlook. Webcursos es Moodle 4.5: verificado el
// 2026-11-24 que su exportación está encendida (apagada responde "no export"
// antes de pedir sesión). Se usa el archivo y no la URL de suscripción, que deja
// leer el calendario a cualquiera que la tenga y habría que cuidar como clave.
// Aula USM también es Moodle 4.x: el 2026-12-13 su exportación pidió sesión en
// vez de responder "no export", así que está encendida.
const CALENDARIO_PORTAL_POR_TENANT={
  uai:{donde:'Webcursos',url:'https://webc.uai.cl/calendar/export.php'},
  usm:{donde:'Aula USM',url:'https://aula.usm.cl/calendar/export.php'},
};

// Portal por universidad: recursos oficiales según el tenant del estudiante.
const PORTAL_UC=[
  {title:'Académico',links:[
    {label:'Canvas UC',desc:'Cursos, materiales y entregas',url:'https://cursos.canvas.uc.cl',color:'#e84646'},
    {label:'SIDING',desc:'Portal del estudiante de Ingeniería',url:'https://siding.uc.cl',color:'#16387e'},
    {label:'Buscacursos',desc:'Horarios, secciones y vacantes',url:'https://buscacursos.uc.cl',color:'#16a34a'},
  ]},
  {title:'Universidad',links:[
    {label:'Portal UC',desc:'Sitio oficial de la universidad',url:'https://www.uc.cl',color:'#16387e'},
    {label:'Mi Portal UC',desc:'Trámites y servicios estudiantiles',url:'https://portal.uc.cl',color:'#7c3aed'},
  ]},
  {title:'Recursos',links:[
    {label:'Bibliotecas UC',desc:'Libros, papers y bases de datos',url:'https://bibliotecas.uc.cl',color:'#d97706'},
    {label:'Correo UC',desc:'Casilla institucional',url:'https://correo.uc.cl',color:'#ea580c'},
    {label:'Bienestar Estudiantil',desc:'Apoyo, salud y acompañamiento',url:'https://desarrolloestudiantil.uc.cl',color:'#475569'},
  ]},
];

// PORTAL quedó sin uso al reemplazar la pestaña por la Agenda; se conserva por si
// se reintroduce como sección de recursos.
const PORTAL=[
  {title:'Académico',links:[
    {label:'Canvas',desc:'Plataforma de cursos y tareas',url:'https://uchile.instructure.com',color:'#e84646'},
    {label:'Docencia Web FEN',desc:'Portal académico de la facultad',url:'https://docenciaweb.fen.uchile.cl/',color:'#2563eb'},
    {label:'U-Campus',desc:'Inscripción de ramos, horarios y más',url:'https://ucampus.uchile.cl',color:'#16a34a'},
  ]},
  {title:'Facultad',links:[
    {label:'FEN UChile',desc:'Sitio oficial de la facultad',url:'https://fen.uchile.cl',color:'#0891b2'},
    {label:'Universidad de Chile',desc:'Portal oficial UChile',url:'https://uchile.cl',color:'#7c3aed'},
  ]},
  {title:'Recursos',links:[
    {label:'Biblioteca UChile',desc:'Acceso a libros, papers y recursos',url:'https://buscador.uchile.cl',color:'#d97706'},
    {label:'Correo UChile',desc:'Gmail institucional',url:'https://mail.uchile.cl',color:'#ea580c'},
    {label:'Mi Portal UChile',desc:'Servicios estudiantiles',url:'https://mi.uchile.cl',color:'#475569'},
  ]},
];
