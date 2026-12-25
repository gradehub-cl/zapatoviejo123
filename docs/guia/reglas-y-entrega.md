# Reglas que no se rompen y antes de entregar

> Complementa [AGENTS.md](../../AGENTS.md) con las reglas de arquitectura y diseño, las HIG de Apple y el criterio de pruebas.

## Arquitectura

Sin frameworks. Las fuentes por tema viven en `src/`; `npm run build` las
concatena, sin transformar sus bytes, según `src/orden.json`. La tabla describe
los **scripts generados** que consume el navegador. Edita sus fuentes, nunca los
generados. Comandos y mapa: [fuentes-js.md](fuentes-js.md).

| Archivo | Qué tiene |
|---|---|
| `index.html` | Estructura, logo en base64, metadatos |
| `data.js` | Mallas, carreras, presets, temas, portales — solo literales |
| `engine.js` | El motor de notas, uno solo para todas las universidades: `calculateFinalGrade`, `solveForTarget`, compuertas, descartes y las reglas de nota de cada universidad (`GH_REGLAS_NOTA_POR_TENANT`) |
| `app.js` | Estado, navegación, editor y adaptadores de cálculo |
| `app-session.js` | Auth, recuperación, persistencia local y sync con Supabase |
| `marketplace.js` | Avisos, catálogo de clases, segmentación local, cotización pura y recomendación en Inicio (activa: `RECOMENDACIONES_CLASES_ACTIVAS`). El cobro de campañas se coordina a mano |
| `render-main.js` | `renderHome`, `renderRamo` y `renderStats` |
| `render-agenda.js` | `renderAgenda`, separado de `app.js` por tamaño |
| `profesor.js` | Paneles de profes y admin; se baja al abrir Clases, Alumnos o Admin |
| `wrapped.js` | Presentación del Wrapped; se baja al ver su tarjeta en Inicio |
| `plan-carrera.js` | «Planifica tu carrera»; se baja al abrirla desde Herramientas |
| `optimizador.js` | Busca los mejores horarios para la toma y explica por qué; se baja al abrir el armador |
| `lector-horario.js` | Lector de fotos, PDF y calendarios del horario; se baja al abrir «Sube tu horario» |
| `hojas.js` | Hojas que se abren con un toque (subir el programa, calificar ramo y profe); se baja después de abrir la app |
| `herramientas.js` | Ajustes, simulador del ramo, notas desde Excel y «Traer todo desde la FEN»; se baja después de abrir la app |
| `styles.css` | Estilos y la base neutra compartida |

El orden de carga en `index.html` es `data.js` → `engine.js` → `app.js` →
`app-session.js` → `marketplace.js` → `render-main.js` → `render-agenda.js`, y no es decorativo:
son `<script>` clásicos, así que sus `const` quedan en el ámbito léxico global y
cada uno ve a los anteriores sin imports. Si inviertes el orden, aparece un
`ReferenceError` en el primer render.

**Contenido va en `src/data/`, comportamiento en `src/app/`.** Agregar una malla, una
carrera o un preset no debería tocar `src/app/`. Si tienes que escribir un `if` de
tenant ahí para que un dato nuevo funcione, el dato está mal modelado.

Backend: **Supabase** (auth con correo, Google y Apple; RLS activo). Hosting: **Cloudflare Pages**.

## Reglas que no se rompen

**El motor de cálculo es la razón de existir de la app.** Si tocas `ramoAvg`,
`gpa`, `calculateFinalGrade` o las compuertas, corre los tests antes de entregar.
Un promedio mal calculado destruye la confianza más rápido que cualquier bug visual.

**El motor es uno solo y calcula según la universidad.** Lo que cambia de una
universidad a otra se declara como dato, nunca como un `if(tenant===…)` en el
cálculo. Ver "Motor de notas por universidad" en [datos-y-motor.md](datos-y-motor.md).

**Nunca inventes ponderaciones.** Los presets salen de programas oficiales. Si un
dato no está en el documento, se marca como faltante — no se rellena con lo
plausible.

Las pautas que reportan los estudiantes (el consenso) **no son presets** y no se
presentan como del programa. Con 3 personas que coinciden (y al menos el 60% de
quienes reportaron) se aplican solas en ramos vacíos y coordinados; en uno no
coordinado solo se carga sola la de tu sección o tu profe, y el resto se ofrece
como sugerencia (`src/app/pauta-sugerida.js`). Con 5 (`CONSENSO_CATALOGO`) además se ofrecen en el buscador como
una del catálogo, siempre diciendo "pauta de N estudiantes". Una pauta de
programa manda sobre cualquier consenso.

**El semáforo es semántico.** Verde/ámbar/rojo significan aprobado / al borde /
reprobado. No se tiñen por tema ni por decoración.
El 100% de avance solo significa que el ramo quedó completamente evaluado: se
comunica como cierre y nunca como aprobación o celebración verde.

**Ojo con la especificidad de los campos.** La regla base `input[type=text]`
gana contra una clase sola aunque aparezca antes; un padding especializado usa
`input.clase` o `.contenedor input`, no `!important`.

**Usa la tipografía del sistema (`--font-ui`).**
No se descargan fuentes. Revisa también los estilos inline de `src/` y las
páginas sueltas de la raíz (404, preguntas, términos, privacidad, calculadora,
profes, centros, convenios, unirse y horario). Las notas y columnas numéricas
conservan `tabular-nums`.

**Estadísticas pone cada número en su escala** (Lucas, 2026-10-26, a partir de
cómo lo hace Whoop): un anillo de 1 a 7 con el 4,0 marcado, una escala con el rango posible, barras que salen del centro.
Las piezas viven en `src/app/estadisticas-piezas.js` (`htmlAnillo`, `htmlMedidorNota`,
`htmlEscalaNotas`, `htmlBarraCentrada`) y sirven para las Estadísticas del
estudiante, del profesor y de administración. Llevan un brillo suave que se
apaga con movimiento reducido. La nota necesaria va como cifra con su palabra («4,2 Exigente») desde
el 2026-12-24 (Lucas): el medidor queda solo en la Agenda. El color sigue diciendo algo: el semáforo solo
donde hay riesgo de reprobar (la nota necesaria); el promedio del semestre va en
el acento y sin palabra —un semestre no se aprueba ni se reprueba—; el avance
va neutro; en "Qué mueve tu promedio" y en las variaciones, verde es lo que
suma y rojo lo que resta (Lucas, 2026-10-26).

**Evolución del estudiante** (maqueta aprobada por Lucas, 2026-10-30; rangos y
avance cambiados el 2026-11-03, media el 2026-12-15): «Tu
promedio en el tiempo» reemplaza únicamente el anillo del promedio en
Estadísticas; desde Inicio se llega con una fila (Lucas, 2026-12-24). Cifra protagonista en el acento; variación con la última nota en
verde/rojo; el avance es una barra delgada y neutra, la misma de la ficha
(«45% del semestre evaluado»). Semana, Mes y
Semestre (los tres rangos que hay) reconstruyen
un paso por nota usando `gpa` con la pauta actual, ordenando por fecha de la
evaluación y, si falta, por `editadaEn`. Sin ambas fechas, primero y en orden
guardado; no se inventa un día. Semana y Mes muestran la semana y el mes
calendario actuales. La
línea usa segmentos rectos y parte del primer promedio real, con marcas a la
izquierda, el 4,0 destacado en el eje y una línea discontinua en la media del
rango elegido. En escalas de 0 a 100 la nota de aprobación también va en el eje. Dedo, mouse y teclado consultan
los valores exactos; «Ver línea de tiempo» ofrece los mismos datos sin depender
del gesto.
La reconstrucción usa las calificaciones guardadas hoy: no es una bitácora de
correcciones ni recupera versiones antiguas de la pauta. No modifica `S`, el
motor ni las preferencias guardadas de orden y visibilidad de secciones.

**Seguir las Human Interface Guidelines de Apple es obligatorio**
(https://developer.apple.com/design/human-interface-guidelines). Decisión de
Lucas del 2026-09-28: la mayoría usa GradeHub desde el iPhone, y las HIG son la
referencia de cómo se espera que se sienta una app ahí. Todo cambio de diseño o
de interacción —una pantalla, un control, un flujo, un texto de la interfaz—
tiene que cumplirlas. Antes de escribirlo, lee lo que dicen para ese caso (la
sección de iOS de cada página), y en la PR di qué guía seguiste. Un cambio
visual que no las cumple no se mergea. Lo que más aplica a una PWA:

- Todo lo que se toca mide al menos 44×44 pt, aunque se vea más chico.
- Texto legible sin zoom y que respete el tamaño que eligió la persona; el
  contraste mínimo es 4,5:1 para texto normal, también en modo oscuro.
- Respeta las áreas seguras (`env(safe-area-inset-*)`): nada importante bajo
  el notch ni bajo la barra de inicio.
- Las hojas (el modal) se cierran de la forma esperada y una acción
  destructiva pide confirmación y se ve como tal.
- El movimiento acompaña, no decora, y respeta `prefers-reduced-motion`.
- Jerarquía clara: una acción principal por pantalla, lenguaje directo.
- **Interruptor (switch) cuando el cambio se aplica solo** (Lucas, 2026-11-10):
  si al tocarlo algo se prende o se apaga al instante, sin botón «Guardar», es un
  interruptor. No un botón que cambia de texto, ni casillas o radios.
  [HIG — Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles).
  Para elegir entre varias apariencias, como el tema, el fondo o un tema festivo,
  se usan **muestras que se ven como va a quedar**, como en Ajustes → Apariencia,
  no una lista de radios.
- **Un solo interruptor** (2026-11-15): todos salen de la regla
  `input[type=checkbox][role=switch]` de `styles.css` (riel 51×31, perilla 27,
  encendido en el acento). Uno nuevo se escribe como
  `<input type="checkbox" role="switch">` dentro de su `label`; no se le dan
  medidas propias (`tests/interruptor-unico.test.js`).
- **Fondo gris y tarjetas blancas sin borde en toda la app** (Lucas, 2026-12-24).
  Es el estilo de la ficha de ramo, ahora también en Inicio, Agenda,
  Estadísticas, Amigos y Perfil. El fondo sale de `--fondo-agrupado` y la
  tarjeta de `--celda-agrupada`, que respetan el fondo que eligió cada persona;
  dentro de esas pantallas basta con `var(--card)`. Nada de contornos para
  agrupar: lo que queda directo sobre el gris (título, cuenta, filtro) va sin
  caja. Las hojas y el acceso conservan su fondo. Lo cuida
  `tests/estilo-agrupado.test.js`.
- **Un solo radio: 8 px** para botones y campos (2026-11-15).
  Las tarjetas sobre fondo gris usan 14, los
  grupos de listas de iPhone 12, las hojas conservan sus esquinas superiores y
  las pastillas y los círculos siguen siéndolo.
- **Una sola escala para toda la app** (2026-12-23, `tests/escala-unica.test.js`).
  Antes de dibujar algo nuevo, usa la pieza que ya existe:

  | Pieza | Cómo se ve | De dónde sale |
  |---|---|---|
  | Título de una hoja | 22 px, peso 600 | `.modal-title` |
  | Título de acceso o bienvenida | 30 px centrado, 28 px alineado a la izquierda | `.ob-title` |
  | Título de una sección en una pestaña | 16 px, peso 600 | `.section-hd-title` |
  | Etiqueta de un campo | frase normal de 13 px, peso 600, `--fg3`; nunca mayúsculas espaciadas (Lucas, 24-12-2026) | `.modal-label`, `.field-label` |
  | Campo que se toca | 44 px de alto, texto de 16 px, borde de 1 px `--border2`, radio 8 | `input[type=text]` |
  | Tarjeta o lista de una pantalla | `--card` sobre el fondo gris, sin borde, radio 14 | `.stat-card`, `.seccion-lista` |
  | Tarjeta o lista dentro de una hoja | borde de 1 px `--border` | |
  | Acción principal de una hoja | relleno `--primary`, una sola (Lucas, 24-12-2026) | `.btn-primary`, `.btn-confirm` |
  | La otra acción de la hoja | relleno `--muted`, al lado | `.btn-cancel` |
  | Acción suelta en el cuerpo de una hoja | borde `--border2`, 14 px, peso 600 | `.settings-data-actions button` |
  | Algo que se despliega | una flecha `›` a la derecha que gira | `details.desplegable` |

  Tamaños de texto: 11, 12, 13, 14, 15, 16, 17, 18, 20, 22 y 24 px; más arriba,
  solo cifras y títulos, en píxeles enteros. Pesos: 400, 500, 600, 700 y 800.
  Los porcentajes van pegados al número: «50%», no «50 %».
  Quedan fuera los dibujos con estilo propio: Wrapped, bienvenida, portada y logos.
- **Botones de fila compactos, no toscos** (Lucas, 2026-11-20). Las acciones que
  van en una fila o una tarjeta (aceptar, rechazar, cancelar, agregar, editar)
  son como «Confirmar / Eliminar» de Instagram: al lado del texto, 32 pt a la
  vista y 44 pt de área con un `::after`, sin borde, la principal rellena y la
  otra en `--muted`. Nada de botones a todo el ancho ni de 44 pt dibujados para
  una acción secundaria. Referencia: `.amigo-solicitud .amigo-boton` y
  `.amigos-perfil-botones` en `styles.css` (pestaña Amigos).
  El panel de admin se reordenó el 2026-12-14 (#1851: Hoy, Personas, Anuncios,
  Programas, Crecimiento y Comunicar) y Clases › Resumen ya usa estos botones.
  **Pendiente aplicarlo en** las acciones de las denuncias en Admin › Hoy
  («Marcar resuelta» sigue como acción principal, `btn-confirm`), y revisar el
  resto de Clases y de Alumnos y las hojas de Ajustes con el mismo ojo. En
  Alumnos › Ramos, «Marcar» y «Ver alumnos» ya lo cumplen (`.ramos-ver`).
- **Inicio, en orden** (Lucas, 2026-12-24): «Promedio del semestre», una fila
  con lo que viene, «Mis ramos», y al final lo que abre otra pantalla. Arriba de
  «Mis ramos» va una sola tarjeta de temporada: si está la toma de ramos, el
  cierre del semestre espera debajo de la lista (`ordenarCierreInicio`).
- **La barra es Inicio · Agenda · Estadísticas · Perfil** (2026-11-15), con
  Clases, Alumnos y Admin antes de Perfil para quien las tiene. Con sesión, Amigos
  va entre Agenda y Estadísticas. Sin ramos en curso, Estadísticas pasa a ser
  «Ramos y profes» (`ramosProfesActivo`). Una cuenta de profesor no tiene Inicio,
  Agenda ni Estadísticas, y en modo centro de alumnos quedan solo Centro y Perfil
  (`recalcularNavTabs`, `src/app/navegacion.js`). Perfil es
  siempre la última y reemplaza al avatar con menú: la cuenta, el semestre y
  las herramientas se agregan como filas en `src/app/perfil-pestana.js`. La
  pestaña activa rellena su mismo ícono; no usa un dibujo distinto.

Si alguna HIG entra en conflicto con las reglas del semáforo o la tipografía
del sistema, documéntalo en la PR para que Lucas decida.

**`gradehub_v1` es la clave de localStorage.** No se renombra sin migración.

**La `sb_secret_*` de Supabase nunca va en el código.** Solo la `sb_publishable_*`,
que es pública por diseño y está protegida por RLS.

## Antes de entregar cualquier cambio

```bash
npm run build
npm test -- --resumen           # toda la suite; incluye sintaxis de JS y CSS

# Uno solo, mientras trabajas
npm test -- <nombre-del-archivo>
```

Si tocas cálculo, escribe un test que compruebe casos concretos — incluyendo los
de compuerta que topan la nota.

**Al mirar un cambio en el navegador, desconfía de lo que ves la segunda vez.**
En el servidor local el `CACHE_NAME` es siempre `gradehub-dev`, así que el
service worker sigue sirviendo el `app.js` de la primera carga aunque lo hayas
editado. Antes de concluir que un cambio "no funciona", comprueba que la página
tiene el código nuevo (por ejemplo, que exista la función que agregaste) y, si
no, borra el registro del service worker y sus cachés y recarga.

**Las capturas no van a `main` ni a `ios`.** Súbelas a la rama `evidencias`
(`docs/diseno/<tema>-<fecha>/`, datos sintéticos: el repo es público) y enlázalas
en la PR con la URL fijada al commit. Así clonar el repo no baja cientos de PNG
que nadie lee. `tests/sin-capturas-en-docs.test.js` frena imágenes nuevas en `docs/`.

**La accesibilidad también se prueba sola.** `tests/accesibilidad-axe.test.js`
abre la app en un Chrome real (390 px, claro y oscuro, datos sintéticos) y corre
axe-core en acceso, onboarding, Inicio, ficha, Agenda, Estadísticas, Perfil,
Ajustes y las hojas de agregar y editar nota, agregar ramo, importar datos y
agregar amigo.
Falla con hallazgos serios o críticos de WCAG 2.2 AA, con controles que el Tab o
VoiceOver alcanzan fuera de la pantalla (las pestañas del carrusel van `inert`)
o con texto bajo 4,5:1. Sin Chrome en la máquina se salta; `CHROME_PATH` indica
cuál usar. Si agregas una pantalla o una hoja importante, súmala a `PANTALLAS`.

**Un test nuevo no se registra en ninguna parte: se corre por existir.** `npm test`
descubre todo `tests/*.test.js` (ver `bin/tests.js`). Antes había que agregarlo a
mano a una cadena de `&&` en `package.json`, y eso fallaba de las dos formas
posibles: todas las ramas editaban la misma línea —un conflicto por PR— y un test
que se olvidaba de registrar simplemente no corría, sin que nada avisara. Pasó:
`tests/arranque.test.js` estuvo en el repo sin ejecutarse porque se perdió al
resolver uno de esos conflictos.

**Un test de mecanismo no se arma con datos del catálogo.** Si lo que pruebas es
cómo se comporta el código, escribe la pauta de ejemplo dentro del test en vez de
sacarla con `presetRamo()`. El catálogo es justo lo que se edita a propósito y
todo el tiempo, así que atarle un test convierte una corrección de contenido en
un fallo lejano. Pasó el 2026-08-31: dos PR verdes por separado dejaron `main`
rojo al juntarse, porque uno cambió una pauta a cuatro evaluaciones y el otro
indexaba la quinta. Buscar por nombre en vez de por índice ayuda también: un
cambio de datos sale como comprobación en rojo y no como `TypeError`.
