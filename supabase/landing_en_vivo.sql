-- La landing «en vivo»: qué notas se están anotando en GradeHub ahora mismo.
--
-- REAPLICABLE. Cloudflare Pages no ejecuta SQL: se aplica a mano
-- (docs/guia/desplegar.md). Va aparte de estadisticas_publicas.sql porque esa
-- función promete devolver solo conteos; esta agrupa por sigla.
--
-- QUÉ ES. Debajo del Excel de la landing hay un muro con lo que pasa hoy
-- («alguien sacó un 7,0 en MAT1610», «3 notas nuevas en EAE1110») y un gráfico
-- con todas las notas de la plataforma (la más común, cuántas aprueban).
--
-- PRIVACIDAD. La llama cualquiera sin sesión, así que:
--   · Nunca sale un user_id, un nombre, una sección ni un nombre de ramo
--     escrito por alguien: solo siglas con forma de sigla (MAT1610, EAE1110).
--   · Un ramo entra al muro solo si lo tienen al menos 30 cuentas en
--     GradeHub (MINIMO_CUENTAS_RAMO). Con menos, «alguien» podría tener nombre.
--   · El promedio de las notas nuevas de un ramo sale solo con 3 o más notas
--     nuevas en la ventana; con menos se dice cuántas hubo y nada más.
--   · El gráfico de notas es de toda la plataforma (sin ramo ni U).
--
-- CÓMO SABE QUÉ ES NUEVO. Las notas guardadas no traen hora. pg_cron cuenta
-- cada 10 minutos, por sigla, cuántas notas hay, su suma y cuántos 7,0, y
-- guarda la foto anterior. La diferencia entre las dos fotos son las notas de
-- esos 10 minutos. Si alguien borra o cambia una nota la diferencia puede
-- bajar: lo negativo se descarta, nunca se inventa.

-- Valor numérico de una nota, o null si no es una nota de 1 a 7.
create or replace function public.landing_valor_nota(n jsonb)
returns numeric
language sql
immutable
as $$
  select case when (n->>'valor') ~ '^[0-9]+(\.[0-9]+)?$'
              and (n->>'valor')::numeric between 1 and 7
         then (n->>'valor')::numeric end;
$$;

create or replace function public.landing_en_vivo_calcular()
returns jsonb
language sql
stable
set search_path = public
as $$
  with notas as (
    select u.user_id, upper(r->>'sigla') as sigla, public.landing_valor_nota(n) as v
    from public.user_ramos u
    cross join lateral jsonb_array_elements(coalesce(u.data->'ramos', '[]'::jsonb)) r
    cross join lateral jsonb_array_elements(coalesce(r->'categorias', '[]'::jsonb)) c
    cross join lateral jsonb_array_elements(coalesce(c->'notas', '[]'::jsonb)) n
  ), validas as (
    select * from notas where v is not null
  ), cursos as (
    -- Cuántas cuentas tienen cada sigla, con o sin notas: es el umbral.
    select upper(r->>'sigla') as sigla, count(distinct u.user_id) as cuentas
    from public.user_ramos u
    cross join lateral jsonb_array_elements(coalesce(u.data->'ramos', '[]'::jsonb)) r
    where upper(r->>'sigla') ~ '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$'
    group by 1
  )
  select jsonb_build_object(
    'hist', coalesce((select jsonb_object_agg(d, k) from (
        select to_char(round(v, 1), 'FM0.0') as d, count(*) as k from validas group by 1) h), '{}'::jsonb),
    'por_sigla', coalesce((select jsonb_object_agg(c.sigla, jsonb_build_object(
          'c', c.cuentas, 'n', coalesce(a.n, 0), 's', coalesce(a.s, 0), 'x', coalesce(a.x, 0)))
        from cursos c
        left join (select sigla, count(*) as n, sum(v) as s, count(*) filter (where v >= 7) as x
                   from validas group by 1) a on a.sigla = c.sigla), '{}'::jsonb)
  );
$$;

-- Una sola fila. Sin políticas y sin permisos: la única puerta es la función.
create table if not exists public.landing_en_vivo_cache (
  id boolean primary key default true check (id),
  datos jsonb not null,
  actualizado_at timestamptz not null default now(),
  previo jsonb,
  previo_at timestamptz
);
alter table public.landing_en_vivo_cache enable row level security;
revoke all on table public.landing_en_vivo_cache from public, anon, authenticated;

create or replace function public.landing_en_vivo_refrescar()
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.landing_en_vivo_cache as c (id, datos, actualizado_at)
  values (true, public.landing_en_vivo_calcular(), now())
  on conflict (id) do update set
    previo = c.datos, previo_at = c.actualizado_at,
    datos = excluded.datos, actualizado_at = excluded.actualizado_at;
$$;

create or replace function public.landing_en_vivo()
returns jsonb
language sql
security definer
stable
set search_path = public
as $$
  with c as (select * from public.landing_en_vivo_cache),
  hist as (select d, (k)::bigint as k from c, jsonb_each_text(c.datos->'hist') as h(d, k)),
  delta as (
    select s as sigla,
      greatest(0, (a->>'n')::bigint - coalesce((c.previo->'por_sigla'->s->>'n')::bigint, (a->>'n')::bigint)) as nuevas,
      greatest(0, (a->>'s')::numeric - coalesce((c.previo->'por_sigla'->s->>'s')::numeric, (a->>'s')::numeric)) as suma,
      greatest(0, (a->>'x')::bigint - coalesce((c.previo->'por_sigla'->s->>'x')::bigint, (a->>'x')::bigint)) as sietes
    from c, jsonb_each(c.datos->'por_sigla') as p(s, a)
    where (a->>'c')::int >= 30   -- MINIMO_CUENTAS_RAMO
      and c.previo is not null
  )
  select jsonb_build_object(
    'actualizado_at', c.actualizado_at,
    'desde', c.previo_at,
    'hist', c.datos->'hist',
    'comun', (select d from hist order by k desc, d desc limit 1),
    'aprueban', (select round(100.0 * sum(k) filter (where d::numeric >= 4) / nullif(sum(k), 0)) from hist),
    'momentos', (select coalesce(jsonb_agg(jsonb_build_object('sigla', sigla, 'nuevas', nuevas, 'sietes', sietes,
               'promedio', case when nuevas >= 3 then round(suma / nuevas, 1) end) order by nuevas desc, sigla), '[]'::jsonb)
      from (select * from delta where nuevas > 0 order by nuevas desc, sigla limit 12) t)
  )
  from c;
$$;

revoke all on function public.landing_valor_nota(jsonb) from public, anon, authenticated;
revoke all on function public.landing_en_vivo_calcular() from public, anon, authenticated;
revoke all on function public.landing_en_vivo_refrescar() from public, anon, authenticated;
revoke all on function public.landing_en_vivo() from public;
grant execute on function public.landing_en_vivo() to anon, authenticated;

select public.landing_en_vivo_refrescar();

-- Cada 10 minutos, desfasado 5 del conteo de estadisticas_publicas para no
-- recorrer user_ramos dos veces a la vez. Nombre estable: reaplicar no duplica.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-landing-en-vivo', '5-59/10 * * * *', 'select public.landing_en_vivo_refrescar()');
  else
    raise notice 'pg_cron no está activo: el muro de la landing no se va a refrescar.';
  end if;
end $$;
