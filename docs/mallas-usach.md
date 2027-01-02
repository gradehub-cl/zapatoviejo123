# Mallas USACH

Revisión del 2026-12-13. Fuente: la ficha de cada carrera en
[admision.usach.cl/busca-tu-carreras](https://admision.usach.cl/busca-tu-carreras)
y su PDF «Descargar Malla» (`admision.usach.cl/sites/default/files/<año-mes>/<archivo>.pdf`).
El PDF no trae siglas ni créditos, solo el nombre del ramo bajo «SEMESTRE N».

## Qué entró

- `CARRERAS_DECLARABLES.usach`: las 72 fichas de la página, con el Plan Común
  de Informática partido en sus tres carreras y Comercial en sus dos menciones
  (75 opciones). Antes la USACH no tenía lista: quien la elegía no podía decir
  su carrera.
- `mallas-usach.js`: 61 mallas, cargadas bajo demanda como las de las otras U.
- `semestres` solo donde la duración oficial no es 10–11 (técnicos 6,
  ejecuciones 8, Astrofísica 8, carreras de 9 de la Facultad Tecnológica,
  Ingeniería Física 12).

## Criterio

- Nombre y semestre tal como en el PDF. Un casillero partido en dos líneas se
  une; si el PDF tiene dos columnas superpuestas en un semestre, la carrera
  queda fuera en vez de adivinar.
- Fuera: electivos (solo «Seminario Monográfico Electivo» de Pedagogía en
  Filosofía), prácticas sueltas y titulación. Internados, seminarios de título
  y talleres con nombre quedan: tienen nota.
- Erratas corregidas (evidentes en el PDF): Programacióm → Programación,
  Estatégica → Estratégica, SaludEnfermedad → Salud-Enfermedad,
  Ling ü ística → Lingüística (ligadura partida), Linguística → Lingüística,
  Artiflcial/Veriflcación → Artificial/Verificación, Inrtoducción →
  Introducción, Exámen → Examen, Estádistica → Estadística, Educatica →
  Educativa, Coroporativa → Corporativa, Espitemología → Epistemología,
  Medioveo → Medioevo, Clasica → Clásica, Graficos → Gráficos, deTítulo → de
  Título, «Estratégias de intervención en Función Discunción» → «Estrategias de
  Intervención en Función y Disfunción», «Fundamentos de Fundamentos de
  Lingüística General Lingüística General» → «Fundamentos de Lingüística
  General», «Teoría Crítica de BACHILLER la Cultura…» → «Teoría Crítica de la
  Cultura…» (el sello «BACHILLER» del PDF se cruzaba). Los asteriscos de
  Ingeniería Matemática (`*Seminario I`) se quitan.
- Sin tocar: «Introducción al Saber Histográfico» (Pedagogía en Historia) y
  «Epistemología y metodos…» van como en el PDF.

## Sin malla (se declaran y los ramos se agregan a mano)

- PDF que no se pudo leer como texto o con columnas que se cruzan:
  Ingeniería en Agronegocios, las cinco Tecnologías, Pedagogía en
  Física y Matemática (1.er semestre mezclado), Contador Vespertino,
  Ingeniería de Ejecución en Metalurgia,
  Licenciatura en Lingüística Aplicada a la Traducción.
- PDF vacío de ramos: Plan Común de Informática y Comercial.
- Bachillerato en Ciencias y Humanidades: dos años de ramos a elección.

## Cómo se leyó

El contenedor no llega a usach.cl. Se leyó desde el navegador integrado del
Mac: fetch del PDF en una pestaña de admision.usach.cl, inflado con
`DecompressionStream('deflate')` cortando cada stream por su `/Length`, y
texto por `Tm`/`Td`/`Tj`/`TJ` agrupado por columna de «SEMESTRE N».
Pendiente: las que siguen sin malla, probablemente con OCR o leyendo la malla de cada
escuela.

## Mallas agregadas después

Leídas mirando las páginas del PDF (no trae texto), con el mismo criterio.

| Carrera | PDF | Leído | SHA-256 (16) | Semestres |
|---|---|---|---|---|
| Terapia Ocupacional | `2026-09/16099_TERAPIA OCUPACIONAL_600.pdf` (Resolución N° 6496 año 2023) | 2026-12-17 | `ee547aba27818af2` | 10 |
| Ingeniería Estadística | `2026-09/16048_INGENIERÍA ESTADISTICA_100.pdf` (Resolución N° 4125 año 2025) | 2026-12-18 | `413b2dfcdd43bde3` | 10 |
| Ingeniería de Alimentos | `2025-11/16067_INGENIERIA DE ALIMENTOS_0.pdf` (Resolución N° 9388 año 2016) | 2026-12-19 | `0aa6ea56b140daea` | 10 |
| Gestión de Personas | `2026-06/GESTION-DE-PERSONAS_MALLA-CURRICULAR.pdf` (Plan de estudios 7186 año 2024) | 2026-12-21 | `6887eaa3f0cd409c` | 9 |
| Medicina | `2026-09/16091_MEDICINA_.pdf` (Resolución en tramitación) | 2026-12-21 | `b5090c0767daf16b` | 14 |
| Pedagogía en Educación General Básica | `2026-09/16056_PEDAGOGÍA GRAL. BÁSICA_500.pdf` (Resolución en tramitación) | 2026-12-22 | `bdbc2cde6ab2824e` | 10 |
| Pedagogía en Educación Física | `2026-09/16095_PEDAGOGÍA EN EDUCACIÓN FÍSICA_500.pdf` (Resolución N° 538 año 2024) | 2026-12-23 | `8f689507a1d4a388` | 10 |
| Licenciatura en Historia | `2026-07/16058_LICENCIATURA EN HISTORIA.pdf` (Resolución N° 6851 año 2019) | 2026-12-25 | `efc151151a4b617c` | 8 |
| Pedagogía en Química y Biología | `2026-09/16043_PEDAGOGIA EN QUIMICA Y BIOLOGIA.pdf` (Resolución N° 6467 año 2024) | 2026-12-25 | `fa61866e84aad347` | 10 |

- Terapia Ocupacional: fuera «Electivo de Formación Integral I/II» y
  «Electivo I/II». Quedan las Prácticas I–IV (tienen nombre) y las tres
  Prácticas Profesionales (Salud, Educación/Trabajo, Comunidad y
  Territorio/Justicia), que en el PDF ocupan juntas los semestres 9 y 10: van
  en 9, donde empiezan, y la carrera declara `semestres:10`. Erratas
  corregidas: Estratégias → Estrategias (Prácticas III y IV), «Accesibilidad y
  Ssistencias Tecnológicas» → «Accesibilidad y Asistencias Tecnológicas».
  «Procesos de Salud Enfermedad…» va sin guion, como en el PDF.
- Ingeniería Estadística: fuera «Electivo I–IV». Quedan Taller I y II,
  Inducción Laboral y Seminario de Tesis I y II. El PDF dice 10 semestres y
  la malla llega al 10: no declara `semestres` (regla de 10–11 de arriba).
  Errata corregida: «Ingles II» → «Inglés II» (los otros tres Inglés llevan tilde).
- Ingeniería de Alimentos: fuera «Electivo de Especialización I/II» y
  «Práctica Profesional» (10.°, sin nombre). Quedan «Inducción Laboral
  (Práctica Inicial)» y Trabajo de Titulación I y II. El PDF dice 10
  semestres y la malla llega al 10: no declara `semestres`. Sin erratas que
  corregir. Este PDF sí trae capa de texto (se bajó directo, sin pasar por el
  navegador): la lectura de la página se cotejó con ella, casillero por
  casillero.
- Gestión de Personas: fuera «Práctica Profesional» y «Electivo» (9.°, sin
  nombre). Quedan «Seminario de Titulación» (9.°), «Proyecto de Titulación»
  (8.°) y «Taller de Integración Gestión de Personas». Las barras verticales
  «Grado de Licenciatura…» y «Título Profesional…» no son ramos. El PDF trae
  9 semestres: declara `semestres:9`. Los nombres van como en el PDF: solo
  «Gestión I: Bienestar Organizacional y Calidad de Vida» lleva dos puntos;
  «Gestión II Capacitación», «Gestión III Reclutamiento y Selección» y
  «Gestión IV Compensaciones y Desempeño» van sin ellos. Sin erratas que
  corregir.
- Medicina: el PDF dice «PROGRAMA DE ESTUDIOS Resolución en tramitación. El
  plan de estudio sujeto a confirmación.»; hay que volver a mirarlo cuando la
  resolución salga. Fuera «Formación Integral I/II/III» (2.°–4.°): son los
  electivos de formación integral, como el «Electivo de Formación Integral»
  de Terapia Ocupacional. Quedan los seis Internados (11.°–14.°, tienen nota)
  y «Seminario de Integración Básico - Clínica» (8.°). «Clínica de
  Especialidades» ocupa los semestres 9 y 10 juntos: va en 9, donde empieza.
  Las barras «Bachiller en Ciencias de la Salud», «Licenciatura en Medicina» y
  «Título Médico Cirujano» no son ramos. El PDF trae 14 semestres: declara
  `semestres:14`. Nombres, guiones y mayúsculas como en el PDF (también la
  «m» minúscula de «Fundamentos Bioquímicos de la medicina» y «Psiquiatría
  Infanto-juvenil»). Sin erratas que corregir.
- Pedagogía en Educación General Básica: la página 1 es la portada (10
  semestres, diurno); la malla está en la 2. Como Medicina, dice «Resolución
  en tramitación. El plan de estudio sujeto a confirmación.»: volver a mirarlo
  cuando salga. **Solo lo común:** desde el 7.° la malla se parte por mención
  («Lenguaje y Comunicación/Historia y Ciencias Sociales» o
  «Matemáticas/Ciencias Naturales») en los casilleros «Mención I. A y B
  (Ampliación hacia otras disciplinas)», «Mención II. A y B: Interdisciplina»,
  «Mención III. A y B: Diseño Proyecto Integración» y «Proyecto de Integración
  A y B: Implementación»; quedan fuera y no hay opción por mención (mismo
  criterio que Comercial y Tecnología Médica). Fuera también «Electivo I–IV»,
  «Formación Integral II» y «Curso Cultural de Formación Integral» (electivos
  de formación integral, como en Medicina) y la línea de prácticas sin nombre
  de curso: Práctica Inicial, Intermedia I–II, Avanzada I–II y Profesional
  I–II. Quedan «Seminario de Grado» (8.°) y «Seminario de Título I/II». El 1.er
  semestre trae dos casilleros iguales, «Filosofía y Ética de la Educación y
  las Infancias»: va una vez (no se adivina cuál era el otro). El PDF dice 10
  semestres y la malla llega al 10: no declara `semestres`. Erratas
  corregidas: «Enfoque Sociocognitivos…» → «Enfoques Sociocognitivos…»,
  «Fenómenos Biólogicos» → «Fenómenos Biológicos». Mayúsculas como en el PDF
  («Escuela básica», «La oralidad», «Infancia y formación…»).
- Pedagogía en Educación Física: la página 1 es la portada (10 semestres,
  diurno); la malla está en la 2. No se parte por mención. Fuera «Electivo
  I–VI» y la línea de prácticas sin nombre de curso: Práctica Inicial I–II,
  Intermedia I–II, Avanzada I–II y Profesional I–II (mismo criterio que
  Pedagogía Básica). Quedan «Diseño de Proyecto de Investigación de Grado»
  (7.°) y «Seminario de Proyecto de Investigación de Grado» (8.°). El PDF dice
  10 semestres y la malla llega al 10: no declara `semestres`. Errata
  corregida: «Danzas Folcloricas» → «Danzas Folclóricas».
- Licenciatura en Historia: la página 1 es la portada (8 semestres, diurno,
  «con Mención en Gestión Cultural»); la malla está en la 2. La capa de texto
  sale mezclada entre columnas: se leyó la página como imagen, casillero por
  casillero. Los rótulos de semestre salen como glifos rotos; el orden va por
  las dos columnas de cada año. Fuera «Electivo de Profundización I–III»,
  «Electivo América I/II», «Electivo Chile I/II», «Electivo de Gestión
  Cultural: Gestión Cultural Comunitaria/Sector Público/Patrimonio» (8.°) y
  «Curso de Formación Integral I–III» (electivos de formación integral, como
  en Medicina). Quedan Inglés I–IV, Escritura Académica I/II, Taller de
  Investigación I/II y Seminario de Construcción Historiográfica I/II. El 8.°
  es casi todo electivos: queda solo el Seminario II. Declara `semestres:8`.
  Erratas corregidas: «Métodos para la Producción Histográfica», «…Construcción
  del Conocimiento Histográfico» y «Seminario de Construcción Histográfica I/II»
  → «Historiográfica/Historiográfico»; «La Modernidad y los Orígenes Europeos
  del capitalismo» → «…del Capitalismo» (como «Expansión Mundial del
  Capitalismo»). Mayúsculas y «Elite» sin tilde como en el PDF.
- Pedagogía en Química y Biología: la página 1 es la portada (código DEMRE
  16043, 10 semestres, diurno); la malla está en la 2. La capa de texto cruza
  columnas: se dibujó la página con PDFKit a 4000 px y se leyó casillero por
  casillero, con recortes por semestre; en la imagen no se cruza nada. Fuera
  «Electivo I/II» (9.° y 10.°). Quedan las prácticas, porque todas tienen
  nombre de curso («Práctica Inicial: Reflexión y Construcción…», «Práctica
  intermedia: Gestión pedagógica…», Integrada I–II y Profesional I–III), los
  dos «Formación Integral:» con nombre (3.° y 6.°; no son los electivos sin
  nombre de Medicina), «Proyecto Integrado de Investigación» (9.°) y «Trabajo
  de Titulación» (10.°, como en Ingeniería de Alimentos). El PDF dice 10
  semestres y la malla llega al 10: no declara `semestres`. Erratas
  corregidas: «Físicoquímica I/II» → «Fisicoquímica I/II» (como en la
  revisión), «Curriculum» → «Currículum», «ciencia,tecnología» → «ciencia,
  tecnología». Mayúsculas como en el PDF («Práctica intermedia», «Biología
  humana y salud»).

## Notas de la revisión

- Claves de malla ≤ 80 caracteres: `submit_catalog_report` rechaza `p_carrera`
  más largo. Las dos de Actividad Física van abreviadas (`USACH-LCAF-…`).
- Por confirmar contra el PDF: Administración Pública sin 9.° semestre (en
  el PDF son prácticas/titulación), Periodismo trae «Historia de las
  Comunicaciones II» sin la I, Obstetricia 6.° con 3 ramos. «Examen
  Internado I/II» de Kinesiología queda: es un casillero con nota.
- Otras erratas corregidas en revisión: «FI I/FI II» (sello) en TAFS,
  Físicoquímica, Fluídos, «del Cs. Sociales», «del procesos».

## Prerrequisitos y siglas (2027-01-02)

Fuente: las resoluciones de plan de estudios que la USACH publica en
[Transparencia Activa](https://www.transparenciaactiva.usach.cl/planes-de-estudios-2022)
(`…/sites/default/files/paginas/<número>-<año>.pdf`). Traen la tabla completa:
nivel, código, asignatura y requisitos. Cada una se leyó dos veces y las dos
lecturas se compararon.

| Carrera | Resolución | Rige | Requisitos | Siglas |
|---|---|---|---|---|
| Ing. Civil en Electricidad | 6557-2022 | 2023 | 37 | 44 |
| Ing. Civil en Metalurgia | 6093-2022 | 2023 | 43 | 48 |
| Ing. Civil en Geomensura y Geomática | 6260-2021 | 2022 | 43 | no trae |
| Contador Público y Auditor (Diurno) | 6687-2022 | 2023 | 45 | 49 |
| Pedagogía en Matemática y Computación | 6887-2022 | 2023 | 34 | no trae |
| Terapeuta en Actividad Física y Salud | 6700-2022 | 2023 | 42 | no trae |
| Diseño Industrial (malla nueva) | 4911-2021 | 2022 | 44 | no trae |
| Análisis y Gestión de Procesos Productivos (malla nueva) | 7093-2022 | 2023 | 48 | no trae |

- Un requisito del tipo «Nivel 3» o «210 SCT» no se carga: no nombra un ramo.
- Sin cargar por ambiguos: «Análisis de Movimiento» y «AF en el Curso de la
  Vida II» (TAFS), «Taller de Diseño de Servicio I» (Diseño Industrial) y
  «Fundamentos de la Matemática» (pide un electivo).
- Contador: «Administración I» se leyó como Introducción a la Administración y
  «EEFF» como Estados Contables, los únicos ramos posibles. Los códigos 361423
  y 361444 salen en dos ramos cada uno, así que esos cuatro van sin sigla.
- Metalurgia: seis ramos comunes de Ciencias Básicas van sin sigla.
- La ficha de admisión de Diseño Industrial (2025-11) cita la misma resolución.
  La de Procesos Productivos es una imagen: los nombres se contrastaron con el
  folleto de la carrera.
- **No calzan con la malla cargada, no usar:** Telemática (6556-2022) y
  Astrofísica (5740-2021) son de planes anteriores.
- Ingeniería Civil en Informática (6086-2022) trae el plan completo, pero hoy la
  carrera entra por el Plan Común: falta confirmar qué plan rige.

### Ingeniería Comercial y Periodismo (2027-01-02)

- **Ingeniería Comercial en Administración de Empresas (plan 2024)**, malla nueva con
  41 requisitos: [plan de estudios de la FAE](https://fae.usach.cl/fae/docs/administracion/plan-estudios-ing-com-en-adm-empresas.pdf),
  que coincide con su [malla 2024](https://fae.usach.cl/cica/malla_2024.html). Ninguna
  dice desde qué ingreso rige: **el 2024 sale del nombre de la página**. Fuera:
  electivos, examen de grado y la segunda práctica. Sin siglas, porque no las trae.
- **Ingeniería Comercial en Economía (plan 2023)**, malla nueva:
  [página de la carrera](https://fae.usach.cl/cice/), para ingresos desde 2023. Trae
  códigos solo hasta 3.° (19 siglas) y no publica requisitos.
- Las dos opciones de siempre quedan sin malla, para quienes entraron antes.
- **Periodismo**, 35 requisitos y 55 siglas de la
  [Resolución 5112-2025](https://periodismo.usach.cl/sites/periodismo/files/paginas/plan_de_estudios_5112_2025.pdf).
  Se suman a la malla dos ramos que la resolución nombra y el PDF de admisión dejaba
  como formación integral: Historia de las Comunicaciones I (2.°) y Comunicación
  Pública de la Ciencia y la Tecnología (7.°).
