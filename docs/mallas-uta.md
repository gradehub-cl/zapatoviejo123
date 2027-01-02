# Carreras Universidad de Tarapacá: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UTA se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**47 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Página: [admision.uta.cl/carrera](https://admision.uta.cl/carrera/), título
  «Carreras», leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac
  (respondió 200).
- `robots.txt`, mirado el mismo día antes de leer: solo cierra `/wp-admin/`
  (deja abierto `/wp-admin/admin-ajax.php`) y no nombra a Claude ni a otros
  agentes.
- SHA-256 del HTML leído: `ee11c4c4373d607a28bfa75dc4f6f34c9e74ff7ffc2e246095ac74f3c648c61a`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- Cada carrera es una tarjeta con su título (`<h2>`), debajo la sede
  («Arica |» o «Iquique |») y la duración, y un enlace a su ficha
  (`/carreras-pregrado/<slug>/`). Hay 47 tarjetas y 47 fichas, y cada ficha se
  abrió: su título coincide con el de la tarjeta y trae «Sede: Arica» o
  «Sede: Iquique» y su código DEMRE (o «Postulación Directa»).

## Criterio

- El nombre es **el título de la tarjeta, tal cual**. La página ya los escribe
  con mayúscula inicial, así que no hubo que cambiar mayúsculas; se conservan
  el guion de «Contador Auditor-Contador Público» y el «C/M» de «Ingeniería
  Comercial C/M en Gestión y Comercio Exterior». No se agregaron alias.
- **Sedes.** Ocho carreras se dictan en Arica y en Iquique, y cada sede tiene
  ficha propia con su código DEMRE. Los slugs que terminan en `-2` y el `/789/`
  son esa otra sede, pero no siempre la misma: `-2` es Iquique en Derecho,
  Enfermería, Kinesiología y Rehabilitación, Nutrición y Dietética y Trabajo
  Social, y es Arica en Ingeniería Civil Eléctrica e Ingeniería Civil
  Industrial; `/789/` es Psicología en Arica (`/psicologia/` es Iquique). La
  sede se tomó de la ficha, no del slug. Como en la UdeC (#2439), van dos
  opciones con la sede en el nombre, entre paréntesis como la UCN
  («(Coquimbo)»):

  | Carrera | Arica (DEMRE) | Iquique (DEMRE) |
  |---|---|---|
  | Derecho | 22021 | 22095 |
  | Enfermería | 22026 | 22104 |
  | Ingeniería Civil Eléctrica | 22073 | 22108 |
  | Ingeniería Civil Industrial | 22077 | 22101 |
  | Kinesiología y Rehabilitación | 22052 | 22103 |
  | Nutrición y Dietética | 22055 | 22102 |
  | Psicología | 22020 | 22094 |
  | Trabajo Social | 22007 | 22097 |

  Las otras 31 se dictan en una sola sede y van sin ella en el nombre.
- **Jornadas.** La página tiene un filtro «Vespertina», y cuatro tarjetas son
  vespertinas según su ficha: Administración Pública, Contador
  Auditor-Contador Público, Ingeniería en Administración de Empresas e
  Ingeniería Industrial. Están en la lista de «Carreras», con su ficha en
  `/carreras-pregrado/`, y ninguna tiene una homónima diurna, así que van como
  las demás y sin la jornada en el nombre.
- **Fuera.** `/carreras-vespertinas/` e `/ingresos-especiales-utarapaca/` son
  páginas aparte (la primera es una entrada del blog del sitio, no enlazada
  desde «Carreras»); no se leyeron para esta lista. Quien estudia algo que no
  está (otro vespertino, ingreso especial, continuidad de estudios) sigue
  pudiendo escribir su carrera a mano.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uta.js` y la fuente de cada plan. Las tarjetas dicen la duración,
  pero no se copió: sin malla no se usa.

## Cuando se cargó la lista, sin malla

Todas las 47:

- Administración Pública
- Agronomía
- Antropología
- Contador Auditor-Contador Público
- Derecho (Iquique)
- Derecho (Arica)
- Diseño Multimedia
- Enfermería (Iquique)
- Enfermería (Arica)
- Ingeniería Civil Eléctrica (Iquique)
- Ingeniería Civil Eléctrica (Arica)
- Ingeniería Civil Electrónica
- Ingeniería Civil en Computación e Informática
- Ingeniería Civil en Informática
- Ingeniería Civil Industrial (Iquique)
- Ingeniería Civil Industrial (Arica)
- Ingeniería Civil Mecánica
- Ingeniería Comercial
- Ingeniería Comercial C/M en Gestión y Comercio Exterior
- Ingeniería en Administración de Empresas
- Ingeniería en Información y Control de Gestión
- Ingeniería Industrial
- Ingeniería Mecatrónica
- Ingeniería Química Ambiental
- Kinesiología y Rehabilitación (Arica)
- Kinesiología y Rehabilitación (Iquique)
- Licenciatura en Inglés
- Medicina
- Nutrición y Dietética (Arica)
- Nutrición y Dietética (Iquique)
- Obstetricia y Puericultura
- Pedagogía en Castellano y Comunicación
- Pedagogía en Educación Básica
- Pedagogía en Educación Diferencial
- Pedagogía en Física y Matemática
- Pedagogía en Historia, Geografía y Ciencias Sociales
- Profesor de Educación Física
- Psicología (Iquique)
- Psicología (Arica)
- Química y Farmacia
- Químico Laboratorista
- Sociología
- Tecnología Médica en Imagenología y Física Médica
- Tecnología Médica en Laboratorio Clínico y Medicina Transfusional
- Tecnología Médica en Oftalmología y Optometría
- Trabajo Social (Iquique)
- Trabajo Social (Arica)

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Sin malla:** Educación Parvularia, cuyo PDF deja casilleros incompletos.
- Ingeniería Civil Industrial no tiene ramos en 11.°: solo un electivo.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Ingeniería Civil en Informática](https://admision.uta.cl/wp-content/uploads/2026/10/malla-ing-civil-informatica-iqq.pdf) | `UTA-INGENIERIA-CIVIL-INFORMATICA` | 10 de 10 | 51 | nada |
| [Enfermería (Iquique)](https://admision.uta.cl/wp-content/uploads/2026/10/malla-enfermeria-iqq.pdf) | `UTA-ENFERMERIA-IQUIQUE` | 10 de 10 | 52 | nada |
| [Ingeniería Civil Eléctrica (Iquique)](https://admision.uta.cl/wp-content/uploads/2026/10/malla-ing-civil-electrica-iqq.pdf) | `UTA-INGENIERIA-CIVIL-ELECTRICA-IQUIQUE` | 12 de 12 | 61 | nada |
| [Ingeniería Civil Industrial (Iquique)](https://admision.uta.cl/wp-content/uploads/2026/10/malla-ing-civil-industrial-iqq.pdf) | `UTA-INGENIERIA-CIVIL-INDUSTRIAL-IQUIQUE` | 12 de 12 | 50 | nada |
