-- Panel de admin rediseñado (Lucas, 2026-12-14): bandeja «Hoy» con los
-- comentarios de la app, y «Crecimiento» por universidad y por paso.
--
-- Aditivo y reaplicable. Aplicar ANTES de publicar el cliente que lo usa; sin
-- este SQL el panel sigue funcionando y solo esconde estas tarjetas.
-- Requiere supabase/administradores.sql, user_feedback.sql y visitas_diarias.sql.
--
-- Qué cambia respecto de user_feedback.sql: hasta ahora los comentarios solo se
-- leían y resolvían desde el SQL Editor. Lucas eligió leerlos y responderlos
-- desde el panel. Cada RPC exige cuenta administradora con segundo factor
-- (aal2) en el servidor, y la bandeja no entrega quién escribió: ni user_id ni
-- correo. La respuesta le llega a esa persona por mis_feedback_solucionados(),
-- como antes. La tabla sigue siendo INSERT-only para el cliente.

begin;

-- Archivar: comentarios que no piden arreglo (un «gracias», algo repetido). No
-- avisa a nadie y se puede deshacer desde el SQL Editor poniendo null.
alter table public.user_feedback
  add column if not exists archivado_at timestamptz;

create index if not exists user_feedback_bandeja
  on public.user_feedback (created_at desc)
  where solucionado_at is null and archivado_at is null;

-- Pendientes primero (los más nuevos arriba), después los últimos respondidos.
create or replace function public.admin_comentarios()
returns jsonb
language plpgsql stable security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  return jsonb_build_object(
    'pendientes', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.created_at desc) from (
        select f.id, f.categoria, f.mensaje, f.universidad, f.created_at
        from public.user_feedback f
        where f.solucionado_at is null and f.archivado_at is null
        order by f.created_at desc limit 100) t), '[]'::jsonb),
    'total_pendientes', (select count(*) from public.user_feedback f
                         where f.solucionado_at is null and f.archivado_at is null),
    'respondidos', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.solucionado_at desc) from (
        select f.id, f.categoria, f.mensaje, f.universidad, f.created_at, f.solucion, f.solucionado_at,
               f.solucion_vista_at is not null as vista
        from public.user_feedback f
        where f.solucionado_at is not null
        order by f.solucionado_at desc limit 20) t), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.admin_comentarios() from public, anon;
grant execute on function public.admin_comentarios() to authenticated;

-- Responder = el mismo aviso privado de admin.resolver_feedback: la persona ve
-- «Lo arreglamos: …» la próxima vez que abre la app. Una sola vez por comentario.
create or replace function public.admin_responder_comentario(p_id uuid, p_solucion text)
returns boolean
language plpgsql security definer set search_path = public, admin as $$
declare hecho boolean;
begin
  perform admin.exigir_administrador();
  hecho := admin.resolver_feedback(p_id, p_solucion);
  if hecho then
    insert into admin.acciones (admin_id, accion, objetivo, detalle)
    values (auth.uid(), 'responder_comentario', p_id, jsonb_build_object('solucion', btrim(p_solucion)));
  end if;
  return hecho;
end;
$$;
revoke all on function public.admin_responder_comentario(uuid, text) from public, anon;
grant execute on function public.admin_responder_comentario(uuid, text) to authenticated;

create or replace function public.admin_archivar_comentario(p_id uuid)
returns boolean
language plpgsql security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  update public.user_feedback set archivado_at = now()
   where id = p_id and solucionado_at is null and archivado_at is null;
  if found then
    insert into admin.acciones (admin_id, accion, objetivo, detalle)
    values (auth.uid(), 'archivar_comentario', p_id, null);
  end if;
  return found;
end;
$$;
revoke all on function public.admin_archivar_comentario(uuid) from public, anon;
grant execute on function public.admin_archivar_comentario(uuid) to authenticated;

-- Crecimiento por universidad: cuentas activas de la última semana cerrada y
-- de la anterior, desde la misma vista que el total (admin.crecimiento_semanal).
-- Solo cifras agregadas.
create or replace function public.admin_crecimiento_universidades()
returns jsonb
language plpgsql stable security definer set search_path = public, admin as $$
declare cerrada date := date_trunc('week', (now() at time zone 'America/Santiago')::date)::date - 7;
begin
  perform admin.exigir_administrador();
  return coalesce((
    select jsonb_agg(jsonb_build_object('universidad', c.universidad, 'semana', c.semana,
             'activas', c.activas, 'nuevas', c.nuevas,
             'activas_antes', coalesce(a.activas, 0))
           order by c.activas desc, c.universidad)
    from admin.crecimiento_semanal c
    left join admin.crecimiento_semanal a on a.universidad = c.universidad and a.semana = cerrada - 7
    where c.universidad <> 'todas' and c.semana = cerrada), '[]'::jsonb);
end;
$$;
revoke all on function public.admin_crecimiento_universidades() from public, anon;
grant execute on function public.admin_crecimiento_universidades() to authenticated;

-- Dónde se quedan las cuentas de estudiante creadas en los últimos 30 días:
-- crearon cuenta → eligieron universidad → tienen ramos → anotaron una nota.
-- Solo cuenta si existe; no lee ni devuelve ninguna nota.
create or replace function public.admin_embudo_cuentas(p_dias int default 30)
returns jsonb
language plpgsql stable security definer set search_path = public, admin as $$
declare dias int := least(greatest(coalesce(p_dias, 30), 7), 90);
begin
  perform admin.exigir_administrador();
  return (
    with nuevas as (
      select r.data
      from auth.users u
      left join public.user_ramos r on r.user_id = u.id
      where u.created_at > now() - make_interval(days => dias)
        and coalesce(r.data->>'tipoCuenta', '') <> 'profesor'
    ), pasos as (
      select
        nullif(data->>'tenant', '') is not null as con_u,
        jsonb_typeof(data->'ramos') = 'array' and jsonb_array_length(data->'ramos') > 0 as con_ramos,
        exists (
          select 1
          from jsonb_array_elements(case when jsonb_typeof(data->'ramos')='array' then data->'ramos' else '[]'::jsonb end) ra
          cross join lateral jsonb_array_elements(case when jsonb_typeof(ra->'categorias')='array' then ra->'categorias' else '[]'::jsonb end) ca
          cross join lateral jsonb_array_elements(case when jsonb_typeof(ca->'notas')='array' then ca->'notas' else '[]'::jsonb end) n
          where n->>'valor' is not null) as con_nota
      from nuevas
    )
    select jsonb_build_object('dias', dias,
      'cuentas', count(*),
      'con_universidad', count(*) filter (where con_u),
      'con_ramos', count(*) filter (where con_ramos),
      'con_nota', count(*) filter (where con_nota))
    from pasos);
end;
$$;
revoke all on function public.admin_embudo_cuentas(int) from public, anon;
grant execute on function public.admin_embudo_cuentas(int) to authenticated;

commit;
