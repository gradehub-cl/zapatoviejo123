# U. de Chile: carreras, mallas y fuentes

Revisión del 2026-11-26. En GradeHub la U. de Chile es el tenant `fen` (así
quedó guardado en `profiles` y `gradehub_v1`; no se renombra). Lo visible dice
«UChile» desde #1341. Hasta esta revisión solo estaban las tres carreras de la
FEN; ahora se pueden declarar las 76 de pregrado.

## Qué se puede leer y qué no

| Host | Estado | Uso |
|---|---|---|
| [admisionuchile.cl](https://admisionuchile.cl/career/) | `robots.txt` con `Disallow:` vacío. `career-sitemap.xml` lista 75 carreras | Nombre oficial de cada carrera (el `og:title` de su ficha) y enlace a su malla |
| recursos.admisionuchile.cl/descargables/ | 200. Es un bucket sin `robots.txt` (403 de S3 al pedirlo) | Los 75 PDF de malla: todos con texto, misma plantilla, por semestre y con SCT, **sin siglas**. Sello `MV202512` en 67, `MV202604`/`MV202606` en los 8 de Medicina |
| ingenieria.uchile.cl/carreras/… | `robots.txt` 404, páginas 200 | Única fuente pública con **siglas y créditos** fuera de Ucampus: tabla por semestre de cada carrera FCFM, Plan Común incluido |
| Sitios de facultad (`<facultad>.uchile.cl`) | `robots.txt` 404, páginas 200 | Tabla «Plan de formación» por semestre con SCT, decreto y duración; sin siglas salvo FCFM |
| ucampus.uchile.cl, u-cursos.cl | **Su `robots.txt` bloquea con `Disallow: /` a Claude-Code, Claude-User y ClaudeBot** | No se leen con Claude. Ucampus publica catálogos por facultad (`/m/<facultad>_catalogo/`, con siglas) que `*` sí puede leer; usarlos es decisión del equipo y lo haría un script propio, no Claude |
| uchile.cl, www.uchile.cl, admision.uchile.cl, portaluchile.uchile.cl | 403 a clientes que no son navegador | No se eludió. Ahí están los programas de los CFG con su «ponderación en nota final» |
| drive.google.com | No se abrió | Mallas de Diseño FAU, Periodismo, Cine y Veterinaria también publicadas ahí; ya están en admisión |

No se encontró una licencia de reutilización en ninguno de estos sitios (la
privacidad de Ucampus está en `docs/fuentes-publicas.md`, T-UCH). Las mallas y
nombres de carrera son información académica pública; no se guardan nombres de
docentes ni de alumnos.

## Datos sueltos verificados

- Correo de estudiantes: `@ug.uchile.cl` ([Webmail UChile](https://uchile.cl/presentacion/servicios-ayuda/webmail)). Está en `DOMINIOS_CORREO_POR_TENANT.fen`.
- Plan Común FCFM: cuatro semestres; después se elige entre nueve especialidades de Ingeniería Civil, Geología, Geofísica y las licenciaturas en Física y Astronomía ([ingenieria.uchile.cl](https://ingenieria.uchile.cl/carreras/plan-comun)).
- «Licenciatura en Ciencias con mención en Física» existe en FCFM y en la Facultad de Ciencias con planes distintos: van como dos opciones.
- Ciencias Químicas publica en sus *Normas de Secretaría de Estudios* que, con examen, la final es 60 % presentación y 40 % examen. **Sin confirmar** contra el reglamento vigente: no entra al motor hasta revisarlo.

## Pendiente, en orden

1. **Reglas propias de la FEN por facultad.** `GH_REGLAS_NOTA_POR_TENANT.fen` (descarte manual) hoy aplica a toda la Chile.
2. ~~Mallas de las otras facultades~~ (59, 2026-12-08; Ingeniería en Sonido, 2026-12-11; Interpretación Musical, 2026-12-19).
3. **Siglas de las demás facultades.** Revisar si cada facultad publica un catálogo abierto con códigos.
4. ~~Medicina Veterinaria y Bachillerato~~ (2026-12-19).
5. ~~Contador Auditor plan 2013~~ (2026-12-19). Falta, si alguien lo pide, el plan del D.U. 9538 de 2003 (ingresos antes de 2013).

## Mallas incorporadas en diciembre de 2026

- **Beauchef.** Plan Común y 13 especialidades de las tablas de la [FCFM](https://ingenieria.uchile.cl/carreras/que-se-estudia-en-la-fcfm). Las tres menciones de Ingeniería Civil se eligen en Ajustes. El plan general de Ingeniería Civil sugiere las asignaturas compartidas entre las menciones. Las siglas alternativas de una misma casilla y los electivos quedan para inscripción manual. El [plan 2019](https://ingenieria.uchile.cl/noticias/153601/nuevo-plan-curricular-de-la-fcfm) se aplica a los ingresos desde ese año en Ingeniería y Geología.
- **Derecho, ingresos desde 2022.** Asignaturas obligatorias y SCT de la [Facultad de Derecho](https://derecho.uchile.cl/pregrado/derecho). La [Facultad identifica a 2022 como la primera cohorte del plan](https://derecho.uchile.cl/noticias/234494/direccion-de-escuela-entrego-detalles-sobre-memoria-y-nuevo-examen-de-grado).
- **Contador Auditor, ingreso desde 2026.** Plan Mod. 1D de la [FEN](https://mallas2026.fen.uchile.cl/contador-auditor/). Los cursos alternados del primer año se distribuyen según el semestre de referencia de la tabla oficial de equivalencias. La opción de declarar la carrera sigue disponible para ingresos anteriores.

### Resto de las facultades (2026-12-08)

59 mallas desde los PDF de admisión 2026 (`recursos.admisionuchile.cl/descargables/`,
rutas en la tabla de abajo). El texto plano de esos PDF sale fila por fila y se
salta celdas, así que el semestre se leyó con la posición de cada palabra
(PDFKit en el Mac): cada palabra va a la columna «N Semestre» más cercana. El
archivo intermedio (`celdas.txt`, 174.648 bytes) tiene SHA-256
`1619e860c50a6e18a76e87e2559fd2c66323bfdc324917d76db42a0a32cdaa4f`; los PDF se
borraron después.

- **Criterio:** fuera CFG, cursos de formación general, deportivos, cursos libres o complementarios, electivos, casilleros de alternativa («X o Y»), prácticas sin nombre y examen de título. Quedan prácticas con nombre (pedagogías, prácticas profesionales por área en salud), internados y seminarios/memorias. Un ramo repetido queda solo en su primer semestre. Nombres en minúscula salvo nombres propios y numerales.
- **Sin siglas.** El PDF no las trae. El SCT está para las carreras de Humanidades, Gobierno, Medicina y Odontología; en el resto queda `null` (sin dato de créditos).
- **Solo lo común, por mención:** Danza (1°-8°), Teoría de la Música (1°-8°), Antropología - Arqueología (1°-4°), Lingüística y Literatura (1°-4°), Pedagogía en Educación Básica (1°-8°, después menciones). La duración se declara completa.
- **Tecnología Médica:** la opción general trae 1°-2° (lo común); cada una de las cinco menciones va como opción aparte con su plan completo.
- **Planes que el PDF corta antes:** Agronomía y Recursos Naturales (hasta 7°, después electivos y título), Ingeniería Forestal (10° es a elección).
- **Odontología:** 7° a 12° salió con nombres partidos. Las clínicas III y IV (anuales) se reconstruyeron por el patrón de I y II; las casillas ilegibles (urgencias de 9°, actividades de 10°) quedan fuera.
- **Ingeniería en Sonido (2026-12-11):** su texto sale ilegible, así que se transcribió mirando el PDF. Los tres cursos anuales quedan en el semestre en que empiezan; fuera CFG/deportes, cursos electivos de especialización y las dos prácticas profesionales sin nombre.
- **Saltadas ese día:** Interpretación Musical (ocho especialidades con una etapa básica previa y cursos anuales; texto ilegible), Medicina Veterinaria (por unidades) y Bachillerato (casi todo electivo). Entraron el 2026-12-19: ver «Las cinco que faltaban».

Las mallas de `mallas-uchile.js` aportan ramos y sus datos curriculares. Los planes nuevos requieren elegir la carrera correspondiente. Las cuentas previas pueden hacerlo en Ajustes y conservan los ramos ya ingresados.

## Las 75 carreras de admisión

Ficha: `https://admisionuchile.cl/career/<ficha>/`. PDF:
`https://recursos.admisionuchile.cl/descargables/<pdf>`. El Plan Común FCFM
no aparece como carrera en admisión y se suma aparte.

| Facultad | Carrera | Ficha (`/career/…`) | PDF (`/descargables/…`) |
|---|---|---|---|
| Arquitectura y Urbanismo | Arquitectura | `arquitectura` | `arquitectura_y_urbanismo/arquitectura_y_urbanismo_uchile.pdf` |
| Arquitectura y Urbanismo | Diseño | `diseno` | `arquitectura_y_urbanismo/diseno_uchile.pdf` |
| Arquitectura y Urbanismo | Geografía | `geografia` | `arquitectura_y_urbanismo/geografia_uchile.pdf` |
| Artes | Actuación Teatral | `actuacion-teatral` | `artes/actuacion_uchile.pdf` |
| Artes | Danza | `danza` | `artes/danza_uchile.pdf` |
| Artes | Diseño Teatral | `diseno-teatral` | `artes/diseno_teatral_uchile.pdf` |
| Artes | Ingeniería en Sonido | `ingenieria-en-sonido` | `artes/ingenieria_en_sonido_uchile.pdf` |
| Artes | Interpretación Musical | `interpretacion-musical` | `artes/interpretacion_musical_uchile.pdf` |
| Artes | Licenciatura en Artes con mención en Artes Visuales | `licenciatura-artes-mencion-artes-visuales` | `artes/artes_visuales_uchile.pdf` |
| Artes | Licenciatura en Artes con mención en Composición Musical | `licenciatura-artes-mencion-composicion-musical` | `artes/composicion_musical_uchile.pdf` |
| Artes | Licenciatura en Artes con mención en Teoría e Historia del Arte | `licenciatura-artes-mencion-teoria-historia-del-arte` | `artes/teoria_e_historia_del_arte_uchile.pdf` |
| Artes | Teoría de la Música | `teoria-de-la-musica` | `artes/teoria_de_la_musica_uchile.pdf` |
| Ciencias | Biología con mención en Medio Ambiente | `biologia-mencion-medio-ambiente` | `ciencias/biologia_con_mencion_en_medio_ambiente_uchile.pdf` |
| Ciencias | Ingeniería en Biotecnología Molecular | `ingenieria-biotecnologia-molecular` | `ciencias/Ingenieria_en_biotecnologia_molecular_uchile.pdf` |
| Ciencias | Licenciatura en Ciencias con mención en Biología | `licenciatura-ciencias-mencion-biologia` | `ciencias/licenciatura_ciencias_con_mencion_en_biologia_uchile.pdf` |
| Ciencias | Licenciatura en Ciencias con mención en Física | `licenciatura-ciencias-mencion-fisica` | `ciencias/licenciatura_ciencias_con_mencion_en_fisica_uchile.pdf` |
| Ciencias | Licenciatura en Ciencias con mención en Matemáticas | `licenciatura-ciencias-mencion-matematicas` | `ciencias/licenciatura_ciencias_con_mencion_en_matematicas_uchile.pdf` |
| Ciencias | Licenciatura en Ciencias con mención en Química | `licenciatura-ciencias-mencion-quimica` | `ciencias/licenciatura_ciencias_con_mencion_en_quimica_uchile.pdf` |
| Ciencias | Pedagogía en Educación Media en Biología y Química | `pedagogia-educacion-media-biologia-quimica` | `ciencias/pedagogia_en_educacion_media_en_biologia_y_quimica_uchile.pdf` |
| Ciencias | Pedagogía en Educación Media en Matemáticas y Física | `pedagogia-educacion-media-matematicas-fisica` | `ciencias/pedagogia_en_educacion_media_en_matematicas_y_fisica_uchile.pdf` |
| Ciencias | Química Ambiental | `quimica-ambiental` | `ciencias/quimica_ambiental_uchile.pdf` |
| Ciencias Agronómicas y Ambientales | Ingeniería Agronómica | `ingenieria-agronomica` | `ciencias_agronomicas/ingenieria_agronomica_uchile.pdf` |
| Ciencias Agronómicas y Ambientales | Ingeniería en Recursos Naturales Renovables | `ingenieria-recursos-naturales-renovables` | `ciencias_agronomicas/ingenieria_en_recursos_naturales_renovables_uchile.pdf` |
| Ciencias Forestales | Ingeniería Forestal | `ingenieria-forestal` | `ciencias_forestales/Ingenieria_forestal_uchile.pdf` |
| Ciencias Forestales | Ingeniería en Recursos Hídricos | `ingenieria-recursos-hidricos` | `ciencias_forestales/Ingenieria_en_recursos_hidricos_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Geofísica | `geofisica` | `ciencias_fisicas_y_matematicas/geofisica_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Geología | `geologia` | `ciencias_fisicas_y_matematicas/geologia_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil | `ingenieria-civil` | `ciencias_fisicas_y_matematicas/ingenieria_civil_con_menciones_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil Eléctrica | `ingenieria-civil-electrica` | `ciencias_fisicas_y_matematicas/ingenieria_civil_electrica_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil Industrial | `ingenieria-civil-industrial` | `ciencias_fisicas_y_matematicas/ingenieria_civil_industrial_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil Matemática | `ingenieria-civil-matematica` | `ciencias_fisicas_y_matematicas/ingenieria_civil_matematica_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil Mecánica | `ingenieria-civil-mecanica` | `ciencias_fisicas_y_matematicas/ingenieria_civil_mecanica_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil Química | `ingenieria-civil-quimica` | `ciencias_fisicas_y_matematicas/ingenieria_civil_quimica_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil de Minas | `ingenieria-civil-de-minas` | `ciencias_fisicas_y_matematicas/ingenieria_civil_de_minas_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil en Biotecnología | `ingenieria-civil-en-biotecnologia` | `ciencias_fisicas_y_matematicas/ingenieria_civil_en_biotecnologia_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Ingeniería Civil en Computación | `ingenieria-civil-en-computacion` | `ciencias_fisicas_y_matematicas/ingenieria_civil_en_computacion_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Licenciatura en Ciencias con mención en Astronomía | `licenciatura-ciencias-mencion-astronomia` | `ciencias_fisicas_y_matematicas/licenciatura_en_ciencias_con_mencion_en_astronomia_uchile.pdf` |
| Ciencias Físicas y Matemáticas | Licenciatura en Ciencias con mención en Física | `licenciatura-ciencias-mencion-fisica-2` | `ciencias_fisicas_y_matematicas/licenciatura_en_ciencias_con_mencion_en_fisica_uchile.pdf` |
| Ciencias Químicas y Farmacéuticas | Bioquímica | `bioquimica` | `ciencias_quimicas_y_farmaceuticas/bioquimica_uchile.pdf` |
| Ciencias Químicas y Farmacéuticas | Ingeniería en Alimentos | `ingenieria-alimentos` | `ciencias_quimicas_y_farmaceuticas/ingenieria_en_alimentos_uchile.pdf` |
| Ciencias Químicas y Farmacéuticas | Química | `quimica` | `ciencias_quimicas_y_farmaceuticas/quimica_uchile.pdf` |
| Ciencias Químicas y Farmacéuticas | Química y Farmacia | `quimica-y-farmacia` | `ciencias_quimicas_y_farmaceuticas/quimica_y_farmacia_uchile.pdf` |
| Ciencias Sociales | Antropología - Arqueología | `antropologia-arqueologia` | `ciencias_sociales/antropologia_uchile.pdf` |
| Ciencias Sociales | Pedagogía en Educación Especial | `pedagogia-educacion-especial` | `ciencias_sociales/educacion_especial_uchile.pdf` |
| Ciencias Sociales | Pedagogía en Educación Física | `pedagogia-educacion-fisica` | `ciencias_sociales/educacion_fisica_uchile.pdf` |
| Ciencias Sociales | Pedagogía en Educación Parvularia | `pedagogia-educacion-parvularia` | `ciencias_sociales/educacion_parvularia_uchile.pdf` |
| Ciencias Sociales | Psicología | `psicologia` | `ciencias_sociales/psicologia_uchile.pdf` |
| Ciencias Sociales | Sociología | `sociologia` | `ciencias_sociales/sociologia_uchile.pdf` |
| Ciencias Sociales | Trabajo Social | `trabajo-social` | `ciencias_sociales/trabajo_social_uchile.pdf` |
| Ciencias Veterinarias y Pecuarias | Medicina Veterinaria | `medicina-veterinaria` | `ciencias_veterinarias/veterinaria_uchile.pdf` |
| Comunicación e Imagen | Cine y Televisión | `cine-y-television` | `comunicacion_e_imagen/cine_y_television.pdf` |
| Comunicación e Imagen | Periodismo | `periodismo` | `comunicacion_e_imagen/periodismo.pdf` |
| Derecho | Derecho | `derecho` | `derecho/derecho.pdf` |
| Economía y Negocios | Contador Auditor | `contador-auditor` | `economia_y_negocios/contador_auditor_uchile.pdf` |
| Economía y Negocios | Ingeniería Comercial | `ingenieria-comercial` | `economia_y_negocios/ingenieria_comercial_uchile.pdf` |
| Economía y Negocios | Ingeniería en Información y Control de Gestión | `ingenieria-informacion-control-gestion` | `economia_y_negocios/ingenieria_en_control_y_gestion_uchile.pdf` |
| Filosofía y Humanidades | Estudios Internacionales | `estudios-internacionales` | `filosofia_y_humanidades/estudios_internacionales_uchile.pdf` |
| Filosofía y Humanidades | Licenciatura en Filosofía | `licenciatura-filosofia` | `filosofia_y_humanidades/licenciatura_en_filosofia_uchile.pdf` |
| Filosofía y Humanidades | Licenciatura en Historia | `licenciatura-historia` | `filosofia_y_humanidades/licenciatura_en_historia_uchile.pdf` |
| Filosofía y Humanidades | Licenciatura en Lingüística y Literatura | `licenciatura-linguistica-literatura` | `filosofia_y_humanidades/licenciatura_en_linguistica_y_literatura_uchile.pdf` |
| Filosofía y Humanidades | Licenciatura en Lingüística y Literatura Inglesas | `licenciatura-linguistica-literatura-inglesas` | `filosofia_y_humanidades/licenciatura_en_linguistica_y_literatura_inglesas_uchile.pdf` |
| Filosofía y Humanidades | Pedagogía de Ed. Media en Asignaturas Científico-Humanistas | `licenciatura-educacion-media-asignaturas-cientifico-humanistas` | `filosofia_y_humanidades/pedagogia_en_educacion_media_uchile.pdf` |
| Filosofía y Humanidades | Pedagogía en Educación Básica | `pedagogia-educacion-basica` | `filosofia_y_humanidades/pedagogia_en_educacion_basica_uchile.pdf` |
| Gobierno | Administración Pública | `administracion-publica` | `gobierno/administracion_publica_uchile.pdf` |
| Gobierno | Ciencia Política | `ciencia-politica` | `gobierno/ciencia_politica_uchile.pdf` |
| Medicina | Enfermería | `enfermeria` | `medicina/enfermeria_uchile.pdf` |
| Medicina | Fonoaudiología | `fonoaudiologia` | `medicina/fonoaudiologia_uchile.pdf` |
| Medicina | Kinesiología | `kinesiologia` | `medicina/kinesiologia_uchile.pdf` |
| Medicina | Medicina | `medicina` | `medicina/medicina_uchile.pdf` |
| Medicina | Nutrición y Dietética | `nutricion-dietetica` | `medicina/nutricion_y_dietetica_uchile.pdf` |
| Medicina | Obstetricia y Puericultura | `obstetricia-puericultura` | `medicina/obstetricia_y_puericultura_uchile.pdf` |
| Medicina | Tecnología Médica | `tecnologia-medica` | `medicina/tecnologia_medica_uchile.pdf` |
| Medicina | Terapia Ocupacional | `terapia-ocupacional` | `medicina/terapia_ocupacional_uchile.pdf` |
| Odontología | Odontología | `odontologia` | `odontologia/odontologia_uchile.pdf` |
| Programa Académico de Bachillerato | Programa Académico de Bachillerato | `bachillerato` | `programa_academico_de_bachillerato/bachillerato_uchile.pdf` |

## Las cinco que faltaban (2026-12-19)

Leídas desde el Mac con PDFKit (posición de cada palabra), sin abrir Ucampus ni U-Cursos. Las cinco opciones conservan su nombre para que quien ya las declaró las siga encontrando; ahora traen malla.

| Opción | Fuente | Notas |
|---|---|---|
| Medicina Veterinaria | `ciencias_veterinarias/veterinaria_uchile.pdf` (admisión, `MV202512`; SHA-256 del texto 02f74298…) | Plan por unidades (U1-U43): se guarda el nombre sin el número. Las anuales (U4, U5, U18-19, U38) van en su primer semestre. Fuera electivos y la práctica profesional sin nombre; quedan prácticas básicas, pre-profesional e internados. Se omitió una casilla ilegible de 2° («Seminario espacio A…»). |
| Programa Académico de Bachillerato | `programa_academico_de_bachillerato/bachillerato_uchile.pdf` (b9939d1f…) | El ingreso es común y el PDF dice que las menciones son ilustrativas. La opción general trae lo que comparten (1° y Economía/Filosofía de 2°); «· Ciencias Naturales y Exactas» y «· Humanidades y Ciencias Sociales» traen su plan. Electivos fuera. |
| Interpretación Musical | `artes/interpretacion_musical_uchile.pdf` (8 páginas, dd1c4423…) | Etapa básica de dos años con cursos anuales (semestres 1 y 3) y etapa superior I-X (semestres 5-14); `semestres:14`. La general trae lo común; una opción por especialidad (Guitarra, Piano, Canto, Vientos, Cuerdas Frotadas, Arpa, Percusión, Órgano). Fuera CFBT, CFG, taller transversal, electivos, práctica profesional y las rutas a títulos especializados (Piano, Dirección de coro). Los anuales de la etapa superior van en su primer semestre. |
| Contador Auditor (ingresos hasta 2025) | [malla_ca2020.pdf](https://pregrado.fen.uchile.cl/wp-content/uploads/2020/09/malla_ca2020.pdf) (a88126d9…) | Plan «ND MOD 1B 2020» según Secretaría de Estudios FEN. Sin créditos. Fuera Libre I-III y Electivos I-III. Las cohortes 2019 y anteriores tenían el plan 2013, que esa misma tarde entró como opción aparte (ver abajo). |
| Derecho (ingresos hasta 2021) | [D.U. 2093 de 2002, v. 21-11-2018](https://derecho.uchile.cl/pregrado/normativa-universitaria.html) (80dcc69b…) | El art. 72 del D.U. 35735 lo deja vigente para cohortes hasta 2021. El decreto da el semestre **desde el cual** se puede cursar cada asignatura: cada obligatoria va en ese primer semestre posible. Las 38 obligatorias suman los 220 créditos del art. 56; se suman Clínicas Jurídicas I y el seminario de memoria. Créditos del decreto no son SCT: quedan `null`. Fuera optativas, electivas, cursos libres y la segunda clínica. |

Los PDF se movieron a la Papelera del Mac.

### Contador Auditor, plan 2013 (2026-12-19, tarde)

- **Cortes:** D.U. 18083 de 2013 (art. 16) rige desde la cohorte 2013; D.U. 14009 de 2020 (art. 3 transitorio) desde el ingreso 2020, y quien entró antes pudo pedir el cambio. Por eso «Contador Auditor» (plan 2020) sigue disponible para ingresos hasta 2025 y «Contador Auditor (plan 2013)» se suma para ingresos hasta 2019.
- **Fuente:** «06. Malla_CA.pdf» enlazada por Secretaría de Estudios FEN («Decretos ND 2013»), leída en el visor público de Google Drive (su robots.txt no permite la descarga directa). Suma 300 créditos; 9° y 10° contrastados con la tabla del decreto. SHA-256 de la transcripción `5fc5bd05…`.
- **Créditos del plan 2020:** de la tabla del D.U. 14009 (300 en total). Con eso se corrigió el inglés: «Inglés» en 1° e «Inglés I» en 2° (la malla gráfica rotula los dos «Inglés I»), y «Métodos cuantitativos I».
