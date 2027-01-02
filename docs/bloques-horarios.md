# Bloques horarios de cada universidad

Tabla única en `src/data/horarios.js` (`BLOQUES_HORARIO`,
`BLOQUES_HORARIO_POR_TENANT`); se lee con `bloquesHorarioDe(tenant, carrera)`, de
`src/app/horario-clases.js`. Revisada el 2026-12-16. Solo entra lo que tiene fuente; lo dudoso lleva `porConfirmar`.
`MODULOS_HORARIO_POR_TENANT` sigue solo con la UC: prende el lector de fotos UC.

| Tabla | Bloques | Almuerzo | Fuente | Estado |
|---|---|---|---|---|
| `uc` | 9 de 70 min, 08:20–21:20 | 13:30–14:50 | [Registros Académicos UC, desde 2023-2](https://registrosacademicos.uc.cl/wp-content/uploads/2023/05/Estructura-de-modulacion-horaria-desde-2023-22.pdf) | Oficial |
| `uchile-fen` | 10 de 70 min, 08:00–21:40 (desde 2027-1; antes 8 de 80) | — | [Mi Hurario](https://mihurario.fen.uchile.cl/), Secretaría de Estudios FEN, visto el 2027-01-02 | Oficial |
| `uchile` | 7 de 90 min, 08:30–21:15 | 13:30–14:30 | Catálogo U-Campus 2026 Otoño ([FCFM](https://ucampus.uchile.cl/m/fcfm_catalogo/?semestre=20261&depto=5), Ciencias, FACSO, FAU, Bachillerato, Filosofía) | Visto en el catálogo |
| `udd` | 9 de 70 min, 08:30–20:20 | — | [Ingeniería UDD 2026](https://ingenieria.udd.cl/files/2026/01/horarios-alumnos-nuevos-scl-2026.pdf), Concepción y Derecho iguales | Oficial |
| `uandes` | 13 de 50 min a la media, 08:30–21:20 | — | [Manual UAndes 2026](https://www.uandes.cl/wp-content/uploads/2026/02/%E2%AD%90-Manual-Insercion-Academica-Universitaria.pdf) («módulos de 50 minutos»); horas de datos de Banner publicados por estudiantes | Por confirmar con miUANDES |
| `udp` | 10 de 80 min, 08:30–23:00 | — | [Guía del Estudiante UDP 2026](https://estudiantes.udp.cl/cms/wp-content/uploads/2026/03/GUIA-DEL-ESTUDIANTE-UDP-2026.pdf.pdf), p. 59 | Oficial |
| `usach` | 9 de 80 min, 08:15–22:45 | 12:45–13:45 | [Resolución 6414/2022](https://www.transparenciaactiva.usach.cl/sites/default/files/paginas/6414-2022.pdf); Derecho y Periodismo 2024 iguales | Oficial |
| `usm` | 8 dobles («1-2»…) de 70 min, 08:15–20:05 | 13:40–14:40 | [PINVU 2026, usm.cl](https://usm.cl/pinvu/) (1-2 a 11-12 con hora) | 13-14 y 15-16 por confirmar |
| `ucsc` | 15 de 50 min, 08:10–23:00 | módulo libre por carrera | [Reglas de programación 2026-2](https://direcciones.ucsc.cl/content/uploads/sites/11/2026/05/05_Reglas_de_programacion_docencia_2026-2.pdf) | Oficial |
| `pucv` | 10 de 70 min, 08:50–22:50 | 14:00–15:00 | [Nota de prensa 4-12-2026](https://g5noticias.cl/2026/12/04/pucv-establece-nueva-distribucion-horaria-para-primer-semestre-de-2027-ante-arreglos-en-avenida-espana/) (reglas, sin tabla; las horas cuadran justo) | Por confirmar; solo 2027-1 |
| `udec` | 13 de 45 min a los 15 de cada hora, 08:15–21:00 | — | [Derecho 1-2026](https://jur.udec.cl/sites/default/files/(13.03.2026)%20Horario%20de%20clases%201-2026.pdf) (1 a 11), [Enfermería](https://docencia.udec.cl/contenido/uploads/2023/01/ENFERMERIA.pdf) y [Tecnología Médica](https://docencia.udec.cl/contenido/uploads/2023/01/TECNOLOGIA-MEDICA.pdf) (inicios del I al XIII) | Oficial |
| `uah` | 8 de 80 min, 08:30–20:20 | — | [Psicología 2025-2](https://psicologia.uahurtado.cl/wp-content/uploads/2025/07/Horario-2o-sem-2025-V.-L28.07.pdf), [FEN 2024-2](https://fen.uahurtado.cl/wp-content/uploads/2024/07/HORARIO-CPAD-II-SEMESTRE-2024.pdf) y Derecho 2026-2 iguales | Oficial |
| `ulagos` | 17, casi todos de 45 min, 08:30–23:45 | — | [Horario de salas, Osorno](https://horarios.ulagos.cl/Global/recurso.php?recurso=01027%3AF105&sede=1027) y [Puerto Montt](https://horarios.ulagos.cl/Global/recurso.php?recurso=02028%3AS333&sede=2028) | Oficial |
| `ucm` | 12 de 60 min, 08:30–22:20 | — | [Electrónica 2026](https://www.eice.ucm.cl/wp-content/uploads/2025/12/5.pdf) e [Informática 2025](https://www.eici.ucm.cl/wp-content/uploads/Horario-ICI-Otono-2025-1.pdf) iguales | Por confirmar en otras carreras |
| `ufro` | 10 de 60 min, 08:30–21:20 | 13:00–14:30 | [Electivos 2024-2](https://extranet.ufro.cl/infoinscripcion/horarios/efg20242.pdf) e [inglés 2025-2](https://inscripcion2.ufro.cl/horarios/codi20252.pdf) iguales | Visto en los horarios |
| `uautonoma` | 7 de 80 min, 08:00–18:20, y 4 de 40 min, 19:05–22:00 | — | Horarios del tercer trimestre 2026 de [Talca](https://www.uautonoma.cl/content/uploads/2026/09/HORARIOS-202633-TA.pdf), [Temuco](https://www.uautonoma.cl/content/uploads/2026/09/HORARIOS-202633-TE.pdf) y [Providencia](https://www.uautonoma.cl/content/uploads/2026/09/HORARIOS-202633-PR.pdf) | Por confirmar en el semestre diurno |
| `uv-informatica` | 6 de 90 min, 08:30–19:30 | 13:30–14:30 | [Informática UV 2026](https://informatica.uv.cl/images/contenido/pregrado/mallas_actuales/2026/Horario-Malla-5125_2026_1-Plan-Comun.pdf) | Oficial, solo sus dos carreras |
| `peunfv` (Perú) | 16 de 50 min seguidos, 08:00–21:20 | — | [Ingeniería Civil 2026-2](https://web.unfv.edu.pe/facultades/fic/images/escuela/2026/HORARIO_2026-2_Plan_de_Estudios2019.pdf), Psicología igual | Por confirmar en otras carreras |
| `peunac` (Perú) | 17 de 50 min seguidos, 08:00–22:10 | — | [Ingeniería Mecánica, agosto 2026](https://unac.edu.pe/images/2026/11_MEC_Programacion%20Horaria-22-08-2026%2019_51_25.pdf) | Por confirmar en otras carreras |
| `peusmp-fia` (Perú) | 19 de 45 min seguidos, 08:00–22:15 | — | [Ingeniería y Arquitectura 2026](https://fia.usmp.edu.pe/wp-content/uploads/2026/01/arquitectura-1.pdf) | Solo esa facultad, por confirmar |

Las tres de Perú viven en `src/peru/peru.js`, que se baja solo con una cuenta peruana.

Revisada otra vez el 2026-12-19 (UDP, USACH, USM, UCSC y PUCV).
Y el 2027-01-02 (UdeC, UAH, ULagos, UCM, Informática UV, UFRO y U. Autónoma).

Sin tabla todavía (el armador usa horas de 08:00 a 22:00):

- **UNAB**: el manual de toma de ramos 2026 y la página de horarios no dan
  módulos; cada clase trae su «desde y hasta» en la intranet.
- **UTalca**: su reglamento dice que el bloque es de una hora cronológica, sin
  tabla de horas.
- **UOH**: la publica solo como imagen ([Horario 2026](https://www.uoh.cl/horario-2026/)).
- **UCN, UACh, USS, Duoc, INACAP, UTEM, UBB y el resto**: sin tabla pública encontrada.

- **UAI**: solo está la de 2022 ([instructivo](https://alumno.uai.cl/assets/uploads/2022/01/instructivo_funcionamiento_pregrado_2022.pdf):
  08:30–09:40, 10:00–11:10, 11:30–12:40, 13:00/14:00, 15:30, 17:00, 18:30,
  20:00). En 2023 ya era otra (recreos 11:25 y 12:55, módulo de las 14:30).
- **UChile, otras facultades**: Derecho usa 70 min (vistos 16:25–17:35 y
  17:45–18:55); Agronomía y Forestal parten 09:00 con bloques de 90 min;
  Veterinaria usa 110 min. Medicina, Odontología, Química, Gobierno,
  Comunicación y Artes sin muestra.

Para sumar una U: agrega su tabla con fuente, apúntala en
`BLOQUES_HORARIO_POR_TENANT` y corre `tests/bloques-horarios.test.js`.
