-- Grupos: cómo le fue al grupo, en cifras de todos (Lucas, 2026-12-13).
--
-- APLÍCALO DESPUÉS de amigos_grupos.sql y amigos_notas.sql. Se puede correr
-- dos veces. Si no está aplicado, la app muestra el cierre del semestre sin
-- cifras y el resto del grupo sigue igual.
--
-- QUÉ ES: al terminar las clases (vio el Wrapped o archivó el semestre), el
-- grupo deja de decir quién está libre y muestra cuántas notas anotaron entre
-- todos, el promedio del grupo y los ramos que más comparten.
--
-- CÓMO PROTEGE LAS NOTAS
--   - Sale solo de lo que cada uno ya publica en amigos_notas (promedio por
--     ramo y cuántas notas lleva), nunca de user_ramos ni de notas sueltas.
--   - Recíproco: quien no comparte sus notas no ve cifras del grupo.
--   - Nunca de menos de tres personas que comparten (contando a quien
--     pregunta): con dos, sabiendo tu promedio se despeja el del otro. Lo
--     mismo por ramo: un ramo en común sale solo si lo tienen tres o más.
--   - Promedios a una décima. Ninguna fila trae username, nombre ni user_id.
--   - Igual que grupo_detalle: solo integrantes de la misma universidad y sin
--     bloqueo con quien pregunta.
--   - Límite conocido: si alguien entra o sale del grupo, comparar dos lecturas
--     da la suma de esa persona con otras dos, no su promedio. Se acepta.
--
-- ACCESO Y BORRADO: sin tablas nuevas. Borrar la cuenta o dejar de compartir
-- borra la fila de amigos_notas y desaparece de estas cifras al tiro.
begin;

create or replace function public.grupo_resumen_notas(p_grupo uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion();
        minimo constant integer := 3;
        miembros integer; comparten integer; resultado jsonb;
begin
  if not public.amigos_es_miembro(p_grupo, uid) then raise exception 'no estás en ese grupo'; end if;
  select count(*) into miembros from public.amigos_grupo_miembros gm
   where gm.grupo_id = p_grupo and gm.estado = 'miembro'
     and (gm.user_id = uid or (public.amigos_misma_u(uid, gm.user_id) and not public.amigos_hay_bloqueo(uid, gm.user_id)));
  if not exists (select 1 from public.amigos_notas n, jsonb_array_elements(n.ramos) x
                  where n.user_id = uid and jsonb_typeof(x -> 'promedio') = 'number') then
    return jsonb_build_object('comparto', false, 'miembros', miembros, 'minimo', minimo);
  end if;

  with m as (
    select gm.user_id from public.amigos_grupo_miembros gm
     where gm.grupo_id = p_grupo and gm.estado = 'miembro'
       and (gm.user_id = uid or (public.amigos_misma_u(uid, gm.user_id) and not public.amigos_hay_bloqueo(uid, gm.user_id)))
  ), rs as (
    select m.user_id, upper(btrim(x ->> 'sigla')) sigla, left(btrim(coalesce(x ->> 'nombre', '')), 80) nombre,
           (x ->> 'promedio')::numeric promedio,
           case when jsonb_typeof(x -> 'notas') = 'number' then (x ->> 'notas')::numeric end notas
      from m
      join public.amigos_notas n on n.user_id = m.user_id
      cross join lateral jsonb_array_elements(n.ramos) x
     where jsonb_typeof(x -> 'promedio') = 'number' and (x ->> 'promedio')::numeric between 1 and 7
  ), persona as (
    select user_id, avg(promedio) promedio, sum(notas) notas, bool_or(notas is not null) con_notas
      from rs group by user_id
  ), comun as (
    select sigla, mode() within group (order by nombre) nombre, round(avg(promedio), 1) promedio, count(distinct user_id)::integer personas
      from rs group by sigla having count(distinct user_id) >= minimo
  )
  select count(*)::integer,
         jsonb_build_object(
           'comparto', true, 'miembros', miembros, 'minimo', minimo, 'comparten', count(*)::integer,
           'promedio', round(avg(p.promedio), 1),
           'ramos', (select count(*)::integer from rs),
           'notas', sum(p.notas) filter (where p.con_notas)::integer,
           'notas_personas', (count(*) filter (where p.con_notas))::integer,
           'en_comun', coalesce((select jsonb_agg(jsonb_build_object('sigla', c.sigla, 'nombre', c.nombre, 'promedio', c.promedio, 'personas', c.personas)
                                                 order by c.personas desc, c.promedio desc, c.sigla)
                                   from (select * from comun order by personas desc, promedio desc, sigla limit 3) c), '[]'::jsonb))
    into comparten, resultado
    from persona p;

  if comparten < minimo then
    return jsonb_build_object('comparto', true, 'miembros', miembros, 'minimo', minimo, 'comparten', comparten);
  end if;
  -- El conteo de notas tampoco sale de menos de tres personas.
  if (resultado ->> 'notas_personas')::integer < minimo then
    resultado := resultado - 'notas' || jsonb_build_object('notas', null);
  end if;
  return resultado;
end;
$$;

revoke all on function public.grupo_resumen_notas(uuid) from public, anon;
grant execute on function public.grupo_resumen_notas(uuid) to authenticated;

commit;
