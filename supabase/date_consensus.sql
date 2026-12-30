-- Consenso agregado de fechas y horas de evaluaciones.
--
-- REAPLICABLE. Cloudflare Pages no ejecuta migraciones SQL: se aplica a mano
-- (docs/guia/desplegar.md). La firma de `date_consensus(text)` no cambia.
--
-- La fuente es el blob privado de user_ramos, pero la función proyecta solo la
-- identidad del ramo/evaluación, fecha/hora y cuántas personas la respaldan.
-- Nunca devuelve user_id ni notas. Solo cuentan decisiones explícitas cuyo
-- origen es `usuario`: catálogo y consenso no pueden hacerse eco a sí mismos.
--
-- Respaldo: desde 1 persona se devuelve (#1438, 2026-12-07: la app lo muestra
-- como «Reportada por 1 estudiante» para sugerir lo antes posible) y con 3
-- personas distintas es consenso. Fecha y hora se cuentan por separado, cada
-- una con su empate. Antes solo salía con 3 (era 5; Martín lo bajó a 3 el
-- 2026-11-26). Las apps viejas siguen filtrando por 3 de su lado.
--
-- SE PRECALCULA (2026-11-26). El cálculo descomprime el JSON de TODAS las
-- cuentas: ~730 ms con 1.887 cuentas, y crece con cada cuenta nueva. El día que
-- la Agenda empezó a pedirlo, cada sesión pagaba eso y en la hora punta 42
-- llamadas murieron en el timeout de 8 s. El resultado no depende de quién
-- pregunta, solo de la universidad, así que pg_cron lo calcula una vez cada 15
-- minutos para todas y `date_consensus` lee esa tabla (< 1 ms).
-- Consecuencia: una fecha recién acordada tarda hasta 15 minutos en sugerirse,
-- y una cuenta borrada deja de contar en el refresco siguiente. La tabla no
-- guarda user_id: solo lo mismo que la función ya devolvía.
--
-- MÁS LIVIANO (2026-12-25), mismo resultado. Con 2.392 cuentas ya tardaba 5 s:
-- recorría el JSON dos veces, normalizaba el nombre de las ~47.000 notas antes
-- de botar las que no tienen fecha y leía el registro de pautas por cada ramo.
--
-- PERÍODO Y SECCIÓN (#1438, 2026-12-07). Antes se agrupaba solo por
-- universidad, ramo y evaluación: en un ramo no coordinado (cada sección con
-- su profe y sus fechas) se mezclaban las secciones, y los aportes sin
-- sección entraban igual. Ahora:
--   * El período sale de la fecha (ene-feb cuentan para el -2 del año
--     anterior, mar-jul -1, ago-dic -2) y solo se sirve el período actual.
--   * Ramo coordinado: todo el ramo vota junto y la sección no importa. Lo
--     sirve `date_consensus`, con las mismas columnas de siempre (las apps
--     viejas lo siguen leyendo igual).
--   * Ramo no coordinado (`coordinado:false` en pautas_catalogo_registro):
--     cada sección vota y recibe lo suyo; un aporte sin sección no cuenta. Lo
--     sirve `date_consensus_secciones`, que devuelve además la sección.
--     `date_consensus` ya no devuelve nada de esos ramos.
-- Lee pautas_catalogo_registro de consenso_periodo.sql.

create or replace function public.gradehub_consensus_norm(p_value text)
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

create table if not exists public.date_consensus_cache (
  tenant text not null,
  ramo_key text not null,
  categoria_key text not null,
  nota_key text,
  fecha text not null,
  fecha_respaldos integer not null,
  hora text,
  hora_respaldos integer,
  actualizado_at timestamptz not null default now()
);
-- null = ramo coordinado (la sección no importa).
alter table public.date_consensus_cache add column if not exists periodo text;
alter table public.date_consensus_cache add column if not exists seccion integer;
create index if not exists date_consensus_cache_tenant on public.date_consensus_cache (tenant);

-- Período académico de una fecha, igual que periodo_catalogo() de
-- consenso_periodo.sql pero desde un día civil de Chile.
create or replace function public.date_consensus_periodo(p_fecha date)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when extract(month from p_fecha) <= 2 then (extract(year from p_fecha)::int - 1)::text || '-2'
    when extract(month from p_fecha) <= 7 then extract(year from p_fecha)::int::text || '-1'
    else extract(year from p_fecha)::int::text || '-2'
  end;
$$;

-- En producción ya existe (consenso_periodo.sql la crea con su semilla):
-- esto solo deja el archivo aplicable solo en una base vacía o de prueba.
create table if not exists public.pautas_catalogo_registro(
 tenant text not null,clave text not null,periodo text not null default '',nombre text not null,nombre_norm text not null,definicion jsonb not null,
 primary key(tenant,clave,periodo));
alter table public.pautas_catalogo_registro enable row level security;
revoke all on public.pautas_catalogo_registro from public,anon,authenticated;

-- Un ramo es no coordinado si el registro de pautas lo marca así en
-- cualquiera de sus filas, por sigla (clave) o por nombre normalizado.
create or replace function public.date_consensus_no_coordinado(p_tenant text, p_ramo_key text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.pautas_catalogo_registro as pr
    where pr.tenant = p_tenant
      and (pr.clave = p_ramo_key or pr.clave = upper(p_ramo_key)
           or pr.nombre_norm = public.gradehub_consensus_norm(p_ramo_key))
      and pr.definicion->>'coordinado' = 'false'
  );
$$;
-- Sin políticas y sin permisos: la única puerta es `date_consensus`.
alter table public.date_consensus_cache enable row level security;
revoke all on table public.date_consensus_cache from public, anon, authenticated;

-- El cálculo de siempre, para todas las universidades de una pasada: `tenant`
-- es una llave más en cada agrupación y en cada cruce.
-- Cambió lo que devuelve (período y sección): hay que borrarla antes. Solo la
-- llama date_consensus_refrescar, que se recrea más abajo.
drop function if exists public.date_consensus_calcular();
create or replace function public.date_consensus_calcular()
returns table (
  tenant text,
  ramo_key text,
  periodo text,
  seccion integer,
  categoria_key text,
  nota_key text,
  fecha text,
  fecha_respaldos integer,
  hora text,
  hora_respaldos integer
)
language sql
stable
set search_path = ''
as $$
  with raw as materialized (
    -- La fecha de la categoría completa y la propia de cada nota, en una sola
    -- pasada por el JSON. La fecha se filtra acá, antes de normalizar nombres:
    -- son decenas de miles de notas y casi ninguna tiene fecha.
    select
      u.user_id,
      nullif(r->'origen'->>'tenant', '') as tenant,
      nullif(r->'origen'->>'ramoKey', '') as ramo_key,
      case when r->>'seccion' ~ '^[0-9]{1,3}$' and (r->>'seccion')::int >= 1 then (r->>'seccion')::int end as seccion,
      c->>'nombre' as categoria,
      x.es_nota,
      x.e->>'nombre' as nota,
      x.e->>'fecha' as fecha,
      nullif(x.e->>'hora', '') as hora,
      x.e->>'fechaOrigen' as fecha_origen,
      x.e->>'horaOrigen' as hora_origen
    from public.user_ramos as u
    cross join lateral jsonb_array_elements(coalesce(u.data->'ramos', '[]'::jsonb)) as r
    cross join lateral jsonb_array_elements(coalesce(r->'categorias', '[]'::jsonb)) as c
    cross join lateral (
      select c as e, false as es_nota
      union all
      select n, true from jsonb_array_elements(coalesce(c->'notas', '[]'::jsonb)) as n
    ) as x
    where x.e->>'fecha' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
  ),
  normales as materialized (
    select
      raw.user_id, raw.tenant, raw.ramo_key, raw.seccion,
      public.gradehub_consensus_norm(raw.categoria) as categoria_key,
      case when raw.es_nota then public.gradehub_consensus_norm(raw.nota) end as nota_key,
      raw.fecha, raw.hora, raw.fecha_origen, raw.hora_origen
    from raw
    where raw.tenant is not null
      and raw.ramo_key is not null
      and to_char(to_date(raw.fecha, 'YYYY-MM-DD'), 'YYYY-MM-DD') = raw.fecha
      -- Las fechas se reaprenden por semestre. Se conserva algo de pasado para
      -- evaluaciones recién rendidas y cinco meses hacia delante para el curso.
      and to_date(raw.fecha, 'YYYY-MM-DD') between current_date - 42 and current_date + 150
  ),
  fechas as (
    select *
    from normales
    where categoria_key <> ''
      and (nota_key is null or nota_key <> '')
  ),
  no_coordinados as materialized (
    -- El registro se lee una vez, no una por ramo. Mismo criterio que
    -- date_consensus_no_coordinado.
    select pr.tenant, pr.clave, pr.nombre_norm
    from public.pautas_catalogo_registro as pr
    where pr.definicion->>'coordinado' = 'false'
  ),
  ramos as materialized (
    -- Materializado a propósito: si no, el planificador lo mezcla con `valid`
    -- y vuelve a mirar el registro por cada fecha en vez de una vez por ramo.
    select k.tenant, k.ramo_key,
      exists (
        select 1
        from no_coordinados as nc
        where nc.tenant = k.tenant
          and (nc.clave = k.ramo_key or nc.clave = upper(k.ramo_key) or nc.nombre_norm = k.ramo_norm)
      ) as no_coordinado
    from (
      select d.tenant, d.ramo_key, public.gradehub_consensus_norm(d.ramo_key) as ramo_norm
      from (select distinct f.tenant, f.ramo_key from fechas as f) as d
    ) as k
  ),
  valid as (
    -- `seccion` pasa a ser parte de la llave solo en ramos no coordinados;
    -- ahí un aporte sin sección queda fuera hasta que la persona la ponga.
    select
      f.user_id, f.tenant, f.ramo_key,
      public.date_consensus_periodo(to_date(f.fecha, 'YYYY-MM-DD')) as periodo,
      case when ra.no_coordinado then f.seccion end as seccion,
      f.categoria_key, f.nota_key, f.fecha, f.hora, f.fecha_origen, f.hora_origen
    from fechas as f
    join ramos as ra on ra.tenant = f.tenant and ra.ramo_key = f.ramo_key
    where not ra.no_coordinado or f.seccion is not null
  ),
  date_votes as (
    select
      v.tenant,
      v.ramo_key,
      v.periodo,
      v.seccion,
      v.categoria_key,
      v.nota_key,
      v.fecha,
      count(distinct user_id)::integer as respaldos
    from valid as v
    where fecha_origen = 'usuario'
    group by v.tenant, v.ramo_key, v.periodo, v.seccion, v.categoria_key, v.nota_key, v.fecha
    having count(distinct user_id) >= 1
  ),
  date_winners as materialized (
    -- Si dos fechas empatan en el mayor respaldo no se elige ninguna. Se
    -- ordena una vez en vez de cruzar cada fecha con todas las demás.
    select tenant, ramo_key, periodo, seccion, categoria_key, nota_key, fecha, respaldos
    from (
      select d.*,
        rank() over (partition by tenant, ramo_key, periodo, seccion, categoria_key, nota_key order by respaldos desc) as puesto,
        count(*) over (partition by tenant, ramo_key, periodo, seccion, categoria_key, nota_key, respaldos) as empatadas
      from date_votes as d
    ) as x
    where puesto = 1 and empatadas = 1
  ),
  hour_votes as (
    select
      v.tenant,
      v.ramo_key,
      v.periodo,
      v.seccion,
      v.categoria_key,
      v.nota_key,
      v.fecha,
      v.hora,
      count(distinct user_id)::integer as respaldos
    from valid as v
    join date_winners as d
      on d.tenant = v.tenant
     and d.ramo_key = v.ramo_key
     and d.periodo = v.periodo
     and d.seccion is not distinct from v.seccion
     and d.categoria_key = v.categoria_key
     and d.nota_key is not distinct from v.nota_key
     and d.fecha = v.fecha
    where v.hora_origen = 'usuario'
      and v.hora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    group by v.tenant, v.ramo_key, v.periodo, v.seccion, v.categoria_key, v.nota_key, v.fecha, v.hora
    having count(distinct user_id) >= 1
  ),
  hour_winners as materialized (
    -- La hora tiene su propio umbral y su propio empate. Una fecha puede ganar
    -- aunque todavía no exista una hora compartida.
    select tenant, ramo_key, periodo, seccion, categoria_key, nota_key, fecha, hora, respaldos
    from (
      select h.*,
        rank() over (partition by tenant, ramo_key, periodo, seccion, categoria_key, nota_key, fecha order by respaldos desc) as puesto,
        count(*) over (partition by tenant, ramo_key, periodo, seccion, categoria_key, nota_key, fecha, respaldos) as empatadas
      from hour_votes as h
    ) as x
    where puesto = 1 and empatadas = 1
  )
  select
    d.tenant,
    d.ramo_key,
    d.periodo,
    d.seccion,
    d.categoria_key,
    d.nota_key,
    d.fecha,
    d.respaldos as fecha_respaldos,
    h.hora,
    h.respaldos as hora_respaldos
  from date_winners as d
  left join hour_winners as h
    on h.tenant = d.tenant
   and h.ramo_key = d.ramo_key
   and h.periodo = d.periodo
   and h.seccion is not distinct from d.seccion
   and h.categoria_key = d.categoria_key
   and h.nota_key is not distinct from d.nota_key
   and h.fecha = d.fecha;
$$;

-- Reemplaza la tabla entera. El candado deja leer mientras tanto (quien lee ve
-- la versión anterior hasta el commit) y evita que dos refrescos a la vez dejen
-- filas duplicadas.
create or replace function public.date_consensus_refrescar()
returns void
language sql
security definer
set search_path = ''
as $$
  lock table public.date_consensus_cache in exclusive mode;
  delete from public.date_consensus_cache where true;
  insert into public.date_consensus_cache
    (tenant, ramo_key, periodo, seccion, categoria_key, nota_key, fecha, fecha_respaldos, hora, hora_respaldos)
  select c.tenant, c.ramo_key, c.periodo, c.seccion, c.categoria_key, c.nota_key, c.fecha, c.fecha_respaldos, c.hora, c.hora_respaldos
  from public.date_consensus_calcular() as c;
$$;

create or replace function public.date_consensus(p_tenant text)
returns table (
  ramo_key text,
  categoria_key text,
  nota_key text,
  fecha text,
  fecha_respaldos integer,
  hora text,
  hora_respaldos integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.ramo_key, c.categoria_key, c.nota_key, c.fecha, c.fecha_respaldos, c.hora, c.hora_respaldos
  from public.date_consensus_cache as c
  where auth.uid() is not null
    and c.tenant = p_tenant
    -- Solo ramos coordinados del período actual (#1438).
    and c.seccion is null
    and c.periodo = public.date_consensus_periodo((now() at time zone 'America/Santiago')::date)
    -- Si el refresco deja de correr, la sugerencia se apaga sola en vez de
    -- seguir mostrando lo que los compañeros tenían hace días.
    and c.actualizado_at > now() - interval '1 day'
  order by c.ramo_key, c.categoria_key, c.nota_key;
$$;

-- Ramos no coordinados: lo mismo, por sección, solo del período actual.
create or replace function public.date_consensus_secciones(p_tenant text)
returns table (
  ramo_key text,
  seccion integer,
  categoria_key text,
  nota_key text,
  fecha text,
  fecha_respaldos integer,
  hora text,
  hora_respaldos integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.ramo_key, c.seccion, c.categoria_key, c.nota_key, c.fecha, c.fecha_respaldos, c.hora, c.hora_respaldos
  from public.date_consensus_cache as c
  where auth.uid() is not null
    and c.tenant = p_tenant
    and c.seccion is not null
    and c.periodo = public.date_consensus_periodo((now() at time zone 'America/Santiago')::date)
    and c.actualizado_at > now() - interval '1 day'
  order by c.ramo_key, c.seccion, c.categoria_key, c.nota_key;
$$;

revoke all on function public.gradehub_consensus_norm(text) from public, anon, authenticated;
revoke all on function public.date_consensus_periodo(date) from public, anon, authenticated;
revoke all on function public.date_consensus_no_coordinado(text, text) from public, anon, authenticated;
revoke all on function public.date_consensus_secciones(text) from public, anon;
grant execute on function public.date_consensus_secciones(text) to authenticated;
revoke all on function public.date_consensus_calcular() from public, anon, authenticated;
revoke all on function public.date_consensus_refrescar() from public, anon, authenticated;
revoke all on function public.date_consensus(text) from public, anon;
grant execute on function public.date_consensus(text) to authenticated;

-- Primera carga, para que al aplicar el archivo no quede un rato sin sugerencias.
select public.date_consensus_refrescar();

-- Cada 15 minutos. Nombre estable: volver a aplicar actualiza el trabajo en vez
-- de duplicarlo.
-- ponytail: cron.job_run_details suma ~96 filas al día por este trabajo; si
-- algún día pesa, borrar las de más de una semana.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-fechas-compartidas', '*/15 * * * *', 'select public.date_consensus_refrescar()');
  else
    raise notice 'pg_cron no está activo: las fechas de compañeros no se van a refrescar (Database → Extensions).';
  end if;
end $$;
