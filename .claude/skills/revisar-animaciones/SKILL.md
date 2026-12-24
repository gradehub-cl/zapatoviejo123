---
name: revisar-animaciones
description: Revisar o diseñar una animación, transición, hoja, menú o gesto de GradeHub con un estándar alto antes de entregarlo. Úsala cuando una PR toca transition, animation, @keyframes, animate() o arrastres, o cuando algo se siente lento, brusco o raro.
---

# Revisar animaciones

Adaptada de `review-animations` de [Emil Kowalski](https://github.com/emilkowalski/skills),
commit `82d613b` (MIT, ver `LICENSE`). Cambiamos los ejemplos de React por el CSS
y JS de acá, las curvas por nuestros tokens y las reglas que Lucas ya decidió.

Que funcione no basta: tiene que sentirse bien. Por defecto se marca; aprobar se
gana. Revisa solo movimiento.

Primero lee [§ Movimiento](https://github.com/gradehub-cl/zapatoviejo123/blob/main/docs/guia/web-buenas-practicas.md#movimiento)
(esa guía vive en `main`). `tests/movimiento.test.js` ya vigila `transition:all`,
`scale(0)`, `ease-in`, hover sin filtro, propiedades de layout y duraciones a
mano: córrelo y dedica la revisión a lo que una prueba no ve.

## Ya decidido: no lo propongas de nuevo

- Las hojas se cierran con su botón. En la app de iPhone también bajándolas desde
  la barra de arriba, y nunca con algo escrito (Lucas, 24-12-2026). Ni desde el
  contenido ni tocando afuera: cerraban a medio editar.
- El anillo se llena al entrar a la pestaña y cuando cambia el número.
- Tocar una pestaña desliza hasta ella.
- El 100 % es cierre, sin celebración verde.
- Sin librerías de animación.

## Las preguntas, en orden

1. **¿Para qué se mueve?** Mostrar de dónde viene, qué cambió, o responder a un
   toque. «Se ve bonito» no alcanza.
2. **¿Cuántas veces al día se ve?** Decenas: casi nada. A veces (una hoja): lo
   normal. Una vez (bienvenida, Wrapped): puede lucirse. Con teclado: nada.
3. **¿Le gana el toque?** Se puede tocar mientras se mueve y cambiar de idea a la
   mitad. Lo que se repite rápido usa `transition`, no `@keyframes`, que parte de
   cero. Nada espera un `animationend` para responder.
4. **¿Sale de su lugar?** Un menú crece desde el botón que lo abrió
   (`transform-origin`), desde 0,95 y no desde 0. Una hoja sube desde abajo. Salir
   va por donde entró.
5. **¿Dura lo justo?** Tokens de `styles.css`:

   | Caso | Token |
   |---|---|
   | Apretar un botón | `--motion-press` (120 ms), `scale(.97)` |
   | Menú, aviso chico | `--motion-fast` (160 ms) |
   | Abrir, plegar, mover | `--motion-base` (220 ms) |
   | Pantalla u hoja completa | `--motion-screen` (320 ms) |
   | Navegar como iOS en la app | `--motion-navegar` con `--ease-navegar` |

   Entrar y salir, `--ease-out`; moverse dentro de la pantalla,
   `--ease-standard`. Salir toma menos que entrar. Más de 320 ms se justifica.
6. **¿Es liviana?** Solo `transform` y `opacity`. No muevas hijos cambiando una
   variable CSS en el padre: recalcula todo. Desenfoque de menos de 20 px.
7. **¿Coordina?** Lo que se mueve junto parte y termina junto. En una lista, de 30
   a 80 ms entre ítems y solo los primeros. Un fundido con dos textos encimados es
   un error, no un estilo.
8. **¿Con movimiento reducido?** Queda el fundido y el color; se va el recorrido.
   No es apagar todo.
9. **¿Parece de la misma app?** Compárala con la hoja o el menú de al lado. Sin
   rebote en pantallas de notas.

Para arreglar, prefiere en este orden: borrarla, acortarla, cambiar la curva,
corregir el origen, hacerla interrumpible, pasarla a `transform`. Lo primero suele
ser lo correcto.

## Mirarla de verdad

- Leer el CSS no basta. Ábrela con `probar-pantallas` (`movimiento: true` en
  `B.pagina`), con la CPU 4 veces más lenta, y saca cuadros a mitad de camino:

  ```js
  const c = await p.context().newCDPSession(p);
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 110; }));
  ```

- Tócala dos veces seguidas, ciérrala a medio abrir y repítela diez veces: ahí
  aparece lo que cansa.
- Un gesto con el dedo se confirma en un teléfono. Si no se hizo, dilo.

## Cómo se entrega

Una tabla con `archivo:línea`, lo más grave primero, y un veredicto.

| Dónde | Ahora | Mejor | Por qué |
|---|---|---|---|
| `styles.css:120` | El menú crece desde el centro | `transform-origin:top right` | Sale del botón que se tocó |

**No pasa** si se siente lenta, aparece de la nada, tapa un toque o se repite
donde se usa todo el día. **Pasa** si nada de eso ocurre y respeta movimiento
reducido. Si no encontraste nada, dilo; no inventes hallazgos.
