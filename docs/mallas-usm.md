# Mallas USM

Revisión del 2026-12-14; vuelta a comparar el 2026-12-22 (ver «Segunda revisión»). Fuentes:

- La ficha de cada carrera en [usm.cl/admision/carreras](https://usm.cl/admision/carreras/)
  y [/carreras-vespertinas](https://usm.cl/admision/carreras-vespertinas/), con
  una tabla «Plan de Estudios» por semestre (sin siglas ni créditos).
- El PDF «Descarga la malla académica» de cada ficha diurna (SharePoint de
  Admisión USM, archivos `<CARRERA>_2026.pdf`, 49 de 50 bajados; el de Minas no
  abre).
- Para Minas (plan 2025), la imagen oficial de la malla
  ([`INGENIERIA-CIVIL-DE-MINAS2026.webp`](https://usm.cl/wp-content/uploads/2026/08/INGENIERIA-CIVIL-DE-MINAS2026.webp),
  «imagen web 2026»), en vez del PDF roto.
- [«Proceso Cambio de Plan de Estudios» 2026-1](https://dee.usm.cl/wp-content/uploads/2026/01/2026-1-Proceso-Cambio-Plan-de-Estudios-Consideraciones-Estudiantes-VF.pdf)
  de la Dirección de Estudios: qué carreras tienen plan rediseñado y desde qué
  año (2025: las civiles salvo Mecánica y Civil, más Plan Común y Comercial;
  2026: Mecánica, Civil, Arquitectura y Diseño de Productos).

## Qué entró

- `CARRERAS_DECLARABLES.usm`: 77 opciones de las 60 fichas. Antes la USM no
  tenía lista y la carrera se escribía.
- Las carreras rediseñadas van en dos opciones, por año de ingreso (como
  Contador Auditor en la FEN): «<carrera> (plan 2025/2026)» con `desdeIngreso`
  y la carrera a secas con `hastaIngreso`. Hallazgo: la tabla web de las
  civiles todavía muestra el plan antiguo de 11–12 semestres; el PDF 2026 trae
  el nuevo de 10. Ing. Civil en Biotecnología no está en la lista de cambio de
  plan y va con una sola opción, del PDF.
- `mallas-usm.js`: 71 mallas, cargadas bajo demanda como las de las otras U.
- `semestres` donde la duración es menor a 10: técnicos 4, ejecuciones
  vespertinas 6, ingenierías y licenciaturas de 8, Químico y Lic. en Ciencias 9,
  Plan Común 4.
- En las carreras no rediseñadas la tabla web y el PDF 2026 coinciden (todos
  los ramos de la tabla aparecen en el PDF).

## Criterio

- Nombre y semestre tal como en la fuente. Se quitan los asteriscos de nota al
  pie («Introducción al Cálculo*», «Diseño Mecánico (*)»). En los PDF «&» se
  escribe «y» y «Comunicación efectiva» con mayúscula, como en el resto.
- Fuera: Electivo/Optativo N (de cualquier tipo), Humanístico/Humanista N,
  «Inglés o Humanista N», «Inglés N / OFG», Deportes, Libre N / Actividad
  co-curricular, «Nª Asignatura de la Mención / Complementaria / Libre
  Elección», Asignatura de Especialización/Especialidad N, Línea Formativa,
  Complementario N, Actividad Formativa N, los casilleros genéricos del Plan
  Común («Ciencias de la Ingeniería (3)») y prácticas sueltas. Educación Física
  I y II, «Práctica en Acción Comunitaria» (es un curso), talleres, seminarios
  y trabajos o memorias de título quedan: tienen nota.
- Un ramo repetido queda solo la primera vez (Ing. Civil Matemática antigua
  lista «Álgebra Lineal» en 2° y 3°).
- Erratas corregidas: Proyecto de Titulo → Título, Elementos de Maquina →
  Máquina, Humanistico → Humanístico, Química Sociedad → Química y Sociedad,
  Oleohidraúlicos → Oleohidráulicos, Minerología → Mineralogía, Termodinámina →
  Termodinámica, Númerico → Numérico (Minas plan 2025), «Dirección
  Estratégica l» → I, coma suelta en «Modelación Ambiental». En Ing. Civil Ambiental antigua, 11°, la tabla pega dos ramos
  («Proyecto de Titulación I Evaluación de Proyectos (Inglés)»): quedan como dos.

## Sin malla (se declaran y los ramos se agregan a mano)

| Opción | Ingreso |
|---|---|
| Ingeniería Civil Industrial Vespertina (ICIPEV) | todos |
| Ingeniería Civil Mecánica | hasta 2025 |
| Ingeniería Civil Plan Común | hasta 2024 |
| Ingeniería Comercial | hasta 2024 |
| Ingeniería Comercial Vespertina (ICV) | todos |
| Ingeniería en Diseño de Productos | hasta 2025 |

Por qué: Mecánica, Diseño de Productos, Plan Común y Comercial no publican su plan
antiguo; las dos vespertinas por trimestres (ICIPEV 11, ICV 9) se dejan sin
malla en vez de forzar trimestres a semestres.

## Mallas

El hash es SHA-256 (primeros 16 caracteres) del PDF, de la imagen o de la
tabla web leída como JSON ordenado, para saber si la fuente cambió en una próxima revisión.

| Opción | Ingreso | Código | Fuente | Semestres | Ramos | SHA-256 |
|---|---|---|---|---|---|---|
| Arquitectura | hasta 2025 | `USM-ARQUITECTURA` | [plan 1311](https://arquitectura.usm.cl/admision-pregrado/plan-de-estudios-1311/) | 11 | 40 | `78914cc4e0fb6ffb` |
| Ingeniería Civil | hasta 2025 | `USM-INGENIERIA-CIVIL` | [imagen del departamento](https://obrasciviles.usm.cl/wp-content/uploads/sites/45/2025/11/malla-Ingenieria-civil.png) | 12 | 49 | `ed9cfa4b485c83b0` |
| Arquitectura (plan 2026) | desde 2026 | `USM-ARQUITECTURA-2026` | PDF 2026 | 10 | 46 | `dc71e15e740100b3` |
| Construcción Civil | todos | `USM-CONSTRUCCION-CIVIL` | tabla web | 10 | 53 | `1b0da279b7d94262` |
| Ingeniería Civil (plan 2026) | desde 2026 | `USM-INGENIERIA-CIVIL-2026` | PDF 2026 | 10 | 53 | `116ac60e4426bd5e` |
| Ingeniería Civil Ambiental | hasta 2024 | `USM-INGENIERIA-CIVIL-AMBIENTAL` | tabla web | 12 | 59 | `a2b22f92c8cc3074` |
| Ingeniería Civil Ambiental (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-AMBIENTAL-2025` | PDF 2026 | 10 | 53 | `121b570b559d4bf4` |
| Ingeniería Civil de Minas | hasta 2024 | `USM-INGENIERIA-CIVIL-DE-MINAS` | tabla web | 11 | 51 | `cfaa504730c5d384` |
| Ingeniería Civil de Minas (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-DE-MINAS-2025` | imagen web 2026 | 10 | 56 | `209bfd1d84d1f77e` |
| Ingeniería Civil Eléctrica | hasta 2024 | `USM-INGENIERIA-CIVIL-ELECTRICA` | tabla web | 12 | 59 | `0e3773da46e571ca` |
| Ingeniería Civil Eléctrica (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-ELECTRICA-2025` | PDF 2026 | 10 | 54 | `5eec679f36a1dc1c` |
| Ingeniería Civil Electrónica | hasta 2024 | `USM-INGENIERIA-CIVIL-ELECTRONICA` | tabla web | 12 | 44 | `10350fcb74dfa204` |
| Ingeniería Civil Electrónica (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-ELECTRONICA-2025` | PDF 2026 | 10 | 51 | `32094594a8b8add8` |
| Ingeniería Civil en Biotecnología | todos | `USM-INGENIERIA-CIVIL-EN-BIOTECNOLOGIA` | PDF 2026 | 10 | 49 | `913e42ad1375b5c6` |
| Ingeniería Civil Física | hasta 2024 | `USM-INGENIERIA-CIVIL-FISICA` | tabla web | 11 | 47 | `078ee64d623abed7` |
| Ingeniería Civil Física (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-FISICA-2025` | PDF 2026 | 10 | 49 | `d76e55e110b3d71a` |
| Ingeniería Civil Industrial | hasta 2024 | `USM-INGENIERIA-CIVIL-INDUSTRIAL` | tabla web | 11 | 50 | `9ead81bad6a62012` |
| Ingeniería Civil Industrial (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-INDUSTRIAL-2025` | PDF 2026 | 10 | 56 | `952840a7190bec26` |
| Ingeniería Civil Informática | hasta 2024 | `USM-INGENIERIA-CIVIL-INFORMATICA` | tabla web | 11 | 42 | `ff6308ac2cb2f577` |
| Ingeniería Civil Informática (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-INFORMATICA-2025` | PDF 2026 | 10 | 50 | `99fcd9f3245898e9` |
| Ingeniería Civil Matemática | hasta 2024 | `USM-INGENIERIA-CIVIL-MATEMATICA` | tabla web | 11 | 44 | `813d0923972da084` |
| Ingeniería Civil Matemática (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-MATEMATICA-2025` | PDF 2026 | 10 | 51 | `0c9af91c97671bde` |
| Ingeniería Civil Mecánica (plan 2026) | desde 2026 | `USM-INGENIERIA-CIVIL-MECANICA-2026` | PDF 2026 | 10 | 53 | `ccefce62c6295e0f` |
| Ingeniería Civil Metalúrgica | hasta 2024 | `USM-INGENIERIA-CIVIL-METALURGICA` | tabla web | 12 | 57 | `6019467868216c21` |
| Ingeniería Civil Metalúrgica (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-METALURGICA-2025` | PDF 2026 | 10 | 55 | `ee93c7e463cc29a1` |
| Ingeniería Civil Plan Común (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-PLAN-COMUN-2025` | PDF 2026 | 4 | 15 | `6192213c400b314e` |
| Ingeniería Civil Química | hasta 2024 | `USM-INGENIERIA-CIVIL-QUIMICA` | tabla web | 12 | 51 | `479ca375771acb89` |
| Ingeniería Civil Química (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-QUIMICA-2025` | PDF 2026 | 10 | 51 | `ca6322bdb12b88c7` |
| Ingeniería Civil Telemática | hasta 2024 | `USM-INGENIERIA-CIVIL-TELEMATICA` | tabla web | 12 | 65 | `e48e19b4d1a1e1f3` |
| Ingeniería Civil Telemática (plan 2025) | desde 2025 | `USM-INGENIERIA-CIVIL-TELEMATICA-2025` | PDF 2026 | 10 | 51 | `c54a64b7e4547529` |
| Ingeniería Comercial (plan 2025) | desde 2025 | `USM-INGENIERIA-COMERCIAL-2025` | PDF 2026 | 9 | 46 | `3f348d3295e41439` |
| Ingeniería de Ejecución en Control e Instrumentación Industrial | todos | `USM-INGENIERIA-DE-EJECUCION-EN-CONTROL-E-INSTRUMENTACION-INDUSTRIAL` | tabla web | 6 | 19 | `31573f1bb6e9425f` |
| Ingeniería de Ejecución en Gestión de la Calidad | todos | `USM-INGENIERIA-DE-EJECUCION-EN-GESTION-DE-LA-CALIDAD` | tabla web | 6 | 21 | `07f09f92a4c4970b` |
| Ingeniería de Ejecución en Gestión Industrial | todos | `USM-INGENIERIA-DE-EJECUCION-EN-GESTION-INDUSTRIAL` | tabla web | 6 | 20 | `6b6dcfd662f0fc05` |
| Ingeniería de Ejecución en Química Mención Control | todos | `USM-INGENIERIA-DE-EJECUCION-EN-QUIMICA-MENCION-CONTROL` | tabla web | 6 | 18 | `8b07adde5c439c27` |
| Ingeniería de Ejecución en Software | todos | `USM-INGENIERIA-DE-EJECUCION-EN-SOFTWARE` | tabla web | 6 | 18 | `314d4112a7e71d03` |
| Ingeniería en Aviación Comercial | todos | `USM-INGENIERIA-EN-AVIACION-COMERCIAL` | tabla web | 10 | 55 | `befb7022e6df1a9d` |
| Ingeniería en Biotecnología | todos | `USM-INGENIERIA-EN-BIOTECNOLOGIA` | tabla web | 8 | 50 | `26f601517fd34dc7` |
| Ingeniería en Construcción, con Licenciatura en Ingeniería | todos | `USM-INGENIERIA-EN-CONSTRUCCION-CON-LICENCIATURA-EN-INGENIERIA` | tabla web | 6 | 26 | `0e9e7bdf130fde1c` |
| Ingeniería en Diseño de Productos (plan 2026) | desde 2026 | `USM-INGENIERIA-EN-DISENO-DE-PRODUCTOS-2026` | PDF 2026 | 10 | 46 | `756c8640f4c3df83` |
| Ingeniería en Fabricación y Diseño Industrial | todos | `USM-INGENIERIA-EN-FABRICACION-Y-DISENO-INDUSTRIAL` | tabla web | 8 | 56 | `01b3834c017f7755` |
| Ingeniería en Informática | todos | `USM-INGENIERIA-EN-INFORMATICA` | tabla web | 8 | 40 | `8c604d3973e797c5` |
| Ingeniería en Mantenimiento Industrial | todos | `USM-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL` | tabla web | 8 | 42 | `af663624206eb38a` |
| Ingeniería en Mantenimiento Industrial, con Licenciatura en Ingeniería | todos | `USM-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL-CON-LICENCIATURA-EN-INGENIERIA` | tabla web | 6 | 21 | `9ef292866180b520` |
| Ingeniería en Prevención de Riesgos Laborales y Ambientales | todos | `USM-INGENIERIA-EN-PREVENCION-DE-RIESGOS-LABORALES-Y-AMBIENTALES` | tabla web | 8 | 57 | `c436c6c8985cbe06` |
| Ingeniería en Proyectos de Ingeniería, con Licenciatura en Ingeniería de Proyectos | todos | `USM-INGENIERIA-EN-PROYECTOS-DE-INGENIERIA` | tabla web | 6 | 22 | `09be055910319863` |
| Licenciatura en Astrofísica | todos | `USM-LICENCIATURA-EN-ASTROFISICA` | tabla web | 8 | 38 | `ce2a796814719b1c` |
| Licenciatura en Ciencias, mención Química | todos | `USM-LICENCIATURA-EN-CIENCIAS-MENCION-QUIMICA` | tabla web | 9 | 37 | `23ec339e16605742` |
| Licenciatura en Física | todos | `USM-LICENCIATURA-EN-FISICA` | tabla web | 8 | 35 | `86f4226424c5296f` |
| Químico | todos | `USM-QUIMICO` | tabla web | 9 | 44 | `6c3f04f9b01abf55` |
| Técnico Universitario Dibujante Proyectista | todos | `USM-TECNICO-UNIVERSITARIO-DIBUJANTE-PROYECTISTA` | tabla web | 4 | 26 | `d7a09bf65cf3aaaf` |
| Técnico Universitario en Administración de Empresas | todos | `USM-TECNICO-UNIVERSITARIO-EN-ADMINISTRACION-DE-EMPRESAS` | tabla web | 4 | 23 | `acc341f1700d8e83` |
| Técnico Universitario en Alimentos | todos | `USM-TECNICO-UNIVERSITARIO-EN-ALIMENTOS` | tabla web | 4 | 23 | `21c584fc7c18f918` |
| Técnico Universitario en Automatización y Control | todos | `USM-TECNICO-UNIVERSITARIO-EN-AUTOMATIZACION-Y-CONTROL` | tabla web | 4 | 23 | `9ad0b5838737dc8e` |
| Técnico Universitario en Biotecnología | todos | `USM-TECNICO-UNIVERSITARIO-EN-BIOTECNOLOGIA` | tabla web | 4 | 24 | `68534500b85e518e` |
| Técnico Universitario en Ciencia de Datos | todos | `USM-TECNICO-UNIVERSITARIO-EN-CIENCIA-DE-DATOS` | tabla web | 4 | 24 | `109326b3cef7bdb2` |
| Técnico Universitario en Construcción | todos | `USM-TECNICO-UNIVERSITARIO-EN-CONSTRUCCION` | tabla web | 4 | 25 | `06b98f63fa8b829a` |
| Técnico Universitario en Electricidad | todos | `USM-TECNICO-UNIVERSITARIO-EN-ELECTRICIDAD` | tabla web | 4 | 23 | `a90c3d4343040ee5` |
| Técnico Universitario en Electrónica | todos | `USM-TECNICO-UNIVERSITARIO-EN-ELECTRONICA` | tabla web | 4 | 24 | `8f1c19410bbfe210` |
| Técnico Universitario en Energías Renovables | todos | `USM-TECNICO-UNIVERSITARIO-EN-ENERGIAS-RENOVABLES` | tabla web | 4 | 24 | `656e76ceaa43b0c7` |
| Técnico Universitario en Informática | todos | `USM-TECNICO-UNIVERSITARIO-EN-INFORMATICA` | tabla web | 4 | 23 | `bc019532225a2fe8` |
| Técnico Universitario en Mantenimiento Aeronáutico | todos | `USM-TECNICO-UNIVERSITARIO-EN-MANTENIMIENTO-AERONAUTICO` | tabla web | 4 | 23 | `ea9bb0881b3f12ba` |
| Técnico Universitario en Mantenimiento Industrial | todos | `USM-TECNICO-UNIVERSITARIO-EN-MANTENIMIENTO-INDUSTRIAL` | tabla web | 4 | 25 | `b930669b22545815` |
| Técnico Universitario en Mecánica Automotriz | todos | `USM-TECNICO-UNIVERSITARIO-EN-MECANICA-AUTOMOTRIZ` | tabla web | 4 | 26 | `a1dcb5042d5dec92` |
| Técnico Universitario en Mecánica Industrial | todos | `USM-TECNICO-UNIVERSITARIO-EN-MECANICA-INDUSTRIAL` | tabla web | 4 | 24 | `768a410289afbfb8` |
| Técnico Universitario en Minería y Metalurgia | todos | `USM-TECNICO-UNIVERSITARIO-EN-MINERIA-Y-METALURGIA` | tabla web | 4 | 25 | `be3b1036053f8ab6` |
| Técnico Universitario en Proyectos de Ingeniería | todos | `USM-TECNICO-UNIVERSITARIO-EN-PROYECTOS-DE-INGENIERIA` | tabla web | 4 | 23 | `dda6fd0292033e95` |
| Técnico Universitario en Química, mención Química Analítica | todos | `USM-TECNICO-UNIVERSITARIO-EN-QUIMICA-MENCION-QUIMICA-ANALITICA` | tabla web | 4 | 23 | `c63843fa7771257e` |
| Técnico Universitario en Química, mención Química Industrial | todos | `USM-TECNICO-UNIVERSITARIO-EN-QUIMICA-MENCION-QUIMICA-INDUSTRIAL` | tabla web | 4 | 24 | `f0e9fac0656f47d9` |
| Técnico Universitario en Robótica y Mecatrónica | todos | `USM-TECNICO-UNIVERSITARIO-EN-ROBOTICA-Y-MECATRONICA` | tabla web | 4 | 24 | `9e50d0b897c4b7bd` |
| Técnico Universitario en Telecomunicaciones y Redes | todos | `USM-TECNICO-UNIVERSITARIO-EN-TELECOMUNICACIONES-Y-REDES` | tabla web | 4 | 24 | `939cfab46d2eca4b` |

## Segunda revisión (2026-12-22)

- Se volvieron a bajar las fichas y los PDF 2026: los ramos de las 69 mallas
  cargadas siguen en su fuente. Civil (plan 2026) e Industrial (plan 2025)
  coinciden además, semestre a semestre, con la imagen que publica su
  departamento.
- Entran los planes antiguos de Arquitectura (página del plan 1311) y de
  Ingeniería Civil (imagen de Obras Civiles, que abrevia: «Dis. Geom. y Cap.
  Vial» → «Diseño Geométrico y Capacidad Vial», «Diseño en Estructura de
  Pavimentos» → «Diseño Estructural de Pavimentos»). «Taller de Introducción a
  la Arquitectura» (anual) y «Proyecto de Titulación» (10.° y 11.°) van una vez.
- Las tildes quedaron en un solo carácter (NFC): 145 venían combinadas. El
  nombre se ve igual y los ramos ya guardados siguen calzando, porque la app
  compara sin tildes. Una tilde combinada había escondido del test tres
  casilleros «Humanístico I/II/III» en Civil Química antigua: quedan fuera, como
  en las demás carreras.
- Comercial antiguo sigue sin fuente: la imagen de comercial.usm.cl es la
  misma malla del plan 2025.

## Siglas

En `SIGLAS_USM_EXTRA`, una tabla por malla, porque el mismo ramo cambia de sigla
entre planes (Educación Física I es DEW100, EFI100 o EFI200). Solo donde el
departamento publica el código:

| Malla | Fuente | SHA-256 |
|---|---|---|
| `USM-ARQUITECTURA` | página del plan 1311 | `78914cc4e0fb6ffb` |
| `USM-ARQUITECTURA-2026` | [plan 1325](https://arquitectura.usm.cl/wp-content/uploads/2026/12/1325-Plan-de-Estudios_2026.pdf) | `1e4ec452c33b6492` |
| `USM-INGENIERIA-CIVIL` | imagen de Obras Civiles | `ed9cfa4b485c83b0` |
| `USM-INGENIERIA-CIVIL-INFORMATICA` | PDF «Plan 73 13» del Departamento de Informática | `4d241c3be532c098` |
| `USM-INGENIERIA-CIVIL-TELEMATICA` | PDF «Plan 3016» de Telemática | `b07e85b348ab2641` |
| `USM-INGENIERIA-CIVIL-ELECTRONICA` | [pregrado del Departamento de Electrónica](https://electronica.usm.cl/pregrado/), tablas «Sigla \| Asignatura» de Casa Central y San Joaquín | `003bccef4b3d00ea` |

El plan 3016 de Telemática es anterior a la tabla de la ficha: sin sigla los
ramos que cambiaron de nombre (los de matemática de 1.° y 2.°, los de inglés y
la titulación). «Proyecto de Ingeniería Civil» va sin sigla: la imagen trae
CIVOP1, que es un casillero. **Créditos: no se cargan.** La USM publica dos
sistemas (USM y SCT) solo para algunas carreras, y sumarlos cambiaría el
promedio de cuentas existentes de simple a ponderado.

Electrónica (plan antiguo), el 2026-12-26: la página traía 91 filas con sigla
(80 nombres, ninguno con dos siglas) y quedaron con sigla 12 de los 44 ramos,
solo por nombre exacto sin tildes ni mayúsculas. Los otros 32 van sin sigla
porque su nombre exacto no está en esa página: Matemática, Física, Inglés,
Educación Física, Química, Programación, los de economía y administración y la
titulación no aparecen, y los que aparecen con otro nombre no se cargan por
parecido («Lab. Sistemas Digitales», «Laboratorio Electrónica A», «Estructura
de Computadores», «Probabilidad y Procesos Aleatorios I»). `USM-INGENIERIA-CIVIL-ELECTRONICA-2025` queda sin siglas hasta
tener su documento: la página lista asignaturas «históricamente dictadas» y el
mismo ramo puede cambiar de sigla entre planes.

## Cómo se leyó

El contenedor no llega a usm.cl. Desde el Mac: `curl` de cada ficha y de cada
PDF (el enlace de SharePoint da una cookie de invitado, con la que
`_layouts/15/download.aspx` entrega el archivo) a `~/Downloads/gh-mallas/usm/`,
empaquetado y pasado al contenedor. Las fichas se leyeron con BeautifulSoup y
los PDF con `pdftotext -bbox-layout`, asignando cada bloque a la columna «N
SEMESTRE» más cercana. El PDF de Física (plan 2025) trae los ramos como imagen
y `pdftotext` no los saca: se leyó a la vista, casillero por casillero
(páginas 2 y 3), el 2026-12-20.

Minas (plan 2025), el 2026-12-22: la tabla «Plan de Estudios» de la ficha es
el plan antiguo (igual a `USM-INGENIERIA-CIVIL-DE-MINAS`) y el PDF sigue sin
abrir, así que se transcribió a mano la imagen oficial de la malla (2500×1165,
10 semestres), casillero por casillero. Su pie menciona el Magíster en Ciencias
de la Ingeniería Metalúrgica y la Ing. Civil Metalúrgica como «alternativas de
estudio» del Departamento, pero los ramos son de Minas (Introducción a la
Minería, Métodos de Explotación, Planificación y Diseño de Minas, Actividad de
Titulación I y II) y no los de `USM-INGENIERIA-CIVIL-METALURGICA-2025`; el
primer año es el común de las civiles (plan 2025), con «Proyecto Inicial» en 1°
e «Introducción a la Programación» en 2°, como en la imagen. Fuera: Electivo
(9° y 10°), Electivo Disciplinar (8°) y Práctica I y II. Errata corregida:
«Modelamiento Númerico» → Numérico; asterisco de «Minas Subterráneas*» quitado.
