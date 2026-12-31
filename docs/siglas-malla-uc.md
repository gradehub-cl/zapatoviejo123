# Siglas de los ramos en las mallas UC

Las mallas UC publicadas traen nombres, no siglas. «Planifica tu carrera» necesita
la sigla para saber qué pide cada ramo y en qué semestre se dicta. Buscarla solo
por nombre fallaba de dos maneras: daba una sigla que ya no se dicta
(Obligaciones: DEC244, hoy DER003C) o la de otra escuela (Cálculo I de Agronomía
es MAT1100, no MAT1610).

`src/plan-carrera/siglas-uc.js` guarda solo las diferencias, por malla. La
evidencia de cada fila está en [siglas-malla-uc.tsv](siglas-malla-uc.tsv).

## De dónde salen (31-12-2026)

Son una deducción nuestra, no una lista oficial. Se compararon todas las siglas con
el mismo nombre en la oferta 2026-2 y 2027-1 y en `catalogo_uc_requisitos`, y se
eligió la que tiene mejor evidencia:

| Evidencia en el TSV | Qué significa |
|---|---|
| `equivale a X` | el catálogo la da por equivalente a la sigla anterior |
| `pide …` / `la piden …` | sus requisitos conectan con otros ramos de la misma malla |
| `restricción` | el catálogo la reserva a esa carrera |
| `escuela` | es de la escuela que dicta el resto de la malla y no hay otra igual |
| `villa` | es la versión del Campus Villarrica |
| `otra paridad` | hoy se dicta en el otro semestre del año |
| `revisión manual` | se eligió leyendo los requisitos de las candidatas |

Con solo `escuela` la evidencia es la más débil: si alguien de la carrera dice que
es otra, manda la persona. Sin sigla (`null`) quedan los ramos cuyo nombre lleva a
un curso ajeno y cuya sigla propia no consta.

## Límites

- No están revisadas Ingeniería, Medicina ni las siglas que comparten College e
  Ingeniería: esas ya tenían tabla propia.
- Un ramo sin oferta puede ser de un plan nuevo que aún no llega a ese semestre:
  se conserva su sigla.
- La tabla no cambia la sigla de ningún ramo guardado. Lo aprobado con la sigla de
  antes sigue contando.
- La lectura de requisitos de noviembre usó la oferta 2026-2 y dejaba fuera lo que
  solo se dicta en primer semestre. `supabase/catalogo_uc_requisitos_2027_1.sql`
  agrega 512 siglas leídas el 31-12-2026. Quedan 19 que el catálogo no respondió.
