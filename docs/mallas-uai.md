# Mallas UAI: fuentes de la ampliación de octubre

Revisión del 2026-10-04. Se contrastaron los nombres **y las columnas del
diagrama**, no solo el texto extraído, con los PDF enlazados desde la
[página oficial de mallas y folletos](https://www.uai.cl/admision/mallas-curriculares-y-folletos).
Son los planes publicados al consultar, sin atribuirles una cohorte que el
documento no declara. Las sugerencias se confirman contra el horario personal.

| Plan añadido | ID en GradeHub | Fuente oficial |
|---|---|---|
| Comercial, Licenciatura en Administración de Empresas | `UAI-INGENIERIA-COMERCIAL-ADMINISTRACION` | [PDF](https://uai.cdn7pm.net/documentos/malla-licenciatura-administracion-de-empresas.pdf) |
| Comercial + Sociología, Licenciaturas en Economía y Sociología | `UAI-DOBLE-TITULO-INGENIERIA-COMERCIAL-SOCIOLOGIA-ECONOMIA` | [PDF](https://uai.cdn7pm.net/documentos/malla-doble-titulo-ingeneria-comercial-sociologia-economia.pdf) |
| Diseño, ingreso vía plan común de Comercial | `UAI-INGENIERIA-EN-DISENO-VIA-COMERCIAL` | [PDF](https://uai.cdn7pm.net/documentos/malla-ingenieria-en-diseno-via-ing-comercial.pdf) |

Los tres planes se mantienen separados de Comercial-Economía,
Comercial + Sociología-Administración y Diseño vía Civil. Esas opciones
anteriores conservan su ID y sus mallas; su etiqueta ahora identifica el plan.
La lista pasó de 23 a 26 opciones con malla; con Ingeniería Civil (Plan Común),
que entró después, son 27. No son tres carreras nuevas de
admisión: son tres vías o licenciaturas que faltaban.

**Desde el 2027-01-01 al registrarse sale una sola «Ingeniería Comercial»**
(`UAI-INGENIERIA-COMERCIAL-PLAN-COMUN`): la licenciatura se elige después, desde
Ajustes o el planificador, como el major de Ingeniería UC. Su malla son los
semestres 1° a 3°, iguales en los PDF de Economía y de Administración. Las dos
licenciaturas conservan su ID y su malla; quien ya tenía una no cambia.

### Decisiones de transcripción

- No se copian Electivos, Optativos, Major I–VII, Disciplinar Historia ni
  bloques de especialización como si fueran cursos. Tampoco se inventan
  créditos, códigos, requisitos, fechas o ponderaciones a partir del diagrama.
- Los CORE dibujados sobre dos semestres se sugieren al comienzo del bloque,
  sin inventar una separación I/II. En los tres PDF nuevos, Escritura
  Argumentativa está en la segunda columna. La excepción antigua de
  Civilización Contemporánea II en Comercial se conserva, sin extenderla a
  otras carreras a partir de una inferencia.
- Comercial-Administración tiene cursos nombrados hasta sexto semestre; los
  bloques del séptimo al décimo no identifican asignaturas.
- En Sociología-Economía los bimestres de décimo y undécimo se agrupan en su
  semestre. Sociología de las Crisis y Taller Práctico abarcan ambos: se
  sugieren al comienzo del bloque, en décimo. En undécimo se incluyen
  Fundamentos Teóricos I y II; no se duplican ni se inventan fechas.
- Diseño vía Comercial tiene sus propios nombres: Taller de Interfaces,
  Del Átomo al Bit, Taller de Espacios, Diseño y Construcción de Interfaces y
  Taller Complejo. La columna sexta está después de una separación más ancha;
  no se confunde con séptimo. Noveno y décimo solo publican magísteres.
- Se conservan las diferencias de nombre entre documentos, sin afirmar
  equivalencias académicas sin código. Por ejemplo, Seminario **del** Diseño
  Aplicado y Seminario **de** Diseño Aplicado. La búsqueda existente ya ignora
  tildes y mayúsculas; no se añaden aliases ni se reinterpretan ramos guardados.
- `Modelación 2_3D y Gráfica` se transcribe como `Modelación 2D, 3D y Gráfica`,
  igual que el nombre ya utilizado en la vía Civil. No se le atribuye código.

### Pendientes que requieren otra fuente

- [Comunicación Estratégica + Comercial](https://uai.cdn7pm.net/documentos/malla-articulacion-comunicacion-estrategica-con-ingenieria-comercial.pdf)
  se titula **“Propuesta de malla curricular”**. No se presenta como plan
  verificado hasta confirmar su vigencia y a quién aplica.
- Los Talleres de Lanzamiento I–III de Comercial son franjas laterales entre
  columnas. Su ubicación gráfica no confirma un semestre de inscripción.
  Faltan programa o catálogo para incorporarlos con esa precisión.
- La [vía Civil de Diseño](https://uai.cdn7pm.net/documentos/malla-ing-en-diseno-via-ing-civil.pdf)
  publica **Física II en segundo y tercer semestre**. No se cambia segundo a
  Física I por analogía con otras ingenierías. (Los CORE de esa transcripción
  se corrigieron el 2026-12-22.)
- La página ofrece más dobles titulaciones de Diseño y articulaciones de
  Industrial con especialidades. No se mezclan en una malla general ni se
  anuncian como transcritas en esta ampliación.
- Resuelto: el selector de semestre del onboarding ya no se corta en undécimo.
  `semestresDeCarrera` (`src/app/onboarding-estado.js`) ofrece hasta el último
  semestre de la malla, así que el duodécimo de Sociología-Economía se puede
  elegir.
- Estos PDF no publican SCT ni evaluaciones. Los programas que sí incluyen
  esos datos siguen siendo una fuente distinta y requieren verificar sección
  y período; las mallas nuevas no cambian los presets de la UAI.

### Identificación de los PDF revisados

SHA-256 del archivo descargado, para reconocer cambios posteriores en una URL
que no declara versión:

```text
68df8d5a2ebc3f9b88c7493c6a4471fe59491d32c9ce4e2b46c0a288e0aa075c  malla-licenciatura-administracion-de-empresas.pdf
17a56469ff4861484b9dbd99d0153f8860d2f737d4924574bf78c9c2087bddae  malla-doble-titulo-ingeneria-comercial-sociologia-economia.pdf
ab8c563426d144be7c615c5eee7a4acb717b2d84f5529c64fdc17a146b3f6ca8  malla-ingenieria-en-diseno-via-ing-comercial.pdf
119c2fca8f71143e1fba75e044950473db8fa477bb32551c9be34fb3bee7a433  malla-ing-en-diseno-via-ing-civil.pdf
fb04b6a34d22f45dcb60a2c5a222641674944a20532c4bd916b152e80619a98b  malla-articulacion-comunicacion-estrategica-con-ingenieria-comercial.pdf
```

### Cuentas existentes y verificación

No hay SQL ni migración: `gradehub_v1`, los IDs de carrera, el origen de los
ramos, créditos, notas y pautas existentes se conservan. Ningún ramo se agrega
automáticamente a una cuenta ya creada. Quien quiera cambiar de plan puede
elegirlo explícitamente en el selector existente.

`tests/mallas-uai-planes.test.js` comprueba las sugerencias por semestre,
separación de las tres vías, búsqueda desde otra carrera UAI, ausencia de
datos inventados y reapertura de cuentas sintéticas con pauta propia.
Los tests anteriores de Comercial y onboarding siguen comprobando los planes
antiguos y sus enlaces.

## Revisión del 2026-12-22: todas las mallas contra su PDF

Se miraron columna por columna las 26 opciones que publican un PDF. Las mallas
más antiguas venían de un texto extraído sin mirar el diagrama y tenían ramos
en otro semestre, repetidos o faltantes. Se corrigieron en su mismo ID: la
malla solo sugiere, así que ningún ramo guardado cambia.

| Malla | Qué se corrigió |
|---|---|
| Ingenierías civiles (7) | CORE en su semestre (Literatura 3°, Ciencias 5°, Ética 6°, Arte 7°), Práctica Operario en 4° y ramos de especialidad en su columna. Entran Sistemas Operativos (Informática), Biología y Ambiente y Valorización de Residuos (Bioingeniería), Tecnología del Hormigón y Proyectos de Ingeniería (Obras Civiles), Investigación de Operaciones (Minería). Salen de Mecánica dos ramos que el PDF no trae |
| Psicología | 7° repetía 6°. Ética va en 5° y entra Neuropsicología |
| Derecho | Liderazgo va en 8°; entra Aprendizaje Experiencial en 7° |
| Arquitectura + Industrial | Reordenada completa desde 4°, tenía ramos dos veces. El PDF declara ingreso 2026 |
| Derecho + Comercial | Reordenada completa, tenía ramos dos veces. Entran Marketing, Estrategia, Procesal Penal, Derecho del Trabajo y Arte y Humanidades |
| Computer Science, Negocios y Tecnología, International Management | Repetidos fuera y cada ramo en su columna. Los Talleres de Lanzamiento salen de International Management: su PDF no los trae |
| Periodismo, Comunicación Estratégica | Cambio y Procesos Sociales/Políticos/Globales van en 2°/3°/4°; entra Comunicación Política y Entorno Digital. El PDF no trae Talleres de Expresión Oral |
| Ciencias del Comportamiento y Negocios | Del 7° en adelante mezclaba los ramos de tres magísteres distintos. Quedan solo los cursos comunes a los tres |
| Comercial (Economía) | Escritura Argumentativa en 2° y Literatura y Humanidades en 3°, igual que Administración |
| Diseño vía Civil | CORE en su semestre y entra Diseño y Construcción de Interfaces |

**Comercial + Sociología cambió.** La UAI reemplazó los dos PDF el 2026-10-19.
Los planes nuevos quedan aparte, con `-2027` en el ID y para ingresos desde
2027; las mallas anteriores siguen para quienes entraron hasta 2026. El PDF no
declara cohorte: el corte por año es una decisión de GradeHub para no moverle
la malla a nadie que ya estudia.

Lo que queda abierto:

- El [folleto del plan común](https://uai.cdn7pm.net/documentos/folleto-pregrado-ingenieria-civil-plan-comun.pdf)
  (noviembre de 2025) coincide con los PDF sueltos salvo dos casos, donde se
  mantuvo el PDF de la malla: Informática (Microeconomía en 6° y Sistemas de
  Información repetido en 7° y 8°, parece copiado de Industrial) y Minería
  (Estática Aplicada en vez de Introducción a la Minería en 5°).
- Ingeniería Aeroespacial no aparece en la página de mallas: no se pudo
  contrastar y queda como estaba.
- Los PDF sueltos de las ingenierías dicen «cohorte Admisión 2021», pero son los
  que la UAI sigue enlazando y el folleto de 2025 los repite.

SHA-256 de los PDF de esta revisión:

```text
fb04b6a34d22f45dcb60a2c5a222641674944a20532c4bd916b152e80619a98b  malla-articulacion-comunicacion-estrategica-con-ingenieria-comercial.pdf
c29168741e596cdb7f9941f02b830e8e50b82d31cb8cfbe4f0e725dcbe788353  malla-bachillerato-ing-civil-uai.pdf
83c3ec50531eb19609d6503549de70a8b3603f4de9ece4056927d8d6315540ce  malla-bachillerato-ing-comercial.pdf
b27462f95fdc2aee01aee09f5f5419f3e1bcc713c39c45cc252846eb474bdd7b  malla-carrera-ingenieria-civil-industrial.pdf
525a58969336f2d04132a0d59ba126b9869a97136de745edc98cfe742c8f538b  malla-ciencias-del-comportamiento-y-negocios.pdf
df5c8bb67277630391314c1e2b7b7ec8bcbd3acc33f9c4fc736f85172ba56ed8  malla-comunicacion-estrategica-uai.pdf
6d96dfc567d061dd30d0da5e737a174baabc03207fd545c993816ab9de35ce6d  malla-curricular-doble-titulo-arquitectura-ingenieria.pdf
f6a9789a9d6222abbb623b93de4df6d197daffd747b3bcec44529a17ac2d6064  malla-curricular-psicologia.pdf
8d3bab302f6ffb63f7a1a1ffc9859ee116b20ab9345222ca70527a0d6c95c1e3  malla-doble-grado-derecho-e-ing-comercial.pdf
adcb5796362ccb696706324204007b265419f706f2374363ba5ad13efbe3c877  malla-doble-titulacion-especialidad-mas-ing-civil-industrial.pdf
1d857a04a9753fb07c19ad0783acff946c7ac42c2b50ab6806d26a43cb69a6d9  malla-doble-titulo-ingeneria-comercial-sociologia-administracion-de-empresas.pdf
9724b396fa2794c147111280a0962a1bed2a28208bed3148062072e0610f16fb  malla-doble-titulo-ingeneria-comercial-sociologia-economia.pdf
223ac9d38e00e217efec38c9cf898a75a6bc596b6e0cfddfb8d396846f8beb25  malla-especialidad-mas-ingenieria-civil-industrial.pdf
119c2fca8f71143e1fba75e044950473db8fa477bb32551c9be34fb3bee7a433  malla-ing-en-diseno-via-ing-civil.pdf
9e31ca643efd5431c195a0c4cfbf80da6c1f2d4ebb0205b55de8d00c3ccd295e  malla-ingenieria-civil-industrial-y-especialidad.pdf
b50066313fd83299f50eed4130d5a431196cc12014b1c3a38f66c444e4857d09  malla-ingenieria-en-computer-science.pdf
89962911ed6004d84b9497c99a61d3abdaed96d2b873c123ac9a4cea9e53d528  malla-ingenieria-en-diseno-doble-titulacion-bioingenieria.pdf
ecc8a0bd568c54d41a772322b043dcc4d4344038147266b1becb44e6f3ca23e5  malla-ingenieria-en-diseno-doble-titulacion-civil.pdf
5ceef008f3caff3d90e8b1d8ff2a918201debe1328506e671412f8602004e932  malla-ingenieria-en-diseno-doble-titulacion-comercial.pdf
ab8c563426d144be7c615c5eee7a4acb717b2d84f5529c64fdc17a146b3f6ca8  malla-ingenieria-en-diseno-via-ing-comercial.pdf
ac8c6d43d9240733255b8ea48ace55a35c6cca3af404961e121e8a8d4aa29ee4  malla-international-management-2025.pdf
68df8d5a2ebc3f9b88c7493c6a4471fe59491d32c9ce4e2b46c0a288e0aa075c  malla-licenciatura-administracion-de-empresas.pdf
c8c38f890e51f20fc4ccd9047fba5031f406e552e4e38c11fad317c56e7b08d2  malla-licenciatura-economia.pdf
065a1d3278febe9f410fb362576dec005439375d1ac0c382d515e4f1f9e975f5  malla-pregrado-derecho.pdf
eaa880c3a906fff51a05ed40cc690db83a4ee5708719bdc6e51f873c2ebe16d3  malla-pregrado-ing-civil-informatica.pdf
67f6a7649c51e433d6ea09d0c9c6f9e7747183153e201439ac184f5ea7b6455d  malla-pregrado-ingenieria-civil-en-bioingenieria.pdf
26beb4a0cc6c905bff326624a4aca9d67bb80d0b576eadaf87bb462a8efe02c9  malla-pregrado-ingenieria-civil-en-energia.pdf
06877ad4b6197cdea2becf68b9f6ed58a60bb63946aa356e9a5d42ac892bb575  malla-pregrado-ingenieria-civil-en-mineria.pdf
e5162aad365e037e07ff8cae77bbed6fb07387cafd9ddd62771d61e9339dc260  malla-pregrado-ingenieria-civil-mecanica.pdf
6b0119d8ab07d9d4d39a8abdbc32c52052659701f63a3fbb9f1cb34758caaf15  malla-pregrado-ingenieria-civil-obras-civiles.pdf
93f764a05a346352da67558e60f3318e492d488cd7d3e2de06dab8cbd2dae7e3  malla-pregrado-ingenieria-en-negocios-y-tecnologia.pdf
0e7c27b40801e8747b187d331d1c2edab9ed319392d02f291f0c58239be53f19  malla-pregrado-periodismo.pdf
```

## Prerrequisitos: buscados y no publicados (2026-12-31)

Ni los reglamentos de 2024 ni las páginas públicas del sitio que se revisaron dicen
qué pide cada ramo. Nada se cargó: el planificador sigue el orden de la malla.

**Qué pedirle a un estudiante:** pantallazo de la malla o del avance curricular de la
intranet donde se vean los requisitos de cada ramo, o los programas de los ramos.
