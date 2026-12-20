-- Feed de calendario suscribible.
--
-- APLÍCALO UNA VEZ en el SQL Editor de Supabase ANTES de mergear el PR que
-- llama a estas RPC. Cloudflare Pages despliega los archivos estáticos, pero
-- no ejecuta migraciones de Supabase por sí sola.
--
-- REAPLICAR el 2026-09-19 (o después): `calendar_feed_data` cambió para incluir
-- las casillas con fecha propia. Basta con correr el archivo entero.
--
-- QUÉ RESUELVE. El .ics que la app descarga es una foto: si después cambias una
-- fecha, el archivo ya bajado no se entera. Un feed es una URL que Google
-- consulta cada 8–24 horas, así que la suscripción se hace una vez y queda.
--
-- POR QUÉ HAY UN TOKEN Y NO UN LOGIN. Google consulta la URL desde sus
-- servidores, sin sesión y sin cookies. La única forma de que sepa de quién es
-- el calendario es que el secreto vaya en la propia URL.
--
-- QUÉ VE QUIEN TENGA LA URL. Nombre de ramo, nombre de evaluación, cuánto vale
-- y su fecha. NUNCA notas: `calendar_feed_data` las descarta al armar la
-- respuesta, no las devuelve para que otro las filtre. Un token filtrado
-- expone en qué anda el estudiante, no cómo le va.

create table if not exists public.calendar_feeds (
  -- ON DELETE CASCADE no es opcional: sin esto el feed sobrevive al borrado de
  -- cuenta y la política de privacidad pasa a ser mentira sin que nada falle.
  user_id    uuid primary key references auth.users(id) on delete cascade,
  token      text not null unique,
  created_at timestamptz not null default now()
);

alter table public.calendar_feeds enable row level security;

-- Nadie llega a esta tabla desde el cliente: las tres funciones de abajo son la
-- única puerta. Sin políticas, RLS deja todo fuera.
revoke all on public.calendar_feeds from anon, authenticated;

-- Dos UUID v4 concatenados: ~244 bits de entropía, sin depender de pgcrypto.
create or replace function public.calendar_feed_new_token()
returns text
language sql
volatile
set search_path = ''
as $$
  select replace(gen_random_uuid()::text, '-', '') ||
         replace(gen_random_uuid()::text, '-', '');
$$;

-- Devuelve el token del usuario que llama, creándolo la primera vez.
create or replace function public.calendar_feed_token()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  t   text;
begin
  if uid is null then
    raise exception 'hay que haber iniciado sesión';
  end if;

  insert into public.calendar_feeds (user_id, token)
  values (uid, public.calendar_feed_new_token())
  on conflict (user_id) do nothing;

  select token into t from public.calendar_feeds where user_id = uid;
  return t;
end;
$$;

-- Regenera el token: la URL anterior deja de funcionar al instante.
create or replace function public.calendar_feed_revoke()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  t   text := public.calendar_feed_new_token();
begin
  if uid is null then
    raise exception 'hay que haber iniciado sesión';
  end if;

  insert into public.calendar_feeds (user_id, token)
  values (uid, t)
  on conflict (user_id) do update set token = excluded.token, created_at = now();

  return t;
end;
$$;

-- La lee la Cloudflare Pages Function con la clave publishable, sin sesión.
--
-- Devuelve SOLO evaluaciones con fecha, y de cada una solo lo que un evento de
-- calendario necesita. El blob de `user_ramos` trae las notas adentro: se
-- quedan acá y no cruzan nunca la frontera.
-- OJO al reaplicar: cambiar las columnas (`hora`, después `tipo`) cambia el
-- tipo de retorno, y Postgres no deja hacerlo con `create or replace`. Hay que
-- soltarla primero. Los permisos de más abajo se vuelven a otorgar en el mismo
-- archivo, así que basta con correrlo entero.
--
-- REAPLICAR el 2026-12-20 (o después): el semestre que termina ya no se borra
-- del calendario, y la toma de ramos entra sola (Lucas, 2026-12-20: «no quiero
-- que tengamos que vincularlo de nuevo»). La suscripción nunca se cortaba: el
-- token es de la cuenta, no del semestre. Lo que pasaba era otra cosa:
--   1. Al archivar, `ramos` queda vacío y el feed devolvía cero eventos, así
--      que Google BORRABA del calendario todas las pruebas del semestre recién
--      terminado. Ahora los ramos archivados del último año siguen saliendo,
--      con el mismo título y fecha que tenían, así que su UID es el mismo y
--      Google los deja donde estaban (no los borra y vuelve a crear).
--   2. Entre semestres no había nada que mostrar. Las tomas que la persona
--      anota en Inicio (S.tomasRamos, tomas-ramos.js) salen como eventos con
--      hora: «Primera toma de ramos», «Segunda toma de ramos»… por orden de
--      fecha, igual que en la app.
-- `tipo` dice qué es cada fila: 'evaluacion' o 'toma'. La función de Pages
-- vieja no lo lee y la nueva sin esta columna trata todo como evaluación, así
-- que el orden en que se publiquen el SQL y el deploy no rompe nada.
drop function if exists public.calendar_feed_data(text);

create function public.calendar_feed_data(p_token text)
returns table (ramo text, evaluacion text, peso numeric, fecha text, hora text, tipo text)
language sql
security definer
set search_path = public
as $$
  with dueno as (
    select u.data
    from public.calendar_feeds f
    join public.user_ramos u on u.user_id = f.user_id
    where f.token = p_token
  ),
  -- Los ramos en curso y los archivados del último año. `jsonb_array_elements`
  -- revienta con algo que no sea un arreglo, y un error acá deja el feed
  -- respondiendo 503 para siempre: cada nivel se revisa antes de abrirlo.
  ramos as (
    select r, false as archivado
    from dueno
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(dueno.data->'ramos') = 'array' then dueno.data->'ramos' else '[]'::jsonb end) r
    union all
    select r, true as archivado
    from dueno
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(dueno.data->'historial') = 'array' then dueno.data->'historial' else '[]'::jsonb end) h
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(h->'ramos') = 'array' then h->'ramos' else '[]'::jsonb end) r
  ),
  cats as (
    select r, archivado, c
    from ramos
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(r->'categorias') = 'array' then r->'categorias' else '[]'::jsonb end) c
    where jsonb_typeof(c) = 'object'
  ),
  -- Hasta dónde se mira atrás en lo archivado: un año alcanza para encontrar
  -- «cuándo fue el examen de Cálculo» y no arrastra la carrera entera.
  desde as (select to_char(current_date - 366, 'YYYY-MM-DD') as dia)
  select
    r->>'nombre'                       as ramo,
    c->>'nombre'                       as evaluacion,
    coalesce((c->>'peso')::numeric, 0) as peso,
    c->>'fecha'                        as fecha,
    -- La hora es opcional y vive aparte de la fecha. El feed la valida acá
    -- también: el blob lo escribe el navegador del estudiante, así que llega
    -- como venga y no como uno espera.
    nullif(c->>'hora', '')             as hora,
    'evaluacion'                       as tipo
  from cats, desde
  where nullif(c->>'fecha', '') is not null
    and (not archivado or c->>'fecha' >= desde.dia)
    -- Si TODAS las casillas del grupo ya tienen fecha propia, la del grupo no
    -- aporta: mostraría lo mismo en otro día. `agendaEvents` en app.js corta por
    -- lo mismo, así que el .ics que se descarga ya lo hacía y el feed no: el
    -- calendario suscrito mostraba un "Controles" de más.
    and not (
      (select count(*) from jsonb_array_elements(coalesce(c->'notas','[]'::jsonb)) x
        where nullif(x->>'fecha','') is not null) > 0
      and (select count(*) from jsonb_array_elements(coalesce(c->'notas','[]'::jsonb)) x
            where nullif(x->>'fecha','') is null) = 0
      and coalesce(nullif(c->>'slots','')::int, 0) <=
          (select count(*) from jsonb_array_elements(coalesce(c->'notas','[]'::jsonb)) x
            where nullif(x->>'fecha','') is not null)
    )
  union all
  -- Una casilla con fecha propia ("Control 2" dentro de "Controles") es un
  -- evento aparte, con su nombre. Antes el feed solo miraba la fecha de la
  -- categoría y estas fechas, que la app sí muestra en su Agenda, nunca
  -- llegaban al calendario suscrito. De la nota se toma SOLO nombre, fecha y
  -- hora: el valor se queda acá, igual que siempre.
  -- El peso de la casilla es el del grupo repartido en partes iguales cuando
  -- el grupo declara cuántas casillas tiene y no descarta ninguna; si no, null,
  -- que es lo que devuelve `pesoEventoAgenda` en ese caso.
  select
    r->>'nombre'                       as ramo,
    -- Sin nombre propio hereda el del grupo. Vacío dejaba el título del evento
    -- en "null — Cálculo I".
    coalesce(nullif(n->>'nombre',''), c->>'nombre') as evaluacion,
    -- `dropLowest: false` NO es descartar: solo 'true' lo es. Y cuando el peso
    -- individual no se puede saber va null, no el del grupo: decir que un
    -- laboratorio vale el 30% que se reparten tres es un número falso, y es
    -- justo lo que `pesoEventoAgenda` evita devolviendo null.
    case
      when (c->>'slots') ~ '^[1-9][0-9]*$' and (c->'dropLowest') is distinct from 'true'::jsonb
        then round(coalesce((c->>'peso')::numeric, 0) / (c->>'slots')::numeric, 2)
      else null
    end                                as peso,
    n->>'fecha'                        as fecha,
    nullif(n->>'hora', '')             as hora,
    'evaluacion'                       as tipo
  from cats, desde
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(c->'notas') = 'array' then c->'notas' else '[]'::jsonb end) n
  where jsonb_typeof(n) = 'object'
    and nullif(n->>'fecha', '') is not null
    and (not archivado or n->>'fecha' >= desde.dia)
  union all
  -- Las tomas de ramos que la persona anotó en Inicio. Solo día y hora: el
  -- nombre sale del orden, como en `tomasOrdenadas` (tomas-ramos.js). Una toma
  -- sin hora válida la app no la muestra, así que el feed tampoco.
  select
    null                               as ramo,
    coalesce((array['Primera','Segunda','Tercera','Cuarta','Quinta','Sexta'])[t.n], t.n || '.ª')
      || ' toma de ramos'              as evaluacion,
    null                               as peso,
    t.fecha,
    t.hora,
    'toma'                             as tipo
  from (
    select x->>'fecha' as fecha, x->>'hora' as hora,
           row_number() over (order by x->>'fecha', x->>'hora')::int as n
    from dueno
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(dueno.data->'tomasRamos') = 'array' then dueno.data->'tomasRamos' else '[]'::jsonb end) x
    where jsonb_typeof(x) = 'object'
      and (x->>'fecha') ~ '^\d{4}-\d{2}-\d{2}$'
      and (x->>'hora') ~ '^([01]\d|2[0-3]):[0-5]\d$'
  ) t
  where t.n <= 6
  -- Por posición: tras un UNION, ORDER BY solo acepta columnas de salida.
  order by 4, 5 nulls first;
$$;

revoke all on function public.calendar_feed_data(text) from public;
grant execute on function public.calendar_feed_data(text) to anon, authenticated;
-- Supabase le da EXECUTE a anon por defecto en cada función nueva, y quitárselo
-- a `public` no alcanza: son permisos separados. Estas piden sesión por dentro
-- (auth.uid()), así que sin sesión no devolvían nada, pero no hay razón para
-- que alguien sin cuenta pueda siquiera llamarlas.
revoke all on function public.calendar_feed_token()  from public, anon;
revoke all on function public.calendar_feed_revoke() from public, anon;
grant execute on function public.calendar_feed_token()   to authenticated;
grant execute on function public.calendar_feed_revoke()  to authenticated;
