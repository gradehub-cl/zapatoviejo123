-- Consenso de pautas: romano = arábigo (2026-11-28).
--
-- "Solemne I/II" y "Solemne 1/2" contaban como pautas distintas, y "Contabilidad
-- 1", "Contabilidad I" y "contabilidad  i" como tres ramos: reportes que decían
-- lo mismo no se juntaban. Dos pasos, los mismos de la app:
--
--   1. Evaluaciones: un romano final I–X después de una palabra es su número.
--      Igual que nombreHuella() en app.js.
--   2. Ramo: en los reportes agrupados por nombre (sin sigla), se colapsan los
--      espacios y el número final 1–10 pasa a romano, que es como lo escriben
--      las mallas. Igual que numeroFinalRomano() en app.js.
--
-- Reaplicable: correrlo de nuevo solo toca lo que todavía esté distinto (por
-- ejemplo, lo que mande una app sin actualizar). Redefine public.huella_catalogo
-- (la misma definición que supabase/catalog_consensus.sql;
-- tests/romano-arabigo.test.js lo exige) y recalcula las columnas `huella` y
-- `ramo_norm` de public.catalog_reports. No toca estructura, notas, fechas,
-- secciones ni pautas de nadie. create or replace conserva los permisos.
-- Aplicar DESPUÉS de publicar la app con este cambio.
begin;

create or replace function public.huella_catalogo(p_estructura jsonb)
returns text
language sql
stable
set search_path = public
as $$
  with items as (
    select
      (
        select string_agg(
          case when w ~ '^[a-z]{4,}$'
            then regexp_replace(regexp_replace(replace(w, 'zz', 'z'), 's$', ''), '([lrndjz])e$', '\1')
            else w end,
          ' ' order by i)
        from regexp_split_to_table(
          regexp_replace(
          regexp_replace(
          regexp_replace(
          regexp_replace(
          (select case when b.t ~ '[a-z] (i|ii|iii|iv|v|vi|vii|viii|ix|x)$'
                    then regexp_replace(b.t, ' [ivx]+$', ' ') ||
                         array_position(array['i','ii','iii','iv','v','vi','vii','viii','ix','x'],
                                        substring(b.t from ' ([ivx]+)$'))::text
                    else b.t end
           from (select btrim(
          regexp_replace(
            regexp_replace(
              regexp_replace(
                regexp_replace(normalize(lower(e.valor->>'nombre'), NFD), '[\u0300-\u036f]', '', 'g'),
                '[[:space:]]+', ' ', 'g'),
              '([a-z])([0-9])', '\1 \2', 'g'),
            '([0-9])([a-z])', '\1 \2', 'g')) as t) as b),
          '(^| )i(?= [0-9])', '\1interrogacion', 'g'),
          '(^| )p(?= [0-9])', '\1prueba', 'g'),
          '(^| )c(?= [0-9])', '\1control', 'g'),
          '(^| )lab(?= |$)', '\1laboratorio', 'g'),
          ' ') with ordinality as t(w, i)
        where w <> '' and w not in ('de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en')
      ) as clave,
      (e.valor->>'peso')::numeric as peso,
      coalesce((e.valor->>'slots')::numeric, 1) as slots,
      coalesce((e.valor->>'min')::numeric, 0) as min,
      coalesce((e.valor->>'cap')::numeric, 0) as cap
    from jsonb_array_elements(p_estructura) as e(valor)
    where (e.valor->>'peso')::numeric > 0
  ), marcadas as (
    select items.*,
           substring(clave from '^(.+) [0-9]+$') as base,
           slots <= 1 and min = 0 and cap = 0 as agrupable
    from items
  ), series as (
    select base, count(*) as n, sum(peso) as total
    from marcadas
    where base is not null and agrupable
    group by base
    having count(*) >= 3 and max(peso) - min(peso) <= 0.011
  ), canon as (
    select clave, peso, slots, min, cap
    from marcadas as m
    where not (m.agrupable and exists (select 1 from series as s where s.base = m.base))
    union all
    -- 3 × 6,67 = 20,01 es el 20% repartido en tres: cada peso viene redondeado
    -- a dos decimales, así que la suma puede correrse hasta 0,005 por casilla.
    select base,
           case when abs(total - round(total)) <= 0.005 * n + 0.001 then round(total) else round(total, 2) end,
           n, 0, 0
    from series
  )
  select string_agg(fila, '|' order by fila collate "C")
  from (
    select clave || '~' || trim_scale(peso)::text || '~' || trim_scale(slots)::text || '~' ||
           trim_scale(min)::text || '~' || trim_scale(cap)::text as fila
    from canon
  ) as filas;
$$;

update public.catalog_reports
   set huella = coalesce(public.huella_catalogo(estructura), '')
 where huella is distinct from coalesce(public.huella_catalogo(estructura), '');

-- Con sigla manda la sigla y `ramo_norm` es solo el nombre: no se toca.
--
-- La tabla exige un solo reporte por (user_id, tenant, carrera, ramo_norm), con
-- los null contando como iguales. Quien ya reportó el mismo ramo de las dos
-- formas ("metodos matematicos 1" y "metodos matematicos i") chocaría: de cada
-- grupo se mueve una sola fila, y ninguna si la clave romana ya existe. Las
-- demás quedan como están; acá no se borra nada.
update public.catalog_reports as cr
   set ramo_norm = c.canon
  from (
    select id, canon,
           row_number() over (partition by user_id, tenant, carrera, canon
                              order by (ramo_norm = canon) desc, updated_at desc nulls last, id desc) as orden
    from (
      select id, user_id, tenant, carrera, ramo_norm, updated_at,
             case when nullif(ramo_sigla, '') is not null then ramo_norm
                  when t ~ ' (10|[1-9])$'
                    then regexp_replace(t, ' [0-9]+$', ' ') ||
                         (array['i','ii','iii','iv','v','vi','vii','viii','ix','x'])[substring(t from ' ([0-9]+)$')::int]
                  else t end as canon
      from (
        select *, btrim(regexp_replace(ramo_norm, '[[:space:]]+', ' ', 'g')) as t
        from public.catalog_reports
      ) as a
    ) as b
  ) as c
 where c.id = cr.id
   and c.orden = 1
   and cr.ramo_norm is distinct from c.canon;

commit;
