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

## Pendiente, en orden

1. ~~Aviso de promedio general aproximado.~~ Hecho en la PR #PRNUM
   (`GH_REGLAS_NOTA_POR_TENANT.udp.promedioGeneral`).
2. Pautas de Derecho por plan (5.3 y 6.0).
3. Siglas de Ciencia de Datos (`eit.udp.cl/asignaturas-2`) e Industrial
   (eii.udp.cl), y créditos de Informática y Telecomunicaciones.
4. Semestres por mención de Ingeniería Comercial (7°–10°), Tecnología Médica
   (4°–10°) e Ingeniería en Administración de Empresas (6°–8°), cuando haya
   una fuente que diga qué ramo es de cuál; siglas desde la oferta XLS.
