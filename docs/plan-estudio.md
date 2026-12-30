# «Tu plan de estudio»: repartir las horas de la semana

La Agenda reparte las horas que la persona quiere estudiar entre las evaluaciones
de las próximas cuatro semanas y muestra los siete días que vienen (2026-12-22).
Fuente: `src/render-agenda/plan-estudio.js`. Pruebas: `tests/plan-estudio.test.js`.

## Qué decide el reparto

`valor = impacto × aprobar × dificultad`

- **Impacto:** cuántos puntos de la nota final mueve la evaluación. Se calcula con
  el motor (un punto más y uno menos, y lo demás pendiente según cómo va), así
  que respeta mínimos, descartes y casillas.
- **Aprobar:** el `factorAprobar` de «Recomendado», desde 0,5. Un ramo que ya no
  se puede aprobar usa 0,25, igual que la Agenda.
- **Dificultad:** entre 0,8 y 1,4. Sale del promedio de esa evaluación en
  semestres anteriores (`ramo_pronostico`) o, si no hay, del promedio final del
  ramo (`ramos_dificultad_breve`). Sin datos vale 1.

Cada hora va a la evaluación con mayor `valor / (horas ya puestas + 2)`, si cabe
antes de su prueba. El test lo compara con todas las combinaciones posibles.
Si sobran horas, baja el ritmo en vez de terminar todo la primera semana.

La nota necesaria es la de `notaNecesaria` y se muestra con `nfNecesaria`.

## Supuestos sin medir

Los eligió Claude y hay que revisarlos con uso real:

- 10 horas por semana de partida; la persona elige entre 2 y 40.
- Se estudia entre 9:00 y 21:00, sin 13:00 a 14:00.
- Tope de una hora por cada 2 puntos de valor, máximo 16 por evaluación.
- El `+2`, los límites de la dificultad y dos horas por ramo al día.

No promete una nota: no hay datos que relacionen horas con resultados.

## Qué se guarda

Solo en el dispositivo, en `gradehub_plan_estudio` y por cuenta: horas, días y lo
marcado como estudiado. No entra a `gradehub_v1`, no se sincroniza ni sale del
teléfono. El plan no se guarda: se calcula cada vez.
