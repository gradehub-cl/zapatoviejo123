# Ronda 2: el arreglo de las capas (`ba246506`)

iPhone 17 Pro, iOS 27.0, simulador, build Debug, datos inventados y sin red.

## Resultado

Al **subir** rápido ya no aparecen tarjetas vacías con el Mac poco cargado.

Prueba corta (3 subidas y 3 bajadas por pantalla), alternando el `styles.css`
de antes (`ba246506^`) y de después dentro de la misma app y en la misma ventana:

| Subiendo | Antes | Después |
|---|---|---|
| Estadísticas | 12 de 12 con huecos, 33 a 103 ms | 0 de 9 |
| Inicio | 9 de 12 con huecos, hasta 52 ms | 0 de 9 |

Pasadas completas de `testScroll` con el arreglo: 5, todas en verde.

- Sin huecos al subir ni al bajar en Inicio, Estadísticas, Agenda, Perfil y
  ficha (primer lanzamiento largo de cada sentido): `lightA1`, `lightA3`, `darkA2`.
- `darkA1` corrió con el Mac muy cargado (promedio de 1 min entre 32 y 143):
  Inicio tuvo 2 cuadros con hueco al subir, unos 33 ms (antes, unos 230 ms en
  una pasada también cargada). El resto, limpio.
- `lightA2` no se cuenta: el simulador se pegó y el video quedó mal alineado.
- `lightA1` no tiene planilla de la ficha al subir.

**Al bajar** en Inicio queda un detalle: a veces una fila aparece uno o dos
cuadros tarde (17 a 33 ms, unos 45 a 70 pt) pegada a la barra de abajo. Pasa
también antes y con las tres variantes.
Ver `cuadros/despues-home-baja-fila-tardia.jpg`.

## Variantes sobre el arreglo (oscuro, 2 corridas cada una)

| Variante | Subiendo | Bajando (Inicio) |
|---|---|---|
| Solo el arreglo | 0 | fila tardía en 3 de 6 |
| a) sin `backdrop-filter` | 0 | 2 de 6 |
| b) `will-change:auto` en las pantallas | un cuadro con hueco grande en Estadísticas | 1 de 6 |
| c) sin el bloque de `nativa-desplazando` | 0 confirmados: 3 avisos, 2 revisados y eran rebotes | 4 de 6 según el detector, con falsos avisos |

Ninguna muestra una mejora que se distinga del ruido con esta cantidad de corridas.

## Cómo se contó

`detecta.js` ubica cada cuadro del video en la página y marca franjas de 40 pt o
más, pegadas al borde de entrada, donde falta contenido. Coincide con el conteo a
ojo en las pasadas de la ronda 1. Los avisos sueltos de un cuadro no son firmes:
cambian según las pasadas usadas de referencia, y en los rebotes se equivoca.
Los tiempos tienen un margen de unos 17 ms. Carga de cada corrida: `cargas.txt`.

## Sin comprobar

- iPhone real, iOS 26 y build Release.
- El Mac nunca estuvo del todo libre: carga entre 6 y 19 en las pruebas cortas.
- Amigos, Académico, entrada, onboarding y cerrar sesión.
- La prueba corta cubre solo Inicio y Estadísticas; las variantes, solo en oscuro.
