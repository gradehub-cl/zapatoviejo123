# Ruta crítica de la carrera

«Si repruebo o boto este ramo, ¿cuánto me atraso y qué se mueve?». Vive en
`src/plan-carrera/ruta.js`, sobre el motor de «Planifica tu carrera» (`motor.js`).

## Cómo se calcula

No hay una fórmula de grafos aparte. Cada respuesta **rearma el plan completo**
con el ramo reprobado y compara en qué semestre termina. Así cuentan a la vez:

- prerrequisitos, correquisitos y requisitos de créditos aprobados («Creditos >= 200»);
- la carga máxima por semestre y los semestres en pausa;
- los ramos que se dictan un solo semestre del año;
- los que ocupan varios semestres seguidos (internados que la malla repite, o los
  que la persona marca como anuales).

| Pregunta | Función |
|---|---|
| ¿Cuánto atrasa reprobar lo que curso ahora? (uno o varios) | `rutaSiFallan` |
| ¿Y un ramo que viene, si falla cuando le toque? | `rutaSiFallaEn` |
| ¿Hasta cuándo lo puedo dejar sin atrasarme? | `rutaPuedeEsperar` |
| ¿Qué ramos se mueven? (moviendo lo menos posible) | `rutaMoverPoco` |
| ¿Cuál es la cadena que marca el final? | `planCriticos`, `rutaCadena` |

Reprobar y botar dan lo mismo: el ramo vuelve el semestre siguiente, o cuando se
dicte. No se modelan las causales de eliminación ni los cursos de verano.

## Qué se hace con lo que no se sabe

La UC (catálogo), la UDD (programas) y parte de la U. de Chile (mallas
interactivas, decretos y programas; ver `mallas-uchile.md`) publican
prerrequisitos por ramo, y no de todos. Un cero inventado sería peor que no decir nada, así que:

- **No consta qué pide un ramo.** Se calcula con lo que consta y con los peores
  casos (`rutaPeores`): que los ramos sin fuente pidan todo lo que la malla pone
  antes, que uno por semestre forme una seguidilla desde ese ramo, y que uno
  solo lo pida directo, aunque se salte semestres. Si dan
  distinto se muestra un rango. La persona puede decir quién lo pide
  (`S.planCarrera.piden`) y el rango se cierra.
- **Un cero que no consta.** No se prueban todas las combinaciones, así que hay un
  tope que sí es cierto (`rutaMaximo`). Si no se alcanza, `seguro` es falso y se
  dice «Sin atraso a la vista» y «con lo que sabemos», nunca que no te atrasa.
- **El catálogo UC exime a algunos programas** (relación «o» con un programa). El
  mínimo se calcula sin ese prerrequisito.
- **No consta en qué semestre se dicta.** Se supone que siempre, y aparte se dice
  cuánto sería si fuera una vez al año (`unaVez`).
- **Electivos sin sumar.** La malla no los nombra: ocupan espacio que el plan no
  ve. Se avisa, no se inventan. Para los requisitos de créditos se supone que van
  al día.

El catálogo UC se leyó con las siglas que se dictan en 2027-1: 729 siglas de las
mallas, sobre todo de segundo semestre, no tienen fila y cuentan como «no consta».
Se leen con `node bin/catalogo-uc-requisitos.js --siglas …` (24-12-2026).

## Cómo se verificó

- `tests/plan-carrera-ruta.test.js` compara cada pregunta con un segundo cálculo
  escrito aparte, que prueba todas las combinaciones, en 260 carreras al azar. El
  rango se compara con todas las dependencias posibles entre ramos sin dato, en
  otras 1.300: puede quedar corto en muy pocas, pero nunca dándose por seguro.
- Fuera de la suite (24-12-2026), estudiantes sintéticos sobre mallas reales de
  UC, UDD, UAndes, UAI y FEN contra un solver de restricciones (OR-Tools CP-SAT)
  que relee las reglas desde cero.

## Aviso en la ficha

`src/render-main/ruta-ramo.js` mira si el ramo va reprobando con 20% evaluado o
más; recién ahí baja `plan-carrera.js` y llama a `planAvisoFicha` (`aviso.js`),
que habla solo si `planComoVa` da «mal». Dice cuánto mueve el final, que no lo
mueve, o que falta saber quién lo pide. Sin red o sin malla no aparece.
