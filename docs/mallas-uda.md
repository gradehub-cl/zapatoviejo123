# Carreras Universidad de Atacama: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la U. de Atacama se podía elegir como
institución pero no traía carreras: quien la elegía escribía su carrera a mano.
Ahora trae **41 carreras declarables, ninguna con malla**: 24 profesionales, 9
técnicas de Copiapó y 8 técnicas de la sede Vallenar.

## De dónde sale

- Páginas, leídas el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac
  (las dos respondieron 200):
  - [Carreras Profesionales](https://admision.uda.cl/index.php/carreras-profesionales-de-acceso-centralizado-2/):
    enlaza 24 fichas, de Construcción Civil a Trabajo Social.
    SHA-256: `7eb0356152f0aa5c6c6cc5c2aaa84ab8cb62ba81d23c453bb904f09ad7ac0720`
  - [Carreras Técnicas](https://admision.uda.cl/index.php/carreras-tecnicas-2/):
    enlaza 17 fichas, de Copiapó y de la sede Vallenar.
    SHA-256: `64427411cd6f6c2311d9c4d43a0cf22fdf4d192f4eb0c52bee13819c34431aac`
  - Las páginas cambian con cualquier edición; el hash dice qué versión se
    leyó, no sirve para comparar.
- Cada una de las 41 fichas (`admision.uda.cl/index.php/<slug>`, algunas sin la
  barra final) se leyó el mismo día y respondió 200.
- `robots.txt`, revisado antes de leer: `admision.uda.cl/robots.txt` da 404
  (no cierra nada) y `www.uda.cl/robots.txt` solo cierra `/wp-admin/`. Ninguno
  nombra a Claude ni cierra estas rutas.

## Criterio

- **Una opción por ficha.** La lista de enlaces y las fichas cuadran: 24 y 17.
- **El nombre es el `<title>` de la ficha sin el final « | Admision»**, no el
  texto del enlace, que abrevia («T.U. en Minas») o acorta («Pedagogía en
  Matemática» enlaza la ficha «Licenciatura en Educación y Pedagogía en
  Matemática»). Varias fichas no traen el nombre en un `<h1>`. No se agregaron
  alias.
- **Sedes.** Las profesionales y las técnicas de Copiapó van sin sede. Las de
  Vallenar tienen ficha propia y su título ya trae la sede («Técnico
  Universitario en Minas – Vallenar»): van así, con « – Vallenar» al final, como
  las de Chillán en la UdeC.
- **Títulos que se anotan** (todos distintos entre sí, ninguno repetido):
  - «Vallenar Técnico en Enfermería de Nivel Superior» trae la sede adelante,
    al revés que las otras siete de Vallenar. Se declara como «Técnico en
    Enfermería de Nivel Superior – Vallenar»: mismas palabras del título, con la
    sede al final como el resto, para que no parezca otra carrera.
  - «Pedagogía en historia geografía ciencias sociales» viene en minúsculas y
    sin la «y» (el enlace dice «Pedagogía en Historia Geografia y Ciencias
    Sociales», también con errata). Va tal cual el título; si se corrige, que
    sea con otra fuente oficial.
  - «Nutrición y dietética» y «Licenciatura en ciencias Mención Astronomía y
    Física o Medio Ambiente y Recursos Naturales o Paleontología» vienen con
    esas minúsculas: van tal cual.
  - La de Vallenar se llama «Técnico Universitario en Mantención de Equipos
    Industriales – Vallenar», sin «Mecánica», y la de Copiapó «Técnico
    Universitario en Mantención Mecánica de Equipos Industriales». Cada una con
    su título.
- **Fuera:** «Continuidad de Estudios», que el menú enlaza, no es una carrera
  de ingreso. «Admisión Directa/Especial» tampoco entra; en la versión leída
  el menú de estas dos páginas ya no la enlazaba. Quien estudia algo que no
  está sigue pudiendo escribir su carrera a mano.
- Sin `malla` ni `semestres`: cada malla va en su propia PR.

## Para la PR de mallas

Cada ficha trae una sección «Malla Curricular», salvo la de Licenciatura en
ciencias Mención Astronomía y Física o Medio Ambiente y Recursos Naturales o
Paleontología, que en la versión leída no la tenía.

## Todavía sin malla

Todas las 41:

Profesionales

- Ingeniería Civil Industrial
- Ingeniería Civil en Minas
- Ingeniería Civil en Metalurgia
- Ingeniería Civil en Computación e Informática
- Ingeniería Comercial
- Geología
- Licenciatura en Educación y Pedagogía en Matemática
- Licenciatura en Educación y Pedagogía en Educación General Básica
- Licenciatura en Educación y Pedagogía en Educación Física
- Licenciatura en Educación y Pedagogía en Educación Parvularia
- Licenciatura en Educación y Pedagogía en Inglés
- Licenciatura en Traductología y Traductor e Intérprete Inglés-Español
- Psicología
- Pedagogía en Educación Diferencial
- Pedagogía en historia geografía ciencias sociales
- Derecho
- Trabajo Social
- Nutrición y dietética
- Enfermería
- Kinesiología
- Obstetricia y Puericultura
- Medicina
- Construcción Civil
- Licenciatura en ciencias Mención Astronomía y Física o Medio Ambiente y Recursos Naturales o Paleontología

Técnicas, Copiapó

- Técnico Universitario en Metalurgia
- Técnico Universitario en Administración de Empresas
- Técnico Universitario en Auditor Contable y Tributario
- Técnico Universitario en Minas
- Técnico Universitario en Electricidad
- Técnico Universitario en Automatización Industrial
- Técnico Universitario en Mantención Mecánica de Equipos Industriales
- Técnico en Enfermería de Nivel Superior
- Técnico Universitario en Gestión de Personas

Técnicas, sede Vallenar

- Técnico Universitario en Mantención de Equipos Industriales – Vallenar
- Técnico Universitario en Administración de Empresas – Vallenar
- Técnico Universitario Asistente de Geología – Vallenar
- Técnico Universitario en Automatización Industrial – Vallenar
- Técnico Universitario en Metalurgia – Vallenar
- Técnico Universitario en Minas – Vallenar
- Técnico Universitario en Prevención de Riesgos – Vallenar
- Técnico en Enfermería de Nivel Superior – Vallenar
