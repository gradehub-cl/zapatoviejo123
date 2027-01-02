# Carreras Universidad de Concepción: fuente y decisiones

Revisión del 2026-12-23 (#1445). Antes la UdeC se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano (lo encontró
la auditoría de #1376, cuenta 5, Enfermería UdeC). Ahora trae **92 carreras
declarables** (al principio, ninguna con malla; ver «Mallas cargadas»). Desde el 2026-12-23 Enfermería (Campus
Concepción) trae malla, desde el 2026-12-25 también Derecho y Psicología y
desde el 2026-12-26 Medicina, Odontología e Ingeniería Comercial (Campus
Concepción): de las 92, **6 con malla y 86 sin**; ver «Mallas cargadas».

## De dónde sale

- Página: [admision.udec.cl/carreras-udec](https://admision.udec.cl/carreras-udec/)
  («Carreras de pregrado»), leída el 2026-12-23 con `curl` desde el Mac.
  `admision.udec.cl/carreras/` redirige ahí.
- SHA-256 del HTML leído: `1520a73ba19dd5be861ffb4bbb7c15b0db6e0c31e7c2a662421090de6d869677`
  (la página es WordPress y cambia con cualquier edición; el hash dice qué
  versión se leyó, no sirve para comparar).
- La página no dice el año de admisión. La portada de admision.udec.cl habla
  de la Admisión 2027, así que se toma como la oferta vigente para ese proceso.

## Criterio

- El nombre va **tal como lo publica la página**, con sus mayúsculas, la raya
  («–») y la barra («Traducción / Interpretación en Idiomas Extranjeros»,
  «Químico/a Analista»). No se agregaron alias.
- **Sedes.** La página separa Campus Concepción (74), Campus Chillán (7) y
  Campus Los Ángeles (11). Las de Chillán y Los Ángeles se publican con la
  sede en el nombre («Enfermería – Chillán») y cada una tiene su propia ficha,
  así que se declaran así, una opción por sede, como las de Villarrica en la
  UC. Las de Concepción van sin sufijo, como en la página. Así, cuando llegue
  la malla de una sede, se engancha a esa opción sin tocar las otras.
- «Ingeniería Civil – Primer Año Común» va aparte de las ingenierías civiles
  porque la página lo lista como una carrera más.
- Cada malla va en su propia PR, con su `mallas-udec.js` y la fuente de cada
  PDF.
- Quien estudia algo que no está (vespertinos, programas especiales,
  continuidad de estudios) sigue pudiendo escribir su carrera a mano.

## Mallas cargadas

Viven en `mallas-udec.js` (raíz), que se baja solo al elegir la UdeC
(`ARCHIVO_MALLAS` en `src/app/catalogo-carga.js`) y que publica
`.github/workflows/deploy.yml`. La malla solo sugiere los ramos del semestre:
quien ya escribió los suyos a mano no pierde nada.

### Enfermería (Campus Concepción) — `UDEC-ENFERMERIA`

- Ficha: [admision.udec.cl/enfermeria](https://admision.udec.cl/enfermeria/),
  pestaña «Malla Curricular», botón «Descarga la malla aquí». SHA-256 del HTML
  leído: `9870ab161d4a3c3eae02c7977d5d3d1281b46ea4b613da80b07364790d38e95f`
  (WordPress: cambia con cualquier edición).
- PDF: [Malla-Enfermeria-2023.pdf](https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Enfermeria-2023.pdf)
  («Malla Enfermeria 2023», Facultad de Enfermería, una página), leído el
  2026-12-23 con `curl` desde el Mac. SHA-256:
  `fe53c7dc30075239eee3546a0bce5d6deb77d74bc4516cda41284c8b4790fc49`.
- El PDF es una imagen de Illustrator sin texto extraíble: se leyó
  renderizándolo a 6000 px. Todos los casilleros se leen sin dudas.
- 45 casilleros en 10 semestres (SEM I a SEM X); quedan **43 ramos**. Dura 10
  semestres, el valor por omisión, así que la carrera no lleva `semestres`.
- Decisiones:
  - Fuera los dos «Complementario» (3.° y 5.°): no nombran un curso.
  - Quedan «Internado Extramural» (9.°) e «Internado Intramural» (10.°): tienen
    nota, como los internados de las otras universidades.
  - «Enfermería en salud familiar y comunitaria I» (3.°) va con mayúsculas,
    como su continuación «… Comunitaria II» de 7.°. El resto, tal cual: con el
    guion de «Histología Humana-Enfermería» y sin el «de» que falta en «Gestión
    del Cuidado Enfermería en Salud Familiar y Comunitaria».
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae (las cifras al
    pie son los ponderadores de admisión, no notas).
  - El PDF dice «Información referencial. Podría ser modificada.»
- Solo Concepción: «Enfermería – Chillán» y «Enfermería – Los Ángeles» tienen
  su propia ficha y siguen sin malla aunque se parezcan.

### Derecho (Campus Concepción) — `UDEC-DERECHO`

- Ficha: [admision.udec.cl/derecho](https://admision.udec.cl/derecho/), botón
  «Descarga la malla aquí». SHA-256 del HTML leído el 2026-12-25:
  `422df41f3bce0c8dae4a4737a7f56ddee9ee1c8edc4e84143ffd4e59fcef2b1a`
  (WordPress: cambia con cualquier edición). El `robots.txt` del sitio solo
  cierra `/wp-admin/`.
- PDF: [Derecho.pdf](https://admision.udec.cl/wp-content/uploads/2025/09/Derecho.pdf)
  («DERECHO · Facultad de Ciencias Jurídicas y Sociales», una página), leído
  el 2026-12-25 con `curl` desde el Mac. SHA-256:
  `24cff84eca1407c0c74b767dc37be8eb2c2fad18ce0d91c2409eb05ca5fed425`.
- La capa de texto sale desordenada: se leyó la grilla como imagen
  (`sips -s format png -Z 4000`, más recortes ampliados de los casilleros de
  letra chica), columna por columna. Todos los casilleros se leen sin dudas.
- 60 casilleros en 10 semestres (SEM I a SEM X); quedan **54 ramos**. Dura 10
  semestres, el valor por omisión, así que la carrera no lleva `semestres`.
- Decisiones:
  - Fuera «Complementario» (1.°) y los cuatro «Electivo» (10.°): no nombran un
    curso.
  - Fuera «Memoria de Prueba (*)» (10.°). La nota al pie dice que en el décimo
    semestre se cursan cuatro electivos «o en su sustitución, la asignatura
    Memoria de Prueba más una asignatura electiva»: es la titulación optativa
    que reemplaza a tres electivos, no un ramo fijo. Quien la curse la agrega
    a mano. Así 10.° queda con «Resolución Alternativa de Conflictos» y
    «Filosofía del Derecho».
  - El PDF escribe «Il» con ele minúscula en Derecho Romano II, Introducción
    al Derecho II, Fundamentos de Derecho Constitucional II, Derecho
    Administrativo II y Expresión Jurídica II: van con «II». El resto, tal
    cual, con sus mayúsculas («Delitos Contra la Propiedad»).
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae (los porcentajes
    al pie son los ponderadores de admisión, no notas).
  - El PDF dice «Información referencial. Podría ser modificada.»
- Solo Concepción: «Derecho – Chillán» tiene su propia ficha y sigue sin malla.

### Psicología (Campus Concepción) — `UDEC-PSICOLOGIA`

- Ficha: [admision.udec.cl/psicologia](https://admision.udec.cl/psicologia/),
  botón «Descarga la malla aquí». SHA-256 del HTML leído el 2026-12-25:
  `d6caeb446d0a5c9a93271e5432dfb16b16eded179fca8022a062e7aabcbf607e`
  (WordPress: cambia con cualquier edición). El `robots.txt` del sitio solo
  cierra `/wp-admin/`.
- PDF: [Psicologia.pdf](https://admision.udec.cl/wp-content/uploads/2025/05/Psicologia.pdf)
  («PSICOLOGÍA · Facultad de Ciencias Sociales», una página), leído el
  2026-12-25 con `curl` desde el Mac. SHA-256:
  `89b3f28ac68133efa165c5832cfb816f7aa7b36d318e67dc59cea92eedad28f3`.
- El PDF no tiene capa de texto: se leyó la grilla como imagen
  (`sips -s format png -Z 4000`, más recortes ampliados por año), columna por
  columna. Todos los casilleros se leen sin dudas.
- 49 casilleros en 10 semestres (SEM I a SEM X: 5, 6, 6, 6, 6, 6, 6, 4, 2 y 2);
  quedan **45 ramos**. Dura 10 semestres, el valor por omisión, así que la
  carrera no lleva `semestres`.
- Decisiones:
  - Fuera «Complementaria 1» (5.°) y «Electiva 1», «Electiva 2» y «Electiva 3»
    (7.°, 9.° y 10.°): no nombran un curso.
  - Quedan «Práctica Profesional I» (9.°) y «Práctica Profesional II» (10.°):
    son los únicos ramos con nombre de esos semestres y llevan nota, como los
    internados de Enfermería.
  - Quedan también Seminario I y II, Asignatura Integradora I y II, Proyecto
    Integrativo y Taller de Desarrollo Personal, que son ramos del plan.
  - Todo tal cual se lee: con el guion de «Bases Biológicas del
    Comportamiento-Psicología» y con el nivel en los de inglés («Inglés
    Comunicativo I Nivel Básico», «Inglés Comunicativo II Nivel Elemental»).
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae (los porcentajes
    al pie son los ponderadores de admisión, no notas).
  - El PDF dice «Información referencial. Podría ser modificada.»

### Medicina (Campus Concepción) — `UDEC-MEDICINA`

- Ficha: [admision.udec.cl/medicina](https://admision.udec.cl/medicina/),
  botón «Descarga la malla aquí». SHA-256 del HTML leído el 2026-12-26:
  `8050455f76ec34c73ff534209dade52eb103c9ddf9a25458a031b330c8fe292d`
  (WordPress: cambia con cualquier edición). El `robots.txt` del sitio, mirado
  de nuevo ese día antes de bajar, solo cierra `/wp-admin/`.
- PDF: [Malla-Medicina.pdf](https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Medicina.pdf)
  («MEDICINA · Facultad de Medicina», una página), leído el 2026-12-26 con
  `curl` desde el Mac. SHA-256:
  `df01fcef141e3aa97cbe4f62a8e585079844b961e19b94f38b19c1f1849c3d5a`.
- El PDF no tiene capa de texto: se leyó la grilla como imagen
  (`sips -s format png -Z 4000` y `-Z 7000`, más recortes ampliados por
  bloque de años), columna por columna. Todos los casilleros se leen sin dudas.
- 48 casilleros en 14 semestres (SEM I a SEM XIV, siete años); quedan **45
  ramos**. La carrera lleva `semestres:14`, como las otras Medicinas largas
  (USACH, USS).
- Decisiones:
  - Fuera los dos «Electivo» (7.° y 9.°) y «Complementario» (8.°): no nombran
    un curso.
  - Quedan los siete internados (11.° a 14.°): tienen nota, como los de
    Enfermería. «Internado de Especialidades» (11.°) es un solo ramo: la lista
    que trae adentro (Dermatología, Medicina Legal, Oftalmología,
    Otorrinolaringología, Urología, Anestesiología, Psiquiatría y Salud Mental;
    Traumatología, Ortopedia y Rehabilitación) son sus rotaciones, «con
    rotación de grupo» según la nota al pie, no ramos aparte.
  - Dos casilleros ocupan dos columnas: «Anatomía Integrada» (I-II) y
    «Especialidades Médicas» (IX-X). Van en el semestre en que empiezan (1.° y
    9.°), como los anuales de la UChile.
  - Los tres «Integrado» de 5.° año son trimestrales «con rotación de grupo»
    (nota al pie). Van donde los dibuja el PDF: «Integrado de Obstetricia y
    Ginecología» (1.er trimestre) e «Integrado de Pediatría» (2.° trimestre,
    que empieza en IX) en 9.°, e «Integrado de Salud Mental» (3.er trimestre)
    en 10.°. Quien rote en otro orden los mueve a mano: la malla solo sugiere.
  - Sin los asteriscos que remiten a las notas al pie. El resto, tal cual: los
    de inglés con minúscula y número («Inglés comunicativo 1 Nivel Básico»,
    «… 2 Nivel Básico Alto», «… 3 Nivel Preintermedio») y «Fisiopatología
    Medicina» sin «de».
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae (los porcentajes
    al pie son los ponderadores de admisión, no notas).
  - El PDF dice «Información referencial. Podría ser modificada.»
- Solo Concepción: «Medicina Veterinaria» y «Medicina Veterinaria – Chillán»
  son otras carreras y siguen sin malla.

### Odontología (Campus Concepción) — `UDEC-ODONTOLOGIA`

- Ficha: [admision.udec.cl/odontologia](https://admision.udec.cl/odontologia/),
  botón «Descarga la malla aquí». SHA-256 del HTML leído el 2026-12-26:
  `d7436aa3d869f487abb54631a6a43b930fe8d9e8c6f3fb8affbb9b590bd2b5ae`
  (WordPress: cambia con cualquier edición). El `robots.txt` del sitio, mirado
  de nuevo ese día antes de bajar, solo cierra `/wp-admin/`.
- PDF: [Odontologia.pdf](https://admision.udec.cl/wp-content/uploads/2025/09/Odontologia.pdf)
  («ODONTOLOGÍA · Facultad de Odontología», una página), leído el 2026-12-26
  con `curl` desde el Mac. SHA-256:
  `1cf8a58438f5133eab75b912482f52d4ef3ded98472505f8fa3fdf023ab7f98c`.
- El PDF sí tiene capa de texto, pero con los casilleros revueltos y varios
  números romanos escritos con «l» minúscula («Oclusión ll», «Cirugía Oral
  lII»). Se leyó la grilla como imagen (`sips -s format png -Z 4000`),
  columna por columna, y se cotejó con la capa de texto: coinciden en todos
  los nombres. Todos los casilleros se leen sin dudas.
- 70 casilleros en 11 semestres (SEM I a SEM XI, seis años); quedan **62
  ramos**. La carrera lleva `semestres:11`.
- Decisiones:
  - Fuera los ocho «Electivos/Complementarios» (uno en cada semestre de 3.° a
    10.°): no nombran un curso.
  - Queda «Internado en Salud Familiar y Comunitaria» (11.°): tiene nota, como
    los internados de Medicina y Enfermería. Las clínicas («Clínica Integrada
    I» a «III») también quedan.
  - Los números romanos con I mayúscula, como se ven en la imagen. Dobles
    espacios del PDF («Fundamentos  de Patología») a uno. El resto, tal cual:
    «Inglés Comunicativo I Nivel Básico» y «… II Nivel Básico Alto» con
    mayúscula y romano, a diferencia de Medicina.
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae (los porcentajes
    al pie son los ponderadores de admisión, no notas).
  - El PDF dice «Información referencial. Podría ser modificada.»
- Solo Concepción: la UdeC no publica Odontología en Chillán ni Los Ángeles.

### Ingeniería Comercial (Campus Concepción) — `UDEC-INGENIERIA-COMERCIAL`

- Ficha: [admision.udec.cl/ingenieria-comercial](https://admision.udec.cl/ingenieria-comercial/),
  botón «Descarga la malla aquí». SHA-256 del HTML leído el 2026-12-26:
  `82c6d77acb7a955f9114350ace27d3897e43ed5bc5a0b2a4cfdfe26ac743b2fa`
  (WordPress: cambia con cualquier edición). El `robots.txt` del sitio, mirado
  de nuevo ese día antes de bajar, solo cierra `/wp-admin/`.
- PDF: [Malla-Ingenieria-Comercial.pdf](https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Ingenieria-Comercial.pdf)
  («INGENIERÍA COMERCIAL · Facultad de Ciencias Económicas y
  Administrativas», una página), leído el 2026-12-26 con `curl` desde el Mac.
  SHA-256:
  `75fb6421eeff8fcb7d722416c60a5c6d150c7f1cbb85d4945c5d562055127c2d`.
- Se leyó como imagen (`sips -s format png -Z 4000`), casillero por casillero,
  con acercamientos de cada bloque. Todos los casilleros se leen sin dudas.
- 10 semestres (SEM I a SEM X, cinco años): sin `semestres`, el valor por
  omisión.
- Del 1.° al 6.° la grilla es una sola. Desde el 7.° el PDF la parte en dos
  líneas, cada una con su grado: «Licenciado en Cs. de la Administración de
  Empresas» y «Licenciado en Ciencias Económicas». No se inventa una opción
  por línea: se carga el tronco común y lo propio de cada línea queda acá.
- En el 7.° las dos líneas repiten tres casilleros: «Evaluación de
  Proyectos», «Inglés Comunicativo IV Nivel Básico Alto» y «Formación General
  II». Los dos primeros entran en el 7.° (el tercero sale, ver abajo). Del 8.°
  al 10.° no hay nada común: esos semestres no traen ramos sugeridos y se
  agregan a mano.
- Quedan **35 ramos** (1.° a 7.°).
- Decisiones:
  - Fuera «Formación General I» (3.°) y «Formación General II» (7.°): son
    cupos de formación general que el estudiante elige, no nombran un curso,
    igual que los complementarios.
  - Fuera los «Electivo de Licenciatura» y «Electivo Profesional» de las dos
    líneas: no nombran un curso.
  - Lo propio de cada línea, sin cargar:
    - Administración de Empresas: 7.° «Gestión de Marketing II», «Gestión de
      Personas II»; 8.° «Administración Estratégica II», «Metodología de la
      Investigación en Administración»; 10.° «Trabajo Profesional en
      Administración».
    - Ciencias Económicas: 7.° «Tópicos en Microeconomía», «Tópicos en
      Macroeconomía»; 8.° «Econometría II», «Metodología de la Investigación
      en Economía»; 9.° «Trabajo Profesional en Economía I»; 10.° «Trabajo
      Profesional en Economía II».
  - Nombres tal cual la imagen, con los saltos de línea de cada casillero
    unidos con un espacio.
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae (los porcentajes
    al pie son los ponderadores de admisión, no notas).
  - El PDF dice «Información referencial. Podría ser modificada.»
- Solo Concepción: «Ingeniería Comercial – Chillán» e «Ingeniería Comercial –
  Los Ángeles» tienen su propia ficha y siguen sin malla; «Ingeniería Civil
  Industrial» es otra carrera.

## Cuando se cargó la lista, sin malla

Las otras 86:

**Campus Concepción**

- Administración Pública y Ciencia Política
- Agronomía
- Antropología
- Arquitectura
- Artes Visuales
- Astronomía
- Auditoría
- Bachillerato en Ciencias e Innovación
- Bachillerato en Humanidades
- Bioingeniería
- Biología
- Biología Marina
- Bioquímica
- Ciencias Físicas
- Educación General Básica
- Educación Diferencial
- Educación Parvularia
- Fonoaudiología
- Geofísica
- Geografía
- Geología
- Ingeniería Ambiental
- Ingeniería Civil – Primer Año Común
- Ingeniería Civil
- Ingeniería Civil Aeroespacial
- Ingeniería Civil Biomédica
- Ingeniería Civil de Materiales
- Ingeniería Civil de Minas
- Ingeniería Civil Eléctrica
- Ingeniería Civil Electrónica
- Ingeniería Civil en Telecomunicaciones
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Civil Matemática
- Ingeniería Civil Mecánica
- Ingeniería Civil Metalúrgica
- Ingeniería Civil Química
- Ingeniería en Biotecnología Marina y Acuicultura
- Ingeniería en Biotecnología Vegetal
- Ingeniería en Conservación de Recursos Naturales
- Ingeniería Estadística
- Ingeniería Forestal
- Kinesiología
- Licenciatura en Historia
- Licenciatura en Matemática
- Licenciatura en Química-Químico
- Medicina Veterinaria
- Nutrición y Dietética
- Obstetricia y Puericultura
- Pedagogía en Artes Visuales
- Pedagogía en Ciencias Naturales y Biología
- Pedagogía en Ciencias Naturales y Física
- Pedagogía en Ciencias Naturales y Química
- Pedagogía en Educación Física
- Pedagogía en Educación Musical
- Pedagogía en Español
- Pedagogía en Filosofía
- Pedagogía en Historia y Geografía
- Pedagogía en Inglés
- Pedagogía en Matemáticas
- Periodismo
- Química y Farmacia
- Químico/a Analista
- Sociología
- Teatro
- Tecnología Médica
- Traducción / Interpretación en Idiomas Extranjeros
- Trabajo Social

**Campus Chillán**

- Agronomía – Chillán
- Derecho – Chillán
- Enfermería – Chillán
- Ingeniería Ambiental – Chillán
- Ingeniería Civil Agrícola – Chillán
- Ingeniería Comercial – Chillán
- Medicina Veterinaria – Chillán

**Campus Los Ángeles**

- Auditoría – Los Ángeles
- Educación General Básica – Los Ángeles
- Educación Diferencial – Los Ángeles
- Enfermería – Los Ángeles
- Ingeniería Comercial – Los Ángeles
- Ingeniería en Biotecnología Vegetal – Los Ángeles
- Ingeniería Geomática – Los Ángeles
- Pedagogía en Ciencias Naturales y Biología – Los Ángeles
- Pedagogía en Español – Los Ángeles
- Pedagogía en Inglés – Los Ángeles
- Pedagogía en Matemáticas – Los Ángeles

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Arquitectura y Bioquímica** terminan en semestres que dependen del área o de la
  alternativa elegida: se cargan los comunes.
- **Artes Visuales:** 9.° y 10.° mezclan dos ciclos distintos; se cargan los ocho
  primeros.
- **Ciencias Físicas:** desde 9.° depende de la mención.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Bioquímica](https://admision.udec.cl/wp-content/uploads/2024/08/Bioquimica.pdf) | `UDEC-BIOQUIMICA` | 10 de 12 | 47 | nada |
| [Arquitectura](https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Arquitectura.pdf) | `UDEC-ARQUITECTURA` | 8 de 10 | 40 | nada |
| [Ciencias Físicas](https://admision.udec.cl/wp-content/uploads/2025/05/Ciencias-Fisicas.pdf) | `UDEC-CIENCIAS-FISICAS` | 8 de 12 | 34 | nada |
| [Bachillerato en Humanidades](https://admision.udec.cl/wp-content/uploads/2026/08/Bachillerato-en-Humanidades.pdf) | `UDEC-BACHILLERATO-HUMANIDADES` | 2 de 4 | 12 | nada |
| [Astronomía](https://admision.udec.cl/wp-content/uploads/2026/10/Astronomia.pdf) | `UDEC-ASTRONOMIA` | 10 de 10 | 40 | nada |
| [Auditoría](https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Auditoria.pdf) | `UDEC-AUDITORIA` | 8 de 8 | 43 | nada |
| [Biología](https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Biologia-1.pdf) | `UDEC-BIOLOGIA` | 10 de 10 | 43 | nada |
| [Artes Visuales](https://admision.udec.cl/wp-content/uploads/2025/10/Artes-Visuales.pdf) | `UDEC-ARTES-VISUALES` | 8 de 10 | 31 | nada |
| [Bioingeniería](https://admision.udec.cl/wp-content/uploads/2025/05/Bioingenieria.pdf) | `UDEC-BIOINGENIERIA` | 10 de 10 | 46 | nada |
| [Bachillerato en Ciencias e Innovación](https://admision.udec.cl/wp-content/uploads/2025/08/Bachillerato-en-Ciencias-1.pdf) | `UDEC-BACHILLERATO-CIENCIAS-INNOVACION` | 4 de 4 | 12 | nada |
