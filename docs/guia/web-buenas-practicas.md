# Web que no se cae: reglas cortas

> Complementa [AGENTS.md](../../AGENTS.md). Resume el research del 13-12-2026
> (rendimiento, sensación nativa, sync, seguridad y accesibilidad) aplicado a
> GradeHub. El informe completo con fuentes está en el doc «Cómo hacer de
> GradeHub una app web imparable» del proyecto. Léela antes de tocar carga,
> service worker, sync, cabeceras, gestos o modales.

La idea en una línea: **pinta desde lo local, manda poco código, nunca pierdas
un cambio sin avisar, endurece sin romper y mide en teléfonos reales.** No hace
falta framework: Linear, Figma y Notion ganaron por eso, no por su stack.

## Rendimiento

- Presupuesto de referencia: teléfono Android de gama media (Galaxy A24), 4G de
  9 Mbps y 100 ms de RTT. Techo razonable: ~0,6 MiB de JS comprimido para la
  primera carga. Al 2026-12-22 los siete bundles y el CSS suman ~630 KB brotli
  ya minificados (`bin/minificar-dist.js` imprime el detalle): no subas eso.
- Lo que no se usa al abrir se carga a demanda (ya se hace con mallas, cursos
  UC, OCR, pdf.js, landing, `profesor.js` para profesores y admin,
  `wrapped.js` y `plan-carrera.js`). Si agregas algo grande, cárgalo diferido con
  `cargarBundleDiferido()` ([fuentes-js](fuentes-js.md)).
- Una interacción debe responder en menos de 100 ms (meta INP ≤ 200 ms). No
  hagas trabajo pesado dentro del handler: primero el feedback visual, después
  el cálculo. Safari no tiene `scheduler.yield()`; usa `setTimeout(…, 0)` para
  ceder el hilo.
- Anima solo `transform` y `opacity`. `backdrop-filter`, `box-shadow` grandes y
  `filter` cuestan caro en Android de gama media: no los sumes en listas.
- Listeners de `touchmove`, `touchstart` y `wheel` van `{passive:true}` salvo
  que de verdad necesites `preventDefault`. Para bloquear un eje usa CSS
  `touch-action` en el contenedor, no un listener en `document`.
- DOM: Lighthouse alerta sobre 800 nodos. Para listas largas fuera de pantalla
  usa `content-visibility: auto` con `contain-intrinsic-size`.
- Cloudflare Pages manda 103 Early Hints desde los `<link rel=preload>` del
  HTML, pero **se salta los que llevan `fetchpriority` o `crossorigin`**.
- Cada bundle servido sin hash en el nombre necesita `Cache-Control: no-cache`
  en `_headers` (revalida con 304). Si agregas un bundle o un archivo que se
  carga junto a los bundles, súmalo ahí.

## Service worker y offline

- No toques `CACHE_NAME` a mano (lo sella el deploy). El SW solo recarga cuando
  es seguro (sin campo con foco ni cambios pendientes): conserva esa regla.
- La app (`/`) abre con la copia guardada y baja la versión nueva por detrás:
  después de un deploy, la primera apertura todavía muestra la anterior. Una
  copia de más de 3 días, un enlace con parámetros o recargar a propósito van a
  la red, con 4 s de plazo. Un cambio de SQL tiene que servirle también a la
  versión anterior de la web.
- Todo lo que la app necesita para abrir sin red debe estar en el precache.
- Los `archivo?v=__ASSET_VERSION__` los sella el deploy con un resumen del
  contenido de cada archivo (`bin/sellar-assets.js`): un deploy solo hace bajar
  lo que cambió. Un asset nuevo en el HTML va con ese marcador y en el `SHELL`
  de `sw.js`; uno que se pide desde JS va con `versionCargaDiferida(archivo)` y
  debe calzar con `DIFERIDO` de ese script, o se baja de nuevo en cada deploy.
- Lo que se baja al usarlo (armador, hojas, panel) se pide como `v/<nombre>.<resumen>.js`
  y el deploy conserva una semana los anteriores (`bin/guardar-versiones.js`): una página
  que quedó abierta nunca recibe el código de otro deploy. Un bundle diferido nuevo se
  agrega a `CODIGO` ahí; lo vigila `tests/guardar-versiones.test.js`.
- En iOS no hay Background Sync ni Periodic Sync: la sync es oportunista (al
  abrir, en `online`, en `visibilitychange`). No diseñes nada que dependa de
  sincronizar en segundo plano.
- Dentro de Capacitor iOS no hay service worker (`capacitor://`); los assets van
  en el binario. Android hoy carga gradehub.cl y sí usa el SW de la web.

## Sync y datos

- `gradehub_v1` no se renombra ni se reinterpreta (regla de AGENTS.md).
- **Nunca subas a la nube un estado vacío o recién creado si la nube tiene
  datos.** Es la forma más común de perder datos de verdad (caso Anytype 2026).
- **Una falla de sync se muestra.** Un `console.warn` no lo ve nadie. Si una
  subida falla, el usuario debe saber que hay cambios sin respaldar y la app
  debe reintentar con espera creciente.
- Escritura condicional por `_rev` + fusión de tres vías: no la reemplaces por
  «gana el último» sobre el blob entero.
- Realtime sirve como aviso para volver a leer, no como canal de datos. Al
  reconectar, siempre reconcilia con una lectura completa.
- Safari puede borrar el almacenamiento de un sitio sin uso. Pide
  `navigator.storage.persist()` y confía en la nube como respaldo.
- supabase-js ≥ 2.107 ya no usa `navigator.locks`; `AuthRefreshDiscardedError`
  no significa logout.

## Seguridad

- CSP: la que manda todavía permite `'unsafe-inline'`. El deploy publica además
  una estricta en modo «solo informar» (`bin/csp-estricta.js`), con los avisos en
  `/csp-reporte`. **No agregues handlers inline**: usa `addEventListener` o las acciones de
  `src/app/acciones.js` (`data-accion="fn" data-args='["x","$this"]'`,
  `data-al-escribir`, `data-al-cambiar`, `data-al-enter`, `data-solo-fondo`).
  Ni `index.html` ni `src/` tienen ya ninguno, y `tests/acciones.test.js` falla
  si vuelve uno: cada `onclick` nuevo aleja la CSP estricta (con hash y
  `'strict-dynamic'`, la indicada para un sitio estático).
- Todo texto que venga de usuarios, Supabase o archivos pasa por `esc()` antes
  de ir a `innerHTML`. Sin excepciones, también en atributos.
- Un servicio externo nuevo se agrega a la CSP en `_headers` **y** en
  `CABECERAS_SEGURIDAD` de `functions/index.js` (`_headers` no cubre las
  respuestas de Functions).
- Funciones `security definer`: con `set search_path`, `revoke` a `public` y
  `(select auth.uid())` en vez de `auth.uid()` suelto.
- Solo `sb_publishable_*` en el cliente. Actions fijadas por SHA cuando se
  toquen; nada de dependencias nuevas sin revisar quién las mantiene.

## Accesibilidad

- Meta: WCAG 2.2 AA y HIG. Blancos de 44×44 pt (WCAG pide 24×24; la HIG
  manda). El foco nunca queda tapado por barras fijas ni el teclado.
- No bloquees el zoom. El zoom automático de iOS en campos se evita con
  `font-size` ≥ 16 px en el input (con selector tan específico como
  `input[type=text]`), no con `user-scalable=no`. La excepción es la app nativa,
  donde `index.html` sí quita el zoom.
- Modales: `role=dialog`, foco atrapado y devuelto, Escape, y el resto de la
  página `inert` mientras están abiertos.
- El semáforo no depende solo del color: lleva texto o ícono.
- `prefers-reduced-motion` en toda animación nueva. Un `<h1>` por pantalla.
- Dynamic Type: la app del iPhone sigue el tamaño de texto del sistema, hasta
  1,35× (`src/app/tamano-texto.js`); mide en `rem` para que crezca. Pasar ese
  tope, y la web y Android, siguen pendientes: lo decide Lucas.

## Sensación nativa

- View Transitions de una página ya son estándar (Chrome 111, Safari 18,
  Firefox 144). Detecta soporte y respeta `prefers-reduced-motion`.
- Para menús y hojas, `<dialog>` y `popover` antes que librerías.
- Safe areas: `var(--safe-area-inset-top, env(safe-area-inset-top, 0px))`
  (Android WebView < 140 reporta mal `env()`; Capacitor 8 inyecta la variable).
- Estado de presión visible en todo botón propio; indicador de actividad
  dentro del botón cuando la acción tarda; una acción principal por vista.
- Hápticos solo para confirmar algo que pasó, no para decorar.

## Movimiento

Sale de [HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion),
Material y [Emil Kowalski](https://github.com/emilkowalski/skills). `tests/movimiento.test.js`
vigila buena parte.

- **Explica un cambio o no va.** De dónde viene, a dónde se fue, qué se movió.
  Lo que se usa muchas veces al día, lo más corto posible.
- **Un toque siempre le gana a una animación.** Se puede tocar mientras algo se
  mueve; nada espera a que termine (`_navEnCurso`, `deslizarCambio`).
- **Salir toma menos que entrar.** Duraciones y curvas salen de los tokens
  `--motion-*` y `--ease-*`; nunca un número a mano.
- **Lo que viaja va opaco.** Una hoja o pantalla se mueve entera; se funde solo el
  velo de atrás. Se anima `transform` y `opacity`, nunca alto ni posición.
- **Nada se repite si nada cambió.** Repintar no vuelve a correr la entrada.
- **Una lista que cambia se desliza** con `deslizarCambio(ancla,cambio)`: plegar,
  descartar, ordenar. No dejes que lo de abajo salte.
- **Lo que late para siempre descansa** cuando su pantalla tiene `inert`.
- **Con movimiento reducido** quedan el fundido y el color; se va el recorrido.
- Se mide en un teléfono simulado con CPU 4 veces más lenta y cuadros detenidos,
  no a ojo en el computador.

## Calidad como proceso

- Mide antes y después: una mejora de rendimiento sin número no cuenta.
- Si algo se pone más lento o más pesado, se arregla o se revierte (regla de
  Figma). Los PRs que suman peso dicen cuánto.
- Prueba en un teléfono real o con CPU 4x lenta, en claro y oscuro.
- Bugs: graves en 48 h (o se revierte), el resto en 7 días, sin lista
  eterna. Detalle en [colaboración](colaboracion.md#plazos-para-bugs).
