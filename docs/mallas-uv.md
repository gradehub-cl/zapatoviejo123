# Carreras Universidad de Valparaíso: fuente y decisiones

Revisión del 2026-12-23 (#1445). Antes la UV se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**49 carreras declarables**. Desde el 2026-12-26 **una trae malla**: Derecho
(ver «Mallas cargadas»).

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
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR,
  con su `mallas-uv.js` y la fuente de cada PDF.
- Quien estudia algo que no está (vespertinos, ingresos especiales,
  propedéuticos, continuidad de estudios) sigue pudiendo escribir su carrera a
  mano.

## Mallas cargadas

Viven en `mallas-uv.js` (raíz), que se baja solo al elegir la UV
(`ARCHIVO_MALLAS` en `src/app/catalogo-carga.js`) y que publica
`.github/workflows/deploy.yml`. La malla solo sugiere los ramos del semestre:
quien ya escribió los suyos a mano no pierde nada.

### Derecho — `UV-DERECHO`

- Ficha: [admision.uv.cl/carreras/derecho](https://admision.uv.cl/carreras/derecho),
  bloque «Plan de estudios», botón «Descargar en PDF». SHA-256 del HTML leído
  el 2026-12-26: `779a42feabef73ab20c9a05e5a63cf1b9a2c96d1fcfc32890de6ed4364daaae8`
  (cambia con cualquier edición de la página).
- PDF: [Derecho-UV.pdf](https://admision.uv.cl/images/planes/Derecho-UV.pdf)
  (una página, «Derecho · Valparaíso, jornada diurna, presencial», Semestre 1
  a 10), leído el 2026-12-26 con `curl -sL -A "Mozilla/5.0"` desde el Mac.
  SHA-256: `10733b247efd362a0fbcb08a0de68630bc132b4f4c637bd01963e454aa45f2c7`
  (el mismo que el 2026-12-25).
- `robots.txt` de admision.uv.cl: `Disallow:` vacío, no cierra nada.
- El PDF tiene capa de texto. Se leyó con PDFKit (texto y posición de cada
  línea, para separar las columnas de 4.° y 6.°, que el texto plano mezcla) y
  se comparó contra el PDF renderizado. Todos los casilleros se leen sin dudas.
- 66 casilleros en 10 semestres; quedan **58 ramos**. Dura 10 semestres, el
  valor por omisión, así que la carrera no lleva `semestres`.
- Decisiones:
  - Fuera los seis «Curso Electivo I*» a «VI*» (7.°, 8.° y 9.°): no nombran un
    curso; la nota al pie dice que son electivos de tres líneas de
    profundización (Público, Privado, Procesal y Penal).
  - Fuera «Examen de Integración / Taller Remedial de Integración» (al pie de
    6.°): es un hito con alternativa, no un ramo.
  - «Clínica Jurídica» sale en 9.° y en 10.°: va una vez, en 9.°.
  - Quedan los talleres y seminarios con nombre: Taller de Inglés I a III,
    Taller de Integración I a III, Taller de Integración Perfil Sello UV I y
    II, Seminario de Licenciatura I y II, Seminario Integración y Taller de
    Inserción Profesional.
  - El PDF viene en mayúsculas: los nombres van con mayúscula inicial en cada
    palabra con contenido, como en las otras mallas, conservando los dos puntos
    («Derecho Civil: Teoría del Acto Jurídico») y «UV». Por lo demás, tal cual,
    con «Seminario Integración» sin «de».
  - Sin siglas, créditos ni ponderaciones: el PDF no los trae.
- Una sola ficha para la carrera; el PDF es el de Valparaíso, jornada diurna.

## Todavía sin malla

48 de las 49:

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
