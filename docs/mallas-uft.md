# Carreras Universidad Finis Terrae: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la Finis Terrae se podía elegir como
institución pero no traía carreras: quien la elegía escribía su carrera a mano.
Ahora trae **36 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Página: [admision.finis.cl/carreras](https://admision.finis.cl/carreras/)
  (`admision.uft.cl/carreras/` redirige ahí), leída el 2026-12-25 con
  `curl -sL -A "Mozilla/5.0"` desde el Mac: respondió 200.
- SHA-256 del HTML leído: `14ea93af598ba64e2f481e722b424150432f9e9feeb1d6e2de9a65d818a43502`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- `robots.txt` de `admision.finis.cl`, revisado el mismo día antes de leer:
  `User-agent: *` con `Disallow` solo para búsquedas (`/?s=`, `/page/*/?s=`,
  `/search/`), `/wp-json/` y `/?rest_route=`; no nombra a Claude. Se leyeron
  solo `/carreras/` y las fichas `/carrera/<slug>/`, sin `/wp-json/`.
- La página enlaza **37 fichas** (`admision.finis.cl/carrera/<slug>/`), cada
  una con su tarjeta en la lista: 37 tarjetas y 37 fichas, el conteo cierra.

## Criterio

- El nombre es **el título de la tarjeta de la lista, que coincide con el
  título (`<h1>`) de su ficha**. Ninguno viene en mayúsculas, así que no hubo
  que cambiar mayúsculas. «Diseño de Moda & Management» lleva el `&` de la
  página. Única diferencia entre lista y ficha: el `<h1>` de la ficha escribe
  «Doble Título Publicidad + Diseño» y la tarjeta «Doble Título Publicidad y
  Diseño»; va el de la tarjeta, sin el signo. El `<title>` de las fichas (texto
  de buscador, con «Malla y Admisión» o abreviaturas como «IA») no se usó.
- Van en orden alfabético, como la lista (que solo adelanta Ingeniería
  Comercial como destacada).
- **Fuera:** el «Programa de Formación Pedagógica en Educación Media para
  Licenciados y Profesionales», porque es para quien ya tiene un título o
  licenciatura, no un pregrado. Queda 37 − 1 = 36.
- **Dentro:** los cuatro bachilleratos (Artes, Arquitectura y Diseño; Ciencias
  Sociales; Humanidades; Medicina y Ciencias Biomédicas) y el Doble Título
  Publicidad y Diseño tienen ficha propia y van como opción, con su nombre.
- **Sedes y jornadas.** Todas las fichas dicen Campus Providencia, Santiago:
  una sola sede, una opción por carrera, sin sede en el nombre. Ninguna de las
  36 tiene jornada vespertina; Dirección Editorial es semipresencial y va
  igual, sin anotarlo en el nombre.
- Sin alias, `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uft.js` y la fuente de cada PDF.
- Quien estudia algo que no está sigue pudiendo escribir su carrera a mano. Una
  cuenta que ya la escribió a mano no cambia: la lista solo aparece al elegir.

## Cuando se cargó la lista, sin malla

Todas las 36:

- Actuación y Creación Teatral
- Administración Pública
- Arquitectura
- Bachillerato en Artes, Arquitectura y Diseño
- Bachillerato en Ciencias Sociales
- Bachillerato en Humanidades
- Bachillerato en Medicina y Ciencias Biomédicas
- Ciencia Política
- Contador Auditor
- Derecho
- Dirección Editorial
- Dirección y Gestión de Artes Culinarias
- Diseño
- Diseño de Moda & Management
- Doble Título Publicidad y Diseño
- Enfermería
- Gestión Cultural y Patrimonio
- Ingeniería Civil Biomédica
- Ingeniería Civil en Inteligencia Artificial y Realidad Virtual
- Ingeniería Civil Industrial
- Ingeniería Civil Informática y Telecomunicaciones
- Ingeniería Comercial
- Ingeniería en Información y Control de Gestión
- Kinesiología
- Licenciatura en Artes Visuales
- Licenciatura en Historia
- Licenciatura en Literatura
- Medicina
- Nutrición y Dietética
- Odontología
- Pedagogía en Educación Básica
- Pedagogía en Educación Parvularia
- Periodismo y Comunicación
- Psicología
- Publicidad
- Sociología

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Sin malla:** Artes Visuales, cuyo PDF mezcla los casilleros.
- Contador Auditor, 7.°: un casillero quedó fuera porque el PDF corta su nombre.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Derecho](https://admision.finis.cl/wp-content/uploads/2026/05/malla-derecho-diurno.pdf) | `UFT-DERECHO` | 10 de 10 | 50 | nada |
| [Bachillerato en Artes, Arquitectura y Diseño](https://admision.finis.cl/wp-content/uploads/2026/05/malla-bachillerato-artes-aquitectura-diseno.pdf) | `UFT-BACHILLERATO-ARTES-ARQUITECTURA-DISENO` | 4 de 4 | 14 | nada |
| [Ingeniería en Información y Control de Gestión](https://admision.finis.cl/wp-content/uploads/2026/05/malla-ingenieria-control-gestion.pdf) | `UFT-INGENIERIA-INFORMACION-CONTROL-GESTION` | 9 de 9 | 53 | nada |
| [Bachillerato en Ciencias Sociales](https://admision.finis.cl/wp-content/uploads/2026/05/malla-bachillerato-en-ciencias-sociales.pdf) | `UFT-BACHILLERATO-CIENCIAS-SOCIALES` | 4 de 4 | 26 | nada |
| [Ciencia Política](https://admision.finis.cl/wp-content/uploads/2026/05/malla-ciencia-politica.pdf) | `UFT-CIENCIA-POLITICA` | 10 de 10 | 46 | nada |
| [Contador Auditor](https://admision.finis.cl/wp-content/uploads/2026/05/malla-contador-auditor.pdf) | `UFT-CONTADOR-AUDITOR` | 9 de 9 | 52 | nada |
| [Actuación y Creación Teatral](https://admision.finis.cl/wp-content/uploads/2026/05/malla-actuacion.pdf) | `UFT-ACTUACION-CREACION-TEATRAL` | 8 de 8 | 30 | nada |
| [Dirección y Gestión de Artes Culinarias](https://admision.finis.cl/wp-content/uploads/2026/05/malla-artes-culinarias.pdf) | `UFT-DIRECCION-GESTION-ARTES-CULINARIAS` | 8 de 8 | 51 | nada |
| [Diseño de Moda & Management](https://admision.finis.cl/wp-content/uploads/2026/05/malla-diseno-moda-management.pdf) | `UFT-DISENO-MODA-MANAGEMENT` | 9 de 9 | 48 | nada |
