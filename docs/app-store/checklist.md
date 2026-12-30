# Checklist hasta TestFlight y App Store

> **Estado al 22-dic-2026: la app ya está publicada en las dos tiendas.** App
> Store: 1.0 el 9-dic y **1.0.3** el 18-dic (build **25** en `ios`). Google Play:
> 2.0.0, con última actualización del 30-nov. Lo de abajo es el registro del
> camino a la 1.0, con sus fechas; las casillas sin marcar de las secciones 0 a 4
> son de ese envío y nadie las cerró aquí, no son tareas para el próximo build.
> Para un build nuevo sigue la skill
> [preparar-build-ios](../../.claude/skills/preparar-build-ios/SKILL.md).
>
> Sigue abierto, sin evidencia de que se haya hecho: el «manual linking» de #1282
> (sección 1), renovar el secreto de Entrar con Apple antes de seis meses, la
> prueba real de los avisos push de Amigos y de los links en un iPhone (sección 5),
> y en Google Play el `versionCode` 3 y los links de gradehub.cl (sección 6).

> Escrito el 13-nov-2026 (Hark, #1117); rescatado y
> puesto al día el 15-nov en `ios`. **Revisado el 26-nov-2026** contra
> `origin/main` (5c826e9c), `origin/ios` (7e631386), el estado de los PR y
> lecturas de la base de producción; lo que se marcó ese día dice con qué se
> comprobó. App Store Connect y Apple Developer no se pudieron mirar: lo que
> depende de ellos sigue sin marcar. Marca quién hace cada
> paso: **[Lucas]** = requiere su cuenta de Apple Developer / Supabase / Xcode;
> **[tras merge]** = queda listo con este PR y solo hay que copiarlo a App Store
> Connect; **[código]** = falta un cambio en el repo.

Datos fijos: Team ID **PH6XQV8L2M** (GradeHub SpA) · bundle **cl.gradehub.app**
(widget `cl.gradehub.app.widgets`) · App Group **group.cl.gradehub.app.shared**
· Services ID web **cl.gradehub.web** · App Store Connect Apple ID **6834207639**
· versión **1.0**. Al 7-dic, el último build subido era el **14** (5-dic); del 10 al 13 quedaron
reemplazados. El **15** (5-dic, sobre `ios`) es el 14 más lo que entró a `main`
ese día (#1512–#1516 y el redondeo de la nota final #1517/#1518). El de
lanzamiento es el **17** (sección 0).

## 0. Lanzamiento (7-dic): lo que falta, en orden

Plan rehecho el 7-dic contra `origin/ios` (6aed122), `origin/main` y los
requisitos de Apple publicados ese día. El build de lanzamiento es el **17**:
todo lo de `ios` y `main` al 8-dic. El 16 ya existe en App Store Connect
(Transporter lo rechazó el 8-dic por número repetido) y no trae lo último, así
que no se elige. El 15 tampoco se subió.

Requisitos de Apple comprobados el 7-dic
(<https://developer.apple.com/support/upcoming-requirements/>):

- Desde el 28-abr-2026 todo build se compila con **Xcode 26 o posterior y el
  SDK de iOS 26**. El Mac de Martín tiene Xcode 27: cumple.
- Desde el 9-sep-2026 la app debe apuntar a iOS 13 o más: `ios` usa 15 (app) y
  17 (widgets). Cumple.
- Clasificación por edad con el cuestionario nuevo (vigente desde el
  31-ene-2026): se responde en App Information; ver `age-rating.md`. Amigos no
  cambia las respuestas: no hay chat ni feed.
- Capturas: App Store Connect hoy pide como mínimo la de **iPhone con Dynamic
  Island, pantalla mediana** (1206×2622 o 1179×2556); la grande (1320×2868)
  es opcional. Para no depender del escalado de Apple se suben las dos: `app-store/capturas-6.9/`
  (1320×2868) y `app-store/capturas-6.3/` (1206×2622, las mismas reducidas),
  en los archivos del proyecto. Sin canal alfa: cumplen.
- Borrar la cuenta desde la app (5.1.1(v)) y Entrar con Apple (4.8): están.
- UE: la app no se publica en los 27 países (decisión de Lucas), así que no
  se pide el estatus de «trader» de la DSA.

### Paso a paso

1. **[Claude]** Cerrar el pulido en `ios` y abrir «iOS: build 17», que sube
   `CURRENT_PROJECT_VERSION` a 17 en los cuatro targets y actualiza la nota al
   revisor de `ficha.md`. Si en App Store Connect ya existe un 17, usar el
   siguiente número libre.
2. **[Martín, en su Mac]** En `ios` al día: `npm ci` → `npm run ios:preparar`
   → `python3 bin/verificar-build-ios.py` → Xcode → Archive (Any iOS Device).
   **Firma de la SpA:** los dos targets con Team **PH6XQV8L2M (GradeHub
   SpA)** y bundle `cl.gradehub.app`; en Organizer el archive debe decir ese
   Team y no la cuenta personal (el 12 salió con la personal y hubo que
   rearmarlo). Exportar el `.ipa` y subir **GradeHub-1.0-17** con Transporter.
   Ícono `.icon` de Icon Composer: opcional, el PNG actual sirve.
3. **[Martín/Lucas, Supabase y Apple]** Antes de enviar (ver decisiones al
   final del plan):
   - Avisos push de Amigos: **ya están montados** (21-nov). Falta la prueba
     de punta a punta, que nunca se ha hecho: ver sección 5.
   - Cuenta demo al día: sus evaluaciones tenían fechas de noviembre (la nota
     al revisor dice «30 Nov»), así que en diciembre la Agenda y los widgets
     salen vacíos. Mover a fechas de las próximas semanas el Examen de
     Cálculo II y la Tarea 3 de Introducción a la Programación, y anotar la
     fecha nueva en la nota al revisor.
   - Amigos en la cuenta demo: un username, un amigo con horario (otra cuenta
     sintética de la misma universidad, que no sea la de borrado) y un grupo.
4. **[Martín/Lucas, iPhone con TestFlight]** Probar el 17 antes de enviar:
   entrar con una cuenta existente y ver sus ramos y notas; una nota en el
   iPhone y otra en la web en la misma evaluación (#1451); onboarding completo
   con una cuenta nueva de prueba (barra de avance, buscador sin
   autocorrector, #1521); Amigos (agregar por username, grupo, denunciar y
   bloquear); «Subir programa (PDF)» con un PDF de prueba; la calculadora del
   Centro de control; cambiar una clase solo un día en la Agenda (#1493); el
   vidrio con Reducir transparencia; borrar una cuenta de prueba que tenga un
   PDF subido.
5. **[Martín/Lucas, App Store Connect]** En la versión 1.0:
   - Elegir el build 17.
   - Notas al revisor: el texto de `ficha.md` con el reemplazo del párrafo
     «Ads» y los párrafos del build 17 (incluye Amigos). Credenciales de las
     dos cuentas demo solo en Sign-In Information.
   - Capturas: las 5 de 6,9" y las 5 de 6,3".
   - Age Rating: responder el cuestionario según `age-rating.md` (sale 4+).
   - App Privacy: ya cargada el 23-nov; revisar que «Other User Content»
     mencione el programa en PDF y Amigos (no agregan tipos de dato nuevos).
   - Precio gratis; disponibilidad sin los 27 países de la UE.
   - App Review Information: contacto y cuenta demo.
   - Ficha (nombre, subtítulo, descripción, palabras clave, URLs): `ficha.md`.
6. **[Martín/Lucas]** Enviar a revisión con **publicación manual**. Al
   aprobarse, publicar cuando estén listos (por ejemplo, junto con el aviso a
   los usuarios de la web).
7. **[Después]** Google Play (sección 6). Agendar la renovación del secreto de
   Entrar con Apple en Supabase (vence cada 6 meses; si vence, nadie entra
   con Apple).

### Decisiones para Martín (con recomendación)

- **Avisos push de Amigos:** decidido el 7-dic: van activos en la 1.0. Ya
  están montados; falta la prueba de punta a punta (sección 5).
- **Cuenta amiga de la demo:** crear una tercera cuenta sintética «Revisión
  Apple · amigo» (recomendado) en vez de usar la de tester, que es compartida.
- **TestFlight externo:** saltarlo para la 1.0 (recomendado) y enviar directo a
  revisión tras la prueba interna; la Beta App Review suma uno o dos días.
- **Publicación:** manual (recomendado), para elegir el día del anuncio.

<details>
<summary>Historial de la sección 0 hasta el 5-dic (builds 11 a 15)</summary>

### Lanzamiento (30-nov a 5-dic)

El build de lanzamiento pasa a ser el **14** (5-dic): es el 13 del 3-dic más lo
que entró a `ios` hasta el 5-dic (Amigos #1508, onboarding «Otra institución»
#1501, mallas #1498/#1499, programa en PDF en la ficha #1509), con otro número
por si ya se subió un 13. El 13 sumaba al 12 lo que entró
después (nota necesaria #1484, programa en PDF #1480/#1481/#1488, motor y
programas de Medicina y LICC UC #1490, anuncios de Apoyo #1492), saca
nuestros nombres de la app (#1491) y deja cambiar una clase solo un día en la
Agenda (#1493). El 12 no se envía. Antes, el 12 había reemplazado al 11: el 11 no trae dos arreglos que
entraron a `main` el 30-nov (#1451, sync de la misma evaluación en dos
dispositivos; #1452, escala USM), que llegaron a `ios` con #1455. El 12 suma
además el vidrio de iOS 26 en barras, botones de barra y hojas (#1459).
El 11 no se envía.

- [ ] **[Martín]** En `ios` al día: `npm ci` → `npm run ios:preparar` →
      `python3 bin/verificar-build-ios.py` → Archive (Any iOS Device) → exportar
      el `.ipa` y subir **GradeHub-1.0-14** con Transporter.
- [ ] **[Martín]** Ícono: armar `AppIcon.icon` en Icon Composer con las tres
      capas del logo (fondo #111113) y reemplazar el `AppIcon.appiconset`
      antes de Archive. Opcional: si no está listo, el 14 puede ir con el PNG actual.
- [ ] **[Lucas]** En App Store Connect, elegir el build 14 en la versión 1.0 y
      reemplazar el párrafo «Ads» de las notas al revisor por el de
      `ficha.md` («Build 1.0 (14)»): el build lleva la versión B y la nota
      cargada describe un interruptor que en este build no existe.
- [ ] **[Lucas]** Subir las 5 capturas de 6,9" (1320×2868, datos sintéticos).
      Están en los archivos del proyecto de Claude, `app-store/capturas-6.9/`.
- [ ] **[Lucas/Martín]** Probar el build 14 en un iPhone con TestFlight antes
      de enviar: entrar con una cuenta existente y comprobar que están sus
      ramos y notas, poner una nota en el iPhone y otra en la web en la misma
      evaluación (#1451), «Subir programa (PDF)» con un PDF de prueba, la
      calculadora y su control del Centro de control, en la Agenda tocar una clase
      y cambiarla solo ese día (#1493), el vidrio con Reducir
      transparencia activado, y borrar una cuenta de prueba que tenga un PDF subido.
- [ ] **[Lucas]** Enviar a revisión con publicación manual.
- [ ] **[Martín]** Google Play: ver la sección 6.


</details>

## 1. Antes del primer build

- [x] App Group `group.cl.gradehub.app.shared` registrado y asignado a los dos
      App ID (hecho por Lucas, 13-nov, issue #1116).
- [x] El repo usa `group.cl.gradehub.app.shared` (#1111, mergeada en `ios`).
- [x] `ITSAppUsesNonExemptEncryption = NO` en `ios/App/App/Info.plist` (#1127).
- [x] Partió solo en iPhone (`TARGETED_DEVICE_FAMILY = 1`, #1131); desde el 7-dic
      es iPhone y iPad (`"1,2"`).
- [x] **[código]** Entrar con Apple (guideline 4.8): #1112, y revocar con Apple al borrar la cuenta: #1133.
- [x] **[Lucas]** Developer → Certificates, IDs & Profiles → **Keys** → crear una
      key con **Sign in with Apple** habilitado, asociada al App ID primario
      `cl.gradehub.app`. Descargar el `.p8` (se baja una sola vez) y anotar el Key ID.
      (Este y los dos siguientes: el 26-nov hay cuentas creadas con Apple en
      producción, así que la llave, el Services ID y el proveedor funcionan.)
- [x] **[Lucas]** Developer → Identifiers: App ID `cl.gradehub.app` con la
      capability **Sign in with Apple**; Services ID `cl.gradehub.web`
      configurado con el dominio `gradehub.cl` y el return URL de Supabase
      (`https://<proyecto>.supabase.co/auth/v1/callback`).
- [x] **[Lucas]** Supabase → Authentication → Providers → **Apple**: activar,
      Client IDs `cl.gradehub.web` (web) y `cl.gradehub.app` (nativo), Team ID
      `PH6XQV8L2M`, Key ID y el contenido del `.p8` para generar el secret.
      (Recordatorio: el secret de Apple vence cada 6 meses; agendar renovación.
      Si vence, nadie entra con Apple.)
- [ ] **[Lucas]** Supabase Auth: activar «manual linking» y aplicar el SQL y la
      función del arreglo de cuentas Apple (pendiente de #1282).
- [ ] **[Lucas]** Probar en el simulador/dispositivo: login con correo, Google
      y Apple; widgets leen el App Group nuevo.

## 2. Build 1.0 (1) a TestFlight

- [x] **[Lucas]** `git pull` en `ios` → `npm ci` → `npm run ios:preparar` (build 1.0 (1), 15-nov).
- [x] **[código]** El build Release/Archive verifica la configuración copiada y
      los recursos web con `bin/verificar-build-ios.py` (#1190).
- [ ] **[Lucas]** Antes de Archive: `npm run ios:preparar` →
      `python3 bin/verificar-build-ios.py`. No usar `ios:rama` para enviar a Apple.
- [ ] **[Lucas]** Xcode → target App y GradeHubWidgets: firma automática con el
      Team PH6XQV8L2M (sin commitear el Team; ver `docs/guia/ios.md`), Product →
      **Archive** con esquema App, destino «Any iOS Device».
- [x] **[Lucas]** Organizer → Distribute App → App Store Connect → Upload.
      Desde el Mac de Martín la subida por Xcode falla
      (`Actor/relationships/providerId`, Xcode 27.0): ahí se exporta el `.ipa` y
      se sube con **Transporter**. Así subió la 1.0 (6) el 24-nov.
- [ ] **[Martín]** Subir con Transporter el build de lanzamiento (sección 0).
      La 8 y la 9 ya se subieron (26 y 29-nov).
- [ ] **[Lucas]** Esperar el procesamiento; con `ITSAppUsesNonExemptEncryption`
      no debería preguntar por cifrado.
- [x] **[Lucas]** TestFlight → grupo interno (Lucas, Martín) → probar.

## 3. TestFlight externo

- [ ] **[tras merge]** Test Information: copiar de `docs/app-store/testflight.md`.
- [x] **[documentación]** Guion de las dos cuentas y recorrido del revisor en
      `cuenta-demo.md` y `ficha.md` (#1192). No se crearon cuentas.
- [ ] **[Lucas]** Aprobar la exclusión preventiva de métricas de #1192, crear
      las dos cuentas según `cuenta-demo.md` y guardar sus credenciales solo
      en App Store Connect. (El 26-nov `admin.cuentas_excluidas_metricas` tiene
      2 filas: confirmar que son las demo y no otras.)
- [ ] **[Lucas]** Grupo externo → agregar build → enviar a Beta App Review.

## 4. Ficha y envío a App Review

- [ ] **[tras merge]** App Information: nombre, subtítulo, categoría Educación,
      URL de privacidad (`ficha.md`).
- [ ] **[tras merge]** Versión 1.0: texto promocional, descripción, palabras
      clave, URLs de soporte y marketing, notas al revisor (`ficha.md`, en inglés).
- [x] **[código]** En la app no se compran campañas (3.1.1): #1161.
- [x] **[código]** Interruptor «Usar mis notas para elegir anuncios» (5.1.2 / 2.5.18): #1163, mergeada.
- [x] **[código]** Versión B (#1166): anuncios sin notas en la app. Entró a
      `ios` el 29-nov (#1442) por decisión de Martín, así que el build 14 va
      **sin** recomendaciones en Inicio; cambia lo decidido por Lucas el 23-nov
      (enviar con los anuncios por notas). Volver atrás es revertir `aad43205`
      en `ios` y rearmar. La nota al revisor para este build está en `ficha.md`.
- [x] **[tras merge]** App Privacy: cargar las etiquetas de `privacidad.md`
      (tracking: No). Lucas las cargó el 23-nov y calzan con
      `PrivacyInfo.xcprivacy` (#1267), según su comentario en #665.
- [ ] **[tras merge]** Age Rating: cuestionario según `age-rating.md`.
- [ ] **[Lucas]** Decidir si se fuerza 13+ (ver `age-rating.md`).
- [x] **[código]** «Denunciar o bloquear» en anuncios, perfiles y opiniones (guideline 1.2): #1137.
- [x] **[código]** Ajustes a `privacidad.html` para iOS: #1191; auditoría de
      Canvas, MCP y Apple en `privacidad.md` (#1193).
- [x] **[Lucas, tras merge #1191]** Comprobar política publicada. El 26-nov
      `gradehub.cl/privacidad` dice «Última actualización: 23 de noviembre de
      2026» y trae el párrafo «En la app» (#1293) y las filas de Amigos.
- [ ] **[Lucas]** Cerrar las verificaciones pendientes de `privacidad.md`
      (tablas base creadas desde el Dashboard).
- [x] **[código]** La política ya nombra iPhone y Android al explicar que la
      analítica parte después de iniciar sesión, y trae la fila del programa en
      PDF (30-nov).
- [ ] **[Lucas]** Capturas de 6,9" y, desde que la app corre en iPad (7-dic), de
      **iPad 13"** (2064×2752 vertical; Apple las exige si la app corre en iPad).
      Las 5 de iPad están en los archivos del proyecto, `app-store/capturas-ipad-13/`.
      Ojo: una vez publicada con iPad, Apple no deja quitarlo en versiones nuevas.
- [ ] **[Lucas]** Precio: gratis. **Disponibilidad: todos los países menos los
      27 de la Unión Europea** (decisión de Lucas; evita las obligaciones de
      «trader» de la DSA). Revisar también que no quede marcado ningún país de la
      UE al agregar regiones nuevas.
- [ ] **[Lucas]** App Review Information: contacto (Lucas Irarrázaval;
      teléfono y correo solo en App Store Connect) y cuenta demo.
- [ ] **[Lucas]** Enviar a revisión; publicación manual recomendada para la 1.0.

## 5. Amigos (si va en este envío)

Ya está en `main` y en `ios`. La pestaña aparece solo en la app nativa
y solo cuando su SQL está aplicado; sin SQL, la app queda como estaba.

- [x] **[Martín]** Aplicar en producción, en este orden, después de
      `administradores.sql`: `supabase/amigos.sql`, `supabase/amigos_grupos.sql`,
      `supabase/amigos_notas.sql`, `supabase/amigos_calendario.sql` y
      `supabase/amigos_avisos.sql`. Desde su Mac:
      `node bin/sql-produccion.js aplicar supabase/amigos.sql supabase/amigos_grupos.sql supabase/amigos_notas.sql supabase/amigos_calendario.sql supabase/amigos_avisos.sql`
      (un clic por archivo), o pegándolos en el SQL Editor. Comprobar con
      `node bin/sql-produccion.js consultar "select count(*) from pg_proc where proname in ('amigos_estado','mis_grupos','amigos_notas_estado')"` → 3.
      (Desde la nube no se puede: no hay token y quitar el clic de confirmación
      quedó descartado.) El 26-nov esa consulta da 3 y también existen
      `grupo_calendario` y `registrar_dispositivo`.
- [x] **[Martín]** `supabase/amigos_notas.sql` se reaplicó después de #1268:
      el 30-nov `amigos_notas()` en producción usa `amigos_misma_u`.
- [x] **[código]** Pantalla en el panel de admin para las denuncias de usuarios.
- [x] **[Lucas]** Avisos push montados el 21-nov (llave `A9PZ8Y5P7W`, función
      y secreto en Vault; `supabase/functions/avisos-push/LEEME.md`).
      Comprobado el 7-dic en producción, solo lectura: 6 iPhones registrados
      (5 cuentas, el último ese día), disparador `avisos_push` activo, secreto
      `avisos_push_secreto` en Vault y la función `avisos-push` activa con
      `verify_jwt` apagado. `avisos_salientes` vacía es lo normal: la función
      borra cada fila al mandarla.
- [ ] **[Martín]** Prueba de punta a punta, que **nunca se ha hecho**: desde
      el 27-nov no ha habido una amistad, invitación ni sala nueva, así que la
      función no se ha llamado nunca y no hay ninguna respuesta de Apple
      guardada. Con el build 17 de TestFlight y «Avisos de Amigos» activado en
      un iPhone, mandarle a esa cuenta una solicitud de amistad desde otra
      cuenta de prueba (en la web sirve). Debe llegar el aviso. Justo después
      (pg_net guarda las respuestas unas 6 horas):
      `node bin/sql-produccion.js consultar "select status_code, left(content::text,200), created from net._http_response order by created desc limit 5"`
      → `{"ok":true,"status":200}`. Si dice `BadDeviceToken`, el secreto
      `APNS_SANDBOX` quedó en 1 y hay que borrarlo (TestFlight y App Store usan
      producción); ojo que con ese error la función borra el token del
      iPhone, así que hay que volver a activar el interruptor. Si dice
      `llave APNs`, faltan o están mal `APNS_KEY_ID`/`APNS_P8`.
- [ ] **[Lucas/Martín]** Compilar en Xcode y probar en un iPhone: el widget
      «Hoy en la u» (pequeño, mediano, grande y bloqueo) y los avisos. Se
      escribieron sin poder compilar.
- [ ] **[Lucas]** Cuenta demo para App Review con username, un amigo con horario
      y un grupo; anotarlo en `cuenta-demo.md` y en la nota para el revisor.
- [x] **[Lucas]** Publicar `privacidad.html` con las filas de Amigos antes del
      envío (llega a la web con el merge a `main`). Publicada; ver sección 4.
- [ ] **[tras merge]** App Privacy: Amigos no agrega tipos de dato; revisar las
      filas actualizadas en `privacidad.md` (Name, Other User Content, User ID).
- [x] **[código]** Universal Links (#663): #1188, mergeada. El 26-nov el
      archivo de asociación publicado en gradehub.cl cubre Inicio, `?profe=`,
      `?dar-clases` y `?amigo=`.
- [ ] **[Lucas]** Probar en un iPhone con TestFlight que `?amigo=` y `?profe=`
      abren la app desde Mensajes y Mail, y que antes de iniciar sesión no
      salen peticiones a Google Analytics ni a PostHog.
- Segunda versión (decidido por Lucas, 2026-11-20): Amigos parte solo dentro de
  la misma universidad. Lo único entre universidades que vale la pena es un
  calendario de pruebas en un grupo para ver cuándo pueden juntarse; turno y
  almorzar entre U se descartaron.

## Notas

- GitHub Actions volvió a correr: el 26-nov los checks de los PR y el deploy
  pasan normal. (El 13-nov los minutos de la organización estaban al 100 %.)
- La app nunca ha escrito en `errores_app` (0 filas con plataforma `app` al
  26-nov). El código está cubierto por `tests/errores-app.test.js`, pero falta
  forzar un error con una cuenta de prueba en TestFlight para confirmar que el
  reporte llega antes de tener usuarios ahí.
- Nada de este checklist toca `main`, App Store Connect ni Supabase por sí solo.

## 6. Google Play (Android)

La ficha, el cuestionario y la seguridad de los datos para Play Console no están
en el repo: viven en `~/code/gradehub-android/play-store/FICHA.md`, en el Mac de
Martín (puesta al día el 26-nov para la versión Capacitor y Amigos).

- [x] **[código]** `android/` con Capacitor (#1251, #1254, #1309). versionCode
      **3** desde el 9-dic: el `.aab` del 24-nov (versionCode 2) no trae lo
      nativo del 24 y 28-nov (Canvas en Android, PDF original). Si el 2 nunca
      se subió a ningún carril, igual sirve el 3: Play solo pide que suba.
- [x] **[código]** `main` al día con `ios` (#1615, 9-dic). La app Android carga
      gradehub.cl, así que recibe lo del build 17 de iOS (horario desde foto,
      programa desde fotos, editor de ponderaciones, sala de la prueba, Amigos,
      Wrapped) apenas se mergea, sin pasar por Play. iPad, widgets, Actividad en
      Vivo y Apple quedan detrás de `enAppIOS()`.
- [x] **[Martín]** Subir la versión Capacitor a Producción: Play muestra la 2.0.0,
      actualizada el 30-nov.
- [ ] **[Martín]** Subir el `versionCode` 3: la página pública no muestra una
      actualización posterior al 30-nov; confirmar en Play Console si ya se subió.
      Armar el `.aab` en su Mac desde `ios` con `npm run
      android:play` (pide la clave de subida; se detiene si la firma no calza
      con `assetlinks.json`) y subirlo a Producción. No se compiló en la nube
      (sin SDK de Android): es la primera compilación tras el cambio.
- [ ] **[Martín]** Volver a pegar en Play Console lo que cambió en `FICHA.md`:
      instrucciones al revisor, cuestionario de contenido (ahora hay Amigos) y
      seguridad de los datos (PostHog, fotos de profesores, Amigos). Además,
      desde el 30-nov: **Archivos y documentos** (el programa en PDF o en fotos
      que la persona elige subir; se guarda y lo lee la IA de Anthropic como
      proveedor de GradeHub, no es «compartir»), recogido, opcional, para
      funcionalidad. El horario desde una foto se lee en el teléfono
      (Tesseract) y no se declara. La sala de la prueba entra en «Otro
      contenido del usuario», que ya está. Detalle en `privacidad.md`.
- [ ] **[Martín]** Política de privacidad en Play: `https://gradehub.cl/privacidad.html`
      (nombra a Anthropic y a GradeHub SpA desde #1567). Si la cuenta de
      desarrollador de Play es personal, revisar que el nombre del
      desarrollador y el de la política calcen (GradeHub SpA).
- [ ] **[Martín]** «Alarmas y recordatorios»: la app pide el permiso de alarmas
      exactas para los avisos de evaluaciones. Si Play Console pregunta por él
      en Contenido de la app, la respuesta es «recordatorios que la persona
      programa» (calendario/agenda).
- [ ] **[Martín/Lucas]** Cuenta de prueba para Google con username, un amigo con
      horario y un grupo (la misma receta de `cuenta-demo.md`).
- [ ] **[Martín/Lucas]** Probar en un teléfono Android real: actualizar encima
      del TWA, entrar con Google, los avisos de evaluaciones y qué muestra sin
      internet. Hasta ahora solo se probó en el emulador.
- [ ] **[código]** `AndroidManifest.xml` no declara los links de gradehub.cl
      (`autoVerify`): `?amigo=` y `?profe=` abren el navegador y no la app.
      Necesita otro `.aab`; puede ir en la versión siguiente.
