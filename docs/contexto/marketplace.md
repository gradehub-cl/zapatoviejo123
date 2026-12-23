# Decisiones de clases particulares

> Contrastado con el código el 2026-12-22. Si algo no calza, manda el código:
> verifícalo antes de usarlo. [Índice](../contexto.md).

### Marketplace de clases: decisiones vigentes

Está activo. El diseño y su porqué están en `docs/marketplace-clases.md`; donde
difieran, vale este archivo. El catálogo, el directorio y la recomendación viven
en `src/marketplace/`; los paneles de profes y admin, en `src/profesor/`. Una misma identidad de
Supabase puede tener un espacio de estudiante y una ficha separada de profesor;
ser estudiante no habilita a ofrecer clases. Lucas aprueba primero al profesor y
después cada anuncio. Suspender al profesor oculta todas sus campañas sin borrar
el historial.

La recomendación usa universidad, sigla, promedio y avance, pero se decide dentro
de GradeHub y el profesor recibe solo agregados. Reglas vigentes
(`src/marketplace/recomendacion-inicio.js`):

- Solo en Inicio de la web. En la app nativa Inicio no recomienda, por la guía
  2.5.18 de Apple (`recomendacionesEnInicio()`); Apoyo y el catálogo siguen igual.
  Android está preparado y apagado (`RECOMENDACIONES_INICIO_ANDROID`) hasta
  confirmar en Play Console «contiene anuncios» y la seguridad de los datos.
- Se muestra mientras calce, en hasta dos ramos que rotan por separado. Va primero
  el ramo con una evaluación en los próximos siete días (#682).
- La X oculta solo ese anuncio hasta la medianoche de Chile, en todos los
  dispositivos de la cuenta (Lucas, 2026-10-31, #916).
- Quien ya vio un anuncio en cinco días distintos no lo vuelve a ver en Inicio
  ([detalle](../marketplace/cierre-por-anuncio/README.md)).
- «Usar mis notas para elegir anuncios», en Ajustes, viene prendido y al apagarlo
  no hay recomendación (Lucas, 2026-11-17).

Los anuncios también se pueden explorar en un catálogo general.

Desde el 2026-10-31, las nuevas campañas aprobadas con precio $0 no tienen
costo (clase o material). `campanas_gratis.sql` conserva el precio aprobado;
las campañas anteriores mantienen su cálculo y tope, sin backfill. Al reaplicar
los SQL principales de clases/admin, este complemento se aplica al final.
Detalle de compatibilidad y validación: `docs/marketplace/campanas-gratis/README.md`.

La tarifa cambió el 2026-09-25 (decisión de Lucas): $100 por día publicada y,
por persona, $10 si la vio, $50 si la abrió y $1.000 si contactó. Cada persona
cuenta una vez por anuncio. El profesor elige los días (o las fechas: puede dejar
el anuncio programado) y un tope, que es lo máximo que pagaría; al llegar, la
clase deja de mostrarse. Filtrar por nota no cuesta más. No cuentan el propio
profesor, los administradores ni cuentas sin ramos. Se cobra (#526, 2026-09-29),
pero a mano: se coordina con el profesor, no hay pago dentro de GradeHub, y el
admin ve lo que falta en «Por cobrar» (#1848). La tarifa vive en
`tarifa_campana_clp` (SQL) y `TARIFA_CAMPANA`
(`src/marketplace/campanas-precio.js`), y `tests/tarifa-campana.test.js` exige que
coincidan. El contacto queda tras un botón: WhatsApp en las clases pagadas,
WhatsApp o enlace en el material pagado, y también Instagram en lo gratis.

Desde el 2026-09-25 están el flujo de profesor, el catálogo, la tarjeta junto
al ramo en Inicio y el alcance por camino (recomendación, búsqueda, lista).
El alcance vive en la tabla privada `anuncio_alcance`, que se borra a los 90 días
del fin de la campaña. Todo el SQL se aplica a mano. `anuncio_metricas` cuenta
eventos y no se usa para facturar personas. Personas, veces y cupos diarios:
[métricas](../marketplace/metricas-repeticiones.md).
