# Carreras UCSC: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UCSC (Universidad Católica de la
Santísima Concepción) se podía elegir como institución pero no traía carreras:
quien la elegía escribía su carrera a mano. Ahora trae **36 carreras
declarables, ninguna con malla**.

## De dónde sale

- Página: [admision.ucsc.cl/carreras](https://admision.ucsc.cl/carreras/),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac (responde 200).
- `robots.txt` de admision.ucsc.cl, revisado el mismo día antes de leer: no
  nombra a Claude ni a otros agentes; para `*` solo cierra `/wp/wp-admin/`, así
  que `/carreras/` y las fichas quedan abiertas.
- SHA-256 del HTML leído: `4de4c1edb45f6fc67dbd55e83b8010587296de268884b35cdd31498c5684029f`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- La página dice «56 carreras encontrados» y las muestra todas en la primera
  carga: no hay paginación ni «cargar más». Son 56 tarjetas: 38 con ficha en
  `admision.ucsc.cl/carreras/<slug>/` y 18 que enlazan a `it.ucsc.cl`
  (Instituto Tecnológico UCSC).
- El filtro por facultad (`?career_facultad=28` a `35`) entrega 3 + 3 + 6 + 1 +
  10 + 2 + 7 + 6 = 38 carreras, sin repetidas: son exactamente las 38 fichas
  de admision.ucsc.cl. Las 18 del Instituto Tecnológico no salen en ningún filtro.
- Las 38 fichas responden 200 y su título coincide con el de la tarjeta.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas.
  Ninguno viene en mayúsculas sostenidas. La única excepción es «Ingeniería
  civil electrónica», que la tarjeta y el título de la ficha escriben en
  minúscula pero el texto de la misma ficha escribe «Ingeniería Civil
  Electrónica»: va con mayúscula inicial, como sus hermanas (Civil Eléctrica,
  Civil Industrial). No se agregaron alias.
- «Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias
  Sociales; Profesor de Educación Básica mención Educación Matemática y
  Ciencias Naturales» va entera y como una sola opción, porque es una sola
  tarjeta y una sola ficha. Si sus menciones resultan tener mallas distintas,
  la PR de esa malla separa la opción.
- **Sedes.** Casi todas se dictan solo en Concepción, Campus San Andrés
  (Derecho, en Campus Santo Domingo). El Bachillerato en Ciencias y
  Humanidades lista tres sedes (Campus San Andrés, Campus Santo Domingo y Sede
  Talcahuano) pero tiene **una sola ficha**, así que va una vez y sin sede en
  el nombre, como en la UV (#2480) y a diferencia de la UdeC (#2439), donde
  cada sede tiene ficha propia.
- **Fuera:**
  - Programa de Formación Pedagógica: pide título profesional o licenciatura
    (Ley 20.903); es un programa para profesionales.
  - Programa de Prosecución de Estudios en Educación de Párvulos: continuidad
    de estudios para titulados de carreras técnicas.
  - Las 18 carreras del Instituto Tecnológico UCSC (técnicos universitarios e
    ingenierías de ejecución, en Cañete, Chillán, Los Ángeles, Talcahuano y
    online): la página las lista, pero su ficha está en otro sitio
    (`it.ucsc.cl`) que no se leyó en esta PR. Si se agregan, va en una PR
    aparte que lea ese sitio y su `robots.txt`.
  - La página no lista postgrado ni vespertinos.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-ucsc.js` y la fuente de cada PDF.
- Quien estudia algo que no está sigue pudiendo escribir su carrera a mano, y
  una cuenta que ya la escribió a mano no cambia.

## Todavía sin malla

Todas las 36:

- Arquitectura
- Bachillerato en Ciencias y Humanidades
- Biología Marina
- Contador Auditor
- Derecho
- Dirección Audiovisual y Multimedia
- Educación de Párvulos
- Enfermería
- Ingeniería Civil
- Ingeniería Civil Eléctrica
- Ingeniería Civil Electrónica
- Ingeniería Civil Geológica
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Comercial
- Ingeniería en Información y Control de Gestión
- Kinesiología
- Licenciatura en Ciencias Religiosas y Estudios Teológicos
- Licenciatura en Filosofía
- Licenciatura en Historia
- Medicina
- Nutrición y Dietética
- Odontología
- Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias Sociales; Profesor de Educación Básica mención Educación Matemática y Ciencias Naturales
- Pedagogía en Educación Diferencial
- Pedagogía en Educación Física
- Pedagogía en Educación Media en Biología y Ciencias Naturales
- Pedagogía en Educación Media en Inglés
- Pedagogía en Educación Media en Lenguaje y Comunicación
- Pedagogía en Educación Media en Matemática
- Periodismo
- Psicología
- Química Ambiental
- Química y Farmacia
- Tecnología Médica
- Trabajo Social
