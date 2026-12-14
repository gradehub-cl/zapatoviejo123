-- La landing «en vivo»: qué se está moviendo en GradeHub ahora mismo.
--
-- REAPLICABLE. Cloudflare Pages no ejecuta SQL: se aplica a mano
-- (docs/guia/desplegar.md). Va aparte de estadisticas_publicas.sql porque esa
-- función promete devolver solo conteos totales; esta agrupa por ramo.
-- Necesita curso_notas (supabase/curso_posicion.sql) con sus columnas aprobado
-- y aprobado_at: aplica curso_posicion.sql antes que este archivo.
--
-- QUÉ ES. En la landing hay un muro («5 estudiantes de MAT1610 anotaron notas
-- hace 4 min · promedio del curso 5,2») y un gráfico con todas las notas de la
-- plataforma (la más común, cuántas aprueban).
--
-- DE DÓNDE SALE EL MURO. De curso_notas: cada vez que alguien cambia una nota,
-- la app sube el promedio de ese ramo con su sigla y updated_at. No se usan
-- las notas sueltas de user_ramos porque un ramo guardado casi nunca trae la
-- sigla como propiedad (la app la deriva del nombre, ver curso-comparaciones.js).
--
-- PRIVACIDAD. La llama cualquiera sin sesión, así que:
--   · Nunca sale un user_id, un nombre de persona ni una sección: solo la
--     sigla (o el nombre normalizado del ramo) y la universidad.
--   · Un ramo entra al muro solo si 30 cuentas o más tienen su promedio en
--     curso_notas (MINIMO_CUENTAS_RAMO). curso_posicion usa 5 para que cada uno
--     vea su lugar; para una página pública se pide bastante más.
--   · Del ramo solo sale su universidad, cuántos lo movieron en la última
--     hora, cuántos lo pasaron o se lo echaron por 5 décimas o menos en las
--     últimas 3 horas (solo las décimas), el promedio de todo el curso y la hora del
--     último cambio redondeada a 5 minutos.
--   · El gráfico de notas es de toda la plataforma (sin ramo ni U).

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
  select jsonb_build_object(
    'hist', coalesce((select jsonb_object_agg(d, k) from (
        select to_char(round(v, 1), 'FM0.0') as d, count(*) as k
        from (
          select public.landing_valor_nota(n) as v
          from public.user_ramos u
          cross join lateral jsonb_array_elements(coalesce(u.data->'ramos', '[]'::jsonb)) r
          cross join lateral jsonb_array_elements(coalesce(r->'categorias', '[]'::jsonb)) c
          cross join lateral jsonb_array_elements(coalesce(c->'notas', '[]'::jsonb)) n
        ) notas
        where v is not null
        group by 1) h), '{}'::jsonb),
    'momentos', coalesce((select jsonb_agg(m order by m->>'ultimo' desc) from (
        select jsonb_build_object(
          'sigla', ramo_sigla,
          -- La universidad, para «alguien en la UC pasó Cálculo I».
          'u', tenant,
          'recientes', count(*) filter (where updated_at > now() - interval '1 hour'),
          'promedio_curso', round(avg(promedio), 1),
          -- Redondeada a 5 minutos: dice «hace un rato», no quién fue.
          'ultimo', to_timestamp(floor(extract(epoch from max(updated_at)) / 300) * 300),
          -- Cuántos cerraron el ramo aprobado en las últimas 3 horas. Solo
          -- cuenta a quien la app vio pasar de abierto a cerrado.
          'pasaron', count(*) filter (where estado = 'aprobado' and estado_at > now() - interval '3 hours'),
          -- Quienes lo cerraron reprobado por 5 décimas o menos, solo las
          -- décimas (sin nota ni hora exacta).
          'por_decimas', coalesce(jsonb_agg(round((4.0 - round(promedio, 1)) * 10)::int)
            filter (where estado = 'reprobado' and estado_at > now() - interval '3 hours'
                      and round(promedio, 1) between 3.5 and 3.9), '[]'::jsonb),
          'ultimo_cierre', to_timestamp(floor(extract(epoch from max(estado_at)
            filter (where estado_at > now() - interval '3 hours')) / 300) * 300)
        ) as m
        from public.curso_notas
        -- UC y FEN comparten por sigla; UAI, UAndes, UDD, UDP y UNAB, cuando
        -- no la publican, por el nombre normalizado del ramo.
        where ramo_sigla ~ '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$'
           or (tenant in ('uai', 'uandes', 'udd', 'udp', 'unab') and ramo_sigla ~ '^[A-Z0-9 .,()-]{3,80}$')
        group by tenant, ramo_sigla
        having count(*) >= 30   -- MINIMO_CUENTAS_RAMO
           and (count(*) filter (where updated_at > now() - interval '1 hour') > 0
                or count(*) filter (where estado in ('aprobado', 'reprobado') and estado_at > now() - interval '3 hours') > 0)
        order by greatest(max(updated_at), coalesce(max(estado_at), max(updated_at))) desc
        limit 30) t), '[]'::jsonb)
  );
$$;

-- Una sola fila. Sin políticas y sin permisos: la única puerta es la función.
create table if not exists public.landing_en_vivo_cache (
  id boolean primary key default true check (id),
  datos jsonb not null,
  actualizado_at timestamptz not null default now()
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
  on conflict (id) do update set datos = excluded.datos, actualizado_at = excluded.actualizado_at;
$$;

create or replace function public.landing_en_vivo()
returns jsonb
language sql
security definer
stable
set search_path = public
as $$
  with c as (select * from public.landing_en_vivo_cache),
  hist as (select d, (k)::bigint as k from c, jsonb_each_text(c.datos->'hist') as h(d, k))
  select jsonb_build_object(
    'actualizado_at', c.actualizado_at,
    'hist', c.datos->'hist',
    'comun', (select d from hist order by k desc, d desc limit 1),
    'aprueban', (select round(100.0 * sum(k) filter (where d::numeric >= 4) / nullif(sum(k), 0)) from hist),
    'momentos', coalesce(c.datos->'momentos', '[]'::jsonb)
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
