# Carreras Universidad Arturo Prat: fuente y decisiones

Revisión del 2026-12-26 (#1445). Antes la UNAP se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**37 carreras declarables, ninguna con malla**.

## De dónde sale

- Página: [admisionunap.cl/oferta-academica?oferta=1](https://www.admisionunap.cl/oferta-academica?oferta=1),
  «Oferta Académica PREGRADO», leída el 2026-12-26 con
  `curl -sL -A "Mozilla/5.0"` desde el Mac (respuesta 200).
- SHA-256 del HTML leído: `ea7844f1edd1c0dd152280ad069242815b7fb7879439cb16e664d022933c06cb`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- La lista enlaza **37 fichas** `/detalle-carrera?carrera=<n>`: 32 agrupadas por
  facultad (Casa Central, Iquique) y 5 bajo el rótulo «CARRERAS SEDE VICTORIA».
  Se leyeron las 37, con un segundo entre una y otra; todas respondieron 200.
- `robots.txt`, mirado el mismo día antes de leer:
  `www.admisionunap.cl/robots.txt` dice `User-agent: *`, `Disallow: /admin/`,
  `Allow: /`; el de `www.unap.cl` permite todo salvo tres carpetas del CMS
  (`/prontus_unap/cpan/`, `/plantillas/`, `/stat/`) y dice que deja rastrear a
  «buscadores e IAs». Ninguno nombra a Claude ni cierra la oferta académica.

## Criterio

- **Una opción por ficha.** El nombre es **el del enlace de la lista** (el `<h6>`
  de cada tarjeta, que la página muestra en mayúsculas solo por CSS). En las 37
  coincide letra por letra con el `<title>` de la ficha sin «Admisión UNAP | ».
  Se dejó tal cual, también «Traducción Inglés Castellano Inglés Mención
  Francés» y «Pre-Escolar». No se agregaron alias.
- **Erratas.** Ningún nombre de pregrado trae una tilde que corregir, así que no
  se tocó ninguno. (El rótulo de facultad «CIENCIAS JURÍDICAS Y POLITICAS» va sin
  tilde, pero no es nombre de carrera.)
- **Sedes.** Cada ficha nombra una sola «Ciudad donde se imparte»: IQUIQUE en las
  32 de la Casa Central y VICTORIA en las 5 de la sede. Las de Victoria llevan la
  sede en el nombre («Enfermería – Victoria»), como las de Chillán en la UdeC;
  las de la Casa Central van sin sede. Arica, Antofagasta, Calama y Santiago
  aparecen en todas las fichas solo en el pie, como «Centros docentes y de
  vinculación»: ninguna ficha de pregrado dice que la carrera se dicte ahí, así
  que no se abrieron opciones por esas ciudades.
- Cuatro carreras están en las dos sedes, cada una con ficha y código de
  carrera propios: Enfermería (23026 / 23060), Psicología (23070 / 23061),
  Kinesiología (23065 / 23068) y Derecho (23016 / 23018). La quinta de Victoria,
  «Ingeniería Comercial con Mención Gestión Estratégica» (23085), tiene otro
  nombre que la Ingeniería Comercial de Iquique (23013). Por eso van separadas.
- **Fuera**, y quien estudia una sigue escribiendo su carrera a mano:
  - Técnicas de nivel superior (`oferta=2`): sus fichas se titulan solo
    «Enfermería», «Odontología» o «Administración de Empresas» (esta, dos veces),
    igual que las profesionales, y falta decidir cómo nombrarlas para que no se
    confundan.
  - Continuidad de estudios (`oferta=3`) y postgrados (`oferta=4`): no son
    ingreso regular de pregrado.
- Sin `malla` ni `semestres`, siglas, créditos ni ponderaciones: cada malla va
  en su propia PR.

## Para la PR de mallas

Cada ficha trae un botón «Descarga tu Carrera» que enlaza un PDF en
`/assets/mallas/<n>.pdf` (uno por ficha, las 37; las de Victoria tienen el suyo).
No se abrieron: falta ver si son la malla o un folleto. Las fichas dicen además
«Duración: N Semestres» y que «los planes de formación pueden ser modificados».

## Todavía sin malla

Todas las 37:

- Medicina
- Ingeniería Civil Metalúrgica
- Ingeniería Civil Industrial
- Ingeniería Civil de Minas
- Ingeniería Civil Electrónica
- Ingeniería Civil en Computación e Informática
- Ingeniería Civil Ambiental
- Arquitectura
- Química y Farmacia
- Psicología
- Odontología
- Kinesiología
- Fonoaudiología
- Enfermería
- Ingeniería en Información y Control de Gestión
- Ingeniería Comercial
- Contador Público y Auditor
- Educación Parvularia
- Pedagogía en Educación Física para el Pre-Escolar Básica y Media
- Pedagogía en Inglés para Enseñanza Pre-Escolar Básica y Media
- Pedagogía en Lengua Castellana y Comunicación
- Pedagogía en Matemática y Física
- Sociología
- Traducción Inglés Castellano Inglés Mención Francés
- Pedagogía en Educación Básica
- Pedagogía en Educación Diferencial mención Dificultades de Aprendizaje
- Derecho
- Trabajo Social
- Administración y Gestión Pública
- Agronomía
- Biología Marina
- Ingeniería en Biotecnología
- Ingeniería Comercial con Mención Gestión Estratégica – Victoria
- Enfermería – Victoria
- Psicología – Victoria
- Kinesiología – Victoria
- Derecho – Victoria
