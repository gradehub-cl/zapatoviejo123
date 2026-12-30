# Base UC desde Buscacursos

## Estado

En marcha desde #986 (mergeada el 2026-11-15): el workflow
`buscacursos-uc.yml` lee la UC desde `main` y sube a Supabase. La app usa esos
datos en el armador y en la foto del horario.

Si las lecturas funcionan hoy se mira con
`gh run list --workflow buscacursos-uc.yml`; cuando fallan, secciones y cupos
quedan en la fecha de la última buena. El 21 y el 22 de diciembre de 2026 la UC
respondió **403** en tres corridas (una el 21 y dos el 22); cada una se cortó en
el primer rechazo, pero las siguientes seguían programadas. Desde el 23 de
diciembre **las lecturas programadas están en pausa** (`pausa` en
`bin/buscacursos-uc-config.js`), las diarias y las de la toma, hasta tener
permiso de la UC. Ante un bloqueo no se evade nada. Con el permiso, se deja
`pausa` en `null`; una lectura a mano también consulta a la UC, así que en pausa
no se lanza.

## Aplicar y ejecutar

El SQL es **`supabase/catalogo_uc_secciones.sql`**, después de `catalogo_uc.sql`
y `profesores.sql`. Es reaplicable y no se despliega solo. No cambia el cliente
ni `gradehub_v1`. `SUPABASE_SECRET_KEY` vive en el environment `supabase`,
restringido a `main`.

Lectura a mano desde Actions: `gh workflow run buscacursos-uc.yml --ref main`,
con `-f periodo=2027-1` para un solo período. Desde otra rama, el mismo comando
solo prueba el acceso: no recibe secretos ni escribe.

```sh
npm run build
node bin/buscacursos-uc.js --periodo 2026-2
# Sin --periodo: semestre actual y el siguiente SOLO si el selector lo publica.
# TAV (YYYY-3, p. ej. 2026-3 = verano de enero 2027): solo a mano, con
# --periodo 2026-3; la diaria no lo lee. Queda como período propio, sin
# mezclarse con el 1er semestre.
node bin/buscacursos-uc-subir.js
```

El uploader lee `SUPABASE_SECRET_KEY` del entorno. Sin clave avisa y termina
con éxito sin subir nada. Nunca se imprime ni se escribe esa clave. La URL
pública sale del helper existente `urlDelProyecto()`.

Si falta la tabla (PostgREST `PGRST205` o PostgreSQL `42P01`), el uploader
avisa qué SQL debe aplicar Lucas, sin stack trace, respuesta remota ni secreto.
Termina con código 1 para detener el job antes de consultar a la UC o publicar
lotes; no escribe una referencia vacía ni informa una carga exitosa.

El lector guarda `.cache/buscacursos-uc.json` solo al completar todos los
períodos. Si ese archivo ya existe, usa sus conteos como referencia. También
acepta `--anterior <archivo>` con una corrida previa o `{ "conteos": { "2026-2": 8000 } }`.
El workflow consulta la referencia vigente de Supabase antes de leer la UC.
No se deben publicar los JSON/HTML crudos como artifacts: contienen docentes
sin el filtro de oposición. El workflow solo publica conteos en el log.

## Consultas y límites

Se identifica con `GradeHubBot/1.0 (+https://gradehub.cl)`. El uso es indexación
para búsqueda: **nunca entrenamiento ni ajuste de modelos**. Solo páginas
públicas, sin cookies de sesión UC, proxies o ejecución de scripts de desafío.
El robots.txt se verificó el 2026-11-03: permite búsqueda y uso de referencia,
prohíbe entrenamiento. Si cambia ese permiso debe revisarse antes de continuar.

Una consulta a la vez, al menos un segundo entre inicios, máximo tres reintentos
con espera creciente para errores transitorios. HTTP 403/429 o una página de
captcha/desafío detienen toda la corrida sin reintentos. La inyección pasiva
`jsd/main.js` en una página normal con resultados no se ejecuta ni se confunde
con una página de bloqueo. El parser exige estructura y encabezados conocidos.

El formulario enumera las unidades académicas y los períodos publicados. Una
consulta por unidad normalmente cubre sus secciones. La página avisa el recorte
actual de **500 filas**; también se divide al llegar a 500 aunque falte el aviso.
Las unidades recortadas se dividen por caracteres de sigla, recursivamente.

Importante: el filtro de sigla busca por **contenido**, no es un prefijo anclado.
Cada rama cubre todas las siglas que empiezan por ella y puede devolver otras;
se unen por NRC. Se consultan todos los caracteres admitidos, no solo los que
ya conocemos en `cursos-uc.js`. Si una sola sigla llega al límite o la respuesta
ignora el filtro, se falla sin publicar. No hay una consulta adicional por NRC,
profesor, sala o vacante: todo sale de la fila principal.

Los horarios se guardan como `{dias,modulo,tipo,sala}`. Los campos parciales
reales (`:`, `L:`, `:8`) conservan lo conocido y usan `[]`/`null` para lo que la
fuente no informa. Domingo es `D`. Los nombres se conservan en el orden de la
UC: no se infiere cuál palabra es nombre o apellido.

## Protección de la base

- Si un período trae menos del 70% de las secciones anteriores o no se reconoce
  el HTML, el lector no reemplaza su archivo de salida.
- El uploader valida todos los períodos contra la referencia remota antes de
  escribir lotes. Los lotes de hasta 1000 filas van a
  `catalogo_uc_secciones_lotes`, con id de carga aleatorio.
- La RPC de consolidación comprueba cantidad completa y guarda del 70% otra
  vez, bajo bloqueo por período. Publicación, cursos nuevos y bajas ocurren en
  una transacción. Una preparación incompleta no altera la base vigente.
- Secciones ausentes quedan `vigente=false`; no se borra su historia.
  Preparaciones abandonadas se limpian después de siete días, tras una carga
  completa. No hay datos de cuentas en estas tablas.
- `catalogo_uc` recibe solo siglas nuevas, con `ON CONFLICT DO NOTHING`; no se
  modifica ningún crédito existente. Para siglas del respaldo se conservan sus
  créditos y se registran diferencias en el log. `busquedaDe` se importa del
  generador CSV; no hay una segunda normalización.
- El log de consolidación entrega leídas, nuevas, cambiadas, ausentes y cursos
  nuevos. La lectura entrega consultas y duración. Sin SQL/secreto no se
  inventan cifras de cambios contra producción.

## Área de Formación General

`supabase/catalogo_uc_areas.sql` guarda aparte qué cursos cuentan para cada área,
con el texto de BuscaCursos. La llena `catalogo_uc_areas_cargar(periodo,[{sigla,area}])`,
que la subida llama después de consolidar; si falta el SQL, avisa y sigue. La app la
lee con `catalogo_uc_areas_publicas` y `catalogo_uc_secciones_area`, que pasa por la
misma RPC de abajo y su filtro de docentes. Sin datos, «OFG que calzan» no aparece.

## Cupos reservados e historial

`catalogo_uc_secciones.vacantes_reservadas` guarda los cupos apartados para una
escuela o programa, `[{detalle,total,ocupadas,disponibles}]`, y `reservas_vistas`
cuándo se leyeron. `null` es «no se consultó» y la app muestra los cupos como
siempre; `[]` es «no tiene». Los cupos libres son `vacantes_disponibles` menos los
reservados, y solo si ambos son de la misma lectura (`armadorCupos`). El lector
diario no los trae: entran con `bin/secciones-uc-a-sql.js`.

Cada carga deja una foto por sección en `catalogo_uc_cupos_historial` (gatillo
`catalogo_uc_cupos_foto`), privada y sin docentes. Sirve para saber cuándo se acabó
cada ramo; su detalle depende de cuántas cargas haya durante la toma.

## Lectura pública y oposición de docentes

Ambas tablas tienen RLS. `anon` y `authenticated` no leen la base ni los lotes;
solo `service_role` escribe. `catalogo_uc_secciones_publicas(periodo,sigla,desde)`
lee como máximo 1000 secciones vigentes por página, con orden estable.

Esta RPC es la única lectura pública nueva: reemplaza cada docente coincidente
con `profesor_ocultos` por **«Sin informar»** usando `profesor_coinciden`.
También compara las rotaciones del nombre porque Buscacursos usa apellido antes
del nombre; ante coincidencia se privilegia ocultar. La exclusión se consulta
al leer: no depende de esperar otra actualización de Buscacursos. El resto de
los campos de la sección sigue público. No hay FK a `auth.users`: son datos de
oferta de cursos, no de usuarios. PGlite comprueba tabla privada, RPC pública,
rol de escritura, ocultación y reaplicación.

## Automatización y prueba de Actions

Cuándo leer está en `bin/buscacursos-uc-config.js`, en horas de Chile:

- **Diaria:** a las 03:17. GitHub atrasa crons por horas o se los salta, así
  que el job `horario` no mira la hora: pregunta a la API de GitHub (permiso
  `actions: read`) cuándo fue el último intento de lectura en main y lee si
  desde entonces venció una lectura. El cron `17 6,9,12,15 * * *` da cuatro
  oportunidades al día; solo la primera tras las 03:17 consulta a la UC.
- **Toma de ramos:** lista de bloques oficiales (los «banners») por período,
  con su fuente. Se lee 30 minutos antes del primer bloque de cada día y 2
  minutos después de cerrar cada bloque, solo del período que se toma (unos
  7 min por lectura en vez de 14). 2027-1 sale de la tabla «Grupos y
  fechas de inscripción» de Registros Académicos (revisada 2026-12-17): días de
  pregrado 4, 5, 6, 7, 12, 13, 15 y 18 de enero, ocho bloques de 08:00 a 18:00;
  son 72 lecturas. El cron `*/10 10-21 4-18 1 *` las cubre y el test exige un
  arranque en los 10 minutos siguientes a cada una.
- Un intento fallido cuenta como intento: si la UC bloquea, no se reintenta
  hasta la siguiente lectura programada. Sin acceso a la API de GitHub solo se
  lee si una lectura venció hace menos de 10 minutos.
- Toma 2027-2 (21 al 31 de julio): la UC publica los bloques cerca del 17 de
  junio. Hay que agregarlos al config y al cron; el test avisa si faltan arranques.

### Presupuesto de minutos de Actions

El repo es público: Actions no cobra minutos. Como referencia, una lectura
medida el 2026-12-13 hizo 202 consultas a la UC, duró 6,5 min leyendo y 7 min
en total (un período). La diaria lee dos períodos en enero (2026-2 y 2027-1), unos 14 min y
~400 consultas. Las de toma leen solo 2027-1: 72 lecturas de ~200 consultas
(~14 mil consultas a la UC en toda la toma). Los arranques que solo deciden duran
unos 10 s: 4 al día más ~1.100 en la quincena de toma.

El job que sube usa el environment `supabase`, que debe seguir restringido a
`main`. Los permisos son `contents: read` y `actions: read` (para ver el historial), y la concurrencia no cancela corridas en curso.
Un dispatch en `main` actualiza el período elegido. Un dispatch en otra rama
solo prueba acceso HTTP desde Actions: no recibe secretos y no escribe SQL.

## Pruebas y referencias

Corrida completa local del script, 2026-11-03, `--periodo 2026-2`:

```text
2026-2: 7722 secciones, 53 unidades revisadas.
{"periodos":[{"periodo":"2026-2","leidas":7722}],"consultas":202,"duracion_segundos":422}
```

Son **4.519 siglas distintas** y **7 min 2 s**: una consulta de descubrimiento,
53 de unidades y 148 para dividir cuatro consultas recortadas. No hubo
reintentos en esa corrida. No hubo diferencias de créditos respecto de las siglas
presentes en el respaldo. El JSON completo queda local e ignorado por git.

`node tests/buscacursos-uc.test.js` no usa red: fixtures de tres búsquedas reales
recortadas al mínimo, variantes sintéticas y PGlite. Cubre horarios múltiples,
varios/sin profesores, cero vacantes, vacío válido, HTML desconocido, partición,
ritmo/reintentos/bloqueos, guarda del 70%, búsqueda compartida, lotes, créditos,
RLS, docentes ocultos, bajas conservadas y publicación atómica.

Se revisaron las consultas, límites y parser de las referencias **MIT**:
- https://github.com/open-source-uc/ramos-uc
- https://github.com/kovaxis/buscacursos-dl

El parser JavaScript es propio; el algoritmo de partición se adapta a su
comportamiento documentado. Releases de 2023 no se usan como fuente actual.
BuscaRamos-v2 (AGPL) y BC_API (GPL) se revisaron como descripción de producto;
no se copió su código ni sus estructuras. Tampoco se reutilizó un repo sin licencia.

Lo que se construyó encima vive aparte: los requisitos se leen de catalogo.uc.cl
con `bin/catalogo-uc-requisitos.js` (a mano, una petición por sigla) hacia
`catalogo_uc_requisitos` y los interpreta `src/app/requisitos-uc.js`; el armador
está en `src/app/armador-horario.js` y `src/app/proximo-semestre.js`. «Planifica tu
carrera» (`src/plan-carrera/`) usa los mismos requisitos y, para saber en qué
semestre del año se dicta un ramo, la función `ramos_uc_periodos`
(`supabase/ramos_uc_periodos.sql`), que solo cuenta los períodos ya leídos. Los tres
respaldos existentes se mantienen intactos.

Los cambios que Ingeniería anuncia en su Informativo Curricular semestral van en
`src/data/uc-informativo-2027.js`, encima de esa tabla y solo desde el período en
que rigen. Al releer el catálogo con los requisitos nuevos, esas filas sobran.

### Aviso MIT de las referencias

```text
MIT License

Copyright (c) 2021 Nicolás Mc Intyre

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
