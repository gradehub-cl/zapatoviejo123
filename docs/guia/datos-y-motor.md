# Modelo de datos, motor y temas

> Detalle de [AGENTS.md](../../AGENTS.md). Léelo antes de tocar el modelo `S`, un ramo, compuertas, el motor por universidad, cuentas de profesor, el promedio general o los temas.

## Modelo de datos

```js
S = { ramos, userName, careerSemestre, generacion, verano, carrera, tenant,
      onboardingDone, tipoCuenta, historial, sortMode, modo, acento, fondo,
      periodoRamos,
      notaAprueba }      // opcional: con cuánto aprueba, solo si su U está `sin_confirmar`

ramo = {
  id, nombre, color,
  creditos,          // SCT — si TODOS los ramos lo tienen, el promedio se pondera
  seccion,           // entero 1–999 o null; opcional, se escribe en Editar ramo
  origen,            // {tenant, carrera} si vino del catálogo; null si es manual
  categorias: [{ id, nombre, peso, fecha, slots, directNota, notas: [] }],
  gates: []
}
```

Es el esqueleto, no la lista completa. El ramo, la categoría y la nota tienen
más campos opcionales (horario, faltas, eximición, recuperativo, `redondeoFinal`,
`notaOficial`…). La forma vigente es la que deja pasar `normalize` en
`src/app/persistencia-y-normalizacion.js`: míralo antes de agregar un campo.

`slots` declara cuántas casillas espera una categoría. El motor deriva hojas
pendientes para las casillas sin nota —nunca se guardan en `S`—, para que metas
y avance no den por cerrado un 70% con un solo informe. Sin `slots`, no se
inventa cuántas evaluaciones faltan.

### Equipo de Canvas: caché de sesión

El equipo confirmado de Canvas vive en memoria, ligado a cuenta, universidad,
sigla, sección y período, como `docenteFichaActual`. No añade campos al ramo ni
al JSON `gradehub_v1`, no se respalda ni llega al panel de alumnos: `mis_alumnos`
devuelve completo el ramo compartido y un campo nuevo ampliaría sus datos.

Leer solo propone. Al aceptar, la sección usa el campo existente `seccion`; el
equipo se muestra durante esta sesión. Al desconectar Canvas, cerrar sesión,
reiniciar o borrar la cuenta se limpia la caché junto con las otras de Canvas.
Para verlo tras recargar hay que volver a traer los datos y confirmarlos.

El profesor propuesto usa `contextoDocente`/`profesorPropuestoRamo` y la misma
confirmación de la calificación. Solo al guardar esa calificación se informa
por `profesor_docente_informar`, como antes. Los ayudantes no se proponen como
profesores. Ningún nombre leído se convierte automáticamente en reporte o voto.

### Citas del programa leído en Canvas

`ramo.programaCanvas` es opcional y privado. Solo se añade en la app al **usar**
una propuesta del programa y **guardar** el editor. Leer, cancelar o abrir otro
borrador no lo escribe. Un ramo antiguo sin el campo sigue sin él.

```js
programaCanvas: {
  archivo: 'Programa sintético.docx', // nombre, máximo 160 caracteres; null para syllabus_body
  citas: ['La asistencia mínima es 75 %.'], // hasta 4 fragmentos de 220 caracteres
  pauta: '0123456789abcdef', // firmaPautaSugerida del reparto/reglas al aceptar
  firma: '0123456789abcdef' // hash del nombre, citas y pauta, para detectar fusiones parciales
}
```

Las citas son las líneas que el lector compartido ya marcó; **no crean reglas
calculables**. Se muestran escapadas y pueden estar recortadas. No se guarda el
texto completo, URL, token ni ID del curso. El campo viaja en el JSON privado,
respaldo e historial; no se aporta al consenso ni a métricas. La firma no es una
prueba de autenticidad: evita presentar juntas citas y nombre mezclados por la
fusión genérica. Datos mal formados o con firma incoherente se omiten. Si cambia
la pauta, la ficha identifica el programa como referencia de una pauta editada.

El motor y la fusión de sync no cambian con este campo.

### Fecha de edición de una nota

`nota.editadaEn` es opcional: una fecha ISO en UTC de la última creación o
modificación de su calificación. La fecha de la evaluación sigue siendo
`nota.fecha`; no se reemplaza ni se usa para rellenar `editadaEn`.

Las notas antiguas sin esta marca cargan igual y se quedan sin ella. Un cambio
solo de nombre, peso o fecha no cambia la marca. Los guardadores de notas, la
aceptación de propuestas y el guardado de una simulación como real registran la
edición; simular no escribe en `S`. No es un historial de todas las correcciones:
solo describe el valor que está guardado ahora.

La marca viaja dentro del JSON privado existente, sin columnas ni SQL nuevos.
En una colisión de dos calificaciones distintas, ambas fechadas y cambiadas,
la fusión conserva la más reciente junto con su valor y su letra conceptual.
Los cambios independientes de nombre o fecha se siguen fusionando. Sin dos
marcas válidas se mantiene la resolución anterior de conflictos; si el valor
resultante tiene una fecha conocida, se conserva la más reciente de ese mismo
valor. Nunca se le atribuye la marca de otra calificación ni la hora de sync.

La marca procede del reloj del dispositivo: no es una prueba de cuándo se
rindió la evaluación ni se usa para permisos. Un cliente antiguo puede omitir
el campo al guardar su JSON; una fusión puede recuperar la marca si aún existe
una copia de ese mismo valor. Un valor modificado sin fecha no recibe una
fecha inventada.

### Compuertas

```js
// Una evaluación bajo su mínimo topa la nota final
{ type:'min_grade_required', catId, min: 3.0, cap: 3.9 }

// El promedio de un CONJUNTO bajo su mínimo topa la final.
// cap:'self' → el tope es el promedio del propio grupo.
// Modela la regla FEN "la nota final es la más baja entre los dos requisitos".
{ type:'group_min', catIds: [...], min: 4.0, cap: 'self' }

// exacto:true → el mínimo se compara SIN aproximación: 2,96 no es 3,0.
// Sin él, el mínimo se redondea a la décima como la nota final (3,95 cumple 4,0).
// Lo usa el art. 27 UAndes: presentación ≥ 3,0 sin aproximación para dar examen.
{ type:'group_min', catIds: [...], min: 3.0, cap: 'self', exacto: true }

// efecto:'reemplazar' → bajo el mínimo, la final ES ese promedio, aunque sea más
// alto que el ponderado. No es un tope (UDD arts. 36-37). Sin él, topa.
{ type:'group_min', catIds: [...], min: 3.0, cap: 'self', efecto: 'reemplazar' }
```

```js
// N evaluaciones del conjunto bajo el mínimo reprueban (MED310B: tres
// capítulos bajo 4,0). Preset: `reprobarPorCantidad:[{nombre, etiqueta, evals,
// cantidad, min, cap}]`. La nota necesaria la respeta como las demás.
{ type:'count_below', catIds:[...], cantidad:3, min:4.0, cap:3.9 }

// Lo mismo, contando partes del curso (TMA01002: dos unidades bajo 3,95).
// Preset: `reprobarPorCantidad:[{nombre, etiqueta, grupos:[nombres de grupos],
// cantidad, min, cap}]`. cap:'self' → la final es la menor de ellas.
{ type:'groups_below', grupos:[{nombre, catIds}], catIds:[...], cantidad:2, min:3.95, cap:'self' }

// promedio:'simple' → cada evaluación vale lo mismo (Macro FEN: 3,5 de promedio
// simple entre Controles y Examen, que pesan 50 y 30).
{ type:'group_min', catIds:[...], min:3.5, cap:3.9, promedio:'simple' }

// decimales:2 → el mínimo se mide a la centésima (IIC2233: 3,945 cumple 3,95).
{ type:'group_min', catIds:[...], min:3.95, cap:3.9, decimales:2, redondearPonderado:2 }

// Todas las notas parciales y la de presentación con dos decimales (IIC2233).
// Preset: `redondeoParcial:2`. La final sigue a la décima.
{ type:'redondeo_parcial', decimales:2 }
```

Dos reglas más se declaran en el preset y también se guardan en `gates`:
`formulasCondicionales` (`conditional_weights`: los pesos cambian si se cumple
una condición) y `limiteAusencias` (`absence_limit`: cuántas inasistencias
justificadas pasan al examen). Hay ejemplos en `src/data/uc-pautas.js`.

Una evaluación en puntos con denominador variable lleva `puntos:{max,
descontar}` en su fila (en el ramo, `puntosCasilla`). Cada casilla guarda
`1 + puntos` (0 → 1,0; `max` → 7,0) y la nota es
`mín(7; 1 + suma/(casillas − descontar))`: si el curso hace otra cantidad de
sesiones, basta con cambiar las casillas. La ficha muestra y corrige puntos.

En un preset (`src/data/*-pautas.js`) la compuerta de grupo se escribe en `grupos`
(`{nombre, evals:[nombres], min, cap}`, más `exacto`, `efecto`, `decimales` y
`redondearPonderado` si hacen falta) y la de una evaluación como
`{min, cap, exacto}` en su fila. `presetRamo` las copia al ramo.

### Motor de notas por universidad

Hay **un solo motor** (`src/engine/`, que genera `engine.js`) y cada universidad
le dice cómo calcular. Las reglas viven en dos niveles, según de quién son:

| Nivel | Qué | Dónde | Ejemplo |
|---|---|---|---|
| Universidad | Escala, nota de aprobación y cómo el promedio se vuelve nota oficial | `GH_REGLAS_NOTA_POR_TENANT` en `src/engine/reglas-y-puntajes.js` | UAndes: a la centésima y después a la décima |
| Ramo | Pesos, casillas, descartes, compuertas, eximición, recuperativo | el preset del ramo en `src/data/*-pautas.js` | "presentación ≥ 3,0 sin aproximación para dar examen" |

- **Descartes en la FEN:** `descarte_manual` hace que el motor no aplique
  `dropLowest`. La ficha avisa cuántas notas permite borrar la pauta y cada
  estudiante borra la suya (Martín, 2026-11-03). Las demás universidades siguen
  con descarte automático.

- **Sin entrada, la regla común:** 1 a 7, aprueba con 4,0, a la décima. FEN, UC,
  UAI y UDD redondean así (la UDD por su art. 35, que remite la aproximación a un
  instructivo no publicado: ver `docs/mallas-udd.md`). Una universidad nueva
  hereda esa y solo declara lo que cambia,
  **con el artículo de su reglamento al lado**. No se agrega una regla por
  parecido con otra universidad.
- **Vive en el motor y no en los datos** porque el servidor MCP calcula solo
  con `engine.js`. Si la regla estuviera afuera, el agente conectado calcularía
  distinto que la app.
- **Cada ramo se calcula con las reglas de su universidad** (Lucas, 2026-12-13):
  la de `origen.tenant`, si no la de `cierre.tenant` y si no la de la cuenta. La
  del ramo rige solo si comparte escala y nota de aprobación con la de la cuenta
  (`tenantDeRamo` en `src/engine/adaptador-ramo.js`). La de la cuenta es
  `S.tenant` en la app y `estado.tenant` en el MCP; ambos se la pasan a
  `gh_crearCalculoRamo` como dependencia `tenant`.
- **Nada redondea una nota final a mano.** Todo pasa por `notaFinalOficial`
  (app) o `gh_notaOficial` (motor), y la nota necesaria resuelve contra
  `gh_bordeOficial`: 3,95 con la regla común, 3,945 en la UAndes
  (3,946 → 3,95 → 4,0). Una persona puede elegir en Editar ramo otro redondeo
  para ese ramo (`redondeoFinal`); también pasa por ahí.
- **Una regla de reglamento que solo aplica a ramos con cierta estructura** (por
  ejemplo, "para dar examen") no se infiere por nombre de categoría: va como
  compuerta en el preset de cada ramo, que es lo que el ramo guarda y el MCP
  lee tal cual. La excepción es `examenFinal`: un respaldo para pautas armadas
  a mano o por consenso con **un solo** examen (UDD arts. 36–37, mínimo del
  examen; UAndes art. 27, `sobre:'presentacion'`, 3,0 sin aproximación). No se
  guarda en el ramo: lo agrega `compuertasEfectivas` y cede ante una regla del
  programa o una presentación propia. Los demás requisitos que la persona
  escribe en el editor se suman al del reglamento.

Hoy declaran algo propio (la fuente de cada regla está al lado, en
`src/engine/reglas-y-puntajes.js`):

- **UAndes:** `rounding:{decimals:1,previo:2}` (Reglamento del Alumno, art. 22,
  edición de marzo de 2026: las evaluaciones con un decimal, la final con un
  decimal aproximando dos; nada autoriza redondear un grupo antes de ponderar) y
  `examenFinal`. Sus normativas por facultad (exámenes 70/30 en Salud, eximición
  en Medicina, etc.) se cargan como reglas de cada pauta, no del tenant.
- **UDD:** `examenFinal`. Lleva `pesoHabitual:[30,50]`, que no entra al cálculo:
  solo sirve para avisar de una pauta sin examen.
- **FEN:** `descarte_manual` y `descarte_redondeo:'arriba'`.
- **UAI:** `promedioAcademico`, qué ramos no entran al promedio general.
- **USM:** escala de 0 a 100; se aprueba con 55. No supongas 1 a 7 ni 4,0 en
  código compartido: pídeselo a `gh_reglasNota`.
- **UDP:** `promedioGeneral.aproximado`, el aviso de que su promedio oficial se
  pondera por sesiones y el de GradeHub es aproximado. No entra al cálculo:
  `gh_reglasNota` no lo copia y lo lee `descripcionMetodoGpa`
  (`src/app/adaptadores-calculo.js`).

### Cuentas de estudiante y de profesor

`S.tipoCuenta` es `'estudiante'` o `'profesor'` (#697). Viaja en `user_ramos` con
el resto de `S`, y `normalize` deja `'estudiante'` cuando no viene: así quedaron
todas las cuentas anteriores, sin migración. Se pregunta con `esCuentaProfesor()`,
no comparando el campo a mano.

- **Una cuenta de profesor no estudia en GradeHub.** Lo que es de estudiante
  —ramos, notas, promedios, `curso_notas`, consenso, recomendaciones, widgets—
  no corre ni se muestra para ella. Si agregas algo de estudiante, ponle esa
  guarda en la función que lo hace, no en quien la llama.
- **Ser profesor aprobado es otra cosa:** vive en `tutor_perfiles.estado` y se
  pregunta con `esProfesorAprobado()`. Hay cuentas de estudiante que además son
  profesores aprobados (las de Lucas y Martín) y siguen viendo todo lo de
  estudiante. No confundas las dos preguntas.
- **El tipo se elige una vez.** Cambiarlo es una acción del equipo, con SQL
  revisado por Lucas, nunca algo que la app haga sola.

### Promedio general

Se pondera por créditos **solo si todos los ramos con nota los tienen**. Si alguno
falta, cae a promedio simple. Mezclar daría un número engañoso.

## Temas

`GRADEHUB_THEME` conserva la identidad turquesa por defecto. `ACENTOS` cambia
solo la identidad visual; `FONDOS` define superficies y texto para claro y
oscuro; `SEMAFORO` conserva el significado académico. No los mezcles: elegir un
fondo o acento no puede cambiar aprobado, al borde o reprobado.

`oculto:true` en `TENANTS` saca una universidad del selector sin borrar nada.
**Hoy no hay ninguna oculta** (el 2026-09-17 este archivo decía lo contrario y
mandó a encender algo que ya estaba encendido). Se ofrecen FEN, UC, UAI, UAndes,
UDD, UDP y UNAB, las demás universidades chilenas y varios institutos
(`UNIVERSIDADES_CHILE` e `INSTITUTOS_CHILE` en `src/data/universidades.js`,
marcados `registroBasico`) y «Otra institución» (`otra`). El tenant `fen` es toda
la Universidad de Chile, no solo la FEN: conserva ese id por las cuentas que ya
existían. Lo que las separa no es el selector sino cuánto contenido tienen
detrás. Contado el 2026-12-25 desde `src/data/` y
`mallas-*.js`; recuéntalo antes de citarlo:

| | Carreras declarables | Con malla | Ramos únicos en mallas | Con pauta |
|---|---|---|---|---|
| UC | 94 | 94 | 1.643, más el catálogo completo | 109 |
| U. de Chile (`fen`) | 97 | 97 | 2.534 (88 en las tres mallas FEN) | 26 de la FEN, más 70 de la Facultad de Medicina (`PRESETS_UCHILE`) |
| UAI | 29 | 29 | 529 | 11 |
| UAndes | 40 | 40 | 944 | 52 (cursos PEG) |
| UDD | 63 (una por mención o sede donde la malla cambia) | 62 | 1.400 | 67 (44 de Derecho; el resto, Psicología y Arquitectura) |
| UACh | 1 (Derecho) | 1 | 51 | 23 |
| UDP | 49 | 49 | 1.138 | 0 |
| UNAB | 66 | 61 | 1.619 | 0 |
| PUCV | 90 | 86 | 2.106 | 0 |
| USACH | 75 | 56 | 1.844 | 0 |
| USM | 77 | 71 | 1.383 | 0 |
| Duoc UC | 91 | 68 | 1.111 | 0 |
| USS | 36 | 31 | 988 | 0 |
| UdeC | 92 | 2 | 97 | 0 |
| UV | 49 | 0 | 0 | 0 |
| UCN | 3 | 3 | 86 | 0 |
| U. del Bío-Bío | 2 | 2 | 93 | 0 |

«Con pauta» cuenta solo las que pasan la regla de abajo. Las demás instituciones
no tienen carreras cargadas: la persona arma sus ramos a mano. «Ramos únicos»
cuenta nombres distintos, escritos tal cual, en todas las mallas cargadas.

**Una carrera sin malla funciona por consenso** (Lucas, 2-1-2027), en las
universidades `registroBasico`: sus ramos cuentan como coordinados
(`coordinacionRamo`, fuente `sin-malla`), así que con tres reportes iguales las
ponderaciones entran solas, salvo que los reportes muestren que el ramo cambia por
profesor. El buscador ofrece los ramos que ya armaron otros ahí
(`ramos_de_universidad`). «Otra institución» junta lugares distintos y no
comparte nada (`universidadCompartida`).

Las pautas de cada universidad están en `PRESETS_POR_TENANT`
(`src/data/pautas-por-universidad.js`). Las de la U. de Chile fuera de la FEN no:
van por carrera en `PRESETS_UCHILE` (`src/data/uchile-pautas.js`) y se buscan por
el nombre exacto del ramo en su malla. Un ramo común a varias carreras cuenta
una vez por cada una.

**Una pauta que deja la mitad o más del ramo en grupos sin cantidad** (por
ejemplo "Evaluaciones sumativas 60%" sin decir cuántas) no se carga ni se
anuncia desde el 2026-09-25 (`pautaPresetSuficiente` en
`src/app/persistencia-y-normalizacion.js`, decisión de Lucas a
partir de Cálculo III). Al decidirlo eran 28 de la UC —Cálculo III, casi todo
Comercial y doce teológicos— y ninguna de FEN ni la UAI; el 2026-12-22 eran 12 de
la UC y 4 de la UAndes. El dato sigue en `src/data/`: si se transcribe
cuántas evaluaciones lleva cada grupo, vuelve sola.
En la interfaz ya no se dice "pauta oficial": se dice "con pauta".

La UAI no publica siglas ni créditos de sus asignaturas, así que casi ninguno de
sus ramos trae créditos (solo los que salen de un programa ya transcrito) y el
consenso de reportes los agrupa por
nombre. Sus programas viven en Webcursos, detrás de sesión: la única vía a
escala es que cada estudiante se los pase a su agente.

## Plan de la carrera (`S.planCarrera`)

Campo opcional con los ajustes de «Planifica tu carrera»: `{carrera, modo, carga,
porCreditos, electivos, estados, desde, dicta, pausas, piden, dura}`. Lo sanea
`copiarPlanCarrera`. El plan no se guarda, se calcula cada vez con la malla, el
historial y estos ajustes, y nunca cambia ramos, notas ni historial. Si la
persona cambia de carrera, los ajustes de la anterior no se usan.

`piden` es quién pide a un ramo cuando la universidad no lo publica
(`{'calculo ii':'calculo iii;fisica ii'}`, `''` = nadie) y `dura` marca los que
ocupan todo el año. Cuánto atrasa reprobar y qué ramos no tienen holgura se
calcula en `src/plan-carrera/ruta.js`; el modelo está en
[ruta-critica](../ruta-critica.md).
