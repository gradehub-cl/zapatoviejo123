# Reglas académicas pendientes de modelar

> Revisado contra el código el 2026-12-22. Verifica el preset antes de tratar un
> estado como actual. [Índice](../contexto.md).

### Las reglas que el motor todavía no calcula

La lista viva es el campo `noCalcula` de cada preset (`src/data/*-pautas.js`), en
todas las universidades. Lo que el promedio nunca va a incluir va en
`reglasDelCurso`; la diferencia está explicada al inicio de
`src/data/fen-pautas.js`. Acá quedan solo los casos FEN que necesitan contexto.

`drop_lowest` fue la primera de `noCalcula` que pasó a calcularse (en la FEN la
nota la borra cada estudiante: `descarte_manual`). La segunda
fueron las **inasistencias justificadas**: `ausenciasJustificadas` se declara en
el preset solo si el programa dice a qué evaluación pasa el porcentaje (Micro fue
el primero; hoy también hay varios de la UC y la UAI), `presetRamo()`
la resuelve a ids y el estudiante marca la
inasistencia en la ficha. Está hecha: no la vuelvas a proponer.

Quedan, en orden de dificultad:

| Regla | Qué falta |
|---|---|
| Eximición del examen con Casos ≥ 5,5 (Gestión de Personas) | Falta el dato: “Casos y ensayos” está agrupado y el programa no dice cuántos casos son. Sin poder contar cuántos quedaron bajo 4,0 no se puede decidir la eximición; requiere rediseño del preset FEN con Martín, no un `if` por ramo. |
| Examen de Segunda Fecha (Métodos) | El programa da quién puede rendirlo (examen bajo 3,0 y promedio ≥ 3,95; en Métodos I también una inasistencia justificada), pero no dice con qué nota queda el ramo al aprobarlo. Falta una nota fija o fórmula oficial; no se puede reutilizar el recuperativo de Micro sin inventarla. Mientras tanto la ficha avisa que existe (`segundaFecha` en el preset), sin calcularla. |
| ±10 décimas por evaluación entre compañeros | El dato no existe en la app |
| Busuu reprobatorio (Inglés IV) | El programa dice que reprueba pero no fija la nota mínima, así que no hay umbral que declarar |

Y una que **no es calculable y no lo va a ser**: el 75% de asistencia a los
controles sorpresa de Contabilidad. El programa dice "entre 4 y 6 controles", así
que no existe el denominador. Esa se queda declarada para siempre.
