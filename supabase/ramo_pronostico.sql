-- Cómo le fue a la gente en cada evaluación de un ramo, en semestres pasados
-- (Lucas, 2026-12-22). Es el insumo de «Cómo podrías terminar» en la ficha: la
-- app combina estas cifras con las notas de la persona y simula el cierre con
-- su propio motor (src/render-main/pronostico-ramo.js). La estimación se hace
-- en el teléfono: el servidor no recibe ni devuelve notas de nadie.
--
-- REAPLICABLE. Cloudflare Pages no ejecuta SQL: se aplica con
-- `node bin/sql-produccion.js aplicar supabase/ramo_pronostico.sql`.
-- Depende de profesores.sql (profesor_normalizar, profesor_periodo_actual) y de
-- ramo_dificultad.sql (ramo_finales_*, ramo_finales_alias).
--
-- DE DÓNDE SALEN. De los ramos con TODAS sus evaluaciones con nota y pesos que
-- suman 100, archivados o en curso, en `user_ramos.data`. Un ramo a medias no
-- entra: sus primeras notas vendrían de más gente que las últimas.
--
-- POR QUÉ SE GUARDA UN RESUMEN POR SEMESTRE. La tabla tiene sumas, no notas ni
-- cuentas. Así un semestre no se pierde cuando la gente borra o cambia sus
-- ramos en marzo. Cada fila se reemplaza solo por otra con igual o más gente.
--
-- PRIVACIDAD (mismo criterio que ramo_dificultad.sql y notas_tipicas.sql):
--   1. No se guarda una evaluación con menos de CINCO personas, y no se publica
--      con menos de DIEZ. Más que las finales (3), porque una nota parcial es
--      más fácil de reconocer.
--   2. Solo semestres ANTERIORES al de hoy, como dice privacidad.html: nadie
--      puede mirar «antes y después» de que un compañero anote su nota.
--   3. Promedio y variación a la décima; la cantidad de gente, de 10 en 10.
--   4. Solo cuentas de 14 días o más y que no son de profesor.
--   5. TAV y verano no entran: suelen evaluarse distinto (Lucas, 2026-12-20).
begin;

create table if not exists public.ramo_evaluaciones_resumen (
  tenant     text not null,
  ramo_clave text not null,
  evaluacion text not null,
  periodo    text not null check (periodo ~ '^20[0-9]{2}-[12]$'),
  personas   integer not null check (personas >= 5),
  suma       numeric not null,
  suma2      numeric not null,
  primary key (tenant, ramo_clave, evaluacion, periodo)
);
alter table public.ramo_evaluaciones_resumen enable row level security;
revoke all on public.ramo_evaluaciones_resumen from public, anon, authenticated;

create or replace function public.ramo_pronostico_piso()
returns integer language sql immutable set search_path = '' as $$ select 10; $$;

-- Nombre sin sigla → sigla, con el mismo mapa que ramo_dificultad.
create or replace function public.ramo_pronostico_clave(p_tenant text, p_clave text)
returns text language sql stable set search_path = '' as $$
  select case when p_clave ~ '[0-9]' then p_clave else coalesce(
    (select a.sigla from public.ramo_finales_alias a where a.tenant = p_tenant and a.nombre = p_clave), p_clave) end;
$$;

create or replace function public.ramo_pronostico_refrescar()
returns integer language plpgsql security definer set search_path = '' as $$
declare v_filas integer;
  hoy text := public.profesor_periodo_actual();
begin
  with docs as materialized (
    select u.user_id, u.data from public.user_ramos u join auth.users au on au.id = u.user_id
    where au.created_at <= now() - interval '14 days' and coalesce(u.dato_tipo_cuenta, '') <> 'profesor'
  ),
  ramos as (
    select d.user_id, coalesce(nullif(r->'origen'->>'tenant',''), nullif(r->'cierre'->>'tenant',''), d.data->>'tenant') as tenant,
      r, public.ramo_finales_periodo(h->>'label') as periodo, 0 as orden
    from docs d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'historial')='array' then d.data->'historial' else '[]'::jsonb end) h,
      jsonb_array_elements(case when jsonb_typeof(h->'ramos')='array' then h->'ramos' else '[]'::jsonb end) r
    union all
    -- En curso: el semestre que dice el ramo o la cuenta, y si no, el de hoy.
    select d.user_id, coalesce(nullif(r->'origen'->>'tenant',''), d.data->>'tenant'), r,
      case when r->>'periodo' ~ '^20[0-9]{2}-[12v]$' then r->>'periodo'
           when d.data->>'periodoRamos' ~ '^20[0-9]{2}-[12v]$' then d.data->>'periodoRamos' else hoy end, 1
    from docs d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'ramos')='array' then d.data->'ramos' else '[]'::jsonb end) r
  ),
  unicos as materialized (
    -- El mismo ramo archivado y todavía en curso cuenta una vez.
    select row_number() over () as id, y.* from (
      select distinct on (x.user_id, x.tenant, x.clave, x.periodo) x.*
      from (select ra.user_id, ra.tenant, ra.r, ra.periodo, ra.orden,
              public.ramo_pronostico_clave(ra.tenant, public.ramo_finales_clave(ra.r)) as clave from ramos ra) x
      where x.clave is not null and x.periodo ~ '-[12]$' and x.tenant not in ('otra','peotra')
        and public.ramo_finales_escala_valida(x.tenant)
        and public.ramo_finales_orden(x.periodo) <= public.ramo_finales_orden(hoy)
      order by x.user_id, x.tenant, x.clave, x.periodo, x.orden) y
  ),
  evaluaciones as materialized (
    select u.id, u.user_id, u.tenant, u.clave, u.periodo, public.profesor_normalizar(c->>'nombre') as evaluacion,
      (c->>'peso')::numeric as peso,
      -- El promedio de sus casillas, como avgPond del motor.
      (select sum(v.nota * v.peso) / sum(v.peso) from (
         select public.ramo_finales_numero(n->'valor') as nota,
           case when jsonb_typeof(n->'peso')='number' and (n->>'peso')::numeric > 0 then (n->>'peso')::numeric else 1 end as peso
         from jsonb_array_elements(case when jsonb_typeof(c->'notas')='array' then c->'notas' else '[]'::jsonb end) n) v
       where v.nota is not null) as nota
    from unicos u, jsonb_array_elements(case when jsonb_typeof(u.r->'categorias')='array' then u.r->'categorias' else '[]'::jsonb end) c
    where jsonb_typeof(c->'peso')='number' and (c->>'peso')::numeric > 0
  ),
  completos as (
    select id from evaluaciones group by id
    having sum(peso) between 99.9 and 100.1 and count(nota) = count(*) and count(*) >= 2
  ),
  -- Una persona, una nota por evaluación, aunque repita el nombre.
  por_persona as (
    select e.user_id, e.tenant, e.clave, e.evaluacion, e.periodo, avg(e.nota) as nota
    from evaluaciones e join completos using (id) where e.evaluacion <> '' group by 1, 2, 3, 4, 5
  )
  insert into public.ramo_evaluaciones_resumen as t (tenant, ramo_clave, evaluacion, periodo, personas, suma, suma2)
  select tenant, clave, evaluacion, periodo, count(*), sum(nota), sum(nota * nota)
  from por_persona group by 1, 2, 3, 4 having count(*) >= 5
  on conflict (tenant, ramo_clave, evaluacion, periodo) do update
    set personas = excluded.personas, suma = excluded.suma, suma2 = excluded.suma2
    where excluded.personas >= t.personas;
  get diagnostics v_filas = row_count;
  return v_filas;
end;
$$;

create or replace function public.ramo_pronostico(p_tenant text, p_ramo_clave text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tenant text := lower(btrim(coalesce(p_tenant, '')));
  v_clave text := public.profesor_normalizar(p_ramo_clave);
  hoy integer := public.ramo_finales_orden(public.profesor_periodo_actual());
  resultado jsonb;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not public.ramo_finales_escala_valida(v_tenant) or char_length(v_clave) not between 1 and 200 then
    return jsonb_build_object('disponible', false);
  end if;
  v_clave := public.ramo_pronostico_clave(v_tenant, v_clave);
  select jsonb_agg(jsonb_build_object('clave', evaluacion, 'media', round(suma / personas, 1),
      'desv', greatest(0.3, round(sqrt(greatest(0, (suma2 - suma * suma / personas) / (personas - 1))), 1)),
      'personas', personas / 10 * 10) order by evaluacion)
  into resultado
  from (select r.evaluacion, sum(r.personas) as personas, sum(r.suma) as suma, sum(r.suma2) as suma2
        from public.ramo_evaluaciones_resumen r
        where r.tenant = v_tenant and r.ramo_clave = v_clave
          -- Los últimos dos años ya cerrados: más atrás cambian el programa y los profes.
          and public.ramo_finales_orden(r.periodo) between hoy - 6 and hoy - 1
        group by r.evaluacion having sum(r.personas) >= public.ramo_pronostico_piso()) g;
  return case when resultado is null then jsonb_build_object('disponible', false)
    else jsonb_build_object('disponible', true, 'evaluaciones', resultado) end;
end;
$$;

revoke all on function public.ramo_pronostico_piso() from public, anon, authenticated;
revoke all on function public.ramo_pronostico_clave(text, text) from public, anon, authenticated;
revoke all on function public.ramo_pronostico_refrescar() from public, anon, authenticated;
revoke all on function public.ramo_pronostico(text, text) from public, anon, authenticated;
grant execute on function public.ramo_pronostico(text, text) to authenticated;

commit;

-- Primera carga, y después todos los días a las 5:20 de Chile (8:20 UTC).
select public.ramo_pronostico_refrescar();
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-ramo-pronostico', '20 8 * * *', 'select public.ramo_pronostico_refrescar()');
  else
    raise notice 'pg_cron no está activo: ramo_evaluaciones_resumen no se va a refrescar sola.';
  end if;
end $$;
