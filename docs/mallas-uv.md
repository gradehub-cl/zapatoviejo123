# Carreras Universidad de Valparaíso: fuente y decisiones

Revisión del 2026-12-23 (#1445). Antes la UV se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**49 carreras declarables**. Derecho trae malla desde el 2026-12-26 y el resto
desde el 2027-01-02, salvo Administración Pública (ver «Mallas cargadas»). Las
carreras con menciones suman una opción por mención.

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

## Cuando se cargó la lista, sin malla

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

## Mallas cargadas el 2027-01-02

Transcritas con un script desde la ficha pública de cada carrera y revisadas por
semestre (cantidad de ramos, nombres raros, mayúsculas y tildes). La columna
«Fuera» dice qué casilleros no se cargaron: los que no nombran un curso
(electivos, optativos, formación general) y los repetidos («[rep]»), que van solo
la primera vez. No se cargaron créditos ni ponderaciones.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Administración Hotelera y Gastronómica](https://admision.uv.cl/carreras/administracion-hotelera-y-gastronomica) | `UV-ADMINISTRACION-HOTELERA-GASTRONOMICA` | 6 de 9 | 42 | nada · Semestres comunes: la mención se elige como otra opción. |
| [Administración Hotelera y Gastronómica mención Gestión de Empresas Gastronómicas](https://admision.uv.cl/carreras/administracion-hotelera-y-gastronomica) | `UV-ADMINISTRACION-HOTELERA-GASTRONOMICA-GESTION-EMPRESAS-GASTRONOMICAS` | 9 de 9 | 52 | 7.°: Electivo Idioma I; 8.°: Electivo Idioma II |
| [Administración Hotelera y Gastronómica mención Gestión de Empresas Hoteleras](https://admision.uv.cl/carreras/administracion-hotelera-y-gastronomica) | `UV-ADMINISTRACION-HOTELERA-GASTRONOMICA-GESTION-EMPRESAS-HOTELERAS` | 9 de 9 | 52 | 7.°: Electivo Idioma I; 8.°: Electivo Idioma II |
| [Arquitectura](https://admision.uv.cl/carreras/arquitectura) | `UV-ARQUITECTURA` | 12 de 12 | 25 | 3.°: Complementario 1; 4.°: Electivo 1, Complementario 2; 5.°: Electivo 2, Complementario 3; 7.°: Electivo 3, Complementario 4; 8.°: Obra y Materialidad [rep], Asentamientos Costeros [rep], Arquitecturas de Ciudad [rep], Ciudad y Patrimonio [rep], Arquitectura y Medio Ambiente [rep], Planificación Urbana Integral [rep], Electivo 4, Complementario 5; 9.°: Obra y Materialidad [rep], Asentamientos Costeros [rep], Arquitecturas de Ciudad [rep], Ciudad y Patrimonio [rep], Arquitectura y Medio Ambiente [rep], Planificación Urbana Integral [rep], Electivo 5, Complementario 6; 10.°: Electivo 6 · Fuera las líneas que elige cada taller de 7.° a 9.°. |
| [Auditoría](https://admision.uv.cl/carreras/auditoria) | `UV-AUDITORIA` | 10 de 10 | 55 | 3.°: Normativa Empresarial II [rep]; 9.°: Electivo 1 Profesional, Electivo 2 Profesional, Electivo 3 Profesional |
| [Biología Marina](https://admision.uv.cl/carreras/biologia-marina) | `UV-BIOLOGIA-MARINA` | 10 de 10 | 52 | 4.°: Asignatura Electiva I; 8.°: Asignatura Electiva II, Asignatura Electiva III |
| [Cine](https://admision.uv.cl/carreras/cine) | `UV-CINE` | 8 de 8 | 49 | 6.°: Seminario de Profundización 1; 7.°: Seminario de Profundización 2 |
| [Diseño](https://admision.uv.cl/carreras/diseno) | `UV-DISENO` | 10 de 10 | 57 | nada · Las técnicas que la ficha lista al final son opciones de los laboratorios. |
| [Ecología](https://admision.uv.cl/carreras/ecologia) | `UV-ECOLOGIA` | 9 de 9 | 45 | 4.°: Electivo Formación General; 6.°: Electivo I; 7.°: Electivo II |
| [Educación Parvularia](https://admision.uv.cl/carreras/educacion-parvularia) | `UV-EDUCACION-PARVULARIA` | 6 de 9 | 44 | nada · Semestres comunes: la mención se elige como otra opción. |
| [Educación Parvularia mención Comunicación y Trastornos del Lenguaje](https://admision.uv.cl/carreras/educacion-parvularia) | `UV-EDUCACION-PARVULARIA-COMUNICACION-TRASTORNOS-LENGUAJE` | 9 de 9 | 57 | nada |
| [Educación Parvularia mención Promoción de la Salud](https://admision.uv.cl/carreras/educacion-parvularia) | `UV-EDUCACION-PARVULARIA-PROMOCION-SALUD` | 9 de 9 | 57 | nada |
| [Enfermería](https://admision.uv.cl/carreras/enfermeria) | `UV-ENFERMERIA` | 10 de 10 | 36 | 6.°: Enfermería en Niñez y Adolescencia I [rep] |
| [Fonoaudiología](https://admision.uv.cl/carreras/fonoaudiologia) | `UV-FONOAUDIOLOGIA` | 10 de 10 | 54 | nada |
| [Gestión en Turismo y Cultura](https://admision.uv.cl/carreras/gestion-en-turismo-y-cultura) | `UV-GESTION-TURISMO-CULTURA` | 9 de 9 | 53 | 3.°: Electivo Gtc I; 5.°: Electivo Gtc II; 7.°: Electivo Gtc III |
| [Ingeniería Ambiental](https://admision.uv.cl/carreras/ingenieria-ambiental) | `UV-INGENIERIA-AMBIENTAL` | 9 de 9 | 55 | 8.°: Electivo Profesional I; 9.°: Electivo Profesional II |
| [Ingeniería Civil Ambiental](https://admision.uv.cl/carreras/ingenieria-civil-ambiental) | `UV-INGENIERIA-CIVIL-AMBIENTAL` | 11 de 11 | 66 | 9.°: Asignatura Optativa I; 10.°: Asignatura Optativa II |
| [Ingeniería Civil Biomédica](https://admision.uv.cl/carreras/ingenieria-civil-biomedica) | `UV-INGENIERIA-CIVIL-BIOMEDICA` | 11 de 11 | 58 | 9.°: Electivo I; 10.°: Electivo II, Electivo III |
| [Ingeniería Civil Industrial](https://admision.uv.cl/carreras/ingenieria-civil-industrial) | `UV-INGENIERIA-CIVIL-INDUSTRIAL` | 11 de 11 | 62 | 10.°: Electivo Profesional I; 11.°: Electivo Profesional II |
| [Ingeniería Civil Informática](https://admision.uv.cl/carreras/ingenieria-civil-informatica) | `UV-INGENIERIA-CIVIL-INFORMATICA` | 11 de 11 | 61 | 9.°: Electivo Profesional I; 10.°: Electivo Profesional II, Electivo Profesional III; 11.°: Electivo Profesional IV |
| [Ingeniería Civil Matemática](https://admision.uv.cl/carreras/ingenieria-civil-matematica) | `UV-INGENIERIA-CIVIL-MATEMATICA` | 11 de 11 | 50 | 9.°: Electivo de Formación Profesional I; 10.°: Electivo de Formación Profesional II |
| [Ingeniería Civil Oceánica](https://admision.uv.cl/carreras/ingenieria-civil-oceanica) | `UV-INGENIERIA-CIVIL-OCEANICA` | 11 de 11 | 64 | nada |
| [Ingeniería Civil](https://admision.uv.cl/carreras/ingenieria-civil) | `UV-INGENIERIA-CIVIL` | 11 de 11 | 58 | nada |
| [Ingeniería Comercial](https://admision.uv.cl/carreras/ingenieria-comercial) | `UV-INGENIERIA-COMERCIAL` | 10 de 10 | 52 | 9.°: Electivo I, Electivo II; 10.°: Electivo III |
| [Ingeniería en Construcción](https://admision.uv.cl/carreras/ingenieria-en-construccion) | `UV-INGENIERIA-CONSTRUCCION` | 9 de 9 | 52 | nada |
| [Ingeniería en Estadística y Ciencia de Datos](https://admision.uv.cl/carreras/ingenieria-en-estadistica-y-ciencia-de-datos) | `UV-INGENIERIA-ESTADISTICA-CIENCIA-DATOS` | 10 de 10 | 50 | nada |
| [Ingeniería en Finanzas](https://admision.uv.cl/carreras/ingenieria-en-finanzas) | `UV-INGENIERIA-FINANZAS` | 8 de 8 | 37 | 8.°: Electivo I, Electivo II, Electivo III |
| [Ingeniería en Gestión Logística](https://admision.uv.cl/carreras/ingenieria-en-gestion-logistica) | `UV-INGENIERIA-GESTION-LOGISTICA` | 8 de 8 | 43 | 8.°: Titulación |
| [Ingeniería en Información y Control de Gestión](https://admision.uv.cl/carreras/ingenieria-en-informacion-y-control-de-gestion) | `UV-INGENIERIA-INFORMACION-CONTROL-GESTION` | 10 de 10 | 59 | 10.°: Electivo I, Electivo II, Electivo III |
| [Ingeniería en Informática](https://admision.uv.cl/carreras/ingenieria-en-informatica) | `UV-INGENIERIA-INFORMATICA` | 9 de 9 | 45 | 7.°: Electivo Profesional I; 8.°: Electivo Profesional II, Electivo Profesional III, Electivo Profesional IV |
| [Ingeniería en Negocios Internacionales](https://admision.uv.cl/carreras/ingenieria-en-negocios-internacionales) | `UV-INGENIERIA-NEGOCIOS-INTERNACIONALES` | 10 de 10 | 59 | 9.°: Electivo de Actualización |
| [Ingeniería - Plan Común](https://admision.uv.cl/carreras/ingenieria-plan-comun) | `UV-INGENIERIA-PLAN-COMUN` | 2 de 2 | 10 | nada |
| [Kinesiología](https://admision.uv.cl/carreras/kinesiologia) | `UV-KINESIOLOGIA` | 10 de 10 | 57 | 8.°: Profundización Profesional I · «Exploración y Valoración» y «Neuromotora y Cardiorrespiratoria» (6.°) salen en dos renglones de la ficha; se leyeron como un solo ramo. |
| [Licenciatura en Ciencias](https://admision.uv.cl/carreras/licenciatura-en-ciencias) | `UV-LICENCIATURA-CIENCIAS` | 4 de 8 | 23 | 4.°: Electivo Formación General · Semestres comunes: la mención se elige como otra opción. |
| [Licenciatura en Ciencias mención Biología](https://admision.uv.cl/carreras/licenciatura-en-ciencias) | `UV-LICENCIATURA-CIENCIAS-BIOLOGIA` | 8 de 8 | 41 | 4.°: Electivo Formación General; 6.°: Electivo I; 7.°: Asignatura de Especialidad I; 8.°: Asignatura de Especialidad II, Electivo II |
| [Licenciatura en Ciencias mención Química](https://admision.uv.cl/carreras/licenciatura-en-ciencias) | `UV-LICENCIATURA-CIENCIAS-QUIMICA` | 8 de 8 | 40 | 4.°: Electivo Formación General; 6.°: Electivo I; 8.°: Asignatura de Especialidad II, Electivo II |
| [Licenciatura en Física](https://admision.uv.cl/carreras/licenciatura-en-fisica) | `UV-LICENCIATURA-FISICA` | 8 de 8 | 38 | 7.°: Electivo I; 8.°: Electivo II · Semestres comunes: la mención se elige como otra opción. |
| [Licenciatura en Física mención Astronomía](https://admision.uv.cl/carreras/licenciatura-en-fisica) | `UV-LICENCIATURA-FISICA-ASTRONOMIA` | 8 de 8 | 44 | 7.°: Electivo I; 8.°: Electivo II |
| [Licenciatura en Física mención Ciencias Atmosféricas](https://admision.uv.cl/carreras/licenciatura-en-fisica) | `UV-LICENCIATURA-FISICA-CIENCIAS-ATMOSFERICAS` | 8 de 8 | 44 | 7.°: Electivo I; 8.°: Electivo II |
| [Licenciatura en Física mención Computación Científica](https://admision.uv.cl/carreras/licenciatura-en-fisica) | `UV-LICENCIATURA-FISICA-COMPUTACION-CIENTIFICA` | 8 de 8 | 44 | 7.°: Electivo I; 8.°: Electivo II |
| [Medicina Veterinaria](https://admision.uv.cl/carreras/medicina-veterinaria) | `UV-MEDICINA-VETERINARIA` | 10 de 10 | 54 | 9.°: Electivo Complementario 1, Electivo Complementario 2; 10.°: Electivo Complementario 3, Electivo Complementario 4 |
| [Medicina](https://admision.uv.cl/carreras/medicina) | `UV-MEDICINA` | 13 de 14 | 43 | 1.°: Asignatura Electiva 1; 3.°: Asignatura Electiva 2; 5.°: Asignatura Electiva 3; 11.°: Internado Electivo 1, Internado Electivo 2; 13.°: Internado Electivo 3 · Plan por años: los ramos anuales y semanales van en el primer semestre de cada año. |
| [Nutrición y Dietética](https://admision.uv.cl/carreras/nutricion-y-dietetica) | `UV-NUTRICION-DIETETICA` | 10 de 10 | 53 | nada |
| [Obstetricia y Puericultura](https://admision.uv.cl/carreras/obstetricia-y-puericultura) | `UV-OBSTETRICIA-PUERICULTURA` | 10 de 10 | 64 | nada |
| [Odontología](https://admision.uv.cl/carreras/odontologia) | `UV-ODONTOLOGIA` | 12 de 12 | 64 | nada |
| [Pedagogía en Filosofía](https://admision.uv.cl/carreras/pedagogia-en-filosofia) | `UV-PEDAGOGIA-FILOSOFIA` | 10 de 10 | 63 | nada |
| [Licenciatura en Historia y Patrimonio](https://admision.uv.cl/carreras/pedagogia-en-historia-y-ciencias-sociales) | `UV-LICENCIATURA-HISTORIA-PATRIMONIO` | 8 de 8 | 46 | nada |
| [Pedagogía en Historia y Ciencias Sociales](https://admision.uv.cl/carreras/pedagogia-en-historia-y-ciencias-sociales) | `UV-PEDAGOGIA-HISTORIA-CIENCIAS-SOCIALES` | 10 de 10 | 55 | nada |
| [Pedagogía en Lengua y Literatura](https://admision.uv.cl/carreras/pedagogia-en-lengua-y-literatura) | `UV-PEDAGOGIA-LENGUA-LITERATURA` | 10 de 10 | 54 | 9.°: Electivo 1; 10.°: Electivo 2 |
| [Pedagogía en Matemáticas o Licenciatura en Matemáticas](https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas) | `UV-PEDAGOGIA-MATEMATICAS-O-LICENCIATURA-MATEMATICAS` | 2 de 10 | 12 | nada · Semestres comunes: la mención se elige como otra opción. |
| [Pedagogía en Matemáticas](https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas) | `UV-PEDAGOGIA-MATEMATICAS` | 10 de 10 | 49 | 7.°: Métodos de Investigación Educativa [rep] |
| [Licenciatura en Matemáticas](https://admision.uv.cl/carreras/pedagogia-en-matematicas-o-licenciatura-en-matematicas) | `UV-LICENCIATURA-MATEMATICAS` | 8 de 8 | 41 | 7.°: Electivo de Grado |
| [Pedagogía en Música](https://admision.uv.cl/carreras/pedagogia-en-musica) | `UV-PEDAGOGIA-MUSICA` | 10 de 10 | 52 | nada |
| [Psicología](https://admision.uv.cl/carreras/psicologia) | `UV-PSICOLOGIA` | 8 de 10 | 43 | 6.°: En el Semestre 7 y 8 se Deben Tomar Tres de las Asignaturas Marcadas con Asterisco por Semestre; 8.°: En el Semestre 9 y 10 se Debe Tomar una de las Asignaturas Marcadas con Asteriscos Correspondientes a Práctica Profesional; 9.°: Electivo Profesional I, Electivo Profesional II; 10.°: Electivo Profesional III · Fuera los ramos con * (7.° y 8.°) y las prácticas con ** (9.° y 10.°): son alternativas entre líneas. |
| [Química y Farmacia](https://admision.uv.cl/carreras/quimica-y-farmacia) | `UV-QUIMICA-FARMACIA` | 11 de 11 | 62 | 5.°: Asignatura Electiva Profesional; 10.°: Asignatura Electiva Profesional |
| [Sociología](https://admision.uv.cl/carreras/sociologia) | `UV-SOCIOLOGIA` | 10 de 10 | 42 | 3.°: Electivo; 5.°: Electivo de Especialización I; 7.°: Electivo de Especialización II |
| [Teatro](https://admision.uv.cl/carreras/teatro) | `UV-TEATRO` | 6 de 9 | 43 | nada · Semestres comunes: la mención se elige como otra opción. |
| [Teatro mención Didáctica Teatral](https://admision.uv.cl/carreras/teatro) | `UV-TEATRO-DIDACTICA-TEATRAL` | 9 de 9 | 52 | nada |
| [Teatro mención Dirección Teatral](https://admision.uv.cl/carreras/teatro) | `UV-TEATRO-DIRECCION-TEATRAL` | 9 de 9 | 52 | nada |
| [Teatro mención Dramaturgia](https://admision.uv.cl/carreras/teatro) | `UV-TEATRO-DRAMATURGIA` | 9 de 9 | 52 | nada |
| [Teatro mención Producción Teatral](https://admision.uv.cl/carreras/teatro) | `UV-TEATRO-PRODUCCION-TEATRAL` | 9 de 9 | 52 | nada |
| [Tecnología Médica](https://admision.uv.cl/carreras/tecnologia-medica) | `UV-TECNOLOGIA-MEDICA` | 4 de 10 | 24 | nada · Semestres comunes: la mención se elige como otra opción. |
| [Tecnología Médica mención Imagenología y Física Médica](https://admision.uv.cl/carreras/tecnologia-medica) | `UV-TECNOLOGIA-MEDICA-IMAGENOLOGIA-FISICA-MEDICA` | 10 de 10 | 47 | nada |
| [Tecnología Médica mención Morfofisiopatología y Citodiagnóstico](https://admision.uv.cl/carreras/tecnologia-medica) | `UV-TECNOLOGIA-MEDICA-MORFOFISIOPATOLOGIA-CITODIAGNOSTICO` | 10 de 10 | 44 | nada |
| [Tecnología Médica mención Oftalmología y Optometría](https://admision.uv.cl/carreras/tecnologia-medica) | `UV-TECNOLOGIA-MEDICA-OFTALMOLOGIA-OPTOMETRIA` | 10 de 10 | 49 | nada |
| [Trabajo Social](https://admision.uv.cl/carreras/trabajo-social) | `UV-TRABAJO-SOCIAL` | 10 de 10 | 46 | 8.°: Electivo Complementario al Trabajo Social I; 9.°: Electivo Complementario al Trabajo Social II, Electivo Complementario al Trabajo Social III |

## Prerrequisitos y siglas desde los decretos (2027-01-02)

Cinco decretos de plan de estudios traen código y requisitos, y calzan con la malla
ya cargada.

| Carrera | Decreto | Requisitos | Siglas |
|---|---|---|---|
| Ingeniería Civil | [5130-2023](https://transparencia.uv.cl/documentos/normas-efectos-terceros/actos-pregrado/civil/rexe-5130-23_plan.pdf) | 48 | 57 |
| Ingeniería Civil Informática | [5125-2023](https://informatica.uv.cl/images/documentos/2024/Rexe-005125-23_Aprueba_plan_de_estudios_de_la_carrera_Ingenieria_Civil_Informatica.pdf) | 47 | 61 |
| Obstetricia y Puericultura | [3946-2023](https://obstetricia.uv.cl/inicio/wp-content/uploads/2023/11/Rexe-003946-23-Aprueba-Plan-de-Estudios-de-la-Carrera-de-Obstetricia-y-Puericultura.pdf) | 54 | 63 |
| Ing. en Información y Control de Gestión | [5133-2023](https://transparencia.uv.cl/documentos/normas-efectos-terceros/actos-pregrado/informacion-y-control-de-gestion/rexe-5133-23-modifica0569.pdf) | 45 | 59 |
| Ecología | [721-2024](https://transparencia.uv.cl/documentos/normas-efectos-terceros/actos-pregrado/ecologia/rexe-0721-24.pdf) | 30 | no |

- Obstetricia: el decreto confirmó dos erratas de la malla, ya corregidas
  («Autorregulación» y «Bioestadística para el Diseño de Investigación», que estaba
  partido en dos). Sus cuatro «Módulo Práctico Integrado» salen numerados I, I, II y II
  en el decreto: se usan los nombres de la malla, I a IV, por semestre. «Sexualidad y
  Actividad» del decreto es «Sexualidad y Afectividad» en la malla.
- Ecología va sin siglas porque el decreto escribe sus códigos de dos formas. Sin
  cargar: Biología del Desarrollo, Microbiología y Práctica Profesional.
- Informática: «Análisis y Diseño de Algoritmos» y «Lenguajes y Autómatas» piden un
  código que el decreto nombra de dos maneras; no se cargan.
- «4° semestre aprobado» y similares no se cargan: no nombran un ramo.
