# Modelo de datos, motor y temas

> Detalle de [AGENTS.md](../../AGENTS.md). Léelo antes de tocar el modelo `S`, un ramo, compuertas, el motor por universidad, cuentas de profesor, el promedio general o los temas.

## Modelo de datos

```js
S = { ramos, userName, careerSemestre, generacion, verano, carrera, tenant,
      onboardingDone, tipoCuenta, historial, sortMode }

ramo = {
  id, nombre, color,
  creditos,          // SCT — si TODOS los ramos lo tienen, el promedio se pondera
  seccion,           // entero 1–999 o null; opcional, se escribe en Editar ramo
  origen,            // {tenant, carrera} si vino del catálogo; null si es manual
  categorias: [{ id, nombre, peso, fecha, slots, directNota, notas: [] }],
  gates: []
}
```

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

### Citas del programa leído en Canvas (propuesta, pendiente de Lucas)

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

El motor y la fusión de sync no cambian. Este campo requiere el OK de Lucas
antes de mergear; sin él se puede entregar la presentación del catálogo sola.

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
```

```js
// N evaluaciones del conjunto bajo el mínimo reprueban (MED310B: tres
// capítulos bajo 4,0). Preset: `reprobarPorCantidad:[{nombre, etiqueta, evals,
// cantidad, min, cap}]`. La nota necesaria la respeta como las demás.
{ type:'count_below', catIds:[...], cantidad:3, min:4.0, cap:3.9 }

// decimales:2 → el mínimo se mide a la centésima (IIC2233: 3,945 cumple 3,95).
{ type:'group_min', catIds:[...], min:3.95, cap:3.9, decimales:2, redondearPonderado:2 }

// Todas las notas parciales y la de presentación con dos decimales (IIC2233).
// Preset: `redondeoParcial:2`. La final sigue a la décima.
{ type:'redondeo_parcial', decimales:2 }
```

Una evaluación en puntos con denominador variable lleva `puntos:{max,
descontar}` en su fila (en el ramo, `puntosCasilla`). Cada casilla guarda
`1 + puntos` (0 → 1,0; `max` → 7,0) y la nota es
`mín(7; 1 + suma/(casillas − descontar))`: si el curso hace otra cantidad de
sesiones, basta con cambiar las casillas. La ficha muestra y corrige puntos.

En un preset de `data.js` la compuerta de grupo se escribe en `grupos`
(`{nombre, evals:[nombres], min, cap, exacto}`) y la de una evaluación como
`{min, cap, exacto}` en su fila. `presetRamo` las copia al ramo.

### Motor de notas por universidad

Hay **un solo motor** (`engine.js`) y cada universidad le dice cómo calcular. Las
reglas viven en dos niveles, según de quién son:

| Nivel | Qué | Dónde | Ejemplo |
|---|---|---|---|
| Universidad | Escala, nota de aprobación y cómo el promedio se vuelve nota oficial | `GH_REGLAS_NOTA_POR_TENANT` en `engine.js` | UAndes: a la centésima y después a la décima |
| Ramo | Pesos, casillas, descartes, compuertas, eximición, recuperativo | el preset del ramo en `data.js` | "presentación ≥ 3,0 sin aproximación para dar examen" |

- **Descartes en la FEN:** `descarte_manual` hace que el motor no aplique
  `dropLowest`. La ficha avisa cuántas notas permite borrar la pauta y cada
  estudiante borra la suya (Martín, 2026-11-03). Las demás universidades siguen
  con descarte automático.

- **Sin entrada, la regla común:** 1 a 7, aprueba con 4,0, a la décima. FEN, UC,
  UAI y UDD la usan (la UDD por su art. 35, que remite la aproximación a un
  instructivo no publicado: ver `docs/mallas-udd.md`). Una universidad nueva
  hereda esa y solo declara lo que cambia,
  **con el artículo de su reglamento al lado**. No se agrega una regla por
  parecido con otra universidad.
- **Vive en `engine.js` y no en `data.js`** porque el servidor MCP calcula con ese
  archivo solo. Si la regla estuviera afuera, el agente conectado calcularía
  distinto que la app.
- **La universidad la elige el tenant de la cuenta:** `S.tenant` en la app y
  `estado.tenant` en el MCP. Ambos se la pasan a `gh_crearCalculoRamo` como
  dependencia `tenant`.
- **Nada redondea una nota final a mano.** Todo pasa por `notaFinalOficial`
  (app) o `gh_notaOficial` (motor), y la nota necesaria resuelve contra
  `gh_bordeOficial`: 3,95 con la regla común, 3,945 en la UAndes
  (3,946 → 3,95 → 4,0).
- **Una regla de reglamento que solo aplica a ramos con cierta estructura** (por
  ejemplo, "para dar examen") no se infiere por nombre de categoría: va como
  compuerta en el preset de cada ramo, que es lo que el ramo guarda y el MCP
  lee tal cual. La excepción es `examenFinal`: un respaldo para pautas armadas
  a mano o por consenso con **un solo** examen (UDD arts. 36–37, mínimo del
  examen; UAndes art. 27, `sobre:'presentacion'`, 3,0 sin aproximación). No se
  guarda en el ramo: lo agrega `compuertasEfectivas` y cede ante una regla del
  programa o una presentación propia.

Hoy: UAndes declara `rounding:{decimals:1,previo:2}` (Reglamento del Alumno,
art. 22, edición de marzo de 2026: las evaluaciones con un decimal, la final con
un decimal aproximando dos; nada autoriza redondear un grupo antes de ponderar). Sus normativas por facultad (exámenes 70/30 en Salud, eximición en
Medicina, etc.) se cargan como reglas de cada pauta, no del tenant.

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
**Hoy no hay ninguna oculta**: se ofrecen FEN, UC, UAI, UAndes y UDD. Decía lo
contrario hasta el 2026-09-17 y mandó a encender algo que ya estaba encendido.
Lo que las separa no es el selector sino cuánto contenido tienen detrás:

| | Carreras declarables | Mallas | Ramos únicos | Con pauta |
|---|---|---|---|---|
| UC | 71 | 2 (ING-PC, COM) | 49 en malla + catálogo completo | 45 |
| FEN | 3 | 3 | 88 | 26 |
| UAI | 23, todas con malla | 23 | 530 | 6 |
| UAndes | 34, todas menos Arquitectura con malla | 33 | 869 | 44 (cursos PEG) |
| UDD | 46 (una por mención o sede donde la malla cambia), 42 con malla | 42 | 1.175 | 23 (Psicología y Arquitectura) |

**Una pauta que deja la mitad o más del ramo en grupos sin cantidad** (por
ejemplo "Evaluaciones sumativas 60%" sin decir cuántas) no se carga ni se
anuncia desde el 2026-09-25 (`pautaPresetSuficiente` en app.js, decisión de
Lucas a partir de Cálculo III). Al decidirlo eran 28 de la UC —Cálculo III, casi
todo Comercial y doce teológicos— y ninguna de FEN ni la UAI. El dato sigue en
`data.js`: si se transcribe cuántas evaluaciones lleva cada grupo, vuelve sola.
En la interfaz ya no se dice "pauta oficial": se dice "con pauta".

La UAI no publica siglas ni créditos de sus asignaturas, así que sus ramos no
ponderan el promedio por créditos y el consenso de reportes los agrupa por
nombre. Sus programas viven en Webcursos, detrás de sesión: la única vía a
escala es que cada estudiante se los pase a su agente.
