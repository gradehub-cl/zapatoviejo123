# UNAB: carreras, reglamento y fuentes

Revisión del 2026-11-26. Tenant `unab`, visible desde que entra (Lucas,
2026-11-26). El SQL que la habilita es `supabase/universidades_udp_unab.sql`, que
iba antes de mostrarla.

## Fuentes

| Dato | Fuente | Estado |
|---|---|---|
| 60 carreras diurnas | `admision.unab.cl/carrera-sitemap.xml`. Su `robots.txt` permite a Claude-User y ClaudeBot | Los 60 nombres están leídos en su ficha: 8 el 2026-11-26 y los otros 52 el 2026-11-27. En 48 el título de la ficha (`h1`) es idéntico al cargado; Diseño Gráfico, Kinesiología y Psicología lo anteponen con «Carrera de», e International Business no trae `h1` y coincide con el `og:title`. No hubo que corregir ninguno |
| Fichas | El 2026-11-26 admision.unab.cl respondió 503 (Wordfence, «máximo de solicitudes por minuto») incluso a una ficha cada 10 s. El 2026-11-27, a una ficha por minuto, respondió 200 a las 52 | Para volver a leerlas: una por minuto y detenerse ante el primer estado distinto de 200 |
| Mallas | La malla HTML de cada ficha (`admision.unab.cl/carreras/<slug>/`, «Malla curricular de …») y el PDF «Descargar malla» que enlaza (`www.unab.cl/carreras/mallas/<archivo>.pdf`) | **Cargadas** en `mallas-unab.js` desde la ficha (2026-12-08): 55 de 59 carreras del sitemap. Sin siglas, créditos ni plan |
| Siglas | Informes de autoevaluación en calidad.unab.cl (p. ej. Licenciatura en Física 2022: LFIS301, FMMP111) | Solo carreras con informe publicado |
| Reglamento | Ver abajo | Falta el vigente |
| Correo | `@uandresbello.edu`, [infografía de la Intranet](https://www.unab.cl/servicioestudiante/wp-content/uploads/2026/04/Infografia-Intranet.pdf) | En `DOMINIOS_CORREO_POR_TENANT` |
| Calendario 2026 | [Pregrado semestral](https://www.unab.cl/assets/uploads/2025/12/calendario-academico-2026-Semestral-Pregrado-1225.pdf): 2-mar a 11-jul y 3-ago a 12-dic | Sin cargar |
| Marca | [Manual de marca, enero 2026](https://institucional.unab.cl/wp-content/uploads/2026/01/manual-marca-unab-0126.pdf): Pantone 296 y 187 | Sigla blanca sobre Pantone 296 (`#051C2C`) |

Fuera: vespertino, Advance (trimestral) y online, con otra oferta y calendario.

## Reglamento

El vigente es el **D.U. N° 35-2024**, alojado en un CDN que respondió 403 y no
se leyó. El PDF que se revisó es el **D.U. N° 1897/2012**, texto refundido
anterior (escaneado, leído con OCR). Sus reglas coinciden con las que cita el
informe de autoevaluación 2022:

- Art. 33: escala 1,0–7,0, aprueba con 4,0; la final redondea al décimo
  superior desde ,05. Es la regla común: no lleva entrada en
  `GH_REGLAS_NOTA_POR_TENANT`. D/A/R para prácticas y tesis, sin equivalencia
  numérica (no entra a `CALIFICACIONES_CONCEPTUALES_POR_TENANT`).
- Art. 35: final 70 % presentación + 30 % examen **salvo que el programa diga
  otra cosa**; el docente puede reemplazar una parcial por el examen. Como lo
  define el programa, no va como regla del tenant.
- Art. 36: eximición optativa por asignatura, con presentación ≥ 5,0.
- Art. 41: 75 % de asistencia en primer año; sin ella el examen vale 1,0.
- Art. 42: faltar a una evaluación es 1,0.

Antes de cargar cualquier regla UNAB en el motor hay que leer el D.U. 35-2024.

## Mallas (2026-12-08)

Leídas de la sección «Malla curricular» de las 59 fichas del sitemap, una cada
3 s desde el navegador (todas respondieron 200). La ficha muestra la misma
malla que el PDF de «Descargar malla»: semestre y nombre de cada casillero,
sin sigla. Copia del texto extraído (una línea por semestre, ramos separados por
« ; »): SHA-256 `1e5317ab4819321a695f30cfd08d8a5fff5204a21492387374b7847ff5fd8d09`.

Cómo se pasó a `mallas-unab.js`:

- Nombre y semestre tal cual, sin «(*)» ni «*».
- Fuera lo que no nombra un curso: Electivo…, «8 Electivos Profesionales»,
  Tópicos de Especialidad, Curso de Especialización, Bloque de Conocimientos,
  Formación General I–IV, Eje de Formación Interdisciplinaria y Tópicos de
  Negocios I–IV.
- Fuera las prácticas sueltas: Práctica I/II, Práctica Profesional (I–IV),
  Pre-profesional, Temprana y Permanencia en Obra. Quedan las prácticas con
  nombre (pedagogías, Trabajo Social) y todos los «Integrador», que son cursos.
- Ramos anuales que la ficha repite en dos semestres (internados de Medicina,
  Nutrición y Obstetricia; clínicas de Odontología) quedan solo en el primero.
  Por eso Terapia Ocupacional, Obstetricia, Nutrición (10) y Odontología (12)
  declaran `semestres`; el Bachillerato en Ciencias de la Salud declara 4.

Sin malla: las cuatro del International College (Global Management,
International Business, Computer Science Engineering, Engineering and
Technology Management), cuya ficha redirige a internationalcollege.unab.cl sin
malla, y Licenciatura en Historia, que ya no está en el sitemap.

Cuentas existentes: quien ya eligió su carrera UNAB la tiene guardada por nombre
(sin código de malla) y no cambia nada; ve la malla si vuelve a elegir la
carrera en Ajustes.

| Carrera | Código | Ramos | PDF de la ficha |
|---|---|---|---|
| Terapia Ocupacional | `UNAB-TERAPIA-OCUPACIONAL` | 42 | `terapia_ocupacional.pdf` |
| Kinesiología | `UNAB-KINESIOLOGIA` | 42 | `kinesiologia.pdf` |
| Fonoaudiología | `UNAB-FONOAUDIOLOGIA` | 41 | `fonoaudiologia.pdf` |
| Biología Marina | `UNAB-BIOLOGIA-MARINA` | 43 | `biologia_marina.pdf` |
| Tecnología Médica | `UNAB-TECNOLOGIA-MEDICA` | 46 | `tecnologia-medica.pdf` |
| Química y Farmacia | `UNAB-QUIMICA-Y-FARMACIA` | 47 | `quimica_farmacia.pdf` |
| Obstetricia | `UNAB-OBSTETRICIA` | 38 | `obstetricia.pdf` |
| Nutrición y Dietética | `UNAB-NUTRICION-Y-DIETETICA` | 49 | `nutricion.pdf` |
| Medicina | `UNAB-MEDICINA` | 49 | `medicina.pdf` |
| Enfermería | `UNAB-ENFERMERIA` | 45 | `enfermeria.pdf` |
| Ingeniería Civil Industrial | `UNAB-INGENIERIA-CIVIL-INDUSTRIAL` | 46 | `ing_civil_industrial.pdf` |
| Derecho | `UNAB-DERECHO` | 50 | `derecho.pdf` |
| Bioquímica | `UNAB-BIOQUIMICA` | 45 | `bioquimica.pdf` |
| Ingeniería Industrial | `UNAB-INGENIERIA-INDUSTRIAL` | 36 | `ing_industrial.pdf` |
| Ingeniería en Negocios Internacionales | `UNAB-INGENIERIA-EN-NEGOCIOS-INTERNACIONALES` | 36 | `ingenieria-en-negocios-internacionales.pdf` |
| Sociología | `UNAB-SOCIOLOGIA` | 39 | `sociologia.pdf` |
| Arquitectura | `UNAB-ARQUITECTURA` | 39 | `arquitectura.pdf` |
| Ingeniería Civil Informática | `UNAB-INGENIERIA-CIVIL-INFORMATICA` | 43 | `ing_civil_informatica.pdf` |
| Medicina Veterinaria | `UNAB-MEDICINA-VETERINARIA` | 49 | `medicina_veterinaria.pdf` |
| Administración en Ecoturismo | `UNAB-ADMINISTRACION-EN-ECOTURISMO` | 39 | `ecoturismo.pdf` |
| Diseño de Juegos Digitales | `UNAB-DISENO-DE-JUEGOS-DIGITALES` | 34 | `diseno-de-juegos-digitales.pdf` |
| Diseño de Vestuario y Textil | `UNAB-DISENO-DE-VESTUARIO-Y-TEXTIL` | 34 | `diseno-de-vestuario-y-textil.pdf` |
| Diseño Gráfico | `UNAB-DISENO-GRAFICO` | 34 | `diseno-grafico.pdf` |
| Ingeniería en Marina Mercante | `UNAB-INGENIERIA-EN-MARINA-MERCANTE` | 44 | `ing-marina-mercante.pdf` |
| Ingeniería en Administración de Empresas | `UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS` | 36 | `ing_adm_emp.pdf` |
| Trabajo Social | `UNAB-TRABAJO-SOCIAL` | 43 | `trabajo_social.pdf` |
| Publicidad | `UNAB-PUBLICIDAD` | 34 | `publicidad.pdf` |
| Psicopedagogía | `UNAB-PSICOPEDAGOGIA` | 37 | `psicopedagogia.pdf` |
| Periodismo | `UNAB-PERIODISMO` | 36 | `periodismo.pdf` |
| Pedagogía en Inglés para la Enseñanza Básica y Media | `UNAB-PEDAGOGIA-EN-INGLES-PARA-LA-ENSENANZA-BASICA-Y-MEDIA` | 43 | `ped_ingles.pdf` |
| Pedagogía en Educación Física | `UNAB-PEDAGOGIA-EN-EDUCACION-FISICA` | 47 | `edu_fisica.pdf` |
| Odontología | `UNAB-ODONTOLOGIA` | 44 | `odontologia.pdf` |
| Licenciatura en Física | `UNAB-LICENCIATURA-EN-FISICA` | 34 | `lic_fisica.pdf` |
| Licenciatura en Astronomía | `UNAB-LICENCIATURA-EN-ASTRONOMIA` | 34 | `astronomia.pdf` |
| Ingeniería Física | `UNAB-INGENIERIA-FISICA` | 44 | `ing_fisica.pdf` |
| Ingeniería en Turismo y Hotelería | `UNAB-INGENIERIA-EN-TURISMO-Y-HOTELERIA` | 42 | `ing_turismo.pdf` |
| Ingeniería en Construcción | `UNAB-INGENIERIA-EN-CONSTRUCCION` | 45 | `ing_construccion.pdf` |
| Ingeniería en Computación e Informática | `UNAB-INGENIERIA-EN-COMPUTACION-E-INFORMATICA` | 36 | `ing_computacion.pdf` |
| Ingeniería en Biotecnología | `UNAB-INGENIERIA-EN-BIOTECNOLOGIA` | 41 | `ing_biotecnologia.pdf` |
| Ingeniería en Automatización y Robótica | `UNAB-INGENIERIA-EN-AUTOMATIZACION-Y-ROBOTICA` | 40 | `ing_aut_robot.pdf` |
| Ingeniería en Administración Hotelera Internacional | `UNAB-INGENIERIA-EN-ADMINISTRACION-HOTELERA-INTERNACIONAL` | 39 | `ing_adm_hotel_inter.pdf` |
| Ingeniería Comercial | `UNAB-INGENIERIA-COMERCIAL` | 42 | `ing_comercial_plan_comun.pdf` |
| Ingeniería Civil en Minas | `UNAB-INGENIERIA-CIVIL-EN-MINAS` | 45 | `ing_civil_minas.pdf` |
| Ingeniería Civil Eléctrica | `UNAB-INGENIERIA-CIVIL-ELECTRICA` | 47 | `ing_civil_electrica.pdf` |
| Ingeniería Civil | `UNAB-INGENIERIA-CIVIL` | 52 | `ing_civil.pdf` |
| Ingeniería Ambiental | `UNAB-INGENIERIA-AMBIENTAL` | 46 | `ing_ambiental.pdf` |
| Geología | `UNAB-GEOLOGIA` | 51 | `geologia.pdf` |
| Entrenador Deportivo | `UNAB-ENTRENADOR-DEPORTIVO` | 38 | `entrenador_deportivo.pdf` |
| Educación Parvularia | `UNAB-EDUCACION-PARVULARIA` | 42 | `edu_parvularia.pdf` |
| Contador Auditor | `UNAB-CONTADOR-AUDITOR` | 36 | `cont_audit.pdf` |
| Psicología | `UNAB-PSICOLOGIA` | 43 | `psicologia.pdf` |
| Biología | `UNAB-BIOLOGIA` | 40 | `biologia.pdf` |
| Bachillerato en Ciencias de la Salud | `UNAB-BACHILLERATO-EN-CIENCIAS-DE-LA-SALUD` | 11 | `bachillerato-en-ciencias-de-la-salud-unab.pdf` |
| Artes Visuales | `UNAB-ARTES-VISUALES` | 34 | `artes-visuales.pdf` |
| Ingeniería Civil Biomédica | `UNAB-INGENIERIA-CIVIL-BIOMEDICA` | 45 | `ingenieria-civil-biomedica.pdf` |

## Revisión contra los PDF (2026-12-22)

Se bajaron los 55 PDF y se comprobó cada ramo en la columna de su semestre. 52
mallas coinciden. Las otras tres:

- **Tecnología Médica** tiene cinco menciones con malla propia desde 4.° y la
  ficha web solo dejó leer Otorrinolaringología, que recibían todos. Ahora son
  cinco opciones; `UNAB-TECNOLOGIA-MEDICA` sigue siendo Otorrinolaringología.
- **Ingeniería en Marina Mercante** tiene dos (Cubierta y Máquina) y se había
  cargado solo Máquina, que conserva `UNAB-INGENIERIA-EN-MARINA-MERCANTE`.
- **Ingeniería en Administración de Empresas**: el PDF (subido el 2026-12-04,
  SHA-256 `5e4d392dcbf37f6b…`) trae otro plan que el leído en la ficha el
  2026-12-08. Va como «(plan 2027)» para ingreso desde 2027. El PDF **no dice**
  desde qué cohorte rige: se dedujo de que es el material de la admisión 2027.

| Opción nueva | Código | Ramos | PDF |
|---|---|---|---|
| Tecnología Médica mención Bioanálisis Clínico… | `UNAB-TECNOLOGIA-MEDICA-BIOANALISIS` | 45 | `tecnologia-medica.pdf`, p. 1 |
| … Oftalmología y Optometría | `UNAB-TECNOLOGIA-MEDICA-OFTALMOLOGIA` | 48 | p. 8 |
| … Imagenología y Física Médica | `UNAB-TECNOLOGIA-MEDICA-IMAGENOLOGIA` | 48 | p. 15 |
| … Morfofisiopatología y Citodiagnóstico | `UNAB-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA` | 46 | p. 22 |
| Ingeniería en Marina Mercante mención Cubierta | `UNAB-INGENIERIA-EN-MARINA-MERCANTE-CUBIERTA` | 44 | `ing-marina-mercante.pdf`, p. 1 |
| Ingeniería en Administración de Empresas (plan 2027) | `UNAB-INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS-2027` | 35 | `ing_adm_emp.pdf` |

Cuentas existentes: conservan su carrera y sus ramos. Quien esté en otra mención
la cambia en Ajustes.

## Pendiente, en orden

1. Conseguir el D.U. 35-2024 y confirmar las reglas.
2. Siglas: no están en la ficha ni en el PDF; solo en informes de
   autoevaluación de algunas carreras (calidad.unab.cl).
