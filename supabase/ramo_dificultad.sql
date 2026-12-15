-- Dificultad real de un ramo según las notas finales de quienes lo cursaron
-- (Lucas, 2026-12-15). Comparación por semestre, por sección y por profesor,
-- y «cómo le fue a gente como tú»: quienes llegaron con un promedio parecido.
--
-- REAPLICABLE. Cloudflare Pages no ejecuta SQL: se aplica con
-- `node bin/sql-produccion.js aplicar supabase/ramo_dificultad.sql`.
-- Depende de profesores.sql y ramo_calificaciones.sql (profesor_normalizar,
-- profesor_coinciden, profesor_periodo_actual, ramo_docente_interno).
--
-- DE DÓNDE SALEN LAS NOTAS. No se le pide nada nuevo a la app: las notas
-- finales ya están en `user_ramos.data`, en los semestres archivados
-- (`historial[].ramos[]`): la nota oficial del portal si la anotó, la que puso
-- a mano en «semestres anteriores» (`avgOverride`) o la calculada al archivar
-- (`cierre.calculada`, ya redondeada como la U). Del semestre en curso solo
-- cuenta una nota oficial anotada: un promedio a medio camino no es una final.
-- Así sirve también con la app 1.0 y con todo lo que ya se archivó.
--
-- POR QUÉ UNA TABLA QUE SE REHACE UNA VEZ AL DÍA. Leer el JSON de todas las
-- cuentas en cada consulta sería caro; además, que el agregado cambie solo una
-- vez al día hace inútil mirar «antes y después» de que alguien archive su
-- semestre para despejarle la nota. Nadie lee la tabla desde el cliente.
--
-- PRIVACIDAD (revisión de seguridad 2026-12-14, «oráculo»): nada puede
-- permitir despejar una nota ajena.
--   1. Piso de DIEZ cuentas distintas en cada grupo publicado (ramo, semestre,
--      profesor, sección, tramo de promedio). Las opiniones usan cinco; una
--      nota es más sensible que una opinión. Bajo el piso el grupo no aparece,
--      y no se dice cuántos faltan.
--   2. Solo cuentan cuentas de 14 días o más y que no son de profesor, igual
--      que curso_posicion: una cuenta recién creada no entra al agregado.
--   3. Cifras gruesas: promedio a la décima, porcentajes de 5 en 5, el total
--      exacto solo del ramo entero. Ninguna RPC recibe una nota ni un promedio
--      del cliente, así que no hay nada que mover para preguntar de nuevo.
--   4. Un profesor oculto (profesor_ocultos) no aparece ni por nombre ni por
--      sección; sus notas sí suman al total del ramo, que no lo nombra.
--
-- ESCALA. Solo universidades con notas de 1 a 7. La USM usa 0 a 100 y queda
-- fuera hasta que el agregado sepa de escalas (ramo_finales_escala_valida).

create table if not exists public.ramo_finales (
  user_id    uuid not null references auth.users(id) on delete cascade,
  tenant     text not null,
  ramo_clave text not null,
  periodo    text not null check (periodo ~ '^20[0-9]{2}-[12v]$'),
  seccion    integer check (seccion between 1 and 999),
  nota       numeric(2,1) not null check (nota between 1.0 and 7.0),
  -- Promedio simple de sus finales ANTERIORES a este período, en la misma U.
  -- null con menos de tres ramos antes: no alcanza para decir «gente como tú».
  previo     numeric(3,2) check (previo between 1.0 and 7.0),
  primary key (user_id, tenant, ramo_clave, periodo)
);
create index if not exists ramo_finales_ramo_idx on public.ramo_finales (tenant, ramo_clave);
alter table public.ramo_finales enable row level security;
revoke all on public.ramo_finales from public, anon, authenticated;

create or replace function public.ramo_finales_piso()
returns integer language sql immutable set search_path = '' as $$ select 10; $$;

create or replace function public.ramo_finales_escala_valida(p_tenant text)
returns boolean language sql immutable set search_path = '' as $$
  select p_tenant is not null and p_tenant ~ '^[a-z]{2,12}$' and p_tenant <> 'usm';
$$;

-- «2026-1», «2026-2», «TAV 2027» o «Verano 2027» → código del servidor.
create or replace function public.ramo_finales_periodo(p_label text)
returns text language sql immutable set search_path = '' as $$
  select case
    when btrim(coalesce(p_label,'')) ~ '^[0-9]{4}\s*-\s*[12]$'
      then substr(btrim(p_label),1,4)||'-'||right(btrim(p_label),1)
    when btrim(coalesce(p_label,'')) ~* '^(tav|verano)\s+[0-9]{4}$'
      then right(btrim(p_label),4)||'-v'
    when btrim(coalesce(p_label,'')) ~ '^[0-9]{4}-v$' then btrim(p_label)
  end;
$$;

-- Orden cronológico: el verano de 2027 va entre 2026-2 y 2027-1.
create or replace function public.ramo_finales_orden(p_periodo text)
returns integer language sql immutable set search_path = '' as $$
  select substr(p_periodo,1,4)::int*3 + case right(p_periodo,1) when 'v' then 0 when '1' then 1 else 2 end;
$$;

-- Un número de 1 a 7 guardado como número JSON, o null.
create or replace function public.ramo_finales_numero(p jsonb)
returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p)='number' and (p::text)::numeric between 1.0 and 7.0
    then round((p::text)::numeric, 1) end;
$$;

-- La final de un ramo, con la misma prioridad que notaRamoParaResumen.
-- `p_archivado` falso: semestre en curso, solo vale la oficial anotada.
create or replace function public.ramo_finales_nota(r jsonb, p_archivado boolean)
returns numeric language sql immutable set search_path = '' as $$
  select coalesce(
    public.ramo_finales_numero(r->'notaOficial'),
    case when p_archivado and coalesce(r->>'cierreIncompleto','false') <> 'true' then coalesce(
      public.ramo_finales_numero(r->'avgOverride'),
      public.ramo_finales_numero(r->'cierre'->'calculada')) end);
$$;

-- La misma clave que claveCalificarRamo y ramo_calificacion_contexto (sigla,
-- ramoKey o nombre, normalizado), para que la hoja «Cómo es este ramo» lea
-- opiniones y notas con la misma llave. En UC la sigla del cierre (la del
-- catálogo) gana al ramoKey, que en ramos antiguos guardó el nombre.
create or replace function public.ramo_finales_clave(r jsonb)
returns text language sql immutable set search_path = '' as $$
  select nullif(public.profesor_normalizar(coalesce(nullif(r->>'sigla',''), nullif(r->'cierre'->>'sigla',''),
    nullif(r->'origen'->>'ramoKey',''), r->>'nombre')), '');
$$;

create or replace function public.ramo_finales_refrescar()
returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  create temporary table if not exists ramo_finales_nuevas (like public.ramo_finales) on commit drop;
  truncate ramo_finales_nuevas;
  -- UN RAMO UC, UNA CLAVE (medición en producción 2026-12-15). Los ramos UC
  -- agregados antes de tener su sigla en el catálogo guardaron el nombre:
  -- Cálculo I quedaba en dos grupos, 103 cuentas como «calculo i» y 38 como
  -- «mat1610», y el armador, que pregunta por sigla, veía solo 38. Se traduce
  -- el nombre a su sigla con public.catalogo_uc cuando hay UNA sola sigla con
  -- ese nombre; si hay dos o ninguna, queda por nombre (la misma regla de
  -- sigla_catalogo_uc). Es dato del catálogo, no una regla de nota.
  create temporary table if not exists ramo_finales_siglas (nombre text primary key, sigla text) on commit drop;
  truncate ramo_finales_siglas;
  if to_regclass('public.catalogo_uc') is not null then
    execute 'insert into ramo_finales_siglas
      select public.profesor_normalizar(c.nombre), min(public.profesor_normalizar(c.sigla))
      from public.catalogo_uc c group by 1 having count(distinct c.sigla) = 1';
  end if;
  insert into ramo_finales_nuevas (user_id, tenant, ramo_clave, periodo, seccion, nota, previo)
  with docs as materialized (
    select u.user_id, u.data from public.user_ramos u
    join auth.users au on au.id = u.user_id
    where au.created_at <= now() - interval '14 days'
      and coalesce(u.dato_tipo_cuenta, '') <> 'profesor'
  ),
  ramos as (
    select d.user_id, coalesce(nullif(r->'origen'->>'tenant',''), nullif(r->'cierre'->>'tenant',''), d.data->>'tenant') as tenant,
      r, public.ramo_finales_periodo(h->>'label') as periodo, true as archivado
    from docs d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'historial')='array' then d.data->'historial' else '[]'::jsonb end) h,
      jsonb_array_elements(case when jsonb_typeof(h->'ramos')='array' then h->'ramos' else '[]'::jsonb end) r
    union all
    select d.user_id, d.data->>'tenant', r,
      case when r->>'periodo' ~ '^20[0-9]{2}-[12v]$' then r->>'periodo' else public.profesor_periodo_actual() end, false
    from docs d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'ramos')='array' then d.data->'ramos' else '[]'::jsonb end) r
    where coalesce(nullif(r->'origen'->>'tenant',''), d.data->>'tenant') = d.data->>'tenant'
  ),
  finales as (
    -- Un ramo repetido en el mismo período (archivado y todavía en curso, o
    -- duplicado) cuenta una vez: gana el archivado.
    select distinct on (x.user_id, x.tenant, x.clave, x.periodo) x.*
    from (select ra.user_id, ra.tenant, case when ra.tenant = 'uc' and public.ramo_finales_clave(ra.r) !~ '[0-9]'
              then coalesce((select m.sigla from ramo_finales_siglas m where m.nombre = public.ramo_finales_clave(ra.r)),
                            public.ramo_finales_clave(ra.r))
              else public.ramo_finales_clave(ra.r) end as clave, ra.periodo,
            case when ra.r->>'seccion' ~ '^[0-9]{1,3}$' and (ra.r->>'seccion')::int between 1 and 999
              then (ra.r->>'seccion')::int end as seccion,
            public.ramo_finales_nota(ra.r, ra.archivado) as nota, ra.archivado
          from ramos ra) x
    where x.nota is not null and x.clave is not null and x.periodo is not null
      and public.ramo_finales_escala_valida(x.tenant)
      -- Un período futuro es una errata: a lo más el verano que viene.
      and public.ramo_finales_orden(x.periodo) <= public.ramo_finales_orden(public.profesor_periodo_actual()) + 1
    order by x.user_id, x.tenant, x.clave, x.periodo, x.archivado desc
  )
  select f.user_id, f.tenant, f.clave, f.periodo, f.seccion, f.nota,
    (select case when count(*) >= 3 then round(avg(a.nota), 2) end
     from finales a where a.user_id = f.user_id and a.tenant = f.tenant
       and public.ramo_finales_orden(a.periodo) < public.ramo_finales_orden(f.periodo))
  from finales f;

  -- Se reemplaza entera en una transacción: quien consulta ve la de ayer o la
  -- de hoy, nunca una a medias. Lo que alguien borró de su cuenta sale acá.
  delete from public.ramo_finales;
  insert into public.ramo_finales select * from ramo_finales_nuevas;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Un grupo de notas: total, promedio, cuántos aprueban, en qué tramo quedan y
-- cuánto se alejan de su propio promedio. Bajo el piso, null.
create or replace function public.ramo_finales_bloque(p_filas jsonb, p_con_detalle boolean default false)
returns jsonb language sql immutable set search_path = '' as $$
  with f as materialized (
    select x->>'u' as u, (x->>'nota')::numeric as nota, nullif(x->>'previo','')::numeric as previo
    from jsonb_array_elements(case when jsonb_typeof(p_filas)='array' then p_filas else '[]'::jsonb end) x
  ),
  conprevio as (select * from f where previo is not null)
  select case when (select count(distinct u) from f) < public.ramo_finales_piso() then null else
    jsonb_build_object(
      'total', (select count(*) from f),
      'promedio', (select round(avg(nota), 1) from f),
      'aprueban', (select (round(20.0 * count(*) filter (where nota >= 4.0) / count(*)) * 5)::int from f),
      -- Cuánto sacan respecto de su propio promedio de antes: la dificultad
      -- descontando quién lo toma. Solo si hay piso entre quienes traen previo.
      'diferencia', (select case when count(distinct u) >= public.ramo_finales_piso()
                       then round(avg(nota - previo), 1) end from conprevio))
    || case when not p_con_detalle then '{}'::jsonb else jsonb_build_object(
      'tramos', (select jsonb_agg(jsonb_build_object('tramo', t.id,
          'pct', (round(20.0 * (select count(*) from f where nota >= t.desde and nota < t.hasta) / (select count(*) from f)) * 5)::int)
          order by t.id)
        from (values (1, 1.0, 4.0), (2, 4.0, 5.0), (3, 5.0, 6.0), (4, 6.0, 7.01)) t(id, desde, hasta)))
    end
  end;
$$;

-- La hoja «Cómo es este ramo». Todo lo publicado pasa por ramo_finales_bloque.
create or replace function public.ramo_dificultad(p_tenant text, p_ramo_clave text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tenant text := lower(btrim(coalesce(p_tenant, '')));
  v_clave text := public.profesor_normalizar(p_ramo_clave);
  resultado jsonb;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not public.ramo_finales_escala_valida(v_tenant) or char_length(v_clave) not between 1 and 200 then
    return jsonb_build_object('disponible', false);
  end if;
  with filas as materialized (
    select f.* from public.ramo_finales f where f.tenant = v_tenant and f.ramo_clave = v_clave
  ),
  contextos as materialized (
    select c.seccion, c.periodo, public.ramo_docente_interno(v_tenant, v_clave, c.seccion, c.periodo) as docente
    from (select distinct seccion, periodo from filas where seccion is not null) c
  ),
  con_docente as materialized (
    select x.*, case when not x.oculto then x.docente_interno end as docente
    from (select f.*, c.docente as docente_interno, c.docente is not null and exists (
            select 1 from public.profesor_ocultos o where o.tenant = v_tenant and public.profesor_coinciden(o.nombre, c.docente)) as oculto
          from filas f left join contextos c on c.seccion = f.seccion and c.periodo = f.periodo) x
  ),
  general as (
    select public.ramo_finales_bloque((select jsonb_agg(jsonb_build_object('u', user_id, 'nota', nota, 'previo', previo)) from filas), true) as b
  ),
  -- Cada fila cae en una llave por familia: semestre, profesor, sección y
  -- tramo de promedio previo. Tramos fijos: nadie elige el corte, así que no
  -- se puede mover para aislar a una persona. La app marca el tramo de quien
  -- mira. La sección de un profesor oculto queda sin llave.
  por_familia as materialized (
    select d.user_id, d.nota, d.previo, d.periodo, d.seccion, d.docente, v.familia, v.llave
    from con_docente d cross join lateral (values
      ('periodos', d.periodo),
      ('docentes', public.profesor_normalizar(d.docente)),
      ('secciones', case when d.seccion is not null and not d.oculto then d.periodo || '#' || d.seccion end),
      ('como_tu', case when d.previo is null then null when d.previo < 5.0 then '1' when d.previo < 5.5 then '2'
                       when d.previo < 6.0 then '3' else '4' end)) v(familia, llave)
  ),
  grupos as materialized (
    select g.familia, g.llave, min(g.periodo) as periodo, min(g.seccion) as seccion, min(g.docente) as docente,
      public.ramo_finales_bloque(jsonb_agg(jsonb_build_object('u', g.user_id, 'nota', g.nota, 'previo', g.previo))) as b
    from por_familia g where g.llave is not null group by g.familia, g.llave
  ),
  -- CONTRA LA RESTA. Si el ramo tiene 11 personas y un profesor muestra 10,
  -- la undécima se despeja restando. Una familia se publica solo si lo que
  -- queda fuera de sus grupos visibles es nadie o al menos el piso.
  familias as (
    select f.familia from (select distinct familia from por_familia) f
    where (select count(distinct r.user_id) from por_familia r
           where r.familia = f.familia and not exists (
             select 1 from grupos g where g.familia = r.familia and g.llave = r.llave and g.b is not null))
          not between 1 and public.ramo_finales_piso() - 1
  ),
  visibles as (
    select g.* from grupos g where g.b is not null and g.familia in (select familia from familias)
  )
  select case when (select b from general) is null then jsonb_build_object('disponible', false)
  else jsonb_build_object('disponible', true) || (select b from general) || jsonb_build_object(
    'periodos', (select coalesce(jsonb_agg(jsonb_build_object('periodo', periodo) || b
                  order by public.ramo_finales_orden(periodo) desc), '[]'::jsonb) from visibles where familia = 'periodos'),
    'docentes', (select coalesce(jsonb_agg(jsonb_build_object('nombre', docente) || b order by docente), '[]'::jsonb)
                 from visibles where familia = 'docentes'),
    'secciones', (select coalesce(jsonb_agg(jsonb_build_object('periodo', periodo, 'seccion', seccion, 'docente', docente) || b
                  order by public.ramo_finales_orden(periodo) desc, seccion), '[]'::jsonb) from visibles where familia = 'secciones'),
    'como_tu', (select coalesce(jsonb_agg(jsonb_build_object('tramo', llave::int) || b order by llave), '[]'::jsonb)
                from visibles where familia = 'como_tu'))
  end into resultado;
  return resultado;
end;
$$;

-- Lo breve, para varios ramos a la vez (la lista del armador): promedio,
-- cuántos aprueban y la diferencia. Hasta 30 claves por llamada.
create or replace function public.ramos_dificultad_breve(p_tenant text, p_claves text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_tenant text := lower(btrim(coalesce(p_tenant, ''))); resultado jsonb;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not public.ramo_finales_escala_valida(v_tenant) or p_claves is null or cardinality(p_claves) > 30 then
    return '[]'::jsonb;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('clave', x.pedida) || x.b), '[]'::jsonb) into resultado
  from (
    select c.pedida, public.ramo_finales_bloque((select jsonb_agg(jsonb_build_object('u', f.user_id, 'nota', f.nota, 'previo', f.previo))
      from public.ramo_finales f where f.tenant = v_tenant and f.ramo_clave = c.clave)) as b
    from (select distinct p as pedida, public.profesor_normalizar(p) as clave from unnest(p_claves) p
          where char_length(public.profesor_normalizar(p)) between 1 and 200) c
  ) x where x.b is not null;
  return resultado;
end;
$$;

revoke all on function public.ramo_finales_piso() from public, anon, authenticated;
revoke all on function public.ramo_finales_escala_valida(text) from public, anon, authenticated;
revoke all on function public.ramo_finales_periodo(text) from public, anon, authenticated;
revoke all on function public.ramo_finales_orden(text) from public, anon, authenticated;
revoke all on function public.ramo_finales_numero(jsonb) from public, anon, authenticated;
revoke all on function public.ramo_finales_nota(jsonb, boolean) from public, anon, authenticated;
revoke all on function public.ramo_finales_clave(jsonb) from public, anon, authenticated;
revoke all on function public.ramo_finales_refrescar() from public, anon, authenticated;
revoke all on function public.ramo_finales_bloque(jsonb, boolean) from public, anon, authenticated;
revoke all on function public.ramo_dificultad(text, text) from public, anon, authenticated;
revoke all on function public.ramos_dificultad_breve(text, text[]) from public, anon, authenticated;
grant execute on function public.ramo_dificultad(text, text) to authenticated;
grant execute on function public.ramos_dificultad_breve(text, text[]) to authenticated;

-- Primera carga, y después todos los días a las 5:00 de Chile (8:00 UTC).
-- Nombre estable: reaplicar actualiza el trabajo en vez de duplicarlo.
select public.ramo_finales_refrescar();
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-ramo-finales', '0 8 * * *', 'select public.ramo_finales_refrescar()');
  else
    raise notice 'pg_cron no está activo: ramo_finales no se va a refrescar sola (Database → Extensions).';
  end if;
end $$;
