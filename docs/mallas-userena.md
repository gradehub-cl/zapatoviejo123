# Carreras Universidad de La Serena: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la ULS se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**39 carreras declarables, ninguna con malla**.

## De dónde sale

- Página: [admision.userena.cl](https://admision.userena.cl/), bloque
  «CARRERAS POR FACULTAD» de la portada, leída el 2026-12-25 con
  `curl -sL -A "Mozilla/5.0"` desde el Mac. El sitio no tiene un listado propio:
  [admision.userena.cl/carreras](https://admision.userena.cl/carreras) responde
  200 pero muestra una sola ficha (Química), no la lista.
- SHA-256 del HTML leído: `a669807798798b7bed1469e9abd730486389cd4c3a54b5c1efc45fb30ccb0ff3`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- `robots.txt`, revisado el mismo día antes de leer: es el de Joomla por
  omisión, no nombra a Claude y para `*` solo cierra carpetas del sistema
  (`/administrator/`, `/cache/`, `/components/`, `/images/`, etc.). No cierra
  `/` ni `/carreras/`.
- Cada carrera es un botón agrupado por facultad (Ciencias; Ciencias Sociales,
  Empresariales y Jurídicas; Humanidades; Ingeniería; y Medicina bajo
  Vicerrectoría Académica) que enlaza a su ficha `/carreras/<slug>`. Hay **39
  botones y 39 fichas**; las 39 responden 200 y cada una trae su propio código
  DEMRE (todos distintos). Ojo al contar: 38 enlaces son relativos y el de
  «Ingeniería de Minas» va con la URL completa
  (`http://admision.userena.cl/carreras/ingenieria-de-minas`), así que un
  `grep` de `href="/carreras/` da 38.

## Criterio

- El nombre es **el texto del botón, tal cual**, sin los espacios que dos de
  ellos traen al inicio. La página no los escribe en mayúsculas, así que no
  hubo que cambiar nada. Cuando el título de la ficha abrevia distinto
  («Pedagogía en Biología y Cs. Naturales», «Educación Gral. Básica») manda el
  botón, que es el nombre completo. No se agregaron alias.
- «Ingeniería Civil de Minas» (DEMRE 25003) e «Ingeniería de Minas» (25017) son
  dos carreras distintas, con ficha y código propios: van las dos.
- Las menciones que son parte del nombre de la carrera («con mención en
  Lenguaje y Matemática», «con mención en Alimentos o Procesos Sustentables»)
  se quedan en el nombre porque así sale en la página; no se separan en una
  opción por mención.
- **Sedes.** Solo Pedagogía en Educación General Básica con mención en Lenguaje
  y Matemática se dicta en dos sedes con **ficha propia cada una** (La Serena,
  DEMRE 25051; Ovalle, Campus Limarí, DEMRE 25053). Como en la UdeC (#2439), va
  una opción por sede, con la sede en el nombre tal como la pone el botón
  («(La Serena)», «(Ovalle)»). Las otras 37 tienen una sola ficha.
- Fuera: la portada solo lista pregrado regular con admisión DEMRE. No lista
  aparte postgrado, continuidad de estudios, programas para profesionales ni
  vespertinos, así que no hubo nada que sacar. Quien estudia algo que no está
  sigue pudiendo escribir su carrera a mano.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-userena.js` y la fuente de cada plan.

## Todavía sin malla

Todas las 39:

- Química y Farmacia
- Pedagogía en Matemáticas y Física
- Enfermería
- Kinesiología
- Licenciatura en Astronomía
- Odontología
- Pedagogía en Biología y Ciencias Naturales
- Química
- Pedagogía en Matemáticas
- Administración Pública
- Auditoría
- Derecho
- Ingeniería Comercial
- Ingeniería en Administración de Empresas
- Pedagogía en Historia y Geografía
- Periodismo
- Diseño
- Licenciatura en Música
- Pedagogía en Educación General Básica con mención en Lenguaje y Matemática (La Serena)
- Pedagogía en Educación General Básica con mención en Lenguaje y Matemática (Ovalle)
- Pedagogía en Castellano y Filosofía
- Pedagogía en Educación Diferencial
- Pedagogía en Educación Musical
- Pedagogía en Educación Parvularia
- Pedagogía en Inglés
- Psicología
- Traducción Inglés - Español
- Ingeniería en Biotecnología con mención en Alimentos o Procesos Sustentables
- Ingeniería Civil en Computación e Informática
- Arquitectura
- Ingeniería en Construcción
- Ingeniería Civil
- Ingeniería Civil Industrial
- Ingeniería Civil Mecánica
- Ingeniería Civil de Minas
- Ingeniería de Minas
- Ingeniería Civil Ambiental
- Ingeniería Mecánica
- Medicina
