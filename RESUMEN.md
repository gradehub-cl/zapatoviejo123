# Scroll cortado: evidencia del simulador

iPhone 17 Pro, iOS 27.0 (iOS 26 no está instalado en el Mac), build Debug de
`b4e786af`. `NativeUI/testScroll` sin cambios, 4 pasadas, las 4 en verde.
Datos inventados y sin red. Las pasadas 1 y 2 corrieron con el Mac muy cargado
(promedio de 15 min cerca de 100); la 3 y la 4, con carga cercana a 4.

## Qué pasa

La posición del scroll está bien; lo que falla es la **pintura**. Al subir
rápido desde el fondo, las tarjetas aparecen vacías y el contenido llega tarde.

| Pantalla | Al subir | Al bajar |
|---|---|---|
| Estadísticas | **Falla en 4 de 4.** «Lo que necesitas para aprobar» sale vacía y luego falta lo de encima: 84 a 102 ms, hasta unos 150 pt | Pasada 3: unos 20 ms sin la tarjeta «Qué mueve tu promedio», sobre la barra. En las otras, nada |
| Inicio | **Falla en 4 de 4.** Falta la franja de arriba de la lista de ramos: 100 a 130 ms, unos 50 a 90 pt. En la 2 (Mac cargado): unos 230 ms y hasta unos 350 pt | Pasada 1: un cuadro sin las filas de abajo. En las otras, nada |
| Agenda, Perfil, Ajustes › Datos | No se vio | No se vio |
| Ficha del ramo, Simular | Recorrido corto (135 y 355 pt): no se vio en los cuadros revisados | Igual |
| Ajustes › Apariencia | No tiene scroll: cabe entera | |

Los tiempos salen de contar cuadros del video (60 por segundo): margen de unos
17 ms. Las alturas se midieron a ojo sobre los cuadros.
Ver `cuadros/estadisticas-sube.jpg` e `inicio-sube.jpg` de cada pasada
(se leen de izquierda a derecha, un cuadro cada 17 ms aprox.).

## Traza (`traza.txt`, sacada de `qa.jsonl`)

- Topes finales iguales a `max`: Inicio 1421, Agenda 456, Estadísticas 1448,
  Perfil 697, Datos 624, ficha 135, Simular 355. Al subir, todas vuelven a 0.
- `altos` tiene un solo valor en todos los movimientos.
- Sin saltos hacia atrás ni frenazos a medio camino.
- `pagina` siempre [0,0,0,0]: la página no se corre.
- Los «hueco» de 180 a 335 ms son la pausa entre un lanzamiento y otro.
  Aparte, en la pasada 2 Inicio tuvo pausas de hasta 97 ms en plena subida.

## Otras cosas vistas

- En Datos, el botón de volver baja con el contenido al rebotar arriba.
- Las barras de arriba y abajo de las pestañas no se mueven ni parpadean.
- Las 31 capturas por pasada muestran los extremos completos.

## Sin comprobar

- Un iPhone real, donde el dibujo rinde distinto. Tampoco iOS 26 ni un build Release.
- Amigos: la pestaña no aparece con estos datos y la prueba se la saltó.
- Académico: la prueba no encontró el botón.
- Entrada, onboarding y cerrar sesión: `testScroll` no los recorre, y ahí se
  reportó que el scroll no baja entero.
- La causa: no se probó ningún cambio de código.
- En Agenda, Perfil y Datos se revisó cuadro a cuadro el primer lanzamiento largo
  de las pasadas 1 y 2, no todos los modos y sentidos.
