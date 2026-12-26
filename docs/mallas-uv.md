# Carreras Universidad de Valparaíso: fuente y decisiones

Revisión del 2026-12-23 (#1445). Antes la UV se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**49 carreras declarables, ninguna con malla**.

## De dónde sale

- Página: [admision.uv.cl/carreras](https://admision.uv.cl/carreras/), bloque
  «CARRERAS ADMISIÓN 2027», leída el 2026-12-23 con `curl` desde el Mac.
- SHA-256 del HTML leído: `c71c1626e91e4610978d13c82b1e070cb65844450fd4b8514b10cfe06b4969ab`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- Cada carrera es una tarjeta con su título (`<h4>`), sus sedes debajo y un
  enlace a su ficha (`/carreras/<slug>`). Hay 49 tarjetas y 49 fichas.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas y el
  guion de «Ingeniería - Plan Común». Lo que la tarjeta pone debajo del título
  no entra al nombre: la sede, «CARRERA NUEVA 2027» (Medicina Veterinaria),
  «Exige prueba especial de ingreso» (Teatro) ni las menciones de
  «Licenciatura en Ciencias» (Biología o Química) y «Licenciatura en Física»
  (Astronomía, Ciencias Atmosféricas o Computación Científica). No se
  agregaron alias.
- **Sedes.** Varias carreras se dictan en dos sedes (Valparaíso / Santiago,
  Viña del Mar / Santiago o Viña del Mar / San Felipe), pero cada una tiene
  **una sola ficha** para todas sus sedes: la de Enfermería, por ejemplo, trae
  un código DEMRE por sede (Viña del Mar 19041, San Felipe 19042) y un solo plan
  de estudios. A diferencia de la UdeC (#2439), donde cada sede tiene ficha
  propia, aquí no hay base para separarlas, así que van una vez y sin sede en
  el nombre. Si una malla resulta distinta por sede, la PR de esa malla separa
  la opción.
- «Ingeniería - Plan Común» va aparte de las ingenierías porque la página la
  lista como una carrera más.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uv.js` y la fuente de cada PDF.
- Quien estudia algo que no está (vespertinos, ingresos especiales,
  propedéuticos, continuidad de estudios) sigue pudiendo escribir su carrera a
  mano.

## Todavía sin malla

Todas las 49:

- Arquitectura
- Cine
- Diseño
- Gestión en Turismo y Cultura
- Teatro
- Ecología
- Ingeniería en Estadística y Ciencia de Datos
- Licenciatura en Ciencias
- Licenciatura en Física
- Medicina Veterinaria
- Pedagogía en Matemáticas o Licenciatura en Matemáticas
- Biología Marina
- Administración Hotelera y Gastronómica
- Administración Pública
- Auditoría
- Ingeniería Comercial
- Ingeniería en Finanzas
- Ingeniería en Información y Control de Gestión
- Ingeniería en Negocios Internacionales
- Psicología
- Sociología
- Trabajo Social
- Derecho
- Nutrición y Dietética
- Química y Farmacia
- Pedagogía en Filosofía
- Pedagogía en Historia y Ciencias Sociales
- Pedagogía en Lengua y Literatura
- Pedagogía en Música
- Ingeniería - Plan Común
- Ingeniería Ambiental
- Ingeniería Civil
- Ingeniería Civil Ambiental
- Ingeniería Civil Biomédica
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Civil Matemática
- Ingeniería Civil Oceánica
- Ingeniería en Construcción
- Ingeniería en Gestión Logística
- Ingeniería en Informática
- Educación Parvularia
- Enfermería
- Fonoaudiología
- Kinesiología
- Medicina
- Obstetricia y Puericultura
- Tecnología Médica
- Odontología
