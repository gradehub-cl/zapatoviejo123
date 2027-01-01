# Opiniones de ramos: operación y privacidad

Esta función no guarda notas académicas ni altera el promedio, la pauta o
`gradehub_v1`. Sus respuestas cerradas viven en una tabla separada de Supabase.
Va en la web y en la app (Lucas, 2026-11-15).

## Qué se pregunta y qué se muestra (Lucas, 2026-11-15 y 2026-11-18)

Una opinión es de lo que la persona cursó: ramo, sección y semestre. La sección
dice quién lo dictó. Se califica con al menos la mitad del ramo evaluada, o
al cerrarlo. Son
tres preguntas, más etiquetas opcionales:

- qué tan fácil es sacarse buena nota (1 a 5);
- si se tomaba asistencia (sí, no o no sé: es un hecho, no una estrella);
- si lo recomendaría (sí, más o menos o no). En un ramo coordinado de la propia
  malla no se pregunta: hay que tomarlo igual.

Las horas a la semana fuera de clases dejaron de preguntarse el 2026-11-18. Las
ya guardadas (`carga`) se conservan y siguen en el resumen. Si el servidor no
responde `version: 2`, el cliente usa el formulario anterior, que sí las pide.

La calificación del profe (estrellas de «¿Cómo era como profe?», general, no «cómo enseña») sigue en `profesor_calificaciones`. No se pregunta
aparte la exigencia de las pruebas: casi repite la facilidad y alarga el
formulario.

Todo se guarda igual. **La regla se aplica al mostrar**, según
`coordinacionRamo` (la coordinación puede cambiar de un semestre a otro):

- **Coordinado** (Cálculo I): las pruebas son las mismas en todas las
  secciones, así que el ramo entero va en anillos (facilidad con su palabra,
  recomendación y asistencia), las horas que haya en una barra repartida con el tramo
  más común destacado, y del profesor solo su calificación en estrellas, en barras paralelas.
- **No coordinado o sin dato** (Principios Ecológicos): «Depende de con quién
  lo tomes». Cada dato compara a los profesores en barras paralelas sobre la
  misma escala. **Nunca un promedio que mezcle profesores.**

Cada cifra en su escala, según [reglas-y-entrega](guia/reglas-y-entrega.md):
anillo para una escala o una parte de un total, barras para comparar. La
recomendación va en porcentaje («60%») y no «6 de 10», que con una sola opinión
se leía como diez personas; cada tarjeta dice de cuántas notas finales y
opiniones salen sus cifras.

## Carta al que viene

Quien terminó un ramo le deja hasta 400 caracteres a quien lo tome después. Se
ofrece al terminar de opinar de un ramo archivado y queda en su nota final, en
«Tus semestres». Llega con «Tienes una carta» en Inicio y un sobre en la ficha;
leída, queda en una línea. A quien ya tomó ramos se le pide con una tarjeta en
Inicio (`ramo_cartas_pedir`): solo ramos con gente suficiente, y «Ahora no» la calla
por el semestre. Todo cuelga de `supabase/ramo_cartas.sql`, que va
después de `ramo_dificultad.sql`, `opiniones_verano.sql` y `administradores.sql`:
**sin ese archivo no se ve nada**. En un ramo no coordinado la carta guarda el
profe y solo le llega a quien lo toma con la misma persona (lo que informó, el
nombre público de su sección o el catálogo UC); el nombre no se muestra. Fuentes: `src/render-main/carta-ramo.js` (qué
llegó y dónde se anuncia), `src/hojas/carta-ramo.js` (sobre, carta y editor) y
`src/profesor/admin-cartas.js` (mirar y quitar en Hoy).

La carta que pasa el filtro de palabras (`ramo_carta_motivo`) se aprueba sola.
Espera a una persona si toca un tema delicado (`ramo_carta_delicada`), si la
reportaron o si el equipo ya la había quitado. Pruebas:
`tests/ramo-cartas-sql.test.js` y `tests/carta-ramo.test.js`.

## SQL manual

El orden es: `profesores.sql`, `ramo_calificaciones.sql`,
`calificaciones_etiquetas.sql`, `calificaciones_otro_40.sql`, `profesor_buscar.sql`,
`ramo_calificaciones_externas.sql`, `universidades_chile.sql`,
`opiniones_todas_universidades.sql`, `profesor_etiquetas_publicas.sql`,
`opiniones_verano.sql` (TAV y verano, «2027-v»; también pide `ramo_dificultad.sql`) y
`opiniones_profe_archivado.sql` (el profe de un ramo recién archivado; pide
`denuncias_bloqueos.sql`), todos en `supabase/`. Con `opiniones_todas_universidades.sql` aplicado, `ramo_calificaciones.sql`,
`calificaciones_etiquetas.sql` y `ramo_calificaciones_externas.sql` **se detienen
sin cambiar nada**: devolverían los pisos y las funciones viejas. Un cambio nuevo
va en un archivo nuevo. `profesores.sql` y `profesor_buscar.sql` no tienen ese
freno: si los reaplicas, reaplica después los que siguen.
Cómo se aplica: [desplegar](guia/desplegar.md#el-sql-de-supabase). Qué hay hoy en
producción no se deduce de este documento.

Sin ese SQL, o sin red, agregar ramos funciona igual; la hoja de opiniones
indica que no pudo cargar. No se guardan respuestas provisionalmente en la
cuenta ni se intenta migrar sus notas.

La tabla tiene RLS y no permite acceso directo desde `anon` o `authenticated`.
Las RPC autorizadas requieren sesión (`ramo_opinar` guarda el formulario actual y
`ramo_calificar`, el anterior). Solo el autor accede a su propia
respuesta; el resto recibe agregados. Eliminar `auth.users` elimina sus
opiniones por FK `ON DELETE CASCADE`.

## Cuentas existentes

- Para escribir, el ramo y la sección deben estar en `user_ramos` del autor.
  Se rechazan cuentas de profesor, también en el servidor.
- Se puede editar o borrar una respuesta por ramo y período mientras ese
  contexto siga sincronizado. No se crean opiniones a partir de las notas.
- El historial sirve cuando ya guarda sección y universidad verificable en
  `origen.tenant` o `cierre.tenant`. Entradas antiguas sin esos datos quedan
  fuera; no se les inventan campos ni se atribuye la universidad actual.
- El aviso de la ficha exige al menos 50% evaluado o un ramo cerrado. Se marca
  al mostrarse, por cuenta, ramo y período, en una clave local separada:
  `gh_ramo_calificar_v1:…`. Esa preferencia no se sincroniza entre dispositivos.
- Calificar al profesor abre un paso opcional después de guardar sus estrellas.
  Archivar ofrece los ramos cerrados que aún no tienen respuesta. Ninguno de
  esos pasos modifica el guardado de notas o el archivo del semestre.

## Qué se publica

`ramo_piso_publicacion()` fija el piso: **una opinión** desde el 2026-12-16
(antes 5 y luego 2; lo decidió Lucas sabiendo que con una se ve la respuesta de
una persona). El cliente lo repite en `PISO_OPINIONES_RAMO`. Las notas finales de
`ramo_dificultad` tienen su propio piso, `ramo_finales_piso()`: tres cuentas. Para no contar varias
veces a quien repite el ramo, el resumen usa su respuesta del **semestre más
reciente**, no la última edición de un semestre antiguo. Esta elección no
borra sus otras respuestas privadas.

Cuentan también las opiniones externas de `ramo_calificaciones_externas` (grupo
público de Facebook, sin nombres de quien opinó). En los promedios de facilidad y
recomendación una externa pesa la mitad que una de la app, y las antiguas pesan
menos; los conteos son reales.

Una etiqueta de la lista sale desde el mismo piso; una escrita a mano requiere
tres cuentas. Las cifras van en el acento, sin semáforo:
son opiniones, no notas ni reglas del programa. La asistencia se muestra como
lo que dicen los estudiantes, contando solo a quienes la recuerdan.

Los docentes se atribuyen mediante los aportes y el consenso existente de
sección/período. Un aporte propio que contradice el consenso no se atribuye al
docente ganador. Los nombres se presentan como docentes informados en distintos
semestres, sin prometer que dictan el siguiente.

Las estrellas de cada profe en el resumen usan el mismo piso;
`profesor_calificacion_estado` conserva el suyo de tres. El bloque de cada profe (facilidad, horas,
asistencia y recomendación) requiere el piso de opiniones de ramo; debajo no se publica siquiera el tamaño del
subgrupo. Si el ramo completo no alcanza su piso, no se muestra ningún desglose.

Un nombre de `profesor_ocultos` nunca aparece. Sus opiniones solo contribuyen
al total si el piso se cumple sin contar a ese docente. Se comprueba también a los
autores sin aporte propio que puedan asociarse por el consenso de su sección.
La receta de supresión al final del SQL debe ejecutarse **antes de borrar
`profesor_aportes`**, y luego seguir la receta existente de `profesores.sql`.

## Etiquetas

Mucha lectura; Controles semanales; Trabajo en grupo; Buen material;
Muy interesante; Exigente pero justo; Proyectos y presentaciones;
Retroalimentación útil. La asistencia dejó de ser etiqueta.

«Otro» permite escribir una propia, de 3 a 40 caracteres, hasta tres etiquetas en
total. Pasa por el filtro `profesor_texto_permitido` y solo se publica desde tres
cuentas; nadie la revisa a mano. Las que se ofrecen se ordenan por las más
elegidas en ese ramo (`ramo_etiquetas_sugeridas`).

Siguen pendientes: filtros y orden por facilidad y recomendación, y comentarios
escritos con moderación.

## Validación

`tests/ramo-calificaciones-sql.test.js` aplica el SQL en PGlite, lo reaplica y
comprueba piso, permisos, propiedad, historial, docentes ocultos, edición,
borrado y cascada. `tests/ramo-calificaciones-cliente.test.js` comprueba
etiquetas, aviso local, contexto, estado académico intacto y catálogo sin RPC.
`tests/calificaciones-etiquetas-sql.test.js` y
`tests/ramo-calificaciones-externas-sql.test.js` cubren el formulario actual y las
opiniones externas.

Las capturas del rediseño (2026-11-15) están en la PR, con datos sintéticos.
No se consultaron cuentas reales.

Se siguen las HIG de [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets),
[Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)
y [Charts](https://developer.apple.com/design/human-interface-guidelines/charts):
una hoja a la vez, una acción principal, opciones excluyentes de 44 pt,
comparaciones en barras paralelas con valores también en texto, y anillos con
`aria-label`.
Se revisaron foco, movimiento reducido, lectura al 200% y contraste de texto
de al menos 4,5:1 en claro y oscuro.
