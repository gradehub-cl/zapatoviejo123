# UDP: carreras, reglamento y fuentes

Revisión del 2026-11-26. Tenant `udp`, visible desde que entra (Lucas,
2026-11-26). El SQL que la habilita es `supabase/universidades_udp_unab.sql`, que
iba antes de mostrarla.

## Fuentes

Ningún host UDP bloquea por `robots.txt` (solo excluyen `/cms/wp-admin/`).
No hay página de términos ni licencia; solo «© Universidad Diego Portales».

| Dato | Fuente | Estado |
|---|---|---|
| 48 carreras | [admision.udp.cl/carrera-sitemap.xml](https://admision.udp.cl/carrera-sitemap.xml), nombre desde el `og:title` de cada ficha | En `CARRERAS_DECLARABLES.udp` (49 opciones: Informática y Telecomunicaciones va una vez por malla) |
| Malla de Informática y Telecomunicaciones | [eit.udp.cl/asignaturas](https://eit.udp.cl/asignaturas/) y los folletos de [malla curricular](https://eit.udp.cl/carrera-udp/malla-curricular/) | En `mallas-udp.js`, mallas 2026 y 2020 (ver abajo) |
| Mallas | PDF de admisión 2026 bajo `admision.udp.cl/cms/wp-content/uploads/2025/0{8,9}/`, uno por programa (42 distintos) | En `mallas-udp.js` las 47 opciones restantes, leídas de la ficha HTML (ver «Mallas de admisión 2026») |
| Siglas y créditos | [eit.udp.cl/asignaturas](https://eit.udp.cl/asignaturas/) (Informática y Telecom., 174 descriptores), [eit.udp.cl/asignaturas-2](https://eit.udp.cl/asignaturas-2/) (Ciencia de Datos, 42), [eii.udp.cl](https://eii.udp.cl/carrera-udp/malla-curricular/) (Industrial, plan 2018) | Solo esas escuelas |
| Oferta académica | `estudiantes.udp.cl/oa/<CARRERA>.xls` | 404 hasta el 28-12-2026; podría traer siglas |
| Reglamento | [Reglamento del Estudiante de Pregrado, Res. 16/2026](https://www.udp.cl/cms/wp-content/uploads/2026/07/REGLAMENTO-DEL-ESTUDIANTE-DE-PREGRADO-VF-2026-FINAL.pdf) | Leído |
| Derecho | [Res. 07/2026, Reglamento de la Facultad](https://www.udp.cl/cms/wp-content/uploads/2026/03/RESOLUCION-DE-RECTORIA-No-07-APRUEBA-MODIFICACION-REGLAMENTO-DE-DERECHO-2026.pdf) | Leído; no cargado |
| Correo | [@mail.udp.cl](https://estudiantes.udp.cl/servicios-academicos/webmail/) | En `DOMINIOS_CORREO_POR_TENANT` |
| Módulos | Guía del Estudiante 2026, p. 59: 10 módulos de 1 h 20 min desde las 8:30 | En `BLOQUES_HORARIO.udp` ([bloques-horarios](bloques-horarios.md)) |
| Marca | No se encontró un manual de marca público | Sin `colores`: la sigla usa el acento de la app |

## Reglamento general (Res. 16/2026)

- Art. 26: escala 1,0–7,0, notas con un decimal; la final redondea al décimo
  superior desde ,05; aprueba con 4,0. Es la regla común del motor: no lleva
  entrada en `GH_REGLAS_NOTA_POR_TENANT`.
- Art. 24: al menos 3 evaluaciones con un examen o evaluación final; si esta
  pesa más que las otras, no pasa de 40 %. Presentación mínima 3,5 o 4,0
  según la carrera; sin ella se reprueba con la presentación como final.
  Como el mínimo depende de la carrera, no va como regla del tenant.
- Art. 25: recuperativas, examen reprobatorio y eximición los define cada unidad.
- Art. 27: AD = 7,0, AP = 5,0, RP = 3,0 → `CALIFICACIONES_CONCEPTUALES_POR_TENANT.udp`.
- Art. 37: sin la asistencia no rinde examen; con promedio ≥ 4,0 la final es
  RI = 3,9. Pendiente de modelar.
- PGP: [según la UDP](https://estudiantes.udp.cl/formacion-academica/evaluaciones-y-reconocimiento-academico/)
  pondera por **número de sesiones**, con tope de 6 CFG. GradeHub pondera por
  créditos: el promedio general UDP es aproximado (decisión de Lucas,
  2026-11-26; el aviso va en otra PR).

## Derecho (Res. 07/2026), pendiente

- Plan 5.3 y anteriores (art. 55): final 60 % presentación + 40 % examen;
  presentación 50 % solemne + 50 % parciales.
- Plan 6.0, disciplinares (arts. 66, 68 y 70): 70/30; una parcial de 40 % y
  las demás de hasta 30 %; eximición con 6,0; rinde con 3,5; examen bajo 3,0
  deja la final en 3,9.

## Informática y Telecomunicaciones: mallas 2026 y 2020

Revisión del 2026-11-28. Fue la primera carrera de la UDP con malla en GradeHub,
porque su escuela publica el plan ramo por ramo con el programa de cada uno; las
demás entraron el 2026-12-08 desde las fichas de admisión (ver más abajo).
Van los dos planes con estudiantes, como dos opciones de carrera:

| Opción en GradeHub | Código | Ramos | Folleto | SHA-256 |
|---|---|---|---|---|
| Ingeniería Civil en Informática y Telecomunicaciones (malla 2026) | `UDP-EIT-2026` | 43 en 10 semestres | `INGENIERIA-CIVIL-EN-INFORMATICA-Y-TELECOMUNICACIONES.pdf` («actualizada en noviembre 2025») | `8fd35e7e89d78f8626194b823f6e0a585901069725018409bd75a5533b833a40` |
| Ingeniería Civil en Informática y Telecomunicaciones (malla 2020) | `UDP-EIT-2020` | 43 en 10 semestres | `Malla-EIT-1.pdf` («actualizada a octubre del 2021») | `b53669771896b0a2251920b3d620ed2051139c4a30660547e9226cb8a3a80a2b` |

Cómo se leyó:

- **El semestre** sale de la página de asignaturas, que tiene una pestaña por
  malla y un título por semestre, y del folleto de cada malla. Coinciden en
  todos los ramos. En la malla 2026 lo confirma además cada programa.
- **El nombre** es el del programa de cada ramo, con mayúsculas como en el
  folleto. Donde los documentos difieren manda el programa: «Proyecto en TICs
  I» (el folleto 2026 dice «Proyectos»), «Evaluación de Proyectos TICs» en 2026
  y «TIC» en 2020, «Arquitectura de Software» (la página dice «Arquitecturas»).
- **Inglés General I, II y III** de la malla 2026 salen solo del folleto: la
  página no enlaza su programa.

Qué quedó fuera, con el criterio de las otras universidades: los casilleros
«Curso de Formación General» y «Electivo Profesional», y los hitos sin nota:
pasantías laborales (se califican «Aprobada» o «Rechazada»), prácticas
profesionales y actividad de titulación. Por eso no hay 11° semestre.

Decisiones para revisar:

- **Dos opciones y no una.** Los planes comparten solo parte de los ramos y los
  ubican en semestres distintos. El nombre lleva «(malla 2026)» y «(malla
  2020)», que es como los llama la escuela. Ninguna página dice qué generación
  sigue cada plan: lo elige el estudiante.
- **Quien ya había declarado la carrera** guardó solo el nombre, sin malla. Sus
  ramos y notas no cambian; en Ajustes ve su carrera como la escribió y puede
  elegir su plan.

**Siglas** (2026-11-30): en `SIGLAS_UDP_EXTRA`, una tabla por malla, porque
los planes comparten nombres con códigos distintos (Química: CBQ1100 en 2026,
CBQ1000 en 2020). Salen de `programas.tsv`: el código de la página, sin guion,
cuando el PDF del programa coincide o no imprime código. 40 de 43 en 2026
(Inglés General I a III no tienen programa) y 37 de 43 en 2020: sin sigla
quedan Redes de Datos (página CIT-2114, PDF CIT-2100), Electricidad y
Magnetismo (CBF-1002 / CBM1002), Inglés I (CIG-1012 / CIG1002), Inglés II
(CIG-1013 / CIG1003), Introducción a la Economía (CII-2100 / CII-2000) y
Proyecto en TICs II (CIT-3203 / CIT-2303). La sigla se busca con la carrera con
que se cargó el ramo; sin ella no se adivina el plan.

Pendiente de esta carrera: créditos (los programas los declaran, pero la tabla
de créditos existe solo para UC y FEN; cambiarían el promedio general), las 6
siglas en conflicto (la oferta XLS podría zanjarlas) y pautas. De los 86 programas
leídos, 43 traen el peso de cada evaluación, y solo 11 son de 2026. El detalle
está en la [PR #1381](https://github.com/gradehub-cl/zapatoviejo123/pull/1381),
`docs/investigacion/programas-universidades/udp/`.

## Mallas de admisión 2026 (2026-12-08)

Leídas de la sección de malla de las 48 fichas del sitemap
(`admision.udp.cl/carrera/<carrera>/`), una cada pocos segundos desde el
navegador. La ficha muestra la misma malla que su PDF «Descargar malla», con
semestre y nombre de cada casillero, sin sigla. Copia del texto extraído (una
línea por semestre, ramos separados por « ; »): SHA-256
`e34742e151deef63a241be76f873c46f5b7e9003041e6da76e6dc1ddd13a2ea1`.

Cómo se pasó a `mallas-udp.js`:

- Nombre y semestre tal cual (incluidas erratas de la fuente, como «TEFL
  Methogology»). Dentro de cada semestre, en orden alfabético, como la ficha.
- Fuera lo que no nombra un curso: Curso de Formación General (con o sin
  número), Curso de Inglés General sin número (se repite cada semestre),
  Electivo…, Optativo…, «Sociología de Profundización N», «Antropología de
  Profundización Temática», Trayectoria… (Bachillerato) y el semestre de
  intercambio de Ciencia Política.
- Fuera las prácticas sueltas y lo que no lleva nota: Práctica, Práctica I/II,
  Práctica Profesional (1, 2, I, «Mención»), Práctica de Servicio, pasantías y
  Actividad de Titulación/Titulación. Quedan las prácticas con nombre de las
  pedagogías, los internados y las clínicas.
- Un ramo que la ficha repite queda solo la primera vez: internados anuales
  (Medicina, Obstetricia), Clínicas Jurídicas y los talleres Latitud Sur e
  Internacional de Arquitectura, Diseño y Artes Visuales.
- **Menciones mezcladas.** Ingeniería Comercial (3 menciones), Tecnología
  Médica (3) e Ingeniería en Administración de Empresas (3, vespertino)
  comparten ficha, y desde cierto semestre la ficha lista los ramos de todas
  las menciones juntos. Solo van los semestres comunes (Comercial 1°–6°,
  Tecnología Médica 1°–3°, Adm. de Empresas 1°–5°); las menciones comparten
  código y declaran su duración (10, 10 y 8).
- Duración declarada también en los programas cortos: las tres pedagogías
  medias y el Plan Común de Ingeniería (2) y los dos bachilleratos (4).
- Informática y Telecomunicaciones no cambia: sigue con sus mallas 2026 y 2020
  de la escuela (arriba).

Cuentas existentes: quien ya eligió su carrera UDP la tiene guardada por nombre
(sin código de malla) y no cambia nada; ve la malla si vuelve a elegir la
carrera en Ajustes.

| Carrera | Código | Ramos | PDF de la ficha |
|---|---|---|---|
| Pedagogía Media en Matemática | `UDP-PEDAGOGIA-MEDIA-EN-MATEMATICA` | 11 en 2 sem. (hasta 2°) | `PEDAGOGIA-MEDIA-EN-MATEMATICA_2026-1.pdf` |
| Pedagogía en Educación Parvularia | `UDP-PEDAGOGIA-EN-EDUCACION-PARVULARIA` | 30 en 8 sem. (hasta 8°) | `PEDAGOGIA-EDUCACION-PARVULARIA_2026.pdf` |
| Pedagogía en Educación General Básica | `UDP-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA` | 39 en 10 sem. (hasta 10°) | `PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA_2026.pdf` |
| Ingeniería Civil Industrial | `UDP-INGENIERIA-CIVIL-INDUSTRIAL` | 38 en 10 sem. (hasta 10°) | `INGENIERIA-CIVIL-INDUSTRIAL_2026-1.pdf` |
| Pedagogía en Educación Diferencial con mención en Desarrollo Cognitivo | `UDP-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL-CON-MENCION-EN-DESARROLLO-COGNITIVO` | 45 en 10 sem. (hasta 10°) | `PEDAGOGIA-EN-EDUCACION-DIFERENCIAL_2026.pdf` |
| Pedagogía en Inglés | `UDP-PEDAGOGIA-EN-INGLES` | 38 en 10 sem. (hasta 10°) | `PEDAGOGIA-EN-INGLES_2026.pdf` |
| Odontología | `UDP-ODONTOLOGIA` | 47 en 12 sem. (hasta 12°) | `ODONTOLOGIA_2026.pdf` |
| Pedagogía Media en Historia y Ciencias Sociales | `UDP-PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES` | 11 en 2 sem. (hasta 2°) | `PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES_2026.pdf` |
| Pedagogía Media en Lengua Castellana y Comunicación | `UDP-PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION` | 11 en 2 sem. (hasta 2°) | `PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION_2026.pdf` |
| Obstetricia y Neonatología | `UDP-OBSTETRICIA-Y-NEONATOLOGIA` | 31 en 10 sem. (hasta 10°) | `OBSTETRICIA-Y-NEONATOLOGIA_2026.pdf` |
| Ingeniería Civil en Obras Civiles | `UDP-INGENIERIA-CIVIL-EN-OBRAS-CIVILES` | 40 en 10 sem. (hasta 10°) | `INGENIERIA-CIVIL-EN-OBRAS-CIVILES_2026.pdf` |
| Periodismo | `UDP-PERIODISMO` | 46 en 9 sem. (hasta 9°) | `PERIODISMO_2026.pdf` |
| Literatura Creativa | `UDP-LITERATURA-CREATIVA` | 38 en 8 sem. (hasta 8°) | `LITERATURA-CREATIVA_2026-1.pdf` |
| Publicidad | `UDP-PUBLICIDAD` | 34 en 7 sem. (hasta 7°) | `PUBLICIDAD_2026.pdf` |
| Derecho | `UDP-DERECHO` | 39 en 10 sem. (hasta 10°) | `DERECHO_2026.pdf` |
| Contador Auditor – Contador Público | `UDP-CONTADOR-AUDITOR-CONTADOR-PUBLICO` | 43 en 10 sem. (hasta 10°) | `CONTADOR-AUDITOR-CONTADOR-PUBLICO-2026.pdf` |
| Ingeniería Civil en Ciencia de Datos e Inteligencia Artificial | `UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL` | 40 en 10 sem. (hasta 10°) | `INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL_2026.pdf` |
| Enfermería | `UDP-ENFERMERIA` | 36 en 10 sem. (hasta 10°) | `ENFERMERIA_2026.pdf` |
| Diseño | `UDP-DISENO` | 33 en 10 sem. (hasta 10°) | `llll.pdf` |
| Cine de Animación | `UDP-CINE-DE-ANIMACION` | 35 en 9 sem. (hasta 9°) | `CINE-DE-ANIMACION-2026.pdf` |
| Medicina | `UDP-MEDICINA` | 49 en 14 sem. (hasta 14°) | `MEDICINA_2026-1-1.pdf` |
| Ingeniería Comercial mención Administración | `UDP-INGENIERIA-COMERCIAL` | 27 en 6 sem. (hasta 6°) | `INGENIERIA-COMERCIAL-2026.pdf` |
| Ingeniería Comercial mención Economía | `UDP-INGENIERIA-COMERCIAL` | 27 en 6 sem. (hasta 6°) | `INGENIERIA-COMERCIAL-2026.pdf` |
| Ingeniería Comercial mención Emprendimiento | `UDP-INGENIERIA-COMERCIAL` | 27 en 6 sem. (hasta 6°) | `INGENIERIA-COMERCIAL-2026.pdf` |
| Ingeniería Civil Plan Común | `UDP-INGENIERIA-CIVIL-PLAN-COMUN` | 8 en 2 sem. (hasta 2°) | `INGENIERIA-CIVIL-PLAN-COMUN_2026.pdf` |
| Licenciatura en Historia | `UDP-LICENCIATURA-EN-HISTORIA` | 37 en 8 sem. (hasta 8°) | `LICENCIATURA-EN-HISTORIA_2026-1.pdf` |
| Ingeniería en Informática y Gestión | `UDP-INGENIERIA-EN-INFORMATICA-Y-GESTION` | 27 en 8 sem. (hasta 8°) | `INGENIERIA-EN-INFORMATICA-Y-GESTION_2026.pdf` |
| Kinesiología | `UDP-KINESIOLOGIA` | 33 en 10 sem. (hasta 10°) | `KINESIOLOGIA_2026.pdf` |
| Ingeniería en Industria y Logística | `UDP-INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA` | 27 en 8 sem. (hasta 8°) | `INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA_2026.pdf` |
| Ingeniería en Administración de Empresas mención Gestión en Finanzas | `UDP-ING-ADMINISTRACION-EMPRESAS` | 20 en 5 sem. (hasta 5°) | `INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS_2026.pdf` |
| Ingeniería en Administración de Empresas mención Gestión Empresarial | `UDP-ING-ADMINISTRACION-EMPRESAS` | 20 en 5 sem. (hasta 5°) | `INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS_2026.pdf` |
| Ingeniería en Administración de Empresas mención Gestión de Marketing | `UDP-ING-ADMINISTRACION-EMPRESAS` | 20 en 5 sem. (hasta 5°) | `INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS_2026.pdf` |
| Ingeniería en Control de Gestión | `UDP-INGENIERIA-EN-CONTROL-DE-GESTION` | 39 en 9 sem. (hasta 10°) | `INGENIERIA-EN-CONTROL-DE-GESTION-2026.pdf` |
| Contador Auditor | `UDP-CONTADOR-AUDITOR-VESPERTINO` | 29 en 8 sem. (hasta 8°) | `CONTADOR-AUDITOR_2026.pdf` |
| Tecnología Médica mención en Oftalmología y Optometría | `UDP-TECNOLOGIA-MEDICA` | 9 en 3 sem. (hasta 3°) | `TECNOLOGIA-MEDICA_2026.pdf` |
| Tecnología Médica mención Imagenología y Física Médica | `UDP-TECNOLOGIA-MEDICA` | 9 en 3 sem. (hasta 3°) | `TECNOLOGIA-MEDICA_2026.pdf` |
| Tecnología Médica mención Bioanálisis Clínico y Medicina Transfusional | `UDP-TECNOLOGIA-MEDICA` | 9 en 3 sem. (hasta 3°) | `TECNOLOGIA-MEDICA_2026.pdf` |
| Sociología | `UDP-SOCIOLOGIA` | 26 en 7 sem. (hasta 8°) | `SOCIOLOGIA_2026.pdf` |
| Psicología | `UDP-PSICOLOGIA` | 46 en 9 sem. (hasta 9°) | `PSICOLOGIA_2026-2.pdf` |
| Cine y Realización Audiovisual | `UDP-CINE-Y-REALIZACION-AUDIOVISUAL` | 33 en 9 sem. (hasta 9°) | `CINE-Y-REALIZACION-AUDIOVISUAL_2026.pdf` |
| Ciencia Política | `UDP-CIENCIA-POLITICA` | 30 en 8 sem. (hasta 8°) | `CIENCIA-POLITICA_2026.pdf` |
| Bachillerato en Ciencias Sociales y Humanidades | `UDP-BACHILLERATO-EN-CIENCIAS-SOCIALES-Y-HUMANIDADES` | 5 en 2 sem. (hasta 2°) | `BACHILLERATO-EN-CIENCIAS-SOCIALES-Y-HUMANIDADES-2026.pdf` |
| Bachillerato en Administración y Economía | `UDP-BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA` | 4 en 1 sem. (hasta 1°) | `BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA-2026.pdf` |
| Artes Visuales | `UDP-ARTES-VISUALES` | 30 en 8 sem. (hasta 8°) | `ARTES-VISUALES_2026.pdf` |
| Arquitectura | `UDP-ARQUITECTURA` | 35 en 10 sem. (hasta 10°) | `ARQUITECTURA_2026.pdf` |
| Antropología | `UDP-ANTROPOLOGIA` | 31 en 8 sem. (hasta 9°) | `ANTROPOLOGIA_2026.pdf` |
| Administración Pública | `UDP-ADMINISTRACION-PUBLICA` | 37 en 8 sem. (hasta 8°) | `ADMINISTRACION-PUBLICA_2026.pdf` |

## Admisión 2027 (revisión del 2026-12-26)

Las fichas de `admision.udp.cl/carrera/<carrera>/` ya enlazan los PDF de malla
«2027», y en marzo entra la primera generación de ese plan. Esta revisión dice
cuáles cambian frente a lo cargado en `MALLAS_UDP_EXTRA`. **No toca
`mallas-udp.js`**: las que cambian quedan abajo, pendientes.

Cómo se hizo:

- `robots.txt` se volvió a mirar hoy: sigue cerrando solo `/cms/wp-admin/`. Se
  bajaron las 48 fichas del `carrera-sitemap.xml` y el PDF de malla que enlaza
  cada una, uno cada 3 segundos, y se sacó su SHA-256.
- El sitemap trae las mismas 48 fichas del 2026-12-08: ninguna desapareció y no
  hay carreras nuevas. Las tres menciones de Comercial, las tres de
  Administración de Empresas y las tres de Tecnología Médica siguen compartiendo
  PDF: son 41 PDF para las 47 opciones.
- Cada PDF se comparó casillero por casillero y semestre por semestre con lo
  cargado, con el criterio de siempre (fuera Formación General, Inglés General
  sin número, electivos, optativos, prácticas sueltas, pasantías y titulación).
  En los 35 PDF con texto, el nombre y la columna de cada casillero salen del
  texto del PDF; todo lo que no calzó se miró en la página renderizada. Los seis
  PDF de las pedagogías Media en Matemática, Media en Historia, Media en Lengua,
  Básica, Diferencial e Inglés son solo imagen: se leyeron a la vista con zoom y
  todos sus casilleros se leen con certeza, así que no queda ninguno «sin
  comparar».
- Los PDF «2026» siguen publicados en las mismas rutas. Se bajaron también, para
  separar lo que cambia en 2027 de lo que ya difería: lo cargado salió de la
  ficha HTML, no del PDF.
- Comercial (1°–6°), Tecnología Médica (1°–3°) y Administración de Empresas
  (1°–5°) se compararon solo en los semestres comunes, que son los cargados.
- **Informática y Telecomunicaciones** (`UDP-EIT-2026`/`2020`) queda fuera: su
  malla no sale de admisión sino de `eit.udp.cl/asignaturas` (arriba). Su ficha
  enlaza `INGENIERIA-CIVIL-EN-INFORMATICA-Y-TELECOMUNICACIONES_2027.pdf`
  (SHA-256 `5524b22f866f39e1f73cdb90126e30a35e28f159b57d0dba5c82cfef8bf7a6c4`),
  que no se comparó.
- Control: se sortearon tres carreras «igual» (Contador Auditor – Contador
  Público, Tecnología Médica y Periodismo), se volvieron a bajar desde su ficha
  (mismo SHA-256) y se releyeron desde cero en la página renderizada. Las tres
  coinciden ramo por ramo y semestre por semestre.

**Resultado: 34 PDF iguales (38 de las 47 opciones) y 7 carreras que cambian
(9 opciones).** Las iguales quedan confirmadas para el ingreso 2027. Cambian
Ciencia Política, Derecho, Ingeniería Comercial (las tres menciones),
Kinesiología, Licenciatura en Historia, Medicina y Obstetricia y Neonatología.

| Carrera | Código | PDF 2027 («actualizada en…») | SHA-256 | Veredicto |
|---|---|---|---|---|
| Pedagogía Media en Matemática | `UDP-PEDAGOGIA-MEDIA-EN-MATEMATICA` | `PEDAGOGIA-MEDIA-EN-MATEMATICA_2027-.pdf` (solo imagen), dic. 2026 | `dc56db1b55aa629a5fdea76125dcc66048af887a440674025200a44631e14cbe` | igual |
| Pedagogía en Educación Parvularia | `UDP-PEDAGOGIA-EN-EDUCACION-PARVULARIA` | `PEDAGOGIA-EN-EDUCACION-PARVULARIA_2027-.pdf`, dic. 2026 | `5a6a04c8c11cbc4dc493e321ab3757ae6984c095ce39a6756ebda5d708bd9067` | igual |
| Pedagogía en Educación General Básica | `UDP-PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA` | `PEDAGOGIA-EN-EDUCACION-GENERAL-BASICA_2027-.pdf` (solo imagen), dic. 2026 | `111afbd188ff431669c709337945219aa085e79fbb232134fd0bd2bb93a189fd` | igual |
| Ingeniería Civil Industrial | `UDP-INGENIERIA-CIVIL-INDUSTRIAL` | `INGENIERIA-CIVIL-INDUSTRIAL_2027.pdf`, dic. 2026 | `7693eaf9ced24bd173e57b5f0f3f3a113eeff36d9d5842ac141ff71094a6d619` | igual |
| Pedagogía en Educación Diferencial con mención en Desarrollo Cognitivo | `UDP-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL-CON-MENCION-EN-DESARROLLO-COGNITIVO` | `PEDAGOGIA-EN-EDUCACION-DIFERENCIAL_2027-.pdf` (solo imagen), dic. 2026 | `f3a2a7d80ab6f4f6ecaade1c9197b987e44f7214777a9e767f8a132b36d889b1` | igual |
| Pedagogía en Inglés | `UDP-PEDAGOGIA-EN-INGLES` | `PEDAGOGIA-EN-INGLES_2027-.pdf` (solo imagen), dic. 2026 | `a9740dbf1aef050ec7eb7907e0baa38da907959fab195506fefc5bcfe76cba71` | igual |
| Odontología | `UDP-ODONTOLOGIA` | `ODONTOLOGIA_2027-1.pdf`, dic. 2026 | `697f4fc0c405e14e2807735bcdb4118f3bb98c0aa15d92cd79ff345e3af13e7d` | igual |
| Pedagogía Media en Historia y Ciencias Sociales | `UDP-PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES` | `PEDAGOGIA-MEDIA-EN-HISTORIA-Y-CIENCIAS-SOCIALES_2027-.pdf` (solo imagen), dic. 2026 | `a951c3c637046a185c5837fd10a52a1be862138e5f30d3e551123f8a4b022a45` | igual |
| Pedagogía Media en Lengua Castellana y Comunicación | `UDP-PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION` | `PEDAGOGIA-MEDIA-EN-LENGUA-CASTELLANA-Y-COMUNICACION_2027-.pdf` (solo imagen), dic. 2026 | `611a12f0e7cc7ad2231d03a1caccf7d5ebfe1afe87658bbd57af2b42e7fda3be` | igual |
| Obstetricia y Neonatología | `UDP-OBSTETRICIA-Y-NEONATOLOGIA` | `OBSTETRICIA-Y-NEONATOLOGIA_2027-.pdf`, dic. 2026 | `9dbe6d18fc15daba798377f0c6aaa572ae90db33651926893136b064b8d9ba70` | **cambia**: 7°, un ramo cambia de nombre; 9°, dos internados pasan a 10° |
| Ingeniería Civil en Obras Civiles | `UDP-INGENIERIA-CIVIL-EN-OBRAS-CIVILES` | `INGENIERIA-CIVIL-EN-OBRAS-CIVILES_2027.pdf`, dic. 2026 | `3d9ea7b05896dcdbcfc8d641cd54f2230b179d07e23654fe8b04e16b27352905` | igual |
| Periodismo | `UDP-PERIODISMO` | `PERIODISMO_2027.pdf`, dic. 2026 | `7e427f0a235395b1ce42dbe2f32acbf9589f2a440ae4bba75ef5d64ae1e38a57` | igual |
| Literatura Creativa | `UDP-LITERATURA-CREATIVA` | `LITERATURA-CREATIVA-2027.pdf`, oct. 2026 | `d69fc8ab967f29c78c03a9a7bf60660ec7a4f528f4b29ce85eff8458e40dfbb4` | igual |
| Publicidad | `UDP-PUBLICIDAD` | `PUBLICIDAD_2027.pdf`, dic. 2026 | `38ba6c8d46e10669ba2662282bffc77afa558450e25687863ab3b44c6075e1a3` | igual |
| Derecho | `UDP-DERECHO` | `DERECHO_2027.pdf`, dic. 2026 | `c10d66caf57de9bae014dd210daded44f96df6da6b3fd088dd26f3a2c5bd268c` | **cambia**: Comunicación Oral de 1° a 8°; sale un seminario de 9° y entra un ramo; la clínica pasa a ser dos ramos (8° y 9°) |
| Contador Auditor – Contador Público | `UDP-CONTADOR-AUDITOR-CONTADOR-PUBLICO` | `CONTADOR-AUDITOR-CONTADOR-PUBLICO_2027-1.pdf`, dic. 2026 | `a13ae5c893f4f9d898dc83fbdffd4ce7b6075ea7e5c92de08f29bd32216531c1` | igual |
| Ingeniería Civil en Ciencia de Datos e Inteligencia Artificial | `UDP-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-INTELIGENCIA-ARTIFICIAL` | `INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS-E-IA_2027.pdf`, dic. 2026 | `62eb5eee57a051749d82d2aae42a17cc52d390118fe5426906f075a952a8266c` | igual |
| Enfermería | `UDP-ENFERMERIA` | `ENFERMERIA_2027-1.pdf`, dic. 2026 | `e9f77c555bd133915b9edc7a443b90aa77727e51dd52c2b9acccb61746375581` | igual |
| Diseño | `UDP-DISENO` | `DISEN%CC%83O_2027.pdf`, dic. 2026 | `f3f4702a7fd836a4f5dbcea5c2dde2e628e4f548bf5d78f3e7a1f0b25a8296bc` | igual |
| Cine de Animación | `UDP-CINE-DE-ANIMACION` | `CINE-DE-ANIMACION-2027-1.pdf`, dic. 2026 | `2d3700e37fb8ae0fd3ea97f781468e02a102e84eb465984f2a456be446d30835` | igual |
| Medicina | `UDP-MEDICINA` | `MEDICINA_2027.pdf`, nov. 2026 | `bd8c707ae02f85ff766eb2003b5432e75d3a5f471a070bb35c88f5c3c1d30bb9` | **cambia**: Ginecología y Obstetricia de 9° a 10° |
| Ingeniería Comercial mención Administración<br>Ingeniería Comercial mención Economía<br>Ingeniería Comercial mención Emprendimiento | `UDP-INGENIERIA-COMERCIAL` | `INGENIERIA-COMERCIAL_2027.pdf`, dic. 2026 | `0828408bdc1a7f3d1880cba1e3a395a7896ca925e7cccb52fc55065849442711` | **cambia** en 6°: entra Investigación de Operaciones (Mención Economía) y Gestión de Operaciones pasa a Mención Administración (1°–5° iguales) |
| Ingeniería Civil Plan Común | `UDP-INGENIERIA-CIVIL-PLAN-COMUN` | `INGENIERIA-CIVIL-PLAN-COMUN_2027.pdf`, dic. 2026 | `d67b1a9b155b64645c2be1e4a1ce3f2bc49989ee364d1e61cce07d9b8c6aebe8` | igual |
| Licenciatura en Historia | `UDP-LICENCIATURA-EN-HISTORIA` | `LICENCIATURA-EN-HISTORIA_2027-1-1.pdf`, dic. 2026 | `b0ffb82e49a590c3fa5f80631f3f5139f394c50673caaf1221ce0c910f9e6c15` | **cambia**: Museografía y Narrativas de Patrimonio de 7° a 5°; Narrativas Visuales y Sonoras de 8° a 6° |
| Ingeniería en Informática y Gestión | `UDP-INGENIERIA-EN-INFORMATICA-Y-GESTION` | `INGENIERIA-EN-INFORMATICA-Y-GESTION_2027-.pdf`, oct. 2026 | `9487d828c133d3c996fbb077fd8b50b5a379671cf775d7d455658480a75ff4bb` | igual |
| Kinesiología | `UDP-KINESIOLOGIA` | `KINESIOLOGIA_2027-.pdf`, nov. 2026 | `c06d59aceb8ee82ffe7f9cf8aeab5ea3fa35e3b9724c9ddc6661bcae82fb539f` | **cambia**: en 5°, «Aplicación Clínica…» pasa a «Fisiología Clínica de la Actividad Física» |
| Ingeniería en Industria y Logística | `UDP-INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA` | `INGENIERIA-EN-INDUSTRIA-Y-LOGISTICA_2027-.pdf`, oct. 2026 | `6c814e3aafa89fd34b0e5bb31749df5df6647016048ba110f231d7e66f7c0e39` | igual |
| Ingeniería en Administración de Empresas mención Gestión en Finanzas<br>Ingeniería en Administración de Empresas mención Gestión Empresarial<br>Ingeniería en Administración de Empresas mención Gestión de Marketing | `UDP-ING-ADMINISTRACION-EMPRESAS` | `INGENIERIA-EN-ADMINISTRACION-DE-EMPRESAS_2027.pdf`, oct. 2026 | `b91e959e387d11e0e6e9e72a614f274b45728e3adf778b0f0bad220fffbdebff` | igual (1°–5°, los semestres comunes) |
| Ingeniería en Control de Gestión | `UDP-INGENIERIA-EN-CONTROL-DE-GESTION` | `INGENIERIA-EN-CONTROL-DE-GESTION_2027-1.pdf`, dic. 2026 | `e5b944f5ccf6601e9a49098d604cbee0abc309c162aa1e030074b82a12559685` | igual |
| Contador Auditor | `UDP-CONTADOR-AUDITOR-VESPERTINO` | `CONTADOR-AUDITOR_2027-1.pdf`, dic. 2026 | `c07d5c3df7285793dcce5eef85a2450ad174b2ca991d56953c996eef89bd2940` | igual |
| Tecnología Médica mención en Oftalmología y Optometría<br>Tecnología Médica mención Imagenología y Física Médica<br>Tecnología Médica mención Bioanálisis Clínico y Medicina Transfusional | `UDP-TECNOLOGIA-MEDICA` | `TECNOLOGIA-MEDICA_2027.pdf`, dic. 2026 | `5556add34f3b44bbeadb3e4747c671e24ccfa795d24a30c8287c51c00aeebd2e` | igual (1°–3°, los semestres comunes) |
| Sociología | `UDP-SOCIOLOGIA` | `SOCIOLOGIA_2027-1-1.pdf`, dic. 2026 | `77f66b9529dc62e2aae88bf56e3eb5de97466737adf78b592fb9c29532c68094` | igual |
| Psicología | `UDP-PSICOLOGIA` | `PSICOLOGIA_2027-.pdf`, dic. 2026 | `e81f860e005058346383c99b950b37c1fa22cb005831b71dc58f339f82141a0e` | igual |
| Cine y Realización Audiovisual | `UDP-CINE-Y-REALIZACION-AUDIOVISUAL` | `CINE-Y-REALIZACION-AUDIOVISUAL-2027.pdf`, oct. 2026 | `a15f569fdba2020f506342793179ff407aeab66d1324e6ad3ab46599b15f9628` | igual |
| Ciencia Política | `UDP-CIENCIA-POLITICA` | `CIENCIA-POLITICA_2027-1-1.pdf`, dic. 2026 | `c6b9b1031e3b2b8e75dc2ae6bb44a52341fa1272750c89418fb677eddb2b6ae8` | **cambia**: Fundamentos de la Economía de 5° a 4° |
| Bachillerato en Ciencias Sociales y Humanidades | `UDP-BACHILLERATO-EN-CIENCIAS-SOCIALES-Y-HUMANIDADES` | `BACHILLERATO-EN-CIENCIAS-SOCIALES_2027-1-1.pdf`, dic. 2026 | `24626296bcb553c0de39ad40e46ba64bcd20121a5c37efc7012fa202ba7b7855` | igual |
| Bachillerato en Administración y Economía | `UDP-BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA` | `BACHILLERATO-EN-ADMINISTRACION-Y-ECONOMIA_2027.pdf`, dic. 2026 | `dd2ea607b06eb54ec94e6e6817345742d579f94aa45bfe0673e3cb3d616dc373` | igual |
| Artes Visuales | `UDP-ARTES-VISUALES` | `ARTES-VISUALES_2027-1-1.pdf`, dic. 2026 | `02a75c1d560dcf24853974693dfe91b072cec6385848a2ca557abc30ce00f3ae` | igual |
| Arquitectura | `UDP-ARQUITECTURA` | `ARQUITECTURA_2027.pdf`, oct. 2026 | `36873d9c1c44a26ab6fd335b1dc454f3b3796e366b5f40c32cd476fc21fae104` | igual |
| Antropología | `UDP-ANTROPOLOGIA` | `ANTROPOLOGIA_2027-.pdf`, dic. 2026 | `61899b04dad71821777a0266d173c9e7205c8cbf3924ae4216f9000fe8465100` | igual |
| Administración Pública | `UDP-ADMINISTRACION-PUBLICA` | `ADMINISTRACION-PUBLICA_2027-1.pdf`, dic. 2026 | `e0e1a72d309a1d979afd57826975ed5ac7e1c746801bc7a478d3924ae2631c7e` | igual |

### Cambian en 2027, pendientes

No se tocan en esta PR. Cada una necesita su opción aparte para no pisar a
quienes ya cursan el plan 2026, como se hizo en la UDD (commit `8502ea1f`), y
va de a una carrera por PR.

1. **Ciencia Política** (`UDP-CIENCIA-POLITICA`): Fundamentos de la Economía
   pasa de 5° (cargado) a 4°. El 5° queda solo con «Optativo 1–4 / 5to Semestre
   de Intercambio o Diplomado FCSH» y Formación General. Nombres que difieren
   sin ser cambio de plan: el PDF dice «Métodos de Interferencia Causal»
   (cargado «Inferencia») y «Diseño y Evaluación de Proyecto» (cargado
   «Proyectos»).
2. **Derecho** (`UDP-DERECHO`):
   - Comunicación Oral pasa de 1° a 8°.
   - Sale Seminario de Investigación y Escritura Jurídica Avanzada (9°).
   - Entra Tecnología e Inteligencia Artificial en el Derecho (9°).
   - «Clínicas Jurídicas (o Pasantía Supervisada)», cargada en 8°, pasa a ser
     dos ramos: Clínica Jurídica I (8°) y Clínica Jurídica II (o pasantía
     supervisada) (9°).

   El PDF dice «Taller de Investigación y Escritural Legal» (1°): errata del
   PDF; lo cargado dice «Escritura».
3. **Ingeniería Comercial**, las tres menciones (`UDP-INGENIERIA-COMERCIAL`).
   En 6° entra Investigación de Operaciones, con el color de la Mención
   Economía, y Gestión de Operaciones, que en el PDF 2026 tenía el color común
   «Administración de Empresas», ahora tiene el de la Mención Administración.
   El 6° deja de ser común a las tres menciones: la opción compartida tendría
   que llegar hasta 5°, o separarse por mención desde 6°. De 1° a 5° no cambia
   nada.
4. **Kinesiología** (`UDP-KINESIOLOGIA`): en 5°, «Aplicación Clínica de la
   Actividad Física» (así en lo cargado y en el PDF 2026) pasa a llamarse
   «Fisiología Clínica de la Actividad Física».
5. **Licenciatura en Historia** (`UDP-LICENCIATURA-EN-HISTORIA`):
   - Museografía y Narrativas de Patrimonio pasa de 7° a 5°.
   - Narrativas Visuales y Sonoras pasa de 8° a 6°. En el PDF termina en
     «Historia y Medios»; lo cargado dice «Historias».

   El PDF abrevia varios ramos que no cambian de semestre: «Chile XIX»,
   «Europa XX», «Seminario Investigación: Chile I», «Seminario Grado I»,
   «Historia Antigua y Medieval», «Historia Moderna Europea»,
   «Metodología en Investigación Histórica I», «Métodos en Investigación
   Histórica II».
6. **Medicina** (`UDP-MEDICINA`): Ginecología y Obstetricia pasa de 9° a 10°.
   El PDF 2026 la ponía en 9° y en 10° («puede ser cursada el noveno o décimo
   semestre») y se cargó en 9°; el 2027 la pone solo en 10°, con la misma nota.
   Pediatría queda solo en 9°, donde ya está. Hay además diferencias que ya
   estaban en el PDF 2026 y conviene resolver en la misma PR:
   - Internado Electivo: cargado en 11°, el PDF lo pone en 13°.
   - «Internado Medicina Interna y Geriatría» (11°): el PDF trae «Internado de
     Medicina Interna 1» (11°) e «Internado de Medicina Interna 2» (13°).
7. **Obstetricia y Neonatología** (`UDP-OBSTETRICIA-Y-NEONATOLOGIA`):
   - En 7°, «Integrado Disciplinar Basado en Simulación» (así en lo cargado y
     en el PDF 2026) pasa a llamarse «Integrado Disciplinar».
   - Internados: el PDF 2027 pone Obstetricia y Neonatología en 9°, y
     Ginecología y APS en 10°, con la nota de que los cuatro son rotativos
     durante el año. Lo cargado tiene los cuatro en 9° y repite «Internado APS»
     en 10°. El PDF 2026 decía solo «Internado Profesional I–IV».

### Diferencias de nombre que no son del plan 2027

Anotadas, no se tocan aquí: un cambio en una malla cargada le llega a cuentas
que ya la usan, y cada arreglo va en su PR. Vienen de que lo cargado salió de
la ficha HTML y no del PDF, o de cambios de redacción del PDF sin cambio de
ramo ni de semestre.

- **Inglés General numerado.** Casi todos los PDF numeran Inglés General (I–III,
  o hasta V en Comercial; «Inglés Específico IV» en Contador Auditor – Contador
  Público), y la ficha HTML lo decía sin número, así que casi no se cargó. Lo
  cargado lo trae solo en Historia, Diferencial y Antropología. Si se carga,
  es para todas las carreras a la vez.
- **Ramos de verano** (Contador Auditor, Administración de Empresas, Industria
  y Logística, Informática y Gestión): van entre dos semestres con el ícono
  «Semestre de Verano»; están cargados en el semestre anterior, igual que en
  2026. Arquitectura tiene además «Taller Internacional de Verano», entre 4° y
  5°, que no está cargado.
- **Franjas internacionales**: «Taller Internacional / Latitud Sur» es una
  franja de varios semestres (Artes Visuales 3°–6°, Diseño 5°–8°); en Artes
  Visuales está cargada como dos ramos, Taller Latitud Sur (3°) y Taller
  Internacional (4°). Igual que en 2026.
- Pedagogía Media en Matemática: el PDF trae también una «Ruta tiempo parcial»
  de 4 semestres (SIES `I3S1C655J1V2`) con los mismos 11 ramos. No está
  cargada; lo cargado es la ruta de tiempo completo (`I3S1C655J1V1`).
- Contador Auditor – Contador Público: «Práctica II» pasa de 8° a 9° en el PDF
  2027; no está cargada (práctica suelta).
- Nombres de lo cargado frente al PDF 2027, mismo ramo y mismo semestre:
  - Administración Pública: «Matemáticas I/II» y «Teoría y Conceptos de
    Políticas Públicas» (PDF «Matemática I/II», «Teorías y Conceptos de las
    Políticas Públicas»).
  - Antropología: «Inglés I», «Inglés II», «Inglés» (PDF «Curso de Inglés
    General I/II/III»).
  - Cine de Animación: «Taller Animación Stop-Motion» (PDF «Taller de…»).
  - Cine y Realización Audiovisual: I/II donde el PDF dice 1/2.
  - Contador Auditor – Contador Público: «Finanzas de la Empresas Corto Plazo»,
    «Auditorías Tributaria», «Inglés Específico» (PDF «Finanzas de la
    Empresa…», «Auditoría Tributaria», «Inglés Específico IV»).
  - Contador Auditor: «Matemática para los Negocios», «Tecnología de
    Información de Negocios» (PDF «Matemáticas…», «Tecnologías…»).
  - Ciencia de Datos: «Arquitecturas para IN» (el PDF 2027 lo escribe
    completo: «Arquitecturas para Inteligencia de negocios»).
  - Control de Gestión: «Gobierno de SI» (el PDF 2027: «Gobierno de Sistema de
    Información»).
  - Diseño: «Laboratorio Interdisciplinario IV» (PDF «Interdisciplinar»).
  - Informática y Gestión: «Costo y Preparación de Proyectos», «Base de Datos»
    (PDF «Costos…», «Bases de Datos»).
  - Kinesiología: «Proyectos de Investigación II» (PDF «Proyecto…»).
  - Literatura Creativa: «Escritura Avanzada» (PDF «Escrituras Avanzadas»).
  - Medicina: «Órganos de los Sentidos 1/2» (PDF «Especialidades de Órganos de
    los Sentidos 1/2»).
  - Obstetricia: «Gineco-oncológica» (PDF «Ginecooncológica»).
  - Parvularia: «Estrategia de Apoyo para la Inclusión», «Construcción
    Conocimiento Matemático 2: Formas y Espacios» (PDF «Estrategias…»,
    «Construcción del Conocimiento Matemático 2: Formas y Espacio»).
  - Básica: «Política Educativa» (PDF «Política Educativa y Liderazgo
    Docente», igual que en 2026).
  - Pedagogía en Inglés: «TEFL Methogology», «TEFL Methodolody», «Writing
    Academic Purposes», «Language Foundations III: Grammar II» (PDF «TEFL
    Methodology», «Writing for Academic Purposes», «Language Foundations 3:
    Lexico Grammar II»; numera con arábigos).
  - Pedagogía Media en Historia: «Políticas Educativas y Prácticas Docentes en
    la Enseñanza» (le falta «Media»).
  - Psicología: «Psicodiagnóstico Infantojuvenil», «… y Recursos Humanos»
    (PDF «Infanto-juvenil», «y RR.HH»).
  - Publicidad: «Analítica y Audiencia Digitales» (PDF «Audiencias»).
  - Sociología: «Matemáticas para Sociología», «Estructura y Sistemas
    Sociales», «Acción e Interacción Social», «Culturas y Prácticas»,
    «Seminario de Grado I/II» (PDF «Matemáticas para la Sociología», «Teoría
    de las Estructuras y Sistemas», «Teorías de la Acción e Interacción
    Social», «Teoría de la Cultura y las Prácticas», «Seminario de Titulación
    I/II»).
  - Obras Civiles: el PDF dice «Cálculo en varias Variables» y
    «Electromagnetismo y Fisica Moderna» (erratas del PDF; lo cargado está
    bien).

## Pendiente, en orden

1. ~~Aviso de promedio general aproximado.~~ Hecho en la PR #2364
   (`GH_REGLAS_NOTA_POR_TENANT.udp.promedioGeneral`).
2. Pautas de Derecho por plan (5.3 y 6.0).
3. Siglas de Ciencia de Datos (`eit.udp.cl/asignaturas-2`) e Industrial
   (eii.udp.cl), y créditos de Informática y Telecomunicaciones.
4. Semestres por mención de Ingeniería Comercial (7°–10°), Tecnología Médica
   (4°–10°) e Ingeniería en Administración de Empresas (6°–8°), cuando haya
   una fuente que diga qué ramo es de cuál; siglas desde la oferta XLS.
5. Las 7 mallas que cambian en 2027 (ver «Cambian en 2027, pendientes»), cada
   una con su opción aparte y de a una carrera por PR.
