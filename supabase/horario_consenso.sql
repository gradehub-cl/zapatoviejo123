-- Horarios de secciones por consenso (armador a mano, Lucas 2026-12-16).
--
-- REAPLICABLE. Se aplica a mano (docs/guia/desplegar.md).
--
-- Fuera de la UC no hay oferta pública de secciones que podamos leer (U-Campus
-- de la UChile prohíbe en su robots.txt a los agentes de IA y a los lectores
-- automáticos). Así que el horario de cada sección lo ponen los estudiantes en
-- el armador a mano (src/app/armador-manual.js), y lo que coincide se sugiere a
-- los demás de su U, igual que las ponderaciones: desde 1 persona se sugiere
-- («Lo puso 1 estudiante») y con 3 personas distintas con los mismos bloques
-- queda como confirmado.
--
-- Fuente: los planes guardados (`horariosGuardados`, con `manual: true`) del
-- blob privado de user_ramos. Se proyecta solo universidad, tabla de bloques,
-- período, ramo, sección, los bloques y cuántas personas los respaldan. Nunca
-- user_id, nombres de planes ni notas.
--
-- Eco: un ramo que la persona tomó de una sugerencia y no cambió viene con
-- `sugerido: true` y no cuenta; si no, una sola persona se volvería consenso.
--
-- La tabla de bloques (`tabla`, el nombre de BLOQUES_HORARIO que usó el plan)
-- es parte de la llave: el módulo 3 de la FCFM no es el módulo 3 de Derecho.
--
-- Se precalcula cada 15 minutos con pg_cron, como date_consensus: el cálculo
-- recorre los blobs de todas las cuentas y no depende de quién pregunta.

create table if not exists public.horario_consenso_cache (
  tenant text not null,
  tabla text not null,
  periodo text not null,
  ramo_key text not null,
  seccion integer,
  bloques text not null,
  respaldos integer not null,
  actualizado_at timestamptz not null default now()
);
create index if not exists horario_consenso_cache_llave on public.horario_consenso_cache (tenant, periodo);
-- Sin políticas ni permisos: la única puerta es `horario_consenso`.
alter table public.horario_consenso_cache enable row level security;
revoke all on table public.horario_consenso_cache from public, anon, authenticated;

-- Misma limpieza que gradehub_consensus_norm (date_consensus.sql); se repite
-- acá para que el archivo se pueda aplicar solo.
create or replace function public.horario_consenso_norm(p_value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(
    translate(lower(trim(coalesce(p_value, ''))), 'áéíóúüñ', 'aeiouun'),
    '[[:space:]]+', ' ', 'g'
  );
$$;

create or replace function public.horario_consenso_calcular()
returns table (
  tenant text,
  tabla text,
  periodo text,
  ramo_key text,
  seccion integer,
  bloques text,
  respaldos integer
)
language sql
stable
set search_path = ''
as $$
  with planes as (
    select u.user_id, nullif(u.data->>'tenant', '') as tenant, g as plan
    from public.user_ramos as u
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(u.data->'horariosGuardados') = 'array' then u.data->'horariosGuardados' else '[]'::jsonb end
    ) as g
    where u.data ? 'horariosGuardados'
      and g->>'manual' = 'true'
      and g->>'periodo' ~ '^[0-9]{4}-[12v]$'
      and coalesce(g->>'tabla', '') <> ''
  ),
  ramos as (
    select
      p.user_id, p.tenant,
      left(p.plan->>'tabla', 40) as tabla,
      p.plan->>'periodo' as periodo,
      p.plan as plan,
      r->>'sigla' as clave,
      public.horario_consenso_norm(r->>'sigla') as ramo_key,
      case when r->>'seccion' ~ '^[0-9]{1,3}$' and (r->>'seccion')::int >= 1 then (r->>'seccion')::int end as seccion
    from planes as p
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(p.plan->'ramos') = 'array' then p.plan->'ramos' else '[]'::jsonb end
    ) as r
    where p.tenant is not null
      and coalesce(r->>'sigla', '') <> ''
      and coalesce(r->>'sugerido', 'false') <> 'true'
  ),
  patrones as (
    -- Los bloques del ramo en ese plan, ordenados, como texto: «L1,L2,W3a»
    -- (día, módulo y «a» si es ayudantía).
    select ra.user_id, ra.tenant, ra.tabla, ra.periodo, ra.ramo_key, ra.seccion,
      (select string_agg(distinct (b->>'dia') || (b->>'modulo') || case when b->>'fijo' = 'false' then 'a' else '' end, ',')
       from jsonb_array_elements(
         case when jsonb_typeof(ra.plan->'bloques') = 'array' then ra.plan->'bloques' else '[]'::jsonb end
       ) as b
       where b->>'sigla' = ra.clave
         and b->>'dia' in ('L', 'M', 'W', 'J', 'V', 'S')
         and b->>'modulo' ~ '^[0-9]{1,2}$') as bloques
    from ramos as ra
  ),
  votos as (
    select pa.tenant, pa.tabla, pa.periodo, pa.ramo_key, pa.seccion, pa.bloques,
      count(distinct pa.user_id)::integer as respaldos
    from patrones as pa
    where pa.bloques is not null and pa.bloques <> '' and length(pa.bloques) <= 200
    group by pa.tenant, pa.tabla, pa.periodo, pa.ramo_key, pa.seccion, pa.bloques
  ),
  orden as (
    select v.*, row_number() over (
      partition by v.tenant, v.tabla, v.periodo, v.ramo_key, v.seccion
      order by v.respaldos desc, v.bloques) as n
    from votos as v
  )
  -- Hasta 3 variantes por sección: la más respaldada primero.
  select o.tenant, o.tabla, o.periodo, o.ramo_key, o.seccion, o.bloques, o.respaldos
  from orden as o
  where o.n <= 3;
$$;

create or replace function public.horario_consenso_refrescar()
returns void
language sql
security definer
set search_path = ''
as $$
  lock table public.horario_consenso_cache in exclusive mode;
  delete from public.horario_consenso_cache where true;
  insert into public.horario_consenso_cache (tenant, tabla, periodo, ramo_key, seccion, bloques, respaldos)
  select c.tenant, c.tabla, c.periodo, c.ramo_key, c.seccion, c.bloques, c.respaldos
  from public.horario_consenso_calcular() as c;
$$;

-- Lo que ve la app: los horarios de su U, su tabla de bloques y el período que
-- está armando. Solo con sesión.
create or replace function public.horario_consenso(p_tenant text, p_tabla text, p_periodo text)
returns table (
  ramo_key text,
  seccion integer,
  bloques text,
  respaldos integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.ramo_key, c.seccion, c.bloques, c.respaldos
  from public.horario_consenso_cache as c
  where auth.uid() is not null
    and c.tenant = p_tenant
    and c.tabla = p_tabla
    and c.periodo = p_periodo
    -- Si el refresco deja de correr, la sugerencia se apaga sola.
    and c.actualizado_at > now() - interval '1 day'
  order by c.ramo_key, c.seccion nulls last, c.respaldos desc
  limit 3000;
$$;

revoke all on function public.horario_consenso_norm(text) from public, anon, authenticated;
revoke all on function public.horario_consenso_calcular() from public, anon, authenticated;
revoke all on function public.horario_consenso_refrescar() from public, anon, authenticated;
revoke all on function public.horario_consenso(text, text, text) from public, anon;
grant execute on function public.horario_consenso(text, text, text) to authenticated;

select public.horario_consenso_refrescar();

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-horarios-consenso', '*/15 * * * *', 'select public.horario_consenso_refrescar()');
  else
    raise notice 'pg_cron no está activo: los horarios por consenso no se van a refrescar.';
  end if;
end $$;
