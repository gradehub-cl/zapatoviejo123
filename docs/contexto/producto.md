# Dirección del producto

> Decisiones con su fecha; el estado de avisos y widgets se revisó el 2026-12-22.
> Verifica el código y git antes de tratarlas como actuales. [Índice](../contexto.md).

### Hacia dónde va el producto

**GradeHub tiene que entender tu semestre, no solo llevar la cuenta.** Decisión
de Lucas del 2026-08-18. La app deja de pensarse como un registro de notas y
pasa a ser el lugar que sabe qué viene, cuánto pesa, qué necesitas y qué pasa si
te va mal. "¿Qué nota necesito para aprobar?" sigue siendo el corazón, pero deja
de ser el techo.

Dos cosas que conviene tener claras antes de construir hacia allá:

**El foso es la pauta, no las funciones.** "Segundo cerebro" es la categoría más
poblada que existe —Notion, Obsidian, las notas del teléfono— y ninguna de esas
sabe si vas a aprobar Cálculo II. Lo que solo GradeHub puede hacer es lo que
pasa alrededor de una evaluación, porque es el único que tiene las
ponderaciones. Una función que podría vivir igual de bien en una app de notas
genérica es una función que se va a comparar con gigantes y va a perder.

**Avisos y widgets viven en la app.** Cuando se escribió esto GradeHub era solo
web, y los widgets obligaban a ir a una app nativa. Ese paso ya se dio: la app
está en las tiendas, con avisos push (`supabase/functions/avisos-push`) y widgets
de iOS (`ios/App/GradeHubWidgets`). Lo demás va a la web y a la app por igual; la
regla vigente está en [AGENTS.md](../../AGENTS.md). `sw.js` sigue sin recibir
avisos push, así que la web instalada no los tiene.
