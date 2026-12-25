---
name: probar-pantallas
description: Ver y medir cualquier pantalla de GradeHub (web, iPhone o Android simulados) con datos inventados, antes y después de un cambio visual. Úsala al tocar CSS, HTML o una vista, al revisar una PR de diseño o para sacar capturas.
---

# Probar pantallas

Hay un solo banco: `scripts/`. No armes otro ni lo copies a otra carpeta; si le
falta una pantalla o un dato, agrégalo acá y va en tu PR. Corre sin sesión, sin
red y sin tocar producción.

## Capturar y medir

```bash
npm ci && npm run build          # sin compilar, ves el código viejo
S=.claude/skills/probar-pantallas/scripts/capturar.js
node $S --salida /tmp/antes --solo '^inicio$|^ramo$|m-nota'
```

Recorre unas 65 pantallas en menos de un minuto. Deja `<pantalla>.png` y
`medidas.json`, e imprime lo que se sale, los textos cortados, los toques bajo
44 px y los errores. Sale con error si algo no abre o se sale de la pantalla.

| Opción | Para qué |
|---|---|
| `--solo '<regex>'` | Solo esas pantallas. La lista está en `PANTALLAS`, en `capturar.js` |
| `--modo web\|ios\|android` | Android carga la web de `main`; iPhone, la rama `ios` |
| `--ancho 320\|390\|1280`, `--tema claro\|oscuro` | Tamaños y temas |
| `--datos dificil` | Nombres eternos, de una letra, pesos 33,3333 |
| `--letra 135` | Texto grande (la app llega a 1,35×) |
| `--reloj 2026-10-14T12:00:00Z` | Fecha fija. Sin esto, en vacaciones ves pantallas de vacaciones |
| `--raiz <carpeta>` | Otro checkout ya compilado, por ejemplo un worktree de `ios` |

Para un flujo con toques, usa `banco.js` desde un script tuyo fuera del repo:

```js
const B = require('<repo>/.claude/skills/probar-pantallas/scripts/banco'), D = require('<repo>/.claude/skills/probar-pantallas/scripts/datos');
const s = await B.servir('<repo>'), b = await B.abrir(), n = B.nube();
n.filas[B.UID] = D.cuenta();                    // cambia lo que necesites: D.cuenta({ historial: [] })
const p = await B.pagina(b, s.url, n, { app: 'ios' });
await B.tocar(p, 'Cálculo II');                 // n.filas trae lo que se guardó; p.errores, los errores
await b.close(); s.cerrar();
```

## Qué mirar antes de entregar un cambio visual

1. Captura antes y después con las mismas opciones y la misma `--reloj`.
2. Mínimo: 390 claro y oscuro, 320 con `--datos dificil`, y 1280 si va en la web.
   Las dos ramas si el cambio va a las dos.
3. **Abre las fotos.** Las medidas no ven un color feo, un hueco raro ni una
   jerarquía mala. Compara con una pantalla vecina, no solo con la de antes.
4. «Texto cortado» no siempre es error: revisa que el texto completo se lea en
   otra parte. «Toque de menos de 44 px» tampoco: mira si lo agranda el contenedor.
5. Las capturas van a la rama `evidencias`, nunca a `main` ni `ios`.

## Lo que este banco no prueba

- El teclado, el rebote, los márgenes del notch y la vibración: eso es el
  simulador (`tests/ios-sensacion.simulador.py`, skill `manejar-simulador-ios`).
- Un teléfono real, la fluidez y la sesión real de Supabase. La animación está
  apagada salvo `movimiento: true` en `B.pagina`.
- Que se vea bien acá no es «probado en iPhone». En la PR di qué corriste y qué
  quedó sin ver.

## Varias PR juntas

Dos PR limpias por separado pueden dejar `main` en rojo (peso de un bundle, dos
reglas que chocan). Une todas en una rama local desde `origin/main`, corre la
suite completa y el banco, y no empujes esa rama.

## Si algo falla

- «no abre»: la función cambió de nombre o pide otros datos. Búscala con
  `npm run buscar -- <nombre>` y corrige `PANTALLAS`.
- `Cannot find module 'playwright'`: en la nube ya viene; en un Mac, instálalo
  fuera del repo y pasa `NODE_PATH`. No lo agregues a `package.json`.
- Datos: siempre inventados, en `datos.js`. Nunca copies una cuenta real.
