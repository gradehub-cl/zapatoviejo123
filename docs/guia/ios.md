# La app iOS

> Detalle de [AGENTS.md](../../AGENTS.md). Léelo antes de tocar `ios/`, widgets, la Actividad en Vivo o cualquier cosa solo de la app nativa.

## La app iOS

La app es la misma web metida en Capacitor (`ios/`), más lo nativo: widgets
(`ios/App/GradeHubWidgets/`), Actividad en Vivo (`ios/App/Shared/`) y el puente
`ios/App/App/WidgetsPlugin.swift`. Lo que cambies en `app.js` o `styles.css`
cambia también la app.

**Se trabaja en la rama `ios`**, compartida por Martín y Lucas (acordado el
2026-10-08). Antes de tocar la app, trae lo último: `git switch ios && git pull
--ff-only` (`bin/estado.sh` solo hace `fetch`: avisa que hay algo nuevo, pero no
lo trae). Una tarea de la app sale de `ios` (rama `ms/…` o `li/…`) y vuelve a
`ios` por PR, nunca a `main`. Cada push a `ios` corre los tests y publica la
versión de prueba en https://ios.gradehub.pages.dev. Lo que entra a `main` y
la app necesita se lleva con una PR gemela a `ios` que nombra la original
(«(de #N)»); `node bin/divergencia.js` (está en `main`) dice qué falta (ver
«main ↔ ios» en [colaboracion.md](colaboracion.md)).

El código nativo vigente está en `ios`, no en `main`: `main` tiene una copia
atrasada de `ios/App/` y `android/` (le faltan, por ejemplo, los plugins de Mi
UC, FEN y compartir) y su número de build no es el último. Para ver lo que hay de
verdad: `git show origin/ios:ios/App/App.xcodeproj/project.pbxproj`. Los builds
de las dos tiendas se arman desde `ios`.

**Qué tiene que hacer la persona según lo que toques**, y dilo en la PR:

| Cambias | Llega a su iPhone |
|---|---|
| HTML, JS o CSS | solo, con el push a `ios`: la app armada con `npm run ios:rama` lo carga al abrirse |
| Swift, widgets, `Info.plist`, entitlements, plugins, `capacitor.config.json`, ícono o splash | reinstalando: `npm run ios:rama` y ▶︎ en Xcode |

**Lo que es solo de la app** se marca con `html.app-nativa` en CSS (la pone
`index.html` antes de pintar) y con `enAppNativa()` en JS; la web no debe
cambiar. Un enlace externo se abre con `abrirFuera()` (hoja de Safari: un
`target=_blank` no abre nada en la app). Las hojas toman solas la barra de iOS
(`armarBarraDeHoja`): basta con que la última `.modal-btns` traiga el cerrar
como `.btn-cancel` («Cancelar» o «Cerrar») y la acción como `.btn-confirm`. Las
HIG valen igual que en la web.

**Firma.** Nunca commitees un Team ni un Bundle ID. El proyecto los toma de
`ios/App/Firma.xcconfig`; cada uno pone los suyos en `ios/App/Firma.local.xcconfig`,
que git ignora (el ejemplo está en `Firma.xcconfig`). No elijas el Team en
Signing & Capabilities: Xcode lo escribe en `project.pbxproj`, y si ese archivo
aparece modificado sin que lo hayas tocado, no lo subas. Nunca registres
`cl.gradehub.app` ni `group.cl.gradehub.app.shared` con una cuenta personal. Si Xcode
ofrece «Update to recommended settings», es Cancel. El App Group es
`group.cl.gradehub.app.shared` y no `group.cl.gradehub.app`: ese nombre ya lo
tenía otro equipo de Apple (probablemente un Personal Team de cuando el proyecto
lo traía fijo, antes del 2026-10-08) y no se puede recuperar.

**Compilar y ver:**

```bash
npm run ios:preparar   # mete la web dentro de la app (la que va a la App Store)
npm run ios:rama       # lo mismo, pero la app carga desde ios.gradehub.pages.dev
```

**Antes de Archive:** ejecutar `npm run ios:preparar`, no `ios:rama`, y comprobar
la copia que realmente usa Xcode:

```bash
python3 bin/verificar-build-ios.py
```

El target App ejecuta el mismo verificador automáticamente en cada build
**Release**, incluido Archive. Falla si la configuración copiada
`ios/App/App/capacitor.config.json` contiene `server.url`, si falta la web o si
algún script local de su `index.html` no está empaquetado. La fase usa Python 3
de Xcode/Command Line Tools (`/usr/bin/python3`), sin instalar paquetes ni depender
del PATH de Node. Debug conserva `ios:rama` para probar la rama compartida.
El control no modifica el contenido: ante un error hay que volver a preparar
la app. No equivale a una auditoría de todas las conexiones de red.

En el simulador, sin firmar (`xcrun simctl list devices available` dice cuáles
hay). El DerivedData va fuera de `~/Desktop`: codesign rechaza los atributos que
pone iCloud («resource fork… detritus not allowed»).

```bash
cd ios/App && xcodebuild -project App.xcodeproj -scheme App -configuration Debug -destination 'platform=iOS Simulator,name=<simulador>' -derivedDataPath /tmp/gradehub-dd CODE_SIGN_IDENTITY=- DEVELOPMENT_TEAM= build
```

Para verla sin iniciar sesión: después de `ios:preparar`, quita el `<script>` de
supabase-js de `ios/App/App/public/index.html` (es generado y no se commitea) y
la app abre en modo local. Al terminar, vuelve a correr `ios:preparar`.

**Tests:** `npm test`, como siempre. Los de la app son `ios-fuera-del-deploy`,
`oauth-nativo`, `pantalla-de-carga`, `app-nativa-ios`, `app-nativa-android`,
`widgets-resumen`, `universal-links`, `apple-app-site-association`,
`assetlinks`, `canvas-nativo` e `ios-sin-compras`, entre otros.

## Universal Links de gradehub.cl (#665, #663)

Inventario revisado contra `main` e `ios` el 2026-12-22:

| URL que existe | Fuente | Destino en la app |
|---|---|---|
| `https://gradehub.cl/` | `index.html` (URL pública/canonical) | Pantalla inicial de esta cuenta: Inicio o Clases. |
| `https://gradehub.cl/?profe=ABCD2345` (código sintético; en `main` puede traer `&ramo=SIGLA`) | `linkAlumnosProfesor`, `src/marketplace/alumnos-compartir.js` | Invitación del profesor; primero login y onboarding, luego la hoja existente para elegir qué compartir. No abre datos privados del profesor ni comparte nada por sí sola. |
| `https://gradehub.cl/?dar-clases` | `src/app-session/pantalla-acceso.js` | Entrada de profesor del acceso/onboarding. Con una cuenta existente pide Clases mediante la navegación y sus permisos actuales; nunca convierte una cuenta por URL. |
| `https://gradehub.cl/?desde=calculadora` | CTA de `calculadora.html` | Pantalla inicial; conserva solo la atribución de entrada existente. |
| `https://gradehub.cl/?amigo=usuario` | `linkAmigo`, `src/app/amigos-pantalla.js` | Amigos → Agregar, con ese username. Lo atiende `recibirLinkAmigo`, no el router; espera a la sesión y al onboarding. En la web se responde en `src/app/amigos-invitacion.js`. |
| `https://gradehub.cl/unirse?amigo=usuario` | `linkAbrirAppAndroid`, `src/app/amigos-invitacion.js` | Lo mismo, solo para Android, que no le entrega la raíz a la app. No se comparte: las apps de iPhone anteriores no lo conocen. |
| `https://gradehub.cl/?curso=…` | `linkCurso`, `src/app/ramo-compartir.js` | Un ramo con sus ponderaciones, sin notas ni datos de quien lo manda. Lo atiende `recibirLinkCurso`, no el router; espera a la sesión y al onboarding. El AASA lo excluye para que abra en Safari: la exclusión `curso=*` se saca cuando la versión que trae `ramo-compartir.js` esté en la App Store. |
| `https://gradehub.cl/unirse?curso=…` | `linkAbrirAppAndroid`, `src/app/amigos-invitacion.js` | Lo mismo, solo para el salto a la app de Android. No se comparte. |
| `https://gradehub.cl/?centro`, `?centro=CODIGO`, `?bienvenida=CODIGO` | `src/marketplace/centros.js` | Postular un centro de alumnos, unirse a su directiva y QR de bienvenida. Las apps publicadas hasta la 1.0.4 los perdían, así que por ahora el AASA los deja en Safari; al publicar la versión que los atiende, quitar esas tres exclusiones. |
| `https://gradehub.cl/unirse#<token>` | `src/app/amigos-pantalla.js`; en la web, `unirse.html` | Invitación a un grupo; pide confirmar antes de entrar. También la atiende `recibirLinkAmigo`. |
| `https://gradehub.cl/?centro`, `?centro=CODIGO` y `?bienvenida=CODIGO` | `src/marketplace/centros.js` | **Sin destino propio en la app:** el código se lee de `location.search`, así que en la web funciona, pero en la app el router los trata como Inicio y el código se pierde. |

**No hay links HTTPS compartibles de una clase/anuncio, perfil de Apoyo o
ficha de ramo que abran la app.** El catálogo navega mediante acciones internas; los contactos
van a WhatsApp, Instagram, correo o el sitio externo. Los widgets/avisos usan
`cl.gradehub.app://` (`ramo/<id>`, `simular`, `agenda`, `estadisticas`, `amigos`…),
que abre `abrirEnlaceWidget`. Wrapped comparte una imagen, y Alumnos
exporta un archivo: tampoco son rutas web a interceptar.

El AASA de `.well-known/apple-app-site-association` permite únicamente `/unirse`
y `/`. `/unirse` va primero, porque su token viaja en el fragmento; después
excluye cualquier fragmento no vacío y los
parámetros de auth/recuperación (`code`, tokens, `type`, `state` y errores),
incluso si acompañan `profe`. Apple trata un query item ausente como cadena
vacía: por eso los diccionarios usan `?*`, y los patrones de query completa
cubren también los parámetros vacíos o sin `=`. Un `*` solo en esos diccionarios
excluiría todas las URLs normales por error. El test reproduce esa semántica
([Apple, WWDC19, 6:29](https://developer.apple.com/videos/play/wwdc2019/717/?time=389)).
Todo lo demás, incluidas páginas legales,
`/auth/*`, `/login-callback`, `/cal/*`, `/mcp/*` y la calculadora, queda fuera del
AASA. Un HTTPS desconocido que llegue directamente al manejador nativo va a la
pantalla inicial; eso no amplía las rutas que iOS puede asociar.

El archivo se copia a `dist/` por el mismo `rsync` que `assetlinks.json` y figura
en la lista cerrada del deploy. `_headers` lo sirve como `application/json` en
su URL exacta. No se agrega una redirección. `App.entitlements` declara
`applinks:gradehub.cl`; el único identificador de equipo añadido para la
asociación pública está en el AASA, nunca en el proyecto de Xcode.

`src/app-session/enlaces-universales.js` usa el mismo oyente `appUrlOpen` de OAuth/widgets y consulta
`getLaunchUrl`, con deduplicación del arranque. No registra un segundo oyente
que pueda consumir la vuelta de OAuth retenida por Capacitor; el getter solo
deduplica los HTTPS que este router realmente manejó. Los enlaces privados de
widgets conservan su manejador y esperan la misma comprobación de sesión y
caché; la vuelta OAuth se entrega inmediatamente al acceso. Solo actúa con `enAppNativa()`.
No navega el WebView a la URL entrante ni altera la sesión. Una entrada espera
hasta `showMainApp`, con onboarding terminado, sin recuperación activa, la
misma visita de sesión y `getCacheOwner() === currentUser.id`. Si cambia la
cuenta mientras espera un destino recibido con sesión, lo descarta. La
invitación reutiliza el código pendiente y la hoja de consentimiento
existentes; ninguna nota se comparte automáticamente. Las métricas conservan
solo la etapa existente, sin URL, código ni identificadores.

Está en producción desde #1188. Si cambias el AASA, comprueba tras el despliegue
un HTTP 200 sin redirección y `Content-Type: application/json` en
`https://gradehub.cl/.well-known/apple-app-site-association`. Si cambia el
entitlement, el App ID `cl.gradehub.app` necesita **Associated Domains** en el
portal de Apple y un perfil de firma al día; compila y reinstala. La asociación real requiere el dominio desplegado y
un iPhone; el CDN de Apple puede demorar su actualización. Probar desde un link
en Mail/Mensajes con la app cerrada y abierta, con y sin sesión; no basta
escribirlo en la barra de Safari. Sin app instalada sigue la web existente.

Referencia: [Apple, Supporting universal links in your app](https://developer.apple.com/documentation/xcode/supporting-universal-links-in-your-app):
asociación de dominio y app, validación de parámetros y acciones que no
modifican datos privados por el solo hecho de abrir un link. El puente de
escenas que ya trae Capacitor 8.5.2 entrega la actividad a `@capacitor/app`.
`SceneDelegate` registra el arranque antes de mostrar la ventana, para que el
puente observe el primer `capacitorViewDidAppear` y no pierda la actividad.

## Contrato «Próxima clase» (web y PWA, 2026-11-12)

El horario es privado y opcional en cada ramo activo, dentro del JSON existente:

```js
horario: [{
  id: 'bloque-estable', // identifica el bloque para fusionar ediciones de dispositivos
  dias: ['L', 'W'],    // L M W J V S D; miércoles W, domingo D
  inicio: '08:20', fin: '09:30', sala: 'K201', tipo: 'CLAS'
}]
```

`inicio`/`fin` son horas civiles de `America/Santiago` en formato 24 h `HH:MM`,
con fin posterior a inicio en el mismo día. `sala` y `tipo` son texto libre,
opcionales. Un bloque también puede traer `noVoy: true` (la persona no va a esa
clase) y `cambios`, lo que cambia un solo día, por fecha original:
`{'2026-11-09': {noVoy: true}}` o `{inicio, fin, fecha?, sala?}`. Ambos son
opcionales y hay que conservarlos al copiar un horario (`copiarHorario`). No hay reglas de tipo por universidad. Un ramo antiguo sin el campo
sigue sin él. `[]` indica que la persona borró todos sus bloques; omitir el campo
desde una versión anterior no es una orden de borrado. Al importar un bloque sin
ID se deriva uno estable de su contenido. Copiar un bloque en el editor crea un
ID nuevo. El horario viaja también en los respaldos y el historial, pero solo los
ramos del semestre activo alimentan Inicio y los widgets.

La tabla de módulos UC está en `src/data/horarios.js`, con su fuente oficial:
[Registros Académicos, modulación desde 2023-2, página 1](https://registrosacademicos.uc.cl/wp-content/uploads/2023/05/Estructura-de-modulacion-horaria-desde-2023-22.pdf).
`horarioDesdeModulos(tenant, dias, modulos, {sala,tipo})` convierte únicamente
módulos conocidos: no inventa horas para otro tenant o módulo ni rellena los
recreos entre módulos. Los bloques horarios de las otras universidades están en
`BLOQUES_HORARIO` ([bloques-horarios.md](../bloques-horarios.md)) y solo ayudan a
elegir la hora en el editor. Toda propuesta de horario pasa por la confirmación
de la persona.

**Horario desde la foto (UC, 2026-11-15).** El pantallazo real es «Carga
Académica» de Mi UC: columna Módulo (número y horas), Lunes a Sábado (el sábado
puede salir cortado) y en cada celda solo «SIGLA-» y la sección debajo. **El tipo
va solo en el color de fondo** según la leyenda; **no trae sala**.
`celdasDeFotoHorario(lecturas, existe, tenant)` (`src/app/horario-ocr.js`) ubica
días y filas con las cajas de Tesseract (recta robusta: una hora mal leída no
corre las demás) y lee el tipo muestreando el fondo de la celda contra los
colores de la leyenda de la misma foto, o contra `COLORES_TIPO_UC` si no se leyó.
`leerFotoOcr` guarda una copia de los píxeles antes del blanco y negro. Las horas
salen solo de `horarioDesdeModulos`; sin grilla o fuera de la UC este lector no
propone nada. Las fotos de otras universidades las lee
`src/app/horario-generico.js` (#1443), que toma las horas de la misma foto: ver
[horarios-portales.md](../horarios-portales.md).

**Sala y profesores desde BuscaCursos (#986).** `proponerHorarioDesdeCatalogo`
(`horario-clases.js`) lee la RPC pública `catalogo_uc_secciones_publicas(p_periodo,
p_sigla)` y devuelve celdas `{dia, mod, tipo, sala}` y profesores (sin «Sin
informar»). La foto manda en día, módulo y tipo; BuscaCursos pone la sala, completa
un tipo que no se leyó y lo que no calza se **avisa** en la revisión. Si la RPC no
existe todavía (PGRST202/404), no hay conexión o tarda 6 s, devuelve `null` y la
foto sigue sola, sin sala. Los profesores solo se muestran: no hay campo donde
guardarlos.

La revisión muestra las clases por ramo y permite **Corregir** con la misma hoja de
la ficha (`abrirEditorHorario`). Al aplicar escribe solo `horario`; si el ramo ya
tenía uno, va desmarcado, y si cambió mientras se revisaba, no se pisa. Fixtures
sintéticos (cajas y píxeles) en `tests/horario-pantallazo.test.js`.

**Semana en la Agenda (app y web).** `src/render-agenda/horario-semana.js` agrega
«Evaluaciones | Horario», salvo en cuentas de profesor. Cambiar una clase un solo
día es solo de la app. Lunes a viernes; sábado y domingo solo si hay clases o
evaluaciones. Tocar una clase abre su hoja; «Agregar clase» elige ramo y abre la hoja de su horario.

### Payload aditivo, versión 1

`resumenParaWidgets(ahora)` añade al resumen existente el resultado de
`resumenHorarioClases(ramos, ahora)`, la misma función pura que usa la tarjeta de
Inicio. Ejemplo sintético, generado un lunes a las 08:30 de Chile:

```json
{
  "version": 1,
  "actualizado": "2026-11-09T11:30:00.000Z",
  "zonaHoraria": "America/Santiago",
  "fechaHoy": "2026-11-09",
  "clasesHoy": [
    {
      "id": "ramo-sintetico:bloque-estable:2026-11-09",
      "ramoId": "ramo-sintetico",
      "ramo": "Curso sintético",
      "sigla": "SYN100",
      "fecha": "2026-11-09",
      "inicio": "08:20",
      "fin": "09:30",
      "inicioAt": "2026-11-09T11:20:00.000Z",
      "finAt": "2026-11-09T12:30:00.000Z",
      "sala": "K201",
      "tipo": "CLAS",
      "enlace": "cl.gradehub.app://ramo/ramo-sintetico"
    }
  ],
  "proximaClase": {
    "id": "ramo-sintetico:bloque-estable:2026-11-09",
    "ramoId": "ramo-sintetico",
    "ramo": "Curso sintético",
    "sigla": "SYN100",
    "fecha": "2026-11-09",
    "inicio": "08:20",
    "fin": "09:30",
    "inicioAt": "2026-11-09T11:20:00.000Z",
    "finAt": "2026-11-09T12:30:00.000Z",
    "sala": "K201",
    "tipo": "CLAS",
    "enlace": "cl.gradehub.app://ramo/ramo-sintetico"
  },
  "clasesProximas": [
    {
      "id": "ramo-sintetico:bloque-estable:2026-11-09",
      "ramoId": "ramo-sintetico",
      "ramo": "Curso sintético",
      "sigla": "SYN100",
      "fecha": "2026-11-09",
      "inicio": "08:20",
      "fin": "09:30",
      "inicioAt": "2026-11-09T11:20:00.000Z",
      "finAt": "2026-11-09T12:30:00.000Z",
      "sala": "K201",
      "tipo": "CLAS",
      "enlace": "cl.gradehub.app://ramo/ramo-sintetico"
    }
  ]
}
```

Los tres campos de clases están siempre presentes; las listas vacías son `[]` y
la próxima desconocida es `null`. `sigla`, `sala` y `tipo` pueden ser `null`;
no se deduce una sala a partir de la universidad. No incluyen notas, nombres de
personas ni promedios. `id` identifica una ocurrencia (ramo, bloque, fecha); si
la clase se movió de día, termina en `:<fecha original>`. Se omiten las clases
marcadas «no voy» y las de feriados nacionales (`FERIADOS_CHILE`), y se aplican
los `cambios` de ese día. Al cerrar el semestre las listas van vacías y el
resumen agrega `clasesTerminadas: true`. `conHorario` dice si algún ramo tiene
horario: en un receso `clasesProximas` también viene vacía y no por eso falta.
Al volver a la app después de diez minutos el resumen se manda de nuevo
(`refrescarWidgetsAlVolver`), aunque no se haya guardado nada.

- `clasesHoy`: todas las clases de la fecha chilena de generación, incluso las
  terminadas, ordenadas por inicio, fin y ramo. Inicio muestra solo las que no
  terminaron y oculta la tarjeta si no queda ninguna.
- `proximaClase`: prioriza una clase en curso (`inicioAt <= ahora < finAt`);
  en otro caso, la primera futura. Puede ser de otro día. En empates se elige la
  primera según el orden anterior; las clases simultáneas también permanecen en
  las listas. El fin exacto ya no es «en curso».
- `clasesProximas`: clases que aún no terminan, desde hoy hasta **los próximos
  siete días de calendario chileno, inclusive**. Incluye la clase de dentro de
  una semana aunque hoy ya haya terminado; no repite clases del historial.
- `inicioAt`/`finAt`: ISO 8601 absolutos en UTC, calculados en la app con el
  cambio de hora de Chile. Usarlos para las entradas del timeline. No interpretar
  `HH:MM` usando la zona del teléfono. Una hora civil inexistente al adelantar el
  reloj se omite, sin mover la clase; una hora repetida usa su primera ocurrencia.

No se sube `WIDGETS_VERSION`: el decodificador Swift existente exige `version==1`
y sus `Decodable` ignoran las claves nuevas. Hay seis widgets en
`ios/App/GradeHubWidgets/`: Hoy, Próxima evaluación, Promedio general, Pendientes,
Próxima clase y Hoy en la u; más el control «Calculadora de notas» de iOS 18 y la
Actividad en Vivo de las evaluaciones. El timeline de «Próxima clase» lleva entradas en los inicios, fines y
cambios de fecha. Para avanzar sin abrir la app debe consumir `clasesProximas`,
no quedarse mostrando `proximaClase` de la instantánea. Al agotar el horizonte,
mostrar sin datos recientes y pedir una recarga; no repetir una semana
indefinidamente. Las horas no son eventos de Canvas y no incorporan vacaciones ni
suspensiones que la persona no haya anotado.

«Hoy» muestra la frase de Inicio (`lineaHoyInicio`). Va ya escrita en `hoy.frases`,
cada una con el instante `desde` el que vale; pasado `hoy.hasta` (14 días, 45 sin
ramos) pide abrir la app. Nunca se arma una frase en Swift.

El enlace ya lo abre `abrirEnlaceWidget`; si se borró el ramo lleva a Inicio.
Aplicar privacidad a nombres de ramos y salas en pantalla bloqueada como a las
notas de los otros widgets. Las clases no tienen Actividad en Vivo: la que existe
es de las evaluaciones.

HIG: [Widgets](https://developer.apple.com/design/human-interface-guidelines/widgets)
y [Layout](https://developer.apple.com/design/human-interface-guidelines/layout):
contenido oportuno y breve, jerarquía de próxima clase, enlace al ramo,
controles de 44 puntos y adaptación al tamaño de texto/pantalla.

## Entrar con Apple

La web usa `signInWithOAuth({provider:'apple'})`. La app usa el plugin propio
`AppleSignInPlugin.swift` (AuthenticationServices) y `signInWithIdToken`: JS crea
un nonce aleatorio de 256 bits, manda su SHA-256 a Apple y su valor original a
Supabase. No se guarda el nonce, el identity token ni el código de autorización.
Se debe **reinstalar** el binario: una actualización de la web no agrega el plugin.

El entitlement de App es `com.apple.developer.applesignin = [Default]`; no se
agrega al widget. La firma sigue en `Firma.xcconfig`/`Firma.local.xcconfig`, sin
Team ni Bundle ID escrito en `project.pbxproj`.

Ya está configurado y en uso (cuentas creadas con Apple en producción,
[checklist](../app-store/checklist.md), sección 1). Lo que Lucas configuró con el
equipo Apple Developer de la SpA, por si hay que rehacerlo o renovarlo:

1. Sign in with Apple en el App ID de `cl.gradehub.app` y su provisioning profile.
2. Un **Services ID para la web**, asociado al mismo App ID/grupo de Sign in with
   Apple; dominio `gradehub.cl` y retorno de Apple al callback HTTPS de Supabase
   (`https://lsulsnswzesyekpsvlql.supabase.co/auth/v1/callback`). Así web y nativo
   representan el mismo servicio; comprobar la misma cuenta en ambos.
3. Proveedor Apple en Supabase Auth: **Client IDs** de la app (`cl.gradehub.app`)
   y del Services ID web. Configurar el secreto web generado con Team ID, Key ID
   y la clave `.p8`, exclusivamente en Apple/Supabase: nunca en JS ni git.
   Mantener también el retorno de la app web en la lista de redirect URLs.
4. **Lucas renueva el secreto web antes de seis meses** (puede delegar su ejecución
   a Martín), registra vencimiento y verifica el login web tras renovarlo. La
   clave `.p8` y el JWT de secreto no son lo mismo: la firma genera un JWT nuevo.
   No se programó una renovación automática ni se cambiaron credenciales aquí.

### Revocar Apple al borrar la cuenta (5.1.1(v))

Al borrar una cuenta que entra con Apple, **en la app** se le pide a Apple que
confirme (el mismo `AppleSignInPlugin`, que ahora también devuelve el
`authorizationCode`) y `cuenta-borrado.js` manda ese código de un solo uso a
`functions/apple-revocar.js`. La función verifica la sesión de Supabase, canjea
el código con Apple, comprueba que el Apple ID (`sub`) sea el de la cuenta y
revoca el token. **No se guarda ningún token**, ni hay tabla nueva ni SQL. Si la
revocación falla, la cuenta no se borra y la persona puede reintentar. En la web
no hay cómo pedir ese código sin la librería de Apple: la cuenta se borra igual.

La función necesita tres secretos en **Cloudflare Pages → Settings → Variables
and Secrets** (Production y Preview), nunca en el repo ni en el cliente:

| Variable | Valor |
|---|---|
| `APPLE_TEAM_ID` | `PH6XQV8L2M` |
| `APPLE_KEY_ID` | El Key ID de la llave de Sign in with Apple |
| `APPLE_P8` | El contenido de la `.p8`, con sus líneas BEGIN/END (tipo *Secret*) |

Sin esos secretos la función responde 503 y la app avisa que no pudo
desconectar el Apple ID, sin borrar la cuenta.

Antes de abrir Apple se consulta el endpoint público `/auth/v1/settings`, sin
sesión ni datos personales. Si el proveedor está apagado o no se puede consultar,
la pantalla conserva sus otros métodos y explica el error en español. Esto no
comprueba una clave web vencida ni la configuración del equipo: hay que probarlas.

### Cuentas existentes y siguientes PRs

El correo verificado compartido puede vincular identidades automáticamente en
Supabase; elegir relay puede crear otra cuenta. Nunca se unen cuentas desde el
cliente. Antes de entrar con Apple se aplica el aislamiento de caché existente:
se aparta la copia bajo su dueño original y no se importa a la cuenta nueva.
Volver al dueño permite restaurarla. El nombre recibido por el plugin solo se
manda a `updateUser` si falta `full_name`.

El aviso de cuenta nueva requiere relay, señales de otro acceso y creación dentro
del intento Apple con primer acceso próximo. Supabase no entrega `is_new_user` en
este flujo: se contrastan `created_at`, `last_sign_in_at` y el inicio guardado en
esta pestaña (máximo 15 minutos). No se infiere creación por tener cero ramos.
Sin contexto/fechas fiables no se muestra; un reloj local adelantado puede
suprimirlo. Esta detección solo decide un aviso: **nunca** permisos ni mezcla de
cuentas. Falta validarla con la respuesta real de Apple/Supabase en iPhone.

El borrado de cuenta ya revoca la autorización de Apple desde la app: ver
«Revocar Apple al borrar la cuenta» más arriba. El JWT de Supabase y el identity
token de Apple no sirven para revocar.

También queda aparte «Vincular Apple» en Ajustes con `linkIdentity`, reautenticación
y resolución explícita de dos cuentas con notas: nunca fusionarlas por correo.

Referencias: [Supabase — Apple](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple),
[HIG — Sign in with Apple](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple),
[revocación REST](https://developer.apple.com/documentation/signinwithapplerestapi/revoke-tokens).

## Siri, Atajos y Spotlight

`ios/App/App/Atajos.swift` tiene dos App Intents, «Próxima clase» y «Nota que
necesito», y el `AppShortcutsProvider` con sus frases («¿Qué clase tengo ahora
en GradeHub?», «¿Qué nota necesito en GradeHub?»). Responden sin abrir la app
leyendo el mismo resumen que los widgets: `Resumen`, `Almacen`, `Fechas`,
`Nota` y `Clases` viven en `ios/App/Shared/Resumen.swift`, que compilan los dos
targets, así que Siri elige la clase con las mismas funciones que el widget
«Próxima clase». No calculan nada: `necesitas` ya viene escrito por la app.
Piden desbloquear el iPhone antes de responder
(`authenticationPolicy = .requiresAuthentication`), porque dicen ramos, salas y
notas en voz alta. Son de iOS 17 en adelante.

El proyecto está en inglés (`developmentRegion = en`): las frases van repetidas
en `ios/App/App/es.lproj/AppShortcuts.strings` para que Siri en español las
reconozca. Una frase nueva va en los dos lados. Para probarlas: compila con
`GRADEHUB_BUNDLE_ID=cl.gradehub.app.qa`, abre la app con `-gradehubDemoWidgets`
y toca los atajos en la app Atajos → Apps → GradeHub.

## La app Android

Desde la PR de `android/`, la app de Google Play es Capacitor, igual que la de
iOS, en vez del TWA de `~/code/gradehub-android`. Mismo `cl.gradehub.app`, misma
clave de subida: llega como actualización del TWA. Comparte todo el JS; lo que
existe solo en el iPhone (widgets, Actividad en Vivo, Apple nativo, el gesto de
volver desde el borde) va detrás de `enAppIOS()` / `APP_IOS`. Canvas con token
funciona en los dos (`GradeHubCanvas.java`).
Android es la excepción: sin `getPlatform`, todo cuenta como iPhone.

**Carga siempre desde un servidor**, gradehub.cl por defecto: un cambio de la web
le llega al tiro, como al TWA, y Play solo se toca cuando cambia algo nativo
(`android/`, plugins, `capacitor.config.json`). Por eso un cambio de JS para
Android sirve recién cuando está en `main`.

```bash
npm run android:preparar   # carga gradehub.cl
npm run android:rama       # carga ios.gradehub.pages.dev
npm run android:abrir      # Android Studio
```

Para compilar desde la terminal hace falta JDK 21 (el de Android Studio es más
nuevo de lo que acepta el Gradle de Capacitor 8) y `android/local.properties`
con `sdk.dir`, que git ignora:

```bash
cd android && JAVA_HOME=$(/usr/libexec/java_home -v 21) ./gradlew assembleDebug
```

Lo propio de Android: el botón atrás (`atrasAndroid`: vuelve un paso si la hoja,
el onboarding o el grupo tiene su botón «Volver»; si no, cierra lo de encima como
Escape, sale del ramo, vuelve a Inicio y recién ahí manda la app al fondo) y
los avisos de evaluación, que en Android 12+ van a la hora exacta solo si la
persona permite «Alarmas y recordatorios». Se pide una vez, al activarlos: con
alarmas exactas sin permiso, el plugin abriría esa pantalla con cada nota
guardada.

El WebView de Android no trae `navigator.share` ni guarda descargas. El plugin
`GradeHubCompartir` abre la hoja de compartir del sistema y
`experiencia-nativa.js` define `navigator.share` con él; un archivo armado en el
teléfono se guarda con `guardarArchivo(blob, nombre)`, nunca con un `<a download>`
suelto. Una imagen queda en la galería (`guardarImagen`, desde el versionCode 4 y
Android 10); si no se puede, se abre la hoja. Un binario sin el plugin (hasta el
versionCode 2) avisa y lleva a Google Play.

`gradehub.cl/unirse` abre la app (App Links, `.well-known/assetlinks.json`). La
raíz no: ahí vuelven el login web y la recuperación de contraseña, y Android
antes del 15 no sabe excluirlos por parámetro. Sin red y sin nada en caché se ve
`android/sin-conexion.html`.

**Publicar en Play:** desde la rama `ios`, que tiene el código nativo al día
(`main` se quedó en `versionCode` 2 y sin los plugins de Mi UC y FEN). Sube
`versionCode` en `android/app/build.gradle` si ese número ya se usó en Play y corre
`npm run android:play` en Terminal.app. Arma el `.aab` cargando gradehub.cl, lo
firma con la clave de subida del TWA (`~/code/gradehub-android/gradehub-upload.keystore`,
o `GRADEHUB_KEYSTORE`) pidiendo la contraseña, y se detiene si la firma no es la
de `.well-known/assetlinks.json`. La clave y la contraseña nunca entran al repo.
Antes, lo que la app va a cargar tiene que estar en `main`.
