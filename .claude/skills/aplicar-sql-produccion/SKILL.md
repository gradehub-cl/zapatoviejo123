---
name: aplicar-sql-produccion
description: Aplicar un archivo supabase/<tema>.sql a la base de producción de GradeHub desde un Mac del equipo, sin que el modo auto lo bloquee, y comprobar que quedó.
---

# Aplicar SQL a producción

Ningún deploy aplica `supabase/*.sql`. Se aplica a mano, con
`bin/sql-produccion.js`, desde un Mac del equipo que tenga el token en el
Llavero (servicio `gradehub-supabase`). La nube y Linux no pueden: si no estás
en ese Mac, pídele a la persona que lo corra o usa una sesión en su Mac. Detalle
en [desplegar](../../../docs/guia/desplegar.md#el-sql-de-supabase).

## Antes

1. El archivo se puede correr de nuevo (`create or replace`, `if not exists`,
   `drop policy if exists` antes de `create policy`). Lo de una sola vez lleva
   `-- sql-produccion: manual` en la primera línea y el script no lo aplica.
2. Tabla nueva de usuario: RLS y FK a `auth.users ON DELETE CASCADE`.
3. `npm test` pasa en la rama del archivo.
4. Orden: el SQL entra antes o junto con el código que lo usa. Nunca publiques
   código que llama a una función que la base todavía no tiene.
5. Se aplica desde `main`. Solo si la PR necesita su SQL antes del merge se usa
   su rama, puesta al día con `origin/main`: si no, un archivo viejo pisa lo que
   ya corre en producción. Nunca desde `ios`.

## Aplicar

El script solo acepta rutas `supabase/<tema>.sql` relativas al repo y lee la URL
del proyecto desde `app-session.js` (generado, no está en git). El permiso que
deja correrlo sin preguntar calza solo con el comando suelto: sin `cd … &&`
delante y sin `|` detrás. Por eso, desde la carpeta del repo en el Mac:

```bash
git fetch origin
git worktree add --detach .sql-<pr> origin/main     # o la rama de la PR (ver paso 5)
cp app-session.js .sql-<pr>/                          # si falta: npm run build en el repo
cd .sql-<pr>
```

y después, como comando aparte y solo:

```bash
node bin/sql-produccion.js aplicar supabase/<tema>.sql
```

Sale un diálogo de macOS «GradeHub · SQL»: lo aprieta una persona. Sin ese clic
no se manda nada. Cada archivo corre entero o nada.

## Comprobar y limpiar

1. Verifica con una consulta de solo lectura, también como comando suelto. Por
   ejemplo, que la función exista:
   `node bin/sql-produccion.js consultar "select proname from pg_proc where proname = '<funcion>'"`
2. Vuelve a la carpeta del repo y borra el worktree:
   `git worktree remove --force .sql-<pr>`
3. Deja dicho en la PR qué archivo se aplicó y cómo se comprobó.

## Si se bloquea

- Bloqueo del modo auto: casi siempre es porque el comando lleva `cd`, un pipe o
  una ruta absoluta. Córrelo solo, con el cwd ya puesto.
- `consultar` con «fetch failed»: el sandbox no tiene red. Pídele a la persona
  que lo corra en Terminal y guarde la salida en un archivo que puedas leer.
- Nunca pegues tokens en el chat ni en el repo. Nunca uses `consultar` con
  `commit`, `begin` o `rollback`: el script lo rechaza a propósito.
