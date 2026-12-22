# «Cómo podrías terminar»: estimar el cierre de un ramo

La ficha de un ramo a medias muestra el rango en que podría terminar, qué
evaluación lo define y qué tan firme es la estimación (Lucas, 2026-12-22).
Fuente: `src/render-main/pronostico-ramo.js`. Datos: `supabase/ramo_pronostico.sql`.

## Cómo se calcula

1. El servidor entrega, por evaluación, el promedio y la variación de semestres
   **anteriores** (últimos dos años), solo con 10 personas o más.
2. En el teléfono, cada nota propia se compara con ese promedio. De esa distancia
   se repite el 30 % en las que faltan (`ro = 0,3`); el resto es azar del día.
3. Se sortean 300 cierres. Cada uno pasa por `ramoAvg` y `notaFinalOficial`, así
   que respeta compuertas, descartes, casillas, laboratorio vinculado y redondeo.
4. Se muestra el rango del 80 % central. La semilla depende del ramo y sus notas:
   sin cambios, el rango no se mueve.

No reemplaza ni toca la nota necesaria.

## Medición (2026-12-22, producción, solo agregados)

5.385 ramos de 2026-2 con todas las evaluaciones con nota. Se escondió el final
de cada uno, se estimó con el resto (sin contar a esa persona en los promedios)
y se comparó. Error medio de la nota final, en ramos con 10 o más compañeros:

| Evaluado | Ramos | Proyectar el promedio de hoy | Modelo | Cae en el rango |
|---|---|---|---|---|
| 25 % | 3.649 | 0,49 | 0,32 | 86 % |
| 50 % | 3.596 | 0,32 | 0,25 | 85 % |
| 75 % | 1.125 | 0,16 | 0,13 | 86 % |

El modelo no usa la fórmula cerrada de la medición sino el motor, que además
aplica las reglas del ramo. Con menos de 5 compañeros estima **peor** que el
promedio de hoy: por eso el piso no se baja.

Ramos de 2026-2 con 10 o más compañeros: UC 74 %, FEN 85 %, UAI 48 %, UAndes 46 %,
UDD 0 %.

Cuánta gente aprobó según lo que decía el modelo (con 25 % y 50 % evaluado):

| Decía | Aprobó | Frase |
|---|---|---|
| 90 % o más | 99 a 100 % | Lo más probable es que apruebes |
| 60 a 90 % | 90 % | Vas camino a aprobar, pero todavía no está asegurado |
| 25 a 60 % | 63 a 68 % | Aprobar se define en lo que falta |
| menos de 25 % | 22 a 24 % | Va cuesta arriba |

El modelo es pesimista cerca del 4,0. Por eso va en palabras y no como porcentaje.

## Lo que no se sabe todavía

- **De un semestre a otro.** Solo 2026-2 tiene datos suficientes, así que se midió
  dentro del mismo semestre. Se suma `entreSemestres = 0,3` para que el rango
  sea más ancho. Es un supuesto: hay que medirlo al cerrar 2027-1.
- **Quienes abandonan** casi no completan sus notas: los aprobados reales pueden
  ser menos que los de la tabla.
- En ramos no coordinados se mezclan profesores; la variación lo refleja, pero el
  promedio puede no ser el de esa sección.

## Privacidad

Los pisos y las razones están al inicio de `supabase/ramo_pronostico.sql`: se guarda
desde 5 personas, se publica desde 10, nunca el semestre en curso, cifras a la
décima y la cantidad de gente de 10 en 10. La tabla tiene totales por semestre,
sin cuentas. TAV y verano no entran ni se estiman.
