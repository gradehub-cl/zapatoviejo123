---
name: romper-pantallas
description: Buscar cómo se rompe una pantalla de GradeHub con datos difíciles pero creíbles (nombres eternos o de una letra, cero ramos, una nota, 33,33 %, letra grande, 320 px) y reportar cada falla con su arreglo. Úsala antes de entregar una pantalla nueva o cuando pidan casos borde.
---

# Romper pantallas

Adaptada de `break-ui` de [Emil Kowalski](https://github.com/emilkowalski/skills),
commit `82d613b` (MIT, ver `LICENSE`). Cambiamos el interruptor de datos dentro de
la app por nuestro banco, y el catálogo por casos de notas y ramos.

Los datos de prueba suelen estar elegidos, sin querer, para que se vea bien. Acá
se hace lo contrario, un campo a la vez.

## Reglas

1. **Creíble.** Nada de «aaaaaaaa». Cada valor es algo que alguien escribiría de
   verdad, o el máximo que deja el campo. Busca un nombre largo real en `src/data/`.
2. **Cambia el dato, no la pantalla.** Entra por la cuenta de prueba (`datos.js`),
   nunca editando el HTML.
3. **No solo texto largo.** Lo que se escapa es lo corto, lo vacío y el uno: «1
   ramos», la lista sin nada, el dato que falta.
4. **Reporta antes de arreglar**, salvo que te hayan pedido arreglar. Si hay más
   de una salida razonable, recomienda una.

## Pasos

1. Anota todo lo que la pantalla muestra: de dónde sale, su máximo (`maxlength`,
   `normalize`, límite en el SQL) y si puede faltar. Incluye contadores, fechas,
   estados y el largo de cada lista. Sin máximo en ninguna parte ya es un hallazgo.
2. Elige del catálogo lo que aplica y ponlo en la cuenta. Reparte las rarezas
   entre los primeros ramos, no todas en el mismo.
3. Corre `probar-pantallas`:

   ```bash
   S=.claude/skills/probar-pantallas/scripts/capturar.js
   node $S --salida /tmp/r1 --datos dificil --ancho 320 --solo '<pantalla>'
   node $S --salida /tmp/r2 --datos dificil --ancho 390 --letra 135 --tema oscuro --solo '<pantalla>'
   node $S --salida /tmp/r3 --datos dificil --ancho 1280 --solo '<pantalla>'
   ```

   Vacío, uno y muchos se prueban con `banco.js`:
   `D.cuenta({ ramos: [] })`, un solo ramo, veinte ramos.
4. **Mira las fotos.** Que no haya desborde no significa que se vea bien.

## Catálogo

| Qué | Prueba con |
|---|---|
| Nombre de ramo | 90 letras, «Q», el mismo nombre dos veces, «Filosofía: ¿para qué?» |
| Sigla y sala | `MED310B-2`; una sala de 60 letras; sin sigla |
| Persona | `María José Fernanda Larraín-Etcheberrigaray`, `Jo`, sin apellido, emoji primero, `O'Higgins` |
| Notas | 1,0 · 3,9 · 3,95 · 4,0 · 7,0 · sin nota · 0 a 100 en la USM |
| Pesos | 33,3333 tres veces; 0 %; una evaluación de 100 %; suman 95 % |
| Cantidades | 0, 1, 2 y 20 ramos; 15 controles en un grupo; 12 semestres en el historial |
| Nota necesaria | Ya aprobó; necesita más de 7,0; no queda nada por rendir |
| Fechas | Hoy, mañana, atrasada, sin fecha, dos el mismo día, 31 de diciembre |
| Momento | Vacaciones, primer día, semana de exámenes, semestre cerrado (`--reloj`) |
| Texto con símbolos | `<b>hola</b>`, `&amp;`, comillas, un salto de línea pegado |
| Estados | Cargando, sin señal, error, sin permiso, cuenta de profesor |
| Pantalla | 320 px, 1280 px, letra 135 %, oscuro |

## Qué se ve y qué suele ser

| Se ve | Causa | Arreglo |
|---|---|---|
| Un botón o la nota quedan fuera | El texto del medio no se achica | `min-width:0` en el texto y `flex-shrink:0` en el botón |
| Círculo ovalado | Se achica dentro de la fila | `flex-shrink:0` |
| Sigla o correo se pasa del borde | No tiene dónde cortar | `overflow-wrap:anywhere`, no `word-break:break-all` |
| Ícono perdido al lado de tres líneas | Centrado en una fila que crece | `align-items:flex-start` |
| Las cifras saltan al cambiar | Números de ancho distinto | `tabular-nums` |
| Letra cortada arriba o abajo | Alto fijo en px | `min-height` y medidas en `rem` |
| «1 ramos» | Plural fijo | Texto propio para uno |
| `NaN`, `undefined`, `3.9` | Falta un dato o el formato | Guarda para vacío; coma decimal |
| `<b>` o `&amp;` a la vista, o en negrita | Se escapó dos veces, o ninguna | `esc()` una vez, al pintar |

Al cortar texto: los nombres de ramo **se envuelven** cuando sirven para
reconocerlo; lo secundario se corta al final, si se puede leer completo en otra
parte. Notas, porcentajes y fechas no se cortan nunca.

## Cómo se entrega

1. **Qué se rompió**, lo peor primero: gravedad (roto, feo o frágil), pantalla,
   valor, qué pasa, arreglo con `archivo:línea`.
2. **Qué hay que decidir**, con tu recomendación.
3. **Qué aguantó.** Muestra que se probó de verdad.

Si el caso va a volver, déjalo en `datos.js`. Al arreglar, corre también los datos
normales: el arreglo no puede empeorar lo de todos los días.
