# Bloques horarios de cada universidad

Tabla única en `src/data/horarios.js` (`BLOQUES_HORARIO`,
`BLOQUES_HORARIO_POR_TENANT`); se lee con `bloquesHorarioDe(tenant, carrera)`, de
`src/app/horario-clases.js`. Revisada el 2026-12-16. Solo entra lo que tiene fuente; lo dudoso lleva `porConfirmar`.
`MODULOS_HORARIO_POR_TENANT` sigue solo con la UC: prende el lector de fotos UC.

| Tabla | Bloques | Almuerzo | Fuente | Estado |
|---|---|---|---|---|
| `uc` | 9 de 70 min, 08:20–21:20 | 13:30–14:50 | [Registros Académicos UC, desde 2023-2](https://registrosacademicos.uc.cl/wp-content/uploads/2023/05/Estructura-de-modulacion-horaria-desde-2023-22.pdf) | Oficial |
| `uchile-fen` | 8 de 80 min, 08:00–19:50 | — | [Course Catalog FEN 2026](https://nexointernacional.fen.uchile.cl/wp-content/uploads/2026/05/Course-Catalog-Summary-1.pdf), Docencia Web | Oficial |
| `uchile` | 7 de 90 min, 08:30–21:15 | 13:30–14:30 | Catálogo U-Campus 2026 Otoño ([FCFM](https://ucampus.uchile.cl/m/fcfm_catalogo/?semestre=20261&depto=5), Ciencias, FACSO, FAU, Bachillerato, Filosofía) | Visto en el catálogo |
| `udd` | 9 de 70 min, 08:30–20:20 | — | [Ingeniería UDD 2026](https://ingenieria.udd.cl/files/2026/01/horarios-alumnos-nuevos-scl-2026.pdf), Concepción y Derecho iguales | Oficial |
| `uandes` | 13 de 50 min a la media, 08:30–21:20 | — | [Manual UAndes 2026](https://www.uandes.cl/wp-content/uploads/2026/02/%E2%AD%90-Manual-Insercion-Academica-Universitaria.pdf) («módulos de 50 minutos»); horas de datos de Banner publicados por estudiantes | Por confirmar con miUANDES |
| `udp` | 10 de 80 min, 08:30–23:00 | — | [Guía del Estudiante UDP 2026](https://estudiantes.udp.cl/cms/wp-content/uploads/2026/03/GUIA-DEL-ESTUDIANTE-UDP-2026.pdf.pdf), p. 59 | Oficial |
| `usach` | 9 de 80 min, 08:15–22:45 | 12:45–13:45 | [Resolución 6414/2022](https://www.transparenciaactiva.usach.cl/sites/default/files/paginas/6414-2022.pdf); Derecho y Periodismo 2024 iguales | Oficial |
| `usm` | 8 dobles («1-2»…) de 70 min, 08:15–20:05 | 13:40–14:40 | [PINVU 2026, usm.cl](https://usm.cl/pinvu/) (1-2 a 11-12 con hora) | 13-14 y 15-16 por confirmar |
| `ucsc` | 15 de 50 min, 08:10–23:00 | módulo libre por carrera | [Reglas de programación 2026-2](https://direcciones.ucsc.cl/content/uploads/sites/11/2026/05/05_Reglas_de_programacion_docencia_2026-2.pdf) | Oficial |
| `pucv` | 10 de 70 min, 08:50–22:50 | 14:00–15:00 | [Nota de prensa 4-12-2026](https://g5noticias.cl/2026/12/04/pucv-establece-nueva-distribucion-horaria-para-primer-semestre-de-2027-ante-arreglos-en-avenida-espana/) (reglas, sin tabla; las horas cuadran justo) | Por confirmar; solo 2027-1 |

Revisada otra vez el 2026-12-19 (UDP, USACH, USM, UCSC y PUCV).

Sin tabla todavía (el armador usa horas de 08:00 a 22:00):

- **UNAB**: el manual de toma de ramos 2026 y la página de horarios no dan
  módulos; cada clase trae su «desde y hasta» en la intranet.
- **UdeC**: la agenda 2026 solo dice que una hora docente es de 45 minutos y
  que no hay clases el miércoles de 12 a 15.
- **UCN, UACh, USS, Duoc y el resto**: sin tabla pública encontrada.

- **UAI**: solo está la de 2022 ([instructivo](https://alumno.uai.cl/assets/uploads/2022/01/instructivo_funcionamiento_pregrado_2022.pdf):
  08:30–09:40, 10:00–11:10, 11:30–12:40, 13:00/14:00, 15:30, 17:00, 18:30,
  20:00). En 2023 ya era otra (recreos 11:25 y 12:55, módulo de las 14:30).
- **UChile, otras facultades**: Derecho usa 70 min (vistos 16:25–17:35 y
  17:45–18:55); Agronomía y Forestal parten 09:00 con bloques de 90 min;
  Veterinaria usa 110 min. Medicina, Odontología, Química, Gobierno,
  Comunicación y Artes sin muestra.

Para sumar una U: agrega su tabla con fuente, apúntala en
`BLOQUES_HORARIO_POR_TENANT` y corre `tests/bloques-horarios.test.js`.
