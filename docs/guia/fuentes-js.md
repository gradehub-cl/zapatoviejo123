# Fuentes JavaScript por tema

Los quince scripts grandes de raíz son **generados**, ignorados por git y por
`rg`. Se editan sus piezas en `src/`. `src/orden.json` declara el orden exacto;
el ensamblado concatena bytes sin minificar (eso lo hace el deploy, solo en
`dist/`, con `bin/minificar-dist.js`), añadir wrappers, cambiar nombres ni
introducir imports. El navegador carga siete scripts clásicos desde el HTML, con
las mismas URL, ámbito global, hoisting, orden y precache. Los otros siete se
piden con `cargarBundleDiferido()` (`src/app/catalogo-carga.js`), con la versión
del commit como las mallas: `profesor.js` solo al abrir Clases, Alumnos o Admin,
`wrapped.js` al ver la tarjeta del Wrapped y `plan-carrera.js` al abrir «Planifica
tu carrera», `optimizador.js` (el mejor horario para la toma) al abrir el armador,
`lector-horario.js` al abrir «Sube tu horario» y `hojas.js` unos
segundos después de abrir la app, o al tocar algo que lo use. A `hojas.js` va una
hoja que solo se abre con un toque y necesita red: basta mover su fuente a
`src/hojas/` y dejar la entrada. `herramientas.js` se baja igual y trae Ajustes,
el simulador, las notas desde Excel y la FEN: sus fuentes siguen en `src/app/` y
sus entradas en `src/app/entradas-herramientas.js`. Una función de un bundle diferido que
se llame desde afuera tiene una entrada con su mismo nombre en el arranque
(`function abrirWrapped(...a){return llamarDiferido('wrapped.js',abrirWrapped,a);}`):
al llegar el archivo, la de verdad la reemplaza. No hay dependencias nuevas
en el navegador. Acorn es solo de desarrollo, para encontrar símbolos con AST.

## Ir directo al código

```bash
npm ci                                         # instala y ensambla
npm run buscar -- renderAlumnosProfesor          # archivo y rango
npm run buscar -- --ver htmlAnillo               # cuerpo acotado de la función
npm run buscar -- alumnos                        # símbolos, temas y texto
npm run buscar -- "Calificar profesor"           # texto literal, no regex
npm run buscar -- --ver "PRESETS_UC.Termodinámica" # solo la pauta de ese ramo
npm run buscar -- --ver renderRamo --archivo render-main # desambiguar
npm run buscar -- --ver renderRamo --desde 49 --lineas 48
npm run buscar -- renderHome --tests --json
npm run buscar -- admin_reportes --tipo sql       # también css, html, docs
npm run buscar -- "MFA" --docs                     # documentación por tema
npm run buscar -- --archivo styles.css --desde 200 --lineas 20
npm run buscar -- --mapa                          # resumen de carpetas
npm run buscar -- --mapa --archivo alumnos        # rutas de un tema
npm run buscar -- --mapa --detallado              # inventario completo
npm run buscar -- renderAlumnosProfesor --referencias --tests
npm run buscar -- --archivo package.json --clave /scripts/test
npm run buscar -- --archivo src/orden.json --clave /app.js --lineas 12
```

Por defecto devuelve hasta 8 resultados; `--limite` admite hasta 30. Una función
se muestra en hasta 48 líneas y 240 caracteres por línea; `--lineas` admite hasta
120. `--desde` es relativo al comienzo de la función. Las coordenadas son de la
fuente editable, no del bundle. El índice distingue funciones anidadas, flechas,
datos y llaves dentro de regex/templates. Ignora tildes y mayúsculas. Si el nombre
no es único, pide `--archivo` en vez de elegir. `--json` permite automatizar.

Sin consulta, `--archivo` muestra un solo archivo conocido en el mismo límite de
líneas, también SQL, CSS, HTML o Markdown. Si hay ambigüedad, devuelve hasta 8
rutas para elegir, no el listado entero. `--tipo` admite una lista (`js,sql`);
`--docs` equivale a `--tipo docs`. La búsqueda habitual cubre JS, SQL, CSS y HTML;
los tests y la documentación se incluyen solo al pedirlos. `--archivo` filtra
antes de leer y parsear; no hace falta indexar toda la app para abrir una función.
Los inventarios y paquetes de revisión UC quedan fuera de la búsqueda de docs,
pero siguen disponibles al nombrarlos con `--archivo`.

`--referencias` muestra hasta 8 líneas donde aparece el texto y el total encontrado.
Omite la línea de una definición JS conocida con ese nombre, pero incluye cadenas
y comentarios: es una búsqueda textual, no un análisis de llamadas. Usa `--archivo`
para acotar o `--limite` para ampliar. En líneas largas, el fragmento se centra en
la coincidencia en vez de perderla al recortar el principio.

`--clave` lee solo un valor/subárbol JSON de un archivo explícito del repo, con
[JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901): `/scripts/test` o
`/ramos/0/nombre`; `~1` representa `/` y `~0` representa `~`. No evalúa expresiones
ni carga el índice JS. Conserva los límites de líneas/caracteres y admite
`--desde`; las líneas mostradas corresponden al valor formateado, no a la ubicación
en el archivo original. Rechaza rutas externas, carpetas ocultas y enlaces fuera
del repo. No vuelques un inventario entero para leer uno de sus campos.

El índice se guarda en `.cache/indice-js.json`, se invalida por contenido y
versión del parser, y se reconstruye automáticamente. No se versiona. No busca
en duplicados generados, `node_modules`, OCR de terceros, `cursos-uc.js` ni
mallas comprimidas. Para esos catálogos, nómbralos explícitamente con `rg`.
No necesitas leer el índice ni mantener una lista de funciones a mano.

## Carpetas

| Fuente | Temas |
|---|---|
| `src/data/` | colores, universidades, carreras, créditos, pautas por universidad, profesores sugeridos |
| `src/engine/` | reglas/puntajes, descartes, ausencias, cálculo final, meta, adaptador, lector de pautas en programas |
| `src/app/` | estado/normalización, identidad, catálogo, onboarding, navegación, editores, consenso, agentes, ajustes, historial, simulación, calendario, Canvas, iOS; también las fuentes de `herramientas.js` |
| `src/app-session/` | cliente, acceso, errores, correo/clave, OAuth, aislamiento de caché, entrada/salida, sync, legal, MFA |
| `src/marketplace/` | perfil/logo, catálogo, directorio, campañas/métricas, recomendación, centros de alumnos, denuncias, entrada al admin (`admin-entrada.js`), compartir con profes, encuestas |
| `src/profesor/` | paneles de profes y admin, carga diferida: alumnos, editor de anuncios, gráficos, resumen, admin |
| `src/wrapped/` | presentación, hoja, música y compartir del Wrapped, carga diferida (la tarjeta y los datos siguen en `src/render-main/`) |
| `src/render-main/` | Inicio, ficha, evolución, estadísticas, historias del semestre, ficha/calificación del profesor, opiniones de ramos, «Ramos y profes» |
| `src/render-agenda/` | orden, tarjetas, interacciones, resumen, pantalla, horario de la semana, plan de estudio, calendario académico, vista día/mes |
| `src/lector-horario/` | lector de fotos, PDF y calendarios del horario, carga diferida |
| `src/peru/` | palabras, feriados, hora y nombres de evaluación de Perú; carga diferida, solo con una universidad peruana |
| `src/hojas/` | hojas que se abren con un toque: subir programa, calificar ramo y profesor, pegar BuscaCursos; carga diferida |
| `src/optimizador/` | el mejor horario para la toma: motor y pantalla; carga diferida |
| `src/plan-carrera/` | «Planifica tu carrera»: motor, datos, ruta, aviso y pantalla; carga diferida |
| `src/herramientas/` | solo la línea de cierre de `herramientas.js`; el resto de ese bundle vive en `src/app/` |

Las piezas son unidades de edición, no módulos ES independientes. Una función
grande se mantiene completa; un catálogo literal también. No se cortan por una
cantidad arbitraria de líneas. Los catálogos ya generados/compactos, scripts
pequeños, terceros y funciones del servidor conservan su ubicación.

## Editar y probar

```bash
npm run js:watch              # recompila al guardar src/; otra terminal sirve la web
npm run build                 # una sola vez, sin instalar dependencias
npm run build -- --check      # verifica sin escribir ni regenerar
npm test                     # ensambla ANTES de ejecutar toda la suite
npm test -- --resumen         # mismos tests; detalle en .cache/tests.log
npm test -- canvas sync       # solo los archivos cuyo nombre contiene esas palabras
npm test -- --serie           # de a uno (por defecto, uno por núcleo a la vez)
npm test -- --parte=1/3       # un tercio de los archivos (así corre en GitHub)
npm test -- --limite=600      # segundos por archivo antes de cortarlo (300 por defecto)
node tests/mi-test.test.js    # después de build, si quieres correr solo uno
```

Los tests corren en paralelo, así que uno que escriba archivos usa su propia
carpeta (`fs.mkdtempSync`), nunca una ruta fija del repo.

También `npm ci` y `bash bin/preparar-ios.sh` ensamblan. Las
fuentes no se publican ni se empaquetan en iOS. `index.html` y `sw.js` conservan
los assets y el sellado existentes. Para servir localmente: después de `npm ci`,
`python3 -m http.server 8080`; usa watch mientras editas. Comprueba la versión
del código si el service worker sigue entregando una copia anterior.

Watch revisa metadatos cada medio segundo, sin depender de los límites de
observadores del sistema.

El compilador valida todas las fuentes y salidas antes de escribir. Rechaza
fuentes sin declarar, repetidas, faltantes, con sintaxis rota y rutas inválidas.
Cada salida se reemplaza mediante rename y solo si cambió. No sobreescribe un
bundle modificado a mano: pasa primero ese cambio a `src/`. Si quieres descartar
**solo los generados** y reconstruirlos, `npm run build -- --recrear` lo hace
explícitamente. `.cache/js-generados.json` guarda sus hashes para esa protección.

Un bundle nuevo (otra clave en `src/orden.json`) se declara además en
`_headers`, `.gitignore`, la lista `archivos_app` de `deploy.yml` y `sw.js`.

Al agregar una fuente, regístrala en `src/orden.json` en la posición correcta.
Al mover código entre scripts clásicos, revisa sus dependencias y añade una
prueba de arranque: cambiar el orden entre scripts sí puede cambiar la app.

## Ramas anteriores a la separacion

Después de actualizar tu rama con main, git puede mostrar un conflicto
modificado/eliminado en un JS de raíz. **No aceptes eliminarlo sin trasladar tus
cambios**, ni lo vuelvas a versionar. Busca la función equivalente en `src/`,
aplica allí el cambio de tu rama y revisa el diff contra su versión anterior.
Luego quita el bundle del índice con `git rm --cached <archivo.js>`, reconstruye
con `npm run build -- --recrear` y corre la suite. Verifica que todo el cambio de
tu PR esté en las fuentes; los generados nunca son la fuente de verdad.

No hay carriles por persona: cualquiera puede tocar cualquier carpeta de `src/`.
El contenido de `src/data/` se reparte por universidad. La separación en fuentes no
cambia el modelo, almacenamiento, permisos, SQL, métricas ni cálculos. Cuentas
existentes y nuevas reciben el mismo código de la app.

## Entrada de sesión sin ruido

`bash bin/estado.sh` comprueba git, compila y corre la suite completa. Su salida
resume cambios y limita PRs/commits; `--completo` amplía los listados y muestra
tamaños. Guarda la salida del test en `.cache/estado-tests.log`, también si falla,
y devuelve código de error: lee ese registro en vez de ejecutar otra vez.

`--rapido` omite la suite y lo anuncia como **SKIP**, nunca PASS. `--sin-red`
no llama a GitHub ni actualiza remotos y marca las referencias como no verificadas.
Ninguna de estas opciones sustituye los chequeos de entrega de AGENTS.md.

La documentación de contexto empieza en `docs/contexto.md`: abre solo el tema
necesario. Sus antecedentes conservan decisiones y evidencias, con fechas y
estados históricos que se contrastan con git antes de convertirlos en trabajo.
