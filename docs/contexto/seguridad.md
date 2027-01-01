# Seguridad y Supabase

> Las secciones con fecha son registros de ese día; lo que cambió después va
> anotado como «Hoy» (revisado el 2026-12-22). Qué SQL está aplicado en producción
> no se ve desde el repo: compruébalo con una consulta de solo lectura antes de
> darlo por hecho. [Índice](../contexto.md).

### Seguridad · auditoría del 13 de agosto de 2026

La rama `codex/security-hardening` ya está en producción: limpia tokens de
recovery de la URL, evita enumerar correos al registrarse, agrega HSTS, fija
Wrangler con lockfile y pone límites server-side a los reportes.

**Ya hecho, no lo repitas:** `catalog_consensus.sql` aplicado (y borrada la
sobrecarga vieja `catalog_consensus(text,text)`, que contaba filas en vez de
personas distintas), `calendar_feed.sql` aplicado y verificado de punta a punta
(el feed devuelve un `.ics` con 10 eventos y sin notas), `eliminar_mi_cuenta`
aplicado, `user_feedback.sql` aplicado el 2026-08-17. HSTS y CSP verificados en
producción.

`calendar_feed_data` se volvió a aplicar el 2026-08-21 para que devuelva `hora`
(#160). Ojo si hay que reaplicarla otra vez: agregar una columna cambia el tipo
de retorno y Postgres no lo acepta con `create or replace`, así que el archivo
empieza con un `drop function`. Verificado contra el feed real: la evaluación
con hora sale `DTSTART:20260821T123000` —sin `Z` y sin `TZID`, o sea hora local
flotante— y las que no tienen hora siguen siendo de día completo.

**La auditoría se cerró el 2026-10-16** ([#164](https://github.com/gradehub-cl/zapatoviejo123/issues/164)),
así que ya no va antes que el resto de la cola. En el issue están los valores de
Authentication que se dejaron (mínimo de contraseña 8, JWT de 3600 s, rotación de
refresh tokens) y la prueba de aislamiento con dos cuentas, con sus controles.
Para repetirla: `supabase/prueba_aislamiento.sql`. Una prueba anónima devuelve
`[]` y no demuestra nada; vale solo si además cada cuenta **sí** ve lo suyo.

**Recuperar contraseña está probado en producción** (2026-09-06,
[#150](https://github.com/gradehub-cl/zapatoviejo123/issues/150)): el correo llega
por SMTP propio, el cambio de contraseña funciona de punta a punta y la URL no
conserva los tokens. El límite quedó en 30 correos por hora.

**Turnstile está listo y apagado** (#1869, 2026-12-15) para registro, entrada con
correo y recuperar contraseña: `src/app-session/captcha.js` con
`GH_TURNSTILE_SITEKEY` vacía, y `captcha.html` en un iframe con su propia CSP en
`_headers`. **El orden para activarlo importa**:

1. Crear el widget en Cloudflare y poner la key en `main` y en `ios`.
2. Probar en un iPhone real que el token llegue dentro de la app.
3. Publicar la web y una versión de iOS con la key, y esperar a que casi todos
   actualicen: la app 1.0.x no manda token.
4. Recién ahí, activar el CAPTCHA en Supabase.

Activarlo antes en Supabase deja registro, recuperación y entrada con correo
caídos, y falla del lado del servidor, así que ningún test del repo lo atrapa.

**Deuda de hardening, no mezclar con features:** la CSP que manda todavía lleva
`'unsafe-inline'`. Ya no quedan `onclick="…"` en `src/`: las acciones se declaran
con `data-accion` (`src/app/acciones.js`); no agregues handlers en línea. El
deploy publica además una CSP estricta que solo informa (`bin/csp-estricta.js`,
`functions/csp-reporte.js`, evento `csp_violacion`). Antes de exigirla hay que
revisar esos avisos. `innerHTML` se sigue usando mucho: todo texto ajeno pasa por
`esc()`. Mientras la sesión de Supabase viva en storage accesible a JavaScript,
una XSS podría leer notas y actuar como la cuenta aunque `connect-src` limite la
exfiltración.

**MFA:** opcional para estudiantes y obligatorio en el panel de admin, que lo
exige en el servidor (`aal2`, `supabase/administradores.sql`).

**Base de datos:** además de las tres tablas históricas (`user_ramos`, `profiles`,
`catalog_reports`, que no se crean en este repo) hay decenas definidas en
`supabase/*.sql`; esa carpeta es la lista vigente. `user_feedback` no se puede
leer desde el cliente: el INSERT va atado a `auth.uid()`, cada persona recibe solo
el aviso de lo que se solucionó, por RPC, y el panel de admin muestra la bandeja
sin decir quién escribió (`supabase/admin_hoy.sql`). `calendar_feeds` mantiene
cero políticas y acceso solo por RPC. Toda tabla nueva reabre la auditoría RLS y
de borrado — y el `CASCADE` no se da por bueno porque esté escrito: se comprueba
borrando una cuenta de prueba y mirando que no queden filas suyas en ninguna tabla.

- **La RLS de las tres tablas históricas quedó auditada el 2026-08-10 y estaba
  correcta** (`user_ramos`, `profiles`, `catalog_reports`): `rowsecurity` activo y
  doce políticas, todo INSERT con `WITH CHECK`, todo UPDATE con `USING` y
  `WITH CHECK`, siempre atando `auth.uid()` a la columna de usuario. Que SELECT
  y DELETE no lleven `with_check` es correcto, no un hueco. Que las políticas
  estén sobre el rol `public` tampoco: `auth.uid()` es NULL para anon y la
  comparación nunca da verdadero. Esa auditoría no cubre las tablas que se
  agregaron después: cada una se revisa en su PR.
- **Una tabla sin RLS puede quedar abierta a cualquiera** con la clave
  publicable, según sus grants. Con RLS y sin políticas no la lee ningún cliente,
  que es lo que se busca cuando el acceso va solo por RPC. Actívala en el mismo
  archivo que crea la tabla y quita los grants que no use.
- Cualquier tabla nueva con datos de usuario tiene que referenciar
  `auth.users` con `ON DELETE CASCADE`. Sin eso, esos datos sobreviven al
  borrado de cuenta y la política de privacidad pasa a ser mentira sin que
  falle nada. Ver `supabase/eliminar_mi_cuenta.sql`

La cobertura de mallas y pautas está en
[datos-y-motor](../guia/datos-y-motor.md#temas), y las reglas que faltan por
calcular, en [reglas-motor](reglas-motor.md).

### Preparación declarada por el profesor · #976, 2026-11-04

`profesor_alumnos_preparacion` es privada (RLS, sin grants de tabla). Sus FK
compuesta a conexión/propietarios y directas a `auth.users` borran en cascada.
Retirar un ramo compartido elimina también su selección. Las únicas RPC
públicas autenticadas son `preparacion_alumno` y `guardar_preparacion_alumno`:
lectura de ambos participantes y escritura del profesor propietario aprobado,
con panel activo, validando cada evaluación contra `user_ramos` crudo. Helpers
sin permisos de ejecución de cliente. Lectura enlaza futuras en esta tabla;
no hay trigger sobre sync ni escritura en notas del alumno. PGlite cubre
anon/terceros/alumno sin escritura, revocación y borrado/reaplicación.

Límite de identidad: antes de tener `nota.id`, una futura refiere a la casilla
lógica (categoría.id, número, cantidad e inicio). Borrar/recrear la misma casilla
vacía sin cambiar esa forma en una sincronización no es detectable; cambios
intermedios que nunca se leyeron tampoco se reconstruyen. Una marca ya ligada
no pasa a un id nuevo. No se agregaron ids al documento del alumno.

### Notas típicas por evaluación · revisión local 2026-11-03

Propuesta en `supabase/notas_tipicas.sql`: las notas individuales privadas se
conservan después de archivar para calcular referencias anónimas de semestres
anteriores.

**Hoy:** Lucas aprobó el texto de `privacidad.html` el 2026-11-03 y está publicado
(#987). El repo no registra si el SQL se aplicó ni si se marcaron las cuentas de
prueba; ese paso sigue siendo requisito antes de activar la captura.

- `evaluacion_notas` lleva RLS, sin acceso directo para `PUBLIC`, `anon` o
  `authenticated`, y FK a `auth.users ON DELETE CASCADE`. PGlite comprueba la
  eliminación de todas las filas, actuales e históricas, al borrar la cuenta.
- Captura al sincronizar `user_ramos` mediante trigger, sin reescribir su JSON.
  Reutiliza las claves del panel. Solo mira `categorias[].notas[].valor` numérico
  dentro de escala: no promedios de categoría, sombras ni `avgOverride`.
- La captura es de mejor esfuerzo: `notas_tipicas_al_sincronizar` la ejecuta
  dentro de un bloque `EXCEPTION WHEN OTHERS`. Si falla, se revierte solo esa
  captura y se guarda el upsert de `user_ramos`. El aviso lleva `user_id`,
  SQLSTATE y un mensaje fijo; no usa `SQLERRM`, porque puede interpolar notas
  o JSON. No añade detalles del error ni el documento al aviso. PGlite fuerza un
  error después de una escritura parcial y verifica INSERT/UPDATE guardados y
  `evaluacion_notas` idéntica. Una muestra fallida queda pendiente hasta otro
  upsert exitoso: no se reintenta desde el cliente.
- El único reloj es `public.profesor_periodo_actual()` de `profesores.sql`.
  `notas_tipicas.sql` requiere ese archivo y `profesor_alumnos.sql`; elimina la
  copia antigua `notas_tipicas_periodo_actual()` sin CASCADE.
- Cambio de período: una clave activa con captura anterior pero sin archivo
  explícito de ese período/tenant/ramo se retiene, sin copiarla al período nuevo.
  Cubre marzo y agosto y mantiene la retención más allá de ese primer mes,
  incluso si se salta un semestre entero. El historial verificable permite
  capturar una recursada nueva de la misma clave; las claves nuevas no se frenan.
  No añade campos al estado ni una tabla de marcas.
  **Límites:** es conservador: un intento realmente nuevo sin archivo verificable
  puede quedar fuera de las referencias. Sin una captura anterior no hay cómo
  detectar el arrastre; tampoco se corrige un período que el propio historial
  declare mal. No se infiere el semestre por fechas/nombres ni se reetiquetan
  registros. La carga inicial de 2026-2 mantiene su contrato separado.
- Borrar notas o ramos actuales elimina sus filas. Archivar preserva la copia;
  una actualización posterior no borra las referencias de períodos anteriores.
  La carga inicial 2026-2 es idempotente y no borra datos históricos ausentes.
- La única RPC para la app requiere sesión y devuelve clave de evaluación,
  promedio, personas y períodos; nunca ids ni notas individuales. El piso es
  cinco personas por evaluación. Excluye el período actual y futuros. Una
  persona con varias repeticiones pesa una vez en el promedio.
- Funciones internas de captura/reloj/agregado sin permisos de ejecución para
  los roles del cliente; el parámetro de prueba no se expone como RPC pública.
- Las cuentas de profesor, demo, anónimas o marcadas administrativamente en
  `raw_app_meta_data.gradehub_datos_sinteticos=true` se excluyen. Esa marca nueva
  queda propuesta para revisión de Lucas; no se escribe `gradehub_v1` ni se
  deduce una cuenta de prueba por su correo/nombre. Marcar cuentas de prueba
  antes de aplicar el SQL. Los alumnos de ejemplo del panel no se sincronizan.
- Un cambio de marca administrativa excluye las referencias inmediatamente;
  la siguiente sincronización o reaplicación retira su copia privada capturada.
  Pruebas: `tests/notas-tipicas-sql.test.js`, solo fixtures sintéticos.
- Comprobación agregada de solo lectura el 2026-11-03: no se encontraron claves
  `demo`/`sintetico`/`test`/`prueba` en los metadatos de Auth. El esquema solo
  mostró `tutor_perfiles.alumnos_ejemplo`, que controla ejemplos locales del
  panel. No prueba que no existan cuentas de prueba: identificarlas y marcarlas
  es requisito de revisión antes de activar esta captura. No se leyeron
  nombres, correos ni notas, y no se marcó ninguna cuenta.

#### Coste local del trigger de notas típicas

Medición opcional reproducible: `GH_MEDIR_NOTAS_TIPICAS=1 node tests/notas-tipicas-sql.test.js`.
PGlite 0.3.16, sin red ni datos reales: documento de 17.875 bytes, 8 ramos
activos y 2 semestres con 8 ramos cada uno; 120 notas numéricas en total
(40 activas y 80 históricas). Cada upsert cambia una nota. Se mide la sentencia
con `clock_timestamp()` dentro de PostgreSQL, con resolución local de 1 ms;
10 calentamientos y 100 muestras por condición, en 5 bloques alternados.

| Condición | Media | Mediana | p95 | Máximo |
|---|---:|---:|---:|---:|
| Sin este trigger | 0,10 ms | 0 ms | 1 ms | 1 ms |
| Con este trigger | 2,43 ms | 2 ms | 3 ms | 3 ms |

Incremento medio observado: **2,33 ms**; no supera 20 ms en esta medición. No
se introdujeron optimizaciones de rendimiento. Es una medición en memoria/WASM,
no una garantía de latencia del Postgres de producción, su disco o su carga.

### Catálogo UC de secciones · revisión local 2026-11-03

`supabase/catalogo_uc_secciones.sql` prepara dos tablas con RLS: oferta pública
de cursos y lotes temporales de importación. Lucas lo aplicó en producción el
2026-11-15; ese día se comprobó RLS en ambas tablas, que `anon` no lee la tabla
base ni puede consolidar, y que sí ejecuta la RPC pública. No son registros de cuentas y no llevan FK a `auth.users`.

- `anon` y `authenticated` no leen ni escriben las tablas base. El secreto de
  servidor prepara lotes y consolida una corrida completa en una transacción,
  con cantidad esperada y guarda del 70%; una lectura fallida no vacía la base.
- Solo la RPC `catalogo_uc_secciones_publicas` tiene lectura pública. Sustituye
  los nombres de `profesor_ocultos` por «Sin informar», usando la coincidencia
  existente también ante el orden apellido/nombre de Buscacursos. El filtro se
  aplica al leer, sin depender de una nueva corrida. No expone cuentas ni notas.
- `supabase/secciones_pegadas.sql` guarda las secciones que pegan los estudiantes
  (`uc_secciones_pegadas`, RLS sin políticas, FK a `auth.users` en cascada). Se
  escribe con `uc_secciones_pegar` y se lee con `uc_secciones_de_estudiantes`, solo
  con sesión: no dice quién pegó, no publica texto libre y aplica `profesor_ocultos`.
- `supabase/catalogo_uc_areas.sql` (30-12, sin aplicar todavía) guarda sigla y área
  de Formación General: RLS sin lectura directa, solo `service_role` escribe y las
  dos RPC públicas leen a los docentes por `catalogo_uc_secciones_publicas`.
- No se suben HTML/JSON crudos como artifacts ni se imprimen nombres en los
  logs de Actions. El workflow con secreto solo corre en `main`, bajo el
  environment `supabase`; la prueba en otra rama no obtiene secretos.
- Las bajas conservan la sección como no vigente. Los lotes abandonados se
  limpian a los siete días tras una consolidación exitosa. No modifica el
  borrado de cuenta ni las tablas de aportes/calificaciones de profesor.
- PGlite prueba permisos como `anon`, `authenticated` y `service_role`, el
  docente oculto, la reaplicación y el rechazo atómico de cargas incompletas.
  Guía operativa y atribución: [Buscacursos UC](../buscacursos-uc.md).

### Carta al que viene · auditoría preparada, 2026-12-30

`supabase/ramo_cartas.sql`, aplicado el 2026-12-31. Pruebas con PGlite y
varias cuentas en `tests/ramo-cartas-sql.test.js`.

- **Acceso:** `ramo_cartas` y `ramo_carta_lecturas` tienen RLS sin políticas y sin
  permisos para `anon` ni `authenticated`. Todo pasa por ocho RPC con sesión y
  `search_path=''`; las dos del panel exigen administrador con MFA.
- **Quién ve qué:** el autor, su texto, su estado y cuántas personas marcaron «Me
  sirvió». Quien recibe, texto, período y la nota si el autor la mostró. El panel,
  texto, ramo y, si no es coordinado, el profe con quien se tomó; quien recibe solo
  sabe que fue con el suyo. Ninguna respuesta trae `user_id` ni sección.
- **Publicación (2027-01-01, decisión de Lucas):** la que pasa el filtro se publica
  sola. Espera a una persona si toca un tema delicado, si la habían reportado o si
  el equipo ya la quitó. El panel muestra las publicadas y permite quitarlas. Un reporte la esconde de todos hasta decidir de nuevo.
- **Anonimato:** mínimo cinco cuentas con nota final en ese ramo y período.
- **Borrado:** `ON DELETE CASCADE` desde `auth.users` en las dos tablas, y
  «Borrar mi carta». `admin.acciones` guarda el id de la carta, no su texto.

### Calificaciones de ramos · auditoría preparada, 2026-11-03

`supabase/ramo_calificaciones.sql` se aplica manualmente después de
`profesores.sql`. Esta revisión y sus pruebas PGlite son locales: no certifican
la instalación ni ejecutaron SQL en producción.

**Hoy** los pisos son otros (Lucas, 2026-12-16 y 17): opiniones desde 1 y notas
finales desde 3, en `supabase/opiniones_todas_universidades.sql`, que además abre
las opiniones a todas las universidades. Lucas lo eligió sabiendo que con 1 se ve
la respuesta de una persona. `ramo_calificaciones.sql` todavía trae el piso de 5 y
la lista de siete universidades, pero se detiene sin cambiar nada si ese archivo
ya está aplicado.

- Tabla privada con RLS y sin permisos directos para `PUBLIC`, `anon` o
  `authenticated`. Solo cuatro RPC públicas, con sesión, `search_path=''` y
  contexto del ramo/sección/período tomado de `user_ramos`. Los auxiliares y
  la constante del piso no tienen permisos de ejecución para clientes.
- Las cuentas `tipoCuenta='profesor'` no califican. El historial solo habilita
  respuestas si conserva sección, período y universidad verificable por origen
  o cierre; no se añaden campos al estado guardado.
- Solo el autor lee/edita/borra su respuesta por contexto. El resumen para elegir
  ramos no requiere tener el ramo, pero sí sesión, y devuelve solo agregados:
  cinco cuentas distintas como mínimo, tres para una etiqueta. Cada cuenta
  aporta su semestre más reciente, sin inflar n al repetir el ramo.
- Un docente oculto nunca aparece en el desglose. El ramo solo publica si hay
  cinco cuentas sin ese docente; entonces sus opiniones pueden contribuir al
  total general. La receta manual de supresión está en el SQL y debe ejecutarse
  antes de eliminar los aportes que permiten asociar el docente.
- FK `user_id -> auth.users ON DELETE CASCADE`. El test borra una cuenta
  sintética y comprueba cero filas residuales, además de cerrar el agregado si
  el borrado deja el grupo bajo el piso. No hay datos en Storage que limpiar.
- Validación: `tests/ramo-calificaciones-sql.test.js` cubre permisos positivos y
  negativos, contexto, privacidad, roles, docencia, edición/borrado, reaplicación
  y cascada. `tests/ramo-calificaciones-cliente.test.js` verifica contrato de
  etiquetas, aviso local por cuenta/ramo/período y búsqueda sin la nueva RPC.

### Conexión Canvas para el agente · 2026-11-11, retomada 2026-12-10

Varias universidades (UC, UAndes, UDD): el host sale de una lista cerrada en
`functions/canvas-conexion.js` y en el SQL, y va en la AAD del cifrado. Las
lecturas del MCP no aparecen hasta que Pages tiene `CANVAS_TOKEN_KEY`.
El código está en `main` desde el 2026-12-11 (#1668) y `privacidad.html` ya lo
explica. SQL `supabase/canvas_conexion.sql` sin aplicar hasta el ok de
Lucas. Pages usa la clave publicable y el JWT o vínculo MCP vigente.
Las RPC de lectura solo entregan metadatos hasta que Pages demuestra posesión
de una capacidad derivada por cuenta y versión. La base guarda su huella SHA-256.
El cifrado, el IV y la prueba de Pages quedan fuera de las respuestas al cliente.
Las filas antiguas de preview necesitan reconexión para obtener el verificador.

| Tabla propuesta | Acceso directo | Dueño por RPC | Borrado de cuenta |
|---|---|---|---|
| `canvas_conexiones` | RLS, sin políticas ni grants de cliente | JWT propio o token de agente vigente | FK a `auth.users ON DELETE CASCADE` |
| `canvas_conexion_intentos` | RLS, sin políticas ni grants de cliente | JWT propio; 5 POST por ventana de una hora | FK a `auth.users ON DELETE CASCADE` |

`tests/canvas-conexion.test.js` comprueba ambas FK en Postgres local, permisos
reales con A/B/anon, renovación de ventana y errores sin secretos. Desconectar
no reinicia el límite. No se modifican notas ni estados académicos existentes.
Antes de habilitar: aprobación SQL de Lucas, instalación manual y prueba con
cuentas sintéticas aisladas, más revisión legal/términos de #1063. La PR de
Ajustes debe sugerir 30 días (máximo 90) y enseñar a revocar también el token en
Canvas: Cuenta → Configuración → Integraciones aprobadas. La revocación directa
por API queda pendiente de evaluar en esa PR, fuera de la lista GET de esta.
