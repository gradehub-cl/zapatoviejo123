---
name: escribir-sql-supabase
description: Escribir o revisar SQL de GradeHub (tablas, RLS, funciones, índices, cron, Storage) antes de aplicarlo, y diagnosticar permisos o consultas lentas en Supabase. Para mandarlo a producción, después usa aplicar-sql-produccion.
---

# Escribir SQL para Supabase

Adaptada de las skills oficiales de Supabase (MIT, ver `LICENSE`):
[supabase/agent-skills](https://github.com/supabase/agent-skills), commit
`c9be0e9`. Qué cambiamos: el original trabaja directo sobre la base y con
migraciones; acá **nada se corre en producción mientras se escribe**.

## Cómo se trabaja acá

- Un tema, un archivo: `supabase/<tema>.sql`. No usamos carpeta de migraciones ni
  la CLI de Supabase. Edita el archivo del tema en vez de crear otro que lo pise.
- **No uses** `execute_sql`, `apply_migration`, `supabase db query` ni `db push`,
  aunque haya un conector que los ofrezca. Producción cambia solo con
  `aplicar-sql-produccion` y una persona que aprieta «Aplicar».
- El archivo se puede correr dos veces: `create table if not exists`,
  `create or replace function`, `drop policy if exists` antes de `create policy`.
  Cambiar las columnas que devuelve una función pide `drop function` antes, y con
  eso se pierden sus permisos: vuelve a darlos.
- Corre entero o nada, dentro de una transacción. Por eso `create index
  concurrently` falla: usa `create index if not exists` y, si la tabla es grande,
  avisa en la PR que la bloquea mientras lo crea.
- Hay apps instaladas con versiones viejas. No quites ni renombres una columna,
  función o parámetro que todavía llaman.

Pruébalo en tu máquina, sin red:

```bash
npm run sql -- supabase/<base>.sql supabase/<tema>.sql   # en el orden en que dependen
npm test -- <tema>
```

Escribe un test con PGlite que pruebe con **dos cuentas**: cada una ve lo suyo y
no lo de la otra, y `anon` no ve nada. Copia la forma de uno que ya exista en
`tests/*sql.test.js`. Pasar acá no dice que producción esté igual.

## Seguridad: revisa cada punto

**Tablas**
- RLS prendida en toda tabla de `public`. Tabla de usuario: FK a
  `auth.users ON DELETE CASCADE`, y se agrega a la auditoría de acceso y borrado.
- RLS decide qué **filas**; `grant`, si la tabla se alcanza. Hacen falta los dos.
- `to authenticated` solo dice que hay sesión. Siempre con dueño:

  ```sql
  create policy "cada cual lo suyo" on public.cosas for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);
  ```

- `update` lleva `using` **y** `with check`: sin el segundo, alguien le pasa su
  fila a otro. Además necesita una política de `select`, o cambia 0 filas sin error.
- No uses `auth.role()`; usa `to`. Escribe `(select auth.uid())`, no
  `auth.uid()` suelto: así se calcula una vez y no por fila.

**Funciones**
- `security definer` se salta RLS. No la uses para «arreglar» un permiso. Si hace
  falta: `set search_path = ''`, nombres completos (`public.cosas`) y revisar
  `auth.uid()` adentro.
- Toda función nueva la puede llamar cualquiera. Termina con
  `revoke all on function … from public, anon;` y un `grant execute` solo a quien
  corresponde. Lo del equipo va en el esquema `admin`.
- Una función que usa una política necesita `execute` para quien consulta la
  tabla. Si se lo quitas, la política falla.
- Límites de largo y de cantidad en el servidor: cualquiera puede llamar la
  función sin pasar por la app.

**Cuentas y vistas**
- Nunca decidas permisos con `user_metadata`: la persona lo puede editar. Lo de
  `app_metadata` o el JWT puede estar atrasado hasta que se renueve la sesión.
- Borrar una cuenta no anula al tiro su sesión abierta.
- Una vista se salta RLS salvo con `with (security_invoker = true)`.
- Reemplazar un archivo en Storage pide políticas de `insert`, `select` y `update`.
- En el cliente, solo `sb_publishable_*`.

## Rendimiento

Lee la regla que toca en `references/` antes de escribir. Los textos son de
Supabase y están en inglés; si chocan con lo de arriba, gana lo de arriba.

| Vas a… | Lee |
|---|---|
| Crear una tabla | `schema-data-types`, `schema-constraints`, `schema-primary-keys`, `schema-foreign-key-indexes`, `schema-lowercase-identifiers` |
| Escribir RLS o permisos | `security-rls-basics`, `security-rls-performance`, `security-privileges` |
| Crear un índice | `query-missing-indexes`, `query-composite-indexes`, `query-partial-indexes`, `query-covering-indexes`, `query-index-types` |
| Buscar en JSON o texto | `advanced-jsonb-indexing`, `advanced-full-text-search` |
| Guardar o listar mucho | `data-upsert`, `data-batch-inserts`, `data-pagination`, `data-n-plus-one` |
| Bloqueos y cron | `lock-short-transactions`, `lock-deadlock-prevention`, `lock-advisory` |
| Ver por qué está lento | `monitor-explain-analyze`, `monitor-pg-stat-statements`, `monitor-vacuum-analyze` |

- No instales extensiones por una sugerencia de ahí: se pregunta primero.
- `explain analyze` **ejecuta** la consulta. En producción solo con lecturas y por
  `node bin/sql-produccion.js consultar`.
- Mide antes y después. Un índice que nadie usa solo hace más lento guardar.

## Diagnosticar

Supabase cambia seguido: confirma en su documentación (cualquier página de
`supabase.com/docs` con `.md` al final) y en `supabase.com/changelog.md` antes de
culpar al código. Después de dos o tres intentos fallidos, para y replantea.

| Se ve | Suele ser |
|---|---|
| Lista vacía sin error | RLS sin política de `select`, o sin sesión |
| `permission denied for table/function` | Falta `grant`, no una política |
| Guardar no cambia nada y no reclama | `update` sin política de `select` |
| `PGRST202`, función no encontrada | SQL sin aplicar, o parámetros con otro nombre |
