# Carreras Universidad de La Frontera: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UFRO se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**45 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Página: [admision.ufro.cl/carreras-temuco](https://admision.ufro.cl/carreras-temuco/),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac (respondió 200).
- SHA-256 del HTML leído: `036339ebc8d8f5cb9f66b935ec74f9400dc05b6a7e9d0100c536e8415b7d27ca`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- `robots.txt` de admision.ufro.cl (leído el mismo día): `User-agent: *` con
  `Disallow:` vacío, o sea, permite todo. No nombra a Claude ni a otros agentes.
- La página enlaza 49 direcciones de carrera (`admision.ufro.cl/<slug>/`). Se
  bajó cada ficha el mismo día: 46 responden 200 y 3 dan 404. Las 46 que
  responden son 45 carreras, porque Contador Público y Auditor sale dos veces.

## Criterio

- Una opción por cada carrera que la página enlaza **y cuya ficha propia
  responde 200**. El nombre es el título de la ficha (la ficha lo pone en
  mayúsculas en el encabezado y con mayúscula inicial en el `<title>`; va el
  del `<title>` sin « - Admisión UFRO 2027», como en las demás listas). No se
  agregaron alias.
- **Contador Público y Auditor** aparece con dos direcciones,
  `/contador-publico-y-auditor/` y
  `/facultad-de-ciencias-juridicas-y-empresariales/contador-publico-y-auditor/`,
  con la misma ficha. Va una sola vez.
- **Pedagogía en Ciencias Mención Biología, Química o Física** va como una sola
  opción, con el nombre de su ficha: la ficha es una sola para las tres menciones.
- **Plan Común Ingeniería Civil** va aparte de las ingenierías civiles porque la
  página la enlaza como una carrera más, con ficha propia. Ingeniería Civil
  (sin especialidad) también tiene ficha propia y va aparte.
- **Sedes y jornadas.** La página es la de las carreras de Temuco; ninguna ficha
  separa jornadas ni sedes, así que no van en el nombre.
- **Quedan fuera** y siguen escribiéndose a mano:
  - Las tres técnicas del campus Pucón que la página todavía enlaza bajo
    «Carreras técnicas campus Pucón», porque su ficha da 404 el 2026-12-25:
    «Técnico Guía de Turismo Aventura» (`/tecnico-superior-guia-turismo-aventura/`),
    «Técnico Superior en Turismo» (`/tecnico-superior-en-turismo/`) y «Técnico
    Universitario en Enfermería» (`/tecnico-universitario-en-enfermeria/`). El
    encabezado de esa sección enlaza `/carreras-tecnicas-campus-pucon/`, que
    también da 404. **Las técnicas del campus Pucón no tienen hoy una página
    oficial que las liste**, y por eso no se completaron con otra fuente.
  - Lo que la página enlaza y no es carrera: las facultades
    (`/facultad-de-ciencias-agropecuarias-y-medioambiente/`,
    `/facultad-de-ciencias-juridicas-y-empresariales/`,
    `/facultad-de-educacion-ciencias-sociales-y-humanidades/`,
    `/facultad-de-ingenieria-y-ciencias/`, `/facultad-de-medicina/`,
    `/facultad-de-odontologia/`), admisión regular y especial, el calendario
    del proceso, aranceles y matrículas, becas y beneficios, Casa Abierta,
    información institucional y orientación vocacional.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-ufro.js` y la fuente de cada PDF.
- Quien estudia algo que no está (las técnicas de Pucón, ingresos especiales,
  continuidad de estudios) sigue pudiendo escribir su carrera a mano. Una
  cuenta que ya la había escrito a mano no cambia.

## Cuando se cargó la lista, sin malla

Todas las 45:

- Agronomía
- Biotecnología
- Ingeniería en Recursos Naturales
- Medicina Veterinaria
- Contador Público y Auditor
- Derecho
- Ingeniería Comercial
- Bachillerato en Ciencias Sociales
- Pedagogía en Castellano y Comunicación
- Pedagogía en Ciencias Mención Biología, Química o Física
- Pedagogía en Educación Diferencial
- Pedagogía en Educación Física, Deportes y Recreación
- Pedagogía en Historia, Geografía y Educación Cívica
- Pedagogía en Inglés
- Pedagogía en Matemática
- Periodismo
- Psicología
- Sociología
- Trabajo Social
- Bioquímica
- Ingeniería Civil
- Ingeniería Civil Ambiental
- Ingeniería Civil Eléctrica
- Ingeniería Civil Electrónica
- Ingeniería Civil en Biotecnología
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Civil Física
- Ingeniería Civil Matemática
- Ingeniería Civil Mecánica
- Ingeniería Civil Química
- Ingeniería Civil Telemática
- Ingeniería en Construcción
- Ingeniería Informática
- Plan Común Ingeniería Civil
- Enfermería
- Fonoaudiología
- Kinesiología
- Medicina
- Nutrición y Dietética
- Obstetricia y Puericultura
- Química y Farmacia
- Tecnología Médica
- Terapia Ocupacional
- Odontología

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Sin malla en esa pasada:** Agronomía (cargada después desde su resolución) y
  Biotecnología, porque el texto de su PDF viene
  desordenado y no se puede asignar cada ramo a su semestre con seguridad.
- Los módulos de inglés que el PDF muestra sin créditos quedan fuera.
- Trabajo Social: la práctica profesional ocupa 9.° y 10.°, va una vez.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Pedagogía en Castellano y Comunicación](https://admision.ufro.cl/wp-content/uploads/2025/12/PEDAGOGIA-EN-CASTELLANO-Y-COMUNICACION.pdf) | `UFRO-PEDAGOGIA-CASTELLANO-COMUNICACION` | 10 de 10 | 53 | nada |
| [Bachillerato en Ciencias Sociales](https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Bachillerato-en-Ciencias-Sociales.pdf) | `UFRO-BACHILLERATO-CIENCIAS-SOCIALES` | 4 de 4 | 16 | nada |
| [Pedagogía en Inglés](https://admision.ufro.cl/wp-content/uploads/2025/12/PEDAGOGIA-EN-INGLES-2026.pdf) | `UFRO-PEDAGOGIA-INGLES` | 10 de 10 | 41 | nada |
| [Trabajo Social](https://admision.ufro.cl/trabajo-social/) | `UFRO-TRABAJO-SOCIAL` | 9 de 10 | 33 | nada |
| [Periodismo](https://admision.ufro.cl/wp-content/uploads/2025/07/Malla-Periodismo-Universidad-de-La-Frontera-UFRO.pdf) | `UFRO-PERIODISMO` | 10 de 10 | 42 | nada |
| [Pedagogía en Educación Física, Deportes y Recreación](https://admision.ufro.cl/wp-content/uploads/2026/04/PEDAGOGIA-EN-EDUCACION-FISICA-DEPORTES-Y-RECREACION.pdf) | `UFRO-PEDAGOGIA-EDUCACION-FISICA-DEPORTES-RECREACION` | 10 de 10 | 48 | nada |
| [Pedagogía en Educación Diferencial](https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Pedagogia-en-Educacion-Diferencial-Universidad-de-La-Frontera.pdf) | `UFRO-PEDAGOGIA-EDUCACION-DIFERENCIAL` | 10 de 10 | 39 | nada |
| [Derecho](https://admision.ufro.cl/wp-content/uploads/2026/12/DERECHO.pdf) | `UFRO-DERECHO` | 10 de 10 | 57 | nada |
| [Sociología](https://admision.ufro.cl/wp-content/uploads/2025/08/Malla-Carrera-Sociologia-Universidad-de-La-Frontera-2025.pdf) | `UFRO-SOCIOLOGIA` | 8 de 8 | 33 | nada |
| [Contador Público y Auditor](https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Contador-Publico-y-Auditor-Universidad-de-La-Frontera.pdf) | `UFRO-CONTADOR-PUBLICO-AUDITOR` | 10 de 10 | 48 | nada |

## Mallas y prerrequisitos desde las resoluciones (2027-01-02)

La UFRO publica sus resoluciones de plan de estudios en
[Transparencia](https://www2.ufro.cl/transparencia/ta_programas_pregrado.php). Traen la
tabla completa: nivel, número, asignatura y requisitos por número. De ahí salen estas
29 mallas. Las 25 resoluciones se leyeron una por una y se cotejaron fila por fila con
lo cargado.

| Opción | Código | Resolución | Semestres | Ramos | Con requisitos |
|---|---|---|---|---|---|
| [Ingeniería Civil](https://www2.ufro.cl/transparencia/ver_doc.php?id=432051&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL` | 3701-2025 | 11 | 49 | 35 |
| [Ingeniería Civil Industrial](https://www2.ufro.cl/transparencia/ver_doc.php?id=432787&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-INDUSTRIAL` | 3724-2025 | 11 | 48 | 35 |
| [Ingeniería Civil Mecánica](https://www2.ufro.cl/transparencia/ver_doc.php?id=432055&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-MECANICA` | 3704-2025 | 11 | 48 | 36 |
| [Ingeniería Civil en Biotecnología](https://www2.ufro.cl/transparencia/ver_doc.php?id=432037&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-BIOTECNOLOGIA` | 3696-2025 | 11 | 49 | 37 |
| [Ingeniería Civil Electrónica](https://www2.ufro.cl/transparencia/ver_doc.php?id=432038&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-ELECTRONICA` | 3697-2025 | 11 | 48 | 38 |
| [Ingeniería Civil Física](https://www2.ufro.cl/transparencia/ver_doc.php?id=432041&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-FISICA` | 3699-2025 | 11 | 49 | 39 |
| [Ingeniería Civil Matemática](https://www2.ufro.cl/transparencia/ver_doc.php?id=432054&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-MATEMATICA` | 3703-2025 | 11 | 48 | 37 |
| [Ingeniería Civil Química](https://www2.ufro.cl/transparencia/ver_doc.php?id=432061&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-QUIMICA` | 3705-2025 | 11 | 47 | 33 |
| [Ingeniería Civil Telemática](https://www2.ufro.cl/transparencia/ver_doc.php?id=432065&m=15&i=1&c=1) | `UFRO-INGENIERIA-CIVIL-TELEMATICA` | 3706-2025 | 11 | 49 | 40 |
| [Plan Común Ingeniería Civil](https://www2.ufro.cl/transparencia/ver_doc.php?id=432069&m=15&i=1&c=1) | `UFRO-PLAN-COMUN-INGENIERIA-CIVIL` | 3707-2025 | 2 | 10 | 4 |
| [Ingeniería Comercial](https://www2.ufro.cl/transparencia/ver_doc.php?id=430892&m=15&i=1&c=1) | `UFRO-INGENIERIA-COMERCIAL` | 3477-2025 | 10 | 45 | 26 |
| [Terapia Ocupacional](https://www2.ufro.cl/transparencia/ver_doc.php?id=385527&m=15&i=1&c=1) | `UFRO-TERAPIA-OCUPACIONAL` | 2120-2024 | 10 | 44 | 24 |
| [Pedagogía en Matemática](https://www2.ufro.cl/transparencia/ver_doc.php?id=360547&m=15&i=1&c=1) | `UFRO-PEDAGOGIA-MATEMATICA` | 3005-2023 | 10 | 43 | 26 |
| [Agronomía](https://www2.ufro.cl/transparencia/ver_doc.php?id=335250&m=15&i=1&c=1) | `UFRO-AGRONOMIA` | 2657-2022 | 10 | 45 | 24 |
| [Química y Farmacia](https://www2.ufro.cl/transparencia/ver_doc.php?id=316795&m=15&i=1&c=1) | `UFRO-QUIMICA-FARMACIA` | 367-2022 | 11 | 46 | 39 |
| [Medicina Veterinaria](https://www2.ufro.cl/transparencia/ver_doc.php?id=321473&m=15&i=1&c=1) | `UFRO-MEDICINA-VETERINARIA` | 992-2022 | 10 | 43 | 29 |
| [Pedagogía en Ciencias Mención Biología, Química o Física](https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1) | `UFRO-PEDAGOGIA-CIENCIAS` | 179-2025 | 10 | 24 | 12 |
| [Pedagogía en Ciencias mención Biología](https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1) | `UFRO-PEDAGOGIA-CIENCIAS-BIOLOGIA` | 179-2025 | 10 | 48 | 28 |
| [Pedagogía en Ciencias mención Química](https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1) | `UFRO-PEDAGOGIA-CIENCIAS-QUIMICA` | 179-2025 | 10 | 48 | 31 |
| [Pedagogía en Ciencias mención Física](https://www2.ufro.cl/transparencia/ver_doc.php?id=402494&m=15&i=1&c=1) | `UFRO-PEDAGOGIA-CIENCIAS-FISICA` | 179-2025 | 10 | 47 | 30 |
| [Medicina (plan 2026)](https://www2.ufro.cl/transparencia/ver_doc.php?id=436627&m=15&i=1&c=1) | `UFRO-MEDICINA-2026` | 510-2026 | 14 | 49 | 42 |
| [Nutrición y Dietética (plan 2026)](https://www2.ufro.cl/transparencia/ver_doc.php?id=448291&m=15&i=1&c=1) | `UFRO-NUTRICION-DIETETICA-2026` | 2207-2026 | 10 | 33 | 18 |
| [Psicología (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=455155&m=15&i=1&c=1) | `UFRO-PSICOLOGIA-2027` | 3227-2026 | 10 | 43 | 12 |
| [Ingeniería Informática (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=456318&m=15&i=1&c=1) | `UFRO-INGENIERIA-INFORMATICA-2027` | 3489-2026 | 9 | 39 | 23 |
| [Bioquímica (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=456784&m=15&i=1&c=1) | `UFRO-BIOQUIMICA-2027` | 3554-2026 | 10 | 44 | 35 |
| [Odontología (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=446027&m=15&i=1&c=1) | `UFRO-ODONTOLOGIA-2027` | 1817-2026 | 12 | 43 | 28 |
| [Ingeniería en Recursos Naturales (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=455314&m=15&i=1&c=1) | `UFRO-INGENIERIA-RECURSOS-NATURALES-2027` | 3250-2026 | 10 | 48 | 38 |
| [Tecnología Médica mención Bioanálisis Clínico, Hematología y Medicina Transfusional (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=453142&m=15&i=1&c=1) | `UFRO-TECNOLOGIA-MEDICA-BIOANALISIS-2027` | 2867-2026 | 10 | 34 | 19 |
| [Tecnología Médica mención Imagenología y Física Médica (plan 2027)](https://www2.ufro.cl/transparencia/ver_doc.php?id=453142&m=15&i=1&c=1) | `UFRO-TECNOLOGIA-MEDICA-IMAGENOLOGIA-2027` | 2867-2026 | 10 | 37 | 20 |

**Prerrequisitos para mallas que ya estaban.** La resolución trae los mismos ramos en
los mismos semestres que el PDF de admisión:

| Carrera | Resolución | Con requisitos |
|---|---|---|
| Pedagogía en Castellano y Comunicación | [3394-2025](https://www2.ufro.cl/transparencia/ver_doc.php?id=430153&m=15&i=1&c=1) | 16 |
| Pedagogía en Educación Diferencial | [276-2025](https://www2.ufro.cl/transparencia/ver_doc.php?id=403699&m=15&i=1&c=1) | 8 |
| Sociología | [3448-2025](https://www2.ufro.cl/transparencia/ver_doc.php?id=430684&m=15&i=1&c=1) | 7 |
| Pedagogía en Inglés | [293-2026](https://www2.ufro.cl/transparencia/ver_doc.php?id=433855&m=15&i=1&c=1) | 25 |
| Pedagogía en Educación Física | [1333-2026](https://www2.ufro.cl/transparencia/ver_doc.php?id=442869&m=15&i=1&c=1) | 11 |

Sin cargar: «Didáctica de la Especialidad IV» de Inglés (26-31, ambiguo) y «Práctica
Profesional II» de Diferencial, que pide el 44, un electivo (parece errata).

- **Qué alumnos.** Los ajustes de diciembre de 2025 a las ingenierías civiles rigen
  desde 2026 para todos los del último plan, así que van en la carrera de siempre.
- **Planes nuevos.** Los rediseños de 2025 y 2026 no dicen desde qué ingreso rigen.
  Van como opción aparte, «(plan 2026)» o «(plan 2027)», con **el año deducido** de la
  fecha de la resolución. La opción de siempre queda sin malla y no cambia.
- **Fuera:** electivos, formación general y en pilares, módulos y examen de inglés,
  actividades extracurriculares y prácticas de estudio sin nivel.
- Internados de Medicina y prácticas controladas de Nutrición y Tecnología Médica:
  la resolución los reparte en un rango de niveles sin decir cuál va en cada uno.
  No se cargan; el semestre se completa a mano.
- Un requisito del tipo «Nivel 7» o «Ciclo 2» no se carga, porque no nombra un ramo.
  Si pide un ramo que no está en la malla, no se carga nada de esa fila.
- Sin cargar por ambiguos: «Didáctica de la Matemática III» (31-34) y «Diagnóstico
  Integrado» de Imagenología (30-37), que pueden ser un rango o dos ramos.
- Las ingenierías usan el mismo nombre para los ramos del tronco común aunque alguna
  resolución los abrevie distinto (Civil Química: «Habilidades comunicativas»).
