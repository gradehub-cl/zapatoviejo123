# Programas UC recibidos en noviembre de 2026

Se cotejaron las secciones de evaluación de los seis PDF entregados por Lucas.
Los documentos originales quedan en la carpeta de recepción. Los programas
anteriores siguen registrados en [el inventario histórico](programas-uc-2026.json).

| Sigla | Fuente | Pauta y alcance |
| --- | --- | --- |
| MAT1630 | `prospecto-mat1630-2025-1.pdf`, pp. 1–2 | Cálculo III. Tres interrogaciones de 20%, laboratorio 10% y examen 30%. El encabezado dice 2024-1 y el nombre del archivo 2025-1. Se ofrecen los pesos sin asignar período ni fechas. |
| MAT1640 | `Contenidos-Normativas-MAT1640.pdf`, pp. 1–2 | Ecuaciones Diferenciales. Tres interrogaciones de 20%, laboratorio 10% y examen 30%. El calendario va de abril a julio y el recuperativo al comienzo del segundo semestre de 2026. Las fechas de 2026-1 quedan como antecedente histórico. |
| FIS1523 | `Reglas_FIS1523_2do_sem_2026.pdf`, pp. 3–5 | Termodinámica 2026-2. La cátedra tiene dos interrogaciones de 30% y examen 40%. La fecha del examen, 11 de diciembre, está por confirmar y queda fuera de Agenda. |
| FIS1533 | `Programa FIS1533 - 2026.2.pdf`, pp. 4–5 | Electricidad y Magnetismo 2026-2. La cátedra tiene dos interrogaciones de 30% y examen 40%. El programa actual no enumera controles. Los controles y las notas de una pauta anterior se conservan mientras la persona no elija actualizar. |
| ICS1513 | `ICS1513 - 02 - 2026 - Programa sección 2.pdf`, pp. 1 y 4–5 | Introducción a la Economía 2026-2, sección 2. Interrogaciones 20% cada una, examen 30%, controles 15% y proyecto 15%. Se descarta el peor de cinco controles y un examen bajo 3,0 topa la final en 3,9. La definición queda en `porSeccion`: desde el 2026-12-26 el ramo no es coordinado, así que se carga solo a la sección 2 y a las demás se les ofrece. |
| EYP1113 | `EYP1113.pdf`, p. 1 | Probabilidad y Estadística. Cuatro interrogaciones 80% y dos talleres de R 20%. El PDF no declara período. Los redondeos intermedios impiden publicar una pauta calculable fiel con el motor actual. |

## Límites de las pautas

- **MAT1630 y MAT1640.** El documento da una sola nota global de laboratorio.
  No se conoce su cantidad de evaluaciones ni sus pesos internos. Las
  contingencias de inasistencias y examen recuperativo se resuelven con el
  curso. La pauta base conserva los pesos explícitos.
- **FIS1523 y FIS1533.** Ambos programas combinan cátedra 70% y laboratorio
  30% cuando ambas partes aprueban. Si una reprueba, la final es la menor.
  Los textos vuelven a incluir 4,0 en ambos lados de la desigualdad. Se
  conserva la resolución documentada de Lucas del 28 de octubre de 2026
  para ambos ramos: 4,0 cumple. Los PDF no detallan los pesos internos de
  FIS0152 ni FIS0153. El examen puede reemplazar una sola interrogación
  justificada, con consecuencias distintas para dos o más inasistencias.
- **ICS1513.** Las fechas de controles y el tope se registran solo en la
  sección 2. El programa no reparte el peso de las etapas del proyecto. Una
  inasistencia justificada puede transferir una sola interrogación al
  examen. El programa de 2025-1 (sección 4), que antes era el de todos, queda
  como referencia en `evalsReferencia`.
- **EYP1113.** Cada evaluación se redondea a una décima. Se promedian las
  interrogaciones y los talleres por separado, se redondea cada promedio
  a una décima y se pondera 80/20. Las dos bonificaciones tienen un máximo
  de 0,15 puntos cada una y se redondea su suma a una décima. La del
  laboratorio es 0,15 multiplicado por la proporción de actividades bien
  resueltas. Las actividades de clase dependen de la sección. La final se
  limita a 7,0 y se aprueba desde 3,95. Sin bonificación, con interrogaciones
  sintéticas 3,8; 3,8; 3,9; 4,0 y talleres 4,2; 4,2, el programa da 3,96.
  Ponderar sin redondear los grupos da 3,94 y cambia la aprobación. Falta
  representar esos redondeos en el motor común antes de ofrecer la pauta.
  Desde el 2026-12-03 existe la compuerta `redondeo_parcial`
  (`src/engine/adaptador-ramo.js`), que redondea cada evaluación y la
  nota ponderada; no se ha comprobado con este programa.
