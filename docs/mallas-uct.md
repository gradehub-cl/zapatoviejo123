# Carreras Universidad Católica de Temuco: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UCT se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**54 carreras declarables, ninguna con malla**.

## De dónde sale

- Página: [admision.uct.cl/carreras](https://admision.uct.cl/carreras/),
  «Carreras UCT 2027» («oferta académica … para el proceso de #Admisión 2027»),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac: responde 200.
- SHA-256 del HTML leído: `0285d9d39da67645dd5051dba31e7a0632716475ef7c874e2150603da7c004d7`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- `robots.txt`, mirado el mismo día antes de leer: `User-agent: *` con solo
  `Disallow: /wp-admin/`; no nombra a Claude ni cierra `/carreras/` ni las
  fichas.
- La página agrupa las carreras por facultad (más «Vicerrectoría Académica» y
  «TEC-UCT»). Cada carrera es una tarjeta giratoria con su nombre y un botón
  «Ver Carrera» que lleva a su ficha, `admision.uct.cl/<slug>/`. Se contaron
  solo esas tarjetas, no los enlaces del menú: **56 tarjetas y 56 fichas
  distintas**, y las 56 fichas responden 200.

## Criterio

- El nombre es **el que muestra la tarjeta, tal cual**: el título más la
  segunda línea que la tarjeta pone debajo (por ejemplo «Pedagogía en Lengua» +
  «Castellana y Comunicación», «Técnico Universitario en» + «Informática»,
  «Ingeniería Civil» + «Plan Común»), unidos con un espacio. Ninguna viene en
  mayúsculas, así que no hubo que cambiar mayúsculas. Se respetan las
  abreviaturas de la tarjeta («Ing. en Recursos Naturales Renovables»,
  «Pedagogía en Ed. Diferencial …») aunque la ficha las escriba completas. No
  se agregaron alias.
- Una sola corrección: la tarjeta de Educación de Párvulos dice «Educación de
  Parvulos», sin tilde, pero su propia ficha (`/educacion-parvularia/`) se
  titula «Educación de Párvulos», y así se escribe. Va con tilde, como la ficha.
- **Sedes.** Cada carrera tiene **una sola ficha**, y las fichas dan la
  dirección del Campus San Francisco en Temuco; ninguna tarjeta ni ficha separa
  sedes. Como en la UV (#2480) y no como en la UdeC (#2439), va una opción por
  carrera y sin sede en el nombre.
- **Menciones.** «Pedagogía en Educación Básica con Mención» va con ese nombre,
  sin separar menciones: la tarjeta y la ficha son una sola.
- **Fuera:** «Educación de Párvulos Modalidad Prosecución de Estudios» y
  «Pedagogía en Artes Visuales Modalidad Prosecución de Estudios», que son
  continuidad de estudios para quien ya tiene un título. Quedan **54**. La
  página no lista postgrado ni vespertinos.
- **Dentro:** las siete carreras técnicas de TEC-UCT (Técnico Universitario
  en …), el Bachiller en Ciencias y Humanidades y Oficios Creativos, porque la
  página los ofrece como carreras de admisión 2027 con su ficha.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uct.js` y la fuente de cada PDF.
- Quien estudia algo que no está (prosecución de estudios, ingresos
  especiales) sigue pudiendo escribir su carrera a mano.

## Todavía sin malla

Todas las 54:

- Arquitectura
- Diseño
- Licenciatura en Artes Visuales
- Oficios Creativos
- Fonoaudiología
- Kinesiología
- Medicina
- Nutrición y Dietética
- Psicología
- Química y Farmacia
- Tecnología Médica
- Terapia Ocupacional
- Contador Auditor
- Derecho
- Ingeniería Comercial
- Licenciatura en Filosofía
- Licenciatura en Ciencias Religiosas
- Administración Pública
- Antropología
- Arqueología
- Ciencia Política
- Sociología
- Trabajo Social
- Traducción Inglés Español
- Educación de Párvulos
- Pedagogía en Educación Básica con Mención
- Pedagogía en Ed. Diferencial con Especialidad en NEET y Discapacidad Intelectual
- Pedagogía en Educación Física
- Pedagogía en Historia, Geografía y Ciencias Sociales
- Pedagogía en Inglés
- Pedagogía en Lengua Castellana y Comunicación
- Pedagogía en Lengua y Cultura Mapuche
- Pedagogía Media en Matemática
- Ingeniería Civil Biomédica
- Geología
- Ingeniería Civil Ambiental
- Ingeniería Civil Informática
- Ingeniería Civil en Obras Civiles
- Ingeniería Civil Geológica
- Ingeniería Civil Industrial
- Ingeniería Civil Plan Común
- Ingeniería Eléctrica
- Ingeniería en Construcción
- Agronomía
- Ing. en Recursos Naturales Renovables
- Medicina Veterinaria
- Bachiller en Ciencias y Humanidades
- Técnico Universitario en Salmonicultura
- Técnico Universitario en Educación Diferencial
- Técnico Universitario en Educación Parvularia y Nivel Básico 1
- Técnico Universitario en Electricidad y Eficiencia Energética
- Técnico Universitario en Gestión y Administración de Empresas
- Técnico Universitario en Informática
- Técnico Universitario en Producción Agropecuaria Sostenible
