# Horarios de cada portal (#1443)

Cómo se ve el horario que sube un estudiante y qué lector lo lee. Lo «visto»
salió de un pantallazo o un documento oficial; lo «supuesto» todavía no se ha
comprobado con un pantallazo del portal y hay que confirmarlo.

| U | Dónde lo ve | Forma | Lector | Estado |
|---|---|---|---|---|
| UC | Mi UC (Carga Académica), BuscaCursos | Grilla por módulos; la fila dice el número del módulo; `MAT1610-` y la sección abajo; tipo solo por color | `foto.js` (siglas del catálogo UC + BuscaCursos para salas) | Visto |
| FEN | Docencia Web | Grilla con `08:00 - 09:20` por fila; `ENMEM1505/02`, `Sala:P-311`, `(CAT)`/`(AYU)` | `bloquesDeFotoHorario` | Visto |
| UChile (otras carreras) | U-Campus | Supuesto: grilla con rango por fila, `MA1101-3`, nombre, tipo («Cátedra», «Auxiliar»), sala | Genérico | Supuesto |
| UDD | Portal de alumnos / horarios por grupo | Grilla `MÓDULO · HORARIO · LUNES…`; la fila trae el módulo y `08:30 - 09:40`; celdas solo con el nombre, «Ayudantía X» | Genérico | Visto en los horarios de primer año de Ingeniería UDD 2026 (PDF público); el portal, supuesto |
| UAI | Portal de alumnos | Supuesto: lista de cursos con «Sección N» y una línea por clase | Genérico | Supuesto |
| UAndes | miUANDES (Banner) | Supuesto: calendario semanal con horas en punto a la izquierda y la hora dentro del bloque | Genérico | Supuesto |
| UNAB | Portal de alumnos (Banner) | Supuesto: «horario detallado», un curso `Nombre - SIGLA - sección` y una tabla Tipo/Hora/Días (LU MI)/Lugar | Genérico | Supuesto |
| UDP | Portal de alumnos | Supuesto: grilla `LUN…VIE` con la hora de inicio a la izquierda y el rango dentro de la celda | Genérico | Supuesto |
| Duoc UC | Portal de alumnos | Supuesto: lista con `PGY1121-003D` (la letra es la jornada: sección 3), nombre, `Lunes 08:31 - 09:50` y `Sala L-201` | Genérico | Supuesto |
| USM | Portal de alumnos | Supuesto: lista con «Paralelo 3» (la sección), `FIS110`, nombre y una línea por clase (`Ma-Ju 10:00 - 11:20`) | Genérico | Supuesto |
| PUCV | Portal de alumnos | Supuesto: lista con el nombre, «Paralelo 2» y una línea por clase con días cortos y «hrs.» (`Mié 08:30 hrs. a 09:50 hrs.`) | Genérico | Supuesto |

## El lector genérico (`src/lector-horario/generico.js`)

- **Grilla**: busca la línea con tres o más días en orden. Las filas son las
  horas a la izquierda: con rango (`08:30 - 09:40`) cada celda toma la hora de
  su fila; con solo el inicio (`08:00`), la hora sale del rango escrito dentro
  de la celda. Sin hora legible, el ramo se propone sin horario.
- **Lista**: una línea con días y rango es una clase del último ramo leído
  arriba; «Sección N» o «Paralelo N» es la sección de ese ramo. El NRC (o CRN)
  de Banner se descarta: no es un código de ramo.
- **Nunca** usa una tabla de módulos supuesta: las horas salen de la foto.
- Lo que está en el catálogo de la U (por código o por un único nombre
  parecido) entra como ese ramo, con su programa. Lo demás entra como ramo
  escrito a mano, con el nombre leído y las tildes comunes puestas, y la
  persona lo corrige en la revisión. Un código fuera del catálogo se guarda
  solo si se leyó igual en dos celdas.
- A un ramo que ya tienes solo se le completa la sección y el horario si
  estaba vacío.
- En la app y, desde el 2026-12-14, también en la web (#1809). Cada universidad
  se declara en `HORARIO_FOTO_POR_TENANT` (`src/data/creditos.js`); la que no
  está ahí usa este lector. Una foto de la UC o la FEN sin siglas que el lector
  propio reconozca también pasa por el genérico antes de rendirse.

## PDF y calendario (app y web, #1892)

El mismo botón («Elegir foto, PDF o calendario») recibe también:

- **PDF del portal**: si trae texto, `lecturasDePdfHorario` lo lee con pdf.js
  (`/pdf/`) y `palabrasDePaginasPdf` lo pasa a palabras con caja, como las del
  OCR, así que la grilla y la lista se leen igual y sin errores de letras.
  Hasta 4 páginas, una debajo de otra. Si es un escaneo (casi sin texto), la
  primera página pasa por el mismo OCR de las fotos.
- **Calendario .ics** (Google Calendar, Outlook o el que exporte el portal):
  `ramosDeCalendarioIcs` toma los eventos que se repiten cada semana (RRULE
  semanal o la misma hora en dos semanas o más), con la hora en Chile. Una
  prueba (una sola vez), lo de todo el día, lo cancelado y lo de hace meses no
  entra. Lo que no está en el catálogo ni trae tipo, código o sala (el
  gimnasio) se propone sin marcar.

Nada sale del teléfono. Pruebas: `tests/horario-archivos.test.js`.

## Pruebas

`tests/horarios-sinteticos/pantallas.js` arma una pantalla inventada por
formato y `leer.js` la lee con el mismo Tesseract de la app; lo leído queda en
`tests/horarios-sinteticos/<u>.json` y lo revisa `tests/horario-generico.test.js`.

**Falta**: un pantallazo de cada portal «supuesto», con datos inventados o
tapados. Con uno, se arma su pantalla sintética parecida y se agrega al test.
